// made by tools/convert.mjs from the painter "gleaf" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform,alpha_to_coverage;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
uniform mat4 uVP;
uniform float uSunEye;
uniform float uHy;
uniform vec3 uEye;
uniform float uT;
uniform vec3 uSun;
uniform vec2 uRing[8];
uniform vec4 uIdle;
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
uniform sampler2D uTu : filter_linear_mipmap,repeat_disable;
uniform vec3 uTc[4];
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec3 vP;
varying vec3 vN;
varying vec3 vX;
varying vec3 vA;
varying vec3 vV;
varying vec2 vQ;
varying vec4 vK;
float v_tk(float a){return floor(a*uIdle.z+.5)*uIdle.x;}
float v_breezeF(vec2 p,float t){float late=sin(dot(floor(p*2.3),vec2(12.9,78.2)))*.45;float w=dot(p,vec2(.55,.34))-t*2.1+1.9*sin(p.x*.23-p.y*.17)+late;
 float g=.5+.5*sin(w);return g*g*(.55+.45*sin(dot(p,vec2(-.13,.19))+t*.47))+.18*(.5+.5*sin(w*2.7+1.3));}
float v_breezeI(vec2 p,float t){float late=sin(dot(floor(p*2.3),vec2(12.9,78.2)))*.45;float w=dot(p,vec2(.55,.34))-t*2.1+1.9*sin(p.x*.23-p.y*.17)+late;
 float g=.5+.5*sin(w-v_tk(2.1));return g*g*(.55+.45*sin(dot(p,vec2(-.13,.19))+t*.47+v_tk(.47)))+.18*(.5+.5*sin(w*2.7+1.3-v_tk(5.67)));}
float v_breeze(vec2 p,float t){return uIdle.y>0.?mix(v_breezeF(p,t),1.3*v_breezeI(p,t),uIdle.y):v_breezeF(p,t);}
float v_band(vec2 p){if(!uWave)return 0.;float d=length(p),s=0.;for(int i=0;i<8;i++){float b=i==6?1.:0.,x=(d-uRing[i].x)/(.22+uRing[i].x*.035+b*(.6+uRing[i].x*.08));s+=uRing[i].y*(1.-.72*b)*exp(-x*x);}return min(s,1.);}
vec2 v_wind(vec2 p){if(!uWave)return vec2(0.);float d=length(p)+1e-3,s=0.;for(int i=0;i<8;i++){float x=(d-uRing[i].x)/(.45+uRing[i].x*.07);s+=uRing[i].y*exp(-x*x)*(x<0.?1.:.8);if(d<uRing[i].x)s+=uRing[i].y*.07*exp(-(uRing[i].x-d)*.25);}return p/d*s;}
float v_gtap(vec3 s){return shade_(uGS,s);}
float v_gsh(vec3 p,float r,float b){vec3 q=p+uSun*b,s=(uGM*vec4(q,1.)).xyz*.5+.5;float e=min(min(s.x,1.-s.x),min(s.y,1.-s.y));if(e<=0.||s.z>1.)return 1.;float k=r/44.,v=0.;
 v+=v_gtap(s)+v_gtap(s+vec3(.92,.38,0.)*k)+v_gtap(s+vec3(-.38,.92,0.)*k)+v_gtap(s+vec3(-.92,-.38,0.)*k)+v_gtap(s+vec3(.38,-.92,0.)*k)+v_gtap(s+vec3(.35,.35,0.)*k)+v_gtap(s+vec3(-.35,-.35,0.)*k)+v_gtap(s+vec3(-.40,.35,0.)*k);
 return mix(1.,v/8.,smoothstep(0.,.05,e));}
