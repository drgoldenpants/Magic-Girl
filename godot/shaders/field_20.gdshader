// made by tools/convert.mjs from the painter "field" of the browser game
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
uniform float uF;
uniform vec2 uRes;
uniform vec2 uBl;
instance uniform vec4 uTile;
uniform vec4 uReach;
uniform vec4 uFm;
uniform sampler2D uFh : filter_linear,repeat_disable;
uniform vec2 uRing[8];
uniform vec3 uHer;
uniform vec3 uSun;
uniform mat4 uPVP;
uniform mat4 uCamM;
uniform vec3 uPEye;
uniform float uAsp;
uniform float uCloudY;
uniform vec2 uDoor;
uniform sampler2D uLvD : filter_linear,repeat_enable;
uniform vec4 uLvW;
uniform vec4 uLvR;
uniform vec3 uFogSun;
uniform float uNew;
uniform float uCrown;
uniform float uAirT;
uniform sampler2D uDap : filter_linear,repeat_disable;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec3 vP;
varying vec4 vC;
varying float vH;
varying float vS;
float v_breeze(vec2 p,float t){float late=sin(dot(floor(p*2.3),vec2(12.9,78.2)))*.45;float w=dot(p,vec2(.55,.34))-t*2.1+1.9*sin(p.x*.23-p.y*.17)+late;
 float g=.5+.5*sin(w);return g*g*(.55+.45*sin(dot(p,vec2(-.13,.19))+t*.47))+.18*(.5+.5*sin(w*2.7+1.3));}
float v_herShade(vec2 g,vec3 her,vec3 sun){vec2 sd=normalize(sun.xz),r=g-her.xz;float u=dot(r,-sd),v=r.x*sd.y-r.y*sd.x;if(u<0.)return 0.;float h=u*max(sun.y/length(sun.xz),.30),soft=.06+u*.012;
 float body=smoothstep(her.y-.24-soft,her.y-.24+soft,h)*smoothstep(her.y+.98+soft,her.y+.98-soft,h),w=mix(.34,.15,smoothstep(her.y+.3,her.y+.85,h));
 float stick=smoothstep(her.y-.04-soft,her.y-.04+soft,h)*smoothstep(her.y+.10+soft,her.y+.10-soft,h)*smoothstep(.62,.45,abs(v));
 return max(body*smoothstep(w+soft*2.,w-soft*2.,abs(v)),stick)*smoothstep(30.,9.,u)*smoothstep(3.5,.9,her.y);}
