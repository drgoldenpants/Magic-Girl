// ---------- short exposure, cel contours, bloom, colour and paint ----------
// Lengths in pixels are meant for a picture with 720 lines and grow with it: a larger picture looks the same, only cleaner.
const FS_MBLUR=G_NOISE+`in vec2 uv;uniform sampler2D uC,uV;uniform vec2 uRes;uniform float uK,uSeed,uTap,uFt;uniform int uN,uPass;out vec4 o;   // uFt: what stands calmly in front of a rushing sky keeps its own speed and does not smear into the sky (z of uV: distance, 0 = far away)
// a pixel without a value (0/0 somewhere in a scene) takes the one beside it: glow and blur would spread it over the picture
vec4 tc(vec2 p){vec4 c=texture(uC,p);if(dot(c,c)<1e18)return c;c=texture(uC,p+vec2(3.,2.)/vec2(textureSize(uC,0)));return dot(c,c)<1e18?c:vec4(0.,0.,0.,1.);}
void main(){vec2 v=texture(uV,uv).xy*uK;if(!(dot(v,v)<1e9))v=vec2(0.);float z=max(1.,uRes.y/720.),z0=uFt>0.?texture(uV,uv).z:0.;
 // the rim of a thing before the sky holds the mean of both speeds: it takes the speed of the thing itself, or the edge gets teeth
 if(uFt>0.&&z0>0.){ivec2 c0=ivec2(gl_FragCoord.xy),c1=textureSize(uV,0)-1;float lo=z0,hi=z0;vec2 vh=v;for(int i=0;i<9;i++){vec3 q=texelFetch(uV,clamp(c0+ivec2(i%3-1,i/3-1),ivec2(0),c1),0).xyz;lo=min(lo,q.z);if(q.z>hi){hi=q.z;vh=q.xy*uK;}}if(lo<=0.&&dot(vh,vh)<1e9){v=vh;z0=hi;}}
 // dilate slightly so fast pixels smear over slow silhouettes
 for(int i=0;i<4;i++){vec3 q3=texture(uV,uv+vec2(i<2?-1.:1.,(i&1)==0?-1.:1.)*6.*z/uRes).xyz;vec2 q=q3.xy*uK;if(dot(q,q)>dot(v,v)*1.6&&!(uFt>0.&&z0>0.&&(q3.z<=0.||q3.z>z0*1.3)))v=mix(v,q,.5);}
 // Even in a steep dive keep a brush-width of detail in the near ground.
 float l=length(v*uRes);if(l<.7){o=tc(uv);return;}
 float kSpeed=l/(uRes.y*.018),shutter=inversesqrt(1.+kSpeed*kSpeed);
 v*=shutter;l*=shutter;
 int n=int(clamp(l*(uFt>0.?1.1:.93),5.,float(uN)));vec4 s=vec4(0.);float w=0.;
 // fine blur: pass 1 takes evenly spaced samples without noise, pass 2 the mean over the gap between two of them: together one smooth streak
 if(uPass==2){vec2 g=v/float(n);float e=length(g*uRes);if(e<1.){o=tc(uv);return;}int m=int(min(ceil(e),32.));for(int i=0;i<m;i++){vec2 p=uv+g*((float(i)+.5)/float(m)-.5);float k=1.;if(uFt>0.){vec3 q=texture(uV,p).xyz;if(z0<=0.?q.z>0.&&length(q.xy*uK)<.92*length(v):q.z<=0.)k=.02;}s+=tc(p)*k;w+=k;}o=s/w;return;}
 float j=uPass==1?.5:fract(52.9829189*fract(dot(gl_FragCoord.xy+mod(uSeed,8.)*5.588,vec2(.06711056,.00583715))));
 for(int i=0;i<n;i++){float t=(float(i)+j)/float(n)-.5;float k=1.-uTap*smoothstep(.12,.52,abs(t));vec2 p=uv+v*t;if(min(p.x,p.y)<0.||max(p.x,p.y)>1.)k*=.02;if(uFt>0.){vec3 m=texture(uV,p).xyz;if(m.z>0.&&(z0<=0.||m.z<z0*.77)&&length(m.xy*uK)<(z0<=0.?max(2.*abs(t),.92):2.*abs(t))*length(v))k*=.02;}vec4 c=tc(p);c.rgb=min(c.rgb,vec3(60.));s+=c*k;w+=k;}o=s/w;}`;
