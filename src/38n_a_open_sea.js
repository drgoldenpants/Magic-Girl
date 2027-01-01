// ---------- the open sea of the one flight (world D, from the last rocks to the storm) ----------
// Computed in metres (1 unit of world D = 2 m), so that waves, foam and ships have their true sizes beside one another: a sea of the wind (waves up to 70 m long, 1.7 m high) with an old swell under it that comes from the storm.
// The waves are the FFT sea of 30_sea.js on larger tiles; here are: the white caps (they break where the crests fold over, stay behind in place as torn lace, sink away and leave pale water), the wind lanes, the mirror of sky and hulls,
// the wash of the ships (38n_b_wash.js), the light. Everything is a function of the picture number. The water at the rocks stays the one of the dive (34_cliff.js); behind them this one takes over.
const OSEA_K=32,OSEA_DT=.25;   // snapshots of the breaking crests that are kept, and the time between two of them (s)
// what breaks at one moment: where the surface folds over itself
const FS_OBREAK=`uniform sampler2D uA,uB;uniform float uC,uAm;uniform vec2 uJ;out vec4 o;void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 a=texelFetch(uA,p,0),b=texelFetch(uB,p,0);float J=(1.+uC*b.z)*(1.+uC*b.w)-uC*uC*a.w*a.w;o=vec4(smoothstep(uJ.x,uJ.y,1.+(J-1.)*uAm),0.,0.,1.);}`;
// what is left of the last eight seconds, at its place in the water: r young foam, g old lace, b bubbles below
const FS_OLEFT=`uniform sampler3D uSl;uniform float uAge[${OSEA_K}];out vec4 o;void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec3 s=vec3(0.);for(int i=0;i<${OSEA_K};i++){float a=uAge[i];if(a<=0.)continue;float b=texelFetch(uSl,ivec3(p,i),0).r;if(b<=0.)continue;
 s+=b*vec3(smoothstep(0.,.5,a)*exp(-a/1.0),smoothstep(.2,1.2,a)*exp(-a/2.9),smoothstep(0.,1.,a)*exp(-a/4.5))*smoothstep(${(OSEA_K*OSEA_DT-.3).toFixed(2)},${(OSEA_K*OSEA_DT-2.2).toFixed(2)},a);}o=vec4(s*${(OSEA_DT/.42).toFixed(4)},1.);}`;
// the living sky as the water sees it: azimuth against her heading (uEw wide), elevation 0 to 90 degrees
const FS_OENV=G_NOISE+G_D+G_PANO+G_LIVE+`in vec2 uv;uniform vec4 uEr;uniform float uEw;uniform vec3 uFogC;out vec4 o;
void main(){float a=(uv.x-.5)*uEw,e=max(uv.y*1.5708,.012);vec2 h=uEr.xy*sin(a)+uEr.zw*cos(a);vec3 d=vec3(h.x*cos(e),sin(e),h.y*cos(e)),c;
 if(uLvK.z>0.){vec3 s=lvClear(degrees(atan(d.x,-d.z)),degrees(e),d);vec3 q=mat3(uLvM)*d;vec2 p=q.xy/max(-q.z,.02)*uLvK.xy;float in_=step(.05,-q.z)*smoothstep(1.,.86,max(abs(p.x),abs(p.y)));vec4 k=textureLod(uLvT,clamp(p,-.99,.99)*.5+.5,0.)*uLvK.z,m=vec4(D(206.,214.,226.),1.)*.42*smoothstep(1.3,.5,e);k=mix(m,k,in_);c=D(s.r,s.g,s.b)*(1.-k.a)+k.rgb;}
 else c=pano(d,2.);
 c=mix(c,mix(uFogC,D(150.,186.,210.),.5),.66*exp(-abs(d.y+.004)/.018));o=vec4(min(c,vec3(9.)),1.);}`;
