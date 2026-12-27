"""Packs the skirt in the wind: python windpack.py head.json sim.f32 out.bin.gz [K] [calm]  (sim.f32 from windsim.mjs: how far every point is from where the seat lays it).
Main movements with one row of weights a picture, the format of assets/rider_sim.bin.gz (RiderSim, 27_rider.js; played by 27o_dress_wind.js). calm: evening out in time, pictures"""
import sys,json,gzip,struct,os,numpy as np
head,src,out=sys.argv[1:4];K=int(sys.argv[4]) if len(sys.argv)>4 else 160;calm=float(sys.argv[5]) if len(sys.argv)>5 else .6
shots=[];L=[]
for s in sorted(src.split(','),key=lambda s:json.load(open(s.replace('.f32','.json')))['a']):   # several stretches: names with commas between them
    m=json.load(open(s.replace('.f32','.json')));X=np.fromfile(s,np.float32).reshape(-1,3*m['np']);X[~np.isfinite(X)]=0;n=len(X);ids=np.array(m['id']);shots.append(['W',m['a'],n])
    if calm>0:
        r=int(np.ceil(3*calm));w=np.exp(-.5*(np.arange(-r,r+1)/calm)**2);w/=w.sum();Y=np.pad(X,((r,r),(0,0)),'edge');X=sum(w[k]*Y[k:k+n] for k in range(2*r+1)).astype(np.float32)
    if shots[:-1] and shots[-2][1]+shots[-2][2]>m['a']:   # worked out in parts that overlap: from the one softly into the other
        p=shots[-2];o=min(p[1]+p[2]-m['a'],n);w=np.linspace(0,1,o+2)[1:-1];w=(w*w*(3-2*w)).astype(np.float32)[:,None];Y=L[-1];Y[len(Y)-o:]=Y[len(Y)-o:]*(1-w)+X[:o]*w;X=X[o:];p[2]=m['a']+n-p[1];shots.pop()
    L.append(X)
X=np.concatenate(L);n=len(X)
# points that never leave the seat are left out
far=np.linalg.norm(X.reshape(n,-1,3),axis=2).max(0);keep=far>.0015;ids=ids[keep];X=X.reshape(n,-1,3)[:,keep].reshape(n,-1);K=min(K,n)
# Least squares alone would give up a few points that move seldom but far (a fold beside the leg): every point counts the more, the larger its own largest errors are, in a few rounds
wt=np.ones(X.shape[1]//3);best=None
for turn in range(int(sys.argv[6]) if len(sys.argv)>6 else 7):
    w3=np.repeat(wt,3).astype(np.float32);Z=X*w3
    if Z.shape[1]<n:
        ev,Vt=np.linalg.eigh(Z.astype(np.float64).T@Z);ba=Vt[:,::-1][:,:K].T
    else:
        ev,U=np.linalg.eigh(Z.astype(np.float64)@Z.T);U=U[:,::-1][:,:K];ba=U.T@Z;ba/=np.linalg.norm(ba,axis=1,keepdims=True)+1e-12
    ba=ba/w3   # back to metres; the weights stay in the fit of the rows
    q_=np.abs(ba).max(1);b_=np.clip(np.round(ba/q_[:,None]*127),-127,127).astype(np.int8);bq=(b_*(q_[:,None]/127)).astype(np.float64);Bw=bq*w3;co_=np.linalg.solve(Bw@Bw.T,Bw@Z.T).T
    E=(X-co_@bq).reshape(n,-1,3);e=np.linalg.norm(E,axis=2)*1000;top=np.quantile(e,.999,axis=0);m=np.quantile(e.max(1),.99)
    print('round',turn,'mean',e.mean().round(2),'99%',np.quantile(e[::7],.99).round(2),'99.99%',np.quantile(e,.9999).round(1),'max',e.max().round(1))
    if best is None or m<best[0]:best=(m,co_,b_,q_,e,E)
    wt*=np.clip(np.maximum(top,.35*e.max(0))/np.median(top),.5,3)**.6;wt/=np.exp(np.log(wt).mean());wt=np.clip(wt,.35,6)
m,co,bi,q,e,E=best
# what is still farther off than TH is written down point by point: thousandths of a metre, only the part beyond TH, so that nothing jumps where a point passes that limit. Counted from the rows as they are stored
TH=.007;cs=np.abs(co).max(0)/32767+1e-12;E=(X-(np.round(co/cs)*cs)@(bi*(q[:,None]/127))).reshape(n,-1,3);e=np.linalg.norm(E,axis=2);R=np.clip(np.round(E*np.maximum(0,1-TH/np.maximum(e,1e-9))[:,:,None]*1000),-127,127).astype(np.int8);far_=np.abs(R).max(2)>0
fc=far_.sum(1).astype(np.uint16);fi=np.concatenate([np.diff(np.nonzero(r)[0],prepend=0) for r in far_]).astype(np.uint16);fd=R[far_].T
E=E-R/1000*far_[:,:,None];e=np.linalg.norm(E,axis=2)*1000;print('written down one by one',len(fi),'of',e.size)
v=np.linalg.norm(np.diff(E,axis=0),axis=2)*1000
print('points',len(ids),'K',K,'error mm: mean',e.mean().round(2),'99%',np.quantile(e[::7],.99).round(2),'max',e.max().round(1),'| its change per picture: mean',v.mean().round(3),'99%',np.quantile(v[::7],.99).round(2))
# points in an order in which neighbours follow each other: as they come (the mesh runs in rows)
cs=np.abs(co).max(0)/32767+1e-12;c16=np.round(co/cs).astype(np.int16);d=np.diff(bi.reshape(K,-1,3).transpose(0,2,1).astype(np.int16),axis=2,prepend=0).astype(np.int8);c=np.diff(c16.astype(np.int32),axis=0,prepend=0).astype(np.int16)
blobs=[np.zeros(3*len(ids),np.int16).tobytes(),c.T.tobytes(),d.tobytes()];pad=lambda x:len(x)+(-len(x)%4);fix=dict(at=sum(map(pad,blobs)),n=len(fi));blobs+=[fc.tobytes(),fi.tobytes(),fd.tobytes()]
h=json.dumps(dict(shots=shots,secs=[dict(name='wind',n=len(ids),K=K,lo=[0,0,0],sc=[0,0,0],q=(q/127*cs).tolist())],loops={},fix=fix,id=np.diff(ids,prepend=0).tolist()),separators=(',',':')).encode();h+=b' '*(-len(h)%4)
raw=struct.pack('<I',len(h))+h+b''.join(x+b'\0'*(-len(x)%4) for x in blobs);open(out,'wb').write(gzip.compress(raw,9,mtime=0));print(len(raw)//1024,'KB ->',os.path.getsize(out)//1024,'KB')
