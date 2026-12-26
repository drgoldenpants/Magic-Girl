// ---------- the one flight, above the clouds: the great airliner comes up out of the cloud beside her (film pictures 3030-3400) ----------
// One meeting without a cut. A dark mass glides along under the cloud at her right, lifts it to a dome and rises out of it, cloud pouring off nose, wings and tail. She flies on over its wing, along its windows, past the engine to its nose.
// Then it opens up, draws ahead of her, leans into a wide turn, vapour on wing tips and flaps, and is gone in the evening light; behind it its wake winds the cloud into two rolls and shakes her.
// All of it is a function of the film picture. u: pictures since film picture 3030. Lengths of the airliner in units of 2 m, of her in metres. It is heavy: every curve here goes through its points without a corner
// in speed or in acceleration, the roll builds up and dies out slowly, the nose turns first and the path follows, the wings bend under the load and swing after.
const PWAY=(()=>{
 const N0=3629,END=374,SC=13;   // SC: units of the airliner in one unit of the sky in 38q_high_sky.js
 // a curve through points [u, value...] whose acceleration has no jumps (natural cubic spline), value j
 const cub=(k,j=1)=>{const n=k.length,x=k.map(q=>q[0]),y=k.map(q=>q[j]),a=[],m=new Array(n).fill(0),c=[0],d=[0];for(let i=1;i<n-1;i++){const h=x[i]-x[i-1],g=x[i+1]-x[i],r=6*((y[i+1]-y[i])/g-(y[i]-y[i-1])/h),b=2*(h+g)-h*c[i-1];c[i]=g/b;d[i]=(r-h*d[i-1])/b;}
  for(let i=n-2;i>0;i--)m[i]=d[i]-c[i]*m[i+1];
  return t=>{t=clamp(t,x[0],x[n-1]);let i=0;while(i<n-2&&t>x[i+1])i++;const h=x[i+1]-x[i],p=(x[i+1]-t)/h,q=1-p;return p*y[i]+q*y[i+1]+((p*p*p-p)*m[i]+(q*q*q-q)*m[i+1])*h*h/6;};};
 const cubs=k=>{const f=k[0].slice(1).map((_,j)=>cub(k,j+1));return t=>f.map(g=>g(t));};
 let c0=null;const u=n=>{c0??=HSHORT.at(HSHORT.now(N0));return HSHORT.at(n)-c0;};
 const on=n=>JOURNEY&&n>3700&&n<4215;
 // ---- where it is, seen from her: to the right, up, ahead (its middle)
 const REL=cubs([[-40,14,-31,-42],[0,14,-30,-14],[30,13.6,-28.6,9],[60,13,-25.5,20],[88,12.2,-19.6,24.5],[115,10.8,-12.6,24.5],[140,9.1,-6.8,20.5],[165,7.5,-3.3,13],[190,6.6,-2.0,4],[212,6.3,-1.8,-3],[234,6.3,-1.8,-6.6],[252,6.4,-1.8,-5],[272,6.8,-1.8,4.2],[292,7.6,-1.6,19],[312,8.8,-1.0,38],[340,11,3.0,74],[374,15,13,134]]);
 const PIT=cub([[-40,0],[30,0],[62,2],[88,5.2],[118,5.6],[150,2.9],[185,1.3],[240,1.2],[270,2.0],[310,4.2],[340,5.6],[374,5.4]]);
 // the roll: degrees a picture, builds up and dies out; the heading follows it, the path follows the heading
 const RR=t=>.20*glide5(238,292,t)*(1-glide5(306,368,t));
 let T=null;const tab=()=>{if(T)return T;const L=[],s=.5;let r=0,h=0,x=0,fl=.35,fv=0,fd=0,dv=0,fa=0;const y=t=>REL(t)[1];
  for(let t=-40;t<=END+20;t+=s){r+=RR(t)*s;h+=.026*r*s;x+=3.0*sin(rad(h))*s;
   // the wings: a slow spring that carries the load; lift when it climbs harder, the left and the right one apart when it rolls, and the rough air of the cloud
   const ay=y(t+2)-2*y(t)+y(t-2),lo=.62+13*ay+.012*r+.10*sstep(238,275,t),w=2*PI/34;fv+=((lo-fl)*w*w-2*.22*w*fv)*s;fl+=fv*s;const di=-2.6*RR(t);dv+=((di-fd)*w*w-2*.25*w*dv)*s;fd+=dv*s;fa+=(.128+.040*thr(t))*s;L.push([r,h,x,fl,fd,fa]);}
  return T=L;};
 const sim=t=>{const L=tab(),x=clamp((t+40)*2,0,L.length-1.001),i=floor(x);return L[i].map((v,j)=>mix(v,L[i+1][j],x-i));};
 // rough air: small, quick, in the cloud and in the turn
 const rough=t=>.9*glide5(78,105,t)*(1-glide5(150,200,t))+.55*glide5(268,300,t),
  flex=t=>{const q=sim(t),r=.035+.075*rough(t);return[q[3]+r*(sin(t*.93)+.6*sin(t*1.37+1)),q[4]+r*.7*sin(t*1.11+2)];};
 // the ailerons begin the roll and end it, a moment before it is seen; radians, back edge down: right, left
 const ail=t=>{const a=clamp(.75*RR(t+4)+3.2*(RR(t+6)-RR(t+2)),-.22,.22)+rough(t)*.02*sin(t*.41),b=.012*sin(t*.23);return[b-a,b+a];},wet=t=>glide5(84,100,t)*(1-.8*glide5(150,225,t));
 // ---- the eye against her course: to the right, down (-), lean; how far she is before it (its own axes, metres); how she lies against her course: turned to the right, nose up, lean
 const EYE=cubs([[0,4,-13,0],[40,10,-17,0],[70,16,-17.5,1],[100,21,-14,2],[130,24,-9,3],[160,25,-6.5,3],[195,28,-6,2],[225,31,-6.5,1],[250,29,-6,0],[280,22,-3.5,-1],[310,16,-2.5,-2],[340,13,-4,-1],[374,14,-9,0]]),
  HER=cubs([[0,-.35,-.40,-2.6],[45,-.9,-.45,-3.6],[85,-1.9,-.35,-5.2],[125,-2.5,-.45,-6.3],[165,-2.3,-.80,-6.6],[200,-1.9,-.95,-6.4],[235,-1.7,-.95,-6.2],[270,-1.7,-.75,-5.6],[305,-1.5,-.60,-4.6],[340,-1.0,-.50,-3.2],[374,-.6,-.42,-2.4]]),
  LIE=cubs([[0,0,2,0],[60,3,-2,-3],[90,-4,5,7],[120,-1,3,3],[160,5,-1,-6],[200,3,1,-2],[240,2,2,0],[280,4,3,-4],[320,5,2,-4],[374,2,0,0]]);
 const wt=t=>glide5(2,48,t)*(1-glide5(312,370,t));
 const yaw0=n=>{const w=HIGH.way(HSPD.k(n),HSPD.dp);return Math.atan2(w[0],-w[1]);};   // her course
 const plain=(w,F,a=.02,b=400)=>{const keep=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;const r=mkCam(w,[0,0,0],F,a,b);[CAMX,CAMO,SWING]=keep;return r;};
 const R3=w=>[...w.slice(0,12),0,0,0,1];
 const eye=n=>{const e=EYE(u(n));return M.mul(M.ry(-yaw0(n)-rad(e[0])),M.mul(M.rx(rad(e[1])),M.rz(-rad(e[2]))));};
 // she is shaken: a push of pressed air as the wing goes by under her, then the wake, hard, a moment after it has gone
 const HIT=300,shake=t=>{const a=.35*glide5(258,268,t)*Math.exp(-max(0,t-268)/14),x=t-HIT,b=x<=0?0:glide5(0,7,x)*Math.exp(-max(0,x-7)/24);return{r:rad(2.4*rough(t)*sin(t*.31)+a*9*sin((t-258)*.33)+b*(24*sin(x*.27)+7*sin(x*.61+1))),p:rad(b*11*sin(x*.33+.7)+a*4*sin((t-258)*.4)),x:.05*b*0+.26*b*sin(x*.21+.3),y:.05*a-.30*b*sin(x*.27)+.012*rough(t)*sin(t*.5)};};
 // her place and the way she lies in the axes of the eye with rotation w (metres)
 const own=(n,w)=>{const t=u(n),p=HER(t),l=LIE(t),s=shake(t),y=yaw0(n)+rad(l[0]),e=rad(l[1])+s.p,d=M.dir(M.invRigid(w),[sin(y)*cos(e),sin(e),-cos(y)*cos(e)]);
  return poseM({p:[p[0]+s.x+.02*noise1(t*.05),p[1]+s.y+.02*noise1(t*.06+7),p[2]],ypr:[Math.atan2(-d[0],-d[2]),Math.asin(clamp(d[1],-1,1)),-rad(l[2])+s.r]});};
 const rot=(a,b,k)=>unquat(slerp(quat(R3(a)),quat(R3(b)),k),[0,0,0]);
 const put=(m,cam,n)=>{const k=wt(u(n));if(k<=0)return m;const L=M.mul(M.invRigid(cam.w),m),w=cam.w.slice();w[12]=w[13]=w[14]=0;const O=own(n,w),q=rot(L,O,k);for(const i of[12,13,14])q[i]=mix(L[i],O[i],k);return M.mul(cam.w,q);};
 // its place in the axes of the sky, the eye in the middle
 const at=n=>{const t=u(n),q=REL(t),z=sim(t),h=HER(t),y=yaw0(n),E=V.mul(M.dir(eye(n),h),.5),r=M.dir(M.ry(-y),[q[0]+z[2],q[1],-q[2]]);
  return M.mul(M.tr(...V.add(E,r)),M.mul(M.ry(-y-rad(z[1])),M.mul(M.rx(rad(PIT(t))),M.rz(-rad(z[0])))));};
 // how much cloud still pours off it, steam where it comes through, thrust, vapour, rolls of the wake
 const pour=t=>glide5(96,118,t)*(1-glide5(136,206,t)),flap=t=>.8*glide5(268,302,t)*(1-glide5(330,362,t)),steam=t=>.6*glide5(76,100,t)*(1-glide5(124,170,t)),thr=t=>glide5(236,262,t)*(1-.45*glide5(300,350,t)),vap=t=>.25*glide5(120,150,t)*(1-glide5(170,205,t))+1.25*glide5(262,292,t),roll=t=>glide5(262,312,t),gone=t=>glide5(352,372,t);
 // the eye of the sky turned over to the one of this meeting
 const turn=(c,n)=>{const k=wt(u(n));return k<=0?c:plain(rot(c.w,eye(n),k),mix(c.F,1.30,k));};
 return{u,at,put,turn,sim,flex,on,REL,HIT,
  // plan of the airliner, seen from above: how far a place lies outside it (its own axes)
  PLAN:`float sdPl(vec2 p){p.x=abs(p.x);float f=length(vec2(p.x,max(abs(p.y)-13.6,0.)))-1.42,x=clamp(p.x,1.,15.2),a=-4.6+(x-1.1)*.70,c=x<5.3?mix(6.9,4.25,(x-1.1)/4.2):mix(4.25,1.35,(x-5.3)/9.7),w=max(a-p.y,p.y-a-c)*.82;
 if(p.x>15.2)w=length(vec2(p.x-15.2,max(w,0.)));float y=clamp(p.x,0.,5.6),b=10.3+.72*y,t=max(b-p.y,p.y-b-mix(3.3,1.25,y/5.6))*.82;if(p.x>5.6)t=length(vec2(p.x-5.6,max(t,0.)));return min(f,min(w,t));}`,
  // for the sheet of cloud (furrow() and calm() in 38q)
  calm(n){if(!on(n))return 0;const t=u(n);return glide5(4,34,t)*(1-glide5(205,290,t));},
  sheet(n){const z={uPl:[0,0,0,1],uPw:[0,1,0,0],uPy:-1.5};if(!on(n))return z;const t=u(n);if(t<=0||t>=END+6)return z;const m=at(n),y=-1.5*SC,dn=y-m[13],un=glide5(-9,-2,dn),l=Math.hypot(m[0],m[2]),bk=11*glide5(2,14,-dn);/* its shadow lies behind it, for the sun stands low ahead */
   return{uPl:[(m[12]+bk*m[8])/SC,(m[14]+bk*m[10])/SC,m[2]/l,m[0]/l],uPw:[glide5(4,40,t)*(1.05*un*Math.exp(-max(0,dn-6)/20)+.55*(1-un)*(1-glide5(300,350,t))),mix(3.5,10,clamp(dn/11))+4.5*glide5(3,14,-dn),.62*glide5(36,92,t)*(1-glide5(96,170,t)),.62*roll(t)*(1-glide5(340,374,t))],uPy:Math.min(m[13]/SC,-1.5)};},
  draw(n,cam,pc,L,t_){if(!on(n))return;const t=u(n);if(t<20||t>=372)return;const S=SCENES.S,H_=HIGH,c=plain(H_.cam(cam,n).w,H_.cam(cam,n).F,.12,60000),p=plain(H_.cam(pc,n-.36).w,H_.cam(pc,n-.36).F,.12,60000),m=at(n),q=at(n-.36),ev=H_.evening(n),
    U={...camU(c,p,t_),...L,uSun:azel(0,mix(16.2,8,ev))},g=gl;
   const fg=this.fg||=new RT(W>>2,H>>2,1,{});if(fg.w!==W>>2||fg.h!==H>>2)fg.alloc(W>>2,H>>2);g.disable(g.BLEND);g.disable(g.DEPTH_TEST);g.disable(g.CULL_FACE);fg.bind([0,0,0,0]);
   fsq(this.pf||=new Prog('pwnear',FS_PWNEAR),{uL:H_.rD.tex[0],uZ:H_.rC.tex[1],uSc:SC*.87/* it must be well above the cloud before it is seen: through the skin it only darkens it */,uGone:gone(t)});S.rt.bind();
   PLANE.draw(n,U,m,{q,flex:flex(t),flq:flex(t-.36),fan:[sim(t)[5],sim(t-.36)[5]],ail:[...ail(t),...ail(t-.36)],wet:wet(t),thr:thr(t),vap:vap(t),go:[.9*glide5(262,300,t),1],cam:c,fg:fg.tex[0]});g.disable(g.BLEND);
   this.cloud(n,t,U,m,q,flex(t),fg);g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.depthMask(true);},
  // the cloud that pours off it, the steam at the place where it comes through, the rolls of its wake: marched at half size, laid over it
  cloud(n,t,U,m,q,fl,fg){const A=pour(t),D=flap(t),B=steam(t),C=roll(t)*(1-gone(t));if(A+B+C+D<=.002)return;const S=SCENES.S,g=gl,r=this.rt||=new RT(W>>1,H>>1,2,{});if(r.w!==W>>1||r.h!==H>>1)r.alloc(W>>1,H>>1);const s=S.rt.resolve();
   g.disable(g.BLEND);g.disable(g.DEPTH_TEST);r.bind([0,0,0,0]);const pr=[...V.sub([q[12],q[13],q[14]],[m[12],m[13],m[14]])];
   fsq(this.pc||=new Prog('pwcloud',FS_PWCLOUD),{...U,uNoise:NOISE3,uV:s.tex[1],uI:M.invRigid(m),uM:m,uK:[A,B,C,t],uW:D,uYs:-1.5*SC,uFl:fl,uFg:fg.tex[0],uMv:pr,uSeed:floor(n)%64});
   S.rt.bind();blendPre();fsq(this.pu||=new Prog('pwput',FS_PWPUT),{uC:r.tex[0],uV:r.tex[1]});},
  // how hard the air pulls at dress, hair and cat
  gust:t=>clamp(.35*rough(t)+.45*glide5(246,266,t)*(1-glide5(280,298,t))+(t<HIT?0:glide5(HIT,HIT+7,t)*Math.exp(-max(0,t-HIT-7)/26)),0,1),
  // what she and the cat look at: the windows beside her, the engine, then all of it as it goes away
  look:t=>glide5(70,100,t)*(1-glide5(338,366,t)),
  aim(n,cam,m){const t=u(n),P=at(n),z=M.pt(M.invRigid(P),V.mul(M.dir(eye(n),HER(t)),.5))[2],k=glide5(150,185,t)*(1-glide5(238,268,t)),a=M.pt(P,[-1.4*k,.3*k,mix(-2,clamp(z-4,-13,9),k)]);return M.pt(M.invRigid(m),V.add([cam.w[12],cam.w[13],cam.w[14]],V.mul(a,2)));}};})();
