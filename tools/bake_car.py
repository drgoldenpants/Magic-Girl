"""Night race car (shot F): invented open-wheel racer, modelled by script and baked to assets/car.bm.gz.
Metres, origin = rear axle on the ground, x right, y up, +z backwards. Right half only (parts with sym=True are mirrored at load).
usage: <blender python> tools/bake_car.py model.npz   (then tools/bake_carlight.py bakes light and writes the asset)"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bake_kit import *
from scipy.interpolate import Akima1DInterpolator as Ak, BSpline
R_,XR,WR,XF,WF,ZF=.36,.854,.437,.90,.386,-4.2
# ---------- body: control polygons of the right half section at stations along z ----------
def net(tab):
    k=sorted(tab);A=np.array([tab[i] for i in k],float);f=Ak(np.array(k,float),A.reshape(len(k),-1),method='makima');return lambda z:f(min(max(z,k[0]),k[-1])).reshape(A.shape[1:])
def bspl(C,t):
    m=len(C);kn=np.r_[[0]*3,np.linspace(0,1,m-2),[1]*3];return BSpline(kn,C,3)(t)
def row(T,r,w,C,S1,S2,S3,S4,S5,S6,E,M,S7=None,L=0.):
    S7=S6-.022 if S7 is None else S7
    return [(0,T),(.6*r,T),(r,T-.003),(r+.003,T-.022),(w,(T+C)/2),(w+.002,C+.022),(w+.016,C-.004)]+[S1,S2,S3,S4,S5,(E-.10,S6),(E-.022,S7),(E,M),(E-.028,M-.085),(E-.10-L,.31),(E-.17-L,.19),(E-.22-L,.09)]
COV={
-2.32:row(.785,.05,.07,.762,(.12,.745),(.205,.735),(.300,.820),(.374,.742),(.420,.630),.604,.640,.55),
-2.14:row(.765,.05,.07,.748,(.12,.730),(.205,.716),(.302,.842),(.378,.748),(.430,.622),.606,.712,.55),
-2.06:row(1.045,.055,.086,.875,(.135,.775),(.21,.706),(.298,.796),(.381,.712),(.437,.614),.606,.730,.55),
-1.95:row(1.045,.054,.084,.872,(.13,.790),(.208,.716),(.290,.712),(.385,.656),(.455,.607),.606,.748,.55),
-1.84:row(1.042,.050,.077,.869,(.127,.792),(.206,.727),(.290,.672),(.386,.632),(.475,.605),.605,.751,.546),
-1.7:row(1.036,.043,.066,.862,(.12,.795),(.205,.738),(.290,.671),(.385,.622),(.49,.603),.604,.752,.54),
-1.4:row(1.012,.030,.048,.838,(.11,.780),(.20,.742),(.29,.680),(.385,.612),(.50,.590),.592,.726,.522),
-1.1:row(.990,.023,.039,.792,(.10,.746),(.195,.722),(.285,.660),(.375,.585),(.48,.556),.558,.668,.495),
-.8:row(.952,.019,.034,.738,(.092,.698),(.18,.676),(.26,.606),(.34,.542),(.43,.515),.514,.585,.460),
-.5:row(.903,.017,.030,.672,(.085,.640),(.155,.610),(.225,.560),(.29,.520),(.355,.498),.486,.480,.43),
-.2:row(.848,.015,.026,.625,(.07,.602),(.115,.577),(.16,.550),(.205,.528),(.25,.508),.482,.365,.42,L=-.02),
.1:row(.800,.013,.022,.600,(.052,.585),(.074,.570),(.095,.556),(.115,.542),(.135,.526),.502,.235,.44,L=-.06)}
cov=net(COV)
# sight lines (eye, direction in car space) of panel gaps and livery corners
RAYS=__import__('json').loads('''{"vA":[[[0.5288,1.6878,2.6057],[-0.05459,-0.21626,-0.97481]],[[0.5288,1.6878,2.6057],[-0.04714,-0.22711,-0.97273]],[[0.5288,1.6878,2.6057],[-0.04037,-0.23984,-0.96997]],[[0.5288,1.6878,2.6057],[-0.03985,-0.24895,-0.9677]]],"vB":[[[0.5288,1.6878,2.6057],[-0.03985,-0.24895,-0.9677]],[[0.5288,1.6878,2.6057],[-0.03254,-0.23943,-0.97037]],[[0.5288,1.6878,2.6057],[-0.02626,-0.22564,-0.97386]],[[0.5288,1.6878,2.6057],[-0.02353,-0.21299,-0.97677]],[[0.5288,1.6878,2.6057],[-0.02472,-0.20201,-0.97907]]],"vC":[[[0.5288,1.6878,2.6057],[-0.03985,-0.24895,-0.9677]],[[0.5288,1.6878,2.6057],[-0.0561,-0.24262,-0.9685]],[[0.5288,1.6878,2.6057],[-0.07171,-0.23423,-0.96953]],[[0.5288,1.6878,2.6057],[-0.08176,-0.22677,-0.97051]]],"cs":[[[0.5288,1.6878,2.6057],[-0.08818,-0.26031,-0.96149]],[[0.5288,1.6878,2.6057],[-0.06945,-0.26741,-0.96108]],[[0.5288,1.6878,2.6057],[-0.05383,-0.27316,-0.96046]],[[0.5288,1.6878,2.6057],[-0.0331,-0.28215,-0.9588]],[[0.5288,1.6878,2.6057],[-0.01468,-0.29274,-0.95608]]]}''')
def tubrow(T,x1,y1,x2,y2,x3,y3,side,ys,bot=.10):
    return [(0,T),(.02,T),(.04,T-.001),(.06,T-.002),(.085,T-.004),(.11,T-.006),(.13,T-.008),(x1*.8,y1+(T-y1)*.4),(x1,y1),(x2,y2),(x3,y3),(side*.99,ys),(side,ys-.05),(side,ys-.10),(side*.99,ys-.16),(side*.97,ys-.24),(side*.93,.27 if ys>.5 else ys*.45),(side*.85,.17 if ys>.4 else ys*.3),(side*.7,bot)]
TUB={
-2.32:[*[tuple(a) for a in np.array(COV[-2.32])[:11]],(.415,.60),(.42,.55),(.42,.49),(.42,.43),(.41,.35),(.40,.27),(.36,.17),(.30,.09)],
-2.7:tubrow(.80,.205,.765,.280,.785,.330,.725,.345,.62),
-3.05:tubrow(.785,.175,.770,.240,.752,.292,.695,.315,.62),
-3.3:tubrow(.745,.15,.735,.21,.712,.25,.665,.275,.60),
-3.8:tubrow(.675,.12,.668,.17,.648,.20,.61,.22,.55),
-4.3:tubrow(.60,.10,.593,.135,.575,.158,.54,.17,.49),
-4.8:tubrow(.50,.085,.492,.11,.475,.125,.44,.13,.39,.14),
-5.12:tubrow(.375,.05,.37,.07,.352,.085,.325,.09,.30,.20)}
tub=net(TUB)
def sample(netf,z0,zend,nz,us):
    P=np.zeros((nz,len(us),3));zs=z0
    for j,u in enumerate(us):
        z1=zend(u) if callable(zend) else zend;z0=zs(u) if callable(zs) else zs
        for i in range(nz):
            z=z0+(z1-z0)*i/(nz-1);P[i,j,:2]=bspl(netf(z),u);P[i,j,2]=z
    return P
def spread(netf,z,n):
    """parameters of n points along the section, denser where it bends"""
    t=np.linspace(0,1,500);p=bspl(netf(z),t);d=np.diff(p,axis=0);a=np.unwrap(np.arctan2(d[:,1],d[:,0]));w=np.r_[0,np.cumsum(np.linalg.norm(d,axis=1)+.05*np.abs(np.r_[0,np.diff(a)]))];return np.interp(np.linspace(0,w[-1],n),w,t)
def body():
    us=np.unique(np.r_[spread(cov,-1.6,60)]);kn=np.linspace(0,1,19)
    ze=lambda u:np.interp(u,kn,[.02,.02,.02,.02,.02,.02,.03,.05,.04,-.02,-.10,-.19,-.27,-.33,-.38,-.46,-.56,-.66,-.76])
    zf=lambda u:np.interp(u,kn,[-2.32]*10+[-2.32,-2.215,-2.205,-2.10,-1.965,-1.92,-1.91,-1.92,-1.95]);P=sample(cov,zf,ze,74,us);v,n,f=surf(P)
    if n[:,1].mean()<0: n=-n;f=f[:,::-1]
    # cooling outlets at the rear
    def g(p):
        a=((np.abs(p[:,0])-.235)/.075);c=(p[:,2]+.36)/.17;return np.where(p[:,1]>.40,np.abs(a)**2.4+np.abs(c)**2.4-1,1.)
    cock=lambda p:(np.abs(p[:,0])/np.interp(p[:,2],[-3.12,-2.9,-2.6,-2.4,-2.2],[.20,.215,.235,.235,.22]))**2.5+(np.abs(p[:,2]+2.68)/.432)**2.5-1.
    v,n,f=clip(v,n,f,g);v,n,f=clip(v,n,f,cock);lo=lambda p:p[:,1]-np.interp(p[:,2],[-2.3,-1.6,-1.,-.5],[.30,.27,.30,.36])
    a=clip(v,n,f,lo);add('cover','PAINT',*a,sym=True);b=clip(v,n,f,lambda p:-lo(p));add('podlow','CARBON',*b,sym=True)
    skirt('coverrim','PAINT',*a,.022,sel=lambda c,p:p[:,0].max()>.004,sym=True,rnd=.45)
    ut=spread(tub,-3.0,44);P=sample(tub,-5.12,-2.32,56,ut);v,n,f=surf(P)
    if n[:,1].mean()<0: n=-n;f=f[:,::-1]
    v,n,f=clip(v,n,f,cock);lo2=lambda p:p[:,1]-np.interp(p[:,2],[-5.2,-4.5,-3.3,-2.3],[.05,.2,.34,.40]);add('tub','PAINT',*clip(v,n,f,lo2),sym=True);add('tublow','CARBON',*clip(v,n,f,lambda p:-lo2(p)),sym=True)
    # nose tip
    q=bspl(tub(-5.12),ut);r=np.stack([np.stack([q[:,0]*s,q[:,1]*s+(1-s)*.29,np.full(len(q),-5.12-d)],1) for s,d in((1,0),(.93,.03),(.75,.055),(.4,.07),(.01,.074))]);v,n,f=surf(r)
    if n[:,2].mean()>0:n=-n;f=f[:,::-1]
    add('nose','PAINT',v,n,f,sym=True)
def cockpit(B):
    t=np.linspace(0,pi,44);P=[]
    for a in t:
        s,c=sin(a),cos(a);z=-2.68+.432*np.sign(c)*abs(c)**.8;w=np.interp(z,[-3.12,-2.9,-2.6,-2.4,-2.2],[.20,.215,.235,.235,.22]);x=w*abs(s)**.8;h,m=B.hit((x*1.012+1e-4,1.5,-2.68+(z+2.68)*1.008),(0,-1,0));P.append(h)
    P=np.array(P);tube('cockrim','BLACK',P-np.array([0,.004,0]),.0085,seg=8,n=60,sym=True)
    ctr=np.array([0,0,-2.68]);G=[]
    for s,y in((1.0,.0),(.985,-.03),(.95,-.10),(.86,-.22),(.7,-.34),(.01,-.36)): q=P.copy();q[:,[0,2]]=ctr[[0,2]]+(q[:,[0,2]]-ctr[[0,2]])*s;q[:,1]+=y;G.append(q)
    v,n,f=surf(np.array(G))
    if n[:,1].mean()<0:n=-n;f=f[:,::-1]
    add('cockpit','BLACK',v,n,f,sym=True)
    # headrest: padded horseshoe behind and beside the helmet
    tube('headrest','DARK',[(0,.715,-2.29),(.10,.715,-2.30),(.165,.71,-2.36),(.185,.705,-2.50),(.18,.695,-2.70)],[.034,.034,.032,.028,.018],seg=10,n=26,flat=1.25,sym=True)
    # driver: helmet, visor, collar, shoulders, gloves, wheel
    c=np.array([0,.750,-2.50]);a=np.linspace(.02,pi-.02,22);b=np.linspace(0,pi,22);H=np.array([[c+np.array([.128*sin(i)*sin(j),.142*cos(i),.150*sin(i)*cos(j)-.02*sin(i)*max(-cos(j),0)]) for j in b] for i in a]);v,n,f=surf(H)
    if ((v-c)*n).sum()<0:n=-n;f=f[:,::-1]
    vis=lambda p:-(np.maximum(np.abs(p[:,1]-.755)/.040,(p[:,2]+2.53)/.07)-1.)
    add('helmet','HELMET',*clip(v,n,f,lambda p:-vis(p)),sym=True);add('visor','GLASS',*clip(v,n,f,vis),sym=True)
    tube('collar','DARK',[(0,.672,-2.34),(.075,.672,-2.38),(.09,.672,-2.45),(.06,.672,-2.53),(0,.672,-2.56)],.026,seg=10,n=24,sym=True)
    tube('shoulder','SUIT',[(.05,.60,-2.42),(.14,.59,-2.45),(.185,.53,-2.55),(.17,.50,-2.75),(.12,.60,-2.93)],[.075,.07,.055,.045,.034],seg=12,n=22,sym=True)
    box('glove','DARK',(.115,.625,-2.955),(.028,.045,.024),bevel=.018,seg=3,sym=True);plate('wheel','CARBON',[(-.13,-.03),(-.13,.05),(-.09,.075),(.09,.075),(.13,.05),(.13,-.03),(.08,-.06),(-.08,-.06)],.03,lambda a,b,c:(a,.63+b*.93,-2.97+c-b*.35),round_=.02,bevel=.008)
def halo():
    hp=[(.303,.755,-2.105),(.309,.785,-2.145),(.318,.815,-2.20),(.330,.846,-2.29),(.327,.868,-2.42),(.296,.880,-2.60),(.232,.884,-2.76),(.145,.882,-2.88),(.05,.877,-2.945),(0,.876,-2.955)]
    P=smooth_path(hp,64);t,u,w=frames(P);u0=np.array([0,1.,0]);V=[];a=np.linspace(0,tau,16,endpoint=False)
    for i in range(len(P)):
        s=nrm(np.cross(t[i],u0)) if abs(t[i][1])<.97 else w[i];up=np.cross(s,t[i]);up*=np.sign(up[1]) if abs(up[1])>.1 else 1
        ca,sa=np.cos(a),np.sin(a);r=(np.abs(ca)**3+np.abs(sa)**3)**(-1/3);k=1+.35*max(0,1-i/9)**1.6;V.append(P[i]+np.outer(ca*r*.0245*k,s)+np.outer(sa*r*.021*(1+.9*max(0,1-i/12)**2),up))
    grid('halo','GLOSSB',V,cv=True,sym=True,ang=70)
    # centre pillar, blade shaped, and its foot
    q=smooth_path([(0,.872,-2.955),(0,.845,-2.99),(0,.79,-3.05),(0,.73,-3.12)],12);G=[]
    for i,p in enumerate(q):
        k=i/11;c=.030+.018*k;h=.0135+.004*k;G.append([(p[0]+h*sin(b)*(1 if cos(b)<.2 else .8),p[1],p[2]+c*cos(b)) for b in np.linspace(0,tau,14,endpoint=False)])
    grid('halopost','GLOSSB',G,cv=True,ang=70)
def airbox():
    # intake mouth (dark), camera post and bar, side pods of the roll hoop
    a=np.linspace(0,pi,20);v,n,f=surf([[(.062*s*sin(i),.955+.068*s*cos(i),-2.0665-.012*(1-s)) for i in a] for s in(1.0,.93,.86,.01)])
    if n[:,2].mean()>0:n=-n;f=f[:,::-1]
    add('intake','BLACK',v,n,f,sym=True)
    hexa('campost','BLACK',[(x*(1.25 if y<1.1 else 1.),y,z+(-.012 if y>1.1 else 0)) for x in(-.0125,.0125) for y in(1.035,1.148) for z in(-2.105,-2.022)],bevel=.006,seg=2)
    P=[]
    for x in np.linspace(-1,1,13):
        e=1-.35*abs(x)**14;P.append([(x*.146,1.1545+.0175*e*sin(b)*(1.02+.12*cos(b)),-2.055+.043*e*cos(b)) for b in np.linspace(0,tau,14,endpoint=False)])
    grid('cambar','BLACK',P,cv=True,caps=True,ang=50);box('camlens','GLASS',(0,1.158,-2.108),(.016,.013,.012),bevel=.005);tube('camrod','BLACK',[(.012,1.165,-2.045),(.012,1.198,-2.045)],.0032,seg=6,n=2,smooth=False)
    box('camknob','DMETAL',(.034,1.052,-2.02),(.010,.007,.012),bevel=.004,sym=True)
    tube('horn','BLACK',[(.045,.916,-1.862),(.13,.918,-1.866),(.205,.920,-1.868),(.2125,.920,-1.868)],[.0205,.0205,.0200,.014],chord=[.125,.120,.110,.085],seg=16,n=12,sym=True,up=(0,1,0),ang=60)
def seams(B):
    dn=(0,-1,0)
    def line(name,pts,d=dn,n=44,w=.0013,mat='SEAM',sym=True,smooth=True,h=.0010):
        P,N=B.drape([(q[0],.6,q[1]) if len(q)==2 else q for q in pts],d,n=n,smooth=smooth)
        if len(P)>2: ribbon(name,mat,P,N,w,h,sym=sym)
    for k in('vA','vB','vC','cs'):
        q=[B.hit(o,d) for o,d in RAYS[k]];q=[h for h,m in q if h is not None]
        if len(q)>1: line('seam_'+k,[(h[0],h[2]) for h in q],n=36,w=.0014 if k!='cs' else .0011)
    line('coverseam2',[(.06,-.62),(.16,-.60),(.26,-.56),(.36,-.50)],n=40,w=.0011)
    for (x,z) in((.13,-1.30),(.22,-.92),(.31,-1.30),(.42,-1.34),(.52,-1.42),(.30,-1.62),(.385,-1.86),(.44,-2.05)):
        h,m=B.hit((x,2,z),dn)
        if h is not None:
            t=nrm(np.cross(m,[1,0,.2]));b=np.cross(m,t);a=np.linspace(0,tau,8,endpoint=False);G=np.array([[h+m*(.0012 if r else .0014)+(t*cos(i)+b*sin(i))*r for i in np.r_[a,a[:1]]] for r in(.0030,.0001)]);v,n,f=surf(G)
            if (n@m).sum()<0:n=-n;f=f[:,::-1]
            add('bolt','SEAM',v,np.repeat(m[None],len(v),0),f,sym=True)
if __name__=='__main__':
    import bake_car_parts as bp
    body();B=Body([p for p in PARTS if p['name'] in('cover','tub')]);cockpit(B);halo();airbox();seams(B);bp.front(B);bp.rear(B);bp.wheels()
    save(sys.argv[1])
