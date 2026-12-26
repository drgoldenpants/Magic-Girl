// ---------- the one flight only: the airliner above the clouds (scene S, 38_above.js). Maker, airline and marks are invented. ----------
// 1 unit = 2 m. Own axes: nose -z, top +y, right wing +x, origin at the middle of the fuselage; 30 units long, 31 wide. Its shape and skin: 38b_a_plane_body.js
// What moves it, all pure functions of the scene picture f, may be set from outside:
//  PLANE.flex(f)  how far the tips of the wings stand above their place at rest, in metres (+ up; fit for -2..4)
//  PLANE.fan(f)   angle of the fans in radians (18 blades: at more than .17 in a picture they would seem to turn backwards)
//  PLANE.wet(f)   0..1: film and drops of water on the skin when it comes out of a cloud
//  PLANE.ail(f)   [right, left] ailerons in radians, + back edge down
const PLANE=(()=>{
 const{EX,EY,G_BEND}=PLANEBODY,GT=`uniform vec4 uPose;`+G_BEND;
 const GLY=`// letters of strokes in a box .40 wide and .46 high: 0 S, 1 O, 2 L, 3 M, 4 A, 5 R, 6 F, 7 -, 8 4, 9 7
float sgm(vec2 p,vec2 a,vec2 b){vec2 d=b-a,e=p-a;return length(e-d*clamp(dot(e,d)/dot(d,d),0.,1.));}
float glyph(int c,vec2 p){p-=vec2(.04,.04);const float W_=.36,H_=.38,M_=.19;
#define S_(a,b,c_,d) sgm(p,vec2(a,b),vec2(c_,d))
 if(c==0)return min(min(S_(W_,H_,0.,H_),S_(0.,H_,0.,M_)),min(min(S_(0.,M_,W_,M_),S_(W_,M_,W_,0.)),S_(W_,0.,0.,0.)));
 if(c==1)return abs(bx(p-vec2(W_,H_)*.5,vec2(W_,H_)*.5,.13));
 if(c==2)return min(S_(0.,H_,0.,0.),S_(0.,0.,W_,0.));
 if(c==3)return min(min(S_(0.,0.,0.,H_),S_(0.,H_,.18,.14)),min(S_(.18,.14,W_,H_),S_(W_,H_,W_,0.)));
 if(c==4)return min(min(S_(0.,0.,.18,H_),S_(.18,H_,W_,0.)),S_(.08,.13,.28,.13));
 if(c==5)return min(min(S_(0.,0.,0.,H_),S_(0.,H_,W_,H_)),min(min(S_(W_,H_,W_,M_),S_(W_,M_,0.,M_)),S_(.14,M_,W_,0.)));
 if(c==6)return min(min(S_(0.,0.,0.,H_),S_(0.,H_,W_,H_)),S_(0.,M_,.28,M_));
 if(c==7)return S_(.06,M_,.30,M_);
 if(c==8)return min(min(S_(.27,0.,.27,H_),S_(.27,H_,0.,.12)),S_(0.,.12,W_,.12));
 return min(S_(0.,H_,W_,H_),S_(W_,H_,.10,0.));}
`;
 // what the heaps of 38q_high_sky.js that are nearer than the airliner leave of it (uFg: how near they are and how thick, uFgk: 0 from the passage on)
 const G_FG=`uniform sampler2D uFg;uniform float uFgk;float fgV(float D){if(uFgk<=0.)return 1.;vec2 q=textureLod(uFg,gl_FragCoord.xy/uRes,0.).xy;return 1.-uFgk*q.y*smoothstep(.75,1.25,D*q.x);}
`,FS_FG=`in vec2 uv;uniform sampler2D uL,uZ;layout(location=0)out vec4 o;void main(){float n=0.,w=1e-4;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec4 c=textureLod(uZ,uv+vec2(i,j)*vec2(.009,.016),0.);if(c.a>.01){n+=c.a*c.a/max(c.z,.02);w+=c.a;}}o=vec4(n/w/170./* metres in a unit of that sky */,clamp(texture(uL,uv).a,0.,1.),0.,1.);}`;
 // the trails of the engines: water vapour that turns to ice a few lengths behind them, winds itself up, grows and catches the sun
 const VST=`#version 300 es
layout(location=0)in vec2 aQ;uniform mat4 uVP,uM;uniform vec3 uEye;uniform float uSide;out vec2 vQ;out vec3 vW;out float vS,vR;
void main(){float s=aQ.y*aQ.y*620.+1.5,R=.20+.010*s+.10*sqrt(s);vec3 b=vec3(uSide*(4.75+.35*sin(s*.045)*smoothstep(10.,90.,s)-.004*s),-1.72-.0035*s,-1.4+s);vec3 c=(uM*vec4(b,1.)).xyz,ax=normalize(mat3(uM)*vec3(0.,0.,1.)),x=normalize(cross(ax,uEye-c));vS=s;vR=R;vQ=aQ;vW=c+x*aQ.x*R*1.5;gl_Position=uVP*vec4(vW,1.);}`;
 // a round body of puffs, not a flat ribbon: the ray goes through it in five steps. The puffs stand still in the air while the airliner flies on; the wider the trail has grown, the larger they are. None is finer than the picture
 const FST=G_CAM+G_FG+`uniform sampler3D uBil;uniform sampler2D uCv;uniform mat4 uM;uniform vec3 uSun,uSunC,uSky,uHor,uGnd;uniform float uSide,uFr;in vec2 vQ;in vec3 vW;in float vS,vR;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
const mat3 RT=mat3(.80,.36,-.48,-.48,.877,.0,.421,.19,.877);float fp;
vec3 mid(float s){return vec3(uSide*(4.75+.35*sin(s*.045)*smoothstep(10.,90.,s)-.004*s),-1.72-.0035*s,-1.4+s);}
float wide(float s){return .20+.010*s+.10*sqrt(s);}
vec3 dm(vec3 p,float f){vec3 w=smoothstep(vec3(1.4),vec3(3.4),vec3(.25,.125,.0625)/(f*fp));return(textureLod(uBil,p*f,0.).rgb-.62)*w;}
float dens(vec3 p){vec3 l=transpose(mat3(uM))*(p-uM[3].xyz);float s=max(l.z+1.4,.1),R=wide(s),k=log2(R)-.4,i=floor(k),u=smoothstep(0.,1.,k-i),f=.17*exp2(-i);vec3 q=RT*p,n=mix(dm(q,f),dm(q+7.3,f*.5),u);return 1.-length(l.xy-mid(s).xy)/R+dot(n,vec3(2.1,1.45,.80))*mix(.30,1.,smoothstep(4.,90.,s))*mix(.35,1.,smoothstep(18.,110.,distance(p,uEye)));}   // close to the eye soft: hard puffs would flicker as they rush by
void main(){vec3 d=normalize(vW-uEye),ax=normalize(uM[2].xyz),c=(uM*vec4(mid(vS),1.)).xyz,o=c-uEye;float b=dot(d,ax),g=max(1.-b*b,mix(.0006,.02,smoothstep(5040.,5066.,uFr))/* far ahead one looks almost along it: with a greater least value the ray goes past it and its young thin end is missing */),t0=(dot(o,d)-b*dot(o,ax))/g,D=length(vW-uEye),hc=min(vR*1.35/sqrt(g),vR*6.);fp=max(D,1.)*2./(uF*uRes.y)/clamp(g*.55,.012,1.);   // seen along its length the puffs crowd together: they fade the sooner, or they stand there like a comb
 float age=mix(1.,.14,smoothstep(30.,330.,vS))*smoothstep(1.6,6.5,vS)*smoothstep(620.,380.,vS)*smoothstep(1.5,1.1,abs(vQ.x*1.5))*smoothstep(3.,26.,D)*mix(.55,1.,smoothstep(16.,80.,D))/* a fresh trail is thin: close to the eye one sees the clouds through it */,mu=max(dot(d,uSun),0.),T=1.,st=hc*.4,sg=1.7/vR*age;// near the engines it comes in swells, thick and thin by turns, not as one even ribbon
 {float pf=textureLod(uBil,vec3(vS*.021-uFr*.012,.3+vQ.x*.05,uSide*.21),0.).r+.6*textureLod(uBil,vec3(vS*.06-uFr*.03,.7+vQ.x*.12,.4),0.).r;age*=mix(1.,(.30+.95*smoothstep(.45,1.35,pf)),smoothstep(130.,50.,vS));}
 float go=(1.-smoothstep(5342.,5390.,uFr))*mix(1.,smoothstep(10.,300.,vS)*smoothstep(12.,110.,D),smoothstep(5330.,5374.,uFr))*smoothstep(620.,170.,vS)*fgV(D);/* its old end is so thin that it is not seen to come past the eye */if(go<=0.)discard;/* works on the finished picture of the trail, not on how thick it is: along the line of sight even a breath of it is seen. Also close to the eye, where the band turns over and would show its folds */   // the airliner is gone: what it drew thins out from its far young end on and has dissolved before the eye turns, else that end stands in the air like a searchlight
 if(age<.00001)discard;vec3 C=vec3(0.),am=uSky*.42+uHor*.30+uGnd*.14;
 float zc=textureLod(uCv,gl_FragCoord.xy/uRes,0.).z;
 for(int i=0;i<5;i++){float t=t0+hc*(float(i)*.4-.8);if(t<.5)continue;vec3 p=uEye+d*t;float e=dens(p);if(e<=0.)continue;float a=smoothstep(0.,1.2,e)*smoothstep(0.,1.2,e)*1.25*(zc>0.?smoothstep(0.,14.,zc-t):1.),al=1.-exp(-a*st*sg);if(al<.00005)continue;/* no higher: while the trail dissolves a threshold cuts hard blocks out of it */
  float s=max(dens(p+uSun*vR*.55),0.),li=exp(-s*2.6)*.78+.22*exp(-s*.7);C+=T*al*(am*(.55+.50*exp(-e*1.3))+uSunC*li*(.30+.62*pow(mu,5.)*(1.-.5*al)));T*=1.-al;}
 // seen close beside the sun the young droplets of ice have a breath of colour, the trail stays white
 {float an=acos(clamp(mu,-1.,1.)),ir=smoothstep(.03,.09,an)*smoothstep(.85,.35,an)*smoothstep(420.,120.,vS)*smoothstep(2.,14.,vS);vec3 q=.5+.5*cos(6.28318*(an*5.5+vQ.x*.35+vS*.004-vec3(0.,.33,.67)));C=mix(C,dot(C,vec3(.33))*(.30+1.40*q),ir*.05);}
 float a=(1.-T)*go;C*=go;if(a<.0002)discard;C=mix(C,uHor*.95*a,1.-exp(-D*.00036));oC=vec4(C,a);oV=vec4(velOf(vW,vec3(0.)),D,1.)*a;}`;
 // condensation: a torn sheet of mist over the top of each wing, and a thin twisting thread from each tip
 const VSC=`#version 300 es
layout(location=0)in vec4 aQ;uniform mat4 uVP,uM;uniform float uSide;uniform vec3 uEye;out vec4 vQ;out vec3 vW;
${GT}
void main(){float x=aQ.x,u=aQ.y;vec3 b;if(aQ.w<.5){float wx=mix(1.8,13.5,x),front=-4.6+(wx-1.1)*.70,ch=wx<5.3?mix(6.9,4.25,(wx-1.1)/4.2):mix(4.25,1.35,(wx-5.3)/9.7);b=vec3(uSide*wx,-.80+.095*(wx-1.1)+.0052*(wx-1.1)*(wx-1.1)+.42+.55*u*u+.10*aQ.z,front+ch*(.22+1.15*u));vec3 n=vec3(0.);b=bend(b,wx,uPose.x,n);}
 else{float s=u*u*60.,r=.05+.012*s;vec3 c=vec3(uSide*(15.92+.12*sin(s*1.3)),3.40+.10*cos(s*1.3)-.01*s,7.35+s),n=vec3(0.);b=bend(c,15.,uPose.x,n);}
 vec4 w=uM*vec4(b,1.);if(aQ.w>.5)w.xyz+=normalize(cross(mat3(uM)*vec3(0.,0.,1.),uEye-w.xyz))*(x*2.-1.)*(.05+.012*u*u*60.)*2.;/* the thread turns its face to the eye */vW=w.xyz;vQ=aQ;gl_Position=uVP*w;}`;
 const FSC=G_NOISE+G_CAM+G_FG+`uniform vec3 uSunC,uSky,uHor,uSun;uniform float uFr;in vec4 vQ;in vec3 vW;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float x=vQ.x,u=vQ.y,a;if(vQ.w<.5){float n=fbm2(vec2(x*38.+vQ.z*3.,u*3.2-uFr*.33),4),m=fbm2(vec2(x*9.,u*1.4-uFr*.19)+7.,3);a=smoothstep(.34,.68,n)*smoothstep(.22,.52,m)*smoothstep(.34,.10,fwidth(u))/* seen on its edge the sheet is one point thin and would break into white dashes */*smoothstep(0.,.14,u)*smoothstep(1.,.35,u)*smoothstep(0.,.08,x)*smoothstep(1.,.7,x)*.92;}
 else{float n=fbm2(vec2(u*55.-uFr*.6,x*3.),4);a=smoothstep(1.,.25,abs(x*2.-1.))*smoothstep(0.,.05,u)*smoothstep(1.,.3,u)*(.10+.36*n);}
 a*=vQ.w<.5?smoothstep(12.,45.,distance(vW,uEye)):1.;   // close to the lens the sheet would stand as a pale pane in the sky
 a*=smoothstep(4.,18.,distance(vW,uEye));/* thinned away where the eye flies through it */a*=fgV(distance(vW,uEye));if(a<.004)discard;float mu=max(dot(normalize(vW-uEye),uSun),0.);vec3 c=uSky*.45+uHor*.45+uSunC*(.22+.55*pow(mu,5.));oC=vec4(c*a,a);oV=vec4(velOf(vW,vec3(0.)),distance(vW,uEye),1.)*a;}`;
 // lamps: a small bright point with a soft halo
 const VSL=`#version 300 es
layout(location=0)in vec2 aQ;layout(location=1)in vec4 aP;layout(location=2)in vec4 aC;uniform mat4 uVP,uM,uMq,uCamM;uniform vec3 uEye;uniform float uF,uFr;uniform vec2 uRes;out vec2 vQ;out vec4 vC;out vec3 vW,vS;
${GT}
void main(){vec3 n=vec3(0.),q=abs(aP.x)>10.?bend(aP.xyz,min(abs(aP.x),15.),uPose.x,n):aP.xyz;vec4 w=uM*vec4(q,1.);float D=distance(w.xyz,uEye),r=max(aP.w,3.*D/(uF*uRes.y*.5));vec3 f=normalize(uEye-w.xyz);float on=1.;if(aC.a>.5&&aC.a<1.5){float t=fract(uFr/48.+.25);on=smoothstep(0.,.10,t)*smoothstep(.34,.12,t);}   // the beacon: one soft swell in two seconds
 if(aC.a>1.5){float t=mod(uFr+7.,40.);on=smoothstep(0.,1.,t)*smoothstep(4.,1.5,t);}   // the white flash at the tips: small, once in 40 pictures
 vC=vec4(aC.rgb*on*min(1.,aP.w/r*1.4)*(1.-smoothstep(5318.,5352.,uFr)),1.);/* so far off that nothing is seen of the airliner any more its lamps go out too */vQ=aQ;vW=w.xyz;vS=(uMq*vec4(q,1.)).xyz-w.xyz;vec3 p=w.xyz+f*.12+(uCamM[0].xyz*aQ.x+uCamM[1].xyz*aQ.y)*r;gl_Position=uVP*vec4(p,1.);}`;
 const FSL=G_CAM+G_FG+`in vec2 vQ;in vec4 vC;in vec3 vW,vS;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;void main(){float r=length(vQ);if(r>1.)discard;float k=exp(-r*r*40.)*3.2+pow(1.-r,3.)*.30;oC=vec4(vC.rgb*k*fgV(distance(vW,uEye)),0.);oV=vec4(0.);}`;
 // she is faster than it: it lies far ahead on her way, a speck at first, and grows; then the whole of it lies to the left below her, wings and all, and slides by slowly, from the fin to the nose, and stays behind
 // [picture, to the right, up, ahead of her]
 const REL=[[4850,-60,-26,1010],[4930,-52,-22,700],[4990,-40,-16,400],[5035,-31,-12.5,185],[5065,-26.5,-10.6,94],[5084,-24.5,-9.8,67],[5103,-23.4,-9.3,47],[5123,-22.7,-9,32],[5143,-22.3,-8.9,19],[5163,-22.3,-8.9,6],[5183,-23,-9.2,-8],[5203,-25,-10,-26],[5230,-30,-12,-60],[5260,-38,-15,-120]],FE=5236;
 const rel=f=>{const r=spline(REL,max(f,4850)),h=ABOVE.her(f),z=ABOVE.her(f)[2];return[h[0]+r[0]+.05*noise1(f*.03),h[1]+r[1]+.06*noise1(f*.037+5),z-r[2]];};
 let E0=null;const way=f=>{if(f<=FE)return rel(f);if(!E0){const a=rel(FE-2),b=rel(FE);E0={p:b,v:V.mul(V.sub(b,a),.5)};}const d=f-FE;return[E0.p[0]+E0.v[0]*d-.0006*d*d,E0.p[1]+E0.v[1]*(1-Math.exp(-d/60))*60+.035*d,E0.p[2]+E0.v[2]*d];};
 ABOVE.plane=f=>{const p=way(f),a=way(f-5),b=way(f+5),H=g=>V.sub(ABOVE.her(g+5),ABOVE.her(g-5)),v=V.norm(V.add(V.sub(V.sub(b,a),f>FE-8?[0,0,0]:H(f)),V.mul(H(clamp(f,4996,FE-8)),f>FE-8?0:3.3)))/* above the clouds she really is that much faster than this world says (HSPD), and before 4990 it does not know her way at all: else it would fly backwards while she comes up to it */,bank=clamp((a[0]+b[0]-2*p[0])/25*2.2,-.12,.12);
  return{m:M.mul(M.tr(...p),M.mul(M.ry(-Math.atan2(v[0],-v[2])),M.mul(M.rx(Math.asin(clamp(v[1],-1,1))*.8+.02),M.rz(-bank))))};};
 // Before this world begins (scene picture 5070) another eye flies ahead of it (MASTER), and that is nowhere near the way the airliner is counted from above: it would come from the right, behind her back. So until then its place
 // is given as she sees it, in the sky and the sea of clouds of 38q_high_sky.js: direction and distance from the eye. It flies on one course, a little to the left of her and below; she overhauls it by the same share of the distance
 // in every picture, so it grows evenly, out of a speck. At FS (film picture 3020) place, attitude and pace are those of the passage above
 const FS=5066.4,near_=ABOVE.plane,sees=(f,c)=>{const n=f-1225,h=HIGH.cam(c,n);return M.mul(h.w.map((v,i)=>i>11?+(i>14):v),M.invRigid(c.w.map((v,i)=>i>11?+(i>14):v)));};   // turns the axes of this world into those of the sky
 let J0=null;const join=()=>{if(J0)return J0;const keep=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;/* the plain camera, whichever picture is drawn first */const at=f=>{const c=f<5070?MASTER.cam(f-1225):ABOVE.cam(f),R=sees(f,c),m=near_(f).m,d=M.dir(R,V.sub([m[12],m[13],m[14]],c.pos)),z=M.dir(R,M.dir(m,[0,0,-1])),x=M.dir(R,M.dir(m,[1,0,0])),D=Math.hypot(...d);
   return[Math.atan2(d[0],-d[2]),Math.asin(d[1]/D),Math.log(D),Math.atan2(z[0],-z[2]),Math.asin(z[1]),Math.asin(clamp(x[1]/Math.cos(Math.asin(z[1])),-1,1))];};
  const a=at(FS),b=at(FS+2);[CAMX,CAMO,SWING]=keep;const q=HSHORT.rate(FS-1225)/2;return J0={v:a,s:a.map((v,i)=>(v-b[i])*q)};};   // the values at FS and how much they change in one picture of the film, backwards
 const far_=f=>{const{v,s}=join(),x=HSHORT.at(FS-1225)-HSHORT.at(f-1225),e=Math.exp(-x/14),t=x*e,lD=v[2]+.019*x+(s[2]-.019)*20*(1-Math.exp(-x/20))+.00016*max(0,x-40)**2,D=Math.exp(lD),D0=Math.exp(v[2]);
  // its course, how far to the left of her that leads by, how far below
  const co=g=>v[3]-rad(6)*(1-Math.max(0,1-g/40)**4),L0=D0*Math.sin(v[3]-v[0]),L=g=>L0+38*(1-Math.exp(-g/100)),be=(g,d)=>co(g)-Math.asin(L(g)/d),Y=D0*Math.sin(v[1]),pi=d=>Math.asin((Y-.02*(d-D0))/d),D1=Math.exp(v[2]+s[2]*.02);
  // what is still missing to the pace at FS, soon gone
  const fix=(i,g)=>(s[i]-(g(.02,D1)-g(0,D0))/.02)*t,az=be(x,D)+fix(0,be),el=pi(D)+fix(1,(g,d)=>pi(d)),hd=co(x)+fix(3,co),c=MASTER.cam(f-1225),R=M.invRigid(sees(f,c)),k=Math.exp(-x/22),d=M.dir(R,[Math.sin(az)*Math.cos(el)*D,Math.sin(el)*D,-Math.cos(az)*Math.cos(el)*D]);
  return{m:M.mul(M.tr(...V.add(c.pos,d)),M.mul(R,M.mul(M.ry(-hd),M.mul(M.rx(v[4]*k),M.rz(v[5]*k)))))};};
 ABOVE.plane=f=>f<FS&&JOURNEY&&typeof HIGH!=='undefined'&&HIGH.ready?far_(f):near_(f);
 return{GLY,EX,EY,
  init(){if(this.pb)return;this.pb=new Prog('plbody',PLANEBODY.FS(GLY,G_FG),PLANEBODY.VS);this.pt=new Prog('pltrail',FST,VST);this.pl=new Prog('pllamp',FSL,VSL);this.pc=new Prog('plmist',FSC,VSC);this.pf=new Prog('plnear',FS_FG);
   {const q=[],qi=[],add=(nx,ny,z,w)=>{const o=q.length/4;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)q.push(i/nx,j/ny,z,w);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const b=o+j*(nx+1)+i;qi.push(b,b+1,b+nx+2,b,b+nx+2,b+nx+1);}};for(const z of[0,1,2])add(40,16,z,0);add(1,60,0,1);this.mist=new Mesh(q,[4],qi);}
   {const o=PLANEBODY.build();this.body=new Mesh(o.v,[3,3,3],o.I);}
   const tq=[],ti=[];for(let j=0;j<=220;j++)for(let i=0;i<=6;i++)tq.push(i/3-1,j/220);for(let j=0;j<220;j++)for(let i=0;i<6;i++){const o=j*7+i;ti.push(o,o+1,o+8,o,o+8,o+7);}this.trail=new Mesh(tq,[2],ti);
   // lamps [place, size, colour, kind: 0 steady, 1 red beacon, 2 white flash]: red and green in the bend of the wing tips, a white one at the tail. No landing lights
   const ty=PLANEBODY.wy(15)+.12,tz=PLANEBODY.wl(15)+.30;this.lamps=new Mesh([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1],[2],null,[15.45,ty,tz,.42,.05,1.9,.50,0,-15.45,ty,tz,.42,2.1,.07,.04,0,15.55,ty+.05,tz+.75,.40,2.2,2.3,2.5,2,-15.55,ty+.05,tz+.75,.40,2.2,2.3,2.5,2,0,1.13,15.14,.28,.9,.9,1.,0,0,1.90,-2.2,.75,2.3,.09,.045,1,0,-1.86,-.2,.75,2.3,.09,.045,1],[4,4]);},
  flex:f=>.55+.22*noise1(f*.045+3)+.10*noise1(f*.13+11),fan:f=>f*.13,wet:f=>sstep(5090,5112,f)*(1-sstep(5150,5215,f)),ail:f=>{const a=.045*noise1(f*.09+5)+.02*noise1(f*.21);return[a,-a];},
  draw(f,U,m){this.init();const q=ABOVE.plane(f-.36).m,u={...U,uM:m,uMVP:M.mul(U.uVP,m),uMq:q,uFr:f,uPose:[this.flex(f)/2,this.flex(f-.36)/2,this.fan(f),this.fan(f-.36)],uAil:[...this.ail(f),...this.ail(f-.36)],uWet:this.wet(f),uRes:[W,H]},hz=typeof HIGH!=='undefined'&&HIGH.rC&&HIGH.rD,fk=hz&&f<5066?1-sstep(5044,5066,f):0;
   if(fk){const T=SCENES.S.rt,z=this.near||=new RT(W>>2,H>>2,1,{});if(z.w!==W>>2||z.h!==H>>2)z.alloc(W>>2,H>>2);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);z.bind([0,0,0,0]);fsq(this.pf,{uL:HIGH.rD.tex[0],uZ:HIGH.rC.tex[1]});T.bind();}
   Object.assign(u,{uFgk:fk,uFg:fk?this.near.tex[0]:SCENES.S.half.tex[1]});
   // out of sight: nothing to do
   gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
   // while it is close nothing stands in front of it, but thin wisps of the cloud pass leave a near depth that would punch holes into it
   if(f>5100&&f<5200)gl.clear(gl.DEPTH_BUFFER_BIT);
   if(fk){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);}this.pb.use(u);this.body.draw();
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);this.pt.use({...u,uBil:ABCLOUD.bil,uCv:SCENES.S.half.tex[1]});for(const s of[-1,1]){this.pt.set('uSide',s);this.trail.draw();}
   // the hot air behind the two engines
   if(typeof HAZE!=='undefined'){const cm=ABOVE.cam(f);for(const s of[-1,1])HAZE.draw(cm,M.pt(m,[s*EX,EY,-1.]),M.pt(m,[s*EX,EY-.13,15.]),.6,2.6,.011,f+s*7);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}
   this.pc.use(u);for(const s of[-1,1]){this.pc.set('uSide',s);this.mist.draw();}
   this.pl.use(u);this.lamps.draw();gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null);}};})();

