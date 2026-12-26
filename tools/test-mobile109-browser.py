#!/usr/bin/env python3
"""Browser acceptance for V10.9. Requires Selenium + Chrome/ChromeDriver.
Usage: python tools/test-mobile109-browser.py http://127.0.0.1:8000/index.html qa-mobile109
Game fixture uses original spawn/board API; inputs use trusted native Chrome DevTools touch actions."""
import sys, json, pathlib
from urllib.parse import quote
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait, Select

opts=webdriver.ChromeOptions()
for x in ['--headless=new','--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--window-size=1200,1000','--disable-features=SyntheticPointerActions']:
    opts.add_argument(x)
opts.add_experimental_option('mobileEmulation', {'deviceMetrics':{'width':390,'height':844,'pixelRatio':1,'touch':True,'mobile':True},'userAgent':'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36'})
out=pathlib.Path(sys.argv[2] if len(sys.argv)>2 else 'qa-mobile109'); out.mkdir(parents=True,exist_ok=True)
base=sys.argv[1].split('?')[0]
d=webdriver.Chrome(options=opts); wait=WebDriverWait(d,90,poll_frequency=.3); report={}
def js(s,*a): return d.execute_script(s,*a)
def until(s): return wait.until(lambda _:js(s))
def snap(name): d.save_screenshot(str(out/(name+'.png')))
def check(v,msg): assert v,msg
def state():
    return js("""return {modern:Mobile109.active,mode:document.body.dataset.vehicle109,joy:[...joy],pads:[...fingers81.entries()],drag:drag&&[...drag],aim:driverAim,joystick,brake:Mobile109.handbrake,wh:innerWidth,ht:innerHeight,held:!!document.querySelector('#wheel109.held109'),pressed:!!document.querySelector('[data-pedal=gas].pressed'),captures:(window.__mobileDown||[]).filter(q=>document.querySelector(q.sel)?.hasPointerCapture(q.id))}""")
def mark(name): report[name]=state(); report[name]['events']=js('return (window.__mobileEvents||[]).slice(-40)')
def vis(sel):
    return js('const e=document.querySelector(arguments[0]);return !!e&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&getComputedStyle(e).display!=="none"&&!e.hidden',sel)
def point(sel,dx=0,dy=0):
    p=js("""const e=document.querySelector(arguments[0]),r=e.getBoundingClientRect(),x=Math.round(r.x+r.width*(.5+arguments[1])),y=Math.round(r.y+r.height*(.5+arguments[2])),hit=document.elementFromPoint(x,y); return {x,y,ok:e===hit||e.contains(hit),hit:hit?.id||hit?.className?.toString()}""",sel,dx,dy)
    check(p['ok'],f'{sel} blocked by {p}');return p['x'],p['y']
def camera_point():
    p=js("""for(const y of [.42,.34,.5,.28,.58])for(const x of [.65,.58,.72,.82]){let a=Math.round(innerWidth*x),b=Math.round(innerHeight*y);if(document.elementFromPoint(a,b)?.id==='view'&&document.elementFromPoint(a+42,b)?.id==='view')return [a,b]}return null""")
    check(p,'No right camera space');return p
# ChromeDriver resets has_touch_start at the beginning of each PerformActions
# call, so a separate pointerUp may be dropped. Use browser-native CDP input.
# Chromium's default implementation permits touchEnd with an explicit id
# (issue 569778218); verify this behavior in the actual browser before QA.
ids=['wheel','gas','look','brake']
points={}; active=set()
down={'type':'pointerDown'};up={'type':'pointerUp'}
def mov(p,ms=0):return {'type':'pointerMove','x':int(p[0]),'y':int(p[1]),'duration':ms}
def dispatch(typ,id=None):
    tp=[]
    if id is not None:
        x,y=points[id]
        tp=[{'id':11+ids.index(id),'x':x,'y':y,'radiusX':2,'radiusY':2,'force':.5}]
    d.execute_cdp_cmd('Input.dispatchTouchEvent',{'type':typ,'touchPoints':tp})
def actions(**seq):
    n=max(map(len,seq.values()))
    for i in range(n):
        for id in ids:
            arr=seq.get(id,[])
            if i>=len(arr):continue
            act=arr[i]; typ=act['type']
            if typ=='pointerMove':
                points[id]=(act['x'],act['y'])
                if id in active:dispatch('touchMove',id)
            elif typ=='pointerDown':
                check(id not in active,'native touch already held')
                dispatch('touchStart',id);active.add(id)
            elif typ=='pointerUp':
                check(id in active,'native touch not held')
                dispatch('touchEnd',id);active.remove(id)
