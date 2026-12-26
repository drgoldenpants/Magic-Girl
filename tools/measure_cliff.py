"""measure_cliff.py : turns the rectified clip samples (o_hard/cliff/rect*.npy, made while surveying) into coarse layout maps: blue = share of grass, green = share of pale rock, red = seen at all.
They are smoothed over about 2 units; no picture content goes into the film."""
import sys,os,numpy as np,cv2
from scipy.ndimage import gaussian_filter
O=os.environ['OUT']+'/cliff/';LM=os.path.dirname(os.path.abspath(__file__))+'/landmarks/'
sg=lambda x,a,b:np.clip((x-a)/(b-a),0,1)
def classes(a,sig,wmin=1e-6):
    w=(a[...,3]>wmin).astype(float);b,g,r=[a[...,k] for k in range(3)];L=.114*b+.587*g+.299*r+4;gm=sg((g-.5*(r+b))/L,.10,.30)*sg(g-b,4,16);sea=sg((b-r)/L,.45,.8)*sg(L,30,60);pale=sg((r-b)/L,.10,.42)*(1-gm)*sg(L,34,74);w=w*(1-sea)
    n=gaussian_filter(w,sig)+1e-6;return [gaussian_filter(x*w,sig)/n for x in(gm,pale)]+[sg(n,.05,.35),gaussian_filter(L*w,sig)/n]
def save(n,c): cv2.imwrite(LM+n+'.png',np.clip(np.stack(c[:3],-1)*255,0,255).astype(np.uint8))
a=np.load(O+'rect.npy').copy();a[100:134,680:730,3]=0;a[:12,590:800,3]=0;a[:,1015:1085,3]=0;a[:,1310:,3]=0;c=classes(a,(2.0,2.0));save('D_wall',c);np.save(O+'wall_lum.npy',np.stack([c[3],c[2]]).astype('f4'))
if os.path.exists(O+'rect_spur.npy'): c=classes(np.load(O+'rect_spur.npy'),(3,3));save('D_spur',c);np.save(O+'spur_lum.npy',np.stack([c[3],c[2]]).astype('f4'))
# cap crag: two views of the clip, the later one where the first has no data
if os.path.exists(O+'rect_cap2.npy'):
    a=np.load(O+'rect_cap2.npy');c=classes(a,(3,3));save('D_cap',c);np.save(O+'cap_lum.npy',np.stack([c[3],c[2]]).astype('f4'))
