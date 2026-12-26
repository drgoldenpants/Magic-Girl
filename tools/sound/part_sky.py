"""part_sky.py - above the clouds, 3180 to 4290: thin high wind, clouds that brush past, the roll, her hand in the cloud, the airliner, the rocket, down through the cloud to the city.

All places are read out of the film (38q_high_sky.js, 38_above_scene.js, 38c_rocket.js and the drawn pictures): distances in metres from the eye, sides as they are in the picture.
A sound comes with its picture, not later by its way through the air: from the rocket that would be a whole second.
"""
import numpy as np
from kit import SR,Track,band,db,env,noise,place,rms,room,sweep,tone,wander,wind
FROM,TO=3180,4290
# clouds that pass close: comes, nearest, gone, side at the end, dB
CLOUDS=[(3168,3186,3214,0,-27),(3244,3262,3276,.6,-30),(3284,3301,3315,.7,-32),(3294,3309,3323,-.5,-34),(3322,3346,3361,.65,-27),(3390,3400,3409,-.5,-31),(3430,3444,3456,.5,-28),(3454,3466,3484,-.5,-28),
 (3510,3526,3537,.6,-29),(3558,3576,3591,.7,-33),(3574,3591,3606,.7,-32),(3582,3614,3654,-.7,-28),(3632,3641,3651,.7,-33),(3668,3684,3697,.7,-32),(3684,3700,3715,-.6,-31),(3732,3745,3755,-.6,-33),
 (3752,3766,3779,-.6,-32),(3752,3777,3791,.65,-27),(3784,3794,3803,-.6,-33),(3842,3871,3889,-.65,-28),(3886,3900,3909,-.6,-32),(4176,4198,4216,0,-29),(4232,4247,4262,.1,-27)]
# the picture turns once about her way: angle in degrees
ROLL=[(3380,-3),(3390,3),(3396,11),(3402,25),(3408,42),(3414,65),(3420,90),(3426,120),(3432,149),(3438,181),(3444,212),(3450,241),(3456,268),(3462,292),(3468,311),(3474,326),(3480,336),(3492,343)]
# airliner: metres away, share to the right (-1..1), metres ahead
PLANE=[(3806,400,-.05,-390),(3844,283,.02,-270),(3852,240,.07,-229),(3860,192,.08,-183),(3868,148,.08,-140),(3876,110,.04,-104),(3884,81,-.04,-75),(3892,58,-.19,-52),(3900,41,-.39,-33),(3908,28,-.61,-19),(3916,23,-.78,-11),(3924,20,-.85,-5),
 (3932,18,-.94,0),(3940,18,-.83,5),(3948,18,-.78,9),(3956,19,-.68,12),(3964,21,-.57,17),(3972,25,-.48,22),(3980,32,-.38,29),(3988,44,-.34,41),(3996,60,-.35,57),(4008,88,-.39,80),(4020,114,-.45,100),(4040,162,-.43,142),(4060,238,-.33,219),(4080,341,-.33,318),(4110,508,-.40,470)]
# rocket: metres away, share to the right
ROCKET=[(3990,850,.30),(4008,746,.20),(4024,649,.13),(4040,555,.16),(4056,473,.22),(4072,406,.24),(4080,373,.24),(4088,340,.24),(4096,308,.23),(4104,276,.22),(4112,245,.25),(4120,217,.34),(4128,194,.46),(4136,180,.53),(4144,183,.54),(4152,202,.50),
 (4160,236,.44),(4168,282,.35),(4176,343,.25),(4184,418,.16),(4196,553,.15),(4208,720,.20),(4220,928,.18),(4232,1186,.14),(4248,1628,.09),(4264,2192,.06),(4290,3100,.05)]
