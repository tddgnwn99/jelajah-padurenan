const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path');
const at=p=>path.join(__dirname,'../docs',p),read=p=>JSON.parse(zlib.gunzipSync(fs.readFileSync(at('data108/'+p+'.json.gz'))));
const env=require(at('environment108.js')),network=require(at('fusion108-network.js')),context=require(at('streetcontext109.js'));
const f=network.Fusion108;f.sourceEverywhere=true;f.setSources(read('network'),read('terrain'),read('environment'),env.parseEnvironment108);f.enabled=true;
const s=context.createStreetContext109(f),expected=[['573343298','','Jalan lingkungan'],['573343610','Jalan Tirta Utama','Jalan lokal'],['264713255','Jalan Pangkalan 2','Jalan penghubung'],['476405533','Jalan Mirah 4','Jalan permukiman']];
assert.equal(s.points.length,4);for(const [i,p] of s.points.entries()){assert.equal(p.way,expected[i][0]);assert.equal(p.sourceName,expected[i][1]);assert.equal(s.at(p.x,p.z).kind,expected[i][2]);assert.equal(f.nearestRoad(p.x,p.z,2).e.way,p.way)}
assert.equal(s.at(0,0),null);assert.equal(s.nearby(3210.8,1600)[0].id,'pangkalan2');assert.equal(s.nearby(0,4900).length,0);
const a=context.dock109(160,40,844,390,[{left:14,right:830,top:8,bottom:60}]);assert.equal(a.top,68);
const b=context.dock109(160,40,390,844,[{left:8,right:382,top:8,bottom:60},{left:8,right:382,top:65,bottom:108}]);assert.equal(b.top,116);
assert.equal(context.dock109(160,40,844,390,[{left:0,right:844,top:0,bottom:180}]),null);
assert(context.overlap109({left:10,right:30,top:10,bottom:30},{left:29,right:50,top:20,bottom:30}));
console.log('PASS actual source references and contextual road labels; no geometry change');
