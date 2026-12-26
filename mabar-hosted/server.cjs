'use strict';
// Hosted beta only. Local prototype is a separate unchanged entry point.
// Reverse proxy must terminate TLS. Host defaults to private loopback.
const http=require('node:http'),crypto=require('node:crypto'),{WebSocketServer,WebSocket}=require('ws');
const {VERSION,MAP,MAX,pose,codeValid}=require('../docs/mabar109-protocol.js');
const ORIGIN='https://tddgnwn99.github.io',ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CAPS={rooms:32,peers:8,sockets:64,grace:30000,token:10*60*1000};
function createHosted109({secret,now=Date.now}={}){
 if(typeof secret!=='string'||Buffer.byteLength(secret)<32)throw Error('MABAR109_SECRET min 32 bytes');
 const rooms=new Map(),sockets=new Set(),admission={tokens:40,t:now()};
 const mac=s=>crypto.createHmac('sha256',secret).update(s).digest('base64url');
 const issue=(room,p)=>{const raw=Buffer.from(JSON.stringify({room:room.code,id:p.id,jti:p.jti,exp:now()+CAPS.token})).toString('base64url');return raw+'.'+mac(raw)};
 function verify(token){
  if(typeof token!=='string'||token.length>512||!/^[-\w]+\.[-\w]+$/.test(token))return null;
  const [raw,sig]=token.split('.'),a=Buffer.from(sig),b=Buffer.from(mac(raw));if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return null;
  try{const t=JSON.parse(Buffer.from(raw,'base64url'));return codeValid(t.room)&&/^[a-f0-9]{16}$/.test(t.id)&&/^[a-f0-9]{24}$/.test(t.jti)&&Number.isSafeInteger(t.exp)&&t.exp>now()&&t.exp<=now()+CAPS.token?t:null}catch{return null}
 }
 const server=http.createServer({maxHeaderSize:8192,requestTimeout:10000,headersTimeout:5000},(req,res)=>{
  res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');
  if(req.method==='GET'&&req.url==='/health'){res.writeHead(200,{'Content-Type':'application/json'}).end(JSON.stringify({ok:true,version:VERSION,map:MAP}));return}
  res.writeHead(404).end()
 });
 server.maxConnections=96;server.keepAliveTimeout=5000;
 const wss=new WebSocketServer({noServer:true,maxPayload:MAX,perMessageDeflate:false,autoPong:false});
 function tell(c,m){if(c.ws.readyState!==WebSocket.OPEN)return false;if(c.ws.bufferedAmount>65536){c.ws.terminate();return false}c.ws.send(JSON.stringify(m),err=>{if(err)c.ws.terminate()});return true}
 function reject(c,message){tell(c,{type:'error',message});c.ws.close(1008,'rejected')}
 function remove(room,p){
  if(room.players.get(p.id)!==p)return;
  room.players.delete(p.id);for(const q of room.players.values())if(q.conn)tell(q.conn,{type:'leave',id:p.id});
  if(!room.players.size)rooms.delete(room.code)
 }
 function detach(c){sockets.delete(c);const p=c.player,room=c.room;if(!p||p.conn!==c)return;p.conn=null;p.pose=null;
  for(const q of room.players.values())if(q.conn)tell(q.conn,{type:'leave',id:p.id});
  if(c.explicit)remove(room,p);else p.until=now()+CAPS.grace
 }
 function code(){let k;do{k=Array.from({length:6},()=>ALPHABET[crypto.randomInt(ALPHABET.length)]).join('')}while(rooms.has(k));return k}
 function admit(c,m){
  if(m.version!==VERSION||m.map!==MAP)return reject(c,'Versi peta/protokol berbeda');
  let room,p;
  if(m.type==='resume'){
   const t=verify(m.token);room=t&&rooms.get(t.room);p=t&&room?.players.get(t.id);
   if(!p||p.jti!==t.jti||p.conn||p.until<now())return reject(c,'Sesi berakhir. Gabung atau buat ruang baru.');
  }else if(m.type==='create'||m.type==='join'){
   if(m.type==='create'){
    if(rooms.size>=CAPS.rooms)return reject(c,'Ruang penuh');
    room={code:code(),players:new Map()};rooms.set(room.code,room)
   }else{if(!codeValid(m.code)||!(room=rooms.get(m.code)))return reject(c,'Ruang tidak ditemukan')}
   if(room.players.size>=CAPS.peers)return reject(c,'Ruang maksimal 8 pemain');
   p={id:crypto.randomBytes(8).toString('hex'),conn:null,pose:null,seq:0};room.players.set(p.id,p)
  }else return reject(c,'Permintaan bergabung tidak valid');
  // Rotate session ID on every rejoin, making earlier bearer tokens unusable.
  p.jti=crypto.randomBytes(12).toString('hex');p.conn=c;p.until=0;p.seq=0;p.pose=null;p.poseAt=0;p.relocateAt=-Infinity;c.room=room;c.player=p;
  c.tokenAt=now();tell(c,{type:'welcome',version:VERSION,map:MAP,id:p.id,code:room.code,token:issue(room,p)})
 }
 function receive(c,data,binary){
  let m;const t=now();c.credit=Math.min(15,c.credit+(t-c.rateAt)*.023);c.rateAt=t;
  if(c.credit<1){if(++c.strikes>4)c.ws.close(1008,'rate');return}c.credit--;
  if(binary)return reject(c,'Pesan binary ditolak');try{m=JSON.parse(data.toString('utf8'))}catch{return reject(c,'JSON tidak valid')}
  if(!m||typeof m!=='object'||Array.isArray(m))return reject(c,'Pesan tidak valid');
  if(!c.player)return admit(c,m);
  const p=c.player;if(m.type==='leave'){c.explicit=true;c.ws.close(1000,'leave');return}
  if(!['pose','relocate'].includes(m.type)||Object.keys(m).some(k=>!['type','seq','pose'].includes(k))||!Number.isSafeInteger(m.seq)||m.seq<=p.seq||m.seq>1e9)return reject(c,'State tidak valid');
  const v=pose(m.pose);if(!v)return reject(c,'Pose di luar batas');
  if(m.type==='relocate'&&t-p.relocateAt<2000)return reject(c,'Relokasi terlalu cepat');
  if(p.pose&&m.type!=='relocate'&&Math.hypot(v.x-p.pose.x,v.z-p.pose.z)>12+Math.min(3,(t-p.poseAt)/1000)*60)return reject(c,'Perpindahan tidak valid');
  p.seq=m.seq;p.pose=v;p.poseAt=t;p.relocate=m.type==='relocate';if(p.relocate)p.relocateAt=t
 }
 server.on('upgrade',(req,socket,head)=>{
  const t=now();admission.tokens=Math.min(40,admission.tokens+(t-admission.t)*.005);admission.t=t;
  if(req.url!=='/room109'||req.headers.origin!==ORIGIN||sockets.size>=CAPS.sockets||admission.tokens<1){socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n');return}
  admission.tokens--;
  wss.handleUpgrade(req,socket,head,ws=>{
   const c={ws,born:t,lastPong:t,credit:15,rateAt:t,strikes:0,conn:null,player:null,room:null,explicit:false};sockets.add(c);
   ws.on('message',(d,b)=>receive(c,d,b));ws.on('pong',()=>{c.lastPong=now()});
   ws.on('ping',()=>{if(++c.strikes>4)ws.terminate()});ws.on('error',()=>ws.terminate());ws.on('close',(code,reason)=>{if(code===1000&&String(reason)==='leave')c.explicit=true;detach(c)})
  })
 });
 const loop=setInterval(()=>{
  const t=now();for(const c of sockets){
   if(!c.player&&t-c.born>10000||t-c.lastPong>35000){c.ws.terminate();continue}
   if(!c.pingAt||t-c.pingAt>15000){c.pingAt=t;if(c.ws.readyState===WebSocket.OPEN)c.ws.ping()}
   if(c.player&&t-c.tokenAt>CAPS.token/2){c.tokenAt=t;tell(c,{type:'session',token:issue(c.room,c.player)})}
  }
  for(const room of rooms.values()){
   for(const p of room.players.values())if(!p.conn&&p.until<t)remove(room,p);
   const players=[...room.players.values()].filter(p=>p.conn&&p.pose).map(p=>({id:p.id,seq:p.seq,pose:p.pose,relocate:p.relocate}));
   for(const p of room.players.values())if(p.conn)tell(p.conn,{type:'snapshot',players});
   for(const p of room.players.values())p.relocate=false
  }
 },100);loop.unref();
 return {server,rooms,sockets,listen(port=Number(process.env.PORT||8789),host=process.env.MABAR109_BIND||'127.0.0.1'){return new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,host,()=>resolve(server.address()))})},
  shutdown(){clearInterval(loop);for(const c of sockets)c.ws.terminate();wss.close();return new Promise(resolve=>server.close(resolve))}}
}
module.exports={createHosted109,ORIGIN,CAPS};
if(require.main===module){const h=createHosted109({secret:process.env.MABAR109_SECRET});h.listen().then(a=>console.log('Hosted beta listener, TLS proxy required:',a.address,a.port)).catch(e=>{console.error(e.message);process.exitCode=1});for(const s of ['SIGINT','SIGTERM'])process.once(s,()=>h.shutdown())}
