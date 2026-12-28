'use strict';
/* Additive beta room UI and decorative remote actors.
   No save writes; original single-player and V10.7 are untouched. */
(function(){
 const local=['127.0.0.1','localhost'].includes(location.hostname);let endpoint=null;
 // Only reviewed static configuration can enable remote play; no URL/query/storage overrides.
 if(!local&&location.origin==='https://tddgnwn99.github.io'){try{const u=new URL(window.MABAR109_WSS||'');if(u.protocol==='wss:'&&u.pathname==='/room109'&&!u.username&&!u.password&&!u.search&&!u.hash)endpoint=u.href}catch{}}
 const hosted=!!endpoint;if(!local&&!hosted||!window.WebSocket||!window.PadurenanRoom109)return;
 // Reborn peers share a map locally. The beta service only relays poses.
 const reborn=typeof reborn1012!=='undefined'&&reborn1012;
 const displayCode=s=>reborn?'R-'+s:s;
 const baseLabel=hosted?'Mabar beta':'Mabar lokal';const protocol=window.PadurenanRoom109;
 // Enhanced is staged only; no new service URL or geometry bridge is provided by this file.
 // Both are explicitly provided by a reviewed build; never from query/localStorage.
 let geometry=null,enhanced=null;
 const detectEnhanced=()=>{
  const bridge=window.PadurenanRoomGeometry1010;
  if(!reborn&&hosted&&typeof protocol.enhancedContract==='function'&&bridge&&typeof bridge.getMapToken==='function'&&typeof bridge.lock==='function'&&typeof bridge.unlock==='function'&&typeof bridge.isLocked==='function'){
   try{const u=new URL(window.MABAR1010_WSS||''),contract=protocol.enhancedContract(window.MABAR1010_MAP);
    if(u.protocol==='wss:'&&u.pathname==='/room1010'&&!u.username&&!u.password&&!u.search&&!u.hash&&bridge.getMapToken()===contract.map)return {url:u.href,contract,bridge}
   }catch{}
  }return null
 };
 const lockedEnhanced=()=>{try{return enhanced&&geometry===window.PadurenanRoomGeometry1010&&geometry.getMapToken()===enhanced.contract.map&&geometry.isLocked(enhanced.contract.map)===true}catch{return false}};
 let roomLayers=null,roomTransition=false,roomMode='legacy',client=null;
 const baseLayers=(mode=roomMode)=>{if(roomLayers)return roomLayers===mode&&(mode!=='enhanced'||lockedEnhanced());
  if(mode==='enhanced'){if(!enhanced||geometry!==window.PadurenanRoomGeometry1010||geometry.getMapToken()!==enhanced.contract.map)return false;
   const q=geometry.lock(enhanced.contract.map);if(q?.ok!==true||q.map!==enhanced.contract.map||!lockedEnhanced()){try{geometry.unlock(enhanced.contract.map)}catch{}return false}
  }else if(!reborn){const q=typeof sourceRoomCompatibility1010==='function'?sourceRoomCompatibility1010(true):{ok:true};if(!q?.ok)return false}
  roomLayers=mode;return true};
 const soloLayers=()=>{if(!roomLayers)return;const was=roomLayers;roomLayers=null;
  if(was==='enhanced'){try{geometry.unlock(enhanced.contract.map)}catch{roomLayers=was;state.textContent='Collision map gagal dipulihkan; kembali ke Home sebelum lanjut.'}return}
  if(!reborn&&typeof sourceRoomCompatibility1010==='function')sourceRoomCompatibility1010(false)
 };
 const host=document.createElement('div');host.id='mabar109';host.hidden=true;
 const open=document.createElement('button');open.type='button';open.textContent=baseLabel;open.setAttribute('aria-expanded','false');
 const pane=document.createElement('div');pane.className='mabar109-pane';pane.hidden=true;
 const head=document.createElement('strong');head.textContent=(reborn?'Mabar · Reborn 5 km':'Ruang Mabar · collision V10.9');
 const desc=document.createElement('p');desc.textContent=hosted?'Mabar beta via internet. Jika koneksi lambat, game tunggal tetap bisa dimainkan. Kode ruang hanya untuk teman; simpan game tetap masing-masing. Saat Mabar, tambahan bangunan solo dinonaktifkan agar kompatibel V10.9.':'Dua tab, satu server lokal. Tidak terhubung internet; kotak simpan tetap masing-masing.';
 const modeLabel=document.createElement('label');modeLabel.textContent='Peta ruang ';const select=document.createElement('select');select.setAttribute('aria-label','Peta ruang mabar');for(const [value,title] of [['legacy','Kompatibel V10.9'],['enhanced','Peta lengkap (versi sama)']]){const o=document.createElement('option');o.value=value;o.textContent=title;select.append(o)}modeLabel.append(select);modeLabel.hidden=!enhanced;
 const label=document.createElement('label');label.textContent='Kode ruang ';
 const code=document.createElement('input');code.maxLength=enhanced||reborn?8:6;code.autocomplete='off';code.spellcheck=false;code.placeholder='ABC234';code.setAttribute('aria-label','Kode ruang mabar');label.append(code);
 const create=document.createElement('button');create.type='button';create.textContent='Buat ruang';
 const join=document.createElement('button');join.type='button';join.textContent='Gabung';
 const leave=document.createElement('button');leave.type='button';leave.textContent='Keluar';
 const retry=document.createElement('button');retry.type='button';retry.textContent='Sambung ulang';retry.hidden=true;
 const state=document.createElement('div');state.setAttribute('role','status');state.textContent='Mode tunggal';
 if(reborn){
  code.placeholder='R-ABC234';
  desc.textContent='Gunakan nama panggilan. Bagikan kode R- hanya ke teman. Dekati kendaraan yang berhenti untuk ikut naik.'
 }
 const dismiss=document.createElement('button');dismiss.textContent='Tutup';dismiss.type='button';dismiss.onclick=()=>open.click();dismiss.hidden=!reborn;
 pane.append(dismiss,head,desc,modeLabel,label,create,join,retry,leave,state);host.append(open,pane);document.body.append(host);
 const style=document.createElement('style');style.textContent='#mabar109{position:fixed;right:max(10px,env(safe-area-inset-right));top:70px;z-index:18;font:13px system-ui;color:#e7fff4}#mabar109[hidden],#mabar109 [hidden]{display:none!important}#mabar109 button{padding:8px 10px;background:#173d36;color:#e7fff4;border:1px solid #b4f3d675;border-radius:10px;font:inherit;margin:3px;min-height:38px}#mabar109 .mabar109-pane{position:absolute;right:0;top:44px;background:#173d36f7;border:1px solid #b4f3d675;border-radius:14px;padding:12px;width:min(240px,75vw);box-shadow:0 12px 36px #0007}#mabar109 input{width:95px;background:#102c27;color:#e7fff4;border:1px solid #b4f3d675;border-radius:7px;padding:8px}#mabar109 select{max-width:100%;background:#102c27;color:#e7fff4;border:1px solid #b4f3d675;border-radius:7px;padding:8px}#mabar109 p{margin:6px 0;font-size:12px}#mabar109 [role=status]{overflow-wrap:anywhere;margin-top:6px}';document.head.append(style);
 const setupClient=(mode)=>protocol.makeClient({hosted,extension:reborn?CrewPose15:null,roomContract:mode==='enhanced'?enhanced.contract:null,createTransport:url=>new WebSocket(url),onChange:s=>{
  state.textContent=s.error|| (s.phase==='joined'?'Kode '+displayCode(s.code)+' • '+s.count+' pemain':s.phase==='connecting'?(hosted?'Menyambung… Kamu tetap bisa bermain.':'Menyambung…'):'Mode tunggal');
  create.disabled=join.disabled=s.phase!=='offline'||!!client?.canResume;leave.disabled=s.phase==='offline'&&!client?.canResume;open.textContent=s.phase==='joined'?'Mabar '+s.count:baseLabel;select.disabled=s.phase!=='offline'||!!client?.canResume;retry.hidden=!hosted||!client?.canResume;if(hosted)leave.textContent=s.phase==='connecting'?'Batal / main sendiri':'Keluar';
  if(s.phase==='joined'){code.value=displayCode(s.code);head.textContent=roomMode==='enhanced'?'Ruang Mabar · peta lengkap':(reborn?'Mabar · Reborn 5 km':'Ruang Mabar · collision V10.9');}if(s.phase==='offline'&&!client?.canResume&&!roomTransition)soloLayers();
 }});
 client=setupClient('legacy');
 select.onchange=()=>{if(client.phase!=='offline'||client.canResume){select.value=roomMode;return}roomMode=select.value==='enhanced'&&enhanced?'enhanced':'legacy';code.value='';code.placeholder=roomMode==='enhanced'?'E-ABC234':'ABC234';head.textContent=roomMode==='enhanced'?'Ruang Mabar · peta lengkap':(reborn?'Mabar · Reborn 5 km':'Ruang Mabar · collision V10.9');desc.textContent=roomMode==='enhanced'?'Hanya teman dengan token peta persis sama bisa masuk. Kode ruang berawalan E-.':'Kompatibel V10.9. Tambahan bangunan solo dinonaktifkan saat mabar.'};
 const refreshEnhanced=()=>{if(roomLayers||client.phase!=='offline'||client.canResume)return;const next=detectEnhanced();
  if(!next){if(enhanced){select.value='legacy';select.onchange()}enhanced=null;geometry=null;modeLabel.hidden=true;code.maxLength=reborn?8:6;return}
  enhanced=next;geometry=next.bridge;modeLabel.hidden=false;code.maxLength=8
 };
 refreshEnhanced();
 const active=()=>(reborn?!!heights1012:typeof fusionActive108==='function'&&fusionActive108())&&typeof onHome!=='undefined'&&!onHome;
 open.onclick=()=>{if(reborn)resetInput();pane.hidden=!pane.hidden;open.setAttribute('aria-expanded',String(!pane.hidden))};
 const connect=room=>{if(client.phase!=='offline'||client.canResume){state.textContent='Keluar dari ruang sebelumnya dulu';return}roomTransition=true;try{if(!active())throw Error('Mulai jelajah 5 km dulu');
  const mode=select.value==='enhanced'&&enhanced?'enhanced':'legacy';
  if(reborn&&room!==null){
   if(!room.startsWith('R-'))throw Error('Masukkan kode Reborn lengkap, termasuk R-');
   room=room.slice(2)
  }
  if(room!==null&&((mode==='enhanced'?!protocol.enhancedCodeValid(room):!protocol.codeValid(room))))throw Error(mode==='enhanced'?'Ruang penuh memakai kode E-XXXXXX. Pilih legacy untuk kode 6 karakter.':'Pilih peta lengkap untuk kode E-, atau masukkan kode legacy 6 karakter.');
  roomMode=mode;client.close();client=setupClient(mode);if(!baseLayers(mode))throw Error('Token/collision map belum siap. Pilih mode kompatibel V10.9.');
  if(reborn)crew15.host(room===null);
  client.connect(mode==='enhanced'?enhanced.url:endpoint||((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/room109'),room)
 }catch(e){client.close();soloLayers();state.textContent=e.message}finally{roomTransition=false;if(client.phase==='offline'&&!client.canResume)soloLayers()}};
 create.onclick=()=>connect(null);join.onclick=()=>connect(code.value.trim().toUpperCase());leave.onclick=()=>{client.close();if(reborn)crew15.clear()};retry.onclick=()=>{roomTransition=true;try{if(!baseLayers())throw Error('Mode collision Mabar belum siap');client.retry()}catch(e){client.close();soloLayers();state.textContent=e.message}finally{roomTransition=false;if(client.phase==='offline'&&!client.canResume)soloLayers()}};
 // Pinch/steering gestures in the control canvas remain independent.
 host.addEventListener('pointerdown',e=>e.stopPropagation());host.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
 if(reborn)crew15=initCrew15({host,pane,open,label,retry,client:()=>client});
 const tick=()=>{
  const eligible=active();host.hidden=!eligible||(reborn&&(!document.getElementById('veil').hidden||photo9||survey9!==null));
  if(!eligible){if(reborn&&crew15.active)crew15.clear();if(client.phase!=='offline'||client.canResume)client.close();soloLayers();pane.hidden=true;return}
  if(client.phase==='offline'&&!client.canResume){soloLayers();refreshEnhanced()}
  if(hosted&&client.phase==='offline'&&!retry.hidden&&!client.canResume){retry.hidden=true;select.disabled=false;create.disabled=join.disabled=false;leave.disabled=true;state.textContent='Sesi lama berakhir. Buat ruang baru atau gabung dengan kode baru. Mode tunggal tetap aktif.'}
  if(roomLayers==='enhanced'&&!lockedEnhanced()){client.close();soloLayers();state.textContent='Collision map berubah; ruang ditutup sebelum sinkronisasi. Pilih peta kompatibel.';return}
  if(client.phase!=='joined'||document.hidden){if(reborn&&!document.hidden)crew15.tick();return}
  const pose={x:pos.x,z:pos.z,y:here5(),yaw:vehicle?vehicle.yaw:pos.yaw,speed:vehicle?speed:Math.hypot(walking6[0],walking6[1])*2.64,vehicle:vehicle?vehicle.type:-1,deck:!!vehicle?.deck,fly:!!flying};if(reborn)crew15.tick(pose);else client.update(pose);
  if(client.count>1)dirty=true;
 };
 setInterval(tick,100);window.addEventListener('pagehide',()=>client.close());
 // Render ground ghosts only, with existing pedestrian/vehicle geometry.
 // Ghosts deliberately do not enter fleet, actor collisions, saves, traffic or AI.
 window.drawMabar109=function(c){
  if(!active()||client.phase!=='joined'||(roomLayers==='enhanced'&&!lockedEnhanced())||(!reborn&&c.y>39)||survey9!==null)return;
  const far=economy107()?32:52,limit=economy107()?4:7;
  const peers=client.sample().filter(p=>(reborn||!p.fly)&&Math.hypot(p.x-c.x,p.z-c.z)<far&&(!reborn||!(p.m?.action>=2&&p.m.action<=4))&&(Math.hypot(p.x-pos.x,p.z-pos.z)>1.7||reborn&&p.vehicle>=0)).sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z)).slice(0,limit);
  for(const p of peers){
   const d=Math.hypot(p.x-c.x,p.z-c.z),i=parseInt(p.id.slice(-2),16);
   const y=reborn?p.y:surface5(p.x,p.z,p.deck);if(!Number.isFinite(y)||Math.abs(y-p.y)>7)continue;
   walkersVisible=true;
   if(p.vehicle>=0&&p.vehicle<models.length){if(reborn){crew15.renderCar(p,d);continue}instantiate({type:p.vehicle,x:p.x,z:p.z,yaw:p.yaw,deck:p.deck,sample:true},false,d,d>20||economy107());at()}
   else if(actors102<actorLimit102()){
    actors102++;walker(i,p.x,p.z,Math.PI-p.yaw,performance.now()*.008*Math.min(1,Math.abs(p.speed)),reborn&&p.m?crew15.palette[p.m.color]:0x4ca5a5,0x334953,reborn&&p.m?p.m.style*2:i%3,d>18,{pace:Math.min(1,Math.abs(p.speed)),glance:0,task:p.m?.chat?2:0,remoteY:reborn?p.y:null,air:p.fly});at();
   }
  }
 };
 Object.defineProperty(window,'mabar109Client',{configurable:true,get:()=>client}); // inspection only; game saves never read this object
})();