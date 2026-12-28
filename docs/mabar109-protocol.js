'use strict';
/* V10.9 localhost-only room prototype. No persistent state, account or identity beyond a room-scoped random id. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.PadurenanRoom109=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 const VERSION='v109-room-1',MAP='padurenan-v108-geo-20261226',ENHANCED_VERSION='v1010-room-1',MAX=4096;
 const mapTokenValid=m=>typeof m==='string'&&/^padurenan-v1010-geo-sha256:[0-9a-f]{64}$/.test(m);
 const enhancedContract=map=>{if(!mapTokenValid(map))throw Error('Token collision map tidak valid');return Object.freeze({version:ENHANCED_VERSION,map})};
 const TYPES=new Set([-1,0,1,2,3,4,5,6,7,8]);
 const finite=n=>typeof n==='number'&&Number.isFinite(n);
 const normalize=a=>Math.atan2(Math.sin(a),Math.cos(a));
 const codeValid=c=>typeof c==='string'&&/^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/.test(c);
 const enhancedCodeValid=c=>typeof c==='string'&&/^E-[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/.test(c);
 const idValid=id=>typeof id==='string'&&/^[0-9a-f]{16}$/.test(id);
 function pose(p){
  if(!p||typeof p!=='object'||Array.isArray(p)||![p.x,p.z,p.y,p.yaw,p.speed].every(finite)||Math.hypot(p.x,p.z)>5001||p.y<-120||p.y>5000||Math.abs(p.yaw)>1e7||Math.abs(p.speed)>60||!TYPES.has(p.vehicle)||typeof p.deck!=='boolean'||typeof p.fly!=='boolean')return null;
  return {x:p.x,z:p.z,y:p.y,yaw:normalize(p.yaw),speed:p.speed,vehicle:p.vehicle,deck:p.deck,fly:p.fly};
 }
 function lerpPose(a,b,t){
  if(!a||!b||a.vehicle!==b.vehicle||a.deck!==b.deck||a.fly!==b.fly||Math.hypot(a.x-b.x,a.z-b.z)>45)return b||a;
  t=Math.max(0,Math.min(1,t));
  return {...b,x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,y:a.y+(b.y-a.y)*t,yaw:normalize(a.yaw+normalize(b.yaw-a.yaw)*t),speed:a.speed+(b.speed-a.speed)*t};
 }
 /* Transport adapter contract: createTransport(url) returns WebSocket-compatible instance. */
 function makeClient({createTransport,now=()=>Date.now(),onChange=()=>{},delay=100,hosted=false,coldStart={windowMs:90000,attemptMs:20000,retryMs:2500},extension=null,roomContract=null}={}){
  const contract=roomContract===null?Object.freeze({version:VERSION,map:MAP}):enhancedContract(roomContract.map);
  if(roomContract!==null&&roomContract.version!==contract.version)throw Error('Versi ruang baru tidak valid');
  const roomVersion=contract.version,roomMap=contract.map,roomCodeValid=roomVersion===ENHANCED_VERSION?enhancedCodeValid:codeValid;
  let socket=null,own=null,code=null,phase='offline',error='',seq=0,lastSend=-Infinity,lastPose=null,generation=0,rejected=false,resumeToken=null,resumeCode=null,resumeURL=null,resumeUntil=0,timer=null;
  const peers=new Map();
  const changed=()=>onChange({phase,code,own,error,count:peers.size+(own?1:0)});
  const close=(keepResume=false)=>{generation++;clearTimeout(timer);timer=null;const old=socket;socket=null;try{if(!keepResume)old?.close(1000,'leave')}catch{};if(!keepResume){resumeToken=resumeCode=resumeURL=null;resumeUntil=0;}own=code=null;peers.clear();phase='offline';seq=0;lastSend=-Infinity;lastPose=null;changed()};
  function send(o){if(socket?.readyState!==1)return false;socket.send(JSON.stringify(o));return true}
  function connect(url,requested=null,retry=false){
   if(requested!==null&&!roomCodeValid(requested))throw Error('Kode ruang tidak valid');
   const token=retry?resumeToken:null;if(retry&&(!token||now()>=resumeUntil))throw Error('Sesi lama berakhir. Buat ruang baru atau gabung dengan kode baru.');close(retry);error='';rejected=false;phase='connecting';changed();
   const gen=generation,deadline=now()+(retry?Math.max(0,resumeUntil-now()):coldStart.windowMs);
   const valid=()=>gen===generation;
   const fail=message=>{close(hosted&&!!resumeToken);error=message;changed()};
   function launch(){
    if(!valid())return;let opened=false,s;
    const current=()=>valid()&&socket===s;
    const lost=()=>{if(!current())return;clearTimeout(timer);timer=null;socket=null;try{s?.close()}catch{}
     if(hosted&&!opened&&!rejected&&now()+coldStart.retryMs<deadline){error=retry?'Sambung ulang sesi…':'Koneksi belum siap. Mencoba lagi…';changed();timer=setTimeout(launch,coldStart.retryMs);return}
     const wasJoined=phase==='joined';if(wasJoined&&hosted&&resumeToken)resumeUntil=now()+30000;
     if(rejected){resumeToken=resumeCode=resumeURL=null;resumeUntil=0}
     fail(rejected?error:wasJoined?'Terputus. Sambung ulang dalam 30 detik; mode tunggal tetap aktif.':retry?'Sesi lama mungkin berakhir. Buat ruang baru atau gabung dengan kode baru.':opened?'Sambungan tidak dikonfirmasi. Coba buat/gabung lagi; mode tunggal tetap aktif.':'Server belum siap. Coba lagi nanti atau lanjut sendiri.');
    };
    try{s=socket=createTransport(url)}catch(e){if(hosted){s=socket=null;lost();return}throw e}
    if(hosted)timer=setTimeout(lost,Math.max(1,Math.min(coldStart.attemptMs,deadline-now())));
   s.addEventListener('open',()=>{if(!current())return;opened=true;clearTimeout(timer);if(hosted)timer=setTimeout(lost,Math.max(1,Math.min(10000,deadline-now())));send(token?{type:'resume',token,version:roomVersion,map:roomMap}:{type:requested?'join':'create',code:requested,version:roomVersion,map:roomMap})});
   s.addEventListener('message',e=>{
    if(!current()||typeof e.data!=='string'||e.data.length>32768)return;
    let m;try{m=JSON.parse(e.data)}catch{return}
    if(m.type==='welcome'&&(m.version!==roomVersion||m.map!==roomMap)){rejected=true;error='Versi peta/protokol berbeda. Keluar dan pilih ruang kompatibel.';changed();if(hosted)lost();else{close();changed()}return}
    if(m.type==='welcome'&&roomCodeValid(m.code)&&idValid(m.id)&&m.version===roomVersion&&m.map===roomMap){clearTimeout(timer);timer=null;phase='joined';error='';code=m.code;own=m.id;if(hosted&&typeof m.token==='string'&&m.token.length<=512){resumeToken=m.token;resumeCode=code;resumeURL=url}changed();return}
    if(hosted&&m.type==='session'&&phase==='joined'&&typeof m.token==='string'&&m.token.length<=512){resumeToken=m.token;return}
    if(m.type==='error'){rejected=true;error=String(m.message||'Sambungan ditolak').slice(0,120);changed();return}
    if(m.type==='leave'&&idValid(m.id)){peers.delete(m.id);changed();return}
    if(m.type==='snapshot'&&Array.isArray(m.players)&&m.players.length<=8&&phase==='joined'){
     const alive=new Set(),at=now();
     for(const v of m.players){if(!idValid(v.id)||v.id===own||!Number.isSafeInteger(v.seq))continue;alive.add(v.id);
      const b=pose(v.pose);if(!b)continue;
      if(extension)b.m=extension.decode(b);
      const prev=peers.get(v.id);if(prev&&v.seq<=prev.seq){prev.tSeen=at;continue;}
      const snap=!prev||v.relocate||Math.hypot(b.x-prev.b.x,b.z-prev.b.z)>45;
      const a=snap?b:lerpPose(prev.a,prev.b,(at-prev.at)/delay);
      peers.set(v.id,{a,b,at,seq:v.seq,tSeen:at});
     }
     for(const id of peers.keys())if(!alive.has(id))peers.delete(id);
     changed();
    }
   });
   s.addEventListener('close',()=>{if(!current())return;if(hosted){lost();return}const prev=error;close();error=prev||'Terputus. Mode tunggal tetap aktif.';changed()});
   s.addEventListener('error',()=>{if(!current())return;if(!hosted){error='Server lokal tidak tersedia.';changed()}});
   }
   launch();
  }
  function update(input,changedExtension=false){
   if(phase!=='joined')return false;
   const p=pose(input);const t=now();if(!p||t-lastSend<95)return false;
   if(hosted&&!(extension&&changedExtension)&&lastPose&&Math.hypot(p.x-lastPose.x,p.z-lastPose.z)<.035&&Math.abs(p.y-lastPose.y)<.035&&Math.abs(normalize(p.yaw-lastPose.yaw))<.015&&Math.abs(p.speed-lastPose.speed)<.05&&(p.speed===0)===(lastPose.speed===0)&&p.vehicle===lastPose.vehicle&&p.deck===lastPose.deck&&p.fly===lastPose.fly)return false;
   const relocate=!!lastPose&&Math.hypot(p.x-lastPose.x,p.z-lastPose.z)>45;
   if(!send({type:relocate?'relocate':'pose',seq:++seq,pose:p}))return false;
   lastSend=t;lastPose=p;return true;
  }
  function sample(t=now()){
   const out=[];
   for(const[id,v]of peers){if(!hosted&&t-v.tSeen>5000)continue;out.push({id,age:t-v.at,...lerpPose(v.a,v.b,(t-v.at)/delay)})}
   return out;
  }
  return {get contract(){return contract},connect,close:()=>{if(hosted)error='';close()},retry:()=>{if(!resumeToken||!resumeURL)throw Error('Sesi tidak tersedia');connect(resumeURL,resumeCode,true)},get canResume(){return hosted&&!!resumeToken&&phase==='offline'&&now()<resumeUntil},update,sample,get phase(){return phase},get code(){return code},get own(){return own},get count(){return peers.size+(own?1:0)}};
 }
 return {VERSION,MAP,ENHANCED_VERSION,MAX,mapTokenValid,enhancedContract,enhancedCodeValid,pose,lerpPose,codeValid,idValid,makeClient};
});