// ---------- lit cloud volumes: a library of voxel clouds (tools/bake_sky.py) drawn as instanced boxes ----------
// One 128 x 288 x 112 texture holds six clouds stacked along y. r: sunlight that reaches the voxel, g: sunlight scattered many
// times, b: sky light, a: density. The light was traced for a sun at azimuth 0, 20 degrees high, so clouds may be mirrored in x
// but never turned; a negative vertical scale hangs a cloud upside down from a ceiling.
const CVOL={cu1:[0,48],cu2:[48,64],bank:[112,40],frac:[152,32],strat:[184,32],wall:[216,72]},CVN=[128,288,112],CVH=2.6/128;
// The cloud layer is painted, blended and blurred in display colours (0..1): half a cloud over dark sea then looks like half a cloud, where
// blending light would turn every thin edge pink. FS_CBLUR (pass 1) or coverClouds() turns the finished layer into scene light.
const G_DL=`vec3 D(float r,float g,float b){return vec3(r,g,b)/255.;}
`,G_DEC=`vec3 enc(vec3 x){x=max(x,0.);return pow(clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.),vec3(1./2.2));}
vec3 dec(vec3 v){vec3 y=min(pow(max(v,0.),vec3(2.2)),.972),a=2.43*y-2.51,q=.59*y-.03,c=.14*y;return(-q-sqrt(max(vec3(0.),q*q-4.*a*c)))/(2.*a);}
`;
let CLOUD3=null;
function cloudTex(){if(CLOUD3)return CLOUD3;const a=assetTex('sky_vd.webp',{mips:false}),b=assetTex('sky_vl.webp',{mips:false}),t=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,t);gl.texStorage3D(gl.TEXTURE_3D,4,gl.RGBA8,...CVN);
 const p=new Prog('cvcopy',`uniform sampler2D uA,uB;uniform int uZ;out vec4 o;void main(){ivec2 q=ivec2(gl_FragCoord.xy)+ivec2(uZ%16,uZ/16)*ivec2(${CVN[0]},${CVN[1]});o=vec4(texelFetch(uB,q,0).rgb,texelFetch(uA,q,0).r);}`),fb=gl.createFramebuffer();
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,CVN[0],CVN[1]);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);for(let z=0;z<CVN[2];z++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,t,0,z);fsq(p,{uA:a,uB:b,uZ:z});}
 gl.bindTexture(gl.TEXTURE_3D,t);gl.generateMipmap(gl.TEXTURE_3D);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,w,gl.CLAMP_TO_EDGE);
 gl.deleteTexture(a);gl.deleteTexture(b);gl.deleteFramebuffer(fb);return CLOUD3=t;}
// instance: base centre relative to the camera, horizontal scale | vertical scale, mirror (+-1), density, opacity | y offset and height in voxels, detail seed, tint | direction of flight past it (x, z): close by, its texture is combed along it
const VS_CVOL=`#version 300 es
layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;layout(location=3)in vec4 a3;uniform mat4 uVPc;out vec3 vP;flat out vec4 v0,v1,v2,v3;
void main(){int i=gl_VertexID%36;if(a1.x<0.)i=35-i;const int K[36]=int[36](0,1,3,0,3,2,4,6,7,4,7,5,0,4,5,0,5,1,2,3,7,2,7,6,0,2,6,0,6,4,1,5,7,1,7,3);int k=K[i];vec3 c=vec3(k&1,(k>>1)&1,(k>>2)&1);
 vec3 lo=vec3(-1.3,-.08,-1.1375),l=lo+c*vec3(128.,a2.y,112.)*${CVH};vP=a0.xyz+l*vec3(a0.w,a1.x,a0.w);v0=a0;v1=a1;v2=a2;v3=a3;gl_Position=uVPc*vec4(vP,1.);}`;
