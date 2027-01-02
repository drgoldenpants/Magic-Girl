// made by tools/convert.mjs from the painter "igr" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
uniform mat4 uVP;
uniform mat4 uPVP;
uniform float uSh;
uniform float uShP;
uniform float uLow;
uniform vec3 uEye;
uniform sampler2D uLvD : filter_linear,repeat_enable;
uniform vec4 uLvW;
uniform vec4 uLvR;
uniform vec3 uHz;
uniform vec3 uMs;
uniform vec3 uMv;
uniform vec3 uSunD;
uniform vec3 uSunC;
uniform sampler2D uTS : filter_linear,repeat_disable;
uniform mat4 uTM;
uniform float uNr;
uniform vec3 uHole;
uniform vec4 uCut;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec3 vP;
varying vec3 vN;
varying vec2 vM;
varying float vD;
varying vec4 vC;
varying vec4 vPC;
float v_low(vec3 p){float t=smoothstep(-90.,-435.,p.x);return t*smoothstep(-430.,-600.,p.z)*uLow;}
float n2(vec2 x){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}
const mat2 R2=mat2(vec2(.8,.6),vec2(-.6,.8));
vec3 D(float r,float g,float b){vec3 y=min(powabs_(vec3(r,g,b)/255.,vec3(2.2)),.985);vec3 a=2.43*y-2.51,q=.59*y-.03,c=.14*y;return(-q-sqrt(max(vec3(0.),q*q-4.*a*c)))/(2.*a);}
vec3 D(int r,int g,int b){return D(float(r),float(g),float(b));}
float lvSun(vec2 p){return uLvW.w>0.?1.-uLvW.w*textureLod(uLvD,vec2(dot(uLvR.xy,p),dot(uLvR.zw,p))*uLvW.z+uLvW.xy,0.).r:1.;}
vec3 leafPaint(vec3 c){
 float g=max(c.g,0.);
 float leaf=smoothstep(.05,.32,(g-max(c.r,.94*c.b))/max(g,.016));
 float sky=smoothstep(.065,.110,g),sun=smoothstep(.165,.240,g);
 float tone=.043+.089*sky+.139*sun+.153*smoothstep(.33,.49,g);
 float dab=clamp(tone/max(g,.016)-1.,-.16,.16);
 return c*(1.+dab*.45*leaf*smoothstep(.008,.045,g)*(1.-smoothstep(.42,.62,g)));
}
vec3 haze(vec3 c,float d,float m){c=mix(uHz,leafPaint(c),exp(-d*.00042-.0000014*d*d));float t=1.-exp(-m);return mix(c,mix(uMv,uMs,smoothstep(.15,.85,t)),t);}
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec3 aP=vec3(CUSTOM0.x,CUSTOM0.y,CUSTOM0.z);vec3 aN=vec3(CUSTOM0.w,CUSTOM1.x,CUSTOM1.y);vec2 aM=vec2(CUSTOM1.z,CUSTOM1.w);
vP=aP;vN=aN;vM=aM;vec3 p=aP+vec3(0.,-v_low(aP),uSh);vD=length(p-uEye);vC=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(p,1.))));vPC=uPVP*vec4(aP+vec3(0.,-v_low(aP),uShP),1.);POSITION=vC;
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
if(uHole.z>0.&&distance(vP.xz,uHole.xy)<uHole.z)discard;if(uCut.z>0.&&vP.z>uCut.x&&vP.z<uCut.y&&vP.y>uCut.w){float q=max(0.,-vP.z-90.);if(abs(vP.x+2.7e-4*q*q)<uCut.z)discard;}float n=n2(vP.xz*.55)*.6+n2(vP.xz*1.7)*.4,l=max(dot(normalize(vN),uSunD),0.);if(uLvW.w>0.)l*=lvSun(vP.xz);
 vec3 c=mix(D(10,34,34),D(34,74,46),n*n*(.4+.9*l));float m=vM.x+vM.y;
 
 if(uNr>0.){float k=uNr*smoothstep(170.,70.,vD),a=n2(vP.xz*.23+3.),b=n2(vP.xz*3.7),e=n2(vP.xz*vec2(7.3,8.9)+b*2.),q=n2(vP.xz*17.);vec3 w=mix(D(12,34,26),D(30,74,38),smoothstep(.25,.8,a*.5+b*.5));w=mix(w,D(92,140,58),smoothstep(.52,.80,e*.6+b*.4)*.75);w=mix(w,D(64,52,40),smoothstep(.62,.80,n2(vP.xz*.9+11.))*.7);w=mix(w,D(126,132,120),smoothstep(.80,.90,n2(vP.xz*1.9+5.))*.7);w*=(.55+.7*q)*(.55+.9*l);c=mix(c,w,k);m*=mix(1.,.10,k);}
 oC=vec4(haze(c,vD,m),1.);
ALBEDO=oC.rgb;
}
