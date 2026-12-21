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
const scope={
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