const FS_CVOL=G_NOISE+G_DL+`in vec3 vP;flat in vec4 v0,v1,v2,v3;uniform sampler3D uVol,uNoise;uniform mat4 uVPc,uPVPc;uniform vec3 uSun,uShift;uniform vec4 uTone;uniform sampler2D uRamp;uniform vec3 uHzA,uHzB;uniform vec3 uHz;uniform float uPx,uSeed,uDet,uPow;uniform vec2 uOrg,uWs,uNear;uniform float uStk;uniform vec3 uCast;
layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
// uNear: extra sunlight and fine relief on clouds close by, reach | uStk: how strongly their texture is combed along the flight
// uTone: direct, multiple, forward peak, share of the sky light | uRamp light -> colour (with two rows: near / away from the sun, uWs: angles between them) | uCast: scale, share and depth of the shadows clouds throw on each other | uHzA/uHzB haze away from / near the sun, uHz: density, start, max
void main(){vec3 rd=normalize(vP),inv=vec3(v1.y/v0.w,1./v1.x,1./v0.w),o=-v0.xyz*inv,d=rd*inv,lo=vec3(-1.3,-.08,-1.1375),hi=lo+vec3(128.,v2.y,112.)*${CVH};
 vec3 a=(lo-o)/d,b=(hi-o)/d,mn=min(a,b),mx=max(a,b);float t0=max(max(mn.x,mn.y),max(mn.z,.03)),t1=min(mx.x,min(mx.y,mx.z));if(t1<=t0)discard;
 float ld=length(d),st=max(${CVH}*1.15/ld,t0*uPx*.9),lod=clamp(log2(st*ld/${CVH})-.3,0.,3.);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+mod(uSeed,8.)*5.588,vec2(.06711056,.00583715))));
 float t=t0+st*j,T=1.,wd=0.;vec3 C=vec3(0.);float mu=dot(rd,uSun),ph=mix(.70,uTone.z,pow(max(mu,0.),5.)),fa=clamp(.055/(t0*uPx*40.+.02),0.,1.)*uDet;vec3 dm=vec3(128.,288.,112.);float nr=exp(-t0/uNear.y),td=uTone.x*(1.+uNear.x*nr);bool fine=uNear.x>0.&&nr>.12;
 for(int i=0;i<150;i++){if(t>=t1||T<.025)break;vec3 p=o+d*t,q=(p-lo)/${CVH};q.y+=v2.x;vec4 s=textureLod(uVol,q/dm,lod);
  if(s.a>.012){float e=s.a;if(fa>.02){vec3 w=(p+v2.z)*vec3(v0.w,v1.x,v0.w)*.62;vec4 n=textureLod(uNoise,w,0.),m=textureLod(uNoise,w*2.7+.4,0.);float g=(n.r-.45)*1.1+(m.r-.45)*.55+(n.b-.5)*.5;if(fine&&T>.12){vec4 f1=textureLod(uNoise,w*7.3+.7,0.);float q1=m.b*.62+f1.b*.38;vec3 ws=w+uSun*.034;float q2=textureLod(uNoise,ws*2.7+.4,0.).b*.62+textureLod(uNoise,ws*7.3+.7,0.).b*.38;g+=nr*((f1.b-.5)*.9+(m.b-.5)*.5);if(v3.x*v3.x+v3.y*v3.y>.5){vec2 wz=rd.xz*t-v0.xz;vec3 u=vec3(dot(wz,vec2(-v3.y,v3.x)),rd.y*t-v0.y,dot(wz,v3.xy)*.10)+v2.z;float k1=textureLod(uNoise,u*vec3(1.9,1.3,1.9),0.).b,k2=textureLod(uNoise,u*vec3(4.6,2.6,4.6)+.3,0.).b,k=(k1-.45)*1.1+(k2-.45)*1.2;g+=nr*k*uStk;s.r*=clamp(1.+nr*uStk*k*1.5,.35,1.9);}s.r*=clamp(1.+nr*7.*(q1-q2),.30,2.2);s.g*=clamp(1.+nr*2.2*(q1-q2),.6,1.5);}
   e=clamp(e*(1.+1.2*fa)-fa*(.42-g*1.15)*(1.35-e),0.,1.);s.r*=1.-fa*.35*clamp(.5-g*1.6,0.,1.);}
   s.r=pow(s.r,uPow);if(uCast.z>0.){vec3 w=rd*t;float n=textureLod(uNoise,vec3((w.x+uOrg.x)*uCast.x,.21,(w.z+uOrg.y)*uCast.x*.8),0.).b;s.r*=1.-uCast.z*smoothstep(uCast.y+.09,uCast.y-.09,n+.12*(w.y+1.));s.g*=1.-.55*uCast.z*smoothstep(uCast.y+.09,uCast.y-.09,n+.12*(w.y+1.));}
   e*=v1.z;if(e>.004){float k=1.-exp(-e*30.*st*ld);float l=1.-exp(-(td*s.r*ph+uTone.y*s.g));C+=T*k*vec3(clamp(l*(1.-uTone.w)+uTone.w*(s.b-.25)*1.15*(.5+.5*l)+.10*l,0.,1.),0.,1.);wd+=T*k*t;T*=1.-k;}
   t+=st;}else t+=st*2.2;}
 float A=1.-T;if(A<.004)discard;C/=max(C.z,1e-4);if(uNear.x>0.)C.x=clamp(C.x+v2.w,0.,1.);wd/=A;A=min(1.,A*1.026);
 float w=exp(-pow(degrees(acos(clamp(mu,-1.,1.)))/16.,1.6));vec3 c=textureLod(uRamp,vec2(C.x*.984+.008,mix(.75,.25,smoothstep(uWs.x,uWs.y,degrees(acos(clamp(mu,-1.,1.)))))),0.).rgb*(1.+(uNear.x>0.?0.:v2.w)*C.x);c=mix(c,c*vec3(1.03,1.,.965)+vec3(.02,.012,.006),w);
 float hz=uHz.z*(1.-exp(-max(0.,wd-uHz.y)*uHz.x));vec3 hc=mix(uHzA,uHzB,pow(max(0.,dot(normalize(rd.xz),normalize(uSun.xz))),12.));c=mix(c,D(hc.r,hc.g,hc.b),hz);
 A*=v1.w;vec3 wp=rd*wd;vec4 x=uVPc*vec4(wp,1.),y=uPVPc*vec4(wp+uShift,1.);vec2 ve=y.w<.02?vec2(0.):clamp((x.xy/x.w-y.xy/y.w)*.5,-1.,1.);
 oC=vec4(c*A,A);oV=vec4(ve*A,wd*A,A);}`;
