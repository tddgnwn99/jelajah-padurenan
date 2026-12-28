'use strict';
// Reborn runs the original V10.7 world builder. Only the ring outside
// this rectangle is streamed. Borders must be shared multiples of 16 m.
const mode1012=new URLSearchParams(location.search);
const reborn1012=mode1012.get('fusion')!=='1'&&mode1012.get('classic')!=='1';
const core1012=Object.freeze({x0:-672,x1:528,z0:-528,z1:528});
const inside1012=(x,z,m=0)=>x>=-672+m&&x<=528-m&&z>=-528+m&&z<=528-m;
const outside1012=(x,z)=>reborn1012&&!!heights1012&&!inside1012(x,z);
const wide1012=()=>reborn1012&&!!heights1012||fusionActive108();
let heights1012=null;
// Precompute the central grid. Terrain, tyres, floor queries and road
// markings all interpolate the same two triangles per cell (NW to SE).
function prepare1012(){
 const f=Fusion108;
 f.enabled=true;f.sourceEverywhere=false;f.inferred=true;f.legacyLevel=legacyLevel108;
 const grid=new Float32Array(76*67),datum=legacyLevel108(0,0);
 const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
 for(let j=0;j<=66;j++)for(let i=0;i<=75;i++){
  const x=16*i-672,z=16*j-528;
  let h=datum+f.sampleDSM(x,z);
  // Keep walkable porches, doorways and the school forecourt level.
  const home=smooth((Math.max(Math.abs(x)-16,Math.abs(z)-32))/40);
  h=datum+(h-datum)*home;
  const school=smooth(Math.max(Math.abs(x+608)-32,Math.abs(z-320)-16)/28);
  h=mix(datum+f.sampleDSM(-620,318),h,school);
  const pitch=smooth(Math.max(Math.abs(x-64)-16,Math.abs(z+32)-32)/32);
  h=mix(datum+f.sampleDSM(64,-32),h,pitch);
  grid[j*76+i]=h;
 }
 heights1012=grid;
 // The outer terrain uses the same border vertices, even on Eco.
 f.height=height1012;
 // Use the same exclusion as parsedOutside in both collisions and drawing.
 const mass=f.supplement?.env?f.supplement:null;
 if(mass){f.environment=mass.env;f.collisionTiles=mass.index;f.supplementEnabled=true}
 for(const [k,bin] of f.collisionTiles){
  const rows=bin.filter(({b})=>b[2]<-672||b[0]>528||b[3]<-528||b[1]>528);
  if(rows.length!==bin.length){if(rows.length)f.collisionTiles.set(k,rows);else f.collisionTiles.delete(k)}
 }
 // Source-only layer toggles and alternate-room geometry live in Geographic.
 f.baseCollisionTiles=f.baseEnvironment=f.legacySupplement1010=f.supplement=null;
 // Parsed nodes and polygons are already resident. Discard duplicate JSON
 // arrays. Keep names, waterways, areas and tags for the chart and landings.
 f.network.raw.nodes=f.network.raw.edges=null;
 f.environment.raw.buildings=null;
}
function height1012(x,z){
 if(!heights1012)return legacyLevel108(z,x);
 if(!inside1012(x,z)){
  const X=clamp(x,-672,528),Z=clamp(z,-528,528),d=Math.max(Math.abs(x-X),Math.abs(z-Z));
  const h=(Fusion108.sampleDSM(x,z)??0)+legacyLevel108(0,0);
  // Fade the tiny difference between the 16 m apron and bilinear DSM.
  if(d>=32)return h;
  return h+(height1012(X,Z)-Fusion108.sampleDSM(X,Z)-legacyLevel108(0,0))*(1-d/32)
 }
 const u=(x+672)/16,v=(z+528)/16,i=Math.min(74,Math.floor(u)),j=Math.min(65,Math.floor(v)),k=j*76+i;
 const s=u-i,t=v-j,g=heights1012;
 return g[k]*(1-Math.max(s,t))+g[k+77]*Math.min(s,t)+(s>t?g[k+1]*(s-t):g[k+76]*(t-s));
}
// Partition at x, z and x-z multiples of 16. Interpolate offset above
// surface, not absolute height. No adaptive cracks across neighbouring strips.
function conform1012(a,b,c,col,light,start=0){
 for(let axis=start;axis<3;axis++){
  const u=axis===0?a[0]:axis===1?a[2]:a[0]-a[2],v=axis===0?b[0]:axis===1?b[2]:b[0]-b[2],w=axis===0?c[0]:axis===1?c[2]:c[0]-c[2];
  const low=Math.min(u,v,w),high=Math.max(u,v,w);
  if(Math.floor((low+.00001)/16)>=Math.floor((high-.00001)/16))continue;
  const cut=clamp(Math.round((low+high)/32),Math.floor((low+.00001)/16)+1,Math.floor((high-.00001)/16))*16;
  const pts=[a,b,c],ds=[u-cut,v-cut,w-cut],left=[],right=[];
  for(let i=0;i<3;i++){
   const j=(i+1)%3,p=pts[i],q=pts[j],d=ds[i],e=ds[j];
   if(d<=0)left.push(p);if(d>=0)right.push(p);
   if(d*e<0){
    const t=d/(d-e),x=mix(p[0],q[0],t),z=mix(p[2],q[2],t);
    const y=height1012(x,z)+mix(p[1]-height1012(p[0],p[2]),q[1]-height1012(q[0],q[2]),t);
    const m=[x,y,z];left.push(m);right.push(m)
   }
  }
  for(const side of [left,right])for(let j=2;j<side.length;j++)conform1012(side[0],side[j-1],side[j],col,light,axis);
  return;
 }
 staticTri(a,b,c,col,light)
}
function base1012(){
 for(let x=-672;x<528;x+=16)for(let z=-528;z<528;z+=16){
  const a=P(x,0,z),b=P(x+16,0,z),c=P(x+16,0,z+16),d=P(x,0,z+16);
  staticTri(a,b,c,0x929c58,1);staticTri(a,c,d,0x929c58,1);
  // Short vertical skirts cover the outer renderer's recessed ground.
  for(const [p,q] of [[a,b],[b,c],[c,d],[d,a]])if((p[0]===q[0]&&[-672,528].includes(p[0]))||(p[2]===q[2]&&Math.abs(p[2])===528)){
   const l=[p[0],p[1]-.55,p[2]],r=[q[0],q[1]-.55,q[2]];
   staticTri(p,q,r,0x859252,1);staticTri(p,r,l,0x859252,1)
  }
 }
}
// Authored connectors to measured intersections with the OSM edge strips.
// Draw after the original 25 stages so local random sequences never shift.
const links1012=[
 [10,4.1,[-629.57,528]], [30,3.1,[23.54,-528]],
 [31,1.52,[-149.33,-528]], [33,1.4,[185.85,-528]],
 [39,1.65,[528,185.36]], [36,1.48,[528,-244.21]],
 [44,1.53,[58.92,528]], [43,1.25,[269.19,528]],
 [32,1.73,[528,-299.56]], [20,4.15,[-463.21,-528]]
];
function connect1012(){
 const oldSeed=seed,oldDetail=detail,oldShadow=shadow;
 at();groundPass=true;shadow=false;detail=0;
 for(const [id,w,end] of links1012){
  const a=paths[id].at(-1),dx=end[0]-a[0],dz=end[1]-a[1],L=Math.hypot(dx,dz);
  segments.push([...a,...end,w,false]);paths.push([a,end]);
  const point=(s,off,y)=>P(a[0]+(dx*s+dz*off)/L,y+.1*clamp((s-L+9)/9,0,1),a[1]+(dz*s-dx*off)/L);
  const strip=(s,t,k,h,y,color)=>quad(point(s,k-h,y),point(s,k+h,y),point(t,k+h,y),point(t,k-h,y),color);
  strip(0,L,0,w+.4,.019,0xa18b71);
  strip(-.22,L+.16,0,w,.031,w>3?0x616368:0xb9ad99);
  for(let s=1;s<L-1;s+=w>3?9:3.5)if(w>3)strip(s,Math.min(L,s+3),0,.062,.042,0xe8d8aa);else strip(s,s+.035,0,w,.038,0x938778);
 }
 groundPass=false;detail=oldDetail;shadow=oldShadow;seed=oldSeed;
 network105=null;
}
function outerMap1012(g,x,z,range,k){
 if(!reborn1012||inside1012(x,z,range))return;
 g.save();g.beginPath();g.rect(-5100,-5100,10200,10200);g.rect(-672,-528,1200,1056);g.clip('evenodd');
 drawFusionMap108(g,x,z,range,k);
 g.restore()
}
function rebornMenu1012(){
 document.body.classList.add('reborn');
 document.querySelector('.version').textContent='V10.12 Reborn · 5 km';
 document.querySelector('#startGame span').textContent='Mulai Reborn';
 document.querySelector('#ring102').textContent='5 km';
 const attribution=document.getElementById('fusionAttribution108');
 attribution.firstChild.textContent='';
 attribution.lastElementChild.textContent='Copernicus · Overture';
 const panel=document.querySelector('#places'),box=document.createElement('div');
 box.className='row9';
 for(const [name,x,z] of [['Pangkalan 2',3210.8,1647],['Mirah 4',4348.6,730.85]]){
  const btn=document.createElement('button');btn.textContent=name;
  btn.onclick=()=>onHome?enterGame(()=>sourceStart108(x,z,false)):sourceStart108(x,z,false);
  box.append(btn)
 }
 const info=document.createElement('p');info.className='fusion-note108';
 info.textContent='Kampung V10.7 · Kontur Copernicus dihaluskan. Jalan penghubung merupakan perkiraan. Di luar kampung gunakan peta dan kemudi manual.';
 panel.append(box,info)
}
// Extend the hand-built street vocabulary through the transition, keeping
// lots fully on the authored side. No procedural changes to the original lots.
function streets1012(){
 const oldSeed=seed,oldDetail=detail;
 seed=121207;detail=0;at();
 const palette=[0xf2d599,0xb7ceac,0xf1d3b0,0xa6c8c5,0xe6dda8,0xd2bcab];
 for(const [id,w,end] of links1012){
  const a=paths[id].at(-1),road=survey([a,end]),len=apart(a,end);
  const clear=(x,z,r)=>inside1012(x,z,r+.5)&&!occupied(x,z,r)&&!segments.some(([X,Z,u,v,h])=>distLine(x,z,X,Z,u,v)<h+r+.35);
  for(const side of [-1,1]){
   const frontage=side*(w+7.8);
   for(let s=11+rn(0,4);s<len-6;s+=rn(10.3,13.5)){
    const [x,z]=road(s,frontage);
    if(!clear(x,z,5))continue;
    if(rand()<.31){tree(x,z,rn(5.8,8.5),3);continue}
    verandah(road,s,frontage,rn(6.7,7.8),6.5,pick(palette),pick(['','gable','','kiosk','']));
    const [p,q]=road(s+2.6,side*(w+1.9));at();
    if(clear(p,q,.84))plant(p,q,1.08)
   }
   for(let s=8;s<len-5;s+=rn(15,22)){
    const [x,z]=road(s,side*(w+2));
    if(clear(x,z,1.1)){at();if(rand()<.37)banana(x,z,3.55);else tree(x,z,rn(5,7.1),2.5)}
   }
  }
  at();let prev;
  for(let s=6;s<len-2;s+=23){
   const [x,z]=road(s,w+1.07);if(!clear(x,z,.26))continue;
   const p=P(x,6.2,z);rod(P(x,-.11,z),p,.118,.08,0x736e64,5);
   if(prev)for(const off of [0,.32]){
    const arc=t=>[mix(prev[0],p[0],t),mix(prev[1],p[1],t)-.25-off-.62*sin(PI*t),mix(prev[2],p[2],t)];
    for(let n=0;n<6;n++)rod(arc(n/6),arc((n+1)/6),.017,.017,0x393430,3)
   }
   prev=p
  }
 }
 at();detail=oldDetail;seed=oldSeed
}
// Reuse the actual V10.7 foliage builders once per streamed roadside tile.
// No per-frame scatter, materials or shadow maps. Cosmetic, like distant V10.7 trees.
function verges1012(T,group,material,tx,tz,env){
 const roads=Fusion108.network.tiles.get(tx+':'+tz);
 if(!roads?.length||!material)return 0;
 const placed=[],bins=new Map(),limit=42;
 let trials=0;
 const seen=(x,z)=>placed.some(p=>(p[0]-x)**2+(p[1]-z)**2<56);
 for(const e of roads){
  if(e.flags&12||e.width<2||e.length<5)continue;
  const u=e.dx/e.length,v=e.dz/e.length;
  for(let s=4;s<e.length;s+=15){
   const n=hash103(e.id*919+Math.round(s));
   for(const side of [-1,1]){
    if(placed.length>=limit||trials>=210)break;
    const k=side*(e.width*.5+3.25+3.5*hash103(e.id*391+side*113+s));
    const x=e.ax+s*u-k*v,z=e.az+s*v+k*u;
    if(Math.floor(x/256)!==tx||Math.floor(z/256)!==tz||inside1012(x,z,-5)||Math.hypot(x,z)>4994||seen(x,z))continue;
    trials++;
    if(env.colorAt(x,z)===0x6c9ca9||!Fusion108.roadClear(x,z,2.45)||Fusion108.sourceBuildingCollision(x,z,2.65))continue;
    if((env.tiles.get(tx+':'+tz)?.trees||[]).some(t=>(t.x-x)**2+(t.z-z)**2<14))continue;
    placed.push([x,z]);
    const key=Math.floor(x/96)*256+Math.floor(z/96);
    if(!bins.has(key))bins.set(key,[]);
    bins.get(key).push(()=>{
     if(n<.15&&side>0)banana(x,z,3.45);
     else tree(x,z,5.2+n*3.4,2.15+n*1.05);
     if(n>.55)plant(x+.65,z+.39,.9);
     groundPass=true;spot(x,z,1.65,1.22,0x757b47,.012,7);groundPass=false
    })
   }
   if(trials>=210||placed.length>=limit)break
  }
  if(trials>=210||placed.length>=limit)break
 }
 let total=0;
 const foliage=group.userData.verges1012=[];
 for(const [key,items] of bins){
  const cells=bake102({x:tx+key,z:tz,items});
  let count=0;for(const b of cells.values())count+=b.used*3;
  const xyz=new Float32Array(count*3),rgba=new Uint8Array(count*4);let a=0,c=0;
  for(const b of cells.values())for(let i=0;i<b.used;i++){
   const col=b.data[i*10+9];
   for(let j=0;j<3;j++){
    const p=i*10+j*3;
    xyz[a++]=b.data[p];xyz[a++]=b.data[p+1];xyz[a++]=b.data[p+2];
    rgba[c++]=col>>16;rgba[c++]=col>>8;rgba[c++]=col;rgba[c++]=b.mat[i]
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(xyz,3));geo.setAttribute('pigment',new T.BufferAttribute(rgba,4,true));
  const mesh=new T.Mesh(geo,material);mesh.name='V10.7 · Pepohonan';geo.computeBoundingSphere();
  group.add(mesh);foliage.push(mesh);total+=count
 }
 return total
}
