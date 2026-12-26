"""Windows/local fallback: obtain source-data candidate; never activate game map.
Prerequisites: Python 3.12 x64, Node.js 20+, rasterio>=1.4,<2.
From the downloaded/extracted V10.8 candidate: py -3.12 tools/acquire108.py
Downloads one bounded Overpass query and two public Copernicus GLO-30 COGs.
No API key. Source terms: https://www.openstreetmap.org/copyright
https://registry.opendata.aws/copernicus-dem/ and
https://copernicus-dem-30m.s3.amazonaws.com/readme.html
"""
import argparse
import contextlib
import datetime as dt
import hashlib
import json
import math
import shutil
import subprocess
import urllib.parse
import urllib.request
from pathlib import Path

CENTER = (-6.3252614, 106.9882698)
# In addition to the importer's 5 km disk, preserve a 200 m road-query margin.
QUERY = "[out:json][timeout:90];way[highway](around:5200,-6.3252614,106.9882698);out geom;"
OVERPASS = "https://overpass-api.de/api/interpreter"
ALTERNATE = "https://overpass.private.coffee/api/interpreter"
BUCKET = "https://copernicus-dem-30m.s3.amazonaws.com/"
TILES = [f"Copernicus_DSM_COG_10_S07_00_E{i:03d}_00_DEM" for i in (106, 107)]
URLS = [f"{BUCKET}{name}/{name}.tif" for name in TILES]
# Actual sampling margin exceeds the projected 5 km radius in both axes.
BOUNDS = (106.940, -6.374, 107.037, -6.277)
HEADERS = {"User-Agent": "Padurenan-V108-local-data-import/1.0 (one-off research)"}

def read_json(p):
    return json.loads(p.read_text(encoding="utf-8"))

def save_json(p, obj):
    tmp = p.with_suffix(p.suffix + ".part")
    tmp.write_text(json.dumps(obj, ensure_ascii=False, allow_nan=False, separators=(",", ":")), encoding="utf-8")
    tmp.replace(p)

def digest(p):
    with p.open("rb") as stream:
        return hashlib.file_digest(stream, "sha256").hexdigest()

def fetch(url, target, data=None):
    if target.exists():
        print("Reusing local file:", target.name, flush=True)
        return False
    print("Downloading:", url, flush=True)
    tmp = target.with_suffix(target.suffix + ".part")
    try:
        req = urllib.request.Request(url, data=data, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=180) as response, tmp.open("wb") as out:
            shutil.copyfileobj(response, out, length=1024*1024)
        tmp.replace(target)
        return True
    except Exception as exc:
        tmp.unlink(missing_ok=True)
        raise RuntimeError(f"{url}: {exc}. No retries or simulated data.") from exc

def check_osm(data):
    if data.get("remark") or not data.get("osm3s", {}).get("timestamp_osm_base"):
        raise ValueError("OSM response missing snapshot timestamp or returned warning. Delete the cached osm.json and rerun later.")
    ways = [w for w in data.get("elements", []) if w.get("type") == "way" and w.get("tags", {}).get("highway")]
    if not ways:
        raise ValueError("No roads returned; source extract unusable.")
    for w in ways:
        geometry = w.get("geometry", [])
        if len(geometry) < 2 or len(geometry) != len(w.get("nodes", [])):
            raise ValueError(f"Incomplete geometry for OSM way {w.get('id')}")
        if any(not isinstance(p, dict) or not all(isinstance(p.get(k), (int, float)) and math.isfinite(p[k]) for k in ("lat","lon")) for p in geometry):
            raise ValueError(f"Invalid coordinate in way {w.get('id')}")
    print(f"OSM timestamp: {data['osm3s']['timestamp_osm_base']}; roads/paths: {len(ways)}", flush=True)

