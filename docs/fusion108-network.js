'use strict';
/* Candidate V10.8 fusion source layer. No initialization or activation on script load.
 * Exact authored core remains authoritative. OSM road alignment, estimated widths and
 * coarse DSM outside are not a survey. No automatic invented route connectors. */
(function(root){
 const SIZE=256,RADIUS=5000,BOUND=typeof reborn1012!=='undefined'&&reborn1012?core1012:{x0:-960,x1:640,z0:-640,z1:760},BLEND=40;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),hypot=Math.hypot,key=(x,z)=>x+':'+z;
 const insideCore=(x,z)=>x>=BOUND.x0&&x<=BOUND.x1&&z>=BOUND.z0&&z<=BOUND.z1;
 const within=(x,z,r=0)=>Number.isFinite(x+z+r)&&r>=0&&hypot(x,z)+r<=RADIUS;
 const usable=e=>(e.flags&12)===0,forward=e=>(e.flags&2)===0,backward=e=>(e.flags&1)===0;
 function clip(e,x0,z0,x1,z1){let a=0,b=1;for(const [p,q] of [[-e.dx,e.ax-x0],[e.dx,x1-e.ax],[-e.dz,e.az-z0],[e.dz,z1-e.az]]){if(Math.abs(p)<1e-12){if(q<0)return null}else{const r=q/p;if(p<0)a=Math.max(a,r);else b=Math.min(b,r);if(a>b)return null}}return [a,b]}
 function edgeCore(e){return clip(e,BOUND.x0,BOUND.z0,BOUND.x1,BOUND.z1)!==null}
 function project(e,x,z){const t=clamp(((x-e.ax)*e.dx+(z-e.az)*e.dz)/(e.length*e.length),0,1),X=e.ax+e.dx*t,Z=e.az+e.dz*t;return {e,t,x:X,z:Z,d:hypot(X-x,Z-z)}}
 function parseNetwork(raw){
  if(raw?.format!=='padurenan-road-network-v1'||raw.radius!==RADIUS||!Number.isFinite(raw.scale)||raw.scale<=0||!Array.isArray(raw.nodes)||!Array.isArray(raw.edges)||!Array.isArray(raw.kinds))throw Error('Fusion108: format jaringan OSM tidak valid');
  const nodes=raw.nodes.map(p=>({x:p[0]/raw.scale,z:p[1]/raw.scale,out:[]}));
  const edges=[],tiles=new Map(),proximity=new Map();
  for(const row of raw.edges){
   const [a,b,w,kind,flags,way]=row,n=nodes[a],m=nodes[b];
   if(!n||!m||![n.x,n.z,m.x,m.z,w].every(Number.isFinite)||!Number.isSafeInteger(flags))throw Error('Fusion108: segmen rusak');
   const dx=m.x-n.x,dz=m.z-n.z,length=hypot(dx,dz);if(length<.02)continue;
   if(hypot(n.x,n.z)>RADIUS+.2||hypot(m.x,m.z)>RADIUS+.2)throw Error('Fusion108: segmen luar radius');
   const e={id:edges.length,a,b,ax:n.x,az:n.z,bx:m.x,bz:m.z,dx,dz,length,width:clamp(w/10,.75,35),kind:raw.kinds[kind]||'unknown',flags:flags|0,way:String(way),name:raw.names?.[String(way)]||''};
   e.core=edgeCore(e);edges.push(e);
   // Compact proximity index for thousands of 1–32 m clearance samples.
   // Source endpoints, routing and the streaming tile index stay untouched.
   for(let i=Math.floor(Math.min(n.x,m.x)/48);i<=Math.floor(Math.max(n.x,m.x)/48);i++)
    for(let j=Math.floor(Math.min(n.z,m.z)/48);j<=Math.floor(Math.max(n.z,m.z)/48);j++){
     const k=i*512+j;if(!proximity.has(k))proximity.set(k,[]);proximity.get(k).push(e)
    }
   // Keep exact source adjacency for both modes. Default core-mask routing gates
   // crossing edges at query time; opt-in sourceEverywhere uses OSM everywhere.
   if(usable(e)){if(forward(e))n.out.push({e,to:b,dir:1});if(backward(e))m.out.push({e,to:a,dir:-1})}
   for(let tx=Math.floor(Math.min(n.x,m.x)/SIZE);tx<=Math.floor(Math.max(n.x,m.x)/SIZE);tx++)for(let tz=Math.floor(Math.min(n.z,m.z)/SIZE);tz<=Math.floor(Math.max(n.z,m.z)/SIZE);tz++){
    if(!clip(e,tx*SIZE,tz*SIZE,(tx+1)*SIZE,(tz+1)*SIZE))continue;
    const k=key(tx,tz);if(!tiles.has(k))tiles.set(k,[]);tiles.get(k).push(e);
   }
  }
  if(!edges.some(e=>usable(e)&&!e.core))throw Error('Fusion108: jaringan luar tidak tersedia');
  return {raw,nodes,edges,tiles,proximity};
 }
 function localRoads(g,x,z,range){
  const out=[],seen=new Set();
  for(let i=Math.floor((x-range)/SIZE);i<=Math.floor((x+range)/SIZE);i++)for(let j=Math.floor((z-range)/SIZE);j<=Math.floor((z+range)/SIZE);j++)for(const e of g.tiles.get(key(i,j))||[]){
   if(seen.has(e.id))continue;seen.add(e.id);out.push(e);
  }return out;
 }
 function nearby1011(g,x,z,r){
  if(!g.proximity||r>48)return localRoads(g,x,z,r);
  const a=Math.floor((x-r)/48),b=Math.floor((x+r)/48),c=Math.floor((z-r)/48),d=Math.floor((z+r)/48);
  if(a===b&&c===d)return g.proximity.get(a*512+c)||[];
  const edges=[];
  for(let i=a;i<=b;i++)for(let j=c;j<=d;j++)for(const e of g.proximity.get(i*512+j)||[])edges.push(e);
  return edges
 }
 function nearest(g,x,z,max=256,r=0,predicate=()=>true,allowRestricted=false){
  let best=null,tied=false;
  for(const e of nearby1011(g,x,z,max)){
   if((!allowRestricted&&!usable(e))||e.width*.5<r||!predicate(e))continue;
   const p=project(e,x,z);if(p.d>max)continue;
   if(!best||p.d<best.d){best=p;tied=false}
   else if(p.d===best.d&&p.e.id!==best.e.id)tied=true
  }
  // At a shared endpoint, preserve the original 256 m tile traversal
  // tie-break. Otherwise an unchanged snap can flip the selected way.
  if(tied&&g.proximity&&max<=48)return nearest({tiles:g.tiles},x,z,max,r,predicate,allowRestricted);
  return best;
 }
 function radiusHitsRoad(g,x,z,r=0){
  for(const e of localRoads(g,x,z,18+r)){if(!usable(e)||e.width*.5<r)continue;const p=project(e,x,z);
   if(p.d<=e.width*.5-r+1e-5)return true;
  }return false;
 }
 // Source footprint blocker, expanded by body radius. No blocking inferred assets.
 const segDistance=(a,b,x,z)=>{const u=b[0]-a[0],v=b[1]-a[1],d=u*u+v*v,t=d?clamp(((x-a[0])*u+(z-a[1])*v)/d,0,1):0;return hypot(x-a[0]-t*u,z-a[1]-t*v)};
 function contains(p,x,z){let on=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>z)!==(b[1]>z)&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])on=!on}return on}
 function collisionIndex(env){
  const out=new Map(),seen=new Set();
  for(const tile of env.tiles.values())for(const b of tile.buildings){
   if(seen.has(b.id)||b.flags&8)continue;seen.add(b.id);
   const [x0,z0,x1,z1]=b.b;
   // Include each spatial cell intersecting the source footprint. Query spans r.
   for(let i=Math.floor(x0/64);i<=Math.floor(x1/64);i++)for(let j=Math.floor(z0/64);j<=Math.floor(z1/64);j++){const k=key(i,j);if(!out.has(k))out.set(k,[]);out.get(k).push(b)}
  }return out;
 }
 function obstructed(index,x,z,r=0,sourceEverywhere=false){
  if(!index||(!sourceEverywhere&&insideCore(x,z)))return false;
  const seen=new Set();
  for(let i=Math.floor((x-r)/64);i<=Math.floor((x+r)/64);i++)for(let j=Math.floor((z-r)/64);j<=Math.floor((z+r)/64);j++)for(const b of index.get(key(i,j))||[]){
   if(seen.has(b.id))continue;seen.add(b.id);const [x0,z0,x1,z1]=b.b;
   if(x<x0-r||x>x1+r||z<z0-r||z>z1+r)continue;
   const p=b.p;if(contains(p,x,z))return true;
   for(let n=0;n<p.length;n++)if(segDistance(p[n],p[(n+1)%p.length],x,z)<=r+1e-6)return true;
  }return false;
 }
 function lineBlocked(index,x,z,X,Z,r=0){
  if(!index)return false;
  const a=[x,z],b=[X,Z],orientation=(p,q,v)=>(q[0]-p[0])*(v[1]-p[1])-(q[1]-p[1])*(v[0]-p[0]),seen=new Set();
  const loX=Math.min(x,X)-r,hiX=Math.max(x,X)+r,loZ=Math.min(z,Z)-r,hiZ=Math.max(z,Z)+r;
  for(let i=Math.floor(loX/64);i<=Math.floor(hiX/64);i++)for(let j=Math.floor(loZ/64);j<=Math.floor(hiZ/64);j++)for(const f of index.get(key(i,j))||[]){
   if(seen.has(f.id))continue;seen.add(f.id);const [x0,z0,x1,z1]=f.b;
   if(x1<loX||x0>hiX||z1<loZ||z0>hiZ)continue;
   const p=f.p;if(contains(p,x,z)||contains(p,X,Z))return true;
   for(let k=0;k<p.length;k++){
    const c=p[k],d=p[(k+1)%p.length],o1=orientation(a,b,c),o2=orientation(a,b,d),o3=orientation(c,d,a),o4=orientation(c,d,b);
    if(o1*o2<0&&o3*o4<0)return true;
    if(Math.min(segDistance(a,b,c[0],c[1]),segDistance(a,b,d[0],d[1]),segDistance(c,d,x,z),segDistance(c,d,X,Z))<=r+1e-6)return true;
   }
  }return false;
 }
 function validateDEM(d){
  if(d?.format!=='padurenan-coarse-dsm-v1'||d.width<2||d.height<2||d.values?.length!==d.width*d.height||!Number.isFinite(d.relativeOrigin)||!d.latStep||!d.lonStep||!d.scale)throw Error('Fusion108: format DSM tidak valid');return d;
 }
 function sampleDSM(d,x,z){
  if(!d)return null;
  const angle=Math.PI/12,S=Math.sin(angle),C=Math.cos(angle),lat=-6.3252614+(-S*x-C*z)/110580,lon=106.9882698+(C*x-S*z)/110650;
  const gx=(lon-d.lon0)/d.lonStep,gy=(lat-d.lat0)/d.latStep,i=Math.floor(gx),j=Math.floor(gy);
  if(!Number.isFinite(gx+gy)||i<0||j<0||i>=d.width-1||j>=d.height-1)return null;
  const a=gx-i,b=gy-j,w=d.width,v=d.values,k=j*w+i,vals=[v[k],v[k+1],v[k+w],v[k+w+1]];
  if(!vals.every(Number.isFinite))return null;
  return ((vals[0]*(1-a)+vals[1]*a)*(1-b)+(vals[2]*(1-a)+vals[3]*a)*b)/d.scale-d.relativeOrigin;
 }
 // Binary minheap, Euclidean A* admissible over source edge lengths.
 class Heap{
  constructor(){this.a=[]}
  push(k,f){const a=this.a,n={k,f};let i=a.length;a.push(n);while(i>0){const p=(i-1)>>1;if(a[p].f<=f)break;a[i]=a[p];i=p}a[i]=n}
  pop(){const a=this.a;if(!a.length)return null;const top=a[0],v=a.pop();if(a.length){let i=0;for(;;){let j=i*2+1;if(j>=a.length)break;if(j+1<a.length&&a[j+1].f<a[j].f)j++;if(a[j].f>=v.f)break;a[i]=a[j];i=j}a[i]=v}return top}
 }
 function routeGraph(g,index,x,z,tx,tz,r=.35,sourceEverywhere=false){
  if(!within(x,z,r)||!within(tx,tz,r)||(!sourceEverywhere&&(insideCore(x,z)||insideCore(tx,tz)))||obstructed(index,x,z,r,sourceEverywhere))return [];
  const permitted=e=>sourceEverywhere||!e.core;
  const start=nearest(g,x,z,40,r,permitted),goal=nearest(g,tx,tz,120,r,permitted);
  if(!start||!goal||start.d>start.e.width*.5-r+.5||obstructed(index,start.x,start.z,r,sourceEverywhere)||obstructed(index,goal.x,goal.z,r,sourceEverywhere)||lineBlocked(index,x,z,start.x,start.z,r))return [];
  const blocked=new Map(),clear=(e)=>{if(!blocked.has(e.id))blocked.set(e.id,lineBlocked(index,e.ax,e.az,e.bx,e.bz,r));return !blocked.get(e.id)};if(!clear(start.e)||!clear(goal.e))return [];
  const add=(out,X,Z)=>{const p=out[out.length-1];if(!p||hypot(p[0]-X,p[1]-Z)>.02)out.push([X,Z])};
  // Direct travel on same edge only in permitted direction. Goal is road access,
  // never an invented connector from the mapped road to an arbitrary offroad pin.
  const direct=start.e===goal.e&&((goal.t>=start.t&&forward(start.e))||(goal.t<=start.t&&backward(start.e)));
  let bestCost=direct?Math.abs(goal.t-start.t)*start.e.length:Infinity,bestNode=-1;
  const n=g.nodes.length,d=new Float64Array(n);d.fill(Infinity);const parent=new Int32Array(n);parent.fill(-2);
  const pq=new Heap(),targetCost=new Map(),h=i=>hypot(g.nodes[i].x-goal.x,g.nodes[i].z-goal.z);
  const init=(i,cost)=>{if(cost<d[i]){d[i]=cost;parent[i]=-1;pq.push(i,cost+h(i))}};
  if(forward(start.e))init(start.e.b,(1-start.t)*start.e.length);
  if(backward(start.e))init(start.e.a,start.t*start.e.length);
  if(forward(goal.e))targetCost.set(goal.e.a,goal.t*goal.e.length);
  if(backward(goal.e))targetCost.set(goal.e.b,(1-goal.t)*goal.e.length);
  // At an exact existing source node no direction is consumed along a zero-length edge.
  if(start.t<1e-8)init(start.e.a,0);if(start.t>1-1e-8)init(start.e.b,0);
  if(goal.t<1e-8)targetCost.set(goal.e.a,0);if(goal.t>1-1e-8)targetCost.set(goal.e.b,0);
  for(let item=pq.pop();item;item=pq.pop()){
   const i=item.k,cost=d[i];if(item.f>cost+h(i)+1e-6)continue;if(item.f>=bestCost-1e-7)break;
   if(targetCost.has(i)){const score=cost+targetCost.get(i);if(score<bestCost){bestCost=score;bestNode=i}}
   for(const link of g.nodes[i].out){
    const e=link.e;if(e.width*.5<r||(!sourceEverywhere&&e.core)||!usable(e)||!clear(e))continue;
    const j=link.to,c=cost+e.length;if(c+1e-7<d[j]&&c+h(j)<bestCost){d[j]=c;parent[j]=i;pq.push(j,c+h(j))}
   }
  }
  if(!Number.isFinite(bestCost))return [];
  const out=[];add(out,x,z);add(out,start.x,start.z);
  if(bestNode>=0){const chain=[];for(let k=bestNode;k>=0;k=parent[k]){chain.push(k);if(chain.length>n)return []}chain.reverse().forEach(i=>add(out,g.nodes[i].x,g.nodes[i].z))}
  add(out,goal.x,goal.z);return out;
 }
 // Optional, confidence-screened ML roofprints. Original OSM remains
 // authoritative, and roads/DSM are never replaced. The overlay is only
 // admitted in the two reviewed pockets with conservative collision/clearance.
 const LEGACY_IDS1010=new Set([-281178775669365,-281100194701347,-280332625504711,-279602550305073,-279531135253735,-279363002069862,-277897958700705,-277422793828213,-274869074350781,-274746780549472,-274360750418171,-273432172385380,-272936785229353,-272527742817202,-271405832764341,-271028779935405,-270411667446972,-270040334968365,-267620275130629,-264942135040105,-264889836754580,-263627051965993,-263509865333332,-262896855022364,-261941249817152,-261271926412089,-260978035528290,-258442464760764,-258112818713098,-257973383550382,-255400575450032,-254820466870403,-254163613956576,-253711807661798,-253211458772784,-253027147683833,-251998480152449,-251800327054688,-251183314906487,-250014789949883,-249711021132147,-249427879351670,-249167275720903,-247466698908505,-247287718921794,-247097290735443,-246748544616995,-246739654501937,-246715009623396,-244910262162500,-244472109599583,-244334105780938,-244139646460182,-243984491539076,-243082494164455,-242991883188189,-242948603571734,-242886631128602,-241199732899750,-238886619511476,-237153010176870,-236328977231518,-235676152291743,-235328515341950,-232334899510575,-231567645456570,-230443221383703,-230172072205161,-229395278244981,-229198199906720,-229178969211793,-229018258374289,-228741171780679,-228370101871062,-228306579426761,-227650348090000,-227460872695513,-226682748202440,-226603211608924,-226560048373148,-225549452322719,-223267786851758,-222705252773367,-222041487964221,-221378008246851,-220483338805230,-218655276987529,-218092665299473,-217621787305981,-217215170867656,-216582117356498,-216050017479940,-215967017128913,-215026289086754,-214762974181414,-214696513377140,-214516861771546,-214152698429554,-213395324256804,-213277599180241,-212773200037074,-212435533779283,-210637677375284,-209243218102587,-209232809899034,-209074134065382,-208456228895442,-208171235644333,-208056802348280,-206176857203656,-205656328427341,-205133404170069,-204067532587069,-203596718006109,-203318456666982,-203235921944266,-202708460288107,-202321354726094,-201091541845686,-198278409854344,-198090093284734,-197950332885575,-197767670322649,-195861906773466,-194834194740610,-194473472724531,-194305684396845,-193848507620370,-193752096885712,-193632798554411,-193352529687063,-193284099476948,-193143315867387,-193072914371787,-192887175058918,-190906184157021,-190818058591109,-189868642117998,-189229814949151,-188487197649105,-188414919519361,-188017236301361,-188005513684729,-187917489757400,-187642860009437,-187478697132758,-187398709097832,-187204502932381,-187128436617958,-186977149604261,-186192867645702,-186059457572869,-184875469552685,-184377123380740,-184087371477134,-183424441161319,-182787134146448,-182048866460187,-181793726947418,-181257041497763,-180932131407427,-180016399959889,-179549922337419,-178487688765770,-178338654382990,-177662055779909,-177529697581923,-176435462921398,-176346011669448,-176319403612750,-175456707113082,-175104569707579,-174677062488429,-174186669623513,-173593025906292,-172366208444293,-171192448768810,-171027423892463,-170543946203736,-169028242771563,-168850140485834,-166100551587462,-166011086676523,-165467204052477,-164584952051362,-164533290186103,-163646960190558,-162602544743691,-161416485771788,-160475178073862,-159653850725645,-159536058964725,-159326236855106,-158606624486193,-158210571482451,-157472556177490,-157419463460322,-157218841765248,-156030093884833,-155975588841640,-155602504363522,-154422542492765,-154155893853726,-154060106794721,-154022376256350,-153426243787458,-153295616647297,-153242437280730,-152240081893037,-151605209300695,-151045907188734,-150887762302999,-149972782791839,-149580810023615,-148698856472372,-148204259834802,-148071514816158,-147547920186340,-147447949220921,-145024203694755,-144797618640521,-144201274073256,-144197586680112,-142904858795787,-141772299764532,-141632561895780,-141564074414411,-141200603275198,-140799099611289,-140461013200713,-140022487830443,-139390667012223,-139142353409638,-138188777351139,-136912333984095,-136413932464744,-135073724045363,-134735969976784,-132264839414342,-130700543879730,-129350595407427,-126125965114014,-125442153317879,-125244131214143,-125043256457282,-124358542743450,-124036354175958,-123934768821700,-122639512617156,-122515713420213,-122473299441790,-122419153575691,-122042239244935,-119815450882790,-119317717391451,-119276562758587,-118746765466485,-118196629004833,-117928866075714,-117154646284600,-116870873225622,-115576760743527,-115056975417873,-114510954635408,-113842516870143,-113589824173801,-113112637073302,-111387901787304,-109546022183663,-109381579164902,-107888743303797,-107813736713191,-107230047258802,-107201328931381,-106767044920157,-106548792955513,-105892035095277,-103902517711377,-103705156495915,-103345876527133,-101506028372808,-99760507565902,-98460277675281,-98304659709950,-97583707381475,-94537300252610,-94070673587720,-93237886074175,-92463553853608,-92435162056659,-91592322670353,-90383998427869,-88839842963947,-88544367075300,-88206087224804,-87839792431623,-87218784372816,-86613913693332,-86070649808649,-85648940534287,-84618788084037,-84268933758088,-83759804911171,-83341161492372,-83233036623284,-82644436995703,-81351143792736,-81192252504589,-79548157221405,-77192519897007,-76423273528972,-75688142651186,-74251458861064,-73444315299585,-71511134735590,-70414143615157,-70159839249615,-69809921457975,-68240652485357,-66823663077578,-66564106160216,-65861350427018,-64689839571110,-64202784474225,-62945665225402,-62795275502035,-62633475180615,-61817216104626,-61583937540545,-58787488040768,-56680017471999,-55358932670429,-55356996793543,-54533918687554,-54412913779408,-54322083280486,-53645514528016,-53593816262886,-52871592153003,-48902353349942,-48858359042662,-46038784625349,-45534495640026,-44723394955818,-44544169914660,-44458211389237,-43392308781550,-42706114288962,-42276789702621,-42203115402258,-42120070219107,-40852857886482,-39701949580322,-39421477619854,-39024765478102,-38678661369698,-37095139115545,-36074939732346,-35444725056267,-34297991940884,-34227204369001,-34155330029186,-33493879424342,-33254168073901,-32696444340564,-31736853713931,-31518016554419,-31430858126051,-31284931790843,-30657770447739,-30596809111722,-30221130560783,-29847120193540,-29808641686259,-29645688957556,-29421908987201,-29136592328962,-28967683451934,-28639082691974,-28333642308455,-27928320626603,-26754612330316,-24361103763683,-21986038775970,-21776492378029,-21304211865613,-21231819291176,-20611096561579,-20430229744431,-19101816063376,-18365420596448,-17787209968618,-17137042702654,-17113533531483,-16682134896789,-16286257077663,-15862805597094,-15587799672225,-14626021342752,-13981409535164,-13196239458976,-12834222105603,-11600341681864,-10637799999214,-10338067883283,-10023503009265,-9627909856008,-8028297230423,-6844136585864,-6694385855070,-6138439394554,-6100478741863,-5343614682997,-4436367459942,-3762512573726,-3494029024130,-3228109779986,-2993528113735,-2945480131389,-2560541404168,-2169002076020,-1680846738265,-545642379473,-301325883890]);
 const MS_POCKET1010={"-176295627477616":"GangArjuna","-199161495459458":"GangArjuna","-173100877528657":"GangArjuna","-174635861029134":"GangArjuna","-97267256090892":"GangArjuna","-271771522773802":"GangArjuna","-37413441439889":"GangArjuna","-61459652334926":"GangArjuna","-170343398878037":"GangArjuna","-44418187397331":"GangArjuna","-209441953216220":"GangArjuna","-265838701158639":"GangArjuna","-21127160887672":"GangArjuna","-136409893450045":"GangArjuna","-59227150570863":"GangArjuna","-112847605816475":"GangArjuna","-3070057131388":"GangArjuna","-250129478023784":"GangArjuna","-167365123049817":"GangArjuna","-211168014808682":"GangArjuna","-146672349051886":"GangArjuna","-230507628788113":"RawaTengah","-31955852986587":"RawaTengah","-99784107841157":"RawaTengah","-5251071467330":"RawaTengah","-90701696409199":"RawaTengah","-12148328861922":"RawaTengah","-1110599323095":"RawaTengah","-210745515953629":"RawaTengah","-82264673308929":"RawaTengah","-112568868467689":"RawaTengah","-174735291739245":"RawaTengah","-135785643185410":"RawaTengah","-87738228000802":"RawaTengah","-231712468441338":"RawaTengah","-111777125737212":"RawaTengah","-163118462990537":"RawaTengah","-226763745965792":"RawaTengah","-27350072138071":"RawaTengah","-228730819594267":"RawaTengah","-42006086028412":"RawaTengah","-177149801252117":"RawaTengah","-45052553782414":"RawaTengah","-115119214797835":"RawaTengah","-216318117810988":"RawaTengah","-199298135599433":"RawaTengah","-131076812303764":"RawaTengah","-175594393203937":"RawaTengah","-125575903716600":"RawaTengah","-78938508000338":"RawaTengah","-153366591308953":"RawaTengah","-51741432039015":"RawaTengah","-103488734330809":"RawaTengah","-199691238827495":"RawaTengah","-8988406383229":"RawaTengah","-100482935287656":"RawaTengah","-28284303865437":"RawaTengah","-63332050182603":"RawaTengah","-275947254705753":"RawaTengah","-207125561562141":"RawaTengah","-49827056546373":"RawaTengah","-53988003170937":"RawaTengah","-193233322392844":"RawaTengah","-227952956439579":"RawaTengah","-261681766882830":"RawaTengah","-85481085932941":"RawaTengah","-269709163655068":"RawaTengah","-88845459131988":"RawaTengah","-264787139704747":"RawaTengah","-66234393430399":"RawaTengah","-102429118433738":"RawaTengah","-261245902888923":"RawaTengah","-243597581114911":"RawaTengah","-83112446112567":"RawaTengah","-129521902081366":"RawaTengah","-19811480842937":"RawaTengah","-238865859182998":"RawaTengah","-140969494119965":"RawaTengah","-234057587468797":"RawaTengah","-249597950941902":"RawaTengah","-128114018289127":"RawaTengah","-141921911767893":"RawaTengah","-236885500731166":"RawaTengah","-65822430905259":"RawaTengah","-137360784293920":"RawaTengah","-127963503811429":"RawaTengah","-240757126881444":"RawaTengah","-254386018880794":"RawaTengah","-22836817229363":"RawaTengah","-50720740741703":"RawaTengah","-171078198543484":"RawaTengah","-3230790767914":"RawaTengah","-186330589868604":"RawaTengah","-57503248595218":"RawaTengah","-233902863488313":"RawaTengah","-203976375510718":"RawaTengah","-36222060198431":"RawaTengah","-31941665283445":"RawaTengah","-221911944290974":"RawaTengah","-90517457422723":"RawaTengah","-162172716443359":"KTeknik","-52509806411934":"KTeknik","-67259209419193":"KTeknik","-243786230815401":"KTeknik","-30776292999346":"KTeknik","-138229298965559":"KTeknik","-265038468929957":"KTeknik","-232441412825114":"KTeknik","-186344901252361":"KTeknik","-127022498707775":"KTeknik","-274513569341497":"KTeknik","-82523708873282":"KTeknik","-188733427277554":"KTeknik","-256315915271092":"KTeknik","-36179975886023":"KTeknik","-227675287164780":"KTeknik","-133049359100272":"KTeknik","-220747108786027":"KTeknik","-95121224739593":"KTeknik","-71424625960105":"KTeknik","-49768044894386":"KTeknik","-252505706626941":"KTeknik","-258459692200216":"KTeknik","-203918914111699":"KTeknik","-145408064461418":"KTeknik","-227223347321296":"KTeknik","-118243729887519":"KTeknik","-84385368395088":"KTeknik","-220065759091862":"KTeknik","-256488917657537":"KTeknik","-197024289507451":"KTeknik","-143136315382598":"KTeknik","-43688800683248":"KTeknik","-34193494416830":"KTeknik","-81928293701959":"KTeknik","-25848028105639":"KTeknik","-281389199883420":"KTeknik","-122632702668455":"KTeknik","-11095691104023":"KTeknik","-210152907598971":"KTeknik","-194026276927032":"KTeknik","-193564823720362":"KTeknik","-269631335909707":"KTeknik","-251921382264490":"KTeknik","-116929419827412":"KTeknik","-104744440764481":"KTeknik","-216506577826863":"KTeknik","-117275343256997":"KTeknik","-138049509790375":"KTeknik","-252915377238653":"KTeknik","-43313308611601":"Vida","-75977126644402":"Vida","-93840405943184":"Vida","-53798387181804":"Vida","-222034124466831":"Vida","-76552340666523":"Vida","-218907775371455":"Vida","-162613349964658":"Vida","-78735106710018":"Vida","-279066946724583":"Vida","-2689022480649":"Vida","-182139454518924":"Vida","-209884203239878":"Vida","-13034326977631":"Vida","-12925596294738":"Vida","-168446052987744":"Vida","-241745982387868":"Vida","-274831456739447":"Vida","-50490804271355":"Vida","-141722635388508":"Vida","-179056064486822":"Vida","-105019085404557":"Pangkalan2","-263226217546666":"Pangkalan2","-119224068233769":"Pangkalan2","-104706681640911":"Pangkalan2","-162776706668991":"Pangkalan2","-184810636656093":"Pangkalan2","-224582229720714":"Pangkalan2","-274971930831702":"Pangkalan2","-65223159508729":"Pangkalan2","-140196985162973":"Pangkalan2","-21833529044984":"Pangkalan2","-33986010758327":"Pangkalan2","-119474034195986":"Pangkalan2","-50217805196656":"Pangkalan2","-197540563407993":"Pangkalan2","-233044797647760":"Pangkalan2","-2937787715380":"Pangkalan2","-234390838352074":"Pangkalan2","-155430706853774":"Pangkalan2","-168952391566581":"Pangkalan2","-92743609825667":"Pangkalan2","-169384953517953":"Pangkalan2","-131288935135102":"Pangkalan2","-39029274165057":"Pangkalan2","-278000722812187":"Pangkalan2","-113638241466622":"Pangkalan2","-113489505929440":"Pangkalan2","-181497092104397":"Pangkalan2","-4693044799633":"Pangkalan2","-15085681549208":"Pangkalan2"};
 const ML_POCKETS=[{name:'Vida',x:-360,z:-138,r:900},{name:'Pangkalan2',x:3210.8,z:1647,r:900},{name:'GangArjuna',x:-3060.4,z:2313.66,r:230},{name:'RawaTengah',x:637.46,z:1319.86,r:230},{name:'KTeknik',x:0,z:0,r:230}];
 function segmentGap108(a,b,c,d){
  const cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
  const u=cross(a,b,c),v=cross(a,b,d),s=cross(c,d,a),t=cross(c,d,b);
  if(u*v<0&&s*t<0)return 0;
  return Math.min(segDistance(a,b,c[0],c[1]),segDistance(a,b,d[0],d[1]),segDistance(c,d,a[0],a[1]),segDistance(c,d,b[0],b[1]));
 }
 function polygonGap108(a,b,margin){
  if(a.b[2]+margin<b.b[0]||b.b[2]+margin<a.b[0]||a.b[3]+margin<b.b[1]||b.b[3]+margin<a.b[1])return false;
  if(contains(a.p,b.p[0][0],b.p[0][1])||contains(b.p,a.p[0][0],a.p[0][1]))return true;
  for(let i=0;i<a.p.length;i++)for(let j=0;j<b.p.length;j++)if(segmentGap108(a.p[i],a.p[(i+1)%a.p.length],b.p[j],b.p[(j+1)%b.p.length])<=margin+1e-7)return true;
  return false;
 }
 function indexCandidates108(index,b,margin=.8){
  const out=[],seen=new Set();
  for(let i=Math.floor((b.b[0]-margin)/64);i<=Math.floor((b.b[2]+margin)/64);i++)for(let j=Math.floor((b.b[1]-margin)/64);j<=Math.floor((b.b[3]+margin)/64);j++)for(const f of index.get(key(i,j))||[]){if(!seen.has(f.id)){seen.add(f.id);out.push(f)}}
  return out;
 }
 function buildingRing108(flat,scale,id){
  if(!Array.isArray(flat)||flat.length<6||flat.length%2)return null;
  const p=[];for(let i=0;i<flat.length;i+=2)p.push([flat[i]/scale,flat[i+1]/scale]);
  if(p.length>3&&p[0][0]===p.at(-1)[0]&&p[0][1]===p.at(-1)[1])p.pop();
  if(p.length<3)return null;
  return {id,p,b:[Math.min(...p.map(a=>a[0])),Math.min(...p.map(a=>a[1])),Math.max(...p.map(a=>a[0])),Math.max(...p.map(a=>a[1]))]};
 }
 function applyTemporalHeight1010(b){
  // Earth-observation height estimate, never a measured architectural height.
  // Live-compatible Vida/Pangkalan 424 remain EXACTLY unchanged.
  const rec=root.SUPPLEMENT_HEIGHT1010?.accepted?.[String(b.id)];
  if(!rec)return false;
  if(b.mlPocket==='Vida'||b.mlPocket==='Pangkalan2')return false;
  const pocket={GangArjuna:'arjuna',RawaTengah:'rawatengah',KTeknik:'kteknik'}[b.mlPocket];
  if(rec.pocket!==pocket||rec.footprint_provider!==b.mlProvider||rec.source_provider!=='Google Open Buildings 2.5D Temporal 2023 estimated height'||!Number.isFinite(rec.height_m)||rec.height_m<2||rec.height_m>15||!Number.isSafeInteger(rec.height_dm)||rec.height_dm!==Math.round(rec.height_m*10)||!Number.isSafeInteger(rec.effective_grid_samples)||rec.effective_grid_samples<2||!Number.isSafeInteger(rec.high_presence_samples)||rec.high_presence_samples<Math.ceil(rec.effective_grid_samples*.6)||rec.high_presence_samples>rec.effective_grid_samples||!Number.isFinite(rec.presence_min)||rec.presence_min<.8||!Array.isArray(rec.height_range_m)||rec.height_range_m.length!==2||!rec.height_range_m.every(Number.isFinite)||rec.height_range_m[1]<rec.height_range_m[0]||rec.height_range_m[1]-rec.height_range_m[0]>4||rec.height_m<rec.height_range_m[0]||rec.height_m>rec.height_range_m[1]||!Number.isFinite(rec.area_m2)||rec.area_m2<32)return false;
  b.previousEstimatedHeight1010=b.h;b.h=rec.height_dm/10;b.heightSource1010='Google Open Buildings 2.5D Temporal 2023 (approx. 4m effective resolution; estimated)';
  b.heightEvidence1010={year:2023,resolutionM:4,samples:rec.effective_grid_samples,highPresence:rec.high_presence_samples,rangeM:[...rec.height_range_m]};
  return true
 }
 function buildSupplement108(net,base,baseIndex,raw,parseEnv){
  if(!raw||raw.format!=='padurenan-environment-v1'||!Array.isArray(raw.buildings)||raw.buildings.length<1||raw.buildings.length>700||raw.scale!==10)throw Error('ML roofprint pack invalid');
  const parsed=parseEnv(raw),all=[],seen=new Set(),acceptedTiles=new Map(),
    counts={input:raw.buildings.length,parsed:parsed.stats.validBuildings,accepted:0,Vida:0,Pangkalan2:0,GangArjuna:0,RawaTengah:0,KTeknik:0,google:0,microsoft:0,temporalHeights:0,rejectedGeometry:0,rejectedPocket:0,rejectedRoad:0,rejectedBuilding:0,rejectedWater:0,rejectedBudget:0};
  const water=[],ws=base.raw.scale;
  for(const row of base.raw.areas||[]){if(!/(water|wetland|riverbank)/i.test(row[1]))continue;const p=buildingRing108(row[2],ws,row[0]);if(p)water.push(p)}
  const streams=[];for(const row of base.raw.waterways||[]){const p=buildingRing108(row[2],ws,row[0]);if(p)streams.push(p);else if(Array.isArray(row[2])&&row[2].length>=4)streams.push({p:Array.from({length:row[2].length/2},(_,i)=>[row[2][i*2]/ws,row[2][i*2+1]/ws])})}
  const supIndex=new Map(),baseTiles=base.tiles,rough=b=>Math.max(84,b.p.length*9+24),costs=new Map();
  for(const q of parsed.tiles.values())for(const b of q.buildings||[]){
   if(seen.has(b.id)||!(b.id<0)||b.flags!==17||b.h<2.8||b.h>4||!within(b.cx,b.cz)||b.p.length>80){counts.rejectedGeometry++;continue}
   seen.add(b.id);
   if(root.THREE?.ShapeUtils){let roof;try{roof=root.THREE.ShapeUtils.triangulateShape(b.p.map(a=>new root.THREE.Vector2(a[0]-b.cx,a[1]-b.cz)),[])}catch{}if(!roof||roof.length!==b.p.length-2){counts.rejectedGeometry++;continue}}
   const msPocket=MS_POCKET1010[String(b.id)],pocket=ML_POCKETS.find(p=>(msPocket?p.name===msPocket:p.name!=='KTeknik')&&b.p.every(a=>hypot(a[0]-p.x,a[1]-p.z)<p.r));
   const gapAnchor=msPocket==='Vida'?[-356.612580462809,-135.46828223419877]:msPocket==='Pangkalan2'?[3211.513595905412,1646.1614468709395]:null;
   const gapDistance=gapAnchor?(contains(b.p,...gapAnchor)?0:Math.min(...b.p.map((v,i)=>segDistance(v,b.p[(i+1)%b.p.length],...gapAnchor)))):0;
   if(!pocket||gapDistance>150+1e-6||b.p.some(a=>!within(a[0],a[1])||hypot(a[0]-5.75,a[1]+1.2)<80)){counts.rejectedPocket++;continue}
   const roadRange=Math.max(b.b[2]-b.b[0],b.b[3]-b.b[1])+22;
   let blocked=false;
   for(const e of localRoads(net,b.cx,b.cz,roadRange)){
    const a=[e.ax,e.az],d=[e.bx,e.bz],w=e.width*.5+.8;
    if(contains(b.p,a[0],a[1])||contains(b.p,d[0],d[1])){blocked=true;break}
    for(let i=0;i<b.p.length;i++)if(segmentGap108(a,d,b.p[i],b.p[(i+1)%b.p.length])<=w+1e-7){blocked=true;break}
    if(blocked)break
   }
   if(blocked){counts.rejectedRoad++;continue}
   if(indexCandidates108(baseIndex,b,.75).some(f=>polygonGap108(b,f,.75))||indexCandidates108(supIndex,b,.10).some(f=>polygonGap108(b,f,.10))){counts.rejectedBuilding++;continue}
   if(water.some(f=>polygonGap108(b,f,.1))||streams.some(f=>{for(let i=0;i<f.p.length-1;i++){const a=f.p[i],d=f.p[i+1];if(contains(b.p,a[0],a[1])||contains(b.p,d[0],d[1]))return true;for(let j=0;j<b.p.length;j++)if(segmentGap108(a,d,b.p[j],b.p[(j+1)%b.p.length])<=.8)return true}return false})){counts.rejectedWater++;continue}
   // Reserve ample headroom vs existing 96k tile mesh cap: building layers
   // render before source trees/water; no invisible supplemental collider.
   const k=key(Math.floor(b.cx/SIZE),Math.floor(b.cz/SIZE)),baseCost=costs.has(k)?costs.get(k):(baseTiles.get(k)?.buildings||[]).reduce((s,g)=>s+rough(g),0),next=baseCost+rough(b);
   if(next>55000){counts.rejectedBudget++;continue}
   costs.set(k,next);b.ml=true;b.mlPocket=pocket.name;b.mlProvider=msPocket?'microsoft':'google';if(applyTemporalHeight1010(b))counts.temporalHeights++;all.push(b);counts[pocket.name]++;counts[b.mlProvider]++;counts.accepted++;
   let tile=acceptedTiles.get(k);if(!tile)acceptedTiles.set(k,tile=[]);tile.push(b);
   for(let i=Math.floor(b.b[0]/64);i<=Math.floor(b.b[2]/64);i++)for(let j=Math.floor(b.b[1]/64);j<=Math.floor(b.b[3]/64);j++){const at=key(i,j);if(!supIndex.has(at))supIndex.set(at,[]);supIndex.get(at).push(b)}
  }
  const tiles=new Map(base.tiles);
  for(const [k,buildings] of acceptedTiles){const q=tiles.get(k)||{buildings:[],areas:[],waterways:[],trees:[],pois:[]};tiles.set(k,{...q,buildings:[...q.buildings,...buildings]})}
  const env={...base,tiles,stats:{...base.stats,validBuildings:base.stats.validBuildings+all.length,mlBuildings:all.length}};
  const index=new Map(baseIndex);for(const [k,rows] of supIndex)index.set(k,[...(index.get(k)||[]),...rows]);
  return {env,index,supIndex,all,counts}
 }

