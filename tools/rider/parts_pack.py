"""Canvas backpack after the clip, in torso rest space (x right, y up, +z away from her back) -> cache/pack.npz
Bag and front panel come out of the cloth solver (cached, SIM=1 runs it again); everything on them is laid onto that shape:
top roll with handle, clasp on a leather tab, two pockets, label, leather band, cords with a wooden toggle, side pockets, flask, carabiner"""
from common import *
from sdf import *
from kit3d import *
from settle import settle,grid
from scipy.ndimage import gaussian_filter
from scipy.spatial import cKDTree
C0=np.array([0,.202,.106]);W,H,D_=.262,.292,.128   # bottom centre of the panel against the back; width, height, depth
YB,HB=.122,.034                                    # leather band: middle and height
rng_=np.random.default_rng(4);ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def boxmesh(n,b,r,tap):
    """rounded box as six welded patches"""
    V=[];F=[];k=0
    for ax in range(3):
        for sg in (-1,1):
            u,v=np.meshgrid(np.linspace(-1,1,n[(ax+1)%3]),np.linspace(-1,1,n[(ax+2)%3]),indexing='ij');p=np.zeros(u.shape+(3,));p[...,ax]=sg;p[...,(ax+1)%3]=u;p[...,(ax+2)%3]=v;nu,nv=u.shape;V.append(p.reshape(-1,3))
            for i in range(nu-1):
                for j in range(nv-1):
                    a,b_,c,d=[k+x for x in (i*nv+j,(i+1)*nv+j,(i+1)*nv+j+1,i*nv+j+1)];t=[[a,b_,c],[a,c,d]] if (i+j)%2 else [[a,b_,d],[b_,c,d]];F+=t if sg>0 else [x[::-1] for x in t]
            k+=nu*nv
    V=np.concatenate(V);F=np.array(F);_,i,inv=np.unique((V*1e5).round().astype(int),axis=0,return_index=True,return_inverse=True);V=V[i];F=inv.ravel()[F]
    q=V*b;c=np.clip(q,-(np.asarray(b)-r),np.asarray(b)-r);p=c+nrm(q-c+1e-12)*r;t=(p[:,1]/b[1]+1)/2;p[:,0]*=1-tap*(t-.4);p[:,2]*=1-tap*1.2*(t-.4);return p,F,V
B=np.array([W/2,H/2,D_/2]);n=(37,41,20);R0=.026;P,F,S=boxmesh(n,B,R0,.07);ctr=np.array([0,H/2,D_/2]);P=P+ctr;e=np.sort(np.abs(S),1);edge=(e[:,1]>.999)
# ---- cloth: the stuffed bag and the front panel that is pulled over the top and down under the band
fw,lt,lf,NU,NV=.272,.119,.205,45,55
def lid(u,v):
    x=(u-.5)*fw;s=v*(lt+lf);z=np.where(s<lt,s+.010,lt+.018+.0*s);y=np.where(s<lt,H+.012,H+.012-(s-lt));x=x*(.850+.150*ss(0,.40,v))*(1-.045*ss(.86,1,v));return np.stack([x,y,z],-1)
def cloth_():
    def contents(p):   # stuffed with a blanket, books, a lunch box: lumpy, slightly smaller than the bag
        d=rbox(p,ctr+[0,-.004,-.002],B-[.010,.012,.010],.030)
        for c,r in (([-.045,.045,.022],[.075,.07,.052]),([.055,-.06,.020],[.068,.075,.056]),([-.05,-.075,.018],[.072,.06,.056]),([.066,.092,.022],[.052,.044,.046])): d=smin(d,ell(p,ctr+c,r),.03)
        return d+.0025*noise3(p*22,3)
    rest=(P-ctr)*np.array([1.05,1.085,1.05])+ctr;pins=[(i,P[i],2e-3) for i in np.where(edge)[0]];bp=np.where(S[:,2]<-.999)[0];pins+=[(i,P[i],1e-3) for i in bp if not edge[i]]
    body=settle('bag',P+rng_.normal(0,.0010,P.shape),F,rest=rest,pins=pins,sdf=contents,box=([-.16,-.03,-.03],[.16,.33,.17]),frames=50,press=6.,sub=24,bend=.45,stretch=1e-4,thick=.002,rho=.45)
    L0,LF,LUV=grid(NU,NV,lid);ro=np.where(LUV[:,1]>.93)[0];y1=YB-HB/2+.004+(1-LUV[ro,1])*(lt+lf);q,_=drop(bvh(body,F),np.stack([L0[ro,0],y1,0*y1+.3],1),(0,0,-1),0.)   # the lower end lies on the bag under the band
    ru=np.where(LUV[:,1]<.03)[0];qu,_=drop(bvh(body,F),np.stack([L0[ru,0],0*ru+.5,L0[ru,2]],1),(0,-1,0),0.);lp=[(i,p_+[0,.0025,0],5e-4) for i,p_ in zip(ru,qu)]+[(i,p_+[0,0,.003],2e-4) for i,p_ in zip(ro,q)]
    l=settle('lid',L0+rng_.normal(0,.0008,L0.shape),LF,rest=L0*[1.02,1,1],pins=lp,frames=60,sub=24,g=(0,-13,-7),bend=.7,thick=.0045,rho=.5,sdf=lambda p:rbox(p,ctr,B+[.001,.002,.001],R0)+0*p[...,0],box=([-.17,-.03,-.03],[.17,.34,.18]));return body,l
fn=CACHE+'/pack_cloth.npz'
if not os.path.exists(fn) or os.environ.get('SIM'): b_,l_=cloth_();np.savez(fn,b=b_,l=l_)
z_=np.load(fn);body,lid_=z_['b'],z_['l'];_,LF,LUV=grid(NU,NV,lid)
def relax(V,F,n,keep=None):   # takes the grain of the solver out of the surface, folds stay
    E=np.unique(np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1),axis=0);E=np.concatenate([E,E[:,::-1]]);d=np.bincount(E[:,0],minlength=len(V))[:,None]
    for i in range(2*n): m=np.stack([np.bincount(E[:,0],V[E[:,1],k],len(V)) for k in range(3)],1)/d-V;V=V+(.55 if i%2==0 else -.57)*m*(1 if keep is None else keep[:,None])
    return V
