"""Her head for the page: skin (face_shape.py), eyeballs, single lashes and brow hairs, hair band -> assets/rider_head.bm.gz, cache/head.npz, src/23_head_data.js
and the skin colours painted by code -> assets/rider_face.webp (front projection of one half, mirrored in the shader)"""
from common import *
from kit3d import *
from sdf import *
import face_shape as fs,cv2
from face_shape import ss,mm,EC,BALL,RB
from scipy.interpolate import CubicSpline,interp1d
from scipy.ndimage import gaussian_filter,gaussian_filter1d
from scipy.sparse import coo_matrix
from scipy.spatial import cKDTree
QUICK='quick' in sys.argv;HERE=os.path.dirname(os.path.abspath(__file__));AS=HERE+'/../../assets/';sys.path.insert(0,HERE+'/..');import bm
rg=np.random.default_rng(4);Y0,F0,inf=fs.build(BODY['head']);W0=np.asarray(BODY['head']['w'],float);W0=W0/W0.sum(1,keepdims=True)
# ---------------- two levels of subdivision: fine in front, coarse on skull, ears and neck
M1,G1,E1=fs.subdiv(len(Y0),F0);V1=M1@Y0;ct=V1[G1].mean(1);fine=(ct[:,2]<-.030)&(ct[:,1]>.632)&(ct[:,1]<.775)&(np.abs(ct[:,0])<.080)
M2,G2,E2=fs.subdiv(len(V1),G1);V2=M2@V1;k=len(G1);fq=np.tile(fine,4);LV=M2@M1
# border: new points on edges towards the coarse side stay on the straight edge
cf=np.bincount(G1[fine].ravel(),minlength=len(V1))>0;cc=np.bincount(G1[~fine].ravel(),minlength=len(V1))>0;eb=cf[E2].all(1)&cc[E2].all(1);n1=len(V1);V2[:n1]=np.where((cc)[:,None],V1,V2[:n1]);V2[n1+np.nonzero(eb)[0]]=V1[E2[eb]].mean(1)
def tri(Q): return np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]])
v=V2;f=np.concatenate([tri(G2[fq]),tri(G1[~fine])]);w=LV@W0;close=LV@inf['close']
def ringline(r,sd=1):
    """ordered points (indices) of an eye ring on the finest level, columns 0..27 with 4 steps each"""
    I=[int(i if sd>0 else inf['mir'][i]) for i in inf['rings'][r]]
    for E,n in ((E1,len(Y0)),(E2,len(V1))):
        key={(int(a),int(b)):i for i,(a,b) in enumerate(E)};o=[]
        for a,b in zip(I,I[1:]+I[:1]): o+=[a,n+key[(min(a,b),max(a,b))]]
        I=o
    return np.array(I)
print('fine quads',fq.sum(),'coarse',(~fine).sum())
# ---------------- neck: cut below the jaw, tube into the collar
def loops(f_,sel):
    e=np.concatenate([f_[:,[0,1]],f_[:,[1,2]],f_[:,[2,0]]]);q=e[:,0]*10**7+e[:,1];r=e[:,1]*10**7+e[:,0];b=e[~np.isin(q,r)];b=b[sel[b].all(1)];nx={int(a):int(c) for a,c in b};left=set(nx);best=[]
    while left:
        a=next(iter(left));lp=[]
        while a in left: left.discard(a);lp.append(a);a=nx.get(a,-1)
        if len(lp)>len(best): best=lp
    return np.array(best)
