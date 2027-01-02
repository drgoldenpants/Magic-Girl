// made by tools/convert.mjs from the painter "ibrj" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform,alpha_to_coverage;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
uniform mat4 uVP;
uniform mat4 uPVP;
uniform float uSh;
uniform float uShP;
uniform vec3 uEye;
uniform sampler2D uLvD : filter_linear,repeat_disable;
uniform vec4 uLvW;
uniform vec4 uLvR;
uniform vec3 uHz;
uniform vec3 uMs;
uniform vec3 uMv;
uniform vec3 uSunD;
uniform vec3 uSunC;
uniform sampler2D uTS : filter_nearest,repeat_disable;
uniform mat4 uTM;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec3 vP;
varying vec3 vN;
varying vec3 vW;
varying vec4 vA;
varying vec4 vC;
varying vec4 vPC;
varying float vD;
float h13(ivec3 p){uint n=uint(p.x)*1597334673u^uint(p.y)*3812015801u^uint(p.z)*2798796415u;n=(n^(n>>15u))*2246822519u;return float((n^(n>>13u))>>8u)*5.9604645e-8;}
float n3(vec3 x){vec3 i=floor(x),f=x-i;f=f*f*(3.-2.*f);vec2 r=textureLod(uNz,(i.xy+vec2(37.,91.)*i.z+f.xy+.5)/256.,0.).rg;return mix(r.x,r.y,f.z);}
const mat2 R2=mat2(vec2(.8,.6),vec2(-.6,.8));
vec3 D(float r,float g,float b){vec3 y=min(powabs_(vec3(r,g,b)/255.,vec3(2.2)),.985);vec3 a=2.43*y-2.51,q=.59*y-.03,c=.14*y;return(-q-sqrt(max(vec3(0.),q*q-4.*a*c)))/(2.*a);}
vec3 D(int r,int g,int b){return D(float(r),float(g),float(b));}
vec3 leafPaint(vec3 c){
 float g=max(c.g,0.);
 float leaf=smoothstep(.05,.32,(g-max(c.r,.94*c.b))/max(g,.016));
 float sky=smoothstep(.065,.110,g),sun=smoothstep(.165,.240,g);
 float tone=.043+.089*sky+.139*sun+.153*smoothstep(.33,.49,g);
 float dab=clamp(tone/max(g,.016)-1.,-.16,.16);
 return c*(1.+dab*.45*leaf*smoothstep(.008,.045,g)*(1.-smoothstep(.42,.62,g)));
}
vec3 haze(vec3 c,float d,float m){c=mix(uHz,leafPaint(c),exp(-d*.00042-.0000014*d*d));float t=1.-exp(-m);return mix(c,mix(uMv,uMs,smoothstep(.15,.85,t)),t);}
float tsh(vec4 FC_,vec3 p,float r){vec3 s=(uTM*vec4(p,1.)).xyz*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;float a=6.283*fract(52.98*fract(dot(FC_.xy,vec2(.0671,.00584)))),v=0.;for(int i=0;i<5;i++){float f=sqrt((float(i)+.5)/5.),b=a+float(i)*2.4;v+=shade_(uTS,vec3(s.xy+vec2(cos(b),sin(b)*2.)*f*r,s.z-.0012));}return v/5.;}
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec3 aP=vec3(CUSTOM0.x,CUSTOM0.y,CUSTOM0.z);vec3 aN=vec3(CUSTOM0.w,CUSTOM1.x,CUSTOM1.y);vec4 aA=vec4(CUSTOM1.z,CUSTOM1.w,CUSTOM2.x,CUSTOM2.y);float aZ=(MODEL_MATRIX[0][0]);
vec3 p=aP;p.z+=aZ;float q=max(0.,-p.z-90.);p.x-=2.7e-4*q*q;vW=p;vec3 w=p+vec3(0.,0.,uSh);vP=w;vN=aN;vA=aA;vD=length(w-uEye);vC=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(w,1.))));vPC=uPVP*vec4(p+vec3(0.,0.,uShP),1.);POSITION=vC;
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
int m=int(vA.x+.5);vec3 n=normalize(vN),v=normalize(uEye-vP);if(dot(n,v)<0.)n=-n;float al=1.;vec3 a=D(62,54,56);float sp=.10,ro=.45;
 if(m==1){float u=abs(vA.z-.5)*2.,fw=max(fwidth(vA.z)*2.,.02),e=smoothstep(.66-fw,.66+fw,u),t=vA.w*.72,z=abs(fract(t)*2.-1.),z2=abs(fract(t+.5)*2.-1.),l=min(abs(vA.z-.5-(z-.5)*.8),abs(vA.z-.5-(z2-.5)*.8)),lw=max(fwidth(t)*1.2,.02);float la=smoothstep(.085+lw,.085-lw*.5,l),far=smoothstep(.10,.45,fwidth(t));al=max(e,mix(la,.42,far));if(al<.05)discard;a=D(60,54,58);}
 else if(m==2){float r=h13(ivec3(int(floor(vW.z*1.739)),int(3),int(int(sign(vP.x)))));float g=n3(vW*vec3(2.,9.,30.));a=mix(D(112,96,86),D(158,144,128),r*.6+g*.5)*(vP.x>1.3?vec3(1.62,1.48,1.36):vP.x<-1.45?vec3(.62,.47,.44):vec3(.20,.155,.17));sp=.02;ro=.8;}
 else if(m==8){a=D(226,218,222);sp=.5;ro=.3;}
 else if(m==3){a=D(200,188,188);sp=.35;ro=.25;}
 else if(m==4){a=D(86,68,60);}
 else if(m==5){float g=n3(vW*vec3(3.,1.3,1.1))*.6+n3(vW*vec3(9.,2.,7.))*.4;a=mix(D(96,70,64),D(132,98,86),g);sp=.05;}
 else if(m==6){a=D(92,74,70);sp=.08;ro=.4;}
 else if(m==7){a=D(22,18,20);sp=.0;}
 if(m<2){float g=n3(vW*3.1);a*=.75+.5*g;if(vP.x>0.)a*=1.55;}
 
 float sh=1.;if(vP.y<-.75){float xd=vW.x-(-2.7e-4*powabs_(max(0.,-vW.z-90.),2.))+(-.8-vP.y)*uSunD.x/uSunD.y;sh=smoothstep(1.9,2.5,abs(xd));if(m==5)sh=1.;}else sh=tsh(FC_,vP+n*.02,.0016);
 float nl=max(dot(n,uSunD),0.),up=n.y*.5+.5,ao=vA.y;vec3 sky=mix(D(136,128,126)*.42,D(206,200,206),up);if(vP.y<-.75)ao*=mix(.35,1.,smoothstep(-1.,-9.,vP.y));else ao*=mix(m==3?.22:.38,1.,smoothstep(1.2,2.6,abs(vP.x)+max(0.,-vP.z-19.)*.5));
 if(vP.y>-.75){float k=smoothstep(-.7,-1.7,vW.x+2.7e-4*powabs_(max(0.,-vW.z-90.),2.)),st=n3(vec3(vW.x*13.,2.,vW.z*.35))*.6+n3(vec3(vW.x*41.,7.,vW.z*.8))*.4;a*=mix(1.,.62+.76*st,.8);if(m==2)a=mix(a,a*vec3(2.5,2.2,2.0),k);if(m==4||m==7||m==0)a=mix(a,a*1.35,k);ao=mix(ao,max(ao,.92),k);sky=mix(sky,D(204,208,212)*1.15*(.55+.45*up),k*.75);}
 else if(vP.x<0.&&vP.y>-9.)ao=mix(ao,max(ao,.62),.6*max(-n.x,0.));
 vec3 h=normalize(uSunD+v);float s=powabs_(max(dot(n,h),0.),mix(90.,8.,ro));vec3 c=a*(uSunC*nl*sh+sky*.62*ao)+uSunC*3.*sh*nl*s*sp*3.+sky*sp*ao*.35;
 float mm=.75*exp(-max(vP.y+50.,-12.)*.105)+max(0.,vD-120.)*.0012;oC=vec4(haze(c,vD,mm),al);
ALBEDO=oC.rgb;ALPHA=oC.a;ALPHA_SCISSOR_THRESHOLD=.35;ALPHA_ANTIALIASING_EDGE=.30;ALPHA_TEXTURE_COORDINATE=vec2(0.);
}