// mean over the area of one pixel of a smaller target
const FS_BOX=`in vec2 uv;uniform sampler2D uC;uniform vec2 uPx;uniform int uN;out vec4 o;void main(){vec3 s=vec3(0.);for(int j=0;j<uN;j++)for(int i=0;i<uN;i++){vec3 c=texture(uC,uv+((vec2(i,j)+.5)/float(uN)-.5)*uPx).rgb;s+=dot(c,c)<1e18?c:vec3(0.);}o=vec4(s/float(uN*uN),1.);}`;
const FS_DOWN=`in vec2 uv;uniform sampler2D uC;uniform vec2 uPx;uniform float uTh;out vec4 o;
void main(){vec3 s=vec3(0.);float w=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){float k=(i==0?2.:1.)*(j==0?2.:1.);vec3 c=texture(uC,uv+vec2(i,j)*uPx).rgb;if(!(dot(c,c)<1e18))c=vec3(0.);if(uTh>0.){float l=max(c.r,max(c.g,c.b));k/=1.+l*.08;c*=smoothstep(uTh*.5,uTh*1.6,l);}s+=c*k;w+=k;}o=vec4(s/w,1.);}`;
const FS_UP=`in vec2 uv;uniform sampler2D uC,uB;uniform vec2 uPx;uniform float uMix;out vec4 o;
void main(){vec3 s=vec3(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)s+=texture(uC,uv+vec2(i,j)*uPx).rgb*(i==0?2.:1.)*(j==0?2.:1.);o=vec4(texture(uB,uv).rgb+s/16.*uMix,1.);}`;
const FS_COMP=`in vec2 uv;uniform sampler2D uC,uF,uM;uniform float uHaze;
uniform vec3 uHazeC,uFz,uTint;uniform int uFn;out vec4 o;

// Pull a line just inside the painted cel. The light-facing side has a finer
// nib. The eight samples follow actual subpixel coverage, including loose hair.
// Depth separates overlapping limbs without tracing every shadow or highlight.
vec3 contour(vec4 f,vec4 mark){
 if(f.a<.025 || mark.z<=0.)return f.rgb;  // additive sparks, cast shadows
 float z=mark.z/max(.25,f.a);
 vec2 nib=uFz.yz*max(.70,1./(720.*uFz.z))*clamp(1.19-.068*z,.83,1.14);
 float clearSide=1.,farSide=mark.z;
 for(int i=0;i<8;i++){
  float a=float(i)*.78539816;
  vec2 d=vec2(cos(a),sin(a));
  vec2 p=uv+nib*d*(1.09+dot(d,vec2(.10,-.22)));
  clearSide=min(clearSide,textureLod(uF,p,0.).a);
  if(i%2==0)farSide=max(farSide,textureLod(uM,p,0.).z);
 }
 float edge=clamp((f.a-clearSide)/max(f.a,.35),0.,1.);
 float overlap=smoothstep(.022,.104,(farSide-z)/max(1.,z))*smoothstep(.88,1.,f.a);
 float amount=max(edge,.83*overlap)*(1.-.79*smoothstep(.015,.28,mark.w));
 // Aubergine ink picks up a little local pigment. Blend in perceptual
 // units so that the same stroke is legible over both linen and dark hair.
 vec3 c=max(vec3(0.),f.rgb),ink=vec3(.009,.006,.014)+.030*c/(.32*f.a+c);
 vec3 q=mix(sqrt(c),sqrt(min(c,ink*f.a)),.94*amount);
 return q*q;
}
void main(){
 vec4 f=texture(uF,uv),mark=texture(uM,uv);
 // Feather the straw only a short way along its direction. A single search
 // ring replaces the two wide rings used for defocused bristles.
 if(uFz.x>0.){
  vec4 M=mark;
  for(int i=0;i<8;i++){
   float a=float(i)*.78539816;
   vec4 e=texture(uM,uv+vec2(cos(a),sin(a))*uFz.x*uFz.yz);
   if(e.w>M.w)M=e;
  }
  if(M.w>.05&&(mark.w>.2||f.a<.97)){
   vec2 D=M.xy/max(length(M.xy),.01),A=vec2(-D.y,D.x)*.36;
   vec4 s=f;
   for(int i=0;i<uFn;i++){
    float t=(float(i)+.5)/float(uFn),a=float(i)*2.39996;
    s+=textureLod(uF,uv+(D*cos(a)+A*sin(a))*sqrt(t)*uFz.x*M.w*uFz.yz,0.);
   }
   f=s/float(uFn+1);
  }
 }
 f.rgb=contour(f,mark);
 vec3 c=texture(uC,uv).rgb;
 if(uHazeC.r<0.)f*=1.-uHaze;
 else f.rgb=mix(f.rgb*uTint,uHazeC*f.a,uHaze);
 o=vec4(c*(1.-f.a)+f.rgb,1.);
}`;
// whole-layer motion blur along one screen vector (rider sweeping past the camera)
const FS_LBLUR=`in vec2 uv;uniform sampler2D uC;uniform vec2 uVc,uAc;uniform int uN;out vec4 o;void main(){float j=uN>18?.5:fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));vec4 s=vec4(0.);for(int i=0;i<uN;i++)s+=texture(uC,uv+uVc*((float(i)+j)/float(uN)-.5)+uAc*(float(i&1)-.5));o=s/float(uN);}`;
const FS_COPY=`in vec2 uv;uniform sampler2D uC;out vec4 o;void main(){o=texture(uC,uv);}`;
// Small residual scene grain. Paper texture and 8-bit dither are applied
// after the last composite, to avoid building up noise through cloud layers.
const G_LAST=`uniform float uGrain,uSeed,uDith;vec3 last(vec3 c){c+=(h12(ivec2(gl_FragCoord.xy)+int(uSeed)*131)-.5)*uGrain;return c+(fract(52.9829189*fract(dot(gl_FragCoord.xy+mod(uSeed,64.)*5.588238,vec2(.06711056,.00583715))))-.5)*uDith;}`;
const FS_FINAL=G_NOISE+G_LAST+`in vec2 uv;uniform sampler2D uC,uB;uniform vec2 uPx;uniform float uExp,uBloom,uSat,uCon,uVig,uCA,uSharp,uFade,uLin;uniform vec3 uLift,uGamma,uGain,uShk,uT0,uT1,uT2;out vec4 o;
vec3 tm(vec3 x){x=max(x,0.);return(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);}
vec3 grab(vec2 p){return texture(uC,p).rgb;}
void main(){vec2 w=clamp((uv-.5)*uShk.z+.5+uShk.xy,vec2(0.),vec2(1.)),q=uv-.5,px=uPx;float r2=dot(q,q);vec3 c;c.r=grab(w+q*uCA*r2).r;c.g=grab(w).g;c.b=grab(w-q*uCA*r2).b;
 vec3 b=(grab(w+vec2(px.x,0.))+grab(w-vec2(px.x,0.))+grab(w+vec2(0.,px.y))+grab(w-vec2(0.,px.y)))*.25;c=max(c+clamp((c-b)*uSharp,-.12*(c+.05),.12*(c+.05)),0.);
 c+=texture(uB,w).rgb*uBloom;c*=uExp;c*=1.-uVig*smoothstep(.12,.62,r2*1.35);c=tm(c);c=clamp(c,0.,1.);
 c=pow(c,vec3(1./2.2));c=c*uGain+uLift*(1.-c);c=pow(max(c,0.),1./uGamma);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,uSat);c=mix(c,c*c*(3.-2.*c),uCon);
 c=pow(clamp((c-uT0)*uT1,0.,1.),uT2);c*=uFade;o=vec4(uLin>0.?pow(clamp(c,0.,1.),vec3(2.2)):last(c),1.);}`;
