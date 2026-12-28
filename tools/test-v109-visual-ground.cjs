'use strict';
const fs=require('node:fs'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const H=require('../docs/handling109.js');
require('../docs/environment108.js');require('../docs/fusion108-network.js');
const read=n=>JSON.parse(zlib.gunzipSync(fs.readFileSync('docs/data108/'+n+'.json.gz')));
const F=globalThis.Fusion108;F.enabled=true;F.sourceEverywhere=true;F.setSources(read('network'),read('terrain'),read('environment'),globalThis.parseEnvironment108,read('supplement-ml'));
let total=0,road=0,terrain=0;
const at=(x,z)=>F.height(x,z,()=>0);
for(const [a,b] of [[0,0],[-360,-138],[3210.8,1647],[0,255],[254,254]]){
 for(let i=-24;i<=24;i+=.5)for(let k=-24;k<=24;k+=.5){
  const x=a+i,z=b+k;if(Math.hypot(x,z)>4999)continue;
  const on=!F.roadClear(x,z,0),expected=at(x,z)+(on?.13:-.035),actual=H.visualGround(F.network,x,z,at);
  assert.ok(Math.abs(expected-actual)<1e-9,'visual road/terrain mismatch '+x+','+z);
  total++;if(on)road++;else terrain++;
 }
}
assert.ok(road>100&&terrain>100);
console.log('Actual source visual-support classification aligned with source road footprints',JSON.stringify({total,road,terrain}));
