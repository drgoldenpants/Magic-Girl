// ---------- link 3 ('shaft'): a cave in a sea rock, an old storm drain, a shaft with rungs, out of a manhole into the city ----------
// Metres. Drain frame: z ahead, x to the left, the water at y=-2. Mouth of the cave at z=UTUN.zm, brick headwall of the drain at z=-8, the shaft stands at z=sz and ends in the street at y=yg.
// The thing stands still: up to x=-hold/2 it is seen by scene D's own camera of that picture, from x=hold/2 on by the city's camera (CITY.cam: along the drain, a bend of 6 m, 9.5 m straight up).
// In between both worlds stand still and she flies on inside. CITY.part.hole (below) is the same shaft, its frame and its cover as solid things in the city.
const UTUN={zm:-36,ze:54,enter:-24,
 cx:z=>{const s=sin(PI*clamp((z+28)/64));return 2.8*s*s;},
 slope:z=>(UTUN.cx(z+.5)-UTUN.cx(z-.5)),
 // the two cameras in the tunnel frame, computed once
 rig(){if(this.R)return this.R;const keep=[CAMX,CAMO,JX],A=journeyFlight(3);CAMX=CAMO=JX=null;
  const FA=Array.from({length:A.N+1},(_,i)=>CAMS.D(min(LEGS[3].a+i,LEGS[3].b-.01)).F);[CAMX,CAMO,JX]=keep;
  const cut=JT().cut[3],h=LINKS[3].hold/2,up=[0,1,0],at=(q,x)=>{const i=clamp(cut+x-q.a,0,q.N),k=min(floor(i),q.N-1),t=i-k,w=camBetween(q.w,i);return{w,v:V.mix(q.v[k],q.v[k+1],t),k,t};},
   pos=x=>at(A,x).w.slice(12,15),M0=pos(this.enter),a=(()=>{const d=V.sub(pos(-h),pos(-h-10));return V.norm([d[0],0,d[2]]);})(),X=V.cross(up,a),
   vecD=v=>[V.dot(v,X),v[1],V.dot(v,a)],
   camD=x=>{const c=at(A,x),w=c.w,p=V.sub(w.slice(12,15),[M0[0],0,M0[2]]);return{eye:[V.dot(p,X),w[13]-2,V.dot(p,a)+this.zm],r:vecD(w.slice(0,3)),u:vecD(w.slice(4,7)),b:vecD(w.slice(8,11)),vel:vecD(c.v),F:mix(FA[c.k],FA[c.k+1],c.t)};},
   S0=camD(-h),z0=S0.eye[2],v0=S0.vel[2];
  let E=null;const exit=()=>{if(E)return E;const B=journeyFlight(4),v1=Math.hypot(...at(B,h).v),q1=z0+h*(v0+v1),W0=at(B,h).w,mx=CITY.EX[0],mz=CITY.EX[1],g=CITY.path().g,
   zq=q1+W0[14],dy=W0[13]+.15,sz=zq-mz,yg=g-dy,
   vecF=v=>[-v[0],v[1],-v[2]],
   camF=x=>{const c=at(B,x),w=c.w,z=zq-w[14];return{eye:[mx-w[12]+this.cx(z),w[13]-dy,z],r:vecF(w.slice(0,3)),u:vecF(w.slice(4,7)),b:vecF(w.slice(8,11)),vel:vecF(c.v),F:B.F1};},
   angles=c=>{const f=V.mul(c.b,-1),r0=V.norm(V.cross(f,up)),u0=V.cross(r0,f);return[Math.atan2(f[0],f[2]),Math.asin(clamp(f[1],-1,1)),Math.atan2(V.dot(c.r,u0),V.dot(c.r,r0))];},
   S1=camF(h);return E={v1,q1,zq,dy,sz,yg,camF,S1,g0:angles(S0),g1:angles(S1)};};
  const cam=x=>{if(x<=-h)return camD(x);const{v1,camF,S1,g0,g1}=exit();if(x>=h)return camF(x);
   const t=x+h,k=sstep(-h,h,x),z=z0+v0*t+(v1-v0)*t*t/(4*h),sl=this.slope(z),curv=(this.slope(z+5)-this.slope(z-5))/10,v=v0+(v1-v0)*t/(2*h),
    yaw=mix(g0[0],g1[0],k)+Math.atan(sl),pitch=mix(g0[1],g1[1],k),roll=mix(g0[2],g1[2],k)-clamp(curv*6,-.15,.15)*sstep(-h,-h+10,x)*sstep(h,h-10,x),
    f=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)],r0=V.norm(V.cross(f,up)),u0=V.cross(r0,f),c=cos(roll),s=sin(roll);
   return{eye:[mix(S0.eye[0]-this.cx(z0),S1.eye[0]-this.cx(exit().q1),k)+this.cx(z),mix(S0.eye[1],S1.eye[1],k),z],r:r0.map((q,i)=>q*c+u0[i]*s),u:u0.map((q,i)=>q*c-r0[i]*s),b:V.mul(f,-1),vel:[sl*v,0,v],F:Math.exp(mix(Math.log(S0.F),Math.log(S1.F),k))};};
  return this.R={cam,exit,sun:vecD(SUN_D),M0,a,X,z0,v0,
   toD:p=>[M0[0]+X[0]*p[0]+a[0]*(p[2]-this.zm),p[1]+2,M0[2]+X[2]*p[0]+a[2]*(p[2]-this.zm)]};}};
