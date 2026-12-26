"""part_opening.py - summer morning on the farm, the cat, the rings of wind, the blast, the road, the steam train on the viaduct (pictures 0-735).

opening.json holds what was read out of the film's own code (38d_takeoff, 27e_takeoff_cat, 38g_crossing, 36_train, 38l_canopy), places as the eye sees them [to the right, up, ahead] in metres:
 engine: [picture, chimney, driving wheels, tender, last coach]   paws: [picture, weight, right, ahead]   trees: [picture, distance, right, height]   posts: [picture, distance, right], each where it is nearest
"""
import json
from pathlib import Path
import numpy as np
from kit import *
FROM,TO=0,735
D=json.loads((Path(__file__).resolve().parent/'opening.json').read_text())
RINGS=[(103,.6),(119,.75),(134,.85),(148,.95),(163,1.05),(176,1.15)]; LEAP,LAND,BLAST=59,75,206        # TAKEOFF: BORN, TAKECAT: LEAP, LAND, BL
EN=np.array([r[0] for r in D['engine']],float); EP=np.array([r[1:] for r in D['engine']],float)          # pictures; places (picture, part, axis)
def seat(n,z,y=.5):                                            # where a point z metres along the train is, seen from the eye, at picture(s) n
    n=np.asarray(n,float); a,b=[np.stack([np.interp(n,EN,EP[:,k,i]) for i in range(3)],-1) for k in (1,3)]; return a+(b-a)*((z+9.4)/44.4)
def far(p): return np.sqrt((np.asarray(p)**2).sum(-1))
def side(p,w=.8): p=np.asarray(p); return w*p[...,0]/np.sqrt(p[...,0]**2+p[...,2]**2+1.)
def near(d,l,k=17.): return l-k*np.log10(np.maximum(d,9.)/12.)  # dB at a distance; l: twelve metres away
def dull(x,d): return band(x,0,float(np.clip(9000/(1+d/45.),500,12000)),1)                                 # far sounds lose their brightness
def burst(r,s,a,b,attack,decay,order=2): n=int(s*SR); return band(r.standard_normal(n),a,b,order)*env(n,attack,decay)
def swell(r,s,peak,f0,f1,width=1.4,power=2.):                  # a breath of air: comes and goes, its colour moves from f0 to f1
    n=int(s*SR); u=np.arange(n)/n; e=np.where(u<peak,u/peak,(1-u)/(1-peak)); e=np.sin(np.clip(e,0,1)*np.pi/2)**power; return sweep(r.standard_normal(n),f0*(f1/f0)**np.clip(u/peak,0,1),width)*e

def morning(T,r):
    n=T.n; hush=[(0,-39),(40,-37.5),(95,-39),(150,-38),(181,-39),(194,-47),(205,-50),(207,-70),(TO,-90)]
    T.bed(wind(n,11,110,480,.10,.75),hush)
    rustle=band(noise(n,12,.9),1700,5200)*(.25+wander(n,.5,13)**2*wander(n,5.,14,.55,1))[:,None]      # leaves of the great trees: they answer the gusts
    T.bed(rustle,[(0,-46),(100,-45),(176,-42),(192,-50),(205,-52),(207,-90),(TO,-90)],0)
    # birds in the trees of the farm: short phrases of gliding, breathing notes, never the same twice, silent as soon as the wind gathers
    def note(f0,f1,s,warble=0.,rate=30.):
        k=int(s*SR); u=np.arange(k)/k; f=f0*(f1/f0)**u*(1+warble*np.sin(2*np.pi*rate*np.arange(k)/SR+r.uniform(0,6)))*(1+.006*wander(k,60,int(r.integers(1e6)),-1,1))
        return (tone(f,int(r.integers(1e6)),((1,1.),(2,.10),(3,.03)))+.10*band(r.standard_normal(k),2500,6500))*np.sin(np.pi*u**.7)**1.6
    def phrase(kind,p):
        L=[]
        if kind=='thrush':
            for _ in range(int(r.integers(3,6))): f=2100*2**(r.integers(0,8)/12); L+=[note(f,f*r.uniform(.86,1.16),r.uniform(.09,.2),.012,r.uniform(9,16)),np.zeros(int(r.uniform(.03,.09)*SR))]
            L+=[note(3900,3300,.16,.09,46)*.45]
        elif kind=='tit':
            for _ in range(int(r.integers(2,4))): L+=[note(4300,4150,.10),np.zeros(int(.035*SR)),note(3300,3180,.13),np.zeros(int(.06*SR))]
        else:
            for i in range(int(r.integers(7,12))): f=3300*(1-.02*i)*p; L+=[note(f*1.22,f*.86,.045)*(.5+.05*i),np.zeros(int(.028*SR))]
        return np.concatenate(L)
    for at,kind,pan,lev in [(6,'thrush',-.7,-35),(27,'tit',.55,-39),(41,'finch',-.25,-40),(56,'thrush',.75,-40),(82,'tit',-.6,-38),(97,'thrush',-.75,-39),(116,'finch',.6,-44),(139,'tit',.7,-46)]:
        T.put(room(place(phrase(kind,1.),pan),1.1,1.,31,700,5000),at,lev)

