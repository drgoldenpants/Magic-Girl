// ---------- inside the cloud, from the sheet that closes over her to the torn layer over the city (link S>E, journey only) ----------
// 38q_high_sky.js draws the sheet she sinks into: seen from within it is one smooth rose surface. 63d_torn_deck.js begins some 170 m deeper. What lies between is drawn here: heads and veils of cloud that stand still in the world,
// so they come towards her, grow and rush past, and it gets darker and more violet the deeper she is. Marched from the eye over the finished picture, with the very eye that saw the sheet; y is the true height, in metres.
// She sinks into it: on top lie single rags and heads, farther down they close up. So the first ones pass below and beside her, and the horizon is swallowed from below, only because she gets lower (354 m at 4188, 311 at 4200, 239 at 4216).
const FS_HMIST=G_TORN+`in vec2 uv;uniform vec3 uLit,uSha,uFc,uUw;uniform float uDim,uIn,uWi;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 d=camRay(uv);float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),T=1.,D=0.,W=0.,t0=max(0.,uEye.y-322.)/max(-d.y,.02)/* from above the short steps begin at the top of the cloud, not at the eye */,t=t0+2.+3.*j;vec3 C=vec3(0.);
 // only where the sheet is already: its near edge comes from the distance (uFc: her direction on the map, how far ahead the edge lies), asked where the ray goes into it, for the mist reaches far down
 vec3 e=uEye+d*t0,qe=TRM*e;float go=smoothstep(-90.,150.,dot(e.xz-uEye.xz,uFc.xy)-uFc.z+tb(qe*vec3(1.,1.6,1.)+51.,175.).b*90.+tb(qe.yzx,58.).b*44.);if(t0<280.&&go>0.)
 for(int i=0;i<22;i++){float st=1.6+(t-t0)*.155;vec3 p=uEye+d*t,q=TRM*p;float w=t*.03;
  vec4 a=tb(q*vec3(1.,1.6,1.)+51.,175.),b=tb(q.yzx+a.a*22.,58.),c=tb(q.zxy+b.a*9.,19.);
  // torn wisps close by, which rush past her: long along her way, thin across it
  float wi=0.;if(uWi>0.&&t<135.){vec3 r=p-uUw*dot(p,uUw)*.74;vec4 y=tb(TRM*r+17.,64.),z=tb(TRM*(r+y.a*9.).zxy,21.);wi=uWi*smoothstep(.06,.34,y.a*.9+y.r*.6+z.a*.7+z.r*.4)*smoothstep(16.,44.,t)*smoothstep(135.,75.,t);}float fi=smoothstep(3.6,.9,w),f=a.r*.95+a.a*.8+b.r*.70+b.a*.55+(c.r*.34+c.a*.30)*fi*mix(.6,1.,smoothstep(330.,300.,uEye.y));
  float dd=clamp((322.-p.y)/105.,0.,1.),th=mix(.80,.10,pow(dd,.7)),n=(.012*dd*dd+.17*smoothstep(th,th+.34,f)*smoothstep(0.,.14,dd))*uIn*smoothstep(1.,16.,t)*(1.-smoothstep(150.,275.,t)*(1.-dd))*go+wi*.020,al=1.-exp(-n*st);
  if(al>.003){/* towards the light (above, a little to the side) less cloud: crown; more: the shaded side or a fold */vec3 k=q+TRM*vec3(-5.,13.,-4.);vec4 a2=tb(k*vec3(1.,1.6,1.)+51.,175.),b2=tb(k.yzx+a2.a*22.,58.);float fo=smoothstep(-.42,.40,(f-(c.r*.34+c.a*.30)*fi-(a2.r*.95+a2.a*.8+b2.r*.70+b2.a*.55))*1.9+(b.r+c.r*fi)*.55),hi=smoothstep(130.,290.,p.y);C+=T*al*mix(uSha,uLit,fo)*mix(.72,1.,hi)*(1.+.95*wi);D+=T*al*t;W+=T*al;T*=1.-al;}
  t+=st;if(T<.03)break;}
 float A=1.-T;D=W>1e-3?D/W:150.;vec4 o=vec4(C,A);
 // the smooth surface behind them loses its light too
 o=vec4(o.rgb,1.-(1.-o.a)*uDim);oC=o;oV=vec4(velOf(uEye+d*D,vec3(0.))*A,D*A,A);}`;
// worked out at half size (it is soft everywhere) and laid over the picture smoothly
const FS_HMISTL=`in vec2 uv;uniform sampler2D uQ,uQv;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec2 px=1./vec2(textureSize(uQ,0));vec4 c=vec4(0.),v=vec4(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){float w=float((2-abs(i))*(2-abs(j)))/16.;vec2 u=uv+vec2(i,j)*px;c+=w*texture(uQ,u);v+=w*texture(uQv,u);}oC=c;oV=v;}`;
const HMIST={X0:-96,eye:null,
 own:c=>mkCam([...c.w.slice(0,12),0,0,0,1],V.mul(c.pos,2.55),c.F,.12,9000),
 draw(){const l=JX&&!JX.peek&&JX.seen.find(q=>q.L.type==='gap');if(!l||l.x<this.X0||l.x>=TORN.HID||!this.eye)return;const x=l.x,keep=h=>{const o=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;const c=h();[CAMX,CAMO,SWING]=o;return c;},g=gl,u=clamp((x+56)/27),w=W>>1,h=H>>1,Q=this.q||=new RT(w,h,2,{});if(Q.w!==w||Q.h!==h)Q.alloc(w,h);g.disable(g.DEPTH_TEST);g.disable(g.CULL_FACE);g.disable(g.BLEND);Q.bind([0,0,0,0]);
  fsq(this.p||=new Prog('hmist',FS_HMIST),{...TORN.look(keep(()=>this.own(this.eye[0])),keep(()=>this.own(this.eye[1])),x),uFc:(f=>{const l=Math.hypot(f[0],f[2])||1;return[f[0]/l,f[2]/l,120-13*(x+86.5)];})(M.dir(this.eye[0].w,[0,0,-1])),uIn:.35*sstep(-96,-76,x)+.65*sstep(-84,-58,x),uLit:V.mix([.50,.27,.49],[.36,.225,.50],u),/* while she is right inside, the folds rush past close to the eye: less dark, or the picture would flicker */uSha:V.mix(V.mix([.13,.07,.235],[.045,.03,.105],u),V.mix([.29,.160,.36],[.20,.122,.30],u),.45*sstep(-66,-54,x)*(1-sstep(-38,-29,x))),uDim:mix(1,.40,u),uWi:sstep(-66,-54,x)*(1-sstep(-36,-28,x)),uUw:V.norm(V.sub(this.eye[0].pos,this.eye[1].pos))});
  POST.env.bind();g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);fsq(this.l||=new Prog('hmistl',FS_HMISTL),{uQ:Q.tex[0],uQv:Q.tex[1]});g.disable(g.BLEND);}};
{const own=TORN.before;TORN.before=function(){HMIST.draw();own.call(this);};}
{const own=HIGH.draw;HIGH.draw=function(rt,cam,pc,...r){HMIST.eye=[cam,pc];return own.call(this,rt,cam,pc,...r);};}
