// ---------- the one flight above the clouds: she skims her hand over the top of the clouds that lie at her right (pictures 2880-3031 of the film) ----------
// No cloud is added, moved or changed. In the sea of clouds two great sheets of 38r_high_speed.js pass at her right (their near edge at pictures 2922-2940 and 2970-2992), some 3 units beside her old way and 1.1 under it; her right hand is in them at 2929-2938 and 2980-2994. A small heap
// goes by under her left hand at 2994. So the way itself bends a little: she and the eye drift over to that edge and back. Her fingers go into it; the cloud lies before them as deep as it really is there (the layer of clouds keeps the distance of every point),
// a fine furrow and a few threads run back from them. Nothing is drawn where a hand meets no cloud.
// t: pictures of the film from the roll on, HSHORT.at(clock); film picture = t + 2716. Everything here is a pure function of t.
const SKIM=(()=>{
 const T0=164,T1_=316,LU=1.5/* units of the sky in one metre of hers, near by */,g5=(a,b,t)=>glide5(a,b,t),hump=(a,b,c,d,t)=>g5(a,b,t)*(1-g5(c,d,t));
 // [t]: how long each arm is out (hand leaves the stick, is there, goes back, is back)
 const RH=[196,212,274,292],LH=[246,264,281,298];
 const at=n=>HSHORT.at(n),on=n=>JOURNEY&&n!=null&&n>3440&&n<3745&&!(JX&&JX.peek),wL=t=>hump(...LH,t),wR=t=>hump(...RH,t);
 // the way: how far to the right of the old one and how far under it (units). It goes round the single heaps at 2941 and 2994, and no nearer to the sheets than the light in the picture stays calm (main: 23 % of it changes more than three times a second, here 24 %)
 const row=(K,t)=>t<=T0||t>=T1_?0:spline(K,t)[0],SIDE=[[150,0],[T0,0],[190,.3],[204,1.3],[212,2.05],[218,1.85],[223,2.0],[234,2.75],[250,2.65],[263,2.1],[271,2.15],[279,3.0],[288,2.1],[303,.4],[T1_,0],[330,0]],DOWN=[[150,0],[T0,0],[190,.3],[208,.95],[224,.95],[240,.55],[258,.85],[272,.92],[279,.45],[288,.25],[303,.05],[T1_,0],[330,0]];
 const side=t=>row(SIDE,t),down=t=>row(DOWN,t),sink=n=>on(n)?down(at(n)):0,aside=(n,o,dt=0)=>{if(!on(n))return o;const a=side(at(n)+dt);if(!a)return o;const w=HSPD.way(n);return[o[0]-w[1]*a,o[1]+w[0]*a,...o.slice(2)];};

 // ---- axes at her: R right of her course, up, F the way she flies; her place is given from the eye [right, up, ahead]
 const frame=n=>{const w=HSPD.way(n),F=V.norm([w[0],0,w[1]]);return{F,R:V.norm(V.cross(F,[0,1,0]))};},to=(f,cam,p)=>{const q=V.sub(p,cam.pos);return[V.dot(q,f.R),q[1],V.dot(q,f.F)];},from=(f,cam,v)=>[0,1,2].map(i=>cam.pos[i]+f.R[i]*v[0]+(i===1?v[1]:0)+f.F[i]*v[2]);

 // ================= her body =================
 // how far she is from the eye: the old film lets her come close within twenty pictures, here she takes her time (factor on that distance)
 const DIST=[2.603,2.590,2.596,2.618,2.596,2.450,2.229,2.001,1.830,1.660,1.489,1.382,1.317,1.274,1.264,1.275,1.293,1.314].map((d,i)=>[160+4*i,d]),near=t=>t<=T0||t>=228?1:mix(1,2.590*Math.exp(-.700*(u=>u*u*(3-2*u)*.55+.45*u*u*u*(u*(u*6-15)+10))((t-T0)/62))/spline(DIST,t)[0],sstep(T0,T0+5,t)*sstep(228,220,t));
 const lean=t=>.9*hump(194,214,262,284,t),low=t=>hump(190,214,274,300,t);
 // she herself goes a little further over than the eye
 const over=t=>.30*hump(196,214,272,300,t);
 const body=(m,t,cam,f)=>{const w=low(t),r=lean(t),c=[0,.10,.15],y=M.mul(m,M.mul(M.tr(...c),M.mul(M.mul(M.rx(-rad(5)*w),M.rz(-rad(12)*r)),M.tr(-c[0],-c[1],-c[2])))),q=near(t)-1,p=V.sub(M.pt(m,[0,.25,.1]),cam.pos);const u=over(t);for(let i=0;i<3;i++)y[12+i]+=p[i]*q+f.R[i]*u-(i===1?.10*u:0);return y;};
 const bow=(it,n)=>{if(!on(n)||it.takeoff||it.land||!it.cam)return;const t=at(n);if(t<=T0||t>=T1_)return;const c=it.cam,c0=it.pcam||c,f=frame(n);it.m=body(it.m,t,c,f);it.pm=body(it.pm||it.m,t-.5,c0,f);if(it.mr)it.mr=body(it.mr,t,c,f);};
 // small unrest of the air on hand s: slow give, quick trembling
 const give=(s,t)=>{const o=s==='L'?0:2.6;return .011*sin(t*.31+o)+.007*sin(t*.53+1.7*o+1);},trem=(s,t,k=0)=>{const o=(s==='L'?0:3.1)+k*1.9;return .6*sin(t*1.33+o)+.4*sin(t*2.17+2.3*o);};
 // height of the wrist under the eye (metres) while the hand skims
 const TOP=[[196,-.42],[210,-.50],[222,-.50],[236,-.40],[250,-.40],[258,-.50],[274,-.52],[292,-.48]];
 const pose=(P,t,m,cam,f)=>{const l=wL(t),r=wR(t),a=max(l,r);if(a<=0)return P;const o={...P},J=RIGDATA,e=hump(RH[0]-6,RH[1],RH[2]-2,RH[3]+2,t),sd=lean(t+3),mi=M.invRigid(m);
  o.side=(P.side||0)+.28*sd;o.proll=(P.proll||0)+.05*sd;o.twist=(P.twist||0)*(1-e)-.10*sd*e;o.lean=mix(P.lean,.80,e);o.shrug=(P.shrug||0)+.006*e;
  // she looks down along the arm to her hand
  o.hyaw=mix(P.hyaw||0,.50*sd,e);o.hpitch=mix(P.hpitch??P.lean*.62,.34+.05*sin(t*.09),e);o.hroll=mix(P.hroll||0,.13*sd,e);
  for(const s of'LR'){const w=s==='L'?l:r;if(w<=.002)continue;const g=s==='L'?-1:1,O=RIG.pose({...o,handL:null,handR:null}),S=to(f,cam,M.pt(m,M.pt(O[1],V.add(J['sh'+s],[0,o.shrug,0])))),A=s==='L'?LH:RH,d=u=>M.dir(mi,[0,1,2].map(i=>f.R[i]*u[0]+(i===1?u[1]:0)+f.F[i]*u[2]));let p,aim,pa;
   // the skimming hand: as far out as the arm reaches with the elbow a little bent, down on the cloud; the free one spread into the wind. The hand follows the arm late; the air presses it back and up
   const q=g5(A[1]-14,A[1]+1,t)*(1-g5(A[2]+1,A[2]+13,t)),v=.05*trem(s,t*.8,1),L=.372,ds=.03+.02*sin(t*.17+g);
   if(s==='R'){const wy=spline(TOP,t)[0]+give(s,t),dy=clamp(wy-S[1],-.33,.1),ou=sqrt(L*L-dy*dy-ds*ds);p=[S[0]+g*ou,S[1]+dy,S[2]+ds];aim=[g*mix(.45,.80,q),mix(-.86,-.44+.9*give(s,t-3)/.018*.10,q),mix(.20,-.30,q)+v*.5];pa=[-g*mix(.55,.34,q),mix(-.42,-.92,q),mix(.30,.12,q)];}
   else{const dy=mix(-.02,-.17,hump(266,275,279,288,t))+1.2*give(s,t);p=[S[0]+g*sqrt(L*L-dy*dy-.0036),S[1]+dy,S[2]-.06];aim=[g*.90,mix(-.5,-.10+5*give(s,t-3),q),-.36+v*.6];pa=[-g*.12,-.96,.16];}
   const h={p:M.pt(mi,from(f,cam,p)),a:V.norm(d(aim)),b:V.norm(d(pa))},k=HAND.lift({...o,handL:null,handR:null},s,h,w,[.17,.05,-.03]);if(k){k.skim=[s,clamp((w-.25)/.6),t];o['hand'+s]=k;}}
  return o;};
 const both=(it,n)=>{const f=frame(n),t=at(n),c=it.cam,c0=it.pcam||c;it.P=pose({...it.P,handL:null,handR:null},t,it.m,c,f);it.P0=pose({...(it.P0||it.P),handL:null,handR:null},t-.5,it.pm||it.m,c0,f);};

 // ================= her hands: every finger by itself =================
 // the open hand of the mesh, turned at its joints: a loose bend that grows from the index finger to the little one, fingers a little apart, each gives to the air in its own time, the thumb free. Places as in SOFTHAND
 const HANDS={};const hand=(s,open,t)=>{const S=HANDS[s]||=(()=>{const F=SOFTHAND.F,EDGE=SOFTHAND.EDGE,m=parseMesh('rider_arm'+s+'o.bm'),A=m.attr,n=m.n,J=RIGDATA,h=J['ha'+s],W=J['wr'+s],L=[],loc=(x,y,z)=>[h[0]*x+h[1]*y+h[2]*z,h[4]*x+h[5]*y+h[6]*z,h[8]*x+h[9]*y+h[10]*z],D=weave(n,[[A.pos,3],[A.nrm,3],[A.abi,4],[A.aw,4],[new Float32Array(n),1]]);
   for(let i=0;i<n;i++){const p=loc(A.pos[3*i]-W[0],A.pos[3*i+1]-W[1],A.pos[3*i+2]-W[2]).map(x=>x*1000);if(p[0]>14)L.push({i,p,n:loc(A.nrm[3*i],A.nrm[3*i+1],A.nrm[3*i+2])});}
   const cls=c=>c<EDGE[0]?0:c<EDGE[1]?1:c<EDGE[2]?2:3,thumb=p=>sstep(18,27,p[1])*sstep(26,33,p[2])*sstep(18,30,p[0]),b=F.map((f,q)=>f[3].map(a=>{let s=0,k=1e-6;for(const v of L)if(abs(v.p[0]-a)<4&&cls(v.p[2])===q&&thumb(v.p)<.1){s+=v.p[1];k++;}return s/k;}));
   for(const v of L){const p=v.p,C=F.map(f=>f[0]),x=clamp(p[2],C[0],C[3]);let j=0;while(j<2&&x>C[j+1])j++;const u=(x-C[j])/(C[j+1]-C[j]);v.t=thumb(p);v.w=[0,1,2,3].map(q=>mix(q===j?1-u:q===j+1?u:0,cls(p[2])===q?1:0,sstep(76,86,p[0]))*(1-v.t));}
   const mesh=skinMesh('rider_arm'+s+'o');mesh.skim=1;return{D,L,mesh,b,h,W};})(),F=SOFTHAND.F,r=rad(1),{h,W,D}=S;
  // little finger .. index finger: bend at the three joints, spread (+ to the index finger's side)
  const air=q=>trem(s,t,q),B=[0,1,2,3].map(q=>{const c=[23,15,9,3][q],y=c*(.92+.16*sin(t*.21-q*.55))+1.6*air(q);return[mix(6,y*.62,open),mix(5,y*1.05+1.2*sin(t*.47-q*.8),open),mix(4,y*.62+1.4*air(q+4),open)];}),SP=[-7.5,-2.6,1.6,6.5].map((v,q)=>v*open+.7*air(q+7)*open),TH=open*(9+1.4*air(9));
  for(const v of S.L){let[a,b,c]=v.p,[x,y,z]=v.n;
   if(v.t>0){const k=TH*r*v.t*sstep(20,44,a),o=Math.cos(k),e=Math.sin(k),da=a-22,dc=c-36;a=22+da*o-dc*e;c=36+da*e+dc*o;[x,z]=[x*o-z*e,x*e+z*o];}
   for(let j=2;j>=0;j--){let k=0,A=0,E=0;for(let q=0;q<4;q++){const w=v.w[q],f=F[q];k+=w*B[q][j]*sstep(f[3][j]-8,f[3][j]+8,v.p[0]);A+=w*f[3][j];E+=w*S.b[q][j];}if(!k||v.t>.98)continue;const m=1-v.t;A/=m;E/=m;k*=r;const o=Math.cos(k),e=Math.sin(k),da=a-A,db=b-E;a=A+da*o-db*e;b=E+da*e+db*o;[x,y]=[x*o-y*e,x*e+y*o];}
   {let k=0,C=0;for(let q=0;q<4;q++){k+=v.w[q]*SP[q];C+=v.w[q]*F[q][0];}k*=r*sstep(62,80,v.p[0]);if(k){C/=1-v.t;const o=Math.cos(k),e=Math.sin(k),da=a-71,dc=c-C;a=71+da*o-dc*e;c=C+da*e+dc*o;[x,z]=[x*o-z*e,x*e+z*o];}}
   const i=15*v.i;v.q=[a/1e3,b/1e3,c/1e3];const[a1,b1,c1]=v.q;for(let e=0;e<3;e++){D[i+e]=W[e]+h[e]*a1+h[4+e]*b1+h[8+e]*c1;D[i+3+e]=h[e]*x+h[4+e]*y+h[8+e]*z;}}
  gl.bindBuffer(gl.ARRAY_BUFFER,S.mesh.sk);gl.bufferSubData(gl.ARRAY_BUFFER,0,D);gl.bindBuffer(gl.ARRAY_BUFFER,null);return S.mesh;};

 // the cat looks over to the hand in the cloud
 const cat=(o,n)=>{if(n==null||!(n>3560&&n<3720))return;const w=hump(198,210,260,274,at(n));if(w<=0)return;o.hy=mix(o.hy,.60,w);o.hp=mix(o.hp,-.12,w);o.lx=mix(o.lx,.06,w);};

 // ================= hand and cloud =================
 // uCl: the layer of clouds as the sky drew it (speed, distance in units, cover). What of it lies between the eye and her hand hides the hand by as much as it is deep there; nothing else of her is touched
 const G_=G_CAM+`in vec2 uv;uniform sampler2D uCl,uCo,uD;uniform sampler3D uNoise;uniform vec2 uZN;uniform vec3 uR,uF_;uniform vec4 uH;uniform vec2 uHu;uniform vec3 uTip;uniform float uLU,uTi,uGo;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
// distance of the cloud (metres of hers) and its cover, smoothed
vec2 cl(vec2 u,float r){vec2 p=r/vec2(textureSize(uCl,0));vec4 s=vec4(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)s+=texture(uCl,u+vec2(i,j)*p)*float((2-abs(i))*(2-abs(j)))/16.;return vec2(s.z/max(s.w,1e-3)/uLU,s.w);}
// how far the hand is in the cloud: 0 none
float meet(){float c=0.;for(int i=0;i<5;i++){vec2 v=cl(uHu+vec2[5](vec2(0.),vec2(.012,0.),vec2(-.012,0.),vec2(0.,.02),vec2(0.,-.02))[i],2.5);c+=v.y*smoothstep(-.42,-.02,uH.w-v.x)*.2;}return c*uGo;}
`,FSM=G_+`void main(){oV=vec4(0.);ivec2 c=ivec2(gl_FragCoord.xy);float z=texelFetch(uD,c,0).r;if(z>.99999)for(int i=0;i<9;i++)z=min(z,texelFetch(uD,clamp(c+ivec2(i%3-1,i/3-1),ivec2(0),textureSize(uD,0)-1),0).r);if(z>.99999)discard;float e=uZN.y/((z*2.-1.)-uZN.x);vec3 d=camRay(uv);float k=e/dot(d,-vec3(uCamM[2]));vec3 p=d*k;vec3 q=vec3(dot(p,uR),p.y,dot(p,uF_))-uH.xyz;vec3 q2=vec3(dot(p,uR),p.y,dot(p,uF_))-uTip;float in_=smoothstep(.19,.13,length(q))*(.25+.75*smoothstep(.145,.06,length(q2)))*uGo;if(in_<=0.)discard;vec2 v=cl(uv,5.);
 float a=v.y*smoothstep(-.20,.12,k-v.x+.05*(textureLod(uNoise,vec3(uv*9.,uTi*.07),0.).b-.5))*in_;if(a<.003)discard;oC=vec4(0.,0.,0.,a*.82);}`,
 // the furrow: fine, along her way from the fingers back, soft; the threads: drawn out of the cloud by the fingers, thin, gone again before they reach the eye. Only where there is cloud, on its own surface
 FSF=G_+G_DL+`void main(){oV=vec4(0.);vec3 d=camRay(uv);vec3 r=vec3(dot(d,uR),d.y,dot(d,uF_));float go=meet();if(go<.02)discard;vec2 v=cl(uv,4.);float flat_=smoothstep(.10,.015,fwidth(v.x));vec4 S=vec4(0.),co=texture(uCo,uv);vec3 own=co.a>.05?co.rgb/co.a:D(236.,222.,232.),lit=mix(own,D(255.,236.,236.),.30);
 if(v.y>.05){vec3 q=r*v.x;float b=uH.z-q.z,w=.020+.040*min(max(b,0.),.5),x=(q.x-uH.x-.010*sin(q.z*13.+uTi*1.1)*min(b*4.,1.))/w,on=smoothstep(-.03,.05,b)*smoothstep(.75,.0,b)*smoothstep(.26,.10,abs(q.y-uH.y))*go*v.y*flat_;float g=exp(-x*x*1.6)*on;S=vec4(own*vec3(.10,.11,.20),1.)*g*.24;}
 // threads: on the plane through the hand, a little over the cloud, torn by the wind
 for(int i=0;i<4;i++){float fi=float(i),y=uH.y-.006+.012*fi;if(abs(r.y)<1e-3)break;float t=y/r.y;if(t<=0.)continue;vec3 q=r*t;float b=uH.z+.01-.012*fi-q.z;if(b<0.||b>.62)continue;float N1=textureLod(uNoise,vec3(fi*.31,b*1.5-uTi*.31,.6),0.).b-.5,s=uH.x+(fi-1.5)*(.020+.022*b)+(.05*N1+.012*sin(b*17.-uTi*1.3+fi*2.1))*min(b*4.,1.),w=.008+.070*b,x=(q.x-s)/w,n=textureLod(uNoise,vec3(x*.05+fi*.37,b*.55-uTi*.13,.2),0.).b,a=exp(-x*x)*smoothstep(0.,.05,b)*smoothstep(.60,.06,b)*smoothstep(.25,.70,n)*go*(.60-.5*b);S=S*(1.-a)+vec4(lit,1.)*a;}
 if(S.a<.003)discard;oC=S;}`;
 const VSF=`#version 300 es
precision highp float;out vec2 uv;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;uv=p*.5+.5;gl_Position=vec4(p,1.,1.);}`;
 const depth=()=>{const F=POST.fg,g=gl;let q=SKIM.dt;if(!q||q.w!==F.w||q.h!==F.h){if(q){g.deleteTexture(q.t);g.deleteFramebuffer(q.fb);}const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,F.w,F.h);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.NEAREST],[g.TEXTURE_MAG_FILTER,g.NEAREST],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);const fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,t,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);q=SKIM.dt={t,fb,w:F.w,h:F.h};}
  g.bindFramebuffer(g.READ_FRAMEBUFFER,F.ms?F.mfb:F.fb);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,q.fb);g.blitFramebuffer(0,0,F.w,F.h,0,0,F.w,F.h,g.DEPTH_BUFFER_BIT,g.NEAREST);return q.t;};
 const draw=(it,cam)=>{const n=JNOW,t=at(n);if(!(it.P.handR&&it.P.handR.skim||it.P.handL&&it.P.handL.skim)||!POST.fg||!HIGH.rC)return;const g=gl,f=frame(n),fb=g.getParameter(g.FRAMEBUFFER_BINDING),vp=g.getParameter(g.VIEWPORT),dt=depth();g.bindFramebuffer(g.FRAMEBUFFER,fb);g.viewport(...vp);
  const v=cam.vp,ax=[cam.w[8],cam.w[9],cam.w[10]],z=d=>{const p=V.mad(cam.pos,ax,-d);return(v[2]*p[0]+v[6]*p[1]+v[10]*p[2]+v[14])/(v[3]*p[0]+v[7]*p[1]+v[11]*p[2]+v[15]);},zB=(z(1)-z(5))/(1-.2),zA=z(1)-zB,U={...camU(cam,cam,0),uCl:HIGH.rC.tex[1],uCo:HIGH.rC.tex[0],uD:dt,uNoise:NOISE3,uZN:[zA,zB],uR:f.R,uF_:f.F,uLU:LU,uTi:t};
  g.disable(g.CULL_FACE);g.enable(g.DEPTH_TEST);g.depthMask(false);g.enable(g.BLEND);for(const s of'RL'){const q=it.P['hand'+s],k=sstep(.55,.95,s==='R'?wR(t):wL(t));if(!q||!q.skim||k<=0)continue;const w=T1.tip(it,s,.085),h=to(f,cam,w),e=[0,1,2,3].map(i=>v[i]*w[0]+v[4+i]*w[1]+v[8+i]*w[2]+v[12+i]);Object.assign(U,{uH:[...h,V.len(h)],uHu:[e[0]/e[3]*.5+.5,e[1]/e[3]*.5+.5],uGo:k,uTip:to(f,cam,T1.tip(it,s,.135))});g.blendFunc(g.ZERO,g.ONE_MINUS_SRC_ALPHA);g.depthFunc(g.GREATER);fsq(SKIM.pm||=new Prog('skimm',FSM,VSF),U);blendPre();g.depthFunc(g.EQUAL);fsq(SKIM.pf||=new Prog('skimf',FSF,VSF),U);}g.depthFunc(g.LESS);g.depthMask(true);g.disable(g.BLEND);g.bindVertexArray(null);};
 return{at,on,wL,wR,sink,aside,bow,cat,pose:both,hand,draw,RH,LH,side,down,near,sleeve:n=>{const t=at(n);return[wL(t),wR(t)];}};})();
{const own=HIGH.sink;HIGH.sink=function(n,...r){return own.call(this,n,...r)+SKIM.sink(n);};}
HIGH.aside=(n,o,dt)=>SKIM.aside(n,o,dt);
{const own=RIDEFEEL.apply;RIDEFEEL.apply=function(it,...r){const f=it.feel;own.call(this,it,...r);if(!f&&it.feel)SKIM.bow(it,JNOW);};}
CATX.skim=(o,f,k,n)=>SKIM.cat(o,n);
{const own=drawRider;drawRider=function(it,cam,pcam,L,t,velK){own(it,cam,pcam,L,t,velK);if(SKIM.on(JNOW)&&it.kind==='rider2'&&!it.land&&!it.takeoff&&!cam.armIn&&!(typeof NORIDER!=='undefined'&&NORIDER))SKIM.draw(it,cam);};}
