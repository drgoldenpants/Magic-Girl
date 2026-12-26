"""Steam locomotive, tender and box car for the viaduct shot. Metres; origin = rail top, centre line, front face of the tender; +z = backwards, so the engine lies at negative z.
Sizes come from a fit of simple shapes to the clip (o_hard/train/solve.py); names and numbers on it are made up.
usage: <blender python> tools/bake_train.py model.npz"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bake_kit import *
rng=np.random.default_rng(5)
BY,BR=3.19,1.04           # boiler axis height and radius
def xyz(a,b,c): return lambda u,v,w:(a(u,v,w),b(u,v,w),c(u,v,w))
def side(x): return lambda a,b,c:(x+c,b,a)      # outline (z,y) on a plane x = const
def cross(z): return lambda a,b,c:(a,b,z+c)     # outline (x,y) on a plane z = const
def flat(y): return lambda a,b,c:(a,y+c,b)      # outline (x,z) on a plane y = const
def sheet(name,mat,prof,z0,z1,dz=.45,ang=40,sym=False,th=None):
    """profile (x,y) extruded along z with cross cuts for the baked light"""
    P=np.asarray(prof,float);n=max(2,int(round((z1-z0)/dz))+1);G=[[(p[0],p[1],z) for p in P] for z in np.linspace(z0,z1,n)]
    if th: v,q,t=evaluate(mesh_obj(name,np.array(G).reshape(-1,3),grid_faces(n,len(P)),solid=th,offset=-1),ang);return add(name,mat,v,q,t,sym)
    v,q,t=evaluate(mesh_obj(name,np.array(G).reshape(-1,3),grid_faces(n,len(P)),rec=False),ang);c=np.array([0,P[:,1].mean()-.6])
    if ((v[:,:2]-c)*q[:,:2]).sum()<0: q=-q;t=t[:,::-1]
    return add(name,mat,v,q,t,sym)
def pipe(name,mat,pts,r,seg=8,n=None,sym=True,smooth=True): return tube(name,mat,pts,r,seg=seg,n=n,sym=sym,smooth=smooth)
def rbox(name,mat,x,y,z,b=.01,sym=False,seg=2):
    return box(name,mat,((x[0]+x[1])/2,(y[0]+y[1])/2,(z[0]+z[1])/2),(abs(x[1]-x[0])/2,abs(y[1]-y[0])/2,abs(z[1]-z[0])/2),bevel=b,seg=seg,sym=sym)
def ang(a,r,z): return (cos(math.radians(a))*r,BY+sin(math.radians(a))*r,z)

def boiler():
    # cladding with bands, firebox a little fatter, smoke box in front
    pr=[(z,r*BR) for z,r in((-4.10,1.09),(-7.0,1.09),(-7.4,1.075),(-9.0,1.012),(-9.3,1.0),(-15.05,1.0),(-15.06,1.022),(-15.16,1.022),(-15.17,.995),(-18.95,.995),(-19.02,.99),(-19.06,.965),(-19.08,.90))]
    q=[]
    for (z0,r0),(z1,r1) in zip(pr[:-1],pr[1:]):
        n=max(1,int(abs(z1-z0)/.42));q+=[(z0+(z1-z0)*i/n,r0+(r1-r0)*i/n) for i in range(n)]
    q.append(pr[-1]);lathe('boiler','BOILER',q,(0,BY,0),seg=72,axis='z',ang=30)
    R=lambda z:BR*np.interp(-z,[4.1,7.0,7.4,9.0,9.3,30],[1.09,1.09,1.075,1.012,1.0,1.0])
    for z in(-5.0,-6.2,-7.3,-9.35,-10.8,-12.25,-13.7):
        r=R(z);lathe('band%.1f'%z,'BAND',[(z-.035,r-.004),(z-.032,r+.009),(z+.032,r+.009),(z+.035,r-.004)],(0,BY,0),seg=72,axis='z')
    lathe('smokefront','SMOKEB',[(-19.08,.955),(-19.10,.87),(-19.09,.83),(-19.12,.77),(-19.18,.64),(-19.25,.42),(-19.28,.12),(-19.34,.10),(-19.35,.001)],(0,BY,0),seg=48,axis='z')
    for z in(-15.25,-18.85):
        for a in np.arange(12,170,9.): lathe('sbolt','SMOKEB',[(0,.028),(.012,.026),(.018,.012),(.019,.0005)],(0,0,0),seg=6,axis='y');p=PARTS[-1];c,s=cos(math.radians(a)),sin(math.radians(a));M=np.array([[s,c,0],[-c,s,0],[0,0,1]]);p['v']=(p['v']@M.T+np.array([c*.995*BR,BY+s*.995*BR,z])).astype(np.float32);p['n']=(p['n']@M.T).astype(np.float32)
    # domes: low, wide, long rounded housings with a flared foot
    def dome(nm,z,hx,hz,top,mat='BOILER',k=3.2):
        V=[];a=np.linspace(0,tau,40,endpoint=False);ca,sa=np.cos(a),np.sin(a);sq=(np.abs(ca)**k+np.abs(sa)**k)**(-1/k);b=BY+.80*BR
        for t,s in((0,1.10),(.10,1.035),(.22,1.0),(.45,.985),(.68,.95),(.84,.86),(.94,.70),(.985,.45),(1.,.12)):
            y=np.where(t<.3,0,0)+b+(top-b)*t;x=ca*sq*hx*s;zz=sa*sq*hz*s;yy=np.full(40,y)
            if t<.12: yy=BY+np.sqrt(np.maximum((1.004*BR)**2-x**2,.02))+.012+t*.5
            V.append(np.stack([x,yy,z+zz],1))
        grid(nm,mat,V,cv=True,ang=55,caps=False)
        c=PARTS[-1];nn=c['n'];o=c['v']-np.array([0,BY,z])
        if (nn*o).sum()<0: c['n']=-nn;c['f']=c['f'][:,::-1].copy()
    dome('dome1',-8.55,.64,1.18,4.72);dome('dome2',-12.05,.55,.88,4.67);dome('dome3',-15.0,.42,.52,4.64,'SMOKEB')
    for z,x in((-8.55,.0),(-12.05,.0)): lathe('domecap','DARKM',[(4.710 if z>-10 else 4.662,.20),(4.735 if z>-10 else 4.685,.19),(4.74 if z>-10 else 4.69,.001)],(x,0,z),seg=24,axis='y')
    # chimney with a flared lip
    lathe('stack','SMOKEB',[(4.06,.50),(4.17,.35),(4.24,.285),(4.45,.272),(4.70,.284),(4.75,.312),(4.83,.318),(4.855,.302),(4.85,.255),(4.45,.23),(4.2,.22)],(0,0,-17.75),seg=48,axis='y',ang=30)
    lathe('stackin','BLACKIN',[(4.35,.232),(4.34,.001)],(0,0,-17.75),seg=24,axis='y')
    # headlight on top of the smoke box
    lathe('hlamp','DARKM',[(-19.42,.17),(-19.44,.20),(-19.40,.215),(-19.05,.21),(-19.0,.18),(-18.93,.10),(-18.90,.001)],(0,4.47,0),seg=28,axis='z');rbox('hlfoot','DARKM',(-.12,.12),(4.15,4.30),(-19.35,-19.05))
    # valves, turret and whistle in front of the cab
    rbox('turret','DARKM',(-.42,.42),(4.18,4.52),(-5.35,-4.85),.03);rbox('turret2','DARKM',(-.24,.24),(4.48,4.68),(-5.28,-4.92),.02)
    for x,z,h in((-.26,-5.75,.42),(.02,-5.80,.46),(.28,-5.72,.40),(-.2,-6.45,.30),(.22,-6.5,.34)):
        lathe('valve','DARKM',[(4.20,.085),(4.28,.085),(4.29,.055),(4.24+h*.6,.055),(4.25+h*.6,.075),(4.20+h,.07),(4.22+h,.001)],(x,0,z),seg=14,axis='y')
    lathe('whistle','BRASS',[(4.17,.03),(4.40,.03),(4.41,.05),(4.66,.05),(4.68,.02),(4.72,.02),(4.73,.001)],(.42,0,-6.1),seg=12,axis='y')
    # handrails with stanchions
    for a,r,rr in((47,.105,.017),(29,.11,.015)):
        z0,z1=-4.5,-18.6;zz=np.linspace(z0,z1,30);pipe('rail%d'%a,'STEELD',[ang(a,R(z)+r,z) for z in zz],rr,seg=8,n=36)
        for z in np.arange(-5.4,-18.6,-1.62):
            p0=np.array(ang(a,R(z)-.01,z));p1=np.array(ang(a,R(z)+r+.006,z));tube('post','STEELD',[p0,(p0+p1)/2,p1],[.024,.012,.022],seg=6,n=4,sym=True,smooth=False)
    # pipes that wrap the cladding: sand pipes, injector delivery, air line
    def wrap(z0,a0,a1,z1=None,r=.018,off=.03,mat='STEELD',n=22,end=None):
        z1=z0 if z1 is None else z1;t=np.linspace(0,1,14);P=[ang(a0+(a1-a0)*u,R(z0+(z1-z0)*u)+off,z0+(z1-z0)*u) for u in t]
        if end is not None: P+=end(P[-1])
        pipe('wrap',mat,P,r,seg=8,n=n)
    dn=lambda q:[(q[0]+.03,q[1]-.12,q[2]),(q[0]+.10,2.80,q[2])]
    wrap(-9.75,72,-8,-9.95,.019,end=dn);wrap(-10.05,68,6,-11.4,.014);wrap(-12.75,70,-8,-12.95,.019,end=dn);wrap(-13.0,66,14,-11.55,.013);wrap(-14.4,64,-6,-14.4,.016,end=dn)
    pipe('air1','STEELD',[ang(14,1.075,-11.4),ang(12,1.075,-12.6),ang(12,1.075,-15.0),ang(10,1.07,-17.2)],.014,n=18);pipe('inj','DARKM',[ang(6,1.19,-4.6),ang(6,1.19,-6.8),ang(2,1.13,-8.9),ang(-4,1.10,-9.9)],.034,seg=10,n=20)
    lathe('check','DARKM',[(1.06,.10),(1.14,.10),(1.16,.07),(1.26,.065),(1.27,.001)],(0,BY-.06,-10.05),seg=16,axis='x',sym=True)
    for z in(-5.6,-6.3,-7.0):
        for a in(20,34): p=np.array(ang(a,R(z),z));lathe('plug','BAND',[(0,.034),(.015,.03),(.02,.0005)],(0,0,0),seg=8,axis='x',sym=True);q=PARTS[-1];c,s=cos(math.radians(a)),sin(math.radians(a));M=np.array([[c,-s,0],[s,c,0],[0,0,1]]);q['v']=(q['v']@M.T+p).astype(np.float32);q['n']=(q['n']@M.T).astype(np.float32)

def running_gear():
    # walkway along the boiler with its bright edge, pipes and the long air tank below
    rbox('walk','WALK',(1.02,1.545),(2.715,2.742),(-16.2,-4.45),.006,sym=True);PARTS[-1]=None;PARTS.pop()
    grid('walk','WALK',[[(1.0,2.742,z),(1.2,2.742,z),(1.40,2.742,z),(1.545,2.742,z)] for z in np.linspace(-16.2,-4.45,28)],ang=30,sym=True,rec=False);p=PARTS[-1]
    if p['n'][:,1].mean()<0:p['n']=-p['n'];p['f']=p['f'][:,::-1].copy()
    G=[[(1.545,2.745,z),(1.562,2.742,z),(1.566,2.728,z),(1.566,2.655,z),(1.555,2.650,z),(1.40,2.70,z),(1.0,2.70,z)] for z in np.linspace(-16.2,-4.45,28)];grid('walkedge','EDGE',G,ang=35,sym=True)
    for k,(x,y,r,z0,z1) in enumerate(((1.50,2.605,.024,-15.9,-4.5),(1.44,2.555,.018,-15.4,-4.5),(1.50,2.520,.020,-15.0,-4.5))): pipe('line%d'%k,'STEELD',[(x,y,z) for z in np.linspace(z0,z1,6)],r,n=14,smooth=False)
    a=np.linspace(0,pi/2,6);cap=[(-10.35-.10*sin(t)*1.,.215*cos(t)) for t in a][::-1];lathe('tank','TANK',[(-10.47,.001)]+cap[1:]+[(z,.215) for z in np.linspace(-10.2,-5.0,11)]+[(-4.95,.20),(-4.86,.12),(-4.84,.001)],(1.27,2.27,0),seg=28,axis='z',sym=True,ang=40)
    for z in(-10.0,-8.1,-6.0): lathe('strap','BAND',[(z-.03,.214),(z-.03,.224),(z+.03,.224),(z+.03,.214)],(1.27,2.27,0),seg=28,axis='z',sym=True);rbox('hang','DARKM',(1.24,1.30),(2.46,2.71),(z-.03,z+.03),.004,sym=True)
    lathe('tank2','TANK',[(-14.9,.001),(-14.88,.12),(-14.8,.18),(-14.2,.185),(-12.4,.185),(-12.3,.17),(-12.24,.1),(-12.22,.001)],(1.24,2.30,0),seg=24,axis='z',sym=True)
    # hoses and thin pipes that hang in loops
    for z,w,d in((-6.1,.75,1.05),(-8.3,.80,1.0),(-10.9,.62,.95),(-12.6,.5,.7)): pipe('loop','STEELD',[(1.40,2.62,z-w),(1.47,2.2,z-w*.98),(1.50,2.55-d*.75,z-w*.75),(1.50,2.55-d,z),(1.50,2.55-d*.7,z+w*.75),(1.46,2.25,z+w*.95),(1.40,2.60,z+w)],.0125,seg=6,n=30)
    for z in np.arange(-15.4,-4.4,1.85): pipe('brk','DARKM',[(1.03,2.35,z),(1.30,2.55,z),(1.50,2.69,z)],.022,seg=6,n=6)
    # front: steps from the walkway down to the pilot beam
    plate('ftread','WALK',[(1.0,-16.2),(1.52,-16.2),(1.52,-16.75),(1.0,-16.75)],.03,flat(2.35),sym=True,bevel=.004);plate('ftread2','WALK',[(.95,-17.0),(1.5,-17.0),(1.5,-17.5),(.95,-17.5)],.03,flat(1.95),sym=True,bevel=.004)
    pipe('fstay','STEELD',[(1.52,2.74,-16.2),(1.52,1.9,-17.6),(1.45,1.32,-19.2)],.022,n=12);pipe('fstay2','STEELD',[(.95,3.55,-18.8),(1.0,2.6,-19.1),(.95,1.4,-19.4)],.02,n=12)
    rbox('beam','DARKM',(-1.45,1.45),(1.02,1.40),(-19.75,-19.45),.02);rbox('deckf','DARKM',(-1.3,1.3),(1.34,1.40),(-19.5,-17.2),.01)
    # frame, cylinders, valve gear
    rbox('frame','BLACKIN',(-.62,.62),(.75,2.0),(-19.3,-3.0),.03);rbox('saddle','DARKM',(-.85,.85),(1.1,2.35),(-17.4,-15.0),.05)
    lathe('cyl','DARKM',[(-16.1,.001),(-16.1,.25),(-16.05,.40),(-15.95,.42),(-14.75,.42),(-14.65,.40),(-14.62,.20),(-14.3,.10),(-14.28,.001)],(1.17,.98,0),seg=28,axis='z',sym=True)
    lathe('valvech','DARKM',[(-16.2,.001),(-16.2,.16),(-16.1,.235),(-14.6,.235),(-14.5,.16),(-14.5,.001)],(1.10,1.62,0),seg=20,axis='z',sym=True)
    rbox('guide','STEELB',(1.10,1.24),(1.16,1.22),(-14.4,-12.9),.01,sym=True);rbox('guide2','STEELB',(1.10,1.24),(.74,.80),(-14.4,-12.9),.01,sym=True);rbox('xhead','STEELB',(1.08,1.26),(.80,1.16),(-13.9,-13.5),.02,sym=True)
    pipe('rad1','STEELB',[(1.30,1.62,-14.5),(1.30,1.60,-12.4),(1.30,1.66,-10.9)],.035,seg=8,n=5);pipe('rad2','STEELB',[(1.33,1.66,-10.9),(1.33,1.0,-10.4)],.04,seg=8,n=2,smooth=False);pipe('link','DARKM',[(1.30,2.2,-11.0),(1.36,1.75,-10.85),(1.32,1.25,-11.0)],.05,seg=8,n=8)
    # wheels (they turn far too fast to show spokes) and rods; 'ROD' parts are moved by the crank in the vertex shader
    def wheel(z,r,x=.80,mat='WHEEL',w=.075):
        lathe('tyre',mat,[(x-w,r-.10),(x-w,r+.03),(x-w+.03,r+.03),(x-w+.035,r),(x+w,r-.004),(x+w,r-.075),(x+w-.02,r-.085),(x+w-.045,r-.12),(x+w-.05,.34*r),(x+w-.01,.30*r),(x+w+.02,.26*r),(x+w+.02,.10),(x+w+.05,.09),(x+w+.055,.001)],(0,r,z),seg=40,axis='x',sym=True,ang=35)
    ax=(-6.5,-8.45,-10.4,-12.35)
    for z in ax: wheel(z,.86)
    wheel(-3.9,.52);wheel(-16.6,.46)
    for z in ax: lathe('pin','ROD',[(1.04,.10),(1.10,.10),(1.20,.085),(1.22,.001)],(0,.86,z),seg=14,axis='x',sym=True)
    G=[]
    for z in np.linspace(ax[0],ax[3],14): h=.075;G.append([(1.075,.86-h,z),(1.125,.86-h,z),(1.13,.86,z),(1.125,.86+h,z),(1.075,.86+h,z)])
    grid('siderod','RODR',G,cv=True,caps=True,sym=True)
    G=[[(1.16,.86-h,z),(1.205,.86-h,z),(1.21,.86,z),(1.205,.86+h,z),(1.16,.86+h,z)] for z,h in zip(np.linspace(-8.45,-13.6,12),np.linspace(.10,.065,12))];grid('mainrod','RODM',G,cv=True,caps=True,sym=True)
    rbox('foot','DARKM',(-1.2,1.2),(1.12,1.5),(-4.6,-.6),.02)

def cab():
    # roof: broad arc, gutter, rounded cornice
    A=[(x,4.845-.465*(abs(x)/1.215)**2.15) for x in np.linspace(-1.215,1.215,19)];c=[(1.262,4.352),(1.315,4.288),(1.355,4.205),(1.378,4.11),(1.387,4.00),(1.387,3.93)];pr=[(-a,b) for a,b in c[::-1]]+A+c
    sheet('roof','ROOF',pr,-4.45,-.78,.30,ang=38,th=.030)
    pr2=[(x*1.004,y+.012) for x,y in ([(-1.262,4.352)]+A[:1])]
    for s in(1,): pipe('gutter','DARKM',[(1.236,4.388,-4.46),(1.236,4.388,-2.6),(1.236,4.388,-.77)],.013,seg=6,n=6,smooth=False)
    e=[(a*1.0,b+.004) for a,b in pr];tube('roofedge','DARKM',[(a,b,-.775) for a,b in e],.022,seg=8,n=48);tube('roofedgef','DARKM',[(a,b,-4.455) for a,b in e],.018,seg=6,n=40)
    # ventilator hatch on the roof with its rails, a few seams
    ya=lambda x:4.845-.465*(abs(x)/1.215)**2.15
    V=[[(x,ya(x)+h,z) for x in np.linspace(-.62,.62,9)] for z,h in((-3.75,.005),(-3.74,.085),(-3.70,.10),(-3.0,.10),(-2.3,.10),(-1.95,.10),(-1.91,.085),(-1.90,.005))];grid('hatch','ROOF',V,ang=35);p=PARTS[-1]
    if p['n'][:,1].mean()<0:p['n']=-p['n'];p['f']=p['f'][:,::-1].copy()
    for s in(-1,1): plate('hatchside','ROOF',[(-3.74,ya(.62)-.02),(-1.91,ya(.62)-.02),(-1.91,ya(.62)+.085),(-1.95,ya(.62)+.10),(-3.70,ya(.62)+.10),(-3.74,ya(.62)+.085)],.02,side(s*.622),bevel=.004)
    for x in(-.30,.30): tube('hrail','DARKM',[(x,ya(x)+.10,-3.6),(x,ya(x)+.155,-3.5),(x,ya(x)+.155,-2.2),(x,ya(x)+.10,-2.1)],.012,seg=6,n=14)
    for z in(-1.55,-4.05): tube('seam','ROOF',[(x,ya(x)+.004,z) for x in np.linspace(-1.2,1.2,17)],.012,seg=6,n=24)
    # side walls with the window opening
    W=[(-3.92,2.72),(-2.05,2.72),(-2.05,3.60),(-3.92,3.60)]
    plate('cabside','CABSIDE',[(-4.40,1.20),(-1.05,1.20),(-1.05,3.95),(-4.40,3.95)],.03,side(1.362),sym=True,bevel=.004,holes=[W],cuts=.45)
    for a,b in(((-3.95,2.705),(-2.02,2.705)),((-3.95,3.615),(-2.02,3.615)),((-3.935,2.70),(-3.935,3.62)),((-2.035,2.70),(-2.035,3.62)),((-2.93,2.72),(-2.93,3.60))): tube('wframe','DARKM',[(1.378,a[1],a[0]),(1.378,b[1],b[0])],.018,seg=6,n=2,smooth=False,sym=True)
    plate('pane','PANE',[(-3.90,2.74),(-2.96,2.74),(-2.96,3.58),(-3.90,3.58)],.006,side(1.345),sym=True,bevel=0)
    grid('visor','EDGE',[[(1.385,3.80,z),(1.47,3.755,z),(1.555,3.70,z),(1.56,3.685,z),(1.47,3.735,z),(1.385,3.775,z)] for z in np.linspace(-4.15,-1.82,8)],cv=True,caps=True,sym=True,ang=35)
    rbox('armrest','WOODD',(1.36,1.46),(2.68,2.715),(-3.9,-2.1),.01,sym=True)
    rbox('skirt','DARKM',(1.33,1.40),(1.12,1.24),(-4.42,-1.03),.008,sym=True);rbox('sill','EDGE',(1.36,1.415),(1.10,1.135),(-4.42,-1.03),.006,sym=True)
    # inside: front wall with two windows, boiler back plate, floor, rear posts
    wl=lambda s:[(s*.62,3.18),(s*1.16,3.18),(s*1.16,3.78),(s*.62,3.92)]
    pf=[(-1.35,1.5),(1.35,1.5),(1.35,4.0),(1.2,4.33),(.8,4.60),(.3,4.76),(-.3,4.76),(-.8,4.60),(-1.2,4.33),(-1.35,4.0)];plate('fwall','BLACKIN',pf,.03,cross(-4.25),bevel=0,holes=[wl(1),wl(-1)],cuts=.5)
    for s in(1,-1):
        w=wl(s)+wl(s)[:1];tube('fwf','WOODL',[(x,y,-4.225) for x,y in w],.017,seg=4,n=5,smooth=False)
        tube('fwm','WOODL',[(s*.89,3.18,-4.225),(s*.89,3.85,-4.225)],.013,seg=4,n=2,smooth=False)
    lathe('backh','BLACKIN',[(-4.2,.98),(-3.55,.98),(-3.46,.93),(-3.42,.80),(-3.40,.001)],(0,2.75,0),seg=36,axis='z');rbox('door','DARKM',(-.28,.28),(2.0,2.45),(-3.42,-3.34),.03);rbox('fire','FIRE',(-.10,.10),(2.02,2.05),(-3.345,-3.325),0,seg=1)
    for x,y,r in((.32,3.42,.085),(.05,3.50,.10),(-.25,3.42,.075),(-.45,3.18,.06),(.5,3.15,.06)): lathe('gauge','BRASS',[(-3.36,r),(-3.32,r),(-3.31,r*.9)],(x,y,0),seg=18,axis='z');lathe('dial','DIAL',[(-3.315,r*.9),(-3.314,.001)],(x,y,0),seg=18,axis='z')
    for q in(((-.6,3.0,-3.3),(-.2,3.05,-3.2),(.5,2.95,-3.25)),((.55,2.6,-3.3),(.75,2.9,-3.1),(.7,3.4,-3.3)),((-.7,2.5,-3.35),(-.75,3.0,-3.1),(-.6,3.6,-3.4)),((.0,2.6,-3.3),(.05,2.9,-3.0),(-.25,3.0,-2.7))): tube('ipipe','STEELD',q,.018,seg=6,n=12)
    rbox('floor','BLACKIN',(-1.34,1.34),(1.44,1.50),(-4.3,-.35),.0);rbox('seat','WOODD',(.72,1.25),(2.05,2.15),(-3.3,-2.4),.02,sym=True);rbox('seatb','BLACKIN',(.8,1.2),(1.5,2.05),(-3.1,-2.6),.01,sym=True)
    plate('rpost','CABIN',[(1.352,1.2),(1.352,3.98),(1.32,4.20),(1.22,4.35),(.90,4.56),(.86,4.47),(1.12,4.29),(1.205,4.12),(1.225,3.8),(1.20,3.4),(1.10,3.05),(1.08,1.2)],.035,cross(-1.06),sym=True,bevel=.006,cuts=.4)
    # back-up lamps under the roof edge, grab irons
    lathe('blamp','DARKM',[(-1.62,.001),(-1.60,.08),(-1.50,.115),(-1.33,.125),(-1.325,.118),(-1.34,.108)],(.955,3.985,0),seg=28,axis='z',sym=True);lathe('blens','LAMPW',[(-1.345,.110),(-1.325,.075),(-1.318,.001)],(.955,3.985,0),seg=24,axis='z',sym=True)
    rbox('blarm','DARKM',(.92,.99),(4.08,4.40),(-1.52,-1.44),.01,sym=True)
    for x,z,y0,y1 in((1.43,-.97,1.28,3.15),(1.22,-1.0,1.6,3.0)): pipe('grab','STEELB',[(x-.05,y0,z),(x,y0+.05,z),(x,(y0+y1)/2,z),(x,y1-.05,z),(x-.05,y1,z)],.017,seg=8,n=14)
    for y in(.35,.70,1.0): rbox('step','WALK',(1.16,1.44),(y,y+.03),(-1.45,-.95),.006,sym=True)
    for z in(-1.42,-.98): pipe('stepb','DARKM',[(1.40,1.2,z),(1.40,.33,z)],.018,seg=6,n=2,smooth=False)

def tender():
    L=12.7;W=1.372;t=np.linspace(0,1,12);S=[(.62+1.32*u,3.56+.62*(u*u*(3-2*u))) for u in t]    # front slope of the side sheet
    top=[(0.,3.56)]+S;out=[(0.,1.20)]+top+[(L,4.18),(L,1.20)]
    def inz(z): return np.interp(z,[a for a,b in top]+[L],[b for a,b in top]+[4.18])
    zs=np.unique(np.r_[0,np.linspace(.62,1.94,9),np.arange(2.3,L,.42),L]);G=[]
    for z in zs:
        h=inz(z);G.append([(W,1.20+(h-.075-1.20)*u,z) for u in np.linspace(0,1,9)]+[(W-.012,h-.035,z),(W-.045,h-.008,z),(W-.09,h,z)])
    grid('tside','TENDER',G,ang=50,sym=True,rec=False);p=PARTS[-1]
    if p['n'][:,0].mean()<0:p['n']=-p['n'];p['f']=p['f'][:,::-1].copy()
    # shoulder strip, groove and arched deck behind the slope
    zz=np.r_[1.96,np.arange(2.3,L,.42),L]
    pr=[(W-.09,4.18),(W-.16,4.205),(1.12,4.27),(.97,4.345),(.945,4.345),(.935,4.32),(.93,4.20),(.80,4.19),(.785,4.36),(.775,4.395),(.74,4.415),(.55,4.49),(.30,4.545),(0,4.565)]
    sheet('shoulder','TOPP',pr[:7],zz[0],L,.42,ang=35,sym=True);p=PARTS[-1]
    if p['n'][:,1].mean()<0:p['n']=-p['n'];p['f']=p['f'][:,::-1].copy()
    sheet('groove','BLACKIN',pr[6:9],zz[0],L,.42,ang=35,sym=True);p=PARTS[-1]
    if p['n'][:,1].mean()<0:p['n']=-p['n'];p['f']=p['f'][:,::-1].copy()
    sheet('deck','TOPP',pr[8:],zz[0],L,.30,ang=35,sym=True);p=PARTS[-1]
    if p['n'][:,1].mean()<0:p['n']=-p['n'];p['f']=p['f'][:,::-1].copy()
    dy=lambda x:np.interp(abs(x),[0,.30,.55,.74],[4.565,4.545,4.49,4.415])
    for z in np.arange(3.55,12.,1.62): tube('rib','TOPP',[(x,dy(x)+.010,z) for x in np.linspace(-.755,.755,15)],.026,seg=8,n=22,flat=.9)
    for z,x0,x1 in((4.5,-.34,.36),(7.6,-.30,.42)): tube('bar','DARKM',[(x0,dy(x0)+.01,z),(x0+.03,dy(x0)+.09,z),(0,dy(0)+.12,z+.05),(x1-.03,dy(x1)+.09,z+.02),(x1,dy(x1)+.01,z+.02)],.017,seg=8,n=20)
    lathe('mh','TOPP',[(4.50,.42),(4.60,.42),(4.625,.40),(4.63,.34),(4.66,.30),(4.68,.10),(4.70,.06),(4.70,.001)],(0,0,2.72),seg=36,axis='y');lathe('mh2','TOPP',[(4.50,.34),(4.62,.34),(4.64,.31),(4.65,.001)],(.02,0,9.6),seg=32,axis='y');rbox('lid','TOPP',(-.40,.40),(4.52,4.63),(5.7,6.55),.03);rbox('lidh','DARKM',(-.42,-.38),(4.60,4.65),(5.85,6.4),.01)
    # front bulkhead, low deck, railings
    plate('bulk','TOPP',[(-1.28,3.5),(1.28,3.5),(1.28,4.16),(.97,4.34),(.55,4.50),(0,4.565),(-.55,4.50),(-.97,4.34),(-1.28,4.16)],.03,cross(1.95),bevel=.006,cuts=.4)
    grid('lowdeck','BLACKIN',[[(x,3.42,z) for x in(-1.36,-.7,0,.7,1.36)] for z in(.03,.7,1.4,1.95)]);p=PARTS[-1]
    if p['n'][:,1].mean()<0:p['n']=-p['n'];p['f']=p['f'][:,::-1].copy()
    plate('tfront','CABIN',[(-1.36,1.2),(1.36,1.2),(1.36,3.54),(1.30,3.56),(-1.30,3.56),(-1.36,3.54)],.03,cross(.02),bevel=.01,cuts=.45)
    rbox('gate','BLACKIN',(-.55,.55),(1.5,3.1),(-.10,.02),.02);rbox('tool','TOPP',(-1.15,-.35),(3.42,3.80),(.55,1.55),.02);rbox('tool2','DARKM',(.45,1.12),(3.42,3.70),(.75,1.7),.02)
    tube('frail','STEELD',[(-1.25,3.56,.10),(-1.25,3.84,.10),(-1.15,3.90,.10),(0,3.915,.10),(1.15,3.90,.10),(1.25,3.84,.10),(1.25,3.56,.10)],.019,seg=8,n=30)
    tube('toprail','STEELD',[(-1.20,4.20,1.98),(-1.19,4.40,1.98),(-1.05,4.52,1.98),(0,4.74,1.98),(1.05,4.52,1.98),(1.19,4.40,1.98),(1.20,4.20,1.98)],.017,seg=8,n=36)
    for x in(-.6,0.,.6): tube('trp','STEELD',[(x,dy(x)-.02,1.98),(x,4.74-.22*(abs(x)/1.05)**1.3,1.98)],.012,seg=6,n=2,smooth=False)
    # seams, edge angle, panel frame lines
    for y,h in((3.545,.013),(3.470,.010)): plate('seam','TENDER',[(.02,y-h),(L-.02,y-h),(L-.02,y+h),(.02,y+h)],.016,side(W+.004),sym=True,bevel=.003)
    rbox('tcorner','TENDER',(W-.03,W+.010),(1.2,3.55),(-.012,.045),.006,sym=True);rbox('tcornerb','TENDER',(W-.03,W+.010),(1.2,4.16),(L-.045,L+.012),.006,sym=True)
    rbox('tbase','DARKM',(W-.10,W+.028),(1.13,1.215),(-.01,L+.01),.01,sym=True);rbox('tframe','BLACKIN',(-1.1,1.1),(.78,1.18),(.1,L-.1),.02)
    plate('tback','TENDER',[(-W,1.2),(W,1.2),(W,4.10),(1.28,4.18),(.97,4.34),(.55,4.50),(0,4.565),(-.55,4.50),(-.97,4.34),(-1.28,4.18),(-W,4.10)],.03,cross(L),bevel=.008,cuts=.5)
    def fr(z0,z1,y0,y1,w): 
        for a,b in(((z0,y0),(z1,y0+w)),((z0,y1-w),(z1,y1)),((z0,y0),(z0+w,y1)),((z1-w,y0),(z1,y1))): 
            n=max(2,int((b[0]-a[0])/.5));grid('goldline','GOLD',[[(W+.0035,y,z) for y in(a[1],b[1])] for z in np.linspace(a[0],b[0],n)],sym=True,ang=30);p=PARTS[-1]
            if p['n'][:,0].mean()<0:p['n']=-p['n'];p['f']=p['f'][:,::-1].copy()
    fr(1.43,11.27,2.235,2.62,.030)
    for z in(.55,L-.35): pipe('tgrab','STEELB',[(W,1.30,z*0-.03 if z<1 else L+.03),(W+.06,1.36,-.03 if z<1 else L+.03),(W+.06,2.3,-.03 if z<1 else L+.03),(W+.06,3.24,-.03 if z<1 else L+.03),(W,3.30,-.03 if z<1 else L+.03)],.016,seg=8,n=14)
    # trucks
    for z in(2.7,L-2.7):
        for dz in(-.95,.95):
            lathe('twheel','WHEEL',[(.73,.42),(.73,.50),(.77,.50),(.775,.46),(.90,.455),(.90,.40),(.86,.37),(.85,.14),(.90,.12),(.90,.001)],(0,.46,z+dz),seg=32,axis='x',sym=True);rbox('jbox','DARKM',(1.02,1.24),(.32,.62),(z+dz-.14,z+dz+.14),.03,sym=True)
        plate('sframe','DARKM',round_poly([(z-1.35,.60),(z-1.15,.78),(z-.35,.92),(z+.35,.92),(z+1.15,.78),(z+1.35,.60),(z+1.15,.52),(z+.75,.55),(z+.35,.30),(z-.35,.30),(z-.75,.55),(z-1.15,.52)],.05),.09,side(1.13),sym=True,bevel=.012,holes=[round_poly([(z-.62,.62),(z-.30,.76),(z-.30,.46)],.04),round_poly([(z+.62,.62),(z+.30,.46),(z+.30,.76)],.04)])
        for d in(-.15,0,.15): lathe('spring','DARKM',[(y,.055 if i%2 else .042) for i,y in enumerate(np.linspace(.34,.80,15))],(1.13,0,z+d),seg=10,axis='y',sym=True)

def boxcar():
    z0,z1=15.5,28.5;W=1.50;n=int((z1-z0)/.45)
    # boarded side: shallow grooves between horizontal planks
    ys=np.linspace(1.12,3.92,9);pf=[]
    for a,b in zip(ys[:-1],ys[1:]): pf+=[(W-.012,a),(W,a+.012),(W,b-.012),(W-.012,b)]
    G=[[(x,y,z) for x,y in pf] for z in np.linspace(z0,z1,n)];grid('cside','CAR',G,ang=25,sym=True,rec=False);p=PARTS[-1]
    if p['n'][:,0].mean()<0:p['n']=-p['n'];p['f']=p['f'][:,::-1].copy()
    a=[(x,4.42-.42*(abs(x)/1.58)**2) for x in np.linspace(-1.58,1.58,15)];sheet('croof','ROOF',a,z0-.12,z1,.5,ang=40,th=.05)
    plate('cend','CAR',[(-W,1.05),(W,1.05),(W,3.95),(1.0,4.22),(0,4.36),(-1.0,4.22),(-W,3.95)],.06,cross(z0+.03),bevel=.01,cuts=.5)
    for x in(-1.485,-.75,.75,1.485): rbox('cpost','CAR',(x-.045,x+.045),(1.05,3.93+(.2 if abs(x)<1 else 0)),(z0-.05,z0+.02),.008)
    for y in(1.9,2.8): rbox('crib','CAR',(-1.45,1.45),(y-.05,y+.05),(z0-.06,z0+.02),.012)
    rbox('csill','DARKM',(W-.10,W+.03),(1.00,1.13),(z0,z1),.012,sym=True);rbox('ctop','CAR',(W-.02,W+.035),(3.86,3.95),(z0,z1),.01,sym=True);rbox('cfloor','BLACKIN',(-1.4,1.4),(.75,1.08),(z0+.1,z1),.02)
    for i in range(6): y=1.35+.40*i;pipe('lad','DARKM',[(W,y,z0+.12),(W+.07,y,z0+.14),(W+.07,y,z0+.50),(W,y,z0+.52)],.014,seg=6,n=10);pipe('lade','STEELD',[(.95,y,z0-.02),(.95,y,z0-.10),(1.36,y,z0-.10),(1.36,y,z0-.02)],.013,seg=6,n=10)
    # placard
    plate('placard','PLAC',[(17.55,2.52),(18.62,2.52),(18.62,3.42),(17.55,3.42)],.02,side(W+.012),sym=True,bevel=.003);
    for x,w in((.33,.02),(.33,.02)): pass
    rbox('cdoor','CAR',(W-.02,W+.05),(1.25,3.72),(20.6,22.8),.012,sym=True);rbox('ctrack','DARKM',(W,W+.07),(3.74,3.80),(19.2,24.2),.01,sym=True)
    for z in(z0+1.9,):
        for dz in(-.85,.85): lathe('cwheel','WHEEL',[(.73,.42),(.73,.50),(.77,.50),(.775,.46),(.90,.455),(.90,.40),(.86,.37),(.85,.14),(.90,.12),(.90,.001)],(0,.46,z+dz),seg=28,axis='x',sym=True);rbox('jb2','DARKM',(1.02,1.24),(.32,.62),(z+dz-.14,z+dz+.14),.03,sym=True)
        plate('cframe','DARKM',round_poly([(z-1.25,.60),(z-1.05,.78),(z-.35,.90),(z+.35,.90),(z+1.05,.78),(z+1.25,.60),(z+1.05,.52),(z+.65,.55),(z+.35,.30),(z-.35,.30),(z-.65,.55),(z-1.05,.52)],.05),.09,side(1.13),sym=True,bevel=.012)
    # coupling, hoses, chains and ladder in the gap between tender and car
    rbox('coup','DARKM',(-.16,.16),(.82,1.10),(12.7,15.5),.03);rbox('knuck','DARKM',(-.22,.24),(.78,1.16),(13.9,14.4),.05)
    for x,s in((-.62,.55),(.58,.62),(.95,.45),(-1.0,.5)): tube('hose','DARKM',[(x,1.18,12.75),(x+.02,1.0,13.1),(x+.05,1.05-s*.6,14.1),(x-.02,1.0,15.0),(x,1.2,15.45)],.035,seg=8,n=20)
    for x,y in((1.30,2.55),(1.30,1.62),(1.22,3.3)): pipe('gbar','STEELB',[(x,y,12.74),(x+.03,y-.03,12.95),(x+.03,y-.08,14.0),(x+.02,y+.02,15.42)],.013,seg=6,n=12)
    for x in(-.9,.9): rbox('bplate','DARKM',(x-.22,x+.22),(1.05,1.45),(12.72,13.0),.03);rbox('bplat2','DARKM',(x-.22,x+.22),(1.05,1.45),(15.2,15.5),.03)
    rbox('gang','WALK',(-.7,.7),(1.36,1.40),(12.75,15.45),.008)
    for i in range(7): tube('tlad','STEELD',[(-.95,1.5+.38*i,12.76),(-.95,1.5+.38*i,12.84),(-.45,1.5+.38*i,12.84),(-.45,1.5+.38*i,12.76)],.012,seg=6,n=8)

if __name__=='__main__':
    boiler();running_gear();cab();tender();boxcar();save(sys.argv[1])
    m={}
    for p in PARTS: m[p['mat']]=m.get(p['mat'],0)+len(p['v'])
    print(m)
