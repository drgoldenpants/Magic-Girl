"""The bow on her head: the bow of the user's figure (STL), cut out, freed from the hair it is fused with, re-meshed and refined for film.
python parts_bow.py [quick] -> assets/rider_bow.bm.gz (fine surface: rest position, place on the cloth, part, baked occlusion), src/23_bow_data.js + cache/bow.json (coarse cage of the loops).
FIGURE: folder with welded.npz (points in mm, triangles of the figure) and head.npz (her head axes R, O). The figure itself is not part of the project.
hairsim.mjs moves only the cage in the wind; the page hands its motion on to the fine surface (src/27_rider.js, class Bow). Knot and band are fixed to the head.
All numbers in head rest space (metres): x her right, y up, z back. One figure millimetre is 8 mm here."""
import sys,os,json,numpy as np;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE)
import bpy   # brings mathutils
from kit3d import *
from scipy.interpolate import CubicSpline,PchipInterpolator
from scipy.ndimage import gaussian_filter,gaussian_filter1d,map_coordinates
CACHE=os.environ.get('RCACHE','/tmp/claude-0/s/147426593606/scratchpad/bl/cache');AS=HERE+'/../../assets/';FIGURE=os.environ.get('FIGURE','/tmp/claude-0/s/147426593606/scratchpad/stl_out')+'/'
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));gs=lambda x,w:np.exp(-(x/w)**2)
KN=np.array([.0185,.894,-.025])                # centre of the knot of the figure
_t=np.radians(7.8);BR=np.array([[np.cos(_t),-np.sin(_t),0],[np.sin(_t),np.cos(_t),0],[0,0,1.]])   # the bow sits a little askew: its own axes (rows). In them the two loops are nearly mirror images
def figure():
    w=np.load(FIGURE+'welded.npz');h=np.load(FIGURE+'head.npz');V=(w['v'].astype(float)-h['O'])@h['R'].T*8;V=(V+[0,733-4.55*8,3.3])/1000;F=w['f'];c=V[F].mean(1);F=F[(c[:,1]>.60)&(np.abs(c[:,2])<.20)];u,i=np.unique(F,return_inverse=True);return V[u],i.reshape(F.shape)
FV,FF=figure()
from mathutils.bvhtree import BVHTree
FB=BVHTree.FromPolygons(FV.tolist(),FF.tolist())
def cast(o,d,far=.2):   # distance from o along the rows of d to the figure
    r=[FB.ray_cast(Vector(o),Vector(x),far)[3] for x in d];return np.array([np.nan if x is None else x for x in r])
# ---- a loop: sections across its axis (r: distance from the knot along the axis; a: angle round the section, 0 = back, 90 = up), distance from a middle line to the surface of the figure
AXU=np.array([.80,.60,0]);UPU=np.array([-.60,.80,0]);NA=144;ANG=np.arange(NA)*2*np.pi/NA;RS=np.linspace(.006,.146,96)
LIPA=np.radians(74.);LOWA=np.radians(255.)     # where the two sheets of the loop part: the groove on top, the lower edge
def axes(g): f=np.array([g,1,1]);return (AXU*f)@BR,(UPU*f)@BR,np.array([0,0,1.])
def sections():
    """radius of both loops over (r, a) round one common middle line"""
    n=len(RS);C=np.zeros((2,n,2));R=np.full((2,n,NA),np.nan);i0=int(np.argmin(abs(RS-.10)));i1=int(np.argmax(RS>.046));cs=np.stack([np.cos(ANG),np.sin(ANG)],1)
    for k,g in enumerate((1,-1)):
        A,U,Z=axes(g);d=cs[:,:1]*Z+cs[:,1:]*U
        for seq in(range(i0,n),range(i0-1,i1-1,-1)):
            c=np.array([.025,-.015]) if seq.start==i0 else C[k,i0].copy()
            for i in seq:
                for _ in range(3):
                    t=cast(KN+A*RS[i]+Z*c[0]+U*c[1],d);ok=np.isfinite(t)&(t<.066)
                    if ok.mean()<.75: break
                    q=cs*np.where(ok,t,np.nan)[:,None];c=c+.6*(np.nanmax(q,0)+np.nanmin(q,0))/2
                C[k,i]=c
    C=C.mean(0);j=np.r_[0,np.arange(i1,n,6)];C=PchipInterpolator(np.r_[0,RS[j[1:]]],np.vstack([[0,0],C[j[1:]]]))(RS);C=gaussian_filter1d(C,5,axis=0,mode='nearest')
    for k,g in enumerate((1,-1)):
        A,U,Z=axes(g);d=cs[:,:1]*Z+cs[:,1:]*U
        for i in range(n): R[k,i]=cast(KN+A*RS[i]+Z*C[i,0]+U*C[i,1],d)
    return C,R,i1
