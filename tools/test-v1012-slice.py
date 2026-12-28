#!/usr/bin/env python3
"""Actual browser QA for V10.12 Reimagined (Playwright Python + Chromium).
No network intercept in local capture. Exact archived baseline f43d16d. Actual
headless SwiftShader metrics are diagnostics, never physical-phone FPS.
Usage: python test-v1012-slice.py --baseline PATH/docs --candidate PATH/docs
       --output qa-v1012 --stages baseline,classic,candidate --bench
Specify --baseline-url https://.../docs/ for a real Pages test only after
confirming v1011r1 still live. The candidate is always local and unpublished.
"""
import argparse,contextlib, functools, http.server, json, math, pathlib, statistics, threading,time, sys
from playwright.sync_api import sync_playwright
P=argparse.ArgumentParser()
P.add_argument('--baseline',required=True,type=pathlib.Path)
P.add_argument('--candidate',type=pathlib.Path)
P.add_argument('--baseline-url')
P.add_argument('--output',required=True,type=pathlib.Path)
P.add_argument('--stages',default='baseline,classic,candidate')
P.add_argument('--quality',default='eco,mid')
P.add_argument('--bench',action='store_true');P.add_argument('--bench-seconds',type=int,default=60)
P.add_argument('--touch',action='store_true')
P.add_argument('--fixed',action='store_true')
P.add_argument('--fixed-only',action='store_true')
P.add_argument('--migration',action='store_true')
P.add_argument('--mabar',action='store_true')
P.add_argument('--browser',default='/usr/bin/chromium')
A=P.parse_args();A.output.mkdir(parents=True,exist_ok=True)
assert A.bench_seconds==60 or A.bench_seconds>=3
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*_): pass
@contextlib.contextmanager
def local(root):
 handler=functools.partial(Quiet,directory=str(root.resolve()));s=http.server.ThreadingHTTPServer(('127.0.0.1',0),handler)
 threading.Thread(target=s.serve_forever,daemon=True).start()
 try: yield f'http://127.0.0.1:{s.server_port}/index.html'
 finally:s.shutdown();s.server_close()
VIEWS=[
 {'id':'rumah-hijau','label':'Rumah Hijau · retained yard camera','x':-2.758,'z':-20.211,'yaw':2.478,'pitch':-.13,'legacy':30,'exactYard':True},
 {'id':'k-teknik-road','label':'K Teknik source road','x':9.28,'z':26.91,'yaw':math.atan2(5.75-9.28,26.91+1.2),'pitch':-.13,'legacy':1,'way':'573343298'},
 {'id':'saung-jemuran','label':'Saung simpang / angkot dan jemuran (local authored)','x':-1.66,'z':42.86,'yaw':-.28,'pitch':-.13,'legacy':32,'way':'573343613'},
 {'id':'feeder-simpang','label':'Simpang kampung / feeder road','x':130.93,'z':128.86,'yaw':0,'pitch':-.13,'legacy':39,'way':'573373492'},
 {'id':'feeder-south','label':'Padurenan Baru feeder near access','x':101.26,'z':-43.06,'yaw':-0.58,'pitch':-.13,'legacy':36,'way':'573373492'},
 {'id':'teras-jemuran','label':'Teras Jemuran · eastern local corridor','x':217.85,'z':135.39,'yaw':-2.08,'pitch':-.13,'legacy':39,'authoredPoint':[217,145],'way':'1287547671'},
 {'id':'vida-control','label':'Vida approach / terrain and outside-slice control','x':-360,'z':-138,'yaw':1.63,'pitch':-.13,'legacy':18,'way':'573343610'},
]
report={'baselineExpected':'v1011r1','archiveCommit':'f43d16dff9835abed01f50874ed01e35f5cc4a7a','scope':'actual Chromium software rendering, not physical phone; local archive unless baseline-url is provided','views':[],'benchmarks':[],'fixed':[],'touch':[],'errors':[]}
ARGS=['--no-sandbox','--disable-dev-shm-usage','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding','--disable-backgrounding-occluded-windows']
SAVE='()=>({old:localStorage.getItem("jp105-1"),source:localStorage.getItem("jp108-1")})'
def dump(): (A.output/'report.json').write_text(json.dumps(report,indent=2),encoding='utf8')
def init(ctx,q='mid',modern=False):
 ctx.add_init_script(f"""if(!localStorage.getItem('padurenan-v6'))localStorage.setItem('padurenan-v6',JSON.stringify({{t:3,q:'{q}',phase:0}})); localStorage.setItem('padurenan-mobile109','{'modern' if modern else 'classic'}')""")
