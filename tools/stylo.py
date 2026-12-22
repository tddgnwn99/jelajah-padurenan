"""Build original metre-scale GLB meshes. Requires Python 3 and numpy.
Coordinates: right, up, back. _STYLE contains finish and articulation IDs.
The GLB default scene contains only the highest level in each file.
"""
import json, gzip, struct
from pathlib import Path
from math import sin,cos,pi,copysign
import numpy as np
root=Path(__file__).resolve().parents[1]/'docs'
tau=2*pi
def norm(x):
    return x/np.maximum(np.linalg.norm(x,axis=-1,keepdims=True),1e-12)
def squash(x,n):return copysign(abs(x)**n,x)
# finishes 1 paint, 2 chrome, 3 rim, 4 headlamp, 5 brake, 6 LCD, 7+8 indicators
paint=(0xf3e2c6,1);silver=(0xb5c1c8,2);gold=(0xb18750,3);lamp=(0xc3dbdf,4)
red=(0xbe1d2a,5);screen=(0x516191,6)
rubber=0x242429;jet=0x14151b;trim=0x42312a;pad=0x744b38;leather=0xa76542;steel=0x51535a
def add(points,faces,c):
    p=np.asarray(points,float).reshape(-1,3)
    f=np.asarray(faces,np.int32)
    cross=np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])
    ok=np.linalg.norm(cross,axis=1)>1e-10
    cross=norm(cross[ok]);f=f[ok]
    normals=np.zeros_like(p)
    for j in range(3):np.add.at(normals,f[:,j],cross)
    normals=norm(normals)
    normals[np.linalg.norm(normals,axis=1)<.5]=[0,1,0]
    col,kind=c if isinstance(c,tuple) else (c,0)
    rgb=np.array([col>>16,col>>8&255,col&255])/255
    # Bake soft contact darkening under the saddle and on the underside.
    ao=1-.15*np.clip(-normals[:,1],0,1)
    if kind==1:
        ao-=.12*np.exp(-((p[:,1]-.635)/.036)**2)*np.clip(p[:,2]*6,0,1)
    colors=np.maximum(1,np.rint((rgb*ao[:,None])**2.2*255)).astype('u1')
    mesh.append((p,normals,colors,np.tile([kind,part],(len(p),1)),f))
def skin(rings,c,closed=False,cap=True,reverse=False):
    a=np.array(rings); n,m=a.shape[:2];f=[]
    for i in range(n if closed else n-1):
        for j in range(m):
            q=(j+1)%m;k=(i+1)%n
            f.extend([(i*m+j,i*m+q,k*m+j),(i*m+q,k*m+q,k*m+j)])
    if cap and not closed:
        for j in range(1,m-1):
            h=(n-1)*m;f.extend([(0,j+1,j),(h,h+j,h+j+1)])
    if reverse:f=[(x,z,y) for x,y,z in f]
    add(a,f,c)
def loft(rows,c,p=.72,x=0,vertical=False,count=None):
    # [longitudinal station, lower, upper, half width], or [height, front, back, half width]
    n=count or N
    rings=[]
    for z,b,t,w in rows:
        r=[]
        for i in range(n):
            a=i*tau/n;u=x+w*squash(cos(a),p);v=(b+t)/2+(t-b)*.5*squash(sin(a),p)
            r.append((u,z,v) if vertical else (u,v,z))
        rings.append(r)
    skin(rings,c,reverse=vertical)
def tube(a,b,r,c,s=None,n=None):
    a=np.array(a);b=np.array(b);d=norm(b-a);u=norm(np.cross([1,0,0] if abs(d[0])<.8 else [0,1,0],d))
    v=np.cross(d,u);m=n or K
    ring=np.cos(np.arange(m)*tau/m)[:,None]*u+np.sin(np.arange(m)*tau/m)[:,None]*v
    skin([a+ring*r,b+ring*(r if s==None else s)],c)
