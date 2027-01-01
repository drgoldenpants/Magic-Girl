"""part_end.py - the ending: the last fireworks fade over the bay, the spell, the hole, the dark, the night over the farm, the fast way down, the hard landing, goodbye; and in the dark behind it the cat that writes the title.

Every picture below is read out of the film code (city pictures + 704, pictures of the landing leg - 3119; what she and the cat DO runs on NIGHTFALL.act):
  signs of the circle SPELL.lit() (68e_spell.js) | SPELLT, HOLE (39g_city_up.js, 39h_hole.js) | HOLEX (39hb_hole_out.js) | DIVE, HIT (27z_land_act.js, 38zb_night_dust.js) | NIGHTCAT.STEPS | WAVE (27zz_wave.js) | ENDLET (69k_end_letters.js)
Sides: where the thing stands in the picture (-1 left .. 1 right). The first signs light up before 5700, so the stretch begins a little earlier; its beds come in at 5700."""
import numpy as np
from kit import SR,FPS,when,Track as Plain,band,noise,wander,sweep,tone,env,room,wind,place,rms,db
FROM,TO=5622,6476
class Track(Plain):                                            # all numbers below are the clock of the ending; when() says at which picture it stands there
    def curve(s,points): return Plain.curve(s,[(float(when(n)),v) for n,v in points])
    def put(s,x,n,*a,**k): return Plain.put(s,x,float(when(n)),*a,**k)
SIGNS=[(5630.3,.66),(5639.7,.99),(5648.1,.85),(5656.6,.32),(5665.,-.36),(5673.4,-.88),(5681.9,-.98),(5690.3,-.63),(5698.8,.02)]                      # each sign: picture, side
CLOSED,HOLD,GO,OUT,FAR,GULP,DARK=5694,5706,5719,5726,5766,5823,5830                                                        # the line closes, the dust stands still, it starts inwards, the hand thrown out, the circle at the hole, the eye goes in after her, nothing but the swirl
BORN,WHOLE,SHUT,HIT=5860,5904,5910,5964                                                                                              # first thread of her outside, she is whole, the last point of the hole, the broom is caught over the path
LEAP,PUSH=6011,6020; PAWS=[6025.9,6026.6,6027.4,6028.2]; TOES,TOES2=6032,6036; FEET=[(6051.8,-30),(6069.6,-33),(6074,-32)]; BROOM=6092
WALK=[(6037.1,.17),(6042.7,.16),(6046.6,.15),(6049.8,.13),(6053,.12),(6056.1,.10),(6059.3,.07),(6062.4,.04),(6065.7,.01),(6068.9,-.03),(6072.2,-.06),(6075.6,-.09),(6079,-.12),(6082.5,-.13),(6086,-.15),(6089.5,-.17),(6093.1,-.18),(6096.8,-.20),(6100.5,-.21),(6104.3,-.22),(6119.5,-.23),(6122.4,-.23),(6124.3,-.23),(6128.2,-.23)]
TURN=[(6119,6136,.02),(6133,6152,-.08)]; WAVE0,WAVEP,WAVE1=6166,27,6233.5; PAW=6193                                                             # her two steps round, the waves, the cat's lifted paw
# the title: the picture at which the fore paws come down on each letter of Magic Delivery (ENDLET.T), where in the picture that is; when the cat pushes off, when it has sat down, when the shimmer runs over the word, the last picture
LETTER=[(6307,-.05),(6315,.02),(6322,.06),(6329,.10),(6336,.12),(6346,.20),(6353,.28),(6361,.36),(6368,.40),(6377,.44),(6384,.52),(6391,.58),(6400,.66)]; NIGHT0,NIGHT1,SPRING,SITS,SHIMMER,LASTP=6267,6303,6296,6417,(6424,6442),6476
SCALE=[431.,447.,418.,459.,438.]                               # glass that is struck, not played: five pieces of nearly the same pitch, so no tune can come of it
def bell(f,d,seed=0,air=.05):                                  # soft glass: a round foot, two slightly untrue upper tones that die first, a breath at the touch
    n=int(d*4.5*SR); t=np.arange(n)/SR; r=np.random.default_rng(seed); o=np.zeros(n)
    for m,g,w in ((1,1,1),(1.0016,.55,.9),(2.004,.30,.55),(2.76,.13,.30),(5.41,.035,.12)): o+=g*np.sin(2*np.pi*f*m*t+r.uniform(0,6.28))*np.exp(-t/(d*w))
    b=band(r.standard_normal(n),f*1.5,min(f*5,9000)); o+=air*b/rms(b)*np.exp(-t/.03); return o*np.minimum(1,t/.012)**1.5
