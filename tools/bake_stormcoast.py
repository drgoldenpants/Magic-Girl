"""The coast under shots H and N (both fly over the same one): ridged headland, a bay with a turquoise edge, a lagoon behind a thread of sand, a rocky point with a chain of islets.
Laid out after outlines measured in the clip. Units: height of the camera; x to the right of the flight, z along it. The sun stands low at the right.
usage: bake_stormcoast.py [out.webp] -> assets/storm_coast.webp (rgb display colours; alpha 0 open sea .. .5 coastal water, 1 land)"""
import numpy as np,cv2,ctypes as ct,os,subprocess,sys
HERE=os.path.dirname(os.path.abspath(__file__));WORK=os.environ.get('OUT','/tmp/cloudbake').rstrip('/')+'/clouds';os.makedirs(WORK,exist_ok=True);SO=WORK+'/libterr.so';SRC=HERE+'/bake_terrain.c'
if not os.path.exists(SO) or os.path.getmtime(SO)<os.path.getmtime(SRC):subprocess.check_call(['gcc','-O3','-march=native','-ffast-math','-shared','-fPIC','-o',SO,SRC,'-lm'])
T=ct.CDLL(SO);P=lambda a:a.ctypes.data_as(ct.c_void_p);cf=ct.c_float
X0,X1,Z0,Z1,PU=-1.10,1.90,.20,6.60,270;W,H=int(round((X1-X0)*PU)),int(round((Z1-Z0)*PU));yy,xx=np.mgrid[0:H,0:W].astype(np.float32);X=X0+(xx+.5)/PU;Z=Z1-(yy+.5)/PU
def fbm(n0,oct=5,g=.5,seed=1,rot=.35,st_=(1,1)):
    r=np.random.default_rng(seed);o=np.zeros((H,W),np.float32);a=1;s=0
    for i in range(oct):
        n=n0*2.03**i;c,q=np.cos(rot+i*.9*(st_==(1,1))),np.sin(rot+i*.9*(st_==(1,1)));u=((X*c-Z*q)*n*st_[0]+97.3);v=((X*q+Z*c)*n*st_[1]+97.3);k=r.random((256,256)).astype(np.float32)
        o+=a*np.clip(cv2.remap(k,np.mod(u,253.).astype(np.float32)+1,np.mod(v,253.).astype(np.float32)+1,cv2.INTER_CUBIC),0,1);s+=a;a*=g
    return o/s
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));G=lambda a,s:cv2.GaussianBlur(a,(0,0),s);C=lambda *v:np.array(v,np.float32);mix=lambda a,b,t:a+(b-a)*(t[...,None] if np.ndim(t)==2 else t)
def poly(p):m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.round(np.stack([(np.array(p)[:,0]-X0)*PU,(Z1-np.array(p)[:,1])*PU],-1)*16).astype(np.int32)],255,cv2.LINE_AA,4);return (m>127).astype(np.uint8)
def sdf(*ps):
    m=np.maximum.reduce([poly(p) for p in ps]);return (cv2.distanceTransform(m,cv2.DIST_L2,5)-cv2.distanceTransform(1-m,cv2.DIST_L2,5))/PU
def line(p):
    """distance to a line of points and the place along it"""
    d=np.full((H,W),9.,np.float32);p=np.array(p,np.float32)
    for a,b in zip(p[:-1],p[1:]):v=b-a;t=np.clip(((X-a[0])*v[0]+(Z-a[1])*v[1])/(v@v),0,1);d=np.minimum(d,np.hypot(X-a[0]-t*v[0],Z-a[1]-t*v[1]))
    return d