// large picture to its final size, one direction at a time, in linear light: cubic filter (uBC) held between the nearest samples, so that bright edges get no dark lines
const FS_SCALE=G_NOISE+G_LAST+`uniform sampler2D uC;uniform float uZ;uniform vec2 uBC;uniform int uY;out vec4 o;
float kr(float x){float B=uBC.x,C=uBC.y;x=abs(x);return x<1.?((12.-9.*B-6.*C)*x*x*x+(-18.+12.*B+6.*C)*x*x+6.-2.*B)/6.:x<2.?((-B-6.*C)*x*x*x+(6.*B+30.*C)*x*x+(-12.*B-48.*C)*x+8.*B+24.*C)/6.:0.;}
void main(){ivec2 p=ivec2(gl_FragCoord.xy),n=textureSize(uC,0)-1;float c=(float(uY>0?p.y:p.x)+.5)*uZ-.5,w=0.;vec3 s=vec3(0.),lo=vec3(9.),hi=vec3(0.);
 for(int i=int(ceil(c-2.*uZ)),e=int(floor(c+2.*uZ));i<=e;i++){float x=(float(i)-c)/uZ,k=kr(x);vec3 v=texelFetch(uC,uY>0?ivec2(p.x,clamp(i,0,n.y)):ivec2(clamp(i,0,n.x),p.y),0).rgb;s+=v*k;w+=k;if(abs(x)<.8){lo=min(lo,v);hi=max(hi,v);}}
 s=clamp(s/w,lo,hi);o=vec4(uY>0?last(pow(s,vec3(1./2.2))):s,1.);}`;
