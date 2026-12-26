'use strict';
const assert=require('node:assert/strict');
async function testStreetContext109(page,base){
 const url=base.replace(/\/$/,'')+'/index.html?fusion=1';
 await page.setViewportSize({width:844,height:390});await page.goto(url,{waitUntil:'domcontentloaded',timeout:30000});
 await page.locator('#startGame').click({timeout:20000});await page.waitForFunction(()=>fusionActive108()&&loadedWorld&&!onHome,null,{timeout:90000});
 await page.evaluate(()=>{const p=createStreetContext109(Fusion108).points.find(p=>p.id==='pangkalan2');Object.assign(pos,{x:p.x,z:p.z,deck:false});speed=0;dirty=true;orbit=false;flying=false;photo9=false;});
 const row=page.locator('#streetContext109'),results=[];
 for(const style of ['modern','classic']){
  await page.locator('#clock6').click();await page.locator('#mobileStyle109').selectOption(style);await page.locator('#panel6 .close').click();
  for(const size of [{width:844,height:390},{width:390,height:844}]){
  await page.setViewportSize(size);
  // Wait for a freshly docked viewport-specific row, not the previous layout.
  await page.waitForFunction(()=>{
   const e=document.querySelector('#streetContext109');if(!e||e.hidden||e.dataset.viewport!==innerWidth+'x'+innerHeight||e.querySelector('strong')?.textContent!=='Jalan Pangkalan 2')return false;
   const a=e.getBoundingClientRect();if(a.width<1||a.height<1)return false;
   return ![...document.querySelectorAll('#brand,#tools,nav,#dash,#mini,#compass,#stick,#lift,#ride,#steps9,.pad81,#wheel109,#handbrake109,#routeToggle109,#mabar109,#fusionAttribution108')].some(e=>{
    if(e.hidden||e.closest('[hidden]'))return false;
    const s=getComputedStyle(e),b=e.getBoundingClientRect();
    return s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)!==0&&b.width>1&&b.height>1&&a.left<b.right+3&&a.right>b.left-3&&a.top<b.bottom+3&&a.bottom>b.top-3
   })
  },null,{timeout:15000});
  const state=await page.evaluate(()=>{
   const rect=e=>{if(!e||e.hidden)return null;const s=getComputedStyle(e),r=e.getBoundingClientRect();return s.display!=='none'&&s.visibility!=='hidden'&&Number(s.opacity)!==0&&r.width>1&&r.height>1?r:null};
   const targets=[document.getElementById('streetContext109'),...document.querySelectorAll('.roadPoint109')].map(rect).filter(Boolean);
   const hud=[...document.querySelectorAll('#brand,#tools,nav,#dash,#mini,#compass,#stick,#lift,#ride,#steps9,.pad81,#wheel109,#handbrake109,#routeToggle109,#mabar109,#fusionAttribution108')].map(rect).filter(Boolean);
   return {label:document.querySelector('#streetContext109 strong').textContent,targetCount:targets.length,overlaps:targets.flatMap((a,i)=>hud.map((b,j)=>({i,j,hit:a.left<b.right+3&&a.right>b.left-3&&a.top<b.bottom+3&&a.bottom>b.top-3})).filter(o=>o.hit)),row:targets[0]?.toJSON()};
  });
  assert(state.targetCount>=1);assert.equal(state.overlaps.length,0,JSON.stringify(state));results.push({style,size,...state});
 }}
 await page.locator('#spots').click();await row.waitFor({state:'hidden',timeout:5000});
 const toggle=page.locator('#fusionPoints108 button').filter({hasText:'Label peta maya'});assert.equal(await toggle.getAttribute('aria-pressed'),'true');await toggle.click();assert.equal(await toggle.getAttribute('aria-pressed'),'false');
 await page.locator('#places .close').click();await row.waitFor({state:'hidden',timeout:5000});await page.waitForTimeout(500);assert(!(await row.isVisible()));
 await page.locator('#spots').click();await toggle.click();await page.locator('#places .close').click();await row.waitFor({state:'visible',timeout:10000});
 return results;
}
async function testLegacyStreetContext109(browser,base){
 const c=await browser.newContext();try{const p=await c.newPage();await p.goto(base.replace(/\/$/,'')+'/index.html',{waitUntil:'domcontentloaded',timeout:30000});await p.waitForFunction(()=>typeof fusionSelected108!=='undefined'&&!fusionSelected108,null,{timeout:20000});await p.evaluate(()=>new Promise(requestAnimationFrame));assert.equal(await p.locator('#streetContext109,.roadPoint109').count(),0)}finally{await c.close()}
}
module.exports={testStreetContext109,testLegacyStreetContext109};
