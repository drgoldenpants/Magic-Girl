import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from geo import *
from scipy.sparse import diags,csr_matrix
from scipy.sparse.csgraph import connected_components
# signed mean curvature from the cotangent Laplacian, smoothed a little
p=V[F];cr=np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]);ar=np.linalg.norm(cr,axis=1)/2;N=np.zeros_like(V);M=np.zeros(n)
for k in range(3): np.add.at(N,F[:,k],cr);np.add.at(M,F[:,k],ar/3)
N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12;L=csr_matrix((n,n))
for k in range(3):
    i,a,b=F[:,k],F[:,(k+1)%3],F[:,(k+2)%3];u,w=V[a]-V[i],V[b]-V[i];ct=(u*w).sum(1)/(np.linalg.norm(np.cross(u,w),axis=1)+1e-9);ct=np.clip(ct,0,20)/2;L=L+csr_matrix((np.r_[ct,ct],(np.r_[a,b],np.r_[b,a])),(n,n))
d=np.asarray(L.sum(1)).ravel();Hc=-((L@V-d[:,None]*V)*N).sum(1)/(2*np.maximum(M,1e-3))   # >0 convex, 1/mm
W=G+G.T;W.data=np.exp(-(W.data/1.2)**2);W=W+diags(np.ones(n));W=W.multiply(1/np.asarray(W.sum(1)))
W=W.tocsr();H=np.clip(Hc,-1,1)
for _ in range(4): H=W@H
np.savez(S+'hair/figout/curv.npz',H=H,N=N,M=M);print(np.quantile(H,[.01,.05,.2,.5,.8,.95,.99]))