const FS_PWNEAR=`in vec2 uv;uniform sampler2D uL,uZ;uniform float uSc,uGone;layout(location=0)out vec4 o;void main(){float n=0.,w=1e-4;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec4 c=textureLod(uZ,uv+vec2(i,j)*vec2(.003,.0055),0.);if(c.a>.01){n+=c.a*c.a/max(c.z,.02);w+=c.a;}}
 vec4 q=vec4(n/w/uSc,clamp(texture(uL,uv).a,0.,1.),0.,1.);o=uGone>0.?vec4(mix(q.x,1.,step(.5,uGone)*0.+smoothstep(0.,.02,uGone)*step(q.y,uGone)),max(q.y,uGone),0.,1.):q;}`;
const FS_PWPUT=`in vec2 uv;uniform sampler2D uC,uV;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;void main(){vec2 p=.8/vec2(textureSize(uC,0));vec4 c=vec4(0.),v=vec4(0.);for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1)*2.-1.;c+=textureLod(uC,uv+o*p,0.);v+=textureLod(uV,uv+o*p,0.);}c*=.25;v*=.25;if(c.a<.002)discard;oC=c;oV=v;}`;
const FS_PWCLOUD=G_NOISE+G_CAM+`in vec2 uv;uniform sampler3D uNoise;uniform sampler2D uV,uFg;uniform mat4 uI,uM;uniform vec4 uK;uniform vec2 uFl;uniform vec3 uMv,uSun,uSunC,uSky,uHor,uGnd;uniform float uYs,uSeed,uW;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
${'${PLAN}'}
float wyp(float x){float s=clamp((x-1.6)/13.6,0.,1.2);return -.80+.095*(x-1.1)+.0052*(x-1.1)*(x-1.1)+s*s*uFl.x;}
// how much cloud there can be at a place: x pours off, y steam at the surface, z rolls
vec3 env(vec3 p,float yw){float x=abs(p.x),e=0.,b=0.,r=0.;
 if(uK.x+uW>0.){float wet=clamp(uK.x*1.9-.6*(1.-smoothstep(-15.,16.,p.z)),0.,1.2);
  if(wet+uW>0.){// round the hull: a skin that grows thicker backwards, more of it down the sides, a train behind the tail
   float cy=p.z>4.6?1.12*pow(clamp((p.z-4.6)/10.4,0.,1.),1.9):0.,R=1.42*(1.-.9*pow(clamp((p.z-4.6)/10.4,0.,1.),1.75)),d=length(p.xy-vec2(0.,cy))-R,th=.30+.05*(p.z+15.)+.05*max(p.z-15.,0.);
   e=max(e,smoothstep(th,0.,d)*smoothstep(-15.4,-13.5,p.z)*exp(-max(p.z-15.,0.)/16.)*mix(.75,1.,smoothstep(1.,-1.4,p.y))*wet);
   // over the wings, then torn off behind them and sinking
   if(x>1.2&&x<16.5){float a=-4.6+(x-1.1)*.70,c=x<5.3?mix(6.9,4.25,(x-1.1)/4.2):mix(4.25,1.35,(x-5.3)/9.7),z=p.z-a,q=max(z-c,0.),h=p.y-wyp(x)-.25-.05*z+.028*q*q/(1.+.06*q)*1.,w=.42+.10*min(z,c)+.16*q;if(z>-.6)e=max(e,(wet*mix(.80,1.05,smoothstep(0.,1.5,q))+uW*smoothstep(c*.55,c,z))*exp(-h*h/(w*w))*smoothstep(-.6,.8,z)*exp(-q/11.)*smoothstep(16.5,14.5,x));}
   if(x<6.2&&p.z>9.8){float z=p.z-10.3-.72*x,q=max(z-2.4,0.),h=p.y-.86-.10*x-.2+.02*q*q/(1.+.06*q),w=.32+.10*z+.05*q;if(z>-.4)e=max(e,.9*wet*exp(-h*h/(w*w))*smoothstep(-.4,.6,z)*exp(-q/9.));
    float g=p.z-8.4-.8*(p.y-1.);if(p.y>1.&&p.y<8.6&&g>-.4)e=max(e,.85*wet*exp(-x*x/pow(.22+.09*g,2.))*smoothstep(-.4,.8,g)*exp(-max(g-3.,0.)/7.));}}}
 if(uK.y>0.){float s=sdPl(p.xz),h=yw-uYs;b=uK.y*smoothstep(6.5,-1.,s)*smoothstep(-6.,-1.,h)*smoothstep(8.5+.12*max(p.z,0.),.5,h);}
 if(uK.z>0.&&p.z>5.){float z=p.z-6.,cx=15.-.022*z,cy=1.7-.075*z,rr=.8+.050*z;vec2 q=(vec2(x-cx,p.y-cy))/rr;float o=length(q);if(o<1.6){float a=atan(q.y,q.x),sp=.5+.5*cos(a*2.+7.*o-.16*z);r=1.5*uK.z*exp(-o*o*1.5)*mix(.25,1.,sp*sp)*smoothstep(0.,7.,z)*exp(-z/190.);}}
 return vec3(e,b,r);}
float ns(vec3 p,float lod){// the cloud is drawn out along the way and stays behind it slowly
 vec3 q=vec3(p.x*.085,p.y*.085,p.z*.032-uK.w*.0125);return textureLod(uNoise,q,lod).b*.50+textureLod(uNoise,q*2.7+.31,lod).b*.32+textureLod(uNoise,q*6.3+.77,lod+.5).b*.18;}
void main(){vec3 d=camRay(uv),o=(uI*vec4(0.,0.,0.,1.)).xyz,e=mat3(uI)*d;vec4 zz=textureLod(uV,uv,0.);float zm=zz.z>0.?zz.z/max(zz.a,.01):1e5;
 vec3 lo=vec3(-21.,min(-9.,uYs-uM[3].y-4.),-17.),hi=vec3(21.,10.,mix(44.,190.,step(.001,uK.z)));vec3 a=(lo-o)/e,b=(hi-o)/e,mn=min(a,b),mx=max(a,b);float t0=max(max(mn.x,mn.y),max(mn.z,.6)),t1=min(min(mx.x,mx.y),min(mx.z,zm));if(t1<=t0)discard;
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+uSeed*5.588,vec2(.06711056,.00583715)))),t=t0+.4*j,T=1.,dd=0.,mu=max(dot(d,uSun),0.);vec3 C=vec3(0.),su=mat3(uI)*uSun;vec2 fg=textureLod(uFg,uv,0.).xy;   // nearer clouds hide it too
 vec3 lit=uSunC*vec3(.27,.185,.215)*(1.+pow(mu,5.)),dk=uHor*vec3(.44,.35,.41);
 for(int i=0;i<70;i++){if(t>=t1||T<.03)break;vec3 p=o+e*t;float yw=t*d.y;vec3 v=env(p,yw);v.xz*=1.-fg.y*smoothstep(.75,1.25,t*fg.x);float m=max(v.x,max(v.y,v.z)),st=max(.42,t*.022)*(1.+.9*step(.001,uK.z));if(m<.02){t+=st*1.7;continue;}
  float lod=clamp(log2(t*.02)+1.,0.,4.),n=ns(p,lod),k=smoothstep(0.,.17,n-.75+(v.z>max(v.x,v.y)?.48:v.x>v.y?.42:.31)*m);
  if(k>0.){float n2=ns(p+su*1.1,lod),al=1.-exp(-k*st*(v.y>v.x?.55:.75)*smoothstep(.5,5.,t));C+=T*al*mix(dk,lit,clamp(.62+(n-n2)*4.2-.35*k*(1.-m)-(v.y>v.x?.12:0.),0.,1.));dd+=T*al*t;T*=1.-al;}
  t+=st;}
 float al=1.-T;if(al<.004)discard;dd/=al;vec3 w=d*dd;oC=vec4(C,al);oV=vec4(velOf(w,uMv),dd,1.)*al;}`.replace('${PLAN}',()=>PWAY.PLAN);
