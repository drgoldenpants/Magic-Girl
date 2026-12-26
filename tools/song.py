#!/usr/bin/env python3
"""song.py - cuts the user's MP3 to the film (soundtrack of the page and of the MP4)

  python3 tools/song.py <song.mp3> [--wav film.wav] [--mp3 assets/song.mp3] [--js src/49_song_data.js] [--plan film|single]

Needs numpy, scipy and ffmpeg (libmp3lame). Neither the original MP3 nor a WAV belongs into the repository.
A plan is a list of clips. Every clip is one unbroken stretch of the song, pinned to the film by (song second, film second) pairs. Between two pins it runs
at constant speed (within 1 % of the original, the speed glides from one value to the next). Clips follow each other in splices, which sit on an attack or
in a pause and are cross-faded separately in four bands (up to 180 Hz, 700 Hz, 4 kHz and above), if needed with another fade for the sides of the stereo picture. Song beats are counted from the first downbeat of the last chorus (beat 0).
"""
import argparse,subprocess,sys
from pathlib import Path
import numpy as np
from scipy.signal import fftconvolve,firwin,lfilter,resample_poly
SR,SRC=44100,48000                                             # output and source rate
FPS=30; N1=1371                                                # frames of clip 1; clip 2 starts at frame N1
F={k:v/FPS for k,v in dict(ocean=102,meadow=208,cliff=409,race=784,orbit=1079,storm=N1,train=N1+208,dusk1=N1+407,hills=N1+513,forest=N1+821,dusk2=N1+1071,finale=N1+1227,end=N1+1373).items()}
# measured beats: (beat, song second of its attack), every 4 bars
GRID=np.array([(-294,1.264),(-288,5.129),(-272,15.4459),(-256,25.7635),(-240,36.0759),(-224,46.3827),(-208,56.7153),(-192,67.0311),(-176,77.3447),(-160,87.6581),(-144,97.9653),(-128,108.2685),(-112,118.5847),(-96,128.902),(-80,139.2174),(-64,149.5318),(-48,159.845),(-32,170.1579),(-16,180.4714),(0,190.7853),(16,201.0996),(32,211.4194),(48,221.7444),(64,232.0739),(80,242.4039),(87,246.9278)])
def lerp(x,xs,ys):                                             # piecewise linear, continued straight at both ends
    xs,ys=np.asarray(xs,float),np.asarray(ys,float); x=np.asarray(x,float); i=np.clip(np.searchsorted(xs,x)-1,0,len(xs)-2); return ys[i]+(x-xs[i])*(ys[i+1]-ys[i])/(xs[i+1]-xs[i])
at=lambda beat: float(lerp(beat,GRID[:,0],GRID[:,1]))
beat_of=lambda sec: lerp(sec,GRID[:,1],GRID[:,0])

# ---- plans -------------------------------------------------------------------------------------------------------------------------------------------
ATTACK=dict(lo=(-8,16),lm=(-6,12),hm=(-6,12),hi=(-3,6))        # cross-fade right in front of an attack: (centre, length) in ms relative to the splice, or (centre, length) of the way out and (centre, length) of the way in; side=(..) for everything above 180 Hz that is not in the middle
class Clip:
    def __init__(s,name,start,pins,fade=ATTACK,gain=0.,ring=None,shift=0.): s.name,s.start,s.pins,s.fade,s.gain,s.ring,s.shift=name,start,pins,fade,gain,ring,shift   # shift: beats by which the pulse has moved against the song