def cancel_native():
    if active:
        try:dispatch('touchCancel')
        except Exception:
            # Real device rotation may already cancel the browser touch stream.
            # App clear() must pass before this is called.
            pass
    active.clear()
def instrument():
    js("""window.__mobileDown=[];window.__mobileEvents=[];
    const sel=e=>{const a=e.target.closest?.('#wheel109,[data-pedal],#view,#stick,#handbrake109');return a?(a.id?'#'+a.id:'[data-pedal='+a.dataset.pedal+']'):null};
    for(const type of ['pointerdown','pointerup','pointercancel','gotpointercapture','lostpointercapture','pointermove','touchstart','touchend','touchcancel'])document.addEventListener(type,e=>{
      const q={type:e.type,id:e.pointerId??null,kind:e.pointerType??null,x:e.clientX??null,y:e.clientY??null,trusted:e.isTrusted,sel:sel(e),changed:e.changedTouches?Array.from(e.changedTouches,t=>t.identifier):null,touches:e.touches?Array.from(e.touches,t=>t.identifier):null};
      if(type==='pointerdown'&&e.pointerType==='touch'&&q.sel)window.__mobileDown.push({id:q.id,sel:q.sel});
      window.__mobileEvents.push(q);if(window.__mobileEvents.length>250)window.__mobileEvents.shift()
    },true)""")
def calibrate():
    d.get('data:text/html,'+quote('<meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0;width:100vw;height:100vh;touch-action:none"><div id="view" style="width:100%;height:100%;touch-action:none"></div></body>'))
    instrument()
    actions(wheel=[mov((40,100)),down],gas=[mov((220,100)),down],look=[mov((150,260)),down])
    events=js('return window.__mobileEvents')
    downs=[e for e in events if e['type']=='pointerdown' and e['trusted'] and e['kind']=='touch']
    check(len(downs)==3 and len(set(e['id'] for e in downs))==3,f'native CDP 3-touch preflight failed: {events}')
    lookid=next(e['id'] for e in downs if e['y']==260)
    actions(look=[up])
    events=js('return window.__mobileEvents')
    ups=[e for e in events if e['type']=='pointerup' and e['trusted']]
    check(len(ups)==1 and ups[0]['id']==lookid,f'native CDP targeted partial release not supported: {events}')
    actions(wheel=[mov((50,110))],gas=[mov((230,110))])
    events=js('return window.__mobileEvents')
    check(all(any(e['type']=='pointermove' and e['trusted'] and e['id']==q['id'] for e in events) for q in downs if q['id']!=lookid),'native remaining touches do not move after partial lift')
    actions(wheel=[up],gas=[up])
    report['nativeCalibration']=js('return window.__mobileEvents')
    check(len([e for e in report['nativeCalibration'] if e['type']=='pointerup' and e['trusted']])==3,'native CDP remaining lifts not received')
def clear():
    s=state();check(s['joy']==[0,0] and not s['pads'] and s['drag'] is None and s['joystick'] is None and not s['brake'] and not s['held'] and not s['pressed'] and not s['captures'],f'input leaked {s}')