let POST;
// two finished pictures mixed as light
const FS_MIX=`in vec2 uv;out vec4 o;uniform sampler2D uA,uB;uniform float uW;void main(){vec3 g=vec3(2.2),a=pow(max(texture(uA,uv).rgb,0.),g),b=pow(max(texture(uB,uv).rgb,0.),g);o=vec4(pow(mix(a,b,uW),1./g),1.);}`;
function initPost(){
 const p={blur:new Prog('mblur',FS_MBLUR),box:new Prog('box',FS_BOX),down:new Prog('down',FS_DOWN),up:new Prog('up',FS_UP),comp:new Prog('comp',FS_COMP),lb:new Prog('lblur',FS_LBLUR),copy:new Prog('copy',FS_COPY),fin:new Prog('final',FS_FINAL),scale:new Prog('scale',FS_SCALE),mix:new Prog('mix',FS_MIX)};
 p.env=new RT(W,H,2,{depth:true});p.envMS=null;p.fg=new RT(W*FGK,H*FGK,2,{depth:true,ms:4});p.a=new RT(W,H,1);p.b=new RT(W,H,1);p.bl=[];p.bu=[];
 // bloom: always the same steps, so that the glow is as wide in every picture size. b0, b1: start and end of the chain for more than 720 lines
 for(let i=0;i<6;i++){const w=1280>>(i+1),h=720>>(i+1);p.bl.push(new RT(w,h));p.bu.push(new RT(w,h));}p.b0=p.b1=null;p.black=tex2D(1,1);
 POST=p;}
