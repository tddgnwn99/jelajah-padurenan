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
const walls={residential:0xb6b19c,house:0xb9aa91,apartments:0xb2bbb7,detached:0xb9aa91,terrace:0xb6b19c,commercial:0x9fabaa,retail:0xbda891,industrial:0x98a7a8,warehouse:0xa0aaa4,school:0xb2b598,mosque:0xd2d0bd,church:0xc7bfb0,yes:0xb6b19c};
// Generic restrained plaster palette, seeded by source ID, not surveyed paint.
// Preserve recognizable material variation instead of one continuous beige wall.
const housePalette=[0xb8b298,0x91aca6,0xc18e73,0xa2b185,0xb69796,0x94aab7,0xd2bea0,0xc9b26e,0x9dbc97,0xc2a383,0xa29a8b,0xb5bc9d,0x9fae76,0xd4bb85];
// Exact IDs only. ML/synthetic masses must never inherit an OSM tag by coincidence.
function sourceMaterial1010(b){return b.id>0&&!(b.flags&48)&&!b.illustrative&&typeof root.buildingTags1010?.lookup==='function'?root.buildingTags1010.lookup(b.id):null}
function sourceUse1010(b){return b.id>0&&!(b.flags&48)&&!b.illustrative&&typeof root.buildingUse1010?.lookup==='function'?root.buildingUse1010.lookup(b.id):null}
function observedBuildingClass1010(b){
 const a=sourceUse1010(b),k=kindKey(b.kind),u=a?.use||'',m=a?.amenity||'',t=a?.building||k;
 // Exact source tags, not inferences from a nearby POI or a name.
 if(m==='place_of_worship'||u==='place_of_worship'||['mosque','church','temple','shrine','chapel'].includes(t))return 'worship';
 if(['school','hospital','clinic','police','townhall','community_centre','post_office','bank'].includes(m)||['education','government'].includes(u)||['school','hospital','apartments','university','civic','public'].includes(t))return 'institution';
 if(a?.shop||['restaurant','fast_food','cafe','marketplace','food_court','fuel','car_wash'].includes(m)||['shop','ruko','commercial','retail','supermarket'].includes(u)||['retail','commercial','shop'].includes(t))return 'shop';
 if(u==='storage'||['industrial','warehouse'].includes(t))return 'shed';
 return 'house';
}
function roofMaterialHex1010(b){const k=sourceMaterial1010(b)?.roofMaterial;
 // OSM records material, not colour; tones are representative, not surveyed paint.
 return ({tile:0x9c6749,asbestos:0x8b8d87,tin:0x89969d,concrete:0xaaa59a})[k]??null;
}
function facadeHex(b){const explicit=sourceMaterial1010(b)?.wallColor;if(explicit!=null)return explicit;if(b.reimagined1012&&Number.isFinite(b.reimaginedPaint1012))return b.reimaginedPaint1012;const k=kindKey(b.kind),h=hash(b.id^0x5bc1),typ=observedBuildingClass1010(b);
 if(typ==='worship')return 0xd1c9b0;if(typ==='institution')return 0xb7b4a3;if(typ==='shop')return walls[k]??0xb0aaa0;if(typ==='shed')return walls[k]??0xa4ada7;return ['house','residential','yes','detached','terrace'].includes(k)?housePalette[Math.min(housePalette.length-1,Math.floor(h*housePalette.length))]:(walls[k]??0xaeb8aa)}
function hash(id){let n=Math.imul(id>>>0,2654435761);n^=n>>>16;return (n>>>0)/4294967295}

// Roof appearance is illustrative only. Restrict to simple convex near-rectangles
// with estimated heights and residential/industrial source classes or explicitly illustrative masses.
// Never alter the original footprint or raise its conservative top height.
function roofStyle108(b){
 const p=b.p,k=kindKey(b.kind);
 const industrial=['industrial','warehouse'].includes(k), residential=['residential','house','yes','detached','terrace'].includes(k);
 if(!(b.flags&1)&&!(b.flags&32)&&!b.illustrative||p.length!==4||(!industrial&&!residential)||b.h<2.2||b.h>(industrial?18:12))return null;
 const lengths=[],directions=[];
 for(let i=0;i<4;i++){
  const a=p[i],c=p[(i+1)%4],n=p[(i+2)%4],dx=c[0]-a[0],dz=c[1]-a[1],l=Math.hypot(dx,dz);
  if(l<2||orient(a,c,n)<=.01)return null;
  lengths.push(l);directions.push([dx/l,dz/l]);
 }
 for(let i=0;i<4;i++){
  const a=directions[i],d=directions[(i+1)%4];
  if(Math.abs(a[0]*d[0]+a[1]*d[1])>.15||Math.abs(lengths[i]-lengths[(i+2)%4])/Math.max(lengths[i],lengths[(i+2)%4])>.18)return null;
 }
 const first=lengths[0]>=lengths[1]?0:1,ring=Array.from({length:4},(_,i)=>p[(first+i)%4]),short=Math.min(lengths[first+1],lengths[(first+3)%4]),rise=Math.min(b.h*(industrial?.15:.23),short*.29,industrial?1.65:1.45);
 if(rise<.25)return null;
 const seed=hash(b.id),tagged=sourceMaterial1010(b)?.roofMaterial;
 // Only roof material is sourced, not roof shape. Prefer plausible morphology
 // from the recorded material while keeping the existing measured/estimated top cap.
 if(tagged==='concrete')return {variant:'terrace',ring,rise:0,finish:'concrete'};
 if(tagged==='tin'||tagged==='asbestos')return {variant:'gable',ring,rise,finish:'metal'};
 if(tagged==='tile')return {variant:industrial||seed<.60?'gable':'hip',ring,rise,finish:'tile'};
 // A few illustrative flat terrace caps diversify rows of generic houses.
 // Roof paint and morphology are not asserted as actual surveyed architecture.
 return industrial?{variant:'gable',ring,rise,finish:'metal'}:{variant:seed<.13?'terrace':seed<.57?'gable':'hip',ring,rise:seed<.13?0:rise,finish:seed<.62?'tile':'metal'};
}

