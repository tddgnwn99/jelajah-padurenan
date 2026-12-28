#!/usr/bin/env python3
"""Deterministic source-only full 5km roofprint screening. No runtime writes."""
import os,sys,math,json,gzip,hashlib,collections,heapq
import pyarrow.parquet as pq
import shapely
from shapely.geometry import Polygon,Point,LineString
from shapely.ops import transform
from shapely.strtree import STRtree
from rtree.index import Index
from importlib.machinery import SourceFileLoader
A=SourceFileLoader('acq','tools/audit-overture-5km.py').load_module()
R=5000;SIZE=256;CENTER=Point(5.75,-1.2); SCALE=10; MAX_BUILDING_VERTICES=80
# Existing renderer tile object ceiling96k. Budget 80k worst-case wall/plain roofs,
# further 16k reserved for patterned roofs, water/tree/detail meshes. Dense tile
# pattern threshold160 already limits extra roof facets. Preserve all source OSM
# and old664 even if baseline exceeds budget; add none there.
BUDGET=80000
def bound(g):return tuple(g.bounds)
def sha(p):
    h=hashlib.sha256()
    with open(p,'rb') as f:
        for b in iter(lambda:f.read(1<<20),b''):h.update(b)
    return h.hexdigest()
def load(p):
    with gzip.open(p,'rt') as f:return json.load(f)
def tile(g):return '%d:%d'%(math.floor(g.centroid.x/SIZE),math.floor(g.centroid.y/SIZE))
def ring(g):
    return list(g.exterior.coords)[:-1]
def quantize(g):
    pts=[];raw=[]
    for x,z in ring(g):
        q=(round(x*SCALE),round(z*SCALE))
        if not raw or q!=raw[-1]:raw.append(q)
    if len(raw)>1 and raw[-1]==raw[0]:raw.pop()
    if len(raw)<3 or len(raw)>MAX_BUILDING_VERTICES or len(set(raw))!=len(raw):return None,None
    p=Polygon([(x/SCALE,z/SCALE) for x,z in raw])
    if not p.is_valid or p.area<4:return None,None
    return p,raw
def inside(g):
    return all(x*x+z*z<=R*R+1e-7 for x,z in shapely.get_coordinates(g))
def bbox_margin(g,r):
    x,y,X,Y=g.bounds;return x-r,y-r,X+r,Y+r
def min_gap(g,tree,rows,r):
    for i in tree.query(g,predicate='dwithin',distance=r):
        if g.distance(rows[int(i)])<=r+1e-8:return False
    return True
def dsm(d,x,z):
    a=-6.3252614+(-A.S*x-A.C*z)/110580;b=106.9882698+(A.C*x-A.S*z)/110650
    gx=(b-d['lon0'])/d['lonStep'];gy=(a-d['lat0'])/d['latStep'];i,j=math.floor(gx),math.floor(gy)
    if i<0 or j<0 or i>=d['width']-1 or j>=d['height']-1:return None
    q=gx-i;r=gy-j;k=j*d['width']+i;v=d['values'];n=d['width']
    try:return ((v[k]*(1-q)+v[k+1]*q)*(1-r)+(v[k+n]*(1-q)+v[k+n+1]*q)*r)/d['scale']-d['relativeOrigin']
    except:return None
def height(g,dem):
    vals=[dsm(dem,x,z) for x,z in [*ring(g),(g.centroid.x,g.centroid.y)]]
    return all(v is not None and math.isfinite(v) for v in vals) and max(vals)-min(vals)<=8
def geometry_cost(n):return max(84,15*n+30)
def from_rows(rows,scale):
    polys=[];ids=set();cost=collections.Counter()
    for row in rows:
        pts=[(x/scale,z/scale) for x,z in zip(row[4][::2],row[4][1::2])];p=Polygon(pts)
        if p.is_valid and p.area>.01:
            polys.append(p);ids.add(int(row[0]));cost[tile(p)]+=geometry_cost(len(pts))
    return polys,ids,cost
