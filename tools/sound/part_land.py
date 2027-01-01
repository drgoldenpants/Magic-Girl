"""part_land.py - over the treetops, through the glowing wood, green field and flower hill, the climb of the cat, the drop off the cliff and the way low over the bay (pictures 735-2400).

Read out of the film: TRUNKS measured in the pictures 920-1164 (the edge of the picture goes dark, then light again), those before by eye; PAWS from 28c_cat_climb.js (the picture in which each paw comes down);
birds from 38l_e_topbirds.js and 34f_birds.js; the drop and the water from 34_dive_fx.js. The bright curtain at 1051 is hanging moss, no water.

There is no music in the film: these sounds carry it alone. So there are always three depths at once, and none of them ever stops: NEAR what flies with her (air, dress, straw, leather: flight()), MIDDLE what she passes, FAR the place itself.
Nothing is repeated: every drop, creak and stroke is made anew. The glowing flowers are dust of sound, many short grains without a note. Heard in the film are 735-1212, 1502-2246 and 2335-2400 (SKIPS), what matters lies there.
"""
import numpy as np
from kit import *
FROM,TO=735,2400
FULL=-1.8                                                         # dB: all beds together, up or down against the single sounds
# she hovers at the edge before the dive: the picture of the flight at which her dive comes to the point n of the plain one (DIVECLOCK, src/11_dive_path.js)
LATE=np.array([(1983,1983),(1997,1997),(2008,2009),(2016,2021),(2022,2035),(2030,2051),(2042,2065),(2055,2077),(2070,2089),(2084,2101),(2097,2113),(2110,2125),(2130.5,2143),(2155.5,2165),(2183,2189),(2208,2211),(2229,2229)],float)
def late(n): n=np.asarray(n,float); return np.where((n>LATE[0,0])&(n<LATE[-1,0]),np.interp(n,LATE[:,0],LATE[:,1]),n)
class Land(Track):
    hover=False                                                   # True: times are those of the plain dive
    def curve(s,points): return super().curve([(float(late(n)),v) for n,v in points] if s.hover else points)
    def bed(s,x,points,pan=0.): x=x*(db(s.breath)[:,None] if x.ndim==2 else db(s.breath)); return super().bed(x,[(n,v+FULL if v>-80 else v) for n,v in points],pan)
    @property
    def breath(s):                                                  # the whole land breathes: now fuller, now so still that one hears the small things; in dB
        if not hasattr(s,'_b'): s._b=8*wander(s.n,.33,190)-4
        return s._b
    def put(s,x,n,level,pan=0.,peak=False,out=-2.):                  # a single sound. level as before, but out: by how many dB its clearest band has to stand out from the beds round it; what would drown is brought forward in settle()
        if not hasattr(s,'_e'): s._e=[]
        s._e.append((np.asarray(x,float),float(late(n)) if s.hover else n,level,pan,peak,out)); return s
    def settle(s):
        Q=((60,250),(250,700),(700,1600),(1600,3200),(3200,7000)); Y=[(band(s.y,*q)**2).mean(1) for q in Q]; Y=[np.concatenate([[0],np.cumsum(v)]) for v in Y]; w=int(.06*SR); s.up=[]
        for x,n,level,pan,peak,out in s._e:
            y=x*db(level)/((np.abs(x).max() if peak else loudest(x))+1e-12); o=int(round((float(film_second(n))-s.t0)*SR)); best=-99.
            for q,c in zip(Q,Y):
                v=band(y,*q)**2; v=v if v.ndim==1 else v.mean(1); k=min(w,len(v)); e=np.concatenate([[0],np.cumsum(v)]); m=e[k:]-e[:-k]; i=int(m.argmax()); a,b=np.clip([o+i-SR//4,o+i+SR//4],0,s.n)
                if b>a: best=max(best,10*np.log10(m[i]/k+1e-14)-10*np.log10((c[b]-c[a])/(b-a)+1e-14))
            g=float(np.clip(.85*(out-best),-4,14)) if best>-99 else 0.; s.up.append(g); Track.put(s,x,n,level+g,pan,peak)
# picture, side (-1 left, 1 right), strength
TRUNKS=[(845,1,.5),(872,-1,.55),(900,1,.7),(908,-1,.6),(932,1,.6),(942,1,1.),(955,-1,1.),(959,1,.45),(985,1,.4),(988,-1,1.),(998,1,.75),(1010,1,.5),(1015,-1,.7),(1022,1,.8),(1026,-1,.5),(1032,1,.6),(1043,1,.55),(1064,-1,.7),(1069,1,.4),(1078,-1,.8),(1079,1,.6),(1087,1,.55),(1089,-1,.7),
 (1095,1,.85),(1101,-1,.6),(1110,1,.8),(1113,-1,.95),(1116,1,.6),(1122,-1,.5),(1125,1,.95),(1131,-1,.6),(1147,-1,.95),(1150,1,1.),(1157,-1,.45)]
# picture, what it steps on: broom, pack (straps and leather), sleeve; weight
PAWS=[(1902.5,'b',.8),(1905.5,'b',.8),(1906.5,'b',.9),(1911,'b',.9),(1914.5,'p',1.),(1918.5,'p',.8),(1919,'p',1.),(1923,'p',.8),(1926,'p',.9),(1930.5,'p',.9),(1931.5,'p',.9),(1935.5,'p',.8),(1936.5,'p',.9),(1943.5,'p',.8),(1947.5,'p',.8),(1950.5,'s',.9),(1955,'s',.8),(1956,'p',.7),(1959.5,'p',.7),
 (1961.5,'s',.8),(1966,'s',.8),(1968.5,'s',.7),(1972.5,'s',.7),(1979,'b',.8),(1980.5,'s',.7),(1982.5,'b',.8),(1984.5,'b',.8),(1987.5,'b',.8),(1990,'b',1.)]

def burst(r,s,a,b,attack,decay,order=2): n=int(s*SR); return band(r.standard_normal(n),a,b,order)*env(n,attack,decay)
def breath(r,s,peak,f0,f1,f2,width=1.4,power=2.):              # air that comes and goes; its colour goes from f0 over f1 (at the peak) to f2
    n=int(s*SR); u=np.arange(n)/n; e=np.sin(np.clip(np.where(u<peak,u/peak,(1-u)/(1-peak)),0,1)*np.pi/2)**power; return sweep(r.standard_normal(n),np.exp(np.interp(u,[0,peak,1],np.log([f0,f1,f2]))),width)*e
def centred(T,x,n,peak,level,pan=0.,out=-2.): T.put(x,n-peak*len(x)/SR*FPS,level,pan,out=out)     # its loudest moment lies on picture n
def flutter(r,s,hz,a,b,depth=.9):                              # cloth or wings: beats of air, never quite even
    n=int(s*SR); t=np.arange(n)/SR; ph=np.cumsum(hz*(1+.22*wander(n,3.,int(r.integers(1e6)),-1,1)))/SR; e=(.5+.5*np.sin(2*np.pi*ph))**3; return band(r.standard_normal(n),a,b)*(1-depth+depth*e)
def far(x,d): return band(x,0,float(np.clip(9000/(1+d/40.),700,12000)),1)

def drop(r,f):                                                  # a drop falls into water or on a wet leaf: a tiny round sound that slides up, and the tick before it
    n=int(.16*SR); t=np.arange(n)/SR; d=r.uniform(.010,.026); return np.sin(2*np.pi*np.cumsum(f*(1+r.uniform(2,7)*t))/SR)*np.exp(-t/d)*np.minimum(1,t/.0015)+.35*burst(r,.16,900,3800,.001,.004)
def bubbles(r,s,rate,lo,hi):                                    # running water: very many small drops, no two alike
    n=int(s*SR); o=np.zeros((n,2))
    for t in np.sort(r.uniform(0,max(.01,s-.17),int(s*rate))): x=drop(r,np.exp(r.uniform(np.log(lo),np.log(hi))))*r.uniform(.15,1)**2; i=int(t*SR); m=min(len(x),n-i); o[i:i+m]+=place(x[:m],r.uniform(-.8,.8))
    return o
def creak(r,s,rate,bands,rough=.35):                             # wood or leather under load: it sticks and slips, each slip rings shortly in the body
    n=int(s*SR); x=np.zeros(n); t=.0; v=wander(n,3.,int(r.integers(1e6)),1-rough,1+rough); u=np.arange(n)/n
    while t<s-.01: i=int(t*SR); x[i]+=r.uniform(.4,1)*r.choice([-1,1]); t+=r.uniform(.7,1.3)/(rate*v[i])
    return sum(g*band(x,a,b) for a,b,g in bands)*np.sin(np.pi*u)**.8
OAK=((170,300,1.),(420,640,.8),(900,1300,.4)); LEATHER=((380,700,1.),(1100,1900,.55))
def shimmer(r,s,grains=70,lo=1500,hi=5200):                       # light as sound: fine dust of short breaths, each somewhere else and with another colour, so that no note ever forms
    n=int(s*SR); o=np.zeros((n,2))
    for _ in range(int(grains*s)):
        k=int(r.uniform(.03,.11)*SR); f=np.exp(r.uniform(np.log(lo),np.log(hi))); x=band(r.standard_normal(k+400),f*.90,f*1.10)[400:]*np.hanning(k); i=int(r.uniform(0,max(1,n-k))); o[i:i+k]+=place(x*r.uniform(.2,1)**1.5,r.uniform(-.95,.95))[:n-i]
    return o*np.sin(np.pi*np.arange(n)/n)[:,None]**1.2
def murmur(T,f,seed,*a):                                          # a sound made in pieces of random length that go over into each other: as long as the stretch, never the same
    r=np.random.default_rng(seed); y=np.zeros((T.n,2)); t=-1.
    while t<T.len: s=r.uniform(4.,6.5); x=f(r,s,*a); k=int(.9*SR); w=np.ones(len(x)); w[:k]=np.sin(np.linspace(0,np.pi/2,k)); w[-k:]=np.cos(np.linspace(0,np.pi/2,k)); x=x*w[:,None]/(rms(x)+1e-9); i=int(t*SR); a0,b0=max(0,-i),min(len(x),T.n-i); y[i+a0:i+b0]+=x[a0:b0]; t+=s-.9
    return y

BENDS=[(745,.6),(762,-.6),(790,.4),(872,.6),(905,-.8),(930,.8),(946,-.9),(962,.9),(990,-.7),(1018,.7),(1046,-.6),(1086,.6),(1118,-.7),(1149,.6),(1187,-.5),(1530,.5),(1590,-.5),(1655,.5),(1722,.8),(1780,-.4),(1843,-.7),(2020,.4),(2090,-.5),(2150,.7),(2188,-.6),(2224,.8),(2240,-.5),(2342,.5),(2378,-.5)]   # she leans over: the pack and the stick feel it
def flight(T,r):                                                  # what flies with her, all the way: the air round her, the dress, the straw, the pack
    v=[(735,-32),(790,-31),(835,-36),(905,-36),(945,-34),(1040,-34),(1130,-34),(1153,-32.5),(1200,-34.5),(1510,-34),(1640,-35),(1722,-32.5),(1800,-34),(1885,-36),(1950,-37),(2060,-36),(2140,-33),(2180,-29),(2212,-27),(2236,-30),(2340,-32),(TO,-33)]
    T.bed(wind(T.n,171,85,360,.05,.45),v,.12*wander(T.n,.3,172,-1,1)); x=noise(T.n,173,.6); T.bed(band(x,420,1500,1)*(.45+.55*wander(T.n,1.6,174)*wander(T.n,7,175,.6,1))[:,None],[(n,l-6.5) for n,l in v])
    c=np.zeros(T.n)
    for i,hz in enumerate((5.3,7.1,9.4)): c+=flutter(r,T.len,hz,170,1050,.95)[:T.n]*wander(T.n,.8,180+i)**2                # the dress: three hems, each beats when it likes
    T.bed(room(c,.15,.1,3)[:T.n],[(735,-38),(790,-37),(840,-44),(930,-41),(960,-39),(1040,-41),(1150,-39),(1200,-43),(1505,-42),(1722,-39),(1800,-42),(1890,-46),(2060,-44),(2140,-39),(2185,-34),(2215,-32),(2238,-36),(2340,-38),(TO,-39)],.10)
    T.bed(band(noise(T.n,177,.4),1300,3600,1)*(.25+wander(T.n,3.1,178)**2*wander(T.n,17,179,.4,1))[:,None],[(n,l-14) for n,l in v],-.12)                                                                                       # the straw
    for n,p in BENDS:
        T.put(creak(r,r.uniform(.16,.30),r.uniform(55,95),LEATHER),n+r.uniform(-2,2),-36+r.uniform(-2.5,1.5),.06,out=r.uniform(-4,0)); T.put(room(creak(r,r.uniform(.20,.36),r.uniform(26,44),OAK),.2,.1,4),n+r.uniform(3,7),-39+r.uniform(-2,1.5),-.04,out=r.uniform(-4,0))
        s=r.uniform(.40,.6); k=int(s*SR); centred(T,band(r.standard_normal(k),260,2100)*wander(k,19,int(r.integers(1e6)),.12,1)*np.hanning(k)**.8,n,.45,-33+4*abs(p)*(r.random()-.3),.35*p,r.uniform(-1,3))                               # cloth is thrown over to the other side
    for n in (789,947,1150,1723,2153,2226): T.put(burst(r,.05,1900,4200,.001,.006),n+2,-45,.1,out=-4)                                                      # a buckle

def treetops(T,r):                                              # 735-840: firs rush past below, she sinks between them
    T.bed(band(noise(T.n,101,.85),500,3400,1)*(.55+.45*wander(T.n,7,102))[:,None],[(735,-35),(762,-31),(790,-29.5),(808,-33),(828,-42),(850,-56),(870,-90),(TO,-90)])
    T.bed(band(noise(T.n,103,.6),90,420),[(735,-33),(785,-31),(815,-37),(850,-50),(880,-90),(TO,-90)])
    for n,p,l in [(746,-.5,-31),(757,.6,-31),(766,-.7,-29),(775,.55,-28),(782,-.75,-26.5),(788,.8,-26),(794,-.85,-25.5),(799,.8,-26),(806,-.6,-29),(815,.6,-31),(826,-.5,-33)]:   # single tops, then needles on both sides
        s=r.uniform(.42,.6); centred(T,breath(r,s,.5,500,1500,650,2.2),n,.5,l,np.linspace(p*.3,p*1.05,int(s*SR)),r.uniform(1,5))
    T.bed(band(noise(T.n,104,1.),60,210,1)*wander(T.n,.35,105,.55,1)[:,None],[(735,-33),(800,-34),(850,-42),(880,-60),(900,-90),(TO,-90)])                                      # the valley: a river far down, more felt than heard
    T.bed(band(noise(T.n,106,1.),260,900,1)*(wander(T.n,.5,107)**1.5)[:,None],[(735,-33),(790,-32),(822,-37),(850,-52),(880,-90),(TO,-90)])                                       # the whole wood sways, wave after wave
    for n,p,l in [(744,.9,-33),(753,-.95,-32),(762,.95,-31),(771,-.9,-30),(778,.95,-29),(785,-1,-28),(791,1,-28),(797,-1,-28.5),(803,1,-29),(811,-.9,-31),(819,.9,-32)]:                 # needles strike past the ear
        k=int(.26*SR); centred(T,band(r.standard_normal(k),1400,4600,1)*wander(k,45,int(r.integers(1e6)),.15,1)*np.hanning(k)**1.6,n,.5,l,p,r.uniform(-1,3))
    def crow(p):
        L=[]
        for _ in range(3): k=int(r.uniform(.20,.28)*SR); u=np.arange(k)/k; h=np.interp(u,[0,.2,1],[520,610,500])*(1+.05*wander(k,70,int(r.integers(1e6)),-1,1)); L+=[(band(tone(h,1,((1,.5),(2,1.),(3,.8),(4,.5))),600,2600,1)*(.5+.5*wander(k,90,int(r.integers(1e6))))+.8*band(r.standard_normal(k),700,2300))*np.sin(np.pi*u**.7),np.zeros(int(r.uniform(.12,.2)*SR))]
        return room(place(far(np.concatenate(L),160),p),2.4,1.6,8,300,2200)
    T.put(crow(.55),768,-37,out=1); T.put(crow(-.7),801,-40,out=-2)
    for n,p,l in [(741,.4,-41),(774,-.5,-42),(808,.3,-41)]: T.put(room(place(far(np.concatenate([note(r,f*r.uniform(.98,1.02),f*.93,.05,.2) for f in r.uniform(3300,4300,int(r.integers(6,10)))]),70),p),1.5,1.2,int(r.integers(99)),900,4500),n,l)   # small birds down in the crowns
    for at,p0,p1,l in [(751,-.35,-.95,-32),(754,.3,.95,-33)]:                    # the pigeons burst out of the crowns
        x=np.zeros(int(1.5*SR))
        for k in range(9): w=flutter(r,r.uniform(.7,1.2),r.uniform(8,11),260,1900); w*=np.exp(-np.arange(len(w))/SR/.45); i=int(r.uniform(0,.25)*SR); x[i:i+len(w)]+=w
        T.put(x,at,l,np.linspace(p0,p1,len(x)),out=2)

def note(r,f0,f1,s,breathy=.12,parts=((1,1.),(2,.10),(3,.03))):  # one gliding note of a bird, soft at both ends
    k=int(s*SR); u=np.arange(k)/k; f=f0*(f1/f0)**u*(1+.006*wander(k,50,int(r.integers(1e6)),-1,1)); return (tone(f,int(r.integers(1e6)),parts)+breathy*band(r.standard_normal(k),f0*.7,min(f0*1.8,15000)))*np.sin(np.pi*u**.75)**1.6
def wood(T,r):                                                   # 815-1160: hollow and quiet, birds far in, trunks
    T.bed(room(band(noise(T.n,111,1.),110,520),1.4,1.,112,120,1600)[:T.n]*(.6+.4*wander(T.n,.6,113))[:,None],[(735,-90),(800,-52),(835,-40),(905,-39.5),(935,-38),(1040,-37.5),(1110,-37.5),(1142,-42),(1165,-60),(1180,-90),(TO,-90)])
    T.bed(band(noise(T.n,114,.9),1500,4200,1)*(wander(T.n,1.1,115)**2)[:,None],[(735,-90),(810,-54),(845,-46),(930,-44),(1040,-44),(1130,-42),(1160,-60),(1175,-90),(TO,-90)])       # leaves
    T.bed(band(noise(T.n,116,1.),55,170,1)*wander(T.n,.3,117,.6,1)[:,None],[(735,-90),(800,-56),(840,-38),(930,-36),(1040,-36),(1110,-36.5),(1145,-42),(1170,-62),(1185,-90),(TO,-90)])          # the depth of the wood: something very large stands still
    T.bed(room(band(noise(T.n,118,1.),240,780,1)*(wander(T.n,.45,119)**2)[:,None].mean(1,keepdims=True),2.4,1.2,12,150,1800)[:T.n],[(735,-90),(810,-56),(850,-41),(960,-40),(1100,-40),(1145,-46),(1170,-90),(TO,-90)])   # crowns high above move and are still again
    T.bed(room(murmur(T,bubbles,611,42,420,1500),1.2,.5,13,300,3000)[:T.n],[(735,-90),(890,-62),(915,-45),(932,-37),(948,-42),(1000,-48),(1030,-44),(1066,-41),(1100,-47),(1140,-60),(1160,-90),(TO,-90)],T.curve([(735,.5),(915,.45),(936,.1),(955,-.5),(1030,.5),(1066,.2),(1100,-.5),(TO,-.5)]))   # a small water between the roots
    for n in np.arange(836,1150,1.)[r.random(314)<.21]: T.put(room(place(far(drop(r,np.exp(r.uniform(6.45,7.6))),30),r.uniform(-.9,.9)),2.4,r.uniform(.6,1.6),int(r.integers(99)),400,4200),n+r.uniform(0,1),-34+r.uniform(-9,3),out=r.uniform(-5,6))                       # drips, near and far
    for n,p,l,s,q in [(848,-.6,-37,.9,17),(886,.6,-36,1.1,13),(921,-.4,-36,.8,20),(967,.7,-35,1.0,15),(1012,-.75,-34,1.2,12),(1041,.4,-37,.8,19),(1074,-.5,-35,1.1,14),(1107,.6,-35,.9,17),(1139,-.4,-37,.8,18)]: T.put(room(place(far(creak(r,s,q,OAK,.55),25),p),1.9,1.1,int(r.integers(99)),120,2200),n,l,out=r.uniform(-1,3))      # old trunks give a little
    T.bed(murmur(T,shimmer,612,34,1400,4300),[(735,-90),(850,-62),(905,-49),(950,-45),(1040,-44),(1110,-46),(1142,-54),(1165,-90),(TO,-90)])                                                               # the glowing flowers all round, hardly more than light
    for n,p,l in [(914,.3,-37),(931,-.3,-35.5),(958,.7,-36),(974,.6,-34),(989,.9,-33),(1004,-.8,-33),(1016,-.5,-36),(1027,-.6,-34),(1036,.2,-33),(1048,-.4,-35),(1062,.6,-35),(1077,-.7,-35),(1093,.5,-36),(1108,-.6,-36),(1124,.6,-37)]:                                     # and one close by, as she passes it
        x=shimmer(r,.75,110,1300,4800); k=len(x); q=np.linspace(-.5,.5,k)[:,None]*np.sign(p); centred(T,room(x*np.clip(1+q*[[-1,1]],0,2),1.4,.7,int(r.integers(99)),900,5000),n+3,.24,l,0.,3+.2*(l+35))
    for n,p in [(918,.4),(983,-.5),(1057,.5),(1098,-.4)]: x=flutter(r,.8,r.uniform(19,25),180,900)*np.hanning(int(.8*SR)); T.put(room(x,1.2,.4,5),n,-40,np.linspace(p,-p,len(x)),out=-3)                                            # a moth
    def tap(p):                                                    # a woodpecker very far in: dry strokes that come faster and die away
        k=int(.9*SR); x=np.zeros(k); t=.0; q=r.uniform(.052,.064); g=1.
        while t<.62: i=int(t*SR); y=burst(r,.06,500,1500,.001,.008)*g; m=min(len(y),k-i); x[i:i+m]+=y[:m]; t+=q; q*=.965; g*=.93
        return room(place(far(x,90),p),2.4,1.8,int(r.integers(99)),350,2600)
    T.put(tap(-.5),868,-39,out=0); T.put(tap(.6),1052,-41,out=-2)
    def thrush(p):
        L=[]
        for _ in range(int(r.integers(3,5))): f=1750*2**(r.choice([0,2,4,7,9])/12); L+=[note(r,f,f*r.choice([.84,.88,1.13,1.18]),r.uniform(.10,.19),.2),np.zeros(int(r.uniform(.06,.14)*SR))]
        return room(place(np.concatenate(L),p),2.2,1.8,int(r.integers(99)),400,3800)
    def dove(p):
        L=[]
        for s,g in ((.22,.7),(.42,1.),(.30,.8)): L+=[note(r,455,430,s,.05,((1,1.),(2,.06)))*g,np.zeros(int(.09*SR))]
        return room(place(np.concatenate(L),p),2.4,2.,int(r.integers(99)),200,2000)
    for n,k,p,l in [(832,thrush,-.6,-38),(862,dove,.55,-39),(893,thrush,.7,-40),(925,dove,-.5,-41),(962,thrush,.35,-41),(1008,dove,-.6,-41),(1036,thrush,-.3,-42),(1085,thrush,.5,-42)]: T.put(k(p),n,l,out=1 if k is thrush else 0)
    for n,sd,w in TRUNKS:                                          # a dark wall takes the air away for a moment and gives it back
        s=.62-.20*w; x=breath(r,s,.46,170,430+260*w,210,1.5,2.4)+.30*breath(r,s,.50,600,1500,700,1.4,3.)
        centred(T,x,n,.47,-35.5+10*w,sd*np.linspace(.15,.98,int(s*SR)),-2+8*w)
        if w>.65: k=int(.20*SR); centred(T,band(r.standard_normal(k),1200,4000,1)*wander(k,60,int(r.integers(1e6)),0,1)**1.5*np.hanning(k),n+1.5,.5,-36+4*w,sd*.9,2)   # bark and twigs, so close
    for n,p,l in [(937,.75,-33),(979,.1,-34),(1006,.85,-34),(1072,-.6,-37)]:   # leaves brush by
        x=band(r.standard_normal(int(.4*SR)),1300,4800)*wander(int(.4*SR),38,int(r.integers(1e6)),0,1)**2*np.hanning(int(.4*SR)); centred(T,x,n,.5,l,p,2)
    s=.95; k=int(s*SR)                                             # 1051: through the curtain of moss, over her on both sides
    for p,d in ((-.8,-.4),(.8,.5),(0,0)): x=band(r.standard_normal(k),700,4200,1)*(.25+wander(k,30,int(r.integers(1e6)))**2)*np.hanning(k)**1.5; centred(T,x,1050.5+d,.5,-28.5,p,4)
    centred(T,breath(r,s,.5,140,330,160,1.5),1050.5,.5,-30,0.,2)
    for n in np.arange(948,1100,6.5):                               # petals: the softest touch of air, hardly there
        x=breath(r,.32,.4,1100,2300,1500,1.,2.5); centred(T,x,n+r.uniform(-2.5,2.5),.4,-45+r.uniform(-2,2),r.uniform(-.85,.85),-6)

def lark(r,s):                                                   # a song that never stops: hurried short glides, blown soft by the distance
    L=[]; n=0; bank=[(r.uniform(2300,3900),r.choice([r.uniform(.76,.90),r.uniform(1.11,1.30)]),r.uniform(.035,.085)) for _ in range(9)]
    while n<s*SR:
        f,q,d=bank[int(r.integers(9))]
        for _ in range(int(r.integers(2,6))): x=note(r,f*r.uniform(.985,1.015),f*q,d,.16)*r.uniform(.5,1); g=np.zeros(int(r.uniform(.012,.035)*SR)); L+=[x,g]; n+=len(x)+len(g)
    x=np.concatenate(L); return x*wander(len(x),1.2,int(r.integers(1e6)),.35,1)*np.sin(np.pi*np.arange(len(x))/len(x))**.6
def bee(r,s,f=205.):                                             # past the ear: a soft hum that bends
    n=int(s*SR); l,q,p=passby(n,s*.5,1.3,5.5); h=f*q**5*(1+.11*wander(n,3.5,int(r.integers(1e6)),-1,1))*(1+.03*wander(n,40,int(r.integers(1e6)),-1,1)); x=band(tone(h,1,((1,.5),(2,.7),(3,.6),(4,.4),(5,.25),(6,.15))),120,1700,1)+.5*band(r.standard_normal(n),250,1500,1)*(.7+.3*wander(n,22,int(r.integers(1e6)))); return x*l**1.3*np.hanning(n)**.5,p
def field(T,r):                                                  # 1142-1890
    x=wind(T.n,121,130,560,.16,.55); T.bed(x,[(735,-90),(1125,-60),(1152,-34),(1250,-34),(1500,-34),(1640,-34.5),(1720,-32.5),(1800,-34),(1870,-35),(1905,-39),(1935,-90),(TO,-90)])
    g=band(noise(T.n,122,.9),1100,4000,1)*(.30+wander(T.n,.8,123)*wander(T.n,6.,124,.4,1))[:,None]                    # blades under her, louder where she is lowest and on the steep bank
    T.bed(g,[(735,-90),(1135,-60),(1156,-38),(1180,-40),(1275,-37.5),(1300,-40),(1345,-37),(1400,-40),(1485,-36.5),(1530,-39.5),(1640,-41),(1722,-35.5),(1760,-40),(1845,-38),(1882,-42),(1897,-60),(1910,-90),(TO,-90)])
    T.bed(band(noise(T.n,125,1.),65,240,1)*wander(T.n,.3,126,.5,1)[:,None],[(735,-90),(1130,-62),(1158,-36),(1250,-37),(1500,-36),(1722,-35),(1850,-36),(1905,-42),(1935,-90),(TO,-90)])                                   # the wide land behind it all
    T.bed(band(noise(T.n,127,.95),500,1700,1)*(.15+wander(T.n,.42,128)**2)[:,None],[(735,-90),(1135,-62),(1160,-35),(1250,-36.5),(1500,-35.5),(1722,-34),(1850,-35.5),(1892,-43),(1915,-90),(TO,-90)],.5*wander(T.n,.25,129,-1,1))     # wind goes through the whole meadow, one can hear it come and go
    def hum(r,s): n=int(s*SR); return sum(place(band(tone(f*(1+.03*wander(n,2.5,int(r.integers(1e6)),-1,1)),int(r.integers(99)),((1,.6),(2,1.),(3,.7),(4,.4))),150,1100,1)*wander(n,1.4,int(r.integers(1e6)))**2,q) for f,q in zip(r.uniform(150,260,7),np.linspace(-.9,.9,7)))
    T.bed(murmur(T,hum,621),[(735,-90),(1150,-62),(1175,-45),(1215,-45),(1500,-44),(1600,-41),(1722,-39.5),(1800,-41),(1860,-43),(1890,-60),(1905,-90),(TO,-90)])                                                                       # the flower hill hums: many bees, none of them close
    def strokes(r,s):                                                 # crickets and grasshoppers, far and near, each with its own pace
        n=int(s*SR); o=np.zeros((n,2))
        for _ in range(9):
            t=r.uniform(0,1.2); q=r.uniform(.16,.42); a=r.uniform(3000,5200); g=r.uniform(.1,1)**1.5; p=r.uniform(-.95,.95); rate=r.uniform(24,38)
            while t<s-.12:
                k=int(r.uniform(.05,.10)*SR); u=np.arange(k)/SR; x=band(r.standard_normal(k),a,a*1.6)*(np.sin(np.pi*rate*u)**2)*np.hanning(k); i=int(t*SR); o[i:i+k]+=place(x*g,p); t+=q*r.uniform(.85,1.25)
                if r.random()<.10: t+=r.uniform(.4,1.6)
        return o
    T.bed(murmur(T,strokes,622),[(735,-90),(1150,-65),(1172,-49),(1215,-49),(1500,-48),(1722,-47),(1840,-48),(1885,-62),(1900,-90),(TO,-90)])
    for n,p in [(1164,-.8),(1170,.9),(1177,-.9),(1186,.7),(1196,-.8),(1206,.9),(1509,.8),(1519,-.9),(1533,.9),(1546,-.7),(1561,.8),(1577,-.9),(1596,.7),(1613,-.8),(1634,.8),(1652,-.8),(1671,.7),(1687,-.9),(1700,.9),(1709,-.8),(1716,.9),(1723,.9),(1729,.8),(1738,-.8),(1752,.8),(1769,-.7),(1788,.8),(1808,-.8),(1824,.8),(1836,-.9),(1843,-.9),(1851,-.8),(1861,.7),(1874,-.7)]:   # stalks and flower heads brush by
        k=int(r.uniform(.28,.5)*SR); q=r.uniform(-3.5,1.5)+(2.5 if n in (1716,1723,1729,1836,1843,1851) else 0); centred(T,band(r.standard_normal(k),900,3400,1)*(.2+wander(k,r.uniform(22,40),int(r.integers(1e6)))**2)*np.hanning(k)**1.3,n+r.uniform(-1.5,1.5),.5,-33+q,np.linspace(.35*p,p,k),1+.8*q)
        for _ in range(int(r.integers(1,5))): T.put(burst(r,.05,300,1500,.002,.009),n+r.uniform(-3,3),-41+r.uniform(-4,3),p*r.uniform(.3,.9),out=r.uniform(-6,0))        # heads knock softly on the straw
    for n,s,p,l,d in [(1163,4.,-.6,-43,110),(1505,5.,.65,-42,90),(1560,5.6,-.6,-40,60),(1612,5.,.1,-43,120),(1660,5.2,.7,-41,70),(1700,4.6,-.2,-43,130),(1770,4.4,.55,-41,70),(1802,3.6,-.65,-43,110)]: T.put(far(room(place(lark(r,s),p),1.2,1.1,int(r.integers(99)),700,4600),d),n,l,out=-1-d/60)   # more larks, higher up and further off
    for n,p,l in [(1181,1,-37),(1516,-1,-35),(1552,1,-37),(1625,-1,-36),(1693,1,-34),(1712,-1,-35),(1734,1,-34),(1786,-1,-36),(1829,1,-36),(1858,-1,-38)]: x,q=bee(r,r.uniform(1.1,1.7),r.uniform(165,250)); centred(T,x,n,.5,l,q*p,r.uniform(0,3))
    for n,p in [(1540,.6),(1676,-.6),(1815,.5)]:                        # swallows shoot past: a short chatter, wings
        x=np.concatenate([np.append(note(r,f,f*r.uniform(.8,1.2),.035,.3),np.zeros(int(.012*SR))) for f in r.uniform(3000,4700,9)]); k=len(x); T.put(room(place(x*np.hanning(k)**.5,np.linspace(-p,p,k)),.6,.3,6,900,6000),n,-37,out=2); T.put(flutter(r,.4,15,300,1600)*np.hanning(int(.4*SR)),n+1,-38,np.linspace(-p,p,int(.4*SR)),out=0)
    centred(T,breath(r,1.3,.45,110,300,140,2.),1153,.45,-29,0.,1)
    centred(T,breath(r,1.1,.45,200,700,320,2.),1153,.45,-24,0.,5)       # out of the wood: it opens
    for n,s,p,l in [(1172,6.2,.45,-41),(1360,5.5,-.55,-42),(1528,6.0,.35,-41.5),(1735,4.6,-.4,-42)]: T.put(far(room(place(lark(r,s),p),1.0,.9,int(r.integers(99)),700,5000),60),n,l,out=1)
    for n,p,l in [(1232,-1,-37),(1322,1,-38),(1447,-1,-37.5),(1592,1,-36.5),(1668,-1,-36),(1758,1,-38)]: x,q=bee(r,1.5,r.uniform(185,225)); centred(T,x,n,.5,l,q*p,r.uniform(0,3))
    for n,p,l in [(1196,.7,-46),(1262,-.7,-46),(1300,.6,-47),(1415,-.6,-46),(1470,.75,-46),(1562,-.7,-46),(1625,.7,-45),(1700,-.65,-46),(1780,.6,-47)]:   # grasshoppers: dry strokes, not a tone
        L=[]
        for i in range(int(r.integers(5,9))): k=int(.085*SR); u=np.arange(k)/SR; L+=[band(r.standard_normal(k),4200,8200)*(np.sin(2*np.pi*27*u)**2)**2*np.hanning(k),np.zeros(int(.045*SR))]
        T.put(np.concatenate(L)*1.,n,l,p,out=-2)
    for n,p in [(1285,-.6),(1345,-.7),(1487,-.75),(1722,.8),(1843,-.7)]: s=.9; centred(T,breath(r,s,.5,260,620,300,1.8),n,.5,-31,np.linspace(p*.2,p,int(s*SR)),3)   # she leans into a bend

def swells(r,T,points,seed,gap=(3.2,5.4),lo=110,hi=1300,pan=(-.4,.5)):   # surf far below: one wave after the other, each breaks and runs out
    y=np.zeros((T.n,2)); t=0.
    while t<T.len:
        s=r.uniform(3.4,5.); n=int(s*SR); u=np.arange(n)/n; x=sweep(r.standard_normal(n),np.interp(u,[0,.28,1],[lo*1.6,hi*.55,hi*.8]),2.6,8)*np.interp(u,[0,.26,.36,1],[0,1,.8,0])**1.6; i=int(t*SR); m=min(n,T.n-i); y[i:i+m]+=place(x[:m],r.uniform(*pan)); t+=r.uniform(*gap)
    k=int(8*SR); e=np.sqrt(np.convolve((y**2).mean(1)[::441],np.ones(k//441)/(k//441),'same'))+1e-9; T.y+=y/np.interp(np.arange(T.n),np.arange(len(e))*441,e)[:,None]*T.level(points)[:,None]
def cat(T,r):                                                    # 1888-1995
    pan=lambda n:float(np.interp(n,[1900,1925,1945,1965,1990],[.18,.05,-.18,-.30,-.05]))
    for n,on,w in PAWS:
        x=burst(r,.14,90,330,.004,.022)+(.45*burst(r,.14,1200,3800,.006,.025) if on=='b' else .30*burst(r,.14,500,1500,.005,.02) if on=='p' else .22*burst(r,.14,700,2400,.010,.03)); T.put(x,n-.3,-30.5+5*(w-1),pan(n),out=2+6*(w-.9))
        if on=='p': T.put(creak(r,r.uniform(.10,.18),r.uniform(60,100),LEATHER),n+1,-38+4*(w-1),pan(n),out=-2)                       # the straps take its weight
        if on=='b': k=int(.22*SR); T.put(band(r.standard_normal(k),900,3300,1)*wander(k,50,int(r.integers(1e6)),0,1)**1.5*np.hanning(k),n,-37,pan(n),out=0)   # straw bends under it
        if on=='s': k=int(.24*SR); T.put(band(r.standard_normal(k),300,1700,1)*wander(k,30,int(r.integers(1e6)),.1,1)*np.hanning(k),n,-37,pan(n),out=0)        # her sleeve
    for n in (1913,1931,1944): T.put(burst(r,.16,1500,4200,.02,.03),n,-39,pan(n),out=0)                    # claws in leather and cloth
    s=.52; k=int(s*SR); u=np.arange(k)/k; f=np.interp(u,[0,.18,.42,1],[520,690,730,470])*(1+.008*wander(k,24,5,-1,1)); src=tone(f,3,tuple((m,1/m**.6) for m in range(1,10)))   # one soft meow: the mouth opens and closes
    o=np.interp(u,[0,.35,.6,1],[0,1,.8,0]); q=lambda a,b:(lambda z:z/rms(z))(band(src,a,b)); m=.8*q(450,820)*(1-.45*o)+.75*q(950,1900)*(.15+o)+.42*q(2100,3500)*o; T.put(room(band(m+.02*r.standard_normal(k),300,4200,1)*np.interp(u,[0,.10,.5,1],[0,1,.85,0])**1.4,.5,.2,7),1939,-30,-.14,out=6)
    k=int(4.6*SR); t=np.arange(k)/SR; b=(t%1.15)/1.15; ph=np.cumsum(np.where(b<.55,25.5,23.)*(1+.04*wander(k,4,6,-1,1)))/SR; x=band(r.standard_normal(k),70,520,1)*(.12+(.5+.5*np.cos(2*np.pi*ph))**4)*np.where(b<.55,np.sin(np.pi*b/.55),.75*np.sin(np.pi*(b-.55)/.45))**.6*np.interp(t,[0,.8,3.6,4.6],[0,1,1,0]); T.put(x,1993,-35,-.08,out=1)   # it has arrived in front of her, and purrs into the wind

def gull(r,n=4,f=1.):                                            # hoarse falling calls
    L=[]
    for i in range(n):
        s=r.uniform(.26,.36)*(1.25 if i==0 else .9); k=int(s*SR); u=np.arange(k)/k; h=f*np.interp(u,[0,.14,.45,1],[720,1020,930,640])*(1+.02*wander(k,55,int(r.integers(1e6)),-1,1)); x=tone(h,int(r.integers(99)),((1,.55),(2,1.),(3,.7),(4,.34),(5,.15)))*(.72+.28*wander(k,130,int(r.integers(1e6)))); L+=[(band(x,600,4200,1)+.10*band(r.standard_normal(k),1400,3800))*np.sin(np.pi*u**.6)**1.3*(1-.10*i),np.zeros(int(r.uniform(.07,.16)*SR))]
    return np.concatenate(L)
def cliff(T,r): T.hover=True; cliff_(T,r); T.hover=False
def cliff_(T,r):                                                 # 1885-2230. She slows down and hangs almost still at the edge (2023-2100); at 2102-2117 she is let go and at full speed at once
    T.bed(wind(T.n,131,95,430,.13,.6),[(735,-90),(1878,-60),(1902,-35.5),(1985,-35),(2030,-37),(2094,-37.5),(2106,-33),(2120,-28.5),(2150,-27.5),(2182,-26.5),(2198,-24.8),(2214,-23.5),(2222,-26),(2240,-36),(2275,-90),(TO,-90)])   # height, then the drop
    rush=T.curve([(735,300),(2096,310),(2120,460),(2185,620),(2214,950),(2226,620),(2260,300),(TO,300)]); i=int((film_second(late(2092))-T.t0)*SR); j=int((film_second(2262)-T.t0)*SR)
    x=sweep(noise(j-i,132,.85),rush[i:j],2.0,14); x*=(.75+.25*wander(j-i,5,133))[:,None]; y=np.zeros((T.n,2)); y[i:j]=x/rms(x); T.y+=y*T.level([(735,-90),(2096,-60),(2106,-38),(2120,-30.5),(2150,-29.5),(2190,-27),(2205,-24.5),(2215,-22.5),(2222,-25),(2238,-35),(2255,-90),(TO,-90)])[:,None]
    T.bed(band(noise(T.n,135,1.),50,190,1)*wander(T.n,.5,136,.5,1)[:,None],[(735,-90),(1890,-62),(1915,-38),(1990,-36.5),(2060,-35),(2140,-33),(2190,-29),(2216,-26),(2232,-31),(2262,-42),(2290,-90),(TO,-90)])                                    # the depth in front of her
    T.bed(sweep(noise(T.n,137,.5),330*2**(.9*wander(T.n,.5,138)*wander(T.n,1.5,139,.6,1)),.8)*(wander(T.n,.55,140)**1.6)[:,None],[(735,-90),(1905,-62),(1950,-43),(2040,-39),(2110,-38),(2160,-36),(2200,-40),(2230,-90),(TO,-90)],.6*wander(T.n,.3,141,-1,1))   # wind over the edge of the rock
    T.bed(band(noise(T.n,145,.95),900,3200,1)*(wander(T.n,1.2,146)**2)[:,None],[(735,-90),(1890,-60),(1912,-41),(2010,-40),(2080,-39),(2125,-46),(2150,-90),(TO,-90)])                                                                            # short grass and thrift on the rim
    centred(T,breath(r,2.6,.93,80,340,150,2.2,2.4),2217,.93,-19,0.,5); centred(T,breath(r,1.3,.45,150,620,240,2.,2.),2113,.45,-24.5,0.,3)                                                                 # over the edge; and the whole fall in one long pull
    for n,p,l in [(2119,.7,-32),(2128,-.85,-31.5),(2139,-.8,-31),(2153,.85,-31),(2168,.9,-30),(2176,-.9,-29),(2185,.95,-27),(2193,-.95,-26.5),(2200,.9,-26),(2207,-1,-25.5)]: s=.42; centred(T,breath(r,s,.5,210,700,300,1.7,2.4),n,.5,l,p*np.linspace(.3,1,int(s*SR)),3)                    # ledges flash past
    k=int(4.1*SR); c=flutter(r,4.1,11.5,190,1500); T.put(c*np.interp(np.arange(k)/k,[0,.14,.78,.89,1],[0,.72,1.,.55,0])**1.5,2103,-27,np.interp(np.arange(k)/k,[0,1],[-.12,.12])+.10*wander(k,5,9,-1,1),out=1)      # her dress beats
    swells(r,T,[(735,-90),(1880,-62),(1905,-38),(1990,-35.5),(2060,-33.5),(2120,-32),(2170,-30),(2200,-27),(2216,-27.5),(2250,-33),(2290,-90),(TO,-90)],3)
    T.bed(band(noise(T.n,134,.5),450,3200,1),[(735,-90),(2060,-62),(2100,-44),(2180,-37),(2205,-35),(2224,-28),(2236,-24),(2246,-27.5),(2262,-41),(2285,-90),(TO,-90)],T.curve([(735,.2),(2110,.25),(2205,.1),(2224,-.45),(2240,-.9),(TO,-.9)]))    # the waterfall, close on her left at 2236
    for at,p,l in [(1970,-.5,-35),(1974,.5,-36)]:                 # puffins whirr off
        x=np.zeros(int(1.3*SR))
        for q in range(7): w=flutter(r,.7,r.uniform(13,17),240,1500); w*=np.hanning(len(w)); i=int(r.uniform(0,.5)*SR); x[i:i+len(w)]+=w
        T.put(far(x,40),at,l,p,out=1)
    for n,k,p,l,d in [(2008,4,.6,-40,90),(2050,3,-.45,-39,70),(2066,5,.2,-37,60),(2082,3,.65,-39,70),(2128,4,-.6,-39,60),(2164,3,.7,-38,45),(1925,3,.7,-42,150),(1986,4,-.75,-40,110),(2030,3,.8,-39,80),(2098,4,.1,-37,55),(2112,3,-.8,-37,50),(2146,4,.5,-36,45),(2250,3,.65,-35,15),(2292,4,-.6,-37,25),(2350,3,.5,-37,30),(2384,3,-.5,-39,60)]: T.put(room(place(far(gull(r,k,r.uniform(.9,1.12)),d),p),1.8,.9 if n<2200 else .25,int(r.integers(99)),500,3500),n,l,out=2.5-d/40)

def bay(T,r):                                                    # 2216-2430
    s=1.5; centred(T,breath(r,s,.42,70,190,85,1.8,1.6),2221,.42,-22.5,0.,4)                                # she pulls out: a low whoosh
    centred(T,breath(r,1.2,.35,400,1300,700,2.4,1.6),2231,.35,-28,0.,2)                                    # the water is pressed apart
    T.bed(wind(T.n,141,120,520,.14,.45),[(735,-90),(2215,-60),(2240,-34),(2335,-34),(2362,-36),(2430,-36)])
    z=band(noise(T.n,142,.8),600,3600,1)*(.45+.55*wander(T.n,9,143)*wander(T.n,1.7,144,.5,1))[:,None]; T.bed(z,[(735,-90),(2226,-60),(2236,-33),(2262,-34.5),(2318,-34),(2398,-34),(2424,-41),(2430,-46)],T.curve([(735,0),(2240,-.25),(2260,-.45),(2335,-.4),(2372,-.3),(2396,-.2),(2420,-.45)]))   # her trail of foam, until she is at the ships
    T.bed(murmur(T,bubbles,631,130,380,2600),[(735,-90),(2224,-60),(2236,-33),(2262,-35),(2335,-34.5),(2398,-35),(2424,-43),(2430,-48)],-.15)                                                                                                    # the water right under the broom: it runs, gurgles, closes again
    T.bed(band(noise(T.n,147,.9),70,330,1)*(.25+wander(T.n,1.1,148)**2)[:,None],[(735,-90),(2224,-60),(2242,-31),(2335,-31),(2395,-32),(2430,-38)])                                                                                          # the bay itself, long and slow
    for n in np.cumsum(r.uniform(4.,10.,34))+2230:                    # small waves strike under her, each a slap and a run of drops
        if n<2412: k=int(r.uniform(.22,.4)*SR); p=r.uniform(-.7,.6); T.put(band(r.standard_normal(k),180,1100,1)*env(k,.018,.07)+.55*band(r.standard_normal(k),900,3000,1)*env(k,.05,.09)*wander(k,40,int(r.integers(1e6)),.1,1),n,-31.5+r.uniform(-4,2),p,out=r.uniform(-2,3))
    ship=band(noise(T.n,149,.2),38,125,2)*(.72+.28*np.sin(2*np.pi*1.9*np.arange(T.n)/SR+2*wander(T.n,.6,150)))[:,None]; T.bed(ship,[(735,-90),(2225,-62),(2250,-48),(2335,-42),(2400,-38),(2430,-38)],.2)                                          # the liner, far off: only the slow turning of great engines
    centred(T,band(r.standard_normal(int(1.2*SR)),700,3800,1)*wander(int(1.2*SR),35,77,.1,1)*env(int(1.2*SR),.10,.32),2233,.12,-24,0.,3)                                                                                                             # the spray she tears up falls back
    for n in np.arange(2238,2418,4.): T.put(burst(r,.10,900,3600,.003,.016),n+r.uniform(-1.8,1.8),-36+r.uniform(-4,3),r.uniform(-.7,.7),out=r.uniform(-7,1))        # drops
    swells(r,T,[(735,-90),(2262,-60),(2300,-42),(2336,-33),(2352,-31),(2368,-36),(2430,-38)],5,(2.2,3.8),140,1700,(-.6,.6))
    centred(T,breath(r,1.9,.38,260,900,1500,2.4,1.5),2366,.38,-31,np.linspace(-.35,-.85,int(1.9*SR)),2)   # surf at the foot of the wall on her left

def make():
    T=Land(FROM,TO,1.); r=np.random.default_rng(735)
    for f in (flight,treetops,wood,field,cat,cliff,bay): f(T,r)
    T.settle()
    T.y*=(np.sin(np.pi/2*T.curve([(735,0),(765,1)]))*np.cos(np.pi/2*T.curve([(2400,0),(2430,1)]))*T.level([(735,4),(790,5),(835,6),(880,5),(1140,4.5),(1165,1.5),(1212,1.5),(1505,4),(2080,4),(2150,2),(2205,1.5),(2240,3.5),(2290,6),(2370,6),(2400,5)]))[:,None]; return T
