// ---------- out of the clouds down to the city (link S>E): she dives into a head of the sea of clouds and comes out of its torn underside over the town ----------
// The layer she falls through is a body of cloud that stands still in the world of the city: banks, caverns and rags of every size, looked up by place and marched from the eye, on both sides of the change by the same lines.
// So nothing here comes or goes by the clock: what opens, closes and passes does so because she flies. The late light comes from above and dies on the way down, the glow of the town comes from below through the thin places.
// uBil: the volume of heads of the sea of clouds (38_above_cloud.js). Lengths in metres; s: along her way, 0 at the change; h: height over the eye at the change
const G_TORN=G_CAM+`uniform sampler3D uBil;uniform vec3 uO,uN,uAx,uBx;uniform float uS0,uDrift;
const mat3 TRM=mat3(.80,.36,-.48,-.48,.877,.0,.421,.19,.877);
vec4 tb(vec3 p,float sz){return textureLod(uBil,p/sz,0.)-vec4(.62,.62,.62,.5);}
// where her cloud head ends and this layer begins: a ragged face across her way; the way of a ray to it
float tIn(vec3 d){float dn=max(dot(d,uN),.2),e=dot(uEye-uO,uN),t=(uS0-e)/dn;if(t<-90.)return 0.;vec3 q=uEye+d*max(t,0.);return max(t+(tb(TRM*q,330.).a*80.+tb(q,95.).a*60.)/dn,0.);}
// how deep a place lies in the cloud (0 the skin, 1 thick). w: width of the step there, what is finer fades out
float tfold=0.;   // above 0 on the crown of a head, below in the fold between two
// one way out and no other: behind the thick of the head a cavern, at its end a bank with one torn hole a little to the right of and under her line, behind the bank it widens towards the town. All of it stands still, the hole grows because she comes nearer.
// d: how deep the place lies without it, s along her way, l across it, n: ragged edge (coarse, fine), v: where thin wisps hang in the hole
float tpass(float d,float s,float h,vec2 l,vec4 n,float v){float u=-s;vec2 c=s<0.?vec2(.118*u-.00009*u*u,.37*u-.00038*u*u):vec2(.00068,-.00042)*s*s;float off=smoothstep(-215.,-85.,s)*(1.-smoothstep(-40.,120.,s));c+=vec2(26.,-12.)*off;
 float g=smoothstep(-250.,-120.,s),R=s<-80.?mix(-16.,mix(80.,42.,smoothstep(-160.,-86.,s)),smoothstep(-290.,-236.,s)):42.+.34*(s+80.)+.0011*(s+80.)*(s+80.);
 // the place is bent, not the edge moved: the hole becomes long, slanting and torn and stays one hole
 vec2 k=l-c;k+=n.xy*mix(40.,66.,g)*smoothstep(4.,30.,length(k));k=vec2(k.x*.88+k.y*.47,k.y*.88-k.x*.47);float r=length(k*mix(vec2(.86,1.),vec2(.72,1.28),g)),e=r-R+n.z*22.,q=e/(mix(7.,24.,smoothstep(-70.,40.,s))*mix(.7,2.6,smoothstep(-.08,.20,n.w)));
 // the bank is a sheet that lies level (o: how deep, told in metres of her way), broad and flat, not a wall across her way
 float o=mix(s,-h*1.55-n.z*26.,.85);float m=max(smoothstep(-134.,-104.,o)*(1.-smoothstep(-74.,-50.,o))*(1.-smoothstep(330.,520.,r)),smoothstep(-300.,-270.,s)*(1.-smoothstep(-110.,-90.,s))*(1.-smoothstep(max(R,0.)+38.,max(R,0.)+80.,r)));
 d=max(d,mix(-3.,min(q,.62+n.x),m));                                     // the bank and the walls of the cavern have no second hole
 float th=-.9+1.0*v*smoothstep(.10,.65,r/max(R,1.))*smoothstep(-124.,-96.,s)*(1.-smoothstep(30.,110.,s));   // wisps hang across the hole towards its edge, too thin to close it
 return min(d,max(q,th));}
float tdeep(vec3 p,float w,bool fine){vec3 r=p-uO;float h=r.y,s=dot(r,uN);vec2 l=vec2(dot(r,uAx),dot(r,uBx));vec3 q=TRM*(p+vec3(uDrift,0.,uDrift*.4));
 vec4 a=tb(q+vec3(37.,0.,91.),610.),b=tb(q.yzx*vec3(1.7,.80,.72)+13.,205.);
 float hh=h+a.r*52.+b.a*34.,big=a.a*2.1+a.g*.7+b.r*.9+b.a*1.15;
 // the body with its banks and caverns; towards the underside only its thickest parts are left
 float d=mix(-.84,.16,smoothstep(-100.,80.,hh))+.10*smoothstep(80.,170.,h)+big;
 // rags under it
 float g=1.-smoothstep(0.,75.,abs(h+80.));d=max(d,-1.10+g*.55+b.a*2.6+b.g*.9+a.a*1.0);
 // round her way it is thinner, the more the farther she comes: the banks draw apart there, never in a round
 vec2 lw=l+vec2(a.b+b.r,b.g-a.g)*170.;float R=mix(20.,62.,smoothstep(-230.,120.,s));d-=mix(.42,.85,smoothstep(-200.,90.,s))*exp(-dot(lw*vec2(.8,1.1),lw)/(R*R));
 // close to her line no rag stands under the layer: what passes there would fill the picture within two pictures; at the sides they grow and go by calmly
 vec2 ln=l+vec2(b.a,b.g)*26.;d-=mix(.35,1.5,smoothstep(-40.,40.,s))*exp(-dot(ln*vec2(.62,1.),ln)/1050.);
 // behind the head she dives into lies a cavern with walls of heads, and behind that the bank she breaks through
 float cv=(mix(s,-h*1.55,.7)+240.)/46.;lw=l*vec2(.75,1.)+vec2(b.a-b.b,a.g+b.r)*70.;d-=1.25*exp(-cv*cv)*exp(-dot(lw,lw)/4600.);
 // the layer ends somewhere: beyond lies clear air
 d-=1.4*smoothstep(420.,860.,length(r.xz)+a.a*200.);
 tfold=b.r*.7;vec4 pn=vec4(b.a*.8+a.b*.6,b.g*.8+a.r*.6,b.r*.6,b.b+a.g*.4);float wi=smoothstep(-.03,.15,b.g+a.r*.5),dc=tpass(d,s,h,l,pn,wi);if(!fine||dc<-.89||dc>1.6)return dc;
 vec4 c=tb(q.zxy*mix(vec3(1.),vec3(.62,1.35,.62),smoothstep(20.,-50.,h)),71.),e=tb(q+c.a*6.,23.);float k=smoothstep(26.,9.,w);float bk=smoothstep(-150.,-105.,s)*(1.-smoothstep(-55.,-20.,s));tfold=(tfold+(c.r+c.a*.6*bk)*smoothstep(50.,18.,w)+c.g*.7*k+(e.r+e.a)*.45*bk*smoothstep(12.,4.,w))*(1.-.6*smoothstep(20.,-50.,h)*(1.-bk));
 float lo=smoothstep(20.,-50.,h);d+=(c.r*mix(1.15,.25,lo)+c.a*mix(1.15,2.0,lo))*smoothstep(50.,18.,w)+(c.g*.60+c.b*.30)*k*(1.-.75*lo)+(e.r*.24+e.a*.34+e.g*.12)*smoothstep(9.,2.5,w);float f1=smoothstep(50.,18.,w);pn.xy+=vec2(c.a,c.b)*.34*f1;pn.z+=(c.r*.8+c.g*.5)*f1+(e.r+e.a)*.4*smoothstep(12.,3.,w);return tpass(d,s,h,l,pn,wi*smoothstep(-.14,.20,c.a+c.g*.6+e.a*.4));}
float tdens(float d){return .0009*smoothstep(-.5,.1,d)+.095*smoothstep(-.02,.42,d);}`;
const FS_TORN=G_TORN+`in vec2 uv;uniform vec3 uTop,uHigh,uDeep,uTown;uniform float uGo;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 d=camRay(uv);ivec2 g=ivec2(gl_FragCoord.xy)&3;int bi=((g.x^g.y)&1)*8+(g.y&1)*4+(((g.x^g.y)>>1)&1)*2+((g.y>>1)&1);float j=(float(bi)+.5)/16.;
 float t0=uGo>0.?tIn(d):0.,t=max(t0,1.2),T=1.,Dn=0.,Dw=0.;vec3 C=vec3(0.),L=vec3(0.);float li=-1.;
 // the way of the ray within the layer
 float hs=uEye.y-uO.y,t1=1150.;if(d.y<-.01)t1=min(t1,(hs+150.)/-d.y);
 float r=t*.10+1.1;t+=r*j;
 for(int i=0;i<58;i++){if(t>t1||T<.012)break;vec3 p=uEye+d*t;float w=t*.10+1.1,q=tdeep(p,w,true);if(q<-.6){t+=w*1.5;continue;}
  float n=tdens(q)*smoothstep(2.,34.,t);/* right before the eye it is thin, else a veil flickers past in a single picture */if(n>.0005){/* the light is looked up anew at every second step within the cloud */if(li<0.||t-li>w*1.4){li=t;float h=p.y-uO.y,fo=smoothstep(-.32,.30,tfold);
   // from above: the last light, from the side of the sunset; from below: the town
   vec3 up=normalize(vec3(-.45,1.,-.35));float a1=tdens(tdeep(p+up*11.,11.,true)),a2=tdens(tdeep(p+up*38.,40.,false)),b1=tdens(tdeep(p-vec3(0.,13.,0.),13.,true)),b2=tdens(tdeep(p-vec3(0.,44.,0.),40.,false));
   float ou=a1*17.+a2*42.,od=b1*18.+b2*46.,late=smoothstep(-60.,190.,h),far=1.-exp(-t*.0035);
   float hi=smoothstep(55.,125.,h);vec3 c=mix(uDeep,mix(uTop,uHigh,hi),late)*(mix(.15,.22,hi)+mix(.95,.80,hi)*exp(-ou*.42))*mix(.42,1.38,fo)+uDeep*.45*late*(1.-hi*.5);float hq=(h-78.)/34.;c*=1.-.32*exp(-hq*hq);
   float tw=(.55+1.6*smoothstep(-.25,.25,tb(p.xzy*vec3(1.,1.,.2),420.).a))*smoothstep(185.,-60.,h);
   c+=uTown*tw*(.10+.90*exp(-od*.75))*(.35+.65*smoothstep(.0,.06,n));float ni=smoothstep(40.,-70.,h);L=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.02,.96,1.16),.42*ni)*(1.-.34*ni);float sb=dot(p-uO,uN);float sl=smoothstep(-160.,-105.,sb)*(1.-smoothstep(-60.,190.,sb));L*=1.+sl*(.72*smoothstep(-.10,.42,tfold)+.55*smoothstep(-95.,-20.,sb));/* the light on the sheets dies away slowly below them, else it goes out within one picture when she leaves the last one */}
   float al=1.-exp(-n*w);C+=T*al*L;Dn+=T*al*t;Dw+=T*al;T*=1.-al;}
  t+=w;}
 float A=1.-smoothstep(.012,1.,T);oC=vec4(C*(A/max(1.-T,1e-4)),A);
 float D=Dw>1e-4?Dn/Dw:400.;oV=vec4(velOf(uEye+d*D,vec3(0.))*A,D*A,A);}`;
