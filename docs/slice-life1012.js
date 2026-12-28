'use strict';
/* V10.12 Reimagined pilot: the green house alley, existing residential
 * bend and Gang Jemuran in the source-mode map. Original authored V10.7
 * vegetation/porch visual language informs this optional, estimated layer.
 * This is not a survey or a reconstruction traced from Google imagery.
 * The immutable road graph, terrain, source footprint and shared collision
 * layer remain authoritative. No opaque structures or new colliders here.
 * All positions are in the existing projected source coordinate system. */
(function(root){
const TILE=256, VIEW=46, ECO=2800, MID=4500;
const WAYS=new Set(['573343298','573343613','721088600','573373492','1287547671','1364199356','721088607','573373573']);
const BUILT=new Set([0xb8baa7,0xb4b0a1]);
const PROTECTED_LAND=new Set([0x6c9ca9,0x849b83,0x9eaa91,0xc0b690,0xa4b78d,0xb2ba91,0xa4b38a]);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(i,j,s)=>{let n=Math.imul(i|0,73856093)^Math.imul(j|0,19349663)^Math.imul(s|0,83492791);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967295};
// Named local scene neighborhoods, not a mappainted circle: the Jemuran
// anchor is ~260 m from the retained house, so the pilot follows the actual
// lane between them. Its width is limited to a near-street visual corridor.
const inPilot=(x,z)=>Math.hypot(x,z)<112||Math.hypot(x-111,z-19)<105||Math.hypot(x-205,z-127)<65||Math.hypot(x+54,z-112)<66||Math.hypot(x-77,z+98)<55;
const boxesNear=(q,x,z,r)=>Math.hypot(x-clamp(x,q[0],q[2]),z-clamp(z,q[1],q[3]))<r;
function padurenanSliceLife1012(T,group,env,height,roadClear,nearestRoad,sourceBuildingCollision,x,z,low){
 const stat={vertices:0,cap:low?ECO:MID,clusters:0,canopies:0,leafPatches:0,leaves:0,planters:0,serviceWires:0,groundProps:0,checked:0,checks:[],roadRejected:0,buildingRejected:0,overlapRejected:0,openRejected:0,estimated:true};
 if(![x,z].every(Number.isFinite)||!inPilot(x,z)||!env?.tiles||typeof height!=='function'||typeof roadClear!=='function'||typeof nearestRoad!=='function'||typeof sourceBuildingCollision!=='function')return stat;
 const P=[],C=[],K=[],placed=[],buildings=[],trees=[],occ=new Map(),S=1.25;
 const cell=(a,b)=>Math.floor(a/S)+':'+Math.floor(b/S);
 const color=(hex,s=1)=>new T.Color(hex).multiplyScalar(s);
 const fit=n=>P.length/3+n<=stat.cap;
 const tri=(a,b,c,col,k=0)=>{if(!fit(3)||![...a,...b,...c].every(Number.isFinite))return false;P.push(...a,...b,...c);for(let i=0;i<3;i++){C.push(col.r,col.g,col.b);K.push(k)}return true};
 const quad=(a,b,c,d,col,k=0)=>fit(6)&&tri(a,b,c,col,k)&&tri(a,c,d,col,k);
 // Source footprints and trees provide local context only. Keep existing
 // geometry's buffer in both solo and the legacy-compatible public room.
 for(let i=Math.floor((x-VIEW-20)/TILE);i<=Math.floor((x+VIEW+20)/TILE);i++)for(let j=Math.floor((z-VIEW-20)/TILE);j<=Math.floor((z+VIEW+20)/TILE);j++){
  const q=env.tiles.get(i+':'+j);if(!q)continue;
  for(const b of q.buildings||[])if(b.b&&boxesNear(b.b,x,z,VIEW+24))buildings.push(b.b);
  for(const t of q.trees||[])if(Math.hypot(t.x-x,t.z-z)<VIEW+15)trees.push(t);
 }
 // Existing infill/KT scene batches already present: conservatively reserve
 // each occupied grid cell above ankle level. No duplicate dense plants.
 // Record ground details too, so litter is not painted over porch/planters.
 for(const child of group.children||[]){
  const a=child.geometry?.getAttribute?.('position');if(!a)continue;
  for(let n=0;n<a.count;n++){
   const X=a.getX(n),Z=a.getZ(n);if(!Number.isFinite(X+Z)||Math.hypot(X-x,Z-z)>VIEW+3)continue;
   const k=cell(X,Z);if(occ.get(k)===2)continue;
   const h=height(X,Z);if(Number.isFinite(h)&&a.getY(n)>h+.12)occ.set(k,a.getY(n)>h+.65?2:1);
  }
 }
 function occupied(X,Z,r,level=1){for(let i=Math.floor((X-r)/S);i<=Math.floor((X+r)/S);i++)for(let j=Math.floor((Z-r)/S);j<=Math.floor((Z+r)/S);j++)if((occ.get(i+':'+j)||0)>=level)return true;return false}
 function roadAt(X,Z){const q=nearestRoad(X,Z),e=q?.e;if(!q||!e||!WAYS.has(String(e.way))||e.flags&12||!Number.isFinite(q.d+e.width+e.dx+e.dz)||e.width<=0)return null;return q}
 function safe(q,r,maxD,groundOnly=false){
  const {X,Z}=q;stat.checked++;
  if(Math.hypot(X-x,Z-z)>VIEW-r||!inPilot(X,Z))return null;
  const h=height(X,Z),terrainDisk=[[0,0],...Array.from({length:8},(_,i)=>[Math.cos(i*Math.PI/4)*r,Math.sin(i*Math.PI/4)*r])];
  const land=env.colorAt?.(X,Z),landOK=terrainDisk.every(([a,b])=>!PROTECTED_LAND.has(env.colorAt?.(X+a,Z+b)));
  const road=roadAt(X,Z);if(!road||road.d<road.e.width*.5+r+.64||road.d>maxD){stat.roadRejected++;return null}
  if(!landOK){stat.openRejected++;return null}
  // Real open space is kept open. Only existing developed frontage, or the
  // reviewed local alley's dirt corridor, is eligible. No greenfield scatter.
  const closeBuilt=buildings.some(b=>boxesNear(b,X,Z,13.5));
  const familiar=(String(road.e.way)==='573343298'||String(road.e.way)==='573343613')&&Math.hypot(X,Z)<72&&road.d<8.2;
  if(!(BUILT.has(land)||closeBuilt||familiar)){stat.openRejected++;return null}
  if(!roadClear(X,Z,r+.20)){stat.roadRejected++;return null}
  if(sourceBuildingCollision(X,Z,r+.28)||buildings.some(b=>boxesNear(b,X,Z,r+.10))){stat.buildingRejected++;return null}
  if(trees.some(t=>Math.hypot(t.x-X,t.z-Z)<r+.9)||occupied(X,Z,r,groundOnly?2:1)||placed.some(p=>Math.hypot(p.X-X,p.Z-Z)<p.r+r+.10)){stat.overlapRejected++;return null}
  const hs=terrainDisk.map(([a,b])=>height(X+a,Z+b));
  if(![h,...hs].every(Number.isFinite)||hs.some(v=>Math.abs(v-h)>(groundOnly?.30:.53)))return null;
  return {h,road,closeBuilt};
 }
 const candidates=[];
 for(let i=Math.floor((x-VIEW)/3.15);i<=Math.floor((x+VIEW)/3.15);i++)for(let j=Math.floor((z-VIEW)/3.15);j<=Math.floor((z+VIEW)/3.15);j++){
  const X=3.15*(i+.5+(hash(i,j,8021)-.5)*.72),Z=3.15*(j+.5+(hash(i,j,8022)-.5)*.72);if(!inPilot(X,Z)||Math.hypot(X-x,Z-z)>VIEW)continue;
  candidates.push({X,Z,i,j,seed:hash(i,j,8023),d:Math.hypot(X-x,Z-z)});
 }
 candidates.sort((a,b)=>a.d-b.d||a.i-b.i||a.j-b.j);
 function reserve(q,r,type){placed.push({X:q.X,Z:q.Z,r});stat.checks.push({x:q.X,z:q.Z,r,type})}
 // Sculptural tropical leaves. Long folded silhouette with alternating
 // colored midrib and side facets approximates the V10.7 authored banana/
 // garden language. All stems are flexible foliage, never a solid tree.
 function fan(q,s,tall){const {X,Z,i,j,seed}=q,h=s.h,n=tall?(low?6:8):(low?5:6),r=tall?1.25:.66;
  if(!fit(n*12))return false;
  const greens=[0x456a30,0x719748,0x537a36,0x72913f,0x4e813e],base=greens[(i*i+j*j)%greens.length];
  // One taller silhouette, surrounding shorter curved fronds. Tips bend
  // outward/down rather than a large flat plane. Every leaf fits its disk.
  for(let k=0;k<n;k++){
   const a=k*Math.PI*2/n+seed*2.8+(hash(i,j,8100+k)-.5)*.43,u=Math.cos(a),v=Math.sin(a),nx=-v,nz=u;
   const len=(tall?.88:.35)+hash(i,j,8109+k)*(tall?.24:.22),HH=(tall?1.52:.40)+hash(i,j,8130+k)*(tall?1.14:.55),W=(tall?.24:.08)+hash(i,j,8140+k)*(tall?.12:.09);
   const A=[X,h-.032,Z],M=[X+u*len*.50,h+HH,Z+v*len*.50],L=[M[0]+nx*W,M[1]-.16*W,M[2]+nz*W],R=[M[0]-nx*W,M[1]-.16*W,M[2]-nz*W],Tip=[X+u*len,h+HH*.66,Z+v*len];
   tri(A,L,M,color(base,.70),6);tri(A,M,R,color(base,.84),6);tri(Tip,M,L,color(base,1.04),6);tri(Tip,R,M,color(base,.93),6);
  }
  reserve(q,r,tall?'tropical canopy':'garden foliage');stat.clusters++;if(tall)stat.canopies++;return true;
 }
 // High visual depth at near intersections and along the residential lane,
 // with explicit budgets. No crowd of identical distant meshes. Tall fans
 // first so a street-level view gains a readable above-head silhouette.
 for(const q of candidates){if(stat.canopies>=(low?8:15)||P.length/3>stat.cap*.43)break;if(q.seed<.25)continue;const s=safe(q,1.25,11.5);if(s)fan(q,s,true)}
 for(const q of candidates){if(stat.clusters>=(low?21:34)||P.length/3>stat.cap*.75)break;if(q.seed<.18)continue;const s=safe(q,.66,9.7);if(s)fan(q,s,false)}
 // Low-profile domestic details near existing frontages only. Pots/trays
 // are ankle height and planted with flexible leaves; no invented wall,
 // porch, shed, occupied property, or physical blocker.
 function pot(q,s){if(!fit(72))return;const {X,Z,i,j,seed}=q,h=s.h,r=.28,H=.19+seed*.09;
  const terr=seed<.59?0xa76b4d:0x77796b,top=color(0x74513b,.82),n=6,A=[],B=[];
  for(let k=0;k<n;k++){const a=k*Math.PI*2/n+seed;A.push([X+Math.cos(a)*r*.66,h+.015,Z+Math.sin(a)*r*.66]);B.push([X+Math.cos(a)*r,h+H,Z+Math.sin(a)*r])}
  for(let k=0;k<n;k++){const l=(k+1)%n;quad(A[k],B[k],B[l],A[l],color(terr,.75+.13*(k%3)),11);tri(B[k],B[l],[X,h+H-.013,Z],top,0)}
  for(let k=0;k<3;k++){const a=seed*4+k*2.1,u=Math.cos(a),v=Math.sin(a),w=.065,L=.20+hash(i,j,915+k)*.14,H2=.33+hash(i,j,919+k)*.19,M=[X+u*L*.3,h+H+H2,Z+v*L*.3];tri([X,h+H,Z],[M[0]-v*w,M[1]-.05,M[2]+u*w],M,color(0x5d8b43,.87),6);tri(M,[M[0]+v*w,M[1]-.05,M[2]-u*w],[X+u*L,h+H+H2*.65,Z+v*L],color(0x729449,1),6)}
  reserve(q,.42,'low planted pot');stat.planters++;stat.groundProps++;
 }
 for(const q of candidates){if(stat.planters>=(low?4:7)||P.length/3>stat.cap*.87)break;if(q.seed<.58)continue;const s=safe(q,.42,9.5);if(s&&s.closeBuilt)pot(q,s)}
 // Small ground-hugging litter clusters near vegetation/porch frontage.
 // No road texture or height change. Keep true open fields unchanged.
 for(const q of candidates){if(stat.leafPatches>=(low?12:20)||!fit(low?36:54))break;if(q.seed<.42)continue;const s=safe(q,.42,8.6,true);if(!s)continue;
  let n=0;const {X,Z,i,j,seed}=q;
  for(let k=0;k<(low?6:9);k++){
   const a=hash(i,j,901+k)*6.283,u=Math.cos(a),v=Math.sin(a),cx=X+(hash(i,j,920+k)-.5)*.39,cz=Z+(hash(i,j,950+k)-.5)*.39,L=.035+hash(i,j,990+k)*.035,W=L*.35;
   const pts=[[cx-u*L,cz-v*L],[cx-v*W,cz+u*W],[cx+u*L,cz+v*L],[cx+v*W,cz-u*W]].map(([a,b])=>[a,height(a,b)+.027,b]);
   if(!pts.every(p=>Number.isFinite(p[1]))||quad(...pts,color([0xc0a060,0x816344,0x956539,0xa18749,0x8b7840][k%5],.88+seed*.14),0)===false)continue;n++;
  }
  if(n){reserve(q,.42,'leaf litter');stat.leafPatches++;stat.leaves+=n}
 }
 // V10.11 already has source-checked local service drops and utility spans.
 // Do not add guessed utility topology, unsupported posts or dangling wires.
 // No mapped pair in the pilot = zero additional cable spans by design.
 stat.vertices=P.length/3;if(!stat.vertices)return stat;
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setAttribute('surfaceKind1010',new T.Float32BufferAttribute(K,1));g.computeVertexNormals();
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.96});const mesh=new T.Mesh(g,m);mesh.name='slice-life1012-local-gardens';mesh.userData.ktTemporaryMaterial1010=m;mesh.userData.sliceLife1012={estimated:true,scope:'decorative tropical foliage, pots and leaf litter'};group.add(mesh);return stat;
}
root.padurenanSliceLife1012=padurenanSliceLife1012;
if(typeof module!=='undefined'&&module.exports)module.exports={padurenanSliceLife1012};
})(typeof globalThis!=='undefined'?globalThis:this);
