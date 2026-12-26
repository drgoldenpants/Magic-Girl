"""fit_cliff.py renderdir frames : compares rendered frames of the cliff shot with the clip and stores a coarse grid of colour corrections per surface
(tools/landmarks/D_fit.npz, about one value per 6-10 units); pack_cliff.py multiplies them into the baked light.  Measurement only: block means, no picture."""
import sys,os,numpy as np,cv2
from scipy.ndimage import gaussian_filter
S='/tmp/claude-0/s/147426593606/scratchpad/';O=os.environ['OUT']+'/cliff/';sys.path.insert(0,O);import cam as K
LM=os.path.dirname(os.path.abspath(__file__))+'/landmarks/D_fit.npz'
TM=lambda x:np.clip(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0,1)**(1/2.2)
_x=np.r_[0,np.geomspace(1e-5,9,6000)];inv=lambda y:np.interp(np.clip(y,0,.985),TM(_x),_x)
G={'wall':(12,72),'plat':(26,26),'spur':(9,34),'cap':(9,18),'r_fin':(4,10),'r_shelf':(4,10),'r_ledge':(4,8),'r_ledge2':(3,6),'r_far':(3,16)}
BOX=[(409,630,170,1040,660),(424,660,190,940,680),(440,620,250,840,590),(470,600,205,840,450),(500,540,180,800,450),(524,585,265,725,485),(610,580,265,735,520),(640,535,265,700,505),(664,525,265,685,485),(692,515,265,685,475)]
def main(d,frames,k=.75):
    Z={n:np.load(O+n+'.npz') for n in G};cell={}
    for n,(gy,gx) in G.items():
        P=Z[n]['P'];h,w=P.shape[:2];st=max(1,h//512);I,J=np.meshgrid(np.arange(0,w,st),np.arange(0,h,st));q=P[J,I].reshape(-1,3).astype(float);m=np.ones(len(q),bool)
        if 'mask' in Z[n]: m=Z[n]['mask'][J,I].ravel()
        cell[n]=(q[m],((J+.5)/h*gy).ravel()[m],((I+.5)/w*gx).ravel()[m])
    acc={n:np.zeros(g+(3,)) for n,g in G.items()};wt={n:np.zeros(g) for n,g in G.items()};ks=list(G)
    for f in frames:
        a=cv2.imread(S+'ref/f/%04d.jpg'%(f+1));b=cv2.imread(d+'/%04d.png'%f)
        if b is None: continue
        A,B=[inv(cv2.resize(x.astype('f4'),(160,90),interpolation=cv2.INTER_AREA)[...,::-1]/255.) for x in(a,b)];Id=np.full(160*90,-1);R=np.zeros(160*90);C=R.copy();pts=[]
        for i,n in enumerate(ks):
            if n=='cap' and f>=504 or n=='spur' and not 506<=f<640: continue
            q,r,c=cell[n];u=K.proj(f,q);ok=(u[:,2]>.8)&(u[:,0]>=0)&(u[:,0]<1280)&(u[:,1]>=0)&(u[:,1]<720)&(q[:,1]>0);u=u[ok];pts.append(np.c_[(u[:,1]//8).astype(int)*160+(u[:,0]//8).astype(int),u[:,2],np.full(len(u),i),r[ok],c[ok]])
        p=np.concatenate(pts);p=p[np.argsort(-p[:,1],kind='stable')];ix=p[:,0].astype(int);Id[ix]=p[:,2];R[ix]=p[:,3];C[ix]=p[:,4];Id=Id.reshape(90,160);R=R.reshape(90,160);C=C.reshape(90,160)
        e=cv2.erode((Id+1).astype(np.uint8),np.ones((3,3)))==cv2.dilate((Id+1).astype(np.uint8),np.ones((3,3)));x=[np.interp(f,[q[0] for q in BOX],[q[j] for q in BOX])/8 for j in range(1,5)];e[int(x[1]):int(x[3])+1,int(x[0]):int(x[2])+1]=False;e[78:82,74:86]=False
        l=np.clip(np.log((A+.0025)/(B+.0025)),-1.8,1.8)
        for i,n in enumerate(ks):
            m=e&(Id==i)&(not(n=='wall' and f>640))
            if m.sum(): gy,gx=G[n];r=np.clip(R[m].astype(int),0,gy-1);c=np.clip(C[m].astype(int),0,gx-1);np.add.at(acc[n],(r,c),l[m]);np.add.at(wt[n],(r,c),1)
    old=dict(np.load(LM)) if os.path.exists(LM) and '-new' not in sys.argv else {};o={}
    for n in ks:
        w=np.minimum(wt[n],60.);v=acc[n]/np.maximum(wt[n],1)[...,None];s=lambda q,z:gaussian_filter(q,(z,z)+(0,)*(q.ndim-2),mode='nearest');w1=s(w,.55);w2=s(w,2.5);v1=s(v*w[...,None],.55)/(w1+1e-3)[...,None];v2=s(v*w[...,None],2.5)/(w2+1e-3)[...,None];t=np.clip(w1/8,0,1)[...,None];g=(v1*t+v2*(1-t)*np.clip(w2/2,0,1)[...,None])*k
        g=np.clip(old.get(n,0)+g,-1.9,1.9);o[n]=g.astype('f2');m=wt[n]>8;print(n,'cells',int(m.sum()),'mean log change',(v[m].mean(0)).round(2) if m.any() else '','rms',np.sqrt((v[m]**2).mean()).round(2) if m.any() else '')
    np.savez_compressed(LM,**o)
main(sys.argv[1],[int(x) for x in sys.argv[2].split(',')])
