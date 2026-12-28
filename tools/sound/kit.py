#!/usr/bin/env python3
"""kit.py - tools for the sound effects of the one flight. Everything is made here from noise and tones, no recordings.

A stretch is a file part_<name>.py in this folder with FROM, TO (pictures as drawJourney counts them) and make() -> Track. mix.py lays all of them under the song.
SKIPS are the pictures the film leaves out (FILMSKIP in src, the same numbers; a third number: seconds over which the sound goes over on each side, else 1); mix.py takes them out at the very end, so every stretch is made as if nothing were left out.
Times are given in pictures of the flight; film_second() knows the longer race (7000-7299 lie between 5400 and 5401).

Levels: a bed (wind, sea, engine far away) lies at -36 to -30 dB rms, a thing that passes at -26 to -20 dB for a moment, only the blast, thunder, the airliner close by and the hole may reach -16 dB.
"""
import sys
from pathlib import Path
import numpy as np
from scipy.signal import butter,sosfilt,sosfiltfilt,fftconvolve
sys.path.insert(0,str(Path(__file__).resolve().parent.parent))
SR=44100; FPS=30; LAST=6476; PICTURES=6777; SKIPS=((1212,1502),(2246,2335),(3060,3180),(3281,3381),(3665,3805),(3967,4017),(4480,4550,.35),(4640,4780,.3),(4925,4995,.5),(5860,5952,.35),(6146,6160,.2),(6340,6380,.35)); LAPX,LAPN=5400,300
def film(n):                                                   # picture of the flight -> picture of the film
    n=np.asarray(n,float); return np.where(n>=6999.5,n-7000+LAPX+1,np.where(n>LAPX,n+LAPN*np.clip(n-LAPX,0,1),n))
def film_second(n): return film(n)/FPS
ENDRUN=((92,5560,((5478,1),(5504,1.65),(5540,2.0),(5596,1.95),(5626,1.65),(5688,1.60),(5718,1))),(14,5846,((5828,1),(5840,1.5),(5860,1.6),(5880,1))),(40,6040,((5974,1),(5994,1.38),(6026,1.26),(6048,1.5),(6088,1.5),(6112,1.12),(6150,1.08),(6166,1))))
def when(x):                                                   # the ending runs faster in three places (src/69c_short_ending.js): the picture at which its clock shows x
    x=np.asarray(x,float); o=x.copy()
    for k,a,K in ENDRUN:
        X=np.arange(K[0][0],K[-1][0]+.0625,.125); m=(X[1:]+X[:-1])/2; p=np.array([q[0] for q in K],float); r=np.array([q[1] for q in K]); i=np.clip(np.searchsorted(p,m,'right')-1,0,len(p)-2); u=(m-p[i])/(p[i+1]-p[i]); r=r[i]+(r[i+1]-r[i])*u*u*(3-2*u)
        w=np.concatenate([[0],np.cumsum(1-1/r)*.125]); y=np.interp(x,X,X-w*k/w[-1]); o=np.where((x>X[0])&(x<X[-1]),np.where(y<a,y,y+k),o)
    return o
