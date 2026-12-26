import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
S=__import__('os').environ['FIG']+'/';D_=np.load(S+'hair/figout/head.npz');V,F=D_['V'].astype(float),D_['F'];n=len(V)
def graph():
    E=np.vstack([F[:,[0,1,2]],F[:,[1,2,0]],F[:,[2,0,1]]]);k=np.minimum(E[:,0],E[:,1]).astype(np.int64)*n+np.maximum(E[:,0],E[:,1]);o=np.argsort(k,kind='stable');k=k[o];E=E[o]
    s=np.where(k[1:]==k[:-1])[0];a,b,c,d=E[s,0],E[s,1],E[s,2],E[s+1,2]
    # unfolded distance between the two opposite corners
    e=V[b]-V[a];L=np.linalg.norm(e,axis=1)+1e-12;e/=L[:,None];p=V[c]-V[a];q=V[d]-V[a];px=(p*e).sum(1);qx=(q*e).sum(1);py=np.linalg.norm(p-px[:,None]*e,axis=1);qy=np.linalg.norm(q-qx[:,None]*e,axis=1);t=px+(qx-px)*py/(py+qy+1e-12);ok=(t>=0)&(t<=L)
    l=np.hypot(px-qx,py+qy);i=np.r_[E[:,0],c[ok]];j=np.r_[E[:,1],d[ok]];w=np.r_[np.linalg.norm(V[E[:,0]]-V[E[:,1]],axis=1),l[ok]];i,j=np.minimum(i,j),np.maximum(i,j);_,u=np.unique(i.astype(np.int64)*n+j,return_index=True)
    return coo_matrix((np.maximum(w[u],1e-6),(i[u],j[u])),(n,n)).tocsr()
G=graph();A=(G+G.T).tocsr()
# plain mesh neighbours
def dist(src,limit=np.inf): return dijkstra(G,directed=False,indices=src,min_only=np.ndim(src)>0,limit=limit)
near=lambda p:int(np.argmin(((V-p)**2).sum(1)))
def peaks(D,mask,minp):
    """tips of the field D with how far they reach beyond the place where they meet a longer neighbour"""
    o=np.argsort(-np.where(mask&np.isfinite(D),D,-1));pr=np.full(n,-1);top={};out=[]
    def find(i):
        while pr[i]!=i: pr[i]=pr[pr[i]];i=pr[i]
        return i
    ip,ix=A.indptr,A.indices
    for i in o:
        if not mask[i] or not np.isfinite(D[i]): break
        pr[i]=i;top[i]=i;rs={find(j) for j in ix[ip[i]:ip[i+1]] if pr[j]>=0}-{i}
        for r in rs:
            a,b=find(r),find(i)
            if D[top[a]]>=D[top[b]]: a,b=b,a
            if D[top[a]]-D[i]>minp: out.append((top[a],D[top[a]]-D[i],i))
            pr[a]=b
    r={find(i) for i in o if pr[i]>=0};out+=[(top[k],1e3,-1) for k in r if D[top[k]]>0]
    return out