def audit_hud(mode):
    # Check every visible interactive HUD rectangle, not just centers of pedals.
    # Exclude inactive controls and modal contents (checked separately).
    result=js("""const selector='#brand,#tools button,nav button,#mini,#compass,#dash button,#ride,#greet7,#horn7,#rideAlong101,#wheel109,#handbrake109,[data-pedal],#stick,#steps9 button,#mabar109 > button,#quick5,#lift button,.zoom button';
    const items=Array.from(document.querySelectorAll(selector)).filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return !e.disabled&&!e.hidden&&r.width>0&&r.height>0&&s.display!=='none'&&s.visibility!=='hidden'&&s.pointerEvents!=='none'}).map(e=>({e,id:e.id?'#'+e.id:e.matches('#mabar109 > button')?'#mabar109 > button':'[data-pedal='+e.dataset.pedal+']',r:e.getBoundingClientRect()}));
    const overlaps=[],blocked=[],offscreen=[],attributionOverlap=[];
    const att=document.querySelector('#fusionAttribution108'),ar=att?.getBoundingClientRect(),attVisible=!!ar&&ar.width>0&&ar.height>0&&getComputedStyle(att).display!=='none';
    if(attVisible){if(ar.left<-1||ar.top<-1||ar.right>innerWidth+1||ar.bottom>innerHeight+1)offscreen.push('#fusionAttribution108');for(const a of items){const w=Math.min(ar.right,a.r.right)-Math.max(ar.left,a.r.left),h=Math.min(ar.bottom,a.r.bottom)-Math.max(ar.top,a.r.top);if(w>1.5&&h>1.5)attributionOverlap.push([a.id,Math.round(w*10)/10,Math.round(h*10)/10]);}}
    for(const a of items){const r=a.r;if(r.left<-1||r.top<-1||r.right>innerWidth+1||r.bottom>innerHeight+1)offscreen.push(a.id);
      // 5 interior points; clipping/overlays can hide edges despite center hits.
      for(const [fx,fy] of [[.5,.5],[.25,.5],[.75,.5],[.5,.25],[.5,.75]]){const x=r.left+r.width*fx,y=r.top+r.height*fy,h=document.elementFromPoint(x,y);if(h!==a.e&&!a.e.contains(h))blocked.push([a.id,fx,fy,h?.id||h?.tagName||null]);}
    }
    for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){const a=items[i],b=items[j];if(a.e.contains(b.e)||b.e.contains(a.e))continue;const w=Math.min(a.r.right,b.r.right)-Math.max(a.r.left,b.r.left),h=Math.min(a.r.bottom,b.r.bottom)-Math.max(a.r.top,b.r.top);if(w>1.5&&h>1.5)overlaps.push([a.id,b.id,Math.round(w*10)/10,Math.round(h*10)/10]);}
    return {rects:Object.fromEntries(items.map(a=>[a.id,[a.r.x,a.r.y,a.r.width,a.r.height]])),overlaps,blocked,offscreen,attributionOverlap,attribution:attVisible?{rect:[ar.x,ar.y,ar.width,ar.height],text:att.textContent}:null}""")
    # Store findings even in a failed run. The badge exists on local test server.
    key=mode+('-landscape' if js('return innerWidth>innerHeight') else '-portrait')
    report.setdefault('hudAudits',{})[key]=result
    check('#mabar109 > button' in result['rects'],f'Mabar badge missing: {key}')
    if mode in ('car','bike'):check('#ride' in result['rects'],f'Turun button missing: {key}')
    check(result['attribution'] and 'OpenStreetMap' in result['attribution']['text'] and 'ODbL' in result['attribution']['text'] and 'Copernicus' in result['attribution']['text'],f'Source attribution missing: {key}')
    check(not result['attributionOverlap'],f'Attribution overlaps interactive HUD {key}: {result}')
    check(not result['overlaps'] and not result['blocked'] and not result['offscreen'],f'HUD overlap/clipping {key}: {result}')
    return result['rects']
def layout(mode):
    sels={'car':['#wheel109','[data-pedal=gas]','[data-pedal=brake]','#handbrake109'],'bike':['#wheel109','[data-pedal=gas]','[data-pedal=brake]'],'walk':['#stick','#jump9']}[mode]
    for s in sels:
        check(vis(s),f'{mode}: {s} not visible');point(s)
    check(vis('#handbrake109')==(mode=='car'),'handbrake wrong vehicle')
    if mode=='walk': check(not vis('#wheel109') and not vis('[data-pedal=gas]'),'pedals leaked')
    else: check(not vis('#stick') and not vis('[data-pedal=left]'),'old controls leaked')
    return audit_hud(mode)
def rotate(w,h,angle,typ):
    d.execute_cdp_cmd('Emulation.setDeviceMetricsOverride',{'width':w,'height':h,'deviceScaleFactor':1,'mobile':True,'screenOrientation':{'type':typ,'angle':angle}})
