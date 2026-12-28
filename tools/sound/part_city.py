"""part_city.py - pictures 4290-5700: down into the night city, along the street, over the harbour, past the glass tower, into the race, away over the bay.

The numbers below are read out of the film (39e_city_life, 39i_city_way, 39f_city_fire, 39j_race_run, 39l_race_lap, 34z_race_lap, 68e_spell_shells): pictures as drawJourney counts them, metres from the
eye, side from -1 (left) to 1 (right). There is no music in the film: the places carry it
alone. What never stops: the hum of the town, its traffic, the voices of an evening (a murmur nobody can understand), the air round her. In front of it everything that is seen to move has its sound."""
import numpy as np
from scipy.ndimage import gaussian_filter1d
from kit import *
FROM,TO=4290,5700
DELAY=.45                                                      # share of the real time that the thunder of a shell takes to her: the whole of it (up to 5 s) would part it from its picture
# houses she flies past: picture, metres to the wall, side, metres a second
HOUSES=[(4374,24,-1,76),(4423,24,0.5,52),(4425,20,-0.7,50),(4435,18,0.7,43),(4439,11,1,40),(4554,9,-0.9,14),(4591,11,0.9,9),(4614,11,-0.9,20),(4619,21,0.5,29),(4639,13,-0.9,98),(4791,26,0.4,145),(4906,24,-.9,110),(5001,11,0.7,40),(5098,24,0.7,65),(5118,14,-0.7,95),(5132,9,-0.8,107),(5149,31,-0.8,107)]
# cars: number -> (picture, metres from the eye, side); 0 is the red one that stays with her
CARS={0:[(4984,125,.5),(5040,135,.98),(5088,142,.7),(5113,120,.56),(5140,68,.48),(5178,17.6,.7),(5184,15.2,.48),(5214,13.2,.25),(5237,8,.2),(5248,4.5,.35),(5259,2.6,.6),(5272,3.6,.38),(5290,4.4,.21),(5326,3.6,.23),(5362,3.9,.14),(7008,3.3,.02),(7017,3.9,.01),(7034,8.8,.05),(7048,13.8,.09),(7068,19.6,.1),(7086,22,.11),(7111,16.6,-.01),(7122,12.3,-.06),(7143,5.4,.28),(7155,4.4,.39),(7174,4.6,.4),(7190,6.4,.29),(7212,6.9,-.23),(7235,8.1,-.35),(7252,7.2,-.3),(7282,3.6,.14),(5406,3.2,.02),(5463,3.2,-.15),(5515,5.5,.26)],
 2:[(4984,119,.5),(5037,129,.98),(5088,138,.68),(5113,117,.52),(5138,70,.41),(5162,30,.25),(5170,22,.07),(5182,13.9,-.53),(5217,9,-.38),(5240,3.5,-.6),(5259,10.4,-.26),(5281,19.9,-.06),(5315,32,.01),(5363,46,.07),(7012,55,-.05),(7078,70,.07),(7152,53,.06),(7281,51,.03),(5440,60,-.09),(5515,67,.04)],
 3:[(4984,131,.45),(5048,136,.98),(5088,139,.74),(5110,121,.62),(5132,81,.56),(5168,28,.83),(5173,25,.64),(5196,24,.26),(5217,23,.23),(5236,18.2,.29),(5270,5,.69),(5299,14.1,.31),(5331,25,.07),(5372,36,.15),(7017,45,-.04),(7065,60,.03),(7098,60,-.05),(7153,45,.02),(7238,44,-.15),(7286,40,.09),(5442,48,-.08),(5515,55,.06)],
 5:[(4984,130,.39),(5052,130,.98),(5098,126,.69),(5125,87,.58),(5150,43,.61),(5161,32,.81),(5166,29,.54),(5184,29,-.06),(5210,31,-.16),(5232,26,-.15),(5261,12.4,-.25),(5270,7.9,-.32),(5284,3.1,-.57),(5305,10.2,-.24),(5333,20,-.13),(5373,31,.03),(7010,38,-.14),(7065,51,.08),(7098,52,0),(7153,37,.09),(7283,34,-.02),(5435,41,-.19),(5515,48,-.01)],
 1:[(4984,143,.35),(5063,137,.98),(5110,116,.7),(5137,69,.7),(5154,47,.92),(5161,42,.72),(5189,44,.23),(5213,46,.15),(5237,40,.19),(5284,16.9,.33),(5297,10.8,.4),(5312,4.9,.57),(5317,4.2,.62),(5341,11.6,.33),(5365,19.6,.32),(7032,33,-.03),(7071,45,.05),(7100,44,-.06),(7153,28,-.03),(7237,28,-.2),(7263,27,-.11),(7282,25,.18),(5445,33,-.06),(5515,39,.12)],
 8:[(4984,152,.3),(5070,139,.98),(5109,118,.74),(5149,58,.94),(5159,52,.71),(5191,55,.25),(5237,52,.22),(5297,24,.35),(5344,7.1,.72),(5383,15.5,.44),(7012,20,.1),(7076,37,.05),(7102,35,-.03),(7154,20,.03),(7233,19.1,-.05),(7282,16.6,.34),(5442,25,-.2),(5515,30,.03)],
 6:[(4984,163,.12),(5017,157,.58),(5082,132,.98),(5137,75,.95),(5155,67,.58),(5195,79,.02),(5237,75,-.02),(5289,52,-.03),(5330,34,-.11),(5360,21,-.07),(5383,11.1,-.1),(7003,4.8,-.56),(7008,4.6,-.67),(7024,4.9,-.47),(7040,13.8,-.19),(7047,18.7,-.11),(7059,24,-.08),(7076,28,.01),(7111,24,-.13),(7141,13.1,-.16),(7164,10.6,-.08),(7212,12.5,-.36),(7251,6.2,-.71),(7261,5.5,-.59),(7286,8.2,-.23),(5404,4.8,-.57),(5408,5,-.68),(5429,9.9,-.49),(5447,13.7,-.4),(5515,21,-.1)],
 10:[(4984,173,.05),(5010,168,.49),(5089,132,.98),(5131,87,.97),(5145,77,.74),(5197,88,.03),(5237,81,.01),(5315,50,-.03),(5358,33,-.01),(5390,20,-.06),(7014,11.2,-.25),(7024,8.1,.1),(7033,4.8,.49),(7036,5.5,.51),(7045,11.8,.34),(7054,18.1,.27),(7069,26,.19),(7083,29,.16),(7104,26,.08),(7153,10.7,.2),(7186,12.7,.17),(7213,12.4,.05),(7231,7.3,-.01),(7248,2.7,.14),(7251,3,.17),(7261,7.1,.19),(7269,12.1,.12),(7283,19.5,.01),(7296,17.4,-.14),(5438,6.4,-.7),(5473,10.1,-.39),(5515,13.3,0)],
 17:[(4984,115,.81),(5009,137,.98),(5083,165,.62),(5110,146,.44),(5145,78,.22),(5208,12,.23),(5227,9.6,.31),(5244,10.7,.31),(5289,28,.19),(5319,44,.08),(7007,96,-.02),(7148,62,.02),(7204,62,-.05),(5515,150,.01)],
 4:[(4984,120,.98),(5058,169,.66),(5107,160,.38),(5140,96,.1),(5208,17.5,-.24),(5236,13.8,-.22),(5318,52,-.03),(7008,109,-.03),(7146,70,.06),(7204,70,-.02),(5515,167,-.01)],
 13:[(4984,110,.81),(5006,131,.98),(5079,169,.61),(5105,162,.43),(5133,116,.22),(5196,33,.16),(5235,25,.24),(5329,72,.06),(7009,124,0),(7143,79,0),(7203,79,-.06),(5515,186,.01)],
 15:[(4984,127,.95),(5048,178,.66),(5098,192,.42),(5121,162,.19),(5150,104,-.03),(5192,56,.02),(5236,47,.1),(5337,103,.03),(7010,152,-.01),(7138,97,.01),(7201,95,-.04),(5515,221,0)],
 11:[(4984,138,.86),(5046,188,.63),(5096,201,.39),(5121,170,.11),(5151,113,-.14),(5193,70,-.09),(5237,61,-.03),(7010,169,-.03),(7136,106,.03),(7201,104,-.02),(5515,240,-.01)]}
