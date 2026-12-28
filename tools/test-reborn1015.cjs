'use strict';
const {chromium}=require('playwright-core'),{createServer109}=require('./mabar109-server.js'),assert=require('node:assert/strict');
(async()=>{
 const server=createServer109(),browsers=[],errors=[];
 try{
 const addr=await server.listen(0);
 async function player(){
  const b=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});browsers.push(b);
  const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});p.setDefaultTimeout(90000);
  p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
  await p.addInitScript(()=>localStorage.setItem('padurenan-v6',JSON.stringify({q:'eco',t:3})));
  await p.goto(process.env.LIVE_URL||'http://127.0.0.1:'+addr.port+'/');
  await p.locator('#together15').click();await p.waitForFunction(()=>!onHome&&loadedWorld&&reborn1012&&gl);
  await p.locator('#mabar109 input[aria-label="Nama pemain"]').waitFor();return p
 }
 const a=await player(),b=await player();console.log('two Reborn maps loaded');
 await a.getByText('Buat ruang',{exact:true}).tap();await a.waitForFunction(()=>mabar109Client.phase==='joined');
 const input='#mabar109 input[aria-label="Kode ruang mabar"]',code=await a.locator(input).inputValue();assert.match(code,/^R-.{6}$/);
 await b.locator(input).fill(code);await b.locator('#mabar109').getByText('Gabung',{exact:true}).tap();
 await b.waitForFunction(()=>mabar109Client.count===2);console.log('joined');
 await a.evaluate(()=>{pos.z+=6;fly()});
 await b.waitForFunction(()=>mabar109Client.sample().some(p=>p.fly));
 const seen=await b.evaluate(()=>{const orig=walker;let n=0;walker=(...args)=>{if(args.at(-1)?.air)n++;return orig(...args)};try{walkers({...pos,y:here5()+1.7})}finally{walker=orig}return n});
 assert(seen>0);console.log('remote airborne player rendered');
 await a.evaluate(()=>{go(0);useVehicle()});await b.waitForFunction(()=>mabar109Client.sample().some(p=>p.vehicle===0));
 const click=async(p,t)=>p.locator('#mabar109').getByText(t,{exact:true}).click();
 await b.waitForFunction(()=>crew15.peers().some(p=>p.m?.name&&p.vehicle===0));
 console.log('vehicle OK');await a.evaluate(()=>{time6=5;resetCycle10();chooseWeather104(3)});
 await b.waitForFunction(()=>time6===5&&weather9===3);
 console.log('clock & rain OK');
 await click(b,'Bonceng');await click(a,'Terima');
 await b.waitForFunction(()=>!!crew15.riding);await a.waitForFunction(()=>crew15.passengers(mabar109Client.own).length===1);
 await a.evaluate(()=>{vehicle.z-=4;pos.z=vehicle.z});
 const z=await a.evaluate(()=>pos.z);
 await b.waitForFunction(z=>Math.abs(pos.z-z)<.15,z);
 console.log('riding OK');
 await a.evaluate(()=>{cancelAnimationFrame(loopId);speed=3});
 await b.waitForFunction(()=>crew15.riding.last.speed>1);
 await b.locator('.ride15').tap();assert(await b.evaluate(()=>!!crew15.riding));
 await a.evaluate(()=>{speed=0;loopId=requestAnimationFrame(frame)});
 await b.waitForFunction(()=>Math.abs(crew15.riding.last.speed)<.45);
 console.log('moving dismount blocked');
 await b.locator('.ride15').tap();await b.waitForFunction(()=>!crew15.riding);
 await b.locator('#mabar109 > button').tap();
 await a.waitForFunction(()=>crew15.passengers(mabar109Client.own).length===0);
 console.log('dismount OK');
 await a.evaluate(()=>{setPin105({x:45.25,z:19.5})});await click(a,'Bagikan pin');
 await click(b,'Pakai pin');assert(await b.evaluate(()=>mark9.x===45.25&&mark9.z===19.5));
 await b.locator('#mabar109 > button').tap();
 await a.evaluate(()=>{sourceStart108(3211,1647,false)});await b.waitForFunction(()=>mabar109Client.sample().some(p=>p.x>3000&&p.vehicle<0));
 await b.locator('#mabar109').getByText('Keluar',{exact:true}).tap();await a.waitForFunction(()=>mabar109Client.count===1);
 assert.deepEqual(errors,[]);console.log('PASS Stylo, teleport, disconnect')
 }finally{for(const b of browsers)await b.close();await server.shutdown()}
})().catch(e=>{console.error(e);process.exitCode=1})