// sky over the open sea, as FS_DSEA in 34_cliff.js paints it
const FS_OSKY=G_NOISE+G_D+G_CAM+G_PANO+G_LIVE+`in vec2 uv;uniform vec3 uFogC,uFogL;uniform float uStH;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 d=camRay(uv),c=pano(d,0.);float hz=.66;if(uStH>0.)hz*=1.-uStH*lvCloud(d).a;/* no pale haze before the storm when it is near */if(uLvK.z>0.&&d.y>-.0006)c=lvAll(d);if(d.y<-.0006)c=uFogC;c=mix(c,mix(uFogC,D(150.,186.,210.),.5),hz*exp(-abs(d.y+.004)/.018));oC=vec4(c,1.);oV=vec4(velDir(d),0.,1.);gl_FragDepth=.99999;}`;
const VS_OSEA=`#version 300 es
precision highp float;precision highp sampler2D;layout(location=0)in vec2 aG;uniform mat4 uVP;uniform vec3 uEye;uniform vec4 uAz;uniform float uLift,uWOn;uniform vec4 uSnk;uniform vec2 uSnE;uniform sampler2D uWb;out vec2 vX;out vec3 vW;`+G_SEA+`
void main(){float az=uAz.x+aG.x*uAz.y,v=max(aG.y,1e-4),th=uAz.z*pow(v,uAz.w),h=uEye.y*2.,r=min(h/tan(th),3e4);if(aG.y<=0.)r=3e4;vec2 x=uEye.xz*2.+r*vec2(sin(az),-cos(az));float dt=uAz.z*uAz.w*pow(v,uAz.w-1.)/${SEA_NY}.,cl=max(dt*(h*h+r*r)/h*.8,r*uAz.y/${SEA_NX}.);
 vec3 d=seaD(x,cl)*uLift;if(uWOn>0.){vec4 q=uVP*vec4(x.x*.5,0.,x.y*.5,1.);if(q.w>.05){vec2 u=q.xy/(q.w*uWOn)*.5+.5;if(min(u.x,u.y)>.004&&max(u.x,u.y)<.996)d.y+=textureLod(uWb,u,0.).z;}}vX=x;vW=vec3(x.x+d.x,d.y,x.y+d.z)*.5;if(uSnk.w>0.)vW.y-=uSnk.w*smoothstep(uSnE.x,uSnE.y,dot(uSnk.xyz,vec3(vW.xz,1.)));gl_Position=uVP*vec4(vW,1.);gl_Position.z=min(gl_Position.z,gl_Position.w*.99998);}`;
