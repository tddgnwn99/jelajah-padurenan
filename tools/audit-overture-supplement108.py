#!/usr/bin/env python3
"""Read-only research audit. No map mutation, no collision/asset integration."""
import collections, datetime, gzip, hashlib, json, math, pathlib, zipfile
from shapely.geometry import Polygon, MultiPolygon, LineString, Point, shape
from shapely.ops import transform
from shapely.strtree import STRtree

OUT=pathlib.Path("overture-research")
RELEASE="2026-12-16.0"
BBOXES={"vida":(106.980479,-6.328187,106.990421,-6.318240),
        "pangkalan2":(107.0074,-6.3522,107.0174,-6.3422)}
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
raw_path=pathlib.Path("data108/padurenan-environment-source.zip")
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
network_path=pathlib.Path("docs/data108/network.json.gz")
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
origin=Point(0,0).buffer(80,quad_segs=32) # research safety around retained landmark, not map change
seen=set();accepted=[];report={}
for pocket,bbox in BBOXES.items():
    p=OUT/f"{pocket}.geojsonseq";stats=collections.Counter();datasets=collections.Counter();accepted_sources=collections.Counter();licenses=collections.Counter();providers=collections.Counter();confidence=collections.Counter();dates=collections.Counter();reasons=collections.Counter();candidate_records=[]
    for f in get_features(p):
        stats["source_features"]+=1;pr=f.get("properties",{}) or {};fid=f.get("id") or pr.get("id")
        geo,all_sources=sources_for_geometry(pr)
        d="|".join(sorted({str(s.get("dataset") or s.get("provider") or "unknown") for s in geo})) or "unknown"
        datasets[d]+=1
        for source in all_sources:
            licenses[str(source.get("license") or "not supplied")]+=1
            providers[str(source.get("provider") or "not supplied")]+=1
        for source in geo:
            c=source.get("confidence")
            if isinstance(c,(int,float)) and not isinstance(c,bool) and math.isfinite(c) and 0<=c<=1:confidence[f"{min(9,int(c*10))/10:.1f}-{min(10,int(c*10)+1)/10:.1f}"]+=1
            else:confidence["not supplied"]+=1
            dates[str(source.get("update_time") or "not supplied")[:10]]+=1
        if not geo:confidence["no geometry/root source"]+=1
        reason=None
        if not fid:reason="missing_id"
        elif fid in seen:reason="duplicate_gers"
        else:seen.add(fid)
        if reason is None:
            if not geo:reason="missing_geometry_provenance"
            elif any(is_osm(s) for s in geo):reason="geometry_source_osm"
        g=None
        if reason is None:
            try:
                g=local_geo(shape(f["geometry"]))
                if g.geom_type not in ("Polygon","MultiPolygon") or not g.is_valid or g.is_empty:reason="invalid_polygon"
                elif g.geom_type=="MultiPolygon" or len(g.interiors)>0:reason="complex_geometry_not_current_renderer"
                elif g.area<10:reason="tiny_under_10m2"
                elif not circle.covers(g):reason="outside_5km_radius"
                elif origin.intersects(g):reason="retained_origin_research_buffer"
            except (KeyError,TypeError,ValueError):reason="invalid_geometry"
        if reason is None:
            # Reject overlap, touch or <0.75m gap; report IoU>=0.5 separately.
            candidate=g.buffer(.75)
            indices=t_osm.query(candidate,predicate="intersects")
            if len(indices):
                iou=0.0;inter=False
                for n in indices:
                    q=osm_polys[int(n)];a=g.intersection(q).area
                    if a>0:inter=True;iou=max(iou,a/(g.area+q.area-a))
                reason="osm_duplicate_iou>=0.5" if iou>=.5 else ("osm_other_overlap" if inter else "osm_touch_or_gap<0.75m")
            elif len(t_road.query(g,predicate="intersects")):reason="source_road_strip_plus_0.8m"
            elif len(t_water.query(g,predicate="intersects")):reason="mapped_water_overlap"
        if reason is None:
            # Provider-specific ML scores are not comparable or mandatory.
            # Record low supplied scores rather than claiming certainty.
            vals=[s["confidence"] for s in geo if isinstance(s.get("confidence"),(int,float)) and not isinstance(s.get("confidence"),bool) and 0<=s["confidence"]<=1]
            if vals and min(vals)<.65:reason="geometry_confidence_below_0.65"
        if reason:
            reasons[reason]+=1;continue
        candidate_records.append((fid,g,f,d,geo))
    # Additional overlap audit among candidate supplemental polygons. Reject both
    # overlapping/touching candidates, instead of guessing which one is correct.
    candidates=[v[1] for v in candidate_records];tree=STRtree(candidates);excluded=set()
    for i,g in enumerate(candidates):
        for j in tree.query(g,predicate="intersects"):
            j=int(j)
            if i!=j:excluded.update((i,j))
    reasons["supplement_overlap_or_touch"]=len(excluded)
    for i,(fid,g,f,d,geo) in enumerate(candidate_records):
        if i in excluded:continue
        stats["research_candidates_nonoverlap"]+=1;accepted_sources[d]+=1
        if any(s.get("confidence") is None for s in geo):stats["candidate_confidence_not_supplied"]+=1
        if not any(s.get("confidence") is not None for s in geo):stats["candidate_no_geometry_confidence"]+=1
        accepted.append(dict(pocket=pocket,gers_id=fid,geometry_source=geo,area_m2=round(g.area,3),properties=f.get("properties",{}),geometry=f["geometry"]))
    report[pocket]={"bbox_wsen":bbox,"raw_bytes":p.stat().st_size,"raw_sha256":sha(p),"counts":dict(stats),"geometry_datasets":dict(datasets),"geometry_confidence_histogram":dict(confidence),"source_licenses":dict(licenses),"source_providers":dict(providers),"geometry_source_update_dates":dict(dates),"rejections":dict(reasons),"candidate_geometry_datasets":dict(accepted_sources)}
