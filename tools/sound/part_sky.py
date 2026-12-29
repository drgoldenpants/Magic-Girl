"""part_sky.py - above the clouds, 3180 to 4290: wide high wind, clouds that brush past, the roll, the great airliner, her hand in the clouds, down through the cloud to the city.
There is no music under it: these sounds carry the film alone. Something is always there, in three depths (far, around her, at her ears), and nothing comes at an even beat or as a tone.

All places are read out of the film (38q_high_sky.js, 38_above_scene.js, 68lb_plane_way.js and the drawn pictures): distances in metres from the eye, sides as they are in the picture.
A sound comes with its picture, not later by its way through the air.
"""
import numpy as np
from scipy.interpolate import CubicSpline
from scipy.signal import lfilter
from kit import FPS,SKIPS,SR,Track,band,db,noise,place,rms,room,sweep,wander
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
REL=[(20,440,-54,135),(44,221,-43.6,106),(56,116,-37.7,91),(68,66,-31.9,73.5),(80,38.6,-26.6,58),(92,26,-21.3,45.4),(104,20.4,-16.6,37),(115,17.8,-13,32),(140,12.2,-7.2,21),(165,9,-3.9,12.6),(185,7.4,-2.6,6),
 # it falls back, rises behind her and slides over her head: nose, belly, engines, wings, tail
 (199,7,-2.1,.4),(210,7.1,-1.9,-5.6),(219,6.9,-.8,-12.2),(228,4.9,2,-16.9),(236,2.3,4.3,-17.4),(243,1,5.1,-14.4),(250,.6,5.2,-10),(258,.5,5.2,-5),(266,.5,5,0),(274,.6,5,5),(282,.7,4.9,10.2),(290,1,5,16),(299,1.6,5.3,24),(310,2.8,5.8,37.5),(322,4.9,6.7,58.5),(334,7.6,7.7,87),(348,10.7,8.8,131),(362,13.8,10,187),(380,17.5,11.2,273),(402,22,12.5,393),(430,27,14,560)]
