'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('/tmp/padurenan-qa/node_modules/playwright-core');
require('../docs/streetprofile109-data.js');const data=globalThis.STREET_PROFILE109_DATA;
const ids=['-2,1','-4,1','0,1','2,-2'],records=ids.map(id=>data.find(r=>r.cell===id));assert.ok(records.every(Boolean));
const palette={asphalt:0x535c5d,concrete:0xb5aea0,interlock:0xa89a8a,dirt:0x88674b};
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});const out=[];
try{fs.mkdirSync('_qa',{recursive:true});for(const quality of ['eco','mid'])for(const [name,port] of [['baseline',8766],['candidate',8765]]){
 const c=await b.newContext({viewport:{width:1100,height:690},deviceScaleFactor:1}),p=await c.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(String(e)));await c.addInitScript(q=>{localStorage.setItem('padurenan-v6',JSON.stringify({t:3,q,phase:0}));localStorage.setItem('padurenan-mobile109','classic')},quality);
 await p.goto('http://127.0.0.1:'+port+'/index.html?fusion=1');await p.locator('#startGame').click();await p.waitForFunction(()=>!onHome&&loadedWorld&&fusionActive108()&&Fusion108.ready,{},{timeout:150000});
 for(const r of records){
  const ok=await p.evaluate(r=>{
   const e=Fusion108.network.edges.filter(e=>String(e.way)===r.way&&!(e.flags&12)).sort((a,b)=>Math.hypot(a.ax+a.dx*.5-r.x,a.az+a.dz*.5-r.z)-Math.hypot(b.ax+b.dx*.5-r.x,b.az+b.dz*.5-r.z))[0];if(!e||!sourceStart108(r.x,r.z,false))return false;tps=false;pos.yaw=Math.atan2(e.dx,-e.dz);pos.pitch=-.13;dirty=true;return true
  },r);assert.ok(ok,'source arrival failed '+r.cell);
  await p.waitForFunction(()=>gpu?.outer108?.stats.activeTiles>0&&gpu.outer108.stats.pendingTiles===0&&gpu.outer108.stats.pendingDetails===0&&gpu.scene.getObjectByName('fusion108:'+Math.floor(pos.x/256)+':'+Math.floor(pos.z/256))?.children.some(n=>n.name==='fusion108-road'),{},{timeout:150000});
  await p.waitForTimeout(300);const state=await p.evaluate(({r,color})=>{
   let paintVerts=0,infillVerts=0;gpu.scene.traverse(o=>{if(o.name==='inferred-scenic-decorations'&&o.geometry)infillVerts+=o.geometry.getAttribute('position')?.count||0;if(o.name!=='fusion108-road'||!o.geometry)return;const p=o.geometry.getAttribute('position'),k=o.geometry.getAttribute('pigment');if(!p||!k)return;const a=k.array;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);if(Math.hypot(x-r.x,z-r.z)>60.1)continue;const rgb=(a[i*4]<<16)|(a[i*4+1]<<8)|a[i*4+2];if(rgb===color)paintVerts++}});
   const s=gpu.outer108.stats;return {x:pos.x,z:pos.z,yaw:pos.yaw,pitch:pos.pitch,way:String(Fusion108.nearestRoad(pos.x,pos.z,15)?.e.way),edges:Fusion108.network.edges.length,quality:quality6,paintVerts,infillVerts,tiles:s.activeTiles,near:s.nearVertices,trees:s.streetProfileTrees109||0,verges:s.streetProfileVerges109||0,road:s.roadVertices,terrain:s.terrainVertices,profileCount:typeof streetProfileCount109==='function'?streetProfileCount109():0,blocked:Fusion108.sourceBuildingCollision(pos.x,pos.z,.4)}
  },{r,color:palette[r.surface]});
  out.push({name,quality,cell:r.cell,surface:r.surface,...state});console.log('PROFILE',JSON.stringify(out.at(-1)));assert.equal(state.edges,76590);assert.equal(state.blocked,false);assert.equal(state.way,r.way);assert.ok(state.infillVerts<=16000,'inferred decor cap exceeded');if(name==='candidate'){assert.equal(state.profileCount,70);assert.ok(state.paintVerts>0,'source rendered material missing '+r.cell)}else assert.equal(state.profileCount,0);
  await p.screenshot({path:'_qa/profile-'+name+'-'+quality+'-'+r.cell.replace(',','_')+'.png'});
 }
 if(name==='candidate'){await p.evaluate(()=>{Fusion108.inferred=false;dirty=true});await p.waitForFunction(()=>gpu.outer108.stats.streetProfileTrees109===0&&gpu.outer108.stats.streetProfileVerges109===0&&gpu.outer108.stats.pendingDetails===0,{},{timeout:60000})}
 assert.deepEqual(errors,[]);await c.close();
}for(const quality of ['eco','mid'])for(const r of records){const [a,c]=out.filter(x=>x.quality===quality&&x.cell===r.cell);for(const k of ['x','z','yaw','pitch'])assert.ok(Math.abs(a[k]-c[k])<.01,'camera mismatch '+r.cell+'/'+k);assert.equal(a.road,c.road);assert.equal(a.terrain,c.terrain)}console.log('PASS actual matched profile road materials Eco/Seimbang, source geometry unchanged');}finally{fs.mkdirSync('_qa',{recursive:true});fs.writeFileSync('_qa/streetprofile-browser.json',JSON.stringify(out,null,2));await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