function wallStyle108(b){
 // Only eligible estimated residential rectangles get integrated material bands.
 // Both variants stay exactly on their source wall plane.
 if(!roofStyle108(b)||['industrial','warehouse'].includes(kindKey(b.kind)))return 'plain';
 return hash(b.id^0x19a7)<.54?'plinth':'corner';
}
function createEnvironment108(T,raw,height){
 if(typeof height!=='function')throw Error('Fungsi elevasi belum tersedia untuk lingkungan');
 const env=raw?.tiles instanceof Map&&raw.stats&&typeof raw.colorAt==='function'?raw:parse(raw);
 const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1,flatShading:true});
 const detailMaterial=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86,flatShading:true});
 const color=(hex,shade=1)=>new T.Color(hex).multiplyScalar(shade);

 // Original V10.7 foliage language: tapered trunk/forks and multiple rounded
 // low-poly foliage lobes. Atlas leaf texture is applied in the shared pigment
 // renderer when foliage color classifies as kind6. No surveyed species or tree
 // sizes are implied, and positions remain source-mapped/cleared by caller.
 function roundedTree(x,z,y,id,tri,quad,small=false){
  const seed=hash(id),h=(small?3.7:4.6)+seed*(small?.65:1.05),radius=(small?1.05:1.52)+seed*(small?.15:.32),bark=color(seed>.5?0x79583e:0x6e573f,.94+seed*.1),leafBase=[0x669336,0x568739,0x658635,0x458045,0x557f34,0x70943b][Math.min(5,Math.floor(seed*6))];
  const pt=(a,b,c)=>[x+a,y+b,z+c],driftX=(hash(id^0x13)-.5)*.24,driftZ=(hash(id^0x29)-.5)*.24;
  // Five-sided tapered trunk, then deterministic thin fork stems.
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5,b=(i+1)*Math.PI*2/5;
   quad(pt(Math.cos(a)*.17,0,Math.sin(a)*.17),pt(driftX+Math.cos(a)*.082,h*.63,driftZ+Math.sin(a)*.082),pt(driftX+Math.cos(b)*.082,h*.63,driftZ+Math.sin(b)*.082),pt(Math.cos(b)*.17,0,Math.sin(b)*.17),bark,0);
  }
  function fork(ex,ey,ez){
   for(let i=0;i<3;i++){const a=i*Math.PI*2/3,b=(i+1)*Math.PI*2/3;quad(pt(driftX+Math.cos(a)*.065,h*.45,driftZ+Math.sin(a)*.065),pt(ex+Math.cos(a)*.025,ey,ez+Math.sin(a)*.025),pt(ex+Math.cos(b)*.025,ey,ez+Math.sin(b)*.025),pt(driftX+Math.cos(b)*.065,h*.45,driftZ+Math.sin(b)*.065),bark,0)}
  }
  // Rounded multi-ring ellipsoid lobes: variable silhouette, intermediate
  // equator and two narrower rings. Source-sized trees use 10 angles; small
  // optional illustrative roadside trees use 8 to limit mobile geometry.
  // Each lobe is n*6 triangles (18*n vertices), still batched in one mesh.
  function lobe(cx,cy,cz,rx,ry,rz,idx){
   const n=small?8:10,rot=hash(id^Math.imul(idx+1,7919))*Math.PI*2,A=[],B=[],C=[];
   for(let i=0;i<n;i++){const a=rot+i*Math.PI*2/n,wig=.91+hash(id^Math.imul(i+1,43)^Math.imul(idx+1,719))*.18,wig2=.93+hash(id^Math.imul(i+1,97)^Math.imul(idx+1,331))*.14;
    A.push(pt(cx+Math.cos(a)*rx*.76*wig,cy-ry*.61,cz+Math.sin(a)*rz*.76*wig));
    B.push(pt(cx+Math.cos(a+.06)*rx*wig2,cy+ry*.02,cz+Math.sin(a+.06)*rz*wig2));
    C.push(pt(cx+Math.cos(a+.1)*rx*.75*wig,cy+ry*.65,cz+Math.sin(a+.1)*rz*.75*wig));
   }
   const bottom=pt(cx,cy-ry,cz),top=pt(cx,cy+ry,cz),lo=color(leafBase,.71+hash(id^Math.imul(idx+1,313))*.15),mid=color(leafBase,.90+hash(id^Math.imul(idx+1,271))*.15),hi=color(leafBase,1.03+hash(id^Math.imul(idx+1,191))*.12);
   // Same crown mesh budget and envelope; mild directional pigmentation
   // breaks overly uniform spherical leaves without extra geometry or textures.
   const shade=color(leafBase,.80+hash(id^Math.imul(idx+1,977))*.08),sun=color(leafBase,1.06+hash(id^Math.imul(idx+1,1171))*.08);
   for(let i=0;i<n;i++){const j=(i+1)%n,sector=(i+(id%3)+idx)%3;tri(bottom,A[i],A[j],lo,6);quad(A[i],B[i],B[j],A[j],sector===0?shade:mid,6);quad(B[i],C[i],C[j],B[j],sector===1?sun:mid,6);tri(C[j],C[i],top,hi,6)}
  }
  // 3 rounded side lobes + crown, all within visual clearance radius.
  for(let j=0;j<3;j++){const a=seed*Math.PI*2+j*Math.PI*2/3,dx=Math.cos(a)*radius*.43,dz=Math.sin(a)*radius*.43;
   const cy=h*(.70+hash(id^Math.imul(j+1,113))*.08);fork(dx,cy-.25,dz);lobe(dx,cy,dz,radius*.66,h*.20,radius*.66,j)}
  lobe(driftX,h*.86,driftZ,radius*.60,h*.20,radius*.58,3);
 }
 const TREE_VERTICES=30+3*18+4*180,SMALL_TREE_VERTICES=30+3*18+4*144;
 // Optional reusable pole symbol for explicit inferred-only roadside layer.
 // Tapered six-sided concrete shaft and short unconnected arm; no fake wires.
 const POLE_VERTICES=36+18+36;
 function poleSymbol(x,z,y,id,tri,quad){
  const seed=hash(id),shaft=color(seed<.5?0x8c928d:0x9a9c93,.9+seed*.13),arm=color(0x757e79),h=4.35+seed*.35;
  const p=(a,b,c)=>[x+a,y+b,z+c];
  for(let i=0;i<6;i++){const a=i*Math.PI/3,b=(i+1)*Math.PI/3;
   quad(p(Math.cos(a)*.13,0,Math.sin(a)*.13),p(Math.cos(a)*.075,h,Math.sin(a)*.075),p(Math.cos(b)*.075,h,Math.sin(b)*.075),p(Math.cos(b)*.13,0,Math.sin(b)*.13),shaft);
   tri(p(Math.cos(b)*.075,h,Math.sin(b)*.075),p(Math.cos(a)*.075,h,Math.sin(a)*.075),p(0,h,0),shaft);
  }
  const l=-.42,r=.42,b=h-.42,t=h-.33,n=-.055,f=.055;
  const A=p(l,b,n),B=p(r,b,n),C=p(r,t,n),D=p(l,t,n),E=p(l,b,f),F=p(r,b,f),G=p(r,t,f),H=p(l,t,f);
  quad(A,D,C,B,arm);quad(E,F,G,H,arm);quad(A,E,H,D,arm);quad(B,C,G,F,arm);quad(D,H,G,C,arm);quad(A,B,F,E,arm);
 }
 function addTile(group,tx,tz){
  const q=env.tiles.get(key(tx,tz));if(!q)return {buildings:0,trees:0,waterwayParts:0};
  const positions=[],colors=[],kinds=[];
  const result={buildings:0,mlBuildings:0,illustrativeBuildings:0,trees:0,waterwayParts:0,vertices:0,illustrativeRoofs:0,patternedRoofs:0,sourceTaggedRoofs:0,sourceTaggedWalls:0,sourceTaggedUses:0,sourceNamedBuildings:0,sourceTaggedAmenities:0,facadeEaves112:0};
  const available=n=>positions.length/3+n<=MAX_TILE_VERTICES;
  function tri(a,b,c,col,kind=11){positions.push(...a,...b,...c);for(let i=0;i<3;i++){colors.push(col.r,col.g,col.b);kinds.push(kind)}}
  function triColors(a,b,c,C,kind=11){positions.push(...a,...b,...c);for(const col of C){colors.push(col.r,col.g,col.b);kinds.push(kind)}}
  function quad(a,b,c,d,col,kind=11){tri(a,b,c,col,kind);tri(a,c,d,col,kind)}
  for(const b of q.buildings){
   // Source footprint conflicts with legal driveable road centerline: never
   // render an opaque obstacle across the tested graph. Retain source record.
   if(b.flags&8)continue;
   const p=b.p,n=p.length,style=roofStyle108(b),wallStyle=wallStyle108(b);
   let roof=[];
   if(!style){
    try{roof=T.ShapeUtils.triangulateShape(p.map(v=>new T.Vector2(v[0]-b.cx,v[1]-b.cz)),[])}catch(e){env.stats.triangulationFailures++;continue}
    if(!Array.isArray(roof)||roof.length!==n-2||roof.some(t=>t.length!==3||t.some(i=>!Number.isInteger(i)||i<0||i>=n))){env.stats.triangulationFailures++;continue}
   }
   const needed=(wallStyle==='plain'?6:12)*n+(style?(style.variant==='terrace'?30:18):3*roof.length);
   if(!available(needed)){env.stats.droppedBuildings++;continue}
   // Reserve the base building budget; small integrated wall-head fascia
   // first on modest source rectangles, not at the cost of a dropped building.
   const trimEave=n<=8&&b.h>=2.3&&b.h<=14&&q.buildings.length<=170&&result.facadeEaves112<95&&available(needed+6*n);
   const base=p.map(v=>height(v[0],v[1]));
   if(!base.every(Number.isFinite)){env.stats.badTerrainBuildings++;continue}
   // Height cap remains exactly the source/estimated conservative top.
   const top=Math.max(...base)+b.h,eave=top-(style?.rise||0),cf=facadeHex(b),seed=hash(b.id);
   const taggedRoof=sourceMaterial1010(b)?.roofMaterial||null;
   // The authored roof atlas is terracotta. Non-tile source materials must not
   // be recolored by that atlas; neutral legacy kind retains explicit material
   // palette and existing bounded patterned geometry without changing shape.
   const roofKind=b.reimagined1012&&b.kind==='reimagined-wall'?0:taggedRoof?(taggedRoof==='tile'?7:0):style?(style.variant==='terrace'||style.finish==='metal'?0:7):(['industrial','warehouse','commercial','school','apartments'].includes(kindKey(b.kind))?0:7);
   const tone=.92+seed*.08,roofBase=roofMaterialHex1010(b)??(style?(style.variant==='terrace'?0x99998f:style.finish==='tile'?(seed<.30?0xa56b4b:0x8d5846):(seed<.76?0x7d8986:0x83969a)):['industrial','warehouse','commercial'].includes(kindKey(b.kind))?0x7c898d:['school','apartments'].includes(kindKey(b.kind))?0x989382:0x847e74),roofColor=color(roofBase,.93+seed*.13);
   for(let i=0;i<n;i++){const j=(i+1)%n,a=p[i],c=p[j],side=.93+.07*Math.sin(Math.atan2(c[1]-a[1],c[0]-a[0])+1.4),low=color(cf,tone*side*.78),high=color(cf,tone*side);
    const useBand=trimEave&&eave-Math.max(base[i],base[j])>1.5,wallTop=useBand?eave-clamp(b.h*.035,.095,.22):eave;
    const A=[a[0],base[i]-.10,a[1]],B=[a[0],wallTop,a[1]],C=[c[0],wallTop,c[1]],D=[c[0],base[j]-.10,c[1]];
    if(useBand){
     // Integrated fascia/soffit shade, partitioning the original wall
     // surface rather than laying a z-fighting extra panel over it.
     const T0=[a[0],eave,a[1]],T1=[c[0],eave,c[1]],shade=color(cf,tone*side*.54),rim=color(cf,tone*side*.78);
     triColors(B,T0,T1,[shade,rim,rim]);triColors(B,T1,C,[shade,rim,shade]);result.facadeEaves112++;
    }
    if(wallStyle==='plinth'){
     // Integrated two-tone plaster base; contiguous triangles, no z fight.
     const h0=Math.min(wallTop-.2,base[i]+clamp(b.h*.13,.24,.42)),h1=Math.min(wallTop-.2,base[j]+clamp(b.h*.13,.24,.42)),E=[a[0],h0,a[1]],F=[c[0],h1,c[1]],foundation=color(cf,tone*side*.60);
     tri(A,E,F,foundation);tri(A,F,D,foundation);
     triColors(E,B,C,[low,high,high]);triColors(E,C,F,[low,high,low]);
    }else if(wallStyle==='corner'){
     // Narrow corner pilaster paint band, on the original wall plane.
     // An actual mapped building boundary becomes legible without an overhang.
     const L=Math.hypot(c[0]-a[0],c[1]-a[1]),t=clamp(.15/L,.012,.08),x=a[0]+(c[0]-a[0])*t,z=a[1]+(c[1]-a[1])*t,bot=base[i]+(base[j]-base[i])*t-.10,E=[x,bot,z],F=[x,wallTop,z],trim=color(cf,tone*side*.69);
     tri(A,B,F,trim);tri(A,F,E,trim);triColors(E,F,C,[low,high,high]);triColors(E,C,D,[low,high,low]);
    }else{triColors(A,B,C,[low,high,high]);triColors(A,C,D,[low,high,low])}
   }
   if(style){
    const [a,b0,c,d]=style.ring,mid=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];
    const P=(q,y)=>[q[0],y,q[1]],A=P(a,eave),B=P(b0,eave),C=P(c,eave),D=P(d,eave);
    const roofTri=(a,b,c,col)=>{if((b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0])>0)[b,c]=[c,b];tri(a,b,c,col,roofKind)};
    // Shaded nonoverlapping strips partition the original roof triangles.
    // No plates at epsilon height: no z-fight or altered roof/collision cap.
    // Dense tiles keep the previous silhouette/vertex cost.
    const patterned=taggedRoof!=='concrete'&&q.buildings.length<=160&&result.patternedRoofs<64&&available(90);
    const blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
    const slope=(a,b,c,d,shade)=>{
     if(!patterned){roofTri(a,b,c,color(roofBase,shade));roofTri(a,c,d,color(roofBase,shade));return}
     const N=4;
     // Partition original triangles along the same diagonal, even on imperfect
     // rectangles, preserving original triangle surface area and exact cap.
     for(let k=0;k<N;k++){
      const t=k/N,u=(k+1)/N,band=(taggedRoof?taggedRoof!=='tile':style.finish==='metal')?(k%2?.92:1.05):(k%2?.87:1.04),C=color(roofBase,shade*band);
      const A=blend(a,c,t),B=blend(b,c,t),X=blend(a,c,u),Y=blend(b,c,u);
      roofTri(A,B,Y,C);if(k<N-1)roofTri(A,Y,X,C);
      const D=blend(a,d,t),E=blend(a,d,u);
      roofTri(A,X,E,C);if(k>0)roofTri(A,E,D,C);
     }
    };
    if(style.variant==='terrace'){
     // Colored perimeter fascia and flat deck, exact original rectangle.
     // No inset collision or added parapet height is fabricated.
     const ring=style.ring,center=ring.reduce((v,p)=>[v[0]+p[0]/4,v[1]+p[1]/4],[0,0]),inner=ring.map(p=>P(mid(p,center,.10),top)),outer=ring.map(p=>P(p,top)),fascia=color(roofBase,.76);
     for(let k=0;k<4;k++){const j=(k+1)%4;roofTri(outer[k],outer[j],inner[j],fascia);roofTri(outer[k],inner[j],inner[k],fascia)}
     roofTri(inner[0],inner[1],inner[2],roofColor);roofTri(inner[0],inner[2],inner[3],roofColor);
    }else{
     const m0=mid(a,d,.5),m1=mid(b0,c,.5),hip=style.variant==='hip',r0=hip?mid(m0,m1,.25):m0,r1=hip?mid(m0,m1,.75):m1,R0=P(r0,top),R1=P(r1,top);
     const shadeRoof=color(roofBase,(.93+seed*.13)*.87);
     slope(A,B,R1,R0,.93+seed*.13);
     slope(C,D,R0,R1,(.93+seed*.13)*.87);
     if(patterned)result.patternedRoofs++;
     if(hip){roofTri(D,A,R0,shadeRoof);roofTri(B,C,R1,roofColor)}
     else{const gable=color(cf,tone*.93);tri(D,R0,A,gable);tri(B,R1,C,gable)}
    }
    result.illustrativeRoofs++;
   }else{
    for(const ijk of roof){let [a,b,c]=ijk.map(i=>p[i]);if(orient(a,b,c)>0)[b,c]=[c,b];tri([a[0],top,a[1]],[b[0],top,b[1]],[c[0],top,c[1]],roofColor,roofKind)}
   }
   if(taggedRoof)result.sourceTaggedRoofs++;const use=sourceUse1010(b);if(use?.use)result.sourceTaggedUses++;if(use?.name)result.sourceNamedBuildings++;if(use?.amenity)result.sourceTaggedAmenities++;if(sourceMaterial1010(b)?.wallColor!=null)result.sourceTaggedWalls++;
   result.buildings++;if(b.flags&16)result.mlBuildings++;if(b.illustrative||(b.flags&32))result.illustrativeBuildings++;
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
    quad(pt(x+nx,z+nz),pt(X+nx,Z+nz),pt(X-nx,Z-nz),pt(x-nx,z-nz),waterColor,2);
   }result.waterwayParts++;
  }
  // Mapped tree points only. Rounded canopy form, dimensions illustrative.
  for(const t of q.trees){
   if(!available(TREE_VERTICES)){env.stats.droppedTrees++;continue}
   const ground=height(t.x,t.z);if(!Number.isFinite(ground))continue;
   roundedTree(t.x,t.z,ground,t.id,tri,quad);
   result.trees++;
  }
  if(positions.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('surfaceKind1010',new T.Float32BufferAttribute(kinds,1));g.computeVertexNormals();const mesh=new T.Mesh(g,material);mesh.name='osm-environment:'+tx+':'+tz;group.add(mesh)}
  result.vertices=positions.length/3;env.stats.tilesGenerated++;return result;
 }

 // Optional one-batch near facade styling; these are generic visual treatments,
 // not surveyed door/window placement, and add no new building footprint.
 // Call into a separate disposable group, refreshed only after player motion
 // (e.g. ~12m threshold, at most near tiles). Forest decorations require the
 // caller's explicit road-clearance callback; no callback means no new trees.
 function addNearDetail(group,tx,tz,x,z,isClear,profileNearestRoad=null,signBudget=0,maxVertices=15000,detailLevel="mid"){
  const q=env.tiles.get(key(tx,tz)),pbuf=[],cbuf=[],kbuf=[],LIMIT=Math.min(15000,maxVertices),R=50;
  const result={buildings:0,windows:0,doors:0,shutters:0,facadeBands:0,forestDecorations:0,vertices:0,sourceSigns111:0,facadeProjections112:0,roadFacing112:0,facades1012:0};
  const maxSigns=Math.min(2,Math.max(0,Math.floor(Number(signBudget)||0)));
  // Label the verified source name, not an alleged recreation of a real sign.
  // Separate disposable mesh; the renderer owns texture/material cleanup.
  function addSourceSign(b,a,ux,uz,nx,nz,L,lo,hi){
   if(result.sourceSigns111>=maxSigns||typeof document==='undefined'||!T.CanvasTexture||!T.MeshBasicMaterial||!T.PlaneGeometry)return null;
   const source=sourceUse1010(b),name=source?.name?.trim(),typ=observedBuildingClass1010(b);
   if(!name||name.length>150||!['shop','institution','worship','shed'].includes(typ)||hi-lo<.24||L<2.6)return null;
   const W=Math.min(3.8,L-.9),H=Math.min(.48,hi-lo),d=L*.5,cy=(lo+hi)*.5;
   let texture=null,mat=null,geom=null;
   try{
    const cv=document.createElement('canvas');cv.width=512;cv.height=96;const c=cv.getContext('2d');if(!c)return null;
    c.fillStyle='#242d29';c.fillRect(0,0,512,96);c.strokeStyle='#a3b39a';c.lineWidth=4;c.strokeRect(3,3,506,90);
    c.fillStyle='#bbcaac';c.font='bold 18px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('OSM • LABEL PETA',256,20);
    let label=Array.from(name).slice(0,42).join('');if(label.length<name.length)label+='…';c.fillStyle='#f6efdc';c.font='bold 32px sans-serif';
    while(c.measureText(label).width>476&&label.length>4)label=label.slice(0,-2)+'…';c.fillText(label,256,59,476);
    texture=new T.CanvasTexture(cv);if(T.SRGBColorSpace)texture.colorSpace=T.SRGBColorSpace;
    mat=new T.MeshBasicMaterial({map:texture,transparent:false,side:T.FrontSide,depthWrite:true});geom=new T.PlaneGeometry(W,H);
    const mesh=new T.Mesh(geom,mat);mesh.position.set(a[0]+ux*d+nx*.06,cy,a[1]+uz*d+nz*.06);mesh.rotation.y=Math.atan2(nx,nz);mesh.name='OSM label: '+name;mesh.userData=mesh.userData||{};mesh.userData.sourceSignMaterial111=true;group.add(mesh);result.sourceSigns111++;
    return {l:d-W*.5,r:d+W*.5,lo:cy-H*.5,hi:cy+H*.5};
   }catch(e){texture?.dispose();mat?.dispose();geom?.dispose();return null}
  }
  if(!Number.isFinite(x+z)||Math.hypot(clamp(x,tx*SIZE,(tx+1)*SIZE)-x,clamp(z,tz*SIZE,(tz+1)*SIZE)-z)>R+2)return result;
  const distBBox=b=>Math.hypot(clamp(x,b[0],b[2])-x,clamp(z,b[1],b[3])-z);
  const enough=n=>pbuf.length/3+n<=LIMIT;
  const tri=(a,b,c,C,kind=0)=>{pbuf.push(...a,...b,...c);for(let i=0;i<3;i++){cbuf.push(C.r,C.g,C.b);kbuf.push(kind)}};
  const quad=(a,b,c,d,C,kind=0)=>{tri(a,b,c,C,kind);tri(a,c,d,C,kind)};
  // Palette is restrained, varied by source building ID and kind.
  for(const b of (q?.buildings||[]).filter(b=>!(b.flags&8)&&distBBox(b.b)<=R).sort((a,b)=>distBBox(a.b)-distBBox(b.b)||a.id-b.id)){
   if(!enough(18))break;
   const p=b.p,base=p.map(v=>height(v[0],v[1]));
   if(!base.every(Number.isFinite))continue;
   const top=Math.max(...base)+b.h-(roofStyle108(b)?.rise||0),seed=hash(b.id);
   if((b.h<2&&!b.reimagined1012)||kindKey(b.kind)==='roof')continue;
   const fc=facadeHex(b),bk=kindKey(b.kind),cx=(b.b[0]+b.b[2])*.5,cz=(b.b[1]+b.b[3])*.5;
   // Match road only at an existing footprint; require its full bounding extent
   // inside the local audit radius and never override a conflicting source class.
   const hit=typeof profileNearestRoad==='function'?profileNearestRoad(cx,cz):null;
   const extent=Math.hypot(b.b[2]-b.b[0],b.b[3]-b.b[1])*.5;
   const profile=hit?.e&&Number.isFinite(hit.d)&&hit.d<=24&&typeof root.streetProfile109At==='function'?root.streetProfile109At(hit.e,cx,cz,extent):null;
   const compatible=profile?.facade==='commercial'&&['retail','commercial','shop'].includes(bk)?'commercial':profile?.facade==='industrial'&&['industrial','warehouse'].includes(bk)?'industrial':profile?.facade==='residential'&&['house','residential','detached','terrace','apartments'].includes(bk)?'residential':null;
   // Only tagged retail/commercial/industrial types receive distinct commercial
   // or workshop morphology; unknown polygons are not reclassified by vicinity.
   const typ=observedBuildingClass1010(b),knownLevels=sourceMaterial1010(b)?.levels||null;
   const trim=color(compatible==='industrial'?0xa0a7a5:compatible==='commercial'?0xc5b6a3:['industrial','warehouse'].includes(bk)?0xa5b7b3:0xd6cbb3,.95+seed*.1);
   const glass=color(compatible==='commercial'?0x58696c:seed>.47?0x344f57:0x46586b,.88+seed*.14),sill=color(0xa6a393,.92+seed*.12),baseTrim=color(fc,.67);
   const door=color(compatible==='commercial'?0x566c75:compatible==='residential'?0x6f7866:seed>.5?0x735846:0x535e5a,.92+seed*.12);
   const accent=color([0x647872,0x765846,0xa48457,0x536d76,0x806c66][Math.floor(hash(b.id^0x5521)*5)%5]);
   const dark=color(fc,.52),light=color(fc,1.12);
   let longest=0;for(let i=1;i<p.length;i++)if(Math.hypot(p[(i+1)%p.length][0]-p[i][0],p[(i+1)%p.length][1]-p[i][1])>Math.hypot(p[(longest+1)%p.length][0]-p[longest][0],p[(longest+1)%p.length][1]-p[longest][1]))longest=i;
   // Select the side actually facing the local OSM road when its position is
   // available. Longest edge is only an explicit generic fallback.
   let frontIndex=longest;
   if(hit&&[hit.x,hit.z].every(Number.isFinite)&&hit.d<=30){
    let score=-Infinity;
    for(let k=0;k<p.length;k++){
     const a=p[k],u=p[(k+1)%p.length],dx=u[0]-a[0],dz=u[1]-a[1],L=Math.hypot(dx,dz);if(L<2.5)continue;
     const MX=(a[0]+u[0])*.5,MZ=(a[1]+u[1])*.5,X=hit.x-MX,Z=hit.z-MZ,d=Math.hypot(X,Z),front=(X*dz-Z*dx)/Math.max(.01,L*d);
     if(front<.25)continue;
     const s=front*6+Math.min(L,12)*.26-d*.09;
     if(s>score){score=s;frontIndex=k}
    }
    if(Number.isFinite(score))result.roadFacing112++;
   }
   let did=false;
   for(let i=0;i<p.length;i++){
    const j=(i+1)%p.length,a=p[i],c=p[j],dx=c[0]-a[0],dz=c[1]-a[1],L=Math.hypot(dx,dz);
    if(L<1.6||!enough(18))continue;
    const ux=dx/L,uz=dz/L,nx=uz,nz=-ux,wallBase=Math.max(base[i],base[j]),H=top-wallBase;
    if(H<1.4)continue;
    // Keep the previous 5cm coplanar detail bias strictly unchanged. No
    // awning or gate protrudes into free space: depth is encoded in adjacent
    // shaded fascia/reveal strips, not a new collision-bearing structure.
    const OFF=.05,pt=(d,y)=>[a[0]+ux*d+nx*OFF,y,a[1]+uz*d+nz*OFF];
    const panel=(l,r,lo,hi,c)=>{if(r-l>1e-6&&hi-lo>1e-6)quad(pt(l,lo),pt(l,hi),pt(r,hi),pt(r,lo),c)};
    const framed=(l,r,lo,hi,il,ir,ilo,ihi,frame,fill,mullion=false)=>{
     panel(l,il,lo,hi,dark);panel(ir,r,lo,hi,frame);
     panel(il,ir,lo,ilo,frame);panel(il,ir,ihi,hi,light);
     if(mullion){const cx=(il+ir)*.5;panel(il,cx-.027,ilo,ihi,fill);panel(cx-.027,cx+.027,ilo,ihi,frame);panel(cx+.027,ir,ilo,ihi,fill)}
     else panel(il,ir,ilo,ihi,fill);
    };
    // The selected long facade gets one distinct ground-level treatment.
    // No geometry is moved between footprints and no surveyed facade is implied.
    const front=i===frontIndex;
    if(b.reimagined1012&&b.kind==='reimagined-wall'&&L>2.5&&H>1&&enough(84)){
     const col=facadeHex(b),n=Math.max(1,Math.round(L/1.65)),unit=L/n;
     for(let k=0;k<n&&enough(24);k++){const x=k*unit;panel(x+.02,x+.14,wallBase+.07,top-.08,color(col,1.06));panel(x+.15,x+unit-.04,wallBase+.12,wallBase+.24,color(col,.83));panel(x+.15,x+unit-.04,wallBase+.27,top-.15,color(col,.95));panel(x+.15,x+unit-.04,top-.13,top-.04,color(col,.75))}
     result.facades1012++;did=true;continue;
    }
    if(root.ReimaginedArchitecture1012?.decorateWall({b,front,wallBase,top,L,panel,available:enough,color,sourceKind:typ,sourceWallColor:sourceMaterial1010(b)?.wallColor??b.reimaginedPaint1012,detailLevel,cameraDistance:distBBox(b.b)})){result.facades1012++;did=true;continue;}
    const shopfront=front&&typ==='shop'&&L>=4.2&&H>=3.2,
     shedfront=front&&typ==='shed'&&L>=4&&H>=3.2,
     residential=front&&typ==='house'&&L>=3.2&&H>2.45;
    const institutional=front&&typ==='institution'&&L>=4.2&&H>=3.1, worship=front&&typ==='worship'&&L>=4&&H>=3.2;
    const special=(shopfront||shedfront||institutional||worship)&&enough(144);
    const willDoor=!special&&residential&&enough(114),dc=clamp(L*.22,.9,L-.9);
    if(enough(willDoor?18:12)){
     if(willDoor){
      panel(.035,dc-.52,wallBase+.025,wallBase+.21,baseTrim);
      panel(dc+.52,L-.035,wallBase+.025,wallBase+.21,baseTrim);
     }else if(!special) panel(.035,L-.035,wallBase+.025,wallBase+.21,baseTrim);
     panel(.035,L-.035,top-.12,top-.035,sill);result.facadeBands++;
    }
    // Vertical color-band pilasters plus tonal inset, kept at facade plane.
    if(L>=2.6&&enough(24)){
     const cw=clamp(L*.035,.08,.22),yu=top-.25,yl=wallBase+.24;
     panel(.04,.04+cw*.45,yl,yu,light);panel(.04+cw*.45,.04+cw,yl,yu,dark);
     panel(L-.04-cw,L-.04-cw*.45,yl,yu,dark);panel(L-.04-cw*.45,L-.04,yl,yu,light);
    }
    if(special){
     // Shutter / garage bays on verified non-residential source classes.
     // Segmented shutter strips are coplanar; no protruding eaves, no logos.
     const l=.38,r=L-.38,lo=wallBase+.12,hi=wallBase+Math.min(2.72,H-.64),hh=hi-lo;
     if(institutional||worship){
      // Inferred entrance treatment centered on actual tagged use. No new
      // named sign, dome, roof shape, columns/awning outside the mapped wall.
      const cx=(l+r)*.5,w=Math.min(2.4,(r-l)*.65),left=cx-w*.5,right=cx+w*.5;
      if(worship){
       const split=hi-.34,half=w*.5;
       panel(left,right,lo,split,door);
       // Seven trapezoidal arch segments as colored triangles in the wall
       // plane, not a claimed original window shape.
       const arcH= Math.min(.46,hi-split),N=7;
       for(let q=0;q<N;q++){const t=q*Math.PI/N,u=(q+1)*Math.PI/N;const p0=pt(cx-Math.cos(t)*half,split+Math.sin(t)*arcH),p1=pt(cx-Math.cos(u)*half,split+Math.sin(u)*arcH);tri(pt(cx,split),p0,p1,door)}
       panel(left-.09,left,lo,split,trim);panel(right,right+.09,lo,split,trim);
      }else framed(left,right,lo,hi,left+.10,right-.10,lo+.10,hi-.10,trim,glass,true);
      // Secondary glazing colored panels either side of entrance.
      if(left-l>.5)framed(l,left-.15,wallBase+.75,hi-.12,l+.07,left-.22,wallBase+.82,hi-.19,trim,glass);
      if(r-right>.5)framed(right+.15,r,wallBase+.75,hi-.12,right+.22,r-.07,wallBase+.82,hi-.19,trim,glass);
      result.doors++;
     }else if(shopfront){
      const split=l+(r-l)*.54,post=.09;
      framed(l,split-post,lo,hi,l+.11,split-post-.11,lo+.10,hi-.10,trim,glass,true);
      framed(split+post,r,lo,hi,split+post+.11,r-.11,lo+.10,hi-.10,trim,door,true);
      panel(split-post,split+post,lo,hi,accent);result.doors++;result.windows++;
     }else{
      // Roller-door corrugation uses 6 bands instead of dozens of meshes.
      panel(l,l+.14,lo,hi,dark);panel(r-.14,r,lo,hi,light);
      const rows=6,cy=hh/rows;
      for(let k=0;k<rows;k++){
       const y=lo+k*cy;panel(l+.14,r-.14,y,y+cy*.20,dark);
       panel(l+.14,r-.14,y+cy*.20,y+cy,trim);
      }
      result.shutters++;
     }
     // Two-tier fascia creates an awning silhouette without projection.
     panel(l,r,hi+.03,hi+.10,dark);panel(l,r,hi+.10,hi+.30,accent);
     result.facadeBands++;did=true;
    }
    // A real shallow, high architectural lip adds depth/shadow to the
    // rendering but is not a claimed surveyed overhang. Only near existing
    // road-facing source facade, no new footprint or solid gameplay collider.
    // Every exterior sample must clear actual roads and neighboring footprints.
    // Skip on unknown road clearance, adjacent rowhouses, low buildings, or cap.
    if(front&&hit?.e&&H>=2.67&&L>=3.5&&L<=20&&result.facadeProjections112<12&&enough(30)&&typeof isClear==='function'&&['house','shop','shed'].includes(typ)){
     const l=.25,r=L-.25,depth=typ==='shop'?.83:.49+seed*.31,yy=Math.min(wallBase+2.94,top-.14),outer=OFF+depth;
     const projection=(s,y,o)=>[a[0]+ux*s+nx*o,y,a[1]+uz*s+nz*o];
     const neighbors=[];
     const bx=b.b;for(let tx0=Math.floor((bx[0]-1)/SIZE)-1;tx0<=Math.floor((bx[2]+1)/SIZE)+1;tx0++)for(let tz0=Math.floor((bx[1]-1)/SIZE)-1;tz0<=Math.floor((bx[3]+1)/SIZE)+1;tz0++)for(const other of env.tiles.get(key(tx0,tz0))?.buildings||[]){const B=other.b;if(other.id!==b.id&&!(other.flags&8)&&B[0]<=bx[2]+1&&B[2]>=bx[0]-1&&B[1]<=bx[3]+1&&B[3]>=bx[1]-1)neighbors.push(B)}
     const clear=(s,o)=>{
      const P=projection(s,yy,o),X=P[0],Z=P[2],margin=.13;
      if(!isClear(X,Z,margin))return false;
      for(const B of neighbors)if(X>=B[0]-margin&&X<=B[2]+margin&&Z>=B[1]-margin&&Z<=B[3]+margin)return false;
      return true;
     };
     const count=Math.ceil((r-l)/.50);let ok=true;
     for(let k=0;k<=count&&ok;k++){const s=l+(r-l)*k/count;ok=clear(s,OFF+.04)&&clear(s,outer)}
     if(ok){
      // Corrugated eave, fascia and soffit on the same batch. Keep all
      // additional projections above the door and off adjacent lots.
      if(enough(180)&&!sourceUse1010(b)?.name){
       const bands=12,accent=color([0x925439,0x647777,0x934736,0x557061,0x876451][Math.floor(seed*5)%5]);
       for(let n=0;n<bands;n++){
        const u=l+(r-l)*n/bands,v=l+(r-l)*(n+1)/bands;
        quad(projection(u,yy+.08,OFF),projection(v,yy+.08,OFF),projection(v,yy-.07,outer),projection(u,yy-.07,outer),n%2?accent:color(fc,.55),8)
       }
       quad(projection(l,yy-.069,outer+.012),projection(r,yy-.069,outer+.012),projection(r,yy-.188,outer+.012),projection(l,yy-.188,outer+.012),accent,8);
       quad(projection(l,yy-.18,outer),projection(r,yy-.18,outer),projection(r,yy-.09,OFF),projection(l,yy-.09,OFF),color(fc,.3));
       for(const d of [l,r-.13]){
        quad(projection(d,yy-.45,OFF),projection(d+.09,yy-.45,OFF),projection(d+.09,yy-.15,outer-.1),projection(d,yy-.15,outer-.1),color(0x4e4137),8)
       }
       result.facadeProjections112++;
      }else{
      const topInk=color(fc,.81),edgeInk=color(fc,.66),underInk=color(fc,.43),Hlip=.075;
      quad(projection(l,yy,OFF),projection(r,yy,OFF),projection(r,yy-.02,outer),projection(l,yy-.02,outer),topInk);
      quad(projection(l,yy-Hlip,OFF),projection(l,yy-Hlip-.02,outer),projection(r,yy-Hlip-.02,outer),projection(r,yy-Hlip,OFF),underInk);
      quad(projection(l,yy-.02,outer),projection(r,yy-.02,outer),projection(r,yy-Hlip-.02,outer),projection(l,yy-Hlip-.02,outer),edgeInk);
      quad(projection(l,yy,OFF),projection(l,yy-.02,outer),projection(l,yy-Hlip-.02,outer),projection(l,yy-Hlip,OFF),underInk);
      quad(projection(r,yy,OFF),projection(r,yy-Hlip,OFF),projection(r,yy-Hlip-.02,outer),projection(r,yy-.02,outer),edgeInk);
      result.facadeProjections112++;
      }
     }
    }
    if(willDoor&&enough(72)){
     const l=dc-.52,r=dc+.52,lo=wallBase+.03,hi=wallBase+2.18;
     if(seed>.56){
      // Metal grille design: horizontal band top/bottom + slatted filled door.
      panel(l,l+.065,lo,hi,trim);panel(r-.065,r,lo,hi,dark);
      panel(l+.065,r-.065,lo,lo+.24,door);panel(l+.065,r-.065,hi-.25,hi,trim);
      const w=(r-l-.13)/4;
      for(let k=0;k<4;k++){const a=l+.065+w*k;panel(a,a+w*.19,lo+.24,hi-.25,trim);panel(a+w*.19,a+w,lo+.24,hi-.25,door)}
     }else framed(l,r,lo,hi,l+.08,r-.08,lo+.03,hi-.10,trim,door);
     if(hit?.e&&enough(60)){
      const F=(u,y,d)=>[a[0]+ux*u+nx*d,y,a[1]+uz*u+nz*d];
      // A threshold, hardware and two bays of high transom vents.
      const trimFace=(u,v,y,h,d,C)=>quad(F(u,y,d),F(v,y,d),F(v,h,d),F(u,h,d),C);
      trimFace(l+.12,l+.17,lo+.86,lo+1.17,.083,color(0xd9bd85));
      if(H>2.7)for(let k=-2;k<=2;k++)trimFace(dc+k*.2-.075,dc+k*.2+.075,hi+.064,hi+.169,.066,glass);
      const inset=F(dc,0,.45);
      if(isClear&&isClear(inset[0],inset[2],.42)){
       quad(F(l-.09,lo+.035,.02),F(r+.09,lo+.035,.02),F(r+.09,lo+.02,.39),F(l-.09,lo+.02,.39),sill);
       trimFace(l-.09,r+.09,lo-.14,lo+.02,.39,baseTrim)
      }
     }
     result.doors++;did=true;
    }
    // Windows are smaller and fewer on secondary sides; upper stories use
    // source-estimated height and wide facade bands, not fabricated floors.
    const sign=front&&maxSigns>result.sourceSigns111?addSourceSign(b,a,ux,uz,nx,nz,L,Math.max(wallBase+2.22,top-.67,special?wallBase+Math.min(2.72,H-.64)+.33:0),top-.15):null;
    const floors=Math.min(3,knownLevels||3,Math.max(1,Math.floor((H-.45)/2.7)));
    const columns=Math.min(front?7:3,Math.max(1,Math.floor((L-.5)/(typ==='shed'?3.6:2.25))));
    const spacing=L/(columns+1),ww=clamp(spacing*.53,.57,1.15),wh=clamp(b.h*.28,.67,1.08);
    for(let floor=0;floor<floors;floor++){
     if(special&&floor===0)continue;
     const cy=wallBase+1.58+floor*2.7;
     if(cy+wh*.5>top-.35||cy-wh*.5<wallBase+.3)continue;
     for(let col=1;col<=columns;col++){
      const cx=spacing*col;
      if(floor===0&&willDoor&&Math.abs(cx-dc)<(ww*.5+.64)||!enough(48))continue;
      if(cx-ww*.5<.37||cx+ww*.5>L-.37)continue;
      const lo=cy-wh*.5,hi=cy+wh*.5;
      if(sign&&cx+ww*.5+.11>sign.l&&cx-ww*.5-.11<sign.r&&hi+.07>sign.lo&&lo-.12<sign.hi)continue;
      framed(cx-ww*.5-.075,cx+ww*.5+.075,lo-.065,hi+.06,cx-ww*.5+.04,cx+ww*.5-.04,lo+.035,hi-.035,trim,glass,ww>.75);
      panel(cx-ww*.5-.10,cx+ww*.5+.10,lo-.115,lo-.065,sill);
      if(front&&floor===0&&enough(48)&&hit?.d<25){
       // Sunshades, transom vents and painted grilles with an inset highlight.
       const face=(u,v,y,h,C,k=11)=>{
        const F=(q,t)=>[a[0]+ux*q+nx*.074,t,a[1]+uz*q+nz*.074];
        quad(F(u,y),F(v,y),F(v,h),F(u,h),C,k)
       };
       face(cx-ww*.44,cx+ww*.44,hi-.19,hi-.05,color(0x708e91),9);
       face(cx-ww*.5,cx+ww*.5,hi-.24,hi-.19,dark);
       if(seed>.46)for(let j=-1;j<2;j++)face(cx+j*.23-.017,cx+j*.23+.017,lo,hi,trim);
       if(hi+.31<top-.16&&!sign)for(let j=-1;j<2;j++)face(cx+j*.31-.12,cx+j*.31+.12,hi+.145,hi+.265,glass)
      }
      result.windows++;did=true;
     }
    }
   }
   if(did)result.buildings++;
  }
  // Optional stylized decorative vegetation ONLY inside mapped forest/wood
  // landuse. Point locations & sizes illustrative; proximity checks forbid
  // any placement near legal road centerlines, mapped buildings or tree points.
  if(typeof isClear==='function'){
   const near=[];
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const tile=env.tiles.get(key(tx+i,tz+j));if(tile)near.push(tile);
   }
   const clearBuilding=(px,pz)=>{
    for(const tile of near){
     for(const b of tile.buildings)if(px>=b.b[0]-2.5&&px<=b.b[2]+2.5&&pz>=b.b[1]-2.5&&pz<=b.b[3]+2.5)return false;
     for(const t of tile.trees)if(Math.hypot(px-t.x,pz-t.z)<3.5)return false;
    }return true;
   };
   for(let i=0;i<16;i++)for(let j=0;j<16;j++){
    if(!enough(SMALL_TREE_VERTICES)||result.forestDecorations>=18)break;
    const id=(tx*73856093)^(tz*19349663)^(i*83492791)^(j*15279),seed=hash(id),px=tx*SIZE+16*i+4+seed*8,pz=tz*SIZE+16*j+4+hash((seed*4294967295)|0)*8;
    if(Math.hypot(px-x,pz-z)>R||env.colorAt(px,pz)!==0x78956d||!clearBuilding(px,pz)||isClear(px,pz,2.5)!==true)continue;
    const y=height(px,pz);if(!Number.isFinite(y))continue;
    roundedTree(px,pz,y,id,tri,quad,true);
    result.forestDecorations++;
   }
  }
  if(pbuf.length){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pbuf,3));g.setAttribute('color',new T.Float32BufferAttribute(cbuf,3));g.setAttribute('surfaceKind1010',new T.Float32BufferAttribute(kbuf,1));g.computeVertexNormals();
   const mesh=new T.Mesh(g,detailMaterial);mesh.name='osm-near-styling:'+tx+':'+tz;group.add(mesh);
  }
  result.vertices=pbuf.length/3;return result;
 }

 // Keep source color classification stable (infill/forest use exact numeric
 // values), optionally expose a less desaturated visual material palette.
 const styleMap={0x78956d:0x688950,0x8ca27b:0x839867,0xa4b38a:0x92a675,0xb2ba91:0xa4b584,0xa4b78d:0x97b17d,0xc0b690:0xb5aa80,0x849b83:0x789179,0xb8baa7:0xb3b29b,0xb4b0a1:0xaaa99b,0xa4b0aa:0x9ca9a6,0x9eaa91:0x95a184};
 const styleColorAt=(x,z)=>{const c=env.colorAt(x,z);return styleMap[c]??c};
 return {...env,styleColorAt,addTile,addNearDetail,treeSymbolVertices:SMALL_TREE_VERTICES,poleSymbolVertices:POLE_VERTICES,appendTreeSymbol:(x,z,y,id,tri,quad)=>roundedTree(x,z,y,id,tri,quad,true),appendPoleSymbol:poleSymbol,dispose:()=>{material.dispose();detailMaterial.dispose()}};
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
const API={loadEnvironment108,createEnvironment108,parseEnvironment108:parse,polygon108:polygon,clipLine108:clipLine,roofStyle108,wallStyle108,sourceMaterial1010,roofMaterialHex1010,sourceUse1010,observedBuildingClass1010};
if(typeof module!=='undefined'&&module.exports)module.exports=API;
Object.assign(root,API);
})(typeof globalThis!=='undefined'?globalThis:this);
