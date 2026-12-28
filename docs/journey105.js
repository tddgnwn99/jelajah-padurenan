'use strict';
const days105=['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu','Minggu'];
const jobs105=[
 ['Titipan Ibu',12,[33,'Ambil belanjaan'],[27,'Serahkan ke rumah']],
 ['Antar Paket',18,[31,'Ambil paket'],[13,'Serahkan ke penjual es']],
 ['Berangkat Sekolah',25,[27,'Ambil tas'],[8,'Masuk gerbang']],
 ['Cari Sarapan',10,[35,'Beli nasi uduk'],[32,'Sarapan di saung']],
 ['Bantu Bengkel',14,[1,'Ambil perkakas'],[0,'Kembalikan perkakas']],
 ['Ojek Kampung',28,[32,'Jemput penumpang','ride'],[18,'Turunkan di Vida','ride']],
 ['Sore di Vida',22,[19,'Jepret foto danau','photo']],
 ['Bola Hilang',11,[4,'Cari bola di lapangan'],[33,'Kembalikan bola']],
 ['Pulang Sebelum Hujan',21,[5,'Mulai perjalanan'],[27,'Pulang dalam 90 detik']],
 ['Keliling Padurenan',40,[2,'Singgah di simpang'],[28,'Kunjungi masjid'],[19,'Kunjungi danau'],[0,'Tiba di rumah']],
 ['Antar makanan',17,[35,'Ambil pesanan'],[31,'Antarkan ke gudang']],
 ['Jemput anak sekolah',26,[8,'Jemput di sekolah','ride'],[27,'Turun di teras','ride']],
 ['Belanja warung',15,[27,'Ambil daftar'],[33,'Beli kebutuhan'],[27,'Serahkan belanja']],
 ['Jualan keliling',32,[35,'Ambil dagangan'],[32,'Layani pembeli'],[4,'Jual di lapangan'],[20,'Antar ke teras kafe']]
];
let play105={day:0,cash:50,done:[],job:null,free:true,pins:[],helmet:0},startOff105=false,wind105=1,rainScale105=1;
let lastSave105=0,slot105=1,nextPrompt105=0,ready105=false,previousDay105=0,autoLoad105=null;
const money105=n=>'Rp'+(n*1000).toLocaleString('id-ID');
function day105(n){
 play105.day=n;prefs103.weekend=+(n>4);$('#pref103weekend').value=String(prefs103.weekend)
}
function step105(){
 const j=play105.job;return j&&jobs105[j.id][j.step+2]
}
function track105(){
 const step=step105();if(!step)return;
 const [,,x,z]=places[step[0]];setPin105({x,z,deck:step[0]===25})
}
function available105(){
 const step=step105();if(!step||orbit||auto||flying||focus103||survey9!==null||abs(speed)>.5)return false;
 const [,,x,z]=places[step[0]];
 return Math.hypot(x-pos.x,z-pos.z)<(vehicle?11:7)&&abs(here5()-level(z,x))<2.5
}
function start105(id){
 if(fusionActive108()){notice('Pekerjaan V10.7 belum dipadukan · mode sumber bebas');return false;}
 play105.job={id,step:0,left:90};play105.read=false;track105();hide();notice(step105()[1]+' · '+places[step105()[0]][0])
}
function finish105(photo=false){
 if(!available105())return notice('Dekati tujuan lalu berhenti');
 const j=play105.job,step=step105(),job=jobs105[j.id];
 if(step[2]==='photo'&&!photo)return setPhoto9(true);
 if(step[2]==='ride'){
  if(!vehicle||!isBike9(vehicle.type))return notice('Naik motor untuk mengantar penumpang');
  passenger101=j.step===0
 }
 if(!vehicle)gesturePlayer104('wave',1.35);
 cue7(555,880,.2,.04);j.step++;play105.read=false;
 if(step105()){track105();notice(step105()[1]+' · '+places[step105()[0]][0])}
 else{
  play105.cash+=job[1];if(!play105.done.includes(j.id))play105.done.push(j.id);
  play105.job=null;setPin105(null);notice(job[0]+' selesai · +'+money105(job[1]))
 }
 save105()
}
function cancel105(){
 if(riding107())passenger101=false;
 play105.job=null;setPin105(null)
}
function pay105(n){
 if(play105.free)return true;
 if(play105.cash<n){notice('Saldo kurang · Mode bebas tersedia di Dompet');return false}
 play105.cash-=n;return true
}
function trip105(v,d){
 v.km105=(v.km105||0)+d*.001;
 v.mud105=clamp((v.mud105||0)+d*(.00008+.0006*wet104),0,1);
 if(play105.free)return;
 v.fuel105=Math.max(0,(v.fuel105??100)-d*(isBike9(v.type)?.009:.013));
 if(!v.fuel105&&!startOff105){startOff105=true;head101=false;pilot=false;notice('Bensin habis · Isi lewat Ponsel › Garasi')}
}
function tick105(dt){
 tickHome107(dt);
 if(cycle10&&previousDay105===6&&time6===0)day105((play105.day+1)%7);
 previousDay105=time6;
 const j=play105.job;
 if(j?.id===8&&j.step===1&&$('#veil').hidden&&!auto&&(j.left-=dt)<=0){cancel105();notice('Waktu habis · Coba lagi lewat Ponsel')}
 if(townTime-lastSave105>25){save105();lastSave105=townTime}
 if(townTime<nextPrompt105)return;
 nextPrompt105=townTime+.18;
 const b=$('#task105');b.hidden=!available105();
 if(!b.hidden)b.textContent=step105()[1];
 if(vehicle&&startOff105&&speed===0)$('#distance').textContent='Mesin mati'
}
function capture105(){
 const {x,z,yaw,pitch,deck}=pos;
 return {version:105,date:Date.now(),state:play105,point:{x,z,yaw,pitch,deck:!!deck,y:here5(),air:flying},
  cars:fleet.map(v=>[v.x,v.z,v.yaw,v.type,+!!v.deck,v.paint8||0,v.tint104??0,v.km105||0,v.fuel105??100,v.mud105||0]),
  active:fleet.indexOf(vehicle),off:!!vehicle&&startOff105,beam:head101,time:[time6,phase10,weather9,+forecastAuto104,cycle10,forecastClock104],gate:gateGoal104,
  outfit:jacket10,tea:drink104,met:villagers7.map(v=>!!v.met104),pin:mark9,wind:wind105,rain:rainScale105}
}
function valid105(o){
 const int=(v,h,l=0)=>Number.isInteger(v)&&v>=l&&v<=h,ok=(n,l,h)=>Number.isFinite(n)&&n>=l&&n<=h;
 const point=p=>p&&saveBounds108(p.x,p.z,0)&&(p.deck==null||typeof p.deck==='boolean');
 if(!o||o.version!==105||!ok(o.date,0,9e12)||!point(o.point)||!ok(o.point.y,-80,10000)||!ok(o.point.yaw,-1e7,1e7)||!ok(o.point.pitch,-1.6,1.6)||o.pin!=null&&!point(o.pin))return false;
 const s=o.state,j=s?.job,t=o.time;
 if(typeof o.off!=='boolean'||typeof o.beam!=='boolean'||typeof o.point.air!=='boolean')return false;
 return !!s&&int(s.day,6)&&int(s.cash,1e8)&&int(s.helmet,3)&&typeof s.free==='boolean'&&Array.isArray(s.done)&&validHome107(s)&&s.done.length<=jobs105.length&&new Set(s.done).size===s.done.length&&s.done.every(v=>int(v,jobs105.length-1))&&
  Array.isArray(s.pins)&&s.pins.length<=8&&s.pins.every(point)&&(!j||int(j.id,jobs105.length-1)&&int(j.step,jobs105[j.id].length-3)&&ok(j.left,0,90))&&
  Array.isArray(t)&&int(t[0],6)&&ok(t[1],0,1)&&int(t[2],5)&&int(t[3],1)&&[0,7,21].includes(t[4])&&ok(t[5],0,360)&&
  int(o.gate,1)&&int(o.outfit,3)&&int(o.tea,1)&&ok(o.wind,0,2)&&ok(o.rain,0,1.3)&&Array.isArray(o.met)&&o.met.every(v=>typeof v==='boolean')&&
  Array.isArray(o.cars)&&int(o.cars.length,parked9.length+1,parked9.length)&&int(o.active,o.cars.length-1,-1)&&
  o.cars.every((a,i)=>Array.isArray(a)&&a.length===10&&a.every(Number.isFinite)&&saveBounds108(a[0],a[1],0)&&abs(a[2])<1e7&&int(a[3],8)&&(!parked9[i]||parked9[i].type===a[3])&&int(a[4],1)&&int(a[5],4)&&int(a[6],16777215)&&ok(a[7],0,1e8)&&ok(a[8],0,100)&&ok(a[9],0,1))
}
function restore105(o){
 if(!valid105(o))return false;
 if(fusionSelected108)checkSupplementRestore108(o);
 if(focus103)endWatch103();
 go(0);play105=o.state;day105(play105.day);
 fleet.splice(0,fleet.length,...o.cars.map(([x,z,yaw,type,deck,paint8,tint104,km105,fuel105,mud105])=>({x,z,yaw,type,deck:!!deck,paint8,tint104:tint104||undefined,km105,fuel105,mud105})));
 spawned=fleet[parked9.length]||null;
 const p=o.point;pos={x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch,deck:!!p.deck};feet81=p.y;flying=!!p.air;
 [time6,phase10,weather9,,cycle10,forecastClock104]=o.time;previousDay105=time6;forecastAuto104=!!o.time[3];
 cloud104=sky9[weather9];wet104=wet9[weather9];rain104=rainRates104[weather9];wind105=o.wind;rainScale105=o.rain;
 door107=play105.door??1;gate104=gateGoal104=o.gate;drink104=o.tea;dress10(o.outfit);
 $('#weather9').value=forecastAuto104?'6':String(weather9);$('#cycle10').value=String(cycle10);$('#jacket10').value=String(jacket10);
 villagers7.forEach((v,i)=>v.met104=!!o.met[i]);lightStep10=-1;blendClock104();refreshClock10?.();
 selected=-1;startOff105=false;
 if(fusionActive108())recoverDistrict1011(o.active);
 if(o.active>=0){board(fleet[o.active]);startOff105=startOff105||o.off;head101=o.beam&&!startOff105;passenger101=riding107()&&isBike9(vehicle.type)}
 setPin105(o.pin);updateUI();dirty=true;return true
}
function read105(id){
 try{const o=JSON.parse(localStorage.getItem(saveKey108('jp105-'+id)));return valid105(o)?o:null}catch{return null}
}
function save105(){
 if(!ready105||photo9||bench105||onHome||!loadedWorld)return false;
 try{
  const o=capture105();if(!valid105(o))return false;
  localStorage.setItem(saveKey108('jp105-'+slot105),JSON.stringify(o));localStorage.setItem(saveKey108('jp105-slot'),slot105);return true
 }catch{return false}
}
function gallery105(source){
 if(step105()?.[2]==='photo'&&available105())finish105(true);
 try{
  const c=document.createElement('canvas');c.width=360;c.height=Math.round(360*source.height/source.width);
  c.getContext('2d').drawImage(source,0,0,c.width,c.height);
  const pics=album105();pics.unshift(c.toDataURL('image/jpeg',.76));localStorage.setItem(saveKey108('jp105-pics'),JSON.stringify(pics.slice(0,8)))
 }catch{notice('Ruang galeri penuh. Foto tetap diunduh.')}
}
function album105(){
 try{return JSON.parse(localStorage.getItem(saveKey108('jp105-pics'))||'[]').filter(s=>typeof s==='string'&&s.startsWith('data:image/jpeg;base64,')).slice(0,8)}catch{return []}
}