def cinch(P):   # the band pulls the bag in, the lower compartment bulges below it
    y=P[:,1];g=np.exp(-((y-YB)/.017)**2);b=np.exp(-((y-.052)/.040)**2);u=ss(YB,YB+.05,y);return np.stack([P[:,0]*(1-.020*g+.022*b),y,P[:,2]*(1-.030*g+.050*b*ss(.02,.08,P[:,2])+.012*u*0)],1)
body=cinch(relax(body,F,3));lid_=cinch(relax(lid_,LF,3))
can=hx('c67a4b');gold=hx('c4743c');lea=hx('8a5340');pale=hx('b47c5a');dark=hx('2a1613');maroon=hx('55302a');cream=hx('d8c3a0');steel=hx('c9ccd6')
CAN=(.78,0,.70,0);LEA=(.52,0,.22,0);PIPE=(.62,0,.14,0);   # third channel: canvas .5 new .. 1 worn, leather .02 .. .5
MET=(.24,1,0,0);CORD=(.85,0,.10,0)
def canvas(P,base,seam=None,s=0,k=1.):   # woven cloth, bleached and stained in places, dirt gathers along the seams
    c=base*(1+k*.11*fbm(P*14,3,s)[:,None])*(1+k*np.array([.03,-.01,-.06])*fbm(P*7,2,s+5)[:,None]*2)*(1-.16*k*ss(.10,.60,fbm(P*19+9,3,s+8))[:,None])
    if seam is not None: b=.72+.40*fbm(P*[16,16,16],2,s+2)[:,None];c=c*(1-.34*np.exp(-(seam/.0045)**2)[:,None])*(1-.24*b*np.exp(-(seam/.020)**1.4)[:,None])
    return np.clip(c,0,1)
def leather(P,base,seam=None,s=0):   # rubbed edges are lighter, the rest darkens with use
    c=base*(1+.14*fbm(P*26,3,s)[:,None]+.05*fbm(P*[260,40,40],2,s+3)[:,None])*(1-.16*ss(.05,.55,fbm(P*38+4,3,s+6))[:,None])
    if seam is not None: c=c*(1+.42*np.exp(-(seam/.0021)**2)[:,None]*(.6+.7*fbm(P*70,2,s+7)[:,None])-.12*np.exp(-((seam-.0045)/.0018)**2)[:,None])
    return np.clip(c,0,1)
def wear(V,F,N,c,mat,h0=14.,h1=42.,s=0,light=.42,it=2):
    """rubbed ridges and corners get lighter and paler, hollows collect dirt; returns colour and material per vertex"""
    H=curvature(V,F,N,it);n1=.5+.5*fbm(V*55,3,s+31);n2=.5+.5*fbm(V*150,2,s+33);w=np.clip(ss(h0,h1,H)*(.45+.95*n1)+.35*ss(h0*.4,h1,H)*ss(.55,.9,n2),0,1);d=ss(-6,-32,H)*(.5+.5*n1);g=c.mean(1,keepdims=True);c=np.clip((c+(np.clip(.62*c+.38*g*[1.12,1.,.84],0,1)*1.42+.045-c)*(light*w)[:,None])*(1-.26*d)[:,None],0,1)
    m=np.tile(np.array(mat,float),(len(V),1));top=1. if mat[2]>.5 else .48;m[:,2]=np.clip(m[:,2]+(top-m[:,2])*np.clip(w*1.1+.5*d,0,1),0,top);m[:,0]=np.clip(m[:,0]+.10*w-.06*d*0,0,1);return c,m
fresh();A=Asm();allb=lambda:bvh(*A.out()[:2]);thin=[]   # thin: vertex ranges of cords and seams, they cast no baked shadow
ff=ss(YB+.004,YB+.022,body[:,1])*ss(.10,.118,body[:,2])*ss(.300,.262,body[:,1]);body[:,2]-=.007*ff   # the hidden front of the bag gives way
L3=lid_.reshape(NU,NV,3);wm=ss(YB,YB+.016,L3[:,:,1])*ss(.250,.215,L3[:,:,1])*ss(.132,.112,np.abs(L3[:,:,0]))*ss(.09,.12,L3[:,:,2]);L3[:,:,2]+=wm*(gaussian_filter(L3[:,:,2],(5,3),mode='nearest')-L3[:,:,2]);lid_=L3.reshape(-1,3)   # even ground for the pockets
for _ in range(4):   # keep the panel clear of the bulging bag underneath
    bb=bvh(body,F);q,nn=near(bb,lid_);d=((lid_-q)*nn).sum(1);m=(d<.0036)&(np.linalg.norm(lid_-q,axis=1)<.03);lid_[m]=q[m]+nn[m]*.0037;L3=lid_.reshape(NU,NV,3);L3[1:-1,1:-1]+=.35*(.25*(L3[2:,1:-1]+L3[:-2,1:-1]+L3[1:-1,2:]+L3[1:-1,:-2])-L3[1:-1,1:-1]);lid_=L3.reshape(-1,3)
def curve_smooth(P,n,closed=False):
    P=np.asarray(P,float)
    for _ in range(n): P=.5*P+.25*(np.roll(P,1,0)+np.roll(P,-1,0)) if closed else np.vstack([P[:1],.5*P[1:-1]+.25*(P[2:]+P[:-2]),P[-1:]])
    return P
def pair(P,N,n):   # resamples a line together with its normals
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))];t=np.linspace(0,d[-1],n);return resample(P,n),nrm(np.stack([np.interp(t,d,N[:,i]) for i in range(3)],1))
def piping(P,r,col,closed=False,n=None,k=7,sm=3,mat=PIPE):
    P=curve_smooth(P,sm,closed);L_=np.linalg.norm(np.diff(P,axis=0),axis=1).sum();P=resample(P,n or int(np.clip(L_/.0042,12,260)),closed);V,f=tube(P,r,k,closed);A.add(V,f,np.clip(col*(1+.14*fbm(V*60,2,5)[:,None]),0,1),mat)
