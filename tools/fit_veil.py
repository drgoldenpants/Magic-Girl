"""Steam in front of the camera in shot I: opacity and brightness on an 8 x 5 grid per frame, and its share in front of the train.
usage: fit_veil.py <dir with my frames rendered without the veil (png) and the train masks (msk, 320x180 bytes)> <out.js>
Each cell: the veil (a, L) that gives my clear picture the mean colour and the fine contrast measured in the clip."""
import sys,os,json,glob,cv2,numpy as np
S='/tmp/claude-0/s/147426593606/scratchpad/';D,OUT=sys.argv[1:3];R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GX,GY=8,5;W,H=640,360
gain=np.array([.988,.955,1.0]);lift=np.array([-.024,-.060,-.047]);gam=np.array([1.071,1.24,1.19])
def fwd(x): # scene light -> display 0..255
    c=np.clip(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0,1)**(1/2.2);c=c*gain+lift*(1-c);return 255*np.maximum(c,0)**(1/gam)
def inv(d):
    c=np.clip(d/255,0,1)**gam;c=np.clip((c-lift)/(gain-lift),0,.995);y=c**2.2;a=2.51-2.43*y;b=.03-.59*y;return(-b+np.sqrt(b*b+4*a*.14*y))/(2*a)
def tint(L):
    t=(L-140)/75;return np.stack([L-19+10*t,L+3-2*t,L+38-15*t],-1)
lm=json.load(open(R+'/tools/landmarks/I.json'))['frames'];K=sorted(map(int,lm))
def box(f):
    a=max([k for k in K if k<=f],default=K[0]);b=min([k for k in K if k>=f],default=K[-1]);B=[]
    for k in(a,b):
        p=np.array([v for v in lm[str(k)].values() if isinstance(v,list) and len(v)==2],float);B.append([p[:,0].min(),p[:,1].min(),p[:,0].max(),p[:,1].max()])
    t=0 if a==b else(f-a)/(b-a);return((np.array(B[0])*(1-t)+np.array(B[1])*t+[-30,-45,45,45])/2).astype(int)
