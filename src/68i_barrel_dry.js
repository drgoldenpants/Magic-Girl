// ---------- the great breaker (68gb_barrel.js): what it does to rain and light ----------
// under the roof no rain falls on her, and the light is the green one of the water
{const own=RAINX.paint;RAINX.paint=function(rt,o){return own.call(this,rt,{...o,a:o.a*(1-BARREL.in(this.n(o.X)))});};
 const t=VEILS.rain.tint;VEILS.rain.tint=function(x,L){const c=t.call(this,x,L),w=(L.front||L.storm)?BARREL.in(x+JT().cut[L.j]):0;return w>0?c.map((v,i)=>v*mix(1,[.80,1.10,1.08][i],w)):c;};}
// the vapour that tears off the brush, her elbows and shoes (41_speed.js) would lie as straight grey lines before the dark water in there: it goes as she comes under the roof
for(const k of['D','J','M']){const own=AIRJ[k];AIRJ[k]=f=>{const r=own(f),w=JX?BARREL.in(JX.n):0;return w>0?{...r,trail:r.trail*(1-.94*w)}:r;};}
// she has gone through the curtain: for a moment water runs over the lens and hangs on it in drops, each of them a small lens of its own that shows the sea upside down; the wind drives them outwards and off
const FS_LENSW=`in vec2 uv;out vec4 o;uniform sampler2D uS;uniform vec3 uHi,uLo;uniform float uN,uAsp;
vec3 h3(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return mix(mix(h3(i).x,h3(i+vec2(1,0)).x,f.x),mix(h3(i+vec2(0,1)).x,h3(i+1.).x,f.x),f.y);}
vec3 see(vec2 p){p=clamp(p,.01,.99);vec4 c=textureLod(uS,p,0.);return c.rgb+(1.-c.a)*mix(uLo,uHi,smoothstep(.45,.9,p.y));}
void main(){vec2 c=(uv-.5)*vec2(uAsp,1.);float T=uN-2838.;vec3 C=vec3(0.);float A=0.;
 // the film of water that runs off, wavy, in the first pictures
 {float k=smoothstep(-.6,.6,T)*smoothstep(9.,1.,T);if(k>0.){vec2 q=c*(1.-.035*T);float w=vn(q*vec2(9.,2.6)+vec2(0.,T*.5))*.6+vn(q*vec2(23.,6.)+vec2(3.,T*.9))*.4,a=smoothstep(.42+.045*max(T,0.),.60+.045*max(T,0.),w);vec2 g=vec2(vn(q*vec2(9.,2.6)+vec2(.15,T*.5))-vn(q*vec2(9.,2.6)+vec2(-.15,T*.5)),.1);C=see(uv+g*.35)*(1.+.5*g.x)+vec3(.05,.07,.07)*a;A=a*k*.62*smoothstep(.16,.52,length(c-vec2(.06,-.06)));C*=A;}}
 for(int s=1;s<3;s++){float G=s==0?4.:s==1?9.:19.;vec2 fl=c*(1.-.0085*T*(1.+.35*float(s==0)));vec2 b=floor(fl*G);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 i=b+vec2(x,y);vec3 h=h3(i+float(s)*57.);if(h.z>(s==0?.30:s==1?.20:.16))continue;vec2 ce=(i+.5)/G-vec2(.10,-.06);if(dot(ce,ce)<.075)continue;/* none before her */vec3 e=h3(i+91.+float(s)*13.);
  float life=smoothstep(e.x*3.-.5,e.x*3.+.6,T)*smoothstep(9.+15.*e.y,3.+9.*e.y,T),R=(.16+.24*e.z*e.z)*life;if(R<.02)continue;vec2 d=fl*G-(i+.5+(h.xy-.5)*.55);d*=1.+.10*sin(atan(d.y,d.x)*2.+h.x*6.);vec2 ra=normalize(i+.5+.001);float al=dot(d,ra);d-=ra*al*.22*step(0.,-al);float l=length(d)/R;if(l>1.)continue;
  float z=sqrt(1.-l*l),a=smoothstep(1.,.45,l)*.62;vec3 k=see(vec2(.5)+(uv-.5)*.55-d/R*vec2(.33,.40));k*=mix(.72,1.06,smoothstep(0.,.6,z));vec2 hl=d/R-vec2(-.28,.42);k+=vec3(.20,.23,.25)*exp(-dot(hl,hl)*9.);C=C*(1.-a)+k*a;A=A*(1.-a)+a;}}
 if(A<.004)discard;o=vec4(C,A);}`;
{const own=RAINX.front;RAINX.front=function(x,L,J){let q=own.call(this,x,L,J);const n=this.n(this.X(x,L));if(!J||!L.storm&&!L.front||n<2837.4||n>2876||!STORMSEA.rt)return q;
  const w=this.fl||=new RT(W,H,1);w.bind([0,0,0,0]);gl.disable(gl.DEPTH_TEST);if(q){gl.disable(gl.BLEND);fsq(this.cq||=new Prog('lenscopy',`in vec2 uv;uniform sampler2D uC;out vec4 o;void main(){o=textureLod(uC,uv,0.);}`),{uC:q.tex[0]||q.tex});}
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);const k=STORMSEA.look(n);fsq(this.lw||=new Prog('lenswater',FS_LENSW),{uS:STORMSEA.rt.tex[0],uHi:k.uHi,uLo:k.uLo,uN:n,uAsp:ASP});gl.disable(gl.BLEND);return{...(q||{}),tex:w.tex};};}
