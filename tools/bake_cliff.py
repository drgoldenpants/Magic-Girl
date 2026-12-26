"""bake_cliff.py wall|spur|cap|field : surfaces of the cliff shot as grids (positions, albedo, masks) -> $OUT/cliff/<name>.npz ; light is added by bake_clifflight.py, packing by pack_cliff.py.
Layout (where grass, pale and dark rock lie) comes from low resolution measurements of the clip (landmarks/D_*.png); all detail is generated here."""
import sys,os,time,numpy as np,cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import cliff_geo as G
from cliff_geo import ss,mix,O
from cliff_rock import *
LM=os.path.dirname(os.path.abspath(__file__))+'/landmarks/'
def up(m,shape,yi,xi):
    """sample a low resolution map at fractional rows/columns"""
    from scipy.ndimage import map_coordinates
    return map_coordinates(m.astype(float),[yi,xi],order=1,mode='nearest')
def turfcol(X,Y,seed,k=1.):
    a=A1.fbm(X*.22+seed,Y*.22,5);b=A2.fbm(X*1.3,Y*1.3+seed,4);t,i=tussock(X,Y,.62,seed+40);t2,i2=tussock(X+9,Y,1.7,seed+50);v=np.clip(.10+.42*a+.38*b+.28*(t-.5)+.22*(i-.5)+.20*(t2-.5)+.14*(i2-.5),0,1)
    c=grade(v,[(0,(30,44,14)),(.3,(58,80,24)),(.5,(86,110,36)),(.72,(118,138,52)),(1,(160,166,88))]);dry=ss(.56,.70,A3.fbm(X*.12+seed,Y*.12+3,4));c=mix(c,c*np.array([1.22,1.02,.80]),dry[...,None]*.8);return c,t*.6+t2*.6