// ---- what she and the cat do beside the airliner: the cat ducks from the roar, she looks along its empty lit windows, both look after it, the air behind it rocks them
{const S=SCENES.S,item=S.item,t0=5143;
 // place at the windows beside her (rider space, metres), later the airliner as a whole
 const to=(m,f)=>{const P=ABOVE.plane(f).m,h=ABOVE.her(f),z=M.pt(M.invRigid(P),h)[2],k=sstep(5196,5212,f);return M.pt(M.invRigid(m),V.mul(M.pt(P,[1.42*(1-k),.3+.6*k,mix(clamp(z-1.5,-9,8),8,k)]),2));};
 // the same place as the eye sees it: the eye that draws her stands higher than the one of the airliner (HIGH), so the way goes over the eye itself
 const seen=(it,f)=>{const P=ABOVE.plane(f).m,z=M.pt(M.invRigid(P),ABOVE.her(f))[2],k=sstep(5196,5212,f);return M.pt(M.invRigid(it.m),M.pt(it.cam.w,V.mul(M.pt(M.invRigid(ABOVE.cam(f).w),M.pt(P,[1.42*(1-k),.3+.6*k,mix(clamp(z-1.5,-9,8),8,k)])),2)));};
 const act=(f,P,it)=>{if(f<5090||f>5290)return P;const d=it.cam?seen(it,f):to(it.m,f),look=glide5(5088,5116,f)*(1-glide5(5162,5186,f)),o={...P};if(look>0)Object.assign(o,lookAt(P,d,look*.92,1.25));return o;};
 // the wash: two soft pushes when the wing has gone and when the trail passes
 const rock=f=>{const x=f-5158,e=.6*sstep(5150,5162,f)*(1-sstep(5180,5220,f));return e>0?M.mul(M.tr(.035*e*Math.sin(x*.21),.045*e*Math.sin(x*.27+.6),0),M.rz(.10*e*Math.sin(x*.19+.4))):null;};
 S.item=function(f,cam,pc,t){const it=item.call(this,f,cam,pc,t);it.P=act(f,it.P,it);it.P0=act(f-.5,it.P0,{cam:pc,m:it.pm});const a=rock(f),b=rock(f-.5);if(a)it.m=M.mul(it.m,a);if(b)it.pm=M.mul(it.pm,b);if(f>5110&&f<5300){it.plane=f;}return it;};
 CATACT.push((mv,g,it)=>{if(!it||!it.plane)return mv;const f=it.plane+g-it.f,duck=.7*glide5(5134,5148,f)*(1-glide5(5166,5184,f)),see=glide5(5084,5110,f)*(1-glide5(5160,5184,f));if(duck<=0&&see<=0)return mv;const o={...mv},s=lifeT(f),L=catLook(it.P,it.cam?seen(it,f):to(it.m,f),see),x=(a,b,k)=>mix(a,b,k);
  o.cr=x(mv.cr,.95,duck);o.eR=x(mv.eR,1+.10*Math.sin(s*23),duck);o.eL=x(mv.eL,1+.10*Math.sin(s*21+1),duck);o.hp=x(mv.hp,.20,duck);o.lx=mv.lx+.03*Math.sin(s*11)*duck-.26*see*(1-glide5(5150,5180,f));o.hy=x(mv.hy,L.hy/max(see,1e-3),see);o.hp=x(o.hp,L.hp/max(see,1e-3),see);o.ex=x(mv.ex,L.ex/max(see,1e-3),see);return o;});}
