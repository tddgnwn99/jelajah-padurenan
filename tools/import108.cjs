'use strict';
// Real data only: OSM geometry plus vertically referenced DEM sample grid. No synthetic fallback.
const C={lat:-6.3252614,lon:106.9882698,radius:5000,cell:256};
const theta=Math.PI/12,S=Math.sin(theta),K=Math.cos(theta);
function project(lat,lon){const n=(lat-C.lat)*110580,e=(lon-C.lon)*110650;return [-S*n+K*e,-K*n-S*e]}
function unproject(x,z){return [C.lat+(-S*x-K*z)/110580,C.lon+(K*x-S*z)/110650]}
function clip(a,b,R=C.radius){
 const dx=b[0]-a[0],dz=b[1]-a[1],aa=dx*dx+dz*dz;
 if(!aa)return null;
 const bb=2*(a[0]*dx+a[1]*dz),cc=a[0]*a[0]+a[1]*a[1]-R*R,D=bb*bb-4*aa*cc;
 if(D<0)return null;
 const u=Math.max(0,(-bb-Math.sqrt(D))/(2*aa)),v=Math.min(1,(-bb+Math.sqrt(D))/(2*aa));
 return v>u?[u,v]:null;
}
function makeDEM(d){
 const {lat0,lon0,latStep,lonStep,width,height,values}=d;
 if(!d.source||!d.source.license||!d.source.datum||!d.source.url||!Number.isInteger(width)||!Number.isInteger(height)||width<2||height<2||!latStep||!lonStep||values?.length!==width*height)throw Error('Invalid DEM grid or provenance');
 const sample=(lat,lon)=>{
  const y=(lat-lat0)/latStep,x=(lon-lon0)/lonStep,i=Math.floor(x),j=Math.floor(y);
  if(i<0||j<0||i>=width-1||j>=height-1)return null;
  const z=[values[j*width+i],values[j*width+i+1],values[(j+1)*width+i],values[(j+1)*width+i+1]];
  if(z.some(v=>!Number.isFinite(v)||v===d.nodata))return null;
  const u=x-i,v=y-j;
  return (z[0]*(1-u)+z[1]*u)*(1-v)+(z[2]*(1-u)+z[3]*u)*v;
 };
 const origin=sample(C.lat,C.lon);if(origin===null)throw Error('DEM does not cover verified origin');
 return {origin,sample};
}
// Sourced visual grade anchors are explicit and scoped to a specific OSM way segment.
// Heights use the same local vertical datum; no values should be guessed for unmatched roads.
function gradeSampler(g){
 if(!g||typeof g.source!=='string'||!g.source.trim()||!Array.isArray(g.points)||g.points.length<2)throw Error('Qualitative grade requires provenance and two anchors');
 const p=g.points;
 if(p[0][0]!==0||p.at(-1)[0]!==1||p.some((v,i)=>!Array.isArray(v)||v.length!==2||!v.every(Number.isFinite)||(i>0&&v[0]<=p[i-1][0])))throw Error('Grade requires increasing t=0..1, finite relative-datum heights');
 return t=>{for(let i=1;i<p.length;i++)if(t<=p[i][0]){const [a,h]=p[i-1],[b,k]=p[i];return h+(k-h)*(t-a)/(b-a)}return p.at(-1)[1]};
}
function importData(osm,d,grades={}){
 const roadOnly=d===null;
 if(!grades||typeof grades!=='object'||Array.isArray(grades))throw Error('Grades must be keyed by OSM way ID:segment index');
 const gradeMap=Object.fromEntries(Object.entries(grades).map(([k,g])=>[k,gradeSampler(g)]));
 if(!Array.isArray(osm.elements)||!osm.osm3s?.timestamp_osm_base)throw Error('Expected complete timestamped Overpass JSON (out geom)');
 if(osm.remark)throw Error('Overpass returned a warning; reject partial extract: '+osm.remark);
 const {origin,sample}=roadOnly?{origin:null,sample:()=>null}:makeDEM(d),edges=[],tiles={},nodes={},matchedGrades=new Set();
 const saveNode=(id,p)=>{const prev=nodes[id];if(prev&&Number.isFinite(prev[1])&&Number.isFinite(p[1])&&Math.abs(prev[1]-p[1])>.05)throw Error('Grade junction mismatch at '+id);if(!prev||Number.isFinite(p[1]))nodes[id]=p;};
 const counts={ways:0,missingGeometry:0,missingHeight:0,bridgeTunnel:0,inRadius:0,unknownGrade:0,visualGrade:0};
 for(const w of osm.elements){
  if(w.type!=='way'||!w.tags?.highway||['construction','proposed','abandoned','raceway'].includes(w.tags.highway))continue;
  ++counts.ways;
  if(!Array.isArray(w.geometry)||!Array.isArray(w.nodes)||w.geometry.length!==w.nodes.length){++counts.missingGeometry;continue}
  // Unknown geometry must never be replaced with guesses. Bridge and tunnel remain
  // separate topology; ground-surface DEM cannot certify the carriageway profile.
  const elevated=w.tags.bridge&&w.tags.bridge!=='no'||w.tags.tunnel&&w.tags.tunnel!=='no'||Number(w.tags.layer||0)!==0;
  for(let i=1;i<w.geometry.length;i++){
   const p=w.geometry[i-1],q=w.geometry[i]; if(!p||!q||![p.lat,p.lon,q.lat,q.lon].every(Number.isFinite)){++counts.missingGeometry;continue}
   const a=project(p.lat,p.lon),b=project(q.lat,q.lon),v=clip(a,b);if(!v)continue;
   ++counts.inRadius;const A=[a[0]+(b[0]-a[0])*v[0],a[1]+(b[1]-a[1])*v[0]],B=[a[0]+(b[0]-a[0])*v[1],a[1]+(b[1]-a[1])*v[1]];
   if(elevated){++counts.bridgeTunnel;if(!roadOnly)continue}
   const layer=String(w.tags.layer||0),nodeID=(j,t,endpoint)=>t===endpoint?'n:'+w.nodes[j]+'@'+layer:'edge:'+w.id+':'+i+':'+endpoint;
   const ids=[nodeID(i-1,v[0],0),nodeID(i,v[1],1)];
   const id=String(w.id)+':'+i,g=gradeMap[id],n=Math.max(1,Math.ceil(Math.hypot(B[0]-A[0],B[1]-A[1])/20)),profile=[];
   for(let j=0;j<=n;j++){
    const t=j/n,x=A[0]+(B[0]-A[0])*t,z=A[1]+(B[1]-A[1])*t,[lat,lon]=unproject(x,z),h=sample(lat,lon);
    if(g){profile.push([x,g(v[0]+t*(v[1]-v[0])),z]);continue} if(roadOnly){profile.push([x,null,z]);continue} if(h===null){profile.length=0;break}profile.push([x,h-origin,z]);
   }
   if(!profile.length){++counts.missingHeight;continue}
   if(g){++counts.visualGrade;matchedGrades.add(id)}else if(roadOnly)++counts.unknownGrade;
   saveNode(ids[0],profile[0]);saveNode(ids[1],profile.at(-1));
   const direction=w.tags.oneway==='-1'?-1:(['yes','1','true'].includes(w.tags.oneway)||w.tags.junction==='roundabout'?1:0);
   const e={id,a:ids[0],b:ids[1],direction,osmWay:w.id,gradeStatus:g?'illustrative-sourced':roadOnly?'unknown':'DSM-coarse',gradeSource:g?grades[id].source:null,elevated:!!elevated,tags:{highway:w.tags.highway,name:w.tags.name||null,width:w.tags.width||null,lanes:w.tags.lanes||null,surface:w.tags.surface||null,access:w.tags.access||null,motor_vehicle:w.tags.motor_vehicle||null},profile};edges.push(e);
   // Separate spatial records, with only edge identifiers; global topology is stable.
   const x0=Math.floor(Math.min(A[0],B[0])/C.cell),x1=Math.floor(Math.max(A[0],B[0])/C.cell),z0=Math.floor(Math.min(A[1],B[1])/C.cell),z1=Math.floor(Math.max(A[1],B[1])/C.cell);
   for(let x=x0;x<=x1;x++)for(let z=z0;z<=z1;z++)(tiles[x+':'+z]??=[]).push(id);
  }
 }
 // Every 250m point inside radius must have valid DEM, including non-road ground;
 // no claim road coverage completeness without independent audit.
 for(const key of Object.keys(gradeMap))if(!matchedGrades.has(key))throw Error('Unmatched grade anchor: '+key);
 let demMissing=0,demAudit=0;if(!roadOnly)for(let x=-C.radius;x<=C.radius;x+=250)for(let z=-C.radius;z<=C.radius;z+=250)if(Math.hypot(x,z)<=C.radius){++demAudit;if(sample(...unproject(x,z))===null)++demMissing}
 return {coverage:{center:C,radiusMeters:C.radius,counts,demMissing,demAudit,elevationMode:roadOnly?'qualitative-road-only':'coarse-DSM',status:'UNVERIFIED_CANDIDATE',activationBlocked:true,reasons:['Road coverage must be independently reviewed.','Bridge/tunnel carriageway levels need reviewed visual/vertical separation; unknown heights are not certified flat.','Existing V10.7 paths/collision need explicit seam reconciliation.']},provenance:{roads:{source:'OpenStreetMap contributors',license:'ODbL-1.0',url:'https://www.openstreetmap.org/copyright',timestamp:osm.osm3s.timestamp_osm_base},dem:roadOnly?null:d.source,relativeOrigin:origin},nodes,edges,tiles};
}
if(typeof module!=='undefined')module.exports={importData,project,unproject,clip,makeDEM,gradeSampler,C};
if(typeof require!=='undefined'&&typeof module!=='undefined'&&require.main===module){
 const fs=require('node:fs'),[,,road,dem,out,gradeFile]=process.argv;
 if(!road||!dem||!out){console.error('node tools/import108.cjs osm.json dem-grid.json candidate.json [grade-anchors.json] (use --roads-only instead of dem-grid.json for qualitative mode)');process.exit(2)}
 const result=importData(JSON.parse(fs.readFileSync(road)),dem==='--roads-only'?null:JSON.parse(fs.readFileSync(dem)),gradeFile?JSON.parse(fs.readFileSync(gradeFile)):{});
 fs.writeFileSync(out,JSON.stringify(result));console.log(JSON.stringify(result.coverage));
}

