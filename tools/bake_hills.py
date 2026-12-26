"""Offline bakes for the hills shot K.   python3 tools/bake_hills.py sky [h]      -> assets/k_sky.webp
Sky: voxel cumulus (tools/bake_clouds.*) grown inside hand-traced outlines (tools/bake_hills_clouds.json: azimuth,elevation in degrees;
'veil' = any cloud at all, 'solid' = opaque white), lit by a high sun, over a measured clear-sky colour table. Needs numpy, scipy, cv2, PIL, gcc."""
import json, math, os, sys, time, numpy as np, cv2
from scipy import ndimage as ndi
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE);ASSETS=HERE+'/../assets/';WORK=os.environ.get('OUT','/tmp/hillbake').rstrip('/')+'/'
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
AZ=(-72.,84.);EL=(-1.,38.);PX=14.      # picture window in degrees, pixels per degree
# clear sky, display RGB by elevation, left (az<=0) and right (az>=42)
SL=np.array([[0,170,214,243],[1.5,165,213,243],[3,160,210,242],[5,147,204,241],[7,133,199,240],[9,112,190,240],[11,94,179,238],[13,84,171,234],[16,74,163,233],[19,66,153,229],[22,58,147,227],[26,52,138,226],[30,50,135,224],[38,48,133,222]],float)
SR=np.array([[0,170,218,246],[1.5,165,216,246],[3,162,215,246],[5,158,214,245],[7,143,206,246],[9,118,197,246],[11,109,193,245],[13,99,184,243],[16,86,173,238],[19,79,167,236],[22,74,164,234],[26,72,162,232],[30,71,161,232],[38,68,157,230]],float)
def clear(Az,El):
    t=st(0,42,Az)[...,None];f=lambda S:np.stack([np.interp(El,S[:,0],S[:,k+1]) for k in(0,1,2)],-1);return f(SL)*(1-t)+f(SR)*t
# ------------------------------------------------------------- outlines -> masks on a flat map, 1 unit = 1 degree
K=20;X0,X1,Y0,Y1=int(AZ[0])-2,int(AZ[1])+2,-3,40
def rast(p):m=np.zeros(((Y1-Y0)*K,(X1-X0)*K),np.uint8);q=np.stack([(p[:,0]-X0)*K,(Y1-p[:,1])*K],-1);cv2.fillPoly(m,[np.round(q*16).astype(np.int32)],255,cv2.LINE_AA,4);return m>127
def smooth(p):
    n=len(p);t=np.arange(n*8)/8;i=t.astype(int);f=(t-i)[:,None];a,b,c,d=[p[(i+k)%n] for k in(-1,0,1,2)];return .5*((2*b)+(-a+c)*f+(2*a-5*b+4*c-d)*f**2+(-a+3*b-3*c+d)*f**3)
def mask(d):
    q=lambda s:smooth(np.array([[float(v) for v in t.split(',')] for t in s.split()]));m=np.zeros(((Y1-Y0)*K,(X1-X0)*K),bool)
    for s in d['on']:m|=rast(q(s))
    for s in d['off']:m&=~rast(q(s))
    return m
def sdf2(m):return (cv2.distanceTransform(m.astype(np.uint8),cv2.DIST_L2,5)-cv2.distanceTransform((~m).astype(np.uint8),cv2.DIST_L2,5))/K
def at(img,x,y):return img[np.clip(((Y1-y)*K).astype(int),0,img.shape[0]-1),np.clip(((x-X0)*K).astype(int),0,img.shape[1]-1)]
def rough(mk,seed,r=(.12,.55),n=4.,gen=2,out=.5):
    """scalloped outline: circles sit on the edge of the mask, smaller ones on those; more of them on top than below"""
    R=np.random.default_rng(seed);m=mk.copy();r0,r1=r
    for q in range(gen):
        S=sdf2(m);yy,xx=np.nonzero(np.abs(S)<.05);per=len(yy)/K/2.2;c=int(per*n*(1.6**q));i=R.integers(0,len(yy),c);rad=r0+(r1-r0)*R.random(c)**2.2;gy,gx=np.gradient(cv2.GaussianBlur(S,(0,0),5));o=np.zeros(m.shape,np.uint8)
        for a,b,t in zip(xx[i],yy[i],rad):
            g=np.array([gx[b,a],gy[b,a]]);g/=np.hypot(*g)+1e-6;up=g[1]>.2                       # g points inwards; image y is down
            if not up and R.random()<.55:continue
            k=t*(1-R.random()*out*2);cv2.circle(o,(int((a+g[0]*k*K*.75)*8),int((b+g[1]*k*K*.75)*8)),int(t*K*8),255,-1,cv2.LINE_AA,3)
        m|=o>127;r0*=.5;r1*=.5
    return m