float v_tsin(float a,float b){return mix(sin(uT*a+b),sin(uT*a+b+v_tk(a)),uIdle.y);}
float v_tcos(float a,float b){return mix(cos(uT*a+b),cos(uT*a+b+v_tk(a)),uIdle.y);}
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
float gtap(vec3 s){return shade_(uGS,s);}
float gsh(vec3 p,float r,float b){vec3 q=p+uSun*b,s=(uGM*vec4(q,1.)).xyz*.5+.5;float e=min(min(s.x,1.-s.x),min(s.y,1.-s.y));if(e<=0.||s.z>1.)return 1.;float k=r/44.,v=0.;
 v+=gtap(s)+gtap(s+vec3(.92,.38,0.)*k)+gtap(s+vec3(-.38,.92,0.)*k)+gtap(s+vec3(-.92,-.38,0.)*k)+gtap(s+vec3(.38,-.92,0.)*k)+gtap(s+vec3(.35,.35,0.)*k)+gtap(s+vec3(-.35,-.35,0.)*k)+gtap(s+vec3(-.40,.35,0.)*k);
 return mix(1.,v/8.,smoothstep(0.,.05,e));}
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec2 aB=vec2(CUSTOM0.x,CUSTOM0.y);vec4 iP=vec4(MODEL_MATRIX[0][0],MODEL_MATRIX[1][0],MODEL_MATRIX[2][0],MODEL_MATRIX[3][0]);vec4 iD=vec4(MODEL_MATRIX[0][1],MODEL_MATRIX[1][1],MODEL_MATRIX[2][1],MODEL_MATRIX[3][1]);vec4 iN=vec4(MODEL_MATRIX[0][2],MODEL_MATRIX[1][2],MODEL_MATRIX[2][2],MODEL_MATRIX[3][2]);float iS=(COLOR.r);
vec3 c=iP.xyz;float hy=max(clamp(c.y*.22,0.,1.),uHy),ph=iN.w*37.+c.x;vec2 w=vec2(.83,.55)*(v_breeze(c.xz*.35,uT-.35)*.16-.03)+v_wind(c.xz)*.42+normalize(c.xz)*v_band(c.xz*.92)*.26;
 c.xz+=w*hy+.020*vec2((uIdle.y>0.?v_tsin(2.3,ph):sin(uT*2.3+ph)),(uIdle.y>0.?v_tcos(1.9,ph*1.3):cos(uT*1.9+ph*1.3)))*hy;c.y+=.012*(uIdle.y>0.?v_tsin(2.9,ph*1.7):sin(uT*2.9+ph*1.7))*hy;
 vec3 v=uSunEye>.5?uSun:normalize(uEye-c),d=normalize(iD.xyz+vec3(w.x,0.,w.y)*.5+.10*vec3((uIdle.y>0.?v_tsin(3.1,ph):sin(uT*3.1+ph)),(uIdle.y>0.?v_tcos(2.6,ph):cos(uT*2.6+ph)),(uIdle.y>0.?v_tsin(2.2,ph*2.):sin(uT*2.2+ph*2.))));
 vX=normalize(cross(d,v)+vec3(1e-4,0.,0.));vA=d;vV=v;vec3 a=d-v*dot(d,v);float la=length(a);a=la>.05?a/la:normalize(cross(v,vX));float l=iP.w,g=mix(.62,1.,la);vec2 o=aB*.5+.5;
 vec3 p=c+vX*(o.x-.5)*1.30*l+a*(o.y*1.94-.62)*l*g+v*l*.12;vA=a;float cell=floor(iD.w);vQ=vec2((cell+o.x*.976+.012)/8.,mix(.008,.992,o.y));vP=p;vN=normalize(iN.xyz);
 
 vK=vec4(uSunEye>.5?1.:.55*v_gsh(c+vN*.18,.22,.42)+.45*v_gsh(p,.10,.16),fract(iD.w),iN.w,iS);POSITION=VP_*vec4(p,1.);
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
vec4 s=texture(uTu,vQ,-.7);float al=clamp((s.a-.46)/max(fwidth(s.a),.12)+.5,0.,1.);if(al<.06)discard;s.rgb/=max(s.a,.06);float ds=length(uEye-vP),far=smoothstep(8.,26.,ds);
 vec3 v=normalize(vV);vec2 t=(s.rg*2.-1.)*mix(1.12,.80,far);vec3 lf=normalize(vX*t.x+vA*t.y+v*sqrt(max(1.-dot(t,t),.08))),n=normalize(lf+vN*mix(.45,.80,far));float ao=vK.y,tw=step(s.b,.20),bl=step(6.5,floor(vQ.x*8.))*step(.92,s.b);
 float sh=mix(vK.x,gsh(vP+vN*.05+v*.02,.045,.07),.60*(1.-far));if(uLvW.w>0.)sh*=clsun(vP);float nl=dot(n,uSun),nc=dot(vN,uSun);
  {vec2 m_=abs((uGM*vec4(vP,1.)).xy);float out_=smoothstep(.88,1.02,max(m_.x,m_.y));sh*=mix(1.,mix(.22,.95,smoothstep(-.10,.75,nc+.5*(ao-.6)+.5*(vK.z-.5))),out_);}
 float mu=max(dot(-v,uSun),0.),tn=vK.z;
 
 float q=s.b*s.b;vec3 a=mix(D(50.,96.,38.),D(106.,140.,46.),tn)*(.34+1.08*q),tr=mix(D(124.,172.,30.),D(196.,206.,56.),tn)*(.40+.90*q);
 float df=max(nl,0.)*smoothstep(-.35,.25,nc),th=max(-nl,0.)*.75+.25*smoothstep(.2,-.6,nl),dp=mix(.34,1.,smoothstep(.04,.50,ao));
 vec3 sky=SKYL*(.55+.60*n.y*(1.-.4*far))*mix(.17,1.18,ao*ao*.4+ao*.6)*vec3(.92,1.,.98),bn=vec3(.20,.30,.08)*(.62-.45*n.y)*mix(.45,1.,ao);
 vec3 c=a*(SUNL*1.16*df*sh*dp+sky*1.10+bn)+tr*SUNL*(th*(.62+1.10*powabs_(mu,3.))*mix(.13,1.,sh)*dp*.80+.050*ao+.022);
 float fr=powabs_(1.-max(dot(n,v),0.),5.);vec3 hv=normalize(v+uSun);c+=(SKYL*.9*(.045+.35*fr)*max(n.y*.5+.5,0.)*ao+vec3(1.9,1.8,1.55)*powabs_(max(dot(n,hv),0.),26.)*.10*sh*dp)*(1.-.6*far);
 
 
 float canopy=sh*(.55+.45*max(nc,0.))*.78+s.b*.22;
 float glint=smoothstep(.63,.73,canopy+.14*(vK.z-.5));
 c*=mix(vec3(.66,.86,1.11),vec3(1.18,1.06,.94),smoothstep(.29,.40,canopy));
 c=mix(c,D(216.,212.,111.)*(.65+.35*q),glint*.66);
 if(tw>.5)c=D(92.,78.,58.)*(SUNL*max(nl,0.)*sh*.8+sky);if(bl>.5)c=D(238.,232.,220.)*(SUNL*(.35+.65*max(nl,0.))*sh+sky*1.1);
 c*=mix(1.,vK.w,.7);oC=vec4(haze(c,vP),al);
ALBEDO=oC.rgb;ALPHA=oC.a;ALPHA_SCISSOR_THRESHOLD=.35;ALPHA_ANTIALIASING_EDGE=.30;ALPHA_TEXTURE_COORDINATE=vec2(0.);
}
