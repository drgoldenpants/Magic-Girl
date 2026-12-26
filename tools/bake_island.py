"""Island below the sky shots: coast drawn from the clip's proportions and broken up by a fractal, relief from a landscape evolution
model (bake_terrain.c), land cover, towns, shallows and low sunlight painted into one texture.
Units: camera altitude (3000 m); map x to the right, z away from the sun.
usage: bake_island.py [out dir]  -> assets/sky_isle.webp (rgb display colours; alpha 0 open sea .. .5 coastal water, 1 land)"""
import numpy as np,cv2,ctypes as ct,os,subprocess,sys
HERE=os.path.dirname(os.path.abspath(__file__));WORK=os.environ.get('OUT','/tmp/cloudbake').rstrip('/')+'/clouds';os.makedirs(WORK,exist_ok=True);SO=WORK+'/libterr.so';SRC=HERE+'/bake_terrain.c'
if not os.path.exists(SO) or os.path.getmtime(SO)<os.path.getmtime(SRC):subprocess.check_call(['gcc','-O3','-march=native','-ffast-math','-shared','-fPIC','-o',SO,SRC,'-lm'])
T=ct.CDLL(SO);P=lambda a:a.ctypes.data_as(ct.c_void_p);f=ct.c_float
X0,X1,Z0,Z1=-2.6,1.5,-5.1,-.2;PU=340;W,H=int(round((X1-X0)*PU)),int(round((Z1-Z0)*PU));R=np.random.default_rng(12)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);X=X0+(xx+.5)/PU;Z=Z0+(yy+.5)/PU
def fbm(n0,oct=5,g=.5,seed=1,rot=.35,str_=(1,1)):
    # value noise, octaves turned against each other so that no grid shows
    r=np.random.default_rng(seed);o=np.zeros((H,W),np.float32);a=1;s=0
    for i in range(oct):
        n=n0*2.03**i;c,q=np.cos(rot+i*.9),np.sin(rot+i*.9);u=((X*c-Z*q)*n*str_[0]+97.3);v=((X*q+Z*c)*n*str_[1]+97.3);k=r.random((256,256)).astype(np.float32);o+=a*np.clip(cv2.remap(k,np.mod(u,253.).astype(np.float32)+1,np.mod(v,253.).astype(np.float32)+1,cv2.INTER_CUBIC),0,1);s+=a;a*=g
    return o/s
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
MAIN=[(.76,-.66),(.66,-.71),(.52,-.69),(.40,-.79),(.28,-.81),(.16,-.90),(.04,-.98),(-.06,-1.08),(-.18,-1.20),(-.23,-1.36),(-.17,-1.48),(-.27,-1.60),(-.24,-1.78),(-.36,-1.92),(-.50,-2.02),(-.60,-2.16),(-.66,-2.36),(-.74,-2.56),(-.86,-2.80),(-1.0,-3.1),(-1.12,-3.5),(-1.2,-4.0),(-1.25,-4.6),(-1.0,-5.0),(-.5,-4.95),(-.1,-4.7),(.05,-4.3),(.10,-3.9),(.19,-3.6),(.27,-3.3),(.34,-3.05),(.42,-2.85),(.50,-2.68),(.56,-2.5),(.60,-2.3),(.66,-2.05),(.70,-1.85),(.67,-1.66),(.73,-1.5),(.70,-1.3),(.77,-1.1),(.74,-.95),(.86,-.74)]
WEST=[(-2.2,-1.15),(-2.0,-1.3),(-1.80,-1.55),(-1.62,-1.8),(-1.50,-2.05),(-1.38,-2.3),(-1.32,-2.6),(-1.27,-2.9),(-1.25,-3.2),(-1.25,-3.6),(-1.4,-3.85),(-1.58,-3.6),(-1.72,-3.2),(-1.84,-2.9),(-1.96,-2.6),(-2.06,-2.3),(-2.2,-2.0),(-2.35,-1.7),(-2.42,-1.4)]
blob=lambda x,z,a,b,r,n=14:[(x+(a*np.cos(t)*np.cos(r)-b*np.sin(t)*np.sin(r))*(1+.22*np.sin(3*t+x*9)),z+(a*np.cos(t)*np.sin(r)+b*np.sin(t)*np.cos(r))*(1+.2*np.cos(2*t+z*7))) for t in np.linspace(0,6.283,n,False)]
SMALL=[blob(-1.06,-2.12,.05,.20,.12),blob(-1.02,-2.55,.05,.12,-.3),blob(-1.24,-1.72,.045,.10,.2),blob(-1.0,-1.72,.03,.07,.1),blob(1.18,-.62,.055,.12,-.5),blob(1.29,-.42,.04,.05,.3)]
def sdf(ps):
    m=np.zeros((H,W),np.uint8)
    for p in ps:cv2.fillPoly(m,[np.round((np.array(p)-[X0,Z0])*PU*16).astype(np.int32)],255,cv2.LINE_AA,4)
    m=(m>127).astype(np.uint8);return (cv2.distanceTransform(m,cv2.DIST_L2,5)-cv2.distanceTransform(1-m,cv2.DIST_L2,5))/PU