// the town seen through mist: its lights spread to a soft glow
const FS_TORNB=`in vec2 uv;uniform sampler2D uC;uniform vec2 uD;uniform int uK;out vec4 o;void main(){vec3 c=vec3(0.);if(uK==0){for(int j=0;j<4;j++)for(int i=0;i<4;i++)c+=min(texture(uC,uv+(vec2(i,j)-1.5)*uD).rgb,vec3(6.))/16.;}else{float n=0.;for(int i=-6;i<=6;i++){float w=exp(-float(i*i)*.075);c+=w*texture(uC,uv+float(i)*uD).rgb;n+=w;}c/=n;}o=vec4(c,1.);}`;
// everything laid together. uGo 1: before the change (the picture so far is that of the sea of clouds, uC the town), 0: after it (the town is the picture)
const FS_TORNL=G_TORN+`in vec2 uv;uniform sampler2D uC,uCv,uB,uQ,uQv,uSv;uniform vec3 uDeep;uniform float uGo,uHas,uSo;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec2 px=1./vec2(textureSize(uQ,0));vec4 q=vec4(0.),v=vec4(0.);
 // four by four points of the half picture, each of the sixteen offsets of the march counted alike
 vec2 e0=uv/px-.5,b0=floor(e0),f0=e0-b0;for(int j=0;j<3;j++)for(int i=0;i<3;i++){vec2 k=vec2(i,j),w2=mix(mix(2.-f0,vec2(2.),step(.5,k)),f0,step(1.5,k)),o2=mix(mix(-1.+1./(2.-f0),vec2(1.5),step(.5,k)),vec2(3.),step(1.5,k));vec2 u=(b0+o2-.5+.0)*px;float w_=w2.x*w2.y/16.;q+=texture(uQ,u)*w_;v+=texture(uQv,u)*w_;}
 float T=1.-q.a,m=max(pow(max(T,0.),.42)-.05,0.)/.95;vec3 gl=texture(uB,uv).rgb*max(m-T,0.)*1.7*uHas,c=q.rgb+gl;
 if(uGo<.5){oC=vec4(c,q.a);oV=v;return;}
 vec3 d=camRay(uv);float ti=tIn(d),z=texture(uSv,uv).z*2.55,w=max(1.-uSo*(1.-smoothstep(0.,80.,ti-z))/* it comes free over some nine pictures */,smoothstep(12.,28.,z));   // as long as the skin of her cloud head is still before her, nothing else is seen
 vec4 e=mix(vec4(uDeep,1.),texture(uC,uv),uHas),ev=mix(vec4(0.,0.,600.,1.),texture(uCv,uv),uHas);
 oC=vec4((c+e.rgb*T)*(1.-w),1.-w);oV=vec4((v.xyz+ev.xyz*T)*(1.-w),1.-w);}`;
