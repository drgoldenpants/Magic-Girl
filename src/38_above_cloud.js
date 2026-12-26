// ---------- the body of the sea of clouds (scene S, the one flight only): its shape, its light, its air. 38_above_scene.js draws with it ----------
// Shape: the plan of the deck (G_LAND in 38_above_scene.js: height of the top over a place, how much cloud there is) and on it round heads on heads on heads out of a volume of its own.
// Nothing is looked up at a place that hangs on the eye: a ray leaps through empty air, halves its way back to the skin of the cloud, and goes on from there. So a head keeps its light while she flies past.
// Every size of heads fades to its mean before it gets finer than about three pixels, every edge is at least a pixel and a half wide.
// Everything is a function of the place and of uLife, the seconds of the flight.
// The volume of heads: r, g, b domes with folds between them, 4, 8 and 16 to a side; a: soft wisps. It repeats on all sides
const FS_ABBIL=`in vec2 uv;out vec4 o;uniform float uZ;
uint h1(ivec3 p,int m){p=((p%m)+m)%m;uint n=uint(p.x)*1597334673u^uint(p.y+m*7)*3812015801u^uint(p.z+m*13)*2798796415u;n=(n^(n>>15))*2246822519u;return n^(n>>13);}
float heads(vec3 x,int m){ivec3 p=ivec3(floor(x));vec3 f=x-floor(x);float s=0.;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){uint n=h1(p+ivec3(i,j,k),m);uvec4 k4=uvec4(n,n*3266489917u,n*668265263u,n*374761393u);k4^=k4>>16u;vec4 h=vec4((k4*2654435769u)>>8u)*5.9604645e-8;
 vec3 r=vec3(i,j,k)+.5+(h.xyz-.5)*.9-f;s+=exp(-dot(r,r)/(.62+.55*h.w)*16.);}return clamp(1.+log(s+1e-7)/16.,0.,1.);}
float vn(vec3 x,int m){vec3 i=floor(x),f=x-i;f=f*f*f*(f*(f*6.-15.)+10.);ivec3 p=ivec3(i);
#define H(a,b,c) float(h1(p+ivec3(a,b,c),m)>>8u)*5.9604645e-8
 return mix(mix(mix(H(0,0,0),H(1,0,0),f.x),mix(H(0,1,0),H(1,1,0),f.x),f.y),mix(mix(H(0,0,1),H(1,0,1),f.x),mix(H(0,1,1),H(1,1,1),f.x),f.y),f.z);}
void main(){vec3 p=vec3(uv,uZ);o=vec4(heads(p*4.,4),heads(p*8.,8),heads(p*16.,16),vn(p*4.,4)*.46+vn(p*8.,8)*.27+vn(p*16.,16)*.16+vn(p*32.,32)*.11);}`;
// no needles: a top narrower than some 40 units is cut down to a little above what is broader round it (first the lowest, then of these the highest within a disc)
const FS_ABOPEN=`uniform sampler2D uL,uWas;uniform int uUp;out vec4 o;void main(){ivec2 q=ivec2(gl_FragCoord.xy),n=textureSize(uL,0)-1;float m=uUp>0?-1e4:1e4;
 for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){if(i*i+j*j>6)continue;float h=texelFetch(uL,clamp(q+ivec2(i,j),ivec2(0),n),0).r;m=uUp>0?max(m,h):min(m,h);}vec4 c=texelFetch(uWas,q,0);o=vec4(uUp>0?min(c.r,m+7.):m,c.gba);}`;