def clean(R,i1):
    """what is fused with the hair (the lower side near the knot) is replaced: it gathers towards the knot like the free part of the same loop"""
    O=[]
    for k in(0,1):
        q=R[k].copy();ref=gaussian_filter1d(q[i1+1:i1+4].mean(0),1.5,mode='wrap');free=(ANG<np.radians(150))|(ANG>np.radians(350));free&=~((ANG>np.radians(195))&(ANG<np.radians(350)));p=np.nanmedian(q[:i1+1][:,free]/ref[free],1);p=np.minimum.accumulate(np.nan_to_num(p,nan=.2)[::-1])[::-1];p=gaussian_filter1d(p,2,mode='nearest')
        for i in range(i1+1):
            e=ref*p[i];w=ss(np.radians(172),np.radians(200),ANG)*(1-ss(np.radians(335),np.radians(358),ANG));bad=~np.isfinite(q[i])|(q[i]>1.5*e+.004)|(q[i]<.35*e);x=np.where(bad,e,q[i]);q[i]=x*(1-w)+e*w
        q[:i1+4]=(lambda w:q[:i1+4]*(1-w)+w*gaussian_filter(q,(1.6,1.6),mode=('nearest','wrap'))[:i1+4])((1-ss(i1,i1+3,np.arange(i1+4)))[:,None]*ss(np.radians(160),np.radians(180),ANG)*(1-ss(np.radians(350),np.radians(360),ANG))) if np.isfinite(q[:i1+8]).all() else q[:i1+4]
        o=q[i1+1:];o=np.where(np.isfinite(o)&(o<.07),o,np.nan);q[i1+1:]=o;O.append(q)
    return np.array(O)

SEC=None
def profile():
    """radius and middle line on a smooth grid, closed to a point at the upper corner"""
    global SEC
    if SEC is None:
        C,R,i1=sections();R=clean(R,i1);out=[]
        for q in R:
            ok=np.isfinite(q).all(1);last=np.where(ok)[0].max();q=q[:last+1];q=gaussian_filter(q,(.6,.6),mode=('nearest','wrap'));w=(1-ss(.012,.034,RS[:last+1]))[:,None];q=q*(1-w)+w*gaussian_filter(q,(1.6,2.2),mode=('nearest','wrap'));q=q*(.60+.40*ss(.006,.027,RS[:last+1]))[:,None];m=q.mean(1);t=RS[last]+ (RS[last]-RS[last-6])*m[last]**2/max(m[last-6]**2-m[last]**2,1e-9);out.append((q,last,t))
        SEC=C,out
    return SEC
def surface(k,r,a):
    """place on loop k (0 her right, 1 her left): r along the axis, a round the section -> radius, middle line"""
    C,o=profile();q,last,tip=o[k];i=np.interp(r,RS,np.arange(len(RS)));il=np.minimum(i,last);w=np.pad(q,((0,0),(3,3)),mode='wrap');R=map_coordinates(w,[il.ravel(),((a%(2*np.pi))/(2*np.pi)*NA+3).ravel()],order=1).reshape(r.shape)
    e=np.clip((tip-r)/(tip-RS[last]),0,1);R=np.where(r>RS[last],R*np.sqrt(e),R);c=np.stack([np.interp(r,RS,C[:,j]) for j in(0,1)],-1);return R,c
