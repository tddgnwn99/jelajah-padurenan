'use strict';
// Fixture values are deliberately synthetic and are never shipped as map data.
const assert=require('node:assert/strict');
const {importData,project,unproject,clip,makeDEM,C}=require('./import108.cjs');
const p=project(-6.33,106.99),q=unproject(...p);
assert.ok(Math.abs(q[0]+6.33)<1e-8&&Math.abs(q[1]-106.99)<1e-8);
assert.ok(Math.abs(clip([-6000,0],[6000,0])[1]-11/12)<1e-9);
assert.equal(clip([6000,0],[7000,0]),null);
const dem={lat0:C.lat-.1,lon0:C.lon-.1,latStep:.1,lonStep:.1,width:3,height:3,values:[10,12,14,16,18,20,22,24,26],source:{license:'TEST ONLY',datum:'TEST',url:'fixture'}};
assert.ok(Math.abs(makeDEM(dem).sample(C.lat,C.lon)-18)<1e-8);
const LL=(x,z)=>{const [lat,lon]=unproject(x,z);return {lat,lon}};
const way=(id,nodes,coords,tags={})=>({type:'way',id,nodes,geometry:coords.map(a=>LL(...a)),tags:{highway:'residential',...tags}});
const osm={osm3s:{timestamp_osm_base:'TEST'},elements:[
 way(1,[1,2],[[-6000,0],[6000,0]],{oneway:'-1',width:'3'}),
 way(2,[2,3],[[6000,0],[4000,100]],{bridge:'yes',layer:'1'}),
 way(3,[4,5,6],[[0,0],[200,200],[200,400]],{surface:'paved'}),
 way(4,[6,7],[[200,400],[800,800]],{oneway:'yes'}),
]};
const result=importData(osm,dem);
assert.equal(result.edges.length,4);
assert.ok(result.coverage.activationBlocked);
assert.equal(result.coverage.counts.bridgeTunnel,1);
assert.equal(result.coverage.demMissing,0);
assert.equal(result.edges[0].direction,-1);
assert.equal(result.edges[0].tags.width,'3');
assert.equal(result.edges[2].b,result.edges[3].a);
assert.ok(result.edges.every(e=>e.profile.every(([x,y,z])=>Math.hypot(x,z)<=5000+1e-6)));
assert.throws(()=>importData({...osm,remark:'timeout'},dem),/partial extract/);
assert.throws(()=>importData(osm,{...dem,source:{}}),/provenance/);
assert.throws(()=>importData(osm,{...dem,values:[null,null,null,null,null,null,null,null,null]}),/origin/);
// Explicit qualitative mode, no DEM. Unknown is null, not zero.
const roads=importData(osm,null);
assert.equal(roads.edges.length,5);
assert.ok(roads.coverage.activationBlocked);
assert.equal(roads.coverage.elevationMode,'qualitative-road-only');
assert.ok(roads.edges.every(e=>e.profile.every(p=>p[1]===null)));
const grade={'3:1':{source:'TEST ONLY qualitative observation',points:[[0,2],[1,1]]}};
const visual=importData(osm,null,grade);
const edge=visual.edges.find(e=>e.id==='3:1');
assert.equal(edge.gradeStatus,'illustrative-sourced');
assert.equal(edge.profile[0][1],2);
assert.equal(edge.profile.at(-1)[1],1);
assert.throws(()=>importData(osm,null,{'999:1':grade['3:1']}),/Unmatched/);
assert.throws(()=>importData(osm,null,{'3:1':grade['3:1'],'3:2':{source:'TEST',points:[[0,5],[1,1]]}}),/junction mismatch/);
console.log('V10.8 candidate tests passed (synthetic fixtures only).');