def errors(p,stage):
 p.on('pageerror',lambda e:report['errors'].append(f'{stage}: {e}'))
 p.on('response',lambda r:report['errors'].append(f'{stage} HTTP {r.status} {r.url}') if r.status>=400 and 'favicon.ico' not in r.url else None)
def boot(p,url,source,expect=None):
 p.goto(url+('?fusion=1' if source else ''),wait_until='domcontentloaded',timeout=120000)
 p.locator('#startGame').click(timeout=120000)
 p.wait_for_function('()=>!onHome&&loadedWorld&&document.getElementById("loading").hidden',timeout=180000)
 if source: settle(p)
 got=p.evaluate('()=>document.querySelector("meta[name=padurenan-build]").content')
 if expect: assert got==expect,(got,expect)
 return got
def settle(p):
 p.wait_for_function('()=>gpu?.outer108?.stats.activeTiles>0&&gpu.outer108.stats.pendingTiles===0&&gpu.outer108.stats.pendingDetails===0&&!!gpu.scene.getObjectByName("fusion108:"+Math.floor(pos.x/256)+":"+Math.floor(pos.z/256))',timeout=180000)
def quality(p,q,source):
 p.evaluate('(q)=>{const a=document.getElementById("quality6");a.value=q;a.dispatchEvent(new Event("change",{bubbles:true}));}',q)
 p.wait_for_function('(q)=>quality6===q',arg=q,timeout=120000)
 if source:settle(p)
def camera(p,r,source):
 v=p.evaluate("""({r,source})=>{
  if(source){if(!sourceStart108(r.x,r.z,false))return null;}
  else {go(r.legacy);if(r.authoredPoint&&valid(...r.authoredPoint)){pos.x=r.authoredPoint[0];pos.z=r.authoredPoint[1];resetFeet81();}}
  tps=false;pos.yaw=r.yaw;pos.pitch=r.pitch;dirty=true;
  return {x:pos.x,z:pos.z,yaw:pos.yaw,pitch:pos.pitch,y:level(pos.z,pos.x),way:source?String(Fusion108.nearestRoad(pos.x,pos.z,80)?.e.way):null,exactYard:source&&Math.hypot(pos.x-r.x,pos.z-r.z)<.05,collision:source?Fusion108.sourceBuildingCollision(pos.x,pos.z,.4):false}
 }""",{'r':r,'source':source})
 assert v is not None, r['id']
 assert not v['collision'],v
 if source:settle(p)
 return v
