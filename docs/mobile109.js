'use strict';
/* V10.9 optional mobile touch/HUD proof. No new game physics or save format.
 * Existing public controls, keyboard, vehicle modes and actions remain valid.
 * Visual controls are original geometric icons, not third-party game assets. */
(function(root){
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 const response=(distance,dead=.13)=>{const t=clamp((Math.min(1,Math.max(0,distance))-dead)/(1-dead),0,1);return .68*t+.32*t*t};
 function radial(dx,dy,width,height,localSize=Math.min(width,height),dead=.13){
  const radius=Math.max(1,Math.min(width,height)*.4),d=Math.hypot(dx,dy);
  if(!d)return {x:0,y:0,px:0,py:0};
  const value=response(d/radius,dead),x=dx/d*value,y=dy/d*value,travel=Math.max(1,localSize*.31);
  return {x,y,px:x*travel,py:y*travel};
 }
 function steering(dx,width,dead=.12){
  const direction=Math.sign(dx),value=response(Math.abs(dx)/Math.max(1,width*.39),dead);
  return direction*value;
 }
 function cameraGain(width,height,sensitivity=100){
  // Normalize landscape/portrait to the shorter screen dimension; keep the
  // existing user sensitivity range rather than inventing a new save setting.
  return 3.18*clamp(Number(sensitivity)||100,25,250)/100/Math.max(360,Math.min(width,height)*1.27);
 }
 function shouldModern(mode,coarse,touches,width){return mode==='modern'||(mode!=='classic'&&(coarse||(touches>0&&width<=1100)))}
 const API={radial,steering,response,cameraGain,shouldModern};
 if(typeof module!=='undefined'&&module.exports)module.exports=API;
 if(typeof document==='undefined')return;
 const by=id=>document.getElementById(id),PREF='padurenan-mobile109';
 let active=false,mode='auto',wheelPointer=null,brakePointer=null,initialized=false,lastLandscape=null;
 let wheel=null,knob=null,brake=null,pref=null,route=null;
 // These explicit state checks keep the new controls out of Home/photo/orbit
 // and preserve the classic split-vs-stick preference in the original game.
 const inGame=()=>typeof onHome!=='undefined'&&!onHome;
 const riding=()=>typeof vehicle!=='undefined'&&!!vehicle;
 const isOrbit=()=>typeof orbit!=='undefined'&&!!orbit;
 const split=()=>typeof split81!=='undefined'&&!!split81;
 const bike=()=>riding()&&typeof isBike9==='function'&&isBike9(vehicle.type);
 const canWheel=()=>active&&inGame()&&riding()&&!isOrbit()&&split();
 const canBrake=()=>canWheel()&&!bike();
 function setDirty(){if(typeof dirty!=='undefined')dirty=true}
 function releaseOwned(el,id){if(id!==null&&el){try{if(el.hasPointerCapture?.(id))el.releasePointerCapture(id)}catch{}}}
 function resetWheel(){
  const id=wheelPointer;wheelPointer=null;
  if(id!==null&&typeof joy!=='undefined')joy=[0,0];
  releaseOwned(wheel,id);if(knob)knob.style.transform='';wheel?.classList.remove('held109');
  if(wheel)wheel.setAttribute('aria-valuenow','0');
 }
 function resetBrake(){
  const id=brakePointer;brakePointer=null;releaseOwned(brake,id);brake?.classList.remove('pressed');
 }
 function reset(){resetWheel();resetBrake();setDirty()}
 function wheelMove(e){
  if(wheelPointer!==e.pointerId||!canWheel())return;
  const rect=wheel.getBoundingClientRect(),x=steering(e.clientX-rect.left-rect.width/2,rect.width);
  if(typeof joy!=='undefined')joy=[x,0];
  if(knob)knob.style.transform='translateX('+(x*(wheel.offsetWidth||rect.width)*.30)+'px)';
  wheel.setAttribute('aria-valuenow',String(Math.round(x*100)));setDirty();
 }
 function inputDown(){if(typeof pilot!=='undefined')pilot=false;setDirty()}
 function bindInputs(){
  if(wheel){
   wheel.addEventListener('contextmenu',e=>e.preventDefault());
   wheel.addEventListener('pointerdown',e=>{
    if(!canWheel()||wheelPointer!==null||e.button!==0)return;
    e.preventDefault();wheelPointer=e.pointerId;
    try{wheel.setPointerCapture(e.pointerId)}catch{resetWheel();return}
    wheel.classList.add('held109');inputDown();wheelMove(e);
   });
   wheel.addEventListener('pointermove',wheelMove);
   // Keyboard is still owned by the original global key handlers. When this
   // control has keyboard focus, only mirror its existing digital steer in
   // the indicator; never synthesize a second input or suppress the key.
   wheel.addEventListener('keydown',e=>{if(wheelPointer!==null||!canWheel()||!['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code))return;const x=e.code==='ArrowLeft'||e.code==='KeyA'?-1:1;wheel.setAttribute('aria-valuenow',String(x*100));if(knob)knob.style.transform='translateX('+(x*(wheel.offsetWidth||100)*.30)+'px)'});
   wheel.addEventListener('keyup',e=>{if(wheelPointer===null&&['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){wheel.setAttribute('aria-valuenow','0');if(knob)knob.style.transform=''}});
   for(const ev of ['pointerup','pointercancel','lostpointercapture'])wheel.addEventListener(ev,e=>{if(wheelPointer===e.pointerId){resetWheel();setDirty()}});
  }
  if(brake){
   brake.addEventListener('contextmenu',e=>e.preventDefault());
   brake.addEventListener('pointerdown',e=>{
    if(!canBrake()||brakePointer!==null||e.button!==0)return;
    e.preventDefault();brakePointer=e.pointerId;
    try{brake.setPointerCapture(e.pointerId)}catch{resetBrake();return}
    brake.classList.add('pressed');inputDown();
   });
   for(const ev of ['pointerup','pointercancel','lostpointercapture'])brake.addEventListener(ev,e=>{if(brakePointer===e.pointerId){resetBrake();setDirty()}});
  }
 }
 function sync(){
  if(!initialized)return;
  const coarse=root.matchMedia?.('(pointer: coarse)')?.matches||false;
  const landscape=(root.innerWidth||0)>=(root.innerHeight||0);if(lastLandscape!==null&&lastLandscape!==landscape&&inGame())resetAll();lastLandscape=landscape;
  const desired=typeof fusionSelected108!=='undefined'&&fusionSelected108&&shouldModern(mode,coarse,root.navigator?.maxTouchPoints||0,root.innerWidth||0);
  if(desired!==active){reset();active=desired}
  document.body.classList.toggle('mobile109',active);
  document.body.dataset.vehicle109=riding()?(bike()?'bike':'car'):'walk';
  if(wheel)wheel.hidden=!canWheel();
  if(brake)brake.hidden=!canBrake();
  if(route)route.hidden=!(active&&inGame()&&riding()&&!isOrbit());
  if(!canWheel())resetWheel();
  if(!canBrake())resetBrake();
 }
 function acceptLook(e){
  if(!active||e.pointerType!=='touch'||isOrbit()||typeof photo9!=='undefined'&&photo9||typeof focus103!=='undefined'&&focus103)return true;
  // Left thumb owns movement. A new camera swipe begins in the right zone;
  // owned camera pointers can continue past this boundary after capture.
  return e.clientX>=(root.innerWidth||1)*.43;
 }
 function resetAll(){if(typeof resetInput==='function')resetInput();else reset()}
 function init(){
  if(initialized)return;initialized=true;
  wheel=by('wheel109');knob=by('wheelKnob109');brake=by('handbrake109');pref=by('mobileStyle109');route=by('routeToggle109');
  try{const v=root.localStorage.getItem(PREF);if(['auto','modern','classic'].includes(v))mode=v}catch{}
  if(pref){pref.value=mode;pref.addEventListener('change',()=>{
   mode=['auto','modern','classic'].includes(pref.value)?pref.value:'auto';
   try{root.localStorage.setItem(PREF,mode)}catch{}
   if(typeof resetInput==='function')resetInput();sync();
  })}
  if(route)route.addEventListener('click',e=>{
   e.preventDefault();const dash=by('dash'),expanded=dash.classList.toggle('routeOpen109');
   route.setAttribute('aria-expanded',String(expanded));route.textContent=expanded?'Tutup rute':'Rute';setDirty();
  });
  bindInputs();
  root.addEventListener('blur',resetAll);root.addEventListener('pagehide',resetAll);
  root.addEventListener('orientationchange',()=>{resetAll();sync()});root.addEventListener('resize',sync);
  document.addEventListener('fullscreenchange',()=>{resetAll();sync()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)resetAll()});
  root.matchMedia?.('(pointer: coarse)')?.addEventListener?.('change',sync);
  sync();
 }
 Object.assign(API,{init,sync,reset,acceptLook});
 Object.defineProperties(API,{active:{get:()=>active},handbrake:{get:()=>brakePointer!==null}});
 root.Mobile109=API;
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})(typeof globalThis!=='undefined'?globalThis:this);
