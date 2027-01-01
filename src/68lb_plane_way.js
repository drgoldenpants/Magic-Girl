// ---------- the one flight, above the clouds: the great airliner comes up out of the cloud beside her (film pictures 3030-3400) ----------
// One meeting without a cut, over the open sea and among the clouds that stand there anyway. It flies unseen in the long bank of cloud at her right (it comes into the picture behind it), pushes its nose out of the side of the bank (3104), the last tower of the bank sweeps over it once more (3111), then it is out over the sea, thin threads of cloud trailing off its wings and tail. It is solid in every picture; only clouds that are really nearer hide it.
// She flies on over its wing, along its windows to its nose. Then it opens up and draws ahead; she drops in behind its wing beside the engine, it leans into a wide turn, vapour on wing tips and flaps, grows small in the evening haze and is hidden at last by the cloud she dives into;
// behind it its wake winds the closed cloud into two rolls and shakes her. The eye is that of the flight, turned a little towards it for a while.
// All of it is a function of the film picture. u: pictures since film picture 3030. Lengths of the airliner in units of 2 m, of her in metres. It is heavy: every curve here goes through its points without a corner
// in speed or in acceleration, the roll builds up and dies out slowly, the nose turns first and the path follows, the wings bend under the load and swing after.
const PWAY=(()=>{
 const N0=3629,END=400,SC=13;   // SC: units of the airliner in one unit of the sky in 38q_high_sky.js
 // a curve through points [u, value...] whose acceleration has no jumps (natural cubic spline), value j
 const cub=(k,j=1)=>{const n=k.length,x=k.map(q=>q[0]),y=k.map(q=>q[j]),a=[],m=new Array(n).fill(0),c=[0],d=[0];for(let i=1;i<n-1;i++){const h=x[i]-x[i-1],g=x[i+1]-x[i],r=6*((y[i+1]-y[i])/g-(y[i]-y[i-1])/h),b=2*(h+g)-h*c[i-1];c[i]=g/b;d[i]=(r-h*d[i-1])/b;}
  for(let i=n-2;i>0;i--)m[i]=d[i]-c[i]*m[i+1];
  return t=>{t=clamp(t,x[0],x[n-1]);let i=0;while(i<n-2&&t>x[i+1])i++;const h=x[i+1]-x[i],p=(x[i+1]-t)/h,q=1-p;return p*y[i]+q*y[i+1]+((p*p*p-p)*m[i]+(q*q*q-q)*m[i+1])*h*h/6;};};
 const cubs=k=>{const f=k[0].slice(1).map((_,j)=>cub(k,j+1));return t=>f.map(g=>g(t));};
 let c0=null;const u=n=>{c0??=HSHORT.at(HSHORT.now(N0));return HSHORT.at(n)-c0;};
 const on=n=>JOURNEY&&n>3700&&n<4224;
 // ---- where it is, seen from her: to the right, up, ahead (its middle)
 // wish of the owner: after her flight over its wing it falls back, rises behind her, and then all of it slides over her head, nose, belly, engines, wings, tail, and draws away ahead
 const FIRST=[[20,440,-54,135],[44,221,-43.6,106],[56,116,-37.7,91],[68,66,-31.9,73.5],[80,38.6,-26.6,58],[92,26,-21.3,45.4],[104,20.4,-16.6,37],[115,17.8,-13,32],[140,12.2,-7.2,21],[165,9,-3.9,12.6],[185,7.4,-2.6,6]],
  OVER=[[199,7,-2.1,.4],[210,7.1,-1.9,-5.6],[219,6.9,-.8,-12.2],[228,4.9,2,-16.9],[236,2.3,4.3,-17.4],[243,1,5.1,-14.4],[250,.6,5.2,-10],[258,.5,5.2,-5],[266,.5,5,0],[274,.6,5,5],[282,.7,4.9,10.2],[290,1,5,16],[299,1.6,5.3,24],[310,2.8,5.8,37.5],[322,4.9,6.7,58.5],[334,7.6,7.7,87],[348,10.7,8.8,131],[362,13.8,10,187],[380,17.5,11.2,273],[402,22,12.5,393],[430,27,14,560]];
 const REL=NEWWAY?cubs([...FIRST,...OVER]):cubs([[20,440,-54,135],[44,221,-43.6,106],[56,116,-37.7,91],[68,66,-31.9,73.5],[80,38.6,-26.6,58],[92,26,-21.3,45.4],[104,20.4,-16.6,37],[115,17.8,-13,32],[140,12.2,-7.2,21],[165,9,-3.9,12.6],[190,7.2,-2.4,5],[212,6.9,-2,-.5],[235,7,-1.9,-3.2],[255,7.4,-1.9,-1.5],[270,8,-2.15,3.2],[282,8.6,-1.5,7.4],[296,9.1,.1,13.5],[312,9.8,1.8,26],[340,12,5,64],[358,13.5,7.6,102],[374,15.5,9.6,158],[390,18,11,240],[410,22,12.5,380],[430,27,14,560]]);
 const PIT=cub([[-40,3],[0,5],[60,6.4],[100,6.2],[140,3.6],[180,1.6],[240,1.2],[270,2.0],[310,4.2],[340,5.6],[374,5.4]]);
 // the roll: degrees a picture, builds up and dies out; the heading follows it, the path follows the heading
 const LATE=NEWWAY?32:0,RR=t=>.21*glide5(256+LATE,306+LATE,t)*(1-glide5(312+LATE,368+LATE,t));
 let T=null;const tab=()=>{if(T)return T;const L=[],s=.5;let r=0,h=0,x=0,fl=.35,fv=0,fd=0,dv=0,fa=0;const y=t=>REL(t)[1];
  for(let t=-40;t<=END+20;t+=s){r+=RR(t)*s;h+=.026*r*s;x+=3.0*sin(rad(h))*s;
   // the wings: a slow spring that carries the load; lift when it climbs harder, the left and the right one apart when it rolls, and the rough air of the cloud
   const ay=y(t+2)-2*y(t)+y(t-2),lo=.62+13*ay+.012*r+.10*sstep(238,275,t),w=2*PI/34;fv+=((lo-fl)*w*w-2*.22*w*fv)*s;fl+=fv*s;const di=-2.6*RR(t);dv+=((di-fd)*w*w-2*.25*w*dv)*s;fd+=dv*s;fa+=(.128+.040*thr(t))*s;L.push([r,h,x,fl,fd,fa]);}
  return T=L;};
 const sim=t=>{const L=tab(),x=clamp((t+40)*2,0,L.length-1.001),i=floor(x);return L[i].map((v,j)=>mix(v,L[i+1][j],x-i));};
 // ---- the rough air round it (wish of the owner): beside its hull and over its wing the air tumbles. AIRY(t): how much of that reaches her, 0..1; SPAN(t): how much its wings work in it.
 // Everything is a sum of slow swings under gusts that swell and die, and a few short pockets: smooth in speed, a pure function of the picture
 const AIRY=t=>NEWWAY?glide5(126,162,t)*(1+.45*glide5(222,250,t))*(1-glide5(296,348,t)):0,SPAN=t=>NEWWAY?glide5(100,140,t)*(1-.4*glide5(258,280,t))*(1-.3*glide5(310,360,t)):0,
  swell=(t,k)=>.62+.38*sin(t*.083+k*2.1)*sin(t*.137+k),POCK=[[150,-.7,-1],[178,1,1],[203,-.8,-1.1],[229,.9,1],[252,-1,-.8],[276,.9,1]],
  pock=(t,j)=>POCK.reduce((a,p)=>{const x=(t-p[0])/6;return x<=0?a:a+p[j]*x*x*Math.exp(2-2*x);},0),
  // the wing beats up and down as one and, less, one side against the other; its tip shivers a little on top of that
  beat=t=>{const k=.40*SPAN(t);return k<=0?[0,0]:[k*(.78*swell(t,1)*sin(t*.35+.4)+.24*swell(t,4)*sin(t*.71+1.9)+.07*sin(t*1.33)-.40*pock(t,2)),k*(.32*swell(t,2)*sin(t*.31+2.2)+.12*sin(t*.83+.5))];},
  sway=t=>{const k=.55*SPAN(t);return[k*(1.1*sin(t*.171)+.55*swell(t,3)*sin(t*.35+1)),k*.10*sin(t*.23+.8)];},   // the hull with it: a little roll (degrees), a little up and down
  toss=t=>{const k=.58*AIRY(t);if(k<=0)return null;const a=swell(t,5),b=swell(t,7),P=pock(t,1),D=pock(t,2);
   return{r:k*rad(15*a*sin(t*.29+.6)+5*b*sin(t*.61+2)+15*P),p:k*rad(6.5*b*sin(t*.35+1.4)+2*sin(t*.73)-8*D),h:k*rad(5*a*sin(t*.25+2.7)+6*P),x:k*(.115*a*sin(t*.27+1.1)+.032*b*sin(t*.57)+.12*P),y:k*(.095*b*sin(t*.33+.2)+.026*a*sin(t*.69+1)-.17*D)};};
 // rough air: small, quick, in the cloud and in the turn
 const rough=t=>.9*glide5(66,86,t)*(1-glide5(120,180,t))+.55*glide5(268,300,t),
  flex=t=>{const q=sim(t),r=.035+.075*rough(t),e=beat(t);return[q[3]+e[0]+r*(sin(t*.93)+.6*sin(t*1.37+1)),q[4]+e[1]+r*.7*sin(t*1.11+2)];};
 // the ailerons begin the roll and end it, a moment before it is seen; radians, back edge down: right, left
 const ail=t=>{const a=clamp(.75*RR(t+4)+3.2*(RR(t+6)-RR(t+2)),-.11,.11)+(rough(t)*.01+SPAN(t)*.022)*sin(t*.41),b=.012*sin(t*.23);return[b-a,b+a];},wet=t=>glide5(66,84,t)*(1-.85*glide5(140,215,t));
 // ---- how far the eye turns away from the one of the flight: to the right, up, lean (degrees); how far she makes room to the left (metres)
 const EYE=cubs([[0,0,0,0],[90,2,-1,0],[140,6,-1,0],[180,12,0,0],[225,15,0,1],[255,14,0,1],[285,9,2,0],[315,3,1,0],[345,0,0,0],[374,0,0,0]]),
  ROOM=t=>.75*glide5(105,185,t)*(1-glide5(228,268,t));
 const wt=t=>glide5(2,48,t)*(1-glide5(312,366,t));
 const yaw0=n=>{const w=HIGH.way(HSPD.k(n),HSPD.dp);return Math.atan2(w[0],-w[1]);};   // her course
 const plain=(w,F,a=.02,b=400)=>{const keep=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;const r=mkCam(w,[0,0,0],F,a,b);[CAMX,CAMO,SWING]=keep;return r;};
 const R3=w=>[...w.slice(0,12),0,0,0,1];
 // she is shaken: a push of pressed air as the wing goes by under her, then the wake, hard, a moment after it has gone
 const HIT=300,shake=t=>{const a=NEWWAY?-.5*glide5(252,267,t)*Math.exp(-max(0,t-267)/12):.35*glide5(258,268,t)*Math.exp(-max(0,t-268)/14),x=t-HIT,b=x<=0?0:glide5(0,7,x)*Math.exp(-max(0,x-7)/24);return{r:rad(2.4*rough(t)*sin(t*.31)+a*9*sin((t-258)*.33)+b*(24*sin(x*.27)+7*sin(x*.61+1))),p:rad(b*11*sin(x*.33+.7)+a*4*sin((t-258)*.4)),x:.05*b*0+.26*b*sin(x*.21+.3),y:.05*a-.21*b*sin(x*.27)+.012*rough(t)*sin(t*.5)};};
 // her place is the one of the flight; she makes room, is shaken, and keeps to her course while the eye turns
 const put=(m,cam,n)=>{const t=u(n),k=wt(t);if(k<=0)return m;const L=M.mul(M.invRigid(cam.w),m),s=shake(t),o=toss(t),x=L[12],y=L[13],z=L[14];L[12]=L[13]=L[14]=0;if(o){s.r+=o.r;s.p+=o.p;s.x+=o.x;s.y+=o.y;}const q=M.mul(M.ry(k*(rad(.8*EYE(t)[0])+(o?o.h:0))),M.mul(L,M.mul(M.rx(k*s.p),M.rz(k*s.r))));q[12]=x+k*(s.x-ROOM(t));q[13]=y+k*s.y;q[14]=z;return M.mul(cam.w,q);};
 // its place in the axes of the sky, the eye in the middle
 const her=n=>M.dir(M.ry(-yaw0(n)),[-.1,-.2,-1.1]);
 // while it closes in on her its nose points to her side, and it leans over to the other one to end that, slowly
 const slip=t=>Math.atan((REL(t+3)[0]-REL(t-3)[0])/27)*.85*(1-glide5(165,205,t)),lean=t=>7*glide5(44,96,t)*(1-glide5(112,186,t))+6*glide5(52,86,t)*(1-glide5(92,142,t));
 const at=n=>{const t=u(n),q=REL(t),z=sim(t),y=yaw0(n),E=her(n),w=sway(t),r=M.dir(M.ry(-y),[q[0]+z[2],q[1]+w[1],-q[2]]);
  return M.mul(M.tr(...V.add(E,r)),M.mul(M.ry(-y-rad(z[1])-slip(t)),M.mul(M.rx(rad(PIT(t))),M.rz(-rad(z[0]+lean(t)+w[0])))));};
 // the trails lie where it flew, not where its nose points: the same place and lean, but turned along its way through the air
 const along=n=>{const t=u(n),a=REL(t+1),b=REL(t-1),z=sim(t),m=at(n),vx=(a[0]-b[0]+sim(t+1)[2]-sim(t-1)[2])/2,vz=(a[2]-b[2])/2,r=M.mul(M.ry(-yaw0(n)-Math.atan(vx/(27+vz))),M.mul(M.rx(rad(PIT(t))),M.rz(-rad(z[0]+lean(t)))));return M.mul(M.tr(m[12],m[13],m[14]),r);};
 // how much cloud still pours off it, steam where it comes through, thrust, vapour, rolls of the wake
 const pour=t=>glide5(68,78,t)*(1-glide5(86,128,t)),flap=t=>.8*glide5(268+LATE,302+LATE,t)*(1-glide5(330+LATE*.6,362+LATE*.4,t)),thr=t=>glide5(250,276,t)*(1-.45*glide5(300,350,t)),vap=t=>1.25*glide5(262+LATE,292+LATE,t),roll=t=>glide5(262+LATE,312+LATE*.6,t),
  // how far the eye is raised to see it pass overhead
  over=t=>NEWWAY?glide5(210,240,t)*(1-glide5(276,312,t)):0;
 // the eye of the sky turned over to the one of this meeting
 const turn=(c,n)=>{const k=wt(u(n));if(k<=0)return c;const e=[...EYE(u(n))],o=toss(u(n));if(o){e[1]+=3*o.p;e[2]+=2.5*o.r;}return plain(M.mul(M.ry(-rad(k*e[0])),M.mul(R3(c.w),M.mul(M.rx(rad(k*e[1])),M.rz(-rad(k*e[2]))))),c.F);};
 return{u,at,put,turn,sim,flex,on,REL,HIT,AIRY,over,
  // plan of the airliner, seen from above: how far a place lies outside it (its own axes)
  PLAN:`float sdPl(vec2 p){p.x=abs(p.x);float f=length(vec2(p.x,max(abs(p.y)-13.6,0.)))-1.42,x=clamp(p.x,1.,15.2),a=-4.6+(x-1.1)*.70,c=x<5.3?mix(6.9,4.25,(x-1.1)/4.2):mix(4.25,1.35,(x-5.3)/9.7),w=max(a-p.y,p.y-a-c)*.82;
 if(p.x>15.2)w=length(vec2(p.x-15.2,max(w,0.)));float y=clamp(p.x,0.,5.6),b=10.3+.72*y,t=max(b-p.y,p.y-b-mix(3.3,1.25,y/5.6))*.82;if(p.x>5.6)t=length(vec2(p.x-5.6,max(t,0.)));return min(f,min(w,t));}`,
  // for the closed sheet of cloud (furrow() and hull() in 38q): its shadow lies behind it, for the sun stands low ahead
  sheet(n){const z={uPl:[0,0,0,1],uPw:[0,1,0,0],uPy:-1.5};if(!on(n))return z;const t=u(n);if(t<=200||t>=END+6)return z;const m=at(n),l=Math.hypot(m[0],m[2]),bk=11;
   return{uPl:[(m[12]+bk*m[8])/SC,(m[14]+bk*m[10])/SC,m[2]/l,m[0]/l],uPw:[.5*glide5(215,255,t)*(1-glide5(300,350,t)),8,0,.62*roll(t)*(1-glide5(340,374,t))],uPy:-1.5};},
  draw(n,cam,pc,L,t_){if(!on(n))return;const t=u(n);if(t<46)return;const S=SCENES.S,H_=HIGH,c=plain(H_.cam(cam,n).w,H_.cam(cam,n).F,.12,60000),p=plain(H_.cam(pc,n-.36).w,H_.cam(pc,n-.36).F,.12,60000),m=at(n),q=at(n-.36),ev=H_.evening(n),
    U={...camU(c,p,t_),...L,uSun:azel(0,mix(16.2,8,ev))},g=gl;
   const fg=this.fg||=new RT(W>>1,H>>1,1,{});if(fg.w!==W>>1||fg.h!==H>>1)fg.alloc(W>>1,H>>1);g.disable(g.BLEND);g.disable(g.DEPTH_TEST);g.disable(g.CULL_FACE);fg.bind([0,0,0,0]);
   fsq(this.pf||=new Prog('pwnear',FS_PWNEAR),{uL:H_.rD.tex[0],uZ:H_.rC.tex[1],uSc:SC});S.rt.bind();
   // as it goes away its engine stands still in the picture while its fin sweeps through it: the motion blur of its middle then holds for all of it, or the engine alone is sharp
   const s2=(v,a)=>{const e=[0,1,3].map(i=>v[i]*a[12]+v[4+i]*a[13]+v[8+i]*a[14]+v[12+i]);return[e[0]/e[2],e[1]/e[2]];},one=NEWWAY?glide5(288,302,t):glide5(298,314,t),vm=one>0?[...V.mul(V.sub([...s2(U.uVP,m),0],[...s2(U.uPVP,q),0]),.5).slice(0,2),one]:null;
   PLANE.draw(n,U,m,{vm,q,tm:along(n),flex:flex(t),flq:flex(t-.36),fan:[sim(t)[5],sim(t-.36)[5]],ail:[...ail(t),...ail(t-.36)],wet:wet(t),bank:1-glide5(82,108,t),thr:thr(t),vap:vap(t),go:[.9*glide5(262,300,t),1],cam:c,fg:fg.tex[0]});g.disable(g.BLEND);
   this.cloud(n,t,U,m,q,flex(t),fg);g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.depthMask(true);},
  // the cloud that pours off it, the steam at the place where it comes through, the rolls of its wake: marched at half size, laid over it
  cloud(n,t,U,m,q,fl,fg){const A=pour(t),D=flap(t),B=0,C=roll(t)*(1-glide5(338,362,t));/* the turn is over, the wings carry less: the air in the rolls is no longer wrung out */if(A+B+C+D<=.002)return;const S=SCENES.S,g=gl,r=this.rt||=new RT(W>>1,H>>1,2,{});if(r.w!==W>>1||r.h!==H>>1)r.alloc(W>>1,H>>1);const s=S.rt.resolve();
   g.disable(g.BLEND);g.disable(g.DEPTH_TEST);r.bind([0,0,0,0]);const pr=[...V.sub([q[12],q[13],q[14]],[m[12],m[13],m[14]])];
   fsq(this.pc||=new Prog('pwcloud',FS_PWCLOUD),{...U,uNoise:NOISE3,uV:s.tex[1],uI:M.invRigid(m),uM:m,uK:[A,B,C,t],uW:D,uYs:-1.5*SC,uFl:fl,uFg:fg.tex[0],uMv:pr,uSeed:floor(n)%64});
   S.rt.bind();blendPre();fsq(this.pu||=new Prog('pwput',FS_PWPUT),{uC:r.tex[0],uV:r.tex[1]});},
  // how hard the air pulls at dress, hair and cat
  gust:t=>clamp(.35*rough(t)+.40*min(1.2,AIRY(t))*swell(t,5)+.45*glide5(246,266,t)*(1-glide5(280,298,t))+(t<HIT?0:glide5(HIT,HIT+7,t)*Math.exp(-max(0,t-HIT-7)/26)),0,1),
  // what she and the cat look at: the windows beside her, the engine, then all of it as it goes away
  look:t=>glide5(68,98,t)*(1-(NEWWAY?glide5(203,222,t):glide5(338,366,t))),
  aim(n,cam,m){const t=u(n),P=at(n),z=M.pt(M.invRigid(P),her(n))[2],k=glide5(150,185,t)*(1-glide5(238,268,t)),a=M.pt(P,[-1.4*k,.3*k,mix(-2,clamp(z-4,-13,9),k)]);return M.pt(M.invRigid(m),M.pt(cam.w,V.mul(M.dir(M.invRigid(HIGH.cam(cam,n).w),a),2)));}};})();
