"""Packs the dress of the landing: python landpack.py sim.f32 out.bin.gz [K]  (sim.f32 from landsim.mjs; the format of assets/rider_sim.bin.gz, read by RiderSim in 27_rider.js)"""
import sys,json,gzip,struct,numpy as np
src,out=sys.argv[1],sys.argv[2];K=int(sys.argv[3]) if len(sys.argv)>3 else 48;m=json.load(open(src.replace('.f32','.json')));X=np.fromfile(src,np.float32).reshape(m['n'],m['nd']).astype(np.float64)
mu=X.mean(0);X-=mu;U,S,Vt=np.linalg.svd(X,full_matrices=False);K=min(K,len(S));co=U[:,:K]*S[:K];ba=Vt[:K]
q=np.abs(ba).max(1);bi=np.clip(np.round(ba/q[:,None]*127),-127,127).astype(np.int8);bq=bi*(q[:,None]/127);co=np.linalg.lstsq(bq@bq.T,bq@X.T,rcond=None)[0].T
e=np.linalg.norm((X-co@bq).reshape(len(X),-1,3),axis=2)*1000;v=np.linalg.norm(np.diff((X-co@bq),axis=0).reshape(len(X)-1,-1,3),axis=2)*1000
print('K',K,'spread mm',(np.linalg.norm(X.reshape(len(X),-1,3),axis=2).mean()*1000).round(1),'error mm: mean',e.mean().round(2),'99%',np.quantile(e,.99).round(2),'max',e.max().round(1),'its change from picture to picture: mean',v.mean().round(3),'99%',np.quantile(v,.99).round(2))
p=mu.reshape(-1,3);lo=p.min(0);sc=(p.max(0)-lo)/65535;m16=np.round((p-lo)/sc).astype(np.uint16);cs=np.abs(co).max(0)/32767+1e-12;c16=np.round(co/cs).astype(np.int16)
d=np.diff(bi.reshape(K,-1,3).transpose(0,2,1).astype(np.int16),axis=2,prepend=0).astype(np.int8);c=np.diff(c16.astype(np.int32),axis=0,prepend=0).astype(np.int16)
blobs=[np.diff(m16.T.astype(np.int32),axis=1,prepend=0).astype(np.int16).tobytes(),c.T.tobytes(),d.tobytes()]
h=json.dumps(dict(shots=[['Z',m['f0'],m['n']]],secs=[dict(name='dress',n=len(p),K=K,lo=lo.tolist(),sc=sc.tolist(),q=(q/127*cs).tolist())],loops={}),separators=(',',':')).encode();h+=b' '*(-len(h)%4)
raw=struct.pack('<I',len(h))+h+b''.join(x+b'\0'*(-len(x)%4) for x in blobs);open(out,'wb').write(gzip.compress(raw,9,mtime=0));import os;print(len(raw)//1024,'KB ->',os.path.getsize(out)//1024,'KB')
