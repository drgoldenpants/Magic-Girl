"""The head of the girl in the one flight: a smooth, soft body made of rounded forms (skull, full cheeks, small chin, button nose, simple ears, neck), written as one distance field
and turned into an even mesh. Eyes, brows and mouth are not in it: they are drawn by the shader (src/27k_girl_face.js) on this surface, in the same coordinates (head space, metres).
Writes assets/rider_girl.bm.gz.   python3 tools/rider/girl_head.py [out]"""
import os,sys,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE+'/..');import bm
L=lambda v:np.sqrt((v*v).sum(-1))
def ell(p,c,r): q=p-np.array(c);r=np.array(r,float);a=L(q/r);return a*(a-1)/(L(q/(r*r))+1e-9)
def smin(a,b,k): h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*h*k/6
def smax(a,b,k): return -smin(-a,-b,k)
def cap(p,a,b,ra,rb): a,b=np.array(a),np.array(b);d=b-a;h=np.clip(((p-a)@d)/(d@d),0,1);return L(p-a-h[...,None]*d)-(ra+(rb-ra)*h)
# neck: half width, front, back at a few heights (it ends under the collar, where the old one ends)
NY=np.array([.500,.538,.548,.558,.568,.578,.588,.598,.608,.620,.640,.665,.700]);NX=np.array([.0690,.0689,.0640,.0540,.0440,.0368,.0330,.0304,.0297,.0294,.0296,.0310,.0330]);NF=np.array([-.0665,-.0665,-.0600,-.0535,-.0485,-.0445,-.0425,-.0420,-.0425,-.0440,-.0480,-.0530,-.0560]);NB=np.array([.0465,.0465,.0405,.0332,.0287,.0247,.0225,.0200,.0160,.0130,.0110,.0130,.0170])
def neck(p):
    y=p[...,1];a=np.interp(y,NY,NX);f=np.interp(y,NY,NF);b=np.interp(y,NY,NB);c=(f+b)/2;r=(b-f)/2;q=np.sqrt((p[...,0]/a)**2+((p[...,2]-c)/r)**2);return np.maximum((q-1)*np.minimum(a,r),np.maximum(y-.70,.53-y))
def ear(p):
    # a plain shell: a flat oval that stands a little off the head, a soft rim, a hollow
    c=np.array([.0880,.7100,-.015]);q=p-c;ya,xa=np.radians(15),np.radians(-9);cs,sn=np.cos(ya),np.sin(ya);x=q[...,0]*cs-q[...,2]*sn;z=q[...,0]*sn+q[...,2]*cs;y=q[...,1];cz,sz=np.cos(xa),np.sin(xa);y,z=y*cz-z*sz,y*sz+z*cz
    w=.0155*(1+.16*np.clip(y/.024,-1,1));e=np.sqrt((z/w)**2+(y/.0240)**2)
    pl=np.maximum((e-1)*.017,np.abs(x-.004*e*e)-.0042);d=smax((e-1)*.0165,np.abs(x-.0045*e*e)-.0046,.007)
    dent=ell(np.stack([x-.0062,y-.0015,z+.001],-1),(0,0,0),(.0046,.0175,.0105));return smax(d,-dent,.006)
def head(p):
    p=p.copy();p[...,0]=np.abs(p[...,0]);x,y,z=p[...,0],p[...,1],p[...,2]
    d=ell(p,(0,.7735,-.0330),(.0835,.0855,.1050))
    d=smin(d,ell(p,(0,.7120,-.0560),(.0665,.0660,.0800)),.060)
    d=smin(d,ell(p,(.0395,.6965,-.0790),(.0405,.0360,.0470)),.045)   # the full cheeks, low and round
    d=smin(d,ell(p,(0,.6585,-.1020),(.0235,.0205,.0240)),.054)       # the small chin
    d=smin(d,ell(p,(0,.6870,-.1000),(.0330,.0250,.0385)),.035)
    d=smin(d,ell(p,(0,.7135,-.1385),(.0070,.0062,.0100)),.013)
    d=smin(d,ell(p,(0,.6845,-.1290),(.0170,.0055,.0100)),.009);d=smin(d,ell(p,(0,.6765,-.1275),(.0130,.0048,.0095)),.009)   # lips, a little proud       # the nose
    d=smin(d,neck(p),.020);return smin(d,ear(p),.0045)
def grad(f,p,e): return np.stack([f(p+np.eye(3)[i]*e)-f(p-np.eye(3)[i]*e) for i in range(3)],-1)/(2*e)
def axis(a,b,h,zones):
    """steps of h, finer inside the zones (from, to, step)"""
    o=[a]
    while o[-1]<b:
        s=h
        for u,v,g in zones:
            t=max(u-o[-1],o[-1]-v,0);s=min(s,g+t*.25)
        o.append(o[-1]+s)
    return np.array(o)
