'use strict';
let time6=2,quality6='auto',budget6=0,perf6=0,prev6=0;
const lights6=[
 ['06.00','Fajar','#849aba','#ffdbb5',[.88,.852,.84],.44,0],
 ['09.00','Pagi','#67b7ed','#e1f0ef',[1.015,.996,.95],.11,0],
 ['12.00','Siang','#56ade8','#e4f4f8',[1.035,1.026,1.01],0,0],
 ['16.30','Sore','#7caad6','#ffe3be',[1.058,.957,.836],.63,0],
 ['17.45','Senja','#735e93','#ffbd87',[.95,.738,.65],1,.12],
 ['19.00','Petang','#253768','#826486',[.494,.518,.657],.08,.71],
 ['22.00','Malam','#0a1734','#253953',[.25,.33,.48],0,1]
].map(([hr,name,blue,low,rgb,sun,night])=>({hr,name,blue,low,rgb,sun,night,fog:low.slice(1).match(/../g).map(x=>parseInt(x,16)/255)}));
const light6=()=>lights6[time6];
function pixelLimit6(moving){
 if(quality6!=='auto')return {low:328000,mid:780000,high:1620000,ultra:2580000}[quality6];
 const max=matchMedia('(pointer: coarse)').matches?840000:1620000;
 if(!budget6)budget6=max;
 const now=performance.now(),dt=now-prev6;prev6=now;
 if(moving&&dt<260){
 perf6=clamp(perf6+(dt>39?-3:dt<23?1:0),-39,162);
 if(perf6<=-39){budget6=Math.max(306000,Math.round(budget6*.76));perf6=0}
 if(perf6>=162){budget6=Math.min(max,Math.round(budget6*1.25));perf6=0}
 }
 return budget6
}
function sky6(){
 let m=light6(),h=Math.round(clamp(50+100*fx*sp/H,2,170)),x=Math.round(50+deltaAngle(4.25-cam.yaw)*fx/W*100);
 let cloud=m.night>.55?'#fffcf611':'#fffefa88';
 let u=Math.round(100*(townTime*.003-cam.yaw/6.283)*4)%100;
 let clouds=[0,1,2,3].map(i=>'radial-gradient(ellipse 17% 5% at '+((u+210+i*31)%123-11)+'% '+(h-13-(i%3)*6)+'%, '+cloud+', transparent)').join(',');
 let sky='radial-gradient(circle at '+x+'% '+(h-15)+'%, #ffefd4'+(m.night>.55?'23':'ec')+', transparent 21%),'+clouds+',linear-gradient('+m.blue+','+m.low+' '+h+'%)';
 if(view.dataset.sky!==sky){view.style.background=sky;view.dataset.sky=sky}
}
let pending6,notes6=[];
function initSix(){showroom6();
 const d=$('#clock6'),pane=$('#panel6'),list=$('#notes6');
 try{
 let saved=JSON.parse(localStorage.getItem('padurenan-v6')||'{}');
 if(lights6[saved.t])time6=saved.t;
 if(['auto','low','mid','high','ultra'].includes(saved.q))quality6=saved.q;
 notes6=JSON.parse(localStorage.getItem('catatan-padurenan')||'[]')
 }catch{}
 function settings(){
 d.title='Suasana · '+light6().hr;d.dataset.time=light6().hr;d.setAttribute('aria-label',d.title);
 d.innerHTML='<svg viewBox="0 0 24 24">'+(time6>4?'<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z"/>':'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19m0-14-1.4 1.4M6.4 17.6 5 19"/>')+'</svg>';
 $('#quality6').value=quality6;
 [...$('#times6').children].forEach((e,i)=>e.setAttribute('aria-pressed',i===time6));
 try{localStorage.setItem('padurenan-v6',JSON.stringify({t:time6,q:quality6}))}catch{}
 dirty=true;
 }
 for(let [i,m] of lights6.entries()){
 let b=document.createElement('button');b.style.setProperty('--sky',m.blue);b.style.setProperty('--low',m.low);
 b.innerHTML='<i></i><strong>'+m.hr+'</strong><small>'+m.name+'</small>';
 b.onclick=()=>{time6=i;settings();if(!onHome){hide();notice(m.name+' · '+m.hr)}};
 $('#times6').append(b)
 }
 $('#quality6').onchange=e=>{quality6=e.target.value;budget6=perf6=0;settings();if(!onHome){hide();notice('Grafis · '+e.target.selectedOptions[0].text)}};
 settings();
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
 let lat=+(-6.3252614+(-.25882*cam.x-.96593*cam.z)/110580).toFixed(7),lon=+(106.9882698+(.96593*cam.x-.25882*cam.z)/110650).toFixed(7);
 pending6={versi:6,lokasi:loc[0],tanggal:new Date().toISOString(),pemain:[pos.x,pos.z],kamera:[cam.x,cam.y,cam.z],pitch:cam.pitch,yaw:cam.yaw,zoom:cam.zoom,arah:angle,lat,lon,diJembatan:!!pos.deck,waktu:light6().hr,gambar:shot.toDataURL('image/jpeg',.75)};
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
 let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(notes6,null,2)],{type:'application/json'}));a.download='Padurenan-V6-koreksi.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
 };
 addEventListener('keydown',e=>{if(!onHome&&$('#veil').hidden&&e.code==='KeyM'&&!e.repeat&&!e.target.matches('input,textarea,select')){hide();$('#record6').click()}})
}
// Render the actual riding meshes, using the software depth buffer only on drag.
function showroom6(){
 const stage=$('#turn6'),g=stage.getContext('2d'),panel=$('#inspect6'),w=stage.width,h=stage.height,
 depth6=new Float32Array(w*h),rgb6=new Uint32Array(w*h),img=g.createImageData(w,h),out=new Uint32Array(img.data.buffer);
 let id=0,a=-1.025,e=.19,grab=null,scheduled=false;
 function paint(){
 scheduled=false;
 if(panel.hidden)return;
 let data=vehicleMesh(id,false,true,false),bike=id<2;
 let r=bike?4.1:8.7,dy=bike?.643:id===4?.781:1.01,fl=bike?823:799;
 const sa=sin(a),ca=cos(a),se=sin(e),ce=cos(e),pt=new Float64Array(9);
 const head=Math.abs(ca);
 r+=Math.max(0,se-.15)*(bike?5.7:5.1)*(.35+head*.76)+(bike?.57:0)*head*head;
 rgb6.fill(0);depth6.fill(0);let old=pixels;pixels=rgb6;
 try{
 for(let i=0;i<data.length;i+=10){
 for(let k=0;k<9;k+=3){
 const x=data[i+k],y=data[i+k+1]-dy,z=data[i+k+2],X=ca*x+sa*z,Z=ca*z-sa*x,Y=ce*y+se*Z,D=1/(r+ce*Z-se*y);
 pt[k]=w*.5+X*fl*D;pt[k+1]=h*.494-Y*fl*D;pt[k+2]=D
 }
 raster(pt[0],pt[1],pt[2],pt[3],pt[4],pt[5],pt[6],pt[7],pt[8],data[i+9],w,h,depth6,false)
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
  if(bike)shade(0,t*.632,.137,.293,.61);
  else for(let s of [-1,1])shade(.789*s,id===2?(t<0?-1.335:.972):t*(id===3?1.126:1.19),.316,.394,.63)
 }
 g.restore()
 }
 function pickModel(i){
 id=(i+models.length)%models.length;
 let [name,kind,,top]=models[id];
 $('#title6').textContent=name;$('#info6').textContent=kind+' · '+Math.round(top*3.6)+' km/jam';
 $('#drive6').textContent='Naik '+name;
 paint()
 }
 $('#inspectOpen6').onclick=()=>{menu('#inspect6');pickModel(vehicle?.type??id)};
 $('#prev6').onclick=()=>pickModel(id-1);$('#next6').onclick=()=>pickModel(id+1);
 $('#drive6').onclick=()=>spawn(id);
 stage.onpointerdown=v=>{stage.setPointerCapture(v.pointerId);grab=[v.clientX,v.clientY,a,e]};
 stage.onpointermove=v=>{
 if(!grab)return;
 a=grab[2]+(v.clientX-grab[0])*6/stage.clientWidth;e=clamp(grab[3]+(v.clientY-grab[1])*.008,.02,.62);
 if(!scheduled){scheduled=true;requestAnimationFrame(paint)}
 };
 stage.onpointerup=stage.onlostpointercapture=stage.onpointercancel=()=>grab=null;
 stage.onkeydown=v=>{if(v.key==='ArrowLeft'||v.key==='ArrowRight'){v.stopPropagation();v.preventDefault();a+=v.key==='ArrowRight'?.24:-.24;paint()}}
}