def run(rawpath,out):
    os.makedirs(out,exist_ok=True)
    osm=load('docs/data108/environment.json.gz');old=load('docs/data108/supplement-ml.json.gz');net=load('docs/data108/network.json.gz');dem=load('docs/data108/terrain.json.gz')
    assert len(old['buildings'])==664 and sha('docs/data108/supplement-ml.json.gz')=='29edb227dd70331eba588493a0825029e6c02fccc7afe06b30f6d18f6b80ec9f'
    assert len(osm['buildings'])==63010 and len(net['edges'])==76590
    ob,oi,oc=from_rows(osm['buildings'],osm['scale']);mb,mi,mc=from_rows(old['buildings'],old['scale']);ot=STRtree(ob);mt=STRtree(mb);ids=oi|mi
    costs=oc+mc;initialCosts=costs.copy()
    roads=[];widths=[]
    for a,b,w,k,f,i in net['edges']:
        p=tuple(v/net['scale'] for v in net['nodes'][a]);q=tuple(v/net['scale'] for v in net['nodes'][b])
        if p!=q:roads.append(LineString([p,q]));widths.append(w/20+.8)
    rt=STRtree(roads);maxRoad=max(widths)
    water=[];stream=[]
    for row in osm['areas']:
        if any(k in row[1].lower() for k in ('water','wetland','riverbank')):
            pts=[(x/osm['scale'],z/osm['scale']) for x,z in zip(row[2][::2],row[2][1::2])];p=Polygon(pts)
            if p.is_valid and not p.is_empty:water.append(p)
    for row in osm['waterways']:
        pts=[(x/osm['scale'],z/osm['scale']) for x,z in zip(row[2][::2],row[2][1::2])]
        if len(pts)>=2:stream.append(LineString(pts))
    wt,st=STRtree(water),STRtree(stream)
    pf=pq.ParquetFile(os.path.join(rawpath,'building.parquet'));names=pf.schema_arrow.names;need=[n for n in ['id','geometry','sources','height','num_floors','roof_shape','roof_material','roof_color','facade_color','facade_material','subtype','class','version','is_underground','has_parts'] if n in names]
    # Sort provider/score then stable GERS id; geometry retained exactly from source.
    # 76k candidate records bounded by validated acquisition.
    candidate=[];counts=collections.Counter();perProv=collections.defaultdict(collections.Counter)
    for batch in pf.iter_batches(batch_size=4096,columns=need):
        for row in batch.to_pylist():
            src=A.geom_sources(row);kind=A.source_kind(src)
            if kind not in ('google','microsoft'):continue
            conf=next((s.get('confidence') for s in src if isinstance(s.get('confidence'),(int,float))),None)
            if kind=='google' and (conf is None or conf<.8):counts['filtered_google_confidence']+=1;continue
            if row.get('is_underground') is True:counts['underground']+=1;continue
            g=A.raw_geom(row['geometry'])
            if g.geom_type!='Polygon' or len(g.interiors):counts['complex']+=1;continue
            if len(g.exterior.coords)-1>MAX_BUILDING_VERTICES:counts['vertex_limit']+=1;continue
            if not g.is_valid:counts['invalid_original']+=1;continue
            p=transform(A.local,g)
            if not inside(p):counts['outside_circle']+=1;continue
            if p.area<4:counts['small_area']+=1;continue
            q,raw=quantize(p)
            if q is None:counts['invalid_quantized']+=1;continue
            # Assert modest quantization change, not source reconstruction.
            if abs(q.area-p.area)>max(.8,p.area*.08):counts['quantization_area_delta']+=1;continue
            if not inside(q):counts['quantized_outside']+=1;continue
            k=tile(q);rid=-int.from_bytes(hashlib.sha256(str(row['id']).encode()).digest()[:6],'big')
            if rid in ids:counts['existing_id']+=1;continue
            meta={x:A.clean(v) for x,v in row.items() if x!='geometry' and x!='sources'}
            nearest=int(rt.nearest(q));road_dist=q.distance(roads[nearest]);raw_wkb_sha=hashlib.sha256(g.wkb).hexdigest()
            candidate.append((0 if kind=='google' else 1,-(conf or 0),road_dist,str(row['id']),rid,kind,conf,p,q,raw,k,A.clean(src),meta,raw_wkb_sha))
            counts['eligible_before_clearance']+=1;perProv[kind]['eligible']+=1
    candidate.sort(key=lambda a:a[:4])
    accepted=[];acceptedPolys=[];acceptedOriginals=[];dyn=Index();heightHints={};tileAccepted=collections.Counter();tileRejected=collections.defaultdict(collections.Counter);manifest=[]
    def reject(k,kind,r):counts[r]+=1;perProv[kind][r]+=1;tileRejected[k][r]+=1
    for _,__,road_dist,gers,rid,kind,conf,p,q,raw,k,src,meta,raw_wkb_sha in candidate:
        if rid in ids:reject(k,kind,'duplicate_id');continue
        if p.distance(CENTER)<80 or q.distance(CENTER)<80:reject(k,kind,'retained_origin');continue
        reason=None
        for g in (p,q):
            if not min_gap(g,ot,ob,.75):reason='osm_conflict';break
            if not min_gap(g,mt,mb,.10):reason='prior_ml_conflict';break
            if any(g.distance(roads[int(i)])<=widths[int(i)] for i in rt.query(g,predicate='dwithin',distance=maxRoad)):reason='road_conflict';break
            if water and not min_gap(g,wt,water,.10):reason='water_polygon';break
            if stream and not min_gap(g,st,stream,.80):reason='waterway';break
            if any(g.distance(acceptedPolys[i])<=.10 or g.distance(acceptedOriginals[i])<=.10 for i in dyn.intersection(bbox_margin(g,.1))):reason='new_ml_overlap';break
        if reason:reject(k,kind,reason);continue
        if not height(q,dem):reject(k,kind,'dsm_outside_or_extreme_range');continue
        cost=geometry_cost(len(raw))
        if costs[k]+cost>BUDGET:reject(k,kind,'tile_vertex_budget');continue
        # Estimate only, preserve explicit source height tags separately.
        h=34 if q.area<160 else 36
        hint=meta.get('height')
        if isinstance(hint,(int,float)) and math.isfinite(hint) and 2<=hint<=120:heightHints[str(rid)]={'height_m':hint,'source_fields':meta,'geometry_sources':src}
        supported={'residential','house','apartments','commercial','retail','industrial','warehouse','school','hospital','office','supermarket','garage','shed','church','mosque'}
        typ=next((str(meta.get(v)).lower() for v in ('class','subtype') if str(meta.get(v)).lower() in supported),'yes')
        row=[rid,h,17,typ,[a for p0 in raw for a in p0]]
        accepted.append(row);ids.add(rid);dyn.insert(len(acceptedPolys),(min(p.bounds[0],q.bounds[0]),min(p.bounds[1],q.bounds[1]),max(p.bounds[2],q.bounds[2]),max(p.bounds[3],q.bounds[3])));acceptedPolys.append(q);acceptedOriginals.append(p);costs[k]+=cost;tileAccepted[k]+=1;counts['accepted']+=1;perProv[kind]['accepted']+=1
        manifest.append({'id':rid,'gers_id':gers,'provider':kind,'geometry_confidence':conf,'geometry_sources':src,'source_fields':meta,'tile':k,'source_area_m2':round(p.area,3),'quantized_area_m2':round(q.area,3),'source_geometry_wkb_sha256':raw_wkb_sha,'projected_wkb_sha256':hashlib.sha256(p.wkb).hexdigest(),'road_distance_m':round(road_dist,3),'quantized_flat_sha256':hashlib.sha256(json.dumps(row[4],separators=(',',':')).encode()).hexdigest(),'render_height_dm':h,'height_source':'visual estimate, explicit source hint separate'})
    pack={'format':'padurenan-environment-v1','scale':10,'buildings':accepted,'areas':[],'waterways':[],'trees':[],'pois':[],'stats':{'accepted':len(accepted),'by_provider':{k:v['accepted'] for k,v in perProv.items()},'all_heights_estimated':True},'source':{'release':'2026-12-16.0','input_parquet_sha256':sha(os.path.join(rawpath,'building.parquet')),'existing_664_sha256':sha('docs/data108/supplement-ml.json.gz'),'license':'Overture Maps Foundation buildings ODbL-1.0; Google Open Buildings and Microsoft ML source-specific attribution; no survey','source_docs':'https://docs.overturemaps.org/attribution/#buildings','screening':'Google confidence>=0.8; Microsoft score absent. Independent source geometry only, screened original and 0.1m quantized, not verified exact architecture.'}}
    def gz(name,obj):
        p=os.path.join(out,name)
        with open(p,'wb') as rawf:
            with gzip.GzipFile(fileobj=rawf,mode='wb',mtime=0,compresslevel=9) as g:g.write(json.dumps(obj,separators=(',',':'),ensure_ascii=True).encode())
        return {'file':name,'sha256':sha(p),'bytes':os.path.getsize(p)}
    pinfo=gz('supplement-full1011.json.gz',pack);minfo=gz('supplement-full1011-manifest.json.gz',manifest);hinfo=gz('supplement-full1011-height-hints.json.gz',heightHints)
    report={'source':pack['source'],'counts':dict(counts),'providers':{k:dict(v) for k,v in perProv.items()},'pack':pinfo,'manifest':minfo,'height_hints':hinfo,'tile_budget':BUDGET,'tiles':{k:{'base_estimate':initialCosts[k],'final_estimate':costs[k],'new':tileAccepted[k],'rejections':dict(tileRejected[k])} for k in sorted(set(costs)|set(tileRejected))},'max_final_budget':max(costs.values()),'above_budget_baseline':sum(v>BUDGET for v in initialCosts.values()),'note':'Budget estimate conservative, actual browser geometry QA still required. No runtime modification, no silent cap.'}
    with open(os.path.join(out,'screen-report.json'),'w') as f:json.dump(report,f,separators=(',',':'))
    print(json.dumps({k:v for k,v in report.items() if k!='tiles'},indent=2))
if __name__=='__main__':run(sys.argv[1],sys.argv[2])
