// made by tools/convert.mjs from the painter "tdew" of the browser game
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
uniform float uFr;
uniform vec4 uIdle;
uniform mat4 uPVP;
uniform mat4 uCamM;
uniform vec3 uPEye;
uniform float uF;
uniform float uAsp;
uniform vec2 uRes;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec3 vP;
varying vec2 vQ;
varying float vK;
float v_tk(float a){return floor(a*uIdle.z+.5)*uIdle.x;}
float v_tsin(float a,float b){return mix(sin(uT*a+b),sin(uT*a+b+v_tk(a)),uIdle.y);}
vec3 D(float r,float g,float b){vec3 y=min(powabs_(vec3(r,g,b)/255.,vec3(2.2)),.985);vec3 a=2.43*y-2.51,q=.59*y-.03,c=.14*y;return(-q-sqrt(max(vec3(0.),q*q-4.*a*c)))/(2.*a);}
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec2 aB=vec2(CUSTOM0.x,CUSTOM0.y);vec4 iP=vec4(MODEL_MATRIX[0][0],MODEL_MATRIX[1][0],MODEL_MATRIX[2][0],MODEL_MATRIX[3][0]);
vec3 c=iP.xyz;c.y+=.004*(uIdle.y>0.?v_tsin(.9,iP.w*30.):sin(uT*.9+iP.w*30.));
 {float d=length(c.xz),a=max(0.,uFr-7604.-d*8.-fract(iP.w*5.7)*16.);if(a>0.){float k=a*a/(a+30.),up=k*(.006+.018*fract(iP.w*3.1));float th=k*.012*(1.+fract(iP.w*11.))/(.6+d*.3),C=cos(th),S=sin(th);c.xz=mat2(vec2(C,S),vec2(-S,C))*c.xz;c.y+=up;}
  float b=max(0.,uFr-7705.);c.xz*=1.+b*b/(b+12.)*.20;c.y+=b*b/(b+12.)*.12*fract(iP.w*9.);}vec3 f=normalize(uEye-c),r=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,r);
 float ds=length(uEye-c),s=max(.0045+.004*fract(iP.w*7.3),ds*.0009);vP=c+(r*aB.x+u*aB.y)*s;vQ=aB;vK=(.55+.45*fract(iP.w*13.1))*min(1.,9./ds);POSITION=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(vP,1.))));
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
float r=length(vQ);if(r>1.)discard;oC=vec4(D(255.,236.,190.)*(.5+1.9*exp(-r*r*5.))*vK,1.);
ALBEDO=oC.rgb;
}
