// ---------- birds of the coast (world D, only in the journey): gulls, gannets and puffins ----------
// BIRDS.draw(f,U,fog) draws them into the picture of the land. f: scene picture, U: camU(...), fog: {uFogC,uFogL,uFogD}. y = 0 is the sea, 1 unit = 2 m. A pure function of f.
// Where and when: BIRDS.sites, one row per group. at: the scene picture it is made for. The place, one of
//   o:[x,y,z] world   |   on:[u,y] on the face of the rock (COASTJ)   |   by:[f,right,y] beside her way where she is at picture f, y: height above the sea ('land': on the turf)
//   |   rock:i above the top of sea stack i (COASTX.STACKS), circling clear of it
// yaw: degrees; with o from north to the left, with by from the way she flies there to the left, with on from straight out of the rock.
//   flock   n gulls sit on the face (long: its length), lift off before she comes, are swept along with her, some above, some below, and fall behind after `stay` pictures
//   soar    n birds circle round the place, r: radius, up: how much higher or lower they are spread
//   line    n birds in a line fly past the place at picture `at`
//   dive    a gannet glides in, folds its wings and hits the sea there at picture `at`; h: height it falls from
//   beside  a gull that comes up from behind, glides next to her and looks over, then tips away: way: [picture, right, up, ahead] in units from the camera, level with the horizon
//   stand   n puffins stand on the turf and look about, most whirr off about picture `at`
// kind: 'gull' | 'gannet' | 'puffin'. from, to: pictures the group is drawn in (else worked out)
const BIRDS={sites:[
 {t:'stand',kind:'puffin',by:[6431,-2.6,'land'],yaw:12,at:6417,n:14,long:5,seed:9,to:6500},
 {t:'stand',kind:'puffin',by:[6430,3.0,'land'],yaw:-10,at:6419,n:12,long:4.5,seed:4,to:6500},
 {t:'soar',kind:'gull',by:[6512,3,46],yaw:0,at:6500,n:14,r:12,up:9,seed:5,from:6440,to:6530},
 {t:'flock',kind:'gull',on:[178,60],at:6512,n:34,long:50,stay:125,seed:3},
 {t:'beside',kind:'gull',way:[[6672,5,2.4,-3],[6692,1.9,.4,2.7],[6712,.95,.16,2.2],[6744,.92,.20,2.15],[6762,2.2,.9,3.2],[6780,6,3.6,3]],seed:1},
 {t:'beside',kind:'gull',way:[[6684,-7,3,-3],[6702,-2.7,.6,4.2],[6726,-2.0,.3,4.4],[6752,-2.4,.6,4.7],[6786,-8,3.8,6]],seed:2},
 {t:'beside',kind:'gull',way:[[6690,8,4,-2],[6712,4.4,1.5,7],[6738,3.6,1.2,8],[6764,4.8,1.9,8],[6790,10,5,7]],seed:6},
 {t:'dive',kind:'gannet',by:[6856,10,0],yaw:-20,at:6834,h:11,seed:1},
 {t:'dive',kind:'gannet',by:[6878,-11,0],yaw:40,at:6856,h:12,seed:2},
 {t:'dive',kind:'gannet',by:[6902,11,0],yaw:-30,at:6880,h:12,seed:4},
 {t:'dive',kind:'gannet',by:[6926,-11,0],yaw:10,at:6903,h:13,seed:8},
 {t:'soar',kind:'gull',rock:0,at:6480,n:9,up:4,seed:31,from:6440,to:6580},
 {t:'soar',kind:'gannet',rock:1,at:6560,n:12,up:5,seed:33,from:6480,to:6660},
 {t:'soar',kind:'gull',rock:3,at:6680,n:12,up:5,seed:35,from:6600,to:6770},
 {t:'soar',kind:'gannet',by:[6910,2,13],yaw:0,at:6860,n:9,r:13,up:7,seed:15,from:6800,to:6930},
 {t:'soar',kind:'gull',by:[6962,10,14],yaw:0,at:6930,n:8,r:9,up:6,seed:21,from:6880,to:6985},
 {t:'soar',kind:'gull',by:[7030,-9,40],yaw:0,at:7000,n:8,r:9,up:6,seed:23,from:6950,to:7050}]};
{
// ---- the shapes, wing span 1, the bill towards -z. colour with a for light that shines through; w: [part, side, place along the wing 0..1, 0]. parts: 0 body, 1 head, 2 wing, 3 leg, 4 drop of water
const KIND={
 gull:{span:.70,len:.40,fat:.062,back:[.20,.23,.29],top:[.20,.23,.29],tip:[.030,.030,.036],from:.78,under:[.80,.80,.80],head:[.86,.85,.83],bill:[.80,.47,.05],billL:.055,legs:[.72,.42,.36],chord:.150,hz:3.1,tail:.075},
 gannet:{span:.92,len:.46,fat:.058,back:[.88,.87,.84],top:[.88,.87,.84],tip:[.018,.017,.018],from:.62,under:[.86,.85,.82],head:[.86,.66,.30],bill:[.52,.60,.66],billL:.080,legs:[.10,.12,.11],chord:.120,hz:2.7,tail:.060,sharp:1},
 puffin:{span:.40,len:.50,fat:.110,back:[.022,.022,.026],top:[.030,.029,.032],tip:[.022,.021,.024],from:.7,under:[.20,.19,.19],belly:[.82,.81,.79],head:[.72,.71,.69],bill:[.86,.24,.035],billL:.070,legs:[.88,.27,.03],chord:.175,hz:8.6,tail:.045,cap:1}};
const build=(name)=>{const K=KIND[name],mk=new T1.Mk(),W=[],part=(w,fn)=>{const a=mk.v.length/10;fn();for(let i=a;i<mk.v.length/10;i++)W.push(...(typeof w==='function'?w(i-a):w));},c4=(c,a=0)=>[...c,a],L=K.len,F=K.fat;
 // body: light below, the colour of the back above
 part([0,0,0,0],()=>{mk.tube([[-.50,.22,.012],[-.44,.52,.010],[-.32,.84,.004],[-.14,1.0,-.004],[.06,.94,-.006],[.24,.68,.0],[.38,.40,.006],[.50,.10,.010]].map(([z,r,y])=>[[0,y,z*L],r*F,r*F*.96]),12,(u,v)=>{const y=sin(v*TAU);return c4(V.mix(K.belly||K.under,K.back,K.cap?max(sstep(.10,.30,y),sstep(.80,.90,u)*sstep(-1.2,-.4,y)):sstep(.0,.35,y)*sstep(.10,.22,u)),.04);});
  const T=K.tail,n=7;for(let i=0;i<n;i++){const a=(i/(n-1)-.5)*.95;mk.leaf([sin(a)*.012,.012-abs(a)*.004,.36*L],V.norm([sin(a),0,cos(a)]),V.norm([cos(a),0,-sin(a)]),T+.10*L*(K.sharp?1.4-abs(a)*1.6:1),.018,0,()=>c4(name==='puffin'?K.back:[.86,.85,.83],.5),{nu:3,sh:t=>.55+.45*sin(PI*min(1,t*.8+.1))});}});
 // head on its neck: bill, eyes
 const hz=-.46*L,R=F*.80;part([1,0,0,0],()=>{mk.tube([[.075,.80,-.004],[.03,.86,.004],[-.015,.92,.012],[-.05,.84,.014],[-.078,.52,.012],[-.092,.12,.009]].map(([z,r,y])=>[[0,y,hz+z*(K.cap?.9:.82)],r*R,r*R*(K.cap?1.12:1)]),10,(u,v)=>{const y=sin(v*TAU),x=abs(cos(v*TAU));if(K.cap)return c4(V.mix([.024,.023,.027],K.head,sstep(.70,.86,x)*sstep(.25,.45,u)*sstep(.98,.9,u)),.03);return c4(K.sharp?V.mix(K.under,K.head,sstep(.05,.5,u)):K.head,.05);});
  const b=K.billL,bh=K.cap?R*.62:R*.26;mk.tube([[0,1,.008],[.35,.94,.008],[.75,.62,.005],[1,.10,-.002]].map(([z,r,y])=>[[0,y,hz-.080-z*b],bh*r*(K.cap?.36:.72),bh*r]),8,u=>c4(K.cap?(u<.36?[.10,.13,.17]:u<.5?[.80,.62,.20]:K.bill):K.bill));
  for(const s of[-1,1])mk.ball([s*R*.80,.022,hz-.040],[.0045,.0065,.0065],4,6,()=>c4([.008,.008,.010]));});
 // legs with webbed feet; they fold back in flight
 for(const s of[-1,1])part([3,s,0,0],()=>{mk.tube([[0,0],[.5,0],[1,0]].map(([t])=>[[s*F*.42,-F*.75-t*.085,.03*L+t*.001],.0055,.0055]),5,()=>c4(K.legs));mk.grid(2,4,(u,v)=>[s*F*.42+(v-.5)*.052*u,-F*.75-.086,.03*L+.012-.062*u*(.82+.18*abs(cos((v-.5)*TAU*1.0)))],()=>c4(K.legs,.4));});
 // wings: rest place (0, thickness, back from the front edge) and the place along them; the shader lays them along the bones. Two sides of cover feathers and single long feathers behind
 const ch=t=>K.chord*(K.sharp?mix(1.0,.72,t):mix(1.0,.92,t))*Math.pow(max(0,1-Math.pow(t,K.sharp?2.6:4.2)),.5),tipc=(t,v,low)=>{const e=sstep(K.from-.05,K.from+.07,t+.10*v);let c=V.mix(low?K.under:K.top,K.tip,low?e*.8:e);if(!K.cap&&!K.sharp){c=V.mix(c,[.88,.87,.85],sstep(.80,.92,v)*(1-e));if(t>.9)c=V.mix(c,[.85,.84,.82],sstep(.93,.95,t)*sstep(.99,.97,t));}return V.mul(c,.90+.10*sin(t*95)*sstep(.3,.6,v));};
 for(const s of[-1,1])for(const up of[1,-1]){const nu=22,nv=6;const a=mk.v.length/10;mk.grid(nu,nv,(u,v)=>{const t=u,sc=1-.10*sstep(.55,1,v)*abs(sin(t*PI*11));return[t,up*(.013*(1-t*.6)*sqrt(max(0,sin(PI*Math.pow(v,.5))))+.0008)-.004*v,-.028+v*ch(t)*sc];},(u,v)=>c4(tipc(u,v,up<0),.42));for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)W.push(2,s,i/nu,up);}
 return{mk,W};};
