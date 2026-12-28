'use strict';
const assert=require('node:assert/strict');
function run(fusion,extra=[]){
const lifeFactory=globalThis.makeSourceLife108,{motor,allowed,carAllowed,actorDiscs,vehicleDiscs,discsOverlap}=globalThis.SourceLife108Pure;
const results=[];
for(const [label,x,z] of [['K Teknik',-.433,33.633],['Vida',-360,-138],['Pangkalan 2',3210.8,1647],['Mirah 4',4348.6,730.85],...extra]){
 const life=lifeFactory(fusion,{retained:(a,b,r)=>Math.hypot(a-5.75,b+1.2)<18+r});
 const ctx={player:{x,z,radius:1},fleet:[],traffic:true,people:true,eco:true};
 const start=Date.now();let peak=0,peakBike=0,peakCar=0,peakFoot=0,move=0,carMove=0,carTransitions=0;const tracks=new Map();
 for(let n=0;n<1000;n++){
  life.update(.05,ctx);peak=Math.max(peak,life.actors.length);peakBike=Math.max(peakBike,life.stats.bikes);peakCar=Math.max(peakCar,life.stats.cars);peakFoot=Math.max(peakFoot,life.stats.walkers);
  assert.ok(life.actors.length<=6&&life.stats.bikes+life.stats.cars<=3&&life.stats.cars<=1&&life.stats.walkers<=3);
  const actor=life.actors;
  for(let i=0;i<actor.length;i++){
   const a=actor[i],body=actorDiscs(a);assert.ok(!discsOverlap(body,[{x,z,r:1}]),'player overlap');
   if(a.kind==='car'){
    assert.ok(carAllowed(a.e,a.dir),'car illegal edge');
    for(const p of vehicleDiscs(a,a.type)){assert.ok(fusion.usableRoad(p.x,p.z,p.r),'car body off source road');assert.equal(fusion.sourceBuildingCollision(p.x,p.z,p.r),false,'car body source/ML collision');}
   }else if(a.kind==='bike'){
    assert.ok(motor(a.e)&&allowed(a.e,a.dir));assert.ok(fusion.usableRoad(a.x,a.z,.52),'motor off source road');assert.equal(fusion.sourceBuildingCollision(a.x,a.z,.52),false)
   }else{assert.ok(fusion.roadClear(a.x,a.z,.32),'foot on source road');assert.equal(fusion.sourceBuildingCollision(a.x,a.z,.32),false)}
   for(let j=i+1;j<actor.length;j++){const b=actor[j];assert.ok(!discsOverlap(body,actorDiscs(b)),'actor overlap');if(a.kind==='bike'&&b.kind==='bike'&&(a.e.width<3.2||b.e.width<3.2)&&a.e.way===b.e.way)assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>=36,'duplicate nearby scooter on narrow way at '+label);}
   const old=tracks.get(a.uid);
   if(old){const d=Math.hypot(a.x-old.x,a.z-old.z);move+=d;assert.ok(d<.65,'actor position jump '+a.kind);assert.ok(Math.abs(Math.atan2(Math.sin(a.yaw-old.yaw),Math.cos(a.yaw-old.yaw)))<.20,'actor snapped yaw '+a.kind);if(a.kind==='car'){carMove+=d;assert.ok(d<.65,'car teleported');assert.ok(Math.abs(Math.atan2(Math.sin(a.yaw-old.yaw),Math.cos(a.yaw-old.yaw)))<.06,'car snapped yaw');if(a.e.id!==old.edge)carTransitions++;}}
   tracks.set(a.uid,{x:a.x,z:a.z,yaw:a.yaw,edge:a.e.id})
  }
 }
 if(peak>0)assert.ok(move>0,'No movement among placed actors at '+label);
 results.push({label,peak,peakBike,peakCar,peakFoot,checks:life.stats.checks,move:+move.toFixed(2),carMove:+carMove.toFixed(2),carTransitions,transitions:life.stats.transitions,blocked:life.stats.blocked,elapsedMs:Date.now()-start});
 ctx.traffic=false;ctx.people=false;life.update(.05,ctx);assert.equal(life.actors.length,0);assert.equal(life.hit(x,z,1),false)
}
console.log('Actual source car/ambient QA',JSON.stringify(results));
assert.ok(results.filter(r=>r.peakBike>0).length>=2&&results.reduce((a,b)=>a+b.move,0)>10,'Insufficient source-safe actor activity');
assert.ok(results.some(r=>r.peakCar>0&&r.carMove>3),'No moving car at any tested point');
return results
}

