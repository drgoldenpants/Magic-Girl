"""Small noise kit for the rock and water bakes: gradient noise in 2 and 3 dimensions, ridges, cells and tilted facets (numpy)."""
import numpy as np
_r=np.random.RandomState(5);_P=_r.permutation(4096).astype(np.int32);_P=np.concatenate([_P,_P]);_A=_r.rand(4096)*2*np.pi;_G2=np.stack([np.cos(_A),np.sin(_A)],-1).astype(np.float32)
_g=_r.randn(4096,3);_G3=(_g/np.linalg.norm(_g,axis=1)[:,None]).astype(np.float32);_U=_r.rand(4096,8).astype(np.float32)
_f=lambda t:t*t*t*(t*(t*6-15)+10)
def _h2(i,j,s):return _P[(_P[(i+s*37)&4095]+j)&4095]
def _h3(i,j,k,s):return _P[(_P[(_P[(i+s*37)&4095]+j)&4095]+k)&4095]
def n2(x,y,s=0):
    x=np.asarray(x,np.float32);y=np.asarray(y,np.float32);fx=np.floor(x);fy=np.floor(y);i=fx.astype(np.int32);j=fy.astype(np.int32);a=x-fx;b=y-fy;u=_f(a);v=_f(b)
    def g(I,J,p,q):t=_G2[_h2(I,J,s)];return t[...,0]*p+t[...,1]*q
    return 1.5*((g(i,j,a,b)*(1-u)+g(i+1,j,a-1,b)*u)*(1-v)+(g(i,j+1,a,b-1)*(1-u)+g(i+1,j+1,a-1,b-1)*u)*v)
def n3(x,y,z,s=0):
    x,y,z=[np.asarray(t,np.float32) for t in(x,y,z)];fl=[np.floor(t) for t in(x,y,z)];i,j,k=[t.astype(np.int32) for t in fl];a,b,c=x-fl[0],y-fl[1],z-fl[2];u,v,w=_f(a),_f(b),_f(c);r=0
    for q in range(8):
        d,e,f=q&1,q>>1&1,q>>2;t=_G3[_h3(i+d,j+e,k+f,s)];r=r+(u if d else 1-u)*(v if e else 1-v)*(w if f else 1-w)*(t[...,0]*(a-d)+t[...,1]*(b-e)+t[...,2]*(c-f))
    return 1.6*r
def fbm(p,n,s=0,gain=.5,lac=2.03):
    r=0;a=1.;t=0
    for k in range(n):r=r+a*(n2 if len(p)==2 else n3)(*p,s+k*7);t+=a;a*=gain;p=[q*lac+3.7*(k+1) for q in p]
    return r/t
def ridge(p,n,s=0,gain=.5,lac=2.03): # 0..1, sharp crests at 1
    r=0;a=1.;t=0;w=1.
    for k in range(n):q=1-np.abs((n2 if len(p)==2 else n3)(*p,s+k*7))*1.35;q=np.clip(q,0,1)**2;r=r+a*q*w;t+=a;w=np.clip(q*1.6,0,1)*.7+.3;a*=gain;p=[v*lac+3.7*(k+1) for v in p]
    return r/t
def cells(p,s=0,jit=.85):
    """nearest cell: distance to it, distance to the border with the next one, a tilted plane per cell (-1..1), a random number per cell"""
    d3=len(p)==3;p=[np.asarray(t,np.float32) for t in p];I=[np.floor(t).astype(np.int32) for t in p];p=[t-np.floor(t) for t in p];F1=np.full(p[0].shape,9.,np.float32);F2=F1.copy();pl=np.zeros_like(F1);rn=np.zeros_like(F1)
    for q in range(27 if d3 else 9):
        o=(q%3-1,q//3%3-1,q//9-1)[:len(p)];h=(_h3 if d3 else _h2)(*[a+b for a,b in zip(I,o)],s);U=_U[h];e=[t-b-.5-jit*(U[...,c]-.5) for c,(t,b) in enumerate(zip(p,o))];D=np.sqrt(sum(v*v for v in e));n=D<F1
        F2=np.where(n,F1,np.minimum(F2,D));P=sum(v*(2*U[...,3+c]-1) for c,v in enumerate(e));pl=np.where(n,P,pl);rn=np.where(n,U[...,6],rn);F1=np.where(n,D,F1)
    return F1,F2-F1,pl,rn
def ss(a,b,x):
    t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
