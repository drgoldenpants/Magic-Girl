// ---------- life in the city: cats, balloons, gulls, drones, a helicopter ... and what the girl and the cat touch on their way ----------
// LK: a small kit for solid things that move. A mesh has up to 16 bones; every point hangs on two of them. Metres, y up, things look along -z.
const LK=(()=>{
 const T=(...p)=>M.tr(...p),mul=(...m)=>m.reduce((a,b)=>M.mul(a,b));
 // point: place 3, normal 3, colour 3 (linear), material, bones 2, share of the second. Materials: 0 cloth and skin, 1 rubber of a balloon, 2 paint, 3 gives light (colour x 6), 4 feathers, 5 glass
 class Mold{constructor(){this.v=[];this.i=[];this.c=[.5,.5,.5];this.k=0;this.b=[0,0,0];}
  set(c,k=0,b=0,b2,w){this.c=c;this.k=k;this.b=typeof b==='function'?b:[b,b2??b,w||0];return this;}
  pt(p,n,c){const b=typeof this.b==='function'?this.b(p):this.b;this.v.push(...p,...n,...(c||this.c),this.k,b[0],b[1],b[2]);return this.v.length/13-1;}
  // surface P(u,v), u and v 0..1; normals from its slopes, col(u,v,p) optional
  sheet(P,nu,nv,col,flip){const o=this.v.length/13,e=2e-3,s=flip?-1:1;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=P(u,v),a=V.sub(P(u+e,v),P(u-e,v)),b=V.sub(P(u,min(v+e,1)),P(u,max(v-e,0)));let n=V.cross(a,b);const l=V.len(n);n=l>1e-12?V.mul(n,s/l):[0,v<.5?-1:1,0];this.pt(p,n,col&&col(u,v,p));}
   for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=o+j*(nu+1)+i,q=a+nu+1;this.i.push(a,a+1,q,a+1,q+1,q);}return this;}
  ell(c,r,nu=14,nv=9,m,col){return this.sheet((u,v)=>{const a=u*TAU,b=(v-.5)*PI*.9999,q=[cos(b)*cos(a)*r[0],sin(b)*r[1],-cos(b)*sin(a)*r[2]];return V.add(c,m?M.dir(m,q):q);},nu,nv,col);}
  // tube along points; r: radius or [across, up] per point
  loft(pts,r,nu=10,col,up=[0,1,0],sub=4){const n=pts.length-1,G=(a,t)=>{const i=min(n-1,floor(t*n)),u=t*n-i,g=k=>a[clamp(k,0,n)],A=g(i-1),B=g(i),C=g(i+1),D=g(i+2);return B.map((b,j)=>b+.5*u*(C[j]-A[j]+u*(2*A[j]-5*b+4*C[j]-D[j]+u*(3*(b-C[j])+D[j]-A[j]))));},R=r.map(x=>Array.isArray(x)?x:[x,x]);
   return this.sheet((u,v)=>{const p=G(pts,clamp(v,0,.99999)),t=V.norm(V.sub(G(pts,min(.99999,v+.01)),G(pts,max(0,v-.01))));let x=V.cross(up,t);if(V.len(x)<.03)x=V.cross([0,0,1],t);x=V.norm(x);const y=V.cross(t,x),q=G(R,clamp(v,0,.99999)),a=u*TAU;return V.mad(V.mad(p,x,cos(a)*max(q[0],1e-4)),y,sin(a)*max(q[1],1e-4));},nu,n*sub,col);}
  box(c,b,m){for(let a=0;a<3;a++)for(const s of[-1,1]){const n=[0,0,0],u=[0,0,0],w=[0,0,0];n[a]=s;u[(a+1)%3]=1;w[(a+2)%3]=1;const k=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,y])=>{const q=[0,1,2].map(i=>(n[i]+u[i]*x+w[i]*y)*b[i]);return this.pt(V.add(c,m?M.dir(m,q):q),m?M.dir(m,n):n);});s>0?this.i.push(k[0],k[1],k[2],k[0],k[2],k[3]):this.i.push(k[0],k[2],k[1],k[0],k[3],k[2]);}return this;}
  mesh(){return new Mesh(new Float32Array(this.v),[3,3,4,3],this.i);}}
 const VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;layout(location=3)in vec3 aB;uniform mat4 uVP,uPVP,uB[16],uQ[16];out vec3 vP,vN,vR;out vec4 vC,vA,vZ;
void main(){int a=int(aB.x),b=int(aB.y);mat4 m=uB[a]*(1.-aB.z)+uB[b]*aB.z,q=uQ[a]*(1.-aB.z)+uQ[b]*aB.z;vec4 w=m*vec4(aP,1.);vP=w.xyz;vN=mat3(m)*aN;vR=aP;vC=aC;vA=uVP*w;vZ=uPVP*(q*vec4(aP,1.));gl_Position=vA;}`;
 const G_LIFE=G_NOISE+`uniform vec3 uEye,uSky,uHor,uGnd,uSun,uSunC,uFogC,uTint;uniform float uFog,uT,uGlow,uEnv;uniform vec4 uPt[4];uniform vec3 uPtC[4];
layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
vec3 amb(vec3 n){float u=n.y*.5+.5;return mix(mix(uGnd,uHor,smoothstep(0.,.5,u)),uSky,smoothstep(.45,1.,u));}
vec3 fogged(vec3 c,vec3 p){float d=length(p-uEye);return mix(uFogC,c,exp(-d*uFog));}
vec3 lit(vec3 a,vec3 N,vec3 P,vec3 V,float k){vec3 e=amb(N);vec3 c=a*e;float nl=dot(N,uSun),w=k==1.||k==4.?.45:.18;c+=a*uSunC*.318*max(0.,(nl+w)/(1.+w));vec3 R=reflect(-V,N);float f=.04+.96*pow(1.-sat(dot(N,V)),5.);
 float g=k==1.?.9:k==2.?.8:k==5.?1.:.0;float win=k==1.||k==2.||k==5.?1.:0.;vec3 env=mix(uHor,uSky,smoothstep(-.1,.7,R.y));env=mix(uGnd*1.4,env,smoothstep(-.15,.05,R.y));c+=env*f*g;c+=uSunC*win*pow(sat(dot(R,uSun)),k==1.?160.:90.)*2.2;
 for(int i=0;i<4;i++)if(uPt[i].w>0.){vec3 d=uPt[i].xyz-P;float r2=dot(d,d);vec3 l=d/sqrt(r2);float at=1./(r2+uPt[i].w);c+=uPtC[i]*at*(a*.318*max(0.,(dot(N,l)+w)/(1.+w))+win*pow(sat(dot(R,l)),120.)*.6);if(k==1.)c+=uPtC[i]*at*a*.10*sat(-dot(N,l));}
 return c;}
`;
 const FS=G_LIFE+`in vec3 vP,vN,vR;in vec4 vC,vA,vZ;
void main(){vec3 V=normalize(uEye-vP),N=normalize(vN);float k=floor(vC.w+.5);if(dot(N,V)<0.&&k!=2.)N=-N;vec3 a=vC.rgb*uTint;vec3 c;
 if(k==3.)c=vC.rgb*6.*uGlow;
 else{c=lit(a,N,vP,V,k);
  // rubber: the light goes through it; towards the edge one looks through more of it
  if(k==1.){float nv=sat(dot(N,V));c=c*.72+a*(uHor*.55+uSky*.35+uSunC*.09*sat(.5-.5*dot(N,uSun)))*(.55+.75*nv)*vec3(1.);c*=mix(.72,1.06,smoothstep(0.,.55,nv));}
  if(k==4.){float b=sat(-dot(N,uSun));c+=a*uSunC*.05*b;}}
 oC=vec4(max(fogged(c,vP),0.),1.);oV=vec4((vA.xy/vA.w-vZ.xy/max(vZ.w,.02))*.5,vA.w,1.)*uEnv;}`;
 // strings and ropes: a ribbon that faces the camera, never thinner than a pixel (then it gets paler)
 const VL=`#version 300 es
