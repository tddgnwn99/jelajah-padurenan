'use strict';
// Koridor barat. Sumbu lokal mengikuti gang di depan K Teknik.
const saba=[[-108,122],[-111,123],[-114,126],[-118,133],[-124,146],[-129,154],[-133,158],[-141,162],[-153,166],[-161,172],[-168,180],[-175,184],[-184,188],[-193,192],[-201,195],[-207,198],[-210.6,201],[-211.7,206],[-211.4,217],[-212.7,233],[-212,254],[-212,266]];
const kampung=[[-212,266],[-232,268.1],[-248,269],[-268,270.3],[-280,272],[-300,274],[-314,275],[-336,276.5],[-355,276.5],[-367,277.2],[-382,279.4],[-404,282],[-421,282],[-437,283],[-451,283],[-468,285.6],[-479,287]];
const simpang=[[-479,287],[-492,286],[-497,284.5],[-500.4,281.8],[-505.1,275.6],[-513,261],[-514.2,256],[-515,240],[-515.3,232],[-517,228],[-534,228.7],[-563,229],[-588,230]];
const raya=[[-528,90],[-549,145],[-588,230],[-593,241],[-604,261],[-617,285],[-625,301],[-630,312],[-632,318],[-634,328],[-636,362],[-631,461]];
const selatan=[[-479,287],[-480,366],[-516,369],[-585,362],[-636,362]];
const timur=[[-212,266],[-164,271],[-118,279],[-84,288],[34,288],[141,297]];
const bypass=[[-54,120],[-61,148],[-56,185],[-66,213],[-87,214],[-115,214],[-118,279]];
paths.push(saba,kampung,simpang,raya,selatan,timur,bypass);
const widths=[1.13,1.21,1.35,4.8,1.45,1.63,1.06];
const schoolRoad=[...paths[0].slice(0,8).reverse(),...paths[2].slice(0,12).reverse(),...saba.slice(1),...kampung.slice(1),...simpang.slice(1),...raya.slice(3,9)];
function boulevard(a,b,w){
 let dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);dx/=len;dz/=len;
 const v=(l,k)=>[a[0]+l*dx+k*dz,a[1]+l*dz-k*dx];
 for(let k of [-w+.23,w-.23])line(v(0,k),v(len,k),.067,.048,0xfaf0cd);
 for(let l=0;l<len;l+=7)line(v(l,0),v(Math.min(l+3.8,len),0),.078,.048,0xffefcd);
 for(let k of [-1,1])line(v(0,k*(w+1.5)),v(len,k*(w+1.5)),1.53,.022,0xb69f86)
}
function panelText(word,x,y,z,size,c){
 const glyph={Q:'25573',X:'55255',Z:'71247','0':'75557','1':'26227','3':'71717','4':'55711','5':'74717','6':'74757','7':'71122','8':'75757','.':'00002','9':'75717','2':'71747',C:'74447',F:'74644',V:'55552',Y:'55222',G:'74557',A:'25755',B:'65656',D:'65556',E:'74747',H:'55755',I:'72227',J:'71152',K:'55655',L:'44447',M:'57755',N:'57775',O:'25552',P:'65644',R:'65655',S:'74217',T:'72222',U:'55557',W:'55775','-':'00700'};
 for(let n=0;n<word.length;n++){
 let a=glyph[word[n]];if(!a)continue;
 for(let k=0;k<5;k++)for(let j=0;j<3;j++)if(a[k]&(4>>j)){
 let X=x+size*((n-word.length/2)*4+j+.5),Y=y+size*(1.5-k);
 quad(P(X,Y,z),P(X+size,Y,z),P(X+size,Y+size,z),P(X,Y+size,z),c)
 }}
}
function campus(){
 const coral=0xe44a55,teal=0x239bc0,rail=0x353636,ivory=0xffda87;
 at(-632,318,-PI/2);
 box(3,-.04,-30,32,.115,45,0xb8aea0);box(0,.012,-5,6,.063,8,0xc9b99d);
 for(let s of [-1,1]){
 let len=s>0?16:8,X=s*(len/2+3);
 box(X,0,-8.6,len,.98,.29,coral);
 block(-623.4,318+X,len,.3,-PI/2);
 for(let i=0;i<len;i+=.21)box(s*(3+i),.93,-8.6,.044,1.24,.047,rail);
 for(let h of [1.08,1.96])box(X,h,-8.6,len,.067,.09,rail);
 box(3*s,.03,-8.6,.83,5.54,.87,coral);
 for(let i=0;i<3;i++)box(3*s,3.95+i*.34,-8.6,.91,.11,.94,cream);
 for(let i=0;i<8;i++)box(s*(2.55+i*.135),.07,-8.46,.056,2.24,.07,rail);
 for(let h of [.18,2.19])box(3*s,h,-8.46,1.05,.08,.11,rail);
 }
 for(let i=0;i<18;i++){
 let pt=(j,y,z)=>P(-3.66+j*7.32/18,4.278+.52*sin(j*PI/18)+y,z);
 quad(pt(i,0,-8.23),pt(i+1,0,-8.23),pt(i+1,.676,-8.23),pt(i,.676,-8.23),0xc7464b);
 quad(pt(i,.676,-8.12),pt(i+1,.676,-8.12),pt(i+1,.676,-9.19),pt(i,.676,-9.19),cream);
 rod(pt(i,.676,-8.12),pt(i+1,.676,-8.12),.063,.063,cream,5)
 }
 panelText('AL-MUHTADIN',0,5.046,-8.21,.085,0xfff5cf);
 for(let [x,t] of [[5.47,'SMK AL-MUHTADIN'],[10,'MI AL-MUHTADIN'],[14.6,'MTS AL-MUHTADIN']]){
 box(x,2.39,-8.58,4.21,1.08,.16,0xfffae9);
 for(let s of [-1,1])box(x+s*1.67,1.33,-8.63,.064,2.28,.081,rail);
 panelText(t,x,2.96,-8.486,.062,0x203c51);
 box(x,2.61,-8.49,2.72,.053,.04,teal);
 }
 at();
 function wing(x,z,r,w,d,floors){
 at(x,z,r);block(x,z,w,d,r);let f=d/2;
 const room=reborn1012&&x===-601&&z===309;
 if(room)roomShell15('Ruang kelas',8,d,3.32*floors,ivory,-12);
 else box(0,0,0,w,3.32*floors,d,ivory);
 for(let i=0;i<=floors;i++){
 let y=3.32*i;
 box(0,y,1,w+.69,i?.53:.21,d+2.66,teal);
 if(i===floors)break;
 for(let X=-w/2;X<=w/2+.01;X+=4){
 box(X,y,f+1.9,.27,3.4,.27,0x237f9e);
 box(X,y,-f,.27,3.4,.18,teal);
 if(X>=w/2)break;
 if(room&&!i&&X< -8)continue;
 box(X+1,y+.35,f,.98,2.24,.11,0x753d2c);
 box(X+2.8,y+1.24,f,1.66,1.36,.13,0x364753);
 box(X+2.8,y+1.23,f+.08,.064,1.43,.07,cream);
 box(X+2,y+2.1,-f,1.17,.56,.07,0x526866)
 }
 if(i){box(0,y+1.41,f+1.94,w,.075,.1,cream);for(let X=-w/2;X<w/2;X+=.29)box(X,y+.51,f+1.94,.045,.9,.049,cream)}
 }
 for(let s of [-1,1])box(w/2*s,0,0,.17,floors*3.32,d*.11,teal);
 at()
 }
 wing(-601,333,PI,32,7,3);wing(-601,309,0,32,6,2);wing(-580,321,-PI/2,28,7,3);
 for(let i=0;i<5;i++)plant(-616+i*6,329,1.5);
 for(let x of [-612,-592])for(let s of [-1,1])box(x,.078,321+s*3,.08,.017,1,cream);
 for(let s of [-1,1])box(-602,.078,321+s*3.5,20,.018,.069,cream);
 rod(P(-610,0,316),P(-610,9,316),.075,.046,0xdadad1);
 box(-609.11,8.44,316,1.8,.53,.06,0xdf292f);box(-609.11,7.91,316,1.8,.53,.06,0xffffff);
 tree(-623,306,8,4);tree(-625,338,9,4.3);
}
function inSchool(x,z){return x>-627&&x< -572&&z>302&&z<340}
function mosqueSite81(x,z){return x< -635&&x> -674&&z>299&&z<338}
function west(){
 campus();
 const colors=[0xf4dbb1,0xe6ac77,0xb0cfa3,0x81cabe,0xe8bc99,0xd3ccc0,0xb7b4ab,0xffda8f];
 let ordinal15=0;
 function shop(x,z,r,w,h){
 let f=3.6,c=pick(colors),roofCol=pick([0x924f37,0xaa583b,0x876a54,0x8d9691]);
 at(x,z,r);block(x,z,w,7.2,r);
 const site=reborn1012&&[3,12,21,27].indexOf(++ordinal15);
 if(site!==false&&site>=0)roomShell15(['MINI MART','GARASI','KEDAI','POM MINI'][site],w,7.2,h,c);
 else box(0,-.47,0,w,h+.47,7.2,c);
 for(let s of [-1,1]){
 let u=w*.54;quad(P(-u,h,s*4),P(u,h,s*4),P(u,h+1.38,0),P(-u,h+1.38,0),roofCol,s===1?1.08:.86);
 tri(P(s*w*.5,h,-3.6),P(s*w*.5,h,3.6),P(s*w*.5,h+1.38,0),c);
 }
 if(h>5)for(let s of [-1,1])box(w*s*.221,h-2.05,f,1.6,1.29,.1,glass);
 let sale=rand()<.48,accent=pick([0xe05032,0x37858c,0xf2b546,0x3871a4,0x44835c]);
 box(0,.01,f+.58,w,.22,1.29,0xb2a08c);
 if(site!==false&&site>=0){
  // Retain the original seeded sequence for every subsequent lot.
  if(sale)for(let i=0;i<6;i++){rn(.12,.48);pick(colors)}
  at();return
 }
 if(sale){
 box(0,.22,f,w*.82,2.35,.14,0x463e33);box(0,.23,f+.38,w*.58,.81,.52,accent);
 for(let i=0;i<6;i++)box(w*(i-2.5)*.085,1.07,f+.4,.31,rn(.12,.48),.31,pick(colors));
 box(0,2.7,f+1.38,w,.59,.13,accent);box(0,2.87,f+1.46,w*.61,.18,.04,cream)
 }else{
 box(-1.1,.21,f,1.29,2.35,.16,timber);box(1.36,1.03,f,1.78,1.36,.12,glass);box(1.36,1.01,f+.08,.09,1.4,.09,cream)
 }
 for(let s of [-1,1])box(s*(w*.5-.22),.19,f+1.19,.11,2.55,.11,dark);
 quad(P(-w/2,3.03,f),P(w/2,3.03,f),P(w/2,2.67,f+1.53),P(-w/2,2.67,f+1.53),sale?accent:roofCol);
 at()
 }
 function grove(x,z,h){
 rod(P(x,0,z),P(x,h*.78,z),.17,.09,0x76563b,5);
 for(let s of [-1,1])blob(x+s*h*.14,h*(.83+s*.08),z,h*.36,h*.35,h*.38,pick([0x548442,0x7a9e41,0x548939,0x65964b]),6)
 }
 paths.slice(7,14).forEach((p,j)=>{
 if(j<3)return;let w=widths[j],prev=null;
 p.slice(1).forEach(([X,Z],i)=>{
 let [a,b]=p[i],len=Math.hypot(X-a,Z-b),dx=(X-a)/len,dz=(Z-b)/len;
 const point=(l,m)=>[a+dx*l+dz*m,b+dz*l-dx*m];
 for(let side of [-1,1]){
 for(let l=4;l<len;l+=9.8){
 let [x,z]=point(l,side*(w+rn(6.4,7.65)));
 if(mosqueSite81(x,z)||inSchool(x,z)||occupied(x,z,4.61)||segments.some(([a,b,c,d,u])=>distLine(x,z,a,b,c,d)<u+4.9))continue;
 if((j===0&&side===1)||(rand()<.18))grove(x,z,rn(5,10));
 else shop(x,z,Math.atan2(-side*dz,side*dx),rn(6.7,8.97),rand()<.18?6.57:rn(3.18,4.02))
 }
 for(let l=2;l<len;l+=11.5){
 let [x,z]=point(l,side*(w+2.2));
 if(mosqueSite81(x,z)||inSchool(x,z)||segments.some(([a,b,c,d,u])=>distLine(x,z,a,b,c,d)<u+1))continue;
 if(rand()<.35)grove(x,z,rn(5,9));else if(rand()<.48)plant(x,z,rn(.68,1.42));
 }
 }
 for(let l=1;l<len;l+=24){
 let [x,z]=point(l,w+1.56);if(j===3&&abs(z-318)<6||mosqueSite81(x,z))continue;
 if(segments.some(([a,b,c,d,u])=>distLine(x,z,a,b,c,d)<u+.52))continue;
 rod(P(x,0,z),P(x,7,z),.128,.085,0x71675e,5);
 if(prev)for(let m of [-.18,.18]){
 let q=P(x+m,6.62,z);
 for(let k=1;k<=4;k++){
 let v=k/4,t=P(mix(x,prev[0],v)+m,6.62-.58*sin(v*PI),mix(z,prev[1],v));
 rod(q,t,.02,.02,0x35363a,3);q=t
 }}
 prev=[x,z]
 }
 })
 });
 for(let i=0;i<520;i++){
 let x=rn(-716,-74),z=rn(48,453);
 if(!(x>-308&&x< -90&&z<208)&&!mosqueSite81(x,z)&&!inSchool(x,z)&&!occupied(x,z,2)&&!segments.some(([a,b,c,d,w])=>distLine(x,z,a,b,c,d)<w+6))grove(x,z,rn(4,12))
 }
 
}

