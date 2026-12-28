'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib'),path=require('node:path');
const at=p=>path.join(__dirname,'../docs',p),read=p=>JSON.parse(zlib.gunzipSync(fs.readFileSync(at('data108/'+p+'.json.gz'))));
const env=require(at('environment108.js'));require(at('streetprofile109-data.js'));require(at('illustrative1010-data.js'));require(at('illustrative1010.js'));require(at('supplement-height1010-data.js'));const network=require(at('fusion108-network.js'));
const crypto=require('node:crypto'),expected={"data108/network.json.gz":"83a01e63c5533ed2f213741f3e0abe853f161e09ee9e56ef6aa381ed6daa4ed9","data108/terrain.json.gz":"de7b1010e973bd4d7e8b3d591ee726b61f8f2c40d1110c61e1f76fe620e7583a","data108/environment.json.gz":"babf08c8764d7b97abd685a3f227e4ecdeaa4ffa4eb646a5a1d293d8d39974f3","data108/supplement-ml.json.gz":"29edb227dd70331eba588493a0825029e6c02fccc7afe06b30f6d18f6b80ec9f"};for(const [file,sha] of Object.entries(expected))assert.equal(crypto.createHash('sha256').update(fs.readFileSync(at(file))).digest('hex'),sha);
const ver=process.argv.includes('--fast')?'verified':process.argv.includes('--mismatch')?'mismatch':'unavailable';
const f=network.Fusion108;f.sourceEverywhere=true;f.setSources(read('network'),read('terrain'),read('environment'),env.parseEnvironment108,read('supplement-ml'),ver);f.enabled=true;
if(ver==='mismatch'){assert.equal(f.illustrative,null);assert.match(f.illustrativeError,/fingerprint changed/);assert.equal(f.setIllustrativeEnabled(true),false);console.log('PASS mismatch fails closed');process.exit(0)}
if(ver==='verified')assert(f.illustrative.counts.fingerprintsVerified);
assert.equal(f.illustrative?.all.length,401,f.illustrativeError);assert.equal(f.supplement.all.length,664);assert.equal(f.supplement.counts.google,463);assert.equal(f.supplement.counts.microsoft,201);assert.equal(f.supplement.counts.KTeknik,50);assert.equal(f.supplement.counts.temporalHeights,6);const rawH=new Map(read('supplement-ml').buildings.map(b=>[b[0],b[1]/10]));const changed=f.supplement.all.filter(b=>b.h!==rawH.get(b.id));assert.equal(changed.length,6);for(const b of changed){const q=globalThis.SUPPLEMENT_HEIGHT1010.accepted[b.id];assert(q);assert.equal(b.h,q.height_dm/10);assert.equal(b.previousEstimatedHeight1010,rawH.get(b.id));assert.equal(b.heightEvidence1010.year,2023);assert.equal(b.heightEvidence1010.resolutionM,4)}assert(f.legacySupplement1010.all.every(b=>b.h===rawH.get(b.id)));assert.equal(f.legacySupplement1010.all.length,424);
assert.equal(new Set(f.illustrative.all.map(b=>b.id)).size,401);
assert.equal(f.illustrativeEnabled,false);assert.equal(f.illustrative.counts.localK,8);assert.deepEqual(f.illustrative.parsed.raw.buildings,globalThis.ILLUSTRATIVE1010_DATA.rows);
const mass=f.illustrative.all,baseCount=f.baseEnvironment.stats.validBuildings;
assert.equal(f.environment.stats.validBuildings,baseCount+664);
assert(mass.every(b=>!f.occupied(b.cx,b.cz)));
for(const b of mass){assert.equal(b.flags,33);assert(b.illustrative);assert(b.id<=-7999999999999000);assert(b.p.length===4);assert(b.p.every(p=>Math.hypot(...p)<4990&&Math.hypot(p[0]-5.75,p[1]+1.2)>=(f.illustrative.meta.find(m=>m.id===b.id).date==='user-context'?26:85)));
 const e=network.localRoads(f.network,b.cx,b.cz,45);
 for(const road of e)for(let i=0;i<4;i++)assert(network.segmentGap108([road.ax,road.az],[road.bx,road.bz],b.p[i],b.p[(i+1)%4])>road.width/2+1.6-1e-7);
}
assert(!f.setIllustrativeEnabled(true,[{x:mass[0].cx,z:mass[0].cz,r:.4}]));assert(f.setIllustrativeEnabled(true));
assert.equal(f.environment.stats.illustrativeBuildings,401);assert.equal(f.environment.stats.validBuildings,baseCount+664+401);
for(const b of mass){assert(f.occupied(b.cx,b.cz));const t=f.environment.tiles.get(Math.floor(b.cx/256)+':'+Math.floor(b.cz/256));assert(t.buildings.includes(b))}
// Area centroids of concave source rings may lie outside. Pick a strict interior scanline midpoint.
function interior(b){const zs=[...new Set(b.p.map(p=>p[1]))].sort((a,b)=>a-b);let best=null,width=-1;for(let k=1;k<zs.length;k++){const z=(zs[k-1]+zs[k])/2,xx=[];for(let i=0;i<b.p.length;i++){const a=b.p[i],c=b.p[(i+1)%b.p.length];if((a[1]>z)!==(c[1]>z))xx.push(a[0]+(z-a[1])*(c[0]-a[0])/(c[1]-a[1]))}xx.sort((a,b)=>a-b);assert.equal(xx.length%2,0);for(let i=0;i<xx.length;i+=2){const w=xx[i+1]-xx[i];if(w>width){width=w;best=[(xx[i]+xx[i+1])/2,z]}}}assert(best&&width>0,'No interior for source '+b.id);return best}
assert.equal(f.supplement.counts.Vida,296);assert.equal(f.supplement.counts.Pangkalan2,179);const oldIDs=new Set(f.legacySupplement1010.all.map(b=>b.id));assert.equal(oldIDs.size,424);const newML=f.supplement.all.filter(b=>!oldIDs.has(b.id));assert.equal(newML.length,240);
assert(f.setMabarCompatibility1010(true).ok);assert.equal(f.environment.stats.validBuildings,baseCount+424);assert.equal(f.environment.stats.mlBuildings,424);const canonical=JSON.stringify(f.legacySupplement1010.all.map(b=>[b.id,b.flags,b.p]).sort((a,b)=>a[0]-b[0]));assert.equal(crypto.createHash('sha256').update(canonical).digest('hex'),'2ad6efb10afc6141993326e45e0872fb5a21c35b8996f07d8ee05091055045f1');
assert(mass.every(b=>!f.occupied(b.cx,b.cz)));assert(newML.every(b=>!f.occupied(...interior(b))));assert(f.legacySupplement1010.all.every(b=>f.occupied(...interior(b))));
assert(!f.setIllustrativeEnabled(true));const r=f.setMabarCompatibility1010(false,[{x:mass[0].cx,z:mass[0].cz,r:.4}]);assert(r.restoreBlocked&&!r.illustrativeEnabled&&r.supplementEnabled);
assert(f.setIllustrativeEnabled(true));assert(f.setSupplementEnabled(false));assert.equal(f.environment.stats.illustrativeBuildings,401);assert(mass.every(b=>f.occupied(b.cx,b.cz)));
assert(f.setIllustrativeEnabled(false));assert(mass.every(b=>!f.occupied(b.cx,b.cz)));
console.log('PASS 401 deterministic illustrative colliders, exact road clearance, same render objects, independent toggles, Mabar 424 subset');
