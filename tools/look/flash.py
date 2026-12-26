# flash.py <folder/> <from> <to>: counts flashes as the rule for sensitive viewers does (more than 25 % of the picture, brightness change of 10 % of white, there and back; at most 3 a second)
import sys,numpy as np
from PIL import Image
from multiprocessing import Pool
D,a,b=sys.argv[1].rstrip('/')+'/',int(sys.argv[2]),int(sys.argv[3])
def rd(n):
    im=np.asarray(Image.open(D+'%d.jpg'%n).convert('RGB').resize((64,36),Image.BOX)).astype(float)/255
    l=np.where(im<=.04045,im/12.92,((im+.055)/1.055)**2.4)
    return l@np.array([.2126,.7152,.0722])
if __name__=='__main__':
    with Pool(4) as p:L=np.array(p.map(rd,range(a,b)))
    N=len(L);ext=np.zeros((N,)+L.shape[1:]);cur=L[0].copy();dr=np.zeros(L.shape[1:]);cnt=np.zeros((N,)+L.shape[1:],bool)
    # turning points of the brightness of every field: a change of 0.1 or more in one direction after one in the other
    lo=L[0].copy();hi=L[0].copy()
    for i in range(1,N):
        x=L[i];lo=np.minimum(lo,x);hi=np.maximum(hi,x)
        up=(x-lo>=.1)&(dr<=0)&(lo<.8);dn=(hi-x>=.1)&(dr>=0)&(x<.8)
        cnt[i]=up|dn;dr=np.where(up,1,np.where(dn,-1,dr));lo=np.where(up|dn,x,lo);hi=np.where(up|dn,x,hi)
    area=cnt.reshape(N,-1).mean(1);big=[(a+i,round(float(area[i]),2)) for i in range(N) if area[i]>.12]
    print('pictures with a quick change in more than 12 % of the picture:',big[:60])
    # fields that change more than 6 times (3 flashes) within 30 pictures
    c=np.cumsum(cnt.astype(int),0);w=c.copy();w[30:]-=c[:-30];f=(w>6).reshape(N,-1).mean(1);i=int(f.argmax());print('largest share of the picture with more than 3 flashes a second: %.3f at %d'%(f[i],a+i))