def wall():
    t0=time.time();P=np.load(O+'coast0.npy');rows=np.arange(-6,176,2.);nc=P.shape[1];NX,NY=int(os.environ.get('NX',3584)),int(os.environ.get('NY',448));NL=NY//14;NY-=NL
    bp=[(0,0),(300,300),(1015,2860),(1090,2960),(1310,3440),(1400,3584)];c=np.interp((np.arange(NX)+.5)/NX*3584,[b[1] for b in bp],[b[0] for b in bp]);np.save(O+'wall_c.npy',c)
    from scipy.ndimage import map_coordinates,gaussian_filter1d
    # top of every column: follow the sheet up until it meets the grassland
    ci=np.arange(nc);H=G.plateau(P[...,0],P[...,1]);top=np.array([np.interp(0,(rows-H[:,k])[40:],rows[40:]) if (rows-H[:,k])[-1]>0 else rows[-1] for k in ci]);
    for k in ci:
        d=rows-H[:,k];j=np.argmax(d>0);top[k]=rows[j-1]+2*(-d[j-1])/(d[j]-d[j-1]) if j>0 else rows[-1]
    top=gaussian_filter1d(top,3);tp=np.interp(c,ci,top);v=(np.arange(NY)+.5)/NY;Y=-5+(tp[None]+5)*v[:,None]  # row 0 at the foot
    ri=(Y+6)/2;cc=np.broadcast_to(c,Y.shape);X0=map_coordinates(P[...,0],[ri,cc],order=1);N0=map_coordinates(P[...,1],[ri,cc],order=1);Sx=cc*.8
    # outward direction (horizontal) from the smoothed sheet
    du=np.gradient(gaussian_filter(X0,(3,6)),axis=1);dn=np.gradient(gaussian_filter(N0,(3,6)),axis=1);l=np.hypot(du,dn)+1e-9;ox,on=dn/l,-du/l
    # steepness of the sheet: 0 flat .. 1 upright
    set_=np.hypot(np.gradient(gaussian_filter(X0,(5,3)),axis=0),np.gradient(gaussian_filter(N0,(5,3)),axis=0))/np.maximum(np.gradient(Y,axis=0),1e-6);steep=1/np.sqrt(1+set_**2)
    M=cv2.imread(LM+'D_wall.png').astype(float)/255 # b grass, g pale rock, r known
    yi=Y/.8;g0=up(M[...,0],0,yi,cc);p0=up(M[...,1],0,yi,cc);kn=up(M[...,2],0,yi,cc)
    print('sheet',X0.shape,'top',tp.min().round(),tp.max().round(),round(time.time()-t0,1),flush=True)
    wob=(A1.fbm(Sx/7,Y/7,4)-.5)*9;fr=(A2.fbm(Sx/1.9,Y/1.9,4)-.5)
    hrel=Y/tp[None]
    # grass where the clip shows it; elsewhere on gentle ground and near the rim
    dg=ss(.93,.72,steep)*ss(4,20,Y)+ss(.86,1.,hrel)*.8*ss(.35,.65,A3.fbm(Sx/19,Y/40,3)+.12);g=mix(dg,g0,kn);grass=ss(.38,.62,g+fr*1.1+(A3.fbm(Sx/5,Y/5,3)-.5)*.9);grass*=ss(2.5,7,Y+fr*6);p=mix(.30*ss(.45,.7,A3.fbm(Sx/16,Y/22,4)),p0,kn);pale=ss(.30,.62,p+fr*.8+(A2.fbm(Sx/6,Y/9,3)-.5)*.8)
    # crest lines (aretes) surveyed in the clip: [column, height] ; amplitude, half width
    RIB=[([(508,78),(513,68),(520,58),(526,45),(530,30),(533,15),(535,0)],7.5,7.5,1,1,6.5,30),([(434,68),(442,60),(448,54),(455,46),(462,36),(466,26)],4.6,4.6,.95,1,2.2,9),([(630,90),(637,73),(640,60),(641,48),(645,30),(650,12),(655,0)],6.5,7.5,.85,-1,5.5,26),([(698,80),(700,68),(713,50),(717,30),(721,8),(722,0)],3.6,5,.25,1,2,9),([(768,70),(763,52),(756,36),(747,18),(745,0)],3.4,6,.15,-1,2,10),([(975,100),(968,80),(961,62),(951,34),(946,8)],4.6,6,.45,1,2.5,12)]
    mac=np.zeros(Y.shape);crest=mac.copy();hol=mac.copy()
    for pl,A_,W_,pk,ds,hd,hw in RIB:
        q=np.array(pl,float)[::-1];x=(cc-np.interp(Y,q[:,1],q[:,0]))*.8+5.0*(A1.fbm(Sx/11,Y/11,5)-.5)*1.4;W_=W_*(.62+.76*A2.fbm(Sx/30+A_,Y/14,3));env=ss(q[-1,1]+8,q[-1,1]-6,Y)*ss(q[0,1]-8,q[0,1]+3,Y);y=x*ds if ds else np.abs(x);side=np.where(y>0,np.exp(-(np.maximum(y,0)/(W_*.42))**1.4),np.exp(-(np.abs(y)/W_)**1.2));ho=ss(.0,W_*.8,y)*np.exp(-(np.maximum(y,0)/hw)**2)*env;mac+=A_*env*side-hd*ho;hol=np.maximum(hol,ho*min(1,hd/5))
        core=ss(W_*.42,W_*.10,y)*ss(-W_*1.25,-W_*.55,y);crest=np.maximum(crest,pk*env*core*ss(.26,.50,A3.fbm(Sx/6+9,Y/9,4)+.13*ss(-W_*.7,0,y)))
    vis=ss(330,420,cc)*ss(1330,1290,cc);mac+=vis*steep*ss(.98,.86,hrel)*(4.2*(A3.ridge(Sx/52+.4,Y/120,3)-.62)*1.6+2.4*(A2.ridge(Sx/23+3,Y/70,3)-.6)*1.6)
    # relief: ledges and broken faces in the inner bay and under the rim, upright cleavage on the outer wall
    Yb=Y+Sx*.030+3.2*(A1.fbm(Sx/90,Y/200,3)-.5)+.7*(A2.fbm(Sx/12,Y/9,4)-.5);Sj=Sx+3.2*(A2.fbm(Sx/8,Y/8,4)-.5)+Y*.06
    r1,b1,k1,_=beds(Sj,Yb,4.5,15,1.5,101);r2,b2,k2,_=beds(Sj,Yb+.5*(A3.fbm(Sx/4,Y/4,3)-.5),1.1,3.8,.42,131);r3,b3,k3,_=beds(Sj,Yb+.3*(A2.fbm(Sx/2,Y/2,3)-.5),.35,1.1,.10,161)
    f1,c1,q1=facets(Sj,Yb,9.5,10,1.9,1.1,201,.4,.16,.12);f2,c2,q2=facets(Sj+2*(A3.fbm(Sx/5,Y/5,3)-.5),Yb,3.3,4.0,.60,1.2,211,.18,.10,.15);f3,c3,q3=facets(Sj+.8*(A3.fbm(Sx/2,Y/2,3)-.5),Yb,1.05,1.5,.15,1.2,221,.05,.06,.1)
    strata=r1+r2+r3+f1*.8+f2*.8+f3;Su=Sj-Y*.22;u1,e1,z1=facets(Su,Y,6.2,34,2.6,1.0,231,.7,.22,.0);u2,e2,z2=facets(Su+1.4*(A1.fbm(Sx/4,Y/9,3)-.5),Y,2.1,14,.70,1.1,241,.28,.11,.0);u3,e3,z3=facets(Su,Y,.7,5,.16,1.1,251,.06,.06,.0)
    upright=u1+u2+u3+flutes(Su,Y,9,1.0,1)+f2*.25+f3*.4+r1*.25;vm=np.clip(np.maximum(ss(640,760,cc+60*(A3.fbm(Sx/40,Y/40,3)-.5))*ss(1.0,.80,hrel+.10*(A1.fbm(Sx/25,Y/25,3)-.5)+.10*ss(850,960,cc)),ss(628,644,cc)*ss(50,34,Y+16*(A1.fbm(Sx/20,Y/20,3)-.5))),0,1)*.92+.05;smooth=ss(630,650,cc)*ss(724,704,cc)*ss(56,36,Y+16*(A1.fbm(Sx/20,Y/20,3)-.5));rock=mix(strata,upright,vm)
    rock=mac+rock+1.6*(A1.fbm(Sx/15,Y/12,5)-.5)*2*.7+.45*(A2.ridge(Sx/6,Y/8,4)-.55)+.18*(A3.fbm(Sx/1.3,Y/1.3,4)-.5);pale=np.maximum(pale*(1-.8*hol),ss(.22,.75,crest+.9*(A2.fbm(Sx/4.5,Yb/.9,4)-.5)+.5*(A3.fbm(Sx/1.6,Y/1.6,4)-.5))*(.14+.36*ss(16,48,Y))*ss(.36,.58,A2.fbm(Sx/7+21,Y/5,4)+.08))*(1-smooth);grass=grass*(1-.92*hol)*(1-crest*.85)*(1-smooth*ss(48,40,Y))
    ck=np.clip(mix(k1*.45+k2*.35+k3*.18+q1*.7+q2*.45+q3*.2,z1*.8+z2*.5+z3*.25+q2*.15,vm),0,1);b1=mix(c1*.6+b1*.4,e1,vm);b2=mix(c2*.6+b2*.4,e2,vm);b3=mix(c3,e3,vm)
    streak=mix(np.maximum(ss(.56,.74,A2.fbm(Sx/13+3,Yb/1.05,3))*ss(.50,.62,A3.fbm(Sx/9,Y/4.5+5,3)),.35*ss(.62,.78,A3.fbm(Sx/8+9,Yb/.45,3))*ss(.50,.62,A1.fbm(Sx/10,Y/4+9,3))),ss(.62,.80,A2.fbm(Su/.6+3,Y/12,3))*ss(.42,.62,A3.fbm(Sx/7,Y/20+5,3)),vm);but=ss(632,642,cc)*ss(728,716,cc);streak=np.maximum(streak,1.25*but*ss(.54,.68,A2.fbm(Sx/.8+31,Y/3.4,4))*ss(.42,.60,A3.fbm(Sx/5+2,Y/9,3)))
    tc,tb=turfcol(Sx,Y*1.15,1);gr=.35+.35*tb+1.2*(A1.fbm(Sx/9,Y/9,3)-.5)
    foot=ss(4.2,.6,Y+2.2*(A1.fbm(Sx/7,3+Y*0,4)-.5)*2);d=mix(rock*ss(-2,5,Y+3),gr+mac*.8+(rock-mac)*.30,grass);d+=foot*(.7+1.0*A2.fbm(Sx/3.2,Y/2,4));d*=mix(1,.45,ss(.975,1.,hrel))
    lip=ss(.955,.985,hrel)*ss(1.0,.99,hrel);d+=lip*(.5+.9*A3.fbm(Sx/2.2,Y*0,3))*grass
    # keep clear of the flight path
    from scipy.spatial import cKDTree
    cm=np.fromfile(O+'cam.bin','f4').reshape(-1,7).astype(float);cm=cm[cm[:,0]>600];cp=np.stack([cm[:,1]+1.6*ss(664,692,cm[:,0]),np.maximum(cm[:,2],4.9*ss(676,692,cm[:,0])),cm[:,3]],1);dist=cKDTree(cp).query(np.stack([X0,Y,-N0],-1).reshape(-1,3))[0].reshape(Y.shape);d=np.minimum(d,dist-5.2-1.2*A2.fbm(Sx/4,Y/4,4))
    # colours
    bv=(b1-.5)*.20+(b2-.5)*.20+(b3-.5)*.12;fn=(A2.fbm(Sx/.9,Y/.9,4)-.5)*(1-.45*smooth);st=A3.fbm((Sx+Y*.35)/1.5,Y/16,4)-.5;q=np.clip(.33+bv*(1-.35*smooth)+fn*.40+st*(.25+.45*smooth)*vm+(A1.fbm(Sx/26,Y/17,4)-.5)*.75+.46*streak*(1-.55*smooth)*(1-.62*ss(720,820,cc)*vm),0,1)
    slate=grade(q,[(0,(22,24,28)),(.3,(42,45,50)),(.55,(66,70,76)),(.78,(104,108,112)),(1,(166,166,162))])
    tan=grade(np.clip(.46+bv+fn*.8+st*.4,0,1),[(0,(62,46,34)),(.3,(118,92,66)),(.55,(166,134,98)),(.8,(206,178,140)),(1,(232,214,186))]);rust=ss(.55,.72,A1.fbm(Sx/4+7,Y/6,4));tan=mix(tan,tan*np.array([1.14,.90,.66]),rust[...,None]*.7)
    c=mix(slate,tan,pale[...,None]);c=c*(1-.62*(1-.35*smooth[...,None])*ck[...,None])*(1-.72*hol[...,None])
    led=gaussian_filter(-np.gradient(d,axis=0)/np.maximum(np.gradient(Y,axis=0),1e-3),1.);moss=ss(.50,.64,A1.fbm(Sx/11+31,Y/9,5)+.10*ss(.2,1.6,gaussian_filter(led,(3,5)))+.16*g)*ss(8,24,Y)*.55*ss(.50,.62,A3.fbm(Sx/34+3,Y/26,3))*(1-grass)*(1-.8*crest)*(1-hol)*(1-smooth);c=mix(c,grade(np.clip(.45+fn,0,1),[(0,(18,27,13)),(.6,(48,62,26)),(1,(92,102,46))]),moss[...,None])
    run=ss(.53,.70,A2.fbm(Sx/2.2+5,Y/40,4))*ss(.98,.75,hrel);c=c*(1-.35*run*(1-pale))[...,None]
    c=mix(c,tc,grass[...,None]);near=ss(136,146,N0)*ss(186,174,N0)*ss(-94,-96,X0)*ss(-122,-116,X0);weed=near*ss(6.5,2.5,Y+4*(A2.fbm(Sx/3,Y/3,4)-.5));c=mix(c,grade(np.clip(.46+bv+fn*1.0+.5*(A3.fbm(Sx/1.4,Y/2.4,4)-.5),0,1),[(0,(32,24,18)),(.3,(78,58,42)),(.55,(126,96,66)),(.8,(170,134,98)),(1,(208,178,142))]),(weed*.92)[...,None]);wet=ss(mix(3.4,2.4,near),mix(.9,.6,near),Y+2.4*(A1.fbm(Sx/5,Y/3,3)-.5));kelp=grade(np.clip(.45+fn+bv,0,1),[(0,(20,16,14)),(.5,(62,47,38)),(1,(120,98,78))]);c=mix(c,kelp,(wet*.9)[...,None]);c=c*(1-.5*ss(1.2,-.5,Y))[...,None]
    X=X0+ox*d;Nn=N0+on*d;en=ss(1350,1400,cc)*np.clip(1-hrel,0,1);es=en**1.4*38+en*14*(A1.fbm(Y/11,Sx/60,4)-.4)*2;X=X+du/l*es;Nn=Nn+dn/l*es  # the last headland runs out in a slope
    # turf strip over the rim, 11 units wide
    lx,ln=[gaussian_filter1d(q[-1],10) for q in(ox,on)];l=np.hypot(lx,ln);lx/=l;ln/=l;t=(np.linspace(0,1,NL+1)[1:]**1.25*11)[:,None];Xl=X[-1]-lx*t;Nl=Nn[-1]-ln*t;tc2,tb2=turfcol(Sx[-1][None]+0*t,t*1.1+7,9);Yl=G.plateau(Xl,Nl)+(.30+.55*tb2+.9*(A1.fbm(Xl/5,Nl/5,3)-.5))*ss(0,2,t)*ss(11,7,t)-1.5*ss(8,11,t);er=ss(3.2,.2,t+3.5*(A3.fbm(Sx[-1][None]/6,t/3,4)-.5)*2);cl=mix(tc2,c[-1][None]*(.8+.5*A2.fbm(Sx[-1][None]/.8,t/.8,3))[...,None],(er*(1-.6*grass[-1]))[...,None])
    pad=lambda q,v:np.r_[q,np.broadcast_to(v,(NL,NX))].astype('f4');np.savez(O+'wall.npz',P=np.r_[np.stack([X,Y,-Nn],-1),np.stack([Xl,Yl,-Nl],-1)].astype('f4'),col=np.clip(np.r_[c,cl],0,1).astype('f4'),grass=pad(grass,1-er*.8),pale=pad(np.maximum(pale*(1-grass),weed*.95),er*pale[-1]),mj=pad(yi,1e3),mi=pad(cc,cc[-1]),kn=pad(kn*ss(4,9,Y),0));print('wall done',round(time.time()-t0,1),'relief',d.min().round(2),d.max().round(2),flush=True)
    cv2.imwrite(O+'wall_col.jpg',(np.clip(c,0,1)[::-1,:,::-1]*255).astype(np.uint8),[1,90]);cv2.imwrite(O+'wall_d.jpg',np.clip((d[::-1]+7)/14*255,0,255).astype(np.uint8),[1,90])
