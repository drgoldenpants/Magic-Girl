"""part_sky.py - above the clouds, 3180 to 4290: thin high wind, clouds that brush past, the roll, her hands in the cloud, the airliner, the rocket, down through the cloud to the city.

All places are read out of the film (38q_high_sky.js, 38_above_scene.js, 38c_rocket.js and the drawn pictures): distances in metres from the eye, sides as they are in the picture.
A sound comes with its picture, not later by its way through the air: from the rocket that would be a whole second.
"""
import numpy as np
from kit import SKIPS,SR,Track,band,db,env,noise,place,rms,room,sweep,tone,wander,wind
FROM,TO=3180,4290
# clouds that pass close (-90 dB: this one is no longer in the picture, its line stays because the others take their noise by number; 0 at the end: she tears through it or it goes by under her): comes, nearest, gone, side at the end, dB
CLOUDS=[(3168,3186,3214,0,-27),(3214,3222,3228,-.6,-32),(3231,3239,3245,.6,-32),(3266,3273,3278,0,-26),(3270,3276,3281,.65,-30.5),(3383,3390,3395,.65,-30.5),(3392,3399,3405,0,-27),(3401,3408,3414,-.65,-30),(3468,3478,3485,.6,-31),(3482,3489,3494,.7,-29),(3487,3493,3498,-.6,-30.5),
 (3495,3502,3508,0,-26.5),(3514,3522,3528,.6,-31.5),(3523,3531,3537,.7,-28.5),(3532,3539,3545,-.6,-90),(3585,3593,3598,.7,-28.5),(3615,3621,3626,-.65,-29.5),(3617,3623,3628,.65,-30.5),(3623,3629,3634,0,-26),(3631,3639,3644,-.7,-28.5),(3647,3654,3660,0,-26),(3802,3809,3814,.7,-28.5),
 (3811,3818,3824,-.6,-31),(3828,3834,3840,0,-26.5),(3843,3851,3856,.7,-28.5),(3873,3880,3885,.6,-28.5),(3886,3895,3903,-.55,-32),(3903,3910,3916,0,-28.5),(3915,3921,3927,.4,-31.5),(3930,3936,3942,0,-30.5),(3936,3943,3948,.65,-31.5),(4034,4042,4048,-.65,-30),(4050,4058,4064,.6,-30.5),
 (4071,4079,4086,-.6,-31),(4172,4195,4215,0,-29),(4232,4247,4262,.1,-27)]
# a cloud near a place where pictures are left out is heard on both sides of it: mix.py lets the one side go over into the other there
CLOUDS+=[tuple(p+d for p in e[:3])+e[3:] for e in CLOUDS for a,b,*_ in SKIPS if a>FROM and b<TO for d in ([b-a] if a-45<e[1]<a else [a-b] if b<=e[1]<b+45 else [])]
# The film shows this stretch in 290 pictures less (HSHORT in src/38r_high_speed.js): what happens there goes by a clock of its own. The tables below and the numbers in make() are that clock, new() is the picture at which it stands there; only CLOUDS are pictures.
CLOCK=[(3180,3180),(3215,3215),(3240,3238),(3280,3256),(3310,3268),(3330,3277),(3339,3280.5),(3341,3381),(3400,3409),(3432,3435),(3462,3459),(3490,3481),(3530,3501),(3580,3531),(3611,3557),(3633,3577),(3664,3602),(3700,3622),(3750,3643),(3785,3657),(3802,3664.5),(3804,3805),(3820,3813),(3850,3843),(3885,3882),(3905,3905),(3923,3925),(3945,3950),(3962,3964),(3967,3966.5),(3969,4017),(3985,4024),(4010,4034),(4030,4043),(4060,4057),(4078,4071),(4094,4084),(4110,4097),(4128,4112),(4152,4138),(4175,4166),(4200,4196),(4215,4214),(4236,4236),(4262,4262),(4330,4330)]
def new(n): return float(np.interp(n,*zip(*CLOCK)))
# the picture turns once about her way: angle in degrees
ROLL=[(3380,-3),(3390,3),(3396,11),(3402,25),(3408,42),(3414,65),(3420,90),(3426,120),(3432,149),(3438,181),(3444,212),(3450,241),(3456,268),(3462,292),(3468,311),(3474,326),(3480,336),(3492,343)]
# airliner (she overtakes it): scene picture -> metres to the left, below, ahead of her as REL in src/38b_plane.js; scene picture 5165 is 3940 of the clock: there she is level with it. Here: metres away, share to the right (-1..1), metres ahead of its engines
REL=[(4930,52,22,700),(4990,40,16,400),(5035,31,12.5,185),(5065,26.5,10.6,94),(5084,24.5,9.8,67),(5103,23.4,9.3,47),(5123,22.7,9,32),(5143,22.3,8.9,19),(5163,22.3,8.9,6),(5183,23,9.2,-8),(5203,25,10,-26),(5230,30,12,-60),(5260,38,15,-120),(5330,58,23,-300)]
PLANE=[(f-1225,(x*x+y*y+(z+4)**2)**.5,-min(.9,x/(x*x+(z+4)**2)**.5),z+4) for f,x,y,z in REL]
# rocket: metres away, share to the right
ROCKET=[(3990,850,.30),(4008,746,.20),(4024,649,.13),(4040,555,.16),(4056,473,.22),(4072,406,.24),(4080,373,.24),(4088,340,.24),(4096,308,.23),(4104,276,.22),(4112,245,.25),(4120,217,.34),(4128,194,.46),(4136,180,.53),(4144,183,.54),(4152,202,.50),
 (4160,236,.44),(4168,282,.35),(4176,343,.25),(4184,418,.16),(4196,553,.15),(4208,720,.20),(4220,928,.18),(4232,1186,.14),(4248,1628,.09),(4264,2192,.06),(4290,3100,.05)]
