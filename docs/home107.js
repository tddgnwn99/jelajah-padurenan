'use strict';
const economy107=()=>quality6==='low'||quality6==='eco';
const saving107=()=>quality6==='eco'||quality6==='mid'&&fusionActive108()&&adaptive1011.step>=2||quality6==='auto'&&gl&&budget6>0&&budget6<300000;
const riding107=()=>step105()?.[2]==='ride'&&play105.job.step===1;
const scenes107=[['Pagi habis hujan',6.5,5],['Siang terik',12,0],['Sore keemasan',17.5,0],['Malam gerimis',20,3]];
const hour107=()=>mix(hours104[time6],hours104[time6+1],phase10)%24;
function scene107(hour,weather){
 clock104(hour);previousDay105=time6;
 if(weather!=null){
  chooseWeather104(weather,true);$('#weather9').value=String(weather);rainScale105=1
 }
 refreshClock10?.();dirty=true
}
function validHome107(s){
 return (s.door===undefined||s.door===1||s.door===0)&&
 ['lamp','read'].every(k=>s[k]===undefined||typeof s[k]==='boolean')&&
 (!s.favorite||Array.isArray(s.favorite)&&s.favorite.length===3&&s.favorite.every((v,i)=>Number.isInteger(v)&&v>=0&&v<=[8,4,16777215][i]))
}
let door107=1;
function doorHit107(x,z,r,y){
 return door107<.99&&abs(z+7.68)<r+.044&&abs(x-6.51-1.4*door107)<.685+r&&y<level(z,x)+2.57
}
function threshold107(){return abs(pos.z+7.68)<.52&&abs(pos.x-6.51)<1.05}
function tickHome107(dt){
 if(door107<1&&threshold107())door107=1;
 if(play105.door===0&&threshold107())play105.door=1;
 const gap=(play105.door??1)-door107;
 if(gap){door107+=clamp(gap,-dt*1.52,dt*1.52);dirty=true}
}
function drawDoor107(){
 at(6.51+door107*1.4,-7.68);
 box(0,.264,0,1.37,2.3,.065,0x8d503c);
 for(const k of [-1,1]){
  for(let x of [-.313,.313]){
   box(x,.44,k*.035,.526,.681,.025,0x69362c);
   box(x,1.25,k*.035,.526,1.13,.025,0xb27356)
  }
  box(-.56,1.08,k*.078,.05,.22,.084,0xe5b269)
 }
 at(6.55,-8.79);
 box(0,2.89,0,.52,.066,.26,0x524c42);
 box(0,2.828,0,.41,.064,.2,play105.lamp?0xffefbc:0x918f7a);
 if(play105.lamp){
  for(const z of [.63,3.67,7.99])box(0,2.95,z,.64,.04,.23,0xffed99)
 }
 at()
}
function homeApp107(s,v,button,line,again,goto){
 const local=here104()===0||!vehicle&&!flying&&!orbit&&inside9(pos.x,pos.z)&&abs(pos.x-6)<4&&abs(pos.z+1)<7;
 if(!local){
  line('Pulang ke teras untuk beristirahat, mengatur lampu atau menyimpan kendaraan.');
  button('Arahkan ke teras',()=>goto({x:2.18,z:-11.39}));return
 }
 function change(fn){return ()=>{fn();save105();dirty=true;again()}}
 if(!vehicle){
  button((gateGoal104?'Tutup':'Buka')+' pagar',change(()=>{
   if(gateGoal104&&abs(pos.z+8.01)<.5&&abs(pos.x-6.51)<1)return notice('Mundur dari pagar dulu');
   gateGoal104=1-gateGoal104;cue7(490,220,.5,.04,0,0,'noise')
  }));
  button((s.door===0?'Buka':'Tutup')+' pintu kayu',change(()=>{
   if(threshold107())return notice('Mundur dari pintu dulu');
   s.door=s.door===0?1:0;cue7(270,135,.3,.035,0,0,'noise')
  }));
  button((s.lamp?'Matikan':'Nyalakan')+' lampu rumah',change(()=>s.lamp=!s.lamp));
  button('Duduk di teras',()=>{hide();beginWatch103(null,seats103[0])});
  button('Ganti pakaian',()=>phone105(7));
  button('Tidur hingga 06.00',()=>{
   if(s.job?.id===8&&s.job.step)return notice('Selesaikan tugas berbatas waktu dulu');
   if(hour107()>=6)day105((s.day+1)%7);
   scene107(6);hide();save105();notice('Selamat pagi · '+days105[s.day])
  })
 }
 if(v)button('Parkir & favoritkan · '+models[v.type][0],()=>{
  if(vehicle){if(abs(speed)>.4)return notice('Berhenti dulu');park();if(vehicle)return}
  s.favorite=[v.type,v.paint8||0,v.tint104||0];hide();save105();notice('Favorit tersedia di Garasi')
 });
 else line('Dekati kendaraan untuk menyimpannya sebagai favorit.')
}
function selfie107(){
 hide();setPhoto9(true);
 const a=sin(pos.yaw),b=-cos(pos.yaw),h=here5()+1.51;
 let d=.34;
 while(d<1.91){
  const x=pos.x+a*d,z=pos.z+b*d;
  if(hit9(x,z,.14,h)||occupied(x,z,.14))break;d+=.08
 }
 if(d<.97){setPhoto9(false);return notice('Hadap ke ruang yang lebih terbuka')}
 photoEye104={x:pos.x+a*(d-.1),z:pos.z+b*(d-.1),yaw:pos.yaw+PI,pitch:-.16,y:h+.13,zoom:1.04};
 pose104='wave';$('#pose104').value=pose104;dirty=true
}
// Local audio remains in memory. Times refer to the fictional day in the game.
let azan107=null,call107=null,callKey107='',flash107=0,nextStorm107=0;
function stopCall107(){
 if(call107){call107.source.stop();call107=null}
}
function audioPicker107(again){
 if(azan107){stopCall107();azan107=null;again();return}
 if(!singing)return notice('Aktifkan suara game dulu');
 const input=document.createElement('input');input.type='file';input.accept='audio/*';
 input.onchange=async()=>{
  const f=input.files[0];if(!f)return;
  if(f.size>8000000)return notice('Maksimum 8 MB');
  try{
   const buffer=await audio.decodeAudioData(await f.arrayBuffer());
   if(buffer.duration>360)return notice('Maksimum enam menit');
   azan107=buffer;callKey107='';
   if(!$('#mobile105').hidden)again()
  }catch{notice('Audio tidak terbaca')}
 };
 input.click()
}
function mosqueAudio107(p){
 if(!azan107)return;
 const d=Math.hypot(p.x+642,p.z-318),hour=hour107();
 const slot=[5,12,15.5,18,19.25].find(h=>hour>=h&&hour<h+.24);
 if(d>78||document.hidden){stopCall107();return}
 const key=play105.day+'/'+slot;
 if(!call107&&slot!==undefined&&key!==callKey107){
  const source=audio.createBufferSource(),gain=audio.createGain();
  source.buffer=azan107;gain.gain.value=0;
  source.connect(gain).connect(mix7);
  source.onended=()=>{if(call107?.source===source)call107=null};
  call107={source,gain};callKey107=key;source.start()
 }
 call107?.gain.gain.setTargetAtTime(.48*(1-d/78)**2,audio.currentTime,.21)
}
function storm107(dt){
 flash107*=Math.exp(-dt*6.5);
 if(rain104<.58){nextStorm107=townTime+8;return}
 if(townTime>=nextStorm107){
  nextStorm107=townTime+23+17*Math.random();
  if(!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)flash107=.21;
  const delay=1.8+Math.random()*2.6,pan=Math.random()-.5;
  cue7(116,39,1.8,.065,pan,delay,'noise');
  cue7(83,34,1.34,.064,pan,delay+.13)
 }
}
function period107(){
 const h=hour107();
 return h<5||h>=22?7:h<7?0:h<9?1:h<12?2:h<14?3:h<17?4:h<19?5:6
}
// Give the player a higher take-off when facing a low, thin barrier.
// Normal jumps and double-tap flight keep their original timing.
function vault107(){
 if(flying||vehicle||!free81(pos.x,pos.z,.16))return false;
 const a=sin(pos.yaw),b=-cos(pos.yaw),y=here5();
 for(const t of [.41,.73,1.05]){
  const x=pos.x+t*a,z=pos.z+t*b;
  if(hit9(x,z,.18,y)&&!hit9(x,z,.18,y+1.48)&&free81(pos.x+(t+.68)*a,pos.z+(t+.68)*b,.19))return true
 }
 return false
}
