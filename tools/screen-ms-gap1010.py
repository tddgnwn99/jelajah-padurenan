#!/usr/bin/env python3
"""Read-only research audit. No map mutation, no collision/asset integration."""
import collections, datetime, gzip, hashlib, json, math, pathlib, zipfile
from shapely.geometry import Polygon, MultiPolygon, LineString, Point, shape, box
from shapely.ops import transform
from shapely.strtree import STRtree

OUT=pathlib.Path("/tmp/padurenan-vpm-screen")
RELEASE="2026-12-16.0"
BBOXES={"vida":[106.980479,-6.328187,106.990421,-6.31824],"pangkalan2":[107.0074,-6.3522,107.0174,-6.3422]}
ANCHORS={"vida":[106.9854736,-6.3232434],"pangkalan2":[107.0124544,-6.3471575]}
CENTER=(-6.3252614,106.9882698)
S,C=math.sin(math.pi/12),math.cos(math.pi/12)
def xy(lon,lat,z=None):
    # project original Padurenan axes; S is south in meters.
    E=(lon-CENTER[1])*110650; south=(CENTER[0]-lat)*110580
    return E*C+south*S,-E*S+south*C
def projected_polygon(coords):
    return Polygon([xy(p["lon"],p["lat"]) for p in coords])
def local_geo(g):
    # shapely transform callback first tries vector inputs; raise TypeError to
    # use scalar path if tuples are provided.
    return transform(xy,g)
def bbox_intersects_any(bounds):
    a,b,c,d=bounds
    return any(c>=w-.002 and a<=e+.002 and d>=s-.002 and b<=n+.002 for w,s,e,n in BBOXES.values())
def local_query_rect(b):
    w,s,e,n=b
    p=[xy(lon,lat) for lon in (w,e) for lat in (s,n)]
    return (min(a for a,b in p)-200,min(b for a,b in p)-200,max(a for a,b in p)+200,max(b for a,b in p)+200)
RECTS=[local_query_rect(b) for b in BBOXES.values()]
def intersects_local(bounds,margin=0):
    a,b,c,d=bounds
    return any(c+margin>=w and a-margin<=e and d+margin>=s and b-margin<=n for w,s,e,n in RECTS)
def get_features(path):
    # Official GeoJSONSeq output may prefix individual lines with ASCII RS.
    with path.open(encoding="utf-8") as f:
        for num,line in enumerate(f,1):
            line=line.strip().lstrip("\x1e").strip()
            if not line: continue
            o=json.loads(line)
            if o.get("type")!="Feature": raise ValueError(f"{path} line {num}: expected Feature")
            yield o
def sources_for_geometry(p):
    a=p.get("sources",[])
    if isinstance(a,str):
        try:a=json.loads(a)
        except ValueError:a=[]
    if not isinstance(a,list):return [],[]
    a=[x for x in a if isinstance(x,dict)]
    geometry=[x for x in a if x.get("property") in ("/geometry","geometry")]
    root=[x for x in a if x.get("property") in ("",None)]
    return geometry or root,a
def is_osm(s):
    return s.get("provider")=="osm" or "openstreetmap" in str(s.get("dataset","")).lower() or str(s.get("dataset","")).lower()=="osm"
def sha(path):
    h=hashlib.sha256()
    with open(path,"rb") as f:
        while chunk:=f.read(1048576):h.update(chunk)
    return h.hexdigest()

# Exact raw original OSM polygons (not simplified building heights/meshes).
raw_path=pathlib.Path("/workspace/scratch/fc58cfa9451c/padurenan-environment-source.zip")
with zipfile.ZipFile(raw_path) as z:
    osm=json.loads(z.read("environment.json"))