def place(k,r,a,R,c):
    A,U,Z=axes((1,-1)[k]);return KN+A*r[...,None]+Z*(c[...,0]+R*np.cos(a))[...,None]+U*(c[...,1]+R*np.sin(a))[...,None]
def tip(k): return profile()[1][k][2]
def flat(k,P):   # in the axes of the bow, her right side for both loops
    Q=(P-KN)@BR.T;return np.stack([Q[...,0]*(1,-1)[k],Q[...,1],Q[...,2]],-1)
def along(k):
    """length of the loop from the knot in every direction -> function that gives the share 0 (knot) .. 1 (outer fold)"""
    r,a=np.meshgrid(np.linspace(RS[0],tip(k),90),ANG,indexing='ij');R,c=surface(k,r,a);Q=flat(k,place(k,r,a,R,c)).reshape(-1,3);f=np.arctan2(Q[:,1],Q[:,0]);d=np.hypot(Q[:,0],Q[:,1]);b=np.linspace(-np.pi/2,np.pi*.75,90);m=np.array([d[np.abs(f-x)<.05].max() if (np.abs(f-x)<.05).sum()>3 else 0 for x in b]);m=np.maximum(gaussian_filter1d(m,1.5),.012)
    return lambda P:(lambda Q:np.clip((np.hypot(Q[...,0],Q[...,1])-.006)/(np.interp(np.arctan2(Q[...,1],Q[...,0]),b,m)-.006),0,1))(flat(k,P))
def across(r,a):
    """-1 at the lower edge, 1 at the upper one, on both sheets; the edges end where the outer fold begins"""
    x=(a-LOWA)%(2*np.pi);up=(LIPA-LOWA)%(2*np.pi);v=np.where(x<up,x/up,(2*np.pi-x)/(2*np.pi-up))*2-1;return np.where(v>0,v*(1-.35*ss(.128,.146,r)),v*(1-.55*ss(.088,.116,r)))
