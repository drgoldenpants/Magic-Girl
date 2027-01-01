// ---------- FFT ocean shared by the sea shots (B, E, J, M) ----------
// A JONSWAP wave spectrum is split over three rotated tiles (long, middle and short waves). For any time t the GPU
// evaluates displacement, slopes and the folding of the surface, so every frame can be drawn on its own.
// Marks swept laterally across the swell. Both the cliffs and the open
// water supply metres in the coast's axes and seconds on the sea clock.
// One curved brush stroke and a short, broken companion share each crest.
// Resolve the width on the water before perspective would turn it to dots.
const G_SEA_PAINT=`
float seaDab(vec2 p,float px){
 vec2 id=floor(p),rnd=h22(ivec2(id));
 vec2 q=fract(p)-.5-(rnd-.5)*vec2(.17,.44);
 q.y+=q.x*((rnd.y-.5)*.25+q.x*(rnd.x-.47)*.72);
 float w=max(.012,px),k=1.-smoothstep(.064,.19,px);
 float r=abs(q.y)+.062*smoothstep(.11,.34,abs(q.x));
 float mainDab=1.-smoothstep(.020-w,.049+w,r);
 float tip=1.-smoothstep(.07,.22,abs(q.x+.09));
 float secondDab=tip*(1.-smoothstep(.003,.025+w,abs(q.y-.109)));
 float tail=1.-smoothstep(.24,.40,abs(q.x)+.11*(rnd.x-.5));
 return k*tail*(mainDab+.65*secondDab)*smoothstep(.20,.69,rnd.x)
      *(1.-smoothstep(.39,.5,abs(fract(p.x)-.5)))
      *(1.-smoothstep(.32,.5,abs(fract(p.y)-.5)));
}
vec3 seaPaint(vec3 c,vec2 x,vec2 slope,float t,float px,float sun,float m){
 // m: metres to the eye. Close by a single bright dab would lie on the
 // water like a white plank, so there the highlights are only a breath.
 float close=smoothstep(60.,300.,m);
 vec2 p=vec2(dot(x,vec2(.53,.848)),dot(x,vec2(.848,-.53)));
 float face=dot(slope,vec2(.848,-.53));
 // Keep the wave's own mix of body colour and sky. Only individual
 // brush tips catch highlights, which fade as the squall comes in.
 float fleck=clamp(.5+face*3.,0.,1.),lit=smoothstep(.28,.68,fleck);
 c*=1.+sun*.20*(lit-.5);
 if(px<1.52){
  // Bend the long stroke across the swell, then comb out its dry edges.
  // The smallest shapes fade first as the water turns towards the horizon.
  p-=vec2(t*.36,t*1.52);
  float warp=n2(p*vec2(.069,.148));
  p.y+=1.68*(warp-.5)+.32*clamp(face,-.16,.16);
  float wash=n2(p*vec2(.13,.66)+3.);
  float edge=n2(p*vec2(.81,1.22)-2.);
  float chop=(wash-.5)*.51+(edge-.5)*.32*(1.-smoothstep(.12,.60,px));
  c*=1.+(smoothstep(-.04,.04,chop+.11*(fleck-.5))-.5)
        *.27*sun*(1.-smoothstep(.22,.94,px));
  float broken=smoothstep(-.11,.085,chop);
  float glaze=seaDab(p/vec2(29.,8.),px*.125);
  float glint=seaDab(p/vec2(13.,3.7)+vec2(8.7,.057*t),px*.27)
       +.82*seaDab(p/vec2(5.1,1.52)+vec2(.19*t,17.),px*.658);
  float foam=(glaze*.70+glint)*(.16+.84*broken)*(.19+.81*lit);
  c=mix(c,mix(vec3(.11,.27,.36),vec3(1.16,1.28,1.30),broken),
        mix(.13,1.,close)*min(.78,sun*foam)*smoothstep(.08,.38,warp));
 }
 return c;
}
`;