try:
    report['browserVersion']=d.capabilities.get('browserVersion');report['driverVersion']=d.capabilities.get('chrome',{}).get('chromedriverVersion')
    calibrate()
    d.get(base+'?fusion=1');until('return typeof Mobile109!=="undefined"&&typeof enterGame==="function"')
    d.find_element(By.ID,'startGame').click();until('return !onHome&&ready105&&fusionActive108()&&Mobile109.active')
    instrument()
    until('return !!document.querySelector("#mabar109 > button")&&document.querySelector("#mabar109 > button").getBoundingClientRect().width>0')
    car=js("""for(const [x,z] of [[0,0],[-360,-138],[3210.8,1647]]){sourceStart108(x,z,false);if(spawn(4))return 'spawn'}const v=fleet.find(v=>!isBike9(v.type));if(v){board(v);return 'existing fleet'}return null""")
    check(car,'could not obtain existing car');report['carFixture']=car;until('return vehicle&&!isBike9(vehicle.type)&&Mobile109.active')
    report['portraitCarLayout']=layout('car');snap('01-car-portrait')
    w=point('#wheel109',.30);g=point('[data-pedal=gas]');c=camera_point()
    actions(wheel=[mov(w),down],gas=[mov(g),down]);until('return joy[0]>.15&&readPads81()[0]===1&&drag===null');mark('wheelGas')
    before=state()['aim']
    actions(look=[mov(c),down,mov((c[0]+42,c[1]),120)]);until('return drag!==null')
    s=state();check(abs(s['aim']-before)>.01 and s['joy'][0]>.15 and len(s['pads'])==1,'third touch did not independently aim')
    mark('threeTouches');snap('02-three-touches')
    lookid=state()['drag'][2]
    actions(look=[up]);until('return drag===null');s=state()
    check(js('return window.__mobileEvents.some(e=>e.type==="pointerup"&&e.trusted&&e.id===arguments[0])',lookid),'browser did not deliver native camera pointerup')
    check(s['joy'][0]>.15 and len(s['pads'])==1 and s['held'] and s['pressed'] and len(s['captures'])==2,'partial lift cleared other controls')
    mark('partialLookLift')
    h=point('#handbrake109');actions(brake=[mov(h),down]);until('return Mobile109.handbrake')
    mark('handbrakeHeld');actions(brake=[up]);until('return !Mobile109.handbrake')
    check(state()['joy'][0]>.15 and len(state()['pads'])==1,'handbrake release cleared other controls')
    c=camera_point();actions(look=[mov(c),down]);until('return drag!==null');mark('beforeRotate')
    rotate(844,390,90,'landscapePrimary')
    until('return innerWidth>innerHeight&&joy[0]===0&&fingers81.size===0&&drag===null');clear()
    mark('rotationCleared');snap('03-rotated-held')
    # Rotation can cancel the stream. Clear remote native touches only AFTER app reset assertion.
    cancel_native();clear()
    report['landscapeCarLayout']=layout('car');snap('04-car-landscape')
    w=point('#wheel109',-.30);g=point('[data-pedal=gas]')
    actions(wheel=[mov(w),down],gas=[mov(g),down]);until('return joy[0]<-.15&&readPads81()[0]===1');mark('freshAfterRotate')
    actions(wheel=[up]);until('return joy[0]===0');check(len(state()['pads'])==1,'wheel release cleared gas')
    actions(gas=[up]);until('return fingers81.size===0');clear()
    check(js('return !!(spawn(0)||(fleet.find(v=>isBike9(v.type))&&(board(fleet.find(v=>isBike9(v.type))),true)))'),'bike fixture missing')
    until('return vehicle&&isBike9(vehicle.type)');report['landscapeBikeLayout']=layout('bike');snap('05-bike-landscape')
    w=point('#wheel109',.30);g=point('[data-pedal=gas]')
    actions(wheel=[mov(w),down],gas=[mov(g),down]);until('return joy[0]>.15&&readPads81()[0]===1')
    js('park(false); updateUI()');until('return !vehicle');clear();cancel_native()
    report['landscapeWalkLayout']=layout('walk');snap('06-walk-landscape')
    p=point('#stick',0,-.30);actions(wheel=[mov(p),down]);until('return joy[1]<-.15&&joystick!==null')
    actions(wheel=[up]);clear();mark('walkFresh')
    rotate(390,844,0,'portraitPrimary');until('return innerHeight>innerWidth')
    report['portraitWalkLayout']=layout('walk');snap('07-walk-portrait')
    js('board(fleet.find(v=>isBike9(v.type)))');report['portraitBikeLayout']=layout('bike');snap('08-bike-portrait')
    # Current HTML places preference in panel6 (#clock6). Resolve if moved later.
    panel=js("return document.querySelector('#mobileStyle109').closest('.panel').id")
    d.find_element(By.ID,'help' if panel=='guide' else 'clock6').click()
    Select(d.find_element(By.ID,'mobileStyle109')).select_by_value('classic')
    until('return !Mobile109.active');d.find_element(By.CSS_SELECTOR,'.panel:not([hidden]) .close').click()
    check(vis('[data-pedal=left]') and not vis('#wheel109'),'classic controls missing');snap('09-source-classic')
    d.get(base);until('return typeof Mobile109!=="undefined"')
    d.find_element(By.ID,'startGame').click();until('return !onHome&&ready105&&!fusionSelected108')
    check(not js('return Mobile109.active'),'default legacy activated Modern');snap('10-default-legacy');report['pass']=True
finally:
    try: report['finalEvents']=js('return window.__mobileEvents||[]');report['final']=state();snap('final')
    except Exception: pass
    (out/'report.json').write_text(json.dumps(report,indent=2));d.quit()
