// made by tools/convert.mjs from the painter "dustbits" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform,blend_premul_alpha,depth_draw_never;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
uniform mat4 uVP;
uniform vec3 uEye;
uniform vec4 uW;
uniform float uFr;
uniform float uPx;
uniform vec3 uSpin;
uniform vec3 uTail;
uniform vec3 uTdir;
uniform vec2 uTk;
uniform mat4 uPVP;
uniform mat4 uCamM;
uniform vec3 uPEye;
uniform float uF;
uniform float uAsp;
uniform float uT;
uniform vec2 uRes;
uniform vec3 uSun;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec2 vQ;
varying vec4 vK;
varying vec3 vW;
varying float vV;
float v_hill(float r){return 0.;}
float n2(vec2 x){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}
const mat2 R2=mat2(vec2(.8,.6),vec2(-.6,.8));
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec2 aQ=vec2(CUSTOM0.x,CUSTOM0.y);vec4 aS=vec4(MODEL_MATRIX[0][0],MODEL_MATRIX[1][0],MODEL_MATRIX[2][0],MODEL_MATRIX[3][0]);vec4 aR=vec4(MODEL_MATRIX[0][1],MODEL_MATRIX[1][1],MODEL_MATRIX[2][1],MODEL_MATRIX[3][1]);
float a=uW.w,k=aR.w;vec3 p;vV=0.;float on=1.,s=aS.w;
 if(k<2.5){float t=uFr-aS.z;float g=clamp(t/60.,0.,1.);g=g*g*(3.-2.*g);float r=aS.x+.35*g*aS.x*.4,an=aS.y,y=.02+(t>0.?(t*t/(t+30.))*aR.x:0.);
  r=mix(r,.55+.45*aR.y+.18*y,uSpin.x);an+=uSpin.y*(.6+.6*aR.y)+.25*sin(uFr*.02+aR.y*40.)*g;y+=uSpin.x*1.1*aR.y;
  if(a>0.){float o=a*a/(a+7.);o=(1.-exp(-o*.12))/.12;r+=o*(1.+2.*aR.y);y+=o*.5*aR.z;on=1.-smoothstep(6.,14.,a);}
  p=vec3(cos(an)*r,y,sin(an)*r);on*=smoothstep(-4.,8.,t);}
 else if(k>3.5&&k<4.5){float z=fract(aS.z-a*aR.x),an=aS.y;float r=1.2+2.6*aR.y;p=uEye+vec3(cos(an)*r,mix(-5.,7.,z),sin(an)*r);on=smoothstep(3.,7.,a)*smoothstep(17.,11.,a)*smoothstep(0.,.12,z)*smoothstep(1.,.8,z);vV=5.*aR.x;}
 else if(k>5.5&&k<6.5){float t=uFr-aS.z,o=(1.-exp(-t*.14))/.14;p=vec3(aS.x+cos(aR.x)*aR.y*o,.02+.010*o*(1.+aR.z),aS.y+sin(aR.x)*aR.y*o);s*=1.+.55*o;on=smoothstep(0.,1.5,t)*exp(-max(t,0.)*.09)*step(t,60.)*step(a,.5);}
 else if(k>6.5){float z=fract(aS.z+uFr*.045),l=-.10+uTk.y*z*z,w=.10+.30*max(l,0.),an=floor(aS.y*.4775)*2.0944+(aR.z-.5)*1.1+l*2.6-uFr*.16;vV=aR.x;vec3 X=normalize(cross(uTdir,vec3(0.,0.,1.)+uTdir.yzx*.01)),Y=cross(uTdir,X);p=uTail+uTdir*l+(X*cos(an)+Y*sin(an))*w*(.25+.75*sqrt(aR.x));s=w*(.26+.42*aR.y*aR.y);on=uTk.x*smoothstep(0.,.06,z)*smoothstep(1.,.6,z)*smoothstep(.5,1.5,distance(p,uEye)/s)*smoothstep(.9,2.,distance(p,uEye));}
 else if(k>4.5){float t=aS.z,q=(1.-exp(-t*.022))/.022,g=max(a-t,0.);float r=.4+aR.x*q,y=.1+aR.y*q-.0055*t*t/(1.+.012*t);p=vec3(cos(aS.y)*r,max(y,v_hill(r)+.2)-.004*g,sin(aS.y)*r);s*=(1.+.16*g/(1.+.012*g))*(1.+.5*t*.03);on=smoothstep(0.,3.,a-t)*exp(-g*.022)*smoothstep(14.,30.,length(p-uEye)/s)*step(v_hill(r)-.5,y);}
 else{float t=max(a-aS.z,0.),q=(1.-exp(-t*.022))/.022;float r=.4+aR.x*q,y=.1+aR.y*q-.0055*t*t/(1.+.012*t);p=vec3(cos(aS.y)*r,max(y,v_hill(r)+s*.4),sin(aS.y)*r);on=smoothstep(0.,1.,a-aS.z);}
 float D=distance(p,uEye),px=.6*D*uPx;if(k>2.5&&k<3.5)s=min(s,D*.020); float z=max(s,px);on*=k<2.5||k>5.5&&k<6.5?smoothstep(.10,.35,D):k>4.5?1.:k>3.5?smoothstep(.9,1.6,D):smoothstep(1.3,1.4,D)*mix(1.,smoothstep(.005,.011,s/D),smoothstep(3.,8.,a));vec3 f=normalize(uEye-p),X=normalize(cross(vec3(0.,1.,0.),f)),Y=cross(f,X);
 float w=(k<2.5?uFr*.04:min(a,90.)*.35)*(aR.z-.4)*2.+aS.y*9.,c=cos(w),n=sin(w);vec2 q=mat2(vec2(c,n),vec2(-n,c))*(aQ*(k>.5&&k<1.5?vec2(1.,.07):k>1.5&&k<2.5?vec2(1.,.25+.6*abs(cos(w*1.3+uFr*.05))):vec2(1.)));
 p+=(X*q.x+Y*q.y)*z;vQ=aQ;vK=vec4(k,min(1.,s*s/(px*px)+.15*step(k,.5))*on,fract(aS.y*7.7),abs(sin(w*1.7+uFr*.06)));vW=p;POSITION=on<.01?vec4(0.,0.,-9.,1.):(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(p,1.))));
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
float r=length(vQ),a=vK.y;vec3 v=normalize(vW-uEye),c;float mu=max(dot(v,uSun),0.);
 if(vK.x<.5){a*=smoothstep(1.,.3,r);c=vec3(1.9,1.25,.62)*(.35+1.6*vK.w*vK.w)*(.6+.9*mu*mu);}
 else if(vK.x<1.5){a*=smoothstep(1.,.9,max(abs(vQ.x),abs(vQ.y)));c=vec3(1.25,.90,.42)*(.55+.6*vK.w);}
 else if(vK.x>4.5){float n=n2(vQ*1.7+vK.z*31.)*.6+n2(vQ*4.1+vK.z*17.)*.4;a*=smoothstep(1.,.15,r+.9*(n-.5))*(vK.x>6.5?.55:.34);vec3 N=normalize(vec3(vQ+.9*(n-.5),.6));float l=clamp(dot(mat3(uCamM)*N,uSun)*.6+.45,0.,1.);c=mix(vec3(.12,.075,.065),vec3(1.05,.55,.24),l*l)*(.9+.6*mu*mu);if(vK.x>6.5)c=mix(vec3(.30,.17,.095),vec3(1.75,1.02,.46),clamp(.75*vV*vV+.9*(n-.42)+.25*vQ.y,0.,1.));}
 else if(vK.x<2.5||vK.x>3.5&&vK.z>.72){float e=length(vec2(vQ.x*(1.+.25*vQ.x),vQ.y));a*=smoothstep(1.,.88,e);c=mix(vec3(1.05,.62,.66),vec3(1.10,.96,.88),step(.5,vK.z))*(.55+.7*vK.w+.4*mu);}
 else{
  float e=0.;vec3 N=vec3(0.,0.,1.);float z=sqrt(max(1.-r*r,0.));for(int i=0;i<9;i++){float h=fract(sin(float(i)*12.9898+vK.z*78.233)*43758.5453),g=fract(sin(float(i)*39.3468+vK.z*11.135)*24634.6345),t=float(i)*2.39996+h*1.1,up=i<6?.10+.25*g:.55+.35*g;vec3 d=normalize(vec3(cos(t)*sqrt(1.-up*up),sin(t)*sqrt(1.-up*up),up));float q=dot(vec3(vQ,z),d)/(.60+.30*g);if(i<6)e=max(e,dot(vQ,normalize(d.xy))/(.62+.32*g));if(q>.0&&q>dot(vec3(vQ,z),N))N=d;}
  float n=n2(vQ*4.2+vK.z*31.)*.6+n2(vQ*11.+vK.z*17.)*.4;e+=.22*(n-.5);a*=smoothstep(1.,.93,e);N=normalize(N+vec3(n2(vQ*6.+5.)-.5,n2(vQ*6.+9.)-.5,0.)*.7);mat3 m=mat3(uCamM);float l=max(dot(m*N,uSun),0.);
  c=mix(vec3(.17,.105,.065),vec3(.42,.31,.21),smoothstep(.35,.75,n)*.7+.3*vK.z)*(vec3(2.0,1.6,1.15)*l+vec3(.34,.36,.40));float tf=step(.62,vK.z)*smoothstep(.10,.30,vQ.y+.35*(n2(vec2(vQ.x*9.,vK.z*7.))-.5));c=mix(c,mix(vec3(.05,.13,.03),vec3(.26,.44,.09),n)*(1.7*l+.6),tf);}
 if(a<.004)discard;oC=vec4(c*a,a);
ALBEDO=oC.rgb;ALPHA=oC.a;PREMUL_ALPHA_FACTOR=1.;
}
