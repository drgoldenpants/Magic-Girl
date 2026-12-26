"""python pack_head.py [shots] : hair and bow of all shots (cache/head_<shot>.f32 from hairsim.mjs head) -> assets/rider_head_sim.bin.gz
Principal shapes and one row of weights per film frame, the same format as rider_sim.bin.gz (compress.py); the page takes hair and bow from here, whatever rider_sim.bin.gz holds."""
import sys,os,json,gzip,struct,numpy as np
HERE=os.path.dirname(os.path.abspath(__file__));C=os.environ['RCACHE'];OUT=HERE+'/../../assets/rider_head_sim.bin.gz'
shots=sys.argv[1].split(',') if len(sys.argv)>1 else [s for s in 'A B C D D2 F G H I J K L M N'.split() if os.path.exists(C+f'/head_{s}.json')]
KG,KB=int(os.environ.get('KG',64)),int(os.environ.get('KB',24))
meta=[json.load(open(C+f'/head_{s}.json')) for s in shots];M=[np.fromfile(C+f'/head_{s}.f32',np.float32).reshape(m['n'],m['ng']+m['nb']) for s,m in zip(shots,meta)];X0=np.concatenate(M);ng=meta[0]['ng'];secs=[];blobs=[]
def pack(nm,X,K):
    mu=X.mean(0);Y=(X-mu).astype(float);w,V=np.linalg.eigh(Y.T@Y);V=V[:,::-1][:,:min(K,len(X)-1)].T
    q=np.abs(V).max(1);bi=np.clip(np.round(V/q[:,None]*127),-127,127).astype(np.int8);bq=bi*(q[:,None]/127);co=np.linalg.lstsq(bq@bq.T,bq@Y.T,rcond=None)[0].T
    R=(Y-co@bq).reshape(len(X),-1,3);e=np.linalg.norm(R,axis=2)*1000;j=np.linalg.norm(np.diff(R,axis=0),axis=2)*1000;print(nm,'K',len(bi),'error mm: mean %.2f 99%% %.2f max %.1f; between frames 99%% %.2f'%(e.mean(),np.quantile(e,.99),e.max(),np.quantile(j,.99)))
    P=mu.reshape(-1,3);lo=P.min(0);sc=(P.max(0)-lo)/65535;m16=np.round((P-lo)/sc).astype(np.uint16);cs=np.abs(co).max(0)/32767+1e-12;c16=np.round(co/cs).astype(np.int16)
    d=np.diff(bi.reshape(len(bi),-1,3).transpose(0,2,1).astype(np.int16),axis=2,prepend=0).astype(np.int8);c=np.diff(c16.astype(np.int32),axis=0,prepend=0).astype(np.int16)
    secs.append(dict(name=nm,n=len(P),K=len(bi),lo=lo.tolist(),sc=sc.tolist(),q=(q/127*cs).tolist()));blobs.extend([np.diff(m16.T.astype(np.int32),axis=1,prepend=0).astype(np.int16).tobytes(),c.T.tobytes(),d.tobytes()])
ONLY=os.environ.get('ONLY')   # 'bow' or 'guides': only this part is packed anew, the other one is taken unchanged from the present file (same shots and frames)
def old(nm):
    r=gzip.decompress(open(OUT,'rb').read());n=struct.unpack('<I',r[:4])[0];h=json.loads(r[4:4+n]);assert h['shots']==[[s,m['f0'],m['n']] for s,m in zip(shots,meta)],'other shots or frames in the present file';o=4+n;T=len(X0)
    for q in h['secs']:
        for size in(q['n']*6,q['K']*T*2,q['K']*q['n']*3):
            if q['name']==nm: blobs.append(r[o:o+size])
            o+=size+(-size)%4
        if q['name']==nm: secs.append(q);print(nm,'kept:',q['n'],'points')
    assert o==len(r),(o,len(r))
for nm,X,K in(('guides',X0[:,:ng],KG),('bow',X0[:,ng:],KB)): old(nm) if ONLY and ONLY!=nm else pack(nm,X,K)
h=json.dumps(dict(shots=[[s,m['f0'],m['n']] for s,m in zip(shots,meta)],secs=secs),separators=(',',':')).encode();h+=b' '*(-len(h)%4)
open(OUT,'wb').write(gzip.compress(struct.pack('<I',len(h))+h+b''.join(x+b'\0'*(-len(x)%4) for x in blobs),9,mtime=0));print('rider_head_sim',os.path.getsize(OUT)//1024,'KB,',len(shots),'shots,',len(X0),'frames')
