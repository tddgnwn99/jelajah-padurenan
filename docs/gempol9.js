'use strict';
// Local metres, +Z toward the concrete alley. Street View at the pin and
// junctions is from different years. Interiors and unseen yards are illustrative.
const trunks9=[],obstacles9=[];
function barrier9(x,z,w,d,h,r=0){
 const c=cos(r),s=sin(r);
 obstacles9.push({x,z,w:w/2,d:d/2,c,s,top:level(z,x)+h})
}
function hit9(x,z,r,y){
 if(x*x+z*z>11236)return false;
 if(gateHit104(x,z,r,y))return true;
 for(let b of obstacles9){
  if(y>b.top-.12||abs(x-b.x)>b.w+b.d+r||abs(z-b.z)>b.w+b.d+r)continue;
  const u=Math.max(0,abs((x-b.x)*b.c-(z-b.z)*b.s)-b.w);
  const v=Math.max(0,abs((x-b.x)*b.s+(z-b.z)*b.c)-b.d);
  if(u*u+v*v<r*r)return true
 }
 return false
}
function gempol9(){
 const prior=seed;seed=93419;at();
 // Keep the original footprint for generation, then replace it with walkable walls.
 const old=lots.findIndex(([x,z])=>x===5.75&&z===-1.2);
 if(old>=0)lots.splice(old,1);
 for(let x of [2.05,9.45])block(x,-1.2,.17,13.4,0);
 block(5.75,5.42,7.55,.18,0);block(3.86,-7.82,3.94,.18,0);block(8.36,-7.82,2.33,.18,0);
 for(let [x,z,r] of trunks9)if(abs(x)>1.6||z< -59)barrier9(x,z,r*1.6,r*1.6,4);
 for(let b of [[5.85,-11.51,.4,.4,3.2],[9.73,-11.51,.4,.4,3.2],[2.22,54.7,.17,17.5,1.22],[2.42,72.4,.28,17,1.34],[2.5,65,.13,3.1,1.48],[2,-21.6,2.34,7.86,.72],[5.68,-27.5,4,10,1.55],[-4.6,-.6,2.93,6.2,1.5,.19],[-7.54,1,2.16,4.6,1.16,.18],[-4.23,5,2.6,3.2,1.5,.7]])barrier9(...b);
 room9();yard9();sawmill9();junction9();north9();field9();
 detail=0;surfaceKind7=0;groundPass=false;at();seed=prior
}
function room9(){
 const wood=0x81553b,stucco=0xc6d9b8;
 at(5.75,-1.2);
 for(let x of [.07,1.45])box(x,.28,-6.72,.098,2.33,.115,0xb8675d);
 box(.76,2.55,-6.72,1.5,.11,.14,0xe08f79);
 box(0,.06,-6.79,7.56,.18,.13,0x827766);
 // Vent lattice, repaired plaster and moss along the shaded west wall.
 detail=1;
 for(let z of windowBays106){
  box(-3.884,2.094,z,.043,.035,1.48,0xd0a987);
  for(let k of [-1,1])box(-3.86,2.08,z+k*.72,.1,.33,.05,0xd7aa84)
 }
 for(let i=0;i<89;i++){
  const z=rn(-6.5,6.43),h=rn(.09,.57);
  tri(P(-3.803,.1,z),P(-3.803,h,z+.08),P(-3.803,.1,z+.26),pick([0x69785d,0x7c8968,0x758774]))
 }
 for(let z of [1.14,4.44]){
  let prev=P(-3.79,3,z);
  for(let i=1;i<=9;i++){let p=P(-3.79,3-i*.31,z+rn(-.05,.05));rod(prev,p,.01,.014,0x68795b,3);prev=p}
 }
 at(5.75,-1.2);detail=0;
 box(-1.43,.28,.34,4.5,2.84,.13,stucco);box(3,.28,.34,1.45,2.84,.13,stucco);
 box(0,.28,4.18,.12,2.84,4.62,stucco);
 box(0,3.01,0,7.36,.05,13.08,0xe2dbbb);
 for(let b of [[4.32,-.86,4.5,.13,3],[8.75,-.86,1.45,.13,3],[5.75,2.98,.12,4.62,3],[2.84,-4.25,1,2.64,1.2],[4.45,-4.21,.94,1.65,.83],[8.65,-4.35,.86,2.12,1.13],[4.02,3.86,2.38,1.13,1.5]])barrier9(...b);
 detail=1;
 for(let x=-3.6;x<=3.6;x+=.6)box(x,.281,0,.012,.008,13.21,0x9b8e77);
 for(let z=-6.6;z<6.6;z+=.6)box(0,.281,z,7.31,.008,.012,0x9b8e77);
 for(let z of [-4.54,0,4.53]){
  box(-3.59,1.02,z,.051,1.48,1.55,wood);box(-3.55,1.11,z,.055,1.3,1.42,0x96b7af);
  for(let i of [-1,0,1])box(-3.49,1,z+i*.7,.065,1.5,.05,wood);
  for(let i of [-1,1])box(-3.46,.88,z+i*.76,.15,1.91,.33,0xe1c297)
 }
 for(let z of [-3.35,2.92]){
  rod(P(0,3.05,z),P(0,2.76,z),.018,.017,dark);
  rod(P(0,2.74,z),P(0,2.68,z),.22,.27,0xffecaf,10)
 }
 // Stream non-structural fittings. Keep solids and their support surfaces resident.
 near102(5,-1,()=>{
 at(5.75,-1.2);
 // Calendar, clock and framed landscape on the reception wall.
 box(-1.22,1.35,.24,1.81,1.13,.067,wood);
 box(-1.22,1.44,.19,1.63,.94,.052,0x9bcaca);
 box(-1.22,1.44,.15,1.63,.34,.03,0x93a580);
 tri(P(-2.01,1.77,.13),P(-1.42,2.21,.13),P(-.91,1.77,.13),0x558579);
 tri(P(-1.25,1.77,.12),P(-.84,2.01,.12),P(-.42,1.77,.12),0x437258);
 rod(P(-.72,2.18,.163),P(-.72,2.18,.13),.102,.102,0xffd285,10);
 box(.27,1.41,.22,.547,.74,.068,cream);box(.27,1.98,.18,.546,.17,.045,0xbb4b39);
 for(let i=0;i<5;i++)for(let j=0;j<7;j++)box(.069+.065*j,1.49+.093*i,.17,.034,.032,.018,j===0?0xd45334:0x444b44);
 rod(P(2.91,2.18,.22),P(2.91,2.18,.17),.279,.279,wood,16);
 rod(P(2.91,2.18,.169),P(2.91,2.18,.154),.235,.235,cream,16);
 rod(P(2.91,2.18,.13),P(2.77,2.25,.13),.016,.014,dark,4);
 rod(P(2.91,2.18,.13),P(2.94,2.37,.13),.012,.01,dark,4);
 box(.82,.29,.25,.096,2.54,.14,wood);
  box(2.24,.29,.25,.096,2.54,.14,wood);
  box(1.52,2.73,.23,1.5,.28,.12,wood);
  box(1.52,.29,-3.92,1.14,.018,1.89,0xad4f38);
 for(let i of [-1,1]){
  box(1.52+i*.47,.312,-3.92,.042,.014,1.74,0xf6ce78);
  box(1.52,.313,-3.92+i*.83,.95,.014,.042,0xf6ce78)
 }
 });
 // Front room and AC repair bench.
 box(-2.96,.31,-3,1,.38,2.68,0x47615b);box(-3.32,.68,-3,.26,.46,2.67,0x487467);
 for(let j=-1;j<=1;j++)box(-2.83,.68,-3+j*.84,.74,.13,.81,0x718f83);
 for(let j of [-1,1])box(-2.93,.56,-3+j*1.32,1,.36,.16,0x425957);
 box(-1.3,.68,-3,.94,.092,1.65,wood);box(-1.28,.776,-2.9,.46,.048,.59,cream);
 for(let i of [-1,1])for(let j of [-1,1])box(-1.3+i*.37,.28,-3+j*.67,.08,.4,.08,wood);
 box(2.95,.29,-3.13,.88,.78,2.22,0x825837);
 for(let i=0;i<3;i++)box(2.49,.37+i*.21,-3.15,.023,.165,2,0xaf7445);
 box(2.96,2.35,-3.08,.53,.46,1.68,cream);box(2.68,2.42,-3.08,.031,.09,1.46,dark);
 box(-1.7,.33,5.06,2.47,.81,1.15,wood);box(-1.72,1.16,5.03,2.57,.075,1.29,0xd8b781);
 box(-1.96,1.24,5,.97,.81,.48,0xecead5);
 rod(P(-2.03,1.62,4.76),P(-2.03,1.62,4.72),.32,.32,dark,12);
 for(let i=-4;i<=4;i++)box(-2.03+i*.065,1.32,4.68,.019,.6,.021,cream);
 for(let j=0;j<3;j++)rod(P(-1.27+j*.22,1.24,4.91),P(-1.27+j*.22,1.56,4.91),.082,.082,[0xc94437,0x286497,0x359175][j]);
 for(let i of [-1,1]){box(.54+i*.098,.302,-8.15,.137,.035,.31,0x363944);box(.54+i*.098,.331,-8.19,.139,.045,.08,0x496782)}
 at();detail=0
}
function boards9(x,z,r,n,w){
 at(x,z,r);detail=1;
 for(let j=0;j<n;j++)for(let k=-2;k<=2;k++)
  box(k*.202,.06+j*.084,rn(-.18,.18),.194,.074,w+rn(-.3,.2),pick([0xab7148,0xdaac77,0xb98d66,0xc48c58]));
 barrier9(x,z,1,w,n*.084,r);at();detail=0
}
function yard9(){
 // Darker clay under the canopy. Leave sight lines to the two blue columns clear.
 groundPass=true;detail=1;
 for(let j=0;j<90;j++){
  const x=rn(-10,13),z=rn(-34,37);
  if(occupied(x,z,.1)||x>4.9&&z> -13&&z< -7)continue;
  spot(x,z,rn(.28,1.6),rn(.42,2.1),pick([0x976042,0x9e6949,0xb37e5a,0x935c41]),.037+j*.000058,8)
 }
 for(let i=1;i<9;i++)for(let s of [-1,1]){
  let [x,z]=paths[0][i],[u,v]=paths[0][i+1];
  if(z>40)continue;
  line([x+s*.59,z],[u+s*.59,v],.084,.047,0xbb825b)
 }
 groundPass=false;at();
 // Rough fence around the sorting yard, split bamboo and ties.
 for(let j=0;j<24;j++)box(8+j*.29,.02,-35.32,.21,rn(.83,1.17),.066,0xa99876);
 for(let j=0;j<3;j++)box(11.28,.2+j*.35,-35.27,7.33,.066,.086,timber);
 for(let j=0;j<18;j++){
  const x=1.03+j*.091;
  rod(P(x,.38,-26+.057*j),P(x+.2,.44,-17.8+.045*j),.057,.034,pick([0xba8b5a,0x8a7042,0xb9a074]),6)
 }
 for(let z of [-24.8,-19.6])rod(P(.95,.39,z),P(2.82,.51,z),.022,.02,0x554f40);
 for(let j=0;j<8;j++){
  let x=4.1+.19*sin(j),z=-22-j*1.21;
  rod(P(x,.15,z),P(x,1.14,z),.45,.53,0xd9d6c7,9);rod(P(x,1.14,z),P(x,1.28,z),.53,.39,0xeae6db,9);
  for(let k=0;k<4;k++)blob(x+rn(-.21,.21),1.25,z+rn(-.19,.19),.17,.16,.18,pick([0x8da2a4,0xb7865d,0xddd8bd]),4)
 }
 for(let s of [-1,1])rod(P(11.83,.6,-14.96+s*.55),P(17.6,.65,-14.96+s*.55),.077,.076,0x785839,6);
 logs(-4.83,-13.5,.16,3.6,4,.156);
 boards9(-6.8,14.2,1.57,8,3.7);boards9(-5.25,15.86,1.57,5,3.35);
 boards9(4.36,19.12,1.57,5,3.5);boards9(4.5,20.66,1.57,7,3.3)
}
function sawmill9(){
 // Timber lean-tos either side of the parked pickup.
 for(let [x,z,r,w] of [[3.18,19.82,-.03,4.76],[-5.8,15.32,PI,7.2]]){
  at(x,z,r);
  for(let s of [-1,1]){
   box(-.94,.01,s*(w/2-.23),.11,2.63,.12,timber);
   rod(P(-.94,2.09,s*(w/2-.23)),P(-.08,2.82,s*(w/2-.23)),.055,.049,timber,4)
  }
  quad(P(-1.2,2.57,-w/2),P(1.5,3.09,-w/2),P(1.5,3.09,w/2),P(-1.2,2.57,w/2),0x928875);
  detail=1;
  for(let k=0;k<w;k+=.185)rod(P(-1.2,2.57,k-w/2),P(1.5,3.09,k-w/2),.027,.026,0xb7afa0,4);
  box(-1.04,2.42,0,.14,.18,w,0x724937);at()
 }
 at(3.97,19.85);box(0,.22,0,.16,2.52,3.58,0x49372b);
 for(let k of [-1,1])box(-.09,0,k*1.88,.32,2.88,.24,0xdaaf95);
 at();detail=0;
 for(let s of [-1,1])for(let i=0;i<18;i++){
  let z=8+i*.41;
  box(2.47,.13,z,.13,.085,.339,s<0?0xaa714b:0xdfab87)
 }
}
function laundry9(x,z,r){
 at(x,z,r);detail=1;
 for(let s of [-1,1])rod(P(s*2,.01,0),P(s*2,1.99,.07),.04,.032,0x836140);
 for(let j=0;j<9;j++){
  const X=-1.76+j*.44,h=1.87-.16*cos(X*.78),col=pick([0xd45747,0x405574,0xe4c872,0xe9dfd3,0x518187]);
  rod(P(X-.23,h,.06),P(X+.23,h,.06),.012,.012,timber,3);
  surfaceKind7=14;box(X,h-.66,.065,.33,.65,.043,col);box(X,h-.24,.072,.44,.21,.048,col);
  surfaceKind7=0;box(X+.1,h-.04,.059,.042,.099,.081,cream)
 }
 at();detail=0
}
function junction9(){
 // Bare block end wall and low veranda opposite the timber shed.
 box(-10.33,0,33.21,9.55,3.42,.17,0xcac4b7);
 tri(P(-15.1,3.4,33.29),P(-5.55,3.4,33.29),P(-10.33,5.08,33.29),0xe2dace);
 for(let j=0;j<14;j++)box(-10.33,j*.24,33.31,9.54,.018,.018,0xa69d8f);
 for(let k of [-1,1])rod(P(-10.33,5.09,33.26),P(-10.33+k*4.98,3.37,33.26),.082,.082,0x8c8474,4);
 barrier9(-10.33,33.21,9.55,.17,3.42);
 at(4.09,35.98);box(0,.49,0,3.31,.13,2.15,0x755338);
 for(let i=0;i<14;i++)box(-1.56+i*.236,.62,0,.215,.08,2.13,0xb98855);
 for(let k of [-1,1])rod(P(1.55*k,0,1.11),P(k*1.38,2.39,1.11),.074,.056,timber,5);
 for(let i=0;i<8;i++){
  const x=-2+i*.5;
  quad(P(x,2.71,-.05),P(x+.52,2.71,-.05),P(x+.52,2.24,1.6),P(x,2.24,1.6),i%2?0x8e8e82:0xaaa799)
 }
 at();
 for(let i=0;i<3;i++){
  surfaceKind7=15;let a=P(-15,4.21+i*.15,35.8);
  for(let j=1;j<=12;j++){let b=P(-15+2.5*j,4.21+i*.15-.62*sin(j*PI/12),35.8+.11*j);rod(a,b,.019,.019,0x424039,3);a=b}
 }
 surfaceKind7=0;laundry9(12,42.18,-.14);
 for(let j=0;j<8;j++)blob(-4.9-j, .56,41.22+sin(j)*.2,.89,.71,.84,0x609343,6);
 for(let s of [-1,1])box(-7.2,.08,45.9+s*1.32,1.92,.26,.73,0xbfbbaa);
 for(let x of [5.72,9.34,12.97]){
  box(x,0,42,.23,1.13,.23,0xb79a77);
  for(let j=0;j<6;j++)box(x+j*.53,.09,42,.43,.54,.13,0xaab8a0)
 }
 for(let z of [62.96,66.78,80.41]){box(2.26,0,z,.29,1.73,.31,0x8d8879);box(2.26,1.72,z,.36,.079,.37,0xc7bba4)}
 for(let j=0;j<11;j++)box(2.38,.085,63.1+j*.347,.065,1.37,.038,0x343c40);
 for(let h of [.14,1.39])box(2.38,h,64.86,.056,.075,3.75,0x373a37);
 for(let s of [-1,1])for(let i=0;i<7;i++){
  let x=-6+s*rn(.36,1.48);rod(P(x,.16+i*.083,54),P(x+.4,.21+i*.082,57.6),.057,.046,0x876544,5)
 }
 for(let j=0;j<8;j++)box(2.13,.12,83.05+j*.69,.25,1.12,.22,0x9e927a);
 box(2.13,1.17,85.48,.32,.15,5.17,0xc2ac89);
 for(let i=0;i<11;i++)plant(-2.21-.14*i,88-i*1.5,rn(.92,1.84))
}
function north9(){
 // Bamboo awning at the fork. The left terrace is set back from the dirt track.
 at(2.71,-51.38,-PI/2);
 for(let s of [-1,1])box(s*2.42,.025,.73,.11,2.48,.12,0x816049);
 quad(P(-2.72,2.98,-.32),P(2.72,2.98,-.32),P(2.72,2.52,1.17),P(-2.72,2.52,1.17),0x91846c);
 box(0,0,.88,5.04,.83,.15,0xa59280);
 detail=1;
 for(let i=0;i<36;i++)box(0,1.14+i*.038,.79,4.77,.034,.047,tone(0xad9175,rn(.81,1.14)));
 for(let i=-2;i<=2;i++)box(i,1.14,.824,.032,1.34,.035,0x65493b);
 at();detail=0;barrier9(1.83,-51.38,.21,5,.94);
 laundry9(-7.3,-57.48,.13);
 boards9(-9.3,-56.39,.02,4,1.47);
 for(let i=0;i<8;i++)box(-7.63+i*.79,.05,-59.82,.135,.81,.17,0x9d927c);
 box(-4.83,.81,-59.82,5.77,.12,.22,0xc6b89f);
 for(let i=0;i<13;i++)plant(8+rn(-1,1),-61-i*1.37,rn(.76,1.52));
 for(let i=0;i<4;i++)banana(-4.75-i*.53,-70-i*2.1,3.4+i*.3);
 for(let z of [-31,-17,13,58,74])for(let x of [-6,5]){
  if(occupied(x,z,.9))continue;
  detail=2;
  for(let i=0;i<44;i++){
   const X=x+rn(-2.5,2.5),Z=z+rn(-2.5,2.5);
   tri(P(X,.042,Z),P(X+.07,.046,Z+.09),P(X+.15,.047,Z+.07),pick([0xbd9949,0x936f41,0x727a3e]))
  }
  detail=0
 }
}
function field9(){
 // The field abuts a dense line of trees on its west side.
 for(let j=0;j<12;j++){
  let z=-59+j*5.22;
  if(!occupied(39,z,1.3))tree(39,z,rn(6,9),rn(2.7,3.6));
  box(41.58,0,z,.074,2.43,.075,0x626865)
 }
 for(let h of [.32,1.46,2.36])box(41.58,h,-30.3,.027,.025,57.5,0x555750);
 for(let j=0;j<4;j++)banana(83,-59+2*j,4.72);
 at(36.1,-26.4);box(0,.05,0,3.32,.12,2.74,0xbeb79c);
 for(let k of [-1,1])box(1.51*k,0,0,.21,2.53,2.73,0xa29880);
 box(0,0,-1.31,3.01,2.48,.18,0xa8cbbb);
 roof(4.16,3.54,2.51,.77,0xb36242,false);
 for(let j=0;j<3;j++){
  box(0,.55+j*.54,-.92,2.94,.08,.62,timber);
  for(let k=0;k<12;k++)box(-1.28+k*.23,.63+j*.54,-.89,.175,.35,.24,pick([0xf5c243,0xd8543e,0x35808a,0x698265,0xece6dd]))
 }
 detail=1;
 for(let j=0;j<3;j++)for(let k=0;k<12;k++){
  const x=-1.28+k*.23,y=.63+j*.54;
  box(x,y+.1,-.757,.18,.081,.03,0xf5e5c7);
  box(x,y+.32,-.755,.18,.037,.018,0x713a26)
 }
 box(-.96,.16,1.04,1.19,.74,.61,0x96805b);box(-.96,.91,1.04,1.24,.056,.68,0xe1be80);
 for(let k=0;k<3;k++){
  let x=-1.32+.356*k;
  rod(P(x,.97,1.01),P(x,1.39,1.01),.132,.146,0xc69453,8);
  rod(P(x,1.39,1.01),P(x,1.44,1.01),.16,.16,0xd4462a,8);
  box(x,1.12,1.16,.134,.086,.022,cream)
 }
 for(let k=0;k<5;k++)for(let j=0;j<3;j++){
  let x=.83+.13*k;
  box(x,1.52+j*.19,1.26,.122,.175,.044,k%2?0xa2352c:0xe9b127);
  box(x,1.55+j*.19,1.29,.078,.067,.01,cream)
 }
 barrier9(35.14,-25.36,1.2,.61,1.45);
 detail=0;
 box(0,2.1,1.42,3.2,.42,.06,0xa33827);panelText('WARUNG',0,2.3,1.46,.061,cream);
 barrier9(36.1,-27.4,3,.61,2.6);
 for(let k of [-1,1])barrier9(36.1+k*1.51,-26.4,.21,2.73,2.6);
 at()
}
