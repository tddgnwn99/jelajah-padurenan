#!/usr/bin/env python3
"""Read-only source coverage audit for open Overture GeoParquet. No runtime mutation."""
import os,sys,math,json,gzip,hashlib,collections
import pyarrow.parquet as pq
import shapely
from shapely.geometry import Polygon
from shapely.ops import transform
from shapely.strtree import STRtree
ROOT=(-6.3252614,106.9882698); S=math.sin(math.pi/12); C=math.cos(math.pi/12)
R=5000; SIZE=256
def local(x,y,z=None):
    e=(x-ROOT[1])*110650;n=(y-ROOT[0])*110580
    return (-S*n+C*e,-C*n-S*e)
def sha(p):
    h=hashlib.sha256()
    with open(p,'rb') as f:
        for b in iter(lambda:f.read(1<<20),b''): h.update(b)
    return h.hexdigest()
def geom_sources(r):
    s=r.get('sources') or []
    if isinstance(s,str):
        try:s=json.loads(s)
        except:return []
    return [x for x in s if isinstance(x,dict) and x.get('property')=='/geometry'] or [x for x in s if isinstance(x,dict) and x.get('property') in ('',None)]
def source_kind(s):
    values={(str(x.get('provider') or '')+' '+str(x.get('dataset') or '')).lower() for x in s}
    if any('openstreetmap' in v for v in values):return 'osm'
    if any('google' in v for v in values):return 'google'
    if any('microsoft' in v or 'ml buildings' in v for v in values):return 'microsoft'
    return 'other_or_unknown'
def tile(p):return '%d:%d'%(math.floor(p.x/SIZE),math.floor(p.y/SIZE))
def raw_geom(g):
    return shapely.from_wkb(bytes(g)) if isinstance(g,(bytes,bytearray,memoryview)) else shapely.from_wkt(g) if isinstance(g,str) else g
def clean(v):
    if isinstance(v,dict):return {k:clean(a) for k,a in v.items()}
    if isinstance(v,list):return [clean(a) for a in v]
    if isinstance(v,(str,int,float,bool)) or v is None:return v
    return str(v)
def load_base(path):
    with gzip.open(path,'rt') as f: d=json.load(f)
    rows=[]
    for row in d['buildings']:
        pts=list(zip(row[4][::2],row[4][1::2]));p=Polygon([(x/d['scale'],z/d['scale']) for x,z in pts])
        if p.is_valid and p.area>.01:rows.append((str(row[0]),p))
    return d,rows