# how fast the race goes (1: as fast as these cars can): it brakes at the end of the straight along the sea, draws away, brakes for the bends of the lap
PACE=[(4700,.97),(5110,.98),(5150,.90),(5205,.62),(5237,.63),(5262,.73),(5300,.84),(5345,.915),(5395,.972),(7040,1.),(7062,1.),(7074,.96),(7108,.63),(7146,.62),(7175,.72),(7212,.845),(7245,.925),(7299,.97),(5425,.985),(5470,1.),(5515,.99),(5720,.98)]
# a floor strikes the road, sparks: first picture, last picture, car, side
HITS=[(5299,5311,0,.22),(5346,5359,0,.2),(7015,7021,0,.02),(7031,7037,6,-.3),(7046,7052,10,.33),(7059,7064,8,.05),(5480,5494,0,-.1)]
# a car lifts off, what is left of the fuel goes off in its pipe
LIFT=[(5146,2),(5152,17),(5163,0),(5171,3),(5180,4),(5188,17),(5196,2),(7065,3),(7071,5),(7076,1),(7081,8),(7087,10),(7092,6),(7098,0),(7112,8),(7120,10),(7126,6),(7135,0),(7147,10),(7156,6),(7208,6),(7222,10)]
OVER=[(5202,2.9,1.),(5270,7.9,1.),(5306,8.1,1.),(7029,5.2,1.25),(5430,6.9,1.25)]   # what she flies under or close over: gantry, two bridges of steel, the footbridge of the lap (twice): picture, metres of air, width
# shells: picture of the burst, metres, side, kind (0 ball, 1 willow, 2 ring, 3 palm)
CITY_SHELLS=[(4809,1820,-.04,0),(4828,1239,.36,1),(4849,1647,.46,0),(4868,1159,.92,2),(4887,1391,.79,3),(4906,1017,.94,0),(4997,1334,.4,3),(5016,1434,.45,0),(5036,1333,.4,1),(5056,1347,.45,2),(5075,1240,.3,0),(5095,1240,.25,0),(5113,1130,0,1),(5131,1141,.15,0),(5149,1095,.2,3),(5166,991,.15,0),(5184,1076,.2,1)]
BAY_SHELLS=[(5528,1750,.45,1),(5547,1050,-.25,0),(5552,1250,.55,0),(5575,1500,-.05,2),(5597,900,.5,1),(5602,820,-.3,0),(5619,1150,.35,3),(5628,720,-.2,1),(5644,640,.25,0),(5649,660,.2,2),(5666,650,.35,1),(5684,620,0,1),(5688,560,-.35,0)]                          # those from 5697 on are in part_end.py

def soft(x,seconds): return gaussian_filter1d(x,seconds*SR,truncate=3) if seconds*SR<400 else np.interp(np.arange(len(x)),np.arange(0,len(x),256),gaussian_filter1d(x[::256],seconds*SR/256,truncate=3,mode='nearest'))
def rng(k): return np.random.default_rng(k)
def fit(x,n): return x[:n] if len(x)>=n else np.concatenate([x,np.zeros((n-len(x),)+x.shape[1:])])

# ---------- small sounds ----------
def whoosh(seconds,seed,low=130,high=900,peak=.5,sharp=2.):    # air between her and something big: swells, its colour rises and falls again
    n=int(seconds*SR); u=np.linspace(0,1,n); s=np.where(u<peak,u/peak,(1-u)/(1-peak)); e=np.sin(np.pi/2*s)**(2*sharp); x=rng(seed).standard_normal(n); return band(sweep(x,low*(high/low)**(s**1.3),1.5)*e,0,2*high,1)
def flap(seed,beats=3,rate=7.,low=90,high=750):                # cloth that the wind lifts and drops
    r=rng(seed); n=int((beats/rate+.35)*SR); y=np.zeros(n); t=0.
    for k in range(beats):
        m=int(r.uniform(.07,.13)*SR); w=r.standard_normal(m)*env(m,.012,.028); i=int(t*SR)
        if i+m<n: y[i:i+m]+=w*(.45+.55*r.random())*np.exp(-.18*k)
        t+=r.uniform(.7,1.4)/rate
    return band(band(y,low,high),0,1600,1)
def meow(seed=5):                                              # a cat on its rail: mi-a-ou, softly
    n=int(.78*SR); u=np.linspace(0,1,n); f=np.interp(u,[0,.16,.42,.75,1],[520,640,690,560,430])*(1+.006*np.sin(2*np.pi*6.1*u*.78)+.010*(wander(n,28,seed)-.5)); ph=2*np.pi*np.cumsum(f)/SR
    F=[np.interp(u,[0,.2,.5,.8,1],v) for v in ([420,620,1050,820,500],[2300,2200,1650,1150,900],[3300,3200,2900,2700,2600])]; y=np.zeros(n)
    for k in range(1,11):
        a=sum(g*np.exp(-((f*k-c)/(b+.09*c))**2) for c,g,b in zip(F,(1.,.55,.22),(110,190,260))); y+=(a+.03/k)*k**-.35*np.sin(ph*k+k*k*.7)
    y+=.05*band(rng(seed).standard_normal(n),900,3800)*np.sin(np.pi*u); return band(y*np.interp(u,[0,.12,.45,.72,1],[0,.55,1,.55,0])**1.3,250,5200,1)
def gull(seed,seconds=.62,top=1.,rough=.3):                    # one cry of a gull: jumps up, breaks, falls away hoarsely
    n=int(seconds*SR); u=np.linspace(0,1,n); f=top*np.interp(u,[0,.10,.22,.55,1],[760,1290,1380,1060,690])*(1+.03*(wander(n,45,seed)-.5)); ph=2*np.pi*np.cumsum(f)/SR; r=rng(seed); y=np.zeros(n)
    for k in range(1,9): c=f*k; y+=(np.exp(-((c-1750)/900)**2)+.45*np.exp(-((c-3300)/1100)**2)+.12/k)*np.sin(ph*k+r.uniform(0,6.28))
    y*=1-rough+rough*np.sin(ph*.5+1.)+rough*.8*(wander(n,90,seed+1)-.5); y+=.10*band(r.standard_normal(n),1200,4200)*np.abs(y).mean()*3; return band(y*np.interp(u,[0,.05,.25,.7,1],[0,.8,1,.5,0]),500,6000,1)
def beat(seed,strong=1.):                                      # one stroke of a wing: soft push of air, a little rustle of quills
    r=rng(seed); n=int(.20*SR); x=r.standard_normal(n); e=env(n,.045,.035); return band(x,110,520)*e+.30*strong*band(x,1300,3600)*np.roll(e,int(.012*SR))*(.4+.6*np.abs(np.sin(np.arange(n)/SR*2*np.pi*41)))
def rubber(seed,f0=700.,seconds=.10,rise=1.3):                 # balloon against balloon: skin that sticks and slips, uneven, never a clean note
    n=int(seconds*SR); r=rng(seed); u=np.linspace(0,1,n); f=f0*rise**u*(1+.22*(wander(n,60,seed)-.5)); ph=np.cumsum(f)/SR; y=(2*(ph%1)-1)*(.35+.65*wander(n,110,seed+1)); y+=.5*band(r.standard_normal(n),600,2600)*wander(n,130,seed+2); return band(y,380,2900,1)*np.sin(np.pi*u)**.8
def bump(seed,f=210.):                                         # two full balloons knock: a small hollow thud
    n=int(.13*SR); t=np.arange(n)/SR; x=rng(seed).standard_normal(n)*env(n,.002,.010); return (np.sin(2*np.pi*f*t*(1-.5*t))+.5*np.sin(2*np.pi*f*1.63*t+1))*env(n,.003,.026)+.5*band(x,250,1500)
