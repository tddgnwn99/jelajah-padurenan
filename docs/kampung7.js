'use strict';
const streetLights7=[];
function petals7(x,y,z,col,size=.065){
 for(let j=0;j<5;j++){
  const a=j*1.257;
  const pt=(t,r,h)=>P(x+cos(t)*r*size,y+h*size,z+sin(t)*r*size);
  quad(P(x,y,z),pt(a-.62,.67,.17),pt(a,1,.64),pt(a+.62,.7,.32),col,1-.12*sin(a))
 }
 blob(x,y+size*.27,z,size*.26,size*.3,size*.26,0xffcb40,4)
}
function garden7(x,z,h,n=6){
 at(x,z);
 const color=pick([0xb85032,0xe2945c,0xc7ccbe,0x7194a1]),bloom=pick([0xf23f53,0xff728e,0xf87e21,0xfff7cd]);
 rod(P(0,.016,0),P(0,.36*h,0),.17*h,.247*h,color,10);
 rod(P(0,.32*h,0),P(0,.39*h,0),.261*h,.257*h,tone(color,1.15),10);
 rod(P(0,.39*h,0),P(0,.4*h,0),.211*h,.211*h,0x49382a,9);
 for(let j=0;j<n;j++){
  let a=j*2.4,X=cos(a)*rn(.09,.29)*h,Z=sin(a)*rn(.09,.27)*h,Y=h*rn(.58,1.1);
  rod(P(0,.38*h,0),P(X,Y,Z),.019,.009,0x557936,3);
  for(let t of [.65,.8,.88]){
   let b=rn(0,6.3),p=(s,v)=>P(X*t+h*(cos(b)*s-sin(b)*v),mix(.38*h,Y,t)+s*.52,Z*t+h*(sin(b)*s+cos(b)*v));
   quad(p(0,0),p(.103,-.074),p(.23,0),p(.095,.063),pick([0x6eaa38,0x38743d,0x519838]))
  }
  petals7(X,Y,Z,bloom,.079*h)
 }
 at()
}
function palm7(x,z,h){
 at(x,z);
 const top=P(.45,h,0);
 rod(P(0,0,0),top,.205,.115,0x775744,7);
 for(let i=0;i<14;i++){
  const a=i*2.4,l=rn(2.2,3.95),rise=rn(.41,1.6),col=pick([0x3b8338,0x528a2d,0x4d742e,0x749832]);
  const leaf=(t,q)=>P(.45+l*t*cos(a)-q*sin(a),h+rise*sin(t*PI)-t*(i%3)*.66-abs(q)*1.39,l*t*sin(a)+q*cos(a));
  for(let j=0;j<13;j++){
   let t=j/13;
   for(let k of [-1,1])quad(leaf(t,0),leaf(t+.066,0),leaf(t+.16,.34*k*sin(t*PI)),leaf(t+.11,.47*k*sin(t*PI)),col,rn(.67,1.14))
  }
 }
 at()
}
function stall7(x,z,r,label,hue){
 at(x,z,r);
 box(0,.05,0,3.62,.14,2.36,0xa19782);box(0,.19,-.91,3.51,2.56,.14,timber);
 for(let k of [-1,1])box(k*1.66,.18,0,.12,2.4,2.1,0x866342);
 box(0,.19,.78,3.36,.72,.47,hue);box(0,.91,.79,3.48,.11,.59,0xf4cd90);
 for(let i=0;i<12;i++){
  let u=-2.04+i*.34,c=i%2?hue:0xffe9b7;
  quad(P(u,3,-1.22),P(u+.34,3,-1.22),P(u+.34,2.46,1.57),P(u,2.46,1.57),c);
  box(u+.17,2.3,1.57,.34,.17,.04,c)
 }
 box(0,2.54,1.03,3.63,.62,.071,hue);panelText(label,0,2.85,1.071,.08,0xffefbc);
 detail=2;
 for(let j=0;j<3;j++){
  box(0,.63+j*.51,-.62,3.29,.09,.43,0xbb7d44);
  for(let i=0;i<15;i++)box((i-7)*.21,.72+j*.51,-.61,.158,rn(.2,.41),.17,pick([0x43898a,0xffce3f,0xc23633,0xe2f1cf,0x4e7aad]))
 }
 for(let x of [-1.32,1.23])for(let y of [0,.32,.64])box(x,1.098+y,.76,.48,.29,.32,0xdca76a);
 for(let j=0;j<6;j++)box(-.81+j*.303,1.019,.74,.22,.12,.2,0x75a7af);
 detail=0;at();block(x,z,3.6,2.32,r)
}
function decorate7(){
 const prior=seed;seed=73010;at();
 // Painted porch beams and fascia, gate lanterns and a small garden.
 rod(P(5.29,.07,-12.13),P(5.29,3.74,-12.13),.028,.017,0xe8d7ab,6);
 at(7.79,-9.95);
 for(const k of [-1,1]){
  const x=k*1.94;
  for(const [y,h,w,c] of [[.27,.39,.48,0x445a60],[.66,.083,.52,0x86b8bd],[2.98,.095,.45,0x8abac2],[3.07,.18,.54,0x3c626e]])box(x,y,-1.56,w,h,w,c);
  rod(P(x,2.53,-1.56),P(k*1.22,3.22,-1.56),.053,.067,timber,5)
 }
 box(0,3.2,-1.58,4.35,.16,.22,0x804224);
 box(0,3.31,-2.34,5.62,.12,.17,0x9a4b24);
 for(let i=0;i<22;i++)rod(P(-2.64+.25*i,3.413,-2.35),P(-2.64+.25*i,3.398,-2.59),.093,.11,0xc25c31,6);
 for(const k of [-1,1]){
  const X=k*1.48;
  box(X,2.1,-1.82,.15,.23,.15,0xffecaf);box(X,2.33,-1.82,.23,.053,.23,dark);
  rod(P(X,2.38,-1.82),P(X,3.34,-1.82),.014,.014,dark,4)
 }
 at(5.75,-7.92);
 box(.45,.36,-.21,.081,1.99,.066,0x542f27);
 // The front door opens inward.
 box(1.33,.28,.56,.075,2.24,1.07,0x86503a);
 for(let j=0;j<5;j++)box(1.285,.43+j*.395,.55,.054,.33,.89,0xa56242);
 rod(P(1.2,1.21,.93),P(1.34,1.21,.93),.042,.048,0xe1b456,6);
 at();detail=1;
 for(let [x,z,h] of [[2.47,-8.44,1.27],[2.85,-8.89,.85],[3.47,-9.13,1.02],[3.92,-8.96,.72],[4.39,-8.58,1.2],[5.33,-11.03,1.2],[5.33,-11.7,.93],[10.43,-11.17,.94],[10.7,-10.37,1.37],[1.49,-6.22,.7],[1.5,-5.55,.94],[-2.49,-10,.93],[-2.77,-8.3,1.11],[-2.98,15.1,1.2],[-3.8,35.1,.85],[-2.03,108.05,1.15],[-620,324,1],[-620.7,324,.81]])garden7(x,z,h);
 // Drain mouths and intermittent footbridges on the concrete lane.
 for(let j=0;j<34;j++){
  const z=46+j*1.56,x=1.84+(z-46)*.01;
  at(x,z);box(0,.013,0,.42,.03,1.56,0x434840);
  for(const k of [-1,1])box(.22*k,.018,0,.091,.095,1.55,0x8f8876);
  if(j%6<2)box(0,.121,0,.77,.065,1.51,0xb4a18b);
  if(j%6===4)for(let n=0;n<10;n++)box(0,.104,-.59+n*.14,.44,.037,.059,0x4f514a)
 }
 at();detail=0;
 // Accent buildings are illustrative and set back from navigable lanes.
 for(const [x,z,r,label,hue] of [[7.68,57.37,-1.57,'PULSA',0x2180a1],[35.7,-32,1.57,'WARUNG',0xc13f2a],[-7.3,102.4,1.57,'MADURA',0xab3825]]){
  if(!occupied(x,z,1.4)&&segments.every(p=>distLine(x,z,...p)>p[4]+1.7))stall7(x,z,r,label,hue)
 }
 for(let a of [[13.7,-3,10],[17,5,11.8],[14,-19,9.6],[-8,22,11],[28,-48,10],[79,-59,12],[-9,98,10],[-14,112,13],[-622,332,12],[-614,330,10],[-312,-175,12],[-287,-185,10],[-267,-193,11.5],[-200,-212,10],[-178,-234,9.7],[62,-267,10]])palm7(...a);
 // Garden walls, drying lines, hanging vines, and terracotta planters.
 detail=1;
 for(let i=0;i<29;i++){
  const z=-23.68+i*.411,x=-10.34+.13*sin(i*.6);
  box(x,.04,z,.136,rn(.95,1.4),.33,0x845035);
  box(x+.07,.37,z,.106,.14,.43,0x694327);
  if(i%4===0)plant(x+.37,z,.96)
 }
 for(const [x,z] of [[-8,76],[9,85],[-9,-55],[-7.8,-38],[8.4,43.1]]){
  at(x,z);for(let k of [-1,1])rod(P(0,.04,k*1.8),P(0,2.16,k*1.8),.045,.037,0x725333);
  rod(P(0,2,1.8),P(0,2,-1.8),.012,.012,dark,3);
  for(let i=0;i<5;i++){
   const c=pick([0x6b90c1,0xfed98f,0xe07a5b,0xffeddb,0x34726d]);
   box(0,1.27,i*.67-1.33,.046,.722,.513,c);box(0,1.69,i*.67-1.33,.05,.274,.66,c)
  }at()
 }
 for(let i=0;i<435;i++){
  const a=rn(0,PI*2),x=-3.97+cos(a)*rn(.75,3.4),z=-11.46+sin(a)*rn(2.9,6.8),y=rn(2.38,4.54);
  let c=pick([0x77a838,0x427a30,0x248352,0x78b83c,0x689346]);
  quad(P(x,y,z),P(x-.14,y-.15,z+.086),P(x-.05,y-.34,z+.25),P(x+.062,y-.09,z+.153),c)
 }
 for(let [x,z] of [[-5.8,-22],[-2.67,8],[2.1,44],[-1.86,85],[2.64,109],[-619,324]]){
  at(x,z);
  rod(P(0,0,0),P(0,4.14,0),.061,.041,0x454945);
  rod(P(0,4,0),P(.7,4.32,0),.032,.032,0x484d45);
  box(.67,4.22,0,.37,.1,.21,0xffecaf);box(.67,4.32,0,.46,.08,.26,0x373734);at()
 }
 detail=0;
 for(let z of [55,82,99]){
  groundPass=true;
  for(let i=0;i<10;i++){
   const x=.32+(z-55)*.017-1.06+i*.212;
   for(const s of [-1,1])quad(P(x,.033,z+.28*s),P(x+.213,.033,z+.28*s),P(x+.213,.103,z),P(x,.103,z),i%2?0xeab55c:0x464640)
  }
  groundPass=false
 }
 at();seed=prior
}
