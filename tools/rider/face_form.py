"""Form of the face: a designed basic shape and, on top of it, the surface of the figure the user supplied (figure_face.npz: how far the figure's skin lies outside the basic shape, by angle and height; points of throat and under side of the jaw). mm, x to her right, y up, she looks along -z."""
import os,numpy as np
from scipy.interpolate import RegularGridInterpolator as _RGI
from scipy.spatial import cKDTree as _KD
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
# ---- the designed face (mm): outline seen from the front, depth of the middle line without the nose, depth of the widest place, squareness of the horizontal sections
TY=[640,646,650,655,662,670,680,690,700,710,720,732,745,757,768,780,792,802]
TW=[2.6,7.4,12.4,21.4,34.0,45.4,55.4,62.0,66.6,70.2,73.2,75.1,76,75.8,75.4,74.8,73.5,71.5]
TM=[-110.0,-118.4,-123.6,-127.2,-130.2,-132.3,-133.7,-134.4,-134.7,-133.9,-132.8,-132.3,-133.2,-136,-138.6,-140.4,-139.6,-136.2]
TS=[-122,-120,-113,-103,-92,-83,-75,-69,-64.5,-61,-57.5,-54,-51.5,-50,-49,-48,-47,-46]
TP=[2.1,2.1,2.15,2.2,2.3,2.4,2.5,2.6,2.7,2.8,2.9,2.98,2.95,2.85,2.7,2.55,2.45,2.4]
from scipy.interpolate import PchipInterpolator as _P
_t={k:_P(TY,v) for k,v in dict(w=TW,m=TM,s=TS,p=TP).items()};tab=lambda k,y:_t[k](np.clip(y,TY[0],TY[-1]))
NY=[690,692.5,694.8,696.6,698.2,700,702,704.2,707.5,711.5,716,721,727,735,742,750,758];NH=[0,.5,1.7,3.7,6.2,8.9,10.7,11.1,10.0,8.1,6.4,5.0,3.8,2.7,1.6,.6,0];NW=[8.6,8.5,8.3,8.1,7.9,7.7,7.4,7.1,6.7,6.3,6.1,6.1,6.4,7.2,8.4,9.6,10]
_n=_P(NY,NH);_w=_P(NY,NW);g_=lambda a,s:np.exp(-(a/s)**2)
def bumps(x,y):
    """what stands out from the basic form (mm): small nose, soft cheeks, mound of the mouth, chin"""
    x=np.abs(x);yn=np.clip(y,NY[0],NY[-1]);h=np.where((y>NY[0])&(y<NY[-1]),_n(yn),0);sw=_w(yn)
    return h*(.62*g_(x,sw*.72)+.38*g_(x,sw*1.45))+1.9*g_(x-8.3,3.1)*g_(y-699.6,3.7)+2.8*g_(x-44,16)*g_(y-710,13)+1.2*g_(x,14)*g_(y-675,8.5)+1.5*g_(x,13)*g_(y-655.6,6.5)-1.0*g_(x,14)*g_(y-664.6,3.6)-3.4*g_(x-32.5,14)*g_(y-734,10.5)+1.0*g_(x-33,17)*g_(y-757,7)
def zface0(x,y):
    """depth (mm) of the face at a place of the front view"""
    x=np.asarray(x,float);y=np.asarray(y,float);w,m,s_,p=(tab(k,y) for k in 'wmsp');u=np.clip(np.abs(x)/w,0,.999);return s_+(m-s_)*(1-u**p)**(1/p)-bumps(x,y)
def onface0(Y):
    """moves points (metres) horizontally onto the designed face"""
    x,y,z=np.asarray(Y).T*1000;w,m,s_,p=(tab(k,y) for k in 'wmsp');f=np.maximum(s_-z,0)/np.maximum(s_-m,1);k=np.maximum((np.abs(x)/w)**p+f**p,1e-9)**(-1/p);k=np.where(z<s_,k,w/np.maximum(np.abs(x),1e-6));X=x*k;Z=np.where(z<s_,s_+(z-s_)*k,z);q=np.clip((s_-Z)/np.maximum(s_-m,1),0,1);return np.stack([X,y,Z-bumps(X,y)*ss(.10,.55,q)],1)/1000