// The city pre-compensates tiny lights with this same ca value.
const GRADE0={exp:1,bloom:.12,th:1.2,sat:1,con:0,vig:.25,ca:0,sharp:.5,grain:.005,lift:[0,0,0],gamma:[1,1,1],gain:[1,1,1],fade:1,tone:[[0,0,0],[1,1,1],[1,1,1]]};
// target: a framebuffer for the picture instead of the canvas; 'float': P.out gets it with 32 bits and without the 8-bit noise
function finishFrame(src,g,seed,target){const P=POST;g={...GRADE0,...g};gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
 let s=src.tex[0],w=src.w,h=src.h;const big=w>1280;
 if(big){P.b0=P.b0||new RT(1280,720);P.b1=P.b1||new RT(1280,720);P.b0.bind();fsq(P.box,{uC:s,uPx:[1/1280,1/720],uN:Math.ceil(w/1280)});s=P.b0.tex[0];w=1280;h=720;}
 P.bl.forEach((r,i)=>{r.bind();fsq(P.down,{uC:s,uPx:[1/w,1/h],uTh:i?0:g.th});s=r.tex[0];w=r.w;h=r.h;});
 let u=P.bl[5];const up=(r,b,k)=>{r.bind();fsq(P.up,{uC:u.tex[0],uB:b,uPx:[1/u.w,1/u.h],uMix:k});u=r;};for(let i=4;i>=0;i--)up(P.bu[i],P.bl[i].tex[0],.95);if(big)up(P.b1,P.black,1);
 const k=max(1,H/720),fl=target==='float',L={uSeed:seed,uGrain:.2*g.grain*GRAINK*max(1,OH/720)*g.fade,uDith:0},
  F={uC:src.tex[0],uB:u.tex[0],uPx:[k/W,k/H],uExp:g.exp,uBloom:.76*g.bloom,uSat:g.sat,uCon:g.con,uVig:g.vig,uCA:0,uSharp:.18*g.sharp*SHARPK,uLift:g.lift,uGamma:g.gamma,uGain:g.gain,uFade:g.fade,uShk:g.shk||[0,0,1],uT0:g.tone[0],uT1:g.tone[1],uT2:g.tone[2]};
 if(fl){P.out=P.out||new RT(OW,OH,1,{fmt:gl.RGBA32F,nearest:true});target=P.out.fb;}const last=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,target||null);gl.viewport(0,0,OW,OH);};
 if(SS===1){last();fsq(P.fin,{...F,...L,uLin:0});return;}
 P.big=P.big||new RT(W,H);P.mid=P.mid||new RT(OW,H);P.big.bind();fsq(P.fin,{...F,...L,uLin:1});P.mid.bind();fsq(P.scale,{...L,uC:P.big.tex[0],uZ:W/OW,uY:0,uBC:[0,.5]});last();fsq(P.scale,{...L,uC:P.mid.tex[0],uZ:H/OH,uY:1,uBC:[0,.5]});}

// Lay in broad areas of colour at half resolution, where a texture sample
// already covers four pixels. Each sector has a short and a long brush tip.
// The lowest variance sectors carry most of the colour. Blend their votes
// continuously so a light change cannot flip the brush to the other side.
const FS_GOUACHE_BASE=G_NOISE+`in vec2 uv;out vec4 o;
uniform sampler2D uC;
uniform vec2 uStep;
vec3 spot(vec2 p){return clamp(texture(uC,uv+p*uStep).rgb,0.,1.);}
vec4 sector(vec3 a,vec3 b,vec3 c,vec3 d,vec3 e){
 vec3 sum=a+b+c+d+e;
 float v=dot(a,a)+dot(b,b)+dot(c,c)+dot(d,d)+dot(e,e)-dot(sum,sum)/6.;
 float w=1./(1.+9.*max(v,0.));
 return vec4(sum/6.,1.)*w*w;
}
void main(){
 vec2 p=uv/uStep;
 vec3 c=spot(vec2(0.));
 float turn=n2(.027*p)-.5,width=n2(.085*p+vec2(15.,6.));
 vec2 a=vec2(2.75,.60+turn*3.7)*(.84+.40*width);
 vec2 b=vec2(-a.y,a.x)*.72;
 vec3 e=spot(a)-c,w=spot(-a)-c,n=spot(b)-c,s=spot(-b)-c;
 vec3 E=spot(2.*a)-c,W=spot(-2.*a)-c,N=spot(2.*b)-c,S=spot(-2.*b)-c;
 vec4 q=sector(e,n,spot(a+b)-c,E,N)+sector(n,w,spot(b-a)-c,N,W)
       +sector(w,s,spot(-a-b)-c,W,S)+sector(s,e,spot(a-b)-c,S,E);
 o=vec4(c+q.rgb/max(.026,q.a),1.);
}`;