s0,sw,s1=sdf([MAIN]),sdf([WEST]),sdf(SMALL);east=st(.1,.7,X)*st(-1.0,-1.7,Z)
# drowned valleys: the coast is where a rough height field meets the water; the eastern shore is smoother
rough=fbm(2.4,8,.60,3)-.5;fine=fbm(9,6,.62,5)-.5;am=.80*(1-.68*east);e0=s0+rough*am+fine*.13*(1-.5*east);e1=sw+rough*.55+fine*.16;e2=s1+rough*.12+fine*.12
# ring of low islets round a lagoon off the south-eastern cape
rx,rz=X-.88,(Z+1.09)*.80;rr=np.hypot(rx,rz);ra=np.arctan2(rz,rx);ring=.017-abs(rr-.076-.016*np.sin(3*ra+1))+(fbm(20,5,.6,51)-.5)*.11-.020*st(.4,1.3,np.cos(ra+2.4)+1);e3=ring
el_=np.maximum.reduce([e0,e1,e2,e3]);land=el_>0
n,lb,stt,_=cv2.connectedComponentsWithStats(land.astype(np.uint8),connectivity=4);land&=~np.isin(lb,np.where(stt[:,4]<7)[0])
n,lb,stt,_=cv2.connectedComponentsWithStats((~land).astype(np.uint8),connectivity=4);land|=np.isin(lb,np.where(stt[:,4]<60)[0])
d_in=cv2.distanceTransform(land.astype(np.uint8),cv2.DIST_L2,5)/PU;d_out=cv2.distanceTransform((~land).astype(np.uint8),cv2.DIST_L2,5)/PU
# relief: many small massifs, higher on the western island and along the spine of the main one
west=G((sw>-.08).astype(np.float32),PU*.08);n1=fbm(1.7,4,.5,8);n2=fbm(6.5,5,.58,9);low=st(-1.9,-1.1,Z)*(1-west);up=(.45+1.5*west+.9*st(.42,.70,n1)*st(.02,.30,d_in))*(.25+1.6*st(.32,.72,n2))*(1-.45*low);Kf=(.55+.9*fbm(6,4,.55,10)).astype(np.float32);S=PU/280
ld=land.astype(np.uint8).copy();h=((fbm(11,6,.6,14)-.2)*5*S*land).astype(np.float32).copy();h[h<0]=0;A=np.zeros((H,W),np.float32)
T.erode(P(h),P(ld),P((up*.30*S).astype(np.float32).copy()),P(Kf.copy()),W,H,70,f(.085),f(.36),f(.030),P(A));hh=h*land
print('height cells pct',np.percentile(hh[land],[50,90,99]).round(1),'land',round(land.mean(),3))
# light: sun 16 degrees above the horizon in -z; the relief is exaggerated because the air softens it
ex=1.5;gy,gx=np.gradient(G(hh,.6)*ex);nl=1/np.sqrt(1+gx*gx+gy*gy);el=np.radians(21);dif=np.clip((gy*np.cos(el)+np.sin(el))*nl,0,1.2);sh=np.zeros((H,W),np.float32);T.shadow(P((hh*ex).astype(np.float32).copy()),W,H,f(np.tan(el)),f(2.0),P(sh));sh=G(sh,.6);lit=dif*(.10+.90*sh);slope=np.sqrt(gx*gx+gy*gy)/ex;cv_=(G(hh,7)-G(hh,1.2))
C=lambda *v:np.array(v,np.float32);mix=lambda a,b,t:a+(b-a)*(t[...,None] if np.ndim(t)==2 else t)
def nz(u,v,seed,oct=1,g=.55):
    """value noise in free coordinates, 0..1, centred on .5"""
    r=np.random.default_rng(seed);o=np.zeros((H,W),np.float32);a=1;t=0
    for i in range(oct):k=r.random((256,256)).astype(np.float32);o+=a*np.clip(cv2.remap(k,np.mod(u*2.03**i+31.7*i,253.).astype(np.float32)+1,np.mod(v*2.03**i+17.3*i,253.).astype(np.float32)+1,cv2.INTER_CUBIC),0,1);t+=a;a*=g
    return o/t
