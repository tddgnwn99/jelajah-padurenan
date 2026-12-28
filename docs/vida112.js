'use strict';
/* Vida (historic landscape appearance only).
 * KartaView photo 1357206309, recorded 2019-03-20, -6.323219,106.985536.
 * Open imagery licence CC BY-SA per https://kartaview.org/landing/open-imagery .
 * Geometry is independently modeled from visible broad landscape cues. No
 * photo texture, exact current feature location, building footprint or gate inferred.
 * Road geometry/width, DSM, topology and colliders remain source authority.
 */
(function(root){
const X0=-350.64162076487133,Z0=-139.86152856002985,R=60,W=new Set(['1387813710','573343610','573343271']);
const hash=(i,j)=>{let n=Math.imul(i|0,73856093)^Math.imul(j|0,19349663);n=Math.imul(n^(n>>>16),0x45d9f3b);return((n^(n>>>16))>>>0)/4294967295};
function vidaLandscape112(o){
 const {x,z,height,nearestRoad,safe,placed,tri,quad,C,enough}=o,stats={vidaWalkPanels112:0,vidaHedges112:0,vidaPalms112:0,vidaVertices112:0},cap=2200;
 if(![x,z].every(Number.isFinite)||Math.hypot(x-X0,z-Z0)>R+50||![height,nearestRoad,safe,tri,quad,C,enough].every(f=>typeof f==='function')||!Array.isArray(placed))return stats;
 const accepted=n=>stats.vidaVertices112+n<=cap&&enough(n);
 const near=(X,Z,r=0)=>Math.hypot(X-X0,Z-Z0)+r<=R&&Math.hypot(X-x,Z-z)<=45;
 const permitted=e=>e&&W.has(String(e.way))&&!(e.flags&12)&&[e.ax,e.az,e.dx,e.dz,e.length,e.width].every(Number.isFinite)&&e.length>1&&e.width>=1.4;
 // Read just the exact connected source chain around the documented photo.
 const edges=new Map();
 for(let i=-7;i<=7;i++)for(let j=-7;j<=7;j++){
  const q=nearestRoad(X0+i*8,Z0+j*8),e=q?.e;
  if(permitted(e))edges.set(String(e.id??(e.way+':'+e.ax+':'+e.az)),e);
 }
 const candidates=[];
 for(const e of edges.values()){
  const u=e.dx/e.length,v=e.dz/e.length,nx=-v,nz=u,L=e.length;
  for(let k=1.0;k<L-.7;k+=2.05){
   const X=e.ax+u*k,Z=e.az+v*k;if(!near(X,Z))continue;
   for(const side of [-1,1])candidates.push({X,Z,u,v,nx:nx*side,nz:nz*side,e,k,side,score:Math.hypot(X-x,Z-z)});
  }
 }
 candidates.sort((a,b)=>a.score-b.score||a.X-b.X||a.Z-b.Z||a.side-b.side);
 const point=(q,d)=>[q.X+q.nx*d,q.Z+q.nz*d];
 const check=(q,d,r,pad=.18)=>{
  const [X,Z]=point(q,d),e=nearestRoad(X,Z)?.e;
  return near(X,Z,r)&&permitted(e)&&safe(X,Z,r,pad)?[X,Z]:null;
 };
 const ring=(q,X,Z,l,w)=>[[-l,-w],[l,-w],[l,w],[-l,w]].map(([a,b])=>[X+q.u*a+q.nx*b,Z+q.v*a+q.nz*b]);
 const toPt=(p,off=0)=>[p[0],height(p[0],p[1])+off,p[1]];
 // Neutral tiled/paved sidewalk impression beside documented landscaped way.
 // Segment clearance is conservative disk, no movement/collider altered.
 for(const q of candidates){
  if(stats.vidaWalkPanels112>=38||!accepted(18))break;
  const offset=q.e.width*.5+1.37,r=.90,p=check(q,offset,r,.16);if(!p)continue;
  const [X,Z]=p,corners=ring(q,X,Z,.79,.40),base=corners.map(a=>height(...a));
  if(!base.every(Number.isFinite)||Math.max(...base)-Math.min(...base)>.40)continue;
  const a=toPt(corners[0],.065),b=toPt(corners[1],.065),c=toPt(corners[2],.065),d=toPt(corners[3],.065);
  const ink=C(hash(Math.round(X*10),Math.round(Z*10))>.45?0xa8a9a2:0x999c96,.96);
  // Non-overlapping planar strip partition: no depth-tie alongside trim.
  const inner0=toPt([corners[0][0]+q.nx*.075,corners[0][1]+q.nz*.075],.065),inner1=toPt([corners[1][0]+q.nx*.075,corners[1][1]+q.nz*.075],.065);
  quad(inner0,inner1,c,d,ink);quad(a,b,inner1,inner0,C(0x777b73));
  const edge0=toPt(corners[0],.105),edge1=toPt(corners[1],.105);
  quad(a,edge0,edge1,b,C(0xb1b3a9));
  stats.vidaVertices112+=18;stats.vidaWalkPanels112++;placed.push({x:X,z:Z,r});
 }
 // Clipped low hedges and lawns are a recognizable landscaped boulevard cue.
 // Generic placement/height, no exact individual plant/fence assertion.
 for(const q of candidates){
  if(stats.vidaHedges112>=17||!accepted(54))break;
  const offset=q.e.width*.5+2.65,r=.83,p=check(q,offset,r,.25);if(!p)continue;
  const [X,Z]=p;if(hash(Math.round(X),Math.round(Z))<.25)continue;
  const base=height(X,Z),a=ring(q,X,Z,.69,.30),b=ring(q,X,Z,.61,.24),c=ring(q,X,Z,.48,.17),hs=a.map(v=>height(...v));
  if(![base,...hs].every(Number.isFinite)||Math.max(...hs)-Math.min(...hs)>.26)continue;
  const A=a.map(v=>toPt(v,.015)),B=b.map(v=>toPt(v,.32)),D=c.map(v=>toPt(v,.48));
  for(let k=0;k<4;k++){const j=(k+1)%4;quad(A[k],B[k],B[j],A[j],C(0x496a35,.84+k*.035));quad(B[k],D[k],D[j],B[j],C(0x688343,.91+k*.025))}
  // top has two triangles; budget exact 54, not 48.
  quad(D[0],D[1],D[2],D[3],C(0x789650));
  stats.vidaVertices112+=54;stats.vidaHedges112++;placed.push({x:X,z:Z,r});
 }
 // Fan-shaped palm silhouettes seen in historical photo. All positions are
 // illustrative, narrow trunks and crown off actual road strips/footprints.
 for(const q of candidates){
  if(stats.vidaPalms112>=4||!accepted(174))break;
  const offset=q.e.width*.5+4.35,r=1.68,p=check(q,offset,r,.35);if(!p)continue;
  const [X,Z]=p,seed=hash(Math.round(X*7),Math.round(Z*7)),y=height(X,Z);if(!Number.isFinite(y)||seed<.45)continue;
  const H=4.5+seed*.85,lean=(seed-.5)*.38,pt=(a,b,c)=>[X+a,y+b,Z+c],top=[X+lean,y+H,Z];
  for(let k=0;k<5;k++){const a=k*Math.PI*2/5,b=(k+1)*Math.PI*2/5;
   quad(pt(Math.cos(a)*.14,-.03,Math.sin(a)*.14),pt(lean+Math.cos(a)*.072,H,Math.sin(a)*.072),pt(lean+Math.cos(b)*.072,H,Math.sin(b)*.072),pt(Math.cos(b)*.14,-.03,Math.sin(b)*.14),C(0x887a60,.83+k*.04))}
  // 12 fronds, central folded ridge, small tapered fans. Each 12 vertices.
  for(let k=0;k<12;k++){
   const a=k*Math.PI/6+seed,u=Math.cos(a),v=Math.sin(a),nx=-v,nz=u,L=1.10+hash(k,Math.round(X))* .36,w=.17+seed*.07,h=.42+hash(k,Math.round(Z))*.35;
   const M=[top[0]+u*L*.50,top[1]+h,top[2]+v*L*.50],A=[M[0]+nx*w,M[1]-.12,M[2]+nz*w],B=[M[0]-nx*w,M[1]-.12,M[2]-nz*w],T=[top[0]+u*L,top[1]-.25,top[2]+v*L];
   tri(top,A,M,C(0x567430));tri(top,M,B,C(0x66853b));tri(T,M,A,C(0x7a9845));tri(T,B,M,C(0x698b3b));
  }
  stats.vidaVertices112+=174;stats.vidaPalms112++;placed.push({x:X,z:Z,r});
 }
 return stats
}
root.vidaLandscape112=vidaLandscape112;
if(typeof module!=='undefined'&&module.exports)module.exports={vidaLandscape112};
})(typeof globalThis!=='undefined'?globalThis:this);
