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
const files=resources.filter(s=>s.endsWith('.js'));
assert(files.length>=1);
const element={getContext:()=>({}),append(){},insertBefore(){},children:[],dataset:{},classList:{toggle(){}},style:{}};
const files8=['stylo8','studio8'].map(name=>{
 const data=readFileSync(path.join(folder,name+'.glb.gz'));
 assert(data.length<300000);
 return new Uint8Array(require('node:zlib').gunzipSync(data)).buffer
});
const scope={files8,
  console,assert,innerWidth:1363,innerHeight:936,devicePixelRatio:1,
  requestAnimationFrame(){},addEventListener(){},
  document:{querySelectorAll:()=>[],body:element,querySelector:()=>element,createElement:()=>element}
};
scope.window=scope;
Object.assign(globalThis,scope);
for(const file of files)vm.runInThisContext(read(file),{filename:file,timeout:8000});
vm.runInThisContext(`
console.time('generate');generate();console.timeEnd('generate');
let N=0;for(let b of cells.values()){assert(b.data.every(Number.isFinite));assert.equal(b.mat.length*10,b.data.length);N+=b.used}
console.log({N,mem:Math.round(process.memoryUsage().rss/1e6),lots:lots.length,segments:segments.length,models:models.length,places:places.length});
for(let i=0;i<=6;i++)for(let near of [true,false]){let m=vehicleMesh(i,i<5,near,false);assert(m.every(Number.isFinite));if(near)console.log(i,m.length/10)}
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

for(const g of cells.values()){
 g.data=g.data.subarray(0,g.used*10);g.mat=g.mat.subarray(0,g.used);g.r*=1.42;
}
const root7=buildTiles7(new THREE.ShaderMaterial());
assert(root7 instanceof THREE.Group);
let total7=0;
for(const mesh of root7.children){
 const position=mesh.geometry.attributes.position;
 assert(position.array.every(Number.isFinite));
 assert.equal(position.count,mesh.geometry.attributes.pigment.count);
 assert(Number.isFinite(mesh.geometry.boundingSphere.radius));
 total7+=position.count;
}
assert.equal(total7,N*3);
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