def cat(T,r):
    for n,w,x,z in D['paws']:                                       # soft paws on earth and short grass
        if n>=LEAP: continue
        d=np.hypot(x,z); b=burst(r,.12,70,320,.004,.022)+.35*burst(r,.12,900,3000,.003,.016)
        T.put(b,n+r.uniform(-.3,.3),-33+4*(w-1)-9*np.log10(max(d,1.6)/1.6),side([x,0,z],.7))
    T.put(burst(r,.30,900,3600,.05,.07)+.8*burst(r,.30,80,300,.006,.04),LEAP-.5,-33,-.4)            # it pushes off, grass
    T.put(swell(r,.55,.6,500,900),LEAP+1,-41,-.3)
    T.put(burst(r,.5,1200,4800,.012,.09)+.9*burst(r,.5,90,260,.006,.05),LAND,-29,-.10)               # into the bristles, the broom gives way
    k=int(.55*SR); c=np.zeros(k)                                                                        # the stick bends: a few dry little clicks close together, through the wood
    for t in np.cumsum(r.uniform(.012,.034,18)): i=int(t*SR); c[i:i+300]+=r.uniform(.3,1)*np.exp(-np.arange(min(300,k-i))/45)
    T.put((band(c,330,460)+.6*band(c,820,1050))*env(k,.06,.22),LAND+2,-39,-.1)
    for n in (84,89,95,100): T.put(burst(r,.16,1500,4500,.015,.03),n,-41,-.08)                          # it walks up to her over the straw

def cloth(r,s,level=1.): n=int(s*SR); return band(r.standard_normal(n),350,2600)*wander(n,17,int(r.integers(1e6)),.1,1)*np.sin(np.pi*np.arange(n)/n)**1.5
def rings(T,r):
    for i,(n,k) in enumerate(RINGS):                                # each ring: air drawn in, one soft wave outwards over the grass on both sides, a little higher and nearer every time
        up=1+.11*i; T.put(swell(r,.80,.50,170*up,760*up,1.3,3.),n-9,-30.5+16*np.log10(k/.6),0)
        for s in (-1,1): T.put(swell(r,.62,.30,1100*up,2300*up,1.5,2.5),n+1,-40+7*(k-.6),s*np.linspace(.15,.95,int(.62*SR)))
        T.put(cloth(r,.36),n+4,-39+3*k,-.05)
    n=int(3.4*SR); u=np.arange(n)/n; T.put(sweep(r.standard_normal(n),90+230*u**2,1.1)*u**4*np.minimum(1,(1-u)/.09),BLAST-3.4*FPS,-35,0)   # under it all something gathers and holds its breath
    for n,s in ((20,.6),(66,.5),(77,.7),(186,.8)): T.put(cloth(r,s),n,-41,0)

def blast(T,r):
    n=int(2.6*SR); t=np.arange(n)/SR; f=30+62*np.exp(-t/.10); b=np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,.007,.42); b+=.30*np.sin(2*np.pi*np.cumsum(f*1.52)/SR+1)*env(n,.005,.16)
    T.put(b,BLAST,-16.5)                                              # the thump
    x=noise(n,41,.8); T.put(band(x,45,420)*env(n,.012,.34)[:,None],BLAST,-19)
    n=int(3.2*SR); u=np.arange(n)/SR; x=noise(n,42,.95); c=280+1500*np.exp(-((u-.22)/.30)**2)+500*np.exp(-u/1.1); T.put(sweep(x,c,1.8)*env(n,.13,.62,.10)[:,None],BLAST,-21)            # rush of air, wide
    for s in (-1,1): T.put(swell(r,1.6,.25,700,260,1.7),BLAST+2,-26,s*np.linspace(.2,1,int(1.6*SR)))
    n=int(2.4*SR); g=np.zeros((n,2))                                   # gravel and clods that rain down again: many small dull ticks, dense at first
    for _ in range(420):
        i=int((r.gamma(2.2,.27)+.05)*SR); m=int(r.uniform(.006,.022)*SR)
        if i+m<n: q=r.uniform(700,3200); e=np.exp(-np.arange(m)/(m*.22))*np.sin(2*np.pi*q*np.arange(m)/SR+r.uniform(0,6))*r.uniform(.15,1)**2*r.choice([-1,1]); g[i:i+m]+=place(e+.5*e*r.standard_normal(m),r.uniform(-.9,.9))
    T.put(band(g,350,4200),BLAST+3,-31)
    n=int(2.*SR); T.put(band(noise(n,43,1.),1500,5200)*(env(n,.10,.45)*wander(n,11,44,.3,1))[:,None],BLAST+2,-31)      # the trees are thrown back
    n=int(1.*SR); u=np.arange(n)/SR; T.put(band(r.standard_normal(n),180,1500)*np.maximum(0,np.sin(2*np.pi*9.5*u))**2*env(n,.03,.30),BLAST+5,-32,.7)                  # washing and hens' wings

