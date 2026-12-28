'use strict';
/* Exact OSM feature positions, 15-degree source projection. Geometry of
 * installed fixtures is illustrative, not measured. Gates/walls/towers/parking retained as source/audit data only; no new blockers or
 * speculative collision/topology edits. */
(function(root){
const SIZE=256,MAX_PER_TILE=8,NEW_TREE=14522744656;
function createInfra1011(raw=root.INFRA1011_DATA){
 if(!raw||raw.format!=='padurenan-infra-v1'||raw.scale!==10||raw.radius!==5000||!Array.isArray(raw.points)||!Array.isArray(raw.ways))return null;
 const tiles=new Map(),drainTiles=new Map(),points=[],ways=[],byId=new Map();
 for(const r of raw.points){if(!Array.isArray(r)||r.length!==5||!Number.isSafeInteger(r[0])||r[0]<=0||typeof r[1]!=='string'||![r[2],r[3]].every(Number.isSafeInteger)||Math.hypot(r[2],r[3])>50000)continue;
  const p=Object.freeze({id:r[0],kind:r[1],x:r[2]/10,z:r[3]/10,tags:Object.freeze({...r[4]})});points.push(p);byId.set('node:'+p.id,p);
  const k=Math.floor(p.x/SIZE)+':'+Math.floor(p.z/SIZE);if(!tiles.has(k))tiles.set(k,[]);tiles.get(k).push(p);
 }
 for(const r of raw.ways){if(!Array.isArray(r)||r.length!==4||!Number.isSafeInteger(r[0])||r[0]<=0||typeof r[1]!=='string'||!Array.isArray(r[2])||r[2].length<4||r[2].length%2||!r[2].every(Number.isSafeInteger))continue;
  const p=[];let ok=true;for(let i=0;i<r[2].length;i+=2){if(Math.hypot(r[2][i],r[2][i+1])>50000){ok=false;break}p.push(Object.freeze([r[2][i]/10,r[2][i+1]/10]))}if(!ok)continue;
  const w=Object.freeze({id:r[0],kind:r[1],points:Object.freeze(p),tags:Object.freeze({...r[3]})});ways.push(w);byId.set('way:'+w.id,w);
  if(w.kind==='waterway:drain')for(let j=1;j<p.length;j++){const a=p[j-1],b=p[j],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/2);if(!n)continue;for(let i=0;i<n;i++){const lerp=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],A=lerp(i/n),B=lerp((i+1)/n),cx=(A[0]+B[0])*.5,cz=(A[1]+B[1])*.5,key=Math.floor(cx/SIZE)+':'+Math.floor(cz/SIZE);if(!drainTiles.has(key))drainTiles.set(key,[]);drainTiles.get(key).push({id:w.id,a:A,b:B,tags:w.tags})}}
 }
 // Only sparse, small fixtures may be rendered. Actual point location never
 // shifted. Caller is responsible for road/building/other obstacle clearance.
 // No callback => fail closed; towers/gates remain data only.
 function tileFixtures(tx,tz,isClear,max=MAX_PER_TILE){
  if(typeof isClear!=='function'||!Number.isInteger(tx)||!Number.isInteger(tz))return [];
  max=Math.max(0,Math.min(MAX_PER_TILE,Math.floor(max)||0));return (tiles.get(tx+':'+tz)||[]).filter(p=>(p.kind==='lamp'||p.kind==='pole'||p.kind==='bus_stop'||p.kind==='tree'&&p.id===NEW_TREE)&&isClear(p.x,p.z,p.kind==='lamp'?1.8:p.kind==='tree'?2.5:.45)===true).slice(0,max);
 }
 // The new tree ID is verified absent from the old source environment;
 // only that single tree is offered, so existing trees are never duplicated.
 function tileCalming(tx,tz){return (tiles.get(tx+':'+tz)||[]).filter(p=>p.kind==='calming:bump'||p.kind==='calming:rumble_strip').slice(0,16)}
 function tileDrains(tx,tz,isClear,max=128){
  if(typeof isClear!=='function')return [];
  return (drainTiles.get(tx+':'+tz)||[]).filter(q=>[q.a,q.b,[(q.a[0]+q.b[0])*.5,(q.a[1]+q.b[1])*.5]].every(a=>isClear(a[0],a[1],.30)===true)).slice(0,Math.max(0,Math.min(128,Math.floor(max)||0)));
 }
 return {raw,points:Object.freeze(points),ways:Object.freeze(ways),get:(type,id)=>byId.get(type+':'+id)||null,tileFixtures,tileCalming,tileDrains};
}
function appendMappedStreetFixture1011(T,p,y,tri,quad){
 if(!p||!['lamp','pole','bus_stop'].includes(p.kind)||!Number.isFinite(y+p.x+p.z)||typeof tri!=='function'||typeof quad!=='function')return 0;
 const actual=typeof p.tags?.height==='string'&&/^\d+(\.\d+)?(\s*m)?$/.test(p.tags.height.trim())?parseFloat(p.tags.height):NaN;
 const lamp=p.kind==='lamp',bus=p.kind==='bus_stop',h=Number.isFinite(actual)&&actual>=2&&actual<=12?actual:lamp?5.8:bus?2.35:5.3,r=bus?.04:.10,shaft=new T.Color(0x8e9692),arm=new T.Color(0x727a73),lampColor=new T.Color(0xe6dfc1),P=(x,Y,z)=>[p.x+x,y+Y,p.z+z];let count=0;
 const q=(a,b,c,d,C)=>{quad(a,b,c,d,C,0);count+=6};
 for(let i=0;i<6;i++){const a=i*Math.PI/3,b=(i+1)*Math.PI/3;q(P(Math.cos(a)*r,0,Math.sin(a)*r),P(Math.cos(a)*r*.65,h,Math.sin(a)*r*.65),P(Math.cos(b)*r*.65,h,Math.sin(b)*r*.65),P(Math.cos(b)*r,0,Math.sin(b)*r),shaft)}
 if(lamp){
  // Generic arm oriented deterministically, not a measured fixture direction.
  const n=(p.id%4)*Math.PI/2,c=Math.cos(n),s=Math.sin(n),R=(x,Y,z)=>P(x*c-z*s,Y,x*s+z*c);
  q(R(0,h-.40,-.04),R(1.20,h-.12,-.04),R(1.20,h-.05,.04),R(0,h-.33,.04),arm);
  q(R(1.03,h-.13,-.13),R(1.43,h-.13,-.13),R(1.43,h-.13,.13),R(1.03,h-.13,.13),lampColor);
 }else if(bus){
  // Small generic blue/cream public-transport marker, no invented operator,
  // text, timetable, physical shelter, or asserted real sign design.
  const blue=new T.Color(0x376b8a),white=new T.Color(0xf3eee2);
  const panel=(a,b,c,d,col)=>q(P(a,c,0),P(a,d,0),P(b,d,0),P(b,c,0),col);
  panel(-.16,-.105,h-.35,h+.05,blue);panel(.105,.16,h-.35,h+.05,blue);
  panel(-.105,.105,h-.35,h-.25,blue);panel(-.105,.105,h-.06,h+.05,blue);panel(-.105,.105,h-.25,h-.06,white);
 }return count;
}
// Calming marker is a coplanar visual stripe only, no speed/physics change.
// The actual OSM point stays fixed. Orientation and extent use legal existing
// road geometry, not guessed direction; every corner must remain on the same
// way and near-collinear legal edge (allows actual source segment boundaries).
function appendMappedCalming1011(T,p,roadAt,height,tri,quad){
 if(!p||!['calming:bump','calming:rumble_strip'].includes(p.kind)||typeof roadAt!=='function'||typeof height!=='function'||typeof quad!=='function')return 0;
 const h=roadAt(p.x,p.z),e=h?.e;
 if(!e||e.id==null||e.flags&12||!Number.isFinite(e.dx+e.dz+e.width+h.d)||h.d<0||e.width<1.4)return 0;
 const n=Math.hypot(e.dx,e.dz);if(n<.001)return 0;
 const ux=e.dx/n,uz=e.dz/n,nx=-uz,nz=ux,w=Math.min(1.25,e.width/2-h.d-.20);if(w<.30)return 0;
 const cols=p.kind==='calming:bump'?[0]:[-.28,0,.28],depth=p.kind==='calming:bump'?.14:.065,C=new T.Color(0xf1ce73);let count=0;
 for(const offset of cols){const corners=[[-depth,-w],[depth,-w],[depth,w],[-depth,w]].map(([a,b])=>[p.x+ux*(a+offset)+nx*b,p.z+uz*(a+offset)+nz*b]);
  if(!corners.every(([x,z])=>{const r=roadAt(x,z);const q=r?.e,qn=q&&Math.hypot(q.dx,q.dz);return !!q&&!(q.flags&12)&&Number.isFinite(r.d+q.width+qn)&&qn>.001&&(q.id===e.id||e.way!=null&&String(q.way)===String(e.way)&&Math.abs((q.dx*ux+q.dz*uz)/qn)>.94)&&r.d<Math.min(e.width,q.width)/2-.05}))continue;
  const pts=corners.map(([x,z])=>[x,height(x,z)+.155,z]);if(!pts.every(v=>v.every(Number.isFinite)))continue;quad(...pts,C,0);count+=6;
 }return count;
}
// Narrow top-surface water ribbon; no carved trench, claimed width/depth or
// collision. Caller supplies independent clearance screening of each segment.
function appendMappedDrain1011(T,q,height,tri,quad){
 if(!q||typeof height!=='function'||typeof quad!=='function')return 0;
 const [a,b]=[q.a,q.b],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.hypot(dx,dz);if(n<.01||n>2.01)return 0;
 const nx=-dz/n*.20,nz=dx/n*.20,C=new T.Color(0x658b8b),pt=(x,z)=>[x,height(x,z)+.045,z];
 const pts=[pt(a[0]+nx,a[1]+nz),pt(b[0]+nx,b[1]+nz),pt(b[0]-nx,b[1]-nz),pt(a[0]-nx,a[1]-nz)];if(!pts.every(v=>v.every(Number.isFinite)))return 0;quad(...pts,C,2);return 6;
}
const api={createInfra1011,appendMappedStreetFixture1011,appendMappedCalming1011,appendMappedDrain1011};Object.assign(root,api);if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