def make_grid(paths, output):
    import numpy as np
    import rasterio
    from rasterio.merge import merge
    with contextlib.ExitStack() as stack:
        rasters = [stack.enter_context(rasterio.open(p)) for p in paths]
        ref = rasters[0]
        if ref.crs is None or ref.crs.to_epsg() != 4326:
            raise ValueError(f"Unexpected CRS {ref.crs}; must explicitly reproject to EPSG:4326 before import.")
        dx, dy = ref.res
        if not math.isclose(dx, 1/3600, abs_tol=1e-8) or not math.isclose(dy, 1/3600, abs_tol=1e-8):
            raise ValueError("Unexpected source resolution: expected one arc-second GLO-30.")
        for ds in rasters:
            if ds.crs != ref.crs or ds.count != 1 or ds.transform.b != 0 or ds.transform.d != 0 or not math.isclose(ds.transform.a, dx, abs_tol=1e-10) or not math.isclose(ds.transform.e, -dy, abs_tol=1e-10):
                raise ValueError("Unexpected DEM grid alignment or bands")
            ix = (ds.transform.c-ref.transform.c)/dx
            iy = (ds.transform.f-ref.transform.f)/dy
            if not math.isclose(ix, round(ix), abs_tol=1e-6) or not math.isclose(iy, round(iy), abs_tol=1e-6):
                raise ValueError("Source DEM tiles not on common pixel lattice")
        # Crop to the native pixel lattice, not rounded degrees. Preserve pixel centres.
        left,bottom,right,top = BOUNDS
        x0,y0 = ref.transform.c,ref.transform.f
        bounds = (x0+math.floor((left-x0)/dx)*dx, y0+math.floor((bottom-y0)/dy)*dy,
                  x0+math.ceil((right-x0)/dx)*dx, y0+math.ceil((top-y0)/dy)*dy)
        arr, affine = merge(rasters, bounds=bounds, res=(dx,dy), nodata=-99999.0, dtype="float32", masked=True)
        raw = arr[0].filled(np.nan)
        if not np.isfinite(raw).any():
            raise ValueError("No valid elevation pixels in cropped area.")
        height,width = raw.shape
        lon0,lat0 = affine*(0.5,0.5)
        values = [float(v) if math.isfinite(float(v)) and float(v) != -99999.0 else None for v in raw.ravel()]
        source = {
            "dataset":"Copernicus DEM GLO-30 Public, 2021 release (distributed as COG)",
            "license":"Copernicus DEM GLO-30 Public license; see provider terms",
            "datum":"Vertical EGM2008; horizontal WGS84",
            "url":"https://registry.opendata.aws/copernicus-dem/",
            "date":dt.datetime.now(dt.timezone.utc).isoformat(),
            "tiles":[{"url":u,"sha256":digest(p)} for u,p in zip(URLS,paths)],
            "limitations":"DSM 1 arc-second including buildings/vegetation; not a surveyed road-deck elevation."
        }
        grid = {"lat0":lat0,"lon0":lon0,"latStep":float(affine.e),"lonStep":float(affine.a),
                "width":width,"height":height,"nodata":None,"values":values,"source":source}
        print(f"DEM crop: {width}x{height}; valid pixels {sum(v is not None for v in values)}/{len(values)}", flush=True)
        save_json(output, grid)

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--output", type=Path, default=Path.home()/"Downloads"/"Padurenan-108-data")
    parser.add_argument("--endpoint", choices=[OVERPASS, ALTERNATE], default=OVERPASS, help="Select documented public Overpass provider; no automatic repeated retries")
    parser.add_argument("--roads-only", action="store_true", help="No DEM download or rasterio needed; unknown grades stay null")
    parser.add_argument("--grades", type=Path, help="Explicit visual grade anchors JSON with evidence for verified OSM segment IDs")
    args=parser.parse_args()
    if not shutil.which("node"):
        raise RuntimeError("Install Node.js 20+ and reopen PowerShell first.")
    if not args.roads_only:
        import rasterio
        print("Rasterio", rasterio.__version__, flush=True)
    out=args.output.expanduser().resolve()
    out.mkdir(parents=True, exist_ok=True)
    osm=out/"osm.json"
    fresh=fetch(args.endpoint,osm,urllib.parse.urlencode({"data":QUERY}).encode())
    data=read_json(osm)
    check_osm(data)
    sidecar=out/"osm-provenance.json"
    rawHash=digest(osm)
    if fresh:
        roadSource={"endpoint":args.endpoint,"query":QUERY,"snapshot":data["osm3s"]["timestamp_osm_base"],"acquired_utc":dt.datetime.now(dt.timezone.utc).isoformat(),"sha256":rawHash}
        save_json(sidecar,roadSource)
    elif sidecar.exists() and read_json(sidecar).get("sha256")==rawHash:
        roadSource=read_json(sidecar)
    else:
        roadSource={"endpoint":None,"query":None,"snapshot":data["osm3s"]["timestamp_osm_base"],"acquired_utc":None,"sha256":rawHash,"note":"Cached or user-supplied file; endpoint and query not independently verified."}
        print("Cached roads: provider/query provenance unknown; do not claim current selected provider supplied them.",flush=True)
    grid=out/"dem-grid.json"
    if not args.roads_only:
        paths = [out/(n+".tif") for n in TILES]
        for url,path in zip(URLS,paths):
            fetch(url,path)
        make_grid(paths, grid)
    candidate=out/"candidate.json"
    command=["node",str(Path(__file__).resolve().with_name("import108.cjs")),str(osm),"--roads-only" if args.roads_only else str(grid),str(candidate)]
    if args.grades:
        command.append(str(args.grades.resolve()))
    subprocess.run(command,check=True)
    coverage=read_json(candidate)["coverage"]
    if not coverage["activationBlocked"]:
        raise RuntimeError("Unexpected importer status")
    manifest={"center":CENTER,"roadsSource":roadSource,"rawOsmSHA256":rawHash,
              "gridSHA256":None if args.roads_only else digest(grid),"candidateSHA256":digest(candidate),"coverage":coverage}
    save_json(out/"manifest.json",manifest)
    print(f"Candidate files: {out} (NOT a playable release; activation blocked)",flush=True)
    counts=coverage["counts"]
    if coverage["demMissing"] or counts["missingGeometry"] or counts["missingHeight"] or not counts["inRadius"]:
        raise RuntimeError("Data candidate has gaps; see manifest.json. Do not treat it as verified map.")

if __name__=="__main__":
    main()
