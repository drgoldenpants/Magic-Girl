"""Limbs of the rider after the figure: slim smooth legs that end in the opening of a pump, slender arms, designed hands.
Legs: a tube drawn as four outlines (front, outer, back, inner), shaped in a folded riding pose and brought back to the rest pose through the
inverse of its own skinning, so that knee and instep are right where they are seen. Every part is built for her right side; the left one is its mirror image."""
import numpy as np
from scipy.interpolate import PchipInterpolator,CubicSpline
nz=lambda v:np.asarray(v,float)/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
sm5=lambda t:(lambda t:t*t*t*(t*(6*t-15)+10))(np.clip(t,0,1))
NB=23                       # bones of the page: 18 of pose.py, broom, and half-way bones of knees and elbows
KN,EL=(19,20),(21,22)
def rot(ax,a): x,y,z=nz(ax);K=np.array([[0,-z,y],[z,0,-x],[-y,x,0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def frame(u,n): u=nz(u);n=nz(n-u*(n@u));return np.stack([u,n,np.cross(u,n)],1)
def about(R,p,q): M=np.eye(4);M[:3,:3]=R;M[:3,3]=np.asarray(q)-R@np.asarray(p);return M
app=lambda M,p:np.asarray(p)@M[:3,:3].T+M[:3,3]
class LegRig:
    """bones thigh, half knee, shin, foot of the right leg: rest space -> plane frame (knee at 0, thigh straight up, bending backwards in the y-z plane)"""
    def __init__(s,J):
        H,K,A=(np.asarray(J[k+'R'],float) for k in ('hip','kn','an'));s.H,s.K,s.A=H,K,A;s.u1,s.u2=nz(K-H),nz(A-K);d0=nz(A-H);z=np.array([0,0,-1.]);e0=nz(z-d0*(d0@z));s.n0=np.cross(d0,e0)
        s.L1,s.L2=np.linalg.norm(K-H),np.linalg.norm(A-K);s.bend0=np.arccos(np.clip(s.u1@s.u2,-1,1))
    def mats(s,bend,toe):
        m=np.array([1.,0,0]);a=np.array([0,-1.,0]);b=rot(m,-bend)@a;R1=frame(a,m)@frame(s.u1,s.n0).T;R2=frame(b,m)@frame(s.u2,s.n0).T;Rk=frame(a+b,m)@frame(s.u1+s.u2,s.n0).T;o=np.zeros(3)
        ax=nz(np.cross(b,R2@np.array([0,0,-1.])));Rf=rot(ax,-toe)@R2;return np.stack([about(R1,s.K,o),about(Rk,s.K,o),about(R2,s.K,o),about(Rf,s.A,b*s.L2)])
def lbs(M,w,p,inv=False):
    B=np.einsum('nb,bij->nij',w,M)
    if inv: B=np.linalg.inv(B)
    return np.einsum('nij,nj->ni',B[:,:3,:3],p)+B[:,:3,3]
def lbn(M,w,n,inv=False):   # normals as the page transforms them (no inverse transpose); inv: normal in rest space that arrives as n
    B=np.einsum('nb,bij->nij',w,M)[:,:3,:3]
    if inv: B=np.linalg.inv(B)
    return nz(np.einsum('nij,nj->ni',B,n))
def ring4(q,th):   # outlines front, outer, back, inner -> radius in every direction (th: 0 front, 90 outer)
    f,o,b,i=[q[...,k] for k in range(4)];return (f+o+b+i)/4+(f-b)/2*np.cos(th)+(o-i)/2*np.sin(th)+(f+b-o-i)/4*np.cos(2*th)
def quads(nr,nu,flip=False):
    i,j=np.meshgrid(np.arange(nr-1),np.arange(nu),indexing='ij');i,j=i.ravel(),j.ravel();k=(j+1)%nu;q=np.stack([i*nu+j,(i+1)*nu+j,(i+1)*nu+k,i*nu+k],1);return q[:,::-1] if flip else q
def vnq(V,Q):   # vertex normals of a quad mesh
    n=np.zeros_like(V);a=np.cross(V[Q[:,2]]-V[Q[:,0]],V[Q[:,3]]-V[Q[:,1]])
    for k in range(4): np.add.at(n,Q[:,k],a)
    return nz(n)
def periodic(t,P,x):   # closed smooth curve through P at parameters t (0..1)
    t=np.r_[t,t[0]+1];P=np.vstack([P,P[:1]]);return CubicSpline(t,P,bc_type='periodic')(np.mod(np.asarray(x)-t[0],1)+t[0])
# ---------------------------------------------------------------- pump, right foot. Shoe frame: x outwards, y up from the ground under the ball, z towards the heel
# figure_legs.npz: wall of the figure's pump, its opening and sole edge, shins and insteps, measured on our own grid (figure mm). The figure stands on a high heel;
# here the sole is rolled down to a low one: every cross-section turns back by a share of the slope the sole has there.
import os
FIG=dict(np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'figure_legs.npz')));FIG={k:v.astype(float) for k,v in FIG.items()}
KS,KL,HEEL,TS=.0083,.0080,.038,.0034   # metres per figure mm: shoe, leg; height of the seat above the ground at the back; sole
from scipy.ndimage import gaussian_filter1d
def _roll():
    Sg=FIG['S'];n=len(Sg);m=((Sg+Sg[(-np.arange(n))%n])/2)[:n//2+1][:,[2,1]];s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(m,axis=0),axis=1))];x=np.linspace(-6,s[-1]+14,1200);C=np.stack([np.interp(x,s,m[:,i]) for i in (0,1)],1);a,b=x<0,x>s[-1];t=nz(m[-1]-m[-6]);C[a]=m[0]+np.outer(x[a],[1,0]);C[b]=m[-1]+np.outer(x[b]-s[-1],t)
    h=x[1]-x[0];C=gaussian_filter1d(C,.5/h,axis=0,mode='nearest');ph=np.arctan2(np.gradient(C[:,1]),np.gradient(C[:,0]));ph[a]=0;pd=gaussian_filter1d(ph,1.2/h,mode='nearest');q=C@[np.cos(.49),np.sin(.49)]
    def fold(k):
        d=(1-k)*pd+.10*ss(4.5,0,x);sl=ph-d;D=np.cumsum(np.stack([np.cos(sl),np.sin(sl)],1)*h,0);D=D-D[np.argmin(np.abs(x-7))]+[7,0];return d,D
    lo,hi=0.,1.
    for _ in range(40): k=(lo+hi)/2;d,D=fold(k);y=np.interp(s[-1],x,D[:,1])*KS;lo,hi=(k,hi) if y<HEEL else (lo,k)
    return q,C,d,D
_Q=_roll()
def unroll(p):
    """figure mm on the high heel -> metres on the low heel"""
    p=np.asarray(p,float);q,C,d,D=_Q;t=p[...,2]*np.cos(.49)+p[...,1]*np.sin(.49);c=np.stack([np.interp(t,q,C[:,i]) for i in (0,1)],-1);e=np.stack([np.interp(t,q,D[:,i]) for i in (0,1)],-1);a=np.interp(t,q,d);r=np.stack([p[...,2],p[...,1]],-1)-c;co,si=np.cos(a),np.sin(a);z=r[...,0]*co+r[...,1]*si+e[...,0];y=-r[...,0]*si+r[...,1]*co+e[...,1]
    return np.stack([p[...,0],y+(np.interp(z,*_soft) if _soft is not None else 0),z],-1)*KS+[0,TS,0]
_soft=None
_g=unroll(FIG['S']);_g=((_g+_g[(-np.arange(len(_g)))%len(_g)])/2)[:len(_g)//2+1]/KS;_z=np.linspace(_g[0,2],_g[-1,2],300);_y=np.interp(_z,_g[:,2],_g[:,1]);_h=_z[1]-_z[0];_soft=(_z,gaussian_filter1d(_y,1.5/_h,mode='nearest')-_y)   # no kink under the ball
ANK=unroll(FIG['ank']);_u=nz(FIG['A']-FIG['K']);_ra=np.interp(FIG['ank'][2]*np.cos(.49)+FIG['ank'][1]*np.sin(.49),_Q[0],_Q[2]);SHUP=np.array([-_u[0],-_u[1]*np.cos(_ra)+_u[2]*np.sin(_ra),-_u[2]*np.cos(_ra)-_u[1]*np.sin(_ra)])   # ankle, direction of the shin (up) in the rolled down shoe
_tip=unroll(FIG['S'][0]);_o=rot([1.,0,0],.130)@np.array([0,.0085-.083,-.148-.004]);BETA=float(np.arctan2(_o[1],-_o[2])-np.arctan2(_tip[1]-ANK[1],-(_tip[2]-ANK[2])));YAW=.050   # rest pose: toe tip in the direction the pose fits expect
_m=unroll(FIG['S']);_m=((_m+_m[(-np.arange(len(_m)))%len(_m)])/2)[:len(_m)//2+1];soleY=lambda z:np.interp(z,_m[:,2],_m[:,1])-TS
def around_(P,nu,ax):   # closed rows of points -> nu places round
    P=np.moveaxis(P,ax,0);n=len(P);u=np.arange(n+1)/n;return np.moveaxis(CubicSpline(u,np.concatenate([P,P[:1]]),bc_type='periodic')(np.arange(nu)/nu),0,ax)
def bez(a,b,c,d,t): t=np.asarray(t)[:,None,None];return a*(1-t)**3+3*b*t*(1-t)**2+3*c*t*t*(1-t)+d*t**3
def pump(nu=72):
    """one shoe as a list of parts: name, vertices, quads"""
    S,T0=(around_(unroll(FIG[k]),nu,0) for k in 'ST');T=gaussian_filter1d(T0,.034*nu,axis=0,mode='wrap');W=around_(unroll(FIG['W']),nu,1);W=W+(T-T0)*ss(.35,1,np.linspace(0,1,len(W)))[:,None,None];W[0],W[-1]=S,T;W=gaussian_filter1d(W,.7,axis=0,mode='nearest');W[0],W[-1]=S,T;tv=np.arange(len(W));up=np.array([0,1.,0]);P=[]
    d=np.roll(S,-1,0)-np.roll(S,1,0);out=nz(np.stack([-d[:,2],0*d[:,0],d[:,0]],1));out*=np.sign((out*(S-S.mean(0))).sum(1).mean())
    dn=nz(gaussian_filter1d(W[-4]-W[-1],1.,axis=0,mode='wrap'));side=nz(np.cross(np.roll(T,-1,0)-np.roll(T,1,0),dn));side*=np.sign((side*(T-T.mean(0))*[1,.2,1]).sum(1)+1e-9)[:,None]   # away from the foot at the opening
    # folded edge of the opening: over the top, down the inside, then the lining
    e=.0012;edge=np.stack([T,T-dn*e*.7-side*e*.35,T-dn*e*.95-side*e*1.0,T-dn*e*.7-side*e*1.7,T+dn*.0008-side*e*2.0,T+dn*.007-side*e*2.2])
    P.append(('upper',np.concatenate([W,edge[1:4]]).reshape(-1,3),quads(len(tv)+3,nu)));P.append(('lining',edge[3:].reshape(-1,3),quads(3,nu)))
    # thin sole: a narrow edge that stands out a little, bottom with a rounded rim
    th=.0034;b=S-up*th;rim=[S+out*.0002,S+out*.0011-up*.0006,S+out*.0012-up*.0024,b+out*.0004-up*.0002];P.append(('edge',np.stack(rim).reshape(-1,3),quads(4,nu)))
    c=np.stack([np.zeros(nu),soleY(S[:,2]),S[:,2]],1);k=np.linspace(0,1,8)[:,None,None];m=np.arange(nu);opp=S[(-m)%nu];zm=(S[:,2]+opp[:,2])/2;mid=np.stack([(S[:,0]+opp[:,0])/2,soleY(zm)-.0002,zm],1);bt=rim[3]*(1-k)+(mid*[1,1,1])*k;P.append(('sole',bt.reshape(-1,3),quads(8,nu)))
    # heel: the back of the outline drawn down to the ground, breast slightly hollow
    n=40;a=np.linspace(0,1,n,endpoint=False);z0=ANK[2]-.004;o=periodic(np.arange(nu)/nu,S,np.linspace(0,1,1441)[:-1]);o=o[o[:,2]>z0];o=o[np.argsort(np.where(o[:,0]>S[nu//2,0],o[:,2],.5-o[:,2]))];w=np.linspace(o[-1],o[0],22)[1:-1];w[:,2]=z0+.0030*np.sin(np.linspace(0,np.pi,22)[1:-1]);w[:,1]=0
    loop=np.vstack([o,w]);d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.vstack([loop,loop[:1]])[:,[0,2]],axis=0),axis=1))];g=np.linspace(0,d[-1],56,endpoint=False);L=np.stack([np.interp(g,d,np.r_[loop[:,i],loop[0,i]]) for i in (0,2)],1)
    for _ in range(2): L=.5*L+.25*(np.roll(L,1,0)+np.roll(L,-1,0))
    ct=np.array([S[nu//2,0],S[nu//2,2]-.024]);H=[]
    for q,sc,dz in ((0,.985,0),(.12,.955,.0004),(.35,.905,.0010),(.62,.868,.0012),(.84,.858,.0008),(.86,.872,.0008),(.97,.872,.0008),(1.,.845,.0008)):
        l=ct+(L-ct)*sc+[0,-dz];y=(soleY(l[:,1])-.0004)*(1-q);H.append(np.stack([l[:,0],y,l[:,1]],1))
    H=np.stack(H);P.append(('heel',H[:5].reshape(-1,3),quads(5,56)));P.append(('lift',H[4:].reshape(-1,3),quads(4,56)));q=np.concatenate([H[-1][None]*(1-t)+np.array([0,0,ct[1]-.0008])*t for t in (0,.5,1.)]);P.append(('liftcap',q.reshape(-1,3),quads(3,56)))
    return [(k,V,F if k in('upper','lining') else F[:,::-1]) for k,V,F in P],T,dn,side
# ---------------------------------------------------------------- leg: distance from the knee (m, + = down the shin), outlines front, outer, back, inner (mm)
LEG=np.array([
 [-.250,60,58,62,58],[-.200,56.5,55,59,54.5],[-.160,54,52,55,51],[-.120,51.5,48.8,50.5,48],[-.085,49,46,46.5,45.3],[-.055,47.2,43.6,43,43],[-.028,46.5,41.8,40.5,41.2],[0,45.5,41,39.5,40.5],
 [.028,42.5,40.2,40,39.6],[.055,38.8,39.6,42.5,39.4],[.085,36,40,45.8,40.4],[.120,34.6,39.6,46,40.4],[.155,32.8,36.6,42.4,37.6],[.190,30.2,32,36.6,33],[.225,27,27.6,31,28.2],[.255,24.6,24.6,27,24.8],[.285,23,22.6,24.6,22.4],[.310,22.4,22.4,24.2,22.2]])
BEND,TOE=2.60,1.05          # folded pose in which the leg is drawn: knee 149 deg, foot pointed
# outline of the folded knee: distance from the joint (mm) over the angle from the front of the thigh (deg); straight lines of thigh and shin beyond it
KNEE=np.array([[-12,47.6],[8,47.4],[28,48.6],[48,48.0],[75,46.0],[100,46.6],[120,46.6],[140,43.0],[158,40.0]])
def kneefront(d,R,a):
    Rt,Rs,b=R[np.argmin(np.abs(d+.058))],R[np.argmin(np.abs(d-.058))],np.degrees(BEND);p0,p1=np.array([-55,-45,-35,-25.]),np.array([20,30,40,50.])
    x=np.r_[p0,KNEE[:,0],b+p1];y=np.r_[Rt/np.cos(np.radians(p0)),KNEE[:,1]*1e-3,Rs/np.cos(np.radians(p1))];c=CubicSpline(x,y);o=R.copy();r=np.linspace(.015,.07,1200)
    for i in np.where(np.abs(d)<.0579)[0]: ps=np.degrees(a[i]+np.arctan2(d[i],r));e=np.hypot(d[i],r)-c(ps);k=np.argmin(np.abs(e));o[i]=r[k]
    m=np.abs(d)<.0579;o[m]=np.convolve(np.pad(o,2,'edge'),np.ones(5)/5,'valid')[m] if len(d)>500 else o[m];return o
def leg(J,nu=40):
    """skin of one leg from the middle of the thigh into the shoe: rest vertices, quads, weights (n,23), normals, and the matrix shoe frame -> rest space"""
    G=LegRig(J);SR=about(rot([0,1.,0],-YAW)@rot([1.,0,0],BETA),ANK,G.A);bb=rot([1.,0,0],-BEND)@np.array([0,1.,0]);tt=np.linspace(-.6,2.2,561);TD=tt[int(np.argmax([(G.mats(BEND,t)[3][:3,:3]@SR[:3,:3]@SHUP)@bb for t in tt]))];print('toe angle of the drawing',round(TD,2),'beta',round(BETA,2),'ankle in the shoe',ANK.round(4));M=G.mats(BEND,TD);th=np.arange(nu)/nu*2*np.pi;prof=PchipInterpolator(LEG[:,0],LEG[:,1:]*1e-3) if False else CubicSpline(LEG[:,0],LEG[:,1:]*1e-3)
    bendS=lambda d:sm5((d+.058)/.116)                                # share of the bend reached at d
    # rows: even steps along the outline of the folded knee
    dd=np.linspace(-.245,.262,2000);a=bendS(dd)*BEND;q=prof(dd);q[:,0]=kneefront(dd,q[:,0],a);fr=np.stack([-dd*0-q[:,0],-dd],1);c,s=np.cos(a),np.sin(a);yz=np.stack([fr[:,1]*c+fr[:,0]*s,-fr[:,1]*s+fr[:,0]*c],1)   # y,z of the front line
    st=np.r_[0,np.cumsum(np.linalg.norm(np.diff(yz,axis=0),axis=1)*np.interp(.5*(dd[1:]+dd[:-1]),[-.245,-.10,-.05,.05,.10,.262],[.42,.6,1.35,1.35,.65,.55]))];d=np.interp(np.linspace(0,st[-1],62),st,dd)
    q=prof(d);q[:,0]=kneefront(d,q[:,0],bendS(d)*BEND);R=ring4(q[:,None,:],th[None]);from scipy.interpolate import RectBivariateSpline;fr_=np.concatenate([FIG['R'],FIG['R'][:,:1]],1);fg=RectBivariateSpline(FIG['a'],np.linspace(0,2*np.pi,fr_.shape[1]),fr_)(np.clip(d/G.L2,0,1),th)*KL;R=R+(fg-R)*ss(.070,.150,d)[:,None];f,o=np.array([0,0,-1.]),np.array([1.,0,0]);u=np.array([0,-1.,0]);loc=u*d[:,None,None]+(np.cos(th)[None,:,None]*f+np.sin(th)[None,:,None]*o)*R[...,None]
    S=bendS(d);X=np.stack([l@rot(o,-BEND*s_).T for l,s_ in zip(loc,S)])
    w=np.zeros((len(d),nu,NB));w[...,12]=np.clip(1-2*S,0,1)[:,None];w[...,KN[0]]=(1-np.abs(2*S-1))[:,None];w[...,14]=np.clip(2*S-1,0,1)[:,None]
    # shoe in the plane frame of the folded pose; instep of the figure between shin and opening
    SF=M[3]@SR;P,T,dn,side=pump(nu);T=T-side*.0016;b=rot(o,-BEND)@u;lw=around_(FIG['low'],nu,1);n2=len(lw);t=np.linspace(0,1,n2)[1:];A1=app(SF,unroll(lw));K_,l_=FIG['K'],np.linalg.norm(FIG['A']-FIG['K']);h=(lw-K_)@_u;f_=nz(np.array([0,0,-1.])+_u*_u[2]);o_=np.cross(f_,_u);o_*=np.sign(o_[0]);r_=lw-K_-h[...,None]*_u
    A2=b*(h/l_*G.L2)[...,None]+((r_@f_)[...,None]*(rot(o,-BEND)@f)+(r_@o_)[...,None]*o)*KL;k=ss(.0,.62,np.linspace(0,1,n2))[:,None,None];X2=A2*(1-k)+A1*k;X2=X2+(X[-1]-X2[0])*(1-ss(0,.45,np.linspace(0,1,n2)))[:,None,None];X2=X2+(app(SF,T)-X2[-1])*ss(.72,1,np.linspace(0,1,n2))[:,None,None]
    Y=np.concatenate([X[-4:],X2[1:]]);
    for _ in range(6): Y[2:-1]=.5*Y[2:-1]+.25*(Y[1:-2]+Y[3:]);Y[2:-1]=.7*Y[2:-1]+.15*(np.roll(Y[2:-1],1,1)+np.roll(Y[2:-1],-1,1))
    X[-2:]=Y[2:4];X2=Y[4:];X3=app(SF,T+dn*.0050-side*.0022)[None]
    k=ss(.05,.80,t)[:,None];w2=np.zeros((len(t),nu,NB));w2[...,14]=1-k;w2[...,16]=k;w3=np.zeros((1,nu,NB));w3[...,16]=1
    V=np.concatenate([X,X2,X3]).reshape(-1,3);W=np.concatenate([w,w2,w3]).reshape(-1,NB);nr=len(d)+len(t)+1;Q=quads(nr,nu,True);N=vnq(V,Q);w4=np.stack([W[:,12],W[:,KN[0]],W[:,14],W[:,16]],1)
    return dict(v=lbs(M,w4,V,True),n=lbn(M,w4,N,True),f=Q,w=W,w4=w4,nr=nr,nu=nu,G=G,SR=SR,d=np.r_[d,.262+.073*t,.34])
# ---------------------------------------------------------------- arm and hand of the right side as one distance field
# Hand frame: origin wrist, a towards the finger tips, b out of the palm, c towards the index finger (columns of J['haR']); metres
ln=lambda v:np.sqrt((v*v).sum(-1))
def smin(a,b,k): h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def cone(p,a,b,ra,rb): a,b=np.asarray(a,float),np.asarray(b,float);d=b-a;h=np.clip(((p-a)@d)/(d@d),0,1);return ln(p-a-h[...,None]*d)-(ra+(rb-ra)*h)
def bent(P,R,e=.0050,k=4):   # joints P with radii R -> finer chain whose corners are rounded over the length e to both sides
    o,r=[P[0]],[R[0]]
    for i in range(1,len(P)-1):
        a,c=P[i-1],P[i+1];la,lc=np.linalg.norm(P[i]-a),np.linalg.norm(c-P[i]);A=P[i]+(a-P[i])*min(e/la,.45);C=P[i]+(c-P[i])*min(e/lc,.45);ra=R[i]+(R[i-1]-R[i])*min(e/la,.45);rc=R[i]+(R[i+1]-R[i])*min(e/lc,.45)
        for t in np.linspace(0,1,k+1): o.append(A*(1-t)**2+2*P[i]*t*(1-t)+C*t*t);r.append(ra*(1-t)+rc*t)
    return np.array(o+[P[-1]]),np.array(r+[R[-1]])
def chain(p,P,R):
    P,R=bent(P,R);d=cone(p,P[0],P[1],R[0],R[1])
    for i in range(1,len(P)-1): d=np.minimum(d,cone(p,P[i],P[i+1],R[i],R[i+1]))
    return d
def elli(p,c,r): q=p-np.asarray(c);r=np.asarray(r,float);k0=ln(q/r);return k0*(k0-1)/(ln(q/(r*r))+1e-9)
# hand of the figure (figure_hand.npz, in our hand frame, metres): radii of fingers and thumb around their middle lines, distance field of palm and wrist
HND={k:v.astype(float) for k,v in np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)),'figure_hand.npz')).items()}
MCP=np.array([[.0630,-.0008,.0208],[.0672,-.0018,.0050],[.0655,-.0008,-.0108],[.0605,.0012,-.0232]])
PHA=np.array([[.0300,.0198,.0170],[.0325,.0218,.0180],[.0298,.0205,.0175],[.0238,.0153,.0150]])
KF=np.array([.90,.90,.90,.94,.90]);TIP=.0052   # fingers a little slimmer than the figure's; way from the last point of the middle line to the tip
def _rad(i,L): s_=np.r_[0,np.cumsum(L[::-1])][::-1]+TIP;return np.interp(s_,HND[f's{i}'],HND[f'r{i}'].mean(1))*KF[i]
FRD=np.array([_rad(i,PHA[i]) for i in range(4)]);TRD=_rad(4,[.0310,.0350,.0190])
from scipy.ndimage import map_coordinates,spline_filter
from scipy.ndimage import gaussian_filter
_PF=spline_filter(gaussian_filter(HND['palm']*8e-5,1.0),order=3)
def palmsdf(p):
    q=(p-HND['plo'])/HND['ph'];n=np.array(_PF.shape)-1.;c=np.clip(q,1,n-1);return map_coordinates(_PF,c.reshape(-1,3).T,order=3,prefilter=False,mode='nearest').reshape(p.shape[:-1])+ln(q-c)*HND['ph']
def tube(p,P,i,lat=None,back=None):
    """distance from finger i, whose joints are P, with the figure's radii around it"""
    B,_=bent(P,np.zeros(len(P)));L=np.linalg.norm(np.diff(B,axis=0),axis=1);S0=np.r_[0,np.cumsum(L)];best=np.full(p.shape[:-1],1e9);s_=np.zeros_like(best);D=np.zeros(p.shape);T=np.zeros(p.shape)
    for k in range(len(L)):
        a,d=B[k],B[k+1]-B[k];h=np.clip(((p-a)@d)/(d@d),0,1);r=p-a-h[...,None]*d;q=(r*r).sum(-1);m=q<best;best=np.where(m,q,best);s_=np.where(m,S0[k]+h*L[k],s_);D=np.where(m[...,None],r,D);T=np.where(m[...,None],d/L[k],T)
    if lat is None: pal=-nz(np.cross(np.cross(T,back),T));lt=np.cross(pal,-T)
    else: lt=np.broadcast_to(lat,p.shape);pal=np.cross(T,lt);pal=pal*np.sign(pal[...,1:2]*0+(np.cross(nz(P[1]-P[0]),lat)@np.array([0,1.,0])+.3*(np.cross(nz(P[1]-P[0]),lat)@np.array([-1.,0,0]))))
    if lat is not None: lt=np.cross(pal,-T)
    th=np.arctan2((D*lt).sum(-1),(D*pal).sum(-1));end=S0[-1]-s_;L0=S0[-1]-(0 if back is None else np.linalg.norm(P[1]-P[0]));R=HND[f'r{i}'];sg=HND[f's{i}'];n,m=R.shape;x=np.clip((end+TIP-sg[0])/(sg[-1]-sg[0])*(n-1),0,n-1);y=np.mod(th/(2*np.pi),1)*m;x0=np.minimum(x.astype(int),n-2);fx=x-x0;y0=y.astype(int)%m;fy=y-np.floor(y);y1=(y0+1)%m
    r=((R[x0,y0]*(1-fy)+R[x0,y1]*fy)*(1-fx)+(R[x0+1,y0]*(1-fy)+R[x0+1,y1]*fy)*fx)*(KF[i]+(1.02-KF[i])*ss(L0-.012,L0+.002,end))
    k=np.clip((D*T).sum(-1)/np.maximum(ln(D),1e-9),0,1)**2*(end<1e-6);r=r*(1-k)+R[0].mean()*KF[i]*k;k=np.sqrt(np.clip(-(D*T).sum(-1)/np.maximum(ln(D),1e-9),0,1))*(s_<1e-6);r=r*(1-k)+(R[-1].mean()-.0008)*k   # round at both ends
    # film detail: joints a little fuller on the back, soft folds across them on the palm side
    ct=np.cos(th);J=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]
    for q,a in ((J[1],.00055),(J[2],.00035)): e=(s_-q);r=r+a*np.exp(-(e/.0055)**2)*np.clip(-ct,0,1)-.00045*np.exp(-(e/.0011)**2)*np.clip(ct,0,1)**.5-.00016*np.clip(-ct,0,1)**2*(np.exp(-((e-.0016)/.0008)**2)+np.exp(-((e+.0016)/.0008)**2))
    return np.sqrt(best)-r
STR=.0135;SD=nz(np.array([.425,0,.905]));GRIP=np.array([.0595,.0236,0.]);GRIPC=GRIP-.0054*SD   # stick in the closed hand: direction, a point of its middle line, the point that sits at the grip parameter of a pose
def flex(i,ang,ab):
    """joints of finger i with bending angles ang and sideways angle ab"""
    e=np.array([np.cos(ab),0,np.sin(ab)]);p=[MCP[i]];s=0
    for l,a in zip(PHA[i],ang): s+=a;p.append(p[-1]+l*(e*np.cos(s)+np.array([0,1.,0])*np.sin(s)))
    return np.array(p)
def linedist(a,b):   # smallest distance of the bone a-b from the middle line of the stick
    t=np.linspace(0,1,41)[:,None];q=a+(b-a)*t-GRIP;return ln(q-np.outer(q@SD,SD)).min()
def wrap(i,ab,press=.0008):
    """bends finger i around the stick: every bone and the finger tip come as close as they can without going in"""
    from scipy.optimize import minimize
    r=FRD[i]
    def cost(a):
        P=flex(i,a,ab);g=np.array([linedist(P[k],P[k+1])-(STR+(r[k]+r[k+1])/2-press) for k in range(3)]+[linedist(P[3],P[3]+1e-6)-(STR+r[3]-press)]);return (np.array([1.,1.5,1.,3.])*np.maximum(g,0)**2).sum()*1e6+(np.minimum(g,0)**2).sum()*6e7+.02*((a-np.array([.75,1.2,.70]))**2).sum()
    return min((minimize(cost,x0,method='Nelder-Mead',options=dict(xatol=1e-4,fatol=1e-7,maxiter=900)) for x0 in ([.6,1.3,.7],[.9,1.1,.9],[.3,1.4,1.])),key=lambda q:q.fun).x
def handposes():
    ab=[.03,.0,-.03,-.07];g=[flex(i,wrap(i,ab[i]),ab[i]) for i in range(4)];o=[flex(i,a,b) for i,(a,b) in enumerate((([.17,.23,.14],.09),([.34,.40,.24],.0),([.46,.50,.28],-.09),([.50,.50,.28],-.21)))]
    tg=np.array([[.0160,.0060,.0150],[.0420,.0290,.0345],[.0690,.0428,.0360],[.0865,.0402,.0350]]);to=np.array([[.0160,.0060,.0150],[.0375,.0285,.0370],[.0600,.0375,.0500],[.0745,.0440,.0590]]);return dict(g=(g,tg),o=(o,to))
THB=np.array([-.25,-.55,.80])   # back of the thumb
def handsdf(p,pose_):
    F,T=pose_;d=palmsdf(p)
    WB=np.array([HND[f'w{i}'] for i in (3,2,1,0)]);c=p[...,2];o,n=(PchipInterpolator(np.r_[-.09,WB[:,2],.09],np.concatenate([WB[:1],WB,WB[-1:]])[:,k])(np.clip(c,-.09,.09)) for k in ([0,1,2],[3,4,5]));n=nz(n);o[...,2]=c;d=smax(d,((p-o)*n).sum(-1)+.0080,.010)   # the figure's own fingers and thumb end where they leave the palm
    o,n=HND['w4'][:3],HND['w4'][3:];q=p-o;h=q@n;d=np.where((ln(q-h[...,None]*n)<.0145)&(h>-.020),smax(d,h+.0070,.008),d);d=smax(d,-.003-p[...,0],.020)
    b=None
    for k,f in enumerate(F):   # knuckles and the tendons that run to them
        m=f[0];w=np.array([.012,0,.3*m[2]]);ax=m-w;t=np.clip(((p-w)@ax)/(ax@ax),0,1);z=(p-w-t[...,None]*ax);on=ss(.001,-.006,z[...,1]);d=d-on*(.00045*np.exp(-(z[...,2]/.0030)**2)*ss(.10,.55,t)*(1-ss(.70,1,t))+.0008*np.exp(-((p[...,0]-m[0])/.0080)**2-((p[...,2]-m[2])/.0065)**2))
    for i,f in enumerate(F): lat=nz(np.cross(np.array([0,1.,0]),nz(f[3]-f[0]+np.array([1e-6,0,0]))*[1,0,1]));lat=lat*np.sign(lat[2]);q=tube(p,f,i,lat=lat);b=q if b is None else smin(b,q,.0014)
    d=smin(smin(d,b,.0095),smin(d,tube(p,T,4,back=THB),.0090),.0025)
    return smax(d,STR-.0006-stick(p),.0022) if pose_ is not None and np.linalg.norm(F[1][3]-F[1][0])<.060 else d
def stick(p): q=p-GRIP;return ln(q-(q@SD)[...,None]*SD)
def smax(a,b,k): return -smin(-a,-b,k)
# outlines of the arm over its length: palm side, thumb side, back, little finger side (mm)
FORE=np.array([[0,22.6,23.0,22.6,23.0],[.15,23.8,24.2,23.4,23.8],[.30,23.6,24.2,23.0,23.8],[.50,21.4,22.4,21.0,22.0],[.74,18.6,19.0,18.2,19.0],[.87,16.4,17.4,15.8,17.4],[1.0,14.6,17.2,14.2,17.2],[1.06,14.4,17.4,14.0,17.4]])
UPP=np.array([[.18,28.2],[.35,27.6],[.55,26.6],[.75,25.2],[.90,24.0],[1.0,23.2]])
class ArmField:
    def __init__(s,J): s.S,s.E,s.W=(np.asarray(J[k+'R'],float) for k in ('sh','el','wr'));s.H=np.asarray(J['haR'],float);s.uf=nz(s.W-s.E);s.uu=nz(s.E-s.S);s.lf,s.lu=ln(s.W-s.E),ln(s.E-s.S);s.fo=CubicSpline(FORE[:,0],FORE[:,1:]*1e-3);s.up=PchipInterpolator(UPP[:,0],UPP[:,1]*1e-3);b=s.H[:,1];s.fb=nz(b-s.uf*(b@s.uf));s.fc=nz(s.H[:,2]-s.uf*(s.H[:,2]@s.uf)-s.fb*(s.H[:,2]@s.fb))
    def arm(s,p):
        q=p-s.E;t=(q@s.uf)/s.lf;tc=np.clip(t,0,1.06);r=q-(tc*s.lf)[...,None]*s.uf;th=np.arctan2(r@s.fc,r@s.fb);d1=ln(r)-ring4(s.fo(tc),th);q=p-s.S;t=np.clip((q@s.uu)/s.lu,.12,1);d2=ln(q-(t*s.lu)[...,None]*s.uu)-s.up(np.maximum(t,.18));return smin(d1,d2,.012)
    def full(s,p,ps): return smin(s.arm(p),handsdf((p-s.W)@s.H,ps),.022)
    def fore(s,p): return ((p-s.E)@s.uf)/s.lf
    def grad(s,p,ps,e=4e-4): return nz(np.stack([s.full(p+np.eye(3)[k]*e,ps)-s.full(p-np.eye(3)[k]*e,ps) for k in range(3)],-1))
def armweights(s,p):
    """upper arm, forearm, turning forearm, hand over the way along the arm"""
    t=s.fore(p);m=nz(s.uu+s.uf);k=sm5(((p-s.E)@m+.036)/.072);h=ss(.915,1.120,t);tw=ss(.30,.84,t)*(1-h);W=np.zeros((len(p),NB));W[:,4]=np.clip(1-2*k,0,1);W[:,EL[0]]=1-np.abs(2*k-1);f=np.clip(2*k-1,0,1);W[:,6]=np.clip(f-h-tw,0,1);W[:,8]=tw;W[:,10]=h;return W/W.sum(1,keepdims=True)
def armtube(s,ps,nu=36,nr=30):
    """the arm up to the wrist as rings around the bones"""
    x=np.r_[np.linspace(-s.lu*.80,-.040,9)[:-1],np.linspace(-.040,.040,11)[:-1],np.linspace(.040,s.lf-.021,12)];k=ss(-.045,.045,x);C=np.where((x<0)[:,None],s.E+np.outer(x,s.uu),s.E+np.outer(x,s.uf))
    ax=nz(s.uu*(1-k)[:,None]+s.uf*k[:,None]);b=nz(s.fb-ax*(ax@s.fb)[:,None]);c=np.cross(b,ax);c*=np.sign((c@s.fc))[:,None];th=np.arange(nu)/nu*2*np.pi;D=b[:,None]*np.cos(th)[None,:,None]+c[:,None]*np.sin(th)[None,:,None];lo=np.full((len(x),nu),.004);hi=np.full((len(x),nu),.045)
    for _ in range(22): m=(lo+hi)/2;i=s.full(C[:,None]+D*m[...,None],ps)<0;lo=np.where(i,m,lo);hi=np.where(i,hi,m)
    V=(C[:,None]+D*lo[...,None]).reshape(-1,3);Q=quads(len(x),nu);N=s.grad(V,ps)
    if (vnq(V,Q)*N).sum()<0: Q=Q[:,::-1]
    return V,Q,N
def sew(A,B,ta,tb):   # strip of triangles between two closed loops of vertex numbers with their angles around the axis
    A,ta=A[np.argsort(ta)],np.sort(ta);B,tb=B[np.argsort(tb)],np.sort(tb);na,nb=len(A),len(B);j0=int(np.argmin(np.abs(tb-ta[0])));B=np.roll(B,-j0);tb=np.mod(np.roll(tb,-j0)-ta[0]+np.pi/nb,2*np.pi)+ta[0]-np.pi/nb;ea,eb=np.r_[ta,ta[0]+2*np.pi],np.r_[tb,tb[0]+2*np.pi];i=j=0;F=[]
    while i<na or j<nb:
        if j>=nb or (i<na and ea[i+1]<=eb[j+1]): F.append([A[i],A[(i+1)%na],B[j%nb]]);i+=1
        else: F.append([A[i%na],B[(j+1)%nb],B[j]]);j+=1
    return np.array(F)
def handmesh(s,ps,h=.0013,nmax=7000):
    """skin of the hand: polygonised finely, thinned out, put back onto the exact surface"""
    from skimage.measure import marching_cubes
    import bpy,view
    lo,hi=np.array([-.020,-.030,-.052]),np.array([.160,.070,.080]);n=np.ceil((hi-lo)/h).astype(int)+1;g=[lo[i]+np.arange(n[i])*h for i in range(3)];f=lambda q:s.full(q@s.H.T+s.W,ps)
    A=np.stack([f(np.stack(np.meshgrid(g[0][i:i+1],g[1],g[2],indexing='ij'),-1))[0] for i in range(n[0])]);v,t,_,_=marching_cubes(A.astype(np.float32),0,spacing=(h,)*3);v=v+lo;cut=-.0165;k=(v[t][:,:,0]>cut).any(1);t=t[k];u=np.unique(t);m=np.full(len(v),-1);m[u]=np.arange(len(u));v,t=v[u],m[t]
    o=view.mesh('hand',v,t);import bmesh;bm=bmesh.new();bm.from_mesh(o.data);bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],dist=1e-6,plane_co=(cut,0,0),plane_no=(-1,0,0),clear_outer=True);bm.to_mesh(o.data);bm.free();md=o.modifiers.new('d','DECIMATE');md.ratio=min(1,nmax/len(v));e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());me=e.to_mesh();me.calc_loop_triangles();v=np.array([x.co[:] for x in me.vertices]);t=np.array([x.vertices[:] for x in me.loop_triangles]);e.to_mesh_clear();bpy.data.objects.remove(o)
    P=v@s.H.T+s.W
    for _ in range(3): P=P-s.grad(P,ps)*np.clip(s.full(P,ps),-.0012,.0012)[:,None]
    N=s.grad(P,ps);nn=np.cross(P[t[:,1]]-P[t[:,0]],P[t[:,2]]-P[t[:,0]])
    if (nn*N[t].sum(1)).sum()<0: t=t[:,::-1]
    return P,t,N
