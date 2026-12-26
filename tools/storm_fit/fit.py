"""Clouds of shots H and N: measures the coarse tables that src/29b_storm_layers.js draws from.
The clip is explained as two flat layers of cloud (one towards the sea, one on the other side) that lie still while the camera flies past, in front of a table of colours by
direction that changes only slowly and widely. Fitted are: the table (19 azimuths x 19 elevations x 12-14 times), one brightness per cell of each layer, and how rough the picture is where the coarse model is smooth.
The rider, the caption and the coast are left out. Camera and speeds are read from the scene files, so run this again after changing `speed` there.
usage: CLIP=second_clip.mp4 python3 tools/storm_fit/fit.py H|N [rounds, 7]   -> assets/storm_H.bin.gz | storm_N.bin.gz (needs numpy, scipy, Pillow, ffmpeg; about two minutes)"""
import sys,os,re,json,gzip,bisect,subprocess,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import map_coordinates as mc,gaussian_filter as gf
HERE=os.path.dirname(os.path.abspath(__file__));PRJ=os.path.dirname(os.path.dirname(HERE))+'/';sys.path.insert(0,HERE)
from polyn import POLYN
SH=sys.argv[1];IT=int(sys.argv[2]) if len(sys.argv)>2 else 7;a,b=(2000,2208) if SH=='H' else (3227,3373);FP=360/np.tan(np.radians(35));LUM=np.array([.3,.55,.15],np.float32)
RAW=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',os.environ['CLIP'],'-vf','scale=320:180:flags=area','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE,check=True).stdout,np.uint8).reshape(-1,180,320,3)
src=open(PRJ+('src/31b_skyroll.js' if SH=='H' else 'src/31c_skystorm.js')).read();keys=lambda n:json.loads(re.sub(r'(?<![\d.])\.(\d)',r'0.\1',re.search(r'[ ,\n]'+n+r':(\[\[.*?\]\]\]?),\n',src,re.S).group(1)))
CAM=np.array(json.loads(re.search(r'TRACKS\.cam\.%s=(\[\[.*?\]\]);'%SH,open(PRJ+f'src/12_tracks_{SH}.js').read(),re.S).group(1)),float);VN=keys('speed');GN=np.array(json.loads(re.sub(r'(?<![\d.])(-?)\.(\d)',r'\g<1>0.\2',re.search(r'\n gnd:(\[\[.*?\]\])',src,re.S).group(1))),float)
# ---------- camera ----------
def spl(K,t):   # as spline() in 00_math.js
    n=len(K)
    if t<=K[0,0]:return K[0,1:]
    if t>=K[-1,0]:return K[-1,1:]
    i=1
    while K[i,0]<t:i+=1
    p=K[i-1];c=K[i];o=K[i-2] if i>=2 else p;d=K[i+1] if i+1<n else c;h=c[0]-p[0];u=(t-p[0])/h;u2=u*u;u3=u2*u
    m0=(c[1:]-o[1:])/(c[0]-o[0])*h if c[0]!=o[0] else 0;m1=(d[1:]-p[1:])/(d[0]-p[0])*h if d[0]!=p[0] else 0
    return (2*u3-3*u2+1)*p[1:]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*c[1:]+(u3-u2)*m1
def axes(x,y,g):   # right along the horizon, towards the sea, along the flight
    c=np.array([(x-640)/FP,(360-y)/FP,-1.]);c/=np.linalg.norm(c);g=np.radians(g);h=np.array([np.cos(g),np.sin(g),0]);n=np.cross(c,h);n/=np.linalg.norm(n)
    if n[1]*np.cos(g)-n[0]*np.sin(g)<0:n=-n
    return np.cross(c,n),n,c
