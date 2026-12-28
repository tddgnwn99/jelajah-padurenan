'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib');
require('../docs/environment108.js');const {Fusion108}=require('../docs/fusion108-network.js'),M=require('../docs/map109.js');
const raw=n=>JSON.parse(zlib.gunzipSync(fs.readFileSync('docs/data108/'+n+'.json.gz')));
Fusion108.enabled=true;Fusion108.sourceEverywhere=true;Fusion108.setSources(raw('network'),raw('terrain'),raw('environment'),globalThis.parseEnvironment108,raw('supplement-ml'));
assert.equal(M.landing(Fusion108,5000,0).ok,false);assert.equal(M.landing(Fusion108,Infinity,0).ok,false);
const labels=M.labels(Fusion108,3210.8,1647,.65,844,390,t=>t.length*6);
assert.ok(labels.length>0);assert.ok(labels.every(p=>Fusion108.network.edges.some(e=>e.name===p.name)));
const overview=M.labels(Fusion108,0,0,.04,680,450,t=>t.length*6);assert.ok(overview.length>0);
const probes=[[-360,-138],[3210.8,1647],[4348.6,730.85],[0,0]];
let good=0;for(const [x,z] of probes){const q=M.landing(Fusion108,x,z);if(q.ok){good++;assert.ok(Math.hypot(q.x,q.z)+.65<=5000);assert.ok(!Fusion108.sourceBuildingCollision(q.x,q.z,.65));assert.ok(!M.waterBlocked108(Fusion108.environment.raw,q.x,q.z,.65));assert.ok(q.distance<=120);if(q.distance>.05)assert.ok(Fusion108.usableRoad(q.x,q.z,.65));}}
assert.ok(good>=2);
let exactGround=null;for(let x=3150;x<=3270&&!exactGround;x+=5)for(let z=1590;z<=1710&&!exactGround;z+=5){const q=M.landing(Fusion108,x,z);if(q.ok&&q.distance===0&&!q.road)exactGround=q}
assert.ok(exactGround,'actual clear ground candidate');assert.equal(M.landing(Fusion108,exactGround.x,exactGround.z).distance,0);
let building=null;for(const tile of Fusion108.environment.tiles.values()){for(const b of tile.buildings){const [x,z]=b.p[0];if(Math.hypot(x,z)<4900&&Fusion108.sourceBuildingCollision(x,z,.65)){building={x,z};break}}if(building)break}
assert.ok(building,'actual mapped collision footprint');const b=M.landing(Fusion108,building.x,building.z);assert.ok(!b.ok||b.distance>.05,'building exact landing forbidden');
let water=null;const source=Fusion108.environment.raw;for(const [,kind,flat] of source.areas){if(!/water|riverbank|wetland/i.test(kind))continue;const x=flat[0]/source.scale,z=flat[1]/source.scale;if(Math.hypot(x,z)<4900&&M.waterBlocked108(source,x,z,.65)){water={x,z};break}}
assert.ok(water,'actual mapped water edge');const w=M.landing(Fusion108,water.x,water.z);assert.ok(!w.ok||w.distance>.05,'water exact landing forbidden');
assert.equal(M.landing(Fusion108,3210.8,1647,()=>true).ok,false);
assert.ok(M.waterBlocked108({scale:1,areas:[[1,'water',[0,0,10,0,10,10,0,10]]],waterways:[]},5,5));assert.ok(!M.waterBlocked108({scale:1,areas:[[1,'water',[0,0,10,0,10,10,0,10]]],waterways:[]},15,15));
console.log('PASS actual source named-road labels + bounded safe map teleport',JSON.stringify({labels:labels.map(x=>x.name),overview:overview.map(x=>x.name),successfulProbes:good}));