def plan_film():
    """The whole song in 92 s: its beginning, the last chorus from its drop on, hook, lead part, breakdown, last drop, final chord."""
    beats=[(0,F['race']+.004),(30.25,F['storm']-.008),(41,F['train']-.012),(51.5,F['dusk1']+.062),(57,F['hills']+.055),(73,F['forest']+.022),(77,F['forest']+.022+4*.6390)]
    mid=lambda n: float(lerp(n,*zip(*beats)))                  # film second of beat n after the race cut
    P=lambda a,b,off: [(at(k+off),mid(k)) for k in sorted({a,b}|{n for n,_ in beats if a<n<b})]
    d2,fin=F['dusk2']+.020,F['finale']+.002; skip=d2+(fin-d2)*.75; cut=.3273   # the last chord loses 18 periods of its 55 Hz bass = two sixteenths
    return [
     Clip('strum',0,[(.139,.0190),(1.1055,.9855)],shift=.5),
     Clip('intro',.9855,[(.139,.9855),(at(-292),F['ocean']+.002),(at(-276),F['cliff']+.050),(22.5365,23.393)],ring=(1.1,-4)),
     Clip('drop 1',23.554,[(188.208,23.554)]+P(0,3.5,0),fade=dict(lo=(-16,24),lm=(-30,60),hm=(-30,60),hi=(-30,60),side=(0,200)),ring=(.8,-12)),
     Clip('chorus, hook, staccato',mid(3.5),P(3.5,35.5,-96),fade=dict(ATTACK,side=(60,120))),
     Clip('roll',mid(35.5),P(35.5,37.5,-88),fade=dict(ATTACK,side=(110,220))),
     Clip('roll, lead part',mid(37.5),P(37.5,77,-89)),
     Clip('break, last drop',mid(73)+.146,[(at(52),d2-(at(64)-at(52))/1.006),(at(64),d2),(at(70),skip)],fade=dict(lo=(360,240),lm=(-5,60),hm=(-5,60),hi=(-5,60),side=(110,220))),
     Clip('last fill, final chord',skip,[(at(78),skip),(242.400,fin),(247.4,fin+5.0)],fade=dict(ATTACK,side=(110,220))),
     Clip('ring-out',fin+1.85,[(242.400+cut,fin),(247.4+cut,fin+5.0)],fade=dict.fromkeys(ATTACK,(0,90)),shift=.5),
    ]
def plan_single():
    """The song from 164.65 s on with one cut of 22 beats: last chorus on the race cut, last drop on the second dusk cut (the end is late)."""
    a=at(0)-F['race']; j=F['race']+at(41)-at(0); return [Clip('a',0,[(a,0.),(at(41),j)]),Clip('b',j,[(at(19),j),(at(80),j+at(80)-at(19))])]
def plan_bridge():
    """One uncut stretch at the original speed: from the bridge (bar line, beat -56) through the last chorus into the final chord."""
    a=at(-56); return [Clip('bridge to the end',0,[(a,0.),(a+100.,100.)])]
def plan_verse():
    """The whole song with one verse, at the original speed: after the first chorus the drum fill of its break bar leads straight into the singer's way into the second pre-chorus (beat -177.25 to
    beat -129.25: the held chord stops where the voice sets in). Left out: the short instrumental part and the second verse, 48 beats. One splice; its seconds are measured on the M4A of the song, which runs about 9 ms late against the MP3; length 218.2 s (python3 tools/song.py <song> --plan verse --dry --wav out.wav)."""
    j=76.512; d=30.9264; return [Clip('to the first chorus',0,[(0.,0.),(j,j)]),Clip('second pre-chorus to the end',j,[(j+d,j),(248.6,248.6-d)],fade=dict(lo=(10,20),lm=(0,40),hm=(0,40),hi=(0,40)),ring=(.7,-10))]
def plan_flight():
    """plan_verse, shortened where the song says the same music twice: 16 beats before the break (from beat -40 straight on to -24) and the last chorus sung once instead of twice (from its beat 17 on to 65). Three joins on the beat,
    each moved by the milliseconds that let the basses of both sides meet; original speed throughout. The final chord comes at 170.2 s, length 176.9 s."""
    v=plan_verse(); f=v[1]; e=30.9264; a,da=165.009,10.3132; b,db_=201.754,30.9749; ed=dict(ATTACK,side=(-8,16))
    return [v[0],Clip(f.name,f.start,[f.pins[0],(a,a-e)],fade=f.fade,ring=f.ring),Clip('sixteen beats on',a-e,[(a+da,a-e),(b,b-e-da)],fade=ed),Clip('last chorus, last time, to the end',b-e-da,[(b+db_,b-e-da),(248.6,248.6-e-da-db_)],fade=ed)]
