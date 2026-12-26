"""Compact mesh container for baked assets (decoded by src/05_assets.js).
write(path, idx, pos=(N,3), nrm=(N,3), col=(N,k) in 0..1, uv=(N,2), ...) -> gzip file; name it assets/<name>.bm.gz, load with assetMesh('<name>.bm',['pos','nrm',...])
pos/uv and unknown names: 16 bit over their range; nrm: 8 bit signed; names starting with 'c' or 'a' (col, ao, ...): 8 bit unsigned 0..1"""
import gzip, json, struct, numpy as np
def write(path, idx, **attrs):
    n=len(next(iter(attrs.values())));idx=np.asarray(idx).ravel();heads=[];blobs=[]
    # order vertices by first use so that the index stream and the attributes compress well
    seen,first=np.unique(idx,return_index=True);order=seen[np.argsort(first)];remap=np.full(n,-1,np.int64);remap[order]=np.arange(len(order));idx=remap[idx];n2=len(order)
    for k,a in attrs.items():
        a=np.asarray(a,np.float64).reshape(n,-1)[order]
        if k=='nrm': q=np.clip(np.round(a*127),-127,127).astype(np.int8);ty='i8';sc=[1/127]*a.shape[1];of=[0]*a.shape[1]
        elif k[0] in 'ca': q=np.clip(np.round(a*255),0,255).astype(np.uint8);ty='u8';sc=[1/255]*a.shape[1];of=[0]*a.shape[1]
        else:
            lo=a.min(0);hi=a.max(0);s=np.maximum((hi-lo)/65535,1e-12);q=np.round((a-lo)/s).astype(np.uint16);ty='u16';sc=s.tolist();of=lo.tolist()
        heads.append([k,a.shape[1],ty,sc,of]);b=q.T.tobytes();blobs.append(b+b'\0'*(-len(b)%4))
    ib=(idx.astype(np.uint32) if n2>65535 else idx.astype(np.uint16)).tobytes();h=json.dumps(dict(n=n2,m=len(idx),attrs=heads),separators=(',',':')).encode();pre=struct.pack('<II',0x00314d42,len(h))+h;pre+=b'\0'*(-len(pre)%4)
    with open(path,'wb') as f: f.write(gzip.compress(pre+b''.join(blobs)+ib,9,mtime=0))
    return n2,len(idx)//3
