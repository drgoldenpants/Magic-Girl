#!/usr/bin/env python3
"""Masses of the night forest (shot L): where wood and leaves fill the air and where the light comes through -> assets/l_h<room>.bin.gz.

The haze law of the shader (FLK in src/38_forest.js) is turned round: the blue of the haze in front of a dark tree says how many metres
away it is. These distances, taken from every second frame of the clip and seen from the recovered cameras, vote in a grid of .34 m
for "free", "surface" or "behind". What is kept is 4 bits per cell; src/37_forest_geo.js makes twisted wood out of it. The grid follows the
flight: x and height above the flight in metres, third axis = metres along the flight.
  python3 tools/bake_forest_mass.py <clip2.mp4> [rooms, e.g. 1,3]         needs numpy, scipy, ffmpeg and node; about 4 minutes"""
import sys,os,json,gzip,struct,subprocess,tempfile
import numpy as np
from scipy import ndimage as nd
HERE=os.path.dirname(os.path.abspath(__file__));W,H,VS=480,270,.34
LAM=(.7,.8,.8)                              # weight of a "free" vote against a "surface" vote, per room
# openings that the averaging over the frames has closed: room, frame, x, y, half axes (pixels of 1280x720), metres they reach
OPEN=[(2,3050,350,420,265,275,8.),(2,3050,120,120,130,110,9.),(1,2946,1090,400,260,330,4.9),(1,2946,870,455,65,55,9.),(1,2946,1130,480,115,75,8.5),(1,2946,1080,215,130,80,8.),(1,2880,600,110,170,150,9.)]
# dark growth that passes too quickly for the distances of the clip, capsules between two pixels of a frame: room, frame, x, y, metres, x, y, metres, radius
MASS=[(2,3000,40,-160,3.4,-60,330,3.0,1.25),(2,3000,260,-60,4.6,150,200,4.2,.8),(2,3000,420,40,5.2,330,190,4.9,.45)]
ZS=np.concatenate([np.arange(1,20,.5),np.arange(20,46,1.)])

def lin(c):                                 # display value -> light, the inverse of the film curve
    y=np.minimum((c/255.)**2.2,.985);a=2.43*y-2.51;b=.59*y-.03;g=.14*y;return (-b-np.sqrt(np.maximum(0,b*b-4*a*g)))/(2*a)
def cam(r,k): c=np.array(r['cams'][k]);return c[0],c[1:17].reshape(4,4).T,c[17:20],c[20]
def dirs(vp,pos):
    X,Y=np.meshgrid((np.arange(W)+.5)/W*2-1,1-(np.arange(H)+.5)/H*2);p=np.stack([X,Y,np.full_like(X,.5),np.ones_like(X)],-1)@np.linalg.inv(vp).T;d=p[...,:3]/p[...,3:]-pos;return d/np.linalg.norm(d,axis=-1,keepdims=True)
def fog(r,d):
    T=np.array(r['fog']).reshape(16,36,3);x=((np.degrees(np.arctan2(d[...,0],-d[...,2]))+175)/10)%36;y=np.clip((np.degrees(np.arcsin(np.clip(d[...,1],-1,1)))+75)/10,0,14.999);a=x.astype(int);b=y.astype(int);u=(x-a)[...,None];v=(y-b)[...,None];a1=(a+1)%36
    return (T[b,a]*(1-u)+T[b,a1]*u)*(1-v)+(T[b+1,a]*(1-u)+T[b+1,a1]*u)*v
def distance(r,k,im):                       # metres to what is seen, and where the colour is haze at all
    f,vp,pos,ks=cam(r,k);im=im.astype(np.float32);c=lin(im);F=fog(r,dirs(vp,pos));f1,f2,q=r['F']['f1'],r['F']['f2'],r['F']['k'];a=1-np.exp(-(ZS/q[0])**q[3]);b=1-np.exp(-ZS*ZS/q[1]**2)
    h=lambda n:np.minimum(f1[n]*a+F[...,n:n+1]*f2[n]*b,F[...,n:n+1]*1.15)
    z=ZS[np.clip(((h(1)+.35*h(2))<(c[...,1]+.35*c[...,2])[...,None]*.95).sum(-1),0,len(ZS)-1)].astype(np.float32);R,G,B=[im[...,n].astype(float) for n in range(3)]
    return z,(B>=G*1.05)&(R<np.maximum(.55*B,40))&~(R>G+12)&~((G>R)&(G>B))