def capture(p,stage,q,r,source):
 v=camera(p,r,source)
 # Force a consistent stationary frame only for still captures, not benchmark.
 p.wait_for_timeout(3200 if stage=='candidate' and r['id']=='rumah-hijau' else 1400)
 stat=p.evaluate("""async source=>{const samples=[],f=gpu.render;gpu.render=function(...a){const t=performance.now(),res=f.apply(this,a),i=this.renderer.info.render;if(samples.length<9)samples.push({ms:performance.now()-t,tri:i.triangles,calls:i.calls});return res};try{let t=performance.now();while(samples.length<7&&performance.now()-t<12000){dirty=true;await new Promise(r=>requestAnimationFrame(r));}}finally{gpu.render=f};return {samples,quality:quality6,stats:source?{...gpu.outer108.stats}:null,edges:source?Fusion108.network.edges.length:null,ml:source?Fusion108.environment.stats.mlBuildings??0:null,illustrativeEnabled:source?Fusion108.illustrativeEnabled:null,illustrativeAvailable:source?Fusion108.illustrative?.all.length??0:null,illustrativeActive:source?Fusion108.environment.stats.illustrativeBuildings??0:null,full:source?Fusion108.fullSupplementCount1011:null,legacy:segments.length,life:source&&typeof sourceLife108!=='undefined'?{...sourceLife108.stats}:null,yard:source&&typeof yardLife1012!=='undefined'?{actors:yardLife1012.actors.length,visible:yardLife1012.visible,steps:yardLife1012.steps,spawned:yardLife1012.spawned,blocked:yardLife1012.blocked,clear:yardLife1012.actors.every(a=>yardStaticClear1012(a.x,a.z,.29)),greens:yardGreens1012,counts:Fusion108.illustrative?.counts,nearSafe:Fusion108.illustrative?.all.filter(b=>b.reimaginedNear1012).every(b=>!retainedConflict108({type:'building',id:b.id,b:b.b,reimaginedNear1012:true})&&Fusion108.sourceBuildingCollision(b.cx,b.cz,.1))}:null}}""",source)
 assert stat['quality']==q and len(stat['samples'])>=3,stat
 if source:
  assert stat['edges']==76590 and stat['legacy']==0 and stat['full']==51104,stat
  if stage=='candidate':assert stat['illustrativeEnabled'] and stat['illustrativeAvailable']>0 and stat['illustrativeActive']==stat['illustrativeAvailable'],stat
  else:assert not stat['illustrativeEnabled'],stat
  if stage=='candidate' and r['id']=='rumah-hijau':assert stat['yard'] and stat['yard']['actors']>0 and stat['yard']['clear'] and stat['yard']['nearSafe'] and stat['yard']['counts']['nearAuthored']>0 and stat['yard']['greens']>0,stat
 p.screenshot(path=str(A.output/f'{stage}-{q}-{r["id"]}.jpg'),type='jpeg',quality=92,timeout=90000)
 stat['medianTriangles']=statistics.median(s['tri'] for s in stat['samples'][1:]);stat['medianCalls']=statistics.median(s['calls'] for s in stat['samples'][1:])
 stat['medianSubmitMs']=statistics.median(s['ms'] for s in stat['samples'][1:])
 report['views'].append({'stage':stage,'q':q,'id':r['id'],'label':r['label'],'requested':[r['x'],r['z']],**v,**stat});dump()
 print('CAPTURE',stage,q,r['id'],round(v['x'],2),round(v['z'],2),stat['medianTriangles'],stat['medianCalls'],flush=True)
def fingerprint(p):
 # Browser-loaded network/terrain exact SHA over downloaded bytes; all required
 # source packs unchanged. Server's bytes are compared and actual runtime graph
 # cardinality/height samples are asserted separately.
 return p.evaluate("""async()=>{const d={};for(const f of ['network','terrain','environment','supplement-ml','supplement-full1011','supplement-kt-guard1011','infrastructure-raw-v1011']){const r=await fetch('data108/'+f+'.json.gz');if(!r.ok)throw Error(f);d[f]=[...new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('')}return {d,edges:Fusion108.network.edges.length,heights:[[0,0],[-2.758,-20.211],[-1.66,42.86],[130.93,128.86],[-360,-138],[3210.8,1647]].map(([x,z])=>[x,z,level(z,x)])}}""")
def route_paths(p,which):
 # Derive paired legal endpoints and route from real source graph. Route must
 # cross a tile boundary near Rumah Hijau, or explicitly fail rather than fake.
 plans={
 'kteknik': [(-1.66,42.86,18,40),(-1.1,39.8,15,45),(1.6,30,-5,50),(-1.66,42.86,130.93,128.86)],
 'vida':[(-360,-138,-430,-145),(-360,-138,-255,-139),(-360,-138,-330,-120)]}
 return p.evaluate("""pairs=>{for(const [x,z,X,Z] of pairs){
  let route=Fusion108.route(x,z,X,Z,.45);if(route.length<2)continue;
  let length=route.slice(1).reduce((n,v,i)=>n+Math.hypot(v[0]-route[i][0],v[1]-route[i][1]),0);
  const tiles=[...new Set(route.map(v=>Math.floor(v[0]/256)+':'+Math.floor(v[1]/256)))];
  if(length>12&&length<600&&(tiles.length>1||x<-300))return {route,tiles,length,pair:[x,z,X,Z]};
 }return null}""",plans[which])
