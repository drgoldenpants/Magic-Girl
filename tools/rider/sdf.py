"""Vectorised signed distance helpers and polygonisation"""
import numpy as np
from skimage.measure import marching_cubes
def L(v): return np.sqrt((v*v).sum(-1))
def ell(p,c,r): q=(p-c);r=np.asarray(r,float);k0=L(q/r);k1=L(q/(r*r))+1e-9;return k0*(k0-1)/k1
def cap(p,a,b,ra,rb=None):
    a=np.asarray(a,float);b=np.asarray(b,float);rb=ra if rb is None else rb;d=b-a;h=np.clip(((p-a)@d)/(d@d),0,1);return L(p-a-h[...,None]*d)-(ra+(rb-ra)*h)
def rbox(p,c,b,r,R=None):
    q=p-np.asarray(c,float)
    if R is not None:q=q@R
    q=np.abs(q)-np.asarray(b,float)+r;return L(np.maximum(q,0))+np.minimum(q.max(-1),0)-r
def smin(a,b,k): h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k): return -smin(-a,-b,k)
def mesh(f,lo,hi,h):
    lo=np.asarray(lo,float);hi=np.asarray(hi,float);n=np.ceil((hi-lo)/h).astype(int)+1;g=[lo[i]+np.arange(n[i])*h for i in range(3)];V=np.empty(n,np.float32)
    for i in range(n[0]):
        P=np.stack(np.meshgrid(g[0][i:i+1],g[1],g[2],indexing='ij'),-1);V[i]=f(P)[0]
    v,t,_,_=marching_cubes(V,0,spacing=(h,h,h));return v+lo,t[:,::-1]
def grad(f,p,e=1e-3): return np.stack([f(p+np.eye(3)[i]*e)-f(p-np.eye(3)[i]*e) for i in range(3)],-1)/(2*e)