def soft(x): x=np.clip(x,0,1); return x*x*(3-2*x)
def smooth(x,seconds): k=int(seconds*SR); w=np.hanning(k+2)[1:-1]; w/=w.sum(); p=np.pad(x,(k//2,k-1-k//2),'edge'); from_=np.fft.irfft(np.fft.rfft(p,2*len(p))*np.fft.rfft(w,2*len(p)))[k-1:k-1+len(x)]; return from_
def unit(x): return x/(rms(x)+1e-12)
def make():
    T=Track(FROM,TO+30,tail=.05); n=T.n
    c=lambda pts,s=.25: smooth(T.curve(pts),s)                    # a value over time without corners
    on=lambda a,b: soft(T.curve([(a,0),(b,1)]))
    out=np.zeros((n,2)); add=lambda x,g: np.add(out,x*(np.asarray(g)[:,None] if np.ndim(g) else g),out=out)
    # ---- the wind up here: thin and high, little body; faster in the roll and on the way down
    fast=c([(3180,.5),(3330,.35),(3391,.45),(3436,1),(3490,.4),(3700,.35),(3900,.3),(4170,.3),(4215,.6),(4250,1),(4290,.8)],1.)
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
    # ---- her hand ploughs through the cloud at her left: fine and soft, the fingers flutter in it
    g=on(3598,3608)*(1-on(3630,3642)); x=sweep(noise(n,360,0.)[:,0],1500+500*wander(n,2.,361),1.6,6); fl=.6+.4*np.sin(2*np.pi*np.cumsum(13+5*wander(n,2.,362))/SR)*wander(n,3.,363); add(place(unit(x)*fl,-.55),g*db(-34)); add(place(unit(band(noise(n,364,0.)[:,0],180,520))*wander(n,5.,365,.4,1),-.5),g*db(-35))
    # ---- the airliner: comes up from behind, eighteen metres off her left side, goes ahead
    d=c([(q[0],np.log(q[1])) for q in PLANE],.3); d=np.exp(d); side=c([(q[0],q[2]) for q in PLANE],.4); ahead=c([(q[0],q[3]) for q in PLANE],.4)
    v=np.gradient(d)*SR; dop=(340/(340+np.clip(v,-190,190)))**.6                                                       # the real step in pitch would be an octave: a comic effect
    near=(18/d)**.85*on(3806,3850); clear=np.exp(-d/110); front=soft(.5-ahead/60)                             # front: she hears the fans, behind them the jets
    x=noise(n,500,.35); body=unit(band(x,55,420)); rush=unit(band(x,400,2600)); fine=unit(band(noise(n,501,.5),2600,7500)); pl=.75*body*(1.15-.35*front)[:,None]+.62*rush*(clear*(.6+.4*front))[:,None]+.16*fine*(clear**2)[:,None]
    pl*=(.85+.3*wander(n,5.,502)*wander(n,.9,503,.5,1))[:,None]
    def whine(f,seed,wide):                                                                                            # a tone of a fan blurred by the air: narrow noise that follows the pitch
        a,b=(band(noise(n,seed+k,0.)[:,0],0,wide) for k in (0,1)); p=2*np.pi*np.cumsum(f)/SR; return unit(a)*np.cos(p)+unit(b)*np.sin(p)
    fan=whine(620*dop,510,16)+.8*whine(1240*dop,514,30)+.35*whine(2480*dop,518,70)+.5*whine(655*dop,522,20); buzz=sum(whine(104*k*dop,530+3*k,5)/k**.6 for k in range(2,9)); pl+=((.46*unit(fan)*clear**.5+.24*unit(buzz))*(.22+.78*front))[:,None]
    pan=np.clip(side,-.85,.85); L,R=place(np.ones(n),pan).T; pl=np.stack([pl[:,0]*L,pl[:,1]*R],1); add(pl,near*db(-20))
    # the wing and its wake: air pressed together as it slides past, then a slow heavy tumbling behind it
    e=on(3918,3946)*(1-on(3972,3996)); add(place(unit(sweep(noise(n,540,0.)[:,0],240+160*wander(n,1.5,541),1.6,6)),-.5+.5*on(3950,3990)),e*db(-26)); e=on(3962,3994)*(1-on(4004,4076)); add(unit(band(noise(n,545,.6),38,170))*wander(n,3.2,546,.25,1)[:,None],e*db(-25))
    # ---- the deck of cloud close under her: a wide, dull rush
    add(unit(band(noise(n,560,.9),130,520))*wander(n,1.2,561,.6,1)[:,None],on(3976,4010)*(1-on(4130,4176))*db(-36))
    # ---- the rocket: first a rumble below the clouds, then it breaks through, roar and crackle, passes at the right and dies away high up
    d=np.exp(c([(q[0],np.log(q[1])) for q in ROCKET],.4)); side=c([(q[0],q[2]) for q in ROCKET],.5); free=on(4076,4094); out_=on(4128,4152)                 # out_: once it is above her the flame points at her
    near=(180/d)**1.05*on(3996,4066); m=noise(n,600,.45); deep=unit(band(m,28,125))*wander(n,4.,601,.55,1)[:,None]; mid=unit(band(m,110,720))*wander(n,9.,602,.6,1)[:,None]; top=unit(band(noise(n,603,.4),700,3200))
    q=np.random.default_rng(610); k=q.random(n)<260/SR; hits=np.where(k,q.lognormal(0,.85,n),0.); edge=np.exp(-np.arange(int(.012*SR))/SR/.0022)-.45*np.exp(-np.arange(int(.012*SR))/SR/.0050)            # crackle: steep blows of pressure, each with a softer pull behind it
    cr=np.stack([np.convolve(hits*q.choice([.6,1.],n),edge)[:n] for _ in (0,1)],1); cr=unit(band(cr,170,4200)); cr=np.tanh(cr*.9)/.9; swell=wander(n,6.,611,.25,1)*wander(n,1.3,612,.6,1); clear=np.exp(-d/420)
    ro=deep*(.62+.38*free)[:,None]+mid*(.80*free)[:,None]+(top*.17+cr*(.62*swell)[:,None])*(free*clear*(.55+.45*out_))[:,None]
    ro=ro*(near*(1.25-.25*free)*(.85+.15*out_))[:,None]; pan=np.clip(1.25*side,-.7,.7)*free; L,R=place(np.ones(n),pan).T; ro=np.stack([ro[:,0]*L,ro[:,1]*R],1); ro=room(ro,3.4,.45,seed=620,lo=45,hi=900)[:n]; ro*=db(-15); add(.42*np.tanh(ro/.42),1.)
    k=int(1.8*SR); T.y*=0; T.put(band(noise(k,630,.2),30,95)*env(k,.30,.45)[:,None],4078,-25); out+=T.y                                       # the push of air as the engines come out of the cloud
    # ---- down into the cloud: all of it dull and close, then it tears open
    mf=on(4200,4215)*(1-on(4236,4257)); dull=band(out,0,520,1); out=out*(1-.93*mf)[:,None]+1.1*dull*mf[:,None]; out+=unit(band(noise(n,700,.8),70,300))*(wander(n,1.6,701,.6,1)*on(4202,4216)*(1-on(4238,4258))*db(-33))[:,None]
    # ---- the city from high above: a hum of many streets, no single car
    hum=unit(band(noise(n,710,.8),55,210))+.45*unit(band(noise(n,711,.9),260,900))*wander(n,.7,712,.5,1)[:,None]; out+=unit(hum)*(on(4236,4286)*db(-32))[:,None]
    T.y=out*(np.sin(np.pi/2*T.curve([(FROM,0),(FROM+30,1)]))*np.cos(np.pi/2*T.curve([(TO,0),(TO+30,1)])))[:,None]          # crosses over with the neighbours, thirty pictures into the next stretch
    return T