layout(location=0)in vec4 aP;layout(location=1)in vec3 aQ;layout(location=2)in vec3 aD;layout(location=3)in vec4 aC;uniform mat4 uVP,uPVP;uniform vec3 uEye;uniform float uPx;out vec3 vP,vN;out vec4 vC,vA,vZ;out float vS;
void main(){vec3 v=normalize(uEye-aP.xyz),s=normalize(cross(aD,v)+1e-6);float d=length(uEye-aP.xyz),w=abs(aP.w),m=max(w,uPx*d*.6);vec4 q=vec4(aP.xyz+s*sign(aP.w)*m,1.);vP=q.xyz;vN=v;vS=sign(aP.w);vC=vec4(aC.rgb,aC.a*w/m*smoothstep(.35,1.3,d));vN=normalize(v+s*vS*.7);vA=uVP*q;vZ=uPVP*vec4(aQ+s*sign(aP.w)*m,1.);gl_Position=vA;}`;
 const FL=G_LIFE+`in vec3 vP,vN;in vec4 vC,vA,vZ;in float vS;void main(){vec3 V=normalize(uEye-vP);vec3 c=fogged(lit(vC.rgb,normalize(vN),vP,V,0.),vP);oC=vec4(max(c*vC.a,0.),vC.a);oV=vec4((vA.xy/vA.w-vZ.xy/max(vZ.w,.02))*.5*vC.a,vA.w*vC.a,vC.a)*uEnv;}`;
 let R=null;const init=()=>R||=(()=>{const vb=gl.createBuffer(),va=gl.createVertexArray();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,vb);[[4,0],[3,16],[3,28],[4,40]].forEach(([n,o],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,56,o);});gl.bindVertexArray(null);return{p:new Prog('life',FS,VS),l:new Prog('lifel',FL,VL),va,vb,mesh:{}};})();
 const flat=(a,o)=>{for(let i=0;i<a.length;i++)o.set(a[i],i*16);return o;},A=new Float32Array(256),B=new Float32Array(256);
 // things: {mesh, b:[bone matrices], q:[those half a picture before], tint, glow}
 const draw=(list,U)=>{const r=init();r.p.use(U);for(const t of list){r.p.set('uB',flat(t.b,A));r.p.set('uQ',flat(t.q||t.b,B));r.p.set('uTint',t.tint||[1,1,1]);r.p.set('uGlow',t.glow??1);t.mesh.draw();}};
 // lines: {p:[points], q:[points before], w: half width or list, c: colour, a: cover}
 const lines=(list,U)=>{const o=[];for(const l of list){const n=l.p.length;for(let i=0;i<n;i++){const d=V.sub(l.p[min(i+1,n-1)],l.p[max(i-1,0)]),q=(l.q||l.p)[i],w=Array.isArray(l.w)?l.w[i]:l.w,c=[...l.c,l.a??1];const put=s=>o.push(...l.p[i],w*s,...q,...d,...c);if(i===0&&o.length)put(-1);put(-1);put(1);if(i===n-1)put(1);}}
  if(!o.length)return;const r=init();r.l.use(U);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(r.va);gl.bindBuffer(gl.ARRAY_BUFFER,r.vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(o),gl.DYNAMIC_DRAW);gl.drawArrays(gl.TRIANGLE_STRIP,0,o.length/14);gl.disable(gl.BLEND);gl.bindVertexArray(null);};
 const mesh=(name,make)=>{const r=init();return r.mesh[name]||=(()=>{const m=new Mold();make(m);return m.mesh();})();};
 // place, direction of flight, up -> matrix of a thing that looks along -z
 const face=(p,d,up=[0,1,0])=>{const z=V.mul(V.norm(d),-1),x=V.norm(V.cross(up,z)),y=V.cross(z,x);return M.basis(x,y,z,p);};
 return{init,Mold,draw,lines,mesh,face,mul,T,G_LIFE};})();
// ---- a gull: body, tail, two wings of three pieces (0 body, 1 head, 2-4 left wing from the shoulder out, 5-7 right, 8 tail). Span 1.3 m
const GULL=(()=>{const W=[.055,.24,.44],WHITE=[.80,.80,.79],SOFT=[.50,.51,.53],grey=[.15,.175,.21],dark=[.018,.018,.020];
 // far: a coarser one for the flocks
 const build=far=>LK.mesh(far?'gullfar':'gull',m=>{/* beside her in the night a full white would burn out and its edges stand in steps */const white=far?WHITE:SOFT,N=far?1:2,sm=(a,b,x)=>sstep(a,b,x);
  m.set(white,4,p=>p[2]<-.13?[0,1,sstep(-.13,-.19,p[2])]:p[2]>.13?[0,8,sstep(.13,.20,p[2])]:[0,0,0]);
  // the back: grey, its feathers lie over each other like tiles; it ends in a soft line at the neck and at the rump
  const back=(u,v,p)=>{const k=sm(.016,.034,p[1])*sm(-.150,-.105,p[2])*sm(.150,.105,p[2]),r=p[2]/.026,o=.5*(floor(r)&1),q=abs(((p[0]/.021+o)%1+1)%1-.5)*2,e=((r+.35*q*q)%1+1)%1;return V.mix(white,V.mul(grey,far?1:.86+.26*sm(.55,.95,e)),k);};
  m.loft([[0,.014,-.283],[0,.016,-.268],[0,.017,-.240],[0,.012,-.205],[0,.004,-.155],[0,-.004,-.07],[0,-.003,.04],[0,.006,.14],[0,.012,.22]],[.004,[.021,.022],[.031,.034],[.032,.034],[.040,.041],[.057,.056],[.054,.051],[.030,.027],.006],14*N,back,[0,1,0],4*N);
  // the tail: twelve feathers, spread a little
  m.set(white,4,8);m.sheet((u,v)=>{const s=u*2-1,t=(u*11)%1,z=.165+.140*v*(1-.16*s*s)-.007*v*v*(2*t-1)**2;return[s*(.020+.056*v),.012-.010*s*s,z];},far?8:44,far?3:5,(u,v)=>{const t=abs(((u*11)%1)*2-1);return V.mul(white,far?1:1-.20*v*sm(.80,1,t));});
  // the bill: slender, its upper half bends down over the lower one; a red spot below
  m.set([.82,.50,.06],2,1);m.loft([[0,.015,-.272],[0,.014,-.298],[0,.011,-.320],[0,.004,-.334],[0,-.003,-.338]],[[.0095,.0085],[.0070,.0070],[.0055,.0060],[.0040,.0045],[.0008,.001]],8);m.set([.66,.40,.06],2,1);m.loft([[0,.004,-.268],[0,.003,-.296],[0,.002,-.318],[0,.003,-.326]],[[.0075,.0050],[.0058,.0042],[.0040,.0040],[.0008,.001]],7);m.set([.55,.03,.02],2,1);m.ell([0,-.0005,-.313],[.0045,.0028,.0050],6,5);
  for(const s of[-1,1]){m.set([.30,.22,.04],2,1);m.ell([s*.0258,.026,-.249],[.0052,.0066,.0066],8,6);m.set([.004,.004,.005],2,1);m.ell([s*.0292,.026,-.250],[.0036,.0044,.0044],8,6);
   m.set([.70,.38,.25],0,8);m.loft([[s*.018,-.030,.10],[s*.018,-.024,.17],[s*.018,-.014,.235]],[.005,.004,.007],6);
   // wing: chord and sweep along the span, a thin rounded profile, hollow below. The arm carries rounded feathers side by side, the hand ten long ones that stand apart like fingers
   const o=s<0?2:5,bone=p=>{const x=abs(p[0]),a=sstep(W[1]-.05,W[1]+.05,x),b=sstep(W[2]-.05,W[2]+.05,x);return x<.08?[0,o,sstep(.03,.08,x)]:b>0?[o+1,o+2,b]:[o,o+1,a];};m.set(white,4,bone);
   const H0=.41,X1=.665,feather=x=>x<H0?(x-.03)/.0238:15.966+(x-H0)/(X1-H0)*10,part=x=>abs(((feather(x)%1)+1)%1*2-1),hand=x=>sm(H0-.03,H0+.05,x);
   const chord=x=>(mix(.146,.128,sm(.03,.30,x))*(1-.66*sm(.38,X1,x))+.012*sm(.44,.56,x)*(1-sm(.60,X1,x))),lead=x=>-.085-.055*sm(.03,.22,x)+.045*sm(.22,.42,x)+.150*sm(.36,X1,x),xs=v=>.03+.635*v;
   const side=up=>(u,v)=>{const x=xs(v),c=chord(x),t=clamp(u,0,1),h=.013*sqrt(t)*(1-t)*2.6*(1-.75*v),cam=.016*sin(PI*min(1,t*1.1))*(1-.5*v),q=part(x),n=mix(.045,.34*(.35+.65*sm(H0,.60,x)),hand(x)),z=lead(x)+c*t*(1-n*q*q*q*sm(.45,1,t)),ti=.0025*(1-q)*sm(.3,.9,t)*(up?1:.6);return[s*x,.012+cam+(up?h+ti:-h*.35+ti*.5),z];};
   const col=up=>(u,v,p)=>{const x=xs(v),k=far?0:1,q=part(x),ln=1-.30*k*sm(.72,1,q)*sm(.42,.60,u),row=1-.16*k*sm(.90,1,1-abs(u-.40-.05*(1-q*q))*14)-.10*k*sm(.90,1,1-abs(u-.22-.04*(1-((x/.017)%1*2-1)**2))*14),hd=sm(.500,.530,x+.05*u-.06*(1-u)),f=floor(feather(x)),wt=u>.90-.03*q?1:0,mir=f>=23&&f<=24&&u>.52&&u<.74&&q<.72?1:0;
    const base=up?V.mul(grey,ln*row):V.mul([.66,.67,.68],1-.5*(1-ln)-.6*(1-row)),edge=far?(u<.035?1:sm(.80,.86,u+.02*(1-q*q))*(1-hand(x)*.6)):.62*sm(.80,.97,u+.02*(1-q*q))*(1-hand(x)*.8);let c=V.mix(base,V.mul(white,ln),edge);if(hd>0)c=V.mix(c,wt||mir?white:V.mul(up?dark:[.05,.05,.055],ln),hd);return c;};
   m.sheet(side(true),far?8:14,far?52:156,col(true),s>0);m.sheet(side(false),far?6:10,far?52:156,col(false),s<0);}});
 // flap: phase of the beat, amp: how far (0 glides), fold: wings drawn in (startled), head: [yaw,pitch], tail: spread and turned
 const bones=(m,o={})=>{const{ph=0,amp=.5,fold=0,yaw=0,nod=0,dih=.10,tail=0,up=0}=o,a1=dih+amp*(.10+.62*sin(ph))+.62*up,a2=-.10+amp*(.05-.42*sin(ph-.75))-dih*.8-.5*fold+.20*up,a3=-.06-amp*(.06+.52*sin(ph-1.35))-.25*fold+.16*up,sw=.10*amp*max(0,-cos(ph))+.55*fold,b=[m],R=(p,q)=>LK.mul(LK.T(...p),q,LK.T(-p[0],-p[1],-p[2]));
  const lift=LK.T(0,-.016*amp*sin(ph-.2),0),B=M.mul(m,lift);b[0]=B;b[1]=M.mul(B,R([0,.005,-.17],M.mul(M.ry(-yaw),M.rx(nod))));
  for(const s of[-1,1]){const i=s<0?2:5,p1=[s*W[0],.012,-.05],p2=[s*W[1],.014,-.10],p3=[s*W[2],.014,-.07],A=M.mul(B,R(p1,M.mul(M.rz(s*a1),M.mul(M.ry(s*sw*.6),M.rx(.12*amp*cos(ph)))))),C=M.mul(A,R(p2,M.mul(M.rz(s*a2),M.ry(-s*sw*.5))));b[i]=A;b[i+1]=C;b[i+2]=M.mul(C,R(p3,M.mul(M.rz(s*a3),M.ry(-s*sw*1.1))));}
  b[8]=M.mul(B,R([0,.01,.16],M.mul(M.rx(tail),M.rz(o.twist||0))));return b;};
 return{build,bones};})();
// ---- cats of the city: they sit, look, prick their ears and swing their tails. Bones: 0 body, 1 head, 2 tail from its root, 3 tip of the tail. Sits at y 0, looks along -z, .46 m tall
const CATS=(()=>{const COL=[[.030,.026,.030],[.42,.20,.06],[.50,.48,.45],[.17,.16,.17]],N=[0,.30,-.05],R0=[0,.05,.16],R1=[0,.05,.36];
 const build=ci=>LK.mesh('citycat'+ci,m=>{const c=COL[ci%4],w=ci===1||ci===3?[.62,.58,.52]:c;m.set(c,4,0);m.loft([[0,0,.09],[0,.06,.10],[0,.15,.07],[0,.24,.0],[0,.31,-.05],[0,.345,-.06]],[[.10,.12],[.118,.135],[.105,.115],[.078,.082],[.055,.060],[.035,.04]],14,null,[0,0,1]);
  for(const s of[-1,1]){m.ell([s*.085,.055,.05],[.052,.068,.10],9,7);m.loft([[s*.042,.20,-.045],[s*.040,.10,-.075],[s*.040,.015,-.085]],[.036,.026,.024],8,null,[0,0,1]);m.set(w,4,0);m.ell([s*.040,.014,-.105],[.026,.018,.040],8,5);m.set(c,4,0);}m.set(w,4,0);m.ell([0,.21,-.062],[.045,.075,.035],9,7);
  m.set(c,4,1);m.ell([0,.395,-.085],[.074,.064,.070],13,10);for(const s of[-1,1]){m.loft([[s*.043,.435,-.070],[s*.052,.480,-.066],[s*.056,.505,-.064]],[[.027,.014],[.015,.008],[.003,.002]],7,null,[0,0,1]);m.set([.75,.85,.18],2,1);m.ell([s*.030,.402,-.143],[.0155,.0145,.010],8,6);m.set([.01,.01,.01],2,1);m.ell([s*.030,.402,-.1515],[.0045,.012,.004],6,5);m.set(c,4,1);}
  m.set(w,4,1);m.ell([0,.372,-.142],[.032,.023,.026],9,6);m.set([.35,.10,.10],0,1);m.ell([0,.384,-.167],[.008,.006,.005],6,4);
  m.set(c,4,p=>[2,3,sstep(.22,.42,p[2])]);m.loft([[0,.05,.14],[0,.045,.24],[0,.04,.34],[0,.045,.44],[0,.055,.52]],[.030,.028,.026,.024,.012],8,null,[0,1,0]);});
 // o: yaw, pitch, tilt of the head, tail swing (sideways), hang: the tail hangs down behind a ledge
 const bones=(m,o={})=>{const R=(p,q)=>LK.mul(LK.T(...p),q,LK.T(-p[0],-p[1],-p[2])),t=M.mul(m,R(R0,M.mul(M.ry(o.tail||0),M.rx(o.hang||0))));return[m,M.mul(m,R(N,LK.mul(M.ry(o.yaw||0),M.rx(o.pitch||0),M.rz(o.tilt||0)))),t,M.mul(t,R(R1,M.mul(M.ry((o.tail2??o.tail)||0),M.rx(-(o.hang||0)*.5))))];};
 return{build,bones};})();
// ---- toys of the air
const AIRY={
 balloon:()=>LK.mesh('balloon',m=>{m.set([1,1,1],1);const R=.155;m.sheet((u,v)=>{const b=(v-.5)*PI*.9999,a=u*TAU,k=sin(b),r=R*cos(b)*(1+.05*k),y=R*(k<0?k*1.30+.03*k*k*k:k*1.06);return[r*cos(a),y,-r*sin(a)];},22,16);
  m.set([.7,.7,.7],1);m.loft([[0,-.196,0],[0,-.206,0],[0,-.214,0],[0,-.222,0]],[.012,.006,.012,.016],8,null,[0,0,1]);}),
 // drone: body, four arms with rotors (discs of light grey blur), a camera eye below, green and red lamps
 drone:()=>LK.mesh('drone',m=>{m.set([.16,.17,.18],2);m.ell([0,0,0],[.11,.042,.16],14,8);m.set([.72,.72,.72],2);m.ell([0,.018,.01],[.075,.032,.11],12,7);for(const x of[-1,1])for(const z of[-1,1]){m.set([.05,.055,.06],2);m.loft([[x*.07,0,z*.09],[x*.15,.012,z*.15],[x*.21,.02,z*.19]],[.016,.012,.014],6);m.loft([[x*.21,.0,z*.19],[x*.21,.05,z*.19]],[.02,.017],8,null,[1,0,0]);}
  m.set([.02,.02,.025],5);m.ell([0,-.055,-.10],[.034,.034,.034],10,7);m.set([.10,.8,.22],3);m.ell([.22,.0,.20],[.016,.016,.016],6,5);m.ell([-.22,.0,.20],[.016,.016,.016],6,5);m.set([1,.10,.05],3);m.ell([.22,.0,-.20],[.016,.016,.016],6,5);m.ell([-.22,.0,-.20],[.016,.016,.016],6,5);}),
 rotor:()=>LK.mesh('rotor',m=>{m.set([.04,.042,.045],0);for(const s of[0,PI])m.sheet((u,v)=>{const r=.02+.98*v,w=.055*(1-.5*v),a=s;return[r*cos(a)-(u-.5)*w*2*sin(a),.02*(u-.5),r*sin(a)+(u-.5)*w*2*cos(a)];},2,3);}),
 // helicopter, 10 m: bones 0 body, 1 main rotor, 2 tail rotor
 heli:()=>LK.mesh('heli',m=>{const red=[.42,.030,.035],w=[.68,.69,.70];m.set(w,2);m.loft([[0,1.05,-2.75],[0,1.08,-2.60],[0,1.25,-2.0],[0,1.45,-1.0],[0,1.50,.3],[0,1.65,1.4],[0,1.85,2.2]],[[.04,.04],[.32,.30],[.66,.62],[.82,.86],[.80,.86],[.50,.56],[.22,.26]],20,(u,v,p)=>p[1]<1.22+.05*p[2]?red:w);
  m.set([.015,.022,.032],5);m.loft([[0,1.40,-2.42],[0,1.50,-2.15],[0,1.66,-1.45],[0,1.72,-.75]],[[.36,.16],[.60,.36],[.80,.50],[.70,.45]],16);m.set(w,2);m.loft([[0,1.85,2.0],[0,1.95,3.4],[0,2.05,5.2]],[.24,.17,.10],10,(u,v)=>v>.6&&v<.8?red:w);m.set(red,2);m.loft([[0,1.95,4.7],[0,2.5,5.2],[0,3.0,5.55]],[[.04,.38],[.035,.30],[.02,.18]],10,null,[1,0,0]);m.box([0,2.05,4.5],[.9,.02,.16]);
  m.set(w,2);m.loft([[0,2.2,-.3],[0,2.42,.1],[0,2.35,1.1],[0,2.1,1.7]],[[.2,.1],[.42,.26],[.36,.24],[.1,.1]],12);m.set([.1,.1,.1],2);m.loft([[0,2.4,.05],[0,2.92,.05]],[.07,.06],8,null,[1,0,0]);for(const x of[-1,1]){m.loft([[x*.95,.28,-2.1],[x*.95,.14,-1.7],[x*.95,.12,1.1],[x*.95,.14,1.4]],[.035,.035,.035,.03],6);for(const z of[-1.0,.6])m.loft([[x*.5,.85,z],[x*.95,.13,z]],[.03,.03],6);}
  m.set([.03,.03,.035],0,1);for(let i=0;i<3;i++){const a=i*TAU/3;m.sheet((u,v)=>{const r=.1+4.6*v,k=(u-.5)*.24;return[r*cos(a)-k*sin(a),2.95+.03*v-.02*(u-.5),.05+r*sin(a)+k*cos(a)];},2,6);}m.set([.03,.03,.035],0,2);for(const a of[0,PI/2])m.sheet((u,v)=>{const r=(v-.5)*1.5,k=(u-.5)*.12;return[.16,2.95+r*cos(a)-k*sin(a),5.35+r*sin(a)+k*cos(a)];},2,4);}),
 // hot-air balloon, 22 m high, lit from inside by its burner; an empty basket with sand bags and a lantern
 hot:()=>LK.mesh('hot',m=>{const P=[[.62,.05,.04],[.85,.62,.28],[.05,.16,.40],[.85,.62,.28]];m.set([1,1,1],1);m.sheet((u,v)=>{const q=v*PI*.93,y=9-9*Math.cos(PI-q)*-1,t=1-v,yy=20.5-17.2*(1-Math.cos(t*PI*.86))/(1-Math.cos(PI*.86)),r=8.2*Math.pow(sin(clamp(t*PI*.86,0,PI)),.82)*(1+.012*cos(u*TAU*24)),a=u*TAU;return[r*cos(a),yy,-r*sin(a)];},96,26,(u,v)=>{const k=floor(((u%1)+1)%1*16+1e-6)&3,z=v>.62&&v<.72;return z?P[(k+2)&3]:P[k];});
  m.set([.16,.09,.045],0);m.box([0,.55,0],[.62,.55,.5]);m.set([.05,.03,.02],0);m.box([0,1.12,0],[.68,.06,.56]);for(const x of[-1,1])for(const z of[-1,1])m.loft([[x*.6,1.1,z*.48],[x*1.5,3.4,z*1.4]],[.025,.02],4);m.set([.02,.02,.03],0);for(const x of[-.62,.62]){m.ell([x,.95,.2],[.09,.16,.09],8,6);m.ell([x,.95,-.2],[.09,.16,.09],8,6);}m.set([1,.55,.16],3);m.ell([0,3.0,0],[.10,.42,.10],8,6);}),
 // confetti cannon: a tube that looks along -z, on a foot
 cannon:()=>LK.mesh('cannon',m=>{m.set([.62,.63,.65],2);m.loft([[0,0,.42],[0,0,.40],[0,0,-.20],[0,0,-.62],[0,0,-.66]],[.06,.13,.13,.115,.125],14);m.set([.03,.03,.035],0);m.ell([0,0,-.665],[.10,.10,.01],12,5);m.set([.55,.04,.05],2);m.loft([[0,0,-.30],[0,0,-.42]],[.127,.127],14);}),
 kite:()=>LK.mesh('kite',m=>{const C=[[.62,.04,.05],[.80,.42,.03],[.03,.25,.42],[.80,.42,.03]];m.set([1,1,1],1);[[0,.62],[.42,0],[0,-.85],[-.42,0]].forEach((a,i,L)=>{const b=L[(i+1)%4];m.sheet((u,v)=>{const x=mix(0,mix(a[0],b[0],u),v),y=mix(0,mix(a[1],b[1],u),v);return[x,y,.35*abs(x)];},3,3,()=>C[i]);});})};
// ---- a bunch of balloons on strings: worked out once, step by step, from the picture they are let go to the last one (always the same).
// knot(f): place of the hand that holds the strings, or null while nobody holds them; air(p): wind. Each balloon: lift, drag, its string, pushes off its neighbours
const BUNCH=(()=>{const N=11,SUB=16,COL=[[.75,.020,.025],[.90,.36,.015],[.92,.70,.04],[.03,.30,.62],[.80,.10,.30],[.10,.50,.16],[.80,.78,.74],[.40,.08,.50],[.02,.45,.52],[.90,.30,.02],[.70,.02,.10]];
 const g=9.81,LIFT=13,DR=1.9,SLIP=.86;   // upward pull and drag per mass; the drag is that of a light thing in the slipstream of the girl
 const LN=i=>.47+.040*(i%4)+.24*(i/N);   // length of the strings
 function solve({f0,f1,p0,rise=1.1,hold,air,free}){const FR=free||[0,0,0,.95];let loose=-1;   // free: what carries them off once they are let go (gust up between the houses: x, y, z, metres per second squared), and how fast the slipstream lets go of them
  const L=Array.from({length:N},(_,i)=>LN(i)),dir=Array.from({length:N},(_,i)=>{const a=i*2.399963,r=sqrt((i+.5)/N)*.75;return V.norm([cos(a)*r,1,sin(a)*r]);});
  let K=p0.slice(),Kv=[0,rise,0],drag=0,Hv=[0,0,0],P=dir.map((d,i)=>V.mad(K,d,L[i])),Q=P.map(()=>[0,rise,0]);const out=[],dt=1/(FPS*SUB),fr=(f)=>{const h=hold(f);return h;};
  for(let f=f0;f<=f1;f++){out.push({k:K.slice(),p:P.map(p=>p.slice()),h:!!hold(f)});for(let s=0;s<SUB;s++){const t=f+s/SUB,h=hold(t+1/SUB);
    if(h){Kv=V.mul(V.sub(h,K),1/dt);K=h.slice();}else{const w=air(K,t);Kv=V.mad(Kv,V.sub(w,Kv),min(1,dt*6));Kv[1]-=dt*2.2;}
    if(h){drag=min(1,drag+dt*30);Hv=Kv;}else drag=max(0,drag-dt*FR[3]);if(h)loose=0;else if(loose>=0)loose=min(1,loose+dt*5);   // near her the air flies along with her: they hang in her slipstream, and for a moment after she has let go
    for(let i=0;i<N;i++){const w=V.mix(air(P[i],t),Hv,SLIP*drag*drag*(3-2*drag)),r=V.sub(w,Q[i]),sp=V.len(r);Q[i]=V.mad(Q[i],r,min(.5,dt*DR*(1+.32*sp)));Q[i][1]+=dt*LIFT;if(loose>0){Q[i][0]+=dt*FR[0]*loose;Q[i][1]+=dt*FR[1]*loose;Q[i][2]+=dt*FR[2]*loose;}P[i]=V.mad(P[i],Q[i],dt);}
    if(!h)K=V.mad(K,Kv,dt);
    for(let it=0;it<3;it++){for(let i=0;i<N;i++)for(let j=0;j<i;j++){const d=V.sub(P[i],P[j]),l=V.len(d)+1e-6,m=.318;if(l<m){const n=V.mul(d,(m-l)*.42/l);P[i]=V.add(P[i],n);P[j]=V.sub(P[j],n);Q[i]=V.mad(Q[i],n,.35/dt*.12);Q[j]=V.mad(Q[j],n,-.35/dt*.12);}}
     let back=[0,0,0];for(let i=0;i<N;i++){const d=V.sub(P[i],K),l=V.len(d),x=l-L[i]-.19;if(x>0){const n=V.mul(d,1/l),z=h?1:.86;P[i]=V.mad(P[i],n,-x*z);if(!h)back=V.mad(back,n,x*.14);const u=V.dot(V.sub(Q[i],h?Kv:Kv),n);if(u>0){Q[i]=V.mad(Q[i],n,-u*z);if(!h)Kv=V.mad(Kv,n,u*.05);}}}K=V.add(K,back);}}}
  return out;}
 // drawing between two pictures of the table; knot: place where the strings come together, tail of the strings below it
 function at(T,f0,f){const x=clamp(f-f0,0,T.length-1.001),i=floor(x),u=x-i,a=T[i],b=T[i+1];return{k:V.mix(a.k,b.k,u),p:a.p.map((p,j)=>V.mix(p,b.p[j],u)),v:V.mul(V.sub(b.k,a.k),FPS)};}
 function parts(T,f0,f,o={}){const A=at(T,f0,f),B=at(T,f0,f-.5),things=[],strings=[],mt=(q,j)=>{const up=V.norm(V.sub(q.p[j],q.k)),x=V.norm(V.cross(up,[.3,.1,1])),z=V.cross(x,up);return M.basis(x,up,z,q.p[j]);},rib=(q,j,f)=>{const m=mt(q,j),e=M.pt(m,[0,-.215,0]),n=9,l=V.len(V.sub(e,q.k)),sl=max(0,LN(j)-l)*.5+.012;return Array.from({length:n+1},(_,i)=>{const s=i/n,p=V.mix(q.k,e,s),w=4*s*(1-s)*sl;return V.add(p,[w*sin(j*2.1+s*5+f*.13),-.4*w,w*cos(j*1.7+s*4+f*.11)]);});},
   tl=(q,f)=>{const back=V.mul(V.sub(q.v,o.wind||[0,0,0]),-.045);return[0,1,2].map(j=>Array.from({length:8},(_,i)=>{const s=i/7,L=.30+.10*j,b=V.norm(V.add(back,[0,-.55,0]));return V.add(q.k,V.add(V.mul(b,L*s),[.03*s*sin(f*.55-s*6+j*2),.035*s*sin(f*.71-s*7+j),.03*s*cos(f*.6-s*5+j*3)]));}));};
  for(let j=0;j<N;j++){const m=mt(A,j),k=.93+.13*((j*7%5)/4);things.push({mesh:AIRY.balloon(),b:[M.mul(m,M.sc(k,k,k))],q:[M.mul(mt(B,j),M.sc(k,k,k))],tint:COL[j]});strings.push({p:rib(A,j,f),q:rib(B,j,f-.5),w:.0016,c:[.75,.74,.72],a:.95});}
  const ta=tl(A,f),tb=tl(B,f-.5);ta.forEach((p,j)=>strings.push({p,q:tb[j],w:.0016,c:[.75,.74,.72],a:.95}));return{things,strings,A};}
 return{solve,parts,at,N};})();
// ---- confetti: shot out of cannons (mouth and moment uG = x y z t0, direction uA), slowed by the air within a second, then it tumbles down slowly; n scraps from every cannon
const CONFETTI=(()=>{const VS=`#version 300 es
layout(location=0)in vec2 aQ;uniform mat4 uVP,uPVP;uniform vec4 uG[12];uniform vec3 uA[12];uniform int uN;uniform vec3 uW,uEye;uniform float uT,uDt,uPx,uTop;out vec3 vP,vN;out vec4 vC,vA,vZ;
float h(float n){return fract(sin(n*12.9898)*43758.5453);}
vec3 pos(float i,float t){int g=int(i)%uN;float a=t-uG[g].w-.10*h(i+.15),k=2.1+1.3*h(i+.35),e=1.-exp(-k*max(a,0.)),sp=.75+.65*h(i+.3);vec3 d=normalize(uA[g]+(vec3(h(i+.5),h(i+.9),h(i+.1))-.5)*.62);
 vec3 p=uG[g].xyz+d*(24.+26.*h(i+.7))/k*e;float s=max(a,0.)-e/k,w=max(a,0.)*(1.5+2.*h(i+.7))+i;p.y-=sp*s;p+=uW*s+vec3(sin(w),0.,cos(w*.83+i))*(.18+.2*h(i+.2))*e;return p;}
