"""Mesh helpers for the rider's gear: tubes, straps, surface projection, vertex colour assembly, ambient occlusion"""
import numpy as np
from mathutils.bvhtree import BVHTree
from mathutils import Vector
nrm=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def hx(s): return np.array([int(s[i:i+2],16)/255 for i in (0,2,4)])
def vnormals(V,F):
    n=np.zeros_like(V);a=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    for k in range(3): np.add.at(n,F[:,k],a)
    return nrm(n)
class Asm:
    """collects parts: vertices, triangles, normals, colour (display rgb), material (rough, metal, weave, translucency), bone weights"""
    def __init__(s): s.v=[];s.f=[];s.n=[];s.c=[];s.m=[];s.w=[];s.k=0
    def add(s,V,F,col,mat=(.7,0,0,0),N=None,w=None):
        V=np.asarray(V,float);F=np.asarray(F,int);n=len(V);s.v.append(V);s.f.append(F+s.k);s.n.append(vnormals(V,F) if N is None else N);s.c.append(np.broadcast_to(col,(n,3)).copy());s.m.append(np.broadcast_to(mat,(n,4)).copy());s.w.append(None if w is None else np.broadcast_to(w,(n,18)).copy());s.k+=n
    def out(s): return np.concatenate(s.v),np.concatenate(s.f),np.concatenate(s.n),np.concatenate(s.c),np.concatenate(s.m)
def frames(P,up=None,closed=False):
    P=np.asarray(P,float);T=nrm(np.roll(P,-1,0)-np.roll(P,1,0)) if closed else nrm(np.gradient(P,axis=0));n=len(P);U=np.zeros_like(P)
    if up is not None: U=nrm(np.asarray(up,float)-T*(np.asarray(up,float)*T).sum(-1,keepdims=True));return T,U,np.cross(T,U)
    a=np.eye(3)[np.argmin(np.abs(T[0]))];U[0]=nrm(a-T[0]*(a@T[0]))
    for i in range(1,n): U[i]=nrm(U[i-1]-T[i]*(U[i-1]@T[i]))
    return T,U,np.cross(T,U)
def loft(P,U,B,prof,closed=False,caps=True):
    """sweeps a closed profile (k,2) (or (n,k,2)) along P with axes U,B"""
    prof=np.asarray(prof,float);n=len(P);prof=np.broadcast_to(prof,(n,)+prof.shape[-2:]);k=prof.shape[1];V=(P[:,None]+U[:,None]*prof[...,0:1]+B[:,None]*prof[...,1:2]).reshape(-1,3);F=[]
    for i in range(n if closed else n-1):
        j=(i+1)%n
        for a in range(k): b=(a+1)%k;F+=[[i*k+a,j*k+a,j*k+b],[i*k+a,j*k+b,i*k+b]]
    if caps and not closed:
        V=np.vstack([V,P[0],P[-1]]);c=n*k
        for a in range(k): b=(a+1)%k;F+=[[c,a,b],[c+1,(n-1)*k+b,(n-1)*k+a]]
    F=np.array(F)
    # make the winding point outwards
    f=F[:k*2];ctr=P[0];q=V[f].mean(1);nn=np.cross(V[f[:,1]]-V[f[:,0]],V[f[:,2]]-V[f[:,0]])
    if (nn*(q-ctr-np.outer((q-ctr)@nrm(P[1]-P[0]),nrm(P[1]-P[0])))).sum()<0: F=F[:,::-1]
    return V,F
def circ(r,k=8): a=np.arange(k)*2*np.pi/k;return np.stack([np.cos(a)*r,np.sin(a)*r],1)
def tube(P,r,k=8,closed=False,up=None):
    T,U,B=frames(P,up,closed);r=np.broadcast_to(r,(len(P),));return loft(np.asarray(P,float),U,B,circ(1,k)[None]*r[:,None,None],closed)
