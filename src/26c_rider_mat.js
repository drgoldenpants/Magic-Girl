// ---------- surfaces of the rider's gear: small repeating pictures, drawn once by the graphics card, used by FS_RBODY ----------
// uCanv canvas (threads), uLeat leather (grain): 128 mm wide, slopes of the relief in rg, tone in b, roughness in a
// uFold: 400 mm wide, slopes of soft dents and creases in rg, rubbed crease lines in b, stains in a
const FS_RTILE=`uniform float uKind;in vec2 uv;out vec4 o;
float h1(vec2 p,float s){uvec2 q=uvec2(ivec2(p+vec2(s*37.,s*91.)))*uvec2(1597334677u,3812015801u);uint n=(q.x^q.y)*1597334677u;n=(n^(n>>15u))*2246822519u;return float(n>>8u)/16777216.;}
float pn(vec2 p,vec2 P,float s){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);vec2 a=mod(i,P),b=mod(i+1.,P);return mix(mix(h1(a,s),h1(vec2(b.x,a.y),s),f.x),mix(h1(vec2(a.x,b.y),s),h1(b,s),f.x),f.y);}
float pn(vec2 p,float P,float s){return pn(p,vec2(P),s);}
float fb(vec2 u,float P,float s){return pn(u*P,P,s)*.55+pn(u*P*2.,P*2.,s+1.)*.29+pn(u*P*4.,P*4.,s+2.)*.16;}
// 96 x 96 uneven, slightly twisted threads
vec4 canvas(vec2 u){vec2 w=vec2(pn(u*9.,9.,1.),pn(u*9.,9.,2.))-.5,p=u*96.+w*1.1,c=floor(p),f=p-c-.5,k=mod(c,96.),a=vec2(pn(vec2(k.x+.5,u.y*22.),vec2(96.,22.),3.),pn(vec2(u.x*22.,k.y+.5),vec2(22.,96.),4.)),r=.40+.16*a,pr=sqrt(max(vec2(0.),1.-(f*f)/(r*r)));
 float up=cos(mod(c.x+c.y,2.)*3.1416),A=pr.x*(.55+.45*up*cos(f.y*3.1416)+.05*sin((p.y*3.+f.x*3.)*6.283)),B=pr.y*(.55-.45*up*cos(f.x*3.1416)+.05*sin((p.x*3.+f.y*3.)*6.283)),h=max(A,B),t=A>B?.90+.20*h1(vec2(k.x,7.),8.)+.16*(a.x-.5):.90+.20*h1(vec2(7.,k.y),9.)+.16*(a.y-.5);
 t*=.70+.34*smoothstep(.05,.75,h);return vec4(h*.26,t,.72+.2*(1.-t),1.);}
// small pebbles between fine wrinkles, a few scratches
vec4 leather(vec2 u){vec2 q=u*84.+2.2*(vec2(fb(u,14.,11.),fb(u,14.,13.))-.5),i=floor(q),f=q-i;float d1=9.,d2=9.,id=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),e=mod(i+g,84.),d=g+.15+.7*vec2(h1(e,21.),h1(e,26.))-f;float l=dot(d,d);if(l<d1){d2=d1;d1=l;id=h1(e,23.);}else if(l<d2)d2=l;}
 float peb=smoothstep(0.,.42,sqrt(d2)-sqrt(d1)),big=fb(u,7.,31.),wr=smoothstep(0.,.16,abs(2.*pn(u*vec2(26.,40.)+1.5*big,vec2(26.,40.),33.)-1.)),sc=(1.-smoothstep(0.,.012,abs(pn(u*vec2(5.,3.),vec2(5.,3.),35.)-.5)))*smoothstep(.55,.75,pn(u*11.,11.,36.));
 return vec4((peb*(.8+.4*id)+.45*wr+.6*big-.2*sc)*.085,(.86+.14*peb)*(.88+.24*big)*(.95+.10*id)*(.93+.07*wr)*(1.+.22*sc),.40+.30*(1.-peb)+.22*(big-.5)+.10*sc,1.);}
// dents 30 .. 90 mm wide and creases of worn cloth
vec4 folds(vec2 u){vec2 q=u+(vec2(fb(u,5.,41.),fb(u,5.,43.))-.5)*.16;float a=1.-abs(2.*pn(q*vec2(6.,4.),vec2(6.,4.),45.)-1.),b=1.-abs(2.*pn(q*vec2(9.,13.),vec2(9.,13.),46.)-1.),m=pn(u*5.,5.,47.),n=pn(u*8.,8.,48.);
 return vec4(pow(a,5.)*.9*smoothstep(.2,.8,m)+pow(b,6.)*.45*smoothstep(.3,.85,n)+3.2*pn(u*7.,7.,55.)+1.1*pn(u*15.,15.,57.)+.35*pn(u*34.,34.,58.),clamp(pow(a,14.)*smoothstep(.35,.7,m)+.7*pow(b,16.)*smoothstep(.45,.8,n),0.,1.),fb(u,6.,51.)*.62+fb(u,19.,53.)*.38,1.);}
void main(){o=uKind<.5?canvas(uv):uKind<1.5?leather(uv):folds(uv);}`;
// heights (millimetres) -> slopes
const FS_RSLOPE=`uniform sampler2D uH;uniform float uKind,uMM;out vec4 o;void main(){ivec2 s=textureSize(uH,0),p=ivec2(gl_FragCoord.xy);vec4 c=texelFetch(uH,p,0);
#define T(x,y) texelFetch(uH,(p+ivec2(x,y)+s)%s,0).r
 vec2 g=vec2(T(1,0)-T(-1,0),T(0,1)-T(0,-1))*float(s.x)/(2.*uMM);o=uKind<.5?vec4(.5+.5*clamp(g,-1.,1.),c.g*.5,c.b):uKind<1.5?vec4(.5+.5*clamp(g*2.,-1.,1.),c.g*.5,c.b):vec4(g,c.g,c.b);}`;
function riderTiles(){if(riderTiles.t)return riderTiles.t;const fb=gl.getParameter(gl.FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT),dt=gl.isEnabled(gl.DEPTH_TEST),bl=gl.isEnabled(gl.BLEND),a=new Prog('rtile',FS_RTILE),b=new Prog('rslope',FS_RSLOPE),e=gl.getExtension('EXT_texture_filter_anisotropic'),n=512;gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
 const mk=(uKind,uMM,fmt)=>{const h=new RT(n,n,1,{nearest:true}),r=new RT(n,n,1,{fmt,mips:true,repeat:true});h.bind();fsq(a,{uKind});r.bind();fsq(b,{uH:h.tex[0],uKind,uMM});gl.bindTexture(gl.TEXTURE_2D,r.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.deleteTexture(h.tex[0]);gl.deleteFramebuffer(h.fb);gl.deleteFramebuffer(r.fb);return r.tex[0];};
 riderTiles.t={uCanv:mk(0,128,gl.RGBA8),uLeat:mk(1,128,gl.RGBA8),uFold:mk(2,400,gl.RGBA16F)};gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(...vp);if(dt)gl.enable(gl.DEPTH_TEST);if(bl)gl.enable(gl.BLEND);return riderTiles.t;}