const FS_VTUNNEL=`in vec2 uv;out vec4 o;uniform sampler3D uNoi;uniform mat4 uCam;uniform vec3 uEye;uniform float uF,uAsp,uX,uPx,uOcc;uniform vec3 uSun,uR1,uU1,uB1;uniform float uSz,uYg,uT;uniform sampler2D uDep;
const float ZM=-36.,ZE=54.,R0=4.3,FL=-2.;const vec3 COLD=vec3(.85,.93,1.),WARM=vec3(1.,.55,.2);
// how far the camera's exposure has followed her into the dark: from the daylight outside, the night at the other end is as black as the cave
float cxz(float z){float s=sin(3.14159265*clamp((z+28.)/64.,0.,1.));return 2.8*s*s;}
vec2 tq(vec3 p){return vec2(p.x-cxz(p.z),p.y-1.1);}
float nz(vec3 p){return textureLod(uNoi,p,0.).r;}
float rough(float z){return 1.-smoothstep(-24.,-14.,z);}
float roughP(vec3 p){if(p.z<-30.||p.z>-7.)return rough(p.z);return rough(p.z+(nz(p*vec3(.13,.13,.07)+.5)-.5)*20.);}
float rib(float z){float d=abs(mod(z,6.)-3.);return 1.-smoothstep(.28,.42,d);}
// radius of the bore
float ridged(vec3 p){return 1.-abs(nz(p)*2.-1.);}
float bore(vec3 p,vec2 q){float k=roughP(p),r=R0;
 if(k>0.){float an=atan(q.x,q.y),a=nz(p*vec3(.060,.060,.026)),b=ridged(p*vec3(.115,.115,.050)+.31),c=ridged(p*vec3(.25,.25,.10)+.7);
  float m=exp(-(p.z-ZM)*(p.z-ZM)/80.),up=max(0.,cos(an));
  r+=k*(-(a-.47)*3.4-(b-.65)*2.3-(c-.65)*.45+.2)+m*(.7+1.3*up*up*up+(nz(vec3(an*.42,.2,.6))-.45)*4.+(ridged(vec3(an*1.1,.7,p.z*.04))-.6)*1.6);}
 if(k<1.){float an=atan(q.x,q.y),ca=abs(abs(an)-1.93),cb=abs(abs(an)-2.13),cc=abs(abs(an)-.22);r-=(1.-k)*(.30*rib(p.z)+.13*(1.-smoothstep(.02,.055,ca))+.10*(1.-smoothstep(.015,.04,cb))+.07*(1.-smoothstep(.015,.04,cc)));}
 return r;}
// a massive sea stack with ledges: outline and face of the rock that the cave is in
float rockOut(vec3 p){float x=p.x+2.;float w=(x<0.?21.:16.)*(1.-.42*smoothstep(8.,46.,p.z+(nz(vec3(p.x*.03,.2,p.z*.05))-.5)*14.)),s=max(0.,1.-x*x/(w*w));float top=-3.+13.5*pow(s,.38)+4.5*exp(-(x+9.)*(x+9.)/22.)+2.0*exp(-(x-5.)*(x-5.)/12.);
 float a=nz(vec3(p.x*.040,.37,p.z*.03)),b=ridged(vec3(p.x*.10,p.y*.08,.83));top-=4.*smoothstep(6.,48.,p.z);return (p.y-top-(a-.5)*8.-(b-.65)*2.2)*.5;}
float faceZ(vec3 p){vec2 w=vec2(p.x+p.y*.22,p.y);float a=nz(vec3(w.x*.040,w.y*.030,.63)),b=ridged(vec3(w.x*.095,w.y*.045,.11)),c=ridged(vec3(p.x*.22,p.y*.2,.4)),l=nz(vec3(p.x*.022,p.y*.17+p.x*.015,.9));
 return ZM+2.0-(a-.5)*8.-(b-.65)*3.8-(c-.65)*.8-(smoothstep(.35,.65,l)-.5)*.9+max(0.,p.y-3.)*.34+abs(p.x)*.09;}
// its back, sloping into the sea behind the chamber
float backZ(vec3 p){float a=nz(vec3(p.x*.045,p.y*.03,.31)),b=ridged(vec3(p.x*.10,p.y*.05,.57));return uSz+11.-max(0.,p.y-1.)*1.15-abs(p.x+2.)*.22+(a-.5)*9.+(b-.65)*4.;}
const float ZW=-8.,RD=2.05,YC=-.25,RS=1.2;
// the drain: a brick pipe with two iron pipes along the wall, the chamber under the shaft, the shaft with its rungs and cables
float pipeAir(vec3 p){vec2 q=vec2(p.x-cxz(p.z),p.y-YC);float j=1.-smoothstep(.10,.22,abs(mod(p.z,3.2)-1.6));float d=RD-.09*j-length(q);
 d=min(d,min(length(q-vec2(1.55,.95))-.13,length(q-vec2(1.80,.45))-.075));
 return min(d,min(p.z-ZW+.6,uSz-4.-p.z));}
float chamberAir(vec3 p){vec3 b=abs(p-vec3(0.,1.25,uSz-2.))-vec3(2.3,3.6,4.4)+.35;float d=.35-length(max(b,0.))-min(max(b.x,max(b.y,b.z)),0.);
 vec2 o=vec2(p.x+.75,p.y+.35);float side=min(.95-length(o),min(p.z-uSz,uSz+2.9-p.z));d=max(d,side);
 d=min(d,max(length(vec2(abs(mod(o.x+.16,.32)-.16),p.z-uSz-2.55))-.035,length(o)-1.02));d=min(d,length(vec2(length(o)-1.02,p.z-uSz-2.45))-.11);
 // ledges along the walls above the water and a pipe across under the roof
 d=min(d,max(1.75-abs(p.x),p.y+1.45));d=min(d,length(vec2(p.y-3.9,p.z-uSz-1.7))-.16);return d;}
// the manhole: the iron cover pushed aside still lies over one edge of the opening (centre CV beside the axis of the shaft), a ring of small holes near its rim
const vec2 CV=vec2(-.972,1.296);
vec2 coverQ(vec3 p){return vec2(p.x-CV.x,p.z-uSz-CV.y);}
float coverSD(vec3 p){vec2 v=vec2(length(coverQ(p))-1.25,abs(p.y-(uYg-.065))-.045);return min(max(v.x,v.y),0.)+length(max(v,0.));}
vec2 holeAt(int i){float a=float(i)*6.2831853/32.;return CV+1.05*vec2(cos(a),sin(a));}
float shaftAir(vec3 p){vec2 q=vec2(p.x,p.z-uSz);float ring=1.-smoothstep(.02,.05,abs(mod(p.y,.9)-.45)),h=uYg-p.y;
 // at the mouth: the lip of the iron frame, below it the road cut open: setts, sand, concrete, each a little broken
 float rad=h<.10?RS-.06:(h<1.05?RS+.02+(h>.36&&h<.62?.20:.12)*nz(p*vec3(1.7,2.3,1.7)):RS-.025*ring);float d=min(rad-length(q),p.y-3.5);
 // rungs, and two cables in brackets
 float ry=mod(p.y,.32)-.16;d=min(d,max(length(vec2(ry,q.y-(RS-.17)))-.026,abs(q.x)-.21));d=min(d,max(length(vec2(abs(q.x)-.21,ry))-.022,abs(q.y-(RS-.08))-.10));
 d=min(d,min(length(q-vec2(-RS+.11,.28))-.035,length(q-vec2(-RS+.11,.14))-.025));return d;}
float drainAir(vec3 p){return max(max(pipeAir(p),chamberAir(p)),shaftAir(p));}
// >0 in the open
float map(vec3 p){vec2 q=tq(p);float rr=length(q);float d=min(bore(p,q)-rr,ZW-p.z);
 if((p.z<ZM+16.||rr>R0+3.6)&&!(uEye.z>ZW-6.&&p.z>ZW-6.)){d=max(d,max(faceZ(p)-p.z,rockOut(p)));if(p.z>uSz-14.)d=max(d,(p.z-backZ(p))*.6);}
 if(p.z>ZW-1.&&(p.y<5.||uEye.z>ZM)){d=max(d,drainAir(p));if(p.y>uYg-1.)d=min(d,coverSD(p));}   // seen from the sea the shaft has no hole in the roof of the rock
 return d;}
vec3 normal(vec3 p,float e){vec2 k=vec2(1.,-1.);return normalize(k.xyy*map(p+k.xyy*e)+k.yyx*map(p+k.yyx*e)+k.yxy*map(p+k.yxy*e)+k.xxx*map(p+k.xxx*e));}
// lamp rows: angle from the top, place along z (period 9), colour
void lamp(vec3 p,vec3 n,vec3 rd,vec2 q,float ang,float off,vec3 col,float pw,float gloss,inout vec3 dif,inout vec3 spc){
 float m=mod(p.z-off+4.5,9.)-4.5,dz=sign(m)*max(0.,abs(m)-1.7),lz=p.z-dz,on=smoothstep(-22.,-12.,lz)*(1.-smoothstep(50.,54.,lz));if(on<=0.)return;
 vec2 lp=vec2(sin(ang),cos(ang))*(R0-.55);vec3 l=vec3(lp-q,-dz);float d2=dot(l,l);l/=sqrt(d2)+1e-4;float a=on*pw/(1.+d2*.34);
 dif+=col*a*max(0.,dot(n,l)*.8+.2);spc+=col*on*pw*pow(max(0.,dot(reflect(rd,n),l)),gloss)/(1.+d2*.06);}
vec3 shade(vec3 p,vec3 n,vec3 rd,float fine){vec2 q=tq(p);float k=roughP(p),an=atan(q.x,q.y),d0=p.z-faceZ(p),outer=max(max(1.-smoothstep(-.5,2.6,d0),smoothstep(R0+2.4,R0+4.0,length(q))),smoothstep(.15,.6,-n.z)*(1.-smoothstep(4.,9.,d0)));
 float g1=nz(p*.31+.13),g2=nz(p*1.15+.57),g3=nz(p*3.1+.29);
 vec3 rock=mix(vec3(.15,.17,.19),vec3(.25,.27,.28),smoothstep(.3,.75,nz(p*.12+.4)))*(.92+.16*g1*(1.-k));
 float streak=textureLod(uNoi,vec3(an*.9,p.z*.11,.4),0.).g;
 // no fine grain at the portal: the smear would draw it out into teeth along the rim
 float smoothEnd=smoothstep(ZE-5.,ZE-2.5,p.z);g1=mix(g1,.5,smoothEnd);g2=mix(g2,.5,smoothEnd);g3=mix(g3,.5,smoothEnd);streak=mix(streak,0.,smoothEnd);
 vec3 conc=vec3(.40,.42,.44)*(.80+.34*g1)*(.90+.2*g2)*(1.-.28*smoothstep(.45,.8,streak));
 float joint=1.-.45*(1.-smoothstep(.0,.07,abs(mod(p.z+1.5,3.)-1.5)));conc*=mix(joint,1.,rib(p.z));conc=mix(conc,vec3(.52,.54,.55),rib(p.z)*.6);
 float ca=min(min(abs(abs(an)-1.93)-.01,abs(abs(an)-2.13)),abs(abs(an)-.22));conc=mix(vec3(.035,.04,.05),conc,smoothstep(.015,.045,ca));
 // painted band low on the wall
 conc=mix(conc,mix(vec3(.62,.64,.66),vec3(.80,.22,.08),step(.5,fract(p.z/3.))),(1.-smoothstep(.022,.04,abs(abs(an)-2.36))));
 rock*=mix(.94+.12*g2,1.,k*(1.-outer));vec3 alb=mix(conc,rock,k);float gloss=mix(46.,22.,k);
 vec3 dif=vec3(.035,.050,.062),spc=vec3(0.);
 // daylight that comes in through the mouth
 float day=p.z<ZM?1.:exp(-(p.z-ZM)*.13);vec3 ld=normalize(vec3(-.25,.45,-1.));dif+=vec3(.12,.27,.32)*day*(.25+.9*max(0.,dot(n,ld)));spc+=vec3(.35,.70,.78)*day*pow(max(0.,dot(reflect(rd,n),ld)),12.)*.5;
 // cold light from the sea below on the wet rock
 dif+=vec3(.05,.20,.23)*day*k*max(0.,-n.y*.7+.3);
 const float near0=1.;
 // glimmer of the water on the wet rock
 float ca1=nz(vec3(p.x*.13,p.y*.13,p.z*.05)+.19),caus=smoothstep(.5,.75,ca1)*smoothstep(3.5,-1.5,p.y);
 float face=max(0.,dot(n,normalize(vec3(-q*.12,-1.))));dif+=near0*k*(vec3(.07,.13,.18)*(.25+1.1*face)+vec3(.08,.24,.27)*caus*.4);
 spc+=near0*k*vec3(.13,.24,.30)*pow(max(0.,dot(reflect(rd,n),normalize(vec3(-q.x*.25,-1.,-.35)))),7.)*.9;
 if(k>0.&&outer<1.){
  for(int i=0;i<3;i++){float zz=i==0?-31.:(i==1?-24.:-17.5),sx=i==1?-1.:1.;vec3 l=vec3(sx*2.4-q.x,2.0-q.y,zz-p.z);float d2=dot(l,l);l*=inversesqrt(d2+1e-4);vec3 cl=(i==2?vec3(.55,.72,.95):vec3(.20,.50,.60))*.45;
   dif+=cl*near0*k*max(0.,dot(n,l))*8./(3.+d2*.55);spc+=cl*near0*k*pow(max(0.,dot(reflect(rd,n),l)),10.)*6./(4.+d2*.2);}}
 {float in_=smoothstep(ZM+7.,ZM+19.,p.z)*(1.-smoothstep(ZW-.5,ZW+.5,p.z))*k*(1.-outer);
  if(in_>0.){vec3 lw=vec3(0.,.2,ZW+1.5)-p;float d2=dot(lw,lw);lw*=inversesqrt(d2+1e-4);float a_=in_*46./(8.+d2*.22);dif+=vec3(1.,.55,.22)*a_*.55*max(0.,dot(n,lw)*.85+.15);spc+=vec3(1.,.62,.28)*a_*pow(max(0.,dot(reflect(rd,n),lw)),14.)*1.6;
   float sh=smoothstep(.58,.76,nz(vec3(p.x*.34,p.y*.34+uT*.02,p.z*.21)+.3))*smoothstep(4.,-1.5,p.y);dif+=vec3(.10,.34,.40)*in_*sh*2.2;}}
 float wet=mix(.16,.75,k)*(1.+.6*(1.-smoothstep(.1,1.6,p.y-FL)));
 vec3 c=alb*dif+spc*wet*mix(.55+.9*g3,.95+.2*g2,k)*.55;
 // outside: the colours and the sun of the rocks of this coast
 if(outer>0.){float sky=max(0.,n.y*.6+.4),sun=max(0.,dot(n,uSun));
  float t1=nz(p*.045+.21),crk=ridged(vec3(p.x*.21+p.y*.05,p.y*.06,p.z*.15+.27)),strata=nz(vec3(p.x*.03+p.z*.02,p.y*.30+p.x*.04,.77));
  vec3 base=mix(vec3(.21,.185,.155),vec3(.43,.37,.29),smoothstep(.34,.66,t1*.6+strata*.4));base=mix(base,vec3(.37,.36,.34),smoothstep(.45,.75,nz(p*.09+.63)));
  base*=(.72+.56*g1)*(.84+.32*g2)*(1.-.45*smoothstep(.84,.98,crk));
  float grass=smoothstep(.50,.80,n.y+(g1-.5)*.7)*smoothstep(3.,8.,p.y+(t1-.5)*9.);base=mix(base,mix(vec3(.22,.25,.08),vec3(.45,.43,.15),g2)*(.8+.4*g3),grass);
  float wet=smoothstep(1.9,.3,p.y-FL+2.2*(g1-.45));base=mix(base,vec3(.34,.20,.16)*(.6+.8*g2),wet*.75);base*=mix(.35,1.,smoothstep(.05,.7,p.y-FL+(g2-.5)));
  vec3 oc=base*mix(.55,1.,smoothstep(0.,3.5,length(q)-R0-.3))*(vec3(.30,.38,.50)+vec3(.20,.30,.44)*sky+vec3(1.35,1.20,.95)*sun);
  c=mix(c,oc,outer);}
 // foam and the white water at the foot
 float foot=1.-smoothstep(.0,1.5,p.y-FL-(nz(p*.45+vec3(0.,0.,.2))-.4)*2.2);float fo=foot*smoothstep(.36,.62,nz(p*.7+.8)*.6+nz(p*1.7+.2)*.4+foot*.12);
 c=mix(c,mix(vec3(.20,.36,.42),vec3(.80,.86,.88),max(outer,day))*(.7+.3*g2),fo*k*max(day,outer)*.85);
 // wet dark line above the water
 c*=1.-.45*k*(1.-smoothstep(.0,1.1,p.y-FL))*(1.-fo);
 return c;}
vec3 fogIn(vec3 c,float t){return mix(vec3(.004,.009,.014),c,exp(-max(0.,t-7.)*mix(.028,.085,smoothstep(ZM+1.,ZM-14.,uEye.z))));}
// share of the pixel hidden by something of the scene standing nearer than tt
float nearer(float tt){if(uOcc<.5)return 0.;vec2 px=3./vec2(textureSize(uDep,0));float n=0.;
 // five places round the pixel, and most have to agree: lone specks of the distance picture hide nothing
 for(int i=0;i<5;i++){vec2 k=i==4?vec2(0.):vec2(i<2?-1.:1.,i==0||i==2?-1.:1.);float s=texture(uDep,uv+k*px).z;if(s>0.&&s<3500.&&s<tt-1.-tt*.01)n+=1.;}
 return smoothstep(2.,4.,n);}
// the caged lamps: drain lamps every 7 m on alternate sides, one in the chamber, two in the shaft
int lampN(){return 10;}
vec4 lampAt(int i){if(i>=8)return i==8?vec4(2.05,.9,uSz-.2,.8):vec4(-1.9,.6,uSz-5.2,.7);if(i<5){float z=ZW+2.+float(i)*5.5,sx=(i&1)==0?-1.:1.;return vec4(sx*1.45+cxz(z),YC+1.30,z,z<uSz-6.?1.:0.);}
 if(i==5)return vec4(-2.05,2.9,uSz-3.4,1.);if(i==6)return vec4(.93,7.6,uSz-.55,.55);return vec4(-.93,11.8,uSz-.45,.45);}
vec3 shadeD(vec3 p,vec3 n,vec3 rd){
 bool shaft=p.y>4.9&&length(vec2(p.x,p.z-uSz))<RS+.3,cham=!shaft&&chamberAir(p)>-.3;vec2 q=vec2(p.x-cxz(p.z),p.y-YC);
 float g1=nz(p*.37+.13),g2=nz(p*1.3+.57),g3=nz(p*4.1+.29);vec3 alb;float wet=.25;
 if(shaft){float an=atan(p.x,p.z-uSz);alb=vec3(.34,.34,.33)*(.55+.9*g2)*(.8+.4*g3);alb*=1.-.6*(1.-smoothstep(.02,.06,abs(mod(p.y,.9)-.45)));
  alb*=1.-.45*smoothstep(.45,.75,nz(vec3(an*.7,p.y*.05,.4)));wet=.6*smoothstep(.45,.7,nz(vec3(an*.5,p.y*.08,.8)));
  // cast rings: joints that catch the light, lifting holes, seams between the segments, water seeping out and rust under the irons, moss towards the top
  {float ry_=mod(p.y,.9)-.45,fade=1.-smoothstep(.03,.09,length(p-uEye)*uPx),sg=fract(an*4./6.2831853+.5*mod(floor((p.y-.45)/.9),2.))-.5;vec3 rad_=vec3(sin(an),0.,cos(an)),tg=vec3(cos(an),0.,-sin(an));
   n=normalize(n+fade*(vec3(0.,sign(ry_),0.)*(1.-smoothstep(.02,.10,abs(ry_)))*.9+tg*sign(sg)*(1.-smoothstep(.002,.018,abs(sg)))*.8+(tg*(nz(p*3.7)-.5)+vec3(0.,nz(p*3.7+.5)-.5,0.))*.7));
   alb*=1.-.55*fade*(1.-smoothstep(.004,.016,abs(sg)));alb*=1.-.6*(1.-smoothstep(.035,.055,length(vec2((abs(sg)-.22)*1.88,mod(p.y,.9)-.70))))*fade;
   float seep=smoothstep(.56,.72,nz(vec3(an*1.9,p.y*.045+uT*.006,.27)))*smoothstep(.0,.5,fract((p.y-.45)/.9));alb*=1.-.42*seep;wet=max(wet,seep*1.3);
   float rust=smoothstep(.45,.75,nz(vec3(an*3.1,p.y*.11,.91)))*(1.-smoothstep(.30,.85,abs(an)));alb=mix(alb,vec3(.22,.085,.025)*(.6+.8*g3),rust*.8);
   alb=mix(alb,vec3(.07,.12,.045)*(.5+g3),smoothstep(4.5,1.0,uYg-p.y)*smoothstep(.52,.68,g1+.15*(g2-.5))*.85);}
  if(length(vec2(p.x,p.z-uSz))<RS-.04)alb=vec3(.16,.11,.085)*(.6+g3);                      // rungs, cables: rusty iron
  if(p.y>uYg-.28)alb=vec3(.10,.10,.11)*(.7+.6*g3),wet=.9;}                                  // the iron rim
 else{ // bricks in courses
  float an=cham?0.:atan(q.x,q.y),u=cham?(abs(n.x)>.5?p.z:p.x):p.z,v=cham?(abs(n.y)>.6?p.z:p.y):an*RD;
  float row=floor(v/.16),bu=u/.36+.5*mod(row,2.);float fade=1.-smoothstep(.03,.08,length(p-uEye)*uPx);
  float mort=max(1.-smoothstep(.04,.16,abs(fract(v/.16)-.5)*-1.+.5),1.-smoothstep(.02,.09,.5-abs(fract(bu)-.5)));
  // each brick is rounded at its edges and sits a little askew, so the lamps find light and shadow in the joints
  vec3 tu=cham?(abs(n.x)>.5?vec3(0.,0.,1.):vec3(1.,0.,0.)):vec3(0.,0.,1.),tv=cham?(abs(n.y)>.6?vec3(0.,0.,1.):vec3(0.,1.,0.)):vec3(cos(an),-sin(an),0.);
  float eu=fract(bu)-.5,ev=fract(v/.16)-.5,h1=fract(sin(dot(vec2(row,floor(bu)),vec2(39.34,11.135)))*24634.6345),h2=fract(h1*57.31);
  float gone=step(.986,h1)*fade*(1.-smoothstep(.22,.50,max(abs(ev),abs(eu))+(nz(p*7.3)-.5)*.45)),chip=step(.90,h2)*smoothstep(.55,.85,nz(p*5.7+.4)+(abs(eu)+abs(ev))*.45-.2)*fade;
  float bv=smoothstep(.27,.47,abs(ev))*sign(ev),bh=smoothstep(.36,.48,abs(eu))*sign(eu);
  n=normalize(n+fade*(tv*(bv*.95+(h2-.5)*.22)+tu*(bh*.75+(h1-.5)*.25)));
  if(gone>0.)n=normalize(n-tv*sign(ev)*smoothstep(.12,.46,abs(ev))*1.6-tu*sign(eu)*smoothstep(.3,.48,abs(eu))*1.2);
  float r=fract(sin(dot(vec2(row,floor(bu)),vec2(12.9898,78.233)))*43758.5453);
  alb=mix(vec3(.30,.135,.085),vec3(.22,.17,.13),r)*(.65+.7*g2)*(.85+.3*g3);alb=mix(alb,vec3(.30,.29,.26)*(.7+.5*g3),mort*fade);
  alb*=(1.-.55*gone)*(1.-.45*chip)*(1.-.30*mort*fade*step(0.,-ev));
  if(cham&&abs(length(vec2(p.x+.75,p.y+.35))-1.02)<.14)alb=vec3(.30,.29,.27)*(.55+.9*g2);
  if(cham&&p.z>uSz+2.45&&length(vec2(p.x+.75,p.y+.35))<1.)alb=vec3(.14,.085,.05)*(.5+g3);
  if(cham&&(abs(p.y-2.6)<.14||(abs(p.x)>1.7&&p.y<-1.38)||length(vec2(p.y-3.9,p.z-uSz-1.7))<.2))alb=vec3(.30,.29,.27)*(.55+.9*g2);
  if(!cham&&abs(mod(p.z,3.2)-1.6)<.2)alb=vec3(.27,.28,.27)*(.6+.8*g2);
  if(!cham&&(length(q-vec2(1.55,.95))<.17||length(q-vec2(1.80,.45))<.11))alb=vec3(.17,.10,.06)*(.6+g3*.9),wet=.7;
  // stains running down, moss above the water, roots from the crown
  float st=nz(vec3(u*.55,v*.06,.21));alb*=1.-.45*smoothstep(.5,.75,st);alb=mix(alb,vec3(.055,.085,.03)*(.6+g3),smoothstep(-1.1,-1.85,p.y)*smoothstep(.35,.6,g1));
  float root=1.-smoothstep(.0,.035,abs(nz(vec3(u*.42+g1*.25,v*.10,.67))-.5));alb=mix(alb,vec3(.085,.055,.03),root*smoothstep(.3,1.3,p.y)*smoothstep(.45,.62,nz(vec3(u*.09,.3,.9))));
  wet=max(.2,smoothstep(.45,.72,st))*(1.+smoothstep(-1.0,-1.9,p.y));
  float run=smoothstep(.56,.74,nz(vec3(u*1.35+g1*.2,v*.075+uT*.012,.83)));wet+=run*.9;alb*=1.-.22*run;wet*=1.-.8*gone;}
 // the mouth in section, and the cover from below
 float deep=uYg-p.y,day2=smoothstep(14.,62.,uX);vec3 glow=vec3(0.);bool cov=deep<.3&&coverSD(p)<.015;
 if(shaft&&!cov&&deep<1.05&&length(vec2(p.x,p.z-uSz))>RS-.09){float an=atan(p.x,p.z-uSz);
  if(deep<.10)alb=vec3(.13,.125,.13)*(.7+.6*g3),wet=1.;
  else if(deep<.36){float u=an*7.+floor(deep/.13)*.5,m=max(1.-smoothstep(.04,.10,.5-abs(fract(u)-.5)),1.-smoothstep(.01,.025,abs(deep-.23)));
   alb=mix(vec3(.30,.27,.25)*(.6+.8*fract(sin(floor(u)*91.7+floor(deep/.13)*13.1)*437.5))*(.75+.5*g3),vec3(.07,.06,.05),m),wet=.5;}
  else if(deep<.62)alb=vec3(.55,.38,.19)*(.45+1.1*g3)*(.8+.4*g2),wet=0.;
  else alb=vec3(.38,.38,.37)*(.75+.5*g2)*(1.-.5*smoothstep(.62,.75,nz(p*7.3))),wet=.2;
  alb*=1.-.6*(1.-smoothstep(.008,.022,min(abs(deep-.36),abs(deep-.62))));}
 if(cov){vec2 c=coverQ(p);float r=length(c),an=atan(c.y,c.x);
  // an invented casting: a seven-pointed flower in two rings, a chequered field, the ring of holes near the rim
  float pet=1.-smoothstep(.015,.035,abs(r-(.30+.11*cos(an*7.)))),rings=max(1.-smoothstep(.018,.035,abs(r-.56)),1.-smoothstep(.018,.035,abs(r-.90))),stud=step(.58,r)*step(r,.86)*step(.25,sin(an*36.)*sin(r*50.)),rim=smoothstep(1.15,1.19,r);
  alb=vec3(.11,.095,.085)*(.75+.5*g3)*(1.+3.2*max(max(pet,rings),max(stud*.7,rim)));alb=mix(alb,vec3(.20,.09,.04),smoothstep(.55,.75,g2)*.6);wet=.8;
  float a=floor(an*32./6.2831853+.5)*6.2831853/32.;vec2 hc=1.05*vec2(cos(a),sin(a));float hd=length(c-hc);
  if(hd<.085){float open=step(length(CV+hc),1.14);alb*=.3;glow=vec3(.62,.76,1.15)*(1.-smoothstep(.042,.055,hd))*open*(.40+.55*day2);}}
 vec3 dif=vec3(.125,.155,.225)*(.75+.35*max(0.,n.y)),spc=vec3(0.);
 // the evening outside, more of it the nearer she comes to the way out
 dif+=vec3(.30,.40,.70)*day2*exp(-max(0.,uSz-3.-p.z)*.10)*(.35+.3*max(0.,n.y));
 // daylight from the mouth behind her, dying
 float day=exp(-max(0.,p.z-ZM)*.075);dif+=vec3(.16,.34,.40)*day*(.4+.8*max(0.,-n.z));
 for(int i=0;i<lampN();i++){vec4 L=lampAt(i);if(L.w<=0.)continue;vec3 l=L.xyz-p;float d2=dot(l,l);if(d2>110.)continue;l*=inversesqrt(d2+1e-4);
  float a=L.w*(1.-smoothstep(45.,110.,d2))/(1.+d2*.62)*mix(.45,1.45,smoothstep(-.35,.75,l.y));dif+=vec3(1.,.62,.30)*a*9.5*max(0.,dot(n,l)*.92+.08);
  vec3 rf=reflect(rd,n);float rl=max(0.,dot(rf,l));spc+=vec3(1.,.70,.40)*a*(pow(rl,60.)*11.+pow(rl,9.)*1.4);}
 // the evening sky and the street's lamps fall down the shaft
 float h=max(0.,uYg-p.y),r2=dot(vec2(p.x,p.z-uSz),vec2(p.x,p.z-uSz));
 if(shaft||cham){float a=exp(-h*.17)*(shaft?1.:exp(-r2*.12)*3.6);dif+=vec3(.42,.55,.95)*a*(.35+.65*max(0.,n.y))*(.7+1.5*day2)+vec3(.95,.55,.28)*exp(-h*.8)*1.2;spc+=vec3(.45,.58,.95)*a*pow(max(0.,reflect(rd,n).y),10.)*1.4;}
 if(cov)dif=dif*.30+vec3(.05,.035,.022),spc*=.25;
 return alb*dif+spc*wet*(.6+.8*g3)*.45+glow;}
// cages, their halos and the drops falling in the light of the shaft, along the ray up to t
vec3 halos(vec3 ro,vec3 rd,float t){vec3 c=vec3(0.);
 for(int i=0;i<lampN();i++){vec4 L=lampAt(i);if(L.w<=0.)continue;vec3 l=L.xyz-ro;float s=dot(l,rd);if(s<.1||s>t+.35)continue;vec3 e=rd*s-l;float d=length(e);
  float aa=max(.006,s*uPx),on=min(1.,L.w*1.6)*exp(-s*.03);
  // glass: an upright oval, bright filament in the middle, a highlight; wires round it and a cap on top
  vec2 g=vec2(length(e.xz)*sign(e.x+e.z),e.y);float ov=length(g*vec2(1.,.68))-.105,glass=1.-smoothstep(-aa,aa,ov);
  float wr=min(min(abs(g.x),abs(abs(g.x)-.075)),min(abs(g.y-.062),abs(g.y+.062))),cage=max(1.-smoothstep(.006,.006+aa,wr),1.-smoothstep(.008,.008+aa,abs(ov-.028)));cage*=1.-smoothstep(.028,.028+aa,ov);
  vec3 gc=mix(vec3(1.,.48,.14),vec3(1.25,1.05,.72),exp(-dot(g,g*vec2(1.,.55))*520.))+vec3(.5)*exp(-dot(g-vec2(-.035,.05),g-vec2(-.035,.05))*3000.);
  c=mix(c,gc*on,glass*on);float cap=(1.-smoothstep(.062,.062+aa,abs(g.x)))*(1.-smoothstep(.04,.04+aa,abs(g.y-.175))),rod=(1.-smoothstep(.014,.014+aa,abs(g.x)))*step(.2,g.y)*step(g.y,.42);
  c=mix(c,vec3(.05,.035,.022),max(cage*.88,max(cap,rod))*on);
  c+=vec3(1.,.55,.20)*(exp(-d*d*22.)*.34+exp(-d*2.6)*.075)*on;
  // the cone: nearest place of the ray to the line down from the lamp
  float ky=rd.y,den=max(1.-ky*ky,.05),u=clamp((dot(l,vec3(0.,-1.,0.))+s*ky)/den,0.,2.6),sc=clamp(dot(L.xyz-vec3(0.,u,0.)-ro,rd),0.,t);vec3 h=ro+rd*sc-(L.xyz-vec3(0.,u,0.));
  float wd=.09+u*.34,dust=.6+.8*nz((ro+rd*sc)*vec3(.9,.7,.9)-vec3(0.,uT*.03,uT*.02));
  c+=vec3(1.,.60,.27)*exp(-dot(h,h)/(wd*wd))*.20*smoothstep(.02,.3,u)*(1.-u/2.6)*dust*on*smoothstep(.3,1.5,sc);}
 // the light of the city standing in the shaft and reaching down into the chamber, dust drifting in it
 if(uSz-ro.z<22.){float day2=smoothstep(14.,62.,uX),ky=rd.y,den=max(1.-ky*ky,.02);vec3 a=vec3(0.,uYg,uSz)-ro;float u=clamp((-a.y+dot(a,rd)*ky)/den,0.,uYg-FL),sc=clamp(dot(a-vec3(0.,u,0.),rd),0.,t);
  vec3 P=ro+rd*sc,h=P-vec3(0.,uYg-u,uSz);float wd=.55+u*.045,dust=.55+.9*nz(P*vec3(.7,.28,.7)+vec3(uT*.015,uT*.02,0.));
  c+=vec3(.30,.46,1.)*exp(-dot(h.xz,h.xz)/(wd*wd))*(.075+.12*day2)*exp(-u*.075)*dust*smoothstep(.6,3.,sc)*min(1.,den*3.);
  for(int i=0;i<44;i++){float j=float(i);vec3 m=vec3(sin(j*12.9)*1.15+.07*sin(uT*.31+j),uYg-mod(j*.731+uT*.055,13.),uSz+cos(j*7.7)*1.15+.07*cos(uT*.27+j*2.))-ro;float s=dot(m,rd);if(s<.8||s>t)continue;
   float d=length(rd*s-m),w=max(.007,s*uPx*1.1);c+=vec3(.62,.74,1.)*exp(-d*d/(w*w))*(.16+.20*day2)*smoothstep(.8,2.,s)*exp(-s*.06);}}
 // street light falls through the holes of the cover: thin beams in the dust
 if(uSz-ro.z<14.){float day2=smoothstep(14.,62.,uX);vec3 D=normalize(vec3(.05,-1.,.14)),beam=vec3(0.);
  for(int i=0;i<32;i++){vec2 h=holeAt(i);if(length(h)>1.14)continue;vec3 O=vec3(h.x,uYg-.11,uSz+h.y),w=ro-O;float b=dot(rd,D),dd=dot(rd,w),e=dot(D,w),u=clamp((e-b*dd)/max(1.-b*b,1e-3),0.,7.5);
   vec3 P=O+D*u;float s=clamp(dot(P-ro,rd),.05,t),dist=length(ro+rd*s-P),wd=.045+u*.011+s*uPx*1.5,dust=.45+1.1*nz((ro+rd*s)*vec3(1.6,.7,1.6)+vec3(0.,uT*.12,0.));
   beam+=vec3(.50,.64,1.)*exp(-dist*dist/(wd*wd))*.40*exp(-u*.20)*dust*(.45+.9*day2)*smoothstep(.4,1.6,s);}
  c+=.30*(1.-exp(-beam*3.5));}
 for(int i=0;i<9;i++){float j=float(i),ph=fract(uT*(.55+.04*j)+j*.381);vec3 a=vec3(.85*sin(j*2.4),uYg-ph*ph*12.,uSz+.85*cos(j*2.4))-ro;
  float s=dot(a,rd);if(s<.3||s>t)continue;vec3 e=rd*s-a;e.y*=.16;float d=length(e),w=max(.012,s*uPx);c+=vec3(.55,.66,.95)*exp(-d*d/(w*w))*.55*exp(-ph*1.2);}
 return c;}
bool inDrain(vec3 p){return p.z>ZW-.35&&drainAir(p)>-.45;}
vec4 outerLook(vec3 pt,float t,vec3 rd){vec3 n=normal(pt,inDrain(pt)?.006+t*.0006:mix(.012,.09,rough(pt.z))+t*.0012);
 if(inDrain(pt)){vec3 c=shadeD(pt,n,rd);c=mix(vec3(.004,.008,.012),c,exp(-max(0.,t-9.)*.035));return vec4(clamp(c,0.,1.),1.);}
 vec3 c=shade(pt,n,rd,1.);float inT=max(0.,t-max(0.,(ZM+2.-uEye.z)/max(rd.z,.2)));c=fogIn(c,inT);
 // the haze of scene D
 c=mix(c,vec3(.55,.70,.82),1.-exp(-pow(max(0.,t-40.)*.00052,1.3)));return vec4(clamp(c,0.,1.),1.);}
void draw(){vec3 rd=normalize(mat3(uCam)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.)),ro=uEye;
 float tw=rd.y<-1e-4?(FL-ro.y)/rd.y:1e5;
 // only where the ray runs through the box round the rock is there anything to find
 vec3 inv=1./(rd+vec3(1e-6)),ba=(vec3(-27.,-2.6,ZM-9.)-ro)*inv,bb=(vec3(24.,max(26.,uYg),uSz+(ro.z<ZM?17.:3.))-ro)*inv,lo=min(ba,bb),hi=max(ba,bb);
 float tin=max(max(lo.x,lo.y),lo.z),tout=min(min(hi.x,hi.y),hi.z);bool box=tout>max(tin,0.);
 float t=box?max(.05,tin):1e5,lim=box?tout+.3:0.,tm=min(tw,lim),d=1.;bool hit=false;
 float mn=1.,tn=0.;bool out_=false;
 for(int i=0;i<150&&t<tm;i++){vec3 p=ro+rd*t;
  if(p.y>uYg&&length(vec2(p.x,p.z-uSz))<RS+.02){out_=true;break;}
  d=map(p);if(d<.003+t*uPx*.35){hit=true;break;}float cov=d/(t*uPx*1.5);if(cov<mn){mn=cov;tn=t;}t+=d*(p.z<ZM+10.?.55:.75);}
 // out through the manhole: what is there is the city itself
 if(rd.y>1e-4){float ty=(uYg-ro.y)/rd.y;vec3 p=ro+rd*ty;if(ty>0.&&length(vec2(p.x,p.z-uSz))<RS-.06&&(out_||(!hit&&t>=ty-.2))){
   float a=smoothstep(RS-.06-ty*uPx*1.5,RS-.06,length(vec2(p.x,p.z-uSz)));vec3 c=halos(ro,rd,ty);o=vec4(vec3(.05,.05,.06)*a+c,a);return;}}
 if(!hit&&t<tm&&ro.z>ZW)hit=true;
 vec3 pt=ro+rd*t;bool water=!hit&&tw<1e4&&(!box||t>=tm);
 float face=max(0.,(ZM+3.-ro.z)/max(rd.z,.2));
 if(hit){vec4 v=outerLook(pt,t,rd);if(ro.z>ZM-6.)v.rgb+=halos(ro,rd,t);o=v*(1.-nearer(min(t,face)));return;}
 if(water){vec3 p=ro+rd*tw;if(p.z<ZM-24.||abs(p.x+2.)>30.){o=vec4(0.);return;}
  float inside=smoothstep(-2.5,1.5,p.z-faceZ(vec3(p.x,FL+.5,p.z)));bool cave=inside>0.&&p.z<uSz+3.&&abs(p.x-cxz(p.z))<R0+1.6;
  float body=length(tq(vec3(p.x,1.1,p.z)));float fz=nz(vec3(p.x*.55,p.z*.33,.15))*.62+nz(vec3(p.x*1.9,p.z*1.1,.6))*.38;
  cave=cave||(p.z>ZW-1.&&p.z<uSz+3.&&abs(p.x-cxz(p.z))<2.6);
  if(cave){float dr=smoothstep(ZW-4.,ZW+2.,p.z);
   // the water: swell in the cave, a quick shallow stream in the drain
   vec3 q=vec3(p.x*.21,p.z*.13,.37),q2=vec3(p.x*.62,p.z*.37-uT*.5*dr,.81),q3=vec3(p.x*1.7,p.z*.5-uT*1.1,.33);float e=.02;
   float a0=nz(q)+.45*nz(q2)+.25*dr*nz(q3),ax=nz(q+vec3(e,0.,0.))+.45*nz(q2+vec3(e*2.95,0.,0.))+.25*dr*nz(q3+vec3(e*8.,0.,0.)),az=nz(q+vec3(0.,e,0.))+.45*nz(q2+vec3(0.,e*2.85,0.))+.25*dr*nz(q3+vec3(0.,e*3.8,0.));
   float ch=mix(1.,.55,dr)/(1.+tw*.07);vec3 n=normalize(vec3((a0-ax)*1.9*ch,1.,(a0-az)*1.25*ch));
   if(dr>0.){float cz=floor(p.z/2.2);for(int k=-1;k<2;k++){float c_=cz+float(k),h1=fract(sin(c_*127.1)*43758.5),h2=fract(h1*91.7),ph=fract(uT*(.42+.22*h2)+h1);
     vec2 w=p.xz-vec2(cxz(p.z)+(h2-.5)*1.5,(c_+.25+.5*h1)*2.2);float r=length(w),d=r-ph*1.05,a=exp(-d*d*260.)*(1.-ph)*(1.-ph)*smoothstep(0.,.08,ph)*dr/(1.+tw*.05);
     n=normalize(n+vec3(w.x,0.,w.y)/max(r,.02)*a*sin(d*55.)*.85);}}vec3 rr=reflect(rd,n);rr.y=abs(rr.y)+.01;rr=normalize(rr);
   float s=.06;bool rh=false;vec3 h=p;for(int i=0;i<40&&s<60.;i++){h=p+rr*s;if(h.y>26.)break;float m=map(h);if(m<.02+s*.004){rh=true;break;}s+=max(.05,m*.75);}
   float fres=.05+.95*pow(1.-max(0.,-dot(rd,n)),4.);vec3 ref=vec3(.008,.016,.024);
   if(rh)ref=inDrain(h)?shadeD(h,normal(h,.02),rr):fogIn(shade(h,normal(h,.05),rr,0.),s*.6);
   ref+=halos(p,rr,rh?s:40.);
   vec3 c=mix(vec3(.006,.045,.060),vec3(.012,.022,.018),dr)+ref*(.40+.45*fres);
   float body=length(tq(vec3(p.x,1.1,p.z)));float edge=smoothstep(R0-2.6,R0-1.1,body)*(1.-dr)+dr*smoothstep(.75,1.15,abs(p.x-cxz(p.z)));
   float fo=smoothstep(.56,.70,fz+edge*.10)*edge;float day=exp(-max(0.,p.z-ZM)*.10);c=mix(c,vec3(.66,.74,.78)*(.16+.55*day),fo*mix(.75,.45,dr));
   c=mix(vec3(.004,.008,.012),c,exp(-max(0.,tw-12.)*.035));c+=halos(ro,rd,tw);
   float a=max(inside,dr);o=vec4(clamp(c,0.,1.)*a,a)*(1.-nearer(min(tw,face)));return;}
  // open sea before the rock: only the surf round its foot (its image in the water is the pass on the scene)
  float off=rockOut(vec3(p.x,FL+.5,p.z))*2.,fr=faceZ(vec3(p.x,FL+.5,p.z))-p.z;
  float surf=exp(-max(0.,fr-.6)*.55)*exp(-max(0.,off)*.45)*(p.z<0.?smoothstep(1.5,4.,body):exp(-max(0.,p.z-backZ(vec3(p.x,FL+.5,p.z))-.6)*.55));float fo=smoothstep(.50,.78,fz+surf*.30-.08)*min(1.,surf*1.5);
  o=vec4(vec3(.80,.86,.88)*fo,fo)*(1.-nearer(tw));return;}
 // the outline against what is behind, by the share of the pixel on the rock
 if(box&&mn<1.&&tn>0.){vec3 p=ro+rd*tn;if(p.y>FL){o=outerLook(p,tn,rd)*((1.-mn)*(1.-nearer(tn)));return;}}
 o=vec4(0.);}
void main(){draw();}`;
// the rock in the sea: a faint darkening drawn out up and down by the waves, weaker over foam and gone towards the camera
const FS_VTSEA=`in vec2 uv;out vec4 o;uniform sampler2D uC,uRock,uDep;uniform sampler3D uNoi;uniform mat4 uCam;uniform vec3 uEye;uniform float uF,uAsp;
float nz(vec3 p){return textureLod(uNoi,p,0.).r;}
void main(){vec3 c=texture(uC,uv).rgb;o=vec4(c,1.);vec3 rd=normalize(mat3(uCam)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.));
 if(rd.y>-1e-4||texture(uDep,uv).z>0.)return;float tw=(-2.-uEye.y)/rd.y;vec3 p=uEye+rd*tw;if(p.z>-33.)return;
 float a=nz(vec3(p.x*.21,p.z*.13,.37))+.45*nz(vec3(p.x*.62,p.z*.37,.81))-.72,b=nz(vec3(p.x*1.3,p.z*.8,.2))-.5,sum=0.;
 for(int i=0;i<7;i++){float t=(float(i)-3.)/3.;vec3 rr=reflect(rd,normalize(vec3(a*.10,1.,a*.16+b*.10+t*.07)));if(rr.z<=.05||rr.y<=0.)continue;vec3 q=p+rr*((-33.-p.z)/rr.z),d=q-uEye;
  float z=-dot(d,uCam[2].xyz);if(z<=0.)continue;vec2 at=.5+vec2(dot(d,uCam[0].xyz)/uAsp,dot(d,uCam[1].xyz))/z*uF*.5;if(at.x<0.||at.x>1.||at.y>1.)continue;sum+=texture(uRock,at).a*(1.-.6*abs(t));}
 float lum=dot(c,vec3(.25,.6,.15));
 float k=.34*min(1.,sum/3.6)*smoothstep(5.,18.,tw)*(1.-smoothstep(.10,.45,lum))*(.45+1.1*smoothstep(.30,.68,nz(vec3(p.x*.45,p.z*1.5,.55))));
 o.rgb=c*(1.-clamp(k,0.,.45));}`;
