'use strict';
let onHome=true, loadedWorld=false, preparing=false, lastTrigger=null;
Object.assign(icons,{
 house:'<path d="M2.5 10.5 12 2.8l9.5 7.7M5 9v11.5h5v-7h4v7h5V9"/>',
 car:'<path d="M2 12 5 5h14l3 7v6H2ZM2 12h20M5 15h2m10 0h2M5 18v2m14-2v2"/>',
 ride:'<circle cx="5" cy="17" r="3"/><circle cx="19" cy="17" r="3"/><path d="M2 13.5q1-4 5-4h2l1 5h2.5l3-5-2-6h-3m5.2 3H19l-1-2h-3m.5 5 3.5 7.5M3.5 7.5h5"/>'
});
function openPanel(panel){
 if(panel.id==='panel6')$('#prefTitle').textContent=onHome?'Pengaturan':'Suasana & grafis';
 lastTrigger=document.activeElement;
 panel.scrollTop=0;
 requestAnimationFrame(()=>{if(!panel.hidden)panel.querySelector('.close')?.focus({preventScroll:true})});
}
function dismiss(){
 hide();
 if(lastTrigger?.isConnected&&lastTrigger.offsetWidth)lastTrigger.focus({preventScroll:true});
 lastTrigger=null
}
function resetInput(){
 boost9=false;$('#run9').classList?.toggle('pressed',false);clearPads81();climb81=0;held={};walking6=[0,0];lift=0;drag=null;endStick();
}
function backHome(){
 if(onHome)return;
 save9();hide();hush7();resetInput();onHome=true;$('#rear101').hidden=true;cancelAnimationFrame(loopId);
 document.body.classList.remove('focus');
 document.body.classList.add('atHome');
 $('#home').hidden=false;$('#toast').hidden=$('#hint').hidden=true;
 $('#startGame span').textContent='Lanjutkan';
 $('#record6').disabled=true;
 if(motorAudio)motorAudio.g.gain.setTargetAtTime(0,audio.currentTime,.06);
 $('#startGame').focus({preventScroll:true});
 syncHome()
}
function enterGame(action){
 if(preparing||!onHome)return;
 preparing=true;hide();resetInput();
 if(!loadedWorld)$('#loading').hidden=false;
 async function run(){
  try{
   if(!loadedWorld){
    loadActor9();
    const stages=stages102(),label=$('#loading b');
    let next=performance.now()+33;
    for(const [i,stage] of stages.entries()){
     stage();
     if(performance.now()>next){
      label.textContent=(i<9?'Menyusun jalan':'Menyiapkan lingkungan')+' · '+Math.round((i+1)*90/stages.length)+'%';
      await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
      next=performance.now()+33
     }
    }
    setup();controls();go(0)
   }
   onHome=false;$('#home').hidden=true;
   document.body.classList.remove('atHome');
   document.querySelectorAll('#homeOptions .setting').forEach(el=>$('#guide').append(el));
   $('#record6').disabled=false;
   if(!loadedWorld&&autoLoad105){restore105(autoLoad105);autoLoad105=null}
   ready105=true;if(action)action();
   updateUI();dirty=true;prev6=lastTime=performance.now();lastMap=-100;
   if(!loadedWorld&&!action){
    $('#hint').hidden=false;setTimeout(()=>$('#hint').hidden=true,6200)
   }
   loadedWorld=true;
   $('#loading').hidden=true;
   document.activeElement?.blur();
   frame(performance.now());
  }catch(error){
   document.querySelector('#loading b').textContent='Gagal memuat. Ketuk untuk mencoba lagi.';
   $('#loading').hidden=false;$('#loading').onclick=()=>location.reload();console.error(error)
  }finally{preparing=false}
 }
 if(loadedWorld)run();else Promise.all([loadArt7(),loadBike8()]).then(([images])=>{
  art7=images;requestAnimationFrame(()=>requestAnimationFrame(run))
 })
}
function syncHome(){
 $('#homeSound').innerHTML=icon(singing?'sound':'mute');
 $('#homeSound').setAttribute('aria-pressed',singing);
 $('#homeSound').title=singing?'Matikan suara':'Aktifkan suara';
 $('#homeFull').innerHTML=icon(document.fullscreenElement||document.webkitFullscreenElement?'small':'full')
}
function setupMenus(){
 initSix();settings7();attachFlight();initDrive();controls81();setup9();configure103();configure104();setup105();
 $('#brand').onclick=backHome;$('.homeMark').innerHTML=icon('house');
 document.querySelectorAll('.lesson').forEach(el=>el.insertAdjacentHTML('afterbegin',icon(el.dataset.symbol)));
 document.querySelectorAll('.panel').forEach(panel=>{
  const title=panel.querySelector('h2');title.id=title.id||panel.id+'Title';
  panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
  panel.setAttribute('aria-labelledby',title.id);
  panel.querySelector('.close').onclick=dismiss
 });
 $('#veil').onclick=$('.closeGuide').onclick=dismiss;
 $('#startGame').onclick=()=>enterGame();
 $('#chooseStart').onclick=()=>menu('#places');
 $('#guideStart').onclick=()=>menu('#firstGuide');
 $('#prefs').onclick=()=>{
  document.querySelectorAll('#guide .setting').forEach(el=>$('#homeOptions').append(el));
  $('#clock6').click()
 };
 $('#places').addEventListener('click',ev=>{
  const target=ev.target.closest('.spot,#return5');
  if(!onHome||!target)return;
  ev.stopImmediatePropagation();enterGame(target.id==='return5'?startVida:()=>go(Number(target.dataset.idx)))
 },true);
 $('#homeSound').onclick=async()=>{await $('#sound').onclick();syncHome()};
 $('#homeFull').onclick=async()=>{
  await $('#full').onclick();
  if(document.body.classList.contains('focus')){
    document.body.classList.remove('focus');$('#full').innerHTML=icon('full');
    notice('Gunakan mode layar penuh dari menu browser.')
  }
  syncHome()
 };
 document.addEventListener('fullscreenchange',syncHome);
 document.addEventListener('webkitfullscreenchange',syncHome);
 syncHome();
 addEventListener('keydown',ev=>{
  const panel=document.querySelector('.panel:not([hidden])');
  if(ev.code==='Escape'){
   if(ev.repeat)return;
   if(preparing)return;
   ev.preventDefault();ev.stopImmediatePropagation();
   if(focus103)endWatch103();else if(survey9!==null)surveyMode9(null);else if(photo9)setPhoto9(false);else if(panel)dismiss();
   else if(document.body.classList.contains('focus'))$('#full').click();
   else if(!onHome)backHome();
   else if(loadedWorld&&!ev.repeat)enterGame();
   return
  }
  if(panel){
   if(ev.key==='Tab'){
    const list=[...panel.querySelectorAll('button:not([disabled]),a[href],input,select,textarea,[tabindex="0"]')].filter(x=>x.offsetWidth);
    if(list.length&&(ev.shiftKey&&document.activeElement===list[0]||!ev.shiftKey&&document.activeElement===list.at(-1))){
     ev.preventDefault();list[ev.shiftKey?list.length-1:0].focus()
    }
   }
   if(!ev.target.closest('.panel'))ev.stopImmediatePropagation()
  }else if(onHome&&ev.key==='Enter'&&!ev.repeat&&!ev.target.closest('button')){
    ev.preventDefault();enterGame()
  }
 },true);
 const flecks=document.querySelector('.sunflecks');
 for(let i=0;i<16;i++){
  const dot=document.createElement('i');
  dot.style.cssText='left:'+(i*39%99)+'%;top:'+(29+i*23%69)+'%;animation-delay:-'+i*1.37+'s;animation-duration:'+(7+i%7)+'s';
  flecks.append(dot)
 }
}
requestAnimationFrame(setupMenus);
