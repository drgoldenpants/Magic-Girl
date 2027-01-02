// made by tools/convert.mjs from the painter "gblade" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
uniform mat4 uVP;
uniform vec3 uEye;
uniform float uT;
uniform vec3 uSun;
uniform vec3 uHer;
uniform float uFade;
uniform vec2 uRing[8];
uniform sampler2D uGS : filter_nearest,repeat_disable;
uniform mat4 uGM;
uniform mat4 uPVP;
uniform mat4 uCamM;
uniform vec3 uPEye;
uniform float uF;
uniform float uAsp;
uniform vec2 uRes;
uniform float uCloudY;
uniform vec2 uDoor;
uniform sampler2D uLvD : filter_linear,repeat_enable;
uniform vec4 uLvW;
uniform vec4 uLvR;
uniform vec3 uFogSun;
uniform float uNew;
uniform float uCrown;
uniform float uAirT;
uniform float uMagic;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
float v_breeze(vec2 p,float t){float late=sin(dot(floor(p*2.3),vec2(12.9,78.2)))*.45;float w=dot(p,vec2(.55,.34))-t*2.1+1.9*sin(p.x*.23-p.y*.17)+late;
 float g=.5+.5*sin(w);return g*g*(.55+.45*sin(dot(p,vec2(-.13,.19))+t*.47))+.18*(.5+.5*sin(w*2.7+1.3));}
float v_herShade(vec2 g,vec3 her,vec3 sun){vec2 sd=normalize(sun.xz),r=g-her.xz;float u=dot(r,-sd),v=r.x*sd.y-r.y*sd.x;if(u<0.)return 0.;float h=u*max(sun.y/length(sun.xz),.30),soft=.06+u*.012;
 float body=smoothstep(her.y-.24-soft,her.y-.24+soft,h)*smoothstep(her.y+.98+soft,her.y+.98-soft,h),w=mix(.34,.15,smoothstep(her.y+.3,her.y+.85,h));
 float stick=smoothstep(her.y-.04-soft,her.y-.04+soft,h)*smoothstep(her.y+.10+soft,her.y+.10-soft,h)*smoothstep(.62,.45,abs(v));
 return max(body*smoothstep(w+soft*2.,w-soft*2.,abs(v)),stick)*smoothstep(30.,9.,u)*smoothstep(3.5,.9,her.y);}
float v_wake(vec2 p){if(!uWave)return 0.;float d=length(p),s=0.;for(int i=0;i<8;i++){float w=.22+uRing[i].x*.035,x=(d-uRing[i].x+w*1.9)/(w*1.3);s+=uRing[i].y*exp(-x*x)*step(.3,uRing[i].x);}return min(s,1.);}
float v_band(vec2 p){if(!uWave)return 0.;float d=length(p),s=0.;for(int i=0;i<8;i++){float b=i==6?1.:0.,x=(d-uRing[i].x)/(.22+uRing[i].x*.035+b*(.6+uRing[i].x*.08));s+=uRing[i].y*(1.-.72*b)*exp(-x*x);}return min(s,1.);}
vec2 v_wind(vec2 p){if(!uWave)return vec2(0.);float d=length(p)+1e-3,s=0.;for(int i=0;i<8;i++){float x=(d-uRing[i].x)/(.45+uRing[i].x*.07);s+=uRing[i].y*exp(-x*x)*(x<0.?1.:.8);if(d<uRing[i].x)s+=uRing[i].y*.07*exp(-(uRing[i].x-d)*.25);}return p/d*s;}
float v_gtap(vec3 s){return shade_(uGS,s);}
float v_gsh(vec3 p,float r,float b){vec3 q=p+uSun*b,s=(uGM*vec4(q,1.)).xyz*.5+.5;float e=min(min(s.x,1.-s.x),min(s.y,1.-s.y));if(e<=0.||s.z>1.)return 1.;float k=r/44.,v=0.;
 v+=v_gtap(s)+v_gtap(s+vec3(.92,.38,0.)*k)+v_gtap(s+vec3(-.38,.92,0.)*k)+v_gtap(s+vec3(-.92,-.38,0.)*k)+v_gtap(s+vec3(.38,-.92,0.)*k)+v_gtap(s+vec3(.35,.35,0.)*k)+v_gtap(s+vec3(-.35,-.35,0.)*k)+v_gtap(s+vec3(-.40,.35,0.)*k);
 return mix(1.,v/8.,smoothstep(0.,.05,e));}
