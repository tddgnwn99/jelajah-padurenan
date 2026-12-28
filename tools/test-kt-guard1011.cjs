'use strict';
// Validate the bounded retained-origin exception as a SEPARATE source pack.
const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib'),crypto=require('node:crypto'),path=require('node:path'),T=require('../docs/vendor/three.min.js');
globalThis.THREE=T;const E=require('../docs/environment108.js'),N=require('../docs/fusion108-network.js');
const at=p=>path.join(__dirname,'../docs/data108',p+'.json.gz'),read=p=>JSON.parse(zlib.gunzipSync(fs.readFileSync(at(p)))),sha=p=>crypto.createHash('sha256').update(fs.readFileSync(at(p))).digest('hex');
assert.equal(sha('supplement-ml'),'29edb227dd70331eba588493a0825029e6c02fccc7afe06b30f6d18f6b80ec9f');
assert.equal(sha('supplement-full1011'),'1dcd8294466d4ff284f5db9b100e0be1e95e907796f701464db0f0e7b36d9720');
assert.equal(sha('supplement-kt-guard1011'),'5e352a212ca1ef1ce0da3085ff1f96fb51626efd49c087da4d170e6d9e4d24ca');
const f=N.Fusion108;f.sourceEverywhere=true;f.setSources(read('network'),read('terrain'),read('environment'),E.parseEnvironment108,read('supplement-ml'));f.enabled=true;
const parsed=E.parseEnvironment108(read('supplement-kt-guard1011')),newIndex=N.collisionIndex(parsed),all=[...parsed.tiles.values()].flatMap(q=>q.buildings);assert.equal(all.length,17);
const full=E.parseEnvironment108(read('supplement-full1011')),fullIndex=N.collisionIndex(full);
function localBuildings(index,b,r=.8){const out=new Map();for(let i=Math.floor((b.b[0]-r)/64);i<=Math.floor((b.b[2]+r)/64);i++)for(let j=Math.floor((b.b[1]-r)/64);j<=Math.floor((b.b[3]+r)/64);j++)for(const a of index.get(i+':'+j)||[])out.set(a.id,a);return [...out.values()]}
const center=[5.75,-1.2],distBBox=b=>Math.hypot(Math.max(0,b.b[0]-center[0],center[0]-b.b[2]),Math.max(0,b.b[1]-center[1],center[1]-b.b[3]));
assert(all.every(b=>distBBox(b)>=26));
for(const b of all){
 assert(!localBuildings(f.baseCollisionTiles,b,.75).some(q=>N.polygonGap108(b,q,.75)),'existing OSM conflict '+b.id);assert(!localBuildings(f.supplement.supIndex,b,.10).some(q=>N.polygonGap108(b,q,.10)),'old664 conflict '+b.id);
 assert(!localBuildings(fullIndex,b,.10).some(q=>N.polygonGap108(b,q,.10)),'full layer conflict '+b.id);
 for(const e of N.localRoads(f.network,b.cx,b.cz,55))for(let i=0;i<b.p.length;i++)assert(N.segmentGap108([e.ax,e.az],[e.bx,e.bz],b.p[i],b.p[(i+1)%b.p.length])>e.width/2+.8-1e-7);
}
const entry=fs.readFileSync(path.join(__dirname,'../docs/fusion108-entry.js'),'utf8'),i=entry.indexOf('function composedArrival108'),j=entry.indexOf('function sourceStart108',i);assert(i>=0&&j>i);
const fn=new Function('Fusion108','sourceRoadEdges108','retained108','retainedNear108',entry.slice(i,j)+';return composedArrival108;')(f,(x,z,r)=>N.localRoads(f.network,x,z,r),{x:5.75,z:-1.2,r:18},()=>true);
const before=[fn(0,0,false),fn(0,0,true)];assert(f.roadClear(...center,18)&&!f.sourceBuildingCollision(...center,18));
const merge=new Map(f.collisionTiles);for(const [k,q] of newIndex)merge.set(k,[...(merge.get(k)||[]),...q]);f.collisionTiles=merge;
const after=[fn(0,0,false),fn(0,0,true)];assert.deepEqual(after,before);assert(f.roadClear(...center,18)&&!f.sourceBuildingCollision(...center,18));
for(const b of all){const t=T.ShapeUtils.triangulateShape(b.p.map(q=>new T.Vector2(...q)),[])[0];assert(t);const p=t.map(i=>b.p[i]).reduce((a,b)=>[a[0]+b[0]/3,a[1]+b[1]/3],[0,0]);assert(f.occupied(...p),'missing exact collider '+b.id)}
console.log('PASS 17 narrow retained exceptions; exact old arrival/model guard, original source hashes, actual colliders; minimum bbox gap',Math.min(...all.map(distBBox)));