FR=np.arange(a-10,b+12);RUN=[]
for K in VN:K=np.array(K,float);RUN.append(np.concatenate([[0],np.cumsum(np.interp(np.arange(a-10,b+11)+.5,K[:,0],K[:,1]))]))
run=lambda f:[np.interp(f,FR,r) for r in RUN]
def rays(w,h):u,v=np.meshgrid((np.arange(w)+.5)*1280/w,(np.arange(h)+.5)*720/h);d=np.stack([(u-640)/FP,(360-v)/FP,-np.ones_like(u)],-1);return d/np.linalg.norm(d,axis=-1,keepdims=True)
# ---------- what is left out: rider and caption, coast ----------
LM={int(f):v for f,v in json.load(open(PRJ+f'tools/landmarks/{SH}.json'))['frames'].items()}
def lerpk(f,name):d=[(g,v[name]) for g,v in sorted(LM.items()) if name in v];gs=np.array([g for g,_ in d],float);vs=np.array([np.atleast_1d(v) for _,v in d],float);return np.array([np.interp(f,gs,vs[:,i]) for i in range(vs.shape[1])])
def mask(f,w=320,h=180):
    im=Image.new('L',(1280,720),255);D=ImageDraw.Draw(im);P=lambda p:[tuple(map(float,q)) for q in p]
    if SH=='H':
        bow,pack,bind,tail,hem=[lerpk(f,n) for n in('bow','pack','bind','tail','hem')];bw=lerpk(f,'bristleWidth')[0]
        for p,q,r in((bow,pack,46),(pack,hem,78),(hem,bind,72)):
            D.line(P([p,q]),0,int(2*r))
            for c in(p,q):D.ellipse([c[0]-r,c[1]-r,c[0]+r,c[1]+r],0)
        d=tail-bind;d/=np.linalg.norm(d);n=np.array([-d[1],d[0]]);e=tail+d*30;D.polygon(P([bind-n*40,bind+n*40,e+n*(bw*.62+12),e-n*(bw*.62+12)]),0)
    else:
        ks=sorted(POLYN);i=min(max(bisect.bisect_right(ks,f)-1,0),len(ks)-1)
        for k in{ks[i],ks[min(i+1,len(ks)-1)]}:
            for p in POLYN[k]:D.polygon(P(p),0)
    D.rectangle([600,618,682,646],0);return np.asarray(im.resize((w,h),Image.BOX))>250
LAND=np.asarray(Image.open(PRJ+'assets/storm_coast.webp').convert('RGBA').resize((192,410)),np.float32)[...,3]/255
def coast(f,d):
    if SH=='H':Q=axes(*spl(CAM,f));ox,oz,hh=0,spl(GN,f)[0],1
    else:g=spl(GN,f);Q=axes(*g[:3]);ox,oz,hh=g[3:]
    q=np.stack([d@k for k in Q],-1);y=np.maximum(q[...,1],.012);u=(q[...,0]/y*hh+ox+1.10)/3.0;v=(6.6-q[...,2]/y*hh-oz)/6.4;o=mc(LAND,[v*410-.5,u*192-.5],order=1,cval=0)*(q[...,1]>.03)*(u>0)*(u<1)*(v>0)*(v<1);return np.clip(gf(o,1.5)*2.2,0,1)
