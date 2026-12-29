// ---------- the one flight only: the airliner above the clouds (scene S, 38_above.js). Maker, airline and marks are invented. ----------
// 1 unit = 2 m. Own axes: nose -z, top +y, right wing +x, origin at the middle of the fuselage; 30 units long, 31 wide. Its shape and skin: 38b_a_plane_body.js
// What moves it comes from outside with every picture (PWAY, 68lb_plane_way.js), see draw():
//  flex  how far the tips of the wings stand above their place at rest (fit for -1..2)
//  fan   angle of the fans in radians (18 blades: at more than .17 in a picture they would seem to turn backwards)
//  wet   0..1: film and drops of water on the skin when it comes out of a cloud
//  ail   [right, left] ailerons in radians, + back edge down
const PLANE=(()=>{
 const{EX,EY,G_BEND}=PLANEBODY,GT=`uniform vec4 uPose;uniform vec2 uLR;`+G_BEND;
 const GLY=`// letters of strokes in a box .40 wide and .46 high: 0 S, 1 O, 2 L, 3 M, 4 A, 5 R, 6 F, 7 -, 8 4, 9 7
float sgm(vec2 p,vec2 a,vec2 b){vec2 d=b-a,e=p-a;return length(e-d*clamp(dot(e,d)/dot(d,d),0.,1.));}
// a piece of a ring: centre c, radius R, middle m and half width h of its angle
float arc(vec2 p,vec2 c,float R,float m,float h){p-=c;float a=atan(p.y,p.x)-m;a=abs(mod(a+3.14159,6.28318)-3.14159);return a<h?abs(length(p)-R):min(length(p-R*vec2(cos(m+h),sin(m+h))),length(p-R*vec2(cos(m-h),sin(m-h))));}
// the name of the line, "Air Opus": 2.84 wide, capitals .38 high, foot of the letters at 0
float lineName(vec2 p){float d=9.;
 if(p.x<1.1){d=min(min(sgm(p,vec2(0.),vec2(.17,.38)),sgm(p,vec2(.34,0.),vec2(.17,.38))),sgm(p,vec2(.06,.13),vec2(.28,.13)));d=min(d,min(sgm(p,vec2(.54,0.),vec2(.54,.26)),length(p-vec2(.54,.37))-.010));return min(d,min(sgm(p,vec2(.74,0.),vec2(.74,.26)),arc(p,vec2(.86,.14),.12,2.05,1.09)));}
 d=min(abs(bx(p-vec2(1.44,.19),vec2(.18,.19),.17)),min(sgm(p,vec2(1.82,-.12),vec2(1.82,.26)),abs(length(p-vec2(1.95,.13))-.13)));
 d=min(d,min(min(sgm(p,vec2(2.26,.12),vec2(2.26,.26)),sgm(p,vec2(2.50,0.),vec2(2.50,.26))),arc(p,vec2(2.38,.12),.12,-1.5708,1.5708)));
 vec2 q=vec2((p.x-2.75)/1.3,p.y);return min(d,min(arc(q,vec2(0.,.196),.064,2.62,2.09),arc(q,vec2(0.,.066),.066,-.52,2.09)));}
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
 // what the heaps of 38q_high_sky.js that are nearer than the airliner leave of it (uFg: how near they are and how thick)
 const G_FG=`uniform sampler2D uFg;uniform float uFgk;float fgV(float D){if(uFgk<=0.)return 1.;vec2 q=textureLod(uFg,gl_FragCoord.xy/uRes,0.).xy;return 1.-uFgk*q.y*smoothstep(.97,1.10,D*q.x);}
// how much of the haze lies before it: as much as before the clouds at the same distance (38s_cloud_volume.js; 13 units here are one there)
float airH(float D){return max(1.-exp(-D*.00036),.90*(1.-exp(-max(0.,D/13.-5.)*.040)));}
`;
 // the trails of the engines: water vapour that turns to ice a few lengths behind them, winds itself up, grows and catches the sun
 const VST=`#version 300 es
layout(location=0)in vec2 aQ;uniform mat4 uVP,uM;uniform vec3 uEye;uniform float uSide;out vec2 vQ;out vec3 vW;out float vS,vR;
void main(){float s=aQ.y*aQ.y*620.+1.5,R=.24+.0072*s+.050*sqrt(s);vec3 b=vec3(uSide*(4.75+.35*sin(s*.045)*smoothstep(10.,90.,s)-.004*s),-1.72-.0035*s,-1.4+s);vec3 c=(uM*vec4(b,1.)).xyz,ax=normalize(mat3(uM)*vec3(0.,0.,1.)),x=normalize(cross(ax,uEye-c));vS=s;vR=R;vQ=aQ;vW=c+x*aQ.x*R*1.5;gl_Position=uVP*vec4(vW,1.);}`;
 // a round body of puffs, not a flat ribbon: the ray goes through it in five steps. The puffs stand still in the air while the airliner flies on; the wider the trail has grown, the larger they are. None is finer than the picture
 const FST=G_CAM+G_FG+`uniform sampler3D uBil;uniform sampler2D uCv;uniform mat4 uM;uniform vec3 uSun,uSunC,uSky,uHor,uGnd;uniform float uSide,uFr;uniform vec2 uGo;in vec2 vQ;in vec3 vW;in float vS,vR;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
const mat3 RT=mat3(.80,.36,-.48,-.48,.877,.0,.421,.19,.877);float fp,glan=1.;
vec3 mid(float s){return vec3(uSide*(4.75+.35*sin(s*.045)*smoothstep(10.,90.,s)-.004*s),-1.72-.0035*s,-1.4+s);}
float wide(float s){return .24+.0072*s+.050*sqrt(s);}
vec3 dm(vec3 p,float f){vec3 w=smoothstep(vec3(1.4),vec3(3.4),vec3(.25,.125,.0625)/(f*fp));return(textureLod(uBil,p*f,0.).rgb-.62)*w;}
float dens(vec3 p){vec3 l=transpose(mat3(uM))*(p-uM[3].xyz);float s=max(l.z+1.4,.1),R=wide(s),k=log2(R)-.4,i=floor(k),u=smoothstep(0.,1.,k-i),f=.17*exp2(-i);vec3 q=RT*p,n=mix(dm(q,f),dm(q+7.3,f*.5),u);return 1.-length(l.xy-mid(s).xy)/R+dot(n,vec3(2.1,1.45,.80))*mix(.30,1.,smoothstep(4.,90.,s))*mix(.35,1.,smoothstep(18.,110.,distance(p,uEye)))*glan;}   // close to the eye soft: hard puffs would flicker as they rush by
void main(){vec3 d=normalize(vW-uEye),ax=normalize(uM[2].xyz),c=(uM*vec4(mid(vS),1.)).xyz,o=c-uEye;float b=dot(d,ax),g=max(1.-b*b,mix(.0006,.02,uGo.y)/* far ahead one looks almost along it: with a greater least value the ray goes past it and its young thin end is missing */),t0=(dot(o,d)-b*dot(o,ax))/g,D=length(vW-uEye),hc=min(vR*1.35/sqrt(g),vR*6.);fp=max(D,1.)*2./(uF*uRes.y)/clamp(g*.55,.012,1.);glan=mix(.12,1.,smoothstep(.05,.95,g));   // seen along its length the puffs crowd together: they fade the sooner, or they stand there like a comb
 float age=mix(1.75,.30,smoothstep(20.,420.,vS))*smoothstep(3.,15.,vS)*smoothstep(620.,380.,vS)*smoothstep(1.5,1.1,abs(vQ.x*1.5))*smoothstep(3.,26.,D)*mix(.60,1.,smoothstep(16.,80.,D))/* a fresh trail is thin: close to the eye one sees the clouds through it */,mu=max(dot(d,uSun),0.),T=1.,st=hc*.4,sg=1.7/vR*age;// near the engines it comes in swells, thick and thin by turns, not as one even ribbon
 {float pf=textureLod(uBil,vec3(vS*.021-uFr*.012,.3+vQ.x*.05,uSide*.21),0.).r+.6*textureLod(uBil,vec3(vS*.06-uFr*.03,.7+vQ.x*.12,.4),0.).r;age*=mix(1.,(.62+.52*smoothstep(.45,1.35,pf)),smoothstep(130.,50.,vS));}
 float go=uGo.x*smoothstep(620.,170.,vS)*fgV(D);/* its old end is so thin that it is not seen to come past the eye */if(go<=0.)discard;/* works on the finished picture of the trail, not on how thick it is: along the line of sight even a breath of it is seen. Also close to the eye, where the band turns over and would show its folds */
 if(age<.00001)discard;vec3 C=vec3(0.),am=uSky*.42+uHor*.30+uGnd*.14;
 float zc=textureLod(uCv,gl_FragCoord.xy/uRes,0.).z;
 for(int i=0;i<5;i++){float t=t0+hc*(float(i)*.4-.8);if(t<.5)continue;vec3 p=uEye+d*t;float e=dens(p);if(e<=0.)continue;float a=smoothstep(0.,1.2,e)*smoothstep(0.,1.2,e)*1.25*(zc>0.?smoothstep(0.,14.,zc-t):1.),al=1.-exp(-a*st*sg);if(al<.00005)continue;/* no higher: while the trail dissolves a threshold cuts hard blocks out of it */
  float s=max(dens(p+uSun*vR*.55),0.),li=exp(-s*2.6)*.78+.22*exp(-s*.7);C+=T*al*(am*(.62+.55*exp(-e*1.3))+uSunC*li*(.44+.62*pow(mu,5.)*(1.-.5*al)));T*=1.-al;}
 // seen close beside the sun the young droplets of ice have a breath of colour, the trail stays white
 {float an=acos(clamp(mu,-1.,1.)),ir=smoothstep(.03,.09,an)*smoothstep(.85,.35,an)*smoothstep(420.,120.,vS)*smoothstep(2.,14.,vS);vec3 q=.5+.5*cos(6.28318*(an*5.5+vQ.x*.35+vS*.004-vec3(0.,.33,.67)));C=mix(C,dot(C,vec3(.33))*(.30+1.40*q),ir*.02);C=mix(C,dot(C,vec3(.33))*vec3(1.42,1.02,1.26),.80);}
 float a=(1.-T)*go;C*=go;if(a<.0002)discard;C=mix(C,uHor*.95*a,.45*airH(D))*vec3(1.20,.90,1.07);oC=vec4(C,a);oV=vec4(velOf(vW,vec3(0.)),D,1.)*a;}`;
 // condensation: a torn sheet of mist over the top of each wing, and a thin twisting thread from each tip
 const VSC=`#version 300 es
layout(location=0)in vec4 aQ;uniform mat4 uVP,uM;uniform float uSide;uniform vec3 uEye;out vec4 vQ;out vec3 vW;
${GT}
void main(){float x=aQ.x,u=aQ.y;vec3 b;if(aQ.w<.5){float wx=mix(1.8,13.5,x),front=-4.6+(wx-1.1)*.70,ch=wx<5.3?mix(6.9,4.25,(wx-1.1)/4.2):mix(4.25,1.35,(wx-5.3)/9.7);b=vec3(uSide*wx,-.80+.095*(wx-1.1)+.0052*(wx-1.1)*(wx-1.1)+.42+.55*u*u+.10*aQ.z,front+ch*(.22+1.15*u));vec3 n=vec3(0.);b=bend(b,wx,uPose.x+uSide*uLR.x,n);}
 else{float s=u*u*60.,r=.05+.012*s;vec3 c=vec3(uSide*(15.92+.12*sin(s*.5)),3.40+.10*cos(s*.5)-.01*s,7.35+s),n=vec3(0.);b=bend(c,15.,uPose.x+uSide*uLR.x,n);}
 vec4 w=uM*vec4(b,1.);if(aQ.w>.5)w.xyz+=normalize(cross(mat3(uM)*vec3(0.,0.,1.),uEye-w.xyz))*(x*2.-1.)*(.045+.0055*u*u*60.)*2.;/* the thread turns its face to the eye */vW=w.xyz;vQ=aQ;gl_Position=uVP*w;}`;
 const FSC=G_NOISE+G_CAM+G_FG+`uniform vec3 uSunC,uSky,uHor,uSun;uniform float uFr,uVap;in vec4 vQ;in vec3 vW;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float x=vQ.x,u=vQ.y,a;if(vQ.w<.5){float n=fbm2(vec2(x*38.+vQ.z*3.,u*3.2-uFr*.33),4),m=fbm2(vec2(x*9.,u*1.4-uFr*.19)+7.,3);a=smoothstep(.34,.68,n)*smoothstep(.22,.52,m)*smoothstep(.34,.10,fwidth(u))/* seen on its edge the sheet is one point thin and would break into white dashes */*smoothstep(0.,.14,u)*smoothstep(1.,.35,u)*smoothstep(0.,.08,x)*smoothstep(1.,.7,x)*.92;}
 else{float n=fbm2(vec2(u*55.-uFr*.6,x*3.),4);a=smoothstep(1.,.25,abs(x*2.-1.))*smoothstep(0.,.05,u)*pow(1.-u,2.2)*(.06+.40*n)*smoothstep(4.,26.,distance(vW,uEye));}
 a*=uVap*(vQ.w<.5?smoothstep(8.,30.,distance(vW,uEye)):1.);   // close to the lens the sheet would stand as a pale pane in the sky
 a*=smoothstep(4.,18.,distance(vW,uEye));/* thinned away where the eye flies through it */a*=fgV(distance(vW,uEye));if(a<.004)discard;float mu=max(dot(normalize(vW-uEye),uSun),0.);vec3 c=uSky*.45+uHor*.45+uSunC*(.22+.55*pow(mu,5.));oC=vec4(c*a,a);oV=vec4(velOf(vW,vec3(0.)),distance(vW,uEye),1.)*a;}`;
 // lamps: a small bright point with a soft halo
 const VSL=`#version 300 es
layout(location=0)in vec2 aQ;layout(location=1)in vec4 aP;layout(location=2)in vec4 aC;uniform mat4 uVP,uM,uMq,uCamM;uniform vec3 uEye;uniform float uF,uFr;uniform vec2 uRes;out vec2 vQ;out vec4 vC;out vec3 vW,vS;
${GT}
void main(){vec3 n=vec3(0.),q=abs(aP.x)>10.?bend(aP.xyz,min(abs(aP.x),15.),uPose.x+sign(aP.x)*uLR.x,n):aP.xyz;vec4 w=uM*vec4(q,1.);float D=distance(w.xyz,uEye),r=max(aP.w,3.*D/(uF*uRes.y*.5));vec3 f=normalize(uEye-w.xyz);float on=1.;if(aC.a>.5&&aC.a<1.5){float t=fract(uFr/30.+.25);on=smoothstep(0.,.12,t)*smoothstep(.46,.16,t);}   // the beacon: one soft swell a second
 if(aC.a>1.5){float t=mod(uFr+7.,40.);on=smoothstep(0.,1.,t)*smoothstep(4.,1.5,t);}   // the white flash at the tips: small, once in 40 pictures
 vC=vec4(aC.rgb*on*min(1.,aP.w/r*1.4),1.);vQ=aQ;vW=w.xyz;vS=(uMq*vec4(q,1.)).xyz-w.xyz;vec3 p=w.xyz+f*.12+(uCamM[0].xyz*aQ.x+uCamM[1].xyz*aQ.y)*r;gl_Position=uVP*vec4(p,1.);}`;
 const FSL=G_CAM+G_FG+`in vec2 vQ;in vec4 vC;in vec3 vW,vS;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;void main(){float r=length(vQ);if(r>1.)discard;float k=exp(-r*r*40.)*3.2+pow(1.-r,3.)*.30;oC=vec4(vC.rgb*k*fgV(distance(vW,uEye))*(1.-airH(distance(vW,uEye))),0.);oV=vec4(0.);}`;
 return{GLY,EX,EY,
  init(){if(this.pb)return;this.pb=new Prog('plbody',PLANEBODY.FS(GLY,G_FG),PLANEBODY.VS);this.pt=new Prog('pltrail',FST,VST);this.pl=new Prog('pllamp',FSL,VSL);this.pc=new Prog('plmist',FSC,VSC);
   {const q=[],qi=[],add=(nx,ny,z,w)=>{const o=q.length/4;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)q.push(i/nx,j/ny,z,w);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const b=o+j*(nx+1)+i;qi.push(b,b+1,b+nx+2,b,b+nx+2,b+nx+1);}};for(const z of[0,1,2])add(40,16,z,0);add(1,60,0,1);this.mist=new Mesh(q,[4],qi);}
   {const o=PLANEBODY.build();this.body=new Mesh(o.v,[3,3,3],o.I);}
   const tq=[],ti=[];for(let j=0;j<=220;j++)for(let i=0;i<=6;i++)tq.push(i/3-1,j/220);for(let j=0;j<220;j++)for(let i=0;i<6;i++){const o=j*7+i;ti.push(o,o+1,o+8,o,o+8,o+7);}this.trail=new Mesh(tq,[2],ti);
   // lamps [place, size, colour, kind: 0 steady, 1 red beacon, 2 white flash]: red and green in the bend of the wing tips, a white one at the tail. No landing lights
   const ty=PLANEBODY.wy(15)+.12,tz=PLANEBODY.wl(15)+.30;this.lamps=new Mesh([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1],[2],null,[15.45,ty,tz,.42,.05,1.9,.50,0,-15.45,ty,tz,.42,2.1,.07,.04,0,15.55,ty+.05,tz+.75,.40,2.2,2.3,2.5,2,-15.55,ty+.05,tz+.75,.40,2.2,2.3,2.5,2,0,1.13,15.14,.17,.6,.6,.68,0,0,1.90,-2.2,.75,2.3,.09,.045,1,0,-1.86,-.2,.75,2.3,.09,.045,1],[4,4]);},
  // f: picture (its clock), U: eye, light and air, m: its place; o: {q: its place .36 of a picture before; tm: the same place turned along its way, for the trails; flex, flq: how far the tips stand up now and then, both and right against left; fan, ail: each with the value of then; wet; bank: light of a bank of cloud close beside it; thr thrust, vap vapour, go trails, cam eye, fg: what clouds nearer than it leave of it}
  draw(f,U,m,o){this.init();const u={...U,uM:m,uMVP:M.mul(U.uVP,m),uMq:o.q,uFr:f,uPose:[o.flex[0],o.flq[0],...o.fan],uLR:[o.flex[1],o.flq[1]],uAil:o.ail,uWet:o.wet,uThr:o.thr,uBnk:o.bank||0,uVap:o.vap,uGo:o.go,uVm:o.vm||[0,0,0],uRes:[W,H],uFgk:1,uFg:o.fg};
   gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);this.pb.use(u);this.body.draw();
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);this.pt.use({...u,uM:o.tm||m,uBil:ABCLOUD.bil,uCv:SCENES.S.half.tex[1]});for(const s of[-1,1]){this.pt.set('uSide',s);this.trail.draw();}
   // the hot air behind the two engines
   if(typeof HAZE!=='undefined'){for(const s of[-1,1])HAZE.draw(o.cam,M.pt(m,[s*EX,EY,-1.]),M.pt(m,[s*EX,EY-.13,15.+13.*o.thr]),.6,2.6+1.2*o.thr,.011+.012*o.thr,f+s*7);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}
   this.pc.use(u);for(const s of[-1,1]){this.pc.set('uSide',s);this.mist.draw();}
   this.pl.use(u);this.lamps.draw();gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null);}};})();
