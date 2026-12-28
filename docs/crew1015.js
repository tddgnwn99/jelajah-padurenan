'use strict';
// Optional Reborn pose extension for the existing V109 relay. A position unit
// is 1/2048 metre, with a 24-bit fractional word. Worst error <0.5 mm.
// No change to packet type, IDs, bounds, rate, relocation or validation.
const CrewPose15=(()=>{
 const radix=16777216,scale=2048,alphabet=' ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-';
 const pack=(n,b)=>Math.floor(n*scale)/scale+(b&(radix-1))/(scale*radix);
 const read=n=>Math.round(n*scale*radix)&(radix-1);
 function encode(p,m){
  const name=m.name.padEnd(8),word=i=>[0,1,2,3].reduce((n,j)=>n*64+Math.max(0,alphabet.indexOf(name[i+j])),0);
  const stamp=0xb50000|m.host<<15|m.time<<12|m.weather<<9|m.phase<<4|m.color<<1|m.style;
  const arg=m.pin?Math.round((m.pin.x+5000)*4):word(0);
  const tail=m.pin?Math.round((m.pin.z+5000)*4):word(4);
  const q={...p,x:pack(p.x,stamp),z:pack(p.z,m.action<<16|m.target),y:pack(p.y,arg),
   yaw:pack(Math.max(-3.141,Math.min(3.141,Math.atan2(Math.sin(p.yaw),Math.cos(p.yaw)))),tail),
   speed:pack(Math.min(59.999,p.speed),m.seat<<22|m.chat<<16|m.grant)};
  return q
 }
 function decode(p){
  const h=read(p.x),cmd=read(p.z),seat=read(p.speed),a=read(p.y),b=read(p.yaw);
  if(h>>>16!==181||(h>>12&7)>6||(h>>9&7)>5)return null;
  const text=n=>[18,12,6,0].map(i=>alphabet[n>>i&63]).join('');
  const action=cmd>>>16,pin=action===7||action===8;
  return {host:!!(h&32768),time:h>>12&7,weather:h>>9&7,phase:(h>>4&31)/32,color:h>>1&7,style:h&1,
   action,target:cmd&65535,name:pin?'':(text(a)+text(b)).trim(),seat:seat>>>22,grant:seat&65535,chat:seat>>16&63,
   pin:pin&&Math.hypot(a-20000,b-20000)<=20000?{x:a/4-5000,z:b/4-5000}:null}
 }
 return {encode,decode}
})();
if(typeof module!=='undefined')module.exports=CrewPose15;

