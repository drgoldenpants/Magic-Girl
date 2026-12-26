#!/usr/bin/env python3
"""flight_song.py <take-off song.wav> <out.wav> <pictures> <picture where the eye goes through the ring> <picture where her feet touch the ground>
soundtrack of the one flight, 30 pictures a second

  python3 tools/pre_song.py <assets/song.mp3 as wav> pre.wav && python3 tools/flight_song.py pre.wav flight.wav 6337 5823 6105

The take-off song (pre_song.py) goes on twice more from a place where it is like itself, always by whole bars and on an attack, until its last drop falls on the way through the ring. The last
chord rings out over the night, the quiet beginning of the song comes back when her feet touch the ground, and the last chord ends it softly. Under it, all made here: bells of the spell,
the rush of the light tunnel, steps on the path, crickets and an owl. Needs numpy, scipy (song.py) and ffmpeg."""
import subprocess,sys
import numpy as np
from pathlib import Path
from scipy.signal import butter,sosfilt,fftconvolve
from song import SR,film_beats,plan_film,splice,encode,lufs,true_peak
src,out=sys.argv[1:3]; N,RING,TOUCH=map(int,sys.argv[3:6]); T=N/30; n=int(round(T*SR))
def load(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',str(p),'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
x=load(src); song=load(Path(__file__).resolve().parent.parent/'assets/song.mp3'); BAR=2.5787; DROP,CHORD=95.15,100.34       # seconds of the take-off song: its last drop, its last chord
m=x.mean(1); LEAD=412/30                                        # the take-off song: the film's song starts after 412 pictures
# ---- where the song may go back: from one first beat of a bar to another one, where both places are most alike; the last drop has to fall on the ring
B=[(s+LEAD,q) for s,q in film_beats(plan_film())]; B=[b for i,b in enumerate(B) if i==0 or b[0]-B[i-1][0]>.3]; FIRST=[(s,q) for s,q in B if q%4==0 and s>27]      # (second, beat of the song)
H,W=441,4096; w=np.hanning(W); f=np.fft.rfftfreq(W,1/SR); o=np.where((f>60)&(f<6000))[0]; pc=np.round(12*np.log2(f[o]/55)).astype(int)
Z=np.log1p(3*np.array([np.bincount(pc,np.abs(np.fft.rfft(m[i:i+W]*w))[o]) for i in range(0,len(m)-W,H)])); ON=np.maximum(0,np.diff(Z,axis=0,prepend=Z[:1])).sum(1); ON=(ON-ON.mean())/ON.std()
Z-=Z.mean(1,keepdims=True); Z/=np.linalg.norm(Z,axis=1,keepdims=True)+1e-6
def alike(a,b,u,v):                                            # the stretches u..v seconds round both places: sound and drums
    k=np.arange(int(u*100),int(v*100)); i,j=int(a*100)-4+k,int(b*100)-4+k
    return -1. if j.min()<0 or i.max()>=len(Z) else float((Z[i]*Z[j]).sum(1).mean())+.5*float(np.corrcoef(ON[i],ON[j])[0,1])
P=[(.4*alike(a,b,-2.6,0)+.6*alike(a,b,0,5.2 if a<96 else 3.)+(.08 if (p//4)%8==(q//4)%8 else .04 if (p//4)%4==(q//4)%4 else 0),a,b) for a,p in FIRST for b,q in FIRST if a-b>20 and a<99]
want=RING/30-DROP; pairs=[(1.5*min(u[0],v[0])+.5*max(u[0],v[0])-.35*abs(u[1]-u[2]+v[1]-v[2]-want),u,v) for u in P for v in P if abs(u[1]-u[2]+v[1]-v[2]-want)<1.3 and u[1]>70 and v[1]-u[2]>22 and v[2]<60]
if not pairs: sys.exit('no pair of places for %.1f s'%want)
_,u,v=max(pairs)
def exact(a,b):                                                # both attacks lie on each other to the sample
    j=int(round(a*SR)); l=int(round((a-b)*SR)); s=np.abs(np.diff(m[j-2000:j+22000])); L=max(range(l-530,l+531,5),key=lambda k:float((s*np.abs(np.diff(m[j-2000-k:j+22000-k]))).sum())); return j,j-L
J=[exact(*u[1:])+(u[0],),exact(*v[1:])+(v[0],)]
FADE=dict(lo=(-8,16),lm=(-6,12),hm=(-6,12),hi=(-3,6),side=(0,90))                                                                                        # right in front of the attack
y=np.zeros((n,2)); k=min(n,len(x)); y[:k]=x[:k]; shift=0; log=[]
for j,i,like in J:
    shift+=j-i; z=np.zeros((n,2)); a=shift; e=min(n,a+len(x)); z[a:e]=x[:e-a]; at=j+shift-(j-i); rho=splice(y,None,z,at,FADE); y[at+SR:]=z[at+SR:]; log.append('%.1f s back to %.1f s of the song (likeness %.2f)'%(at/SR,i/SR,like))
drop,chord=DROP+shift/SR,CHORD+shift/SR; t=np.arange(n)/SR; touch=TOUCH/30; ring=RING/30
# ---- the last chord rings out, the beginning of the song returns, the last chord ends it
y*=np.interp(t,[chord,chord+.4,touch-.1,touch+2.4],[1,1,.62,0])[:,None]
a=int((touch-.019)*SR); e=min(n,a+len(song)); intro=np.zeros((n,2)); intro[a:e]=song[:e-a]; end=touch+2*BAR+.985; y+=intro*np.interp(t,[touch-.02,touch,end-.05,end+.9],[0,.88,.88,0])[:,None]
c0=int((CHORD-.004)*SR); a=int(end*SR); e=min(n,a+int(4*SR)); lc=x[c0:c0+e-a].copy(); lc=sosfilt(butter(1,2600,fs=SR,output='sos'),lc,axis=0); u=np.arange(e-a)/SR; y[a:e]+=lc*(.46*np.minimum(1,u/.02)*np.exp(-u/1.5))[:,None]
# ---- sounds of the place and of the spell
r=np.random.default_rng(11); bp=lambda a,b,v,o=2: sosfilt(butter(o,[a,b],'bandpass',fs=SR,output='sos'),v,axis=0); fx=np.zeros((n,2))
def put(at,s,pan,g):                                           # s: mono sound, pan -1..1
    i=int(at*SR); k=min(len(s),n-i)
    if i>=0 and k>0: p=(pan+1)*np.pi/4; fx[i:i+k]+=g*s[:k,None]*np.array([np.cos(p),np.sin(p)])
def bell(f,d): u=np.arange(int(d*3*SR))/SR; return sum(g*np.sin(2*np.pi*f*q*u)*np.exp(-u/(d*w)) for q,g,w in ((1,1,1),(2.003,.45,.7),(2.76,.28,.4),(5.4,.12,.18)))*np.minimum(1,u/.004)
SCALE=[659.26,739.99,830.61,987.77,1108.73]                    # E major without its fourth and seventh: the key of the song
start=ring-5.4                                                 # she begins to draw the circle
for i in range(46):                                            # runes: single bells first, then a shower that climbs
    q=i/45; at=start+4.7*q**.72; f=SCALE[(i*3+int(r.integers(0,2)))%5]*2**(1+int(q*2.4)-(i%4==3)); put(at+r.normal(0,.012),bell(f,.55-.25*q),np.sin(i*.9)*.7,.010+.010*q)
k=int(3.6*SR); u=np.arange(k)/SR; v=r.standard_normal((k,2)); w=np.zeros((k,2)); peak=2.35                              # the rush: far wind that comes close, goes over and is gone
for f0,f1,g in ((180,520,1.),(500,1500,.7),(1500,5200,.42)): b=bp(f0,f1,v); w+=g*b/b.std()
env=np.where(u<peak,np.exp((u-peak)/.55),np.exp(-(u-peak)/.42)); i=int((ring-peak+.25)*SR); w=w*env[:,None]; e=min(n,i+k); fx[i:e]+=.030*w[:e-i]
u=np.arange(int(1.6*SR))/SR; put(ring-1.75,np.sin(2*np.pi*(44*u+18*(1-np.exp(-u*5))))*np.exp(-u/.42)*np.minimum(1,u/.01),0,.16)          # the ring opens
for i in range(30): q=i/29; put(ring+.35+3.6*q**1.3,bell(SCALE[int(r.integers(0,5))]*2**(2-int(q*1.99)),.5),r.uniform(-.8,.8),.011*(1-.7*q))       # sparks that sink
night=np.interp(t,[ring+.2,ring+2.2,T-1.3,T-.1],[0,1,1,0])
for q in range(7):                                             # crickets, each with its own voice, place and rhythm
    f=4050+q*170+r.uniform(-40,40); pan=[-.8,.75,-.35,.3,-.95,.95,.05][q]; per=[.52,.61,.47,.70,.56,.66,.83][q]; pul=[3,4,3,4,3,3,4][q]; g=[1,.8,.45,.5,.35,.4,.25][q]; ph=(t*1.0+q*.21)%per
    s=sum(np.exp(-((ph-.03-i*.036)/.0085)**2) for i in range(pul)); s*=(.72+.28*np.sin(2*np.pi*t*(.05+.013*q)+q)); p=(pan+1)*np.pi/4; fx+=(.0060*g*s*np.sin(2*np.pi*f*t)*night)[:,None]*np.array([np.cos(p),np.sin(p)])
b=bp(130,520,r.standard_normal((n,2))); fx+=.0062*(b/b.std())*(night*(.7+.3*np.sin(2*np.pi*t*.13)))[:,None]
def hoot(d,f): u=np.arange(int(d*SR))/SR; return np.sin(2*np.pi*np.cumsum(f*(1+.03*np.sin(np.pi*u/d)))/SR)*np.sin(np.pi*u/d)**1.3
for at,d in ((touch+3.55,.24),(touch+4.10,.16),(touch+4.36,.42)): put(at,hoot(d,392),-.45,.013)
def step(d,f): u=np.arange(int(d*SR))/SR; s=bp(f*.5,f*2.4,r.standard_normal(len(u)))+.0; return s/s.std()*np.exp(-u/(d*.22))*np.minimum(1,u/.004)
for at,g,f in ((touch-.36,.010,900),(touch,.030,620),(touch+.30,.026,560),(touch+1.0,.020,640),(touch+1.55,.022,600)): put(at,step(.20,f),0.08,g); put(at,np.sin(2*np.pi*82*np.arange(int(.12*SR))/SR)*np.exp(-np.arange(int(.12*SR))/SR/.03),0,g*1.2)
k=int(1.9*SR); h=r.standard_normal((k,2))*np.exp(-np.arange(k)/SR/.38)[:,None]; h=bp(350,6800,h); h/=np.sqrt((h**2).sum(0)); fx=.75*fx+.55*np.stack([fftconvolve(fx[:,c],h[:,c])[:n] for c in (0,1)],1)       # the open air answers
y+=fx; y*=np.interp(t,[0,.03,T-1.0,T-.02],[0,1,1,0])[:,None]
p=true_peak(y); y*=10**(min(0,-1.-p)/20)
print('goes back at '+' and at '.join(log)); print('last drop at %.2f s (ring %.2f s), last chord at %.2f s, feet at %.2f s, end %.2f s; %.1f LUFS, peak %.1f dB'%(drop,ring,chord,touch,T,lufs(y),p)); encode(y,out,'-c:a','pcm_s24le')