def line(pts,r,c,n=None):
    pts=np.array(pts);rings=[]
    if len(pts)==2:return tube(*pts,r,c,n=n)
    m=n or K
    for i,pos in enumerate(pts):
        d=norm(pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)])
        if i==0:u=np.cross([1,0,0] if abs(d[0])<.8 else [0,1,0],d)
        v=norm(np.cross(d,u));u=np.cross(v,d)
        rings.append(pos+r*(np.cos(np.arange(m)*tau/m)[:,None]*u+np.sin(np.arange(m)*tau/m)[:,None]*v))
    skin(rings,c)
def box(x,y,z,w,h,l,c):
    loft([(z-l/2,y-h/2,y+h/2,w/2),(z+l/2,y-h/2,y+h/2,w/2)],c,.13,x,count=8)
def wheel(front):
    global part
    part=2 if front else 3
    z=-.6375 if front else .6375
    R=.2514 if front else .2564; w=.055 if front else .065
    count=[10,10,26,36,48][level]
    def ring(profile,c):
        skin([[(x,R+cos(a*tau/count)*r,z+sin(a*tau/count)*r) for a in range(count)] for x,r in profile],c,True)
    if level==0:
        tube((-w,R,z),(w,R,z),R,rubber,n=10)
        for s in [-1,1]:tube((s*w,R,z),(s*(w+.005),R,z),.154,gold,n=8)
        return
    profile=[(-.8*w,.154),(-w,.205),(-w*.62,R-.008),(0,R),(.62*w,R-.008),(w,.205),(.8*w,.154)]
    if level==1:profile=[(-w,.151),(-.8*w,R),(.8*w,R),(w,.151)]
    ring(profile,rubber)
    ring([(-.82*w,.137),(-.91*w,.161),(.91*w,.161),(.82*w,.137)],gold)
    if level>=3:
        for s in (-1,1):
            ring([(s*w*.95,.16),(s*w*.97,.164),(s*w*.95,.167)],jet)
            if level==4:
                for i in range(26):
                    a=tau*i/26
                    line([(x*s*w,R+r*cos(a+t),z+r*sin(a+t)) for x,r,t in [(.07,R,0),(.58,R-.006,.066),(.86,R-.025,.11)]],.00175,jet,3)
    tube((-.067,R,z),(.064,R,z),.041,gold,n=count//2)
    for i in range(10 if level>=2 else 5):
        a=tau*i/(10 if level>=2 else 5)
        b=a+.18
        tube((0,R+.029*cos(a),z+.029*sin(a)),(0,R+.146*cos(b),z+.146*sin(b)),.016,gold,.009,n=K)
    if level>=2:
        X=-.058 if front else .058
        ring([(X-.002,.072),(X-.002,.111),(X+.002,.111),(X+.002,.072)],silver)
        for i in range(5):
            a=tau*i/5
            tube((X,R,z),(X,R+.09*cos(a),z+.09*sin(a)),.012,steel,n=5)
        if level>=3:
            for i in range(18 if level==3 else 30):
                a=tau*i/(18 if level==3 else 30)
                tube((X-.003,R+.1*cos(a),z+.1*sin(a)),(X+.003,R+.1*cos(a),z+.1*sin(a)),.004,jet,n=4)
def model(l):
    global level,part,N,K,mesh
    level=l;part=0;mesh=[];N=[6,8,12,20,32][l];K=[3,4,5,8,12][l]
    wheel(True);wheel(False);part=0
    if l==0:
        loft([(-.41,.17,.27,.155),(.27,.17,.29,.18),(.39,.3,.55,.205)],paint)
        loft([(0,.25,.67,.15),(.34,.3,.756,.21),(.56,.557,.75,.215),(.88,.62,.665,.11)],paint)
        loft([(.16,-.428,-.32,.141),(.615,-.63,-.393,.238),(.968,-.431,-.32,.125)],paint,vertical=True)
        loft([(-.049,.662,.762,.13),(.41,.704,.819,.196),(.743,.727,.801,.144)],leather)
        part=1
        loft([(-.838,.46,.542,.07),(-.63,.465,.593,.112),(-.46,.431,.516,.076)],paint)
        loft([(-.501,.983,1.125,.114),(-.26,.97,1.062,.151)],paint)
        tube((-.338,1.014,-.32),(.338,1.014,-.32),.02,trim)
        tube((0,.247,-.63),(0,.538,-.502),.038,silver)
        return mesh
    # Step-through chassis, raised tail sweeping above the tyre.
    loft([(-.46,.18,.33,.142),(-.34,.15,.247,.183),(-.1,.156,.256,.195),(.14,.17,.29,.206),(.27,.193,.41,.207),(.42,.26,.495,.188)],paint,.47)
    loft([(-.076,.63,.677,.072),(-.015,.476,.663,.156),(.023,.25,.665,.175),(.14,.246,.678,.202),(.29,.273,.735,.219),(.419,.417,.768,.229),(.51,.548,.74,.219),(.712,.602,.726,.188),(.836,.602,.688,.156),(.884,.607,.649,.103)],paint,.71)
    # Sculpted leg shield with a narrower lower bow over the mudguard.
    loft([(.165,-.411,-.289,.157),(.28,-.46,-.316,.179),(.456,-.521,-.361,.207),(.573,-.609,-.385,.225),(.644,-.649,-.376,.232),(.703,-.613,-.361,.233),(.826,-.538,-.319,.219),(.934,-.456,-.304,.168),(.978,-.391,-.318,.09)],paint,.65,vertical=True)
    loft([(-.062,.652,.694,.066),(-.041,.63,.735,.126),(.058,.637,.767,.164),(.17,.644,.769,.175),(.273,.663,.773,.185),(.364,.711,.801,.201),(.46,.721,.826,.203),(.663,.708,.825,.174),(.747,.721,.802,.13),(.764,.744,.775,.073)],leather,.64)
    part=1
    loft([(-.875,.465,.472,.028),(-.804,.481,.541,.081),(-.711,.489,.588,.098),(-.632,.483,.603,.104),(-.541,.454,.574,.1),(-.473,.415,.518,.081)],paint,.89)
    loft([(-.495,.988,1.12,.092),(-.452,.955,1.132,.123),(-.357,.941,1.131,.146),(-.284,.963,1.1,.161),(-.245,.997,1.069,.131)],paint,.63)
    loft([(-.518,.975,1.124,.099),(-.481,.968,1.129,.105)],silver,.58)
    loft([(-.528,.991,1.11,.083),(-.517,.984,1.116,.092)],lamp,.58)
    for s in [-1,1]:
        tube((s*.075,.242,-.645),(s*.075,.628,-.476),.022,steel)
        tube((s*.12,1.023,-.322),(s*.347,1.004,-.251),.018,pad)
    box(0,1.048,-.531,.176,.013,.007,steel)
    for s in [-1,1]:
        if l>1:tube((s*.08,.249,-.637),(s*.08,.429,-.558),.026,silver)
        if l>1:tube((s*.122,1.027,-.32),(s*.221,1.012,-.289),.037,jet,.029)
        line([(s*.172,1.042,-.321),(s*.188,1.139,-.331),(s*.27,1.211,-.357)],.007,silver)
        tube((s*.274,1.218,-.363),(s*.274,1.218,-.34),.055,paint,.063,n=N)
        tube((s*.274,1.218,-.339),(s*.274,1.218,-.335),.058,(0x7299a3,2),n=N)
        if l>=2:
            tube((s*.338,1.004,-.251),(s*.353,1.004,-.251),.02,jet)
            line([(s*.157,1.007,-.332),(s*.207,.992,-.361),(s*.31,.992,-.337),(s*.326,.996,-.34)],.006,silver)
            tube((s*.086,.253,-.636),(s*.116,.253,-.636),.014,steel)
    # Cockpit pod and tilted LCD, facing the rider.
    loft([(-.408,1.035,1.131,.104),(-.319,.986,1.128,.136),(-.197,.978,1.078,.147),(-.153,.99,1.036,.108)],paint,.59)
    def lcd(w,d,y,c,power):
        # Tilted screen with a projecting bezel, surface facing back/up.
        def ring(scale,h):
            return [(w*scale*squash(cos(tau*i/N),power),y+h-.72*z,-.242+z) for i in range(N)
                    for z in [scale*d*squash(sin(tau*i/N),power)]]
        skin([ring(1,-.014),ring(.96,0),ring(.85,.002)],c,reverse=True)
    if l>=2:
        lcd(.142,.091,1.094,silver,.64)
        lcd(.133,.081,1.098,jet,.54)
        lcd(.08,.059,1.103,screen,.35)
    if l>=2:
        for s in [-1,1]:
            for i in range(3):
                z=-.28+.035*i
                tube((s*.098,1.1-.72*(z+.242),z),(s*.098,1.108-.72*(z+.242),z+.003),.005,[0xe4a238,0x8fe4aa,0x699cde][i],n=5)
        for i in range(11):
            x=-.056+.011*i
            tube((x,1.142,-.286),(x+.009,1.142,-.286),.002,0xc3dfec,n=4)
    part=0
    loft([(-.386,.203,.249,.173),(-.24,.23,.255,.193),(-.045,.231,.269,.197),(.125,.242,.294,.205)],pad,.32)
    loft([(-.35,.151,.18,.155),(.106,.16,.215,.182),(.33,.18,.251,.17)],jet,.51)
    loft([(.207,.238,.371,.155),(.438,.174,.415,.154),(.633,.186,.376,.079)],steel)
    # Exhaust on right, CVT housing on left.
    loft([(.39,.194,.279,.035),(.49,.168,.293,.083),(.748,.183,.337,.085),(.881,.228,.349,.069),(.9,.245,.317,.047)],rubber,.78,.161)
    loft([(.235,.205,.372,.049),(.327,.159,.39,.071),(.56,.177,.339,.057),(.694,.172,.339,.064),(.75,.211,.297,.035)],steel,.68,-.136)
    loft([(.55,.501,.547,.08),(.835,.47,.6,.084),(.976,.332,.381,.072),(.997,.292,.323,.055)],jet,.6)
    # tail light
    loft([(.795,.607,.688,.163),(.882,.613,.679,.146),(.896,.623,.67,.119)],red,.54)
    if l==1:return mesh
    for s in [-1,1]:
        line([(s*.179,.73,.535),(s*.167,.776,.704),(s*.124,.79,.813),(0,.79,.85)],.014,silver)
        line([(0,.665,-.652),(s*.102,.678,-.624),(s*.187,.702,-.571),(s*.2,.757,-.529)],.035,jet)
        line([(s*.066,.638,-.686),(s*.106,.645,-.665),(s*.179,.667,-.619),(s*.191,.679,-.615),(s*.216,.742,-.574),(s*.204,.754,-.58),(s*.154,.753,-.603),(s*.141,.743,-.612)],.012,lamp)
        if l>=2:
            line([(s*.154,.733,-.593),(s*.204,.735,-.566)],.011,(0xb2a598,7 if s<0 else 8))
            line([(s*.074,.637,-.655),(s*.069,.735,-.599),(s*.066,.84,-.524),(s*.071,.937,-.458)],.002,(0xb9a886,1))
            line([(s*.151,.94,-.376),(s*.196,.836,-.393),(s*.215,.697,-.428),(s*.211,.602,-.465),(s*.181,.313,-.381)],.004,silver)
            # Side inlay, passenger peg and crease
            # Recess below the bright side trim.
            loft([(.104,.397,.446,.008),(.179,.319,.49,.026),(.246,.38,.521,.022),(.299,.479,.521,.015)],trim,.55,s*.214)
            line([(s*.191,.26,-.31),(s*.198,.266,-.052),(s*.219,.304,.144),(s*.227,.4,.213),(s*.238,.529,.309),(s*.223,.512,.214),(s*.213,.473,.13)],.022,pad)
            line([(s*.192,.233,-.29),(s*.208,.256,.009),(s*.228,.303,.156),(s*.242,.412,.256),(s*.246,.544,.337),(s*.242,.526,.215),(s*.238,.481,.13)],.009,silver)
            line([(s*.207,.638,.181),(s*.224,.688,.313),(s*.217,.713,.454),(s*.193,.712,.658),(s*.14,.677,.83)],.007,(0xe2cfab,1))
            line([(s*.145,.639,-.023),(s*.18,.64,.108),(s*.188,.667,.267),(s*.179,.727,.435)],.006,trim)
            tube((s*.202,.307,.303),(s*.21,.4,.405),.015,silver)
            tube((s*.114,.274,.654),(s*.114,.605,.56),.026,jet)
            line([(s*.122,.651,.9),(s*.156,.651,.868),(s*.174,.659,.79)],.016,(0xe4b983,7 if s<0 else 8))
    # Black undertray, plate and integrated red lens.
    box(0,.421,.959,.235,.101,.013,jet)
    box(0,.353,.982,.086,.019,.014,red)
    line([(-.139,.667,.888),(0,.677,.899),(.139,.667,.888)],.005,silver)
    line([(-.132,.64,.894),(-.078,.631,.898),(0,.63,.901),(.078,.631,.898),(.132,.64,.894)],.006,(0xf54a40,5))
    tube((.161,.286,.89),(.161,.289,.917),.033,jet)
    loft([(.465,.232,.266,.012),(.55,.209,.298,.026),(.795,.24,.333,.022),(.845,.256,.328,.011)],steel,.63,.232)
    # Recessed front storage and knee pad
    loft([(-.389,.313,.904,.145),(-.349,.36,.899,.169),(-.313,.47,.865,.145),(-.301,.66,.815,.126)],trim,.55)
    for s in (-1,1):
        box(.084*s,.756,-.293,.101,.037,.021,jet)
        tube((.11*s,.908,-.357),(.12*s,.982,-.335),.012,steel)
    part=4
    line([(-.14,.205,.104),(-.233,.027,.229),(-.256,.024,.23)],.012,steel)
    part=0
    if l>=3:
        for i in range(11):
            tube((-.157,.249,.27+i*.014),(-.21,.234,.275+i*.014),.006,rubber,n=5)
        for s in [-1,1]:
            for i in range(5):
                tube((s*(.045+i*.022),.259,-.264),(s*(.045+i*.022),.275,-.016),.003,trim,n=4)
            for i in range(4):
                tube((s*.176,.213,.314+i*.026),(s*.177,.298,.25+i*.026),.006,jet,n=4)
            line([(s*.166,.765,.263),(s*.198,.787,.385),(s*.203,.792,.476),(s*.18,.793,.63),(s*.13,.781,.732)],.0025,0xd49866,4)
            # Chrome badge and side accents
            for i in range(5):
                tube((s*(.203-.004*i),.642,.594+i*.018),(s*(.203-.004*i),.661,.58+i*.018),.004,gold,n=4)
            for z in (.558,.78):
                tube((s*.201,.25,z),(s*.258,.26+(z-.558)*.11,z),.007,silver)
            for i in range(3):
                line([(s*.008,.648+i*.012,-.688),(s*.1,.663+i*.012,-.659),(s*.149,.68+i*.012,-.627)],.0035,steel,4)
        for i,mask in enumerate([124,6,91,63,125,119]):
            for j,(x,y,w,h) in enumerate([(0,2,2,0),(1,1,0,2),(1,-1,0,2),(0,-2,2,0),(-1,-1,0,2),(-1,1,0,2),(0,0,2,0)]):
                if mask&(1<<j):box((i-2.5)*.032+x*.01,.423+y*.011,.968,w*.01+.004,h*.011+.004,.002,0xe7e6d8)
        loft([(.354,.372,.453,.031),(.49,.363,.489,.061),(.734,.381,.472,.041)],rubber,.63,-.133)
        part=1
        for i in range(7):
            box((i-3)*.019,1.078,-.53,.006,.032,.004,0xecfafe)
        for s in [-1,1]:
            for i in range(5 if l==3 else 12):
                x=s*(.243+.097*i/(5 if l==3 else 12));z=-.32+.31*(abs(x)-.12)
                tube((x,1.011,z),(x+s*.002,1.011,z),.019,trim,n=8)
    return mesh

def export(name,levels,builder=model,title='Stylo'):
    binary=bytearray()
    doc={'asset':{'version':'2.0','generator':'Padurenan V10.1'},'scene':0,'scenes':[{'nodes':[0]}],
         'materials':[{'doubleSided':True,'pbrMetallicRoughness':{'metallicFactor':.12,'roughnessFactor':.43}}],
         'nodes':[],'meshes':[],'accessors':[],'bufferViews':[]}
    def put(arr,kind,fmt,normalized=False):
        start=len(binary);binary.extend(arr.tobytes());end=len(binary)
        binary.extend(b'\0'*(-end%4))
        i=len(doc['bufferViews'])
        view={'buffer':0,'byteOffset':start,'byteLength':end-start}
        # All vertex attributes have a four-byte aligned stride.
        doc['bufferViews'].append(view)
        a={'bufferView':i,'count':len(arr),'componentType':fmt,'type':kind}
        if fmt==5126:
            a.update(min=arr.min(axis=0).tolist(),max=arr.max(axis=0).tolist())
        if normalized:a['normalized']=True
        doc['accessors'].append(a)
        return i
    for i,level in enumerate(levels):
        parts=builder(level)
        pos,n,color,attr=(np.concatenate([m[k] for m in parts]) for k in range(4))
        offset=0;faces=[]
        for xyz,_,_,_,f in parts:
            faces.append(f+offset);offset+=len(xyz)
        assert offset<65536 and np.isfinite(pos).all()
        f=np.concatenate(faces).astype('<u2')
        attrs={'POSITION':put(pos.round(5).astype('<f4'),'VEC3',5126),
               'NORMAL':put(n.astype('<f4'),'VEC3',5126),
               'COLOR_0':put(np.column_stack((color,np.full(len(n),255,'u1'))),'VEC4',5121,True),
               '_STYLE':put(np.column_stack((attr,np.zeros_like(attr))).astype('u1'),'VEC4',5121)}
        doc['nodes'].append({'name':title+' L'+str(level),'mesh':i})
        doc['meshes'].append({'name':title+' L'+str(level),'extras':{'lod':level},
                              'primitives':[{'attributes':attrs,'indices':put(f.flatten(),'SCALAR',5123),'material':0}]})
        print(level,len(pos),len(f),'triangles',pos.min(axis=0),pos.max(axis=0))
    doc['buffers']=[{'byteLength':len(binary)}]
    j=json.dumps(doc,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    data=struct.pack('<4sIII4s',b'glTF',2,len(binary)+len(j)+28,len(j),b'JSON')+j+struct.pack('<I4s',len(binary),b'BIN\0')+binary
    out=gzip.compress(data,compresslevel=9,mtime=0)
    (root/(name+'.glb.gz')).write_bytes(out)
    print(name,len(out),'bytes')
if __name__=='__main__':
    export('stylo8',[3,2,1,0])
    export('studio8',[4])