// the cloud between the eye and her (two metres of it): only where she is in the thick of it, the mean of the way of a few pictures, so it rises and thins out softly
const FS_TORNF=G_TORN+`in vec2 uv;uniform vec3 uHi,uLo;uniform float uIn;out vec4 o;void main(){vec3 d=camRay(uv);float n=0.;for(int i=0;i<7;i++)n+=tdens(tdeep(uEye+d*7.+uN*(float(i)*5.-13.),14.,true))/7.;float a=(1.-exp(-n*4.6))*uIn;o=vec4(mix(uLo,uHi,smoothstep(-20.,110.,uEye.y-uO.y))*a,a);}`;
const TORN={X0:-35,HID:-24,X1:66,CITY:-33.6,
 // from here on her cloud head lies wholly behind her: the scene of the sea of clouds need not march it any more
 hides(){const l=JOURNEY&&JX&&!JX.peek&&JX.seen.find(q=>q.L.type==='gap');return!!l&&l.x>=this.HID&&l.x<0;},
 way(){return this.w_||=(()=>{const j=LINKS.findIndex(l=>l.type==='gap'),A=journeyFlight(j),B=journeyFlight(j+1),v=B.v[0],N=V.norm(v),X=V.norm(V.cross(N,[0,1,0]));return{j,B,v,N,X,Y:V.cross(X,N),O:[12,13,14].map(i=>B.w[0][i]),k:V.len(v)/V.len(A.v[A.N])};})();},
 // the eye before the change, in the world of the city: the way she flies over the sea of clouds, carried on backwards from there in the same bend, in metres
 cam(x){const w=this.way(),q=journeyView(w.j,x),r=q.rel.slice(),keep=[CAMX,CAMO,SWING];for(const i of[12,13,14])r[i]*=w.k;const m=M.mul(w.B.w[0],r),p=V.sub([m[12],m[13],m[14]],w.v);CAMX=CAMO=SWING=null;const c=mkCam([...m.slice(0,12),0,0,0,1],p,q.F,.12,9000);[CAMX,CAMO,SWING]=keep;return c;},
 look(cam,pc,x){const w=this.way(),ro=1-sstep(-34,-19,x);/* the rose light above the sheets is left behind little by little */return{...camU(cam,pc,x/FPS),uBil:ABCLOUD.bil,uO:w.O,uN:w.N,uAx:w.X,uBx:w.Y,uS0:-235,uDrift:x*.05,uTop:V.mix([.225,.128,.335],[.47,.24,.45],ro),uHigh:V.mix([.205,.142,.47],[.60,.35,.62],ro),uDeep:[.046,.034,.108],uTown:[.150,.064,.030]};},
 // the cloud between the eye and the town, at half size; the town's glow; then laid into the bound picture
 lay(cam,pc,x,town){const g=gl,U=this.look(cam,pc,x),w=W>>1,h=H>>1,mk=(k,a,b,n)=>{const r=this[k]||=new RT(a,b,n,{});if(r.w!==a||r.h!==b)r.alloc(a,b);return r;},Q=mk('half',w,h,2),a=mk('g0',W>>3,H>>3,1),b=mk('g1',W>>3,H>>3,1),go=x<0?1:0;
  g.disable(g.DEPTH_TEST);g.disable(g.CULL_FACE);g.disable(g.BLEND);Q.bind([0,0,0,0]);fsq(this.p1||=new Prog('torn',FS_TORN),{...U,uGo:go});
  if(town){const p=this.p2||=new Prog('tornb',FS_TORNB);a.bind();fsq(p,{uC:town.tex[0],uD:[2/W,2/H],uK:0});b.bind();fsq(p,{uC:a.tex[0],uD:[1.4/a.w,0],uK:1});a.bind();fsq(p,{uC:b.tex[0],uD:[0,1.4/a.h],uK:1});}
  POST.env.bind();g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);fsq(this.p3||=new Prog('tornl',FS_TORNL),{...U,uGo:go,uSo:sstep(-35.5,-30,x),uHas:town?1:0,uC:SCENES.E.rt.tex[0],uCv:SCENES.E.rt.tex[1],uB:a.tex[0],uQ:Q.tex[0],uQv:Q.tex[1],uSv:SCENES.S.rt.tex[1]});g.disable(g.BLEND);},
 front(x){if(x<-35||x>22)return null;const a=x<0,cam=a?this.cam(x):CITY.view(CITY.E0+x-.5),r=this.fr||=new RT(W>>4,H>>4,1,{});if(r.w!==W>>4||r.h!==H>>4)r.alloc(W>>4,H>>4);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);r.bind();fsq(this.p4||=new Prog('tornf',FS_TORNF),{...this.look(cam,cam,x),uHi:V.mix([.47,.38,.68],[.74,.50,.72],1-sstep(-34,-19,x)),uLo:[.42,.29,.45],uIn:sstep(-35,-31,x)*(1-sstep(12,22,x))});return{tex:r.tex};},
 // before the change: called by the scene of the sea of clouds
 before(){const l=JX&&!JX.peek&&JX.seen.find(q=>q.L.type==='gap');if(!l||l.x>=0||l.x<this.X0)return;const x=l.x,cam=this.cam(x),pc=this.cam(x-.36),E=SCENES.E;let town=null;E.targets();
  if(x>this.CITY){const f=CITY.E0+x-.5;E.mr.bind([0,0,0,1]);E.world(f,E.mirror(cam),E.mirror(pc),'mirror');E.rt.bind([0,0,0,1]);E.world(f,cam,pc,'main',E.mr.tex[0]);E.rt.resolve();gl.bindFramebuffer(gl.FRAMEBUFFER,E.rt.fb);gl.drawBuffers(E.rt.at);gl.viewport(0,0,W,H);GAP.veil(GAP.SH,GAP.mist(x),E.rt);town=E.rt;}
  this.lay(cam,pc,x,town);},
 // after it: called by the city
 after(f,cam){if(!JOURNEY||JX&&JX.peek||f>=CITY.E0+142)return;const x=f-CITY.E0;GAP.veil(GAP.SH,GAP.mist(x));if(x>this.X1)return;const c=f<CITY.E0+.36?CITY.view(f+.36):null,pc=CITY.view(max(CITY.E0,f-.36));if(c)pc.pos=V.sub(V.mul(cam.pos,2),c.pos);this.lay(cam,pc,x+.5,SCENES.E.rt);}};
VEILS.gap.front=x=>TORN.front(x);GAP.draw=()=>TORN.before();GAP.under=(f,cam)=>TORN.after(f,cam);