def benchmark(p,stage,q,which):
 plan=route_paths(p,which);assert plan,('No suitable source route',which)
 pts=plan['route']; assert p.evaluate('(q)=>sourceStart108(q[0],q[1],false)',pts[0])
 p.evaluate("""()=>{tps=false;pos.pitch=-.13;dirty=true;window.lastSourceBench1011=null}""")
 settle(p);pos=p.evaluate('()=>({x:pos.x,z:pos.z})')
 # Start anchored near the FIRST seam, not at an arbitrary distant point.
 # Walking/running uses trusted keyboard W+Shift. Only heading is assisted by
 # the test runner; no position/time override after benchmark start.
 idx=1;tiles=set();samples=[];travel=0.;last=None
 assert p.evaluate('(ms)=>beginSourceBench1011(ms)',A.bench_seconds*1000)
 p.evaluate('([x,z])=>{pos.yaw=Math.atan2(x-pos.x,pos.z-z);dirty=true}',pts[idx]);begin=time.monotonic();p.keyboard.down('w');p.keyboard.down('Shift')
 try:
  while time.monotonic()-begin<A.bench_seconds:
   pos=p.evaluate('()=>({x:pos.x,z:pos.z,blocked:Fusion108.sourceBuildingCollision(pos.x,pos.z,.3),queue:gpu.outer108.stats.pendingTiles+gpu.outer108.stats.pendingDetails})')
   if last: travel+=math.hypot(pos['x']-last['x'],pos['z']-last['z'])
   last=pos;tiles.add((math.floor(pos['x']/256),math.floor(pos['z']/256)))
   if math.hypot(pos['x']-pts[idx][0],pos['z']-pts[idx][1])<1.5:
    idx+=1
    if idx>=len(pts):pts=list(reversed(pts));idx=1
   p.evaluate('([x,z])=>{pos.yaw=Math.atan2(x-pos.x,pos.z-z);dirty=true}',pts[idx])
   samples.append({'t':round(time.monotonic()-begin,2),'x':pos['x'],'z':pos['z'],'blocked':pos['blocked'],'queue':pos['queue']})
   p.wait_for_timeout(180)
 finally:p.keyboard.up('Shift');p.keyboard.up('w')
 p.wait_for_function('()=>!!window.lastSourceBench1011',timeout=60000)
 result=p.evaluate('()=>window.lastSourceBench1011');settle(p)
 e={'stage':stage,'q':q,'route':which,'durationRequested':A.bench_seconds,'measured':result,'plan':plan,'actualTiles':[list(t) for t in sorted(tiles)],'actualTravel':travel,'trace':samples,'seamCrossed':len(tiles)>1,'softwareOnly':True};report['benchmarks'].append(e);dump();print('BENCH',stage,q,which,json.dumps({k:v for k,v in e.items() if k not in ('trace','plan')}),flush=True)
 assert result['n']>=3 and travel>3,('not moving',e)
 assert not any(s['blocked'] for s in samples),('collision penetration',which)
 if which=='kteknik' and A.bench_seconds==60:assert len(tiles)>1,('no actual tile crossing; benchmark not passing',e)