const FS_OSEA=()=>G_NOISE+G_SEA_PAINT+G_D+G_CAM+G_LVSUN+G_SEA+G_SQUALL+`uniform vec3 uSqX,uSqZ;in vec2 vX;in vec3 vW;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
uniform sampler2D uFm,uLeft,uEnv,uMir,uMirD,uWa,uWb,uFar;uniform vec4 uEr,uMF,uRF,uSt;uniform float uEw,uOw,uFogD,uWOn;uniform vec3 uSun,uFogC,uFogL,uHz;uniform vec2 uWd,uJa;uniform vec4 uHer,uHeD;
// uHer: where she is over the water (m: x, height, z) and how much of her shows on it | uHeD: her way (x, z)
// uEr: right and forward of the sky picture | uSt: white caps, streaks of foam, how grey the light is, roughness | uJa: from which fold on a crest is white | uWd: the wind blows to here
vec3 envO(vec3 r,float lod){return textureLod(uEnv,vec2(atan(dot(r.xz,uEr.xy),dot(r.xz,uEr.zw))/uEw+.5,atan(r.y,length(r.xz))/1.5708),lod).rgb;}
vec2 s0her(vec2 x){return .35*vec2(n2(x*.8+uT*.7)-.5,n2(x*.8-uT*.6+9.)-.5);}
float fres(float c){float m=1.-c,q=m*m;return .02+.98*q*q*m;}
void main(){vec3 E=uEye-vW;float ds=length(E),m=ds*2.;vec3 V=E/ds;vec2 x=vX;
 // how far the open sea reaches: not to the rocks of the dive, those have their own water
 vec2 uf=(vec2(vW.x,-vW.z)-uMF.xy)/uMF.zw;float inf=smoothstep(0.,.05,min(min(uf.x,uf.y),1.-max(uf.x,uf.y))),sd=mix(58.,textureLod(uFar,uf,0.).x*(uRF.y-uRF.x)+uRF.x,inf),own=uOw*smoothstep(10.,34.,sd+10.*(n2(x*.045)-.5));if(own<.004)discard;
 float px=max(length(dFdx(x)),length(dFdy(x))),pn=min(length(dFdx(x)),length(dFdy(x)));   // size of a pixel on the water (m), along and across the view
 // gusts: rough patches and smooth lanes between them, drawn out along the wind
 vec2 w=vec2(dot(x,uWd),dot(x,vec2(-uWd.y,uWd.x)));float g0=n2(w*vec2(.0026,.0042)+vec2(-uT*.030,3.)),g1=n2(R2*w*vec2(.0082,.0125)+vec2(-uT*.055,9.)),g2=n2(w*vec2(.0034,.030)+vec2(-uT*.03,31.)+1.7*g1),gu=smoothstep(.22,.78,g0*.5+g1*.3+g2*.2),rough=uSt.w*mix(.62,1.26,gu),sq=0.;if(uSqA.x>0.){sq=squall(vec2(dot(uSqX,vec3(vW.xz,1.)),dot(uSqZ,vec3(vW.xz,1.))));gu=mix(gu,1.,sq*.8);rough*=1.+.35*sq;}
 vec4 wa=vec4(0.),wb=vec4(0.);if(uWOn>0.){vec4 q=uVP*vec4(x.x*.5,0.,x.y*.5,1.);if(q.w>.05){vec2 u=q.xy/(q.w*uWOn)*.5+.5;float in_=smoothstep(.0,.03,u.x)*smoothstep(1.,.97,u.x)*smoothstep(0.,.03,u.y);wa=texture(uWa,u)*in_;wb=texture(uWb,u)*in_;}}
 float calm=1.-.72*clamp(wb.y,0.,1.);
 // slopes of the three sizes of waves; what a pixel cannot show is kept as roughness
 vec4 a=texture(uS0,x/uSeaL.x),b=texture(uS1,x*SR1/uSeaL.y),c=texture(uS2,x*SR2/uSeaL.z);vec3 A=uSeaA*vec3(1.,mix(1.,rough,.6)*mix(1.,calm,.5),rough*calm);
 vec2 s=a.xy*A.x+SR1*b.xy*A.y+SR2*c.xy*A.z+wa.xy;float v=max(.5*dot(vec3(a.z-dot(a.xy,a.xy),b.z-dot(b.xy,b.xy),c.z-dot(c.xy,c.xy)),A*A),0.)+.0022*rough*calm+.0006;
 float H=vW.y*2.,sun=lvSun(vW.xz)*(1.-.92*clamp(wb.x,0.,1.));
 // her shadow: long along her way, the softer the higher she flies, bent by the waves
 if(uHer.w>0.){vec2 o=x-(uHer.xz-uSun.xz/uSun.y*uHer.y)+s0her(x);vec2 t=vec2(dot(o,uHeD.xy),dot(o,vec2(-uHeD.y,uHeD.x)));float so=.25+.022*uHer.y;t/=vec2(1.15+so,.42+so);sun*=1.-uHer.w*(.42/(.42+so)*.55+.38)*exp(-dot(t,t)*1.2);}
 // ---- mirror: the slopes hidden in a pixel are looked at in three steps along the view; that draws reflections out into long lines, as on real water
 float l=max(length(V.xz),1e-4);vec2 ah=V.xz/l,ap=vec2(-ah.y,ah.x);float sg=sqrt(v),sA=dot(s,ah),sP=dot(s,ap),W=0.,F=0.;vec3 R=vec3(0.);
 vec2 sc=gl_FragCoord.xy/uRes;float ma=0.,mD=0.;if(uWOn>0.){vec4 q=textureLod(uMirD,sc,5.2);ma=q.w;mD=q.z/max(q.w,1e-3)-ds;ma*=smoothstep(.5,8.,mD);}   // ma fades the mirror image in, or its search in coarse steps would show as blocks
 for(int i=-1;i<=1;i++){float q=sA+sg*1.35*float(i),d=V.y-q*l;if(d<=0.)continue;vec2 g=q*ah+sP*ap;float k=inversesqrt(1.+dot(g,g)),wt=(i==0?.56:.22)*d;d*=k;vec3 r=2.*d*k*vec3(-g.x,1.,-g.y)-V;if(r.y<.015)r.y=.015+.3*abs(r.y);r=normalize(r);float f=fres(d);vec3 e=envO(r,log2(max(1.,sg*170.)));
  if(ma>.004&&mD>.5){vec4 p=uVP*vec4(vW.x+r.x*mD,-r.y*mD,vW.z+r.z*mD,1.);if(p.w>.05){vec2 u=p.xy/p.w*.5+.5;vec4 h=textureLod(uMir,clamp(u,.002,.998),clamp(log2(max(1.,2.*sg*mD/(ds+mD)*uF*uRes.y*.25)),0.,4.))*smoothstep(.56,.44,abs(u.x-.5))*smoothstep(1.08,.90,u.y)*smoothstep(.004,.30,ma);e=e*(1.-h.a)+h.rgb;}}
  R+=wt*f*e;F+=wt*f;W+=wt;}
 if(W>0.){R/=W;F/=W;}else{R=envO(normalize(vec3(-V.x,.03,-V.z)),3.)*.9;F=.9;}
 // ---- the water itself: deep blue; green where the light comes through a thin crest, pale where bubbles hang in it
 vec4 left=texture(uLeft,x/uSeaL.x);float up=smoothstep(-.4,1.5,H/max(uSeaA.x,.2)),toS=dot(normalize(uSun.xz),-ah),thin=up*(.45+.55*max(0.,toS))*clamp(.55+2.2*dot(s,-ah),0.,1.6)*smoothstep(900.,160.,m);
 float big=n2(x*.0017+5.);vec3 body=mix(D(1.,34.,62.),D(3.,62.,92.),clamp(.30+.55*(big-.5)+.25*(gu-.5)+.8*dot(s,-ah),0.,1.));body=mix(body,mix(D(10.,112.,118.),D(28.,146.,132.),smoothstep(.45,1.3,thin)),clamp(thin*.95,0.,.86));body*=mix(vec3(.50,.58,.68),vec3(1.10,1.08,1.04),sun);
 float bub=clamp(left.b*.55*uSt.x+wa.w,0.,1.);body=mix(body,D(46.,150.,164.)*mix(.55,1.,sun),bub*.62);
 vec3 col=seaPaint(body*(1.-F)+R,x,s,uT,px,(.20+.80*sun)*(1.-uSt.z),m);
 // her mirror image: upright below her, drawn out towards the eye and torn into pieces by the small waves
 if(uHer.w>0.){vec2 e=uEye.xz*2.,h=uHer.xz;float ey=uEye.y*2.,k=ey/(ey+uHer.y);vec2 q=x-mix(e,h,k),dv=normalize(h-e);float D_=length(h-e)*k,sp=.10+.13*min(1.,uHer.y/20.);vec2 t=vec2(dot(q,dv),dot(q,vec2(-dv.y,dv.x)))+vec2(5.,2.2)*s*min(1.,uHer.y*.12);
  t/=vec2(.8*k*length(vec2(D_,ey))/max(ey,1.)+D_*sp*.55,.55*k+uHer.y*.028);float g=exp(-dot(t,t)*1.3)*smoothstep(-.35,.25,dot(s,vec2(-dv.y,dv.x))+.6*(n2(x*2.1+uT)-.35));col=mix(col,D(22.,34.,66.),uHer.w*g*.62*mix(1.,.45,min(1.,uHer.y/34.)));}
 // glitter of the sun: from the spread of the slopes in the pixel, so that it does not sparkle
 {vec3 h=normalize(V+uSun);vec2 q=-h.xz/h.y-s;float k=v+.0035,p=exp(-.5*dot(q,q)/k)/(6.2832*k),hy=h.y*h.y;col+=vec3(1.05,1.,.92)*min(5.,p*fres(max(dot(V,h),0.))/(4.*hy*hy*max(V.y,.07))*1.5)*sun*sun;}
 if(sq>0.)col*=mix(vec3(1.),vec3(.48,.53,.58),sq);
 // ---- foam
 {float cap=smoothstep(uJa.x,uJa.y,1.+(a.w-1.)*uSeaA.x+.30*(b.w-1.)+.10*(1.-gu)),gs=uSt.x*mix(.25,1.25,gu);
  // the crest leaves its foam behind in fingers that run with the wind: first a thick white roll, then a torn skin
  float fi=n2(w*vec2(.050,.46)+2.5*s)*.62+n2(w*vec2(.13,1.15)+7.)*.38,act=cap*min(1.,gs*1.15)*mix(.75,1.1,fi),am=clamp(max(act,left.r*gs*mix(.30,1.12,smoothstep(.25,.72,fi))),0.,.97),old=clamp(left.g*gs*mix(.10,1.0,smoothstep(.22,.78,fi)),0.,.62);
  // on the sunny sea a patch of foam right under the eye is drawn out by her speed into a white plank (film 1950-2220): near by there is little of it
  {float nf=mix(mix(.05,1.,smoothstep(18.,120.,ds)),1.,smoothstep(.05,.35,uSt.z));am*=nf;old*=nf;}
  // threads of foam that the wind combs into long broken lines
  vec2 wl=w+vec2(0.,14.*(n2(w*vec2(.009,.012)+2.)-.5)+5.*(n2(w*vec2(.027,.05)+8.)-.5));float ln=texture(uFm,wl*vec2(.0016,.0062)+vec2(.0,.13)).a,l2=texture(uFm,R2*wl*vec2(.0047,.016)+.4).a,th=uSt.y*smoothstep(.50,.80,ln*.55+l2*.45)*smoothstep(.25,.85,gu);
  float wf=clamp(wa.z,0.,1.),amt=max(max(am,old),wf),pm=max(pn,px*.25),lit=mix(1.,.60,uSt.z);
  // the threads: a thin skin, never single dots
  if(th>.01){float q=texture(uFm,wl*vec2(.018,.071)+.3).r*.55+texture(uFm,wl.yx*vec2(.19,.055)).r*.45,k=th*mix(smoothstep(.34,.62,q),.45,smoothstep(.5,2.5,pm));col=mix(col,D(200.,218.,228.)*mix(.45,1.,sun)*lit,k*.32);}
  if(amt>.004){float p1=smoothstep(.08,.45,pm),p2=smoothstep(.35,1.7,pm),L0=texture(uFm,x*.071+.02*s).r,L1=texture(uFm,(R2*x).yx*.187+.3).r,L2=texture(uFm,x.yx*.53+.6).r,bb=texture(uFm,x*.62).g,la=L0*.46+L1*.34+L2*.20;
   // the threshold follows from how the lace is distributed, so that the amount is the share of the water that is white. Two layers: a thin skin that lets the water through, and on it the thick froth
   float A1=clamp(amt*1.12,.004,.99),A2=clamp(amt*amt*1.05,.002,.97),t1=.444+.0697*log((1.-A1)/A1),t2=.444+.0697*log((1.-A2)/A2),skin=mix(smoothstep(t1-.05,t1+.07,la),amt,p2),fr=mix(smoothstep(t2-.03,t2+.15,la),amt*amt,p2);skin*=mix(.40+.60*smoothstep(.10,.70,bb),1.,p1);
   // the froth has a relief of its own: heaps of a metre, lumps of a hand, lit from the side of the sun
   vec2 so=normalize(uSun.xz);float r0=texture(uFm,(x+so*.42)*.071+.02*s).r-L0,r1=texture(uFm,(R2*(x+so*.16)).yx*.187+.3).r-L1,r2=texture(uFm,(x+so*.06).yx*.53+.6).r-L2,rl=(r0*1.1+r1*.8*(1.-p1)+r2*.5*(1.-p1))*(1.-p2),sl=clamp(.80+.9*dot(-s,so)-rl*1.5,.18,1.25);
   vec3 am_=D(226.,234.,240.)*vec3(.34,.41,.50),su=D(238.,241.,240.)*vec3(.66,.61,.53),fc=(am_*mix(.70,1.,smoothstep(.30,.75,la))+su*mix(vec3(1.),vec3(.40,.50,.62),uSt.z)*sun*sl)*lit*mix(vec3(1.),vec3(.78,.96,1.16),uSt.z);   // under the storm no warm sun lights the foam
  
   // Lay a broken ribbon of opaque foam above the thin blue skin. At
   // distance the two strokes give way to the original integrated coverage.
   float ribbon=smoothstep(.11,.33,amt)*smoothstep(.43,.54,la+.12*(bb-.5))*(1.-p2);
   fr=max(fr,ribbon*.86);
   col=mix(col,mix(D(120.,172.,188.)*mix(.55,1.,sun)*lit,fc,.62),skin*.55);col=mix(col,fc,fr*.95);}}
 // ---- air
 float hz=1.-exp(-pow(ds*uFogD,1.25));vec3 fg=mix(uFogL,uFogC,smoothstep(-.60,-.12,-V.y));col=mix(col,mix(fg,uHz,uHz.r>0.?.5:0.),hz);col=mix(col,mix(uFogC,D(150.,186.,210.),.5),.66*exp(-abs(-V.y+.004)/.018));
 oC=vec4(max(col,0.),1.)*own;oV=vec4(velOf(vW,vec3(0.))*own,0.,own);}`;
