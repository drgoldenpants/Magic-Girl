// made by tools/convert.mjs from the painter "plitter" of the browser game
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
uniform float uT;
uniform float uFr;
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
uniform vec3 uHer;
uniform float uMagic;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec3 vP;
varying vec3 vN;
varying vec2 vQ;
varying vec4 vK;
vec2 v_wind(vec2 p){if(!uWave)return vec2(0.);float d=length(p)+1e-3,s=0.;for(int i=0;i<8;i++){float x=(d-uRing[i].x)/(.45+uRing[i].x*.07);s+=uRing[i].y*exp(-x*x)*(x<0.?1.:.8);if(d<uRing[i].x)s+=uRing[i].y*.07*exp(-(uRing[i].x-d)*.25);}return p/d*s;}
float v_gtap(vec3 s){return shade_(uGS,s);}
float v_gsh(vec3 p,float r,float b){vec3 q=p+uSun*b,s=(uGM*vec4(q,1.)).xyz*.5+.5;float e=min(min(s.x,1.-s.x),min(s.y,1.-s.y));if(e<=0.||s.z>1.)return 1.;float k=r/44.,v=0.;
 v+=v_gtap(s)+v_gtap(s+vec3(.92,.38,0.)*k)+v_gtap(s+vec3(-.38,.92,0.)*k)+v_gtap(s+vec3(-.92,-.38,0.)*k)+v_gtap(s+vec3(.38,-.92,0.)*k)+v_gtap(s+vec3(.35,.35,0.)*k)+v_gtap(s+vec3(-.35,-.35,0.)*k)+v_gtap(s+vec3(-.40,.35,0.)*k);
 return mix(1.,v/8.,smoothstep(0.,.05,e));}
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
vec3 magicOn(vec3 p,float k){vec3 q=p-vec3(uHer.x,p.y,uHer.z);return vec3(1.,.70,.30)*uMagic*exp(-dot(q,q)/1.4)*k;}
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec2 aB=vec2(CUSTOM0.x,CUSTOM0.y);vec4 iP=vec4(MODEL_MATRIX[0][0],MODEL_MATRIX[1][0],MODEL_MATRIX[2][0],MODEL_MATRIX[3][0]);vec4 iQ=vec4(MODEL_MATRIX[0][1],MODEL_MATRIX[1][1],MODEL_MATRIX[2][1],MODEL_MATRIX[3][1]);vec4 iR=vec4(MODEL_MATRIX[0][2],MODEL_MATRIX[1][2],MODEL_MATRIX[2][2],MODEL_MATRIX[3][2]);
float k=iR.x,L=iP.w,a=iQ.x,ds=length(uEye-iP.xyz),lift=min(length(v_wind(iP.xz)),1.2);vec2 b=aB;float w=k<.5?L*.36*powabs_(max(sin(3.1416*powabs_(clamp(b.y*.96+.02,0.,1.),.8)),0.),.75):max(k<1.5?.0016:.0026,ds*.0007);
 
 float cu=iQ.y,x=b.x*w,z=(b.y-.5)*L;vec3 p=k<.5?vec3(x,(b.x*b.x*w*.55+b.y*b.y*L*.30)*cu+.0025,z):vec3(x,.0028+.004*cu*sin(b.y*3.1),z+0.);if(k>.5)p.x+=.012*cu*sin(b.y*4.+iQ.z*6.)*step(1.5,k);
 vec3 n=k<.5?normalize(vec3(-b.x*.9*cu,1.,-b.y*.55*cu)):vec3(b.x*.7,.7,0.);
 float tl=iQ.z*.5-.25+lift*(.9*sin(uT*17.+iQ.w*40.)*.5+.55)*step(k,1.5);float c=cos(tl),s=sin(tl);p=vec3(p.x,c*p.y-s*p.z*sign(1.)+abs(s)*L*.5,s*p.y+c*p.z);n=vec3(n.x,c*n.y-s*n.z,s*n.y+c*n.z);c=cos(a);s=sin(a);p=vec3(c*p.x+s*p.z,p.y,c*p.z-s*p.x);n=vec3(c*n.x+s*n.z,n.y,c*n.z-s*n.x);
 float t=max(uFr-7705.,0.)/30.;vec2 o=normalize(iP.xz+1e-3);p+=iP.xyz+vec3(o.x,0.,o.y)*(5.+6.*iQ.w)*(1.-exp(-t*2.2))+vec3(0.,(1.6+2.6*iQ.z)*(1.-exp(-t*3.))-1.1*t*t*.35,0.);vP=p;vN=n;vQ=b;vK=vec4(k,iR.y,iR.z,v_gsh(p+vec3(0.,.01,0.),.04,.03));POSITION=VP_*vec4(p,1.);
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
vec3 v=normalize(vP-uEye),n=normalize(vN);float side=dot(n,v)>0.?-1.:1.;n*=side;float t=vK.y,ds=length(vP-uEye);vec3 c;
 if(vK.x<.5){c=t<.34?mix(vec3(150.,104.,54.),vec3(186.,142.,74.),vK.z):t<.60?mix(vec3(108.,72.,44.),vec3(140.,100.,62.),vK.z):t<.84?mix(vec3(196.,164.,72.),vec3(168.,150.,64.),vK.z):vec3(120.,140.,60.);
  float vn=smoothstep(.10,.0,abs(vQ.x)),sv=smoothstep(.16,.02,abs(fract((vQ.y-abs(vQ.x)*.22)*7.)-.5));c*=1.-.22*sv*(1.-vn)*smoothstep(5.,2.,ds)+.18*vn;c*=.80+.35*n2(vQ*vec2(3.,7.)+t*40.);c=mix(c,vec3(84.,56.,38.),smoothstep(.55,1.,abs(vQ.x)+.4*(n2(vQ*6.+t*9.)-.5))*.6);}
 else if(vK.x<1.5)c=mix(vec3(196.,166.,96.),vec3(224.,200.,136.),vK.z);else c=mix(vec3(86.,66.,48.),vec3(128.,106.,82.),vK.z)*(.8+.4*n2(vec2(vQ.y*30.,1.)));
 float nl=dot(n,uSun);vec3 col=D(c.r,c.g,c.b)*(SUNL*(max(nl,0.)+.35*max(-nl,0.))*vK.w+SKYL*(.62+.34*n.y))+vec3(1.2,1.15,1.)*powabs_(max(dot(n,normalize(uSun-v)),0.),18.)*.05*vK.w;col+=magicOn(vP,.25);oC=vec4(haze(col,vP),1.);
ALBEDO=oC.rgb;
}