// Jl. Siliwangi, looking across from the school. Dimensions are visual estimates.
function mosque81(){
 const ivory=0xffedc9,sand=0xe5c494,gold=0xcf9648,bronze=0x805638,ink=0x28323a,green=0x19554c;
 const r=1.32;
 at(-655,316,r);
 function solid(x,z,w,d){
  const p=P(x,0,z);block(p[0],p[2],w,d,r)
 }
 function arch(x,y,z,w,h,trim,fill){
  const dot=(i,k)=>P(x+cos(i*PI/16)*(w+k),y+sin(i*PI/16)*(h+k),z);
  for(let i=0;i<16;i++){
   quad(dot(i,0),dot(i+1,0),dot(i+1,.13),dot(i,.13),trim);
   if(fill)tri(P(x,y,z),dot(i,0),dot(i+1,0),fill)
  }
 }
 function dome(x,y,z,rise,width){
  let prev=width;
  for(let i=1;i<=9;i++){
   let t=i*PI/18,u=(i-1)*PI/18,next=width*cos(t);
   rod(P(x,y+rise*sin(u),z),P(x,y+rise*sin(t),z),prev,next,i<3?gold:0xefbe65,24);
   prev=next
  }
  rod(P(x,y+rise,z),P(x,y+rise+1.65,z),.075,.024,bronze);
  for(let i=0;i<3;i++)oval(x,y+rise+.14+i*.31,z,.18-i*.043,.17-i*.036,.18-i*.043,bronze,8)
 }
 box(0,-.17,1.8,26,.26,25,0xc8b59a);
 box(0,4,-1,23.5,4.58,16,ivory);
 for(const [x,z,w,d] of [[0,-8.93,23.5,.16],[11.68,-1,.15,16],[-11.68,-1,.15,16],[-6.51,7,10.49,.16],[6.51,7,10.49,.16]]){
  box(x,0,z,w,4.02,d,ivory);solid(x,z,w,d)
 }
 box(0,.09,-1,23.4,.11,16,green);
 near102(-655,316,()=>{
  at(-655,316,r);
  for(let j=-6;j<=5;j++)box(0,.202,j*1.21,23.2,.012,.033,0xe0bf79);
  for(let k of [-1,1]){
   box(k*2.15,.2,-8.63,.34,3.69,.56,sand);
   for(let z of [-4,3])box(k*6.61,.2,z,.36,3.8,.36,sand)
  }
  box(0,.21,-8.76,3.81,2.38,.13,green);arch(0,2.58,-8.68,1.93,1.18,gold,green);
  for(let i=-2;i<3;i++)box(i*4,3.88,-.87,1.61,.067,.25,0xfff1ac)
 });
 box(0,.08,8.68,23.8,.21,3.54,sand);
 for(let [y,w,d,h,c] of [[3.96,24.1,19.7,.39,sand],[4.35,24.3,19.9,.1,gold],[8.3,24.8,20,.35,sand],[8.65,25.2,20.5,.12,gold],[8.77,25.6,20.8,.13,ivory],[8.9,18.7,16,.52,ivory],[9.42,19.2,16.4,.22,gold]])box(0,y,0,w,h,d,c);
 dome(0,9.63,2.4,4.46,4.75);
 box(0,4.39,8.22,23.7,3.94,3.04,ivory);
 for(let i=-3;i<=3;i++){
  const x=i*3.32;
  if(i!==0)box(x,.29,7.04,2.73,3.09,.14,ink);
  if(i!==0)box(x,.3,7.14,.09,3,.08,bronze);
  arch(x,2.61,9.86,1.42,1.32,gold);
  if(abs(i)>1){
   for(let j=-1;j<=1;j++){
    box(x+j*.71,5.22,9.78,.74,1.58,.11,ink);
    box(x+j*.71,5.36,9.851,.55,1.32,.04,0x425260)
   }
   arch(x,6.76,9.83,.35,.56,ink,ink)
  }
 }
 for(let i=0;i<=7;i++){
  let x=(i-3.5)*3.32;
  box(x,.28,9.66,.47,3.69,.5,sand);solid(x,9.66,.47,.5);
  box(x,.28,9.66,.65,.54,.62,bronze);box(x,2.5,9.66,.63,.21,.61,gold);
  box(x,4.42,9.7,.31,3.86,.23,sand)
 }
 box(0,4.42,9.92,9.73,3.85,.33,sand);
 arch(0,4.51,10.12,2.74,2.18,gold,ivory);
 panelText('MASJID AL-IKHLAS',0,7.55,10.11,.123,ink);
 // Recessed entrance, gilded arch and green ironwork.
 for(let s of [-1,1]){
  box(s*3.64,0,13.4,.81,6.7,.8,sand);solid(s*3.64,13.4,.81,.8);
  box(s*3.64,.1,13.4,1,1,.94,bronze);
  box(s*3.64,1.1,13.4,.97,.14,1,gold);
  for(let i=0;i<=5;i++){
   let x=s*(4+i*1.8);
   box(x,0,13.5,.31,1.75,.31,green);box(x,1.74,13.5,.42,.09,.42,sand);
   if(i<5){
    box(x+.9*s,0,13.5,1.8,.32,.23,ivory);
    box(x+.9*s,1.32,13.5,1.8,.055,.061,green);
    for(let j=1;j<9;j++)box(x+.2*s*j,.31,13.5,.031,1.16,.031,green)
   }
  }
  for(let i=0;i<3;i++)blob(s*(6+i*2.4),.87,12.28,1.2,.95,1.17,0x538343,7)
 }
 box(0,5.67,13.4,7.31,.96,.46,sand);box(0,6.62,13.4,8.5,.19,1.06,gold);
 box(0,5.91,13.7,6.37,.48,.05,green);panelText('AL-IKHLAS',0,6.15,13.74,.067,ivory);
 arch(0,2.22,13.74,3.22,3.38,gold);
 for(let i=0;i<24;i++){
  const edge=(j,top)=>P(3.3*cos(PI*j/24),top?5.75:2.22+3.47*sin(PI*j/24),13.655);
  quad(edge(i,0),edge(i+1,0),edge(i+1,1),edge(i,1),i%2?sand:0xe2ba94)
 }
 // Square minaret with stepped cornices and octagonal lantern.
 const x=-12.05,z=8.31;
 solid(x,z,3.75,3.75);
 box(x,0,z,3.75,18,3.75,ivory);
 for(let y of [0,4.3,8.2,12.1,17.6]){
  box(x,y,z,4.12,.2,4.12,gold);box(x,y+.2,z,4.28,.23,4.28,sand);
  if(y<16){
   box(x,y+1.2,z+1.9,1,1.62,.08,ink);arch(x,y+2.82,z+1.95,.5,.62,gold,ink);
   for(let s of [-1,1])box(x+s*1.89,y+1.2,z,.08,1.86,1,ink)
  }
 }
 rod(P(x,18,z),P(x,20.63,z),1.8,1.68,ivory,8);
 for(let i=0;i<8;i++){
  let a=(i+.5)*PI/4;
  rod(P(x+1.66*cos(a),18.45,z+1.66*sin(a)),P(x+1.62*cos(a),20.2,z+1.62*sin(a)),.21,.18,ink,6)
 }
 rod(P(x,20.56,z),P(x,20.9,z),1.95,1.94,gold,8);dome(x,20.89,z,1.76,1.79);
 at()
}