def scrape(seconds,seed):                                      # titanium and board over asphalt: hard grains, close together, a dull ring of the floor
    n=int(seconds*SR); r=rng(seed); u=np.linspace(0,1,n); g=r.standard_normal(n)*(r.random(n)<.10); a=(wander(n,65,seed+1)**2+.25*wander(n,17,seed+2)); y=band(g,1100,5200,1)*a; y=np.tanh(y/rms(y)*.45)*2; b=sum(band(g,q*.985,q*1.015)*k for q,k in((412,1.),(731,.8),(1187,.6),(1893,.4))); y+=.55*b/rms(b)*a; return np.concatenate([y*np.sin(np.pi*np.minimum(1,u*1.02))**.6,np.zeros(200)])
def pops(seed,k=3):                                            # fuel in the hot pipe: a few dry, dark cracks
    n=int(.42*SR); r=rng(seed); y=np.zeros(n); t=.004
    for j in range(k): m=int(.06*SR); i=int(t*SR); y[i:i+m]+=(r.standard_normal(m)*env(m,.0008,.009)+.8*np.sin(2*np.pi*r.uniform(95,150)*np.arange(m)/SR)*env(m,.002,.014))*r.uniform(.45,1.); t+=r.uniform(.045,.11)
    return band(y,70,3200,1)
def under(seed,k=1.):                                          # a beam passes over her: the air closes for a moment and opens again
    n=int(.46*k*SR); u=np.linspace(-1,1,n); x=noise(n,seed,.35); e=np.exp(-(u/.20)**2)+.55*np.exp(-((u-.32)/.22)**2); return band(x,70,420)*e[:,None]+.45*band(x,500,1900)*(np.exp(-(u/.13)**2))[:,None]
def echo_(seed,sec,tone_=380):                                 # what the mountains give back of a shell: late, dark, long, in two or three steps
    r=rng(seed); n=int((sec+3.4)*SR); o=np.zeros((n,2)); t=np.arange(n)/SR
    for k in range(3): a=int((sec+k*r.uniform(.22,.45))*SR); m=n-a; x=band(r.standard_normal(m),48,tone_*.8**k)*np.minimum(1,np.arange(m)/SR/.05)*np.exp(-np.arange(m)/SR/(.38+.16*k))*.75**k; o[a:]+=place(x,-.75+.3*k)
    return o
def burst(d,kind,seed):                                        # a shell far away: dull stroke, its echo from the hills, then the embers
    r=rng(seed); n=int(3.6*SR); t=np.arange(n)/SR; far=np.clip(d/1000,.5,2.2); x=r.standard_normal(n); y=np.sin(2*np.pi*np.cumsum(44+52*np.exp(-t/.045))/SR+.6)*env(n,.004,.085); y+=3.6*band(x,60,330/far**.5)*env(n,.005,.11)+1.5*band(x,220,1500/far)*env(n,.003,.055)
    c=np.zeros(n); many={0:70,1:230,2:60,3:110}[kind]; at=.35+(r.gamma(2.2,.42,many) if kind==1 else r.gamma(2.,.24,many)); at=at[at<3.3]
    for q in at: m=int(r.uniform(.0025,.007)*SR); i=int(q*SR); c[i:i+m]+=r.standard_normal(m)*np.exp(-np.arange(m)/m*4)*r.uniform(.15,1.)**2
    c=band(c,650,3300/far**.7); return room(np.stack([y+c*(1.5 if kind==1 else .9)/far**.5]*2,1),2.4,.9,seed+1,50,1100)

VOWEL=((730,1150,2450),(480,1750,2500),(560,900,2400),(330,2150,2900),(380,760,2300))                      # where the mouth resounds: a, e, o, i, u
def voice(n,seed,f0,rate=4.2,talk=.55,held=0.):                # somebody far away: throat and moving mouth, syllables, pauses; no language. talk: share of the time it speaks; held: how far syllables run together (1: a cheer)
    r=rng(seed); f=f0*(1+.30*(wander(n,1.1,seed+1)-.5)+.12*(wander(n,rate,seed+2)-.5)+.03*(wander(n,21,seed+3)-.5)); ph=(np.cumsum(f)/SR+r.random())%1; src=(1-ph)**2-.33+.10*r.standard_normal(n)
    syl=np.clip(wander(n,rate*1.9,seed+4)*1.7-.45,0,1); say=np.clip((wander(n,.55,seed+5)-(1-talk))*7+.5,0,1); w=wander(n,rate,seed+6,0,4.999); y=np.zeros(n)
    for k,F in enumerate(VOWEL):
        g=np.clip(1-np.abs(w-k-.5),0,1); y+=g*sum(a*band(src,q*.90,q*1.11,1) for q,a in zip(F,(1.,.55,.22)))
    return y*(syl*(1-held)+held*(.5+.5*syl))*say
def murmur(n,seed,people=22,rate=4.2,talk=.5,held=0.,low=98,high=235):      # many of them at their tables, all over the place
    r=rng(seed); o=np.zeros((n,2))
    for k in range(people): v=voice(n,seed*31+k*9,np.exp(r.uniform(np.log(low),np.log(high))),rate*r.uniform(.8,1.2),talk,held); o+=place(v/(rms(v)+1e-3)*r.uniform(.35,1.)**1.5,r.uniform(-.95,.95))
    return o
def laugh(seed,f0=230,k=6):                                    # a laugh from a table: short breaths of voice, each a little lower and weaker
    r=rng(seed); y=np.zeros(int((k*.21+.3)*SR)); t=0.
    for i in range(k): m=int(r.uniform(.09,.13)*SR); u=np.linspace(0,1,m); q=f0*(1.12-.05*i)*(1.08-.18*u)*r.uniform(.96,1.04); ph=(np.cumsum(q)/SR)%1; a=int(t*SR); y[a:a+m]+=((1-ph)**2-.33+.22*r.standard_normal(m))*np.sin(np.pi*u**.7)**1.3*.86**i; t+=r.uniform(.155,.20)
    return band(y,560,980,1)+.6*band(y,1100,1900,1)
def ping(seed,modes,d,click=.4):                               # a small hard thing is touched: a dry tick and a few untrue partials that die at once
    r=rng(seed); n=int(min(.9,d*7+.03)*SR); t=np.arange(n)/SR; return sum(a*np.sin(2*np.pi*q*r.uniform(.97,1.03)*t+r.uniform(0,6.28))*np.exp(-t/(d*(modes[0][0]/q)**.8*r.uniform(.7,1.3))) for q,a in modes)*np.minimum(1,t/.0006)+click*band(r.standard_normal(n),900,5200,1)*np.exp(-t/.004)
def crockery(seed): r=rng(seed); b=r.uniform(1500,2700); y=ping(seed+1,((b,1.),(b*1.53,.8),(b*2.27,.5),(b*2.91,.25)),r.uniform(.012,.032),.8); z=np.zeros(len(y)+int(.16*SR)); z[:len(y)]=y; i=int(r.uniform(.03,.12)*SR); z[i:i+len(y)]+=.6*y*(r.random()<.6); return z
def rigging(seed): r=rng(seed); b=r.uniform(820,1650); return ping(seed+1,((b,1.),(b*1.41,.7),(b*2.13,.6),(b*3.37,.3)),r.uniform(.03,.075),.55)       # a halyard knocks on its hollow mast
def slap(seed):                                                # small water under the round of a hull: a push, a gurgle
    r=rng(seed); n=int(.5*SR); y=band(r.standard_normal(n),140,620,1)*env(n,.03,.07)
    for k in range(int(r.integers(2,5))): m=int(r.uniform(.025,.06)*SR); i=int(r.uniform(.05,.35)*SR); q=np.arange(m)/m; y[i:i+m]+=.16*np.sin(2*np.pi*r.uniform(260,620)*np.arange(m)/SR*(1+.35*q))*np.sin(np.pi*q)*r.random()
    return y
