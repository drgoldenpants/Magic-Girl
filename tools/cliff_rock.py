"""Rock, turf and colour generators for the cliff bakes: everything is computed per texel from hashed blocks, beds, joints and noise (deterministic)."""
import numpy as np
from scipy.ndimage import gaussian_filter,zoom,distance_transform_edt
from cliff_geo import Noise2,ss,mix
A1,A2,A3,A4=Noise2(21),Noise2(22),Noise2(23),Noise2(24)
def h(i,j,k=0):
    """hash of integers -> 0..1"""
    n=(np.asarray(i,np.int64)*1597334673^np.asarray(j,np.int64)*3812015801^np.int64(k)*2798796415)&0xffffffff;n=((n^(n>>15))*2246822519)&0xffffffff;n=((n^(n>>13))*3266489917)&0xffffffff;return ((n^(n>>16))&0xffffff)/16777216.
def bands(x,lo,hi,seed,n=4000):
    """random partition of a line: index, relative position, distance to the nearest boundary, size"""
    r=np.random.RandomState(seed);b=np.cumsum(lo+(hi-lo)*r.rand(n)**1.4);b-=b[n//2];i=np.clip(np.searchsorted(b,x)-1,0,n-2);a=b[i];w=b[i+1]-a;f=(x-a)/w;return i,f,np.minimum(x-a,a+w-x),w
def cells(x,width,row,seed,jit=.38):
    """partition of a line into cells of about the given width that differs from row to row: id, relative position, distance to boundary"""
    u=x/width+h(row,7,seed)*17.;k=np.floor(u);
    def b(k): return k+(h(k,row,seed+1)-.5)*2*jit
    lo=b(k);hi=b(k+1);k=np.where(u<lo,k-1,np.where(u>=hi,k+1,k));lo=b(k);hi=b(k+1);w=np.maximum(hi-lo,.05);f=(u-lo)/w;return k,f,np.minimum(u-lo,hi-u)*width
def masonry(S,Y,bed,wid,amp,seed,crack=.6,cw=.12,tilt=.8):
    """jointed beds: relief (units), block id noise 0..1, crack mask 0..1"""
    i,fy,dy,hb=bands(Y,bed[0],bed[1],seed);W=wid[0]+(wid[1]-wid[0])*h(i,3,seed+5);k,fx,dx=cells(S,W,i,seed+9)
    a=h(i,k,seed+11);b=h(k,i,seed+13);c=h(i,k,seed+17);hard=h(i,1,seed+19)
    rel=amp*((a-.5)*1.1+(hard-.5)*1.1+tilt*((b-.5)*(fx-.5)+(c-.5)*(fy-.5)*1.2))
    # bevelled edges and open joints
    e=np.minimum(dx,dy*1.2);rel-=amp*.35*np.exp(-(e/(cw*2.5))**2);op=(h(i,k,seed+23)<.45)*np.exp(-(dx/cw)**2)+(h(i,5,seed+29)<.5)*np.exp(-(dy/cw)**2)*.9;ck=np.clip(op,0,1);rel-=crack*ck
    return rel,a,ck
def wnoise(n,x,y,o,s=1.): return n.fbm(x*s,y*s,o)
def flutes(S,Y,w,amp,seed):
    """upright ribs and grooves of a cleaved wall"""
    q=S+w*1.3*(A1.fbm(S/w/5+seed,Y/w/11,3)-.5)*2;r=A2.ridge(q/w+seed*3.1,Y/w/9,4,.55);t=A3.ridge(q/w*3.1+seed,Y/w/5,3,.5);return amp*(r-.55)*1.6+amp*.32*(t-.55)*1.6
def D8(*c): return np.array(c,float)/255.
def lin(c): return np.clip(c,0,1)**2.2
def grade(t,stops):
    """colour ramp in display space: stops [(pos,(r,g,b))...]"""
    p=[s[0] for s in stops];return np.stack([np.interp(t,p,[s[1][k]/255. for s in stops]) for k in range(3)],-1)
def tussock(X,Y,sz,seed):
    """grass tufts seen from the side they grow on: height 0..1 and a value per tuft"""
    u=X/sz;v=Y/sz;i=np.floor(u);j=np.floor(v);best=np.full(X.shape,9.);bid=np.zeros(X.shape)
    for a in(-1,0,1):
        for b in(-1,0,1):
            p=i+a;q=j+b;cx=p+h(p,q,seed);cy=q+h(p,q,seed+1);r=.55+.6*h(p,q,seed+2);d=np.hypot(u-cx,v-cy)/r;m=d<best;best=np.where(m,d,best);bid=np.where(m,h(p,q,seed+3),bid)
    return np.clip(1-best*best*.55,0,1),bid
def facets(S,Y,w,hh,amp,tilt,seed,ck=.0,cw=.10,sk=0.):
    """broken faces: jittered cells, each a tilted plane; returns relief, id, crack mask"""
    u=(S+sk*Y)/w;v=Y/hh;i=np.floor(u);j=np.floor(v);d1=np.full(S.shape,99.);d2=d1.copy();ii=np.zeros(S.shape);jj=ii.copy();cu=ii.copy();cv_=ii.copy()
    for a in(-1,0,1):
        for b in(-1,0,1):
            p=i+a;q=j+b;x=p+.5+.86*(h(p,q,seed)-.5);y=q+.5+.86*(h(p,q,seed+1)-.5);d=np.hypot(u-x,v-y)*(1+.35*(h(p,q,seed+2)-.5));m=d<d1;d2=np.where(m,d1,np.minimum(d2,d));ii=np.where(m,p,ii);jj=np.where(m,q,jj);cu=np.where(m,x,cu);cv_=np.where(m,y,cv_);d1=np.where(m,d,d1)
    r=h(ii,jj,seed+3);t1=h(ii,jj,seed+4)-.5;t2=h(ii,jj,seed+5)-.5;e=(d2-d1)*min(w,hh);op=ss(.42,.75,h(ii+jj,ii,seed+6))
    rel=amp*((r-.5)+tilt*(t1*(u-cu)*2+t2*(v-cv_)*2))-amp*.18*np.exp(-(e/(cw*2.2))**2);c=np.exp(-(e/cw)**2)*op;return rel-ck*c,r,c
def beds(S,Y,lo,hi,amp,seed,brk=.5):
    """bedding: hard beds stand out as ledges whose edge is broken away in places, soft partings weather back"""
    i,f,d,hb=bands(Y,lo,hi,seed);hard=h(i,1,seed+1);n=A1.fbm(S/(hi*2.6)+hard*91,i*7.3,4)-.5;b=ss(.52,.60,A2.fbm(S/(hi*1.7)+hard*37,i*3.7,4));rel=amp*((hard-.45)*1.2+n*1.3-brk*b*1.0)
    lipd=np.minimum(f,1-f)*hb;rel-=amp*.45*np.exp(-(lipd/(.10*lo+.06))**2);under=np.exp(-((f*hb)/(.12*lo+.08))**2)*ss(.35,.8,hard);return rel,hard,np.clip(np.exp(-(lipd/(.05*lo+.05))**2)*(.4+.6*h(i,4,seed)),0,1),under