def pack(D,un,rmin,seed,cover=.55,rho=(.8,1.02),lim=12000):
    R=np.random.default_rng(seed);un=un.copy();out=[];yy,xx=np.mgrid[-200:201,-200:201];d2=xx*xx+yy*yy;h,w=D.shape
    lv=np.geomspace(max(D.max(),rmin*1.01),rmin,26)                                            # largest first, by size classes
    for a in lv:
        c=np.argwhere(un&(D>=a));R.shuffle(c)
        for y,x in c:
            if not un[y,x]:continue
            r=D[y,x]*R.uniform(*rho);out.append([X0+(x+.5)/K,Y1-(y+.5)/K,r]);q=int(r*K*cover)+1;y0,y1,x0,x1=max(0,y-q),min(h,y+q+1),max(0,x-q),min(w,x+q+1);un[y0:y1,x0:x1]&=d2[200+y0-y:200+y1-y,200+x0-x:200+x1-x]>(r*K*cover)**2
            if len(out)>=lim:return np.array(out)
    return np.array(out)
def sky(h=.1):
    import bake_clouds as B
    t0=time.time();log=lambda *a:print('%6.1f'%(time.time()-t0),*a,flush=True)
    d=json.load(open(HERE+'/bake_hills_clouds.json'));ms=rough(mask(d['solid']),4);mv=mask(d['veil'])|ms;mv=rough(mv,9,(.1,.4),2.,2,.6);S=sdf2(ms);V=sdf2(mv);log('masks',ms.mean(),mv.mean())
    R=np.random.default_rng(3);nz=lambda a:cv2.resize(R.random(a).astype(np.float32),S.shape[::-1],interpolation=cv2.INTER_CUBIC).clip(0,1)
    G=B.Grid([AZ[0]-1,-2,-3.1],[AZ[1]+1,EL[1]+1,3.1],h);log('grid',G.n,np.prod(G.n)/1e6)
    Rm=2.5;D=np.maximum(S,0);Dv=np.minimum(D*(1+.2*(nz((30,120))-.5)),Rm*.62*(.45+.9*nz((22,80))**1.4));c=pack(Dv,ms,.13,5);log('discs',len(c))
    q=np.clip(at(S,c[:,0],c[:,1]),0,Rm);H=np.sqrt(np.maximum(2*q*Rm-q*q,0));sp=[]
    for l in(1,-1,0):z=l*np.maximum(H-c[:,2],0)*(R.uniform(.15,1.08,len(c)) if l>0 else R.uniform(.5,1,len(c)))+R.normal(0,.1,len(c))*c[:,2];sp.append(np.stack([c[:,0],c[:,1],z,c[:,2]],-1))
    keep=lambda s:at(S,s[:,0],s[:,1])>s[:,3]-np.minimum(s[:,3]*.6,.2)
    s,sd=B.grow(G,np.concatenate(sp),[(16,.30,.58,.36,.18,-.75),(10,.30,.55,.36,.1,-.85)],7,keep,k=.06);log('spheres',len(s))
    den=B.density(G,sd,scale=1.05,amp=.15,oct=5,gain=.55,warp=.6,e0=.06,e1=.50,wisp=.30,wscale=1.9,seed=3.1,fine=.06,erode=.55);del sd;log('solid density')
    sun=B.unit([-.42,.80,.42]);sig=9.;T,J,Kk,C=B.light(G,den,sun,sig,3,6e6,4e6,view=(0,0,1),hg=.8,hgdep=.6);T2=G.new();B.L.sun_sweep(B.P(den),B.P(T2),B.P(G.g),B.P(B.dv(*sun)),B.cf(sig*.3));log('light')
    W=int((AZ[1]-AZ[0])*PX);Hh=int((EL[1]-EL[0])*PX);Dd=6000.;win=[math.degrees(math.atan(v/Dd)) for v in(AZ[0],AZ[1],EL[0],EL[1])]
    im=B.view(win,(W,Hh),[(G,den,T2,J,Kk,C,(1,0,0,-Dd,1),sig)],sun,ss=2,step=.8);im2=B.view(win,(W,Hh),[(G,den,T,J,Kk,C,(1,0,0,-Dd,1),sig)],sun,ss=2,step=.8);log('view')
    np.savez(WORK+'ksky.npz',V=V.astype(np.float32),S=sdf2(mask(d['solid'])).astype(np.float32),V0=sdf2(mask(d['veil'])).astype(np.float32),a=im[...,3],soft=im[...,0],ms=im[...,1],sk=im[...,2],hard=im2[...,0]);log('saved')
