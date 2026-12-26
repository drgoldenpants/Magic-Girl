// ---------- the dust of the fireworks: it stops falling, hangs glowing in the sky, is drawn inward in long bent streams, faster and faster round the dark middle, and is gone (scene E, a part of the city: the water shows it by itself; the middle: 39h_hole.js, 68e_spell_hole.js) ----------
{const T=SPELLT,VS=()=>CITYVS+SHELLWAY+`uniform vec3 uA,uB,uTc,uRC,uRX,uRY,uRN,uDU,uDV,uDN;uniform float uEm,uRs,uAsp,uFk,uClip,uF,uB0,uPer;layout(location=0)in vec2 aP;out vec3 vC;out float vE;
// seconds since the burst: they stand still when the spell takes hold of them
float age(float f){float t=(f-uB0)/30.,h=(${T.hold}.-uB0)/30.;return t<h?t:h+(1.-exp(-3.6*(t-h)))/3.6;}
float g1,g2,g3,k5,lag,en=0.,rad_=999.;const float KA=1.55;
// uEm: dust of the earlier fireworks. It has gone out and drifts in the sky where they burst, until the spell lets it glow again
vec3 pos(float f){float T_=age(f),l5=lag*T_*.92/(lag+T_*.92);/* never all at the place of the burst, or they would shine there as a ball */vec3 p;if(uEm>.5){float y=2.*g1-1.,h=g3*6.28318,r=sqrt(1.-y*y);p=uC+vec3(r*cos(h),y,r*sin(h))*uS.z*(.25+.85*sqrt(g2))+uW*min(T_,3.);p.y=max(p.y,14.);}else p=grainAt(T_-l5,l5);float a=max(f-${T.hold}.,0.)/30.,hg=smoothstep(0.,1.2,a);p+=hg*vec3(sin(a*1.3+g1*40.),.7*sin(a*1.7+g2*40.),cos(a*1.1+g3*40.))*(2.+3.*g2);
 vec3 q=p-uRC,r=vec3(dot(q,uRX),dot(q,uRY),dot(q,uRN));float l0=max(length(r.xy),6.),ph=atan(r.y,r.x);
 float t0=${T.go}.+4.*g1+16.*smoothstep(30.,280.,l0)*(.6+.4*g3)+34.*g2*g2,D=44.+14.*g3+12.*smoothstep(280.,900.,l0),x=clamp((f-t0)/D,0.,1.),l=l0*pow(1.-pow(x,2.1),.72);en=x;rad_=max(l,.01);l=max(l,.6);
 // five arms, all of the same bend: whoever is caught slides into the nearest one and down along it
 float bend=KA*log(260./l0),n=5.,w0=ph-bend,bn=floor(w0/6.28318*n+.5),c=(bn+.45*(fract(sin(mod(bn,n)*37.7+2.)*91.7)-.5))/n*6.28318+.20*sin(l0*.015+mod(bn,n)*2.1),dp=mod(w0-c+3.14159,6.28318)-3.14159,ga=(.94-.5*g1*g1)*smoothstep(.0,.42,x);
 ph=ph-dp*ga+KA*log(l0/l)*1.0+.9*x*x;
 float md=sin(3.14159*x),w=(1.-ga*.5)*(4.+7.*g2),br=f*.07+g3*17.+l*.05;l+=md*w*.5*sin(br)*smoothstep(0.,60.,l);
 vec3 A=uRC+uRX*cos(ph)*l+uRY*sin(ph)*l+uRN*(r.z*(1.-x*x)+md*10.*sin(ph*2.+l*.02+f*.02)),B=uRC+(uDU*cos(ph)+uDV*sin(ph))*l+uDN*(g1-.5)*l*.10;return mix(A,B,smoothstep(190.,50.,l)*smoothstep(.05,.45,x));}
void main(){float id=float(gl_InstanceID),s=aP.x;k5=mod(id,uPer);float i=floor(id/uPer);star(i);g1=hh(id*1.31+2.7);g2=hh(id*.77+9.1);g3=hh(id*1.93+4.4);lag=k5<.5?0.:(k5-.5+g2*.9)/uPer*uMo.z*.9;k5*=5./uPer;
 float T=(uF-uB0)/30.,hold=smoothstep(${T.hold-5}.,${T.hold+12}.,uF-uEm*(4.+22.*fract(g3*7.+g1*3.)));pos(uF);float e0=en,st=smoothstep(.02,.30,e0);
 // near the eye they are long and faint: a single bright one would only flicker there
 float nr=st*smoothstep(330.,60.,length(uRC-uEye));/* the faster it goes the longer and fainter the threads: the arms glow, they do not flicker */float ln=smoothstep(5034.,5080.,uF)*st;float f=uF-s*mix(1.2,(mix(2.2,4.6,g1*g1)+3.5*nr)*(1.+2.2*ln),st);vec3 a=pos(f),b=pos(f+.3);
 float glim=.80+.35*sin(uF*.11*(1.+g1)+g2*40.),I=(.70+1.5*g2*g2)*glim*hold*(uEm>.5?.55:1.);I=mix(I,(.50+.9*g2*g2)*glim,st)*pow(1.-s,mix(1.35,.8,ln))*smoothstep(-.02,.02+.30*ln,s+.02*(1.-ln))*mix(1.,.27,ln)*(1.-.86*smoothstep(5078.,5102.,uF));I*=smoothstep(2.0,4.6,rad_/max(uRs,.3))*mix(1.,mix(.17,.62,smoothstep(15.,170.,rad_)),st)*smoothstep(1.,.985,en);
 // the light of the middle falls on what comes near it
 I*=1.+.5*exp(-rad_/60.)*st;
 vec3 c=mix(sIn||T/sL>.5&&hh(i+3.3)<.6?uB:uA,uTc,smoothstep(.2,2.5,k5)*.85);/* the spell turns all of them to gold, whatever stands behind them */c=mix(c,mix(vec3(1.,.40,.08),vec3(1.,.58,.20),g1),.92*smoothstep(5001.,5024.,uF));I*=mix(1.,.62,(1.-st)*smoothstep(5004.,5030.,uF))*mix(1.,.45,(1.-st)*smoothstep(190.,80.,rad_)*smoothstep(4998.,5012.,uF));c=mix(c,mix(vec3(1.,.36,.06),vec3(1.,.60,.22),g3),st*(.25+.60*step(.40,g1)));c=mix(c,vec3(1.,.78,.50),.6*st*exp(-rad_/22.));
 vec4 A=uVP*vec4(a,1.),B=uVP*vec4(b,1.);float l=length(a-uEye),w0=mix(.50,.40,st)*(1.-.75*s)*(s<.001?.4:1.),m=max(w0,uPx*l*mix(.80,1.0,hold));vec2 e=(B.xy/B.w-A.xy/A.w)*vec2(uAsp,1.);e=length(e)>1e-7?normalize(e):vec2(0.,1.);
 float hz=exp(-l*.00030*exp(-a.y*.0016));{vec3 zz=uRC-uEye;float D_=length(zz),al=dot(a-uEye,zz/D_),of=length(a-uEye-zz/D_*al);I*=smoothstep(2.7,3.5,of*D_/max(al,.1)/max(uRs,.01));}/* no grain before the dark middle */vC=c*I*3.*hz*min(1.,w0/m)*smoothstep(3.,16.,l)*mix(1.,.10+.90*smoothstep(30.,330.,l),st)*(a.y<uClip?0.:1.);vE=aP.y;A.xy+=vec2(-e.y/uAsp,e.x)*aP.y*m*2.*uFk/l*A.w-vec2(e.x/uAsp,e.y)*s*uPx*uFk*4.5*A.w;/* never shorter than it is wide */gl_Position=A.w<1.?vec4(2.,2.,2.,1.):A;}`;
 // dust from behind the eye: it comes past her on all sides, each grain on a long bent way of its own round the line of her flight, and winds down into the middle
 const VS2=CITYVS+`uniform vec3 uRC,uRX,uRY,uRN,uDU,uDV,uDN;uniform float uRs,uAsp,uFk,uClip,uF;layout(location=0)in vec2 aP;out vec3 vC;out float vE;float h(float a){return fract(sin(a*12.9898+4.1)*43758.5453);}
float i_,rad_;float far(float f){float t=f-${SPELLP.A}.,g=max(f-${SPELLP.GO}.,0.);return ${(-SPELLP.s(SPELLP.A)).toFixed(3)}-(2.25*t+.0046*g*g*g/3.);}
vec3 at(float x,float f0){float r0=7.+46.*h(i_+3.)*h(i_+3.),bn=floor(h(i_+5.)*5.),ph=(bn+.8*(h(i_+6.)-.5))/5.*6.28318,z0=far(f0)+25.+30.*h(i_+7.),e=x*x*(1.6-.6*x),z=z0*(1.-e),l=mix(r0,64.+40.*h(i_+8.),smoothstep(0.,.62,x))*pow(max(1.-x*x*x*x,0.),.7);rad_=length(vec2(l,z));ph+=.9*x+1.55*log(110./max(l,2.))+f0*.02;
 vec3 A=uRC-uRN*z+uRX*cos(ph)*l+uRY*sin(ph)*l,B=uRC+(uDU*cos(ph)+uDV*sin(ph))*l;return mix(A,B,smoothstep(.72,.97,x));}
void main(){i_=float(gl_InstanceID);float D=40.+22.*h(i_+1.),f0=${T.go+6}.+${HOLE.GULP-T.go-24}.*h(i_+2.),s=aP.x,x=(uF-f0)/D;if(x<=0.||x>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec3 a=at(max(x-s*7./D,0.),f0);float r1=rad_;vec3 b=at(max(x-s*7./D,0.)+.3/D,f0);vec4 A=uVP*vec4(a,1.),B=uVP*vec4(b,1.);if(A.w<1.||B.w<1.){gl_Position=vec4(2.,2.,2.,1.);return;}float l=length(a-uEye),w0=.055*(1.-.7*s),m=max(w0,uPx*l*.8);vec2 e=(B.xy/B.w-A.xy/A.w)*vec2(uAsp,1.);e=length(e)>1e-7?normalize(e):vec2(0.,1.);
 float I=smoothstep(0.,.08,x)*smoothstep(-.02,.30,s)*pow(1.-s,1.2)*1.5*(.8+1.6*h(i_+9.)*h(i_+9.))*smoothstep(2.2,5.,r1/max(uRs,.3))*mix(.25,1.,smoothstep(15.,120.,r1));
 vC=mix(vec3(1.,.42,.09),vec3(1.,.72,.38),h(i_+8.5))*I*.62*(1.-.84*smoothstep(5078.,5102.,uF))*min(1.,w0/m)*smoothstep(8.,90.,l)*(a.y<uClip?0.:1.);vE=aP.y;A.xy+=vec2(-e.y/uAsp,e.x)*aP.y*m*2.*uFk/l*A.w;gl_Position=A;}`;
 // the light of the middle on the haze over the water
 const VSH=CITYVS+`layout(location=0)in vec2 aP;uniform vec3 uRC,uRX,uRY;uniform float uR;out vec2 vU;out vec3 vP;void main(){vU=aP;vP=uRC+(uRX*vU.x+uRY*vU.y)*uR;gl_Position=uVP*vec4(vP,1.);}`;
 const FSH=CITYFS.replace('layout(location=1)out vec4 vel;','')+`in vec2 vU;in vec3 vP;uniform float uK;void main(){if(vP.y<uClip)discard;float r=length(vU);if(r>1.)discard;float n=n2(vU*2.6+uFr*.012),g=(exp(-r*r*26.)*.55+exp(-r*5.5)*.20*(.7+.6*n))*smoothstep(1.,.55,r);o=vec4(vec3(1.,.47,.15)*g*uK,0.);}`;
 // the grains also cover what is behind them, so they have one colour before the dark mountain and before the light sky: else its slanting edge would cut the swirl in two
 const FSG=`in vec3 vC;in float vE;layout(location=0)out vec4 o;void main(){float e=1.-vE*vE;vec3 c=vC*e*e;o=vec4(c,clamp(max(c.r,max(c.g,c.b))*.55,0.,.6));}`;
 // and between them hangs a golden haze, from the mountain to the sea
 const FSZ=CITYFS.replace('layout(location=1)out vec4 vel;','')+`in vec2 vU;in vec3 vP;uniform float uK;void main(){if(vP.y<uClip)discard;float r=length(vU);if(r>1.)discard;float a=atan(vU.y,vU.x)+2.2*log(max(r,.02)),n=n2(vec2(cos(a),sin(a))*2.2+r*3.+uFr*.006)*.6+n2(vec2(cos(a),sin(a))*5.+r*7.-uFr*.010)*.4,m_=smoothstep(.02,-.30,vU.x*1.0),/* thick only on the side of the mountain, whose slanting edge it takes away; the moon stays free */g=(.22+.78*m_)*smoothstep(10.,150.,vP.y)*smoothstep(1.,.50,r)*smoothstep(.01,.16,r)*(.72+.45*smoothstep(.25,.75,n))*uK;o=vec4(mix(vec3(.40,.25,.13),vec3(.150,.105,.165),m_)*g,min(g*.80,.9));}`;
 CITY.part.spell={init(){const v=[],I=[],N=16;for(let i=0;i<=N;i++){const s=(i/N)**1.2;v.push(s,-1,s,1);if(i<N)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}this.m=new Mesh(new Float32Array(v),[2],I);this.q=new Mesh(new Float32Array([-1,-1,1,-1,-1,1,1,1]),[2],[0,1,2,1,3,2]);
   this.p=new Prog('dust0',FSG,VS());this.p2=new Prog('dust2',FS_FIREW,VS2);this.hz=new Prog('dust3',FSZ,VSH);this.h=new Prog('dust1',FSH,VSH);},
  draw(){},
  glow(X){const f=X.f;if(!JOURNEY||X.pass==='pano'||f<T.hold-5||f>HOLE.CUT+1)return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);const Z=SPELLP,W_={uRC:Z.C,uRX:Z.X,uRY:Z.Y,uRN:Z.N,uDU:HOLE.U,uDV:HOLE.V,uDN:HOLE.N,uRs:HOLE.rs(f),uF:f,uAsp:ASP,uFk:X.cam.F},inst=(m,n)=>{gl.bindVertexArray(m.vao);gl.drawElementsInstanced(gl.TRIANGLES,m.idx,gl.UNSIGNED_INT,0,n);gl.bindVertexArray(null);};
   const k=HOLE.glow(f)*sstep(18,90,HOLE.far(f));if(k>.002){this.h.use({...X.u,...W_,uR:150,uK:.26*k});this.q.draw();}
   {const kz=.92*glide5(T.go,T.go+34,f)*(1-glide5(T.full-6,T.full+20,f));gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);if(kz>.004){this.hz.use({...X.u,...W_,uR:560,uK:kz});this.q.draw();}}
   /* in the mirror of the sea they are one soft glow: single grains lay there as large flakes, like leaves */const mi_=X.pass==='mirror'?{uPx:X.u.uPx*3.4}:{};for(const q of SHELLS.list())if(q.own){const per=Math.round(1650/q.K.n);this.p.use({...X.u,...SHELLS.way(q),...W_,...mi_,uS:[0,(f-q.f)/FPS,q.R,q.seed],uB0:q.f,uPer:per,uEm:0});inst(this.m,q.K.n*per);}
   for(const q of SHELLS.list())if(!q.own){this.p.use({...X.u,...SHELLS.way(q),...W_,...mi_,uS:[0,(f-q.f)/FPS,q.R,q.seed],uB0:q.f,uPer:3,uEm:1});inst(this.m,1100);}
   gl.blendFunc(gl.ONE,gl.ONE);if(f>T.go+6&&X.pass==='main'){this.p2.use({...X.u,...W_});inst(this.m,2600);}
   gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.disable(gl.BLEND);}};
 CITY.order.push('spell');}