low=v[:,1]<.602+.55*(v[:,2]+.058);f=f[~low[f].any(1)];sel=np.zeros(len(v),bool);sel[v[:,1]<.672]=True;L=loops(f,sel);NA=72;a_=np.arange(NA)*2*np.pi/NA;p=v[L];CZ=float(p[:,2].min()+p[:,2].max())/2;print('loop centre z',round(CZ,4),'x',p[:,0].min().round(4),p[:,0].max().round(4),'z',p[:,2].min().round(4),p[:,2].max().round(4));an=np.arctan2(p[:,2]-CZ,p[:,0]);o=np.argsort(an)
per=lambda y_:np.interp(a_,np.r_[an[o]-2*np.pi,an[o],an[o]+2*np.pi],np.tile(y_[o],3));rad=gaussian_filter1d(per(np.hypot(p[:,0],p[:,2]-CZ)),3.,mode='wrap');yl=gaussian_filter1d(per(p[:,1]),3.,mode='wrap');print('neck loop',len(L),'radius',rad.min().round(4),rad.max().round(4),'height',yl.min().round(4),yl.max().round(4))
s1=np.interp(an%(2*np.pi),np.r_[a_,2*np.pi],np.r_[rad,rad[:1]]);s2=np.interp(an%(2*np.pi),np.r_[a_,2*np.pi],np.r_[yl,yl[:1]]);v[L]=np.stack([np.cos(an)*s1,s2,CZ+np.sin(an)*s1],1);rs=[];tt=np.linspace(0,1,22)
for t_ in tt:   # slender neck, then a soft slope towards the shoulders; everything below the neckline is under the dress
    q=float(ss(0,.45,t_));fl=float(np.clip((t_-.42)/.58,0,1));r_=rad*(1-q)+.0305*q;yy=(yl-.0030)*(1-q)+(.612-.030*t_)*q;yy=yy*(1-q)+(np.interp(t_,[.45,.62,.80,1],[.596,.572,.553,.538]))*q;kx,kz=.056*fl**1.55,.026*fl**1.35;rs.append(np.stack([np.cos(a_)*(r_+kx),yy,CZ*(1-q)+(-.010)*q+np.sin(a_)*(r_+kz)],1))
k0=len(v);P_=np.concatenate(rs);d_,i_=cKDTree(v).query(P_,4);q=1/(d_+1e-4);q/=q.sum(1,keepdims=True);wn=(w[i_]*q[...,None]).sum(1);h_=np.clip((.592-P_[:,1])/.04,0,1);wn=wn*(1-h_[:,None])+np.eye(18)[1]*h_[:,None];v=np.concatenate([v,P_]);w=np.concatenate([w,wn]);close=np.r_[close,np.zeros(len(P_))];FN=[]
for i in range(len(tt)-1):
    for j in range(NA): a=k0+i*NA+j;b=k0+i*NA+(j+1)%NA;FN+=[[a,b,b+NA],[a,b+NA,a+NA]]
A_=np.unwrap(an[np.argsort(an%(2*np.pi))]%(2*np.pi));Lo=L[np.argsort(an%(2*np.pi))];i=j=0;n,m=len(Lo),NA
while i<n or j<m:
    a=A_[(i+1)%n]+2*np.pi*((i+1)//n);b=a_[(j+1)%m]+2*np.pi*((j+1)//m)
    if j>=m or (i<n and a<=b): FN.append([Lo[i%n],Lo[(i+1)%n],k0+j%m]);i+=1
    else: FN.append([Lo[i%n],k0+(j+1)%m,k0+j%m]);j+=1
FN=np.array(FN);nq=np.cross(v[FN[:,1]]-v[FN[:,0]],v[FN[:,2]]-v[FN[:,0]]);q=v[FN].mean(1);fl=(nq*(q-np.c_[0*q[:,0],q[:,1],0*q[:,0]+CZ])).sum(1)<0;FN[fl]=FN[fl][:,::-1]
c0=v[f].mean(1);nq=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);top=np.argmax(c0[:,1]);f=f if nq[top,1]>0 else f[:,::-1];f=np.concatenate([f,FN])
use=np.unique(f);re=np.full(len(v),-1);re[use]=np.arange(len(use));idm=re;v=v[use];w=w[use];w/=w.sum(1,keepdims=True);close=close[use];f=re[f];f0,v0,w0=f,v,w
E=np.unique(np.sort(np.concatenate([f[:,[0,1]],f[:,[1,2]],f[:,[2,0]]]),1),axis=0);n_=len(v);Ad=coo_matrix((np.ones(2*len(E)),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),(n_,n_)).tocsr();dg=np.maximum(np.asarray(Ad.sum(1)).ravel(),1);lap=lambda X:(Ad@X)/dg[:,None]
X,Y,Z=v.T;axx=np.abs(X);sg=np.where(X<0,-1.,1.);nv=vnormals(v,f);b0=bvh(v,f);RL={(r,s):idm[ringline(r,s)] for r in range(8) for s in(1,-1)}
np.savez(CACHE+'/head_shape.npz',v=v,f=f,w=w,fit=BALL,RE=RB)
# ================= skin colours, painted in front view: x 0..80 mm, y 630..790 mm, one texel = .125 mm
TW,TH,PX=80.,160.,.125;nx,ny=int(TW/PX),int(TH/PX);gx,gy=np.meshgrid((np.arange(nx)+.5)*PX,630+(np.arange(ny)+.5)*PX);G=np.stack([gx.ravel(),gy.ravel()],1)
g2=lambda x,y,sx,sy,a=0.:(lambda u,w_:np.exp(-(u/sx)**2-(w_/sy)**2))((gx-x)*np.cos(a)+(gy-y)*np.sin(a),(gy-y)*np.cos(a)-(gx-x)*np.sin(a))
def dist(P,wd=None):
    """distance (mm) of every texel to a polyline and place 0..1 along it"""
    P=np.asarray(P);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];t=np.linspace(0,s[-1],900);Q=np.stack([np.interp(t,s,P[:,0]),np.interp(t,s,P[:,1])],1);d,i=cKDTree(Q).query(G);return d.reshape(ny,nx),(i/899.).reshape(ny,nx),Q[i].reshape(ny,nx,2)