def fb(shape,cell,seed,octs=4,asp=2.2):
    """soft value noise on the picture, cell in degrees, stretched sideways"""
    R=np.random.default_rng(seed);o=np.zeros(shape,np.float32);g=1.;t=0
    for i in range(octs):
        c=cell*PX/2**i;n=R.random((int(shape[0]/c)+4,int(shape[1]/c/asp)+4)).astype(np.float32);o+=g*cv2.resize(n,shape[::-1],interpolation=cv2.INTER_CUBIC);t+=g;g*=.55
    return o/t
def runs(m):
    """for every pixel of a mask: 0 at the top of its cloud .. 1 at the bottom, soft from column to column"""
    H,W=m.shape;u=np.zeros(m.shape,np.float32);d=u.copy();r=np.zeros(W,np.float32)
    for y in range(H):r=(r+1)*m[y];u[y]=r
    r=r*0
    for y in range(H-1,-1,-1):r=(r+1)*m[y];d[y]=r
    t=u/np.maximum(u+d,1);w=m.astype(np.float32)+1e-4;sz=ndi.gaussian_filter((u+d)*m,(.1*PX,.5*PX))/ndi.gaussian_filter(w,(.1*PX,.5*PX));return ndi.gaussian_filter(t*w,(.12*PX,.45*PX))/ndi.gaussian_filter(w,(.12*PX,.45*PX)),sz/PX