def scooter(n,seed):                                           # one small cylinder, its gas opened and closed: comes up the street, goes off round a corner
    r=rng(seed); u=np.linspace(0,1,n); f=np.interp(u,[0,.22,.30,.62,.80,1],[52,71,66,84,73,49])*(1+.05*(wander(n,6,seed+1)-.5)+.05*(wander(n,34,seed+2)-.5)); ph=np.cumsum(f)/SR%1; x=np.exp(-ph*9)*(1+.7*(wander(n,60,seed+3)-.5)); return band(x-x.mean(),75,420,1)+.55*band(x*r.standard_normal(n),350,1700,1)+.10*rms(x)*band(r.standard_normal(n),500,1500,1)

# ---------- the engines ----------
def shape(seed):                                               # one turn of the crank, two strokes of all cylinders: three fires that are never quite alike; bright and dark
    r=rng(seed); n=4096; u=np.arange(n)/n*2*np.pi; o=[]
    for q in(.72,1.5):
        y=np.zeros(n)
        for k in range(1,64): a=(1. if k%3==0 else .34 if k%3 else 0)*(k/3)**-q if k>=3 else (.42,.62)[k-1]; y+=a*(1+.35*r.standard_normal())*np.sin(k*u+r.uniform(0,6.28))
        o.append(np.append(y,y[0])/rms(y))
    return o
def gears(v,seed):                                             # speed 0..1 -> turns of the engine 0..1 and the moment of every change of gear
    top=1.02*np.array([.50,.57,.65,.74,.845,.965])*rng(seed).uniform(.985,1.015); s=v[::441]; g=np.zeros(len(s),int); k=int(np.searchsorted(top,s[0]*.99)); k=min(k,5); hold=0; o=[]
    for i,q in enumerate(s):
        hold-=1
        if hold<0 and k<5 and q>top[k]*.992: k+=1; hold=22; o.append((i*441,1))
        elif hold<0 and k>0 and q<top[k-1]*.90: k-=1; hold=16; o.append((i*441,-1))
        g[i]=k
    return np.minimum(1.04,np.interp(np.arange(len(v)),np.arange(len(s))*441,gaussian_filter1d(np.where(g<5,s/top[g],s/top[g]),1.7))),o
