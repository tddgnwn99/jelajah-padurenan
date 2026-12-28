/* V10.10 fixed illustrative building masses. All shapes are invented generic
 * envelopes, explicitly NOT mapped buildings; only streetscape category/date
 * and nearby road alignment derive from audited profiles. */
(function(root){
 const SIZE=256,ID_BASE=-8000000000000000,MAX_TOTAL=420,MAX_PROFILE=8,MAX_TILE=28;
 const built=/^(residential|commercial|industrial|retail)$/i,protect=/(water|wetland|riverbank|forest|wood|grass|meadow|farmland|orchard|cemetery|recreation|park|scrub|pitch|playground)/i;
 const key=(x,z)=>x+':'+z,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),dist=Math.hypot;
 function bbox(p){return [Math.min(...p.map(q=>q[0])),Math.min(...p.map(q=>q[1])),Math.max(...p.map(q=>q[0])),Math.max(...p.map(q=>q[1]))]}
 const hash=n=>{let h=Math.imul((n|0)^0x9e3779b9,0x85ebca6b);h^=h>>>16;return (h>>>0)/4294967296};
 function buildIllustrative1010({net,dem,base,baseIndex,supplement,parseEnv,profiles,helpers}){
 const {localRoads,project,polygonGap108,segmentGap108,contains,indexCandidates108,buildingRing108,sampleDSM,collisionIndex}=helpers;
 const allIndex=new Map(baseIndex),ownIndex=new Map(),costs=new Map(),tileCounts=new Map(),rows=[],pmeta=[];
 const counts={profiles:0,sourceProfiles:0,accepted:0,rejectedRoad:0,rejectedBuilding:0,rejectedWaterLand:0,rejectedSlope:0,rejectedBudget:0,rejectedOrigin:0,rejectedPoint:0,byFacade:{}};
 const insert=(index,b)=>{for(let i=Math.floor(b.b[0]/64);i<=Math.floor(b.b[2]/64);i++)for(let j=Math.floor(b.b[1]/64);j<=Math.floor(b.b[3]/64);j++){const k=key(i,j);if(index===allIndex){index.set(k,[...(index.get(k)||[]),b])}else{if(!index.has(k))index.set(k,[]);index.get(k).push(b)}}};
 const seen=new Set();for(const q of base.tiles.values())for(const b of q.buildings||[])if((b.flags&8)&&!seen.has(b.id)){seen.add(b.id);insert(allIndex,b)}
 for(const b of supplement?.all||[])insert(allIndex,b);
 const raw=base.raw,scale=raw.scale,protectedAreas=[],streams=[];
 for(const a of raw.areas||[]){if(!protect.test(a[1])||built.test(a[1]))continue;const p=buildingRing108(a[2],scale,a[0]);if(p)protectedAreas.push(p)}
 for(const a of raw.waterways||[]){if(!Array.isArray(a[2])||a[2].length<4)continue;streams.push({p:Array.from({length:a[2].length/2},(_,i)=>[a[2][i*2]/scale,a[2][i*2+1]/scale])})}
 const pointObstacles=[...(raw.trees||[]).map(a=>[a[1]/scale,a[2]/scale,1.5]),...(raw.pois||[]).map(a=>[a[3]/scale,a[4]/scale,4])].filter(a=>a.every(Number.isFinite));
 const local={way:'573343298',x:7.020352141965894,z:27.48393178982393,facade:'residential',date:'user-context',confidence:'illustrative-user-context',local:true};
 const list=[...(profiles||[]),local].filter(p=>p&&(p.confidence==='confirmed'||p.local===true)&&/^(residential|commercial|industrial)$/.test(p.facade)&&/^\d+$/.test(String(p.way))&&Number.isFinite(p.x+p.z)&&dist(p.x,p.z)<5000&&(p.local||/^\d{4}-\d{2}$/.test(p.date))).sort((a,b)=>String(a.way).localeCompare(String(b.way))||a.x-b.x||a.z-b.z);counts.sourceProfiles=list.filter(p=>!p.local).length;counts.userContextProfiles=list.filter(p=>p.local).length;counts.localK=0;
 const pre=root.ILLUSTRATIVE1010_DATA;if(pre&&(!Array.isArray(pre.rows)||!Array.isArray(pre.meta)||pre.rows.length!==pre.meta.length||pre.rows.length>MAX_TOTAL))throw Error('Invalid precomputed illustrative pack');
 const rough=b=>Math.max(120,b.p.length*12+36);
 const tileCost=k=>{if(!costs.has(k)){const baseRows=(base.tiles.get(k)?.buildings||[]),mlRows=(supplement?.env?.tiles?.get(k)?.buildings||[]).filter(b=>b.flags&16);costs.set(k,[...baseRows,...mlRows].reduce((n,b)=>n+rough(b),0))}return costs.get(k)};
 for(const [pi,p] of list.entries()){
  if(rows.length>=MAX_TOTAL)break;const roads=localRoads(net,p.x,p.z,70).filter(e=>e.way===String(p.way)&&!(e.flags&12)&&e.width>=2.4);
  if(!roads.some(e=>project(e,p.x,p.z).d<=20))continue;counts.profiles++;
  const candidates=[];for(const e of roads){const pr=project(e,p.x,p.z),lo=Math.max(0,pr.t*e.length-49),hi=Math.min(e.length,pr.t*e.length+49);
   for(let a=Math.ceil(lo/10)*10+5;a<=hi;a+=10){if(a<3||a>e.length-3)continue;const x=e.ax+e.dx*a/e.length,z=e.az+e.dz*a/e.length;for(const side of [-1,1])candidates.push({e,a,x,z,side,d:dist(x-p.x,z-p.z)})}
  }
  candidates.sort((a,b)=>a.d-b.d||a.e.id-b.e.id||a.a-b.a||a.side-b.side);if(pre){candidates.length=0;for(let i=0;i<pre.rows.length;i++){const q=pre.meta[i];if(q.way===String(p.way)&&q.profile[0]===p.x&&q.profile[1]===p.z)candidates.push({pre:pre.rows[i],meta:q})}}let added=0;
  for(const [ci,c] of candidates.entries()){
   if(added>=MAX_PROFILE||rows.length>=MAX_TOTAL)break;
   const seed=pi*1031+ci*83+17,industrial=p.facade==='industrial',commercial=p.facade==='commercial';
   let x,z,w,l,ring;
   if(c.pre){const row=c.pre;if(row[0]!==ID_BASE+rows.length||row[2]!==33||row[3]!== (industrial?'industrial':commercial?'commercial':'house')||row[4]?.length!==8||!row[4].every(Number.isSafeInteger)||!Number.isFinite(row[1])||row[1]<25||row[1]>70)throw Error('Precomputed illustrative record invalid');
    ring=Array.from({length:4},(_,i)=>[row[4][i*2]/10,row[4][i*2+1]/10]);x=ring.reduce((n,q)=>n+q[0],0)/4;z=ring.reduce((n,q)=>n+q[1],0)/4;w=l=Math.max(...ring.map(q=>dist(q[0]-x,q[1]-z)))*2;
    if(w>18||w<3)throw Error('Precomputed illustrative dimensions invalid')
   }else{const u=c.e.dx/c.e.length,v=c.e.dz/c.e.length,nx=-v*c.side,nz=u*c.side;
    w=(industrial?9:commercial?5.5:4.8)+hash(seed)*2.7;l=(industrial?9:commercial?6.2:5.2)+hash(seed+9)*2.8;const off=c.e.width*.5+2.2+l*.5+hash(seed+7)*1.3;
    x=c.x+nx*off;z=c.z+nz*off;ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[Math.round((x+u*w*a*.5+nx*l*b*.5)*10)/10,Math.round((z+v*w*a*.5+nz*l*b*.5)*10)/10])}
   if(ring.some(q=>dist(q[0]-p.x,q[1]-p.z)>60||dist(...q)>4990||dist(q[0]-5.75,q[1]+1.2)<(p.local?26:85))){counts.rejectedOrigin++;continue}
   const b={id:ID_BASE+rows.length,p:ring,b:bbox(ring),cx:x,cz:z};
   if(Math.hypot(Math.max(0,b.b[0]-5.75,5.75-b.b[2]),Math.max(0,b.b[1]+1.2,-1.2-b.b[3]))<(p.local?26:85)){counts.rejectedOrigin++;continue}
   if(indexCandidates108(allIndex,b,1.1).some(f=>polygonGap108(b,f,1.1))||indexCandidates108(ownIndex,b,1.4).some(f=>polygonGap108(b,f,1.4))){counts.rejectedBuilding++;continue}
   let blocked=false;for(const e of localRoads(net,x,z,Math.max(w,l)+25)){const a=[e.ax,e.az],d=[e.bx,e.bz];if(contains(ring,...a)||contains(ring,...d)||ring.some((q,i)=>segmentGap108(a,d,q,ring[(i+1)%4])<=e.width*.5+1.6)){blocked=true;break}}
   if(blocked){counts.rejectedRoad++;continue}
   if(protectedAreas.some(f=>polygonGap108(b,f,1.5))||streams.some(f=>f.p.slice(0,-1).some((a,i)=>contains(ring,...a)||ring.some((q,j)=>segmentGap108(a,f.p[i+1],q,ring[(j+1)%4])<=2)))){counts.rejectedWaterLand++;continue}
   if(pointObstacles.some(q=>q[0]>=b.b[0]-q[2]&&q[0]<=b.b[2]+q[2]&&q[1]>=b.b[1]-q[2]&&q[1]<=b.b[3]+q[2])){counts.rejectedPoint++;continue}
   const hs=[...ring,[x,z]].map(q=>sampleDSM(dem,...q));if(hs.some(v=>!Number.isFinite(v))||Math.max(...hs)-Math.min(...hs)>1.9){counts.rejectedSlope++;continue}
   const k=key(Math.floor(x/SIZE),Math.floor(z/SIZE)),n=tileCounts.get(k)||0;if(n>=MAX_TILE||tileCost(k)+180>44000){counts.rejectedBudget++;continue}
   const h=c.pre?c.pre[1]:Math.round((industrial?4.7:commercial?3.7:2.9)+hash(seed+11)*1.2)*10,kind=industrial?'industrial':commercial?'commercial':'house';
   rows.push([b.id,h,33,kind,ring.flat().map(v=>Math.round(v*10))]);pmeta.push({id:b.id,way:String(p.way),facade:p.facade,date:p.date,profile:[p.x,p.z]});
   insert(ownIndex,b);tileCounts.set(k,n+1);costs.set(k,tileCost(k)+180);added++;counts.accepted++;if(p.local)counts.localK++;counts.byFacade[p.facade]=(counts.byFacade[p.facade]||0)+1;
  }
 }
 if(pre&&rows.length!==pre.rows.length)throw Error('Precomputed illustrative clearance changed; layer disabled');
 const pack={format:'padurenan-environment-v1',scale:10,buildings:rows,areas:[],waterways:[],trees:[],pois:[],source:{type:'illustrative-no-mapped-identity',profileRadius:60},stats:{illustrative:rows.length}};
 const parsed=parseEnv(pack),all=[];for(const q of parsed.tiles.values())for(const b of q.buildings){b.illustrative=true;all.push(b)}
 if(all.length!==rows.length)throw Error('Invalid illustrative geometry');
 return {all,parsed,index:collisionIndex(parsed),counts,meta:pmeta};
 }
 function loadVerifiedIllustrative1010({parseEnv,collisionIndex,pre,profiles}){
 if(!pre||!Array.isArray(pre.rows)||pre.rows.length!==401||pre.meta?.length!==401)throw Error('Verified illustrative pack missing/invalid');
 const byProfile=new Map((profiles||[]).filter(p=>p.confidence==='confirmed'&&/^(residential|commercial|industrial)$/.test(p.facade)).map(p=>[String(p.way)+'|'+p.x+'|'+p.z,p]));
 byProfile.set('573343298|7.020352141965894|27.48393178982393',{facade:'residential',date:'user-context',local:true});
 const budgets=new Map(),profileCounts=new Map(),counts={accepted:401,sourceProfiles:58,userContextProfiles:1,localK:0,profiles:59,byFacade:{},fingerprintsVerified:true};
 for(const [i,r] of pre.rows.entries()){
  const m=pre.meta[i],k=m.way+'|'+m.profile.join('|'),p=byProfile.get(k);
  if(!p||m.id!==r[0]||r[0]!==ID_BASE+i||r[2]!==33||r[4]?.length!==8||!r[4].every(Number.isSafeInteger)||!Number.isFinite(r[1])||r[1]<25||r[1]>70||m.facade!==p.facade||m.date!==p.date||r[3]!==({residential:'house',industrial:'industrial',commercial:'commercial'}[m.facade]))throw Error('Verified illustrative record invalid');
  const points=Array.from({length:4},(_,j)=>[r[4][2*j]/10,r[4][2*j+1]/10]),b=bbox(points);
  if(points.some(q=>dist(q[0]-m.profile[0],q[1]-m.profile[1])>60||dist(...q)>=4990)||dist(Math.max(0,b[0]-5.75,5.75-b[2]),Math.max(0,b[1]+1.2,-1.2-b[3]))<(p.local?26:85))throw Error('Verified illustrative envelope invalid');
  const n=(profileCounts.get(k)||0)+1;profileCounts.set(k,n);if(n>MAX_PROFILE)throw Error('Profile cap exceeded');if(p.local)counts.localK++;counts.byFacade[m.facade]=(counts.byFacade[m.facade]||0)+1;
 }
 const parsed=parseEnv({format:'padurenan-environment-v1',scale:10,buildings:pre.rows,areas:[],waterways:[],trees:[],pois:[],source:{type:'illustrative-no-mapped-identity',profileRadius:60},stats:{illustrative:401}}),all=[];
 for(const [k,q] of parsed.tiles){if(q.buildings.length>MAX_TILE)throw Error('Tile cap exceeded');for(const b of q.buildings){b.illustrative=true;all.push(b)}}
 if(all.length!==401||counts.localK!==8)throw Error('Verified illustrative parsed count invalid');
 return {all,parsed,index:collisionIndex(parsed),counts,meta:pre.meta}
}
root.loadVerifiedIllustrative1010=loadVerifiedIllustrative1010;root.buildIllustrative1010=buildIllustrative1010;if(typeof module!=='undefined'&&module.exports)module.exports={buildIllustrative1010,loadVerifiedIllustrative1010};
})(typeof globalThis!=='undefined'?globalThis:this);
