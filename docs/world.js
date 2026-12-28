'use strict';
// Local ground coordinates in metres. The lane points about 15° east of north.
let mirror=1,ox=0,oz=0,co=1,si=0;
function at(x=0,z=0,r=0){ox=x;oz=z;co=cos(r);si=sin(r);platform=arguments.length?level(z,x)+(crowd&&abs(x-pos.x)<.01&&abs(z-pos.z)<.01&&pos.deck?deckHeight(z):0):null}
function P(x,y,z){x*=mirror;let Z=oz+z*co-x*si,X=ox+x*co+z*si;return [X,y+(platform??level(Z,X)),Z]}
function box(x,y,z,w,h,d,c){
 let a=x-w*.5,b=x+w*.5,k=z-d*.5,l=z+d*.5,u=y+h,A=P(a,y,k),B=P(b,y,k),C=P(b,y,l),D=P(a,y,l),E=P(a,u,k),F=P(b,u,k),G=P(b,u,l),I=P(a,u,l);
 if(reborn1012&&platform!==null&&!crowd&&y<=0&&u>.05&&w*d>.02){
  for(const p of [A,B,C,D])p[1]=Math.min(p[1],height1012(p[0],p[2])-.04)
 }
 quad(A,B,F,E,c,.87-.08*si-.08*co);quad(B,C,G,F,c,.87-.13*co-.08*si);quad(C,D,I,G,c,.87+.08*co+.08*si);quad(D,A,E,I,c,.87+.13*co+.08*si);quad(E,F,G,I,c,1.07);if(y>.18)quad(A,B,C,D,c,.55)
}
function rod(a,b,r,t,c,n=6){
 if(!crowd&&n>3&&r<.05)n=3;
 let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz)||1;dx/=l;dy/=l;dz/=l;let h=Math.hypot(dx,dz),u=h?[dz/h,0,-dx/h]:[1,0,0],v=[dy*u[2],dz*u[0]-dx*u[2],-dy*u[0]],A,B;
 for(let i=0;i<=n;i++){
 let angle=i*2*PI/n,cs=cos(angle),sn=sin(angle),dir=u.map((f,k)=>cs*f+sn*v[k]),D=a.map((f,k)=>f+r*dir[k]),E=b.map((f,k)=>f+t*dir[k]);
 if(i){quad(A,B,E,D,c,.83+.23*(dir[1]-.53*dir[0]+.32*dir[2]));if(crowd||Math.max(r,t)>=.085){tri(a,A,D,c,.83);tri(b,B,E,c,1.06)}}A=D;B=E
 }
}
function blob(x,y,z,w,h,d,c,n=7){
 let top=P(x,y+h,z),bot=P(x,y-h,z),a=[],b=[];
 for(let i=0;i<n;i++){let t=i*PI*2/n,r=rn(.72,1.07);a.push(P(x+w*cos(t)*r,y+h*rn(.16,.61),z+d*sin(t)*r));b.push(P(x+w*cos(t+.38)*r,y-h*rn(.2,.65),z+d*sin(t+.38)*r))}
 for(let i=0;i<n;i++){let j=(i+1)%n,s=cos(i*PI*2/n)*co+sin(i*PI*2/n)*si;tri(top,a[i],a[j],c,rn(1,1.21)-s*.09);tri(a[i],a[j],b[i],c,rn(.84,1.08)-s*.13);tri(b[i],b[j],a[j],c,rn(.68,.98)-s*.12);tri(bot,b[j],b[i],c,rn(.6,.78))}
}
function spot(x,z,w,d,c,y=.012,n=10){let a=P(x,y,z),b;for(let i=0;i<=n;i++){let t=i*2*PI/n,f=rn(.8,1.16),q=P(x+w*cos(t)*f,y,z+d*sin(t)*f);if(i)tri(a,b,q,c);b=q}}
const paths=[
 [[1.6,111],[.36,92],[.43,63],[.1,39],[.22,22],[-.66,11],[0,0],[-1.46,-21],[-1.95,-32],[.08,-39],[-1.45,-51],[-1.04,-56],[2.36,-60]],
 [[-57,36],[-37,37],[.1,39],[25,38.6],[48,39.2],[55,41],[61,48],[65,62],[66,77],[64,93],[62,120]],
 [[-108,122],[-100,121.8],[-91,123],[-80,122],[-68,119],[-61,119],[-54,120],[-48,120.8],[-42,119.9],[-27,119],[-17,116],[-10,114],[1.6,111],[17,113],[33.9,115.3],[62,120],[81.4,125],[112,128],[131,129]],
 [[2.36,-60],[18,-68],[22,-77],[23,-95]],[[2.36,-60],[2.1,-75],[6.5,-88],[12,-92],[23,-95],[32,-107],[46,-120]],
 [[33.9,115.3],[40,85],[36,64]],[[40,-128],[46,-120],[57,-102],[69,-83],[82.9,-63.5],[100,-42],[115.6,-25],[126,-9],[143,9],[144,28],[143.2,58],[141,86],[139,98],[138.1,110.9],[136,128],[131,129],[130.4,191.4],[136.5,220.9],[137.7,236],[141,297]]
];
let segments=[];
function line(a,b,w,y,c){let dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz),u=w*dz/l,v=-w*dx/l;
 quad(P(a[0]-u,y,a[1]-v),P(a[0]+u,y,a[1]+v),P(b[0]+u,y,b[1]+v),P(b[0]-u,y,b[1]-v),c)}
