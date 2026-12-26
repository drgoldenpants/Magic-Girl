import sys;sys.path.insert(0,__import__('os').environ['FIG']+'/stl_kit/lib')
import numpy as np,cv2
from embreex import rtcore_scene as rt;from embreex.mesh_construction import TriangleMesh
S=__import__('os').environ['FIG']+'/';_c={}
def scene(V,F): s=rt.EmbreeScene();TriangleMesh(s,V[F].astype(np.float32));return s
def axes(yaw,el):
    """head space: yaw 0 from the front (-z), 90 from her left (-x) as in ray.py"""
    y,e=np.radians(yaw),np.radians(el);d=np.array([np.sin(y)*np.cos(e),-np.sin(e),np.cos(y)*np.cos(e)]);r=np.array([-np.cos(y),0,np.sin(y)]);return d,r,np.cross(r,d)*1.
def proj(p,c,yaw,el,w,n):
    d,r,u=axes(yaw,el);u=u*np.sign(u[1]);q=np.asarray(p,float)-c;return np.stack([(q@r/w+.5)*n,(-(q@u)/w+.5)*n],-1),q@d
def base(V,F,c,yaw,el,w,n,key='s'):
    if key not in _c:
        T=V[F];N=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12;vn=np.zeros_like(V)
        for k in range(3): np.add.at(vn,F[:,k],N)
        _c[key]=(scene(V,F),vn/(np.linalg.norm(vn,axis=1,keepdims=True)+1e-9))
    sc,vn=_c[key];d,r,u=axes(yaw,el);u=u*np.sign(u[1]);g=(np.arange(n)+.5)/n-.5;X,Y=np.meshgrid(g*w,-g*w);o=(np.asarray(c)+X[...,None]*r+Y[...,None]*u-d*600).reshape(-1,3).astype(np.float32)
    q=sc.run(o,np.broadcast_to(d.astype(np.float32),o.shape).copy(),output=True);h=q['geomID']>=0;p=o+d*q['tfar'][:,None];f=F[np.maximum(q['primID'],0)];b=np.stack([1-q['u']-q['v'],q['u'],q['v']],1);N=(vn[f]*b[...,None]).sum(1);N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-9
    L=u*.6-r*.5-d*.6;L/=np.linalg.norm(L);s=np.clip(.25+.8*np.clip(N@L,0,1)-.0*(N@d),0,1)*np.clip(.35+.75*np.clip(-(N@d),0,1),0,1);im=np.full((n*n,3),235.);im[h]=(s[h,None]**(1/2.2))*np.array([205.,215,230]);return im.clip(0,255).astype(np.uint8).reshape(n,n,3).copy(),p.reshape(n,n,3),h.reshape(n,n)
