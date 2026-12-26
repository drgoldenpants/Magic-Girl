#!/usr/bin/env python3
"""part_sea.py - open sea, the ships, the storm and the climb out of it (pictures 2400 to 3180).

The tables are read out of the film itself: where each ship is (37_ships.js, 38n*), how high she flies over the water, how much fresh foam lies left and right of her (68g_storm_sea.js),
the strikes (STRIKES in 68d_storm_front.js, BOLT in 68h_climb.js), the rain (RAINX.amt in 68h_rain.js). Right is +, distances in metres."""
import numpy as np
from scipy.signal import fftconvolve
from kit import *
FROM,TO=2400,3180
# (picture, metres to the nearest place of the ship, its side, metres to the bow, its side)
LINER=[(2404,225,0.24,575,0.16),(2420,176,0.27,525,0.15),(2436,126,0.36,473,0.16),(2452,80,0.58,420,0.17),(2468,52,0.98,367,0.19),(2484,53,1.0,315,0.22),(2500,54,1.0,264,0.25),(2516,55,1.0,213,0.29),(2532,55,1.0,164,0.33),(2548,55,1.0,117,0.45),(2564,54,1.0,76,0.72),(2580,55,1.0,57,1.0),(2596,76,0.69,79,0.68),(2612,118,0.43,121,0.43),(2628,166,0.29,168,0.29),(2644,215,0.2,217,0.2),(2660,265,0.13,266,0.13),(2676,312,0.09,313,0.09),(2692,361,0.07,361,0.07),(2708,413,0.05,413,0.05),(2724,466,0.04,466,0.04),(2740,519,0.03,519,0.03),(2756,571,0.03,571,0.03)]
BOX=[(2404,771,0.41,824,0.05),(2420,722,0.38,772,0.02),(2436,671,0.37,718,0.01),(2452,620,0.36,663,0.01),(2468,568,0.35,608,0.0),(2484,516,0.35,553,-0.01),(2500,465,0.34,499,-0.02),(2516,414,0.32,446,-0.05),(2532,363,0.3,392,-0.09),(2548,311,0.28,340,-0.13),(2564,261,0.28,288,-0.16),(2580,210,0.29,237,-0.21),(2596,162,0.31,189,-0.27),(2612,118,0.35,146,-0.38),(2628,82,0.41,109,-0.59),(2644,63,0.78,86,-0.92),(2660,71,-0.45,83,-0.93),(2676,99,-0.46,103,-0.61),(2692,138,-0.38,139,-0.39),(2708,187,-0.29,188,-0.29),(2724,240,-0.23,240,-0.23),(2740,293,-0.2,293,-0.2),(2756,346,-0.17,346,-0.17)]
TUG=[(2420,881,0.08,893,0.04),(2428,854,0.07,866,0.03),(2436,827,0.07,839,0.03),(2444,799,0.07,811,0.03),(2452,771,0.07,783,0.03),(2460,744,0.07,756,0.02),(2468,716,0.07,728,0.02),(2476,689,0.07,701,0.02),(2484,662,0.06,674,0.02),(2492,634,0.06,646,0.01),(2500,607,0.06,619,0.01),(2508,580,0.05,592,0.0),(2516,553,0.04,565,-0.02),(2524,527,0.03,539,-0.03),(2532,500,0.01,512,-0.05),(2540,473,0.0,485,-0.07),(2548,447,-0.01,459,-0.08),(2556,420,-0.01,433,-0.09),(2564,394,-0.01,407,-0.09),(2572,368,-0.02,381,-0.1),(2580,342,-0.02,355,-0.11),(2588,317,-0.01,330,-0.12),(2596,291,-0.01,305,-0.13),(2604,267,-0.01,281,-0.14),(2612,243,0.0,257,-0.15),(2620,219,0.0,234,-0.16),(2628,196,0.01,211,-0.17),(2636,173,0.03,188,-0.18),(2644,149,0.05,165,-0.18),(2652,126,0.07,142,-0.19),(2660,103,0.11,119,-0.21),(2668,79,0.16,95,-0.26),(2676,57,0.27,72,-0.35),(2684,38,0.21,51,-0.62),(2692,33,-0.56,40,-0.97),(2700,46,-0.47,49,-0.52),(2708,68,-0.33,69,-0.33),(2716,94,-0.24,94,-0.24),(2724,120,-0.19,121,-0.19),(2732,147,-0.16,147,-0.16),(2740,174,-0.14,174,-0.14),(2748,201,-0.12,201,-0.12),(2756,227,-0.11,227,-0.11),(2764,234,-0.11,234,-0.11)]
TANKER=[(2452,883,-0.21,904,0.0),(2468,829,-0.22,848,-0.01),(2484,775,-0.22,793,-0.01),(2500,722,-0.23,738,-0.02),(2516,670,-0.26,684,-0.05),(2532,618,-0.29,631,-0.08),(2548,567,-0.3,577,-0.11),(2564,516,-0.31,525,-0.13),(2580,466,-0.31,473,-0.14),(2596,417,-0.31,422,-0.15),(2612,369,-0.31,373,-0.16),(2628,322,-0.29,325,-0.16),(2644,273,-0.24,276,-0.15),(2660,222,-0.19,224,-0.14),(2676,168,-0.16,170,-0.15),(2692,113,-0.2,114,-0.2),(2700,85,-0.27,86,-0.27),(2708,58,-0.39,59,-0.39),(2716,33,-0.67,35,-0.67),(2724,22,-0.99,24,-0.99),(2732,38,-0.57,38,-0.57),(2740,62,-0.35,62,-0.35),(2748,88,-0.25,88,-0.25),(2756,114,-0.2,115,-0.2),(2764,121,-0.18,121,-0.18)]
OVER=[(2404,32),(2420,32),(2436,31),(2452,31),(2468,31),(2484,29),(2500,25),(2516,19),(2532,16),(2548,15),(2564,17),(2580,22),(2596,32),(2612,46),(2628,59),(2644,68),(2660,67),(2676,54),(2690,26.1),(2695,22.3),(2700,18.1),(2705,15.3),(2710,13.3),(2715,10.8),(2720,8.3),(2725,8.4),(2730,10.9),(2735,13.2),(2740,8.4),(2745,3.5),(2750,9.2),(2755,9.8),(2760,8.6),(2765,9),(2770,8.5),(2775,8),(2780,7.4),(2785,6.5),(2790,4.1),(2795,7),(2800,8.5),(2805,7.4),(2810,8.6),(2815,6.3),(2820,3.7),(2825,7.3),(2830,10.9),(2835,13.3),(2840,16.6),(2845,8.8),(2850,8.6),(2855,16.2),(2860,13.8),(2865,9.9),(2870,8.5),(2875,13.5),(2880,9.1),(2885,4.6),(2890,6),(2895,6.1),(2900,9),(2905,8),(2910,6.8),(2915,3.9),(2920,4.8),(2925,5.1),(2930,5.7),(2935,5.6),(2940,4.7),(2945,11.3),(2950,16.4),(2955,11.5),(2960,3.4),(2965,8),(2970,9.2),(2975,10.9),(2980,9.9)]
FOAM=[(2715,0,0),(2720,0,0),(2725,0.02,0.01),(2730,0.03,0.02),(2735,0.05,0.05),(2740,0.14,0.18),(2745,0.18,0.32),(2750,0.18,0.17),(2755,0.25,0.12),(2760,0.24,0.13),(2765,0.12,0.06),(2770,0.09,0.05),(2775,0.11,0.05),(2780,0.15,0.05),(2785,0.23,0.06),(2790,0.31,0.07),(2795,0.38,0.08),(2800,0.31,0.07),(2805,0.22,0.06),(2810,0.1,0.04),(2815,0.08,0.03),(2820,0.09,0.03),(2825,0.11,0.05),(2830,0.12,0.07),(2835,0.14,0.07),(2840,0.15,0.04),(2845,0.11,0.03),(2850,0.11,0.04),(2855,0.16,0.07),(2860,0.23,0.11),(2865,0.21,0.22),(2870,0.25,0.51),(2875,0.33,0.43),(2880,0.77,0.58),(2885,0.67,0.94),(2890,0.18,0.58),(2895,0.06,0.29),(2900,0.03,0.13),(2905,0.01,0.01),(2910,0.0,0.01),(2915,0.03,0.03),(2920,0.05,0.04),(2925,0.07,0.05),(2930,0.09,0.07),(2935,0.15,0.12),(2940,0.32,0.27),(2945,0.41,0.35),(2950,0.16,0.14),(2955,0.07,0.08),(2960,0.07,0.05),(2965,0.08,0.05),(2970,0.07,0.08),(2975,0.1,0.18),(2980,0.21,0.41),(2985,0.46,0.64),(2990,0.24,0.27),(2995,0.07,0.13)]
# (picture, side, km away, km high, light, [pictures after the first stroke, light])
STRIKES=[(2446,-.30,24,3,.7,[(0,1),(9,.7)]),(2498,.42,18,3,.75,[(0,.6),(3.5,1)]),(2542,.3,14.5,3.8,.7,[(0,1),(4.6,.55)]),(2613,-.34,11,1.25,.95,[(0,1),(3.6,.5),(6.6,.8)]),(2655,.05,8.8,3.3,.8,[(0,1),(4.4,.6)]),
 (2695,.86,5.4,3.6,.95,[(0,1),(3,.7),(7.4,.5)]),(2740,-.45,3,2.3,1,[(0,1),(3.4,.6),(6.4,.8),(10.4,.4)]),(2783,-.25,2.6,2.6,.8,[(0,1),(4.6,.7)]),(2818,-.95,2.5,2,1,[(0,1),(3.3,.65),(7,.75)]),(2850,.07,3.6,2.4,.8,[(0,1),(4,.6)]),(2888,-.5,6,3,.5,[(0,.7),(4.4,1)])]
