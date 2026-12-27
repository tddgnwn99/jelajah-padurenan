'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib');
const {parseNetwork}=require('../docs/fusion108-network.js');
const {kteknikDirt109,kteknikSoilWeight109,terrainColor108Fusion,terrainStyle108Fusion,roadSurface108}=require('../docs/fusion108-render.js');
const raw=JSON.parse(zlib.gunzipSync(fs.readFileSync('docs/data108/network.json.gz')));
const n=parseNetwork(raw),local=n.edges.filter(kteknikDirt109),allWay=n.edges.filter(e=>String(e.way)==='573343298');
assert.ok(local.length>0&&local.length<allWay.length,'bounded K Teknik dirt expected');assert.ok(local.every(e=>e.kind==='living_street'&&!(e.flags&12)));
assert.equal(kteknikDirt109({...local[0],flags:12}),false);assert.equal(kteknikDirt109({...local[0],way:'other'}),false);
assert.equal(kteknikSoilWeight109(4,16),1);assert.equal(kteknikSoilWeight109(100,100),0);
assert.equal(terrainColor108Fusion(terrainStyle108Fusion(0x6c9ca9),4,16),0x6c9ca9);
const pieces=[];for(const tx of [-1,0])for(const tz of [-1,0]){const r={x0:tx*256,x1:(tx+1)*256,z0:tz*256,z1:(tz+1)*256};
const q=roadSurface108(n,[r],r,tx,tz,true);pieces.push(...q.pieces.filter(p=>p.paint.localDirt))}
assert.ok(pieces.length>0&&pieces.every(p=>kteknikDirt109(p.e)&&p.paint.kind===0&&p.paint.color===0x886044));
console.log('PASS K Teknik visual-only bounded local way and pigment/road pieces',JSON.stringify({localEdges:local.length,wayEdges:allWay.length,dirtPieces:pieces.length}));