VEILS.shaft={
 // no streaks of wind underground
 wind:x=>1-sstep(-34,-22,x)+sstep(62,72,x),
 draw(x,L,J){if(x<-L.inn||x>L.out)return null;const p=this.p||=new Prog('vtunnel',FS_VTUNNEL),R=UTUN.rig(),c=R.cam(x),h=L.hold/2,E=x>=-h?R.exit():null,sz=E?E.sz:34,yg=E?E.yg:15.35;
  if(x>h&&c.eye[1]>yg-.15)return null;   // out in the street: the shaft below her is the city's own (CITY.part.hole)
  // far off the rock is small: drawn at full size, so that its outline stays sharp
  const far=x<-60,rt=far?(this.rtf||=new RT(W,H,1)):(this.rt||=new RT(W*5>>3,H*5>>3,1)),occ=x<-h&&J.leg===3;
  const d=[V.dot(c.vel,c.r),V.dot(c.vel,c.u),-V.dot(c.vel,c.b)],van=d[2]>.2*Math.hypot(...d)?[clamp(.5+d[0]/d[2]*c.F/ASP*.5,-.5,1.5),clamp(.5+d[1]/d[2]*c.F*.5,-.5,1.5)]:[.5,.5];
  rt.bind([0,0,0,0]);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  fsq(p,{uSz:sz,uYg:yg,uT:(JT().cut[3]+x)/FPS,uNoi:cloudTile(),uCam:[...c.r,0,...c.u,0,...c.b,0,0,0,0,1],uEye:c.eye,uF:c.F,uAsp:ASP,uPx:2/(c.F*rt.h),uX:x,uOcc:occ?1:0,uDep:POST.env.tex[1],uSun:R.sun});
  this.last=rt;
  const layer={tex:rt.tex,van,n:x>18&&x<36||x>55?36:14,rad:.012*sstep(-34,-20,x)*sstep(62,40,x)+.035*sstep(55,62,x)+.004*sstep(-90,-40,x)},cam={uCam:[...c.r,0,...c.u,0,...c.b,0,0,0,0,1],uEye:c.eye,uF:c.F,uAsp:ASP};
  if(occ&&x>-90){const q=this.ps||=new Prog('vtsea',FS_VTSEA),dep=POST.env.tex[1];return[{pass:(cur,nxt)=>fsq(q,{...cam,uC:cur.tex[0],uRock:rt.tex[0],uDep:dep,uNoi:cloudTile()})},layer];}
  return layer;},
 // she goes dark in the rock, warm as she passes the lamps, and is in the evening light as she climbs out
 tint(x){const inR=sstep(-28,-18,x)*sstep(66,58,x);if(inR<=0)return[1,1,1];const R=UTUN.rig(),z=R.cam(x).eye[2],dr=sstep(-12,-4,z),
   c=.5+.5*cos((z+5.5)/7*TAU),lit=[.50+.42*c*c,.48+.20*c*c,.52+.04*c*c],up=sstep(34,62,x),
   col=V.mix(V.mix([.46,.58,.68],lit,dr),[.78,.82,1.02],up);return V.mix([1,1,1],col,inR);}};