class CloudSet{constructor(n=512){this.n=n;cloudTex();this.buf=new Float32Array(n*16);this.vao=gl.createVertexArray();this.vb=gl.createBuffer();gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferData(gl.ARRAY_BUFFER,this.buf.byteLength,gl.DYNAMIC_DRAW);for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(i,1);}gl.bindVertexArray(null);CloudSet.p=CloudSet.p||new Prog('cvol',FS_CVOL,VS_CVOL);}
 // list: {p:[x,y,z] base centre relative to the camera, s, sy, t:type, m:mirror, d:density, a:opacity, r:seed, g:gain, h:[x,z] direction of flight past it}, drawn far to near
 draw(list,U){const L=list.map(c=>[V.len(c.p),c]).sort((a,b)=>b[0]-a[0]).slice(-this.n);let k=0;for(const[,c]of L){const v=CVOL[c.t];this.buf.set([...c.p,c.s,c.sy||c.s,c.m||1,c.d==null?1:c.d,c.a==null?1:c.a,v[0],v[1],c.r||0,c.g||0,...(c.h||[0,0]),0,0],k);k+=16;}if(!k)return;
  gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.buf,0,k);gl.enable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.DEPTH_TEST);
  CloudSet.p.use({uVol:cloudTex(),uNoise:NOISE3,uWs:[66,14],uNear:[0,1],uStk:0,...U});gl.bindVertexArray(this.vao);gl.drawArraysInstanced(gl.TRIANGLES,0,36,L.length);gl.bindVertexArray(null);gl.disable(gl.CULL_FACE);gl.cullFace(gl.BACK);gl.disable(gl.BLEND);}}