def loop(k,ns=58,nb=84):
    """one loop, closed surface: rows round the section, a point at the upper corner. Refined after the figure's smooth surface: the upper edge is open (two rolled lips of cloth with a dark gap), fine gathers at the knot, slack cloth.
    Returns points, triangles, (u, v, inside)"""
    T=tip(k);g=(1,-1)[k];s=np.linspace(0,1,ns);r=RS[0]+(T-RS[0])*(.62*s+.38*(.5-.5*np.cos(np.pi*s)))
    lip=np.array([-7.5,-5.6,-4.2,-3.1,-2.35,-1.95,-1.7,-.9,.9,1.7,1.95,2.35,3.1,4.2,5.6,7.5])/1000   # places beside the gap (m)
    base=LIPA+np.linspace(0,2*np.pi,nb+1)[1:-1]*1.;rows=[]
    for x in r:
        R0=max(float(surface(k,np.array([x]),np.array([LIPA]))[0][0]),.004);f=min(1.,.42*R0/.0075);l=LIPA+lip*f/R0;b=np.interp(np.linspace(0,1,nb),[0,1],[l[-1]+.0075*f*.35/R0,l[0]+2*np.pi-.0075*f*.35/R0]);rows.append(np.r_[l,b])
    a=np.array(rows);nr=a.shape[1];rr=np.repeat(r[:,None],nr,1);R,c=surface(k,rr,a);P=place(k,rr,a,R,c);u=along(k)(P);v=across(rr,a);x=((a-LIPA+np.pi)%(2*np.pi)-np.pi)
    # gap: from the gathers to shortly before the corner. Depth in the middle, the lips a little thickened (rolled hem)
    d=np.abs(np.r_[lip,np.full(nb,.1)])[None];op=ss(.10,.24,s)*(1-ss(.86,.95,s));dp=np.minimum(.020,.42*R.mean(1))*op;h=np.zeros_like(R);h-=dp[:,None]*(1-ss(.0016,.0020,d))+(.0032*op)[:,None]*np.clip(1-d/.0034,0,1)**2*(d>.0018);h+=(.0011*op)[:,None]*np.exp(-((d-.0042)/.0022)**2)
    ins=(1-ss(.0016,.0020,d))*op[:,None]
    # fine cloth on top: gathers that run out from the knot, a few long soft waves, slack over the outer fold
    n1=a*1.;q=np.sin(n1*17.+1.3*k+2.2*np.sin(n1*3.))*.55+np.sin(n1*29.+2.1*k+1.7*np.sin(n1*5.+1.))*.45;ga=.0017*np.exp(-u*5.2)*ss(.02,.10,s)[:,None];wv=(.0005*np.sin(n1*7.+3.*u+k)+.0004*np.sin(n1*11.-4.*u+2.*k))*ss(.12,.4,u)*(1-ss(.8,1.,u));free=1-np.exp(-(x/.35)**2)*.6
    # folds that run from the knot far into the cloth, narrow valleys with a soft crest beside them; their number and length differ on both sheets
    fr=np.cos(a)<0;hf=.010+.070*ss(0.,.9,u)
    for sh,L_ in((0,((-.66,.62,.0021),(-.34,.92,.0034),(-.08,.55,.0022),(.20,.98,.0036),(.47,.70,.0025),(.70,.50,.0016))),(1,((-.55,.80,.0030),(-.22,.60,.0024),(.05,.95,.0036),(.33,.66,.0024),(.60,.86,.0024)))):
        for j,(v0,ln,dp_) in enumerate(L_):
            c0=v0+.10*u*np.sin(2.1*j+k*1.7+3.*u)+.05*(k-.5);w=np.maximum(.0030/hf,.055)*(1+.9*u);d_=(v-c0)/w;h+=(fr==(sh==1))*dp_*1.3*ss(.03,.16,u)*(1-ss(ln*.45,ln,u))*(.42*np.exp(-((np.abs(d_)-1.75)/.85)**2)-np.exp(-d_**2))
    # not blown up: the sheets lie a little flatter; the lower edge is a turned, stitched hem
    h-=R*.24*np.cos(a)**2*ss(.10,.35,u);xl=((a-LOWA+np.pi)%(2*np.pi)-np.pi)*R;h+=ss(.12,.3,u)*(1-ss(.93,1.,u))*(.0022*np.exp(-(xl/.0032)**2)-.0009*np.exp(-((np.abs(xl)-.0072)/.0020)**2))
    h+=(ga*q+wv)*free;P=place(k,rr,a,np.maximum(R+h,.0005),c)
    q=np.arange(ns*nr).reshape(ns,nr);q=np.c_[q,q[:,:1]][:-1];F=[y for i in range(q.shape[0]-1) for j in range(nr) for y in ([[q[i,j],q[i+1,j],q[i+1,j+1]],[q[i,j],q[i+1,j+1],q[i,j+1]]] if (i+j)&1 else [[q[i,j],q[i+1,j],q[i,j+1]],[q[i+1,j],q[i+1,j+1],q[i,j+1]]])]
    V=P[:-1].reshape(-1,3);end=len(V);m=q[-1];F+=[[m[j],end,m[j+1]] for j in range(nr)];z=end+1;F+=[[q[0,j+1],z,q[0,j]] for j in range(nr)];zc=surface(k,np.array([T]),np.array([0.]));V=np.vstack([V,place(k,np.array([T]),np.array([0.]),np.zeros(1),zc[1]),V[:nr].mean(0)]);F=np.array(F);n=vnormals(V,F);o=V[:end].reshape(ns-1,nr,3).mean(1,keepdims=True)
    if ((V[:end].reshape(ns-1,nr,3)-o)*n[:end].reshape(ns-1,nr,3)).sum()<0: F=F[:,::-1]
    w=lambda A,e,b:np.r_[A[:-1].ravel(),e,b];return V,F,np.stack([w(u,1.,0.),w(v,.6,0.),w(ins,0.,0.)],-1)
