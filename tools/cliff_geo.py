"""Large-scale shape of the cliff shot (frames 409-692), shared by the bake scripts.
World frame: sea y=0, x right, n=-z north, 1 unit is about 2 m. The surveyed contours come from src/34_a_shape.js (tools/dump_cliff.cjs), the far promontories were measured in the clip.
coast(): the sea cliff as one sheet P[row,col] over (height, distance along the coast)."""
import numpy as np,json,os
from scipy.ndimage import gaussian_filter,gaussian_filter1d,map_coordinates
O=os.environ.get('OUT','.')+'/cliff/'
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
mix=lambda a,b,t:a+(b-a)*t
def lattice(seed,shape): return np.random.RandomState(seed).rand(*shape)
class Noise2:
    """tileable value noise with quintic interpolation, fbm on demand"""
    def __init__(s,seed,n=256): s.t=lattice(seed,(n,n));s.n=n
    def __call__(s,x,y):
        x=np.asarray(x,float);y=np.asarray(y,float);i=np.floor(x).astype(int);j=np.floor(y).astype(int);u=x-i;v=y-j;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10);n=s.n;t=s.t;i0=i%n;i1=(i+1)%n;j0=j%n;j1=(j+1)%n
        return (t[j0,i0]*(1-u)+t[j0,i1]*u)*(1-v)+(t[j1,i0]*(1-u)+t[j1,i1]*u)*v
    def fbm(s,x,y,o=5,g=.5,l=2.03):
        r=0;a=1.;k=0.
        for i in range(o): r=r+a*s(x+i*17.3,y+i*9.7);k+=a;a*=g;x=np.asarray(x)*l;y=np.asarray(y)*l
        return r/k
    def ridge(s,x,y,o=5,g=.5,l=2.03):
        r=0;a=1.;k=0.
        for i in range(o): r=r+a*(1-np.abs(2*s(x+i*17.3,y+i*9.7)-1));k+=a;a*=g;x=np.asarray(x)*l;y=np.asarray(y)*l
        return r/k
N1,N2,N3=Noise2(11),Noise2(12),Noise2(13)
def load():
    global SH
    SH=json.load(open(O+'shape.json'));return SH
def plateau(x,n):
    """height of the grassland: flat around the bay, a hillside behind it that ends high above the far promontory"""
    x=np.asarray(x,float);n=np.asarray(n,float)
    h=72+27*ss(60,170,n)+3*ss(200,330,n);rise=ss(330,575,n+.12*(x+60));h=h+rise*62-14*ss(-60,-520,x)*ss(250,60,n)
    h=h+(N1(x*.012+3,n*.012)-.5)*9+(N2(x*.035,n*.035)-.5)*3.0+(N3(x*.004,n*.004+5)-.5)*16*ss(500,900,n+abs(x)*.6)
    return h+4*ss(-300,-900,x)
# continuation of the contours towards the far promontories, for height 0 and height 100
FAR0=[(-20,397),(-17,418),(-26,436),(-62,474),(-104,518),(-116,546),(-92,566),(-22,592),(58,622),(82,642),(64,690),(-60,770),(-230,880)]
FAR1=[(-46,384),(-44,404),(-52,426),(-84,472),(-120,520),(-132,550),(-104,574),(-34,600),(38,628),(56,648),(38,696),(-84,776),(-250,888)]
def contours():
    out=[]
    for h,pl in SH['COAST']:
        a=[p for p in pl if p[1]<352];t=h/100.;far=[(mix(p[0],q[0],t),mix(p[1],q[1],t)) for p,q in zip(FAR0,FAR1)];out.append((h,np.array([(a[0][0]-60,a[0][1]-60)]+a+far,float)))
    return out
def dense(pl,step=1.):
    d=np.r_[0,np.cumsum(np.hypot(*np.diff(pl,axis=0).T))];s=np.arange(0,d[-1],step);return np.stack([np.interp(s,d,pl[:,k]) for k in(0,1)],1)
def smooth(pl,s):
    q=gaussian_filter1d(pl,s,axis=0,mode='nearest');q[0]=pl[0];q[-1]=pl[-1];return q
def sdfield(pl,X,Nn):
    """signed distance to a coast polyline (land side negative)"""
    from scipy.spatial import cKDTree
    d,_=cKDTree(pl).query(np.stack([X.ravel(),Nn.ravel()],1));import matplotlib.path as mp
    poly=np.r_[pl,[[-6000,pl[-1][1]],[-6000,pl[0][1]]]];ins=mp.Path(poly).contains_points(np.stack([X.ravel(),Nn.ravel()],1));return (np.where(ins,-1,1)*d).reshape(X.shape)
def coast(step=.8,rows=np.arange(-6,176,2.)):
    """returns P[r,c]=(x,n) for heights rows[r]; columns follow each other smoothly from row to row"""
    from skimage.measure import find_contours
    C=[(h,smooth(dense(pl,1.),3.5)) for h,pl in contours()];gx=np.arange(-430,130,2.);gn=np.arange(-170,900,2.);X,Nn=np.meshgrid(gx,gn);F=[sdfield(pl,X,Nn) for h,pl in C];H=[h for h,_ in C]
    def curve(y):
        if y<=0: f=F[0]+y*.55
        elif y>=100: f=F[-1]+(y-100)*.10
        else:
            k=max(i for i in range(len(H)-1) if H[i]<=y);t=(y-H[k])/(H[k+1]-H[k]);f=F[k]*(1-t)+F[k+1]*t
        L=max(find_contours(f,0),key=len);q=np.stack([gx[0]+L[:,1]*2,gn[0]+L[:,0]*2],1);return dense(q if q[0,1]<q[-1,1] else q[::-1],.5)
    R=[None]*len(rows);b=int(np.argmin(abs(rows-40)));c=curve(rows[b]);m=int(len(c)*.5/step);R[b]=c[np.linspace(0,len(c)-1,m).astype(int)]
    def follow(prev,c):
        # nearest point with monotone order, pulled gently towards even spacing
        D=np.r_[0,np.cumsum(np.hypot(*np.diff(c,axis=0).T))];i0=np.linspace(0,len(c)-1,m);o=[];from scipy.spatial import cKDTree;t=cKDTree(c)
        u=t.query(prev,k=1)[1].astype(float);u=np.maximum.accumulate(u)
        for _ in range(3): u=gaussian_filter1d(u,2.5,mode='nearest')
        w=np.gradient(u);w=np.clip(w,.35*w.mean(),2.6*w.mean());u2=np.cumsum(w);u2=(u2-u2[0])/(u2[-1]-u2[0])*(len(c)-1);u=.9*u+.1*u2;u=np.maximum.accumulate(u);u[0]=0;u[-1]=len(c)-1
        return np.stack([np.interp(u,np.arange(len(c)),c[:,k]) for k in(0,1)],1)
    for r in range(b+1,len(rows)): R[r]=follow(R[r-1],curve(rows[r]))
    for r in range(b-1,-1,-1): R[r]=follow(R[r+1],curve(rows[r]))
    return np.array(R),rows