def stitches(P,N,col=cream*.92,pitch=.0050,l=.0032,r=.00058,closed=False):   # short thread pieces along a line
    V,f,nn=threads(P,N,pitch,l,r,closed);thin.append((A.k,A.k+len(V)));A.add(V,f,col,(.7,0,0,0),nn)
def shell(V,F,N,t):   # double sided sheet
    n=len(V);o=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);_,ix,ct=np.unique(np.sort(o,1),axis=0,return_index=True,return_counts=True);e=o[ix[ct==1]];return np.vstack([V+N*t*.5,V-N*t*.5]),np.concatenate([F,F[:,::-1]+n,np.stack([e[:,1],e[:,0],e[:,0]+n],1),np.stack([e[:,1],e[:,0]+n,e[:,1]+n],1)])
# ---- where the leather band runs; bag and panel give way under it
lF=LF;lN=vnormals(lid_,LF)
if (lN[:,1]*(np.abs(lN[:,1])>.7)).sum()<0: lF=LF[:,::-1];lN=-lN
def around(y,z0,nn=260,b=None,g=.075,r=.100):   # line round the front from side to side at height y, with the outward direction of a rounded outline
    hx_,z1=B[0]+g,D_+g;c=np.array([hx_-r,z1-r]);L1,L2,L3=c[1]-z0,np.pi/2*r,2*c[0];s_=np.linspace(0,2*L1+2*L2+L3,nn);x=[];z=[];n_=[]
    for t in s_:
        m=t>L1+L2+L3/2;q=2*L1+2*L2+L3-t if m else t
        if q<L1: a_,b_,g_=-hx_,z0+q,(-1.,0.)
        elif q<L1+L2: w=(q-L1)/r;a_,b_,g_=-c[0]-r*np.cos(w),c[1]+r*np.sin(w),(-np.cos(w),np.sin(w))
        else: a_,b_,g_=-c[0]+(q-L1-L2),z1,(0.,1.)
        x.append(-a_ if m else a_);z.append(b_);n_.append((-g_[0] if m else g_[0],0,g_[1]))
    n_=np.array(n_);return drop(b,np.stack([x,0*s_+y,z],1),-n_,0.,back=0.)[0],n_
b_=bvh(np.vstack([body,lid_+lN*.0012]),np.vstack([F,lF+len(body)]));q=[around(YB+dy,.030,b=b_) for dy in (-.013,-.006,0,.006,.013)];P_=np.mean([a_[0] for a_ in q],0);P_[:,1]=YB;N_=q[0][1];P_=curve_smooth(P_,40)-N_*.0010
def press(V):   # cloth under and beside the band sinks in
    d=np.abs(V[:,1]-YB);m=np.where((d<HB/2+.018)&(V[:,2]>.024))[0];i=cKDTree(P_[:,[0,2]]).query(V[m][:,[0,2]])[1];h=((V[m]-P_[i])*N_[i]).sum(1);lim=-.0006+1.1*np.clip(d[m]-HB/2+.001,0,1);V=V.copy();V[m]+=N_[i]*np.minimum(0,lim-h)[:,None];return V
body=press(body);lid_=press(lid_)
# ---- bag
def puck(V,N,d,s_,A_,L_,k,sd):   # gathers at a seam: small folds that run away from it. d: distance from the seam, s_: place along it
    n=noise3(np.stack([s_*k,0*s_+sd*7.3,d*9],1),sd)+.5*noise3(np.stack([s_*k*2.1,0*s_+sd*3.1,d*14],1),sd+1);return V+N*(A_*np.exp(-np.clip(d,0,1)/L_)*ss(-.004,.003,d)*n)[:,None]
def dents(V,N,A_,sd): return V+N*(A_*(fbm(V*[17,13,17],2,sd)*.9+.45*fbm(V*[38,30,38],2,sd+3)))[:,None]
q=body[F].mean(1);body,F=refine(body,F,(q[:,1]<YB+.004)&(q[:,1]>.004)&(q[:,2]>.012));edge=np.r_[edge,np.zeros(len(body)-len(edge),bool)];body=relax(body,F,1)
bN=vnormals(body,F);yy=body[:,1];lw=ss(YB+.002,YB-.014,yy)*ss(.004,.016,yy)
body=np.where(lw[:,None]>0,dents(body,bN,.0016*lw,61),body);body=puck(body,bN,(YB-HB/2)-yy,body[:,0]+body[:,2]*1.0,.0011,.016,88.,62);body=puck(body,bN,yy-.012,body[:,0]-body[:,2],.0008*lw,.014,80.,63)
bN=vnormals(body,F);ed=body[edge];sd=cKDTree(ed).query(body)[0];lo_=ss(YB+.012,YB-.008,body[:,1])[:,None];col=canvas(body,can,sd,1)*(1-lo_)+canvas(body,gold,sd,1)*lo_;col=col*(1-lo_*(.30*ss(YB-HB/2-.030,YB-HB/2-.002,body[:,1])+.30*ss(.040,.012,body[:,1]))[:,None]);un=ss(.013,.005,body[:,1])[:,None];col=col*(1-.10*un);cw,mw=wear(body,F,bN,col,CAN,20,60,1);A.add(body,F,cw,mw,bN);bb=bvh(body,F)
def ring(z,g=1.):   # closed curve round the front or back face just at the seam
    a=np.linspace(0,2*np.pi,150,endpoint=False);k=8.;x=np.sign(np.cos(a))*np.abs(np.cos(a))**(2/k);y=np.sign(np.sin(a))*np.abs(np.sin(a))**(2/k);t=(y+1)/2;return cinch(np.stack([x*B[0]*(1-.07*(t-.4)),ctr[1]+y*B[1],np.full_like(x,z)],1))
