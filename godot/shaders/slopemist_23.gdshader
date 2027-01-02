// made by tools/convert.mjs from the painter "slopemist" of the browser game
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
uniform sampler2D uHM : filter_linear,repeat_disable;
uniform mat4 uTL;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec2 vQ;
varying vec3 vP;
varying flat vec4 vI;
varying flat vec3 vR;
varying flat vec3 vU;
float n2(vec2 x){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}
const mat2 R2=mat2(vec2(.8,.6),vec2(-.6,.8));
float fbm2(vec2 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*n2(p);p=R2*p*2.03+17.;a*=.5;}return s;}
vec3 D(float r,float g,float b){vec3 y=min(powabs_(vec3(r,g,b)/255.,vec3(2.2)),.985);vec3 a=2.43*y-2.51,q=.59*y-.03,c=.14*y;return(-q-sqrt(max(vec3(0.),q*q-4.*a*c)))/(2.*a);}
float wis(vec2 q){vec2 s=vI.y*vec2(37.,91.);float w=fbm2(q*.9+s+vec2(vI.z*.010,-vI.z*.022),3);return fbm2(q*2.1+s.yx+(w-.5)*vec2(2.4,1.7)+vec2(-vI.z*.014,-vI.z*.050),5);}
uniform sampler2D uPuff : filter_nearest;
uniform vec3 uPuffAt;
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec2 aQ=vec2(CUSTOM0.x,CUSTOM0.y);int w_=INSTANCE_ID*2;vec4 p0_=texelFetch(uPuff,ivec2(w_,int(uPuffAt.x)),0),p1_=texelFetch(uPuff,ivec2(w_+1,int(uPuffAt.x)),0),q0_=texelFetch(uPuff,ivec2(w_,int(uPuffAt.y)),0),q1_=texelFetch(uPuff,ivec2(w_+1,int(uPuffAt.y)),0);if(distance(p0_.xyz,q0_.xyz)<1.6){p0_=mix(p0_,q0_,uPuffAt.z);p1_=mix(p1_,q1_,uPuffAt.z);}vec4 iP=p0_;vec4 iQ=p1_;
vec3 f=normalize(uEye-iP.xyz),r=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,r);vP=iP.xyz+(r*aQ.x*iQ.w+u*aQ.y)*iP.w;vQ=aQ;vI=iQ;vR=r;vU=u;POSITION=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(vP,1.))));
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
vec2 q=vQ*vec2(vI.w,1.);float r=length(vQ*vec2(1.,vQ.y>0.?.92:1.18));float n=wis(q),d=smoothstep(1.02,.10,r+(n-.5)*1.9);
 vec3 l3=(uTL*vec4(vP,1.)).xyz;float h=l3.y-textureLod(uHM,((l3.xz-vec2(180.,-600.))/10.+.5)/vec2(72.,184.),0.).r,a=d*vI.x*smoothstep(2.,28.,h+(n-.5)*16.)*smoothstep(3.,11.,length(vP-uEye))*smoothstep(1.,.66,max(abs(vQ.x),abs(vQ.y)));if(a<.004)discard;
 vec2 l=normalize(vec2(dot(uSun,vR),dot(uSun,vU))+1e-3);float e=clamp((n-wis(q+l*.30))*2.6+.52+.30*vQ.y+.10*(1.-d),0.,1.);
 vec3 c=mix(mix(D(138.,164.,204.),D(196.,211.,234.),smoothstep(.0,.45,e)),D(243.,246.,249.),smoothstep(.40,.95,e));oC=vec4(c*a,a);
ALBEDO=oC.rgb;ALPHA=oC.a;PREMUL_ALPHA_FACTOR=1.;
}