def db(x): return 10**(x/20)
AMBIENT=BIRDS=False                                            # the owner wants only the sounds of what happens: no lasting background (wind, sea, rain, town, leaves, crickets), no birds. True: they are there again
class Track:
    """stereo sound from picture a to picture b (with a tail that may ring on behind it)"""
    def __init__(s,a,b,tail=4.): s.t0=float(film_second(a)); s.n=int(round((float(film_second(b))-s.t0+tail)*SR)); s.y=np.zeros((s.n,2)); s.len=s.n/SR
    def t(s): return s.t0+np.arange(s.n)/SR                       # film seconds of the samples
    def curve(s,points): p=sorted((float(film_second(n)),v) for n,v in points); return np.interp(s.t(),[q[0] for q in p],[q[1] for q in p])          # value over time from (picture, value)
    def level(s,points): return db(s.curve(points))                # the same in dB -> factor
    def bed(s,x,points,pan=0.):                                   # a sound as long as the stretch; points: (picture, dB rms); pan: number or curve -1..1
        x=x/(rms(x)+1e-12); g=s.level(points); s.y+=(place(x,pan) if x.ndim==1 else x)*g[:,None]; return s
    def put(s,x,n,level,pan=0.,peak=False):                       # an event that begins at picture n; level: dB of its loudest 50 ms (or of its peak)
        x=np.asarray(x,float); e=np.abs(x).max() if peak else loudest(x); x=x*(db(level)/(e+1e-12)); x=place(x,pan) if x.ndim==1 else x; i=int(round((float(film_second(n))-s.t0)*SR)); a,b=max(0,-i),min(len(x),s.n-i)
        if b>a: s.y[i+a:i+b]+=x[a:b]
        return s
    def amb(s,*a,**k): return s.bed(*a,**k) if AMBIENT else s      # background that lasts
    def ambput(s,*a,**k): return s.put(*a,**k) if AMBIENT else s   # single small sounds that only belong to the background
    def bird(s,*a,**k): return s.put(*a,**k) if BIRDS else s
def rms(x): return float(np.sqrt((np.asarray(x)**2).mean()))
def loudest(x,w=.05): p=np.asarray(x)**2; p=p if p.ndim==1 else p.mean(1); k=min(len(p),int(w*SR)); c=np.cumsum(np.concatenate([[0],p])); return float(np.sqrt(max((c[k:]-c[:-k]).max()/k,0)))
def place(x,pan): p=(np.clip(pan,-1,1)+1)*np.pi/4; return np.stack([x*np.cos(p),x*np.sin(p)],1)*2**.5
def band(x,a,b,order=2):                                       # a 0: only low pass, b None: only high pass
    s=butter(order,a,'highpass',fs=SR,output='sos') if b is None else butter(order,b,'lowpass',fs=SR,output='sos') if not a else butter(order,[a,b],'bandpass',fs=SR,output='sos'); return sosfilt(s,x,axis=0)
def noise(n,seed,stereo=.7):                                   # white noise in stereo; stereo 0: the same left and right, 1: wide
    r=np.random.default_rng(seed); m=r.standard_normal(n)[:,None]; w=r.standard_normal((n,2)); return m*(1-stereo)**.5+w*stereo**.5
def wander(n,hz,seed,lo=0.,hi=1.):                             # a smooth value that wanders between lo and hi, about hz times a second
    r=np.random.default_rng(seed); k=int(n/SR*hz)+4; v=r.random(k); x=np.arange(n)/SR*hz; i=x.astype(int); f=x-i; f=f*f*(3-2*f); return lo+(hi-lo)*(v[i]*(1-f)+v[i+1]*f)
def sweep(x,centre,width=1.2,steps=24):                        # noise whose colour moves: centre: Hz over time (array); a bank of fixed bands, faded over
    c=np.log2(np.maximum(centre,20)); lo,hi=c.min()-.01,c.max()+.01; k=np.linspace(lo,hi,max(2,min(steps,int((hi-lo)*3)+2))); o=np.zeros_like(x)
    for q in k:
        f=2**q; w=np.clip(1-np.abs(c-q)/(k[1]-k[0]),0,1); a,b=f*2**(-width/2),min(f*2**(width/2),SR*.45)
        if w.max()>0: o+=band(x,a,b,1)*(w if x.ndim==1 else w[:,None])
    return o
def tone(freq,seed=None,parts=((1,1.),)):                      # freq: Hz over time (array); parts: (multiple, level)
    ph=2*np.pi*np.cumsum(freq)/SR; r=np.random.default_rng(seed or 0); return sum(g*np.sin(ph*m+r.uniform(0,6.28)) for m,g in parts)
