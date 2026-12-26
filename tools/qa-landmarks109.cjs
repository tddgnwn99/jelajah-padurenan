'use strict';
// Shared CI may call exported function with its existing Playwright page/URL.
const assert=require('node:assert/strict');
async function testLandmarks109(page,base,{screenshot}={}){
 const errors=[];const onError=e=>errors.push(String(e));page.on('pageerror',onError);
 try{
  await page.goto(base.replace(/\/$/,'')+'/index.html?fusion=1',{waitUntil:'domcontentloaded',timeout:30000});
  await page.locator('#startGame').click({timeout:20000});
  await page.waitForFunction(()=>fusionActive108()&&loadedWorld&&!onHome,null,{timeout:90000});
  const result=await page.evaluate(()=>{
   const a=createLandmarks109(Fusion108),road=Fusion108.nearestRoad(0,0,100),p=a.get('osm-node:12334118423');
   // Test-only pose fixture on audited source road; UI selection never teleports.
   Object.assign(pos,{x:road.x,z:road.z,deck:false});speed=0;dirty=true;
   return {count:a.rows.length,parking:a.rows.filter(p=>p.kind==='parking').length,off:a.navigate(0,0,p.id).status,route:a.navigate(road.x,road.z,p.id).status,arrival:a.navigate(p.roadX,p.roadZ,p.id).status,stopped:!!a.interact(p.roadX,p.roadZ,p.id,0),moving:!!a.interact(p.roadX,p.roadZ,p.id,5),p,road:{x:road.x,z:road.z}};
  });
  assert.equal(result.count,219);assert.equal(result.parking,0);assert.equal(result.off,'start_offroad');assert.equal(result.route,'route');assert.equal(result.arrival,'arrived');assert(result.stopped&&!result.moving);
  await page.locator('#spots').click();await page.locator('#landmark109 input').fill('Masjid At Taqwa');
  await page.locator('#landmark109 button').filter({hasText:'Masjid At Taqwa'}).first().click();
  await page.waitForFunction(p=>mark9&&Math.hypot(mark9.x-p.roadX,mark9.z-p.roadZ)<.01&&route105.length>=2,result.p,{timeout:20000});
  assert(await page.evaluate(r=>Math.hypot(pos.x-r.x,pos.z-r.z)<1,result.road),'GPS selection must not teleport');
  await page.evaluate(p=>{Object.assign(pos,{x:p.roadX,z:p.roadZ,deck:false});speed=0;dirty=true},result.p);
  await page.locator('#spots').click();const visit=page.locator('#landmark109 button',{hasText:'Kunjungi'});
  assert(await visit.isEnabled());await visit.click();assert.match(await page.locator('#toast').innerText(),/Masjid At Taqwa/);
  await page.locator('#landmark109 button',{hasText:'Hapus tujuan'}).click();assert(await page.evaluate(()=>mark9===null));
  await page.locator('#places .close').click();
  await page.locator('#clock6').click();await page.locator('#cycle10').selectOption('0');await page.locator('#weather9').selectOption('4');await page.locator('#times6 button').last().click();
  await page.waitForFunction(()=>weather9===4&&time6===6&&Fusion108.legacyMaterial?.uniforms?.rain9?.value>.15&&Fusion108.legacyMaterial.uniforms.night.value>.8,null,{timeout:20000});
  const climate=await page.evaluate(()=>({rain:Fusion108.legacyMaterial.uniforms.rain9.value,night:Fusion108.legacyMaterial.uniforms.night.value,outer:!!gpu.outer108}));assert(climate.outer);
  if(screenshot)await page.screenshot({path:screenshot,timeout:20000});
  await page.locator('#clock6').click();await page.locator('#weather9').selectOption('0');await page.locator('#times6 button').nth(2).click();
  assert.equal(errors.length,0,errors.join('\n'));
  return {destinations:result.count,parking:result.parking,routes:[result.off,result.route,result.arrival],climate,errors};
 }finally{page.off('pageerror',onError)}
}
async function testLegacyLandmarks109(browser,base){
 const c=await browser.newContext();try{const p=await c.newPage();await p.goto(base.replace(/\/$/,'')+'/index.html',{waitUntil:'domcontentloaded',timeout:30000});await p.waitForFunction(()=>typeof fusionSelected108!=='undefined'&&!fusionSelected108,null,{timeout:20000});await p.evaluate(()=>new Promise(requestAnimationFrame));assert.equal(await p.locator('#landmark109').count(),0)}finally{await c.close()}
}
module.exports={testLandmarks109,testLegacyLandmarks109};
