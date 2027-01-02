// made by tools/convert.mjs from the painter "pstone" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
uniform mat4 uVP;
uniform vec3 uEye;
uniform vec3 uSun;
uniform float uFr;
uniform sampler2D uGS : filter_nearest,repeat_disable;
uniform mat4 uGM;
uniform mat4 uPVP;
uniform mat4 uCamM;
uniform vec3 uPEye;
uniform float uF;
uniform float uAsp;
uniform float uT;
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
uniform vec3 uHer;
uniform float uMagic;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec3 vP;
varying vec3 vN;
varying vec3 vO;
varying vec3 vK;
vec3 v_tn(vec4 iQ,vec3 p){float c=cos(iQ.x),s=sin(iQ.x);p=vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);float a=(iQ.y-.5)*1.1;c=cos(a);s=sin(a);return vec3(c*p.x-s*p.y,s*p.x+c*p.y,p.z);}
float n3(vec3 x){vec3 i=floor(x),f=x-i;f=f*f*(3.-2.*f);vec2 r=textureLod(uNz,(i.xy+vec2(37.,91.)*i.z+f.xy+.5)/256.,0.).rg;return mix(r.x,r.y,f.z);}
float n2(vec2 x){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}
const mat2 R2=mat2(vec2(.8,.6),vec2(-.6,.8));
vec3 D(float r,float g,float b){vec3 y=min(powabs_(vec3(r,g,b)/255.,vec3(2.2)),.985);vec3 a=2.43*y-2.51,q=.59*y-.03,c=.14*y;return(-q-sqrt(max(vec3(0.),q*q-4.*a*c)))/(2.*a);}
vec3 leafPaint(vec3 c){
 float g=max(c.g,0.);
 float leaf=smoothstep(.05,.32,(g-max(c.r,.94*c.b))/max(g,.016));
 float sky=smoothstep(.065,.110,g),sun=smoothstep(.165,.240,g);
 float tone=.043+.089*sky+.139*sun+.153*smoothstep(.33,.49,g);
 float dab=clamp(tone/max(g,.016)-1.,-.16,.16);
 return c*(1.+dab*.45*leaf*smoothstep(.008,.045,g)*(1.-smoothstep(.42,.62,g)));
}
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
vec3 magicOn(vec3 p,float k){vec3 q=p-vec3(uHer.x,p.y,uHer.z);return vec3(1.,.70,.30)*uMagic*exp(-dot(q,q)/1.4)*k;}
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec3 aP=vec3(CUSTOM0.x,CUSTOM0.y,CUSTOM0.z);vec3 aN=vec3(CUSTOM0.w,CUSTOM1.x,CUSTOM1.y);vec4 iP=vec4(MODEL_MATRIX[0][0],MODEL_MATRIX[1][0],MODEL_MATRIX[2][0],MODEL_MATRIX[3][0]);vec4 iQ=vec4(MODEL_MATRIX[0][1],MODEL_MATRIX[1][1],MODEL_MATRIX[2][1],MODEL_MATRIX[3][1]);
vec3 p=v_tn(iQ,aP)*iP.w;float b=max(uFr-7705.,0.),k=step(.72,iQ.w);
 float t=b/30.;vec2 o=normalize(iP.xz+1e-3);vec3 fl=vec3(o.x,0.,o.y)*t*(3.+7.*iQ.w)+vec3(0.,max(t*(2.5+4.*iQ.z)-4.9*t*t,0.),0.);p+=iP.xyz+fl*k;vP=p;vN=normalize(v_tn(iQ,aN));vO=aP*(2.+iQ.z*3.)+iQ.z*31.;vK=vec3(iQ.z,clamp(aP.y*.75+.62,0.,1.),1.);POSITION=VP_*vec4(p,1.);
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
vec3 v=normalize(vP-uEye),n=normalize(vN);float ds=length(vP-uEye),fn=smoothstep(9.,2.5,ds),a=n3(vO*2.1),b=mix(.5,n3(vO*7.),fn),c_=mix(.5,n3(vO*21.),fn),tn=vK.x;
 vec3 q=tn<.30?vec3(162.,152.,138.):tn<.55?vec3(146.,124.,102.):tn<.68?vec3(122.,120.,120.):tn<.90?vec3(184.,164.,138.):vec3(212.,204.,190.);vec3 c=q*(.70+.26*a+.24*b+.18*c_);
 c=mix(c,vec3(206.,202.,190.),smoothstep(.03,.0,abs(fract(vO.x*.35+vO.y*.6+.3*a)-.5))*.5*step(.6,fract(tn*13.)));                     
 c=mix(c,vec3(168.,170.,132.),smoothstep(.60,.70,n3(vO*1.7+9.))*.55*step(.35,fract(tn*7.))*max(n.y,0.));                                  
 c=mix(vec3(120.,95.,70.),c,smoothstep(.10,.55,vK.y+.25*(b-.5)));                                                                          
 float nl=max(dot(n,uSun),0.)*gsh(vP+n*.01,.03,.03),ao=smoothstep(-.1,.75,vK.y);vec3 col=D(c.r,c.g,c.b)*(SUNL*1.05*nl+SKYL*(.62+.38*n.y)*ao+vec3(.44,.35,.25)*(.62-.38*n.y)*mix(.5,1.,ao));
 col+=vec3(1.4,1.35,1.2)*powabs_(max(dot(n,normalize(uSun-v)),0.),22.)*.05*nl;col+=magicOn(vP,.25);oC=vec4(haze(col,vP),1.);
ALBEDO=oC.rgb;
}