const FS_PWNEAR=`in vec2 uv;uniform sampler2D uL,uZ;uniform float uSc;layout(location=0)out vec4 o;void main(){float n=0.,w=1e-4;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec4 c=textureLod(uZ,uv+vec2(i,j)*vec2(.0016,.0028),0.);if(c.a>.01){n+=c.a*c.a/max(c.z,.02);w+=c.a;}}
 o=vec4(n/w/uSc,clamp(texture(uL,uv).a,0.,1.),0.,1.);}`;
const FS_PWPUT=`in vec2 uv;uniform sampler2D uC,uV;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;void main(){vec2 p=1.1/vec2(textureSize(uC,0));vec4 c=vec4(0.),v=vec4(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){float g=(i==0?.5:.25)*(j==0?.5:.25);vec2 o=vec2(i,j)*p;c+=g*textureLod(uC,uv+o,0.);v+=g*textureLod(uV,uv+o,0.);}if(c.a<.002)discard;oC=c;oV=v;}`;
const FS_PWCLOUD=G_NOISE+G_CAM+`in vec2 uv;uniform sampler3D uNoise;uniform sampler2D uV,uFg;uniform mat4 uI,uM;uniform vec4 uK;uniform vec2 uFl;uniform vec3 uMv,uSun,uSunC,uSky,uHor,uGnd;uniform float uYs,uSeed,uW;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
${'${PLAN}'}
float wyp(float x){float s=clamp((x-1.6)/13.6,0.,1.2);return -.80+.095*(x-1.1)+.0052*(x-1.1)*(x-1.1)+s*s*uFl.x;}
// how much cloud there can be at a place: x vapour of the flaps, y steam at the surface, z rolls, w what is left of the cloud it came out of
vec4 env(vec3 p,float yw){float x=abs(p.x),e=0.,b=0.,r=0.,g=0.;
 if(uK.x+uW>0.){
  // it leaves the wings at their back edge as a thin sheet, sinks a little and dissolves; the wings themselves stay clear
  if(x>1.2&&x<16.5){float a=-4.6+(x-1.1)*.70,c=x<5.3?mix(6.9,4.25,(x-1.1)/4.2):mix(4.25,1.35,(x-5.3)/9.7),z=p.z-a,q=max(z-c,0.),h=p.y-wyp(x)-.25-.05*z+.028*q*q/(1.+.06*q)*1.;
   if(z>-.6&&uW>0.){float w=.42+.10*min(z,c)+.16*q;e=uW*smoothstep(c*.55,c,z)*exp(-h*h/(w*w))*exp(-q/11.)*smoothstep(16.5,14.5,x);}
   if(uK.x>0.&&z>c-1.2){float w=.26+.085*q;h+=.10;g=uK.x*smoothstep(-1.2,.9,z-c)*exp(-h*h/(w*w))*exp(-q/5.)*smoothstep(16.3,13.5,x);}}
  // so do the tailplane and the fin; behind the tail a thin train
  if(uK.x>0.&&p.z>10.){if(x<6.2){float z=p.z-10.3-.72*x-mix(3.3,1.25,min(x/5.6,1.)),h=p.y-.86-.10*x+.02*max(z,0.),w=.22+.07*max(z,0.);if(z>-.7)g=max(g,.8*uK.x*exp(-h*h/(w*w))*smoothstep(-.7,.6,z)*exp(-max(z,0.)/7.)*smoothstep(6.2,4.8,x));}
   float z=p.z-14.2-.25*(p.y-1.);if(p.y>.4&&p.y<8.2&&z>-.5){float w=.20+.07*max(z,0.);g=max(g,.7*uK.x*exp(-x*x/(w*w))*smoothstep(-.5,.7,z)*exp(-max(z,0.)/6.)*smoothstep(8.2,6.6,p.y));}}}
 if(uK.y>0.){float s=sdPl(p.xz),h=yw-uYs;b=uK.y*smoothstep(6.5,-1.,s)*smoothstep(-6.,-1.,h)*smoothstep(8.5+.12*max(p.z,0.),.5,h);}
 if(uK.z>0.&&p.z>5.){float z=p.z-6.,cx=15.-.022*z,cy=1.7-.075*z,rr=.8+.050*z;vec2 q=(vec2(x-cx,p.y-cy))/rr;float o=length(q);if(o<1.6){float a=atan(q.y,q.x),sp=.5+.5*cos(a*2.+7.*o-.16*z);r=1.5*uK.z*exp(-o*o*1.5)*mix(.25,1.,sp*sp)*smoothstep(0.,7.,z)*exp(-z/190.);}}
 return vec4(e,b,r,g);}
// threads that lie along the stream, fine at the edge they leave, wider and torn further back
float th(vec3 p,float lod){float k=.75*smoothstep(6.,30.,p.z);vec3 q=vec3(p.x*.30,p.y*.14,p.z*.016-uK.w*.021);float a=textureLod(uNoise,q,lod).b*.58+textureLod(uNoise,q*vec3(2.1,2.1,1.9)+.37,lod+.4).b*.42;vec3 g=vec3(p.x*.11,p.y*.11,p.z*.052-uK.w*.021);float b=textureLod(uNoise,g+.61,lod).b*.62+textureLod(uNoise,g*2.6+.17,lod).b*.38;return mix(a,.35*a+.65*b,k);}
float ns(vec3 p,float lod){// the cloud is drawn out along the way and stays behind it slowly
 vec3 q=vec3(p.x*.085,p.y*.085,p.z*.032-uK.w*.0125);return textureLod(uNoise,q,lod).b*.50+textureLod(uNoise,q*2.7+.31,lod).b*.32+textureLod(uNoise,q*6.3+.77,lod+.5).b*.18;}
void main(){vec3 d=camRay(uv),o=(uI*vec4(0.,0.,0.,1.)).xyz,e=mat3(uI)*d;vec4 zz=textureLod(uV,uv,0.);float zm=zz.z>0.?zz.z/max(zz.a,.01):1e5;
 vec3 lo=vec3(-21.,min(-9.,uYs-uM[3].y-4.),-17.),hi=vec3(21.,10.,mix(44.,190.,step(.001,uK.z)));vec3 a=(lo-o)/e,b=(hi-o)/e,mn=min(a,b),mx=max(a,b);float t0=max(max(mn.x,mn.y),max(mn.z,.6)),t1=min(min(mx.x,mx.y),min(mx.z,zm));if(t1<=t0)discard;
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy+uSeed*5.588,vec2(.06711056,.00583715)))),t=t0+.5*j,T=1.,dd=0.,mu=max(dot(d,uSun),0.);vec3 C=vec3(0.),su=mat3(uI)*uSun;vec2 fg=textureLod(uFg,uv,0.).xy;   // nearer clouds hide it too
 vec3 lit=uSunC*vec3(.27,.185,.215)*(1.+pow(mu,5.)),dk=uHor*vec3(.44,.35,.41);
 int near=0;   // long strides through clear air; where cloud begins one stride back and on in short ones: with long ones its thin edges were a grid of dots
 for(int i=0;i<300;i++){if(t>=t1||T<.03)break;vec3 p=o+e*t;float yw=t*d.y;vec4 v=env(p,yw);v.xzw*=1.-fg.y*smoothstep(.97,1.10,t*fg.x);v.z*=smoothstep(16.,60.,t);/* about the eye itself the wake is felt, not seen */float m=max(max(v.x,v.w),max(v.y,v.z)),lg=max(.42,t*.014)*(1.+.9*step(.001,uK.z)),st=max(.13,t*.0045)*(1.+1.2*step(.001,uK.z))*(.8+.4*j);if(near==0){if(m<.02){t+=lg;continue;}near=5;t=max(t-lg,t0);continue;}near=m<.02?near-1:5;if(m<.02){t+=st;continue;}
  float lod=clamp(log2(t*.02)+1.,0.,4.),n=ns(p,lod),k=smoothstep(0.,.17,n-.75+(v.z>max(v.x,v.y)?.48:v.x>v.y?.42:.31)*m);
  if(v.w>max(v.x,v.z)){float g=th(p,lod),a=v.w*smoothstep(.44,.70,g),al=1.-exp(-a*st*.52*smoothstep(.5,5.,t));if(al>0.){C+=T*al*mix(dk,lit,clamp(.66+(g-th(p+su*1.1,lod))*2.6,.25,1.));dd+=T*al*t;T*=1.-al;}t+=st;continue;}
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
// where the clouds are drawn as real volume (38s_cloud_volume.js) that file takes the same shadow and the same rolls (PLDECK) itself
