'use strict';
// Opt-in fused source-authoritative mode. Query is explicit; legacy mode never
// loads the OSM packs, changes authored geometry, or writes expanded saves.
const fusionSelected108=new URLSearchParams(location.search).get('fusion')==='1';
const fusionActive108=()=>fusionSelected108&&Fusion108.enabled&&Fusion108.ready;
function saveKey108(key){
 if(!fusionSelected108)return key;
 if(key==='position9')return 'position108';
 if(key.startsWith('jp105-'))return 'jp108-'+key.slice(6);
 return key;
}
function saveBounds108(x,z,r=0){
 return Number.isFinite(x)&&Number.isFinite(z)&&(fusionSelected108?Math.hypot(x,z)+Math.max(0,r)<=5000:x>=-960+r&&x<=640-r&&z>=-640+r&&z<=760-r);
}
let retained108=null,overview108=null,retainedYardStats1010={plants:0,leaves:0};
const retainedNear108=(x,z,r=0)=>!!retained108&&Math.hypot(x-retained108.x,z-retained108.z)<=retained108.r+r;
function retainedConflict108(feature){
 if(!retained108)return false;
 if(feature.type==='building'&&feature.reimaginedNear1012===true)return false; // runtime-screened explicit neighbor, not arbitrary OSM overlay
 if(feature.type==='infill'&&districtHit1011(feature.x,feature.z,feature.radius||0))return true;
 const {x,z,r}=retained108;
 if(feature.b){const b=feature.b;return Math.hypot(Math.max(0,b[0]-x,x-b[2]),Math.max(0,b[1]-z,z-b[3]))<r;}
 return Number.isFinite(feature.x)&&Number.isFinite(feature.z)&&Math.hypot(feature.x-x,feature.z-z)<r+(feature.radius||0);
}
function buildRetained108(){
 // K Teknik green house is the user's reviewed V10.7 recognizable local
 // reconstruction, not a newly surveyed footprint. Actual OSM nearest
 // road is ~28m from its model center and no mapped building is within 30m.
 // Recheck source clearance on every candidate initialization.
 const x=5.75,z=-1.2,r=18;
 retained108=null;retainedYardStats1010={plants:0,leaves:0};
 Fusion108.retainedLandmarkConflict=retainedConflict108;
 // Cosmetic generated foliage only. Keep source/retained collision and actual
 // mapped fixtures untouched. Parked fleet placements must not be overgrown.
 Fusion108.cosmeticClearance1011=(X,Z,R=0)=>!districtHit1011(X,Z,R)&&!fleet.some(v=>v!==vehicle&&Number.isFinite(v.x+v.z)&&Math.hypot(X-v.x,Z-v.z)<Math.max(0,R)+(isBike9(v.type)?1.15:v.type===5?3.0:2.8));
 Fusion108.cosmeticRevision1011=(X,Z)=>fleet.filter(v=>v!==vehicle&&Number.isFinite(v.x+v.z)&&Math.hypot(X-v.x,Z-v.z)<65).map(v=>Math.round(v.x*2)+':'+Math.round(v.z*2)+':'+v.type).sort().join('|');
 if(!Fusion108.roadClear(x,z,r)||Fusion108.sourceBuildingCollision(x,z,r))return;
 retained108={x,z,r,label:'K Teknik · landmark V10.7 ilustratif'};
 house(x,z,-PI/2,13.4,7.55,0x9fc397,'pin');
 // Original reviewed yard props and lush source-model trees, placed only
 // inside the same road/building-clear landmark envelope.
 for(const [a,b,h,w] of [[2.22,4.89,7.6,3.5],[-3.58,-6.7,8,4.25],[11.64,-12,9.7,4.6],[-7,-9,9,4.25]]){
  if(Math.hypot(a-x,b-z)+w<=r+1&&Fusion108.roadClear(a,b,w)&&!Fusion108.sourceBuildingCollision(a,b,w))tree(a,b,h,w,true)
 }
 for(const [a,b,rot,L,N,R] of [[-4.6,-.6,.19,5.9,8,.185],[-7.54,1.06,.18,4.5,6,.179],[-4.23,5.1,.7,3,6,.21]]){
  if(Math.hypot(a-x,b-z)+L*.65<r&&Fusion108.roadClear(a,b,L*.65)&&!Fusion108.sourceBuildingCollision(a,b,L*.65))logs(a,b,rot,L,N,R)
 }
 // Recover original authored greenery texture, not a new building or route.
 // Use the exact retained house collision footprint + original tree/log
 // exclusion envelopes; all new geometry is decorative foliage or leaf litter.
 retainedYardStats1010=buildRetainedYard1010(x,z,r);
 at();
}
function buildRetainedYard1010(cx,cz,r){
 const stats={plants:0,leaves:0};
 // Existing V10.7 tree/wood assets (geometry unchanged). Avoid foliage
 // clipping into their trunks or opaque timber piles.
 const trunks=[[2.22,4.89,1.2],[-3.58,-6.7,1.2],[11.64,-12,1.3],[-7,-9,1.3]],timber=[[-4.6,-.6,3.835],[-7.54,1.06,2.925],[-4.23,5.1,1.95]],placed=[];
 const h=(i,j,s)=>{let q=Math.imul(i,73856093)^Math.imul(j,19349663)^Math.imul(s,83492791);q=Math.imul(q^(q>>>16),0x45d9f3b);return ((q^(q>>>16))>>>0)/4294967295};
 const safe=(X,Z,R)=>Math.hypot(X-cx,Z-cz)+R<=r-.3&&
  // Rotated authored house spans x±3.775, z±6.7; its original roof extends
  // farther. Keep decorative foliage off the entire roof/porch envelope.
  !(Math.abs(X-cx)<4.8+R&&Math.abs(Z-cz)<7.6+R)&&
  !trunks.some(([a,b,d])=>Math.hypot(X-a,Z-b)<d+R)&&
  !timber.some(([a,b,d])=>Math.hypot(X-a,Z-b)<d+R)&&
  !placed.some(([a,b,d])=>Math.hypot(X-a,Z-b)<d+R)&&
  Fusion108.roadClear(X,Z,R+.3)&&!Fusion108.sourceBuildingCollision(X,Z,R+.3)&&
  !occupied(X,Z,R+.15);
 // The retained yard is visibly distinct from an empty green field.
 // Reuse original leaf mesh routine rather than generic block geometry.
 // Deterministic scattered clusters are explicitly illustrative ground detail.
 const candidates=[];
 for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){
  const X=cx+2.05*(i+(h(i,j,101)-.5)*.6),Z=cz+2.05*(j+(h(i,j,102)-.5)*.6);
  if(!safe(X,Z,1.1)||h(i,j,103)<.30)continue;
  // Keep the restored bamboo stack and the through passage clear.
  if(Math.abs(X+.65)<2.2||X>-.5&&X<11&&Z< -7||X< -3&&Math.abs(Z+13)<2.8)continue;
  // Prefer the western (front facade) yard, but allow surrounding edges.
  candidates.push({X,Z,i,j,score:(X>cx?7:0)+Math.abs(Z-cz)*.25+h(i,j,104)*5});
 }
 candidates.sort((a,b)=>a.score-b.score||a.i-b.i||a.j-b.j);
 const prior=detail,priorSeed=seed;
 try{
  detail=0;at(); // base LOD plants visible even on Eco/Mabar
  for(const q of candidates){
   if(stats.plants>=20)break;
   const H=.58+h(q.i,q.j,110)*.74,R=H+.12;if(!safe(q.X,q.Z,R))continue;
   plant(q.X,q.Z,H);
   placed.push([q.X,q.Z,R]);stats.plants++;
  }
  // Low ground-only leaf litter; no collision. World level is existing DSM.
  // Keep elevations small and never put leaf triangles on roads or inside
  // the retained house/trees/logs. 24 quads max at the base LOD.
  const colors=[0x987441,0xbc985c,0x775d3b,0x9d8b4d,0x88673d];
  for(let i=-10;i<=10&&stats.leaves<24;i++)for(let j=-10;j<=10&&stats.leaves<24;j++){
   const X=cx+i*1.62+(h(i,j,121)-.5)*.8,Z=cz+j*1.62+(h(i,j,122)-.5)*.8;
   if(h(i,j,123)<.55||!safe(X,Z,.15))continue;
   const a=h(i,j,124)*PI*2,u=Math.cos(a),v=Math.sin(a),L=.07+h(i,j,125)*.09,W=L*.34;
   quad(P(X-u*L,.035,Z-v*L),P(X-v*W,.04,Z+u*W),P(X+u*L,.035,Z+v*L),P(X+v*W,.04,Z-u*W),colors[Math.floor(h(i,j,126)*colors.length)]);
   stats.leaves++;
  }
 }finally{detail=prior;seed=priorSeed;at()}
 return stats
}
function buildReimaginedStage1012(){
 const has=Fusion108.installReimagined1012?.((x,z,r)=>!districtHit1011(x,z,r)&&!occupied(x,z,r)&&!hit9(x,z,r,level(z,x)),[]);
 if(!has?.all.length)return;
 let enabled=true;try{enabled=localStorage.getItem('jp1012-reimagined')!=='off'}catch{}
 Fusion108.setIllustrativeEnabled(enabled,[]);refreshSupplement108();
}
let yardGreens1012=0;
function buildYardGreens1012(){
 yardGreens1012=0;if(!retained108)return;
 const before=detail,prev=seed;detail=0;seed=44112;at();
 const candidates=[[-5.2,-23.1,1],[-6.4,-21.7,1.3],[-8.3,-22.4,.87],[-6.8,-25.2,.92],[-4.9,-26.4,.7],[-8.9,-18.1,.85],[-7.3,-16.2,.62],[-5.7,-17.9,.72],[-3.8,-25,.54],[-11.7,-23.5,.96],[-12.2,-13.5,1.12],[2.8,-24.2,.92],[4.2,-22.8,.86],[5.4,-25.7,.78],[7.3,-23.7,1.2],[9.7,-24.9,.86],[11.9,-20.8,.72],[-10.6,18.1,.78],[-8.3,21.8,1],[-6.4,23,.66]];
 try{for(const [x,z,h] of candidates){const r=h*.65+.12;
  if(Math.abs(x)<2.6+r||Math.hypot(x-1.28,z+13.42)<2.8+r||occupied(x,z,r)||districtHit1011(x,z,r)||hit9(x,z,r,level(z,x))||!Fusion108.roadClear(x,z,r)||Fusion108.sourceBuildingCollision(x,z,r))continue;
  plant(x,z,h);yardGreens1012++;
 }}finally{at();seed=prev;detail=before}
}
function fusionStages108(){return [buildRetained108,buildDistrict1011,buildReimaginedStage1012,buildYardGreens1012,indexLots10,indexFloors81];}
function roofSource108(x,z,ceiling=Infinity){
 if(!fusionActive108())return -Infinity;
 let y=-Infinity;
 const list=Fusion108.collisionTiles?.get(Math.floor(x/64)+':'+Math.floor(z/64))||[];
 for(const b of list){
  let inside=false;for(let i=0,j=b.p.length-1;i<b.p.length;j=i++){
   const a=b.p[i],c=b.p[j];if((a[1]>z)!==(c[1]>z)&&x<(c[0]-a[0])*(z-a[1])/(c[1]-a[1])+a[0])inside=!inside;
  }
  if(!inside)continue;
  const top=Math.max(...b.p.map(p=>level(p[1],p[0])))+b.h;
  if(top<=ceiling)y=Math.max(y,top)
 }
 return y;
}
function fusionRoadName108(x,z){
 if(retainedNear108(x,z)&&!Fusion108.nearestRoad(x,z,15))return 'K Teknik';
 const q=Fusion108.nearestRoad(x,z,42),way=q?.e?.way;
 return q?(Fusion108.network.raw.names?.[way]||('Jalan OSM · '+(q.e.kind||'lokal'))):'Area terbuka · peta sumber';
}
function sourceRoadEdges108(x,z,range){
 const out=[],seen=new Set(),tiles=Fusion108.network?.tiles;
 if(!tiles)return out;
 for(let i=Math.floor((x-range)/256);i<=Math.floor((x+range)/256);i++)
 for(let j=Math.floor((z-range)/256);j<=Math.floor((z+range)/256);j++)
 for(const e of tiles.get(i+':'+j)||[]){if(!seen.has(e.id)){seen.add(e.id);out.push(e)}}
 return out;
}
function fusionLayerBlocked108(x,z,r){
 if(!fusionActive108()||!vehicle)return false;
 // Check the very small unresolved-layer index first. Regular driving
 // should not spend CPU scanning all road strips at every swept footprint sample.
 const net=Fusion108.network;
 if(!net.elevatedTiles108){const idx=net.elevatedTiles108=new Map();for(const e of net.edges)if(e.flags&4)for(let i=Math.floor(Math.min(e.ax,e.bx)/256);i<=Math.floor(Math.max(e.ax,e.bx)/256);i++)for(let j=Math.floor(Math.min(e.az,e.bz)/256);j<=Math.floor(Math.max(e.az,e.bz)/256);j++){const k=i+':'+j;if(!idx.has(k))idx.set(k,[]);idx.get(k).push(e)}}
 const hits=e=>{const u=e.dx,v=e.dz,L=e.length,t=clamp(((x-e.ax)*u+(z-e.az)*v)/(L*L),0,1);return Math.hypot(x-e.ax-u*t,z-e.az-v*t)<=e.width*.5+r};
 let elevated=false;
 for(let i=Math.floor((x-18-r)/256);i<=Math.floor((x+18+r)/256);i++)for(let j=Math.floor((z-18-r)/256);j<=Math.floor((z+18+r)/256);j++)if((net.elevatedTiles108.get(i+':'+j)||[]).some(hits))elevated=true;
 if(!elevated)return false;
 return !sourceRoadEdges108(x,z,18+r).some(e=>!(e.flags&12)&&hits(e));
}
function drawFusionMap108(g,x,z,range,scale){
 if(!fusionActive108())return;
 const net=Fusion108.network;
 if(scale<.16){
  if(!overview108){
   const cv=document.createElement('canvas');cv.width=cv.height=800;const c=cv.getContext('2d');c.setTransform(.08,0,0,.08,400,400);
   c.fillStyle='#b9cfad';c.beginPath();c.arc(0,0,5000,0,PI*2);c.fill();
   for(let pass=0;pass<2;pass++){c.lineWidth=pass?8:5;c.strokeStyle=pass?'#6d807a':'#9a9d93';c.beginPath();for(const e of net.edges){if(Boolean(e.flags&12)===Boolean(pass))continue;c.moveTo(e.ax,e.az);c.lineTo(e.bx,e.bz)}c.stroke()}
   overview108=cv;
  }
  g.drawImage(overview108,-5000,-5000,10000,10000);return;
 }
 const edges=sourceRoadEdges108(x,z,range),env=Fusion108.environment;
 if(scale>.58&&env?.tiles){const seen=new Set();g.fillStyle='#d3c4ad';
  for(let i=Math.floor((x-range)/256);i<=Math.floor((x+range)/256);i++)for(let j=Math.floor((z-range)/256);j<=Math.floor((z+range)/256);j++)
  for(const b of env.tiles.get(i+':'+j)?.buildings||[]){if(seen.has(b.id))continue;seen.add(b.id);if(b.flags&8)continue;g.fillStyle=b.flags&16?'#a9bfc4':'#d3c4ad';g.beginPath();b.p.forEach((p,k)=>k?g.lineTo(...p):g.moveTo(...p));g.closePath();g.fill()}
 }
 g.lineCap=g.lineJoin='round';
 for(let pass=0;pass<2;pass++){
  g.strokeStyle=pass?'#fffdf3':'#a5a79a';
  for(const e of edges){if(pass&&e.flags&12)continue;g.lineWidth=Math.max(1.4/scale,e.width+(pass?0:1.2/scale));g.beginPath();g.moveTo(e.ax,e.az);g.lineTo(e.bx,e.bz);g.stroke()}
 }
 if(retained108){g.fillStyle='#ecaa43';g.fillRect(1.97,-7.9,7.55,13.4)}
}
function initializeFleet108(){
 // Original nine vehicle model types are retained. Spawn locations are
 // game placements, never represented as real parked vehicles.
 const done=[];
 for(let i=0;i<fleet.length;i++){
  const v=fleet[i],q=Fusion108.laneMatch(v.x,v.z,512)||Fusion108.laneMatch(0,0,512);
  let place=i===0&&retained108?{x:1.28,z:-13.42,yaw:4.63,paint8:0}:null;const body=isBike9(v.type)?1.1:2.8;
  if(q)for(let k=0;k<100&&!place;k++){
   const side=k%2?1:-1,along=(Math.floor(k/2)%10-4.5)*5,offset=q.width+body+2+Math.floor(k/20)*4.5;
   const a=q.x+Math.sin(q.yaw)*along+Math.cos(q.yaw)*offset*side,b=q.z-Math.cos(q.yaw)*along+Math.sin(q.yaw)*offset*side;
   if(saveBounds108(a,b,body)&&Fusion108.roadClear(a,b,body)&&!Fusion108.sourceBuildingCollision(a,b,body)&&!retainedNear108(a,b,body)&&!districtHit1011(a,b,body)&&Math.hypot(a,b)>26&&done.every(p=>Math.hypot(p.x-a,p.z-b)>p.r+body+1))place={x:a,z:b,yaw:q.yaw};
  }
  if(!place){for(let k=0;k<240&&!place;k++){
    const angle=k*2.399963,r=18+Math.floor(k/12)*8,a=Math.sin(angle)*r,b=Math.cos(angle)*r;
    if(saveBounds108(a,b,body)&&Fusion108.roadClear(a,b,body)&&!Fusion108.sourceBuildingCollision(a,b,body)&&!retainedNear108(a,b,body)&&!districtHit1011(a,b,body)&&Math.hypot(a,b)>26&&done.every(p=>Math.hypot(p.x-a,p.z-b)>p.r+body+1))place={x:a,z:b,yaw:angle};
   }}
  if(!place)throw Error('Tidak ada ruang aman untuk garasi sumber');
  Object.assign(v,place,{deck:false});done.push({...place,r:body});
 }
}
function composedArrival108(x,z,ride=false){
 const nearest=Fusion108.laneMatch(x,z,512);
 if(!retainedNear108(x,z,3)||!retained108)return nearest;
 // The retained user-reviewed house's road-facing wall is western (the
 // authored local +z facade rotates to world -x). The source road remains
 // authoritative. Walkers may look at the house without changing lane
 // direction; vehicle starts still require a legal driving heading.
 const {x:hx,z:hz}=retained108;
 let best=null;
 for(const e of sourceRoadEdges108(hx,hz,72)){
  if(e.flags&12||e.width<1.4||e.length<2)continue;
  const n=Math.max(2,Math.ceil(e.length/2.5));
  for(let i=0;i<n;i++){
   const t=(i+.5)/n,X=e.ax+e.dx*t,Z=e.az+e.dz*t,d=Math.hypot(X-hx,Z-hz);
   if(d<21||d>68||Fusion108.sourceBuildingCollision(X,Z,.8)||!Fusion108.usableRoad(X,Z,.65))continue;
   let blocked=false;
   for(let u=4;u<d-retained108.r;u+=3)if(Fusion108.sourceBuildingCollision(X+(hx-X)*u/d,Z+(hz-Z)*u/d,.6)){blocked=true;break}
   if(blocked)continue;
   const look=Math.atan2(hx-X,Z-hz),front=(hx-X)/d,facadePenalty=(1-Math.max(-1,Math.min(1,front)))*20;
   for(const dir of [1,-1]){
    if((dir===1&&e.flags&2)||(dir===-1&&e.flags&1))continue;
    const yaw=Math.atan2(e.dx*dir,-e.dz*dir),angle=Math.abs(Math.atan2(Math.sin(look-yaw),Math.cos(look-yaw)));
    if(ride&&angle>.65)continue;
    const score=Math.abs(d-28)+facadePenalty+(ride?angle*70:angle*2);
    if(!best||score<best.score)best={x:X,z:Z,yaw:ride?yaw:look,edge:e,way:e.way,flags:e.flags,width:e.width*.5,score,lookAtRetained:!ride};
   }
  }
 }
 return best||nearest;
}
function sourceStart108(x=0,z=0,ride=false){
 if(!fusionActive108())return false;
 const yard=!ride&&retained108&&((x===-.88&&z===-16.58)||(x===-2.758&&z===-20.211));
 const q=yard&&!occupied(x,z,.35)&&!hit9(x,z,.3,level(z,x))?{x,z,yaw:2.478}:composedArrival108(x,z,ride);
 if(!ride&&q&&x===-633&&z===324)q.yaw=1.665;
 if(!ride&&q&&x===-631.7&&z===318.4)q.yaw=-1.66;
 if(!q||Fusion108.sourceBuildingCollision(q.x,q.z,.4)){notice('Akses jalan publik belum tersedia di titik ini');return false;}
 if(vehicle)park(false);
 stop();resetSourceLife108();resetInput();setPin105(null);resetFeet81();selected=-1;orbit=false;flying=false;auto=false;speed=0;pilot=false;
 Object.assign(pos,{x:q.x,z:q.z,yaw:q.yaw,pitch:tps?-.17:0,deck:false});feet81=level(pos.z,pos.x);mapBase106=null;cached106=null;dirty=true;
 if(ride)spawn(0);
 // The source/landmark caveat remains in the menu and persistent attribution;
 // keep the first playable view unobstructed. Failure toasts remain unchanged.
 updateUI();return true;
}
function fusionTestPosition108(x,z,ride=false){return sourceStart108(x,z,ride);}


