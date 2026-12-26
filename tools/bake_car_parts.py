"""Parts of the night race car: aero devices at the sidepods, mirrors, front and rear suspension, rear wing, exhaust, crash structure, brake ducts, floor, diffuser, wheels."""
from bake_kit import *
R_,XR,WR,XF,WF,ZF=.36,.854,.437,.90,.386,-4.2
def wing(name,mat,xs,sec,sym=True,seg=None,ang=45,caps=True):
    """lofted aerofoil: sec(x) -> closed list of (y,z)"""
    P=[[(x,y,z) for y,z in sec(x)] for x in xs];return grid(name,mat,P,cv=True,caps=caps,sym=sym,ang=ang)
def foil(c0,c1,th,n=9,camber=0.):
    """closed section from leading edge c0 to trailing edge c1 (y,z points), blunt nose and thin tail"""
    c0,c1=np.asarray(c0,float),np.asarray(c1,float);d=c1-c0;L=np.linalg.norm(d);t=d/L;o=np.array([t[1],-t[0]]) if False else np.array([-t[1],t[0]]);s=(1-np.cos(np.linspace(0,pi,n)))/2;h=th*(1.35*np.sqrt(s)*(1-s)+.12*(1-s)+.10*s**3+.04);cam=camber*4*s*(1-s)
    up=[c0+d*a+o*(cc+hh*.5) for a,hh,cc in zip(s,h,cam)];lo=[c0+d*a+o*(cc-hh*.5) for a,hh,cc in zip(s,h,cam)];return [tuple(p) for p in up+lo[::-1][0:]]