// Layer composition uses the same accepted footprint objects for rendering
// and collision; raw source provenance remains untouched.
function composeMass1010(base,index,rows,extraStats={}){
 const tiles=new Map(base.tiles),ci=new Map(index),per=new Map(),byCell=new Map();
 for(const b of rows){const k=key(Math.floor(b.cx/SIZE),Math.floor(b.cz/SIZE));if(!per.has(k))per.set(k,[]);per.get(k).push(b);
  for(let i=Math.floor(b.b[0]/64);i<=Math.floor(b.b[2]/64);i++)for(let j=Math.floor(b.b[1]/64);j<=Math.floor(b.b[3]/64);j++){const k2=key(i,j);if(!byCell.has(k2))byCell.set(k2,[]);byCell.get(k2).push(b)}
 }
 for(const [k,bs] of byCell)ci.set(k,[...(ci.get(k)||[]),...bs]);
 for(const [k,bs] of per){const q=tiles.get(k)||{buildings:[],areas:[],waterways:[],trees:[],pois:[]};tiles.set(k,{...q,buildings:[...q.buildings,...bs]})}
 return {env:{...base,tiles,stats:{...base.stats,validBuildings:base.stats.validBuildings+rows.length,...extraStats}},index:ci}
}
// Full-map, source-only supplement is built offline against immutable base
// road/building/water/retained geometry and audited vertex budgets. Runtime
// admits only the exact pinned digest + row count, then all parsed rows share
// the SAME polygon instances in visual and collision indices.
function mergeFullSupplement1011(base,index,earlier,raw,parseEnv,verification,expected=51087,guard=80){
 if(verification!=='verified'||!raw||raw.format!=='padurenan-environment-v1'||raw.scale!==10||!Array.isArray(raw.buildings)||raw.buildings.length!==expected||['areas','waterways','trees','pois'].some(k=>!Array.isArray(raw[k])||raw[k].length))throw Error('Full-map roofprint digest/format mismatch');
 const parsed=parseEnv(raw);if(parsed.stats.validBuildings!==raw.buildings.length||parsed.stats.invalidBuildings)throw Error('Full-map roofprint parse counts mismatch');
 const previous=earlier?.all||[],all=[...previous],ids=new Set([...base.tiles.values()].flatMap(q=>q.buildings.map(b=>b.id)).concat(previous.map(b=>b.id)));
 for(const q of parsed.tiles.values())for(const b of q.buildings){
  if(ids.has(b.id)||b.id>=0||!(b.flags&16)||(b.flags&~17)||b.h<2||b.h>100||b.p.length>80||!within(b.cx,b.cz)||b.p.some(p=>!within(...p)||hypot(p[0]-5.75,p[1]+1.2)<guard)||(guard===26&&hypot(clamp(5.75,b.b[0],b.b[2])-5.75,clamp(-1.2,b.b[1],b.b[3])+1.2)<26))throw Error('Full-map roofprint row/guard mismatch');
  // Exact geometry was screened offline and pinned. Triangulation is verified
  // by full-map QA before release; no changed row is admitted via network load.
  ids.add(b.id);b.mlProvider='Overture source (screened full-map)';all.push(b)
 }
 if(all.length!==previous.length+expected)throw Error('Full-map source counts mismatch');
 const supIndex=new Map();for(const b of all)for(let i=Math.floor(b.b[0]/64);i<=Math.floor(b.b[2]/64);i++)for(let j=Math.floor(b.b[1]/64);j<=Math.floor(b.b[3]/64);j++){const k=key(i,j);if(!supIndex.has(k))supIndex.set(k,[]);supIndex.get(k).push(b)}
 const fullCount=(earlier.counts?.full||0)+expected;const composed=composeMass1010(base,index,all,{mlBuildings:all.length,fullMLBuildings:fullCount});return {...composed,all,supIndex,counts:{...earlier.counts,full:fullCount,accepted:all.length}};
}

