'use strict';
const fs=require('fs'),zlib=require('zlib'),assert=require('node:assert/strict');
require('../docs/environment108.js');require('../docs/fusion108-network.js');require('../docs/fusion108-life.js');
const read=n=>JSON.parse(zlib.gunzipSync(fs.readFileSync('docs/data108/'+n+'.json.gz')));
const fusion=globalThis.Fusion108,lifeFactory=globalThis.makeSourceLife108,{motor,allowed}=globalThis.SourceLife108Pure;
fusion.enabled=true;fusion.sourceEverywhere=true;fusion.setSources(read('network'),read('terrain'),read('environment'),globalThis.parseEnvironment108);
const results=[];
for(const [label,x,z] of [['K Teknik',-.433,33.633],['Vida',-360,-138],['Pangkalan 2',3210.8,1647],['Mirah 4',4348.6,730.85]]){
 const life=lifeFactory(fusion,{retained:(a,b,r)=>Math.hypot(a-5.75,b+1.2)<18+r});
 const ctx={player:{x,z,radius:1},fleet:[],traffic:true,people:true,eco:true};
 const start=Date.now();let peak=0,peakBike=0,peakFoot=0,move=0;const tracks=new Map();
 for(let n=0;n<600;n++){
  life.update(.05,ctx);peak=Math.max(peak,life.actors.length);peakBike=Math.max(peakBike,life.stats.bikes);peakFoot=Math.max(peakFoot,life.stats.walkers);
  assert.ok(life.actors.length<=4);
  for(const a of life.actors){
   assert.ok(Math.hypot(a.x-x,a.z-z)>1+(a.kind==='bike'?.76:.27),'player overlap');
   if(a.kind==='bike'){assert.ok(motor(a.e)&&allowed(a.e,a.dir));assert.ok(fusion.usableRoad(a.x,a.z,.52),'motor off source road')}
   else assert.ok(fusion.roadClear(a.x,a.z,.32),'foot on source road');
   assert.equal(fusion.sourceBuildingCollision(a.x,a.z,a.kind==='bike'?.52:.32),false);
   const old=tracks.get(a.uid);if(old)move+=Math.hypot(a.x-old[0],a.z-old[1]);tracks.set(a.uid,[a.x,a.z]);
  }
 }
 if(peak>0)assert.ok(move>0,'No movement among placed actors at '+label);
 // A narrow/no-clearance pocket must safely have no actor rather than force one.
 if(peak>0)assert.ok(life.stats.checks>0);
 results.push({label,peak,peakBike,peakFoot,checks:life.stats.checks,move:Number(move.toFixed(2)),transitions:life.stats.transitions,blocked:life.stats.blocked,elapsedMs:Date.now()-start});
 ctx.traffic=false;ctx.people=false;life.update(.05,ctx);assert.equal(life.actors.length,0);assert.equal(life.hit(x,z,1),false)
}
assert.ok(results.filter(r=>r.peakBike>0).length>=2&&results.reduce((a,b)=>a+b.move,0)>10,'Insufficient source-safe actor activity');
console.log('Actual source ambient graph, clearance, cap, movement and toggles:',JSON.stringify(results));
fs.mkdirSync('_qa',{recursive:true});fs.writeFileSync('_qa/source-life.json',JSON.stringify(results,null,2));
