// ---------- the bare road of the race: one asphalt for both worlds that show it, the start in the city (39d_city_grid.js, kind 0) and the track (35_track.js, the one flight only) ----------
// x: metres from the axis of the road, w: metres along it as the city counts them (the track counts from its own zero, 275 m further on), z: depth. Colours in 0..255 before the light
const G_ROADLAMP=`float rkRow(vec3 p,vec3 n,float X,float zc){vec3 d=vec3(X-p.x,13.5-p.y,0.);float q=dot(d,d),z=mod(p.z-zc+6.,38.)-19.;return max(dot(n.xy,d.xy)/sqrt(q)*.85+.15*abs(n.z),0.)*220./(q+60.)*(.82+.36*exp(-z*z/90.));}
float rkMasts(vec3 p,vec3 n,float zc){return p.y>13.?.12:rkRow(p,n,-9.8,zc)+rkRow(p,n,9.8,zc);}
vec3 rkAir(vec3 L,float z,vec3 hc,float h){return mix(L,hc,(1.-exp(-max(z-40.,0.)/420.))*h);}
`;
const G_ROADBARE=`float rkFw(float x){return max(fwidth(x),1e-5);}
float rkLn(float x,float hw){float w=rkFw(x);return clamp((hw-abs(x))/w+.5,0.,1.)*min(1.,hw*2./w);}
float rkBd(float v,float a,float b){float w=rkFw(v);return smoothstep(a-w,a+w,v)-smoothstep(b-w,b+w,v);}
vec3 rkBare(float x,float w,float z){float s1=n2(vec2(x*2.3+7.,w*.05)),s2=n2(vec2(x*9.,w*.10)),s3=n2(vec2(x*38.,w*1.6)),pool=n2(vec2(x*.22,w*.045+3.));
 vec3 c=mix(vec3(93.,116.,133.),vec3(110.,142.,165.),smoothstep(-3.,-7.,x));c=mix(c,vec3(83.,105.,124.),smoothstep(3.,11.,x));c*=.90+.10*s1+.07*s2+.03*s3+.10*(pool-.5);
 {float w0=fbm2(vec2(x*.55+11.,w*.085),4),g=n2(vec2(x*7.,w*7.))*.5+n2(vec2(x*21.,w*21.))*.5;/* light and dark patches with wide soft edges: a hard edge would pass under her as a jump of the whole near road */c*=1.+.16*(smoothstep(.30,.68,w0)-.5)+.16*(g-.5)*smoothstep(70.,15.,z);}
 c*=1.-.35*rkLn(x-1.9,.03)-.35*rkLn(x+3.1,.03)*step(w,200.);c*=1.-.25*rkBd(fract(w/61.),.0,.002);
 return c*(1.-.13*exp(-pow((x-3.4)/1.5,2.))-.13*exp(-pow((x+3.4)/1.5,2.)));}
// the one flight: the night takes some of the blue out of the asphalt, its brightness stays
vec3 rkTone(vec3 c){return mix(c,vec3(1.,1.005,1.03)*dot(c,vec3(.2126,.7152,.0722)),.5);}
// the painted run-off beside the road after years of races (the flight): c the fresh colour, b the asphalt under it. Bleached, worn through in long patches, black with the rubber of those who slid over it, and wet: everything
// is drawn out along the way, as three metres pass in one picture
vec3 rkWorn(vec3 c,vec3 b,float x,float w){float f=fwidth(x),n0=smoothstep(1.2,.3,f),n1=smoothstep(.35,.08,f);vec3 q=mix(c,vec3(dot(c,vec3(.25,.6,.15)))*vec3(.86,1.02,1.12),.34)*.86;
 q*=1.+.42*(n2(vec2(x*.55+4.,w*.016))-.5)*n0+.30*(n2(vec2(x*2.6,w*.03+9.))-.5)*n0+.16*(n2(vec2(x*11.,w*.06))-.5)*n1;
 q=mix(q,b*1.02,.62*smoothstep(.60,.80,n2(vec2(x*.9+21.,w*.022))*.7+n2(vec2(x*4.3,w*.05+2.))*.3)*n0);
 for(int i=0;i<4;i++){float k=float(i),y=x-9.-k*4.3-3.4*sin(w*.0105+k*1.9)-1.2*sin(w*.023+k*4.),g=max(.13,f*.8);float t=exp(-y*y/(g*g))+exp(-(y-1.62)*(y-1.62)/(g*g));q*=1.-.50*(.13/g)*t*smoothstep(.30,.62,n2(vec2(w*.013+k*7.,3.)));}
 float sh=smoothstep(.42,.75,n2(vec2(x*.7+40.,w*.012)));return q+vec3(30.,36.,44.)*sh*n0;}
// painted lines: how white they are, worn a little
vec3 rkWhite(float x,float w){return vec3(206.,221.,234.)*(.90+.10*n2(vec2(x*9.,w*.10))+.05*n2(vec2(x*38.,w*1.6)));}
vec3 rkBlue(float x,float w){return vec3(8.,139.,181.)*(.93+.08*n2(vec2(x*9.,w*.10))+.05*n2(vec2(x*2.3+7.,w*.05)));}
// light of the two rows of lamps on a colour of the road
float rkLight(vec3 p,float zc){return .30+.70*min(.35+.65*rkMasts(p,vec3(0.,1.,0.),zc),1.7);}
`;
// a table of light (GRID.gradeMap) in a shader, and the way back from light to the colours 0..255
const G_LIGHTMAP=`vec3 lmap(sampler2D t,vec3 c){vec3 u=pow(clamp(c/20.,0.,1.),vec3(1./3.));return vec3(texture(t,vec2(u.r,.5)).r,texture(t,vec2(u.g,.5)).g,texture(t,vec2(u.b,.5)).b);}
vec3 unD(vec3 x){x=max(x,0.);return 255.*pow(clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));}
`;
// the flight: six boards of 9 m carry one sentence, each a few words of it (adTex(1), 35_track.js: a row for every part, six colours below each other).
// u: along the track, m: side (sign), colour, and in its fraction where the stretch begins; x: place on the board, y: the row
const G_ADSAY=`vec2 adSay(float u,float m){float r=u-fract(abs(m))*100.+.01,i=min(floor(mod(r,96.)/9.),5.),t=fract(mod(r,96.)/9.);if(m<0.){i=5.-i;t=1.-t;}return vec2(t,i+6.*mod(floor(r/96.)*5.+floor(abs(m)*.5),6.));}
`;
const G_ADRUN=G_ADSAY+`// a board so near that three of its nine metres pass in one picture: the lettering runs together along the way, or it would be bright and dark ten times a second. k: 0 as it is, 1 only its mean, by rows
vec3 adRun(vec3 c,float t,float y,float v,float k,vec2 g,vec2 h){if(k<=0.)return c;vec3 m=vec3(0.);for(int i=0;i<12;i++){float q=fract(t+(float(i)+.5)/12.);m+=mix(textureGrad(uAd,vec2(q,y),vec2(.05,0.),h).rgb*255.*.9,vec3(20.,24.,34.),step(.94,abs(q-.5)*2.));}/* each of the twelve takes the mean of its own piece, or their letters stand beside each other as ghosts */return mix(c,m/12.,k);}
`;
