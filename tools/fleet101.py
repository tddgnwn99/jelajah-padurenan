"""Original vehicle models, metres, +X rider right, -Z forward. See VEHICLES.md."""
from math import pi, cos, sin
import stylo as g
from stylo import loft, box, tube, line, skin, add, rubber, silver, lamp, red, steel, jet, paint
window=0x273c4e
edge=0x101620
belt=0x383a40
trim=0x6c7984
alloy=(0x969ea6,3)
smoke=0x304252
tan=0xb78f58
# front axle, rear axle, radius, track half width, front, tail, half width, roof
dims={
1:(-.655,.655,.303,0,-.96,1,.35,1.1),
2:(-1.346,.859,.291,.789,-2.097,2.097,.83,1.87),
3:(-1.16,1.10,.284,.737,-1.89,1.89,.79,1.91),
4:(-1.206,1.199,.293,.792,-1.905,1.905,.84,1.485),
5:(-1.91,1.45,.365,.961,-3,3,1.0,2.17),
6:(-.628,.628,.263,0,-.897,.91,.335,1.05),
7:(-.67,.67,.278,0,-.965,.97,.367,1.19),
8:(-1.39,1.36,.314,.818,-2.198,2.198,.865,1.7)}
names=['stylo','sport','carry','angkot','brio','canter','beat','nmax','avanza']
def lens(s):return (0x9b6942,7 if s<0 else 8)
def sheet(points,c):
    add(points,[(0,n,n+1) for n in range(1,len(points)-1)],c)
def tyre(x,z,r,front):
    g.part=(2 if x<=0 else 4) if front else 3
    bike=x==0
    w=(.048 if front else .064) if bike else (.105 if V==5 else .092)
    n=[8,12,20][L]
    def ring(profile,c):
        skin([[(x+u*w,r+h*r*cos(j*2*pi/n),z+h*r*sin(j*2*pi/n)) for j in range(n)] for u,h in profile],c,True)
    if not L:tube((x-w,r,z),(x+w,r,z),r,rubber,n=8)
    else:
        ring([(-1,.64),(-1,.84),(-.57,1),(.57,1),(1,.84),(1,.64)],rubber)
        ring([(-.99,.575),(-1.02,.68),(1.02,.68),(.99,.575)],alloy)
    if not bike or L<2:
        tube((x-w*1.03,r,z),(x+w*1.03,r,z),r*.618,edge if L==2 else trim,n=n)
    if L==2:
        tube((x-1.09*w,r,z),(x+1.09*w,r,z),r*.177,alloy,n=8)
        for s in ([0] if bike else [1 if x>0 else -1]):
            X=x+s*1.05*w
            for j in range(6):
                a=j*pi/3
                tube((X,r+.031*cos(a),z+.031*sin(a)),(X,r+r*.59*cos(a+.23),z+r*.59*sin(a+.23)),.014 if bike else .023,steel if bike else alloy,.01 if bike else .016,n=4)
        if bike and L==2:
            ring([(-.88,.27),(-.9,.397),(-.82,.397),(-.82,.27)],silver)
    g.part=0
