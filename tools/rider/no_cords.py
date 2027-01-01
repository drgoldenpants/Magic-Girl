"""Takes the dark cords over the lower part of her backpack out of assets/rider_body.bm.gz, with the leather loops at their ends and the wooden toggle in them
(wish of the owner: they looked like black stitching). Only triangles go, every point keeps its number. parts_pack.py no longer makes them. Running it again changes nothing."""
import gzip,json,struct,sys
import numpy as np
p=sys.argv[1] if len(sys.argv)>1 else 'assets/rider_body.bm.gz'
b=bytearray(gzip.open(p).read());hl=struct.unpack_from('<I',b,4)[0];h=json.loads(b[8:8+hl]);o=8+hl;o+=-o%4;n,m=h['n'],h['m'];A={};RAW={}
T=dict(i16='<i2',u16='<u2',i8='i1',u8='u1',f32='<f4',u32='<u4')
for nm,c,ty,sc,of in h['attrs']:
    a=np.frombuffer(b,T[ty],n*c,o).reshape(c,n);RAW[nm]=(o,T[ty],c,sc,of);A[nm]=(a*np.array(sc)[:,None]+np.array(of)[:,None]).T;o+=a.nbytes;o+=-o%4
it='<u4' if n>65535 else '<u2';I=np.frombuffer(b,it,m,o).reshape(-1,3).copy()
L=np.arange(n)
while True:   # pieces that hang together
    k=L[I].min(1);Q=L.copy();[np.minimum.at(Q,I[:,i],k) for i in range(3)];Q=Q[Q]
    if (Q==L).all():break
    L=Q
P,C,M,B=A['pos'],A['col'],A['amat'],A['abi'];out=[]
near=lambda a,b_:np.all(np.abs(a-np.array(b_))<.03)
use=np.unique(I);
for l in np.unique(L[use]):
    v=use[L[use]==l]
    if round(B[v[0],0]*255)!=1:continue
    q=P[v];lo,hi=q.min(0),q.max(0);c,mt=C[v,:3].mean(0),M[v].mean(0)
    if lo[2]<.12 or hi[1]>.325 or lo[1]<.222:continue
    kind='cord' if near(mt,(.85,0,.10,0)) and c.max()<.35 else 'toggle' if near(mt,(.5,0,0,.5)) and .02<lo[0] and hi[0]<.11 else 'loop' if len(v)==42 and near(mt,(.52,0,.22,0)) and c[0]<.32 else None
    print(kind,len(v),lo.round(3),hi.round(3),c.round(2),mt.round(2)) if kind or len(sys.argv)>2 else None
    if kind:out.append(l)
keep=~np.isin(L[I[:,0]],out);print('triangles',len(I),'->',keep.sum())
if not keep.all() and len(sys.argv)<3:
    # their shadow was worked into the colour of the leather below: there it takes the mean of the leather round about
    cv=P[np.isin(L,out)&np.isin(np.arange(n),use)];q=use[(np.round(B[use,0]*255)==1)&~np.isin(L[use],out)];q=q[(P[q,2]>.10)&(P[q,1]>.215)&(P[q,1]<.335)&(np.abs(P[q,0])<.125)]
    d=np.array([np.sqrt(((cv-x)**2).sum(1).min()) for x in P[q]]);k0,ty,c,sc,of=RAW['col'];raw=np.frombuffer(b,ty,n*c,k0).reshape(c,n).copy();new=raw.copy();cnt=0
    big={l for l in np.unique(L[q]) if (L[q]==l).sum()>400}   # the cloth of the bag itself; piping, seams and pockets keep theirs
    for l in big:
        j=np.where(L[q]==l)[0];far=j[d[j]>.0125];bad=j[d[j]<.0145]
        if len(far)<50:continue
        for i in bad:
            e=((P[q[far]]-P[q[i]])**2).sum(1);s2=max(.007**2,e.min()*1.2);w=np.exp(-e/(2*s2))*(.15+np.clip((A['nrm'][q[far]]*A['nrm'][q[i]]).sum(1),0,1));w/=w.sum();f=np.clip((.0145-d[i])/.004,0,1);new[:,q[i]]=np.round(raw[:,q[i]]*(1-f)+f*(raw[:,q[far]]@w));cnt+=1
    b[k0:k0+raw.nbytes]=new.tobytes();print('points painted over',cnt,'of',len(q))
    I=I[keep];h['m']=int(I.size);j=json.dumps(h,separators=(',',':')).encode();a0=8+hl+(-(8+hl))%4;r=bytearray(b[:4])+struct.pack('<I',len(j))+j;r+=b'\0'*(-len(r)%4);r+=b[a0:o]+I.tobytes()
    with open(p,'wb') as f,gzip.GzipFile('','wb',9,f,0) as g:g.write(r)
