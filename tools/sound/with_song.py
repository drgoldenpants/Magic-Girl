#!/usr/bin/env python3
"""with_song.py <song> <effects.wav or film> <out.wav> [second at which the song begins, .3] - a song as the backing track of the finished film, with the sounds of the film coming through.

The song is laid in whole, at its own speed. The sounds keep under it, and wherever one of them matters it comes forward and the song steps back a little, softly and more in the middle than in the bass, so that the beat goes on.
What matters is found in two ways: every sound that stands out from what surrounds it, and the list KEYS (pictures of the flight, SKIPS taken out). The song of the film is music/Follow-Me-Drier-Bridge.mp3."""
import sys
from pathlib import Path
import numpy as np
from scipy.ndimage import percentile_filter,uniform_filter1d,maximum_filter1d,gaussian_filter1d
from scipy.signal import butter,sosfiltfilt
HERE=Path(__file__).resolve().parent; sys.path[:0]=[str(HERE),str(HERE.parent)]
from kit import SR,SKIPS,db
from mix import load
from song import lufs,true_peak
import subprocess
SONG,FX=-15.,-17.5                                              # LUFS of the two before they meet
CALM,FORE=-10.,5.                                               # dB: how the sounds lie to the song in the middle of the hearing, and where one matters
RIDE=.65                                                        # how much of the way there the hand on the fader goes: loud stays louder than soft
BASS,MID=-1.5,-5.                                              # dB: how far the song steps back there, below and above 200 Hz
# from picture, to picture, how much (0..1): what the eye waits for
KEYS=[(55,84,.6),(196,256,1),(256,300,.8),(596,642,.7),(1996,2010,.4),(2215,2240,.7),(2506,2575,.75),(2654,2720,.6),(2740,2862,.8),(3095,3182,.55),
      (5622,5700,.5),(5716,5835,.95),(5960,5985,1)]
FILM=[(106.2,112.6,.8),(136.8,158.2,.42),(179.3,183.6,.6)]                       # the same in seconds of the film: the airliner over her head; the engines of the race; the bells of the title
def film(n): return (n-sum(max(0,min(n,b)-a) for a,b,*_ in SKIPS))/30
def bp(x,a,b): return sosfiltfilt(butter(2,[a,b],'bandpass',fs=SR,output='sos'),x)
def keys(fx,n,H):                                               # 100 values a second: how much a sound matters now
    m=fx.mean(1); k=np.zeros(n//H+1)
    for a,b in ((130,500),(500,1800),(1800,7000)):
        y=bp(m,a,b); e=10*np.log10(np.add.reduceat(y**2,np.arange(0,n,H))[:len(k)]/H+1e-9); e=uniform_filter1d(np.pad(e,(0,len(k)-len(e)),'edge'),7); s=percentile_filter(e[::10],35,size=61); s=np.interp(np.arange(len(e))/10,np.arange(len(s)),s)
        k=np.maximum(k,np.clip((e-s-5)/6,0,1)*np.clip((e+50)/10,0,1))
    t=np.arange(len(k))*H/SR
    for a,b,q in [(film(a),film(b),q) for a,b,q in KEYS]+FILM: k=np.maximum(k,q*np.interp(t,[a-.15,a,b,b+.6],[0,1,1,0]))
    k=maximum_filter1d(k,13); o=np.empty_like(k); v=0.                # quick to come (and a little ahead), slow to go
    for i,q in enumerate(np.r_[k[8:],np.repeat(k[-1],8)]): v+=(q-v)*(.16 if q>v else .016); o[i]=v
    return o
def level(x,n,H):                                               # dB of the middle, over .5 s, 100 values a second
    y=bp(x.mean(1),250,7000)**2; e=np.add.reduceat(y,np.arange(0,n,H))/H; return 10*np.log10(gaussian_filter1d(e,22)+1e-7)
def limit(y,top=-1.3):
    from scipy.ndimage import minimum_filter1d
    h=int(.005*SR); g=minimum_filter1d(np.minimum(1,db(top)/np.maximum(np.abs(y).max(1),1e-9)),2*h+1); w=np.hanning(2*h+3)[1:-1]; from scipy.signal import fftconvolve
    return y*np.minimum(1,fftconvolve(np.pad(g,h,'edge'),w/w.sum(),'valid'))[:,None]
def main():
    song,fxp,out=sys.argv[1:4]; at=float(sys.argv[4]) if len(sys.argv)>4 else .3; fx=load(fxp); s_=load(song); n=len(fx); t=np.arange(n)/SR; H=SR//100
    s=np.zeros((n,2)); i=int(at*SR); k=min(len(s_),n-i); s[i:i+k]=s_[:k]; s*=db(SONG-lufs(s_)); fx=fx*db(FX-lufs(fx)); K=np.interp(np.arange(n)/H,np.arange(n//H+1),keys(fx,n,H))
    low=sosfiltfilt(butter(2,200,fs=SR,output='sos'),s,axis=0); lf=level(fx,n,H); ls=gaussian_filter1d(level(s,n,H),150); u=np.arange(n)/H; I=lambda v: np.interp(u,np.arange(len(v)),v)
    s=low*db(BASS*K)[:,None]+(s-low)*db(MID*K)[:,None]; k_=K[::H][:len(lf)]; aim=ls+MID*k_+CALM+(FORE-CALM)*k_; slow=gaussian_filter1d(lf,60)
    g=fx*db(I(gaussian_filter1d(np.clip((CALM+(FORE-CALM)*k_)*(1-RIDE)+RIDE*(aim-slow),-20,9),12)))[:,None]; y=s+g; y*=np.interp(t,[0,.03,n/SR-.9,n/SR],[0,1,1,0])[:,None]; y*=db(-14-lufs(y)); y=limit(y)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-ar','48000','-c:a','pcm_s24le',out],input=y.astype(np.float32).tobytes(),check=True)
    print('song %.2f to %.2f s of %.2f, forward %.0f %% of the time, loudness %.1f, peak %.1f'%(at,at+k/SR,n/SR,100*(K>.5).mean(),lufs(y),true_peak(y)))
    f=lambda x,a,b: 10*np.log10((bp(x[int(a*SR):int(b*SR)].mean(1),250,7000)**2).mean()+1e-9)
    for name,a,b in [('blast',6.9,8.4),('dive',54.8,56.4),('horn',film(2508),film(2508)+2),('wave',film(2744),film(2744)+3),('plane',107.5,111.5),('race',140,146),('hole',165,168),('landing',film(5964),film(5964)+.6),('title',179.5,183.5),('calm',85,88)]: print('%-8s %6.1f s  sounds %.1f  song %.1f'%(name,a,f(g,a,b),f(s,a,b)))
if __name__=='__main__': main()