def eq(v,s=.16):
    """local contrast brought to an even level; result round 0"""
    m=G(v,PU*s);return (v-m)/np.sqrt(G((v-m)**2,PU*s)+1e-5)
# the lie of the land as in the clip (map units): red plateaux in the north-west with ravines below them, a dark valley from north to south,
# east of it long ridges side by side, crinkled terraces further south, a round red hill, a dark rugged cape with sunlit cliffs, towns in the south-east
wx,wz=X+(fbm(3.1,5,.55,70)-.5)*.34+(fbm(13,4,.6,72)-.5)*.07,Z+(fbm(3.1,5,.55,71)-.5)*.34+(fbm(13,4,.6,73)-.5)*.07
blob_=lambda x,z,a,b,e=.35:st(1+e,1-e,np.hypot((wx-x)/a,(wz-z)/b))
def near(ps,sc=1.):
    """distance to a polyline and place along it, in warped coordinates"""
    d=np.full((H,W),9.,np.float32);t=np.zeros((H,W),np.float32);L=0
    for (a,b),(c,e) in zip(ps[:-1],ps[1:]):
        l=np.hypot(c-a,e-b);q=np.clip(((wx-a)*(c-a)+(wz-b)*(e-b))/l**2,0,1);r=np.hypot(wx-a-q*(c-a),wz-b-q*(e-b));k=r<d;d=np.where(k,r,d);t=np.where(k,L+q*l,t);L+=l
    return d,t
plate=np.maximum(blob_(-.70,-3.62,.25,.42,.12),.9*blob_(-.80,-2.72,.14,.17,.15));ravine=blob_(-.60,-3.05,.34,.24,.3)*(1-plate)
dv_,_=near([(-.40,-3.75),(-.35,-3.2),(-.33,-2.75),(-.24,-2.35),(-.10,-1.95),(.02,-1.62)]);valley=st(.135,.055,dv_)*(1-plate);east=st(.0,.10,wx-np.interp(Z,[-4.6,-3.4,-2.75,-2.35,-1.95,-1.6],[-.45,-.27,-.20,-.10,.02,.14]))
terr=st(-2.52,-2.30,wz)*st(-1.62,-1.85,wz)*east;ridge=east*(1-terr)*st(-2.1,-2.4,wz);butte=blob_(-.24,-1.76,.135,.135,.10);cape=st(-1.72,-1.56,wz-.25*np.maximum(wx,0))*st(.33,.18,wx);town_=st(-1.75,-1.5,wz)*(1-cape)*(1-butte)
v=wx-.23*(wz+3.)-.05*np.sin(wz*2.6);rid=lambda f,s:1-abs(2*nz(v*f+3,wz*f*.13+7,s)-1)*1.6   # ridges run away from the camera, a little to the right
R1=eq(rid(11,81)**2*.9+rid(25,82)**2*.6+rid(52,83)**2*.35);ct=nz(wx*2.4,wz*19+3.*nz(wx*3.,wz*3.,86,2),84)*.6+nz(wx*6.,wz*43+4*nz(wx*5,wz*4,87,2),85)*.4;T1=eq(1-abs(2*ct-1)*1.5)
E1=eq(lit.astype(np.float32),.12);F1=eq(fbm(30,4,.62,88),.05);lev=fbm(3.6,6,.55,89)*6;fr=lev-np.floor(lev);cliff=np.exp(-((fr-.5)/.055)**2);cs=np.exp(-((fr-.40)/.05)**2)   # steps in the plateaux: a lit edge above a shaded foot
seg=lambda *k:C(*k);RG=[  # weight, relief 0..1, dark, middle, light
 (np.full((H,W),.10,np.float32),.5+.20*E1+.06*F1,seg(54,50,88),seg(92,82,114),seg(128,112,140)),
 (plate,.5+.13*E1+.10*F1+.55*cliff-.45*cs+.05*R1,seg(88,70,96),seg(128,99,121),seg(152,122,140)),(ravine,.47+.25*E1+.06*F1,seg(41,50,91),seg(60,63,98),seg(96,97,128)),
 (valley*1.2,.5+.10*E1+.16*R1+.05*F1,seg(56,56,96),seg(80,77,111),seg(108,99,127)),(ridge,.5+.17*R1+.07*E1+.06*F1,seg(117,105,130),seg(150,133,152),seg(188,172,186)),
 (terr,.5+.17*T1+.07*E1+.07*F1,seg(96,88,119),seg(136,121,146),seg(174,155,175)),(butte*1.6,.5+.16*E1+.13*F1+.10*T1,seg(43,48,87),seg(92,75,106),seg(130,108,138)),
 (cape*1.3,.46+.20*E1+.05*F1,seg(8,30,76),seg(30,45,88),seg(88,88,126)),(town_,.5+.19*E1+.08*T1+.08*F1,seg(30,42,92),seg(78,68,102),seg(140,114,138)),(st(.96,1.06,X)*4,.44+.24*E1+.05*F1,seg(20,34,80),seg(46,50,92),seg(96,86,118)),(st(-.95,-1.25,wx)*1.2,.46+.24*E1+.05*F1,seg(24,36,82),seg(52,56,98),seg(104,96,130))]
