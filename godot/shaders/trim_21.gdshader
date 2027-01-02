// made by tools/convert.mjs from the painter "trim" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
uniform mat4 uVP;
uniform mat4 uPVP;
uniform mat4 uCamM;
uniform vec3 uEye;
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
uniform float uTrn;
uniform sampler2D uDap : filter_linear,repeat_disable;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec3 vP;
varying vec3 vN;
varying vec3 vA;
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
float dappleNear(vec3 p,float away){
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
float dapple(vec3 p,float away){if(away<9.)return dappleNear(p,away);vec2 s=normalize(uSun.xz),g=p.xz-uSun.xz/max(uSun.y,.25)*max(p.y,0.);vec2 h=vec2(dot(g,s)*clamp(uSun.y,.45,1.),dot(g,vec2(-s.y,s.x)));vec3 m=textureLod(uDap,h/140.+.5,0.).rgb;return mix(mix(m.r,m.g,smoothstep(10.,26.,away)),m.b,smoothstep(34.,85.,away));}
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
float hgt(vec3 p,float px){float a=smoothstep(.5,.12,px),b=smoothstep(.12,.03,px);vec3 q=p*vec3(1.,2.4,1.);if(uTrn>0.)return .16*(n2(q.xz*1.7+q.y*1.3)-.5)*smoothstep(.34,.10,px)+.10*(n2(q.xy*3.9+q.z*2.1)-.5)*smoothstep(.15,.045,px)+.045*(n2(q.zy*9.7+q.x*5.)-.5)*smoothstep(.06,.018,px)+.018*(n2(q.xz*27.+q.y*19.)-.5)*smoothstep(.02,.006,px);return .16*(n2(q.xz*1.7+q.y*1.3)-.5)+.10*(n2(q.xy*3.9+q.z*2.1)-.5)*a+.045*(n2(q.zy*9.7+q.x*5.)-.5)*a+.018*(n2(q.xz*27.+q.y*19.)-.5)*b;}
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec3 aP=vec3(CUSTOM0.x,CUSTOM0.y,CUSTOM0.z);vec3 aN=vec3(CUSTOM0.w,CUSTOM1.x,CUSTOM1.y);vec3 aA=vec3(CUSTOM1.z,CUSTOM1.w,CUSTOM2.x);
vP=aP;vN=aN;vA=aA;POSITION=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(aP,1.))));
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
vec3 n=normalize(vN),v=normalize(uEye-vP);float ds=length(uEye-vP),px=fwidth(vP.x)+fwidth(vP.y)+fwidth(vP.z),h=hgt(vP,px);vec3 sx=dFdx(vP),sy=dFdy(vP),r1=cross(sy,n),r2=cross(n,sx);float dt=dot(sx,r1);vec3 gd=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2);n=normalize(abs(dt)*n-gd*1.5+n*1e-9);
 
 float a=n2(vP.xz*1.3+vP.y*1.7+vA.y*40.),b=n2(vP.xy*4.1+vP.z*3.),c1=n2(vec2(dot(vP.xz,vec2(.7,.7))*6.,vP.y*1.1)),jo=smoothstep(.07,.015,abs(n2(vP.xz*1.1+vP.y*2.3+vA.y*17.)-.5));
 vec3 c=mix(vec3(150.,146.,136.),vec3(206.,198.,178.),a);c=mix(c,vec3(112.,112.,112.),.45*smoothstep(.55,.85,c1)*(1.-.5*n.y));c*=.78+.40*b;c*=1.-.5*jo;
 c=mix(c,vec3(196.,164.,78.),.75*smoothstep(.70,.80,n2(vP.xz*5.3+vP.y*4.+9.))*smoothstep(.2,.05,px));c=mix(c,vec3(226.,226.,214.),.6*smoothstep(.72,.82,n2(vP.zy*6.7+vP.x*5.+3.))*smoothstep(.2,.05,px));
 float mo=smoothstep(.45,.80,n.y*.75+.55*n2(vP.xz*2.3+5.)-.12)*smoothstep(.40,.62,n2(vP.xz*.9+vA.y*9.)+.12*vA.z),ft=smoothstep(.34,.02,vA.x+.30*(b-.5));vec3 g=mix(vec3(66.,96.,34.),vec3(134.,150.,62.),b);c=mix(c,g,max(.85*mo,.70*ft));
 float cl=clsun(vP),ao=mix(.42,1.,smoothstep(-.05,.55,vA.x))*(1.-.35*jo);vec3 bn=vec3(.10,.15,.05)*max(.5-.6*n.y,0.);
 vec3 col=D(c.r,c.g,c.b)*(SKYL*(.60+.40*n.y)*ao+SUNL*cl*max(dot(n,uSun),0.)*mix(.6,1.,ao)+bn);oC=vec4(haze(col,vP),1.);
ALBEDO=oC.rgb;
}