def skycomp():
    """light -> display colours, over the clear sky: crisp sunlit tops, lower halves running out into pale blue haze"""
    q=np.load(WORK+'ksky.npz');a=np.clip(q['a'],0,1);G_=lambda v,s:ndi.gaussian_filter(v,s*PX);un=lambda k,s:G_(q[k],s)/np.maximum(G_(a,s),1e-3);H,W=a.shape;az=AZ[0]+(np.arange(W)+.5)/PX;el=EL[1]-(np.arange(H)+.5)/PX;Az,El=np.meshgrid(az,el);sk=clear(Az,El)
    n1=lambda v:np.clip((v-np.percentile(v[a>.9],3))/(np.percentile(v[a>.9],97)-np.percentile(v[a>.9],3)),0,1.2)
    F=.42*n1(un('soft',.05))+.30*n1(un('ms',.05))+.22*n1(un('sk',.05))+.10*n1(un('hard',.04));B=.45*n1(un('soft',.5))+.32*n1(un('ms',.45))+.23*n1(un('sk',.45))
    fl=lambda k:cv2.remap(q[k],((Az-X0)*K).astype(np.float32),((Y1-El)*K).astype(np.float32),cv2.INTER_LINEAR);n=fb(a.shape,3.2,5);m=fb(a.shape,1.1,6,4,1.6);low=st(10,5,El);nn=(m-.5)*1.3+(n-.5)*.5
    V=G_(fl('V0'),.06)+nn*.35;S=G_(fl('S'),.06)+nn*.35;tS,zS=runs(S>-.05);tV,zV=runs(V>0);t=np.clip(.62*tS+.38*tV+.22*(m-.5),0,1)
    L=.40*F+.60*B;L=L*(1.12-.62*t**1.25)+.10*(1-t)
    # opacity: steep above, long and soft below; the shaded underside is thinner and bluer
    dn=st(.30,1.,t);wd=.10+1.15*dn*np.clip(zS/3.5,.25,1);sa=a*st(-.06,1.,S/wd)*(1-.55*dn*st(.4,1.6,zS))
    e=.24+.42*np.clip(V/(V-np.minimum(S,0)+1e-3),0,1);pl=st(.5,1.5,np.minimum(V,-S));e=e+(.37+.10*low-e)*pl;av=np.where(V<0,.24*st(-.7,0,V)**1.5,np.where(S<0,e,.66+.30*st(0,.6,S)*(1-.6*dn)))*(1+.38*nn)*(1-.35*st(.6,1.,tV)*(1-low))
    lb=st(9.5,6,El)*st(.5,2.6,El);nb=fb(a.shape,1.3,21,4,5.)*.6+fb(a.shape,.6,22,3,4.)*.4;av=np.clip(av+lb*(.55*(nb-.47)+.10),0,.97);av=G_(av,.10)
    c0,c1,c2,c3=np.array([172,206,240.]),np.array([212,226,247.]),np.array([240,239,252.]),np.array([254,250,255.]);r=lambda x,y,v:st(x,y,v)[...,None];c=c0+(c1-c0)*r(.02,.24,L);c=c+(c2-c)*r(.20,.46,L);c=c+(c3-c)*r(.40,.80,L)
    hz=st(9,0,El)[...,None]*.4;c=c*(1-hz)+np.array([224,239,251.])*hz
    sb=np.stack([ndi.gaussian_filter(v,(.10*PX,.55*PX)) for v in(sa,sa*c[...,0],sa*c[...,1],sa*c[...,2])],-1);w=(low*.65)[...,None];c=c*(1-w)+sb[...,1:]/np.maximum(sb[...,:1],1e-3)*w;sa=sa*(1-w[...,0])+sb[...,0]*w[...,0]*np.clip(.72+1.2*(nb-.4),0,1)
    vc=np.array([247,250,250.])-np.array([14,0,12.])*(1-av[...,None])-(np.array([34,14,2.])*st(.35,1.,tV)[...,None]*(1-.6*low[...,None]));o=sk*(1-av[...,None])+vc*av[...,None]
    o=o*(1-sa[...,None])+c*sa[...,None];o=np.clip(billow(np.clip(o,0,255))+.5,0,255).astype(np.uint8);Image.fromarray(o).save(ASSETS+'k_sky.webp',quality=90,method=6);print(o.shape,os.path.getsize(ASSETS+'k_sky.webp'));return o
def lumps(Az,El,cell,seed,jit=.9):
    """round heads: 1 in the middle of a lump .. 0 in the creases between them; cell = their distance in degrees"""
    from scipy.spatial import cKDTree
    R=np.random.default_rng(seed);nx,ny=int((AZ[1]-AZ[0])/cell)+5,int((EL[1]-EL[0])/cell)+5;g=np.stack(np.meshgrid(np.arange(nx),np.arange(ny)),-1).reshape(-1,2).astype(float)
    p=(g-2+.5+(R.random(g.shape)-.5)*jit)*cell+[AZ[0],EL[0]];d=cKDTree(p).query(np.stack([Az.ravel(),El.ravel()],-1).astype(np.float32),workers=1)[0].reshape(Az.shape);return np.clip(1-(d/cell/.78)**2,0,1)
