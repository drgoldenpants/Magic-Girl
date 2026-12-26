"""Great cumuli of the sky shots (A and G), second version: great domes, buds on them, crumbs only at the edge.
usage: bake_billow.py [tower] [hero] [out folder]      -> assets/sky_tow.webp, sky_cL.webp, sky_cN.webp, sky_cM.webp  (one minute, one thread; numpy, scipy, Pillow)
The outlines are the ones measured for bake_sky.py (landmarks/sky.json). Each outline is filled with round heads of four sizes; the nearest
surface gives a height map, and that is lit by a sun that stands behind and beside the cloud: glowing rims, crescents on every head that
turns to the sun, violet hollows between them. A card holds one light value and an opacity, like those of bake_sky.py."""
import sys,os,json,math
import numpy as np,scipy.ndimage as ndi
from PIL import Image,ImageDraw
HERE=os.path.dirname(os.path.abspath(__file__));DATA=json.load(open(HERE+'/landmarks/sky.json'));OUT=([a for a in sys.argv[1:] if '/' in a] or [HERE+'/../assets'])[0]+'/'
PX=28;G=lambda v,s:ndi.gaussian_filter(v,s*PX);sat=lambda v:np.clip(v,0,1);st=lambda a,b,x:(lambda t:t*t*(3-2*t))(sat((x-a)/(b-a)))
def noise(shape,s,seed,oct=3,g=.5,ay=1.):
    """soft noise, unit variance; s: size in degrees, ay: stretch across"""
    R=np.random.default_rng(seed);o=np.zeros(shape);a=1
    for i in range(oct):q=ndi.gaussian_filter(R.normal(size=shape),(s*PX*ay/2**i,s*PX/2**i));o+=a*q/q.std();a*=g
    return o/o.std()
