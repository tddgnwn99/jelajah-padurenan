'use strict';
// Timed stops use local metres. The same character, outfit and gait travel
// through every stop. Durations include a brief settle at the end of a walk.
const daily103={
 'Bu Rini':[[4.79,-10.43,14,'sapu',-1.75],[2.9,-10.08,5,'siram',-.8],[1.16,-9.63,0],[.99,-3,0],[.91,8,0],[1.36,15.4,5,'ngobrol',0],[1.1,8,0],[.95,-4,0],[1.15,-10,0],[4.66,-9.27,6,'belanja',1]],
 'Mas Bayu':[[1.33,17.05,6,'paket',PI],[.82,12.7,0],[.84,6,0],[.8,-9,0],[3.01,-9.72,6,'antar',1.56],[.82,-9.63,0],[.8,9,0],[1.3,16,5,'ponsel',-1.4]],
 'Pak Asep':[[-2.24,31.47,7,'gerobak',PI],[-1.65,24,6,'gerobak',PI],[-1.25,13,4,'gerobak',PI],[-1.04,5,6,'gerobak',0],[-1.2,13,0],[-1.63,24,0]],
 'Mbak Ani':[[-1.7,112.98,5,'belanja',-1.4],[-5,113.12,3,'ponsel',2],[-1,112,0],[.39,105,6,'ngobrol',1.7]],
 'Siswa':[[-621.2,318,6,'sekolah',.91],[-615,319.7,0],[-607,320,5,'sekolah',-1.7],[-616,319.7,0]],
 'Siswi':[[-620.1,318.7,7,'sekolah',-1.96],[-615,320.65,0],[-607,321,4,'sekolah',-2],[-616,320.65,0]],
 'Mbak Ina':[[210.87,-432.78,5,'ponsel',2.75],[209,-431,0],[206,-429.75,7,'ngobrol',0],[208,-431,0]],
 'Pak Jaya':[[-238.5,271.28,6,'gerobak',1.62],[-229,270.4,8,'gerobak',-1.5]],
 'Bu Tati':[[245.1,-279.24,8,'belanja',1.28],[244,-276.5,0],[240,-277,6,'ponsel',1.36],[244,-276.5,0]],
 'Mbak Nia':[[3.17,-11.16,4,'ngobrol',1.13],[1.3,-10.2,0],[.9,-4,0],[.92,6.8,3,'ponsel',1.7],[.97,-9,0],[3.12,-11.67,5,'ngobrol',.62]],
 'Mas Arif':[[245.78,-279.04,6,'ngobrol',-1.85],[246.5,-279.34,5,'layani',1.86]],
 'Pak Dedi':[[-625.2,313.84,8,'ojek',-1.41],[-625,317.1,4,'ponsel',1.5],[-621.9,317.93,6,'ngobrol',1.56]],
 'Raka':[[-288.3,-176.1,4,'minum',1.55],[-280,-179.5,0],[-270,-183.55,2,'minum',-1.7],[-281,-179.1,0]],
 'Pak Rahmat':[[-640,317,4,'ngobrol',-1.48],[-645,317,0],[-650,317,7,'diam',-1.6],[-644,317,0]]
};
for(const [name,role,x,z,r,col,line] of [
 ['Mbak Nia','belanja',3.17,-11.16,1.13,0x45a197,'Bu Rini sedang di sekitar sini.'],
 ['Mas Arif','layani',245.78,-279.04,-1.85,0xbc5b3b,'Mau dibungkus atau makan di sini?'],
 ['Raka','lari',-288.3,-176.1,1.55,0xef8f31,'Satu putaran lagi, yuk!'],
 ['Pak Rahmat','jalan',-640,317,-1.48,0x6b9e90,'Silakan mampir.'],
 ['Teh Sari','siram',2.33,-11.5,1.06,0x8c84bf,'Pagi-pagi enaknya menyiram tanaman.'],
 ['Mas Irfan','cuci',1.64,16.46,1.51,0x336582,'Sebentar lagi motornya bersih.'],
 ['Bu Wati','layani',35.91,-23.92,0,0x9a4836,'Ada minuman dingin di sini.'],
 ['Mas Yudi','bengkel',-37,-288.6,.2,0x4b78ac,'Tinggal dikencangkan sedikit.']
])villagers7.push({name,role,x,z,r,col,line,id:villagers7.length,px:x,pz:z});
const citizen103=(id,x,z,yaw)=>({id,x,z,yaw,foot:true,half:.26,pace:0,step:0,glance:0,react:0,last:-1,turn:0,shift:0,awake:false});
for(const v of villagers7){
 v.state=citizen103(v.id,v.x,v.z,v.r);v.action=v.role;
 const stops=daily103[v.name];if(!stops)continue;
 let elapsed=0;
 v.plan=stops.map((a,i)=>{
  const b=stops[(i+1)%stops.length],start=elapsed,leave=start+a[2];
  elapsed=leave+apart(a,b)/(v.role==='gerobak'?.83:v.role==='lari'?2.19:1.05+v.id%3*.08);
  return {a,b,start,leave,end:elapsed}
 });v.period=elapsed
}
const walkers103=residents.map(([path,start,speed,shirt,pants,style],i)=>{
 const s=start+(path===0?37:0),[x,z]=walkAt(path,s);
 return {...citizen103(i+100,x,z,0),path,s,speed,shirt,pants,style,pause:0,rest:6+hash103(i)*23,avoid:0,move:1,task:0}
});
const activeFeet103=[],drawFeet103=[];
let focus103=null,lastLand103=-20;
const easy103=t=>t*t*(3-2*t);
function active103(v){
 if(v.name==='Pak Rahmat'||v.name==='Pak Dedi')return true;
 const phase=period107();
 if(phase===7)return false;
 if(v.role==='sekolah')return !prefs103.weekend&&(phase===3||phase===4||hour107()<9.5);
 if(v.role==='bengkel')return phase>=2&&phase<=4&&!prefs103.weekend;
 if(v.role==='layani')return true;
 if(v.role==='sapu')return phase<3||phase===4;
 if(v.role==='siram')return !rain103()&&(phase===0||phase===4);
 if(v.role==='gerobak')return phase>=1&&phase<=6;
 if(['bola','sepeda','lari'].includes(v.role))return !rain103()&&time6<5;
 if(v.role==='cuci')return !rain103()&&time6<4;

 if(v.role==='duduk'||v.role==='jalan')return time6<6;

 return time6!==6&&(time6>0||v.role==='ojek'||v.role==='gerobak')
}
function walkFree103(x,z){return !occupied(x,z,.19)&&!hit9(x,z,.16,level(z,x))}
function body103(a,x,z,yaw,dt,pace,focus=false){
 const old=a.yaw,dx=pos.x-x,dz=pos.z-z,dist=dx*dx+dz*dz;
 const look=focus||dist<10||dist<77&&(townTime<hornUntil9||townTime-lastLand103<1.4);
 const response=focus?1:(.47+.47*hash103(a.id*9));
 const near=dist<150&&look&&(!vehicle||abs(speed)<11||townTime<hornUntil9);
 const target=a.check105?sin(trafficClock7*6.8+a.id)*.96:near?clamp(deltaAngle(Math.atan2(dx,dz)-yaw),-1.22,1.22)*response:sin(townTime*.86+a.id)*.078;
 const e=1-Math.exp(-dt*7.6);
 a.glance=mix(a.glance,target,e);a.react=mix(a.react,near?1:0,e);
 const aim=yaw+.34*a.glance;
 a.yaw=a.last<0?aim:old+clamp(deltaAngle(aim-old)*e,-dt*4.65,dt*4.65);
 a.turn=mix(a.turn,clamp(deltaAngle(a.yaw-old)/Math.max(.001,dt),-1,1),e);
 let delta=Math.hypot(x-a.x,z-a.z);
 if(delta>3||a.last<0){a.x=x;a.z=z;delta=0}
 else if(walkFree103(x,z)){
  a.x=x;a.z=z
 }else if(walkFree103(x,a.z)){delta=abs(a.x-x);a.x=x}
 else if(walkFree103(a.x,z)){delta=abs(a.z-z);a.z=z}
 else delta=0;
 a.pace=mix(a.pace,delta>.0001?pace:0,e);
 a.step+=Math.min(delta,dt*2.77)*PI/(pace>1.2?.81:.635)+abs(deltaAngle(old-a.yaw))*.51;
 a.last=trafficClock7
}
function routine103(v,dt){
 const a=v.state;
 let x=v.x,z=v.z,r=v.r,walk=false,action=v.role;
 if(v.plan){
  const tick=(townTime+v.id%3*.31)%v.period;
  const q=v.plan.find(q=>tick<q.end)||v.plan[0];
  const f=clamp((tick-q.leave)/(q.end-q.leave),0,1);
  walk=tick>q.leave;
  action=walk?(v.role==='sapu'?'jalan':v.role):q.a[3]||v.role;
  r=walk||q.a[4]===undefined?Math.atan2(q.b[0]-q.a[0],q.b[1]-q.a[1]):q.a[4];
  x=mix(q.a[0],q.b[0],f);z=mix(q.a[1],q.b[1],f);
  if(v.role==='paket'&&q.start>v.period*.44&&walk)action='jalan';
  if(v.name==='Bu Rini'&&walk&&q.start>v.period*.48)action='belanja'
 }else if(v.role==='sepeda'){
  const u=.29*townTime;x=62+9*cos(u);z=-31+9*sin(u);r=-u;walk=true
 }else if(v.role==='paket'){
  const u=sin(townTime*.48+v.id);
  x+=sin(r)*u*1.35;z+=cos(r)*u*1.35;if(cos(townTime*.48+v.id)<0)r+=PI;walk=true
 }
 if(v.name==='Pak Dedi'&&time6===6){x=-625.2;z=313.84;r=-1.41;action='ponsel';walk=false}
 if(v.name==='Pak Rahmat'&&time6===6)action=walk?'jalan':'diam';
 if(rain103()&&v.name==='Bu Rini'){
  x=4.57;z=-9.2;r=-1.46;walk=false;action='ponsel'
 }else if(rain103()&&action==='sapu')action='diam';
 // Move to the sheltered side of the veranda at walking speed, including after a shower.
 if(v.name==='Bu Rini'||v.name==='Mbak Nia'){
  if(rain103()){
   if(v.name==='Mbak Nia'){x=3.49;z=-9.22;action='ngobrol';walk=false}
   v.sheltering104=true
  }
  if(v.sheltering104&&a.last>=0){
   const dx=x-a.x,dz=z-a.z,gap=Math.hypot(dx,dz);
   if(gap>.12){
    const stride=Math.min(1,dt*1.79/gap);
    x=a.x+stride*dx;z=a.z+stride*dz;walk=true;action='jalan';r=Math.atan2(dx,dz)
   }else if(!rain103())v.sheltering104=false
  }
 }
 if(v===hello7&&townTime<helloUntil7){x=a.x;z=a.z;walk=false}
 if(!walk&&(action==='ngobrol'||action==='layani'||action==='duduk')){
  let limit=2.64;
  for(const peer of villagers7){
   if(peer===v||!active103(peer)||peer.state.pace>.43)continue;
   const dx=peer.px-x,dz=peer.pz-z,gap=Math.hypot(dx,dz);
   if(gap<limit&&gap>.38){limit=gap;r=Math.atan2(dx,dz)}
  }
 }
 if(!walkFree103(x,z)){x=a.x;z=a.z;walk=false}
 body103(a,x,z,r,dt,walk?v.role==='lari'?1.5:1:0,v===hello7&&townTime<helloUntil7);
 v.action=action;v.px=a.x;v.pz=a.z
}
function passingFoot103(a,dt,near){
 let walk=1,offset=0;
 if(a.pause>0){a.pause-=dt;walk=0}
 else if((a.rest-=dt)<=0){
  a.pause=1.4+hash103(Math.floor(trafficClock7)+a.id)*3.8;a.rest=13+hash103(a.id)*22;
  a.task=(a.task+1)%4;walk=0
 }
 const [tx,tz]=walkAt(a.path,a.s+.5),[bx,bz]=walkAt(a.path,a.s-.5),r=Math.atan2(tx-bx,tz-bz);
 const rx=cos(r),rz=-sin(r);
 a.check105=false;
 if(near){
  for(const v of local103){
   const dx=v.x-tx,dz=v.z-tz,approach=dz*cos(v.yaw)-dx*sin(v.yaw);
   if(v.v>.6&&approach>0&&approach<Math.min(7,v.v*1.4)&&abs(dx*cos(v.yaw)+dz*sin(v.yaw))<(v.bike?.61:1.17)&&abs(sin(r+v.yaw))>.58){
    a.check105=true;walk=0;break
   }
  }
  const nx=a.x-pos.x,nz=a.z-pos.z,side=nx*rx+nz*rz;
  if(!pos.deck&&!flying&&nx*nx+nz*nz<(vehicle?(townTime<hornUntil9?46:19):3)){
   offset=Math.sign(side||1)*clamp((vehicle?isBike9(vehicle.type)?.82:1.47:.64)-abs(side),0,1.22);
   if(vehicle&&nx*rz-nz*rx>0&&nx*nx+nz*nz<1.4&&abs(speed)>.3)walk=0
  }
  for(const v of local103){
   const dx=a.x-v.x,dz=a.z-v.z;
   if(dx*dx+dz*dz>27)continue;
   const side=dx*rx+dz*rz;
   if(abs(side)<(v.bike?.79:1.46)){
    offset=Math.sign(side||1)*(v.bike?.49:.72);
    if(abs(side)<.35&&dx*dx+dz*dz<4&&v.v>.62)walk=0
   }
  }
  for(const v of fleet){
   if(v===vehicle||abs(a.x-v.x)>3.5||abs(a.z-v.z)>3.5)continue;
   const side=(a.x-v.x)*rx+(a.z-v.z)*rz;
   const limit=isBike9(v.type)?.73:1.46;
   if(abs(side)<limit)offset=Math.sign(side||1)*(limit-abs(side)+abs(a.shift))
  }
 }
 if(near&&wet104>.2&&!offset){
  for(const [x,z,w,d] of scars104){
   const dx=x-a.x,dz=z-a.z;
   if(abs(dx)>2||abs(dz)>2)continue;
   const side=dx*rx+dz*rz,along=dx*sin(r)+dz*cos(r);
   if(abs(side)<Math.max(w,d)+.24&&along>-.44&&along<1.75){
    offset=-Math.sign(side||1)*.81;break
   }
  }
 }
 a.shift=mix(a.shift,clamp(offset,-1.25,1.25),1-Math.exp(-5*dt));
 const hurry=rain103()&&a.id%3===0;
 a.move=mix(a.move,walk,1-Math.exp(-dt*9));
 a.s+=dt*a.speed*(hurry?1.58:1)*a.move;
 let [x,z]=walkAt(a.path,a.s);
 if(!near){a.x=x;a.z=z;a.yaw=r;a.last=trafficClock7;return}
 const u=x+a.shift*rx,w=z+a.shift*rz;
 if(walkFree103(u,w)){x=u;z=w}
 if(!walkFree103(x,z)){
  for(const s of [.38,-.38,.76,-.76,1.15,-1.15])if(walkFree103(x+s*rx,z+s*rz)){x+=s*rx;z+=s*rz;break}
 }
 const rate=clamp(dt*2.36/Math.max(.001,Math.hypot(x-a.x,z-a.z)),0,1);
 body103(a,mix(a.x,x,rate),mix(a.z,z,rate),r,dt,(hurry?1.36:1)*a.move)
}
function updateLife103(dt){
 activeFeet103.length=0;
 if(!peopleOn){event103.until=0;return}
 const fx=focus103?.target?.px??focus103?.seat?.[1]??pos.x,fz=focus103?.target?.pz??focus103?.seat?.[2]??pos.z;
 for(const v of villagers7){
  const a=v.state;
  if(!active103(v)){a.awake=false;continue}
  const d=nearCar103(a,fx,fz);
  if(d>94&&trafficClock7-a.last<1)continue;
  if(d>25&&d<=94&&trafficClock7-a.last<.18){if(a.awake)activeFeet103.push(a);continue}
  routine103(v,a.last<0?dt:Math.min(1,trafficClock7-a.last));
  a.awake=d<94;if(a.awake)activeFeet103.push(a)
 }
 const count=(prefs103.people===1?.88:prefs103.people)*[.65,1,.82,1,.9,.54,.23][time6]*(weather9===4?.58:1);
 for(const a of walkers103){
  const d=nearCar103(a,fx,fz),near=d<88;
  if(hash103(a.id+104)>count){a.awake=false;continue}
  if(!near&&trafficClock7-a.last<1){a.awake=false;continue}
  if(d>30&&near&&trafficClock7-a.last<.16){if(a.awake)activeFeet103.push(a);continue}
  passingFoot103(a,a.last<0?dt:Math.min(1.2,trafficClock7-a.last),near);
  a.awake=near&&walkFree103(a.x,a.z);if(a.awake)activeFeet103.push(a)
 }
 updateEvents103(dt)
}
function drawResidents103(c){
 drawFeet103.length=0;
 for(const a of walkers103){
  if(!a.awake)continue;
  const x=a.x-c.x,z=a.z-c.z,f=x*sx-z*cz,d=x*x+z*z;
  if(d>(gl?2704:1225)||d<.17&&c.y<6||f< -1||abs(x*cz+z*sx)>Math.max(f,0)*CX/fx+2)continue;
  a.dist=d;drawFeet103.push(a)
 }
 drawFeet103.sort((a,b)=>a.dist-b.dist);
 for(const a of drawFeet103){
  if(actors102>=actorLimit102())break;
  const d=Math.sqrt(a.dist);if(hidden102(c,a.x,a.z,d))continue;
  seed=a.id*3911+75;actors102++;walkersVisible=true;
  walker(a.id,a.x,a.z,a.yaw,a.step,a.shirt,a.pants,a.style,d>(tier103()?15:9)||c.y>17,a)
 }
}
function umbrella103(h,col){
 const x=.28,z=.21;rod(P(x,h-.79,z),P(x,h+.07,z),.013,.013,0x494849,4);
 for(let i=0;i<9;i++){
  const a=i*PI*2/9,b=a+PI*2/9;
  tri(P(x,h,z),P(x+.74*cos(a),h-.224,z+.74*sin(a)),P(x+.74*cos(b),h-.224,z+.74*sin(b)),i%2?col:tone(col,.77))
 }
}
// One stride per 1.27 m. During stance the shoe moves backwards in body
// space at travel speed. During swing it follows a smooth raised arc.
const stride103=Array.from({length:65},(_,i)=>{
 const t=i/64;return [t<.5?easy103(t*2)-.5:1.5-2*t,t<.5?sin(t*2*PI)**1.4:0]
});
function foot103(phase,k){
 const t=(phase/(PI*2)%1+1)%1*64,i=t|0;
 return mix(stride103[i][k],stride103[i+1][k],t-i)
}
function work103(v,t,hip,s){
 const a=v.action,f=sin(t*3.3+v.id);
 if(a==='ngobrol'||a==='layani'||a==='sekolah'||a==='duduk'){
  if(s===1)return [.25+.083*f,hip+.22+.14*sin(t*3.4+v.id),.31+.093*f]
 }
 if(a==='antar'||a==='paket')return [.23*s,hip+.152,.32+(a==='antar'?.17:0)];
 if(s<0)return null;
 switch(a){
  case 'siram':return [.34,hip+.09,.38+.14*f];
  case 'bengkel':return [.3,hip+.16+.14*f,.35];
  case 'cuci':return [.29+.14*f,hip-.09,.48];
  case 'ponsel':case 'ojek':return [.15,hip+.39,.31];
  case 'minum':return [.09,hip+.59+.05*f,.25];
  case 'belanja':return [.245,hip-.052,.115+.08*f]
 }
 return null
}
function prop103(v,u,y,z){
 switch(v.action){
  case 'siram':
   rod(P(u,y-.21,z),P(u,y,z),.134,.118,0x478683,7);
   rod(P(u,y-.18,z),P(u,y-.05,z+.33),.042,.021,0x486e69);
   for(let i=0;i<6;i++){
    const t=(i/6+townTime*1.9)%1;
    rod(P(u,y-.08-t*.77,z+.33+.19*t),P(u,y-.145-t*.77,z+.35+.19*t),.008,.005,0xafdeed,3)
   }break;
  case 'bengkel':rod(P(u,y,z),P(u,y+.24,z),.022,.023,chrome,4);box(u,y+.2,z,.114,.06,.05,chrome);break;
  case 'cuci':box(u,y,z,.156,.09,.114,0xefc938);rod(P(.44,.04,-.22),P(.44,.37,-.22),.128,.18,0x4178ac,7);break;
  case 'minum':rod(P(u,y-.11,z),P(u,y+.11,z),.043,.04,0x91c6de,6);break;
  case 'ponsel':case 'ojek':box(u,y-.05,z,.094,.185,.025,0x1d2d39);box(u,y-.033,z-.014,.083,.144,.005,0x91c5ce);break;
  case 'belanja':
   for(const s of [-1,1])rod(P(u,y,z),P(u+s*.1,y-.16,z),.012,.012,cream,4);
   box(u,y-.445,z,.275,.299,.195,0xe9be82);box(u,y-.34,z,.282,.046,.199,0xb34e29);break
 }
}
const meetings103=[
 [-2.6,-11,3.7,-11.4,'cat'],[47,-23,37,-20,'ball'],[-1.6,38,3,37,'cat'],
 [79,123,81,127,'cat'],[243,-278,239,-274,'cat'],[-620,320,-614,319,'ball'],
 [-292,-165,-286,-164,'cat'],[64,-127,70,-128,'cat']
];
const event103={until:0,next:3,half:.24,foot:true,id:0};
function updateEvents103(){
 const q=event103;
 if(!prefs103.events||rain103()||time6===6){q.until=0;return}
 if(townTime>q.next){
  const target=meetings103.find(([x,z,,,kind])=>Math.hypot(pos.x-x,pos.z-z)<24&&(kind!=='cat'||prefs103.animals));
  q.next=townTime+(target?(21+hash103(++q.id)*21)/prefs103.events:2);
  if(target){q.data=target;q.until=townTime+5.8;q.rev=hash103(q.id+8)<.5}
 }
 if(townTime<q.until){
  const [x,z,u,w]=q.data,t=easy103((q.until-townTime)/5.8),f=q.rev?t:1-t;
  q.x=mix(x,u,f);q.z=mix(z,w,f);q.yaw=Math.atan2(u-x,w-z)+(q.rev?PI:0);
  if(walkFree103(q.x,q.z))activeFeet103.push(q)
 }
}
function drawEvents103(c){
 const q=event103;
 if(q.until<=townTime||Math.hypot(c.x-q.x,c.z-q.z)>28||!walkFree103(q.x,q.z))return;
 walkersVisible=true;
 if(q.data[4]==='cat')cat7(q.x,q.z,q.yaw,false,0xb47745);
 else{at(q.x,q.z);oval(0,.174+.22*abs(sin(townTime*6)),0,.135,.135,.135,0xf59c32,6);at()}
}