// Directional blur of a premultiplied layer whose velocities are premultiplied too. Two passes: coarse taps, then the gaps between them.
// Pass 0, then either pass 1, which also turns display colours into scene light for the picture uBg behind the layer (o is meant for premultiplied blending
// over it), or pass 2, which leaves the colours alone for coverClouds() below: that blends at full size and leaves no dark specks beside very bright rims.
const FS_CBLUR=G_DEC+`in vec2 uv;uniform sampler2D uC,uV,uBg;uniform vec2 uRes;uniform float uK,uMax,uN;uniform int uPass;out vec4 o;
void main(){vec4 q=texture(uV,uv);vec2 v=q.xy/max(q.w,1e-4)*uK;float l=length(v*uRes),m=uRes.x*uMax;if(l>m)v*=m/l;if(uPass>0)v/=uN;vec4 s=vec4(0.);float w=0.;
 for(float i=0.;i<uN;i++){float t=(i+.5)/uN-.5;vec2 p=uv+v*t;float k=(1.-.35*abs(t)*2.*(uPass==0?1.:0.));if(min(p.x,p.y)<0.||max(p.x,p.y)>1.)k*=.03;s+=texture(uC,p)*k;w+=k;}o=s/w;
 if(uPass==1){float a=clamp(o.a,0.,1.);vec3 b=textureLod(uBg,uv,0.).rgb;o=vec4(dec(enc(b)*(1.-a)+o.rgb)-b*(1.-a),a);}}`;