def scooter():
    sport=V==1;maxi=V==7
    if sport:
        # Narrow waist, tall tank, undercowl, raised pillion and upswept tail.
        loft([(-.51,.37,.73,.105),(-.31,.18,.86,.19),(.03,.16,.67,.159),(.26,.32,.63,.105)],belt,.54)
        loft([(-.497,.74,.88,.157),(-.31,.673,.992,.215),(-.14,.67,.98,.207),(.068,.68,.806,.111)],paint,.57)
        loft([(-.814,.791,.88,.065),(-.674,.68,.951,.215),(-.435,.62,.906,.224),(-.244,.45,.75,.196)],paint,.42)
        loft([(-.707,.908,.947,.158),(-.526,.95,1.071,.163),(-.412,1.065,1.095,.124)],smoke,.47)
        loft([(.041,.58,.769,.106),(.37,.625,.812,.148),(.58,.704,.925,.134),(.795,.832,.953,.122),(.916,.916,.965,.042)],paint,.59)
        loft([(-.003,.701,.821,.093),(.214,.742,.802,.144),(.39,.817,.913,.148),(.715,.91,.95,.116)],jet,.52)
        loft([(-.4,.17,.341,.19),(-.27,.15,.35,.216),(.18,.19,.245,.132)],paint,.44)
        for s in [-1,1]:
            sheet([(s*x,y,z) for x,y,z in [(.207,.84,-.535),(.234,.692,-.57),(.213,.273,-.235),(.183,.251,.05),(.211,.589,-.119)]],paint)
            sheet([(s*.233,.735,-.547),(s*.249,.585,-.4),(s*.204,.391,-.121),(s*.202,.47,-.068)],edge)
            line([(s*.229,.79,-.567),(s*.245,.682,-.411),(s*.225,.554,-.14)],.016,0xede7d9)
            line([(s*.216,.655,-.48),(s*.23,.534,-.348),(s*.218,.44,-.251)],.014,0x284185)
            tube((s*.135,.44,.07),(s*.137,R,B),.043,steel)
        tube((0,.36,.308),(0,.624,.452),.051,0xe09d46)
        tube((0,.989,-.23),(0,1,-.23),.055,silver)
    else:
        w=.248 if maxi else .191
        loft([(-.447,.165,.312,.128),(-.28,.146,.245,w),(.11,.15,.262,w),(.31,.192,.462,w),(.457,.265,.5,.148)],belt,.4)
        loft([(-.006,.314,.578,.143),(.14,.248,.717,w*.85),(.38,.293,.758,w),(.59,.559,.788,w*.88),(.866,.646,.818 if maxi else .769,.134)],paint,.51)
        loft([(-.073,.616,.684,.089),(.081,.594,.753,.168),(.239,.675,.762,.175),(.396,.717,.846,.196),(.625,.704,.856,.17),(.76,.732,.813,.119)],jet,.6)
        if maxi:
            loft([(-.464,.201,.72,.132),(-.287,.18,.444,.119),(.128,.21,.505,.097),(.22,.26,.657,.155)],belt,.4)
            loft([(.19,-.478,-.3,.16),(.524,-.594,-.298,.241),(.76,-.79,-.33,.269),(.907,-.706,-.351,.255),(1.039,-.592,-.381,.211)],paint,.54,vertical=True)
            loft([(.86,-.765,-.69,.182),(1.036,-.638,-.57,.22),(1.171,-.551,-.534,.187)],smoke,.36,vertical=True)
        else:
            loft([(.182,-.405,-.281,.15),(.485,-.518,-.389,.178),(.652,-.659,-.365,.207),(.839,-.574,-.31,.215),(.955,-.43,-.352,.09)],paint,.56,vertical=True)
            loft([(.718,-.638,-.575,.054),(.85,-.59,-.53,.138),(.938,-.491,-.418,.086)],edge,.64,vertical=True)
        for s in [-1,1]:
            line([(s*.155,.23,-.32),(s*w,.222,.084),(s*(w+.014),.36,.312),(s*(w-.015),.59,.435)],.028,paint)
            line([(s*w,.575,.192),(s*(w+.012),.63,.394),(s*.154,.721,.716)],.014,silver if maxi else 0xfce4c4)
            line([(s*.165,.738,.521),(s*.161,.826,.731),(s*.102,.828,.828),(0,.825,.84)],.015,steel)
            tube((s*.132,.318,B),(s*.166,.63,.489),.034,jet)
        loft([(.085,.214,.408,.055),(.343,.19,.43,.082),(.697,.182,.373,.069),(.82,.236,.328,.041)],belt,.64,-.118)
    # Shaped DRL and taillight clusters, left/right indicator surfaces.
    z,y=[(-.823,.82),(-.677,.68),(-.805,.763)][[1,6,7].index(V)]
    tz,ty=(.883,.888) if sport else (.873,.704)
    for s in [-1,1]:
        line([(s*.019,y,z),(s*.091,y+.022,z+.006),(s*.181,y+.067,z+.088)],.054,jet)
        line([(s*.03,y,z-.023),(s*.091,y+.018,z-.031),(s*.173,y+.065,z+.054)],.031,lamp)
        line([(s*.013,y+.069,z),(s*.091,y+.08,z+.021),(s*.187,y+.119,z+.087)],.009,lamp)
        line([(s*.157,y+.086,z+.06),(s*.204,y+.125,z+.124)],.018,lens(s))
        line([(0,ty,tz),(s*.08,ty+.009,tz-.004),(s*.135,ty+.036,tz-.077)],.03,red)
        tube((s*.105,ty-.041,tz),(s*.159,ty-.03,tz-.046),.022,lens(s))
        tube((s*.095,.271,.223),(s*.209,.285,.221),.016,silver)
    line([(0,ty-.053,.767),(0,ty-.17,.91),(0,ty-.32,.962)],.026,edge)
    box(0,ty-.215,.954,.21,.108,.014,jet)
    tube((.193,.234,.286),(.212,.397,.785),.072,steel,.084)
    tube((.208,.396,.783),(.211,.406,.814),.056,jet)
    if L==2:
        line([(.222,.251,.34),(.273,.31,.521),(.276,.383,.734)],.027,silver)
        for j in range(4):box(-.071+j*.045,ty-.209,.963,.021,.032,.006,cream)
    g.part=1
    loft([(F-.238,R+.204,R+.225,.055),(F-.066,R+.276,R+.354,.098),(F+.095,R+.248,R+.337,.093),(F+.197,R+.21,R+.246,.072)],paint)
    for s in [-1,1]:
        tube((s*.084,R,F),(s*.088,.895,-.379),.026,tan if sport else silver)
        tube((s*.084,R,F),(s*.086,.497,F+.092),.036,steel)
        tube((0,.983,-.39),(s*.317,1.012,-.27),.021,steel)
        tube((s*.233,1.012,-.291),(s*.348,1.012,-.255),.023,jet)
        if L==2:
            tube((s*.228,1.008,-.307),(s*.301,1.182,-.406),.01,steel)
            box(s*.32,1.195,-.404,.132,.082,.041,edge)
            box(s*.32,1.196,-.381,.112,.066,.01,trim)
            tube((s*.216,1.028,-.313),(s*.337,.988,-.339),.009,silver)
    loft([(-.486,.997,1.078,.113),(-.369,.96,1.084,.153),(-.276,.971,1.043,.124)],paint if V==6 else edge,.48)
    g.part=0
