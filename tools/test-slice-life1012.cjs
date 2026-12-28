'use strict';
// V10.12 component QA using exact live V10.11 data and Three.js; no browser or
// physical-device FPS claims. Full integration requires actual entry point QA.
const fs=require('fs'),path=require('path'),zlib=require('zlib'),crypto=require('crypto'),assert=require('assert/strict');
const dir=process.argv[2]||path.resolve(__dirname,'../docs');
const T=require(path.join(dir,'vendor/three.min.js'));
const N=require(path.join(dir,'fusion108-network.js')),E=require(path.join(dir,'environment108.js'));
require(path.join(dir,'streetprofile109-data.js'));require(path.join(dir,'streetprofile109.js'));
const I=require(path.join(dir,'infill108.js'));
const {padurenanSliceLife1012}=require('../docs/slice-life1012.js');
const raw=f=>JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(dir,'data108',f+'.json.gz'))));
const f=N.Fusion108;f.sourceEverywhere=true;f.enabled=true;
f.setSources(raw('network'),raw('terrain'),raw('environment'),E.parseEnvironment108,raw('supplement-ml'),'verified',raw('supplement-full1011'),'verified',raw('supplement-kt-guard1011'),'verified');
assert.equal(f.network.edges.length,76590);assert.equal(f.environment.stats.mlBuildings,51768);
const height=(x,z)=>N.sampleDSM(f.terrain,x,z)??0;
const clearance=(x,z,r)=>Math.hypot(x-5.75,z+1.2)>=18+r&&f.roadClear(x,z,r);
const nearest=(x,z)=>f.nearestRoad(x,z,30),building=(x,z,r)=>f.sourceBuildingCollision(x,z,r);
const points=[[0,32],[0,45],[110,-12],[140,50],[130,111],[215,135],[-95,126],[38,120],[77,-98],[-360,-138]];
const rows=[];
for(const mabar of [false,true]){
 if(mabar){assert.equal(f.setMabarCompatibility1010(true,[]).ok,true);assert.equal(f.environment.stats.mlBuildings,424)}
 const env=E.createEnvironment108(T,f.environment,height),infill=I.createInfill108(T,env,height,clearance,nearest,true,f.network);
 for(const [x,z] of points)for(const low of [true,false]){
  const run=()=>{const group=new T.Group();infill.add(group,x,z);const stats=padurenanSliceLife1012(T,group,env,height,clearance,nearest,building,x,z,low),mesh=group.getObjectByName('slice-life1012-local-gardens');let hash=null;
   assert.ok(stats.vertices<=stats.cap);assert.equal(stats.cap,low?2800:4500);assert.ok(stats.estimated);
   if(mesh){const p=mesh.geometry.getAttribute('position');assert.equal(p.count,stats.vertices);assert.equal(mesh.geometry.getAttribute('color').count,p.count);assert.equal(mesh.geometry.getAttribute('surfaceKind1010').count,p.count);
    for(let i=0;i<p.count;i++){assert.ok(Number.isFinite(p.getX(i)+p.getY(i)+p.getZ(i)));assert.ok(clearance(p.getX(i),p.getZ(i),0),'road/retained envelope overlap');assert.ok(!building(p.getX(i),p.getZ(i),0),'source footprint overlap')}
    hash=crypto.createHash('sha256').update(Buffer.from(p.array.buffer)).digest('hex');
   }
   for(const q of stats.checks){assert.ok(clearance(q.x,q.z,q.r+.2));assert.ok(!building(q.x,q.z,q.r+.28));}
   group.traverse(o=>{o.geometry?.dispose();o.userData?.ktTemporaryMaterial1010?.dispose()});return {stats,hash};
  };
  const a=run(),b=run();assert.equal(a.hash,b.hash,'unstable near geometry');assert.deepEqual(a.stats,b.stats);
  rows.push({mabar,x,z,quality:low?'eco':'mid',vertices:a.stats.vertices,canopies:a.stats.canopies,clusters:a.stats.clusters,planters:a.stats.planters,leafPatches:a.stats.leafPatches,hash:a.hash});
 }
 infill.dispose();env.dispose?.();
}
assert.ok(rows.filter(x=>x.vertices>0).length>=20,'too few visible source pilot points');
assert.ok(rows.filter(x=>x.x===-360).every(x=>x.vertices===0),'pilot spills into Vida');
console.log(JSON.stringify({source:'f43d16d exact graph, terrain and source footprint packs; source solo and legacy Mabar layers',status:'PASS',rows},null,2));
