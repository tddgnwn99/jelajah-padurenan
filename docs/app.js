'use strict';
const $=s=>document.querySelector(s);
const icons={
 fly:'<path d="M3 10 21 3l-7 18-3-8zM11 13 21 3"/>',
 land:'<path d="M4 20h16M12 3v12m-5-5 5 5 5-5"/>',
 mute:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM16 9l6 6m0-6-6 6"/>',
 sound:'<path d="M11 4 5.5 9H2v6h3.5l5.5 5zM15 8q4 4 0 8m3-11q7 7 0 14"/>',
 help:'<circle cx="12" cy="12" r="9.25"/><path d="M9.25 9a2.8 2.8 0 1 1 4.3 2.3Q12 12.25 12 14m0 2.9h.01"/>',
 full:'<path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5"/>',
 small:'<path d="M3 9h6V3m6 0v6h6m0 6h-6v6m-6 0v-6H3"/>',
 close:'<path d="M6 6l12 12m0-12L6 18"/>',play:'<path d="M6 4q0-2 2-1l13 8q1 1 0 2L8 21q-2 1-2-1z"/>',pause:'<path d="M5 4h4v16H5zM15 4h4v16h-4z"/>',
 air:'<path d="m2 8 10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5"/>',
 walk:'<circle cx="14" cy="4" r="1.75"/><path d="m5 13 2-4 5-2 3 5 4 1m-7-6-2 7 5 3 1 5M10 14l-2 5-4 3"/>',
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.75" fill="white"/>',
 plus:'<path d="M4 12h16M12 4v16"/>',minus:'<path d="M4 12h16"/>',
 tree:'<path d="M12 16v6m0-10 3-2m-3 6-3-3"/><path d="M7 17a5 5 0 0 1-2-9 7 7 0 0 1 14 0 5 5 0 0 1-2 9Z"/>',
 ball:'<rect x="2" y="5" width="20" height="14" rx="1"/><path d="M12 5v14"/><circle cx="12" cy="12" r="3"/>',
 sign:'<path d="M12 2v20M3 5h15l3 3-3 3H3zM21 14H6l-3 3 3 3h15z"/>'
};
const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+icons[n]+'</svg>';
for(let n of ['help','full','plus','minus'])$('#'+n).innerHTML=icon(n);
document.querySelectorAll('.close').forEach(b=>{b.innerHTML=icon('close');b.onclick=hide});
$('#spots').innerHTML=icon('pin')+'Lokasi';$('#sound').innerHTML=icon('mute');
const places=[
 ['K Teknik','Rumah hijau dan Stylo krem',-.88,-16.58,2.478,'pin'],
 ['Area kayu','Pikap dan tempat penyimpanan kayu',.21,22.3,-.16,'tree'],
 ['Perempatan','Mobil biru dan saung',.05,42.3,-.28,'sign'],
 ['Gang utara','Percabangan jalan',-1.35,-51.2,.12,'tree'],
 ['Lapangan Gempol','Sisi timur kawasan',63,0,0,'ball'],
 ['Jalan Saba','Pertigaan warung',.9,104,3.31,'sign'],
 ['Samping K Teknik','Jendela dan gang tanah',-.92,3.71,.33,'pin'],
 ['Gang beton','Pagar batako di jalur selatan',.43,63,.01,'tree'],
 ['Al-Muhtadin','Gerbang di Jl. Raya Narogong',-633,318,1.57,'pin'],
 ['Halaman sekolah','Lapangan dan balkon kelas',-617,321,1.55,'ball'],
 ['Simpang barat','Tembok merah di ujung Saba',-212.2,257,3.22,'sign'],
 ['Tembok panel','Samping kebun pisang',-66,119.3,-1.68,'tree'],
 ['Jalur bambu','Tepi lahan terbuka',-129,154,-2.15,'tree'],
 ['Es kelapa muda','Sesudah belok kanan kedua',-238,268.44,-1.64,'sign'],
 ['Pagar kuning','Gang sebelum gudang',-448,283,-1.63,'sign'],
 ['Akses Narogong','Ujung gang dekat Puskesmas',-562,229,-1.61,'pin'],
 ['Dari sekolah','Menghadap ke utara di Narogong',-632,318,.34,'pin'],
 ['Siliwangi','Ruko dan tembok gudang',-497,-23,.09,'sign'],
 ['Gerbang Vida','Jalan Tirta Utama',-484,-132.45,1.63,'tree'],
 ['Danau Vida','Jalur pejalan kaki di tepi air',-289,-167,.27,'tree'],
 ['Teras kafe','Deretan parkir di Tirta Utama',-302,-162,2.15,'pin'],
 ['Sundapura','Rangka gedung dan lahan hijau',-164,-221,1.34,'sign'],
 ['Kolong jembatan','Jalur bawah menuju bundaran',-50,-242,1.54,'pin'],
 ['Bundaran','Belok ke Surya Kencana',39,-251,.95,'sign'],
 ['Surya Kencana','Gang penghubung ke jembatan',44,-279,-1.63,'tree'],
 ['Atas jembatan','Jalan Padurenan Baru',-24,-240,2.71,'pin'],
 ['Padurenan Baru','Pagar beton dan jalan kampung',-4,-170,2.22,'tree'],
 ['Teras rumah hijau','Sapa Bu Rini pada sore hari',2.18,-11.39,1.93,'pin'],
 ['Masjid Al-Ikhlas','Seberang Al-Muhtadin',-626.8,317,-1.64,'pin'],
 ['Ruang K Teknik','Interior ilustratif · meja servis',6.58,-6.35,3.64,'pin'],
 ['Halaman bambu','Tampak depan rumah hijau',-2.77,-20.22,2.478,'tree'],
 ['Gudang kayu','Pikap dan bengkel kayu',-.24,23.76,-.167,'pin'],
 ['Saung simpang','Angkot dan jemuran',-1,42.98,-.28,'sign'],
 ['Kios lapangan','Warung ilustratif',36.13,-21.35,0,'pin'],
 ['Ruko Saraswati','Deretan toko dan parkiran',65.5,-128.9,-.017,'sign'],
 ['Warung Saba','Selokan dan jembatan teras',81.4,125,1.66,'sign'],
 ['Padurenan Baru','Gang di balik tembok lapangan',82.9,-63.5,-.66,'tree'],
 ['Belokan Tirta','Taman di tepi air',-115.3,-45,2.93,'tree'],
 ['Jalan Gempol','Pagar kampus dan kebun',221.8,35,2.41,'tree'],
 ['Simpang kampung','Rumah hijau muda di pertigaan',131,129,0,'sign']
];
let pos={x:0,z:0,yaw:0,pitch:0},orbit=false,az=.39,el=.79,radius=66,auto=false,paused=false,seconds=0,dirty=true,lastMove=0,held={},joy=[0,0],drag=null,joystick=null,bob=0,lastFrame=0,lastTime=0,timer,selected=0;
function notice(s){$('#toast').textContent=s;$('#toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('#toast').hidden=true,2500)}
function hide(){$('#veil').hidden=true;document.querySelectorAll('.v6panel').forEach(e=>e.hidden=true);$('#garagePane').hidden=$('#places').hidden=$('#guide').hidden=true}
function menu(id){if(vehicle&&!onHome){speed=0;pilot=false;dirty=true}let show=$(id).hidden;resetInput();hide();if(auto&&!onHome)toggleTour();$(id).hidden=!show;$('#veil').hidden=!show;if(show)openPanel($(id));$('#hint').hidden=true}
$('#quick5').onclick=startVida;
$('#help').onclick=()=>{
 menu('#guide');
 const {north,east}=geo9(pos.x,pos.z);
 const ll=(-6.3252614+north/110580).toFixed(7)+','+(106.9882698+east/110650).toFixed(7);
 const angle=Math.round(((orbit?az:pos.yaw)*180/PI+15)%360+360)%360;
 $('#pano').href='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+ll+'&heading='+angle+'&pitch=0';
 $('#guide').scrollTop=0
};$('#spots').onclick=()=>menu('#places');
function updateUI(){lastMap=-100;hud();
 $('#quick5').hidden=fusionActive108()||!!vehicle||orbit||auto||flying||![0,8,9,16].includes(selected);
 $('#tour').innerHTML=auto?icon('pause')+'Jeda':icon('play')+(paused?'Lanjut':'Tur');$('#tour').title=auto?'Jeda tur':'Tur otomatis';$('#air').classList.toggle('active',orbit);
 $('#tour').classList.toggle('active',auto);$('#tour').disabled=fusionActive108();
 $('#air').innerHTML=orbit?icon('walk')+(vehicle?'Setir':'Jalan'):icon('air')+'Orbit';
 $('#fly').innerHTML=flying?icon('land')+'Mendarat':icon('fly')+'Terbang';
 $('#fly').classList.toggle('active',flying);$('#lift').hidden=!flying;
 document.body.classList.toggle('flying',flying);
 $('.zoom').hidden=!orbit;$('#stick').hidden=orbit||!!vehicle&&split81;$('#pedals81').hidden=orbit||!vehicle||!split81;$('#mini').title='Buka peta';$('#steps9').hidden=!!(auto||orbit||flying||vehicle);
 document.querySelectorAll('.spot').forEach((b,i)=>b.classList.toggle('chosen',selected===Number(b.dataset.idx)));
 if(typeof Mobile109!=='undefined')Mobile109.sync();
}
function stop(){if(auto||paused){auto=paused=false;updateUI()}$('#hint').hidden=true;hide()}
function go(i){if(reborn1012&&crew15?.riding)return notice("Turun dulu");if(fusionActive108()){const p=places[i];return sourceStart108(p?.[2]??0,p?.[3]??0)}heading9=null;impact9=air9=run9=0;park(false);resetInput();resetFeet81();armDistance=0;
 walking6=[0,0];flying=false;lift=0;let p=places[i];pos={x:p[2],z:p[3],deck:layer5(p[2],p[3],i===25),yaw:p[4],pitch:i===28?(tps?.222:.289):tps?-.17:i===29?-.207:i===31?-.119:i===33?-.078:i===30?-.054:i===0?(innerWidth>innerHeight*1.84?-.16:-.074):i===8?.113:i===18?-.074:.015};auto=paused=orbit=false;selected=i;bob=stride=gait=0;hide();dirty=true;updateUI()
}
places.push(...stops102);
[0,40,41,42,43,44,45,46,47,48,49,50,51,34,35,36,37,38,39,30,27,29,31,32,33,8,28,16,17,18,19,20,21,22,23,24,25,26,1,2,7,5,11,12,10,13,14,15,9,6,3,4].forEach(i=>{let p=places[i],b=document.createElement('button');b.className='spot';b.innerHTML=icon(p[5])+'<span>'+p[0]+'<small>'+p[1]+'</small></span>';b.onclick=()=>{go(i);$('#hint').hidden=true};$('#places').append(b);b.dataset.idx=i});
function aerial(){if(reborn1012&&crew15?.riding)return notice("Turun dulu");resetInput();speed=0;pilot=false;stop();land();orbit=!orbit;az=.25;el=.87;radius=innerWidth<innerHeight?98:78;dirty=true;updateUI()}
$('#air').onclick=aerial;
$('#compass').onclick=()=>{stop();if(orbit)az=-.262;else if(vehicle)driverAim=0;else{pos.yaw=-.262;pos.pitch=0}dirty=true};
function zoom(n){radius=clamp(radius*n,19,118);dirty=true}
$('#plus').onclick=()=>zoom(.8);$('#minus').onclick=()=>zoom(1.25);
const route=[[0,.43,63,.01,-.028],[8,.1,46,-.21,.025],[12,.15,39,-.44,.02],[15,.26,34,.52,.064],[20,.22,23,-.28,.026],[25,-.65,12,.34,.042],[30,-.63,4,.38,.056],[34,-.57,-2,1.32,.09],[39,-.96,-11,.24,.034],[44,-1.44,-21,.08,.013],[48,-1.45,-21.5,2.98,.022],[51,-1.45,-21.5,2.98,.022],[55,-1.45,-21.5,.09,.023],[60,-1.94,-32,-.1,-.036],[64,.08,-39,.46,-.016],[70,-1.45,-51,.19,-.03],[72,-1.04,-56,.47,-.055],[75,2.3,-60,.38,-.05]];
function follow(){
 let k=route.findIndex(q=>q[0]>seconds);if(k===-1){auto=paused=false;selected=3;updateUI();notice('Tur selesai. Kamu bisa lanjut berjalan.');return}
 let a=route[k-1],b=route[k],t=(seconds-a[0])/(b[0]-a[0]);selected=-1;pos.x=mix(a[1],b[1],t);pos.z=mix(a[2],b[2],t);t=t*t*(3-2*t);pos.yaw=mix(a[3],b[3],t);if(innerWidth<innerHeight)pos.yaw-=.2*clamp((pos.yaw-2.2)/.78,0,1);pos.pitch=mix(a[4],b[4],t);dirty=true
}
function toggleTour(){if(reborn1012&&crew15?.riding)return notice("Turun dulu");if(fusionActive108()){notice('Tur lokal V10.7 masih di mode lama · jelajah bebas sumber');return}park(false);hide();$('#hint').hidden=true;if(auto){auto=false;paused=true}else{land();resetFeet81();pos.deck=false;orbit=false;if(!paused)seconds=0;paused=false;auto=true;follow()}updateUI();dirty=true}
$('#tour').onclick=toggleTour;
const map=$('#map').getContext('2d');
function minimap(){
 let g=map;g.setTransform(1,0,0,1,0,0);g.fillStyle='#a2c4aa';g.fillRect(0,0,320,320);g.translate(160,160);g.rotate(.262);let sc=orbit||flying?1.45:vehicle?1.93:3.4;g.scale(sc,sc);g.translate(-pos.x,-pos.z);map106(g,sc,g=>{outerMap1012(g,pos.x,pos.z,304/sc+36,sc);if(fusionActive108()){drawFusionMap108(g,pos.x,pos.z,304/sc+36,sc);return}g.fillStyle='#9cbd83';g.fillRect(42,-61,42,64);
 g.fillStyle='#559ea2';g.beginPath();for(let [x,z] of water5)g.lineTo(x,z);g.closePath();g.fill();
 g.beginPath();for(let p of pond10)g.lineTo(...p);g.closePath();g.fill();
 g.fillStyle='#d8cfaf';for(const [x,z,w,d,r] of lots){if(abs(x-pos.x)>185||abs(z-pos.z)>185)continue;g.save();g.translate(x,z);g.rotate(-r);g.fillRect(-w/2,-d/2,w,d);g.restore()}
 g.lineCap='round';g.lineJoin='round';for(let c of ['#b6bda9','#fffdef']){g.lineWidth=c==='#b6bda9'?4.8:3.45;g.strokeStyle=c;for(let p of paths){g.beginPath();p.forEach(([x,z])=>g.lineTo(x,z));g.stroke()}}
 g.fillStyle='#e39935';g.fillRect(1.97,-7.9,7.55,13.4)});
 drawGPS105(g,4.4);
 if(vehicle&&!mark9&&navPath.length>1){
 g.strokeStyle=pilot?'#138167':'#337ad6';g.lineWidth=4.6;g.beginPath();navPath.forEach(([x,z])=>g.lineTo(x,z));g.stroke()
 }
 for(let v of fleet){if(v===vehicle)continue;g.fillStyle='#ffbc46';g.strokeStyle='#583623';g.lineWidth=2/sc;g.beginPath();g.arc(v.x,v.z,8/sc,0,7);g.fill();g.stroke()}
 if(!fusionActive108()){g.fillStyle='#d45142';g.fillRect(-624,307,36,25)}
 if(reborn1012)crew15?.map(g,sc,true);pin9(g,sc);g.translate(pos.x,pos.z);g.scale(1/sc,1/sc);g.rotate(orbit?az:pos.yaw);g.fillStyle='#17675840';g.beginPath();g.moveTo(0,0);g.arc(0,0,74,-2.17,-.97);g.fill();g.beginPath();g.moveTo(0,-26);g.lineTo(19,18);g.lineTo(0,10);g.lineTo(-19,18);g.closePath();g.fillStyle='#126259';g.fill();g.strokeStyle='white';g.lineWidth=5;g.stroke();
 $('#needle').style.transform='rotate('+(-(orbit?az:pos.yaw)-.262)+'rad)'
}
const waypoints=places.map((p,i)=>{
 if(!i)return null;
 let b=document.createElement('button');b.className='waypoint';b.innerHTML=icon(p[5])+p[0];b.hidden=true;b.onclick=()=>go(i);document.body.append(b);return b
});
function marker(){
 let e=$('#label'),x=(cam.z< -8?5.75:2.04)-cam.x,y=level(-2)+(orbit||flying?6.06:cam.z< -8?5.98:2.74)-cam.y,z=(cam.z< -8?-8:-1.65)-cam.z,d=x*sx-z*cz,w=d*cp+y*sp,X=.5+(x*cz+z*sx)*fx/w/W,Y=.5+(d*sp-y*cp)*fx/w/H;
 e.hidden=w<=0||X<.16||X>.84||Y<.2||Y>.81||(!orbit&&!flying&&(Math.hypot(x,z)>26||pos.z>7))||orbit&&Math.hypot(x,z)>radius*1.55;
 if(!e.hidden){e.style.left=X*100+'%';e.style.top=Y*100+'%'}
 if(fusionActive108()){if(!retained108)e.hidden=true;for(const b of waypoints)if(b)b.hidden=true;return}
 let rects=e.hidden?[]:[[X*innerWidth,Y*innerHeight-16]];
 for(let i of [2,4,3,5,1,8,9,10,17,18,19,20,21,22,23,24,25,26,40,41,42,43,44,45,46,47,48,49,50,51]){
 let p=places[i],btn=waypoints[i];btn.hidden=true;if(!orbit)continue;
 let a=(i===4?63:p[2])-cam.x,b=(i===4?-29:p[3])-cam.z,u=a*sx-b*cz,v=u*cp+(level(p[3],p[2])-cam.y)*sp;
 if(v<1)continue;
 let left=(.5+(a*cz+b*sx)*fx/v/W)*innerWidth,top=(.5+(u*sp+(cam.y-level(p[3],p[2]))*cp)*fx/v/H)*innerHeight;
 if(left<72||left>innerWidth-72||top<87||top>innerHeight-106||rects.some(([x,y])=>Math.abs(x-left)<148&&Math.abs(y-top)<47))continue;
 rects.push([left,top]);btn.style.left=left+'px';btn.style.top=top+'px';btn.hidden=false
 }

}
$('#label').innerHTML=icon('pin')+'K Teknik';
function move(dx,dz){
 // Prevent crossing thin gates on a dropped frame.
 const steps=Math.ceil(Math.hypot(dx,dz)/.16);
 if(!flying&&steps>1){for(let i=0;i<steps;i++)move(dx/steps,dz/steps);return}
 let x=pos.x,z=pos.z;
 if(flying){
  let X=x+dx,Z=z+dz;
  if(open81(X,Z,.2)){
   pos.x=X;pos.z=Z;
   // Rise over solid walls when approaching below the roof line.
   if(occupied(X,Z)&&!occupied(x,z))feet81=Math.max(here5(),floor81(X,Z));
   dirty=true
  }
  return
 }
 if(valid(x+dx,z+dz)){pos.x+=dx;pos.z+=dz}
 else if(abs(dx)>.0001&&valid(x+dx,z))pos.x+=dx;else if(abs(dz)>.0001&&valid(x,z+dz))pos.z+=dz;
 if(x!==pos.x||z!==pos.z){pos.deck=layer5(pos.x,pos.z,pos.deck);if(selected>=0&&Math.hypot(pos.x-places[selected][2],pos.z-places[selected][3])>4){selected=-1;updateUI()}bob+=Math.hypot(pos.x-x,pos.z-z)*(4.13-run9*1.14);dirty=true}
}
let loopId=0,lastMap=-100,gait=0,walking6=[0,0];
function frame(now){
 if(onHome)return;
 let dt=clamp((now-lastTime)*.001,.0001,.1);lastTime=now;
 if(document.hidden||lost105){if(bench105)bench105.last=0;loopId=requestAnimationFrame(frame);return}
 if(bench105){if(!skip105(now))benchFrame105(now,dt);loopId=requestAnimationFrame(frame);return}
 if(photo9){photoFrame104(now,dt);loopId=requestAnimationFrame(frame);return}
 {
  townTime+=dt;advance10(dt);climate104(dt);tickLocal104(dt);tick105(dt);
  if(focus103?.target&&!active103(focus103.target))endWatch103();
  if(!fusionActive108()){tickTraffic7(dt);environmentAudio7()}
  if(fusionActive108()||reborn1012&&!inside1012(pos.x,pos.z,65))tickSourceLife108(dt);else if(sourceLife108?.actors.length)resetSourceLife108();
 }

 if(auto&&!document.hidden){seconds+=dt;follow()}
 let turn=(held.ArrowRight?1:0)-(held.ArrowLeft?1:0),f=(held.KeyW||held.ArrowUp?1:0)-(held.KeyS||held.ArrowDown?1:0)-joy[1],s=(held.KeyD?1:0)-(held.KeyA?1:0)+joy[0];
 const seated15=reborn1012&&crew15?.follow();
 if(seated15){s=f=0;pos.yaw+=turn*dt*1.43}
 else if(vehicle&&!orbit){
 if(split81&&fingers81.size){let [gas,turnPad]=readPads81();if(gas)f=gas;s+=turnPad}
 let steps=Math.max(1,Math.ceil(dt/.032));for(let i=0;i<steps&&vehicle;i++)drive(dt/steps,f,s+turn)}
 else{
 if(turn){if(orbit)az+=turn*dt*1.31;else pos.yaw+=turn*dt*1.43;dirty=true}
 let wants=!!(s||f),ease=1-Math.exp(-dt*(wants?19:29));
 for(let i=0;i<2;i++){walking6[i]=mix(walking6[i],i?f:s,ease);if(abs(walking6[i])<.016)walking6[i]=0}
 if(!orbit)[s,f]=walking6;else walking6=[0,0];
 if(s||f){if(orbit){az+=s*dt;zoom(Math.exp(-f*dt))}else{let d=dt*(flying?(held.KeyX?32:9.8):held.ShiftLeft||boost9?5.7:2.64)/Math.max(1,Math.hypot(s,f));move((s*cos(pos.yaw)+f*sin(pos.yaw))*d,(s*sin(pos.yaw)-f*cos(pos.yaw))*d)}}
 }
 const landing103=fall81;if(!seated15)tickFeet81(dt);if(landing103>3&&!fall81)lastLand103=townTime;
 if(!vehicle){
 let stepping=!orbit&&!flying&&!auto&&!fall81&&bob!==stride,old=gait;
 gait+=((stepping?1:0)-gait)*(1-Math.exp(-dt*(stepping?17:12)));
 if(gait<.001)gait=0;
 if(gait!==old)dirty=true;
 stride=bob
 }
 animate9(dt,s,f);
 let moving=!!fall81||!!climb81||pilot||abs(speed)>.02||auto||!!drag||!!s||!!f||!!turn||!!joystick||!!lift||!!held.KeyE||!!held.KeyQ;
 if(!document.hidden&&gl&&(now-lastFrame>85||wide1012()&&gpu?.outer108&&(gpu.outer108.stats.pendingTiles||gpu.outer108.stats.pendingDetails)))dirty=true;
 // Cap low-tier drawing only. Physics and input still run every animation tick.
 idle106=moving||focus103||gait>.01||survey9!==null?0:idle106+dt;
 if(skip105(now)){
  loopId=requestAnimationFrame(frame);return
 }
 if(dirty||lastMove&&now-lastMove>160||!document.hidden&&now-lastFrame>(walkersVisible?(gl?15:55):190)){
 if(!gl&&moving&&now-lastFrame<13){loopId=requestAnimationFrame(frame);return}
 const cameraDt=clamp((now-lastFrame)*.001,.001,.1);
 lastMove=moving?now:0;lastFrame=now;dirty=false;
 let c=orbit?{x:pos.x-sin(az)*cos(el)*radius,y:here5()+1.6+sin(el)*radius,z:pos.z+cos(az)*cos(el)*radius,yaw:az,pitch:-el,zoom:1.14}:{...pos,y:here5()+1.716,zoom:innerWidth<innerHeight?.715:innerWidth>innerHeight*1.84?.87:1};
 cameraRecovery=1-Math.exp(-cameraDt*5.6);
 let eye9=focus103?watchEye103(cameraDt):survey9===null?chase(c):observation9(survey9);draw(lens104(eye9,cameraDt),moving);monitor106(now);after9(now,eye9);if(vehicle&&!tps)syncSpeed8();if(now-lastMap>(moving?90:248)){hud();minimap();lastMap=now}marker();if(reborn1012){crew15?.badges();world15.tick(now)}if(flying)$('#height').textContent=Math.round(here5()-level(pos.z,pos.x))+' m'
 }
 loopId=requestAnimationFrame(frame)
}
addEventListener('keydown',e=>{
 if(bench105||focus103||survey9!==null||photo9||e.code==='Escape'||onHome||!$('#veil').hidden)return;

 if(e.target.matches('input,textarea,select')||!$('#form6').hidden)return;
 if(!e.repeat){
 if(e.code==='Space'&&!vehicle&&!orbit){e.preventDefault();jump81(e.timeStamp)}
 if(e.code==='KeyT')greet7();
 if(e.code==='KeyI')actions104();
 if(e.code==='KeyO')setPhoto9(true);
 if(e.code==='KeyH')horn7();
 if(vehicle&&e.code==='KeyL')toggleBeam101();
 if(vehicle&&e.code==='KeyP')togglePassenger101();
 if(vehicle&&['KeyZ','KeyX','KeyB'].includes(e.code))changeSignal8({KeyZ:-1,KeyX:1,KeyB:2}[e.code]);
 if(e.code==='KeyV')startVida();
 if(e.code==='KeyC')perspective();
 if(e.code==='KeyG')menu('#garagePane');
 if(e.code==='KeyE'&&!flying){e.preventDefault();useVehicle();return}
 if(e.code==='KeyR'&&vehicle)pilotToggle()
 }
 if(e.code==='KeyF' &&!e.repeat)fly();
 if(e.code==='KeyX'&&!flying)return;

 if(['Space','KeyE','KeyQ','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','KeyX'].includes(e.code)){stop();held[e.code]=true;e.preventDefault()}
});
addEventListener('keyup',e=>{held[e.code]=false;if(e.code==='KeyS'||e.code==='ArrowDown')brakeLatch81=false});addEventListener('blur',()=>{resetInput();speed=0;pilot=false});
function controls(){
 let el=$('#view');el.onpointerdown=e=>{if(drag||typeof Mobile109!=='undefined'&&!Mobile109.acceptLook(e))return;if(!photo9)stop();el.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.pointerId]};
 el.onpointermove=e=>{if(!drag||drag[2]!==e.pointerId)return;let dx=e.clientX-drag[0],dy=e.clientY-drag[1],gain=typeof Mobile109!=='undefined'&&Mobile109.active&&e.pointerType==='touch'?Mobile109.cameraGain(innerWidth,innerHeight,$('#sensitivity').value):3.18*Number($('#sensitivity').value)/100/Math.max(480,innerWidth);drag[0]=e.clientX;drag[1]=e.clientY;
 if(photo9){turnPhoto104(dx*gain,-dy*gain)}else if(focus103){focus103.yaw+=dx*gain;focus103.pitch=clamp(focus103.pitch-dy*gain,-.78,focus103.seat?.55:.09)}else if(orbit){az+=dx*gain;elv(-dy*gain)}else{if(vehicle)driverAim+=dx*gain;pos.yaw+=dx*gain;pos.pitch=clamp(pos.pitch-dy*gain,tps&&!flying?-1.24:-1.55,tps&&!flying?(vehicle?.13:.34):1.36)}dirty=true};
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{if(drag&&drag[2]===e.pointerId)drag=null};
 el.onwheel=e=>{e.preventDefault();if(photo9){movePhoto104(0,-Math.sign(e.deltaY)*.6,0);return}if(focus103)return;if(orbit)zoom(Math.exp(e.deltaY*.0015));else if(flying)changeAltitude(-Math.sign(e.deltaY)*2.5);else if(!vehicle){stop();move(-sin(pos.yaw)*Math.sign(e.deltaY)*.85,cos(pos.yaw)*Math.sign(e.deltaY)*.85)}};
}
function elv(d){el=clamp(el-d,.3,1.55)}
let stick=$('#stick');function steer(e){if(joystick!==e.pointerId)return;let b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2;
 if(typeof Mobile109!=='undefined'&&Mobile109.active){const v=Mobile109.radial(x,y,b.width,b.height,stick.offsetWidth||b.width);joy=[v.x,v.y];$('#knob').style.transform='translate('+v.px+'px,'+v.py+'px)';return}
 let l=Math.max(31,Math.hypot(x,y));joy=[x/l,y/l];$('#knob').style.transform='translate('+joy[0]*28+'px,'+joy[1]*28+'px)'}
function endStick(){joystick=null;joy=[0,0];$('#knob').style.transform=''}
stick.onpointerdown=e=>{if(joystick!==null)return;stop();joystick=e.pointerId;stick.setPointerCapture(joystick);steer(e)};stick.onpointermove=steer;stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{if(e.pointerId===joystick)endStick()};
$('#full').onclick=async()=>{hide();if(document.body.classList.contains('focus')){document.body.classList.remove('focus');$('#full').innerHTML=icon('full');return}try{if(document.webkitFullscreenElement)await document.webkitExitFullscreen();else if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen();else throw Error()}catch{document.body.classList.add('focus');$('#full').innerHTML=icon('small');notice('Layar penuh tidak tersedia. Mode fokus aktif.')}};document.onfullscreenchange=()=>{$('#full').innerHTML=icon(document.fullscreenElement?'small':'full');dirty=true};
let audio,singing=false,birds;
$('#sound').onclick=async()=>{
 try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();let buf=audio.createBuffer(1,2*audio.sampleRate,audio.sampleRate),ar=buf.getChannelData(0),n=0;for(let i=0;i<ar.length;i++){n=.983*n+.017*(Math.random()*2-1);ar[i]=n*.11}
 let wind=audio.createBufferSource();wind.buffer=buf;wind.loop=true;buildMixer7();wind.connect(mix7);wind.start()}
 if(singing){stopCall107();clearTimeout(birds);await audio.suspend();singing=false}else{await audio.resume();singing=true;engine();nextSong7=0}
 $('#sound').innerHTML=icon(singing?'sound':'mute');$('#sound').classList.toggle('active',singing);$('#sound').setAttribute('aria-pressed',singing)
 }catch{notice('Browser ini tidak dapat memutar suara.')}}
addEventListener('resize',()=>{dirty=true;if(!onHome)updateUI()});
// Clear every owned control when browser/device lifecycle interrupts pointer streams.
function resetInterrupted108(){
 if(onHome)return;
 resetInput();brakeLatch81=false;speed=0;pilot=false;dirty=true;
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)resetInterrupted108()});
window.addEventListener('pagehide',resetInterrupted108);
window.addEventListener('orientationchange',resetInterrupted108);
document.addEventListener('fullscreenchange',resetInterrupted108);
