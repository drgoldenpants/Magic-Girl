"""Packs the simulated garments: python compress.py [shots]  (needs cache/sim_<shot>.f32 from simshots.mjs)
assets/rider_dress.bm.gz  topology, rest position, bone weights, distances to hem / neckline / cuffs
assets/rider_sim.bin.gz   principal shapes and per-frame weights of dress (coarse mesh), middle lines of the hair locks and the cage of the bow (its fine surface comes from parts_bow.py)
The film is drawn with the full simulation, see film_data.mjs."""
import sys,os,json,gzip,struct,numpy as np;HERE=os.path.dirname(os.path.abspath(__file__));sys.path.insert(0,HERE+'/..');import bm
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import dijkstra
C=os.environ.get('RCACHE','/tmp/claude-0/s/147426593606/scratchpad/bl/cache');AS=HERE+'/../../assets/'
shots=sys.argv[1].split(',') if len(sys.argv)>1 else [f[4:-4] for f in sorted(os.listdir(C)) if f.startswith('sim_') and f.endswith('.f32')]
KD,KG,KB=int(os.environ.get('KD',96)),int(os.environ.get('KG',0)),int(os.environ.get('KB',28))
dj=json.load(open(C+'/dress.json'));nd,nt=dj['nc'],dj['tc'];b=np.fromfile(C+'/dress_c.bin',np.uint8);P=b[:12*nd].view(np.float32).reshape(-1,3).astype(float);F=b[12*nd:12*nd+12*nt].view(np.int32).reshape(-1,3).astype(int);L=b[12*nd+12*nt:16*nd+12*nt].view(np.int32).astype(int);W=np.fromfile(C+'/dress_w.f32',np.float32).reshape(-1,6)[:nd]   # the coarse mesh: the first points of the solver's mesh
# spatially coherent order (Morton) for triangles, vertices by first use
def morton(p): q=((p-p.min(0))/(np.ptp(p,axis=0).max()+1e-9)*1023).astype(np.int64);s=lambda x:sum(((x>>i)&1)<<(3*i) for i in range(10));return s(q[:,0])|s(q[:,1])<<1|s(q[:,2])<<2
F=F[np.argsort(morton(P[F].mean(1)))];_,fi=np.unique(F.ravel(),return_index=True);used=np.unique(F.ravel());order=used[np.argsort(fi)];assert len(order)==nd;rk=np.empty(nd,int);rk[order]=np.arange(nd);F=rk[F];P,L,W=P[order],L[order],W[order];order.astype(np.int32).tofile(C+'/dress_order.i32')
E=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1);u,cn=np.unique(E,axis=0,return_counts=True);bd=u[cn==1];ln=np.linalg.norm(P[u[:,0]]-P[u[:,1]],axis=1);G=coo_matrix((np.r_[ln,ln],(np.r_[u[:,0],u[:,1]],np.r_[u[:,1],u[:,0]])),(nd,nd)).tocsr()
# boundary loops
adj={}
for a,c in bd: adj.setdefault(a,[]).append(c);adj.setdefault(c,[]).append(a)
loops=[];seen=set()
for s in adj:
    if s in seen: continue
    lp=[s];seen.add(s);cur=s
    while True:
        nx=[q for q in adj[cur] if q not in seen]
        if not nx: break
        cur=nx[0];seen.add(cur);lp.append(cur)
    loops.append(lp)
small=[l for l in loops if 3<=len(l)<=8 and l[0] in adj[l[-1]]];FN=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
for l in small:   # pin holes left by the cuts
    n0=FN[np.isin(F[:len(FN)],l).any(1)].sum(0);T=np.array([[l[0],l[i],l[i+1]] for i in range(1,len(l)-1)]);nn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]).sum(0);F=np.vstack([F,T if nn@n0>0 else T[:,::-1]])
