"""V10.8 OSM environment pack: real source polygons, public nodes, estimated heights tagged.
No replacement/fabricated footprints. ODbL attribution follows source.
Usage: python tools/environment-pack108.py source.zip network.json.gz environment.json.gz
"""
import argparse,gzip,hashlib,json,math,statistics,re,zipfile
from collections import Counter,defaultdict
from pathlib import Path
CENTER=(-6.3252614,106.9882698)
S,C=math.sin(math.pi/12),math.cos(math.pi/12)
R,SCALE=5000,10
def proj(p):
 n=(p["lat"]-CENTER[0])*110580;e=(p["lon"]-CENTER[1])*110650
 return (round((-S*n+C*e)*SCALE),round((-C*n-S*e)*SCALE))
def area(p):return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]+p[:1]))/2
def turn(a,b,c):return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
def crossing(a,b,c,d):return turn(a,b,c)*turn(a,b,d)<0 and turn(c,d,a)*turn(c,d,b)<0
def pointinside(p,q):
 x,y=q;c=False
 for a,b in zip(p,p[1:]+p[:1]):
  if (a[1]>y)!=(b[1]>y) and x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0]:c=not c
 return c
def shape(g,closed):
 p=[]
 for q in g:
  if not isinstance(q,dict) or not all(isinstance(q.get(k),(int,float)) and math.isfinite(q[k]) for k in ("lat","lon")):return None
  v=proj(q)
  if not p or v!=p[-1]:p.append(v)
 if closed:
  if len(p)<4 or p[0]!=p[-1]:return None
  p.pop()
  if len(set(p))!=len(p) or len(p)<3 or abs(area(p))<SCALE*SCALE:return None
  # Fail closed for huge or improperly intersecting source outlines; do not reconstruct guessed boundaries.
  if len(p)>1500:return None
  n=len(p)
  for i in range(n):
   for j in range(i+2,n):
    if i==0 and j==n-1:continue
    if crossing(p[i],p[(i+1)%n],p[j],p[(j+1)%n]):return None
 elif len(p)<2:return None
 return p
def inside_radius(p):
 # Building/area source footprint remains unchanged; don't guess circle-cut new walls.
 x=sum(v[0] for v in p)/len(p);z=sum(v[1] for v in p)/len(p)
 return math.hypot(x,z)<=R*SCALE
def flat(p):return [q for v in p for q in v]
def hgt(t,kind):
 v=t.get("height","")
 if isinstance(v,str) and re.fullmatch(r"[0-9]+(?:\.[0-9]+)?(?:\s*m)?",v.strip()):
  h=float(v.strip().rstrip("m"))
  if 1<=h<=120:return round(h*10),0
 v=t.get("building:levels","")
 if isinstance(v,str) and re.fullmatch(r"[0-9]+(?:\.[0-9]+)?",v.strip()):
  levels=float(v)
  if .5<=levels<=35:return round(levels*32),3
 h=5.2 if kind in {"industrial","warehouse","commercial","retail","supermarket"} else 3.2
 return round(h*10),1
