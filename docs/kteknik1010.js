'use strict';
/* K Teknik only: dated Jan 2019 Street View + user's dirt/tree confirmation.
 * Existing retained V10.7 green house, timber piles and original trees remain
 * independently guarded by source clearance (fusion108-entry.js).
 * This layer is illustrative ground/understory only: no new opaque buildings,
 * walls, solid logs or tree trunks; no new colliders or claimed tree positions. */
(function(root){
const WAY='573343298',R=60,LIMIT_LOW=2500,LIMIT_NORMAL=4800;
const hash=(i,j,s)=>{let h=Math.imul(i|0,73856093)^Math.imul(j|0,19349663)^Math.imul(s|0,83492791);h=Math.imul(h^(h>>>16),0x45d9f3b);return ((h^(h>>>16))>>>0)/4294967295};
function kteknikDetail1010(T,group,env,height,roadClear,nearestRoad,sourceBuildingCollision,x,z,low){
 const stats={vertices:0,plants:0,leaves:0,soilPatches:0,cap:low?LIMIT_LOW:LIMIT_NORMAL};
 if(![x,z].every(Number.isFinite)||Math.hypot(x,z)>R+38||!env?.tiles||typeof height!=='function'||typeof roadClear!=='function'||typeof nearestRoad!=='function'||typeof sourceBuildingCollision!=='function')return stats;
 const P=[],C=[],placed=[];
 const c=(hex,k=1)=>new T.Color(hex).multiplyScalar(k);
 const tri=(a,b,d,col)=>{if(P.length/3+3>stats.cap)return false;if(![...a,...b,...d].every(Number.isFinite))return false;P.push(...a,...b,...d);for(let i=0;i<3;i++)C.push(col.r,col.g,col.b);return true};
 const quad=(a,b,d,e,col)=>{if(P.length/3+6>stats.cap)return false;return tri(a,b,d,col)&&tri(a,d,e,col)};
 const trees=[];
 for(let tx=-1;tx<=0;tx++)for(let tz=-1;tz<=0;tz++)for(const t of env.tiles.get(tx+':'+tz)?.trees||[])trees.push(t);
 // The existing inferred near batch is already present in this group.
 // Collect a conservative occupancy grid for tall pieces (canopies/houses).
 const occ=new Map(),step=2,okey=(a,b)=>Math.floor(a/step)+':'+Math.floor(b/step);
 for(const child of group.children||[]){
  const p=child.geometry?.getAttribute?.('position');if(!p)continue;
  for(let i=0;i<p.count;i+=3){const X=p.getX(i),Z=p.getZ(i);if(!Number.isFinite(X+Z)||Math.hypot(X,Z)>R+5)continue;const k=okey(X,Z);if(occ.has(k))continue;
   const H=height(X,Z);if(Number.isFinite(H)&&p.getY(i)>H+.8)occ.set(k,true);
  }
 }
 const occupied=(X,Z,r)=>{for(let i=Math.floor((X-r)/step);i<=Math.floor((X+r)/step);i++)for(let j=Math.floor((Z-r)/step);j<=Math.floor((Z+r)/step);j++)if(occ.has(i+':'+j))return true;return false};
 const safe=(X,Z,r,maxD)=>{
  if(Math.hypot(X,Z)+r>R||Math.hypot(X-x,Z-z)>38||!roadClear(X,Z,r+.2)||sourceBuildingCollision(X,Z,r+.2))return null;
  if(env.colorAt(X,Z)===0x6c9ca9||trees.some(t=>Math.hypot(t.x-X,t.z-Z)<r+.6))return null;
  const q=nearestRoad(X,Z);if(String(q?.e?.way)!==WAY||q.e.kind!=='living_street'||q.e.flags&12||!Number.isFinite(q.d)||q.d<Math.max(2.5,q.e.width*.5+r+.2)||q.d>maxD)return null;
  if(occupied(X,Z,r)||placed.some(p=>Math.hypot(p.x-X,p.z-Z)<p.r+r))return null;
  const h=height(X,Z),hs=[height(X-r,Z),height(X+r,Z),height(X,Z-r),height(X,Z+r)];
  if(![h,...hs].every(Number.isFinite)||hs.some(v=>Math.abs(v-h)>.35))return null;
  return {h,road:q};
 };
 const candidates=[];
 for(let i=-23;i<=23;i++)for(let j=-23;j<=23;j++){
  const X=2.7*(i+.5+(hash(i,j,11)-.5)*.5),Z=2.7*(j+.5+(hash(i,j,12)-.5)*.5);
  if(Math.hypot(X,Z)<=R&&Math.hypot(X-x,Z-z)<=38)candidates.push({X,Z,i,j,seed:hash(i,j,13)});
 }
 candidates.sort((a,b)=>Math.hypot(a.X-x,a.Z-z)-Math.hypot(b.X-x,b.Z-z)||a.i-b.i||a.j-b.j);
 // Lush understory in small staggered clumps. Broad leaf silhouettes are
 // inspired by what is visible, not claims of species or exact placements.
 for(const q of candidates){
  if(stats.plants>=(low?22:36)||P.length/3+66>stats.cap*.72)break;
  if(q.seed<.24)continue;
  const {X,Z,i,j,seed}=q,r=.44+seed*.20,s=safe(X,Z,r,11);if(!s)continue;
  const h=s.h,base=[0x60813c,0x668c45,0x4f7836,0x7b974c][Math.min(3,Math.floor(seed*4))];
  const n=low?6:8
  for(let k=0;k<n;k++){
   const a=k*Math.PI*2/n+seed*2,u=Math.cos(a),v=Math.sin(a),wx=-v,wz=u,l=.37+hash(i,j,31+k)*.23,w=.05+hash(i,j,55+k)*.05,H=.21+hash(i,j,81+k)*.38;
   const start=[X,h-.07,Z],mid=[X+u*l*.48,h+H,Z+v*l*.48],left=[mid[0]+wx*w,mid[1]-.035,mid[2]+wz*w],right=[mid[0]-wx*w,mid[1]-.035,mid[2]-wz*w],tip=[X+u*l,h+H*.56,Z+v*l];
   tri(start,left,mid,c(base,.76));tri(start,mid,right,c(base,.89));tri(mid,left,tip,c(base,1.10));tri(mid,tip,right,c(base,.96));
  }
  placed.push({x:X,z:Z,r});stats.plants++;
 }
 // Ground-hugging mottled dirt/leaf patches on the lane's own verge, not
 // the road mesh; check height at all corners to avoid floating over slopes.
 for(const q of candidates){
  if(stats.soilPatches>=(low?10:18)||P.length/3+60>stats.cap-72)break;
  const {X,Z,i,j,seed}=q,r=.45,s=safe(X,Z,r,5.8);if(!s||seed>.64)continue;
  const angle=Math.atan2(s.road.e.dz,s.road.e.dx),u=Math.cos(angle),v=Math.sin(angle),corners=[[-.40,-.10],[-.20,-.25],[.17,-.22],[.42,-.08],[.31,.16],[.04,.25],[-.32,.21]];
  const pts=corners.map(([a,b])=>{const A=X+u*a-v*b,B=Z+v*a+u*b;return [A,height(A,B)+.045,B]});
  if(!pts.every(p=>Number.isFinite(p[1]))||Math.max(...pts.map(p=>Math.abs(p[1]-s.h)))>.18)continue;
  const ink=c(seed<.34?0x806346:0x9b805a,.9+seed*.12),center=[X,s.h+.045,Z];
  for(let k=0;k<pts.length;k++)tri(center,pts[k],pts[(k+1)%pts.length],ink);stats.soilPatches++;
  for(let k=0;k<(low?4:7);k++){
   const offA=(hash(i,j,70+k)-.5)*.56,offB=(hash(i,j,90+k)-.5)*.30,A=X+u*offA-v*offB,B=Z+v*offA+u*offB;
   const a=hash(i,j,110+k)*Math.PI*2,U=Math.cos(a),V=Math.sin(a),L=.055+hash(i,j,130+k)*.035,W=L*.33,Y=height(A,B)+.068;
   if(!Number.isFinite(Y))continue;
   const leaf=c([0xc09856,0xa77b43,0x72543a,0xb1a36a][k%4],.85+seed*.16);
   if(quad([A-U*L,Y,B-V*L],[A-V*W,Y+.004,B+U*W],[A+U*L,Y,B+V*L],[A+V*W,Y+.004,B-U*W],leaf))stats.leaves++;
  }
 }
 stats.vertices=P.length/3;if(!stats.vertices)return stats;
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(P,3));geometry.setAttribute('color',new T.Float32BufferAttribute(C,3));geometry.computeVertexNormals();
 // Parent renderer owns material and geometry disposal; temporary material
 // is disposed by adapter hook when legacy shader replaces it.
 const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.97});
 const mesh=new T.Mesh(geometry,material);mesh.name='kt1010-verge-understory';mesh.userData.ktTemporaryMaterial1010=material;group.add(mesh);
 return stats;
}
root.kteknikDetail1010=kteknikDetail1010;
if(typeof module!=='undefined'&&module.exports)module.exports={kteknikDetail1010};
})(typeof globalThis!=='undefined'?globalThis:this);
