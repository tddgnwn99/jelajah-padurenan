'use strict';
const fs=require('node:fs'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const tags=require('../docs/buildingtags1010-data.js'),env=require('../docs/environment108.js');
const raw=JSON.parse(zlib.gunzipSync(fs.readFileSync('docs/data108/environment.json.gz'))),p=env.parseEnvironment108(raw),rows=[...p.tiles.values()].flatMap(q=>q.buildings||[]);
const matched=rows.filter(b=>env.sourceMaterial1010(b)?.roofMaterial);const counts={};for(const b of matched){const m=env.sourceMaterial1010(b);counts[m.roofMaterial]=(counts[m.roofMaterial]||0)+1;assert.ok(b.id>0&&!(b.flags&48));assert.ok(Number.isInteger(env.roofMaterialHex1010(b)))}
assert.equal(matched.length,1727);assert.equal(matched.filter(b=>!(b.flags&8)).length,1725);assert.deepEqual(counts,{tile:869,asbestos:838,tin:17,concrete:3});
assert.equal(env.sourceMaterial1010({id:matched[0].id,flags:16}),null);assert.equal(env.sourceMaterial1010({id:matched[0].id,flags:32}),null);
console.log('PASS exact OSM positive building ID material matches',JSON.stringify({matched:matched.length,renderEligible:1725,counts,originalMappedBuildings:p.stats.validBuildings}));
