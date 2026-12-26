"""pack_cliff.py : surfaces + baked light -> assets/D_geo.bin.gz (smooth base grid + displacement along its normal) and assets/D_<name>.webp (lit colour, display coded).
Large areas are brought to the brightness and hue that the clip shows there (class means and a coarse 12-unit grid of measured colours)."""
import sys,os,json,gzip,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scipy.ndimage import gaussian_filter,map_coordinates
O=os.environ['OUT']+'/cliff/';A=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/assets/'
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
TM=lambda x:np.clip(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0,1)**(1/2.2)
_x=np.r_[0,np.geomspace(1e-5,12,6000)];_y=TM(_x);inv=lambda y:np.interp(np.clip(y,0,.985),_y[:np.argmax(_y>=.99999) or None],_x[:np.argmax(_y>=.99999) or None])
# name: geometry grid, base grid, sun and sky strength, clip samples, cell of the coarse grid in samples, strength, webp quality, output size
SH={'wall':dict(g=(900,92),b=(120,16),ks=1.0,ka=.42,rect='rect.npy',cell=9,k=.8,q=60,size=(3584,448)),
    'spur':dict(g=(420,132),b=(96,24),ks=1.0,ka=.42,rect='rect_spur.npy',cell=40,k=.6,q=66,size=(1536,512)),
    'cap':dict(g=(300,120),b=(60,22),ks=1.0,ka=.42,rect='rect_cap2.npy',cell=40,k=.6,q=64,size=(1024,384)),
    'plat':dict(g=(170,190),b=(60,60),ks=1.0,ka=.42,rect='rect_field.npy',cell=22,k=.7,q=58,size=(1024,1024))}
def cr(m,n):
    """uniform Catmull-Rom weights: m samples from n control points"""
    W=np.zeros((m,n));x=np.arange(m)/(m-1)*(n-1);i=np.minimum(x.astype(int),n-2);t=x-i;w=[-.5*t+t*t-.5*t**3,1-2.5*t*t+1.5*t**3,.5*t+2*t*t-1.5*t**3,-.5*t*t+.5*t**3]
    for k in range(4): np.add.at(W,(np.arange(m),np.clip(i+k-1,0,n-1)),w[k])
    return W
def samp(a,gx,gy,s=.35):
    ny,nx=a.shape[:2];y=np.arange(gy)/(gy-1)*ny-.5;x=np.arange(gx)/(gx-1)*nx-.5;Y,X=np.meshgrid(y,x,indexing='ij');f=(s*ny/gy,s*nx/gx);return np.stack([map_coordinates(gaussian_filter(a[...,k].astype(float),f,mode='nearest'),[Y,X],order=1,mode='nearest') for k in range(a.shape[2])],-1)
def geo(n,P,o,mask=None):
    gx,gy=o['g'];bx,by=o['b'];S=samp(P,gx,gy);Wu,Wv=cr(gx,bx),cr(gy,by);B=np.einsum('ab,bck,dc->adk',np.linalg.pinv(Wv),S,np.linalg.pinv(Wu));lo=B.min((0,1));hi=B.max((0,1));q=np.round((B-lo)/(hi-lo)*65535).astype(int);R=np.einsum('ab,bck,dc->adk',Wv,lo+q/65535.*(hi-lo),Wu)
    N=np.cross(np.gradient(R,axis=1),np.gradient(R,axis=0));N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-9;d=((S-R)*N).sum(-1);dm=float(np.percentile(abs(d),99.95)*1.05);e=np.linalg.norm(S-R-N*np.clip(d,-dm,dm)[...,None],axis=-1);D=np.round(np.clip(d/dm,-1,1)*127).astype(int)
    print(n,'geometry',S.shape,'relief',round(dm,2),'left out',e.mean().round(3),np.percentile(e,99).round(2),flush=True);
    pl=[]
    for k in range(3): z=np.diff(q[...,k],axis=1,prepend=0);z=((z+32768)&65535)-32768;z=np.where(z>=0,2*z,-2*z-1);pl+=[(z&255).astype('u1').ravel(),(z>>8).astype('u1').ravel()]
    pl.append((np.diff(D,axis=1,prepend=0)&255).astype('u1').ravel());h=dict(n=n,g=[gx,gy],b=[bx,by],lo=[round(float(v),3) for v in lo],hi=[round(float(v),3) for v in hi],d=round(dm,4))
    if mask is not None: m=samp(mask[...,None].astype(float),gx,gy,.1)[...,0]>.5;h['mask']=1;pl.append(np.diff(m.astype(int),axis=1,prepend=0).astype('i1').astype('u1').ravel())
    return h,pl
