'use strict';
let gate104=1,gateGoal104=1,lastHorn104=-10,horns104=0,gesture104='',gestureUntil104=0;
let drink104=0,kicked104=-10,ballFrom104=63;
const saung104=['Saung simpang',4.08,36.74,-.84];
const visits104=[
 ['Teras & bengkel',4.9,-10.8,8.6],['Kios lapangan',36,-24.5,6],
 ['Saung simpang',4.08,36.74,6],['Main bola',63,-24,7.5],
 ['Danau Vida',-293,-177,13],['Halaman masjid',-642,318,13],
 ['Gerbang sekolah',-621,316,8]
];
function here104(){
 if(orbit||flying||auto||focus103||survey9!==null||here5()-level(pos.z,pos.x)>1.5)return -1;
 return visits104.findIndex(([,x,z,r])=>Math.hypot(pos.x-x,pos.z-z)<r)
}
function prompt104(){
 const b=$('#near104'),id=here104();
 b.hidden=id<0||vehicle&&abs(speed)>.25;
 if(!b.hidden&&b.textContent!==visits104[id][0])b.textContent=visits104[id][0]
}
function gateHit104(x,z,r,y){
 return doorHit107(x,z,r,y)||gate104<.998&&abs(z+8.01)<.05+r&&abs(x-6.51+gate104*1.39)<.692+r&&y<level(z,x)+1.69
}
function tickLocal104(dt){
 if(gateGoal104===0&&abs(pos.x-6.51)<.99&&abs(pos.z+8.01)<.47)gateGoal104=1;
 if(gate104!==gateGoal104){gate104+=clamp(gateGoal104-gate104,-dt*1.32,dt*1.32);dirty=true}
 if(gesture104&&townTime>gestureUntil104){gesture104='';dirty=true}
 if(cycle10&&Math.floor(townTime)!==Math.floor(townTime-dt)){
  const t=clockLabel104(),d=$('#clock6');d.dataset.time=t;d.title='Suasana · '+t;d.setAttribute('aria-label',d.title)
 }
}
function gesturePlayer104(name,duration=2.4){
 gesture104=name;gestureUntil104=townTime+duration;dirty=true
}
function reactHorn104(){
 horns104=townTime-lastHorn104<2.6?horns104+1:1;lastHorn104=townTime;
 if(horns104<3||!peopleOn)return;
 const n=villagers7.find(v=>active103(v)&&Math.hypot(v.px-pos.x,v.pz-pos.z)<11);
 if(n){notice(n.name+' · “Pelan-pelan, ya. Banyak yang lewat.”');horns104=0}
}
function actions104(){
 if(fusionActive108()&&!retainedNear108(pos.x,pos.z)){notice('Interaksi lokal belum dipadukan · tersedia di V10.7');return}
 if(onHome){enterGame(actions104);return}
 const id=here104(),list=$('#choices104');
 const add=(title,run)=>{
  const b=document.createElement('button');b.textContent=title;
  b.onclick=()=>{hide();run();dirty=true};list.append(b)
 };
 list.replaceChildren();
 const sit=seat=>add('Duduk di '+seat[0].toLowerCase(),()=>beginWatch103(null,seat));
 if(vehicle&&id>=0)add('Parkir & turun',()=>{speed=0;pilot=false;useVehicle()});
 if(id===0){
  add('Rumah hijau',()=>phone105(12));
  if(!vehicle){
   add(gateGoal104?'Tutup pagar':'Buka pagar',()=>{
    if(abs(pos.z+8.01)<.5&&abs(pos.x-6.51)<1)return notice('Mundur satu langkah dulu');
    gateGoal104=1-gateGoal104;cue7(510,212,.68,.049,0,0,'noise')
   });sit(seats103[0])
  }
  const v=vehicle||closestVehicle();
  if(v){
   const names=['Krem','Hijau','Burgundi','Biru','Grafit'];
   names.forEach((name,i)=>add('Cat '+name.toLowerCase()+(play105.free?'':' · Rp9.000'),()=>{
    if(!pay105(9))return;if(!v.type)v.paint8=i;else v.tint104=colors8[i];
    notice('Warna '+name.toLowerCase()+' terpasang');cue7(2200,440,.41,.047,0,0,'noise')
   }))
  }
 }
 if(!vehicle){
  if(id===1){
   add(drink104?'Minum es teh':play105.free?'Beli es teh':'Beli es teh · Rp3.000',()=>{
    if(drink104){if(!tps)perspective();drink104=0;gesturePlayer104('drink',2.3);cue7(1300,442,.51,.03,0,0,'noise');notice('Segar!')}
    else{if(!pay105(3))return;drink104=1;notice('Es teh siap. Buka lagi untuk minum.');cue7(934,1280,.22,.034)}
   });sit(seats103[3])
  }
  if(id===2)sit(saung104);
  if(id===3&&peopleOn&&time6<5&&!rain103())add('Tendang bola',()=>{
   if(!tps)perspective();ballFrom104=clamp(pos.x,58.9,67.1);kicked104=townTime;
   gesturePlayer104('kick',.63);cue7(164,44,.23,.09)
  });
  if(id===4)sit(seats103[1]);
  if(id===6)sit(seats103[2]);
  if(!orbit&&!flying&&!auto){
   for(const [key,text] of [['wave','Lambaikan tangan'],['phone','Lihat HP']])add(text,()=>{
    if(!tps)perspective();gesturePlayer104(key,3.4)
   })
  }
 }
 add('Mode foto',()=>setPhoto9(true));
 $('#tips104').textContent=id<0?'Cari aktivitas di teras rumah hijau, kios lapangan, saung simpang dan Danau Vida.':id===0?'Pagar geser ada di pintu ruang servis. Dekati kendaraan untuk mengecat bodi.':id===1?'Transaksi di kios ini hanya simulasi.':id===3?'Dika dan Ari bermain saat cuaca cerah sebelum malam.':'Geser layar untuk melihat sekeliling.';
 menu('#actions104')
}
function configure104(){
 setupPhoto104();
 $('#near104').onclick=$('#local104').onclick=actions104;
 $('#instant104').onchange=e=>{
  if(!e.target.value)return;
  clock104(+e.target.value);refreshClock10();e.target.value='';
  if(!onHome){hide();notice('Jam '+clockLabel104())}
 };
 const b=document.createElement('button');b.textContent=saung104[0];b.onclick=()=>beginWatch103(null,saung104);$('#benches103').append(b);
 $('#seatView104').onclick=()=>{
  const q=focus103;if(!q?.seat)return;
  q.third=!q.third;q.yaw=q.seat[3]+(q.third?1.23:0);q.pitch=q.third?-.235:-.058;seatButton104();dirty=true
 }
}
function seatButton104(){
 const b=$('#seatView104');b.hidden=!focus103?.seat;
 b.textContent=focus103?.third?'FPS':'TPS'
}
function seatedEye104(q){
 const [,x,z]=q.seat;
 let d=2.55;
 for(let i=.97;i<=d;i+=.15){
  const a=x-sin(q.yaw)*i,b=z+cos(q.yaw)*i;
  if(occupied(a,b,.16)||hit9(a,b,.13,level(b,a)+1.2)){d=Math.max(.4,i-.185);break}
 }
 const h=level(z,x)+(q.seat===saung104?.26:0);
 return {x:x-d*sin(q.yaw),z:z+d*cos(q.yaw),y:h+1.04-d*Math.tan(q.pitch),yaw:q.yaw,pitch:q.pitch,zoom:innerWidth<innerHeight?.78:1}
}
function reverse104(v){
 const [,,,,,,rear,w]=spec101[v.type];
 at(v.x,v.z,-v.yaw);platform=surface5(v.x,v.z,v.deck);
 for(let s of [-1,1]){
  const i=crowd.length;
  box(w*s*.76,v.type===5?.62:.66,rear+.011,.19,.086,.038,0xffffff);
  for(let k=i+9;k<crowd.length;k+=10)crowd[k]=0x0dfaf6dc
 }
 at()
}
function drawBall104(){
 const t=townTime-kicked104,u=clamp(t/2.4,0,1),arc=sin(u*PI);
 const x=t<2.4?mix(ballFrom104,63+3.75*sin(townTime*1.95),u):63+3.75*sin(townTime*1.95);
 const z=t<2.4?-24-arc*5:-24;
 const y=.165+.45*abs(cos(townTime*1.95))+arc*abs(sin(u*PI*3))*1.58;
 at(x,z);oval(0,y,0,.138,.138,.138,0xffd485,7);spot(0,0,.17,.17,0x685437,.062,7);at()
}
function localScene104(c){
 if(rearPass101||c.y>28)return;
 lakeside105(c);falling107(c);
 const q=focus103;
 if(prefs103.animals&&peopleOn&&time6>4&&!rain103()){
  const m=fleet[1];
  if(m&&vehicle!==m&&m.type===1&&Math.hypot(c.x-m.x,c.z-m.z)<13&&Math.hypot(m.x-2.04,m.z-25.8)<.5){
   cat7(m.x-.2*sin(m.yaw),m.z+.2*cos(m.yaw),PI-m.yaw,true,0xe7b17c,.943)
  }
 }
 if(q?.seat&&q.third&&actor9){
  const [,x,z,yaw]=q.seat;
  if(Math.hypot(c.x-x,c.z-z)>.65)person9(x+.166*sin(yaw),z-.166*cos(yaw),level(z,x)+(q.seat===saung104?.23:0),PI-yaw,0,true)
 }
 const low=!gl||economy107()||quality6==='auto'&&budget6<460000;
 const near=(x,z,r)=>abs(c.x-x)<r&&abs(c.z-z)<r;
 if(near(6,-9,32)){
  drawDoor107();
  at(6.51-1.39*gate104,-8.01);
  for(let i=-5;i<=5;i++)box(i*.132,.27,0,.034,1.49,.041,0x325954);
  for(let h of [.32,.97,1.69])box(0,h,0,1.39,.072,.064,0x26443f);
  box(.49,1.04,-.058,.034,.27,.046,0xcda361);
  if(rain104>.03){
   for(let i=0;i<(low?5:14);i++){
    const p=(i*.317+townTime*1.56)%1;
    const x=5.6+i*.309;
    tri([x,level(-12,x)+3.12-2.83*p*p,-12.28],[x+.014,level(-12,x)+3.12-2.83*p*p,-12.28],[x,level(-12,x)+3.2-2.83*p*p,-12.28],0xc9e0de)
   }
  }
  at()
 }
 if(near(36,-25,19)){
  at(35.2,-25.88);
  for(let i=0;i<3;i++){
   const a=i*2.094+townTime*12;
   tri(P(0,1.8,0),P(.23*cos(a),1.8+.23*sin(a),0),P(.17*cos(a+.66),1.8+.17*sin(a+.66),0),0x62b7b8)
  }
  for(let i=0;i<(low?2:5);i++){
   const u=(townTime*.67+i*.21)%1;
   const x=.16+.104*sin(u*5+i);
   tri(P(x,1.39+u*.55,1.15),P(x+.061*(1-u),1.43+u*.55,1.15),P(x+.03,1.53+u*.55,1.14),0xd3cebc)
  }
  at()
 }
 if(vehicle&&wet104>.2&&abs(speed)>2&&!orbit&&near(vehicle.x,vehicle.z,15)){
  const v=vehicle,[,,z,,track]=spec101[v.type];
  at(v.x,v.z,-v.yaw);platform=here5();
  for(const side of [-1,1])for(let i=0;i<(low?4:10);i++){
   const u=(townTime*3.7+i*.372)%1,w=side*(track+u*.45+.08),h=.071+.26*wet104*sin(PI*u),a=z+.08+u*.84;
   tri(P(w,h,a),P(w+.019,h+.013,a),P(w+.02,h-.009,a+.094),0xaebec0)
  }
  at()
 }
 if(!rain103()&&near(-1,-16,21)){
  for(let i=0;i<(low?3:9);i++){
   const t=(townTime*.125+i*.316)%1;
   const x=-4.7+sin(i*22)*2+t*4,z=-20+i*2.17+.73*sin(t*11+i);
   const y=(1-t)*4.39,h=sin(t*27+i)*.044;
   tri(P(x,y,z),P(x+.127,y+h,z),P(x+.058,y,z+.083),i%2?0xc59446:0x898438)
  }
 }
 at()
}
// Detail clusters use the existing streamed geometry budget. Coordinates are illustrative.
function detail104(){
 for(const [x,z,w,d] of scars104)near102(x,z,()=>{
  at();surfaceKind7=1;
  spot(x,z,w*1.46,d*1.24,0x806d59,.048,11);
  spot(x,z,w,d,0x62584c,.054,10);
  spot(x,z,w*.71,d*.73,0x4e4a45,.057,9);surfaceKind7=0
 });
 near102(6,-10,()=>{
  at(5.75,-1.2);
  for(const x of [.03,.19,-.48,-.31]){
   box(x,.284,-7.58,.122,.035,.263,0x343337);box(x,.319,-7.62,.128,.048,.063,x<0?0xb05f45:0x3d8194)
  }
  box(1.91,.29,-7.26,.46,.27,.32,0xbd8c57);box(1.91,.29,-7.26,.064,.276,.327,0xecc87f);
  box(1.82,.568,-7.26,.082,.006,.12,cream);
  box(-.54,1.49,-6.83,.27,.41,.18,0x4c5552);box(-.54,1.69,-6.93,.16,.093,.03,0xa2bec1);
  rod(P(-.54,1.83,-6.82),P(-.54,2.76,-6.82),.018,.018,rubber);
  at(9.4,-10.6);
  rod(P(0,.26,0),P(.3,1.92,0),.026,.024,timber);
  for(let j=0;j<10;j++)rod(P(.07,.68,0),P(.043*j-.19,.27,0),.013,.021,0xb9925c);
  rod(P(-.37,.29,0),P(-.37,.65,0),.144,.201,0x345578,8);
  for(let j=0;j<6;j++)blob(-.37+.11*sin(j),.82,.11*cos(j),.11,.19,.107,0x6b903e)
 });
 near102(35,-25,()=>{
  at(36.1,-26.4);
  for(let x of [-1.96,-2.32]){
   rod(P(x,.08,1.17),P(x,.37,1.17),.147,.136,0x75a248,10);
   rod(P(x,.37,1.17),P(x,.43,1.17),.135,.056,0x94ba46);
   rod(P(x,.43,1.17),P(x,.51,1.17),.068,.068,0x52743e);
   rod(P(x,.05,.66),P(x,.56,.66),.159,.163,0x509bb3,10);
   rod(P(x,.56,.66),P(x,.68,.66),.155,.052,0x97cbd1)
  }
  box(-.9,1.77,.51,.123,.11,.18,0x365858);
  rod(P(-.9,1.79,.52),P(-.9,2.49,.52),.024,.025,0x475250);
  for(let i=0;i<15;i++){
   const arc=i*PI*2/15;
   rod(P(-.9+.26*cos(arc),1.8+.26*sin(arc),.62),P(-.9+.26*cos(arc+.419),1.8+.26*sin(arc+.419),.62),.011,.011,0x648183)
  }
  box(1.99,.04,1.22,.73,.8,.52,timber);box(1.99,.85,1.22,.79,.04,.57,cream);
  for(let i=0;i<9;i++)blob(1.73+i%3*.22,.945,1.07+.153*Math.floor(i/3),.1,.069,.073,0xcf8138);
  for(let x of [1.63,2.35])for(let z of [.98,1.46])box(x,.88,z,.04,.45,.04,chrome);
  box(1.99,1.31,1.22,.81,.045,.61,0xc64136);
  at(33,-23);
  for(let x of [-.18,.18])for(let z of [-.18,.18])box(x,.036,z,.058,.43,.058,0xd14b3b);
  box(0,.45,0,.48,.067,.46,0xe95649);box(0,.49,-.205,.46,.39,.065,0xd74733)
 });
 for(let z=-53;z<99;z+=8)near102(0,z,()=>{
  at();surfaceKind7=16;
  for(let i=0;i<22;i++){
   const x=(i%2?1:-1)*rn(1.44,1.87)+(z< -18?-1:0),a=z+rn(0,8);
   if(occupied(x,a,.1)||x>0&&a< -8&&a> -18)continue;
   tri(P(x,.04,a),P(x+.062,.04,a+.07),P(x+.065,rn(.095,.26),a+.108),i%3?0x879047:0x859954)
  }
  surfaceKind7=0
 })
}
// Street furniture and road edges stay in the same nearby tile as the shop or house.
function furniture104(){
 near102(4,36,()=>{
  at(4.08,35.96);
  box(-.81,.697,-.17,.47,.079,.51,0x966341);
  box(-.81,.775,-.17,.156,.11,.12,0xb7a47c);
  rod(P(-.82,.89,-.17),P(-.87,1.22,-.17),.023,.016,0x513525);
  box(.97,.699,-.24,.4,.06,.3,0xd4c8a0);
  for(let j=0;j<5;j++)box(.97,.76,-.34+j*.032,.28,.004,.008,0x46413a);
  at(6.49,36.78);
  rod(P(0,.03,0),P(0,.79,0),.27,.31,0x3c715a,9);
  rod(P(0,.78,0),P(0,.82,0),.33,.33,0x183e31,9)
 });
 near102(36,-24,()=>{
  at(33.39,-25.51);
  for(let s of [-1,1])box(.59*s,.036,0,.049,1.17,.39,timber);
  for(let j of [0,1]){
   box(0,.22+j*.47,0,1.24,.053,.39,0x8b5532);
   for(let i=0;i<6;i++){
    const a=i*.185-.47;
    rod(P(a,.27+.47*j,0),P(a,.53+.47*j,0),.074,.073,i%3?0xaf8122:0x989842,7);
    rod(P(a,.53+.47*j,0),P(a,.61+.47*j,0),.071,.032,0xc1bf92);
    rod(P(a,.61+.47*j,0),P(a,.64+.47*j,0),.034,.034,0xb13c32)
   }
  }
  box(0,1.14,0,1.38,.056,.53,0x485556);
  at(37.23,-24.92);
  surfaceKind7=14;
  for(let i=0;i<5;i++)box(.025*i,1.14+.13*i,.05,.25,.125,.015,i%2?0xe78a28:0xc6352b);
  surfaceKind7=0
 });
 near102(7,-3,()=>{
  at(8.38,2.49);
  for(let s of [-1,1])for(let t of [-1,1])box(s*.43,4.61,t*.43,.051,1.54,.051,0x37444c);
  box(0,6.12,0,1.24,.15,1.24,0x525457);
  rod(P(0,6.27,0),P(0,7.48,0),.57,.57,0xd68339,12);
  for(let j=0;j<4;j++)rod(P(0,6.39+j*.29,0),P(0,6.43+j*.29,0),.594,.594,0xae5f29,12);
  rod(P(0,7.48,0),P(0,7.59,0),.57,.28,0x98461c,12);
  rod(P(-.53,6.47,0),P(-.53,6.47,-1.33),.038,.038,cream);
  rod(P(-.53,6.47,-1.33),P(-.53,4.48,-1.33),.038,.038,cream);
  at(3.5,-4.95);rod(P(0,4,0),P(0,7.63,0),.039,.027,0x515358);
  for(let i=0;i<6;i++)box(0,7.59,i*.19-.5,.84-.091*i,.018,.037,chrome);
  box(0,7.59,0,.02,.036,1.27,chrome)
 });
 for(let z=47;z<97;z+=6)near102(1,z,()=>{
  at();
  for(let i=0;i<5;i++){
   const a=z+i;
   box(1.91,.028,a,.293,.04,.995,0x554c43);
   for(const x of [1.75,2.08])box(x,.039,a,.063,.086,.99,0xa29685);
   if(i===3||i===4)box(1.915,.13,a,.44,.058,.96,0xafa596)
  }
  surfaceKind7=1;
  for(let s of [-1,1])for(let j=0;j<4;j++){
   const p=(i,k)=>P(.47+s*.53+sin(i*.55)*.042+k,.047,i);
   quad(p(z+j,0),p(z+j,.038),p(z+j+1,.038),p(z+j+1,0),0x897f71)
  }
  surfaceKind7=0
 })
}
