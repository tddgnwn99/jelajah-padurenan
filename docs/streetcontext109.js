/* Optional map-derived street context: digital labels only, not real-world signage.
 * Source OSM names/road classification; no new geometry, collision or survey claim. */
(function(root){
 const refs=[{id:'kteknik',name:'Akses K Teknik · titik rujukan',x:7.020352141965894,z:27.48393178982393,way:'573343298'},
 {id:'vida',name:'Vida · Jalan Tirta Utama',x:-359.9960142208663,z:-137.85800661836166,way:'573343610'},
 {id:'pangkalan2',name:'Jalan Pangkalan 2',x:3210.8,z:1647,way:'264713255'},
 {id:'mirah4',name:'Jalan Mirah 4',x:4348.6,z:730.85,way:'476405533'}];
 const labels={living_street:'Jalan lingkungan',residential:'Jalan permukiman',unclassified:'Jalan lokal',tertiary:'Jalan penghubung',secondary:'Jalan sekunder',primary:'Jalan utama',service:'Jalan layanan',track:'Jalur akses',footway:'Jalur pejalan kaki',path:'Jalur kecil'};
 function createStreetContext109(f){
  if(!f?.ready||!f.network)throw Error('Source network not ready');
  const points=refs.flatMap(p=>{const q=f.nearestRoad(p.x,p.z,2);return q&&q.e.way===p.way&&q.d<.5?[{...p,x:q.x,z:q.z,sourceName:q.e.name||'',kind:q.e.kind}]:[]});
  function at(x,z){
   const q=f.nearestRoad(x,z,15);if(!q||q.d>q.e.width/2+3)return null;
   const p=points.find(p=>p.way===q.e.way&&Math.hypot(x-p.x,z-p.z)<130);
   return {name:q.e.name||p?.name||labels[q.e.kind]||'Jalan OSM',kind:labels[q.e.kind]||q.e.kind,way:q.e.way,reference:p?.name||null};
  }
  function nearby(x,z,range=85){return points.map(p=>({...p,distance:Math.hypot(x-p.x,z-p.z)})).filter(p=>p.distance<range&&p.distance>6).sort((a,b)=>a.distance-b.distance).slice(0,2)}
  return {points,at,nearby};
 }
 const overlap109=(a,b,pad=4)=>a.left<b.right+pad&&a.right>b.left-pad&&a.top<b.bottom+pad&&a.bottom>b.top-pad;
 function dock109(width,height,viewportWidth,viewportHeight,hud,initial=8){
  let y=initial;const left=(viewportWidth-width)/2,right=left+width;
  for(let i=0;i<=hud.length;i++){
   const rect={left,right,top:y,bottom:y+height};
   const hits=hud.filter(h=>overlap109(rect,h,6));
   if(!hits.length)return rect.bottom<=Math.min(viewportHeight*.42,viewportHeight-8)?rect:null;
   y=Math.max(...hits.map(h=>h.bottom))+8;
  }return null
 }
 const API={createStreetContext109,overlap109,dock109};if(typeof module!=='undefined'&&module.exports)module.exports=API;root.createStreetContext109=createStreetContext109;root.dockStreetContext109=dock109;root.overlapStreetContext109=overlap109;
})(typeof globalThis!=='undefined'?globalThis:this);
if(typeof document!=='undefined')requestAnimationFrame(()=>{
 if(typeof fusionSelected108==='undefined'||!fusionSelected108)return;
 const row=document.createElement('div');row.id='streetContext109';row.setAttribute('aria-label','Keterangan jalan dari peta sumber');row.hidden=true;
 row.style.cssText='position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 8px);transform:translateX(-50%);max-width:42vw;z-index:2;pointer-events:none;padding:6px 10px;border-radius:14px;background:rgba(13,43,38,.78);color:white;text-align:center;line-height:1.12;font-size:12px;text-shadow:0 1px 2px #000';
 const tag=document.createElement('span');tag.style.cssText='display:block;font-size:10px;color:#d6e6d6';row.append(tag);
 const main=document.createElement('strong');main.style.cssText='display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';row.prepend(main);
 document.body.append(row);
 const pins=Array.from({length:2},()=>{const p=document.createElement('div');p.className='roadPoint109';p.hidden=true;p.style.cssText='position:fixed;z-index:2;pointer-events:none;transform:translate(-50%,-100%);background:rgba(16,57,48,.88);border:1px solid #cbe6d6;border-radius:8px;padding:6px 8px;color:white;font-size:12px;text-align:center;max-width:45vw;white-space:normal';document.body.append(p);return p});
 const toggle=document.createElement('button');toggle.type='button';toggle.textContent='Label peta maya · ON';toggle.setAttribute('aria-pressed','true');
 let active=true;try{active=localStorage.getItem('jp109-streetcontext')!=='off'}catch{}
 function reflect(){toggle.textContent='Label peta maya · '+(active?'ON':'OFF');toggle.setAttribute('aria-pressed',String(active))}
 toggle.onclick=()=>{active=!active;reflect();try{localStorage.setItem('jp109-streetcontext',active?'on':'off')}catch{}};
 document.getElementById('fusionPoints108')?.append(toggle);reflect();
 let api=null,lastKey='';
 const visibleRect=e=>{
  if(!e||e.hidden)return null;
  const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden'||Number(cs.opacity)===0)return null;
  const r=e.getBoundingClientRect();return r.width>1&&r.height>1&&r.right>0&&r.bottom>0&&r.left<innerWidth&&r.top<innerHeight?r:null
 };
 const hudSelector='#brand,#tools,nav,#dash,#mini,#compass,#stick,#lift,#ride,#steps9,.pad81,#wheel109,#handbrake109,#routeToggle109,#near104,#target5,#hint,#toast,#label,#rear101,#stats9,#fusionAttribution108,#mabar109,#mabar109Badge,#mabar109HUD,button:not([hidden])';
 function measuredHUD(){
  const out=[];for(const el of document.querySelectorAll(hudSelector)){
   if(el.closest('.panel,[hidden],#home'))continue;
   const r=visibleRect(el);if(r)out.push(r)
  }return out
 }
 const visiblePanel=()=>[...document.querySelectorAll('.panel:not([hidden])')].some(e=>!!visibleRect(e));

 const hideAll=()=>{row.hidden=true;delete row.dataset.viewport;pins.forEach(p=>p.hidden=true)};
 let resizeUntil=0;const geometryChanged=()=>{hideAll();resizeUntil=performance.now()+100};
 window.addEventListener('resize',geometryChanged,{passive:true});window.addEventListener('orientationchange',geometryChanged,{passive:true});
 const tick=()=>{
  if(performance.now()<resizeUntil||document.hidden||!active||!fusionActive108()||!loadedWorld||onHome||orbit||flying||photo9||document.body.classList.contains('focus')||visiblePanel()){hideAll();return}
  if(!api)api=createStreetContext109(Fusion108);
  const street=api.at(pos.x,pos.z);row.hidden=!street;
  if(street){const k=street.way+'|'+street.name;if(k!==lastKey){main.textContent=street.name;tag.textContent=street.kind+' · OSM';lastKey=k}}
  const hud=measuredHUD();
  if(street){
   const r=row.getBoundingClientRect(),d=typeof dockStreetContext109==='function'?dockStreetContext109(r.width,r.height,innerWidth,innerHeight,hud,8):null;
   if(!d){row.hidden=true;delete row.dataset.viewport}else{row.style.top=d.top+'px';row.dataset.viewport=innerWidth+'x'+innerHeight;const a=visibleRect(row);if(a)hud.push(a)}
  }
  pins.forEach(p=>p.hidden=true);
  const cam=gpu?.camera;if(!cam||!rootThree())return;
  const T=rootThree(),dir=new T.Vector3();cam.getWorldDirection(dir);
  const c=cam.position,rect=gpu.renderer?.domElement?.getBoundingClientRect();if(!rect||rect.width<1)return;
  let i=0;
  for(const ref of api.nearby(pos.x,pos.z)){
   const y=level(ref.z,ref.x)+2.7,v=new T.Vector3(ref.x,y,ref.z);
   if(v.clone().sub(c).dot(dir)<=0)continue;
   // Cheap conservative screen of source footprint crossings; markers are digital
   // cues, not authoritative visibility or actual physical signs.
   const dx=ref.x-c.x,dz=ref.z-c.z,d=Math.hypot(dx,dz);let blocked=false;
   for(let a=3;a<d-2;a+=3)if(Fusion108.sourceBuildingCollision(c.x+dx*a/d,c.z+dz*a/d,.2)){blocked=true;break}
   if(blocked)continue;v.project(cam);
   if(Math.abs(v.x)>.69||v.y<-.45||v.y>.65||v.z< -1||v.z>1)continue;
   const el=pins[i++];el.textContent=ref.name+' · '+Math.round(ref.distance)+' m ⌁';el.style.left=rect.left+(v.x+1)*rect.width/2+'px';el.style.top=rect.top+(1-v.y)*rect.height/2+'px';el.hidden=false;
   const box=visibleRect(el);if(!box||hud.some(r=>overlapStreetContext109(box,r,5))){el.hidden=true;i--;continue}hud.push(box);
   if(i===2)break
  }
 };
 function rootThree(){return typeof THREE==='undefined'?null:THREE}
 // 5 Hz max; no renderer draw/scene object additions.
 setInterval(tick,200);
});
