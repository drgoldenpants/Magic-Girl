// made by tools/convert.mjs from the painter "tspark" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform,blend_add,depth_draw_never;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
uniform mat4 uVP;
uniform vec3 uEye;
uniform float uT;
uniform vec2 uRing[8];
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec3 vP;
varying vec2 vQ;
varying float vK;
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec2 aB=vec2(CUSTOM0.x,CUSTOM0.y);vec4 iP=vec4(MODEL_MATRIX[0][0],MODEL_MATRIX[1][0],MODEL_MATRIX[2][0],MODEL_MATRIX[3][0]);
int i=int(iP.y);vec2 g=uRing[i];float h=iP.z,th=iP.x+g.x*.11*(iP.w-.5);float r=g.x*(.985+.05*iP.w)-.25*h;
 vec3 c=vec3(r*cos(th),.05+(.08+.55*h*h)*min(g.y,1.)*(1.-exp(-g.x*1.5)),r*sin(th));vec3 f=normalize(uEye-c),R=normalize(cross(vec3(0.,1.,0.),f)),U=cross(f,R);
 float ds=length(uEye-c),sz=max(.006+.008*iP.w,ds*.0011);vK=clamp(g.y*1.4,0.,1.)*step(.3,g.x)*smoothstep(.4,1.2,ds);vP=c+(R*aB.x+U*aB.y*1.8)*sz;vQ=aB;POSITION=vK>0.?(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(vP,1.)))):vec4(2.,2.,2.,1.);
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
float r=length(vQ);if(r>1.)discard;oC=vec4(vec3(2.2,1.7,.85)*exp(-r*r*4.)*vK,0.);
ALBEDO=oC.rgb;ALPHA=1.;
}
