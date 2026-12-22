'use strict';
// Only mark views whose visible street frontage was checked in this pass.
const survey106=new Set([...Array.from({length:17},(_,i)=>i),35,36,37,38,39,40,41,42,50,56]);
const windowBays106=[-4.47,-1.32,3.48];
function sidePane106(z,f){
 // The upper vents have an inset double rail, with narrower bars underneath.
 const frame=0xc59f83;
 box(z,1.04,f,1.58,1.41,.095,frame);
 surfaceKind7=9;
 for(const k of [-1,1])box(z+k*.369,1.12,f+.069,.674,.89,.052,0x253b39);
 surfaceKind7=0;
 for(const k of [-1,1])box(z+k*.369,2.085,f+.066,.677,.284,.055,0x3f3831);
 box(z,1.02,f+.059,1.65,.065,.162,0xb49777)
}
function sprig106(x,y,z,u,v,variant){
 const length=Math.hypot(u,v),a=u/length,b=v/length;
 const p=(t,k,h)=>P(x+u*t-b*k,y-.32*t*t+h,z+v*t+a*k);
 rod(p(0,0,0),p(.5,0,0),.044,.029,0x70523d,5);
 rod(p(.5,0,0),p(1,0,0),.029,.009,0x624838,4);
 surfaceKind7=6;
 for(let i=0;i<13;i++){
  const t=.1+.066*i,w=(i%2?1:-1)*(.17+.055*cos(i)),c=[0x517032,0x6b843c,0x344f2d,0x889642][(i+variant)%4];
  const A=p(t,0,0),B=p(t+.087,w*.64,.04),C=p(t+.19,w,-.09),D=p(t-.042,w*.52,-.035);
  tri(A,B,C,c);tri(A,D,C,c,.79)
 }
 surfaceKind7=0
}
function fruit106(x,z,h,n){
 at(x,z);
 for(let i=0;i<6;i++){
  const a=i*2.4+n,u=cos(a),v=sin(a);
  rod(P(0,.41,0),P(u*.75,.025,v*.75),.088,.02,0x65442f,5);
  rod(P(0,h-1,0),P(.95*u,h,.95*v),.098,.046,0x634936,5);
  sprig106(.95*u,h,.95*v,u*1.44,v*1.44,n);
  for(let j=0;j<3;j++){
   const c=n===0?(j===0?0xbd6327:0xab3721):n===1?0x8f9c32:0x738137;
   const r=n===0?.047:n===1?.083:.133;
   const a=1.72+j*.144;
   rod(P(u*a,h-.085,v*a),P(u*a,h-.27,v*a),.011,.008,0x54432d,3);
   blob(u*a,h-.25-j*.021,v*a,r,r*(n===0?1.1:1.82),r,c,5)
  }
 }
 at()
}
function papaya106(x,z,h){
 at(x,z);rod(P(0,.02,0),P(.09,h,0),.116,.069,0x908452,7);
 for(let i=0;i<9;i++){
  const a=i*2.4,u=cos(a),v=sin(a),y=h+.35*sin(i+.4);
  rod(P(.09,h-.23,0),P(u*.72,y,v*.72),.024,.013,0x819138,4);
  surfaceKind7=6;
  for(let j=-3;j<=3;j++){
   const b=a+j*.58,r=.47-.035*abs(j);
   const pt=(l,k)=>P(.72*u+l*cos(b)-k*sin(b),y-.42*l*l,.72*v+l*sin(b)+k*cos(b));
   for(const k of [-1,1])tri(pt(0,0),pt(.2,.081*k),pt(r,0),i%2?0x547536:0x719643,k<0?.81:1)
  }
  surfaceKind7=0;
  if(i<5)blob(.08+.157*u,h-.56+i*.048,.157*v,.091,.2,.087,0x7e9638,6)
 }
 at()
}
// Six compact shoulder arrangements, each with ten variations of colour,
// dimensions and contents. Keep driveways, doorways and travel lanes open.
function prop106(id){
 const n=id%10,c=[0x578774,0x955640,0x728e9b,0xaf8152,0x688d3d][n%5],h=.48+.018*n;
 switch(Math.floor(id/10)){
 case 0: // Slatted produce crate
  box(0,.064,0,.66,.06,.43,0x8d693f);
  for(const k of [-1,1]){
   box(k*.305,.12,0,.042,.29,.43,c);
   for(let i=0;i<3;i++)box(0,.13+i*.104,k*.2,.62,.078,.031,0xac8552)
  }
  for(let j=0;j<6;j++)blob(j%3*.186-.186,.369+.031*sin(n+j),j<3?.081:-.081,.09,.092,.09,j%2?0xe19030:0x88ac43,5);
  break;
 case 1: // Stools and tea
  for(const k of [-1,1])for(const j of [-1,1])rod(P(.22*k,.04,.19*j),P(.18*k,h,.16*j),.032,.036,c,4);
  box(0,h,0,.49,.058,.45,c);
  rod(P(.044,h+.06,0),P(.044,h+.2,0),.049,.061,cream,7);
  rod(P(.044,h+.201,0),P(.044,h+.203,0),.047,.047,0x57341e,7);break;
 case 2: // Water stand
  box(0,.043,0,.39,h,.37,c);
  box(0,h-.15,.19,.28,.19,.026,0x434644);
  for(const k of [-1,1])box(k*.069,h,.21,.05,.04,.052,k>0?0x4279b0:0xb43937);
  rod(P(0,h+.045,0),P(0,h+.17,0),.079,.159,0x58829a,8);
  rod(P(0,h+.17,0),P(0,h+.52,0),.16,.155,0x6998af,8);break;
 case 3: // Garden hose curled around a tap
  rod(P(0,.03,0),P(0,h,0),.039,.034,0x867b69,5);
  rod(P(0,h,0),P(.15,h,0),.022,.019,chrome,5);
  for(let j=0;j<22;j++){
   const hose=t=>P(.29*cos(t*.69),.068+.003*t,.26*sin(t*.69));
   rod(hose(j),hose(j+1),.017,.017,c,4)
  }break;
 case 4: // Pots, stakes and bougainvillea
  crock105(0,.036,0,n);rod(P(0,.1,0),P(0,h+.41,0),.016,.012,timber,4);
  for(let j=0;j<9;j++){
   const x=.2*sin(j*2.4),z=.22*cos(j*2.4),y=h+.038*j;
   rod(P(0,.34,0),P(x,y,z),.01,.008,0x495c25,3);
   blob(x,y,z,.085,.072,.08,j%3?0x517736:n%2?0xcd5473:0xe49a99,4)
  }break;
 case 5: // Workshop trolley and tools
  box(0,.103,0,.61,h,.38,c);
  for(let j=0;j<3;j++)box(0,.21+j*.126,.196,.266,.018,.037,chrome);
  for(const k of [-1,1])for(const j of [-1,1])rod(P(.24*k,.079,.14*j),P(.24*k,.079,.18*j),.06,.06,rubber,6);
  box(0,h+.104,0,.64,.043,.41,0x514a40);
  for(let i=0;i<3;i++){
   box(.14*i-.19,h+.15,.07,.039,.032,.125,c);
   box(.14*i-.19,h+.16,-.065,.013,.012,.15,chrome)
  }
 }
}
function neighbours106(){
 verges106();
 for(const [x,z,h,n] of [[-3.58,-6.7,3.93,1],[-4.3,11,3.75,0],[-2.66,24.5,3.46,0],[2.12,32,4.2,1],[-5.2,-33,3.93,2],[2.22,4.89,3.39,1]])near102(x,z,()=>fruit106(x,z,h,n));
 for(const [x,z,h] of [[3.2,51.6,2.68],[3.41,55.23,2.37],[3.3,61,2.96],[-3.73,89,3.15],[-8,46.7,2.7]])near102(x,z,()=>papaya106(x,z,h));
 near102(2,0,()=>{
  at(5.75,-1.2);
  for(const z of windowBays106){
   for(const k of [-1,1]){
    for(const j of [-1,1])box(-3.884,2.08,z+k*.37+j*.234,.047,.285,.037,0xcca787);
    box(-3.889,2.281,z+k*.37,.041,.029,.47,0xd8b395);
    for(let j=-1;j<2;j++)box(-3.889,2.08,z+k*.37+j*.117,.037,.2,.032,0xd0ac8d)
   }
  }
  surfaceKind7=8;
  for(let j=0;j<3;j++)box(-4.03-j*.087,.11+j*.027,1.34+.112*j,.126,.024,2.54-.14*j,0xb68d5e);
  surfaceKind7=0;at()
 });
 near102(7,-11,()=>{
  at(7.79,-12.13);
  for(let k of [-1,1]){
   rod(P(0,4.4,0),P(k*2.55,3.32,0),.063,.054,0x603924,4);
   rod(P(.44*k,3.3,0),P(1.03*k,3.99,0),.037,.038,0x533425,4)
  }
  box(0,3.287,-.035,3.03,.086,.088,0x69513a);
  for(let i=0;i<17;i++)box(0,2.47+.048*i,-.042,2.95,.041,.039,i%3?0x988269:0x776552);
  for(const x of [-1.32,-.67,.67,1.32])box(x,2.47,-.074,.012,.81,.014,0x493d33);
  at()
 });
 near102(1.9,-22,()=>{
  at();surfaceKind7=8;
  for(let k=0;k<9;k++){
   const x=1.1+.159*k;
   for(let j=0;j<10;j++){
    const z=-25.5+.767*j+k*.037;
    rod(P(x+.02*j,.44+.009*j,z),P(x+.02*j,.44+.009*j,z+.019),.064,.063,0x886640,5)
   }
  }
  surfaceKind7=0
 });
 // Laundry and a banana plant against the north-west side of the junction.
 near102(-4,38,()=>{
  at(-4.92,38.96,.06);
  for(const k of [-1,1])rod(P(k*1.48,.02,0),P(k*1.48,1.61,0),.033,.038,timber,5);
  rod(P(-1.62,1.56,0),P(1.62,1.56,0),.026,.024,timber,5);
  surfaceKind7=14;
  for(let i=0;i<9;i++){
   const x=-1.29+i*.316,h=.83+.19*sin(i*2);
   const c=[0xcd9784,0xd7cfaf,0x394957,0x5d8588][i%4];
   box(x,h,.012,.281,1.58-h,.028,c);box(x,1.27,0,.323,.22,.046,c)
  }
  surfaceKind7=0;at();banana(-6.68,38.42,3.47);at()
 });
 near102(2.3,55,()=>{
  at(2.22,54.7);
  for(let i=0;i<6;i++){
   box(-.097,.13+i*.179,0,.016,.017,17,0x817765);
   for(let j=0;j<33;j++)box(-.098,.135+i*.179,-8.31+j*.5+i%2*.25,.016,.17,.012,0x887d6d)
  }
  box(0,1.186,0,.283,.066,17.04,0x897e6a);at()
 });
 // Clay shoulder outside the concrete strip. Small damp patches after rain.
 for(const z of [53.3,56.75,61.1,77.6])near102(0,z,()=>{
  at();surfaceKind7=1;
  for(const k of [-1,1])spot(k*.66,z,.132,.61,0x977e64,.052,9);
  surfaceKind7=0
 });
 const rows=[[0,36,-25.3,1,0],[1,-9,34,-1,0],[2,84,122,1,0],[3,-2.24,64,0,1],[4,2,87,0,1],[5,-4.1,14,0,1],[4,-14,116,1,0],[0,-638,317,0,1],[3,-295,-181,1,0],[5,-441,271,0,1],[1,-302,-163,1,0],[2,126,185,0,1]];
 rows.forEach(([type,x,z,u,v],j)=>{
  for(let i=0;i<5;i++){
   const a=x+u*i*2.22,b=z+v*i*2.22;
   if(nearRoad102(a,b,.46)||occupied(a,b,.42)||parked9.some(o=>Math.hypot(o.x-a,o.z-b)<1.87))continue;
   near102(a,b,()=>{at(a,b,Math.atan2(-v,u));prop106(type*10+i+j%2*5);at()})
  }
 })
}
// Small fittings follow the surveyed road axes. They unload with their block.
function verges106(){
 near102(-37.5,-290.1,()=>{
  at(-37.5,-290.1,.06);
  for(const x of [-3.6,0,3.6]){
   for(const k of [-1,1])if(abs(x+k)<4)rod(P(x,2.23,1.81),P(x+k,3.09,1.81),.065,.065,0x785237,4);
   rod(P(x+.17,3.15,1.47),P(x+.17,2.58,1.47),.014,.014,0x302f29,4);
   blob(x+.17,2.54,1.47,.059,.098,.059,0xffecaf,5)
  }
  box(1.88,2.07,-.9,2.29,.39,.036,0xc7b673);
  box(1.72,2.23,-.871,1.42,.048,.026,0x6b6234);
  box(2.51,3.25,-1.32,.6,.68,.6,0x9f4832);at()
 });
 near102(249,-282,()=>{
  at(249.5,-282.2,-.51);
  box(-.62,.72,2.47,3.35,.051,.42,0x7b5034);
  for(let j=0;j<5;j++){
   const x=-2.07+j*.267;
   rod(P(x,1.25,2.32),P(x,1.53,2.32),.067,.069,0xb4ae88,6);
   box(x,1.522,2.32,.142,.027,.145,j%2?0xe15439:0x997f56)
  }
  at()
 });
 near102(-359,-150,()=>{
  at(-359,-150,.28);
  for(let k of [-1,1])for(let i=0;i<10;i++){
   const x=k*4.46,z=i*.84-3.55;
   box(x,.03,z,1.22,.124,.841,i%2?0x54554f:0xd5d1c4);
   box(x,.15,z,1.11,.15,.848,0x537339);
   plant105(x,.28,z,i%3?.58:1.03,i%2?2:1)
  }
  at()
 });
 for(let x=-455;x< -422;x+=5.6)near102(x,-111,()=>{
  at();
  for(let i=0;i<8;i++){
   const z=-110.9+.21*sin(i);
   const u=x+i*.68;
   blob(u,.34,z,.52,.33,.48,i%3?0x803e33:0x879f3f,5)
  }
 });
}
