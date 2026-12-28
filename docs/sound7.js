'use strict';
// Small, reusable procedural sounds. All audio is unlocked by the sound button.
let rainfall10=null,road8=null,lastTick8=-1,brakingSound8=false;
let mix7=null,noise7=null,hum7=null,waterAudio7=null,nextAudio7=0,nextStep7=0,nextSong7=0,volume7=.65;
function buildMixer7(){
 if(mix7)return;
 mix7=audio.createGain();mix7.gain.value=volume7;mix7.connect(audio.destination);
 noise7=audio.createBuffer(1,audio.sampleRate*2,audio.sampleRate);
 const a=noise7.getChannelData(0);
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 function loop(hz,source){
  let o=source?audio.createOscillator():audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain(),p=audio.createStereoPanner?.();
  if(source){o.type='triangle';o.frequency.value=hz}else{o.buffer=noise7;o.loop=true}
  f.type='lowpass';f.frequency.value=source?385:hz;g.gain.value=0;
  o.connect(f).connect(g);if(p)g.connect(p).connect(mix7);else g.connect(mix7);
  o.start();return {o,g:g.gain,p:p?.pan,filter:f.frequency}
 }
 hum7=loop(87,true);waterAudio7=loop(860,false);road8=loop(1150,false);rainfall10=loop(4600,false)
}
function cue7(hz,to,duration,level,pan=0,delay=0,timbre='sine'){
 if(!singing||!mix7)return;
 const t=audio.currentTime+delay,n=timbre==='noise',o=n?audio.createBufferSource():audio.createOscillator(),g=audio.createGain(),p=audio.createStereoPanner?.();
 if(n){
  const f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=hz;
  o.buffer=noise7;o.connect(f).connect(g)
 }else{
  o.type=timbre;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(to,t+duration);o.connect(g)
 }
 g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(level,t+Math.min(.021,duration*.23));
 g.gain.exponentialRampToValueAtTime(.00001,t+duration);
 if(p){p.pan.value=clamp(pan,-1,1);g.connect(p).connect(mix7)}else g.connect(mix7);
 o.start(t);o.stop(t+duration+.03)
}
function horn7(){
 if(!vehicle)return;
 hornUntil9=townTime+1.65;reactHorn104();
 if(!singing){notice('Aktifkan suara untuk mendengar klakson');return}
 for(let hz of [[462,582],[425,534],[330,393],[312,367],[391,494],[244,312],[511,622],[462,551],[328,415]][vehicle.type])cue7(hz,hz*.986,.48,.089,0,0,'triangle')
}
function hush7(){
 if(!mix7)return;
 for(let node of [hum7,waterAudio7,road8,rainfall10])node.g.setTargetAtTime(0,audio.currentTime,.08)
}
let bell106='';
function environmentAudio7(){
 if(!singing||onHome||!audio||townTime<nextAudio7)return;
 nextAudio7=townTime+.105;buildMixer7();mosqueAudio107(focus103?.eye||pos);
 if(vehicle&&braking&&abs(speed)>4&&!brakingSound8)cue7(1140,360,.31,.043,0,0,'noise');
 brakingSound8=!!vehicle&&braking;
 if(vehicle&&signal8&&Math.floor(townTime*2.6)!==lastTick8){
  lastTick8=Math.floor(townTime*2.6);cue7(lastTick8%2?1440:880,417,.043,.045)
 }
 const listener=focus103?.eye||pos,t=audio.currentTime,heading=orbit?az:listener.yaw;foley103();
 let closest=38,passer=null,side=0;
 if(cars7)for(const v of traffic7){
  if(!v.active)continue;const dx=v.x-listener.x,dz=v.z-listener.z,d=Math.hypot(dx,dz);
  if(d<closest){closest=d;passer=v;side=(cos(heading)*dx+sin(heading)*dz)/Math.max(1,d)}
 }
 const riding16=reborn1012&&crew15?.riding?.last;
 if(reborn1012){
  function near(v,type,velocity){
   if(type<0)return;
   const dx=v.x-listener.x,dz=v.z-listener.z,d=Math.hypot(dx,dz);
   if(d>=closest)return;
   closest=d;passer={x:v.x,z:v.z,yaw:v.yaw,type,v:Math.abs(velocity)};side=(cos(heading)*dx+sin(heading)*dz)/Math.max(1,d)
  }
  if(cars7&&sourceLife108)for(const a of sourceLife108.actors)if(a.kind!=='foot')near(a,a.type,a.v||0);
  for(const p of crew15?.peers()||[])near(p,p.vehicle,p.speed)
 }
 const cabin=vehicle&&!isBike9(vehicle.type)&&!tps&&!orbit;
 const surface8=groundType104(pos.x,pos.z),blocked=passer?acoustics104(listener,passer):1;
 hum7.filter.setTargetAtTime(135+(cabin?140:315)*blocked,t,.092);
 road8.filter.setTargetAtTime([1430,610,1080,390][surface8]+790*wet104,t,.12);
 const drift8=(vehicle||riding16)&&!orbit?Math.min(1,abs(riding16?riding16.speed:speed)/13):0;
 road8.g.setTargetAtTime((cabin?.54:1)*drift8*([.031,.069,.047,.078][surface8]+wet104*.032),t,.19);
 road8.o.playbackRate.setTargetAtTime([.81,.34,.51,.21][surface8]+drift8*.39,t,.13);
 const factor=orbit?.14:flying?.32:1;
 hum7.g.setTargetAtTime(blocked*factor*.074*prefs103.engines/70*(1-closest/38)**2,t,.104);
 hum7.p?.setTargetAtTime(side,t,.08);
 if(passer){
  const radial=((listener.x-passer.x)*sin(passer.yaw)-(listener.z-passer.z)*cos(passer.yaw))*passer.v/Math.max(1,closest);
  hum7.o.frequency.setTargetAtTime((reborn1012?[77,95,48,52,59,37,89,74,54][passer.type]||59:isBike9(passer.type)?82:44)+4.6*passer.v+radial*1.36,t,.095)
 }
 const lake=Math.min(distanceTo5(water5,listener.x,listener.z),distanceTo5(pond10,listener.x,listener.z));
 const rain=rain104*.128,under=cabin||floor81(listener.x,listener.z)>(listener.y??here5()+1.84);
 if(reborn1012)soundscape16(listener,heading,under);
 rainfall10.filter.setTargetAtTime(under?1120:4600,t,.23);
 if(under&&rain>.02&&Math.random()<rain*1.4)cue7(1800,510,.078,rain*.13,Math.random()-.5,0,'noise');
 rainfall10.g.setTargetAtTime(rain*(rain&&under?.28:1),t,.46);
 waterAudio7.g.setTargetAtTime(.066*factor*clamp(1-lake/32,0,1),t,.15);
 if(!vehicle&&!flying&&!orbit&&gait>.28&&townTime>=nextStep7){
  nextStep7=townTime+(held.ShiftLeft||boost9?.207:.328);
  const dirt=surface8===1||surface8===3;
  if(wet104>.2)cue7(3970,510,.133,.042*wet104,0,.04,'noise');
  cue7(dirt?2250:935,0,.133,.075,0,0,'noise');cue7(dirt?145:225,61,.127,.049)
 }
 if(townTime<nextSong7)return;
 if(!orbit&&!flying)ambience104(listener);
 nextSong7=townTime+2.4+Math.random()*3.7;
 const corner=1-2*Math.random(),night=light6().night>.54;
 const distance=Math.hypot(listener.x+4.3,listener.z-11);
 if(!night&&distance<23&&wind105>.12){
  const pan=((-4.3-listener.x)*cos(heading)+(11-listener.z)*sin(heading))/Math.max(1,distance);
  cue7(1810,710,1.75,.025*wind105*(1-distance/23)*(under?.28:1),pan,0,'noise')
 }
 if(!night&&!orbit){
  for(const [x,z,type] of [[7,3,0],[6,24,0],[-618,319,1],[244,-279,2],[426,-194,2],[-41,-288,0],[26,-448,3],[-179,-196,3],[-309,-151,3]]){
   const a=x-listener.x,b=z-listener.z,dist=Math.hypot(a,b);
   if(dist>28)continue;
   const pan=(a*cos(heading)+b*sin(heading))/Math.max(dist,1),v=.055*factor*(1-dist/28)**2;
   if(type===0)for(let j=0;j<3;j++){cue7(1340,511,.14,v,pan,j*.23,'noise');cue7(665,612,.18,v*.5,pan,j*.23)}
   if(type===1&&time6<3&&bell106!==clockLabel104()){bell106=clockLabel104();for(let j=0;j<3;j++)cue7([660,880,990][j],659,.46,v*.48,pan,j*.42)}
   if(type===2)for(let j=0;j<2;j++)cue7(1420+j*241,1120,.15,v*.68,pan,j*.126);
   if(type===3)cue7(1370,630,1.82,v*.29,pan,0,'noise')
  }
 }
 if(night){
  for(let j=0;j<8;j++)cue7(4090,4270,.088,.016,corner,j*.125);
 }else{
  const hz=1920+Math.random()*800;
  for(let j=0;j<3;j++)cue7(hz+j*46,hz+702,.196,.026,corner,j*.242);
  if(time6<2&&Math.random()<.52)
   for(let i=0;i<4;i++)cue7([555,647,702,836][i],i===3?570:803,i===3?1.14:.251,.019,-corner,.96+i*.197,'triangle')
 }
 if(peopleOn&&Math.hypot(listener.x+2,listener.z-31)<17){
  cue7(1442,1423,.57,.04,-corner,.78);cue7(1281,1270,.58,.04,-corner,.94)
 }
 if(peopleOn&&Math.hypot(listener.x-63,listener.z+24)<20&&time6<5)cue7(163,68,.227,.077,corner,.31)
 if(peopleOn&&[[-3,112],[-238,270],[-296,-156]].some(([x,z])=>Math.hypot(listener.x-x,listener.z-z)<18)){
  for(let j=0;j<4;j++)cue7(940+827*(j%2),912+767*(j%2),.22,.026,.31,j*.19,'triangle')
 }
}
function settings7(){
 const cars=$('#cars7'),vol=$('#ambience7');
 try{
  cars7=localStorage.getItem('lalu-lintas7')!=='0';
  const saved=localStorage.getItem('suasana7');
  if(saved!==null)volume7=clamp(Number(saved)||0,0,1)
 }catch{}
 cars.checked=cars7;vol.value=volume7*100;
 cars.onchange=()=>{cars7=cars.checked;dirty=true;try{localStorage.setItem('lalu-lintas7',cars7?'1':'0')}catch{}};
 vol.oninput=()=>{volume7=vol.value/100;if(mix7)mix7.gain.setTargetAtTime(volume7,audio.currentTime,.05);try{localStorage.setItem('suasana7',volume7)}catch{}};
 $('#greet7').onclick=greet7;$('#horn7').onclick=horn7
}
