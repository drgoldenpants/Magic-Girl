"""Offline cloud bakery for the sky shots (A, G, H, N): voxel cumulus with traced multiple scattering.
Needs gcc; builds tools/bake_clouds.c into a shared library next to the work directory (env OUT, default /tmp/cloudbake)."""
import ctypes as ct, numpy as np, os, subprocess, sys, time
HERE=os.path.dirname(os.path.abspath(__file__));WORK=os.environ.get('OUT','/tmp/cloudbake').rstrip('/')+'/clouds';os.makedirs(WORK,exist_ok=True)
SO=WORK+'/libcloud.so';SRC=HERE+'/bake_clouds.c'
if not os.path.exists(SO) or os.path.getmtime(SO)<os.path.getmtime(SRC):subprocess.check_call(['gcc','-O3','-march=native','-ffast-math','-fopenmp','-shared','-fPIC','-o',SO,SRC,'-lm'])
L=ct.CDLL(SO);L.set_threads(int(os.environ.get('THREADS','2')))
f32=lambda a:np.ascontiguousarray(a,np.float32);P=lambda a:a.ctypes.data_as(ct.c_void_p);dv=lambda *a:np.array(a,np.float64);cf=ct.c_float
def unit(v):v=np.asarray(v,float);return v/np.linalg.norm(v)
def azel(az,el):a,e=np.radians(az),np.radians(el);return np.array([np.sin(a)*np.cos(e),np.sin(e),-np.cos(a)*np.cos(e)])
class Grid:
    def __init__(s,lo,hi,h):s.h=float(h);s.lo=np.asarray(lo,float);s.n=np.maximum(4,np.ceil((np.asarray(hi,float)-s.lo)/h).astype(int));s.n+=(-s.n)%4;s.g=dv(*s.n,s.h,*s.lo);s.shape=(s.n[2],s.n[1],s.n[0])
    def new(s,v=0):return np.full(s.shape,v,np.float32)
    def coarse(s,k):c=Grid.__new__(Grid);c.h=s.h*k;c.lo=s.lo;c.n=s.n//k;c.g=dv(*c.n,c.h,*c.lo);c.shape=(c.n[2],c.n[1],c.n[0]);return c
def raster(G,sph,k=.12,margin=.4,d=None):
    sph=f32(sph);fresh=d is None
    if fresh:d=G.new()
    L.raster(P(d),P(G.g),P(sph),len(sph),cf(k),cf(margin if fresh else -margin));return d
def sample(G,v,p,out=1e3):p=f32(p);o=np.zeros(len(p),np.float32);L.sample(P(v),P(G.g),P(p),len(p),P(o),cf(out));return o
def grow(G,sph,levels,seed=1,keep=None,k=.1):
    """adds generations of smaller spheres to the visible surface of the union; levels: (children per parent, r min, r max, embed, up bias, min y dir)"""
    R=np.random.default_rng(seed);sph=np.asarray(sph,np.float32);allS=[sph];cur=sph;d=raster(G,sph,k)
    for n,r0,r1,emb,up,ymin in levels:
        q=np.repeat(cur,n,0);v=R.normal(size=(len(q),3));v[:,1]+=up;v/=np.linalg.norm(v,axis=1)[:,None];rc=q[:,3]*(r0+(r1-r0)*R.random(len(q))**1.6);p=q[:,:3]+v*q[:,3:4];s=sample(G,d,p)
        ok=(s>-.35*rc)&(v[:,1]>ymin)&(rc>G.h*.6)
        c=np.concatenate([p-v*rc[:,None]*emb,rc[:,None]],1)[ok].astype(np.float32)
        if keep is not None and len(c):c=c[keep(c)]
        if not len(c):break
        allS.append(c);cur=c;raster(G,c,k,.4,d)
    return np.concatenate(allS),d
DEN=dict(scale=.3,amp=.05,oct=4,gain=.5,warp=.5,e0=.01,e1=.06,wisp=.2,wscale=.6,seed=1,basey=-1e3,basef=0,fine=.01,inner=0,erode=.6)
def density(G,sd,**kw):q={**DEN,**kw};o=G.new();L.density(P(sd),P(o),P(G.g),P(dv(*[q[k] for k in('scale','amp','oct','gain','warp','e0','e1','wisp','wscale','seed','basey','basef','fine','inner','erode')])));return o
def light(G,den,sun,sig,k=3,np_sun=6e6,np_sky=4e6,view=None,hg=.8,seed=1,hgdep=.6):
    T=G.new();L.sun_sweep(P(den),P(T),P(G.g),P(dv(*sun)),cf(sig));C=G.coarse(k);cd=C.new();L.down(P(den),P(G.g),k,P(cd));J=C.new();K=C.new()
    L.photons(P(cd),P(J),P(C.g),0,P(dv(*sun)),P(dv(*view)) if view is not None else None,cf(sig),cf(hg),int(np_sun),seed,cf(hgdep));L.photons(P(cd),P(K),P(C.g),1,P(dv(*sun)),None,cf(sig),cf(hg),int(np_sky),seed+7,cf(0));return T,J,K,C
def view(win,size,items,sun,ss=2,step=.7,hg=(.8,-.15,.8)):
    """items: (G,den,T,J,K,C,place,sig) front to back -> h,w,5 (direct, ms, sky, alpha, depth), premultiplied"""
    w,h=size;im=np.zeros((h,w,5),np.float32)
    for i,(G,den,T,J,K,C,place,sig) in enumerate(items):L.view(P(im),w,h,P(dv(*win)),P(den),P(T),P(G.g),P(J),P(K),P(C.g),P(dv(*(tuple(place)+(1,1))[:7])),P(dv(*sun)),cf(sig),cf(hg[0]),cf(hg[1]),cf(hg[2]),cf(step),ss,1 if i else 0)
    return im
