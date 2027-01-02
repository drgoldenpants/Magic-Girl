shader_type canvas_item;
// The last step of the picture: tone curve and colour grading of the browser game (its painters "final" and "pigments")
render_mode unshaded;
uniform sampler2D uC : filter_linear, repeat_disable;
uniform sampler2D uWash : filter_linear, repeat_disable;
uniform float uExp=1.;
uniform float uSat=1.;
uniform float uCon=0.;
uniform float uVig=0.;
uniform float uPaint=1.;
uniform float uSharp=.09;
uniform float uFade=1.;

uniform vec3 uLift=vec3(0.);
uniform vec3 uGamma=vec3(1.);
uniform vec3 uGain=vec3(1.);
uniform vec3 uT0=vec3(0.);
uniform vec3 uT1=vec3(1.);
uniform vec3 uT2=vec3(1.);

uniform bool uEncode=true;
vec3 tm(vec3 x){return (x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);}
uniform vec4 uPlace=vec4(1.,0.,0.,0.);   // farm, grass, coast, open sea
uniform vec4 uLight=vec4(1.,0.,0.,0.);   // day, wood, shower, night
uniform sampler2D uNz : filter_linear,repeat_enable;
float n2(vec2 x){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}
// the painter "pigments" of the browser game: the dyes of the painted ground (fg: how much of the girl lies over it)
vec3 pigments(vec3 src,float fg,float dry){
 const vec3 Y=vec3(.23,.68,.09);float day=uLight.x,farm=uPlace.x,grass=uPlace.y,l=dot(Y,src),lit=smoothstep(.16,.76,l),low=1.-smoothstep(.13,.50,l),hi=smoothstep(.66,.97,l);
 float green=smoothstep(.018,.14,src.g-src.b)*smoothstep(-.10,.09,src.g-src.r),face=1.-fg;
 vec3 c=mix(vec3(l),src,1.-face*(.105*day+.105*green*day+.098*farm));float mid=smoothstep(.075,.26,l)*(1.-smoothstep(.69,.94,l));
 c-=.0095*mid*face*sin(42.5*l+dry*.85);c+=low*vec3(.033,.042,.058)*day;c+=face*(vec3(.012,.010,-.002)*day*lit-vec3(.014,.025,.052)*hi*day);
 c+=face*day*green*mix(vec3(-.026,.006,.087),vec3(.032,-.006,.000),lit);c+=face*day*vec3(.035,.025,.031)*farm*farm*(1.-hi);c+=face*day*grass*vec3(.020,.008,.033)*green;
 return mix(c,vec3(.966,.944,.900),hi*day*face*.20);}
void fragment(){vec2 q=UV-.5;vec3 c=texture(uC,UV).rgb;
 if(uSharp>0.){vec2 px=TEXTURE_PIXEL_SIZE;px=1./vec2(textureSize(uC,0));vec3 b=(texture(uC,UV+vec2(px.x,0.)).rgb+texture(uC,UV-vec2(px.x,0.)).rgb+texture(uC,UV+vec2(0.,px.y)).rgb+texture(uC,UV-vec2(0.,px.y)).rgb)*.25;c=max(c+clamp((c-b)*uSharp,-.12*(c+.05),.12*(c+.05)),0.);}
 c*=uExp*(1.-uVig*smoothstep(.12,.62,dot(q,q)*1.35));c=clamp(tm(c),0.,1.);c=pow(c,vec3(1./2.2));
 c=c*uGain+uLift*(1.-c);c=pow(max(c,0.),1./uGamma);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uSat);c=mix(c,c*c*(3.-2.*c),uCon);
 c=pow(clamp((c-uT0)*uT1,0.,1.),uT2);
 if(uPaint>0.){float lux=dot(c,vec3(.24,.66,.10));vec3 g=mix(vec3(lux),c,1.17);float blue=smoothstep(.05,.40,g.b-g.r);g*=mix(vec3(1.),vec3(.80,.87,.96),blue);
  g=(g-.43)*1.13+.43+mix(vec3(-.014,.004,.026),vec3(.050,.022,-.030),smoothstep(.24,.78,lux));c=mix(c,clamp(g,0.,1.),uPaint);}
 {vec2 p=UV*vec2(1280.,720.),w=p*vec2(.084,.126)+p.yx*vec2(-.055,.032);float broad=n2(w*.46)-.5,flake=n2(w*1.44)-.5,dry=n2(p*vec2(.105,.42)+p.yx*vec2(.053,-.170))-.5,grit=fract(52.9829189*fract(dot(FRAGCOORD.xy,vec2(.06711056,.00583715))))-.5;
  c=pigments(c,0.,dry);float l2=dot(c,vec3(.23,.68,.09)),paper=smoothstep(.008,.15,l2)*(1.-.55*smoothstep(.74,1.,l2));c+=paper*(.012*grit+.021*dry+.031*flake+.020*broad);}
 COLOR=vec4(c*uFade,1.);}
