shader_type spatial;
// The gold dust that the start whirls up: soft puffs that run out over the road and sink again.
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform,blend_premul_alpha,depth_draw_never;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform vec3 uFrom;              // the place of the start
uniform float uAge=0.;           // seconds since then
varying vec2 q;
varying vec2 seed;
varying float thick;
float r1(float n){return fract(sin(n*12.9898)*43758.5453);}
void vertex(){
 int i=VERTEX_ID/6,k=VERTEX_ID%6;float n=float(i);q=vec2(k==1||k==2||k==4?1.:-1.,k==2||k==4||k==5?1.:-1.);
 float a=n*2.39996+r1(n)*.7,out_=.35+.65*r1(n+7.),grow=1.-exp(-uAge*1.25);vec3 eye=CAMERA_POSITION_WORLD;
 vec3 p=uFrom+vec3(cos(a),0.,sin(a))*(.3+4.6*out_*grow)+vec3(0.,.15+(.10+.60*r1(n+3.))*grow,0.);float size=.55+(1.1+.9*r1(n+5.))*grow;
 vec3 f=normalize(eye-p),r=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,r);seed=vec2(r1(n+11.),r1(n+13.))*40.+vec2(uAge*.10,-uAge*.06);
 thick=smoothstep(0.,.35,uAge)*(1.-smoothstep(1.9,4.3,uAge))*(.5+.5*r1(n+17.))*smoothstep(.5,2.,distance(eye,p));
 POSITION=PROJECTION_MATRIX*VIEW_MATRIX*vec4(p+(r*q.x*1.35+u*q.y)*size,1.);}
float n2(vec2 x){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}
void fragment(){
 float n=n2(q*1.7+seed)*.6+n2(q*4.1+seed*1.7)*.4,a=thick*.088*smoothstep(1.,.05,length(q)+(n-.5)*.55);if(a<.003)discard;
 ALBEDO=mix(vec3(.50,.36,.15),vec3(1.0,.80,.42),smoothstep(-.6,.8,q.y+(n-.5)))*a;ALPHA=a;PREMUL_ALPHA_FACTOR=1.;}
