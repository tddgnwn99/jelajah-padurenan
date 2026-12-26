'use strict';
const fs=require('fs'),zlib=require('zlib'),assert=require('node:assert/strict'),path=require('path');
const {chromium}=require('/tmp/padurenan-qa/node_modules/playwright-core');
const A=require('../docs/preview108.js');
const dir=path.join(__dirname,'../docs/data108');
const read=p=>JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(dir,p))));
const g=A.parse(read('network.json.gz'));A.setTerrain(read('terrain.json.gz'));
let missing=0;
for(let x=-5000;x<=5000;x+=125)for(let z=-5000;z<=5000;z+=125)if(Math.hypot(x,z)<=5000&&A.sampleDSM(x,z)===null)missing++;
assert.equal(missing,0);
for(const [label,x,z,ids] of [['K Teknik',0,0,null],['Vida',-360,-126,new Set(['573343323','573343610','573343271','573343608'])],['Pangkalan 2',-620,800,new Set(['568859492','264713255'])]]){
 const s=A.spawn(A.nearest(g,x,z,ids));assert.ok(s);
 for(let j=0;j<2400;j++){if(s.stopped)A.flip(s);A.advance(g,s,.3,j%300<20?1:j%300>280?-1:0);assert.ok(A.usable(s.e));const q=A.position(s);assert.ok(Math.hypot(q.x,q.z)<=5000+.2&&Number.isFinite(A.height(q.x,q.z)))}
 console.log('Graph/vehicle test:',label,'way',s.e.way);
}
let maxVida=0;
for(let x=-500;x<-165;x+=2)for(let z=-185;z<-65;z+=2)maxVida=Math.max(maxVida,Math.abs(A.height(x+2,z)-A.height(x,z))/2,Math.abs(A.height(x,z+2)-A.height(x,z))/2);
assert.ok(maxVida<.25,'Unexpected gradient near Vida blend');
console.log('Grid radius complete; Vida max sample-to-sample axis gradient',maxVida);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const result=[];
 try{
  for(const [name,viewport,hasTouch] of [['desktop',{width:1280,height:800},false],['mobile',{width:844,height:390},true]]){
   const context=await browser.newContext({viewport,hasTouch,isMobile:hasTouch,deviceScaleFactor:1});
   const page=await context.newPage();const faults=[];
   page.on('pageerror',e=>faults.push(String(e)));
   page.on('response',res=>{if(res.status()>=400&&!res.url().includes('favicon.ico'))faults.push('HTTP '+res.status()+' '+res.url())});
   page.on('console',msg=>{if(msg.type()==='error'&&!msg.text().includes('favicon.ico')&&!msg.location().url.includes('favicon.ico'))faults.push(msg.text())});
   await page.goto('http://127.0.0.1:8765/index.html',{waitUntil:'domcontentloaded'});
   await page.locator('#expanded108').waitFor({state:'visible',timeout:30000});
   await page.locator('#expanded108').click();
   await page.waitForURL('**/preview108.html',{timeout:30000});
   await page.waitForFunction(()=>typeof window.__roadTest108==='function'&&document.getElementById('loader').hidden,{timeout:60000});
   const state=()=>page.evaluate(()=>window.__roadTest108());
   const initial=await state();assert.equal(initial.useDSM,true);assert.equal(initial.edges,76590);assert.ok(initial.installed<=9&&!(initial.flags&12));assert.ok(Number.isFinite(initial.ground));
   if(hasTouch){
    const client=await context.newCDPSession(page),b=await page.locator('[data-control="gas"]').boundingBox();
    await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:Math.floor(b.x+b.width/2),y:Math.floor(b.y+b.height/2)}]});
    await page.waitForFunction(()=>window.__roadTest108().speed>0,{timeout:20000});
    await page.waitForTimeout(1200);
    await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await client.detach();
   }else{
    await page.keyboard.down('w');await page.waitForFunction(()=>window.__roadTest108().speed>0,{timeout:20000});await page.waitForTimeout(1200);await page.keyboard.up('w');
   }
   let after=await state();assert.ok(Math.hypot(after.p.x-initial.p.x,after.p.z-initial.p.z)>.08,'No movement after physical browser input');
   await page.locator('#vida').click();let vida=await state();
   assert.ok(['573343323','573343610','573343271','573343608'].includes(vida.way)&&!(vida.flags&12));
   await page.screenshot({path:'_qa/'+name+'-vida.png'});
   await page.locator('#pangkalan').click();let pang=await state();assert.ok(['568859492','264713255','568053428','1288215971','1288215972'].includes(pang.way));
   assert.ok(Math.hypot(pang.p.x,pang.p.z)>500&&pang.disposedTiles>vida.disposedTiles&&pang.installed<=9);
   await page.screenshot({path:'_qa/'+name+'-pangkalan.png'});
   // Jump to a different outer road via real map click; spatial index must dispose old tiles.
   const box=await page.locator('#map').boundingBox();
   await page.mouse.click(box.x+box.width*.78,box.y+box.height*.69);
   let far=await state();assert.ok(Math.hypot(far.p.x,far.p.z)>1800&&Math.hypot(far.p.x,far.p.z)<=5000+.2);
   assert.ok(far.installed<=9&&far.disposedTiles>pang.disposedTiles&&!(far.flags&12)&&Number.isFinite(far.ground));
   await page.screenshot({path:'_qa/'+name+'-outer.png'});
   await page.getByRole('link',{name:'Dunia V10.7',exact:false}).click();
   await page.waitForURL('**/index.html',{timeout:30000});await page.locator('#startGame').waitFor({state:'visible'});
   result.push({name,initial,after,vida,pang,far,errors:faults});
   assert.deepEqual(faults,[],'Browser/network faults');await context.close();
  }
 }finally{fs.writeFileSync('_qa/result.json',JSON.stringify(result,null,2));await browser.close()}
 console.log('Actual desktop and mobile viewport road-check passed (NOT physical phone performance)');
})().catch(e=>{console.error(e);process.exitCode=1});
