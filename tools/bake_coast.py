"""Coasts under shots H and N (sea side of the picture), laid out from the clip's proportions:
 H: brown headlands round a turquoise lagoon behind a thin barrier | N: a hilly island with a lagoon behind it and smaller islands round it.
Units: camera altitude; map x to the right of the flight, z ahead. The sun stands 55 degrees to the right of the flight.
usage: bake_coast.py H|N [out dir]  -> assets/sky_coast.webp, assets/sky_isle2.webp (rgb display colours; alpha 0 open sea .. .5 coastal water, 1 land)"""
import numpy as np,cv2,ctypes as ct,os,subprocess,sys
HERE=os.path.dirname(os.path.abspath(__file__));WORK=os.environ.get('OUT','/tmp/cloudbake').rstrip('/')+'/clouds';os.makedirs(WORK,exist_ok=True);SO=WORK+'/libterr.so';SRC=HERE+'/bake_terrain.c'
if not os.path.exists(SO) or os.path.getmtime(SO)<os.path.getmtime(SRC):subprocess.check_call(['gcc','-O3','-march=native','-ffast-math','-shared','-fPIC','-o',SO,SRC,'-lm'])
T=ct.CDLL(SO);P=lambda a:a.ctypes.data_as(ct.c_void_p);f=ct.c_float
N=len(sys.argv)>1 and sys.argv[1]=='N';X0,X1,Z0,Z1,PU=(-1.15,1.45,.45,4.85,250) if N else (-.70,1.90,.80,6.60,250);W,H=int(round((X1-X0)*PU)),int(round((Z1-Z0)*PU))
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);X=X0+(xx+.5)/PU;Z=Z1-(yy+.5)/PU
def fbm(n0,oct=5,g=.5,seed=1,rot=.35,st_=(1,1)):
    r=np.random.default_rng(seed);o=np.zeros((H,W),np.float32);a=1;s=0
    for i in range(oct):
        n=n0*2.03**i;c,q=np.cos(rot+i*.9),np.sin(rot+i*.9);u=((X*c-Z*q)*n*st_[0]+97.3);v=((X*q+Z*c)*n*st_[1]+97.3);k=r.random((256,256)).astype(np.float32)
        o+=a*np.clip(cv2.remap(k,np.mod(u,253.).astype(np.float32)+1,np.mod(v,253.).astype(np.float32)+1,cv2.INTER_CUBIC),0,1);s+=a;a*=g
    return o/s
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
C=lambda *v:np.array(v,np.float32);mix=lambda a,b,t:a+(b-a)*(t[...,None] if np.ndim(t)==2 else t)
def poly(ps):
    m=np.zeros((H,W),np.uint8)
    for p in ps:cv2.fillPoly(m,[np.round(np.stack([(np.array(p)[:,0]-X0)*PU,(Z1-np.array(p)[:,1])*PU],-1)*16).astype(np.int32)],255,cv2.LINE_AA,4)
    return (m>127).astype(np.uint8)
def sdf(ps):
    m=poly(ps);return (cv2.distanceTransform(m,cv2.DIST_L2,5)-cv2.distanceTransform(1-m,cv2.DIST_L2,5))/PU
