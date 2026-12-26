// ---------- tiling noise (cells repeat every r) ----------
const G_TILEN=`
float tn(vec2 p,ivec2 r){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);ivec2 a=ivec2(i),b=a+1;a=((a%r)+r)%r;b=((b%r)+r)%r;return mix(mix(h12(a),h12(ivec2(b.x,a.y)),f.x),mix(h12(ivec2(a.x,b.y)),h12(b),f.x),f.y);}
float tf(vec2 u,ivec2 r,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*tn(u*vec2(r)+float(i)*.37,r);r*=2;a*=.5;}return s;}
`;
// ---------- sea foam: tiling threshold fields made at start-up ----------
// r: lace (thin filaments first, closed froth last), g: bubbles, b: short flecks along the crests, a: soft streaks
const FS_FOAM=G_NOISE+G_TILEN+`in vec2 uv;out vec4 o;
vec2 wt(vec2 u,ivec2 r){vec2 p=u*vec2(r);ivec2 c=ivec2(floor(p));float a=9.,b=9.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){ivec2 q=c+ivec2(i,j),w=((q%r)+r)%r;vec2 d=vec2(q)+.1+.8*h22(w+r.x*7)-p;float e=dot(d,d);if(e<a){b=a;a=e;}else b=min(b,e);}return sqrt(vec2(a,b));}
void main(){vec2 w=vec2(tf(uv+.13,ivec2(5),5),tf(uv+.63,ivec2(5),5))-.48,w2=vec2(tf(uv+.33,ivec2(23),4),tf(uv+.83,ivec2(23),4))-.48,u=uv+.085*w+.016*w2;
 vec2 a=wt(u,ivec2(9)),b=wt(u+.37,ivec2(21)),c=wt(u+.71,ivec2(47)),d=wt(uv+.004*w2,ivec2(110));float la=1.-smoothstep(.0,.42,a.y-a.x),lb=1.-smoothstep(.0,.44,b.y-b.x),lc=1.-smoothstep(0.,.5,c.y-c.x);
 float pt=tf(uv+.21+.03*w,ivec2(4),6);float L=.30*la+.26*lb+.18*lc+.62*(pt-.22);L*=.80+.32*smoothstep(.62,.18,d.x);
 vec2 f=wt(uv*vec2(1.,1.)+.02*w,ivec2(26,64)),g=wt(uv+.5+.03*w,ivec2(48,110));float fl=max(1.-f.x*1.35,.92*(1.-g.x*1.35))*.66+.40*(tf(uv+.4,ivec2(7,13),4)-.22);
 o=vec4(clamp(L,0.,1.),smoothstep(.75,.15,d.x)*.6+.4*smoothstep(.8,.2,c.x),clamp(fl,0.,1.),tf(vec2(uv.x,uv.y),ivec2(9,41),5));}`;
function seaFoam(n=1024){if(seaFoam.t)return seaFoam.t;const t=new RT(n,n,1,{fmt:gl.RGBA8,mips:true,repeat:true});gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);t.bind();fsq(new Prog('foam',FS_FOAM),{});gl.bindTexture(gl.TEXTURE_2D,t.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);
 const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4);return seaFoam.t=t.tex[0];}
// decoded sky: display-encoded picture (azimuth, elevation) -> linear light, with mips
const FS_SKYDEC=G_D+`in vec2 uv;uniform sampler2D uI;out vec4 o;void main(){vec3 c=texture(uI,vec2(uv.x,1.-uv.y)).rgb*255.;o=vec4(D(c.r,c.g,c.b),1.);}`;
function skyPic(name){const im=assetTex(name,{mips:false}),b=ASSET[name],r=new RT(b.width,b.height,1,{mips:true});gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);r.bind();fsq(skyPic.p=skyPic.p||new Prog('skydec',FS_SKYDEC),{uI:im});gl.deleteTexture(im);gl.bindTexture(gl.TEXTURE_2D,r.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);return r.tex[0];}
// uSkB: azimuth and elevation range in degrees
const G_SKYPIC=`uniform sampler2D uSk;uniform vec4 uSkB;vec3 SKY(vec3 d,float lod){vec2 a=(degrees(vec2(atan(d.x,-d.z),asin(clamp(d.y,-1.,1.))))-uSkB.xz)/(uSkB.yw-uSkB.xz);return textureLod(uSk,a,lod).rgb;}
`;
