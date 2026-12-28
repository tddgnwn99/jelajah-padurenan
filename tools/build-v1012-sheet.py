#!/usr/bin/env python3
"""Build unaltered screenshot contact sheets + paired diagnostics (Pillow).
Usage: python build-v1012-sheet.py QA_DIR [QA_DIR_FOR_OTHER_QUALITY ...]
Only screenshots that exist are used; all missing pairs are labelled. It does
not grade geographic accuracy or claim FPS on a physical phone.
"""
import pathlib,sys,json,math
from PIL import Image,ImageDraw,ImageFont
roots=[pathlib.Path(s) for s in sys.argv[1:]]
if not roots: raise SystemExit('provide QA dirs')
rows={}
for root in roots:
 r=root/'report.json'
 if not r.exists():continue
 for v in json.loads(r.read_text())['views']:
  key=v['q'],v['id'],v['stage']
  file=root/f'{v["stage"]}-{v["q"]}-{v["id"]}.jpg'
  if file.exists():rows[key]=(v,file)
views=['rumah-hijau','k-teknik-road','saung-jemuran','feeder-simpang','feeder-south','teras-jemuran','vida-control']
cols=['classic','baseline','candidate'];labels=['V10.7 · authored reference','V10.11 · exact baseline','V10.12 · candidate']
f='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf';fb='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(size,bold=False):
 try:return ImageFont.truetype(fb if bold else f,size)
 except OSError:return ImageFont.load_default()
qa=[]
for q in ('eco','mid'):
 existing=[id for id in views if any((q,id,s) in rows for s in cols)]
 if not existing:continue
 W=1800; H=130+360*len(existing); canvas=Image.new('RGB',(W,H),'#19252b');d=ImageDraw.Draw(canvas)
 d.text((30,20),'PADURENAN REIMAGINED · SAME-VIEW REVIEW',fill='#fff9ed',font=font(34,True))
 d.text((32,64),f'Preset {q.upper()} · Actual Chromium screenshot · V10.7 coordinates may differ · not phone FPS',fill='#bdcfc8',font=font(20))
 for k,l in enumerate(labels): d.text((30+590*k,96),l,font=font(22,True),fill='#fff9ed')
 for j,id in enumerate(existing):
  y=138+j*360
  for k,stage in enumerate(cols):
   x=30+k*590;entry=rows.get((q,id,stage))
   if not entry:d.text((x,y+110),'SHOT NOT AVAILABLE',font=font(23,True),fill='#ffd28c');continue
   v,p=entry;im=Image.open(p).convert('RGB');im.thumbnail((560,260));canvas.paste(im,(x+(560-im.width)//2,y+36));d.text((x,y),id.replace('-',' ').upper(),font=font(18,True),fill='#fff9ed')
   lin=f'xyz {v["x"]:.2f}, {v["y"]:.2f}, {v["z"]:.2f} | yaw {v["yaw"]:.2f}'
   d.text((x,y+302),lin,font=font(16),fill='#bdcfc8')
   d.text((x,y+326),f'{v["medianTriangles"]:,.0f} triangles | {v["medianCalls"]:,.0f} draws | {v["medianSubmitMs"]:.2f}ms submit',font=font(15),fill='#bdcfc8')
  a=rows.get((q,id,'baseline'));b=rows.get((q,id,'candidate'));c=rows.get((q,id,'classic'))
  if a and b:
   a=a[0];b=b[0];qa.append({'preset':q,'view':id,'sourceCameraDelta':math.hypot(a['x']-b['x'],a['z']-b['z']),'authoredCameraDelta':math.hypot(a['x']-c[0]['x'],a['z']-c[0]['z']) if c else None,'triangleChangePercent':100*(b['medianTriangles']/max(1,a['medianTriangles'])-1),'drawChange':b['medianCalls']-a['medianCalls']})
 canvas.save(roots[0]/f'v1012-matched-{q}.jpg',quality=93)
(roots[0]/'paired-diagnostics.json').write_text(json.dumps(qa,indent=2))