def road(T,r):
    n=T.n; air=[(0,-90),(204,-90),(209,-33),(222,-31),(300,-33.5),(400,-34),(470,-36),(520,-38),(600,-38),(690,-35),(715,-31.5),(TO,-31)]
    T.bed(wind(n,51,120,560,.10,.60),air)                             # the air round her ears
    T.bed(band(noise(n,52,.5),300,2000)*(wander(n,13,53,0,1)**2*wander(n,1.1,54,.4,1))[:,None],[(0,-90),(206,-90),(212,-37),(440,-39),(520,-43),(TO,-41)])                 # cloth and ribbon flutter
    for i,(n,d,x) in enumerate(D['posts']):                          # fence posts: a quick soft flutter at both sides
        if n>436: continue
        s=.062; T.put(swell(r,s,.42,620,430,1.7,2.),n-.5*s*FPS,-31.5-14*np.log10(max(d,3)/3)+r.uniform(-2.5,1.5),np.clip(x/3.2,-1,1)*.85)
    for n,d,x,h in D['trees']:                                        # a crown that rushes by: longer, lower, the bigger and nearer the louder; it swings from the front to the side
        s=.42+.022*d; m=int(s*SR); T.put(swell(r,s,.5,520,300,1.9)+.35*swell(r,s,.5,2300,1500,1.5),n-.5*s*FPS,-23-17*np.log10(max(d,6.5)/6.5)+1.2*(h-5),np.sign(x)*np.linspace(.35,1.,m)*.95)
    m=int(1.7*SR); w=np.zeros(m)                                       # the pond at the right: small water at its rim
    for t in r.uniform(.1,1.5,60): i=int(t*SR); k=int(r.uniform(.02,.05)*SR); f=r.uniform(420,1100); q=min(k,m-i); w[i:i+q]+=(np.sin(2*np.pi*f*(1+.5*np.arange(k)/k)*np.arange(k)/SR)*np.sin(np.pi*np.arange(k)/k)**2)[:q]*r.uniform(.2,1)
    T.put((w+.5*rms(w)*band(r.standard_normal(m),500,2200)/.3)*np.sin(np.pi*np.arange(m)/m)**1.5,320,-37,.75)

