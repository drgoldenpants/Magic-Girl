import numpy as np,sys
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components,dijkstra
S=__import__('os').environ['FIG']+'/'
W=np.load(S+'stl_out/welded.npz');H=np.load(S+'stl_out/head.npz');v=W['v'].astype(float);f=W['f'];R,O=H['R'],H['O']
X=((v-O)@R.T)*8.;X[:,1]+=733-4.55*8;X[:,2]+=3.3   # our head space, mm
c=X[f].mean(1);keep=(c[:,1]>640)&(np.linalg.norm(c-[0,757,-35],axis=1)<330);f=f[keep]
u,inv=np.unique(f,return_inverse=True);V=X[u];F=inv.reshape(-1,3);print(len(V),len(F),V.min(0),V.max(0))
E=np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);l=np.linalg.norm(V[E[:,0]]-V[E[:,1]],axis=1);print('edge',np.quantile(l,[.05,.5,.95,1]))
np.savez(S+'hair/figout/head.npz',V=V.astype(np.float32),F=F.astype(np.int32))
