"""Compact mesh container for the hard-surface assets (car, train, cliff); decoded by hsMesh() in src/21_car.js.
gzip( 'HS1\\0' | u32 header length | JSON {n,m,k,lo,sc,parts} | byte planes ). Positions: 14 bit, delta to the previous vertex, low and high bytes in separate planes.
Normals: octahedral 2x8 bit, delta. k extra 8 bit attributes, delta. Indices: distance to the highest vertex used so far, low and high bytes in separate planes."""
import gzip,json,struct,numpy as np
def oct_(n):
    n=n/np.maximum(np.abs(n).sum(1,keepdims=True),1e-9);x,y,z=n.T;f=z<0;a=np.where(f,(1-np.abs(y))*np.where(x>=0,1,-1),x);b=np.where(f,(1-np.abs(x))*np.where(y>=0,1,-1),y);return np.clip(np.round(np.stack([a,b],1)*127),-127,127).astype(np.int64)
def reorder(f,nv):
    """triangle order for locality: greedy fan walk over shared vertices"""
    adj=[[] for _ in range(nv)]
    for i,t in enumerate(f):
        for a in t: adj[a].append(i)
    done=np.zeros(len(f),bool);out=[];stack=[]
    for s in range(len(f)):
        if done[s]:continue
        stack=[s]
        while stack:
            i=stack.pop()
            if done[i]:continue
            done[i]=True;out.append(i)
            for a in f[i][::-1]:
                for j in adj[a]:
                    if not done[j]: stack.append(j)
    return f[np.array(out)]
def write(path,pos,nrm,att,idx,bits=14,extra=None,order=False,lo=None,hi=None):
    """att: (N,k) uint8; extra: dict stored in the header"""
    pos=np.asarray(pos,float);f=np.asarray(idx).reshape(-1,3);f=reorder(f,len(pos)) if order else f;i=f.ravel();seen,first=np.unique(i,return_index=True);o=seen[np.argsort(first)];rm=np.full(len(pos),-1);rm[o]=np.arange(len(o));i=rm[i];pos=pos[o];n=oct_(np.asarray(nrm,float)[o]);a=np.asarray(att,np.int64)[o]
    # rotate each triangle so that the vertex with the largest index does not break the high-water mark
    lo=pos.min(0) if lo is None else np.array(lo);hi=pos.max(0) if hi is None else np.array(hi);s=float((hi-lo).max())/(2**bits-1);q=np.round((pos-lo)/s).astype(np.int64);B=[]
    for k in range(3):
        d=np.diff(q[:,k],prepend=0);z=((d<<1)^(d>>63))&0xffff;B+=[(z&255).astype(np.uint8),(z>>8).astype(np.uint8)]
    for k in range(2): B.append((np.diff(n[:,k],prepend=0)&255).astype(np.uint8))
    for k in range(a.shape[1]): B.append((np.diff(a[:,k],prepend=0)&255).astype(np.uint8))
    e=np.empty(len(i),np.int64);h=0
    for j,v in enumerate(i):
        e[j]=h-v
        if v==h:h+=1
    assert e.min()>=0 and e.max()<65536*(256 if len(pos)>65535 else 1);B+=[(e&255).astype(np.uint8),((e>>8)&255).astype(np.uint8)]
    if len(pos)>65535: B.append((e>>16).astype(np.uint8))
    hd=dict(n=len(pos),m=len(i),k=int(a.shape[1]),lo=[round(float(x),6) for x in lo],sc=s)
    if extra: hd.update(extra)
    j=json.dumps(hd,separators=(',',':')).encode();j+=b' '*(-len(j)%4);raw=b'HS1\0'+struct.pack('<I',len(j))+j+b''.join(x.tobytes() for x in B)
    with open(path,'wb') as g: g.write(gzip.compress(raw,9,mtime=0))
    import os;print(path,'verts',len(pos),'tris',len(i)//3,'file',os.path.getsize(path)//1024,'KB');return o