const SEA_N=256,SEA_ROT=[0,.62,1.37];
const SEA_MAT=SEA_ROT.map(a=>`mat2(${cos(a).toFixed(6)},${sin(a).toFixed(6)},${(-sin(a)).toFixed(6)},${cos(a).toFixed(6)})`);
const FS_SEA_SPEC=`uniform sampler2D uH;uniform float uT,uL;layout(location=0)out vec4 a;layout(location=1)out vec4 b;
void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 h=texelFetch(uH,p,0);vec2 n=vec2(p);n-=step(${SEA_N/2}.,n)*${SEA_N}.;vec2 k=n*6.2831853/uL;float l=max(length(k),1e-5),w=sqrt(9.81*l),c=cos(w*uT),s=sin(w*uT);
 vec2 e=vec2(h.x*c-h.y*s,h.x*s+h.y*c)+vec2(h.z*c+h.w*s,h.w*c-h.z*s);float xz=k.x*k.y/l,xx=k.x*k.x/l,zz=k.y*k.y/l;vec2 u=k/l;
 a=vec4(-e.y*u.x-e.x*u.y,e.x*u.x-e.y*u.y,e.x+xz*e.y,e.y-xz*e.x);b=vec4(-e.y*k.x-e.x*k.y,e.x*k.x-e.y*k.y,-xx*e.x+zz*e.y,-xx*e.y-zz*e.x);}`;
// one radix-4 Stockham step on two targets (four complex fields)
const FS_SEA_FFT=`uniform sampler2D uA,uB;uniform int uS,uHz;layout(location=0)out vec4 a;layout(location=1)out vec4 b;const int N=${SEA_N};
vec4 cm(vec4 v,vec2 w){return vec4(v.x*w.x-v.y*w.y,v.x*w.y+v.y*w.x,v.z*w.x-v.w*w.y,v.z*w.y+v.w*w.x);}
ivec2 at(int i){ivec2 p=ivec2(gl_FragCoord.xy);return uHz==1?ivec2(i,p.y):ivec2(p.x,i);}
void main(){int i=uHz==1?int(gl_FragCoord.x):int(gl_FragCoord.y),h=uS/2,q=uS/4,e=(i/uS)*h+i%h,f=e+N/2,g=(e/h)*q+e%q,k=(f/h)*q+f%q;float t1=6.2831853*float(e%h)/float(h),t2=6.2831853*float(i%uS)/float(uS);vec2 w1=vec2(cos(t1),sin(t1)),w2=vec2(cos(t2),sin(t2));
 a=texelFetch(uA,at(g),0)+cm(texelFetch(uA,at(g+N/2),0),w1)+cm(texelFetch(uA,at(k),0)+cm(texelFetch(uA,at(k+N/2),0),w1),w2);
 b=texelFetch(uB,at(g),0)+cm(texelFetch(uB,at(g+N/2),0),w1)+cm(texelFetch(uB,at(k),0)+cm(texelFetch(uB,at(k+N/2),0),w1),w2);}`;