// the plan again, but no wall steeper than 4 to 1: every top throws a cone of that slope round itself. So a height above the cloud can be turned into a distance to it, and the towers stand on a broad foot
const FS_ABWALL=`uniform sampler2D uL;uniform int uO;out vec4 o;void main(){ivec2 q=ivec2(gl_FragCoord.xy),n=textureSize(uL,0)-1;vec4 c=texelFetch(uL,q,0);float w=8192./float(n.x+1)*4.*float(uO);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){float h=texelFetch(uL,clamp(q+ivec2(i,j)*uO,ivec2(0),n),0).r-length(vec2(i,j))*w;c.r=max(c.r,h);}o=c;if(uO==8){float g=0.,k=0.;for(int j=-3;j<=3;j++)for(int i=-3;i<=3;i++){float e=exp(-float(i*i+j*j)*.16);g+=e*texelFetch(uL,clamp(q+ivec2(i,j),ivec2(0),n),0).g;k+=e;}o.g=smoothstep(.10,.90,g/k);}}`;   // the last round also widens the rims of the holes and closes the tiny ones
// the plan, read smoothly (cubic) and twice as fine. r height, g cover, b: how steep (1 flat .. .24 a wall): times this, a height above the cloud is about the distance to it
const FS_ABPLAN=`in vec2 uv;uniform sampler2D uL;uniform float uSl;out vec4 o;
vec4 cub(vec2 u){vec2 n=vec2(textureSize(uL,0)),p=u*n-.5,i=floor(p),f=p-i,a=(1.-f)*(1.-f)*(1.-f)/6.,b=(3.*f*f*f-6.*f*f+4.)/6.,e=f*f*f/6.,c=1.-a-b-e,g0=a+b,g1=c+e,h0=(i-1.+b/g0+.5)/n,h1=(i+1.+e/g1+.5)/n;
 return(textureLod(uL,h0,0.)*g0.x+textureLod(uL,vec2(h1.x,h0.y),0.)*g1.x)*g0.y+(textureLod(uL,vec2(h0.x,h1.y),0.)*g0.x+textureLod(uL,h1,0.)*g1.x)*g1.y;}
void main(){vec4 c=cub(uv);if(uSl>0.){float e=1./float(textureSize(uL,0).x);vec2 g=vec2(cub(uv+vec2(e,0.)).r-cub(uv-vec2(e,0.)).r,cub(uv+vec2(0.,e)).r-cub(uv-vec2(0.,e)).r)/(2.*e*8192.);c.b=max(.22,1./sqrt(1.+dot(g,g)));}o=c;}`;
// highest top within a square round the place: 32, 96, 224 and 480 units to each side (r, g, b, a), so a ray knows how far it may leap. One cell more than needed, for the map is read between its cells
const FS_ABHIGH=`uniform sampler2D uL;uniform int uO,uKeep;out vec4 o;void main(){ivec2 q=ivec2(gl_FragCoord.xy),n=textureSize(uL,0)-1;
 if(uO==0){float m=-99.;for(int j=-2;j<=3;j++)for(int i=-2;i<=3;i++){vec4 l=texelFetch(uL,clamp(q*2+ivec2(i,j),ivec2(0),n),0);m=max(m,mix(-70.,l.r,smoothstep(.0,.06,l.g)));}o=vec4(m);return;}
 vec4 c=texelFetch(uL,q,0);float m=c.a;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)m=max(m,texelFetch(uL,clamp(q+ivec2(i,j)*uO,ivec2(0),n),0).a);o=uKeep>0?vec4(c.gba,m):vec4(c.rgb,m);}`;
// the shadows of towers and banks: up to which height the air over a place lies in shade (r: quite dark below, g: full sun above). The sun is taken a little wider than it is, so a shadow gets softer the longer it is.
// Each pass doubles the reach: the highest of here and of a stretch nearer to the sun, less what the ray has risen on the way
const FS_ABSHADE=`in vec2 uv;uniform sampler2D uL;uniform vec3 uS;uniform vec2 uTan;uniform int uFirst;out vec4 o;void main(){vec2 q=uv+uS.xy*uS.z/8192.;if(uFirst>0){vec4 l=textureLod(uL,q,0.);float h=mix(-80.,l.r-3.,smoothstep(.15,.6,l.g));o=vec4(h-uS.z*uTan.x,h-uS.z*uTan.y,0.,1.);return;}
 vec2 a=textureLod(uL,uv,0.).rg,b=textureLod(uL,q,0.).rg-uS.z*uTan;o=vec4(max(a,b),0.,1.);}`;