# ---------- model ----------
NT,NE,NA=(14,19,19) if SH=='H' else (12,19,19);NX=52 if SH=='H' else 72;UX=3.1;XS=.7;ZM=12.;SMF=.6 if SH=='H' else .25     # columns: x = XS*sinh(UX*(-1..1))
ZR,ZQ=((520,520),(.2,.2)) if SH=='H' else ((640,700),(.12,.08));dZ=[max(ZQ[i],RUN[i][-1]/ZR[i]) for i in(0,1)];NZ=[int((RUN[i][-1]+ZM+2)/dZ[i])+2 for i in(0,1)]
RL=np.arange(.05,1,.1);RC=np.array([[.012,.06,.30],[.05,.13,.41],[.16,.22,.51],[.31,.31,.57],[.47,.40,.61],[.60,.50,.66],[.73,.60,.70],[.84,.70,.75],[.95,.80,.79],[.99,.91,.89]]);RC=RC*((RL/(RC@LUM))[:,None]*.5+.5)
ramp=lambda l:np.stack([np.interp(l,np.r_[-.05,RL,1.05],np.r_[2*RC[0,c]-RC[1,c],RC[:,c],1.0+.02*(c<2)]) for c in range(3)],-1).astype(np.float32)     # RC in the shader
def bs(p,n):i=np.floor(p).astype(int);t=p-i;return [np.clip(i+k-1,0,n-1) for k in range(4)],[(1-t)**3/6,(3*t**3-6*t*t+4)/6,(-3*t**3+3*t*t+3*t+1)/6,t**3/6]
class Geom:
    def __init__(G,f,d):
        q=np.stack([d@k for k in axes(*spl(CAM,f))],-1);az=np.degrees(np.arctan2(q[...,0],q[...,2]));el=np.degrees(np.arcsin(np.clip(q[...,1],-1,1)))
        ia,wa=bs(np.clip((az+66)/132,0,1)*(NA-1),NA);ie,we=bs(np.clip((np.sign(el)*np.abs(el/60)**.6+1)*.5,0,1)*(NE-1),NE);t=np.clip((f-a)/(b-a)*(NT-1),0,NT-1.001);G.t=(int(t),t-int(t))
        G.ei=np.stack([ie[y]*NA+ia[x] for y in range(4) for x in range(4)]).reshape(16,-1);G.ew=np.stack([we[y]*wa[x] for y in range(4) for x in range(4)]).reshape(16,-1).astype(np.float32)
        s=q[...,1]>0;y=np.maximum(np.abs(q[...,1]),1e-3);z=np.where(q[...,2]<0,0,q[...,2]/y);x=q[...,0]/y;G.z=z;fd=np.clip((ZM+1-z)/5,0,1)*np.clip((z+.2)/.3,0,1)*np.clip((9-np.abs(x))/6,0,1);G.fd=(fd*fd*(3-2*fd)).astype(np.float32).ravel()
        k=np.where(s,0,1);gz=np.clip((np.minimum(z,ZM)+np.array(run(f))[k])/np.array(dZ)[k],0,np.array(NZ)[k]-1.001);gx=np.clip((np.arcsinh(x/XS)/UX+1)*.5,0,1)*(NX-1.001);i=gx.astype(int);j=gz.astype(int);u=gx-i;v=gz-j;o=np.where(s,0,NZ[0]*NX)
        G.pi=np.stack([o+(j+p)*NX+i+r for p in(0,1) for r in(0,1)]).reshape(4,-1);G.pw=np.stack([(v if p else 1-v)*(u if r else 1-u) for p in(0,1) for r in(0,1)]).reshape(4,-1).astype(np.float32)
    def look(G,E,P):it,u=G.t;e=E[it].reshape(-1,3)*(1-u)+E[it+1].reshape(-1,3)*u;c=(e[G.ei]*G.ew[...,None]).sum(0);l0=c@LUM;return c,l0,l0+(P[G.pi]*G.pw).sum(0)*G.fd
