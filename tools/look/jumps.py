# jumps.py <folder> <from> <to>: pictures that differ much more (or much less) from the one before than their neighbours do: jumps, pops, stand-stills
import sys,os,numpy as np
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
S=sys.argv[1].rstrip('/')+'/';a,b=map(int,sys.argv[2:4]);R=[n for n in range(a,b) if os.path.exists(S+f'{n}.jpg')]
with ThreadPoolExecutor(2) as e:A=list(e.map(lambda n:np.asarray(Image.open(S+f'{n}.jpg').convert('RGB').resize((160,90),2),np.float32),R))
D=[0]+[float(np.abs(A[i]-A[i-1]).mean()) if R[i]==R[i-1]+1 else np.nan for i in range(1,len(A))]
for i in range(3,len(D)-3):
    m=np.nanmedian(D[i-3:i]+D[i+1:i+4])
    if D[i]>1.5*m+.8 or D[i]<.4*m:print(R[i],round(D[i],1),'around',round(float(m),1))
M=[x.mean() for x in A];print(len(R),'pictures, brightness',[int(M[i]) for i in range(0,len(M),max(1,len(M)//16))])