lum=np.array([.3,.59,.11]);hpf=lambda L:np.abs(L-cv2.GaussianBlur(L,(0,0),1.5))
frames=sorted(int(os.path.basename(p)[:-4]) for p in glob.glob(D+'/*.png'));av=np.linspace(0,1,34);Lv=np.arange(118,226,4.);aa,LL=np.meshgrid(av,Lv,indexing='ij');V=inv(np.clip(tint(LL),0,252))
def surf(M,C,hM,hC): # error of every veil (a,L) over one set of pixels
    C=C.mean(0);hC=np.percentile(hC,70);hM=np.percentile(hM,70);Ml=inv(M[::max(1,len(M)//400)]).mean(0);M0=M.mean(0)
    o=fwd(Ml*(1-aa[...,None])+V*aa[...,None]);o=o+(M0-fwd(Ml))*(1-aa[...,None])
    s1=(fwd(inv(np.clip(M0+4,0,255))*(1-aa[...,None])+V*aa[...,None])-fwd(inv(np.clip(M0-4,0,255))*(1-aa[...,None])+V*aa[...,None]))@lum/8
    return ((o-C)**2).mean(-1)+90*(np.log(hM*np.abs(s1)+.9)-np.log(hC+.9))**2
prior=45*aa+.0008*(LL-175)**2;k3=np.array([[.35,.6,.35],[.6,1,.6],[.35,.6,.35]])
def near(X,w):
    X=X*(w>0)
    for _ in range(8):
        n=cv2.filter2D(w,-1,k3,borderType=cv2.BORDER_CONSTANT);y=cv2.filter2D(X*w,-1,k3,borderType=cv2.BORDER_CONSTANT)/np.maximum(n,1e-9);X=np.where(w>0,X,y);w=np.where(w>0,w,.25*np.minimum(n,1))
        if (w>0).all(): break
    return X
A=[];B=[];K0=[];iL=lambda v:np.clip(np.round((v-Lv[0])/4),0,len(Lv)-1).astype(int)
for f in frames:
    c=cv2.resize(cv2.imread(S+'ref2/f/%04d.jpg'%(f-1999)),(W,H),interpolation=cv2.INTER_AREA)[...,::-1].astype('f4');m=cv2.resize(cv2.imread(D+'/%04d.png'%f),(W,H),interpolation=cv2.INTER_AREA)[...,::-1].astype('f4')
    mk=np.frombuffer(open(D+'/%04d.msk'%f,'rb').read(),'u1').reshape(180,320)[::-1];mk=cv2.resize(mk,(W,H),interpolation=cv2.INTER_LINEAR)/255.
    hc,hm=hpf(c@lum.astype('f4')),hpf(m@lum.astype('f4'));ok=np.ones((H,W),bool);b=box(f);ok[max(0,b[1]):max(0,b[3]),max(0,b[0]):max(0,b[2])]=0;ok[300:328,290:352]=0
    ga=np.zeros((GY,GX));gl=ga.copy();wl=ga.copy();ET={}
    for j in range(GY):
        for i in range(GX):
            s=np.s_[j*H//GY:(j+1)*H//GY,i*W//GX:(i+1)*W//GX]
            for t in(0,1):
                q=ok[s]&((mk[s]>.6) if t else (mk[s]<.4))
                if q.mean()<.14: continue
                e=surf(m[s][q],c[s][q],hm[s][q],hc[s][q])
                if t: ET[j,i]=(e,q.mean())
                else: k=np.unravel_index((e+prior).argmin(),e.shape);ga[j,i]=aa[k];gl[j,i]=LL[k];wl[j,i]=q.mean()
    if wl.sum()==0: wl[:]=1e-3;gl[:]=175
    a0=near(ga,wl);l0=near(gl,wl*(ga+.02))
    # share in front of the train: one number per frame
    ks=np.linspace(0,1,21);er=np.array([sum(w*e[min(33,int(round(k*a0[p]*33))),iL(l0[p])] for p,(e,w) in ET.items())+6*k for k in ks]) if ET else np.r_[np.zeros(1),np.ones(20)];kf=ks[er.argmin()]
    # cells that show only the train: opacity from the train, held near the neighbours
    for p,(e,w) in ET.items():
        if wl[p]==0 and kf>.12:
            ii=np.clip(np.round(kf*av*33),0,33).astype(int);E=e[ii]+60*(av[:,None]-a0[p])**2+.004*(Lv[None]-l0[p])**2;k=np.unravel_index(E.argmin(),E.shape);a0[p]=.6*av[k[0]]+.4*a0[p];l0[p]=.6*Lv[k[1]]+.4*l0[p]
    A.append(a0);B.append(l0);K0.append(kf)
A=np.array(A);B=np.array(B);K0=np.array(K0);w=np.ones((GY,GX))
bl=lambda x,y:cv2.filter2D(x*y,-1,k3,borderType=cv2.BORDER_CONSTANT)/cv2.filter2D(y,-1,k3,borderType=cv2.BORDER_CONSTANT)
A1=np.stack([.80*a+.20*bl(a,w) for a in A]);B1=np.stack([.6*b+.4*bl(b,a+.02) for a,b in zip(A,B)])
fr=np.array(frames);T=np.exp(-.5*((fr[:,None]-fr[None])/.55)**2);T/=T.sum(1,keepdims=True);Bw=np.einsum('ij,jkl->ikl',T,B1*(A1+.02));Aw=np.einsum('ij,jkl->ikl',T,A1+.02);A2=Aw-.02;B2=Bw/Aw
T=np.exp(-.5*((fr[:,None]-fr[None])/1.3)**2)*A1.mean((1,2))[None];K2=(T*K0[None]).sum(1)/T.sum(1)
A2=np.clip((A2-.06)/.92,0,1)
ch='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';cc=lambda v:ch[int(round(np.clip(v,0,1)*63))];enc=lambda a,b,k:''.join(cc(x)+cc((y-60)/192) for x,y in zip(a.ravel(),b.ravel()))+cc(k)
out='// steam in front of the camera, shot I: opacity and brightness on an 8 x 5 grid per frame and the share in front of the train, fitted to the clip by tools/fit_veil.py (measured densities, no picture data)\nconst IVG={'+',\n'.join("%d:'%s'"%(f,enc(a,b,k)) for f,a,b,k in zip(frames,A2,B2,K2))+'};\n'
open(OUT,'w').write(out);print(len(out),'bytes',len(frames),'frames');np.savez(D+'/veil.npz',f=fr,a=A2,b=B2,k=K2)
for f,a,b,k in zip(frames,A2,B2,K2):
    if f%4==2 or f in(2208,2235,2249,2379,2385): print(f,'train %.2f |'%k,' / '.join(' '.join('%2d'%round(x*100) for x in r) for r in a),'| L',' / '.join(' '.join('%3d'%y for y in r) for r in b[::2]))