# outline of the spur [s, t] left and right, read from the measured layout
SL=[[495,-9],[505,-9],[510,-9.5],[512,-12.5],[515,-17],[518,-21],[520.4,-21],[521,-13],[523,-10],[526,-12],[528,-14],[530,-14.6],[533,-14],[536,-16.5],[540,-16.5],[544,-17.5],[547.6,-22],[549,-18],[550.4,-13.4],[552,-11],[554,-10.2],[557,-9.4],[562,-9.8],[566,-10.2],[570,-9.4],[575,-8.8],[580,-9.4],[585,-10],[590,-9.8],[595,-9.4],[600,-9.8],[610,-9.6],[615,-9.2],[617,-8],[619,-7],[622,-6],[630,-5]]
SR=[[495,2.5],[505,3.4],[510,4.6],[512,6.2],[514,6.9],[516,7.4],[518,9],[519.4,10.6],[520.2,6],[522,5],[525,6],[527,8],[529,11],[531,14],[533,15.4],[534,11],[535,11.8],[537,13],[540,13],[542,13.6],[545,12.4],[547,11],[549,12.6],[551,16],[553,20],[555,24],[558,27],[560,27],[561.5,14],[563,10.8],[565,8.6],[568,7.4],[572,7.2],[578,8],[582,8],[586,9.2],[590,10.8],[593,13.6],[596,16],[600,19],[604,24],[606,24],[607,16],[609,12.6],[611,12],[611.6,6],[613,3.6],[616,2.6],[618,2.8],[620,3.6],[624,4.4],[630,4.4]]
def ridge():
    r=np.fromfile(O+'ridge.bin','f4').reshape(-1,15).astype(float);return r