def cage(k,ns=10,na=12):
    """coarse closed surface of a loop for the simulation: rings and the upper corner; struts between front and back"""
    T=tip(k);s=np.linspace(0,1,ns+1)[:-1];r=RS[0]+(T-RS[0])*(s**.92);a=(np.arange(na)+.5)*2*np.pi/na;rr,aa=np.meshgrid(r,a,indexing='ij');R,c=surface(k,rr,aa);P=place(k,rr,aa,R,c);u=along(k)(P);u[0]=0;v=across(rr,aa);V=np.vstack([P.reshape(-1,3),place(k,np.array([T]),np.array([0.]),np.zeros(1),surface(k,np.array([T]),np.array([0.]))[1])])
    q=np.arange(ns*na).reshape(ns,na);w=np.c_[q,q[:,:1]];F=[y for i in range(ns-1) for j in range(na) for y in ([[w[i,j],w[i+1,j],w[i+1,j+1]],[w[i,j],w[i+1,j+1],w[i,j+1]]] if (i+j)&1 else [[w[i,j],w[i+1,j],w[i,j+1]],[w[i+1,j],w[i+1,j+1],w[i,j+1]]])]+[[w[-1,j],ns*na,w[-1,j+1]] for j in range(na)];F=np.array(F)
    n=vnormals(V,F);o=np.repeat(P.mean(1),na,0)
    if ((V[:-1]-o)*n[:-1]).sum()<0: F=F[:,::-1]
    st=[[q[i,j],q[i,(na//2-1-j)%na]] for i in range(1,ns) for j in range(na) if q[i,j]<q[i,(na//2-1-j)%na]];return V,F,np.array(st),np.vstack([np.stack([u,v],-1).reshape(-1,2),[1.,.6]])
def smooth(F,X,it=2):
    E=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0);d=np.bincount(E.ravel(),minlength=len(X))[:,None]
    for _ in range(it): a=np.zeros_like(X);np.add.at(a,E[:,0],X[E[:,1]]);np.add.at(a,E[:,1],X[E[:,0]]);X=X*.5+.5*a/np.maximum(d,1)
    return X
def openedges(F): e=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1);return int((np.unique(e,axis=0,return_counts=True)[1]!=2).sum())
def knot(n=21,na=48):
    """strap wrapped round the pinched middle: the figure's outline (long from front to back, round ends), soft pleats, edges tucked in"""
    X_,Y_,Z_=BR;a=np.arange(na)*2*np.pi/na;d=np.cos(a)[:,None]*Z_+np.sin(a)[:,None]*Y_;t=np.array([cast(KN+X_*x,d,.06) for x in np.linspace(-.0045,.0045,7)]);r=np.nanmedian(np.where(t<.045,t,np.nan),0);low=(np.sin(a)<-.35)|~np.isfinite(r);el=1/np.sqrt((np.cos(a)/.027)**2+(np.sin(a)/.0125)**2)
    r=np.where(low,el,r);print('knot, radius round it (mm)',(r[::4]*1000).round(1).tolist());r=gaussian_filter1d(r,1.6,mode='wrap');x=np.linspace(-1,1,n);x=np.sign(x)*np.abs(x)**.8;r=r*1.13;X,A=np.meshgrid(x,a,indexing='ij');w=.0119*(1+.05*np.cos(A*2+.6))
    s=(1-.30*np.abs(X)**6-.05*X*X);pl=.0011*gs(X+.36+.06*np.sin(A*2+1.),.10)+.0010*gs(X-.26-.07*np.sin(A*2-.6),.10)+.0006*gs(X-.68,.07)+.0006*gs(X+.74,.07);R=r[None]*s-pl+.0004*np.sin(A*3+X*2.)
    V=(KN+(X*w)[...,None]*X_+(R*np.cos(A))[...,None]*Z_+(R*np.sin(A))[...,None]*Y_).reshape(-1,3);I=np.arange(n*na).reshape(n,na);F=np.array(quads(np.c_[I,I[:,:1]],False));c=len(V);V=np.vstack([V,KN-X_*.0112,KN+X_*.0112]);F=np.vstack([F,[[c,I[0,(j+1)%na],I[0,j]] for j in range(na)],[[c+1,I[-1,j],I[-1,(j+1)%na]] for j in range(na)]]);nn=vnormals(V,F);F=F if ((V-KN)*nn).sum()>0 else F[:,::-1];return V,F,np.r_[X.ravel(),0,0],np.r_[A.ravel(),0,0]
def quads(q,flip): return [x for i in range(q.shape[0]-1) for j in range(q.shape[1]-1) for x in (lambda a,b,c,d:[[a,b,c],[a,c,d]] if (i+j)&1 else [[a,b,d],[b,c,d]])(*( (q[i,j],q[i+1,j],q[i+1,j+1],q[i,j+1]) if not flip else (q[i,j],q[i,j+1],q[i+1,j+1],q[i+1,j]) ))]
# ---- band: a flat ribbon, 18 mm wide. The figure shows it on both sides from the ears up to the loops; under the loops it goes over the crown
ZB=lambda y:np.interp(y,[.750,.780,.810,.840,.884],[-.0465,-.0490,-.0505,-.0515,-.0520])
CROWN=.8835
def bandline(m=97):
    side=[]
    for g,ys in((-1,np.arange(.760,.858,.007)),(1,np.arange(.760,.836,.007))):
        x=[cast(np.array([g*.19,y,ZB(y)]),np.array([[-g,0,0.]]),.19)[0] for y in ys];p=np.stack([g*(.19-np.array(x)),ys],1);k=np.ones(len(p),bool)
        for i in range(1,len(p)): k[i]=np.isfinite(x[i]) and abs(p[i,0]-p[i-1,0])<.012
        if g>0: k&=ys>.782   # a lock of hair lies over it there
        side.append(p[k] if g<0 else np.vstack([[[.0975,.760],[.0985,.771]],p[k]]))
    print('band seen on the figure, her left',(side[0]*1000).round().astype(int).tolist(),'her right',(side[1]*1000).round().astype(int).tolist())
    a,b=side;top=np.array([[-.034,.8745],[KN[0]-.012,CROWN],[KN[0]+.012,CROWN],[.058,.8665]]);P=np.vstack([a,top[top[:,0]>a[-1,0]],b[::-1]]);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];t=np.linspace(0,d[-1],400);Q=np.stack([PchipInterpolator(d,P[:,i])(t) for i in(0,1)],1);Q=gaussian_filter1d(Q,9,axis=0,mode='nearest')
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))];t=np.linspace(0,d[-1],m);Q=np.stack([np.interp(t,d,Q[:,i]) for i in(0,1)],1);B=np.c_[Q,ZB(Q[:,1])];T=nrm(np.gradient(B,axis=0));N=nrm(np.stack([-T[:,1],T[:,0],0*T[:,0]],1));N*=np.sign((N*(B-[KN[0],.78,-.05])).sum(1,keepdims=True));return B,T,N,t/d[-1]*2-1,d[-1]
DR={}
def drape(m=97,K=11):
    """underside of the band on the figure: points (row, across from front to back), outward normals, place s (-1 her left ear .. 1 her right ear), length"""
    if (m,K) in DR: return DR[m,K]
    B,T,N,s,L=bandline(m);W=np.cross(T,N);W*=np.sign(W[:,2:]);hw=.0092-.0014*np.abs(s)**3;o=np.linspace(-1,1,K);h=np.full((m,K),np.nan)
    for i in range(m):
        for j in range(K):
            r=cast(B[i]+W[i]*hw[i]*o[j]*.9+N[i]*.012,-N[i][None],.020)[0]
            if np.isfinite(r): h[i,j]=.012-r
    q=np.abs(s)<.35;h[q]=np.nan;h=np.where(np.abs(h)<.006,h,np.nan);h=np.where(np.isfinite(h),h,np.nanmedian(np.where(np.isfinite(h),h,np.nan),1,keepdims=True));h=np.nan_to_num(h);h=gaussian_filter(h,(2.5,1.5),mode='nearest');X=B[:,None]+W[:,None]*(hw[:,None]*o)[...,None]+N[:,None]*(h-.0012)[...,None]
    n=nrm(np.cross(np.gradient(X,axis=1),np.gradient(X,axis=0)));n*=np.sign((n*N[:,None]).sum(-1,keepdims=True));DR[m,K]=X,n,s,L;return DR[m,K]
