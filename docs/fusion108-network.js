'use strict';
/* Candidate V10.8 fusion source layer. No initialization or activation on script load.
 * Exact authored core remains authoritative. OSM road alignment, estimated widths and
 * coarse DSM outside are not a survey. No automatic invented route connectors. */
(function(root){
 const SIZE=256,RADIUS=5000,BOUND={x0:-960,x1:640,z0:-640,z1:760},BLEND=40;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hypot=Math.hypot,key=(x,z)=>x+':'+z;
 const insideCore=(x,z)=>x>=BOUND.x0&&x<=BOUND.x1&&z>=BOUND.z0&&z<=BOUND.z1;
 const within=(x,z,r=0)=>Number.isFinite(x+z+r)&&r>=0&&hypot(x,z)+r<=RADIUS;
 const usable=e=>(e.flags&12)===0,forward=e=>(e.flags&2)===0,backward=e=>(e.flags&1)===0;
 function clip(e,x0,z0,x1,z1){let a=0,b=1;for(const [p,q] of [[-e.dx,e.ax-x0],[e.dx,x1-e.ax],[-e.dz,e.az-z0],[e.dz,z1-e.az]]){if(Math.abs(p)<1e-12){if(q<0)return null}else{const r=q/p;if(p<0)a=Math.max(a,r);else b=Math.min(b,r);if(a>b)return null}}return [a,b]}
 function edgeCore(e){return clip(e,BOUND.x0,BOUND.z0,BOUND.x1,BOUND.z1)!==null}
 function project(e,x,z){const t=clamp(((x-e.ax)*e.dx+(z-e.az)*e.dz)/(e.length*e.length),0,1),X=e.ax+e.dx*t,Z=e.az+e.dz*t;return {e,t,x:X,z:Z,d:hypot(X-x,Z-z)}}
 function parseNetwork(raw){
  if(raw?.format!=='padurenan-road-network-v1'||raw.radius!==RADIUS||!Number.isFinite(raw.scale)||raw.scale<=0||!Array.isArray(raw.nodes)||!Array.isArray(raw.edges)||!Array.isArray(raw.kinds))throw Error('Fusion108: format jaringan OSM tidak valid');
  const nodes=raw.nodes.map(p=>({x:p[0]/raw.scale,z:p[1]/raw.scale,out:[]}));
  const edges=[],tiles=new Map();
  for(const row of raw.edges){
   const [a,b,w,kind,flags,way]=row,n=nodes[a],m=nodes[b];
   if(!n||!m||![n.x,n.z,m.x,m.z,w].every(Number.isFinite)||!Number.isSafeInteger(flags))throw Error('Fusion108: segmen rusak');
   const dx=m.x-n.x,dz=m.z-n.z,length=hypot(dx,dz);if(length<.02)continue;
   if(hypot(n.x,n.z)>RADIUS+.2||hypot(m.x,m.z)>RADIUS+.2)throw Error('Fusion108: segmen luar radius');
   const e={id:edges.length,a,b,ax:n.x,az:n.z,bx:m.x,bz:m.z,dx,dz,length,width:clamp(w/10,.75,35),kind:raw.kinds[kind]||'unknown',flags:flags|0,way:String(way),name:raw.names?.[String(way)]||''};
   e.core=edgeCore(e);edges.push(e);
   // Keep exact source adjacency for both modes. Default core-mask routing gates
   // crossing edges at query time; opt-in sourceEverywhere uses OSM everywhere.
   if(usable(e)){if(forward(e))n.out.push({e,to:b,dir:1});if(backward(e))m.out.push({e,to:a,dir:-1})}
   for(let tx=Math.floor(Math.min(n.x,m.x)/SIZE);tx<=Math.floor(Math.max(n.x,m.x)/SIZE);tx++)for(let tz=Math.floor(Math.min(n.z,m.z)/SIZE);tz<=Math.floor(Math.max(n.z,m.z)/SIZE);tz++){
    if(!clip(e,tx*SIZE,tz*SIZE,(tx+1)*SIZE,(tz+1)*SIZE))continue;
    const k=key(tx,tz);if(!tiles.has(k))tiles.set(k,[]);tiles.get(k).push(e);
   }
  }
  if(!edges.some(e=>usable(e)&&!e.core))throw Error('Fusion108: jaringan luar tidak tersedia');
  return {raw,nodes,edges,tiles};
 }
 function localRoads(g,x,z,range){
  const out=[],seen=new Set();
  for(let i=Math.floor((x-range)/SIZE);i<=Math.floor((x+range)/SIZE);i++)for(let j=Math.floor((z-range)/SIZE);j<=Math.floor((z+range)/SIZE);j++)for(const e of g.tiles.get(key(i,j))||[]){
   if(seen.has(e.id))continue;seen.add(e.id);out.push(e);
  }return out;
 }
 function nearest(g,x,z,max=256,r=0,predicate=()=>true,allowRestricted=false){
  let best=null;
  for(const e of localRoads(g,x,z,max)){if((!allowRestricted&&!usable(e))||e.width*.5<r||!predicate(e))continue;const p=project(e,x,z);if(p.d>max)continue;if(!best||p.d<best.d)best=p}return best;
 }
 function radiusHitsRoad(g,x,z,r=0){
  for(const e of localRoads(g,x,z,18+r)){if(!usable(e)||e.width*.5<r)continue;const p=project(e,x,z);
   if(p.d<=e.width*.5-r+1e-5)return true;
  }return false;
 }
 // Source footprint blocker, expanded by body radius. No blocking inferred assets.
 const segDistance=(a,b,x,z)=>{const u=b[0]-a[0],v=b[1]-a[1],d=u*u+v*v,t=d?clamp(((x-a[0])*u+(z-a[1])*v)/d,0,1):0;return hypot(x-a[0]-t*u,z-a[1]-t*v)};
 function contains(p,x,z){let on=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])on=!on}return on}
 function collisionIndex(env){
  const out=new Map(),seen=new Set();
  for(const tile of env.tiles.values())for(const b of tile.buildings){
   if(seen.has(b.id)||b.flags&8)continue;seen.add(b.id);
   const [x0,z0,x1,z1]=b.b;
   // Include each spatial cell intersecting the source footprint. Query spans r.
   for(let i=Math.floor(x0/64);i<=Math.floor(x1/64);i++)for(let j=Math.floor(z0/64);j<=Math.floor(z1/64);j++){const k=key(i,j);if(!out.has(k))out.set(k,[]);out.get(k).push(b)}
  }return out;
 }
 function obstructed(index,x,z,r=0,sourceEverywhere=false){
  if(!index||(!sourceEverywhere&&insideCore(x,z)))return false;
  const seen=new Set();
  for(let i=Math.floor((x-r)/64);i<=Math.floor((x+r)/64);i++)for(let j=Math.floor((z-r)/64);j<=Math.floor((z+r)/64);j++)for(const b of index.get(key(i,j))||[]){
   if(seen.has(b.id))continue;seen.add(b.id);const [x0,z0,x1,z1]=b.b;
   if(x<x0-r||x>x1+r||z<z0-r||z>z1+r)continue;
   const p=b.p;if(contains(p,x,z))return true;
   for(let n=0;n<p.length;n++)if(segDistance(p[n],p[(n+1)%p.length],x,z)<=r+1e-6)return true;
  }return false;
 }
 function lineBlocked(index,x,z,X,Z,r=0){
  if(!index)return false;
  const a=[x,z],b=[X,Z],orientation=(p,q,v)=>(q[0]-p[0])*(v[1]-p[1])-(q[1]-p[1])*(v[0]-p[0]),seen=new Set();
  const loX=Math.min(x,X)-r,hiX=Math.max(x,X)+r,loZ=Math.min(z,Z)-r,hiZ=Math.max(z,Z)+r;
  for(let i=Math.floor(loX/64);i<=Math.floor(hiX/64);i++)for(let j=Math.floor(loZ/64);j<=Math.floor(hiZ/64);j++)for(const f of index.get(key(i,j))||[]){
   if(seen.has(f.id))continue;seen.add(f.id);const [x0,z0,x1,z1]=f.b;
   if(x1<loX||x0>hiX||z1<loZ||z0>hiZ)continue;
   const p=f.p;if(contains(p,x,z)||contains(p,X,Z))return true;
   for(let k=0;k<p.length;k++){
    const c=p[k],d=p[(k+1)%p.length],o1=orientation(a,b,c),o2=orientation(a,b,d),o3=orientation(c,d,a),o4=orientation(c,d,b);
    if(o1*o2<0&&o3*o4<0)return true;
    if(Math.min(segDistance(a,b,c[0],c[1]),segDistance(a,b,d[0],d[1]),segDistance(c,d,x,z),segDistance(c,d,X,Z))<=r+1e-6)return true;
   }
  }return false;
 }
 function validateDEM(d){
  if(d?.format!=='padurenan-coarse-dsm-v1'||d.width<2||d.height<2||d.values?.length!==d.width*d.height||!Number.isFinite(d.relativeOrigin)||!d.latStep||!d.lonStep||!d.scale)throw Error('Fusion108: format DSM tidak valid');return d;
 }
 function sampleDSM(d,x,z){
  if(!d)return null;
  const angle=Math.PI/12,S=Math.sin(angle),C=Math.cos(angle),lat=-6.3252614+(-S*x-C*z)/110580,lon=106.9882698+(C*x-S*z)/110650;
  const gx=(lon-d.lon0)/d.lonStep,gy=(lat-d.lat0)/d.latStep,i=Math.floor(gx),j=Math.floor(gy);
  if(!Number.isFinite(gx+gy)||i<0||j<0||i>=d.width-1||j>=d.height-1)return null;
  const a=gx-i,b=gy-j,w=d.width,v=d.values,k=j*w+i,vals=[v[k],v[k+1],v[k+w],v[k+w+1]];
  if(!vals.every(Number.isFinite))return null;
  return ((vals[0]*(1-a)+vals[1]*a)*(1-b)+(vals[2]*(1-a)+vals[3]*a)*b)/d.scale-d.relativeOrigin;
 }
 // Binary minheap, Euclidean A* admissible over source edge lengths.
 class Heap{
  constructor(){this.a=[]}
  push(k,f){const a=this.a,n={k,f};let i=a.length;a.push(n);while(i>0){const p=(i-1)>>1;if(a[p].f<=f)break;a[i]=a[p];i=p}a[i]=n}
  pop(){const a=this.a;if(!a.length)return null;const top=a[0],v=a.pop();if(a.length){let i=0;for(;;){let j=i*2+1;if(j>=a.length)break;if(j+1<a.length&&a[j+1].f<a[j].f)j++;if(a[j].f>=v.f)break;a[i]=a[j];i=j}a[i]=v}return top}
 }
 function routeGraph(g,index,x,z,tx,tz,r=.35,sourceEverywhere=false){
  if(!within(x,z,r)||!within(tx,tz,r)||(!sourceEverywhere&&(insideCore(x,z)||insideCore(tx,tz)))||obstructed(index,x,z,r,sourceEverywhere))return [];
  const permitted=e=>sourceEverywhere||!e.core;
  const start=nearest(g,x,z,40,r,permitted),goal=nearest(g,tx,tz,120,r,permitted);
  if(!start||!goal||start.d>start.e.width*.5-r+.5||obstructed(index,start.x,start.z,r,sourceEverywhere)||obstructed(index,goal.x,goal.z,r,sourceEverywhere)||lineBlocked(index,x,z,start.x,start.z,r))return [];
  const blocked=new Map(),clear=(e)=>{if(!blocked.has(e.id))blocked.set(e.id,lineBlocked(index,e.ax,e.az,e.bx,e.bz,r));return !blocked.get(e.id)};if(!clear(start.e)||!clear(goal.e))return [];
  const add=(out,X,Z)=>{const p=out[out.length-1];if(!p||hypot(p[0]-X,p[1]-Z)>.02)out.push([X,Z])};
  // Direct travel on same edge only in permitted direction. Goal is road access,
  // never an invented connector from the mapped road to an arbitrary offroad pin.
  const direct=start.e===goal.e&&((goal.t>=start.t&&forward(start.e))||(goal.t<=start.t&&backward(start.e)));
  let bestCost=direct?Math.abs(goal.t-start.t)*start.e.length:Infinity,bestNode=-1;
  const n=g.nodes.length,d=new Float64Array(n);d.fill(Infinity);const parent=new Int32Array(n);parent.fill(-2);
  const pq=new Heap(),targetCost=new Map(),h=i=>hypot(g.nodes[i].x-goal.x,g.nodes[i].z-goal.z);
  const init=(i,cost)=>{if(cost<d[i]){d[i]=cost;parent[i]=-1;pq.push(i,cost+h(i))}};
  if(forward(start.e))init(start.e.b,(1-start.t)*start.e.length);
  if(backward(start.e))init(start.e.a,start.t*start.e.length);
  if(forward(goal.e))targetCost.set(goal.e.a,goal.t*goal.e.length);
  if(backward(goal.e))targetCost.set(goal.e.b,(1-goal.t)*goal.e.length);
  // At an exact existing source node no direction is consumed along a zero-length edge.
  if(start.t<1e-8)init(start.e.a,0);if(start.t>1-1e-8)init(start.e.b,0);
  if(goal.t<1e-8)targetCost.set(goal.e.a,0);if(goal.t>1-1e-8)targetCost.set(goal.e.b,0);
  for(let item=pq.pop();item;item=pq.pop()){
   const i=item.k,cost=d[i];if(item.f>cost+h(i)+1e-6)continue;if(item.f>=bestCost-1e-7)break;
   if(targetCost.has(i)){const score=cost+targetCost.get(i);if(score<bestCost){bestCost=score;bestNode=i}}
   for(const link of g.nodes[i].out){
    const e=link.e;if(e.width*.5<r||(!sourceEverywhere&&e.core)||!usable(e)||!clear(e))continue;
    const j=link.to,c=cost+e.length;if(c+1e-7<d[j]&&c+h(j)<bestCost){d[j]=c;parent[j]=i;pq.push(j,c+h(j))}
   }
  }
  if(!Number.isFinite(bestCost))return [];
  const out=[];add(out,x,z);add(out,start.x,start.z);
  if(bestNode>=0){const chain=[];for(let k=bestNode;k>=0;k=parent[k]){chain.push(k);if(chain.length>n)return []}chain.reverse().forEach(i=>add(out,g.nodes[i].x,g.nodes[i].z))}
  add(out,goal.x,goal.z);return out;
 }
 // Optional, confidence-screened ML roofprints. Original OSM remains
 // authoritative, and roads/DSM are never replaced. The overlay is only
 // admitted in the two reviewed pockets with conservative collision/clearance.
 const ML_POCKETS=[{name:'Vida',x:-360,z:-138,r:900},{name:'Pangkalan2',x:3210.8,z:1647,r:900},{name:'GangArjuna',x:-3060.4,z:2313.66,r:230},{name:'RawaTengah',x:637.46,z:1319.86,r:230}];
 function segmentGap108(a,b,c,d){
  const cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
  const u=cross(a,b,c),v=cross(a,b,d),s=cross(c,d,a),t=cross(c,d,b);
  if(u*v<0&&s*t<0)return 0;
  return Math.min(segDistance(a,b,c[0],c[1]),segDistance(a,b,d[0],d[1]),segDistance(c,d,a[0],a[1]),segDistance(c,d,b[0],b[1]));
 }
 function polygonGap108(a,b,margin){
  if(a.b[2]+margin<b.b[0]||b.b[2]+margin<a.b[0]||a.b[3]+margin<b.b[1]||b.b[3]+margin<a.b[1])return false;
  if(contains(a.p,b.p[0][0],b.p[0][1])||contains(b.p,a.p[0][0],a.p[0][1]))return true;
  for(let i=0;i<a.p.length;i++)for(let j=0;j<b.p.length;j++)if(segmentGap108(a.p[i],a.p[(i+1)%a.p.length],b.p[j],b.p[(j+1)%b.p.length])<=margin+1e-7)return true;
  return false;
 }
 function indexCandidates108(index,b,margin=.8){
  const out=[],seen=new Set();
  for(let i=Math.floor((b.b[0]-margin)/64);i<=Math.floor((b.b[2]+margin)/64);i++)for(let j=Math.floor((b.b[1]-margin)/64);j<=Math.floor((b.b[3]+margin)/64);j++)for(const f of index.get(key(i,j))||[]){if(!seen.has(f.id)){seen.add(f.id);out.push(f)}}
  return out;
 }
 function buildingRing108(flat,scale,id){
  if(!Array.isArray(flat)||flat.length<6||flat.length%2)return null;
  const p=[];for(let i=0;i<flat.length;i+=2)p.push([flat[i]/scale,flat[i+1]/scale]);
  if(p.length>3&&p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p.pop();
  if(p.length<3)return null;
  return {id,p,b:[Math.min(...p.map(a=>a[0])),Math.min(...p.map(a=>a[1])),Math.max(...p.map(a=>a[0])),Math.max(...p.map(a=>a[1]))]};
 }
 function buildSupplement108(net,base,baseIndex,raw,parseEnv){
  if(!raw||raw.format!=='padurenan-environment-v1'||!Array.isArray(raw.buildings)||raw.buildings.length<1||raw.buildings.length>600||raw.scale!==10)throw Error('ML roofprint pack invalid');
  const parsed=parseEnv(raw),all=[],seen=new Set(),acceptedTiles=new Map(),
    counts={input:raw.buildings.length,parsed:parsed.stats.validBuildings,accepted:0,Vida:0,Pangkalan2:0,GangArjuna:0,RawaTengah:0,rejectedGeometry:0,rejectedPocket:0,rejectedRoad:0,rejectedBuilding:0,rejectedWater:0,rejectedBudget:0};
  const water=[],ws=base.raw.scale;
  for(const row of base.raw.areas||[]){if(!/(water|wetland|riverbank)/i.test(row[1]))continue;const p=buildingRing108(row[2],ws,row[0]);if(p)water.push(p)}
  const streams=[];for(const row of base.raw.waterways||[]){const p=buildingRing108(row[2],ws,row[0]);if(p)streams.push(p);else if(Array.isArray(row[2])&&row[2].length>=4)streams.push({p:Array.from({length:row[2].length/2},(_,i)=>[row[2][i*2]/ws,row[2][i*2+1]/ws])})}
  const supIndex=new Map(),baseTiles=base.tiles,rough=b=>Math.max(84,b.p.length*9+24),costs=new Map();
  for(const q of parsed.tiles.values())for(const b of q.buildings||[]){
   if(seen.has(b.id)||!(b.id<0)||b.flags!==17||b.h<2.8||b.h>4||!within(b.cx,b.cz)||b.p.length>80){counts.rejectedGeometry++;continue}
   seen.add(b.id);
   if(root.THREE?.ShapeUtils){let roof;try{roof=root.THREE.ShapeUtils.triangulateShape(b.p.map(a=>new root.THREE.Vector2(a[0]-b.cx,a[1]-b.cz)),[])}catch{}if(!roof||roof.length!==b.p.length-2){counts.rejectedGeometry++;continue}}
   const pocket=ML_POCKETS.find(p=>b.p.every(a=>hypot(a[0]-p.x,a[1]-p.z)<p.r));
   if(!pocket||b.p.some(a=>!within(a[0],a[1])||hypot(a[0]-5.75,a[1]+1.2)<80)){counts.rejectedPocket++;continue}
   const roadRange=Math.max(b.b[2]-b.b[0],b.b[3]-b.b[1])+22;
   let blocked=false;
   for(const e of localRoads(net,b.cx,b.cz,roadRange)){
    const a=[e.ax,e.az],d=[e.bx,e.bz],w=e.width*.5+.8;
    if(contains(b.p,a[0],a[1])||contains(b.p,d[0],d[1])){blocked=true;break}
    for(let i=0;i<b.p.length;i++)if(segmentGap108(a,d,b.p[i],b.p[(i+1)%b.p.length])<=w+1e-7){blocked=true;break}
    if(blocked)break
   }
   if(blocked){counts.rejectedRoad++;continue}
   if(indexCandidates108(baseIndex,b,.75).some(f=>polygonGap108(b,f,.75))||indexCandidates108(supIndex,b,.10).some(f=>polygonGap108(b,f,.10))){counts.rejectedBuilding++;continue}
   if(water.some(f=>polygonGap108(b,f,.1))||streams.some(f=>{for(let i=0;i<f.p.length-1;i++){const a=f.p[i],d=f.p[i+1];if(contains(b.p,a[0],a[1])||contains(b.p,d[0],d[1]))return true;for(let j=0;j<b.p.length;j++)if(segmentGap108(a,d,b.p[j],b.p[(j+1)%b.p.length])<=.8)return true}return false})){counts.rejectedWater++;continue}
   // Reserve ample headroom vs existing 96k tile mesh cap: building layers
   // render before source trees/water; no invisible supplemental collider.
   const k=key(Math.floor(b.cx/SIZE),Math.floor(b.cz/SIZE)),baseCost=costs.has(k)?costs.get(k):(baseTiles.get(k)?.buildings||[]).reduce((s,g)=>s+rough(g),0),next=baseCost+rough(b);
   if(next>55000){counts.rejectedBudget++;continue}
   costs.set(k,next);b.ml=true;b.mlPocket=pocket.name;all.push(b);counts[pocket.name]++;counts.accepted++;
   let tile=acceptedTiles.get(k);if(!tile)acceptedTiles.set(k,tile=[]);tile.push(b);
   for(let i=Math.floor(b.b[0]/64);i<=Math.floor(b.b[2]/64);i++)for(let j=Math.floor(b.b[1]/64);j<=Math.floor(b.b[3]/64);j++){const at=key(i,j);if(!supIndex.has(at))supIndex.set(at,[]);supIndex.get(at).push(b)}
  }
  const tiles=new Map(base.tiles);
  for(const [k,buildings] of acceptedTiles){const q=tiles.get(k)||{buildings:[],areas:[],waterways:[],trees:[],pois:[]};tiles.set(k,{...q,buildings:[...q.buildings,...buildings]})}
  const env={...base,tiles,stats:{...base.stats,validBuildings:base.stats.validBuildings+all.length,mlBuildings:all.length}};
  const index=new Map(baseIndex);for(const [k,rows] of supIndex)index.set(k,[...(index.get(k)||[]),...rows]);
  return {env,index,supIndex,all,counts}
 }

// Layer composition uses the same accepted footprint objects for rendering
// and collision; raw source provenance remains untouched.
function composeMass1010(base,index,rows,extraStats={}){
 const tiles=new Map(base.tiles),ci=new Map(index),per=new Map();
 for(const b of rows){const k=key(Math.floor(b.cx/SIZE),Math.floor(b.cz/SIZE));if(!per.has(k))per.set(k,[]);per.get(k).push(b);
  for(let i=Math.floor(b.b[0]/64);i<=Math.floor(b.b[2]/64);i++)for(let j=Math.floor(b.b[1]/64);j<=Math.floor(b.b[3]/64);j++){const k2=key(i,j);ci.set(k2,[...(ci.get(k2)||[]),b])}
 }
 for(const [k,bs] of per){const q=tiles.get(k)||{buildings:[],areas:[],waterways:[],trees:[],pois:[]};tiles.set(k,{...q,buildings:[...q.buildings,...bs]})}
 return {env:{...base,tiles,stats:{...base.stats,validBuildings:base.stats.validBuildings+rows.length,...extraStats}},index:ci}
}
function rebuildMass1010(f){
 let env=f.baseEnvironment,index=f.baseCollisionTiles;
 const ml=f.supplementEnabled?(f.mabarCompatibility1010?f.legacySupplement1010:f.supplement):null;
 if(ml){env=ml.env;index=ml.index}
 if(f.illustrativeEnabled&&!f.mabarCompatibility1010&&f.illustrative?.all.length){const c=composeMass1010(env,index,f.illustrative.all,{illustrativeBuildings:f.illustrative.all.length});env=c.env;index=c.index}
 f.environment=env;f.collisionTiles=index;
}

 const Fusion108={enabled:false,ready:false,sourceEverywhere:false,error:null,network:null,environment:null,terrain:null,roadTiles:null,collisionTiles:null,baseEnvironment:null,baseCollisionTiles:null,supplement:null,supplementEnabled:false,supplementError:null,illustrative:null,illustrativeEnabled:false,illustrativeError:null,mabarCompatibility1010:false,mabarRestoreBlocked1010:false,illustrativeBeforeMabar1010:false,legacySupplement1010:null,
  insideCore(x,z){return !this.sourceEverywhere&&insideCore(x,z)},bounds:Object.freeze({...BOUND}),radius:RADIUS,tileSize:SIZE,
  sampleDSM(x,z){return sampleDSM(this.terrain,x,z)},
  height(x,z,legacyFn){
   const base=typeof legacyFn==='function'?legacyFn:()=>0;
   if(!this.enabled||!this.ready)return base(z,x);
   if(this.sourceEverywhere){const coarse=sampleDSM(this.terrain,x,z),datum=base(0,0);return coarse===null?base(z,x):coarse+(Number.isFinite(datum)?datum:0)}
   if(insideCore(x,z))return base(z,x);
   const X=clamp(x,BOUND.x0,BOUND.x1),Z=clamp(z,BOUND.z0,BOUND.z1),distance=hypot(x-X,z-Z),coarse=sampleDSM(this.terrain,x,z),legacy=base(Z,X);
   if(coarse===null)return legacy;
   // Both data sources refer to the same local geographic origin. Align the DSM
   // relative origin to the legacy core datum before blending the boundary.
   const datum=base(0,0),aligned=coarse+(Number.isFinite(datum)?datum:0);
   const t=clamp(distance/BLEND,0,1),w=t*t*(3-2*t);return legacy+(aligned-legacy)*w;
  },
  occupied(x,z,r=0){return this.enabled&&this.ready&&obstructed(this.collisionTiles,x,z,Math.max(0,r),this.sourceEverywhere)},
  sourceBuildingCollision(x,z,r=0){return this.ready&&obstructed(this.collisionTiles,x,z,Math.max(0,r),true)},
  // Landmark/decoration placement must clear every actual source road strip,
  // even where bridge height or legal access is still unresolved.
  roadClear(x,z,r=0){r=Math.max(0,r);if(!this.ready||!within(x,z,r))return false;
   for(const e of localRoads(this.network,x,z,18+r))if(project(e,x,z).d<=e.width*.5+r+1e-5)return false;return true},
  nearestRoad(x,z,maxDistance=256){return this.ready&&within(x,z)?nearest(this.network,x,z,clamp(maxDistance,0,512),0,()=>true,true):null},
  open(x,z,r=.35){return this.enabled&&this.ready&&within(x,z,Math.max(0,r))&&!this.occupied(x,z,r)},
  laneMatch(x,z,maxDistance=256){
   if(!this.enabled||!this.ready||this.insideCore(x,z)||!within(x,z))return undefined;
   const p=nearest(this.network,x,z,clamp(maxDistance,0,512));if(!p)return undefined;const e=p.e,dir=forward(e)?1:-1;
   return {x:p.x,z:p.z,yaw:Math.atan2(e.dx*dir,-e.dz*dir),a:[e.ax,e.az],b:[e.bx,e.bz],width:e.width*.5,distance:p.d,way:e.way,kind:e.kind,flags:e.flags,edge:e};
  },
  usableRoad(x,z,r=0){return this.enabled&&this.ready&&!this.insideCore(x,z)&&this.open(x,z,r)&&radiusHitsRoad(this.network,x,z,r)},
  route(x,z,tx,tz,r=.35){return this.enabled&&this.ready?routeGraph(this.network,this.collisionTiles,x,z,tx,tz,Math.max(0,r),this.sourceEverywhere):[]},
  supplementCollision(x,z,r=0){return obstructed((this.mabarCompatibility1010?this.legacySupplement1010:this.supplement)?.supIndex,x,z,Math.max(0,r),true)},
  illustrativeCollision(x,z,r=0){return obstructed(this.illustrative?.index,x,z,Math.max(0,r),true)},
  setIllustrativeEnabled(on,blockers=[]){
   on=!!on;if(on&&(!this.illustrative?.all.length||!this.sourceEverywhere||this.mabarCompatibility1010))return false;
   if(on&&blockers.some(p=>this.illustrativeCollision(p.x,p.z,p.r||0)))return false;
   this.illustrativeEnabled=on;rebuildMass1010(this);return true
  },
  setMabarCompatibility1010(on,blockers=[]){
   on=!!on;if(on===this.mabarCompatibility1010)return {ok:true,active:on,restoreBlocked:this.mabarRestoreBlocked1010,illustrativeEnabled:this.illustrativeEnabled,supplementEnabled:this.supplementEnabled};
   this.mabarRestoreBlocked1010=false;
   if(on){this.illustrativeBeforeMabar1010=this.illustrativeEnabled;this.illustrativeEnabled=false;this.mabarCompatibility1010=true}
   else{
    this.mabarCompatibility1010=false;
    if(this.supplementEnabled&&blockers.some(p=>this.supplementCollision(p.x,p.z,p.r||0))){this.supplementEnabled=false;this.mabarRestoreBlocked1010=true}
    if(this.illustrativeBeforeMabar1010){if(blockers.some(p=>this.illustrativeCollision(p.x,p.z,p.r||0)))this.mabarRestoreBlocked1010=true;else this.illustrativeEnabled=!!this.illustrative?.all.length}
    this.illustrativeBeforeMabar1010=false
   }
   rebuildMass1010(this);
   return {ok:true,active:on,restoreBlocked:this.mabarRestoreBlocked1010,illustrativeEnabled:this.illustrativeEnabled,supplementEnabled:this.supplementEnabled}
  },
  setSupplementEnabled(on,blockers=[]){
   on=!!on;if(on&&(!this.supplement?.all.length||!this.sourceEverywhere))return false;
   if(on&&blockers.some(p=>this.supplementCollision(p.x,p.z,p.r||0)))return false;
   this.supplementEnabled=on;rebuildMass1010(this);return true
  },
  // Test-only pure initialization also useful for explicit caller-provided sources.
  setSources(net,dem,envRaw,parseEnv=root.parseEnvironment108,supRaw=null,sourceVerification='unavailable'){
   if(typeof parseEnv!=='function')throw Error('Fusion108: load environment108.js first');
   const n=parseNetwork(net),d=validateDEM(dem),env=parseEnv(envRaw),ci=collisionIndex(env);
   this.network=n;this.roadTiles=n.tiles;this.terrain=d;this.environment=this.baseEnvironment=env;this.collisionTiles=this.baseCollisionTiles=ci;this.supplementEnabled=false;this.supplement=null;this.supplementError=null;this.illustrative=null;this.illustrativeEnabled=false;this.illustrativeError=null;this.legacySupplement1010=null;this.mabarCompatibility1010=false;this.mabarRestoreBlocked1010=false;
   if(supRaw){try{this.supplement=buildSupplement108(n,env,ci,supRaw,parseEnv);if(this.sourceEverywhere)this.setSupplementEnabled(true)}catch(e){this.supplementError=String(e)}}
   if(this.supplement){
    const all=this.supplement.all.filter(b=>b.mlPocket==='Vida'||b.mlPocket==='Pangkalan2'),part=composeMass1010(env,ci,all,{mlBuildings:all.length});
    const rawIndex=new Map();for(const b of all)for(let i=Math.floor(b.b[0]/64);i<=Math.floor(b.b[2]/64);i++)for(let j=Math.floor(b.b[1]/64);j<=Math.floor(b.b[3]/64);j++){const k=key(i,j);if(!rawIndex.has(k))rawIndex.set(k,[]);rawIndex.get(k).push(b)}
    this.legacySupplement1010={...part,all,supIndex:rawIndex}
   }
   if(typeof root.buildIllustrative1010==='function'&&Array.isArray(root.STREET_PROFILE109_DATA))try{
    if(sourceVerification==='mismatch')throw Error('Illustrative layer disabled: source fingerprint changed');
    if(sourceVerification==='verified'){if(typeof root.loadVerifiedIllustrative1010!=='function'||this.supplement?.all.length!==463||env.stats.validBuildings!==63010)throw Error('Verified source parse counts changed');this.illustrative=root.loadVerifiedIllustrative1010({parseEnv,collisionIndex,pre:root.ILLUSTRATIVE1010_DATA,profiles:root.STREET_PROFILE109_DATA})}
    else this.illustrative=root.buildIllustrative1010({net:n,dem:d,base:env,baseIndex:ci,supplement:this.supplement,parseEnv,profiles:root.STREET_PROFILE109_DATA,helpers:{localRoads,project,polygonGap108,segmentGap108,contains,indexCandidates108,buildingRing108,sampleDSM,collisionIndex}})
   }catch(e){this.illustrativeError=String(e)}
   this.ready=true;this.error=null;return this;
  },
  async load(){
   if(this.ready)return this;if(this.loading)return this.loading;
   this.loading=(async()=>{
    try{
     const expected={"data108/network.json.gz":"83a01e63c5533ed2f213741f3e0abe853f161e09ee9e56ef6aa381ed6daa4ed9","data108/terrain.json.gz":"de7b1010e973bd4d7e8b3d591ee726b61f8f2c40d1110c61e1f76fe620e7583a","data108/environment.json.gz":"babf08c8764d7b97abd685a3f227e4ecdeaa4ffa4eb646a5a1d293d8d39974f3","data108/supplement-ml.json.gz":"4581c54ce1c692fa85f227cd18c1ef71ebbe498b69ec286b044cc51308f3c001"},fingerprints={};
     const [n,d,e,s]=await Promise.all([...['data108/network.json.gz','data108/terrain.json.gz','data108/environment.json.gz'].map(p=>readGzip(p,fingerprints)),readGzip('data108/supplement-ml.json.gz',fingerprints).catch(()=>null)]);
     const keys=Object.keys(expected),state=keys.some(p=>fingerprints[p]!==null&&fingerprints[p]!==expected[p])?'mismatch':keys.every(p=>fingerprints[p]===expected[p])?'verified':'unavailable';
     return this.setSources(n,d,e,root.parseEnvironment108,s,state);
    }catch(error){this.ready=false;this.enabled=false;this.error=error;throw error}finally{this.loading=null}
   })();return this.loading;
  }
 };
 async function readGzip(path,fingerprints){
  const r=await fetch(path);if(!r.ok)throw Error('Fusion108: '+path+' HTTP '+r.status);
  let b=await r.arrayBuffer(),a=new Uint8Array(b);
  if(fingerprints){try{if(!root.crypto?.subtle)fingerprints[path]=null;else fingerprints[path]=Array.from(new Uint8Array(await root.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('')}catch{fingerprints[path]=null}}
  if(a[0]===31&&a[1]===139){if(typeof DecompressionStream==='undefined')throw Error('Fusion108: dekompresi gzip tidak tersedia');b=await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
  return JSON.parse(new TextDecoder().decode(b));
 }
 const API={Fusion108,parseNetwork,localRoads,nearest,clip,project,routeGraph,collisionIndex,obstructed,lineBlocked,sampleDSM,insideCore,radiusHitsRoad,buildSupplement108,polygonGap108,segmentGap108};
 if(typeof module!=='undefined'&&module.exports)module.exports=API;
 root.Fusion108=Fusion108;
})(typeof globalThis!=='undefined'?globalThis:this);
