# finds places where the film changes from picture to picture in a way the clip does not: usage check_jumps.py <folder with NNNNN.png> <clip 1> <clip 2> [top n]
import sys,subprocess,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
import cv2
cv2.setNumThreads(1)
D,C1,C2=sys.argv[1:4];TOP=int(sys.argv[4]) if len(sys.argv)>4 else 16;W,H=192,108
def clip(p):
    r=subprocess.run(['ffmpeg','-v','error','-threads','2','-i',p,'-vf',f'scale={W}:{H}:flags=area','-pix_fmt','gray','-f','rawvideo','-'],stdout=subprocess.PIPE,check=True).stdout
    return np.frombuffer(r,np.uint8).reshape(-1,H,W)
c1,c2=clip(C1),clip(C2)
import os
N=[n for n in range(0,2744,2) if os.path.exists(f'{D}/{n:05d}.png')]
rd=lambda n:np.asarray(Image.open(f'{D}/{n:05d}.png').convert('L').resize((W,H),Image.BOX))
with ThreadPoolExecutor(2) as ex: A=dict(zip(N,ex.map(rd,N)))
B=lambda n:c1[n] if n<1371 else c2[min(n-1371,len(c2)-1)]
gx,gy=np.meshgrid(np.arange(W,dtype=np.float32),np.arange(H,dtype=np.float32))
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
def res(a,b):   # what is left of the change after the movement is taken out
    f=dis.calc(b,a,None);w=cv2.remap(a,gx+f[...,0],gy+f[...,1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    d=np.abs(w.astype(float)-b)[6:-6,8:-8];return d.mean()/(b.std()+12)*100
CUT=[102,208,409,693,784,1079,1371,1579,1778,1884,2192,2442,2598]
P=[n for n in N if n+2 in A and not any(n<c<=n+2 and c!=693 for c in CUT)]
r=np.array([[res(A[n],A[n+2]),res(B(n),B(n+2))] for n in P]);P=np.array(P)
loc=np.array([[np.median(r[abs(P-n)<=16,k]) for k in(0,1)] for n in P])
sc=(r[:,0]-loc[:,0])-np.maximum(0,r[:,1]-loc[:,1])
used=[];print('film frame  second  film  usual  clip  usual')
for i in np.argsort(-sc):
    if any(abs(P[i]-u)<8 for u in used):continue
    used.append(P[i]);print(f'{P[i]:6d}   {P[i]/30:6.2f}  {r[i,0]:5.1f} {loc[i,0]:5.1f}  {r[i,1]:5.1f} {loc[i,1]:5.1f}')
    if len(used)>=TOP:break
