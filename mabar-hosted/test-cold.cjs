'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),net=require('node:net'),crypto=require('node:crypto');
const {WebSocket}=require('ws'),{createHosted109,ORIGIN}=require('./server.cjs'),P=require('../docs/mabar109-protocol.js');
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function until(fn,label){for(let i=0;i<600;i++){if(fn())return;await sleep(10)}throw Error('Timeout '+label)}
(async()=>{
 const h=createHosted109({secret:crypto.randomBytes(48).toString('base64url')});const target=await h.listen(0,'127.0.0.1');
 let attempts=0,fail=2;const pipes=new Set(),proxy=http.createServer();
 proxy.on('upgrade',(req,down,head)=>{
  attempts++;
  if(fail-->0){down.end('HTTP/1.1 503 Service Unavailable\r\nConnection: close\r\n\r\n');return}
  const up=net.createConnection({host:'127.0.0.1',port:target.port});pipes.add(up);pipes.add(down);
  for(const [a,b] of [[up,down],[down,up]]){a.on('error',()=>b.destroy());a.on('close',()=>{pipes.delete(a);b.destroy()})}
  up.on('connect',()=>{let reqHead=req.method+' '+req.url+' HTTP/1.1\r\n';for(let i=0;i<req.rawHeaders.length;i+=2)reqHead+=req.rawHeaders[i]+': '+req.rawHeaders[i+1]+'\r\n';up.write(reqHead+'\r\n');if(head.length)up.write(head);down.pipe(up);up.pipe(down)})
 });
 await new Promise(r=>proxy.listen(0,'127.0.0.1',r));const url='ws://127.0.0.1:'+proxy.address().port+'/room109',status=[];
 const opts={hosted:true,coldStart:{windowMs:1500,attemptMs:200,retryMs:80},createTransport:u=>new WebSocket(u,{origin:ORIGIN}),onChange:s=>status.push(s)};
 const a=P.makeClient(opts),b=P.makeClient(opts);
 try{
  a.connect(url);await until(()=>a.phase==='joined','wake and create');assert.equal(attempts,3);assert.equal(h.rooms.size,1);assert.ok(status.some(s=>s.error.includes('sedang bangun')));
  const room=a.code;fail=2;b.connect(url,room);await until(()=>b.phase==='joined','wake and join');assert.equal(h.rooms.size,1);assert.equal(h.rooms.get(room).players.size,2);
  // A sleeping proxy may be unavailable for an entire explicit attempt.
  fail=100;const c=P.makeClient(opts);c.connect(url);await until(()=>c.phase==='offline','deadline');assert.ok(status.some(s=>s.error.includes('Server belum siap')));let n=attempts;await sleep(120);assert.equal(attempts,n,'background retry after deadline');
  c.connect(url);await until(()=>attempts>n,'new explicit attempt');c.close();n=attempts;await sleep(120);assert.equal(attempts,n,'background retry after cancel');
  fail=0;const old=a.own;[...h.sockets].find(x=>x.player?.id===old).ws.terminate();await until(()=>a.canResume,'resume available');a.retry();await until(()=>a.phase==='joined','resume');assert.equal(a.own,old);
  // Valid connection with invalid room produces rejection, not automatic retries.
  let unknown='AAAAAA';if(room===unknown)unknown='BBBBBB';n=attempts;c.connect(url,unknown);await until(()=>c.phase==='offline','room missing');await sleep(100);assert.equal(attempts,n+1);
  c.close();a.close();b.close();await until(()=>h.rooms.size===0,'leave cleanup');
  console.log('PASS local actual hosted backend cold proxy: create/join retry; bounded timeout and cancellation; no idle traffic; resume; rejection no retry.');
 }finally{a.close();b.close();for(const p of pipes)p.destroy();await new Promise(r=>proxy.close(r));await h.shutdown()}
})().catch(e=>{console.error(e);process.exitCode=1});
