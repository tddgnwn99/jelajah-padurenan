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
  const v={sample,length,width,dir,type,s:(i+(dir<0?.74:.27))*length/count,lane:width,v:cruise,cruise,wait:0,served:false,active:true,brake:false,id:i};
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
function tickTraffic7(dt){
 if(!cars7)return;
 trafficClock7+=dt;
 const density=[.49,1,.73,1,.83,.65,.29][time6];
 for(const v of traffic7){
  v.active=v.id===0||((v.id*7+3)%13)/13<density;
  if(!v.active)continue;
  const alley=v.width<1,dx=pos.x-v.x,dz=pos.z-v.z,near=dx*dx+dz*dz<289&&!pos.deck&&here5()-level(pos.z,pos.x)<2;
  const angkot=v.type===3&&v.dir===1;
  let wanted=v.cruise,offset=v.width;
  if(abs(dx)<84&&abs(dz)<84){
   const p=v.sample(clamp(v.s+v.dir*(3+v.v*.86),0,v.length));
   const curve=deltaAngle(Math.atan2(p[0]-v.x,v.z-p[1])-v.yaw);
   v.signal102=abs(curve)>.42?Math.sign(curve):0;
   if(v.signal102)wanted*=.56;
   if(peopleOn)for(const walker of pedestrians102){
    const a=walker[0]-v.x,b=walker[1]-v.z;
    const gap=a*sin(v.yaw)-b*cos(v.yaw),side=a*cos(v.yaw)+b*sin(v.yaw);
    if(gap>0&&gap<9&&abs(side)<(alley?.67:1.39)){
     wanted=Math.min(wanted,Math.max(0,(gap-(alley?1.35:2.77))*.78));
     if(alley&&side>-.08)offset=.81
    }
   }
  }
  if(angkot){
   const gap=busStop7[1]-v.z;
   if(gap>22)v.served=false;
   if(!v.served&&gap<18&&gap>-.6){
    offset=3.28;wanted=Math.min(wanted,Math.sqrt(3.7*Math.max(0,gap)));
    if(gap<.46){v.wait=5.5;v.served=true}
   }
   if(v.wait>0){wanted=0;offset=3.28;v.wait-=dt}
  }
  if(near){
   let ahead=dx*sin(v.yaw)-dz*cos(v.yaw),side=dx*cos(v.yaw)+dz*sin(v.yaw);
   const extra=vehicle?(isBike9(vehicle.type)?.36:.95):.27,body=isBike9(v.type)?.36:1;
   if(ahead> -2&&ahead<13){
    if(alley){wanted=Math.min(wanted,2.32);offset=.83}
    if(abs(side)<body+extra+.26){
     if(ahead>0)wanted=Math.min(wanted,Math.max(0,(ahead-(isBike9(v.type)?1.5:3.9))*.83));
     if(side>=-.31)offset=Math.max(offset,Math.min(alley?1.02:3.31,offset+body+extra-side));
     else if(!alley)offset=1.16
    }
   }
  }
  if(abs(v.x-pos.x)<80&&abs(v.z-pos.z)<80){
   const fx=sin(v.yaw),fz=-cos(v.yaw);
   for(const other of traffic7){
    if(!other.active||other===v||other.dir!==v.dir||other.sample!==v.sample)continue;
    const gap=(other.s-v.s)*v.dir;
    if(gap>0&&gap<17)wanted=Math.min(wanted,Math.max(0,(gap-5)*.82))
   }
   for(const parked of fleet){
    if(parked===vehicle||parked.deck)continue;
    const x=parked.x-v.x,z=parked.z-v.z,f=x*fx+z*fz,k=-fz*x+fx*z;
    if(f> -2.6&&f<10&&abs(k)<(isBike9(v.type)?1.1:2.35)){
     if(k<.3)offset=alley?-.2:.9;
     else offset=alley?.85:3.24;
     wanted=Math.min(wanted,alley?2.1:5.6)
    }
   }
  }
  v.brake=v.v>wanted+.2||wanted<.2;
  v.lane+=clamp(offset-v.lane,-1.17*dt,1.17*dt);
  v.v+=clamp(wanted-v.v,-6*dt,2.9*dt);
  v.s+=v.dir*v.v*dt;
  if(v.s<0||v.s>=v.length){v.s=(v.s+v.length)%v.length;v.served=false}
  place7(v)
 }
}
function vehicleLights7(v){
 const small=isBike9(v.type);
 const l=small?.86:v.type===5?2.87:v.type===2?2.11:1.94;
 const turn=v.wait>0||Math.abs(v.turn||0)>.052;
 const flash=turn&&Math.floor(townTime*2.8)%2===0;
 if(!((time6>4&&(!v.player||head101))||flash||v.brake))return;
 at(v.x,v.z,-v.yaw);
 platform=surface5(v.x,v.z,v.deck);
 for(const s of [-1,1]){
  const x=s*(small?.093:.644),y=small?.709:.622;
  if(time6>4&&(!v.player||head101))box(x,small?.86:.53,-l,.154,.074,.074,0xffecaf);
  if(v.brake||time6>4&&(!v.player||head101))box(x,y,l,.155,.104,.087,v.brake?0xff3616:0xa71c12);
  if(flash&&(v.wait>0||Math.sign(v.turn)===s))box(x,y+.115,l,.114,.073,.071,0xffa51d)
 }
 at()
}
function passing(c){
 if(survey9!==null||c.y>39)return;
 const far=quality6==='low'?42:gl?78:54;
 for(const v of traffic7){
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
   if(isBike9(id)){at(v.x,v.z,-v.yaw);platform=surface5(v.x,v.z,v.deck);motorist()}
  }else{
   instantiate(v,false,d,d>(quality6==="low"?22:gl?38:27));
   if(d<25)vehicleLights7(v)
  }
  at();
  if(v.wait>0&&peopleOn){
   const t=5.5-v.wait;
   walker(12,v.x+1.46+.47*Math.min(t,2),v.z+.14+t*.41,-1.19,t*3.4,0xe8a032,0x334954,0,d>17)
  }
 }
}
const villagers7=[
 ['Pak Adi','ojek',75.1,-126,-1.55,0x477562,'Kalau mau ke lapangan, cari gang di balik tembok.'],
 ['Mbak Ria','sapu',86.4,122.88,3.05,0xe0a540,'Hati-hati, ada selokan di depan warung.'],
 ['Mas Gilang','paket',140.3,101,0,0xb55236,'Ikuti gang ke selatan sampai simpang Saba.'],
 ['Bu Tati','belanja',245.1,-279.74,1.28,0xeab453,'Warung di belokan ini buka dari pagi.'],
 ['Pak Budi','ojek',26.4,-317.43,1.7,0x307647,'Ke selatan lewat bundaran, ya.'],
 ['Bu Lilis','sapu',141.7,398.51,-1.56,0x4a938c,'Hati-hati, di sini banyak motor.'],
 ['Mas Rio','paket',422.8,-84.6,0,0xb64632,'Masih ada satu paket untuk diantar.'],
 ['Mbak Ina','belanja',210.87,-432.78,2.75,0x9d5c99,'Senamnya di rumah dengan spanduk biru.'],
 // place, activity, position, heading, shirt, spoken response
 ['Bu Rini','sapu',4.79,-10.43,-1.75,0xe87745,'Sore-sore enaknya keliling kampung, ya!'],
 ['Pak Udin','duduk',14.83,-14.24,-1.19,0x27777c,'Mari mampir, istirahat dulu.'],
 ['Pak Soleh','duduk',16.05,-14.26,1.3,0xaf6a43,'Dari sini kelihatan pohon rambutan.'],
 ['Mas Bayu','paket',2.58,17.05,-1.74,0xe97529,'Permisi, mau antar paket.'],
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
function active7(v){
 return v.role==='sekolah'?time6<4:v.role==='bola'||v.role==='sepeda'?time6<5:v.role==='gerobak'||v.role==='ojek'?time6!==6:time6>0&&time6<5
}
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
 hello7=closest7;helloUntil7=townTime+3.4;
 notice(hello7.name+' · “'+hello7.line+'”');dirty=true
}
function cat7(x,z,angle,sleep,col){
 at(x,z,angle);const h=sleep?.14:.24;
 spot(0,0,.18,.39,0x765c49,.052,8);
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
 const t=townTime,j=v.id,role=v.role;
 const kid=role==='bola',ride=role==='sepeda',sit=role==='duduk',wave=v===hello7&&t<helloUntil7;
 const sweep=role==='sapu',moving=role==='gerobak'||role==='paket';
 const angle=wave||d<2.9||townTime<hornUntil9&&d<10?Math.atan2(pos.x-v.px,pos.z-v.pz):v.r+(ride?-t*.29:0)+(moving&&cos(t*.37)<0?PI:0);
 const skin=j%2?0xc38256:0xb8744b,shirt=v.col,legs=role==='sekolah'?0x9d3831:0x2a4355;
 at(v.px,v.pz,angle);
 const h=kid?.71:role==='sekolah'?.86:1,far=d>13,hip=(sit?.69:ride?.95:.94)*h+.012*sin(3*t+j);
 const bone=(a,b,r,c)=>rod(a,b,r*h,r*.83*h,c,far?4:6);
 if(!sit)spot(.04,0,.34,.33,0x75543d,.055,8);
 bone(P(0,hip,0),P(0,hip+.437*h,.04),.214,shirt);
 oval(0,hip+.464*h,.037,.215*h,.095*h,.17*h,shirt,6);
 const head=hip+.7*h;
 oval(0,head,.064,.15*h,.182*h,.15*h,skin,7);
 const scarf=sweep||role==='belanja'||v.name==='Siswi';
 oval(0,head+.057*h,.011,.173*h,.178*h,.176*h,scarf?0xffd898:role==='ojek'?0x26b66d:0x342627,7);
 if(scarf)bone(P(0,hip+.37*h,-.053),P(0,head,-.026),.208,0xffd898);
 if(!far){
  for(let s of [-1,1])box(s*.054*h,head,.204*h,.023,.031,.023,0x25201c);
  box(0,head-.056,h*.209,.047,.012,.014,0x893b27)
 }
 for(let s of [-1,1]){
  const phase=t*5+j+s*1.57,step=moving?.24*sin(phase):0;
  const f=ride?.14+.118*sin(phase):sit?.38:kid?.22*sin(phase):step;
  const lift=ride?.33+.118*cos(phase):.114+Math.max(0,-step*.41);
  const knee=P(s*.108*h,hip-.398*h,sit||ride?.395:.105+f*.5);
  bone(P(s*.106*h,hip,0),knee,.105,legs);bone(knee,P(s*.11*h,lift,f),.09,legs);
  bone(P(s*.11*h,lift,f-.052),P(s*.11*h,lift,f+.116),.077,0x392e29);
  let u=.24*s*h,k=hip+.15*h,w=.25;
  if(wave&&s>0){u=.43+.16*sin(t*10);k=hip+.8;w=.12}
  else if(sweep){u=.18*sin(t*3.37)+s*.08;k=hip+.14+s*.19;w=.36}
  else if(ride||role==='gerobak'){k=1.12;w=.515}
  else if(role==='paket'){k=hip+.212;w=.321}
  const elbow=P(.293*s*h,hip+(wave&&s>0?.53:.19)*h,.11);
  bone(P(s*.16*h,hip+.425*h,.04),elbow,.091,shirt);bone(elbow,P(u,k,w),.066,skin)
 }
 if(sweep){
  const u=sin(t*3.37);
  bone(P(.13*u+.14,1.526,.331),P(.49*u,.232,.615),.021,timber);
  rod(P(.49*u,.245,.615),P(.51*u,.051,.674),.026,.147,0xb98543,7)
 }
 if(role==='paket'){box(0,1.066,.363,.459,.29,.35,0xdf9e5c);box(0,1.068,.367,.078,.294,.354,cream)}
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
 const prev=seed;seed=312;const t=townTime;wildlife9(c);gardenLife102(c);
 for(const v of villagers7){
  if(!active7(v))continue;
  let shift=v.role==='gerobak'?sin(t*.37)*2.7:v.role==='paket'?sin(t*.37)*1.65:0;
  v.px=v.x+sin(v.r)*shift;v.pz=v.z+cos(v.r)*shift;
  if(v.role==='sepeda'){v.px=62+9*cos(.29*t);v.pz=-31+9*sin(.29*t)}
  let dx=v.px-c.x,dz=v.pz-c.z,d=Math.hypot(dx,dz);
  if(d>31||d<.33||dx*sx-dz*cz< -2.5)continue;
  if(actors102>=actorLimit102()||hidden102(c,v.px,v.pz,d))continue;
  actors102++;seed=3012+v.id;walkersVisible=true;neighbor7(v,d)
 }
 if(Math.hypot(c.x-63,c.z+24)<30&&time6<5){
  const x=63+3.75*sin(t*1.95);
  oval(x,.165+.45*abs(cos(t*1.95)),-24,.138,.138,.138,0xffd485,7);spot(x,-24,.17,.17,0x685437,.062,7)
 }
 if(Math.hypot(c.x,c.z+14)<24){
  walkersVisible=true;
  cat7(3.16+(time6>4?0:1.02*sin(.8*t)),-11.42+(time6>4?0:.58*cos(.8*t)),time6>4?1:Math.atan2(1.02*cos(.8*t),-.58*sin(.8*t)),time6>4,0xe98934);
  cat7(6.67,-12.48,1.21,true,0xffd8a9)
 }
 if(Math.hypot(c.x+3,c.z-110)<19)cat7(-1.71,108.18,-1.1,true,0x8c7761);
 seed=prev
}