# the table may hold light only: what is as small as a cloud stands still in it for the whole shot, wide light changes slowly. Otherwise clouds would swell up and fade in place; they belong to the layers, which move
def slow(E):wide=gf(E,(0,2.6,2.6,0),mode='nearest');return gf(wide,(1.1,0,0,0),mode='nearest')+gf(E-wide,(6,0,0,0),mode='nearest')
w,h=160,90;d=rays(w,h);F=[];n0=NZ[0]*NX;NP=n0+NZ[1]*NX;N=NT*NE*NA
for f in range(a,b):G=Geom(f,d);G.im=np.asarray(Image.fromarray(RAW[f-2000]).resize((w,h),Image.BOX),np.float32).reshape(-1,3)/255;G.m=mask(f,w,h).astype(np.float32).ravel()*(1-.97*coast(f,d).ravel());F.append(G)
E=np.full((NT,NE,NA,3),.4,np.float32);P=np.zeros(NP,np.float32)
for it in range(IT):
    for rep in range(1 if it else 3):      # table
        nu=np.zeros((N,3));de=np.zeros(N)
        for G in F:
            c,l0,l=G.look(E,P);r=(G.im-ramp(l)-c+ramp(l0))*G.m[:,None];i,u=G.t
            for t,wt in((i,1-u),(i+1,u)):
                for k in range(16):
                    j=G.ei[k]+t*NE*NA;q=G.ew[k]*wt;de+=np.bincount(j,q*G.m,N)
                    for c_ in range(3):nu[:,c_]+=np.bincount(j,q*r[:,c_],N)
        up=(nu/(de[:,None]+1.5)).reshape(E.shape)
        if it==0:   # directions that are never seen take their neighbours' colour
            q=np.minimum(de.reshape(E.shape[:3])/20,1)[...,None];s=(1,1.2,1.2);v=(nu/np.maximum(de,1e-3)[:,None]).reshape(E.shape)*q;up=up*q+(1-q)*np.stack([gf(v[...,k],s) for k in range(3)],-1)/np.maximum(gf(q[...,0],s),1e-4)[...,None]
        E=slow(np.clip(E+1.2*up,0,1.1)).astype(np.float32)
    for rep in range(2):                   # layers
        nu=np.zeros(NP);de=np.zeros(NP);er=n=0
        for G in F:
            c,l0,l=G.look(E,P);r=(G.im@LUM-l)*G.m;er+=np.abs(r).sum();n+=G.m.sum();rw=np.clip(2.2/np.maximum(G.z,.6),.25,2).ravel()
            for k in range(4):q=G.pw[k]*G.fd*rw;nu+=np.bincount(G.pi[k],q*r,NP);de+=np.bincount(G.pi[k],q*G.m,NP)
        P=((P+1.2*nu/(de+.6))*.985).astype(np.float32)
        if it<IT-1:P=np.concatenate([gf(P[:n0].reshape(-1,NX),(max(.216*SMF,.10*(SH=='N'))/dZ[0],.5)).ravel(),gf(P[n0:].reshape(-1,NX),(max(.4/max(dZ[1],.3)*SMF,.12/dZ[1]),.5)).ravel()]).astype(np.float32)
    print(it,'mean difference in brightness %.4f'%(er/n),flush=True)
d=rays(320,180);nu=np.zeros(N);de=np.zeros(N)      # roughness
for f in range(a,b,2):
    G=Geom(f,d);m=(1-coast(f,d))*(gf(mask(f).astype(np.float32),2)>.98);r=RAW[f-2000].astype(np.float32)/255@LUM-G.look(E,P)[2].reshape(180,320);r-=gf(r*m,14)/np.maximum(gf(m,14),.05);r2=np.minimum(gf(r,.6)**2*m,.06).ravel();i,u=G.t
    for t,wt in((i,1-u),(i+1,u)):
        for k in range(16):j=G.ei[k]+t*NE*NA;q=G.ew[k]*wt;nu+=np.bincount(j,q*r2,N);de+=np.bincount(j,q*m.ravel(),N)
sm=lambda z:gf(z.reshape(NT,NE,NA),(2.5,.7,.7));A=np.sqrt(sm(nu)/np.maximum(sm(de),1e-3));A=np.where(sm(de)>1,A,np.median(A))
q8=lambda p:(np.clip(p/.64*127,-127,127).round()+128).astype(np.uint8).tobytes();o=PRJ+f'assets/storm_{SH}.bin.gz'
open(o,'wb').write(gzip.compress(np.array([NT,NE,NA,NX,*NZ,0,0],'<u2').tobytes()+np.array(dZ,'<f4').tobytes()+(np.clip(E,0,1.1)*40000).round().astype('<u2').tobytes()+(np.clip(A/.16,0,1)*255).round().astype(np.uint8).tobytes()+q8(P[:n0])+q8(P[n0:]),9,mtime=0));print(o,os.path.getsize(o))