vec2 v_lean(vec2 g,float ph){vec2 w=v_wind(g)*1.5+normalize(g+1e-3)*v_band(g)*1.4+vec2(.83,.55)*v_breeze(g,uT)*.36;return w+.05*vec2(sin(uT*1.9+ph*31.),cos(uT*1.5+ph*23.));}
float n2(vec2 x){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}
const mat2 R2=mat2(vec2(.8,.6),vec2(-.6,.8));
vec3 D(float r,float g,float b){vec3 y=min(powabs_(vec3(r,g,b)/255.,vec3(2.2)),.985);vec3 a=2.43*y-2.51,q=.59*y-.03,c=.14*y;return(-q-sqrt(max(vec3(0.),q*q-4.*a*c)))/(2.*a);}
float lvSun(vec2 p){return uLvW.w>0.?1.-uLvW.w*textureLod(uLvD,vec2(dot(uLvR.xy,p),dot(uLvR.zw,p))*uLvW.z+uLvW.xy,0.).r:1.;}
vec3 leafPaint(vec3 c){
 float g=max(c.g,0.);
 float leaf=smoothstep(.05,.32,(g-max(c.r,.94*c.b))/max(g,.016));
 float sky=smoothstep(.065,.110,g),sun=smoothstep(.165,.240,g);
 float tone=.043+.089*sky+.139*sun+.153*smoothstep(.33,.49,g);
 float dab=clamp(tone/max(g,.016)-1.,-.16,.16);
 return c*(1.+dab*.45*leaf*smoothstep(.008,.045,g)*(1.-smoothstep(.42,.62,g)));
}
float clsun(vec3 p){return uLvW.w>0.?mix(.34,1.,lvSun(p.xz)):1.;}
#define SUNL mix(vec3(1.50,1.38,1.16),vec3(1.76,1.51,1.06),uNew)
#define SKYL mix(vec3(.40,.50,.60),vec3(.27,.40,.54),uNew)
float cloudAt(vec2 q){q=q*128.-.5;vec2 f=fract(q);q=floor(q)+.5+f*f*(3.-2.*f);return textureLod(uLvD,q/128.,0.).r;}
float cloudOver(vec2 q){float a=cloudAt(q*4.3),b=cloudAt(q*5.9+vec2(.37,.21)),c=cloudAt(q*3.4+vec2(.71,.58));return smoothstep(.06,.50,1.-(1.-a)*(1.-b)*(1.-c));}
vec4 dapR(vec2 p){vec4 q=fract(p.xyxy*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
vec3 dapW(vec3 x){x=abs(fract(x)*2.-1.);return x*x*(6.-4.*x)-1.;}
float dapple(vec3 p,float away){
 if(away>85.)return .12+.72*smoothstep(.27,.62,n2(p.xz*.47));
 vec2 s=normalize(uSun.xz),g=p.xz-uSun.xz/max(uSun.y,.25)*max(p.y,0.);float e=clamp(uSun.y,.45,1.);
 vec2 h=vec2(dot(g,s)*e,dot(g,vec2(-s.y,s.x)));
 float thin=.68*n2(h*.47+3.+uAirT*vec2(.0045,.003))+.32*n2(h*1.25+17.-uAirT*vec2(.010,-.007));thin=smoothstep(.27,.62,thin);h+=.05*(n2(h*7.)-.5)*vec2(1.,-.8);
 float dark=1.,c=.62,blur=.0011*away;
 
 for(int k=0;k<3;k++){float seen=1.-smoothstep(float(11*(4-k)-6),float(11*(4-k)),away);if(k>0&&seen<=0.)break;vec2 q=h/c+float(k)*13.7,b=floor(q-.5);
  for(int i=0;i<4;i++){vec2 id=b+vec2(float(i&1),float(i>>1));vec4 r=dapR(id+float(k)*57.+300.);
   vec3 w3=dapW(uAirT*(vec3(.030,.026,.023)+.034*r.yxz)+r.xyw*5.);
   float u=r.z,R=(.17+.36*u)*(.58+.62*thin)*(1.+.10*w3.z),d=length(q-id-.5-(r.xy-.5+.10*w3.xy)*.62),w=.24*R+.02+blur/c;
   dark*=1.-(k>0?seen:1.)*smoothstep(R+w,R-w,d)*(.66+.34*r.w)*smoothstep(-.10,.10,.16+.95*thin-u);}
  c*=.60;}
 float v=1.-dark;v=mix(v,1.,.75*smoothstep(.78,1.,thin));
 return mix(v,.12+.72*thin,smoothstep(34.,85.,away));}
vec3 haze(vec3 c,vec3 p){float d=length(p-uEye);vec2 a=p.xz;vec3 base=leafPaint(c),was=base;
 if(uNew>0.){
  float away=length(p-uEye),soft=smoothstep(14.,70.,away),lane=1.-smoothstep(12.,63.,abs(p.z)),low=(1.-uCrown)*(1.-lane*smoothstep(.45,2.2,abs(p.y)));
  float fleck=lane>0.&&low>0.?dapple(p,away):0.;
  
  float ribbon=1.;if(uLvW.w>0.)ribbon=1.-cloudOver((vec2(dot(uLvR.xy,a),dot(uLvR.zw,a))*uLvW.z+uLvW.xy)+uAirT*vec2(.00572,.00145));
  ribbon=mix(ribbon,.34+.66*ribbon,lane);
  float gold=mix(ribbon,fleck*mix(.22,1.,ribbon),lane);
  float leaf=smoothstep(.02,.21,(base.g-base.r)/max(.025,base.g))*(1.-smoothstep(.76,1.,base.b/max(base.g,.025)));
  vec3 over=mix(vec3(.47,.57,.68),vec3(1.),ribbon),dusk=mix(vec3(.47,.57,.68),mix(vec3(.56,.56,.66),vec3(.44,.60,.64),leaf)*mix(.84,1.,ribbon),lane),noon=mix(vec3(1.10,1.04,.90),mix(vec3(1.56,1.44,1.20),vec3(1.38,1.28,.98),leaf),lane);
  base=mix(base,vec3(dot(base,vec3(.3,.6,.1)))*vec3(1.04,.98,.98),.36*(1.-gold)*(1.-leaf)*lane*low*smoothstep(.55,.25,(base.r-base.b)/max(base.r,.02)));
  base*=mix(vec3(1.),mix(dusk,noon,gold),low);
  base=mix(base,base*vec3(.62,.86,.80),leaf*(1.-gold)*low);
  base+=vec3(.050,.036,.010)*gold*leaf*low*smoothstep(.04,.23,base.g);
  
  float clump=smoothstep(.50,.62,.6*n2(vec2(a.x+a.y,p.y)*.62)+.4*n2(vec2(a.x-a.y,p.y)*1.7+5.));
  base*=mix(vec3(1.),mix(vec3(.55,.70,.76),mix(vec3(1.14,1.10,.96),vec3(1.36,1.27,.96),lane),clump),(1.-low)*leaf);
  base*=mix(over,vec3(1.),low);
  base=mix(was,base,uNew);}
 return mix(D(52.,136.,198.),base,exp(-d*.00042-.0000014*d*d));}
vec3 magicOn(vec3 p,float k){vec3 q=p-vec3(uHer.x,p.y,uHer.z);return vec3(1.,.70,.30)*uMagic*exp(-dot(q,q)/1.4)*k;}
varying vec3 lit_;
vec3 paint_(vec3 vP_p,vec3 vN_p,vec3 vL_p,vec3 vC_p,vec2 vK_p){vec4 oC=vec4(0.);vec4 oV=vec4(0.);
vec3 v=normalize(vP_p-uEye),n=normalize(vN_p);if(dot(n,v)>0.)n=-n;float t=vK_p.x,k=vC_p.y;
 
 vec3 a=mix(D(54.,104.,38.),D(150.,176.,58.),vC_p.x);a=mix(a,D(104.,150.,84.),smoothstep(.75,1.,fract(vC_p.x*7.3))*.5);a*=mix(.55,1.18,smoothstep(0.,.9,t));
 if(k>.5&&k<1.5)a=mix(D(150.,132.,70.),D(214.,190.,116.),t)*.9;if(k>1.5&&k<2.5)a=mix(a,D(196.,176.,92.),smoothstep(.55,1.,t)*.8);if(k>2.5)a=t>.78?mix(D(176.,142.,96.),D(214.,184.,128.),fract(vC_p.x*9.)):mix(D(96.,124.,54.),D(178.,166.,92.),t);
 float ao=mix(.10,1.,smoothstep(.0,.75,t+vK_p.y*.55)),nl=dot(n,uSun),mu=max(dot(v,uSun),0.),sh=vL_p.x*mix(.35,1.,smoothstep(.0,.6,t+vK_p.y*.4));if(uLvW.w>0.)sh*=clsun(vP_p);
 vec3 c=a*(SUNL*(.34+.66*abs(nl))*.98*sh+SKYL*vec3(.62,.86,.92)*(.42+.40*n.y+.25*t)*ao);
 
 c+=a*vec3(1.35,1.55,.35)*sh*powabs_(max(-dot(n,uSun)*.5+.5,0.),2.)*(.35+1.1*powabs_(mu,3.))*smoothstep(.15,.9,t);vec3 h=normalize(uSun-v);c+=vec3(.95,.98,.85)*powabs_(max(dot(n,h),0.),26.)*.20*sh*t;
 
 
 float seed=fract(vC_p.x*21.77+vK_p.y*4.2),tuft=smoothstep(.56,.66,n2(vP_p.xz*vec2(1.2,2.1)+.37));
 float tip=smoothstep(.58+.20*seed,.71+.20*seed,t)*smoothstep(.55,.82,seed+tuft*.32);
 c*=mix(vec3(.73,.89,.98),vec3(1.12,1.04,.90),smoothstep(.32,.52,sh*.6+t*.4));
 c=mix(c,D(223.,193.,87.)*(.15+.88*sh),tip*.70*(1.-smoothstep(10.,30.,length(vP_p-uEye))));
 c=mix(c,D(232.,238.,200.)*(.55+.45*sh),vC_p.z*t*.55);c+=magicOn(vP_p,.30*(.15+.85*t))+vec3(1.,.70,.30)*uMagic*vC_p.z*t*.22;
 oC=vec4(haze(c,vP_p),1.);
return oC.rgb;}
void vertex(){vec3 vP;vec3 vN;vec3 vL;vec3 vC;vec2 vK;mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec2 aB=vec2(CUSTOM0.x,CUSTOM0.y);vec4 iP=vec4(MODEL_MATRIX[0][0],MODEL_MATRIX[1][0],MODEL_MATRIX[2][0],MODEL_MATRIX[3][0]);vec4 iQ=vec4(MODEL_MATRIX[0][1],MODEL_MATRIX[1][1],MODEL_MATRIX[2][1],MODEL_MATRIX[3][1]);vec2 iR=vec2(MODEL_MATRIX[0][2],MODEL_MATRIX[1][2]);vec4 iW=vec4(v_lean(iP.xz,iQ.y),v_band(iP.xz),v_wake(iP.xz));
float t=aB.y,H=iP.w*(uFade>0.?smoothstep(uFade,uFade*.66,distance(iP.xyz,uEye)):1.),a=iQ.x;vec2 dir=vec2(cos(a),sin(a)),side=vec2(-dir.y,dir.x);
 vec2 L=dir*(.20+1.05*iQ.y*iQ.y)+iW.xy*(.55+1.2*min(H,.6));float l=length(L),bl=min(l,1.55);L*=bl/max(l,1e-4);
 
 float th=bl*t*1.05,s=t*H;vec2 h=L/max(bl,1e-4)*(1.-cos(th))/max(bl*1.05,.05)*H;float y=sin(th)/max(bl*1.05,.05)*H;
 vec3 p=vec3(iP.x+h.x,iP.y+y,iP.z+h.y);float ds=length(uEye-p),w=max(iR.x*(.75+.5*iQ.z),ds*.00052)*(iQ.w>2.5?(t>.80?1.9*sin(3.1416*clamp((t-.78)/.23,0.,1.))+.25:.30):powabs_(max(1.-t,0.),.55)*(.62+.38*smoothstep(0.,.25,t)));
 
 
 w*=mix(1.54+.65*iQ.y,1.08,smoothstep(6.,25.,ds));
 w*=inversesqrt(clamp(uThinOut.x/max(ds,.1),uThinOut.y,1.));p.xz+=side*aB.x*w;vec3 T_=normalize(vec3(L.x*sin(th),cos(th)*max(bl,.2),L.y*sin(th))),sd=vec3(side.x,0.,side.y);vN=normalize(cross(sd,T_)+sd*aB.x*.55);
 vP=p;vC=vec3(iQ.z,iQ.w,iW.z);vK=vec2(t,iR.y);float hs=v_herShade(p.xz,uHer,uSun)*smoothstep(.9,.1,0.);vL=vec3(MODEL_MATRIX[2][2]*(1.-.75*hs)*(1.-.45*iW.w),hs,0.);POSITION=VP_*vec4(p,1.);

lit_=paint_(vP,vN,vL,vC,vK);
}
void fragment(){ALBEDO=lit_;}
