#!/usr/bin/env python3
"""Browser acceptance for V10.9. Requires Selenium + Chrome/ChromeDriver.
Usage: python tools/test-mobile109-browser.py http://127.0.0.1:8000/index.html qa-mobile109
Game fixture uses original spawn/board API; inputs use native W3C touch actions."""
import sys, json, pathlib
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.remote.command import Command
from selenium.webdriver.support.ui import WebDriverWait, Select

opts=webdriver.ChromeOptions()
for x in ['--headless=new','--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--window-size=1200,1000']:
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
def mark(name): report[name]=state()
def vis(sel):
    return js('const e=document.querySelector(arguments[0]);return !!e&&e.getBoundingClientRect().width>0&&e.getBoundingClientRect().height>0&&getComputedStyle(e).display!=="none"&&!e.hidden',sel)
def point(sel,dx=0,dy=0):
    p=js("""const e=document.querySelector(arguments[0]),r=e.getBoundingClientRect(),x=Math.round(r.x+r.width*(.5+arguments[1])),y=Math.round(r.y+r.height*(.5+arguments[2])),hit=document.elementFromPoint(x,y); return {x,y,ok:e===hit||e.contains(hit),hit:hit?.id||hit?.className?.toString()}""",sel,dx,dy)
    check(p['ok'],f'{sel} blocked by {p}');return p['x'],p['y']
def camera_point():
    p=js("""for(const y of [.42,.34,.5,.28,.58])for(const x of [.65,.58,.72,.82]){let a=Math.round(innerWidth*x),b=Math.round(innerHeight*y);if(document.elementFromPoint(a,b)?.id==='view'&&document.elementFromPoint(a+42,b)?.id==='view')return [a,b]}return null""")
    check(p,'No right camera space');return p
ids=['wheel','gas','look','brake']
pause={'type':'pause','duration':0};down={'type':'pointerDown','button':0};up={'type':'pointerUp','button':0}
def mov(p,ms=0):return {'type':'pointerMove','origin':'viewport','x':int(p[0]),'y':int(p[1]),'duration':ms}
def actions(**seq):
    n=max(map(len,seq.values())); payload=[]
    for id in ids:
        arr=seq.get(id,[])
        payload.append({'type':'pointer','id':id,'parameters':{'pointerType':'touch'},'actions':arr+[pause]*(n-len(arr))})
    d.execute(Command.W3C_ACTIONS,{'actions':payload})
def clear():
    s=state();check(s['joy']==[0,0] and not s['pads'] and s['drag'] is None and s['joystick'] is None and not s['brake'] and not s['held'] and not s['pressed'] and not s['captures'],f'input leaked {s}')
def layout(mode):
    sels={'car':['#wheel109','[data-pedal=gas]','[data-pedal=brake]','#handbrake109'],'bike':['#wheel109','[data-pedal=gas]','[data-pedal=brake]'],'walk':['#stick','#jump9']}[mode]
    for s in sels:
        check(vis(s),f'{mode}: {s} not visible');point(s)
    check(vis('#handbrake109')==(mode=='car'),'handbrake wrong vehicle')
    if mode=='walk': check(not vis('#wheel109') and not vis('[data-pedal=gas]'),'pedals leaked')
    else: check(not vis('#stick') and not vis('[data-pedal=left]'),'old controls leaked')
    return js('return Object.fromEntries(arguments[0].map(s=>{const r=document.querySelector(s).getBoundingClientRect();return [s,[r.x,r.y,r.width,r.height]]}))',sels)
def rotate(w,h,angle,typ):
    d.execute_cdp_cmd('Emulation.setDeviceMetricsOverride',{'width':w,'height':h,'deviceScaleFactor':1,'mobile':True,'screenOrientation':{'type':typ,'angle':angle}})