def spur():
    t0=time.time();NX,NY=int(os.environ.get('NX',1536)),int(os.environ.get('NY',512));R=ridge();s=500+(np.arange(NX)+.5)/NX*128;F=np.stack([np.interp(s,R[:,0],R[:,k]) for k in range(1,13)],1);p,v,sd,n=F[:,0:3],F[:,3:6],F[:,6:9],F[:,9:12];K=.80
    k=((np.arange(NY)+.5)/NY*2-1)[:,None];a=abs(k)/K;sg=np.sign(k);S2=np.broadcast_to(s,(NY,NX));e0=A1.fbm(S2/1.9,sg*7.3,5)-.5
    wl=-np.interp(s,*np.array(SL).T);wr=np.interp(s,*np.array(SR).T);w=np.where(k<0,wl,wr)*(1+.16*e0)+.8*e0;e=np.maximum(0,a-1)/(1/K-1);T=np.where(a<=1,sg*w*np.minimum(a,1),sg*(w+2.2*ss(0,.3,e)+7*e));dn=np.where(a>1,120*e**1.25,0);X=S2*1.36;wall_=ss(1.0,1.12,a);Yd=dn
    M=cv2.imread(LM+'D_spur.png').astype(float)/255;Lm=np.load(O+'spur_lum.npy');si=(S2-500)/.2;ti=(T+34)/.2;g0,p0,kn=[up(M[...,q],0,si,ti) for q in range(3)];lum=up(Lm[0],0,si,ti);kn=kn*ss(509.6,511,S2)*ss(622,617,S2)
    fr=A2.fbm(X/1.1,T/1.1,4)-.5;fr2=A3.fbm(X/3.4,T/3.4,4)-.5;g=mix(ss(-6,-9,T)*ss(515,509,S2),g0,kn)+1.1*ss(1.25,.75,np.hypot((S2-514.5)/1.9,(T-.3)/2.7))*ss(522,519,S2)+1.0*ss(1.25,.7,np.hypot((S2-530.6)/2.3,(T-12.2)/3.0))+1.0*ss(1.25,.7,np.hypot((S2-556.8)/2.0,(T-21.5)/3.4));grass=ss(.40,.58,g+fr*.7+fr2*.45)*(1-wall_*ss(0,.12,e+fr*.1));dark=kn*ss(74,44,lum+fr2*30)*(1-ss(.2,.5,g0))
    # relief: slabs and ribs along the ridge, open cracks, crevices where the clip is dark
    Tj=T+2.0*(A1.fbm(X/9,T/6,4)-.5)+.10*X*.15;Xj=X+2.0*(A2.fbm(X/5,T/5,3)-.5)
    f1,c1,q1=facets(Xj,Tj,23,4.4,1.10,1.0,301,.55,.10,.30);f2,c2,q2=facets(Xj,Tj,9.5,1.7,.30,1.0,311,.18,.05,.25);f3,c3,q3=facets(Xj,Tj,3.1,.55,.085,1.0,321,.05,.02,.2)
    b1,bh,bk,_=beds(Xj,Tj+.10*Xj,1.8,5.6,.42,331,.6);cr=ss(.86,.975,A3.ridge(X/26+.10*T,T/5.0,3,.45));tz=2.6*A1.fbm(X/19+3,T/9,3)+.07*X+.09*T;t1,te,ti_=terrace(tz,.95,.16);te=te*ss(.46,.60,A3.fbm(X/9+4,T/6,3))
    rock=f1+f2+f3+b1+1.0*(A1.fbm(X/9,T/6,4)-.5)*1.6+.16*(A3.fbm(X/.8,T/.5,4)-.5)+.8*t1-1.7*cr-2.4*dark;ck=np.clip(q1*.75+q2*.42+q3*.2+bk*.4+cr*.7+dark*.8+te*.30,0,1)
    tc,tb=turfcol(X,T,3);gr=.30+.42*tb+.7*(A1.fbm(X/5,T/5,3)-.5);d=mix(rock,gr+rock*.35,grass);sag=1.1*np.minimum(a,1.2)**5*np.where(w>14,1.8,1);d=d-sag*ss(1.5,.9,a);d=np.where(a>1,d*(1-ss(1,1.12,a)),d)
    # side walls: beds that run along the ridge
    w1,wh,wk,_=beds(X,Yd+X*.2,2,8,1.8,341);w2,wc,wq=facets(X,Yd,5,8,1.8,1.1,351,.5,.14);w3,wc3,wq3=facets(X,Yd,1.5,2.4,.6,1.1,361,.25,.07);wd=(w1+w2+w3+1.2*(A2.fbm(X/6,Yd/6,4)-.5))*wall_
    P=p[None]+sd[None]*(T+sg*wd)[...,None]+n[None]*(d-dn)[...,None]
    bv=(c1-.5)*.24+(c2-.5)*.14+(c3-.5)*.08+(bh-.5)*.14+(ti_-.5)*.20;fn=A2.fbm(X/.5,T/.5,4)-.5;st=A1.fbm(X/6,T/.6,4)-.5;q=np.clip(.55+bv+fn*.45+st*.65,0,1);warm=np.maximum(ss(.36,.60,A3.fbm(X/15+3,T/10,3)+.25*(up(M[...,1],0,si,ti)-.5)*kn),.8*ss(5,9,T)*ss(523,526,S2)*ss(543,538,S2)+.8*ss(9,13,T)*ss(546,550,S2)*ss(565,561,S2))
    grey=grade(q,[(0,(58,50,46)),(.25,(104,92,82)),(.5,(152,138,122)),(.75,(196,182,162)),(1,(230,220,202))]);tan=grade(q,[(0,(66,46,32)),(.25,(122,90,62)),(.5,(172,132,94)),(.75,(208,170,128)),(1,(234,206,168))]);c=mix(grey,tan,warm[...,None])
    c=c*(1-.50*ck[...,None]);lich=ss(.60,.72,A1.fbm(X/.9+9,T/.9,4))*.5;c=mix(c,c*np.array([.86,.90,.66]),lich[...,None]);sl=grade(np.clip(.45+(wc-.5)*.4+(wc3-.5)*.3+fn*.7,0,1),[(0,(26,26,30)),(.4,(70,66,66)),(.7,(118,106,94)),(1,(170,152,130))]);c=mix(c,sl*(1-.5*np.clip(wq+wk*.5,0,1))[...,None],ss(.05,.5,e)[...,None])
    c=mix(c,tc,grass[...,None]);np.savez(O+'spur.npz',P=P.astype('f4'),col=np.clip(c,0,1).astype('f4'),grass=grass.astype('f4'),st=np.stack([S2,T],-1).astype('f4'),mj=si.astype('f4'),mi=ti.astype('f4'),swap=np.array(True),pale=(1-grass).astype('f4'),kn=(kn*(1-wall_)).astype('f4'),flip=np.array(False));print('spur',P.shape,round(time.time()-t0,1),'relief',d[a[:,0]<1].min().round(2),d[a[:,0]<1].max().round(2),flush=True);cv2.imwrite(O+'spur_col.jpg',(np.clip(c,0,1)[:,:,::-1]*255).astype(np.uint8),[1,90])
def terrace(z,st,lip=.22):
    """worn layers: height field z cut into steps of st; returns relief, edge mask (dark line under the lip), layer id"""
    q=z/st;i=np.floor(q);f=q-i;rel=(i+ss(0,lip,f))*st;return rel-z,np.exp(-(f/(lip*.42))**2)*ss(.25,.6,h(i,3,77)),h(i,5,78)