class Grid:
    def __init__(s,r):
        nx,ny,nz,x0,y0,z0,st=r['hd'];y0=-5.1;s.n=[int(e/VS+1e-3)+1 for e in((nx-1)*st,14.6,(nz-1)*st)];s.o=x0,y0,z0;V,K=np.array(r['sc']['V']),np.array(r['sc']['K']);zz=r['sc']['a']+r['sc']['h']*np.arange(len(V));p=np.array(sorted((q[3],q[2]*q[4]) for q in r['pos']))
        s.qf=lambda z:1/np.interp(z,zz,K);s.cy=lambda z:np.interp(z,p[:,0],p[:,1]);s.v=z0+VS*np.arange(s.n[2]);s.zw=np.interp(s.v,V,zz);s.Q=s.qf(s.zw);s.u=x0+VS*np.arange(s.n[0]);s.y=y0+VS*np.arange(s.n[1])
        one=np.ones((s.n[2],s.n[1],s.n[0]));s.X=s.Q[:,None,None]*s.u[None,None,:]*one;s.Y=s.Q[:,None,None]*(s.y[None,:,None]+s.cy(s.zw)[:,None,None])*one;s.Z=s.zw[:,None,None]*one
    def pixels(s,r,f):
        _,vp,pos,ks=cam(r,f-int(r['cams'][0][0]));w=vp[3,0]*s.X+vp[3,1]*s.Y+vp[3,2]*s.Z+vp[3,3];e=np.maximum(w,.05);return (1+(vp[0,0]*s.X+vp[0,1]*s.Y+vp[0,2]*s.Z+vp[0,3])/e)*640,(1-(vp[1,0]*s.X+vp[1,1]*s.Y+vp[1,2]*s.Z+vp[1,3])/e)*360,w*ks
    def point(s,r,f,x,y,z):                 # pixel and distance -> grid axes
        _,vp,pos,ks=cam(r,f-int(r['cams'][0][0]));p=np.linalg.inv(vp)@np.array([x/640-1,1-y/360,.5,1.]);d=p[:3]/p[3]-pos;p=pos+d/np.linalg.norm(d)*z/ks;q=s.qf(p[2]);return np.array([p[0]/q,p[1]/q-float(s.cy(p[2])),s.along(p[2])])
    def along(s,z): m=1 if s.zw[0]<s.zw[-1] else -1;return np.interp(z,s.zw[::m],s.v[::m])
def votes(i,r,g,clip):
    X,Y,Z=[a.astype(np.float32).ravel() for a in(g.X,g.Y,g.Z)];N=len(X);A=np.zeros((3,N),np.float32);near=np.full(N,99,np.float32)
    for k in range(len(r['cams'])):
        f,vp,pos,ks=cam(r,k);z=np.sqrt((X-pos[0])**2+(Y-pos[1])**2+(Z-pos[2])**2)*ks;near=np.minimum(near,z)
        if k%2 or f>3070.5: continue
        zi,ok=distance(r,k,clip[int(f)-2821]);zi=nd.minimum_filter(zi,3);w4=vp[3,0]*X+vp[3,1]*Y+vp[3,2]*Z+vp[3,3];m=np.nonzero((w4>.3)&(z<32)&(z>1.2))[0]
        px=(vp[0,0]*X[m]+vp[0,1]*Y[m]+vp[0,2]*Z[m]+vp[0,3])/w4[m];py=(vp[1,0]*X[m]+vp[1,1]*Y[m]+vp[1,2]*Z[m]+vp[1,3])/w4[m];c=(np.abs(px)<.995)&(np.abs(py)<.995);m,px,py=m[c],px[c],py[c];a=((px+1)*.5*W).astype(int);b=((1-py)*.5*H).astype(int);zi,ok,zv=zi[b,a],ok[b,a],z[m]
        if i==1 and f>=2930: ok=ok&~((a<330)&(zi>9))    # the glowing curtain is no haze
        d=(zi-zv)/(.25*zv**.5+.10*zv);far=1+(zv/9)**2;w=ok/far*(1-.6*np.maximum(np.abs(px),np.abs(py))**4);A[0,m]+=w*np.clip(d,0,1.5);A[1,m]+=w*np.clip(1-np.abs(d),0,1);A[2,m]+=(d<-1)/far
    return [a.reshape(g.X.shape) for a in(*A,near)]