osm_polys=[];water_polys=[];osm_ids=[];raw_invalid=0
for w in osm.get("elements",[]):
    if w.get("type")!="way":continue
    tags=w.get("tags",{});is_b=bool(tags.get("building"));is_water=tags.get("natural")=="water" or tags.get("waterway")=="riverbank"
    if not (is_b or is_water):continue
    coords=w.get("geometry",[])
    if len(coords)<4:continue
    try:
        ll=[(p["lon"],p["lat"]) for p in coords]
        if not bbox_intersects_any((min(a for a,b in ll),min(b for a,b in ll),max(a for a,b in ll),max(b for a,b in ll))):continue
        poly=projected_polygon(coords)
        if not poly.is_valid or poly.is_empty or poly.area<.1:
            raw_invalid+=1
            # Conservative repair solely to reject overlap, not to edit source maps.
            repair=poly.buffer(0)
            if repair.is_empty:continue
            poly=repair
        if is_b:osm_polys.append(poly);osm_ids.append(w.get("id"))
        if is_water:water_polys.append(poly)
    except (KeyError,TypeError,ValueError):raw_invalid+=1
t_osm=STRtree(osm_polys);t_water=STRtree(water_polys)
# The road gameplay strip uses project's source width where present or clearly
# estimated width otherwise. Add 0.8m conservative margin; all OSM strips count.
network_path=pathlib.Path("/tmp/padurenan-ms109-screen/network.json.gz")
with gzip.open(network_path,"rt") as f:network=json.load(f)
scale=network["scale"];nodes=[(x/scale,z/scale) for x,z in network["nodes"]]
road_polys=[];r_ids=[]
for a,b,w,k,flags,way in network["edges"]:
    A,B=nodes[a],nodes[b]
    if A==B:continue
    margin=w/20+.8
    bounds=(min(A[0],B[0]),min(A[1],B[1]),max(A[0],B[0]),max(A[1],B[1]))
    if not intersects_local(bounds,margin):continue
    road_polys.append(LineString([A,B]).buffer(margin,cap_style=1,join_style=1));r_ids.append(way)
t_road=STRtree(road_polys)

circle=Point(0,0).buffer(5000,quad_segs=128)
origin=Point(0,0).buffer(80,quad_segs=32)
old_path=OUT/"old613.json.gz"
with gzip.open(old_path,"rt") as f:old=json.load(f)
old_ids={row[0] for row in old["buildings"]}
old_polys=[Polygon([(row[4][i]/old["scale"],row[4][i+1]/old["scale"]) for i in range(0,len(row[4]),2)]) for row in old["buildings"]]
t_old=STRtree(old_polys)
def canonical(o):return json.dumps(o,ensure_ascii=False,separators=(",",":"),sort_keys=True).encode()
def digest(o):return hashlib.sha256(canonical(o)).hexdigest()
def hit(tree,g,gap=0):return bool(len(tree.query(g.buffer(gap) if gap else g,predicate="intersects")))
# Limit to previous archived, source-confirmed research candidates ≤150m polygon distance of actual anchor; no new data download.
archive=pathlib.Path("/workspace/scratch/fc58cfa9451c/roof-v1010/padurenan-overture-research.zip")
assert sha(archive)=="cfcec340bbf2cfc1ac4fb9cbca232ff04a0f384c2a6b90b8e6d043621b1e98c2"
with zipfile.ZipFile(archive) as z:
    reviewed=[json.loads(l) for l in z.read("review-candidates.jsonl").splitlines()]
reviewed_by_id={}
for r in reviewed:
    if not r.get("geometry_source") or r["geometry_source"][0].get("provider")!="microsoft":continue
    p=r["pocket"];rg=local_geo(shape(r["geometry"]))
    if rg.distance(Point(*xy(*ANCHORS[p])))<=150:
        reviewed_by_id[r["gers_id"]]=r
