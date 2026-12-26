"""Volume-renders steam puffs for the viaduct shot. Each cell keeps how much light reaches the eye from six sides (right, left, top, bottom, behind, viewer side) and the coverage,
so that the scene can relight a turning card with any sun and sky.   usage: python tools/bake_steam.py assets/I_steam.webp [cell] [quality]
Picture: 7 grey rows (right, left, top, bottom, behind, front, coverage), 8 puffs per row. Light is stored divided by coverage, as square root."""
import sys,os,numpy as np,cv2
from scipy.ndimage import gaussian_filter,gaussian_filter1d,zoom
from scipy.spatial import cKDTree
O=sys.argv[1];C=int(sys.argv[2]) if len(sys.argv)>2 else 224;Q=int(sys.argv[3]) if len(sys.argv)>3 else 66;NX,NZ=224,144
def worley(pts,freq,rng):
    """1 at cell centres, 0 at the borders: the round bumps of a cauliflower"""
    n=int(freq**3*8*1.0);f=rng.uniform(-1.15,1.15,(n,3));d,_=cKDTree(f).query(pts,workers=2);return 1-np.clip(d*freq*.95,0,1)**1.3
def fbm(shape,beta,rng,cut=2.):
    g=np.meshgrid(*[np.fft.fftfreq(n)*n for n in shape[:2]],np.fft.rfftfreq(shape[2])*shape[2],indexing='ij');k=np.sqrt(sum(a*a for a in g));k[0,0,0]=1;s=(rng.normal(size=k.shape)+1j*rng.normal(size=k.shape))*np.where(k<cut,0,k**(-beta/2-1));a=np.fft.irfftn(s,s=shape,axes=(0,1,2));return a/a.std()
def zm(a): return zoom(a,(NX/a.shape[0],NX/a.shape[1],NZ/a.shape[2]),order=1)
def puff(seed,kind):
    rng=np.random.default_rng(seed);x=np.linspace(-1,1,NX);z=np.linspace(-1,1,NZ);Y,X,Z=np.meshgrid(-x,x,z,indexing='ij');P=np.stack([X,Y,Z],-1).reshape(-1,3).astype(np.float32)*(.74 if kind<5 else .80)
    n=rng.integers(7,11);a=rng.uniform(0,6.283,n);r=rng.uniform(.10,.40,n);c=np.stack([np.cos(a)*r*1.05,rng.uniform(-.30,.30,n),np.sin(a)*r*.8],1);R=rng.uniform(.30,.50,n)*(1-.35*np.linalg.norm(c,axis=1))
    warp=np.stack([fbm((40,40,32),2.6,rng) for _ in range(3)],-1);warp=np.stack([zm(warp[...,i]) for i in range(3)],-1).reshape(-1,3).astype(np.float32);Pw=P+warp*(.045 if kind<5 else .10)
    d=np.max([1-np.linalg.norm((Pw-ci)*[1,1.06,1],axis=1)/ri for ci,ri in zip(c,R)],0)
    w=worley(Pw,2.6,rng)*.30+worley(Pw,5.5,rng)*.17+worley(Pw,11.,rng)*.09+worley(Pw,20.,rng)*.045;f=(d+w-.36).reshape(NX,NX,NZ)
    f+=.05*zm(fbm((80,80,64),2.0,rng));soft=.10+.16*np.clip(.5-Y*.9,0,1) if kind<5 else .42  # crisp on top, frayed below; the last ones are thin wisps
    den=np.clip(f/soft,0,1);den=den*den*(3-2*den);rim=np.clip((.99-np.sqrt(X**2+Y**2))/.12,0,1);den*=rim*rim*(3-2*rim);den*=np.clip((1-np.abs(Z))/.1,0,1)
    if kind>=5: den*=np.clip(.55+.5*zm(fbm((40,40,32),2.4,rng,3.)),0,1.3)
    return den.astype(np.float32)
def light(den,ax,flip,sig):
    """light that enters from one side: beam attenuation plus softened multiple scattering"""
    a=np.flip(den,ax) if flip else den;t=np.cumsum(a,ax)*sig*2/den.shape[ax]
    for s in(3.,): t=gaussian_filter(t,[0 if i==ax else s*.5 for i in range(3)])
    L=.62*np.exp(-t)+.30*np.exp(-t*.33)+.16*np.exp(-t*.10);L=np.flip(L,ax) if flip else L
    return L
cells=[[] for _ in range(7)]
for k in range(8):
    den=puff(20+k,k);sig=13. if k<5 else 5.;dz=2/NZ;tau=np.cumsum(den[:,:,::-1],2)[:,:,::-1]*sig*dz;T=np.exp(-(tau-den*sig*dz));w=T*(1-np.exp(-den*sig*dz));al=w.sum(2) # viewer at +z (last index)
    soft=gaussian_filter(den,2.5);LL=[]
    for ax,flip in((1,True),(1,False),(0,False),(0,True),(2,False),(2,True)): # right, left, top, bottom, behind, front
        L=light(den,ax,flip,sig);L=.80*L+.35*gaussian_filter(L,7.);L*=1-.22*np.clip(soft*1.15-.1,0,1);LL.append((w*L).sum(2)/np.maximum(al,1e-3))
    al=np.clip(al,0,1)
    for i,a in enumerate(LL+[al]):
        a=a.astype(np.float32)
        if i<6:
            v=np.clip(al*4,0,1);g=a*v;h=v.copy()
            for r in(2.,6.,16.): b=gaussian_filter(g,r);q=gaussian_filter(h,r);g=np.where(v>.9,g,g*v+(1-v)*b/np.maximum(q,1e-4));h=np.maximum(v,np.clip(q*8,0,1))
            a=np.clip(g/np.maximum(h,1e-3),0,1)**.5
        cells[i].append(cv2.resize(a,(C,C),interpolation=cv2.INTER_AREA))
    print('puff',k,'cover %.2f'%al.mean(),'light',[round(float((x*al).sum()/al.sum()),2) for x in LL],flush=True)
im=np.vstack([np.hstack(r) for r in cells]);im=(np.clip(im,0,1)*255+.5).astype(np.uint8);cv2.imwrite(O,im,[cv2.IMWRITE_WEBP_QUALITY,Q]);print(im.shape,os.path.getsize(O)//1024,'KB')