# ---------------------------------------------------------------- finished parts for both sides
SKIN,WARM=np.array([0xf6,0xd6,0xc2])/255,np.array([0xee,0xa8,0x92])/255
tri=lambda Q:Q if Q.shape[1]==3 else np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]])
def side_of(p,s):
    """right part -> part of side s: mirrored, faces turned, bones of that side"""
    q={k:v for k,v in p.items()}
    if s=='R': w=p['w'];q['w']=np.zeros_like(w);q['w'][:,1:]=w[:,:-1]
    else:
        m=np.array([-1.,1,1]);q['v'],q['n'],q['f']=p['v']*m,p['n']*m,p['f'][:,::-1]
    return q
def tint(k): k=np.clip(k,0,1)[:,None];return SKIN*(1-k)+WARM*k
def legpart(J):
    g=leg(J);G=g['G'];p=lbs(G.mats(BEND,TOE),g['w4'],g['v']);b=rot([1.,0,0],-BEND/2)@np.array([0,-1.,0]);kc=b*.040;d=ln((p-kc)*[1,1,1]);d_=np.repeat(g['d'],g['nu']);u=np.tile(np.arange(g['nu'])/g['nu']*2*np.pi,g['nr'])
    warm=.34*np.exp(-(d/.030)**2)+.16*np.exp(-((d_-.055)/.03)**2)*(np.cos(u)<-.3)+.22*ss(.300,.336,d_)*(.55-.45*np.cos(u))+.10*ss(.29,.335,d_)
    return dict(v=g['v'],n=g['n'],f=tri(g['f']),w=g['w'],c=tint(warm),q=g['f']),g
