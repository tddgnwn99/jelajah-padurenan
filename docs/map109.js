'use strict';
/* Source-only interactive map helpers. All road labels and candidate coordinates
 * derive from the existing OSM pack; no fabricated roads or legal access claim. */
(function(root){
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),waterKinds=new Set(['water','wetland','riverbank']);
 const kind=k=>String(k).toLowerCase().split(/[=:]/).at(-1),waterWidths={river:6,canal:3,stream:1.2,drain:.7,ditch:.7};
 const rad=.65,limit=120;
 function segDist(x,z,a,b){const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz,t=l?clamp(((x-a[0])*dx+(z-a[1])*dz)/l,0,1):0;return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)}
 function polygonHit(p,x,z,r){let inside=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if(segDist(x,z,a,b)<=r)return true;if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])inside=!inside}return inside}
 const waterCache=new WeakMap();
 function waterIndex(raw){
  if(!raw||typeof raw!=='object')return [];
  if(waterCache.has(raw))return waterCache.get(raw);
  const s=raw.scale||1,result=[];
  for(const [id,k,flat] of [...(raw.areas||[]),...(raw.waterways||[])]){
   const area=waterKinds.has(kind(k)),line=!area&&Object.prototype.hasOwnProperty.call(waterWidths,kind(k));
   if(!area&&!line||!Array.isArray(flat)||flat.length<4)continue;
   const p=[];let minX=Infinity,minZ=Infinity,maxX=-Infinity,maxZ=-Infinity;
   for(let i=0;i<flat.length-1;i+=2){const x=flat[i]/s,z=flat[i+1]/s;p.push([x,z]);minX=Math.min(minX,x);minZ=Math.min(minZ,z);maxX=Math.max(maxX,x);maxZ=Math.max(maxZ,z)}
   result.push({area,p,minX,minZ,maxX,maxZ,width:line?waterWidths[kind(k)]*.5:0});
  }
  waterCache.set(raw,result);return result;
 }
 function waterBlocked108(raw,x,z,r=rad){
  for(const w of waterIndex(raw)){
   const a=r+w.width;if(x<w.minX-a||z<w.minZ-a||x>w.maxX+a||z>w.maxZ+a)continue;
   if(w.area?polygonHit(w.p,x,z,a):w.p.some((p,i)=>i>0&&segDist(x,z,w.p[i-1],p)<=a))return true
  }return false
 }
 function project(e,x,z){const t=clamp(((x-e.ax)*e.dx+(z-e.az)*e.dz)/(e.length*e.length),0,1);return {x:e.ax+e.dx*t,z:e.az+e.dz*t,t}}
 function tileEdges(f,x,z,r){const out=[],seen=new Set();for(let i=Math.floor((x-r)/256);i<=Math.floor((x+r)/256);i++)for(let j=Math.floor((z-r)/256);j<=Math.floor((z+r)/256);j++)for(const e of f.network?.tiles?.get(i+':'+j)||[]){if(!seen.has(e.id)){seen.add(e.id);out.push(e)}}return out}
 function landing(f,x,z,extra=()=>false){
  if(!f?.ready||!Number.isFinite(x+z)||Math.hypot(x,z)+rad>5000)return {ok:false,reason:'Di luar radius 5 km'};
  const clear=(X,Z)=>{
   if(Math.hypot(X,Z)+rad>5000||!f.open(X,Z,rad)||f.sourceBuildingCollision(X,Z,rad)||extra(X,Z,rad))return false;
   const dy=f.sampleDSM(X,Z);if(!Number.isFinite(dy))return false;
   for(const [dx,dz] of [[rad,0],[-rad,0],[0,rad],[0,-rad]]){const h=f.sampleDSM(X+dx,Z+dz);if(!Number.isFinite(h)||Math.abs(h-dy)>.6)return false}
   if(waterBlocked108(f.environment?.raw,X,Z,rad))return false;
   // A restricted or unresolved deck/tunnel strip is not known safe ground.
   const nearby=tileEdges(f,X,Z,24);
   if(nearby.some(e=>(e.flags&12)&&Math.hypot(project(e,X,Z).x-X,project(e,X,Z).z-Z)<=e.width*.5+rad)&&!f.usableRoad(X,Z,rad))return false;
   const tiles=f.environment?.tiles;
   for(let i=Math.floor((X-rad-1)/256);i<=Math.floor((X+rad+1)/256);i++)for(let j=Math.floor((Z-rad-1)/256);j<=Math.floor((Z+rad+1)/256);j++)if((tiles?.get(i+':'+j)?.trees||[]).some(t=>Math.hypot(t.x-X,t.z-Z)<rad+.65))return false;
   return true
  };
  if(clear(x,z)){const road=f.usableRoad(x,z,rad),near=f.laneMatch(x,z,18);return {ok:true,x,z,distance:0,road,name:road?near?.edge?.name||'Jalan sumber':'',yaw:road&&near?near.yaw:null}}
  const candidates=[];
  for(const e of tileEdges(f,x,z,limit+18)){if(e.flags&12||e.width<rad*2||e.length<.05)continue;
   const p=project(e,x,z);for(const along of [0,-1,1,-3,3,-8,8,-16,16,-30,30]){
    const t=clamp(p.t+along/e.length,0,1),X=e.ax+e.dx*t,Z=e.az+e.dz*t,distance=Math.hypot(X-x,Z-z);if(distance<=limit)candidates.push({e,x:X,z:Z,distance})
   }
  }
  candidates.sort((a,b)=>a.distance-b.distance);
  for(const q of candidates){if(!clear(q.x,q.z)||!f.usableRoad(q.x,q.z,rad))continue;const dir=q.e.flags&2?-1:1;return {ok:true,x:q.x,z:q.z,distance:q.distance,road:true,name:q.e.name||'Jalan sumber',yaw:Math.atan2(q.e.dx*dir,-q.e.dz*dir)}}
  return {ok:false,reason:'Tidak ada titik aman / jalan sumber dalam 120 m'}
 }
 const namedCache=new WeakMap();
 function namedEdges(f,x,z,k,range){
  if(k>=.16)return tileEdges(f,x,z,range).filter(e=>e.name&&!(e.flags&12));
  const net=f.network;if(!net)return [];
  if(!namedCache.has(net)){const by=new Map();for(const e of net.edges){if(!e.name||e.flags&12)continue;const q=by.get(e.name);if(!q||e.length>q.length)by.set(e.name,e)}namedCache.set(net,[...by.values()])}
  return namedCache.get(net)
 }
 function labels(f,x,z,k,w,h,measure){
  if(!f?.ready||!Number.isFinite(k)||k<=0)return [];
  const c=Math.cos(.262),s=Math.sin(.262),range=Math.hypot(w,h)/k*.5+30,by=new Map();
  const rank={motorway:9,trunk:8,primary:7,secondary:6,tertiary:5,unclassified:4,residential:3,living_street:2,service:1};
  for(const e of namedEdges(f,x,z,k,range)){
   const X=(e.ax+e.bx)/2-x,Z=(e.az+e.bz)/2-z,u=w/2+k*(X*c-Z*s),v=h/2+k*(X*s+Z*c);
   if(u<8||u>w-8||v<16||v>h-25)continue;
   const priority=(rank[e.kind]||0)*1000+Math.min(e.length,800),name=String(e.name).slice(0,80);
   if(!by.has(name)||priority>by.get(name).priority)by.set(name,{name,u,v,priority})
  }
  const used=[],out=[];
  for(const p of [...by.values()].sort((a,b)=>b.priority-a.priority)){
   const tw=measure(p.name);if(!Number.isFinite(tw)||tw>w-16)continue;
   const u=clamp(p.u-tw/2,8,w-tw-8),v=p.v;
   // Reserve compass and scale, and reduce road-name overlap at every zoom.
   if(u<48&&v<36||u<100&&v>h-36||used.some(q=>u<q.u+q.tw+7&&u+tw+7>q.u&&Math.abs(v-q.v)<17))continue;
   used.push({u,v,tw});out.push({name:p.name,u,v});if(out.length>=18)break
  }return out
 }
 const API={landing,labels,waterBlocked108,tileEdges};
 if(typeof module!=='undefined'&&module.exports)module.exports=API;root.MapRefine109=API;
})(typeof globalThis!=='undefined'?globalThis:this);