// ---- the first gusts out of the storm run over the water before the rain comes: dark patches of fine ripples with a front torn into fingers, many far off under the rain, single ones around her (one flight, pictures 2572-2760).
// M: metres in the axes of the storm sea (68g_storm_sea.js), so that both seas carry the same patches | uSqA: how much, second, how far towards her they have come, white caps in them
const G_SQUALL=`uniform vec4 uSqA;
float sqn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);vec4 h=fract(sin(vec4(dot(i,vec2(12.99,78.23)),dot(i+vec2(1.,0.),vec2(12.99,78.23)),dot(i+vec2(0.,1.),vec2(12.99,78.23)),dot(i+vec2(1.),vec2(12.99,78.23))))*43758.5453);return mix(mix(h.x,h.y,f.x),mix(h.z,h.w,f.x),f.y);}
float squall(vec2 M){vec2 w=vec2(M.x*.97+M.y*.24,M.y*.97-M.x*.24);w.y+=11.*uSqA.y;float fi=sqn(vec2(w.x*.085,w.y*.017)+7.)*.6+sqn(vec2(w.x*.21,w.y*.036)+19.)*.4,a=sqn(vec2(w.x*.0105,(w.y-26.*fi)*.0160)+3.)*.62+sqn(vec2(w.x*.026,(w.y-14.*fi)*.041)+31.)*.38,near=smoothstep(uSqA.z,uSqA.z+230.,M.y);
 return uSqA.x*smoothstep(.70-.21*near,.80-.21*near,a+.12*(fi-.5))*(.45+.55*near);}
`;
const OSEA={
 // the picture numbers are those of the scene (6766 at picture 2320 of the flight)
 a:COASTP.A0+4,b:COASTP.A0+60,
 take(f){return globalThis.OSEAOFF?0:sstep(this.a,this.b,f);},full(f){return this.take(f)>=1;},
 WIND:14,   // degrees from +x to +z: the way the clouds drift
 // the sea by picture: height of the long waves, of the middle and small ones, white caps, streaks, roughness. Rougher step by step towards the storm
 state(f){const q=spline([[6766,.62,.80,.72,.40,.35,.90,0],[6880,.80,.92,.90,.72,.60,1,0],[7000,.92,1,.96,.92,.80,1.02,0],[7060,1,1.02,.98,1,.9,1.05,.15],[7120,1.09,1.05,1,1.08,1.0,1.08,.7],[7204,1.26,1.12,1.06,1.2,1.2,1.15,1]],clamp(f,6766,7204));return{A:[q[0],q[1],q[2]],caps:q[3],lines:q[4],rough:q[5],grey:q[6]};},
 init(){if(this.sea)return;const wd=rad(this.WIND),o={wind:9.5,fetch:1.2e5,dir:wd,L:[360,58,9.4],chop:[1.25,1.15,.9],gain:[1,1,1],spread:.8,gamma:2.6,seed:21,far:1e9},S=this.sea=new Sea(o);
  // the old swell: a narrow band of long waves that run towards her from the storm
  {const L=o.L[0],N=SEA_N,R=rng(77),dk=TAU/L,kp=TAU/138,dir=rad(146),H=[],a=new Float32Array(N*N*4),gs=()=>{const r=sqrt(-2*Math.log(max(1e-9,R()))),v=R()*TAU;return[r*cos(v),r*sin(v)];};let e=0;
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){const n=i<N/2?i:i-N,m=j<N/2?j:j-N,kx=n*dk,kz=m*dk,k=Math.hypot(kx,kz),x=gs();let A=0;if(k>0&&k<.13){const d=Math.atan2(-kz,-kx)-dir,c=cos(d);A=Math.exp(-(((k-kp)/(.24*kp))**2)/2)*(c>0?Math.pow(c,18):0);}e+=A*A;H.push(x[0]*A,x[1]*A);}
   const g=.30/sqrt(4*e),b=Sea.spectrum(L,TAU/L*.9,TAU/o.L[1]*9,o,o.dir-SEA_ROT[0],1,o.seed);   // .30 m: root mean square of the swell
   for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=j*N+i,p=((N-j)%N)*N+(N-i)%N;a[q*4]=b[q*4]+H[q*2]*g;a[q*4+1]=b[q*4+1]+H[q*2+1]*g;a[q*4+2]=b[q*4+2]+H[p*2]*g;a[q*4+3]=b[q*4+3]-H[p*2+1]*g;}
   gl.bindTexture(gl.TEXTURE_2D,S.c[0].h);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,N,N,gl.RGBA,gl.FLOAT,a);}
  const t=this.sl=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,t);gl.texStorage3D(gl.TEXTURE_3D,1,gl.RGBA8,SEA_N,SEA_N,OSEA_K);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,p,gl.NEAREST);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,p,gl.CLAMP_TO_EDGE);
  this.fb=gl.createFramebuffer();this.at=Array(OSEA_K).fill(null);this.left=new RT(SEA_N,SEA_N,1,{mips:true,repeat:true});this.env=new RT(384,128,1,{mips:true});gl.bindTexture(gl.TEXTURE_2D,this.env.tex[0]);
  this.pb=new Prog('obreak',FS_OBREAK);this.pl=new Prog('oleft',FS_OLEFT);this.pe=new Prog('oenv',FS_OENV);this.ps=new Prog('osky',FS_OSKY);this.p=new Prog('osea',FS_OSEA(),VS_OSEA);seaFoam();},
 J:[.790,.655],Js:[.775,.660],   // below which fold of the surface a crest turns white (2 % of the water are below .76)

 // the waves and the foam of the time T (s). The snapshots lie on fixed moments, so every picture finds the same ones
 update(T){const S=this.sea,P=S.P;S.update(T);const c=S.c[0],m1=floor(T/OSEA_DT),age=new Float32Array(OSEA_K);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  for(let m=m1-OSEA_K+1;m<=m1;m++){const q=((m%OSEA_K)+OSEA_K)%OSEA_K;age[q]=T-m*OSEA_DT;if(this.at[q]===m)continue;this.at[q]=m;let[a,b]=S.tmp;a.bind();fsq(P.spec,{uH:c.h,uT:m*OSEA_DT,uL:c.L});for(const hz of[1,0])for(let s=4;s<=SEA_N;s*=4){b.bind();fsq(P.fft,{uA:a.tex[0],uB:a.tex[1],uS:s,uHz:hz});[a,b]=[b,a];}
   gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,this.sl,0,q);gl.viewport(0,0,SEA_N,SEA_N);fsq(this.pb,{uA:a.tex[0],uB:a.tex[1],uC:S.o.chop[0],uJ:this.Js,uAm:this.state(m*OSEA_DT*30).A[0]});}
  this.left.bind();fsq(this.pl,{uSl:this.sl,uAge:age});gl.bindTexture(gl.TEXTURE_2D,this.left.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);},
 sky(o){this.init();fsq(this.ps,{...o.U,...o.live,...o.pan,...o.fog,uStH:typeof STORMCOME==='undefined'||LIVESKY.n()==null?0:STORMCOME.haze(LIVESKY.n())});},
 // the sky all round, small: what the water and the ships mirror
 look(o){if(this.seen===o.f)return;this.init();this.seen=o.f;const cam=o.cam,h=Math.atan2(-cam.w[8],cam.w[10]),Er=[cos(h),sin(h),sin(h),-cos(h)],Ew=3.9;this.Er=Er;this.Ew=Ew;gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  this.env.bind();fsq(this.pe,{...o.live,...o.pan,...o.fog,uEr:Er,uEw:Ew});gl.bindTexture(gl.TEXTURE_2D,this.env.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);},
 // o: {f, cam, pc, U: camera, live: sky, shade: shadows of the clouds, pan: painted sky, fog, far: map of the shore {t,m,r}, target}
 draw(o){const f=o.f,k=this.take(f);if(k<=0||Object.prototype.hasOwnProperty.call(gl,'drawArrays'))return;this.init();const st=this.state(f),cam=o.cam,T=f/30;this.update(T);
  this.look(o);const Er=this.Er,Ew=this.Ew;
  const sh=o.ships&&SHIPS.onWater?SHIPS.onWater(f,o):null;
  o.target.bind();gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.ALWAYS);/* the rows go from far to near, so the crests cover what lies behind them */blendPre();
  const wd=rad(this.WIND);this.p.use({...o.U,...o.shade,...o.fog,...this.sea.uni(),uSeaA:st.A,uAz:seaView(cam),uLift:k,uT:T,uFm:seaFoam(),uLeft:this.left.tex[0],uEnv:this.env.tex[0],uEr:Er,uEw:Ew,uOw:k,uMF:o.far.m,uRF:o.far.r,uFar:o.far.t,uSun:SUN_D,uWd:[cos(wd),sin(wd)],uJa:this.J,uSt:[st.caps,st.lines,st.grey,st.rough],...STORMBOAT.sink(f),uHz:[0,0,0],...BOATS.over(f,cam),
   uWOn:sh?WASH_W:0,uMir:sh?sh.mir.tex[0]:POST.black,uMirD:sh?sh.mir.tex[1]:POST.black,uWa:sh?sh.wash.tex[0]:POST.black,uWb:sh?sh.wash.tex[1]:POST.black});
  seaGrid().draw();gl.disable(gl.BLEND);},
};
