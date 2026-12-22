'use strict';
// Distances along each photographed stretch, positive offsets on the rider's right.
function survey(path){
 let dist=[0];
 for(let i=1;i<path.length;i++)dist.push(dist[i-1]+Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]));
 return function(s,l=0){
 let i=1;while(i<path.length-1&&dist[i]<s)i++;
 let [x,z]=path[i-1],len=dist[i]-dist[i-1],dx=(path[i][0]-x)/len,dz=(path[i][1]-z)/len;
 return [x+dx*(s-dist[i-1])-dz*l,z+dz*(s-dist[i-1])+dx*l,Math.atan2(-dz,dx)+(l>0?PI:0)]
 }
}
const bend=survey(paths[2].slice(0,13).reverse().concat(saba.slice(1))),village=survey(kampung.concat(simpang.slice(1))),highway=survey(raya.slice(2)),home=survey(paths[0].slice(0,8).reverse());
function patch(road,start,end,k,half,y,col){
 groundPass=true;
 for(let s=start;s<end;s+=2.21){
 let e=Math.min(s+2.21,end);
 const p=(u,d)=>{let [x,z]=road(u,k+d);return P(x,y,z)};
 quad(p(s,-half),p(s,half),p(e,half),p(e,-half),col,rn(.94,1.04))
 }
 groundPass=false
}
function plants(road,a,b,k,dx,h){
 for(let t=a;t<b;t+=rn(dx*.8,dx*1.3)){
 let [x,z]=road(t,k+rn(-.19,.19));plant(x,z,rn(h*.54,h*1.12));
 blob(x,h*.34,z,.58,h*.49,.52,pick([0x536931,0x507436,0x446832,0x769348]),6)
 }
}
function thicket(road,s,k,h){
 let [x,z]=road(s,k),v=k>0?1:-1;
 for(let i=0;i<11;i++){
 let dx=rn(-1.5,1.5),dz=rn(-1.5,1.5),a=x+rn(-.5,.5),b=z+rn(-.5,.5);
 let base=P(a,0,b),mid=P(a+.3*dx,h*.59,b+.3*dz),top=P(a+dx,h*.94,b+dz);
 rod(base,mid,.045,.039,pick([0x7b833c,0x706b3b,0x82904a]),4);rod(mid,top,.041,.019,0x61703e,4)
 }
 for(let j=0;j<14;j++){
 let [u,w]=road(s+rn(-2.2,2.2),k+rn(-1.74,1.74)),y=h*rn(.61,1.12);
 blob(u,y,w,1.67,1.08,1.59,pick([0x396635,0x648c39,0x467235,0x577732]),6);
 detail=1;
 for(let i=0;i<23;i++){
 let t=rn(0,PI*2),x=u+cos(t)*1.38,z=w+sin(t)*1.38,H=y+rn(-1,.3);
 tri(P(x-.124,H,z),P(x+.124,H+.06,z+.06),P(x+cos(t)*.57,H-rn(.59,1.24),z+sin(t)*.47),pick([0x699444,0x54763a,0x85984c,0x35582e]))
 }
 detail=0
 }
}
function edging(road,start,end,offset,height,c,kind='wall'){
 let rail=kind==='rail',panel=kind==='panel',clr=rail?0x36423e:tone(c,.72);
 for(let t=start;t<end-.1;t+=2.62){
 let e=Math.min(t+2.62,end),[a,b]=road(t,offset),[x,z]=road(e,offset),L=Math.hypot(x-a,z-b),r=Math.atan2(b-z,x-a)+(offset>0?PI:0);
 at((x+a)/2,(z+b)/2,r);
 let ht=rail?height*.39:height;
 box(0,-.16,0,L+.02,ht+.16,.131,tone(c,rn(.92,1.06)));
 box(0,-.06,.071,L,.25,.028,tone(c,.57));
 box(-L*.5,-.06,0,.185,height+.16,.199,c);
 box(0,ht-.02,0,L,.06,.16,tone(c,1.085));
 if(rail){
 box(0,height-.093,0,L,.059,.071,clr);
 box(-L*.5,height+.07,0,.237,.074,.238,cream);
 detail=1;
 for(let j=.12;j<L;j+=.155)quad(P(j-L*.5,ht,0),P(j-L*.5+.045,ht,0),P(j-L*.5+.045,height-.07,0),P(j-L*.5,height-.07,0),clr);
 detail=0
 }else{
 detail=1;
 if(panel)for(let h=.35;h<height;h+=.35)quad(P(-L/2,h,.074),P(L/2,h,.074),P(L/2,h+.019,.074),P(-L/2,h+.019,.074),clr);
 for(let i=0;i<14;i++){
 let u=rn(-.5,.45)*L,h=rn(.18,.34),w=rn(.03,.19);
 tri(P(u,.181,.096),P(u+w,.18,.096),P(u+w*.67,h+.16,.096),tone(c,rn(.49,.9)))
 }
 detail=0
 }
 at()
 }
}
function verandah(road,s,k,w,d,col,kind=''){
 let [x,z,r]=road(s,k),f=d/2;
 if(occupied(x,z,Math.min(w,d)*.39)||segments.some(([a,b,c,e,h])=>distLine(x,z,a,b,c,e)<h+d*.47))return;
 block(x,z,w,d,r);at(x,z,r);
 let store=kind==='kiosk'||kind==='kelapa',gable=kind==='gable',tall=kind==='shed',h=tall?5.5:rn(2.94,3.39),roofC=tall?0x918d83:pick([0x8b4836,0x99573d,0xb66746,0x875d46,0x6c5141]),frame=pick([0x784331,0x533627,0xeee0c7,0x47625c]);
 box(0,-.37,0,w,h+.37,d,col);
 box(0,-.04,0,w+.012,.57,d+.035,tone(col,.64));
 if(gable){at(x,z,r+PI/2);roof(d+.67,w+.88,h,1.51,roofC);at(x,z,r)}
 else roof(w+.64,d+.92,h,tall?1.21:1.71,roofC);
 let porch=tall?.25:1.57;
 box(0,-.028,f+porch*.5,w,.211,porch,0xb0a799);
 if(!tall){
 if(store){
 box(0,.18,f,w*.88,2.39,.064,0x332a22);
 for(let j=0;j<3;j++){
 box(0,.54+j*.62,f+.16,w*.73,.057,.26,timber);
 for(let i=0;i<12;i++)box(w*(i-5.5)*.058,.606+j*.62,f+.14,w*.044,rn(.2,.49),.157,pick([0xbee2cf,0xf4c255,0xc95c43,0x608ac0,0xdfedbd,0x8cab40]))
 }
 box(0,.18,f+1.08,w*.63,.66,.61,kind==='kelapa'?0x7e573c:0x526b7a);
 for(let i=0;i<9;i++)blob((i-4)*.25,.96,f+1.13,.157,.164,.17,kind==='kelapa'?0x9cab47:0xd6b653,5)
 }else{
 box(-w*.214,.15,f,1.1,2.29,.144,frame);box(-w*.214,.29,f+.08,.817,1.96,.06,tone(frame,.75));
 box(-w*.214+.34,1.11,f+.13,.079,.079,.051,cream);
 win(w*.218,f,frame,false,1.79);
 for(let j=0;j<8;j++)box((j-3.5)*.25,2.54,f,.107,.164,.067,glass);
 for(let a of [-1,1]){
 box(a*w*.32,1.04,-f,1.11,1.07,.054,glass);
 box(a*w*.46,.14,f+porch-.145,.127,2.46,.124,tone(col,.75))
 }
 }
 let awning=store?0x80776a:pick([0x746e62,0x904437,0x877664]);
 quad(P(-w/2,2.961,f),P(w/2,2.961,f),P(w/2,2.58,f+porch+.16),P(-w/2,2.58,f+porch+.16),awning);
 box(0,2.46,f+porch+.16,w,.133,.08,awning);
 if(store){
 const label=kind==='kelapa'?'ES KELAPA MUDA':'WARUNG';
 box(0,2.093,f+porch+.2,w-.2,.52,.068,kind==='kelapa'?0xc8d983:0xb4442e);
 panelText(label,0,2.353,f+porch+.24,Math.min(.071,(w-.44)/(label.length*4)),kind==='kelapa'?0xa33825:0xfff1d8)
 }
 detail=1;
 for(let i=0;i<w;i+=.26)quad(P(i-w/2,2.995,f),P(i-w/2+.034,2.995,f),P(i-w/2+.034,2.608,f+porch+.16),P(i-w/2,2.608,f+porch+.16),awning,.74);
 if(!gable)for(let i=0;i<11;i++){
 let y=h+i*1.71/11,k=(f+.46)*(1-i/11);
 quad(P(-w/2,y+.027,k),P(w/2,y+.027,k),P(w/2,y+.049,k-.024),P(-w/2,y+.049,k-.024),tone(roofC,.68))
 }
 if(!store){
 let p=P(w*.33,.178,f+1.19);rod(p,P(w*.33,.55,f+1.19),.177,.272,0xb66643,7);
 blob(w*.33,.77,f+1.19,.43,.39,.41,0x547235);
 if(rand()<.39){box(-w*.284,2.03,f+.26,.932,.56,.48,0xddd7bf);rod(P(-w*.302,2.316,f+.504),P(-w*.302,2.316,f+.517),.223,.223,0x586668,10)}
 }
 detail=0
 }else{
 for(let u=-w*.5;u<w*.5;u+=.54)box(u,h*.57,f,.038,h*.43,.041,0x767973);
 box(0,h*.57,f+.02,w,.115,.18,0x64665e)
 }
 at()
}
function clothes(road,s,k){
 let [x,z,r]=road(s,k);at(x,z,r);
 for(let a of [-1,1])box(2.47*a,.03,0,.06,2,.06,dark);
 box(0,1.92,0,4.96,.03,.04,0x363435);
 for(let i=0;i<8;i++){let col=pick([0x6486b1,0xc75a46,0xfdf0cc,0xc9a08b,0x783945]),u=(i-3.5)*.58;box(u,1.13,0,.428,.79,.052,col);box(u,1.6,0,.557,.26,.049,col)}
 at()
}
function streets(){
 let oldseed=seed;seed=12710;
 const chalk=0xe7e1ce,grey=0x948f81,blue=0xabc2c9,leaf=0x6b8e4c;
 function shade(r,s,k,h=7,R=3.4){let [x,z]=r(s,k);tree(x,z,h,R)}
 function bananas(r,s,k){let [x,z]=r(s,k);banana(x,z,rn(3.25,4.76))}
 function drain(r,a,b,k,w=.187){
 patch(r,a,b,k,w,.04,0x554b37);
 patch(r,a,b,k,w*.57,.043,0x505348);
 for(let side of [-1,1])patch(r,a,b,k+side*w,.042,.046,0x8b8171);
 }
 function lamps(r,start,end,k,inc){
 let prev=null;
 for(let s=start;s<=end;s+=inc){
 let [x,z,rot]=r(s,k);
 rod(P(x,0,z),P(x,6.66,z),.095,.065,0x6a6054);
 if(prev)for(let m=0;m<4;m++){
 let last=null;
 for(let j=0;j<=5;j++){
 let t=j/5,p=P(mix(x,prev[0],t)+m*.096,6.24-m*.103-(.42+.091*m)*sin(PI*t),mix(z,prev[1],t));
 if(last)rod(last,p,.014,.014,0x383732,3);last=p
 }}
 if(!prev||rand()<.65){at(x,z,rot);rod(P(0,4.45,0),P(0,4.97,1.18),.034,.028,grey,5);box(0,4.9,1.28,.212,.082,.51,0x46433d);box(0,4.869,1.28,.172,.045,.46,0xffecaf);at()}
 prev=[x,z]
 }}
 function scatter(r,len,w){
 groundPass=true;detail=2;
 for(let i=0;i<len*3;i++){
 let s=rn(.05,len),v=w*rn(.84,1.39)*pick([-1,1]),[x,z]=r(s,v);
 let a=rn(.033,.127);tri(P(x,.047,z),P(x+a,.05,z+.024),P(x+a*.44,.054,z+a*.65),pick([0x88753b,0x6e623a,0xb88845,0x777b36,0x967e5a]))
 }
 for(let s=rn(1,3);s<len;s+=rn(3.8,10)){
 let pos=rn(-.6,.6);
 for(let j=0;j<6;j++){
 let a=r(s+j*.28,pos),v=pos+rn(-.179,.167),b=r(s+(j+1)*.28,v);pos=v;
 line(a,b,rn(.006,.015),.041,0x776652)
 }}
 detail=0;groundPass=false
 }
 // Behind K Teknik and the approach to the small shop.
 for(let s of [13,23,30,41,48]){
 let [x,z]=home(s,-2.56);
 for(let i=0;i<22;i++){let X=x+rn(-1.2,1.2),Z=z+rn(-1.1,1.1),Y=rn(2.48,3.76);blob(X,Y,Z,.108,.131,.101,pick([0xdc5332,0xc53d21,0x993c24]),5);blob(X-.06,Y+.13,Z,.2,.099,.21,0x4a7339,5)}
 }
 logs(-5.4,48,.84,4.4,6,.094);logs(-6,50,.42,3.7,5,.1);
 for(let z of [55,56.3,62,75,76.8,85]){
 spot(.54,z,.61,.84,0x948572,.049,10);spot(.55,z,.44,.47,0x96a19c,.052,10)
 }
 for(let s=89;s<121;s+=2.2)bananas(home,s,-rn(2.42,3.36));
 plants(home,88,121,-2,.58,1.67);
 edging(home,96,110,1.56,1.72,grey,'panel');
 at(-3.33,105,.04);block(-3.33,105,6.11,8.1,.04);
 box(0,-.1,0,6.11,3.46,8.1,0xf6ecd8);box(0,.01,0,6.17,.75,8.13,0x908a80);
 for(let j=1;j<8;j++)box(3.102,j*.093,0,.038,.018,8.14,0xc9c3b4);
 for(let z of [-2.81,2.4]){
 box(3.065,.71,z,.067,1.66,.63,0x754534);box(3.102,.79,z,.052,1.51,.46,0x41352e);
 for(let j of [-1,1])box(3.084,2.61,z+j*.25,.062,.3,.162,0x4c3627)
 }
 roof(6.87,8.98,3.35,1.45,0x61574f);box(0,.01,4.75,6.2,.24,1.69,0xb9a48a);
 box(-1.4,.24,4.08,1.15,2.21,.09,timber);win(1.22,4.04,timber,true,1.14);
 for(let i of [-1,1])box(2.82*i,.16,5.46,.18,2.78,.18,cream);
 box(0,2.86,4.9,6.11,.15,1.98,0x766a5e);at();
 at();groundPass=true;
 quad(P(-17,.022,116),P(6,.022,110.5),P(7,.022,119),P(-17,.022,124),0xa99b83);
 for(let x=-14;x<6;x+=.43)line([x,116-x*.23],[x,119-x*.23],.013,.026,0x807466);
 groundPass=false;
 verandah(bend,3,-7.1,7,6.4,chalk,'kiosk');verandah(bend,11,-7.3,7.6,7,0xcdaf91,'kiosk');
 shade(bend,8,-2.57,6.4,3.5);clothes(bend,18,-4.1);
 for(let [s,k,c] of [[13,6.3,0xedcd9e],[21,6.6,0xe4b6ad],[29,-6.2,0xd09081],[48,7.7,grey],[68,-10,grey]])verandah(bend,s,k,7.5,6,c,'gable');
 drain(bend,5,56,-1.15);edging(bend,8,17,1.21,.84,0xc5a989,'rail');
 plants(bend,13,22,1.6,.97,.93);
 for(let s of [18,24,31,36,40,47,53]){
 shade(bend,s,2.52,rn(6,9),4.21);if(s>25)shade(bend,s,-4.19,6.12,3.65)
 }
 plants(bend,27,41,1.79,1,.94);clothes(bend,40,-6.87);
 // Split in the banana grove, followed by the panel wall and drainage channel.
 lamps(bend,11,54,-1.71,21);
 for(let s of [60,65,71,82,85,98,117,124,138,153,158,161,173,185,197,204,211,217]){
 bananas(bend,s,s<120?-2.95:2.26);
 }
 drain(bend,59,133,-1.074,.204);
 edging(bend,60,110,1.22,1.92,0xa69e8c,'panel');
 edging(bend,59.8,60.3,2.3,1.87,0xa69e8c);
 for(let s of [89,99,106,119,129,140,151,164,178,190])thicket(bend,s,-3.21,rn(4.8,7.2));
 plants(bend,59,220,-1.72,.74,1.36);
 plants(bend,111,224,1.68,.9,.86);
 for(let s=60;s<219;s+=2.61){
 let [x,z]=bend(s,rn(11,37));spot(x,z,rn(3,10),rn(3,9),pick([0x869c4c,0x90a64e,0x9aaf54,0x9eaa50]),.004+s*.00002,8)
 }
 for(let i=0;i<37;i++){let [x,z]=bend(rn(118,211),rn(5,45));blob(x,.49,z,1.76,.64,1.4,0x829540,6)}
 for(let i=0;i<3;i++)verandah(bend,218+8*i,-6.43,7.41,6.25,[blue,leaf,chalk][i],'gable');
 edging(bend,220,239,-1.62,1.1,blue,'rail');shade(bend,223,3.46,8,4.04);
 verandah(bend,241,-6.9,7.7,6.3,chalk,'gable');edging(bend,237,250,-1.81,1.08,0x5c5950,'rail');
 verandah(bend,248,7.2,7.2,5.6,0x71c0b1);
 for(let i=0;i<5;i++)verandah(bend,255+9*i,-7.44,8.2,6.7,[blue,0xf4eddb,blue,0xe6c2a5,0xb1c6bd][i]);
 edging(bend,255,290,-1.64,1.41,chalk,'rail');clothes(bend,269,-2.45);
 verandah(bend,270,7.14,17.6,7.36,0xb9baba,'shed');
 edging(bend,257,277,1.59,2.36,0x999c95,'panel');
 for(let s of [263,270,285,292])shade(bend,s,-3.3,6.85,3.13);
 edging(bend,291,309,1.46,2.77,0xa36659);
 verandah(bend,305,-5.82,6.2,5.82,0xa5c2c8);
 edging(bend,299,309,-1.6,2.72,0xb3cfd0);
 lamps(bend,247,310,1.74,20.66);
 edging(village,-10,14,-2.29,1.15,0x889679,'rail');plants(village,-10,14,-2.92,.72,1.41);
 shade(village,2,-5.73,9,4.7);
 // The coconut stand, rented rooms, and the climb between the two walls.
 verandah(village,34,-6.52,5.65,6,0xe5e3d1,'kelapa');
 verandah(village,41,-6.93,6.72,6.9,0x79b785);
 verandah(village,19,6.84,7.2,6.53,0xd7d7c6);verandah(village,53,7.4,10,6.79,chalk,'kiosk');
 edging(village,54,76,2.15,1.83,0xbfc0b8);
 drain(village,16,78,1.51,.23);drain(village,57,249,-1.43,.19);
 verandah(village,97,-9.6,22,10,0x8a8c8b);edging(village,89,125,-2.03,1.91,0x858888,'rail');
 edging(village,91,109,1.65,1.39,0xa16a55,'rail');
 for(let u of [90,109,144,160,190,202,231,238])shade(village,u,2.98,rn(5.8,9),rn(3,4.6));
 for(let u=81;u<234;u+=8.43){
 let i=Math.floor(u/8.43);verandah(village,u,u>119&&u<135?8.52:6.69,8.06,6.39,[blue,chalk,0xadc4a4,0xb78861,0xc8c0ae][i%5],i%3?'':'gable');
 if(u>=130&&u<225&&i%4!==0)edging(village,u-3.9,u+2.9,1.82,1.39,pick([0x959b8e,0x648c72,0x999499]),'rail');
 if(i%3===0)clothes(village,u,2.41)
 }
 for(let u of [125,138,148,157,193,208,222])verandah(village,u,-8.57,8.11,7.48,0xbfb5a4,'gable');
 edging(village,165,201,-1.82,1.38,0x994e37,'panel');
 plants(village,131,197,-2,.86,1.45);plants(village,124,223,2,.95,.74);
 for(let u of [134,174,178,185,202,220])bananas(village,u,-3.39);
 drain(village,105,216,1.34,.121);
 edging(village,239,264,1.59,1.58,0xe2be49,'rail');edging(village,239,263,-1.61,1.99,0x817970,'panel');
 for(let u=239;u<264;u+=2.62){let [x,z,r]=village(u,1.54);at(x,z,r);box(0,.12,.086,.118,1.36,.056,0x2c8b85);at()}
 lamps(village,13,263,-1.77,22.4);
 verandah(village,254,6.51,13.6,6.7,0xe3bc8c);
 verandah(village,275,7.81,7.21,7.49,0xabb6a8,'kiosk');
 verandah(village,291,-7.14,9,6.97,0x9bc289);
 edging(village,281,303,-2.13,1.69,0x897967);
 verandah(village,323,-10.2,42,10.41,0xb6b4a8,'shed');
 edging(village,304,348,-1.89,2.41,0x7e7562,'panel');
 for(let u of [304,317,328,338])verandah(village,u,7.12,9,6.6,pick([0xecd594,chalk,0xf0ccad]));
 edging(village,309,345,1.69,1.25,0xf0e2c2,'rail');
 lamps(village,278,343,2.03,19.66);
 for(let u of [355,365,375,386,397,407])verandah(village,u,-7.4,9.55,7.21,pick([0xe4d5bf,0xb4bfa8,0xddd4bf]),'gable');
 edging(village,357,416,-1.98,1.43,0x3f8876,'rail');clothes(village,398,-2.66);
 edging(village,367,414,2.36,1.17,0x8db1bf,'rail');
 for(let u of [365,379,395,409])shade(village,u,3.65,8.11,4.33);
 patch(village,367,412,6.34,3.67,.032,0x9b998f);
 for(let [s,c,t] of [[371,0xede9dc,4],[374.2,0x3c454c,4],[383,0x6498ad,3],[387,0xf0f1eb,4],[390,0x4e555c,4],[400,0xe4e4d9,4],[404,0x556068,4]]){
 let [x,z,r]=village(s,6.4);at(x,z,r+PI+.03);spot(0,0,1.07,2.29,0x575551,.059,8);car6(c,t,false,false);at()
 }
 at(-554,213);box(0,0,0,41,6.79,10,chalk);box(0,3.36,5.4,41,.34,1.51,0x34857b);
 for(let i=-18;i<20;i+=3)for(let y of [1.16,4.36])box(i,y,5,1.91,1.33,.13,glass);roof(42,11.24,6.73,2.11,0x8e4d37);at();
 // Main road with shops, signboards, shoulder, and tall street lamps.
 lamps(highway,3,78,-6.03,24);lamps(highway,5,157,6.26,29);
 for(let s of [12,24,39,57,71,113,127])shade(highway,s,-7.42,9,4.56);
 for(let s of [21,37,60,83,105]){
 let [x,z,r]=highway(s,6.14);at(x,z,r);rod(P(0,.03,0),P(0,8,0),.124,.089,0x666b69);rod(P(0,8,0),P(0,8.93,2.32),.098,.062,0x787c7d);box(0,8.85,2.46,.36,.15,.9,0xbdbeb5);at()
 }
 scatter(bend,309,.84);scatter(village,415,1.17);
 seed=oldseed;at()
}
// Layered foliage and rooflines behind the first row of lots.
function neighbourhood(){
 let old=seed;seed=7849;
 function crown(x,z,h,r,fine){
 let bark=pick([0x694930,0x544638,0x72604a]),green=pick([0x59752d,0x336438,0x4b7b36,0x58783a,0x699444,0x386139]),tr=P(x+.34,h*.53,z-.13);
 rod(P(x,-.07,z),tr,h*.029,h*.019,bark,5);
 for(let j=0;j<(fine?6:3);j++){
 let a=j*2.4+z,k=r*(j?.59:0),X=x+cos(a)*k,Z=z+sin(a)*k,Y=Math.max(2.91+r*.54,h*rn(.66,.95));
 rod(tr,P(X,Y,Z),.093,.042,bark,3);
 blob(X,Y,Z,r*.73,r*.54,r*.73,tone(green,rn(.83,1.17)),6);
 if(fine){
 detail=1;
 for(let i=0;i<29;i++){
 let t=rn(-3.14,3.14),u=X+cos(t)*r*.63,v=Z+sin(t)*r*.63,b=Y+rn(-.36,.32)*r;
 let col=tone(green,rn(.61,1.42));
 tri(P(mix(X,u,.39),mix(Y,b,.4),mix(Z,v,.39)),P(u+.31,b+.17,v+.24),P(u+cos(t)*.57,b+rn(-.43,.29),v+sin(t)*.51),col)
 }
 detail=0
 }
 }
 }
 function fringe(r,a,b,k){
 for(let s=a;s<b;s+=rn(4.41,7.7)){
 let [x,z]=r(s,k*rn(.94,1.26));
 if(!occupied(x,z,.1)&&!segments.some(([u,v,y,w,d])=>distLine(x,z,u,v,y,w)<d+.32))crown(x,z,rn(4,7.5),rn(2.54,4.07),true)
 }}
 for(let k of [-1,1]){
 fringe(home,21,56,4.2*k);fringe(home,82,113,3.43*k);fringe(bend,16,56,3.29*k);
 fringe(bend,218,261,3.18*k);fringe(village,-5,21,3.8*k);
 fringe(village,71,115,2.91*k);fringe(village,129,232,2.97*k);
 fringe(village,236,264,3.25*k);fringe(village,341,413,3.8*k);
 fringe(highway,2,72,7.33*k);
 }
 fringe(bend,61,211,-4.13);fringe(bend,56,74,5.7);fringe(bend,82,106,3.43);fringe(bend,107,128,2.6);
 for(let s=65;s<220;s+=1.42){
 let [x,z]=bend(s,-rn(4.4,7.49));
 blob(x,rn(.71,1.55),z,rn(1.27,2.37),rn(1.39,2.9),rn(1.7,2.9),pick([0x476832,0x62893d,0x3f6436,0x4e7741]),6);
 }
 for(let s of [73,84,98,107,122,143,159,189,196,202]){
 let [x,z]=bend(s,-2.31);banana(x,z,3.43);
 }
 for(let s=61;s<224;s+=3.7){
 let [x,z]=bend(s,rn(60,78));crown(x,z,rn(5.73,12.5),rn(3.34,6.8),false)
 }
 for(let [r,a,b,k] of [[home,0,122,1],[bend,2,224,1],[bend,0,229,-1],[village,3,410,1],[village,3,406,-1],[highway,0,129,1],[highway,0,119,-1]]){
 let limit=r===home?1.57:r===bend?1.26:r===highway?5.86:1.75;
 for(let s=a;s<b;s+=rn(.51,1.8)){
 let [x,z]=r(s,(limit+rn(.04,.57))*k);
 detail=2;
 const driveway=x< -622&&x> -643&&abs(z-318)<4.1;
 for(let n=0;n<12;n++){
 let u=x+rn(-.36,.36),v=z+rn(-.36,.36),h=rn(.064,.34);
 let top=P(u+rn(-.22,.22),h,v+rn(-.21,.21)),color=pick([0x557830,0x88904b,0x567345,0x94a449]);if(!driveway)tri(P(u-.037,.037,v),P(u+.047,.037,v),top,color)
 }
 detail=0
 }
 for(let s=a;s<b;s+=rn(4,9)){
 if(r===bend&&k===1&&s>78&&s<230)continue;
 let [x,z,v]=r(s,k*rn(15,24));
 if(mosqueSite81(x,z)||occupied(x,z,1)||inSchool(x,z)||segments.some(([u,v,y,w,d])=>distLine(x,z,u,v,y,w)<d+6))continue;
 if(rand()<.5)crown(x,z,rn(7.4,12),rn(3.4,5.8),false);
 else{
 at(x,z,v);let h=rn(3.24,6.88);
 box(0,-.33,0,8,h+.33,8,pick([0xd4bf9d,0xbdc3af,0x9eaba3,0xc39b75]));
 for(let t of [-1,1])quad(P(-4.5,h,t*4.57),P(4.5,h,t*4.57),P(4.5,h+1.78,0),P(-4.5,h+1.78,0),pick([0x9f5638,0x99533e,0x874b35]));
 at()
 }
 }
 }
 for(let [r,s,k,w] of [[bend,5,-2.38,1],[bend,229,2.53,1.3],[village,55,2.51,.88],[village,245,-2.72,1],[village,301,2.44,.8],[village,401,2.91,1.1],[highway,29,-6.31,1.3],[highway,69,6.39,1.5]]){
 let [x,z,v]=r(s,k);at(x,z,v+rn(-.27,.27));
 for(let t of [-1,1]){
 rod(P(t*w*.42,.237,-.27),P(t*w*.42,.237,.25),.2,.2,0x363031,8);
 box(t*w*.48,.38,0,.037,1.59,.064,timber)
 }
 box(0,.36,0,w,.51,.63,timber);box(0,.91,0,w,.51,.44,0x668786);box(0,1.45,0,w,.05,.5,timber);
 for(let i=0;i<6;i++)box((i-2.5)*w*.15,1.49,0,.092,rn(.11,.28),.11,pick([0xd3bc78,0xb94828,0xedc160]));
 box(0,1.93,0,w+.19,.078,.93,0x884836);at()
 }
 // Narrow laminated wall notices, meters and potted colour.
 for(let [r,s,k] of [[bend,305,1.37],[village,280,-2],[village,310,-1.79],[village,403,-1.82],[highway,65,6]]){
 let [x,z,v]=r(s,k);at(x,z,v);
 box(0,.72,0,1.13,1.44,.05,cream);
 for(let j=0;j<6;j++)box(0,.81+j*.22,.031,j%3?.83:1.06,j%3?.069:.17,.01,pick([0x247467,0xae3838,0x438fb0]));
 at()
 }
 for(let s of [18,24,97,103,132,148,161,175,211,214,225,252,308,348,353,396]){
 let [x,z]=village(s,1.9);at(x,z);rod(P(0,.04,0),P(0,.37,0),.19,.238,0x9d6247,7);blob(0,.64,0,.39,.432,.419,0x518238,7);
 for(let j=0;j<9;j++){
 let x1=rn(-.322,.322),h=rn(.73,1),z1=rn(-.29,.29);
 rod(P(x1*.23,.54,z1*.23),P(x1,h,z1),.016,.008,0x3a662f,3);
 blob(x1,h,z1,.079,.073,.083,pick([0xe45d54,0xf19284,0xffc430]),4)
 }at()
 }
 seed=old
}
