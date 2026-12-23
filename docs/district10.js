'use strict';
// Local centre lines fitted to panorama positions. Between views the bends,
// slopes, shop interiors and rear lots are approximations, not cadastral data.
const sara10=[sunda[10],[55,-244],[61.9,-222.7],[64,-178],[65.5,-128.9],[68.8,-108.5],[78,-98],[98,-94],[126,-97],[145,-85],[154.2,-53.6]];
const campus10=[sara10.at(-1),[164,-34],[192,-13],[221.8,35],[230.8,39.9],[237,68],[232,94],[210,137]];
const east10=[[136,128],[161,131],[188,133],campus10.at(-1),[226.5,138.2],[268,145]];
const park10=[tirta[9],[-158,-151],[-133,-100],[-115.3,-45],[-115,-19],[-126,-6],[-145,4],[-179,15],[-206,17]];
const pond10=[[-140,28],[-154,17],[-206,26],[-237,63],[-226,73],[-185,63],[-154,49]];
paths.push(sara10,campus10,east10,park10);
widths.push(5.88,1.64,1.21,4.65);
const lane10=paths[6],south10=paths[2].slice(12);
function along10(list){let s=0;return list.map((p,i)=>i?s+=Math.hypot(p[0]-list[i-1][0],p[1]-list[i-1][1]):0)}
function face10(x,y,z,w,h,c){
 quad(P(x-w/2,y,z),P(x+w/2,y,z),P(x+w/2,y+h,z),P(x-w/2,y+h,z),c)
}
function gutter10(fn,a,b,k){
 patch(fn,a,b,k,.32,.042,0x847969);
 patch(fn,a,b,k,.232,.048,0x353d36);
 detail=1;
 for(let t=a;t<b-1;t+=1.32){
  patch(fn,t,t+rn(.4,1.22),k,.13,.051,0x565c4b);
  for(const v of [-.275,.275])patch(fn,t,t+1.28,k+v,.047,.059,0xbeb6a0)
 }
 detail=0
}
function link10(fn,a,b,k){
 let last;
 for(let s=a;s<=b;s+=22){
  const [x,z,r]=fn(s,k);
  at(x,z,r);
  rod(P(0,0,0),P(0,6.52,0),.107,.069,0x726959);
  box(0,5.88,0,.12,.13,1.14,dark);
  rod(P(0,4.72,0),P(0,5.25,1.06),.04,.033,0x675f51,5);
  box(0,5.21,1.23,.24,.1,.59,dark);box(0,5.16,1.23,.19,.062,.49,0xffecaf);at();
  if(last)for(let j=0;j<3;j++){
   let p;detail=j?1:0;
   for(let n=0;n<=5;n++){
    const t=n/5,q=P(mix(last[0],x,t)+j*.14,6.21-j*.19-(.51+j*.13)*sin(t*PI),mix(last[1],z,t));
    if(p)rod(p,q,.016,.016,0x343439,3);p=q
   }
  }
  detail=0;last=[x,z]
 }
}
function car10(x,z,r,c,van=false){
 // Static background vehicles have a single tinted cabin and tyre silhouettes.
 const h=van?1.96:1.5;
 at(x,z,r);
 spot(0,0,1.22,2.48,0x534e45,.061,8);
 hull6([[-2.08,.73,.28,.72],[-1.89,.886,.18,.83],[-1.29,.895,.18,.91],[1.67,.897,.18,.946],[2.07,.78,.27,.83]],c,8,.29);
 const top=van?-1.37:-.58,end=van?1.64:1.11;
 hull6([[van?-1.94:-1.27,.806,.807,.87],[top,.76,.82,h-.068],[end,.75,.86,h-.053],[van?1.94:1.78,.789,.88,van?h-.23:.96]],0x354955,8,.29);
 hull6([[top-.052,.71,h-.094,h-.044],[top+.26,.73,h-.081,h+.02],[end-.13,.72,h-.082,h+.016],[end+.09,.67,h-.09,h-.045]],c,8,.34);
 detail=1;
 face10(0,.34,-2.091,.79,.24,0x262a30);face10(0,.38,-2.099,.36,.123,0xd3d0bc);
 face10(0,.46,2.084,.44,.153,0x25292b);face10(0,.69,2.087,.86,.021,chrome);
 detail=0;
 for(const s of [-1,1]){
  box(.788*s,.87,.18,.049,h-.88,.123,0x242933);
  rod(P(s*.789,.85,van?-1.93:-1.27),P(s*.696,h-.04,top),.052,.049,c,4);
  rod(P(s*.79,.89,van?1.94:1.78),P(s*.706,h-.05,end),.092,.069,c,4);
  for(const k of [-1,1])rod(P(.79*s,.315,1.36*k),P(.929*s,.315,1.36*k),.31,.31,rubber,7);
  detail=1;
  for(const k of [-1,1])rod(P(.92*s,.315,1.36*k),P(.94*s,.315,1.36*k),.162,.162,chrome,6);
  box(s*.89,.886,van?-1.43:-.91,.23,.116,.14,c);
  box(s*.61,.535,-2.013,.37,.149,.19,0xffefcb);box(s*.65,.538,2.009,.32,.22,.17,0xbe3423);detail=0
 }
 at();block(x,z,1.81,4.13,r)
}
function frontage10(fn,s,k,w,c,kind='home'){
 const [x,z,r]=fn(s,k),corner=kind==='corner',upper=kind==='balcony',shop=kind==='kiosk',shutter=kind==='shutter',h=upper?6.36:rn(3.18,3.53);
 if(occupied(x,z,w*.47)||segments.some(([a,b,u,v,t])=>distLine(x,z,a,b,u,v)<t+3.52))return;
 at(x,z,r);block(x,z,w,6.4,r);
 const a=w/2,b=3.2,edge=pick([0x714434,0x566054,0x976349]),trim=tone(c,.76);
 surfaceKind7=11;box(0,-.35,0,w,h+.35,6.4,c);surfaceKind7=0;
 if(corner){
  at(x,z,r-PI/2);
  for(let j of [-1,1]){
   face10(1.02+j*.51,.79,a+.028,.89,1.96,0x724634);
   face10(1.02+j*.51,.88,a+.043,.67,1.78,0x384949);
   face10(1.02+j*.51,2.21,a+.06,.72,.09,0x724634)
  }
  at(x,z,r)
 }
 surfaceKind7=11;box(0,-.07,b,w,.49,.05,trim);surfaceKind7=0;roof(w+.59,7.39,h,1.57,pick([0x995036,0xac5d45,0x7e4933,0x815444]));
 box(0,-.21,b+.86,w,.44,1.85,0xb5a996);
 box(0,.1,b+1.93,2.09,.067,.43,0xb6ac9e);
 if(shutter){
  face10(0,.22,b+.04,w-.51,2.62,0x373f49);
  for(const t of [-1,1]){
   face10(t*a*.46,.27,b+.05,a-.39,2.52,s===274?(t===1?0x396794:0xa69480):t===1?0x74818a:0x436e95);
   detail=1;
   for(let j=1;j<22;j++)face10(t*a*.46,.27+j*.11,b+.06,a-.39,.018,0x35465a);
   detail=0
  }
 }else if(shop){
  face10(0,.22,b+.038,w-.55,2.61,0x32372e);
  for(let j=0;j<3;j++){
   box(0,.64+.5*j,b+.2,w-.68,.08,.45,0x6aa592);
   detail=1;
   for(let i=0;i<17;i++)face10((i-8)*.269,.72+.5*j,b+.3,.227,rn(.2,.44),pick([0xe8b044,0xb74029,0xddd890,0x5a9485,0xe3e3cb]));
   detail=0
  }
  box(-.68,.23,b+1,2.5,.88,.79,0x689d83);box(-.68,1.1,b+1,2.61,.08,.85,cream);
  box(0,2.3,b+1.94,w-.17,.55,.09,0x176454);
  panelText('WARUNG',0,2.59,b+2,.072,0xffde83)
 }else{
  face10(-.92,.23,b+.04,1.46,2.48,edge);face10(-.92,.32,b+.05,1.21,2.29,timber);
  for(let j=0;j<2;j++){
   const u=.64+j*.82;
   face10(u,.79,b+.04,.74,1.92,edge);face10(u,.88,b+.055,.54,1.7,glass);
   face10(u,2.15,b+.063,.56,.07,edge);face10(u,.9,b+.074,.046,1.42,edge)
  }
  detail=1;
  for(let j=0;j<4;j++)face10(-.92,.48+j*.52,b+.071,.95,.37,edge);
  for(let j=0;j<7;j++)face10(-.91+(j-3)*.19,2.79,b+.05,.129,.157,0x534334);
  box(-.48,1.23,b+.12,.057,.24,.087,chrome);detail=0
 }
 for(let t of [-1,1]){
  surfaceKind7=11;box(t*(a-.23),.16,b+1.64,.2,2.73,.2,shop?0x7bc9a1:trim);
  box(t*(a-.23),.2,b+1.64,.32,.52,.34,trim);surfaceKind7=0
 }
 if(upper){
  box(0,2.83,b+.9,w,.34,1.97,cream);
  for(let u of [-1.42,0,1.42])face10(u,3.24,b+.06,1.22,2.59,glass);
  for(let t of [-1,1])box(t*(a-.23),3.09,b+1.64,.23,3.12,.23,cream);
  box(0,4,b+1.77,w,.12,.15,cream);
  for(let u=-a+.2;u<a;u+=.23)face10(u,3.16,b+1.77,.112,.86,cream)
 }else{
  const metal=shutter?0x905d44:shop?0x638c7d:0x70685f;
  quad(P(-a,3.15,b),P(a,3.15,b),P(a,2.82,b+2),P(-a,2.82,b+2),metal);
  box(0,2.73,b+1.94,w,.15,.13,metal);
  detail=1;
  for(let u=-a;u<a;u+=.2)quad(P(u,3.16,b),P(u+.044,3.16,b),P(u+.044,2.83,b+2),P(u,2.83,b+2),tone(metal,1.19));
  detail=0
 }
 at();
 const side=Math.sign(k);
 patch(fn,s-1.04,s+1.04,k-side*5.21,.88,.079,0xbbaf9a);
 if(!shop&&!shutter&&!corner&&Math.floor(s)%3===0){
  const edge=k-side*5.68;
  edging(fn,s-w*.46,s-.99,edge,1.15,trim,'rail');
  edging(fn,s+1.12,s+w*.46,edge,1.15,trim,'rail')
 }
 if(!shop&&!shutter&&rand()<.65)plant(...fn(s-1.87,k-side*5.48).slice(0,2),1.06)
}
function saba10(){
 const f=survey(south10),e=survey(east10),p=survey(lane10);
 for(const k of [-1,1]){
  gutter10(f,3,127,k*1.47);gutter10(p,168,286,k*1.86);
  gutter10(p,298,365,k*1.86);gutter10(e,4,115,k*1.61)
 }
 link10(f,6,128,1.88);link10(p,133,285,2.24);link10(e,7,119,-1.92);
 const pale=0xe1d8bd,mint=0x83c8a9,clay=0xe69366;
 // Saba's north verge, cement blocks and a stack of salvaged materials.
 edging(f,35,55,-3.13,2.42,0xa19f92,'panel');
 for(let j=0;j<22;j++){
  const [x,z,r]=f(35.5+j*.86,-3.13);at(x,z,r);
  face10(0,1.88,.091,.52,.27,0x4e5046);face10(0,1.9,.11,.06,.26,0xb5ae99);at()
 }
 for(let j=0;j<4;j++)for(let i=0;i<12-j*2;i++){
  const [x,z,r]=f(37+i*.78+j*.72,-2.32);at(x,z,r);
  blob(0,.25+.39*j,0,.57,.33,.44,pick([0xe9e5d5,0xcac7b8,0xf4ead4]),6);at()
 }
 edging(f,28,55,2.53,1.71,0x9e9e94);
 at(...f(39,2.39));box(0,0,0,3.75,1.91,.12,0x893d30);
 for(let i=0;i<17;i++)face10(-1.72+i*.212,.54,.078,.087,1.31,0x4c3030);
 quad(P(-3,2,0),P(3,2,0),P(3,2.91,-3),P(-3,2.91,-3),0x286897);at();
 frontage10(f,86,-7.51,6.32,mint,'kiosk');
 frontage10(f,93,-7.95,6.24,clay);frontage10(f,102,-8.13,7.32,pale,'shutter');
 for(const s of [17,24,64,72,111,120])frontage10(f,s,-8,6.2,pick([pale,clay,mint]));
 for(const s of [55,63,72,102,111,120,128])frontage10(f,s,8.32,6.6,pick([clay,pale,0xb3b976]));
 edging(f,77,98,2.01,1.15,0x907566,'panel');
 for(let s=78;s<101;s+=3.38)banana(...f(s,3.8).slice(0,2),rn(3.3,5.8));
 laundry9(...bend(11,-2.4));edging(bend,10,24,-1.38,.81,0x9a9b89,'rail');
 for(let i=0;i<3;i++)patch(bend,12+i*5,14+i*5,-2.1,1.02,.08,0xafa99a);
 thicket(bend,117,-3.9,9);thicket(bend,191,3.1,9.5);
 // The west side of the alley is the field. The east wall backs onto parking.
 // Short collision spans follow the real dividing wall without blocking either lane.
 for(let i=13;i<128;i+=2.5){
  const [a,b]=p(i,-2.08),[x,z]=p(i+2.5,-2.08);
  block((a+x)/2,(b+z)/2,Math.hypot(x-a,z-b)+.016,.16,Math.atan2(b-z,x-a))
 }
 edging(p,13,128,-2.08,2.31,0xb8b3a4,'panel');
 edging(p,129,155,2.32,1.19,0xe5bb59,'rail');
 for(let s=18;s<118;s+=6.47){
  const [x,z]=p(s,3.55);
  if(!occupied(x,z,1.5))tree(x,z,rn(6,9),rn(2.45,4.43))
 }
 plants(p,17,63,2.23,1.57,.62);
 frontage10(p,284,7.8,6.35,0xb5df79,'corner');
 frontage10(p,274,8.23,7.01,0xa2aea9,'shutter');
 frontage10(p,264,8.23,7.3,pale,'shutter');
 frontage10(p,230,-9.12,7.72,0xc2c4ba,'balcony');
 edging(p,226,234,-2.49,1.36,0xeee8d3,'rail');
 car10(...p(222,-4.68),0xb74525);
 at(...p(222,-4.68));
 for(const k of [-1,1])for(const j of [-1,1])box(k*1.59,0,j*2.14,.107,2.65,.107,0x4c4941);
 box(0,2.65,0,3.68,.13,4.96,0x7e7162);at();
 frontage10(p,182,-7.84,7.25,mint,'shutter');
 frontage10(p,174,-8.14,6.72,0xf0bb89);
 frontage10(p,162,8.22,6.1,0xa7ac6f,'shutter');
 frontage10(p,342,-8.27,7,0xefc66b);edging(p,338,348,-2.26,1.43,0x554c44,'rail');
 edging(p,331,365,2.31,2.14,0x986447,'panel');
 for(let s=331;s<365;s+=1.72){
  at(...p(s,2.21));detail=1;
  for(let j=-4;j<=4;j++)face10(j*.19,0,.04,.057,2.14,0xbb8669);
  detail=0;at()
 }
 for(const k of [-1,1])for(let s=141;s<378;s+=8.71){
  if(s>282&&s<301||s>327&&k>0||s>212&&s<239&&k<0)continue;
  frontage10(p,s,k*rn(7.76,8.81),rn(5.8,7.01),pick([0xc7b798,0xd8d4c6,0xabc0a7,0xe2ab83]),s%27<6?'shutter':'home')
 }
 for(let t=7;t<120;t+=8.68)frontage10(e,t,7.78,7.3,t>77?0xc2603b:pick([pale,mint,clay]));
 for(let t=9;t<60;t+=8.5)frontage10(e,t,-8.38,7.15,pick([pale,mint,clay]));
 laundry9(...e(86,2.12));laundry9(...e(93,2.4));
 for(let t=83;t<100;t+=3.76)banana(...e(t,-4).slice(0,2),4.15);
 for(let t=84;t<86;t+=.79){
  at(...e(t,-2.21));rod(P(0,.05,0),P(0,1,0),.34,.35,0x32799e,9);at()
 }
}
function shops10(){
 const road=survey(sara10),g=survey(campus10),wall=0xe6e1d0;
 patch(road,24,146,-11.4,5.39,.04,0x978c79);
 patch(road,38,137,6.52,.48,.05,0xb6a791);
 link10(road,29,154,6.94);
 // Repeated glass bays, terracotta roof and a shaded continuous arcade.
 for(let i=0;i<16;i++){
  const s=34+i*7.16,[x,z,r]=road(s,-21.71);
  block(x,z,7.12,10,r);at(x,z,r);
  box(0,-.65,0,7.19,7.87,10,wall);
  roof(7.28,11.8,7.28,1.76,0x995239);
  for(const y of [.19,3.97]){
   face10(0,y,5.07,6.34,2.61,glass);
   for(let j=-2;j<=2;j++)face10(j*1.21,y,5.1,.089,2.62,wall);
   face10(0,y+1.99,5.11,6.53,.073,wall);
   detail=1;
   for(let j=-2;j<=2;j++)quad(P(j*1.21-.49,y+1.21,5.09),P(j*1.21+.49,y+.52,5.09),P(j*1.21+.49,y+.96,5.09),P(j*1.21-.49,y+1.71,5.09),0x647b7c);
   detail=0
  }
  box(0,3.01,5.86,7.19,.35,2.52,wall);
  box(3.24,-.1,6.68,.46,3.2,.46,wall);
  box(0,-.46,6,7.16,.65,2.24,0xafa69a);
  box(0,2.55,6.95,6.06,.73,.16,i===0?0xfaf8df:pick([0x53636a,0x597269,0x8d523d,0xd9c5a4]));
  if(i===0){
   for(let j=0;j<3;j++)box(0,3.09+j*.157,7.16,7.17,.154,.13,[0x3465a3,0xf4bb36,0xd53129][j]);
   rod(P(-2.9,0,11.25),P(-2.9,6.2,11.25),.091,.09,0x494d54);
   box(-2.9,5.02,11.25,.23,1.6,3.16,0xfff9e6);
   for(let j=0;j<3;j++)box(-2.9,5.11+j*.38,11.25,.27,.32,2.65,[0x3465a3,0xf4bb36,0xd53129][j])
  }
  at()
 }
 const cars=[0xeeeade,0xb2b3b6,0x505964,0xf8f5eb,0x414648,0x8b3b33];
 for(let i=0;i<36;i++){
  const s=31+i*3.14;
  patch(road,s,s+.086,-10.26,2.64,.064,0xf2eee3);
  if(i%5!==2&&i%7!==0)car10(...road(s+1.53,-10.25),pick(cars),i%4===0)
 }
 for(let s=30;s<121;s+=8.72){
  const [x,z,r]=road(s,4.36);
  if(s<49||s>65)car10(x,z,r+PI/2,pick(cars))
 }
 patch(road,169,246,10.04,5.39,.038,0x978c79);
 for(let i=0;i<15;i++){
  const s=174+i*3.43;
  patch(road,s,s+.09,9.66,2.65,.056,0xf1ecda);
  if(i%3&&distanceTo5(routes102[18][2],...road(s+1.71,9.66).slice(0,2))>5.8)car10(...road(s+1.71,9.66),pick(cars),i%2===1)
 }
 for(let s=147;s<264;s+=11.19){
  const [x,z]=road(s,-7.72);tree(x,z,rn(5,8),rn(2.5,3.84))
 }
 edging(road,152,262,-6.44,.69,0xeae5d6);
 // Campus ring as seen from the approach. The courtyard and back are schematic.
 const n=26;
 for(let i=0;i<n;i++){
  const r=2*PI*i/n,x=265+46*sin(r),z=-21+46*cos(r);
  at(x,z,r);block(x,z,11.16,13,r);
  box(0,-1,0,11.23,15.7,13,0xd9d4c7);
  for(let k=0;k<4;k++){
   face10(0,1.29+k*3.34,6.51,10.68,1.84,0x354955);
   box(0,3.12+k*3.34,6.52,11.45,.32,.8,0xf2eedb)
  }
  box(0,0,6.99,1.09,14.8,.27,i%3===0?0xb76a47:0xe8deca);at()
 }
 edging(g,33,149,-2.55,2.36,0xb9b3a1,'panel');
 for(let t=68;t<160;t+=4.2)banana(...g(t,4.36).slice(0,2),rn(3.78,5.22));
 for(let t=16;t<197;t+=9.2)tree(...g(t,7.66).slice(0,2),rn(6,11),rn(3.2,5));
 link10(g,18,206,-2.14)
}
function garden10(){
 const park=survey(park10);
 groundPass=true;
 for(let j=0;j<pond10.length;j++){
  const [x,z]=pond10[j],[u,v]=pond10[(j+1)%pond10.length];
  tri(P(-186,.047,40),P(x,.047,z),P(u,.047,v),0x599894)
 }
 groundPass=false;
 patch(park,63,310,5.87,.84,.044,0xb7a687);
 for(let t=89;t<310;t+=9.48)for(let k of [7.6,-7.32]){
  const [x,z]=park(t,k);tree(x,z,rn(4.3,7.2),rn(2.4,3.46))
 }
 at(...park(202,6.98));box(0,0,0,.11,2.38,.11,0x85827b);box(0,1.78,0,1.67,.71,.14,0xa53e34);face10(0,2.07,.08,.74,.17,cream);at();
 link10(park,92,281,-5.45);
 // Laundry above the northern approach and wood stock at the bend.
 frontage10(survey(atas),96,10.21,7.81,0xe4e0d4,'balcony');
 laundry9(...survey(atas)(97,4.11));
 at(...new5(34,4.96));quad(P(-3,2.36,1.62),P(3,2.36,1.62),P(3,3.12,-1),P(-3,3.12,-1),0x387899);at();
 logs(...new5(37,4.08),1.63,5,.115);
 for(let s=6;s<63;s+=7.8)banana(...survey(atas)(s+43,-6).slice(0,2),4.72)
}
function district10(){
 const prev=seed;seed=101211;at();saba10();shops10();garden10();
 at();groundPass=false;detail=surfaceKind7=0;seed=prev
}
