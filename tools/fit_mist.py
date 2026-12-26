"""Measures where mist lies in the viaduct shot: cover (share of pale, colourless picture) and brightness on a 20 x 11 grid every 6 frames, and on a 5 m map of the land -> src/36_b_mist.js.
Train, steam and rider are masked out with tools/fit_mist.cjs, passages in which steam fills the picture are skipped, the gaps are filled from the neighbours in place and time.
usage: python tools/fit_mist.py <clip2.mp4> <work dir> src/36_b_mist.js"""
import sys,os,subprocess,numpy as np
from scipy.ndimage import binary_dilation,gaussian_filter,maximum_filter
CLIP,WD,OUT=sys.argv[1:4];F=list(range(2208,2407,3));GX,GY=20,11;CH='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_'
subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'fit_mist.cjs'),WD],check=True)
R=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',CLIP,'-vf',"select='between(n,208,406)*not(mod(n-208,3))',scale=192:108:flags=area",'-vsync','0','-f','rawvideo','-pix_fmt','rgb24','-'],check=True,capture_output=True).stdout,np.uint8).reshape(-1,108,192,3).astype(float)
BAD=[(2206,2213),(2220,2234),(2244,2252),(2333,2348),(2372,2393),(2403,2410)]
A,L,W,WL=[np.zeros((len(F),GY,GX)) for _ in range(4)]
# the mist keeps its place over the land, so its cover is also gathered on a 5 m map of the slopes near the viaduct
MX,MZ,MC,MW,MH=-100,-260,5,45,40;CW,WW=np.zeros((MH,MW)),np.zeros((MH,MW))
for i,f in enumerate(F):
    if any(a<=f<=b for a,b in BAD): continue
    d=np.fromfile(f'{WD}/{f}.bin',np.float32).reshape(108,192);k=np.fromfile(f'{WD}/{f}.msk',np.uint8).reshape(108,192);im=R[i];c=np.clip((im.min(-1)-45)/150,0,1);l=im.max(-1)/255;cap=np.zeros((108,192),bool);cap[86:92,88:104]=True
    ok=(k==0)&(d>0)&(d<1000)&~binary_dilation(k==1,iterations=3)&~binary_dilation(k>1,iterations=1)&~binary_dilation(d==0,iterations=5)&~cap
    xz=np.fromfile(f'{WD}/{f}.xz',np.float32).reshape(108,192,2);ix=np.floor((xz[...,0]-MX)/MC).astype(int);iz=np.floor((xz[...,1]-MZ)/MC).astype(int);q=ok&(d<900)&(ix>=0)&(ix<MW)&(iz>=0)&(iz<MH)
    w=np.zeros((MH,MW));v=w.copy();np.add.at(w,(iz[q],ix[q]),1);np.add.at(v,(iz[q],ix[q]),c[q]);g=w>0;ww=np.minimum(w[g],6);CW[g]+=ww*v[g]/w[g];WW[g]+=ww
    # seen through the viaduct: the brightest of the neighbours, with little weight
    via=(k==8)&~binary_dilation(k&3>0,iterations=4)&~cap;mx=maximum_filter(np.where(via,c,0),7);via&=mx>.4;c=np.where(via,mx,c);l=np.where(via,maximum_filter(np.where(via,l,0),7),l);wt=np.where(via,.25,1.);ok|=via
    yy,xx=np.nonzero(ok);cx=(xx+.5)/192*GX-.5;cy=(yy+.5)/108*GY-.5;v=c[ok];lv=l[ok]
    for dx in(0,1):
        for dy in(0,1):
            ix=np.floor(cx).astype(int)+dx;iy=np.floor(cy).astype(int)+dy;w=(1-np.abs(cx-ix))*(1-np.abs(cy-iy))*wt[ok];g=(ix>=0)&(ix<GX)&(iy>=0)&(iy<GY);q=(iy[g],ix[g]);wl=w*v*v+1e-4*w
            np.add.at(W[i],q,w[g]);np.add.at(A[i],q,(w*v)[g]);np.add.at(WL[i],q,wl[g]);np.add.at(L[i],q,(wl*lv)[g])
def fill(N,W,full):
    w=np.minimum(W/full,1);v=N/np.maximum(W,1e-9);out=v*w;tot=w.copy()
    for st,ss in((.8,.35),(1.5,.7),(3,1.2),(5,2),(9,4),(15,8)):
        gw=gaussian_filter(w,(st,ss,ss),mode='nearest');r=gaussian_filter(v*w,(st,ss,ss),mode='nearest')/np.maximum(gw,1e-9);add=np.clip(1-tot,0,1)*np.clip(gw*6,0,1);out+=r*add;tot+=add
    return out/np.maximum(tot,1e-6)
c=fill(A,W,20.);l=fill(L,WL,4.);c=np.clip(c+.55*(c-gaussian_filter(c,(0,.8,.8),mode='nearest')),0,1);K=[f for f in F if (f-2208)%6==0]
o=["// mist in shot I: cover of the landscape by mist and brightness of the mist on a 20 x 11 grid every 6 frames, measured in the clip by tools/fit_mist.py (coarse numbers, no picture data; places hidden by train, steam and rider are filled from their neighbours)","const IMG={"]
for f in K: i=F.index(f);o.append(f"{f}:'"+''.join(CH[int(round(np.clip(x,0,1)*63))]+CH[int(round(np.clip((y-.5)/.5,0,1)*63))] for x,y in zip(c[i].ravel(),l[i].ravel()))+("'," if f!=K[-1] else "'};"))
conf=np.clip(gaussian_filter(np.clip(WW/20,0,1),.6)*1.3-.15,0,1)*(WW>0);m=CW/np.maximum(WW,1e-9);k=np.clip(WW/20,0,1);out=m*k;tot=k.copy()
for ss in(.7,1.5,3,8): gw=gaussian_filter(k,ss);add=np.clip(1-tot,0,1)*np.clip(gw*8,0,1);out+=gaussian_filter(m*k,ss)/np.maximum(gw,1e-9)*add;tot+=add
m=out/np.maximum(tot,1e-6);o+=[f"// the same cover on the land: {MC} m cells from x {MX}, z {MZ}, {MW} x {MH}, [cover, how well the clip shows the place]",f"const IMW={{x0:{MX},z0:{MZ},s:{MC},nx:{MW},nz:{MH},v:'"+''.join(CH[int(round(np.clip(a,0,1)*63))]+CH[int(round(b*63))] for a,b in zip(m.ravel(),conf.ravel()))+"'};"]
open(OUT,'w').write('\n'.join(o)+'\n')
