'use strict';
const {readFileSync}=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const folder=path.resolve(__dirname,'../docs');
const read=file=>readFileSync(path.join(folder,file),'utf8');
const html=read('index.html');
const resources=[...html.matchAll(/(?:src|href)="([^"?#]+)(?:\?[^"]*)?"/g)]
  .map(m=>m[1]).filter(s=>!s.includes(':'));
for(const file of resources) {
  assert(!file.startsWith('/') && !file.includes('..'), 'Gunakan path relatif untuk Pages: '+file);
  assert(read(file).length>0, file);
}
const ids104=new Set(Array.from(html.matchAll(/id="([\w-]+)"/g),m=>m[1]));
for(const name of ['neighborhood104','photo104','journey105','phone105','performance105']){
 for(const [,id] of read(name+'.js').matchAll(/\$\('#([\w-]+)'\)/g))assert(ids104.has(id),'Missing UI element '+id)
}
const files=resources.filter(s=>s.endsWith('.js'));
assert(files.length>=1);
const element={getContext:()=>({}),append(){},insertBefore(){},children:[],dataset:{},classList:{toggle(){}},style:{}};
const files8=['stylo8','studio8'].map(name=>{
 const data=readFileSync(path.join(folder,name+'.glb.gz'));
 assert(data.length<300000);
 return new Uint8Array(require('node:zlib').gunzipSync(data)).buffer
});
const actorFile9=new Uint8Array(require('node:zlib').gunzipSync(readFileSync(path.join(folder,'walker9.glb.gz')))).buffer;
const glbs101=['sport','carry','angkot','brio','canter','beat','nmax','avanza'].map(name=>{
 const data=readFileSync(path.join(folder,name+'101.glb.gz'));
 assert(data.length<125000);return new Uint8Array(require('node:zlib').gunzipSync(data)).buffer
});
const scope={location:new URL('http://localhost/index.html?classic=1'),files8,actorFile9,glbs101,
  console,assert,innerWidth:1363,innerHeight:936,devicePixelRatio:1,
  requestAnimationFrame(){},addEventListener(){},
  document:{readyState:'loading',getElementById:()=>null,addEventListener(){},querySelectorAll:()=>[],body:element,querySelector:()=>element,createElement:()=>element}
};
scope.window=scope;
Object.assign(globalThis,scope);
for(const file of files)vm.runInThisContext(read(file),{filename:file,timeout:8000});
vm.runInThisContext(`
console.time('generate');generate();console.timeEnd('generate');
let N=0;for(let b of cells.values()){assert(b.data.every(Number.isFinite));assert.equal(b.mat.length*10,b.data.length);N+=b.used}
console.log({N,mem:Math.round(process.memoryUsage().rss/1e6),lots:lots.length,segments:segments.length,models:models.length,places:places.length});
for(let i=0;i<=8;i++)for(let near of [true,false]){let m=vehicleMesh(i,i<5,near,false);assert(m.every(Number.isFinite));if(near)console.log(i,m.length/10)}
for(let i=0;i<places.length;i++){go(i);let y=here5();assert(Number.isFinite(y));assert(!occupied(pos.x,pos.z,.2),places[i][0])}
assert.equal(THREE.REVISION,'160');
for(const ab of files8)decode8(ab);
assert.equal(bikes8.length,5);
const limits8=[500,2000,7000,15000,30000];
for(const b of bikes8){
 const {index,xyz,tags,normal}=b;
 assert(xyz.every(Number.isFinite)&&normal.every(Number.isFinite));
 assert(index.every(x=>x<xyz.length/3)&&index.length%3===0);
 assert(index.length/3<=limits8[b.id]);
 assert(tags.every((t,i)=>i%4===0?t<=8:t<=4));
 for(let paint of colors8)assert(triangles8(b,rig8(false),paint,lamps8(false,true)).every(Number.isFinite));
 if(b.id>=2){
  const axes=[2,3].map(id=>{
   let low=1,hi=-1;
   for(let i=0;i<xyz.length/3;i++)if(tags[i*4+1]===id){
    const z=xyz[i*3+2];low=Math.min(low,z);hi=Math.max(hi,z)
   }
   return (hi+low)/2
  });
  assert(abs(axes[1]-axes[0]-1.275)<.005);
 }
}
console.log('Stylo triangles',bikes8.map(b=>b.index.length/3));
for(let i=1;i<=8;i++){
 const list=library101[i];decode8(glbs101[i-1],list,i);
 assert.equal(list.length,3);
 for(const m of list){
  assert(m.index.every(j=>3*j<m.xyz.length));
  assert(m.xyz.every(Number.isFinite)&&m.normal.every(Number.isFinite));
  assert(m.index.length/3<[1800,2800,7000][m.id]);
  for(const kind of [4,5,7,8])assert(m.tags.some((tag,j)=>j%4===0&&tag===kind));
  assert(triangles8(m,rig101(i,false),models[i][2],[1,1,1,1]).every(Number.isFinite))
 }
}
const hour101=time6;time6=6;
for(let id=0;id<9;id++){
 const v={x:170,z:520,type:id,yaw:.74,deck:false};
 fleet.push(v);board(v);mount8=1;pos.yaw=-1.43;
 const b=beam101();assert.equal(b.yaw,v.yaw);
 assert(lux101(b,b.x+b.s*4,b.y,b.z-b.c*4)>.5);
 assert.equal(lux101(b,b.x-b.s,b.y,b.z+b.c),0);
 assert.equal(lux101(b,b.x+b.s*4,b.y+4,b.z-b.c*4),0);
 head101=false;assert.equal(beam101(),null);braking=true;
 assert.deepEqual(lamps8(true),[0,1,0,0]);
 signal8=2;assert.deepEqual(lamps8(true),[0,1,1,1]);head101=true;
 contacts101.length=0;contact101(v,2);const prev=contacts101.slice();
 contacts101.length=0;contact101(v,2);assert.deepEqual(prev,contacts101);
 for(let k=0;k<prev.length;k+=10)for(let j=k;j<k+9;j+=3)
  assert(abs(prev[j+1]-surface5(prev[j],prev[j+2],false)-.064)<.0001);
 for(const m of [true,false]){
  gl=m;for(let mode of [0,1,2,3]){
   tps=mode!==1;cam8=mode;passenger101=isBike9(id);
   crowd=[];queue8.length=0;at(v.x,v.z,-v.yaw);draw101(v,true,3);
   assert(crowd.every(Number.isFinite));
   assert(crowd.length||queue8.length);
   for(const q of queue8)assert(q.rig.every(m=>m.elements.every(Number.isFinite)));
   crowd=null;at()
  }
 }
 gl=null;park(false);fleet.pop()
}
time6=hour101;tps=false;cam8=0;
console.log('V10.1 GLB, LOD, camera, passenger, lamps, brake and shadow tests passed');

for(const g of cells.values()){
 g.data=g.data.subarray(0,g.used*10);g.mat=g.mat.subarray(0,g.used);g.r*=1.42;
}
const root7=buildTiles7(new THREE.ShaderMaterial());
assert(root7 instanceof THREE.Group);
let total7=0,before9=0,afterBytes9=0;
for(const mesh of root7.children){
 const position=mesh.geometry.attributes.position;
 assert(position.array.every(Number.isFinite));
 assert.equal(position.count,mesh.geometry.attributes.pigment.count);
 assert(Number.isFinite(mesh.geometry.boundingSphere.radius));
 const idx=mesh.geometry.index,entries=idx?.count||position.count;
 if(idx)assert(idx.array.every(i=>i<position.count));
 total7+=entries;
 const size=position.array.BYTES_PER_ELEMENT*3+4;
 before9+=entries*size;afterBytes9+=position.count*size+(idx?.array.byteLength||0);
}
assert.equal(total7,N*3);assert(afterBytes9<before9);
console.log({before9,afterBytes9});
actor9=readActor9(actorFile9);
assert.equal(surveyViews9.length,105);
assert.equal(places.length,52);
for(const line of [sara10,campus10,east10,park10,south10,lane10]){
 const fn=survey(line),end=along10(line).at(-1);
 for(let t=0;t<end;t+=.5){
  const [x,z]=fn(t);
  assert(!occupied(x,z,.4),'centre line at '+x+' '+z)
 }
}
for(let j=0;j<2400;j++){
 const x=245*sin(j*5.89),z=259*cos(j*17.23),e=(j%11)/5;
 const full=lots.some(([a,b,w,d,r])=>abs((x-a)*cos(r)-(z-b)*sin(r))<w/2+e&&abs((x-a)*sin(r)+(z-b)*cos(r))<d/2+e);
 assert.equal(occupied(x,z,e),full)
}
const raw10=root7.children.slice(),select10=cluster10(root7);
let maximum10=0;
for(const i of [0,14,19,21,22,26,29,31,33,34,36,46,50,54,60,97,104]){
 const c=observation9(i);
 for(const low of [true,false]){
  const range=low?72:147;
  select10(c,low,range);
  const active=new Set(root7.children.flatMap(b=>b.children.filter(t=>t.visible)));
  const expected=raw10.filter(t=>{
   const {r,tier}=t.userData;
   const limit=r+(tier===2?low?12:22:tier===1?(low?12:22)*2.1:range+c.y*.64);
   return (tier!==2||c.y<35)&&Math.hypot(c.x-t.position.x,c.z-t.position.z)<limit
  });
  assert.equal(expected.length,active.size);assert(expected.every(t=>active.has(t)));
  if(low)maximum10=Math.max(maximum10,active.size)
 }
}
assert(maximum10<raw10.length/3);
assert(afterBytes9<34e6);
console.log({lowModeCandidates:maximum10,allTiles:raw10.length});
const totalDistance102=routes102.reduce((n,[,,p])=>n+along10(p).at(-1),0);
for(const [name,w,p] of routes102){
 const fn=survey(p);
 for(let u=0;u<along10(p).at(-1);u+=.5){
  const [x,z]=fn(u);
  assert(!occupied(x,z,.42),name+' '+x+' '+z);
  assert(open81(x,z,.42))
 }
 const old=pos;pos={x:p.at(-1)[0],z:p.at(-1)[1],yaw:0,pitch:0};
 const goal=directions().at(-1);
 assert(apart(goal,[-632,318])<.01,name+' disconnected');pos=old
}
for(let id=startWalk102;id<walks.length;id++)for(let u=0;u<600;u+=8)assert(walkAt(id,u).every(Number.isFinite));
const oldSeed102=seed,oldCells102=cells.size,oldLights102=streetLights7.length;
let maxStream102=0;
for(const b of blocks102.values()){
 const items=bake102(b);for(const g of items.values())assert(g.data.every(Number.isFinite))
}
assert(seed===oldSeed102&&cells.size===oldCells102&&streetLights7.length===oldLights102);
for(let web of [false,true]){
 const scene=web?new THREE.Scene():null,mat=web?new THREE.ShaderMaterial():null;
 for(let i=0;i<surveyViews9.length;i++){
  const eye=observation9(i);
  for(let frame=0;frame<12;frame++)stream102(eye,scene,mat);
  assert(live102.size<=20);maxStream102=Math.max(maxStream102,live102.size);
  if(web)assert.equal(live102.size,scene.children.length)
 }
 stream102({x:0,y:90,z:0},scene,mat);assert.equal(live102.size,0);
 if(web)assert.equal(scene.children.length,0)
}
console.log({newMetres:Math.round(totalDistance102),detailCells:blocks102.size,maxStream102,shops:shops102.length,cameras:surveyViews9.length});
const originalJacket=actor9.color.slice();
for(let i=1;i<4;i++){dress10(i);assert(actor9.color.some((b,j)=>originalJacket[j]!==b))}
dress10(0);assert.deepEqual(actor9.color,originalJacket);
const clockStart10=time6;cycle10=7;
for(let i=0;i<7;i++){
 advance10(30);const sky=light6();assert(sky.rgb.every(Number.isFinite));assert(sky.night>=0&&sky.night<=1);
 advance10(30)
}
assert.equal(clockStart10,time6);cycle10=0;resetCycle10();
console.log('V10 road clearance, spatial indexing, tile visibility, day cycle and clothing passed');
assert.equal(actor9.bones.length,15);assert(actor9.indices.length/3<4000);
assert(actor9.indices.every(i=>i*3<actor9.vertices.length));
go(29);gait=1;
for(let i=0;i<32;i++){
 stride=i*.31;boost9=i>=16;animate9(.04,.22,1);crowd=[];
 person9(pos.x,pos.z,here5(),heading9);
 assert.equal(crowd.length,(actor9.indices.length/3+8)*10);assert(crowd.every(Number.isFinite))
}
crowd=null;boost9=false;
for(let sign of [-1,1]){
 for(let i=0;i<64;i++){move(0,sign*.1);tickFeet81(.04)}
 console.log('door',pos.x,pos.z,here5());
 assert(Math.abs(pos.z-(sign<0?-12.75:-6.35))<.08)
}
assert(occupied(4,-7.82,.17));
for(let i=0;i<surveyViews9.length;i++){
 const c=observation9(i);
 assert(Math.hypot(c.x-5.75,c.z+1.2)<(i>=35?500:i<12?100:i===17||i===25?266:250)&&Object.values(c).every(Number.isFinite));
 const geo=geo9(c.x,c.z),origin=surveyViews9[i];
 assert(abs(-6.3252614+geo.north/110580-origin[1])<.000001);
 assert(abs(106.9882698+geo.east/110650-origin[2])<.000001);
 assert(!occupied(c.x,c.z,.1),surveyViews9[i][0]);
 assert(floor81(c.x,c.z,c.y)<c.y-.15,surveyViews9[i][0])
}
assert(Math.abs(observation9(0).x+2.77)<.03);
assert(Math.abs(observation9(0).z+20.22)<.03);
go(0);
const attr7=new THREE.BufferAttribute(new Float32Array(9),3);
attr7.clearUpdateRanges();attr7.addUpdateRange(0,9);
for(let i=0;i<places.length;i++){
 go(i);sx=sin(pos.yaw);cz=cos(pos.yaw);CX=fx=500;
 const dynamic=walkers({...pos,y:here5()+1.716});
 assert(dynamic.every(Number.isFinite),places[i][0]);
 assert.equal(dynamic.length%10,0);
}
go(0);
const s8=new THREE.Scene(),sync8=bikeScene8(s8,{});
const check8=()=>{
 const c=chase({...pos,y:here5()+1.716,zoom:1});
 sx=sin(c.yaw);cz=cos(c.yaw);
 for(const mode of [false,true]){
  gl=mode;
  const dynamic=walkers(c);assert(dynamic.every(Number.isFinite));
  if(!mode)continue;
  sync8();
  let count=0;
  for(const obj of s8.children){
   if(!obj.visible)continue;
   if(obj.isInstancedMesh){
    assert(obj.count<=obj.instanceMatrix.count);
    for(let i=0;i<obj.count;i++){
     const m=new THREE.Matrix4();obj.getMatrixAt(i,m);
     assert(m.elements.every(Number.isFinite));count++
    }
   }else{assert(obj.matrix.elements.every(Number.isFinite));count++}
  }
  assert.equal(count,queue8.length);assert(count>=1);
 }
 gl=null;
};
budget6=720000;
check8();board(fleet[0]);
for(let i=0;i<32;i++)drive(.02,0,0);
assert.equal(mount8,1);check8();
for(let i=0;i<4;i++){
 perspective();drive(.02,.5,.8);check8();
}
assert.equal(cam8,0);
signal8=2;assert.deepEqual(lamps8(true).slice(2),[1,1]);
speed=0;useVehicle();for(let i=0;i<37&&vehicle;i++)drive(.02,0,0);
assert(!vehicle);
const original8={...fleet[0]};
go(0);board(fleet[0]);
for(let i=0;i<100;i++)drive(.02,1,0);
assert(pos.z>-8&&usableRoad(pos.x,pos.z,.32),'Stylo leaves the driveway');
park(false);Object.assign(fleet[0],original8);

// Continuous vertical travel, untouched horizontal position and rendered TPS feet.
for(const [x,z,minimum] of [[-3.58,-6.7,8],[6,-1,4],[-655,316,11],[-24,-240,5],[222,506,0]]){
 go(0);fly();changeAltitude(38);move(x-pos.x,z-pos.z);
 const target=floor81(x,z);
 assert(target-level(z,x)>=minimum);
 for(let i=0;i<20;i++)tickFeet81(.016);
 assert(here5()>target+1);
 land();
 for(let i=0;i<200;i++)tickFeet81(.02);
 assert(Math.hypot(pos.x-x,pos.z-z)<.00001);
 assert(abs(here5()-target)<.005,'landing');
 assert(valid(x,z),'move after landing');
 crowd=[];walker(4,x,z,0,0,0x0c8478,0x213650,3,false);
 let low=Infinity,high=-Infinity;
 for(let i=0;i<crowd.length;i+=10)for(let j=1;j<10;j+=3){
  low=Math.min(low,crowd[i+j]);high=Math.max(high,crowd[i+j])
 }
 crowd=null;assert(abs(low-target)<.13&&high-target>1.65&&high-target<2.1);
 console.log('landing',x,z,(target-level(z,x)).toFixed(2))
}
go(22);fly();move(-24-pos.x,-242-pos.z);changeAltitude(-8);land();
tickFeet81(.02);assert(!pos.deck&&here5()<1,'remain below the overpass');
go(4);jump81(500);tickFeet81(.02);jump81(710);assert(flying);
changeAltitude(2);assert(here5()-level(pos.z,pos.x)<5);
changeAltitude(5);const hover81=here5();tickFeet81(.1);assert.equal(here5(),hover81);
jump81(1100);jump81(1230);assert(!flying);
go(18);let start81=level(pos.z,pos.x),previous81=start81;
for(let i=6;i<=90;i++){
 let [x,z]=lake5(i,0),y=level(z,x);
 assert(y<=previous81+.003&&previous81-y<.11,'Vida descent');previous81=y
}
assert(start81-previous81>3);
console.log('Vida drop',(start81-previous81).toFixed(2));
for(let type=0;type<models.length;type++){
 go(0);
 let v={type,x:223,z:530,yaw:0,deck:false};
 board(v);assert(!usableRoad(v.x,v.z));
 for(let i=0;i<55;i++)drive(.02,1,0);
 assert(speed>1.95&&v.z<529);
 for(let i=0;i<20;i++)drive(.02,1,1);
 assert(v.yaw>.08);
 for(let i=0;i<90;i++)drive(.02,-1,0);
 assert.equal(speed,0);assert(braking);
 drive(.02,0,0);drive(.02,-1,0);assert(speed<0);
 park();assert(Math.hypot(pos.x-v.x,pos.z-v.z)<3);
 const m=vehicleMesh(type,true,true,false);assert.equal(m.wheels.length,isBike9(type)?2:4);
}
for(let type=0;type<models.length;type++)for(let i of [0,29,33,-1]){
 go(i<0?33:i);if(i<0)pos.z=-25.67;assert(spawn(type),'spawn '+type+' from '+i);
 assert(!inside9(pos.x,pos.z));
 assert(fitsVehicle9(type,pos.x,pos.z,pos.yaw));
 for(let j=0;j<4;j++){
  mount8=j/4;crowd=[];
  instantiate(vehicle,true,4,false);
  if(!isBike9(type))door9(vehicle);
  assert(crowd.every(Number.isFinite));crowd=null
 }
}
console.log('36 spawn cases passed');
go(29);spawn(8);
let eye9=chase({...pos,y:here5()+1.716,zoom:1});
assert(leafClip9()>1);
survey9=0;assert(leafClip9()<.3);survey9=null;
assert(eye9.y>here5()+1);
go(0);pos.x=209;pos.z=540;assert(spawn(4));
assert.equal(vehicle.x,209);assert.equal(vehicle.z,540);park();
fleet.splice(fleet.indexOf(spawned),1);spawned=null;
fingers81.set(15,'left');fingers81.set(23,'gas');assert.deepEqual(readPads81(),[1,-1]);
fingers81.delete(15);assert.deepEqual(readPads81(),[1,0]);resetInput();assert.deepEqual(readPads81(),[0,0]);
go(0);console.log('V8.1 steering, braking, flight and TPS passed');
time6=3;quality6='low';weather9=0;gl=true;go(0);
const rini103=villagers7.find(v=>v.name==='Bu Rini'),seen103=new Set();
let contacts103=0,maxStall103=0,visits103=0,back103=0;
for(let i=0;i<2400;i++){
 townTime+=.05;tickTraffic7(.05);seen103.add(rini103.action);
 for(const a of activeFeet103)assert(Number.isFinite(a.x+a.z));
 for(const v of local103){
  assert(Number.isFinite(v.x+v.z+v.yaw+v.odometer+v.handle+v.tilt));
  if(v.stop103>0)visits103++;if(v.turnBack>0)back103++;
  maxStall103=Math.max(v.stall,maxStall103);
  for(const w of local103)if(v.uid<w.uid&&Math.hypot(v.x-w.x,v.z-w.z)<.65)contacts103++
 }
 for(const v of villagers7)if(active103(v))assert(walkFree103(v.px,v.pz),v.name);
}
console.log('V10.3 K Teknik 120s',{contacts103,maxStall103,visits103,back103,seen103});
assert(seen103.size>=4&&visits103&&back103);
assert.equal(contacts103,0);assert(maxStall103<12);
const cam103={x:pos.x,y:here5()+1.6,z:pos.z,yaw:pos.yaw,zoom:1};
const world103=activeFeet103.slice();
for(let i=0;i<4;i++){
 sx=sin(i*PI*.5);cz=cos(i*PI*.5);fx=CX=430;
 const data=walkers(cam103);
 assert(data.every(Number.isFinite)&&data.length%10===0);
 assert.deepEqual(activeFeet103,world103);
 assert(actors102<=6);assert(drawCars103.length<=5)
}
for(const id of [0,1,4,8,13,18,19,34,40,43,47]){
 go(id);
 for(const hour of [0,1,3,5,6]){
  time6=hour;weather9=hour===3?4:0;
  for(let i=0;i<20;i++){townTime+=.05;tickTraffic7(.05)}
  for(const v of villagers7.filter(active103)){
   if(Math.hypot(pos.x-v.px,pos.z-v.pz)>55)continue;
   focus103={target:v,yaw:PI-v.r-2.41,distance:3.81,pitch:-.16};
   const c=watchEye103(.05);assert(Number.isFinite(c.x+c.z+c.y));sx=sin(c.yaw);cz=cos(c.yaw);
   const batch=walkers(c);assert(batch.every(Number.isFinite));assert(actors102<=6);
   focus103=null
  }
 }
}
for(const seat of seats103){focus103={seat,yaw:seat[3],pitch:-.05};const c=watchEye103(.05);assert(Number.isFinite(c.x+c.y+c.z))}
focus103=null;time6=1;weather9=0;
go(34);weather9=4;time6=1;
shopCar103.clock=0;
let travelBay103=0;
for(let i=0;i<460;i++){
 townTime+=.05;tickTraffic7(.05);
 assert(Number.isFinite(shopCar103.x+shopCar103.z));travelBay103=Math.max(travelBay103,abs(shopCar103.odometer))
}
assert(travelBay103>3.95);
for(const veh of [traffic7.find(v=>v.type===6),traffic7.find(v=>v.type===4),traffic7.find(v=>v.type===5)]){
 const v={...veh,slot103:1,signal102:1,v:4.5,bank:.14,handle:.31,tilt:.06};
 for(const web of [true,false]){
  gl=web;crowd=[];queue8.length=0;draw101(v,false,4,true);
  assert(crowd.every(Number.isFinite));
  if(web){assert.equal(queue8.length,1);assert(queue8[0].rig.every(m=>m.elements.every(Number.isFinite)))}
  at();crowd=null
 }
}
const student103=villagers7.find(v=>v.role==='sekolah');
prefs103.weekend=1;assert(!active103(student103));prefs103.weekend=0;assert(active103(student103));
const off103=traffic7.find(v=>v.bike);off103.stop103=0;off103.v=3;off103.cool=99;
grid103.clear();plan103(off103);
const dry103=off103.goal;weather9=4;plan103(off103);assert(off103.goal<=dry103);
const pedestrian103={foot:true,half:.29,x:off103.x+sin(off103.yaw)*1.49,z:off103.z-cos(off103.yaw)*1.49};
put103(pedestrian103);plan103(off103);assert(off103.goal<.2);
peopleOn=cars7=false;tickTraffic7(.05);assert(!activeFeet103.length&&!local103.length);
peopleOn=cars7=true;weather9=0;time6=3;quality6='auto';gl=false;go(0);
console.log('V10.3 camera independence, wet roads, observer, seating, pedestrian priority and crowd budgets passed');
// V10.4 — check numeric states, supported photo crops and input release independently of a GPU.
go(0);
for(const h of [5,6.5,15.5,17.5,18.25,20,23]){
 clock104(h);assert.equal(clockLabel104(),String(Math.floor(h)).padStart(2,'0')+'.'+String((h%1)*60).padStart(2,'0'));
 assert(solar104().every(Number.isFinite));assert(light6().rgb.every(Number.isFinite))
}
time6=1;resetCycle10();chooseWeather104(6,true);
const forecastTest104=new Set();
for(let i=0;i<3600;i++){
 climate104(.1);forecastTest104.add(weather9);
 for(const x of [cloud104,rain104,wet104])assert(Number.isFinite(x)&&x>=0&&x<=1)
}
assert.equal(forecastTest104.size,6);
chooseWeather104(4,true);chooseWeather104(0);climate104(.12);assert(wet104>.88&&wet104<.95);
chooseWeather104(0,true);
for(const [w,h] of [[390,844],[844,390],[490,1061],[1366,768]])for(const [u,v] of [[1,1],[4,5],[9,16],[16,9]]){
 const [x,y,a,b]=crop104(w,h,u/v);assert.equal(a*v,b*u);assert(x>=0&&y>=0&&x+a<=w&&y+b<=h)
}
for(const pose of ['wave','drink','phone','kick','peace']){
 gesturePlayer104(pose);crowd=[];person9(pos.x,pos.z,here5(),.4);assert(crowd.every(Number.isFinite));crowd=null
}
gesture104='';
for(const seat of [...seats103,saung104]){
 focus103={seat,yaw:seat[3]+1.23,pitch:-.22,third:true};
 const eye=watchEye103(.02);assert(Number.isFinite(eye.x+eye.z+eye.y));
 crowd=[];localScene104(eye);assert(crowd.length>0&&crowd.every(Number.isFinite),seat[0]);crowd=null
}
focus103=null;
assert(dip104(-.66,8.7)<-.023);assert.equal(dip104(4,8),0);
gateGoal104=0;for(let i=0;i<20;i++)tickLocal104(.05);
assert(gateHit104(6.52,-8,.2,level(-8)));gate104=gateGoal104=1;
assert(!gateHit104(6.52,-8,.2,level(-8)));
assert(!clearance104({type:4},.58,-4,PI/2));
fingers81.set(1,'gas');fingers81.set(2,'left');assert.deepEqual(readPads81(),[1,-1]);
fingers81.set(3,'brake');assert.deepEqual(readPads81(),[-1,-1]);resetInput();assert.deepEqual(readPads81(),[0,0]);
for(let id=0;id<9;id++){
 const v={type:id,x:-.35,z:54,yaw:PI};const rig=rig101(id,true);
 wheels104(v,rig);axle104(v,rig);assert(rig.every(m=>m.elements.every(Number.isFinite)))
}
console.log('V10.4 clock, weather, 16 photo crops, five poses, five seats, gate, body clearance, 9 suspension rigs and pedals passed');
// V10.5. Validate the complete save before mutating the world, including malformed imports.
go(0);
{
 const originalNotice=notice;
 notice=()=>{};
 const fresh=JSON.parse(JSON.stringify(capture105()));
 assert(valid105(fresh));
 for(const corrupt of [{cars:[]},{state:{}},{point:{x:null,z:0}},{time:[1,0,75]},{pin:{x:1e9,z:0}},{active:300}])assert(!valid105({...fresh,...corrupt}));
 assert.equal(paintCanvas7(0x0b74b782,11,0,1,0,4),paintCanvas7(0x74b782,11,0,1,0,4));
 const path=routeTo105(fleet[0],{x:-633,z:318},0);
 const dist=path.slice(1).reduce((sum,p,i)=>sum+apart(path[i],p),0);
 assert(dist>940&&dist<980);setPin105({x:-633,z:318});assert(safePilot105(curvedDrive(path),0));setPin105(null);
 for(const [x,z,deck] of [[-24,-240,true],[-24,-242,false]]){
  const p=routeTo105({x,z,deck},{x:-24,z:-240,deck:!deck},0);
  assert(p.length>5,'Bridge shortcut')
 }
 assert.equal(jobs105.length,14);
 for(let id=0;id<jobs105.length;id++){
  const cash=play105.cash;start105(id);
  for(let j=2;j<jobs105[id].length;j++){
   const [idx,,kind]=step105();go(idx);
   if(kind==='ride'){assert(!vehicle);finish105();assert(play105.job);assert(spawn(0))}
   assert(available105(),jobs105[id][0]);finish105(kind==='photo')
  }
  assert.equal(play105.job,null);assert.equal(play105.cash,cash+jobs105[id][1])
 }
 assert.equal(play105.done.length,14);
 play105.free=false;day105(6);assert.equal(prefs103.weekend,1);
 trip105(fleet[0],450);assert(fleet[0].fuel105<100&&fleet[0].km105>=.45);
 const snapshot=JSON.parse(JSON.stringify(capture105()));assert(valid105(snapshot));
 assert(restore105(fresh));assert(restore105(snapshot));assert.equal(play105.day,6);assert.equal(play105.done.length,14);
 assert(restore105(fresh));notice=originalNotice;
 console.log('V10.5: 14 jobs, save round-trip, invalid imports, colour packing, pin path, bridge levels and fuel passed')
}
// V10.6. Compare the same static scene with the former distance pass and
// the new Balanced pass, including horizontal bounds and camera frustum.
{
 const view106=new THREE.PerspectiveCamera(56,844/390,.08,420);
 const frustum106=new THREE.Frustum(),viewProjection106=new THREE.Matrix4();
 let sorted=0;
 for(const t of raw10){
  const g=t.geometry,idx=g.index;
  if(!idx||idx.count<=300)continue;
  const {out,counts}=sortFaces106(g.attributes.position.array,idx.array,t.scale.x);
  assert.equal(counts[2],idx.count);
  assert(counts[0]<=counts[1]&&counts[1]<=counts[2]);
  assert(counts.every(n=>n%3===0));
  if(sorted<10){
   const tris=a=>{const b=[];for(let i=0;i<a.length;i+=3)b.push(a[i]*4294967296+a[i+1]*65536+a[i+2]);return b.sort((a,b)=>a-b)};
   assert.deepEqual(tris(out),tris(idx.array))
  }
  applyLOD106(t,{out,counts});sorted++;
  lod106(t,123,22);assert.equal(g.drawRange.count,counts[0]);
  lod106(t,0,22);assert.equal(g.drawRange.count,idx.count)
 }
 assert(sorted>100);
 const before=[],after=[];
 for(let i=0;i<surveyViews9.length;i++){
  const c=observation9(i);
  view106.position.set(c.x,c.y,c.z);view106.rotation.set(c.pitch,-c.yaw,0,'YXZ');view106.updateMatrixWorld();
  frustum106.setFromProjectionMatrix(viewProjection106.multiplyMatrices(view106.projectionMatrix,view106.matrixWorldInverse));
  select10(c,false,100,1);root7.updateMatrixWorld();
  let full=0,visible=0;
  for(const t of raw10){
   const {tier,r}=t.userData;
   const reach=tier===2?27:tier===1?49:112+c.y*.64;
   if(Math.hypot(c.x-t.position.x,c.z-t.position.z)>reach+r)continue;
   t.updateMatrixWorld();if(!frustum106.intersectsObject(t))continue;
   const g=t.geometry,n=g.index?.count??g.attributes.position.count;
   full+=n/3;
   if(t.parent.parent===root7&&t.visible)visible+=Math.min(n,g.drawRange.count)/3
  }
  assert(visible>0&&visible<=full);
  before.push(full);after.push(visible)
 }
 const avg=a=>Math.round(a.reduce((x,y)=>x+y,0)/a.length);
 assert(avg(after)<avg(before)*.85);
 console.log('V10.6 static geometry',{sorted,views:after.length,before:avg(before),after:avg(after),maxBefore:Math.max(...before),maxAfter:Math.max(...after)});
 const initialQuality=quality6,initialGL=gl;
 gl=true;
 const averages=[];
 for(const quality of ['eco','low','mid','high','ultra']){
  quality6=quality;
  const tier=tier103(),range=saving107()?50:ranges106[tier],counts=[];
  for(let i=0;i<surveyViews9.length;i++){
   const c=observation9(i);
   view106.position.set(c.x,c.y,c.z);view106.rotation.set(c.pitch,-c.yaw,0,'YXZ');view106.updateMatrixWorld();
   frustum106.setFromProjectionMatrix(viewProjection106.multiplyMatrices(view106.projectionMatrix,view106.matrixWorldInverse));
   select10(c,tier===0,range,tier);root7.updateMatrixWorld();
   let count=0;
   for(const b of root7.children)for(const m of b.children){
    if(!m.visible||!frustum106.intersectsObject(m))continue;
    const g=m.geometry;
    count+=Math.min(g.index?.count??g.attributes.position.count,g.drawRange.count)/3
   }
   assert(count>0);counts.push(count)
  }
  averages.push(avg(counts))
 }
 assert(averages[0]<averages[2]&&averages[2]<averages[4]);console.log('V10.7 static triangles per preset',averages);
 gl=initialGL;quality6=initialQuality;
 const baselineClock=[time6,phase10];
 for(const h of [2,5.5,6.5,8,12,15,16.5,17.5,18.25,19.5,23]){
  clock104(h);assert.equal(clockLabel104(),String(Math.floor(h)).padStart(2,'0')+'.'+String(Math.round(h%1*60)).padStart(2,'0'));
  assert(light6().rgb.every(Number.isFinite))
 }
 [time6,phase10]=baselineClock;lightStep10=-1;blendClock104();
 for(const g of cells.values()){
  if(g.used<200)continue;
  const near=simplify105(g,4),far=simplify105(g,35);
  assert(far.data.length<=near.data.length&&near.data.length<=g.data.length);
  assert.equal(far.data.length,far.mat.length*10)
 }
 assert(lite105.size<=224&&liteBytes106<=7e6);
 const oldGL=gl,oldQ=quality6;
 gl=true;
 for(const [k,q] of ['low','mid','high','ultra'].entries()){
  quality6=q;due105=idle106=0;let count=0;
  for(let i=0;i<240;i++)if(!skip105(30000+i*1000/120))count++;
  assert(Math.abs(count-rates106[k]*2)<=1);
 }
 gl=oldGL;quality6=oldQ;due105=0;
 assert(survey106.has(surveyViews9.findIndex(([name])=>name==='Gang pepaya')));
 console.log('V10.6 clocks, frame pacing, comparison points and fallback memory passed')
}
{
 const state=JSON.parse(JSON.stringify(capture105())),oldQuality=quality6,oldCap=cap105;
 go(0);play105.door=0;tickHome107(1);
 assert(doorHit107(6.51,-7.68,.18,level(-7.68,6.51)));
 pos.x=6.51;pos.z=-7.68;tickHome107(1);
 assert.equal(door107,1);assert.equal(play105.door,1);
 play105.lamp=true;play105.favorite=[0,3,0];
 const saved=JSON.parse(JSON.stringify(capture105()));
 assert(valid105(saved));saved.state.favorite=[10,1,2];assert(!valid105(saved));
 saved.state.favorite=[0,3,0];assert(restore105(saved));assert(play105.lamp);
 for(const [,hour,w] of scenes107){scene107(hour,w);assert(Math.abs(hour107()-hour)<1e-5);assert.equal(weather9,w)}
 for(const [p,h] of [6,8,10,13,16,18,21,23].entries()){clock104(h);assert.equal(period107(),p)}
 quality6='eco';cap105=60;idle106=due105=0;let n=0;
 for(let i=0;i<240;i++)if(!skip105(30000+i*1000/120))n++;
 assert(Math.abs(n-60)<=1);assert.equal(pixelLimit6(true),209000);assert.equal(tier103(),0);
 quality6=oldQuality;cap105=oldCap;due105=0;
 assert(survey107.size===12);
 clock104(2);assert(!active103(student103));clock104(7);assert(!active103(student103)||!prefs103.weekend);
 pos.x=1.44;pos.z=55.88;pos.yaw=PI/2;resetFeet81();assert(vault107());jump81(4900);
 assert(fall81< -7);
 for(let i=0;i<55;i++){if(i>12&&i<31)move(.093,0);tickFeet81(.02)}
 assert(pos.x>2.6&&!fall81);

 for(const i of survey107){
  const eye=observation9(i);stream102(eye,null,null);
  for(const block of live102)if(block.data)for(const m of block.data.values())assert(m.data.every(Number.isFinite));
 }
 go(0);start105(11);go(8);assert(spawn(0));finish105();assert(passenger101);
 const bike=vehicle;park(false);board(bike);assert(passenger101);cancel105();assert(!passenger101);
 assert(restore105(state));
 console.log('V10.7 door, save, 4 scenes, 8 periods, 12 survey views, eco cap and school passenger passed')
}
let stopped7=false;
go(0);
for(let frame=0;frame<2400;frame++){
 tickTraffic7(.05);
 for(const v of traffic7){
  assert(Number.isFinite(v.x+v.z+v.yaw+v.v));
  if(v.wait>0&&v.v<.1)stopped7=true;
 }
}
assert(stopped7,'Angkot stops near school');
console.log({tiles:root7.children.length,vertices:total7,traffic:traffic7.length,stopped7});
for(let rr=0;rr<2;rr++){
 if(!rr){go(0);board(fleet[0]);pilotToggle()}else startVida();
 let s=0,top=0,under=0,dist=0,last=null,blocked=0;const collisions=[];
 for(;pilot&&s<30000;s++){
 let a={...pos};drive(.02,0,0);dist+=Math.hypot(a.x-pos.x,a.z-pos.z);
 if(abs(pos.x+24)<4&&abs(pos.z+241)<5){if(pos.deck)top++;else under++}
 if(!usableRoad(pos.x,pos.z,.32)){blocked++;if(!last||Math.hypot(last[0]-pos.x,last[1]-pos.z)>6){last=[pos.x,pos.z];collisions.push(last.map(Math.round))}}
 assert(Number.isFinite(here5())&&Number.isFinite(pos.yaw))
 }
 console.log({rr,s,dist,top,under,blocked,collisions:collisions.slice(0,20),end:[pos.x,pos.z]});assert(!pilot && !blocked);assert(dist>(rr?1500:942));if(rr)assert(top&&under);
}
`, {timeout:90000,filename:'routes.js'});
