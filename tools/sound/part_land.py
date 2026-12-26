"""part_land.py - over the treetops, through the glowing wood, green field and flower hill, the climb of the cat, the drop off the cliff and the way low over the bay (pictures 735-2400).

Read out of the film: TRUNKS measured in the pictures 920-1164 (the edge of the picture goes dark, then light again), those before by eye; PAWS from 28c_cat_climb.js (the picture in which each paw comes down);
birds from 38l_e_topbirds.js and 34f_birds.js; the drop and the water from 34_dive_fx.js. The bright curtain at 1051 is hanging moss, no water.
"""
import numpy as np
from kit import *
FROM,TO=735,2400
# picture, side (-1 left, 1 right), strength
TRUNKS=[(845,1,.5),(872,-1,.55),(900,1,.7),(908,-1,.6),(932,1,.6),(942,1,1.),(955,-1,1.),(959,1,.45),(985,1,.4),(988,-1,1.),(998,1,.75),(1010,1,.5),(1015,-1,.7),(1022,1,.8),(1026,-1,.5),(1032,1,.6),(1043,1,.55),(1064,-1,.7),(1069,1,.4),(1078,-1,.8),(1079,1,.6),(1087,1,.55),(1089,-1,.7),
 (1095,1,.85),(1101,-1,.6),(1110,1,.8),(1113,-1,.95),(1116,1,.6),(1122,-1,.5),(1125,1,.95),(1131,-1,.6),(1147,-1,.95),(1150,1,1.),(1157,-1,.45)]
# picture, what it steps on: broom, pack (straps and leather), sleeve; weight
PAWS=[(1902.5,'b',.8),(1905.5,'b',.8),(1906.5,'b',.9),(1911,'b',.9),(1914.5,'p',1.),(1918.5,'p',.8),(1919,'p',1.),(1923,'p',.8),(1926,'p',.9),(1930.5,'p',.9),(1931.5,'p',.9),(1935.5,'p',.8),(1936.5,'p',.9),(1943.5,'p',.8),(1947.5,'p',.8),(1950.5,'s',.9),(1955,'s',.8),(1956,'p',.7),(1959.5,'p',.7),
 (1961.5,'s',.8),(1966,'s',.8),(1968.5,'s',.7),(1972.5,'s',.7),(1979,'b',.8),(1980.5,'s',.7),(1982.5,'b',.8),(1984.5,'b',.8),(1987.5,'b',.8),(1990,'b',1.)]

def burst(r,s,a,b,attack,decay,order=2): n=int(s*SR); return band(r.standard_normal(n),a,b,order)*env(n,attack,decay)
def breath(r,s,peak,f0,f1,f2,width=1.4,power=2.):              # air that comes and goes; its colour goes from f0 over f1 (at the peak) to f2
    n=int(s*SR); u=np.arange(n)/n; e=np.sin(np.clip(np.where(u<peak,u/peak,(1-u)/(1-peak)),0,1)*np.pi/2)**power; return sweep(r.standard_normal(n),np.exp(np.interp(u,[0,peak,1],np.log([f0,f1,f2]))),width)*e
def centred(T,x,n,peak,level,pan=0.): T.put(x,n-peak*len(x)/SR*FPS,level,pan)     # its loudest moment lies on picture n
def flutter(r,s,hz,a,b,depth=.9):                              # cloth or wings: beats of air, never quite even
    n=int(s*SR); t=np.arange(n)/SR; ph=np.cumsum(hz*(1+.22*wander(n,3.,int(r.integers(1e6)),-1,1)))/SR; e=(.5+.5*np.sin(2*np.pi*ph))**3; return band(r.standard_normal(n),a,b)*(1-depth+depth*e)
def far(x,d): return band(x,0,float(np.clip(9000/(1+d/40.),700,12000)),1)