def band(m=97,K=18):
    """soft flat ribbon, 2.8 mm thick, thinner at its ends, a faint lengthwise wave"""
    X,N,s,L=drape(m);th=.0028*(1-.5*ss(.90,1.,np.abs(s)));a=np.arange(K)*2*np.pi/K;c,q=np.cos(a),np.sin(a);o=np.abs(c)**.55*np.sign(c);y=np.abs(q)**.62*np.sign(q)*.5+.5;k=(o*.5+.5)*(X.shape[1]-1);i=np.minimum(k.astype(int),X.shape[1]-2);w=(k-i)[None,:,None]
    P=X[:,i]*(1-w)+X[:,i+1]*w;n=nrm(N[:,i]*(1-w)+N[:,i+1]*w);top=(q>.01);f=.00025*top*np.sin(s*60.+o[None].T*2.).T+.00035*top*gs(o[None]-.15-.2*np.sin(s*9.)[:,None],.3);V=(P+n*(th[:,None]*y+f)[...,None]).reshape(-1,3);I=np.arange(m*K).reshape(m,K);F=np.array(quads(np.c_[I,I[:,:1]],False));C=(X.mean(1)+N[:,X.shape[1]//2]*(th/2)[:,None]);c=len(V);V=np.vstack([V,C[0],C[-1]])
    F=np.vstack([F,[[c,I[0,(j+1)%K],I[0,j]] for j in range(K)],[[c+1,I[-1,j],I[-1,(j+1)%K]] for j in range(K)]]);nn=vnormals(V,F);ax=np.r_[np.repeat(C,K,0),C[:1],C[-1:]];F=F if ((V-ax)*nn).sum()>0 else F[:,::-1];return V,F,np.r_[np.repeat(s*L/2,K),-L/2,L/2],np.r_[np.tile(a,m),0,0]
def tie(m=9,na=28):
    """the strap of the knot goes down and round the band"""
    p0=np.array([KN[0],CROWN-.006,-.0500]);p1=KN+[0,.001,-.006];t=np.linspace(0,1,m);C=p0+(p1-p0)*t[:,None];a=np.arange(na)*2*np.pi/na;rx=.0100+.0022*(1-t)**2;rz=.0135+.004*t;pl=1-.05*np.cos(a*6+1.)*(.4+.6*t[:,None])
    V=C[:,None]+np.stack([np.cos(a)*rx[:,None]*pl,0*a+0*rx[:,None],np.sin(a)*rz[:,None]*pl],-1);I=np.arange(m*na).reshape(m,na);F=np.array(quads(np.c_[I,I[:,:1]],False));V=V.reshape(-1,3);c=len(V);V=np.vstack([V,C[0]]);F=np.vstack([F,[[c,I[0,(j+1)%na],I[0,j]] for j in range(na)]]);nn=vnormals(V,F);ax=np.r_[np.repeat(C,na,0),C[1:2]];F=F if ((V-ax)*nn).sum()>0 else F[:,::-1];return V,F,np.r_[np.tile(a,m),0],np.r_[np.repeat(t,na),0]
if __name__=='__main__':
    sys.path.insert(0,HERE+'/..');import bm
    # ---- fine surface: parts 0 her right loop, 1 her left loop, 2 knot, 3 tie, 4 band
    P=[];k=0;Vs=[];Fs=[];Qs=[]
    for i in(0,1): V,F,Q=loop(i);P.append(('loop',V,F));Vs.append(V);Fs.append(F+k);Qs.append(np.c_[Q[:,0],Q[:,1]*.5+.5,np.full(len(V),i),Q[:,2]]);k+=len(V)
    for i,f in((2,knot),(3,tie),(4,band)): V,F,a,b=f();P.append((f.__name__,V,F));Vs.append(V);Fs.append(F+k);Qs.append(np.c_[a,b,np.full(len(V),i),0*a]);k+=len(V)
    for nm,V,F in P: print('%-5s'%nm,len(V),'points',len(F),'triangles, mm',(np.ptp(V,axis=0)*1000).round(1),'x %.4f..%.4f y %.4f..%.4f z %.4f..%.4f'%tuple(np.c_[V.min(0),V.max(0)].ravel()),'open edges',openedges(F))
    V,F,Q=np.vstack(Vs),np.vstack(Fs),np.vstack(Qs);N=vnormals(V,F)
    np.savez(CACHE+'/bow_test.npz',**{f'v{i}':Vs[i] for i in range(5)},**{f'f{i}':P[i][2] for i in range(5)})
    # ---- occlusion by the bow itself and by the hair of the figure (its own bow taken away)
    b=bvh(V,F);c=FV[FF].mean(1);m=(c[:,1]>.80)&(np.abs(c[:,2])<.12);cb=[bvh(*cage(i)[:2]) for i in(0,1)];m[m]=[b.find_nearest(Vector(x),.0035)[0] is None and all(q.find_nearest(Vector(x),.009)[0] is None for q in cb) for x in c[m]];HF=FF[m]
    r=24 if 'quick' in sys.argv else 96;A=ao(V,N,bvh(np.vstack([V,FV]),np.vstack([F,HF+len(V)])),r,.12,.0010);A=smooth(F,A[:,None],2)[:,0];print('occlusion: outside %.2f, in the gap %.2f'%(A[Q[:,3]<.5].mean(),A[Q[:,3]>.5].mean()))
    print('rider_bow',bm.write(AS+'rider_bow.bm.gz',F,pos=V,uv=Q[:,:2],part=Q[:,2:3],ao=A[:,None]),os.path.getsize(AS+'rider_bow.bm.gz'),'bytes')
    # ---- cage
    c0=cage(0);c1=cage(1);n0=len(c0[0]);p=np.vstack([c0[0],c1[0]]);t=np.vstack([c0[1],c1[1]+n0]);st=np.vstack([c0[2],c1[2]+n0]);q=np.vstack([c0[3],c1[3]]);print('cage',n0,'+',len(c1[0]),'points,',len(t),'triangles, open edges',openedges(t))
    json.dump(dict(n0=n0,p=p.round(6).ravel().tolist(),t=t.ravel().tolist(),strut=st.ravel().tolist(),uv=q.round(4).ravel().tolist(),knot=KN.tolist(),band=drape()[0][::2,5].round(5).ravel().tolist()),open(CACHE+'/bow.json','w'))
    open(HERE+'/../../src/23_bow_data.js','w').write('// generated by tools/rider/parts_bow.py: cage of the two loops of the bow (points in head space, 0.01 mm; triangles); the first n0 points belong to her right loop. knot: its centre\nconst BOWCAGE='+json.dumps(dict(n0=n0,knot=KN.tolist(),p=np.round(p*1e5).astype(int).ravel().tolist(),t=t.ravel().tolist()),separators=(',',':'))+';\n')
