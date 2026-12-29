"""Gives her two open hands (assets/rider_armRo.bm.gz, rider_armLo.bm.gz) fuller fingers with round tips and a palm that narrows towards the wrist (wish of the owner: her waving hand looked weird, its fingers like twigs once the outline was drawn round them).
The middle lines of the fingers stay where they are, so every pose fits as before. Running it again changes nothing.   python3 tools/rider/full_fingers.py"""
import gzip,json,os,struct,numpy as np
ROOT=os.path.dirname(os.path.abspath(__file__))+'/../../'
s=open(ROOT+'src/23_rig_data.js').read();J=json.JSONDecoder().raw_decode(s[s.index('{'):])[0]
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));T=dict(i16='<i2',u16='<u2',i8='i1',u8='u1',f32='<f4',u32='<u4')
FULL,THUMB,PALM=1.26,1.20,.92;EDGE=(-21.8,-5.2,14.3)   # as in SOFTHAND, src/27y_soft_hand.js
for S in 'RL':
    f=ROOT+f'assets/rider_arm{S}o.bm.gz';b=bytearray(gzip.open(f).read());M=bytes(b[:4]);hl=struct.unpack_from('<I',b,4)[0];h=json.loads(b[8:8+hl]);o=8+hl;o+=-o%4;b=b[o:];o=0;n=h['n']
    for at in h['attrs']:
        nm,c,ty,sc,of=at
        if nm=='pos':break
        o+=n*c*np.dtype(T[ty]).itemsize;o+=-o%4
    sc,of=np.array(sc),np.array(of);P=np.frombuffer(b,T[ty],n*3,o).reshape(3,n).T*sc+of
    r=np.array(J['ha'+S]);H=np.array([r[0:3],r[4:7],r[8:11]]);W=np.array(J['wr'+S]);p=(P-W)@H.T*1000;a,q,c=p.T.copy()   # a along the hand, q out of the palm, c to the index finger; mm
    t=15*ss(62,74,a);th=ss(18,27,q)*ss(26+t,33+t,c)*ss(18,30,a)>.5;hand=a>8;cl=np.digitize(c,EDGE);cl[th]=4;w=np.ptp(c[(cl==2)&(abs(a-104)<2)])
    if w>14:print(S,'done already, middle finger %.1f mm'%w);continue
    N=p.copy()
    for k in range(5):
        v=np.where(hand&(cl==k)&(a>(48 if k==4 else 70)))[0];A=np.arange(a[v].min(),a[v].max()+1,2.);C=[]
        for x in A:
            u=v[abs(a[v]-x)<3];C.append([(np.min(z[u])+np.max(z[u]))/2 for z in(q,c)])
        C=np.array(C);E=np.pad(C,((4,4),(0,0)),'edge');C=np.array([E[i:i+9].mean(0) for i in range(len(C))])
        g=ss(50,64,a[v])*(THUMB-1) if k==4 else ss(80,102,a[v])*(FULL-1)
        for j in(0,1):N[v,1+j]+=g*(p[v,1+j]-np.interp(a[v],A,C[:,j]))
    N[:,2]*=1-(1-PALM)*ss(4,26,a)*(1-ss(52,78,a))*hand
    Q=N/1000@H+W;Q=np.where((abs(N-p).max(1)>1e-6)[:,None],Q,P);of=Q.min(0);sc=np.ptp(Q,0)/65535;assert ty=='u16';at[3],at[4]=sc.tolist(),of.tolist();u=np.round((Q-of)/sc);b[o:o+n*3*np.dtype(T[ty]).itemsize]=u.T.astype(T[ty]).tobytes()
    t=json.dumps(h,separators=(',',':')).encode();t+=b' '*(-len(t)%4);b=M+struct.pack('<I',len(t))+t+bytes(b);open(f,'wb').write(gzip.compress(b,9,mtime=0));m=(cl==2)&(abs(a-104)<2);print(S,'middle finger %.1f -> %.1f mm, lost in storage: %.2f mm'%(w,np.ptp(N[m,2]),1000*abs(u*sc+of-Q).max()))