LAND=[(.30,3.08),(.27,2.90),(.25,2.66),(.22,2.45),(.16,2.25),(.10,2.10),(-.02,2.07),(-.12,2.03),(-.20,1.95),(-.25,1.80),(-.29,1.62),(-.28,1.45),(-.29,1.30),(-.26,1.15),(-.19,1.03),(-.12,.95),(-.03,.88),(.01,.98),(.03,1.12),(.08,1.27),(.15,1.21),(.20,1.27),(.27,1.40),(.38,1.47),(.50,1.55),(.62,1.60),(.74,1.66),(.76,1.88),(.82,2.10),(.92,2.36),(1.04,2.62),(1.18,2.9),(1.26,3.2),(1.20,3.5),(1.05,3.66),(.92,3.5),(.80,3.36),(.68,3.25),(.58,3.14),(.46,3.06),(.36,3.04)]
SPIT=[(.29,3.02),(.325,3.12),(.345,3.25),(.36,3.5),(.41,3.75),(.46,3.95),(.50,4.10)]
HEAD=[(.385,4.53),(.44,4.47),(.48,4.52),(.56,4.50),(.58,4.42),(.64,4.35),(.66,4.28),(.60,4.22),(.54,4.15),(.49,4.10),(.45,4.10),(.42,4.20),(.43,4.35),(.41,4.45)]
SHARK=[(.66,4.28),(.72,4.30),(.78,4.33),(.86,4.36),(.92,4.32),(.97,4.26),(1.01,4.22),(.94,4.20),(.88,4.19),(.80,4.17),(.74,4.14),(.78,4.20),(.80,4.24),(.72,4.26)]
ROUND=[(1.03,4.16),(1.12,4.24),(1.18,4.32),(1.22,4.36),(1.27,4.34),(1.29,4.28),(1.26,4.18),(1.22,4.08),(1.17,4.05),(1.10,4.10)]
PIPE=[(.47,3.30),(.50,3.36),(.60,3.43),(.70,3.50),(.80,3.56),(.92,3.70),(.90,3.60),(.80,3.49),(.70,3.43),(.60,3.37),(.52,3.31)]
SMALL=[[(-.56,.58),(-.47,.56),(-.40,.44),(-.34,.28),(-.42,.34),(-.52,.46)],[(-.76,.64),(-.68,.62),(-.62,.48),(-.72,.48)],[(.07,1.08),(.13,1.06),(.14,1.13),(.08,1.14)],[(.26,.90),(.32,.90),(.35,.97),(.29,.97)]]
BARS=[[(.49,1.01),(.505,1.10),(.485,1.20),(.50,1.30)],[(.455,1.02),(.44,1.10),(.43,1.19)],[(.55,1.14),(.53,1.24),(.55,1.33)],[(.93,1.29),(.975,1.42),(.99,1.55),(1.05,1.70),(1.12,1.78)],[(1.13,1.80),(1.19,1.90),(1.22,2.10)],[(1.01,1.36),(1.05,1.50)],[(-.62,1.62),(-.55,1.52),(-.50,1.40)],[(-.56,1.36),(-.50,1.24)],[(-.50,1.10),(-.44,1.13),(-.38,1.05)],[(.58,1.56),(.66,1.63),(.72,1.58)],[(.66,1.50),(.73,1.55)]]
rough=fbm(3.1,8,.60,3)-.5;fine=fbm(11,6,.62,5)-.5;tiny=fbm(34,4,.6,6)-.5;south=st(1.95,1.35,Z)
ds=line(SPIT);db=np.minimum.reduce([line(b) for b in BARS])+np.abs(fine)*.022;e=np.maximum.reduce([sdf(LAND)+(rough*.11+fine*.10)+south*((fbm(3.4,4,.55,71)-.5)*.10+rough*.08+(fbm(12,4,.6,95,.05,(1,.20))-.5)*.26),.0055-ds+(fbm(20,3,.6,8)-.5)*.010,sdf(HEAD)+rough*.03+fine*.05,sdf(SHARK)+fine*.025+tiny*.015,sdf(ROUND)+rough*.03+fine*.04,sdf(PIPE)+fine*.020+tiny*.012,.0035-db,sdf(*SMALL)+rough*.10+fine*.14+tiny*.03])
rx,rz=X-.60,(Z-6.2)*.9;rr=np.hypot(rx,rz);e=np.maximum(e,np.where(rr<.24,.012-abs(rr-.10-.05*np.sin(3*np.arctan2(rz,rx)+1))*.7+(fbm(16,5,.62,51)-.5)*.16,-9))      # far islets: a crumbled ring
land=e>0;n,lb,s_,_=cv2.connectedComponentsWithStats(land.astype(np.uint8),connectivity=4);land&=~np.isin(lb,np.where(s_[:,4]<5)[0]);n,lb,s_,_=cv2.connectedComponentsWithStats((~land).astype(np.uint8),connectivity=4);land|=np.isin(lb,np.where(s_[:,4]<30)[0])
d_in=cv2.distanceTransform(land.astype(np.uint8),cv2.DIST_L2,5)/PU;d_out=cv2.distanceTransform((~land).astype(np.uint8),cv2.DIST_L2,5)/PU
# relief: rivers cut into the rising land, ridges between them; lit by the low sun
up=(.5+1.2*st(.42,.70,fbm(2.3,4,.5,8))*st(.02,.25,d_in))*(.25+1.5*st(.32,.72,fbm(7.5,5,.58,9)));Kf=(.55+.9*fbm(6,4,.55,10)).astype(np.float32);S=PU/280
ld=land.astype(np.uint8).copy();rg=fbm(13,3,.55,16,.10,(1,.16));h=(((fbm(11,6,.6,14)-.2)*5+9*(rg-.4)*st(2.35,2.05,Z)*st(.5,.3,X))*S*land).astype(np.float32).copy();h[h<0]=0;A=np.zeros((H,W),np.float32);T.erode(P(h),P(ld),P((up*.30*S).astype(np.float32).copy()),P(Kf.copy()),W,H,60,cf(.085),cf(.36),cf(.030),P(A));hh=h*land
def relief(ex,el_,ang=62.):
    D=int(np.ceil(np.hypot(W,H)))+8;M=cv2.getRotationMatrix2D((W/2,H/2),ang,1);M[:,2]+=[D/2-W/2,D/2-H/2];hr=cv2.warpAffine(G(hh,.6)*ex,M,(D,D),flags=cv2.INTER_LINEAR);gy,gx=np.gradient(hr);el=np.radians(el_);dif=np.clip((gy*np.cos(el)+np.sin(el))/np.sqrt(1+gx*gx+gy*gy),0,1.2).astype(np.float32);sh=np.zeros((D,D),np.float32);T.shadow(P(hr.astype(np.float32).copy()),D,D,cf(np.tan(el)),cf(2.0),P(sh));return cv2.warpAffine(dif*(.25+.75*G(sh,.8)),M,(W,H),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)