# Bounded candidate provenance+geometry report (still no game map changes).
# Limit records saved to 5000 for research; report full count and explicit cap.
saved=0;written=0
with (OUT/"review-candidates.jsonl").open("wb") as f:
    for a in accepted[:5000]:
        line=(json.dumps(a,ensure_ascii=False,separators=(",",":"))+"\n").encode()
        if written+len(line)>8*1024*1024:break
        f.write(line);written+=len(line);saved+=1
result={"status":"research-only; not surveyed or placed in game, no coverage claim","release":RELEASE,"acquired_utc":datetime.datetime.now(datetime.timezone.utc).isoformat(),"source":"https://docs.overturemaps.org/guides/buildings/","license":"Building theme ODbL 1.0; source-specific attribution https://docs.overturemaps.org/attribution/#buildings","original_osm_zip_sha256":sha(raw_path),"road_pack_sha256":sha(network_path),"raw_osm_footprints_examined":len(osm_polys),"raw_osm_invalid_repairs_for_audit_only":raw_invalid,"mapped_water_polygons_examined":len(water_polys),"road_strips_examined":len(road_polys),"pockets":report,"review_records_saved":saved,"review_record_bytes":written,"review_candidate_total":len(accepted),"limitations":["Overture mixed-source roofprints may be inaccurate, especially ML; no confidence is a survey or building use verification.","No rendered/collision change. Filter is deliberately conservative; any road/OSM/source conflicts excluded.","Road strips use existing game widths, most estimated, plus 0.8m.","Original OSM source valid priority, complex polygons only counted then skipped for current renderer.","This trial covers two small boxes only; not the full 5km.","Reject candidate footpoint beyond radius; never trim geometry to fabricate wall edges."]}
(OUT/"report.json").write_text(json.dumps(result,indent=2,ensure_ascii=False),encoding="utf-8")
print(json.dumps(result,indent=2,ensure_ascii=False))
