'use strict';
const fs=require('fs'),zlib=require('zlib'),assert=require('node:assert/strict');
globalThis.THREE=require('../docs/vendor/three.min.js');
require('../docs/environment108.js');const {Fusion108,localRoads}=require('../docs/fusion108-network.js');
const read=n=>JSON.parse(zlib.gunzipSync(fs.readFileSync('docs/data108/'+n+'.json.gz')));
const net=read('network'),dem=read('terrain'),osm=read('environment'),ml=read('supplement-ml');
Fusion108.enabled=true;Fusion108.sourceEverywhere=true;Fusion108.setSources(net,dem,osm,globalThis.parseEnvironment108,ml);
assert.ok(Fusion108.supplement?.all?.length>0,Fusion108.supplementError||'No supplemental polygons');
const sup=Fusion108.supplement,c=sup.counts;
assert.equal(c.input,424);assert.ok(c.accepted>0&&c.accepted<=424&&c.Vida>0&&c.Pangkalan2>0);
assert.equal(Fusion108.environment.stats.sourceBuildings,osm.buildings.length,'OSM source count mutated');
assert.equal(Fusion108.environment.stats.mlBuildings,c.accepted);
assert.equal(Fusion108.supplementEnabled,true);
const actual=()=>[[-360,-138],[3210.8,1647],[4348.6,730.85]].map(([x,z])=>{const a=Fusion108.laneMatch(0,0,512),b=Fusion108.laneMatch(x,z,512);return Fusion108.route(a.x,a.z,b.x,b.z,.35).length});
const routesOn=actual();assert.ok(routesOn[0]>0&&routesOn[1]>0,'Vida/Pangkalan route unavailable');
let roadSamples=0;const seen=new Set();
for(const b of sup.all){
 assert.ok(b.id<0&&b.flags===17&&b.ml);
 const p=b.p[0];assert.ok(Fusion108.occupied(p[0],p[1],.02),'Visible ML lacks collider');
 for(const e of localRoads(Fusion108.network,b.cx,b.cz,45)){
  if(seen.has(e.id)||e.flags&12)continue;seen.add(e.id);
  for(const t of [0,.25,.5,.75,1]){
   roadSamples++;assert.equal(Fusion108.supplementCollision(e.ax+e.dx*t,e.az+e.dz*t,.65),false,'ML blocks existing road '+e.way)
  }
 }
}
assert.ok(roadSamples>100);
assert.equal(Fusion108.setSupplementEnabled(false),true);
assert.equal(Fusion108.environment,Fusion108.baseEnvironment);assert.equal(Fusion108.collisionTiles,Fusion108.baseCollisionTiles);
const routesOff=actual();assert.deepEqual(routesOff,routesOn,'ML altered existing reachable graph');
for(const b of sup.all){const p=b.p[0];assert.equal(Fusion108.occupied(p[0],p[1],.02),false,'Hidden ML collision still active')}
const b=sup.all[0],p=b.p[0];assert.equal(Fusion108.setSupplementEnabled(true,[{x:p[0],z:p[1],r:.2}]),false);assert.equal(Fusion108.supplementEnabled,false);
assert.equal(Fusion108.setSupplementEnabled(true,[{x:0,z:0,r:1}]),true);
assert.equal(Fusion108.occupied(p[0],p[1],.02),true);
const out={input:c.input,accepted:c.accepted,pockets:{Vida:c.Vida,Pangkalan2:c.Pangkalan2},counts:c,roadSamples,routesOn,routesOff,baseSource:osm.buildings.length,mlIds:sup.all.slice(0,6).map(b=>b.id),collisionToggle:'passed'};
console.log('Actual supplemental roofprint QA',JSON.stringify(out));fs.mkdirSync('_qa',{recursive:true});fs.writeFileSync('_qa/supplement-ml.json',JSON.stringify(out,null,2));