PLANS=dict(flight=plan_flight,film=plan_film,single=plan_single,bridge=plan_bridge,verse=plan_verse); HOLD=23             # frames the last chord rings on after the last picture (the film should hold it so long)
# moments worth a reaction of the picture: song second -> kind
HITS=[(1.1055,'fill'),(at(-292),'drop'),(at(-276),'part'),(at(-264),'fill'),(22.5365,'stop'),(at(0),'drop'),(at(-80),'part'),(at(-64),'part'),(at(-52),'fill'),(at(-48),'part'),(at(-32),'part'),(at(-20),'fill'),(at(-16),'break'),(at(64),'drop'),(at(78),'fill'),(242.400,'final'),(247.57,'end')]
QUIET=[(0,1.1055),(22.70,23.18),(180.75,189.34),(222.,230.88),(242.75,249)]   # song seconds without drums

# ---- sound ------------------------------------------------------------------------------------------------------------------------------------------
def decode(path):
    r=subprocess.run(['ffmpeg','-v','error','-i',str(path),'-map','0:a:0','-f','f32le','-ac','2','-ar',str(SRC),'-'],capture_output=True); assert r.returncode==0,r.stderr.decode()[-400:]
    x=np.frombuffer(r.stdout,np.float32).reshape(-1,2); assert abs(len(x)/SRC-249.16)<.2,'another song? %.2f s'%(len(x)/SRC); return x
def attack(x,sec,sr=SRC,R=.012):                              # second of the steepest rise near sec
    n=int(.003*sr); a=int((sec-R)*sr); e=np.cumsum(np.concatenate([np.zeros((1,)),(np.diff(x[a-n-1:int((sec+R)*sr)+n].astype(float),axis=0)**2).sum(1)])); i=np.arange(n,len(e)-n); d=np.log((e[i+n]-e[i]+1e-9)/(e[i]-e[i-n]+1e-9)); return (a+int(np.argmax(d)))/sr
