import json,gzip,math,hashlib,collections,os,sys
import pyarrow.parquet as pq, shapely
from shapely.geometry import Polygon,Point,LineString,box
from shapely.ops import transform
from shapely.strtree import STRtree
ROOT=os.path.abspath(sys.argv[1])+'/'
F=os.path.abspath(sys.argv[2])+'/'
data=json.load(open(ROOT+'source-subset.json'));full=json.load(gzip.open(F+'supplement-full1011.json.gz','rt'));rep=json.load(open(F+'screen-report.json'))
C=Point(5.75,-1.2);S=math.sin(math.pi/12);co=math.cos(math.pi/12)
def local(x,y,z=None):
 e=(x-106.9882698)*110650;n=(y+6.3252614)*110580;return -S*n+co*e,-co*n-S*e
def poly(r):return Polygon([(x/10,z/10) for x,z in zip(r[4][::2],r[4][1::2])])
def quant(g):
 p=[]
 for x,z in list(g.exterior.coords)[:-1]:
  q=(round(x*10),round(z*10))
  if not p or q!=p[-1]:p.append(q)
 if len(p)>1 and p[0]==p[-1]:p.pop()
 if len(p)<3 or len(p)>80 or len(set(p))!=len(p):return None,None
 g=Polygon([(x/10,z/10) for x,z in p]);return (g,p) if g.is_valid and g.area>=4 else (None,None)
def srcs(r):
 s=r.get('sources') or []
 return [x for x in s if isinstance(x,dict) and x.get('property')=='/geometry'] or [x for x in s if isinstance(x,dict) and x.get('property') in ('',None)]
def kind(s):
 vals={(str(x.get('provider')or '')+' '+str(x.get('dataset')or '')).lower() for x in s}
 if any('openstreetmap' in v for v in vals):return 'osm'
 if any('google' in v for v in vals):return 'google'
 if any('microsoft' in v or 'ml buildings' in v for v in vals):return 'microsoft'
 return 'other'
def dsm(x,z):
 d=data['dem'];a=-6.3252614+(-S*x-co*z)/110580;b=106.9882698+(co*x-S*z)/110650;gx=(b-d['lon0'])/d['lonStep'];gy=(a-d['lat0'])/d['latStep'];i,j=math.floor(gx),math.floor(gy);q=gx-i;r=gy-j;k=j*d['width']+i;v=d['values'];n=d['width']
 if i<0 or j<0 or i>=n-1 or j>=d['height']-1:return None
 return ((v[k]*(1-q)+v[k+1]*q)*(1-r)+(v[k+n]*(1-q)+v[k+n+1]*q)*r)/d['scale']-d['relativeOrigin']
def local_bbox(g):return all(abs(v-(5.75 if i%2==0 else -1.2))<145 for i,v in enumerate(g.bounds))
allids=set(data['allOldIds'])|{r[0] for r in full['buildings']};osm=[poly(r) for r in data['osm']];old=[poly(r) for r in data['old']];fullnear=[poly(r) for r in full['buildings'] if min(r[4][::2])<1600 and max(r[4][::2])>-1600 and min(r[4][1::2])<1600 and max(r[4][1::2])>-1600];roads=[(LineString([a,b]),w) for a,b,w,_ in data['roads']]
water=[Polygon([(x/10,z/10) for x,z in zip(r[2][::2],r[2][1::2])]) for r in data['areas']];stream=[LineString([(x/10,z/10) for x,z in zip(r[2][::2],r[2][1::2])]) for r in data['waterways']]
approach=[LineString([(a['x'],a['z']),(5.75,-1.2)]) for a in data['arrival'].values()]
pf=pq.ParquetFile(ROOT+'building.parquet');names=pf.schema_arrow.names;needed=[n for n in ['id','geometry','sources','bbox','is_underground','height','class','subtype'] if n in names];can=[]
for batch in pf.iter_batches(batch_size=8192,columns=needed):
 for r in batch.to_pylist():
  bb=r.get('bbox')
  if bb and (bb['xmin']>106.9900 or bb['xmax']<106.9865 or bb['ymin']>-6.3235 or bb['ymax']<-6.3270):continue
  s=srcs(r);k=kind(s);conf=next((a.get('confidence') for a in s if isinstance(a.get('confidence'),(int,float))),None)
  if k not in ('google','microsoft') or (k=='google' and (conf is None or conf<.8)) or r.get('is_underground') is True:continue
  g=shapely.from_wkb(bytes(r['geometry']))
  if g.geom_type!='Polygon' or len(g.interiors) or not g.is_valid or len(g.exterior.coords)-1>80:continue
  p=transform(local,g)
  if p.area<4 or any(x*x+z*z>5000**2+1e-7 for x,z in shapely.get_coordinates(p)):continue
  q,raw=quant(p)
  if q is None or abs(q.area-p.area)>max(.8,p.area*.08) or any(x*x+z*z>5000**2+1e-7 for x,z in shapely.get_coordinates(q)):continue
  rid=-int.from_bytes(hashlib.sha256(str(r['id']).encode()).digest()[:6],'big')
  if rid in allids:continue
  if p.distance(C)>=80 and q.distance(C)>=80:continue
  rd=min(q.distance(l) for l,w in roads);can.append((0 if k=='google' else 1,-(conf or 0),rd,str(r['id']),rid,k,conf,p,q,raw,s,hashlib.sha256(g.wkb).hexdigest()))
