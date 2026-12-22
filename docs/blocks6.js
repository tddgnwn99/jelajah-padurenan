'use strict';
function cafe6(){
 let base=seed;
 for(let t of [195,221]){
 at(...lake5(t,25));
 block(ox,oz,23.7,13,Math.atan2(si,co));
 const pale=t===221;
 box(0,-2.22,0,23.9,6.79,13.86,pale?0xeee7ce:0x534f43);
 box(0,4.51,0,24.5,.32,14.5,pale?0xc7b996:0x2c352e);
 for(let x=-10;x<=10;x+=4){
 box(x,.12,6.99,3.81,3.65,.09,0x293f40);
 for(let j of [-1.83,0,1.83])box(x+j,.12,7.06,.09,3.66,.081,0x272f30);
 box(x,.13,7.11,3.78,.38,.1,0x594d37)
 }
 box(0,-2.86,9.72,23.4,3.06,5.71,0xa87955);
 for(let i=0;i<20;i++)box(0,.207,7.23+.267*i,23.39,.014,.021,0x765238);
 if(pale){
 tri(P(-9,4.66,7.17),P(9,4.66,7.17),P(0,7.44,7.17),0xd6cdb6);
 for(let k of [-1,1])quad(P(k*9.3,4.65,7.23),P(k*9.3,4.65,-7.2),P(0,7.51,-7.2),P(0,7.51,7.23),0x6d726b);
 rod(P(0,5.48,7.18),P(0,5.48,7.39),1.06,1.06,0x234984,18);
 panelText('LITTLE',0,5.67,7.408,.06,0xffffff);panelText('TALK',0,5.25,7.41,.065,0xffffff)
 }else{
 box(0,3.6,9.95,24,.18,5.68,0x302b25);
 for(let i=-11;i<12;i+=2.75){box(i,.2,12.34,.137,3.46,.136,0x282522);box(i,3.33,11.35,.24,.25,.24,0xffecaf)}
 for(let i=0;i<24;i++)box(-11.5+i,3.41,9.93,.111,.218,5.44,0x655038)
 }
 for(let j of [-9,-3,3,9]){
 if(pale){rod(P(j,.22,10.64),P(j,3,10.64),.045,.045,timber);
 rod(P(j,2.58,10.64),P(j,3.25,10.64),2.29,.071,0x394e71,10)}
 box(j,1.01,10.64,1.39,.08,.88,timber);
 for(let k of [-1,1]){
 box(j+k,.219,10.64,.49,.466,.51,0x59432d);
 box(j+1.2*k,.67,10.64,.085,.47,.51,0x5a4836);
 box(j+.41*k,.2,10.64,.067,.82,.067,dark)
 }}
 at()
 }
 for(let t=172;t<265;t+=9){
 at(...lake5(t,14.74));rod(P(0,0,0),P(0,2.28,0),.059,.029,0x303733);
 rod(P(0,2.24,0),P(0,2.62,0),.12,.229,0xffecaf,4);
 rod(P(0,2.63,0),P(0,2.85,0),.32,.03,dark,4);at()
 }
 for(let t=183;t<198;t+=.23){
 at(...lake5(t,13.88));box(0,.1,0,.165,.71,.081,pick([0x8eb189,0xffcc54,0xf6edd5,0x7fcbd2]));at()
 }
 seed=base
}
function streetDetails6(){
 at();seed=61297;
 for(let j=0;j<5;j++)banana(3.27+j*.54,104.53+j*1.51,3.6+.3*(j%3));
 for(let j=0;j<25;j++)plant(2.83+rn(.1,1.3),rn(102,109.14),rn(.74,1.7));
 for(let j=0;j<9;j++)tree(rn(-3.5,11.6),rn(123,131),rn(6,11),rn(2.8,4.5));
 for(let t=150;t<=232;t+=6){
 let [x,z]=bend(t,5.8);
 if(!occupied(x,z,1))tree(x,z,rn(6.8,10.4),rn(2.3,3.6))
 }
 // A shaded log yard across the lane. Planks on the saung and low planting by the eaves.
 for(let t=0;t<7;t++){
 let x=-4.4-rn(.1,1.7),z=-10.91+t*.63;
 rod(P(x,.21,z),P(x+1.63,.21,z+.44),.146,.151,0x735339,8)
 }
 for(let j=0;j<33;j++)plant(-2.97+rn(-1.33,.17),rn(-12,-3),rn(.36,1.16));
 for(let t=0;t<7;t++)tree(22+rn(-3,6),-14+t*3.6,rn(6.1,10.7),rn(3.1,4.2));

 // Open clay tile shelter on the far side of the yard.
 at(15.41,-15.24,-.23);
 for(let i of [-1,1])for(let j of [-1,1])box(i*2.54,-.08,j*1.42,.152,2.63,.16,0x765237);
 roof(5.97,3.91,2.54,1.04,0xa65e43,true,true);
 box(0,.45,.17,4.91,.14,1.66,0xa47d54);
 for(let i of [-2.26,-.26,2.26])for(let j of [-.54,.83])box(i,.01,j,.114,.46,.118,0x6a5139);
 for(let i=0;i<8;i++)box(-2.2+i*.62,.59,-.32,.56,.28,.33,pick([0x9e8059,0xb49165,0x857052]));
 at();block(15.41,-15.24,4.91,1.62,-.23);
 at(7.79,-9.95);
 for(let i of [-1,1]){
 rod(P(i*1.54,3.39,-2.21),P(i*1.55,2.34,-2.27),.011,.016,dark,4);
 for(let j of [-1,1])rod(P(i*1.94,3.12,j*1.62),P(i*1.94,3.42,j*.18),.043,.063,timber)
 }
 for(let i=0;i<24;i++)rand(); // Retain the seeded layout after removing duplicate slats.
 for(let k=0;k<6;k++)box(.11,.289,-1.71+k*.49,5.05,.009,.018,0x916d50);
 for(let i=0;i<9;i++)box(-2.26+i*.56,.29,0,.019,.01,3.93,0x835941);
 box(-1.11,2.96,-.94,.17,.14,.17,0xffecaf);
 at(5.75,-7.92);
 for(let j=0;j<6;j++)for(let s of [-1,1])box(s*(.41+.091*j),4.76-j*.114,-.137,.157+j*.188,.028,.06,0x507879);
 for(let i=0;i<11;i++)rod(P(-2.88+i*.24,2.976,-.03),P(-2.88+i*.24,2.612,-.834),.053,.051,0xba5f42,5);
 for(let x of [-3.18]){
 box(x,1.64,-.12,.239,.36,.122,0xa7a299);box(x,1.8,-.196,.17,.12,.044,0x334444);
 rod(P(x,1.96,-.14),P(x,3.09,-.14),.021,.021,dark,4)
 }
 at();
 detail=2;
 for(let i=0;i<475;i++){
 let x=rn(-3,13),z=rn(-21,-6),a=rn(0,6.28),l=rn(.032,.127);
 if(x>1.78&&z> -8.1||x>4.58&&z> -12.89)continue;
 let t=P(x,.049,z),u=P(x+l*cos(a),.061,z+l*sin(a)),v=P(x-l*.44*sin(a),.055,z+l*.44*cos(a));
 tri(t,u,v,pick([0xd9ac63,0xb68442,0x875731,0x887536,0xc5af6b]))
 }
 for(let i=0;i<84;i++){
 let a=rn(0,PI*2),x=-3.48+cos(a)*rn(1.3,3.98),z=-7+sin(a)*rn(1.61,4.4),h=rn(3.16,5.34);
 rod(P(x,h+.39,z),P(x,h,z),.011,.007,timber,3);
 for(let k=0;k<4;k++)blob(x+rn(-.086,.087),h+rn(-.1,.1),z+rn(-.077,.077),.061,.071,.061,pick([0xe68024,0xe43a21,0xce3922,0xa8a323]),4)
 }
 detail=1;
 // Low irregular leaf sprays and roadside groundcover.
 for(let [x,z,h,r] of [[-3.6,-6.7,4.2,3.7],[11.64,-12,5.6,3.8],[-4.5,-16,4.9,3],[7.3,-21,5.25,3.4],[-3.26,109,4.56,2.45],[-624,311,5.32,4],[-4.1,21,4.46,2.5],[-11,122,4.7,3.48]]){
 for(let i=0;i<22;i++){
 let a=rn(0,6.28),u=x+cos(a)*rn(.44,r),v=z+sin(a)*rn(.64,r),y=h+rn(-.43,1.76);
 rod(P(x,h+.24,z),P(u,y,v),.057,.017,0x5e4830,4);
 for(let j=0;j<26;j++){
 let b=rn(0,6.28),D=rn(.11,1.02),X=u+D*cos(b),Z=v+D*sin(b),Y=y+rn(-.5,.5);
 let A=P(X,Y,Z),B=P(X+.29*cos(b),Y-.16,Z+.29*sin(b)),C=P(X+.11*cos(b)-.12*sin(b),Y-.033,Z+.11*sin(b)+.12*cos(b)),E=P(X+.11*cos(b)+.12*sin(b),Y-.048,Z+.11*sin(b)-.12*cos(b));
 quad(A,C,B,E,pick([0x58732d,0x8da947,0x609039,0x426e2e,0x427137]))
 }}}
 for(let [x,z] of [[3.1,-8.52],[3.53,-8.66],[4,-8.56],[-4.3,13],[10.71,-11.4],[-2.5,-12],[-6,113.6],[-2.25,114.93],[-616,326],[-620,325]]){
 at(x,z);rod(P(0,.023,0),P(0,.36,0),.13,.211,0xae694c,8);rod(P(0,.32,0),P(0,.38,0),.23,.23,0xca805c,8);plant(0,0,.92);at()
 }
 at(-3.33,105,.04);
 for(let k=0;k<6;k++)for(let j=0;j<22;j++)box(3.116,k*.121+.014,-3.89+j*.348+(k%2)*.174,.02,.107,.334,pick([0x77736e,0x979084,0xa8a29b,0x858079]));
 box(2.89,3.07,-3.01,.371,.098,.241,0xffecaf);at();
 for(let [fn,d,k] of [[bend,3,-7.1],[bend,11,-7.3],[village,34,-6.52],[village,275,7.81]]){
 at(...fn(d,k));for(let i=0;i<12;i++)for(let j=0;j<4;j++){
 box(-2.24+i*.153,2.65-j*.201,4.69,.143,.193,.047,pick([0xf3bf28,0xb62823,0x318357,0x3489b4,0xffe4a6]));box(-2.24+i*.153,2.71-j*.201,4.721,.111,.056,.013,0xf3e6c5)
 }
 box(1.5,.16,4.59,1.24,.811,.484,0x96aaa6);for(let j=0;j<3;j++)box(1.494,.33+j*.22,4.843,1.2,.032,.027,cream);
 for(let j=0;j<4;j++)rod(P(-1.68+j*.366,.05,4.93),P(-1.68+j*.366,.591,4.93),.162,.14,j<2?0x63a5ca:0x76ac54,8);
 at()
 }
 // Curb joints, worn concrete, roadside repairs and stonework.
 groundPass=true;
 for(let [fn,n,w] of [[home,126,.93],[bend,301,.65],[village,422,1.05],[under5,208,4.71],[lake5,326,3.72],[new5,69,1.87],[highway,146,3.9]]){
 for(let i=3;i<n;i+=rn(3,9)){
 let k=rn(-w*.8,w*.8),p=fn(i,k);for(let j=0;j<7;j++){
 let q=fn(i+j*.126,k+rn(-.17,.17));line(p,q,.009,.044,0x726255);p=q
 }
 if(i%7<2.1&&w>1){let [x,z]=fn(i+1,k);spot(x,z,.62,.36,fn===highway?0x4f5256:0x928e82,.04,10)}
 }}
 groundPass=false;
 detail=0;
 for(let s of [-1,1]){
 for(let i=0;i<16;i++){
 let p=j=>P(-24+s*4.45,5.1+.63*sin(j*PI/16),-246.46+j*.89),a=p(i),b=p(i+1);
 quad(a,b,[b[0],b[1]-.84,b[2]],[a[0],a[1]-.84,a[2]],0xd4d2c4);
 rod(a,b,.079,.078,0xf0eee5,4)
 }
 }
 for(let t=102;t<139;t+=3.14){
 at(...under5(t,7.25));
 box(0,.02,0,3.29,3.88,.27,0x898577);
 detail=1;for(let k=0;k<9;k++)for(let j=0;j<7;j++)blob(-1.43+j*.433+(k%2)*.127,.27+k*.44,.133,.296,.29,.098,pick([0x777468,0x6c6352,0x968977]),5);
 detail=0;box(-1.58,.05,.2,.19,3.89,.213,0xb4ad9b);box(0,3.8,.22,3.24,.23,.193,0xbfb69e);at()
 }
 for(let i=0;i<9;i++){
 let x=-624.88-i*.126,h=5.94+i*.137;
 for(let j=0;j<8;j++)rod(P(x,h-.64*sin(j*PI/8),294+j*5.9),P(x,h-.64*sin((j+1)*PI/8),299.9+j*5.9),.018,.018,0x313235,4)
 }
 for(let s of [-1,1])for(let t of [-56,-2]){
 let m=(x,y,z)=>P(63+x,y,t+(t===-56?-z:z));
 rod(m(3*s,2.425,0),m(3*s,.1,1.42),.026,.026,cream);
 for(let j=0;j<=16;j++)rod(m(j*.187*s,2.372,0),m(j*.187*s,.047,1.42),.008,.008,cream,3)
 }
 at(...lane5(88,-7.3));rod(P(0,2.94,0),P(0,4.7,0),.64,.64,0x2560ab,12);rod(P(0,4.7,0),P(0,4.91,0),.64,.42,0x1e5196,12);at();
 for(let x of [-618,-613.7,-609.6])for(let z of [313.95,327.14]){
 at(x,z,z>320?-.46:2.51);
 bike6(pick([0x3b4247,0x6d7378,0xce4539,0xdcdad6]),z>320,false,false);at()
 }
 at(-621,312.1,.06);box(0,0,0,3.67,2.58,3.86,0xe2dacc);
 box(-1.86,1,0,.08,1.36,2.84,0x465962);roof(4.7,4.82,2.62,1.12,0x854637,true);at();
 for(let i=0;i<8;i++){at(...lake5(293+i*2.04,-3.6));box(0,.12,0,1.27,.56,.43,0xdc6a32);box(0,.042,0,1.37,.18,.69,0xac5033);for(let j of [-1,1])box(j*.351,.352,0,.138,.231,.452,0xffebca);at()}
}
