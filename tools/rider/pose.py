"""Rider skeleton. Same math as src/24_rig.js: pose parameters -> one 4x4 matrix per bone (rest space -> rider space).
Rider space: metres, x = her right, y up, -z forward, broom stick along z through the origin."""
import numpy as np
BONES=['root','torso','neck','head','uaL','uaR','faL','faR','twL','twR','haL','haR','thL','thR','shL','shR','ftL','ftR'];BI={n:i for i,n in enumerate(BONES)}
PIV=np.array([0,.10,0.])
norm=lambda v:v/max(1e-9,np.linalg.norm(v))
def rot(ax,a):
    c,s=np.cos(a),np.sin(a);return np.array({'x':[[1,0,0],[0,c,-s],[0,s,c]],'y':[[c,0,s],[0,1,0],[-s,0,c]],'z':[[c,-s,0],[s,c,0],[0,0,1]]}[ax])
def about(R,p,q=None):
    M=np.eye(4);M[:3,:3]=R;M[:3,3]=(p if q is None else q)-R@p;return M
app=lambda M,p:(M[:3,:3]@np.asarray(p).T).T+M[:3,3]
def frame(u,n): u=norm(u);n=norm(n-u*np.dot(u,n));return np.stack([u,n,np.cross(u,n)],1)
def ik(S,T,l1,l2,pole,stretch=1.12):
    """two-bone IK: returns elbow, reached target, plane normal"""
    d=T-S;L=np.linalg.norm(d);m=(l1+l2)*.985;k=1.
    if L>m: k=min(L/m,stretch)
    l1,l2=l1*k,l2*k;Lr=min(L,(l1+l2)*.985);u=norm(d);T=S+u*Lr;a=(l1*l1-l2*l2+Lr*Lr)/(2*Lr);h=np.sqrt(max(0,l1*l1-a*a));e=norm(pole-u*np.dot(pole,u));return S+u*a+e*h,T,np.cross(u,e)
def side(s): return -1. if s=='L' else 1.
DEF=dict(lean=.45,twist=0.,hyaw=0.,hpitch=None,hroll=0.,shrug=0.,
 gripL=[0,0,-.215],gripR=[0,0,-.300],   # grip points on the stick
 handL=None,handR=None,                 # free hand: dict(p=wrist position, a=pointing direction, b=palm normal)
 ankL=[-.092,-.150,.150],ankR=[.092,-.150,.150],kneeOut=.30,toe=1.05)
def pose(J,P={},ext=False):
    """J: rest joints dict (hipL.. ankR, shL.., elL.., wrL.., neck, head, gcL/gcR grip centre, haL/haR hand rest frames 3x3 [a,b,c])
    ext: 23 matrices like the page: plus broom and the half-way bones of knees and elbows (knL knR elL elR)"""
    X=[np.eye(4) for _ in range(5)]
    p={**DEF,**P};M=[np.eye(4) for _ in BONES];lean=p['lean'];T=about(rot('x',-lean)@rot('y',p['twist']),PIV);M[1]=T
    hp=p['hpitch'] if p['hpitch'] is not None else lean*.62
    Rh=rot('y',-p['hyaw'])@rot('x',hp)@rot('z',-p['hroll']);Rn=rot('y',-p['hyaw']*.35)@rot('x',hp*.45)@rot('z',-p['hroll']*.4)
    M[2]=T@about(Rn,J['neck']);h=app(M[2],J['head']);H=np.eye(4);H[:3,:3]=T[:3,:3]@Rh;H[:3,3]=h-H[:3,:3]@J['head'];M[3]=H
    for s in 'LR':
        g=side(s);S0,E0,W0=J['sh'+s],J['el'+s],J['wr'+s];l1,l2=np.linalg.norm(E0-S0),np.linalg.norm(W0-E0)
        S=app(T,S0+np.array([-g*.012,.0,-.02])*min(1,lean*1.6)+np.array([0,p['shrug'],0]))
        fr=p['hand'+s]
        if fr is None:   # fist round the stick: index side forward, fingers wrap from outside-above
            G=np.array(p['grip'+s],float);a=norm(np.array([g*.16,-.88,-.42]));c=np.array([0,0,-1.]);c=norm(c-a*np.dot(a,c));b=np.cross(c,a)*g;Hr=np.stack([a,b,c],1);R=Hr@J['ha'+s].T;W=G-R@(J['gc'+s]-W0)
        else:
            a=norm(np.array(fr['a'],float));b=np.array(fr['b'],float);b=norm(b-a*np.dot(a,b));c=np.cross(a,b)*g;Hr=np.stack([a,b,c],1);R=Hr@J['ha'+s].T;W=np.array(fr['p'],float)
        pole=np.array(p.get('elbow'+s,[g*.75,-.10,.55]),float);E,W,n=ik(S,W,l1,l2,pole);d0=norm(W0-S0);e0=E0-S0;e0=norm(e0-d0*np.dot(d0,e0));n0=np.cross(d0,e0)
        i=0 if s=='L' else 1;X[3+i]=about(frame(norm(E-S)+norm(W-E),n)@frame(norm(E0-S0)+norm(W0-E0),n0).T,E0,E)
        Ru=frame(E-S,n)@frame(E0-S0,n0).T;Rf=frame(W-E,n)@frame(W0-E0,n0).T;M[4+i]=about(Ru,S0,S);M[6+i]=about(Rf,E0,E)
        # stretch along the bone when the arm has to reach further than it is long
        # twist: part of the hand's roll about the forearm axis is spread over the lower forearm
        f=norm(W-E);x=Rf@J['ha'+s][:,1];y=R@J['ha'+s][:,1];x=x-f*np.dot(x,f);y=y-f*np.dot(y,f);tw=np.arctan2(np.dot(f,np.cross(x,y)),np.dot(x,y));k=tw*.55;K=np.array([[0,-f[2],f[1]],[f[2],0,-f[0]],[-f[1],f[0],0]]);Rt=np.eye(3)+np.sin(k)*K+(1-np.cos(k))*K@K
        W_=app(M[6+i],W0);M[8+i]=about(Rt,W_)@M[6+i];M[8+i][:3,3]+=(W-W_)*.6;M[10+i]=about(R,W0,W)
        H0,K0,A0=J['hip'+s],J['kn'+s],J['an'+s];l1,l2=np.linalg.norm(K0-H0),np.linalg.norm(A0-K0);A=np.array(p['ank'+s],float);pole=np.array([g*p['kneeOut'],-.05,-1.]);K_,A,n=ik(H0,A,l1,l2,pole);d0=norm(A0-H0);e0=norm(np.array([0,0,-1.])-d0*np.dot(d0,[0,0,-1.]));n0=np.cross(d0,e0)
        Rth=frame(K_-H0,n)@frame(K0-H0,n0).T;Rs=frame(A-K_,n)@frame(A0-K0,n0).T;M[12+i]=about(Rth,H0);M[14+i]=about(Rs,K0,K_);X[1+i]=about(frame(norm(K_-H0)+norm(A-K_),n)@frame(norm(K0-H0)+norm(A0-K0),n0).T,K0,K_)
        # foot: plantar flexed by 'toe' relative to the shin
        ax=norm(np.cross(A-K_,Rs@np.array([0,0,-1.])));k=p['toe'];Kx=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);Rf_=(np.eye(3)+np.sin(-k)*Kx+(1-np.cos(k))*Kx@Kx)@Rs;M[16+i]=about(Rf_,A0,A)
    return M+X if ext else M