def strip(P,N,width,thick,closed=False,k=5):
    """strap: rounded rectangle, N = outward normal of the strap, bottom side lies on P"""
    T,U,B=frames(P,N,closed);w,t=width/2,thick;e=min(t*.5,.0025);pts=[(0,-w+e),(0,w-e),(e*.4,w),(t-e*.6,w),(t,w-e),(t*1.06,0),(t,-w+e),(t-e*.6,-w),(e*.4,-w)];return loft(np.asarray(P,float),U,B,np.array(pts),closed)
def resample(P,n,closed=False):
    P=np.asarray(P,float);Q=np.vstack([P,P[:1]]) if closed else P;d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))];t=np.linspace(0,d[-1],n,endpoint=not closed)
    from scipy.interpolate import CubicSpline
    if len(Q)>2: return CubicSpline(d,Q,bc_type='periodic' if closed else 'natural')(t)
    return np.stack([np.interp(t,d,Q[:,i]) for i in range(3)],1)
def bvh(V,F): return BVHTree.FromPolygons([tuple(v) for v in V],[tuple(int(i) for i in f) for f in F])
def drop(b,P,D,off=0.,far=1.,back=.3):
    """casts points along D onto a surface; returns points lifted by off and normals"""
    P=np.asarray(P,float);D=np.broadcast_to(np.asarray(D,float),P.shape);o=[];m=[]
    for p,d in zip(P,D):
        h=b.ray_cast(Vector(p-d*back),Vector(d),far+back)
        if h[0] is None: h=b.find_nearest(Vector(p))
        n=np.array(h[1]);n=-n if n@d>0 else n;o.append(np.array(h[0])+n*off);m.append(n)
    return np.array(o),np.array(m)
def near(b,P,off=0.):
    o=[];m=[]
    for p in P: h=b.find_nearest(Vector(p));n=np.array(h[1]);o.append(np.array(h[0])+n*off);m.append(n)
    return np.array(o),np.array(m)
def ao(V,N,b,rays=48,dist=.16,eps=.0012,seed=1):
    """cosine weighted sky visibility 0..1"""
    R=np.random.default_rng(seed);i=np.arange(rays)+.5;r=np.sqrt(i/rays);t=i*2.399963;L=np.stack([r*np.cos(t),r*np.sin(t),np.sqrt(1-r*r)],1);A=np.zeros(len(V))
    for j,(p,n) in enumerate(zip(V,N)):
        a=np.array([1.,0,0]) if abs(n[0])<.8 else np.array([0,1.,0]);u=np.cross(n,a);u/=np.linalg.norm(u);w=np.cross(n,u);c,s=np.cos(j*1.7),np.sin(j*1.7);D=L@np.stack([u*c+w*s,w*c-u*s,n]);q=Vector(p+n*eps);k=0.
        for d in D:
            h=b.ray_cast(q,Vector(d),dist)
            if h[0] is not None: k+=1-h[3]/dist*.6
        A[j]=1-k/rays
    return A
def noise3(P,seed=0):
    P=np.asarray(P,float);i=np.floor(P).astype(np.int64);f=P-i;f=f*f*(3-2*f)
    def h(a): n=(a[...,0]*1597334677)^(a[...,1]*3812015801)^(a[...,2]*2798796415)^(seed*1431655765);n=(n^(n>>15))*2246822519&0xffffffff;n=(n^(n>>13))*3266489917&0xffffffff;return ((n^(n>>16))&0xffffff)/0xffffff
    r=0
    for a in(0,1):
        for b in(0,1):
            for c in(0,1): o=np.array([a,b,c]);r=r+h(i+o)*np.prod(np.where(o==1,f,1-f),-1)
    return r*2-1
def fbm(P,o=4,seed=0): return sum(noise3(np.asarray(P)*2**k,seed+k)*.5**k for k in range(o))/1.9

def edges_(F): return np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]])
def curvature(V,F,N,it=2):
    """mean curvature per vertex in 1/m, positive on ridges; smoothed it times over the neighbours"""
    E=edges_(F);E=np.concatenate([E,E[:,::-1]]);d=V[E[:,0]]-V[E[:,1]];h=(d*N[E[:,0]]).sum(1)/np.maximum((d*d).sum(1),1e-12);c=np.maximum(np.bincount(E[:,0],minlength=len(V)),1);H=np.bincount(E[:,0],h,len(V))/c
    for _ in range(it): H=.5*H+.5*np.bincount(E[:,0],H[E[:,1]],len(V))/c
    return H
