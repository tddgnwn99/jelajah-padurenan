'use strict';
/* V10.8 outer-world renderer for original V10.7 Three scene.
 * Core is authoritative; no outside OSM road/terrain mesh enters its mask.
 * Source building footprints touching the mask are withheld rather than sliced.
 * Optional legacy pigment shader preserves the core atlas/weather/lighting.
 */
(function(root){
const SIZE=256,RADIUS=5000,CORE=typeof reborn1012!=='undefined'&&reborn1012?core1012:{x0:-960,x1:640,z0:-640,z1:760},EPS=1e-7;
const key=(x,z)=>x+':'+z,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const inCore=(x,z)=>x>CORE.x0&&x<CORE.x1&&z>CORE.z0&&z<CORE.z1;
const coreDistance=(x,z)=>Math.hypot(clamp(x,CORE.x0,CORE.x1)-x,clamp(z,CORE.z0,CORE.z1)-z);
const overlaps=(a,b)=>a.x0<b.x1-EPS&&a.x1>b.x0+EPS&&a.z0<b.z1-EPS&&a.z1>b.z0+EPS;
function outsideRects(r){
 const out=[],add=(x0,z0,x1,z1)=>{if(x1-x0>EPS&&z1-z0>EPS)out.push({x0,z0,x1,z1})};
 if(!overlaps(r,CORE)){add(r.x0,r.z0,r.x1,r.z1);return out}
 add(r.x0,r.z0,Math.min(r.x1,CORE.x0),r.z1);
 add(Math.max(r.x0,CORE.x1),r.z0,r.x1,r.z1);
 const a=Math.max(r.x0,CORE.x0),b=Math.min(r.x1,CORE.x1);
 add(a,r.z0,b,Math.min(r.z1,CORE.z0));
 add(a,Math.max(r.z0,CORE.z1),b,r.z1);
 return out;
}
function clipPlane(poly,dist){
 if(poly.length<3)return [];
 const out=[];
 for(let i=0;i<poly.length;i++){
  const a=poly[i],b=poly[(i+1)%poly.length],da=dist(a),db=dist(b),ia=da>=-EPS,ib=db>=-EPS;
  if(ia)out.push(a);
  if(ia!==ib){const t=clamp(da/(da-db),0,1);out.push(a.map((v,j)=>v+(b[j]-v)*t))}
 }
 return out;
}
function clipRect(poly,r){for(const f of [p=>p[0]-r.x0,p=>r.x1-p[0],p=>p[2]-r.z0,p=>r.z1-p[2]])poly=clipPlane(poly,f);return poly}
const circlePlanes=Array.from({length:128},(_,i)=>{const a=(i+.5)*2*Math.PI/128;const x=Math.cos(a),z=Math.sin(a),d=RADIUS*Math.cos(Math.PI/128);return p=>d-x*p[0]-z*p[2]});
function clipCircle(poly){
 if(poly.every(p=>Math.hypot(p[0],p[2])<RADIUS-1.6))return poly;
 for(const f of circlePlanes){poly=clipPlane(poly,f);if(poly.length<3)return []}return poly;
}
function polygonBBox(poly){let r={x0:Infinity,x1:-Infinity,z0:Infinity,z1:-Infinity};for(const p of poly){r.x0=Math.min(r.x0,p[0]);r.x1=Math.max(r.x1,p[0]);r.z0=Math.min(r.z0,p[2]);r.z1=Math.max(r.z1,p[2])}return r}
function outerPolys(poly){
 const box=polygonBBox(poly);
 if(!overlaps(box,CORE))return [poly];
 // Pad degenerate vertical footprints for clipping; vertical source walls
 // touching the core are already filtered by whole-building source bbox.
 if(box.x1-box.x0<EPS||box.z1-box.z0<EPS){
  if(poly.some(p=>inCore(p[0],p[2])))return [];return [poly];
 }
 return outsideRects(box).map(r=>clipRect(poly,r)).filter(p=>p.length>=3);
}
function clipLine(e,r){
 let a=0,b=1;for(const [p,q] of [[-e.dx,e.ax-r.x0],[e.dx,r.x1-e.ax],[-e.dz,e.az-r.z0],[e.dz,r.z1-e.az]]){
  if(Math.abs(p)<EPS){if(q<0)return null;continue}
  const t=q/p;if(p<0)a=Math.max(a,t);else b=Math.min(b,t);if(a>=b)return null;
 }return [a,b]
}
// A source strip is a capsule in the collision query (distance to segment <=
// half-width). Round endpoint fans fill only that existing corridor at bends,
// intersections, and dead ends; no interpolation between unrelated nodes.
// Resolve overlapping paint in XZ before triangulation, using the same stable
// layer/class/width/edge ordering in every tile. Each cutter remains convex.
// V10.9 local visual refinement. User confirmed K Teknik's unpaved ground,
// leaf litter + canopy; documented panorama (Jan 2019) reviewed again in browser.
// This visual paint is limited to the nearby existing untagged OSM living_street
// approach, NOT a surveyed surface tag or a change to network geometry.
const KTEKNIK_WAY109='573343298';
function kteknikDirt109(e){
 if(!e||String(e.way)!==KTEKNIK_WAY109||e.kind!=='living_street'||(e.flags&12))return false;
 const x=e.ax+e.dx*.5,z=e.az+e.dz*.5;
 return Number.isFinite(x+z)&&Math.hypot(x,z)<=60&&Math.max(Math.hypot(e.ax,e.az),Math.hypot(e.ax+e.dx,e.az+e.dz))<=75;
}
const kteknikSoilWeight109=(x,z)=>{const t=clamp((48-Math.hypot(x-4,z-16))/28,0,1);return t*t*(3-2*t)};
function blendColor109(a,b,t){const c=k=>Math.round(((a>>k)&255)*(1-t)+((b>>k)&255)*t);return c(16)<<16|c(8)<<8|c(0)}
function localLeafRand109(i,salt){let h=Math.imul(i+1,0x9e3779b1)^Math.imul(salt+7,0x85ebca6b);h=Math.imul(h^(h>>>16),0x45d9f3b);return ((h^(h>>>16))>>>0)/4294967295}
function roadPaint(e){
 const major=/^(primary|secondary|trunk|motorway)/.test(e.kind),layer=!!(e.flags&4),restricted=!!(e.flags&8);
 const base=kteknikDirt109(e)?{rank:2,color:0x886044,kind:0,localDirt:true}:{rank:layer?4:restricted?1:major?3:2,color:layer?0xb49c79:restricted?0x94858b:major?0x515b5c:0x62696a,kind:restricted?4:1};
 return typeof root.sourceRoadPaint1010==='function'?root.sourceRoadPaint1010(e,base):base;
}
function areaRoad(p){if(p.length<3)return 0;const a=p[0];let s=0;for(let i=1;i<p.length-1;i++)s+=(p[i][0]-a[0])*(p[i+1][2]-a[2])-(p[i][2]-a[2])*(p[i+1][0]-a[0]);return s*.5}
function tidyRoad(poly){
 const q=[];for(const p of poly){const last=q[q.length-1];if(!last||Math.hypot(p[0]-last[0],p[2]-last[2])>1e-5)q.push(p)}
 if(q.length>1&&Math.hypot(q[0][0]-q[q.length-1][0],q[0][2]-q[q.length-1][2])<=1e-5)q.pop();
 return q.length>=3&&Math.abs(areaRoad(q))>1e-6?q:[];
}
function roadCutPlanes(p){
 const sign=areaRoad(p)>0?1:-1;return p.map((a,i)=>{const b=p[(i+1)%p.length],dx=b[0]-a[0],dz=b[2]-a[2],n=Math.hypot(dx,dz)||1;return v=>sign*(dx*(v[2]-a[2])-dz*(v[0]-a[0]))/n});
}
function subtractRoad(poly,cutter,planes=roadCutPlanes(cutter)){
 // Intersect and collect exclusive outside parts in successive cutter
 // halfplanes. If the intersection has no area, keep the unsplit original.
 let inside=poly;const outside=[];
 for(const f of planes){const q=tidyRoad(clipPlane(inside,v=>-f(v)));if(q.length)outside.push(q);inside=tidyRoad(clipPlane(inside,f));if(!inside.length)return [poly]}
 return outside;
}
function endpointDisc(x,z,w,angle=null){
 // Inscribed, never larger than the edge's actual collision capsule. A
 // semicircle when heading is known avoids overlapping its own strip.
 const n=clamp(Math.ceil(Math.PI/Math.acos(clamp(1-.10/w,-1,1))),12,32);
 if(angle===null)return Array.from({length:n},(_,i)=>{const t=i*Math.PI*2/n;return [x+Math.cos(t)*w,0,z+Math.sin(t)*w]});
 const count=Math.ceil(n/2);return Array.from({length:count+1},(_,i)=>{const t=angle-Math.PI*.5+i*Math.PI/count;return [x+Math.cos(t)*w,0,z+Math.sin(t)*w]});
}
function roadSurface(network,rects,r,tx,tz,low,district=false){
 const edgeSet=new Set(),parts=[],nodeEdges=new Map();
 for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(const q of network?.tiles?.get?.(key(tx+dx,tz+dz))||[])edgeSet.add(typeof q==='number'?network.edges[q]:q);
 for(const e of edgeSet)if(e)for(const node of [e.a,e.b])if(Number.isSafeInteger(node)){if(!nodeEdges.has(node))nodeEdges.set(node,[]);nodeEdges.get(node).push(e)}
 function straightContinuation(e,node,x,z,angle,w,paint){
  // A cap at a straight, shared source node already covered by an equal
  // painted continuation is redundant. Require exact source node identity,
  // sufficient outgoing length/width, and near-collinear same-type surface.
  const ux=Math.cos(angle),uz=Math.sin(angle);
  for(const q of nodeEdges.get(node)||[]){
   if(q===e||q.length<w||q.width*.5+1e-6<w)continue;
   const qp=roadPaint(q);if(qp.kind!==paint.kind||qp.color!==paint.color)continue;
   const atStart=q.a===node,dx=(atStart?q.dx:-q.dx)/q.length,dz=(atStart?q.dz:-q.dz)/q.length;
   const X=atStart?q.ax:q.ax+q.dx,Z=atStart?q.az:q.az+q.dz;
   // Only skip if the full inscribed semicircle fits inside the other strip.
   if(Math.hypot(x-X,z-Z)<1e-5&&ux*dx+uz*dz>1-1e-9&&Math.abs(ux*dz-uz*dx)<1e-5)return true;
  }return false;
 }
 function add(e,poly,paint,seq,role=0){for(const rect of rects){const p=tidyRoad(clipCircle(clipRect(poly,rect)));if(p.length)parts.push({p,b:polygonBBox(p),e,paint,seq,role})}}
 for(const e of edgeSet){
  if(!e||![e.ax,e.az,e.dx,e.dz,e.length,e.width].every(Number.isFinite)||e.length<.02||e.width<=0)continue;
  const w=e.width*.5,part=clipLine(e,{x0:r.x0-w,z0:r.z0-w,x1:r.x1+w,z1:r.z1+w});if(!part)continue;
  const paint=roadPaint(e),nx=-e.dz/e.length*w,nz=e.dx/e.length*w,[a,b]=part;
  const pt=(x,z)=>[x,0,z],x=e.ax+e.dx*a,z=e.az+e.dz*a,X=e.ax+e.dx*b,Z=e.az+e.dz*b;
  // Clip/resolve the long convex footprint first, before terrain sampling
  // subdivides it. This keeps intersection candidates proportional to actual
  // source edges rather than one cutter per rendering subsegment.
  add(e,[pt(x+nx,z+nz),pt(X+nx,Z+nz),pt(X-nx,Z-nz),pt(x-nx,z-nz)],paint,0);
  const heading=Math.atan2(e.dz,e.dx);
  // For a real shared node, emit only the widest source cap below. A
  // terminal or node without source identity uses its own semicircle.
  function cap(x,z,angle,node,seq){if(!Number.isSafeInteger(node)&&x+w>=r.x0&&x-w<=r.x1&&z+w>=r.z0&&z-w<=r.z1)add(e,endpointDisc(x,z,w,angle),paint,seq,1)}
  cap(e.ax,e.az,heading+Math.PI,e.a,-2);cap(e.ax+e.dx,e.az+e.dz,heading,e.b,-1);
 }
 // Shared source node: a single max-width disk is contained in that
 // widest edge's own capsule. Strips take precedence over the same-class
 // cap paint so only the uncovered junction/corner portions remain.
 for(const [node,links] of nodeEdges){
  const candidates=links.filter(e=>[e.ax,e.az,e.dx,e.dz,e.length,e.width].every(Number.isFinite)&&e.length>=.02&&e.width>0);
  if(!candidates.length)continue;candidates.sort((a,b)=>b.width-a.width||roadPaint(b).rank-roadPaint(a).rank||((Number(a.id)||0)-(Number(b.id)||0)));
  const e=candidates[0],atStart=e.a===node,x=atStart?e.ax:e.ax+e.dx,z=atStart?e.az:e.az+e.dz,w=e.width*.5,paint=roadPaint(e),heading=Math.atan2(e.dz,e.dx)+(atStart?Math.PI:0);
  if(x+w<r.x0||x-w>r.x1||z+w<r.z0||z-w>r.z1)continue;
  if((!district||candidates.length<3)&&e.length>=w&&straightContinuation(e,node,x,z,heading,w,paint))continue;
  const through=district&&candidates.some(q=>q.width<e.width-.25)&&candidates.length>2;
  add(e,endpointDisc(x,z,w,candidates.length===1?heading:null),through?{...paint,rank:paint.rank+.05}:paint,-1,1);
 }
 // Visual priority only. Unresolved layer warnings stay visible; this does
 // not establish their elevations or permit travel across them.
 parts.sort((a,b)=>b.paint.rank-a.paint.rank||a.role-b.role||b.e.width-a.e.width||((Number(a.e.id)||0)-(Number(b.e.id)||0))||String(a.e.way||'').localeCompare(String(b.e.way||''))||a.seq-b.seq);
 const bins=new Map(),B=16,out=[],seen=new Set();let maxPieces=0;
 const cells=(box,fn)=>{for(let i=Math.floor(box.x0/B);i<=Math.floor(box.x1/B);i++)for(let j=Math.floor(box.z0/B);j<=Math.floor(box.z1/B);j++)fn(key(i,j))};
 for(const p of parts){
  let pieces=[p.p];const cutters=[];seen.clear();
  cells(p.b,k=>{for(const q of bins.get(k)||[])if(!seen.has(q)){seen.add(q);if(overlaps(q.b,p.b))cutters.push(q)}});
  for(const q of cutters){if(!pieces.length)break;const next=[];for(const v of pieces){if(!overlaps(polygonBBox(v),q.b))next.push(v);else next.push(...subtractRoad(v,q.p,q.planes))}pieces=next}
  maxPieces=Math.max(maxPieces,pieces.length);
  for(const v of pieces){
   const e=p.e,step=low?10:5,along=q=>((q[0]-e.ax)*e.dx+(q[2]-e.az)*e.dz)/e.length;let min=Infinity,max=-Infinity;
   for(const q of v){const t=along(q);min=Math.min(min,t);max=Math.max(max,t)}
   if(max-min<=step+1e-6){out.push({p:v,paint:p.paint,e});continue}
   for(let j=Math.floor(min/step);j<=Math.floor(max/step);j++){const a=j*step,b=(j+1)*step,q=tidyRoad(clipPlane(clipPlane(v,t=>along(t)-a),t=>b-along(t)));if(q.length)out.push({p:q,paint:p.paint,e})}
  }
  // Store original primitive rather than fragmented remainder: earlier source
  // primitives cover the same union and keep overlap queries compact.
  p.planes=roadCutPlanes(p.p);cells(p.b,k=>{if(!bins.has(k))bins.set(k,[]);bins.get(k).push(p)});
 }
 return {pieces:out,primitives:parts.length,maxPieces};
}
function parsedOutside(p,mask=true,conflict=null){
 if(!p||!(p.tiles instanceof Map)||!p.stats||typeof p.colorAt!=='function')return null;
 const tiles=new Map(),withheld={buildings:0,trees:0};
 for(const [k,q] of p.tiles){
  let changed=false;
  const buildings=(q.buildings||[]).filter(b=>{
   if(mask&&b.b[2]>=CORE.x0&&b.b[0]<=CORE.x1&&b.b[3]>=CORE.z0&&b.b[1]<=CORE.z1||typeof conflict==='function'&&conflict({type:'building',id:b.id,kind:b.kind,b:b.b,p:b.p})===true){withheld.buildings++;changed=true;return false}return true
  });
  const trees=(q.trees||[]).filter(t=>{if(mask&&coreDistance(t.x,t.z)<2||typeof conflict==='function'&&conflict({type:'tree',id:t.id,x:t.x,z:t.z,radius:2})===true){withheld.trees++;changed=true;return false}return true});
  tiles.set(k,changed?{...q,buildings,trees}:q);
 }
 return {parsed:{...p,tiles,stats:{...p.stats,validBuildings:p.stats.validBuildings-withheld.buildings,validTrees:p.stats.validTrees-withheld.trees}},withheld};
}
function sourceOutside(raw,mask=true,conflict=null){
 if(!raw||!raw.buildings||!raw.trees)return null;
 const sc=raw.scale,withheld={buildings:0,trees:0};
 const buildings=raw.buildings.filter(row=>{
  const p=row[4];if(!Array.isArray(p)||p.length<6)return true;
  const q={x0:Infinity,x1:-Infinity,z0:Infinity,z1:-Infinity};
  for(let i=0;i<p.length;i+=2){const x=p[i]/sc,z=p[i+1]/sc;q.x0=Math.min(q.x0,x);q.x1=Math.max(q.x1,x);q.z0=Math.min(q.z0,z);q.z1=Math.max(q.z1,z)}
  if(mask&&q.x1>=CORE.x0&&q.x0<=CORE.x1&&q.z1>=CORE.z0&&q.z0<=CORE.z1||typeof conflict==='function'&&conflict({type:'building',id:row[0],kind:row[3],b:[q.x0,q.z0,q.x1,q.z1],p:Array.from({length:p.length/2},(_,i)=>[p[2*i]/sc,p[2*i+1]/sc])})===true){withheld.buildings++;return false}return true;
 });
 const trees=raw.trees.filter(row=>{if(mask&&coreDistance(row[1]/sc,row[2]/sc)<2||typeof conflict==='function'&&conflict({type:'tree',id:row[0],x:row[1]/sc,z:row[2]/sc,radius:2})===true){withheld.trees++;return false}return true});
 return {raw:{...raw,buildings,trees},withheld};
}
const srgb=x=>clamp(Math.round(255*(x<=.0031308?12.92*x:1.055*Math.pow(Math.max(0,x),1/2.4)-.055)),0,255);
// Render-only palettes in the original V10.7 display-RGB pigment space.
// Keys follow environment108.js's mapped land-use colour classification;
// these are illustrative surface colours, not measured imagery/ground cover.
// Kind 0 retains the legacy ground grain, kind 4 the original atlas ground
// texture for built-use areas, kind 2 the existing water shader.
const terrainStyles=new Map([
 [0x6c9ca9,[0x6c9ca9,2]], // water/riverbank
 [0x849b83,[0x64836c,0]], // wetland
 [0x9eaa91,[0x819477,0]], // cemetery
 [0x78956d,[0x648553,0]], // forest/wood
 [0x8ca27b,[0x76935f,0]], // scrub
 [0xa4b38a,[0x809d5f,0]], // grass/grassland
 [0xb2ba91,[0x869d65,0]], // meadow
 [0xc0b690,[0x89995c,0]], // farmland
 [0xa4b78d,[0x789963,0]], // recreation ground
 [0xb8baa7,[0x83916f,0]], // residential (not inferred concrete)
 [0xb4b0a1,[0x858a82,4]], // commercial/retail
 [0xa4b0aa,[0x838e8b,4]]  // industrial
]);
const terrainStyle=source=>terrainStyles.get(source)||[0x82975e,0,true];
function terrainNoiseHash(x,z){
 let h=Math.imul(x,374761393)+Math.imul(z,668265263)|0;h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295*2-1;
}
function terrainNoise(x,z,scale){
 const X=x*scale,Z=z*scale,i=Math.floor(X),j=Math.floor(Z),fx=X-i,fz=Z-j,u=fx*fx*(3-2*fx),v=fz*fz*(3-2*fz);
 const a=terrainNoiseHash(i,j),b=terrainNoiseHash(i+1,j),c=terrainNoiseHash(i,j+1),d=terrainNoiseHash(i+1,j+1);
 return (a+(b-a)*u)*(1-v)+(c+(d-c)*u)*v;
}
function terrainColor(style,x,z){
 const [color,kind,unmapped]=style;if(kind===2)return color;
 // Continuous world-space variation, sampled at shared vertices so tile
 // boundaries do not create random colour jumps. Existing GLSL supplies
 // close fine-grit/weather; no additional geometry or invented features.
 const n=(terrainNoise(x,z,.012)*6+terrainNoise(x,z,.042)*8+terrainNoise(x,z,.105)*4)*(kind===4?.48:1);
 // The unsurveyed base is only a mixed grass/soil visual placeholder.
 // Small subdued earth patches add breakup without classifying these cells
 // as farmland or pavement. Mapped classes retain their own palette.
 const t=unmapped?clamp((terrainNoise(x+75,z-43,.026)-.18)/.72,0,1):0,soil=t*t*(3-2*t)*.22;
 const mixSoil=(v,c)=>v+(c-v)*soil,ch=(v,delta)=>clamp(Math.round(v+delta),0,255);
 const base=ch(mixSoil(color>>16&255,0x93),n*.9)<<16|ch(mixSoil(color>>8&255,0x84),n*1.15)<<8|ch(mixSoil(color&255,0x6d),n*.6);
 const weight=kteknikSoilWeight109(x,z);return weight?blendColor109(base,kind===4?0x8c7761:0x8f6d52,weight*.92):base;
}
const lut1013=Uint8Array.from({length:4097},(_,i)=>srgb(i/4096));
const byte1013=x=>lut1013[Math.min(4096,Math.max(0,Math.round(x*4096)))];
function legacyEnvironmentKind(r,g,b,ny,nearStyle){
 if(g>r*1.14&&g>b*1.18)return 6;
 if(nearStyle)return 0;
 if(b>r*1.13&&g>r*1.1)return 2;
 return Number.isFinite(ny)&&ny>.55?7:11;
}
// Fusion-specific cosmetic shader: keep the original V10.7 material and all
// weather uniforms intact. Only tile surface clones use these new pigment
// kinds and a small data-derived ambient-contact texture. Actual OSM/DSM
// geometry, heights, travel widths, legacy core and navigation are untouched.
const AO_STEP=2;
function fusionSurfaceShader(original){
 if(typeof original!=='string'||!original.includes('uniform vec3 mist,tint;')||!original.includes('vec3 paint=col;')||!original.includes('if(abs(kind-11.)<.2){'))return null;
 const variants=`if(abs(kind-17.)<.2){
  // Organic ground. Atlas luminance only avoids imprinting brown/yellow
  // concrete texture hues on green surfaces; two scales reduce repetition.
  float tex0=dot(art(world.xz*.143,vec2(0.,1.)),vec3(.2126,.7152,.0722))-.5;
  float tex1=dot(art(world.xz*mat2(.857,-.516,.516,.857)*.347,vec2(0.,0.)),vec3(.2126,.7152,.0722))-.5;
  float soilVariation108=rng(world.xz*.031+vec2(.21,.72));
  paint=col*vec3(.97,1.018,1.01)*(1.+detailFactor*(.26*tex0+.21*tex1+.12*soilVariation108));
  l+=detailFactor*(.11*grit+.08*wash);
 }else if(abs(kind-18.)<.2){
  // Source road surface: subtle asphalt-like grain, not the strongly
  // repetitive long cracks of the small authored lane material.
  float a0=dot(art(world.xz*.227,vec2(0.,1.)),vec3(.2126,.7152,.0722))-.5;
  float a1=dot(art(world.xz*mat2(.731,-.682,.682,.731)*.391,vec2(0.,1.)),vec3(.2126,.7152,.0722))-.5;
  paint=col*(1.+detailFactor*(.15*a0+.11*a1));
  l+=detailFactor*(.055*grit+.065*wash);
 }else if(abs(kind-19.)<.2){
  float p0=dot(art(world.xz*.185,vec2(0.,1.)),vec3(.2126,.7152,.0722))-.5;
  paint=col*(1.+.27*p0*detailFactor);
  l+=detailFactor*(.10*grit+.10*wash);
 }else if(abs(kind-11.)<.2){`;
 const enhanced=original.replace('uniform vec3 mist,tint;','uniform vec3 mist,tint;\nuniform sampler2D fusionAOMap; uniform vec2 fusionTileOrigin; uniform float fusionAOStep,fusionAOSize;')
 .replace('vec3 paint=col;','vec3 paint=col;\n // Source contact shade replaces the stale authored-only shade atlas here.\n shade=texture2D(fusionAOMap,((world.xz-fusionTileOrigin)/fusionAOStep+vec2(1.))/fusionAOSize).r*.88;')
 .replace('if(abs(kind-11.)<.2){',variants)
 .replace('if(wetness9>.01&&(abs(kind-1.)<.2||abs(kind-4.)<.2||abs(kind-3.)<.2)){','if(wetness9>.01&&(abs(kind-1.)<.2||abs(kind-4.)<.2||abs(kind-3.)<.2||abs(kind-18.)<.2||abs(kind-19.)<.2)){');
 // GLSL ES 3.00 reserves patch and sample even if not implemented. Reject
 // any accidental declaration before a streamed tile can use this shader.
 return /\b(?:float|int|bool|vec[234])\s+(?:patch|sample)\b/.test(enhanced)?null:enhanced;
}
function contactDistance(p,x,z){
 let inside=false,min=Infinity;
 for(let i=0,j=p.length-1;i<p.length;j=i++){
  const a=p[j],b=p[i],dx=b[0]-a[0],dz=b[1]-a[1],d=dx*dx+dz*dz,u=d?clamp(((x-a[0])*dx+(z-a[1])*dz)/d,0,1):0;
  min=Math.min(min,(x-a[0]-u*dx)**2+(z-a[1]-u*dz)**2);
  if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }
 return inside?0:Math.sqrt(min);
}
function contactMap108(env,tx,tz,step=AO_STEP){
 const size=SIZE/step+2;
 // Samples are fixed on the world-space 2m lattice. A one-texel halo gives
 // identical bilinear values along adjoining tile boundaries. Soft ambient
 // grounding is an illustration from actual source footprints/tree points,
 // not a surveyed light study, roof outline, or new obstacle geometry.
 const x0=tx*SIZE,z0=tz*SIZE,shade=new Uint8Array(size*size),seenB=new Set(),seenT=new Set();
 let buildings=0,trees=0;
 function stamp(bounds,distance,r,strength){
  if(bounds[2]+r<x0-step||bounds[0]-r>x0+SIZE+step||bounds[3]+r<z0-step||bounds[1]-r>z0+SIZE+step)return false;
  const xa=clamp(Math.floor((bounds[0]-r-x0)/step+.5),0,size-1),xb=clamp(Math.ceil((bounds[2]+r-x0)/step+.5),0,size-1),za=clamp(Math.floor((bounds[1]-r-z0)/step+.5),0,size-1),zb=clamp(Math.ceil((bounds[3]+r-z0)/step+.5),0,size-1);
  for(let j=za;j<=zb;j++)for(let i=xa;i<=xb;i++){
   const x=x0+(i-.5)*step,z=z0+(j-.5)*step,d=distance(x,z);if(d>=r)continue;
   const t=1-clamp(d/r,0,1),a=Math.round(255*strength*t*t*(3-2*t)),k=j*size+i;
   if(a>shade[k])shade[k]=a;
  }return true;
 }
 function building(b){
  if(!b||seenB.has(b.id)||b.flags&8||!Array.isArray(b.p)||b.p.length<3||!b.b?.every(Number.isFinite))return;seenB.add(b.id);
  const r=clamp(1.3+Math.sqrt(Math.max(1,Number(b.h)||3))*.55,2.2,4.8);
  if(stamp(b.b,(x,z)=>contactDistance(b.p,x,z),r,.76))buildings++;
 }
 // Environment owns each building by centroid. The adjacent two-tile ring
 // covers normal source footprints, and a small explicit long-footprint list
 // covers industrial outliers whose ownership falls beyond that local ring.
 for(const b of env?.fusionContactWide||[])building(b);
 for(let i=tx-2;i<=tx+2;i++)for(let j=tz-2;j<=tz+2;j++){
  const tile=env?.tiles?.get(key(i,j));if(!tile)continue;
  for(const b of tile.buildings||[])building(b);
  for(const t of tile.trees||[]){if(!t||seenT.has(t.id)||!Number.isFinite(t.x+t.z))continue;seenT.add(t.id);
   if(stamp([t.x,t.z,t.x,t.z],(x,z)=>Math.hypot(x-t.x,z-t.z),3.8,.57))trees++;
  }
 }
 const pixels=new Uint8Array(shade.length*4);let shadedPixels=0;
 for(let k=0;k<shade.length;k++){const v=shade[k];if(v)shadedPixels++;pixels[k*4]=pixels[k*4+1]=pixels[k*4+2]=v;pixels[k*4+3]=255}
 return {pixels,width:size,height:size,buildings,trees,shadedPixels};
}
// Optional inferred foliage is already rendered as a cosmetic mesh. Derive
// temporary contact centres from its *visible canopy vertices*, not a second
// set of guessed tree locations. Its global placement grid is 9.5m, and each
// symbol crown fits inside its own cell. Source-only pixels are restored when
// near-detail is rebuilt or toggled off; there is no factual shadow claim.
function inferredContacts108(group){
 const cells=new Map();
 for(const child of group.children||[]){
  if(child.name!=='inferred-scenic-decorations')continue;
  const p=child.geometry?.getAttribute('position'),c=child.geometry?.getAttribute('color');if(!p||!c)continue;
  for(let i=0;i<p.count;i++){
   if(legacyEnvironmentKind(srgb(c.getX(i)),srgb(c.getY(i)),srgb(c.getZ(i)),0,true)!==6)continue;
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);if(!Number.isFinite(x+y+z))continue;
   const k=key(Math.floor(x/9.5),Math.floor(z/9.5));let q=cells.get(k);
   if(!q){q={x0:x,x1:x,z0:z,z1:z,y0:y,y1:y,n:0};cells.set(k,q)}
   q.x0=Math.min(q.x0,x);q.x1=Math.max(q.x1,x);q.z0=Math.min(q.z0,z);q.z1=Math.max(q.z1,z);q.y0=Math.min(q.y0,y);q.y1=Math.max(q.y1,y);q.n++;
  }
 }
 const out=[];
 for(const q of cells.values()){
  // Ignore flat green insets or fragmentary decoration; a visible crown must
  // have a vertical extent and enough green faces. Existing infill cap is 80.
  if(q.n<18||q.y1-q.y0<.7||Math.max(q.x1-q.x0,q.z1-q.z0)<.8)continue;
  out.push({x:(q.x0+q.x1)*.5,z:(q.z0+q.z1)*.5,r:clamp(Math.max(q.x1-q.x0,q.z1-q.z0)*.5+1.7,2.4,3.8)});
  if(out.length>=80)break;
 }return out;
}
function stampInferred108(pixels,size,step,tx,tz,points){
 const x0=tx*SIZE,z0=tz*SIZE;let stamps=0,changed=0;
 for(const p of points){const {x,z}=p,r=Math.max(p.r,step*.95);
  if(x+r<x0-step||x-r>x0+SIZE+step||z+r<z0-step||z-r>z0+SIZE+step)continue;
  const a=clamp(Math.floor((x-r-x0)/step+.5),0,size-1),b=clamp(Math.ceil((x+r-x0)/step+.5),0,size-1),c=clamp(Math.floor((z-r-z0)/step+.5),0,size-1),d=clamp(Math.ceil((z+r-z0)/step+.5),0,size-1);
  let visible=false;for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){
   const dist=Math.hypot(x0+(i-.5)*step-x,z0+(j-.5)*step-z);if(dist>=r)continue;
   const u=1-dist/r,value=Math.round(255*.48*u*u*(3-2*u)),k=(j*size+i)*4;
   if(value>pixels[k]){pixels[k]=pixels[k+1]=pixels[k+2]=value;changed++;visible=true}
  }if(visible)stamps++;
 }return {stamps,changed};
}
function createFusionRenderer108(T,scene,fusion){
 const outer=new T.Group();outer.name='fusion108-outer-world';scene.add(outer);
 const installed=new Map(),everywhere=fusion.sourceEverywhere===true,mask=!everywhere,legacy=fusion.legacyMaterial||null,groundMat=legacy||new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1,flatShading:true});
 // No standalone lights/fog in shared legacy shader mode.
 const originalSurfaceShader=legacy?fusionSurfaceShader(legacy.fragmentShader):null;
 let surfaceFailed=false,surfaceFailureReason='',surfaceProbeDone=false;
 const oldFog=scene.fog;
 let hemi=null,sun=null;
 if(!legacy){hemi=new T.HemisphereLight(0xe9f4ee,0x78896d,1.65);sun=new T.DirectionalLight(0xffeed7,1.65);sun.position.set(-70,120,-40);outer.add(hemi,sun)}
 outer.visible=false;
 const stats={activeTiles:0,createdTiles:0,disposedTiles:0,terrainVertices:0,roadVertices:0,environmentVertices:0,nearVertices:0,nearBuildings:0,inferredHouses:0,withheldCoreBuildings:0,withheldCoreTrees:0,pendingTiles:0,pendingDetails:0,contactTiles:0,contactPixels:0,contactBuildings:0,contactTrees:0,inferredContactTrees:0,mlActiveBuildings:0,surfaceMode:'legacy',surfaceFallback:false,surfaceFallbackReason:'',sourceEverywhere:everywhere,mode:legacy?'legacy-pigment':'standard-fallback'};
 let env=null,infill=null,dataRef=null,conflictRef=null,conflictVersion=null,stamp='',near=null,previousNear=null,lastNear=null,pending=[],nearPending=[];
 const H=(x,z)=>fusion.height(x,z,fusion.legacyLevel);
 const roadClear=(x,z,r)=>(everywhere||coreDistance(x,z)>r+.05)&&!(typeof fusion.retainedLandmarkConflict==='function'&&fusion.retainedLandmarkConflict({type:'infill',x,z,radius:r})===true)&&typeof fusion.roadClear==='function'&&fusion.roadClear(x,z,r)===true;
 const sceneryClear1011=(x,z,r)=>roadClear(x,z,r)&&(typeof fusion.cosmeticClearance1011!=='function'||fusion.cosmeticClearance1011(x,z,r));
 const nearestRoad=(x,z)=>typeof fusion.nearestRoad==='function'?fusion.nearestRoad(x,z,44):null;
 const district=mask&&legacy&&typeof reborn1012!=='undefined'&&reborn1012;
 let stream=null;
 function setupEnv(){
  const source=fusion.environment,raw=source?.raw||source;
  if(source===dataRef&&conflictRef===fusion.retainedLandmarkConflict&&conflictVersion===fusion.retainedLandmarkVersion&&env)return;
  if(env&&installed.size)clearTiles();if(env)env.dispose();if(infill)infill.dispose();
  env=infill=null;dataRef=source;conflictRef=fusion.retainedLandmarkConflict;conflictVersion=fusion.retainedLandmarkVersion;
  if(typeof root.createEnvironment108!=='function')return;
  const conflict=typeof fusion.retainedLandmarkConflict==='function'?fusion.retainedLandmarkConflict.bind(fusion):null,ready=parsedOutside(source,mask,conflict),filtered=ready||sourceOutside(raw,mask,conflict);if(!filtered)return;
  stats.withheldCoreBuildings=mask?filtered.withheld.buildings:0;stats.withheldCoreTrees=mask?filtered.withheld.trees:0;stats.withheldLandmarkBuildings=everywhere?filtered.withheld.buildings:0;stats.withheldLandmarkTrees=everywhere?filtered.withheld.trees:0;
  if(district&&ready&&fusion.parcels1013){decorateTiles1013(ready.parsed.tiles,fusion.parcels1013);ready.parsed.district1013=true}
  env=root.createEnvironment108(T,ready?ready.parsed:filtered.raw,H);
  if(district)stream=streetStream1013(T,outer,legacy,env);
  if(originalSurfaceShader){env.fusionContactWide=[];for(const q of env.tiles.values())for(const b of q.buildings||[])if(b.b&&(b.b[2]-b.b[0]>SIZE||b.b[3]-b.b[1]>SIZE))env.fusionContactWide.push(b)}
  if(typeof root.createInfill108==='function'&&typeof fusion.roadClear==='function'&&typeof fusion.nearestRoad==='function')infill=root.createInfill108(T,env,H,sceneryClear1011,nearestRoad,true,fusion.network);
 }
 function disposeGroup(g){g.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.userData?.sourceSignMaterial111&&o.material){o.material.map?.dispose();o.material.dispose();o.userData.sourceSignMaterial111=false}if(o.userData?.ktTemporaryMaterial1010){o.userData.ktTemporaryMaterial1010.dispose();o.userData.ktTemporaryMaterial1010=null}});if(g.userData?.fusionSurface){g.userData.fusionSurface.material.dispose();g.userData.fusionSurface.texture.dispose();g.userData.fusionSurface=null}outer.remove(g)}
 function restoreInferredContacts(){for(const o of installed.values()){const a=o.group.userData?.fusionSurface;if(a?.sourcePixels){a.texture.image.data.set(a.sourcePixels);a.texture.needsUpdate=true;a.sourcePixels=null}}stats.inferredContactTrees=0}
 function addInferredContacts(group){const points=inferredContacts108(group);if(!points.length)return;let stamps=0;
  for(const o of installed.values()){const a=o.group.userData?.fusionSurface;if(!a)continue;const texture=a.texture,data=texture.image.data,step=a.step,size=a.size;
   if(!points.some(p=>{const r=Math.max(p.r,step*.95);return p.x+r>=o.tx*SIZE-step&&p.x-r<=(o.tx+1)*SIZE+step&&p.z+r>=o.tz*SIZE-step&&p.z-r<=(o.tz+1)*SIZE+step}))continue;
   const before=a.sourcePixels||new Uint8Array(data),q=stampInferred108(data,size,step,o.tx,o.tz,points);
   if(q.changed){a.sourcePixels=before;texture.needsUpdate=true;stamps+=q.stamps}
  }stats.inferredContactTrees=points.length;return stamps;
 }
 function retireNear(){if(previousNear){disposeGroup(previousNear);previousNear=null}}
 function clearNear(keep=false){
  stats.shoulders1011=stats.drainage1011=0;
  if(keep&&near&&near.visible&&near.children.length){retireNear();previousNear=near;near=null}
  else if(!keep)retireNear();
  stats.facadeProjections112=0;stats.roadFacing112=0;restoreInferredContacts();if(near){disposeGroup(near);near=null;lastNear=null}nearPending=[];stats.pendingDetails=0;stats.nearVertices=0;stats.nearBuildings=0;stats.inferredHouses=0;stats.kteknikTrees109=0;stats.streetProfileTrees109=0;stats.streetProfileVerges109=0;stats.kt1010Plants=stats.kt1010Leaves=stats.kt1010SoilPatches=stats.kt1010Vertices=stats.kt1010Cap=stats.kt1010BroadLeafClumps=stats.kt1010Hedges=0;stats.auditClusters110=stats.auditShrubs110=stats.auditLeafPatches110=stats.auditLowProps110=stats.auditVertices110=stats.understory110=stats.vergeBands110=stats.utilityPairs110=stats.stallAccents110=stats.ambienceVertices110=stats.streetGardenPockets111=stats.frontageAprons111=stats.streetLifeVertices111=0;stats.facadeDoors110=stats.facadeShutters110=stats.facadeBands110=stats.sourceSigns111=0}
 function clearTiles(){stream?.clear();clearNear();for(const o of installed.values()){disposeGroup(o.group);stats.disposedTiles++}installed.clear();pending=[];stats.pendingTiles=0;stats.activeTiles=0;stats.terrainVertices=stats.roadVertices=stats.environmentVertices=stats.contactTiles=stats.contactPixels=stats.contactBuildings=stats.contactTrees=stats.mlActiveBuildings=0;stats.illustrativeActiveBuildings=0;stats.patternedRoofs1010=0;stats.sourceTaggedRoofs1010=0;stats.sourceTaggedWalls1010=0;stats.sourceActiveBuildings111=0;stats.sourceTaggedUses111=0;stats.sourceNamedBuildings111=0;stats.sourceTaggedAmenities111=0;stamp=''}
 function baseMesh(group,pos,colors,kinds,name){
  if(!pos.length)return 0;
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  if(legacy){const data=new Uint8Array(pos.length/3*4);for(let i=0,j=0;i<colors.length;i+=3,j+=4){data[j]=colors[i];data[j+1]=colors[i+1];data[j+2]=colors[i+2];data[j+3]=kinds[i/3]};g.setAttribute('pigment',new T.Uint8BufferAttribute(data,4,true))}
  else{const c=[];for(let i=0;i<colors.length;i+=3){const a=new T.Color((colors[i]<<16)|(colors[i+1]<<8)|colors[i+2]);c.push(a.r,a.g,a.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()}
  const surface=group.userData?.fusionSurface,mesh=new T.Mesh(g,surface?.material||groundMat);mesh.name=name;if(surface)guardSurfaceMesh(mesh);group.add(mesh);return pos.length/3;
 }
 function batch(){
  const P=[],C=[],K=[];
  const vertex=(p,col,kind)=>{P.push(p[0],p[1],p[2]);const ink=typeof col==='function'?col(p):col;C.push(ink>>16&255,ink>>8&255,ink&255);K.push(kind)};
  return {P,C,K,poly(poly,col,kind){
   if(poly.length<3)return;
   for(let i=1;i<poly.length-1;i++){const a=poly[0],b=poly[i],c=poly[i+1];const cross=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]);if(Math.abs(cross)<EPS)continue;
    if(cross>0){vertex(a,col,kind);vertex(c,col,kind);vertex(b,col,kind)}else{vertex(a,col,kind);vertex(b,col,kind);vertex(c,col,kind)}
   }
  }};
 }
 function terrain(group,rects,low){
  const v=batch(),step=low?16:8,points=new Map(),pt=(x,z)=>{const k=x+':'+z;if(!points.has(k))points.set(k,[x,H(x,z)-(mask?.03:.035),z]);return points.get(k)};
  for(const r of rects)for(let x=r.x0;x<r.x1-EPS;x+=step)for(let z=r.z0;z<r.z1-EPS;z+=step){
   const X=Math.min(r.x1,x+step),Z=Math.min(r.z1,z+step),cx=(x+X)*.5,cz=(z+Z)*.5;
   if(Math.hypot(clamp(0,x,X),clamp(0,z,Z))>RADIUS)continue;
   const style=terrainStyle(env?.colorAt(cx,cz)),kind=group.userData?.fusionSurface?(style[1]===0?17:style[1]===4?19:style[1]):style[1];
   const shape=clipCircle([pt(x,z),pt(X,z),pt(X,Z),pt(x,Z)]);
   if(shape.every(p=>Number.isFinite(p[1])))v.poly(shape,p=>district?districtGround1013(terrainColor(style,p[0],p[2]),coreDistance(p[0],p[2])):terrainColor(style,p[0],p[2]),kind);
  }
  return baseMesh(group,v.P,v.C,v.K,'fusion108-terrain')
 }
 function roads(group,rects,r,tx,tz,low){
  const v=batch(),litter=batch(),surface=roadSurface(fusion.network,rects,r,tx,tz,low,district);let leafN=0;
 // A bounded leaf decal batch follows the same authored road triangles and
 // elevation. No obstacle/collision geometry, no random state, no photo texture.
  for(const q of surface.pieces){const p=q.p.map(a=>[a[0],H(a[0],a[2])+.13,a[2]]);
   const profile=(everywhere||district)&&typeof root.streetProfile109Polygon==='function'?root.streetProfile109Polygon(q.e,q.p):null;
   let paint=!q.paint.sourceSurfaceLocked&&profile&&typeof root.streetProfile109Paint==='function'?root.streetProfile109Paint(profile,q.paint):q.paint;
   if(district)paint=districtPaint1013(q.e,paint);
   const kind=group.userData?.fusionSurface?(paint.enhancedKind??(paint.kind===4?19:paint.kind===0?17:18)):paint.kind;
   if(!p.every(a=>Number.isFinite(a[1])))continue;
   v.poly(p,paint.color,kind);
   if(everywhere&&q.paint.localDirt){
    for(let k=1;k<p.length-1&&leafN<(low?140:220);k++){
     const a=p[0],b=p[k],c=p[k+1],area=Math.abs((b[0]-a[0])*(c[2]-a[2])-(c[0]-a[0])*(b[2]-a[2]))*.5;if(area<.025)continue;
     const seed=(Math.round(a[0]*113)^Math.round(a[2]*317)^Math.round(b[0]*41)^Math.round(c[2]*73))|0,n=Math.min(low?25:40,Math.floor(area*(low?1.7:2.6)));
     for(let j=0;j<n&&leafN<(low?140:220);j++){
      let u=.04+localLeafRand109(j,seed)*.91,w=.04+localLeafRand109(j,seed+1)*.91;if(u+w>.96){u=.96-u;w=.96-w}if(u<.015||w<.015||u+w>.965)continue;
      const center=a.map((v,i)=>v+(b[i]-v)*u+(c[i]-v)*w),yaw=localLeafRand109(j,seed+2)*Math.PI*2,L=.045+localLeafRand109(j,seed+3)*.08,W=L*.32;
      const dir=[Math.cos(yaw),Math.sin(yaw)],side=[-dir[1],dir[0]],cross=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0]);
      const point=(d,t)=>{const X=center[0]+dir[0]*d+side[0]*t,Z=center[2]+dir[1]*d+side[1]*t,uu=((X-a[0])*(c[2]-a[2])-(Z-a[2])*(c[0]-a[0]))/cross,ww=((b[0]-a[0])*(Z-a[2])-(b[2]-a[2])*(X-a[0]))/cross;if(Math.min(uu,ww,1-uu-ww)<.005)return null;return [X,a[1]+(b[1]-a[1])*uu+(c[1]-a[1])*ww+.025,Z]};
      const leaf=[point(-L,0),point(0,W),point(L,0),point(0,-W)];if(leaf.some(v=>!v))continue;
      const ink=[0xc79751,0xaa824c,0x79583a,0xd4b17b,0x99915a,0xb18a5f][Math.floor(localLeafRand109(j,seed+4)*6)%6];litter.poly(leaf,ink,0);leafN++;
     }
    }
   }
  }
  if(leafN){group.userData.kteknikLeaves109=leafN;baseMesh(group,litter.P,litter.C,litter.K,'fusion108-kteknik-litter');const mesh=group.getObjectByName('fusion108-kteknik-litter');if(mesh)mesh.visible=fusion.inferred!==false}
  return baseMesh(group,v.P,v.C,v.K,'fusion108-road');
 }
 // Source and optional decor already emit vertex-coloured nonindexed meshes.
 // Reclip any triangles touching core, preserving vertex colour interpolation,
 // then convert to original atlas-compatible pigments if available.
 function adaptGroup(g,nearStyle=false){
  let count=0;
  for(const child of g.children.slice()){
   const geo=child.geometry,p=geo?.getAttribute('position'),c=geo?.getAttribute('color'),surfaceKind=geo?.getAttribute('surfaceKind1010');
   if(!p||!c||geo.index)continue;const explicit=surfaceKind?.count===p.count;
   let affected=false;for(let i=0;mask&&i<p.count&&!affected;i++)if(inCore(p.getX(i),p.getZ(i)))affected=true;
   // Crossing thin triangles may have no interior vertex. Tile/near groups near
   // core therefore also test bounds before converting each triangle.
   geo.computeBoundingBox();const b=geo.boundingBox;
   if(mask&&b&&overlaps({x0:b.min.x,z0:b.min.z,x1:b.max.x,z1:b.max.z},CORE))affected=true;
   const circleEdge=!!b&&Math.hypot(Math.max(Math.abs(b.min.x),Math.abs(b.max.x)),Math.max(Math.abs(b.min.z),Math.abs(b.max.z)))>RADIUS-1.6;if(circleEdge)affected=true;
   let out=geo;
   if(affected){const pp=[],cc=[],kk=[];
    for(let i=0;i+2<p.count;i+=3){const poly=[];
     for(let j=i;j<i+3;j++)poly.push([p.getX(j),p.getY(j),p.getZ(j),c.getX(j),c.getY(j),c.getZ(j),explicit?surfaceKind.getX(j):-1]);
     for(const base of (mask?outerPolys(poly):[poly])){const clipped=circleEdge?clipCircle(base):base;for(let j=1;j<clipped.length-1;j++)for(const v of [clipped[0],clipped[j],clipped[j+1]]){pp.push(v[0],v[1],v[2]);cc.push(v[3],v[4],v[5]);if(explicit)kk.push(Math.round(v[6]))}}
    }
    if(!pp.length){g.remove(child);geo.dispose();continue}
    out=new T.BufferGeometry();out.setAttribute('position',new T.Float32BufferAttribute(pp,3));out.setAttribute('color',new T.Float32BufferAttribute(cc,3));if(explicit)out.setAttribute('surfaceKind1010',new T.Float32BufferAttribute(kk,1));out.computeVertexNormals();child.geometry=out;geo.dispose();
   }
   const pp=out.getAttribute('position'),cc=out.getAttribute('color'),nn=out.getAttribute('normal'),sk=out.getAttribute('surfaceKind1010');count+=pp.count;
   if(legacy){
    const bytes=new Uint8Array(pp.count*4);
    for(let i=0;i<pp.count;i++){
     const r=district?byte1013(cc.getX(i)):srgb(cc.getX(i)),g=district?byte1013(cc.getY(i)):srgb(cc.getY(i)),b=district?byte1013(cc.getZ(i)):srgb(cc.getZ(i));
     const k=sk?.count===pp.count?Math.round(sk.getX(i)):-1;const type=Number.isInteger(k)&&k>=0&&k<=19?k:legacyEnvironmentKind(r,g,b,nn?.getY(i),nearStyle);
     bytes[i*4]=r;bytes[i*4+1]=g;bytes[i*4+2]=b;bytes[i*4+3]=type;
    }
    out.setAttribute('pigment',new T.Uint8BufferAttribute(bytes,4,true));child.material=legacy;
    // Pigment is the complete render input after conversion. Normals and
    // linear light colors were only needed by the conversion pass.
    if(!nearStyle&&typeof out.deleteAttribute==='function'){
     out.deleteAttribute('color');out.deleteAttribute('normal');out.deleteAttribute('surfaceKind1010')
    }
   }
  }return count;
 }
 // Native compiler preflight on the existing live WebGL context. No new
 // context/framebuffer or per-frame probe; delete the temporary shader.
 function probeSurface(renderer){
  if(surfaceProbeDone)return;surfaceProbeDone=true;
  try{
   const gl=renderer?.getContext?.();if(!gl||!originalSurfaceShader)return;
   const webgl2=!!renderer.capabilities?.isWebGL2;
   let source=originalSurfaceShader,prefix='precision highp float; precision highp int; uniform vec3 cameraPosition;\n';
   if(webgl2){source=source.replace(/\bvarying\b/g,'in').replace(/\btexture2D\b/g,'texture').replace(/\bgl_FragColor\b/g,'fusionProbeColor');prefix='#version 300 es\n'+prefix+'out vec4 fusionProbeColor;\n'}
   const shader=gl.createShader(gl.FRAGMENT_SHADER);if(!shader)throw Error('cannot create WebGL fragment probe');
   try{gl.shaderSource(shader,prefix+source);gl.compileShader(shader);if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader)||'WebGL fragment compile failed')}finally{gl.deleteShader(shader)}
  }catch(error){surfaceFailed=true;stats.pendingTiles=Math.max(1,stats.pendingTiles);surfaceFailureReason=String(error?.message||error).slice(0,500)}
 }
 function guardSurfaceMesh(mesh){
  let guard=null;
  mesh.onBeforeRender=renderer=>{
   if(surfaceFailed)return;
   probeSurface(renderer);if(surfaceFailed)return;
   const debug=renderer?.debug;if(!debug)return;
   const previous=debug.onShaderError,previousCheck=debug.checkShaderErrors;
   const wrapped=(gl,program,vertex,fragment)=>{
    surfaceFailed=true;stats.pendingTiles=Math.max(1,stats.pendingTiles);
    try{surfaceFailureReason=[gl.getShaderInfoLog(vertex),gl.getShaderInfoLog(fragment),gl.getProgramInfoLog(program)].filter(Boolean).join(' ').slice(0,500)||'WebGL surface shader failed'}catch{surfaceFailureReason='WebGL surface shader failed'}
    if(debug.onShaderError===wrapped)debug.onShaderError=previous;
    debug.checkShaderErrors=previousCheck;
    if(typeof previous==='function')previous(gl,program,vertex,fragment);
   };
   guard={debug,previous,previousCheck,wrapped};debug.checkShaderErrors=true;debug.onShaderError=wrapped;
  };
  mesh.onAfterRender=()=>{if(!guard)return;const {debug,previous,previousCheck,wrapped}=guard;if(debug.onShaderError===wrapped)debug.onShaderError=previous;debug.checkShaderErrors=previousCheck;guard=null};
 }
 function fallbackSurfaceGroup(g){
  const a=g.userData?.fusionSurface;if(!a)return;
  for(const mesh of g.children)if(mesh.material===a.material){
   const pigment=mesh.geometry?.getAttribute('pigment');if(pigment){for(let i=3;i<pigment.array.length;i+=4){const k=pigment.array[i];if(k===17)pigment.array[i]=0;else if(k===18)pigment.array[i]=1;else if(k===19)pigment.array[i]=4}pigment.needsUpdate=true}
   mesh.material=groundMat;mesh.onBeforeRender=()=>{};mesh.onAfterRender=()=>{};
  }
  a.material.dispose();a.texture.dispose();g.userData.fusionSurface=null;
 }
 function fallbackSurfaces(){
  if(!surfaceFailed||stats.surfaceFallback)return;
  for(const o of installed.values())fallbackSurfaceGroup(o.group);
  stats.surfaceFallback=true;stats.surfaceFallbackReason=surfaceFailureReason||'enhanced surface unavailable';stats.mode='legacy-pigment-fallback';stats.contactTiles=stats.contactPixels=stats.contactBuildings=stats.contactTrees=stats.inferredContactTrees=0;
 }
 function useEnhancedSurface(low){
  // The original shared terrain shader stays the Eco default; contact
  // textures/clone material switches are reserved for higher quality. An
  // explicit diagnostic override supports matched same-tier A/B testing.
  if(surfaceFailed||!originalSurfaceShader||typeof legacy?.clone!=='function'||typeof T.DataTexture!=='function')return false;
  if(fusion.surfaceStyle108==='legacy')return false;
  return fusion.surfaceStyle108==='enhanced'||!low;
 }
 function installSurface(group,tx,tz,low){
  if(!useEnhancedSurface(low))return;
  const map=contactMap108(env,tx,tz,low?4:AO_STEP),texture=new T.DataTexture(map.pixels,map.width,map.height,T.RGBAFormat,T.UnsignedByteType);
  texture.minFilter=T.LinearFilter;texture.magFilter=T.LinearFilter;texture.generateMipmaps=false;
  texture.wrapS=texture.wrapT=T.ClampToEdgeWrapping;texture.needsUpdate=true;
  const material=legacy.clone();material.name='fusion108-contact-surface';material.fragmentShader=originalSurfaceShader;
  // Uniform objects (not merely values) stay shared with the original dynamic
  // clock/weather/sun pipeline. Only tile-local texture/origin are new.
  material.uniforms={...legacy.uniforms,fusionAOMap:{value:texture},fusionTileOrigin:{value:new T.Vector2(tx*SIZE,tz*SIZE)},fusionAOStep:{value:low?4:AO_STEP},fusionAOSize:{value:map.width}};
  material.needsUpdate=true;group.userData=group.userData||{};group.userData.fusionSurface={material,texture,step:low?4:AO_STEP,size:map.width,sourcePixels:null,buildings:map.buildings,trees:map.trees,shadedPixels:map.shadedPixels};
 }
 function install(tx,tz,low){
  const id=key(tx,tz);if(installed.has(id))return;
  const r={x0:tx*SIZE,z0:tz*SIZE,x1:(tx+1)*SIZE,z1:(tz+1)*SIZE},rects=everywhere?[r]:outsideRects(r);
  if(!rects.length||Math.hypot(clamp(0,r.x0,r.x1),clamp(0,r.z0,r.z1))>RADIUS)return;
  const group=new T.Group();group.name='fusion108:'+id;installSurface(group,tx,tz,low);
  const terr=terrain(group,rects,low),road=roads(group,rects,r,tx,tz,low);
  const cuts=district?group.children.map(m=>cutBatch1013(T,m)).filter(Boolean):[];
  outer.add(group);installed.set(id,{group,tx,tz,terr,road,cuts,objectsN:0,mlObjects:0,objectsReady:!env});stats.createdTiles++;
 }
 let infraSource1011=null,infraMaterial1011=null;
 function appendInfraTile1011(g,tx,tz){
  if(typeof root.createInfra1011!=='function')return {count:0,vertices:0};
  const infra=infraSource1011||(infraSource1011=root.createInfra1011());if(!infra)return {count:0,vertices:0};
  const positions=[],colors=[],kinds=[];let count=0;
  const tri=(a,b,c,col,kind=0)=>{positions.push(...a,...b,...c);for(let i=0;i<3;i++){colors.push(col.r,col.g,col.b);kinds.push(kind)}};
  const quad=(a,b,c,d,col,kind=0)=>{tri(a,b,c,col,kind);tri(a,c,d,col,kind)};
  const fixtureClear=(x,z,r)=>roadClear(x,z,r)&&!fusion.sourceBuildingCollision(x,z,r)&&!(fusion.retainedLandmarkConflict?.({type:'infill',x,z,radius:r}));
  for(const p of infra.tileFixtures(tx,tz,fixtureClear,8)){const y=H(p.x,p.z);if(!Number.isFinite(y))continue;const before=positions.length;if(p.kind==='tree'&&env?.appendTreeSymbol)env.appendTreeSymbol(p.x,p.z,y,p.id,tri,quad);else root.appendMappedStreetFixture1011(T,p,y,tri,quad);if(positions.length>before)count++}
  for(const p of infra.tileCalming(tx,tz)){if(root.appendMappedCalming1011(T,p,(x,z)=>fusion.nearestRoad(x,z,4),H,tri,quad)>0)count++}
  for(const q of infra.tileDrains(tx,tz,fixtureClear,128)){if(root.appendMappedDrain1011(T,q,H,tri,quad)>0)count++}
  if(!positions.length)return {count:0,vertices:0};
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('surfaceKind1010',new T.Float32BufferAttribute(kinds,1));geo.computeVertexNormals();
  if(!infraMaterial1011)infraMaterial1011=legacy||new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const mesh=new T.Mesh(geo,infraMaterial1011);mesh.name='fusion108-mapped-infrastructure';g.add(mesh);
  return {count,vertices:positions.length/3};
 }
 function installEnv(tx,tz){
  const o=installed.get(key(tx,tz));if(!o||o.objectsReady)return;
  const objects=new T.Group(),result=env?env.addTile(objects,tx,tz):null;o.mlObjects=Number(result?.mlBuildings)||0;o.illustrativeObjects=Number(result?.illustrativeBuildings)||0;o.patternedRoofs=Number(result?.patternedRoofs)||0;o.sourceTaggedRoofs=Number(result?.sourceTaggedRoofs)||0;o.sourceTaggedWalls=Number(result?.sourceTaggedWalls)||0;o.sourceTaggedUses=Number(result?.sourceTaggedUses)||0;o.sourceNamedBuildings=Number(result?.sourceNamedBuildings)||0;o.sourceTaggedAmenities=Number(result?.sourceTaggedAmenities)||0;o.sourceObjects=Math.max(0,(Number(result?.buildings)||0)-o.mlObjects-o.illustrativeObjects);
  const infra=appendInfraTile1011(objects,tx,tz);o.infraCount1011=infra.count;o.infraVertices1011=infra.vertices;o.objectsN=adaptGroup(objects);
  if(district)for(const m of objects.children){const cut=cutBatch1013(T,m);if(cut)o.cuts.push(cut)}
  if(objects.children.length)o.group.add(objects);o.objectsReady=true;
 }
 function updateNear(x,z,low,signMax=1){
  const inferred=fusion.inferred!==false,parkedRevision=fusion.cosmeticRevision1011?.(x,z)||'',unchanged=lastNear&&lastNear.parkedRevision===parkedRevision&&Math.hypot(x-lastNear.x,z-lastNear.z)<(low?16:12)&&inferred===lastNear.inferred&&low===lastNear.low&&signMax===lastNear.signMax;
  if(!unchanged){
   clearNear(unchanged===false&&inferred&&lastNear.inferred&&Math.hypot(x-lastNear.x,z-lastNear.z)<40);lastNear={x,z,inferred,low,signMax,parkedRevision};near=new T.Group();near.name='fusion108-near-style';near.visible=!previousNear;outer.add(near);
   if(env)for(const o of installed.values())if(Math.hypot(clamp(x,o.tx*SIZE,(o.tx+1)*SIZE)-x,clamp(z,o.tz*SIZE,(o.tz+1)*SIZE)-z)<=50)nearPending.push({tile:o,dist:Math.hypot((o.tx+.5)*SIZE-x,(o.tz+.5)*SIZE-z)});
   // Start close to the camera, independent of tile insertion order.
   nearPending.sort((a,b)=>a.dist-b.dist);
   const perTile=Math.floor((low?(signMax===1?15000:24600):40500)/Math.max(1,nearPending.length));
   for(const task of nearPending)task.budget=Math.min(15000,perTile);
   if(inferred&&infill&&(everywhere||coreDistance(x,z)>0))nearPending.push({infill:true});
  }
  // Build at most one near batch per frame; inferred/door styling is optional.
  if(nearPending.length){const task=nearPending.shift(),g=new T.Group();
   if(task.tile){const o=task.tile,d=env.addNearDetail(g,o.tx,o.tz,lastNear.x,lastNear.z,roadClear,lastNear.inferred?nearestRoad:null,Math.max(0,lastNear.signMax-(stats.sourceSigns111||0)),task.budget);stats.sourceSigns111+=(d.sourceSigns111||0);stats.nearBuildings+=d.buildings||0;stats.facadeDoors110+=(d.doors||0);stats.facadeShutters110+=(d.shutters||0);stats.facadeBands110+=(d.facadeBands||0);stats.facadeProjections112=(stats.facadeProjections112||0)+(d.facadeProjections112||0);stats.roadFacing112=(stats.roadFacing112||0)+(d.roadFacing112||0)}
   else{const q=infill.add(g,lastNear.x,lastNear.z);stats.shoulders1011=q.shoulders1011||0;stats.drainage1011=q.drainage1011||0;stats.inferredHouses=q.houses||0;stats.kteknikTrees109=q.kteknikTrees109||0;stats.streetProfileTrees109=q.streetProfileTrees109||0;stats.streetProfileVerges109=q.streetProfileVerges109||0;for(const k of ['auditClusters110','auditShrubs110','auditLeafPatches110','auditLowProps110','auditVertices110','understory110','vergeBands110','utilityPairs110','stallAccents110','ambienceVertices110','streetGardenPockets111','frontageAprons111','streetLifeVertices111','vidaWalkPanels112','vidaHedges112','vidaPalms112','vidaVertices112'])stats[k]=q[k]||0;if(everywhere&&typeof root.kteknikDetail1010==='function'&&typeof fusion.sourceBuildingCollision==='function'){const kt=root.kteknikDetail1010(T,g,env,H,sceneryClear1011,nearestRoad,(X,Z,r)=>fusion.sourceBuildingCollision(X,Z,r),lastNear.x,lastNear.z,low);stats.kt1010Plants=kt.plants;stats.kt1010Leaves=kt.leaves;stats.kt1010SoilPatches=kt.soilPatches;stats.kt1010Vertices=kt.vertices;stats.kt1010Cap=kt.cap;stats.kt1010BroadLeafClumps=kt.broadLeafClumps||0;stats.kt1010Hedges=kt.hedges||0}}
   stats.nearVertices+=adaptGroup(g,true);if(task.infill)addInferredContacts(g);if(g.children.length)near.add(g);
  }
  stats.pendingDetails=nearPending.length;
  if(!nearPending.length&&near){near.visible=true;retireNear()}
 }
 function lighting(L,x,z){
  if(legacy||!hemi||!sun)return;
  const night=Number.isFinite(L?.night)?clamp(L.night,0,1):0;
  hemi.intensity=1.6-.85*night;sun.intensity=1.8-1.65*night;
  if(Array.isArray(L?.sunDirection)&&L.sunDirection.length===3)sun.position.set(...L.sunDirection.map(v=>v*120));
  if(fusion.standalone===true&&Array.isArray(L?.fog)&&L.fog.length===3){const far=clamp(Number(L.range)||180,70,420);scene.fog=new T.Fog(new T.Color().setRGB(...L.fog),far*.48,far+45)}
 }
 function update(cameraLike,qualityTier=2,L={}){
  fallbackSurfaces();
  const c=cameraLike?.position||cameraLike,x=c?.x,z=c?.z;
  if(!fusion.enabled||!fusion.ready||!fusion.network||!Number.isFinite(x+z)){
   outer.visible=false;if(installed.size)clearTiles();if(!legacy)scene.fog=oldFog;return stats;
  }
  if(L.rearPass){outer.visible=installed.size>0;return stats}
  {
   // Distance to nearest core boundary while camera is inside.
   const deep=inCore(x,z)?Math.min(x-CORE.x0,CORE.x1-x,z-CORE.z0,CORE.z1-z):0,range=clamp(Number(L.range)||180,50,420);
   if(mask&&deep>range+70){outer.visible=false;stats.activeTiles=stats.pendingDetails=stats.pendingTiles=0;if(installed.size)clearTiles();if(!legacy)scene.fog=oldFog;return stats}
  }
  outer.visible=true;lighting(L,x,z);setupEnv();
  const tx=Math.floor(x/SIZE),tz=Math.floor(z/SIZE),low=qualityTier<=1,cap=low?9:16,range=clamp(Number(L.range)||180,50,420),enhanced=useEnhancedSurface(low),style=enhanced?'contact':'legacy',sig=tx+':'+tz+':'+low+':'+Math.ceil(range/64)+':'+style+':'+Math.floor(x/64)+':'+Math.floor(z/64);
  stats.surfaceMode=enhanced?'enhanced-contact':surfaceFailed?'legacy-fallback':fusion.surfaceStyle108==='legacy'?'legacy-override':low?'legacy-eco':'legacy';
  if(sig!==stamp){
   const wants=[];
   for(let i=tx-2;i<=tx+2;i++)for(let j=tz-2;j<=tz+2;j++){
    const r={x0:i*SIZE,z0:j*SIZE,x1:(i+1)*SIZE,z1:(j+1)*SIZE};if(mask&&!outsideRects(r).length)continue;
    if(Math.hypot(clamp(0,r.x0,r.x1),clamp(0,r.z0,r.z1))>RADIUS)continue;
    const d=Math.hypot(clamp(x,r.x0,r.x1)-x,clamp(z,r.z0,r.z1)-z);
    // Keep a 256m preload apron, preserving visibility while crossing tile edge.
    if(d<=range+160)wants.push({i,j,d,center:Math.hypot((i+.5)*SIZE-x,(j+.5)*SIZE-z)})
   }
   wants.sort((a,b)=>a.d-b.d||a.center-b.center||a.i-b.i||a.j-b.j);const pick=wants.slice(0,cap),keys=new Set(pick.map(v=>key(v.i,v.j)));
   const oldParts=stamp.split(':'),oldLow=oldParts[2],oldStyle=oldParts[4];
   // Tile resolution changes already rebuild. A same-tier diagnostic style
   // switch also rebuilds (and disposes old clones) so material + pigment
   // indices never mismatch. Shader-failure conversion happens in place.
   if(stamp&&(oldLow!==String(low)||oldStyle!==style&&!stats.surfaceFallback)){clearTiles()}
   for(const [k,o] of installed)if(!keys.has(k)){disposeGroup(o.group);installed.delete(k);stats.disposedTiles++}
   pending=[];
   for(const p of pick){const o=installed.get(key(p.i,p.j));if(!o)pending.push({...p,type:'ground'});if(env&&(!o||!o.objectsReady))pending.push({...p,type:'objects'})}
   stamp=sig;
   if(lastNear&&Math.hypot(lastNear.x-x,lastNear.z-z)>60)clearNear();
  }
  // Install nearest tile first; one bounded tile build per main render frame.
  // Caller may mark frame dirty while stats.pendingTiles>0 for idle loading.
  if(pending.length){const p=pending.shift();if(p.type==='ground')install(p.i,p.j,low);else installEnv(p.i,p.j)}
  stats.activeTiles=installed.size;stats.pendingTiles=pending.length;stats.infraCount1011=0;stats.infraVertices1011=0;stats.terrainVertices=0;stats.roadVertices=0;stats.environmentVertices=0;stats.contactTiles=0;stats.contactPixels=0;stats.contactBuildings=0;stats.contactTrees=0;stats.mlActiveBuildings=0;stats.illustrativeActiveBuildings=0;stats.patternedRoofs1010=0;stats.sourceTaggedRoofs1010=0;stats.sourceTaggedWalls1010=0;stats.sourceActiveBuildings111=0;stats.sourceTaggedUses111=0;stats.sourceNamedBuildings111=0;stats.sourceTaggedAmenities111=0;
  stats.kteknikLeaves109=0;for(const o of installed.values()){stats.infraCount1011+=(o.infraCount1011||0);stats.infraVertices1011+=(o.infraVertices1011||0);const leaf=o.group.getObjectByName('fusion108-kteknik-litter');if(leaf){leaf.visible=fusion.inferred!==false;if(leaf.visible)stats.kteknikLeaves109+=o.group.userData.kteknikLeaves109||0}stats.mlActiveBuildings+=o.mlObjects||0;stats.illustrativeActiveBuildings+=o.illustrativeObjects||0;stats.patternedRoofs1010+=o.patternedRoofs||0;stats.sourceTaggedRoofs1010+=o.sourceTaggedRoofs||0;stats.sourceTaggedWalls1010+=o.sourceTaggedWalls||0;stats.sourceActiveBuildings111+=o.sourceObjects||0;stats.sourceTaggedUses111+=o.sourceTaggedUses||0;stats.sourceNamedBuildings111+=o.sourceNamedBuildings||0;stats.sourceTaggedAmenities111+=o.sourceTaggedAmenities||0;stats.terrainVertices+=o.terr;stats.roadVertices+=o.road;stats.environmentVertices+=o.objectsN;const a=o.group.userData?.fusionSurface;if(a){stats.contactTiles++;stats.contactPixels+=a.shadedPixels;stats.contactBuildings+=a.buildings;stats.contactTrees+=a.trees}}
  // Don't submit preloaded tiles completely past the opaque fog.
  // Keep data and collision resident, including the rear camera.
  const clipRange=district?range+Math.max(0,c.y-H(x,z))*.56:range;
  for(const o of installed.values()){
   const d=Math.hypot(clamp(x,o.tx*SIZE,(o.tx+1)*SIZE)-x,clamp(z,o.tz*SIZE,(o.tz+1)*SIZE)-z);
   o.group.visible=d<=Math.max(range,Math.min(225,range*1.75))+50;
   if(o.group.visible&&district)for(const cut of o.cuts)cut(x,z,clipRange);

  }
  if(pending.length&&pending[0].d<51)return stats;
  if(stream){stream.update(c,low,range,stats);return stats}
  updateNear(Number.isFinite(L.player?.x)?L.player.x:x,Number.isFinite(L.player?.z)?L.player.z:z,low,qualityTier<=0?1:2);
  return stats;
 }
 function invalidateEnvironment(){clearTiles();outer.visible=false;if(env)env.dispose();if(infill)infill.dispose();env=infill=null;dataRef=conflictRef=conflictVersion=null;stamp=''}
 function dispose(){invalidateEnvironment();scene.remove(outer);if(!legacy){scene.fog=oldFog;groundMat.dispose();infraMaterial1011?.dispose()}infraMaterial1011=null;infraSource1011=null}
 return {update,dispose,stats,invalidateEnvironment};
}
const api={createFusionRenderer108,clipRect108Fusion:clipRect,outsideRects108:outsideRects,outerPolys108:outerPolys,sourceOutside108:sourceOutside,parsedOutside108:parsedOutside,clipCircle108Fusion:clipCircle,terrainStyle108Fusion:terrainStyle,terrainColor108Fusion:terrainColor,legacyEnvironmentKind108:legacyEnvironmentKind,roadSurface108:roadSurface,kteknikDirt109,kteknikSoilWeight109,roadArea108:areaRoad,subtractRoad108:subtractRoad,roadEndpoint108:endpointDisc,fusionSurfaceShader108:fusionSurfaceShader,contactMap108,inferredContacts108,stampInferred108};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
Object.assign(root,api);
})(typeof globalThis!=='undefined'?globalThis:this);
