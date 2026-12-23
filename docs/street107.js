'use strict';
// Street-facing observations only. Roof backs, interiors and utility fittings are illustrative.
const survey107=new Set([0,8,17,24,27,30,31,32,33,34,42,50]);
function neighbours107(){
 const lane=survey(lane10),east=survey(east10),sara=survey(sara10);
 function place([x,z,r],draw){
  near102(x,z,()=>{at(x,z,r);draw();surfaceKind7=0;at()})
 }
 // Retain the bare earth between the bamboo and porch. Small concrete chair and sandals.
 place([5.12,-8.54,0],()=>{
  for(const k of [-1,1])for(const j of [-1,1])box(k*.204,.265,.18*j,.042,.445,.042,0x817c68);
  box(0,.71,0,.47,.049,.44,0xa39b84);
  for(let i=-2;i<=2;i++)box(i*.094,.74,.2,.067,.44,.048,0x928c7a);
  box(0,1.16,.2,.452,.065,.054,0xada691);
  for(const k of [-1,1]){
   const x=2.32+k*.09;
   box(x,.287,-1.76+k*.046,.119,.034,.26,0x243940);
   box(x,.32,-1.71+k*.046,.119,.031,.086,0x496c72)
  }
 });
 place([1.93,3.71,0],()=>{
  surfaceKind7=8;
  for(let i=0;i<31;i++){
   const u=i*.151;
   rod(P(-.09-rand()*.37,.11+rand()*.1,u),P(-.19-rand()*.57,.14+rand()*.7,u+rn(-1.65,1.68)),.024,.035,i%3?0xc19664:0x77503c,4)
  }
 });
 for(const [x,z] of [[-3.58,-6.7],[-4.3,11],[-5.2,-33],[2.12,32],[-2.66,24.5]]){
  place([x,z,0],()=>{
   for(let i=0;i<6;i++){
    const a=i*1.047+z;
    rod(P(0,.36,0),P(.76*sin(a),.04,.76*cos(a)),.13,.013,0x70583b,5);
    surfaceKind7=16;
    for(let j=0;j<5;j++){
     const u=.65*sin(a)+j*.04,v=.68*cos(a);
     tri(P(u,.008,v),P(u+.05,.008,v+.04),P(u+rn(-.14,.11),rn(.08,.27),v-.04),j%2?0x758847:0x526639)
    }
    surfaceKind7=0
   }
  })
 }
 // Paired off-white and blue shutters at chainage 274, narrow corrugated apron.
 place(lane(274,8.23),()=>{
  for(const k of [-1,1]){
   for(let i=0;i<13;i++){
    const x=k*(i+.48)*.269,y=i%2?2.846:2.869;
    quad(P(x-.124,3.19,3.21),P(x+.124,3.19,3.21),P(x+.124,y,5.34),P(x-.124,y,5.34),k>0?0x955c49:0xc5bdab)
   }
   for(let i=0;i<24;i++){
    const x=k*1.61+rn(-1.31,1.31);
    face10(x,.29+rand()**2*2.39,3.275,.045+rand()*.17,.025,i%2?0x806350:0x99816b)
   }
  }
  rod(P(.52,3.06,5.29),P(.49,1.78,5.26),.011,.013,0x484136)
 });
 for(const s of [132,139,146,153])place(lane(s,2.35),()=>{
  box(0,0,0,.24,1.34,.22,0xe8debd);
  for(const k of [-1,1]){
   box(k*1.73,.035,.036,3.24,.38,.143,0xb79069);
   box(k*1.73,.415,.035,3.24,.61,.14,0xe6cc78);
   box(k*1.73,1.12,.041,3.25,.093,.23,0xeee4c7)
  }
 });
 place(lane(230,-9.12),()=>{
  box(.39,.18,6.6,2.34,1.37,.08,0x222925);
  for(let i=0;i<16;i++)box(-.73+i*.15,.18,6.66,.034,1.38,.06,0x525651);
  box(-2.44,.67,6.57,2.91,.12,.19,0xe6e4d3);
  for(let i=0;i<7;i++)box(-3.61+.37*i,.2,6.57,.13,1.27,.15,0xcac9c1);
  box(-2.44,1.47,6.57,2.91,.11,.18,0xf2eede)
 });
 // Open roadside ditches, short bridging slabs and washing lines.
 for(const s of [81,88,95,102,109])place(east(s,2.02),()=>{
  box(0,.051,0,1.21,.072,1.08,0xb8ac95);
  rod(P(-3.46,2.32,-.62),P(3.48,2.32,-.62),.013,.012,0x493f35);
  surfaceKind7=14;
  for(let i=0;i<8;i++){
   const u=i*.51-2.35,h=rn(.49,1.02);
   face10(u,2.32-h,-.62,.46,h,[0xa44030,0xe29f39,0x343544,0xdfdbce,0xb75780][(s+i)%5])
  }
 });
 for(let i=0;i<8;i++)place(sara(144+i*3.01,6.89),()=>{
  rod(P(0,0,0),P(0,.93,0),.048,.029,0x856441);
  surfaceKind7=6;blob(0,.92,0,.51,.61,.52,0x647840,6);blob(.19,1.22,0,.34,.35,.33,0xa77746,5)
 });
 for(let x=-107;x<=-99;x+=2.6)place([x,119.4,0],()=>{at();banana(x,119.4,3.8+.47*sin(x))});
 // Low two-rail guard on the landscaped verge of the Vida descent.
 for(let i=0;i<13;i++)place([-458+i*2,-112.19+i*.14,0],()=>{
  box(0,.02,0,.053,.56,.053,0x696454);
  for(const y of [.24,.52])rod(P(0,y,0),P(2,y-.09,.14),.023,.023,0x9c8a69,4)
 });
 // Electrical meters, gutter pipes and sagging service leads on existing porches.
 for(const [s,k,w] of [[230,-9.12,7.72],[274,8.23,7.01],[264,8.23,7.3],[174,-8.14,6.72],[342,-8.27,7]])place(lane(s,k),()=>{
  const x=w*.5-.23;
  box(x,1.53,4.992,.24,.32,.125,0xbab9ac);
  box(x,1.68,5.064,.145,.089,.021,0x39443e);
  rod(P(x,1.84,5),P(x,3.13,5),.019,.019,0x655f52);
  rod(P(-x,.21,4.993),P(-x,2.88,4.993),.049,.049,0xbdbbab);
  rod(P(-x,.22,4.993),P(-x,.05,5.27),.049,.049,0x99998a);
  surfaceKind7=15;
  for(let i=0;i<6;i++){
   const pt=t=>P(x*(1-2*t),3.12-.21*sin(PI*t),5.07);
   rod(pt(i/6),pt((i+1)/6),.014,.014,0x302e2b)
  }
 })
}
// Only reject a tile if its entire bounding sphere projects onto an opaque
// partition. Keep the margins clear of doorways, eaves and corners.
const walls107=[[2.24,6.4,-.86,.44,2.82],[8.17,9.31,-.86,.44,2.82]];
function behind107(c,t){
 if(abs(c.x-5.75)>7||abs(c.z+1)>10)return false;
 const b=t.geometry.boundingSphere,k=t.scale.x,r=b.radius*k+.04;
 const x=t.position.x+b.center.x*k,y=b.center.y*t.scale.y,z=t.position.z+b.center.z*k;
 for(const [lo,hi,w,bottom,top] of walls107){
  const dz=z-c.z,plane=w-c.z;
  if(plane*dz<=0||abs(dz)-r<=abs(plane))continue;
  const a=plane/dz,px=c.x+(x-c.x)*a,py=c.y+(y-c.y)*a-level(w,(lo+hi)*.5);
  const margin=r*a*(1+Math.max(abs(c.x-x),abs(c.y-y))/abs(dz))/(1-r/abs(dz));
  if(px>lo+margin&&px<hi-margin&&py>bottom+margin&&py<top-margin)return true
 }
 return false
}
function falling107(c){
 if(!gl||tier103()===0||!wind105||rearPass101||c.y>15)return;
 at();
 for(const [x,z] of [[-3.58,-6.7],[-4.3,11],[-2.66,24.5],[2.12,32],[-5.2,-33]]){
  if(abs(x-c.x)+abs(z-c.z)>19)continue;
  for(let i=0;i<6;i++){
   const t=(townTime*.126+i*.239+x+20)%1,a=t*15+i;
   const u=x+1.12*sin(a)+t*wind105,v=z+1.48*cos(i*3.4+t*7),h=.08+4.7*(1-t);
   tri(P(u,h,v),P(u+.09*cos(a),h+.065,v+.09*sin(a)),P(u+.11,h-.07,v+.03),i%2?0xa09341:0x68782e)
  }
 }
}