def nets(f,X,Y,Z):
    G=np.stack(np.meshgrid(X,Y,Z,indexing='ij'),-1);V=np.concatenate([f(g[None]) for g in G]).astype(np.float64);S=V<0;n=np.array(V.shape)
    c=sum(S[i:n[0]-1+i,j:n[1]-1+j,k:n[2]-1+k].astype(int) for i in(0,1) for j in(0,1) for k in(0,1));cut=(c>0)&(c<8);ID=np.full(cut.shape,-1);ID[cut]=np.arange(cut.sum());C=np.argwhere(cut)
    acc=np.zeros((len(C),3));cnt=np.zeros(len(C));co=[(i,j,k) for i in(0,1) for j in(0,1) for k in(0,1)]
    for a in co:
        for ax in range(3):
            if a[ax]: continue
            b=list(a);b[ax]=1;A=C+a;B=C+b;va,vb=V[tuple(A.T)],V[tuple(B.T)];m=(va<0)!=(vb<0);t=np.where(m,va/np.where(m,va-vb,1),0)[:,None];acc+=np.where(m[:,None],G[tuple(A.T)]*(1-t)+G[tuple(B.T)]*t,0);cnt+=m
    P=acc/cnt[:,None];F=[]
    for ax in range(3):
        u,v=(ax+1)%3,(ax+2)%3;s=[slice(None)]*3;s2=list(s);s[ax]=slice(0,-1);s2[ax]=slice(1,None);a,b=S[tuple(s)],S[tuple(s2)];E=np.argwhere(a!=b);E=E[(E[:,u]>0)&(E[:,v]>0)&(E[:,u]<n[u]-1)&(E[:,v]<n[v]-1)];fl=a[tuple(E.T)]
        def cell(du,dv): q=E.copy();q[:,u]-=du;q[:,v]-=dv;return ID[tuple(q.T)]
        Q=np.stack([cell(1,1),cell(0,1),cell(0,0),cell(1,0)],1);Q=np.where(fl[:,None],Q,Q[:,::-1]);F.append(Q)
    Q=np.concatenate(F);d1=L(P[Q[:,0]]-P[Q[:,2]]);d2=L(P[Q[:,1]]-P[Q[:,3]]);T=np.where((d1<d2)[:,None],Q[:,[0,1,2,0,2,3]],Q[:,[0,1,3,1,2,3]]);return P,T.reshape(-1,3)
def build():
    h=.0038;X=axis(0,.112,h,[(0,.032,.0014),(.082,.104,.0021)]);X=np.r_[-X[:0:-1],X];Y=axis(.536,.866,h,[(.655,.700,.0013),(.704,.722,.0016)]);Z=axis(-.166,.080,h,[(-.155,-.132,.0020),(-.03,.008,.0024)])
    P,T=nets(head,X,Y,Z)
    for _ in range(4): g=grad(head,P,2e-4);P=P-g*(head(P)/((g*g).sum(-1)+1e-9))[:,None]*.8
    P[:,1]=np.maximum(P[:,1],.5375);N=grad(head,P,4e-4);N/=L(N)[:,None];S=grad(head,P,.0085);S/=L(S)[:,None]+1e-9;return P,T,N,S
if __name__=='__main__':
    P,T,N,S=build();T=T[~(P[T][:,:,1]<.5377).all(1)];y,z=P[:,1],P[:,2]
    # bones: 1 back, 2 neck, 3 head
    ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));h=ss(.575,.668,y+.25*np.clip(-.03-z,0,.06));b=(1-ss(.545,.612,y))*(1-h);W=np.stack([h,1-h-b,b,0*h],1);B=np.broadcast_to(np.array([3,2,1,0])/255,W.shape)
    n=len(P);one=np.ones(n);er=np.clip((ear(np.c_[np.abs(P[:,0]),P[:,1:]])<.0015)*1.,0,1)
    out=sys.argv[1] if len(sys.argv)>1 else HERE+'/../../assets/rider_girl.bm.gz'
    print(bm.write(out,T,pos=P,nrm=N,col=np.stack([one,one,one,one],1),amat=np.stack([.55*one,0*one,er,0*one],1),abi=B,aw=W,asn=S*.5+.5,atx=one),os.path.getsize(out),'z',P[:,2].min(),'chin',P[(np.abs(P[:,0])<.002)&(P[:,2]<-.09),1].min(),'x',P[:,0].max())
