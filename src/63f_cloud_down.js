// ---------- down through the evening cloud to the city (link S>E, journey only), V 3405-3469: one body of cloud that stands still in the world of the city, from the sheet that closes over her to the open air over the town ----------
// It takes the place of 63e_head_mist.js and of the upper part of 63d_torn_deck.js (their hole with hard edges). Billows and folds of 300 to 15 metres stand beside, above and below her way; near ones rush past, far ones hardly move, only because she flies.
// The late light falls in from behind and above and dies on the way down, the glow of the town comes up from below. The cloud has no hole: towards its underside it gets thinner and falls apart into veils, and through them come the lights.
// Everything lies behind the eye 5.6 pictures before the change; from there on 63d draws alone, the very same rags. s: along her way, 0 at the change, h: height over the eye at the change, metres.
const CDOWN={X0:-66.4,X1:-5.6,CITY:-45,
 G:`uniform vec3 uRose;uniform float uUp;
// her way through the cloud, across it
vec2 cdWay(float s){float u=clamp(-s,0.,680.)*.01;return u*(vec2(10.17,34.04)+u*(vec2(1.714,.759)+u*(vec2(-.957,-1.648)+u*vec2(.0848,.1381))));}
float cdFold=0.;
// how deep a place lies in the cloud: below 0 outside, 1 thick. w: width of the step there, what is finer has faded to its mean
float cdBody(vec3 p,float w,bool fine){vec3 r=p-uO;float h=r.y,s=dot(r,uN);vec2 k=vec2(dot(r,uAx),dot(r,uBx))-cdWay(s);vec3 q=TRM*p;
 vec4 a=tb(q*vec3(1.,1.25,1.)+vec3(11.,0.,57.),330.),b=tb(q.yzx+a.a*30.+23.,128.);float f1=smoothstep(40.,12.,w),f2=smoothstep(14.,4.,w);
 float B=.02+a.r*1.25+a.a*1.9+b.r*1.2+b.a*1.5;cdFold=b.r*.6+b.a*.5;
 if(fine){vec4 c=tb(q.zxy+b.a*12.,50.),e=tb(q+c.a*5.,18.5);float x=(c.r*.62+c.a*.75)*f1+(e.r*.24+e.a*.30)*f2;B+=x;cdFold+=(c.r*.55+c.a*.45)*f1+(e.r+e.a)*.28*f2;}
 float l=length(k*vec2(.85,1.));
 B-=2.4*smoothstep(-40.,50.,h-uUp+42.*smoothstep(-390.,-520.,s)-34.*smoothstep(30.,130.,l)*smoothstep(-470.,-370.,s)-a.r*40.);           // its top: a valley where she goes in, heads on both sides
 B-=2.0*smoothstep(70.,-60.,h-92.-a.g*50.-b.b*24.);                                // its underside, torn over more than a hundred metres
 B-=2.0*smoothstep(-140.,-66.,s+b.a*60.);B-=2.6*smoothstep(-455.,-560.,s+a.a*90.);   // it begins and ends somewhere
 {float z=(h-122.-a.r*50.)/42.;B+=1.0*exp(-z*z)*smoothstep(-205.,-285.,s+a.a*120.);}   // farther up the way a closed floor lies under her: the town shows only when she is beyond it
 B-=2.*exp(-l*l/900.);                                                           // round her line nothing thick
 return B;}
float cdOf(float B){return .060*smoothstep(-.06,.70,B)+.0012*smoothstep(-.7,.1,B);}
// all of it: the cloud, then the rags of 63d under it
float cdAll(vec3 p,float w,bool fine){float s=dot(p-uO,uN),m=smoothstep(-104.,-64.,s),n=0.;if(m<1.)n=cdOf(cdBody(p,w,fine))*(1.-m);if(m>0.)n+=tdens(tdeep(p,w,fine))*m;return n;}
// thin air within the cloud, so that far billows pale
float cdAir(vec3 p){vec3 r=p-uO;float s=dot(r,uN);return .0048*smoothstep(35.,125.,r.y)*smoothstep(-60.,-190.,s)*smoothstep(-590.,-470.,s);}`,
 F:`in vec2 uv;uniform vec3 uTop,uHigh,uDeep,uTown,uGlo,uAirU,uAirD;uniform float uOn,uFar;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 d=camRay(uv);ivec2 g=ivec2(gl_FragCoord.xy)&3;int bi=((g.x^g.y)&1)*8+(g.y&1)*4+(((g.x^g.y)>>1)&1)*2+((g.y>>1)&1);float j=(float(bi)+.5)/16.;
 float t=1.2,T=1.,Dn=0.,Dw=0.;vec3 C=vec3(0.),L=vec3(0.);float li=-1.,hs=uEye.y-uO.y,t1=1150.;if(d.y<-.01)t1=min(t1,(hs+150.)/-d.y);if(d.y>.01)t1=min(t1,max(340.-hs,1.)/d.y);
 vec3 up=normalize(-uN*.75+vec3(-.25,.85,-.1));t+=(t*.10+1.1)*j;
 for(int i=0;i<60;i++){if(t>t1||T<.012)break;vec3 p=uEye+d*t,r=p-uO;float w=t*.10+1.1,s=dot(r,uN),h=r.y,m=smoothstep(-104.,-64.,s),n=0.,nt=0.,fold=0.;
  if(m<1.){n=cdOf(cdBody(p,w,true))*(1.-m);fold=cdFold;}
  if(m>0.){nt=tdens(tdeep(p,w,true))*m;fold=mix(fold,tfold,m);}
  float nr=smoothstep(3.,40.,t),air=cdAir(p)*uOn;n*=nr*uOn;nt*=smoothstep(2.,34.,t)*uFar;float N=n+nt;
  if(N>.0005&&(li<0.||t-li>w*1.4)){li=t;float fo=smoothstep(-.34,.34,fold);vec3 A=vec3(0.),Bc=vec3(0.);
   if(m<1.){float a1=cdOf(cdBody(p+up*13.,13.,true)),a2=cdOf(cdBody(p+up*46.,40.,false)),b1=cdOf(cdBody(p-vec3(0.,20.,0.),16.,false)),b2=cdOf(cdBody(p-vec3(0.,60.,0.),40.,false));
    float late=smoothstep(105.,265.,h),sun=exp(-(a1*22.+a2*50.)*.85);
    vec3 lit=mix(uTop*1.15,uRose,late),sh=mix(uDeep*1.2,vec3(.058,.040,.145),smoothstep(60.,200.,h));
    A=mix(sh,lit,.10+.90*sun*mix(.45,1.,fo))*mix(.42,1.34,fo)*mix(.58,1.,smoothstep(85.,225.,h));
    A+=uGlo*smoothstep(215.,85.,h)*smoothstep(-430.,-250.,s)*(.16+.84*exp(-(b1*24.+b2*55.)*.6))*mix(.6,1.25,fo);}
   if(m>0.){float a1=tdens(tdeep(p+normalize(vec3(-.45,1.,-.35))*11.,11.,true)),a2=tdens(tdeep(p+normalize(vec3(-.45,1.,-.35))*38.,40.,false)),b1=tdens(tdeep(p-vec3(0.,13.,0.),13.,true)),b2=tdens(tdeep(p-vec3(0.,44.,0.),40.,false));
    fo=smoothstep(-.32,.30,tfold);float ou=a1*17.+a2*42.,od=b1*18.+b2*46.,late=smoothstep(-60.,190.,h),hi=smoothstep(55.,125.,h);vec3 c=mix(uDeep,mix(uTop,uHigh,hi),late)*(mix(.15,.22,hi)+mix(.95,.80,hi)*exp(-ou*.42))*mix(.42,1.38,fo)+uDeep*.45*late*(1.-hi*.5);float hq=(h-78.)/34.;c*=1.-.32*exp(-hq*hq);
    float tw=(.55+1.6*smoothstep(-.25,.25,tb(p.xzy*vec3(1.,1.,.2),420.).a))*smoothstep(185.,-60.,h);
    c+=uTown*tw*(.10+.90*exp(-od*.75))*(.35+.65*smoothstep(.0,.06,nt));float ni=smoothstep(40.,-70.,h);c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.02,.96,1.16),.42*ni)*(1.-.34*ni);float sl=smoothstep(-160.,-105.,s)*(1.-smoothstep(-60.,190.,s));Bc=c*(1.+sl*(.72*smoothstep(-.10,.42,tfold)+.55*smoothstep(-95.,-20.,s)));}
   L=mix(A,Bc,m);}
  float al=1.-exp(-(N+air)*w);if(al>.0002){vec3 ha=mix(uAirD,uAirU,smoothstep(90.,250.,h)+.25*d.y)+uGlo*.45*smoothstep(215.,85.,h)*smoothstep(-430.,-250.,s)*smoothstep(.05,-.7,d.y);C+=T*al*mix(ha,L,N/(N+air));Dn+=T*al*t;Dw+=T*al;T*=1.-al;}
  t+=w;}
 float A=1.-smoothstep(.012,1.,T);oC=vec4(C*(A/max(1.-T,1e-4)),A);float D=Dw>1e-4?Dn/Dw:400.;oV=vec4(velOf(uEye+d*D,vec3(0.))*A,D*A,A);}`,
 // laid over what is there: the sheets of the sea of clouds, later the town
 L:`in vec2 uv;uniform sampler2D uC,uCv,uB,uQ,uQv;uniform vec3 uFill;uniform float uHas,uKeep;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec2 px=1./vec2(textureSize(uQ,0));vec4 q=vec4(0.),v=vec4(0.);
 vec2 e0=uv/px-.5,b0=floor(e0),f0=e0-b0;for(int j=0;j<3;j++)for(int i=0;i<3;i++){vec2 k=vec2(i,j),w2=mix(mix(2.-f0,vec2(2.),step(.5,k)),f0,step(1.5,k)),o2=mix(mix(-1.+1./(2.-f0),vec2(1.5),step(.5,k)),vec2(3.),step(1.5,k));vec2 u=(b0+o2-.5)*px;float w_=w2.x*w2.y/16.;q+=texture(uQ,u)*w_;v+=texture(uQv,u)*w_;}
 float T=1.-q.a,m=max(pow(max(T,0.),.42)-.05,0.)/.95;vec3 gl=texture(uB,uv).rgb*max(m-T,0.)*1.7*uHas;
 // behind the cloud: the town as soon as it is drawn, before that the colour of the cloud itself; uKeep: how much of the picture so far still counts
 vec4 e=mix(vec4(uFill,1.),texture(uC,uv),uHas),ev=mix(vec4(0.,0.,600.,1.),texture(uCv,uv),uHas);float a=1.-T*uKeep;
 oC=vec4(q.rgb+gl+e.rgb*T*(1.-uKeep),a);oV=vec4(v.xyz+ev.xyz*T*(1.-uKeep),a);}`,
 // the cloud between the eye and her: thin
 N:`in vec2 uv;uniform vec3 uHi,uLo;uniform float uIn;out vec4 o;void main(){vec3 d=camRay(uv);float n=0.;for(int i=0;i<7;i++)n+=cdAll(uEye+d*7.+uN*(float(i)*5.-13.),14.,true)/7.;float a=(1.-exp(-n*4.6))*uIn;o=vec4(mix(uLo,uHi,smoothstep(-20.,110.,uEye.y-uO.y))*a,a);}`,
 on(){const l=JX&&!JX.peek&&JX.seen.find(q=>q.L.type==='gap');return l&&l.x>=this.X0&&l.x<this.X1?l:null;},
 look(cam,pc,x){return{...TORN.look(cam,pc,x),uUp:262,uOn:sstep(-67,-51,x),uFar:sstep(-57,-45,x),uGlo:[.47,.185,.080],uRose:[1.12,.48,.72],uAirU:[.25,.145,.35],uAirD:[.080,.055,.18]};},
 draw(l){const g=gl,x=l.x,cam=TORN.cam(x),pc=TORN.cam(x-.36),E=SCENES.E,mk=(k,a,b,n)=>{const r=this[k]||=new RT(a,b,n,{});if(r.w!==a||r.h!==b)r.alloc(a,b);return r;};let town=0;
  if(x>this.CITY){E.targets();const f=CITY.E0+x-.5;E.mr.bind([0,0,0,1]);E.world(f,E.mirror(cam),E.mirror(pc),'mirror');E.rt.bind([0,0,0,1]);E.world(f,cam,pc,'main',E.mr.tex[0]);E.rt.resolve();g.bindFramebuffer(g.FRAMEBUFFER,E.rt.fb);g.drawBuffers(E.rt.at);g.viewport(0,0,W,H);GAP.veil(GAP.SH,GAP.mist(x),E.rt);town=sstep(this.CITY,this.CITY+7,x);}
  const U=this.look(cam,pc,x),Q=mk('half',W>>1,H>>1,2),a=mk('g0',W>>3,H>>3,1),b=mk('g1',W>>3,H>>3,1);
  g.disable(g.DEPTH_TEST);g.disable(g.CULL_FACE);g.disable(g.BLEND);Q.bind([0,0,0,0]);fsq(this.p1||=new Prog('cdown',G_TORN+this.G+this.F),U);
  if(town){const p=TORN.p2||=new Prog('tornb',FS_TORNB);a.bind();fsq(p,{uC:E.rt.tex[0],uD:[2/W,2/H],uK:0});b.bind();fsq(p,{uC:a.tex[0],uD:[1.4/a.w,0],uK:1});a.bind();fsq(p,{uC:b.tex[0],uD:[0,1.4/a.h],uK:1});}
  POST.env.bind();g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);fsq(this.p2||=new Prog('cdownl',this.L),{uFill:U.uAirD,uHas:town,uKeep:1-sstep(-60,-46,x),uC:town?E.rt.tex[0]:POST.black,uCv:town?E.rt.tex[1]:POST.black,uB:town?a.tex[0]:POST.black,uQ:Q.tex[0],uQv:Q.tex[1]});g.disable(g.BLEND);},
 front(x){const cam=TORN.cam(x),r=TORN.fr||=new RT(W>>4,H>>4,1,{});if(r.w!==W>>4||r.h!==H>>4)r.alloc(W>>4,H>>4);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);r.bind();fsq(this.p3||=new Prog('cdownf',G_TORN+this.G+this.N),{...this.look(cam,cam,x),uHi:V.mix([.47,.38,.68],[.74,.50,.72],1-sstep(-34,-19,x)),uLo:[.42,.29,.45],uIn:sstep(-35,-31,x)});return{tex:r.tex};}};
{const own=TORN.before,fr=TORN.front;TORN.before=function(){const l=CDOWN.off?null:CDOWN.on();if(!l)return own.call(this);if(l.x<-46)HMIST.draw();CDOWN.draw(l);};
 TORN.front=function(x){return!CDOWN.off&&x>=-35&&x<CDOWN.X1?CDOWN.front(x):fr.call(this,x);};}