// A fine, broken outline sits over the broad paint. The colour key follows
// the lighting of the flight, with cool distance, green shadows, warm paper
// in the sun and a deep blue wash when the storm closes over the sea.
// The foreground stays on its own cel, with the same thin line even when
// the textures behind it have wide brush marks.
const FS_PIGMENTS=G_NOISE+`in vec2 uv;out vec4 o;
uniform sampler2D uC,uWash,uCel;
uniform vec2 uStep,uFine;   // uFine: the fine brush, uStep: the broad one and the paper
uniform float uCrisp;
uniform vec4 uLight;
uniform vec4 uPlace;
uniform float uTooth,uDither;
const vec3 Y=vec3(.23,.68,.09);
vec3 atPaint(vec2 d){return clamp(texture(uC,uv+uFine*d).rgb,0.,1.);}
vec4 dab(vec3 a,vec3 b,vec3 d){
 vec3 s=a+b+d;
 float scatter=max(0.,dot(a,a)+dot(b,b)+dot(d,d)-.25*dot(s,s));
 float k=1./(1.+18.*scatter);
 return vec4(.25*s,1.)*(k*k);
}
vec3 pigments(vec3 src,float fg,float dry){
 float day=uLight.x,wood=uLight.y,shower=uLight.z,night=uLight.w;
 float farm=uPlace.x,grass=uPlace.y,coast=uPlace.z,openSea=uPlace.w;
 float l=dot(Y,src),lit=smoothstep(.16,.76,l);
 float low=1.-smoothstep(.13,.50,l),hi=smoothstep(.66,.97,l);
 float green=smoothstep(.018,.14,src.g-src.b)*smoothstep(-.10,.09,src.g-src.r);
 float blue=smoothstep(.03,.28,src.b-src.r);
 float face=1.-fg;
 // Keep the same underlying dye, even on close-ups and over open water.
 // Small value steps break up broad gradients in sunlit paint.
 float sat=1.-face*(.105*day+.075*night+.11*wood+.105*green*day
                   +.098*farm-.112*coast*blue);
 vec3 c=mix(vec3(l),src,sat);
 float mid=smoothstep(.075,.26,l)*(1.-smoothstep(.69,.94,l));
 c-=.0095*mid*face*sin(42.5*l+dry*.85);
 c+=low*vec3(.033,.042,.058)*(day+.66*night+.76*shower);
 c+=face*(vec3(.012,.010,-.002)*day*lit-vec3(.014,.025,.052)*hi*day);
 // Yellow-green stipples are painted into the pasture. The more distant
 // and darker leaves share a blue-green wash, like the tree on the lane.
 c+=face*day*green*mix(vec3(-.026,.006,.087),vec3(.032,-.006,.000),lit);
 c+=face*day*vec3(.035,.025,.031)*farm*farm*(1.-hi);
 c+=face*day*grass*vec3(.020,.008,.033)*green;
 c+=face*wood*blue*vec3(-.018,.002,-.063);
 c+=face*coast*vec3(.014,.033,.035)*(1.-hi);
 // The low flight at the waterline faces the bright sky. Hold that skylight
 // on the white hull, then let it fall away as the front crosses the sun.
 c+=face*openSea*vec3(.065,.074,.081)*(.68+.32*mid-.26*hi);
 c+=face*shower*vec3(-.027,.022,.048)*(.70+low*.30);
 // Soften the brightest whites to the hue of warm paper. Night lights,
 // lightning and sparks retain enough range to light the surroundings.
 c=mix(c,vec3(.966,.944,.900),hi*day*face*.20);
 return c;
}
void main(){
 vec2 p=uv/uStep;
 float fg=smoothstep(.025,.86,texture(uCel,uv).a);
 vec2 x=vec2(1.69,.46),y=vec2(-.37,1.25);
 vec3 c=atPaint(vec2(0.)),e=atPaint(x)-c,w=atPaint(-x)-c,
      n=atPaint(y)-c,s=atPaint(-y)-c;
 vec4 q=dab(n,e,atPaint(y+x)-c)+dab(e,s,atPaint(x-y)-c)
       +dab(s,w,atPaint(-x-y)-c)+dab(w,n,atPaint(y-x)-c);
 vec3 raw=c;
 c+=mix(.76,.44,fg)*(1.-uCrisp)*q.rgb/max(.24,q.a);
 // A little variation in brush width, without frame-random offsets.
 vec2 uvw=p*vec2(.084,.126)+p.yx*vec2(-.055,.032);
 float broad=n2(uvw*.46)-.5,flake=n2(uvw*1.44)-.5;
 float dry=n2(p*vec2(.105,.42)+p.yx*vec2(.053,-.170))-.5;
 vec3 wash=texture(uWash,uv+uStep*vec2(flake,broad)*1.18).rgb;
 vec3 d=wash-c;
 vec2 slope=vec2(dot(e-w,Y),dot(n-s,Y));
 // Keep the broad wash between the lines. A window frame, roof tile or
 // rail has a strong local gradient and needs a much narrower brush.
 float ridge=smoothstep(.046,.21,length(slope));
 float trust=1.-smoothstep(.070,.31,length(d));
 c+=d*(1.-fg)*trust*(.58+.22*flake-.32*ridge)*(1.-.45*uCrisp);
 // what the brush took from the drawing underneath comes back as fine lines, without a halo
 {vec3 m=raw-.25*(4.*raw+e+w+n+s);float k=dot(m,Y);c+=uCrisp*clamp(k*1.1,-.045,.045);}
 float line=smoothstep(.010,.105,.25*dot(e+w+n+s,Y))
           *smoothstep(.082,.31,length(slope))*(1.-smoothstep(.56,.87,dot(c,Y)));
 c=pigments(c,fg,dry);
 c*=1.-line*mix(.225,.26,fg);
 // Paper tooth is stationary, while the painted grass, foam and cloud
 // strokes have their own world-space positions and follow the scene.
 float grit=h12(ivec2(gl_FragCoord.xy))-.5;
 float l=dot(c,Y),paper=smoothstep(.008,.15,l)*(1.-.55*smoothstep(.74,1.,l));
 c+=paper*uTooth*(.020*grit+(.021*dry+.031*flake+.020*broad)*(1.-.70*fg));
 o=vec4(clamp(c+grit*uDither,0.,1.),1.);
}`;

