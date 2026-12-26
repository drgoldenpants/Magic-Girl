#!/usr/bin/env python3
"""pre_song.py <film.wav> <out.wav> [pictures in front, 412] - soundtrack of the first film with the take-off in front of it.

A quiet summer morning first (wind in the grass, a few birds, made here), the song sets in with the first ring of wind and its drums fall on the blast. Four bars more of the song are heard
once (from bar line 8.541 s to bar line 18.863 s of the film's soundtrack), so that from there on every cut of the film has the place in the song it always had. Needs numpy, scipy (song.py) and ffmpeg."""
import subprocess,sys
import numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from song import SR,splice,ATTACK,encode,lufs,true_peak
src,out=sys.argv[1:3]; N0=int(sys.argv[3]) if len(sys.argv)>3 else 412
x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',src,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
P,Q=8.541,18.863; front=int(round(N0/30*SR)); lag=int(round((Q-P)*SR)); lead=front-lag                    # lead: samples of morning before the song
n=front+len(x); y=np.zeros((n,2)); y[lead:lead+len(x)]=x[:n-lead]; z=np.zeros((n,2)); z[front:]=x; z[:front]=0
j=lead+int(round((Q-.006)*SR)); class_=type('C',(),{})(); rho=splice(y,class_,z,j,dict(lo=(-10,20),lm=(-10,30),hm=(-8,24),hi=(-4,10),side=(-20,80))); y[j+SR:]=z[j+SR:]
# ---- the morning
r=np.random.default_rng(5); T=int(8.2*SR); t=np.arange(T)/SR; bp=lambda a,b,v,o=2: sosfilt(butter(o,[a,b],'bandpass',fs=SR,output='sos'),v,axis=0)
slow=lambda f,s: np.interp(t,np.arange(0,t[-1]+2/f,1/f),np.random.default_rng(s).random(int(t[-1]*f)+3))                    # a wandering value 0..1
smooth=lambda v,s: np.convolve(np.pad(v,(s,s),'edge'),np.hanning(2*s+1)/np.hanning(2*s+1).sum(),'valid')
w=np.zeros((T,2)); mid=r.standard_normal(T)
for c in (0,1):
    g=smooth(slow(1.1,20+c),SR//3); own=r.standard_normal(T); v=.6*mid+.8*own
    w[:,c]=.020*(.45+.9*g)*bp(140,620,v)/bp(140,620,v).std()+.0042*(.25+1.3*g**2)*bp(2200,7800,own)/bp(2200,7800,own).std()
def bird(at,pan,base,notes,level):                                                                                          # a phrase: short whistled notes that glide
    s=np.zeros(T); p=at
    for f0,f1,d,gap,trill in notes:
        a=int(p*SR); m=int(d*SR); u=np.arange(m)/m; f=base*(f0+(f1-f0)*u+trill*np.sin(2*np.pi*u*d*38)); ph=2*np.pi*np.cumsum(f)/SR; e=np.sin(np.pi*u**.7)**1.6
        if a+m<T: s[a:a+m]+=e*(np.sin(ph)+.10*np.sin(2*ph)); 
        p+=d+gap
    return level*np.stack([s*np.cos(pan),s*np.sin(pan)],1)
b=bird(.42,.35,3600,[(1.0,1.18,.09,.05,0),(1.22,1.02,.11,.06,0),(1.0,1.18,.09,.05,0),(1.25,.95,.16,.0,.02)],.020)
b+=bird(1.55,1.25,4700,[(1.0,.86,.05,.035,0)]*3+[(1.0,1.1,.13,.0,.05)],.011)
b+=bird(2.35,.75,3100,[(1.0,1.3,.12,.07,0),(1.32,1.05,.10,.05,0),(1.1,1.22,.20,.0,.03)],.014)
b+=bird(3.75,.25,3900,[(1.0,1.15,.08,.05,0),(1.2,1.0,.10,.05,0),(1.0,1.2,.09,.0,0)],.012)
k=int(.9*SR); h=r.standard_normal((k,2))*np.exp(-np.arange(k)/SR/.16)[:,None]; h=bp(900,6500,h); h/=np.sqrt((h**2).sum(0)); b=.55*b+.9*np.stack([fftconvolve(b[:,c],h[:,c])[:T] for c in (0,1)],1)   # they sit in trees some way off
env=np.interp(t,[0,.35,lead/SR,lead/SR+1.6,7.6,8.2],[0,1,1,.75,.0,0]); y[:T]+=(w+b)*env[:,None]
print('song sets in at %.3f s, splice at %.3f s, alike %s, %.2f s, %.1f LUFS, peak %.1f dB'%(lead/SR,j/SR,{k:round(v,2) for k,v in rho.items()},n/SR,lufs(y),true_peak(y)))
encode(y,out,'-c:a','pcm_s24le')
