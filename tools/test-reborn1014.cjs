'use strict';
const {chromium}=require('playwright-core'),{createServer109}=require('./mabar109-server.js'),assert=require('node:assert/strict');
(async()=>{
 const server=createServer109(),browsers=[],errors=[];
 try{
 const addr=await server.listen(0);
 async function player(){
  const b=await chromium.launch({executablePath:process.env.CHROME_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});browsers.push(b);
  const p=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true});p.setDefaultTimeout(120000);
  p.on('pageerror',e=>{console.log(e.message);errors.push(e.message)});
  await p.addInitScript(()=>localStorage.setItem('padurenan-v6',JSON.stringify({q:'eco',t:3})));
  await p.goto(process.env.LIVE_URL||'http://127.0.0.1:'+addr.port+'/');
  await p.locator('#startGame').click();await p.waitForFunction(()=>!onHome&&loadedWorld&&reborn1012&&gl);
  await p.locator('#mabar109 > button').tap();return p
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
 await a.evaluate(()=>{sourceStart108(3211,1647,false)});await b.waitForFunction(()=>mabar109Client.sample().some(p=>p.x>3000&&p.vehicle<0));
 await b.locator('#mabar109').getByText('Keluar',{exact:true}).tap();await a.waitForFunction(()=>mabar109Client.count===1);
 assert.deepEqual(errors,[]);console.log('PASS Stylo, teleport, disconnect')
 }finally{for(const b of browsers)await b.close();await server.shutdown()}
})().catch(e=>{console.error(e);process.exitCode=1})
