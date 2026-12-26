# glit.py <folder/> <from> <to>: glitter = single points that light up for one picture only (against the picture before AND after), share of the picture in per mille
import sys,numpy as np
from PIL import Image
from multiprocessing import Pool
D,a,b=sys.argv[1].rstrip('/')+'/',int(sys.argv[2]),int(sys.argv[3])
rd=lambda n:np.asarray(Image.open(D+'%d.jpg'%n).convert('L')).astype(np.int16)
def one(n):
    p,q,r=rd(n-1),rd(n),rd(n+1);u=(q-p>26)&(q-r>26);d=(p-q>26)&(r-q>26);return float((u|d).mean()*1000)
if __name__=='__main__':
    with Pool(4) as p:v=np.array(p.map(one,range(a+1,b-1)))
    print(D,'glitter mean %.2f  worst %.2f at %d'%(v.mean(),v.max(),a+1+int(v.argmax())),[round(float(x.mean()),1) for x in np.array_split(v,12)])
