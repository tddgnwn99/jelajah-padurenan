'use strict';
// Geographic diagnostics, read-only. Run from repository root.
const fs=require('node:fs'),assert=require('node:assert/strict'),zlib=require('node:zlib');
const read=k=>JSON.parse(zlib.gunzipSync(fs.readFileSync('docs/data108/'+k+'.json.gz')));
const N=require('../docs/fusion108-network.js'),g=N.parseNetwork(read('network')),terrain=read('terrain');
require('../docs/streetprofile109-data.js');require('../docs/roadtags1010-data.js');
const report={origin:[-6.3252614,106.9882698],northRotationDeg:15,radius:5000,edges:0,nodes:g.nodes.length,km:0,estimatedWidth:0,layerFlags:0,mappedSurface:0,missingTerrainSamples:0,perClass:{},byCell:{},profiles:STREET_PROFILE109_DATA.length};
const group=new Int32Array(g.nodes.length);group.fill(-1);
function root(v){while(group[v]>=0){const w=group[v];if(group[w]>=0)group[v]=group[w];v=w}return v}
function connect(a,b){a=root(a);b=root(b);if(a===b)return;if(group[a]>group[b])[a,b]=[b,a];group[a]+=group[b];group[b]=a}
const coord=(x,z)=>Math.floor(x/256)+':'+Math.floor(z/256);
const cell=(x,z)=>report.byCell[coord(x,z)]??={edgesByMidpoint:0,estimatedWidths:0,localProfiles:0,maxDSMGrade:0};
for(const p of STREET_PROFILE109_DATA)cell(p.x,p.z).localProfiles++;
for(const e of g.edges){
 const x=e.ax+e.dx*.5,z=e.az+e.dz*.5,t=cell(x,z);
 report.edges++;report.km+=e.length*.001;t.edgesByMidpoint++;
 report.perClass[e.kind]=(report.perClass[e.kind]||0)+1;
 if(e.flags&16){report.estimatedWidth++;t.estimatedWidths++}
 if(e.flags&12)report.layerFlags++;else connect(e.a,e.b);
 if(roadTags1010.lookup(e.way)?.surface)report.mappedSurface++;
 const a=N.sampleDSM(terrain,e.ax,e.az),b=N.sampleDSM(terrain,e.bx,e.bz);
 if(a==null||b==null)report.missingTerrainSamples++;
 else if(e.length>3)t.maxDSMGrade=Math.max(t.maxDSMGrade,Math.abs(b-a)/e.length);
}
report.weakComponentsNoLayers=group.filter(n=>n< -1).length;
report.largestWeakComponent=-Math.min(...group);
report.midpointCells=Object.keys(report.byCell).length;
assert.equal(report.edges,76590);assert.equal(report.estimatedWidth,76161);
const ref={...g,proximity:null};
for(let i=0;i<g.edges.length;i+=17){
 const e=g.edges[i],x=e.ax+Math.cos(i)*19,z=e.az+Math.sin(i)*19;
 for(const r of [3,20,44]){
  const a=N.nearest(g,x,z,r,0,()=>true,true),b=N.nearest(ref,x,z,r,0,()=>true,true);
  assert.equal(a?.d,b?.d);assert.equal(a?.e.id,b?.e.id);
  report.indexChecks=(report.indexChecks||0)+1
 }
}
const {byCell,...summary}=report;
console.log(JSON.stringify(summary));if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(report,null,2));
