'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),T=require('../docs/vendor/three.min.js');
globalThis.THREE=T;require('../docs/streetprofile109-data.js');require('../docs/buildingtags1010-data.js');require('../docs/buildinguse1010-data.js');require('../docs/supplement-height1010-data.js');require('../docs/illustrative1010-data.js');require('../docs/illustrative1010.js');
const E=require('../docs/environment108.js'),N=require('../docs/fusion108-network.js'),at=p=>path.join(__dirname,'../docs/data108',p+'.json.gz'),read=p=>JSON.parse(zlib.gunzipSync(fs.readFileSync(at(p))));
const net=read('network'),env=read('environment'),ml=read('supplement-ml'),dem=read('terrain'),full=read('supplement-full1011'),kt=read('supplement-kt-guard1011'),f=N.Fusion108;f.sourceEverywhere=true;f.setSources(net,dem,env,E.parseEnvironment108,ml,'verified',full,'verified',kt,'verified');f.enabled=true;assert.equal(f.fullSupplementCount1011,full.buildings.length+kt.buildings.length);assert.equal(f.supplement.all.length,ml.buildings.length+full.buildings.length+kt.buildings.length);assert(!f.illustrative);
// Deterministic illustrative parcels. Run once at build time, never in the frame loop.
assert.equal(f.collisionTiles,f.supplement.index);
require('../docs/streetprofile109.js');
const tiles={},grid=new Map(),counts={},areas=new Set([null,0xb8baa7,0xb4b0a1]);
const hash=n=>{n=Math.imul(n^(n>>>16),0x45d9f3b);n=Math.imul(n^(n>>>16),0x45d9f3b);return ((n^(n>>>16))>>>0)/4294967296};
function water(x,z){
 for(let i=Math.floor((x-10)/256);i<=Math.floor((x+10)/256);i++)for(let j=Math.floor((z-10)/256);j<=Math.floor((z+10)/256);j++)
 for(const {a,b} of f.environment.tiles.get(i+':'+j)?.waterways||[]){
  const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
  if(Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<9)return true
 }
 return false
}
function site(x,z,e,r,seed){
 x=Math.round(x*4)/4;z=Math.round(z*4)/4;
 if((x>=-678&&x<=534&&z>=-534&&z<=534)||x*x+z*z>4992**2)return;
 const i=Math.floor(x/12),j=Math.floor(z/12);
 for(let a=i-1;a<=i+1;a++)for(let b=j-1;b<=j+1;b++)
 for(const q of grid.get(a*1000+b)||[])if((x-q[0])**2+(z-q[1])**2<9.5**2)return;
 const use=f.environment.colorAt(x,z),profile=streetProfile109At(e,x,z);
 if(!areas.has(use)||['open','industrial'].includes(profile?.facade))return;
 if(!f.roadClear(x,z,5.1)||f.sourceBuildingCollision(x,z,5.05)||water(x,z))return;
 const h=f.sampleDSM(x,z);
 for(const u of [-3.4,3.4])for(const v of [-3.4,3.4])if(!areas.has(f.environment.colorAt(x+u,z+v))||Math.abs(f.sampleDSM(x+u,z+v)-h)>.76)return;
 const retail=use===0xb4b0a1||profile?.facade==='commercial'||e.width>=6.2;
 const rural=e.kind==='track'||profile?.surface==='dirt'||e.name?.includes('Pangkalan 4');
 const shop=hash(seed+7)<(retail?.73:rural?.08:.15);
 const style=(shop?1:0)+(rural?2:0)+(hash(seed+11)<(retail?.29:.093)?4:0)+(hash(seed+13)<.5?8:0);
 const a=Math.floor(x/256),b=Math.floor(z/256),key=a+':'+b,bin=tiles[key]??=[];
 const tag=i*1000+j;if(!grid.has(tag))grid.set(tag,[]);grid.get(tag).push([x,z]);
 const word=(((x-a*256)*4)|((z-b*256)*4)<<10|(Math.round(r*128/Math.PI)&255)<<20|style<<28)>>>0;
 bin.push(word);counts[shop?'shops':'homes']=(counts[shop?'shops':'homes']||0)+1;
}
for(const e of [...f.network.edges].sort((a,b)=>b.width-a.width||a.id-b.id)){
 if(e.flags&12||e.width<1.65||e.length<4||/motorway|trunk|footway|steps|path|cycleway|bridle/.test(e.kind))continue;
 const u=e.dx/e.length,v=e.dz/e.length,n=Math.max(1,Math.round(e.length/10.6));
 for(let i=0;i<n;i++)for(const side of [-1,1]){
  const seed=e.id*3919+i*71+side*32,t=e.length*(i+.5)/n;
  const X=e.ax+t*u,Z=e.az+t*v,sparse=e.kind==='track'||e.name?.includes('Pangkalan 4');
  if(hash(seed)<(sparse?.68:.11))continue;
  const k=side*(e.width*.5+5.85+hash(seed+1)*1.88);
  site(X-v*k,Z+u*k,e,Math.atan2(side*v,-side*u),seed)
 }
}
for(const [k,v] of Object.entries(tiles)){
 const b=Buffer.alloc(v.length*4);v.forEach((w,i)=>b.writeUInt32LE(w,i*4));tiles[k]=b.toString('base64')
}
console.log(counts,Object.keys(tiles).length);
fs.writeFileSync(path.join(__dirname,'../docs/parcels1013.js'),"// Illustrative roadside lots, generated with tools/plan1013.cjs\nconst parcels1013="+JSON.stringify(tiles,null,1)+";\n");
