#!/usr/bin/env python3
"""yardstick.py <film or piece> [first picture] : is it one unbroken flight, and is it as rich as the train scene?

COLOUR. The picture is cut into three bands (top, middle, bottom); the mean colour of each is followed in Lab.
  jump   change from one picture to the next beyond the glide of its neighbours      limit 2.0
  drift  change within one second (30 pictures) in the band that changes least       limit 10   (all three bands at once = the light or the place changes, not the view)
DETAIL. Tiles of 20x20 in 640x360: mean difference of neighbouring points.
  detail mean over the picture      the train scene has 9-11      limit 8
  empty  share of the lower half without any texture (< 2.2)      train scene .05     limit .15
Pictures are read as they are (no sound, no scaling in time)."""
import sys,subprocess
import numpy as np
W,H=640,360
def lab(a):
    a=a/255.;a=np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
    x=a@np.array([[.4124,.2126,.0193],[.3576,.7152,.1192],[.1805,.0722,.9505]])/np.array([.9505,1.,1.089])
    f=np.where(x>.008856,np.cbrt(x),7.787*x+16/116);return np.stack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])],-1)
def main():
    film,first=sys.argv[1],int(sys.argv[2]) if len(sys.argv)>2 else 0
    p=subprocess.Popen(['ffmpeg','-v','error','-i',film,'-vf',f'scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],stdout=subprocess.PIPE)
    C,D,E=[],[],[]
    while True:
        b=p.stdout.read(W*H*3)
        if len(b)<W*H*3:break
        a=np.frombuffer(b,np.uint8).reshape(H,W,3)
        C.append([lab(a[k*120:(k+1)*120:4,::4].astype(np.float32)).mean((0,1)) for k in range(3)])
        if len(C)%5==1:
            g=a.astype(np.float32)@np.array([.3,.55,.15],np.float32);d=(np.abs(g[:,1:]-g[:,:-1])[:-1]+np.abs(g[1:]-g[:-1])[:,:-1])[:340,:620].reshape(17,20,31,20).mean((1,3));D.append(d.mean());E.append((d[8:]<2.2).mean())
    C=np.array(C);n=len(C);print(n,'pictures from',first)
    s=C[1:]-C[:-1];jump=np.zeros(n)
    for i in range(1,n-2):
        near=np.median(s[max(0,i-4):i+4],0);jump[i]=np.linalg.norm(s[i-1]-near,axis=-1).max()
    drift=np.zeros(n)
    for i in range(n-30):drift[i]=np.linalg.norm(C[i+30]-C[i],axis=-1).min()
    def runs(v,lim,gap):
        out=[];
        for i in np.where(v>lim)[0]:
            if out and i-out[-1][1]<=gap:out[-1][1]=i;out[-1][2]=max(out[-1][2],v[i])
            else:out.append([i,i,v[i]])
        return sorted(out,key=lambda r:-r[2])
    print('COLOUR JUMPS > 2.0  (picture, strength):',', '.join(f'{first+a}{"" if a==b else "-"+str(first+b)} {m:.1f}' for a,b,m in runs(jump,2.,3)[:20]) or 'none')
    print('COLOUR DRIFT > 10 in a second (from-to, strength):',', '.join(f'{first+a}-{first+b+30} {m:.0f}' for a,b,m in runs(drift,10.,6)[:20]) or 'none')
    D,E=np.array(D),np.array(E);bad=[]
    for i in range(0,len(D),6):
        d,e=D[i:i+6].mean(),E[i:i+6].mean();bad.append(f'{first+i*5}: {d:.1f}/{e:.2f}{"  <-- thin" if d<8 or e>.15 else ""}')
    print('DETAIL / EMPTY per second');print('\n'.join(bad))
if __name__=='__main__':main()