lit=relief(1.5,24);m_=G(lit*land,14)/np.maximum(G(land.astype(np.float32),14),.05);s_=np.sqrt(np.maximum(G((lit-m_)**2*land,14)/np.maximum(G(land.astype(np.float32),14),.05),1e-4));rl=np.clip((lit-m_)/s_,-2,2);crest=np.clip((G(hh,.6)-G(hh,1.8))/(.55*S),-1,1);basin=np.clip((G(hh,3)-G(hh,16))/5.,-1,1)
blob_=lambda x,z,rx,rz:np.exp(-(((X-x)/rx)**2+((Z-z)/rz)**2));q1,q2,q3=fbm(2.6,6,.58,20),fbm(8,5,.60,21),fbm(36,4,.65,22)
# painted land: shade tinted by the blue air, rose-brown slopes, thin tan crests, warm plains in the middle; the far point, the islets and the south are dark rock with pale threads
l=np.clip(.36+.15*rl+.16*basin+.60*(q1-.5)+.50*(q2-.5)+.10*(q3-.5),0,1);col=mix(C(40,37,90),C(88,61,102),st(.08,.40,l));col=mix(col,C(142,95,110),st(.38,.72,l));col=mix(col,C(200,146,146),st(.20,.80,crest)*(.20+.80*st(.30,.7,l))*.62)
warm=np.clip(st(.46,.62,q1*.6+q2*.4)*.45+.75*blob_(.44,1.92,.24,.30)*st(.35,.58,q2),0,1);col=mix(col,C(186,124,114)*(.62+.6*l)[...,None],warm)
rocky=np.clip(np.maximum(st(3.12,3.24,Z)*np.maximum(st(3.75,3.9,Z),(sdf(PIPE)>-.03)*1.),.45*south),0,1);dark=mix(C(36,34,78),C(78,56,94),st(.35,.75,l));dark=mix(dark,C(178,146,172),st(.25,.80,crest)*.60);col=mix(col,dark,rocky)
sk=fbm(15,5,.6,81,.05,(1,.17));sk=(sk-G(sk,16))/np.sqrt(G((sk-G(sk,16))**2,40));sr=np.clip(south+st(2.6,2.1,Z)*.5,0,1);col=mix(col,C(188,128,146),st(.35,1.9,sk)*sr*.70);col=mix(col,C(32,32,86),st(.2,1.7,-sk)*sr*.60);town=np.exp(-(((X-.045)/.030)**2+((Z-1.33)/.050)**2)**1.5)*st(.35,.55,fbm(24,3,.6,82));col=mix(col,C(216,118,134),town*.9)
low=st(.56,.36,fbm(6,5,.6,90))*np.exp(-(d_in/.11)**1.3);col=mix(col,C(24,38,112),low*.90*(1-.6*rocky*(1-south)))      # low ground near the shore melts into the sea
# pale threads: paths and dry river beds, and lights of villages near the shore
v=abs(fbm(3.6,4,.5,33)-.5);road=st(.010,.002,v)*st(.40,.55,fbm(2.1,3,.5,34))*(1-rocky);col=mix(col,C(190,146,144),road*.40)
col=mix(col,np.stack([col.mean(2)*1.10,col.mean(2)*.82,col.mean(2)*1.12],-1),.25)
r=np.random.default_rng(61);sp=G((r.random((H,W))>.975).astype(np.float32),.55)*3.0;glint=np.clip(sp*(np.exp(-d_in/.014)*st(.44,.62,fbm(9,4,.6,62))*1.3+.12*st(.62,.74,fbm(8,5,.6,63))),0,1)*land;rgb=mix(np.clip(col,0,255),C(232,216,232),glint*.75)
# water: turquoise edge of the bay, milky lagoon that turns green towards the land, darker hole in the middle, foam on the thread of sand
wob=lambda m,s,k=1:cv2.remap(G(m.astype(np.float32),s),xx+rough*PU*.22*k,yy+fine*PU*.30*k,cv2.INTER_LINEAR)
LAG=[(.33,3.06),(.36,3.3),(.375,3.5),(.42,3.75),(.47,3.95),(.52,4.10),(.62,4.22),(.75,4.24),(.90,4.22),(1.04,4.20),(1.14,4.08),(1.2,3.9),(1.12,3.74),(.98,3.66),(.86,3.48),(.70,3.28),(.52,3.1)];OUT_=[(.40,4.62),(.62,4.66),(.95,4.62),(1.30,4.56),(1.46,4.35),(1.42,4.0),(1.25,3.9),(1.0,4.1),(.66,4.2),(.5,4.3)];BAY=[(-.33,2.03),(-.20,1.98),(-.10,2.05),(.06,2.11),(.00,2.20),(-.10,2.42),(-.12,2.66),(-.08,2.92),(-.15,2.98),(-.25,2.84),(-.30,2.5),(-.33,2.2)];SOUTH=[(-.50,1.0),(-.3,.96),(-.02,.92),(.2,1.0),(.1,1.08),(-.1,.98),(-.24,1.12),(-.30,1.4),(-.42,1.55),(-.56,1.4)]
lg=np.clip(wob(poly(LAG),PU*.018,.4)*1.15,0,1);ou=np.clip(wob(poly(OUT_),PU*.07),0,1);by=np.clip(wob(poly(BAY),PU*.028,.7)*1.15,0,1);so=np.clip(wob(poly(SOUTH),PU*.05)*.7+np.exp(-(db/.050)**1.1)*.55*st(.36,.62,fbm(7,4,.6,48)),0,1)
sn=fbm(2.4,5,.5,41);sw=fbm(5,4,.5,42,.9,(1,.45));blob=lambda x,z,rx,rz:np.exp(-(((X-x)/rx)**2+((Z-z)/rz)**2))
lagc=mix(C(48,142,196),C(96,190,212),st(.34,.66,sn*.6+sw*.4+.10*(Z-3.7)));lagc=mix(lagc,C(158,200,160),np.clip(1.05*blob(.86,3.92,.14,.22)+.55*blob(.62,3.16,.16,.10)+.35*blob(.98,4.05,.12,.12),0,1)*st(.25,.6,sw));lagc=mix(lagc,C(44,118,190),.62*blob(.63,3.80,.09,.16)*st(.3,.6,sn+.1))
bayc=mix(C(30,128,204),C(74,184,220),st(.32,.62,sn*.5+sw*.5+.5*(-.12-X)));near=np.exp(-(d_out/.055)**1.2)
wc=np.broadcast_to(C(22,84,168),(H,W,3));wc=mix(wc,C(34,122,176),ou);wc=mix(wc,C(44,128,178),so);wc=mix(wc,bayc,by);wc=mix(wc,lagc,lg);wc=mix(wc,C(92,176,206),near*.30*np.maximum(lg,by))
wa=np.clip(np.maximum.reduce([lg*1.1,by*1.05,ou*.72*st(.25,.6,sn+.15),so*.7,near*.30*st(.35,.62,fbm(5,4,.6,49))]),0,1)
surf=np.exp(-np.maximum(d_out-.0005,0)/.0040)*np.exp(-d_in/.0025)*st(.44,.60,fbm(17,4,.65,44)*.75+q3*.25);dots=np.maximum(np.exp(-(ds/.0050)**2)*st(.42,.62,fbm(46,2,.5,45))*(Z>3.0)*(Z<4.14),np.exp(-(db/.0060)**2)*st(.30,.55,fbm(13,4,.6,47))*.95)
al=G(land.astype(np.float32),.55);out=mix(wc,rgb,al);foam=np.clip(np.maximum(surf*(.75+.25*south)*st(.35,.55,fbm(3,3,.5,46)+.12+.10*south),dots*1.0),0,1);out=mix(out,C(232,224,240),foam*.85);out=np.clip(out,0,255);edge=np.minimum(np.minimum(xx,W-xx),np.minimum(yy,H-yy))
a2=np.maximum(np.maximum(al*st(0,14,edge),wa*.5*st(0,60,edge)),foam*.5)
if __name__=='__main__':
    from PIL import Image
    p=sys.argv[1] if len(sys.argv)>1 else HERE+'/../assets/storm_coast.webp';im=np.dstack([out,a2*255]).round().astype(np.uint8);Image.fromarray(im,'RGBA').save(p,quality=76,alpha_quality=70,method=6,exact=True);print(im.shape,os.path.getsize(p)//1024,'KB')
