'use strict';
// Two-way traffic. Samples are measured in metres. Negative lateral offset
// in the forward direction is the left lane in our east/south coordinates.
let cars7=true,traffic7=[],trafficClock7=0,closest7=null,helloUntil7=0,hello7=null;
function streetPath7(points,width,count,kinds,cruise){
 let length=0;for(let i=1;i<points.length;i++)length+=apart(points[i-1],points[i]);
 const sample=survey(points);
 for(let dir of [1,-1])for(let i=0;i<count;i++){
  let type=kinds[(i+(dir<0?2:0))%kinds.length];
  if(type===6)type=[9,6,7][i%3];
  const v={points,sample,length,width,dir,type,s:(i+(dir<0?.74:.27))*length/count,lane:width,v:cruise,cruise,wait:0,served:false,active:true,brake:false,id:i};
  traffic7.push(v);place7(v)
 }
}
function place7(v){
 const t=v.s,l=-v.dir*v.lane,fn=v.sample;
 const a=fn(t-1.45,l),b=fn(t+1.45,l),p=fn(t,l);
 v.x=(a[0]+p[0]*2+b[0])*.25;v.z=(a[1]+p[1]*2+b[1])*.25;
 v.yaw=Math.atan2((b[0]-a[0])*v.dir,(a[1]-b[1])*v.dir);
 v.turn=deltaAngle(Math.atan2((b[0]-p[0])*v.dir,(p[1]-b[1])*v.dir)-v.yaw)*v.dir
}
streetPath7([...sili.slice(1).reverse(),...raya],2.08,13,[3,6,4,6,2,6,5],8.5);
streetPath7([...tirta,...sunda.slice(1)],2.1,10,[4,6,2,6,4],7.3);
streetPath7([...paths[0]].reverse(),.6,3,[6],3.5);
streetPath7([...paths[2].slice(0,13)].reverse().concat(saba.slice(1)),.51,4,[6],3.65);
streetPath7(kampung.concat(simpang.slice(1)),.64,5,[6],3.9);
streetPath7(baru,.79,2,[6],4.2);
streetPath7(sara10,1.95,4,[4,6,2,6],6.6);
streetPath7(lane10,.61,4,[6],3.72);
streetPath7(south10,.49,2,[6],3.26);
streetPath7(park10,1.89,3,[6,4,6],6.15);
for(const i of [0,2,3,6,8,9,11,14,15]){
 const [,w,path]=routes102[i];
 streetPath7(path,w>3?1.64:.55,2,w>3?[4,6,6]:[6,7],w>3?6.8:3.46)
}
const busStop7=[-631.6,317.7];
function vehicleLights7(v){
 const small=isBike9(v.type);
 const l=small?.86:v.type===5?2.87:v.type===2?2.11:1.94;
 const turn=v.wait>0||v.signal102||Math.abs(v.turn||0)>.052;
 const flash=turn&&Math.floor(townTime*2.8)%2===0;
 if(!((time6>4&&(!v.player||head101))||flash||v.brake))return;
 at(v.x,v.z,-v.yaw);
 platform=surface5(v.x,v.z,v.deck);
 for(const s of [-1,1]){
  const x=s*(small?.093:.644),y=small?.709:.622;
  if((time6>4||rain103())&&(!v.player||head101))box(x,small?.86:.53,-l,.154,.074,.074,0xffecaf);
  if(v.brake||time6>4&&(!v.player||head101))box(x,y,l,.155,.104,.087,v.brake?0xff3616:0xa71c12);
  if(flash&&(v.wait>0||Math.sign(v.signal102||v.turn)===s))box(x,y+.115,l,.114,.073,.071,0xffa51d)
 }
 at()
}
function passing(c){
 if(survey9!==null||c.y>39)return;
 const far=fast105?22:quality6==='low'?42:gl?78:54;
 for(const v of visibleCars103(c,far)){
  if(!v.active)continue;
  const dx=v.x-c.x,dz=v.z-c.z,d=Math.hypot(dx,dz),ahead=dx*sx-dz*cz;
  if(d>far||ahead< -5||abs(dx*cz+dz*sx)>Math.max(ahead,0)*CX/fx+c.y+4)continue;
  if(!pos.deck&&Math.hypot(v.x-pos.x,v.z-pos.z)<(isBike9(v.type)?.53:1.15))continue;
  walkersVisible=true;
  at(v.x,v.z,-v.yaw);platform=surface5(v.x,v.z,v.deck);contact101(v,d);
  const id=v.type===9?1:v.type;
  if(d<21)fetch101(id);
  if(d<25&&library101[id][0]){
   draw101({...v,type:id},false,d,true);

  }else{
   instantiate(v,false,d,d>(quality6==="low"?22:gl?38:27));
   if(d<25)vehicleLights7(v)
  }
  at();
  spray103(v,d);
  if(v.stop103&&peopleOn&&d<18)visitor103(v);
  if(v.wait>0&&peopleOn&&v.type===3&&actors102<actorLimit102()){
   actors102++;
   const t=5.5-v.wait;
   walker(12,v.x+1.46+.47*Math.min(t,2),v.z+.14+t*.41,-1.19,t*3.4,0xe8a032,0x334954,0,d>17)
  }
 }
}
const villagers7=[
 ['Pak Adi','ojek',75.1,-126,-1.55,0x477562,'Kalau mau ke lapangan, cari gang di balik tembok.'],
 ['Mbak Ria','sapu',86.4,122.88,3.05,0xe0a540,'Hati-hati, ada selokan di depan warung.'],
 ['Mas Gilang','paket',140.3,101,0,0xb55236,'Ikuti gang ke selatan sampai simpang Saba.'],
 ['Bu Tati','belanja',245.1,-279.24,1.28,0xeab453,'Warung di belokan ini buka dari pagi.'],
 ['Pak Budi','ojek',26.4,-317.43,1.7,0x307647,'Ke selatan lewat bundaran, ya.'],
 ['Bu Lilis','sapu',140.7,398.51,-1.56,0x4a938c,'Hati-hati, di sini banyak motor.'],
 ['Mas Rio','paket',422.8,-84.6,0,0xb64632,'Masih ada satu paket untuk diantar.'],
 ['Mbak Ina','belanja',210.87,-432.78,2.75,0x9d5c99,'Senamnya di rumah dengan spanduk biru.'],
 // place, activity, position, heading, shirt, spoken response
 ['Bu Rini','sapu',4.79,-10.43,-1.75,0xe87745,'Sore-sore enaknya keliling kampung, ya!'],
 ['Pak Udin','duduk',14.83,-14.24,1.09,0x27777c,'Mari mampir, istirahat dulu.'],
 ['Pak Soleh','duduk',15.8,-13.76,-1.8,0xaf6a43,'Dari sini kelihatan pohon rambutan.'],
 ['Mas Bayu','paket',1.33,17.05,-1.74,0xe97529,'Permisi, mau antar paket.'],
 ['Mbak Ani','belanja',-1.7,112.98,-1.4,0x6d83ca,'Warungnya masih buka, kok.'],
 ['Pak Asep','gerobak',-2.24,31.47,0,0x59a39e,'Bakso hangat, mau semangkuk?'],
 ['Pak Dedi','ojek',-625.2,313.84,-1.41,0x1f9b5b,'Lagi nunggu jemputan di gerbang.'],
 ['Siswa','sekolah',-621.2,318,.91,0xf2ece0,'Halo! Lapangannya di dalam.'],
 ['Siswi','sekolah',-620.1,318.7,-1.96,0xf2ece0,'Kalau pulang lewat Vida, bisa lihat danau.'],
 ['Pak Jaya','gerobak',-238.5,271.28,1.58,0xb07444,'Es kelapa mudanya segar!'],
 ['Bu Iis','sapu',-438,280.8,.61,0xb36a9e,'Hati-hati, jalannya sempit.'],
 ['Pak Aji','ojek',-494.4,-105.6,1.7,0x129653,'Mau ke danau? Lewat Tirta Utama.'],
 ['Mas Doni','paket',-291,-152,2,0xbe4424,'Saya antar pesanan dulu, ya.'],
 ['Mas Yusuf','sepeda',56,-30,0,0xffa829,'Ayo keliling lapangan!'],
 ['Dika','bola',59,-24,1.57,0xde5542,'Oper bolanya ke sini!'],
 ['Ari','bola',67,-24,-1.57,0x3382af,'Ayo main bola!']
].map(([name,role,x,z,r,col,line],i)=>({name,role,x,z,r,col,line,id:i,px:x,pz:z}));
function active7(v){return active103(v)}
function findNeighbour7(){
 const ok=peopleOn&&here5()-level(pos.z,pos.x)<1.6&&!vehicle&&!flying&&!orbit&&!auto&&!onHome;
 let best=3.4,n=null;
 if(ok)for(const v of villagers7){
  if(!active7(v))continue;
  const dx=v.px-pos.x,dz=v.pz-pos.z,d=Math.hypot(dx,dz);
  if(d<best&&(d<1.5||dx*sin(pos.yaw)-dz*cos(pos.yaw)>d*.26)){best=d;n=v}
 }
 if(n!==closest7){
  closest7=n;$('#greet7').hidden=!n;
  if(n)$('#greet7 span').textContent='Sapa '+n.name
 }
}
function greet7(){
 if(!closest7)return;
 const again=closest7.met104;closest7.met104=true;gesturePlayer104("wave");hello7=closest7;helloUntil7=townTime+3.4;
 const message=again?'Ketemu lagi! Mau ke mana sekarang?':rain103()?'Hati-hati, jalannya licin.':hello7.action==='antar'?'Paketnya sudah sampai.':hello7.action==='siram'?'Biar tanamannya segar dulu.':hello7.line;
 notice(hello7.name+' · “'+message+'”');dirty=true
}
function cat7(x,z,angle,sleep,col,offset=0){
 at(x,z,angle);platform+=offset;const h=sleep?.14:.24;
 if(!offset)spot(0,0,.18,.39,0x765c49,.052,8);
 oval(0,h,.01,.124,.117,.251,col,8);
 if(!sleep)for(let i of [-1,1])for(let k of [-1,1]){
  let f=sin(townTime*8+i*k*PI/2)*.074;
  rod(P(i*.07,h,k*.155),P(i*.09,.055+Math.max(0,-f*.67),k*.155+f),.037,.024,col,5)
 }
 oval(0,h+.084,.232,.134,.122,.114,col,8);
 for(let i of [-1,1]){
  rod(P(i*.068,h+.155,.226),P(i*.092,h+.263,.232),.055,.006,col,4);
  box(.052*i,h+.093,.336,.024,sleep?.005:.028,.016,0x352d22)
 }
 oval(0,h+.034,.314,.064,.052,.041,cream,5);
 rod(P(0,h,-.159),P(.13,h+.06,-.361),.037,.026,col);
 rod(P(.13,h+.06,-.361),P(.14+sin(townTime*3)*.09,h+(sleep?.081:.314),-.361),.026,.017,0xf3dca5);
 at()
}
function spoked7(x,y,z,r){
 const R=(j,t)=>P(x,y+cos(j*.524)*t,z+sin(j*.524)*t);
 for(let i=0;i<12;i++){
  quad(R(i,r),R(i+1,r),R(i+1,r-.033),R(i,r-.033),0x282727);
  if(!(i%2))rod(P(x,y,z),R(i,r),.006,.006,chrome,3)
 }
}
function neighbor7(v,d){
 const t=townTime,j=v.id,role=v.action||v.role,a=v.state;
 const kid=role==='bola',ride=role==='sepeda',sit=role==='duduk',wave=v===hello7&&t<helloUntil7;
 const sweep=role==='sapu',angle=a.yaw,pace=Math.min(1,a.pace);
 const skin=j%2?0xc38256:0xb8744b,shirt=v.col,legs=role==='sekolah'?0x9d3831:0x2a4355;
 at(v.px,v.pz,angle);
 const h=kid?.71:role==='sekolah'?.86:1,far=d>(fast105?4:13),hip=(sit?.55:ride?.95:.94)*h+.009*sin(3*t+j)+pace*.021*cos(a.step*2);
 const bone=(a,b,r,c)=>rod(a,b,r*h,r*.83*h,c,far?4:6);
 if(!sit)spot(.04,0,.34,.33,0x75543d,.055,8);
 if(sit){box(0,.023,0,.34,.42,.35,0x7a5037);box(0,.43,0,.48,.061,.43,0xb57950)}
 const sway=.029*sin(t*1.33+j)*(1-pace)+.049*a.turn;
 bone(P(0,hip,0),P(sway,hip+.437*h,.04+.04*pace),.214,shirt);
 oval(0,hip+.464*h,.037,.215*h,.095*h,.17*h,shirt,6);
 const head=hip+.7*h;at(v.px,v.pz,angle+a.glance*.72);
 oval(0,head,.064,.15*h,.182*h,.15*h,skin,7);
 const scarf=v.role==='sapu'||v.role==='belanja'||v.name==='Siswi';
 oval(0,head+.057*h,.011,.173*h,.178*h,.176*h,scarf?0xffd898:role==='ojek'?0x26b66d:0x342627,7);
 if(scarf)bone(P(0,hip+.37*h,-.053),P(0,head,-.026),.208,0xffd898);
 if(!far){
  for(let s of [-1,1])box(s*.054*h,head,.191*h,.023,(t+j*.84)%4.55<.12?.005:.031,.023,0x25201c);
  box(0,head-.056,h*.19,.047,.012,.014,0x893b27)
 }
 at(v.px,v.pz,angle);
 const wet=rain103()&&pace>.1&&!ride&&role!=='gerobak'&&role!=='paket';
 if(wet&&!far)umbrella103(2.22*h,v.col);
 for(let s of [-1,1]){
  const phase=(ride?t*5:kid?t*2.4:a.step)+(s<0?PI:0),step=pace*.635*foot103(phase,0);
  const f=ride?.14+.118*sin(phase):sit?.38:kid?.22*sin(phase):step;
  const foot=P(s*.11*h,0,f);
  const lift=ride?.33+.118*cos(phase):.12+.139*pace*foot103(phase,1)+clamp(level(foot[2],foot[0])+height102(foot[0],foot[2])-platform,-.14,.14);
  const len=hip-lift,D=Math.max(.1,Math.hypot(len,f)),bend=Math.sqrt(Math.max(.002,(.449*h)**2-D*D*.25));
  const knee=sit||ride?P(s*.108*h,hip-(sit?.07:.389)*h,.395):P(s*.108*h,(hip+lift)/2+f*bend/D,.5*f+len*bend/D);
  bone(P(s*.106*h,hip,0),knee,.105,legs);bone(knee,P(s*.11*h,lift,f),.09,legs);
  bone(P(s*.11*h,lift,f-.052),P(s*.11*h,lift,f+.116),.077,0x392e29);
  let u=.239*s*h,k=hip+(sit?.05:-.087+.124*pace)*h,w=sit?.32:.05-step*.82;
  const job=work103(v,t,hip,s);if(job)[u,k,w]=job;
  if(wet&&s>0){u=.28;k=1.36*h;w=.21}
  else if(job&&s>0&&!far&&!wave)prop103(v,u,k,w);
  if(wave&&s>0&&!wet){u=.43+.16*sin(t*10);k=hip+.8;w=.12}
  else if(sweep){u=.18*sin(t*3.37)+s*.08;k=hip+.14+s*.19;w=.36}
  else if(ride||role==='gerobak'){k=1.12;w=.515}
  else if(a.pace>1.18){k=hip+.31;w=.22-step*.63}
  const elbow=P(.293*s*h,hip+(wave&&s>0?.53:.157)*h,.58*w-.071);
  bone(P(s*.16*h,hip+.425*h,.04),elbow,.091,shirt);bone(elbow,P(u,k,w),.066,skin);
  if(!far)oval(u,k,w,.055,.064,.058,skin,5)
 }
 if(sweep){
  const u=sin(t*3.37);
  bone(P(.13*u+.14,1.526,.331),P(.49*u,.232,.615),.021,timber);
  rod(P(.49*u,.245,.615),P(.51*u,.051,.674),.026,.147,0xb98543,7)
 }
 if(role==='paket'||role==='antar'){let z=role==='antar'?.531:.363;box(0,hip+.011,z,.459,.29,.35,0xdf9e5c);box(0,hip+.014,z,.078,.294,.354,cream)}
 if(role==='sekolah')box(0,hip+.037,-.169,.329,.364,.174,0x274458);
 if(ride){
  for(let s of [-1,1])spoked7(0,.371,s*.577,.32);
  for(let [a,b] of [[[0,.35,-.57],[0,.84,-.06]],[[0,.84,-.06],[0,.35,.04]],[[0,.35,.04],[0,.35,-.57]],[[0,.35,.04],[0,.85,.48]],[[0,.85,.48],[0,.84,-.06]],[[0,.35,.57],[0,1.13,.48]],[[-.29,1.13,.48],[.29,1.13,.48]]])bone(P(...a),P(...b),.029,0x276d79)
 }
 if(role==='gerobak'){
  for(let s of [-1,1]){
   spoked7(.406*s,.373,1.04,.32);box(.36*s,.953,1.42,.054,.884,.058,dark);
   box(.26*s,1.067,.733,.044,.047,.56,timber)
  }
  box(0,.46,1.08,.78,.54,.73,0xa64f2e);
  box(0,1.794,1.071,.94,.086,.91,0xec9b33);
  box(0,1.12,1.39,.68,.35,.05,cream);panelText('BAKSO',0,1.31,1.42,.029,0x973123);
  rod(P(0,1,.92),P(0,1.14,.92),.23,.24,chrome,9)
 }
 at()
}
function flutter7(){
 at(5.29,-12.07);
 const f=(t,y)=>P(-t*1.03,3.63-y-.243*t+.04*sin(t*6+townTime*3),-.06+sin(t*7+townTime*3)*.164*t);
 for(let k=0;k<9;k++)for(let j=0;j<2;j++){
  let a=k/9,b=(k+1)/9;
  quad(f(a,j*.304),f(b,j*.304),f(b,(j+1)*.304),f(a,(j+1)*.304),j?0xfff6d9:0xff3022,.9+sin(a*7+townTime*3)*.09)
 }
 at()
}
function life7(c){
 const prev=seed;seed=312;const t=townTime;if(prefs103.animals&&!fast105){wildlife9(c);gardenLife102(c)}drawEvents103(c);
 for(const v of villagers7){
  if(!active7(v))continue;
  let dx=v.px-c.x,dz=v.pz-c.z,d=Math.hypot(dx,dz);
  if(d>31||d<.33||dx*sx-dz*cz< -2.5)continue;
  if(focus103?.target!==v&&(actors102>=actorLimit102()-(focus103?.target?1:0)||hidden102(c,v.px,v.pz,d)))continue;
  actors102++;seed=3012+v.id;walkersVisible=true;neighbor7(v,d)
 }
 if(Math.hypot(c.x-63,c.z+24)<30&&time6<5&&!rain103()){
  drawBall104()
 }
 if(prefs103.animals&&Math.hypot(c.x,c.z+14)<24){
  walkersVisible=true;
  cat7(3.16+(time6>4?0:1.02*sin(.8*t)),-11.42+(time6>4?0:.58*cos(.8*t)),time6>4?1:Math.atan2(1.02*cos(.8*t),-.58*sin(.8*t)),time6>4,0xe98934);
  cat7(6.67,-12.48,1.21,true,0xffd8a9)
 }
 if(prefs103.animals&&Math.hypot(c.x+3,c.z-110)<19)cat7(-1.71,108.18,-1.1,true,0x8c7761);
 seed=prev
}