def back(x,fall=.03): y=x[::-1].copy(); n=len(y); return y*np.minimum(1,np.arange(n)/(.15*SR))*np.minimum(1,(n-np.arange(n))/(fall*SR))       # the same sound running backwards: it grows and stops
def crunch(d,seed,lo=420,hi=3600,grains=26,soft=.004):         # gravel under a sole or from the air: many small stones, not one hiss
    n=int(d*SR); r=np.random.default_rng(seed); o=np.zeros(n)
    for _ in range(grains):
        k=int(r.uniform(.006,.022)*SR); i=int(min(r.gamma(1.6,d*.16),d*.85)*SR); f=np.exp(r.uniform(np.log(lo),np.log(hi))); t=np.arange(k)/SR; g=np.sin(2*np.pi*f*t+r.uniform(0,6.28))*.5+band(r.standard_normal(k),f*.6,min(f*1.7,9000))*1.6; g*=np.minimum(1,t/.0012)*np.exp(-t/.005)*r.uniform(.25,1); e=min(n,i+k); o[i:e]+=g[:e-i]
    t=np.arange(n)/SR; b=band(r.standard_normal(n),180,1500); return o+.35*b/rms(b)*rms(o)*np.minimum(1,t/soft)*np.exp(-t/(d*.25))
def thump(f0,f1,d,seed,body=.25):                              # something heavy and soft: a low tone that sinks, with a little earth in it; the third keeps it audible on small speakers
    n=int(d*4*SR); t=np.arange(n)/SR; f=f1+(f0-f1)*np.exp(-t/(d*.35)); o=tone(f,seed,((1,1.),(2,.35),(3,.14)))*np.exp(-t/d); b=band(np.random.default_rng(seed).standard_normal(n),60,340); return (o+body*b/rms(b)*np.exp(-t/(d*.5)))*np.minimum(1,t/.006)
def swish(d,lo,hi,seed,peak=.45):                              # cloth, straw, grass: a breath of noise that swells and goes
    n=int(d*SR); u=np.arange(n)/n; e=np.where(u<peak,u/peak,(1-u)/(1-peak)); e=e*e*(3-2*e); b=band(np.random.default_rng(seed).standard_normal(n),lo,hi); return b/rms(b)*e*wander(n,14,seed+1,.6,1)
def meow(d=.50,f0=560,seed=5):                                 # one small friendly sound: a voice (many overtones) through a mouth that opens and closes
    n=int(d*SR); u=np.arange(n)/n; f=np.interp(u,[0,.22,.55,1],[f0*.86,f0*1.14,f0*1.05,f0*.72])*(1+.008*np.sin(2*np.pi*6.5*u*d)); ph=2*np.pi*np.cumsum(f)/SR; o=np.zeros(n)
    F1=np.interp(u,[0,.35,.7,1],[480,1050,900,420]); F2=np.interp(u,[0,.25,.6,1],[2500,1950,1500,950])
    for h in range(1,15):
        q=f*h; g=1/(1+((q-F1)/240)**2)+.55/(1+((q-F2)/380)**2)+.10/(1+((q-3600)/600)**2); o+=g*h**-.35*np.sin(ph*h)*(q<9500)
    b=band(np.random.default_rng(seed).standard_normal(n),900,4200); o+=.035*b/rms(b)*rms(o)*8*np.interp(u,[0,.1,.8,1],[1,.4,.5,1])*.3; return o*np.interp(u,[0,.10,.30,.68,1],[0,.55,1,.72,0])
def hoot(d,f=370):                                             # owl: hollow, hardly any overtones, a breath in it
    n=int(d*SR); u=np.arange(n)/n; o=tone(f*(.97+.05*np.sin(np.pi*u)),3,((1,1.),(2,.09),(3,.03))); b=band(np.random.default_rng(8).standard_normal(n),f*.7,f*1.5); return (o+.10*b/rms(b))*np.sin(np.pi*u)**1.2