def arm(name,mat,a,b,r,c,sym=True,mid=None,seg=12,n=None): return tube(name,mat,[a,mid,b] if mid is not None else [a,b],r,chord=c,seg=seg,sym=sym,smooth=mid is not None,n=n or (8 if mid is not None else 2),up=(0,1,0))
def front(B):
    # shelf in front of the sidepod inlet with its end fin
    xs=np.r_[.345,.37,.42,np.linspace(.48,.86,7),.885,.897];zf=lambda x:np.interp(x,[.34,.37,.62,.87,.9],[-2.70,-2.755,-2.725,-2.645,-2.62]);zr=lambda x:np.interp(x,[.34,.45,.66,.9],[-2.30,-2.345,-2.325,-2.38]);yy=lambda x:np.interp(x,[.34,.5,.75,.9],[.668,.640,.622,.624])
    wing('shelf','PAINT',xs,lambda x:foil((yy(x)-.006,zf(x)),(yy(x)-.010,zr(x)),.026,n=10,camber=-.010),ang=40)
    ep=round_poly([(-2.86,.615),(-2.80,.652),(-2.42,.632),(-2.365,.600),(-2.34,.47),(-2.36,.30),(-2.46,.16),(-2.80,.13),(-2.88,.30)],[.02,.03,.03,.03,.06,.05,.04,.05,.06])
    plate('shelfend','CARBON',ep,.010,lambda a,b,c:(.899+c-.02*max(0,.45-b),b,a),sym=True,bevel=.003)
    plate('shelfcap','PAINT',[(-2.862,.617),(-2.80,.654),(-2.42,.634),(-2.362,.602),(-2.366,.585),(-2.42,.612),(-2.80,.632),(-2.86,.598)],.0125,lambda a,b,c:(.899+c,b,a),sym=True,bevel=.003)
    for i,(x,z0,z1,y1) in enumerate(((.80,-2.80,-2.36,.60),(.70,-2.86,-2.34,.612),(.58,-2.92,-2.38,.62),(.47,-2.98,-2.45,.62))):
        plate('barge%d'%i,'CARBON',round_poly([(z0,.10),(z0+.05,y1),(z1,y1-.02),(z1-.03,.10)],.03),.008,lambda a,b,c,x=x:(x+c+.06*(b-.3)*(1 if x>.6 else .4),b,a),sym=True,bevel=.002)
    # inlet: dark mouth behind the shelf and a splitter inside
    hexa('inlet','BLACK',[(x,y,z) for x in(.40,.70) for y in(.33,.585) for z in(-2.40,-1.75)],bevel=.02,sym=True)
    # mirrors on thin stalks
    c=np.array([.556,.692,-2.965]);M=[]
    for k,(z,s) in enumerate(((-.075,.45),(-.066,.72),(-.045,.90),(-.012,1.0),(.034,1.02),(.044,1.0))):
        a=np.linspace(0,tau,24,endpoint=False);ca,sa=np.cos(a),np.sin(a);r=(np.abs(ca)**11+np.abs(sa)**11)**(-1/11);M.append([(c[0]+.100*s*x+.012*y,c[1]+.0385*s*y+.010*x,c[2]+z+.02*x) for x,y in zip(ca*r,sa*r)])
    grid('mirror','PAINT',M,cv=True,caps=True,sym=True,ang=42);G=[]
    for s in(1.,.001): G.append([(c[0]+.088*s*x+.012*y,c[1]+.030*s*y+.010*x,c[2]+.0475+.02*x*s) for x,y in zip(ca*r,sa*r)])
    grid('mirrorglass','GLASS',G,cv=True,sym=True)
    arm('stalkA','PAINTD',(.475,.672,-2.955),(.30,.655,-2.88),.0055,.05);arm('stalkB','CARBON',(.52,.658,-2.95),(.44,.61,-2.62),.0045,.035)
    # front suspension and steering
    for nm,a,b,r,ch in(('fuA',(.165,.575,-4.36),(.715,.545,-4.215),.0085,.062),('fuB',(.20,.60,-3.86),(.715,.548,-4.17),.0085,.056),('flA',(.15,.285,-4.42),(.725,.215,-4.23),.009,.062),('flB',(.21,.31,-3.72),(.725,.215,-4.17),.009,.058),('ftr',(.19,.50,-4.05),(.715,.42,-4.06),.008,.05),('fpr',(.19,.60,-4.12),(.70,.24,-4.20),.010,.034)): arm(nm,'CARBONG',a,b,r,ch)
    plate('fduct','CARBON',round_poly([(-4.42,.20),(-4.40,.56),(-4.24,.665),(-4.02,.60),(-3.98,.24),(-4.15,.12)],.05),.05,lambda a,b,c:(.695+c,b,a),sym=True,bevel=.012)
    # nose cameras, pitot, front wing
    tube('pitot','WHITE',[(0,.575,-4.45),(0,.70,-4.46),(0,.845,-4.45)],[.0045,.0035,.002],seg=6,n=4)
    wing('nosecam','BLACK',[.10,.16,.19],lambda x:foil((.475,-4.86),(.472,-4.76),.03))
    ys=lambda x:np.interp(x,[0,.25,.5,.95],[.165,.15,.115,.10])
    for k,(z0,z1,dy,th,mt) in enumerate(((-5.42,-5.14,0.,.022,'PAINTD'),(-5.15,-5.00,.035,.014,'CARBON'),(-5.02,-4.90,.080,.012,'PAINT'))):
        wing('fw%d'%k,mt,np.linspace(.08 if k else .0,.93,9),lambda x:foil((ys(x)+dy*(.45+.55*min(x*1.4,1)),z0+.12*max(0,x-.3)),(ys(x)+(dy+.028)*(.45+.55*min(x*1.4,1)),z1+.10*max(0,x-.3)),th,camber=-.008))
    plate('fwend','PAINT',round_poly([(-5.36,.06),(-5.32,.22),(-4.95,.285),(-4.80,.25),(-4.78,.06)],.03),.010,lambda a,b,c:(.935+c+.03*(a+5.36),b,a),sym=True,bevel=.003)
    for x in(.07,): arm('fwpyl','PAINTD',(x,.33,-5.02),(x,.17,-5.26),.0065,.11,sym=True)
