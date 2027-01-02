shader_type spatial;
// The sky: clouds and clear air of the browser game, baked all round by tools/sky.mjs. They draw slowly to the right.
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform;
uniform sampler2D uSky : filter_linear,repeat_enable;
uniform mat4 uCamM;
uniform float uF;
uniform float uAsp;
uniform float uDrift=0.;
varying vec2 uv;
void vertex(){uv=vec2(VERTEX_ID==1?2.:0.,VERTEX_ID==2?2.:0.);POSITION=vec4(uv.x*2.-1.,1.-uv.y*2.,1e-7,1.);}
void fragment(){vec2 q=uv*2.-1.;vec3 d=normalize(mat3(uCamM)*vec3(q.x*uAsp/uF,q.y/uF,-1.));
 ALBEDO=textureLod(uSky,vec2(atan(d.x,-d.z)/TAU+.5-uDrift,clamp((degrees(asin(clamp(d.y,-1.,1.)))+4.)/94.,.001,.999)),0.).rgb;}