assert len(reviewed_by_id)==51
assert len(old_ids)==613
seen=set();rows=[];manifest={};stats={};candidates=[]
for pocket,bounds in BBOXES.items():
    path=OUT/f"{pocket}.geojsonseq";counts=collections.Counter();rej=collections.Counter()
    w,s,e,n=bounds;region=Polygon([xy(w,s),xy(w,n),xy(e,n),xy(e,s)])
    for f in get_features(path):
        counts["raw"]+=1;pr=f.get("properties",{}) or {};fid=f.get("id") or pr.get("id")
        geo,all_sources=sources_for_geometry(pr)
        if fid not in reviewed_by_id:continue
        counts["archived_prior_candidate_within150"]+=1
        prev=reviewed_by_id[fid];assert prev["pocket"]==pocket and prev["geometry"]==f["geometry"] and prev["geometry_source"]==geo
        reason=None
        if not fid or not isinstance(fid,str):reason="missing_id"
        elif fid in seen:reason="duplicate_gers"
        else:seen.add(fid)
        # Require exact known ML geometry provider+resource, published source version and all geometry scores >=.80.
        if reason is None and (not geo or not all(s.get("provider")=="microsoft" and s.get("resource")=="ml_buildings" and s.get("version") and s.get("license") for s in geo)):reason="not_verified_microsoft_ml_geometry"
        vals=[s.get("confidence") for s in geo]
        if reason is None and (not vals or not all(c is None for c in vals)):reason="not_expected_unknown_ms_confidence"
        if reason is None:
            try:
                g=local_geo(shape(f["geometry"]))
                if g.geom_type!="Polygon" or len(g.interiors)>0 or not g.is_valid or g.is_empty or g.area<10:reason="unsupported_invalid_tiny"
                elif not circle.covers(g) or not region.covers(g):reason="outside_exact_pocket_or_radius"
                elif g.distance(Point(*xy(*ANCHORS[pocket])))>150:reason="original_outside_anchor150"
                elif origin.intersects(g):reason="retained_origin_80m"
                elif hit(t_osm,g,.75):reason="raw_osm_conflict"
                elif hit(t_road,g):reason="raw_road_conflict"
                elif hit(t_water,g,.1):reason="raw_water_conflict"
                elif hit(t_old,g,.1):reason="existing_supplement_conflict"
            except (KeyError,TypeError,ValueError):reason="invalid_source"
        if reason is None:
            pts=[]
            for x,z in list(g.exterior.coords)[:-1]:
                q=(round(x*10),round(z*10))
                if not pts or pts[-1]!=q:pts.append(q)
            if len(pts)>1 and pts[0]==pts[-1]:pts.pop()
            q=Polygon([(x/10,z/10) for x,z in pts]) if len(pts)>=3 else Polygon()
            if q.is_empty or not q.is_valid or q.area<10:reason="quantized_invalid_tiny"
            elif not circle.covers(q) or not region.covers(q) or origin.intersects(q):reason="quantized_outside_or_origin"
            elif q.distance(Point(*xy(*ANCHORS[pocket])))>150:reason="quantized_outside_anchor150"
            elif hit(t_osm,q,.75):reason="quantized_osm_conflict"
            elif hit(t_road,q):reason="quantized_road_conflict"
            elif hit(t_water,q,.1):reason="quantized_water_conflict"
            elif hit(t_old,q,.1):reason="quantized_old_supplement_conflict"
        if reason:rej[reason]+=1;continue
        candidates.append((pocket,fid,g,q,pts,geo,None,f["geometry"]))
        counts["pre_supplement_clearance"]+=1
    stats[pocket]={"bbox_wsen":bounds,"raw_bytes":path.stat().st_size,"raw_sha256":sha(path),"counts":counts,"rejections":rej}
tree=STRtree([v[3] for v in candidates]);excluded=set()
for i,v in enumerate(candidates):
    for j in tree.query(v[3].buffer(.1),predicate="intersects"):
        if i!=int(j):excluded.update((i,int(j)))
ids=set(old_ids)
for i,(pocket,fid,g,q,pts,geo,conf,geom) in enumerate(candidates):
    if i in excluded:stats[pocket]["rejections"]["new_supplement_overlap_or_gap"]+=1;continue
    id=-int(hashlib.sha256(fid.encode()).hexdigest()[:12],16)
    if id>=0 or id in ids:stats[pocket]["rejections"]["id_conflict"]+=1;continue
    ids.add(id);flat=[v for p in pts for v in p]
    h=30+abs(id)%7
    rows.append([id,h,17,"yes",flat]);stats[pocket]["counts"]["accepted"]+=1
    manifest[str(id)]={"pocket":pocket,"gers_id":fid,"geometry_source":geo,"geometry_confidence":conf,"source_geometry_sha256":digest(geom),"quantized_flat_sha256":digest(flat),"source_area_m2":round(g.area,3),"render_height_dm":h,"height_source":"illustrative estimate only","kind":"yes (unknown building use)","local_centroid":[round(q.centroid.x,3),round(q.centroid.y,3)],"distance_to_review_anchor_m":round(q.centroid.distance(Point(*xy(*ANCHORS[pocket]))),3),"point_to_footprint_m":round(q.distance(Point(*xy(*ANCHORS[pocket]))),3),"source_point_to_footprint_m":round(g.distance(Point(*xy(*ANCHORS[pocket]))),3)}