def treetops(T,r):                                              # 735-840: firs rush past below, she sinks between them
    T.bed(band(noise(T.n,101,.85),500,3400,1)*(.55+.45*wander(T.n,7,102))[:,None],[(735,-35),(762,-31),(790,-29.5),(808,-33),(828,-42),(850,-56),(870,-90),(TO,-90)])
    T.bed(band(noise(T.n,103,.6),90,420),[(735,-33),(785,-31),(815,-37),(850,-50),(880,-90),(TO,-90)])
    for n,p,l in [(746,-.5,-31),(757,.6,-31),(766,-.7,-29),(775,.55,-28),(782,-.75,-26.5),(788,.8,-26),(794,-.85,-25.5),(799,.8,-26),(806,-.6,-29),(815,.6,-31),(826,-.5,-33)]:   # single tops, then needles on both sides
        s=r.uniform(.42,.6); centred(T,breath(r,s,.5,500,1500,650,2.2),n,.5,l,np.linspace(p*.3,p*1.05,int(s*SR)))
    for at,p0,p1,l in [(751,-.35,-.95,-36),(754,.3,.95,-37)]:                    # the pigeons burst out of the crowns
        x=np.zeros(int(1.5*SR))
        for k in range(9): w=flutter(r,r.uniform(.7,1.2),r.uniform(8,11),260,1900); w*=np.exp(-np.arange(len(w))/SR/.45); i=int(r.uniform(0,.25)*SR); x[i:i+len(w)]+=w
        T.put(x,at,l,np.linspace(p0,p1,len(x)))

def note(r,f0,f1,s,breathy=.12,parts=((1,1.),(2,.10),(3,.03))):  # one gliding note of a bird, soft at both ends
    k=int(s*SR); u=np.arange(k)/k; f=f0*(f1/f0)**u*(1+.006*wander(k,50,int(r.integers(1e6)),-1,1)); return (tone(f,int(r.integers(1e6)),parts)+breathy*band(r.standard_normal(k),f0*.7,min(f0*1.8,15000)))*np.sin(np.pi*u**.75)**1.6
def wood(T,r):                                                   # 815-1160: hollow and quiet, birds far in, trunks
    T.bed(room(band(noise(T.n,111,1.),110,520),1.4,1.,112,120,1600)[:T.n]*(.6+.4*wander(T.n,.6,113))[:,None],[(735,-90),(800,-52),(835,-40),(905,-39.5),(935,-38),(1040,-37.5),(1110,-37.5),(1142,-42),(1165,-60),(1180,-90),(TO,-90)])
    T.bed(band(noise(T.n,114,.9),1500,4200,1)*(wander(T.n,1.1,115)**2)[:,None],[(735,-90),(810,-54),(845,-46),(930,-44),(1040,-44),(1130,-42),(1160,-60),(1175,-90),(TO,-90)])       # leaves
    def thrush(p):
        L=[]
        for _ in range(int(r.integers(3,5))): f=1750*2**(r.choice([0,2,4,7,9])/12); L+=[note(r,f,f*r.choice([.84,.88,1.13,1.18]),r.uniform(.10,.19),.2),np.zeros(int(r.uniform(.06,.14)*SR))]
        return room(place(np.concatenate(L),p),2.2,1.8,int(r.integers(99)),400,3800)
    def dove(p):
        L=[]
        for s,g in ((.22,.7),(.42,1.),(.30,.8)): L+=[note(r,455,430,s,.05,((1,1.),(2,.06)))*g,np.zeros(int(.09*SR))]
        return room(place(np.concatenate(L),p),2.4,2.,int(r.integers(99)),200,2000)
    for n,k,p,l in [(832,thrush,-.6,-38),(862,dove,.55,-39),(893,thrush,.7,-40),(925,dove,-.5,-41),(962,thrush,.35,-41),(1008,dove,-.6,-41),(1036,thrush,-.3,-42),(1085,thrush,.5,-42)]: T.put(k(p),n,l)
    for n,sd,w in TRUNKS:                                          # a dark wall takes the air away for a moment and gives it back
        s=.62-.20*w; x=breath(r,s,.46,170,430+260*w,210,1.5,2.4)+.30*breath(r,s,.50,600,1500,700,1.4,3.)
        centred(T,x,n,.47,-37+9.5*w,sd*np.linspace(.15,.98,int(s*SR)))
    for n,p,l in [(937,.75,-33),(979,.1,-34),(1006,.85,-34),(1072,-.6,-37)]:   # leaves brush by
        x=band(r.standard_normal(int(.4*SR)),1300,4800)*wander(int(.4*SR),38,int(r.integers(1e6)),0,1)**2*np.hanning(int(.4*SR)); centred(T,x,n,.5,l,p)
    s=.95; k=int(s*SR)                                             # 1051: through the curtain of moss, over her on both sides
    for p,d in ((-.8,-.4),(.8,.5),(0,0)): x=band(r.standard_normal(k),700,4200,1)*(.25+wander(k,30,int(r.integers(1e6)))**2)*np.hanning(k)**1.5; centred(T,x,1050.5+d,.5,-28.5,p)
    centred(T,breath(r,s,.5,140,330,160,1.5),1050.5,.5,-30)
    for n in np.arange(948,1100,6.5):                               # petals: the softest touch of air, hardly there
        x=breath(r,.32,.4,1100,2300,1500,1.,2.5); centred(T,x,n+r.uniform(-2.5,2.5),.4,-45+r.uniform(-2,2),r.uniform(-.85,.85))