sw_=0;rgb=0
for w,l,a,b,c in RG:
    w=(w**1.5+1e-4);l=np.clip(l,-.1,1.25);k=np.where((l<.5)[...,None],a+(b-a)*(l/.45)[...,None].clip(-.2,1),b+(c-b)*((l-.5)/.42)[...,None].clip(0,1.7));rgb=rgb+k*w[...,None];sw_=sw_+w
rgb=rgb/sw_[...,None];q1,q3=fbm(2.6,6,.58,20),fbm(42,4,.65,22)
rgb=rgb*(1+.16*(q1-.5))[...,None]+C(9,-3,-8)*((fbm(4.2,5,.6,24)-.5)*3)[...,None]        # broad shifts of tone, redder and greyer ground
# fields on gentle ground in the south and between the ridges
def cells(k,seed):
    r=np.random.default_rng(seed);n=int(k);s=np.full((H,W),255,np.uint8);s[r.integers(0,H,n),r.integers(0,W,n)]=0;_,l=cv2.distanceTransformWithLabels(s,cv2.DIST_L1,5,labelType=cv2.DIST_LABEL_PIXEL);return r.random(l.max()+1)[l]
fl=np.clip(town_*.9+terr*.35+ridge*.18,0,1)*st(.55,.20,slope)*st(.44,.58,fbm(4.5,5,.55,33));rgb=rgb*(1+fl*(cells(W*H/19,31)-.5)*.42)[...,None]
# sunlit cliffs on the dark cape: broken bands with a shadow on their left
cl=0;cd_=0
for ps,wd in(([(.0,-1.52),(.07,-1.42),(.05,-1.32),(.12,-1.24),(.15,-1.10),(.22,-1.02)],.032),([(.05,-1.33),(-.03,-1.26),(.02,-1.17)],.014),([(.12,-1.40),(.20,-1.36),(.19,-1.27),(.12,-1.24)],.014),([(-.12,-1.50),(-.05,-1.44),(.03,-1.45)],.010)):
    d,t=near(ps);k=st(.36,.56,nz(t*26+3,d*30,90,3,.6));cl=np.maximum(cl,np.exp(-(d/wd)**2)*k*(.55+.45*st(-.6,.8,E1)));cd_=np.maximum(cd_,np.exp(-((d-.035)/.03)**2)*k)
rgb=rgb*(1-.35*cd_*cape)[...,None];rgb=mix(rgb,C(208,166,160),np.clip(cl*1.25,0,1)*.95)
# towns: bright roofs in clusters that hug the shore, a few inland, roads between them
main_=G((s0>-.05).astype(np.float32),2)>.5;cand=np.argwhere((d_in>.006)&(d_in<.075)&(slope<.7)&main_);inn=np.argwhere((d_in>.09)&(slope<.4)&main_&(Z>-3.));cn=[]
while len(cn)<50:
    p=cand if R.random()<.78 else inn;y,x=p[R.integers(len(p))]
    if R.random()<(1. if Z[y,x]>-2.0 else .30) and all((x-a)**2+(y-b)**2>20**2 for a,b,_ in cn):cn.append((x,y,R.uniform(3.0,9.5)*(1.25 if Z[y,x]>-1.4 else .8)))
dc=np.zeros((H,W),np.float32)
for x,y,s in cn:
    a=R.uniform(0,3.14);u=(xx-x)*np.cos(a)+(yy-y)*np.sin(a);w_=-(xx-x)*np.sin(a)+(yy-y)*np.cos(a);dc+=np.exp(-((u/s)**2+(w_/(s*.55))**2)*.5)
