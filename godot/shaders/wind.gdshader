// made by tools/convert.mjs: the wind over the grass, from the painter "gblade" of the browser game
shader_type canvas_item;
render_mode blend_disabled;
uniform float uT;
uniform vec2 uRing[8];
uniform bool uWave=true;
uniform vec2 uWindAt;
#define v_hs_ 0
float powabs_(float a,float b){return pow(abs(a),b);}
float v_breeze(vec2 p,float t){float late=sin(dot(floor(p*2.3),vec2(12.9,78.2)))*.45;float w=dot(p,vec2(.55,.34))-t*2.1+1.9*sin(p.x*.23-p.y*.17)+late;
 float g=.5+.5*sin(w);return g*g*(.55+.45*sin(dot(p,vec2(-.13,.19))+t*.47))+.18*(.5+.5*sin(w*2.7+1.3));}
float v_wake(vec2 p){float d=length(p),s=0.;for(int i=0;i<8;i++){float w=.22+uRing[i].x*.035,x=(d-uRing[i].x+w*1.9)/(w*1.3);s+=uRing[i].y*exp(-x*x)*step(.3,uRing[i].x);}return min(s,1.);}
float v_band(vec2 p){float d=length(p),s=0.;for(int i=0;i<8;i++){float b=i==6?1.:0.,x=(d-uRing[i].x)/(.22+uRing[i].x*.035+b*(.6+uRing[i].x*.08));s+=uRing[i].y*(1.-.72*b)*exp(-x*x);}return min(s,1.);}
vec2 v_wind(vec2 p){float d=length(p)+1e-3,s=0.;for(int i=0;i<8;i++){float x=(d-uRing[i].x)/(.45+uRing[i].x*.07);s+=uRing[i].y*exp(-x*x)*(x<0.?1.:.8);if(d<uRing[i].x)s+=uRing[i].y*.07*exp(-(uRing[i].x-d)*.25);}return p/d*s;}
void fragment(){vec2 g=uWindAt+(UV-.5)*140.;COLOR=vec4(v_wind(g)*1.5+normalize(g+1e-3)*v_band(g)*1.4+vec2(.83,.55)*v_breeze(g,uT)*.36,v_band(g),v_wake(g));}
