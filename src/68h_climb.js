// ---------- the climb: out of the storm, through every layer of the cloud, up to the clear sky ----------
// Pictures A..B of the flight are drawn here and nowhere else: one eye on one curve, she before it, one light that grows with her height. Below: the storm sea (68g). Then two bodies of cloud of our own with a gap
// between them (marched, looked up by place, so they are passed and not faded), and out of the second one the sea of clouds of scene S with its towers and its sun (38_above_*.js), into whose flight she glides.
// Axes and units are those of S: 1 unit = 2 m, y = 0 the top of its deck, the sun ahead (-z).
const G_ASCENT=G_CAM+`uniform sampler3D uBil;uniform vec4 uLv;uniform vec4 uLit[7];uniform vec3 uSunD;uniform float uSunK,uDr;uniform vec4 uFl[3];uniform vec3 uFlC;uniform vec4 uEd;uniform float uEdK;uniform vec2 uWp[16];uniform vec2 uWy;
const mat3 ARM=mat3(.80,.36,-.48,-.48,.877,.0,.421,.19,.877);
vec4 ab(vec3 p,float s){return textureLod(uBil,p/s,0.)-vec4(.62,.62,.62,.5);}
// the light of the air by height
vec3 airL(float y){vec3 c=uLit[0].rgb;for(int i=1;i<7;i++)c=mix(c,uLit[i].rgb,smoothstep(uLit[i-1].w,uLit[i].w,y));return c;}
float afo=0.;
// her way through the cloud, by height: round it the cloud is torn and thin, the great masses stand beside it
float adist(vec3 p){float u=clamp((p.y-uWy.x)/uWy.y,0.,14.999);int i=int(u);vec2 w=mix(uWp[i],uWp[i+1],fract(u))-p.xz;return dot(w,w);}
// how deep a place lies in the cloud: below 0 outside, 1 thick. uLv: underside and top of the storm cloud, underside and top of the second layer. w: width of the step there
float adeep(vec3 p,float w,bool fine){vec3 q=ARM*(p+vec3(uDr,0.,uDr*.4));vec4 a=ab(q+vec3(37.,0.,91.),760.),b=ab(q.yzx+13.,230.);float y=p.y;
 float in1=-.22+a.a*3.8+a.g*1.0+b.r*2.3+b.a*3.2;
 // the storm cloud: heads on top, a flat dark underside with slow bulges, rags hanging under it
 float t1=uLv.y+a.r*120.+a.a*90.+b.r*85.+b.g*22.-y,u1=y-uLv.x-a.a*34.-b.a*22.;
 float d=min(min(t1*.05,u1*.055),max(in1,1.-min(t1,u1)*.045));
 // (looked up long along the wind and flat: as round lumps they hung like balls before the pale horizon)
 float g=1.-smoothstep(0.,38.,abs(y-uLv.x+24.));if(g>0.){vec4 r=ab((p+vec3(uDr*2.,0.,uDr)).zyx*vec3(.62,1.5,.26)+13.,230.);d=max(d,-1.35+g*1.25+r.a*3.4+r.g*1.5+a.a*1.3);}
 // the second layer: smoother, thinner towards its top
 float t2=uLv.w+a.r*34.+b.r*34.+b.g*14.-y,u2=y-uLv.z-a.a*26.-b.a*20.-b.g*8.;
 d=max(d,min(min(t2*.05,u2*.05),max(.26+.34*smoothstep(uLv.z+60.,uLv.w-110.,y)*smoothstep(uLv.w-8.,uLv.w-70.,y)-.42+a.a*4.4+b.r*2.4+b.a*3.6,1.-min(t2,u2)*.035)));
 if(y>uLv.z-60.){float s=dot(p.xz-uEd.xy,uEd.zw)+a.a*420.+b.a*170.;d-=(1.7*smoothstep(110.,250.,s)+2.6*smoothstep(200.,420.,s))*max(uEdK,smoothstep(uLv.z-40.,uLv.z+90.,y));}
 {float r2=adist(p)*(1.+(2.2*b.g+1.6*a.b)*(1.-.85*smoothstep(9.,24.,w)));float up2=step(uLv.z-40.,y);d-=mix(.62,.95,max(up2*.7,smoothstep(uLv.y-170.,uLv.y-60.,y)*(1.-up2)))*exp(-max(r2,0.)/mix(mix(3000.,6500.,smoothstep(uLv.y-170.,uLv.y-60.,y)),5200.,up2));}
 afo=b.r*1.0+a.r*.5+b.a*.5;if(!fine||d<-.9||d>1.8)return d;
 vec4 c=ab(q.zxy,84.),e=ab(q+c.a*6.,27.);float k1=smoothstep(60.,22.,w),k2=smoothstep(28.,8.,w),k3=smoothstep(9.,2.5,w);afo+=c.r*k1+c.g*.7*k2;
 d+=(c.r*1.0+c.a*1.3)*k1+(c.g*.5+c.b*.25)*k2+(e.r*.22+e.a*.42)*k3;return d;}
// crowns and folds of the second layer: the relief at a place against the relief a little towards the light. -1 a fold, 1 a crown in the light
float arel(vec3 q){vec4 a=ab(q.zxy,84.),e=ab(q+a.a*6.,27.);return a.r+.45*a.g+.34*e.r;}
float afold(vec3 p,vec3 s){vec3 q=ARM*(p+vec3(uDr,0.,uDr*.4));vec3 l=ARM*(s*11.);vec3 g=ARM*(s*30.);float b=ab(q.yzx+13.,230.).r*1.5+ab(q.zxy,84.).r,B=ab((q+g).yzx+13.,230.).r*1.5+ab((q+g).zxy,84.).r;return clamp((arel(q)-arel(q+l))*3.4+(b-B)*2.6,-1.,1.);}
float adens(float d){return .052*smoothstep(0.,.55,d)+.0011*smoothstep(-.6,.1,d);}`;
const FS_ASCENT=G_ASCENT+`in vec2 uv;uniform vec3 uHaz;uniform float uSea,uFar,uK;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 d=camRay(uv);ivec2 g=ivec2(gl_FragCoord.xy)&3;int bi=((g.x^g.y)&1)*8+(g.y&1)*4+(((g.x^g.y)>>1)&1)*2+((g.y>>1)&1);float j=(float(bi)+.5)/16.;
 float t1=uFar;if(d.y<-.001)t1=min(t1,(uEye.y-uSea)/-d.y);
 if(uTopL>=0.&&d.y<-.001)t1=min(t1,(uEye.y-uLv.z+45.)/-d.y);   // from the second layer on: below it lies the world above, not the storm any more
 float t=1.5,T=1.,Dn=0.,Dw=0.,li=-1.,mu=max(dot(d,uSunD),0.);vec3 C=vec3(0.),L=vec3(0.);float w=t*.085+1.4;t+=w*j;
 for(int i=0;i<84;i++){if(t>t1||T<.012)break;vec3 p=uEye+d*t;w=t*.085+1.4;
  // through clear air to the next layer
  float lo=uLv.y+85.,hi=uLv.z-45.,s=0.;if(p.y>lo&&p.y<hi)s=d.y>0.?(hi-p.y)/d.y:(p.y-lo)/max(-d.y,1e-4);else if(p.y<uLv.x-75.)s=d.y>0.?(uLv.x-75.-p.y)/d.y:1e6;else if(p.y>uLv.w+50.)s=d.y>0.?1e6:(p.y-uLv.w-50.)/max(-d.y,1e-4);
  if(s>w){t+=max(w,s*.96);continue;}
  // seen from far below, and the floor of the gap from above: soft, without grain
  float so=smoothstep(50.,190.,t)*(1.-smoothstep(uLv.y,uLv.y+110.,uEye.y)),sf=smoothstep(uLv.y-20.,uLv.y+40.,uEye.y)*step(p.y,uLv.y+90.);float q=adeep(p,w*(1.+1.7*so+.15*sf),true);float wz=0.;if(uWi>0.&&t<150.){vec3 k=ARM*p;vec4 za=ab(k*vec3(1.,.55,1.)+61.,96.),zb=ab(k.zxy+za.a*22.,31.);/* torn wisps close by: they stand still, she climbs past them */wz=uWi*smoothstep(.08,.30,za.a*.9+za.r*.5+zb.a*.75+zb.r*.45)*smoothstep(9.,26.,t)*smoothstep(150.,80.,t)*smoothstep(60.,420.,adist(p));}
  if(q<-.7&&wz<.02){t+=w*1.4;continue;}
  float n=adens(q)*uK*(p.y<uLv.z-45.?1.-max(uEdK,uDown):1.)*mix(.22,1.,smoothstep(4.,55.,t));/* round the eye it is thinner, else a thick place would strike the lens within one picture */n+=wz*.075;if(n>.0004){if(li<0.||t-li>w*1.5){li=t;float fo=smoothstep(-.34,.32,afo);
    float a1=adens(adeep(p+vec3(0.,13.,0.),13.,true)),a2=adens(adeep(p+vec3(0.,48.,0.)-uSunD*8.*vec3(1.,0.,1.),44.,false)),b1=adens(adeep(p-vec3(0.,16.,0.),16.,true));
    float nw=smoothstep(190.,80.,sqrt(adist(p)))*smoothstep(uLv.z-90.,uLv.z-20.,p.y)*smoothstep(uLv.z+85.,uLv.z+40.,p.y),ou=a1*18.+a2*40.;/* close to her way through the second layer no single dark lump: it slid down along her like a blot */ou=mix(ou,1.1,.72*so);ou=max(ou,.45*sf*smoothstep(uLv.y-30.,uLv.y-110.,p.y));float gp=max(smoothstep(uLv.y-220.,uLv.y-60.,p.y),sf);L=airL(p.y)*(mix(.50,.24,gp)+mix(.75,1.20,gp)*exp(-ou*.55)+.12*exp(-b1*30.)*(1.-.8*max(so,sf)))*mix(mix(.46,1.46,fo),.98,max(.45*so,.9*nw))*mix(1.,.60,gp*step(p.y,uLv.y+80.));float si=smoothstep(uLv.z-30.,uLv.z+40.,p.y)*(1.-max(uTopL,0.))*(1.-.9*nw);L*=mix(vec3(1.),mix(vec3(.40,.44,.54),vec3(1.22),smoothstep(-.30,.42,afo)*(.35+.65*exp(-ou*.9))),si);
    // the sun through the second layer: bright towards it, the more the nearer the top
    float s2=smoothstep(uLv.z-20.,uLv.w,p.y);L+=uSunC_*uSunK*s2*(.10+.9*pow(mu,5.))*exp(-ou*.30);
    if(uTopL>0.&&s2>.3){float c1=adens(adeep(p+uSunD*15.,15.,true)),c2=adens(adeep(p+uSunD*52.,46.,false)),l=exp(-(c1*22.+c2*46.)*.75);L=mix(L,mix(vec3(.105,.115,.30),vec3(.80,.60,.58),l*mix(.45,1.,fo))*mix(.72,1.12,fo),uTopL*s2);}
    // form in the pale cloud: without it the way through it and the top she breaks out of were one white blot
    {float fk=smoothstep(uLv.z-10.,uLv.z+70.,p.y)*smoothstep(14.,46.,t)*smoothstep(520.,240.,t);if(fk>.01){float r=afold(p,normalize(uSunD+vec3(0.,.9,0.)));L*=mix(vec3(1.),r<0.?mix(vec3(.62,.65,.74),mix(vec3(.27,.30,.37),vec3(.22,.27,.47),max(uTopL,0.)),-r):mix(vec3(.62,.65,.74),vec3(1.02,1.,.95),r),fk);}}
    for(int k=0;k<3;k++)if(uFl[k].w>.002){vec3 r=(p-uFl[k].xyz)*vec3(1.,1.25,1.);float f=length(r);L+=uFlC*uFl[k].w*(exp(-f/38.)+.10*exp(-f/130.))*mix(.25,1.6,fo)*(.35+.65*exp(-ou*.8))*(1.-.72*wz);}}
   float al=1.-exp(-n*w),hz=1.-exp(-t/uHzL);C+=T*al*mix(L*(1.+.95*wz)*(1.+.55*uWi*so*exp(-adist(p)/14000.))/* at the end of her free way the cloud is lit: it stood there as a dark star */,uHaz,hz*uHzK);Dn+=T*al*t;Dw+=T*al;T*=1.-al;}
  t+=w;}
 // what is left of a ray while she is within the second layer: upwards the light over it, downwards the dim air of the gap. The world above is seen only from just under its top on
 vec3 c=airL(uLv.w)*1.15+uSunC_*uSunK*(.08+.5*pow(mu,5.));c=mix(c,uHaz,uIn*smoothstep(.16,-.42,d.y))*mix(1.,.80,uIn);
 if(d.y>=0.){float nz=0.;if(uUp<1.&&uUp>0.){vec2 h=(uEye.xz+d.xz/max(d.y,.10)*70.)*vec2(1.,.6);nz=clamp(.5+1.5*ab(vec3(h,31.),300.).a+.9*ab(vec3(h.y,h.x,7.),90.).a,0.,1.);}/* the veil over her tears open in patches */
  float an=smoothstep(.03,.34,d.y);nz*=mix(.25,1.,an);float k=smoothstep(nz*.66,nz*.66+.34,uUp)*max(an,uIn)*smoothstep(.08,.66,uUp);/* its last rest goes as a whole, not as one round puff */C+=T*k*c;Dn+=T*k*300.;Dw+=T*k;T*=1.-k;}
 else{float k=uDown,z=min((uEye.y-uLv.z)/-d.y,400.);C+=T*k*mix(uHaz,c,uIn);Dn+=T*k*max(z,1.);Dw+=T*k;T*=1.-k;}
 float A=1.-smoothstep(.012,1.,T);oC=vec4(C*(A/max(1.-T,1e-4)),A);float D=Dw>1e-4?Dn/Dw:600.;oV=vec4(velOf(uEye+d*D,vec3(0.))*A,D*A,A);}`.replace('uniform vec3 uHaz;','uniform vec3 uHaz,uSunC_;uniform float uWi,uIn,uHzL,uHzK,uDown,uUp,uTopL;');