const VS_BIRD=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;layout(location=3)in vec4 aW;layout(location=4)in vec4 iA;layout(location=5)in vec4 iB;layout(location=6)in vec4 iC;layout(location=7)in vec4 iD;
uniform mat4 uVP,uPVP;uniform float uLen;out vec3 vP,vN;out vec4 vC,vA,vB;
// iA: place, size. iB: heading, pitch, bank, how far the wings are folded. iC: lift of the arm, of the hand, turn of the head, legs out. iD: way since the last picture, lift of the arm then
mat3 turn(vec3 a){float c=cos(a.x),s=sin(a.x),d=cos(a.y),e=sin(a.y),g=cos(a.z),h=sin(a.z);return mat3(c,0.,-s,0.,1.,0.,s,0.,c)*mat3(1.,0.,0.,0.,d,e,0.,-e,d)*mat3(g,h,0.,-h,g,0.,0.,0.,1.);}
void shape(float t1,float t2,out vec3 p,out vec3 n){p=aP;n=aN;float f=iB.w;
 if(aW.x>1.5&&aW.x<2.5){float s=aW.y,u=aW.z,e=t1+t2,w1=mix(-.30,1.18,f),w2=mix(.26,1.46,f);vec3 A=vec3(s*.030,.016,-.13*uLen),D1=vec3(s*cos(t1)*cos(w1),sin(t1)*cos(w1),sin(w1)),D2=vec3(s*cos(e)*cos(w2),sin(e)*cos(w2),sin(w2)),B=A+D1*.215*mix(1.,.80,f);float hand=.275*mix(1.,.62,f);
  float k=smoothstep(.36,.54,u);vec3 d=normalize(mix(D1,D2,k)),c=u<.45?A+(B-A)*u/.45:B+D2*hand*(u-.45)/.55;vec3 up=normalize(vec3(-s*sin(mix(t1,e,k)),cos(mix(t1,e,k)),0.)),b=normalize(cross(d,up)*-s);if(b.z<0.)b=-b;
  b=normalize(mix(b,vec3(s*.12,-1.,.25),f*.80));up=normalize(mix(up,vec3(s,.35,0.),f*.85));p=c+b*aP.z*mix(1.,.55,f)+up*aP.y;n=normalize(up*aW.w+b*aN.z*.3);}
 else if(aW.x>.5&&aW.x<1.5){vec3 o=vec3(0.,0.,-.40*uLen);float c=cos(iC.z),s=sin(iC.z);p-=o;p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+o+vec3(0.,.035*iC.w*uLen,0.);n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);}
 else if(aW.x>2.5&&aW.x<3.5){vec3 o=vec3(p.x,-.035,.03*uLen);float a=(1.-iC.w)*1.75,c=cos(a),s=sin(a);p-=o;p=vec3(p.x,c*p.y+s*p.z,-s*p.y+c*p.z)*mix(.6,1.,iC.w)+o;}}