def cricket(n,t,f,per,pul,ph,seed):                            # one cricket: short trills of a slightly rough voice, its breath uneven, so it does not beep
    q=(t+ph+.05*wander(n,.7,seed))%per; e=sum(np.exp(-((q-.03-i*.034)/.0075)**2) for i in range(pul)); v=tone(f*(1+.006*wander(n,30,seed+1,-1,1)),seed,((1,1.),(1.013,.45),(.986,.4))); return v*e*wander(n,.5,seed+2,.45,1)*(wander(n,.11,seed+3)>.22)
def boom(seed,d=.55): n=int(3*SR); t=np.arange(n)/SR; r=np.random.default_rng(seed); b=band(r.standard_normal(n),45,210); c=band(r.standard_normal(n),200,900); return (b/rms(b)*np.exp(-t/d)+.22*c/rms(c)*np.exp(-t/(d*.35)))*np.minimum(1,t/.018)   # a burst far off over the water
def make():
    T=Track(FROM,TO,0.); n=T.n; t=np.arange(n)/SR; r=np.random.default_rng(57); L=lambda *p: T.level(p); W=Track(FROM,TO,0.)   # T: as it is; W: sounds that get the open air (room) at the end
    at=lambda p: int(round((float(when(p))-FROM)/FPS*SR))
    # ---- the bay: soft water and the far town, pressed together and dulled as the hole pulls (two copies: open, and through a wall)
    sea=wind(n,101,110,520,.10,.35); hull=band(noise(n,102,.8),240,900); lap=wander(n,.32,103)*wander(n,.9,104,.4,1); hull=hull/rms(hull)*lap[:,None]; bay=sea/rms(sea)+.45*hull/rms(hull); dull=band(bay,0,240,3)
    T.bed(bay,[(5699,-72),(5714,-43),(5730,-35),(5766,-36),(5800,-50),(5819,-70),(5823,-100),(6336,-100)]); T.bed(dull,[(5740,-100),(5770,-48),(5800,-33),(5815,-34),(5822,-60),(5824,-100),(6336,-100)])
    # the last bursts, heard a moment after they are seen; their crackle thins out and stops as the dust is held (5706)
    for p,pan,g,s in ((5697,.35,-29,1),(5706,-.05,-30,2),(5711,.3,-33,3)): W.put(boom(110+s),p,g,pan)
    for i in range(46): q=r.random()**.7; p=5700+q*46; W.put(crunch(.05,200+i,1200,5200,3),p,-39-9*q-(6 if p>HOLD+8 else 0),r.uniform(-.7,.8))
    # ---- the spell: a glassy bell for every sign on its side of the circle, climbing; a faint breath of light flies there from her hand before it
    for i,(p,pan) in enumerate(SIGNS):
        f=SCALE[[0,2,3,1,4,0,3,2,0][i]]*(1 if i<5 else 2 if i<8 else 4)*(2 if i in (1,2,3) else 1); W.put(bell(f,.62,300+i),p,-31+.5*i,pan*.4+.08); W.put(bell(f*2,.30,320+i,0.),p+2.5,-43,pan*.4+.08)
        W.put(back(bell(f*2,.13,340+i,0.)[:int(.36*SR)]),p-11,-44,pan*.25+.05)
    for i in range(18): a=i/18*6.283-1.2; W.put(bell(SCALE[(i*2)%5]*2**(2+(i>8)),.30,360+i,.02),CLOSED+7+i*1.25,-41+i*.25,.5*np.cos(a)+.08)                    # light runs from sign to sign, the circle unfolds
    ch=np.zeros((n,2))                                          # the circle itself: fine glass dust that glitters round and round, no tone, no chord
    for i,(lo_,hi_) in enumerate(((900,1900),(1700,3400),(3000,6200))):
        v=band(np.random.default_rng(400+i).standard_normal(n),lo_,hi_); v=v/rms(v)*wander(n,17+6*i,410+i)**3*wander(n,2.3,420+i,.4,1); ch+=place(v*(1,.6,.28)[i],.75*np.sin(2*np.pi*.36*t+i*2.1))
    T.bed(ch,[(5684,-90),(5696,-50),(5710,-37),(OUT-1,-31),(OUT+6,-33),(5745,-41),(FAR,-54),(5790,-90),(6336,-120)])
    k=int(1.9*SR); u=np.arange(k)/SR; w=sweep(noise(k,430,.5),np.interp(u,[0,.32,.7,1.9],[260,1250,800,330]),1.5); w=w/rms(w)*np.interp(u,[0,.28,.36,.8,1.9],[0,.75,1,.28,0])[:,None]**1.6; T.put(w,OUT-10,-26)                                # thrown out: it leaves her hand and flies ahead
    # ---- the dust is drawn inwards: a rush that turns round the listener, faster and higher; behind him it is darker
    a,b=at(HOLD+6),at(GULP+1); m=b-a; q=np.arange(m)/m; ang=2*np.pi*np.cumsum(.22+2.7*q**2.6)/SR+.6
    for j,(c0,c1,ph,g,wd) in enumerate(((190,760,0.,1.,1.5),(420,2100,2.2,.62,1.2),(900,4300,4.2,.22,1.))):
        x=sweep(band(np.random.default_rng(440+j).standard_normal(m),60,8000),c0*(c1/c0)**(q**1.7),wd,16); x/=rms(x); s,f=np.sin(ang+ph),np.cos(ang+ph); x=x*(.62+.38*f); x=place(x,.92*s); dk=band(x,0,700,1); x=x*(.5+.5*f)[:,None]+dk*(.5-.5*f)[:,None]
        e=db(np.interp(q,[0,.12,.45,.80,.965,1],[-62,-46,-37,-28,-22.5,-23]))*np.interp(np.arange(m),[0,m-.10*SR,m-1],[1,1,0]); T.y[a:b]+=g*x*e[:,None]
    for i in range(70):                                         # single grains go past the ear and up: bells bent by the pull
        z=(i+.5)/70; p=GO+4+(GULP-8-GO-4)*z**.62; d=.42-.26*z; k=int(d*SR); u=np.arange(k)/SR; f=SCALE[int(r.integers(0,5))]*2**(1+int(z*2.2)); v=tone(f*(1+.25*z*(u/d)**2),500+i,((1,1.),(2.76,.12)))*np.sin(np.pi*u/d)**2; T.put(place(v,.9*np.sin(9*z+i*2.1+np.linspace(0,1.5,k))),p,-46+8*z)
    # ---- the hole: a deep tone that swells out of nothing, two voices that beat, sinking as she goes in; its overtones carry it on small speakers
    f=T.curve([(5730,55),(5790,41.2),(5812,41.2),(GULP,33),(DARK,30)]); hole=place(tone(f,460,((1,1.),(2,.62),(3,.40),(4,.20),(6,.07))),-.18)+place(tone(f*1.012,461,((1,1.),(2,.62),(3,.40),(4,.20),(5,.09))),.18); hole*=(.80+.20*np.sin(2*np.pi*np.cumsum(T.curve([(5740,.5),(5820,5.)]))/SR))[:,None]
    T.bed(hole,[(5728,-90),(5742,-50),(5770,-33),(5795,-23.5),(5814,-17),(GULP-1,-17.5),(GULP+2,-40),(DARK-2,-60),(DARK+8,-72),(5881,-90),(6336,-120)])
    k=int(1.35*SR); u=np.arange(k)/k; x=sweep(noise(k,470,.4),180*(9**(u**1.6)),1.3); x=x/rms(x)*(np.minimum(1,(1-u)/.05)*u**3)[:,None]; T.put(x,GULP+1-1.35*FPS,-22)                                                                       # her way in: caught at the tip, drawn long, gone
    T.put(thump(62,36,.13,471,.12),GULP,-24)
    # ---- the dark: almost nothing, only the memory of the tone. Then the world puts itself together: glimmers that run backwards, more and more of them, each on its place
    for i in range(40): z=(i+.5)/40; p=DARK+4+z**.9*30; d=.20-.10*z; x=back(bell(SCALE[int(r.integers(0,5))]*2**(1+int(r.integers(0,3))),d,600+i,.0)[:int((.75-.35*z)*SR)],.05); W.put(x,p-len(x)/SR*FPS*.45,-45+7*np.sin(np.pi*min(1,z*1.15)),r.uniform(-1,1)*(.25+.65*z))
    # the hole hangs in the night sky, a little to the right: a low soft hum with a slow turn in it. The threads of light wind once round it and draw together to her shape, from the head on
    hum=tone(82.4*(1+.004*wander(n,.7,640,-1,1)),641,((1,1.),(1.007,.8),(2.01,.45),(3.,.22),(4.02,.08)))*(.72+.28*np.sin(2*np.pi*.8*t)); T.bed(place(hum,T.curve([(5835,0),(5858,.2),(5895,.4)])),[(5836,-90),(5848,-47),(5862,-38),(5892,-38.5),(5906,-50),(5914,-90),(6336,-120)])
    for i in range(34): z=(i+.5)/34; p=BORN+z*(WHOLE-3-BORN); W.put(bell(SCALE[(i*2)%5]*2**(2 if i%3 else 1),.12+.20*z,650+i,.02),p,-47+9*z**2,.15+(.55*(1-z)+.08)*np.sin(6.283*1.35*z+1.))
    k=int(1.45*SR); u=np.arange(k)/k; x=sweep(noise(k,610,.9),np.interp(u,[0,1],[300,1500]),1.7); T.put(x/rms(x)*(u**2.4*np.minimum(1,(1-u)/.14))[:,None],BORN,-35)                                                                             # the threads of light draw together to her shape
    W.put(bell(436.,.5,620),WHOLE-1,-34,0.); W.put(swish(.9,1200,5600,621,.2),WHOLE-1,-37,.1)                                                          # she is whole: one touch of glass and a breath of light
    W.put(thump(70,44,.16,630,.4),SHUT-4,-33); k=int(2.*SR); u=np.arange(k)/k; x=sweep(noise(k,631,1.),np.interp(u,[0,.2,1],[900,1300,350]),1.5); T.put(x/rms(x)*(np.minimum(1,u/.10)*(1-u)**2.2)[:,None],SHUT-4,-37)                               # the hole closes softly, its wave runs out over the land
    # ---- the wide night: air, first dull and narrow, then open; far below at first, near after the landing
    air=wind(n,700,90,420,.07,.35); lo=band(air,0,260,3); T.bed(lo,[(DARK+6,-90),(5850,-46),(5862,-39),(5900,-40),(5916,-42),(6336,-100)]); T.bed(air,[(5840,-90),(5858,-45),(5880,-41),(5916,-40),(5966,-45),(5996,-43),(6096,-42),(6216,-42.5),(6336,-44)])
    leaf=band(noise(n,705,.9),500,2600); leaf=leaf/rms(leaf)*(wander(n,.22,706)**2*wander(n,3.,707,.6,1))[:,None]; T.bed(leaf,[(5966,-90),(6011,-50),(6096,-46),(6286,-47),(6336,-50)])                                                              # leaves of the trees beside the road
    # the fast way down: wind that grows with her speed (0 to 90 metres a second and back), roughest low over the grass
    sp=T.curve([(5906,4),(5911,11),(5916,26),(5921,46),(5926,67),(5931,85),(5936,92),(5941,90),(5946,82),(5951,72),(5956,58),(5961,42),(5966,27),(5971,15),(5976,7),(5981,3),(5991,0)])/92
    a,b=at(5902),at(5994); m=b-a; v=sp[a:b]; x=sweep(noise(m,720,.75),170+1050*v,1.7); x/=rms(x); y=band(noise(m,721,.9),1500,5200); y/=rms(y); fl=.72+.28*wander(m,9,722)*wander(m,3,723,.4,1); T.y[a:b]+=(x*(v**1.5*fl)[:,None]+.16*y*(v**2.4)[:,None])*db(-22.5)
    f=T.curve([(5916,70),(5936,118),(5961,84),(5976,60)]); T.bed(place(tone(f,725,((1,1.),(2.01,.5),(3.02,.22)))*wander(n,11,726,.5,1),0.),[(5914,-90),(5926,-44),(5938,-36),(5956,-35),(5968,-52),(5978,-90),(6336,-120)])                                # the stick hums in it
    k=int(.75*SR); u=np.arange(k)/k; x=band(noise(k,728,.8),500,3000); T.put(x/rms(x)*(u**1.5*(1-u)**.6*2)[:,None]*wander(k,26,729,.5,1)[:,None],5948,-29)                                                                                             # tops of the grass
    # ---- the hard landing: a deep soft blow; the dust rolls out to both sides, small stones fall after it
    T.put(thump(92,38,.34,740,.55),HIT-.5,-16.5); T.put(thump(150,70,.10,741,.8),HIT,-23)
    for s in (-1,1):
        k=int(3.1*SR); u=np.arange(k)/SR; x=sweep(np.random.default_rng(745+s).standard_normal(k),np.interp(u,[0,.25,1.2,3.1],[210,620,380,190]),1.8); x=x/rms(x)*np.minimum(1,u/.09)*np.exp(-u/.72)*wander(k,6,748+s,.55,1); T.put(place(x,s*np.interp(u,[0,.7,2.4],[.12,.75,.98])),HIT,-24.5)
        for i in range(34): z=r.gamma(1.5,.42); W.put(crunch(.045,760+i+50*s,900,4600,3,.001),HIT+4+z*FPS,-32-7*z+r.uniform(-4,2),s*min(.95,.25+.45*z+r.uniform(-.1,.1)))
    x=crunch(.75,790,300,2600,150); T.put(np.stack([x,np.roll(x,int(.011*SR))],1),HIT+.5,-27)
    k=int(1.7*SR); u=np.arange(k)/k; x=band(noise(k,792,1.),700,3000); T.put(x/rms(x)*(np.minimum(1,u/.15)*(1-u)**1.8)[:,None]*wander(k,17,793,.55,1)[:,None],HIT+5,-34)                                                                              # the ring runs out through the grass
    T.put(swish(.62,900,5200,795,.3),5968,-31,-.08); T.put(swish(.40,900,4200,796),5982,-39,-.05)                                                        # the straws sweep over the path as the broom is caught
    # ---- the cat jumps down, she slides off the stick, her feet on the gravel, the broom set down on its straws
    W.put(swish(.22,700,3000,800),LEAP-2,-38,.10); T.put(swish(.55,350,1900,801),PUSH-4,-35,-.03)
    for i,p in enumerate(PAWS): W.put(thump(190,110,.030,810+i,.6),p,-37,.17); W.put(crunch(.07,815+i,700,3600,7),p,-41,.17)
    for p,g,s in ((TOES,-28.5,1),(TOES2,-29,2)): W.put(crunch(.24,830+s,380,3000,34),p,g,-.02); T.put(thump(120,66,.055,832+s,.5),p,g-1.5,-.02)
    T.put(swish(.8,250,1500,836,.25),TOES2+2,-37,-.03)                                                                                                         # the knees give, the dress sinks
    for i,(p,g) in enumerate(FEET): W.put(crunch(.20,840+i,420,3200,22),p,g,-.03); T.put(thump(115,70,.045,845+i,.4),p,g-5,-.03)
    for i,(p,pan) in enumerate(WALK): W.put(crunch(.05,850+i,900,3800,4),p,-44.5+r.uniform(-2,2),pan)
    W.put(swish(.26,1100,5400,880,.2),BROOM-4,-32,-.12); W.put(swish(.34,1300,4800,881,.25),BROOM+2,-37,-.12); T.put(thump(150,95,.05,882,.5),BROOM-1,-35,-.12)
    for i,(p0,p1,pan) in enumerate(TURN): d=(p1-p0)/FPS; W.put(crunch(d,890+i,500,2600,30)*np.linspace(.5,.9,int(d*SR)),p0,-41,pan); W.put(crunch(.20,892+i,420,3000,20),p1-1,-33,pan); T.put(swish(.75,260,1500,894+i,.4),p0-4,-38,pan)
    # ---- magic in the air where she stands: a last ring of light goes out from her feet
    for i in range(16): z=i/15; W.put(bell(SCALE[(i*3)%5]*2**(2-(i%3==0)),.5,900+i,.01),TOES+3+z**1.2*58,-41-5*z,(1 if i%2 else -1)*(.1+.8*z))
    # ---- the night of the farm. The crickets are silent after the blow and come back one after the other
    back_=[5994,6008,6002,6026,6040,6020,6056]; first=[5850,5856,5852,5862,5860,5866,5868]
    for i in range(7):
        x=cricket(n,t,3350+i*185+r.uniform(-40,40),[.58,.67,.52,.76,.63,.72,.88][i],[3,4,3,4,3,3,4][i],i*.23,1000+i*7); g=[-43,-44,-48,-47.5,-50,-49,-51][i]+12; far=-9.
        W.y+=place(x*T.level([(first[i],-90),(first[i]+16,g+far),(5941,g+far+1),(5958,g-3),(HIT-2,g-2),(HIT+1,-90),(back_[i],-90),(back_[i]+26,g),(6266,g),(6321,g-3),(6336,g-6)]),[-.8,.75,-.35,.35,-.95,.95,.05][i])
    # water of the brook, far on the left: small round drops of tone over a low murmur
    br=band(noise(n,1100,.4),260,1100); T.bed(place(br.mean(1)*wander(n,5,1101,.6,1),-.55),[(5976,-90),(6026,-50),(6096,-46),(6336,-47)])
    for i in range(210): p=r.uniform(6001,6332); f=np.exp(r.uniform(np.log(420),np.log(1250))); k=int(r.uniform(.03,.07)*SR); u=np.arange(k)/k; T.put(tone(f*(1+.28*u),1110+i)*np.sin(np.pi*u)**1.5,p,-49+min(0,(p-6066)/8)+r.uniform(-5,2),-.55+r.uniform(-.25,.25))
    # the windmill in the meadow, on the right, turning slowly: old wood, twice a turn, and the breath of its sails
    for i,p in enumerate((6004,6067,6130,6193,6256,6319)):
        k=int(.95*SR); u=np.arange(k)/k; f=(178 if i%2 else 152)*(1+.16*np.sin(np.pi*u)+.02*wander(k,18,1300+i,-1,1)); x=tone(f,1310+i,((1,1.),(2.02,.7),(3.05,.55),(4.1,.35),(5.2,.2),(7.1,.10))); st=.5+.5*np.sin(2*np.pi*np.cumsum(26+30*u)/SR); W.put(band(x*st**2*np.sin(np.pi*u)**1.3*wander(k,9,1320+i,.35,1),200,2400),p,-39 if p>6036 else -42,.72)
        T.put(swish(1.5,140,620,1330+i),p+18,-43,.72)
    # the owl on the left; another one answers from the wood
    for p,d in ((6102,.26),(6120,.17),(6128,.52)): W.put(hoot(d),p,-35.5,-.5)
    for p,d in ((6236,.24),(6253,.15),(6260,.46)): W.put(band(hoot(d,338),0,900),p,-42.5,.65)
    for i,p in enumerate((6103,6125,6145,6164,6185,6203,6224,6245,6266,6286)): W.put(band(boom(1400+i,.5),0,170),p+26,-46-2.5*(i%3),(.45,.6,.35,.5)[i%4])                                 # far behind the hills the feast goes on, heard late
    # ---- goodbye: the sleeve as the arm goes up, one breath of cloth for every swing of the wave, one small meow at the lifted paw, the arm sinks
    T.put(swish(1.1,300,1900,1500,.55),6137,-36,.05)
    for i in range(5): m_=WAVE0+i*WAVEP/2; T.put(swish(.40,380,2300 if i%2 else 1900,1510+i),m_-6,-37.5-(3 if i==4 else 0)+(1 if 1<i<4 else 0),.10 if i%2 else -.02)
    W.put(meow(),PAW+2,-29.5,-.22); T.put(swish(1.3,260,1500,1520,.35),WAVE1,-40,.05)
    k=at(6336)-at(6209); u=np.arange(k)/SR; x=band(np.random.default_rng(1530).standard_normal(k),70,420); x=x/rms(x)*(.5+.5*np.sin(2*np.pi*24*u))**2*(.35+.65*np.abs(np.sin(np.pi*u/1.15+.3)))*np.minimum(1,u/1.2); T.put(x,6209,-42,-.22)               # it purrs
    # ---- the title. The night goes with the picture; then only the cat: every letter a chime that climbs with the word, sparks round it, the tap of its paws, a breath of dust
    night=T.curve([(NIGHT0-1,1),(NIGHT0+10,.72),(NIGHT0+24,.18),(NIGHT1,0),(TO,0)])**1.3; T.y*=night[:,None]; W.y*=night[:,None]; E=Track(FROM,TO,0.)
    hush=wind(n,1595,80,360,.05,.4); T.bed(hush,[(FROM,-120),(NIGHT0,-90),(NIGHT0+20,-50),(NIGHT1,-46),(LASTP-22,-46),(LASTP,-60)])
    T.put(swish(.34,420,2300,1600,.55),SPRING-4,-41,-.12); T.put(thump(120,70,.05,1601,.4),SPRING-2,-45,-.15)
    # where it lands a chime of glass, one step higher from letter to letter, a spray of light flying up from it; in every leap a faint trail of sparks climbs to the next letter
    def step(k):                                                 # bright open steps upwards; nothing higher than the ear likes
        f=330.*(1,9/8,5/4,3/2,5/3)[int(k)%5]*2.**(int(k)//5)
        while f>5200: f/=2
        return f
    for i,(p,pan) in enumerate(LETTER):
        f=step(i+1); g=-25.5-(1.2 if i%3==1 else 0); big=i in (0,5,12)                                                                                       # M, D and the last letter ring longer
        E.put(bell(step(i-1),.10,1600+i,0.),p-1.6,g-11,pan-.05)                                                                                               # a small note just before the touch
        E.put(bell(f,.95 if big else .66,1610+i,.03),p+.3,g+(1.5 if big else 0),pan); E.put(bell(step(i+3),.50,1630+i,0.),p+1.3,g-6,pan+.10); E.put(bell(f*2,.42,1620+i,0.),p+2.4,g-8,pan-.08); E.put(bell(f*.5,.8,1640+i,0.),p+.2,g-9,pan)
        T.put(thump(170,105,.022,1650+i,.7),p,-40.5,pan); T.put(thump(150,95,.022,1670+i,.7),p+2,-43.5,pan-.03)                                        # fore paws, hind paws
        x=swish(.60,1500,6800,1690+i,.22); E.put(x,p-.5,-42.5,pan)                                                                                          # the dust runs into the strokes
        for j in range(12 if big else 9): z=j/9; E.put(bell(step(i+5+j+(j%3==1)*2)*(1+.006*r.uniform(-1,1)),.13+.05*r.uniform(),1710+i*20+j,0.),p+1.6+5.6*z**.85+r.uniform(-.25,.25),-38.5-6*z,np.clip(pan+(.45*z+.05)*(1 if j%2 else -1),-1,1))
        if i<12:
            q,pq=LETTER[i+1]; T.put(swish(.17,500,2300,1810+i,.4),p+3.5,-47,pan+.03)
            for j in range(5): z=(j+.5)/5; E.put(bell(step(i+13+j),.07,2000+i*9+j,0.),p+3.5+z*(q-p-4.5),-49+3*z,pan+(pq-pan)*z)
    for j in range(16): z=j/15; E.put(bell(step(13+j*.75//1),.55,2200+j,0.),LETTER[12][0]+4+z**.8*15,-34-8*z,.60-1.1*z*(1 if j%2 else .4))               # the word is whole: a run of light up and across it
    for j,k_ in enumerate((3,5,8,10)): E.put(bell(step(k_),1.5,2240+j,.02),SITS-2+j*.8,-33-j,(-.45,.45,-.2,.2)[j])
    E.put(bell(SCALE[9%5-1]*2,.22,1830,0.),LETTER[8][0]+4.4,-39,.41); T.put(crunch(.06,1831,1400,4200,5),LETTER[8][0]+3,-50,.41)                             # the dot of the i gives way under its paws
    T.put(swish(.62,300,1700,1840,.5),SITS-13,-44,.64)
    a,b=SHIMMER
    for i in range(14): z=i/13; E.put(bell(SCALE[(i*2)%5]*2**(2+(i>8)),.30,1870+i,0.),a+z*(b-a),-41+3*np.sin(np.pi*z),-.75+1.45*z)
    k=at(LASTP)-at(SITS+4); u=np.arange(k)/SR; x=band(np.random.default_rng(1890).standard_normal(k),70,420); x=x/rms(x)*(.5+.5*np.sin(2*np.pi*24*u))**2*(.35+.65*np.abs(np.sin(np.pi*u/1.15+.3)))*np.minimum(1,u/.5)*np.minimum(1,(k/SR-u)/.95); T.put(x,SITS+4,-43.5,.62)   # it purrs
    T.y+=room(W.y,2.1,.6,lo=250,hi=5200)[:n]+room(E.y*db(-7),1.7,.5,lo=300,hi=6500)[:n]; T.y*=L((FROM,2),(5800,0),(5975,0),(6011,3),(6046,5),(6106,7),(6336,7))[:,None]*T.curve([(FROM,0),(FROM+4,1)])[:,None]; return T