def late(km): return .9*(km/2.5)**.6                           # seconds from the flash to its thunder. In truth 2.9 a kilometre: that of 2740 would come when she is in the cloud, those of the far ones never. Drawn together, but the farther the later
def smooth(points,k,n0=FROM,n1=TO,w=6.):                       # column k of a table, drawn soft -> points for curve()
    n=np.arange(n0,n1+1.); v=np.interp(n,[p[0] for p in points],[p[k] for p in points]); g=np.exp(-.5*(np.arange(-20,21)/w)**2); v=np.convolve(np.pad(v,20,'edge'),g/g.sum(),'valid'); return list(zip(n,v))
def near(points,k,ref,top,floor=-70.,fall=1.):                 # loudness by distance: top dB at ref metres
    return [(n,max(floor,top-20*fall*np.log10(max(d,ref)/ref))) for n,d in smooth(points,k)]
def swell(n,seed,hz): return .45+.55*wander(n,hz,seed)*2*wander(n,hz*2.7,seed+1,.5,1)
def thunder(seed,side,km,high,strokes,crack=0.,dull=1.):       # the sound of a lightning channel: every short piece of it sends a small pressure wave that arrives when its way is done; crooked, so it claps, rolls and dies away
    r=np.random.default_rng(seed); K=900; run=min(9.,4.5+km*.35); m=int(r.integers(4,7)); P=[]
    def path(p,d,l,k):                                         # a crooked way: start, direction, length (km), pieces
        q=[p]; d0=d/np.linalg.norm(d)
        for i in range(k): d=d+.10*(d0-d)+r.normal(0,.34,3)*(2.6 if i%47==0 else .45); d/=np.linalg.norm(d); q.append(q[-1]+d*l/k)
        return np.array(q)
    base=np.array([side*km,km,0.]); main=path(base,np.array([0,0,1.]),high,K); P.append((main,1.)); top=main[-1]
    for i in range(m): a=r.uniform(0,6.28); P.append((path(top,np.array([np.cos(a),.15+.85*abs(np.sin(a)),r.uniform(-.1,.15)]),r.uniform(.5,1)*(2.4+min(km,8)*.3),K),r.uniform(.4,.9)))
    for i in range(4): a=r.uniform(0,6.28); P.append((path(main[int(r.uniform(.25,.8)*K)],np.array([np.cos(a),np.sin(a),-.7]),r.uniform(.3,.9),K//3),.35))
    n=int((run+3)*SR); y=np.zeros((n,2)); r0=np.linalg.norm(main,axis=1).min()
    for q,g in P:
        c=(q[1:]+q[:-1])/2; d=q[1:]-q[:-1]; L=np.linalg.norm(c,axis=1); al=np.abs((c*d).sum(1))/L/np.linalg.norm(d,axis=1); t=np.abs(L-r0)/.343; a=g*(1-al**2)**2*(r0/L)*r.uniform(.4,1.6,len(t))*np.repeat(np.exp(r.normal(0,.65,len(t)//45+1)*(np.arange(len(t)//45+1)>1)+(1.1 if q is main else 0)*(np.arange(len(t)//45+1)<3)),45)[:len(t)]*np.exp(-t/(run*.42)); p=np.clip(c[:,0]/L*1.1,-1,1)*.75; w=(p+1)*np.pi/4
        for dt,s in strokes:
            i=((t+dt/30)*SR).astype(int); ok=i<n-1; np.add.at(y[:,0],i[ok],(a*s*np.cos(w))[ok]); np.add.at(y[:,1],i[ok],(a*s*np.sin(w))[ok])
    z=np.zeros_like(y)
    for ms,g in ((1.2,.8*crack),(1.7,1.1*crack),(2.6,1.2*crack),(3.7,.6+.5*crack),(5.1,.8),(7,.8),(9.7,.65),(13,.5),(18,.3),(27,.2)):       # pressure waves of several lengths: up, falling through, back up
        k=int(ms*(1+km*.05)*SR/1000); f=np.linspace(1,-1,k)*np.hanning(k+2)[1:-1]**.25; z+=g*np.stack([fftconvolve(y[:,c],f)[:n] for c in (0,1)],1)/k**.5
    hi=(2600 if crack else 900)*(3/max(km,3))**.85*dull; body=band(z,62,hi,1)
    u=np.arange(n)/SR; body*=(np.exp(-np.maximum(0,u-run*.7)/(run*.25))*np.minimum(1,(n/SR-u)/1.5))[:,None]; q=int(.12*SR*crack); body=np.concatenate([np.zeros((q,2)),body])[:n]
    x=room(body,2.2+min(2.,km*.12),1.3,seed+5,60,min(1400,hi)); x/=loudest(x)
    if crack:                                                  # near: the air tears first, a dry crackle that thickens into the clap
        k=int(.24*SR); c=np.zeros(k); w=r.random(k); v=np.linspace(0,1,k)**2; c[w<.0012+.03*v]=1; c*=r.normal(0,1,k)*(.10+v**1.5); j=band(np.concatenate([c,np.zeros(int(.3*SR))]),700,5200,1); j=np.concatenate([j,np.zeros(len(x)-len(j))]); j/=np.abs(j).max(); x+=place(j,side*.8)*crack*.55
    return x
def heard(x): return loudest(band(x,320,5000,1),.12)              # how loud the ear takes it: the deepest part counts little
def engine(n,f,seed,peak=85.,rough=.5):                        # a slow great diesel, heard through steel and water: beats of the cylinders, no clean tone
    v=f*(1+.012*(wander(n,.7,seed)-.5)); ph=2*np.pi*np.cumsum(v)/SR; r=np.random.default_rng(seed); o=np.zeros(n)
    for k in range(2,26): h=f*k; o+=np.exp(-.5*(np.log2(h/peak)/.75)**2)*r.uniform(.5,1.)*(.6+.4*wander(n,1.5+k*.13,seed+k))*np.sin(ph*k+r.uniform(0,6.28))
    b=band(noise(n,seed+50,0.)[:,0],55,360,1); return o/rms(o)+rough*b/rms(b)*(1+.55*np.sin(ph*2)+.25*np.sin(ph*3+1))
def water(n,seed,a,b,hz,deep=.8):                              # running water: a body of many small swells, each side its own
    x=np.stack([band(noise(n,seed+c,0.)[:,0],a,b,1)*swell(n,seed+10+c,hz)*(1-deep*.5+deep*.5*wander(n,hz*6,seed+20+c)) for c in (0,1)],1); return x/rms(x)
def drops(n,rate,seed,lo,hi,ms,amount,wide=1.):                # single drops, small and large; amount 0..1 over time: how many of them fall
    r=np.random.default_rng(seed); o=np.zeros((n,2)); G=14
    for g in range(G):
        f=lo*(hi/lo)**r.random(); k=int(ms*r.uniform(.6,1.6)*8*SR/1000); u=np.arange(k)/SR; d=np.exp(-u/(ms*r.uniform(.6,1.4)/1000)); h=d*(np.sin(2*np.pi*f*u*(1-.10*u/u[-1]))*.6+r.normal(0,.5,k)); h=band(h,lo*.5,min(hi*1.6,16000),1)
        c=int(n/SR*rate/G); i=r.integers(0,n-k,c); a=np.exp(r.normal(0,.8,c))*(r.random(c)<amount[i]); x=np.zeros(n); np.add.at(x,i,a*r.choice([-1,1],c)); o+=place(fftconvolve(x,h)[:n],wide*r.uniform(-1,1))
    return o/rms(o[amount>.5*amount.max()])
def horn(sec,seed,f0=87.3):                                    # a ship's horn far away over the water: two deep pipes that need a moment to speak
    n=int(sec*SR); u=np.arange(n)/SR; e=np.clip(u/.32,0,1)**1.4*np.clip((sec-u)/.45,0,1)**1.3; o=np.zeros(n)
    for m,g in ((1.,1.),(1.334,.7)):
        f=f0*m*(1-.035*np.exp(-u/.13))*(1+.004*(wander(n,2.,seed+int(m*10))-.5)); ph=2*np.pi*np.cumsum(f)/SR
        for k in range(1,12): o+=g*np.sin(ph*k+k*k)*k**-.55*np.exp(-f0*m*k/520)*(.8+.2*wander(n,5.,seed+k))
    o=o*e; b=band(noise(n,seed+3,0.)[:,0],150,900,1); return room(band(o+.18*rms(o)/rms(b)*b*e,60,800,1),3.4,1.5,seed,90,900)
def splash(sec,seed,lo=350,hi=3800):                           # water thrown up that falls back
    n=int(sec*SR); x=band(noise(n,seed,.6),lo,hi,1); r=np.random.default_rng(seed); g=np.zeros(n); t=np.arange(n)/SR
    for i in range(9): a=r.uniform(0,.45)*sec; g+=r.uniform(.3,1)*np.clip((t-a)/.03,0,1)*np.exp(-np.clip(t-a,0,None)/(sec*r.uniform(.05,.16)))*(t>a)
    return x*g[:,None]
def creak(sec,seed):                                           # the anchor chain takes the strain: iron that slips in small jerks
    n=int(sec*SR); r=np.random.default_rng(seed); t=np.arange(n)/SR; x=np.zeros(n); i=np.cumsum(r.exponential(.021,400)*(1+1.2*np.sin(np.linspace(0,7,400))**2)); i=(i[i<sec-.3]*SR).astype(int); x[i]=r.uniform(.2,1,len(i)); o=np.zeros(n)
    for f,d in ((143,.05),(231,.045),(388,.03),(617,.022),(905,.014),(1420,.008)): u=np.arange(int(d*7*SR))/SR; o+=fftconvolve(x,np.sin(2*np.pi*f*r.uniform(.96,1.04)*u)*np.exp(-u/d))[:n]*(143/f)**.4
    return room(o*np.sin(np.pi*np.clip(t/sec,0,1))**.7,1.2,.5,seed)
def make():
    T=Track(FROM,TO); n=T.n; B=Track(FROM,TO); nz=lambda s:noise(n,s,0.)[:,0]                       # B: what lasts; faded at both ends
    over=smooth(OVER,1,w=3.); hb=lambda top,ref,fall=1.:near(OVER,1,ref,top,fall=fall)
    # ---- the air she flies through: soft over the calm sea, dark and gusty in the storm, a long pull when she climbs, dull in the cloud, thin above it
    air=wind(n,11,150,560,.16,.45); air/=rms(air); B.bed(air,[(2400,-36),(2560,-36),(2650,-35),(2700,-36),(2760,-35),(2900,-35),(2945,-35),(2965,-36),(2990,-46),(3200,-60)])
    storm=band(noise(n,21,.6),70,330,1)*swell(n,22,.8)[:,None]; B.bed(storm,[(2400,-60),(2540,-50),(2640,-42),(2720,-39),(2780,-37.5),(2930,-36.5),(2985,-37),(3010,-38),(3060,-52),(3200,-60)])
    howl=sweep(noise(n,31,.5),190*2**(1.3*wander(n,.55,32)*wander(n,1.7,33,.6,1)),.55); B.bed(howl*(wander(n,.7,34)**1.5)[:,None],[(2400,-70),(2640,-52),(2720,-39),(2780,-34),(2940,-33),(2985,-37),(3005,-50),(3200,-70)])
    pull=sweep(noise(n,41,.6),B.curve([(2400,160),(2938,170),(2975,430),(2992,360),(3010,230),(3055,230),(3075,520),(3120,600),(3134,330),(3162,360),(3186,900),(3210,1000)]),1.5)*swell(n,42,1.1)[:,None]
    B.bed(pull,[(2400,-80),(2936,-60),(2950,-38),(2975,-28.5),(2990,-29),(3010,-31.5),(3055,-32),(3080,-32.5),(3112,-32),(3132,-28.5),(3148,-29),(3166,-30),(3184,-26.5),(3198,-30),(3210,-34)])
    thin=band(noise(n,51,.8),900,3800,1)*swell(n,52,.6)[:,None]; B.bed(thin,[(2400,-80),(3050,-70),(3074,-44),(3110,-42),(3130,-46),(3150,-46),(3160,-46),(3176,-43.5),(3210,-43)])
    # in the cloud the broom shudders: soft blows of the air, no rhythm
    k=np.zeros(n); r=np.random.default_rng(61); t=B.t()-B.t0
    for q in np.cumsum(r.uniform(4,13,16))+2976: a=(q-FROM)/30; k+=r.uniform(.4,1)*np.clip((t-a)/.05,0,1)*np.exp(-np.clip(t-a,0,None)/.13)*(t>a)
    x=band(noise(n,62,.5),45,210,1); x/=rms(x); B.y+=x*(k*B.level([(2970,-34),(2990,-27),(3050,-28),(3080,-38)]))[:,None]
    # ---- the water below her: the nearer the louder
    B.bed(water(n,101,160,900,.7),[(p,v+(1.5 if p>2700 else 0)*min(1,(p-2700)/50) if p<2940 else v-((p-2940)/9)) for p,v in hb(-34,14,.8)])
    B.bed(water(n,111,900,3600,1.4),[(p,v if p<2940 else v-(p-2940)/6) for p,v in hb(-41,12,1.1)])
    # ---- fresh foam and breakers, left and right, as the film shows them
    for c,s in ((1,-1),(2,1)):
        g=np.maximum(B.curve([(p,v) for p,v in smooth(FOAM,c,2700,3000,2.2)]+[(2690,0),(3001,0)]),0); f=np.clip(g/.45,0,1.1)**.8
        for a,b,q,l in ((90,420,1,-35),(420,1900,1.6,-33.5),(1900,5200,2.4,-41.5)): x=band(nz(120+c*10+a),a,b,1); x*=1-.45*wander(n,9.,130+c+a); B.y+=place(x/rms(x)*f**q*db(l),s*.62)
    # ---- rain: single drops in thousands, the dull sound of all of them far off, thick ones on cloth and bag. It ends where the cloud begins
    am=np.clip(B.curve([(2694,0),(2708,.05),(2716,.14),(2724,.28),(2732,.44),(2740,.63),(2748,.8),(2756,.75),(2766,.12),(2834,.12),(2842,.9),(2848,1),(2976,1),(2982,.9),(2988,.62),(2996,.16),(3004,0)]),0,1); lv=B.curve([(2700,.5),(2764,.9),(2860,1),(2970,1),(3000,.6)])*(.75+.5*wander(n,.8,71))
    d=drops(n,2600,72,1300,5200,1.1,am); B.y+=d*(lv*am**.4*db(-36.5))[:,None]; d=drops(n,26,73,260,900,5.,am,.35); B.y+=d*(lv*am**.3*db(-36))[:,None]
    x=band(noise(n,74,.8),350,1700,1); x/=rms(x); B.y+=x*(lv*am*db(-37))[:,None]
    # ---- the ships: engine and fans, the water along the side, the wave at the bow
    for D,f,pk,ro,top,ref,wash,bow,seed in ((LINER,7.1,92,.8,-30.5,52,-37,-30,201),(BOX,5.3,80,.5,-31,63,-37,-30,211),(TUG,11.3,120,.7,-31,34,-41,-34,221),(TANKER,8.9,95,.9,-35.5,24,-34,None,231)):
        end=[(2768,-12),(2790,-40)]; fade=B.curve([(2400,0),(2752,0)]+end); pan=.8*B.curve([(p,v) for p,v in smooth(D,2,w=9.)])
        x=engine(n,f,seed,pk,ro); B.y+=place(x/rms(x)*B.level(near(D,1,ref,top))*db(fade),pan)
        x=band(nz(seed+1),200,1500,1)*swell(n,seed+2,1.3); B.y+=place(x/rms(x)*B.level(near(D,1,ref,wash,fall=1.3))*db(fade),pan)
        if bow: x=band(nz(seed+3),170,2300,1)*swell(n,seed+4,2.1); B.y+=place(x/rms(x)*B.level(near(D,3,60 if D is not TUG else 40,bow,fall=1.5))*db(fade),.85*B.curve([(p,v) for p,v in smooth(D,4,w=5.)]))
    T.put(horn(2.3,301),2508,-25,.30)                        # the container ship greets, 440 m ahead to the right
    T.put(creak(1.5,311),2702,-28,-.6)                         # the anchor chain of the tanker, left of her
    for i,(p,s,l) in enumerate(((2546,.12,-39),(2553,.02,-38),(2560,.10,-37),(2564,-.05,-36.5),(2569,.02,-35),(2573,.10,-34.5),(2577,.22,-34))): T.put(splash(.5,320+i,700,4600),p,l+5,s)      # dolphins
    for i,(p,s,l) in enumerate(((2709,-.7,-30),(2722,-.85,-28))): T.put(splash(1.3,330+i,140,1500),p-2,l+3,s)                                                                       # seas strike the bow of the tanker
    # ---- crests that break close by
    for i,(p,s,l) in enumerate(((2870,.45,-28),(2886,-.35,-28),(2941,-.2,-27.5),(2984,.3,-31))): T.put(splash(1.5,340+i,110,2600),p-6,l+3.5,s)
    # ---- the great breaker (68gb_barrel.js): it rises ahead of her, its lip strikes the water; inside the hollow (2766 to 2836) the roar comes from all sides, dull and booming, and the wall
    # rushes past; she breaks through the falling water (2839); behind her the roll falls in
    m=int(7.2*SR); u=np.arange(m)/SR; q=u*30+2690; c=lambda pts:np.interp(q,[a[0] for a in pts],[a[1] for a in pts]); w=np.zeros((m,2)); crisp=1-.5*wander(m,13.,354); ins=c([(2756,0),(2772,1),(2834,1),(2840,0)])
    low=band(noise(m,351,.4),42,170,1); mid=band(noise(m,352,.7),170,1100,1); top=band(noise(m,353,.8),1300,5000,1)
    for x,pts in ((low,[(2690,-60),(2712,-42),(2736,-31),(2752,-25),(2764,-22),(2800,-22.5),(2834,-21.5),(2842,-24),(2852,-23),(2868,-29),(2890,-42),(2906,-60)]),(mid,[(2690,-66),(2716,-46),(2738,-34),(2750,-26),(2760,-24),(2776,-26),(2830,-25),(2839,-22),(2852,-25),(2870,-34),(2890,-46),(2906,-62)]),
                  (top,[(2690,-75),(2722,-52),(2742,-38),(2754,-31),(2764,-33),(2776,-41),(2824,-39),(2836,-31),(2840,-28),(2850,-33),(2870,-43),(2906,-66)])): w+=x/rms(x)*(db(c(pts))*(crisp if x is not low else 1))[:,None]
    boom=sum(g*band(noise(m,360+k,.5),f*.93,f*1.07,1)/rms(band(noise(m,360+k,.5),f*.93,f*1.07,1)) for k,(f,g) in enumerate(((78,1.),(127,.8),(196,.6),(283,.4),(410,.25)))); w+=boom*(ins*db(-29.5)*(.7+.6*wander(m,3.1,366)))[:,None]                      # the hollow sounds like a great pipe
    rush=sweep(noise(m,367,.9),340*2**(1.1*wander(m,1.6,368)+.8*c([(2766,0),(2836,1)])),1.1); w+=rush/rms(rush)*(ins*db(-29)*(.45+.9*wander(m,4.3,369)))[:,None]
    T.y[int(290/30*SR):][:m]+=w
    T.put(splash(1.7,371,90,2400),2744,-23,.45)                 # the lip strikes
    for i,(p,s) in enumerate(((2779,-.5),(2793,.4),(2806,-.3),(2819,.5))): T.put(splash(.6,372+i,500,4200),p,-33,s)        # drops from the roof
    k=int(.5*SR); z=np.arange(k)/SR; hit=band(noise(k,381,.3),60,900,1)*(np.minimum(1,z/.012)*np.exp(-z/.085))[:,None]; T.put(hit,2837.6,-17.5); T.put(splash(1.9,382,260,5200),2838,-19.5)       # through the curtain
    # ---- thunder
    duck=np.ones(n)
    for i,(p,s,km,h,l,st) in enumerate(STRIKES):
        ck=1.*(km<3.2)+.45*(3.2<=km<4); x=thunder(400+i*7,s,km,h,st,ck); x*=db(-21+20*np.log10(l)-7*np.log2(max(km,2.5)/2.5))/heard(x); T.put(x,p+late(km)*30,20*np.log10(loudest(x)))
        if km<6: a=(p-FROM)/30+late(km); duck*=1-(.34 if km<4 else .2)*np.clip((t-a)/.05,0,1)*np.exp(-np.clip(t-a-.5,0,None)/.9)          # a near clap: for a moment the ear hears less of the rest
    # inside the cloud: 330 m and 230 m off, at their true pace, both beats; the mist takes the edge off. The last one lies a kilometre below her
    for p,s,m_,g in ((2972,-.42,330,-20.5),(3004,.53,230,-21)): T.put(thunder(500+p,s,.33,.5,[(0,1),(7,.75)],0.,.28),p+m_/343*30,g,0)
    T.put(thunder(3031,-.4,.45,.55,[(0,1),(7,.75)],0.,.24),3182,-24,0)     # the flicker at 3031, heard behind the pictures left out
    T.put(thunder(603,-.5,1.0,.8,[(0,1),(7,.75)],0.,.16),3088+90,-39,0)
    a=np.clip(t,0,1)*np.clip((TO-FROM)/30+1-t,0,1); B.y*=(np.sin(a*np.pi/2)*duck*B.level([(2400,3.5),(2450,3),(2520,0)]))[:,None]; T.y+=B.y                       # a second to come up, a second to go: the going lies behind TO, over the coming of the next stretch
    u=np.clip((T.len-t)/2.5,0,1); T.y*=u[:,None]*db(-2); return T
