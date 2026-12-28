#!/usr/bin/env python3
"""mix.py <song.wav or -> <out.wav> [second at which the song begins, 0] - the soundtrack of the one flight: the song, and under it the sounds of the places (part_*.py).

The song is laid in as it is: no cut, no other speed. While it plays the sounds stay well under it and give way once more where it is loud; when it has ended they come up softly and carry the
film alone to its last picture. With - instead of a song: the sounds alone. That is the film as the owner wants it now: no music, only the sounds of the places and of all that moves."""
import importlib.util,subprocess,sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
HERE=Path(__file__).resolve().parent; sys.path.insert(0,str(HERE))
from kit import SR,FPS,PICTURES,SKIPS,band,db
from song import lufs,true_peak,encode
LOW=-26.                                                       # dB rms: the sounds alone never stay below this for long
UNDER,ALONE=-24.,-17.                                          # loudness of the sounds (LUFS over their loud places): while the song (-14) plays, and alone
def load(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
def part(p): q=importlib.util.spec_from_file_location(p.stem,p); m=importlib.util.module_from_spec(q); q.loader.exec_module(m); T=m.make(); return p.stem,T.t0,T.y
def follow(x,up,down):                                         # loudness of a sound over time, quick to rise, slow to fall (100 values a second)
    h=SR//100; e=np.sqrt((x[:len(x)//h*h]**2).mean(1).reshape(-1,h).mean(1)+1e-12); o=np.empty_like(e); v=0.; a,b=1-np.exp(-1/(100*up)),1-np.exp(-1/(100*down))
    for i,q in enumerate(e): v+=(q-v)*(a if q>v else b); o[i]=v
    return np.interp(np.arange(len(x))/h,np.arange(len(o))+.5,o)
def leave_out(x,a,b,h=SR):                                       # the pictures the film leaves out (FILMSKIP, src/62f_hills_skip.js): the sounds before them go over into those behind them within two seconds
    w=np.linspace(0,np.pi/2,2*h)[:,None]; return np.concatenate([x[:a-h],x[a-h:a+h]*np.cos(w)+x[b-h:b+h]*np.sin(w),x[b+h:]])
def main():
    song,out=sys.argv[1:3]; at=float(sys.argv[3]) if len(sys.argv)>3 else 0.; n=int(round(PICTURES/FPS*SR)); fx=np.zeros((n,2)); t=np.arange(n)/SR
    with ProcessPoolExecutor(3) as P:
        for name,t0,y in P.map(part,sorted(HERE.glob('part_*.py'))):
            i=int(round(t0*SR)); a,b=max(0,-i),min(len(y),n-i); fx[i+a:i+b]+=y[a:b]; print('%-16s from %6.2f s, %5.1f s'%(name,t0,len(y)/SR))
    for q in sorted(SKIPS,reverse=True):
        a,b=(int(round(p/FPS*SR)) for p in q[:2]); fx=fx[:a] if b>=len(fx) else leave_out(fx,a,b,int(SR*(q[2] if len(q)>2 else 1)))
    n=len(fx); t=np.arange(n)/SR
    fx=band(fx,35,None); fx*=db(ALONE-lufs(fx)); up=np.ones(n); s=np.zeros((n,2))
    if song!='-':
        x=load(song); x*=db(-14-lufs(x)); i=int(round(at*SR)); k=min(len(x),n-i); s[i:i+k]=x[:k]; f=int(1.2*SR)
        if k<len(x): s[i+k-f:i+k]*=np.linspace(1,0,f)[:,None]**2                                            # only if the song is longer than the film
        body=np.abs(x[:k]).max(1); end=(i+np.nonzero(body>.02)[0][-1])/SR; print('song from %.2f to %.2f s, film %.2f s'%(at,end,n/SR))
        loud=follow(s,.02,.45); duck=db(-5*np.clip(loud/.16,0,1)); up=db(np.interp(t,[at-1.5,at+1.5,end-2.5,end+3.5],[0,UNDER-ALONE,UNDER-ALONE,0]))*duck
    if song!='-' and at+k/SR>n/SR-1:                                   # the song still plays when the title is written: it steps back a little there, the bells of the letters come forward
        z=np.interp(t,[n/SR-6.9,n/SR-6.],[0,1]); s*=db(-5*z)[:,None]; up=up*(1-z)+db(5.)*z
    if song=='-':                                                    # nowhere silent: what lies below LOW is lifted softly, by up to 14 dB
        h=SR//20; e=(fx[:n//h*h]**2).mean(1).reshape(-1,h).mean(1); w=np.hanning(13)[1:-1]; e=10*np.log10(np.convolve(np.pad(e,5,'edge'),w/w.sum(),'valid')+1e-12); g=np.clip(LOW-e,0,14); w=np.hanning(23)[1:-1]
        g=np.convolve(np.pad(g,10,'edge'),w/w.sum(),'valid'); up=up*db(np.interp(np.arange(n)/h,np.arange(len(g))+.5,g)); print('lifted: %.0f %% of the time, at most %.1f dB'%(100*(g>.5).mean(),g.max()))
    y=s+fx*up[:,None]; y*=np.interp(t,[0,.05,n/SR-1.2,n/SR],[0,1,1,0])[:,None]; p=true_peak(y)
    if p>-1: g=np.minimum(1,db(-1.3)/np.maximum(np.abs(y).max(1),1e-9)); h=int(.004*SR); g=np.lib.stride_tricks.sliding_window_view(np.pad(g,h,constant_values=1),2*h+1).min(1); w=np.hanning(2*h+3)[1:-1]; y*=np.convolve(np.pad(g,h,'edge'),w/w.sum(),'valid')[:,None]
    encode(y,out); print('loudness %.1f LUFS, peak %.1f dB'%(lufs(y),true_peak(y)))
if __name__=='__main__': main()
