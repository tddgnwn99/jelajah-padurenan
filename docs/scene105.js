'use strict';
// Small details share the nearby 24 m cell mesh. No model files or per-prop render loop.
function plant105(x,y,z,h,variant){
 const c=[0x527c35,0x40754c,0x95a841,0x4e6834,0x3c7e58][variant%5];
 const drop=variant%3===0;
 surfaceKind7=16;
 for(let i=0;i<9;i++){
  const a=i*2.4+variant,k=h*(.48+i*.056),u=cos(a)*k,w=sin(a)*k;
  const point=(t,s)=>P(x+u*t-w*s,y+k*(sin(t*2.12)-(drop?1.5:.34)*t*t),z+w*t+u*s);
  const col=tone(c,.74+.066*i);
  for(const side of [-1,1]){
   const m=point(.46,side*(variant%2?.17:.085));
   tri(point(0,0),m,point(.5,0),col);tri(point(.5,0),m,point(1,0),col,.86)
  }
 }
 surfaceKind7=0
}
function crock105(x,y,z,i){
 const h=.22+.045*(i%4),r=.13+.019*(i%5),c=[0xa85434,0x664f3a,0xd3bc90,0x416569,0xc98253][i%5];
 rod(P(x,y,z),P(x,y+h,z),r*.72,r,c,7);
 rod(P(x,y+h-.04,z),P(x,y+h+.01,z),r+.02,r+.02,tone(c,1.17),7);
 rod(P(x,y+h+.01,z),P(x,y+h+.02,z),r*.84,r*.84,0x493725,7);
 plant105(x,y+h,z,.29+.068*(i%4),i)
}
function kit105(i){
 const c=[0xb18f5e,0x697e72,0xbd6845,0xa3a599,0x52728a,0x9d885c,0x448777,0xbf9147,0x895956,0x476c75,0x966259,0xbac49e][Math.floor(i/10)%12];
 const s=.8+.095*(Math.floor(i/10)%5);
 switch(i%10){
 case 0:crock105(0,.04,0,i/10);break;
 case 1: // market produce
  box(0,.08,0,.6,.15,.42,timber);
  for(const k of [-1,1])box(0,.168,k*.21,.64,.165,.032,c);
  for(let j=0;j<6;j++)blob((j%3-1)*.18,.29,(j%2-.5)*.18,.1,.11,.1,j%2?0xe19a32:0x87a735,4);
  break;
 case 2:
  for(let j=0;j<3;j++)box((j-1)*.17,.066,0,.15,.16+.08*j,.26,c);
  for(let j=0;j<3;j++)box((j-1)*.17,.226+.08*j,0,.07,.032,.06,cream);
  break;
 case 3:
  for(let j=0;j<3;j++){
   rod(P(0,.04+j*.123,0),P(0,.161+j*.123,0),.238*s,.238*s,0x2e3231,9);
   rod(P(0,.162+j*.123,0),P(0,.166+j*.123,0),.145*s,.145*s,0x191e20,8)
  }break;
 case 4:
  for(const k of [-1,1])for(const j of [-1,1])box(k*.23,.02,j*.145,.052,.4*s,.052,timber);
  box(0,.4*s,0,.58,.06,.39,c);break;
 case 5:
  rod(P(0,.02,0),P(0,.61*s,0),.232,.259,c,9);
  for(const h of [.2,.46,.61])rod(P(0,h*s,0),P(0,h*s+.03,0),.264,.264,tone(c,.72),9);break;
 case 6:
  for(let j=0;j<5;j++)box(0,.03+j*.073,j%2*.04,.65-.05*j,.07,.35,j%2?timber:c);
  break;
 case 7:
  for(let j=0;j<8;j++)box(j*.102-.35,.043,0,.053,.024,.36,0x444843);
  for(const k of [-1,1])box(0,.038,.2*k,.85,.064,.04,c);break;
 case 8:
  for(let j=0;j<2;j++){
   box(.075*j,.026+.29*j,0,.4,.288,.372,c);
   box(.075*j,.026+.29*j,0,.077,.29,.376,0xd6ad76)
  }break;
 case 9:
  plant105(0,.02,0,.39*s,i);plant105(.26,.024,-.15,.24,i+1);break
 }
}
function environment105(){
 near102(6,-11,()=>{
  // Woven blind, diagonal truss, tiled step, coral mullions, vent louvers.
  at(5.75,-7.9);
  for(let k of [-1,1]){
   const x=2.04+k*1.94;
   box(x,.28,-3.61,.407,.19,.407,0x34576b);
   box(x,3.12,-3.61,.382,.112,.382,0x39677d);
   for(let i=0;i<4;i++)box(k*(.925-i*.127),4.11+i*.16,-.163,1.12-i*.26,.042,.085,0x355152);
   rod(P(2.04,3.32,-4.22),P(2.04+k*1.22,3.86,-4.22),.04,.045,0x693e2b,4);
   rod(P(2.02+k*1.22,2.61,-4.24),P(2.02+k*1.22,3.31,-4.24),.011,.011,0x573e2b,3)
  }
  // Tile seams and awning battens are already part of blocks6.
  for(const x of [-2.26,-1.868,-1.476,-1.084]){
   box(x,2.017,-.214,.301,.025,.039,0xdf8582);box(x,2.03,-.219,.024,.26,.04,0xe29187)
  }
  at()
 });
 near102(2,-1,()=>{
  at(5.75,-1.2);
  for(const z of [-4.55,0,4.55]){
   for(let i=-5;i<=5;i++)box(-3.94,2.28,z+i*.128,.036,.321,.027,0xbda37f);
   box(-3.96,2.42,z,.027,.029,1.49,0xd0b48d);
   for(let i=0;i<9;i++)tri(P(-3.811,.42,z-.63+i*.16),P(-3.811,.63+.22*sin(i),z-.62+i*.16),P(-3.811,.4,z-.44+i*.16),0x778764)
  }
  for(const z of [-2,2.67])for(let i=0;i<5;i++){
   const x=-3.822-.001*i,w=.02+.02*(i%2);
   quad(P(x,.38+i*.49,z-w),P(x,.38+i*.49,z+w),P(x,.88+i*.49,z+w-.018),P(x,.88+i*.49,z-w-.016),0x576b59)
  }
  at()
 });
 near102(0,-14,()=>{
  at();
  for(let i=0;i<134;i++){
   const x=-4+rand()*15,z=-26+rand()*17;
   if(x>4.8&&z>-12.37||x>1.35&&z>-8.7)continue;
   const y=.055+rand()*.016;
   tri(P(x,y,z),P(x+.043,y+.01,z-.036),P(x+.125,y,z+.056),pick([0xb89153,0xa98056,0xe3bd78,0x746f3e]))
  }
  for(let i=0;i<18;i++){
   const x=-1.61+.9*cos(i*1.37),z=-10.9+sin(i)*2.66,h=3.74+sin(2.4*i)*.64;
   rod(P(x,h+.33,z),P(x+.03,h,z),.011,.008,0x584e28,3);
   for(let j=0;j<3;j++)blob(x+.1*cos(j*2),h-.085*j,z+.064*sin(j),.095,.118,.09,j%2?0xabb334:0xd2ad39,4)
  }
 });
 near102(-10,34,()=>{
  at(-10.33,33.21);
  for(let i=0;i<7;i++){
   let x=-4.14+i*.47,y=2.18+.14*sin(i);
   for(let k of [-1,1])rod(P(x,.24+y,.58+.16*k),P(x,3.38,.55),.009,.009,0x423e34,3);
   crock105(x,y,.58,i*3)
  }
  at(-9.2,42.6,.12);
  for(const k of [-1,1])for(const j of [-1,1])rod(P(k*.34,0,j*.26),P(k*.29,1.4,j*.24),.043,.035,timber,4);
  for(let y of [.48,1.37])box(0,y,0,.78,.08,.66,0x99734a);
  at()
 });
 for(let j=0;j<9;j++){
  const x=-5.64-j*1.27;
  near102(x,41.9,()=>{at(x,41.9);plant105(0,.43,0,.97,j);plant105(.6,.44,.1,.79,j+1);at()})
 }
 for(let j=0;j<12;j++){
  const [x,z,r]=lake5(14+j*2.12,6.06);
  near102(x,z,()=>{
   at(x,z,r);rod(P(0,0,0),P(0,.72,0),.032,.023,timber,4);
   for(const y of [.24,.59])rod(P(-1.08,y,0),P(1.08,y,0),.026,.026,0xd3b580,4);
   plant105(0,.17,-.55,.73,j);at()
  })
 }
 const [x,z,r]=lake5(18,-5.99);
 near102(x,z,()=>{
  at(x,z,r);box(0,.13,0,1.1,.83,.87,0x863f32);box(0,.94,0,1.11,.056,.89,0xbda06c);
  for(let i of [-1,1])for(let k of [-1,1])box(i*.51,.95,k*.4,.052,1.1,.05,0x394b48);
  box(0,2,0,1.39,.107,1.13,0x395354);box(0,.31,.443,.89,.52,.019,0xd66a51);at()
 });
 // Roadside bundles, spaced along public shoulders. Skip driveways and parked vehicles.
 const rows=[[-2.13,44,0,1],[2.03,73,0,1],[3.4,13,0,1],[-3,-32,0,-1],[-15,35.2,-1,0],[32,-26,.9,0],[83,120,0,-1],[66,-125,1,0],[-624,305,0,-1],[-445,280,1,0],[-312,-165,1,-.4],[-72,122,-1,0]];
 rows.forEach(([x,z,u,v],row)=>{
  for(let n=0;n<10;n++){
   let a=x+u*n*1.68,b=z+v*n*1.68;
   if(nearRoad102(a,b,.32)||occupied(a,b,.27)||parked9.some(o=>Math.hypot(o.x-a,o.z-b)<1.65))continue;
   near102(a,b,()=>{at(a,b,row*.6);kit105(row*10+n);at()})
  }
 });
 for(const [x,z] of [[-2.5,12],[2.6,58],[-3.1,-37],[-637.8,303],[-640.3,328]]){
  near102(x,z,()=>{
   at(x,z);rod(P(0,0,0),P(0,6.45,0),.094,.073,0x807965,7);
   box(.085,2.6,0,.24,.43,.29,0x777d72);
   for(let j=0;j<11;j++){
    const p=i=>P(.141,4.04+.31*sin(i*.63),.31*cos(i*.63));rod(p(j),p(j+1),.026,.026,0x343739,3)
   }
   at()
  })
 }
}
// Small fish, expanding rings and swallows in the lake cell only.
function lakeside105(c){
 if(Math.hypot(c.x+290,c.z+190)>59||quality6==='low')return;
 at();walkersVisible=true;
 for(let j=0;j<5;j++){
  const t=townTime*.34+j*1.27,x=-291+j*4+1.82*sin(t),z=-189-j*1.36+1.38*cos(t);
  const h=.078+.24*Math.max(0,sin(t*3)-.82)*5;
  if(h>.1)tri(P(x,h,z),P(x-.12,h-.04,z-.118),P(x-.23,h-.053,z+.065),0x486457);
  let r=.07+.88*((t*3/(2*PI)+.75)%1);
  for(let i=0;i<10;i++){
   const point=(k,w)=>P(x+cos(k*PI/5)*w,.082,z+sin(k*PI/5)*w);
   tri(point(i,r),point(i+1,r),point(i,r+.032),0x90bdad)
  }
  if(rain103()||time6>4)continue;
  const a=x+sin(t)*12,b=z+cos(t)*9;
  for(let s of [-1,1])tri(P(a,5+j,b),P(a+.49*s*cos(t),5+j+.19*sin(t*21),b-.49*s*sin(t)),P(a-.23*sin(t),4.97+j,b-.23*cos(t)),0x534940)
 }
}