// cloud over what stands behind it: before the second layer is passed the sea and the dim air, afterwards the picture of S
const FS_ASCLAY=G_ASCENT+`in vec2 uv;uniform sampler2D uQ,uQv,uS,uInv;uniform vec3 uHaz,uDisc;uniform float uSea,uOver,uHasS,uGp;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
vec3 iv(vec3 c){c=c*(255./256.)+.5/256.;return vec3(texture(uInv,vec2(c.r,.5)).r,texture(uInv,vec2(c.g,.5)).g,texture(uInv,vec2(c.b,.5)).b);}
void main(){vec2 px=1./vec2(textureSize(uQ,0));vec4 q=vec4(0.),v=vec4(0.);
 vec2 e0=uv/px-.5,b0=floor(e0),f0=e0-b0;for(int j=0;j<3;j++)for(int i=0;i<3;i++){vec2 k=vec2(i,j),w2=mix(mix(2.-f0,vec2(2.),step(.5,k)),f0,step(1.5,k)),o2=mix(mix(-1.+1./(2.-f0),vec2(1.5),step(.5,k)),vec2(3.),step(1.5,k));vec2 u=(b0+o2-.5)*px;float w_=w2.x*w2.y/16.;q+=texture(uQ,u)*w_;v+=texture(uQv,u)*w_;}
 vec3 d=camRay(uv);float mu=max(dot(d,uSunD),0.);
 // the pale disc of the sun behind the cloud; cloud before it makes it wander in brightness
 vec3 ds=uDisc*(.62*pow(mu,2600.)+.42*pow(mu,420.)+.18*pow(mu,36.))*(.75+.9*ab(d*400.+uEye*.6,300.).a);
 if(uOver>0.){oC=vec4(q.rgb+ds*q.a,q.a);oV=v;return;}
 vec3 bg=uHaz;/* the first gap between the two layers: cloud far away stands behind it, not a bright level strip */bg*=1.-.34*uGp*smoothstep(.34,.10,abs(d.y));vec4 bv=vec4(velDir(d),3e4,1.);if(uHasS>0.&&d.y<-.0005){float ts=(uEye.y-uSea)/-d.y;vec4 s=texture(uS,uv);if(s.a>.003){bg=mix(bg,iv(clamp(s.rgb/s.a,0.,.965)),s.a);bv=mix(bv,vec4(0.,0.,ts,1.),s.a);/* the storm sea brings its own blur along */}}
 float T=1.-q.a;oC=vec4(q.rgb+bg*T+ds,1.);oV=vec4(v.xyz+bv.xyz*T,1.);
 // crests and sails that stand above the height of the eye: nearer than any cloud
 if(uHasS>0.&&d.y>=-.0005){vec4 s=texture(uS,uv);if(s.a>.003){oC.rgb=mix(oC.rgb,iv(clamp(s.rgb/s.a,0.,.965)),s.a);oV=mix(oV,vec4(0.,0.,90.,1.),s.a);}}}`;