def refine(V,F,sel,snap=.5):
    """splits the chosen triangles into four, their neighbours so that no gaps open; new points lie on a rounded surface"""
    N=vnormals(V,F);m={};e=lambda a,b:(a,b) if a<b else (b,a)
    for t in F[sel]:
        for k in range(3): m.setdefault(e(t[k],t[(k+1)%3]),len(V)+len(m))
    a=np.array(list(m));A_,B_=V[a[:,0]],V[a[:,1]];d=B_-A_;na,nb=N[a[:,0]],N[a[:,1]];M=(A_+B_)/2+snap*((-(d*na).sum(1)[:,None]*na)+((d*nb).sum(1)[:,None]*nb))/8*1.;out=[]
    for t in F:
        q=[m.get(e(t[k],t[(k+1)%3])) for k in range(3)];n=sum(x is not None for x in q);a_,b_,c_=t
        if n==0: out.append([a_,b_,c_])
        elif n==3: out+=[[a_,q[0],q[2]],[q[0],b_,q[1]],[q[2],q[1],c_],[q[0],q[1],q[2]]]
        else:
            while not (q[0] is not None and (n==1 or q[1] is not None)): a_,b_,c_=b_,c_,a_;q=q[1:]+q[:1]
            out+=[[a_,q[0],c_],[q[0],b_,c_]] if n==1 else [[q[0],b_,q[1]],[a_,q[0],q[1]],[a_,q[1],c_]]
    return np.vstack([V,M]),np.array(out)

def drop_hidden(V,F,N,cand,arrays,rays=120,eps=.0009):
    """removes triangles that cannot be seen from anywhere: no ray leaves them, on neither side. cand: vertices worth testing"""
    b=bvh(V,F);i=np.arange(rays)+.5;y=1-2*i/rays;r=np.sqrt(1-y*y);t=i*2.399963;D=[Vector(d) for d in np.stack([r*np.cos(t),y,r*np.sin(t)],1)];h=np.zeros(len(V),bool);sk=lambda q:any(b.ray_cast(q,d,2.)[0] is None for d in D)
    for j in np.where(cand)[0]: h[j]=not(sk(Vector(V[j]+N[j]*eps)) or sk(Vector(V[j]-N[j]*eps)))
    k=~h[F].all(1);F=F[k];u=np.unique(F);m=np.full(len(V),-1);m[u]=np.arange(len(u));return m[F],[a[u] for a in arrays]

def threads(P,N,pitch=.0050,l=.0032,r=.00058,closed=False):
    """row of short thread pieces along a line, blunt ends: points, triangles, normals"""
    P=np.asarray(P,float);N=np.asarray(N,float)
    if closed: P=np.vstack([P,P[:1]]);N=np.vstack([N,N[:1]])
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];m=max(int(d[-1]/pitch),2);t=(np.arange(m)+.5)*d[-1]/m;at=lambda x,Q=P:np.stack([np.interp(x,d,Q[:,i]) for i in range(3)],1);a,b=at(t-l/2),at(t+l/2);n=nrm(at(t,N));T=nrm(b-a);U=np.cross(n,T);e=(b-a)*.17
    V=np.stack([a+U*r*.8-n*r*.5,a-U*r*.8-n*r*.5,b-U*r*.8-n*r*.5,b+U*r*.8-n*r*.5,a+e+n*r*1.15,b-e+n*r*1.15],1).reshape(-1,3);k=np.arange(m)[:,None]*6;F=np.concatenate([k+x for x in ([0,4,5],[0,5,3],[1,2,5],[1,5,4],[0,1,4],[3,5,2])]);return V,F,nrm(np.repeat(n,6,0)+np.stack([U-T*.4,-U-T*.4,-U+T*.4,U+T*.4,-T*.25,T*.25],1).reshape(-1,3))
