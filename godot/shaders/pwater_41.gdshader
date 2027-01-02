// made by tools/convert.mjs from the painter "pwater" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform,blend_premul_alpha,depth_draw_never;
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
uniform vec2 uRing[8];
uniform vec4 uIdle;
uniform sampler2D uPmA : filter_linear_mipmap,repeat_disable;
uniform sampler2D uSkyP : filter_linear,repeat_disable;
uniform vec3 uSkyX;
uniform vec3 uSkyZ;
uniform vec3 uHer;
uniform float uFr;
uniform float uDay;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec3 vP;
varying vec2 vU;
float n2(vec2 x){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}
const mat2 R2=mat2(vec2(.8,.6),vec2(-.6,.8));
float fbm2(vec2 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*n2(p);p=R2*p*2.03+17.;a*=.5;}return s;}
vec3 D(float r,float g,float b){vec3 y=min(powabs_(vec3(r,g,b)/255.,vec3(2.2)),.985);vec3 a=2.43*y-2.51,q=.59*y-.03,c=.14*y;return(-q-sqrt(max(vec3(0.),q*q-4.*a*c)))/(2.*a);}
vec2 tround(float c){return uIdle.y>0.?uIdle.y*c*uIdle.z*vec2(cos(uIdle.x)-1.,sin(uIdle.x)):vec2(0.);}
vec2 wind(vec2 p){float d=length(p)+1e-3,s=0.;for(int i=0;i<8;i++){float x=(d-uRing[i].x)/(.45+uRing[i].x*.07);s+=uRing[i].y*exp(-x*x)*(x<0.?1.:.8);if(d<uRing[i].x)s+=uRing[i].y*.07*exp(-(uRing[i].x-d)*.25);}return p/d*s;}
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec3 aP=vec3(CUSTOM0.x,CUSTOM0.y,CUSTOM0.z);vec2 aU=vec2(CUSTOM0.w,CUSTOM1.x);
vP=aP;vU=aU;POSITION=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(aP,1.))));
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 o=vec4(0.);
float m=texture(uPmA,vU).a;m=smoothstep(.02,.16,m);if(m<=0.)discard;float d=length(vP-uEye);vec3 v=(vP-uEye)/d;vec2 g=vP.xz;float far=smoothstep(9.,2.,d);
 
 vec2 w=wind(g);float bw=length(w),t=uT;vec2 rp=(vec2(n2(g*26.+vec2(t*.9,0.)+tround(.9)),n2(g*26.+vec2(7.,t*.8)-tround(.8)))-.5)*.030*far;rp+=(w/(bw+1e-3))*min(bw,1.2)*.16*sin(dot(g,w/(bw+1e-3))*150.-t*34.)*far+w*.03;
 vec3 n=normalize(vec3(rp.x,1.,rp.y)),r=reflect(v,n);r.y=abs(r.y)+.004;r=normalize(r);
 vec3 sd=r.x*uSkyX+r.y*vec3(0.,1.,0.)+r.z*uSkyZ;vec3 c=textureLod(uSkyP,vec2(atan(sd.x,-sd.z)/6.2831853+.5,(degrees(asin(clamp(sd.y,0.,1.)))+4.)/94.),2.).rgb;c=mix(vec3(.020,.045,.018),c,smoothstep(.10,.42,r.y+.10*(n2(r.xz*9.)-.5)));
 float co=max(dot(-v,n),0.),F=.13+.87*powabs_(1.-co,3.2);vec3 hv=normalize(uSun-v);c+=vec3(2.6,2.4,2.)*powabs_(max(dot(n,hv),0.),900.)*.8;
 
 vec4 silt=vec4(0.);if(uDay>0.){float fl=smoothstep(.45,.75,fbm2(g*vec2(9.,4.)+vec2(0.,uT*.02),4));c=mix(c,vec3(dot(c,vec3(.3,.5,.2))),.60);c=mix(c,D(196.,196.,184.),.20+.22*fl);
  
  float dw=smoothstep(.10,.75,texture(uPmA,vU).a);F*=mix(.40,1.,dw);float ab=(1.-F)*.62*dw*(.80+.35*n2(g*7.));silt=vec4(D(104.,86.,62.)*ab,ab);}
 o=vec4(c*F*m,F*m)+silt*m;
ALBEDO=o.rgb;ALPHA=o.a;PREMUL_ALPHA_FACTOR=1.;
}