can.sort(key=lambda a:a[:4]);accepted=[];prior=[];audit=[];costs={k:v['final_estimate'] for k,v in rep['tiles'].items()}
for _,__,rd,gers,rid,k,conf,p,q,raw,s,hsh in can:
 reason=None
 if not local_bbox(p) or not local_bbox(q):reason='subset_extent_insufficient'
 for g in (p,q):
  if reason:break
  # Entire retained model+yard bounded conservatively by radius21m;
  # require bbox distance >=26m to preserve >=5m clearance, stronger than
  # existing renderer retainedConflict radius18 bbox check.
  if box(*g.bounds).distance(C)<26:reason='retained_envelope_26m';break
  if any(g.distance(a)<=1 for a in approach):reason='retained_baseline_approach';break
  if any(g.distance(a)<=.75 for a in osm):reason='osm_conflict';break
  if any(g.distance(a)<=.10 for a in old):reason='prior664_conflict';break
  if any(g.distance(a)<=.10 for a in fullnear):reason='full51087_conflict';break
  if any(g.distance(a)<=w for a,w in roads):reason='road_conflict';break
  if any(g.distance(a)<=.1 for a in water):reason='water_polygon';break
  if any(g.distance(a)<=.8 for a in stream):reason='waterway';break
  if any(g.distance(a)<=.1 for a in prior):reason='new_kt_overlap';break
 if not reason:
  vals=[dsm(x,z) for x,z in [*list(q.exterior.coords),(q.centroid.x,q.centroid.y)]]
  if not all(v is not None and math.isfinite(v) for v in vals) or max(vals)-min(vals)>8:reason='dsm_range'
 tile=f'{math.floor(q.centroid.x/256)}:{math.floor(q.centroid.y/256)}';cost=max(84,15*len(raw)+30)
 if not reason and costs.get(tile,0)+cost>80000:reason='tile_budget'
 rec={'id':rid,'gers_id':gers,'provider':k,'confidence':conf,'geometry_sources':s,'source_geometry_wkb_sha256':hsh,'source_area_m2':p.area,'quantized_area_m2':q.area,'center_polygon_gap_m':q.distance(C),'center_bbox_gap_m':box(*q.bounds).distance(C),'minimum_approach_gap_m':min(q.distance(a) for a in approach),'road_gap_m':rd,'tile':tile,'status':reason or 'accepted'}
 if not reason:
  h=34 if q.area<160 else 36;row=[rid,h,17,'yes',[v for pt in raw for v in pt]];accepted.append(row);prior.extend([p,q]);costs[tile]=costs.get(tile,0)+cost;rec['row']=row
 audit.append(rec)
print('withheld candidates',len(can),'accepted',len(accepted),'statuses',dict(collections.Counter(a['status'] for a in audit)))
print(json.dumps([{'id':a['id'],'status':a['status'],'bbox':round(a['center_bbox_gap_m'],2),'distance':round(a['center_polygon_gap_m'],2),'approach':round(a['minimum_approach_gap_m'],2),'provider':a['provider']}for a in audit],indent=2))
assert len(can)==25,'expected exact 25 withheld records'
pack={'format':'padurenan-environment-v1','scale':10,'buildings':accepted,'areas':[],'waterways':[],'trees':[],'pois':[],'stats':{'accepted':len(accepted),'originally_withheld':len(can),'all_heights_estimated':True},'source':{'release':'2026-12-16.0','input_parquet_sha256':'f5cb9f4b5b4385d5045093481588874e9f722c26a977f45830d533eff5212545','existing_full51087_sha256':'1dcd8294466d4ff284f5db9b100e0be1e95e907796f701464db0f0e7b36d9720','existing_664_sha256':'29edb227dd70331eba588493a0825029e6c02fccc7afe06b30f6d18f6b80ec9f','license':'Overture building data ODbL-1.0, source-specific Open Buildings/Microsoft ML attribution. Inferred roofprints only.','retained_guard':'26m min polygon bbox distance from retained center; conservative21m authored full mesh+yard envelope +5m; baseline walk/ride approach corridor >1m, exact source checks repeated.'}}
def gz(n,o):
 p=ROOT+n
 with open(p,'wb')as f:
  with gzip.GzipFile(fileobj=f,mode='wb',mtime=0,compresslevel=9)as g:g.write(json.dumps(o,separators=(',',':')).encode())
 print(n,os.path.getsize(p),hashlib.sha256(open(p,'rb').read()).hexdigest())
gz('supplement-kt-guard1011.json.gz',pack);json.dump({'all25':audit,'retained_guard_m':26,'source_subset':{'osm':len(osm),'old664':len(old),'full51087':len(fullnear),'roads':len(roads)},'max_tile_cost':max(costs.values()),'arrival':data['arrival']},open(ROOT+'kt-guard-report.json','w'),indent=2)
