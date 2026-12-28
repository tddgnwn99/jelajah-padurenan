// Reproduce and print the illustrative rows+metadata (stdout JSON).
const fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path'),at=p=>path.join(__dirname,'../docs',p),read=p=>JSON.parse(zlib.gunzipSync(fs.readFileSync(at('data108/'+p+'.json.gz'))));
const env=require(at('environment108.js'));require(at('streetprofile109-data.js'));require(at('illustrative1010.js'));const f=require(at('fusion108-network.js')).Fusion108;
f.sourceEverywhere=true;f.setSources(read('network'),read('terrain'),read('environment'),env.parseEnvironment108,read('supplement-ml'));
if(!f.illustrative)throw Error(f.illustrativeError);console.log(JSON.stringify({rows:f.illustrative.parsed.raw.buildings,meta:f.illustrative.meta}));
