'use strict';
const ranges106=[75,110,160,220],close106=[12,22,35,50],rates106=[30,45,60,60];
let bytes106=0,ready106=0,active106=0;
function applyLOD106(t,{out,counts}){
 const g=t.geometry;
 g.index.array.set(out);g.index.needsUpdate=true;t.userData.faces=counts;ready106++
}
function prep106(tiles){
 const queue=[];bytes106=ready106=0;
 for(const t of tiles.children){
  const g=t.geometry;
  bytes106+=g.attributes.position.array.byteLength+g.attributes.pigment.array.byteLength+(g.index?.array.byteLength||0);
  if(g.index&&g.index.count>300)queue.push(t)
 }
 queue.sort((a,b)=>b.position.lengthSq()-a.position.lengthSq());
 let worker=null,target=null;
 function idle(){
  if(!queue.length)return;
  const run=()=>{
   const t=queue.pop(),g=t.geometry;
   applyLOD106(t,sortFaces106(g.attributes.position.array,g.index.array,t.scale.x));idle()
  };
  if(window.requestIdleCallback)window.requestIdleCallback(run,{timeout:250});else setTimeout(run,42)
 }
 function next(){
  if(!queue.length){worker.terminate();return}
  target=queue.pop();
  const g=target.geometry,p=g.attributes.position.array.slice(),i=g.index.array.slice();
  worker.postMessage([p,i,target.scale.x],[p.buffer,i.buffer])
 }
 try{
  worker=new Worker('lod106.js?v=1071');
  worker.onerror=()=>{worker.terminate();if(target)queue.push(target);idle()};
  worker.onmessage=e=>{applyLOD106(target,e.data);next()};next()
 }catch{worker?.terminate();if(target)queue.push(target);idle()}
}
function lod106(t,dist,near){
 const a=t.userData.faces;
 if(!a)return;
 const old=t.userData.level??2,margin=2;
 const band=dist<near+(old===2?margin:0)?2:dist<near*2+(old===1?margin:0)?1:0;
 t.userData.level=band;t.geometry.setDrawRange(0,a[band])
}
let idle106=0,lastSample106=0,history106=[],slowest106=0,zone106='';
function monitor106(now){
 if(!stats9||!lastSample106||now-lastSample106>950)history106.length=0;
 else if(now>lastSample106){
  history106.push(now-lastSample106);
  if(history106.length>240)history106.shift()
 }
 lastSample106=now
}
function meter106(){
 if(!history106.length)return '';
 const list=history106.slice().sort((a,b)=>b-a),n=Math.ceil(list.length/100);
 const low=Math.round(1000*n/list.slice(0,n).reduce((a,b)=>a+b,0));
 const ms=list.reduce((a,b)=>a+b,0)/list.length;
 if(list.length>28&&ms>slowest106){slowest106=ms;zone106=$('#placeName').textContent}
 return ' · 1% '+low+' · '+ms.toFixed(1)+' ms'+(gl?' · GL'+(gpu.webgl2?2:1)+' · '+active106+' mesh · '+(bytes106/1048576).toFixed(1)+' MiB statis':'')+(zone106?' · terberat '+zone106:'')
}
// Cache just the static minimap layers with a margin around the player.
let mapBase106=null;
function map106(g,sc,paint){
 let b=mapBase106;
 if(!b||b.sc!==sc||Math.hypot(pos.x-b.x,pos.z-b.z)*sc>69){
  const canvas=b?.canvas||document.createElement('canvas');
  canvas.width=canvas.height=608;
  const ctx=canvas.getContext('2d');
  ctx.setTransform(sc,0,0,sc,304-pos.x*sc,304-pos.z*sc);
  paint(ctx);b=mapBase106={canvas,sc,x:pos.x,z:pos.z}
 }
 g.drawImage(b.canvas,b.x-304/sc,b.z-304/sc,608/sc,608/sc)
}
let cached106=null;
function routeHUD106(){
 const a=cached106;
 if(!a||a.v!==vehicle||a.dest!==returning||a.path!==navPath||a.deck!==pos.deck||
    townTime-a.time>.72||(pos.x-a.x)**2+(pos.z-a.z)**2>9||a.path.length<3){
  const path=directions();
  cached106={v:vehicle,dest:returning,path,x:pos.x,z:pos.z,deck:pos.deck,time:townTime};
  return path
 }
 // The first point can reference the road graph. Replace it, never mutate it.
 navPath[0]=[pos.x,pos.z];return navPath
}