function rebuildMass1010(f){
 let env=f.baseEnvironment,index=f.baseCollisionTiles;
 const ml=f.supplementEnabled?(f.mabarCompatibility1010?f.legacySupplement1010:f.supplement):null;
 if(ml){env=ml.env;index=ml.index}
 if(f.illustrativeEnabled&&!f.mabarCompatibility1010&&f.illustrative?.all.length){const c=composeMass1010(env,index,f.illustrative.all,{illustrativeBuildings:f.illustrative.all.length});env=c.env;index=c.index}
 f.environment=env;f.collisionTiles=index;
}

 const Fusion108={enabled:false,ready:false,sourceEverywhere:false,error:null,network:null,environment:null,terrain:null,roadTiles:null,collisionTiles:null,baseEnvironment:null,baseCollisionTiles:null,supplement:null,supplementEnabled:false,supplementError:null,illustrative:null,illustrativeEnabled:false,illustrativeError:null,mabarCompatibility1010:false,mabarRestoreBlocked1010:false,illustrativeBeforeMabar1010:false,legacySupplement1010:null,fullSupplementError1011:null,fullSupplementCount1011:0,
  insideCore(x,z){return !this.sourceEverywhere&&insideCore(x,z)},bounds:Object.freeze({...BOUND}),radius:RADIUS,tileSize:SIZE,
  sampleDSM(x,z){return sampleDSM(this.terrain,x,z)},
  height(x,z,legacyFn){
   const base=typeof legacyFn==='function'?legacyFn:()=>0;
   if(!this.enabled||!this.ready)return base(z,x);
   if(this.sourceEverywhere){const coarse=sampleDSM(this.terrain,x,z),datum=base(0,0);return coarse===null?base(z,x):coarse+(Number.isFinite(datum)?datum:0)}
   if(insideCore(x,z))return base(z,x);
   const X=clamp(x,BOUND.x0,BOUND.x1),Z=clamp(z,BOUND.z0,BOUND.z1),distance=hypot(x-X,z-Z),coarse=sampleDSM(this.terrain,x,z),legacy=base(Z,X);
   if(coarse===null)return legacy;
   // Both data sources refer to the same local geographic origin. Align the DSM
   // relative origin to the legacy core datum before blending the boundary.
   const datum=base(0,0),aligned=coarse+(Number.isFinite(datum)?datum:0);
   const t=clamp(distance/BLEND,0,1),w=t*t*(3-2*t);return legacy+(aligned-legacy)*w;
  },
  occupied(x,z,r=0){return this.enabled&&this.ready&&obstructed(this.collisionTiles,x,z,Math.max(0,r),this.sourceEverywhere)},
  sourceBuildingCollision(x,z,r=0){return this.ready&&obstructed(this.collisionTiles,x,z,Math.max(0,r),true)},
  // Landmark/decoration placement must clear every actual source road strip,
  // even where bridge height or legal access is still unresolved.
  roadClear(x,z,r=0){r=Math.max(0,r);if(!this.ready||!within(x,z,r))return false;
   for(const e of nearby1011(this.network,x,z,18+r))if(project(e,x,z).d<=e.width*.5+r+1e-5)return false;return true},
  nearestRoad(x,z,maxDistance=256){return this.ready&&within(x,z)?nearest(this.network,x,z,clamp(maxDistance,0,512),0,()=>true,true):null},
  open(x,z,r=.35){return this.enabled&&this.ready&&within(x,z,Math.max(0,r))&&!this.occupied(x,z,r)},
  laneMatch(x,z,maxDistance=256){
   if(!this.enabled||!this.ready||this.insideCore(x,z)||!within(x,z))return undefined;
   const p=nearest(this.network,x,z,clamp(maxDistance,0,512));if(!p)return undefined;const e=p.e,dir=forward(e)?1:-1;
   return {x:p.x,z:p.z,yaw:Math.atan2(e.dx*dir,-e.dz*dir),a:[e.ax,e.az],b:[e.bx,e.bz],width:e.width*.5,distance:p.d,way:e.way,kind:e.kind,flags:e.flags,edge:e};
  },
  usableRoad(x,z,r=0){return this.enabled&&this.ready&&!this.insideCore(x,z)&&this.open(x,z,r)&&radiusHitsRoad(this.network,x,z,r)},
  route(x,z,tx,tz,r=.35){return this.enabled&&this.ready?routeGraph(this.network,this.collisionTiles,x,z,tx,tz,Math.max(0,r),this.sourceEverywhere):[]},
  supplementCollision(x,z,r=0){return obstructed((this.mabarCompatibility1010?this.legacySupplement1010:this.supplement)?.supIndex,x,z,Math.max(0,r),true)},
  illustrativeCollision(x,z,r=0){return obstructed(this.illustrative?.index,x,z,Math.max(0,r),true)},
  setIllustrativeEnabled(on,blockers=[]){
   on=!!on;if(on&&(!this.illustrative?.all.length||!this.sourceEverywhere||this.mabarCompatibility1010))return false;
   if(on&&blockers.some(p=>this.illustrativeCollision(p.x,p.z,p.r||0)))return false;
   this.illustrativeEnabled=on;rebuildMass1010(this);return true
  },
  setMabarCompatibility1010(on,blockers=[]){
   on=!!on;if(on===this.mabarCompatibility1010)return {ok:true,active:on,restoreBlocked:this.mabarRestoreBlocked1010,illustrativeEnabled:this.illustrativeEnabled,supplementEnabled:this.supplementEnabled};
   this.mabarRestoreBlocked1010=false;
   if(on){if(!this.legacySupplement1010||this.legacySupplement1010.all.length!==424||blockers.some(p=>obstructed(this.legacySupplement1010.supIndex,p.x,p.z,Math.max(0,p.r||0),true)))return {ok:false,reason:'legacy collision at current position or missing map'};this.supplementBeforeMabar1011=this.supplementEnabled;this.illustrativeBeforeMabar1010=this.illustrativeEnabled;this.illustrativeEnabled=false;this.mabarCompatibility1010=true;this.supplementEnabled=true}
   else{
    this.mabarCompatibility1010=false;this.supplementEnabled=this.supplementBeforeMabar1011!==false;this.supplementBeforeMabar1011=null;
    if(this.supplementEnabled&&blockers.some(p=>this.supplementCollision(p.x,p.z,p.r||0))){this.supplementEnabled=false;this.mabarRestoreBlocked1010=true}
    if(this.illustrativeBeforeMabar1010){if(blockers.some(p=>this.illustrativeCollision(p.x,p.z,p.r||0)))this.mabarRestoreBlocked1010=true;else this.illustrativeEnabled=!!this.illustrative?.all.length}
    this.illustrativeBeforeMabar1010=false
   }
   rebuildMass1010(this);
   return {ok:true,active:on,restoreBlocked:this.mabarRestoreBlocked1010,illustrativeEnabled:this.illustrativeEnabled,supplementEnabled:this.supplementEnabled}
  },
  setSupplementEnabled(on,blockers=[]){
   on=!!on;if(this.mabarCompatibility1010||this.enhancedRoom1011)return false;if(on&&(!this.supplement?.all.length||!this.sourceEverywhere))return false;
   if(on&&blockers.some(p=>this.supplementCollision(p.x,p.z,p.r||0)))return false;
   this.supplementEnabled=on;rebuildMass1010(this);return true
  },
  // Test-only pure initialization also useful for explicit caller-provided sources.
  setSources(net,dem,envRaw,parseEnv=root.parseEnvironment108,supRaw=null,sourceVerification='unavailable',fullRaw=null,fullVerification='unavailable',ktRaw=null,ktVerification='unavailable'){
   if(typeof parseEnv!=='function')throw Error('Fusion108: load environment108.js first');
   const n=parseNetwork(net),d=validateDEM(dem),env=parseEnv(envRaw),ci=collisionIndex(env);
   this.network=n;this.roadTiles=n.tiles;this.terrain=d;this.environment=this.baseEnvironment=env;this.collisionTiles=this.baseCollisionTiles=ci;this.supplementEnabled=false;this.supplement=null;this.supplementError=null;this.illustrative=null;this.illustrativeEnabled=false;this.illustrativeError=null;this.legacySupplement1010=null;this.mabarCompatibility1010=false;this.mabarRestoreBlocked1010=false;this.fullSupplementError1011=null;this.fullSupplementCount1011=0;
   if(supRaw){try{this.supplement=buildSupplement108(n,env,ci,supRaw,parseEnv);if(this.sourceEverywhere)this.setSupplementEnabled(true)}catch(e){this.supplementError=String(e)}}
   if(this.supplement){
    const all=this.supplement.all.filter(b=>LEGACY_IDS1010.has(b.id)),part=composeMass1010(env,ci,all,{mlBuildings:all.length});
    const rawIndex=new Map();for(const b of all)for(let i=Math.floor(b.b[0]/64);i<=Math.floor(b.b[2]/64);i++)for(let j=Math.floor(b.b[1]/64);j<=Math.floor(b.b[3]/64);j++){const k=key(i,j);if(!rawIndex.has(k))rawIndex.set(k,[]);rawIndex.get(k).push(b)}
    this.legacySupplement1010={...part,all,supIndex:rawIndex}
   }
   if(fullRaw&&this.supplement?.all.length===664)try{
    this.supplement=mergeFullSupplement1011(env,ci,this.supplement,fullRaw,parseEnv,fullVerification);this.fullSupplementCount1011=51087;if(ktRaw){this.supplement=mergeFullSupplement1011(env,ci,this.supplement,ktRaw,parseEnv,ktVerification,17,26);this.fullSupplementCount1011=51104;}else this.fullSupplementError1011='K Teknik verified data pack unavailable';if(this.sourceEverywhere)this.setSupplementEnabled(true);
   }catch(e){this.fullSupplementError1011=String(e);if(this.sourceEverywhere&&this.supplement?.all?.length)this.setSupplementEnabled(true)}
   else if(fullRaw===null)this.fullSupplementError1011='Full-map source pack unavailable';
   // The older approximate layer may overlap real new source polygons.
   // Only keep it when full source data is unavailable (fallback, OFF).
   if(!this.fullSupplementCount1011&&typeof root.buildIllustrative1010==='function'&&Array.isArray(root.STREET_PROFILE109_DATA))try{
    if(sourceVerification==='mismatch')throw Error('Illustrative layer disabled: source fingerprint changed');
    if(sourceVerification==='verified'){if(typeof root.loadVerifiedIllustrative1010!=='function'||this.supplement?.all.length!==664||env.stats.validBuildings!==63010)throw Error('Verified source parse counts changed');this.illustrative=root.loadVerifiedIllustrative1010({parseEnv,collisionIndex,pre:root.ILLUSTRATIVE1010_DATA,profiles:root.STREET_PROFILE109_DATA})}
    else this.illustrative=root.buildIllustrative1010({net:n,dem:d,base:env,baseIndex:ci,supplement:this.supplement,parseEnv,profiles:root.STREET_PROFILE109_DATA,helpers:{localRoads,project,polygonGap108,segmentGap108,contains,indexCandidates108,buildingRing108,sampleDSM,collisionIndex}})
   }catch(e){this.illustrativeError=String(e)}
   this.ready=true;this.error=null;return this;
  },
  async load(){
   if(this.ready)return this;if(this.loading)return this.loading;
   this.loading=(async()=>{
    try{
     const expected={"data108/network.json.gz":"83a01e63c5533ed2f213741f3e0abe853f161e09ee9e56ef6aa381ed6daa4ed9","data108/terrain.json.gz":"de7b1010e973bd4d7e8b3d591ee726b61f8f2c40d1110c61e1f76fe620e7583a","data108/environment.json.gz":"babf08c8764d7b97abd685a3f227e4ecdeaa4ffa4eb646a5a1d293d8d39974f3","data108/supplement-ml.json.gz":"29edb227dd70331eba588493a0825029e6c02fccc7afe06b30f6d18f6b80ec9f"},fingerprints={};
     const [n,d,e,s,full,kt]=await Promise.all([...['data108/network.json.gz','data108/terrain.json.gz','data108/environment.json.gz'].map(p=>readGzip(p,fingerprints)),readGzip('data108/supplement-ml.json.gz',fingerprints).catch(()=>null),readGzip('data108/supplement-full1011.json.gz',fingerprints).catch(()=>null),readGzip('data108/supplement-kt-guard1011.json.gz',fingerprints).catch(()=>null)]);
     const keys=Object.keys(expected),state=keys.some(p=>fingerprints[p]!==null&&fingerprints[p]!==expected[p])?'mismatch':keys.every(p=>fingerprints[p]===expected[p])?'verified':'unavailable';
     const fullState=state==='verified'&&fingerprints['data108/supplement-full1011.json.gz']==='1dcd8294466d4ff284f5db9b100e0be1e95e907796f701464db0f0e7b36d9720'?'verified':'mismatch';const ktState=fullState==='verified'&&fingerprints['data108/supplement-kt-guard1011.json.gz']==='5e352a212ca1ef1ce0da3085ff1f96fb51626efd49c087da4d170e6d9e4d24ca'?'verified':'mismatch';return this.setSources(n,d,e,root.parseEnvironment108,s,state,full,fullState,kt,ktState);
    }catch(error){this.ready=false;this.enabled=false;this.error=error;throw error}finally{this.loading=null}
   })();return this.loading;
  }
 };
 // One inflater at a time, retain compressed blobs for a main-thread fallback.
 let inflate16=Promise.resolve();
 function decode16(blob){
  const local=()=>new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  if(typeof Worker==='undefined'||typeof reborn1012==='undefined'||!reborn1012||blob.size<110000)return local();
  const task=inflate16.then(()=>new Promise(resolve=>{
   let w,done=false;const timeout=setTimeout(()=>finish(null),16000);
   function finish(buf){
    if(done)return;done=true;clearTimeout(timeout);w?.terminate();
    if(buf)root.inflated16=(root.inflated16||0)+1;
    resolve(buf||local())
   }
   try{w=new Worker('map-worker16.js?v=1016r1');w.onmessage=e=>finish(e.data);
    w.onerror=e=>{e.preventDefault();finish(null)};w.postMessage(blob)
   }catch{finish(null)}
  }));
  inflate16=task.then(()=>{},()=>{});return task
 }
 async function readGzip(path,fingerprints){
  const r=await fetch(path);if(!r.ok)throw Error('Fusion108: '+path+' HTTP '+r.status);
  let b=await r.arrayBuffer(),a=new Uint8Array(b);
  if(fingerprints){try{if(!root.crypto?.subtle)fingerprints[path]=null;else fingerprints[path]=Array.from(new Uint8Array(await root.crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('')}catch{fingerprints[path]=null}}
  if(a[0]===31&&a[1]===139){if(typeof DecompressionStream==='undefined')throw Error('Fusion108: dekompresi gzip tidak tersedia');b=await decode16(new Blob([b]))}
  return JSON.parse(new TextDecoder().decode(b));
 }
 const API={Fusion108,parseNetwork,localRoads,nearest,clip,project,routeGraph,collisionIndex,obstructed,lineBlocked,sampleDSM,insideCore,radiusHitsRoad,buildSupplement108,mergeFullSupplement1011,polygonGap108,segmentGap108};
 if(typeof module!=='undefined'&&module.exports)module.exports=API;
 root.Fusion108=Fusion108;
})(typeof globalThis!=='undefined'?globalThis:this);
