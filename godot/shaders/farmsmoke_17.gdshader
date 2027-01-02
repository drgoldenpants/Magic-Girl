// made by tools/convert.mjs from the painter "farmsmoke" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform,blend_premul_alpha,depth_draw_never;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
uniform mat4 uVP;
uniform vec3 uEye;
uniform mat4 uPVP;
uniform mat4 uCamM;
uniform vec3 uPEye;
uniform float uF;
uniform float uAsp;
uniform float uT;
uniform vec2 uRes;
uniform vec3 uSun;
uniform float uCloudY;
uniform vec2 uDoor;
uniform sampler2D uLvD : filter_linear,repeat_enable;
uniform vec4 uLvW;
uniform vec4 uLvR;
uniform vec3 uFogSun;
uniform float uNew;
uniform float uCrown;
uniform float uAirT;
uniform vec4 uIdle;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec3 vP;
varying vec2 vQ;
varying vec2 vK;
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
vec2 tround(float c){return uIdle.y>0.?uIdle.y*c*uIdle.z*vec2(cos(uIdle.x)-1.,sin(uIdle.x)):vec2(0.);}
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec3 aP=vec3(CUSTOM0.x,CUSTOM0.y,CUSTOM0.z);vec2 aQ=vec2(CUSTOM0.w,CUSTOM1.x);vec3 aR=vec3(CUSTOM1.y,CUSTOM1.z,CUSTOM1.w);
vec3 f=normalize(uEye-aP),r=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,r);vP=aP+(r*aQ.x+u*aQ.y)*aR.x;vQ=aQ;vK=aR.yz;POSITION=VP_*vec4(vP,1.);
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
float r=length(vQ),n=n2(vQ*2.3+vK.y*31.+uT*.3+tround(.3)),a=vK.x*smoothstep(1.,.25,r+(n-.5)*.7);if(a<.004)discard;vec3 c=D(222.,230.,240.);c=haze(c,vP);oC=vec4(c*a,a);
ALBEDO=oC.rgb;ALPHA=oC.a;PREMUL_ALPHA_FACTOR=1.;
}
