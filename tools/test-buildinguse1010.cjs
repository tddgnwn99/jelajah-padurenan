'use strict';
const fs=require('node:fs'),zlib=require('node:zlib'),assert=require('node:assert/strict');
require('../docs/buildingtags1010-data.js');const use=require('../docs/buildinguse1010-data.js'),env=require('../docs/environment108.js');
const raw=JSON.parse(zlib.gunzipSync(fs.readFileSync('docs/data108/environment.json.gz'))),p=env.parseEnvironment108(raw),rows=[...p.tiles.values()].flatMap(q=>q.buildings||[]);
const matched=rows.filter(b=>env.sourceUse1010(b)),counts={};for(const b of matched){const m=env.sourceUse1010(b);assert.ok(b.id>0&&!(b.flags&48));const k=env.observedBuildingClass1010(b);counts[k]=(counts[k]||0)+1;}
assert.equal(matched.length,1980);assert.equal(matched.filter(b=>!(b.flags&8)).length,1969);assert.equal(matched.filter(b=>!!env.sourceUse1010(b).name).length,233);
assert.equal(env.sourceUse1010({id:matched[0].id,flags:16}),null);assert.equal(env.sourceUse1010({id:matched[0].id,flags:32}),null);
console.log('PASS exact positive OSM use/amenity/name tags',JSON.stringify({matched:1980,renderEligible:1969,named:233,counts,originalMappedBuildings:p.stats.validBuildings}));