const FS_SEA_OUT=`uniform sampler2D uA,uB;uniform float uC;layout(location=0)out vec4 d;layout(location=1)out vec4 s;
void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 a=texelFetch(uA,p,0),b=texelFetch(uB,p,0);float jx=1.+uC*b.z,jz=1.+uC*b.w;d=vec4(uC*a.x,a.z,uC*a.y,jx*jz-uC*uC*a.w*a.w);vec2 g=b.xy/max(vec2(jx,jz),.35);s=vec4(g,dot(g,g),d.w);}`;
class Sea{
 // o: wind speed (m/s), fetch (m), direction the waves run to (rad, 0 = +x, pi/2 = +z), tile lengths, chop, gain per tile
 constructor(o={}){this.o=o={wind:7,fetch:4e4,dir:0,L:[97,17.3,3.1],chop:[1,1,.8],gain:[1,1,1],spread:1,gamma:3.3,seed:7,...o};const P=Sea.p=Sea.p||{spec:new Prog('seaSpec',FS_SEA_SPEC),fft:new Prog('seaFft',FS_SEA_FFT),out:new Prog('seaOut',FS_SEA_OUT)};this.P=P;
  this.tmp=[0,1].map(()=>new RT(SEA_N,SEA_N,2,{fmt:gl.RGBA32F,nearest:true}));
  const cut=[TAU/o.L[0]*.9,TAU/o.L[1]*9,TAU/o.L[2]*9,TAU/o.L[2]*SEA_N/4];
  this.c=o.L.map((L,i)=>{const h=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,h);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,SEA_N,SEA_N);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,SEA_N,SEA_N,gl.RGBA,gl.FLOAT,Sea.spectrum(L,cut[i],cut[i+1],o,o.dir-SEA_ROT[i],o.gain[i],o.seed+i*31));
   for(const a of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,a,gl.NEAREST);const rt=new RT(SEA_N,SEA_N,2,{mips:true,repeat:true});const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e){gl.bindTexture(gl.TEXTURE_2D,rt.tex[1]);gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4);}return{h,rt,L};});this.t=NaN;this.sv=Sea.mss(o,cut[2],cut[3])*o.gain[2]**2;}
 static mss(o,k0,k1){const g=9.81,al=.076*Math.pow(o.wind*o.wind/(o.fetch*g),.22),wp=22*Math.pow(g*g/(o.wind*o.fetch),1/3);let s=0;for(let i=0;i<200;i++){const k=k0*Math.pow(k1/k0,(i+.5)/200),dk=k*Math.log(k1/k0)/200,w=sqrt(g*k);s+=k*k*al*g*g*Math.pow(w,-5)*exp(-1.25*Math.pow(wp/w,4))*g/(2*w)*dk;}return s;}
 static spectrum(L,k0,k1,o,dir,gain,seed){const N=SEA_N,R=rng(seed),a=new Float32Array(N*N*4),dk=TAU/L,g=9.81,al=.076*Math.pow(o.wind*o.wind/(o.fetch*g),.22),wp=22*Math.pow(g*g/(o.wind*o.fetch),1/3),H=[];
  const gauss=()=>{const r=sqrt(-2*Math.log(max(1e-9,R()))),v=R()*TAU;return[r*cos(v),r*sin(v)];};const Q={};
  const spread=s=>{const k=Math.round(s*8);if(Q[k])return Q[k];let q=0;for(let i=0;i<720;i++)q+=Math.pow(abs(cos((i/720-.5)*PI)),2*s)*TAU/720;return Q[k]=1/q;};
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const n=i<N/2?i:i-N,m=j<N/2?j:j-N,kx=n*dk,kz=m*dk,k=Math.hypot(kx,kz),x=gauss();let A=0;
   if(k>=k0&&k<k1&&n!==-N/2&&m!==-N/2){const w=sqrt(g*k),r=exp(-((w-wp)**2)/(2*(w<=wp?.07:.09)**2*wp*wp)),S=al*g*g*Math.pow(w,-5)*exp(-1.25*Math.pow(wp/w,4))*Math.pow(o.gamma,r);
    let s=o.spread*(w>wp?9.77*Math.pow(w/wp,-1.8):6.97*Math.pow(w/wp,4.06));s=clamp(s,.6,40);let d=Math.atan2(-kz,-kx)-dir;d=Math.atan2(sin(d),cos(d));A=.5*sqrt(S*spread(s)*Math.pow(abs(cos(d/2)),2*s)*g/(2*w)/k)*dk*gain;}
   H.push(x[0]*A,x[1]*A);}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=j*N+i,p=((N-j)%N)*N+(N-i)%N;a[q*4]=H[q*2];a[q*4+1]=H[q*2+1];a[q*4+2]=H[p*2];a[q*4+3]=-H[p*2+1];}return a;}
 update(t){if(t===this.t)return;this.t=t;const P=this.P;gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);this.c.forEach((c,i)=>{let[a,b]=this.tmp;a.bind();fsq(P.spec,{uH:c.h,uT:t,uL:c.L});
   for(const hz of[1,0])for(let s=4;s<=SEA_N;s*=4){b.bind();fsq(P.fft,{uA:a.tex[0],uB:a.tex[1],uS:s,uHz:hz});[a,b]=[b,a];}
   c.rt.bind();fsq(P.out,{uA:a.tex[0],uB:a.tex[1],uC:this.o.chop[i]});for(const x of c.rt.tex){gl.bindTexture(gl.TEXTURE_2D,x);gl.generateMipmap(gl.TEXTURE_2D);}});}
 uni(){const o={uSeaL:this.o.L,uSeaF:this.o.far||90,uSeaV:this.sv};this.c.forEach((c,i)=>{o['uD'+i]=c.rt.tex[0];o['uS'+i]=c.rt.tex[1];});return o;}
}
// the grid follows the view: azimuth columns, rows at even steps of the angle below the horizon
const SEA_NX=384,SEA_NY=232;
function seaGrid(){if(seaGrid.m)return seaGrid.m;const v=[],ix=[],B=8;/* narrow strips keep shaded vertices in the cache */for(let c=0;c<SEA_NX;c+=B){const o=v.length/2;for(let j=0;j<=SEA_NY;j++)for(let i=0;i<=B;i++)v.push((c+i)/SEA_NX,j/SEA_NY);
  for(let j=0;j<SEA_NY;j++)for(let i=0;i<B;i++){const a=o+j*(B+1)+i,b=a+1,d=a+B+1,e=d+1;ix.push(a,d,b,b,d,e);}}return seaGrid.m=new Mesh(v,[2],ix);}