def road_index(network):
 d=json.load(gzip.open(network,"rt"));n=d["nodes"];index=defaultdict(list)
 if d.get("scale")!=SCALE:raise ValueError("Road and building storage scale mismatch")
 cell=320
 for a,b,w,k,f,o in d["edges"]:
  if f&12:continue
  u,v=tuple(n[a]),tuple(n[b])
  for ix in range(min(u[0],v[0])//cell,max(u[0],v[0])//cell+1):
   for iz in range(min(u[1],v[1])//cell,max(u[1],v[1])//cell+1):index[ix,iz].append((u,v))
 return index,cell
def overlap(p,index,cell):
 minx,maxx=min(x for x,z in p),max(x for x,z in p)
 minz,maxz=min(z for x,z in p),max(z for x,z in p)
 seen=set()
 for ix in range(minx//cell,maxx//cell+1):
  for iz in range(minz//cell,maxz//cell+1):
   for a,b in index.get((ix,iz),[]):
    if (a,b) in seen:continue
    seen.add((a,b))
    if max(a[0],b[0])<minx or min(a[0],b[0])>maxx or max(a[1],b[1])<minz or min(a[1],b[1])>maxz:continue
    if pointinside(p,a) or pointinside(p,b) or any(crossing(a,b,u,v) for u,v in zip(p,p[1:]+p[:1])):return True
 return False
def ring_members(e):
 # Join exact source member endpoints, never bridge gaps. Skip any relation with inner holes.
 m=e.get("members",[])
 if any(x.get("role")=="inner" for x in m):return None
 unused=[x.get("geometry") for x in m if x.get("type")=="way" and x.get("role","") in ("","outer")]
 if not unused or any(not g or len(g)<2 for g in unused):return None
 rings=[]
 while unused:
  p=list(unused.pop(0));guard=0
  while p[0]!=p[-1]:
   guard+=1
   if guard>len(m):return None
   i=next((i for i,g in enumerate(unused) if g[0]==p[-1] or g[-1]==p[-1]),None)
   if i is None:return None
   g=unused.pop(i);g=g if g[0]==p[-1] else list(reversed(g))
   p.extend(g[1:])
  rings.append(p)
 return rings
def pack(src,network):
 with zipfile.ZipFile(src) as z:
  raw=z.read("environment.json");provenance=json.loads(z.read("provenance.json"))
 if hashlib.sha256(raw).hexdigest()!=provenance["sha256"]:raise ValueError("Environment raw SHA mismatch")
 d=json.loads(raw);del raw
 if d.get("remark") or d.get("osm3s",{}).get("timestamp_osm_base")!=provenance["snapshot"]:raise ValueError("Partial or inconsistent source")
 bld,areas,lines,trees,pois=[],[],[],[],[]
 stats=Counter();index,cell=road_index(network);relations_used=set()
 for e in d["elements"]:
  t=e.get("tags",{})
  if e.get("type")!="relation" or t.get("natural")!="water":continue
  rings=ring_members(e)
  if not rings:stats["waterRelationsOmittedHolesOrGaps"]+=1;continue
  polys=[shape(g,True) for g in rings]
  if any(p is None for p in polys):stats["waterRelationsInvalid"]+=1;continue
  for p in polys:
   if inside_radius(p):areas.append((int(e["id"]),"water",flat(p)));stats["waterRelationPolygons"]+=1
  relations_used.update(m.get("ref") for m in e.get("members",[]) if m.get("role","") in ("","outer"))
 for e in d["elements"]:
  t=e.get("tags",{});obj=e.get("type");eid=int(e["id"])
  if obj=="node":
   xy=proj(e)
   if math.hypot(*xy)>R*SCALE:continue
   if t.get("natural")=="tree":trees.append((eid,*xy));stats["trees"]+=1
   if t.get("amenity") and t.get("name"):pois.append((eid,t["amenity"],str(t["name"])[:120],*xy));stats["namedPOIs"]+=1
   continue
  if obj!="way":continue
  g=e.get("geometry",[])
  if t.get("building"):
   stats["buildingSourceWays"]+=1
   if len(g)!=len(e.get("nodes",[])):stats["buildingInvalid"]+=1;continue
   p=shape(g,True)
   if p is None:stats["buildingInvalid"]+=1;continue
   if not inside_radius(p):stats["buildingOutside"]+=1;continue
   kind=str(t["building"]);h,flags=hgt(t,kind)
   if overlap(p,index,cell):flags|=8;stats["buildingRoadOverlap"]+=1
   stats["buildings"]+=1
   if flags&1:stats["buildingHeightEstimated"]+=1
   if flags&2:stats["buildingHeightFromLevels"]+=1
   if not flags&1:stats["buildingSourceHeightTag"]+=1
   bld.append((eid,h,flags,kind,flat(p)))
   # Named building amenity location uses centroid only; label location is approximate within source footprint.
   if t.get("amenity") and t.get("name"):
    pois.append((eid,t["amenity"],str(t["name"])[:120],round(statistics.mean(x for x,z in p)),round(statistics.mean(z for x,z in p))));stats["namedPOIs"]+=1
   continue
  if t.get("waterway"):
   p=shape(g,False)
   if p and any(math.hypot(x,z)<=R*SCALE for x,z in p):lines.append((eid,t["waterway"],flat(p)));stats["waterways"]+=1
   else:stats["waterwayOmitted"]+=1
   continue
  kind=t.get("natural") or t.get("landuse")
  if kind:
   if eid in relations_used and kind=="water":stats["waterWayDuplicateRelation"]+=1;continue
   p=shape(g,True)
   if p and inside_radius(p):areas.append((eid,kind,flat(p)));stats["areas"]+=1
   else:stats["areaOmitted"]+=1
 return {"format":"padurenan-environment-v1","scale":SCALE,"buildings":bld,"areas":areas,"waterways":lines,"trees":trees,"pois":pois,"stats":dict(stats),"source":provenance,"heightNote":"Footprints and mapped feature locations from OSM. Height/levels tags when available; missing heights generic approximations. Conflicting buildings retained in source pack with bit 8, excluded from opaque visual meshes pending survey. No inferred footprints."}
def main():
 p=argparse.ArgumentParser(description=__doc__)
 for n in ("source","network","output"):p.add_argument(n,type=Path)
 a=p.parse_args();d=pack(a.source,a.network);blob=gzip.compress(json.dumps(d,ensure_ascii=False,separators=(",",":"),allow_nan=False).encode("utf-8"),compresslevel=6,mtime=0)
 a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_bytes(blob)
 print(json.dumps({"compressedBytes":len(blob),"sha256":hashlib.sha256(blob).hexdigest(),"stats":d["stats"],"areas":len(d["areas"]),"waterways":len(d["waterways"]),"trees":len(d["trees"]),"pois":len(d["pois"])},indent=2))
if __name__=="__main__": main()
