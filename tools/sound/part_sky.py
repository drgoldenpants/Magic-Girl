"""part_sky.py - above the clouds, 3180 to 4290: thin high wind, clouds that brush past, the roll, her hand on the clouds, the great airliner, down through the cloud to the city.

All places are read out of the film (38q_high_sky.js, 38_above_scene.js, 68lb_plane_way.js and the drawn pictures): distances in metres from the eye, sides as they are in the picture.
A sound comes with its picture, not later by its way through the air.
"""
import numpy as np
from scipy.interpolate import CubicSpline
from kit import FPS,SKIPS,SR,Track,band,db,env,noise,place,rms,room,sweep,tone,wander,wind
FROM,TO=3180,4290
# clouds that pass close (0 at the end: she tears through it or it goes by under her): comes, nearest, gone, side at the end, dB
CLOUDS=[(3168,3186,3214,0,-27),(3214,3222,3228,-.6,-32),(3231,3239,3245,.6,-32),(3266,3273,3278,0,-26),(3270,3276,3281,.65,-30.5),(3383,3390,3395,.65,-30.5),(3392,3399,3405,0,-27),(3401,3408,3414,-.65,-30),(3468,3478,3485,.6,-31),(3482,3489,3494,.7,-29),(3487,3493,3498,-.6,-30.5),
 (3495,3502,3508,0,-26.5),(3514,3522,3528,.6,-31.5),(3523,3531,3537,.7,-28.5),(3532,3539,3545,-.6,-31),(3585,3593,3598,.7,-28.5),(3615,3621,3626,-.65,-29.5),(3617,3623,3628,.65,-30.5),(3623,3629,3634,0,-26),(3631,3639,3644,-.7,-28.5),(3647,3654,3660,0,-26),(3802,3809,3814,.7,-28.5),
 (3811,3818,3824,-.6,-31),(3828,3834,3840,0,-26.5),(3843,3851,3856,.7,-28.5),(3873,3880,3885,.6,-28.5),(3886,3895,3903,-.55,-32),(3903,3910,3916,0,-28.5),(3915,3921,3927,.4,-31.5),(3930,3936,3942,0,-30.5),(3936,3943,3948,.65,-31.5),(4034,4042,4048,-.65,-30),(4050,4058,4064,.6,-30.5),
 (4071,4079,4086,-.6,-31),(4172,4195,4215,0,-29),(4232,4247,4262,.1,-27)]
