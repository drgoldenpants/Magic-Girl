"""Checks for the rendered loops: python check.py pause|farm   (writes <piece>_check.png)"""
import re, subprocess, sys
import numpy as np
from scipy.signal import stft, butter, sosfiltfilt
import music as M
p = sys.argv[1]; cfg = M.PIECES[p]; SR = M.SR; f = p + ".mp3"
raw = subprocess.run(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac","2","-ar",str(SR),"-"],capture_output=True,check=True).stdout
x = np.frombuffer(raw,"<f4").reshape(-1,2).T.astype(float)
n = M.loop_samples(p); a = int(.5*SR)
print("decoded", x.shape[1], "samples; expected", n+2*a, "; loop samples", n, "exact", cfg["bars"]*4*M.BEAT*SR)
# loop length: best alignment of pre-roll / tail with the matching loop part
def lag(u, v, r=200):
    c=[np.sum(u[:,r+k:u.shape[1]-r+k]*v[:,r:-r]) for k in range(-r,r+1)]; return int(np.argmax(c))-r
w=SR//2
s1=x[:,a-w:a]; s2=x[:,a+n-w:a+n]; s3=x[:,a:a+w]; s4=x[:,a+n:a+n+w]
def snr(u,v): return 10*np.log10(np.sum(v**2)/np.sum((u-v)**2))
print("pre vs loop end: lag",lag(s2,s1),"match dB %.1f"%snr(s1,s2),"| loop start vs post: lag",lag(s4,s3),"match dB %.1f"%snr(s4,s3))
ref=M.render(p); d=x[:,a:a+n]
dd=[np.sum(d[:,1000+k:200000+k]*ref[:,1000:200000]) for k in range(-60,61)]
print("decoder offset vs synthesis (samples):", int(np.argmax(dd))-60)
j=np.abs(d[:,0]-d[:,-1]); st=np.abs(np.diff(d,axis=1))
print("jump at loop point %s; typical step rms %.5f, local max step %.5f"%(j.round(5),np.sqrt((st**2).mean()),max(st[:,:2205].max(),st[:,-2205:].max())))
db=lambda y:20*np.log10(np.sqrt(np.mean(y**2))+1e-12)
print("RMS last 50ms %.1f  first 50ms %.1f | last 10ms %.1f first 10ms %.1f dB"%(db(d[:,-2205:]),db(d[:,:2205]),db(d[:,-441:]),db(d[:,:441])))
print("DC", d.mean(axis=1), "sample peak %.2f"%(20*np.log10(np.abs(x).max())))
e=subprocess.run(["ffmpeg","-hide_banner","-nostats","-i",f,"-af","ebur128=peak=true","-f","null","-"],capture_output=True,text=True).stderr
e=e[e.rindex("Summary"):]; print("ffmpeg:",re.findall(r"(I|LRA|Peak):\s+(-?[\d.]+)",e))
S=(np.abs(np.fft.rfft(d,axis=1))**2).sum(0); F=np.fft.rfftfreq(n,1/SR); T=S.sum()
print("energy %:",{k:round(100*S[(F>=lo)&(F<hi)].sum()/T,3) for k,lo,hi in (("<40",0,40),("<60",0,60),("60-120",60,120),("120-250",120,250),("250-500",250,500),("500-1k",500,1000),("1-2k",1000,2000),("2-4k",2000,4000),("4-8k",4000,8000),(">8k",8000,3e4))})
print("L/R balance dB %.2f, correlation %.2f"%(db(d[0])-db(d[1]),np.corrcoef(d)[0,1]))
# first downbeat: 2 ms energy envelope, largest rise (10 ms after vs 10 ms before) near 0.5 s
y=sosfiltfilt(butter(2,60,"high",fs=SR,output="sos"),x[:,:SR])**2; cs=np.concatenate([[0],np.cumsum(y.sum(0))]); w=441
ks=np.arange(a-3000,a+3000); r=10*np.log10((cs[ks+w]-cs[ks])/(cs[ks]-cs[ks-w])); print("first downbeat: largest energy step %.1f dB at %.4f s"%(r.max(),ks[r.argmax()]/SR))
# onset fold
f_,t_,Z=stft(d.mean(0),SR,nperseg=1024,noverlap=1024-220); mag=np.log1p(300*np.abs(Z)); fl=np.maximum(np.diff(mag,axis=1),0).sum(0); fl-=fl.mean(); t_=t_[1:]
ac=np.fft.irfft(np.abs(np.fft.rfft(fl,2*len(fl)))**2)[:len(fl)]; hop=220/SR
print("autocorr (norm) at beat %.2f, 2 beats %.2f, bar %.2f, off (0.8 beat) %.2f"%tuple(ac[int(round(k*M.BEAT/hop))]/ac[0] for k in (1,2,4,.8)))
rng=np.arange(int(.5/hop),int(.8/hop)); print("best beat period 0.5-0.8 s: %.4f"%(rng[np.argmax(ac[rng])]*hop))
L=int(round(32*M.BEAT/hop)); w=np.arange(L-60,L+60); print('beat period from 32-beat lag: %.5f s'%(w[np.argmax(ac[w])]*hop/32))
ph=(t_/M.BEAT)%1; h=np.array([np.maximum(fl,0)[(ph*20).astype(int)==k].mean() for k in range(20)]); print("onset fold (20 bins/beat):",(h/h.max()).round(2))
# per-bar loudness
bar=n/cfg["bars"]; print("bar RMS dB:",[round(db(d[:,int(b*bar):int((b+1)*bar)]),1) for b in range(cfg["bars"])])
q=int(.1*SR); e100=np.array([db(d[:,i:i+q]) for i in range(0,n-q,q)]); print("quietest 100 ms %.1f dB at %.1f s; loudest %.1f"%(e100.min(),e100.argmin()*.1,e100.max()))
# clashes
sc=M.compose_pause() if p=="pause" else M.compose_farm(); per={"brush","shaker","kick","rim","hat"}
N=[t for t in sc.notes if t[0] not in per]; nm=lambda m:"C C# D D# E F F# G G# A A# B".split()[m%12]+str(m//12-1)
seen={}
for i,A in enumerate(N):
    for B in N[i+1:]:
        iv=abs(A[3]-B[3])
        if iv%12 in (1,11) :
            lo=max(A[1],B[1]); hi=min(A[1]+A[2],B[1]+B[2])
            if hi-lo>.05:
                strong=any(lo<=g<hi for g in np.arange(np.ceil(lo),hi+1))
                kind="SEMITONE" if iv==1 else "b9" if iv%12==1 else "maj7"
                seen.setdefault((kind,strong),[]).append(f"b{int(lo//4)+1}.{lo%4+1:.2f} {A[0]} {nm(A[3])}/{B[0]} {nm(B[3])} {hi-lo:.2f}")
for k,v in sorted(seen.items()): print(k[0],"on a beat" if k[1] else "off beat",len(v),v if k[0]!="maj7" else sorted(set(re.sub(r"^\S+ | [\d.]+$","",s) for s in v)))
# picture: spectrogram (log f) above piano roll
W=1800;H=420
fq=np.geomspace(40,16000,H); Zs=np.abs(stft(d.mean(0),SR,nperseg=4096,noverlap=4096-max(1,n//W))[2]); fb=np.clip((fq/SR*4096),0,2048)
Sg=20*np.log10(Zs[fb.astype(int)]+1e-7); Sg=Sg[:,np.linspace(0,Sg.shape[1]-1,W).astype(int)]
g=np.clip((Sg+95)/65,0,1)[::-1]; top=np.stack([g**.8*255,g**1.6*220,(g*(1-g)*2+.1)*200],-1)
col=dict(box=(255,210,60),glock=(255,255,255),pizz=(110,190,110),flute=(90,190,255),clar=(230,120,200),bass=(200,110,60),piano=(255,210,60),rhodes=(120,110,220),nylon=(110,210,120),rbass=(200,110,60))
lo,hi=33,96; ro=np.zeros((7*(hi-lo),W,3))+18; tot=cfg["bars"]*4
for m in range(lo,hi):
    if m%12==4: ro[(hi-1-m)*7:(hi-m)*7]=34
for b in range(tot): ro[:,int(b*W/tot)]=90 if b%16==0 else 60 if b%4==0 else 28
for ins,b,du,m,v,_ in N:
    y=(hi-1-m)*7; ro[y:y+6,int(b*W/tot):max(int((b+du)*W/tot)-1,int(b*W/tot)+2)]=np.array(col[ins])*(.45+.55*min(v,1))
img=np.concatenate([top,ro]).clip(0,255).astype("u1")
subprocess.run(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","rgb24","-s",f"{W}x{img.shape[0]}","-i","-","-frames:v","1",p+"_check.png"],input=img.tobytes(),check=True)