// range of azimuth and depression that the camera sees: [first azimuth, span, steepest angle, row power]
function seaView(cam){let hd=Math.atan2(-cam.w[8],cam.w[10]),lo=9,hi=-9,dm=.05;if(abs(cam.w[9])>.999)hd=0;const tx=ASP/cam.F,ty=1/cam.F;let full=false;
 for(let j=0;j<=16;j++)for(let i=0;i<=16;i++){const d=V.norm(M.dir(cam.w,[(i/8-1)*tx*1.04,(j/8-1)*ty*1.04,-1])),a=Math.asin(-d[1]);if(a<-.05)continue;let z=Math.atan2(d[0],-d[2])-hd;z=Math.atan2(sin(z),cos(z));lo=min(lo,z);hi=max(hi,z);dm=max(dm,a);if(a>1.30)full=true;}
 if(full){lo=-PI;hi=PI;dm=PI/2;}const m=.12;return[hd+lo-(full?0:m),hi-lo+(full?0:2*m),min(PI/2-.004,dm+.10),1.7];}
const G_SEA=`uniform sampler2D uD0,uD1,uD2,uS0,uS1,uS2;uniform vec3 uSeaL,uSeaA;uniform float uSeaF,uSeaV;
const mat2 SR0=${SEA_MAT[0]},SR1=${SEA_MAT[1]},SR2=${SEA_MAT[2]};
// uSeaA: amplitude of the three tiles. seaS: slopes, their variance inside the pixel, folding of the three tiles
void seaS(vec2 x,float t,out vec2 s,out float v,out vec3 J){vec4 a=texture(uS0,x/uSeaL.x),b=texture(uS1,x*SR1/uSeaL.y),c=vec4(0.,0.,uSeaV,1.);if(t<uSeaF)c=mix(texture(uS2,x*SR2/uSeaL.z),c,smoothstep(.6,1.,t/uSeaF));
 s=a.xy*uSeaA.x+SR1*b.xy*uSeaA.y+SR2*c.xy*uSeaA.z;v=.5*dot(vec3(a.z-dot(a.xy,a.xy),b.z-dot(b.xy,b.xy),c.z-dot(c.xy,c.xy)),uSeaA*uSeaA);v=max(v,0.);J=vec3(a.w,b.w,c.w);}
vec3 seaD(vec2 x,float cell){vec3 l=max(vec3(0.),log2(cell/(uSeaL/${SEA_N}.))),a=uSeaA*smoothstep(7.5,5.5,l);vec3 d=textureLod(uD0,x/uSeaL.x,l.x).xyz*a.x,e=textureLod(uD1,x*SR1/uSeaL.y,l.y).xyz*a.y,f=textureLod(uD2,x*SR2/uSeaL.z,l.z).xyz*a.z;e.xz=SR1*e.xz;f.xz=SR2*f.xz;return d+e+f;}
`;
const VS_SEAG=`#version 300 es
precision highp float;precision highp sampler2D;layout(location=0)in vec2 aG;uniform mat4 uVP;uniform vec3 uEye;uniform vec4 uAz,uCalm;uniform float uDz;out vec2 vX;out vec3 vW;`+G_SEA+`
void main(){float az=uAz.x+aG.x*uAz.y,v=max(aG.y,1e-4),th=uAz.z*pow(v,uAz.w),h=uEye.y,r=min(h/tan(th),4e4);if(aG.y<=0.)r=4e4;vec2 x=uEye.xz+r*vec2(sin(az),-cos(az));float dt=uAz.z*uAz.w*pow(v,uAz.w-1.)/${SEA_NY}.,cl=max(dt*(h*h+r*r)/h*.8,r*uAz.y/${SEA_NX}.);
 vec3 d=seaD(x,cl);if(uCalm.w>0.)d*=mix(1.,uCalm.z,exp(-dot(x-uCalm.xy,x-uCalm.xy)/(uCalm.w*uCalm.w)));vX=x;vW=vec3(x.x+d.x,d.y,x.y+d.z);gl_Position=uVP*vec4(vW,1.);gl_Position.z+=uDz;}`;