# a cloud near a place where pictures are left out is heard on both sides of it: mix.py lets the one side go over into the other there
CLOUDS+=[tuple(p+d for p in e[:3])+e[3:] for e in CLOUDS for a,b,*_ in SKIPS if a>FROM and b<TO for d in ([b-a] if a-45<e[1]<a else [a-b] if b<=e[1]<b+45 else [])]
# The film shows this stretch in 290 pictures less (HSHORT in src/38r_high_speed.js): what happens there goes by a clock of its own. The tables below and the numbers in make() are that clock, new() is the picture at which it stands there; only CLOUDS are pictures.
CLOCK=[(3180,3180),(3215,3215),(3240,3238),(3280,3256),(3310,3268),(3330,3277),(3339,3280.5),(3341,3381),(3400,3409),(3432,3435),(3462,3459),(3490,3481),(3530,3501),(3580,3531),(3611,3557),(3633,3577),(3664,3602),(3700,3622),(3750,3643),(3785,3657),(3802,3664.5),(3804,3805),(3820,3813),(3850,3843),(3885,3882),(3905,3905),(3923,3925),(3945,3950),(3962,3964),(3967,3966.5),(3969,4017),(3985,4024),(4010,4034),(4030,4043),(4060,4057),(4078,4071),(4094,4084),(4110,4097),(4128,4112),(4152,4138),(4175,4166),(4200,4196),(4215,4214),(4236,4236),(4262,4262),(4330,4330)]
def new(n): return float(np.interp(n,*zip(*CLOCK)))
# the picture turns once about her way: angle in degrees
ROLL=[(3380,-3),(3390,3),(3396,11),(3402,25),(3408,42),(3414,65),(3420,90),(3426,120),(3432,149),(3438,181),(3444,212),(3450,241),(3456,268),(3462,292),(3468,311),(3474,326),(3480,336),(3492,343)]
# The airliner (PWAY in src/68lb_plane_way.js): it comes up from deep over the sea at her right, a cloud sweeps over it, she flies on over its wing and along it, it opens up and draws away. u: pictures of the film since its picture 3030, which is 3629 here;
# pictures are left out twice on the way. REL is the one there: units of 2 m to the right, up, ahead of her, its middle. The engines hang 4.75 to each side, 1.7 below and 3.5 before the middle
REL=[(20,440,-54,135),(44,221,-43.6,106),(56,116,-37.7,91),(68,66,-31.9,73.5),(80,38.6,-26.6,58),(92,26,-21.3,45.4),(104,20.4,-16.6,37),(115,17.8,-13,32),(140,12.2,-7.2,21),(165,9,-3.9,12.6),(190,7.2,-2.4,5),(212,6.9,-2,-.5),(235,7,-1.9,-3.2),(255,7.4,-1.9,-1.5),(270,8,-2.15,3.2),(282,8.6,-1.5,7.4),(296,9.1,.1,13.5),(312,9.8,1.8,26),(340,12,5,64),(358,13.5,7.6,102),(374,15.5,9.6,158),(390,18,11,240),(410,22,12.5,380),(430,27,14,560)]
U0=3629; UP=[(3180,3180-U0),(3734,105),(3736,-33),(3991,222),(3993,174),(4330,511)]     # what is heard over the gaps goes over from the one side to the other there (mix.py)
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
    # ---- her right hand skims the edge of the two great sheets of cloud (39ed_cloud_hands.js), film pictures 2929-2938 and 2980-2994: fine and soft, the fingers flutter in it
    for q,side,a,b,c_,d_ in ((360,.5,3573,3577,3586,3592),(370,.55,3632,3637,3650,3656)):
        g=on(a,b)*(1-on(c_,d_)); x=sweep(noise(n,q,0.)[:,0],1500+500*wander(n,2.,q+1),1.6,6); fl=.6+.4*np.sin(2*np.pi*np.cumsum(13+5*wander(n,2.,q+2))/SR)*wander(n,3.,q+3); add(place(unit(x)*fl,side),g*db(-34)); add(place(unit(band(noise(n,q+4,0.)[:,0],180,520))*wander(n,5.,q+5,.4,1),side*.9),g*db(-35))
    # ---- the airliner. First only a deep hum inside the bank of cloud, dull, one feels it more than one hears it; then it breaks out of its side (3104), is swallowed once more (3111) and is there, wide and heavy; past the wing to the engine: the fans whine, behind them the jets roar
    u=T.curve(UP); way=CubicSpline([q[0] for q in REL],[q[1:] for q in REL],bc_type='natural'); at=way(np.clip(u,20,420)); at[:,2]+=3.5; at[:,1]-=1.7
    eng=[2*np.sqrt((at[:,0]+k)**2+at[:,1]**2+at[:,2]**2) for k in (-4.75,4.75)]; du=lambda a,b: np.clip(smooth(soft((u-a)/(b-a)),.12),0,1)
    here=du(30,66)*(1-du(372,440)); open_=du(70,90)*(1-.45*du(79.5,81)*(1-du(82,84))); push=du(250,280)*(1-.35*du(320,374));
    v=np.gradient(smooth(np.minimum(*eng),.5))*SR; v[np.abs(v)>200]=0; dop=(340/(340+smooth(np.clip(v,-150,150),.3)))**.5
    def whine(f,seed,wide):                                                                                            # a tone of a fan blurred by the air: narrow noise that follows the pitch
        a,b=(band(noise(n,seed+k,0.)[:,0],0,wide) for k in (0,1)); p=2*np.pi*np.cumsum(f)/SR; return unit(a)*np.cos(p)+unit(b)*np.sin(p)
    turn=dop*(1+.22*push)
    for k,d in enumerate(eng):                                                                                         # the left and the right engine, each from its own place
        near=(16/np.maximum(d,9))**.72; clear=np.exp(-d/150)*open_; back=soft((at[:,2]+3)/16); pan=np.clip(1.5*(at[:,0]+(-4.75,4.75)[k])/(d/2),-.75,.85)       # back: she is behind it and hears the jet, else the fan
        x=noise(n,500+10*k,.35); body=unit(band(x,38,260)); rush=unit(band(x,260,1900)); fine=unit(band(noise(n,501+10*k,.5),1900,6500)); beat=wander(n,1.1,502+k,.75,1)
        fan=unit(whine(410*turn,510+40*k,14)+.7*whine(820*turn,514+40*k,26)+.3*whine(1640*turn,518+40*k,60)); buzz=unit(sum(whine((71+k)*j*turn,530+40*k+3*j,5)/j**.7 for j in range(2,9)))
        tear=unit(band(noise(n,570+k,.5),90,900))*(.35+.65*wander(n,14.,572+k,.2,1)**2)[:,None]                         # the torn edge of the jet as it opens up
        y=body*(.95+.75*push*back)[:,None]+rush*(clear*(.40+.70*push*back+.25*push))[:,None]+fine*(.16*clear**2*(1+push))[:,None]+tear*(.55*clear*push*back)[:,None]+(fan*.34*clear*(1-.85*back)*(.8+.5*push)+buzz*.26*clear**.5*(.35+.65*(1-back)))[:,None]
        L,R=place(np.ones(n),pan*(.25+.75*open_)).T; y=np.stack([y[:,0]*L,y[:,1]*R],1); add(y,near*beat*here*(.55+.45*open_)*db(-26+3.5*push))
    # its weight in the air: a slow deep swell while the great body goes by
    add(unit(band(noise(n,540,.6),32,92))*wander(n,.9,541,.55,1)[:,None],du(28,96)*(1-du(300,360))*db(-25.5))
    # the cloud that pours off nose, wings and tail; then her own air along the skin of it
    x=sweep(noise(n,542,.6),700+700*wander(n,.8,543)-300*du(110,190),1.8,8); add(unit(x)*wander(n,5.,544,.45,1)[:,None],du(70,80)*(1-du(90,140))*db(-26)); add(unit(band(noise(n,546,.3),900,4200))*wander(n,2.,547,.5,1)[:,None],du(176,200)*(1-du(262,284))*db(-33))
    # the wing goes away under her: air pressed together, a dull push; then, a moment after the airliner has gone by, the wake: heavy blows that throw the broom about, dress and straw flutter in it
    e=du(262,274)*(1-du(281,300)); add(place(unit(band(noise(n,548,0.)[:,0],42,210)),-.2),e*db(-21))
    hit=du(296,306)*np.exp(-np.maximum(0,u-306)/FPS/1.0)*(u<420); ph=np.cumsum(2.6+.9*wander(n,1.,549))/SR; blow=np.maximum(0,np.sin(2*np.pi*ph))**2; add(unit(band(noise(n,550,.7),34,190))*(.35+.65*blow)[:,None],hit*db(-16.5)); add(unit(band(noise(n,551,.7),190,1500))*(blow*wander(n,8.,552,.4,1))[:,None],hit*db(-24))
    add(unit(band(noise(n,553,.4),260,1500))*(np.maximum(0,np.sin(2*np.pi*np.cumsum(15+6*wander(n,2.,554))/SR))**3)[:,None],hit*db(-24))
    # the rolls it leaves in the cloud: a slow, far turning
    add(unit(band(noise(n,556,.9),45,240))*(.5+.5*np.sin(2*np.pi*.7*T.t()))[:,None],du(306,326)*(1-du(352,400))*db(-31))
    # ---- the deck of cloud close under her: a wide, dull rush
    add(unit(band(noise(n,560,.9),130,520))*wander(n,1.2,561,.6,1)[:,None],on(3976,4010)*(1-on(4130,4176))*db(-36))
    # ---- down into the cloud: all of it dull and close, then it tears open
    mf=on(4200,4215)*(1-on(4236,4257)); dull=band(out,0,520,1); out=out*(1-.93*mf)[:,None]+1.1*dull*mf[:,None]; out+=unit(band(noise(n,700,.8),70,300))*(wander(n,1.6,701,.6,1)*on(4202,4216)*(1-on(4238,4258))*db(-33))[:,None]
    # ---- the city from high above: a hum of many streets, no single car
    hum=unit(band(noise(n,710,.8),55,210))+.45*unit(band(noise(n,711,.9),260,900))*wander(n,.7,712,.5,1)[:,None]; out+=unit(hum)*(on(4236,4286)*db(-32))[:,None]
    T.y=out*(np.sin(np.pi/2*T.curve([(FROM,0),(FROM+30,1)]))*np.cos(np.pi/2*T.curve([(TO,0),(TO+30,1)])))[:,None]          # crosses over with the neighbours, thirty pictures into the next stretch
    return T
