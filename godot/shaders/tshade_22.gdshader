// made by tools/convert.mjs from the painter "tshade" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform,blend_mul,depth_draw_never;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
uniform mat4 uVP;
uniform vec3 uEye;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec3 vP;
varying float vK;
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec3 aP=vec3(CUSTOM0.x,CUSTOM0.y,CUSTOM0.z);float aK=(CUSTOM0.w);
vP=aP;vK=aK;POSITION=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(aP,1.))));
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
float k=.55*vK*(1.-smoothstep(120.,260.,length(vP-uEye)));oC=vec4(1.-k*vec3(1.,.95,.72),1.);
ALBEDO=oC.rgb;ALPHA=1.;
}