def fixed_renderer(p,stage,q):
 # Controlled CAMERA sequence on the same exact OSM route positions,
 # NOT a keyboard travel benchmark. Ambient actors disabled only for this
 # comparative diagnostic; full real input tests run separately.
 p.evaluate('()=>{cars7=false;peopleOn=false;cycle10=0;resetSourceLife108();dirty=true;}')
 for which in ('kteknik','vida'):
  plan=route_paths(p,which);assert plan
  points=[];raw=plan['route'];spacing=3.5 if which=='kteknik' else 14
  for a,b in zip(raw,raw[1:]):
   length=math.dist(a,b)
   if length<.05:continue
   n=max(1,math.ceil(length/spacing));yaw=math.atan2(b[0]-a[0],a[1]-b[1])
   for i in range(n):
    t=i/n;points.append([round(a[0]+(b[0]-a[0])*t,5),round(a[1]+(b[1]-a[1])*t,5),yaw])
  points.append([raw[-1][0],raw[-1][1],points[-1][2]])
  # Cap samples fairly at both stages for the same arrays.
  if len(points)>22:
   points=[points[round(i*(len(points)-1)/21)] for i in range(22)]
  for cull in ([True,False] if stage=='candidate' else [None]):
   if stage=='candidate':
    p.evaluate('(v)=>{Fusion108.sourceCulling1012=v;gpu.outer108.invalidateEnvironment();dirty=true}',cull);settle(p)
   results=[];lasttile=None
   for v in points:
    t0=time.monotonic()
    out=p.evaluate('''async ([x,z,yaw])=>{
     if(!Fusion108.usableRoad(x,z,.2)||Fusion108.sourceBuildingCollision(x,z,.3))throw Error('fixture road clearance '+x+','+z);
     pos.x=x;pos.z=z;pos.yaw=yaw;pos.pitch=-.13;resetFeet81();tps=false;dirty=true;
     const frames=[],draws=[],f=gpu.render;let prev=performance.now(),deadline=prev+15000;
     gpu.render=function(...args){const begin=performance.now(),ret=f.apply(this,args),r=gpu.renderer.info.render;draws.push({submit:performance.now()-begin,tri:r.triangles,calls:r.calls,queue:gpu.outer108.stats.pendingTiles+gpu.outer108.stats.pendingDetails});return ret};
     try{
      do{dirty=true;await new Promise(r=>requestAnimationFrame(ts=>{frames.push(ts-prev);prev=ts;r()}))}while((gpu.outer108.stats.pendingTiles||gpu.outer108.stats.pendingDetails||draws.length<3)&&performance.now()<deadline);
      const transitionFrames=frames.slice(),transitionDraws=draws.slice();frames.length=draws.length=0;
      for(let k=0;k<7;k++){dirty=true;await new Promise(r=>requestAnimationFrame(ts=>{frames.push(ts-prev);prev=ts;r()}))}
      return {settled:gpu.outer108.stats.pendingTiles===0&&gpu.outer108.stats.pendingDetails===0,transitionFrames,transitionDraws,steadyFrames:frames,steadyDraws:draws,stats:{subMeshes:gpu.outer108.stats.sourceSubMeshes1012??0}}
     }finally{gpu.render=f}
    }''',v)
    assert out['settled'] and len(out['steadyDraws'])>=3,out
    tile=[math.floor(v[0]/256),math.floor(v[1]/256)];out.update({'pose':v,'tile':tile,'crossed':lasttile is not None and tile!=lasttile,'wallSeconds':time.monotonic()-t0});lasttile=tile;results.append(out)
   fixed={'stage':stage,'q':q,'route':which,'cull':cull,'points':points,'samples':results}
   report['fixed'].append(fixed);dump();print('FIXED',stage,q,which,cull,'points',len(points),'seams',sum(v['crossed'] for v in results),flush=True)
  if stage=='candidate':p.evaluate('()=>{Fusion108.sourceCulling1012=true;gpu.outer108.invalidateEnvironment();dirty=true}');settle(p)
