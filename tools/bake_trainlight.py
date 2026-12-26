"""Bakes sky visibility into the train and writes assets/train.bin.gz.
usage: <python with embreex> tools/bake_trainlight.py model.npz assets/train.bin.gz [directions]
Per vertex: 6 directional transfers (sky, forest and valley light arriving from +x,-x,+y,-y,+z,-z with cos^2 lobes; the train itself and the bridge deck occlude, the deck
throws a little light back) and the material id. The sun is not baked: the scene draws one static shadow map of the train."""
import sys,os,numpy as np;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import hsmesh
from embreex import rtcore_scene as rtcs
from embreex.mesh_construction import TriangleMesh
MATN='BOILER BAND SMOKEB DARKM BLACKIN BRASS STEELD WALK EDGE TANK STEELB WHEEL ROD RODR RODM ROOF CABSIDE PANE WOODD WOODL FIRE DIAL CABIN LAMPW TENDER TOPP GOLD CAR PLAC'.split()
z=np.load(sys.argv[1]);ND=int(sys.argv[3]) if len(sys.argv)>3 else 900
V=[];N=[];F=[];M=[];S=[];o=0
for i in range(int(z['n'])):
    v=z['v%d'%i];V.append(v);N.append(z['m%d'%i]);F.append(z['f%d'%i]+o);q=z['i%d'%i];M+=[MATN.index(q[0])]*len(v);S+=[q[2]=='1']*len(v);o+=len(v)
V=np.vstack(V).astype(float);N=np.vstack(N).astype(float);F=np.vstack(F);M=np.array(M);S=np.array(S);n0=len(V);fs=S[F[:,0]];mF=F[fs][:,::-1]
AV=np.vstack([V,V*[-1,1,1]]);AF=np.vstack([F,mF+n0]);keep=~np.isin(np.r_[M,M][AF[:,0]],[MATN.index('PANE')]);AF=AF[keep];nt=len(AF)
# deck: ties and girders as one slab, rails
def bx(a,b,o):
    v=np.array([[x,y,q] for x in(a[0],b[0]) for y in(a[1],b[1]) for q in(a[2],b[2])],float);f=np.array([(0,1,3),(0,3,2),(4,6,7),(4,7,5),(0,4,5),(0,5,1),(2,3,7),(2,7,6),(0,2,6),(0,6,4),(1,5,7),(1,7,3)])+o;return v,f
o=len(AV);DV=[];DF=[]
for a,b in(((-1.95,-.55,-90),(1.95,-.17,70)),((.79,-.17,-90),(.86,0,70)),((-.86,-.17,-90),(-.79,0,70))): v,f=bx(a,b,o);DV.append(v);DF.append(f);o+=8
AV=np.vstack([AV]+DV);AF=np.vstack([AF]+DF)
sc=rtcs.EmbreeScene();TriangleMesh(sc,AV[AF].astype(np.float32))
k=np.arange(ND)+.5;y=1-2*k/ND;ph=k*np.pi*(1+5**.5);r=np.sqrt(1-y*y);DIR=np.stack([r*np.cos(ph),y,r*np.sin(ph)],1);P0=V+N*.006;T=np.zeros((n0,6))
for d in DIR:
    c=N@d;I=np.nonzero(c>0)[0]
    if not len(I):continue
    w=c[I]*4/ND;h=sc.run(P0[I].astype(np.float32),np.broadcast_to(d,(len(I),3)).astype(np.float32),query='INTERSECT');free=h<0
    g=free+(h>=nt)*.10 # deck passes on a little
    g=g+(~free&(h<nt))*.035 # dark painted metal hardly does
    for a in range(3): T[I,a*2+(0 if d[a]>0 else 1)]+=w*g*d[a]**2
print('sky',T.mean(0).round(3));q=lambda a:np.clip(np.round(a),0,255).astype(np.uint8);att=np.c_[q(np.sqrt(np.clip(T*2,0,1))*63)*4,M.astype(np.uint8)]
ps=F[fs];pa=F[~fs];hsmesh.write(sys.argv[2],V,N,att,np.vstack([ps,pa]),bits=15,extra=dict(sym=int(len(ps)*3)))