MAIN=[(-.34,.3),(-.30,1.30),(-.24,1.62),(-.10,1.88),(.02,1.98),(.14,2.04),(.20,2.20),(.22,2.45),(.25,2.70),(.29,2.86),(.40,2.90),(.52,2.98),(.62,3.12),(.74,3.30),(.84,3.42),(.96,3.52),(1.10,3.70),(1.30,3.82),(1.52,3.80),(1.72,3.62),(2.3,3.5),(2.3,.3)]
TONGUE=[(.80,3.36),(.72,3.56),(.60,3.53),(.47,3.47),(.47,3.51),(.60,3.60),(.74,3.68),(.86,3.60)]
BAR=[(.24,2.74),(.275,3.1),(.31,3.40),(.38,3.70),(.46,3.98),(.52,4.20),(.55,4.20),(.485,3.96),(.41,3.70),(.335,3.40),(.30,3.1),(.28,2.80)]
HEAD=[(.52,4.14),(.60,4.15),(.68,4.21),(.71,4.30),(.62,4.38),(.52,4.43),(.44,4.50),(.38,4.49),(.42,4.38),(.46,4.27)]
SPIT=[(.68,4.22),(.78,4.235),(.88,4.24),(1.02,4.205),(1.04,4.225),(.93,4.285),(.82,4.31),(.72,4.30)]
ISLE=[(1.12,4.18),(1.18,4.10),(1.27,4.07),(1.34,4.10),(1.33,4.19),(1.25,4.27),(1.17,4.27)]
rough=fbm(3.1,8,.60,3)-.5;fine=fbm(11,6,.62,5)-.5;tiny=fbm(34,4,.6,6)-.5
if N:
    ISL=[(-.36,1.56),(-.28,1.44),(-.10,1.38),(.0,1.50),(.17,1.47),(.42,1.68),(.62,2.1),(.80,2.7),(.93,3.3),(.88,3.75),(.62,3.80),(.36,3.55),(.16,3.15),(-.02,2.74),(-.18,2.50),(-.36,2.42),(-.42,2.07),(-.38,1.72)]
    BARN=[(-.06,3.62),(.10,3.86),(.32,4.10),(.60,4.24),(.80,4.18),(.81,4.205),(.60,4.275),(.30,4.13),(.075,3.88),(-.085,3.63)]
    LEFT=[(-.30,.72),(-.28,.83),(-.34,.95),(-.43,1.03),(-.51,.98),(-.55,.88),(-.53,.77),(-.42,.70)]
    SM=[[(-.60,.78),(-.62,.88),(-.67,.87),(-.65,.77)],[(-.72,.86),(-.68,.97),(-.76,1.0),(-.82,.92),(-.79,.85)],[(-.56,1.62),(-.62,1.74),(-.69,1.90),(-.66,1.96),(-.57,1.82),(-.52,1.66)],[(-.50,1.42),(-.46,1.50),(-.53,1.55),(-.56,1.47)],[(.10,1.02),(.20,1.08),(.17,1.16),(.06,1.12)],[(.62,1.20),(.80,1.30),(.86,1.46),(.74,1.48),(.60,1.34)],[(-.98,2.3),(-.86,2.4),(-.88,2.62),(-1.0,2.56)],[(1.10,2.2),(1.22,2.36),(1.24,2.62),(1.12,2.55)]]
    CRES=[(-.78,1.24),(-.765,1.36),(-.81,1.50),(-.88,1.60),(-.87,1.62),(-.79,1.52),(-.74,1.36),(-.765,1.24)]
    big=fbm(1.5,3,.5,71)-.5;e=np.maximum.reduce([sdf([ISL])+big*.55+rough*.42+fine*.16+tiny*.03,sdf([BARN])+.004+fine*.018+tiny*.018,sdf([LEFT])+rough*.10+fine*.12,sdf(SM)+rough*.07+fine*.12+tiny*.03,sdf([CRES])+fine*.05+tiny*.03])
else:
    e=np.maximum.reduce([sdf([MAIN])+rough*.17+fine*.10,sdf([TONGUE])+fine*.035+tiny*.02,sdf([BAR])+.004+fine*.020+tiny*.020,sdf([HEAD])+rough*.05+fine*.06,sdf([SPIT])+fine*.05+tiny*.02,sdf([ISLE])+rough*.05+fine*.05])
    # far islets: a crumbled ring
    rx,rz=X-.60,(Z-6.2)*.9;rr=np.hypot(rx,rz);cr=.012-abs(rr-.10-.05*np.sin(3*np.arctan2(rz,rx)+1))*.7+(fbm(16,5,.62,51)-.5)*.16;e=np.maximum(e,np.where(rr<.24,cr,-9))
