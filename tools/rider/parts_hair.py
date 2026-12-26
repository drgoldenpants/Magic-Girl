"""Her hair as sculpted, pointed locks (volume, directions and tips measured on the reference figure).
A lock is a closed tapered body around a middle line: 15 points with a half width and a half thickness vector each.
Reads hair_locks.json (hair_figure/run.sh: the locks of the figure, re-modelled) and adds a thin layer at the nape; writes
src/23_hair_data.js (rest shape for the page), cache/hair.json + guides.bin + skull.bin (simulation), cache/hair.npz.   Run parts_face.py first."""
from common import *
from kit3d import *
from scipy.spatial import cKDTree
from scipy.interpolate import CubicSpline,RegularGridInterpolator
from scipy.ndimage import gaussian_filter
import base64,os,json;HERE=os.path.dirname(os.path.abspath(__file__))
SRC=os.path.join(HERE,'../../src/');HD=np.load(CACHE+'/head.npz');hv,tri=HD['v'].astype(float),HD['f'];C=np.array([0,.772,-.036]);use=np.unique(tri)
# ---- distance field of the finished head, ears pressed flat (combing and collisions); kept in the cache as long as the head stays the same
lo,hi,h=np.array([-.17,.54,-.22]),np.array([.17,.96,.16]),.005;N=np.ceil((hi-lo)/h).astype(int)+1;ax_=[lo[i]+np.arange(N[i])*h for i in range(3)];key=np.array([hv[use].sum(0),np.abs(hv[use]).sum(0)]);gf=CACHE+'/skullgrid.npz'
if os.path.exists(gf) and np.allclose(np.load(gf)['key'],key,atol=1e-6): grid=np.load(gf)['grid']
else:
    fl=hv.copy();ax=np.abs(fl[:,0]);er=(fl[:,1]>.67)&(fl[:,1]<.765)&(fl[:,2]>-.07)&(fl[:,2]<.02);fl[:,0]=np.where(er,np.sign(fl[:,0])*np.minimum(ax,.0835),fl[:,0]);bv=bvh(fl,tri);nv=vnormals(fl,tri)
    gp_=np.stack(np.meshgrid(*ax_,indexing='ij'),-1).reshape(-1,3);T_=cKDTree(fl[use]);d0,i0=T_.query(gp_);sd=np.empty(len(gp_))
    for i,(p,d) in enumerate(zip(gp_,d0)):
        if d>.05: sd[i]=d*np.sign((p-fl[use[i0[i]]])@nv[use[i0[i]]]);continue
        q=bv.find_nearest(Vector(p));e=p-np.array(q[0]);sd[i]=np.linalg.norm(e)*(1 if e@np.array(q[1])>=0 else -1)
    sd=np.where((gp_[:,1]<.60)&(np.hypot(gp_[:,0],gp_[:,2]+.013)>.055),np.abs(sd),sd);grid=gaussian_filter(sd.reshape(N),.8,mode='nearest').astype(np.float32);np.savez(gf,grid=grid,key=key)
I_=RegularGridInterpolator(ax_,grid,bounds_error=False,fill_value=None);skull=lambda p:I_(np.asarray(p,float).reshape(-1,3)).reshape(np.shape(p)[:-1])
grad=lambda f,p,e=.004:np.stack([f(p+np.eye(3)[k]*e)-f(p-np.eye(3)[k]*e) for k in range(3)],-1)/(2*e)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
O=np.array([0,.757,-.035]);cyl=lambda a,r,y:np.array([np.sin(np.radians(a))*r,y,O[2]-np.cos(np.radians(a))*r])
NP=15;LK=[]
def clear(P,m):
    """keeps a path off the skull"""
    for _ in range(4):
        for _ in range(3): d=m-skull(P);P=P+nrm(grad(skull,P))*np.maximum(d,0)[:,None]*.9
        P[1:-1]=P[1:-1]*.6+.2*(P[2:]+P[:-2])
    return P