p,nn=near(bb,ring(D_*.93));q=p+nn*.0004;m=q[:,1]<YB-.004;i0=np.where(m&~np.roll(m,1))[0][0];q=np.roll(q,-i0,0)[:m.sum()];piping(q,.0024,dark*1.7);p,nn=near(bb,ring(D_*.07));piping(p+nn*.0003,.0021,gold*.62,True)
# ---- front panel: canvas with a turned edge
lN=vnormals(lid_,lF)
bi=[i*NV for i in range(NU)]+[(NU-1)*NV+j for j in range(1,NV)]+[i*NV+NV-1 for i in range(NU-2,-1,-1)]+[j for j in range(NV-2,0,-1)];bd=lid_[bi];sdl=cKDTree(resample(bd,400,True)).query(lid_)[0];V,f=refine(lid_,lF,np.ones(len(lF),bool));V=relax(V,f,1);N=vnormals(V,f);sdl=cKDTree(resample(bd,400,True)).query(V)[0];up=ss(YB+HB/2-.004,YB+HB/2+.01,V[:,1]);fr_=ss(.10,.12,V[:,2]);V=dents(V,N,.0017*up,64);V=puck(V,N,V[:,1]-(YB+HB/2),V[:,0],.0012*fr_,.017,86.,65)
for sx in (-1,1): V=puck(V,N,.133-sx*V[:,0]-.004*(V[:,1]<.1),V[:,1]-V[:,2],.0009*up*(sx*V[:,0]>.08),.013,92.,66+sx)
N=vnormals(V,f);cl,mw=wear(V,f,N,canvas(V,can*1.03,sdl,3),CAN,18,60,3);A.add(V+N*.0012,f,cl,mw,N);lb_=bvh(V+N*.0013,f)
for i in (0,NU-1):
    s=lid_[i*NV:(i+1)*NV];piping(s[2:-3],.0027,dark*1.5);i2=2 if i==0 else NU-3;stitches(lid_[i2*NV+3:(i2+1)*NV-6]+lN[i2*NV+3:(i2+1)*NV-6]*.0013,lN[i2*NV+3:(i2+1)*NV-6])
def front(b,x,y,off=0.): x,y=np.broadcast_arrays(np.asarray(x,float),np.asarray(y,float));p,nn=drop(b,np.stack([x.ravel(),y.ravel(),np.full(x.size,.3)],1),(0,0,-1),0.);return p+nn*off,nn
def squircle(nu,nv,kl,kr):   # square grid with rounded corners, separately for the left and the right side
    u,v=np.meshgrid(np.linspace(-1,1,nu),np.linspace(-1,1,nv),indexing='ij');k=np.where(u<0,kl,kr);return u,v,u*np.sqrt(1-k*v*v*u*u),v*np.sqrt(1-k*u*u*v*v)
def envelope(z,n=50,wrap=None):   # smooth sheet that lies on top of z
    h=z.copy()
    for _ in range(n): h=np.maximum(z,gaussian_filter(h,1.,mode='nearest'))
    return gaussian_filter(h,.8,mode='nearest')
def patch(b,q4,t,col,mat,nu=30,nv=22,pw=6.,kl=.34,kr=.34,off=.0008,pipe=None,st=None,sag=0.,sd=5,puff=1.,mk=canvas):
    """padded piece on the front: q4 = corners (left bottom, right bottom, right top, left top) in x,y; t = thickness"""
    u,v,a,c=squircle(nu,nv,kl,kr);w_=[(1-a)*(1-c)/4,(1+a)*(1-c)/4,(1+a)*(1+c)/4,(1-a)*(1+c)/4];x=sum(w*q[0] for w,q in zip(w_,q4));y=sum(w*q[1] for w,q in zip(w_,q4));y=y-sag*(1-a*a)*(c+1)/2
    p,_=front(b,x,y);zs=envelope(p[:,2].reshape(nu,nv));h=(np.clip(1-np.abs(u)**pw,0,1)*np.clip(1-np.abs(v)**pw,0,1))**.5;hh=t*h*(1+puff*.16*fbm(np.stack([x,y,0*x],-1).reshape(-1,3)*26,2,sd).reshape(nu,nv)+puff*.18*np.cos(a*1.4)*np.cos(c*1.4)-.1);V=np.stack([x,y,zs+off+hh],-1).reshape(-1,3);_,f,_=grid(nu,nv,lambda u,v:np.stack([u,v,0*u],-1));N=vnormals(V,f)
    if N[:,2].mean()<0: f=f[:,::-1];N=-N
    bi=[i*nv for i in range(nu)]+[(nu-1)*nv+j for j in range(1,nv)]+[i*nv+nv-1 for i in range(nu-2,-1,-1)]+[j for j in range(nv-2,0,-1)];o=V[bi];se=cKDTree(resample(o,300,True)).query(V)[0];A.add(V,f,mk(V,col,se,sd),mat,N)
    if pipe is not None: piping(o+[0,0,.0014],pipe,dark,True,sm=2)
    if st is not None:
        i=st;G=V.reshape(nu,nv,3);M=N.reshape(nu,nv,3);l=[(j,i) for j in range(i,nu-i)]+[(nu-1-i,j) for j in range(i+1,nv-i)]+[(j,nv-1-i) for j in range(nu-2-i,i-1,-1)]+[(i,j) for j in range(nv-2-i,i,-1)];stitches(np.array([G[a_] for a_ in l]),np.array([M[a_] for a_ in l]),closed=True)
    return V,f,N