def run(root):
    osm,ob=load_base('docs/data108/environment.json.gz');old,ml=load_base('docs/data108/supplement-ml.json.gz')
    assert len(old['buildings'])==664,'wrong baseline or source pack'
    source_tree=STRtree([g for _,g in ob]);ml_tree=STRtree([g for _,g in ml]);circle=shapely.buffer(shapely.Point(0,0),R,quad_segs=96)
    tile_counts=collections.defaultdict(collections.Counter)
    for _,p in ob:tile_counts[tile(p.centroid)]['osm_existing']+=1
    for _,p in ml:tile_counts[tile(p.centroid)]['ml_existing']+=1
    report={'format':'padurenan-full-source-coverage-v1','release':'2026-12-16.0','anchor_latlon':ROOT,'radius_m':R,'tile_m':SIZE,'source_files':{},'provider_counts':{},'counts':{},'tile_counts':{},'notes':'Acquisition coverage only. New candidate footprints are not road/water/terrain screened or approved for collision. No claim of survey or true appearance. Source IDs and geometry preserved.'}
    for typ in ['building','building_part']:
        p=os.path.join(root,typ+'.parquet')
        if not os.path.exists(p):continue
        pf=pq.ParquetFile(p); counts=collections.Counter(); providers=collections.Counter()
        srcfile={'sha256':sha(p),'bytes':os.path.getsize(p),'rows':pf.metadata.num_rows,'schema':str(pf.schema_arrow)}
        report['source_files'][typ]=srcfile
        names=pf.schema_arrow.names
        needed=[v for v in ['id','geometry','sources','height','num_floors','roof_shape','roof_material','roof_color','facade_color','facade_material','subtype','class','names','level','bbox','version','is_underground','has_parts','building_id'] if v in names]
        with gzip.open(os.path.join(root,typ+'-candidate-provenance.jsonl.gz'),'wt',encoding='utf-8',compresslevel=6) as out:
            for batch in pf.iter_batches(batch_size=4096,columns=needed):
                for row in batch.to_pylist():
                    counts['rows']+=1
                    try:
                        geo=raw_geom(row['geometry']); g=transform(local,geo)
                        if not g.is_valid or g.is_empty or g.geom_type not in ('Polygon','MultiPolygon'):counts['invalid_geometry']+=1;continue
                        if g.distance(shapely.Point(0,0))>R:counts['outside_circle']+=1;continue
                        counts['inside_or_crossing']+=1
                        if any(x*x+y*y>R*R+1e-7 for x,y in shapely.get_coordinates(g)):counts['crosses_circle']+=1;continue
                        counts['wholly_inside']+=1
                        s=geom_sources(row);kind=source_kind(s);providers[kind]+=1;k=tile(g.centroid);tile_counts[k][typ+'_'+kind]+=1
                        if isinstance(g,Polygon) and not len(g.interiors) and len(g.exterior.coords)<=1025:counts['simple_outer']+=1
                        else:counts['complex_geometry']+=1
                        if row.get('height') is not None:counts['height_tag']+=1
                        if row.get('roof_material') is not None:counts['roof_material_tag']+=1
                        if row.get('roof_shape') is not None:counts['roof_shape_tag']+=1
                        if kind not in ('google','microsoft'):continue
                        conf=next((a.get('confidence') for a in s if isinstance(a.get('confidence'),(int,float))),None)
                        if conf is None:counts[kind+'_confidence_absent']+=1
                        elif conf>=.8:counts[kind+'_confidence_ge08']+=1
                        else:counts[kind+'_confidence_lt08']+=1
                        # Index query only; exact overlap/gap logic is deferred to screening.
                        oi=source_tree.query(g,predicate='intersects');mi=ml_tree.query(g,predicate='intersects')
                        if len(oi):counts['intersects_existing_osm']+=1
                        if len(mi):counts['intersects_existing_ml']+=1
                        if not len(oi) and not len(mi):
                            counts['no_existing_footprint_intersection']+=1;tile_counts[k][typ+'_'+kind+'_unmatched']+=1
                        # Preserve true raw geometry in GeoParquet. Compact metadata lists exact IDs for triage, not a synthesized geometry.
                        out.write(json.dumps(clean({'id':row['id'],'provider':kind,'geometry_sources':s,'confidence':conf,'tile':k,'area_m2':round(g.area,3),'height':row.get('height'),'roof_material':row.get('roof_material'),'roof_shape':row.get('roof_shape'),'roof_color':row.get('roof_color'),'facade_material':row.get('facade_material'),'facade_color':row.get('facade_color'),'subtype':row.get('subtype'),'building_id':row.get('building_id'),'intersects_osm':bool(len(oi)),'intersects_prior_ml':bool(len(mi))}),separators=(',',':'))+'\n')
                    except Exception as e:
                        counts['record_errors']+=1
                        if counts['record_errors']<=5: print('Record error',str(e),file=sys.stderr)
        report['counts'][typ]=dict(counts);report['provider_counts'][typ]=dict(providers)
    report['tile_counts']={k:dict(v) for k,v in sorted(tile_counts.items())};report['existing_664_sha256']=sha('docs/data108/supplement-ml.json.gz')
    with open(os.path.join(root,'coverage.json'),'w') as f:json.dump(report,f,separators=(',',':'))
    print(json.dumps({k:v for k,v in report.items() if k not in ('tile_counts','source_files')},indent=2))
if __name__=='__main__':run(sys.argv[1])