def lark(r,s):                                                   # a song that never stops: hurried short glides, blown soft by the distance
    L=[]; n=0; bank=[(r.uniform(2300,3900),r.choice([r.uniform(.76,.90),r.uniform(1.11,1.30)]),r.uniform(.035,.085)) for _ in range(9)]
    while n<s*SR:
        f,q,d=bank[int(r.integers(9))]
        for _ in range(int(r.integers(2,6))): x=note(r,f*r.uniform(.985,1.015),f*q,d,.16)*r.uniform(.5,1); g=np.zeros(int(r.uniform(.012,.035)*SR)); L+=[x,g]; n+=len(x)+len(g)
    x=np.concatenate(L); return x*wander(len(x),1.2,int(r.integers(1e6)),.35,1)*np.sin(np.pi*np.arange(len(x))/len(x))**.6
def bee(r,s,f=205.):                                             # past the ear: a soft hum that bends
    n=int(s*SR); l,q,p=passby(n,s*.5,1.3,5.5); h=f*q**2.5*(1+.03*wander(n,6,int(r.integers(1e6)),-1,1)); x=band(tone(h,1,((1,1.),(2,.7),(3,.45),(4,.28),(5,.16),(6,.09))),120,1500,1)*(.7+.3*wander(n,22,int(r.integers(1e6)))); return x*l**1.3*np.hanning(n)**.5,p
def field(T,r):                                                  # 1142-1890
    x=wind(T.n,121,130,560,.16,.55); T.bed(x,[(735,-90),(1125,-60),(1152,-34),(1250,-34),(1500,-34),(1640,-34.5),(1720,-32.5),(1800,-34),(1870,-35),(1905,-39),(1935,-90),(TO,-90)])
    g=band(noise(T.n,122,.9),1100,4000,1)*(.30+wander(T.n,.8,123)*wander(T.n,6.,124,.4,1))[:,None]                    # blades under her, louder where she is lowest and on the steep bank
    T.bed(g,[(735,-90),(1135,-60),(1156,-38),(1180,-40),(1275,-37.5),(1300,-40),(1345,-37),(1400,-40),(1485,-36.5),(1530,-39.5),(1640,-41),(1722,-35.5),(1760,-40),(1845,-38),(1882,-42),(1897,-60),(1910,-90),(TO,-90)])
    centred(T,breath(r,1.1,.45,200,700,320,2.),1153,.45,-27)       # out of the wood: it opens
    for n,s,p,l in [(1172,6.2,.45,-41),(1360,5.5,-.55,-42),(1528,6.0,.35,-41.5),(1735,4.6,-.4,-42)]: T.put(far(room(place(lark(r,s),p),1.0,.9,int(r.integers(99)),700,5000),60),n,l)
    for n,p,l in [(1232,-1,-37),(1322,1,-38),(1447,-1,-37.5),(1592,1,-36.5),(1668,-1,-36),(1758,1,-38)]: x,q=bee(r,1.5,r.uniform(185,225)); centred(T,x,n,.5,l,q*p)
    for n,p,l in [(1196,.7,-46),(1262,-.7,-46),(1300,.6,-47),(1415,-.6,-46),(1470,.75,-46),(1562,-.7,-46),(1625,.7,-45),(1700,-.65,-46),(1780,.6,-47)]:   # grasshoppers: dry strokes, not a tone
        L=[]
        for i in range(int(r.integers(5,9))): k=int(.085*SR); u=np.arange(k)/SR; L+=[band(r.standard_normal(k),4200,8200)*(np.sin(2*np.pi*27*u)**2)**2*np.hanning(k),np.zeros(int(.045*SR))]
        T.put(np.concatenate(L)*1.,n,l,p)
    for n,p in [(1285,-.6),(1345,-.7),(1487,-.75),(1722,.8),(1843,-.7)]: s=.9; centred(T,breath(r,s,.5,260,620,300,1.8),n,.5,-31,np.linspace(p*.2,p,int(s*SR)))   # she leans into a bend