SOFT={0:(.22,2.4),1:(.22,2.4),2:(.26,2.5),3:(.20,2.4),4:(.10,2.2)}
def lock(kind,P,w,h,col=0.,crease=.8):
    """kind 0 front, 1 side, 2 back, 3 inner layer, 4 flick; middle line from the root to the tip (m), half width and half thickness at its points (mm)"""
    n0=len(P);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];s=np.linspace(0,d[-1],60);w,h=np.interp(s,d,w)*.001,np.interp(s,d,h)*.001;P=clear(CubicSpline(d,np.asarray(P,float))(s),np.minimum(.0015+h*.6,np.interp(np.linspace(0,1,60),[0,.1,1],[.001,.005,.005])))
    T=nrm(np.gradient(P,axis=0));B=nrm(P-O);B=nrm(B-T*(B*T).sum(1,keepdims=True))
    for _ in range(6): B[1:-1]=nrm(B[1:-1]*.5+.25*(B[2:]+B[:-2]));B=nrm(B-T*(B*T).sum(1,keepdims=True))
    U=np.cross(B,T);i=np.linspace(0,59,NP);g=lambda A:np.stack([np.interp(i,np.arange(60),A[:,k]) for k in range(3)],1);LK.append(dict(kind=kind,P=resample(P,NP),W=g(U*w[:,None]),H=g(B*h[:,None]),soft=SOFT[kind],col=col,crease=crease,L=float(np.linalg.norm(np.diff(P,axis=0),axis=1).sum())))
# ---- the locks of the figure: middle line, width and thickness of every claw (hair_figure/run.sh)
J=json.load(open(HERE+'/hair_locks.json'))
for l in J['locks']: lock(l['kind'],l['P'],l['w'],l['h'])
# ---- nape and the layer against the head: from the scalp straight down
def S(a,y,off):
    a=np.radians(np.asarray(a,float));y=np.asarray(y,float);d=np.stack([np.sin(a),0*a,-np.cos(a)],-1);o=np.stack([0*a,y,0*a+C[2]],-1);l=np.zeros(len(a));u=np.full(len(a),.16)
    for _ in range(22): m=(l+u)/2;k=skull(o+d*m[:,None])<off;l=np.where(k,m,l);u=np.where(k,u,m)
    return o+d*l[:,None]
for a0,y0,ae,re,ye,w in J['under']:
    p=S([a0,a0+(ae-a0)*.3,a0+(ae-a0)*.6],[y0,y0-(y0-ye)*.22,y0-(y0-ye)*.52],np.array([.001,.0085,.0105]));lock(3,np.vstack([p,[cyl(ae,re+.003,ye+.026)],[cyl(ae,re,ye)]]),w*np.array([.7,1,1,.7,.05]),5.5*np.array([.4,1,1,.6,.05]))
n=len(LK);GP=np.stack([l['P'] for l in LK]);W=np.stack([l['W'] for l in LK]);H=np.stack([l['H'] for l in LK]);sk=np.linspace(0,1,NP);CM=np.array([l['soft'][0]*np.exp(l['soft'][1]*sk) for l in LK]);CM[:,:2]=1e-6
print('locks',n,'by kind',np.bincount([l['kind'] for l in LK]),'length %.3f %.3f %.3f'%(min(l['L'] for l in LK),np.median([l['L'] for l in LK]),max(l['L'] for l in LK)),'points inside the head',(skull(GP[:,2:].reshape(-1,3))<-.001).sum())
rn=np.random.default_rng(3).random(n);X=np.concatenate([GP,W,H],2);mn,mx=X.min((0,1)),X.max((0,1));q=np.round((X-mn)/(mx-mn)*65535).astype('<u2')
json_=dict(n=n,np=NP,lo=mn.round(6).tolist(),sc=((mx-mn)/65535).tolist(),kind=[l['kind'] for l in LK],rnd=rn.round(3).tolist(),col=[l['col'] for l in LK],crease=[l['crease'] for l in LK],len=[round(l['L'],4) for l in LK],d=base64.b64encode(q.tobytes()).decode())
open(SRC+'23_hair_data.js','w').write('// generated by tools/rider/parts_hair.py: locks of her hair at rest (middle line, half width, half thickness; 15 points each)\nconst HAIRDATA='+json.dumps(json_,separators=(',',':'))+';\n')
np.savez(CACHE+'/hair.npz',GP=GP,W=W,H=H,kind=np.array([l['kind'] for l in LK]));grid.astype(np.float32).tofile(CACHE+'/skull.bin');GP.astype(np.float32).tofile(CACHE+'/guides.bin')
json.dump(dict(ng=n,np=NP,grp=[{0:0,1:5,2:6,3:6,4:7}[l['kind']] for l in LK],comp=CM.round(5).tolist(),grid=dict(lo=lo.tolist(),h=h,N=N.tolist())),open(CACHE+'/hair.json','w'))