U0=3629; UP=[(3180,3180-U0),(3734,105),(3736,-33),(3991,222),(3993,174),(4330,511)]     # what is heard over the gaps goes over from the one side to the other there (mix.py)
def soft(x): x=np.clip(x,0,1); return x*x*(3-2*x)
def smooth(x,seconds): k=int(seconds*SR); w=np.hanning(k+2)[1:-1]; w/=w.sum(); p=np.pad(x,(k//2,k-1-k//2),'edge'); from_=np.fft.irfft(np.fft.rfft(p,2*len(p))*np.fft.rfft(w,2*len(p)))[k-1:k-1+len(x)]; return from_
def unit(x): return x/(rms(x)+1e-12)
def cues(rate,seed,rough=.8):                                  # moments that come irregularly, rate(t) of them a second: never even, so that no beat arises -> impulses of different strength
    r=np.random.default_rng(seed); ph=np.cumsum(np.broadcast_to(rate,rate.shape))/SR; k=np.arange(1,int(ph[-1])); k=k+rough*r.uniform(-1,1,len(k)); i=np.searchsorted(ph,np.sort(k)); i=i[i<len(rate)]; o=np.zeros(len(rate)); np.add.at(o,i,r.random(len(i))**1.6*.9+.1); return o
def ring(x,attack,decay): a,b=np.exp(-1/(attack*SR)),np.exp(-1/(decay*SR)); return lfilter([1-a],[1,-a],lfilter([1],[1,-b],x))      # every moment swells and dies away
def flutter(n,rate,lo,hi,seed,decay=.045,wide=.4):              # cloth or a strap in the wind: single soft blows of air, each a little different
    o=np.zeros((n,2))
    for k,(a,b,g) in enumerate(((lo,(lo*hi)**.5,1.),((lo*hi)**.5,hi,.7))): o+=unit(band(noise(n,seed+k,wide),a,b))*(g*ring(cues(rate,seed+5+k),.007,decay*(1-.35*k)))[:,None]
    return unit(o)
def grains(n,rate,lo,hi,seed,decay=.004): return unit(np.stack([band(ring(cues(rate,seed+k,1.),.0006,decay)*np.random.default_rng(seed+9+k).standard_normal(n),lo,hi) for k in (0,1)],1))      # drops, straw: many small ones, left and right each its own
def make():
    T=Track(FROM,TO+30,tail=.05); n=T.n; t=T.t()
    c=lambda pts,s=.25: smooth(T.curve([(new(p),v) for p,v in pts]),s)                    # a value over time without corners
    on=lambda a,b: soft(T.curve([(new(a),0),(new(b),1)]))
    out=np.zeros((n,2)); add=lambda x,g: np.add(out,x*(np.asarray(g)[:,None] if np.ndim(g) else g),out=out)
    u=T.curve(UP); du=lambda a,b: np.clip(smooth(soft((u-a)/(b-a)),.12),0,1)
    # ---- the wind up here, in three depths. fast: how fast she flies; gusts wander over from the left to the right, two or three slow ones laid over each other, so that none comes twice
    fast=c([(3180,.5),(3230,.6),(3300,.95),(3391,1),(3436,1.25),(3490,1),(3700,1),(3900,.95),(4060,.8),(4170,.7),(4215,.8),(4250,1),(4290,.8)],1.)
    q=int(.45*SR); G=wander(n+q,.16,300)*.5+wander(n+q,.37,301)*.3+wander(n+q,.9,302)*.2; G=np.clip((G-.5)*2.2+.5,0,1); gust=np.stack([G[q:],G[:n]],1); lull=-3.5+7*gust
    def air(seed,centre,width,steps=12): return unit(np.stack([sweep(noise(n,seed+k,0.)[:,0],centre[:,k] if centre.ndim>1 else centre,width,steps) for k in (0,1)],1))
    add(unit(band(noise(n,303,.95),70,260))*db(.7*lull),db(-32.5+4*fast))                                                      # far: the great body of air under and over her, dark and wide
    add(band(air(305,300+260*gust+190*fast[:,None],1.9),0,2600)*db(lull),db(-33.5+6*fast))                                      # the stream she flies in
    add(band(air(308,1050+800*gust+300*fast[:,None],1.3),0,5200)*db(1.3*lull),db(-43+7*fast))                                   # its bright edge, only in the gusts
    add(unit(np.stack([band(noise(n,311+k,0.)[:,0],55,210)*(.25+.75*ring(cues(3.4+3.2*gust[:,k],313+k),.03,.11)) for k in (0,1)],1)),db(-37+8*fast))      # near: it buffets at her ears, one feels it more than one hears it
    for k in (0,1): out[:,k]+=unit(sweep(noise(n,320+k,0.)[:,0],560+430*fast+420*gust[:,k],.38))*wander(n,.5,325+k,.1,1)*db(-45+5*fast)     # a breath of a whistle where it is torn at the stick; too wide for a note
    # her dress and the straw of the broom
    add(flutter(n,6.5+7*fast*(.5+G[:n]),150,900,330),db(-43+9*fast)*wander(n,.8,337,.45,1)); add(place(unit(band(noise(n,340,0.)[:,0],620,2600))*(.3+ring(cues(17+16*fast,341),.003,.02)),.12),db(-50+7*fast)*wander(n,1.3,343,.4,1)); add(grains(n,24+30*fast,1300,4200,345,.006),db(-52+7*fast))
    # ---- clouds: a soft swell that ends sooner than it came, its colour sinks as it goes by; those she tears through are damp and heavy and leave fine drops
    for i,(a,m,b,side,level) in enumerate(CLOUDS):
        up,dn=T.curve([(a,0),(m,1)]) if a>FROM else np.ones(n),T.curve([(m,0),(b,1)]); e=soft(up)**1.6*(1-soft(dn)); k=np.nonzero(e>1e-5)[0]; lo,hi=k[0],k[-1]+1; s=slice(lo,hi); d=hi-lo; full=abs(side)<.2
        x=unit(sweep(noise(d,400+i,0.)[:,0],240+480*soft(up[s])-310*soft(dn[s]),1.8,10))+.33*unit(sweep(noise(d,440+i,0.)[:,0],1300+800*up[s]-950*dn[s],1.4,8)); x=unit(band(x,0,3600))*(.72+.55*wander(d,3.2,480+i))
        out[s]+=place(x,side*(.25+.75*soft(up[s])))*(e[s]*db(level+4.5))[:,None]; out[s]+=unit(band(noise(d,560+i,.7 if full else .3),60,190))*(e[s]**1.4*db(level+(5 if full else 1)))[:,None]                     # its weight
        if full: out[s]+=grains(d,np.full(d,130.),1500,4800,700+20*i,.005)*(e[s]*soft(up[s])*db(level-11))[:,None]
    # ---- the roll: sea and clouds, and with them the thick air, go once round her: right, over her, left, back below. It presses in the middle of it, broom and strap give a creak at both ends
    r=np.radians(c(ROLL,.3)); g=on(3386,3412)*(1-on(3462,3494)); low,thin=(unit(sweep(noise(n,s_,0.)[:,0],f*(1-.38*np.cos(r)),1.6,8)) for s_,f in ((350,330),(351,1150)))
    turned=np.abs(np.sin(r/2)); add(place(band(low,0,2500),.95*np.sin(r))*(.80+.20*np.cos(r))[:,None],g*db(-23.5)); add(place(band(thin,0,4000),.95*np.sin(r-.6)),g*db(-29)); add(place(unit(band(noise(n,353,0.)[:,0],48,170)),-.6*np.sin(r)),g*turned**2*db(-23.5))
    add(flutter(n,11+6*wander(n,1.,354),180,1300,355,.035),g*db(-31))
    for p,f,sd in ((3399,175,.2),(3468,150,-.25)):                                                                      # wood under load: slips in small uneven steps
        m=int(.55*SR); z=np.linspace(0,1,m); x=cues(38+34*np.sin(np.pi*z)**2,int(f),.9); x=sum(g_*unit(band(x,f*k*.8,f*k*1.25,1)) for k,g_ in ((1,1.),(2.3,.6),(4.1,.3)))*np.sin(np.pi*z)**2; T.put(room(x,.5,.2,int(f)),new(p),-38,sd)
    # ---- the airliner. Far off it is a rumble that the air carries in waves; it grows inside the bank of cloud, breaks out of its side (3104), is swallowed once more (3111) and is there, wide and heavy; past the wing to the engine: the fans whine, behind them the jets roar; then it opens up and draws away for a long time
    way=CubicSpline([q[0] for q in REL],[q[1:] for q in REL],bc_type='natural'); at=way(np.clip(u,20,420)); at[:,2]+=3.5; at[:,1]-=1.7
    eng=[2*np.sqrt((at[:,0]+k)**2+at[:,1]**2+at[:,2]**2) for k in (-4.75,4.75)]
    here=du(26,70)*(1-du(362,440)); open_=du(70,90)*(1-.45*du(79.5,81)*(1-du(82,84))); push=du(250,284)*(1-.35*du(320,374))
    v=np.gradient(smooth(np.minimum(*eng),.5))*SR; v[np.abs(v)>200]=0; dop=(340/(340+smooth(np.clip(v,-150,150),.3)))**.7
    def whine(f,seed,wide):                                                                                            # a tone of a fan blurred by the air: narrow noise that follows the pitch
        a,b=(band(noise(n,seed+k,0.)[:,0],0,wide) for k in (0,1)); p=2*np.pi*np.cumsum(f)/SR; return unit(a)*np.cos(p)+unit(b)*np.sin(p)
    fade=1-.62*du(306,336)                                                                                            # it turns its jets away from her: her hand is heard
    turn=dop*(1+.22*push)*(1+.006*wander(n,.3,569,-1,1))
    for k,d in enumerate(eng):                                                                                         # the left and the right engine, each from its own place
        near=(16/np.maximum(d,9))**.78; clear=np.exp(-d/150)*open_; back=soft((at[:,2]+3)/16); pan=np.clip(1.5*(at[:,0]+(-4.75,4.75)[k])/(d/2),-.75,.85)       # back: she is behind it and hears the jet, else the fan
        x=noise(n,500+10*k,.35); body=unit(band(x,42,260)); rush=unit(band(x,260,1700)); fine=unit(band(noise(n,501+10*k,.5),1700,5200)); beat=wander(n,.8,502+k,.72,1)*wander(n,2.7,503+k,.85,1)
        fan=unit(whine(395*turn,510+40*k,13)+.55*whine(790*turn,514+40*k,26)+.22*whine(1580*turn,518+40*k,90)); buzz=unit(sum(whine((71+k)*j*turn,530+40*k+3*j,8)/j**.7 for j in range(2,9)))
        tear=unit(band(noise(n,570+k,.5),80,800))*(.3+.7*wander(n,14.,572+k,.2,1)**2+.5*ring(cues(9+0*u,576+k),.004,.05))[:,None]                         # the torn edge of the jet as it opens up
        y=body*(1.05+.75*push*back)[:,None]+rush*(clear*(.42+.70*push*back+.25*push))[:,None]+fine*(.13*clear**2*(1+push))[:,None]+tear*(.60*clear*push*back)[:,None]+(fan*.62*clear*(1-.8*back)*(.8+.5*push)+buzz*.26*clear**.5*(.35+.65*(1-back)))[:,None]
        L,R=place(np.ones(n),pan*(.25+.75*open_)).T; y=np.stack([y[:,0]*L,y[:,1]*R],1); add(y,near*beat*here*(.5+.5*open_)*fade*db(-23+3.5*push))
    roll_=.45+.55*(.6*wander(n,.55,580)+.4*wander(n,1.7,581)); add(unit(band(noise(n,582,.85),48,190))*roll_[:,None],(.35*du(2,40)+.65*du(36,96))*(1-.4*du(150,250)*(1-du(290,320)))*(1-.45*du(306,336))*(1-soft((u-330)/125))*db(-21)); add(unit(band(noise(n,583,.9),190,620))*(roll_**1.5)[:,None],du(290,318)*(1-.4*du(312,336))*(1-soft((u-326)/120))*db(-26))      # what comes back of it from the floor of cloud and the towers: far, wide, long to die away
    # its weight in the air: a slow deep swell while the great body goes by, and the pressure when wing and engine are nearest
    add(unit(band(noise(n,540,.6),40,105))*wander(n,.9,541,.6,1)[:,None],du(40,120)*(1-du(286,326))*db(-22.5)); add(unit(band(noise(n,545,.3),60,170))[:,:]*wander(n,1.4,555,.6,1)[:,None],du(150,205)*(1-du(268,296))*db(-24.5))
    # ... and once more, deeper and from above, while its belly slides over her head
    add(unit(band(noise(n,593,.5),34,120))*wander(n,1.1,594,.75,1)[:,None],du(238,264)*(1-du(276,306))*db(-20.5))
    # the cloud that pours off nose, wings and tail; then her own air along the skin of it, close and wide
    x=sweep(noise(n,542,.6),620+600*wander(n,.8,543)-260*du(110,190),1.8,8); add(band(unit(x),0,3600)*wander(n,5.,544,.45,1)[:,None],du(68,80)*(1-du(90,146))*db(-22)); x=np.stack([sweep(noise(n,546+7*k_,0.)[:,0],780+650*wander(n,.7,547+k_)+350*du(196,230)-300*du(250,276),1.7,8) for k_ in (0,1)],1); add(band(unit(x),0,4200)*wander(n,2.,557,.55,1)[:,None],du(150,196)*(1-du(262,290))*db(-25))
    # the wing goes away over her: air pressed together, a dull push; behind it the wake, broad and heavy, it carries her and rolls on without a beat; dress and straw flutter in it
    add(place(unit(band(noise(n,548,0.)[:,0],50,230)),-.2),du(260,274)*(1-du(280,302))*db(-19)); wake=du(292,310)*np.exp(-np.maximum(0,u-310)/FPS/1.15)*(u<440)
    sway=np.stack([ring(cues(2.2+1.6*wander(n,.7,549+k_),585+k_),.10,.22) for k_ in (0,1)],1); sway/=sway.max(0); add(unit(band(noise(n,550,.7),45,210))*(.45+.8*sway),wake*db(-20)); add(unit(band(noise(n,551,.7),210,1300))*(.3+.9*sway),wake*db(-25.5)); add(flutter(n,13+5*wander(n,1.2,554),220,1500,588,.035),wake*db(-28))
    # the rolls it leaves in the cloud: a slow, far turning
    add(unit(band(noise(n,556,.9),50,260))*wander(n,.6,559,.35,1)[:,None],du(306,330)*(1-du(362,410))*db(-30))
    # ---- the floor of cloud close under her: a wide, soft rush that comes nearer with her
    add(unit(band(noise(n,560,.9),120,560))*wander(n,.8,561,.6,1)[:,None],du(258,318)*(1-du(358,384))*db(-29.5))
    # ---- her right hand in it (39ed_cloud_hands.js), film pictures 3334-3390: damp and soft, it grows with the furrow; each finger draws its own thread, small drops run off
    h=du(303,319)*(1-du(351,362)); x=unit(sweep(noise(n,360,0.)[:,0],1150+650*wander(n,1.6,361),1.7,6)); fl=.55+.6*wander(n,7.,362)*wander(n,2.4,363,.4,1)
    add(place(band(x,0,4500)*fl,.55),h*db(-23.5)); add(place(unit(band(noise(n,364,0.)[:,0],170,560))*wander(n,3.5,365,.45,1),.5),h*db(-25))
    for j in range(4): add(place(unit(band(noise(n,366+j,0.)[:,0],700+330*j,1250+520*j))*(.12+ring(cues(5.5+1.3*j+0*u,372+j),.02,.07)),.42+.09*j),h*db(-30))
    add(place(grains(n,60+0*u,1400,4600,378,.007).mean(1),.6),h*db(-34.5))
    # ---- down into the cloud: all of it dull and close, a dark wind that falls with her and thickens; then it tears open
    mf=on(4198,4215)*(1-on(4236,4256)); dull=band(band(out,0,430,1),0,900,1); out=out*(1-.95*mf)[:,None]+1.15*dull*mf[:,None]; k=on(4176,4214)*(1-on(4240,4262))
    out+=unit(np.stack([sweep(noise(n,700+k_,0.)[:,0],150+130*on(4200,4244)+70*wander(n,.8,702+k_),1.7,8) for k_ in (0,1)],1))*(wander(n,1.1,704,.62,1)*k*db(-24))[:,None]; out+=unit(band(noise(n,705,.6),48,120))*(wander(n,1.9,706,.5,1)*k*db(-25.5))[:,None]
    e=on(4228,4246)*(1-on(4246,4276)); out+=band(unit(np.stack([sweep(noise(n,707+k_,0.)[:,0],380+620*on(4228,4252),1.7,8) for k_ in (0,1)],1)),0,3000)*(e*db(-26))[:,None]
    # ---- the city from high above, rising from below: a hum of many streets, near and far ones in slow waves, no single car; the sea at its feet
    hum=unit(band(noise(n,710,.8),60,230))+.5*unit(band(noise(n,711,.9),230,850))*wander(n,.7,712,.45,1)[:,None]; out+=unit(hum)*(wander(n,.4,714,.8,1)*on(4226,4286)*db(-26.5))[:,None]; out+=unit(band(noise(n,715,1.),350,1500))*(wander(n,.28,716,.2,1)*on(4244,4290)*db(-37))[:,None]
    T.y=db(-1.2)*band(T.y+out,0,7500,1)                                                                                 # up here nothing hisses
    T.y*=(np.sin(np.pi/2*T.curve([(FROM,0),(FROM+30,1)]))*np.cos(np.pi/2*T.curve([(TO,0),(TO+30,1)])))[:,None]          # crosses over with the neighbours, thirty pictures into the next stretch
    return T
