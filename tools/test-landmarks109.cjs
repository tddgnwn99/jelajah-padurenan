/* Offline actual source test (Node): node tools/test-landmarks109.cjs */
const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path');
const at=p=>path.join(__dirname,'../docs',p),read=p=>JSON.parse(zlib.gunzipSync(fs.readFileSync(at('data108/'+p+'.json.gz'))));
const env=require(at('environment108.js')),network=require(at('fusion108-network.js')),landmarks=require(at('landmarks109.js'));
const f=network.Fusion108;f.sourceEverywhere=true;f.setSources(read('network'),read('terrain'),read('environment'),env.parseEnvironment108);f.enabled=true;
const api=landmarks.createLandmarks109(f);
assert.equal(api.rows.length,221);assert.equal(new Set(api.rows.map(p=>p.id)).size,221);
assert.equal(api.get("approach:mosque").sourceId,"439090947");assert.ok(api.get("approach:school").accessDistance===0);
assert.equal(api.get('approach:vida').sourceId,'573343610');assert.equal(api.get('approach:pangkalan2').sourceId,'264713255');
assert.equal(api.get('osm-node:12334118423').name,'Masjid At Taqwa');
assert.equal(api.rows.filter(p=>p.kind==='parking').length,0);
const a=f.nearestRoad(0,0,100),target=api.get('osm-node:12334118423');
assert.equal(api.navigate(0,0,target.id).status,'start_offroad');
assert.equal(api.navigate(a.x,a.z,target.id).status,'route');
assert.equal(api.navigate(target.roadX,target.roadZ,target.id).status,'arrived');
assert(api.interact(target.roadX,target.roadZ,target.id,0));assert(!api.interact(target.roadX,target.roadZ,target.id,5));
assert(!api.interact(0,0,target.id,0));assert(!api.get('unknown'));
console.log('PASS',api.rows.length,'source destinations; route / arrival / offroad / speed / no invented parking');