def radius0(th,ys,zc):
    """distance of the basic shape (with its bumps) from the axis x=0, z=zc: rows ys (mm), columns th (degrees)"""
    o=[]
    for y in ys:
        w=float(tab('w',y));x=w*np.sin(np.linspace(0,1,400)*np.pi/2)*.9999;z=zface0(x,y);a=np.degrees(np.arctan2(x,-(z-zc)));r=np.hypot(x,z-zc);k=np.maximum.accumulate(a)<=a+1e-9;zs=np.linspace(z[k][-1],40,60)[1:];o.append(np.interp(th,np.r_[a[k],np.degrees(np.arctan2(w,-(zs-zc)))],np.r_[r[k],np.hypot(w,zs-zc)]))
    return np.array(o)
FIG=None;_p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'figure_face.npz')
if os.path.exists(_p):
    _f=np.load(_p);ZC=float(_f['zc']);_d=_RGI((_f['y'],_f['th']),_f['d'].astype(float),bounds_error=False,fill_value=None);FIG=_f['p'].astype(float);FIGN=_f['n'].astype(float);_kd=_KD(FIG)
    def delta(a,y):
        a=np.abs(np.asarray(a,float));y=np.asarray(y,float);return _d(np.stack(np.broadcast_arrays(np.clip(y,_f['y'][0],_f['y'][-1]),np.clip(a,0,85)),-1))*(1-ss(72,85,a))*ss(642,650,y)*(1-ss(782,800,y))
    # front view: depth of the finished face on a grid
    _th=np.linspace(0,85,341);_ys=np.arange(640,803,.5);_R=radius0(_th,_ys,ZC)+delta(*np.meshgrid(_th,_ys));_xs=np.linspace(0,80,321);_Z=[]
    for _r in _R:
        _x=_r*np.sin(np.radians(_th));_z=ZC-_r*np.cos(np.radians(_th));_k=np.maximum.accumulate(_x)<=_x+1e-9;_Z.append(np.interp(_xs,_x[_k],_z[_k]))
    _zi=_RGI((_ys,_xs),np.array(_Z),bounds_error=False,fill_value=None)
    def zface(x,y):
        """depth (mm) of the face at a place of the front view"""
        x,y=np.broadcast_arrays(np.abs(np.asarray(x,float)),np.asarray(y,float));r=_zi(np.stack([np.clip(y,640,802),np.clip(x,0,80)],-1));return r if x.ndim else float(np.ravel(r)[0])
    def onface(Y):
        """moves points (metres) horizontally onto the face"""
        P=onface0(Y)*1000;a=np.degrees(np.arctan2(np.abs(P[:,0]),-(P[:,2]-ZC)));r=np.hypot(P[:,0],P[:,2]-ZC);k=1+delta(a,P[:,1])/np.maximum(r,1);return np.stack([P[:,0]*k,P[:,1],ZC+(P[:,2]-ZC)*k],1)/1000
    def throat(P,N=None):
        """nearest place (metres) of the figure's throat and jaw for points P with normals N, and its distance"""
        q=np.asarray(P)*1000;d,i=_kd.query(q,24);w=np.exp(-(d/np.maximum(d[:,:1],2.5))**2)
        if N is not None: w=w*np.clip((FIGN[i]*N[:,None]).sum(2)+.1,.0,1)+1e-9
        w/=w.sum(1,keepdims=True);c=(FIG[i]*w[...,None]).sum(1);n=(FIGN[i]*w[...,None]).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;t=q+n*((c-q)*n).sum(1,keepdims=True);t=np.where((np.linalg.norm(t-c,axis=1)<9)[:,None],t,c);return t/1000,np.linalg.norm(t-q,axis=1)
else: zface,onface=zface0,onface0
