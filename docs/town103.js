'use strict';
const seats103=[
 ['Teras rumah hijau',4.69,-12.62,-1.02],
 ['Danau Vida',-293,-177,.39],
 ['Gerbang Al-Muhtadin',-621,316,-1.38],
 ['Kios lapangan',35.5,-22,2.88]
];
const activity103={sapu:'Menyapu halaman',jalan:'Berjalan',siram:'Menyiram tanaman',ngobrol:'Mengobrol',paket:'Mengantar paket',antar:'Menyerahkan paket',gerobak:'Jualan keliling',sekolah:'Pulang sekolah',belanja:'Membawa belanjaan',ojek:'Menunggu penumpang',sepeda:'Bersepeda',bola:'Main bola',duduk:'Duduk di teras',ponsel:'Melihat HP',lari:'Jogging',minum:'Minum',diam:'Beristirahat',bengkel:'Bekerja',cuci:'Mencuci motor',layani:'Menjaga warung'};
function benches103(){
 for(const [,x,z,r] of seats103){
  at(x,z,PI-r);
  for(let s of [-.63,.63]){
   box(s,0,0,.066,.452,.4,0x344b47);box(s,0,-.21,.07,.88,.068,0x344b47)
  }
  for(let j=-1;j<=1;j++)box(0,.448,j*.154,1.49,.053,.14,timber);
  for(let j=0;j<2;j++)box(0,.623+.151*j,-.218,1.52,.134,.05,0xa96437);
  block(x,z,1.47,.48,PI-r);at()
 }
}
function placeWatch103(){
 const list=$('#who103');list.innerHTML='';
 const near=(a,b)=>Math.hypot(a.px-pos.x,a.pz-pos.z)-Math.hypot(b.px-pos.x,b.pz-pos.z);
 for(const v of villagers7.filter(active103).sort(near)){
  const b=document.createElement('button');
  b.innerHTML='<span aria-hidden="true" style="--coat:#'+v.col.toString(16).padStart(6,'0')+'">'+v.name[0]+'</span><div>'+v.name+'<small>'+activity103[v.action||v.role]+'</small></div>';
  b.onclick=()=>beginWatch103(v);list.append(b)
 }
 $('#empty103').hidden=!!list.children.length
}
function beginWatch103(target,seat){
 if(vehicle){hide();notice('Turun dari kendaraan dulu');return}
 const run=()=>{
  stop();resetInput();
  if(target){peopleOn=true;$('#crowd').checked=true}
  focus103={target,seat,yaw:seat?seat[3]:PI-target.r-2.41,pitch:seat?-.058:-.16,distance:3.8,eye:null};
  document.body.classList.add('watch103');$('#watch103').hidden=false;
  seatButton104();$('#nextWatch103').hidden=!!seat;$('#watchName103').textContent=seat?seat[0]:target.name;
  $('#action103').textContent=seat?'Duduk santai':activity103[target.action];dirty=true
 };
 if(onHome)enterGame(run);else run()
}
function endWatch103(){
 if(!focus103)return;
 focus103=null;$('#watch103').hidden=true;document.body.classList.remove('watch103');resetInput();armDistance=0;dirty=true
}
function watchEye103(dt){
 const q=focus103,v=q.target;
 if(q.seat&&q.third)return q.eye=seatedEye104(q);
 if(q.seat){
  const [,x,z]=q.seat;return q.eye={x,z,y:level(z,x)+1.23,yaw:q.yaw,pitch:q.pitch,zoom:innerWidth<innerHeight?.72:1}
 }
 const label=activity103[v.action]||'Beraktivitas';
 if($('#action103').textContent!==label)$('#action103').textContent=label;
 const x=v.px,z=v.pz,h=level(z,x)+(v.role==='duduk'?.79:v.role==='bola'?.78:1.04);
 const range=innerWidth<innerHeight?2.94:3.81;
 let dist=range;
 const clearance=angle=>{
  const fx=sin(angle),fz=-cos(angle);
  for(let i=.42;i<range;i+=.17){
   const a=x-fx*i,b=z-fz*i;
   if(occupied(a,b,.2)||hit9(a,b,.16,h))return Math.max(.66,i-.24)
  }
  return range
 };
 dist=clearance(q.yaw);
 if(dist<2.25&&!drag&&(!q.eye||townTime>(q.search||0))){
  const base=q.yaw;let best=dist;
  for(const turn of [.61,-.61,1.18,-1.18,1.79,-1.79,2.45,-2.45,PI]){
   const score=clearance(base+turn)-.17*abs(turn);
   if(score>best){best=score;q.goal=base+turn}
   if(best>range-.22)break
  }
  q.search=townTime+.72;
  if(!q.eye&&q.goal!==undefined)q.yaw=q.goal
 }
 if(drag)q.goal=undefined;
 if(q.goal!==undefined){q.yaw+=deltaAngle(q.goal-q.yaw)*(1-Math.exp(-dt*7.4));dist=clearance(q.yaw)}
 const fx=sin(q.yaw),fz=-cos(q.yaw);
 q.distance=Math.min(dist,mix(q.distance,dist,1-Math.exp(-dt*4.86)));
 const r=q.distance;
 return q.eye={x:x-r*fx,z:z-r*fz,y:h-r*Math.tan(q.pitch),yaw:q.yaw,pitch:q.pitch,zoom:innerWidth<innerHeight?.77:1.11}
}
function configure103(){
 let saved={};
 try{saved=JSON.parse(localStorage.getItem('padurenan103')||'{}')||{}}catch{}
 for(const key of Object.keys(prefs103)){
  const el=$('#pref103'+key);
  if(key==='engines')prefs103[key]=clamp(Number(saved[key]??70)||0,0,100);
  else if(Array.from(el.options).some(o=>Number(o.value)===saved[key]))prefs103[key]=saved[key];
  el.value=String(prefs103[key]);
  el.oninput=()=>{
   prefs103[key]=Number(el.value);dirty=true;
   try{localStorage.setItem('padurenan103',JSON.stringify(prefs103))}catch{}
  }
 }
 $('#life103').onclick=()=>{placeWatch103();menu('#town103')};
 $('#back103').onclick=()=>menu('#places');
 for(const seat of seats103){
  const b=document.createElement('button');b.textContent=seat[0];b.onclick=()=>beginWatch103(null,seat);$('#benches103').append(b)
 }
 $('#stopWatch103').onclick=endWatch103;
 $('#nextWatch103').onclick=()=>{
  const list=villagers7.filter(active103);if(list.length)beginWatch103(list[(list.indexOf(focus103.target)+1)%list.length])
 }
}
function roadSound103(v,hz,to,len,gain,delay=0,kind='triangle'){
 if(!singing||!mix7)return;
 const c=focus103?.eye||pos,x=v.x-c.x,z=v.z-c.z,d=Math.hypot(x,z);
 if(d>24)return;
 const pan=(x*cos(c.yaw)+z*sin(c.yaw))/Math.max(1,d);
 cue7(hz,to,len,gain*acoustics104(c,v)*(1-d/24)**2,pan,delay,kind)
}
let nextFoley103=0;
function foley103(){
 if(townTime<nextFoley103||!peopleOn)return;
 nextFoley103=townTime+.65;
 const c=focus103?.eye||pos;
 for(const v of villagers7){
  if(!active103(v)||Math.hypot(v.px-c.x,v.pz-c.z)>11)continue;
  const a=v.state;
  if(v.action==='sapu'||v.action==='siram'||v.action==='cuci')roadSound103(a,1750,410,.285,.023,0,'noise');
  else if(v.action==='gerobak'&&Math.random()<.27){
   roadSound103(a,1380,1320,.226,.048);roadSound103(a,1550,1420,.31,.041,.24)
  }else if(v.action==='bengkel')roadSound103(a,1421,681,.1,.034);
  else if(v.action==='sepeda')roadSound103(a,2400,1290,.14,.015,0,'noise');
  else if(['ngobrol','duduk','layani'].includes(v.action)&&Math.random()<.46){
   for(let j=0;j<3;j++)roadSound103(a,142+(v.id%5)*23+Math.random()*42,132+Math.random()*52,.14,.014,j*.153)
  }
 }
}