sp=np.random.default_rng(61).random((H,W)).astype(np.float32);sp=G((sp>.88).astype(np.float32),.55)*1.9;tw=np.clip(np.clip(dc*1.4,0,1)*sp,0,1)*land*(1-.7*cape);roads=np.zeros((H,W),np.uint8)
for x,y,s in cn:
    for a,b,_ in sorted(cn,key=lambda c:(c[0]-x)**2+(c[1]-y)**2)[1:3]:
        t=np.linspace(0,1,9);p=np.stack([x+(a-x)*t,y+(b-y)*t],-1);p[1:-1]+=R.normal(0,2.8,(7,2));cv2.polylines(roads,[np.round(p*16).astype(np.int32)],False,255,1,cv2.LINE_AA,4)
rgb=mix(rgb,C(186,164,178),(roads/255.*.34*land*(1-.6*cape)).astype(np.float32));rgb=mix(rgb,C(236,216,220),tw*.80)
m_=G(rgb,PU*.10);rgb=m_+(rgb-m_)*1.32;y_=(rgb@C(.3,.59,.11))[...,None];rgb=np.clip(y_+(rgb-y_)*1.14,0,255);west=G((sw>-.08).astype(np.float32),PU*.08)
# water: shallows on the southern shelf and inside the ring, elsewhere the shore drops off quickly; surf in broken pieces
gs=lambda x,z,a,b:np.exp(-((X-x)/a)**2-((Z-z)/b)**2);shelf=gs(.42,-.80,.36,.13)*1.0+gs(.89,-1.07,.075,.10)*.75+gs(-.18,-1.38,.14,.26)*.55+gs(.74,-1.75,.10,.5)*.50+gs(1.2,-.55,.12,.14)*.16+gs(-1.9,-1.3,.3,.3)*.22+gs(-.30,-1.45,.10,.20)*1.1+.05
sn=fbm(7,6,.6,41);sha=np.clip(shelf*1.25*np.exp(-(d_out/(.012+.055*np.clip(shelf,0,1)))**1.1)*(.35+1.3*st(.30,.70,sn)),0,1);mid=np.clip(np.exp(-d_out/(.05+.10*np.clip(shelf,0,1)))*(.25+.75*np.clip(shelf,0,1)),0,1);sea=np.broadcast_to(C(12,40,100),(H,W,3));sea=mix(sea,C(18,78,132),mid*.85);sea=mix(sea,C(26,120,146),st(0,.55,sha)*.86);sea=mix(sea,C(92,178,186),st(.45,1.,sha*(.5+q3))*.60)
lagr=np.clip(1.15-rr/.076,0,1)*st(.35,.65,fbm(11,5,.6,52)+.12);sea=mix(sea,C(72,138,168),lagr*.55)
lag=[(.12,-3.66),(.24,-3.3),(.32,-3.02),(.42,-2.80),(.52,-2.55),(.60,-2.70),(.64,-3.0),(.70,-3.4),(.78,-3.9),(.80,-4.4),(.6,-4.8),(.1,-4.8),(-.05,-4.6),(.02,-4.2)];m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.round((np.array(lag)-[X0,Z0])*PU*16).astype(np.int32)],255,cv2.LINE_AA,4);lg=np.clip(cv2.remap(G(m.astype(np.float32)/255,PU*.075),xx+rough*PU*.30,yy+fine*PU*.30,cv2.INTER_LINEAR)*1.15,0,1)
sea=mix(sea,mix(C(56,122,172),C(188,216,226),st(.40,1.10,lg*(.45+.9*fbm(5,6,.58,43)))),st(.08,.9,lg)*.94)
surf=np.exp(-np.maximum(d_out-.0012,0)/.0026)*st(.50,.66,fbm(15,5,.65,44)*.7+q3*.3+.06*west);sea=mix(sea,C(196,206,224),surf*.62)
al=G(land.astype(np.float32),.5);out=mix(sea,rgb,al);wa=np.clip(np.maximum(np.exp(-(d_out/.085)**1.3),lg*1.3),0,1)*st(0,40,np.minimum(np.minimum(xx,W-xx),np.minimum(yy,H-yy)));a2=np.maximum(al,wa*.5)
if __name__=='__main__':
    from PIL import Image
    od=sys.argv[1] if len(sys.argv)>1 else HERE+'/../assets';im=np.dstack([np.clip(out,0,255),a2*255]).round().astype(np.uint8);p=od+'/sky_isle.webp';Image.fromarray(im,'RGBA').save(p,quality=74,alpha_quality=60,method=6,exact=True);print(im.shape,os.path.getsize(p)//1024,'KB')
    cv2.imwrite(WORK+'/../isle.jpg',np.clip(out,0,255).astype(np.uint8)[...,::-1],[1,92])