// Optional ML roofprints: preference belongs only to the candidate mode,
// not V10.7. Keep collision and rendered environment switched together.
const mlPref108='jp108-ml-layer',illustrativePref1010='jp1012-reimagined';
function sourceLayerGuards1010(){return [{x:pos.x,z:pos.z,r:vehicle?(isBike9(vehicle.type)?1:2.1):.45},...fleet.map(v=>({x:v.x,z:v.z,r:isBike9(v.type)?.85:v.type===5?2.4:1.9}))]}
function invalidateSourceLayers1010(){gpu?.outer108?.invalidateEnvironment?.();resetSourceLife108();mapBase106=null;cached106=null;dirty=true;refreshSupplement108()}
function sourceIllustrativeToggle1010(on,blockers=null,quiet=false){if(!fusionSelected108||!Fusion108.illustrative?.all.length||Fusion108.mabarCompatibility1010||Fusion108.enhancedRoom1011)return false;if(!Fusion108.setIllustrativeEnabled(on,blockers||sourceLayerGuards1010())){if(!quiet)notice('Pindahkan pemain dan kendaraan dari tapak ilustratif sebelum mengaktifkannya.');return false}invalidateSourceLayers1010();try{localStorage.setItem(illustrativePref1010,on?'on':'off')}catch{}return true}
function sourceRoomCompatibility1010(on){if(!fusionActive108()||!Fusion108.ready||typeof Fusion108.setMabarCompatibility1010!=='function')return {ok:false};const q=Fusion108.setMabarCompatibility1010(on,sourceLayerGuards1010());if(q?.ok)invalidateSourceLayers1010();if(q?.restoreBlocked)notice('Detail solo belum dipulihkan karena pemain/kendaraan berada di tapak estimasi. Pindah lalu aktifkan lagi.');return q}
function refreshSupplement108(){
 const b=document.getElementById('mlToggle108'),d=document.getElementById('illustrativeToggle1010'),a=document.getElementById('fusionAttribution108'),s=Fusion108.supplement,room=!!Fusion108.mabarCompatibility1010,n=room?424:s?.all.length;
 if(b){b.disabled=!s?.all.length||room||!!Fusion108.enhancedRoom1011;b.textContent=s?.all.length?'Atap ML · '+(Fusion108.supplementEnabled?'ON':'OFF')+' ('+n+')'+(room?' · Mabar dasar':''):'Atap ML · tidak tersedia';b.setAttribute('aria-pressed',String(!!Fusion108.supplementEnabled))}
 if(d){d.disabled=!Fusion108.illustrative?.all.length||room||!!Fusion108.enhancedRoom1011;d.textContent=room?'Reimagined · OFF (Mabar lama)':Fusion108.illustrative?.all.length?'Reimagined lokal · '+(Fusion108.illustrativeEnabled?'ON':'OFF')+' ('+Fusion108.illustrative.all.length+')':'Reimagined lokal · tidak tersedia';d.setAttribute('aria-pressed',String(!!Fusion108.illustrativeEnabled))}
 if(a)a.textContent='Jelajah 5 km · © OpenStreetMap contributors · ODbL · Copernicus WorldDEM-30'+(Fusion108.supplementEnabled?' · Overture/Google & Microsoft Open Buildings (ML, estimasi)':' · sumber, tinggi & dekorasi estimasi')+(Fusion108.illustrativeEnabled?' · Reimagined lokal, lot artistik':'')+(room?' · Mabar: collision V10.9':Fusion108.enhancedRoom1011?' · Mabar peta penuh (versi sama)':'')+(Fusion108.fullSupplementError1011?' · data peta penuh belum tersedia':'');
}
function prepareSupplement108(){
 let on=true;try{on=localStorage.getItem(mlPref108)!=='off'}catch{}
 Fusion108.setSupplementEnabled(on);Fusion108.setIllustrativeEnabled?.(false,[]);
 refreshSupplement108()
}
function sourceSupplementToggle108(on,blockers=null,quiet=false){
 if(!fusionSelected108||!Fusion108.supplement?.all.length||Fusion108.mabarCompatibility1010)return false;
 const guards=blockers||sourceLayerGuards1010();
 if(!Fusion108.setSupplementEnabled(on,guards)){
  if(!quiet)notice('Tidak bisa mengaktifkan atap ML: posisi pemain/kendaraan berada pada tapak estimasi. Pindah lebih dulu.');
  return false
 }
 // Renderer clears all old overlay tiles synchronously; next draw loads the
 // newly selected matching collision/visible environment. No stale blocker.
 gpu?.outer108?.invalidateEnvironment?.();
 resetSourceLife108();mapBase106=null;cached106=null;dirty=true;
 try{localStorage.setItem(mlPref108,on?'on':'off')}catch{}
 refreshSupplement108();return true
}
function checkSupplementRestore108(o){
 if(!fusionActive108()||!o?.point)return;
 const guards=[{x:o.point.x,z:o.point.z,r:.85},...(o.cars||[]).map(v=>({x:v[0],z:v[1],r:isBike9(v[3])?.85:v[3]===5?2.4:1.9}))];
 if(Fusion108.supplementEnabled&&guards.some(p=>Fusion108.supplementCollision(p.x,p.z,p.r))){
  sourceSupplementToggle108(false,[],true);
  notice('Atap ML dimatikan agar posisi simpanan lama tetap aman.')
 }
 if(Fusion108.illustrativeEnabled&&guards.some(p=>Fusion108.illustrativeCollision(p.x,p.z,p.r))){sourceIllustrativeToggle1010(false,[],true);notice('Reimagined dimatikan agar posisi simpanan lama tetap aman.')}
}