hxx=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)])/255.;C=np.tile(hxx('f1d0ba'),(ny,nx,1)).astype(float);lay=lambda m,c,a=1.:C.__setitem__(slice(None),C*(1-(np.clip(m,0,1)*a)[...,None])+np.asarray(c)*(np.clip(m,0,1)*a)[...,None]);mul=lambda m,c:C.__setitem__(slice(None),C*(1-np.clip(m,0,1)[...,None]*np.asarray(c)))
no=lambda s,k:(lambda a:(a-a.mean())/a.std())(gaussian_filter(np.random.default_rng(k).normal(size=(ny,nx)),s/PX))
mul(ss(60,82,gx),[.012,.025,.02]);mul(g2(43,707,15,9.5,-.12),[.0,.070,.060]);mul(g2(38,712,10,5,-.05),[.0,.035,.032]);mul(g2(0,703.5,7.5,5.5),[.005,.060,.050]);mul(g2(9,699,3.2,4.0),[.02,.060,.050]);mul(np.clip(no(9,5),-2,2)*.5+.5,[.004,.022,.020]);mul(ss(.9,2.6,no(.55,6))*g2(24,712,24,14),[.030,.055,.060]);mul(g2(0,695.8,6.0,2.2),[.018,.045,.042]);mul(g2(0,652,16,7),[.0,.035,.030])
mul(np.clip(no(1.1,1),-2,2)*.5+.5,[.005,.010,.010]);mul(np.clip(no(.35,2),-2,2)*.5+.5,[.004,.006,.006]);mul(np.clip(no(5,3),-2,2)*.5+.5,[.003,.012,.010])
rn=lambda r:np.stack([np.abs(v[RL[(r,1)]][:,0]),v[RL[(r,1)]][:,1]],1)*1000
R0,R1_,R2_,R5=rn(0),rn(1),rn(2),rn(5);ki,ko=inf['ki']*4,inf['ko']*4;N4=112
def arc(P,upper):
    a=[(ki+j)%N4 for j in range(((ko-ki)%N4)+1)];b=[(ki-j)%N4 for j in range(((ki-ko)%N4)+1)];A,B=P[a],P[b];return (A if (A[:,1].mean()>B[:,1].mean())==upper else B)
U0,U1,U5,L0,L1=arc(R0,1),arc(R1_,1),arc(R5,1),arc(R0,0),arc(R1_,0);inner,outer=U0[0],U0[-1]
def inside(P):
    q=np.zeros((ny*8,nx*8),np.uint8);cv2.fillPoly(q,[np.round((np.asarray(P)-[0,630])/PX*8-.5).astype(np.int32)],255);return cv2.resize(q,(nx,ny),interpolation=cv2.INTER_AREA)/255.