// How fine the drawing under the paint is. Before, every line was mixed with a ring 1.5 (in 720 lines: 1) pixels wide or more, so that a full HD picture showed no more than a small one.
const PAINTK={fine:.55,crisp:.5};
function paintPicture(target,draw,frame){
 const P=POST,plate=P.plate||=new RT(OW,OH);
 if(plate.w!==OW||plate.h!==OH)plate.alloc(OW,OH);
 draw(plate.fb);
 if(frame!=null&&LENSDROPS.on)LENSDROPS.draw(P,plate,frame);   // water on the glass before the eye (69t_lens_drops.js)
 const floating=target==='float',scale=max(.55,OH/720),step=[scale/OW,scale/OH];
 if(floating)target=(P.out||=new RT(OW,OH,1,{fmt:gl.RGBA32F,nearest:true})).fb;
 gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
 const w=max(2,OW>>1),h=max(2,OH>>1),wash=P.paperWash||=new RT(w,h);
 if(wash.w!==w||wash.h!==h)wash.alloc(w,h);
 wash.bind();
 fsq(P.washTip||=new Prog('pigmentBase',FS_GOUACHE_BASE),{uC:plate.tex[0],uStep:step});
 // Use the presentation clock so colour follows the cut, including the lap.
 const f=frame??0,at=(a,b)=>sstep(a,b,f),during=(a,b,c,d)=>at(a,b)*(1-at(c,d));
 const night=at(3110,3490)*(1-at(5320,5385)),shower=during(2240,2420,2620,2740);
 const wood=during(710,795,1080,1169),day=(1-at(3110,3490))*(1-shower);
 gl.bindFramebuffer(gl.FRAMEBUFFER,target||null);gl.viewport(0,0,OW,OH);
 fsq(P.paint||=new Prog('pigments',FS_PIGMENTS),{
  uC:plate.tex[0],uWash:wash.tex[0],uCel:P.fg.tex[0],uStep:step,uFine:[step[0]*PAINTK.fine,step[1]*PAINTK.fine],uCrisp:PAINTK.crisp,
  uLight:[day,wood,shower,night],
  uPlace:[1-at(346,600),during(1100,1170,1540,1630),
          during(1560,1650,2240,2400),during(1920,2110,2200,2370)],
  uTooth:GRAINK,uDither:floating?0:1/255
 });
}