class Card:
    def __init__(s,win):s.win=win;s.W=int(round((win[1]-win[0])*PX));s.H=int(round((win[3]-win[2])*PX));yy,xx=np.mgrid[0:s.H,0:s.W];s.X=win[0]+(xx+.5)/PX;s.Y=win[3]-(yy+.5)/PX;s.l=np.zeros((s.H,s.W));s.a=np.zeros((s.H,s.W))
    def mask(s,p,dx=0.):
        im=Image.new('L',(s.W*2,s.H*2));ImageDraw.Draw(im).polygon([((x+dx-s.win[0])*PX*2,(s.win[3]-y)*PX*2) for x,y in p],fill=255);return np.asarray(im.resize((s.W,s.H),Image.BOX))>127
    def over(s,l,a):s.l=l*a+s.l*(1-a);s.a=a+s.a*(1-a)
    def save(s,n):
        """light runs on under clear pixels, so that filtering stays clean"""
        l=s.l/np.maximum(s.a,1e-3);ix=ndi.distance_transform_edt(s.a<.4,return_distances=False,return_indices=True);f=np.where(s.a>.4,l,l[ix[0],ix[1]]);f=np.where(s.a>.4,f,ndi.gaussian_filter(f,2));g=(sat(f)*255).round().astype(np.uint8)
        im=np.dstack([g,g,g,(sat(s.a)*255).round().astype(np.uint8)])[::-1];Image.fromarray(im,'RGBA').save(OUT+n+'.webp',quality=88,alpha_quality=88,method=6,exact=True);print(n,im.shape,os.path.getsize(OUT+n+'.webp')//1024,'KB')
def heads(C,M,sun,seed,q):
    """three height maps (degrees towards the eye) over the outline M: a few great domes, buds of many sizes on them, crumbs at the edge that faces the sun"""
    R=np.random.default_rng(seed);R0=q['R0'];D=ndi.distance_transform_edt(M)/PX;gy,gx=np.gradient(G(np.minimum(D,2.5),.22));gn=np.hypot(gx,gy)+1e-4
    sx,sy=sun[0]-C.X,sun[1]-C.Y;r=np.hypot(sx,sy)+1e-3;of=(-gx*sx+gy*sy)/gn/r   # 1: the nearest edge faces the sun, -1: it looks away
    ys,xs=np.nonzero(M);W0=D[ys,xs];Dm=np.minimum(D,R0);Z=np.where(M,np.sqrt(np.maximum(2*Dm*R0-Dm*Dm,0))*.55-.02,-9.)
    def ball(Z,cy,cx,r,z,fl=1.):
        k=int(r*PX)+2;j0,j1,i0,i1=max(0,cy-k),min(C.H,cy+k+1),max(0,cx-k),min(C.W,cx+k+1)
        yy,xx=np.mgrid[j0:j1,i0:i1];h=r*r-((xx-cx)**2+(yy-cy)**2)/PX**2;h=np.where(h>0,z+fl*np.sqrt(np.maximum(h,0)),-9.);Z[j0:j1,i0:i1]=np.maximum(Z[j0:j1,i0:i1],h)
    # great domes: the largest that fit, each keeps its distance to the others
    got=[]
    for j in R.permutation(len(ys)):
        d=W0[j];r=min(R0,d*(.80+.35*R.random()))
        if r<R0*.30 or len(got)>=q['dn']:continue
        if all(math.hypot((ys[j]-y)/PX,(xs[j]-x)/PX)>.62*(r+k) for y,x,k in got):got.append((ys[j],xs[j],r));ball(Z,ys[j],xs[j],r,.35*r*R.uniform(.2,1.4),.85)
        if len(got)>=q['dn']:break
    A=(Z>-8).astype(float);f=lambda Z,s:np.where(A>0,G(np.where(A>0,Z,0),s)/np.maximum(G(A,s),.05),0.);ZL=f(Z,.20);ZM=np.where(A>0,ZL,-9.)
    # buds: many small, few big ones; crowded at the edge, inside only here and there
    pt=noise(M.shape,1.7,seed+3,2);w=np.exp(-W0/.75)*(1+.9*of[ys,xs])+.05*sat(pt[ys,xs]-.5);n=int(q['bn']);r=np.minimum(.26*R.random(n)**-.62,1.3)*q['sc']
    for j,r in zip(R.choice(len(ys),n,p=w/w.sum()),r):
        d=W0[j];r=min(r,d*.9+.42*q['sc']);ball(ZM,ys[j],xs[j],r,ZL[ys[j],xs[j]]-r*R.uniform(.25,.75))
    ZF=ZM.copy();w=np.exp(-W0/.17)*(.14+sat(of[ys,xs]+.6))*np.exp(1.1*noise(M.shape,.8,seed+4,2)[ys,xs]);n=int(q['cn']);r=np.minimum(.13*R.random(n)**-.50,.52)*q['sc']
    for j,r in zip(R.choice(len(ys),n,p=w/w.sum()),r):y,x=ys[j],xs[j];ball(ZF,y,x,r,max(ZM[y,x],0.)-r*R.uniform(-.1,.5))
    return D,of,ZL,ZM,ZF
def cumulus(C,M,sun,seed,p):
    """light 0..1, opacity and depth from the edge; sun: place in the card"""
    q=dict(R0=2.6,dn=9,bn=420,cn=1500,sc=1.,amb=.30,far=.55,lam=2.6,dome=.30,bud=.42,crumb=.62,rim=.26,glow=.24,gw=1.1,shade=.26,melt=.6,back=.18,in_=.30,ao=.13)   # back: light on the edges that look away, in_: buds inside
    q.update(p);D,of,ZL,ZM,ZF=heads(C,M,sun,seed,q)
    A0=ZF>-8;yy,xx=np.mgrid[0:C.H,0:C.W].astype(float);e=[(noise(M.shape,.42,seed+5+i,2)*.10+noise(M.shape,.13,seed+15+i,3)*.050)*PX for i in(0,1)];warp=lambda v:ndi.map_coordinates(v,[yy+e[0],xx+e[1]],order=1,mode='nearest')
    A=warp(A0.astype(float));I=A>.5;a=G(A,.022)*.5+G(A,.10)*.5;a=st(.30,.72,a+.085*noise(M.shape,.16,seed+25,3)*sat(4*a*(1-a)));Di=ndi.distance_transform_edt(I)/PX;of=warp(of);ZL,ZM,ZF=[np.where(I,warp(np.where(A0,np.maximum(Z,0),0)),0) for Z in(ZL,ZM,ZF)]
    sx,sy=sun[0]-C.X,sun[1]-C.Y;r=np.hypot(sx,sy)+1e-3;sx/=r;sy/=r;near=np.exp(-(r/13)**1.5);wA=lambda s:np.maximum(G(I.astype(float),s),.05);sm=lambda Z,s:G(Z,s)/wA(s)
    def lit(Z,s):gy,gx=np.gradient(sm(Z,s)*PX);return (-gx*sx+gy*sy)/np.sqrt(1+gx*gx+gy*gy)
    nL,nM,nF=lit(ZL,.30),lit(ZM,.075),lit(ZF,.035)
    # way through the cloud towards the sun; great domes that stand in the light
    T=np.zeros(M.shape);oc=np.zeros(M.shape);t0=0;Zs=sm(ZL,.25);Ia=I.astype(np.float32)
    for t in np.geomspace(.06,7.,16):
        c=[yy-sy*t*PX,xx+sx*t*PX];aa=ndi.map_coordinates(Ia,c,order=1,mode='constant');zz=ndi.map_coordinates(Zs,c,order=1,mode='constant');T+=aa*(t-t0)*sat(.30+zz/2.4);oc=np.maximum(oc,sat((zz-Zs-.15*t)/(.6+.35*t))*aa);t0=t
    deep=np.exp(-G(T,.16)/q['lam']);oc=G(oc,.28);face=G(st(-.75,.65,of),.12);pt=st(-.9,1.1,noise(M.shape,1.3,seed+22,2));brk=st(-1.0,.9,noise(M.shape,.55,seed+23,3))
    l=q['amb']+q['far']*deep*(.45+.55*near)+q['dome']*(nL*.9+.05)*(.45+.55*deep)-q['shade']*oc
    ao=np.tanh((sm(ZF,.03)-sm(ZF,.16))/.05)*.4+np.tanh((sm(ZF,.10)-sm(ZF,.45))/.16)*.6;l+=q['ao']*ao*(.16*pt+np.exp(-Di/.8))*(.4+.6*deep)
    edge=np.exp(-Di/.95)*(.25+.75*face);l+=q['bud']*(nM-nL*.6)*(q['in_']*pt+edge)*(.45+.55*deep)
    l+=q['glow']*np.exp(-Di/(q['gw']*(.5+pt)))*(q['back']*.7+(1-q['back']*.7)*face)*(.55+.45*near)
    l+=np.exp(-Di/.55)*(q['back']+(1-q['back'])*face)*(.25+.75*brk)*(q['crumb']*sat(nF*1.25+.10)+q['rim']*np.exp(-Di/.13))
    l+=.018*noise(M.shape,.45,seed+11,4)*sat(Di/.5)+.03*noise(M.shape,1.2,seed+12,2)
    # edges that look away from the sun melt into the haze
    away=G(st(.15,-.75,of),.18)*(1-.45*brk);a=a*(1-q['melt']*away*np.exp(-Di/(.55+.9*pt)));return l,a,Di
def part_tower():
    C=Card((-2,33,-1,20));sun=(0,16.2);X,Y=C.X,C.Y;n1,n2=noise((C.H,C.W),1.3,5),noise((C.H,C.W),.45,6);T=DATA['tower']
    look=dict(main=dict(seed=15,R0=3.4,dn=8,bn=520,cn=1700,amb=.35,far=.50,lam=3.2,melt=.2,in_=.55),second=dict(seed=14,R0=2.8,dn=7,bn=420,cn=1500,amb=.23,far=.30,lam=1.7,melt=.8,gw=1.5,glow=.32),inner=dict(seed=13,R0=1.8,dn=4,bn=160,cn=500,amb=.20,far=.20,lam=1.0,melt=.9,rim=.26,glow=.16),low=dict(seed=12,R0=1.3,dn=6,bn=260,cn=900,sc=.75,amb=.36,far=.42,lam=1.5,melt=.7),frill=dict(seed=11,R0=.8,dn=6,bn=200,cn=700,sc=.7,amb=.44,far=.35,lam=1.0,melt=.8))
    for n in('main','second','inner','low','frill'):
        q=dict(look[n]);seed=q.pop('seed');M=np.any([C.mask(p,15.) for p in T[n]],0);l,a,D=cumulus(C,M,sun,seed,q)
        if n=='main':l=l+.10*st(12.5,2.5,np.hypot((X-3.5)*.9,Y-13.5))-.10*st(9.,3.,Y)*st(5.,12.,X);a=a*st(1.4,4.2,Y+n1*.5+n2*.2)
        if n=='second':a=a*st(1.4,4.2,Y+n1*.5+n2*.2)*(1-.75*st(12.,8.,Y+n1*.8)*st(20.5,16.5,X+n1*1.1+n2*.5)*st(.2,-.5,n1*.5+n2*.1))*(1-.92*st(-1.2,2.6,X-30.2+(12.5-Y)*.50+n1*.9)*st(14.2,12.6,Y+n2*.3));l=l+.06*st(16.,20.,X)*st(11.5,15.,Y)*st(29.,24.,X)
        if n=='inner':a=a*st(7.4,11.4,Y+n1*.5)*st(30.,28.6,X+(Y-11)*-.3)
        if n=='low':a=a*st(2.6,5.8,Y+n1*.5)*st(10.5,6.5,X+n1*.8)
        if n=='frill':a=a*st(2.4,5.4,Y+n1*.5+(16-X)*.35)*st(3.4,1.5,X-15+n2*.3-(Y-5)*.3)*st(9.4,7.6,Y+n2*.4)
        if n!='frill':l=l*(1-.16*sat((9-Y)/6))
        C.over(sat(l),a)
    C.save('sky_tow')
def part_hero():
    o=DATA['hero'];spec=dict(L=[('L_b',21,dict(R0=3.2,dn=7,bn=420,cn=1300,amb=.22,far=.44,lam=1.8,melt=.35,glow=.32,gw=1.6,back=.5)),('L_f',22,dict(R0=2.2,dn=5,bn=260,cn=700,amb=.15,far=.16,lam=1.5,melt=.9,rim=.03,crumb=.10,glow=.10))],N=[('N',25,dict(R0=3.0,dn=8,bn=420,cn=1300,amb=.25,far=.44,lam=1.8,melt=.6,glow=.30,gw=1.4))],
      M=[('M_b',27,dict(R0=2.6,dn=7,bn=360,cn=1100,amb=.25,far=.45,lam=1.7,melt=.6)),('M_a',26,dict(R0=1.7,dn=5,bn=220,cn=700,sc=.8,amb=.25,far=.42,lam=1.3,melt=.7))])
    foot=dict(L_b=(2.2,6.4),L_f=(2.6,6.4),N=(4.2,7.6),M_b=(4.6,7.8),M_a=(5.6,8.))
    for card,ls in spec.items():
        C=Card((-16,16,0,20));X,Y=C.X,C.Y;n1,n2=noise((C.H,C.W),1.2,8),noise((C.H,C.W),.4,9)
        for n,seed,p in ls:
            M=C.mask(o[n]);l,a,D=cumulus(C,M,DATA['hero_sun'][card],seed,p);y0,y1=foot[n];t=st(0,1,(Y+n1*.45+n2*.2-y0)/(y1-y0));a=a*t;l=l*(.74+.26*sat((Y-y0)/(y1-y0+2.5)))+.05*(1-t)
            if n=='L_f':a=.85*G(a,.28)*sat((X*-.5+Y*.55-3.2+n1*.35)/3.)*st(0,1.4,D+.5)
            if n=='M_a':a=a*st(8.6,11.4,Y+n1*.4)
            C.over(sat(l),a)
        if card=='L':   # torn shreds drawn out along the wind
            for n,seed in(('L_w1',23),('L_w2',24)):
                M=C.mask(o[n]).astype(float);s=noise(M.shape,.42,seed,3,.6,.22);a=sat(G(M,.12)*1.3-.1)*sat(.35+.6*s);C.over(sat(.60+.14*noise(M.shape,.3,seed+3,3,.6,.3)),a)
        C.save('sky_c'+card)
if __name__=='__main__':
    P=[a for a in sys.argv[1:] if '/' not in a] or ['tower','hero'];[globals()['part_'+p]() for p in P]
