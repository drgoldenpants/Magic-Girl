import sys,json;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
import numpy as np;from scipy.interpolate import RegularGridInterpolator,CubicSpline;from scipy.ndimage import gaussian_filter1d
S=__import__('os').environ['FIG']+'/';O=np.array([0,757,-35.]);nrm=lambda a:a/(np.linalg.norm(a,axis=-1,keepdims=True)+1e-9)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
Z=np.load(S+'hair/figout/surf.npz');RI=RegularGridInterpolator((Z['th'],Z['ph']),Z['R']);E=lambda p:(lambda d:RI(np.stack([np.arccos(np.clip(d[...,1],-1,1)),np.arctan2(d[...,0],-d[...,2])],-1)))(nrm(np.asarray(p,float).reshape(-1,3)-O))
_T,_P=np.meshgrid(Z['th'],Z['ph'],indexing='ij');_x,_y,_z=[O[k]+Z['Q']*v for k,v in enumerate((np.sin(_T)*np.sin(_P),np.cos(_T),-np.sin(_T)*np.cos(_P)))];from scipy.ndimage import gaussian_filter as _g
_m=_g(((_x<-22)&(_y>835)&(_z<-50)&(_z>-112)).astype(float),2);Z=dict(Z,Q=Z['Q']*(1-_m)+Z['Q'][:,::-1]*_m)   # the flick is no part of the smooth surface: there the other side counts
RO_=RegularGridInterpolator((Z['th'],Z['ph']),Z['Q']);Eo=lambda p:(lambda d:RO_(np.stack([np.arccos(np.clip(d[...,1],-1,1)),np.arctan2(d[...,0],-d[...,2])],-1)))(nrm(np.asarray(p,float).reshape(-1,3)-O))
az=lambda c:np.degrees(np.arctan2(c[0],-(c[2]+35)))
L=json.load(open(S+'hair/figout/claws.json'));add=json.load(open(S+'hair/figout/add.json'));bad=[([-126,712,25],4),([-129,724,20],4),([-117,723,-23],4),([-70,852,-62],5),([2,704,-151],5),([92,848,-13],5),([77,727,-15],4),([132,739,5],4),([90,741,44],4),([-81,730,-99],2.5),([83,734,-99],3)]
L=[q for q in L if not any(np.linalg.norm(np.array(q['C'][0])-b)<r for b,r in bad)]+add
def band(a):
    a=np.radians(a);p=np.stack([np.sin(a)*110,757+np.cos(a)*np.where(np.cos(a)>0,130,110),np.full(np.shape(a),-51.)],-1);d=nrm(p-O);return O+d*(E(p)-5)[...,None] if p.ndim>1 else O+d*(E(p)[0]-5)
K=[]
for q in L:
    C,w,h=[np.array(q[k],float) for k in 'Cwh'];n=len(C)
    # cut the hook where the ring spreads into the closed hair
    if n>7: n-=2
    if n>17: n=17
    T=nrm(np.diff(C,axis=0));dirn=nrm(C[min(6,n-1)]-C[0])
    for i in range(6,n-1):
        dirn=nrm(.8*dirn+.2*T[i])
        if T[i]@dirn<.45: n=i+1;break
    C,w,h=C[:n],w[:n],h[:n];tip=C[0].copy();m=np.pad(C,((4,4),(0,0)),mode='reflect',reflect_type='odd') if n>4 else C
    if n>4: C=gaussian_filter1d(m,1.5,axis=0)[4:-4]
    C[0]=tip;w=np.minimum.accumulate(w[::-1])[::-1] if 0 else w;w[1:]=gaussian_filter1d(w[1:],1.3);h[1:]=gaussian_filter1d(h[1:],1.3);sa=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];cap=14. if np.linalg.norm(tip-[81,725,-91])<9 or np.linalg.norm(tip-[-81,732,-105])<6 else(7. if tip[2]<-85 else 9.);w=np.minimum(w,cap*(1-np.exp(-(sa/(cap*3.))**1.1)));h=np.minimum(h,w*.8)
    a=az(tip);e=C[-1];Te=nrm(C[-1]-C[max(0,n-8)]);y=tip[1]
    if np.linalg.norm(tip-[-96,880,-77])<9: kind=4;ar=-22
    elif tip[2]<-44 and y>720: kind=0;ar=.60*np.degrees(np.arctan2(e[0],e[1]-757))
    else:
        f=abs(e[0])/np.hypot(e[0],e[2]+50);kind=4 if y>795 else 2;ar=np.sign(e[0])*66*f**1.5
        rt=np.hypot(tip[0],tip[2]+35)
        if kind==2 and (rt<104 or (y<707 and rt<135)): kind=3
        if abs(a)<100: kind=1 if y>700 else 3
    ES=E if kind==3 else Eo;below=ES(e)[0]-np.linalg.norm(e-O)
    r=band(ar);l=np.linalg.norm(r-e);tr=np.array([0,.05,-1.]) if kind==0 or(kind==4 and tip[2]<-60) else np.array([0,0,1.])
    if abs(ar)>60: tr=nrm(tr+[0,-1.2,0])
    if kind==4 and tip[2]<-60: tr=np.array([-1.,0,-.2])
    k_=min(l*.6,60);u=np.linspace(0,1,24)[1:,None];H=(2*u**3-3*u**2+1)*e+(u**3-2*u**2+u)*Te*k_+(-2*u**3+3*u**2)*r+(u**3-u**2)*(-tr)*k_
    ins={0:4.5,1:5,2:4.5,3:13,4:4}[kind];u=u[:,0];dep=below*(1-ss(0,.45,u))+ins*ss(0,.45,u)*(1-ss(.8,1,u))+6*ss(.8,1,u);X=O+nrm(H-O)*(ES(H)-dep)[:,None]
    X0=len(X);we=np.interp(u,[0,1],[w[-1],w[-1]*.8]);he=np.interp(u,[0,.35,1],[h[-1],4.5,2.]);he=np.minimum(he,np.maximum(h[-1],4.5));PP=np.vstack([C,X])[::-1];d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(PP,axis=0),axis=1))];lf=d[len(X)-1];nn=int(d[-1]/3)+2;g=np.linspace(0,d[-1],nn);Q=np.stack([np.interp(g,d,PP[:,k]) for k in range(3)],1);f=gaussian_filter1d(np.pad(Q,((15,15),(0,0)),mode='reflect',reflect_type='odd'),5.,axis=0)[15:-15];k=(ss(-55,-12,-np.abs(g-lf))*(1-ss(d[-1]-22,d[-1]-6,g)))[:,None];Q=Q*(1-k)+f*k
    K.append(dict(kind=kind,P=Q,w=np.interp(g,d,np.r_[w,we][::-1]),h=np.interp(g,d,np.r_[h,he][::-1]),ne=int((g<lf).sum()),tip=tip))