land=e>0;n,lb,s_,_=cv2.connectedComponentsWithStats(land.astype(np.uint8),connectivity=4);land&=~np.isin(lb,np.where(s_[:,4]<5)[0]);n,lb,s_,_=cv2.connectedComponentsWithStats((~land).astype(np.uint8),connectivity=4);land|=np.isin(lb,np.where(s_[:,4]<40)[0])
d_in=cv2.distanceTransform(land.astype(np.uint8),cv2.DIST_L2,5)/PU;d_out=cv2.distanceTransform((~land).astype(np.uint8),cv2.DIST_L2,5)/PU
n1=fbm(2.3,4,.5,8);n2=fbm(7.5,5,.58,9);up=(.5+1.2*st(.42,.70,n1)*st(.02,.25,d_in))*(.25+1.5*st(.32,.72,n2));Kf=(.55+.9*fbm(6,4,.55,10)).astype(np.float32);S=PU/280
ld=land.astype(np.uint8).copy();h=((fbm(11,6,.6,14)-.2)*5*S*land).astype(np.float32).copy();h[h<0]=0;A=np.zeros((H,W),np.float32);T.erode(P(h),P(ld),P((up*.30*S).astype(np.float32).copy()),P(Kf.copy()),W,H,60,f(.085),f(.36),f(.030),P(A));hh=h*land
# low sun from the right and ahead: turn the map so that the light comes from the top edge, light it, turn it back
ang=55.;D=int(np.ceil(np.hypot(W,H)))+8;M=cv2.getRotationMatrix2D((W/2,H/2),ang,1);M[:,2]+=[D/2-W/2,D/2-H/2];ex=2.7 if N else 1.7;hr=cv2.warpAffine(G(hh,.6)*ex,M,(D,D),flags=cv2.INTER_LINEAR);gy,gx=np.gradient(hr);el=np.radians(17);dif=np.clip((gy*np.cos(el)+np.sin(el))/np.sqrt(1+gx*gx+gy*gy),0,1.2).astype(np.float32);sh=np.zeros((D,D),np.float32);T.shadow(P(hr.astype(np.float32).copy()),D,D,f(np.tan(el)),f(2.0),P(sh))
lit=cv2.warpAffine(dif*(.10+.90*G(sh,.6)),M,(W,H),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP);gy,gx=np.gradient(G(hh,.6));slope=np.sqrt(gx*gx+gy*gy);cv_=(G(hh,7)-G(hh,1.2))
q1,q2,q3,q4=fbm(3.4,6,.58,20),fbm(9,5,.60,21),fbm(40,4,.65,22),fbm(18,5,.62,24)
dry=st(.42,.60,q1*.5+q2*.3+q4*.2);col=mix(C(88,60,80),C(156,96,92),dry);col=mix(col,C(206,140,112),st(.55,.68,q4*.6+q3*.4)*.55*dry);wood=np.clip(st(.48,.58,fbm(5.5,7,.64,23))*.9+st(.30,.75,slope)*.45,0,1);wood=np.clip(wood+(0 if N else .7*st(3.9,4.1,Z)),0,1);col=mix(col,C(46,36,58),wood*.85)
def cells(n,seed):
    r=np.random.default_rng(seed);s=np.full((H,W),255,np.uint8);s[r.integers(0,H,n),r.integers(0,W,n)]=0;_,l=cv2.distanceTransformWithLabels(s,cv2.DIST_L1,5,labelType=cv2.DIST_LABEL_PIXEL);return r.random(l.max()+1)[l]