hole=inside(np.vstack([U0,L0[::-1][1:-1]]))
# lids: a thick dark line along the upper lid that thins out at both ends, a fine fold above it, hardly any line below
d0,t0,q0=dist(U0);dl,tl,_=dist(L0);d1,t1,_=dist(L1);ox_=np.maximum(np.maximum(U0[0,0]-gx,gx-U0[-1,0]),0);above=ss(-1,1,(gy-np.interp(gx,U0[:,0],U0[:,1])-.10*np.maximum(gx-U0[-1,0],0))/(.04+.75*ox_))
su=np.r_[0,np.cumsum(np.linalg.norm(np.diff(U0,axis=0),axis=1))];su/=su[-1];nu=np.gradient(U0,axis=0);nu=np.stack([-nu[:,1],nu[:,0]],1);nu/=np.linalg.norm(nu,axis=1,keepdims=True);thk=lambda u:np.interp(u,[0,.05,.14,.30,.52,.74,.90,1],[.20,.50,.90,1.25,1.50,1.60,1.40,.75]);th=thk(su)
fo=U0+nu*(th+np.interp(su,[0,.2,.5,.8,1],[1.5,2.7,3.3,3.0,2.2]))[:,None];df,tf,_=dist(fo);mul(np.exp(-(df/.50)**2)*ss(.10,.30,tf)*(1-ss(.80,.97,tf)),[.26,.40,.38]);mul(np.exp(-(d0/5.5)**2)*above*(1-hole)*(.45+.55*t0),[.07,.150,.135]);mul(np.exp(-(dl/3.4)**2)*(1-above),[.035,.095,.080]);mul(g2(31,721.5,13,3.0,.06),[.030,.055,.040])
INK=hxx('24140f');tip=outer+[2.5,.5];wq=np.vstack([U0[-22]+nu[-22]*th[-22],outer+nu[-1]*.9+[.2,.5],tip,outer+[.6,-.8],outer+[-.3,-.6],U0[-10]]);lash=np.maximum(inside(np.vstack([U0+nu*th[:,None],(U0-nu*.25)[::-1]])),inside(wq));lash=ss(.34,.66,gaussian_filter(lash,.50/PX));lash=np.maximum(lash,inside(np.vstack([U0+nu*th[:,None]*.8,(U0-nu*.25)[::-1]])));lash=gaussian_filter(lash,.17/PX);lay(gaussian_filter(lash,1.1/PX)*(1-hole),hxx('7d4c3e'),.50);lay(lash,INK,.88)
lay(hole*ss(.3,-.3,d0-dl),INK,1.);lay(hole*ss(-.3,.3,d0-dl),hxx('e6b3a6'),1.)
lay(ss(.75,.0,dl)*(1-above),hxx('eab6a8'),.75);lay(np.exp(-((d1-.10)/.40)**2)*(1-above)*ss(.45,.80,t1)*(1-.6*ss(.93,1.,t1)),hxx('6a4238'),.70)
# lips: outline on the modelled form, deeper towards the line between them, soft edge, fine lines across
mw=fs.MW;ym=fs.mline(gx);yu=fs.mup(np.minimum(gx,mw));yd=fs.mdown(np.minimum(gx,mw))
up_=ss(yu+.45,yu-.80,gy)*ss(ym-.12,ym+.12,gy);lo_=ss(yd-.75,yd+1.35,gy)*ss(ym+.12,ym-.12,gy);end=ss(mw+.6,mw-1.8,gx);lipm=np.maximum(up_,lo_)*end
hu=np.clip((gy-ym)/np.maximum(yu-ym,.5),0,1);hd=np.clip((ym-gy)/np.maximum(ym-yd,.5),0,1);cr=np.clip(gaussian_filter(np.random.default_rng(8).normal(size=(ny,nx)),(1.6/PX,.22/PX))*9,-1,1)
cu=hxx('b9706a')*(1-hu[...,None])+hxx('d3938a')*hu[...,None];cl_=hxx('cc817b')*(1-hd[...,None])+hxx('e0a396')*hd[...,None];lc=np.where((gy>ym)[...,None],cu,cl_)*(1+.022*cr[...,None]);lipm=gaussian_filter(lipm,.45/PX);lay(lipm,lc,.86);lay(np.exp(-((gy-ym)/.50)**2)*ss(mw+1.2,mw-2.6,gx),hxx('7d3e3b'),.86);mul(g2(mw+.8,float(fs.mline(mw))+.2,1.4,1.1),[.10,.20,.17]);mul(np.exp(-((gy-(yd-1.9))/1.8)**2)*ss(11,4,gx),[.035,.075,.065])
# nostrils and brows (soft shade below the hairs)
mul(g2(5.0,696.5,2.0,1.0,.28),[.26,.36,.35]);mul(g2(11.2,700.2,1.1,3.0,.25),[.04,.08,.07]);BR=CubicSpline([0,.30,.64,1],[[15.6,754.0],[27.0,758.4],[42.5,759.6],[57.0,753.4]]);bq=BR(np.linspace(0,1,80));db,tb,_=dist(bq);bw=lambda t:np.interp(t,[0,.10,.35,.70,1],[1.0,1.75,1.90,1.45,.45]);lay(gaussian_filter(ss(1.2,.2,db/bw(tb))*ss(0,.12,tb),.35/PX),hxx('5a382c'),.62)
gloss=np.clip(.50*lipm*ss(mw*.98,mw*.62,gx)+.55*ss(1.2,.2,dl)*(1-above)+.34*g2(0,704,4.5,4.5)+.12*g2(0,722,5,18)+.10*g2(43,712,14,8),0,1);tex=np.concatenate([np.clip(C,0,1),np.maximum(gloss,4/255.)[...,None]],2);t8=(tex*255+.5).astype(np.uint8)
from PIL import Image
Image.fromarray(t8,'RGBA').save(AS+'rider_face.webp',quality=90,method=6,exact=True,alpha_quality=90);print('skin texture',t8.shape,os.path.getsize(AS+'rider_face.webp')//1024,'KB');cv2.imwrite(OUTD+'face_tex.png',cv2.cvtColor(t8[::-1,:,:3],cv2.COLOR_RGB2BGR))
# ================= mesh with vertex colours (sides, ears, neck, scalp), materials and shading normals
dirs=nrm(rg.normal(size=(40,3)));inner_=(Z<-.03)&(Y>.62)&(Y<.77);hid=inner_.copy()
for d in dirs:
    for i in np.nonzero(hid)[0]:
        if nv[i]@d>-.1 and b0.ray_cast(Vector(v[i]+nv[i]*.0005),Vector(d),.6)[0] is None: hid[i]=False
adjh=hid&((Ad@(~hid).astype(float))==0);keep=~adjh[f].all(1);print('hidden faces',(~keep).sum());f=f[keep]
c=np.tile(hx('f6d6c2'),(len(v),1));earm=ss(.0785,.0850,axx)*(Y>.676)*(Y<.785)*(Z>-.070)*(Z<.020);c=c*(1-earm[:,None]*np.array([.005,.075,.065]))
az=np.degrees(np.abs(np.arctan2(X,-(Z+.036))));hl=np.interp(az,[0,25,48,62,75,88,100,112,124,140,180],[.826,.824,.812,.790,.765,.752,.757,.752,.715,.672,.655]);hl=hl-.014*ss(70,40,az);sc_=ss(-.006,.010,Y-hl)*(1-earm);c=c*(1-sc_[:,None])+hx('2a1a18')*sc_[:,None]
faceT=(1-ss(-.075,-.055,Z))*ss(.632,.640,Y)*(1-ss(.775,.788,Y))*(1-ss(.066,.076,axx))   # share of the painted texture
mat=np.zeros((len(v),4));mat[:,0]=.52;mat[:,2]=np.clip(earm+.35*np.exp(-(((v-[0,.703,-.148])/[.008,.006,.010])**2).sum(1)),0,1);mat[:,3]=sc_
sn=nv.copy()
for _ in range(60): sn=nrm(sn*.35+.65*lap(sn))
n3=nv.copy();skb=ss(.585,.600,Y)*(1-ss(.655,.672,Y))*(Z>-.075)
for _ in range(10): n3=np.where((skb>.05)[:,None],nrm(n3*(1-.6*skb[:,None])+lap(n3)*.6*skb[:,None]),n3)
A=Asm();A.add(v,f,np.clip(c,0,1),mat,n3,w);A.w[-1]=w;SN=[sn];FT=[faceT];CLS=[close];W3=np.eye(18)[3]
def part(V_,F_,col,m,N=None,cl=0.,wt=W3): A.add(V_,F_,col,m,N,wt);SN.append(A.n[-1]);FT.append(np.zeros(len(V_)));CLS.append(np.broadcast_to(cl,(len(V_),)).copy())
def hairs(root,D1,D2,Ln,ra,col,m,cl,seg=6,flat=1.):
    """tapered three-sided hairs: root, direction at the root, bend, length, radius"""
    n=len(root);u=np.linspace(0,1,seg+1);P=root[:,None]+Ln[:,None,None]*(D1[:,None]*u[None,:,None]+D2[:,None]*(u**2)[None,:,None]);T=nrm(np.gradient(P,axis=1));a=nrm(np.cross(T,np.tile([.31,.2,.93],(n,seg+1,1))));b=np.cross(T,a);r=ra[:,None]*np.maximum(1-u**1.6,.06)[None];ph=np.array([0,2.094,4.189]);Vh=(P[:,:,None]+r[:,:,None,None]*(a[:,:,None]*np.cos(ph)[None,None,:,None]+b[:,:,None]*np.sin(ph)[None,None,:,None]));Nh=nrm(Vh-P[:,:,None]);Fh=[]
    for i in range(seg):
        for j in range(3): k=(j+1)%3;Fh+=[[i*3+j,(i+1)*3+j,(i+1)*3+k],[i*3+j,(i+1)*3+k,i*3+k]]
    Fh=np.array(Fh);q=Vh[0].reshape(-1,3)
    if (np.cross(q[Fh[:,1]]-q[Fh[:,0]],q[Fh[:,2]]-q[Fh[:,0]])*Nh[0].reshape(-1,3)[Fh[:,0]]).sum()<0: Fh=Fh[:,::-1]
    Fh=(Fh[None]+np.arange(n)[:,None,None]*3*(seg+1)).reshape(-1,3);part(Vh.reshape(-1,3),Fh,np.repeat(np.broadcast_to(col,(n,3)),3*(seg+1),0) if np.ndim(col)>1 else col,m,Nh.reshape(-1,3),np.repeat(np.broadcast_to(cl,(n,)),3*(seg+1)))
LC=hx('24140f')
def surf_at(x_,y_):
    h=b0.ray_cast(Vector((x_*mm,y_*mm,-.4)),Vector((0,0,1.)),1.);g=np.array(h[1]);return np.array(h[0]),(-g if g[2]>0 else g)
for s_ in (1,-1):
    P1=v[RL[(1,s_)]];cz=close[RL[(1,s_)]];a=[(ki+j)%N4 for j in range(((ko-ki)%N4)+1)];b=[(ki-j)%N4 for j in range(((ki-ko)%N4)+1)];ua,la=(a,b) if P1[a][:,1].mean()>P1[b][:,1].mean() else (b,a);pu=P1[ua];cu_=cz[ua]
    # band: cross-section from just over the eye across the lid edge out to the end of the painted line
    m=len(pu);su1=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pu,axis=0),axis=1))];su1/=su1[-1];tn=nrm(np.gradient(pu,axis=0));e=nrm(np.stack([-tn[:,1],tn[:,0],0*su1],1));e*=np.sign(((pu-BALL*[s_,1,1])*e).sum(1))[:,None];t_=thk(su1)*mm;fw_=nrm(np.array([0,0,-1.])*.8+nrm(pu-BALL*[s_,1,1])*.5);k_=ss(0,.12,su1)*(1-.55*ss(.90,1.,su1));Vb=[]
    for i in range(m):
        o1,n1=surf_at(*((pu[i]+e[i]*t_[i]*.55)[:2]*1000));o2,n2=surf_at(*((pu[i]+e[i]*t_[i]*.98)[:2]*1000));h_=(.10+.80*k_[i])*mm;Vb.append([pu[i]-e[i]*.10*mm+fw_[i]*.00*mm,pu[i]-e[i]*(.15+.55*k_[i])*mm+fw_[i]*(.15+.70*k_[i])*mm,pu[i]+e[i]*.25*mm+fw_[i]*(.20+1.0*k_[i])*mm,o1+n1*h_*.95,o2+n2*.06*mm,o2-n2*.25*mm])
    Vb=np.array(Vb);nc=Vb.shape[1];Fb=[]
    for i in range(m-1):
        for j in range(nc-1): a_=i*nc+j;Fb+=[[a_,a_+nc,a_+nc+1],[a_,a_+nc+1,a_+1]]
    Fb=np.array(Fb);Vq=Vb.reshape(-1,3);Nb=vnormals(Vq,Fb);
    if (Nb*np.repeat(fw_,nc,0)).sum()<0: Fb=Fb[:,::-1];Nb=-Nb
    part(Vq,Fb,LC,(.42,.5,0,0),Nb,np.repeat(cu_,nc))
    I=lambda t,A_:np.stack([np.interp(t,su1,A_[:,k]) for k in range(A_.shape[1])],1)
    # tufts
    t=np.array([.88,.965]);root=I(t,pu)+I(t,e)*(thk(t)*mm*.45)[:,None]+I(t,fw_)*.55*mm;Ln=np.array([1.6,2.0])*mm+thk(t)*mm*.55;out_=np.array([s_,0,0.]);fan=np.interp(t,[.4,1],[.10,.62])[:,None];d=nrm(I(t,e)*(1-fan)+out_*fan+np.array([0,.10,0])+I(t,fw_)*.22);hairs(root,d,I(t,e)*.10+np.array([0,.16,0]),Ln,np.interp(t,[.4,.8,1],[.16,.24,.22])*mm,LC,(.42,.5,0,0),np.interp(t,su1,cu_),7)
    nh=74;t=np.sort(rg.uniform(.14,.97,nh));root=I(t,pu)+I(t,e)*(thk(t)*mm*rg.uniform(.35,.85,nh))[:,None]+I(t,fw_)*.35*mm;fan=np.interp(t,[0,.3,.6,1],[-.18,.0,.22,.60])[:,None];d=nrm(I(t,e)*(.55-.4*np.abs(fan))+out_*fan+I(t,fw_)*.95);hairs(root,d,I(t,e)*.55+np.array([0,.30,0]),(np.interp(t,[0,.3,.7,1],[1.2,2.6,3.9,3.6])*rg.uniform(.7,1.1,nh))*mm,np.full(nh,.080*mm),LC,(.45,.5,0,0),np.interp(t,su1,cu_))
    pl=P1[la];cl=cz[la];s1_=np.r_[0,np.cumsum(np.linalg.norm(np.diff(pl,axis=0),axis=1))];s1_/=s1_[-1];nh=26;t=np.sort(rg.uniform(.42,.98,nh));J_=lambda A_:np.stack([np.interp(t,s1_,A_[:,k]) for k in range(3)],1);root=J_(pl);el=nrm(np.c_[root[:,0]-BALL[0]*s_,root[:,1]-BALL[1],0*t]);d=nrm(el*.6+out_*np.interp(t,[.4,1],[.05,.5])[:,None]+[0,0,-.5]);hairs(root,d,el*.15,np.interp(t,[.4,.75,1],[1.0,1.9,2.2])*mm*rg.uniform(.7,1.1,nh),np.full(nh,.050*mm),hx('5a3a30'),(.5,.5,0,0),np.interp(t,s1_,cl))
    # brow: fine hairs lying on the skin, steep at the inner end, then along the brow
    nb=460;t=np.sort(rg.uniform(0,1,nb));o_=rg.uniform(-1,1,nb);c_=BR(t);T_=nrm(BR(t,1));N_=np.stack([-T_[:,1],T_[:,0]],1);q2=c_+N_*(o_*bw(t)*.92)[:,None];root=[];nn=[]
    for x_,y_ in q2: h=b0.ray_cast(Vector((s_*x_*mm,y_*mm,-.4)),Vector((0,0,1.)),1.);g=np.array(h[1]);g=-g if g[2]>0 else g;root.append(np.array(h[0])+g*.00008);nn.append(g)
    root,nn=np.array(root),np.array(nn);ang=np.interp(t,[0,.12,.4,1],[.55,.36,.14,.03])*(1-.35*o_)-.22*o_*ss(.2,.5,t);d2=T_*np.cos(ang)[:,None]+N_*np.sin(ang)[:,None];d3=np.c_[d2[:,0]*s_,d2[:,1],0*t];d3=nrm(d3-nn*(d3*nn).sum(1,keepdims=True));Ln=np.interp(t,[0,.2,.7,1],[3.0,4.2,4.2,3.0])*mm*rg.uniform(.75,1.1,nb);hairs(root,d3+nn*.10,-nn*.13,Ln,np.full(nb,.060*mm),hx('46291f')*rg.uniform(.8,1.15,(nb,1)),(.55,.5,0,0),0.,4)
    # eyeball: only the part behind the lids. colour = distance to the upper and to the lower lid (20 mm = 1), inner corner
    Cb=BALL*[s_,1,1];OL_=np.vstack([U0,L0[::-1][1:-1]]);ox=ss(0,.10,(OL_[:,0]-inner[0])/(outer[0]-inner[0]))*ss(0,.08,(outer[0]-OL_[:,0])/(outer[0]-inner[0]));nr=18;V_=[];ec=EC*1000;K=len(OL_)
    for i in range(nr+1): V_.append(ec+(OL_-ec)*(i/nr*(1+(.022+.055*ox))[:,None]+1e-4))
    q=np.concatenate(V_);z_=BALL[2]-np.sqrt(np.maximum(RB*RB-((q*mm-BALL[:2])**2).sum(1),1e-8));Ve=np.c_[q[:,0]*mm*s_,q[:,1]*mm,z_];p0=v[RL[(0,s_)]];p0=p0[cKDTree(p0[:,:2]*[s_,1]*1000).query(OL_)[1]];Ve=np.vstack([Ve,p0+nrm(np.c_[OL_-ec,0*OL_[:,0]]*[s_,1,1])*.0004+[0,0,.0002]]);q=np.vstack([q,OL_]);Fe=[]
    for i in range(nr+1):
        for j in range(K): a=i*K+j;b=i*K+(j+1)%K;Fe+=[[a,b,b+K],[a,b+K,a+K]]
    Fe=np.array(Fe);Ne=nrm(Ve-Cb);fl=(np.cross(Ve[Fe[:,1]]-Ve[Fe[:,0]],Ve[Fe[:,2]]-Ve[Fe[:,0]])*Ne[Fe[:,0]]).sum(1)<0;Fe[fl]=Fe[fl][:,::-1]
    yu_=np.interp(q[:,0],U0[:,0],U0[:,1]);yl_=np.interp(q[:,0],L0[:,0],L0[:,1]);ce=np.stack([np.clip(yu_-q[:,1],0,20)/20,np.clip(q[:,1]-yl_,0,20)/20,np.exp(-((q-inner)**2).sum(1)/3.2**2)],1);part(Ve,Fe,ce,(.08,.25,0,0),Ne)
