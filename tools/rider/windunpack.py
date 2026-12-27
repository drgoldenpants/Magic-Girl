"""The packed skirt in the wind back into a file for windcheck.mjs, so that what the film really plays is checked: python windunpack.py dress_wind.bin.gz full.json out.f32 (full.json: beside any file of windsim.mjs, for the list of points)"""
import numpy as np,gzip,struct,json,sys
b=gzip.open(sys.argv[1]).read();hl=struct.unpack('<I',b[:4])[0];h=json.loads(b[4:4+hl]);o=4+hl;s=h['secs'][0];K,n=s['K'],s['n'];ids=np.cumsum(h['id']);N=sum(x[2] for x in h['shots'])
o+=(6*n+3)//4*4;c=np.cumsum(np.frombuffer(b,np.int16,K*N,o).reshape(K,N).astype(np.int64),1).astype(np.int16).astype(np.float32);o+=(2*K*N+3)//4*4
d=(np.cumsum(np.frombuffer(b,np.int8,K*3*n,o).reshape(K,3,n).astype(np.int64),2).astype(np.int8).astype(np.float32)*np.array(s['q'],np.float32)[:,None,None]).transpose(0,2,1).reshape(K,-1)
F=h.get('fix')
if F:
    p=4+hl+F['at'];fc=np.frombuffer(b,np.uint16,N,p);p+=(2*N+3)//4*4;fi=np.frombuffer(b,np.uint16,F['n'],p);p+=(2*F['n']+3)//4*4;fd=np.frombuffer(b,np.int8,3*F['n'],p).reshape(3,-1).T/1000;f0=np.concatenate([[0],np.cumsum(fc.astype(np.int64))])
m=json.load(open(sys.argv[2]));L=np.searchsorted(m['id'],ids);f=open(sys.argv[3],'wb')
for a in range(0,N,200):
    R=(c[:,a:a+200].T@d).reshape(-1,n,3);
    if F:
        for i in range(len(R)):
            s=slice(f0[a+i],f0[a+i+1]);R[i,np.cumsum(fi[s].astype(np.int64))]+=fd[s]
    X=np.zeros((len(R),m['np'],3),np.float32);X[:,L]=R;X.tofile(f)
json.dump(dict(a=h['shots'][0][1],n=N,np=m['np'],id=m['id']),open(sys.argv[3].replace('.f32','.json'),'w'));print(N,'pictures')