def rear(B):
    # ---- wing ----
    top=lambda x:.981-.030*np.exp(-(x/.040)**2)-.004*(x/.475)**2
    xs=np.unique(np.r_[np.linspace(0,.09,10),np.linspace(.12,.472,9)])
    flap=lambda x:foil((.8705,.668),(top(x),.594+.004*(x/.47)**2),.0155,n=11,camber=-.0105);wing('flap','WINGR',xs,flap,ang=48)
    tube('flapedge','PAINTL',[(x,top(x)+.0015,.5935) for x in xs],.0026,seg=6,n=len(xs)*2,smooth=True,sym=True)
    tube('slotline','LINE',[(x,.8665,.6735) for x in(0,.24,.471)],.0030,seg=6,n=3,smooth=False,sym=True)
    wing('mainplane','GLOSSB',[0,.12,.24,.36,.472],lambda x:foil((.812+.010*(x/.47)**2,.33),(.8635,.655),.040,n=13,camber=.030),ang=50)
    wing('mainlip','GLOSSB',[0,.24,.472],lambda x:foil((.800,.60),(.862,.668),.012,n=7,camber=-.006),ang=50)
    tube('drs','SEAM',[(0,.9475,.6215),(0,.915,.6445),(0,.878,.6700)],.0032,seg=6,n=8)
    # end plates: stepped rear edge, louvres, strip lamp
    H=[]
    for i in range(4):
        y=.9405-.0268*i;H.append(round_poly([(.200,y-.007),(.206,y+.004),(.455,y+.009),(.470,y+.004)],[.003,.003,.002,.002],3))
    def bend(a,b): t=min(max((.704-b)/.074,0),1);k=1-np.clip((a-.44)/.10,0,1);return -(.070*k+.006)*(1-sqrt(max(1-t*t,0)))-.012*k*t
    top=[(.170,.962),(.205,.982),(.640,.984),(.655,.935),(.840,.931),(.902,.918),(.915,.905),(.915,.70),(.912,.648),(.70,.636)];tr=[.012,.012,.004,.012,.02,.02,.012,.03,.02,.03]
    epL=round_poly(top+[(.50,.628),(.30,.630),(.21,.655),(.160,.70)],tr+[.05,.04,.03,.02]);epR=round_poly(top+[(.53,.632),(.470,.742),(.155,.744)],tr+[.03,.03,.01])
    for sg,ep in((1,epR),(-1,epL)): plate('endplate'+'LR'[sg>0],'PAINTE',ep,.011,lambda a,b,c:(sg*(.4755+c+(bend(a,b) if sg<0 else 0)+.006*np.clip((a-.2)/.7,0,1)),b,a),bevel=.0025,holes=H,cuts=.05)
    plate('epinner','CARBON',[(.50,.86),(.88,.86),(.88,.70),(.54,.70)],.004,lambda a,b,c:(.4665+c,b,a),sym=True,bevel=.001)
    box('stripframe','CARBON',(.4785,.859,.913),(.0125,.058,.006),bevel=.003,sym=True);box('strip','STRIP',(.4785,.859,.9195),(.0085,.050,.0035),bevel=.0025,sym=True)
    # foot under the end plate: a flared, twisted panel that ends in a point
    c=[np.array(q,float) for q in((.503,.630,.503),(.420,.641,.912),(.386,.566,.674),(.421,.450,.345))];n=9;G=np.zeros((n,n,3))
    for i,a in enumerate(np.linspace(0,1,n)):
        for j,b in enumerate(np.linspace(0,1,n)): G[i,j]=(c[0]*(1-a)+c[1]*a)*(1-b)+(c[3]*(1-a)+c[2]*a)*b+np.array([.022,.004,0])*(4*b*(1-b))*(.6+.4*sin(pi*a))
    f=grid_faces(n,n);v,q,t=evaluate(mesh_obj('foot',G.reshape(-1,3),f,solid=.009,bevel=.0022,seg=2),35);add('foot','PAINTE',v,q,t,True)
    box('footbar','METALW',(.478,.6335,.575),(.012,.0045,.070),bevel=.003,sym=True)
    # swan neck pylons and the small bar in front of them
    tube('pylonR','BLACK',[(.094,.850,.36),(.096,.80,.262),(.097,.745,.238),(.094,.703,.232),(.077,.660,.218),(.055,.618,.19)],[.0078]*6,chord=[.085,.070,.054,.050,.050,.055],seg=12,n=26,up=(1,0,0))
    tube('pylonL','BLACK',[(-.078,.850,.36),(-.076,.80,.265),(-.066,.755,.200),(-.044,.705,.105),(-.018,.655,.015),(-.004,.63,-.03)],[.0078]*6,chord=[.085,.070,.054,.050,.052,.060],seg=12,n=26,up=(1,0,0))
    tube('tbar','BLACK',[(.098,.7065,.238),(.02,.704,.13),(-.09,.700,.02),(-.185,.6945,-.075),(-.200,.6935,-.09)],[.0058,.0058,.0054,.0040,.0015],chord=[.050,.050,.046,.034,.02],seg=10,n=16)
    lathe('flange','BLACK',[(-.04,.050),(-.04,.074),(-.010,.076),(.002,.070),(.004,.056)],(0,.594,0),seg=32,axis='z',ang=35)
    # ---- exhaust ----
    lathe('exhaust','STEELB',[(.312,.0535),(.306,.0560),(.255,.0555),(.20,.0560),(.196,.0590),(.176,.0590),(.172,.0560),(.02,.0575),(-.10,.062)],(0,.588,0),seg=40,axis='z',ang=30)
    lathe('exhin','EXHIN',[(.312,.0535),(.300,.0500),(.18,.0485),(.02,.046),(.015,.001)],(0,.588,0),seg=40,axis='z')
    for s in(1,): tube('waste','STEELB',[(.055,.545,.28),(.055,.545,.05),(.05,.53,-.10)],.0165,seg=12,n=10,sym=True)
    tube('exhclamp','DMETAL',[(.058,.588,.186),(.080,.600,.186)],.006,seg=8,n=2,smooth=False,sym=True)
    # ---- gearbox and crash structure with the rain light ----
    gb=[(-.55,.175,.13,.50),(-.30,.150,.16,.53),(-.05,.125,.20,.545),(.12,.098,.27,.548),(.20,.078,.36,.545)];G=[]
    for z,w,y0,y1 in gb:
        a=np.linspace(0,tau,28,endpoint=False);ca,sa=np.cos(a),np.sin(a);r=(np.abs(ca)**4+np.abs(sa)**4)**(-1/4);G.append([(w*x,(y0+y1)/2+(y1-y0)/2*y,z) for x,y in zip(ca*r,sa*r)])
    grid('gearbox','DMETAL',G,cv=True,caps=True,ang=45)
    cs=[(.14,.066,.36,.530),(.45,.055,.385,.533),(.72,.049,.398,.538),(.835,.0485,.401,.5395)];G=[]
    for z,w,y0,y1 in cs:
        a=np.linspace(0,tau,32,endpoint=False);ca,sa=np.cos(a),np.sin(a);r=(np.abs(ca)**7+np.abs(sa)**7)**(-1/7);G.append([(w*x,(y0+y1)/2+(y1-y0)/2*y,z) for x,y in zip(ca*r,sa*r)])
    grid('crash','CARBONG',G,cv=True,caps=True,ang=40)
    for y in(.5445,): tube('crashedge','METAL',[(.056,.529,.16),(.047,.533,.45),(.0415,.5385,.81)],.0034,seg=6,n=6,sym=True)
    box('lampbody','BLACK',(0,.471,.842),(.0495,.0705,.022),bevel=.006,seg=3);box('lampface','LAMP',(0,.470,.8625),(.0445,.0655,.004),bevel=.003)
    # ---- rear suspension ----
    for nm,a,b,r,ch,m in(('ruA',(.085,.538,.235),(.60,.605,.03),.0095,.074,'CARBONG'),('ruB',(.125,.515,-.42),(.60,.600,-.05),.0085,.060,'CARBONG'),('rlA',(.10,.255,.17),(.63,.235,.035),.0095,.072,'CARBONG'),('rlB',(.15,.225,-.50),(.63,.232,-.03),.0095,.064,'CARBONG'),('rtr',(.10,.415,.20),(.62,.395,.115),.0075,.050,'CARBONG'),('rpr',(.13,.545,-.10),(.60,.265,.02),.0095,.034,'DMETAL')): arm(nm,m,a,b,r,ch)
    lathe('shaft','BLACK',[(.10,.036),(.18,.036),(.185,.021),(.52,.021),(.525,.040),(.63,.040)],(0,.36,0),seg=20,sym=True,ang=30)
    tube('hose','DMETAL',[(.09,.50,.02),(.20,.545,.05),(.36,.555,.03),(.52,.52,.02),(.58,.46,.05)],.0062,seg=7,n=26,sym=True);tube('hose2','BLACK',[(.10,.44,-.02),(.24,.47,.08),(.42,.46,.09),(.56,.42,.08)],.0075,seg=7,n=22,sym=True)
    # ---- brake duct drum with stacked winglets ----
    lathe('drum','CARBON',[(.665,.255),(.615,.262),(.560,.255),(.548,.235),(.548,.09),(.560,.06)],(0,.36,0),seg=44,sym=True,ang=35)
    plate('scoop','CARBON',round_poly([(-.34,.32),(-.36,.60),(-.26,.645),(-.12,.60),(-.08,.34),(-.2,.26)],.05),.075,lambda a,b,c:(.545+c,b,a),sym=True,bevel=.02,seg=3)
    def slat(nm,mt,A,B_,C,D,bul,lip):
        A,B_,C,D=[np.array(q,float) for q in(A,B_,C,D)];n=9;G=np.zeros((n,n,3))  # A top far, B top near, C bottom near, D bottom far
        for i,a in enumerate(np.linspace(0,1,n)):
            for j,b in enumerate(np.linspace(0,1,n)): G[i,j]=(A*(1-a)+B_*a)*(1-b)+(D*(1-a)+C*a)*b+np.array([-.7,.5,0])*bul*4*b*(1-b)*(.55+.45*sin(pi*min(a*1.2,1)))
        v,q,t=evaluate(mesh_obj(nm,G.reshape(-1,3),grid_faces(n,n),solid=.009,bevel=.002,seg=2),35);add(nm,mt,v,q,t);tube(nm+'lip','METALW',[g+np.array([.002,.003,0]) for g in G[:,0]],[lip*.8,lip,lip],seg=10,n=14,flat=.62)
    slat('duct1','PAINTW',(.572,.738,-.105),(.560,.744,.305),(.528,.676,.262),(.545,.668,-.185),.010,.0095);slat('duct2','PAINTW',(.545,.664,-.190),(.530,.670,.255),(.520,.618,.200),(.500,.590,-.300),.018,.0090)
    tube('ductnose','PAINTW',[(.560,.700,-.160),(.535,.655,-.215),(.512,.615,-.265),(.500,.585,-.26)],[.010,.022,.026,.010],seg=14,n=16)
    plate('ductback','CARBON',round_poly([(-.30,.50),(-.16,.72),(.28,.73),(.28,.50)],.03),.008,lambda a,b,c:(.585+c,b,a),bevel=.002)
    for i in range(3):
        x=.512+.030*i;P=[]
        for t in np.linspace(0,1,8): P.append((x+.010*t,.722-.090*t,.335+.050*sin(t*1.9)))
        tube('ductfin%d'%i,'METAL',P,[.0045]*3,chord=[.034,.046,.026],seg=10,n=10,up=(1,0,0))
    plate('finplate','CARBON',round_poly([(.26,.715),(.37,.715),(.40,.60),(.36,.50),(.20,.48)],.02),.006,lambda a,b,c:(.618+c,b,a),bevel=.002)
    plate('ductL','CARBON',round_poly([(-.30,.42),(-.30,.575),(-.22,.60),(.06,.60),(.10,.565),(.10,.42)],.03),.10,lambda a,b,c:(-.585+c,b,a),bevel=.022,seg=3)
    for i,(y,z0,z1,x0,x1) in enumerate(((.255,-.05,.17,.415,.565),(.215,.0,.23,.42,.575),(.172,.04,.27,.43,.585),(.128,.06,.29,.44,.59))): # lower winglets inside the wheel
        G=[[(x,yy,zz) for yy,zz in foil((y+.02*(x-x0)/(x1-x0),z0+.05*(x1-x)),(y+.018+.02*(x-x0)/(x1-x0),z1),.007,n=6,camber=-.005)] for x in np.linspace(x0,x1,4)];grid('lowwing%d'%i,'METALW' if i<2 else 'CARBONG',G,cv=True,caps=True,sym=True)
    plate('lowend','CARBONG',round_poly([(-.05,.10),(-.06,.28),(.12,.29),(.30,.17),(.29,.10)],.02),.005,lambda a,b,c:(.418+c,b,a),sym=True,bevel=.0015)
    # ---- floor, diffuser ----
    fl=round_poly([(0,-3.35),(.20,-3.30),(.62,-2.84),(.80,-2.60),(.80,-1.3),(.785,-.80),(.62,-.62),(.585,-.50),(.575,-.30),(0,-.30)],[0,.03,.10,.05,.1,.05,.05,.03,.02,0])
    plate('floor','CARBON',fl,.016,lambda a,b,c:(a,.070+c+.012*np.clip((a-.6)/.2,0,1),b),sym=True,bevel=.006,cuts=.35)
    for i in range(6): z=-2.25+.24*i;plate('edgefin%d'%i,'CARBONG',round_poly([(z,.085),(z+.03,.135),(z+.17,.128),(z+.185,.085)],.01),.004,lambda a,b,c:(.775+c+.02*(a-z),b,a),sym=True,bevel=.0012)
    for i in range(4): z=-.80+.062*i;plate('tyrefin%d'%i,'METALW' if i%2 else 'CARBONG',round_poly([(z,.08),(z+.012,.165-.012*i),(z+.055,.155-.012*i),(z+.06,.08)],.006),.004,lambda a,b,c,i=i:(.665-.030*i+c+.12*(a-z),b,a),sym=True,bevel=.0012)
    tube('floorlip','CARBONG',[(.79,.098,-2.55),(.80,.100,-1.9),(.80,.100,-1.25),(.775,.098,-.86),(.63,.098,-.64)],.0065,seg=8,n=36,sym=True)
    dx=np.linspace(0,.505,14);dy=lambda x:np.interp(x,[0,.20,.38,.45,.49,.505],[.350,.347,.338,.325,.298,.262]);G=[]
    for t in np.linspace(0,1,14):
        z=-.36+.90*t+.02*0;G.append([(x*(1+.02*t),.072+(dy(x)-.072)*(t**1.25)*(1 if x<.5 else .98),z+.03*(x/.5)**2*t) for x in dx])
    grid('diffroof','CARBON',G,sym=True,ang=60);tube('difflip','CARBONG',[(x*1.02,dy(x)+.004,.543+.03*(x/.5)**2) for x in dx],.0048,seg=8,n=30,sym=True);tube('diffgurney','METAL',[(x*1.02,dy(x)+.012,.538+.03*(x/.5)**2) for x in dx[5:]],.0020,seg=6,n=20,sym=True)
    side=[(-.36,.055),(-.36,.085),(.0,.15),(.30,.235),(.545,.272),(.565,.24),(.57,.055)];plate('diffside','CARBONG',round_poly(side,[.0,.01,.05,.05,.01,.02,.03]),.007,lambda a,b,c:(.513+c,b,a),sym=True,bevel=.002)
    for i,x in enumerate((.10,.215,.325,.425)):
        plate('strake%d'%i,'DARK',round_poly([(-.05+.03*i,.055),(-.05+.03*i,.12),(.25,.20),(.52,.31-.012*i),(.56,.30-.012*i),(.575,.055)],[0,.02,.05,.01,.02,.02]),.006,lambda a,b,c,x=x:(x+c+.05*a,b,a),sym=True,bevel=.002)
    tube('diffstay','METAL',[(.20,.352,.50),(.12,.40,.40)],.0045,seg=7,n=2,smooth=False,sym=True);tube('foottie','METAL',[(.505,.265,.555),(.53,.205,.565),(.532,.15,.565)],.005,seg=7,n=8,sym=True);box('foottip','CARBONG',(.545,.146,.566),(.020,.0045,.012),bevel=.002,sym=True)
    # beam wing between the end plates' lower part and the crash structure
    wing('beam','CARBONG',[.055,.15,.28,.40],lambda x:foil((.440+.02*(x/.4),.40),(.470+.02*(x/.4),.56),.012,camber=-.008))
