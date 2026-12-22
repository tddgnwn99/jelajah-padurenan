'use strict';
// Independent camera, no player teleport and no advancing simulation on the shutter frame.
let photoEye104,photoState104,pose104='',photoRedraw104=0;
const photoKeys104=new Map();
function setPhoto9(enabled){
 if(onHome&&enabled){enterGame(()=>setPhoto9(true));return}
 if(photo9===enabled)return;
 showPhoto104(enabled);photoKeys104.clear();
 if(!enabled){
  ({time6,phase10,skyMix10,lightStep10,weather9,cloud104,rain104,wet104,tps,armDistance}=photoState104);
  pose104='';shutter9=false;photoEye104=null;
  $('#view').style.filter='';$('#frame104').hidden=true;
  lastTime=performance.now();lastMap=-100;prev6=lastTime;updateUI();return
 }
 photoState104={time6,phase10,skyMix10,lightStep10,weather9,cloud104,rain104,wet104,tps,armDistance};
 tps=true;armDistance=0;
 if(!loadedWorld)tickTraffic7(.02);
 const c={...pos,y:here5()+1.65,zoom:1};
 photoEye104=orbit&&cam?{...cam}:chase(c);
 if(flying)photoEye104={...c};
 $('#pose104').disabled=!!vehicle||flying||orbit;
 $('#pose104').value='';$('#sky104').value=weather9;$('#hour104').value=time6;
 $('#controls104').hidden=true;$('#more104').setAttribute('aria-expanded','false');
 $('#frame104').hidden=false;photoRedraw104=0;frameMask104();
 $('#hint').hidden=true;dirty=true
}
function turnPhoto104(dx,dy){
 photoEye104.yaw+=dx;photoEye104.pitch=clamp(photoEye104.pitch+dy,-1.548,1.548);dirty=true
}
function movePhoto104(side,front,lift){
 const eye=photoEye104,a=eye.yaw;
 eye.x=clamp(eye.x+cos(a)*side+sin(a)*front,-959,639);
 eye.z=clamp(eye.z+sin(a)*side-cos(a)*front,-639,759);
 eye.y=clamp(eye.y+lift,level(eye.z,eye.x)+.24,122);dirty=true
}
function crop104(w,h,r){
 if(!r)return [0,0,w,h];
 const [u,v]=r===1?[1,1]:r===.8?[4,5]:r<1?[9,16]:[16,9];
 const k=Math.max(1,Math.floor(Math.min(w/u,h/v))),a=k*u,b=k*v;
 return [Math.floor((w-a)/2),Math.floor((h-b)/2),a,b]
}
function frameMask104(){
 const [x,y,w,h]=crop104(innerWidth,innerHeight,+$('#ratio104').value);
 Object.assign($('#frame104').style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});
 dirty=true
}
function photoFrame104(now,dt){
 for(const dir of photoKeys104.values())movePhoto104(...dir.map(q=>q*dt*4.1));
 if(!dirty&&!shutter9)return;
 if(!shutter9&&now-photoRedraw104<25)return;
 photoRedraw104=now;dirty=false;
 const c={...photoEye104,zoom:photoEye104.zoom*Number($('#lens9').value)/100};
 armDistance=Math.hypot(pos.x-c.x,pos.z-c.z);
 draw(c,false);after9(now,c);
 const el=$('#view'),f=$('#film104').value;
 el.style.filter=[gl?'':el.style.filter,f==='none'?'':f].filter(Boolean).join(' ')
}
function export104(source){
 const [x,y,w,h]=crop104(source.width,source.height,+$('#ratio104').value);
 const out=document.createElement('canvas');out.width=w;out.height=h;
 const g=out.getContext('2d'),filter=$('#film104').value;
 g.filter=filter;g.drawImage(source,x,y,w,h,0,0,w,h);
 // Sample inverse depth once per JPG. No depth readback during normal play.
 if($('#blur104').checked){
  const soft=document.createElement('canvas');soft.width=w;soft.height=h;
  const b=soft.getContext('2d'),r=Math.max(w,h)*.61;
  b.filter='blur('+Math.max(2,r*.008)+'px)';b.drawImage(out,0,0);b.filter='none';
  const map=document.createElement('canvas');map.width=Math.min(w,288);map.height=Math.max(1,Math.round(map.width*h/w));
  const mw=map.width,mh=map.height,ctx=map.getContext('2d'),mask=ctx.createImageData(mw,mh);
  const sample=gl?gpu.focus104():(i,j)=>depth[Math.floor(j)*W+Math.floor(i)];
  const focus=sample(W/2,H/2);
  for(let j=0;j<mh;j++)for(let i=0;i<mw;i++){
   const q=sample(x+(i+.5)*w/mw,y+(j+.5)*h/mh);
   mask.data[4*(j*mw+i)+3]=Math.round(239*clamp((abs(q-focus)-.046)*5.2,0,1))
  }
  ctx.putImageData(mask,0,0);b.globalCompositeOperation='destination-in';b.drawImage(map,0,0,w,h);
  g.filter='none';g.drawImage(soft,0,0)
 }
 return out
}
function setupPhoto104(){
 $('#more104').onclick=()=>{
  const q=$('#controls104');q.hidden=!q.hidden;
  $('#more104').setAttribute('aria-expanded',String(!q.hidden))
 };
 $('#hour104').innerHTML=lights6.map((t,i)=>'<option value="'+i+'">'+t.hr+' '+t.name+'</option>').join('');
 $('#hour104').onchange=e=>{time6=+e.target.value;resetCycle10();dirty=true};
 $('#sky104').onchange=e=>{
  weather9=+e.target.value;cloud104=sky9[weather9];wet104=wet9[weather9];rain104=rainRates104[weather9];dirty=true
 };
 $('#pose104').onchange=e=>{pose104=e.target.value;dirty=true};
 $('#ratio104').onchange=frameMask104;
 $('#film104').onchange=()=>dirty=true;
 addEventListener('resize',()=>{if(photo9)frameMask104()});
 addEventListener('blur',()=>photoKeys104.clear());
 const dirs={KeyA:[-1,0,0],KeyD:[1,0,0],KeyW:[0,1,0],KeyS:[0,-1,0],KeyQ:[0,0,-1],KeyE:[0,0,1]};
 addEventListener('keydown',e=>{
  if(!photo9||!dirs[e.code]||e.target.matches('select'))return;
  e.preventDefault();photoKeys104.set(e.code,dirs[e.code])
 });
 addEventListener('keyup',e=>photoKeys104.delete(e.code));
 for(const el of document.querySelectorAll('[data-pan104]')){
  el.onpointerdown=e=>{
   el.setPointerCapture(e.pointerId);const dir=dirs['Key'+el.dataset.pan104];
   photoKeys104.set(e.pointerId,dir);movePhoto104(...dir.map(n=>n*.115))
  };
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>photoKeys104.delete(e.pointerId)
 }
}
