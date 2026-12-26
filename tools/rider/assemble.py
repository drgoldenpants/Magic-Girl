"""Collects skin, clothing details, backpack and broom into compact meshes for the page: assets/rider_*.bm.gz"""
from common import *
from kit3d import *
import json
from scipy.spatial import cKDTree
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/..');import bm
AS=os.path.dirname(os.path.abspath(__file__))+'/../../assets/';os.makedirs(AS,exist_ok=True)
def subdiv(V,F,lv=1):
    o=view.mesh('t',V,F);m=o.modifiers.new('s','SUBSURF');m.levels=m.render_levels=lv;v,f,n=arr(o);bpy.data.objects.remove(o);return v.astype(float),f,n
fresh();sc=bpy.context.scene;hz=np.load(CACHE+'/hair.npz')
def spread(V0,w0,V): d,i=cKDTree(V0).query(V,4);k=1/(d+1e-5)**2;k/=k.sum(1,keepdims=True);return (w0[i]*k[...,None]).sum(1)
# the head has its own file (parts_face.py); here it only casts soft shadows
HD=np.load(CACHE+'/head.npz');A=Asm()
GE=np.load(CACHE+'/gear.npz');A.add(GE['v'],GE['f'],GE['c'],GE['m'],GE['n'],GE['w']);A.w[-1]=GE['w'];BR=np.load(CACHE+'/broom.npz');k0_=sum(len(v) for v in A.v);k1_=k0_+len(BR['v']);A.add(BR['v'],BR['f'],BR['c'],BR['m'],BR['n'],BR['w']);A.w[-1]=BR['w']
SKM=(.48,0,0,1);OPEN=np.load(CACHE+'/body.npz',allow_pickle=True)['open'].item()
for s in 'LR': o=BODY['leg'+s];A.add(o['v'],o['f'],o['c'],SKM,o['n']);A.w[-1]=o['w23']
pk=np.load(CACHE+'/pack.npz');T1=np.zeros(18);T1[1]=1;A.add(pk['v'],pk['f'],pk['c'],pk['m'],pk['n'],T1)
A.w=[np.asarray(w) if np.ndim(w)==2 else np.tile(w,(len(v),1)) for w,v in zip(A.w,A.v)];wide=lambda w:np.pad(w,((0,0),(0,23-w.shape[1])));A.w=[wide(w) for w in A.w]
V,F,N,C_,Mt=A.out();W=np.concatenate(A.w);n=len(V);print('body',n,len(F),flush=True)
N=np.where(np.isfinite(N),N,0);z0=np.linalg.norm(N,axis=1)<.5;N[z0]=vnormals(V,F)[z0]
fw=(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])*N[F].sum(1)).sum(1)<0;print('flipped triangles',fw.sum());F[fw]=F[fw][:,::-1]
def posed(V,N,W): K=np.einsum('nb,bij->nij',W,MB23[:W.shape[1]]);return np.einsum('nij,nj->ni',K,np.c_[V,np.ones(len(V))])[:,:3],nrm(np.einsum('nij,nj->ni',K[:,:3,:3],N))
arms={}
for s in 'LR':
    for k,o in (('g',BODY['arm'+s]),('o',OPEN['arm'+s])): arms[s+k]=(o['v'],o['f'],o['n'],o['w23'],o['c'],o['nail'])
Pv,Pn=posed(V,N,W);oc=[(Pv,F),(posed(HD['v'],vnormals(HD['v'],HD['f']),HD['w'])[0],HD['f'])];
for s in ('Lg','Rg'): v,f,nn,w=arms[s][:4];oc.append((posed(v,nn,w)[0],f))
k=0;vv=[];ff=[]
for v,f in oc: vv.append(v);ff.append(f+k);k+=len(v)
# shadows of small folds and joints only: the dress moves, what it shades comes from the page
B_=bvh(np.concatenate(vv),np.concatenate(ff));ac=ao(Pv,Pn,B_,28,.045);ac=np.clip(ac*1.08,0,1);print('ao mean',ac.mean().round(3))
bad=~np.isfinite(N).all(1)|(np.linalg.norm(N,axis=1)<.5);print('bad normals',bad.sum());N[bad]=vnormals(V,F)[bad];N[~np.isfinite(N).all(1)]=[0,1,0]
def pack4(W): i=np.argsort(-W,1)[:,:4];w=np.take_along_axis(W,i,1);w/=w.sum(1,keepdims=True);return i,w
def save(name,V,F,N,C_,Mt,W,ac):
    i,w=pack4(W)
    if name=='rider_body': i[k0_:k1_]=0;i[k0_:k1_,0]=18;w[k0_:k1_]=[1,0,0,0]   # the broom has its own bone
    r=bm.write(AS+name+'.bm.gz',F,pos=V,nrm=N,col=np.c_[C_,ac],amat=Mt,abi=i/255.,aw=w);print(name,r,os.path.getsize(AS+name+'.bm.gz')//1024,'KB')
save('rider_body',V,F,N,C_,Mt,W,ac)
for s,(v,f,nn,w,c,nl) in arms.items():   # nails: smoother
    p,q=posed(v,nn,w);a_=ao(p,q,B_ if s[1]=='g' else bvh(p,f),28,.03);m=np.tile(np.array(SKM,float),(len(v),1));m[:,0]-=.18*nl;save('rider_arm'+s,v,f,nn,c,m,w,np.clip(a_*1.08,0,1))