def swells(r,T,points,seed,gap=(3.2,5.4),lo=110,hi=1300,pan=(-.4,.5)):   # surf far below: one wave after the other, each breaks and runs out
    y=np.zeros((T.n,2)); t=0.
    while t<T.len:
        s=r.uniform(3.4,5.); n=int(s*SR); u=np.arange(n)/n; x=sweep(r.standard_normal(n),np.interp(u,[0,.28,1],[lo*1.6,hi*.55,hi*.8]),2.6,8)*np.interp(u,[0,.26,.36,1],[0,1,.8,0])**1.6; i=int(t*SR); m=min(n,T.n-i); y[i:i+m]+=place(x[:m],r.uniform(*pan)); t+=r.uniform(*gap)
    k=int(8*SR); e=np.sqrt(np.convolve((y**2).mean(1)[::441],np.ones(k//441)/(k//441),'same'))+1e-9; T.y+=y/np.interp(np.arange(T.n),np.arange(len(e))*441,e)[:,None]*T.level(points)[:,None]
def cat(T,r):                                                    # 1888-1995
    pan=lambda n:float(np.interp(n,[1900,1925,1945,1965,1990],[.18,.05,-.18,-.30,-.05]))
    for n,on,w in PAWS:
        x=burst(r,.14,90,330,.004,.022)+(.45*burst(r,.14,1200,3800,.006,.025) if on=='b' else .30*burst(r,.14,500,1500,.005,.02) if on=='p' else .22*burst(r,.14,700,2400,.010,.03)); T.put(x,n-.3,-34+5*(w-1),pan(n))
    for n in (1913,1931,1944): T.put(burst(r,.16,1500,4200,.02,.03),n,-43,pan(n))                    # claws in leather and cloth
    s=.52; k=int(s*SR); u=np.arange(k)/k; f=np.interp(u,[0,.18,.42,1],[520,690,730,470])*(1+.008*wander(k,24,5,-1,1)); src=tone(f,3,tuple((m,1/m**.6) for m in range(1,10)))   # one soft meow: the mouth opens and closes
    o=np.interp(u,[0,.35,.6,1],[0,1,.8,0]); q=lambda a,b:(lambda z:z/rms(z))(band(src,a,b)); m=.8*q(450,820)*(1-.45*o)+.75*q(950,1900)*(.15+o)+.42*q(2100,3500)*o; T.put(room(band(m+.02*r.standard_normal(k),300,4200,1)*np.interp(u,[0,.10,.5,1],[0,1,.85,0])**1.4,.5,.2,7),1939,-32,-.14)

def gull(r,n=4,f=1.):                                            # hoarse falling calls
    L=[]
    for i in range(n):
        s=r.uniform(.26,.36)*(1.25 if i==0 else .9); k=int(s*SR); u=np.arange(k)/k; h=f*np.interp(u,[0,.14,.45,1],[720,1020,930,640])*(1+.02*wander(k,55,int(r.integers(1e6)),-1,1)); x=tone(h,int(r.integers(99)),((1,.55),(2,1.),(3,.7),(4,.34),(5,.15)))*(.72+.28*wander(k,130,int(r.integers(1e6)))); L+=[(band(x,600,4200,1)+.10*band(r.standard_normal(k),1400,3800))*np.sin(np.pi*u**.6)**1.3*(1-.10*i),np.zeros(int(r.uniform(.07,.16)*SR))]
    return np.concatenate(L)
def cliff(T,r):                                                  # 1885-2230
    T.bed(wind(T.n,131,95,430,.13,.6),[(735,-90),(1878,-60),(1902,-35.5),(1985,-35),(2060,-34),(2110,-33),(2150,-31),(2182,-28),(2198,-25),(2214,-23.5),(2222,-26),(2240,-36),(2275,-90),(TO,-90)])   # height, then the drop
    rush=T.curve([(735,300),(2150,330),(2185,480),(2214,950),(2226,620),(2260,300),(TO,300)]); i=int((film_second(2140)-T.t0)*SR); j=int((film_second(2262)-T.t0)*SR)
    x=sweep(noise(j-i,132,.85),rush[i:j],2.0,14); x*=(.75+.25*wander(j-i,5,133))[:,None]; y=np.zeros((T.n,2)); y[i:j]=x/rms(x); T.y+=y*T.level([(735,-90),(2148,-60),(2172,-36),(2190,-29),(2205,-24.5),(2215,-22.5),(2222,-25),(2238,-35),(2255,-90),(TO,-90)])[:,None]
    k=int(3.0*SR); c=flutter(r,3.0,11.5,190,1500); T.put(c*np.interp(np.arange(k)/k,[0,.35,.72,.86,1],[0,.35,1.,.55,0])**1.5,2146,-27,np.interp(np.arange(k)/k,[0,1],[-.12,.12])+.10*wander(k,5,9,-1,1))      # her dress beats
    swells(r,T,[(735,-90),(1880,-62),(1905,-43),(1990,-41),(2060,-39),(2120,-37),(2170,-34),(2200,-30),(2216,-31),(2250,-38),(2290,-90),(TO,-90)],3)
    T.bed(band(noise(T.n,134,.5),450,3200,1),[(735,-90),(2085,-62),(2120,-47),(2180,-41),(2205,-41),(2224,-33),(2236,-28.5),(2246,-32),(2262,-45),(2285,-90),(TO,-90)],T.curve([(735,.2),(2110,.25),(2205,.1),(2224,-.45),(2240,-.9),(TO,-.9)]))    # the waterfall, close on her left at 2236
    for at,p,l in [(1970,-.5,-39),(1974,.5,-40)]:                 # puffins whirr off
        x=np.zeros(int(1.3*SR))
        for q in range(7): w=flutter(r,.7,r.uniform(13,17),240,1500); w*=np.hanning(len(w)); i=int(r.uniform(0,.5)*SR); x[i:i+len(w)]+=w
        T.put(far(x,40),at,l,p)
    for n,k,p,l,d in [(2008,4,.6,-40,90),(2050,3,-.45,-39,70),(2066,5,.2,-37,60),(2082,3,.65,-39,70),(2128,4,-.6,-39,60),(2164,3,.7,-38,45),(2250,3,.65,-35,15),(2292,4,-.6,-37,25),(2350,3,.5,-37,30),(2384,3,-.5,-39,60)]: T.put(room(place(far(gull(r,k,r.uniform(.9,1.12)),d),p),1.8,.9 if n<2200 else .25,int(r.integers(99)),500,3500),n,l)

def bay(T,r):                                                    # 2216-2430
    s=1.5; centred(T,breath(r,s,.42,70,190,85,1.8,1.6),2221,.42,-22.5)                                # she pulls out: a low whoosh
    centred(T,breath(r,1.2,.35,400,1300,700,2.4,1.6),2231,.35,-28)                                    # the water is pressed apart
    T.bed(wind(T.n,141,120,520,.14,.45),[(735,-90),(2215,-60),(2240,-34),(2335,-34),(2362,-36),(2430,-36)])
    z=band(noise(T.n,142,.8),600,3600,1)*(.45+.55*wander(T.n,9,143)*wander(T.n,1.7,144,.5,1))[:,None]; T.bed(z,[(735,-90),(2226,-60),(2236,-33),(2262,-34.5),(2318,-34),(2332,-39),(2342,-60),(2355,-90),(TO,-90)],T.curve([(735,0),(2240,-.25),(2260,-.45),(2285,-.15),(2310,.1),(2330,.2),(TO,.2)]))   # her trail of foam
    for n in np.arange(2238,2330,4.): T.put(burst(r,.10,900,3600,.003,.016),n+r.uniform(-1.8,1.8),-41+r.uniform(-4,3),r.uniform(-.7,.7))        # drops
    swells(r,T,[(735,-90),(2262,-60),(2300,-42),(2336,-33),(2352,-31),(2368,-36),(2430,-38)],5,(2.2,3.8),140,1700,(-.6,.6))
    centred(T,breath(r,1.9,.38,260,900,1500,2.4,1.5),2349,.38,-27,np.linspace(.05,.55,int(1.9*SR)))     # surf at the foot of the rock, it slides away below
    centred(T,breath(r,.8,.5,140,330,160,1.6),2352,.5,-30,.15)
    x=burst(r,.9,250,1500,.012,.16)+.6*burst(r,.9,1200,4200,.03,.22); T.put(far(x,18),2388,-33,.45)     # a gannet hits the sea

def make():
    T=Track(FROM,TO,1.); r=np.random.default_rng(735)
    for f in (treetops,wood,field,cat,cliff,bay): f(T,r)
    T.y*=(np.sin(np.pi/2*T.curve([(735,0),(765,1)]))*np.cos(np.pi/2*T.curve([(2400,0),(2430,1)]))*T.level([(765,0),(830,3.5),(2080,3.5),(2150,.5),(2240,.5),(2290,2.5)]))[:,None]; return T