def env(n,attack,decay,hold=0.): t=np.arange(n)/SR; return np.minimum(1,t/max(attack,1e-4))**1.5*np.exp(-np.maximum(0,t-attack-hold)/decay)
def passby(n,at,near,speed=60.,c=340.):                        # something flies past: at: second of the nearest point, near: metres, speed: m/s -> (loudness 0..1, pitch factor, pan -1..1)
    t=np.arange(n)/SR-at; d=np.sqrt(near**2+(speed*t)**2); v=speed**2*t/d; return near/d,c/(c+v),np.clip(speed*t/(np.abs(speed*t)+2*near),-1,1)
def room(x,seconds=1.6,share=.25,seed=9,lo=200,hi=6000):       # soft reverberation; share: its loudness against that of the sound itself, for all that lies between lo and hi
    x=x if x.ndim==2 else np.stack([x,x],1); n=int(seconds*1.3*SR); h=band(noise(n,seed,1.),lo,hi)*(10**(-3*np.arange(n)/SR/seconds))[:,None]; h/=np.sqrt((h**2).sum(0)*SR/2/(hi-lo)); y=np.concatenate([x,np.zeros((n,2))]); return y+share*np.stack([fftconvolve(y[:,c],h[:,c])[:len(y)] for c in (0,1)],1)
def wind(n,seed,dark=140,bright=620,air=.25,gust=.5):          # wind in stereo: soft body and a little air, comes in gusts, never hisses
    x=noise(n,seed,.75); g=1-gust+gust*2*wander(n,.45,seed+1)*wander(n,1.3,seed+2,.4,1); a=band(x,dark,bright); b=band(x,1800,6500); return (a/rms(a)+air*b/rms(b)*g[:,None])*g[:,None]
def lean(seed,seconds=1.1,lo=210,hi=900,cloth=.55):           # she leans over in full flight: the air is pressed aside and lets go again, dress and ribbon beat a few times in it, the straw rustles
    n=int(seconds*SR); u=np.arange(n)/n; r=np.random.default_rng(seed); e=np.where(u<.45,u/.45,(1-u)/.55); x=sweep(r.standard_normal(n),lo*(hi/lo)**(np.sin(np.pi/2*e)**2),1.6,8); x=x/rms(x)*np.sin(np.pi/2*e)**2.2
    ph=np.cumsum(8.5*(.6+.8*wander(n,3,seed+1)))/SR; c=band(r.standard_normal(n),170,1300,1); s=band(r.standard_normal(n),1500,4200,1); return x+(cloth*c/rms(c)*np.abs(np.sin(np.pi*ph))**4+.16*s/rms(s)*wander(n,19,seed+2)**2)*np.sin(np.pi*np.minimum(1,u*1.05))**.8
if __name__=='__main__':                                         # python3 kit.py part_x.py -> part_x.wav and part_x.png (loudness over time, spectrum): look at it, one cannot hear here
    import importlib.util,subprocess
    p=Path(sys.argv[1]).resolve(); q=importlib.util.spec_from_file_location(p.stem,p); m=importlib.util.module_from_spec(q); sys.path.insert(0,str(p.parent)); q.loader.exec_module(m); T=m.make(); out=Path(sys.argv[2] if len(sys.argv)>2 else '.')/(p.stem+'.wav')
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-',str(out)],input=T.y.astype('<f4').tobytes(),check=True)
    k=SR//2; e=[20*np.log10(rms(T.y[i:i+k])+1e-9) for i in range(0,T.n-k,k)]; print('%s: from %.2f s of the film, %.1f s, peak %.1f dB'%(p.stem,T.t0,T.len,20*np.log10(np.abs(T.y).max()+1e-9)))
    for i,v in enumerate(e): print('%7.1f s  %6.1f dB %s'%(T.t0+i/2,v,'#'*max(0,int((v+60)/1.2))))
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(out),'-lavfi','showspectrumpic=s=1600x700:legend=1:scale=log:fscale=log',str(out.with_suffix('.png'))],check=True)
