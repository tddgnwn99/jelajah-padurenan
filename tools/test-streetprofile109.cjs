'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib');
require('../docs/streetprofile109-data.js');const P=require('../docs/streetprofile109.js'),{parseNetwork}=require('../docs/fusion108-network.js'),{roadSurface108}=require('../docs/fusion108-render.js');
const records=globalThis.STREET_PROFILE109_DATA;assert.equal(records.length,69);assert.equal(P.streetProfileCount109(),69);
const n=parseNetwork(JSON.parse(zlib.gunzipSync(fs.readFileSync('docs/data108/network.json.gz'))));assert.equal(n.edges.length,76590);
const counts={};let pieces=0,profiles=0;
for(const r of records){
 const tx=Math.floor(r.x/256),tz=Math.floor(r.z/256),rect={x0:tx*256,x1:(tx+1)*256,z0:tz*256,z1:(tz+1)*256};
 const surface=roadSurface108(n,[rect],rect,tx,tz,true);
 const matched=surface.pieces.filter(q=>String(q.e.way)===r.way&&q.p.every(v=>Math.hypot(v[0]-r.x,v[2]-r.z)<=60));
 for(const q of matched){const p=P.streetProfile109Polygon(q.e,q.p);if(!p)continue;assert.equal(p.way,String(q.e.way));assert.ok(q.p.every(v=>Math.hypot(v[0]-p.x,v[2]-p.z)<=60.000001));assert.equal(P.streetProfile109Polygon({...q.e,way:'999999999999999999'},q.p),null);assert.equal(P.streetProfile109Polygon({...q.e,flags:12},q.p),null);const paint=P.streetProfile109Paint(p,q.paint);if(q.paint.localDirt){assert.deepEqual(paint,q.paint);continue}assert.equal(paint.streetProfile,p.surface);counts[p.surface]=(counts[p.surface]||0)+1;pieces++}
 if(matched.length)profiles++;
}
assert.ok(profiles>=45&&pieces>100);for(const k of ['asphalt','concrete','interlock','dirt'])assert.ok(counts[k]>0,'No actual source pieces '+k);
console.log('PASS actual source audit-bounded material polygons, same way/radius/flags/geometry unchanged',JSON.stringify({profiles,pieces,counts,edges:n.edges.length}));
