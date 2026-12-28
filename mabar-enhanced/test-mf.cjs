'use strict';
const assert=require('node:assert/strict'),{WebSocket}=require('ws'),{spawn}=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),net=require('node:net'),crypto=require('node:crypto');
const P=require('./mabar109-protocol.js'),OLD=require('./legacy-protocol.fixture.js'),ORIGIN='https://tddgnwn99.github.io',sleep=ms=>new Promise(r=>setTimeout(r,ms));
const MAP='padurenan-v1010-geo-sha256:'+crypto.createHash('sha256').update('local-test-only collision fixture A').digest('hex');
const WRONG='padurenan-v1010-geo-sha256:'+crypto.createHash('sha256').update('local-test-only collision fixture B').digest('hex');
const secret=crypto.randomBytes(48).toString('base64url'),contract=P.enhancedContract(MAP),badContract=P.enhancedContract(WRONG);
const pose=x=>({x,z:10,y:0,yaw:.1,speed:1,vehicle:0,deck:false,fly:false});
const tr=url=>new WebSocket(url,{origin:ORIGIN});
async function until(fn,label,tries=400){for(let i=0;i<tries;i++){if(await fn())return;await sleep(25)}throw Error('Timeout: '+label)}
async function start(config,vars){
 const {Miniflare,convertV4MiniflareOptions}=require('miniflare'),esbuild=require('esbuild');
 const legacy=config.includes('legacy');
 const bundle=await esbuild.build({entryPoints:[legacy?'legacy-worker.fixture.mjs':'worker-enhanced.mjs'],absWorkingDir:__dirname,bundle:true,format:'esm',platform:'neutral',external:['cloudflare:workers'],write:false});
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'padurenan-cf1010-'));
 const mf=new Miniflare(convertV4MiniflareOptions({host:'127.0.0.1',port:0,modules:true,script:bundle.outputFiles[0].text,compatibilityDate:'2026-12-27',durableObjects:legacy?{ROOMS:{className:'RoomCoordinator',useSQLite:true}}:{ROOMS1010:{className:'EnhancedRoomCoordinator',useSQLite:true}},durableObjectsPersist:tmp,bindings:vars}));
 try{const ready=await mf.ready;assert.equal(ready.hostname,'127.0.0.1');return {port:Number(ready.port),stop:async()=>{await mf.dispose();fs.rmSync(tmp,{recursive:true,force:true})},logs:()=>''}}
 catch(e){await mf.dispose();fs.rmSync(tmp,{recursive:true,force:true});throw e}
}
const raw=(url,origin=ORIGIN)=>new Promise((resolve,reject)=>{const s=new WebSocket(url,{origin});s.once('open',()=>resolve(s));s.once('error',reject)});
function request(s,o){return new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('No reply')),5000),fn=d=>{const m=JSON.parse(d);if(m.type==='snapshot')return;clearTimeout(timer);s.off('message',fn);resolve(m)};s.on('message',fn);s.send(JSON.stringify(o))})}

