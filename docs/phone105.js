'use strict';
const apps105=['Peta','Kamera','Galeri','Garasi','Pesan','Pekerjaan','Dompet','Karakter','Cuaca','Pengaturan','Simpanan','Panduan','Rumah','Kontak','Swafoto','Kunci'];
const appIcons105=['pin','camera105','gallery105','ride','chat105','case105','wallet105','walk','sun105','settings105','save105','help','house107','contacts107','self107','lock107'];
function setup105(){
 try{const fps=Number(localStorage.getItem('jp106-fps'));if([30,45,60].includes(fps))cap105=fps}catch{}
 Object.assign(icons,{
  house107:'<path d="m2 11 10-8 10 8M5 9v12h5v-7h4v7h5V9"/>',
  contacts107:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0Z"/>',
  self107:'<circle cx="12" cy="12" r="9"/><path d="M8 9h2m4 0h2M8 14q4 5 8 0"/>',
  lock107:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  phone105:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/>',
  camera105:'<path d="M3 7h5l2-3h4l2 3h5v13H3Z"/><circle cx="12" cy="13" r="4"/>',
  gallery105:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8" cy="9" r="1"/><path d="m4 17 5-4 2 2 5-6 5 6"/>',
  chat105:'<path d="M3 4h18v13H9l-6 4Z M7 9h10M7 13h6"/>',
  case105:'<rect x="2" y="7" width="20" height="13" rx="3"/><path d="M9 7V4h6v3M3 12h18M12 12v2"/>',
  wallet105:'<path d="M20 7H4V5l13-2v4M4 7v13h16V7M20 11h-6v5h6"/>',
  sun105:'<circle cx="12" cy="12" r="5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
  settings105:'<path d="M3 6h4m5 0h9M3 17h10m5 0h3"/><circle cx="9.5" cy="6" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>',
  save105:'<path d="M4 3h13l4 4v14H4ZM8 4v6h8V4M8 20v-6h9v6"/>'
 });
 const p=$('#phone105');p.innerHTML=icon('phone105');p.onclick=()=>phone105();
 $('#task105').onclick=()=>finish105();
 $('#gps105').onclick=()=>{hide();notice(mark9?guidance105():'Ketuk peta untuk memasang pin')};
 $('#favorite105').onclick=()=>{
  if(!mark9)return;
  const a=play105.pins;if(!a.some(p=>p.x===mark9.x&&p.z===mark9.z))a.unshift({...mark9});
  a.splice(8);$('#reading9').textContent='Tersimpan di Ponsel › Peta'
 };
 try{slot105=[1,2,3].includes(+localStorage.getItem(saveKey108('jp105-slot')))?+localStorage.getItem(saveKey108('jp105-slot')):1}catch{}
 autoLoad105=read105(slot105);
 if(!autoLoad105&&prefs103.weekend)day105(5);
 $('#pref103weekend').addEventListener('input',e=>day105(+e.target.value?5:0));
 addEventListener('keydown',e=>{
  if(e.code==='KeyP'&&!e.repeat&&!onHome&&!photo9&&survey9===null&&!focus103&&!bench105&&$('#veil').hidden)phone105()
 });
 view.addEventListener('webglcontextlost',e=>{e.preventDefault();save105();resetInput();speed=0;pilot=false;lost105=true;notice('Grafis terhenti. Menunggu pemulihan…')});
 view.addEventListener('webglcontextrestored',()=>{lost105=false;dirty=true;lastTime=performance.now();notice('Grafis pulih')})
}
function phone105(app=-1){
 const pane=$('#mobile105'),body=$('#apps105'),s=play105,j=s.job,v=vehicle||closestVehicle();
 if(pane.hidden)menu('#mobile105');
 $('#title105').textContent=apps105[app]||'Padurenan';
 body.replaceChildren();body.className=app===-1?'launch105':'';pane.scrollTop=0;
 const el=(tag,text,parent=body)=>{const b=document.createElement(tag);b.textContent=text;parent.append(b);return b};
 function button(label,fn,parent){
  const b=el('button',label,parent);b.onclick=fn;return b
 }
 const open=id=>()=>{hide();$(id).click()},line=t=>el('p',t),again=()=>phone105(app);
 function range(title,value,max,cb){
  const label=el('label',title);label.className='setting';
  const a=el('input','',label);a.type='range';a.min=0;a.max=max;a.step=.1;a.value=value;a.oninput=()=>{cb(+a.value);dirty=true}
 }
 function goto(p){setPin105(p);hide();notice(guidance105())}
 const jobText=j?jobs105[j.id][0]+' · '+step105()[1]+(j.id===8&&j.step?' · '+Math.ceil(j.left)+' dtk':''):'Pilih kegiatan di Pekerjaan';
 if(app===14&&(orbit||flying||auto||vehicle)){phone105(-1);notice('Turun dan berdiri dulu untuk swafoto');return}
 if(app===15){
  body.className='lock107';el('b',clockLabel104());
  el('span',days105[s.day]+' · '+['Cerah','Berawan','Mendung','Gerimis','Hujan','Sehabis hujan'][weather9]);
  if(j)button(jobText,()=>phone105(4));
  button('Buka ponsel',()=>phone105());return
 }
 if(app<0){
  const header=el('div','');header.className='time105';el('b',clockLabel104(),header);el('span',days105[s.day]+' · '+(s.free?'Mode bebas':money105(s.cash)),header);
  button(jobText,()=>phone105(5)).className='job105';
  apps105.forEach((name,i)=>{
   const b=button(name+(i===4&&s.read===false?" •":""),()=>phone105(i));b.insertAdjacentHTML('afterbegin',icon(appIcons105[i]))
  });return
 }
 button('‹  Ponsel',()=>phone105()).className='back105';
 switch(app){
 case 0:
  if(reborn1012)for(const [label,x,z] of doors15)button(label,()=>goto({x,z}));
  button('Buka peta & pasang pin',open('#openMap9'));
  if(mark9){line(guidance105());button('Hapus tujuan',()=>{setPin105(null);again()})}
  button('Suara GPS · '+(voice105?'aktif':'mati'),()=>{
   if(!window.speechSynthesis)return notice('Suara GPS tidak tersedia');
   voice105=!voice105;lastCue105='';if(!voice105)speechSynthesis.cancel();again()
  });
  for(const [i,p] of s.pins.entries())button('★ '+(i+1)+' · '+Math.round(p.x)+', '+Math.round(p.z),()=>goto(p));
  for(const i of [0,8,18,19,5,4,33,28,25,22]){
   const [name,,x,z]=places[i];button(name,()=>goto({x,z,deck:i===25}))
  }break;
 case 1:hide();setPhoto9(true);break;
 case 2:
  line('Delapan pratinjau terbaru di perangkat ini. Foto penuh tersimpan di folder unduhan.');
  for(const url of album105()){let img=el('img','');img.src=url;img.alt='Foto perjalanan'}break;
 case 3:
  button('Panggil kendaraan',open('#garage'));
  if(s.favorite)button('Panggil favorit · '+models[s.favorite[0]][0],()=>{
   if(abs(speed)>.4||flying||orbit||auto)return notice('Berhenti di darat dulu');
   const [id,paint,tint]=s.favorite;
   if(spawn(id)){vehicle.paint8=paint;vehicle.tint104=tint||undefined;hide()}
  });
  if(!v){line('Dekati atau naiki kendaraan untuk servis.');break}
  line(models[v.type][0]+' · '+(v.km105||0).toFixed(2)+' km · Bensin '+Math.ceil(v.fuel105??100)+'%');
  if(vehicle)button(startOff105?'Nyalakan mesin':'Matikan mesin',()=>{
   if(startOff105&&!s.free&&v.fuel105===0)return notice('Isi bensin dahulu');
   startOff105=!startOff105;head101=!startOff105;if(!startOff105)starter8(v.type);again()
  });
  for(const [name,cost,fn] of [['Isi penuh',12,()=>{v.fuel105=100;startOff105=false;head101=true}],['Cuci',4,()=>v.mud105=0],['Ganti warna',9,()=>{
   const color=((v.type?colors8.indexOf(v.tint104):v.paint8||0)+1)%5;
   if(v.type)v.tint104=colors8[color];else v.paint8=color
  }]])button(name+(s.free?'':' · '+money105(cost)),()=>{if(pay105(cost)){fn();dirty=true;again();notice(name+' selesai')}});
  break;
 case 4:
  s.read=true;
  if(!j&&s.done.length)line('Kabar warga · Terima kasih sudah menyelesaikan '+jobs105[s.done.at(-1)][0]+'.');
  button('Kontak warga',()=>phone105(13));
  line(j?'Pesan masuk · '+jobText+' di '+places[step105()[0]][0]:'Bu Rini · Kalau sempat, bantu ambil titipan di kios lapangan, ya.');
  button(j?'Lacak tujuan':'Lihat pekerjaan',()=>{if(!j)return phone105(5);track105();hide()});
  line('Warga yang disapa · '+(villagers7.filter(v=>v.met104).map(v=>v.name).join(', ')||'Belum ada'));break;
 case 5:
  if(reborn1012)button('Uji waktu ke pin',()=>world15.start('Uji waktu',mark9));
  if(j){
   line(jobText+' · '+places[step105()[0]][0]);line('Berhenti di dekat pin, lalu ketuk tombol tugas.');
   button('Lacak ulang',()=>{track105();hide()});button('Batalkan pekerjaan',()=>{cancel105();again()})
  }else jobs105.forEach(([name,cost],i)=>button((s.done.includes(i)?'✓ ':'')+name+' · '+money105(cost),()=>start105(i)));
  break;
 case 6:
  line('Saldo simulasi '+money105(s.cash)+' · '+s.done.length+ '/' +jobs105.length+' kegiatan');
  line('Mode bebas menggratiskan servis dan makanan serta menghentikan konsumsi bensin.');
  button('Mode bebas · '+(s.free?'aktif':'mati'),()=>{s.free=!s.free;if(s.free&&vehicle?.fuel105===0){startOff105=false;head101=true}again()});
  button('Beli es teh di kios · '+(s.free?'gratis':money105(3)),()=>{if(here104()!==1)return goto({x:36,z:-24.5});hide();actions104()});break;
 case 7:
  button('Ganti jaket',()=>{const a=$('#jacket10');a.value=String((jacket10+1)%4);a.oninput();hide();notice('Jaket diganti')});
  line('Selesaikan kegiatan untuk membuka warna helm.');
  ['Kuning','Gading','Biru','Merah'].forEach((n,i)=>{const b=button((s.helmet===i?'✓ ':'')+n+(s.done.length<i?' · '+i+' kegiatan':''),()=>{s.helmet=i;again()});b.disabled=i>s.done.length});break;
 case 8:
  for(const [name,h,w] of scenes107)button(name,()=>{scene107(h,w);hide();notice(name)});
  button('Jam & cuaca',open('#clock6'));button('Hari · '+days105[s.day],()=>{day105((s.day+1)%7);again()});
  range('Angin',wind105,2,n=>wind105=n);range('Intensitas hujan',rainScale105,1.3,n=>rainScale105=n);
  line('Pilih gerimis, hujan, atau cuaca otomatis untuk melihat perubahan intensitas.');break;
 case 9:
  button('Grafis & kontrol',open('#clock6'));button('Lalu lintas & warga',open('#life103'));
  button('Batas gambar · '+(economy107()?'30 fps':cap105?cap105+' fps':'Otomatis'),()=>{
   if(economy107())return notice('Mode ringan dibatasi 30 fps');
   cap105=({0:30,30:45,45:60,60:0})[cap105];due105=0;
   try{localStorage.setItem('jp106-fps',String(cap105))}catch{}
   again()
  });
  button('Azan lokal · '+(azan107?'Matikan':'Pilih audio'),()=>audioPicker107(again));
  line('Opsional selama sesi ini. Diputar di dekat masjid pada jam simulasi.');
  if(fusionActive108()){button('Uji HP 60 dtk · jalan bebas',()=>beginBench105());line(result105||'Berkendara terus selama 60 detik pada preset yang sama. Hasil mengukur gambar yang benar-benar dirender pada perangkat ini; jangan ubah preset, minimalkan aplikasi atau teleport selama uji.');}else{button('Uji 60 dtk · gang rumah hijau',()=>beginBench105('gang'));button('Uji 60 dtk · Siliwangi–Vida',()=>beginBench105('vida'));button('Uji 60 dtk · jalan sekolah timur',()=>beginBench105('timur'));line(result105||'Kamera menyusuri gang yang sama selama satu menit. Posisi pemain tetap.');}
  break;
 case 10:
  line('Slot '+slot105+' · Otomatis tiap 25 detik. Foto disimpan terpisah.');
  button('Simpan sekarang',()=>notice(save105()?'Tersimpan':'Gagal menyimpan'));
  for(const n of [1,2,3]){
   const o=read105(n);
   button((n===slot105?'● ':'')+'Slot '+n+' · '+(o?new Date(o.date).toLocaleString('id-ID'):'Salin ke sini'),()=>{
    if(n!==slot105&&!save105())return notice('Gagal menyimpan slot asal');
    slot105=n;if(o)restore105(o);const written=save105();hide();notice(written?'Slot '+n+' aktif':'Penyimpanan penuh')
   })
  }
  button('Ekspor JSON',()=>{
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(capture105())],{type:'application/json'}));a.download='padurenan-'+slot105+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  });
  button('Impor JSON',()=>{
   const a=document.createElement('input');a.type='file';a.accept='.json';
   a.onchange=async()=>{try{
    const f=a.files[0];if(!f||f.size>65536)throw Error();
    const o=JSON.parse(await f.text());if(!valid105(o))throw Error();
    if(confirm('Timpa slot '+slot105+' dengan simpanan ini?')){restore105(o);save105()}
   }catch{notice('Berkas simpanan tidak valid')}};a.click()
  });
  button('Reset slot aktif',()=>{
   if(!confirm('Hapus kemajuan slot '+slot105+' dan mulai dari rumah hijau?'))return;
   const o=capture105();o.state={day:0,cash:50,done:[],job:null,free:true,pins:[],helmet:0};
   Object.assign(o,{point:{x:-.88,z:-16.58,y:level(-16.58,-.88),yaw:2.478,pitch:-.074,air:false},active:-1,off:false,beam:true,pin:null,gate:1,tea:0,met:[],outfit:0,time:[3,0,0,0,0,0],rain:1,wind:1,cars:parked9.map(v=>[v.x,v.z,v.yaw,v.type,0,0,0,0,100,0])});
   restore105(o);save105()
  });break;
 case 11:open('#help')();break;
 case 12:homeApp107(s,v,button,line,again,goto);break;
 case 13:
  line('Warga Padurenan · Pilih nama untuk memasang pin ke lokasi terakhir.');
  for(const c of villagers7.filter(c=>c.met104)){
   if(Number.isFinite(c.px)&&Number.isFinite(c.pz))button(c.name+' · '+c.role,()=>goto({x:c.px,z:c.pz}))
  }
  if(!villagers7.some(c=>c.met104))line('Sapa warga saat berkeliling untuk menambah kontak.');
  for(const [id,name] of [[0,'Bu Rini'],[1,'Mas Bayu'],[13,'Pak Asep']])button(name+' · '+jobs105[id][0],()=>{if(j)return phone105(4);start105(id)});
  break;
 case 14:selfie107();break
 }
}