ph=cells(W*H//19,31);flat=st(.50,.16,slope)*(1-.8*wood)*st(.42,.56,fbm(4.5,5,.55,33));pc=mix(C(120,76,84),C(210,146,124),st(.45,.95,ph));pc=mix(pc,C(70,62,74),(ph<.22).astype(np.float32));col=mix(col,pc,flat*.5)
sp=np.random.default_rng(61).random((H,W)).astype(np.float32);sp=G((sp>.90).astype(np.float32),.55)*2;tw=np.clip(np.exp(-d_in/.022)*st(.46,.60,fbm(7,5,.6,62))*sp*1.6+st(.58,.70,fbm(9,5,.6,63))*sp*.7*(1-wood),0,1)*land
lin=(np.clip(col*(.80+.40*q3)[...,None],0,255)/255.)**2.2;L=(C(.24,.30,.66) if N else C(.36,.36,.60))*(.65+.35*np.clip(1-cv_/3.5,.1,1.7))[...,None]+(C(1.75,1.20,1.10) if N else C(1.55,1.10,.86))*lit[...,None];rgb=np.clip(lin*L+tw[...,None]*(.6 if N else 1)*C(.66,.52,.46),0,1)**(1/2.2)*255
# water: the lagoon and a pale bay to the left of the isthmus, greenish where it is shallowest, surf on the barrier
if N:col=mix(col*C(.86,.98,1.22),C(140,118,176),.34)
LAG=[(-.44,2.46),(-.16,2.52),(.0,2.80),(.14,3.20),(.34,3.60),(.60,3.86),(.74,4.08),(.58,4.22),(.32,4.08),(.08,3.84),(-.10,3.58),(-.34,3.20),(-.52,2.80)] if N else [(.27,2.70),(.42,2.80),(.60,2.95),(.80,3.30),(1.00,3.50),(1.18,3.75),(1.30,3.95),(1.22,4.12),(1.04,4.22),(.68,4.26),(.56,4.20),(.44,3.85),(.34,3.45),(.29,3.1)];BAY=[(-.62,1.60),(-.42,1.56),(-.40,1.86),(-.44,2.30),(-.56,2.36),(-.66,1.96)] if N else [(-.14,1.90),(.20,2.05),(.22,2.30),(.10,2.58),(-.02,2.80),(-.16,2.74),(-.26,2.45),(-.32,2.12)]
wob=lambda m,s:cv2.remap(G(m.astype(np.float32),s),xx+rough*PU*.35,yy+fine*PU*.35,cv2.INTER_LINEAR);lg,by=np.clip(wob(poly([LAG]),PU*.03)*1.1,0,1),np.clip(wob(poly([BAY]),PU*.07)*1.05,0,1)
sn=fbm(5,6,.58,41);near=np.exp(-(d_out/.10)**1.2);sea=np.broadcast_to(C(8,30,98),(H,W,3));sea=mix(sea,C(14,74,138),np.clip(near*.5+.8*np.exp(-(np.clip(-sdf([LAG]),0,9)/.28)**1.3),0,1)*.9)
sea=mix(sea,mix(C(30,112,184),C(60,160,206),st(.35,.70,sn)),by*.92);green=st(.35,1.0,(Z-3.2)*.55+(sn-.5)*1.4)*.7 if N else st(.5,1.25,X*.55+(Z-3.0)*.25+(sn-.5)*1.4);sea=mix(sea,mix(mix(C(24,112,168),C(66,170,200),st(.36,.66,sn)),C(128,188,158),green*.8),lg*.96)
surf=np.exp(-np.maximum(d_out-.001,0)/.0045)*st(.40,.58,fbm(15,5,.65,44)*.7+q3*.3);sea=mix(sea,C(214,214,226),surf*.80)
al=G(land.astype(np.float32),.5);out=mix(sea,rgb,al);edge=np.minimum(np.minimum(xx,W-xx),yy);wa=np.clip(np.maximum.reduce([np.exp(-(d_out/(.055 if N else .10))**1.3)*(.6 if N else 1),lg*1.3,by*1.2,.9*np.exp(-(np.clip(-sdf([LAG]),0,9)/.30)**1.3)]),0,1)*st(0,40,edge);a2=np.maximum(al*st(0,10,edge),wa*.5)
if __name__=='__main__':
    from PIL import Image
    od=sys.argv[2] if len(sys.argv)>2 else HERE+'/../assets';im=np.dstack([np.clip(out,0,255),a2*255]).round().astype(np.uint8);p=od+('/sky_isle2.webp' if N else '/sky_coast.webp');Image.fromarray(im,'RGBA').save(p,quality=72,alpha_quality=60,method=6,exact=True);print(im.shape,os.path.getsize(p)//1024,'KB')
    cv2.imwrite(WORK+'/../coast%s.jpg'%('N' if N else ''),np.clip(out,0,255).astype(np.uint8)[...,::-1],[1,90])