// ---------- in the city: the manhole in the street, its frame, the cover lying beside it, wet stones, steam, warning lamps ----------
CITY.part.hole={init(){const[mx,mz]=CITY.EX,g=CITY.path().g,v=[],I=[],N=48,
  // a ring between (radius, height) a and b round the centre c, tilted by T about z
  band=(a,b,k,c=[mx,g,mz],T=0)=>{const o=v.length/7,ct=cos(T),st=sin(T),dr=b[0]-a[0],dh=b[1]-a[1],l=Math.hypot(dr,dh)||1;for(let i=0;i<=N;i++){const t=i/N*TAU,co=cos(t),si=sin(t);for(const q of[a,b]){const x=q[0]*co,y=q[1],z=q[0]*si,n=[-dh/l*co,dr/l,-dh/l*si];v.push(c[0]+x*ct-y*st,c[1]+x*st+y*ct,c[2]+z,n[0]*ct-n[1]*st,n[0]*st+n[1]*ct,n[2],k);}}for(let i=0;i<N;i++){const p=o+i*2;I.push(p,p+1,p+3,p,p+3,p+2);}};
  band([1.2,-1.05],[1.2,-9.5],0);band([1.3,0],[1.3,-1.05],0);band([1.2,-1.05],[1.3,-1.05],1);                                                       // the shaft
  band([1.14,-.10],[1.14,.04],1);band([1.14,.04],[1.46,.04],1);band([1.14,-.10],[1.3,-.10],1);band([1.46,.04],[1.50,.012],1);   // iron frame
  band([1.50,.012],[2.35,.012],2);                                                   // wet stones round it
  const C=[mx+.972,g+.115,mz-1.296],T=0;band([0,.075],[1.22,.075],3,C,T);band([1.22,.075],[1.25,.045],3,C,T);band([1.25,.045],[1.25,-.075],1,C,T);band([1.25,-.075],[0,-.075],1,C,T);
  this.m=new Mesh(new Float32Array(v),[3,3,1],I);
  this.p=new Prog('chole',CITYFS+`in vec3 vP,vN;in float vK;in vec4 vA,vB;uniform vec3 uC;void main(){if(vP.y<uClip)discard;vec3 n=normalize(vN);if(dot(n,uEye-vP)<0.)n=-n;
   vec3 q=vP-uC;float r=length(q.xz),g1=.6*n2(vP.xz*2.3)+.4*n2(vP.xz*5.1+3.),g2=n2(vP.xz*13.+vP.y*9.),fw=fwidth(vP.x)+fwidth(vP.z)+1e-4,l=length(vP-uEye);vec3 V_=normalize(vP-uEye),c;
   if(vK<.5){float h=-q.y,an=atan(q.x,q.z);vec3 al=D(70.,66.,64.)*(.6+.8*g2);al*=1.-.55*(1.-smoothstep(.02,.06,abs(mod(vP.y,.9)-.45)));
     if(h<.36){float u=an*7.+floor(h/.13)*.5;al=D(92.,86.,84.)*(.6+.8*g2)*(1.-.6*(1.-smoothstep(.04,.10,.5-abs(fract(u)-.5))));}else if(h<.62)al=D(150.,118.,76.)*(.55+.9*g2);else if(h<1.05)al=D(108.,108.,106.)*(.7+.6*g2);
     c=al*(clight(n,0.,0.)*exp(-h*.45)+.06);c+=vec3(1.,.55,.22)*.06*exp(-pow(h-5.,2.)*.3);}
   else if(vK<1.5){vec3 al=D(74.,70.,72.)*(.7+.6*g2);c=al*clight(n,.35,0.)+csky(reflect(V_,n))*.10*pow(1.-abs(dot(V_,n)),3.)+csky(reflect(V_,n))*.05;}
   else if(vK<2.5){float wet=smoothstep(2.35,1.6,r+(g1-.5)*.9);vec3 al=D(96.,96.,102.)*(.75+.5*g1)*mix(1.,.38,wet);vec3 rr=reflect(V_,normalize(vec3((g1-.5)*.12,1.,(g2-.5)*.12)));
     c=al*clight(vec3(0.,1.,0.),.5,0.)+csky(rr)*wet*(.06+.7*pow(1.-max(0.,-V_.y),4.));if(r>2.2&&wet<.05)discard;}
   else{vec2 p=(vP.xz-uC.xz-vec2(.972,-1.296));float rr=length(p),an=atan(p.y,p.x);float rib=max(1.-smoothstep(.02,.02+fw,abs(fract(rr*4.5)-.5)/4.5),step(.55,rr)*(1.-smoothstep(.015,.015+fw,abs(fract(an*3.82)-.5)*rr/3.82)));
     rib=mix(rib,.3,smoothstep(.02,.07,fw));vec3 al=D(66.,62.,66.)*(.7+.6*g2)*(.55+1.5*rib);al=mix(al,D(120.,72.,40.),smoothstep(.62,.8,g1)*.5);c=al*clight(n,.35,0.)+csky(reflect(V_,n))*.07;float a2=floor(an*5.0929582+.5)/5.0929582;c*=.25+.75*smoothstep(.042,.06,length(p-1.05*vec2(cos(a2),sin(a2))));}
   if(vK>.5&&n.y>0.){float an=atan(q.x,q.z),near=exp(-pow(r-1.72,2.)*1.6);c+=D(255.,140.,50.)*near*(.012+.006*cos(an*12.))*(vK>2.5?.7:1.);}
   if(vK>2.5)c+=D(90.,100.,150.)*.12*max(0.,n.y)*(.7+.6*g1)+D(255.,170.,90.)*.10*pow(max(0.,dot(reflect(V_,n),normalize(vec3(-.6,.5,-.4)))),6.);
   o=vec4(cair(c,vP),1.);vel=velo(vA,vB);}`,CITYVS+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in float aK;out vec3 vP,vN;out float vK;out vec4 vA,vB;void main(){vP=aP;vN=aN;vK=aK;vA=uVP*vec4(aP,1.);vB=uPVP*vec4(aP,1.);gl_Position=vA;}`);
  // soft round things facing the camera: xyz place, size, colour
  const q=[],J=[];for(let i=0;i<4*40;i++)q.push(i%4===1||i%4===2?1:-1,i%4>1?1:-1,i>>2);for(let i=0;i<40;i++)J.push(i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3);this.s=new Mesh(new Float32Array(q),[2,1],J);
  this.pg=new Prog('cholg',CITYFS+`in vec2 vQ;in vec4 vC;in float vS;void main(){float r=length(vQ);if(r>1.)discard;float a=vS>.5?pow(1.-r,1.6)*(.55+.9*n2(vQ*2.3+vC.xy*31.)):exp(-r*r*14.)+exp(-r*4.)*.25*(1.-r);
    vec3 col=D(vC.r,vC.g,vC.b)*vC.a*a;o=vec4(col,vS>.5?vC.a*a:0.);vel=vec4(0.);}`,CITYVS+`layout(location=0)in vec2 aQ;layout(location=1)in float aI;uniform vec3 uC,uR,uU;out vec2 vQ;out vec4 vC;out float vS;
   void main(){float i=aI;vec3 p;float s;
    if(i<28.){float ph=fract(uT*.33+i*.618),an=i*2.39;p=uC+vec3(cos(an)*(1.25+.9*ph)+ph*.5,.1+ph*(1.6+fract(i*.37)*1.6),sin(an)*(1.25+.9*ph));s=.22+.75*ph;
      float a=.16*smoothstep(0.,.15,ph)*(1.-ph)*smoothstep(1.5,4.,length(p-uEye));vC=vec4(150.,140.,170.,a);vS=1.;}
    else{float an=(i-28.)/12.*6.2831853;p=uC+vec3(cos(an)*1.72,.09,sin(an)*1.72);s=distance(p.xz,uC.xz+vec2(.972,-1.296))<1.35?0.:.20;float bl=.35+.65*step(.5,fract(uT*1.4+mod(i,2.)*.5));vC=vec4(255.,150.,40.,1.8*bl);vS=0.;}
    vQ=aQ;gl_Position=uVP*vec4(p+(uR*aQ.x+uU*aQ.y)*s,1.);}`);},
 uni(X){const[mx,mz]=CITY.EX;return{...X.u,uC:[mx,CITY.path().g,mz]};},
 draw(X){if(X.pass==='mirror')return;this.p.use(this.uni(X));this.m.draw();},
 glow(X){if(X.pass!=='main')return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);const w=X.cam.w;this.pg.use({...this.uni(X),uR:w.slice(0,3),uU:w.slice(4,7)});this.s.draw();}};
CITY.order.push('hole');