def cap():
    t0=time.time();NX,NY=int(os.environ.get('NX',1024)),int(os.environ.get('NY',384));o=G.smooth(G.dense(np.array(G.SH['CAPO'],float),.25),5);d=np.r_[0,np.cumsum(np.hypot(*np.diff(o,axis=0).T))];L=d[-1];u=(np.arange(NX)+.5)/NX;al=u*L;ox,on=[np.interp(al,d,o[:,q]) for q in(0,1)]
    tx=np.gradient(ox,al);tn=np.gradient(on,al);l=np.hypot(tx,tn);nx,nn=-tn/l,tx/l  # outward: left of the walking direction (outline runs north, then back south)
    f=ss(0,1,u);sx=np.interp(u,[0,.45,.5,.55,1],[-22,-23,-22,-23,-22]);sn=np.interp(u,[0,.44,.5,.56,1],[-26,30,44,30,-26]);KW=.30;v=((np.arange(NY)+.5)/NY)[:,None];wl=np.maximum(0,1-v/KW);r=np.maximum(0,(v-KW)/(1-KW));r=r**1.0
    X0=mix(ox[None],sx[None],r);N0=mix(on[None],sn[None],r);dep=62*wl**1.4;D=np.hypot(X0-ox,N0-on);A=np.broadcast_to(al,D.shape);X=X0+nx*dep*.15;Nn=N0+nn*dep*.15
    M=cv2.imread(LM+'D_cap.png').astype(float)/255;ni=(Nn+30)/.15;xi=(X+62)/.15;g0,p0,kn=[up(M[...,q],0,ni,xi) for q in range(3)];kn=kn*ss(6,1,dep);sc=NX/1024.;g0=ss(.34,.66,gaussian_filter(g0*np.maximum(kn,.02),(9*sc,15*sc))/gaussian_filter(np.maximum(kn,.02),(9*sc,15*sc)))
    fr=A2.fbm(X/1.2,Nn/1.2+dep*.7,4)-.5;fr2=A3.fbm(X/4,Nn/4+dep*.3,4)-.5;g=mix(.62-.02*dep,g0,kn);grass=ss(.42,.58,g+fr*.55+fr2*.35)
    f1,c1,q1=facets(X+.5*Nn,Nn-.4*X+dep*.6,9.5,5.4,1.05,1.0,401,.4,.09,.2);f2,c2,q2=facets(X+.5*Nn,Nn-.4*X+dep,3.6,2.1,.26,1.0,411,.13,.05,.2);f3,c3,q3=facets(X,Nn+dep,1.1,.7,.07,1.0,421,.04,.03)
    tz=3.0*A1.fbm(X/15+3,Nn/11,3)+.10*X-.07*Nn;t1,te,ti_=terrace(tz,.85,.16);t2,te2,ti2=terrace(tz+.4*A3.fbm(X/3.2,Nn/3.2,3),.36,.3);te=te*ss(.40,.56,A2.fbm(X/8+4,Nn/8,3))
    top=135.2+2.6*ss(0,12,D)+4.6*(A1.fbm(X/14,Nn/14,3)-.5)*1.4;rock=f1+f2+f3+1.5*(A2.fbm(X/6,Nn/6,4)-.5)+1.0*t1+.55*t2+.10*(A3.fbm(X/.7,Nn/.7,4)-.5);tc,tb=turfcol(X,Nn+dep,5);tc=np.clip(tc*np.array([1.06,1.02,.9])+.035,0,1);gr=.60+.85*tb+1.3*(A1.fbm(X/3.4,Nn/3.4,3)-.5)+.9*(A2.ridge(X/2.6+.6*Nn/2.6,Nn/1.5,3)-.55);h_=mix(rock,gr+gaussian_filter(rock,(10*sc,16*sc))*.8,grass);wa=ss(0,.12,wl)
    w1,wh,wk,_=beds(A,dep+A*.05,1.6,5.5,1.5,431);w2,wc,wq=facets(A,dep,4,6,1.7,1.1,441,.5,.12);w3,wc3,wq3=facets(A,dep,1.2,1.8,.5,1.1,451,.2,.06);wd=(w1+w2+w3+1.4*(A1.fbm(A/6,dep/6,4)-.5))*ss(0,3,dep)+1.3*(A3.fbm(A/2.6,dep/9,4)-.5)
    Y=top+h_*(1-wa)-dep;P=np.stack([X+nx*wd,Y,-(Nn+nn*wd)],-1)
    bv=(c1-.5)*.20+(c2-.5)*.12+(c3-.5)*.07+(ti_-.5)*.26+(ti2-.5)*.14;fn=A2.fbm(X/.5,(Nn+dep)/.5,4)-.5;wv_=A1.fbm(tz*2.4,(X+Nn)/14,4)-.5;q=np.clip(.56+bv+fn*.42+wv_*.45,0,1);ck=np.clip(q1*.75+q2*.4+q3*.15+te*.42+te2*.12,0,1)
    grey=grade(q,[(0,(62,54,48)),(.25,(110,98,86)),(.5,(158,144,126)),(.75,(202,188,166)),(1,(234,224,204))]);tan=grade(q,[(0,(70,50,34)),(.25,(126,96,66)),(.5,(176,138,98)),(.75,(210,174,132)),(1,(236,210,172))]);c=mix(grey,tan,(.30+.50*ss(.40,.62,A3.fbm(X/9,Nn/9,3)))[...,None])*(1-.55*ck[...,None])
    sl=grade(np.clip(.45+(wc-.5)*.4+(wc3-.5)*.3+fn*.7,0,1),[(0,(26,26,30)),(.4,(74,68,64)),(.7,(124,108,92)),(1,(178,158,132))])*(1-.55*np.clip(wq+wk*.5,0,1))[...,None];c=mix(c,sl,ss(1.,7,dep)[...,None]);c=mix(c,tc,grass[...,None])
    np.savez(O+'cap.npz',P=P.astype('f4'),col=np.clip(c,0,1).astype('f4'),grass=grass.astype('f4'),kn=(kn*ss(3,0,dep)).astype('f4'),mj=ni.astype('f4'),mi=xi.astype('f4'),pale=(1-grass).astype('f4'),flip=np.array(False));print('cap',P.shape,'length',round(L,1),round(time.time()-t0,1),flush=True);cv2.imwrite(O+'cap_col.jpg',(np.clip(c,0,1)[::-1,:,::-1]*255).astype(np.uint8),[1,90])
# grassland features surveyed in the clip (x,n)
DITCH=[(-190,-130),(-205,-60),(-215,0),(-219,25),(-220,48),(-216,74),(-207,102),(-197,122),(-184,137)]
PATH1=[(-184,139),(-210,149),(-240,154),(-268,160),(-288,160),(-307,153),(-342,143),(-411,132),(-480,128)];PATH2=[(-184,139),(-187,152),(-186,168),(-189,178)]
LINE1=[(-190,179),(-187,210),(-180,237),(-166,276)];LINE2=[(-167,277),(-210,326),(-264,385),(-300,419)];HEDGE=[(-184,137),(-215,126),(-256,113),(-302,105),(-352,95),(-430,86),(-560,60)]
BUSH=[(-620,130),(-560,150),(-512,190),(-490,220),(-440,245),(-400,275),(-376,320),(-342,405),(-250,465),(-160,560)]
def seg(X,N,pl,wob=0):
    """distance to a polyline and position along it"""
    d=np.full(X.shape,1e9);pl=np.array(pl,float)
    for a,b in zip(pl[:-1],pl[1:]):
        e=b-a;t=np.clip(((X-a[0])*e[0]+(N-a[1])*e[1])/(e@e),0,1);d=np.minimum(d,np.hypot(X-a[0]-e[0]*t,N-a[1]-e[1]*t))
    return d