def engine(T,no,keys):                                         # -> stereo sound of one car, as loud as it is near (1 at 4 m)
    a=max(0,int((float(film_second(4835))-T.t0)*SR)); t=T.t()[a:]; n=len(t); ks=keys+[(5532,40+.35*keys[-1][1],keys[-1][2]*.7),(5552,110+.3*keys[-1][1],0),(5580,250,-.15),(5620,430,-.3),(5700,760,-.4),(5800,1100,-.4)]; ks=[(4785,500,.05),(4835,270,.2),(4855,141,.45),(4890,86,.75),(4915,108,.85)]+ks; q=sorted((float(film_second(k[0])),np.log(k[1]),k[2]) for k in ks); X=[k[0] for k in q]
    d=np.exp(soft(np.interp(t,X,[k[1] for k in q]),.16)); pan=soft(np.interp(t,X,[k[2] for k in q]),.12); w=soft(np.gradient(d)*SR,.05); r=rng(no*7+1)
    lag=np.clip(d/88.,0,1.1)*np.where(np.isin(no,(17,4,13,15,11)),1,.25); p=sorted((float(film_second(k)),v) for k,v in PACE); v=np.interp(t+lag+r.uniform(-.18,.18),[k[0] for k in p],[k[1] for k in p])*(1+.020*(wander(n,.35,no+50)-.5)); roam=np.interp(t,[float(film_second(5090)),float(film_second(5165))],[1,0]); v*=1-.42*roam*wander(n,.55,no+60)**1.5; u,shift=gears(soft(v,.15),no+3)
    pull=np.clip(np.gradient(soft(v,.2))*SR*4+.80,.30,1.)       # how much gas
    for i,s in shift: m=int((.055 if s>0 else .10)*SR); pull[i:i+m]*=.25 if s>0 else 1.; 
    pull=soft(pull,.010); f=(152+4*(no%5))*u*(1+.016*(wander(n,9,no+9)-.5)+.012*(wander(n,2.1,no+8)-.5)+.034*(wander(n,60,no+7)-.5))*340/(340+np.clip(w,-90,90)); ph=np.cumsum(f)/SR+r.random(); i=(ph%1)*4096; j=i.astype(int); z=i-j; B,D=shape(no+100); br=B[j]*(1-z)+B[j+1]*z; dk=D[j]*(1-z)+D[j+1]*z
    near=np.exp(-d/38); y=(br*near*(.35+.65*pull)+dk*(1-.45*near))*(.45+.55*pull); y*=.80+.40*wander(n,38,no+20)*wander(n,71,no+21,.5,1.5)
    y=np.tanh(.8*y); y=band(y,95,5600,1); y=y+.40*band(y,700,1700)+.45*band(y,110,260); hiss=rng(no+30).standard_normal(n); tyre=band(hiss,180,900,1)/.16+.50*band(hiss,900,3200,1)/.30*(.5+.5*wander(n,11,no+31)); y=y/rms(y[len(y)//3:2*len(y)//3])+.36*tyre*np.exp(-d/14)*np.minimum(1,v/.8)
    y=band(y,0,1500,1)*(1-np.exp(-d/70))+y*np.exp(-d/70); g=(4/np.maximum(d,3.4))**.80*np.exp(-d/420)*(1+(.9 if no else 0)*np.exp(-(d/7.5)**2))*(1-roam*(1-1.7*wander(n,.7,no+61)**1.6)); o=np.zeros((T.n,2)); o[a:]=place(y*g,np.clip(pan*1.35,-.9,.9)); return o

def make():
    T=Track(FROM,TO); n=T.n; S=lambda k:int((float(film_second(k))-T.t0)*SR)
    # ---------- the wind of her own flight: loud in the dive, almost still in the street, strong over the harbour and in the race
    W=wind(n,11,120,560,.16,.45); far=[(4290,-26.5),(4325,-26),(4360,-28),(4400,-31),(4435,-34),(4465,-38),(4560,-40),(4598,-40),(4612,-37),(4622,-33.5),(4639,-29.5),(4790,-28),(4835,-28),(4875,-28.5),(4900,-30.5),(4924,-34),(5005,-35),(5072,-34),(5096,-30),(5130,-26),(5165,-27),(5205,-30),(5300,-31),(5395,-30),(7060,-30),(7110,-32),(7160,-32.5),(7250,-31.5),(5440,-31),(5480,-28.5),(5520,-27.5),(5560,-28.5),(5600,-31),(5700,-32)]
    T.amb(W,far)
    for i,(p,s,side,l) in enumerate(((4297,1.4,.6,-24),(4316,1.5,-.6,-24),(4337,1.5,.5,-24.5),(4358,1.4,-.7,-25),(4378,1.4,.6,-26),(4397,1.2,-.5,-27),(4414,1.2,.6,-28))): x=lean(2000+7*i,s,190,820); T.put(x,p-.45*s*FPS,l,np.linspace(-.3*side,side,len(x)))      # the dive: long pulls of air, now left, now right
    T.amb(band(rng(12).standard_normal(n),90,380)*(.25+.75*wander(n,8.5,13)*wander(n,2.2,14,.3,1.)),[(4290,-33),(4400,-38),(4470,-44),(4598,-44),(4639,-37),(4830,-34),(4924,-39),(5110,-36),(5240,-35),(7100,-36),(5500,-33),(5600,-37),(5700,-38)],.05)   # her skirt in it
    T.amb(band(rng(15).standard_normal(n),1100,3400,1)*wander(n,11,16)**2*wander(n,.9,17,.3,1.),[(4290,-46),(4440,-54),(4600,-54),(4639,-48),(4835,-46),(4924,-52),(5110,-47),(5300,-47),(7200,-49),(5500,-45),(5700,-49)],-.05)   # the straw behind her, dry
    # ---------- the city: hum of a great town, its traffic, from above, from within, from the water
    hum=band(noise(n,20,.5),48,170)+.16*band(noise(n,21,.8),170,520); hum*=(.75+.5*wander(n,.23,23))[:,None]; T.amb(hum,[(4290,-33),(4360,-32),(4440,-32),(4600,-32),(4680,-33),(4760,-33.5),(4860,-34),(4930,-31.5),(4990,-32),(5110,-32),(5200,-36),(5400,-40),(7299,-40),(5520,-33.5),(5600,-34),(5700,-36)])
    # its traffic: many wheels on many streets, on either side by itself, swelling and going as the lights change; higher up only a breath of it
    wash=np.stack([band(noise(n,24+k,0.)[:,0],210,900,1)*(.25+wander(n,.31,26+k)*wander(n,.9,28+k,.4,1.)) for k in (0,1)],1); wash=wash+.35*wash[:,::-1]; T.amb(wash,[(4290,-39),(4360,-36),(4420,-34.5),(4475,-35),(4560,-35),(4610,-35.5),(4639,-38),(4790,-37.5),(4860,-38),(4925,-36),(4995,-35.5),(5080,-35),(5130,-36.5),(5200,-42),(5400,-46),(7299,-45),(5500,-39),(5560,-38),(5620,-41),(5700,-44)])
    # far off, once, somebody is in a hurry: a siren between the houses, more its echo than itself, up and down without a tune
    m=int(4.6*SR); u=np.arange(m)/SR; f=620+190*np.sin(2*np.pi*.36*u-1.4+.5*np.sin(u*.7))+22*(wander(m,3,31)-.5); y=band(tone(f*(1+.02*(wander(m,30,32)-.5)),33,((1,1.),(2,.5),(3,.35))),0,1500,1)*np.sin(np.pi*u/u[-1])**1.5*wander(m,1.1,34,.25,1.); T.ambput(room(place(y,np.linspace(.75,.45,m)),2.6,1.6,35,300,1800),4300,-42.5)
    r=rng(22)                                                  # single cars in the streets below, each comes and goes on its side; no horns
    for k in range(84):
        q=4300+k*(1090/84)+r.uniform(-9,9); street=4430<q<4615; m=int(r.uniform(1.8,3.6)*SR); u=np.linspace(-1,1,m); x=rng(300+k).standard_normal(m); w=np.exp(-(u/.42)**2); f=r.uniform(46,74)*(1-.05*np.tanh(u*4)); y=band(x,120,480)*w+.45*band(x,480,1300,1)*w**2.2+.05*tone(f,k,((1,1.),(2,.8),(3,.5),(4,.35),(6,.2)))*w; s=r.choice([-1,1])*r.uniform(.25,.9)
        lv=-33.5 if street else -36 if q<4760 else -39.5 if q<4900 else -34.5 if q<5130 else -38; T.ambput(place(y*np.minimum(1,(1-np.abs(u))*8),np.clip(s*(1-.9*(u+1)*r.choice([0,1,1])),-.9,.9)),q-m/SR*15,lv+r.uniform(-3,2))
    # an evening in the street: people at their tables below and on the balconies, a murmur nobody can understand, now and then a laugh; plates, glasses, spoons
    a,b=S(4385),S(4662); m=b-a; y=room(murmur(m,36,24),1.3,.7,37,250,3200)[:m]; y=band(y,170,2300,1); g=np.interp(np.arange(m)/SR+T.t()[a],[float(film_second(q)) for q in (4385,4425,4455,4480,4550,4600,4622,4640,4662)],[-50,-40,-34,-33,-32.5,-32.5,-36,-43,-52]); T.y[a:b]+=AMBIENT*y/rms(y)*db(g)[:,None]*np.minimum(1,np.minimum(np.arange(m),np.arange(m)[::-1])/SR/.4)[:,None]
    for k,(q,f,l,z,c) in enumerate([(4446,205,-37,-.6,5),(4471,290,-35.5,.5,6),(4562,165,-36,-.45,5),(4583,310,-35,.65,7),(4607,240,-37,-.7,5)]): T.ambput(room(place(laugh(600+k,f,c),z),1.2,.8,37,300,3500),q,l)
    r=rng(38)
    for q in np.concatenate([r.uniform(4428,4482,17),r.uniform(4548,4628,27)]): T.ambput(room(place(crockery(int(r.integers(1,1<<30))),r.uniform(-.9,.9)),.8,.5,39,500,6000),q,r.uniform(-47,-37.5))
    # the harbour front and the terraces behind it, wider and thinner
    a,b=S(4770),S(5100); m=b-a; y=band(room(murmur(m,43,16),1.9,1.2,44,250,2600)[:m],170,1700,1); g=np.interp(np.arange(m)/SR+T.t()[a],[float(film_second(q)) for q in (4770,4800,4860,4925,4995,5060,5100)],[-50,-41,-39.5,-39,-39,-40,-50]); T.y[a:b]+=AMBIENT*y/rms(y)*db(g)[:,None]*np.minimum(1,np.minimum(np.arange(m),np.arange(m)[::-1])/SR/.4)[:,None]
    # a scooter comes up the street under her, close below at 4588, and goes off to the right
    m=int(3.4*SR); u=np.linspace(-1,1,m); T.put(room(place(scooter(m,45)*np.exp(-((u-.05)/.42)**2)*np.minimum(1,(1-np.abs(u))*6),np.interp(u,[-1,-.2,.3,1],[-.35,-.2,.35,.8])),.9,.35,46,200,2500),4536,-28.5)
    # a dog somewhere behind the houses, twice
    def bark(k): m=int(.17*SR); u=np.linspace(0,1,m); q=np.cumsum(np.interp(u,[0,.25,1],[330,440,260])*(1+.08*(wander(m,60,k)-.5)))/SR%1; return band((1-q)**2-.33+.25*rng(k).standard_normal(m),480,1500,1)*np.sin(np.pi*u**.5)**1.2
    for q,l in ((4398,-39),(4408.5,-40.5),(5012,-42),(5019,-41)): T.ambput(room(place(bark(int(q)),-.7 if q<4900 else .6),1.8,1.4,47,250,2500),q,l)
    # the fountain on the corner below her on the left, nearest at about 4448
    a,b=S(4377),S(4595); m=b-a; x=noise(m,40,.6); dr=np.zeros((m,2)); r=rng(41)
    for k in range(1500): i=r.integers(0,m-900); q=int(r.uniform(.004,.018)*SR); f=r.uniform(480,1900); dr[i:i+q]+=(np.sin(2*np.pi*f*np.arange(q)/SR*(1+.5*np.arange(q)/q))*np.exp(-np.arange(q)/q*4.5)*r.random()**2)[:,None]*np.array([r.uniform(.5,1),r.uniform(.4,.8)])
    y=band(x,380,1900,1)*(.55+.45*wander(m,7,42)[:,None])/.3+3.4*dr; g=np.interp(np.arange(m)/m,[0,.24,.48,.72,1],[0,.35,1,.45,0]); T.ambput(y*g[:,None]*np.array([1.2,.62]),4377,-30)
    # houses pass: a swell of air on their side, the nearer and faster the stronger
    for k,(q,d,s,v) in enumerate(HOUSES):
        sec=float(np.clip(5.2*d/v,.55,2.3)); T.put(whoosh(sec,60+k,120,460+5.5*v,.52),q-sec*.52*30,-25+9*np.log10(v/80)-11*np.log10(d/12),s)
    # awnings, washing, pennants and flower boxes beside her in the street
    r=rng(70)
    for k,q in enumerate([*np.linspace(4434,4476,9),*np.linspace(4551,4624,17)]): T.put(flap(80+k,int(r.integers(2,6)),r.uniform(4.5,8.5),r.uniform(80,150),r.uniform(550,1000)),q+r.uniform(-4,4),r.uniform(-34.5,-27),(-1)**k*r.uniform(.35,.9))
    # four cats on a balcony on the left see her coming (18 m at 4470): one says something
    T.put(room(place(meow(),-.55),.9,.3,71,300,3500),4462,-28.5)
    # the bunch of balloons: strings into her hand 4563, torn back, let go 4595, away over the roofs
    for k,(q,f,s,l,z) in enumerate([(4554,620,.07,-41,.18),(4561,760,.10,-35.5,.2),(4564.5,560,.16,-33,.22),(4568,840,.07,-37,.12),(4574,690,.12,-36,.25),(4581,590,.08,-39,.15),(4588,800,.10,-37.5,.22),(4594,640,.15,-34.5,.2),(4598,880,.08,-38,.25),(4605,720,.09,-42,.3)]): T.put(rubber(90+k,f,s,1.25 if k%2 else .82),q,l+5,z)
    for k,(q,l) in enumerate([(4552,-41),(4558,-38),(4563,-34),(4566,-36),(4571,-37),(4577,-40),(4585,-39),(4592,-38),(4596,-35.5),(4601,-39),(4608,-43)]): T.put(bump(110+k,185+23*(k*5%7)),q,l+5.5,.05+.05*(k%5))
    r=rng(125)                                                 # their strings: they run through her fingers, are pulled tight, hum dully in the wind, slip away
    for q,sec,l,lo,hi in ((4561.5,.22,-32,700,3000),(4568,.35,-38,500,2200),(4579,.40,-40,500,2200),(4593.5,.34,-31,800,3400)): m=int(sec*SR); u=np.linspace(0,1,m); T.put(band(r.standard_normal(m),lo,hi,1)*(.3+.7*wander(m,48,int(q)))*np.sin(np.pi*u)**.8,q,l,.22)
    m=int(1.1*SR); T.put(band(r.standard_normal(m),95,190,1)*(.4+.6*wander(m,13,126))*np.sin(np.pi*np.linspace(0,1,m)),4564,-34,.2)
    for k in range(9): T.put(place((rubber if k%3 else bump)(127+k,(500+70*(k*4%7)) if k%3 else 200+15*k),.25+.04*k),4597+k*3.1+r.uniform(-1,1),-33-1.5*k)
    T.put(whoosh(.45,120,180,1100,.4),4562,-30,.25); T.put(whoosh(.9,121,150,950,.35),4591,-28.5,.25)
    # the helicopter crosses from right to left, 96 m away at 4825
    H=[(4553,178,.74),(4571,169,.54),(4595,193,.35),(4619,226,.20),(4637,231,.07),(4783,219,.01),(4795,179,-.18),(4807,135,-.44),(4819,102,-.77),(4825,96,-.91),(4837,107,-.97),(4855,147,-.92),(4885,198,-.93),(4921,206,-.80)]; a,b=S(4553),S(4924); t=T.t()[a:b]; hs=[float(film_second(q[0])) for q in H]; d=np.exp(soft(np.interp(t,hs,[np.log(q[1]) for q in H]),.3)); pn=soft(np.interp(t,hs,[q[2] for q in H]),.3); w=np.gradient(d)*SR; ph=np.cumsum(12.6*340/(340+soft(w,.2)))/SR; p=ph%1
    chop=np.exp(-((p-.3)/.10)**2)+.35*np.exp(-((p-.62)/.16)**2); x=rng(130).standard_normal(b-a); y=(band(x,55,240)/.11+.40*band(x,240,900,1)/.2*np.exp(-d/200))*(.18+chop)+.14*tone(np.full(b-a,86.)*(1+.01*(wander(b-a,3,131)-.5)),132,((1,1.),(2,.6),(3,.5),(5,.25))); y*=(80/d)**.95*np.minimum(1,np.minimum(np.arange(b-a),np.arange(b-a)[::-1])/SR/1.5); T.put(place(y,pn),4553,-28.5)
    # ---------- the harbour under her: small water against many hulls
    sea=band(noise(n,140,.9),160,760,1)*(wander(n,.9,141)*wander(n,2.3,142,.35,1.))[:,None]+.18*band(noise(n,143,.9),800,2600,1)*(wander(n,1.7,144)**3)[:,None]; T.amb(sea,[(4290,-60),(4639,-54),(4785,-36),(4815,-31.5),(4860,-31),(4885,-34),(4924,-39),(4995,-44),(5120,-42),(5180,-48),(5400,-60),(7299,-60),(5500,-50),(5545,-37.5),(5600,-32.5),(5650,-31),(5700,-31)])
    deep=band(noise(n,145,.9),55,240)*(.2+wander(n,.37,146)*wander(n,.8,147,.5,1.))[:,None]; T.amb(deep,[(4290,-70),(4639,-60),(4800,-37),(4870,-36),(4924,-42),(5180,-60),(5500,-55),(5560,-39),(5620,-34),(5700,-33.5)])     # the swell against the mole
    r=rng(148)                                                  # boats side by side: water slaps under them, halyards knock on their masts, some close together, then nothing for a while
    for k in range(19): T.ambput(room(place(slap(700+k),r.uniform(-.7,.9)),.7,.3,149,200,2500),r.uniform(4774,4896),r.uniform(-39,-31.5))
    q=4772.
    while q<4926:
        z=r.uniform(-.6,.9); g=r.uniform(-42,-34.5)-(3 if q>4895 else 0); k=int(r.integers(1,5)); v=int(r.integers(1,1<<30))
        for i in range(k): T.ambput(room(place(rigging(v+(i%2)),z),1.3,.5,149,500,5000),q,g+r.uniform(-5,0)); q+=r.uniform(1.6,7.5)
        q+=r.uniform(1,11)
    for q,f,h,l,z in ((4797,.52,1.05,-43,-.6),(4803,.40,1.16,-44,-.5),(4871,.55,.95,-42.5,.8),(4908,.45,1.1,-44,.3),(5562,.6,1.02,-44,.6),(5611,.45,1.12,-45.5,.4)): T.bird(room(place(gull(int(q)+7,f,h,.35),z),2.,1.5,165,300,3500),q,l)       # others of them, far out
    # the gull at her right hand: it comes from behind, hangs beside the cat, she shoos it away (flicks at 4824 and 4840-4849), it takes fright
    inc=lambda x:np.interp(x,[-1,5,20,36],[.42,.80,.80,.30]); ph=np.cumsum([inc(x) for x in range(-107,91)]); ph+=np.pi/2-ph[3+107]; amp=lambda x:np.interp(x,[-105,-70,-52,-40,-29,-24,-18,-13,-7,-2,3,8,20,29,38,60],[.85,.85,.62,.40,.34,.62,.38,.52,.36,.36,.75,1.05,1.,.62,.18,.12]); k0=np.floor(ph/(2*np.pi)); near=[(4744,4.7,.65),(4770,3.3,.62),(4794,3.4,.4),(4824,3.1,.28),(4849,2.75,.34),(4866,3,.42),(4884,4.9,.5),(4902,8.5,.6),(4920,15,.66),(4937,21,.68)]
    for i in np.nonzero(np.diff(k0))[0]:
        x=i-107; q=4849+x; d=np.interp(q,[a[0] for a in near],[a[1] for a in near]); s=np.interp(q,[a[0] for a in near],[a[2] for a in near]); A=amp(x)
        if A>.2: T.bird(beat(150+i,A),q-1,-24+15*np.log10(A)-14*np.log10(d/3),s+.1)
    T.bird(room(place(gull(160,.66,1.,.28),.55),1.1,.22,161,300,4000),4786,-28.5); T.bird(room(place(gull(162,.46,1.13,.42),.45),1.1,.22,163,300,4000),4850,-26)
    T.put(whoosh(.30,164,220,1300,.45,1.5),4821,-33,.25); T.put(whoosh(.38,165,200,1500,.45,1.5),4840,-29.5,.28)
    # ---------- the glass wall on her left, 5027-5069 an arm's length away: her own wind comes back from it, the nearer the higher
    a,b=S(4975),S(5108); m=b-a; q=np.interp(T.t()[a:b],[float(film_second(4975)),float(film_second(5108))],[4975,5108]); gap=.47+2e-4*np.maximum(0,5032-q)**3+.004*np.maximum(0,q-5072)**2.2+.13*(wander(m,1.6,174)-.5); x=wind(m,170,170,1500,.32,.35); x=x.mean(1); tau=2*(gap+.35)/340*SR; i=np.arange(m)-tau; back=np.interp(i,np.arange(m),x,left=0); back2=np.interp(np.arange(m)-2*tau,np.arange(m),x,left=0)
    y=np.stack([.62*x+.72*back+.18*back2,.62*x+.30*back],1); g=np.interp(q,[4975,5000,5024,5034,5066,5078,5090,5108],[0,.22,.75,1,1,.8,.22,0]); T.put(y*g[:,None],4975,-25.5); T.put(whoosh(.7,171,170,1500,.42),5074,-25,-.75)
    a,b=S(5027),S(5070); m=b-a; x=rng(172).standard_normal(m); T.put(band(x,700,2300,1)*(wander(m,24,173)**2)*np.sin(np.pi*np.arange(m)/m)**.4,5027,-38,-.45)      # her finger tips on the pane
    for k,(q,f) in enumerate(((5033,520),(5046,610),(5057,470))): T.put(rubber(175+k,f,.09+.03*k,1.15),q,-41,-.45)             # skin sticks and slips on it
    # ---------- the race: heard as a howl over the roofs first, then she is among them.
    eng=np.zeros((n,2))
    for no,keys in CARS.items(): eng+=engine(T,no,keys)*(.44 if no==0 else 1.)
    echo=room(eng[:,::-1],.55,1.,180,250,2600)[:n]-np.pad(eng[:,::-1],((0,0),(0,0))); echo*=1.28; lift=T.level([(4840,-15.5),(4900,-15.5),(5000,-13),(5100,-13),(5135,-17.5),(5170,-23.5),(5237,-24),(5300,-26),(5345,-25.5),(5395,-26.5),(7045,-26),(7070,-20.5),(7105,-20.5),(7140,-25),(7180,-27.5),(7212,-29.5),(7250,-30),(7299,-30),(5425,-28),(5455,-26.5),(5480,-24.5),(5515,-22.5),(5560,-18.5),(5620,-18.5),(5700,-21.5)])/1.35
    ec=T.curve([(4840,.55),(5110,.5),(5160,.28),(5200,.32),(5237,.42),(5262,.22),(5312,.20),(5322,.42),(5368,.42),(5376,.34),(5392,.18),(7010,.12),(7120,.16),(7136,.44),(7184,.44),(7194,.12),(7299,.12),(5480,.12),(5515,.3),(5560,.6),(5700,.8)])      # walls of stands give it back
    for q,d,k in OVER: ec+=.30*k*np.exp(-((T.t()-float(film_second(q)))/(.10*k))**2)
    T.y+=(eng+echo*soft(ec,.03)[:,None])*(lift*np.interp(T.t(),[float(film_second(4840)),float(film_second(4915))],[.1,1])**1.5)[:,None]
    # what gives them weight: the push of the big engines in the chest, the floor of the cars drumming on the road, the turbo that breathes in as the gas comes, the brakes that rub before the bends
    low=np.abs(eng).mean(1); low=soft(low,.06); press=band(noise(n,185,.4),42,135)*(low*(.6+.8*wander(n,7.5,186)))[:,None]; T.y+=press/rms(press[S(5237):S(5390)])*db(-29.5)*np.interp(T.t(),[float(film_second(q)) for q in (5130,5200,5470,5540)],[0,1,1,0])[:,None]
    rub=band(noise(n,187,.5),620,1900,1)*(wander(n,17,188,.4,1.)*wander(n,1.4,189,.3,1.))[:,None]; T.bed(rub,[(4290,-90),(5136,-70),(5148,-41),(5186,-37),(5204,-42),(5215,-70),(7066,-70),(7078,-40),(7102,-37.5),(7114,-46),(7124,-75),(5700,-90)],.1)
    # the people behind the fences: thousands of voices that run into one another, a roar that rises as the cars come and falls back; no word in it
    a,b=S(5010),S(5575); m=b-a; pic=lambda p:p if p<=5400 else 7000+p-5401 if p<=5700 else p-300
    cr=murmur(m,190,34,1.6,.8,.75,150,390); cr=room(cr,1.5,1.,191,250,2800)[:m]; body=band(noise(m,192,.9),330,1250,1)+.45*band(noise(m,193,.9),900,2100,1); cr=band(cr/rms(cr)+.75*body/rms(body)*wander(m,2.2,194,.55,1.)[:,None],220,2600,1)*wander(m,.6,195,.6,1.25)[:,None]
    P=[(5010,-52),(5090,-42),(5130,-36),(5160,-31.5),(5185,-28.5),(5230,-29.5),(5262,-33),(5290,-34),(5318,-30.5),(5372,-29.5),(5396,-33.5),(5425,-35),(5470,-37.5),(5500,-34),(5520,-30),(5562,-30),(5590,-34),(5650,-38.5),(5690,-37),(5706,-31.5),(5730,-32),(5762,-34.5),(5800,-38),(5830,-42),(5875,-50)]; g=np.interp(T.t()[a:b],[float(film_second(pic(q))) for q,_ in P],[v for _,v in P]); cr=np.stack([cr[:,0]*(1+.25*np.sin(np.arange(m)/SR*.9)),cr[:,1]*(1-.25*np.sin(np.arange(m)/SR*.9))],1)
    T.y[a:b]+=AMBIENT*cr/rms(cr)*db(g)[:,None]*np.minimum(1,np.minimum(np.arange(m),np.arange(m)[::-1])/SR/.5)[:,None]
    # behind the cars the air is torn: it tugs at broom, hat of hair and dress, in blows that never come evenly
    tug=band(noise(n,196,.6),48,260)*(np.clip(wander(n,6.5,197)*1.8-.55,0,1)*wander(n,1.1,198,.35,1.))[:,None]+.30*band(noise(n,199,.7),260,1100,1)*(np.clip(wander(n,9.,197)*1.8-.6,0,1))[:,None]; T.amb(tug,[(4290,-60),(5100,-52),(5165,-38),(5215,-31.5),(5262,-28.5),(5330,-29.5),(5395,-29),(7040,-31),(7070,-35),(7130,-34.5),(7165,-33),(7200,-34.5),(7299,-35),(5440,-32),(5480,-30),(5520,-32),(5560,-36),(5620,-42),(5700,-46)])
    # cars on the open road beside the lap, one after the other
    r=rng(205)
    for k in range(11): T.put(place(whoosh(r.uniform(.7,1.2),206+k,110,650,.5,1.3),-.7),7030+k*8.2+r.uniform(-3,3),r.uniform(-35,-30.5))
    for k,(q,d,z) in enumerate(OVER): T.put(under(190+k,z),q-.24*z*30,-25-9*np.log10(d/5))
    # the wet road under her: spray and rolling, deep in the race only
    road=band(noise(n,200,.8),150,850,1)/.16+.42*band(noise(n,201,.8),850,2600,1)/.26*(.45+.55*wander(n,6,202))[:,None]; T.amb(road,[(4290,-90),(5140,-70),(5185,-40),(5225,-31),(5240,-29.5),(5300,-29),(5398,-30),(7020,-32),(7045,-38),(7080,-41),(7115,-37),(7140,-31),(7165,-30),(7195,-34),(7299,-34),(5450,-32.5),(5480,-34),(5500,-42),(5530,-66),(5700,-90)])
    # masts of the floodlights go by on both sides
    r=rng(210)
    for k in range(34):
        q=5236+k*12.6+r.uniform(-1.5,1.5); q=q if q<=5400 else 7000+(q-5400)
        if q<7290 and not 7030<q<7132: T.put(whoosh(.20+.05*r.random(),211+k,170,850,.5,1.2),q-3.5,-34+r.uniform(-2.5,1.5),(-1)**k*.75)
    for k,q in enumerate(np.arange(5405,5478,12.8)): T.put(whoosh(.22,250+k,170,850,.5,1.2),q-3.5,-34.5,(-1)**k*.75)
    dist=lambda no,q:float(np.exp(np.interp(film_second(q),*zip(*sorted((float(film_second(k[0])),np.log(k[1])) for k in CARS[no])))))
    side=lambda no,q:float(np.interp(film_second(q),*zip(*sorted((float(film_second(k[0])),k[2]) for k in CARS[no]))))
    for k,(a,b,no,s) in enumerate(HITS): T.put(scrape((b-a+3)/30,260+k),a,-27-15*np.log10(max(dist(no,(a+b)/2),4)/4),s)
    for k,(q,no) in enumerate(LIFT): T.put(room(pops(280+k,2+k%3),.5,.3,281,150,2500),q,-23-14*np.log10(max(dist(no,q),4)/4),side(no,q))
    # ---------- joins its neighbours: one second in, one second out behind the last picture; what has burst before that rings out
    # the letter for the driver (39p_letter.js; its numbers are pictures of the film): the backpack swings round into her lap, its lid, paper drawn out and fluttering in the wind of the ride, a glove closes round it, it goes down into the cockpit unopened, the backpack swings back on, the glove comes up again for the thumb
    pic=lambda p:p if p<=5400 else 7000+p-5401 if p<=5700 else p-300; r=rng(301)
    def crackle(sec,seed,lo,hi,rate):                      # paper: many tiny folds, each a dry tick, over a thin rustle
        n=int(sec*SR); g=rng(seed); y=np.zeros(n)
        for k in range(int(sec*rate)):
            a=int(g.random()*n*.96); m=min(n-a,int(SR*g.uniform(.002,.009))); y[a:a+m]+=g.standard_normal(m)*np.exp(-np.arange(m)/m*4)*g.random()**2
        return band(band(y,lo,hi,1)+.10*band(g.standard_normal(n),lo,hi,1)*np.abs(band(g.standard_normal(n),3,14,1))*9,0,3400,2)*np.sin(np.pi*np.linspace(0,1,n))**.6
    def tick(seed,lo,hi,d,f,b): m=int(.16*SR); q=np.arange(m)/SR; return band(band(rng(seed).standard_normal(m),lo,hi,1),0,4800,1)*np.exp(-q/d)+b*np.sin(2*np.pi*f*q)*np.exp(-q/(d*2.2))
    def thud(seed,lo,hi,d,sec=.22): m=int(sec*SR); q=np.arange(m)/SR; return band(rng(seed).standard_normal(m),lo,hi,1)*np.exp(-q/d)*np.minimum(1,q/.004)
    def rasp(sec,seed,lo,hi,rate=30): m=int(sec*SR); g=rng(seed); return band(g.standard_normal(m),lo,hi,1)*(.15+wander(m,rate,seed+1)**2)*np.sin(np.pi*np.linspace(0,1,m))**.7                     # webbing, cloth, leather drawn over something
    T.put(rasp(.62,330,350,2100),pic(5572),-31,-.4); T.put(crackle(.95,319,200,1300,45),pic(5583),-27,-.35); T.put(whoosh(.55,320,220,1100,.6,1.4),pic(5596),-29,-.3)       # a strap slides off her arm, the backpack comes round
    T.put(thud(321,70,420,.045),pic(5612),-25.5,-.3); T.put(rasp(.30,331,300,1700),pic(5613),-34,-.3)                                                                        # and settles on her lap
    T.put(room(tick(303,1500,4600,.006,2350,.25),.5,.10,304,400,5000),pic(5620),-24.5,-.35); T.put(crackle(.50,302,250,1500,60),pic(5622),-26,-.35)                          # the buckle, the lid goes up, leather bends
    T.put(whoosh(.34,332,170,900,.6,1.4),pic(5630),-32,-.35); T.put(thud(333,110,900,.030),pic(5637.5),-27,-.4)                                                              # and falls back behind the bag
    T.put(rasp(.32,334,400,2300,40),pic(5640),-31,-.3); T.put(crackle(.34,335,900,4200,120),pic(5645),-28.5,-.3)                                                             # her hand goes in, feels for it
    T.put(crackle(.62,305,1300,6000,190),pic(5649),-22.5,-.3); T.put(whoosh(.30,306,700,2800,.6,1.4),pic(5656),-29,-.25)                                                     # out it comes
    for k,p in enumerate((5662,5668,5673,5679,5685,5690,5696)): T.put(crackle(r.uniform(.20,.34),340+k,1100,5000,120),pic(p+r.uniform(-1,1)),-29+r.uniform(-2,3),-.2+.05*k)       # the wind of the ride makes it flutter between them
    m=int(1.5*SR); T.put(band(rng(336).standard_normal(m),240,1500,1)*np.clip(wander(m,19,337)*1.9-.7,0,1)*np.sin(np.pi*np.linspace(0,1,m))**.6,pic(5660),-33,-.1)
    T.put(rasp(.30,338,500,2300),pic(5682),-33,.3); T.put(thud(339,220,1500,.018,.12),pic(5692),-28,.15); T.put(crackle(.24,311,1200,5200,240),pic(5692),-24,.15); T.put(crackle(.16,312,1200,5200,160),pic(5702),-28,.2)      # the arm comes up, the glove closes round it, she lets go
    T.put(crackle(.40,315,900,4400,150),pic(5711),-25.5,.4); T.put(thud(313,90,700,.035,.18),pic(5722),-26,.45); T.put(rasp(.25,314,300,1600),pic(5724),-32,.45)              # paper sliding down into the cockpit; tucked away: a soft pat on the overall
    T.put(whoosh(.30,341,170,900,.6,1.4),pic(5714),-32,-.4); T.put(thud(342,130,1000,.028),pic(5721),-28,-.4); T.put(room(tick(322,1400,4000,.006,2100,.2),.5,.10,323,400,5000),pic(5723),-29,-.4)     # lid over and shut
    T.put(crackle(.75,324,200,1300,45),pic(5727),-30,-.4); T.put(whoosh(.50,325,200,1000,.6,1.4),pic(5732),-31,-.4); T.put(rasp(.45,343,350,2000),pic(5738),-32,-.35); T.put(thud(344,70,380,.045),pic(5744),-29.5,-.3)      # the backpack on her back again
    T.put(whoosh(.34,318,240,1300,.55,1.3),pic(5735),-30,.35); T.put(rasp(.18,345,500,2200),pic(5742),-34,.35)                                                               # the arm comes up once more: the thumb
    T.put(whoosh(1.5,346,110,900,.62,1.4),pic(5768),-24.5,-.15)                                                                                                             # and she lifts off from between the cars
    t=T.t(); a,b=float(film_second(FROM)),float(film_second(TO)); T.y*=(np.sin(np.pi/2*np.clip(t-a,0,1))*np.cos(np.pi/2*np.clip(t-b,0,1)))[:,None]
    # ---------- shells: over the city far off, over the bay nearer
    for k,(q,d,s,kind) in enumerate(CITY_SHELLS+BAY_SHELLS):
        bay=k>=len(CITY_SHELLS); T.put(burst(d,kind,400+3*k)*np.array([1-.5*s,1+.5*s]),float(when(q))+DELAY*d/340*30,(-19 if bay else -23.5)-20*np.log10(d/700),0)
        T.put(echo_(700+k,1.15+.12*(k%4),420 if bay else 330),float(when(q))+DELAY*d/340*30,(-27.5 if bay else -32)-14*np.log10(d/700))                 # back from the mountains on the left
        if bay: m=int(.30*SR); u=np.arange(m)/SR; T.put(place((np.sin(2*np.pi*np.cumsum(64+50*np.exp(-u/.02))/SR)+.7*band(rng(800+k).standard_normal(m),90,500,1))*env(m,.003,.045),s*.8),float(when(q))-31-(k%3)*5,-34-12*np.log10(d/700))      # its mortar on the raft, a second before
    # the people along the shore look up: a long low ah after the great ones
    m=int(2.6*SR)
    for q,l in ((5557,-41),(5612,-38.5),(5655,-37)): y=band(room(murmur(m,int(q),18,.8,.95,.95,130,330)*np.sin(np.pi*np.linspace(0,1,m)**.6)[:,None]**1.2,1.8,1.3,801,250,2200),200,1700,1); T.ambput(y*np.array([1.25,.6]),q,l)
    return T