function ground(){groundPass=true;
 if(reborn1012)base1012();else for(let x=-960;x<640;x+=40)for(let z=-640;z<760;z+=40)quad(P(x,0,z),P(x+40,0,z),P(x+40,0,z+40),P(x,0,z+40),0x929c58);
 for(let i=0;i<540;i++)spot(rn(-76,110),rn(-97,126),rn(2,10),rn(1,12),pick([0x8f9952,0x9ca459,0x919754,0xa6a05c]),.003+i*.00001,7);
 for(let [x,z,w,d] of [[0,7,20,44],[0,29,13,15],[-3,-14,14,22],[4,40,12,8],[-6,0,13,11],[12,-26,16,11]])spot(x,z,w,d,0xab7353,.013,18);
 for(let i=0;i<430;i++){let x=rn(-16,16),z=rn(-38,46);spot(x,z,rn(.22,2.8),rn(.2,1.1),pick([0xb99a6d,0xa88a61,0xbca074,0xb89668,0xa39458]),.014+i*.00001,6)}
 paths.forEach((p,j)=>p.slice(1).forEach((b,i)=>{
 let a=p[i],w=j===2&&a[0]<0?.81:j===7&&i<15?.84:j>=7?widths[j-7]:j===2?.99:j===6?1.42:j===1?1.16:j===0&&i<3?1.04:1.29;
 let dirt=(j===0&&i>=3)||(j===1&&i>1)||j===3||j===4;
 let col=j>=26?(j===27||j===29?0x757575:0xc2b7a3):j===17||j===18||j===19?0xb9ad99:j===15||j===16||j>=21?0x84817c:j===10||j===14||j===20?0x616368:j===2&&a[0]<0||j===7?0xc1ab93:j>=8?0xb5a695:dirt?0xb67e57:0xcfb799;
 segments.push([...a,...b,w,j===18]);if(j===18)return;line(a,b,w+(w<1.6?.28:.62),.021,0x9b8267);line(a,b,w,.03,col);spot(...[a[0],a[1],w,w,col,.03]);let len=Math.hypot(b[0]-a[0],b[1]-a[1]);
 if(j===10||j===14||j===20)boulevard(a,b,w);else if(dirt){detail=1;for(let l=0;l<len*5;l++){let f=rand();spot(mix(a[0],b[0],f)+rn(-w,w),mix(a[1],b[1],f)+rn(-w,w),rn(.04,.45),rn(.09,.63),pick([0xae845f,0xb88d69,0xb38866,0xb6936f]),.031+l*.00001,5)}detail=0}
 else if(j===6||j===2||j===26||j<2||j>10&&j<14||j===17||j===19)for(let l=0;l<len;l+=3){let f=l/len,g=Math.min((l+.025)/len,1);line([mix(a[0],b[0],f),mix(a[1],b[1],f)],[mix(a[0],b[0],g),mix(a[1],b[1],g)],w,.033,0x908e83)}
 }));
 detail=2;for(let i=0;i<3400;i++){let x=rn(-4.2,4.2),z=rn(-40,42),w=rn(.012,.085);tri(P(x,.042,z),P(x+w,.044,z+w*.5),P(x+w*.65,.045,z-w*.49),pick([0xe3c58f,0x927754,0xaa865f,0x866d4a,0xd0b08b,0x907638]))}detail=0;groundPass=false;
}
const timber=0x98623b,cream=0xffe6b9,dark=0x423a33,glass=0x374747;
function roof(w,d,y,rise,col,fine=false,open=false){
 let a=w/2,b=d/2;
 for(let s of [-1,1]){
 let c=tone(col,s===1?1:.86);surfaceKind7=Math.abs(co)>.7?7:10;
 quad(P(-a,y,s*b),P(a,y,s*b),P(a,y+rise,0),P(-a,y+rise,0),c);
 surfaceKind7=0;quad(P(-a,y-.12,s*b),P(a,y-.12,s*b),P(a,y+rise-.12,0),P(-a,y+rise-.12,0),0x664333);
 box(0,y-.19,s*b,w,.21,.129,0x89563b);
 if(fine){
 detail=1;
 for(let i=0;i<14;i++){let v=i/14;quad(P(-a,y+v*rise+.015,s*b*(1-v)),P(a,y+v*rise+.015,s*b*(1-v)),P(a,y+v*rise+.03,s*b*(.987-v)),P(-a,y+v*rise+.03,s*b*(.987-v)),c,.71)}
 detail=2;
 for(let x=-a+.06;x<a;x+=.24){let k=rn(.89,1.16);for(let q of [-1,1])quad(P(x,y+.085,s*b),P(x,y+rise+.085,0),P(x+q*.09,y+rise,0),P(x+q*.09,y,s*b),c,k+q*.14)}
 detail=0
 }
 }
 box(0,y+rise-.02,0,w+.12,.18,.21,tone(col,1.08));
 for(let s of [-1,1]){if(!open)tri(P(s*(a-.47),y,-b),P(s*(a-.47),y,b),P(s*(a-.47),y+rise,0),0xaf8660);
 for(let t of [-1,1])rod(P(s*a,y,b*t),P(s*a,y+rise,0),.095,.095,timber,4)}
}
function win(x,z,col,fine,w=1.34){
 box(x,1.02,z,w,.04+1.45,.09,col);box(x,1.1,z+.055,w-.14,1.28,.07,glass);
 box(x,1.13,z+.105,.067,1.25,.07,col);box(x,2.06,z+.11,w,.075,.07,col);
 if(fine){detail=1;for(let i=-5;i<=5;i++)box(x+i*w/12,2.07,z+.12,.034,.34,.04,col);
 box(x,1.015,z+.075,w+.12,.08,.18,col);for(let s of [-1,1])quad(P(x+s*w*.235-.19,1.87,z+.095),P(x+s*w*.235+.19,1.48,z+.095),P(x+s*w*.235+.19,1.86,z+.095),P(x+s*w*.235-.19,2.015,z+.095),0x546560);detail=0}
}
function house(x,z,r,w,d,c,opt=''){
 block(x,z,w,d,r);at(x,z,r);box(0,-.32,0,w,.42,d,0x8e7b68);let f=d/2,fine=Math.abs(x)<18&&Math.abs(z)<76,pin=opt==='pin',high=pin?3.18:rn(3.1,3.75),col=pick([0xc5633d,0xb95c40,0xa65032,0xa36146,0x9a624c,0xb4613e]);
 if(pin){
  surfaceKind7=11;
  // Three outside walls and a full-height entrance in the north gable.
  for(let side of [-1,1]){
   box(0,.035,side*(f-.08),w,high,.16,c);
   box(0,.04,side*f,w,.36,.043,0x819578)
  }
  box(w/2-.08,.04,0,.16,high,d,c);
  box(-w/2+.08,.04,1.8,.16,high,3.95,c);
  box(-w/2+.08,.04,-2.61,.16,high,2.33,c);
  box(-w/2+.08,2.58,-.81,.16,.64,1.3,c);
  box(0,3.08,0,w,.12,d,0xd0bf9e);box(0,.09,0,w,.19,d,0xc4b59b)
  surfaceKind7=0;
 }else{box(0,.035,0,w,high,d,c);box(0,.04,0,w+.035,.39,d+.035,tone(c,.71))}
 if(opt==='brick'){detail=1;for(let i=1;i<23;i++)box(0,.14*i,f+.01,w,.016,.04,0xc58d68);detail=0}
 roof(w+1.14,d+1.36,high+.01,Math.min(2.5,d*.32),pin?0x92523c:col,fine);
 if(pin){
 for(let z of windowBays106)sidePane106(z,f);
 for(let x of [-2.2,1.91]){box(x,.085,f+.02,.075,3,.045,0x92a883);box(x,.04,f+.04,.1,1.48,.04,0x869478)}
 for(let i=0;i<90;i++){let a=rn(-w*.5,w*.5);quad(P(a,.385,f+.025),P(a+.12,.385,f+.025),P(a+.08,rn(.39,.49),f+.025),P(a,.39,f+.025),tone(c,rn(.75,.84)))}
 box(0,.05,f+.19,w,.08,.39,0x95826a);box(-4,.08,f+.28,3,.04,.21,timber);
 porch(x,z-w/2,d)
 }else{
 box(0,.13,f,1.34,2.5,.16,dark);box(0,.15,f+.086,1.08,2.33,.07,timber);
 for(let s of [-1,1])win(s*w*.283,f,pick([cream,timber,0xeac797]),fine,w>7?1.48:1.13);
 if(opt!=='brick'){
 let accent=opt==='red'?0xa5433e:0xd5c3a6;
 box(0,.035,f+.83,w,.21,1.75,accent);
 for(let s of [-1,1]){box(s*(w/2-.33),.21,f+1.5,.18,high-.62,.18,accent);box(s*(w/2-.33),.2,f+1.5,.36,.57,.36,tone(accent,.83))}
 quad(P(-w/2,high,f),P(w/2,high,f),P(w/2,high-.4,f+1.86),P(-w/2,high-.4,f+1.86),col);
 box(0,high-.53,f+1.85,w,.15,.11,accent)}
 }
 at()
}
function shed(x,z,w,d,rot=0,saung=false){
 block(x,z,w,d,rot);at(x,z,rot);let h=saung?2.34:3.22;
 for(let s of [-1,1])for(let t of [-1,1]){box(s*(w/2-.22),.045,t*(d/2-.22),.14,h,.14,timber);rod(P(s*(w/2-.22),h-.84,t*(d/2-.22)),P(s*(w/2-.94),h,t*(d/2-.22)),.07,.07,timber,4)}
 roof(w+.65,d+.75,h,saung?.62:1.04,saung?0x8d918a:0x945038,true);
 if(saung){box(0,.44,0,w,.14,d,0xbf8950);box(0,.86,-d/2,w,.09,.12,timber);for(let i=0;i<9;i++)box(0,.572,-d/2+i*d/9,w,.019,.026,timber)}
 at()
}
function logs(x,z,rot,len,N,r){
 at(x,z,rot);for(let i=0;i<N;i++)for(let j=0;j<Math.max(1,Math.ceil(N*.53))-Math.floor(i*.4);j++){
 let X=(i-N*.5+.5)*r*2+rn(-.045,.045),Y=.08+r+j*1.78*r,Z=rn(-.29,.29),a=P(X,Y,Z-len*.5),b=P(X+rn(-.14,.14),Y,Z+len*.5),col=pick([0x70503a,0x855e44,0x634937,0x76503b,0x947358]);
 rod(a,b,r*.98,r*.94,col,7);
 for(let s of [-1,1]){let p=s===1?b:a;rod(p,[p[0]+si*.016*s,p[1],p[2]+co*.016*s],r*.88,r*.86,pick([0xd09a60,0xe2b983,0xd7a875,0xb98352]),7)}
 }at()
}
function buildings(){
 house(5.75,-1.2,-PI/2,13.4,7.55,0x9fc397,'pin');
 house(6,7.76,-PI/2,4.36,7.2,0xab6341,'brick');
 shed(6.2,14.21,7.9,8.3,-PI/2);logs(6,12.8,-PI/2,5.9,9,.18);
 house(8.7,21.85,-PI/2,7.12,9.6,0xd69e89);house(8.43,30.17,-PI/2,9.32,9.4,0x689d94,'red');
 house(-14,8.3,PI/2,9,8,0xedb453);shed(-9.2,14.7,5.8,7.2,PI/2);
 house(-9.9,28,PI/2,10,9.3,0xd1c2b1);shed(4.25,36.04,2.9,1.64,.1,true);
 logs(-4.6,-.6,.19,5.9,8,.185);logs(-7.54,1.06,.18,4.5,6,.179);logs(-4.23,5.1,.7,3,6,.21);logs(4.6,34.98,-1.57,3.36,3,.149);
 shed(13,-27,11,8,.14);shed(8,-40,8,8.5,-PI/2);
 house(7.95,-51.6,-PI/2,11.8,10.3,0xbfa18c);
 house(8.3,-72,-PI/2,11.8,7.6,0xb8a17c,'brick');
 house(-10.8,-65.3,.16,10,8.5,0xe1afa1);
 house(-14.1,-35.6,.97,11.8,8,0xe4b98f);
 house(-22.4,-39,.96,8,8,0xd5bea2);
 house(11,48.8,PI,11,9,0xa8cd84);
 let colors=[0xead8b1,0xd4b998,0xb8d6c9,0xe5c593,0xb5c486,0xe9a683,0xe4e1ce,0x76b4bd];
 for(let [x,z,w,d,r] of [
 [-22,26,8,10,.15],[-32,26,10,10,.22],[-44,25,8,9,.16],[-52,28,6,8,.11],[-53,9,10,7,1.3],[-53,-2,8,7,1.3],[-51,-13,10,8,1.25],[-47,-26,10,9,1.32],
 [25,26,8,12,-.05],[35,26,9,12,-.09],[46,27,10,12,-.12],[55,28,6,9,-.09],[25,49,8,10,3.1],[36,50,10,11,3.25],[48,50,10,11,3.22],
 [34,0,9,12,-1.5],[24,3,6,9,-1.63],[35,-87,9,8,-1.35],
 [-12,69,9,12,1.52],[-12,80,10,13,1.43],[-12,91,9,12,1.55],
 [10.14,71,10,11,-1.59],[10,84,11,11,-1.52],[26,101,8,9,-1.6],
 [26,73,8,9,1.6],[26,88,11,9,1.62],[46,78,9,9,-1.4],[46,93,9,9,-1.47]
 ])house(x,z,r,w,d,pick(colors));
 for(let s of [-1,1]){
 for(let i=0;i<5;i++)house(64+s*rn(10.5,12.5),59+i*10,s*-PI/2,8.4,8,pick(colors));
 for(let i=0;i<8;i++)house(94+s*rn(7,9),-3+i*10,s*-PI/2,8,8,pick(colors))
 }
 for(let i=0;i<14;i++)if(i>5)house(-41+i*10,124+(i-6)*2.1,PI,8.4,9,pick(colors));
 for(let i=0;i<5;i++)house(-32+i*10,-103,0,8,8,pick(colors));
}
function tree(x,z,H,R,fine=false){
 if(x*x+z*z<10000&&!platform)trunks9.push([x,z,H*.033]);
 if(fine){R*=.76;H*=1.05}let bark=pick([0x79573a,0x73533f,0x795b49,0x69513f]),leaves=pick([0x669336,0x568739,0x658635,0x458045,0x427943,0x70943b,0x557f34]),dx=rn(-.7,.7),dz=rn(-.53,.53);
 let base=P(x,.02,z),fork=P(x+dx,H*.42,z+dz);
 rod(base,fork,H*.039,H*.021,bark,fine?7:4);
 if(fine){for(let i=0;i<4;i++)rod(P(x+cos(i*1.57)*.74,0,z+sin(i*1.57)*.74),P(x,.81,z),.084,.21,bark,5)}
 for(let i=0;i<(fine?7:4);i++){
 let a=i*2.4+dx,l=i===0?0:rn(.39,.83)*R,xx=x+cos(a)*l,zz=z+sin(a)*l,y=H*(i?rn(.67,.92):.98),mid=P(mix(x,xx,.59),H*.56,z+(zz-z)*.48),end=P(xx,y,zz);
 if(fine){rod(fork,mid,.14,.087,bark,4);rod(mid,end,.094,.058,bark,4)}else rod(fork,end,.121,.049,bark,3);
 let c=tone(leaves,rn(.81,1.19));blob(xx,y,zz,R*.62,H*.176,R*.66,c,fine?8:5);
 if(fine){
 detail=1;
 for(let j=0;j<5;j++){let k=a+j*2.4,X=xx+cos(k)*R*.49,Z=zz+sin(k)*R*.49,Y=y+rn(-1,1);blob(X,Y,Z,R*.34,rn(.51,1.24),R*.34,tone(c,rn(.77,1.21)),5)}
 detail=2;
 for(let j=0;j<105;j++){
 let k=rn(0,6.28),X=xx+cos(k)*R*rn(.46,.84),Z=zz+sin(k)*R*rn(.46,.84),Y=y+rn(-1.79,1.33),color=tone(c,rn(.78,1.55));
 let u=rn(.17,.43),v=rn(-.28,.28);
 quad(P(X-u,Y,Z-v),P(X-v*.47,Y+.12,Z+u*.46),P(X+u,Y-.17,Z+v),P(X+v*.48,Y-.07,Z-u*.48),color)
 }
 detail=0
 }
 }
}
function plant(x,z,h){
 let c=pick([0x739933,0x6d922c,0x508335,0x84a239,0x5a8f36]);
 for(let i=0;i<10;i++){
 let a=i*2.4,L=rn(.47,1)*h,u=L*cos(a),v=L*sin(a),A=P(x,.02,z),B=P(x+u*.49-v*.18,L*.64,z+v*.49+u*.18),C=P(x+u,L*rn(.37,1),z+v),D=P(x+u*.48+v*.18,L*.65,z+v*.48-u*.18),M=P(x+u*.52,L*.74,z+v*.52);tri(A,B,M,c,.76);tri(A,D,M,c,.93);tri(C,B,M,c,1.22);tri(C,D,M,c,1.04)
 }
}
function greenery(){
 for(let a of [[-3.58,-6.7,8,4.25],[-7,-9,9,4.25],[-7,2,9,4.2],[2.22,4.89,7.6,3.5],[11.64,-12,9.7,4.6],[-5.4,-15.6,8,4.4],[7.3,-21,8.8,4.4],[-5.7,-27,10,5.6],[-4.3,11,8,3.48],[3.1,19,7.7,3.6],[-2.66,24.5,5.6,3.33],[2.12,32,7.57,3.12],[-3.53,30.9,6.9,3.2],[-11,33.8,7,3.6],[5.4,42.3,6.6,2.5],[-5.2,-33,8,4.3]])tree(...a,true);
 for(let i=0;i<370;i++){
 let x=rn(-75,112),z=rn(-103,135);if((x<12&&z>95)||occupied(x,z,1)||abs(x)<12&&z>-75&&z<45||x>32&&x<85&&z>-68&&z<11||abs(x)<13&&z>-5&&z<33||abs(x)<16&&z>48&&z<106||segments.some(([a,b,c,d,w])=>distLine(x,z,a,b,c,d)<w+1.15))continue;tree(x,z,rn(5,11),rn(2.5,5.3))
 }
 for(let i=0;i<45;i++){let x=rn(-34,-9),z=rn(-74,-7);if(!occupied(x,z,1))tree(x,z,rn(6,10),rn(3.1,5.21))}
 for(let i=0;i<20;i++){let x=rn(18,38),z=rn(-54,13);if(!occupied(x,z,1)&&!segments.some(p=>distLine(x,z,...p)<3))tree(x,z,rn(6,10),rn(3,4.5))}
 detail=1;
 for(let i=0;i<240;i++){
 let z=rn(-53,62),x=pick([-1,1])*rn(2.8,7);
 if(abs(z-39)<2.3||x>0&&z>-35&&z<35||segments.some(p=>distLine(x,z,...p)<2.25)||x<0&&z>-4&&z<17)continue;
 blob(x,.49,z,rn(.37,1.36),rn(.29,.94),rn(.46,1.38),pick([0x749b3e,0x749136,0x597f36]),5)
 }
 detail=2;
 for(let i=0;i<100;i++){let z=rn(-34,42),x=pick([-1,1])*rn(1.94,2.49);if(abs(z-39)<2.3||x>0&&z>-35&&z<32||x<0&&z>-4&&z<14)continue;plant(x<0&&z>14&&z<20?x-2:x,z,rn(.42,1.1))}
 for(let i=0;i<1400;i++){
 let z=rn(-50,63),x=pick([-1,1])*rn(1.78,4);
 if(abs(z-39)<2.3||x>0&&z>-35&&z<32||x<0&&z>-4&&z<14)continue;
 for(let j=0;j<4;j++)tri(P(x,.045,z),P(x+.048,.045,z+.02),P(x+rn(-.15,.15),rn(.09,.38),z+rn(-.11,.11)),pick([0x788638,0xacad49,0x8d9f39]))
 }
 for(let i=0;i<72;i++){let t=rn(0,6.28),x=2.2+cos(t)*rn(1.8,2.27),z=4.9+sin(t)*rn(1.8,2.27);blob(x,rn(3.5,4.7),z,.07,.09,.076,pick([0xe97126,0xd74726,0xd8a63c]),4)}
 detail=0
}
function distLine(x,z,a,b,c,d){let u=c-a,v=d-b,t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v),0,1);return Math.hypot(x-a-t*u,z-b-t*v)}
function field(){
 groundPass=true;quad(P(42,.035,-61),P(84,.035,-61),P(84,.035,3),P(42,.035,3),0xa49858);
 for(let i=0;i<370;i++)spot(rn(43,83),rn(-60,2),rn(.24,2.3),rn(.3,2.4),pick([0xb2ad66,0xb7a568,0x98a051,0xafaa63]),.036+i*.00001,6);
 groundPass=false;for(let s of [-1,1]){at(63,-29+s*27);for(let t of [-1,1])box(t*3,.04,0,.11,2.37,.11,cream);box(0,2.39,0,6.1,.11,.11,cream)}
 at()
 for(let i=-3;i<=4;i++){
 let x=-4.26,z=i*21-8;
 rod(P(x,0,z),P(x,7,z),.117,.076,0x726d62);box(x,6.42,z,1.2,.079,.08,dark);
 for(let t of [-.49,0,.49])for(let j=0;j<7;j++){
 let h=k=>6.57+.18*t-.55*sin(k*PI/7);rod(P(x+t,h(j),z+3*j),P(x+t,h(j+1),z+3*j+3),.016,.016,0x3e3934,3)}
 }
 at(19,-145);for(let s of [-1,1])for(let t of [-1,1])for(let i=0;i<8;i++){let w=4-.44*i,v=w-.44;rod(P(w*s,i*4,w*t),P(v*s,i*4+4,v*t),.125,.12,0x6d7675,4);rod(P(w*s,i*4,w*t),P(-v*s,i*4+4,v*t),.062,.059,0x6d7675,4);rod(P(w*s,i*4,w*t),P(v*s,i*4+4,-v*t),.066,.066,0x6d7675,4)}
 for(let h of [20,25,30])box(0,h,0,15,.3,.4,0x6d7675);at()
}
const stages102=()=>[ground,lanes102,buildings,field,greenery,landmarks,streets,neighbourhood,west,vida,streetDetails6,decorate7,mosque81,gempol9,district10,build102,detail104,furniture104,environment105,neighbours106,neighbours107,benches103,indexLots10,indexFloors81];
function generate(){for(const stage of stages102())stage()}