def solid(i,r,g,Wf,Ws,Wb,near):             # > 0 inside the masses
    A=(Ws+.02-LAM[i]*Wf)/(Ws+.02+LAM[i]*Wf);A=np.clip(A*1.3,-1,1);A[Wf+Ws+Wb<=0]=-1;A=nd.gaussian_filter(A,.6)*2.4
    lab,n=nd.label(A>0);sz=nd.sum(A>0,lab,np.arange(n+1));A[(A>0)&(sz[lab]<40)]=-.4    # crumbs in the air go
    F=r['floor'];h=np.array(F['h']).reshape(F['nz'],F['nx']);x=g.Q[:,None]*g.u[None];z=g.zw[:,None]*np.ones((1,g.n[0]));e=nd.map_coordinates(h,[((z-F['z0'])/F['s']).ravel(),((x-F['x0'])/F['s']).ravel()],order=1,mode='nearest').reshape(x.shape)/g.Q[:,None]
    Hh=g.y[None,:,None]+g.cy(g.zw)[:,None,None]-e[:,None,:];top=((A>0)&(Hh>.45)&(Hh<1.0)).any(1)[:,None,:];A=np.where((Hh<.45)&~top,np.minimum(A,(Hh-.6)*2.),A);A=np.where(Hh<-.5,-1,A)
    for rm,f,ax,ay,rx,ry,zm in OPEN:
        if rm==i: px,py,w=g.pixels(r,f);e=np.sqrt(((px-ax)/rx)**2+((py-ay)/ry)**2);A=np.minimum(A,np.clip(np.where((w>.05*r['cams'][0][20])&(w<zm),(e-1)*3,1),-1,1))
    for rm,f,ax,ay,az,bx,by,bz,rad in MASS:
        if rm!=i: continue
        a,b=g.point(r,f,ax,ay,az),g.point(r,f,bx,by,bz);z,y,x=np.meshgrid(g.v,g.y,g.u,indexing='ij',sparse=True);d=b-a;t=np.clip(((x-a[0])*d[0]+(y-a[1])*d[1]+(z-a[2])*d[2])/(d@d),0,1);D=np.sqrt((x-a[0]-t*d[0])**2+(y-a[1]-t*d[1])**2+(z-a[2]-t*d[2])**2)
        n=nd.gaussian_filter(np.random.default_rng(f).normal(size=A.shape),1.2);A=np.maximum(A,np.clip((rad+n*.5/n.std()-D)*1.2,-1,1))
    A=np.minimum(A,(near-1.5)/.6)           # the way of the flight stays free
    for t in r['wood']:                     # measured trunks stand free of the mass around them
        P=np.array(t)
        for a,b in zip(P[:-1],P[1:]):
            for e in np.linspace(0,1,max(2,int(np.linalg.norm((b-a)[:3])/g.qf(a[2])/.2))):
                p=a+(b-a)*e;q=g.qf(p[2]);c=[(p[0]/q-g.o[0])/VS,(p[1]/q-float(g.cy(p[2]))-g.o[1])/VS,(g.along(p[2])-g.o[2])/VS];R=(p[3]/q*1.12+(.30 if p[4]<9 else .12))/VS;k0=[max(0,int(v-R-2)) for v in c];k1=[min(l,max(k,int(v+R+3))) for v,l,k in zip(c,g.n,k0)]
                s=tuple(slice(k0[n],k1[n]) for n in(2,1,0));B=A[s]
                if B.size: z,y,x=np.ogrid[s];A[s]=np.minimum(B,(np.sqrt((x-c[0])**2+(y-c[1])**2+(z-c[2])**2)-R)*.8)
    lab,n=nd.label(A>0);sz=nd.sum(A>0,lab,np.arange(n+1));A[(A>0)&(sz[lab]<600)]=-.4;return A
if __name__=='__main__':
    if len(sys.argv)<2: sys.exit(__doc__)
    rooms=[int(a)-1 for a in sys.argv[2].split(',')] if len(sys.argv)>2 else [0,1,2]
    with tempfile.TemporaryDirectory() as t: subprocess.run(['node',HERE+'/dump_forest.cjs',t+'/f.json'],check=True);R=json.load(open(t+'/f.json'))
    # frame 2821 of the film is frame 821 of the clip
    raw=subprocess.run(['ffmpeg','-v','error','-threads','1','-ss','%.4f'%((821-.4)/30),'-i',sys.argv[1],'-frames:v','252','-vf','scale=%d:%d'%(W,H),'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True).stdout;clip=np.frombuffer(raw,np.uint8).reshape(-1,H,W,3)
    for i in rooms:
        g=Grid(R[i]);A=solid(i,R[i],g,*votes(i,R[i],g,clip));q=np.clip(np.round(A*7.5+7.5),0,15).astype(np.uint8).ravel()
        if len(q)%2: q=np.append(q,np.uint8(0))
        b=struct.pack('<3I4f',*g.n,*g.o,VS)+((q[0::2]<<4)|q[1::2]).tobytes();b+=b'\0'*(-len(b)%4);z=bytearray(gzip.compress(b,9,mtime=0));z[9]=255;open(HERE+'/../assets/l_h%d.bin.gz'%(i+1),'wb').write(z);print('room',i+1,g.n,len(z),'bytes, solid %.3f'%(A>0).mean())