// the blurred layer (display colours) over the picture so far (light); what is brighter than the screen can show stays so under thin cloud
const FS_COVER=G_DEC+`in vec2 uv;uniform sampler2D uC,uBg;uniform float uSh,uLow;out vec4 o;void main(){vec4 c=texture(uC,uv);if(uSh>0.){vec2 p=1.1/vec2(textureSize(uC,0));vec4 m=.25*(texture(uC,uv+p)+texture(uC,uv-p)+texture(uC,uv+vec2(p.x,-p.y))+texture(uC,uv+vec2(-p.x,p.y)));c+=clamp((c-m)*uSh,-.10,.10);c=vec4(clamp(c.rgb,vec3(0.),vec3(max(c.a,0.))),clamp(c.a,0.,1.));}c*=1.-uLow*(1.-smoothstep(.16,.68,uv.y));vec3 b=texelFetch(uBg,ivec2(gl_FragCoord.xy),0).rgb;float a=clamp(c.a,0.,1.);if(a>.002){vec3 l=min(b,vec3(3.9));b=dec(enc(l)*(1.-a)+c.rgb)+(b-l)*(1.-a);}o=vec4(b,1.);}`;
// sh: how much the half-size layer is sharpened
function coverClouds(p,tex,sh=0,low=0){const P=POST;P.b.bind();gl.disable(gl.BLEND);fsq(p,{uC:tex,uBg:P.a.tex[0],uSh:sh,uLow:low});P.a.bind();fsq(P.copy,{uC:P.b.tex[0]});blendPre();}
// thin haze between the clouds of a deck: also gives every empty pixel the speed of the deck, so blurred edges smear correctly
const FS_CHAZE=G_NOISE+G_DL+G_CAM+`in vec2 uv;uniform sampler3D uNoise;uniform mat4 uVPc,uPVPc;uniform vec3 uShift,uSun,uHc0,uHc1;uniform vec4 uHaze,uMist;uniform vec2 uOrg,uFlc,uCir;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
// uHaze: height of the sheet, amount, scale, side bias (+ = more on the left) | uMist: a second, thicker sheet: height, amount, side (-1 left .. 1 right), spread | uFlc heading, uCir height and amount of the cirrus overhead
vec3 cirrus(vec2 w){vec2 q=vec2(dot(w,vec2(-uFlc.y,uFlc.x)),dot(w,uFlc));vec4 b=textureLod(uNoise,vec3(q.x*.031,.13,q.y*.012),0.),n=textureLod(uNoise,vec3(q.x*.105+b.b*.22,.57,q.y*.034),0.),m=textureLod(uNoise,vec3(q.x*.36+n.b*.3,.83,q.y*.10),0.),k=textureLod(uNoise,vec3(q.x*.95,.21,q.y*.20+n.r*.2),0.);
 float g=smoothstep(.40,.68,b.b+.25*(b.r-.45)),f=n.b*.50+m.b*.32+k.b*.18;return vec3(smoothstep(.47,.70,f+.10*g)*(.30+.70*g),smoothstep(.5,.9,f),g);}
void main(){vec3 d=camRay(uv);float t=60.;if(d.y<-.012)t=min(60.,uHaze.x/d.y);else if(d.y>.012)t=min(60.,uCir.x/d.y);vec3 p=d*t;vec4 x=uVPc*vec4(p,1.),y=uPVPc*vec4(p+uShift,1.);vec2 v=y.w<.02?vec2(0.):clamp((x.xy/x.w-y.xy/y.w)*.5,-1.,1.);
 vec2 wp=p.xz+uOrg,w=wp*uHaze.z;float a=0.,l=0.;vec3 c=vec3(0.);if(d.y<0.){vec4 n=textureLod(uNoise,vec3(w.x,.31,w.y),0.),m=textureLod(uNoise,vec3(w.x,.77,w.y)*2.7,0.);float k=n.b*.62+m.b*.3+n.r*.22;l=smoothstep(.55,.8,k);a=smoothstep(.46,.84,k-uHaze.w*(p.x*-uFlc.y+p.z*uFlc.x)/(length(p.xz)*.7+2.))*uHaze.y*smoothstep(0.,.05,-d.y)*smoothstep(40.,16.,t)*smoothstep(.62,.22,-d.y);c=mix(uHc0,uHc1,l);}
 else{vec3 k=cirrus(wp);float ga=degrees(acos(clamp(dot(d,uSun),-1.,1.)));a=k.x*uCir.y*smoothstep(26.,9.,t)*(1.-.75*smoothstep(12.,4.,ga));float s=exp(-pow(ga/21.,1.5));c=mix(mix(vec3(150.,146.,208.),vec3(206.,192.,226.),k.y),mix(vec3(214.,184.,196.),vec3(255.,238.,228.),k.y),s);}
 vec4 C=vec4(D(c.r,c.g,c.b)*a,a),V=vec4(v,t,1.)*max(a,.004);
 if(uMist.y>.01&&d.y<.10){float tm=min(30.,uMist.x/min(d.y,-.02));vec3 q=d*tm;float sd=(q.x*-uFlc.y+q.z*uFlc.x)/(abs(tm)*.6+.3);vec2 e=(q.xz+uOrg)*.11;vec4 n=textureLod(uNoise,vec3(e.x,.45,e.y),0.),m=textureLod(uNoise,vec3(e.x,.9,e.y)*2.9,0.);float k=n.b*.6+m.b*.28+n.r*.25;
  float am=uMist.y*smoothstep(.36,.66,k+.30*(1.-pow(abs(sd-uMist.z)/uMist.w,2.)))*smoothstep(.10,-.06,d.y)*smoothstep(28.,9.,tm);vec3 mc=mix(vec3(136.,120.,166.),vec3(226.,196.,202.),smoothstep(.42,.78,k));vec4 a1=uVPc*vec4(q,1.),b1=uPVPc*vec4(q+uShift,1.);vec2 v1=b1.w<.02?vec2(0.):clamp((a1.xy/a1.w-b1.xy/b1.w)*.5,-1.,1.);
  C=C*(1.-am)+vec4(D(mc.r,mc.g,mc.b),1.)*am;V=V*(1.-am)+vec4(v1,tm,1.)*am;}
 oC=C;oV=V;}`;