function setupFusionMenus108(){
 const b=document.getElementById('expanded108');
 if(b){
  b.onclick=()=>location.assign(fusionSelected108?'index.html':'index.html?fusion=1');
  if(fusionSelected108)b.lastChild.textContent='Kembali ke V10.7';
  else b.lastChild.textContent='Jelajah 5 km · V10.12 Reimagined';
 }
 if(!fusionSelected108)return;
 document.body.classList.add('fusion108-mode');
 const version=document.querySelector('.version');if(version)version.textContent='V10.12 Reimagined · 5 km';
 const panel=document.getElementById('places'),box=document.createElement('div');box.id='fusionPoints108';box.className='row9';
 for(const [label,x,z] of [['Rumah Hijau',-2.758,-20.211],['Al-Muhtadin',-633,324],['Masjid Al-Ikhlas',-631.7,318.4],['Saung simpang · Gang Jemuran',-1,42.98],['Simpang kampung',131,129],['Teras jemuran',217,145],['K Teknik · akses OSM',0,0],['Vida / Tirta Utama',-360,-138],['Pangkalan 2',3210.8,1647],['Mirah 4',4348.6,730.85]]){
  const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.onclick=()=>{const run=()=>sourceStart108(x,z,!['Rumah Hijau','Al-Muhtadin','Masjid Al-Ikhlas','Saung simpang · Gang Jemuran','Teras jemuran'].includes(label));if(onHome)enterGame(run);else{hide();run()}};box.append(btn);
 }
 const decor=document.createElement('button');decor.type='button';decor.textContent='Detail ilustratif ON';decor.onclick=()=>{Fusion108.inferred=Fusion108.inferred===false;decor.textContent=Fusion108.inferred?'Detail ilustratif ON':'Dekorasi tambahan OFF';dirty=true};box.append(decor);
 const ml=document.createElement('button');ml.id='mlToggle108';ml.type='button';ml.textContent='Atap ML · menunggu data';ml.disabled=true;ml.onclick=()=>sourceSupplementToggle108(!Fusion108.supplementEnabled);box.append(ml);const dense=document.createElement('button');dense.id='illustrativeToggle1010';dense.type='button';dense.textContent='Reimagined lokal · menunggu data';dense.disabled=true;dense.onclick=()=>sourceIllustrativeToggle1010(!Fusion108.illustrativeEnabled);box.append(dense);panel?.append(box);
 const info=document.createElement('details');info.className='fusion-note108';
 const title=document.createElement('summary');title.textContent='Tentang peta 5 km dan akurasi lokasi';
 const note=document.createElement('p');
 note.textContent='Jalan mengikuti OpenStreetMap. Kontur berasal dari Copernicus WorldDEM-30. Lebar jalan, tinggi, tampilan bangunan dan vegetasi banyak yang masih perkiraan. Rumah Hijau, Al-Muhtadin, masjid dan beberapa teras dibuat berdasarkan referensi lokal. Navigasi manual. Tur dan pekerjaan lokal tersedia di mode V10.7. Data tapak Solo mencakup Overture 2026-12-16.0 dari Google dan Microsoft Open Buildings. Reimagined menambah lot artistik lokal dari gaya V10.7, bukan bangunan terpetakan. Jalan, kontur dan tapak sumber tidak diubah. Mabar dasar memakai 424 tapak tambahan yang kompatibel; lot artistik solid hanya Solo. Mainkan versi yang sama agar objek sekitar terlihat serupa.';
 info.append(title,note);panel?.append(info);
}