# above the claws the locks share the surface with their neighbours
D=[]
for q in K: d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q['P'],axis=0),axis=1))];D.append(CubicSpline(d,q['P'])(np.arange(0,d[-1],2.)))
grp=lambda k:{0:0,1:1,2:1,3:3,4:4}[k]
for i,q in enumerate(K):
    if q['kind']==4: continue
    P=q['P'];T=nrm(np.gradient(P,axis=0));B=nrm(P-O);U=np.cross(nrm(B-T*(B*T).sum(1,keepdims=True)),T);Q=np.concatenate([D[j] for j in range(len(K)) if j!=i and grp(K[j]['kind'])==grp(q['kind'])]);v=q['w'].copy()
    for j in range(q['ne']):
        e=Q-P[j];m=(np.abs(e@T[j])<4)&(np.linalg.norm(e,axis=1)<50);l=e[m]@U[j];a=l[l>1.5].min() if (l>1.5).any() else 30.;b=-l[l<-1.5].max() if (l<-1.5).any() else 30.;v[j]=np.clip((a+b)/4*1.7,6,25)
    v[:q['ne']]=gaussian_filter1d(v[:q['ne']],2.5);k=ss(0,1,np.arange(q['ne'])[::-1]/6.);q['w'][:q['ne']]=q['w'][q['ne']]*(1-k)+v[:q['ne']]*k
# flat hair at the temples, from the band down to the ear
for a0,z1,y1 in((-44,-92,770),(-56,-86,750),(-70,-74,742),(48,-100,760),(58,-93,742),(72,-78,738)):
    a=np.sign(a0)*np.linspace(abs(a0),97 if 0 else np.degrees(np.arccos(np.clip((y1-757)/110,-1,1))),12);z=np.linspace(-51,z1,12);p=np.stack([np.sin(np.radians(a))*110,757+np.cos(np.radians(a))*118,z],-1);K.append(dict(kind=0,P=O+nrm(p-O)*(Eo(p)-9)[:,None],w=np.interp(np.linspace(0,1,12),[0,.4,.8,1],[12,15,14,3]),h=np.interp(np.linspace(0,1,12),[0,.4,.8,1],[2,3,3,1]),tip=p[-1]))
# one lock on each side falls over the end of the band
for g in(-1,1):
    t=np.linspace(0,1,12);a=np.radians(np.interp(t,[0,.65,1],[70,91,107]));p=np.stack([g*np.sin(a)*110,757+np.cos(a)*118,np.interp(t,[0,.55,1],[-30,-47,-43])],-1);K.append(dict(kind=1,P=O+nrm(p-O)*(E(p)+np.interp(t,[0,.35,1],[-6,9,9]))[:,None],w=np.interp(t,[0,.3,.7,1],[7,11,8,.3]),h=np.interp(t,[0,.3,.7,1],[2,4,3.5,.3]),tip=p[-1]))
# a thin layer under the fringe, down to where the claws part
for a0 in(-48,-32,-16,0,16,32,48):
    a=np.radians(np.linspace(a0*.9,a0*1.35,16));t=np.linspace(0,1,16);b=np.linspace(0,np.radians(60),16);p=np.stack([np.sin(a)*np.cos(b*.25)*110,757+np.cos(a)*np.cos(b)*110,-51-np.sin(b)*110],-1);K.append(dict(kind=0,P=O+nrm(p-O)*(Eo(p)-np.interp(t,[0,.3,1],[5,6.5,8]))[:,None],w=np.interp(t,[0,.6,.85,1],[13,19,15,3]),h=np.interp(t,[0,.4,.8,1],[1.5,3,2.5,1]),tip=p[-1]))
out=[]
for q in K:
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q['P'],axis=0),axis=1))];s=np.linspace(0,d[-1],15);P=CubicSpline(d,gaussian_filter1d(q['P'],.8,axis=0,mode='nearest'))(s);P[-1]=q['P'][-1];out.append(dict(kind=q['kind'],P=(P/1000).round(5).tolist(),w=np.interp(s,d,q['w']).round(2).tolist(),h=np.interp(s,d,q['h']).round(2).tolist()));q['Q']=P
print(len(out),np.bincount([q['kind'] for q in out]))
J=json.load(open(sys.argv[1]));json.dump(dict(locks=out,under=[J['under'][i] for i in (0,2,4,6,8,10,12,13,14,15)]),open(S+'hair/figout/hair_locks.json','w'),separators=(',',':'))