function initCrew15(ui){
 const {pane,open,client,host}=ui,palette=[0x167865,0xb55236,0x3067aa,0xffb337,0x9e447b,0x283a52,0x828b44,0x8c603d];
 const tag=id=>parseInt(id.slice(-4),16),range=p=>Math.hypot(p.x-pos.x,p.z-pos.z);
 const chat=['','Halo!','Ayo jalan','Tunggu','Ikuti aku','Berhenti','Mantap!','Sampai jumpa'];
 const make=(parent,t,txt='',cls='')=>{const b=document.createElement(t);b.textContent=txt;b.className=cls;parent.append(b);return b};
 const btn=(parent,txt,fn)=>{const b=make(parent,'button',txt);b.type='button';b.onclick=fn;return b};
 const profile=make(pane,'div','','p15'),name=make(profile,'input');
 name.maxLength=8;name.placeholder='Nama';name.value='Warga'+(100+Math.floor(Math.random()*900));name.setAttribute('aria-label','Nama pemain');
 const choice=(parent,label,items)=>{const s=make(parent,'select');s.setAttribute('aria-label',label);items.forEach((v,i)=>make(s,'option',v).value=i);return s};
 const tint=choice(profile,'Warna baju',['Giok','Bata','Biru','Kuning','Ungu','Navy','Zaitun','Kopi']);
 const style=choice(profile,'Karakter',['Kasual','Topi']);
 tint.onchange=()=>{const saved=jacket10;jackets10[4]=palette[+tint.value];dress10(4);jacket10=saved};pane.insertBefore(profile,ui.label);
 const body=make(pane,'section','','crew15'),roster=make(body,'div'),actions=make(body,'div','','p15');
 const say=choice(actions,'Pesan cepat',['Sapa teman',...chat.slice(1)]);
 const goPin=btn(actions,'Bagikan pin',()=>share(7)),race=btn(actions,'Balap ke pin',()=>share(8));
 const hostBox=make(body,'div','','p15'),sun=choice(hostBox,'Jam ruang',lights6.map(q=>q.hr)),climate=choice(hostBox,'Cuaca ruang',['Cerah','Berawan','Mendung','Gerimis','Hujan','Seusai hujan']);
 btn(hostBox,'Atur suasana',()=>{time6=+sun.value;cycle10=0;resetCycle10();blendClock104();chooseWeather104(+climate.value);dirty=true});
 const tip=make(document.body,'button','','ride15');tip.hidden=body.hidden=true;
 const wheel15=new Map(),reserved=new Map(),pins=new Map(),labels=new Map(),known=new Map(),guests=new Map();
 let peers=[],mine=false,room='',command=null,ride=null,chatId=0,until=0,n=0,cache='',poseKey='',grantCar=null,retryAt=0,heartbeat=0,wantOpen=false;
 const self=()=>client().own;
 const find=id=>peers.find(p=>p.id===id);
 const matches=(v,id)=>!!id&&tag(id)===v&&[self(),...peers.map(p=>p.id)].filter(x=>x&&tag(x)===v).length===1;
 const capacity=type=>[3,4,8].includes(type)?3:1;
 const seatAt=(p,id)=>p?.m&&p.m.action>=2&&p.m.action<=4&&matches(p.m.target,id)?p.m.action-1:0;
 const person=p=>known.get(p.id)||'Warga '+p.id.slice(-3);
 const shut=()=>{if(!pane.hidden)open.click()};
 function send(action,id,pin=null,ms=12000){command={action,id,pin,end:Date.now()+ms};cache=''}
 function share(action){
  if(!mark9)return notice('Pasang pin di peta dulu');
  if(ride||command&&command.action<7)return notice('Selesaikan permintaan dulu');
  send(action,null,{x:mark9.x,z:mark9.z},6000);
  if(action===8)world15.start('Balap privat',mark9);
  notice(action===7?'Pin dikirim':'Tantangan menuju pin terkirim')
 }
 say.onchange=()=>{if(+say.value){chatId=+say.value;if(!vehicle&&!ride){gesture104='wave';gestureUntil104=townTime+2.2;dirty=true}until=Date.now()+3600;say.value=0}};
 function leave(force=false){
  if(!ride)return;
  const p=find(ride.id)||ride.last;
  if(!force&&Math.abs(p.speed)>.45)return notice('Tunggu kendaraan berhenti');
  let q=null;
  for(let i=0;i<60&&!q;i++){
   const a=p.yaw+Math.PI*(.5+i%12/6),r=(isBike9(p.vehicle)?1.32:2.56)+Math.floor(i/12)*.62;
   const x=p.x+Math.sin(a)*r,z=p.z-Math.cos(a)*r;
   if(free81(x,z,.3)&&(!p.deck||distanceTo5(atas,x,z)<2.2)&&!fleet.some(v=>Math.hypot(x-v.x,z-v.z)<(isBike9(v.type)?1.1:2.4))&&
    (!outside1012(x,z)||!MapRefine109.waterBlocked108(Fusion108.environment.raw,x,z,.25)))q={x,z}
  }
  if(!q&&!force)return notice('Cari tempat lebih lapang untuk turun');
  document.body.classList.remove('seated15');const back=ride.back;ride=null;command=null;cache='';
  Object.assign(pos,q||back,{deck:q?!!p.deck:back.deck});resetFeet81();resetInput();armDistance=0;dirty=true;updateUI();notice('Sudah turun');tip.hidden=true
 }
 function clear(){
  poseKey='';dress10(jacket10);
  if(ride)leave(true);
  room='';reserved.clear();wheel15.clear();peers=[];command=null;guests.clear();known.clear();pins.clear();cache='';body.hidden=tip.hidden=true;
  for(const l of labels.values())l.remove();labels.clear()
 }
 function request(p,mode){
  if(ride||vehicle||flying||orbit||auto)return notice('Turun dan berdiri dulu');
  if(mode===1&&(Math.abs(p.y-here5())>2.1||range(p)>6||Math.abs(p.speed)>.45||p.vehicle<0))return notice('Dekati kendaraan yang berhenti');
  send(mode,p.id);notice('Menunggu persetujuan '+person(p))
 }
 function accept(p){
  if(p.m?.action!==1||!matches(p.m.target,self())||p.age>4000||[...guests.values()].some(g=>g.id===p.id))return;
  if(!vehicle||Math.abs(p.y-here5())>2.1||range(p)>6||Math.abs(speed)>.45||dropping8||p.vehicle>=0||p.fly)return notice('Berhenti dan tunggu teman mendekat');
  for(let i=1;i<=capacity(vehicle.type);i++)if(!guests.has(i)){
   guests.set(i,{id:p.id,at:Date.now()});grantCar=vehicle;passenger101=false;cache='';notice('Kursi '+i+' untuk '+person(p));return
  }
  notice('Kursi penuh')
 }
 function reconcile(now){
  if(command&&(command.end<now||command.id&&!find(command.id)))command=null;
  if(grantCar!==vehicle||!vehicle)guests.clear();
  for(const [i,g] of guests){
   const p=find(g.id);
   if(!p||p.age>4800||!matches(p.m?.target,self())||!(seatAt(p,self())===i||p.m.action===1&&now-g.at<6000))guests.delete(i)
  }
  const leader=peers.filter(p=>p.m?.host).sort((a,b)=>a.id.localeCompare(b.id))[0];
  if(!mine&&leader){
   const m=leader.m;
   if(time6!==m.time||Math.abs(phase10-m.phase)>.031){time6=m.time;phase10=m.phase;lightStep10=-1;blendClock104()}
   if(weather9!==m.weather||forecastAuto104)chooseWeather104(m.weather)
  }
  const p=command&&find(command.id);
  if(command?.action===5&&p?.m?.action===6&&matches(p.m.target,self())&&!vehicle&&!ride){
   command=null;setPin105({x:p.x+1.8*Math.cos(p.yaw),z:p.z+1.8*Math.sin(p.yaw)});$('#teleport109').click();shut()
  }
  if(command?.action===1&&p?.m?.seat&&matches(p.m.grant,self())&&p.vehicle>=0&&p.m.seat<=capacity(p.vehicle)&&
    !vehicle&&!flying&&!auto&&!orbit&&Math.abs(p.y-here5())<2.1&&p.age<3500&&range(p)<6&&Math.abs(p.speed)<.5){
   document.body.classList.add('seated15');ride={yaw:p.yaw,id:p.id,last:p,seat:p.m.seat,back:{...pos},at:now};command=null;stop();resetInput();tps=true;armDistance=0;
   pos.yaw=p.yaw;pos.pitch=-.22;walking6=[0,0];shut();notice('Ikut '+person(p)+' · geser untuk melihat')
  }
  if(ride){
   const d=find(ride.id);
   if(d?.m?.seat===ride.seat&&matches(d.m.grant,self()))ride.at=now-d.age;
   if(!d||d.vehicle!==ride.last.vehicle||d.fly||now-ride.at>4500||range(d)>45)leave(true);
   else ride.last=d
  }
 }
 function refresh(now){
  const incoming=peers.find(p=>p.m&&matches(p.m.target,self())&&[1,5].includes(p.m.action)&&![...guests.values()].some(g=>g.id===p.id));
  tip.hidden=!ride&&!incoming||!pane.hidden||host.hidden;
  tip.textContent=ride?'↓ Turun · '+person(ride.last):incoming?person(incoming)+' · '+(incoming.m.action===1?'Bonceng?':'Teleport?'):'';
  tip.onclick=()=>ride?leave():open.click();
  if(pane.hidden)return;
  const key=[ride?.id,command?.action,guests.size,vehicle?.type,...peers.map(p=>[p.id,person(p),p.vehicle,p.m?.action,p.m?.target,p.m?.chat,pins.get(p.id)?.at,Math.round(range(p)/5)])].join('|');
  if(cache===key)return;cache=key;roster.replaceChildren();
  make(roster,'small',mine?'HOST · '+(peers.length+1)+'/8':'TIM · '+(peers.length+1)+'/8');
  if(!peers.length)make(roster,'p','Bagikan kode ruang ke teman yang memakai V10.16.');
  if(command)btn(roster,'Batalkan',()=>command=null);
  if(ride)btn(roster,'Turun dari kendaraan',()=>leave());
  for(const p of peers){
   const div=make(roster,'div','','row15');
   make(div,'strong',person(p)+(p.m?.host?' ★':'')+' · '+Math.round(range(p))+' m '+(chat[p.m?.chat]||''));
   if(!p.m)continue;
   const current=()=>find(p.id);
   if(matches(p.m.target,self())&&p.m.action===1&&vehicle&&![...guests.values()].some(g=>g.id===p.id))
    btn(div,'Terima',()=>{if(current())accept(current())});
   if(matches(p.m.target,self())&&p.m.action===5&&!ride)btn(div,'Izinkan teleport',()=>send(6,p.id,null,3500));
   if(!ride&&!vehicle&&!command){
    if(p.vehicle>=0)btn(div,isBike9(p.vehicle)?'Bonceng':'Naik mobil',()=>current()&&request(current(),1));
    btn(div,'Minta teleport',()=>current()&&request(current(),5))
   }
   btn(div,'GPS',()=>{if(current()){setPin105({x:current().x,z:current().z});shut()}});
   const share=pins.get(p.id);
   if(share)btn(div,share.race?'Ikut balap':'Pakai pin',()=>{setPin105({...share.pin});if(share.race)world15.start('Balap privat',share.pin);shut()})
  }
 }
 function tick(pose){
  if(wantOpen&&open.isConnected&&!host.hidden){wantOpen=false;if(pane.hidden)open.click()}
  const c=client(),now=Date.now();
  if(c.phase!=='joined'){
   if(room)clear();
   if(c.canResume&&c.phase==='offline'&&now>retryAt&&!document.hidden){retryAt=now+7000;ui.retry.click()}
   return
  }
  if(room!==c.code){clear();tint.onchange();room=c.code;body.hidden=false;hostBox.hidden=!mine;sun.value=time6;climate.value=weather9}
  peers=c.sample();for(const id of wheel15.keys())if(!find(id))wheel15.delete(id);
  for(const [id,v] of reserved)if(find(id)?.vehicle!==v.type)reserved.delete(id);
  for(const p of peers)if(p.vehicle>=0&&!reserved.has(p.id)){
   const v=fleet.find(o=>o.type===p.vehicle&&o!==vehicle&&Math.hypot(p.x-o.x,p.z-o.z)<1.85);if(v)reserved.set(p.id,v)
  }
  for(const p of peers){
   if(p.m?.name)known.set(p.id,p.m.name);
   if(p.m?.pin){
    const prev=pins.get(p.id);
    if(!prev||prev.pin.x!==p.m.pin.x||prev.pin.z!==p.m.pin.z||prev.race!==(p.m.action===8)){
     pins.set(p.id,{at:now,pin:p.m.pin,race:p.m.action===8});notice(person(p)+(p.m.action===8?' mengajak balap':' membagikan pin'))
    }
   }
  }
  for(const id of known.keys())if(!find(id)){known.delete(id);pins.delete(id)}
  reconcile(now);refresh(now);
  if(!pose)return;
  const g=[...guests][n++%Math.max(1,guests.size)];
  const m={name:name.value.trim()||'Warga',host:mine,time:time6,phase:Math.min(31,Math.floor(phase10*32)),weather:weather9,
   style:+style.value,color:+tint.value,action:ride?ride.seat+1:command?.action||0,target:tag(ride?.id||command?.id||'0000'),
   seat:g?.[0]||0,grant:g?tag(g[1].id):0,chat:until>now?chatId:0,pin:command?.pin};
  const key=JSON.stringify(m);
  if(ride){pose.speed=0;pose.deck=!!ride.last.deck}
  const pulse=!!(ride||command||guests.size)&&now-heartbeat>900;
  if(c.update(CrewPose15.encode(pose,m),key!==poseKey||pulse)){poseKey=key;heartbeat=now}
 }
 function follow(){
  if(!ride)return false;
  const p=client().sample().find(a=>a.id===ride.id);
  if(!p||vehicle||flying||orbit||auto||range(p)>45){leave(true);return false}
  if(!drag)pos.yaw+=deltaAngle(p.yaw-ride.yaw);ride.yaw=p.yaw;
  pos.x=p.x;pos.z=p.z;pos.deck=p.deck;feet81=p.y;fall81=0;dirty=true;return true
 }
 function badges(){
  for(const [id,e] of labels){e.hidden=true;if(!find(id)){e.remove();labels.delete(id)}}
  if(!room||host.hidden||photo9||!pane.hidden)return;
  for(const p of peers){
   if(range(p)>42||ride?.id===p.id||p.m?.action>=2&&p.m.action<=4)continue;
   const x=p.x-cam.x,z=p.z-cam.z,y=p.y+(p.vehicle>=0?2.65:2.17)-cam.y,d=x*sx-z*cz,w=d*cp+y*sp;
   if(w<1)continue;
   const X=.5+(x*cz+z*sx)*fx/w/W,Y=.5+(d*sp-y*cp)*fx/w/H;
   if(X<.05||X>.95||Y<.09||Y>.89)continue;
   if(!labels.has(p.id))labels.set(p.id,make(document.body,'span','','tag15'));
   const e=labels.get(p.id);e.hidden=false;e.style.left=X*100+'%';e.style.top=Y*100+'%';e.textContent=person(p)+(chat[p.m?.chat]?' · '+chat[p.m.chat]:'')
  }
 }
 function map(g,k,small){
  for(const p of peers){
   const t=small?Math.min(1,128/k/Math.max(.1,range(p))):1;
   g.beginPath();g.arc(pos.x+(p.x-pos.x)*t,pos.z+(p.z-pos.z)*t,small?10/k:5/k,0,Math.PI*2);
   g.fillStyle='#713df1';g.fill();g.strokeStyle='white';g.lineWidth=2/k;g.stroke()
  }
 }
 function passengers(id){
  if(!id)return [];
  if(id===self())return [...guests].flatMap(([i,q])=>{const a=find(q.id);return seatAt(a,id)===i?[{i,color:palette[a.m.color]}]:[]});
  const list=peers.filter(p=>seatAt(p,id)).map(p=>({i:seatAt(p,id),color:palette[p.m.color]}));
  if(ride?.id===id)list.push({i:ride.seat,color:palette[+tint.value]});return list
 }
 function renderCar(p,d){
  const stamp=performance.now();
  let state=wheel15.get(p.id);
  if(!state||state.type!==p.vehicle){state={type:p.vehicle,t:stamp,yaw:p.yaw,bank:0,s:0};wheel15.set(p.id,state)}
  const dt=Math.min(.18,(stamp-state.t)/1000);
  if(dt>0){
   const turn=clamp(deltaAngle(p.yaw-state.yaw)/dt,-1.2,1.2);
   state.bank+=(-turn*clamp(Math.abs(p.speed)*.046,0,.36)-state.bank)*(1-Math.exp(-dt*8));
   state.s+=dt*p.speed;state.t=stamp;state.yaw=p.yaw
  }
  const v={type:p.vehicle,x:p.x,z:p.z,yaw:p.yaw,deck:p.deck,sample:true,bank:state.bank,handle:-state.bank*.6,uid:tag(p.id),v:Math.abs(p.speed),bounce:0,odometer:state.s,slot103:32+peers.findIndex(a=>a.id===p.id),peer15:p.id,shirt15:palette[p.m?.color||0]};
  if(d<28)fetch101(v.type);
  at(v.x,v.z,-v.yaw);platform=p.y;contact101(v,d);
  if(library101[v.type]?.[0]&&gl)draw101(v,false,d,true);else instantiate(v,false,d,d>20);
  at()
 }
 const home=btn(document.querySelector('#homeMenu .actions'),'Main bersama',()=>{wantOpen=true;$('#startGame').click()});
 home.id='together15';
 home.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" fill="none" stroke-width="2"><circle cx="9" cy="7" r="3"/><path d="M2 20v-2a7 6 0 0 1 14 0v2M16 4q6 3 0 6m2 3q4 1 4 7"/></svg>');
 return {tick,follow,clear,map,badges,passengers,renderCar,palette,peers:()=>peers,host:v=>{mine=v},get riding(){return ride},get active(){return !!room},leave,
  get color(){return palette[+tint.value]},get style(){return +style.value},hideParked:v=>reserved.size&&[...reserved.values()].includes(v)}
}
let crew15=null;