const G_ABBODY=`uniform sampler3D uNoise,uBil;uniform sampler2D uLand,uHigh,uShad;uniform vec3 uSunC,uAmb,uShade;uniform float uThin,uEve,uLife;
float pa=.0043;   // how wide one pixel is at distance 1
vec2 luv(vec2 p){return p/8192.+vec2(.5,.573242);}
vec3 land(vec2 p){return textureLod(uLand,luv(p),0.).rgb;}
// the plan gives only upright walls: the higher up, the more the place looked up wanders, so a tower bulges and draws in like heads heaped on one another. The bulges climb
vec2 bulge(vec3 p){float r=uLife*.10;return p.xz+vec2(sin(p.y*.056-r+p.z*.034)+.5*sin(p.y*.113-r*1.6+p.x*.052+p.z*.021),sin(p.y*.049-r+p.x*.039+2.)+.5*sin(p.y*.101-r*1.6+p.z*.057-p.x*.018+4.))*mix(5.,6.5,smoothstep(4.,45.,p.y));}
const mat3 RT1=mat3(.80,.36,-.48,-.48,.877,.0,.421,.19,.877);
float oct(float size,float fp){return smoothstep(1.4,3.4,size/fp);}
const vec3 BM=vec3(.62);float SC=1.;   // SC: 1 the clouds round her, 4 the towers on the horizon
float near_(float fp){return SC>1.?0.:1.-smoothstep(.24,.66,fp);}
float fold=1.,top=0.,thin=0.;   // fold: 0 deep between two heads, 1 on the crown of one. top: height of the deck here. thin: 1 where the cloud is about to melt away (rims of the holes, haze low between the heads)
`+G_ABFARBODY+`// how much is taken off at the rims of the holes. gone: 0 closed cloud .. 1 hole
float wear(float h,float gone){return min(h,20.)*smoothstep(0.,.80,gone)+(h+12.)*smoothstep(.70,1.,gone);}
// about how deep a place lies in the cloud (units, below 0: outside, about how far). fp: how wide one pixel is there
float body(vec3 p,float fp){if(SC>1.)return fbody(p,fp);vec3 l=land(bulge(p));top=l.x;fold=.6;float gone=1.-l.y;
 // the plain shape: the top of the plan, a closed floor under it, holes down to the sea whose rims run out like a feather
 // at the rim of a hole the cloud ends within a few units: there the heads push the rim itself out and in (rim), or it stands like a cut wall
 float up=(l.x-p.y)*l.z,half_=clamp((l.x+47.)*.5,8.,60.),full=min(max(up,-30.-p.y),p.y+47.),rim=smoothstep(.03,.30,gone)*smoothstep(1.,.82,gone),nr=near_(fp),d=full-wear(half_,max(gone-.36*rim,0.));if(d<-42.)return d+27.;
 vec3 w=vec3(oct(50.,fp),oct(25.,fp),oct(12.5,fp)),q=RT1*vec3(p.x,p.y-uLife*1.8,p.z);vec4 n=textureLod(uBil,q*.0050+.13,0.);vec3 a=(n.rgb-BM)*w;
 // heads outwards stay joined to the cloud: the smaller, the closer to it; but only beyond the height of the highest crown, else all crowns are pressed flat to one face with cracks in it. The floor is dented only a little, so no small holes open in it
 float s2=smoothstep(-28.,-14.,d),r=a.r*34.*smoothstep(-40.,-22.,d)+dot(a.gb,vec2(19.,9.5))*s2,open=smoothstep(.02,.30,gone);gone=clamp(gone-dot(a,vec3(.60,.46,.28))*rim,0.,1.);
 thin=max(smoothstep(mix(.02,.45,nr),mix(.45,1.,nr),gone),mix(.75,.35,nr)*smoothstep(6.,-26.,p.y));
 d=min(max(up+r,-30.-p.y+r*.25),p.y+47.+r*.25)-wear(half_,gone)+r*open*.45;float f=.44+dot(a,vec3(.55,.75,.62));
 if(d>-14.&&d<16.&&fp<4.4){vec3 v=vec3(oct(6.,fp),oct(3.,fp),oct(1.5,fp)),b=(textureLod(uBil,(q.yzx-vec3(uLife*.5,uLife*.9,0.))*.0417+.57,0.).rgb-BM)*v;float k=clamp(1.+a.r*1.6+a.g*1.4,.35,1.5)*smoothstep(-13.,-6.,d)*(1.+.4*open);d+=dot(b,mix(vec3(4.6,2.3,1.1),vec3(7.0,4.2,2.1),nr))*k;f+=dot(b,mix(vec3(.42,.34,.22),vec3(.60,.50,.34),nr))*k;}
 fold=clamp(f,0.,1.3);thin=clamp(thin+(n.a-.5)*1.1*smoothstep(0.,.3,thin),0.,1.);return d;}
// how soft the skin is there: crisp where a head boils up, torn and misty where the cloud thins out; never finer than the picture
// Close to the eye it is thinner and the cloud denser (near_: 1 at the eye .. 0 from some 300 units on), else all heads smaller than a house melt into one smooth boulder
float skin(vec3 p,float fp){float n=near_(fp);return max(mix(mix(2.6,1.1,n),mix(15.,8.,n),thin*thin)*SC,fp*1.7);}
// how much of the sun gets over the towers and banks to this place
float sunAt(vec3 p){vec2 m=textureLod(uShad,luv(p.xz),0.).rg;return smoothstep(m.r-7.,m.g+7.,p.y);}
// air: thin everywhere, thicker low over the deck, so the valleys fill with light and far heads stand in layers one behind the other
float airAt(vec3 ro,vec3 d,float t){float k=d.y/36.,x=k*t,I=abs(x)<.001?t:(1.-exp(-clamp(x,-30.,30.)))/k;return 1.-exp(-t*.00017-min(I*exp(-(ro.y-4.)/36.),6000.)*.00030);}
// the light at a place in the skin. s0: how deep it lies, a0: how dense it is there
vec3 light(vec3 p,vec3 d,float fp,float mu,float s0,float a0){float f0=fold,h0=top,th=thin,nr=near_(fp),e=max(mix(2.,1.,nr)*SC,fp*1.15),w=skin(p,fp);
 // towards the sun: how much cloud stands in the way, looked up at four places, each stands for its stretch; and how the skin leans, on three scales
 float s1=body(p+uSun*e,fp),s2=body(p+uSun*e*2.7,fp*1.6),s3=body(p+uSun*e*7.3,max(fp*2.4,3.*SC)),s4=body(p+uSun*max(e*19.,40.*SC),max(fp*4.,9.*SC)),su=body(p+vec3(0.,e*3.4,0.),max(fp*1.7,1.4*SC));
 float od=(clamp(s1/w,0.,1.)*1.3+clamp(s2/w,0.,1.)*2.9+clamp(s3/(w*1.5),0.,1.)*7.)*e*.15*(1.+nr)/SC+clamp(s4/(w*3.),0.,1.)*3.2;
 float lean=.30*clamp((s0-s1)/e,-1.,1.)+.34*clamp((s0-s2)/(e*2.7),-1.,1.)+.36*clamp((s0-s3)/(e*7.3),-1.,1.),face=smoothstep(-.35,1.25,lean),sky=.5+.5*clamp((s0-su)/(e*3.4),-1.,1.);
 float v=SC>1.?1.:sunAt(p),li=v*(.60*exp(-od)+.28*exp(-od*.30)+.12*exp(-od*.08))*mix(.30,1.,face);
 float up=SC>1.?clamp(p.y/600.,.15,1.):clamp((p.y-h0+30.)/44.,0.,1.)*.55+.45*clamp((p.y+40.)/110.,0.,1.),fd=smoothstep(.05,1.12,f0)/* wide: most of what one sees are crowns, and they shall not all be equally bright */;up=max(up,.72*th);fd=mix(fd,max(fd,.7),th);   // where the cloud is thin, light comes in from all sides
 vec3 c=mix(uShade*.80+vec3(.006,.006,.028),uAmb*.92+vec3(.036,.018,.034),up*(.35+.65*fd))*mix(.46,1.26,fd)*mix(.68,1.13,sky)/* cloud is white all through: light gets into every hollow, none is black */;
 c+=uSunC*li*(.46+.34*pow(mu,6.)*(1.-a0*.5))*mix(.40,1.22,fd);
 // through thin edges towards the sun the light comes from behind: rims glow
 c+=uSunC*v*(exp(-od*.9)*pow(mu,2.)*.10+exp(-od*.42)*pow(mu,8.)*.55)*(1.-a0*.35);
 // late: the folds stay deep blue violet under the low sun
 return c*mix(vec3(1.),mix(vec3(.50,.54,.80),vec3(1.04),smoothstep(.05,.75,li*1.3*(.35+.65*fd)+.30*fd)),uEve);}
`;
const ABCLOUD={
 init(plan){const run=(rt,p,u)=>{rt.bind();gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);fsq(p,u);return rt;},drop=r=>{for(const t of r.tex)gl.deleteTexture(t);gl.deleteFramebuffer(r.fb);};
  const n=128,t=this.bil=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,t);gl.texStorage3D(gl.TEXTURE_3D,1,gl.RGBA8,n,n,n);const fb=gl.createFramebuffer(),pr=new Prog('abbil',FS_ABBIL);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,n,n);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  for(let z=0;z<n;z++){gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,t,0,z);fsq(pr,{uZ:(z+.5)/n});}gl.deleteFramebuffer(fb);gl.bindTexture(gl.TEXTURE_3D,t);for(const q of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,q,gl.LINEAR);for(const q of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,q,gl.REPEAT);
  const pw=new Prog('abwall',FS_ABWALL);const po=new Prog('abopen',FS_ABOPEN),flat=new RT(1024,1024);let wa=new RT(1024,1024),wb=new RT(1024,1024),src=run(flat,po,{uL:run(wa,po,{uL:plan.tex[0],uWas:plan.tex[0],uUp:0}).tex[0],uWas:plan.tex[0],uUp:1});for(const o of[1,2,4,8]){run(wa,pw,{uL:src.tex[0],uO:o});src=wa;[wa,wb]=[wb,wa];}
  const pl=new Prog('abplan',FS_ABPLAN),a=run(wa,pl,{uL:src.tex[0],uSl:1});this.land=run(new RT(2048,2048),pl,{uL:a.tex[0],uSl:0});
  const ph=new Prog('abhigh',FS_ABHIGH);let x=new RT(512,512,1,{nearest:true}),y=new RT(512,512,1,{nearest:true});run(x,ph,{uL:src.tex[0],uO:0,uKeep:0});for(const[o,k]of[[1,0],[1,0],[2,1],[2,0],[4,1],[4,0],[8,1],[8,0]]){run(y,ph,{uL:x.tex[0],uO:o,uKeep:k});[x,y]=[y,x];}drop(y);drop(wa);drop(wb);drop(flat);this.high=x;gl.bindTexture(gl.TEXTURE_2D,x.tex[0]);for(const q of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,q,gl.LINEAR);
  let fa=run(new RT(512,512),new Prog('abfar',FS_ABFAR),{}),fb_=new RT(512,512);const pc=new Prog('abcone',FS_ABCONE);for(const o of[1,2,4,8,16,32,64,128]){run(fb_,pc,{uL:fa.tex[0],uO:o});[fa,fb_]=[fb_,fa];}drop(fb_);this.far=fa;
  this.ps=new Prog('abshade',FS_ABSHADE);this.sh=[new RT(512,512),new RT(512,512)];this.key=null;},
 // the shadows for this sun; drawn anew only when it has moved
 // (a scene that is only asked for its lens runs with drawing switched off: nothing may count as drawn then, or the next real picture would get the shadows of an old one)
 shade(s){const k=s.map(v=>v.toFixed(6)).join();if(k===this.key||Object.prototype.hasOwnProperty.call(gl,'drawArrays'))return this.sh[0].tex[0];this.key=k;const l=Math.hypot(s[0],s[2]),el=max(Math.atan2(s[1],l),.055),D=14,tn=[Math.tan(el+rad(1.5)),Math.tan(max(el-rad(1.5),.022))],u=[s[0]/l,s[2]/l];gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
  const go=(q,first,r)=>{this.sh[1].bind();fsq(this.ps,{uL:q,uS:[...u,r],uTan:tn,uFirst:first});this.sh.reverse();};go(this.land.tex[0],1,D);for(let i=0;i<8;i++)go(this.sh[0].tex[0],0,D*2**i);return this.sh[0].tex[0];},
 uni(sun){return{uBil:this.bil,uLand:this.land.tex[0],uHigh:this.high.tex[0],uShad:this.shade(sun),uFar:this.far.tex[0]};}};
