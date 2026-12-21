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
 ['Padurenan Baru','Pagar beton dan jalan kampung',-4,-170,2.22,'tree']
];
let pos={x:0,z:0,yaw:0,pitch:0},orbit=false,az=.39,el=.79,radius=66,auto=false,paused=false,seconds=0,dirty=true,lastMove=0,held={},joy=[0,0],drag=null,joystick=null,bob=0,lastFrame=0,lastTime=0,timer,selected=0;
function notice(s){$('#toast').textContent=s;$('#toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('#toast').hidden=true,2500)}
function hide(){document.querySelectorAll('.v6panel').forEach(e=>e.hidden=true);$('#garagePane').hidden=$('#places').hidden=$('#guide').hidden=true}
function menu(id){if(vehicle){speed=0;pilot=false;dirty=true}let show=$(id).hidden;held={};walking6=[0,0];endStick();hide();if(auto)toggleTour();$(id).hidden=!show;$('#hint').hidden=true}
$('#quick5').onclick=startVida;
$('#help').onclick=()=>{
 menu('#guide');
 const north=-.25882*pos.x-.96593*pos.z,east=.96593*pos.x-.25882*pos.z;
 const ll=(-6.3252614+north/110580).toFixed(7)+','+(106.9882698+east/110650).toFixed(7);
 const angle=Math.round(((orbit?az:pos.yaw)*180/PI+15)%360+360)%360;
 $('#pano').href='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+ll+'&heading='+angle+'&pitch=0';
 $('#guide').scrollTop=0
};$('#spots').onclick=()=>menu('#places');
function updateUI(){lastMap=-100;hud();
 $('#quick5').hidden=!!vehicle||orbit||auto||flying||![0,8,9,16].includes(selected);
 $('#tour').innerHTML=auto?icon('pause')+'Jeda':icon('play')+(paused?'Lanjut':innerWidth<=880?'Tur':'Tur otomatis');
 $('#tour').classList.toggle('active',auto);
 $('#air').innerHTML=orbit?icon('walk')+(vehicle?'Setir':'Jalan'):icon('air')+'Orbit';
 $('#fly').innerHTML=flying?icon('land')+'Mendarat':icon('fly')+'Terbang';
 $('#fly').classList.toggle('active',flying);$('#lift').hidden=!flying;
 document.body.classList.toggle('flying',flying);
 $('.zoom').hidden=!orbit;$('#stick').hidden=orbit;$('#mini').title=orbit?'Kembali ke jalan':'Lihat dari udara';
 document.querySelectorAll('.spot').forEach((b,i)=>b.classList.toggle('chosen',selected===Number(b.dataset.idx)))
}
function stop(){if(auto||paused){auto=paused=false;updateUI()}$('#hint').hidden=true;hide()}
function go(i){park(false);armDistance=0;
 walking6=[0,0];stepUp6=0;flying=false;lift=0;let p=places[i];pos={x:p[2],z:p[3],deck:layer5(p[2],p[3],i===25),yaw:p[4],pitch:tps?-.17:i===0?(innerWidth>innerHeight*1.84?-.16:-.074):i===8?.113:.015};auto=paused=orbit=false;selected=i;bob=stride=gait=0;hide();dirty=true;updateUI()
}
[0,8,16,17,18,19,20,21,22,23,24,25,26,1,2,7,5,11,12,10,13,14,15,9,6,3,4].forEach(i=>{let p=places[i],b=document.createElement('button');b.className='spot';b.innerHTML=icon(p[5])+'<span>'+p[0]+'<small>'+p[1]+'</small></span>';b.onclick=()=>{go(i);$('#hint').hidden=true};$('#places').append(b);b.dataset.idx=i});
function aerial(){speed=0;pilot=false;stop();land();orbit=!orbit;az=.25;el=.87;radius=innerWidth<innerHeight?98:78;dirty=true;updateUI()}
$('#air').onclick=$('#mini').onclick=aerial;
$('#compass').onclick=()=>{stop();if(orbit)az=-.262;else if(vehicle)driverAim=0;else{pos.yaw=-.262;pos.pitch=0}dirty=true};
function zoom(n){radius=clamp(radius*n,19,118);dirty=true}
$('#plus').onclick=()=>zoom(.8);$('#minus').onclick=()=>zoom(1.25);
const route=[[0,.43,63,.01,-.028],[8,.1,46,-.21,.025],[12,.15,39,-.44,.02],[15,.26,34,.52,.064],[20,.22,23,-.28,.026],[25,-.65,12,.34,.042],[30,-.63,4,.38,.056],[34,-.57,-2,1.32,.09],[39,-.96,-11,.24,.034],[44,-1.44,-21,.08,.013],[48,-1.45,-21.5,2.98,.022],[51,-1.45,-21.5,2.98,.022],[55,-1.45,-21.5,.09,.023],[60,-1.94,-32,-.1,-.036],[64,.08,-39,.46,-.016],[70,-1.45,-51,.19,-.03],[72,-1.04,-56,.47,-.055],[75,2.3,-60,.38,-.05]];
function follow(){
 let k=route.findIndex(q=>q[0]>seconds);if(k===-1){auto=paused=false;selected=3;updateUI();notice('Tur selesai. Kamu bisa lanjut berjalan.');return}
 let a=route[k-1],b=route[k],t=(seconds-a[0])/(b[0]-a[0]);selected=-1;pos.x=mix(a[1],b[1],t);pos.z=mix(a[2],b[2],t);t=t*t*(3-2*t);pos.yaw=mix(a[3],b[3],t);if(innerWidth<innerHeight)pos.yaw-=.2*clamp((pos.yaw-2.2)/.78,0,1);pos.pitch=mix(a[4],b[4],t);dirty=true
}
function toggleTour(){park(false);hide();$('#hint').hidden=true;if(auto){auto=false;paused=true}else{land();orbit=false;if(!paused)seconds=0;paused=false;auto=true;follow()}updateUI();dirty=true}
$('#tour').onclick=toggleTour;
const map=$('#map').getContext('2d');
function minimap(){
 let g=map;g.setTransform(1,0,0,1,0,0);g.fillStyle='#c0d7ac';g.fillRect(0,0,320,320);g.translate(160,160);g.rotate(.262);let sc=orbit||flying?1.45:vehicle?1.93:3.4;g.scale(sc,sc);g.translate(-pos.x,-pos.z);g.fillStyle='#9cbd83';g.fillRect(42,-61,42,64);
 g.fillStyle='#559ea2';g.beginPath();for(let [x,z] of water5)g.lineTo(x,z);g.closePath();g.fill();
 g.fillStyle='#e2d6bd';for(const [x,z,w,d,r] of lots){if(abs(x-pos.x)>185||abs(z-pos.z)>185)continue;g.save();g.translate(x,z);g.rotate(-r);g.fillRect(-w/2,-d/2,w,d);g.restore()}
 g.lineCap='round';g.lineJoin='round';for(let c of ['#b6bda9','#fffdef']){g.lineWidth=c==='#b6bda9'?4.8:3.45;g.strokeStyle=c;for(let p of paths){g.beginPath();p.forEach(([x,z])=>g.lineTo(x,z));g.stroke()}}
 g.fillStyle='#e39935';g.fillRect(1.97,-7.9,7.55,13.4);
 if(vehicle&&navPath.length>1){
 g.strokeStyle=pilot?'#138167':'#337ad6';g.lineWidth=4.6;g.beginPath();navPath.forEach(([x,z])=>g.lineTo(x,z));g.stroke()
 }
 for(let v of fleet){if(v===vehicle)continue;g.fillStyle='#ffbc46';g.strokeStyle='#583623';g.lineWidth=2/sc;g.beginPath();g.arc(v.x,v.z,8/sc,0,7);g.fill();g.stroke()}
 g.fillStyle='#d45142';g.fillRect(-624,307,36,25);
 g.translate(pos.x,pos.z);g.scale(1/sc,1/sc);g.rotate(orbit?az:pos.yaw);g.fillStyle='#17675840';g.beginPath();g.moveTo(0,0);g.arc(0,0,74,-2.17,-.97);g.fill();g.beginPath();g.moveTo(0,-26);g.lineTo(19,18);g.lineTo(0,10);g.lineTo(-19,18);g.closePath();g.fillStyle='#126552';g.fill();g.strokeStyle='white';g.lineWidth=5;g.stroke();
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
 let rects=e.hidden?[]:[[X*innerWidth,Y*innerHeight-16]];
 for(let i of [2,4,3,5,1,8,9,10,17,18,19,20,21,22,23,24,25,26]){
 let p=places[i],btn=waypoints[i];btn.hidden=true;if(!orbit)continue;
 let a=(i===4?63:p[2])-cam.x,b=(i===4?-29:p[3])-cam.z,u=a*sx-b*cz,v=u*cp+(level(p[3],p[2])-cam.y)*sp;
 if(v<1)continue;
 let left=(.5+(a*cz+b*sx)*fx/v/W)*innerWidth,top=(.5+(u*sp+(cam.y-level(p[3],p[2]))*cp)*fx/v/H)*innerHeight;
 if(left<72||left>innerWidth-72||top<87||top>innerHeight-106||rects.some(([x,y])=>Math.abs(x-left)<148&&Math.abs(y-top)<47))continue;
 rects.push([left,top]);btn.style.left=left+'px';btn.style.top=top+'px';btn.hidden=false
 }

}
$('#label').innerHTML=icon('pin')+'K Teknik';
function valid(x,z){
 if(x>1.35&&x<12&&z< -8.18&&z> -16.9&&!occupied(x,z,.2)&&!(z>-11.85&&z< -11.13&&(abs(x-5.85)<.36||abs(x-9.73)<.36)))return true;
 if(x>=44&&x<=82&&z>=-59&&z<=1)return true;
 return usableRoad(x,z,.26);

}
function move(dx,dz){
 let x=pos.x,z=pos.z;
 if(flying){pos.x=clamp(x+dx,-695,150);pos.z=clamp(z+dz,-361,468);dirty=true;return}
 if(valid(x+dx,z+dz)){pos.x+=dx;pos.z+=dz}
 else if(abs(dx)>.0001&&valid(x+dx,z))pos.x+=dx;else if(abs(dz)>.0001&&valid(x,z+dz))pos.z+=dz;
 if(x!==pos.x||z!==pos.z){pos.deck=layer5(pos.x,pos.z,pos.deck);if(selected>=0&&Math.hypot(pos.x-places[selected][2],pos.z-places[selected][3])>4){selected=-1;updateUI()}bob+=Math.hypot(pos.x-x,pos.z-z)*4;dirty=true}
}
let lastMap=-100,gait=0,stepUp6=0,walking6=[0,0];
function frame(now){
 let dt=clamp((now-lastTime)*.001,.0001,.1);lastTime=now;
 if(!document.hidden)townTime+=dt;
 if(flying){let u=lift+Number(!!held.KeyE)-Number(!!held.KeyQ);if(u)changeAltitude(13*dt*u)}
 if(auto&&!document.hidden){seconds+=dt;follow()}
 let turn=(held.ArrowRight?1:0)-(held.ArrowLeft?1:0),f=(held.KeyW||held.ArrowUp?1:0)-(held.KeyS||held.ArrowDown?1:0)-joy[1],s=(held.KeyD?1:0)-(held.KeyA?1:0)+joy[0];
 if(vehicle&&!orbit){let steps=Math.max(1,Math.ceil(dt/.032));for(let i=0;i<steps;i++)drive(dt/steps,f,s+turn)}
 else{
 if(turn){if(orbit)az+=turn*dt*1.31;else pos.yaw+=turn*dt*1.43;dirty=true}
 let wants=!!(s||f),ease=1-Math.exp(-dt*(wants?19:29));
 for(let i=0;i<2;i++){walking6[i]=mix(walking6[i],i?f:s,ease);if(abs(walking6[i])<.016)walking6[i]=0}
 if(!orbit&&!flying)[s,f]=walking6;else walking6=[0,0];
 if(s||f){if(orbit){az+=s*dt;zoom(Math.exp(-f*dt))}else{let d=dt*(flying?(held.ShiftLeft?31:13.6):held.ShiftLeft?4.9:2.64)/Math.max(1,Math.hypot(s,f));move((s*cos(pos.yaw)+f*sin(pos.yaw))*d,(s*sin(pos.yaw)-f*cos(pos.yaw))*d)}}
 }
 if(!vehicle){
 let stepping=!orbit&&!flying&&!auto&&bob!==stride,old=gait;
 gait+=((stepping?1:0)-gait)*(1-Math.exp(-dt*(stepping?17:12)));
 if(gait<.001)gait=0;
 if(gait!==old)dirty=true;
 stride=bob
 }
 let moving=pilot||abs(speed)>.02||auto||!!drag||!!s||!!f||!!turn||!!joystick||!!lift||!!held.KeyE||!!held.KeyQ;
 if(!document.hidden&&gl&&now-lastFrame>85)dirty=true;
 if(dirty||lastMove&&now-lastMove>160||peopleOn&&!document.hidden&&now-lastFrame>(walkersVisible?(gl?14:26):220)){
 if(!gl&&moving&&now-lastFrame<13){requestAnimationFrame(frame);return}
 lastMove=moving?now:0;lastFrame=now;dirty=false;
 let c=orbit?{x:pos.x-sin(az)*cos(el)*radius,y:here5()+1.6+sin(el)*radius,z:pos.z+cos(az)*cos(el)*radius,yaw:az,pitch:-el,zoom:1.14}:{...pos,y:here5()+(flying?alt:1.716+.013*gait*sin(bob)),zoom:innerWidth<innerHeight?.715:innerWidth>innerHeight*1.84?.87:1};
 let porch=!vehicle&&!orbit&&!flying&&pos.x>5&&pos.x<10.3&&pos.z> -12.92&&pos.z< -8?clamp((pos.z+12.92)*.38,0,.32):0;
 stepUp6= mix(stepUp6,porch,1-Math.exp(-dt*18));c.y+=stepUp6;
 if(abs(stepUp6-porch)>.002)dirty=true;
 cameraRecovery=1-Math.exp(-dt*5.6);
 draw(chase(c),moving);if(now-lastMap>86||!moving&&!walkersVisible){hud();minimap();lastMap=now}marker();if(flying)$('#height').textContent=Math.round(alt)+' m'
 }
 requestAnimationFrame(frame)
}
addEventListener('keydown',e=>{
 if(e.code==='Escape'){hide();if(document.body.classList.contains('focus'))$('#full').click()}
 if(e.target.matches('input,textarea,select')||!$('#form6').hidden)return;
 if(!e.repeat){
 if(e.code==='KeyV')startVida();
 if(e.code==='KeyC')perspective();
 if(e.code==='KeyG')menu('#garagePane');
 if(e.code==='KeyE'&&!flying){e.preventDefault();useVehicle();return}
 if(e.code==='KeyR'&&vehicle)pilotToggle()
 }
 if(e.code==='KeyF' &&!e.repeat)fly();
 if(flying&&!e.repeat&&(e.code==='KeyE'||e.code==='KeyQ'))changeAltitude(e.code==='KeyE'?1:-1);
 if(['Space','KeyE','KeyQ','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft'].includes(e.code)){stop();held[e.code]=true;e.preventDefault()}
});
addEventListener('keyup',e=>held[e.code]=false);addEventListener('blur',()=>{held={};speed=0;pilot=false;lift=0;drag=null;endStick()});
function controls(){
 let el=$('#view');el.onpointerdown=e=>{if(drag)return;stop();el.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,e.pointerId]};
 el.onpointermove=e=>{if(!drag||drag[2]!==e.pointerId)return;let dx=e.clientX-drag[0],dy=e.clientY-drag[1],gain=3.18*Number($('#sensitivity').value)/100/Math.max(480,innerWidth);drag[0]=e.clientX;drag[1]=e.clientY;
 if(orbit){az+=dx*gain;elv(-dy*gain)}else{if(vehicle)driverAim+=dx*gain;pos.yaw+=dx*gain;pos.pitch=clamp(pos.pitch-dy*gain,tps&&!flying?-1.24:-1.55,tps&&!flying?.13:1.36)}dirty=true};
 el.onlostpointercapture=el.onpointerup=el.onpointercancel=e=>{if(drag&&drag[2]===e.pointerId)drag=null};
 el.onwheel=e=>{e.preventDefault();if(orbit)zoom(Math.exp(e.deltaY*.0015));else if(flying)changeAltitude(-Math.sign(e.deltaY)*2.5);else if(!vehicle){stop();move(-sin(pos.yaw)*Math.sign(e.deltaY)*.85,cos(pos.yaw)*Math.sign(e.deltaY)*.85)}};
}
function elv(d){el=clamp(el-d,.3,1.55)}
let stick=$('#stick');function steer(e){if(joystick!==e.pointerId)return;let b=stick.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,l=Math.max(31,Math.hypot(x,y));joy=[x/l,y/l];$('#knob').style.transform='translate('+joy[0]*28+'px,'+joy[1]*28+'px)'}
function endStick(){joystick=null;joy=[0,0];$('#knob').style.transform=''}
stick.onpointerdown=e=>{stop();joystick=e.pointerId;stick.setPointerCapture(joystick);steer(e)};stick.onpointermove=steer;stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=endStick;
$('#full').onclick=async()=>{hide();if(document.body.classList.contains('focus')){document.body.classList.remove('focus');$('#full').innerHTML=icon('full');return}try{if(document.webkitFullscreenElement)await document.webkitExitFullscreen();else if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else if(document.documentElement.webkitRequestFullscreen)document.documentElement.webkitRequestFullscreen();else throw Error()}catch{document.body.classList.add('focus');$('#full').innerHTML=icon('small');notice('Layar penuh tidak tersedia. Mode fokus aktif.')}};document.onfullscreenchange=()=>{$('#full').innerHTML=icon(document.fullscreenElement?'small':'full');dirty=true};
let audio,singing=false,birds;
$('#sound').onclick=async()=>{
 try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();let buf=audio.createBuffer(1,2*audio.sampleRate,audio.sampleRate),ar=buf.getChannelData(0),n=0;for(let i=0;i<ar.length;i++){n=.983*n+.017*(Math.random()*2-1);ar[i]=n*.11}
 let wind=audio.createBufferSource();wind.buffer=buf;wind.loop=true;wind.connect(audio.destination);wind.start()}
 if(singing){clearTimeout(birds);await audio.suspend();singing=false}else{await audio.resume();singing=true;engine();chirp()}
 $('#sound').innerHTML=icon(singing?'sound':'mute');$('#sound').classList.toggle('active',singing);$('#sound').setAttribute('aria-pressed',singing)
 }catch{notice('Browser ini tidak dapat memutar suara.')}}
function chirp(){if(!singing)return;for(let i=0;i<3;i++){let o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+.19*i;o.frequency.setValueAtTime(2180+rn(-260,440),t);o.frequency.exponentialRampToValueAtTime(3230,t+.074);o.frequency.exponentialRampToValueAtTime(2140,t+.145);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.016,t+.04);g.gain.linearRampToValueAtTime(0,t+.16);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.18)}birds=setTimeout(chirp,rn(3600,8500))}
addEventListener('resize',()=>{dirty=true;updateUI()});
function start(){
 try{initSix();generate();setup();controls();attachFlight();initDrive();go(0);frame(performance.now());$('#loading').hidden=true;
 if(getComputedStyle(stick).display!=='none')$('#hint').textContent='Joystick untuk bergerak · Geser untuk menoleh';
 setTimeout(()=>{$('#hint').hidden=true},7100)
 }catch(e){$('#loading').textContent='Gagal memuat tur. '+e.message;console.error(e)}
}
requestAnimationFrame(()=>requestAnimationFrame(start))