V_,F_,N_,C_,M_=A.out();W_=np.concatenate([np.asarray(x) if np.ndim(x)==2 else np.tile(x,(len(y),1)) for x,y in zip(A.w,A.v)]);N_=np.where(np.isfinite(N_),N_,0);bad=np.linalg.norm(N_,axis=1)<.5;N_[bad]=[0,0,-1]
fw=(np.cross(V_[F_[:,1]]-V_[F_[:,0]],V_[F_[:,2]]-V_[F_[:,0]])*N_[F_].sum(1)).sum(1)<0;F_=F_.copy();F_[fw]=F_[fw][:,::-1]
ac=ao(v,nv,b0,14 if QUICK else 80,.032);mf=(Z<-.03)&(Y>.632)&(earm<.1)
for _ in range(2): ac=np.where(mf,ac*.5+.5*(Ad@ac)/dg,ac)
acc=np.ones(len(V_));acc[:len(v)]=np.clip(ac*1.05,0,1);print('head',len(V_),len(F_),'ao',ac.mean().round(3),'flipped',fw.sum())
i4=np.argsort(-W_,1)[:,:4];w4=np.take_along_axis(W_,i4,1);w4/=w4.sum(1,keepdims=True);S_=nrm(np.nan_to_num(np.concatenate(SN)))
print(bm.write(AS+'rider_head.bm.gz',F_,pos=V_,nrm=N_,col=np.c_[C_,acc],amat=M_,abi=i4/255.,aw=w4,asn=S_*.5+.5,atx=np.concatenate(FT)[:,None],lid=np.concatenate(CLS)[:,None]),os.path.getsize(AS+'rider_head.bm.gz')//1024,'KB')
open(HERE+'/../../src/23_head_data.js','w').write('// generated by tools/rider/parts_face.py: eyeball centre (her right eye; mirrored for the left) and radius, window of the painted skin (x 0..w, y0..y0+h)\nconst HEADDATA='+json.dumps(dict(eye=[round(float(x),5) for x in BALL]+[RB],tex=[TW*mm,.630,TH*mm])).replace(' ','')+';\n')
np.savez(CACHE+'/head.npz',v=v0,f=f0,w=w0)
