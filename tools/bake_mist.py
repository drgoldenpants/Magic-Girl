"""Smoky mist wisps for the viaduct shot: noise blobs stirred by a curl flow. usage: python tools/bake_mist.py assets/I_mist.webp [quality]
One grey picture with 2 x 4 cells of 320x192: coverage (top four rows are thin and stringy, the others fuller)."""
import sys,os,numpy as np,cv2
from scipy.ndimage import gaussian_filter,map_coordinates
O=sys.argv[1];Q=int(sys.argv[2]) if len(sys.argv)>2 else 60;W,H=640,384
def fbm(rng,beta,k0=1.,k1=1e9,ax=1.):
    ky=np.fft.fftfreq(H)*H;kx=np.fft.rfftfreq(W)*W*(H/W);k=np.hypot(ky[:,None]*ax,kx[None]);k[0,0]=1;a=np.where((k>=k0)&(k<=k1),k**(-beta/2-.5),0);s=(rng.normal(size=a.shape)+1j*rng.normal(size=a.shape))*a;r=np.fft.irfft2(s,s=(H,W));return r/r.std()
Y,X=np.mgrid[0:H,0:W].astype(float);cells=[]
for c in range(8):
    rng=np.random.default_rng(900+c);thin=c<4;u=(X-W/2)/(W/2);v=(Y-H/2)/(H/2)
    d=np.zeros((H,W))
    for _ in range(9 if thin else 12):
        a,b=rng.uniform(-.58,.58),rng.uniform(-.42,.42);r=rng.uniform(.10,.26) if thin else rng.uniform(.20,.38);d+=np.exp(-(((u-a)/(r*1.5))**2+((v-b)/r)**2)*1.2)*rng.uniform(.4,1.)
    d*=np.clip(1+.9*fbm(rng,2.2,3),0,3);d*=np.clip(1+.35*fbm(rng,1.6,14),0,2)
    # stirring: the sampling positions run backwards through a curl field with large and small eddies
    P=fbm(rng,3.4,1.5,7)*30+fbm(rng,3.0,5,18)*4.5;vy,vx=np.gradient(P);vx,vy=vy,-vx;vx+=.55;px,py=X.copy(),Y.copy();n=30 if thin else 20
    for i in range(n):
        sx=map_coordinates(vx,[py,px],order=1,mode='nearest');sy=map_coordinates(vy,[py,px],order=1,mode='nearest');px-=sx*.9;py-=sy*.9
    a=map_coordinates(d,[py,px],order=1,mode='constant');a=.34*gaussian_filter(a,1.3)+.36*gaussian_filter(a,5)+.30*gaussian_filter(a,14)
    e=np.clip((1-np.abs(u))/.30,0,1)*np.clip((1-np.abs(v))/.34,0,1);e=e*e*(3-2*e);a=1-np.exp(-np.clip(a-.03,0,9)*(.85 if thin else 1.15));a*=e;cells.append(cv2.resize((a/max(np.percentile(a,99.7),1e-3)*(.80 if thin else .97)).clip(0,1).astype(np.float32),(320,192),interpolation=cv2.INTER_AREA))
im=np.vstack([np.hstack(cells[i:i+2]) for i in(0,2,4,6)]);im=(im*255+.5).astype(np.uint8);cv2.imwrite(O,im,[cv2.IMWRITE_WEBP_QUALITY,Q]);print(im.shape,os.path.getsize(O)//1024,'KB')