AXLES=[-16.6,-12.35,-10.4,-8.45,-6.5,-3.9,1.75,3.65,9.05,10.95,16.55,18.25,32.4,34.5]                   # 36c_train_flight.js: AX, last coach: 38g_crossing.js
def vT(n): u=np.clip((n+7499-7885)/107,0,1); return 1.15+(16/30-1.15)*u*u*(3-2*u)                       # metres a picture (38g_crossing.js), 16 m/s from the viaduct on
def train(T,r):
    X=Track(FROM,TO,2.8); P=np.arange(200,TO+90,.02); run=np.cumsum(vT(P))*.02; run-=np.interp(502,P,run)      # way of the train in metres
    turn=(16*2208/30+run)/.86/(2*np.pi)                               # turns of the driving wheels as drawn (uCr)
    beat=np.arange(np.ceil(turn[0]*4),turn[-1]*4); when=np.interp(beat/4,turn,P)
    for b,n in zip(beat.astype(int),when):                             # four strokes of steam for every turn, one of them heavier
        if n<228 or n>TO+75: continue
        p=np.array([np.interp(n,EN,EP[:,0,i]) for i in range(3)]); d=far(p); a=(1,.52,.76,.50)[b%4]*r.uniform(.90,1.08); s=.17
        x=burst(r,s,130,820,.007,.021)+.42*burst(r,s,60,170,.006,.026)+.24*burst(r,s,1100,3400,.010,.018); up=np.clip((n-228)/40,0,1)
        X.put(dull(x,d),n,near(d,-19.5)+20*np.log10(a)-14*(1-up),side(p))
    n=np.linspace(FROM,TO+2.8*FPS,420); q=np.stack([seat(n,z) for z in (-14,-4,6,17,33)],1); d=far(q); g=(12/np.maximum(d,6))**1.6; e=10*np.log10(g.sum(1)/5); pan=(side(q)*g).sum(1)/g.sum(1)
    roll=[(a,-90 if a<215 else -36.5+max(b,-22)*.9) for a,b in zip(n,e)]; X.bed(band(noise(X.n,61,.25).mean(1),48,260)*wander(X.n,8,62,.55,1),roll,np.interp(X.t()*FPS,n,pan))                                  # heavy rolling
    JOINT=11.9                                                          # rails of 12 m: every wheel strikes every joint; on the viaduct the girders answer
    for z in AXLES:
        for k in np.arange(np.floor((run[0]-z)/JOINT),(run[-1]-z)/JOINT):
            m=float(np.interp(k*JOINT+z,run,P)); 
            if m<300 or m>TO+75: continue
            p=seat(m,z); d=far(p); deck=np.clip((m-478)/30,0,1); s=.16; t=np.arange(int(s*SR))/SR
            x=burst(r,s,240,1300,.002,.016)+.5*burst(r,s,80,210,.003,.035)+deck*(.55*burst(r,s,70,330,.004,.045)+.10*np.sin(2*np.pi*r.uniform(95,190)*t)*env(len(t),.004,.03))
            X.put(dull(x,d),m,near(d,-28)+r.uniform(-2.5,1.)+(-3 if z<-3 else 0),side(p))
    # steam at the cylinders: sighs where the film shows a cloud, each over within a second or two (37_steam.js: 2210-2224, 2234-2250, 2330-2357)
    for a,b,l in ((503,519,-31),(527,545,-31),(622,652,-27),(676,694,-30)):
        s=(b-a)/FPS+.5; m=int(s*SR); p=seat((a+b)/2,-15); x=band(r.standard_normal(m),900,4300)*wander(m,9,a,.5,1)*np.interp(np.arange(m)/m,[0,.22,.5,1],[0,1,.55,0])**1.4; X.put(x+.5*band(x,300,900),a-3,l,side(p))
    # the whistle, once, far away before the crossing: four pipes, breath in them, the note settles as the steam comes and sinks as it goes
    def pipe(s):
        m=int(s*SR); t=np.arange(m)/SR; e=np.minimum(1,t/.16)**1.3*np.minimum(1,(s-t)/.28)**1.2; b=1-.045*np.exp(-t/.09)-.05*np.clip((t-s+.30)/.30,0,1)**2+.0022*np.sin(2*np.pi*5.1*t+1)*np.minimum(1,t/.5); o=np.zeros(m)
        for i,(f,l) in enumerate(((311.,1.),(370.,.85),(466.,.75),(554.,.45))): o+=l*tone(f*b*(1+.0016*wander(m,7,70+i,-1,1)),80+i,((1,1.),(2,.20),(3,.09)))*wander(m,11,90+i,.80,1)+l*.55*band(r.standard_normal(m),f*.96,f*1.05,1)
        return (o+.30*band(r.standard_normal(m),500,2600))*e
    w=np.concatenate([pipe(1.15),np.zeros(int(.16*SR)),pipe(.45)]); n0=258; p=np.array([np.interp(n0+20,EN,EP[:,0,i]) for i in range(3)]); X.put(room(place(band(w,220,2300),side(p)),2.6,2.,71,220,2200),n0,-31)
    y=room(X.y,1.9,.35,63,150,2600)[:X.n]; v=X.curve([(0,0),(430,.25),(500,1),(TO,1)])[:,None]; y=X.y*(1-v)+y*v; T.y+=y[:T.n] if len(y)>=T.n else np.pad(y,((0,T.n-len(y)),(0,0)))              # the valley gives a little of it back

def make():
    T=Track(FROM,TO,2.8); r=np.random.default_rng(1905)
    morning(T,r); cat(T,r); rings(T,r); blast(T,r); road(T,r); train(T,r)
    T.y*=(np.clip(T.t(),0,1)*np.cos(np.pi/2*np.clip((T.t()-TO/FPS)/2.6,0,1)))[:,None]; return T                      # the train is still close at TO: it stays behind over the first treetops, not all at once