function syntheticTraffic(){
 const {vehicleDiscs,actorDiscs,discsOverlap}=globalThis.SourceLife108Pure;
 const nodes=Array.from({length:17},()=>({out:[]})),edges=[];
 for(let i=0;i<16;i++){const e={id:i,a:i,b:i+1,ax:-160+i*20,az:0,bx:-140+i*20,bz:0,dx:20,dz:0,length:20,kind:'residential',width:8,flags:0,way:'synthetic-test'};edges.push(e);nodes[i].out.push({e,dir:1});nodes[i+1].out.push({e,dir:-1})}
 const tiles=new Map([['-1:0',edges],['0:0',edges]]),fusion={ready:true,enabled:true,network:{nodes,tiles},open:()=>true,usableRoad:(x,z,r)=>Math.abs(z)+r<=4.0001&&Math.abs(x)+r<=160,roadClear:(x,z,r)=>Math.abs(z)-r>4};
 const life=globalThis.makeSourceLife108(fusion),ctx={player:{x:0,z:12,radius:.6},fleet:[],traffic:true,people:false,eco:true};
 let car;for(let i=0;i<400;i++){life.update(.05,ctx);car=life.actors.find(a=>a.kind==='car');if(car)break}
 assert.ok(car,'synthetic wide graph did not place car');
 const uid=car.uid,block={type:4,yaw:car.yaw,x:car.x+Math.sin(car.yaw)*8,z:car.z-Math.cos(car.yaw)*8};
 ctx.fleet=[block];let stopped=false,travel=0;
 for(let i=0;i<500;i++){const a=life.actors.find(a=>a.uid===uid),p={x:a.x,z:a.z};life.update(.05,ctx);const b=life.actors.find(a=>a.uid===uid);assert.ok(b);travel+=Math.hypot(b.x-p.x,b.z-p.z);assert.ok(!discsOverlap(actorDiscs(b),vehicleDiscs(block,block.type)),'car body hit parked fleet');if(b.brake&&b.vel===0&&Math.hypot(b.x-block.x,b.z-block.z)<8)stopped=true}
 assert.ok(stopped&&travel>.2,'did not stop before actual parked fleet envelope');
 ctx.fleet=[];ctx.eco=false;ctx.people=true;for(let i=0;i<100;i++)life.update(.05,ctx);assert.ok(life.stats.bikes+life.stats.cars<=5&&life.stats.cars<=1&&life.stats.walkers<=5);ctx.eco=true;life.update(.05,ctx);assert.ok(life.actors.length<=6&&life.stats.bikes+life.stats.cars<=3);
 const stalled=life.actors.find(a=>Math.hypot(a.x-ctx.player.x,a.z-ctx.player.z)>12);assert.ok(stalled,'fixture requires distant actor');stalled.stalled=9;ctx.visible=()=>true;life.update(.05,ctx);assert.ok(life.actors.includes(stalled),'visible actor recycled');stalled.stalled=9;ctx.visible=()=>false;life.update(.05,ctx);assert.ok(!life.actors.includes(stalled),'offscreen stalled actor retained');assert.ok(life.stats.recycled>0);
 console.log('Synthetic vehicle body/parked fleet/quality caps/offscreen stall recycling PASS');
}


const fs=require('node:fs'),zlib=require('node:zlib');
require('../docs/environment108.js');require('../docs/fusion108-network.js');require('../docs/fusion108-life.js');
syntheticTraffic();
const read=n=>JSON.parse(zlib.gunzipSync(fs.readFileSync('docs/data108/'+n+'.json.gz')));
const fusion=globalThis.Fusion108;
fusion.enabled=true;fusion.sourceEverywhere=true;fusion.setSources(read('network'),read('terrain'),read('environment'),globalThis.parseEnvironment108,read('supplement-ml'),'verified',read('supplement-full1011'),'verified',read('supplement-kt-guard1011'),'verified');assert.equal(fusion.fullSupplementCount1011,51104);
const edges=fusion.network.edges.filter(e=>SourceLife108Pure.carMotor(e)&&e.length>20&&Math.hypot((e.ax+e.bx)/2,(e.az+e.bz)/2)<4700).sort((a,b)=>b.width-a.width||b.length-a.length),seen=new Set(),extra=[];
for(const e of edges){if(seen.has(e.way))continue;seen.add(e.way);const x=(e.ax+e.bx)/2,z=(e.az+e.bz)/2;if(!fusion.usableRoad(x,z,1))continue;extra.push([e.name||('OSM '+e.way),x,z]);if(extra.length>=6)break}
assert.ok(extra.length>=3,'actual source does not contain enough legal wide sample roads');
const results=run(fusion,extra);
fs.mkdirSync('_qa',{recursive:true});fs.writeFileSync('_qa/source-life.json',JSON.stringify({actualWidePoints:extra,results},null,2));
