// made by tools/convert.mjs from the painter "tpuff" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform,blend_premul_alpha,depth_draw_never;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
uniform mat4 uVP;
uniform vec3 uEye;
uniform vec3 uSun;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec2 vQ;
varying vec3 vP;
varying vec4 vI;
float n2(vec2 x){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}
const mat2 R2=mat2(vec2(.8,.6),vec2(-.6,.8));
float fbm2(vec2 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*n2(p);p=R2*p*2.03+17.;a*=.5;}return s;}
vec3 D(float r,float g,float b){vec3 y=min(powabs_(vec3(r,g,b)/255.,vec3(2.2)),.985);vec3 a=2.43*y-2.51,q=.59*y-.03,c=.14*y;return(-q-sqrt(max(vec3(0.),q*q-4.*a*c)))/(2.*a);}
uniform sampler2D uPuff : filter_nearest;
uniform vec3 uPuffAt;
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec2 aQ=vec2(CUSTOM0.x,CUSTOM0.y);int w_=INSTANCE_ID*2;vec4 p0_=texelFetch(uPuff,ivec2(w_,int(uPuffAt.x)),0),p1_=texelFetch(uPuff,ivec2(w_+1,int(uPuffAt.x)),0),q0_=texelFetch(uPuff,ivec2(w_,int(uPuffAt.y)),0),q1_=texelFetch(uPuff,ivec2(w_+1,int(uPuffAt.y)),0);if(distance(p0_.xyz,q0_.xyz)<1.6){p0_=mix(p0_,q0_,uPuffAt.z);p1_=mix(p1_,q1_,uPuffAt.z);}vec4 iP=p0_;vec4 iQ=p1_;
vec3 f=normalize(uEye-iP.xyz),r=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,r);vP=iP.xyz+(r*aQ.x+u*aQ.y)*iP.w;vQ=aQ;vI=iQ;POSITION=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(vP,1.))));
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
float r=length(vQ),n=fbm2(vQ*1.9+vI.y*17.+vec2(0.,vI.z),4),a=smoothstep(1.,.25,r+(n-.5)*.9)*vI.x*smoothstep(3.,11.,length(vP-uEye));if(a<.004)discard;
 float up=clamp(vQ.y*.75+.5+(n-.5)*1.6,0.,1.),mu=max(dot(normalize(vP-uEye),uSun),0.);
 float edge=smoothstep(.12,.45,vI.x);
 up=mix(up,.10+.28*smoothstep(.18,.31,up)+.30*smoothstep(.47,.59,up)+.28*smoothstep(.74,.84,up),.82*edge);
 vec3 c=mix(mix(D(104.,122.,162.),D(166.,180.,212.),smoothstep(.05,.45,up)),D(250.,250.,252.)*1.15,smoothstep(.35,.95,up));a=min(1.,a*(1.35+.28*edge));oC=vec4(c*a,a);
ALBEDO=oC.rgb;ALPHA=oC.a;PREMUL_ALPHA_FACTOR=1.;
}