try:
    d.get(base+'?fusion=1');until('return typeof Mobile109!=="undefined"&&typeof enterGame==="function"')
    d.find_element(By.ID,'startGame').click();until('return !onHome&&ready105&&fusionActive108()&&Mobile109.active')
    js("""window.__mobileDown=[]; document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){const a=e.target.closest('#wheel109,[data-pedal],#view,#stick,#handbrake109');if(a)window.__mobileDown.push({id:e.pointerId,sel:a.id?'#'+a.id:'[data-pedal='+a.dataset.pedal+']'})}},true)""")
    car=js("""for(const [x,z] of [[0,0],[-360,-138],[3210.8,1647]]){sourceStart108(x,z,false);if(spawn(4))return 'spawn'}const v=fleet.find(v=>!isBike9(v.type));if(v){board(v);return 'existing fleet'}return null""")
    check(car,'could not obtain existing car');report['carFixture']=car;until('return vehicle&&!isBike9(vehicle.type)&&Mobile109.active')
    report['portraitCarLayout']=layout('car');snap('01-car-portrait')
    w=point('#wheel109',.30);g=point('[data-pedal=gas]');c=camera_point()
    actions(wheel=[mov(w),down],gas=[mov(g),down]);until('return joy[0]>.15&&readPads81()[0]===1&&drag===null');mark('wheelGas')
    before=state()['aim']
    actions(look=[mov(c),down,mov((c[0]+42,c[1]),120)]);until('return drag!==null')
    s=state();check(abs(s['aim']-before)>.01 and s['joy'][0]>.15 and len(s['pads'])==1,'third touch did not independently aim')
    mark('threeTouches');snap('02-three-touches')
    actions(look=[up]);until('return drag===null');s=state()
    check(s['joy'][0]>.15 and len(s['pads'])==1 and s['held'] and s['pressed'],'partial lift cleared other controls')
    mark('partialLookLift')
    h=point('#handbrake109');actions(brake=[mov(h),down]);until('return Mobile109.handbrake')
    mark('handbrakeHeld');actions(brake=[up]);until('return !Mobile109.handbrake')
    check(state()['joy'][0]>.15 and len(state()['pads'])==1,'handbrake release cleared other controls')
    c=camera_point();actions(look=[mov(c),down]);until('return drag!==null');mark('beforeRotate')
    rotate(844,390,90,'landscapePrimary')
    until('return innerWidth>innerHeight&&joy[0]===0&&fingers81.size===0&&drag===null');clear()
    mark('rotationCleared');snap('03-rotated-held')
    # Rotation can cancel the stream. Clear remote W3C sources only AFTER app reset assertion.
    d.execute(Command.W3C_CLEAR_ACTIONS,{});clear()
    report['landscapeCarLayout']=layout('car');snap('04-car-landscape')
    w=point('#wheel109',-.30);g=point('[data-pedal=gas]')
    actions(wheel=[mov(w),down],gas=[mov(g),down]);until('return joy[0]<-.15&&readPads81()[0]===1');mark('freshAfterRotate')
    actions(wheel=[up]);until('return joy[0]===0');check(len(state()['pads'])==1,'wheel release cleared gas')
    actions(gas=[up]);until('return fingers81.size===0');clear()
    check(js('return !!(spawn(0)||(fleet.find(v=>isBike9(v.type))&&(board(fleet.find(v=>isBike9(v.type))),true)))'),'bike fixture missing')
    until('return vehicle&&isBike9(vehicle.type)');report['landscapeBikeLayout']=layout('bike');snap('05-bike-landscape')
    w=point('#wheel109',.30);g=point('[data-pedal=gas]')
    actions(wheel=[mov(w),down],gas=[mov(g),down]);until('return joy[0]>.15&&readPads81()[0]===1')
    js('park(false); updateUI()');until('return !vehicle');clear();d.execute(Command.W3C_CLEAR_ACTIONS,{})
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
    try: report['final']=state();snap('final')
    except Exception: pass
    (out/'report.json').write_text(json.dumps(report,indent=2));d.quit()
