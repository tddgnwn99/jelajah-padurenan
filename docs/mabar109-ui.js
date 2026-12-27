'use strict';
/* Additive localhost-only room UI and decorative remote actors.
   No save writes; original single-player and V10.7 are untouched. */
(function(){
 const local=['127.0.0.1','localhost'].includes(location.hostname);let endpoint=null;
 // Only reviewed static configuration can enable remote play; no URL/query/storage overrides.
 if(!local&&location.origin==='https://tddgnwn99.github.io'){try{const u=new URL(window.MABAR109_WSS||'');if(u.protocol==='wss:'&&u.pathname==='/room109'&&!u.username&&!u.password&&!u.search&&!u.hash)endpoint=u.href}catch{}}
 const hosted=!!endpoint;if(!local&&!hosted||!window.WebSocket||!window.PadurenanRoom109)return;
 const baseLabel=hosted?'Mabar beta':'Mabar lokal';let roomLayers=false,roomTransition=false;
 const baseLayers=()=>{if(roomLayers)return true;const q=typeof sourceRoomCompatibility1010==='function'?sourceRoomCompatibility1010(true):{ok:true};if(!q?.ok)return false;roomLayers=true;return true};
 const soloLayers=()=>{if(!roomLayers)return;roomLayers=false;if(typeof sourceRoomCompatibility1010==='function')sourceRoomCompatibility1010(false)};
 const protocol=window.PadurenanRoom109;
 const host=document.createElement('div');host.id='mabar109';host.hidden=true;
 const open=document.createElement('button');open.type='button';open.textContent=baseLabel;open.setAttribute('aria-expanded','false');
 const pane=document.createElement('div');pane.className='mabar109-pane';pane.hidden=true;
 const head=document.createElement('strong');head.textContent='Ruang Mabar · collision V10.9';
 const desc=document.createElement('p');desc.textContent=hosted?'Mabar beta via internet. Jika koneksi lambat, game tunggal tetap bisa dimainkan. Kode ruang hanya untuk teman; simpan game tetap masing-masing. Saat Mabar, tambahan bangunan solo dinonaktifkan agar kompatibel V10.9.':'Dua tab, satu server lokal. Tidak terhubung internet; kotak simpan tetap masing-masing.';
 const label=document.createElement('label');label.textContent='Kode ruang ';
 const code=document.createElement('input');code.maxLength=6;code.autocomplete='off';code.spellcheck=false;code.placeholder='ABC234';code.setAttribute('aria-label','Kode ruang mabar');label.append(code);
 const create=document.createElement('button');create.type='button';create.textContent='Buat ruang';
 const join=document.createElement('button');join.type='button';join.textContent='Gabung';
 const leave=document.createElement('button');leave.type='button';leave.textContent='Keluar';
 const retry=document.createElement('button');retry.type='button';retry.textContent='Sambung ulang';retry.hidden=true;
 const state=document.createElement('div');state.setAttribute('role','status');state.textContent='Mode tunggal';
 pane.append(head,desc,label,create,join,retry,leave,state);host.append(open,pane);document.body.append(host);
 const style=document.createElement('style');style.textContent='#mabar109{position:fixed;right:max(10px,env(safe-area-inset-right));top:70px;z-index:18;font:13px system-ui;color:#e7fff4}#mabar109[hidden],#mabar109 [hidden]{display:none!important}#mabar109 button{padding:8px 10px;background:#173d36;color:#e7fff4;border:1px solid #b4f3d675;border-radius:10px;font:inherit;margin:3px;min-height:38px}#mabar109 .mabar109-pane{position:absolute;right:0;top:44px;background:#173d36f7;border:1px solid #b4f3d675;border-radius:14px;padding:12px;width:min(240px,75vw);box-shadow:0 12px 36px #0007}#mabar109 input{width:95px;background:#102c27;color:#e7fff4;border:1px solid #b4f3d675;border-radius:7px;padding:8px}#mabar109 p{margin:6px 0;font-size:12px}#mabar109 [role=status]{overflow-wrap:anywhere;margin-top:6px}';document.head.append(style);
 const client=protocol.makeClient({hosted,createTransport:url=>new WebSocket(url),onChange:s=>{
  state.textContent=s.error|| (s.phase==='joined'?'Kode '+s.code+' • '+s.count+' pemain':s.phase==='connecting'?(hosted?'Menyambung… Kamu tetap bisa bermain.':'Menyambung…'):'Mode tunggal');
  create.disabled=join.disabled=s.phase!=='offline';leave.disabled=s.phase==='offline';open.textContent=s.phase==='joined'?'Mabar '+s.count:baseLabel;retry.hidden=!hosted||!client.canResume;if(hosted)leave.textContent=s.phase==='connecting'?'Batal / main sendiri':'Keluar';
  if(s.phase==='joined')code.value=s.code;if(s.phase==='offline'&&!client.canResume&&!roomTransition)soloLayers();
 }});
 const active=()=>typeof fusionActive108==='function'&&fusionActive108()&&typeof onHome!=='undefined'&&!onHome;
 open.onclick=()=>{pane.hidden=!pane.hidden;open.setAttribute('aria-expanded',String(!pane.hidden))};
 const connect=room=>{roomTransition=true;try{if(!active())throw Error('Mulai jelajah 5 km dulu');if(!baseLayers())throw Error('Mode collision Mabar belum siap');client.connect(endpoint||((location.protocol==='https:'?'wss:':'ws:')+'//'+location.host+'/room109'),room)}catch(e){client.close();soloLayers();state.textContent=e.message}finally{roomTransition=false;if(client.phase==='offline'&&!client.canResume)soloLayers()}};
 create.onclick=()=>connect(null);join.onclick=()=>connect(code.value.trim().toUpperCase());leave.onclick=()=>client.close();retry.onclick=()=>{roomTransition=true;try{if(!baseLayers())throw Error('Mode collision Mabar belum siap');client.retry()}catch(e){soloLayers();state.textContent=e.message}finally{roomTransition=false;if(client.phase==='offline'&&!client.canResume)soloLayers()}};
 // Pinch/steering gestures in the control canvas remain independent.
 host.addEventListener('pointerdown',e=>e.stopPropagation());host.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
 const tick=()=>{
  const eligible=active();host.hidden=!eligible;
  if(!eligible){if(client.phase!=='offline'||client.canResume)client.close();soloLayers();pane.hidden=true;return}
  if(client.phase==='offline'&&!client.canResume)soloLayers();
  if(hosted&&client.phase==='offline'&&!retry.hidden&&!client.canResume){retry.hidden=true;state.textContent='Sesi lama berakhir. Buat ruang baru atau gabung dengan kode baru. Mode tunggal tetap aktif.'}
  if(client.phase!=='joined'||document.hidden)return;
  client.update({x:pos.x,z:pos.z,y:here5(),yaw:vehicle?vehicle.yaw:pos.yaw,speed:vehicle?speed:Math.hypot(walking6[0],walking6[1])*2.64,vehicle:vehicle?vehicle.type:-1,deck:!!vehicle?.deck,fly:!!flying});
  if(client.count>1)dirty=true;
 };
 setInterval(tick,100);window.addEventListener('pagehide',()=>client.close());
 // Render ground ghosts only, with existing pedestrian/vehicle geometry.
 // Ghosts deliberately do not enter fleet, actor collisions, saves, traffic or AI.
 window.drawMabar109=function(c){
  if(!active()||client.phase!=='joined'||c.y>39||survey9!==null)return;
  const far=economy107()?32:52,limit=economy107()?4:7;
  const peers=client.sample().filter(p=>!p.fly&&Math.hypot(p.x-c.x,p.z-c.z)<far&&Math.hypot(p.x-pos.x,p.z-pos.z)>1.7).sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z)).slice(0,limit);
  for(const p of peers){
   const d=Math.hypot(p.x-c.x,p.z-c.z),i=parseInt(p.id.slice(-2),16);
   const y=surface5(p.x,p.z,p.deck);if(!Number.isFinite(y)||Math.abs(y-p.y)>7)continue;
   walkersVisible=true;
   if(p.vehicle>=0&&p.vehicle<models.length){instantiate({type:p.vehicle,x:p.x,z:p.z,yaw:p.yaw,deck:p.deck,sample:true},false,d,d>20||economy107());at()}
   else if(actors102<actorLimit102()){
    actors102++;walker(i,p.x,p.z,Math.PI-p.yaw,performance.now()*.008*Math.min(1,Math.abs(p.speed)),0x4ca5a5,0x334953,i%3,d>18,{pace:Math.min(1,Math.abs(p.speed)),glance:0,task:0});at();
   }
  }
 };
 window.mabar109Client=client; // inspection only; game saves never read this object
})();