// the thin veil of ice high up: a sheet of long fibres that lies in the sky, is reached and pierced
const FS_ASCICE=G_ASCENT+`in vec2 uv;uniform float uYi,uIceK;uniform vec3 uIce,uIceS;layout(location=0)out vec4 oC;
void main(){vec3 d=camRay(uv);float h=uYi-uEye.y,t=h/(abs(d.y)<1e-4?1e-4:d.y);if(h<0.||t<0.)discard;/* once pierced it is no more seen: from above it would sink through the picture like a pane of glass */vec3 p=uEye+d*t;float mu=max(dot(d,uSunD),0.),fw=t*.004;
 vec2 q=mat2(.80,.60,-.60,.80)*p.xz;q.x+=60.*ab(vec3(q*.35,3.),420.).a;vec4 a=ab(vec3(q.x*.55,q.y,11.+uYi),640.),b=ab(vec3(q.x*.42,q.y,47.),210.),c=ab(vec3(q.x*.30,q.y,7.),64.);
 float n=.34+a.a*2.6+b.a*1.7*smoothstep(110.,25.,fw)+c.a*.9*smoothstep(34.,6.,fw);n=smoothstep(.30,.85,n);
 float A=n*min(.80,.17/max(abs(d.y),.02))*exp(-t/1500.)*smoothstep(2.,40.,t)*smoothstep(.13,.36,d.y)/* lower down it lay edge-on over the far towers: their bodies faded, only the bright rims stood there like cords */*smoothstep(3.,30.,h)/* close under it it is one pale pane */*uIceK;
 oC=vec4(mix(uIceS,uIce,.35+.65*pow(mu,3.))*(1.+1.2*pow(mu,24.))*A,A);}`;
