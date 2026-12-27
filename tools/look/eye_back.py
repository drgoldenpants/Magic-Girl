#!/usr/bin/env python3
# eye_back.py measured.json src/69g_eye_back.js: the table of 69g_eye_back.js. How much farther she has to be from the eye, and how far the eye has to turn, for the straw to stand in the picture; as little as possible, and
# so slowly that nobody feels it. measured.json comes from tools/look/eye_back.cjs. Needs numpy and scipy.
import json,sys,re,numpy as np
from scipy.optimize import minimize
STEP=12;END=5352;ASP=16/9;FPS=30
R=[r for r in json.load(open(sys.argv[1])) if r.get('m')]
mt=lambda a:np.array(a,float).reshape(4,4).T
S=[]
for i in range(0,21,2):
    t=i/20;z=.41+.80*t;r=.045+.10*t
    for a in range(6):S.append([r*np.cos(a*1.0472),r*np.sin(a*1.0472)-.06*t*t,z+.42,1])
S=np.array(S).T;BIND=np.array([[0,.02,.82,1],[.045,0,.83,1],[-.045,0,.83,1],[0,-.045,.83,1]]).T;HEAD=np.array([[0,.98,-.05,1],[.12,.9,0,1],[-.12,.9,0,1]]).T
V=np.array([r['v'] for r in R],float);F=np.array([r['F'] for r in R])
def pts(P,broom):return np.stack([np.linalg.inv(mt(r['w']))@mt(r['m'])@(mt(r['D']) if broom and r.get('D') else np.eye(4))@P for r in R])[:,:3]
C=np.array([(np.linalg.inv(mt(r['w']))@mt(r['m']))[:3,3] for r in R]);PS,PB,PH=pts(S,1),pts(BIND,1),pts(HEAD,0)
N=(5400//STEP)+1;nk=len(V)
B=np.zeros((nk,N))
for j,v in enumerate(V):
    x=min(v/STEP,N-1.001);i=int(x);t=x-i
    for k,w in enumerate([(1-t)**3/6,(3*t**3-6*t*t+4)/6,(-3*t**3+3*t*t+3*t+1)/6,t**3/6]):B[j,min(max(i-1+k,0),N-1)]+=w
def look(P,d,a,b):
    # she goes back along her own line, then the eye turns: up a, left b (degrees); camTurn: Ry(-b)... as in 62_journey.js
    q=P+(C*d[:,None])[:,:,None];a=np.radians(a);b=-np.radians(b);ca,sa,cb,sb=np.cos(a),np.sin(a),np.cos(b),np.sin(b)
    x,y,z=q[:,0],q[:,1],q[:,2];x1=x*cb[:,None]-z*sb[:,None];z1=x*sb[:,None]+z*cb[:,None];y2=y*ca[:,None]+z1*sa[:,None];z2=-y*sa[:,None]+z1*ca[:,None]
    w=np.maximum(-z2,.05);return x1/w*F[:,None]/ASP,y2/w*F[:,None],-z2
sg=lambda x:1/(1+np.exp(-np.clip(x,-40,40)))
soft=lambda X,Y,Z,s=.035,m=.0:sg((1-m-np.abs(X))/s)*sg((1-m-np.abs(Y))/s)*sg((Z-.05)/.02)
hard=lambda X,Y,Z:((np.abs(X)<1)&(np.abs(Y)<1)&(Z>.05)).mean(1)
top=np.where((V>4440)&(V<4735),.10,.24)
free=(V<END)
SC=np.array([1,12,12.])[:,None]   # one step of the search is as much for a turn as for the distance
def split(x):x=x.reshape(3,N)*SC;return B@x[0],B@x[1],B@x[2],x
# gradient by the chain rule over d, a, b of every picture (each picture depends on its own three numbers only)
def grad(x):
    d,a,b,T=split(x);base=per(d,a,b);h=1e-4;G=np.zeros((3,nk))
    for i in range(3):
        q=[d.copy(),a.copy(),b.copy()];hh=h*(1 if i==0 else 20);q[i]=q[i]+hh;p=[d.copy(),a.copy(),b.copy()];p[i]=p[i]-hh;G[i]=(per(*q)-per(*p))/(2*hh)
    g=(G@B);f=30/STEP;D1=np.diff(T,axis=1)*f;D2=np.diff(T,2,axis=1)*f*f
    def ad1(e):o=np.zeros((e.shape[0],N));o[:,1:]+=e*f;o[:,:-1]-=e*f;return o
    def ad2(e):o=np.zeros((e.shape[0],N));o[:,2:]+=e*f*f;o[:,1:-1]-=2*e*f*f;o[:,:-2]+=e*f*f;return o
    e1=D1.copy();e1[0]=6000*np.sign(D1[0])*np.maximum(0,np.abs(D1[0])-.070);e1[1:]=60*np.sign(D1[1:])*np.maximum(0,np.abs(D1[1:])-.9)
    e2=D2.copy();e2[0]*=4.;e2[1:]*=.024;g=g+ad1(e1)+ad2(e2);e=np.arange(N)*STEP>=END-STEP;g[:,e]+=2e4*T[:,e];return base.sum()+3000*(np.maximum(0,np.abs(D1[0])-.070)**2).sum()+30*(np.maximum(0,np.abs(D1[1:])-.9)**2).sum()+2*(D2[0]**2).sum()+.012*(D2[1:]**2).sum()+1e4*(T[:,e]**2).sum(),(g*SC).ravel()
def per(d,a,b):
    s=soft(*look(PS,d,a,b)).mean(1);bi=soft(*look(PB,d,a,b),s=.02,m=.03).mean(1);hx,hy,_=look(PH,d,a,b)
    return 60*np.maximum(0,.86-s)**2*free+60*np.maximum(0,.97-bi)**2*free+200*(np.maximum(0,hy-.93)**2).sum(1)+1.2*d**2+.0035*(a**2+b**2)+4e3*np.maximum(0,d-top)**2+4e3*np.maximum(0,-d)**2+3*(np.maximum(0,np.abs(a)-2.5)**2+np.maximum(0,np.abs(b)-2.5)**2)
if __name__=='__main__':
    x=np.zeros(3*N);x[:N]=.05
    r=minimize(grad,x,jac=True,method='L-BFGS-B',options=dict(ftol=1e-9,maxiter=4000,maxfun=6000));print(r.message,r.fun,r.nit)
    d,a,b,T=split(r.x);z=np.zeros(nk);h0=hard(*look(PS,z,z,z));h1=hard(*look(PS,d,a,b));b1=hard(*look(PB,d,a,b))
    m=V<END;print('straw under .8: before %d of %d, after %d; binding cut %d; lowest %.2f'%((h0[m]<.8).sum(),m.sum(),(h1[m]<.8).sum(),(b1[m]<1).sum(),h1[m].min()))
    f=30/STEP;print('d max %.3f, per second %.3f, second derivative %.3f; turn max %.2f/%.2f, per second %.2f'%(d.max(),np.abs(np.diff(T[0])*f).max(),np.abs(np.diff(T[0],2)*f*f).max(),np.abs(a).max(),np.abs(b).max(),np.abs(np.diff(T[1:],axis=1)*f).max()))
    bad=[(int(v),round(float(p),2),round(float(q),2),round(float(D),2),round(float(A),1),round(float(Q),1)) for v,p,q,D,A,Q in zip(V,h0,h1,d,a,b) if q<.8 and v<END];print(*bad,sep=' ')
    tab=','.join('[%s]'%','.join(('%.4f'%q if i==0 else '%.3f'%q).rstrip('0').rstrip('.').replace('-0','0') if abs(q)<5e-4 else ('%.4f'%q if i==0 else '%.3f'%q).rstrip('0').rstrip('.') for i,q in enumerate(c)) for c in T.T)
    p=sys.argv[2];s=open(p).read();s=re.sub(r'TAB=\[/\*TAB\*/.*?/\*END\*/\]|TAB=\[/\*TAB\*/\]',lambda _:'TAB=[/*TAB*/'+tab+'/*END*/]',s,flags=re.S);open(p,'w').write(s)
