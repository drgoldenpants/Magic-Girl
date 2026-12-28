"""part_opening.py - summer morning on the farm, the cat, the rings of wind, the blast, the road, the steam train on the viaduct (pictures 0-735).

There is no song over it: the places carry the film alone. Three depths all the time - near (grass, cloth, straw, buckles), middle (trees, hens, washing, mill), far (wind over the land, birds, train, valley) - and a sound for
whatever is seen to move. Nothing is repeated: every bird, flap and creak is made once, for its own moment. No pitch is taken from a scale. Where things stand and when they move: 38f_farm.js, 38g_crossing.js.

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

# ---------- things that sound ----------
def grains(n,seed,density,rate,lo,hi,stereo=True):             # rustling: thousands of single small touches, no even hiss; density 0..1 over time, rate: touches a second at 1
    r=np.random.default_rng(seed); o=[]
    for _ in range(2 if stereo else 1):
        i=r.integers(0,n,int(rate*n/SR)); i=i[r.random(len(i))<density[i]]; x=np.zeros(n); np.add.at(x,i,r.standard_normal(len(i))*r.random(len(i))**2); o.append(band(x,lo,hi,1))
    return np.stack(o,1) if stereo else o[0]
def creak(r,s,f0,f1,res=(340,790,1480),rough=.16):             # wood on wood: it sticks and slips, quicker as it is pressed; res: what the timber answers with
    n=int(s*SR); x=np.zeros(n); t=.01
    while t<s-.01: x[int(t*SR)]=r.uniform(.4,1); t+=(1+r.uniform(-rough,rough))/(f0+(f1-f0)*np.sin(np.pi*t/s))
    y=sum(band(x,f*.88,f*1.13,1)/(1+.5*k) for k,f in enumerate(res)); return y*np.sin(np.pi*np.arange(n)/n)**.7
def metal(r,s,modes,decay):                                      # something small of iron or tin is struck: tones that do not belong together, over at once
    t=np.arange(int(s*SR))/SR; return sum(r.uniform(.5,1)*np.sin(2*np.pi*f*t+r.uniform(0,6))*np.exp(-t/(decay*(modes[0]/f)**.6)) for f in modes)*np.minimum(1,t/.0008)
def buckle(r,k=3):                                               # the buckles of the backpack: little loose iron on leather
    x=np.zeros(int(.34*SR)); t=0.
    for _ in range(k): m=metal(r,.09,[r.uniform(1700,2300),r.uniform(2900,3500),r.uniform(4300,5200)],.012)+.8*burst(r,.09,300,1200,.002,.010); i=int(t*SR); q=min(len(m),len(x)-i); x[i:i+q]+=m[:q]*r.uniform(.35,1); t+=r.uniform(.025,.085)
    return x
def leather(r,s=.35): return creak(r,s,38,85,(420,930,1700),.3)
def flap(r,big=1.):                                              # a wet sheet in the wind: a dull clap and a short shiver of the hem
    n=int(.34*SR); x=burst(r,.34,85,380,.014,.045)+.55*burst(r,.34,500,2600,.010,.030); i=int(r.uniform(.07,.12)*SR); y=.5*burst(r,.34,300,2200,.012,.05)*wander(n,34,int(r.integers(1e6)),.1,1); x[i:]+=y[:n-i]; return x*big
def cluck(r,k):                                                  # hens: short, dry, from the throat; now and then a longer one
    L=[]
    for j in range(k):
        long=j==k-1 and k>3; s=.20 if long else r.uniform(.035,.06); m=int(s*SR); u=np.arange(m)/m; f=r.uniform(390,470)*(1+(.45 if long else .18)*np.sin(np.pi*u**.6)-.2*u)
        L+=[(tone(f,int(r.integers(1e6)),tuple((q,1/q**.8) for q in range(1,8)))+.5*r.standard_normal(m))*np.sin(np.pi*u**.6)**1.2*r.uniform(.6,1),np.zeros(int(r.uniform(.05,.19)*SR))]
    return band(np.concatenate(L),380,2700)
def voice(r,points,parts,breath,lo,hi):                          # an animal calls: points: (second, Hz)
    s=points[-1][0]; n=int(s*SR); t=np.arange(n)/SR; f=np.interp(t,[p[0] for p in points],[p[1] for p in points])*(1+.012*wander(n,18,int(r.integers(1e6)),-1,1))
    return band(tone(f,int(r.integers(1e6)),parts)+breath*r.standard_normal(n),lo,hi)*np.sin(np.pi*np.clip(t/s,0,1)**.8)**.6
def cow(r): f=r.uniform(118,140); return voice(r,[(0,f*.9),(.35,f*1.15),(1.1,f*1.2),(1.6,f*.86)],tuple((q,1/q**.5) for q in range(1,12)),.35,170,950)
def cock(r): return np.concatenate([voice(r,p,tuple((q,1/q**.6) for q in range(1,7)),.4,520,3600) for p in ([(0,560),(.17,690)],[(0,700),(.13,760)],[(0,770),(.15,690)],[(0,790),(.25,905),(.75,760),(1.,500)])])
def crow(r):
    L=[]
    for _ in range(int(r.integers(2,4))): s=r.uniform(.24,.34); n=int(s*SR); f=r.uniform(470,540); L+=[voice(r,[(0,f*.9),(s*.3,f*1.1),(s,f*.8)],tuple((q,1/q**.4) for q in range(1,8)),1.1,600,2600)*(.55+.45*np.sin(2*np.pi*71*np.arange(n)/SR)),np.zeros(int(r.uniform(.18,.3)*SR))]
    return np.concatenate(L)
def bee(r,s,at,near_=.7,v=3.4):                                  # it hums past: a rough low buzz, never one clean tone
    n=int(s*SR); l,p,pan=passby(n,at,near_,v); f=r.uniform(165,200)*p*(1+.035*wander(n,9,int(r.integers(1e6)),-1,1)+.02*wander(n,55,int(r.integers(1e6)),-1,1)); x=tone(f,int(r.integers(1e6)),tuple((q,1/q**.7) for q in range(1,13)))
    return place(band(x,150,2300)*l**1.3*wander(n,24,int(r.integers(1e6)),.6,1),pan*.9)
def cricket(r,s,lo=3600,hi=7600):                                # grasshoppers: dry rasping, legs on wings, short and uneven
    n=int(s*SR); ph=np.cumsum(r.uniform(15,21)*(1+.12*wander(n,3,int(r.integers(1e6)),-1,1)))/SR; return band(r.standard_normal(n),lo,hi,1)*(np.sin(np.pi*ph)**2)**2*np.sin(np.pi*np.arange(n)/n)**.6
def note(r,f0,f1,s,warble=0.,rate=30.):                          # one gliding, breathing note of a bird
    k=int(s*SR); u=np.arange(k)/k; f=f0*(f1/f0)**u*(1+warble*np.sin(2*np.pi*rate*np.arange(k)/SR+r.uniform(0,6)))*(1+.006*wander(k,60,int(r.integers(1e6)),-1,1))
    return (tone(f,int(r.integers(1e6)),((1,1.),(2,.10),(3,.03)))+.10*band(r.standard_normal(k),2500,6500))*np.sin(np.pi*u**.7)**1.6
def gap(r,a,b): return np.zeros(int(r.uniform(a,b)*SR))
def bird(r,kind):                                                # phrases; pitches lie anywhere, never on the steps of a scale
    L=[]
    if kind=='thrush':
        for _ in range(int(r.integers(3,6))): f=r.uniform(1950,3250); L+=[note(r,f,f*r.uniform(.80,1.22),r.uniform(.08,.2),.014,r.uniform(9,16)),gap(r,.03,.10)]
        L+=[note(r,r.uniform(3600,4200),3300,.16,.09,46)*.45]
    elif kind=='tit':
        a,b=r.uniform(4100,4700),r.uniform(3050,3500)
        for _ in range(int(r.integers(2,4))): L+=[note(r,a,a*.96,.10),gap(r,.03,.05),note(r,b,b*.96,.13),gap(r,.05,.08)]
    elif kind=='finch':
        p=r.uniform(.88,1.1)
        for i in range(int(r.integers(7,12))): f=3300*(1-.02*i)*p; L+=[note(r,f*1.22,f*.86,.045)*(.5+.05*i),gap(r,.02,.035)]
        L+=[note(r,2700*p,3900*p,.12)]
    elif kind=='sparrow':
        for _ in range(int(r.integers(2,7))): f=r.uniform(2700,3900); L+=[note(r,f*.85,f*1.15,.03),note(r,f*1.15,f*.78,.05)*.9,gap(r,.07,.24)]
    elif kind=='wren':
        f=r.uniform(4300,5200)
        for i in range(int(r.integers(14,24))): L+=[note(r,f*1.1,f*.88,.028)*(.4+.6*np.sin(np.pi*(i+1)/25)),gap(r,.012,.02)]
    elif kind=='swallow':
        for _ in range(int(r.integers(8,15))): f=r.uniform(2600,5200); L+=[note(r,f,f*r.uniform(.7,1.35),r.uniform(.025,.07),.03,60),gap(r,.008,.04)]
    elif kind=='dove':
        for s,g in ((.20,.6),(.44,1.),(.27,.7)): f=r.uniform(425,470); L+=[band(note(r,f,f*.94,s,.02,24)+.05*r.standard_normal(int(s*SR)),300,900)*g,gap(r,.07,.13)]
    elif kind=='swift':
        s=r.uniform(.45,.8); L+=[note(r,r.uniform(4300,4900),r.uniform(3700,4200),s,.05,r.uniform(38,52))]
    return np.concatenate(L)
def valley(x,lo=160,hi=1500,back=((.62,-10,-.7),(1.27,-15,.6),(2.15,-20,-.3))):   # the sound comes back from the slopes: later, duller, from elsewhere
    m=x.mean(1) if x.ndim==2 else x; o=np.zeros((len(m)+int(2.6*SR),2)); q=band(m,lo,hi,1); o[:len(m)]+=x if x.ndim==2 else place(x,0)
    for d,l,p in back: i=int(d*SR); o[i:i+len(q)]+=place(q,p)*db(l)
    return o

# ---------- 0-206: the farm ----------
def morning(T,r):
    n=T.n; END=[(207,-46),(214,-90),(TO,-90)]
    # far: wind over the hills and the wood; it breathes, and holds its breath before the blast
    T.amb(wind(n,11,70,330,.02,.5),[(0,-36),(45,-34.5),(98,-36),(150,-34),(181,-36),(196,-39.5),(204,-41)]+END)
    T.amb(band(noise(n,14,1.),260,1100,1)*wander(n,.35,15,.35,1)[:,None],[(0,-39),(60,-38),(120,-38.5),(176,-37),(196,-43),(205,-45)]+END)
    # middle: the great trees left and right, each with gusts of its own; near: grass and dry stalks
    g=np.stack([.18+.82*wander(n,.55,s)**2*wander(n,2.3,s+1,.45,1) for s in (16,18)],1)
    leaves=np.stack([grains(n,20+i,g[:,i],16000,550,3000,False) for i in (0,1)],1); T.amb(leaves,[(0,-38.5),(70,-37.5),(100,-37),(178,-34.5),(194,-42),(205,-45)]+END)
    T.amb(grains(n,24,.12+.88*wander(n,1.1,25)**3,2600,1200,4600),[(0,-43),(100,-43),(176,-42),(194,-46),(205,-48)]+END)
    # birds: near in the trees of the farm, sparrows at the cottage, swallows overhead; far away the whole wood sings. As the wind gathers they fall silent, one after the other
    for at,kind,pan,lev in [(3,'thrush',-.7,-32),(14,'sparrow',-.35,-37),(25,'tit',.55,-34),(38,'swallow',.2,-38),(46,'finch',-.25,-35),(57,'thrush',.75,-35),(72,'sparrow',-.45,-38),(84,'tit',-.6,-34),(93,'wren',.65,-37),(104,'thrush',-.75,-34),(121,'finch',.6,-38),(133,'sparrow',-.3,-40),(145,'tit',.7,-41)]:
        T.bird(room(place(bird(r,kind),pan),1.1,1.,31+at,700,5000),at,lev)
    at=1.
    while at<176: k=r.choice(['thrush','finch','tit','wren','sparrow','thrush','finch']); T.bird(room(place(dull(bird(r,k),150),r.uniform(-.95,.95)),1.9,2.2,300+int(at*7),500,3600),at,r.uniform(-46,-41)-3*np.clip((at-120)/60,0,1)); at+=r.uniform(5,17)
    for at,p in ((9,.8),(67,-.85),(128,.7)): T.bird(room(place(bird(r,'dove'),p),1.8,1.6,int(at)+77,250,1500),at,-39)
    T.bird(room(place(dull(cock(r),90),-.55),2.1,1.8,88,400,2600),30,-37)                               # a cock, some farms away
    for at,k,p,l in [(5,3,.42,-37),(20,5,-.5,-39),(44,2,.5,-38),(62,6,.38,-37),(80,3,-.55,-40),(99,4,.45,-38),(118,2,-.4,-39),(139,5,.5,-37),(168,2,.4,-38),(185,3,-.5,-36)]: T.bird(room(place(cluck(r,k),p),.5,.5,int(at)+61,400,2600),at,l+4)      # the hens at both sides
    for at,s,a in ((22,2.6,1.2),(92,2.2,1.),(148,2.,.9)): b=bee(r,s,a); T.ambput(b if at!=92 else b[:,::-1],at,-37)
    at=8.
    while at<170: s=r.uniform(.6,1.7); T.ambput(place(cricket(r,s),r.uniform(-.95,.95)),at,r.uniform(-42.5,-39)); at+=r.uniform(9,24)
    # the mill stands still and groans in the breeze; at 145 the magic reaches it and it begins to turn: the shaft, and a breath for each sail
    for at,s,f,l in ((17,.8,24,-42),(76,.6,28,-43),(119,.7,24,-42),(146,1.1,20,-38),(164,.9,30,-36.5),(180,.75,42,-35),(193,.5,55,-36)): (T.put if at>=146 else T.ambput)(room(place(dull(creak(r,s,f,f*2.1,(210,470,980)),41),.16),1.2,.9,int(at)+40,180,1800),at,l+3.5)
    a=.55-np.pi/2+.45*np.linspace(0,2.03,400)**2; P=np.linspace(145,206,400)
    for k in range(-1,2):
        q=np.interp(k*np.pi/2,a,P)
        if 146<q<205: T.put(place(swell(r,.6,.5,260,420,1.4),.16),q-9,-38)
    # washing on the line, to the right: small slaps in the breeze, a clap from every sheet as each ring comes by (rings())
    for at in (4,13,33,51,54,69,88,111,127,155,190): T.put(place(flap(r),.34+r.uniform(-.1,.12)),at+r.uniform(-1,1),r.uniform(-34.5,-31.5))
    # the old gate and the shutters of the cottage stir with the rings
    for at,l in ((106,-41),(137,-39),(166,-37)): T.put(place(creak(r,.55,30,62,(300,640,1300)),-.62),at,l+4)
    for at,l in ((122,-42),(151,-40),(153.5,-42),(179,-38),(182,-40)): T.put(room(place(burst(r,.18,220,1300,.002,.018),-.45),.6,.5,int(at),200,2000),at,l+9.5)
    # she hovers: straw and stick give a little, the buckles touch, cloth moves
    for at,s in ((10,.5),(37,.6),(112,.5),(142,.55),(171,.6),(190,.7)): T.put(creak(r,s,26,58,(260,610,1250)),at,-37,-.05)
    for at,k in ((12,2),(41,3),(110,2),(140,3),(169,4),(188,3)): T.put(buckle(r,k),at,-34.5,.05); T.put(leather(r),at+2,-37,.04)
    for at,s in ((20,.6),(48,.5),(66,.5),(77,.7),(128,.6),(186,.8)): T.put(cloth(r,s),at,-37.5,0)

def cat(T,r):
    for n,w,x,z in D['paws']:                                       # soft paws on earth and short grass
        if n>=LEAP: continue
        d=np.hypot(x,z); m=.14; b=burst(r,m,70,320,.004,.022)+.35*burst(r,m,900,3000,.003,.016); g=grains(int(m*SR),int(r.integers(1e6)),env(int(m*SR),.01,.03),2500,1200,4500,False); b=b+.3*g/(rms(g)+1e-9)*rms(b)
        T.put(b,n+r.uniform(-.3,.3),-25+4*(w-1)-9*np.log10(max(d,1.6)/1.6),side([x,0,z],.7))
    T.put(burst(r,.30,700,3000,.05,.07)+.9*burst(r,.30,80,300,.006,.04),LEAP-.5,-28,-.4)            # it pushes off, grass
    T.put(swell(r,.55,.6,420,850),LEAP+1,-35,np.linspace(-.4,-.1,int(.55*SR)))
    T.put(burst(r,.5,900,3900,.012,.09)+1.1*burst(r,.5,80,260,.006,.06),LAND,-23.5,-.10)              # into the bristles, the broom gives way
    T.put(creak(r,.62,34,96,(300,680,1350)),LAND+1.5,-32,-.08)                                        # the stick bends
    T.put(buckle(r,4),LAND+2,-31,.08); T.put(leather(r,.4),LAND+4,-35,.05); T.put(cloth(r,.6),LAND+2,-32,.05); T.put(buckle(r,2),LAND+13,-37,.06)
    for n in (84,89,95,100):                                         # it walks up to her over the straw
        g=grains(int(.2*SR),int(r.integers(1e6)),env(int(.2*SR),.02,.05),5000,900,4200,False); T.put(g/rms(g)*.5+burst(r,.2,110,420,.008,.03)/3,n,-35,-.08)
    for at,l in ((108,-39),(133,-39.5),(157,-38)): T.put(cloth(r,.22)+.4*burst(r,.22,900,3400,.03,.05),at,l+4.5,-.1)       # its tail and paws on cloth and straw

def cloth(r,s,level=1.): n=int(s*SR); return band(r.standard_normal(n),260,2100)*wander(n,17,int(r.integers(1e6)),.1,1)*np.sin(np.pi*np.arange(n)/n)**1.5
def rings(T,r):
    for i,(n,k) in enumerate(RINGS):                                # each ring: air drawn in, one soft wave outwards over the grass on both sides, a little higher and nearer every time
        up=1+.09*i; T.put(swell(r,.95,.50,110*up,470*up,1.5,2.6),n-11,-28.5+13*np.log10(k/.6),0)
        for s in (-1,1):
            m=int(.9*SR); g=grains(m,int(r.integers(1e6)),np.sin(np.pi*np.linspace(0,1,m)**.6)**2,12000,500,2300,False); T.put(g,n+1,-37+6*(k-.6),s*np.linspace(.1,.95,m))      # grass and leaves lie down
        T.put(cloth(r,.42),n+4,-33+3*k,-.05); T.put(buckle(r,1+i%3),n+5,-33.5+2*k,.06)
        for j in range(2+i//2): T.put(place(flap(r),.30+.05*j),n+7+2.6*j+r.uniform(-.8,.8),-32+4*(k-.6)-1.2*j)     # the sheets on the line
    n=int(3.4*SR); u=np.arange(n)/n; T.put(sweep(r.standard_normal(n),70+190*u**2,1.2)*u**3*np.minimum(1,(1-u)/.09),BLAST-3.4*FPS,-31.5,0)   # under it all something gathers and holds its breath
    T.put(creak(r,.8,18,40,(230,520,1100)),186,-35,0); T.put(leather(r,.5),195,-37,.05)                # she draws back and down: the stick is bent

def blast(T,r):
    n=int(2.6*SR); t=np.arange(n)/SR; f=30+62*np.exp(-t/.10); b=np.sin(2*np.pi*np.cumsum(f)/SR)*env(n,.007,.42); b+=.30*np.sin(2*np.pi*np.cumsum(f*1.52)/SR+1)*env(n,.005,.16)
    T.put(valley(b,40,260,((.75,-13,-.7),(1.5,-18,.6),(2.3,-23,-.2))),BLAST,-16)                     # the thump, and the hills give it back
    x=noise(n,41,.8); T.put(band(x,45,520)*env(n,.010,.34)[:,None],BLAST,-17.5)
    n=int(3.2*SR); u=np.arange(n)/SR; x=noise(n,42,.95); c=240+1250*np.exp(-((u-.20)/.28)**2)+420*np.exp(-u/1.1); T.put(sweep(x,c,1.9)*env(n,.10,.62,.10)[:,None],BLAST,-19.5)            # rush of air, wide
    for s in (-1,1): T.put(swell(r,1.6,.25,700,240,1.7),BLAST+2,-23,s*np.linspace(.2,1,int(1.6*SR)))
    n=int(2.4*SR); g=np.zeros((n,2))                                   # gravel and clods that rain down again: many small dull ticks, dense at first
    for _ in range(520):
        i=int((r.gamma(2.2,.27)+.05)*SR); m=int(r.uniform(.006,.022)*SR)
        if i+m<n: q=r.uniform(500,2600); e=np.exp(-np.arange(m)/(m*.22))*np.sin(2*np.pi*q*np.arange(m)/SR+r.uniform(0,6))*r.uniform(.15,1)**2*r.choice([-1,1]); g[i:i+m]+=place(e+.5*e*r.standard_normal(m),r.uniform(-.9,.9))
    T.put(band(g,250,3600),BLAST+3,-27)
    n=int(2.2*SR); w=env(n,.10,.50)*wander(n,11,44,.3,1); T.put(np.stack([grains(n,45+i,w,30000,700,4200,False) for i in (0,1)],1),BLAST+2,-25)      # the trees are thrown back
    # what the ring of the blast does to the farm: gate, shutters, line of washing, milk can, bales, hens
    T.put(place(creak(r,.35,70,150,(330,720,1400)),-.6),BLAST+3,-24); T.put(place(burst(r,.4,70,620,.002,.05)+.4*burst(r,.4,700,2200,.002,.02),-.65),BLAST+9,-21)
    for i in range(9): q=BLAST+4+5.7*i+r.uniform(-1,1); T.put(room(place(dull(burst(r,.25,130,1100,.002,.022),14*i),-.4),.8,.5,int(q),180,2200),q,-18.5-1.6*i)
    T.put(place(burst(r,.5,60,300,.004,.07)+.3*burst(r,.5,300,1300,.004,.05),.4),BLAST+6,-25)
    for i in range(5): T.put(place(flap(r,1.),.45+.08*i),BLAST+3+1.7*i,-20.5-.8*i)
    for q,l in ((BLAST+13,-20),(BLAST+17.5,-23.5),(BLAST+20,-26)): T.put(place(metal(r,.5,[r.uniform(410,470),r.uniform(760,880),r.uniform(1290,1430),r.uniform(2150,2400)],.055)+.8*burst(r,.5,200,1500,.001,.02),.7),q,l)     # the milk can
    for i,q in enumerate((7,11,14.5,19)): T.put(place(burst(r,.4,55,240,.006,.06)+.25*grains(int(.4*SR),500+i,env(int(.4*SR),.01,.06),9000,700,3000,False),(-.8,.8,-.7,.75)[i]),BLAST+q,-27-i)
    for i,p in enumerate((.6,.75,-.7,.55,-.8)):                      # hens fly up: wings and a shriek each
        m=int(.9*SR); u=np.arange(m)/SR; T.bird(place(band(r.standard_normal(m),180,1500)*np.maximum(0,np.sin(2*np.pi*r.uniform(8.6,10.6)*u))**2*env(m,.03,.28),p),BLAST+4+i,-22-i*.6)
        if i%2==0: T.bird(room(place(voice(r,[(0,520),(.10,860),(.34,560)],tuple((q,1/q**.6) for q in range(1,7)),.7,500,3000),p),.7,.5,int(i)+71),BLAST+6+2.5*i,-23-i)
    m=int(1.7*SR); u=np.arange(m)/SR; T.put(place(band(r.standard_normal(m),120,700)*(.25+.75*np.sin(np.pi*3.7*u*(1+.14*u))**4)*env(m,.15,.55),np.linspace(.15,.5,m)),BLAST+7,-24)     # the mill races
    T.put(buckle(r,6),BLAST+5,-24,.05); T.put(cloth(r,.9),BLAST+2,-25,0)

# ---------- 206-440: the road; what stands beside it flies by ----------
def road(T,r):
    n=T.n; O=[(0,-90),(204,-90)]; t=T.t()*FPS
    T.amb(wind(n,51,90,480,.05,.62),O+[(209,-31),(222,-29),(262,-30.5),(330,-28.5),(400,-29),(450,-30.5),(500,-32),(560,-32),(640,-31.5),(690,-29.5),(715,-27.5),(TO,-27)])     # the air round her ears
    T.amb(band(noise(n,55,.4),38,130)*(.2+.8*wander(n,6.5,56)**2*wander(n,.9,57,.4,1))[:,None],O+[(210,-31),(230,-29.5),(330,-30),(440,-31),(520,-34),(690,-32),(TO,-30)])                    # it thumps in them when she turns her head or a gust comes
    T.amb(band(noise(n,52,.5),240,1700)*(wander(n,13,53,0,1)**2*wander(n,1.1,54,.35,1))[:,None],O+[(206,-90),(212,-31),(300,-33),(440,-33.5),(520,-37),(690,-35),(TO,-34)])                 # cloth and ribbon flutter
    T.amb(grains(n,58,.35+.65*wander(n,4.,59),14000,600,2900),O+[(208,-60),(216,-33),(300,-31.5),(420,-32),(446,-32),(476,-39),(500,-60),(520,-90),(TO,-90)])                                 # grass and flowers stream past below
    T.amb(grains(n,60,.2+.8*wander(n,9.,61)**2,5200,500,2100),O+[(210,-37),(300,-37),(450,-38),(TO,-38)],-.05)                                                                               # the straw behind her trembles
    for i,(q,d,x) in enumerate(D['posts']):                          # fence posts: a quick soft flutter at both sides
        if q>436: continue
        s=.075; T.put(swell(r,s,.42,560,330,1.8,2.),q-.5*s*FPS,-27.5-14*np.log10(max(d,3)/3)+r.uniform(-3.,1.5),np.clip(x/3.2,-1,1)*.85)
    for q,d,x,h in D['trees']:                                        # a crown that rushes by: longer, lower, the bigger and nearer the louder; it swings from the front to the side, its leaves in it, now and then a bird
        s=.50+.024*d; m=int(s*SR); g=grains(m,int(r.integers(1e6)),np.hanning(m)**1.5,26000,650,3200,False); w=swell(r,s,.5,430,240,1.9); w=w/rms(w)+.7*g/rms(g); pan=np.sign(x)*np.linspace(.35,1.,m)*.95; lev=-20-17*np.log10(max(d,6.5)/6.5)+1.2*(h-5)
        T.put(w,q-.5*s*FPS,lev,pan)
        if d<19: b=bird(r,r.choice(['sparrow','finch','wren'])); b=b[:int(.7*SR)]; b=b*np.hanning(len(b)); T.bird(b,q-.5*len(b)/SR*FPS,-33,np.sign(x)*np.linspace(.3,.95,len(b)))
    for at,s,p,l in [(232,1.,-.7,-40),(252,1.2,.8,-39),(281,.9,-.85,-38),(304,1.3,.6,-39),(344,1.,-.7,-38),(371,1.2,.85,-39),(402,1.,-.8,-40),(428,1.1,.5,-41)]: x=cricket(r,s,2900,6400); T.ambput(x,at,l+2.5,p*np.linspace(.4,1.1,len(x)))      # grasshoppers, left behind one after the other
    for at,p,l in ((246,-.6,-33),(296,.7,-34),(359,-.75,-34)): x=cow(r); T.put(room(place(dull(x,30),p*np.linspace(.6,1.2,len(x))),1.2,.8,int(at),150,1400),at,l+5)                                # cows look up
    L=[]                                                                # a lark high over the meadows: hurried, never the same, comes and goes with the wind
    for _ in range(115): f=r.uniform(2300,4600); L+=[note(r,f,f*r.choice([r.uniform(.72,.92),r.uniform(1.08,1.34)]),r.uniform(.03,.085),.02,55)*r.uniform(.5,1),gap(r,.004,.03)]
    x=np.concatenate(L); u=np.arange(len(x))/len(x); T.bird(room(place(dull(x,60)*np.sin(np.pi*u)**.8*wander(len(x),.9,77,.35,1),-.75+1.2*u),1.4,.8,78,900,4500),262,-35.5)
    for at,p in ((338,.5),(396,-.4)): x=bird(r,'swallow'); T.bird(place(x,np.linspace(-p,p,len(x))),at,-35)
    m=int(2.*SR); w=np.zeros(m)                                       # the pond at the right: small water at its rim
    for q in r.uniform(.1,1.8,110): i=int(q*SR); k=int(r.uniform(.02,.05)*SR); f=r.uniform(380,1000); e=min(k,m-i); w[i:i+e]+=(np.sin(2*np.pi*f*(1+.5*np.arange(k)/k)*np.arange(k)/SR)*np.sin(np.pi*np.arange(k)/k)**2)[:e]*r.uniform(.2,1)
    T.ambput((w+.5*rms(w)*band(r.standard_normal(m),400,1800)/.3)*np.sin(np.pi*np.arange(m)/m)**1.5,315,-31,np.linspace(.45,.95,m))
    for at,k,l in ((224,3,-34),(243,2,-36),(270,3,-35),(311,2,-37),(352,3,-36),(388,4,-34),(414,3,-34),(436,4,-33),(470,3,-35),(512,2,-37),(574,3,-37),(640,2,-38),(706,4,-34)): T.put(buckle(r,k),at,l+5,.06); T.put(leather(r),at+1.5,l+2,.05)     # the backpack works as she leans over
    for at,s,l in ((228,.7,-31),(272,.6,-33),(318,.6,-33),(386,.8,-31),(420,.9,-30),(468,.7,-32),(560,.6,-35),(700,.8,-31)): T.put(cloth(r,s),at,l+3.5,0); T.put(creak(r,.4,30,70,(280,640,1300)),at+4,l+.5,-.05)
    # 476-735: under her the valley opens: hollow wind, a river far below, the wood with its birds
    V=[(0,-90),(462,-90),(478,-44)]
    T.amb(room(band(noise(n,81,1.),90,420),2.,1.,82,90,1200)[:n]*wander(n,.5,83,.45,1)[:,None],V+[(502,-32),(560,-31),(640,-31),(700,-31),(TO,-31)])
    T.amb(band(noise(n,84,1.),280,1500,1)*(wander(n,.6,85,.5,1)*wander(n,7,86,.75,1))[:,None],V+[(505,-36),(560,-34.5),(650,-35),(TO,-37)])
    T.amb(grains(n,87,.2+.8*wander(n,.7,88)**2,12000,600,2600),V+[(520,-39),(600,-37),(690,-34),(TO,-32)])
    for at,p in ((497,-.7),(566,.75),(668,.8)): T.bird(valley(room(place(dull(crow(r),60),p),1.6,1.,int(at),400,2400),400,1900),at,-28.5)
    for at,p in ((516,.6),(548,-.6),(607,.4),(634,-.8),(690,.7),(716,-.6)): x=bird(r,r.choice(['swift','thrush','finch'])); T.bird(valley(room(place(dull(x,70),p),1.9,1.6,int(at),700,3800),700,2600),at,-37)

AXLES=[-16.6,-12.35,-10.4,-8.45,-6.5,-3.9,1.75,3.65,9.05,10.95,16.55,18.25,32.4,34.5]                   # 36c_train_flight.js: AX, last coach: 38g_crossing.js
def vT(n): u=np.clip((n+7499-7885)/107,0,1); return 1.15+(16/30-1.15)*u*u*(3-2*u)                       # metres a picture (38g_crossing.js), 16 m/s from the viaduct on
def train(T,r):
    X=Track(FROM,TO,2.8); P=np.arange(200,TO+90,.02); run=np.cumsum(vT(P))*.02; run-=np.interp(502,P,run)      # way of the train in metres
    turn=(16*2208/30+run)/.86/(2*np.pi)                               # turns of the driving wheels as drawn (uCr)
    beat=np.arange(np.ceil(turn[0]*4),turn[-1]*4); when=np.interp(beat/4,turn,P)
    for b,n in zip(beat.astype(int),when):                             # four strokes of steam for every turn, one of them heavier
        if n<214 or n>TO+75: continue
        p=np.array([np.interp(n,EN,EP[:,0,i]) for i in range(3)]); d=far(p); a=(1,.52,.76,.50)[b%4]*r.uniform(.90,1.08); s=.17
        x=burst(r,s,130,820,.007,.021)+.42*burst(r,s,60,170,.006,.026)+.24*burst(r,s,1100,3400,.010,.018); up=np.clip((n-214)/46,0,1)
        X.put(dull(x,d),n,near(d,-20.,13.)+20*np.log10(a)-9*(1-up),side(p))
        if d<48 and b%2==0: q=metal(r,.12,[r.uniform(520,640),r.uniform(930,1090),r.uniform(1650,1900)],.016)+1.6*burst(r,.12,140,700,.002,.022); X.put(dull(q,d),n+1.6,near(d,-27.),side(p))      # rods and crossheads knock
    n=np.linspace(FROM,TO+2.8*FPS,420); q=np.stack([seat(n,z) for z in (-14,-4,6,17,33)],1); d=far(q); g=(12/np.maximum(d,6))**1.6; e=10*np.log10(g.sum(1)/5); pan=(side(q)*g).sum(1)/g.sum(1)
    roll=[(a,-90 if a<207 else -26.5+max(b,-18)*.8) for a,b in zip(n,e)]; X.bed(band(noise(X.n,61,.25).mean(1),48,260)*wander(X.n,8,62,.55,1),roll,np.interp(X.t()*FPS,n,pan))                                  # heavy rolling
    deck=[(0,-90),(462,-90),(478,-40),(500,-29),(545,-26),(650,-25),(700,-24),(TO,-24)]                     # on the viaduct it thunders: iron and timber carry it, hollow, down into the valley
    X.bed(band(noise(X.n,64,.5),36,125)*(.35+.65*wander(X.n,5.2,65))[:,None],deck); X.bed(band(noise(X.n,66,.6),120,520,1)*(.3+.7*wander(X.n,9.5,67)**1.5)[:,None],[(a,b-3 if b>-60 else b) for a,b in deck])
    JOINT=11.9                                                          # rails of 12 m: every wheel strikes every joint; on the viaduct the girders answer
    for z in AXLES:
        for k in np.arange(np.floor((run[0]-z)/JOINT),(run[-1]-z)/JOINT):
            m=float(np.interp(k*JOINT+z,run,P)); 
            if m<300 or m>TO+75: continue
            p=seat(m,z); d=far(p); deck=np.clip((m-478)/30,0,1); s=.16; t=np.arange(int(s*SR))/SR
            x=burst(r,s,240,1300,.002,.016)+.5*burst(r,s,80,210,.003,.035)+deck*(.55*burst(r,s,70,330,.004,.045)+.10*np.sin(2*np.pi*r.uniform(95,190)*t)*env(len(t),.004,.03))
            X.put(dull(x,d),m,near(d,-25.,15.)+r.uniform(-2.5,1.)+(-3 if z<-3 else 0),side(p))
    # steam at the cylinders: sighs where the film shows a cloud, each over within a second or two (37_steam.js: 2210-2224, 2234-2250, 2330-2357)
    for a,b,l in ((503,519,-28),(527,545,-28),(622,652,-24.5),(676,694,-26)):
        s=(b-a)/FPS+.5; m=int(s*SR); p=seat((a+b)/2,-15); x=band(r.standard_normal(m),500,2900,1)*wander(m,9,a,.5,1)*np.interp(np.arange(m)/m,[0,.22,.5,1],[0,1,.55,0])**1.4; X.put(x+.7*band(x,200,800),a-3,l,side(p))
    # the whistle: far away before the crossing, and once more on the viaduct before the tunnel. One pipe with a rough edge, breath in it; the note climbs as the steam comes and sinks as it goes; the slopes send it back
    def pipe(s,f,seed):
        m=int(s*SR); t=np.arange(m)/SR; e=np.minimum(1,t/.16)**1.3*np.minimum(1,(s-t)/.28)**1.2; b=1-.07*np.exp(-t/.10)-.06*np.clip((t-s+.30)/.30,0,1)**2+.004*np.sin(2*np.pi*5.1*t+1)*np.minimum(1,t/.5)+.005*wander(m,8,seed,-1,1)
        o=tone(f*b,seed,((1,1.),(2,.34),(3,.20),(4,.08),(5,.05)))*wander(m,13,seed+1,.75,1)+.55*tone(f*1.031*b*(1+.004*wander(m,6,seed+2,-1,1)),seed+3,((1,1.),(2,.3),(3,.15)))
        return (o+.8*band(r.standard_normal(m),f*.9,f*1.15,1)+.45*band(r.standard_normal(m),500,2600))*e
    for n0,f,L,l in ((258,438.,(1.15,.16,.45),-27),(596,452.,(.35,.13,1.05),-25)):
        w=np.concatenate([pipe(L[0],f,70),np.zeros(int(L[1]*SR)),pipe(L[2],f,90)]); p=np.array([np.interp(n0+20,EN,EP[:,0,i]) for i in range(3)]); X.put(valley(room(place(band(w,250,2600),side(p)),2.2,1.2,71,250,2400),300,1500,((.7,-8,-.8),(1.45,-13,.7),(2.4,-18,-.4))),n0,l)
    y=room(X.y,1.9,.35,63,150,2600)[:X.n]; v=X.curve([(0,0),(430,.25),(500,1),(TO,1)])[:,None]; y=X.y*(1-v)+y*v; y+=np.roll(place(band(y.mean(1),110,1300,1),-.6),int(.68*SR),0)*db(-13)*v; y*=db(-2.5); T.y+=y[:T.n] if len(y)>=T.n else np.pad(y,((0,T.n-len(y)),(0,0)))              # the valley gives a little of it back

def breath(T): T.y*=T.level([(0,0),(180,0),(191,-4.),(198,-7.),(205.5,-8.5),(206.2,-8.5),(210,0),(TO,0)])[:,None]      # farm and rings: all of it holds its breath before the blast

def make():
    T=Track(FROM,TO,2.8); r=np.random.default_rng(1905)
    morning(T,r); cat(T,r); rings(T,r); breath(T); blast(T,r); road(T,r); train(T,r)
    T.y*=(np.clip(T.t()/.12,0,1)*np.cos(np.pi/2*np.clip((T.t()-TO/FPS)/2.6,0,1)))[:,None]; a=np.abs(T.y); T.y=np.where(a>.5,np.sign(T.y)*(.5+.38*np.tanh((a-.5)/.38)),T.y); return T                      # only the highest peaks of the blast are rounded off; the train is still close at TO: it stays behind over the first treetops, not all at once