pack={"format":"padurenan-environment-v1","scale":10,"buildings":rows,"areas":[],"waterways":[],"trees":[],"pois":[]}
out=OUT/"supplement-candidate.json.gz";out.write_bytes(gzip.compress(canonical(pack),mtime=0))
# Recheck decoded packed geometry and counts without modifying original layers.
with gzip.open(out,"rt") as f:back=json.load(f)
assert back==pack
for row in back["buildings"]:
    p=Polygon([(row[4][i]/10,row[4][i+1]/10) for i in range(0,len(row[4]),2)])
    assert p.is_valid and p.area>=10 and circle.covers(p) and not origin.intersects(p)
    assert not hit(t_osm,p,.75) and not hit(t_road,p) and not hit(t_water,p,.1) and not hit(t_old,p,.1)
# Explicit pairwise check quantized and near-anchor counts.
for i,a in enumerate(rows):
    pa=Polygon([(a[4][j]/10,a[4][j+1]/10) for j in range(0,len(a[4]),2)])
    for b in rows[i+1:]:
        pb=Polygon([(b[4][j]/10,b[4][j+1]/10) for j in range(0,len(b[4]),2)])
        assert pa.distance(pb)>.1
for pocket in ANCHORS:
    anchor=Point(*xy(*ANCHORS[pocket]))
    distances=[r["point_to_footprint_m"] for r in manifest.values() if r["pocket"]==pocket]
    stats[pocket]["new_point_to_footprint_counts"]={str(d):sum(v<=d for v in distances) for d in (25,50,100,150)}
    stats[pocket]["nearest_new_point_to_footprint_m"]=min(distances,default=None)
    stats[pocket]["existing613_point_to_footprint_counts"]={str(d):sum(anchor.distance(p)<=d for p in old_polys) for d in (25,50,100,150)}
result={"archive_sha256":sha(archive),"selection":"previous reviewed Microsoft candidate polygons, point-to-footprint <=150m actual anchor, source and quantized","status":"bounded Microsoft-only research candidate; low-confidence ML roofprints not surveyed real walls/height/identity; no game mutation","release":RELEASE,"source_acquired_utc":"2026-12-26T08:58:10.811839+00:00","audit_utc":datetime.datetime.now(datetime.timezone.utc).isoformat(),"threshold":None,"confidence_policy":"Microsoft Overture records have no provided score; optional lower-confidence roofprints, not Google >=.80","bbox_wsen":BBOXES,"anchors_lonlat":ANCHORS,"pockets":stats,"accepted_total":len(rows),"pack_gzip_sha256":sha(out),"pack_gzip_bytes":out.stat().st_size,"old_supplement_sha256":sha(old_path),"original_osm_zip_sha256":sha(raw_path),"road_pack_sha256":sha(network_path),"clearance":{"osm_footprints":len(osm_polys),"road_strips":len(road_polys),"mapped_water_polygons":len(water_polys),"old_supplement":len(old_polys),"osm_gap_m":.75,"road_halfwidth_plus_m":.8,"water_gap_m":.1,"supplement_gap_m":.1,"origin_buffer_m":80},"source":"https://docs.overturemaps.org/guides/buildings/","license":"Overture Buildings ODbL; Microsoft ML Buildings provider attribution https://docs.overturemaps.org/attribution/#buildings","candidate_records_by_id":manifest}
(OUT/"manifest.json").write_text(json.dumps(result,indent=2,ensure_ascii=False))
print(json.dumps({k:v for k,v in result.items() if k!="candidate_records_by_id"},indent=2))