# ---- pockets with dark piping: brown leather on her left, lighter one on her right, a seam between them runs up the panel
patch(lb_,[(-.101,.152),(.0125,.147),(.0125,.196),(-.104,.212)],.0120,lea,LEA,36,24,kl=.40,kr=.02,pipe=.0019,st=2,sd=5,mk=leather)
patch(lb_,[(.0155,.147),(.104,.149),(.106,.189),(.0155,.191)],.0095,pale,LEA,30,20,kl=.02,kr=.40,pipe=.0019,st=2,sd=6,mk=leather)
y=np.linspace(.268,.196,24);p,nn=front(lb_,.0140+.0008*np.sin(y*60),y,.0004);piping(p,.0017,dark)
# ---- clasp: leather tab, pale strap with a stud, steel bar and loop
tb=allb();TX=-.030
def tab(cx,y1,y0,w,t,col,n=20,rnd=.55,off=.0016):
    """leather flap with a round lower end"""
    v=np.linspace(0,1,n);y=y1+(y0-y1)*v;hw=w/2*np.sqrt(np.clip(1-np.clip((v-rnd)/(1-rnd),0,1)**2.6,0,1));hw[-1]=w*.10;u=np.linspace(-1,1,13);X=cx+u[None]*hw[:,None];Y=np.repeat(y[:,None],13,1);p,_=front(tb,X,Y);z=envelope(p[:,2].reshape(n,13),30)
    for i in range(n//2,n): z[i]=np.maximum(z[i],z[i-1]-.0004)
    b=(1-np.abs(u)**8)[None]*np.ones((n,1));V=np.stack([X,Y,z+off+t*(.35+.65*b)],-1).reshape(-1,3);_,f,_=grid(n,13,lambda u,v:np.stack([u,v,0*u],-1));N=vnormals(V,f)
    if N[:,2].mean()<0: f=f[:,::-1];N=-N
    G=V.reshape(n,13,3);o=np.concatenate([G[:,0],G[-1,1:],G[-2::-1,-1],G[0,-2:0:-1]]);se=cKDTree(o).query(V)[0];sV,sF=shell(V,f,N,t);c=leather(V,col,se,8);A.add(sV-[0,0,t*.4],sF,np.vstack([c,c*.6]),LEA);l=np.concatenate([G[1:-3,1],G[-3,2:-2],G[-4:0:-1,-2]]);NN=N.reshape(n,13,3);m=np.concatenate([NN[1:-3,1],NN[-3,2:-2],NN[-4:0:-1,-2]]);stitches(l+m*.0006,m);return G
tab(TX,.212,.1555,.056,.0032,lea*.90);tb=allb()
def tight(z,n=60):   # a pulled strap or cord only touches the bulges
    h=z.copy()
    for _ in range(n): h[1:-1]=np.maximum(z[1:-1],.5*(h[2:]+h[:-2]))
    return h
def strap(pts,w,t,col,mat=LEA,b=None,off=.0010,n=26,st=False,sm=5,mk=leather):
    p,nn=drop(b or allb(),resample(pts,n),(0,0,-1),off);p[:,2]=tight(p[:,2]);k=sm//2;p=np.stack([np.convolve(np.pad(p[:,i],k,'edge'),np.ones(sm)/sm,'valid') for i in range(3)],1);nn=nrm(np.stack([np.convolve(np.pad(nn[:,i],k,'edge'),np.ones(sm)/sm,'valid') for i in range(3)],1));V,f=strip(p,nn,w,t);T_,U,B_=frames(p,nn);j=np.r_[np.repeat(np.arange(n),9),0,n-1];lat=np.abs(((V-p[j])*B_[j]).sum(1));A.add(V,f,mk(V,col,w/2-lat,7),mat)
    if st: [stitches(p[1:-1]+U[1:-1]*(t+.0001)+B_[1:-1]*s*(w/2-.0030),U[1:-1]) for s in (-1,1)]
    return p,nn
strap([(TX,.262,.3),(TX,.225,.3),(TX,.184,.3)],.0235,.0036,hx('b09084'),st=True,b=tb);b3=allb()
def rod(P,r,col=steel,closed=False,k=10,mat=MET): V,f=tube(np.asarray(P,float),r,k,closed);A.add(V,f,col,mat)
def bump_(x,y,off): p,nn=front(b3,x,y);return p[0],nn[0]
p0,n0=bump_(TX,.2425,0);ex=nrm(np.array([1,0,0])-n0*n0[0]);ey=np.cross(n0,ex);a=np.linspace(-1,1,28);rod(p0+n0*.0052+ex*(a*.0285)[:,None],.0031*np.sqrt(np.clip(1-np.abs(a)**14,.02,1)))
for s in(-1,1): rod(p0+n0*.0052+ex*np.linspace(s*.0245,s*.0272,5)[:,None],.0041)
a=np.linspace(0,np.pi,26);rod(p0+n0*.0046+ex*(np.cos(a)*.0132)[:,None]+ey*(np.sin(a)**.72*.0285)[:,None],.0023)   # pointed loop above the bar
p1,n1=bump_(TX,.262,0);V,f=tube(p1+n1*.0010+np.outer(np.linspace(0,.0026,5),n1),[.0062,.0068,.0066,.0050,.0008],16);A.add(V,f,hx('3b3568'),(.25,.2,0,0))   # dark stone under it
p1,n1=bump_(TX,.196,0)
for r,h,c,m in ((.0046,.0022,steel,MET),(.0026,.0036,steel*1.05,MET)): V,f=tube(p1+n1*.0002+np.outer(np.linspace(0,h,5),n1),r*np.array([1,1.02,.96,.72,.05]),16);A.add(V,f,np.clip(c,0,1),m)
p1,n1=bump_(TX,.178,0);a=np.linspace(0,2*np.pi,30,endpoint=False);rod(p1+n1*(.0036-.0010*np.sin(a))[:,None]+ex*(np.cos(a)*.0100)[:,None]+ey*(np.sin(a)*.0058)[:,None],.0017,closed=True)
# ---- enamel label on a short cord
b3=allb();lp,ln=front(b3,[.080],[.226]);lp,ln=lp[0],ln[0];d=nrm(np.array([.52,-.80,0]));d=nrm(d-ln*(d@ln));sx=np.cross(ln,d);k=26;a=np.arange(k)*2*np.pi/k;sg=lambda x,q:np.sign(x)*np.abs(x)**q;OUT=np.stack([sg(np.cos(a),.62)*.0215+.0*a,sg(np.sin(a),.62)*(.0128-.0024*np.cos(a))],1)
def plate(sc,h0,h1,col,mat,rim=.0008):
    o=lp+ln*.0030;R_=[(0,h0),(1,h0),(1,h1-rim),(1-rim/.0128,h1),(0,h1)];V=np.concatenate([o+ln*h+(d*OUT[:,:1]+sx*OUT[:,1:])*max(q,.001)*sc for q,h in R_]);i,j=np.meshgrid(np.arange(4),np.arange(k),indexing='ij');i,j=i.ravel(),j.ravel();q=np.stack([i*k+j,(i+1)*k+j,(i+1)*k+(j+1)%k,i*k+(j+1)%k],1);f=np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]);N=vnormals(V,f);f,N=(f,N) if (N[-k*2+3]@ln)>0 else (f[:,::-1],-N);N=np.concatenate([np.tile(-ln,(2*k,1)),nrm((d*OUT[:,:1]+sx*OUT[:,1:])),np.tile(ln,(2*k,1))]);A.add(V,f,col,mat,N)