cream=0xedece1
def car():
    hatch,mpv,van,pickup,truck=[V==j for j in (4,8,3,2,5)]
    short=hatch or mpv
    cab=truck or pickup
    rear=-1.26 if truck else -.577 if pickup else Z
    base=1.071 if truck else .921 if mpv else .864
    front,top,peak,tail={
        2:(A+.063,A+.412,-.71,-.61),3:(A+.155,A+.578,1.66,1.823),
        4:(-1.19,-.489,1.197,1.785),5:(A+.048,A+.269,-1.411,-1.29),
        8:(-1.535,-.752,1.721,2.13)}[V]
    # One shell per cab with a shoulder, swept roof and independent glasshouse.
    if not van:
        loft([(A,.288,base-.108,W*.838),(A+.16,.186,base-.061,W*.972),(front+.265,.173,base+.041,W),
              (rear-.216,.192,base+.044,W),(rear,.263,base-.011,W*.879)],paint,.282)
        loft([(front,base-.046,base+.037,W*.919),(top,base-.033,H-.083,W*.847),
              ((top+peak)/2,base-.029,H-.032,W*.89),(peak,base-.006,H-.081,W*.854),(tail,base-.007,base+.16 if hatch else H-.238,W*.896)],window,.237)
    else:
        # Open left sliding door with a low step and two long facing benches.
        loft([(A,.28,.76,.661),(A+.181,.196,.827,.763),(-.69,.19,.91,.787),(-.31,.211,.91,.78)],paint,.265)
        box(0,.417,.772,1.529,.125,2.197,steel)
        box(0,.317,.793,1.434,.225,2.144,jet)
        box(-.735,.267,.096,.246,.08,.794,trim)
        box(0,.764,1.818,1.51,.652,.131,paint)
        box(0,1.39,1.812,1.38,.756,.062,window)
        sheet([(-.729,.826,front),(.729,.826,front),(.689,H-.071,top),(-.689,H-.071,top)],window)
        for s in [-1,1]:
            start=.56 if s<0 else -.33
            box(s*.724,.744,(start+1.79)/2,.099,.762,1.79-start,paint)
            box(s*.732,1.438,(start+1.8)/2,.05,.658,1.8-start,window)
            box(s*.582,.714,1.109,.29,.178,1.15,0x795449)
            box(s*.712,.893,1.109,.058,.399,1.17,0x813e36)
            box(s*.396,.71,-.6,.489,.169,.469,steel)
            box(s*.396,.994,-.381,.489,.545,.135,belt)
            sheet([(s*.737,.851,front),(s*.732,.877,-.341),(s*.686,H-.091,-.341),(s*.691,H-.091,top)],window)
            for z in [-.322,.548,1.178,1.759]:
                box(s*.751,1.393,z,.076,.93,.073,paint)
            box(s*.779,1.099,(start+1.8)/2,.022,.069,1.8-start,cream)
            box(s*.78,.861,(start+1.8)/2,.023,.057,1.8-start,0xf2bc4e)
        box(0,H+.063,-.945,.513,.137,.18,cream)
        box(0,H+.066,-1.041,.412,.067,.018,0x214575)
    loft([(top-.021,H-.122,H-.078,W*.812),(top+.165,H-.096,H-.015,W*.878),
          ((top+peak)/2,H-.083,H,W*.891),(peak,H-.09,H-.029,W*.867),(peak+.1,H-.118,H-.063,W*.836)],edge if hatch else paint,.281)
    # Wheel wells, pillars, mirror arms and split lights.
    for s in [-1,1]:
        def p(x,y,z):return s*x,y,z
        line([p(W*.914,base,front),p(W*.823,H-.079,top),p(W*.856,H-.063,peak),p(W*.874,base,tail)],.038,paint)
        if not van:
            line([p(W*.916,base+.031,front),p(W*.968,base+.056,rear-.38)],.014,silver if mpv else edge)
            for i in ([-.834] if pickup else [-1.552] if truck else [.262,1.218] if mpv else [.294,1.112]):
                tube(p(W*.942,base,i),p(W*.845,H-.061,i+.054),.048 if i<1 else .083,jet if i<1 else paint)
        if short:
            box(s*.71,.207,0,.151,.095,1.664,edge)
            for k in [F,B]:
                arc=[p(W*.98,R+R*1.07*sin(t*pi/10),k+R*1.097*cos(t*pi/10)) for t in range(11)]
                line(arc,.02,belt)
        xm=W+(.24 if truck else .099)
        line([p(W*.9,base+.165,front+.24),p(xm,base+.154,front+.126),p(xm,base+(.326 if truck else .19),front+.13)],.026,edge)
        box(s*xm,base+(.393 if truck else .216),front+.15,.189,.316 if truck else .111,.114,jet if not mpv else paint)
        box(s*xm,base+(.39 if truck else .216),front+.211,.162,.269 if truck else .079,.011,trim)
        if L==2:
            for k in ([.143,1.042] if short else [rear-.273 if cab else -.599]):
                box(s*W*.99,base-.135,k,.031,.046,.172,silver if mpv else belt)
                if not van:line([p(W*.987,.282,k+.103),p(W*1.004,base-.123,k+.122),p(W*.935,base+.046,k+.13)],.006,edge)
            tube(p(.606,base+.04,front+.012),p(.014,base+.08,front+.014),.011,jet)
        y=.508 if truck else base-.213
        frame=[p(W*.393,y,A-.021),p(W*.727,y+.025,A-.022),p(W*.941,y+.097,A+.103)]
        line(frame,.077 if short else .104,edge)
        line([(x,h+.006,z-.033) for x,h,z in frame],.056 if short else .078,lamp)
        line([p(W*.761,y-.041,A-.053),p(W*.926,y+.031,A+.045)],.031,lens(s))
        if L==2:
            tube(p(.6,.337,A-.012),p(.6,.337,A-.061),.051,lamp,n=8)
        if short:
            y=.803 if hatch else .978
            lights=[p(.448 if hatch else .243,y,Z+.02),p(.701,y+.04,Z-.012),p(W*.965,y+.127,Z-.135)]
            line(lights,.081 if hatch else .065,red)
            line([p(.554,y-.033,Z+.083),p(.702,y+.012,Z+.045)],.029,lens(s))
            if hatch:line([p(.687,y+.04,Z-.001),p(.79,1.14,1.561)],.047,red)
            box(s*.647,.315,Z-.007,.167,.057,.067,red)
        else:
            box(s*.61,.56 if van else .483,Z+.009,.191 if not van else .132,.341 if van else .152,.077,red)
            box(s*.61,.668 if van else .514,Z+.056,.132,.054,.019,lens(s))
    if short:
        box(0,H-.082,peak+.154,1.408,.081,.347,edge if hatch else paint)
        box(0,H-.107,peak+.337,.431,.038,.022,red)
        tube((-.06,base+.135,tail+.041),(.39,base+.186,tail-.016),.015,jet)
        box(0,.293,Z,1.233,.088,.053,edge)
        box(0,.689,Z+.017,.789,.038,.04,edge if hatch else silver)
        tube((0,H,peak-.26),(0,H+.119,peak-.115),.014,jet)
    if cab:
        box(0,.47,(Z+rear)/2,1.348,.329,Z-rear,edge)
        if pickup:
            box(0,.731,.755,1.668,.109,2.617,paint)
            box(0,.789,.768,1.578,.031,2.526,steel)
            for z in [-.518,2.06]:box(0,.968,z,1.683,.385,.067,paint)
            for s in [-1,1]:
                box(s*.821,.966,.765,.057,.39,2.59,paint)
                box(s*.836,1.147,.765,.059,.041,2.61,trim)
                tube((s*.76,.812,-.532),(s*.76,1.862,-.532),.034,edge)
                if L==2:
                    for i in range(9):box(s*.854,.961,-.421+i*.294,.016,.326,.031,steel)
                    for i in range(9):box(.162*s,.812,-.34+i*.27,1.19,.027,.038,belt)
            box(0,1.832,-.528,1.554,.062,.066,edge)
        else:
            box(0,1.895,.941,2.043,2.26,4.078,0xc6cacf)
            for s in [-1,1]:
                box(s*.49,1.89,2.986,.946,2.193,.06,0xa7acaf)
                box(s*.524,1.923,3.042,.045,2.153,.048,steel)
                box(s*.43,1.56,3.081,.26,.041,.06,jet)
                for k in [-1.095,2.971]:box(s*1.022,1.897,k,.063,2.29,.066,steel)
                for h in [.783,3.005]:box(s*1.027,h,.926,.061,.063,4.132,trim)
                if L==2:
                    for i in range(12):box(s*1.03,1.891,-.928+i*.334,.017,2.117,.034,0x959ca4)
                    for h in [.94,1.755,2.77]:box(s*.876,h,3.049,.192,.047,.073,steel)
            box(0,.316,2.984,1.96,.094,.126,steel)
    # Individually shaped noses: horizontal MPV slats, Brio mesh, cab-over vents.
    gw=.478 if short else .531
    y=.496 if short else .789 if truck else .601
    box(0,y,A-.028,gw*2,.415 if short else .213,.063,edge)
    if L==2:
        for j in range(5 if short else 3):
            box(0,y-(.154 if short else .075)+j*.076,A-.069,2*gw-.04*j,.019,.021,trim if mpv or truck else belt)
        if hatch:
            for j in range(11):tube((-.44+j*.082,.349,A-.084),(-.32+j*.082,.651,A-.085),.011,belt,n=4)
        for z in [A-.094,Z+.075]:
            box(0,.43 if z<0 else .527,z,.429,.125,.031,0xeac144 if van else jet)
            for i in range(7):box(-.155+i*.052,.434 if z<0 else .528,z+(-.019 if z<0 else .019),.027,.054,.009,steel if van else cream)
    box(0,y+.106,A-.079,gw*1.95,.036,.031,silver if not hatch else jet)
    box(0,y+.098,A-.098,.103,.069,.022,silver)
    if truck:box(0,.311,A-.007,1.992,.177,.103,edge)

def build(level):
    global V,L,F,B,R,T,A,Z,W,H
    L=level
    F,B,R,T,A,Z,W,H=dims[V]
    g.level=L;g.mesh=[];g.part=0;g.N=[6,8,16][L];g.K=[3,4,6][L]
    if T:
        for x in [-T,T]:
            tyre(x,F,R,True);tyre(x,B,R,False)
            if V==5 and L==2:tyre(x*.747,B,R,False)
        car()
    else:
        tyre(0,F,R,True);tyre(0,B,R,False);scooter()
    return g.mesh
if __name__=='__main__':
    for V in dims:g.export(names[V]+'101',[2,1,0],build,names[V])
