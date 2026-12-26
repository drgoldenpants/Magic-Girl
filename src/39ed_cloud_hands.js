// ---------- the one flight above the clouds: she skims her hand through the closed floor of cloud (film pictures 3336-3390, the airliner has just gone ahead, the evening comes) ----------
// No cloud is added; the top of the floor is only evened out right beside her fingers, so that they do not lose it. She came down to this floor here already, some twenty pictures later: now she and the eye come down a little sooner in one smooth curve (3297-3347), and she sinks before the eye until her right hand reaches the tops.
// It runs in them for a second and three quarters. The furrow is cut into the cloud itself, in the program of the sheets (38s_cloud_volume.js), so that it has the cloud's own light; a few torn threads run back from the fingertips. Then she is where she always was.
// t: pictures of the film from the roll on, HSHORT.at(clock); film picture = t + 2716. Everything here is a pure function of t.
const SKIM=(()=>{
 const LU=.85/* units of the sky in one metre of hers: so much that the floor lies where her hand is */,A=584,B=700,g5=(a,b,t)=>glide5(a,b,t),hump=(a,b,c,d,t)=>g5(a,b,t)*(1-g5(c,d,t)),
 // the right arm: hand leaves the stick, is there, goes back, is back
  RH=[600,619,669,687],wR=t=>hump(...RH,t),at=n=>HSHORT.at(n),free=()=>JOURNEY&&JNOW!=null&&!(JX&&JX.peek),in_=n=>free()&&n>4095&&n<4215,early=n=>free()&&n>3440&&n<3620;
 // height of the floor: the old way down, begun sooner; and where the floor itself comes up at the end not nearer than before
 // and lower than ever before while she skims
 const LOW=[.30],sink=n=>n<4092||n>4190?0:sstep(4094,4142,n)-sstep(4128,4168,n)+LOW[0]*sstep(4100,4146,n)*(1-sstep(4162,4189,n));
 // ---- axes at her: R right of her course, up, F the way she flies. sky: from her axes to those of the sky (as CLOUDV.toSky)
 const z0=w=>w.map((v,i)=>i>11?+(i>14):v),sky=(cam,n)=>M.mul(z0((SKIM.cam0||HIGH.cam).call(HIGH,cam,n).w),M.invRigid(z0(cam.w))),
  frame=(cam,n)=>{const w=HSPD.way(n),i=M.invRigid(sky(cam,n)),F=V.norm(M.dir(i,[w[0],0,w[1]])),U=V.norm(M.dir(i,[0,1,0]));return{F,U,R:V.cross(F,U)};},to=(f,cam,p)=>{const q=V.sub(p,cam.pos);return[V.dot(q,f.R),V.dot(q,f.U),V.dot(q,f.F)];},from=(f,cam,v)=>[0,1,2].map(i=>cam.pos[i]+f.R[i]*v[0]+f.U[i]*v[1]+f.F[i]*v[2]);
 // the camera of the old film swings up here and down again (3325-3360): the eye keeps its look on the floor before her instead. Only the sky, the clouds and the airliner turn; she is placed by them
 const look=(w,n)=>{const t=at(n),k=hump(580,616,656,692,t);if(k<=0)return w;const p=Math.asin(clamp(-w[9],-1,1));return M.mul(w,M.rx((rad(-6.5)-p)*k));};

 // ---- the eye glides up to her for the touch and back again: metres to the right, up and ahead of its old place, degrees it turns to the right and down, how much longer the lens is.
 // Only the eye does: she, her way and the place of her hand in the cloud stay what they are, so everything of hers is reckoned from the old eye, and the new one comes in when the sky and she are drawn
 const EY={to:[.28,.32,.24],turn:[1,8],lens:1,blow:.4,T:[602,626,666,687]},near_=t=>hump(...EY.T,t),off=t=>V.mul(EY.to,near_(t)),
  eye=(c,n)=>{const t=at(n),k=near_(t);if(k<=0||!in_(n))return c;const f=frame(c,n),p=V.sub(from(f,c,off(t)),[0,0,0]),keep=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;const q=mkCam(M.mul(M.ry(-rad(EY.turn[0])*k),M.mul([...c.w.slice(0,12),0,0,0,1],M.rx(-rad(EY.turn[1])*k))),p,c.F*mix(1,EY.lens,k),.05,2e5);[CAMX,CAMO,SWING]=keep;return Object.assign({},c,q);},
  // the place of the eye over the sheets [x, z]
  aside=(n,o,dt)=>{if(!in_(n))return o;const d=V.mul(off(at(n)+dt),LU);if(!d[0]&&!d[2])return o;const w=HSPD.way(n),q=[...o];q[0]+=-w[1]*d[0]+w[0]*d[2];q[1]+=w[0]*d[0]+w[1]*d[2];return q;};

 // ================= her body =================
 // after the roll the old film lets her come close within twenty pictures (2896-2916), here she takes her time: factor on her distance from the eye
 const DIST=[2.603,2.590,2.596,2.618,2.596,2.450,2.229,2.001,1.830,1.660,1.489,1.382,1.317,1.274,1.264,1.275,1.293,1.314].map((d,i)=>[160+4*i,d]),near=t=>t<=164||t>=228?1:mix(1,2.590*Math.exp(-.700*(u=>u*u*(3-2*u)*.55+.45*u*u*u*(u*(u*6-15)+10))((t-164)/62))/spline(DIST,t)[0],sstep(164,169,t)*sstep(228,220,t));
 // where her right shoulder is while she skims [right, up, ahead in metres from the eye], with the slow breath of the air
 const come=t=>hump(596,626,668,700,t),shoulder=t=>[.02+.030*sin(t*.071+.4),-.24+.022*sin(t*.113+1.),1.98+.02*sin(t*.09)],lean=t=>hump(602,626,664,694,t);
 const shR=(m,P)=>M.pt(m,M.pt(RIG.pose({...P,handL:null,handR:null})[1],RIGDATA.shR));
 const body=(m,P,t,cam,f)=>{const c=[0,.10,.15],r=lean(t),y=M.mul(m,M.mul(M.tr(...c),M.mul(M.mul(M.rx(-rad(3)*r),M.rz(-rad(11)*r)),M.tr(-c[0],-c[1],-c[2])))),k=come(t),d=V.sub(from(f,cam,shoulder(t)),shR(y,P));for(let i=0;i<3;i++)y[12+i]+=d[i]*k;return y;};
 const bow=(it,n)=>{if(it.takeoff||it.land||!it.cam||it.skimmed)return;const t=at(n),c=it.cam,c0=it.pcam||c;
  if(early(n)){if(t<=164||t>=228)return;const f=(m,t,c)=>{const q=near(t)-1,p=V.sub(M.pt(m,[0,.25,.1]),c.pos),y=[...m];for(let i=0;i<3;i++)y[12+i]+=p[i]*q;return y;};it.m=f(it.m,t,c);it.pm=f(it.pm||it.m,t-.5,c0);if(it.mr)it.mr=f(it.mr,t,c);return;}
  if(!in_(n)||t<=A||t>=B)return;const f=frame(c,n);it.skimmed=1;const P=it.P,P0=it.P0||P,d=it.mr&&M.mul(M.invRigid(it.m),it.mr);it.m=body(it.m,P,t,c,f);it.pm=body(it.pm||it.m,P0,t-.5,c0,f);if(d)it.mr=M.mul(it.m,d);};
 // small unrest of the air: slow give, quick trembling
 const give=t=>.010*sin(t*.31+2.6)+.006*sin(t*.53+5.4),trem=(t,k=0)=>{const o=3.1+k*1.9;return .6*sin(t*1.33+o)+.4*sin(t*2.17+2.3*o);};
 // the wrist, from the eye: beside her and down, the elbow a little bent. The cloud presses it up and back
 const wrist=t=>V.add(shoulder(t),[.262+.02*sin(t*.06),-.300+give(t),.030+.018*sin(t*.17+1)]);
 const pose=(P,t,m,cam,f)=>{const w=wR(t);if(w<=0)return P;const o={...P},e=hump(RH[0]-6,RH[1],RH[2]-2,RH[3]+2,t),mi=M.invRigid(m),d=u=>M.dir(mi,[0,1,2].map(i=>f.R[i]*u[0]+f.U[i]*u[1]+f.F[i]*u[2]));
  o.side=(P.side||0)+.16*e;o.twist=(P.twist||0)*(1-e)-.12*e;o.shrug=(P.shrug||0)-.006*e;
  // she looks down along the arm to her hand
  o.hyaw=mix(P.hyaw||0,.50,e);o.hpitch=mix(P.hpitch??P.lean*.62,.42+.04*sin(t*.09),e);o.hroll=mix(P.hroll||0,.12,e);
  // the hand follows the arm late
  const q=g5(RH[1]-14,RH[1]+1,t)*(1-g5(RH[2]+1,RH[2]+13,t)),v=.05*trem(t*.8,1),aim=[mix(.35,.52,q),mix(-.90,-.62+.10*give(t-3)/.016,q),mix(.20,-.22,q)+v*.5],pa=[-mix(.55,.30,q),mix(-.42,-.62,q),mix(.30,-.62,q)];
  const k=HAND.lift({...o,handL:null,handR:null},'R',{p:M.pt(mi,from(f,cam,wrist(t))),a:V.norm(d(aim)),b:V.norm(d(pa))},w,ELB);if(k){k.skim=['R',clamp((w-.25)/.6),t];o.handR=k;}
  return o;};
 const both=(it,n)=>{if(!in_(n))return;const t=at(n);if(t<=A||t>=B)return;const c=it.cam,c0=it.pcam||c,f=frame(c,n);it.P=pose({...it.P,handR:t>RH[0]-6?null:it.P.handR},t,it.m,c,f);it.P0=pose({...(it.P0||it.P),handR:t>RH[0]-6?null:(it.P0||it.P).handR},t-.5,it.pm||it.m,c0,f);};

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

 // ================= hand and cloud =================
 // where the fingers are, in the axes and units of the sky (the clouds are drawn before she is: so it is taken from the wrist's own way); how deep they plough
 const ELB=[.10,-.04,-.10],PLG=[.42,.93,.08,.30],/* the top beside her fingers: over them, how evenly; the furrow: half its width, its depth */tipAt=t=>V.add(wrist(t),[.045,-.075,-.01]),deep=t=>hump(RH[1]-8,RH[1]+6,RH[2]-4,RH[2]+10,t),
  uni=(cam,n)=>{const no={uHnd:[0,0,0,0],uHnt:0,uPlg:PLG,uHnp:[0,0],uBlw:0};if(!cam||!in_(n))return no;const t=at(n),k=deep(t);if(k<=0&&near_(t)<=0)return no;const p=V.sub(tipAt(t),off(t)),w=HSPD.way(n);return{uBlw:EY.blow*near_(t),uHnp:[(-w[1]*p[0]+w[0]*p[2])*LU,(w[0]*p[0]+w[1]*p[2])*LU],uHnd:[...V.mul([p[0],p[2],p[1]],LU),k],uHnt:t,uPlg:PLG};};
 // uCl: the layer of clouds as the sky drew it (speed, distance in units, cover). What of it lies between the eye and her hand hides the hand by as much as it is deep there; nothing else of her is touched
 const G_=G_CAM+`in vec2 uv;uniform sampler2D uCl,uCo,uD;uniform sampler3D uNoise;uniform vec2 uZN,uHu;uniform vec3 uR,uU_,uF_,uTip;uniform vec4 uH;uniform float uLU,uTi,uGo,uIn;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
// distance of the cloud (metres of hers) and its cover, smoothed
vec2 cl(vec2 u,float r){vec2 p=r/vec2(textureSize(uCl,0));vec4 s=vec4(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)s+=texture(uCl,u+vec2(i,j)*p)*float((2-abs(i))*(2-abs(j)))/16.;return vec2(s.z/max(s.w,1e-3)/uLU,s.w);}
// how far the hand is in the cloud: 0 none
float meet(){float c=0.;for(int i=0;i<5;i++){vec2 v=cl(uHu+vec2[5](vec2(0.),vec2(.012,0.),vec2(-.012,0.),vec2(0.,.02),vec2(0.,-.02))[i],2.5);c+=v.y*smoothstep(-.42,-.02,uH.w-v.x)*.2;}return(.6+.4*c)*uIn;}
`,FSM=G_+`void main(){oV=vec4(0.);ivec2 c=ivec2(gl_FragCoord.xy);float z=texelFetch(uD,c,0).r;if(z>.99999)for(int i=0;i<9;i++)z=min(z,texelFetch(uD,clamp(c+ivec2(i%3-1,i/3-1),ivec2(0),textureSize(uD,0)-1),0).r);if(z>.99999)discard;float e=uZN.y/((z*2.-1.)-uZN.x);vec3 d=camRay(uv);float k=e/dot(d,-vec3(uCamM[2]));vec3 p=d*k,q=vec3(dot(p,uR),dot(p,uU_),dot(p,uF_));
 float in_=smoothstep(.19,.13,length(q-uH.xyz))*(.25+.75*smoothstep(.145,.06,length(q-uTip)))*uGo;if(in_<=0.)discard;vec2 v=cl(uv,5.);
 float a=v.y*smoothstep(-.20,.12,k-v.x+.05*(textureLod(uNoise,vec3(uv*9.,uTi*.07),0.).b-.5))*in_*.82;if(a<.003)discard;oC=vec4(0.,0.,0.,a);}`,
 // the threads: drawn out of the cloud by the fingers, thin, torn by the wind, gone again before they reach the eye
 FSF=G_+G_DL+`float ns(vec2 p,float z){return textureLod(uNoise,vec3(p,z),0.).b-.5;}
void main(){oV=vec4(0.);float go=meet();if(go<.02)discard;vec3 d=camRay(uv);vec3 r=vec3(dot(d,uR),dot(d,uU_),dot(d,uF_));if(r.y>-1e-3)discard;vec4 S=vec4(0.),co=texture(uCo,uv);vec3 own=co.a>.05?co.rgb/co.a:D(236.,222.,232.),lit=own*vec3(2.45,1.36,1.80);
 // the furrow on the top of the floor: its bed lies in the shade, the wall away from the sun takes the light
 {vec3 q=r*((uH.y-.05)/r.y);float b=uH.z+.02-q.z;if(b>-.1&&b<1.5){float l=q.x-uH.x-.02*sin(b*5.-uTi*.21)*min(b*3.,1.)-.06*ns(vec2(b*.7-uTi*.10,.3),.2)*min(b*3.,1.),x=l/(.045+.105*max(b,0.)),e=smoothstep(-.05,.10,b)*smoothstep(1.50,.35,b)*go,n=.72+1.3*ns(vec2(x*.07,b*.55-uTi*.13),.7);
  S=vec4(own*vec3(.56,.32,.60),1.)*clamp(.80*exp(-x*x*1.1)*e*n,0.,1.);float w=clamp(.34*exp(-pow((x-1.45)/.62,2.))*e*(n-.1)+.18*exp(-pow((x+1.55)/.60,2.))*e*(n-.1),0.,1.);S=S*(1.-w)+vec4(lit,1.)*w;}}
 // threads torn off behind every finger, and the small puff they come from
 for(int i=0;i<4;i++){float fi=float(i),y=uH.y-.012+.012*fi,t=y/r.y;vec3 q=r*t;float b=uH.z+.02-.012*fi-q.z;if(b<0.||b>.85)continue;float s=uH.x+(fi-1.5)*(.020+.060*b)+(.09*ns(vec2(fi*.31,b*1.2-uTi*.31),.6)+.012*sin(b*17.-uTi*1.3+fi*2.1))*min(b*4.,1.),w=.010+.060*b,x=(q.x-s)/w,n=ns(vec2(x*.06+fi*.37,b*.8-uTi*.17),.2)+.5,a=exp(-x*x)*smoothstep(0.,.05,b)*smoothstep(.83,.12,b)*smoothstep(.30,.66,n)*go*(.80-.6*b);S=S*(1.-a)+vec4(lit,1.)*a;}
 if(S.a<.003)discard;oC=S;}`;
 const VSF=`#version 300 es
precision highp float;out vec2 uv;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;uv=p*.5+.5;gl_Position=vec4(p,1.,1.);}`;
 const depth=()=>{const F=POST.fg,g=gl;let q=SKIM.dt;if(!q||q.w!==F.w||q.h!==F.h){if(q){g.deleteTexture(q.t);g.deleteFramebuffer(q.fb);}const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,F.w,F.h);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.NEAREST],[g.TEXTURE_MAG_FILTER,g.NEAREST],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);const fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,t,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);q=SKIM.dt={t,fb,w:F.w,h:F.h};}
  g.bindFramebuffer(g.READ_FRAMEBUFFER,F.ms?F.mfb:F.fb);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,q.fb);g.blitFramebuffer(0,0,F.w,F.h,0,0,F.w,F.h,g.DEPTH_BUFFER_BIT,g.NEAREST);return q.t;};
 const draw=(it,cam)=>{const n=JNOW;if(!in_(n))return;const t=at(n),q=it.P.handR,k=sstep(.55,.95,wR(t));if(!q||!q.skim||k<=0||!POST.fg||!HIGH.rC)return;const g=gl,f=frame(cam,n),fb=g.getParameter(g.FRAMEBUFFER_BINDING),vp=g.getParameter(g.VIEWPORT),dt=depth();g.bindFramebuffer(g.FRAMEBUFFER,fb);g.viewport(...vp);
  const v=cam.vp,ax=[cam.w[8],cam.w[9],cam.w[10]],z=d=>{const p=V.mad(cam.pos,ax,-d);return(v[2]*p[0]+v[6]*p[1]+v[10]*p[2]+v[14])/(v[3]*p[0]+v[7]*p[1]+v[11]*p[2]+v[15]);},zB=(z(1)-z(5))/(1-.2),zA=z(1)-zB,w=T1.tip(it,'R',.085),h=to(f,cam,w),e=[0,1,2,3].map(i=>v[i]*w[0]+v[4+i]*w[1]+v[8+i]*w[2]+v[12+i]),
   U={...camU(cam,cam,0),uCl:HIGH.rC.tex[1],uCo:HIGH.rC.tex[0],uD:dt,uNoise:NOISE3,uZN:[zA,zB],uR:f.R,uU_:f.U,uF_:f.F,uLU:LU,uTi:t,uH:[...h,V.len(h)],uHu:[e[0]/e[3]*.5+.5,e[1]/e[3]*.5+.5],uGo:k,uIn:deep(t),uTip:to(f,cam,T1.tip(it,'R',.135))};
  g.disable(g.CULL_FACE);g.enable(g.DEPTH_TEST);g.depthMask(false);g.enable(g.BLEND);g.blendFunc(g.ZERO,g.ONE_MINUS_SRC_ALPHA);g.depthFunc(g.GREATER);fsq(SKIM.pm||=new Prog('skimm',FSM,VSF),U);blendPre();g.depthFunc(g.EQUAL);fsq(SKIM.pf||=new Prog('skimf',FSF,VSF),U);g.depthFunc(g.LESS);g.depthMask(true);g.disable(g.BLEND);g.bindVertexArray(null);};
 return{at,on:in_,look,EY,eye,aside,up:n=>in_(n)?off(at(n))[1]*LU:0,ELB,PLG,LOW,wR,sink,bow,pose:both,hand,draw,RH,uni,tipAt,sleeve:n=>[0,in_(n)?wR(at(n)):0]};})();
{const own=HIGH.cam;HIGH.cam=function(c,n){const r=own.call(this,c,n);if(!SKIM.on(n))return r;const keep=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;const q=mkCam(SKIM.look(r.w,n),[0,0,0],r.F,.02,400);[CAMX,CAMO,SWING]=keep;return Object.assign({},r,q);};}
{const own=HIGH.sink;HIGH.sink=function(n,...r){return own.call(this,n,...r)+SKIM.sink(n)-SKIM.up(n);};}
HIGH.aside=(n,o,dt)=>SKIM.aside(n,o,dt);
{const own=RIDEFEEL.apply;RIDEFEEL.apply=function(it,...r){const f=it.feel;own.call(this,it,...r);if(!f&&it.feel)SKIM.bow(it,JNOW);};}
// here the world S makes her (38_above.js): after its own hands come ours
{const own=riderUpdate;riderUpdate=function(it){if(it.kind==='rider2'&&SKIM.on(JNOW)&&!it.land&&!it.takeoff&&!it.skimp){it.skimp=1;SKIM.pose(it,JNOW);}return own(it);};}
{const own=drawRider;drawRider=function(it,cam,pcam,L,t,velK){own(it,cam,pcam,L,t,velK);if(SKIM.on(JNOW)&&it.kind==='rider2'&&!it.land&&!it.takeoff&&!cam.armIn&&!(typeof NORIDER!=='undefined'&&NORIDER))SKIM.draw(it,cam);};}
// the furrow in the sheet of 38s_cloud_volume.js. uHnd: the fingers [right of her way, along it, height, how deep]: behind them the top is pressed in, its two rims stand up a little, further back it closes again
{const own=CLOUDV.sheet;CLOUDV.sheet=function(...a){const s=own.apply(this,a),x='if(uPw.w>0.)furrow(w,k);return k;}',y='vec4 mp(vec2 w){',z='a*=1.-cl*vec3(.45,.88,1.);';if(!s.includes(x)||!s.includes(y)||!s.includes(z))throw new Error('cloud hands: the sheet has changed');return s.replace(y,`uniform vec4 uHnd,uPlg;uniform vec2 uHnp;uniform float uHnt,uBlw;
void plough(vec2 w,inout vec4 k){vec2 a=w-uOrg;float b=uHnd.y-dot(a,uWay.xy),l=dot(a,vec2(-uWay.y,uWay.x))-uHnd.x;if(b<-1.4||b>2.4||abs(l)>1.6)return;
 k.x=mix(k.x,uHnd.z+uPlg.x,uPlg.y*uHnd.w*exp(-l*l/.30)*smoothstep(-1.2,-.1,b)*smoothstep(1.7,.6,b));
 float n=sin(b*7.+uHnt*.9)*.6+sin(b*15.+uHnt*2.1+1.)*.4,x=(l-.018*n*min(b*3.,1.))/(uPlg.z+.075*max(b,0.)),g=uHnd.w*smoothstep(-.10,.08,b)*smoothstep(1.7,.25,b);if(abs(x)<4.)k.x+=g*uPlg.w*(-exp(-x*x)+.40*exp(-pow((abs(x)-1.75)/.6,2.)));}
`+y).replace(x,'if(uPw.w>0.)furrow(w,k);if(uHnd.w>0.)plough(w,k);return k;}').replace(z,'cl*=1.-uBlw*smoothstep(.10,.55,length(p.xz-uHnp));'+z);};
 const u=CLOUDV.uni;CLOUDV.uni=function(){return{...u.call(this),...SKIM.uni(this.shs.cam,this.shs.n)};};
 const w=CLOUDV.swap;CLOUDV.swap=function(cam,n,t){const b=w.call(this,cam,n,t);this.shs.cam=cam;return b;};}