plate(1.,0,.0022,hx('e6e2f0'),(.35,.15,0,0));plate(.76,.0021,.0026,hx('5f4c9c'),(.32,0,0,0),.0003);t=np.linspace(-1,1,15);w=np.concatenate([np.stack([np.sin(t*2.2),np.cos(t*2.2)],1),np.stack([np.sin(t[::-1][1:-1]*2.2)*.83,np.cos(t[::-1][1:-1]*2.2)*.80-.02+.30*(1-np.abs(t[::-1][1:-1]))*0+.0],1)*[1,1]-[0,.34]*(1-np.abs(t[::-1][1:-1,None])**2)])*.0056;K=len(w);V=np.concatenate([lp+ln*.0058+ln*h+d*(w[:,:1]-.0005)+sx*w[:,1:] for h in(0,.0006)]);qf=[[i,29-1-i-1+1] for i in range(0)];f=[];top=lambda i:K+i;n1_=15;
inn=lambda i:0 if i==0 else (14 if i==14 else 15+(13-i));f=[[top(i),top(i+1),top(inn(i+1))] for i in range(14)]+[[top(i),top(inn(i+1)),top(inn(i))] for i in range(14)];f=np.array([x for x in f if len(set(x))==3]);A.add(V,f,hx('efeaf6'),(.35,0,0,0),np.tile(ln,(len(V),1)))
o=lp+ln*.0040-d*.0262;a=np.linspace(0,2*np.pi,20,endpoint=False);rod(o+d*(np.cos(a)*.0050)[:,None]+sx*(np.sin(a)*.0050)[:,None],.0011,closed=True,k=7);h,hn=front(b3,[.0555],[.2645]);piping(np.array([h[0]+hn[0]*.0005,h[0]+hn[0]*.004+[.001,-.004,0],o-d*.0052+ln*.001,o-d*.0030]),.0010,hx('e2dced'),n=14,sm=0,mat=CORD);V,f=tube(h[0]+np.outer(np.linspace(0,.0022,4),hn[0]),[.0042,.0042,.0034,.0004],12);A.add(V,f,steel,MET)
# ---- leather band all round, dark piping on both edges, a rubbed patch in the middle
P_,N_=pair(P_,N_,130);T_,U,B_=frames(P_,N_);V,f=strip(P_,N_,HB,.0036);j=np.r_[np.repeat(np.arange(130),9),0,129];lat=np.abs(((V-P_[j])*B_[j]).sum(1));mid=np.exp(-((V[:,0]+.008)/.016)**2)[:,None]*ss(.012,.006,lat)[:,None];A.add(V,f,np.clip(leather(V,hx('8c5842'),HB/2-lat,9)*(1+.55*mid),0,1),LEA)
for s in(-1,1): piping(P_+B_*s*(HB/2+.0008)+N_*.0012,.0020,dark);stitches(P_[1:-1]+B_[1:-1]*s*(HB/2-.0042)+N_[1:-1]*.0038,N_[1:-1],col=hx('b98f6e'))
# ---- cords over the lower compartment, held by small leather loops; a wooden toggle hangs in them
b4=allb();cord=hx('1f1311')
def rope(p,r,col,sd=0,lay=.0165):   # three twisted strands: the points of a ring turn with the lay, so ridges and valleys stay sharp
    n=max(int(np.linalg.norm(np.diff(p,axis=0),axis=1).sum()/.00165),8);p=resample(p,n);T_,U,B_=frames(p,[0,0,1.]);a=np.arange(9)*2*np.pi/9+np.arange(n)[:,None]*(2*np.pi*.00165/lay)+sd;q=np.tile([1.10,.84,.84],3)*r;V,f=loft(p,U,B_,np.stack([np.cos(a)*q,np.sin(a)*q],-1));t=np.r_[np.tile(np.tile([1.45,.62,.62],3),n),.5,.5];A.add(V,f,np.clip(col*(t*(1+.18*fbm(V*[70,70,70],2,sd+3)))[:,None],0,1),CORD);return p
def cordline(pts,r=.0025,sd=0,n=34,ends=True):
    k0=A.k
    q=resample(np.array(pts,float),n);p,nn=front(b4,q[:,0],q[:,1]);e=np.minimum(np.arange(n),np.arange(n)[::-1])/4;p=np.stack([p[:,0],p[:,1],tight(p[:,2])+r*.9+.0008*np.clip(e,0,1)],1);p=rope(p,r,cord,sd)
    if ends:
        for e_,g in ((p[0],p[1]-p[0]),(p[-1],p[-2]-p[-1])): V,f=tube(np.stack([e_-nrm(g)*.0015,e_,e_+nrm(g)*.0035,e_+nrm(g)*.005]),[.0026,.0042,.0040,.0025],10);A.add(V,f,leather(V,maroon*.8,None,3),LEA)
    thin.append((k0,A.k))
CORDS=0   # wish of the owner: no dark cords over the lower part, they looked like black stitching (no_cords.py took them out of the finished mesh)
if CORDS:
    YT,YL=YB-HB/2-.004,.016
    for i,c in enumerate(([(.004,YT),(.005,.060),(.003,YL)],[(-.104,YT-.004),(-.094,.055),(-.082,YL+.002)],[(-.106,.028),(-.060,.041),(.003,.060),(.058,.077),(.110,.092)],[(-.050,YT-.004),(-.026,.054),(-.001,YL+.004)],[(.040,.040),(.074,.066),(.106,.086)],[(.052,YT-.002),(.082,.066),(.112,.038)])): cordline(c,sd=i,ends=i not in(4,))
    q,nn=front(allb(),[.040,.069,.098],[.0975,.0790,.0600]);q=resample(q+nn*.0062,22);t=np.linspace(-1,1,22);V,f=tube(q,.0033*np.sqrt(np.clip(1-np.abs(t)**6,.05,1))*(1-.18*np.exp(-(t/.12)**2))*(1+.10*t),10);A.add(V,f,np.clip(hx('d9c39b')*(1+.16*fbm(V*[60,60,60],3,4)[:,None]-.35*np.exp(-((V[:,0]-.069)/.0022)**2)[:,None]),0,1),(.5,0,0,.5))
    a=np.linspace(0,2*np.pi,16,endpoint=False);T0=nrm(q[12]-q[10]);U0=nrm(np.cross(T0,[0,0,1.]));W0=np.cross(T0,U0);[rod(q[11]+T0*s+U0*(np.cos(a)*.0040)[:,None]+W0*(np.sin(a)*.0040)[:,None],.0011,cord*1.5,True,6,CORD) for s in(-.0012,.0012)]
