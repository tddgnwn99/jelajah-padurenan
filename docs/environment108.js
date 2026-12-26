'use strict';
/* V10.8 source-mapped environment layer. OSM geometry only; dimensions where
 * unavailable are visual estimates. Not terrain survey or verified street assets.
 * Every object is owned by one tile, except clipped water ribbons. Tile caller
 * disposes BufferGeometry on unload; shared materials live for this mode. */
(function(root){
const SIZE=256,MAX_POLYGON_VERTICES=1024,MAX_TILE_VERTICES=96000;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const key=(x,z)=>x+':'+z;
const area2=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-a[1]*b[0]},0);
const orient=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const onSegment=(a,b,c)=>Math.abs(orient(a,b,c))<1e-7&&c[0]>=Math.min(a[0],b[0])-1e-7&&c[0]<=Math.max(a[0],b[0])+1e-7&&c[1]>=Math.min(a[1],b[1])-1e-7&&c[1]<=Math.max(a[1],b[1])+1e-7;
function intersects(a,b,c,d){
 if(Math.max(a[0],b[0])<Math.min(c[0],d[0])||Math.max(c[0],d[0])<Math.min(a[0],b[0])||Math.max(a[1],b[1])<Math.min(c[1],d[1])||Math.max(c[1],d[1])<Math.min(a[1],b[1]))return false;
 const o=[orient(a,b,c),orient(a,b,d),orient(c,d,a),orient(c,d,b)];
 return (o[0]*o[1]<0&&o[2]*o[3]<0)||onSegment(a,b,c)||onSegment(a,b,d)||onSegment(c,d,a)||onSegment(c,d,b);
}
function coords(flat,scale,min){
 if(!Array.isArray(flat)||flat.length%2||flat.length<min*2||flat.length>MAX_POLYGON_VERTICES*2||!flat.every(Number.isSafeInteger))return null;
 const p=[];
 for(let i=0;i<flat.length;i+=2){
  const a=[flat[i]/scale,flat[i+1]/scale];if(!Number.isFinite(a[0]+a[1])||Math.abs(a[0])>1000000||Math.abs(a[1])>1000000)return null;
  if(!p.length||p.at(-1)[0]!==a[0]||p.at(-1)[1]!==a[1])p.push(a);
 }
 return p.length>=min?p:null;
}
function polygon(flat,scale){
 let p=coords(flat,scale,3);if(!p)return null;
 if(p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p.pop();
 if(p.length<3)return null;
 const a=area2(p);if(Math.abs(a)<0.02)return null;
 // No self-crossing, duplicate touching or collapsed source rings.
 for(let i=0,n=p.length;i<n;i++)for(let j=i+2;j<n;j++){
  if(i===0&&j===n-1)continue;
  if(intersects(p[i],p[(i+1)%n],p[j],p[(j+1)%n]))return null;
 }
 if(a<0)p.reverse();
 return p;
}
function bbox(p){let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity;for(const a of p){x0=Math.min(x0,a[0]);x1=Math.max(x1,a[0]);z0=Math.min(z0,a[1]);z1=Math.max(z1,a[1]);}return [x0,z0,x1,z1]}
function centroid(p){
 let a=0,x=0,z=0;for(let i=0;i<p.length;i++){const q=p[i],r=p[(i+1)%p.length],c=q[0]*r[1]-r[0]*q[1];a+=c;x+=(q[0]+r[0])*c;z+=(q[1]+r[1])*c;}
 return [x/(3*a),z/(3*a)];
}
function contains(p,x,z){
 let inside=false;
 for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }return inside;
}
const palette={
 water:[0x6c9ca9,100],wetland:[0x849b83,90],riverbank:[0x6c9ca9,100],
 cemetery:[0x9eaa91,30],forest:[0x78956d,50],wood:[0x78956d,50],scrub:[0x8ca27b,40],grassland:[0xa4b38a,35],
 grass:[0xa4b38a,35],meadow:[0xb2ba91,30],farmland:[0xc0b690,20],recreation_ground:[0xa4b78d,40],
 residential:[0xb8baa7,10],commercial:[0xb4b0a1,12],retail:[0xb4b0a1,12],industrial:[0xa4b0aa,12]
};
const kindKey=k=>String(k).toLowerCase().split(/[=:]/).at(-1);
function parse(raw){
 if(!raw||raw.format!=='padurenan-environment-v1'||!Number.isFinite(raw.scale)||raw.scale<=0||
  !['buildings','areas','waterways','trees','pois'].every(k=>Array.isArray(raw[k])))throw Error('Format data lingkungan OSM tidak sesuai');
 const stats={sourceBuildings:raw.buildings.length,sourceAreas:raw.areas.length,sourceWaterways:raw.waterways.length,sourceTrees:raw.trees.length,sourcePOIs:raw.pois.length,validBuildings:0,estimatedHeight:0,heightFromLevels:0,conflictingCenterline:0,validAreas:0,validWaterways:0,validTrees:0,validPOIs:0,invalidBuildings:0,invalidAreas:0,invalidWaterways:0,invalidTrees:0,invalidPOIs:0,nonPaintedAreas:0,largeAreaIndex:0,tiles:0,
 droppedBuildings:0,droppedWaterwayParts:0,droppedTrees:0,badTerrainBuildings:0,triangulationFailures:0,tilesGenerated:0};
 const out=new Map(),wideAreas=[],seen=new Set(),tile=(tx,tz)=>{const k=key(tx,tz);if(!out.has(k))out.set(k,{buildings:[],areas:[],waterways:[],trees:[],pois:[]});return out.get(k)};
 const s=raw.scale;
 function point(a,b){return Number.isSafeInteger(a)&&Number.isSafeInteger(b)&&Math.abs(a/s)<=6200&&Math.abs(b/s)<=6200?[a/s,b/s]:null}
 function mark(b,fn){
  const [x0,z0,x1,z1]=b.map(v=>Math.floor(v/SIZE));
  for(let x=Math.max(-21,x0);x<=Math.min(20,x1);x++)for(let z=Math.max(-21,z0);z<=Math.min(20,z1);z++){
   // Avoid allocating tiles for geometry well outside the 5km preview.
   if(Math.hypot(clamp(0,x*SIZE,(x+1)*SIZE),clamp(0,z*SIZE,(z+1)*SIZE))>5300)continue;
   fn(tile(x,z),x,z);
  }
 }
 for(const row of raw.buildings){
  if(!Array.isArray(row)||row.length!==5){stats.invalidBuildings++;continue}
  const [id,h,f,k,flat]=row,p=polygon(flat,s),tag='b:'+id;
  if(!p||!Number.isSafeInteger(id)||seen.has(tag)||!Number.isFinite(h)||h<=0||h/10>500||!Number.isSafeInteger(f)||typeof k!=='string'){stats.invalidBuildings++;continue}
  seen.add(tag); const [cx,cz]=centroid(p),b=bbox(p);
  if(!Number.isFinite(cx+cz)){stats.invalidBuildings++;continue}
  // A building owns exactly one tile. A one-tile preload ring means ordinary
  // structures crossing a boundary stay visible while the rider approaches.
  tile(Math.floor(cx/SIZE),Math.floor(cz/SIZE)).buildings.push({id,h:h/10,flags:f,kind:k,p,b,cx,cz});
  stats.validBuildings++;if(f&1)stats.estimatedHeight++;if(f&2)stats.heightFromLevels++;if(f&8)stats.conflictingCenterline++;
 }
 for(const row of raw.areas){
  if(!Array.isArray(row)||row.length!==3){stats.invalidAreas++;continue}
  const [id,k,flat]=row,p=polygon(flat,s),tag='a:'+id+':'+k;
  if(!p||!Number.isSafeInteger(id)||seen.has(tag)||typeof k!=='string'){stats.invalidAreas++;continue}
  seen.add(tag);stats.validAreas++;
  const pk=kindKey(k),style=palette[pk];if(!style){stats.nonPaintedAreas++;continue}
  const b=bbox(p),a={id,kind:k,p,b,color:style[0],priority:style[1],area:Math.abs(area2(p))};
  // Huge area polygons use a single side-list rather than duplicating 1500 references.
  const cells=(Math.floor(b[2]/SIZE)-Math.floor(b[0]/SIZE)+1)*(Math.floor(b[3]/SIZE)-Math.floor(b[1]/SIZE)+1);
  if(cells>100){wideAreas.push(a);stats.largeAreaIndex++;}else mark(b,q=>q.areas.push(a));
 }
 for(const row of raw.waterways){
  if(!Array.isArray(row)||row.length!==3){stats.invalidWaterways++;continue}
  const [id,k,flat]=row,p=coords(flat,s,2),tag='w:'+id;
  if(!p||!Number.isSafeInteger(id)||seen.has(tag)||typeof k!=='string'){stats.invalidWaterways++;continue}
  seen.add(tag);stats.validWaterways++;
  // Store a clipped-segment reference in every crossed tile, not whole polyline.
  for(let i=1;i<p.length;i++){
   const a=p[i-1],b=p[i];if(Math.hypot(b[0]-a[0],b[1]-a[1])<.01)continue;
   const q={id,kind:k,a,b};
   mark(bbox([a,b]),t=>t.waterways.push(q));
  }
 }
 for(const row of raw.trees){
  if(!Array.isArray(row)||row.length!==3){stats.invalidTrees++;continue}
  const [id,x,z]=row,p=point(x,z);if(!p||!Number.isSafeInteger(id)||seen.has('t:'+id)){stats.invalidTrees++;continue}
  seen.add('t:'+id);tile(Math.floor(p[0]/SIZE),Math.floor(p[1]/SIZE)).trees.push({id,x:p[0],z:p[1]});stats.validTrees++;
 }
 for(const row of raw.pois){
  if(!Array.isArray(row)||row.length!==5){stats.invalidPOIs++;continue}
  const [id,k,name,x,z]=row,p=point(x,z);if(!p||!Number.isSafeInteger(id)||typeof k!=='string'||typeof name!=='string'||seen.has('p:'+id)){stats.invalidPOIs++;continue}
  seen.add('p:'+id);tile(Math.floor(p[0]/SIZE),Math.floor(p[1]/SIZE)).pois.push({id,kind:k,name,x:p[0],z:p[1]});stats.validPOIs++;
 }
 stats.tiles=out.size;
 function colorAt(x,z){
  const q=out.get(key(Math.floor(x/SIZE),Math.floor(z/SIZE)));
  let chosen=null;
  function test(a){
   if(chosen&&(a.priority<chosen.priority||(a.priority===chosen.priority&&a.area>=chosen.area))||x<a.b[0]||z<a.b[1]||x>a.b[2]||z>a.b[3])return;
   if(contains(a.p,x,z))chosen=a;
  }
  if(q)q.areas.forEach(test);wideAreas.forEach(test);return chosen?chosen.color:null;
 }
 return {raw,tiles:out,stats,colorAt};
}
function clipLine(a,b,x0,z0,x1,z1){
 let lo=0,hi=1;const dx=b[0]-a[0],dz=b[1]-a[1];
 for(const [p,q] of [[-dx,a[0]-x0],[dx,x1-a[0]],[-dz,a[1]-z0],[dz,z1-a[1]]]){
  if(Math.abs(p)<1e-10){if(q<0)return null;continue}
  const r=q/p;if(p<0)lo=Math.max(lo,r);else hi=Math.min(hi,r);if(lo>=hi)return null;
 }
 return [[a[0]+dx*lo,a[1]+dz*lo],[a[0]+dx*hi,a[1]+dz*hi]];
}
const walls={residential:0xd0c7aa,house:0xd5c9b0,apartments:0xc6c4b6,detached:0xcac0a7,terrace:0xc9c0aa,commercial:0xb9c1bc,retail:0xd4c4ac,industrial:0xb2bdba,warehouse:0xb9bdb4,school:0xcfcdb8,mosque:0xe3ded1,church:0xe0d7c6,yes:0xd3ccbb};
function hash(id){let n=Math.imul(id>>>0,2654435761);n^=n>>>16;return (n>>>0)/4294967295}
function createEnvironment108(T,raw,height){
 if(typeof height!=='function')throw Error('Fungsi elevasi belum tersedia untuk lingkungan');
 const env=parse(raw);
 const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1,flatShading:true});
 const color=(hex,shade=1)=>new T.Color(hex).multiplyScalar(shade);
 function addTile(group,tx,tz){
  const q=env.tiles.get(key(tx,tz));if(!q)return {buildings:0,trees:0,waterwayParts:0};
  const positions=[],colors=[];
  const result={buildings:0,trees:0,waterwayParts:0,vertices:0};
  const available=n=>positions.length/3+n<=MAX_TILE_VERTICES;
  function tri(a,b,c,col){positions.push(...a,...b,...c);for(let i=0;i<3;i++)colors.push(col.r,col.g,col.b)}
  function triColors(a,b,c,C){positions.push(...a,...b,...c);for(const col of C)colors.push(col.r,col.g,col.b)}
  function quad(a,b,c,d,col){tri(a,b,c,col);tri(a,c,d,col)}
  for(const b of q.buildings){
   // Source footprint conflicts with legal driveable road centerline: never
   // render an opaque obstacle across the tested graph. Retain source record.
   if(b.flags&8)continue;
   const p=b.p,n=p.length;
   let roof;
   try{roof=T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(v[0]-b.cx,v[1]-b.cz)),[])}catch(e){env.stats.triangulationFailures++;continue}
   if(!Array.isArray(roof)||roof.length!==n-2||roof.some(t=>t.length!==3||t.some(i=>!Number.isInteger(i)||i<0||i>=n))){env.stats.triangulationFailures++;continue}
   if(!available(6*n+3*roof.length)){env.stats.droppedBuildings++;continue}
   const base=p.map(v=>height(v[0],v[1]));
   if(!base.every(Number.isFinite)){env.stats.badTerrainBuildings++;continue}
   // Actual plan extruded vertically with a flat cap, not a guessed roof type.
   // A common roof level keeps the building upright over the coarse DSM.
   const top=Math.max(...base)+b.h,cf=walls[kindKey(b.kind)]??0xc7c8b6,seed=hash(b.id);
   const tone=.88+seed*.22,roofBase=['industrial','warehouse','commercial'].includes(kindKey(b.kind))?0x929c9d:['school','apartments'].includes(kindKey(b.kind))?0xa2a099:0x9d9185,roofColor=color(roofBase,.87+seed*.26);
   for(let i=0;i<n;i++){const j=(i+1)%n,a=p[i],c=p[j],side=.93+.07*Math.sin(Math.atan2(c[1]-a[1],c[0]-a[0])+1.4),low=color(cf,tone*side*.86),high=color(cf,tone*side);
    const A=[a[0],base[i]-.10,a[1]],B=[a[0],top,a[1]],C=[c[0],top,c[1]],D=[c[0],base[j]-.10,c[1]];
    triColors(A,B,C,[low,high,high]);triColors(A,C,D,[low,high,low]);
   }
   for(const ijk of roof){let [a,b,c]=ijk.map(i=>p[i]);if(orient(a,b,c)>0)[b,c]=[c,b];tri([a[0],top,a[1]],[b[0],top,b[1]],[c[0],top,c[1]],roofColor)}
   result.buildings++;
  }
  // Waterway centerlines: source geometry; illustrative widths only
  // (stream 1.2m, drain 0.7m, canal 3m, river 6m), projected onto terrain.
  const bounds=[tx*SIZE,tz*SIZE,(tx+1)*SIZE,(tz+1)*SIZE],waterColor=color(0x6394a5);
  for(const v of q.waterways){
   // Collinear line exactly on a grid boundary has one deterministic owner.
   if(Math.abs(v.a[0]-v.b[0])<1e-8&&Math.abs(v.a[0]/SIZE-Math.round(v.a[0]/SIZE))<1e-9&&tx!==Math.floor(v.a[0]/SIZE))continue;
   if(Math.abs(v.a[1]-v.b[1])<1e-8&&Math.abs(v.a[1]/SIZE-Math.round(v.a[1]/SIZE))<1e-9&&tz!==Math.floor(v.a[1]/SIZE))continue;
   const clipped=clipLine(v.a,v.b,...bounds);if(!clipped)continue;
   const [a,b]=clipped,dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);if(d<.01)continue;
   const width=({river:6,canal:3,stream:1.2,drain:.7,ditch:.7})[kindKey(v.kind)]??1.2;
   const nx=-dz/d*width*.5,nz=dx/d*width*.5,count=Math.max(1,Math.ceil(d/4));
   if(!available(count*6)){env.stats.droppedWaterwayParts++;continue}
   const pt=(x,z)=>[x,height(x,z)+.06,z];
   for(let i=0;i<count;i++){const t=i/count,u=(i+1)/count,x=a[0]+dx*t,z=a[1]+dz*t,X=a[0]+dx*u,Z=a[1]+dz*u;
    quad(pt(x+nx,z+nz),pt(X+nx,Z+nz),pt(X-nx,Z-nz),pt(x-nx,z-nz),waterColor);
   }result.waterwayParts++;
  }
  // Mapped tree points only. Trunks/canopy dimensions are symbolized.
  for(const t of q.trees){
   if(!available(72)){env.stats.droppedTrees++;continue}
   const ground=height(t.x,t.z);if(!Number.isFinite(ground))continue;
   const brown=color(0x82765c),green=color(0x597d4d,.85+hash(t.id)*.25);
   const p=(x,y,z)=>[t.x+x,ground+y,t.z+z];
   for(let i=0;i<4;i++){const a=i*Math.PI*.5,b=(i+1)*Math.PI*.5,x=Math.cos(a)*.14,z=Math.sin(a)*.14,X=Math.cos(b)*.14,Z=Math.sin(b)*.14;
    quad(p(x,0,z),p(x,2.3,z),p(X,2.3,Z),p(X,0,Z),brown);
   }
   for(let i=0;i<8;i++){const a=i*Math.PI*.25,b=(i+1)*Math.PI*.25,x=Math.cos(a)*1.35,z=Math.sin(a)*1.35,X=Math.cos(b)*1.35,Z=Math.sin(b)*1.35;
    tri(p(x,2.5,z),p(0,4.5,0),p(X,2.5,Z),green);
    tri(p(X,2.5,Z),p(0,1.7,0),p(x,2.5,z),green);
   }result.trees++;
  }
  if(positions.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();const mesh=new T.Mesh(g,material);mesh.name='osm-environment:'+tx+':'+tz;group.add(mesh)}
  result.vertices=positions.length/3;env.stats.tilesGenerated++;return result;
 }
 return {...env,addTile,dispose:()=>material.dispose()};
}
async function loadEnvironment108(path='data108/environment.json.gz'){
 const response=await fetch(path);if(!response.ok)throw Error('Lingkungan OSM belum tersedia (HTTP '+response.status+')');
 let buf=await response.arrayBuffer(),a=new Uint8Array(buf);
 if(a[0]===31&&a[1]===139){
  if(typeof DecompressionStream==='undefined')throw Error('Browser tidak mendukung lingkungan gzip; gunakan Chrome terbaru.');
  buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 }
 const raw=JSON.parse(new TextDecoder().decode(buf));if(raw.format!=='padurenan-environment-v1')throw Error('Format lingkungan OSM tidak valid');
 return raw;
}
const API={loadEnvironment108,createEnvironment108,parseEnvironment108:parse,polygon108:polygon,clipLine108:clipLine};
if(typeof module!=='undefined'&&module.exports)module.exports=API;
Object.assign(root,API);
})(typeof globalThis!=='undefined'?globalThis:this);