def soft(x): x=np.clip(x,0,1); return x*x*(3-2*x)
def smooth(x,seconds): k=int(seconds*SR); w=np.hanning(k+2)[1:-1]; w/=w.sum(); p=np.pad(x,(k//2,k-1-k//2),'edge'); from_=np.fft.irfft(np.fft.rfft(p,2*len(p))*np.fft.rfft(w,2*len(p)))[k-1:k-1+len(x)]; return from_
def unit(x): return x/(rms(x)+1e-12)
def make():
    T=Track(FROM,TO+30,tail=.05); n=T.n
    c=lambda pts,s=.25: smooth(T.curve([(new(p),v) for p,v in pts]),s)                    # a value over time without corners
    on=lambda a,b: soft(T.curve([(new(a),0),(new(b),1)]))
    out=np.zeros((n,2)); add=lambda x,g: np.add(out,x*(np.asarray(g)[:,None] if np.ndim(g) else g),out=out)
    # ---- the wind up here: thin and high, little body; faster in the roll and on the way down
    fast=c([(3180,.5),(3230,.6),(3300,.95),(3391,1),(3436,1.25),(3490,1),(3700,1),(3900,.95),(4060,.8),(4170,.7),(4215,.8),(4250,1),(4290,.8)],1.)
    w=unit(wind(n,311,dark=230,bright=1100,air=.30,gust=.35)); add(w,db(-37+6*fast))
    high=np.stack([sweep(noise(n,320+k,0.)[:,0],760+520*fast+260*wander(n,.35,322+k)-130,.35) for k in (0,1)],1); add(unit(high)*wander(n,.5,325,.35,1)[:,None],db(-45+5*fast))     # a breath of a whistle, as in a gap; too wide for a note
    flap=unit(band(noise(n,330,.4),160,620)); ph=np.cumsum(7.5+4*wander(n,.8,331))/SR; add(flap*(np.maximum(0,np.sin(2*np.pi*ph))**3*wander(n,1.1,332,.15,1))[:,None],db(-45+9*fast))            # her dress
    # ---- clouds: a soft swell that ends sooner than it came, its colour sinks as it goes by
    for i,(a,m,b,side,level) in enumerate(CLOUDS):
        up,dn=T.curve([(a,0),(m,1)]) if a>FROM else np.ones(n),T.curve([(m,0),(b,1)]); e=soft(up)**1.6*(1-soft(dn)); k=np.nonzero(e>1e-5)[0]; lo,hi=k[0],k[-1]+1; s=slice(lo,hi)
        x=sweep(noise(hi-lo,400+i,0.)[:,0],260+520*soft(up[s])-330*soft(dn[s]),1.7,10)+.35*sweep(noise(hi-lo,440+i,0.)[:,0],1500+900*up[s]-1100*dn[s],1.4,8); x=unit(band(x,0,3800))*(.75+.5*wander(hi-lo,3.2,480+i))
        out[s]+=place(x,side*(.25+.75*soft(up[s])))*(e[s]*db(level))[:,None]
    # ---- the roll: sea and clouds, and with them the thick air, go once round her: right, over her, left, back below
    r=np.radians(c(ROLL,.3)); g=on(3388,3412)*(1-on(3462,3490)); low,thin=(unit(sweep(noise(n,s_,0.)[:,0],f*(1-.35*np.cos(r)),1.5,8)) for s_,f in ((350,330),(351,1250)))
    add(place(band(low,0,2500),.95*np.sin(r))*(.80+.20*np.cos(r))[:,None],g*db(-28.5)); add(place(band(thin,0,4500),.95*np.sin(r-.6)),g*db(-34))
    # ---- her hands run through the top of a cloud (39ed_cloud_hands.js), first the left, for a moment both, then the right: fine and soft, the fingers flutter in it. The seeds of the left one are the old ones
    for q,side,a,b,c_,d_ in ((360,-.55,3587,3598,3617,3627),(370,.55,3626,3637,3661,3670)):
        g=on(a,b)*(1-on(c_,d_)); x=sweep(noise(n,q,0.)[:,0],1500+500*wander(n,2.,q+1),1.6,6); fl=.6+.4*np.sin(2*np.pi*np.cumsum(13+5*wander(n,2.,q+2))/SR)*wander(n,3.,q+3); add(place(unit(x)*fl,side),g*db(-34)); add(place(unit(band(noise(n,q+4,0.)[:,0],180,520))*wander(n,5.,q+5,.4,1),side*.9),g*db(-35))
    # hem and straw draw their own wake in it, wide and dull; the cat dabs at it once and shakes the drops off its paw
    add(unit(band(noise(n,380,.7),110,420))*wander(n,2.4,381,.45,1)[:,None],on(3592,3616)*(1-on(3664,3684))*db(-39))
    k=int(.30*SR); T.y*=0; T.put(place(unit(band(noise(k,384,0.)[:,0],300,1500))*env(k,.03,.10),-.35),new(3651),-37)
    for i in range(4): k=int(.07*SR); T.put(place(unit(band(noise(k,386+i,0.)[:,0],1800,5200))*env(k,.012,.022),-.35),new(3660)+3.6*i,-43-1.5*i)
    out+=T.y
    # ---- the airliner: lies ahead, she draws slowly level with it, twenty-four metres off, higher than its wing, it stays behind
    d=c([(q[0],np.log(q[1])) for q in PLANE],.3); d=np.exp(d); side=c([(q[0],q[2]) for q in PLANE],.4); ahead=c([(q[0],q[3]) for q in PLANE],.4)
    v=np.gradient(d)*SR; dop=(340/(340+np.clip(v,-190,190)))**.6                                                       # the real step in pitch would be an octave: a comic effect
    near=(18/np.maximum(d,11))**.85*on(3806,3850)*(1-on(3978,4010)); clear=np.exp(-d/110); front=soft(.5-ahead/60)                             # front: she hears the fans, behind them the jets
    x=noise(n,500,.35); body=unit(band(x,55,420)); rush=unit(band(x,400,2600)); fine=unit(band(noise(n,501,.5),2600,7500)); pl=.75*body*(1.15-.35*front)[:,None]+.62*rush*(clear*(.6+.4*front))[:,None]+.16*fine*(clear**2)[:,None]
    pl*=(.85+.3*wander(n,5.,502)*wander(n,.9,503,.5,1))[:,None]
    def whine(f,seed,wide):                                                                                            # a tone of a fan blurred by the air: narrow noise that follows the pitch
        a,b=(band(noise(n,seed+k,0.)[:,0],0,wide) for k in (0,1)); p=2*np.pi*np.cumsum(f)/SR; return unit(a)*np.cos(p)+unit(b)*np.sin(p)
    fan=whine(620*dop,510,16)+.8*whine(1240*dop,514,30)+.35*whine(2480*dop,518,70)+.5*whine(655*dop,522,20); buzz=sum(whine(104*k*dop,530+3*k,5)/k**.6 for k in range(2,9)); pl+=((.46*unit(fan)*clear**.5+.24*unit(buzz))*(.22+.78*front))[:,None]
    pan=np.clip(side,-.85,.85); L,R=place(np.ones(n),pan).T; pl=np.stack([pl[:,0]*L,pl[:,1]*R],1); add(pl,near*db(-14.4))
    # the wing and its wake: air pressed together as it slides past, then a slow heavy tumbling behind it
    e=on(3926,3942)*(1-on(3950,3966)); add(place(unit(sweep(noise(n,540,0.)[:,0],240+160*wander(n,1.5,541),1.6,6)),-.55),e*db(-29)); e=on(3950,3972)*(1-on(3990,4020)); add(unit(band(noise(n,545,.6),38,170))*wander(n,3.2,546,.25,1)[:,None],e*db(-28))
    # ---- the deck of cloud close under her: a wide, dull rush
    add(unit(band(noise(n,560,.9),130,520))*wander(n,1.2,561,.6,1)[:,None],on(3976,4010)*(1-on(4130,4176))*db(-36))
    # ---- the rocket: first a rumble below the clouds, then it breaks through, roar and crackle, passes at the right and dies away high up
    d=np.exp(c([(q[0],np.log(q[1])) for q in ROCKET],.4)); side=c([(q[0],q[2]) for q in ROCKET],.5); free=on(4076,4094); out_=on(4128,4152)                 # out_: once it is above her the flame points at her
    near=(180/d)**1.05*on(3996,4066); m=noise(n,600,.45); deep=unit(band(m,28,125))*wander(n,4.,601,.55,1)[:,None]; mid=unit(band(m,110,720))*wander(n,9.,602,.6,1)[:,None]; top=unit(band(noise(n,603,.4),700,3200))
    q=np.random.default_rng(610); k=q.random(n)<260/SR; hits=np.where(k,q.lognormal(0,.85,n),0.); edge=np.exp(-np.arange(int(.012*SR))/SR/.0022)-.45*np.exp(-np.arange(int(.012*SR))/SR/.0050)            # crackle: steep blows of pressure, each with a softer pull behind it
    cr=np.stack([np.convolve(hits*q.choice([.6,1.],n),edge)[:n] for _ in (0,1)],1); cr=unit(band(cr,170,4200)); cr=np.tanh(cr*.9)/.9; swell=wander(n,6.,611,.25,1)*wander(n,1.3,612,.6,1); clear=np.exp(-d/420)
    ro=deep*(.62+.38*free)[:,None]+mid*(.80*free)[:,None]+(top*.17+cr*(.62*swell)[:,None])*(free*clear*(.55+.45*out_))[:,None]
    ro=ro*(near*(1.25-.25*free)*(.85+.15*out_))[:,None]; pan=np.clip(1.25*side,-.7,.7)*free; L,R=place(np.ones(n),pan).T; ro=np.stack([ro[:,0]*L,ro[:,1]*R],1); ro=room(ro,3.4,.45,seed=620,lo=45,hi=900)[:n]; ro*=db(-15); add(.42*np.tanh(ro/.42),1.)
    k=int(1.8*SR); T.y*=0; T.put(band(noise(k,630,.2),30,95)*env(k,.30,.45)[:,None],new(4078),-25); out+=T.y                                       # the push of air as the engines come out of the cloud
    # ---- down into the cloud: all of it dull and close, then it tears open
    mf=on(4200,4215)*(1-on(4236,4257)); dull=band(out,0,520,1); out=out*(1-.93*mf)[:,None]+1.1*dull*mf[:,None]; out+=unit(band(noise(n,700,.8),70,300))*(wander(n,1.6,701,.6,1)*on(4202,4216)*(1-on(4238,4258))*db(-33))[:,None]
    # ---- the city from high above: a hum of many streets, no single car
    hum=unit(band(noise(n,710,.8),55,210))+.45*unit(band(noise(n,711,.9),260,900))*wander(n,.7,712,.5,1)[:,None]; out+=unit(hum)*(on(4236,4286)*db(-32))[:,None]
    T.y=out*(np.sin(np.pi/2*T.curve([(FROM,0),(FROM+30,1)]))*np.cos(np.pi/2*T.curve([(TO,0),(TO+30,1)])))[:,None]          # crosses over with the neighbours, thirty pictures into the next stretch
    return T
