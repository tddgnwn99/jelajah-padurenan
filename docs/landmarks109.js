/* V10.9 landmark catalog: source coordinates only; no invented access or interior. */
(function(root){
 const norm=s=>String(s||'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const allows=k=>/^(school|college|university|kindergarten|hospital|clinic|police|fire_station|place_of_worship|marketplace|parking|bus_station|community_centre|townhall|library|fuel|bank|post_office|pharmacy|restaurant|cafe|sports_centre|park)$/i.test(k);
 function createLandmarks109(fusion){
 if(!fusion?.ready||!fusion.network||!fusion.baseEnvironment)throw Error('OSM source layer not ready');
 const rows=[],ids=new Set();
 for(const t of fusion.baseEnvironment.tiles.values())for(const p of t.pois||[]){
 if(ids.has(p.id)||!allows(p.kind)||!p.name||!Number.isFinite(p.x+p.z))continue;ids.add(p.id);
 const road=fusion.nearestRoad(p.x,p.z,120);if(!road||road.d>120)continue;
 rows.push({id:'osm-node:'+p.id,source:'OSM node',sourceId:p.id,kind:p.kind,name:p.name,x:p.x,z:p.z,roadX:road.x,roadZ:road.z,accessDistance:road.d,roadWay:road.e.way});
 }
 const anchor=(id,name,x,z,way)=>{const road=fusion.nearestRoad(x,z,8);if(!road||road.d>2||way&&road.e.way!==way)return;rows.push({id,source:'OSM road reference',sourceId:road.e.way,kind:'road_reference',name,x:road.x,z:road.z,roadX:road.x,roadZ:road.z,accessDistance:0,roadWay:road.e.way})};
 anchor('approach:school','Al-Muhtadin · akses perkiraan',-624.7,325);
 anchor('approach:mosque','Masjid Al-Ikhlas · akses perkiraan',-631.7,318.4,'439090947');
 anchor('approach:vida','Akses Vida (titik rute uji)',-360,-138,'573343610');
 anchor('approach:pangkalan2','Pangkalan 2 (titik rute uji)',3210.8,1647,'264713255');
 const get=id=>rows.find(p=>p.id===id)||null;
 function search(query='',x=0,z=0,limit=30){const q=norm(query);return rows.filter(p=>!q||norm(p.name+' '+p.kind).includes(q)).map(p=>({...p,distance:Math.hypot(p.x-x,p.z-z)})).sort((a,b)=>a.distance-b.distance||a.id.localeCompare(b.id)).slice(0,Math.max(1,Math.min(60,limit)))}
 function navigate(x,z,id,r=.45){const p=get(id);if(!p||!fusion.enabled)return {status:'unavailable',points:[]};
 const points=fusion.route(x,z,p.roadX,p.roadZ,r);if(Math.hypot(x-p.roadX,z-p.roadZ)<6)return {status:'arrived',points,destination:p};
 if(points.length<2)return {status:fusion.usableRoad?.(x,z,r)===false?'start_offroad':'unreachable',points:[],destination:p};
 const last=points.at(-1);if(Math.hypot(last[0]-p.roadX,last[1]-p.roadZ)>5)return {status:'unreachable',points:[],destination:p};
 const meters=points.slice(1).reduce((s,v,i)=>s+Math.hypot(v[0]-points[i][0],v[1]-points[i][1]),0);
 return {status:'route',points,meters,destination:p,notice:'Rute menuju akses jalan terdekat, bukan pintu masuk terverifikasi.'}}
 function interact(x,z,id,speed=0){const p=get(id);if(!p||!fusion.enabled||Math.abs(speed)>1.2||Math.hypot(x-p.roadX,z-p.roadZ)>12)return null;
 return {id:p.id,name:p.name,kind:p.kind,parkingMapped:p.kind==='parking',atRoadAccess:true,notice:p.kind==='parking'?'Lokasi parkir dipetakan OSM; kapasitas, biaya, akses dan status tidak diverifikasi.':'Titik kunjungan virtual di akses jalan; interior, jam buka dan akses fisik belum terverifikasi.'}}
 return {rows,search,get,navigate,interact};
 }
 const api={createLandmarks109};if(typeof module!=='undefined'&&module.exports)module.exports=api;root.createLandmarks109=createLandmarks109;
})(typeof globalThis!=='undefined'?globalThis:this);

// Browser adapter uses existing places menu, GPS pin, minimap and guidance.
// Never teleports the player, claims a real entrance, or enables auto-drive.
if(typeof document!=='undefined')requestAnimationFrame(()=>{
 if(typeof fusionSelected108==='undefined'||!fusionSelected108)return;
 const places=document.getElementById('places');if(!places)return;
 const box=document.createElement('section');box.id='landmark109';box.style.cssText='margin:12px 0;padding:10px;border:1px solid #c5d4c9;border-radius:14px';
 const title=document.createElement('h3');title.textContent='Tujuan OSM · Jelajah';title.style.margin='0 0 6px';box.append(title);
 const note=document.createElement('p');note.className='fusion-note108';note.textContent='Lokasi asli dari data OSM. Navigasi ke akses jalan terdekat; bangunan, pintu, interior dan parkir tidak diverifikasi.';box.append(note);
 const q=document.createElement('input');q.type='search';q.placeholder='Cari masjid, sekolah, klinik…';q.setAttribute('aria-label','Cari tujuan OSM');q.style.cssText='width:100%;padding:10px;border:1px solid #b5c9b9;border-radius:10px;box-sizing:border-box';box.append(q);
 const info=document.createElement('p');info.className='fusion-note108';info.setAttribute('role','status');info.setAttribute('aria-live','polite');box.append(info);
 const list=document.createElement('div');list.style.cssText='display:grid;gap:5px;max-height:225px;overflow:auto;overscroll-behavior:contain';box.append(list);
 const actions=document.createElement('div');actions.className='row9';box.append(actions);
 const button=(name,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=fn;return b};
 let api,selected=null;
 const clear=button('Hapus tujuan',()=>{selected=null;setPin105(null);updateUI();refresh()});
 const visit=button('Kunjungi',()=>{if(!selected||onHome)return;const p=api.interact(pos.x,pos.z,selected,speed);if(!p){notice('Dekati akses jalan tujuan dengan berhenti dahulu.');return}notice(p.name+' · '+p.notice)});
 actions.append(clear,visit);clear.disabled=true;visit.disabled=true;
 function refresh(){
  list.replaceChildren();if(!fusionActive108()){info.textContent='Mulai Jelajah 5 km untuk mencari tujuan.';return}
  if(!api)api=createLandmarks109(Fusion108);
  const x=pos.x,z=pos.z,found=api.search(q.value,x,z,20);
  if(selected&&(!mark9||Math.hypot(mark9.x-api.get(selected).roadX,mark9.z-api.get(selected).roadZ)>1))selected=null;
  clear.disabled=!selected;visit.disabled=!selected||onHome||!api.interact(x,z,selected,speed);
  info.textContent=selected?'Tujuan: '+api.get(selected).name+' · akses jalan':found.length+' tujuan terdekat / '+api.rows.length+' tersedia';
  if(!found.length)info.textContent='Tidak ada hasil di data sumber.';
  for(const p of found){
   const b=button(p.name+' · '+(p.distance>=1000?(p.distance/1000).toFixed(1)+' km':Math.round(p.distance)+' m'),()=>{
    if(onHome){notice('Mulai jelajah terlebih dahulu');return}
    const r=vehicle?isBike9(vehicle.type)?.45:vehicle.type===5?1.28:1.06:.16;
    const route=api.navigate(pos.x,pos.z,p.id,r);
    selected=p.id;setPin105({x:p.roadX,z:p.roadZ});hide();updateUI();
    notice(route.status==='start_offroad'?'Tujuan dipilih. Berjalan menuju jalan sumber dahulu.':route.status==='unreachable'?'Pin terpasang; jalur sumber belum tersambung.':route.status==='arrived'?'Sudah dekat akses tujuan.':'Rute ke akses jalan '+p.name);
   });b.style.cssText='text-align:left;padding:9px;min-height:44px;white-space:normal';b.setAttribute('aria-pressed',String(p.id===selected));list.append(b)
  }
 }
 q.addEventListener('input',refresh);
 const ob=new MutationObserver(()=>{if(!places.hidden)refresh()});ob.observe(places,{attributes:true,attributeFilter:['hidden']});
 places.append(box);refresh();
});
