'use strict';
const parked9=fleet.map(v=>({...v}));
let drops9;
let weather9=0,photo9=false,shutter9=false,mark9=null,stats9=false,frames9=0,start9=0;
const sky9=[0,.34,.68,.77,.94,.23],wet9=[0,0,0,.44,.95,.7];
function pin9(g,sc){
 const label=$('#dist9');label.hidden=!mark9;
 if(!mark9)return;
 const dx=mark9.x-pos.x,dz=mark9.z-pos.z,d=Math.hypot(dx,dz);
 const t=Math.min(1,125/sc/Math.max(.001,d));
 label.textContent=guidance105();
 g.save();g.strokeStyle='#ba392b';g.lineWidth=5/sc;g.setLineDash([8/sc,8/sc]);
 g.beginPath();if(!route105.length){g.moveTo(pos.x,pos.z);g.lineTo(pos.x+dx*t,pos.z+dz*t)}g.stroke();
 g.setLineDash([]);g.fillStyle='#ef503a';g.strokeStyle='white';g.beginPath();g.arc(pos.x+dx*t,pos.z+dz*t,14/sc,0,7);g.fill();g.stroke();g.restore()
}
function setupChart9(){
 const chart=$('#chart9'),g=chart.getContext('2d'),pane=$('#mapPane9');
 let x,z,k=3,drag=null,mapMessage='';
 const teleport=document.createElement('button');teleport.id='teleport109';teleport.type='button';teleport.textContent='Teleport ke pin';teleport.hidden=true;$('#favorite105').after(teleport);
 const extraBlocked=(X,Z,r)=>retainedNear108(X,Z,r)||fleet.some(v=>Math.hypot(v.x-X,v.z-Z)<r+(isBike9(v.type)?1.1:2.8));
 const compare=document.createElement('button');
 compare.type='button';compare.id='pinCompare';compare.textContent='Bandingkan';compare.hidden=true;
 $('#reading9').after(compare);
 let surveyPin=null;
 compare.onclick=()=>{if(surveyPin?.pin===mark9)surveyMode9(surveyPin.index)};
 function exactLanding(X,Z){
  if(!Number.isFinite(X+Z)||!open81(X,Z,.35))return {ok:false,reason:'Pin di luar batas peta'};
  const floor=floor81(X,Z),ground=level(Z,X);
  if(!Number.isFinite(floor))return {ok:false,reason:'Permukaan belum siap. Coba lagi.'};
  const elevated=floor-ground>1.5;
  const blocked=!elevated&&(occupied(X,Z,.26)||hit9(X,Z,.26,floor)||
   fleet.some(v=>Math.hypot(v.x-X,v.z-Z)<(isBike9(v.type)?1.15:2.7))||
   outside1012(X,Z)&&MapRefine109.waterBlocked108(Fusion108.environment.raw,X,Z,.22));
  const air=flying||blocked;
  return {ok:true,x:X,z:Z,y:floor+(air?3:0),air,elevated}
 }
 teleport.onclick=()=>{
  if(reborn1012&&crew15?.riding)return notice("Turun dulu");
  if(!mark9||onHome)return;
  const geo=fusionActive108();
  const q=geo?MapRefine109.landing(Fusion108,mark9.x,mark9.z,extraBlocked):exactLanding(mark9.x,mark9.z);
  if(!q.ok){mapMessage=q.reason;render();return}
  if(vehicle)park(false);
  stop();resetSourceLife108();resetInput();setPin105(null);resetFeet81();
  selected=-1;orbit=auto=paused=pilot=false;speed=armDistance=bob=stride=gait=impact9=air9=run9=0;
  heading9=null;walking6=[0,0];flying=!!q.air;
  Object.assign(pos,{x:q.x,z:q.z,yaw:q.yaw??pos.yaw,pitch:tps?-.17:0,deck:false});
  feet81=q.y??level(q.z,q.x);mapBase106=null;cached106=null;lastMap=-100;dirty=true;updateUI();
  notice(geo?(q.distance>.05?'Teleport · digeser '+Math.round(q.distance)+' m ke '+q.name:'Teleport ke pin'):
   q.air?'Di atas pin · mode terbang':q.elevated?'Tiba di permukaan atas':'Tiba di pin');
  mapMessage='';surveyPin=null
 };
 function render(){
  if(pane.hidden)return;
  const w=chart.clientWidth,h=chart.clientHeight,d=Math.min(2,devicePixelRatio);
  chart.width=w*d;chart.height=h*d;
  g.scale(d,d);g.fillStyle='#c3dbbd';g.fillRect(0,0,w,h);
  g.save();g.translate(w/2,h/2);g.scale(k,k);g.rotate(.262);g.translate(-x,-z);
  outerMap1012(g,x,z,Math.hypot(w,h)/(2*k)+120,k);
  if(reborn1012){g.strokeStyle="#498c7d";g.lineWidth=1.4/k;g.beginPath();g.arc(0,0,5000,0,2*PI);g.stroke()}
  if(fusionActive108()){drawFusionMap108(g,x,z,Math.max(w,h)/(2*k)+120,k);g.strokeStyle='#498c7d';g.lineWidth=1.4/k;g.beginPath();g.arc(0,0,5000,0,2*PI);g.stroke()}else{
  g.fillStyle='#99be86';g.fillRect(42,-61,42,64);
  g.fillStyle='#81bfca';g.beginPath();for(let a of water5)g.lineTo(...a);g.fill();
  g.beginPath();for(let a of pond10)g.lineTo(...a);g.fill();
  g.save();g.strokeStyle='#498c7d';g.lineWidth=1.4/k;g.setLineDash([5/k,5/k]);
  g.beginPath();g.arc(5.75,-1.2,250,0,2*PI);g.stroke();g.strokeStyle="#c06c37";g.beginPath();g.arc(5.75,-1.2,500,0,2*PI);g.stroke();g.restore();
  g.fillStyle='#d6c5a8';
  for(const [a,b,u,v,r] of lots){g.save();g.translate(a,b);g.rotate(-r);g.fillRect(-u/2,-v/2,u,v);g.restore()}
  g.lineCap=g.lineJoin='round';
  for(let c of [0,1]){
   g.lineWidth=Math.max(2/k,3.5)+(c?0:2/k);g.strokeStyle=c?'#fffdf3':'#a3b29e';
   for(let path of paths){g.beginPath();for(let a of path)g.lineTo(...a);g.stroke()}
  }
  g.fillStyle='#eead4b';g.fillRect(1.97,-7.9,7.55,13.4);}
  const point=(a,b,r,c)=>{g.fillStyle=c;g.strokeStyle='white';g.lineWidth=2/k;g.beginPath();g.arc(a,b,r/k,0,7);g.fill();g.stroke()};
  if(!fusionActive108()&&(!reborn1012||k>.55))for(let i=0;i<surveyViews9.length;i++){
   if(i>=61&&k<.74)continue;
   const c=observation9(i);point(c.x,c.z,i<61?3.8:2.8,i<61?'#16806d':'#9e8051')
  }
  if(k>.7)for(let v of fleet)point(v.x,v.z,4,'#cb8325');
  drawGPS105(g,4/k);
  if(mark9){g.strokeStyle='#b63e2a';g.lineWidth=2/k;g.setLineDash([5/k,5/k]);g.beginPath();g.moveTo(...(route105.at(-1)||[pos.x,pos.z]));g.lineTo(mark9.x,mark9.z);g.stroke();g.setLineDash([]);point(mark9.x,mark9.z,7,'#bf3e29')}
  if(reborn1012)crew15?.map(g,k,false);
  point(pos.x,pos.z,7,'#1164ab');g.restore();
  g.font='bold 12px system-ui';g.lineWidth=3;g.strokeStyle='#fffdf3';g.fillStyle='#194334';
  const used=[];
  if(!fusionActive108())for(let i of [0,8,40,41,42,43,44,45,46,47,48,49,50,51,34,35,37,38,36,39,18,4,5,2,19,23,3,15,10,26,31,33,17]){
   let [name,,a,b]=places[i],u=w/2+k*((a-x)*cos(.262)-(b-z)*sin(.262)),v=h/2+k*((a-x)*sin(.262)+(b-z)*cos(.262))-12;
   const tw=g.measureText(name).width;
   if(u<0||u>w||v<13||v>h-5)continue;
   u=clamp(u-tw/2,5,w-tw-5);
   if(used.some(([a,b,l])=>u<a+l+10&&u+tw+10>a&&abs(b-v)<23))continue;
   used.push([u,v,tw]);g.strokeText(name,u,v);g.fillText(name,u,v)
  }
  if(fusionActive108()||outside1012(x,z)){
   g.font='600 11px system-ui';g.strokeStyle='#fffdf3';g.fillStyle='#345952';g.lineWidth=3;g.lineJoin='round';
   for(const p of MapRefine109.labels(Fusion108,x,z,k,w,h,t=>g.measureText(t).width)){g.strokeText(p.name,p.u,p.v);g.fillText(p.name,p.u,p.v)}
  }
  g.fillText('↑ U',12,22);
  const length=k>3?20:k>.85?50:k>.2?100:k>.07?500:1000;
  g.strokeStyle='#244e40';g.lineWidth=2;g.strokeRect(13,h-13,k*length,2);
  g.fillText(length+' m',13,h-19);
  teleport.hidden=onHome;teleport.disabled=!mark9;
  compare.hidden=!mark9||surveyPin?.pin!==mark9;
  $('#reading9').textContent=mapMessage||(mark9?
   Math.round(Math.hypot(mark9.x-pos.x,mark9.z-pos.z))+' m ke pin'+(vehicle?' · Kendaraan akan diparkir':''):
   'Ketuk peta untuk pasang pin, lalu pilih Teleport ke pin.');
  $('#favorite105').disabled=$('#gps105').disabled=$('#clear9').disabled=!mark9;lastMap=-100;dirty=true
 }
 const center=()=>{if(reborn1012)window.populateDoors15?.();mapMessage='';x=pos.x;z=pos.z;render()};
 $('#openMap9').onclick=$('#mini').onclick=()=>{menu('#mapPane9');center()};
 $('#ring102').onclick=()=>{x=fusionActive108()?0:5.75;z=fusionActive108()?0:-1.2;k=Math.min(chart.clientWidth,chart.clientHeight)/(wide1012()?10500:1100);render()};
 $('#less9').onclick=()=>{k=Math.max(wide1012()?.025:.25,k/1.65);render()};
 $('#more9').onclick=()=>{k=Math.min(12,k*1.65);render()};
 $('#center9').onclick=center;$('#clear9').onclick=()=>{mapMessage='';setPin105(null);render()};
 addEventListener('resize',render);
 function local(u,v){return [(u*cos(.262)+v*sin(.262))/k,(v*cos(.262)-u*sin(.262))/k]}
 const fingers15=new Map();let pinch15=null;
 if(reborn1012){
  const h=pane.querySelector('h2'),search=document.createElement('input'),list=document.createElement('datalist');
  h.textContent='Bekasi';list.id='landmarks15';search.setAttribute('list',list.id);search.placeholder='Cari lokasi';search.setAttribute('aria-label','Cari lokasi');search.id='search15';
  const data=places.map(a=>[a[0],a[2],a[3]]).concat(world15.districts.slice(-3));
  const extra15=new Set();
  for(const [label] of data){const o=document.createElement('option');o.value=label;list.append(o)}
  h.after(search,list);
  window.populateDoors15=()=>{for(const a of doors15)if(!extra15.has(a[0])){
   extra15.add(a[0]);data.push(a);const o=document.createElement('option');o.value=a[0];list.append(o)
  }};
  search.onchange=()=>{const term=search.value.trim().toLowerCase(),a=term&&data.find(v=>v[0].toLowerCase().includes(term));if(!a)return;
   x=a[1];z=a[2];k=2.5;setPin105({x,z});mapMessage=a[0];render()};
  search.onkeydown=e=>{if(e.key==='Enter'){search.onchange();search.blur()}};
  setInterval(()=>{if(!pane.hidden&&crew15?.active&&!drag&&!pinch15)render()},600)
 }
 chart.onpointerdown=e=>{chart.setPointerCapture(e.pointerId);
 if(reborn1012){
  fingers15.set(e.pointerId,[e.clientX,e.clientY]);
  if(fingers15.size>=2){
   const [a,b]=fingers15.values();pinch15=[k,Math.max(1,Math.hypot(a[0]-b[0],a[1]-b[1]))];drag=null;return
  }
 }
 drag=[e.clientX,e.clientY,x,z,e.pointerId]};
 chart.onpointermove=e=>{
  if(pinch15){
   fingers15.set(e.pointerId,[e.clientX,e.clientY]);const [a,b]=fingers15.values();
   if(b){k=clamp(pinch15[0]*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch15[1],.025,12);render()}return
  }
  if(drag?.[4]!==e.pointerId)return;
  const [u,v]=local(e.clientX-drag[0],e.clientY-drag[1]);x=drag[2]-u;z=drag[3]-v;render()
 };
 chart.onpointercancel=()=>{drag=pinch15=null;fingers15.clear()};
 chart.onpointerup=e=>{fingers15.delete(e.pointerId);if(fingers15.size<2)pinch15=null;
  if(drag?.[4]!==e.pointerId)return;
  if(Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6){
   const rect=chart.getBoundingClientRect();x=drag[2];z=drag[3];
   const [a,b]=local(e.clientX-rect.left-rect.width/2,e.clientY-rect.top-rect.height/2);
   let chosen=-1,best=10;
   if(!fusionActive108()&&(!reborn1012||k>.55))for(let i=0;i<61;i++){
    const c=observation9(i),d=k*Math.hypot(c.x-x-a,c.z-z-b);
    if(d<best){chosen=i;best=d}
   }
   if(chosen>=0&&onHome){drag=null;surveyMode9(chosen);return}
   mapMessage='';if(open81(x+a,z+b,.35)){
    setPin105({x:x+a,z:z+b});
    surveyPin=chosen>=0?{pin:mark9,index:chosen}:null
   }else{setPin105(null);mapMessage=wide1012()?'Titik di luar radius 5 km':'Titik di luar peta'}
   render()
  }
  drag=null
 }
}
function showPhoto104(enabled){
 hide();resetInput();photo9=enabled;$('#lens9').value=100;$('#photo9').hidden=!enabled;
 document.body.classList.toggle('photo9',enabled);dirty=true
}
function after9(now,c){
 const target=gl?view:ctx.canvas;
 if(!gl){
  target.style.filter=cloud104?'saturate('+(1-cloud104*.48)+') brightness('+(1-cloud104*.26)+')':'';
  if(drops9)drops9.hidden=true;
  if(rain104>.01&&floor81(c.x,c.z)<c.y){
   if(!drops9){
    drops9=document.createElement('canvas');drops9.id='rain9';target.after(drops9);
    drops9.width=480;drops9.height=480
   }
   drops9.hidden=false;const rain=drops9.getContext('2d');rain.clearRect(0,0,480,480);
   rain.strokeStyle='#e7f9ff66';rain.beginPath();
   for(let i=0;i<rain104*162;i++){
    let x=((i*.617+townTime*.23*wind105)%1)*480,y=((i*.353+townTime*1.5)%1)*480;
    rain.moveTo(x,y);rain.lineTo(x+1.8*wind105,y+9)
   }
   rain.stroke()
  }
 }
 if(shutter9){
  shutter9=false;const a=document.createElement('a');
  let shot=target;
  if(!gl&&(cloud104||rain104)){
   shot=document.createElement('canvas');shot.width=W;shot.height=H;
   const g=shot.getContext('2d');g.filter=target.style.filter;g.drawImage(target,0,0);g.filter='none';
   if(drops9&&!drops9.hidden)g.drawImage(drops9,0,0,W,H)
  }
  try{
   const finalShot=export104(shot);gallery105(finalShot);a.href=finalShot.toDataURL('image/jpeg',.94);a.download='Padurenan-'+Date.now()+'.jpg';a.click()
  }catch(err){
   console.warn('Ekspor foto',err);$('#blur104').checked=false;
   $('#save9').textContent='Coba lagi';setTimeout(()=>$('#save9').textContent='Jepret',2200)
  }
 }
 if(!stats9)return;
 frames9++;
 if(now-start9>=800){
  const r=gpu?.renderer.info.render;
  $('#stats9').textContent=Math.round(frames9*1000/(now-start9))+' fps · '+W+'×'+H+(r?' · '+Math.round(r.triangles/1000)+'k △ · '+r.calls+' calls':' · Canvas')+' · '+actors102+' warga · '+(cars7?drawCars103.length:0)+' kendaraan'+meter106();
  if(reborn1012&&gpu?.outer108)$('#stats9').textContent+=' · '+gpu.outer108.stats.districtCells+' petak · '+Math.round(pos.x)+', '+Math.round(pos.z)+' · '+(window.mabar109Client?.count||1)+' pemain';
  start9=now;frames9=0
 }
}
function save9(){
 save105();
 if(onHome||!loadedWorld)return;
 try{
  const {x,z,yaw,pitch,deck}=pos;
  localStorage.setItem(saveKey108('position9'),JSON.stringify({x,z,yaw,pitch,deck,y:here5(),flying}));
  $('#resume9').hidden=false
 }catch{}
}
// Static observation cameras. Keep the current player and vehicle in place.
// Compass angles in Maps use north. The local +Z axis runs 15 degrees west of south.
const surveyViews9=[
 ['Rumah hijau',-6.3250784,106.988293,157],
 ['Halaman bambu',-6.3250784,106.988293,33],
 ['Tumpukan bambu',-6.3249888,106.9883174,194],
 ['Percabangan utara',-6.3248051,106.9883727,22],
 ['Samping K Teknik',-6.3252614,106.9882698,106.88],
 ['Area kayu',-6.3253585,106.9882282,202],
 ['Pikap dan gudang',-6.3254541,106.9882079,6],
 ['Simpang',-6.3256332,106.9881504,359],
 ['Simpang barat',-6.3256332,106.9881504,284],
 ['Saung',-6.3255931,106.9880919,105],
 ['Gang beton',-6.3258178,106.9880991,3],
 ['Pagar selatan',-6.3260818,106.9880242,15],
 ["Saba teras", -6.3262497, 106.987848, 94],
 ["Saba karung", -6.326345, 106.9882868, 111],
 ["Saba warung", -6.3265439, 106.9886883, 110],
 ["Simpang kampung", -6.3266951, 106.9891112, 15],
 ["Gang seng", -6.3272384, 106.9889603, 20],
 ["Teras jemuran", -6.326999, 106.9899236, 291],
 ["Tikungan hijau", -6.3258427, 106.9894602, 0],
 ["Tembok lapangan", -6.3249012, 106.9891421, 337],
 ["Ruko Saraswati", -6.3242892, 106.9891432, 14],
 ["Parkir timur", -6.3251541, 106.989741, 132],
 ["Minimarket Saraswati", -6.3234611, 106.9893313, 195],
 ["Jalan Gempol", -6.326086, 106.9901238, 153],
 ["Kebun pisang", -6.3261183, 106.9870678, 277],
 ["Rumpun bambu", -6.3265039, 106.9862756, 79],
 ["Belokan Tirta", -6.3245984, 106.9873681, 183],
 ["Gang sebelah", -6.3252614, 106.9882698, 157],
 ["Lengkung utara", -6.3238899, 106.9887359, 164],
 ["Menuju jembatan", -6.3234497, 106.9886585, 20],
 ["Halaman karung", -6.3248051, 106.9883727, 177],
 ["Gerbang kuning", -6.325314, 106.9893372, 153],
 ["Teras bertingkat", -6.3261036, 106.9893838, 187],
 ["Kios pintu biru", -6.3265536, 106.9892158, 296],
 ["Belokan Saraswati", -6.3244743, 106.9891241, 179]
];
let survey9=null;
// The southern concrete stretch deviates from the 15° grid by about 2°.
// Blend the lateral correction out beyond the last nearby panorama.
function offset9(x,z){
 return .036*clamp(z,0,95)*clamp((145-z)/50,0,1)*clamp((48-abs(x))/30,0,1)
}
function geo9(x,z){
 x-=offset9(x,z);
 return {north:-sin(PI/12)*x-cos(PI/12)*z,east:cos(PI/12)*x-sin(PI/12)*z}
}
function observation9(index){
 const [,lat,lon,h]=surveyViews9[index],n=(lat+6.3252614)*110580,e=(lon-106.9882698)*110650;
 const a=PI/12,u=e*cos(a)-n*sin(a),z=-e*sin(a)-n*cos(a),x=u+offset9(u,z);
 return {x,z,y:level(z,x)+2.12,yaw:h*PI/180-a,pitch:-.0873,zoom:innerWidth<innerHeight?.71:1.095}
}
function indexYear10(i){
 if(surveyViews9[i][4])return surveyViews9[i][4];
 if(i<12)return '2019–22';
 return [21,27,30].includes(i)?'2019':'2025'
}
function surveyMode9(index){
 survey9=index===null?null:(index+surveyViews9.length)%surveyViews9.length;
 hide();resetInput();dirty=true;$('#survey9').hidden=survey9===null;
 document.body.classList.toggle('observing9',survey9!==null);
 if(survey9===null)return;
 const [name,lat,lon,heading]=surveyViews9[survey9];
 $('#frame9').value=survey9;
 const year=({0:'Jan 2019',4:'Jan 2019',8:'Feb 2022'})[survey9]||indexYear10(survey9);
 $('#street9').textContent=(survey107.has(survey9)?"Dicek V10.7 · ":survey106.has(survey9)?'Dicek · ':year==='Perkiraan'?'Estimasi · ':'Arsip · ')+'Street View ↗ · '+year;
 $('#street9').href='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+lat+','+lon+'&heading='+heading+'&pitch=-5&fov=85'
}
function setup9(){
 $('#beam101').onclick=toggleBeam101;$('#rideAlong101').onclick=togglePassenger101;
 const select=$('#frame9');
 let group;
 surveyViews9.forEach(([name],i)=>{
  if([0,35,61].includes(i)){
   group=document.createElement('optgroup');
   group.label=i===0?'Rumah hijau dan sekitar':i===35?'Referensi V10.2':'Arah tambahan · perkiraan';select.append(group)
  }
  const o=document.createElement('option');
  o.value=i;o.textContent=(i+1)+' · '+name+' · '+([0,4,8].includes(i)||name==='Turunan Vida'?'Dicek ulang':i<61?'Referensi lama':'Perkiraan, belum dicek');group.append(o)
 });
 select.onchange=()=>surveyMode9(+select.value);
 $('#walk10').onclick=()=>{
  const c=observation9(survey9);
  surveyMode9(null);go(0);Object.assign(pos,{x:c.x,z:c.z,yaw:c.yaw,pitch:c.pitch,deck:layer5(c.x,c.z,false)});
  selected=-1;resetFeet81();updateUI();dirty=true
 };
 $('#compare9').onclick=()=>surveyMode9(0);
 $('#prev9').onclick=()=>surveyMode9(survey9-1);
 $('#next9').onclick=()=>surveyMode9(survey9+1);
 $('#leave9').onclick=()=>surveyMode9(null);
 setupChart9();
 $('#take9').onclick=()=>setPhoto9(true);$('#close9').onclick=()=>setPhoto9(false);
 $('#lens9').oninput=()=>dirty=true;$('#save9').onclick=()=>shutter9=dirty=true;
 $('#fleet9').onclick=()=>{
  park();spawned=null;fleet.splice(0,fleet.length,...parked9.map(v=>({...v})));if(fusionActive108())initializeFleet108();
  hide();dirty=true;updateUI();notice('Kendaraan sudah kembali ke tempat awal')
 };
 const btn=$('#run9');
 btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);boost9=true;btn.classList.add('pressed')};
 btn.onlostpointercapture=btn.onpointercancel=btn.onpointerup=()=>{boost9=false;btn.classList.remove('pressed')};
 $('#jump9').onclick=()=>jump81(performance.now());
 for(const [id,apply] of [
  ['cycle10',n=>{cycle10=n;resetCycle10()}],['jacket10',dress10],['mirror101',n=>mirror101=n],
  ['weather9',n=>chooseWeather104(n,!loadedWorld)],['shake104',n=>shake104=n/100],['steer9',n=>steering9=n/100],
  ['scale9',n=>document.body.style.setProperty('--size9',n/100)],
  ['shift9',n=>document.body.style.setProperty('--dy9',-n+'px')]
 ]){
  const input=$('#'+id);
  try{const value=localStorage.getItem(id);if(value!==null)input.value=value}catch{}
  apply(+input.value);input.oninput=()=>{apply(+input.value);dirty=true;try{localStorage.setItem(id,input.value)}catch{}}
 }
 $('#perf9').onchange=e=>{stats9=e.target.checked;history106.length=0;slowest106=lastSample106=0;zone106='';$('#stats9').hidden=!stats9;frames9=0;start9=performance.now()};
 addEventListener('pagehide',save9);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)save9()});
 try{$('#resume9').hidden=!localStorage.getItem(saveKey108('position9'))}catch{}
 $('#resume9').onclick=()=>{
  const resume=()=>{
   go(0);
   try{
    const {x,z,yaw,pitch,deck,y,flying:air}=JSON.parse(localStorage.getItem(saveKey108('position9')));
    if(![x,z,yaw,pitch,y].every(Number.isFinite)||!open81(x,z,.19))return;
    pos={x,z,yaw,pitch,deck:!!deck};feet81=y;flying=!!air;selected=-1;updateUI()
   }catch{}
  };
  if(onHome)enterGame(resume);else resume()
 };
 if('serviceWorker' in navigator&&location.hostname==='tddgnwn99.github.io')navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>reg.update().catch(()=>{})).catch(()=>{})
}
