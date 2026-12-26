'use strict';
/* Local-only WebSocket room host. Built-in Node HTTP/crypto; no packages, DB, cloud, NAT exposure or account. */
const http=require('node:http'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const {VERSION,MAP,MAX,pose,codeValid}=require('../docs/mabar109-protocol.js');
const ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',ROOM_LIMIT=32,PEER_LIMIT=8,CONNECTION_LIMIT=64;
const utf8=new TextDecoder('utf-8',{fatal:true});
function createServer109({docs=path.resolve(__dirname,'../docs')}={}){
 const rooms=new Map(),connections=new Set();
 const server=http.createServer((req,res)=>{
  if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405).end();return}
  let f;
  try{let u=new URL(req.url,'http://localhost');let p=decodeURIComponent(u.pathname);if(p==='/'||p==='')p='/index.html';if(p.includes('\\')||p.includes('\0'))throw Error();f=path.resolve(docs,'.'+p);if(!f.startsWith(docs+path.sep))throw Error()}catch{res.writeHead(400).end();return}
  fs.stat(f,(err,st)=>{if(err||!st.isFile()){res.writeHead(404).end();return}
   const ext=path.extname(f),mime=({'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.gz':'application/octet-stream','.json':'application/json','.webmanifest':'application/manifest+json','.md':'text/plain; charset=utf-8'})[ext]||'application/octet-stream';
   res.writeHead(200,{'Content-Type':mime,'Content-Length':st.size,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
   if(req.method==='HEAD')res.end();else fs.createReadStream(f).on('error',()=>res.destroy()).pipe(res)
  });
 });
 function frame(payload,opcode=1){
  payload=Buffer.isBuffer(payload)?payload:Buffer.from(payload);
  let h;if(payload.length<126){h=Buffer.from([0x80|opcode,payload.length])}else if(payload.length<=65535){h=Buffer.alloc(4);h[0]=0x80|opcode;h[1]=126;h.writeUInt16BE(payload.length,2)}else throw Error('payload limit');
  return Buffer.concat([h,payload]);
 }
 function tell(c,o){
  if(c.closed)return false;
  if(c.socket.writableLength>128*1024){end(c,1008,'slow receiver');return false}
  try{return c.socket.write(frame(JSON.stringify(o)))}catch{end(c,1011,'write');return false}
 }
 function leave(c){
  if(c.closed)return;c.closed=true;connections.delete(c);
  const room=c.room;c.room=null;if(room){room.clients.delete(c.id);for(const p of room.clients.values())tell(p,{type:'leave',id:c.id});if(!room.clients.size)rooms.delete(room.code)}
 }
 function end(c,code=1000,reason=''){
  if(c.closed)return;const b=Buffer.alloc(2);b.writeUInt16BE(code);
  try{c.socket.end(frame(Buffer.concat([b,Buffer.from(reason.slice(0,80))]),8))}catch{c.socket.destroy()}
  leave(c);setTimeout(()=>c.socket.destroy(),250).unref()
 }
 function err(c,message){tell(c,{type:'error',message});}
 function randomCode(){
  let k;do{k=Array.from({length:6},()=>ALPHABET[crypto.randomInt(ALPHABET.length)]).join('')}while(rooms.has(k));return k
 }
 function command(c,m){
  if(!m||typeof m!=='object'||Array.isArray(m)||typeof m.type!=='string'){err(c,'Pesan tidak valid');return}
  if(!c.room){
   if(!['create','join'].includes(m.type)||m.version!==VERSION||m.map!==MAP){err(c,'Versi peta/protokol berbeda');return}
   let room;
   if(m.type==='create'){if(rooms.size>=ROOM_LIMIT){err(c,'Ruang penuh');return}const code=randomCode();room={code,clients:new Map()};rooms.set(code,room)}
   else{if(!codeValid(m.code)||!(room=rooms.get(m.code))){err(c,'Ruang tidak ditemukan');return}}
   if(room.clients.size>=PEER_LIMIT){err(c,'Ruang maksimal 8 pemain');return}
   c.room=room;c.id=crypto.randomBytes(8).toString('hex');room.clients.set(c.id,c);
   tell(c,{type:'welcome',code:room.code,id:c.id,version:VERSION,map:MAP});return;
  }
  if(!['pose','relocate'].includes(m.type)||('id'in m)||('player'in m)||('code'in m)||!Number.isSafeInteger(m.seq)||m.seq<=c.seq||m.seq>1e9){err(c,'State tidak valid');return}
  const p=pose(m.pose);if(!p){err(c,'Pose di luar batas');return}
  const t=Date.now(),relocate=m.type==='relocate';
  if(relocate&&t-c.relocateAt<2000){err(c,'Relokasi terlalu cepat');return}
  if(c.pose&&!relocate){const distance=Math.hypot(p.x-c.pose.x,p.z-c.pose.z),limit=12+Math.min(3,(t-c.poseAt)/1000)*60;if(distance>limit){err(c,'Perpindahan tidak valid');return}}
  c.seq=m.seq;c.pose=p;c.poseAt=t;
  if(relocate)c.relocateAt=t;
  c.relocate=relocate;
 }
 function consume(c,data){
  if(c.closed)return;
  if(c.buffer.length+data.length>2*MAX+64){end(c,1009,'input buffer');return}
  c.buffer=Buffer.concat([c.buffer,data]);
  while(c.buffer.length>=2&&!c.closed){
   const buf=c.buffer,a=buf[0],b=buf[1],op=a&15;
   if(!(a&128)||(a&112)||!(b&128)||![1,8,9,10].includes(op)){end(c,1002,'unsupported frame');return}
   let length=b&127,off=2;
   if(length===127){end(c,1009,'frame too large');return}
   if(length===126){if(buf.length<4)return;length=buf.readUInt16BE(2);off=4;if(length<126){end(c,1002,'length');return}}
   if(length>MAX||(op>=8&&length>125)){end(c,1009,'frame too large');return}
   if(buf.length<off+4+length)return;
   const mask=buf.subarray(off,off+4),payload=Buffer.from(buf.subarray(off+4,off+4+length));c.buffer=buf.subarray(off+4+length);
   for(let i=0;i<payload.length;i++)payload[i]^=mask[i%4];
   const t=Date.now();c.tokens=Math.min(15,c.tokens+(t-c.tokenAt)*.023);c.tokenAt=t;if(c.tokens<1){c.strikes++;if(c.strikes>5)end(c,1008,'rate limit');continue}c.tokens--;c.last=t;
   if(op===8){end(c,1000,'leave');return}
   if(op===9){c.socket.write(frame(payload,10));continue}
   if(op===10)continue;
   let m;try{m=JSON.parse(utf8.decode(payload))}catch{err(c,'JSON tidak valid');continue}
   command(c,m)
  }
 }
 server.on('upgrade',(req,socket,head)=>{
  const reject=status=>{socket.end('HTTP/1.1 '+status+'\r\nConnection: close\r\n\r\n')};
  if(!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(socket.remoteAddress)){reject('403 Forbidden');return}
  if(connections.size>=CONNECTION_LIMIT){reject('503 Service Unavailable');return}
  let url;try{url=new URL(req.url,'http://localhost')}catch{reject('400 Bad Request');return}
  const key=req.headers['sec-websocket-key'];const origin=req.headers.origin;
  const port=socket.localPort,allowed=new Set(['http://127.0.0.1:'+port,'http://localhost:'+port]);
  if(origin&&!allowed.has(origin)){reject('403 Forbidden');return}
  if(req.method!=='GET'||url.pathname!=='/room109'||url.search||String(req.headers.upgrade).toLowerCase()!=='websocket'||!String(req.headers.connection).toLowerCase().split(/,\s*/).includes('upgrade')||req.headers['sec-websocket-version']!=='13'||typeof key!=='string'||!/^[A-Za-z0-9+/]{22}==$/.test(key)||Buffer.from(key,'base64').length!==16){reject('400 Bad Request');return}
  const accept=crypto.createHash('sha1').update(key+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  socket.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+accept+'\r\n\r\n');
  socket.setNoDelay(true);
  const c={socket,buffer:Buffer.alloc(0),closed:false,room:null,id:null,seq:0,pose:null,poseAt:0,relocateAt:-Infinity,relocate:false,tokens:15,tokenAt:Date.now(),last:Date.now(),born:Date.now(),strikes:0};
  connections.add(c);socket.on('data',d=>consume(c,d));socket.on('close',()=>leave(c));socket.on('end',()=>leave(c));socket.on('error',()=>{leave(c);socket.destroy()});if(head.length)consume(c,head)
 });
 const tick=setInterval(()=>{
  const t=Date.now();
  for(const c of connections)if(t-c.last>30000||!c.room&&t-c.born>10000)end(c,1008,'timeout');
  for(const room of rooms.values()){
   const players=[...room.clients.values()].filter(p=>p.pose).map(p=>({id:p.id,seq:p.seq,pose:p.pose,relocate:p.relocate}));
   for(const c of room.clients.values())tell(c,{type:'snapshot',players});
   for(const p of room.clients.values())p.relocate=false;
  }
 },100);tick.unref();
 server.on('close',()=>clearInterval(tick));
 function shutdown(){clearInterval(tick);for(const c of connections)end(c,1001,'server stop');return new Promise(resolve=>server.close(resolve))}
 return {server,rooms,connections,shutdown,listen(port=8789){return new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',()=>{server.removeListener('error',reject);resolve(server.address())})})}};
}
module.exports={createServer109};
if(require.main===module){
 const port=Number(process.env.PADURENAN_PORT||8789);if(!Number.isInteger(port)||port<1024||port>65535){console.error('PADURENAN_PORT tidak valid');process.exitCode=1}else{
  const host=createServer109();host.listen(port).then(a=>console.log('Mabar lokal: http://127.0.0.1:'+a.port+'/index.html?fusion=1 (tidak dipublikasikan)')).catch(e=>{console.error(e.message);process.exitCode=1});
  for(const sig of ['SIGINT','SIGTERM'])process.once(sig,()=>host.shutdown().then(()=>{process.exitCode=0}))
 }
}