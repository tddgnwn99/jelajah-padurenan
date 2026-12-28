'use strict';
let time6=3,quality6='auto',budget6=0,perf6=0,prev6=0;
const lights6=[
 ['06.00','Fajar','#849aba','#ffdbb5',[.88,.852,.84],.44,0],
 ['09.00','Pagi','#67b7ed','#e1f0ef',[1.015,.996,.95],.11,0],
 ['12.00','Siang','#56ade8','#e4f4f8',[1.035,1.026,1.01],0,0],
 ['16.30','Sore','#7caad6','#ffe3be',[1.058,.957,.836],.63,0],
 ['17.45','Senja','#735e93','#ffbd87',[.95,.738,.65],1,.12],
 ['19.00','Petang','#253768','#826486',[.494,.518,.657],.08,.71],
 ['22.00','Malam','#0a1734','#253953',[.25,.33,.48],0,1]
].map(([hr,name,blue,low,rgb,sun,night])=>({hr,name,blue,low,rgb,sun,night,fog:low.slice(1).match(/../g).map(x=>parseInt(x,16)/255)}));
let cycle10=0,phase10=0,lightStep10=-1,skyMix10=null,refreshClock10;
const light6=()=>skyMix10||lights6[time6];
function resetCycle10(){
 phase10=0;lightStep10=-1;skyMix10=null
}
function advance10(dt){
 if(!cycle10||photo9||survey9!==null)return;
 phase10+=dt*7/(60*cycle10);
 if(phase10>=1){
  phase10-=1;time6=(time6+1)%7;skyMix10=null;lightStep10=-1;
  refreshClock10?.()
 }
 blendClock104()
}
function blendClock104(){
 const step=Math.floor(phase10*600);
 if(step===lightStep10)return;
 lightStep10=step;
 const a=lights6[time6],b=lights6[(time6+1)%7],q=time6===6?Math.max(0,(phase10-.81)/.19):phase10;
 const blend=(u,v)=>mix(u,v,q*q*(3-2*q));
 skyMix10={...a,hr:clockLabel104(),rgb:a.rgb.map((v,i)=>blend(v,b.rgb[i])),fog:a.fog.map((v,i)=>blend(v,b.fog[i])),night:blend(a.night,b.night),sun:blend(a.sun,b.sun)};
 dirty=true
}
function pixelLimit6(moving){
 if(quality6==='mid'&&wide1012()&&matchMedia('(pointer: coarse)').matches&&!photo9)return balancedPixels1011();
 if(quality6!=='auto')return {eco:209000,low:328000,mid:780000,high:1620000,ultra:2580000}[quality6];
 const max=matchMedia('(pointer: coarse)').matches?(reborn1012?475000:735000):1540000;
 if(!budget6)budget6=max;
 const now=performance.now(),dt=now-prev6;prev6=now;
 if((moving||reborn1012&&dt<750&&!document.hidden)&&dt<(reborn1012?750:500)){
 perf6=clamp(perf6+(dt>(budget6<450000?41:36)?-3:dt<23&&cap105!==30?(budget6<450000?7:1):0),-39,162);
 if(perf6<=-39){budget6=Math.max(225000,Math.round(budget6*.76));perf6=0}
 if(perf6>=162){budget6=Math.min(max,Math.round(budget6*1.25));perf6=0}
 }
 return budget6
}
let pending6,notes6=[];
function initSix(){showroom6();
 const d=$('#clock6'),pane=$('#panel6'),list=$('#notes6');
 try{
 let saved=JSON.parse(localStorage.getItem('padurenan-v6')||'{}');
 if(lights6[saved.t]){time6=saved.t;if(saved.phase>0&&saved.phase<1){phase10=saved.phase;blendClock104()}}
 if(['auto','eco','low','mid','high','ultra'].includes(saved.q))quality6=saved.q;
 notes6=JSON.parse(localStorage.getItem('catatan-padurenan')||'[]')
 }catch{}
 function settings(){
 d.title='Suasana · '+light6().hr;d.dataset.time=light6().hr;d.setAttribute('aria-label',d.title);
 d.innerHTML='<svg viewBox="0 0 24 24">'+(time6>4?'<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>':'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19m0-14-1.4 1.4M6.4 17.6 5 19"/>')+'</svg>';
 $('#quality6').value=quality6;
 [...$('#times6').children].forEach((e,i)=>e.setAttribute('aria-pressed',i===time6));
 try{localStorage.setItem('padurenan-v6',JSON.stringify({t:time6,q:quality6,phase:phase10}))}catch{}
 dirty=true;
 }
 for(let [i,m] of lights6.entries()){
 let b=document.createElement('button');b.style.setProperty('--sky',m.blue);b.style.setProperty('--low',m.low);
 b.innerHTML='<i></i><strong>'+m.hr+'</strong><small>'+m.name+'</small>';
 b.onclick=()=>{time6=i;resetCycle10();settings();if(!onHome){hide();notice(m.name+' · '+m.hr)}};
 $('#times6').append(b)
 }
 $('#quality6').onchange=e=>{quality6=e.target.value;budget6=perf6=0;settings();if(!onHome){hide();notice('Grafis · '+e.target.selectedOptions[0].text)}};
 settings();
 refreshClock10=settings;
 d.onclick=()=>{menu('#panel6');pane.scrollTop=0;refresh()};
 function refresh(){
 $('#export6').hidden=!notes6.length;
 $('#export6').textContent='Ekspor catatan ('+notes6.length+')';
 list.replaceChildren();
 for(let n of notes6.slice().reverse()){
 let row=document.createElement('div'),pic=new Image(),cap=document.createElement('span'),del=document.createElement('button');
 pic.src=n.gambar;pic.alt='';cap.textContent=n.lokasi+' · '+n.catatan;
 del.textContent='Hapus';del.onclick=()=>{if(confirm('Hapus catatan ini?')){notes6=notes6.filter(a=>a!==n);save();refresh()}};
 row.append(pic,cap,del);list.append(row)
 }}
 function save(){
 try{localStorage.setItem('catatan-padurenan',JSON.stringify(notes6));return true}catch{return false}
 }
 $('#record6').onclick=()=>{
 if(!cam)return;
 let loc=places.reduce((a,b)=>Math.hypot(b[2]-pos.x,b[3]-pos.z)<Math.hypot(a[2]-pos.x,a[3]-pos.z)?b:a);
 let shot=document.createElement('canvas'),scale=Math.min(1,700/Math.max(W,H));
 shot.width=Math.round(W*scale);shot.height=Math.round(H*scale);
 let g=shot.getContext('2d'),grad=g.createLinearGradient(0,0,0,shot.height*.6);
 grad.addColorStop(0,light6().blue);grad.addColorStop(1,light6().low);g.fillStyle=grad;g.fillRect(0,0,shot.width,shot.height);
 draw(cam,false);g.drawImage(gl?view:ctx.canvas,0,0,shot.width,shot.height);
 let angle=Math.round((cam.yaw*180/PI+15)%360+360)%360;
 const {north,east}=geo9(cam.x,cam.z);
 let lat=+(-6.3252614+north/110580).toFixed(7),lon=+(106.9882698+east/110650).toFixed(7);
 pending6={versi:9,lokasi:loc[0],tanggal:new Date().toISOString(),pemain:[pos.x,pos.z],kamera:[cam.x,cam.y,cam.z],pitch:cam.pitch,yaw:cam.yaw,zoom:cam.zoom,arah:angle,lat,lon,diJembatan:!!pos.deck,waktu:light6().hr,gambar:shot.toDataURL('image/jpeg',.75)};
 $('#image6').src=pending6.gambar;$('#coord6').textContent=loc[0]+' · '+angle+'°';
 $('#compare6').href='https://www.google.com/maps/@?api=1&map_action=pano&viewpoint='+lat+','+lon+'&heading='+angle+'&pitch='+Math.round(cam.pitch*180/PI);
 menu('#form6');$('#text6').value='';$('#form6').scrollTop=0
 };
 $('#save6').onclick=()=>{
 const value=$('#text6').value.trim();
 if(!value){$('#text6').focus();return}
 notes6.push({...pending6,catatan:value});let ok=save();refresh();hide();notice(ok?'Tersimpan di perangkat ini':'Penyimpanan penuh. Ekspor catatan sebelum keluar.')
 };
 $('#export6').onclick=()=>{
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(notes6,null,2)],{type:'application/json'}));a.download='Padurenan-V7-koreksi.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
 };
 addEventListener('keydown',e=>{if(!onHome&&$('#veil').hidden&&e.code==='KeyM'&&!e.repeat&&!e.target.matches('input,textarea,select')){hide();$('#record6').click()}})
}
// Render the actual riding meshes, using the software depth buffer only on drag.
function showroom6(){
 const stage=$('#turn6'),g=stage.getContext('2d'),panel=$('#inspect6'),w=stage.width,h=stage.height,
 depth6=new Float32Array(w*h),rgb6=new Uint32Array(w*h),img=g.createImageData(w,h),out=new Uint32Array(img.data.buffer);
 let id=0,a=.88,e=.17,grab=null,scheduled=false;
 function paint(){
 scheduled=false;
 if(panel.hidden)return;
 const model=typeof THREE!=='undefined'&&(id?library101[id][2]:bikes8[4]||bikes8[3]);
 let data=model?triangles8(model,rig101(id,false),id?models[id][2]:colors8[preview8],lamps8(false,lights8),a):vehicleMesh(id,false,true,false),bike=isBike9(id);
 let r=bike?4.1:id===5?13.5:id===8?9.8:8.7,dy=bike?.643:id===4?.781:id===5?1.45:1.01,fl=(bike?823:799)*w/600;
 const sa=sin(a),ca=cos(a),se=sin(e),ce=cos(e),pt=new Float64Array(9);
 const head=Math.abs(ca);
 if(model)fl*=bike?1.05:id===5?.996:1.01;
 r+=Math.max(0,se-.15)*(bike?5.7:5.1)*(.35+head*.76)+(bike?.57:0)*head*head;
 rgb6.fill(0);depth6.fill(0);let old=pixels;pixels=rgb6;
 try{
 for(let i=0;i<data.length;i+=10){
 for(let k=0;k<9;k+=3){
 const x=data[i+k],y=data[i+k+1]-dy,z=data[i+k+2],X=ca*x+sa*z,Z=ca*z-sa*x,Y=ce*y+se*Z,D=1/(r+ce*Z-se*y);
 pt[k]=w*.5+X*fl*D;pt[k+1]=h*.494-Y*fl*D;pt[k+2]=D
 }
 if(model)shadeStudio8(pt,i/10*3,model,w,h,depth6);else raster(pt[0],pt[1],pt[2],pt[3],pt[4],pt[5],pt[6],pt[7],pt[8],data[i+9],w,h,depth6,false)
 }
 }finally{pixels=old}
 for(let j=0;j<rgb6.length;j++){let k=rgb6[j];out[j]=depth6[j]?0xff000000|(k&255)<<16|(k&65280)|(k>>16):0}
 g.putImageData(img,0,0);
 // Project soft contact shadows in the same camera space as the wheels.
 g.save();g.globalCompositeOperation='destination-over';
 function shade(x,z,rx,rz,opacity){
  const Z=ca*z-sa*x,ground=dy-.044,scale=fl/(r+ce*Z+se*ground);
  g.save();g.translate(w*.5+(ca*x+sa*z)*scale,h*.494+(ce*ground-se*Z)*scale);
  g.scale(scale,scale*Math.max(.1,se+dy/r));g.rotate(a);g.scale(rx,rz);
  const soft=g.createRadialGradient(0,0,0,0,0,1);
  soft.addColorStop(0,'rgba(21,37,32,'+opacity+')');soft.addColorStop(1,'rgba(21,37,32,0)');
  g.fillStyle=soft;g.fillRect(-1,-1,2,2);g.restore()
 }
 shade(0,0,bike?.45:1.57,bike?1.17:2.68,.29);
 for(let t of [-1,1]){
  const spec=spec101[id],axle=t<0?spec[1]:spec[2];
  if(bike)shade(0,axle,.137,.293,.61);
  else for(let s of [-1,1])shade(spec[4]*s,axle,.316,.394,.63)
 }
 g.restore()
 }
 function pickModel(i){
 id=(i+models.length)%models.length;
 let [name,kind,,top]=models[id];
 $('#paint8').hidden=!!id||!bikes8[3];
 $('#options8').hidden=false;
 if(id&&!library101[id][2])fetch101(id)?.then(paint);
 $('#paint8').querySelectorAll('button').forEach((el,i)=>{
  el.setAttribute('aria-pressed',i===preview8);
  if(i===preview8)$('#tone8').textContent=el.getAttribute('aria-label')
 });
 $('#title6').textContent=name;$('#info6').textContent=kind+' · '+Math.round(top*3.6)+' km/jam';
 if(!id&&bikes8[3]){
  $('#title6').textContent='Stylo 160';
  $('#info6').textContent='156,9 cc · Roda 12″ · Jok 768 mm';
  name='Stylo '+$('#tone8').textContent.toLowerCase();
  if(!bikes8[4])loadBike8(true).then(()=>{if(!id&&!panel.hidden)paint()})
 }
 $('#drive6').textContent='Naik '+name;
 paint()
 }
 $('#inspectOpen6').onclick=()=>{menu('#inspect6');pickModel(vehicle?.type??id)};
 $('#prev6').onclick=()=>pickModel(id-1);$('#next6').onclick=()=>pickModel(id+1);
 $('#drive6').onclick=()=>{if(!spawn(id))return;if(!id)vehicle.paint8=preview8;dirty=true;updateUI()};
 document.querySelectorAll('#paint8 button').forEach((el,i)=>el.onclick=()=>{preview8=i;pickModel(0)});
 document.querySelectorAll('[data-a]').forEach(el=>el.onclick=()=>{a=Number(el.dataset.a);e=.115;paint()});
 document.querySelectorAll('[data-blink]').forEach(el=>el.onclick=()=>changeSignal8(+el.dataset.blink));
 $('#light8').onclick=()=>{lights8=!lights8;$('#light8').setAttribute('aria-pressed',lights8);paint()};
 $('#rev8').onclick=async()=>{
  if(!singing)await $('#sound').onclick();
  if(!singing)return;
  starter8(id,true);
  $('#rev8').textContent='Mesin menyala';
  setTimeout(()=>$('#rev8').textContent='Dengar mesin',2500)
 };
 stage.onpointerdown=v=>{stage.setPointerCapture(v.pointerId);grab=[v.clientX,v.clientY,a,e]};
 stage.onpointermove=v=>{
 if(!grab)return;
 a=grab[2]+(v.clientX-grab[0])*6/stage.clientWidth;e=clamp(grab[3]+(v.clientY-grab[1])*.008,.02,.62);
 if(!scheduled){scheduled=true;requestAnimationFrame(paint)}
 };
 stage.onpointerup=stage.onlostpointercapture=stage.onpointercancel=()=>grab=null;
 stage.onkeydown=v=>{if(v.key==='ArrowLeft'||v.key==='ArrowRight'){v.stopPropagation();v.preventDefault();a+=v.key==='ArrowRight'?.24:-.24;paint()}}
}

// Seimbang on touchscreens: respond to sustained render pressure only.
// Remain at the current resolution through menus, avoid resize oscillation.
let adaptive1011={last:0,slow:0,fast:0,step:0};
function balancedPixels1011(){
 const p=adaptive1011,now=performance.now(),dt=now-p.last;p.last=now;
 if(dt>0&&dt<(reborn1012?550:220)&&!gpu?.outer108?.stats.pendingTiles){
  p.slow=dt>39?p.slow+1:Math.max(0,p.slow-1);
  p.fast=dt<24?p.fast+1:dt>38?Math.max(0,p.fast-2):p.fast;
  if(p.slow>=9){p.step=Math.min(3,p.step+1);p.slow=p.fast=0}
  if(p.fast>=100){p.step=Math.max(0,p.step-1);p.slow=p.fast=0}
 }
 const pixels=Math.min(780000,innerWidth*innerHeight*Math.min(1.85,devicePixelRatio)**2);
 return Math.max(206000,pixels*[1,.79,.63,.5][p.step])
}