mat3 rot(float i,float t){float a=t*(3.+5.*h(i+.4))+i*3.,b=t*(2.+4.*h(i+.6))+i,c=cos(a),s=sin(a),d=cos(b),e=sin(b);return mat3(c,0.,-s,0.,1.,0.,s,0.,c)*mat3(1.,0.,0.,0.,d,e,0.,-e,d);}
void main(){float i=float(gl_InstanceID);vec3 p=pos(i,uT),q=pos(i,uT-uDt);mat3 r=rot(i,uT),z=rot(i,uT-uDt);float d=length(uEye-p),w=.030+.018*h(i+.8),m=max(w,uPx*d*.55);vec3 l=vec3(aQ.x*w*1.5,0.,aQ.y*w);l*=m/w;float on=step(0.,uT-uG[int(i)%uN].w-.10*h(i+.15))*smoothstep(uG[int(i)%uN].y-1.6,uG[int(i)%uN].y-1.,p.y);vec3 g=q;vP=p+r*l;vN=r*vec3(0.,1.,0.);
 float k=floor(h(i+.55)*6.);vec3 c=k<1.?vec3(.72,.03,.05):k<2.?vec3(.82,.62,.08):k<3.?vec3(.06,.26,.62):k<4.?vec3(.78,.76,.72):k<5.?vec3(.78,.16,.38):vec3(.10,.50,.34);float f=1.-smoothstep(uTop*.8,uTop,d);vC=vec4(c,w/m*w/m*f*on);vA=uVP*vec4(vP,1.);vZ=uPVP*vec4(g+z*l,1.);gl_Position=vA;}`,
 FS=LK.G_LIFE+`in vec3 vP,vN;in vec4 vC,vA,vZ;void main(){vec3 V=normalize(uEye-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;vec3 c=lit(vC.rgb,N,vP,V,1.)+vC.rgb*uHor*.4;oC=vec4(fogged(c,vP)*vC.a,vC.a);oV=vec4((vA.xy/vA.w-vZ.xy/max(vZ.w,.02))*.5*vC.a,vA.w*vC.a,vC.a)*uEnv;}`;let r=null;
 return{draw(U,guns,n,t,w=[.4,0,.2],top=60){const N=guns.length,Gn=new Float32Array(48),A=new Float32Array(36);guns.forEach((g,i)=>{Gn.set([...g.p,g.t],i*4);A.set(g.d,i*3);});r||=(()=>{const va=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);return{va,p:new Prog('confetti',FS,VS)};})();
  r.p.use({...U,uG:Gn,uA:A,uN:N,uW:w,uT:t,uDt:.5/FPS,uTop:top});gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(r.va);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n*N);gl.bindVertexArray(null);gl.disable(gl.BLEND);}};})();
// ---- soft things that face the camera: mist (k=0, lit colour and cover) and the star of a sparkler (k=1, only light). [x,y,z,radius, r,g,b, cover, k]
const PUFFS=(()=>{const VS=`#version 300 es
layout(location=0)in vec2 aQ;uniform mat4 uVP;uniform vec3 uEye;uniform vec4 uQ[64];uniform vec4 uC[64];uniform float uK[64];out vec2 vQ;flat out vec4 vC;flat out vec2 vK;
void main(){int i=gl_InstanceID;vec3 p=uQ[i].xyz,b=normalize(uEye-p),r=normalize(cross(vec3(0.,1.,0.),b)),u=cross(b,r);float d=length(uEye-p);vQ=aQ;vC=uC[i]*smoothstep(1.,5.,d);vK=vec2(uK[i],float(i));gl_Position=uVP*vec4(p+(r*aQ.x+u*aQ.y)*uQ[i].w,1.);}`,
 FS=G_NOISE+`in vec2 vQ;flat in vec4 vC;flat in vec2 vK;uniform float uT;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
float hh(float n){return fract(sin(n*12.9898)*43758.5453);}
void main(){float r=length(vQ);oV=vec4(0.);if(r>1.)discard;if(vK.x<.5){float n=.55+.45*sin(vQ.x*5.1+vK.y*2.3+1.7*sin(vQ.y*4.3+vK.y))*sin(vQ.y*4.7-vK.y+1.3*sin(vQ.x*3.9));float a=vC.a*smoothstep(1.,.15,r+.28*(1.-n));oC=vec4(vC.rgb*a,a);return;}
 float g=atan(vQ.y,vQ.x)/6.2832*23.,k=floor(g),fr=floor(uT*30.),l=.35+.65*hh(k+vK.y*31.+fr*7.),ray=smoothstep(.5,.0,abs(fract(g)-.5)*r*6.)*smoothstep(l,l*.35,r);oC=vec4(vC.rgb*(exp(-r*r*70.)*3.+ray*.9+.10*(1.-r)*(1.-r)),0.);}`;let r=null;
 return{draw(U,L){L=L.slice(0,64);if(!L.length)return;r||=(()=>{const va=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);return{va,p:new Prog('puffs',FS,VS)};})();
  const q=new Float32Array(256),c=new Float32Array(256),k=new Float32Array(64);L.forEach((e,i)=>{q.set(e.slice(0,4),i*4);c.set(e.slice(4,8),i*4);k[i]=e[8]||0;});r.p.use({uVP:U.uVP,uEye:U.uEye,uT:U.uT||0,uQ:q,uC:c,uK:k});gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(r.va);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,L.length);gl.bindVertexArray(null);gl.disable(gl.BLEND);}};})();
// ---- she and the cat in a pane of glass: drawn once more through the camera mirrored in the plane (place p, outward normal n) and laid on the glass, nowhere else. env: the drawn scene with its distances
const MIRROR=(()=>{let R=null;const FS=G_CAM+`in vec2 uv;uniform sampler2D uC,uV,uS;uniform vec3 uP,uN;uniform float uK,uTol,uCo,uSoE,uSolid;uniform vec3 uTi;uniform vec2 uZr,uFl;uniform float uFz;out vec4 o;float h1(float x){return fract(sin(x*78.233)*43758.5453);}
void main(){vec3 d=camRay(uv);float c=dot(d,uN),gz=uEye.z+d.z*dot(uP-uEye,uN)/min(c,-1e-3),gw=max(fwidth(gz),uSoE),in_=clamp((uZr.y-gz)/gw+.5,0.,1.)*clamp((gz-uZr.x)/gw+.5,0.,1.);/* only where the pane is, not on the wall round the corner */if(c>-1e-3){o=vec4(0.);return;}float t=dot(uP-uEye,uN)/c,z=textureLod(uV,uv,0.).z;if(t<=0.||z<.01||abs(z-t*dot(d,-uCamM[2].xyz))>uTol+.02*t){o=vec4(0.);return;}
 float f=.06+.94*pow(1.+c,5.);f=mix(f,1.,uK);
 if(uFl.y>0.){// panes of a tower: every row of them hangs a little askew and is a little hollow, so her image shifts from row to row and sways; it is dark, bluish and half transparent, soft at its rims, and the frames between the floors run through it
  float y=(uEye.y+d.y*t-uFl.x)/uFl.y,j=floor(y),v=fract(y)*uFl.y,w=max(fwidth(y)*uFl.y,.01);vec2 q=uv+vec2((h1(j)-.5)*.012+.0024*sin(v*3.4+gz*.31+j*2.)+.0012*sin(v*8.+gz*.17),(h1(j+9.)-.5)*.007+.0016*sin(gz*.24+j));
  if(uSolid>.5){// the one flight: she stands before what is mirrored behind her and hides it; through her only the dim rooms behind the pane are felt. Her straw is as soft as on the broom itself (FS_COMP)
   q=uv+(q-uv)*.45;vec4 s=vec4(0.),M=texture(uS,q);vec2 as=vec2(uFz*float(textureSize(uC,0).y)/float(textureSize(uC,0).x),uFz);for(int i=0;i<12;i++){float a=float(i)*.5236;vec4 e=texture(uS,q+vec2(cos(a),sin(a))*as*(i%2==0?1.:2.2));if(e.w>M.w)M=e;}
   if(M.w>.05){vec2 D=M.xy/max(length(M.xy),.01),A=vec2(-D.y,D.x)*.8;D*=2.6;float wt=0.;for(int i=0;i<28;i++){float r=sqrt((float(i)+.5)/28.),a=float(i)*2.39996,g=1.-.6*r;s+=min(texture(uC,q+(D*cos(a)+A*sin(a))*r*M.w*as),vec4(1.1))*g;wt+=g;}s/=wt;}
   else{for(int k=-1;k<=1;k++)for(int i=-1;i<=1;i++)s+=min(texture(uC,q+vec2(float(k),float(i)*1.4)*.0007),vec4(1.1))*(k==0?2.:1.)*(i==0?2.:1.);s/=16.;}
   s*=in_;float sp=clamp(.5+(.80-v)/w,0.,1.)*clamp(.5+v/w,0.,1.),tr=min(1.,.10/w)*clamp(.5+(max(.05,w*.5)-abs(v-.84))/w,0.,1.)+min(1.,.07/w)*clamp(.5+(max(.035,w*.5)-abs(v-2.55))/w,0.,1.);/* a bar thinner than a pixel covers only its share of it */
   vec3 g=mix(vec3(dot(s.rgb,vec3(.3,.59,.11))),s.rgb,.82)*vec3(.62,.70,.90)*.80*(1.-.16*sp);/* she is only a breath on the pane: a quarter of her, darker, gone behind rails, posts and piers, weaker on the sill panels. The posts stand where paneWall has them and are as soft as they are fast */
   float u=190.-gz,pw=max(fwidth(gz),uSoE),bar=clamp(.5+(.06-abs(mod(u+1.6,3.2)-1.6))/pw,0.,1.)*min(1.,.12/pw)+clamp(.5+(.30-abs(mod(u+6.4,12.8)-6.4))/pw,0.,1.)*min(1.,.60/pw),ra=smoothstep(w,-w,abs(v)-.07)+smoothstep(w,-w,abs(v-3.7)-.06)+smoothstep(w,-w,abs(v-.815)-.055),see=.24*(1.-.55*sp)*(1.-clamp(bar,0.,1.))*(1.-.95*clamp(ra,0.,1.));
   o=vec4((g*.85+vec3(.0035,.005,.010)*s.a)*see,s.a*see);return;}
  vec4 s=vec4(0.);for(int k=-3;k<=3;k++)for(int i=-1;i<=1;i++)s+=texture(uC,q+vec2(float(k)*.00125,float(i)*.0016))*(k==0?1.4:k*k==1?1.2:k*k==4?.8:.4)*(i==0?1.4:.8);s*=in_/18.6;
  float sp=clamp(.5+(.80-v)/w,0.,1.)*clamp(.5+v/w,0.,1.),tr=clamp(.5+(.05-abs(v-.84))/w,0.,1.)+clamp(.5+(.035-abs(v-2.55))/w,0.,1.),vis=(1.-.42*sp)*(1.-.80*min(tr,1.));
  vec3 g=mix(vec3(dot(s.rgb,vec3(.3,.59,.11))),s.rgb,.74)*vec3(.55,.64,.88);o=vec4(g*vis*.62,s.a*.60*vis);return;}
 vec4 a=texture(uC,uv)*in_;o=vec4(a.rgb*uTi*mix(f*1.5,1.,uCo*.35),a.a*mix(f*.8,1.,uCo));/* uCo: how firmly she covers what the pane shows behind her; most of that is mirrored too, and she is in front of it */}`;
 // height of a floor line of the glass house and from floor to floor (building() in 39c_city_houses.js)
 let fl_;const rows=()=>{if(!fl_){const q=CITY.plan().lots.find(q=>q.mark==='glass');fl_=q?[q.y+3.7+min(q.up,q.h*.4),3.7]:[0,0];}return fl_;};
 return{rows,draw(rt,env,it,cam,pcam,p,n,L,t,o={}){R||=new Prog('mirror',FS);const P=POST,m=P.mir||=new RT(W,H,2,{depth:true,ms:4}),k=2*V.dot(p,n),S=[1-2*n[0]*n[0],-2*n[0]*n[1],-2*n[0]*n[2],0,-2*n[0]*n[1],1-2*n[1]*n[1],-2*n[1]*n[2],0,-2*n[0]*n[2],-2*n[1]*n[2],1-2*n[2]*n[2],0,k*n[0],k*n[1],k*n[2],1];
  const mc=c=>({...c,armIn:o.arm,vp:M.mul(c.vp,S),pos:M.pt(S,c.pos)});m.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.frontFace(gl.CW);const lit=it.lit;if(JOURNEY&&it.P.handL)it={...it,P:{...it.P,hyaw:it.P.hyaw*(1+.32*(o.face||0))},P0:it.P0&&{...it.P0,hyaw:it.P0.hyaw*(1+.32*(o.face||0))}};/* in the pane she looks round a little further, so that her calm profile is seen and not only a cheek */drawRider(it,mc(cam),mc(pcam),L,t);gl.frontFace(gl.CCW);it.lit=lit;m.resolve();
  rt.bind();gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);fsq(R,{...camU(cam,pcam,t),uC:m.tex[0],uV:env.tex[1],uS:m.tex[1],uSolid:JOURNEY?1:0,uFz:.0036,uP:p,uN:n,uZr:o.z||[-1e5,1e5],uK:o.k??.35,uTol:o.tol??.25,uCo:o.cover||0,uSoE:o.edge||1e-4,uFl:o.floors||[0,0],uTi:o.tint||[.80,.92,1]});gl.disable(gl.BLEND);}};})();
// ---- hands: from what a hand has to do to its place in the skeleton (rider space). TIP, PALM: places of the finger tips and of the closed hand from the wrist, along the fingers, out of the palm, to the index finger
const HAND=(()=>{const TIP=[.1296,.0207,.0273],PALM=[.0572,.0236,-.0049],fr=(g,a,b)=>{a=V.norm(a);b=V.norm(V.mad(b,a,-V.dot(a,b)));return[a,b,V.mul(V.cross(a,b),g)];},
 off=(h,q)=>V.add(V.add(V.mul(h[0],q[0]),V.mul(h[1],q[1])),V.mul(h[2],q[2]));
 // wrist so that the finger tips (or the closed hand) are at point t; a: where the fingers point, b: where the palm looks
 const tips=(s,t,a,b)=>{const h=fr(s==='L'?-1:1,a,b);return{p:V.sub(t,off(h,TIP)),a:h[0],b:h[1]};},palm=(s,t,a,b)=>{const h=fr(s==='L'?-1:1,a,b);return{p:V.sub(t,off(h,PALM)),a:h[0],b:h[1]};};
 // closed hand round a string that runs along d; a: rough direction of the knuckles
 const round=(s,t,d,a)=>{const g=s==='L'?-1:1,c=V.norm(d);a=V.norm(V.mad(a,c,-V.dot(a,c)));const b=V.mul(V.cross(c,a),g);return{...palm(s,t,a,b),fist:1};};
 const where=(s,h,q=TIP)=>V.add(h.p,off(fr(s==='L'?-1:1,h.a,h.b),q));
 // hand between the grip on the stick (w 0) and its task (w 1), on a bow that goes round the lap and the cat
 const lift=(P,s,h,w,bow=[.16,-.02,-.02])=>{if(w<=.002){return null;}if(w>=.998)return{...h,w:1};const J=RIGDATA,g=s==='L'?-1:1,O=RIG.pose({...P,handL:null,handR:null}),m=O[BONE['ha'+s]],q=J['ha'+s],k=(x,y)=>V.mix(x,y,w),e=sin(PI*w);
  const p=V.add(k(M.pt(m,J['wr'+s]),h.p),[g*bow[0]*e,bow[1]*e,bow[2]*e]);return{p,a:V.norm(k(M.dir(m,[q[0],q[1],q[2]]),h.a)),b:V.norm(k(M.dir(m,[q[4],q[5],q[6]]),h.b)),w,fist:h.fist||w<.12?1:0};};
 const mixh=(x,y,t)=>({p:V.mix(x.p,y.p,t),a:V.norm(V.mix(x.a,y.a,t)),b:V.norm(V.mix(x.b,y.b,t)),fist:t<.5?x.fist:y.fist});
 return{TIP,PALM,tips,palm,round,where,lift,mixh};})();
// how she waves: hand beside and above her head, the forearm swings, the palm to those who are waved at (dir: where they are, rider space)
const waveHand=(s,t,dir,amp=1)=>{const g=s==='L'?-1:1,k=sin(t*9.2),k2=sin(t*9.2-.7),d=V.norm(dir),p=[g*(.335+.050*k*amp),.60-.012*k*k*amp,-.20-.04*max(0,-d[2])],a=V.norm([g*(.10+.40*k2*amp),1,-.10]);return{p,a,b:V.norm([d[0],d[1]*.4-.05,d[2]])};};
// ---- the moments. Each gets way(f): her place in the world as a matrix, and the pictures it plays in, and gives pose(f,P) (changes of her pose), cat(f) (of the cat) and things(f) = {a: solid things, l: strings}.
// Her head turns to what she looks at (rider space), as far as a neck goes; k: share
const lookAt=(P,t,k=1,lim=1.05)=>{const p={...RIG.DEF,...P},hp0=p.hpitch==null?p.lean*.62:p.hpitch,O=RIG.pose({...p,handL:null,handR:null}),e=M.pt(O[3],[0,.735,-.05]),d=V.norm(M.dir(M.invRigid(O[1]),V.sub(t,e)));const y=clamp(Math.atan2(d[0],-d[2]),-lim,lim),q=clamp(Math.asin(clamp(d[1],-1,1)),-.35,1.35);return{hyaw:mix(p.hyaw,y,k),hpitch:mix(hp0,q,k)};};
// the same for the cat: turn (radians) of its head towards a point
const catLook=(P,t,k=1)=>{const c=[0,.30,catZ({...RIG.DEF,...P})],d=V.norm(V.sub(t,c));return{hy:clamp(Math.atan2(d[0],-d[2]),-1.25,1.25)*k,hp:clamp(Math.asin(clamp(d[1],-1,1)),-.5,.8)*k,ex:clamp(d[0],-.6,.6)*k,ey:clamp(d[1],-.5,.5)*k};};
const MOMENT={
 // the bunch comes up out of the street, she stretches out for it, the strings run into her open hand and she closes it (picture c); it tears her arm back, then hangs in the wind beside her; she lifts it up and lets it go (picture r), and it rises away over the roofs.
 // s: hand; base(f): her pose without what happens on the way. The arm is worked out first, without the balloons; the strings are then tied to the middle of the closed hand as it really is, so they can never run past it
 balloons({way,base,c,r,s='R',f0=c-75,f1=r+150,rise=.9,wind=()=>[.2,0,0],free,eye}){const g=s==='L'?-1:1,G=([x,y,z])=>[g*x,y,z],J=RIGDATA,LEN=(V.len(V.sub(J['el'+s],J['sh'+s]))+V.len(V.sub(J['wr'+s],J['el'+s])))*.985;
  const U=(x,y,z,l)=>V.mul(V.norm([x,y,z]),l*LEN),REACH=U(.50,.34,-.80,.985),TORN=U(.66,.74,.10,.99),HELD=U(.60,.70,-.38,.88),HIGH=U(.36,.92,-.16,.985);
  const arm=(f,P)=>{const x=f-c,y=f-r,w=glide5(-27,-8,x)*(1-glide5(14,44,y));if(w<=0)return null;
   const lead=glide5(-27,-5,x)*(1-glide5(1,15,x)),torn=glide5(0,10,x)*(1-glide5(12,28,x)),up=glide5(-10,3,y)*(1-glide5(14,40,y)),still_=glide5(16,30,x)*(1-glide5(-8,0,y)),o={};
   o.lean=P.lean+.20*lead-.12*torn-.08*up;o.side=(P.side||0)+g*(.20*lead+.05*w+.03*torn);o.twist=(P.twist||0)-g*(.30*lead-.20*torn-.05*up);o.shrug=(P.shrug||0)+.010*w+.014*up;
   const S=M.pt(RIG.pose({...P,...o,handL:null,handR:null})[1],V.add(J['sh'+s],[0,o.shrug,0]));
   // wrist, seen from the shoulder: far out to the strings, torn back and up as they tighten, then beside her head, tugged by the bunch; at last high up
   let q=V.mix(V.mix(REACH,TORN,glide5(.5,14,x)),HELD,glide5(11,29,x));const n=(k,i)=>noise1(x*k+i*17.3)*still_;q=V.add(q,[.010*n(.09,1),.016*n(.13,2)+.010*sin(x*.42)*still_,.012*n(.08,3)]);q=V.mix(q,HIGH,glide5(-11,2,y));q=[g*q[0],q[1],q[2]];const p=V.add(S,q);
   // the hand: open, fingers ahead, the palm towards the strings; closed round them; open again, fingers up
   const st=V.norm(V.mix(V.mix([.05,.80,.55],[.04,.92,.30],glide5(5,22,x)),[.02,.98,.12],glide5(-10,0,y))),fr=(a,b)=>{a=V.norm(G(a));b=G(b);return{p,a,b:V.norm(V.mad(b,a,-V.dot(a,b)))};},grip=(()=>{const h=HAND.round(s,p,G(st),G([.42,.10,-.90]));return{p,a:h.a,b:h.b,fist:1};})();
   let h;if(x<0){const e=glide5(-7,0,x),o_=fr([.30,.40,-.86],[-.78,.10,-.52]);h={p,a:V.norm(V.mix(o_.a,grip.a,e*.7)),b:V.norm(V.mix(o_.b,grip.b,e*.7)),fist:0};}
   else if(y<=0)h=grip;else{const e=glide5(-2,9,y),dn=glide5(12,26,y),o_=fr(V.mix([.12,.97,-.16],[.42,.05,-.90],dn),V.mix([-.30,.12,-.94],[-.12,-.95,-.10],dn));/* on the way back the hand leads forward, then down */h={p,a:V.norm(V.mix(grip.a,o_.a,e)),b:V.norm(V.mix(grip.b,o_.b,e)),fist:0};}
   o['hand'+s]=HAND.lift({...P,...o},s,h,w,y>0?[.17,.02,-.22]:[.10,.02,-.10]);return o;};
  const tied=f=>{const P={...RIG.DEF,...base(f)},m=RIG.pose({...P,...arm(f,P)})[BONE['ha'+s]];return M.pt(way(f),M.pt(m,J['gc'+s]));},hold=f=>f<c||f>r?null:tied(f),K0=tied(c);
  // the bunch starts where it has to start to be at her hand in time
  let p0=V.sub(K0,[0,rise*(c-f0)/FPS,0]),T;for(let i=0;i<4;i++){T=BUNCH.solve({f0,f1:c,p0,rise,hold:()=>null,air:wind});p0=V.add(p0,V.sub(K0,T.at(-1).k));}T=BUNCH.solve({f0,f1,p0,rise,hold,air:wind,free});
  // as it tears at her hand the bunch swung half a metre towards the eye and back: beside her it grew to one and a half times its size. The same swing goes sideways, away from her, and up and down:
  // the whole bunch is turned round her hand, so the strings stay as long and as taut as they are and no balloon comes nearer to another
  let T1=null;const tab=()=>{if(!eye||!(JX||JOURNEY))return T;if(T1)return T1;T1=T.map(q=>({...q}));for(let f=c;f<=f1;f++){const q=T1[f-f0],m=q.p.reduce((a,b)=>V.add(a,b),[0,0,0]).map(v=>v/BUNCH.N),w=eye(f).w,E=[0,1,2].map(i=>[w[i*4],w[i*4+1],w[i*4+2]]),d=V.sub(m,q.k),l=V.len(d),[x,y,z]=E.map(e=>V.dot(d,e)/l);if(z<=0)continue;
   const e=.08*Math.tanh(z/.08),a=Math.atan2(x,y)+g*(.45*(Math.asin(z)-Math.asin(e))+.10*sin((f-c)*.5)*glide5(c+4,c+12,f)*(1-glide5(r-10,r,f))),h=sqrt(1-e*e),n=V.add(V.add(V.mul(E[0],sin(a)*h),V.mul(E[1],cos(a)*h)),V.mul(E[2],e)),u=V.mul(d,1/l),o=V.cross(u,n),k=1/(1+V.dot(u,n));
   q.p=q.p.map(p=>{const v=V.sub(p,q.k),b=V.cross(o,v);return V.add(q.k,V.add(V.add(v,b),V.mul(V.cross(o,b),k)));});}return T1;};
  const mid=(f,m)=>{const A=BUNCH.at(tab(),f0,f),q=A.p.reduce((a,b)=>V.add(a,b),[0,0,0]).map(v=>v/BUNCH.N);return[M.pt(m,A.k),M.pt(m,q)];};
  return{f0,f1,at:f=>BUNCH.at(tab(),f0,f),
   pose(f,P){const x=f-c,y=f-r,inv=M.invRigid(way(f)),[k,q]=mid(f,inv),near=glide5(c-52,c-30,f)*(1-glide5(r+26,r+50,f)),a=arm(f,{...RIG.DEF,...P}),o=a?{...a}:{};if(f>f0&&near>0)Object.assign(o,lookAt({...P,...o},x<-4?k:V.mix(k,q,glide5(1,16,x)),near*(x>20&&y<-8?.82:.95)));return o;},
   cat(f,P){const x=f-c,o={hy:0,hp:0,ex:0,ey:0};let W=0;for(let j=-5;j<=5;j++){const g=clamp(f+j,f0+1,f1-1),w=cos(j/6*PI/2)**2,[k,q]=mid(g,M.invRigid(way(g))),l=catLook(P,V.mix(k,q,glide5(c-4,c+8,g)),glide5(c-40,c-25,g)*(1-glide5(r+20,r+40,g))*.9);W+=w;for(const h in o)o[h]+=w*l[h];}for(const h in o)o[h]/=W;/* the middle over some pictures: a calm turn also when the bunch jerks */o.hy=.95*Math.tanh(o.hy/.80);o.hp=.05*Math.tanh(o.hp/.05);/* the balloons end up straight above it: the head turns only so far that both ears stay clear of her sleeve, the eyes do the rest */const b=Math.exp(-(((x-4)/5)**2));o.cr=.35*b;o.eR=o.eL=.7*b;return o;},
   things(f){if(f<f0||f>f1-1)return{a:[],l:[]};const q=BUNCH.parts(tab(),f0,f,{wind:wind([0,0,0],f)});return{a:q.things,l:q.strings};}};},
 // a gull comes from behind to the side of the cat and hangs there in the wind. x = f-c: -58 the cat's ears go up, -44 it crouches, -25 its paw strikes and misses; the gull lifts a hand's breadth and settles again;
 // -14 her small flick, the gull bobs; -2 her big one: it throws up its wings, brakes, tips over, is carried off up and back, beats away in fright and glides out of the picture
 gull({way,c,s=1,f0=c-105,f1=c+88}){const K=[[-105,[5.6,2.3,3.0]],[-80,[3.9,1.60,.9]],[-60,[2.35,1.08,-.55]],[-43,[1.22,.73,-1.10]],[-32,[.78,.63,-1.22]],[-26,[.64,.60,-1.22]],[-22,[.78,.74,-1.23]],[-17,[.91,.82,-1.25]],[-12.5,[1.00,.88,-1.27]],[-7,[1.07,.92,-1.26]],[-1.5,[1.06,.92,-1.25]],[2.5,[1.09,.98,-1.20]],[7,[1.17,1.05,-1.14]],[13,[1.34,1.12,-1.16]],[20,[1.66,1.20,-1.40]],[29,[2.20,1.42,-1.90]],[42,[3.4,2.0,-2.85]],[58,[6.6,3.7,-4.4]],[75,[12.4,6.4,-6.6]],[88,[17.6,8.9,-8.4]]].map(([x,p])=>[c+x,p[0],p[1],p[2]]);
  const loc=f=>{const p=spline(K,f),t=f/FPS,q=1-glide5(c-4,c+4,f);return[s*(p[0]+.026*sin(t*1.9)*q),p[1]+.028*sin(t*2.6+1)*q,p[2]+.03*sin(t*1.4)*q];};
  const bump=(x,a,b,d)=>glide5(a,b,x)*(1-glide5(b,d,x));
  // it flies in the world: it looks along its way through the air, tips over to the side it is pushed to
  const pos=f=>M.pt(way(f),loc(f)),mat=f=>{const p=pos(f),v=V.sub(pos(f+1.5),pos(f-1.5)),a=V.add(V.sub(pos(f+4),V.mul(p,2)),pos(f-4)),sp=V.len(v)/3+1e-6,x=f-c,h0=V.norm([v[0],v[1]*.55,v[2]]),r0=V.norm(V.cross(h0,[0,1,0])),/* it turns away from her: seen from the side it stays a bird with head and bill */h=V.norm(V.mad(h0,r0,s*.85*glide5(1,10,x)*(1-glide5(28,50,x)))),rt=V.norm(V.cross(h,[0,1,0])),hang=glide5(-60,-38,x)*(1-glide5(4,14,x)),
   bk=clamp(V.dot(a,rt)*.9/sp,-.7,.7)*(1-.8*glide5(-6,0,x)*(1-glide5(16,30,x)))+s*(.52*glide5(3,11,x)*(1-glide5(16,38,x))+.10*glide5(24,40,x))+hang*(1-glide5(-3,1,x))*(.05*sin(x*.17)-s*.08+s*.24*glide5(-34,-25,x))+s*.10*bump(x,-27,-23.5,-17)+s*.08*bump(x,-15,-12.5,-7)+s*.21*glide5(-11,-6,x)*(1-glide5(-1,3,x)),up=V.add(V.mul([0,1,0],cos(bk)),V.mul(rt,sin(bk)));
   /* beside the cat it hangs in the air, breast raised: back and wings lie open to the eye behind it; startled it rears up against the wind */return LK.face(p,V.add(h,[0,.60*hang+.35*bump(x,-1.5,3,10)+.10*bump(x,-27,-23.5,-17),0]),up);};
  // small beats that only keep the balance; one stronger where the paw comes and where she flicks; the fright; then stiff wings
  const amp=x=>spline([[-105,.85],[-70,.85],[-52,.62],[-40,.40],[-29,.34],[-24,.62],[-18,.38],[-13,.44],[-8,.17],[-2,.20],[3,.75],[8,1.05],[20,1.0],[29,.62],[38,.18],[60,.12],[88,.12]],x)[0];
  // the beat gets faster in the fright: phase added up along the pictures, so that the wings stand highest when it is frightened
  const PH=[];{let p=0;for(let f=f0-2;f<=f1+2;f++){const x=f-c;PH.push(p);p+=mix(mix(.42,.80,glide5(-1,5,x)),.30,glide5(20,36,x));}const o=PI/2-PH[c+3-f0+2];for(let i=0;i<PH.length;i++)PH[i]+=o;}const phase=f=>{const i=clamp(f-f0+2,0,PH.length-1.01),k=floor(i);return mix(PH[k],PH[k+1],i-k);};
  const bones=f=>{const x=f-c,near=glide5(-48,-36,x);return GULL.bones(mat(f),{ph:phase(f),amp:amp(x),up:bump(x,-1.5,3,8.5),fold:0,yaw:s*(.95*near*(1-glide5(5,14,x))-.35*bump(x,-20,-14,-8)),nod:(-.12+.16*bump(x,-40,-34,-28)-.14*bump(x,-27,-23,-16)+.10*bump(x,-11,-7,-2))*near*(1-glide5(0,8,x)),dih:.12+.05*glide5(28,44,x),tail:.26*near*(1-glide5(20,36,x))-.42*bump(x,-2,4,16)-.12*bump(x,-27,-23,-16),twist:s*(.34*glide5(2,9,x)*(1-glide5(16,36,x))+.05*sin(x*.17+1)*near*(1-glide5(-3,1,x)))});};
  return{f0,f1,pos,
   pose(f,P){const x=f-c,k=glide5(-72,-54,x)*(1-glide5(34,60,x));return k>0?{...lookAt(P,loc(f),k*.92),side:(P.side||0)-s*.05*glide5(-10,2,x)*(1-glide5(8,30,x))}:{};},
   // the cat has seen it first: ears up, head round, down on its paws, one stroke; then it sits up again and looks after it
   cat(f,P){const x=f-c,l=loc(f),k=glide5(-68,-46,x)*(1-glide5(40,60,x)),o=catLook(P,l,k),prick=glide5(-60,-55,x)*(1-glide5(-46,-36,x))+.8*glide5(-16,-8,x)*(1-glide5(30,50,x)),aim=glide5(-46,-32,x)*(1-glide5(-28,-22,x)),st=glide5(-31,-25,x)*(1-glide5(-23,-10,x)),pw=glide5(-42,-33,x)*.42*(1-glide5(-31,-27,x))+glide5(-31,-25.5,x)*(1-glide5(-22,-12,x)),dn=glide5(-25,-20,x)*(1-glide5(-17,-8,x)),fr=bump(x,-3,2,14);
    // it winds up small, then the paw shoots out towards the wing, comes down past it
    const t=V.add(l,[-s*.16,-.02-.26*dn,.10]);return{...o,cr:.80*aim+.25*fr,sq:.10*st,lx:s*(.36*st-.10*aim-.06*fr),lz:-.12*st,eR:-.22*prick+.45*aim+.8*st+.35*fr,eL:-.22*prick+.45*aim+.8*st+.35*fr,tx:.5*sin(f*.42)*glide5(-50,-40,x)*(1-glide5(-20,-6,x))*s,paw:{to:t,s:clamp(pw,0,1),g:s}};},
   things(f){if(f<f0||f>f1)return{a:[],l:[]};const a=[{mesh:GULL.build(),b:bones(f),q:bones(f-.5)}];return{a,l:[]};}};},
 // glass beside her: from picture a to b her finger tips run along the pane. pane(f): distance of the pane from her middle line along her right (rider space, metres) at the height of the hand
 touch({way,a,b,s='R',plane}){const g=s==='L'?-1:1;const hit=f=>{const inv=M.invRigid(way(f)),n=V.norm(M.dir(inv,plane.n)),p=M.pt(inv,plane.p),c=[0,.50,-.15],/* beside her shoulder: farther ahead her own back would hide arm and hand */d=V.dot(V.sub(p,c),n);return{n,t:V.mad(c,n,clamp(d,-.56,.56)),d:abs(d)};};
  return{f0:a-70,f1:b+59,hit,
   pose(f,P){const h=hit(f),x=f-a,k=glide5(-64,-6,x)*(1-glide5(b+8,b+58,f)),o=k>0?lookAt(P,JOURNEY?V.mix(V.add(h.t,[0,.14,-.30]),V.mad([0,.68,-.34],h.n,-1.1),glide5(a-34,a+10,f)):V.add(h.t,[0,.14,-.30]),JOURNEY?k*.98:k*.9,JOURNEY?1.26:1.05):{},w=glide5(a-40,a,f)*(1-glide5(b,b+36,f));if(w<=0)return o;
    const air=1-glide5(a-7,a,f)*(1-glide5(b,b+7,f)),t=V.add(h.t,V.add(V.mul(h.n,.004+.06*air),[0,.012*sin(f*.21)+.02*air,.02*sin(f*.13)+.03*glide5(a,a+9,f)])),out=V.mul(h.n,-1),e=glide5(a-2,a+7,f);
    // finger tips first, then the hand is drawn along behind the arm a little
    const q=HAND.tips(s,t,V.add(V.mul(out,.80),[0,.42,mix(-.42,-.05,e)]),V.add(V.mul(out,.35),[0,-.45,mix(-.45,-.80,e)]));o['hand'+s]=HAND.lift(P,s,q,w);o.side=(P.side||0)+g*.10*w;o.shrug=(P.shrug||0)+.01*w;return o;},
   cat(f,P){const h=hit(f),k=glide5(a-30,a+6,f)*(1-glide5(b+8,b+54,f)),o=catLook(P,V.add(h.t,[0,-.12,-.55]),k*.95);o.lx=g*.16*k;o.hp-=.05*k;return o;},things(){return{a:[],l:[]};}};},
 // she waves to somebody at place to (world) from picture a to b
 wave({way,a,b,to,s='R',still}){return{f0:a-20,f1:b+30,pose(f,P){const w=glide5(a-14,a+3,f)*(1-glide5(b,b+20,f)),k=glide5(a-20,a-6,f)*(1-glide5(b+2,b+20,f)),d=M.pt(M.invRigid(way(f)),typeof to==='function'?to(f):to),o=k>0?lookAt(P,d,k*.92):{};if(still&&k>0){/* the head goes only a little down, more round: else the bow sinks behind it */const h=P.hpitch==null?(P.lean||0)*.62:P.hpitch,q=h-o.hpitch;if(q>0)o.hpitch=h-.16*Math.tanh(q/.16);o.hyaw=mix(P.hyaw||0,o.hyaw,1+.35*k);}if(w>0&&!still){/* still: she only looks there, both hands stay on the broom */o['hand'+s]=HAND.lift(P,s,waveHand(s,lifeT(f),d,glide5(a-4,a+4,f)),w);o.side=(P.side||0)-(s==='L'?-1:1)*.04*w;}return o;},cat(f,P){const k=glide5(a-8,a+6,f)*(1-glide5(b,b+16,f)),d=M.pt(M.invRigid(way(f)),typeof to==='function'?to(f):to);return catLook(P,d,k*.8);},things(){return{a:[],l:[]};}};},
 // the dive: the cat makes itself small, ears back, eyes ahead; it gets up again after b
 duck({a,b}){return{f0:a-20,f1:b+40,pose(){return{};},cat(f){const k=glide5(a-8,a+14,f)*(1-glide5(b,b+30,f)),t=lifeT(f);return{cr:.95*k,eR:(1.0+.10*sin(t*23))*k,eL:(1.0+.10*sin(t*21+1))*k,hp:.22*k,lz:-.05*k,tz:.25*k,lx:.03*sin(t*11)*k};},things(){return{a:[],l:[]};}};},
};

// the cannons stand in pairs on the walls beside the line and go off one pair after the other when the red lights are out
const GUNS=(()=>{let G;return()=>G||=[-112,-138,-164,-190,-216,-242].flatMap((z,i)=>[-1,1].map(s=>({p:[s<0?-7.9:12.25,CITY.H(0,z)+(s<0?1.75:1.7),z],d:V.norm([-s*.62,1,.10]),t:(CITY.GO+3+i*4)/FPS})));})();
// the jet of white mist that throws the scraps: five balls along the barrel's direction, fast at first, then they stand, swell and thin out
// thin and grey as mist at night; what she comes near to has thinned out before, so that it never goes over the picture as a white flash
const jets=f=>GUNS().flatMap(g=>{const a=f/FPS-g.t;if(a<=0||a>1.5)return[];const near=sstep(8,34,CITY.cam(f).pos[2]-g.p[2]);if(near<=0)return[];return[0,1,2,3,4].map(i=>{const e=1-Math.exp(-a*9),l=(.5+i*2.7)*e,r=(.55+i*.48)*(.5+.5*e)+a*1.3,c=.42*near*sstep(0,.12,a)*Math.exp(-a*1.7)*sstep(1.5,.7,a);return[g.p[0]+g.d[0]*l,g.p[1]+g.d[1]*l+a*.25,g.p[2]+g.d[2]*l-a*1.2,r*1.15,.42,.45,.54,c,0];});});
const cannons=(f,cam)=>f<4640?null:{l:[],a:GUNS().map(g=>({mesh:AIRY.cannon(),b:[LK.face(g.p,g.d,[0,0,1])]}))};
// ---- what else is alive: every entry gives, for a picture f, {a: solid things, l: strings, pt: lamps near them}, or null when it is not there
const LAMP=(p,c,on,cam,r=.09)=>{const d=V.len(V.sub(p,cam.pos)),k=max(r,d*1.7/((cam.F||1.4)*H));return{mesh:LK.mesh('lamp',m=>{m.set([1,1,1],3);m.ell([0,0,0],[1,1,1],10,7);}),b:[M.mul(M.tr(...p),M.sc(k,k,k))],tint:c,glow:on*r*r/(k*k)*(1+d*.03)};};
const BYSTANDERS=(()=>{let B;   // on a balcony of the narrow street, a little below her: four cats on the rail that see her coming
 const spot=()=>B??=(()=>{const g=CITY.H(...CITY.EX),L=CITY.plan().lots.filter(q=>q.bal&&q.bal.length&&abs(q.x-CITY.EX[0])<34&&q.z<996&&q.z>950).sort((a,b)=>abs(a.z-975)-abs(b.z-975))[0];if(!L)return false;const y=L.bal.reduce((a,b)=>abs(L.y+b[0]-g-15.6)<abs(L.y+a[0]-g-15.6)?b:a),c=cos(L.rot),s=sin(L.rot),s0=Math.sign(s),
   at=(z,o)=>{const lz=L.d/2+y[1]*o,lx=(L.z+c*lz-z)/s;return[L.x+c*lx+s*lz,L.y+y[0],z];};return{at,side:s0};})();
 const WHO=[[974.75,0,1.5,.1],[973.95,1,1.35,1.4],[972.9,3,1.45,2.3],[976.9,2,1.5,3.1]];   // z, coat, size, beat
 return{to(){const s=spot();return s?V.add(s.at(973.8,.96),[0,1.45,0]):[49,34,971];},things(f,her){const s=spot();if(!s||f<4040||f>4205)return null;const a=WHO.map(([z,ci,k,ph])=>{const p=V.add(s.at(z,.97),[0,1.13,0]),m=f=>{const h=her(f),d=V.sub(h,V.add(p,[0,.5,0])),b=Math.atan2(-s.side,0)+.3*sin(ph*3),y=Math.atan2(-d[0],-d[2]),t=clamp(Math.atan2(sin(y-b),cos(y-b)),-1.35,1.35),e=glide5(4050+ph*5,4064+ph*5,f),T=lifeT(f);
    return CATS.bones(M.mul(M.tr(...p),M.mul(M.ry(b),M.sc(k,k,k))),{yaw:t*e,pitch:clamp(Math.atan2(d[1],Math.hypot(d[0],d[2])),-.5,.6)*e,tilt:.10*sin(T*.9+ph),tail:.35*sin(T*1.7+ph),tail2:.55*sin(T*1.7+ph-.9),hang:.9});};return{mesh:CATS.build(ci),b:m(f),q:m(f-.5)};});
   const q=s.at(973.6,.2);return{a,l:[],pt:[[q[0],q[1]+2.45,q[2],.25],[...V.add(s.at(977,.2),[0,2.3,0]),.25]],pc:[[26,17,9],[16,10.5,5.6]]};}};})();
// gulls rest on the foredeck of the yacht that comes closest in her picture on the way out of the harbour
const PARTY=(()=>{let B;const A=4482,E=4540;const boat=()=>B??=(()=>{const L=CITY.part.sea.L;if(!L)return false;let best=null,m=0;for(const k of['m32','m32n','m55','m65','m85']){const q=L.I[k]||[],d=L.D[k];for(let i=0;i<q.length;i+=8){const[x,,z,h,sc]=q.slice(i,i+5),p=[x+sin(h)*d.L*sc*.26,d.Dk*sc*1.3+.9,z+cos(h)*d.L*sc*.26];let v=0;for(let f=A+8;f<=E;f+=3){const c=CITY.rider.wView(f),e=M.pt(c.view,p);if(e[2]>-9)continue;const X=e[0]*c.F/-e[2]/ASP,Y=e[1]*c.F/-e[2];if(abs(X)<.85&&abs(Y)<.85&&!(X>-.45&&X<.25&&abs(Y)<.45))v+=1/(e[2]*e[2]);}if(v>m){m=v;best={x,z,h,sc,d,p,k,v};}}}return best||false;})();
 const WHO=[[.225,-.28,.3],[.245,-.10,-.7],[.26,.10,1.9],[.23,.27,2.8],[.30,-.12,.9],[.31,.09,-1.6],[.36,-.05,.1],[.38,.10,-.5],[.20,.02,2.2]];   // along, across, where it looks
 const at=(b,s,u,f)=>{const L=b.d.L*b.sc,B=b.d.B*b.sc,z=s*L,x=u*B,h=b.d.Dk*b.sc*(1+.38*(.5+s)**3)-.10*b.sc,c=cos(b.h),q=sin(b.h);return[b.x+c*x+q*z,h+.04*sin(f/FPS*1.1),b.z-q*x+c*z];};
 // they sit until she comes near, then one after the other they jump up, beat hard and wheel away over the water beside her
 const place=(b,[s,u,a],i,f)=>{const t0=4500+((i*5)%9)*4.5,x=max(0,(f-t0)/FPS),p=at(b,s,u,min(f,t0)),d=[cos(a*.35+i),sin(a*.35+i)],up=x*x/(x+.35);return{x,p:[p[0]+d[0]*up*(4.2+.4*i)+1.2*up*up*.35,p[1]+.13+up*(2.6+.25*(i%4)),p[2]+d[1]*up*4.4-1.5*up],a};};
 const bonesOf=(b,w,i,f)=>{const q=place(b,w,i,f),fly=sstep(0,.25,q.x),d=q.x>0?V.sub(place(b,w,i,f+.7).p,place(b,w,i,f-.7).p):[sin(q.a),0,-cos(q.a)],F=LK.face(q.p,V.len(d)>1e-4?[d[0],d[1]*.4*fly,d[2]]:[0,0,-1]),k=1.25;return GULL.bones(M.mul(F,M.mul(M.rx(.35*fly*sstep(.9,.2,q.x)),M.sc(k,k,k))),{ph:q.x*(q.x<1.2?26:17)+i,amp:fly*mix(1.25,.7,sstep(.6,2,q.x)),fold:1.25*(1-fly),dih:.1,yaw:(1-fly)*.7*sin(lifeT(f)*1.1+i*2),nod:0});};
 return{boat,to(){const b=boat();return b?b.p:[60,4,300];},sparks(){return[];},
  things(f,her){if(f<4400||f>4590)return null;const b=boat();if(!b)return null;const a=WHO.map((w,i)=>({mesh:GULL.build(1),b:bonesOf(b,w,i,f),q:bonesOf(b,w,i,f-.5)}));
  const q=at(b,.23,0,f),r=at(b,.30,0,f);return{a,l:[],pt:[[q[0],q[1]+3,q[2],.5],[r[0],r[1]+3,r[2],.5]],pc:[[62,42,22],[62,42,22]]};}};})();
const FLOCK=[[112,50,588,15,1,9,.0],[96,58,452,24,-1,8,2.1],[232,60,560,30,1,7,4.0],[22,66,276,13,1,7,1.2]];   // gulls that sail in circles: centre, radius, sense, how many
const flock=(f,cam)=>{const a=[];FLOCK.forEach(([x,y,z,r,g,n,o],j)=>{if(V.len(V.sub([x,y,z],cam.pos))>330)return;for(let i=0;i<n;i++){const v=r*(.62+.11*((i*5)%7)),w=g*8.4/v,at=f=>{const t=lifeT(f),q=o+i*2.4+w*t;return[x+v*cos(q)+3*sin(t*.21+i),y+(i*37%11)*.8-4+1.2*sin(t*.5+i*1.7),z+v*sin(q)+2.4*t*.3];},m=f=>{const p=at(f),d=V.sub(at(f+.5),at(f-.5)),k=1.12,h=LK.face(p,d),beat=max(0,sin(lifeT(f)*.8+i*2.3+j));return GULL.bones(M.mul(h,M.mul(M.rz(-g*.50),M.sc(k,k,k))),{ph:f*.50+i,amp:.12+.75*beat*beat,dih:.14});};a.push({mesh:GULL.build(1),b:m(f),q:m(f-.5)});}});return a.length?{a,l:[]}:null;};
// a helicopter comes in from the right, near enough to be seen as one, crosses the great view and goes on over the city
const HELI=[[4214,213,78,891],[4236,162,112,862],[4260,134,106,801],[4282,120,106,751],[4302,107,103,703],[4330,48,105,664],[4370,-40,114,590],[4420,-128,130,450],[4480,-250,150,330],[4540,-370,165,210]];
const helicopter=(w,cam)=>{const f=w-120;/* 39dz_short_city.js */if(f<4214||f>4520)return null;const at=f=>spline(HELI,f),m=f=>{const p=at(f),d=V.sub(at(f+2),at(f-2)),a=V.sub(V.add(at(f+9),at(f-9)),V.mul(p,2)),b=LK.face(p,[d[0],0,d[2]]),B=M.mul(b,M.mul(M.rx(-.13),M.mul(M.rz(clamp(-V.dot(a,[b[0],b[1],b[2]])*.05,-.3,.3)),M.sc(1.25,1.25,1.25)))),r=(c,q)=>LK.mul(B,LK.T(...c),q,LK.T(...c.map(v=>-v)));return[B,r([0,2.95,.05],M.ry(f*1.31)),r([.16,2.95,5.35],M.rx(f*2.3))];},b=m(f),L=(p,c,on,r)=>LAMP(M.pt(b[0],p),c,on,cam,r),fl=p=>.42+.06*sin((f/FPS*.15+p)*2*PI);   /* steady: nothing blinks in the city */
 return{a:[{mesh:AIRY.heli(),b,q:m(f-.5)},L([0,3.05,5.5],[1,.10,.05],.15+2.2*fl(0),.13),L([0,.98,-.2],[1,.12,.06],.1+2.2*fl(.5),.13),L([.95,1.3,.2],[.08,1,.25],.8,.07),L([-.95,1.3,.2],[1,.07,.04],.8,.07),L([0,1.1,-2.7],[1,.93,.75],1.6,.12)],l:[],pt:[[...M.pt(b[0],[0,-1,-4]),3]],pc:[[26,24,20]]};};
// balloons with a burner, far off over the sea and over the hill
const AIRSHIPS=[[238,112,540,0,.4],[300,205,250,1.9,-.9],[-250,226,420,3.7,2.2]];
const airships=(w,cam)=>{if(w>4560)return null;const a=[],t=(w-150)/FPS;for(const[x,y,z,o,r]of AIRSHIPS){const p=[x-1.1*(t-140),y+1.4*sin(t*.23+o),z+.5*(t-140)],b=M.mul(M.tr(...p),M.ry(r+t*.03)),fire=.42+.06*sin(t*.9+o*4.4),in_=.80+.12*sin(t*.9+o*4.4);   /* a small steady flame, no bursts */a.push({mesh:AIRY.hot(),b:[b],tint:[.55+in_*.75,.55+in_*.45,.55+in_*.20],glow:fire*2});}return{a,l:[]};};
// a flying camera of the race hangs over the grid
const DRONES=[{a:4640,b:4830,at:f=>[-8.2+1.2*sin(f*.02),13.5+.35*sin(f*.05),-112-.05*(f-4700)]}];
const drones=(f,cam)=>{const a=[];DRONES.forEach(D=>{if(f<D.a||f>D.b)return;const m=f=>{const p=D.at(f),v=V.mul(V.sub(D.at(f+1),D.at(f-1)),15),w=V.mul(V.sub(V.add(D.at(f+4),D.at(f-4)),V.mul(p,2)),56),up=V.norm([w[0]+v[0]*.12,9.8,w[2]+v[2]*.10]),k=1.7;return M.mul(LK.face(p,[.2,0,-1],[0,1,0]),M.mul(M.rx(clamp(v[2]*.010,-.42,.2)),M.mul(M.rz(clamp(-up[0]*.5,-.4,.4)),M.sc(k,k,k))));},b=m(f),q=m(f-.5);a.push({mesh:AIRY.drone(),b:[b],q:[q],glow:1});
  for(const x of[-1,1])for(const z of[-1,1]){const r=(m,f)=>LK.mul(m,LK.T(x*.21,.055,z*.19),M.ry(f*2.9*x*z),M.sc(.15,.15,.15));a.push({mesh:AIRY.rotor(),b:[r(b,f)],q:[r(q,f-.5)]});}a.push(LAMP(M.pt(b,[0,.05,.16]),[1,.12,.06],1.3+.2*sin(lifeT(f)*.9+2.5),cam,.03));});return a.length?{a,l:[]}:null;};
// ---- the girl in the city --------------------------------------------------------------------------------------------------------------------------------------------
CITY.rider=(()=>{const D_=PI/180;let T=null;
 // place before the camera along the flight: [plan number, x, y, z (metres), yaw, pitch, roll, how far she leans forward]
 const KEYS=[[3840,-.10,-.50,-2.6,0,.10,0,1.0],[3900,.12,-.50,-2.95,.05,.02,-.05,1.0],[3960,-.20,-.48,-3.0,-.05,0,.03,1.0],[4020,-.32,-.46,-2.9,-.09,.05,.04,.95],[4058,-.37,-.43,-2.75,-.15,.08,.04,.88],[4082,-.42,-.42,-2.75,-.20,.08,.04,.84],[4100,-.48,-.44,-2.75,-.26,.06,.03,.80],[4122,-.48,-.46,-2.66,-.25,.06,.03,.80],[4142,-.47,-.55,-2.44,-.24,.06,.03,.80],[4176,-.46,-.55,-2.42,-.23,.06,.03,.80],[4194,-.42,-.48,-2.56,-.20,.08,.02,.84],[4212,-.30,-.44,-2.7,-.12,.16,0,.95],[4240,-.38,-.44,-2.4,-.06,.16,.04,1.04],[4270,-.55,-.41,-2.4,-.10,.12,.08,1.05],[4345,-.62,-.40,-2.45,-.15,.12,.12,1.05],
  [4370,-.40,-.40,-2.85,-.28,.09,.06,1.0],[4392,-.12,-.40,-2.75,-.35,.06,0,.92],[4425,-.08,-.40,-2.7,-.35,.06,0,.92],[4458,-.05,-.40,-2.7,-.30,.06,0,.92],[4482,.25,-.42,-2.85,-.24,.08,-.06,1.0],[4508,.36,-.42,-2.95,-.06,.09,-.09,1.04],[4536,.20,-.41,-2.92,.02,.09,-.05,1.02],[4564,.22,-.39,-2.75,-.02,.08,0,.96],[4590,.12,-.37,-2.55,-.06,.07,.02,.88],[4616,-.26,-.35,-2.45,-.05,.06,.02,.84],[4642,-.32,-.36,-2.48,-.03,.07,0,.86],[4668,-.12,-.40,-2.75,-.02,.10,-.02,.98],[4700,.10,-.44,-3.25,-.04,.16,.05,1.10],[4742,.05,-.42,-3.5,-.02,.14,.03,1.12],[4775,-.10,-.34,-3.25,-.02,.10,0,1.10],[4800,-.20,-.32,-3.1,-.04,.08,0,1.05]];
 const mat=f=>{if(!GLIDE.on(f))return mat0(f);if(!GLIDE.get())GLIDE.build(view0,mat0);return GLIDE.her(f);},/* 39is_calm_glide.js */
  mats=new Map(),mat0=f=>{const k=Math.round(f*64);let m=mats.get(k);if(m)return m;const u=CSHORT.place(f),q=spline(KEYS,u).slice(),t=f/FPS,s=.012,n=(i,r)=>noise1(t*r+i*31.7)-.0,a=1-sstep(4545,4597,f)*(1-sstep(4643,4690,f))*.6,sh=[s*n(1,.9)*a,s*1.6*n(2,.7)*a,s*n(3,.5)*a];
   q[2]-=.32*sstep(4276,4332,u)*sstep(4374,4345,u);   // the longer lens over the roofs: as much farther away, so that she keeps her size; the balloons before it stay as they are
   m=M.mul(CITY.camR(f).w,poseM({p:V.add(q.slice(1-1,3).map((v,i)=>q[i]),sh),ypr:[q[3]+.010*n(4,.8)*a,q[4]+.012*n(5,.9)*a,q[5]+.02*n(6,.7)*a+SHOO.roll(f-4494)]}));
   if(mats.size>6000)mats.clear();mats.set(k,m);return m;};
 // ---- what happens on the way (pictures counted by the clock)
 const moments=()=>T||=(()=>{const way=mat,c=4348,t0=4612,g=4494;const o={c,t0,g,r:c+32};
   o.balloons=MOMENT.balloons({way,base,c,r:o.r,f0:c-104,rise:.8,wind:()=>[.12,0,-3.2],free:[0,34,-14,.6],eye:f=>view(f)});
   o.glass={p:[-109,82,158],n:[1,0,0]};o.touch=MOMENT.touch({way,a:t0,b:t0+24,s:'L',plane:o.glass});
   o.gull=MOMENT.gull({way,c:g,s:1});{const L=o.gull,at=f=>M.pt(M.invRigid(way(f)),L.pos(clamp(f,L.f0,L.f1)));L.pose=(f,P)=>SHOO.pose(f,g,P,at);}   // how she shoos it away: 39ea_shoo.js
     // on her right, where the eye sees past her
   o.duck=MOMENT.duck({a:4696,b:4772});
   o.list=[o.balloons,o.touch,o.gull,o.duck];return o;})();
 // the camera goes round her: [plan number, turn (degrees, + = seen from her right), up, nearer]
 const ORB=[[4420,0,0,1],[4446,0,-1,.95],[4462,1,-3,.84],[4478,2,-5,.68],[4488,2,-6,.62],[4502,2,-6,.62],[4516,1,-4,.72],[4540,0,0,1],[4570,0,0,1],[4690,0,0,1]];
 const view=f=>{if(!GLIDE.on(f))return view0(f);if(!GLIDE.get())GLIDE.build(view0,mat0);return GLIDE.view(f);},view0=f=>{const u=f,c=CITY.camR(u);if(u<=4420||u>=4594)return c;const[y,p,k]=spline(ORB,u),m=mat0(f),P=M.pt(m,[0,.28,-.30]),o=V.sub(c.pos,P),R=M.ry(y*D_),x=M.dir(R,[c.w[0],c.w[1],c.w[2]]),Rp=M.mul(M.rz(0),R),d=V.mul(M.dir(Rp,o),k),w=M.mul(R,[...c.w.slice(0,12),0,0,0,1]);d[1]+=p*D_*V.len(o);const g=mkCam(M.mul(w,M.rx(-p*D_)),V.add(P,d),c.F,.12,9000),q=swingFor(M.mul(g.view,m),sstep(4420,4464,u)*(1-sstep(4540,4592,u)));return q?mkCam(M.mul(g.w,q.R),V.add(g.pos,M.dir(g.w,q.o)),c.F,.12,9000):g;};   // always seen from behind: swingFor in 62_journey.js
 // her light: [plan number | sun or lamp ahead: direction x y z, colour | sky | horizon | ground | cool light from above and behind | warm light from below]
 const LT=[[4000,0,0.2,1,0.1,0.12,0.16,0.128,0.152,0.203,0.06,0.07,0.1,0.04,0.04,0.05,0.268,0.321,0.429,0.05,0.04,0.03],
  [4040,0,0.6,0.4,0.35,0.3,0.28,0.221,0.264,0.364,0.2,0.16,0.15,0.3,0.17,0.09,0.438,0.519,0.688,0.55,0.32,0.15],
  [4066,-0.7,0.35,-0.3,0.9,0.62,0.46,0.259,0.308,0.417,0.3,0.24,0.24,0.26,0.16,0.1,0.482,0.566,0.747,0.55,0.33,0.17],
  [4100,-0.7,0.35,-0.3,1,0.68,0.5,0.318,0.375,0.502,0.4,0.31,0.36,0.16,0.12,0.11,0.501,0.588,0.774,0.22,0.14,0.09],
  [4196,-0.7,0.35,-0.3,1,0.68,0.5,0.318,0.375,0.502,0.4,0.31,0.36,0.24,0.16,0.11,0.501,0.588,0.774,0.4,0.25,0.14],
  [4252,-0.88,0.26,-0.34,2.4,1.4,0.95,0.318,0.375,0.502,0.38,0.31,0.38,0.12,0.12,0.17,0.501,0.588,0.774,0.1,0.08,0.08],
  [4345,-0.88,0.28,-0.34,2.2,1.35,0.95,0.308,0.363,0.486,0.38,0.31,0.38,0.1,0.12,0.18,0.501,0.588,0.774,0.1,0.09,0.12],
  [4500,-0.85,0.3,-0.3,1.6,1,0.75,0.298,0.351,0.47,0.36,0.29,0.34,0.18,0.14,0.13,0.482,0.566,0.747,0.3,0.19,0.11],
  [4640,-0.6,0.5,0.5,0.9,0.7,0.62,0.298,0.351,0.47,0.36,0.3,0.34,0.2,0.15,0.13,0.482,0.566,0.747,0.35,0.22,0.12],
  [4735,0.1,0.8,-0.55,2.6,2.7,2.9,0.296,0.345,0.445,0.4,0.4,0.44,0.26,0.25,0.25,0.581,0.67,0.844,0.2,0.18,0.16],
  [4800,0.1,0.8,-0.55,3.2,3.4,3.7,0.313,0.365,0.466,0.44,0.46,0.52,0.32,0.31,0.31,0.647,0.75,0.944,0.22,0.2,0.18]];
 // at both ends her light glides from and to that of the worlds she comes from and flies to (D, F): what riderLight() makes of them there, sun in camera space
 const ENDS=[{sun:[-.21,.86,.47],c:[1.6,1.32,1.12],sky:[.42,.42,.38],hor:[.34,.33,.25],gnd:[.17,.17,.12],l2:[0,0,0],l3:[0,0,0],env:.45,look:{dress:[.8,1.35,1.3],pack:[1.05,.78,.42],straw:[1.8,1.5,1.0],hair:[.42,.27,.19],bow:[.60,.10,.30],skin:[.72,.56,.60],face:[1,1,1],hairSun:.4}},
  {sun:[.1,.97,.2],c:[3,3.5,5],sky:[.20,.24,.22],hor:[.53,.57,.45],gnd:[.19,.18,.14],l2:[.66,.88,1.1],l3:[0,0,0],env:.30,look:{dress:[.60,1.45,1.05],pack:[1.38,1.30,1.32],straw:[1.02,1.08,1.5],hair:[.28,.20,.20],bow:[.90,.28,1.3],skin:[1.25,1.05,1.5],face:[1,1,1],hairSun:.25}}];
 const ends=f=>[0,sstep(4764,4797,f)];   // the cloud link into the city brings her light itself
 const light=f=>{const L=light0(f);ends(f).forEach((w,i)=>{if(w<=0)return;const E=ENDS[i],a=LOOK.amb,x=(k,v,d=1)=>{L[k]=V.mix(L[k],v.map(q=>q/d),w);},W=view(f).w;L.uSun=V.norm(V.mix(L.uSun,V.norm(M.dir(W,E.sun)),w));x('uSunC',E.c);x('uSky',E.sky,a);x('uHor',E.hor,a);x('uGnd',E.gnd,a);x('uL2C',E.l2);x('uL3C',E.l3);if(i)L.uL2=V.norm(V.mix(L.uL2,V.norm(M.dir(W,[.56,.61,-.56])),w));L.uEnvI=mix(L.uEnvI,E.env/a,w);});return JOURNEY&&typeof CITYL!=='undefined'?CITYL.her(L,f):L;};
 const look=f=>{let o=LOOK;ends(f).forEach((w,i)=>{if(w>0){const q=ENDS[i].look,n={...o};for(const k in q)n[k]=Array.isArray(q[k])?V.mix(o[k],q[k],w):mix(o[k],q[k],w);o=n;}});return o;};
 const light0=f=>lightAt(CSHORT.place(f)),lightAt=u=>{const q=spline(LT,max(u,4080)),g=i=>q.slice(i,i+3).map(v=>max(v,0));return{uPano:SCENES.E.pano.tex,uPanoR:SCENES.E.pano.range,uSun:V.norm(q.slice(0,3)),uSunC:g(3),uSky:g(6),uHor:g(9),uGnd:g(12),uL2:V.norm([.45,.65,.6]),uL2C:g(15),uL3:V.norm([.1,-.9,.15]),uL3C:g(18),uEnvI:.55};};
 const LOOK={gaze:[0,-.02],lid:.12,amb:1.55,face:[1.25,1.12,1.10],hairSun:.35,hair:[.70,.56,.56],pack:[.95,.90,.92],straw:[1.25,1.15,1.1],dress:[.74,1.55,1.02],bow:[1,.75,.8],skin:[1.05,1.0,1.0],cat:{yaw:26,look:[[0,4,3,0]]}};
 const base=f=>{const ln=spline(KEYS.map(k=>[k[0],k[7]]),CSHORT.place(f))[0],br=sin(f*.085)*.012;return{...riderParams(715),lean:ln+br,hpitch:ln*.62+.02*sin(f*.06),hyaw:.05*sin(f*.031),hroll:.03*sin(f*.043),side:.015*sin(f*.05),twist:.02,proll:.012};};
 const params=f=>{let P=base(f);for(const m of moments().list)if(f>=m.f0&&f<=m.f1)P={...P,...m.pose(f,P)};return P;};
 const cat=f=>{const o={},P=params(f);for(const m of moments().list)if(f>=m.f0&&f<=m.f1){const c=m.cat(f,P);for(const k in c)o[k]=k==='paw'?c.paw:(o[k]||0)+c[k];}return o;};
 // all of this counts in the row without gaps (39dz_short_city.js); what is asked for from outside comes with the number of the picture
 const R_=CSHORT.w,by=q=>f=>q(R_(f));
 return{KEYS,moments,wMat:mat,wView:view,wOld:view0,wParams:params,lightAt,mat:by(mat),view:by(view),light:by(light),params:by(params),
  item(f,cam,pcam,t){const c=CITY.cloth(f),it=riderItem(c.f,cam,pcam,t),g=max(CITY.E0,f-.5);it.P=params(R_(f));it.P0=params(R_(g));it.m=mat(R_(f));it.pm=mat(R_(g));it.look=look(R_(f));it.air=f;it.t=t;if(c.mix)it.mix=c.mix;it.clothx=SHOO.cloth(R_(f),4494);it.cat=q=>cat(R_(f+q-it.f));return it;}};})();
CITY.view=f=>CITY.rider.view(f);
SCENES.E.light=f=>CITY.rider.light(f);
// ---- life: everything in this file that is seen, and the picture in the glass
CITY.part.life={init(){LK.init();CITY.rider.moments();},
 env(X,L,e=1){return{uVP:X.cam.vp,uPVP:X.pcam.vp,uEye:X.cam.pos,uPx:2/(X.cam.F*H),uSky:V.mul(L.uSky,1.5),uHor:V.mul(L.uHor,1.5),uGnd:V.mul(L.uGnd,1.5),uSun:L.uSun,uSunC:L.uSunC,uFog:.0003,uFogC:[.10,.13,.25],uPt:new Float32Array(16),uPtC:new Float32Array(12),uT:X.t,uEnv:e};},
 // held: things that are in her hand are drawn with her, everything else with the city
 // 0..1: over some pictures both layers show them, so that nothing about their look (edges, blur, light) changes from one picture to the next
 held(n,m){const o=CITY.rider.moments();return m===o.balloons?sstep(o.c-10,o.c-1,n)*(1-sstep(o.r+2,o.r+13,n)):m===o.gull?sstep(o.g-85,o.g-75,n)*(1-sstep(o.g+110,o.g+120,n)):0;},
 draw(X){if(X.pass!=='main')return;const U=this.env(X,CITY.rider.light(X.f)),a=[],l=[];for(const m of CITY.rider.moments().list){const w=this.held(X.w,m);if(w<1){const q=m.things(X.w);a.push(...q.a);l.push(...(w?q.l.map(e=>({...e,a:(e.a??1)*(1-w)/(1-.6*w)})):q.l));/* the two halves of a string that lets light through add up to one */}}LK.draw(a,U);this.ln=[[l,U]];this.far(X,U);},
 far(X,U){const her=f=>M.pt(CITY.rider.wMat(f+210),[0,.55,-.2]),w=X.w,P0=U.uPt,C0=U.uPtC;for(const q of[BYSTANDERS.things(w-210,her),flock(w,X.cam),helicopter(w,X.cam),airships(w,X.cam),drones(w,X.cam),cannons(w,X.cam),PARTY.things(w,her)])if(q){const V_={...U};if(q.pt){V_.uPt=P0.slice();V_.uPtC=C0.slice();q.pt.forEach((p,i)=>{V_.uPt.set(p,i*4);V_.uPtC.set(q.pc[i],i*3);});}LK.draw(q.a,V_);if(q.l.length)this.ln.push([q.l,V_]);}},
 // strings are thinner than a pixel and let through what is behind them: they wait until the sky is there (39a_city_sky.js fills it in last)
 glow(X){if(X.pass!=='main')return;for(const[l,U]of this.ln)LK.lines(l,U);const L=CITY.rider.light(X.f),U={...this.env(X,L),uFog:.0006},p=[...jets(X.f),...PARTY.sparks(X.f,CITY.rider.mat)];PUFFS.draw({...U,uT:X.t},p);},
 near(X,it,L){if(JX&&JX.peek)return;const U=this.env(X,L,0),gu=glide5(4410,4450,X.w)*(1-glide5(4540,4570,X.w));for(const k of['uSky','uHor','uGnd'])U[k]=V.mul(U[k],1+.9*gu);for(const m of CITY.rider.moments().list){const w=this.held(X.w,m);if(!w)continue;const q=m.things(X.w);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
   if(w<1){gl.colorMask(false,false,false,false);LK.draw(q.a,U);gl.colorMask(true,true,true,true);gl.depthFunc(gl.LEQUAL);gl.enable(gl.BLEND);gl.blendColor(0,0,0,w);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);}
   LK.draw(q.a,U);gl.disable(gl.BLEND);gl.depthFunc(gl.LESS);LK.lines(q.l.map(e=>({...e,a:(e.a??1)*w})),U);}},
 over(X,it,L,rt){const o=CITY.rider.moments(),k=glide5(o.t0-56,o.t0-6,X.w)*(1-glide5(o.t0+30,o.t0+62,X.w));/* her image has her own size at the mirrored distance, always; the front edge of the pane, as soft as it is fast, uncovers it */if(k>0)MIRROR.draw(rt,POST.env,it,X.cam,X.pcam,o.glass.p,o.glass.n,L,X.t,{tol:.8,k:.24,z:[126,190],arm:.032,face:1,cover:.86,edge:.9,floors:MIRROR.rows()});}};