void main(){vec3 p,n,q,m;shape(iC.x,iC.y,p,n);shape(iD.w,iC.y,q,m);mat3 R=turn(iB.xyz);vP=iA.xyz+R*p*iA.w;vN=R*n;vC=aC;vA=uVP*vec4(vP,1.);vB=uPVP*vec4(iA.xyz-iD.xyz+R*q*iA.w,1.);gl_Position=vA;}`;
const FS_BIRD=LANDV+`in vec3 vP,vN;in vec4 vC,vA,vB;uniform vec3 uEye,uSun,uSunC,uSky,uSea,uFogC,uFogL;uniform float uFogD;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 e=uEye-vP;float d=length(e);e/=d;vec3 N=dot(vN,vN)>1e-12?normalize(vN):e;if(dot(N,e)<0.)N=-N;float l=dot(N,uSun);vec3 c=vC.rgb*(mix(uSea,uSky,smoothstep(-.7,.7,N.y))+uSunC*(max(0.,l*.9+.1)+vC.a*max(0.,-l)));
 c+=pow(max(1.-max(0.,dot(N,e)),0.),3.)*uSky*.12*(.4+vC.rgb);float s=max(d-40.,0.);c=mix(c,mix(uFogL,uFogC,smoothstep(-.60,-.12,(vP.y-uEye.y)/d)),1.-exp(-pow(s*uFogD,1.6)));oC=vec4(c,1.);oV=velo(vA,vB);oV.z=d;oV.w=2.;}`;
// ---- how they fly
const DT=1/30,rad_=PI/180,H=(i,s,k=0)=>hash3(i*7.31+s*1.7+.5,s*3.13+k*5.7+.2,k*2.9+1.3);
// beat of the wings: long glides between a few strokes; a: strength 0..1
const beat=(T,hz,a,ph)=>{const p=TAU*(T*hz+ph);return[.16+a*.62*sin(p),-.16+a*(.34*sin(p-1.15)-.22*max(0,cos(p)))];};
const fwd=y=>[-sin(y),0,-cos(y)];
const list={
 flock(G,f,put){const K=KIND[G.kind];for(let i=0;i<G.n;i++){const r=k=>H(i,G.seed,k),c=G.seat[i],sz=K.span*(.9+.2*r(5)),t0=G.at-8+30*(c.k*.75+.25*r(4)),dt=40+14*r(6),slot=g=>{const e=COASTP.eye(g),h=-rad(e.h),u=(g-t0-G.stay*(.75+.5*r(7)))/30,x=mix(-5,6,r(8))+.5*sin(g*.06+i),y=mix(-2.4,2.7,r(9))+.35*sin(g*.09+i*1.7),z=mix(3.6,12,r(10))-(u>0?5*u*u*(1+r(11)):0),q=[x+Math.sign(x)*max(0,1.3-abs(x)),y,z];return{h,p:[e.p[0]+cos(h)*q[0]-sin(h)*q[2],e.p[1]+q[1],e.p[2]-sin(h)*q[0]-cos(h)*q[2]]};},
   at=g=>{const T=g-t0;if(T<=0)return c.p;const s=slot(g),k=sstep(0,dt,T),l=sstep(0,14,T),o=l*T*.16*(1-k);return[c.p[0]+(s.p[0]-c.p[0])*k*k+c.o[0]*o*1.4,c.p[1]+(s.p[1]-c.p[1])*k*k-1.6*sstep(0,9,T)*sstep(34,9,T),c.p[2]+(s.p[2]-c.p[2])*k*k+c.o[2]*o*1.4];};
   const T=f-t0;if(T<0){const w=sstep(-10,0,T);put(V.add(c.p,[0,.10*sz,0]),[0,0,0],sz,[c.yaw+(r(12)-.5)*2.4*(1-w),.12-.3*w,0,1-.9*w],[mix(-.1,.9,w),mix(0,.1,w),(r(13)-.5)*1.4*sin(f*.03+i*2.1),1],0);continue;}
   const a=at(f-1),p=at(f),b=at(f+1),ha=Math.atan2(-(p[0]-a[0]),-(p[2]-a[2])),hb=Math.atan2(-(b[0]-p[0]),-(b[2]-p[2])),dh=Math.atan2(sin(hb-ha),cos(hb-ha)),t=T/30,hard=sstep(60,24,T),soft=sstep(.45,.75,.5+.5*sin(t*1.6+i*2.4)),k=max(hard,.8*soft),B=beat(t,K.hz*(1+.3*hard),k,r(14)*.3),B0=beat(t-DT,K.hz*(1+.3*hard),k,r(14)*.3),w=sstep(0,8,T),hh=c.yaw+Math.atan2(sin(ha-c.yaw),cos(ha-c.yaw))*w;
   put(p,V.sub(p,a),sz,[hh,mix(-.2,.06,w)+clamp((p[1]-a[1])*.5,-.4,.4),clamp(dh*6,-.9,.9)+.22*sin(t*1.7+i),mix(.4,.03,sstep(0,7,T))],[...B,(r(13)-.5)*.8,sstep(26,8,T)],B0[0]);}},
 soar(G,f,put){const K=KIND[G.kind];for(let i=0;i<G.n;i++){const r=k=>H(i,G.seed,k),R=G.r*(.45+.75*r(1)),v=4.2+1.2*r(2),s=r(3)<.35?-1:1,w=s*v/R,at=g=>{const T=(g-G.at)*DT,a=r(4)*TAU+w*T;return[G.o[0]+cos(a)*R,G.o[1]+(r(5)-.5)*2*G.up*.5+.5*sin(T*.7+i),G.o[2]-sin(a)*R*.8];},p=at(f),q=at(f-1),d=V.sub(p,q),T=f*DT,a=.8*sstep(.55,.85,.5+.5*sin(T*.9+i*2.2)),b=beat(T,K.hz,a,r(6)),b0=beat(T-DT,K.hz,a,r(6));
   put(p,d,K.span*(.92+.16*r(7)),[Math.atan2(-d[0],-d[2]),.06+d[1]*1.5,s*.38,.03],[...b,s*.35*sin(T*.8+i),0],b0[0]);}},
 line(G,f,put){const K=KIND[G.kind],yaw=G.yaw*rad_,g=fwd(yaw),sd=[cos(yaw),0,-sin(yaw)],v=G.kind==='puffin'?8.5:6.4;for(let i=0;i<G.n;i++){const r=k=>H(i,G.seed,k),at=z=>{const T=(z-G.at)*DT;return V.add(V.add(G.o,V.mul(g,v*T-i*(.8+.5*r(1)))),V.add(V.mul(sd,(i-G.n/2)*.42+.25*sin(T*1.1+i)),[0,.22*sin(T*1.6-i*.7)+.25*r(2),0]));},p=at(f),q=at(f-1),T=f*DT,quick=G.kind==='puffin',a=quick?.85:.85*sstep(.35,.6,.5+.5*sin(T*1.5-i*.8)),b=beat(T,K.hz,a,-i*.13),b0=beat(T-DT,K.hz,a,-i*.13);
   put(p,V.sub(p,q),K.span,[yaw,.05+.12*cos(T*1.6-i*.7),.10*cos(T*1.1+i),.02],[...b,0,0],quick?b[0]:b0[0]);}},
 dive(G,f,put,drop){const K=KIND.gannet,yaw=G.yaw*rad_,g=fwd(yaw),T=(f-G.at)*DT,fall=Math.sqrt(2*G.h/6.2),at=t=>{const u=t+fall;return u<0?V.add(G.o,V.add(V.mul(g,-2.6+4.6*u),[0,G.h+.25*sin(u*2),0])):V.add(G.o,V.add(V.mul(g,-2.6*Math.pow(1-u/fall,1.7)),[0,G.h*(1-(u/fall)**2),0]));};
  if(T<.03){const u=T+fall,p=at(T),q=at(T-DT),w=sstep(-.15,.35,u),c=sstep(fall-.42,fall-.12,u),b=beat(f*DT,K.hz,.6*sstep(-.3,-1.2,u)*sstep(.4,.6,.5+.5*sin(f*.07)),.2);put(p,V.sub(p,q),K.span,[yaw+.5*sstep(-.5,0,u)*sstep(.7,.2,u),mix(.02,-1.42,w),.9*sstep(-.4,.05,u)*sstep(.6,.2,u),mix(.03,mix(.42,.90,c),w)],[mix(b[0],.12,w),mix(b[1],-.1,w),0,0],b[0]);}
  // the splash: a thin white column, then a crown of drops that falls back, a ring of foam that spreads
  if(T>-.02&&T<2.6)for(let i=0;i<64;i++){const r=k=>H(i,G.seed+40,k),core=i<24,t=T-.05*r(1),a=r(2)*TAU,vy=core?5.4+3.2*r(3):2.2+2.6*r(3),vr=core?.25*r(4):.7+1.3*r(4),y=vy*t-4.9*t*t*.62;if(t<0||y<-.05)continue;const p=[G.o[0]+cos(a)*(vr*t+.05),y,G.o[2]+sin(a)*(vr*t+.05)],e=(core?.17:.10)*(.5+r(5))*(1-.25*t);drop(p,[cos(a)*vr*DT,(vy-6.1*t)*DT,sin(a)*vr*DT],e,[a,0,0,0]);}
  if(T>0&&T<4)for(let i=0;i<110;i++){const a=i*2.39996,R=.15+1.5*(1-Math.exp(-T*1.1))*(i<70?.80+.30*H(i,G.seed,9):.75*sqrt(H(i,G.seed,9))),e=.075*sstep(4,1.2,T)*(.4+1.1*H(i,G.seed,10)**2);drop([G.o[0]+cos(a)*R,.02,G.o[2]+sin(a)*R],[0,0,0],e,[a,0,0,1]);}},
 beside(G,f,put){const K=KIND[G.kind],r=k=>H(1,G.seed,k),at=g=>{const e=COASTP.eye(g),c={pos:e.p},h=-rad(e.h),q=spline(G.way,g),s=Math.sin(g*.11+G.seed*2)*.06;return{h,p:[c.pos[0]+cos(h)*q[0]-sin(h)*q[2],max(.5,c.pos[1]+q[1]+s),c.pos[2]-sin(h)*q[0]-cos(h)*q[2]],q};},a=at(f),b=at(f-1),e=at(f+1),T=f*DT,vx=(e.q[0]-b.q[0])/2,m=(G.way[0][0]+G.way.at(-1)[0])/2,look=sstep(-24,-12,f-m)*sstep(24,14,f-m),k=.85*sstep(.5,.8,.5+.5*sin(T*2.1+r(1)*6))*(1-.8*look),bt=beat(T,K.hz,k,r(2)),b0=beat(T-DT,K.hz,k,r(2));
  put(a.p,V.sub(a.p,b.p),K.span,[a.h-vx*.5+Math.sign(a.q[0])*(.16+.30*look),.10,clamp(-vx*2.2,-.9,.9)+.30*sin(T*1.45+r(3)*6),.03],[...bt,Math.sign(a.q[0])*.95*look,0],b0[0]);},
 stand(G,f,put){const K=KIND[G.kind],yaw=G.yaw*rad_;for(let i=0;i<G.n;i++){const r=k=>H(i,G.seed,k),x=G.o[0]+(r(1)-.5)*G.long,z=G.o[2]+(r(2)-.5)*G.long*.8,p0=[x,G.by?turf(x,z):G.o[1],z],sz=K.span*(.9+.2*r(3)),t0=r(4)<.75?G.at-10+22*r(5):1e9,T=(f-t0)*DT,h=yaw+(r(6)-.5)*2.4;
   if(T<0){const look=(noise1(f*.035+i*7.3)-.5)*2.4,nod=.05*sin(f*.21+i*3)*sstep(.55,.7,noise1(f*.02+i*3.1));put(V.add(p0,[0,.13*sz,0]),[0,0,0],sz,[h,.62+nod,0,1],[0,0,look,1],0);continue;}
   const at=t=>V.add(p0,V.add(V.mul(fwd(mix(h,yaw,.85)),7*t+13*t*t*sstep(0,.6,t)),[0,2.6*min(t,.6)-1.6*max(0,t-.7)*sstep(.7,1.5,t),0])),t=max(0,T),p=at(t),q=at(max(0,t-DT)),b=beat(T,K.hz,.95,r(7));put(p,V.sub(p,q),sz,[mix(h,yaw,.7),mix(.5,-.12,sstep(0,.8,T)),.2*sin(T*2),mix(.5,.02,sstep(0,.12,T))],[...b,0,sstep(.9,.3,T)],b[0]);}}};
// from the tables to places in the world
const place=G=>{if(G.way||G.done)return;G.done=1;G.yaw=G.yaw||0;
 if(G.rock!=null){const s=COASTX.places(COASTJ).st[G.rock];G.o=[s.x,s.h+G.up+3,-s.n];G.r=s.r+4;return;}
 if(G.on){const[u0,y0]=G.on;G.seat=Array.from({length:G.n},(_,i)=>{const k=H(i,G.seed,1),u=u0+(k-.5)*G.long,y=y0+(H(i,G.seed,2)-.5)*15,fr=COASTJ.frame(u),o=[fr.o[0],0,-fr.o[1]];return{k,p:COASTJ.at(u,y,.25),o,yaw:Math.atan2(-o[0],-o[2])+G.yaw*rad_};});}
 else if(G.by){const e=COASTP.eye(G.by[0]),h=-rad(e.h),x=e.p[0]+cos(h)*G.by[1],z=e.p[2]-sin(h)*G.by[1];G.o=[x,G.by[2]==='land'?turf(x,z):G.by[2],z];G.yaw+=h/rad_;}};
const turf=(x,z)=>{const q=COASTJ.near(x,-z);return COASTJ.land(x,-z,q.u,max(q.w,0));};
const life=G=>[G.from??(G.way?G.way[0][0]:G.t==='dive'?G.at-150:G.t==='flock'?G.at-110:-1e9),G.to??(G.way?G.way.at(-1)[0]:G.t==='flock'?G.at+170:G.t==='dive'?G.at+125:1e9)];
Object.assign(BIRDS,{
 init(){if(this.gpu)return;const g=gl;this.gpu={};const make=(mk,W)=>{const n=mk.v.length/10,d=new Float32Array(n*14);for(let i=0;i<n;i++){d.set(mk.v.slice(i*10,i*10+10),i*14);d.set(W.slice(i*4,i*4+4),i*14+10);}const a=g.createVertexArray(),v=g.createBuffer(),e=g.createBuffer(),I=g.createBuffer();g.bindVertexArray(a);g.bindBuffer(g.ARRAY_BUFFER,v);g.bufferData(g.ARRAY_BUFFER,d,g.STATIC_DRAW);[[0,3,0],[1,3,12],[2,4,24],[3,4,40]].forEach(([l,k,o])=>{g.enableVertexAttribArray(l);g.vertexAttribPointer(l,k,g.FLOAT,false,56,o);});g.bindBuffer(g.ARRAY_BUFFER,I);for(let k=0;k<4;k++){g.enableVertexAttribArray(4+k);g.vertexAttribPointer(4+k,4,g.FLOAT,false,64,k*16);g.vertexAttribDivisor(4+k,1);}g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,e);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(mk.i),g.STATIC_DRAW);g.bindVertexArray(null);return{a,I,n:mk.i.length};};
  for(const k in KIND){const b=build(k);this.gpu[k]=make(b.mk,b.W);}
  const m=new T1.Mk();m.ball([0,0,0],[.5,1,.5],5,6,()=>[.86,.92,.95,.8]);this.gpu.drop=make(m,Array.from({length:m.v.length/10},()=>[4,0,0,0]).flat());this.prog=new Prog('bird',FS_BIRD,VS_BIRD);},
 // every bird at picture f: {gull:[...], ...}, 16 numbers each. Only those the camera (vp) can see
 all(f,vp){const o={gull:[],gannet:[],puffin:[],drop:[]},see=(p,r)=>{if(!vp)return true;const x=vp[0]*p[0]+vp[4]*p[1]+vp[8]*p[2]+vp[12],y=vp[1]*p[0]+vp[5]*p[1]+vp[9]*p[2]+vp[13],w=vp[3]*p[0]+vp[7]*p[1]+vp[11]*p[2]+vp[15];return w>.2&&w<700&&abs(x)<w+r*3&&abs(y)<w+r*3;};
  for(const G of this.sites){place(G);const[a,b]=life(G);if(f<a||f>b)continue;list[G.t](G,f,(p,d,s,B,C,t0)=>{if(see(p,s))o[G.kind].push(...p,s,...B,...C,...d,t0);},(p,d,s,B)=>{if(see(p,s))o.drop.push(...p,s,B[3]?B[0]:0,B[3]?PI/2:0,0,0,0,0,0,0,...d,0);});}return o;},
 draw(f,U,fog){this.init();this.put_(this.all(f,U.uVP),U,fog);},
 put_(o,U,fog){const g=gl;this.prog.use({uVP:U.uVP,uPVP:U.uPVP,uEye:U.uEye,...fog,uSun:SUN_D,uSunC:[1.02,.95,.84],uSky:[.40,.47,.58],uSea:[.16,.23,.27]});g.enable(g.DEPTH_TEST);g.depthMask(true);g.disable(g.BLEND);g.disable(g.CULL_FACE);
  for(const k in o){const d=o[k];if(!d.length)continue;const q=this.gpu[k];this.prog.set('uLen',k==='drop'?1:KIND[k].len);g.bindVertexArray(q.a);g.bindBuffer(g.ARRAY_BUFFER,q.I);g.bufferData(g.ARRAY_BUFFER,new Float32Array(d),g.DYNAMIC_DRAW);g.drawElementsInstanced(g.TRIANGLES,q.n,g.UNSIGNED_SHORT,0,d.length/16);}g.bindVertexArray(null);},
 // ---- the one flight: the sites above belong to the old way along the coast. Here birds live at fixed places over the sea, by the clock of the film (T, seconds), so they circle on through every leg
 // [kind, x, y, n, radius, spread up and down, how many, seed]
 AIR:[['gull',5,169,36,5,4,6,41],['gull',-2,158,51,5,5,7,43],['gull',-11,149,65,5,5,7,57],['gull',-60,58,123,6,8,9,45],['gannet',78,23,341,7,5,7,51],['gull',83,21,388,6,6,9,53],['gannet',143,26,386,7,5,8,55]],
 // gulls that ride the same wind beside her on the way out to the ships: [picture 6000 + clock, right, up, ahead] from the eye; they come from behind the picture and leave it sideways
 BESIDE:[[[[6796,8,3.8,-3],[6816,4.6,1.9,5],[6840,3.7,1.3,8],[6866,4.2,1.8,9],[6892,8,3.4,12],[6916,30,13,5]],1],[[[6806,-9,4.4,-3],[6828,-5.4,2.7,6],[6850,-4.6,2.2,8.5],[6874,-5.4,2.9,10],[6905,-28,12,4]],2],[[[6816,11,5,-3],[6838,7,3.2,8],[6862,6.4,3.0,11],[6886,8,4,13],[6912,32,13,5]],6]],
 air(T,U,fog,cam,which){this.init();const o={gull:[],gannet:[],puffin:[],drop:[]},f=T*30,e=cam.pos,far=.36*gl.drawingBufferHeight*cam.F,L=this.air_||=[...this.AIR.map(([kind,x,y,n,r,up,m,seed])=>({t:'soar',kind,o:[x,y,-n],r,up,n:m,seed,at:0,done:1})),...this.BESIDE.map(([way,seed])=>({t:'beside',kind:'gull',way,seed}))];
  // no bird under four pixels: it grows out of nothing there
  const big=p=>{const d=Math.hypot(p[0]-e[0],p[1]-e[1],p[2]-e[2])/far;return sstep(.25,.19,d)*sstep(1.6,3.2,d*far);};
  for(const G of L){if(which&&!which(G))continue;if(G.way&&(f+6000<G.way[0][0]||f+6000>G.way.at(-1)[0]))continue;list[G.t](G,G.way?f+6000:f,(p,d,s,B,C,t0)=>{const k=big(p);if(k>.01)o[G.kind].push(...p,s*k,...B,...C,...d,t0);},(p,d,s,B)=>{const k=big(p);if(k>.01)o.drop.push(...p,s*k,B[3]?B[0]:0,B[3]?PI/2:0,0,0,0,0,0,0,...d,0);});}
  this.put_(o,U,fog);}});
}