# ---- top: the gathered mouth of the bag, a cord drawn through it, a leather handle
yt=H+.0125;m=150;a=np.linspace(0,1,m);x=-.080+.160*a;e=np.clip(np.minimum(a,1-a)/.12,0,1)**.5;k=20;ph=np.arange(k)*2*np.pi/k;fold=.5+.5*np.sin(a[:,None]*2*np.pi*17+2.*np.sin(a[:,None]*13)+.7*np.sin(ph)[None]);rr=(.0100+.0012*np.sin(a*21)[:,None])*(1-.05*fold)*(.30+.70*e[:,None]);P_=np.stack([x,yt+.0010+.0030*np.sin(np.pi*a)-.004*(1-e),.030+.002*np.sin(a*7)],1);T_,U,B_=frames(P_,[0,1.,0]);V,f=loft(P_,U,B_,np.stack([np.cos(ph)[None]*rr*.80,np.sin(ph)[None]*rr*1.55],-1));A.add(V,f,np.clip(maroon*(1.05-.35*np.r_[fold.ravel(),.5,.5][:,None]+.12*fbm(V*30,3,6)[:,None]),0,1),(.85,0,.8,0))
b5=allb();a=np.linspace(0,1,60);x=-.112+.224*a;q=np.stack([x,0*x+.4,.112-.012*np.cos((a-.40)*5.)*0+.020*np.exp(-((x-TX)/.040)**2)-.006*np.cos(a*9)],1);p,nn=drop(b5,q,(0,-1,0),.0014);piping(p,.0019,dark,n=70,sm=4,mat=CORD)   # drawcord along the front edge of the top
for s,l in ((TX-.010,.030),(TX+.012,.022)):
    y=np.linspace(0,1,12);p,nn=front(b5,s+.004*np.sin(y*4)*np.sign(s-TX),.300-.0-(.014+l)*y+.004,.0016);piping(p,.0014,dark,n=16,sm=2,mat=CORD);V,f=tube(p[-1]+np.outer(np.linspace(.002,-.006,6),[0,1,0]),[.0014,.0026,.0029,.0027,.0022,.0008],9);A.add(V,f,hx('c9a878'),(.6,0,0,0))
h=resample([(-.036,yt-.004,.038),(-.034,yt+.012,.040),(-.016,yt+.0225,.042),(.016,yt+.0225,.042),(.034,yt+.012,.040),(.036,yt-.004,.038)],40);T_,U,B_=frames(h,[0,0,1.]);a=np.arange(12)*2*np.pi/12;t=np.linspace(-1,1,40);fat=1+.55*ss(.75,.35,np.abs(t));V,f=loft(h,U,B_,np.stack([np.cos(a)[None]*.0052*fat[:,None],np.sin(a)[None]*.0040*fat[:,None]],-1));A.add(V,f,leather(V,lea*1.12,None,4),LEA)
for x in(-.013,0,.013): c=np.array([x,np.interp(x,h[:,0],h[:,1]),.042]);a=np.linspace(0,2*np.pi,16,endpoint=False);rod(c+np.stack([0*a,np.cos(a)*.0066,np.sin(a)*.0084],1),.0010,dark,True,6,CORD)
# ---- sides: canvas pockets with a leather rim, flask and carabiner on her left, compression straps, laced corner
def halfpocket(x,z,r,y0,y1,s,col=can):
    a,v=np.meshgrid(np.linspace(-.60*np.pi,.60*np.pi,34),np.linspace(0,1,24),indexing='ij');rr=r*(1+.045*fbm(np.stack([a*2.2,v*3,0*a],-1),2,s)+.05*np.sin(v*np.pi)-.03*v);b=np.sin(np.clip(v*5,0,np.pi/2))**.55;V=np.stack([x+np.sign(x)*(np.cos(a)*rr*b),y0+v*(y1-y0),z+np.sin(a)*rr*1.12],-1).reshape(-1,3);_,F_,_=grid(34,24,lambda u,v:np.stack([u,v,0*u],-1));N=vnormals(V,F_);N,F_=(N,F_) if (N[:,0]*np.sign(x)).mean()>0 else (-N,F_[:,::-1]);sV,sF=shell(V,F_,N,.0022);c=canvas(V,col,(1-v.ravel())*(y1-y0),s);A.add(sV,sF,np.vstack([c,c*.5]),CAN)
    G=V.reshape(34,24,3);M=N.reshape(34,24,3);t_=resample(G[:,-1],60);n_=nrm(resample(M[:,-1],60));mid=.5*(G[:,-1]+G[:,-4]);p=resample(mid,60)+n_*.0010;L_=np.linalg.norm(G[17,-1]-G[17,-4]);V2,f2=strip(p,n_,L_,.0020);A.add(V2,f2,leather(V2,hx('8d5230'),None,s),LEA);piping(t_+n_*.0006,.0016,dark*1.4,sm=1);stitches(p[1:-1]-[0,L_*.36,0]+n_[1:-1]*.0022,n_[1:-1]);return G,M