def armpart(s,HP,k):
    V,Q,N=armtube(s,HP[k]);hv,ht,hn=handmesh(s,HP[k]);v=np.concatenate([V,hv]);n=np.concatenate([N,hn]);ht=ht+len(V);e=np.sort(np.concatenate([ht[:,[0,1]],ht[:,[1,2]],ht[:,[2,0]]]),1);u,c=np.unique(e,axis=0,return_counts=True);rim=np.unique(u[c==1]);ring=np.arange(len(V)-36,len(V));an=lambda i:np.arctan2((v[i]-s.E)@s.fc,(v[i]-s.E)@s.fb);z=sew(ring,rim,an(ring),an(rim));nn=np.cross(v[z[:,1]]-v[z[:,0]],v[z[:,2]]-v[z[:,0]]);bad=(nn*n[z].sum(1)).sum(1)<0;z[bad]=z[bad][:,::-1];print('seam',len(rim),'open edges',(c==1).sum(),'turned',bad.sum());f=np.concatenate([tri(Q),ht,z]);h=(v-s.W)@s.H;F,T=HP[k];g=lambda c,r:np.exp(-(ln(h-c)/r)**2);warm=.20*np.exp(-(ln(v-(s.E+nz(s.uu-s.uf)*.022))/.026)**2)
    for i,j in enumerate(F): warm=np.maximum(warm,np.maximum(.42*g(j[3],.0085),np.maximum(.20*g(j[1]-[0,.004,0],.0075),.17*g(j[0]-[0,.007,0],.0090))))
    warm=np.maximum(warm,np.maximum(.42*g(T[3],.010),.18*g(T[2],.010)));c=tint(warm);nail=np.zeros(len(v))
    # nails: a small oval on the back of each finger tip, paler and pinker, with a darker line where it meets the skin
    for j,r in [(f_,FRD[i,2:]) for i,f_ in enumerate(F)]+[(T,TRD[2:])]:
        a=nz(j[3]-j[2]);pr=nz(j[2]-j[1]);bk=nz(pr*(a@pr)*0+np.cross(np.cross(a,np.array([0,1.,0])*1.),a))*-1 if j is not T else nz(np.cross(np.cross(a,np.array([-.25,-.55,.80])),a));sd=np.cross(a,bk);o=j[3]+bk*r[1]*.75-a*.0010;q=h-o;x=(q@a)/.0058;y=(q@sd)/(r[1]*.86);m=np.abs(q@bk)<.0045;e=np.sqrt(x*x+y*y);nail=np.maximum(nail,np.where(m,ss(1.12,.86,e),0));c=c*(1-(.13*np.exp(-((e-1.02)/.13)**2)*m)[:,None])
    c=c*(1-nail[:,None])+np.array([.975,.800,.745])*nail[:,None];return dict(v=v,n=n,f=f,w=armweights(s,v),c=c,nail=nail)
def to18(w):   # for tools that know the 18 bones only: a half-way bone counts half for each neighbour
    o=w[:,:18].copy()
    for i in (0,1): o[:,[12+i,14+i]]+=w[:,[KN[i]]]/2;o[:,[4+i,6+i]]+=w[:,[EL[i]]]/2
    return o
