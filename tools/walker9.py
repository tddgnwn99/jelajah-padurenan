"""Generate the small, rigidly weighted GLB commuter in metres, facing +Z."""
import json,math,struct,gzip
from pathlib import Path
pi=math.pi
vertices=[];indices=[];colors=[];joints=[]
bones=[('Pelvis',-1,(0,.92,0)),('Chest',0,(0,.99,0)),('Head',1,(0,1.49,0))]
for s,name in [(-1,'L'),(1,'R')]:
 b=len(bones)
 bones.extend([(name+'Thigh',0,(s*.105,.91,0)),(name+'Calf',b,(s*.105,.5,0)),(name+'Shoe',b+1,(s*.105,.091,0)),(name+'Sleeve',1,(s*.204,1.366,0)),(name+'Elbow',b+3,(s*.234,1.058,0)),(name+'Hand',b+4,(s*.243,.788,.035))])
def rings(b,c,sections,n=10):
 for i,(y,x,z,w,d) in enumerate(sections):
  j=len(vertices)
  for k in range(n):
   a=k*2*pi/n
   vertices.append((x+w*math.cos(a),y,z+d*math.sin(a)))
   joints.append((b,0,0,0))
   l=.84+.13*math.cos(a+.7)+.065*i/len(sections)
   colors.append(tuple(min(255,round(((c>>t)&255)*l)) for t in (16,8,0))+(255,))
   if i:
    u=j+k;v=j+(k+1)%n
    indices.extend((u-n,u,v,v,v-n,u-n))
  if i in (0,len(sections)-1):
   for k in range(1,n-1):
    indices.extend((j,j+k,j+k+1) if i==0 else (j,j+k+1,j+k))
def oval(b,c,x,y,z,w,h,d,n=8,rows=5):
 rings(b,c,[(y-h*math.cos(a),x,z,w*math.sin(a),d*math.sin(a)) for a in [pi*(i+.07)/(rows+.14) for i in range(rows+1)]],n)
skin=0xd19268
ink=0x222135
pant=0x253651
green=0x138473
oval(0,pant,0,.9,0,.19,.13,.125)
rings(1,green,[(.895,0,0,.2,.149),(.94,0,0,.189,.146),(1.11,0,0,.165,.125),(1.31,0,.014,.211,.143),(1.39,0,0,.236,.113),(1.441,0,0,.111,.088)],14)
oval(1,skin,0,1.48,.003,.08,.12,.081)
oval(1,0x184c4e,0,1.44,0,.113,.025,.1)
oval(1,0x1e3849,0,1.21,-.147,.176,.221,.096,10)
oval(1,0x344962,0,1.157,-.216,.146,.109,.052,10)
oval(1,0xe5a943,0,1.19,-.267,.044,.018,.006)
rings(2,skin,[(1.489,0,.045,.073,.066),(1.54,0,.022,.126,.12),(1.65,0,.013,.143,.136),(1.72,0,0,.129,.131),(1.761,0,0,.086,.097)],14)
oval(2,0x35272a,0,1.68,-.039,.157,.138,.138,12)
oval(2,0x223448,0,1.749,.008,.164,.101,.162,12)
oval(2,0x1a464a,0,1.724,.135,.148,.018,.128,12)
oval(2,0xf1b845,0,1.787,.15,.027,.027,.009)
oval(2,0x874735,0,1.556,.143,.035,.008,.006)
for s,b in [(-1,3),(1,9)]:
 oval(2,skin,s*.136,1.606,0,.029,.039,.027)
 oval(2,ink,s*.057,1.623,.142,.013,.02,.01)
 oval(2,ink,s*.058,1.663,.139,.028,.007,.009)
 oval(1,ink,s*.141,1.313,.107,.027,.136,.037)
 x=s*.105
 rings(b,pant,[(.452,x,0,.079,.082),(.54,x,.005,.093,.098),(.81,x,-.01,.104,.119),(.941,x,0,.094,.108)])
 rings(b+1,0x30435d,[(.103,x,0,.069,.076),(.312,x,-.015,.083,.102),(.50,x,0,.087,.09),(.55,x,0,.066,.078)])
 rings(b+2,0xeee7d5,[(.013,x,.045,.086,.151),(.047,x,.045,.09,.155)])
 rings(b+2,0x333346,[(.045,x,.044,.089,.155),(.082,x,.043,.088,.15),(.133,x,-.017,.077,.091)])
 oval(b+2,0xe5b35f,x+s*.077,.082,.034,.014,.015,.062)
 x=.204*s
 rings(b+3,skin,[(1.02,x,0,.049,.049),(1.12,x,0,.062,.066),(1.33,x,0,.064,.066)],8)
 rings(b+3,green,[(1.147,x,0,.083,.084),(1.356,x,0,.091,.091),(1.394,x,0,.067,.068)],9)
 rings(b+4,skin,[(.773,.234*s,.03,.04,.041),(1.01,.234*s,0,.058,.059),(1.092,.234*s,0,.05,.051)],8)
 oval(b+5,skin,s*.243,.742,.035,.055,.082,.049)
 oval(b+5,skin,s*.21,.755,.071,.027,.046,.027)
buf=bytearray();views=[];acc=[]
def accessor(data,fmt,kind,ctype,**kw):
 off=len(buf)
 for row in data:buf.extend(struct.pack('<'+fmt,*row))
 views.append(dict(buffer=0,byteOffset=off,byteLength=len(buf)-off));buf.extend(bytes(-len(buf)%4))
 acc.append(dict(bufferView=len(views)-1,count=len(data),type=kind,componentType=ctype,**kw))
 return len(acc)-1
attrs=dict(POSITION=accessor(vertices,'3f','VEC3',5126,min=list(map(min,zip(*vertices))),max=list(map(max,zip(*vertices)))),JOINTS_0=accessor(joints,'4B','VEC4',5121),WEIGHTS_0=accessor([(255,0,0,0)]*len(joints),'4B','VEC4',5121,normalized=True),COLOR_0=accessor(colors,'4B','VEC4',5121,normalized=True))
ix=accessor([(i,) for i in indices],'H','SCALAR',5123)
ib=accessor([(1,0,0,0,0,1,0,0,0,0,1,0,-x,-y,-z,1) for _,_,(x,y,z) in bones],'16f','MAT4',5126)
nodes=[]
for i,(name,parent,p) in enumerate(bones):
 o=bones[parent][2] if parent>=0 else (0,0,0)
 nodes.append(dict(name=name,translation=[x-y for x,y in zip(p,o)]))
 if parent>=0:nodes[parent].setdefault('children',[]).append(i)
nodes.append(dict(mesh=0,skin=0))
g=dict(asset=dict(version='2.0'),buffers=[dict(byteLength=len(buf))],bufferViews=views,accessors=acc,meshes=[dict(primitives=[dict(attributes=attrs,indices=ix)])],skins=[dict(joints=list(range(len(bones))),skeleton=0,inverseBindMatrices=ib)],nodes=nodes,scenes=[dict(nodes=[0,len(bones)])],scene=0)
j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
blob=struct.pack('<4sIII4s',b'glTF',2,28+len(j)+len(buf),len(j),b'JSON')+j+struct.pack('<I4s',len(buf),b'BIN\0')+buf
out=Path(__file__).resolve().parents[1]/'docs'/'walker9.glb.gz'
out.write_bytes(gzip.compress(blob,mtime=0))
print(len(indices)//3,out.stat().st_size)