def tyre(name,x,z,w,sym=True,red=True,seg=72):
    h=w/2;Rm=.232
    # tread and shoulders, slightly crowned, bulging side walls; x- is the inner side
    P=[(-h+.030,Rm),(-h+.012,.246),(-h+.002,.270),(-h,.298),(-h+.007,.3235),(-h+.021,.3430),(-h+.044,.3545),(-h+.080,.3590),(-h*.45,.3602),(0,.3606),(h*.45,.3602),(h-.080,.3590),(h-.044,.3545),(h-.021,.3430),(h-.007,.3235),(h,.298),(h-.002,.270),(h-.012,.246),(h-.030,Rm)]
    p=smooth_path([(a,b,0) for a,b in P],46)[:,:2];lathe(name,'RUBBER',p,(x,R_,z),seg=seg,sym=sym,ang=60)
    for s in(1,-1): # coloured band on the side wall
        b=[(s*(h-.0062),.3180),(s*(h+.0006),.3115),(s*(h+.0014),.3000),(s*(h+.0004),.2885),(s*(h-.0010),.2830)];lathe(name+'band%d'%(s>0),'RING',b if s>0 else b[::-1],(x,R_,z),seg=seg,sym=sym,ang=60)
    # rim: lip, barrel, dish with ten spokes, nut
    o=h-.030;lathe(name+'lip','METAL',[(o-.002,.234),(o+.008,.231),(o+.010,.224),(o+.002,.217),(o-.020,.213)],(x,R_,z),seg=seg,sym=sym,ang=40)
    lathe(name+'dish','RIM',[(o-.020,.213),(o-.050,.208),(o-.085,.196),(o-.098,.150),(o-.088,.085),(o-.070,.060),(o-.066,.052)],(x,R_,z),seg=seg,sym=sym,ang=40)
    lathe(name+'nut','METALW',[(o-.066,.052),(o-.045,.050),(o-.030,.040),(o-.022,.026),(o-.020,.001)],(x,R_,z),seg=24,sym=sym,ang=30)
    lathe(name+'inner','CARBON',[(-h+.030,.232),(-h+.050,.222),(-h+.10,.215),(-h+.11,.10),(-h+.11,.001)],(x,R_,z),seg=40,sym=sym,ang=40)
def wheels():
    tyre('rt',XR,0,WR);tyre('ft',XF,ZF,WF,seg=56)