// Staged enhanced-room geometry lock (no production WSS endpoint configured).
// Same-build token pins immutable approved geometry/source policy; unsupported
// or unverified/offline packs must use legacy rooms, never advertise full.
window.PadurenanRoomGeometry1010={
 getMapToken(){return fusionActive108()&&Fusion108.ready&&Fusion108.fullSupplementCount1011===51104&&!Fusion108.fullSupplementError1011? 'padurenan-v1010-geo-sha256:05e84629b504877a7fd5610990f4566f5e1ae84f11ba7ed95153d7b390a61ecf':null},
 lock(map){if(map!==this.getMapToken()||Fusion108.mabarCompatibility1010)return {ok:false};if(Fusion108.enhancedRoom1011===map)return {ok:true,map};if(Fusion108.enhancedRoom1011)return {ok:false};
  const blockers=sourceLayerGuards1010();if(blockers.some(p=>Fusion108.supplementCollision(p.x,p.z,p.r||0)))return {ok:false};Fusion108.enhancedBefore1011={supplement:Fusion108.supplementEnabled,illustrative:Fusion108.illustrativeEnabled};if(!Fusion108.setSupplementEnabled(true,blockers))return {ok:false};Fusion108.setIllustrativeEnabled(false,[]);Fusion108.enhancedRoom1011=map;invalidateSourceLayers1010();return {ok:true,map}},
 isLocked(map){return !!map&&Fusion108.enhancedRoom1011===map&&map===this.getMapToken()&&Fusion108.supplementEnabled&&!Fusion108.illustrativeEnabled&&!Fusion108.mabarCompatibility1010&&Fusion108.environment.stats.mlBuildings===Fusion108.supplement.all.length},
 unlock(map){if(map!==Fusion108.enhancedRoom1011)return;Fusion108.enhancedRoom1011=null;const prev=Fusion108.enhancedBefore1011;Fusion108.enhancedBefore1011=null;if(prev&&!prev.supplement)Fusion108.setSupplementEnabled(false,[]);invalidateSourceLayers1010();return {ok:true}}
};
