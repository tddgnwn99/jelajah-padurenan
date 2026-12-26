'use strict';
// Koridor pulang. Jembatan dan kolong tidak berbagi simpul navigasi.
const sili=[raya[0],[-515,55],[-501,13],[-496,-31],[-493,-71],[-489,-132]];
const tirta=[sili.at(-1),[-476,-133],[-434,-135],[-392,-137],[-369,-138],[-357,-140],[-335,-148],[-304,-161],[-255,-181],[-211,-200],[-204,-210],[-198,-221],[-191,-226],[-181,-226],[-170,-219]];
const sunda=[tirta.at(-1),[-134,-230],[-94,-238],[-72,-240],[-50,-241],[-36,-242],[-12,-242],[6,-243],[22,-245],[38,-251],[44,-253],[48,-259],[55,-263],[56,-269],[55,-278]];
const surya=[sunda.at(-1),[43,-279],[12,-281],[-29,-283],[-54,-285]];
const atas=[surya.at(-1),[-53,-273],[-46,-260],[-31,-249],[-24,-240],[-19,-226],[-15,-208],[-12,-190],[-11,-183]];
const baru=[atas.at(-1),[-8,-175],[0,-166],[16,-154],[28,-139],[40,-128]];
const vidaRoads=[sili,tirta,sunda,surya,atas,baru,[sili.at(-1),[-484,-195],[-478,-233]],[tirta[10],[-198,-208],[-185,-208],tirta.at(-1)],[tirta[12],[-206,-259],[-217,-309],[-224,-359]],[sunda[10],[56,-250],[67,-255],[70,-264],[64,-272],sunda.at(-1)],[sunda[12],[47,-270],[55,-278]],[tirta[5],[-351,-124],[-395,-121],[-445,-119],[-479,-120],sili.at(-1)]];
paths.push(...vidaRoads);widths.push(5.12,4.55,5.7,1.89,2.13,2.21,5,3.9,3.7,3.84,3.33,3.7);
const main5=survey([raya[2],raya[1],...sili]),lake5=survey(tirta),under5=survey(sunda),lane5=survey(surya),bridge5=survey(atas),new5=survey(baru);
const water5=[[-339,-161],[-310,-174],[-270,-189],[-241,-201],[-227,-210],[-226,-230],[-236,-259],[-250,-272],[-266,-270],[-260,-226],[-282,-213],[-302,-208],[-304,-181],[-335,-171]];
function deckHeight(z){return 5.28*clamp(Math.min((z+285)/34,(-183-z)/44),0,1)}
function distanceTo5(p,x,z){
 let d=Infinity;for(let i=1;i<p.length;i++)d=Math.min(d,distLine(x,z,...p[i-1],...p[i]));return d
}
function layer5(x,z,last=false){
 if(fusionActive108())return false;
 if(x< -61||x>1||z< -285||z> -183)return false;
 if(z< -253||z> -230)return distanceTo5(atas,x,z)<3.1;
 return last
}
function surface5(x,z,isTop){return level(z,x)+(!fusionActive108()&&isTop?deckHeight(z):0)}
function here5(){return !vehicle&&!auto&&feet81!==null?feet81:surface5(pos.x,pos.z,pos.deck)}
function location5(x,z){
 if(z< -115&&x> -570&&x<80){
 if(z< -275&&x> -58)return 'Surya Kencana';
 if(x< -482)return 'Siliwangi';
 if(x< -173)return 'Tirta Utama';
 if(x< -54||z< -229&&z> -258&&!pos.deck)return 'Sundapura';
 return 'Padurenan Baru'
 }
 return x< -455&&z<211?'Siliwangi':null
}
function bridgeModel(){
 // Sloped deck, abutments, girders, guardrails and centre pier.
 const stone=0xcac7ba;
 for(let i=1;i<atas.length;i++){
 let [x,z]=atas[i-1],[u,v]=atas[i],a=Math.atan2(v-z,u-x),normal=b=>[-sin(b),cos(b)];
 const joint=(j)=>{
 let l=atas[Math.max(0,j-1)],r=atas[Math.min(atas.length-1,j+1)];
 return normal(Math.atan2(r[1]-l[1],r[0]-l[0]))
 };
 let n=joint(i-1),m=joint(i),N=Math.ceil(Math.hypot(x-u,z-v)/1.86);
 function pt(t,k,dy=0,base=false){
 let Z=mix(z,v,t);return P(mix(x,u,t)+mix(n[0],m[0],t)*k,(base?0:deckHeight(Z))+.056+dy,Z+mix(n[1],m[1],t)*k)
 }
 for(let j=0;j<N;j++){
 let a=j/N,b=(j+1)/N,Z=mix(z,v,(a+b)*.5),open=Z> -252&&Z< -231;
 quad(pt(a,-2.4),pt(a,2.4),pt(b,2.4),pt(b,-2.4),0xb6aa95);
 quad(pt(a,-2.54,-.49),pt(a,2.54,-.49),pt(b,2.54,-.49),pt(b,-2.54,-.49),0x8d8776);
 for(let k of [-1,1]){
 const side=(d,h)=>pt(d,k*2.41,h);
 quad(side(a,0),side(b,0),side(b,-.51),side(a,-.51),stone);
 if(!open){
 let q=(t,d)=>pt(t,k*d,-.12,true);
 quad(side(a,-.08),side(b,-.08),q(b,3.89),q(a,3.89),0x857b68);
 quad(q(a,3.89),q(b,3.89),pt(b,k*9,0,true),pt(a,k*9,0,true),0x718646)
 }
 rod(side(a,0),side(a,.96),.063,.052,0x99a298,5);
 for(let h of [.12,.57,.93])rod(side(a,h),side(b,h),h<.2?.159:.046,h<.2?.159:.046,h<.2?stone:0xd4d6bd,5)
 }
 }
 }
 at(-24,-239.35);
 for(let k of [-1,1]){
 box(k*3.7,0,0,.58,4.98,.73,stone);
 box(k*3.7,4.53,0,.88,.41,13.62,stone);
 box(0,.03,k*6.63,9.4,4.84,.71,stone);
 box(0,4.47,k*6.63,13.2,.79,.91,stone);
 box(0,0,k*6.09,11,.2,.84,0xa6a496)
 }
 box(0,0,0,11,.34,.85,0x878275);box(0,4.56,0,10,.55,.72,stone);
 for(let k of [-1,1]){
 box(4.15*k,4.81,0,.51,.71,13.95,0xd7d5c9);
 for(let l of [-3.1,3.1]){
 rod(P(4.42*k,5.12,l),P(4.46*k,5.12,l),.34,.34,0xca4a37,12);
 rod(P(4.47*k,5.12,l),P(4.48*k,5.12,l),.26,.26,0xfff5db,12)
 }}
 at()
}
function vida(){
 seed=725;at();
 const chalk=0xeee9dc,slate=0x344844,green=0x28594f,stone=0xb6af9f;
 function set(r,s,k,turn=0){let [x,z,v]=r(s,k);at(x,z,v+turn)}
 function free(x,z,m){return !occupied(x,z,m)&&!segments.some(([a,b,c,d,w])=>distLine(x,z,a,b,c,d)<m+w)}
 function shrub(r,t,k,h){let [x,z]=r(t,k);if(free(x,z,.45))tree(x,z,h,h*.49)}
 function avenue(r,a,b,k,span=11){
 for(let t=a;t<b;t+=span)shrub(r,t,k+rn(-.18,.18),rn(6.7,10.7))
 }
 function pole(r,t,k,h=7){
 set(r,t,k);rod(P(0,0,0),P(0,h,0),.104,.068,0x6e7774,6);
 rod(P(0,h-.65,0),P(0,h+.36,2.46),.071,.042,0x737b75,4);
 box(0,h+.27,2.58,.33,.12,.78,0x989994);box(0,h+.245,2.58,.3,.032,.75,0xffedbf);at()
 }
 function banner(r,t,k,text,w,h,c){
 set(r,t,k,-1.13);
 for(let s of [-1,1])box(s*w*.36,0,0,.12,h+.71,.15,0x676966);
 box(0,h-1,0,w,2.69,.21,c);
 box(0,h-.82,.117,w*.9,.074,.02,0xd9a94c);
 panelText(text,0,h+.47,.13,Math.min(w/(text.length*4.75),.24),chalk);at()
 }
 function palm(r,t,k,h){
 let [x,z]=r(t,k);if(!free(x,z,.38))return;
 rod(P(x,0,z),P(x+.25,h,z),.22,.12,0x867253,7);
 for(let i=0;i<11;i++){
 let a=i*2.4,l=rn(2.3,3.85),b=rn(-.3,1.42),c=pick([0x52762c,0x5a7937,0x397034]);
 let p=(t,d)=>P(x+.25+cos(a)*l*t+sin(a)*d,h+sin(t*PI)*1.14-t*b,z+sin(a)*l*t-cos(a)*d);
 for(let j=0;j<5;j++){
 let u=j/5,v=u+.2;
 for(let s of [-1,1])quad(p(u,0),p(v,0),p(v,s*.43*sin(PI*v)),p(u,s*.43*sin(PI*u)),c,s===1?.88:1.1)
 }
 }
 }
 // Jalan Siliwangi. Batas gudang, ruko kecil dan bahu berdebu.
 edging(main5,227,361,-7.62,2.39,0xb7b6ac,'panel');
 avenue(main5,230,363,-6.79,12.96);avenue(main5,24,218,7.94,18);
 for(let t=202;t<365;t+=9.83)verandah(main5,t,12.04,9.39,8,pick([0xbfd0bc,0x9fafae,0xd3b48b]),t%2<1?'kiosk':'shed');
 for(let t=243;t<376;t+=36)verandah(main5,t,-21,32,20,0xcbc5bb,'shed');
 for(let t=138;t<376;t+=26){
 pole(main5,t,6.72);
 for(let h of [5,5.34,5.51]){
 let prev;
 for(let i=0;i<=7;i++){let [x,z]=main5(t-26+26*i/7,6.72),q=P(x,h-.56*sin(i*PI/7),z);if(i)rod(prev,q,.029,.029,dark,3);prev=q}
 }}
 for(let t of [113,216,292,352])banner(main5,t,7.26,t===352?'VIDA':'TOKO',3.29,4.45,0x863b28);
 // Split boulevard and white colonnade
 banner(lake5,11,-9,'VIDA',6.4,9,0x365150);
 for(let k of [-1,1])patch(lake5,10,128,5*k,.57,.053,0xa58c74);
 patch(lake5,15,126,-7.22,1.22,.056,0xb89d83);
 for(let t=27;t<=103;t+=4){
 set(lake5,t,-11.5);box(0,-.24,0,.54,4.7,.6,chalk);box(0,4,0,4.07,1.59,1.83,chalk);
 box(0,4.41,.93,4.06,.68,.032,0x839d99);box(0,5.52,0,4.1,.17,2.03,0xe8eae7);at()
 }
 for(let t=21;t<118;t+=10)palm(lake5,t,-8.86,rn(7.35,10.63));
 avenue(lake5,16,117,8,10);avenue(lake5,3,122,-22,7.4);avenue(lake5,11,110,24,8.2);
 // Face the glazed booth towards approaching traffic at the split.
 set(lake5,43,7.15);
 block(ox,oz,2.36,1.76,Math.atan2(si,co));
 box(0,-.16,0,2.36,1.13,1.76,0x8b5042);
 surfaceKind7=9;box(0,.97,0,2.19,1.55,1.71,0x526867);surfaceKind7=0;
 for(let s of [-1,1]){
  box(0,.93,s*.86,2.28,.07,.097,slate);
  box(0,.95,s*.86,.068,1.61,.085,slate);
  box(s*1.12,1,0,.081,1.58,.069,slate)
 }
 box(1.19,.18,0,.04,.69,1.14,0xede5d9);
 rod(P(1.216,.52,0),P(1.229,.52,0),.284,.284,0xb43f30,10);
 box(1.239,.464,0,.022,.115,.39,cream);
 for(let i of [-1,1])for(let j of [-1,1])box(i*1.11,.9,j*.86,.12,1.73,.11,slate);
 box(0,2.52,0,2.91,.18,2.29,slate);at();
 for(let t=10;t<286;t+=29)pole(lake5,t,t<122?6:-5.36,7.9);
 plants(lake5,19,102,-6,.93,.37);
 // Shoreline, low ripples and walking path
 groundPass=true;const hub=P(-273,.045,-205);
 for(let i=0;i<water5.length;i++){
 const [x,z]=water5[i],[u,v]=water5[(i+1)%water5.length];
 tri(hub,P(x,.045,z),P(u,.045,v),0x599894);
 for(let k=0;k<8;k++){
 let f=rn(.14,.93),p=rn(0,1),a=mix(-273,mix(x,u,p),f),b=mix(-205,mix(z,v,p),f);
 line([a-1,b],[a+rn(.1,1.63),b],.049,.067,pick([0x81b4aa,0x72aaa1,0x4e8f8c]))
 }}
 groundPass=false;patch(lake5,124,286,-7.4,1.02,.047,0xc5ad8e);
 avenue(lake5,122,285,-5.53,11.2);
 for(let t=144;t<268;t+=17)palm(lake5,t,-9.13,8.3);
 for(let i=0;i<45;i++)tree(rn(-387,-239),rn(-308,-276),rn(7,14),rn(3.44,6.6));
 at(-308,-230,-.36);box(0,0,0,39,.1,22,0x478147);
 for(let i of [-1,1]){
 box(0,.103,i*10,36,.01,.18,chalk);box(i*18,.103,0,.18,.01,20,chalk);
 for(let j=-18;j<=18;j+=6)box(j,0,i*10.6,.092,4.3,.092,slate);
 box(0,4.14,i*10.6,36,.074,.076,slate);
 for(let j of [-1,1])box(18*i,0,j*2.22,.11,2.51,.11,chalk);
 box(18*i,2.47,0,.11,.11,4.54,chalk)
 }at();
 // Cafe terrace, arches, umbrellas, parking stripes and cones
 patch(lake5,165,266,10,5.15,.038,0x978c79);
 for(let t=166;t<264;t+=3.4){
 set(lake5,t,8.19,.19);box(0,.06,0,.058,.016,6.22,0xe2dacf);
 if(t>180&&t<252&&rand()<.77){at(ox+1,oz,Math.atan2(si,co)+PI);car6(pick([chalk,0x3d464a,0xc4b9a2,0x633e38]),4,false,false)}
 at();set(lake5,t,5.03);box(0,.04,0,.42,.06,.42,0xd9511e);rod(P(0,.1,0),P(0,.79,0),.187,.043,0xf36421,6);rod(P(0,.37,0),P(0,.49,0),.143,.12,chalk,6);at()
 }
 for(let t of [247]){
 set(lake5,t,25);box(0,-.41,0,25,8.09,14,chalk);box(0,7.64,0,25.4,.38,14.4,0xb58a65);
 for(let j=-10;j<=10;j+=5){
 box(j,4.67,7,3.21,2.18,.1,glass);box(j,.08,7.01,3.52,2.01,.12,glass);
 for(let i=0;i<10;i++){let f=n=>P(j+1.76*cos(n*PI/10),2.08+1.76*sin(n*PI/10),7.08);
 tri(P(j,2.08,7.08),f(i),f(i+1),glass)}
 box(j,1.15,7.1,.064,2.44,.08,0xb79462);
 }
 box(0,4.14,7.35,25.2,.18,1.27,chalk);
 for(let j of [-9,-3,3,9]){
 rod(P(j,0,11.2),P(j,2.86,11.2),.051,.05,timber);
 rod(P(j,2.51,11.2),P(j,3.11,11.2),2.14,.094,0x435366,8);
 box(j,.91,11.2,1.45,.13,.94,timber);
 for(let k of [-1,1])box(j+k,.04,11.2,.51,.54,.6,timber)
 }at()
 }
 cafe6();
 plants(lake5,165,261,13.1,1,.82);avenue(lake5,134,286,13.94,15);
 // Turn into Sundapura. Unfinished multi-storey concrete frame.
 for(let t of [6,27,45,62,76,94,107])shrub(under5,t,-7.01,9);
 avenue(under5,4,107,7.24,10);avenue(under5,7,109,24,7.22);
 for(let j=0;j<123;j++){
 let [x,z]=under5(rn(0,115),rn(9,56));if(free(x,z,1.55))blob(x,.24,z,1.73,rn(.53,1.43),1.76,pick([0x62863e,0x839843,0x749645]),6)
 }
 set(under5,59,-26);for(let t=0;t<=4;t++)box(0,t*3.94,0,78,.39,23,0xaaa498);
 for(let i=-38;i<=38;i+=6.32)for(let z of [-10.5,0,10.5])box(i,.14,z,.66,16.41,.66,0x979186);
 at();edging(under5,13,107,-10.55,2.22,0xc6c8bf,'panel');
 for(let r of [under5,lane5,new5])for(let t=4;t<(r===under5?108:r===lane5?95:61);t+=23)pole(r,t,r===under5?6.43:2.69,6.2);
 // Retaining walls and bridge
 for(let k of [-1,1]){
 edging(under5,105,131,k*7.61,3.82,0x978c7d,'panel');
 edging(under5,157,171,k*7.38,2.35,0x958e7e);
 avenue(under5,165,203,k*7.53,10);
 }
 bridgeModel();
 // The narrow road back from the roundabout.
 edging(lane5,5,82,2.32,1.89,0x938d7d,'panel');edging(lane5,9,50,-2.64,1.63,0xabb29c);
 for(let t of [15,38,59,70,82])shrub(lane5,t,4.51,8.57);
 for(let t=2;t<=4;t++)verandah(lane5,t*10,-8.94,9.56,7.5,0xafa89a,'gable');
 verandah(lane5,92,-9.7,9.4,8,0xe5cfad,'gable');
 for(let i=0;i<3;i++)verandah(lane5,16+i*12,11,8,7,0xd2c4b8,i===1?'kiosk':'gable');
 for(let t of [5,15,28,52,74])shrub(lane5,t,-4.51,7.11);
 avenue(bridge5,6,31,6.31,8);avenue(bridge5,77,106,-5.48,9);
 avenue(new5,0,66,-4.14,8.4);avenue(new5,8,63,4.67,12.4);
 edging(new5,16,71,-2.72,1.22,0x999689,'panel');
 for(let t of [8,17,35,46,56])verandah(new5,t,8.68,7.66,6.9,pick([chalk,0xb4b1a2,0xd3bc93]),'gable');
 for(let t of [12,19,33,39,57])banana(...new5(t,-5).slice(0,2),4.37);
 for(let t of [17,28,34,42,48,56]){set(new5,t,-11.89);car6(pick([chalk,slate,stone]),4,false,false);at()}
 for(let r of [lake5,under5,lane5,new5]){
 for(let i=0;i<72;i++){
 let t=rn(0,r===lake5?322:r===under5?210:112),k=rn(19,83)*pick([-1,1]);
 let [x,z]=r(t,k);
 if(!free(x,z,4)||x>-373&&x< -223&&z< -153&&z> -276||x> -145&&x< -60&&z< -230||z> -106&&x> -110||x> -367&&x< -216&&z< -99&&z> -165)continue;
 tree(x,z,rn(6,14),rn(3,6))
 }}
 at()
 // Green verges, nursery trees and urban backdrop beyond the two roundabouts.
 function grove5(x,z,w,h,n){
 for(let i=0;i<n;i++){
 let u=x+rn(-w,w),v=z+rn(-h,h);
 if(!free(u,v,2)||u> -336&&u< -225&&v< -162&&v> -274)continue;
 let H=rn(5.94,11.91);tree(u,v,H,rn(2.9,5.4));
 blob(u,.59,v,1.84,rn(.9,1.6),1.95,pick([0x5c7436,0x668e42,0x446434]),5)
 }}
 for(let g of [[-375,-185,33,28,61],[-431,-110,52,8,25],[-420,-158,52,10,42],[-191,-250,31,20,42],[-207,-178,31,17,32],[-144,-163,31,25,37],[75,-257,32,42,73],[21,-218,22,13,23],[-55,-290,22,11,37],[-10,-309,39,14,35],[29,-180,31,17,28],[9,-121,18,14,21],[53,-140,11,23,26],[-45,-201,17,14,23],[-74,-255,11,9,15]])grove5(...g);
 for(let [x,z] of [[-211,-217],[-191,-217],[60,-262],[-183,-206],[-217,-194],[-173,-237],[38,-269]]){
 if(free(x,z,1.05))tree(x,z,9.7,5.1)
 }
 for(let s of [12,25,38,58,81])shrub(lane5,s,-3.51,8.14);
 for(let s of [5,12,31,48,62,72,85])shrub(lane5,s,3.9,7.04);
 for(let s of [249,262,279,284,293])shrub(lake5,s,-7.1,9.37);
 for(let s of [274,284,303])shrub(lake5,s,7.84,10.68);
 for(let s of [195,210,223,233])shrub(under5,s,8.19,7.65);
 for(let s of [165,184,189,198,204])shrub(under5,s,-7.3,7.27);
 plants(lane5,9,69,-2.09,1.13,.79);plants(lane5,61,98,3.03,1.1,.9);
 plants(new5,10,57,-3.16,1.36,.94);plants(bridge5,84,112,4,1.41,1);
 for(let t of [181,190,201,209,222,232])verandah(under5,t,13,7.2,8,pick([chalk,0x96714f,0x9da7a2]),t===209?'kiosk':'gable');
 for(let t of [3,16,28,43,59,73,86,98,112]){
 let [x,z]=lane5(t,24);
 if(free(x,z,5.8))verandah(lane5,t,24,11.6,10.59,0xd6c2a7,'gable')
 }
 for(let t of [9,21,33,46])verandah(new5,t,-25.1,11,9,0xa8b8b9,'shed');
 // Posts, chevrons and traffic islands
 function island5(x,z,R){
 rod(P(x,.06,z),P(x,.23,z),R,R,0xc2b7a3,20);
 rod(P(x,.234,z),P(x,.26,z),R-.29,R-.29,0x81944b,20);
 for(let i=0;i<14;i++)blob(x+cos(i*.449)*(R-.77),.49,z+sin(i*.449)*(R-.77),.83,.48,.87,pick([0x53813c,0x779b44,0x62883a]),6)
 }
 island5(-190,-217,4.72);island5(59,-261,3.32);
 for(let [x,z,a] of [[-202,-214,-1.2],[46,-263,-1.08]]){
 at(x,z,a);box(0,0,0,.085,1.82,.085,slate);box(0,1.31,0,1.26,.71,.08,0xe8ba3b);
 for(let i of [-1,1])for(let k of [-1,1])rod(P(i*.242-.15,1.67,.061),P(i*.242+.12,1.67+k*.25,.061),.061,.061,slate,4);at()
 }
 // Contain sloping earth all the way to the abutments without intruding on the lower carriageway.
 for(let k of [-1,1]){
 for(let i=0;i<25;i++){
 let z=-239.35+k*(7.2+i*.8),x=k<0?-24+(z+240)*1.03:-24+(z+240)*.31;
 let h=deckHeight(z);
 at(x,z);box(0,-.06,0,8.5,Math.max(.1,h-.39),.855,0x908979);
 for(let j of [-1,1])blob(j*5,h*.3,0,1.26,h*.38+.34,.93,0x628344,5);
 at()
 }}
 for(let k of [-1,1]){
 at(-24,-239.35+k*6.77);box(0,-.05,0,13.3,4.79,.7,chalk);
 for(let i=-6;i<=6;i+=3)box(i,0,0,.56,4.86,1.04,stone);
 at()
 }
 for(let t=0;t<4;t++){
 set(lane5,5+t*2.26,3.57);
 box(0,.1,0,1.8,.91,.88,timber);box(0,1,0,1.74,.8,.83,0x598d98);
 for(let k of [-1,1])box(k*.86,.11,0,.08,2.12,.08,slate);
 box(0,2.17,0,2.08,.13,1.45,pick([0x38669a,0x308882,0xc25a3a]));at()
 }
 for(let t of [36,69,105,144,222,263,306]){
 let [x,z]=lake5(t,-5.68);
 if(free(x,z,.55)){set(lake5,t,-5.68,-1.07);box(0,0,0,.068,3.6,.12,dark);box(0,.68,0,1.21,2.72,.12,green);panelText('VIDA',0,2.32,.071,.061,cream);box(0,1,.07,.93,.12,.031,0xe3bd72);at()}
 }

 // Trees, shaded seating and a low cafe on the far side of the pond.
 for(let i=0;i<22;i++){
 let x=-328+rn(-8,16),z=rn(-211,-181);tree(x,z,rn(5,9.5),rn(2.41,4.8))
 }
 for(let i=0;i<12;i++)tree(-288+i*4.5,-248+rn(-2,2),rn(6,12),rn(2.62,5.38));
 at(-316,-195,.22);
 box(0,0,0,20,.36,12,0xbca679);box(0,.3,-2,18,3.58,7,0x57493b);
 box(0,.85,1.53,16,2.48,.14,0x38636a);
 for(let j=-8;j<=8;j+=4)box(j,.32,4.78,.22,3.38,.21,timber);
 roof(21,13,3.7,2.51,0x795544);at();
 for(let i=0;i<14;i++){
 let [x,z]=lake5(164+i*8,-10.34);
 for(let j of [-1,1]){at(x+j*.78,z);blob(0,.215,0,.87,.383,.59,pick([0x5f8943,0x6b8a39,0x5a7638]),6);at()}
 }
 // Deep roadside canopy and background stalls, past the junction with the alley.
 let end=survey([[40,-128],[46,-120],[70,-88],[88,-65]]);
 for(let k of [-1,1]){avenue(end,4,58,k*4.56,8.3);for(let s of [16,25,37,46,56])verandah(end,s,k*10.75,7.68,7.8,pick([0xaaba95,0xe7ceb4,0xd6d1b8]),s===37?'kiosk':'gable')}
 for(let s of [36,52,60,70,76])shrub(new5,s,-3.88,8.61);
 at()
}