def native_touch(browser,url,stage):
 ctx=browser.new_context(viewport={'width':844,'height':390},device_scale_factor=1,is_mobile=True,has_touch=True,service_workers='block');init(ctx,'eco',True);p=ctx.new_page();errors(p,stage+'-touch');boot(p,url,True)
 # Original walking joystick actual browser dispatchTouchEvent (not JS synthetic).
 p.evaluate("""()=>{window.__touchQA=[];for(const t of ['pointerdown','pointermove','pointerup','pointercancel'])document.addEventListener(t,e=>{if(e.pointerType==='touch')window.__touchQA.push({type:t,id:e.pointerId,trusted:e.isTrusted,target:e.target.id})},true)}""")
 client=ctx.new_cdp_session(p);r=p.locator('#stick').bounding_box();assert r and r['width']>0
 x=r['x']+r['width']/2;y=r['y']+r['height']/2
 start=p.evaluate('()=>({x:pos.x,z:pos.z})')
 def evt(kind,points):client.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':points})
 pt=lambda x,y,id=1:{'x':x,'y':y,'id':id,'radiusX':2,'radiusY':2,'force':.5}
 evt('touchStart',[pt(x,y)]);evt('touchMove',[pt(x,y-r['height']*.32)]);p.wait_for_timeout(2500);evt('touchEnd',[])
 end=p.evaluate('()=>({x:pos.x,z:pos.z,joy:[...joy],events:window.__touchQA})')
 assert len(end['events'])>=3 and all(t['trusted'] for t in end['events']),end
 assert math.hypot(end['x']-start['x'],end['z']-start['z'])>.15,end
 p.wait_for_function('()=>Math.abs(joy[0])+Math.abs(joy[1])<.01',timeout=10000)
 p.screenshot(path=str(A.output/f'{stage}-native-touch.jpg'),type='jpeg',quality=90)
 report['touch'].append({'stage':stage,'start':start,'end':end,'released':True});dump();ctx.close()
def run():
 with contextlib.ExitStack() as stack:
  urls={'baseline':A.baseline_url.rstrip('/')+'/index.html' if A.baseline_url else stack.enter_context(local(A.baseline)),'classic':None}
  urls['classic']=urls['baseline']
  if A.candidate:urls['candidate']=stack.enter_context(local(A.candidate))
  with sync_playwright() as pw:
   b=pw.chromium.launch(executable_path=A.browser,headless=True,args=ARGS)
   try:
    for stage in A.stages.split(','):
     if stage not in urls: raise ValueError(f'{stage} requires candidate path')
     url=urls[stage];source=stage!='classic';ctx=b.new_context(viewport={'width':844,'height':390},device_scale_factor=1,service_workers='block')
     init(ctx,'mid');p=ctx.new_page();errors(p,stage);build=boot(p,url,source,'v1011r1' if stage in ('baseline','classic') else None);report.setdefault('builds',{})[stage]=build
     if source:report.setdefault('fingerprints',{})[stage]=fingerprint(p);dump()
     for q in A.quality.split(','):
      quality(p,q,source)
      if not A.fixed_only:
       for r in VIEWS:capture(p,stage,q,r,source)
      if A.fixed and source:fixed_renderer(p,stage,q)
      if A.bench and source:
       for which in ('kteknik','vida'):benchmark(p,stage,q,which)
     ctx.close()
     if A.touch and source:native_touch(b,url,stage)
    fp=report.get('fingerprints',{})
    if {'baseline','candidate'}<=fp.keys():assert fp['baseline']==fp['candidate'],('source grid or heights changed',fp)
    # V10.11 and V10.12 source camera pairs must match exactly. Classic is a
    # corresponding authored reference, except retained-yard camera near exact.
    if 'candidate' in report.get('builds',{}) and 'baseline' in report['builds']:
     for r in report['views']:
      if r['stage']!='candidate':continue
      q=next(v for v in report['views'] if v['stage']=='baseline' and v['q']==r['q'] and v['id']==r['id'])
      assert all(abs(q[k]-r[k])<.03 for k in ['x','z','yaw','pitch','y']),('unmatched source view',q,r)
    if A.fixed:
     for r in report['fixed']:
      if r['stage']!='candidate':continue
      prior=next(v for v in report['fixed'] if v['stage']=='baseline' and v['q']==r['q'] and v['route']==r['route'])
      assert r['points']==prior['points'],('controlled source poses changed',prior['points'],r['points'])
    assert not report['errors'],report['errors']
    report['pass']=True;dump()
   finally:b.close();dump()
if __name__=='__main__':run()