TAPS,PH=64,2048
def sinc_table(cut): p=np.arange(PH+1)[:,None]/PH; d=p-(np.arange(TAPS)-TAPS//2+1); w=np.i0(9*np.sqrt(np.clip(1-(d/(TAPS/2))**2,0,1)))/np.i0(9); h=2*cut*np.sinc(2*cut*d)*w; return h/h.sum(1,keepdims=True)
TABLE=sinc_table(.5*SR/SRC*.985)
def read(x,pos):                                              # band-limited reading at arbitrary (fractional) source positions
    y=np.zeros((len(pos),2)); off=np.arange(TAPS)-TAPS//2+1; X=np.pad(x,((TAPS,TAPS),(0,0)))
    for a in range(0,len(pos),1<<15):
        q=np.clip(pos[a:a+(1<<15)],-TAPS//2,len(x)+TAPS//2-2); i=np.floor(q).astype(int); f=(q-i)*PH; j=f.astype(int); f=(f-j)[:,None]; h=TABLE[j]*(1-f)+TABLE[np.minimum(j+1,PH)]*f; y[a:a+(1<<15)]=np.einsum('ij,ijk->ik',h,X[(i+TAPS)[:,None]+off])
    return y
def song_pos(c,t,glide=1.5):                                  # film second -> song second; the corners between two speeds are rounded
    s,f=zip(*c.pins); g=np.arange(t[0]-glide,t[-1]+glide+.002,.001); y=lerp(g,f,s); n=int(glide*1000); w=np.hanning(n+3)[1:-1]; y=np.convolve(np.pad(y,(n//2,n-n//2),'reflect',reflect_type='odd'),w/w.sum(),'same')[n//2:n//2+len(g)]; return np.interp(t,g,y)
N_FIR=2047; LP=[firwin(N_FIR,f,fs=SR,window=('kaiser',8)) for f in (180,700,4000)]
def bands(x): a,b,c=[fftconvolve(x,h[:,None],'same') for h in LP]; return dict(lo=a,lm=b-a,hm=c-b,hi=x-c)          # they add up to x
def ring(o,j,rt,level,seed=5):                                # diffuse decay of what sounded in front of sample j, so that a stopped chord does not break off
    n=int(1.6*rt*SR); r=np.random.default_rng(seed); h=r.standard_normal((n,2))*10**(-3*np.arange(n)/SR/rt)[:,None]; h=lfilter(*bp(220,9000),h,axis=0); m=int(1.0*SR); src=np.concatenate([o[max(0,j-m):j],np.zeros((n,2))]); k=int(.02*SR)
    w=np.stack([fftconvolve(src[:,c],h[:,c])[:len(src)] for c in (0,1)],1); w=w[min(m,j)-k:]; w*=10**(level/20)*np.sqrt((o[j-int(.1*SR):j]**2).mean())/np.sqrt((w[k:k+int(.05*SR)]**2).mean()); w[:k]*=np.sin(np.linspace(0,np.pi/2,k))[:,None]; return w,j-k
def bp(a,b): from scipy.signal import butter; return butter(2,[a,b],'bandpass',fs=SR)
def splice(y,c,z,j,ramp):                                     # y: film track so far, z: the next clip on the same time line, j: splice sample
    w=int(.35*SR)+N_FIR; a=max(0,j-w); b=min(len(y),j+w); MS=np.array([[.5,.5],[.5,-.5]]); O,I=bands(y[a:b]@MS),bands(z[a:b]@MS); out=np.zeros((b-a,2)); t=(np.arange(a,b)-j)/SR*1000; rho={}
    for k in O:
        for ch in (0,1):                                      # middle, side
            r=ramp['side'] if ch and k!='lo' and 'side' in ramp else ramp[k]; th=[np.clip((t-m)/l+.5,0,1)*np.pi/2 for m,l in (r[:2],r[-2:])]; go,gi=np.cos(th[0]),np.sin(th[1]); q=(go>.01)&(gi>.01)&(go+gi>1.01); o,i=O[k][q,ch],I[k][q,ch]
            r=float((o*i).sum()/np.sqrt((o**2).sum()*(i**2).sum()+1e-20)); r=min(max(r,-.4),1.); g=1/np.sqrt(1+2*r*go*gi); out[:,ch]+=O[k][:,ch]*go*g+I[k][:,ch]*gi*g   # equal power, corrected by how alike both sides are
            if ch==0: rho[k]=r
    out=out@np.array([[1.,1.],[1.,-1.]])
    m=N_FIR//2; a0=0 if a==0 else m; b0=len(out) if b==len(y) else len(out)-m; y[a+a0:a+b0]=out[a0:b0]; y[b-(0 if b==len(y) else m):]=z[b-(0 if b==len(y) else m):]; return rho
def render(x,plan,dur):
    n=int(round(dur*SR)); t=np.arange(n)/SR; y=np.zeros((n,2)); log=[]
    for i,c in enumerate(plan):
        a=max(0,int((c.start-.8)*SR)); e=min(n,int((plan[i+1].start+.8)*SR) if i+1<len(plan) else n); z=np.zeros((n,2)); z[a:e]=read(x,song_pos(c,t[a:e])*SRC)*10**(c.gain/20)
        if i==0: y=z; continue
        j=int(round(c.start*SR)); w,q=ring(y,j,*c.ring) if c.ring else (None,0); rho=splice(y,c,z,j,c.fade); log.append((c,rho))
        if w is not None: k=min(len(w),n-q); y[q:q+k]+=w[:k]
    return y,log
def kweight(x,fs=SR):                                         # ITU-R BS.1770
    f,G,Q=1681.974450955533,3.999843853973347,.7071752369554196; K=np.tan(np.pi*f/fs); V=10**(G/20); B=V**.4996667741545416; a=1+K/Q+K*K; y=lfilter([(V+B*K/Q+K*K)/a,2*(K*K-V)/a,(V-B*K/Q+K*K)/a],[1,2*(K*K-1)/a,(1-K/Q+K*K)/a],x,axis=0)
    f,Q=38.13547087602444,.5003270373238773; K=np.tan(np.pi*f/fs); a=1+K/Q+K*K; return lfilter([1,-2,1],[1,2*(K*K-1)/a,(1-K/Q+K*K)/a],y,axis=0)
def lufs(x):                                                  # integrated, gated
    p=np.concatenate([[0],np.cumsum((kweight(x)**2).sum(1))]); n=int(.4*SR); i=np.arange(0,len(x)-n,n//4); e=(p[i+n]-p[i])/n; L=lambda v: -.691+10*np.log10(v+1e-12); k=L(e)>-70; k&=L(e)>L(e[k].mean())-10; return L(e[k].mean())
def true_peak(x): return 20*np.log10(max(np.abs(resample_poly(x[a:a+SR*10+400],4,1,axis=0)).max() for a in range(0,len(x),SR*10))+1e-12)

# ---- output -----------------------------------------------------------------------------------------------------------------------------------------
def encode(y,path,*args): Path(path).parent.mkdir(parents=True,exist_ok=True); subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','2','-i','-','-map_metadata','-1','-fflags','+bitexact','-flags:a','+bitexact',*args,str(path)],input=y.astype('<f4').tobytes(),check=True)
def spans(plan):                                               # clip by clip: film seconds (1 ms steps) and the song seconds heard there
    for i,c in enumerate(plan): f=np.arange(c.start,plan[i+1].start if i+1<len(plan) else F['end']+HOLD/FPS,.001); yield f,song_pos(c,f)
def film_beats(plan):                                          # beats of the song that are heard: [(film second, song beat)]
    r=[]
    for c,(f,s) in zip(plan,spans(plan)): k=beat_of(s)-c.shift; r+=[(float(max(0,np.interp(v,k,f))),int(v)) for v in np.arange(np.ceil(k[0]-.02),np.floor(k[-1]-.02)+1)]
    return r
def film_time(plan,sec): return [float(np.interp(sec,s,f)) for f,s in spans(plan) if s[0]-.012<=sec<s[-1]-.012]
def data_js(plan,n):
    b=film_beats(plan); end=F['end']; T=lambda v: ('%.3f'%v).rstrip('0').rstrip('.') or '0'; hits=sorted((t,k) for s,k in HITS for t in film_time(plan,s)); q=[]
    for f,s in spans(plan):
        for u,v in QUIET:
            i=np.where((s>=u)&(s<v))[0]
            if len(i): q+=[[f[i[0]],f[i[-1]]]]
    m=[]                                                       # join neighbouring stretches
    for u,v in sorted(q):
        if m and u-m[-1][1]<.35: m[-1][1]=max(v,m[-1][1])
        else: m.append([u,v])
    return ('// ---------- the soundtrack in numbers (written by tools/song.py together with assets/song.mp3; times are film seconds) ----------\n'
     '// samples, rate: exact length of the decoded song; a decoder that keeps the silence of the encoder returns `delay` samples more at the start. offset: film second of the first sample.\n'
     '// beats, bars: attacks of the beats and of the first beats of the bars that are heard; hits: turning points (start, fill, drop, part, stop, break, final, end); quiet: stretches without drums.\n'
     '// hold: pictures the last frame should stay so that the last chord can ring out.\n'
     'const SONG={dur:%s,samples:%d,rate:%d,delay:1105,offset:0,hold:%d,bpm:%.2f,\n beats:[%s],\n bars:[%s],\n hits:[%s],\n quiet:[%s]};\n')%(T(n/SR),n,SR,HOLD,60*64/(at(-32)-at(-96)),','.join(T(t) for t,_ in b if t<end),','.join(T(t) for t,k in b if k%4==0 and t<end),','.join("{t:%s,kind:'%s'}"%(T(t),k) for t,k in [(film_time(plan,.139)+[0])[0:1]+['start']]+[list(h) for h in hits]),','.join('[%s,%s]'%(T(u),T(v)) for u,v in m))
def table(plan):                                               # every cut of the film against the nearest beat, eighth or sixteenth that is heard
    b=film_beats(plan); print('cut          film s   nearest place in the music      music - cut')
    for n,c in F.items():
        if n=='end': continue
        best=None
        for (t0,k0),(t1,k1) in zip(b,b[1:]):
            for q in (0,.25,.5,.75):
                if k1-k0!=1 and q: continue
                t=t0+(t1-t0)*q
                if abs(t-c)<.12 and (best is None or abs(t-c)<abs(best[0])): best=(t-c,k0+q)
        if best: k=best[1]; w='4-bar line' if k%16==(12 if k<-180 else 0) else 'bar line' if k%4==0 else 'beat' if k%1==0 else 'eighth' if k%.5==0 else 'sixteenth'; print('%-8s %9.4f   bar %4d, beat %.2f  %-12s %+5.0f ms'%(n,c,k//4,k%4+1,w,best[0]*1000))
def main():
    ap=argparse.ArgumentParser(); root=Path(__file__).resolve().parent.parent; ap.add_argument('song'); ap.add_argument('--plan',default='film',choices=PLANS); ap.add_argument('--wav'); ap.add_argument('--mp3',default=str(root/'assets/song.mp3')); ap.add_argument('--js',default=str(root/'src/49_song_data.js')); ap.add_argument('--rate',default='160k'); ap.add_argument('--dry',action='store_true',help='write the WAV only')
    A=ap.parse_args(); x=decode(A.song); 
    for s in (at(0),at(64),242.4): d=attack(x,s)-s; assert abs(d)<(.02 if A.plan in('verse','flight') else .008),'the decoder shifts the song by %.1f ms'%(d*1000)
    plan=PLANS[A.plan](); y,log=render(x,plan,dict(verse=218.2,flight=176.9).get(A.plan,F['end']+HOLD/FPS))
    n=int(.22*SR); y[-n:]*=(.5+.5*np.cos(np.linspace(0,np.pi,n)))[:,None]
    for c,rho in log: print('splice %7.3f s -> song %8.3f  %-22s speed %+.2f %%  correlation of both sides %s'%(c.start,*(lambda q:(q[0],c.name,(q[1]-q[0]-1)*100))(song_pos(c,np.array([c.start,c.start+1.]))),' '.join('%s %.2f'%q for q in rho.items())))
    if A.plan not in('verse','flight'): table(plan)
    print('track: %d samples = %.4f s, %.2f LUFS, true peak %.2f dBTP'%(len(y),len(y)/SR,lufs(y),true_peak(y)))
    if A.wav: encode(y,A.wav,'-c:a','pcm_s24le')
    if A.dry: return
    encode(y,A.mp3,'-c:a','libmp3lame','-b:a',A.rate,'-joint_stereo','1','-id3v2_version','0','-write_id3v1','0','-write_xing','1')
    r=subprocess.run(['ffmpeg','-v','error','-i',A.mp3,'-f','f32le','-'],capture_output=True,check=True); z=np.frombuffer(r.stdout,np.float32).reshape(-1,2).astype(float); w=int(20*SR); a=int(30*SR); lag=int(np.argmax(fftconvolve(z[a-2000:a+w+2000].mean(1),y[a:a+w].mean(1)[::-1],'valid')))-2000; m=min(len(y),len(z)); e=z[:m]-y[:m]
    print('%s: %d bytes, decoded %d samples (%+d), shifted by %d samples, true peak %.2f dBTP, coding noise %.1f dB below the music'%(A.mp3,Path(A.mp3).stat().st_size,len(z),len(z)-len(y),lag,true_peak(z),10*np.log10((y[:m]**2).mean()/(e**2).mean())))
    Path(A.js).write_text(data_js(plan,len(y))); print(A.js,'written')
if __name__=='__main__': main()