float v_wake(vec2 p){if(!uWave)return 0.;float d=length(p),s=0.;for(int i=0;i<8;i++){float w=.22+uRing[i].x*.035,x=(d-uRing[i].x+w*1.9)/(w*1.3);s+=uRing[i].y*exp(-x*x)*step(.3,uRing[i].x);}return min(s,1.);}
float v_band(vec2 p){if(!uWave)return 0.;float d=length(p),s=0.;for(int i=0;i<8;i++){float b=i==6?1.:0.,x=(d-uRing[i].x)/(.22+uRing[i].x*.035+b*(.6+uRing[i].x*.08));s+=uRing[i].y*(1.-.72*b)*exp(-x*x);}return min(s,1.);}
vec2 v_wind(vec2 p){if(!uWave)return vec2(0.);float d=length(p)+1e-3,s=0.;for(int i=0;i<8;i++){float x=(d-uRing[i].x)/(.45+uRing[i].x*.07);s+=uRing[i].y*exp(-x*x)*(x<0.?1.:.8);if(d<uRing[i].x)s+=uRing[i].y*.07*exp(-(uRing[i].x-d)*.25);}return p/d*s;}
float v_h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float v_vn(vec2 x){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}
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
float dapple(vec3 p,float away){vec2 s=normalize(uSun.xz),g=p.xz-uSun.xz/max(uSun.y,.25)*max(p.y,0.);vec2 h=vec2(dot(g,s)*clamp(uSun.y,.45,1.),dot(g,vec2(-s.y,s.x)));vec3 m=textureLod(uDap,h/140.+.5,0.).rgb;return mix(mix(m.r,m.g,smoothstep(10.,26.,away)),m.b,smoothstep(34.,85.,away));}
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
uniform sampler2D uWindMap : filter_linear,repeat_disable;
uniform vec2 uWindAt;
instance uniform float uWiden=1.;
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec3 aB=vec3(CUSTOM0.x,CUSTOM0.y,CUSTOM0.z);vec4 iP=vec4(MODEL_MATRIX[0][0],MODEL_MATRIX[1][0],MODEL_MATRIX[2][0],MODEL_MATRIX[3][0]);vec4 iQ=vec4(MODEL_MATRIX[0][1],MODEL_MATRIX[1][1],MODEL_MATRIX[2][1],MODEL_MATRIX[3][1]);
for(int once_=0;once_<1;once_++){int sd=int(uTile.w);vec2 r=iP.xy;if((sd&1)>0)r.x=1.-r.x;if((sd&2)>0)r=r.yx;if((sd&4)>0)r.y=1.-r.y;vec2 g=uTile.xy+r*uTile.z,m=textureLod(uFh,(g-uFm.xy)*uFm.zw,0.).xy;float d=distance(vec3(g.x,m.x,g.y),uEye),cl=v_vn(g*.55)*.55+v_vn(g*2.3+7.)*.45,dr=v_vn(g*.13+3.)*.6+v_vn(g*.37+11.)*.4;
 vec4 air_=textureLod(uWindMap,(g-uWindAt)/140.+.5,0.);float on=smoothstep(uReach.x,uReach.y,d)*(1.-smoothstep(uReach.z,uReach.w,d))*smoothstep(.30,.80,m.y+.30*(iQ.y-.5)),H=uBl.x*(.50+.95*cl)*(.62+.76*iQ.x)*on;if(H<.012){POSITION=vec4(2.,2.,2.,1.);break;}
 float t=aB.y,a=iP.z+aB.z*2.3998,q=fract(iQ.z+aB.z*.618);H*=.70+.55*q;vec2 dir=vec2(cos(a),sin(a)),sid=vec2(-dir.y,dir.x);
 vec2 bend=dir*(.18+.55*fract(q*7.3))*t*t+vec2(sin(uT*1.7+g.x*2.1+g.y),cos(uT*1.3+g.y*2.7))*.05*t*t+air_.xy*.88*t*t;float bl=min(length(bend),.96);
 vec3 p=vec3(g.x,m.x-.02,g.y)+vec3(dir.x*.55*uBl.y*aB.z+bend.x*H,t*H*sqrt(1.-bl*bl*.8),dir.y*.55*uBl.y*aB.z+bend.y*H);
 float w=uWiden*max(uBl.y*(.75+.5*iQ.w),d*.85/(uF*uRes.y*.5));p.xz+=sid*aB.x*w*(1.-t*.86);vP=p;vH=t;vC=vec4(dr,q,cl,iQ.w);vS=min(1.,v_herShade(g,uHer,uSun)+.4*air_.w);POSITION=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(p,1.))));}
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
vec3 v=normalize(vP-uEye);float mu=max(dot(v,uSun),0.),y=smoothstep(.30,.72,vC.x);
 vec3 lo=mix(vec3(34.,74.,30.),vec3(70.,102.,38.),y),hi=mix(vec3(96.,148.,52.),vec3(168.,186.,78.),y);hi=mix(hi,vec3(206.,196.,112.),step(.90,vC.y)*.75);vec3 c=mix(lo,hi,smoothstep(.05,.95,vH))*(.84+.32*vC.w);
 float cs=clsun(vP);vec3 col=D(c.r,c.g,c.b)*(SUNL*.80*(.34+.76*vH)*(1.-.6*vS)*cs+SKYL*(.50+.40*vH))+vec3(.13,.19,.03)*powabs_(mu,3.)*vH*vH*(1.-vS)*cs;oC=vec4(haze(col,vP),1.);
ALBEDO=oC.rgb;
}