def colour(n,z,o):
    _,x=light(n,o['ks'],o['ka'])
    # measured colours
    r=np.load(O+o['rect']).astype(float);w=(r[...,3]>0)*1.;t=inv(r[...,2::-1]/255.);b,g,rr=[cv2.GaussianBlur(r[...,i],(0,0),1.2) for i in range(3)];L=.114*b+.587*g+.299*rr+4;gm=ss(.10,.26,(g-.5*(rr+b))/L);sea=ss(.45,.8,(b-rr)/L)*ss(30,60,L);w=w*(1-sea)
    if n=='wall': w[100:134,680:730]=0;w[:12,590:800]=0;w[:,1015:1085]=0;w[:,1310:]=0
    mj,mi=[z[q].astype(float) for q in('mj','mi')];mi2,mj2=(mi,mj) if 'swap' not in z else (mi,mj)
    at=lambda a:map_coordinates(a,[mj2,mi2] if 'swap' not in z else [mj2,mi2],order=1,mode='nearest');kn=z['kn'].astype(float)*at(cv2.GaussianBlur(w,(0,0),2.))
    G=z['grass'].astype(float);out=x.copy()
    PL=z['pale'].astype(float) if n=='wall' else 0*G;dk=ss(78,52,L) if n=='wall' else np.ones_like(L)
    for nm,mc,mm in(('grass',gm,G),('rock',(1-gm)*dk,(1-G)*(1-PL)),('pale',(1-gm)*ss(88,112,L)*(n=='wall'),PL)):
        if mm.sum()<1: continue
        a=(t*(w*mc)[...,None]).sum((0,1))/(w*mc).sum();a=inv(np.array(AIM[n,nm])/255.) if (n,nm) in AIM else a;q=(x*(kn*mm)[...,None]).sum((0,1))/max((kn*mm).sum(),1e-6);f=a/np.maximum(q,1e-6);fl=float(np.clip((a@[.25,.65,.1])/max(q@[.25,.65,.1],1e-6),.4,1.45 if nm=='pale' else 2.2));f=fl*np.clip(f/fl,.6,1.4)**(1. if (n,nm) in AIM else np.array([.6,.6,.5]))*[1,1,1 if (n,nm) in AIM else .92];print(n,nm,'gain',f.round(2),'clip',(TM(a)*255).round(),'mine',(TM(q)*255).round(),flush=True);out*=(1+(f-1)[None,None]*mm[...,None])
    # coarse brightness layout
    ce=o['cell'];H,W=w.shape;gy,gx=H//ce+1,W//ce+1;J=np.clip((mj2/ce).astype(int),0,gy-1);I=np.clip((mi2/ce).astype(int),0,gx-1);lum=lambda q:q@np.array([.25,.65,.10])
    jj,ii=np.meshgrid(np.arange(H)//ce,np.arange(W)//ce,indexing='ij');cn=np.zeros((gy,gx));cw=cn.copy();mn=cn.copy();mw=cn.copy();np.add.at(cn,(jj,ii),lum(t)*w);np.add.at(cw,(jj,ii),w);np.add.at(mn,(J,I),lum(out)*kn);np.add.at(mw,(J,I),kn)
    # where the clip samples are sparse the cell keeps gain 1
    ok=(cw>.25*ce*ce)&(mw>30);ga=np.where(ok,np.log(np.maximum(cn,1e-9)/np.maximum(cw,1e-9)/np.maximum(mn/np.maximum(mw,1e-9),1e-9)+1e-9),0);ga=np.clip(ga,-1.1,.8)*o['k'];ga=gaussian_filter(ga,.6);gg=map_coordinates(ga,[mj2/ce-.5,mi2/ce-.5],order=1,mode='nearest')*np.clip(kn,0,1);print(n,'layout gain',np.exp(ga[ok]).min().round(2),np.exp(ga[ok]).mean().round(2),np.exp(ga[ok]).max().round(2),flush=True)
    return out*np.exp(gg)[...,None]
def light(n,ks,ka):
    z=np.load(O+n+'.npz');c=np.clip(z['col'],0,1).astype(float)**2.2;s,k=[np.load(O+n+'_%s.npy'%q).astype('f4') for q in('sun','sky')];s=np.stack([cv2.bilateralFilter(s[...,i],5,.25,1.4) for i in range(3)],-1);k=np.stack([cv2.bilateralFilter(k[...,i],7,.15,2.) for i in range(3)],-1)
    return z,c*(s*np.array([1.07,1.0,.88])*ks+k*np.array([1.02,1.,.94])*ka)
FIT=os.path.dirname(os.path.abspath(__file__))+'/landmarks/D_fit.npz'
def fit(n,shape):
    """coarse colour corrections measured on rendered frames (fit_cliff.py)"""
    z=np.load(FIT) if os.path.exists(FIT) and '-nofit' not in sys.argv else {}
    if n not in z: return 1.
    g=z[n].astype(float);h,w=shape;l=g@np.array([.25,.65,.1]);g=np.repeat(np.clip(l,-.8,.8)[...,None],3,-1) if n[:2]=='r_' else (np.clip(l,-1.1,.28) if n in('spur','cap') else l)[...,None]+np.clip((g[...,0]-g[...,2])/2,-.45 if n in('wall','plat') else -.16,.40 if n in('wall','plat') else .18)[...,None]*np.array([1.,.05,-1.])*(.6 if n=='wall' else .75) # only warm/cool, no green/magenta
    Y,X=np.meshgrid((np.arange(h)+.5)/h*g.shape[0]-.5,(np.arange(w)+.5)/w*g.shape[1]-.5,indexing='ij');return np.exp(np.stack([map_coordinates(g[...,k],[Y,X],order=1,mode='nearest') for k in range(3)],-1))
AIM={('plat','grass'):(99,121,42),('spur','grass'):(104,118,28),('cap','grass'):(104,119,28),('spur','rock'):(168,141,109),('cap','rock'):(166,143,110),('wall','pale'):(106,92,68)}
def rocks(keep):
    """all free-standing rocks in one picture; each keeps a 3 texel border"""
    from bake_cliff import ROCKS
    W,x,y,rowh,L=1024,0,0,0,[];names=sorted(list(ROCKS)+['far'],key=lambda n:-np.load(O+'r_%s.npz'%n)['P'].shape[0])
    for n in names:
        z,c=light('r_'+n,1.15 if n[:2]=='sk' else 1.0,dict(fin=.22,shelf=.24,ledge=1.15,ledge2=1.0,sk1=.20,sk2=.20,sk3=.20,sk4=.24,sk5=.24).get(n,.42));im=TM(c*(1. if n in('shelf','ledge','ledge2') else fit('r_'+n,c.shape[:2])));h,w=im.shape[:2]
        if x+w>W: x=0;y+=rowh;rowh=0
        L.append((n,z,im,x,y));x+=w;rowh=max(rowh,h)
    H=y+rowh;A_=np.zeros((H,W,3));print('atlas',W,H)
    for n,z,im,x,y in L:
        h,w=im.shape[:2];i=cv2.copyMakeBorder(cv2.resize(im,(w-6,h-6),interpolation=cv2.INTER_AREA),3,3,3,3,cv2.BORDER_REPLICATE);A_[y:y+h,x:x+w]=i;P=z['P'];g=(max(40,w//5),max(24,h//5)) if n!='far' else (200,34);hd,pl=geo('r_'+n,P,dict(g=g,b=(max(12,g[0]//5),max(9,g[1]//4)) if n!='far' else (90,16)));hd['uv']=[(x+3.5)/W,(y+3.5)/H,(x+w-3.5)/W,(y+h-3.5)/H];keep['r_'+n]=np.array([json.dumps(hd),np.concatenate(pl)],dtype=object)
    im=np.clip(A_*255,0,255).round().astype(np.uint8)[...,::-1];cv2.imwrite(A+'D_rocks.webp',im,[cv2.IMWRITE_WEBP_QUALITY,66]);cv2.imwrite(O+'rocks_fin.jpg',im,[1,92]);print('rocks texture',im.shape,os.path.getsize(A+'D_rocks.webp')//1024,'KB')
def shore(keep):
    """distance to the water line (land negative) and height of the land, coarse for the bay and fine for the foot of the wall"""
    from bake_cliff import ROCKS
    P=np.load(O+'wall.npz')['P'];Y=P[...,1];j=np.argmax(Y>.2,axis=0);i=np.arange(P.shape[1]);f=np.stack([P[j,i,0],-P[j,i,2]],1);f=gaussian_filter(f,(1.5,0));poly=np.r_[f,[[-900,f[-1,1]],[-900,f[0,1]]]]
    for n,x0,n0,dx,w,h,rg,hm in(('far',-280,-70,1.64,256,342,(-6,58),170.),('near',-126,84,.36,256,400,(-4,12),60.)):
        q=4 if n=='near' else 5;m=np.zeros((h*q,w*q),np.uint8);T=lambda p:np.round((p-[x0,n0])/dx*q-.5).astype(np.int32);cv2.fillPoly(m,[T(poly)],1)
        for r in ROCKS: cv2.fillPoly(m,[T(np.load(O+'r_%s.npz'%r)['foot'].astype(float))],1)
        d=np.where(m>0,-cv2.distanceTransform(m,cv2.DIST_L2,5),cv2.distanceTransform(1-m,cv2.DIST_L2,5))*dx/q;d=cv2.resize(d.astype('f4'),(w,h),interpolation=cv2.INTER_AREA);d=gaussian_filter(d,.6);hh=np.zeros((h,w))
        for r in ['wall','cap','spur']+['r_'+k for k in ROCKS if k not in('block','stack')]:
            p=np.load(O+r+'.npz')['P'][::2,::2].reshape(-1,3);a=((p[:,0]-x0)/dx).astype(int);b=((-p[:,2]-n0)/dx).astype(int);ok=(a>=0)&(b>=0)&(a<w)&(b<h);np.maximum.at(hh,(b[ok],a[ok]),p[ok,1])
        hh=np.maximum(cv2.morphologyEx(hh.astype('f4'),cv2.MORPH_CLOSE,np.ones((5,5))),0);inl=cv2.resize(cv2.fillPoly(np.zeros((h*q,w*q),np.uint8),[T(poly)],1).astype('f4'),(w,h),interpolation=cv2.INTER_AREA)>.5;hh=np.where(inl&(hh<20),60,hh)
        a=np.clip((d-rg[0])/(rg[1]-rg[0])*255,0,255).round().astype(int);b=np.clip(hh/hm*255,0,255).round().astype(int);e=lambda v:(np.diff(v,axis=1,prepend=0)&255).astype('u1').ravel();keep['m_'+n]=np.array([json.dumps(dict(map=n,w=w,h=h,x=x0,n=n0,dx=dx,lo=rg[0],hi=rg[1],hm=hm)),np.r_[e(a),e(b)]],dtype=object);cv2.imwrite(O+'shore_%s.png'%n,np.dstack([a,b,a*0]).astype(np.uint8)[::-1])
def rim(img,z):
    """the turf strip over the edge takes the colour of the grassland behind it"""
    pl=np.load(O+'plat_lit.npy');h,w=pl.shape[:2];ny=img.shape[0];nl=ny//14;P=z['P'][-nl:].astype(float);top=z['P'][ny-nl-1].astype(float);dx,dz=P[-1,:,0]-top[:,0],P[-1,:,2]-top[:,2];l=np.hypot(dx,dz)+1e-6;x=P[...,0]+dx/l*7.5;n=-(P[...,2]+dz/l*7.5);u=np.where(x>-460,.66*(-x-20)/440,.66+.34*np.log(np.maximum(-x,460)/460)/np.log(3600/460.));v=np.where(n<760,.74*(n+130)/890,.74+.26*np.log(np.maximum(n,760)/760)/np.log(3400/760.))
    g=np.stack([map_coordinates(pl[...,k].astype(float),[v*h-.5,u*w-.5],order=1,mode='nearest') for k in range(3)],-1);t=np.hypot(P[...,0]-top[:,0],P[...,2]-top[:,2])[...,None];k=ss(.3,3.2,t+1.6*(gaussian_filter(np.random.RandomState(3).rand(nl,img.shape[1]),(1.5,2.5))[...,None]-.5)*6);m=img[-nl:]@[.25,.65,.1];ref=gaussian_filter(m,(2,8))+1e-6
    out=img.copy();out[-nl:]=img[-nl:]*(1-k)*np.minimum(1,1.25*gaussian_filter(g@[.25,.65,.1],(2,8))/ref)[...,None]+g*k*(.8+.2*np.clip(m/ref,.5,1.5))[...,None]
    # the slope right below the edge must not outshine the field
    return out
def main(names):
    f=O+'geo.npz';keep=dict(np.load(f,allow_pickle=True)) if os.path.exists(f) else {}
    for n in names:
        if n=='rocks': rocks(keep);continue
        if n=='shore': shore(keep);continue
        o=SH[n];z=np.load(O+n+'.npz');h,pl=geo(n,z['P'],o,z['mask'] if 'mask' in z else None);keep[n]=np.array([json.dumps(h),np.concatenate(pl)],dtype=object)
        if '-geo' in sys.argv: continue
        lit=colour(n,z,o)*fit(n,z['P'].shape[:2])
        if n=='plat': np.save(O+'plat_lit.npy',lit.astype('f4'))
        if n=='wall': lit=rim(lit,z)
        y=TM(lit);im=(np.clip(y,0,1)*255);W,H=o['size']
        if (im.shape[1],im.shape[0])!=(W,H): im=cv2.resize(im,(W,H),interpolation=cv2.INTER_AREA if W<im.shape[1] else cv2.INTER_CUBIC)
        im=np.clip(im,0,255).round().astype(np.uint8)[...,::-1];cv2.imwrite(A+'D_%s.webp'%n,im,[cv2.IMWRITE_WEBP_QUALITY,o['q']]);cv2.imwrite(O+n+'_fin.jpg',im[::-1],[1,92]);print(n,'texture',im.shape,os.path.getsize(A+'D_%s.webp'%n)//1024,'KB',flush=True)
    np.savez(f,**keep);hs=[];data=[]
    for n in keep: a=keep[n];hs.append(json.loads(str(a[0])));data.append(a[1])
    j=json.dumps(hs).encode();raw=len(j).to_bytes(4,'little')+j+b''.join(d.tobytes() for d in data);open(A+'D_geo.bin.gz','wb').write(gzip.compress(raw,9,mtime=0));print('geometry file',os.path.getsize(A+'D_geo.bin.gz')//1024,'KB',[h.get('n',h.get('map')) for h in hs])
main([a for a in sys.argv[1:] if a[0]!='-'])