assert not small,'the mesh has holes';big=sorted([l for l in loops if len(l)>20],key=lambda l:-len(l));print('loops',[len(l) for l in loops][:12])
name=lambda l:('hem','neck','cuffL','cuffR')[np.bincount(L[l][L[l]>=0]).argmax()];LO={}
for l in big: LO.setdefault(name(l),l)
print({k:len(v) for k,v in LO.items()});dist=lambda ids:np.minimum(dijkstra(G,indices=ids,min_only=True),.06)/.06
bdist=np.stack([dist(LO['hem']),dist(LO['neck']),np.minimum(dist(LO['cuffL']),dist(LO['cuffR']))],1)
print('dress',bm.write(AS+'rider_dress.bm.gz',F,pos=P,w6=W,cb=bdist),os.path.getsize(AS+'rider_dress.bm.gz')//1024,'KB')
# frames of all shots
meta=[json.load(open(C+f'/sim_{s}.json')) for s in shots];M=[np.memmap(C+f'/sim_{s}.f32',np.float32,'r',shape=(m['n'],m['nd']+m['ng']+m['nb'])) for s,m in zip(shots,meta)];rng=np.random.default_rng(0)
def pca(cols,K,perm=None,still=None):
    X=np.concatenate([np.asarray(m[:,cols]) for m in M]);
    if perm is not None: X=X.reshape(len(X),-1,3)[:,perm].reshape(len(X),-1)
    if still is not None: X=np.tile(still.reshape(1,-1).astype(np.float32),(len(X),1))+rng.normal(size=(len(X),1)).astype(np.float32)*1e-5
    mu=X.mean(0);X-=mu;K=min(K,len(X)-1);Q=np.linalg.qr(X.T@(X@(X.T@rng.normal(size=(len(X),K+16)).astype(np.float32))))[0];B=Q.T@X.T if False else None
    Y=X@Q;U,S,Vt=np.linalg.svd(Y,full_matrices=False);co=(U*S)[:,:K];ba=(Vt@Q.T)[:K]
    q=np.abs(ba).max(1);bi=np.clip(np.round(ba/q[:,None]*127),-127,127).astype(np.int8);bq=bi*(q[:,None]/127).astype(np.float32);co=np.linalg.lstsq(bq@bq.T,bq@X.T,rcond=None)[0].T
    e=np.linalg.norm((X-co@bq).reshape(len(X),-1,3),axis=2)*1000;print('  K',K,'spread mm',(np.linalg.norm(X.reshape(len(X),-1,3),axis=2).mean()*1000).round(1),'error mm: mean',e.mean().round(2),'99%',np.quantile(e[::3],.99).round(2),'max',e.max().round(1));return mu,bi,q/127,co
secs=[];blobs=[]
def pack(nm,cols,K,perm=None,still=None):
    mu,bi,q,co=pca(cols,K,perm,still);lo=mu.reshape(-1,3).min(0);hi=mu.reshape(-1,3).max(0);sc=(hi-lo)/65535;m16=np.round((mu.reshape(-1,3)-lo)/sc).astype(np.uint16);cs=np.abs(co).max(0)/32767+1e-12;c16=np.round(co/cs).astype(np.int16)
    d=bi.reshape(len(bi),-1,3).transpose(0,2,1);d=np.diff(d.astype(np.int16),axis=2,prepend=0).astype(np.int8);c=np.diff(c16.astype(np.int32),axis=0,prepend=0).astype(np.int16)
    secs.append(dict(name=nm,n=len(mu)//3,K=len(bi),lo=lo.tolist(),sc=sc.tolist(),q=(q*cs).tolist()));blobs.extend([np.diff(m16.T.astype(np.int32),axis=1,prepend=0).astype(np.int16).tobytes(),c.T.tobytes(),d.tobytes()])
a,g,bw=meta[0]['nd'],meta[0]['ng'],meta[0]['nb'];pack('dress',slice(0,3*nd),KD,order);
if KG: pack('guides',slice(a,a+g),KG,None,np.fromfile(C+'/guides.bin',np.float32) if os.environ.get('STILL') else None);pack('bow',slice(a+g,a+g+bw),KB)   # KG=0: only the dress, hair and bow come from pack_head.py
h=json.dumps(dict(shots=[[s,m['f0'],m['n']] for s,m in zip(shots,meta)],secs=secs,loops={k:[int(i) for i in v] for k,v in LO.items()}),separators=(',',':')).encode();h+=b' '*(-len(h)%4)
raw=struct.pack('<I',len(h))+h+b''.join(x+b'\0'*(-len(x)%4) for x in blobs);open(AS+'rider_sim.bin.gz','wb').write(gzip.compress(raw,9,mtime=0));print('rider_sim',len(raw)//1024,'KB ->',os.path.getsize(AS+'rider_sim.bin.gz')//1024,'KB, frames',sum(m['n'] for m in meta))
