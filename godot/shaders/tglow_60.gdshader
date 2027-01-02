// made by tools/convert.mjs from the painter "tglow" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform,blend_add,depth_draw_never;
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
uniform sampler2D uD : filter_linear,repeat_disable;
uniform sampler2D uEn : filter_linear,repeat_disable;
uniform sampler2D uFn : filter_linear,repeat_disable;
uniform vec3 uHer;
uniform vec4 uG;
uniform vec4 uQ;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec2 uv;
vec3 camRay(vec2 uv_p){vec2 q=uv_p*2.-1.;return normalize(mat3(uCamM)*vec3(q.x*uAsp/uF,q.y/uF,-1.));}
uniform float uBehind=.02;
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;
vec2 p=vec2(VERTEX_ID==1?3.:-1.,VERTEX_ID==2?3.:-1.);uv=p*.5+.5;POSITION=vec4(p*vec2(1.,-1.),uBehind,1.);
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 o=vec4(0.);
vec3 d=camRay(uv);float z=texture(uD,uv).z;vec3 c=vec3(0.);
 if(uG.x>0.){vec3 h=uHer+vec3(0.,-.03,.62)-uEye;float t=dot(h,d),r=length(h-d*t);c+=vec3(1.,.66,.28)*uG.x*(.55*exp(-r*r/(uG.y*uG.y))+.14*exp(-r/(uG.y*2.2)))*(1.-.88*clamp(texture(uFn,uv).a,0.,1.))/(1.+2.2*max(texture(uEn,uv).r-.10,0.)); }   
 if(uQ.y>0.&&z>0.){vec3 p=uEye+d*z;float r=length(p.xz),x=(r-uQ.x)/uQ.z;c+=vec3(1.,.78,.46)*uQ.y*(exp(-x*x)+.35*exp(-max(-x,0.)*.8)*step(x,0.))*smoothstep(1.6,.2,p.y);}
 o=vec4(c,0.);
ALBEDO=o.rgb;ALPHA=1.;
}