// Mirror image of everything above the water, drawn from the same camera at half size
function mirrorVP(cam){return M.mul(cam.vp,[1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1]);}
// Upper half of a sky as a paraboloid map: cheap to look up for reflections. fs = GLSL defining vec3 SKY(vec3 d,float lod)
const SEA_ENV=1024;
function seaEnv(name,fs,uni){const rt=new RT(SEA_ENV,SEA_ENV,1,{mips:true}),P=new Prog(name,fs+`in vec2 uv;out vec4 o;void main(){vec2 q=uv*2.-1.;float r=dot(q,q);if(r>1.21)q*=1.1/sqrt(r),r=1.21;vec3 d=normalize(vec3(2.*q.x,1.-r,2.*q.y));d.y=max(d.y,.004);o=vec4(SKY(normalize(d),.6),1.);}`);rt.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(P,uni);gl.bindTexture(gl.TEXTURE_2D,rt.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);return rt.tex[0];}
// Reflection of sky and mirrored objects on a wavy surface: the slopes hidden
// inside a pixel are sampled along the view direction, which gives the long vertical smear of reflections on real water.
const G_SEAREFL=`uniform sampler2D uMir,uSkyR;uniform float uMirD,uMirL;
vec3 envR(vec3 d,float lod){return textureLod(uSkyR,d.xz/(1.+d.y)*.5+.5,lod).rgb;}
float fres(float c){float m=1.-c;float m2=m*m;return .02+.98*m2*m2*m;}
float gMir=0.;
vec3 mirTap(vec3 P,vec3 r,float lod,vec3 sky){vec4 q=uVP*vec4(P.x+r.x*uMirD,-r.y*uMirD,P.z+r.z*uMirD,1.);if(q.w<=.01)return sky;vec2 u=q.xy/q.w*.5+.5;float in_=smoothstep(-.12,.0,u.x)*smoothstep(1.12,1.,u.x)*smoothstep(1.25,1.,u.y);vec4 m=textureLod(uMir,clamp(u,.002,.998),lod)*in_;gMir=max(gMir,m.a);return sky*(1.-m.a)+m.rgb;}
// returns the reflected light, w = mean Fresnel reflectance
vec4 seaRefl(vec3 P,vec3 V,vec2 s,float v){float l=max(length(V.xz),1e-4);vec2 a=V.xz/l,p=vec2(-a.y,a.x);float sg=sqrt(v),sA=dot(s,a),sP=dot(s,p),W=0.,F=0.,lod=log2(max(1.,1.3*sg*${SEA_ENV/2}.));vec3 c=vec3(0.);
 // mean slope of the facets that can be seen, then three samples around it
 for(int i=-1;i<=1;i++){float q=sA+sg*1.45*float(i);float d=V.y-q*l;if(d<=0.)continue;vec2 g=q*a+sP*p;float k=inversesqrt(1.+dot(g,g));float w=(i==0?.58:.21)*d;d*=k;vec3 r=2.*d*k*vec3(-g.x,1.,-g.y)-V;if(r.y<.02)r.y=.02+.25*abs(r.y);r=normalize(r);float f=fres(d);c+=w*f*mirTap(P,r,lod-uMirL,envR(r,lod));F+=w*f;W+=w;}
 return W>0.?vec4(c/W,F/W):vec4(envR(normalize(vec3(-V.x,.05,-V.z)),lod)*.9,.9);}
// glitter of a distant light in direction L on slopes with the given variance (Gaussian slope distribution)
float seaGlint(vec3 V,vec3 L,vec2 s,float v){vec3 h=normalize(V+L);if(h.y<=.02)return 0.;vec2 q=-h.xz/h.y-s;float k=v+.0006,p=exp(-.5*dot(q,q)/k)/(6.2832*k);float hy=h.y*h.y;return p*fres(max(dot(V,h),0.))/(4.*hy*hy*max(V.y,.06));}
`;
