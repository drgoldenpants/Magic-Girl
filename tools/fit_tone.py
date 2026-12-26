"""Fits the last colour step of every shot (src/41b_tone.js) to the two clips.
  python3 tools/fit_tone.py <clip1.mp4> <clip2.mp4> <folder with film frames 00000.png ... drawn WITHOUT a tone step> [--shots A,B] [--k .8] [--n 12]
Pictures of the same frame are compared by the spread of their values in each channel, so small differences of place do not matter.
Needs numpy, scipy, Pillow and ffmpeg. The table is printed; --write puts it into the source."""
import argparse,re,subprocess
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.optimize import least_squares
from concurrent.futures import ThreadPoolExecutor
A=argparse.ArgumentParser();A.add_argument('clip1');A.add_argument('clip2');A.add_argument('frames');A.add_argument('--shots');A.add_argument('--k',type=float,default=.8);A.add_argument('--n',type=int,default=12);A.add_argument('--write',action='store_true');A=A.parse_args()
SH=dict(A=(0,102),B=(102,208),C=(208,409),D=(409,784),F=(784,1079),G=(1079,1371),H=(1371,1579),I=(1579,1778),J=(1778,1884),K=(1888,2192),L=(2192,2442),M=(2442,2598),N=(2598,2744))   # film frames
W,H=320,180;Q=np.array([1,3,6,10,18,28,40,52,64,75,84,91,96,99])
def clip(n):
    c,i=(A.clip1,n) if n<1371 else (A.clip2,n-1371)
    r=subprocess.run(['ffmpeg','-v','error','-threads','1','-ss','%.4f'%max(0,(i-.4)/30),'-i',c,'-frames:v','1','-vf','scale=%d:%d:flags=area'%(W,H),'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.uint8).reshape(H,W,3)/255.
def ours(n): return np.asarray(Image.open(Path(A.frames)/('%05d.png'%n)).convert('RGB').resize((W,H),Image.BOX))/255.
keep=np.ones((H,W),bool);keep[150:166,140:180]=False   # the caption
def shot(k):
    a,b=SH[k];have=[n for n in range(a,b) if (Path(A.frames)/('%05d.png'%n)).exists()]
    if len(have)<3: return k,None
    L=[have[int(i)] for i in np.linspace(1,len(have)-2,min(A.n,len(have)-2))]
    r=np.array([np.percentile(clip(n)[keep],Q,axis=0) for n in L]);o=np.array([np.percentile(ours(n)[keep],Q,axis=0) for n in L])   # frame, quantile, channel
    T=[]
    for c in range(3):
        f=lambda p,x:np.clip((x-p[0])*p[1],1e-4,1)**p[2]
        e=lambda p:np.concatenate([((f(p,o[...,c])-r[...,c])).ravel(),np.sqrt(o[...,c].size)*np.array([.10*p[0],.03*(p[1]-1),.03*(p[2]-1)])])
        p=least_squares(e,[0,1,1],bounds=([-.08,.7,.55],[.16,1.45,1.8]),loss='soft_l1',f_scale=.06).x
        T.append((A.k*p[0],1+A.k*(p[1]-1),1+A.k*(p[2]-1)))
    T=np.array(T).T;g=np.clip((o-T[0])*T[1],1e-4,1)**T[2]
    return k,(T,np.abs(o-r).mean()*255,np.abs(g-r).mean()*255,len(L))
with ThreadPoolExecutor(3) as ex: res=list(ex.map(shot,A.shots.split(',') if A.shots else SH))
p=Path(__file__).resolve().parent.parent/'src/41b_tone.js';s=p.read_text();old=dict(re.findall(r'(\w):(\[\[.*?\]\])',re.search(r'const TONE=\{(.*?)\};',s,re.S)[1]))
for k,v in res:
    if v is None: print(k,'no frames');continue
    T,e0,e1,n=v;old[k]='['+','.join('['+','.join('%.3f'%x for x in row)+']' for row in T)+']';print('%s %2d frames: difference of the colour spread %.1f -> %.1f of 255   %s'%(k,n,e0,e1,old[k]))
if A.write: p.write_text(re.sub(r'const TONE=\{.*?\};',lambda m:'const TONE={'+',\n '.join(k+':'+old[k] for k in SH if k in old)+'};',s,flags=re.S))