/*
MANUAL ACQUISITION / FORMAT (NOT current verified coverage)
1. Authorized Overpass read query: [out:json][timeout:60];way[highway](around:5100,-6.3252614,106.9882698);out geom;
   Prefer tiled requests if server limits query. Merge distinct ways by OSM ID only after checking complete geometry and snapshot timestamp; avoid partial extracts.
2. Obtain authorized elevation raster covering at least bounding lon 106.9422..107.0344 / lat -6.371..-6.2795, plus sampling margin.
   Recommended DEMNAS (BIG, ~8m grid, EGM2008) or Copernicus GLO-30 (30m DSM, EGM2008) per provider license; Copernicus tiles likely S07 E106 + S07 E107.
   A DSM is not a survey of bridge deck, curb, tunnel, or slope at individual houses. Always exclude unresolved carriageway grades.
3. Reproject DEM to regular WGS84 lat/lon grid; export {lat0,lon0,latStep,lonStep,width,height,nodata,values:[row-major metres or null],source:{license,datum,url,date}}.
   The latStep may be negative for north-to-south raster. No interpolation across missing samples.
4. node tools/import108.cjs osm.json dem-grid.json candidate.json
5. Candidate output has activationBlocked=true: no default map replacement, no fake geometry. Review road access, physical road widths and overpass, connect V10.7's hand-built local graph to independently licensed roads only after matching endpoints + elevations. Then integrate two layers: global adjacency graph for nav/collision, streamed 256m visual cells. This importer alone is NOT a playable 5 km expansion.
Road credit must be carried with any production distribution containing OSM data; see https://www.openstreetmap.org/copyright. Follow DEM provider's terms separately. No Google imagery/data embedded.
*/