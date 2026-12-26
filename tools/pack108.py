"""Compile the actual OSM source ZIP into a compact 0.1m road-check network.
No synthetic roads or grades. Unknown road width uses labeled visual estimate.
Usage: python tools/pack108.py data108/padurenan-road-data.zip docs/data108/network.json.gz
"""
import argparse
import gzip
import hashlib
import json
import math
import re
import zipfile
from pathlib import Path
from collections import Counter

CENTER=(-6.3252614,106.9882698)
RADIUS=5000
SCALE=10
S,C=math.sin(math.pi/12),math.cos(math.pi/12)
# Approximate display widths, NOT survey data, used only when width missing.
WIDTHS={"motorway":15,"motorway_link":7,"trunk":10,"trunk_link":7,"primary":8,"primary_link":5,"secondary":7,"secondary_link":5,"tertiary":6,"tertiary_link":4,"residential":4,"unclassified":4,"living_street":3,"service":3,"track":2.5,"path":1.5,"footway":1.5,"pedestrian":2.5,"cycleway":1.5,"steps":1.2,"bridleway":1.5}
NONDRIVE={"path","footway","pedestrian","cycleway","steps","bridleway","platform","corridor","elevator","motorway","motorway_link"}
OMIT={"construction","proposed","abandoned","raceway"}
DENY={"no","private","agricultural","forestry"}

def project(p):
    n=(p["lat"]-CENTER[0])*110580
    e=(p["lon"]-CENTER[1])*110650
    return (-S*n+C*e,-C*n-S*e)

def clip(a,b):
    dx,dz=b[0]-a[0],b[1]-a[1]
    aa=dx*dx+dz*dz
    if aa<1e-12:return None
    bb=2*(a[0]*dx+a[1]*dz)
    cc=a[0]*a[0]+a[1]*a[1]-RADIUS*RADIUS
    dis=bb*bb-4*aa*cc
    if dis<0:return None
    u=max(0,(-bb-math.sqrt(dis))/(2*aa))
    v=min(1,(-bb+math.sqrt(dis))/(2*aa))
    return (u,v) if v>u else None

def width(t,kind):
    val=t.get("width","")
    if isinstance(val,str) and re.fullmatch(r"[0-9]+(?:\.[0-9]+)?(?:\s*m)?",val.strip()):
        w=float(val.strip().rstrip("m"))
        if .6 <= w <= 50:return round(w*10),False
    return round(WIDTHS.get(kind,2.5)*10),True

def pack(source):
    with zipfile.ZipFile(source) as archive:
        raw=archive.read("osm.json")
        provenance=json.loads(archive.read("provenance.json"))
    if hashlib.sha256(raw).hexdigest()!=provenance["sha256"]:raise ValueError("Raw OSM SHA mismatch")
    osm=json.loads(raw)
    if osm.get("remark") or not osm.get("osm3s",{}).get("timestamp_osm_base"):raise ValueError("Partial OSM response")
    if provenance["snapshot"]!=osm["osm3s"]["timestamp_osm_base"]:raise ValueError("Snapshot mismatch")
    nodes,edges,kinds=[],[],[]
    node_ids,kind_ids={},{}
    stats=Counter()
    names={}
    def node(key,point):
        xy=tuple(round(v*SCALE) for v in point)
        if key in node_ids:
            i=node_ids[key]
            if nodes[i]!=xy:raise ValueError("OSM shared node coordinate mismatch")
            return i
        i=len(nodes);node_ids[key]=i;nodes.append(xy);return i
    for w in osm["elements"]:
        t=w.get("tags",{})
        kind=t.get("highway")
        if w.get("type")!="way" or not kind or kind in OMIT:continue
        if len(w.get("geometry",[]))!=len(w.get("nodes",[])) or len(w.get("nodes",[]))<2:raise ValueError("Incomplete OSM geometry")
        if kind not in kind_ids:kind_ids[kind]=len(kinds);kinds.append(kind)
        flags=0; ow=t.get("oneway")
        if ow=="-1":flags|=2
        elif ow in ("yes","1","true") or (ow not in ("no","0","false") and t.get("junction")=="roundabout"):flags|=1
        elevated=(t.get("bridge","no")!="no" or t.get("tunnel","no")!="no" or t.get("layer","0")!="0")
        if elevated:flags|=4
        if kind in NONDRIVE or any(t.get(k) in DENY for k in ("access","vehicle","motor_vehicle","motorcycle")):flags|=8
        wd,estimated=width(t,kind)
        if estimated:flags|=16
        g=w["geometry"]; ids=w["nodes"]
        for i in range(1,len(g)):
            a,b=project(g[i-1]),project(g[i])
            interval=clip(a,b)
            if interval is None:continue
            u,v=interval
            point=lambda f:(a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f)
            layer=t.get("layer","0")
            keya=f"n:{ids[i-1]}@{layer}" if u==0 else f"c:{w['id']}:{i}:a"
            keyb=f"n:{ids[i]}@{layer}" if v==1 else f"c:{w['id']}:{i}:b"
            aa,bb=node(keya,point(u)),node(keyb,point(v))
            if nodes[aa]==nodes[bb]:stats["subDecimeterSegments"]+=1;continue
            edges.append((aa,bb,wd,kind_ids[kind],flags,int(w["id"])))
            stats["segments"]+=1
            if flags&4:stats["unresolvedElevated"]+=1
            if flags&8:stats["restricted"]+=1
            if flags&16:stats["estimatedWidths"]+=1
            if not flags&12:stats["driveableProvisional"]+=1
            if t.get("name"):names[str(w["id"])]=t["name"]
    if not edges:raise ValueError("Empty network")
    stats["nodes"]=len(nodes)
    if max(math.hypot(x,z)/SCALE for x,z in nodes)>RADIUS+.08:raise ValueError("Coordinate outside radius")
    result={"format":"padurenan-road-network-v1","scale":SCALE,"center":CENTER,"radius":RADIUS,"nodes":nodes,"edges":edges,"kinds":kinds,"names":names,"source":provenance,"stats":dict(stats),"elevation":"Unknown except existing illustrative Vida grade in preview","widthEstimateFlag":16}
    return result

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("source",type=Path)
    p.add_argument("output",type=Path)
    args=p.parse_args()
    result=pack(args.source)
    encoded=json.dumps(result,ensure_ascii=False,separators=(",",":"),allow_nan=False).encode("utf-8")
    compressed=gzip.compress(encoded,compresslevel=6,mtime=0)
    args.output.parent.mkdir(parents=True,exist_ok=True)
    args.output.write_bytes(compressed)
    print(json.dumps({"compressedBytes":len(compressed),"uncompressedBytes":len(encoded),"sha256":hashlib.sha256(compressed).hexdigest(),"stats":result["stats"]},indent=2))

if __name__=="__main__":main()