def gridx(u): u=np.asarray(u,float);return -np.where(u<.66,20+440*u/.66,460*np.exp(np.maximum(u-.66,0)/.34*np.log(3600/460.)))
def gridn(v): v=np.asarray(v,float);return np.where(v<.74,-130+890*v/.74,760*np.exp(np.maximum(v-.74,0)/.26*np.log(3400/760.)))
def plat():
    """grassland up to the horizon: fine near the bay; the part on the sea side is masked out"""
    t0=time.time();NX,NY=int(os.environ.get('NX',1024)),int(os.environ.get('NY',1024));x=gridx((np.arange(NX)+.5)/NX);n=gridn((np.arange(NY)+.5)/NY);X,Nn=np.meshgrid(x,n);r=np.hypot(X+60,Nn-60);far=ss(420,900,r)
    H=G.plateau(X,Nn);wx=X+3.5*(A1.fbm(X/17,Nn/17,4)-.5)*2;wn=Nn+3.5*(A2.fbm(X/17,Nn/17,4)-.5)*2
    dt,p1,p2,l1,l2,hg,bs=[seg(wx,wn,q) for q in(DITCH,PATH1,PATH2,LINE1,LINE2,HEDGE,BUSH)];f1=A1.fbm(X/46,Nn/46,5);f2=A2.fbm(X/11,Nn/11,4);f3=A3.fbm(X/3.1,Nn/3.1,4)
    # field patchwork further away
    a=.42;qx=(X*np.cos(a)+Nn*np.sin(a))/118+.35*(A3.fbm(X/150,Nn/150,3)-.5)*2;qn=(-X*np.sin(a)+Nn*np.cos(a))/82+.35*(A1.fbm(X/150+9,Nn/150,3)-.5)*2;ci,cj=np.floor(qx),np.floor(qn);fid=h(ci,cj,7);fx,fy=qx-ci,qn-cj;fe=np.minimum(np.minimum(fx,1-fx)*118,np.minimum(fy,1-fy)*82);out=np.maximum(ss(-270,-330,X+40*(f1-.5)),ss(290,350,Nn+40*(f1-.5)))*ss(20,60,bs)
    bush=ss(.54,.64,A2.fbm(X/7.5,Nn/7.5,4)+.30*np.exp(-(bs/11)**2)-.10*ss(8,40,bs)-.06)*ss(36,12,bs)*.85+ss(.70,.74,A2.fbm(X/8+7,Nn/8,4))*ss(160,320,r)*.6;bush=np.clip(bush,0,1);hed=np.maximum(ss(3.0,1.0,hg+2.5*(f3-.5))*.7,ss(2.8,.8,fe)*out*ss(.44,.52,A1.fbm(X/30,Nn/30,2))*.8)
    dit=np.maximum.reduce([ss(3.0,.8,dt),.8*ss(2.2,.6,l1),.7*ss(2.0,.6,l2)]);bank=ss(9,3.5,abs(dt-5));path=ss(2.4,1.3,np.minimum(p1,p2)+2.0*(f3-.5))
    tc,tb=turfcol(X,Nn,11);tus,ti=tussock(X,Nn,3.1,61);hum=A2.ridge(X/24+.3*f1,Nn/15,4)
    rel=2.6*(f1-.5)*2*ss(40,5,np.minimum(p1,p2)*3)*0+.55*(hum-.5)*2*(1-path)+.5*(f2-.5)*2+.28*tus+.18*(f3-.5)*2+1.2*bank*(A3.fbm(X/14,Nn/14,3)+.2)-2.0*dit+1.6*hed+bush*(1.0+2.6*f3)-.6*path;P=np.stack([X,H-.6+rel*(1-far),-Nn],-1)
    mow=A1.fbm((X*np.cos(.5)+Nn*np.sin(.5))/3.2,(-X*np.sin(.5)+Nn*np.cos(.5))/22,4)-.5;v=np.clip(.55+.85*(f1-.5)*1.5+.32*(f2-.5)+.26*(f3-.5)+.50*mow+.10*(tus-.5)+.06*(ti-.5),0,1);c=grade(v,[(0,(36,52,17)),(.3,(62,84,25)),(.5,(86,110,34)),(.72,(114,132,46)),(1,(150,156,76))])
    ye=np.exp(-(((X+225)/55)**2+((Nn-300)/75)**2))*.9+np.exp(-(((X+290)/60)**2+((Nn-150)/28)**2))*.5+np.exp(-(((X+300)/90)**2+((Nn-540)/45)**2))*.6;c=mix(c,c*np.array([1.22,1.08,.66]),np.clip(ye,0,1)[...,None]);br=np.exp(-(((X+335)/45)**2+((Nn-215)/50)**2))*.8+ss(26,8,bs)*.5;c=mix(c,grade(v,[(0,(58,50,24)),(.5,(120,108,52)),(1,(176,160,92))]),np.clip(br*(.4+1.2*f2),0,1)[...,None]*.7)
    dk=np.exp(-(((X+440)/48)**2+((Nn-285)/60)**2))+.8*np.exp(-(((X+385)/40)**2+((Nn-195)/40)**2));c=mix(c,c*np.array([.45,.66,.72]),np.clip(dk,0,1)[...,None]*.9);pf=out*.55+.5*far;c=mix(c,grade(fid,[(0,(54,84,34)),(.35,(92,112,46)),(.6,(134,140,66)),(.8,(84,118,48)),(1,(120,126,70))])*(.7+.6*v)[...,None],np.clip(pf,0,1)[...,None])
    c=mix(c,grade(f3,[(0,(18,32,14)),(.5,(40,62,24)),(1,(84,104,44))]),np.clip(np.maximum(bush,hed),0,1)[...,None]);c=c*(1-.55*dit)[...,None];c=mix(c,grade(np.clip(f3+.1,0,1),[(0,(120,92,58)),(.5,(172,138,96)),(1,(214,184,140))]),(path*.95)[...,None])
    # sea side
    w=np.load(O+'wall.npz')['P'];ny=w.shape[0];e=w[ny-ny//14];pl=np.stack([e[:,0],-e[:,2]],1);dd=G.dense(np.r_[[pl[0]-[60,60]],pl[::4]],1.);sm=slice(None,None,4);sd=np.asarray(G.sdfield(dd,X[sm,sm],Nn[sm,sm]));sd=cv2.resize(sd.astype('f4'),(NX,NY),interpolation=cv2.INTER_LINEAR);P[...,1]-=60*ss(-3.6,0,sd)
    np.savez(O+'plat.npz',P=P.astype('f4'),col=np.clip(c,0,1).astype('f4'),mask=(sd<-3.),grass=np.ones(X.shape,'f4'),pale=path.astype('f4'),kn=((1-far)*ss(-10,-30,sd)).astype('f4'),mj=((Nn+60)/2).astype('f4'),mi=((X+900)/2).astype('f4'),flip=np.array(False));print('plat',P.shape,round(time.time()-t0,1),flush=True);cv2.imwrite(O+'plat_col.jpg',(np.clip(c,0,1)[::-1,::-1,::-1]*255).astype(np.uint8),[1,90])
# free-standing rocks: foot outline (x,n), top outline (x,n,y) with the same number of points, crest line (x,n,y); size of the texture tile; relief; palette
ROCKS=dict(
 fin=dict(foot=[(-58,137),(-61,130),(-69,127.6),(-77.5,131),(-82.5,137.5),(-86.8,144.4),(-83.8,149.3),(-79,152),(-68,148),(-60,143)],top=[(-63.5,135,37),(-65,132,37),(-70,131.5,28),(-76,133.5,14),(-81,139,6.5),(-85,144.4,3.2),(-82,147.6,6.5),(-76,147,18),(-69,141.5,33),(-64.5,138,38)],crest=[(-65,136,38.5),(-66,134.5,38.5),(-70.5,136,30.5),(-75.5,138.5,20),(-80.5,142,10.5),(-83.5,144.4,5),(-80.5,143.6,10.5),(-75.5,140.5,20),(-69.5,138,32),(-65.5,136.8,38.8)],size=(512,320),k=1.,pal='weed2',seed=1,rough=.14),
 shelf=dict(foot=[(-90,92),(-104,98),(-104.5,107.6),(-97.4,109.6),(-93,109.3),(-88,107.4),(-85,108.4),(-83.7,112.2),(-82.7,116.6),(-79.8,120.8),(-76.4,123),(-72.6,123.2),(-68,122.4),(-62,120.6),(-55,117),(-50,109),(-54,98),(-70,92)],top=[(-90,95,13),(-100,99,10),(-101,104.5,7),(-97,106,6.6),(-93,105.8,7),(-88.4,104.2,7.4),(-86,104.6,7),(-85.4,109,5.6),(-84.4,114,4.8),(-81.2,118,4.2),(-77,120.2,3.8),(-73,120.4,3.8),(-68.6,119.4,4.6),(-63.4,117.4,5.6),(-58,113.5,6.5),(-55,108,8),(-58,100,11),(-70,95,14)],crest=[(-88,97,15),(-93,99.5,12.5),(-94,101.5,11),(-92.5,102.4,10.6),(-90.6,102.4,10.8),(-88.6,101.6,11),(-86.4,102,10.6),(-83.6,106,8.8),(-82,110.4,7.4),(-79.4,114,6.4),(-76.2,115.8,6),(-73.4,115.8,6.2),(-70.4,114.6,7.2),(-67,112.4,8.6),(-64,109.4,9.6),(-63,106,10.6),(-65,101.4,13),(-72,98,16)],size=(512,320),k=.8,pal='brown',seed=2,rough=.34),
 ledge=dict(foot=[(-107,150),(-103,146.4),(-99.6,145.6),(-97,146.2),(-95.2,147.8),(-94.2,150.2),(-94.4,152.8),(-95.8,154.7),(-97.6,155.4),(-99.4,156.6),(-101.6,159.4),(-104.4,163.4),(-108.6,164)],top=[(-106,150.4,5.2),(-102.4,147.6,3.4),(-99.8,147,2.3),(-97.8,147.4,1.7),(-96.3,148.7,1.3),(-95.5,150.4,1.2),(-95.7,152.3,1.3),(-96.8,153.7,1.5),(-98.4,154.3,1.8),(-100.4,155.4,2.1),(-102.6,158.2,2.4),(-105,161.8,2.8),(-107.6,162,5)],crest=[(-104.6,151.4,5.8),(-102,150,4.2),(-100.2,149.4,3.1),(-99,149.4,2.5),(-98.2,149.9,2.1),(-97.8,150.7,2.0),(-98,151.5,2.0),(-98.6,152.1,2.2),(-99.8,152.4,2.6),(-101.4,153.2,3.1),(-103,155,3.7),(-104.4,157.4,4.4),(-105.4,156.6,5.6)],size=(448,288),k=.42,pal='weed',seed=3,rough=.5),
 ledge2=dict(foot=[(-124,212),(-117,198),(-110,189.6),(-106,188.4),(-103.6,192.6),(-101.4,198),(-99.8,204),(-101.4,209.6),(-106,212),(-111,217),(-119,223)],top=[(-121,212,9),(-115,200,6.4),(-109.4,192.6,3.6),(-106.6,191.4,2.2),(-105,194.4,2.0),(-103.2,199,2.2),(-101.8,203.8,2.2),(-103.2,208,2.4),(-107,209.8,3.2),(-111.6,213.8,4.8),(-117.4,218.6,7.4)],crest=[(-118,211.6,10),(-113.6,203.6,7.6),(-109.4,198,5),(-107.6,197,3.9),(-106.8,198,3.6),(-105.6,200.4,3.6),(-105,203.2,3.6),(-105.8,205.4,3.8),(-108.4,206.8,4.6),(-112,209.6,6.4),(-115.6,212.4,8.6)],size=(288,176),k=.6,pal='brown',seed=4),
 block=dict(foot=[(-14,470),(4,455),(36,440),(70,434),(98,440),(104,456),(88,472),(52,484),(18,492),(-6,488)],top=[(-7,473,9),(8,461,13),(37,447,20),(69,441,26),(92,445,29),(97,456,28),(84,467,24),(51,478,16),(19,486,9),(-1,483,7)],crest=[(4,474,14),(14,467,17),(40,457,24),(68,450,29),(86,449,31),(88,456,30),(78,461,28),(50,469,21),(22,478,14),(8,479,11)],size=(384,160),k=2.6,pal='tan',seed=6),
 stack=dict(foot=[(222,606),(204,594),(170,588),(136,594),(118,606),(124,620),(150,630),(184,632),(212,624),(222,614)],top=[(196,608,64),(192,603,70),(176,599,52),(152,600,24),(134,607,11),(136,614,11),(154,620,24),(178,620,54),(194,614,68),(198,611,62)],crest=[(190,608.5,86),(189,607.5,88),(177,607,60),(156,607.5,32),(142,609.5,17),(143,612,17),(157,613,32),(178,612,60),(189.4,610.5,88),(190.4,609.5,86)],size=(256,192),k=2.8,pal='slate',seed=7),
 sk1=dict(foot=[(24,338),(38,328),(52,326),(60,334),(54,346),(40,354),(28,350)],top=[(28,339,3),(39,332,4.5),(50,331,5.6),(55,335,5),(51,342,4.6),(40,349,4),(31,347,3)],crest=[(33,341,4.6),(40,338,6.2),(48,336,7),(50,337,6.8),(47,339,6.4),(41,343,5.8),(35,344,5)],size=(192,96),k=.9,pal='tan',seed=8),
 sk2=dict(foot=[(26,322),(46,306),(74,292),(98,286),(104,294),(88,306),(62,318),(38,328)],top=[(31,322,3.4),(48,310,5.6),(75,297,7.4),(95,291,6.6),(98,294,5.6),(85,302,5.4),(61,313,4.8),(39,323,3.6)],crest=[(38,319,5),(51,312,7.4),(76,300,9),(90,294,8),(91,295,7.6),(82,300,7.4),(60,310,6.8),(44,318,5.4)],size=(256,96),k=1.1,pal='tan',seed=9),
 sk3=dict(foot=[(54,236),(62,228),(72,228),(77,236),(72,245),(61,246)],top=[(57,236,3.4),(63,231,5),(70,231,5.6),(73,236,4.8),(70,241,4),(62,242,3.6)],crest=[(61,236,5.4),(64,234,6.6),(68,234,7),(69.5,236,6.6),(68,238,6),(64,239,5.4)],size=(160,96),k=.8,pal='tan',seed=10),
 sk4=dict(foot=[(14,107),(18,101),(26,100),(32,105),(31,111),(24,114),(16,113)],top=[(16.4,107,2.2),(19.4,103,3.4),(25.4,102.4,4),(29.4,105.6,3.4),(28.4,109.4,2.6),(23.4,111.4,2.4),(17.6,110.8,2)],crest=[(19.4,107,3.6),(21,105.4,4.6),(24.4,105,5),(26.6,106.4,4.6),(26,108.2,4),(23,109,3.6),(20.4,108.8,3.4)],size=(160,96),k=.55,pal='tan',seed=11),
 sk5=dict(foot=[(30,72),(38,62),(52,60),(62,68),(63,80),(50,87),(36,84)],top=[(33.6,72.6,3),(40,65.6,5),(51,64,6),(58,69.6,5.4),(58,77.6,4),(49,82.4,3.4),(38,80,3)],crest=[(38.4,72.8,5),(42.4,69.6,6.8),(49.6,68.6,7.8),(53.4,71.4,7),(53,75,6),(48.4,77,5.4),(41.6,76,4.8)],size=(192,96),k=.8,pal='tan',seed=12))
def ring(pts,u,D=None):
    """closed spline through control points, u 0..1 by arc length of the foot outline"""
    from scipy.interpolate import CubicSpline
    p=np.array(pts,float);q=np.r_[p,p[:1]]
    if D is None: D=np.r_[0,np.cumsum(np.hypot(*np.diff(q[:,:2],axis=0).T))];D/=D[-1]
    return CubicSpline(D,q,bc_type='periodic')(u),D
PALS=dict(weed2=([(0,(38,28,20)),(.25,(84,64,44)),(.5,(132,104,74)),(.75,(172,142,106)),(1,(208,182,146))],(112,92,48),.8),tan=([(0,(40,30,22)),(.25,(92,70,48)),(.5,(142,112,78)),(.75,(182,150,110)),(1,(214,188,150))],(120,106,36),.55),brown=([(0,(44,34,28)),(.25,(96,76,60)),(.5,(142,118,96)),(.75,(182,158,132)),(1,(212,192,166))],(120,112,40),.35),
 weed=([(0,(58,40,20)),(.25,(104,72,34)),(.5,(142,100,48)),(.75,(172,130,74)),(1,(200,168,116))],(132,96,38),.6),kelp=([(0,(34,22,18)),(.25,(78,54,44)),(.5,(118,86,68)),(.75,(154,120,98)),(1,(190,160,136))],(96,80,36),.35),slate=([(0,(24,24,26)),(.25,(58,56,56)),(.5,(94,90,86)),(.75,(132,124,114)),(1,(168,158,144))],(96,104,36),.5))
def rock(name,sc=1.):
    r=ROCKS[name];NX,NY=[int(q*sc) for q in r['size']];u=np.linspace(0,1,NX);v=np.linspace(0,1,NY)[:,None];F,Du=ring(r['foot'],u);T,_=ring(r['top'],u,Du);C,_=ring(r['crest'],u,Du);k=r['k'];sd=r['seed']*13
    c0=F.mean(0);F0=np.stack([c0[0]+(F[:,0]-c0[0])*1.03,c0[1]+(F[:,1]-c0[1])*1.03,np.full(NX,-3*max(.5,k))],1);F1=np.stack([F[:,0],F[:,1],np.zeros(NX)],1);K=np.stack([F0,F1,T,C,C*.35+C.mean(0)*.65])[...,[0,2,1]];vk=np.array([0,.10,.52,.90,1.]);j=np.clip(np.searchsorted(vk,v[:,0],side='right')-1,0,3);w=((v[:,0]-vk[j])/(vk[j+1]-vk[j]))[:,None,None]
    B=K[j]*(1-w)+K[j+1]*w;B=gaussian_filter(B,(NY*.022,NX*.004,0),mode=('nearest','wrap','nearest'));N=np.cross(np.gradient(B,axis=1)*[1,1,-1],np.gradient(B,axis=0)*[1,1,-1]);N/=np.linalg.norm(N,axis=-1,keepdims=True)+1e-9
    cen=B.mean((0,1))*[1,1,-1];sgn=np.sign(((B*[1,1,-1]-cen)*N).sum(-1).mean());N*=sgn;S=np.r_[0,np.cumsum(np.hypot(*np.diff(F[:,:2],axis=0).T))][None]*np.ones((NY,1));dv=np.linalg.norm(np.diff(B,axis=0,prepend=B[:1]),axis=-1).mean(1);Y=np.cumsum(dv)[:,None]*np.ones((1,NX));y=B[...,1]
    rg=r.get('rough',1.);q=k**.8;St=S/q+3*(A1.fbm(S/9/q,Y/9/q+sd,3)-.5);Yt=Y/q+.12*St;f1,c1,q1=facets(St,Yt,6.5,3.6,1.5,1.25,600+sd,.45,.12,.25);f2,c2,q2=facets(St,Yt,2.2,1.25,.62,1.25,610+sd,.26,.07,.25);f3,c3,q3=facets(St,Yt,.75,.45,.21,1.25,620+sd,.08,.035,.2);b,bh,bk,_=beds(St,Yt,1.1,3.8,.8,630+sd,.6)
    ed=ss(0,.06,1-v[:,0])[:,None];d=k*(f1*(.4+.6*rg)+(f2+f3+b)*rg+1.3*(A2.fbm(S/q/6,Y/q/5+sd,5)-.5)*1.5+.35*rg*(A3.fbm(S/q/.7,Y/q/.7+sd,4)-.5))*ed;P=B*[1,1,-1]+N*d[...,None]
    st,mossc,mk=PALS[r['pal']];fn=A2.fbm(S/q/.45,Y/q/.45+sd,4)-.5;fib=A3.fbm(S/q/.35,Y/q/2.4+sd,4)-.5;t=np.clip(.52+rg*((c1-.5)*.30+(c2-.5)*.26+(c3-.5)*.2+(bh-.5)*.24)+fn*.7+fib*.7*(1.2-rg),0,1);c=grade(t,st);ck=np.clip(q1*.8+q2*.65+q3*.45+bk*.5,0,1);c=c*(1-.6*rg*ck[...,None])
    if r['pal']=='weed': cl=A3.fbm(S/q/.5+5,Y/q/.5,5);c=mix(c,grade(cl,[(0,(56,38,20)),(.45,(122,82,40)),(.6,(158,110,58)),(1,(208,166,108))]),.55)
    mo=ss(.50,.66,A1.fbm(S/q/4+sd,Y/q/3,5)+.12*(N[...,1]-.5))*ss(2.5*k**.5,8*k**.7,y)*ss(.1,.6,N[...,1])*mk;c=mix(c,np.array(mossc)/255.*(.55+1.0*(fn+.5))[...,None],mo[...,None]);wl=3.0*min(1,k**.5)*(.42 if r['pal']=='weed' else 1.);wet=ss(wl*1.5,wl*.5,P[...,1]+wl*(A1.fbm(S/q/3,sd,4)-.5)*1.2);kelp=grade(np.clip(.5+fn+.3*(c2-.5),0,1),[(0,(40,20,20)),(.5,(104,66,60)),(1,(160,118,106))]);c=mix(c,kelp,(wet*.85)[...,None]);c=c*(1-.55*ss(.5,-.8,P[...,1]))[...,None]
    if name=='ledge': dk=ss(-98.3,-99.8,P[...,0]+1.6*(A1.fbm(P[...,2]/1.6,P[...,1]/1.6,3)-.5))*ss(154.,151.8,-P[...,2]+.5*P[...,0]*0);c=mix(c,(c.mean(-1,keepdims=True)*np.array([.30,.33,.38])),dk[...,None])  # the foot of the wall beside it is dark slate
    np.savez(O+'r_%s.npz'%name,P=P.astype('f4'),col=np.clip(c,0,1).astype('f4'),flip=np.array(sgn<0),foot=np.stack([F[:,0],F[:,1]],1).astype('f4'));return P
def far():
    """headlands on the horizon: one long wall with its grassland, land to the left"""
    L=np.array([(-200,930,165),(80,1330,166),(330,1770,163),(490,1965,161),(556,2005,160),(574,2070,158),(545,2170,156),(650,2385,153),(806,2482,150),(856,2510,148),(880,2570,146),(870,2710,140),(1210,3310,126),(1810,3910,106),(2410,4360,90),(2700,4510,78),(2764,4590,70),(2600,4950,76)],float);d=np.r_[0,np.cumsum(np.hypot(*np.diff(L[:,:2],axis=0).T)/np.array([1800+0*k for k in L[1:,1]])*1.)];NX,NY=640,112;dw=np.r_[0,np.cumsum(np.hypot(*np.diff(L[:,:2],axis=0).T)**.62)];u=np.linspace(0,dw[-1],NX);Q=np.stack([np.interp(u,dw,L[:,k]) for k in range(3)],1);Q[:,:2]=gaussian_filter(Q[:,:2],(3,0),mode='nearest');S=np.r_[0,np.cumsum(np.hypot(*np.diff(Q[:,:2],axis=0).T))]
    tx,tn=np.gradient(Q[:,0]),np.gradient(Q[:,1]);l=np.hypot(tx,tn);ox,on=tn/l,-tx/l;v=np.linspace(0,1,NY)[:,None];w=np.clip(v/.62,0,1);t=np.clip((v-.62)/.38,0,1)**1.7;Sx=np.broadcast_to(S,(NY,NX));H=(Q[:,2]+9*(A1.fbm(S/160,0*S,4)-.5)*2)[None];Y=-6+(H+6)*w+26*t*0+10*t
    rel=(26*(A2.ridge(Sx/150,Y/260,4)-.6)+11*(A3.ridge(Sx/48,Y/90,4)-.6)+5*(A1.fbm(Sx/16,Y/12,4)-.5)*2)*ss(1.0,.9,w)+16*(1-w)**2+0;X=Q[:,0]+ox*(rel-22*w)-ox*t*620;N=Q[:,1]+on*(rel-22*w)-on*t*620
    st=A2.fbm(Sx/60,(Y+Sx*.02)/5,4);c=grade(np.clip(.36+.9*(st-.5)+.5*(A3.fbm(Sx/20,Y/20,4)-.5),0,1),[(0,(26,30,34)),(.4,(56,62,68)),(.75,(100,104,104)),(1,(150,146,136))]);g=np.maximum(ss(.93,1.,w),ss(.56,.68,A1.fbm(Sx/70,Y/50,4)+.22*w));c=mix(c,grade(A2.fbm(Sx/40,t*9+Y/20,4),[(0,(40,62,24)),(.5,(80,106,40)),(1,(130,144,70))]),g[...,None])
    np.savez(O+'r_far.npz',P=np.stack([X,Y*np.ones_like(X),-N],-1).astype('f4'),col=np.clip(c,0,1).astype('f4'),flip=np.array(False),foot=np.zeros((0,2),'f4'));print('far',X.shape,Y.max().round(1))
def rocks():
    t0=time.time();far()
    for n in ROCKS: P=rock(n,float(os.environ.get('SC',1)));print(n,P.shape,'y',P[...,1].min().round(1),P[...,1].max().round(1),round(time.time()-t0,1),flush=True)
if __name__=='__main__':
    G.load();globals()[sys.argv[1]]()