// DOM fixture executes the real staged UI; fake geometry bridge only (not full engine).
function uiFixture({token,enhancedURL,legacyURL,useBridge=true}){
 const vm=require('node:vm');const nodes=[],events=[],locks=[];let locked=null,legacyLock=false,tick;
 class El{constructor(tag){this.tag=tag;this.children=[];this.hidden=false;this.disabled=false;this.value='';this.attrs={};this.textContent='';nodes.push(this)}
 append(...xs){for(const x of xs){this.children.push(x);if(this.tag==='select'&&this.children.length===1)this.value=x.value}}
 setAttribute(k,v){this.attrs[k]=v}addEventListener(){}}
 const doc={body:new El('body'),head:new El('head'),hidden:false,createElement:t=>new El(t)};
 const bridge={getMapToken:()=>token,lock:m=>{if(m!==token)return{ok:false};locked=m;locks.push(['lock',m]);return{ok:true,map:m}},unlock:m=>{assert.equal(m,token);locked=null;locks.push(['unlock',m]);return{ok:true}},isLocked:m=>locked===m};
 function Transport(url){const local=url.endsWith('/room1010')?enhancedURL:legacyURL;return new WebSocket(local,{origin:ORIGIN})}
 const win={WebSocket:Transport,PadurenanRoom109:P,MABAR109_WSS:'wss://legacy-fixture.invalid/room109',MABAR1010_WSS:'wss://enhanced-fixture.invalid/room1010',MABAR1010_MAP:token,addEventListener(){}};
 if(useBridge)win.PadurenanRoomGeometry1010=bridge;
 const ctx={window:win,document:doc,WebSocket:Transport,location:{hostname:'tddgnwn99.github.io',origin:ORIGIN,host:'tddgnwn99.github.io',protocol:'https:'},URL,sourceRoomCompatibility1010:on=>{legacyLock=on;locks.push(['legacy',on]);return{ok:true}},fusionActive108:()=>true,onHome:false,setInterval:f=>{tick=f},pos:{x:2,z:0,yaw:0},here5:()=>0,vehicle:null,walking6:[0,0],flying:false,dirty:false};
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'mabar109-ui.js'),'utf8'),ctx);
 const sel=nodes.find(n=>n.tag==='select'),input=nodes.find(n=>n.attrs['aria-label']==='Kode ruang mabar'),button=t=>nodes.find(n=>n.tag==='button'&&n.textContent===t);
 return{win,sel,input,locks,bridge,tick:()=>tick(),loseLock:()=>{locked=null},get locked(){return locked},get legacyLock(){return legacyLock},get status(){return nodes.find(n=>n.attrs.role==='status').textContent},choose:v=>{sel.value=v;sel.onchange()},create:()=>button('Buat ruang').onclick(),join:()=>button('Gabung').onclick(),leave:()=>button('Keluar')?.onclick(),visible:()=>!nodes.find(n=>n.children.includes(sel)).hidden};
}
const clients=[];let enhanced,legacy;
(async()=>{try{
 enhanced=await start('wrangler.enhanced.jsonc',{MABAR1010_SECRET:secret,MABAR1010_MAP:MAP});
 const eu='ws://127.0.0.1:'+enhanced.port+'/room1010';const eh=await (await fetch('http://127.0.0.1:'+enhanced.port+'/health')).json();assert.deepEqual(eh,{ok:true,version:contract.version,map:MAP});
 await assert.rejects(raw(eu,'https://example.invalid'));await assert.rejects(raw('ws://127.0.0.1:'+enhanced.port+'/room109'));
 const a=P.makeClient({hosted:true,createTransport:tr,roomContract:contract}),b=P.makeClient({hosted:true,createTransport:tr,roomContract:contract});clients.push(a,b);
 a.connect(eu);await until(()=>a.phase==='joined','enhanced create');assert.match(a.code,/^E-[A-Z2-9]{6}$/);b.connect(eu,a.code);await until(()=>b.phase==='joined','enhanced join');
 a.update(pose(10));b.update(pose(15));await until(()=>a.sample().some(x=>x.x===15)&&b.sample().some(x=>x.x===10),'two enhanced peers movement');
 const wrong=P.makeClient({hosted:true,createTransport:tr,roomContract:badContract});clients.push(wrong);wrong.connect(eu,a.code);await until(()=>wrong.phase==='offline','mismatched map rejected');assert.equal(wrong.own,null);assert.equal(a.count,2);assert.equal(b.count,2);
 const old=await raw(eu);assert.equal((await request(old,{type:'create',version:OLD.VERSION,map:OLD.MAP})).type,'error');
 assert.throws(()=>P.makeClient({createTransport:tr,roomContract:contract}).connect(eu,'ABC234'),/Kode/);
 assert.throws(()=>P.makeClient({createTransport:tr}).connect(eu,a.code),/Kode/);
 const c=await raw(eu),welcome=await request(c,{type:'join',code:a.code,version:contract.version,map:MAP});assert.equal(welcome.type,'welcome');c.terminate();await sleep(400);
 const wrongResume=await raw(eu);assert.equal((await request(wrongResume,{type:'resume',token:welcome.token,version:contract.version,map:WRONG})).type,'error');
 const resume=await raw(eu),back=await request(resume,{type:'resume',token:welcome.token,version:contract.version,map:MAP});assert.equal(back.id,welcome.id);assert.notEqual(back.token,welcome.token);
 const replay=await raw(eu);assert.equal((await request(replay,{type:'resume',token:welcome.token,version:contract.version,map:MAP})).type,'error');resume.close(1000,'leave');
 a.close();b.close();await sleep(250);
 // Legacy server runs its original worker code in a separate local namespace. New and old clients negotiate *legacy* unchanged.
 legacy=await start('wrangler.legacy-fixture.jsonc',{MABAR109_SECRET:secret});
 const lu='ws://127.0.0.1:'+legacy.port+'/room109',x=OLD.makeClient({hosted:true,createTransport:tr}),y=P.makeClient({hosted:true,createTransport:tr});clients.push(x,y);
 assert.equal(y.contract.version,OLD.VERSION);assert.equal(y.contract.map,OLD.MAP);x.connect(lu);await until(()=>x.phase==='joined','legacy old-client create');y.connect(lu,x.code);await until(()=>y.phase==='joined','new client explicitly legacy fallback');x.update(pose(20));y.update(pose(25));await until(()=>x.sample().some(v=>v.x===25)&&y.sample().some(v=>v.x===20),'legacy mixed movement');
 const bad=await raw(lu);assert.equal((await request(bad,{type:'create',version:contract.version,map:MAP})).type,'error');await assert.rejects(raw('ws://127.0.0.1:'+legacy.port+'/room1010'));
 // Test actual staged UI lock, incompatible-room rejection then explicit fallback. Fake DOM/geometry only.
 const ue=uiFixture({token:MAP,enhancedURL:eu,legacyURL:lu}),ub=uiFixture({token:MAP,enhancedURL:eu,legacyURL:lu});
 assert.equal(ue.sel.value,'legacy');assert.equal(ue.visible(),true);
 ue.choose('enhanced');ue.create();await until(()=>ue.win.mabar109Client.phase==='joined','UI enhanced create');assert.equal(ue.locked,MAP);assert.equal(ue.sel.disabled,true);
 ub.choose('enhanced');ub.input.value=ue.win.mabar109Client.code;ub.join();await until(()=>ub.win.mabar109Client.phase==='joined','UI enhanced join');assert.equal(ub.locked,MAP);
 const uq=uiFixture({token:WRONG,enhancedURL:eu,legacyURL:lu});uq.choose('enhanced');uq.input.value=ue.win.mabar109Client.code;uq.join();await until(()=>uq.win.mabar109Client.phase==='offline','UI mismatch fallback unlock');assert.equal(uq.locked,null);assert.equal(uq.sel.disabled,false);assert.match(uq.status,/Token peta berbeda/);
 uq.choose('legacy');uq.input.value=x.code;uq.join();await until(()=>uq.win.mabar109Client.phase==='joined','UI explicit legacy fallback');assert.equal(uq.legacyLock,true);uq.leave();
 ub.loseLock();ub.tick();assert.equal(ub.win.mabar109Client.phase,'offline');assert.equal(ub.locked,null);assert.match(ub.status,/Collision map berubah/);ue.leave();
 const un=uiFixture({token:MAP,enhancedURL:eu,legacyURL:lu,useBridge:false});assert.equal(un.visible(),false);assert.equal(un.sel.value,'legacy');
 x.close();y.close();console.log('PASS actual local two Miniflare/workerd Worker instances: two same-map enhanced clients, movement, wrong map and old clients rejected, E-code separation, map-bound reconnect+replay, explicit legacy fallback old+new, staged UI gate/lock/mismatch/fallback, no server deploy.');
 }catch(e){console.error(enhanced?.logs());console.error(legacy?.logs());throw e}finally{for(const c of clients)c.close();await enhanced?.stop();await legacy?.stop()}
})().catch(e=>{console.error(e);process.exitCode=1});