PX=-.147;halfpocket(PX,.060,.036,.016,.104,21,gold*.84);GR,_=halfpocket(.133,.062,.030,.018,.100,22,gold)
def lathe(c,ys,rs,col,mat,k=26): V,f=tube(np.stack([np.full(len(ys),c[0]),ys,np.full(len(ys),c[1])],1),rs,k);A.add(V,f,col,mat)
fl=(-.153,.060);teal=hx('16323a')
lathe(fl,np.array([.030,.032,.036,.060,.100,.140,.146,.149,.150]),np.array([.020,.0245,.0265,.0268,.0268,.0268,.0258,.0238,.018]),teal,(.20,.25,0,0));lathe(fl,np.array([.148,.149,.153,.154]),np.array([.0215,.0236,.0236,.0215]),steel,(.22,1,0,0))
ys=np.array([.153,.1545,.158,.166,.176,.185,.1895,.1920,.1928]);lathe(fl,ys,np.array([.0215,.0232,.0238,.0236,.0233,.0230,.0220,.0180,.0010]),hx('6e3428'),(.42,0,0,0),30)
for y in np.arange(.160,.186,.0042): lathe(fl,np.array([y-.0009,y,y+.0009]),np.array([.0234,.0243,.0234]),hx('7d3d2e'),(.42,0,0,0),30)
for y,c in ((.112,'e8e6ee'),(.127,'e8e6ee'),(.1405,'cfcfdc')): lathe(fl,np.array([y-.0017,y-.0014,y+.0014,y+.0017]),np.array([.0268,.02725,.02725,.0268]),hx(c),(.4,0,0,0))
b6=allb()
for sx,y,z0,z1 in ((-1,.166,.016,.112),(-1,.216,.012,.116),(1,.166,.014,.114),(1,.220,.012,.116)):
    P_=np.stack([np.full(30,sx*.3),np.full(30,y),np.linspace(z0,z1,30)],1);p,nn=drop(b6,P_,(-sx,0,0),.0010);p=curve_smooth(p,4);nn=nrm(curve_smooth(nn,4));V,f=strip(p,nn,.0145,.0026);T_,U,B_=frames(p,nn);j=np.r_[np.repeat(np.arange(30),9),0,29];lat=np.abs(((V-p[j])*B_[j]).sum(1));A.add(V,f,leather(V,lea*.95,.0072-lat,13),LEA)
    i=20;c=p[i]+nn[i]*.0040;a=np.linspace(0,2*np.pi,26,endpoint=False);q=c+T_[i]*(sg(np.cos(a),.4)*.0085)[:,None]+B_[i]*(sg(np.sin(a),.4)*.0105)[:,None];rod(q,.0014,hx('b5a078'),True,8);rod([c+B_[i]*.0105,c+T_[i]*.007+U[i]*.001],.0010,hx('b5a078'),k=6)
b6=allb();y=[.270,.261,.252,.243];p,nn=drop(b6,[[-.3,yy,z] for yy in y for z in np.linspace(.070,.100,7)],(1,0,0),.0010)
for i in range(4): q=p[i*7:i*7+7]+np.array([0,.0012,0])*np.linspace(-1,1,7)[:,None];V,f=tube(q,.0017*np.sqrt(np.clip(1-np.abs(np.linspace(-1,1,7))**4,.08,1)),7);A.add(V,f,cream,CORD)
# pale cord round the flask, held by a small carabiner at the end of the band; wooden button on the rim of the pocket
lil=hx('d9d6e8');a=np.linspace(0,2*np.pi,72,endpoint=False);p=np.stack([-.153+.0305*np.cos(a),.1145+.0150*np.sin(a-.35)+.0010*np.sin(3*a),.060+.0315*np.sin(a)],1);rod(p,.0021,lil,True,8,(.45,.1,0,0))
c=np.array([-.1405,.1235,.0985]);u=nrm(np.array([-.50,-.80,.10]));n_=nrm(np.array([-.62,.45,.72]));u=nrm(u-n_*(u@n_));v=np.cross(n_,u);a=np.linspace(0,2*np.pi,44,endpoint=False);rod(c+u*(sg(np.cos(a),.6)*.0165)[:,None]+v*(sg(np.sin(a),.8)*(.0068+.0014*np.cos(a)))[:,None],.0019,lil,True,9,(.20,1,0,0))
q=np.array([PX-.0265,.099,.0885]);n_=nrm(np.array([-.62,.05,.78]));V,f=tube(q+np.outer([-.001,.0030,.0040,.0042,.0036],n_),[.0072,.0072,.0062,.0045,.0006],18);A.add(V,f,np.clip(hx('b98a55')*(1+.18*fbm(V*[90,400,90],3,5)[:,None]),0,1),(.5,0,0,.5))
V,F_,N,C,Mt=A.out()
# soft shoulders: the half empty top sinks at the corners and leans to her back; then the measured size
def slump(P): t=np.clip((P[:,1]-.150)/.17,0,1);e=np.clip(np.abs(P[:,0])/.135,0,1.2);return np.stack([P[:,0]*(1-.13*t**2),P[:,1]-.030*t**2*e**3+.003*np.sin(P[:,0]*47+1)*t,P[:,2]*(1-.12*t**2)+.004*np.sin(P[:,0]*31+P[:,1]*24)*np.clip(P[:,2]/.12,0,1)],1)
e_=1e-4;V2=slump(V);Jx=[(slump(V+np.eye(3)[k]*e_)-V2)/e_ for k in range(3)];N=nrm(np.einsum('nij,nj->ni',np.stack([np.cross(Jx[1],Jx[2]),np.cross(Jx[2],Jx[0]),np.cross(Jx[0],Jx[1])],2),N))
V=V2*.85+np.array([0,.222,.105]);print('pack',len(V),len(F_),'size mm',(np.ptp(V,axis=0)*1000).round(),flush=True)
if not os.environ.get('NOAO'):
    tm=np.zeros(len(V),bool)
    for a,b in thin: tm[a:b]=True
    ac=ao(V,N,bvh(V,F_[~tm[F_].any(1)]),40,.10);E=np.concatenate([F_[:,[0,1]],F_[:,[1,2]],F_[:,[2,0]]]);E=np.concatenate([E,E[:,::-1]]);dg=np.maximum(np.bincount(E[:,0],minlength=len(V)),1)
    for _ in range(3): ac=.4*ac+.6*np.bincount(E[:,0],ac[E[:,1]],len(V))/dg
    print('ao',ac.mean().round(3));C=C*(.55+.45*np.clip(ac*1.15,0,1))[:,None]**.6;F_,(V,N,C,Mt,ac)=drop_hidden(V,F_,N,ac<.35,(V,N,C,Mt,ac));print('visible',len(V),len(F_))
else: ac=np.ones(len(V))
np.savez(CACHE+('/pack.npz' if not os.environ.get('NOAO') else '/pack_test.npz'),v=V,f=F_,n=N,c=C,m=Mt,ao=ac)