// ---- the eye, she, the cat
{const cam=HIGH.cam;HIGH.cam=function(c,n){const r=cam.call(this,c,n);return PWAY.on(n)?PWAY.turn(r,n):r;};
 const act=(it,n)=>{it.m=PWAY.put(it.m,it.cam,n);const k=.92*PWAY.look(PWAY.u(n));if(it.pm)it.pm=PWAY.put(it.pm,it.pcam||it.cam,n-.36);
   if(k>0){const T=PWAY.aim(n,it.cam,it.m);it.P={...it.P,...lookAt(it.P,T,k,1.15)};it.P0=it.P;it.pway=n;it.pwayT=T;}
   const b=PWAY.gust(PWAY.u(n));if(b>0&&it.u){const w=it.u.uWind==null?1:it.u.uWind,q=it.u.uSkirt||[0,0];it.u={...it.u,uWind:w*(1+1.3*b),uSkirt:[q[0]+.04*b*(1+.35*sin(n*.5)),q[1]]};}return it;},
  jr=journeyRider,S=SCENES.S,item=S.item;
 // as in 68l: while one shot passes into the next her place comes through journeyRider(), afterwards from the world S itself
 journeyRider=function(it){const n=JNOW,go=JX&&!it.jx&&!JX.peek&&PWAY.on(n);jr(it);if(go&&it.m)act(it,n);};
 S.item=function(...a){const it=item.apply(this,a);return !JX&&PWAY.on(JNOW)?act(it,JNOW):it;};
 CATACT.push((mv,g,it)=>{if(!it||it.pway==null)return mv;const n=it.pway,t=PWAY.u(n),k=PWAY.look(t),d=.85*PWAY.gust(t),s=t/FPS,o={...mv};if(k>0){const L=catLook(it.P,it.pwayT,1);for(const i of['hy','hp','ex'])o[i]=mix(mv[i],L[i],k);}
  if(d>0){o.cr=mix(mv.cr,.95,d);o.eR=mix(mv.eR,.95+.10*sin(s*23),d);o.eL=mix(mv.eL,.95+.10*sin(s*21+1),d);o.hp=mix(o.hp,.2,d);}return o;});}