def billow(o):
    """last touch on the finished sky: the soft bodies become heads of many sizes with firm rims, light on their upper left, pale blue shade in the creases and below, and no bright veil around them"""
    H,W=o.shape[:2];az=AZ[0]+(np.arange(W)+.5)/PX;el=EL[1]-(np.arange(H)+.5)/PX;Az,El=np.meshgrid(az,el);sk=clear(Az,El);o=o.astype(float);white=np.array([252,250,255.]);G_=lambda v,s:ndi.gaussian_filter(v,s*PX)
    k=white-sk;a=np.clip(((o-sk)*k).sum(-1)/(k*k).sum(-1),0,1)                                    # cover of the soft picture
    low=st(13,3,El);wx=(fb((H,W),1.5,71,5,1.)-.5)*1.5;wy=(fb((H,W),1.5,72,5,1.)-.5)*1.5;f=1-.45*low       # smaller heads towards the horizon
    big=0;fine=0
    for i,(c,w) in enumerate(((2.6,.55),(1.3,.75),(.65,.55),(.33,.5),(.17,.32))):
        d=.9-.12*i;l=lumps(Az+wx*d,El+wy*d,c,80+i)*(1-low)+lumps(Az+wx*d,El+wy*d,c*.6,90+i)*low
        if i<3:big=big+w*l/1.85
        else:fine=fine+w*l/.82
    e=G_(a,.16);b=.80*big+.20*fine;core=e+(b-.50)*.55*st(.06,.45,e)+.05;t,z=runs(core>.60);dn=st(.45,1.,t)*st(.25,1.4,z)     # dn: underside of a body, runs out softly
    A=st(.55,.71,core)*(1-dn)+st(.46,1.0,core+.10*(fine-.5))*dn;S=np.clip(ndi.distance_transform_edt(core>.62)/PX,0,2.2)
    h=G_(.95*np.sqrt(S*(4.4-S))+1.15*big+.10*fine,.075);gy,gx=np.gradient(h);gx,gy=gx*PX*.34,-gy*PX*.34;lit=(.42*gx-.72*gy+.55)/np.sqrt(1+gx*gx+gy*gy);lb=st(9.5,6,El)*st(.3,2.4,El)    # normal (-gx,-gy,1), light from the upper left and in front
    cre=G_(big,.06)-G_(big,.55);L=.60+.50*(G_(lit,.03)-.50)+.85*cre+.10*(fine-.5)+.55*(fb((H,W),1.7,76,4,1.3)-.56)-.40*st(.25,.95,t)*st(.3,1.5,z)
    c0,c1,c2=np.array([158,192,234.]),np.array([210,225,247.]),np.array([251,250,255.]);r=lambda x,y,v:st(x,y,v)[...,None];c=c0+(c1-c0)*r(.05,.36,L);c=c+(c2-c)*r(.28,.60,L);hz=(st(9,0,El)*.45)[...,None];c=c*(1-hz)+np.array([222,238,251.])*hz
    # thin cover between the bodies: pale blue, in soft lumps, never brighter than they are
    sm=fb((H,W),2.4,75,6,1.7);v=st(.04,.72,G_(a,.12)+((sm-.5)*1.3+(big-.5)*.10)*st(.02,.3,e))*(.62+.9*(sm-.5))*(1-.10*low);v=np.clip(v+lb*(1.6*(fb((H,W),1.2,77,5,2.6)-.52)+.05),0,.85);vc=sk+(np.array([222,237,251.])-sk)*.90;o=sk+(vc-sk)*v[...,None];o=o+(c-o)*A[...,None]
    return np.clip(o,0,255)
if __name__=='__main__':
    c=sys.argv[1]
    if c=='sky':sky(float(sys.argv[2]) if len(sys.argv)>2 else .085);skycomp()
    if c=='skycomp':skycomp()
