"""Offline bakery of the clouds in the sky shots (A and G; the voxel library also serves H and N).
usage: bake_sky.py [part ...]      parts: lib tower hero far band bank   (default: all; about ten minutes on two threads)
       tower and hero are the first version: run bake_billow.py afterwards, it draws the cards that are in use now
 lib    six voxel clouds with traced light                          -> assets/sky_vd.webp (density), sky_vl.webp (sun, scattered sun, sky)
 tower  the two great towers beside the sun                         -> assets/sky_tow.webp
 hero   the cumuli that pass on the left                            -> assets/sky_cL.webp, sky_cN.webp, sky_cM.webp
 far    the far cloud deck up to the horizon                        -> assets/sky_far.webp
 band   cloud streets, a feathery patch, islands in the haze        -> assets/sky_band.webp
 bank   the long bank on the right with its leaning turret          -> assets/sky_bank.webp
Every picture card holds one light value and an opacity; the page colours the light through a ramp, so a card can be lit anew.
Outlines were measured in the clip and are kept as numbers in landmarks/sky.json (towers in degrees round azimuth 15, cumuli in card
units); everything inside them is grown, lit and graded here. Work files go to $OUT (default /tmp/cloudbake), pictures to $ASSETS."""
import sys,time,math,json,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from bake_clouds import *
import cv2,scipy.ndimage as ndi
from PIL import Image
ASSETS=os.environ.get('ASSETS',HERE+'/../assets')+'/';TMP=WORK+'/';DATA=json.load(open(HERE+'/landmarks/sky.json'))
st=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def zoom(rng,ny,nx,H,W):return ndi.zoom(rng.random((ny,nx)),(H/ny,W/nx),order=3)[:H,:W]
def save(n,l,a,q=80):
    """card: light in rgb, opacity in alpha; the light runs on under transparent pixels so that filtering stays clean"""
    ix=ndi.distance_transform_edt(a<.5,return_distances=False,return_indices=True);f=np.where(a>.5,l,l[ix[0],ix[1]]);f=np.where(a>.5,f,ndi.gaussian_filter(f,2));g=(np.clip(f,0,1)*255).round().astype(np.uint8)
    im=np.dstack([g,g,g,(np.clip(a,0,1)*255).round().astype(np.uint8)])[::-1];Image.fromarray(im,'RGBA').save(ASSETS+n+'.webp',quality=q,alpha_quality=80,method=6,exact=True);print(n,im.shape,os.path.getsize(ASSETS+n+'.webp')//1024,'KB')

# ---------------------------------------------------------------- voxel library
def footprint(R,lx,lz,n):
    c=[]
    for i in range(n):a=R.random()*6.283;q=R.random()**.55*.72;c.append((math.cos(a)*q*lx,math.sin(a)*q*lz,(.22+.30*R.random())*min(lx,lz)*(1.25 if q<.35 else 1)))
    return np.array(c)
def cumulus(seed,lx=1.,lz=.75,h=.6,nt=5,n=150,rs=(.10,.30),flat=.25,power=1.4):
    """first spheres of a cumulus with a flat base at y=0: turrets over an irregular footprint"""
    R=np.random.default_rng(seed);F=footprint(R,lx,lz,9);t=[(*F[R.integers(len(F)),:2],R.uniform(.45,1.),R.uniform(.16,.34)*min(lx,lz)) for _ in range(nt)];o=[]
    while len(o)<n:
        f=F[R.integers(len(F))];a=R.random()*6.283;q=R.random()**.5;x=f[0]+math.cos(a)*q*f[2];z=f[1]+math.sin(a)*q*f[2]
        e=max((1-((x-g[0])**2+(z-g[1])**2)/g[2]**2) for g in F);e=min(1,max(0,e))**.5
        top=h*(flat*e+(1-flat)*max(tt[2]*math.exp(-(((x-tt[0])**2+(z-tt[1])**2)/tt[3]**2)) for tt in t)*(.35+.65*e));top=max(top,.05*h)
        y=top*R.random()**(1/power);r=(rs[0]+(rs[1]-rs[0])*R.random())*min(1.,h*1.4)*(1-.45*y/h);y=min(y,max(top-r*.6,0.02));o.append((x,y,z,r))
    return np.array(o)
LV=[(20,.32,.58,.36,.22,-.35),(18,.30,.55,.36,.12,-.55),(12,.32,.55,.34,.05,-.8)]
SPEC={
 'cu1':(dict(seed=11,lx=1.0,lz=.8,h=.62,nt=6,n=150),dict(scale=.17,amp=.028,e0=.016,e1=.12,wisp=.16,wscale=.5,basey=-.03,basef=.12,fine=.012)),
 'cu2':(dict(seed=23,lx=1.0,lz=.95,h=.85,nt=4,n=170,rs=(.12,.34)),dict(scale=.2,amp=.034,e0=.016,e1=.12,wisp=.10,wscale=.5,basey=-.03,basef=.14,fine=.012)),
 'bank':(dict(seed=37,lx=1.05,lz=.55,h=.40,nt=9,n=190,rs=(.09,.22),flat=.45),dict(scale=.15,amp=.03,e0=.018,e1=.16,wisp=.30,wscale=.45,basey=-.03,basef=.12,fine=.014)),
 'frac':(dict(seed=41,lx=1.0,lz=.8,h=.34,nt=9,n=110,rs=(.06,.17),flat=.2),dict(scale=.13,amp=.034,e0=.02,e1=.20,wisp=.62,wscale=.35,basey=-.05,basef=.10,fine=.02,erode=.9)),
 'strat':(dict(seed=53,lx=1.05,lz=.9,h=.24,nt=14,n=240,rs=(.08,.17),flat=.6),dict(scale=.16,amp=.04,e0=.03,e1=.22,wisp=.55,wscale=.5,basey=-.04,basef=.10,fine=.02,erode=.8)),
 'wall':(dict(seed=67,lx=1.0,lz=.8,h=1.0,nt=7,n=230,rs=(.13,.32),flat=.45),dict(scale=.22,amp=.04,e0=.02,e1=.18,wisp=.22,wscale=.6,basey=-.05,basef=.18,fine=.014)),
}
H0={'cu1':.62,'cu2':.85,'bank':.40,'frac':.34,'strat':.24}   # height of each kind at size 1
def make(name,h=.0165,sun=azel(0,20),sig=34.):
    g,d=SPEC[name];s=cumulus(**g);G=Grid(np.array([-1.3,-.08,-1.12]),np.array([1.3,g['h']*1.25+.12,1.12]),h);S,sd=grow(G,s,LV,g['seed']);den=density(G,sd,seed=g['seed']*.37,oct=4,gain=.55,warp=.5,**d)
    T,J,K,C=light(G,den,sun,sig,3,5e6,3e6);T2=G.new();L.sun_sweep(P(den),P(T2),P(G.g),P(dv(*sun)),cf(sig*.35));return G,den,T2,J,K,C,sig
def part_lib():
    """two atlas pictures: slices along z in a 16 x 7 grid, the six volumes stacked along y"""
    NX,NZ=128,112;YS={'cu1':48,'cu2':64,'bank':40,'frac':32,'strat':32,'wall':72};D=[];Lt=[]
    def regrid(G,v,lo,hs,n,out=0.):z,y,x=np.meshgrid(*[lo[i]+(np.arange(n[i])+.5)*hs for i in(2,1,0)],indexing='ij');return sample(G,v,np.stack([x,y,z],-1).reshape(-1,3),out).reshape(n[2],n[1],n[0])
    for n,ny in YS.items():
        G,den,T,J,K,C,sig=make(n,h=.0135);hs=2.6/NX;lo=np.array([-1.3,-.08,-1.12-(NZ*hs-2.24)/2]);n3=(NX,ny,NZ);b=ndi.gaussian_filter
        d=regrid(G,b(den,.55),lo,hs,n3);tt=regrid(G,b(T,.8),lo,hs,n3,1);j=regrid(C,J,lo,hs,n3);k=regrid(C,K,lo,hs,n3,1)
        for ax,m in((0,2),(1,1),(2,2)):s=[slice(None)]*3;s[ax]=slice(0,m);d[tuple(s)]=0;s[ax]=slice(-m,None);d[tuple(s)]=0   # empty rim
        w=np.clip(d*4,0,1)+1e-4;ks=((1.5,1),(4,.1),(12,.01));fill=lambda v:np.where(d>.05,v,sum(b(v*w,s)*c for s,c in ks)/sum(b(w,s)*c for s,c in ks))
        D.append(d);Lt.append(np.stack([fill(tt),np.clip(fill(j)*9,0,1),np.clip(fill(k),0,1)],-1));print('lib',n,n3)
    D=np.concatenate(D,1);Lt=np.concatenate(Lt,1);H=D.shape[1];cols=16;rows=NZ//cols;ad=np.zeros((rows*H,cols*NX),np.uint8);al=np.zeros((rows*H,cols*NX,3),np.uint8)
    for z in range(NZ):r,c=divmod(z,cols);s=np.s_[r*H:(r+1)*H,c*NX:(c+1)*NX];ad[s]=np.round(D[z]*255);al[s]=np.round(Lt[z].clip(0,1)*255)
    Image.fromarray(ad).save(ASSETS+'sky_vd.webp',quality=70,method=6);Image.fromarray(al).save(ASSETS+'sky_vl.webp',quality=70,method=6)

# ---------------------------------------------------------------- clouds inflated from an outline
K=24;X0,X1,Y0,Y1=-17,18,-1,20;PX=28   # mask pixels and card pixels per unit; 1 unit = 1 degree at the centre of the card (distance 57.3)
def rast(p):p=np.asarray(p,float);m=np.zeros(((Y1-Y0)*K,(X1-X0)*K),np.uint8);q=np.stack([(p[:,0]-X0)*K,(Y1-p[:,1])*K],-1);cv2.fillPoly(m,[np.round(q*16).astype(np.int32)],255,cv2.LINE_AA,4);return m>127
def smooth(p):
    p=np.asarray(p,float);n=len(p);t=np.arange(n*8)/8;i=t.astype(int);f=(t-i)[:,None];a,b,c,d=[p[(i+k)%n] for k in(-1,0,1,2)];return .5*((2*b)+(-a+c)*f+(2*a-5*b+4*c-d)*f**2+(-a+3*b-3*c+d)*f**3)
def sdf2(m):return (cv2.distanceTransform(m.astype(np.uint8),cv2.DIST_L2,5)-cv2.distanceTransform((~m).astype(np.uint8),cv2.DIST_L2,5))/K
def at(img,x,y):return img[np.clip(((Y1-y)*K).astype(int),0,img.shape[0]-1),np.clip(((x-X0)*K).astype(int),0,img.shape[1]-1)]
def pack(m,rmin,seed,cover=.62,rho=(.8,1.02),rmax=9.):
    R=np.random.default_rng(seed);D=np.maximum(sdf2(m),0);nz=lambda a:cv2.resize(R.random(a).astype(np.float32),D.shape[::-1],interpolation=cv2.INTER_CUBIC).clip(0,1);D=np.minimum(D*(1+.12*(nz((22,36))-.5)),rmax*(.55+.9*nz((14,22))**1.5));un=m.copy();out=[];yy,xx=np.mgrid[0:m.shape[0],0:m.shape[1]]
    while len(out)<2500:
        q=np.where(un,D,0);i=int(q.argmax());y,x=divmod(i,m.shape[1]);r=q.flat[i]
        if r<rmin:break
        r=r*R.uniform(*rho);out.append([X0+(x+.5)/K,Y1-(y+.5)/K,r]);R2=int(r*K*cover)+1;s=np.s_[max(0,y-R2):y+R2+1,max(0,x-R2):x+R2+1];un[s]&=((xx[s]-x)**2+(yy[s]-y)**2)>(r*K*cover)**2
    return np.array(out)
def inflate(c,m,Rm,z0,seed,layers=(1,-1,0),vary=.15):
    """circles -> spheres: half thickness follows the distance to the outline with a round profile"""
    R=np.random.default_rng(seed);D=np.clip(at(sdf2(m),c[:,0],c[:,1]),0,Rm);H=np.sqrt(np.maximum(2*D*Rm-D*D,0));o=[]
    for l in layers:z=z0+l*np.maximum(H-c[:,2],0)*(R.uniform(vary,1.08,len(c)) if l>0 else R.uniform(.5,1.,len(c)))+R.normal(0,.10,len(c))*c[:,2];k=(57.3-z)/57.3;o.append(np.stack([c[:,0]*k,c[:,1]*k,z,c[:,2]],-1))
    return np.concatenate(o)
def keeper(m,slack):
    S=sdf2(m)
    def k(c):f=57.3/(57.3-c[:,2]);return at(S,c[:,0]*f,c[:,1]*f)>c[:,3]-np.minimum(c[:,3]*slack,.16)
    return k
def beads(sd,z0,n,r0,r1,seed,ymin):
    """small spheres along the outline"""
    R=np.random.default_rng(seed);yy,xx=np.nonzero(np.abs(sd)<.06)
    if not len(yy):return np.zeros((0,4))
    i=R.integers(0,len(yy),n);r=r0+(r1-r0)*R.random(n)**2.2;gy,gx=np.gradient(cv2.GaussianBlur(sd,(0,0),4));g=np.stack([gx[yy[i],xx[i]],-gy[yy[i],xx[i]]],-1);g/=np.linalg.norm(g,axis=1)[:,None]+1e-6;q=np.stack([X0+(xx[i]+.5)/K,Y1-(yy[i]+.5)/K],-1)+g*r[:,None]*R.uniform(.15,.95,n)[:,None];z=z0+R.normal(0,.35,n);k=(57.3-z)/57.3;return np.stack([q[:,0]*k,q[:,1]*k,z,r],-1)[q[:,1]>ymin]
def lobes(S,z0,Rm,n,r0,r1,seed):
    """heads on the side that faces the camera"""
    R=np.random.default_rng(seed);o=[];t=0
    while len(o)<n and t<n*80:
        t+=1;x=R.uniform(X0,X1);y=R.uniform(Y0,Y1);d=at(S,np.array([x]),np.array([y]))[0];r=r0+(r1-r0)*R.random()**1.4
        if d<r*.75 or any(math.hypot(x-a[0],y-a[1])<.6*(r+a[3]) for a in o):continue
        D=min(d,Rm);H=math.sqrt(max(2*D*Rm-D*D,0));o.append((x,y,z0+H-r*R.uniform(.2,.6),r))
    return np.array([[x*(57.3-z)/57.3,y*(57.3-z)/57.3,z,r] for x,y,z,r in o]) if o else np.zeros((0,4))
def rough(mk,seed,r=(.22,.75),n=5.,gen=2,out=.45):
    """scalloped outline: circles sit on the edge of the mask, smaller ones on those"""
    R=np.random.default_rng(seed);m=mk.copy();r0,r1=r
    for q in range(gen):
        S=sdf2(m);yy,xx=np.nonzero(np.abs(S)<.045);per=len(yy)/K/2.2;c=int(per*n*(1.6**q));i=R.integers(0,len(yy),c);rad=r0+(r1-r0)*R.random(c)**1.8;gy,gx=np.gradient(cv2.GaussianBlur(S,(0,0),5));o=np.zeros(m.shape,np.uint8)
        for a,b,t in zip(xx[i],yy[i],rad):g=np.array([gx[b,a],gy[b,a]]);g/=np.hypot(*g)+1e-6;k=t*(1-R.random()*out*2);cv2.circle(o,(int((a+g[0]*k*K*.75)*8),int((b+g[1]*k*K*.75)*8)),int(t*K*8),255,-1,cv2.LINE_AA,3)
        m|=o>127;r0*=.5;r1*=.5
    return m
def layer(mk,win,size,Rm=2.6,seed=1,rmin=.16,bead=(.09,.38,1.),lob=(26,.6,1.9),slack=.45,h=.085,sdir=(-80,34),back=(-22,24),base=None,wisp=.12,amp=.13,scale=.8,ro=None,ph=6e6,sig=9.):
    """voxel cumulus grown inside an outline -> picture with opacity, light from behind, relief, scattered light, sky light"""
    if ro:mk=rough(mk,seed+3,**ro)
    S=sdf2(mk);yy,xx=np.nonzero(mk);x0,x1=X0+xx.min()/K,X0+xx.max()/K;y0,y1=Y1-yy.max()/K,Y1-yy.min()/K;G=Grid([x0-.8,y0-.6,-Rm-1.6],[x1+.8,y1+.8,Rm+1.8],h);per=(np.abs(S)<.03).sum()/K
    c=pack(mk,rmin,seed,.55,rmax=Rm*.62);s=np.concatenate([beads(S,0.,int(per*14*bead[2]),bead[0],bead[1],seed+90,-9),inflate(c,mk,Rm,0.,seed,(1,-1,0),.15),lobes(S,0.,Rm,*lob,seed+50)])
    s,_=grow(G,s,[(26,.30,.58,.38,.12,-.75),(20,.30,.55,.38,.08,-.85),(12,.32,.55,.35,.05,-1)],seed,keeper(mk,slack),k=.05);sd=raster(G,s,.05)
    den=density(G,sd,scale=scale,amp=amp,oct=5,gain=.55,warp=.6,e0=.05,e1=.45,wisp=wisp,wscale=2.2,seed=seed*1.3,basey=base[0] if base else -99,basef=base[1] if base else 0,fine=.05,erode=.5);del sd
    C=G.coarse(3);cd=C.new();L.down(P(den),P(G.g),3,P(cd));bk=azel(*back);sl=azel(*sdir);pl=(1,0,0,-57.3,1);Kk=C.new();L.photons(P(cd),P(Kk),P(C.g),1,P(dv(*bk)),None,cf(sig),cf(.7),int(ph*.7),seed+7,cf(0))
    J=C.new();L.photons(P(cd),P(J),P(C.g),0,P(dv(*sl)),P(dv(0,-.12,1)),cf(5.),cf(.7),int(ph),4,cf(.4));T=G.new();L.sun_sweep(P(den),P(T),P(G.g),P(dv(*bk)),cf(2.6));T2=G.new();L.sun_sweep(P(den),P(T2),P(G.g),P(dv(*sl)),cf(4.))
    a=view(win,size,[(G,den,T,J,Kk,C,pl,sig)],bk,ss=2,hg=(.75,-.1,.85));b=view(win,size,[(G,den,T2,J,Kk,C,pl,sig)],sl,ss=1,hg=(.5,-.2,.7));A=np.maximum(a[...,3],1e-3)
    print('layer',seed,G.n,'spheres',len(s));return np.stack([a[...,3],a[...,0]/A,b[...,0]/np.maximum(b[...,3],1e-3),a[...,1]/A,a[...,2]/A],-1)
def shade(o,win,sun,q0=dict()):
    """light 0..1 of one layer; sun: its place in the same window"""
    q=dict(w0=.16,w1=1.15,lo=.55,body=.30,sb=.30,kb=.45,rim=.55,edge=.8,top=.35,bl=.46,bm=.20,bf=.17,fi=1.);q.update(q0);H,W=o.shape[:2];A=o[...,0];yy,xx=np.mgrid[0:H,0:W];AZ=win[0]+(xx+.5)/W*(win[1]-win[0]);EL=win[3]-(yy+.5)/H*(win[3]-win[2]);pd=W/(win[1]-win[0])
    g=lambda v,s:ndi.gaussian_filter(v,s*pd);wA=lambda v,s:g(v*A,s)/np.maximum(g(A,s),1e-3);d=ndi.distance_transform_edt(A>.5)/pd
    ds=g(np.minimum(d,2.5)-np.minimum(ndi.distance_transform_edt(A<=.5)/pd,2.5),.45);gy,gx=np.gradient(ds);n=np.hypot(gx,gy)+1e-6;nx,ny=-gx/n,gy/n;sx,sy=sun[0]-AZ,sun[1]-EL;r=np.hypot(sx,sy)+1e-3;c=(nx*sx+ny*sy)/r;sat=lambda x:np.clip(x,0,1)
    face=st(-.45,.95,c+q['top']*ny);near=np.exp(-(r/16)**1.5);w=q['w0']+(q['w1']-q['w0'])*face**1.5*(.55+.6*near);D,T2,M,Kk=[o[...,i] for i in(1,2,3,4)];n1=lambda v:sat((v-np.percentile(v[A>.9],3))/(np.percentile(v[A>.9],97)-np.percentile(v[A>.9],3)));T2=n1(T2);Kk=n1(Kk);M=n1(M)
    rh=T2*.75+M*.25;b0,b1,b2=wA(rh,.035),wA(rh,.22),wA(rh,1.3);eq=lambda a,s:a/np.sqrt(g(a*a*A,s)/np.maximum(g(A,s),1e-3)+.004);rf=np.clip(eq(b0-b1,1.2),-2,2);rm=np.clip(eq(b1-b2,2.5),-2,2);kl=wA(Kk,q['lo']*.8);kf=wA(Kk,.05);e=np.exp(-d/q['edge']);band=np.exp(-np.maximum(d-.05,0)/w)*(.30+.85*face)
    return sat(q['body']+q['kb']*(kl-.5)*(1-e)+q['kb']*(kf-.5)*e+q['sb']*rm*(.16+.10*near)+q['fi']*rf*(.018+.05*e)+band*(q['bl']+q['bm']*rm+q['bf']*rf)+q['rim']*sat(D*.5)*(.4+.6*face)*np.exp(-d/.22)+.10*near),d
def local(l,a,k1,k2,s2,kf):
    """local contrast at the sizes the picture shows"""
    A=np.maximum(a,1e-3);g=lambda v,s:ndi.gaussian_filter(v*a,s*PX)/np.maximum(ndi.gaussian_filter(a,s*PX),1e-3);b0,b1,b2=g(l,.05),g(l,.22),g(l,s2);return np.clip(b2+(b1-b2)*(1+k2)+(b0-b1)*(1+k1)+(l-b0)*kf,0,1)

def part_tower():
    win=(-17,18,-1,20);SZ=(35*PX,21*PX);W,H=SZ;WIN=(-2,33,-1,20);sun=(0,16.2);m={k:np.any([rast(p) for p in v],0) for k,v in DATA['tower'].items()}
    ro=dict(r=(.12,.42),n=2.4,gen=2,out=.5);spec=dict(frill=dict(Rm=.9,seed=11,rmin=.10,bead=(.07,.26,1.3),lob=(10,.25,.6),h=.06,slack=.6,wisp=.25),low=dict(Rm=1.2,seed=12,rmin=.12,bead=(.08,.30,1.2),lob=(8,.3,.8),h=.065,slack=.5,base=(4.2,1.6)),inner=dict(Rm=1.5,seed=13,rmin=.12,bead=(.07,.30,1.1),lob=(10,.3,1.0),h=.065,slack=.5),second=dict(Rm=2.4,seed=14,rmin=.14,bead=(.08,.34,1.1),lob=(20,.4,1.5),h=.08,slack=.5,base=(2.4,1.8)),main=dict(Rm=3.4,seed=15,rmin=.15,bead=(.09,.40,1.1),lob=(26,.7,2.1),h=.085,slack=.5,base=(2.4,1.8)))
    look=dict(main=dict(w1=1.8,w0=.14,body=.33,bm=.24,bf=.22,sb=.42),second=dict(w1=.75,w0=.10,body=.17,rim=.8,bf=.24),inner=dict(w1=.35,body=.12,w0=.10,rim=.8),low=dict(w1=.9,body=.27),frill=dict(w1=.6,body=.34))
    lum=np.zeros((H,W));al=np.zeros((H,W));yy,xx=np.mgrid[0:H,0:W];AZ=WIN[0]+(xx+.5)/PX;EL=WIN[3]-(yy+.5)/PX;nz=zoom(np.random.default_rng(5),21,35,H,W)-.5;nf=zoom(np.random.default_rng(6),9,60,H,W)-.5
    for n in('main','second','inner','low','frill'):
        c=layer(m[n],win,SZ,ro=ro,**spec[n]);l,d=shade(c,WIN,sun,look[n]);a=c[...,0].copy();l=local(l,a,.9,.55,.8,1.3)
        if n=='inner':a*=st(7.2,10.2,EL+nz*1.6)*st(30.,28.6,AZ+(EL-11)*-.3)
        if n=='low':a*=st(9.4,6.4,AZ+nz*2.)*st(3.0,5.2,EL+nz*2.)
        if n in('main','second'):a*=st(1.6,3.6,EL+nz*1.8)
        if n=='frill':a*=st(2.4,4.4,EL+nz*1.4)
        if n in('main','second','low'):l=l*(1-.26*np.clip((9-EL)/6,0,1))
        if n in('second','inner'):   # the second tower is a veil: it thins out downwards and to the right, in soft shafts
            v=np.clip((d-.35)/2.2,0,1)*np.clip((AZ-16.5)/6,0,1);e=np.exp(-d/.45)*st(5.,8.5,EL-(AZ-26)*.35);a*=1-(1-e)*np.clip(v*(.46+.30*nf)+.55*st(9.,3.5,EL-(AZ-20)*.12)*st(17,21,AZ),0,.86)
        if n=='main':a*=1-.35*st(7.,2.5,EL)*st(8,13,AZ)
        lum=lum*(1-a)+l*a;al=1-(1-al)*(1-a)
    save('sky_tow',lum/np.maximum(al,1e-3),al,84)

def bandn(shape,s0,s1,seed):
    """noise between two sizes (px), unit variance"""
    r=np.random.default_rng(seed).normal(size=shape);v=ndi.gaussian_filter(r,s0)-ndi.gaussian_filter(r,s1);return v/v.std()
def part_hero():
    win=(-16,16,0,20);SZ=(32*PX,20*PX);W,H=SZ;o=DATA['hero'];rgt=dict(sdir=(72,36),back=(22,24));bg=dict(r=(.25,.85),n=2.2,gen=2,out=.5);wi=dict(Rm=.5,rmin=.07,bead=(.05,.17,1.5),lob=(6,.12,.3),h=.05,slack=.8,wisp=.6,amp=.09,scale=.4,**rgt)
    spec=dict(L_b=dict(Rm=3.6,seed=21,rmin=.16,bead=(.09,.42,1.1),lob=(26,.8,2.2),h=.09,ro=bg,**rgt),L_f=dict(Rm=2.2,seed=22,rmin=.14,bead=(.09,.36,1.1),lob=(14,.5,1.5),h=.075,ro=bg,**rgt),L_w1=dict(seed=23,**wi),L_w2=dict(seed=24,**wi),
      N=dict(Rm=3.4,seed=25,rmin=.16,bead=(.10,.46,1.1),lob=(24,.8,2.2),h=.095,ro=dict(r=(.3,1.0),n=2.,gen=2,out=.5),**rgt),M_a=dict(Rm=1.8,seed=26,rmin=.13,bead=(.08,.34,1.1),lob=(12,.5,1.3),h=.07,ro=bg,**rgt),M_b=dict(Rm=2.8,seed=27,rmin=.15,bead=(.09,.40,1.1),lob=(20,.7,1.9),h=.085,ro=bg,sdir=(-20,60),back=(-6,34)))
    B0=dict(w0=.06,w1=.42,bl=.34,bm=.20,bf=.24,rim=.40,sb=.62,kb=.42,fi=2.2,edge=.5);k=lambda **v:{**B0,**v}
    look=dict(L_b=k(w1=.45,body=.28,bl=.29,rim=.26,bm=.14,bf=.17,fi=1.6,sb=.5,y0=9,bs=(2.2,6.4)),L_f=k(w1=.34,body=.25,bl=.26,rim=.24,bm=.13,bf=.16,fi=1.6,sb=.5,fd=(-.5,.55,3.2,3.),y0=9,bs=(2.6,6.4)),L_w1=k(body=.5,wisp=.56),L_w2=k(body=.5,wisp=.56),N=k(w1=.55,body=.37,bl=.30,rim=.30,fi=1.8,y0=8,bs=(4.2,7.6)),M_a=k(w1=.40,body=.30,bl=.30,rim=.30,fi=1.8,bs=(5.6,8.)),M_b=k(w1=.48,body=.24,bl=.32,rim=.30,fi=1.8,bs=(4.6,7.8)))
    yy,xx=np.mgrid[0:H,0:W].astype(float);X=win[0]+(xx+.5)/PX;Y=win[3]-(yy+.5)/PX;seed=3
    for card,names in(('L',('L_b','L_f','L_w1','L_w2')),('N',('N',)),('M',('M_b','M_a'))):
        lum=np.zeros((H,W));al=np.zeros((H,W))
        for i,n in enumerate(names):
            q=look[n];c=layer(rast(smooth(o[n])),win,SZ,**spec[n]);l,d=shade(c,win,DATA['hero_sun'][card],q);a=c[...,0].copy()
            if 'fd' in q:f=q['fd'];a*=np.clip((X*f[0]+Y*f[1]-f[2])/f[3],0,1)
            l=local(l,a,.9,.35,.9,1.2);g=lambda v,s:ndi.gaussian_filter(v*a,s*PX)/np.maximum(ndi.gaussian_filter(a,s*PX),1e-3)
            # crinkles: the picture is pulled about by noise of three sizes, most at the outline
            e=np.exp(-d/.55)*.85;sw=((.20,.085),(.095,.060),(.045,.034));wx,wy=[sum(bandn((H,W),s*PX,2.2*s*PX,seed+i*17+t+j)*m for j,(s,m) in enumerate(sw))*PX*(.25+e) for t in(0,50)];W2=lambda v:ndi.map_coordinates(v,[yy+wy,xx+wx],order=1,mode='nearest')
            l=W2(np.where(a>.03,l,g(l,.3)));a=W2(a);nz=bandn((H,W),.05*PX,.16*PX,seed+i*17+90)*.5+bandn((H,W),.14*PX,.4*PX,seed+i*17+91)*.5;a=np.clip(a+np.exp(-((a-.5)/.42)**2)*nz*.30,0,1);a=st(.10,.72,a)*np.clip(a*1.6,0,1)
            l=np.clip(l+nz*(.010+.055*e)+.026*bandn((H,W),.35*PX,1.1*PX,seed+i*17+92)*(1-e),0,1)
            if 'bs' in q:   # ragged foot that dissolves in the haze
                y0,y1=q['bs'];nn=zoom(np.random.default_rng(5),8,14,H,W)+.5*zoom(np.random.default_rng(6),30,40,H,W)-.75;t=st(0,1,(Y+nn*.9-y0)/(y1-y0));a=a*t;l=l*(.55+.45*np.clip((Y-y0)/(y1-y0+2.5),0,1))+.08*(1-t)
            if 'wisp' in q:   # torn shreds drawn out along the wind
                s=bandn((H,W),.05*PX,.2*PX,seed+7);s2=ndi.gaussian_filter(np.random.default_rng(seed+8).normal(size=(H,W)),(.05*PX,.5*PX));s2/=s2.std();a=a*np.clip(.30+.55*s2+.25*s,0,1);l=np.clip(q['wisp']+.10*s2+.06*s,0,1)
            l=l*(1-.18*np.clip((q.get('y0',6)-Y)/6,0,1));lum=lum*(1-a)+l*a;al=1-(1-al)*(1-a)
        save('sky_c'+card,lum/np.maximum(al,1e-3),al,82)

# ---------------------------------------------------------------- pictures composed of many library clouds
_lib={}
def render(items,win,pf,sun=azel(0,20)):
    """items (kind, x, y, z, size, mirror, stretch x, stretch y) -> h,w,5 premultiplied, near to far"""
    for t in H0:
        if t not in _lib:_lib[t]=make(t)
    w=int(round((win[1]-win[0])*pf));h=int(round((win[3]-win[2])*pf));im=np.zeros((h,w,5),np.float32)
    for t,x,y,z,s,m,ax,ay in sorted(items,key=lambda c:math.hypot(c[1],c[3])):
        G,den,T,J,Kk,C,sig=_lib[t];lo=G.lo;hi=G.lo+G.n*G.h;c=np.array([[a,b,d] for a in(lo[0],hi[0]) for b in(lo[1],hi[1]) for d in(lo[2],hi[2])])*s;c[:,0]*=m*ax;c[:,1]*=ay;c+=[x,y,z];az=np.degrees(np.arctan2(c[:,0],-c[:,2]));el=np.degrees(np.arctan2(c[:,1],np.hypot(c[:,0],c[:,2])))
        if az.max()-az.min()>170:continue
        i0,i1=max(0,int((az.min()-win[0])*pf)),min(w,int((az.max()-win[0])*pf)+1);j0,j1=max(0,int((win[3]-el.max())*pf)),min(h,int((win[3]-el.min())*pf)+1)
        if i1-i0<2 or j1-j0<2 or im[j0:j1,i0:i1,3].min()>.995:continue
        px=math.hypot(x,z)/pf*.01745/s/G.h;v=view((win[0]+i0/pf,win[0]+i1/pf,win[3]-j1/pf,win[3]-j0/pf),(i1-i0,j1-j0),[(G,den,T,J,Kk,C,(s,x,y,z,m,ax,ay),sig)],sun,ss=2,step=float(np.clip(px*.8,.9,2.5)),hg=(.7,-.1,.8));k=1-im[j0:j1,i0:i1,3:4];im[j0:j1,i0:i1]+=k*v
    return im
def lit(im,a,p,b,k,o):A=np.maximum(im[...,3],1e-3);T,J,Kk=[im[...,i]/A for i in range(3)];l=1-np.exp(-(a*np.maximum(T,0)**p*.9+b*J));return np.clip(o+l*(1-k)+k*(Kk-.25)*1.1*(.45+.55*l)+.10*l,0,1),im[...,3]
def knots(k,x):return np.interp(x,[a for a,_ in k],[b for _,b in k])
def part_far():
    R=np.random.default_rng(6);it=[];WIN=(-66.,82.,-7.,9.);PF=20;rad=math.radians
    RISE=[(-66,.3),(-44,1.0),(-34,2.2),(-20,2.6),(-8,3.2),(0,5.2),(8,6.8),(17,6.0),(23,4.0),(30,2.4),(80,1.5)];COV=[(-66,.55),(-40,.75),(-30,.9),(17,.9),(22,.5),(30,.22),(40,.06),(80,.03)]
    def nz(x,s):p=np.random.default_rng(int(s)).random(400);i=int(math.floor(x));f=x-i;f=f*f*(3-2*f);return p[i%400]*(1-f)+p[(i+1)%400]*f
    d=17.
    while d<112:
        step=.085*d;az=-72+R.random()*8
        while az<86:
            g=math.exp(.42*R.normal());s=(.75+.5*R.random())*g*(d/24)**.62;h=R.random();t='strat' if h<.24 else 'bank' if h<.62 else 'frac' if h<.78 else 'cu1' if h<.94 else 'cu2';cu=t in('cu1','cu2');ax=(1.5+1.7*R.random())*(1.25 if d>45 else 1)*(.55 if cu else 1);ay=(.55+.35*R.random())*(1.15 if cu else 1);w=math.degrees(1.3*s*ax/d)
            if .60*nz(az*.12+d*.02,3)+.5*nz(az*.4+d*.3,8)<float(knots(COV,az))*1.12:top=-.95+float(knots(RISE,az))*max(0,(d-21)/80)**1.1+.09*s*R.normal()+(.30*s if cu else 0);it.append((t,d*math.sin(rad(az)),top-H0[t]*s*ay*.9,-d*math.cos(rad(az)),s,-1 if R.random()<.5 else 1,ax,ay))
            az+=w*(.80+.9*R.random())
        d+=step*(.8+.4*R.random())
    # mounds along the skyline: they hide the feet of the big cumuli and break the straight edge
    MND=[(-66,.6),(-52,1.0),(-40,1.7),(-30,2.3),(-20,2.2),(-10,2.6),(-2,3.6),(6,4.4)];az=-62.
    while az<5:big=R.random()<.34;D_=70+34*R.random();s=(4.6 if big else 2.7)*(.7+.6*R.random());t=('cu2' if R.random()<.6 else 'cu1') if big else ('cu1','bank','cu1','frac')[int(R.random()*4)];ax=1.0+.7*R.random();ay=.62+.30*R.random();e=float(knots(MND,az))*(.62+.55*R.random())*(1.25 if big else .85);it.append((t,D_*math.sin(rad(az)),D_*math.tan(rad(e))-H0[t]*s*ay,-D_*math.cos(rad(az)),s,-1 if R.random()<.5 else 1,ax,ay));az+=math.degrees(1.1*s*ax/D_)*(.45+.6*R.random())
    # a few larger heaps inside the deck, nearer
    for az,D_,e,s in((-47,34,.4,2.6),(-37,30,1.0,3.0),(-27,33,.7,2.4),(-17,29,.3,2.2),(-8,36,1.1,2.4),(2,31,.6,2.0),(10,40,1.6,2.2)):t='cu2' if R.random()<.5 else 'cu1';ax=1.3+.5*R.random();it.append((t,D_*math.sin(rad(az)),D_*math.tan(rad(e))-H0[t]*s*.62,-D_*math.cos(rad(az)),s,-1 if R.random()<.5 else 1,ax,.62));it.append(('bank',D_*.97*math.sin(rad(az+5)),D_*math.tan(rad(e*.4-.6))-H0['bank']*s*.8,-D_*.97*math.cos(rad(az+5)),s*1.1,1,2.0,.7))
    l,a=lit(render(it,WIN,PF),.60,2.6,3.6,.42,-.02);H,W=l.shape;yy,xx=np.mgrid[0:H,0:W];AZ=WIN[0]+(xx+.5)/PF;EL=WIN[3]-(yy+.5)/PF
    # violet haze that fills the gaps between the crests
    R=np.random.default_rng(3);zz=lambda ny,nx:zoom(R,ny,nx,H,W)-.5;top=knots([(-66,-.9),(-44,-.2),(-34,.8),(-20,1.0),(-8,1.3),(0,2.6),(8,3.6),(17,3.2),(24,1.2),(32,-.4),(80,-1)],AZ)+(.8*zz(4,70)+.4*zz(8,200))*np.clip((24-AZ)/10,0,1);amt=knots([(-66,.55),(-40,.75),(-28,.92),(13,.92),(18,.60),(23,.18),(27,.0),(80,.0)],AZ)
    u=amt*st(.7,-.5,EL-top)*st(-6.6,-3.4,EL+1.2*zz(6,60));lu=.27+.22*zz(20,90)+.16*zz(40,240);a2=a+(1-a)*u;save('sky_far',(l*a+lu*(1-a)*u)/np.maximum(a2,1e-3),a2,82)
def part_bank():
    WB=(14.,94.,-2.,10.);PB=24;R=np.random.default_rng(3);it=[]
    def put(t,az,el,D,s,ax=1.,ay=1.):a=math.radians(az);it.append((t,D*math.sin(a),D*math.tan(math.radians(el))-H0[t]*s*ay,-D*math.cos(a),s,-1 if R.random()<.5 else 1,ax,ay))
    def street(pts,D,s,ax,ay,step,jit=.06,kinds=('strat','bank','strat','frac')):
        az=pts[0][0]
        while az<pts[-1][0]:el=float(knots(pts,az));q=.65+.7*R.random();put(kinds[int(R.random()*len(kinds))],az,el+jit*R.normal(),D*(1+.03*R.normal()),s*q,ax*(.75+.5*R.random()),ay*(.8+.5*R.random()));az+=step*(.5+R.random())
    street([(26.5,4.15),(35,4.5),(42,4.55),(48,4.3),(52,4.0),(57,3.6),(62,3.0),(70,2.8),(78,2.9),(95,3.1)],64,1.5,2.8,.80,1.1)
    street([(33,4.35),(38,4.1),(45,3.65),(52,3.35),(60,2.9),(68,2.4),(78,2.2),(95,2.2)],61,1.15,3.0,.55,1.9)
    street([(36,4.1),(43,3.2),(50,2.85),(57,2.55),(64,2.1)],59,1.0,3.0,.50,2.2)
    street([(26.8,3.45),(33,3.15),(39,2.95),(44,2.95),(48,2.65),(53,2.3)],58,1.25,2.6,.60,1.6)
    street([(54,1.8),(60,1.35),(64,1.15)],60,.8,3.2,.40,3.0)
    street([(66,3.2),(71,3.0),(76,3.4),(80,3.9),(84,3.6),(89,4.2),(95,3.8)],62,1.7,1.5,.9,1.5,.12,('bank','cu1','frac'))
    for az,el,s,ax,ay in((51.3,4.75,.80,1.,1.1),(52.6,4.95,1.0,1.,1.1),(53.8,5.0,.95,.9,1.3),(53.0,4.5,1.5,1.4,.9),(57.6,4.4,1.0,1.,1.1),(58.6,4.8,1.1,.9,1.3),(59.6,5.0,.9,.8,1.5),(58.8,4.1,1.7,1.3,.9)):put('cu1' if R.random()<.6 else 'cu2',az,el,60+2*R.random(),s,ax,ay)
    # the turret leans to the right: a stem of overlapping heads
    for az,el,s,ax,ay,t in((62.2,3.9,1.6,1.0,1.0,'cu1'),(63.7,4.5,2.1,1.0,1.1,'cu2'),(62.9,4.8,1.5,.9,1.3,'cu2'),(63.7,5.3,1.6,.85,1.5,'cu1'),(64.4,5.8,1.6,.75,1.7,'cu2'),(65.0,6.3,1.5,.7,1.8,'cu1'),(65.5,6.8,1.35,.65,1.9,'cu2'),(65.9,7.15,1.0,.7,1.7,'cu1'),(65.0,5.2,2.0,.8,1.5,'cu2'),(65.7,4.4,1.9,1.0,1.3,'cu1'),(67.2,3.8,1.5,1.2,.9,'bank'),(61.2,3.5,1.2,1.2,.9,'frac'),(64.6,5.0,1.4,.9,1.4,'cu1')):put(t,az,el,59+2*R.random(),s,ax,ay)
    for az,el,s,ax,ay in((79.5,4.6,1.5,1.,1.1),(81.,4.9,1.3,.9,1.3),(88.,4.7,1.8,1.1,1.),(90.,5.3,1.6,.9,1.3)):put('cu1',az,el,61,s,ax,ay)
    for az,el,s in((26.0,4.0,.7),(24.8,3.8,.6),(23.6,3.6,.6),(22.4,3.5,.7),(21,3.4,.8)):put('frac',az,el,62,s,1.8,.8)
    l,a=lit(render(it,WB,PB),2.4,1.5,9.,.34,.05);H,W=l.shape;yy,xx=np.mgrid[0:H,0:W];AZ=WB[0]+(xx+.5)/PB;EL=WB[3]-(yy+.5)/PB;R=np.random.default_rng(8);zz=lambda ny,nx:zoom(R,ny,nx,H,W)-.5
    # thin violet veil that binds the streets together
    top=np.interp(AZ,[24,27,35,42,48,52,57,62,70,78,94],[3.9,4.1,4.4,4.45,4.2,3.95,3.5,3.1,2.9,2.9,3.1]);low=np.interp(AZ,[24,27,33,39,44,53,60,70,78,94],[3.5,3.3,3.0,2.8,2.7,2.0,1.5,1.4,1.2,1.2])
    f=.5+1.4*zz(150,24)+.9*zz(200,60)+.7*zz(40,90);u=.78*st(.10,-.12,EL-top+.2*zz(20,120))*st(-.5,.35,EL-low+.6*zz(20,60))*st(23.5,29.,AZ)*np.clip(f,.15,1);lu=np.clip(.36+.5*(top-EL<.5)*.3+.9*zz(170,50)+.3*zz(60,200),.1,.8);a2=a+(1-a)*u;save('sky_bank',(l*a+lu*(1-a)*u)/np.maximum(a2,1e-3),a2,84)

# ---------------------------------------------------------------- cloud streets seen edge-on, feathery patch, islands in the haze: atlas of 1080 x 460
def noise2(u,v,seed,oct=4,g=.55):
    r=np.random.default_rng(seed);o=0;a=1;s=0
    for i in range(oct):k=r.random((128,256)).astype(np.float32);o=o+a*np.clip(cv2.remap(k,(np.mod(u*2**i+17.3*i,253.)+1).astype(np.float32),(np.mod(v*2**i+9.1*i,125.)+1).astype(np.float32),cv2.INTER_CUBIC),0,1);s+=a;a*=g
    return o/s
class Card:
    Q=2;K=40
    def __init__(s,w,h,x0,y0):yy,xx=np.mgrid[0:h*s.K,0:w*s.K].astype(np.float32);s.X=(xx+.5)/s.K+x0;s.Y=h-(yy+.5)/s.K+y0;s.l=np.zeros_like(s.X);s.a=np.zeros_like(s.X)
    def over(s,l,a):s.l=np.where(a+s.a*(1-a)>1e-4,(l*a+s.l*s.a*(1-a))/np.maximum(a+s.a*(1-a),1e-4),0);s.a=a+s.a*(1-a)
    def down(s):return [cv2.resize(v.astype(np.float32),None,fx=1/s.Q,fy=1/s.Q,interpolation=cv2.INTER_AREA) for v in(s.l*s.a,s.a)]
    def sheet(s,cx,cy,thick,op,seed,bump=.12,rim=.10,lo=.34,hi=1.,fib=.55,sl=0.):
        """one sheet: curve of its sunlit top edge, thickness below, opacity along it"""
        X,Y=s.X,s.Y;top=np.interp(X,cx,cy);b=0
        for q,(L_,A) in enumerate(((5.2,1.),(2.3,.55),(1.0,.22),(.42,.07))):n=noise2(X/L_+seed*3.1,X*0+seed*.77+q,seed*10+q,1);b=b+A*(1-abs(2*n-1))
        top=top+bump*(b-.92);t=top-Y;f=noise2(X/11.+seed*5+t*sl*.5,t/.13+seed*3,seed*10+5,4,.60);f2=noise2(X/6.+t*sl,t/.11+seed,seed*10+6,3,.55);o=np.interp(X,cx,op)
        body=np.exp(-np.maximum(t,0)/np.interp(X,cx,thick));a=st(-.025,.035,t)*np.clip(body*1.25-.12,0,1)*(1-fib+fib*2*st(.30,.72,f));gap=noise2(X/6.5+seed,X*0+seed*1.7,seed*10+7,3);a*=np.clip(o*(.35+1.1*st(.25,.6,gap)),0,1)
        s.over(np.clip(lo+(hi-lo)*np.exp(-np.maximum(t,0)/(rim*(.6+.9*f2)))+.26*(f2-.5)+.16*(f-.5),0,1),np.clip(a,0,1))
    def lens(s,x0,y0,a,b,ang,op,seed,fan=.05):
        """combed ice cloud: a lens filled with fibres that run along it and fan out at the far end"""
        X,Y=s.X,s.Y;ca,sa=np.cos(np.radians(ang)),np.sin(np.radians(ang));u=((X-x0)*ca+(Y-y0)*sa);v=(-(X-x0)*sa+(Y-y0)*ca);v=v+.16*(noise2(u/3.+seed,v*0+seed*.3,seed,3)-.5)*4*b;v=v/(1+fan*np.maximum(u,-a*.6));r=(u/a)**2+(v/b)**2
        lo=noise2(u/5.2+seed,v/1.1+seed*2,seed+1,4,.5);fi=noise2(u/9.+seed*2+v*.3,v/.17+seed,seed+2,4,.58);cl=noise2(u/3.2+seed,v/.55,seed+3,4,.52);k=1.05-r**.75+1.5*(lo-.5)+.55*(cl-.5);d=st(-.15,1.15,k)*(.50+.62*st(.20,.80,fi));up=noise2((u-.5)/3.2+seed,(v+.20)/.55,seed+3,4,.52);s.over(np.clip(.68+.55*(cl-up)+.16*(fi-.5)+.08*(v/b)-.14*st(.6,1.1,k),0,1),np.clip(d*op,0,1))
def part_band():
    c=Card(54,8,16,-5);Lx=[16,19,21,24,27,32,37,44,50,56,62,70];R=np.random.default_rng(5);full=np.array([0,.0,.35,.8,1,1,1,1,1,1,1,1])   # azimuth 16..70, elevation relative to the top street
    def line(d62,th,op,seed,**k):arc=np.array([-.55,-.30,-.12,-.02,.08,.28,.40,.28,.0,-.32,-.66,-1.2]);x=np.array(Lx,float);dr=np.clip((x-20.5)/41.5,0,2)**1.12*d62;c.sheet(Lx,arc-dr,np.full(12,th)*np.clip((x-15)/26,.30,1.5),op,seed,**k)
    line(-.55,.34,full*.45*np.array([1,1,1,1,1,1,1,.8,.6,.5,.5,.4]),1,bump=.10,rim=.08,lo=.42,hi=.86);line(-.05,.62,full,2,bump=.20,rim=.13,sl=.5);line(.42,.30,full*.75,3,bump=.08,rim=.07,lo=.42,hi=.92);line(.80,.46,full*np.array([1,1,1,1,1,.7,.8,1,1,.8,1,1]),4,bump=.13,rim=.10)
    line(1.30,.34,full*np.array([1,1,1,.8,.5,.5,.9,1,.8,.9,.7,.6]),5,bump=.09,rim=.08,lo=.40);line(1.78,.44,full*np.array([1,.8,.7,.6,.7,.9,1,.9,1,1,1,1])*.95,6,bump=.12,rim=.10);line(2.35,.28,full*np.array([1,.5,.4,.3,.4,.5,.7,.5,.4,.6,.7,.5])*.8,7,bump=.07,rim=.07,lo=.42,hi=.88)
    for i in range(9):x=17.4+i*.95+R.uniform(-.2,.2);y=-.35-.10*i*.5+R.uniform(-.22,.12);w=R.uniform(.7,1.7);c.sheet([x-w,x-w*.6,x,x+w*.6,x+w],[y-.16,y-.02,y+.05,y-.02,y-.16],[.2,.3,.34,.3,.2],[0,.8,1,.8,0],20+i,bump=.16,rim=.10)
    p=Card(24,7,-12,-3.5)
    for q in((-1.5,.9,9.5,1.7,9,.80,50),(4.5,1.5,6.5,1.1,10,.62,54),(.5,-1.15,10.,.85,7,.66,58,.02),(6.,-.45,5.5,.8,9,.55,62),(-6.5,-.6,4.5,.8,8,.50,66)):p.lens(*q)
    s=Card(24,3,-12,-1.5);X,Y=s.X,s.Y;t=X/12   # far islands: light = share of bright shore and towns
    sh=(1-abs(t+.05)**2.6)*.62*np.clip(noise2(X/3.4,X*0+3.3,71,4)*1.5+.12,0,1.3);lowr=-.28-.42*noise2(X/2.2,X*0+8.8,72,4)*(1-abs(t)**3);in_=st(-.06,.05,sh+.16*noise2(X/.5,X*0+1.1,73,3)-.30-Y)*st(-.05,.05,Y-lowr)*st(1.,.86,abs(t));g=noise2(X/1.6,Y/.14+4,74,4,.6);gaps=st(.30,.46,noise2(X/4.2+6,Y/.5+2,75,4,.6)+.18*(1-abs(t)))
    sho=np.exp(-abs(Y-lowr-.05)/.05)*st(.45,.7,noise2(X/.55,Y/.12,76,3,.7))+st(.70,.84,noise2(X/.30,Y/.07,77,3,.75))*.8;s.over(np.clip(.05+.42*st(.35,.75,g)+sho*.8,0,1),np.clip(in_*gaps*.92*(.45+.75*g),0,1));A=np.zeros((460,1080,2),np.float32)
    for k,x,y in((c,0,0),(p,0,164),(s,500,164)):l,a=k.down();A[y:y+a.shape[0],x:x+a.shape[1]]=np.dstack([l,a])
    a=A[...,1];l=np.where(a>.004,A[...,0]/np.maximum(a,.004),0);m=(a>.02).astype(np.float32);ls,ms=l*m,m   # the light runs on under transparent pixels
    for q in(1,3,9,27):b,w=cv2.GaussianBlur(l*m,(0,0),q),cv2.GaussianBlur(m,(0,0),q);ls=np.where(ms>.5,ls,np.where(w>1e-3,b/np.maximum(w,1e-3),ls));ms=np.maximum(ms,(w>1e-3))
    im=(np.clip(np.dstack([ls]*3+[a]),0,1)*255).round().astype(np.uint8)[::-1];Image.fromarray(im,'RGBA').save(ASSETS+'sky_band.webp',quality=82,alpha_quality=88,method=6,exact=True)

if __name__=='__main__':
    for n in(sys.argv[1:] or('lib','tower','hero','far','band','bank')):t=time.time();globals()['part_'+n]();print(n,'%.0f s'%(time.time()-t),flush=True)
