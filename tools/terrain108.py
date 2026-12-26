"""Emit coarse smooth terrain grid plus actual Pangkalan 2 source-derived profile QA.
GLO-30 is a DSM (not surveyed bare earth), median + mean reduce isolated roofs/trees.
Usage: python tools/terrain108.py data108/padurenan-dem-subset.zip data108/padurenan-road-data.zip docs/data108/terrain.json.gz data108/slope-qa.json
"""
import argparse,gzip,hashlib,json,math,statistics,zipfile
from pathlib import Path

CENTER=(-6.3252614,106.9882698)
S,C=math.sin(math.pi/12),math.cos(math.pi/12)

def proj(p):
 n=(p["lat"]-CENTER[0])*110580;e=(p["lon"]-CENTER[1])*110650
 return (-S*n+C*e,-C*n-S*e)

def unproj(x,z):return (CENTER[0]+(-S*x-C*z)/110580,CENTER[1]+(C*x-S*z)/110650)

def grid_sample(grid,x,z,values):
 lat,lon=unproj(x,z)
 gx=(lon-grid["lon0"])/grid["lonStep"];gy=(lat-grid["lat0"])/grid["latStep"];i,j=math.floor(gx),math.floor(gy)
 w,h=grid["width"],grid["height"]
 if not(0<=i<w-1 and 0<=j<h-1):return None
 z00,z01,z10,z11=(values[j*w+i],values[j*w+i+1],values[(j+1)*w+i],values[(j+1)*w+i+1])
 if any(v is None for v in (z00,z01,z10,z11)):return None
 a,b=gx-i,gy-j
 return (z00*(1-a)+z01*a)*(1-b)+(z10*(1-a)+z11*a)*b

def neighborhood(values,w,h,x,y,r):
 return [values[yy*w+xx] for yy in range(max(0,y-r),min(h,y+r+1)) for xx in range(max(0,x-r),min(w,x+r+1)) if values[yy*w+xx] is not None]

def smooth(grid):
 vals,w,h=grid["values"],grid["width"],grid["height"]
 # Preserve genuine broad topography, reduce isolated DSM roof/tree peaks; no interpolation where original sample absent.
 if any(v is None for v in vals):raise ValueError("DEM source grid contains missing values")
 med=[statistics.median(neighborhood(vals,w,h,x,y,1)) for y in range(h) for x in range(w)]
 return [statistics.fmean(neighborhood(med,w,h,x,y,1)) for y in range(h) for x in range(w)]

def profile(road,grid,values):
 p=[proj(q) for q in road["geometry"]]
 cum=0;samples=[];target=0
 for a,b in zip(p,p[1:]):
  dx,dz=b[0]-a[0],b[1]-a[1];L=math.hypot(dx,dz)
  while target<=cum+L and L>0:
   t=(target-cum)/L;x,z=a[0]+t*dx,a[1]+t*dz
   if math.hypot(x,z)<=5000:
    v=grid_sample(grid,x,z,values)
    if v is not None:samples.append({"m":target,"lat":round(unproj(x,z)[0],7),"lon":round(unproj(x,z)[1],7),"DSM_smoothed_m":round(v,2)})
   target+=100
  cum+=L
 gradients=[round((b["DSM_smoothed_m"]-a["DSM_smoothed_m"])/(b["m"]-a["m"])*100,2) for a,b in zip(samples,samples[1:])]
 return {"way":road["id"],"name":road.get("tags",{}).get("name"),"direction":"OSM way first -> last node, not traffic direction","length_m":round(cum,1),"samples":samples,"gradient_pct_between_100m_samples":gradients}

def main():
 p=argparse.ArgumentParser(description=__doc__)
 for n in ("dem","roads","output","qa"):p.add_argument(n,type=Path)
 a=p.parse_args()
 with zipfile.ZipFile(a.dem) as z:
  raw=z.read("dem-grid.json");manifest=json.loads(z.read("manifest.json"));grid=json.loads(raw)
 if hashlib.sha256(raw).hexdigest()!=manifest["gridSHA256"]:raise ValueError("DEM SHA mismatch")
 with zipfile.ZipFile(a.roads) as z: osm=json.loads(z.read("osm.json"))
 vals=smooth(grid)
 origin=grid_sample(grid,0,0,vals)
 if origin is None:raise ValueError("DEM origin missing")
 # Rounded decimeters preserve source height in compact pack; grid spacing is still ~30m.
 quant=[round(v*10) for v in vals]
 qgrid={k:grid[k] for k in ("lat0","lon0","latStep","lonStep","width","height","source")}
 qgrid.update({"format":"padurenan-coarse-dsm-v1","values":quant,"scale":10,"relativeOrigin":origin,"processing":"3x3 median then 3x3 mean native DSM; 0.1m storage quantization; not road-deck survey","sourceGridSHA256":manifest["gridSHA256"]})
 buf=gzip.compress(json.dumps(qgrid,separators=(",",":"),allow_nan=False).encode(),mtime=0)
 a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_bytes(buf)
 # Check broad-grid slopes, for QA only, not physical road grade.
 w,h=grid["width"],grid["height"];dx=abs(grid["lonStep"])*110650;dy=abs(grid["latStep"])*110580
 gradients=[]
 for y in range(h-1):
  for x in range(w-1):
   v=vals[y*w+x];gradients.append(math.hypot((vals[y*w+x+1]-v)/dx,(vals[(y+1)*w+x]-v)/dy)*100)
 qa={"sourceGridSHA256":manifest["gridSHA256"],"terrainGzipSHA256":hashlib.sha256(buf).hexdigest(),"origin_m":origin,"smoothedRange_m":[min(vals),max(vals)],"gridGradient_pct":{k:round(v,2) for k,v in zip(("median","p95","p99","maximum"),(statistics.median(gradients),sorted(gradients)[round(.95*len(gradients))],sorted(gradients)[round(.99*len(gradients))],max(gradients)))},
 "profileWarning":"Broad surface elevations derived from filtered DSM, not surveyed carriageway or exact slope. Building/vegetation effects may remain. Do not infer bridge/tunnel deck heights.",
 "profiles":[profile(w,grid,vals) for w in osm["elements"] if w.get("id") in {573343323,573343610,568859492,264713255}]}
 a.qa.parent.mkdir(parents=True,exist_ok=True);a.qa.write_text(json.dumps(qa,indent=2))
 print(json.dumps({"bytes":len(buf),"sha256":qa["terrainGzipSHA256"],"origin":origin,"smoothedRange":qa["smoothedRange_m"],"gradient":qa["gridGradient_pct"],"profiles":[{"way":k["way"],"sampleCount":len(k["samples"]),"minmax":[min(s["DSM_smoothed_m"] for s in k["samples"]),max(s["DSM_smoothed_m"] for s in k["samples"])],"gradient":k["gradient_pct_between_100m_samples"]} for k in qa["profiles"]]},indent=2))

if __name__=="__main__": main()