const ASCENT=(()=>{const D=180/PI,A=2857,A1=2872,E1=3355,B=3365,N0=2866,N1=2940,N2=3320,SW=3158,OUT=3262,on=()=>JOURNEY_HAS();
 const JOURNEY_HAS=()=>['J','M','A','N','H'].every((d,i,a)=>{const k=LEGS.findIndex(l=>l.id===d);return k>=0&&(!i||LEGS[k-1].id===a[i-1]);})&&!!STRETCH.S;
 const o={now:null,off:0,A,B};
 // ---- the two halves ---- Up to 2940 and from 3215 on she flies as laid down first (P1). Between them the cloud is ONE body and the way through it is shorter (P2): the pictures SA..SB-1 are left out of the film (FILMSKIP).
 // Everything there runs by the picture as it is shown: e(n) stands still over the gap, so cloud, light, eye and she are in SA-1 and SB as in two neighbouring pictures. What hangs on the picture number itself (fur, folds, air, the cat)
 // runs by live(n): a little more than twice as fast within the storm cloud, until it has caught up with the numbers after the gap.
 const SA=3060,SB=3180,SK=SB-SA,C0=2941,C1=3215,two=n=>n>=C0&&n<C1,e=n=>max(min(n,SA-1),n-SK);o.SKIP=[SA,SB];o.e=e;
 const live=n=>{if(n<=C0||n>=SB-1)return n;const L=SA-1-C0,x=clamp((n-C0)/L,0,1),r=.2,u=x<r?x*x/(2*r):x>1-r?1-r-(1-x)*(1-x)/(2*r):x-r/2;return min(n,SA-1)+SK*u/(1-r);};o.live=live;
 let TWO=0;   // which of the two ways is meant
 const sp=(k,n)=>{if(TWO&&k.two&&n<SB+10){const q=k.jn||=[...k.two,...[SB+10,SB+15,SB+20,SB+26,SB+34].map(m=>[m-SK,...spline(k,m)])];return spline(q,e(n))[0];}return spline(k,n)[0];};
 const spl=(k,n)=>{if(TWO&&k.two&&n<SB+10){sp(k,n);return spline(k.jn,e(n));}return spline(k,n);};
 // ---- the way ---- how steeply she climbs, how fast she goes (units a picture), where the eye looks: turn (left -), up, roll (degrees)
 const KEY={climb:[[2860,0],[2938,0],[2948,4],[2962,24],[2984,54],[3010,58],[3052,54],[3076,36],[3110,33],[3134,46],[3164,47],[3185,34],[3222,19],[3265,12],[3300,5],[3320,.6],[3340,.6]],
  gas:[[2860,1.15],[2872,1.16],[2900,1.23],[2930,1.3],[2950,2.0],[2972,3.6],[2992,4.8],[3060,4.9],[3095,4.2],[3130,4.4],[3190,4.0],[3250,3.4],[3300,3.0],[3400,3]],
  way:[[2860,-52],[2940,-52],[3060,-55],[3140,-59],[3210,-59],[3280,-54],[3320,-52],[3340,-52]],
  turn:[[2895,-51],[2950,-51],[3000,-55],[3060,-56],[3130,-57],[3185,-58],[3208,-54],[3240,-42],[3272,-38.5],[3300,-46]]/* 3215-3300: the eye swings gently to one side, there the cat before her is seen */,
  up:[[2895,1.5],[2936,.5],[2950,1],[2966,7],[2990,25],[3015,33],[3045,30],[3074,13],[3104,7],[3128,16],[3150,25],[3176,23],[3205,10],[3250,1],[3288,-6]],
  roll:[[2895,0],[2950,-2],[2985,3],[3020,-3],[3060,2],[3110,-3],[3160,2],[3220,4],[3280,-3]]};
 KEY.climb.two=[[2860,0],[2938,0],[2948,4],[2962,24],[2984,54],[3008,60],[3034,58],[3054,45]];KEY.gas.two=[[2900,1.23],[2930,1.3],[2950,2.0],[2972,3.7],[2992,5.0],[3012,6.2],[3040,5.9],[3058,4.8]];
 KEY.way.two=[[2860,-52],[2940,-52],[3000,-54],[3040,-58]];KEY.turn.two=[[2895,-51],[2950,-51],[3000,-55],[3036,-57],[3060,-58]];
 KEY.up.two=[[2895,1.5],[2936,.5],[2950,1],[2966,7],[2990,26],[3013,35],[3038,32],[3057,22]];KEY.roll.two=[[2895,0],[2950,-2],[2985,3],[3014,-4],[3044,3],[3060,2.5]];
 const ypr=w=>[Math.atan2(-w[8],w[10])*D,Math.asin(clamp(-w[9],-1,1))*D,Math.atan2(w[1],w[5])*D],rot=(y,p,r)=>M.mul(M.ry(-rad(y)),M.mul(M.rx(rad(p)),M.rz(rad(r))));
 const free=fn=>{const k=[CAMX,CAMO,SWING,JX];CAMX=CAMO=SWING=JX=null;try{return fn();}finally{[CAMX,CAMO,SWING,JX]=k;}};
 const view=n=>{const e=STORMSEA.EYE;STORMSEA.EYE=null;try{return STORMSEA.view(n);}finally{STORMSEA.EYE=e;}};
 let P=null,PP=[];const plan=()=>{if(PP[TWO])return P=PP[TWO];P=PP[TWO]={};const q0=view(N0);
  // nobody's hand is in the water any more: the waves stay as high beside her way as everywhere
  // the eye before N0 is that of the storm sea: its turn there, counted from her way
  const v1=STORMSEA.raw(N0+1).pos,v0=STORMSEA.raw(N0-1).pos,wayR=Math.atan2(v1[0]-v0[0],v1[2]-v0[2])*D,yR=n=>ypr(view(n).m),near=(a,b)=>a-360*Math.round((a-b)/360),t0=yR(N0),t1=yR(N0-6),T0=near(t0[0]-wayR,0);
  const m=[N2,N2+8,N2+16].map(n=>{const c=free(()=>MASTER.cam(n));return[n,...ypr(c.w)];}),at0=[N0-6,near(t1[0]-wayR,T0),t1[1],t1[2]],at1=[N0,T0,t0[1],t0[2]];
  const w0=sp(KEY.way,N0);at0[1]+=w0;at1[1]+=w0;P.k={};['turn','up','roll'].forEach((k,i)=>{const h=[[at0[0],at0[i+1]],[at1[0],at1[i+1]]];P.k[k]=[...h,...KEY[k],...m.map(q=>[q[0],q[i+1]])];P.k[k].two=[...h,...KEY[k].two];});
  // her way, laid from its end backwards
  P.v=n=>{const c=rad(sp(KEY.climb,n)),y=rad(sp(KEY.way,n)),s=sp(KEY.gas,n);return[sin(y)*cos(c)*s,sin(c)*s,-cos(y)*cos(c)*s];};
  const e=free(()=>MASTER.cam(N2)).pos.slice();const L=[];L[N2-A+8]=e;for(let i=N2-A+7;i>=0;i--){const n=i+A-8,v=P.v(n+.5);L[i]=TWO&&n>=SA-1&&n<SB-1?L[i+1].slice():V.sub(L[i+1],v);}P.L=L;
  const at=n=>{const x=clamp(n-A+8,0,L.length-1.001),k=floor(x);return V.mix(L[k],L[k+1],x-k);};P.at=at;
  // the storm sea in these axes: its right-handed form (x, y, -z) is turned by dy and twice as fine
  const p0=at(N0),dy=rad(wayR-w0),R=M.ry(-dy),o0=[q0.pos[0],q0.pos[1],-q0.pos[2]];P.dy=dy;P.R=R;P.to=p=>{const v=M.dir(R,V.mul(V.sub(p,[p0[0],0,p0[2]]),2));return[v[0]+o0[0],v[1],v[2]+o0[2]];};
  // over the waves: the highest water within a few pictures, drawn smooth
  const a=A-20,b=2985,h=[];for(let n=a;n<=b;n++){const q=n<N0?STORMSEA.raw(n).pos:(v=>[v[0],0,-v[2]])(P.to(at(n)));let mx=-1e9;const w=n<N0?wayR:wayR+sp(KEY.way,n)-w0,fx=sin(rad(w)),fz=cos(rad(w));for(const u of[-1,2,4.5,7,10])for(const s of[-1.6,0,1.6])mx=max(mx,STORMSEA.height(q[0]+fx*u+fz*s,q[2]+fz*u-fx*s,n));h.push(mx);}
  const top=h.map((_,i)=>max(...h.slice(max(0,i-5),i+6))),rs=top.map((_,i)=>{let s=0,w=0;for(let j=-11;j<=11;j++){const g=exp(-.5*(j/4.6)**2);s+=g*top[clamp(i+j,0,top.length-1)];w+=g;}return s/w;}),c0=q0.pos[1]-STORMSEA.rise(N0),del=STORMSEA.rise(N0)-rs[N0-a];
  P.rise=n=>{const x=clamp(n-a,0,rs.length-1.001),k=floor(x);return c0+(mix(rs[k],rs[k+1],x-k)+del*exp(-max(n-N0,0)/12))*(1-sstep(2946,2980,n))+3.6*sstep(2878,2925,n);};
  // where she is at sixteen heights between the two layers' ends
  {const y0=at(2975)[1],y1=at(3215)[1],st=(y1-y0)/15,w=[];let m=2975;for(let i=0;i<16;i++){const y=y0+i*st;while(m<3216&&at(m)[1]<y)m+=.25;const q=at(m);w.push(q[0],q[2]);}const e=at(3190),y=rad(sp(KEY.way,3200));P.wp={uWp:w,uWy:[y0,st],uEd:[e[0],e[2],sin(y),-cos(y)]};if(TWO)P.wp2={uEx:P.wp.uEd,uRk:cleft(y0,st*15)};}
  P.sea=at(2900)[1]-0;   // height of "0" of the storm axes; the water lies STORMSEA.SEA below it
  return P;};o.plan=plan;
 // how wide the cleft is, by the picture at which she is there: [picture shown, units]. Below 0 it is shut
 const CLEFT=[[2984,20],[2990,60],[3000,74],[3008,58],[3012,-24],[3015,24],[3021,66],[3031,66],[3038,38],[3042,8],[3046,34],[3051,54],[3056,26],[3060,-34],[3066,-34],[3070,8],[3076,34],[3095,44]];
 const cleft=(y0,h)=>Array.from({length:32},(_,i)=>{const y=y0+h*i/31;let m=2975;while(m<3215&&P.at(m)[1]<y)m+=.25;return spline(CLEFT,e(m))[0];});
 const shake=n=>{if(TWO){const x=e(n),k=sstep(2978,2996,x)*(1-sstep(3040,3066,x));return[.55*k*noise1(x*.21),.75*k*noise1(x*.17+40),1.5*k*noise1(x*.13+80)];}const k=sstep(2978,2996,n)*(1-sstep(3046,3074,n))+.35*sstep(3128,3142,n)*(1-sstep(3170,3192,n));return[.55*k*noise1(n*.21),.75*k*noise1(n*.17+40),1.5*k*noise1(n*.13+80)];};
 const pos=n=>{const p=plan().at(n).slice();if(n<2990)p[1]+=P.rise(n)/2;return p;};
 const cam=n=>free(()=>{plan();if(n>=N2)return MASTER.cam(n);plan();if(n<N0){const q=view(n),a=[q.pos[0],q.pos[1],-q.pos[2]],b=P.to([0,0,0]),p=M.dir(M.ry(P.dy),V.sub(a,[b[0],0,b[2]])),m=M.mul(M.ry(P.dy),q.m);return mkCam(m,[p[0]/2,P.sea+q.pos[1]/2,p[2]/2],q.F,.12,60000);}
  const s=shake(n),R=rot(sp(P.k.turn,n)+s[0],sp(P.k.up,n)+s[1],sp(P.k.roll,n)+s[2]);return mkCam(R,pos(n),mix(1.4281480067,1.30,TWO?sstep(2950,3060,e(n)):sstep(2950,3100,n)),.12,60000);});o.cam=cam;
 // the eye in the axes of the storm sea
 const stormEye=c=>{const m=M.mul(P.R,[...c.w.slice(0,12),0,0,0,1]),p=P.to(c.pos);return{m,pos:[p[0],(c.pos[1]-P.sea)*2,-p[2]],F:c.F};};
 const level=()=>{plan();if(P.lv)return P.lv;const y=n=>P.at(n)[1];if(TWO){const O=PP[0].at,off=V.sub(P.at(2940),O(2940)),b=O(2991)[1]+off[1];return P.lv={sea:P.sea-STORMSEA.SEA/2,cl:[b,b+60,b+70,2],ice:[58,97],off};}return P.lv={sea:P.sea-STORMSEA.SEA/2,cl:[y(2991),y(3057),y(3131),2],ice:[58,97]};};o.level=level;
 // ---- the light ---- by height only: [height as the picture at which she is there, colour of the air]
 const AIR_=[[2960,[.030,.036,.046]],[2995,[.016,.020,.027]],[3030,[.032,.038,.047]],[3064,[.120,.134,.155]],[3131,[.155,.170,.195]],[3158,[.24,.258,.285]],[3192,[.36,.355,.42]]];
 const AIR2=[0,0/* those of AIR_ */,[2998,[.050,.058,.071]],[3016,[.086,.098,.116]],[3037,[.160,.174,.195]],[3057,[.265,.276,.297]],[3190,[.40,.395,.43]]];
 const airAt=y=>{let c=AIR_[0][1];const Y=o.lit();for(let i=1;i<7;i++)c=V.mix(c,Y[i].slice(0,3),sstep(Y[i-1][3],Y[i][3],y));return c;};
 o.lit=()=>P.li||=(TWO?[...[0,1].map(i=>[...AIR_[i][1],PP[0].at(AIR_[i][0])[1]+level().off[1]]),...AIR2.slice(2).map(q=>[...q[1],P.at(q[0])[1]])]:AIR_.map(q=>[...q[1],P.at(q[0])[1]]));
 // lightning inside the cloud: [picture, how far ahead, right, up (units), strength]. A soft double beat, never two within a second
 const BOLT=[[2972,150,-70,75,1.0],[3004,95,60,30,1.0],[3088,420,-260,-150,.9]];
 const BOLT2=[[2972,150,-70,75,1.0],[3004,120,55,60,.6],[3031,170,-95,60,.7]];
 const bolts=n=>{const r=(TWO?BOLT2:BOLT).map(b=>{const x=(TWO?e(n):n)-b[0];if(x<0||x>26)return null;const c=cam(b[0]),y=rad(sp(P.k.turn,b[0])),f=[sin(y),0,-cos(y)],s=[cos(y),0,sin(y)],p=V.add(V.add(c.pos,V.mul(f,b[1])),V.mul(s,b[2]));p[1]+=b[3];return[...p,b[4]*(sstep(0,2.5,x)*exp(-x/4.5)+.75*sstep(7,9.5,x)*exp(-max(x-9,0)/5.5))];}).filter(Boolean).slice(0,3);while(r.length<3)r.push([0,0,0,0]);return r;};
 o.flash=n=>bolts(n).reduce((s,b)=>s+b[3],0);
 // ---- the girl ---- her place before the eye (metres), how far her nose stands off her way, roll; her body and dress come from the calm flight H, run through three times, each time glided into
 const HER={p:[[2866,.02,-.36,-2.75],[2890,0,-.38,-2.7],[2935,.05,-.40,-2.8],[2965,.10,-.50,-2.8],[2992,.02,-.44,-2.9],[3030,-.12,-.38,-2.8],[3080,.40,-.36,-3.2],[3125,.36,-.34,-3.0],[3158,.26,-.36,-2.8],[3190,.26,-.38,-2.8],[3220,.18,-.38,-2.9],[3270,0,-.36,-3.0],[3310,.01,-.34,-2.6]],
  roll:[[2866,0],[2900,-4],[2945,3],[2980,-5],[3010,5],[3045,-6],[3080,8],[3120,-5],[3170,4],[3220,-8],[3280,5],[3320,-3]]};
 HER.p.two=[[2866,.02,-.36,-2.75],[2890,0,-.38,-2.7],[2935,.05,-.40,-2.8],[2965,.10,-.50,-2.8],[2992,.02,-.44,-2.9],[3020,-.06,-.38,-2.95],[3044,.18,-.36,-2.9]];HER.roll.two=[[2866,0],[2900,-4],[2945,3],[2980,-5],[3008,6],[3034,-6],[3054,5]];
 const CL=[[2850,2006],[3040,2008],[3212,2024],[3325,2000]],fH=n=>CL.map((c,i)=>c[1]+(TWO?i<1?e(n):e(n)+SK:n)-c[0]),cloth=n=>{const f=fH(n),cut=TWO?[3010+SK,3190,3334]:[3022,3190,3334],w=26;if(TWO)n=e(n)+SK;let i=0;while(i<3&&n>=cut[i]+w)i++;return i<3&&n>cut[i]?{f:f[i],mix:{b:f[i+1],t:sstep(cut[i],cut[i]+w,n)}}:{f:f[i]};};o.cloth=cloth;
 const body=n=>{const c=cloth(n),a=riderParams(c.f);let Q=c.mix?posesBetween(a,riderParams(c.mix.b),c.mix.t):{...a};const u=sstep(2944,2975,n)*(1-sstep(3230,3300,n)),v=live(n);Q={...Q,lean:Q.lean+.10*u,hpitch:Q.hpitch+.10*u+.03*sin((TWO?v:n)*.05),hyaw:(Q.hyaw||0)+.10*sin((TWO?v:n)*.027)*u-(TWO?0:.14*sstep(3065,3085,n)*(1-sstep(3105,3130,n)))};return Q;};
 const seat=(n,c)=>{const v=V.norm(P.v(n)),d=M.dir(M.invRigid(c.w),v),y=Math.atan2(-d[0],-d[2]),k=1-sstep(3270,3318,n);return M.mul(M.tr(...spl(HER.p,n)),M.mul(M.ry(y*k*sstep(2872,2912,n)),M.mul(M.rx(Math.asin(clamp(d[1],-1,1))*mix(.4,.86,k)),M.rz(rad(-sp(HER.roll,n)+2*sin((TWO?live(n):n)*.09))))));};
 const peek=(k,f)=>{const q=peekCache[k+f]||=(()=>{if(Object.keys(peekCache).length>60)for(const x in peekCache)delete peekCache[x];return free(()=>journeyPeek(k,f));})();return q;},peekCache={};
 // her place, pose and dress as the normal flight has them at picture n: drawn once beside the screen and listened to
 const natC={},nat=n=>natC[n]||=(()=>{const k=[JX,CAMX,CAMO,SWING,JOURNEY,JLIGHT.k,JLIGHT.F,JNOW,o.now],rt=o.nrt||=new RT(OW,OH);let got=null;o.now=null;o.off=1;o.cap=(it,rel)=>got||={rel,P:it.P,broom:it.broom,f:it.f};try{drawJourneyOnce(n,{target:rt.fb});}finally{o.off=0;o.cap=null;[JX,CAMX,CAMO,SWING,JOURNEY,JLIGHT.k,JLIGHT.F,JNOW,o.now]=k;}return got;})();
 const her=n=>{const c=cam(n);let rel=seat(min(n,N2),c),Pn=body(n);let br=free(()=>{const f=cloth(n).f,q=flyPose(f);return broomShape(q,RBROOM[q.k]?RBROOM[q.k](f,q):{});}),cl=cloth(n);
  const T=JT();
  // out of the turn in the storm: from the very place the flight before gives her
  if(n<2908){const q=nat(n<N0?n:N0+(A1-N0)*(1-exp((N0-n)/(A1-N0))))/* that flight ends at A1: she comes to rest there softly */,w=glide5(2866,2908,n);rel=blend(q.rel,rel,w);Pn=posesBetween(q.P,Pn,w);br=between(q.broom,br,w);if(n<2896)cl={f:q.f+min(max(n-A1,0),6)*.5,mix:{b:cl.f,t:sstep(2866,2896,n)}};}
  // into the flight above the clouds
  if(n>3270){const H=LEGS.find(l=>l.id==='H'),f=max(H.a+n-T.leg[LEGS.indexOf(H)].from,H.a),q=RUNON.at(LEGS.indexOf(H),n,peek('H',f)),w=glide5(3275,3350,n);rel=blend(rel,q.rel,w);Pn=posesBetween(Pn,q.P,w);br=between(br,q.broom,w);if(n>=3360)cl={f:q.f};}
  return{rel,P:Pn,broom:br,cl};};o.her=her;
 const blend=(a,b,t)=>{const p=[12,13,14].map(i=>mix(a[i],b[i],t));return unquat(slerp(quat(a),quat(b),t),p);};
 const item=(n,cw,pw,t)=>{const S=SCENES.S,it=o.own.call(S,MASTER.F0,cw,pw,t),h=her(n),g=her(n-.5);it.m=M.mul(cw.w,h.rel);it.pm=M.mul(pw.w,g.rel);it.P=h.P;it.P0=g.P;it.broom=h.broom;it.f=h.cl.f;it.f0=h.cl.f-.5;if(h.cl.mix)it.mix=h.cl.mix;else delete it.mix;it.lit=null;return it;};
 // the light on her: grey from all sides in the cloud, a little from above; from the second layer on that of the sun of S
 const G=(n,L,it)=>{const c=it.cam,y=o.now.cam.pos[1],a=airAt(y),l=Math.max(...a),f=o.flash(n),w=TWO?sstep(3062,3092,e(n)):sstep(level().cl[3]-30,level().cl[3]+70,y),k=2.1*Math.pow(l,-.22),am=V.mul(a,k),up=[c.w[4],c.w[5],c.w[6]],z=[c.w[8],c.w[9],c.w[10]];
  const s={uSun:V.norm(V.add([0,1,0],V.mul(z,.45))),uSunC:V.mul(am,2.6),uSky:V.mul(am,1.25),uHor:am,uGnd:V.mul(am,.45),uL2:V.norm([.3,.5,-.8]),uL2C:V.mul(am,1.4),uL3:V.norm([-.4,.2,-.7]),uL3C:V.mul([.62,.74,1],1.6*f),uEnvI:.5*l};if(w<=0)return{...L,...s,uPano:o.pano.tex,uPanoR:o.pano.range};
  const r={...L};for(const q in s)r[q]=q==='uEnvI'?(w<.5?s[q]*(1-2*w):L[q]*(2*w-1)):Array.isArray(s[q])&&L[q]?V.mix(s[q],L[q],w):L[q];for(const q of['uSun','uL2','uL3'])if(r[q])r[q]=V.norm(r[q]);if(w<.5){r.uPano=o.pano.tex;r.uPanoR=o.pano.range;}return r;};
 // ---- drawing ----
 const init=()=>{if(o.set)return;o.set=1;const S=SCENES.S;o.own=S.item;S.item=function(f,c,p,t){return o.now?item(o.now.n,c,p,t):o.own.call(this,f,c,p,t);};
  const jr=journeyRider;journeyRider=function(it){const r=jr(it);if(o.cap&&JX&&!JX.peek)o.cap(it,M.mul(M.invRigid(it.cam.w),it.m));return r;};
  const gd=GAP.draw;GAP.draw=function(...a){if(o.now&&o.now.S)return over();return gd.apply(this,a);};
  // From here to the leg S the world is drawn as its one picture F0, so the air round her stood still like scratches on glass: it runs on with the pictures and meets that leg's own at its start.
  // (Only the clock runs: how fast and thick the air is stays that of F0.) Within the dark cloud the threads behind the broom would look like wires
  {const Y=AirLayer.prototype,own=Y.build;Y.build=function(f,...a){const n=JNOW,F0=MASTER.F0;if(f!==F0||n==null||n<A||n>=(o.nS??=JT().leg[LEGS.findIndex(l=>l.id==='S')].from))return own.call(this,f,...a);
   let q;AIRRUN=n-o.nS;try{q=own.call(this,f,...a);}finally{AIRRUN=0;}
   const v=1-.8*sstep(2972,2990,n)*(1-(two(n)?sstep(3182,3204,n):sstep(3170,3200,n)));if(v<1)for(const l of q)for(const x of l){x[3]*=v;x[7]*=v;}return q;};}
  const rl=riderLight;riderLight=function(it,L){if(!o.now||it.kind!=='rider2'||it.lit)return rl(it,L);const n=o.now.n,k=it.look||{},v=sstep(3272,3344,n),q={};
   // towards the end her light and colours glide into those of the flight that follows (scene S): no step at the change
   if(v>0){for(const c of['pack','skin','dress','bow','hair','straw'])if(k[c])q[c]=V.mix([1,1,1],k[c],v);if(k.hairSun!=null)q.hairSun=mix(1,k.hairSun,v);if(Array.isArray(k.gaze))q.gaze=k.gaze.map(x=>x*v);}
   const e=v>0?rl({...it,look:k,lit:null},L):null;it.look=q;const l=rl(it,G(n,{...LIGHT0,...L},it));if(e)for(const c in e){const a=l[c],b=e[c];if(typeof b==='number'&&typeof a==='number')l[c]=mix(a,b,v);else if(Array.isArray(a)&&Array.isArray(b)&&a.length===3)l[c]=['uSun','uL2','uL3'].includes(c)?V.norm(V.mix(a,b,v)):V.mix(a,b,v);}
   return l;};
  o.pano=bakePano(new Prog('ascpano',`in vec2 uv;out vec4 o;void main(){o=vec4(vec3(mix(.35,1.1,smoothstep(.2,1.,uv.y))),1.);}`),64,32,[PI,-PI/2,PI/2],{},4);};
 const uni=(n,c,pc)=>{const L=level(),y=c.pos[1],f=bolts(n);return{...camU(c,pc,n/FPS),uBil:ABCLOUD.bil,uLv:[...L.cl.slice(0,3),L.cl[3]-80*sstep(3203,3226,n)/* the last heads sink away below her instead of standing at the rim of the picture */],uLit:o.lit().flat(),uSunD:sun(),uSunK:.62*sstep(L.cl[2]-60,L.cl[3],y),...(TWO?{uOff:L.off,uBt:[L.cl[0],L.cl[3],0],uKey:P.key||=V.norm(V.add([0,.95,0],V.mul(sun(),.75))),uGo:sstep(SB-1,SB+5,n),uVk:mix(1,.42,sstep(2955,3000,n))+.58*sstep(3066,3090,e(n))/* how long the cloud smears */,...P.wp2}:{}),uSunC_:[1.,.97,.92],uDr:n*.05,uFl:f.flat(),uFlC:[.36,.44,.62],uSea:L.sea,...P.wp};};
 // the sun of the world above (38q_high_sky.js), whose axes are turned by 68 degrees against ours up there
 const sun=()=>P.sun||=V.norm(M.dir(M.ry(rad(68)),azel(0,SKYFAR.G.sun)));
 const mk=(k,w,h,n,q={})=>{const r=o[k]||=new RT(w,h,n,q);if(r.w!==w||r.h!==h)r.alloc(w,h);return r;};
 const march=(n,U,top,to)=>{const Q=to||mk('half',W>>1,H>>1,2),y=U.uEye[1],L=level();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);Q.bind([0,0,0,0]);const hz=haze(y);
  if(TWO){fsq(o.p7||=new Prog('onecloud',FS_ONECLOUD),{...U,uHaz:hz,uHzL:1500});
   // seen from the sea the light in the hollow over her way differs a little from the one before 2941: it passes over while she still flies under the cloud
   const v=1-sstep(C0-1,2976,n);if(v>0){const off=L.off,old=c=>free(()=>mkCam(c.w,V.sub(c.pos,off),c.F,.12,60000)),a=old(o.now.cam),b=old(o.now.pc),R=mk('half2',W>>1,H>>1,2);TWO=0;plan();try{march(n,uni(n,a,b),0,R);}finally{TWO=1;plan();}
    Q.bind();gl.enable(gl.BLEND);gl.blendColor(0,0,0,v);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);fsq(o.p8||=new Prog('ascmix','in vec2 uv;uniform sampler2D uA,uB;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;void main(){oC=texture(uA,uv);oV=texture(uB,uv);}'),{uA:R.tex[0],uB:R.tex[1]});gl.disable(gl.BLEND);}
   return Q;}
  fsq(o.p1||=new Prog('ascent',FS_ASCENT),{...U,uHaz:hz,uWi:sstep(2984,3000,n)*(1-sstep(3044,3062,n)),uIn:sstep(L.cl[2]+20,L.cl[2]+80,y),uHzL:mix(1500,3000,sstep(L.cl[1]-60,L.cl[1]+30,y)),uHzK:1-sstep(L.cl[3]-30,L.cl[3]+4,y),uUp:sstep(L.cl[1]-70,L.cl[1]+20,y)*(1-clamp((y-L.cl[3]+78)/70)),uDown:sstep(L.cl[2]+20,L.cl[2]+70,y)*(1-sstep(L.cl[3]-10,L.cl[3]+30,y)),uEdK:sstep(L.cl[2]+70,L.cl[2]+150,y),uTopL:top?sstep(L.cl[3]-26,L.cl[3]+12,y):-1,uFar:top&&y>L.cl[3]?1600:9000,uK:1});return Q;};
 const haze=y=>{const L=level().cl,g=TWO?0:sstep(L[1]-10,L[1]+60,y)*(1-sstep(L[2]-40,L[2]+20,y)),b=sstep(L[0]+30,L[0]-60,y);return V.add(V.mul(airAt(y),1+.55*g+.15*b),V.mul([.045,.052,.062],b));};
 // the pale sun through the second layer
 const disc=(y,L)=>TWO?[0,0,0]:V.mul([1.,.97,.92],2.6*Math.pow(sstep(L.cl[3]-190,L.cl[3]-5,y),1.6));
 const seaTex=n=>{const X=STORMSEA,own=X.look,c=o.now.cam,hi=max(0,stormEye(c).pos[1]);X.EYE=m=>stormEye(m===n?c:cam(m));X.look=function(m){const l=own.call(this,min(m,2880));return{...l,uFog:l.uFog*(1+hi/160)};};try{return X.draw({n,leg:LEGS.findIndex(l=>l.id==='M')}).tex[0];}finally{X.EYE=null;X.look=own;}};
 // over the picture of S: what is left of the second layer round her, then the ice
 const over=()=>{const{n,cam:c,pc}=o.now,U=uni(n,c,pc),L=level(),y=c.pos[1],g=gl;
  const ice=()=>{const r=mk('icert',W,H,1),k=1-sstep(3318,3352,n);if(k<=0)return;for(const h of [...L.ice].sort((a,b)=>Math.abs(b-y)-Math.abs(a-y))){r.bind([0,0,0,0]);g.disable(g.BLEND);fsq(o.p4||=new Prog('ascice',FS_ASCICE),{...U,uYi:h,uIceK:k,uIce:[.92,.72,.70],uIceS:[.34,.31,.58]});g.bindFramebuffer(g.FRAMEBUFFER,POST.env.fb);g.viewport(0,0,W,H);g.drawBuffers([g.COLOR_ATTACHMENT0,g.NONE]);blendPre();fsq(POST.copy,{uC:r.tex[0]});g.disable(g.BLEND);g.drawBuffers(POST.env.at);}};
  ice();if(TWO?n<C1:n<3272){const Q=march(n,U,1);g.bindFramebuffer(g.FRAMEBUFFER,POST.env.fb);g.viewport(0,0,W,H);blendPre();fsq(o.p2||=new Prog('asclay',FS_ASCLAY),{...U,uQ:Q.tex[0],uQv:Q.tex[1],uS:POST.black,uInv:POST.black,uHaz:[0,0,0],uDisc:disc(y,L),uOver:1,uHasS:0});g.disable(g.BLEND);}};
 // the rain is the storm's own (68h_rain.js), seen from here: it comes at her along her way, ends at the foot of the cloud and is wet mist within it
 const rain=(n,cw,rw,it,rt)=>{if(TWO?n>=SA:n>3130)return;const X=RAINX,q=STORMSEA,x=n-X.n(0),see=m=>stormEye(m===n?cw:cam(m)),keep={};X.me={n,rel:M.mul(M.invRigid(rw.w),it.m),F:cw.F};
  const own={axis:()=>{const a=see(n-3).pos,b=see(n+3).pos,v=b.map((q,i)=>(q-a[i])/6*.22);return V.norm([-.62-.13*sin(x*.047+1)-.07*sin(x*.113)+v[0]*.5,2.0+v[1],v[2]+.08*sin(x*.071)]);},
   high:()=>see(n).pos[1]+q.SEA,soak:()=>1-sstep(2985,3030,n),wet:()=>0/* the cloud is mist itself */,col:()=>V.mix([.55,.60,.66],[.66,.69,.72],sstep(2960,3000,n)),light(z){return n<2950?keep.light.call(this,z):[0,.6*min(1,o.flash(n)),0];}};
  for(const k in own){keep[k]=X[k];X[k]=own[k];}q.EYE=see;let r;try{r=X.front(x,{front:1},{n,seen:[]});}finally{q.EYE=null;Object.assign(X,keep);}if(!r)return;
  const c=mk('raincp',W,H,1);c.bind();gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);fsq(POST.copy,{uC:rt.tex[0]});rt.bind();fsq(POST.jveil||=new Prog('jveil',FS_VEIL),{uC:c.tex[0],uV:r.tex[0],uInv:o.inv,uVan:[.5,.5],uRad:0,uTop:0,uN:1});};
 // soaked by the storm (up to here 68h_rain.js darkens her) she dries slowly above the clouds in wind and sun: cloth, straw and hair darker, nothing else. Called by scene S too
 const wet=o.wet=n=>{const k=1-.66*sstep(2985,3030,n)*(1-.3*(two(n)?sstep(3010,3060,e(n)):sstep(3060,3180,n)))*(1-sstep(3200,3400,n)),g=gl;if(k>.999)return;POST.fg.bind();g.disable(g.DEPTH_TEST);g.disable(g.CULL_FACE);g.drawBuffers([g.COLOR_ATTACHMENT0,g.NONE]);g.enable(g.BLEND);g.blendFunc(g.ZERO,g.SRC_COLOR);fsq(o.p6||=new Prog('ascwet','out vec4 o;uniform float uK;void main(){o=vec4(vec3(uK),1.);}'),{uK:k});g.disable(g.BLEND);g.drawBuffers(POST.fg.at);};
 const metres=c=>SCENES.S.near(c);
 const frame=(n,t)=>{const S=SCENES.S,L=level(),{cam:c,pc}=o.now,Po=POST;
  if(o.now.S)return S.frame(MASTER.F0,t,'S',{cam:c,pc});
  S.targets(0);const U=uni(n,c,pc),y=c.pos[1],sees=y<L.cl[0]+20,sea=sees?seaTex(n):null,gr={bloom:.075,th:1.05,vig:.22,con:.03,sat:1,sharp:.2,tone:toneAt(MASTER.F0,'S')};if(!o.inv)o.inv=gradeInv(gr,tex2D(256,1,gl.RGBA16F));
  const Q=march(n,U,0);Po.env.bind();gl.disable(gl.BLEND);fsq(o.p2||=new Prog('asclay',FS_ASCLAY),{...U,uQ:Q.tex[0],uQv:Q.tex[1],uS:sea||Po.black,uInv:o.inv,uHaz:haze(y),uDisc:disc(y,L),uOver:0,uHasS:sees?1:0,uGp:TWO?0:sstep(3030,3046,n)*(1-sstep(3060,3092,n))});
  const rc=metres(c),rp=metres(pc),it=S.item(MASTER.F0,rc,rp,t),RL={...LIGHT0,uPano:o.pano.tex,uPanoR:o.pano.range};
  RL.uSM=renderShadow([it],M.pt(it.m,[0,.25,.25]),1.25,RL);Po.fg.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);drawObjects([it],rc,rp,RL,t);wet(n);
  return{rt:composite(Po.env,Po.fg,{dot:1,k:TWO?mix(1,1.35,sstep(2955,3000,n)):mix(1,.5,sstep(3050,3080,n)),seed:7,n:32,fuzz:2.4,post:r=>rain(n,c,rc,it,r)}),grade:gr};};
 const one=(n,opt)=>{const keep=[JX,CAMX,CAMO,SWING,JOURNEY,JLIGHT.k,JLIGHT.F,CATNOW,JNOW];JX=CAMX=CAMO=SWING=null;TWO=0;plan();TWO=two(n)?1:0;plan();if(TWO)CATNOW=JNOW=live(n);const c=cam(n),pc=cam(n-.36);o.now={n,cam:c,pc,S:n>=(TWO?SB:SW)};JOURNEY=1;JLIGHT.k=null;
  try{her(n);her(n-.5);/* looks up poses in other worlds, which clears the targets: before anything is drawn */const r=frame(n,(TWO?live(n):n)/FPS);JOURNEY=0;finishFrame(r.rt,{...r.grade,tone:toneAt(MASTER.F0,'S')},opt.seed??floor(n*7)%997,opt.target||null);}finally{TWO=0;o.now=null;[JX,CAMX,CAMO,SWING,JOURNEY,JLIGHT.k,JLIGHT.F,CATNOW,JNOW]=keep;}};
 o.takes=n=>!o.off&&n>=A&&n<B&&on();
 o.draw=(n,opt={})=>{for(const k of['D','J','S','H'])journeyScene(k);init();plan();
  // at both ends the flight before and after it lies on the same way: they are laid over one another for some pictures, at the beginning only up to N0: from there on this eye goes its own way, and everything near would be seen twice
  const w=n<N0?sstep(A-1,N0,n):n>E1?1-sstep(E1,B,n):1;if(w>=1){one(n,opt);return;}
  const m=POST.seam=POST.seam||[new RT(OW,OH),new RT(OW,OH)],q=o.sm||=[new RT(OW,OH),new RT(OW,OH)];one(n,{...opt,target:q[0].fb});o.off=1;try{drawJourneyOnce(n,{...opt,target:q[1].fb});}finally{o.off=0;}
  gl.bindFramebuffer(gl.FRAMEBUFFER,opt.target||null);gl.viewport(0,0,OW,OH);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);fsq(POST.mix,{uA:q[1].tex[0],uB:q[0].tex[0],uW:w});};
 return o;})();
FILMSKIP.push(ASCENT.SKIP);   // 3060-3179: she stands still there, see e(n)

