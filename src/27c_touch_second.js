// ---------- she and the cat touch things in passing, second half of the journey (worlds H to N) ----------
// Only in the journey (JX or JOURNEY set); the film with cuts never comes here. Every moment: look, reach, contact, answer of the thing. All of it is a pure function of the source frame f.
// TOUCH2.pose[<shot>](P,f,q): changes her pose P in place. TOUCH2.look[<shot>](look,f): gaze and cat. TOUCH2.cat[<shot>](mv,f): movement of the cat. Drawn from the frame functions of the scenes: TOUCH2.<thing>(...)
const TOUCH2=(()=>{
 const on=()=>JX||JOURNEY,peek=()=>JX&&JX.peek,glide=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*t*(t*(t*6-15)+10);},hump=(a,b,c,d,x)=>glide(a,b,x)*(1-glide(c,d,x));
 // ---- a hand on its way: share w of the way from where the pose has it to wrist p, pointing a, palm b (rider space); it lifts off the stick first (up, out)
 function hand(P,s,w,p,a,b,up=.06,out=.05,pole){if(w<.001)return;const J=RIGDATA,m=RIG.pose(P)[BONE['ha'+s]],q=J['ha'+s],g=s==='L'?-1:1,k=sin(PI*w);let e=V.mix(M.pt(m,J['wr'+s]),p,w);e=[e[0]+g*out*k,e[1]+up*k,e[2]];const n=v=>V.norm(v);
  P['lift'+s]=1;P['hand'+s]={p:e,a:n(V.mix(M.dir(m,q.slice(0,3)),a,w)),b:n(V.mix(M.dir(m,q.slice(4,7)),b,w)),w};if(pole){const o=P['pole'+s]||[g*.75,-.10,.55];P['pole'+s]=V.mix(o,pole,w);}}
 const shoulder=(P,s)=>M.pt(RIG.pose(P)[1],RIGDATA['sh'+s]);
 const pose={},look={},cat={};
 // her matrix in the world of a scene, from the numbers alone
 const riderAt=(k,f)=>M.mul(CAMS[k](f).w,poseM(flyPose(f)));
 // ---- small solid things: signed distances per part -> mesh; layout position 3, normal 3, (material, shade, light through, own light), (free, free)
 const part=(list,lo,hi,res,k=.012)=>{const f=p=>{let d=1e9;for(const[,s,kk]of list)d=smin(d,s(p),kk??k);return d;},m=surfaceNets(f,lo,hi,res),v=[];for(let i=0;i<m.pos.length;i+=3){const p=[m.pos[i],m.pos[i+1],m.pos[i+2]],n=[m.nrm[i],m.nrm[i+1],m.nrm[i+2]];let b=1e9,mt=0;for(const[c,s]of list){const d=s(p);if(d<b){b=d;mt=c;}}let ao=0;for(const e of[.02,.05,.1])ao+=max(0,e-f(V.mad(p,n,e)))/e;v.push(...p,...n,mt,clamp(1-ao*.28,.2,1),0,0,0,0);}return new Mesh(new Float32Array(v),[3,3,4,2],m.idx);};
 const VS_T=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aA;layout(location=3)in vec2 aB;uniform mat4 uM,uPM,uVP,uPVP;uniform vec4 uBend,uBendP;out vec3 vP,vN,vR;out vec4 vA,vC,vV;out vec2 vB;
// a body bent up and down along its axis z: x curvature, y extra curvature behind z = w, z sideways
vec3 bd(vec3 p,vec4 b,inout vec3 n){if(b.x==0.&&b.y==0.)return p;float s=0.,y=0.,z=0.,h=p.z/10.;for(int i=0;i<10;i++){float m=(float(i)+.5)*h;s=b.x*m+b.y*max(m-b.w,0.);y+=sin(s)*h;z+=cos(s)*h;}s=b.x*p.z+b.y*max(p.z-b.w,0.);float c=cos(s),q=sin(s);n=vec3(n.x,n.y*c+n.z*q,-n.y*q+n.z*c);return vec3(p.x,y+p.y*c,z-p.y*q);}
void main(){vec3 n=aN,o=aN,q=bd(aP,uBend,n);vec4 w=uM*vec4(q,1.);vP=w.xyz;vN=mat3(uM)*n;vR=aP;vA=aA;vB=aB;vC=uVP*w;vV=uPVP*(uPM*vec4(bd(aP,uBendP,o),1.));gl_Position=vC;}`;
 // sun, sky from above, ground from below, light through thin things (vA.z), own light (vA.w), a rim against the sky
 const FS_T=G_NOISE+`in vec3 vP,vN,vR;in vec4 vA,vC,vV;in vec2 vB;uniform vec3 uCol[16],uGlow,uSun,uSunC,uSky,uGnd,uEye,uRim;uniform vec4 uHz,uWat;uniform float uGl[16],uFz,uGr,uShd,uWet;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 N=normalize(vN),V=normalize(uEye-vP);if(!gl_FrontFacing)N=-N;int m=int(vA.x+.5);if(uWat.w>0.&&vP.y<uWat.x+uWat.y*(n3(vec3(vP.xz*uWat.z,uWat.w))-.5))discard;vec3 a=uCol[m];if(vB.x>0.)a=mix(a,uCol[m+1],vB.x);float gl=uGl[m],g=n3(vR*uGr)*.6+n3(vR*uGr*2.7+5.)*.4;a*=.78+.44*g;
 float nl=dot(N,uSun),up=N.y*.5+.5,nv=clamp(dot(N,V),0.,1.);vec3 amb=mix(uGnd,uSky,up)*vA.y,H=normalize(uSun+V);
 vec3 c=a*(amb+uSunC*uShd*(max(nl*.85+.15,0.)*(1.-vA.z)*.9+vA.z*(.35+.65*abs(nl))));c+=(uSunC*uShd*.25*pow(max(dot(N,H),0.),mix(8.,90.,gl))*max(nl,0.)+amb*.35*pow(1.-nv,4.))*gl;c+=a*uRim*pow(1.-nv,2.5)*vA.y;c+=uGlow*a*vA.w;if(uWet>0.){vec3 R=reflect(-V,N);float f=.03+.97*pow(1.-nv,5.);c+=uWet*f*mix(uGnd,uSky*1.6,smoothstep(-.1,.5,R.y))+uWet*uSunC*(.9*pow(max(dot(R,uSun),0.),60.)+.10*pow(max(dot(R,uSun),0.),8.));}
 float d=length(uEye-vP);c=mix(c,uHz.rgb,1.-exp(-d*uHz.w));oC=vec4(c,1.);oV=vec4((vC.xy/vC.w-vV.xy/vV.w)*.5,d,uFz);}`;
 let prog;const put=(mesh,m,pm,o)=>{(prog||=new Prog('touch2',FS_T,VS_T)).use({uGr:14,uFz:0,uShd:1,uRim:[0,0,0],uGlow:[0,0,0],uHz:[0,0,0,0],uWat:[0,0,0,0],uWet:0,uBend:[0,0,0,0],uBendP:[0,0,0,0],...o,uM:m,uPM:pm});mesh.draw();};
 const flat=(L)=>{const o=new Float32Array(48);L.forEach((c,i)=>o.set(c,i*3));return o;},gloss=L=>Float32Array.from({length:16},(_,i)=>L[i]||0);

 // ================= I: the stoker in the opening of the tender sees her, pushes up his arm and waves; she waves back =================
 let man=null;const MAN=()=>{if(man)return man;const c=cap,E=(q,r)=>p=>ell(p,q,r),B=(q,b,r)=>p=>rbox(p,q,b,r),C=(a,b,r,s)=>p=>c(p,a,b,r,s);
  // 0 skin, 1 shirt, 2 dungarees, 3 neckerchief, 4 cap, 5 peak, 6 hair, 7 eyes, 8 brass
  const col=flat([D(236,190,164),D(236,230,218),D(62,80,122),D(206,52,40),D(58,60,78),D(24,24,30),D(196,190,186),D(16,12,12),D(214,170,90)]),gl=gloss([.25,.1,.1,.2,.1,.6,.2,.9,1]);
  const body=part([[2,E([0,.02,0],[.19,.17,.135])],[2,B([0,.20,-.045],[.115,.14,.095],.04)],[1,E([0,.27,.01],[.185,.20,.125])],[1,C([-.15,.41,0],[.15,.41,0],.075)],[2,C([-.09,.30,-.105],[-.105,.47,-.03],.018)],[2,C([.09,.30,-.105],[.105,.47,-.03],.018)],[2,C([-.105,.47,-.03],[-.06,.22,.13],.018)],[2,C([.105,.47,-.03],[.06,.22,.13],.018)],[8,E([-.09,.305,-.128],[.014,.014,.010]),.002],[8,E([.09,.305,-.128],[.014,.014,.010]),.002],[3,E([0,.485,-.005],[.088,.040,.082])],[3,C([0,.47,-.075],[.03,.39,-.115],.026,.012)],[0,C([0,.47,0],[0,.55,0],.052)]],[-.27,-.16,-.20],[.27,.60,.20],56,.02);
  const head=part([[0,E([0,.115,0],[.092,.118,.104])],[0,E([0,.055,-.028],[.068,.055,.070])],[0,E([0,.095,-.112],[.020,.022,.024]),.012],[0,E([-.094,.10,.005],[.014,.028,.020]),.006],[0,E([.094,.10,.005],[.014,.028,.020]),.006],[6,C([-.045,.060,-.098],[0,.070,-.112],.013,.017),.004],[6,C([.045,.060,-.098],[0,.070,-.112],.013,.017),.004],[6,E([0,.12,.045],[.093,.075,.070]),.004],[7,E([-.036,.125,-.094],[.010,.014,.010]),.001],[7,E([.036,.125,-.094],[.010,.014,.010]),.001],[6,C([-.050,.152,-.088],[-.022,.156,-.098],.007),.002],[6,C([.050,.152,-.088],[.022,.156,-.098],.007),.002],[4,E([0,.200,.005],[.110,.050,.118]),.006],[4,C([-.070,.168,-.045],[.070,.168,-.045],.034),.01],[5,E([0,.166,-.118],[.072,.010,.050]),.003]],[-.13,-.02,-.19],[.13,.27,.14],62,.014);
  const upper=part([[1,C([0,0,0],[0,.255,0],.066,.054)]],[-.09,-.09,-.09],[.09,.33,.09],24),fore=part([[1,C([0,0,0],[0,.075,0],.054,.050)],[1,E([0,.085,0],[.056,.020,.056])],[0,C([0,.06,0],[0,.235,0],.040,.028)],[0,B([0,.285,0],[.040,.045,.016],.014)],[0,C([-.034,.31,0],[-.046,.385,0],.0125)],[0,C([-.012,.32,0],[-.016,.405,0],.0130)],[0,C([.011,.32,0],[.014,.400,0],.0130)],[0,C([.033,.31,0],[.044,.375,0],.0120)],[0,C([-.035,.262,-.004],[-.082,.315,-.014],.0140)]],[-.11,-.07,-.08],[.11,.43,.08],46,.010);
  return man={col,gl,body,head,upper,fore};};
 const MANAT=[.28,3.17,7.28],SC=1.12;
 function manPose(f){const g=riderAt('I',f),d=V.sub([g[12],g[13]+.35,g[14]],V.add(MANAT,[0,.7,0])),seen=glide(2259,2270,f),yaw=Math.atan2(-d[0],-d[2]),el=Math.atan2(d[1],Math.hypot(d[0],d[2]));
  // he looks ahead over his work until she comes into sight; then the head turns first, the body after it
  const near=x=>{let a=x;while(a>PI)a-=TAU;while(a<-PI)a+=TAU;return a;},y=near(yaw-PI),t=glide(2262,2274,f),by=PI+mix(-.9,clamp(y*.55,-.8,.8),t),hy=near(mix(-.9,y,seen)-(by-PI)),hp=mix(-.35,clamp(el,-.3,.75),seen),up=glide(2266,2277,f),w=sin((f-2277)*TAU/13)*glide(2273,2280,f)*(1-.25*glide(2300,2320,f));
  const bob=.012*sin(f*.9)+.02*up*abs(w),B=M.mul(M.tr(MANAT[0],MANAT[1]+bob-.03*(1-seen),MANAT[2]),M.mul(M.ry(by),M.mul(M.rx(mix(.16,-.10,up)),M.sc(SC,SC,SC))));
  const H=M.mul(B,M.mul(M.tr(0,.545,-.008),M.mul(M.ry(hy),M.mul(M.rx(hp),M.rz(.10*w*up)))));
  // right arm: hanging on the rail, then up beside the head; the lower arm swings from the elbow
  const g1=-1,arm=(s,lift,sw)=>{const U=M.mul(B,M.mul(M.tr(s*.178,.415,0),M.mul(M.rz(s*mix(-2.62,-1.02,lift)),M.rx(mix(-.42,-.12,lift))))),F=M.mul(U,M.mul(M.tr(0,.255,0),M.mul(M.rz(s*mix(-.15,.98,lift)+sw),M.rx(mix(-1.15,-.18,lift)))));return[U,F];};
  return{B,H,R:arm(1,up,w*.42),L:arm(-1,0,0)};}
 const stoker=(f,fp,cam,pc,base)=>{if(!on()||peek()||f<2240||f>2345)return;const A=MAN(),a=manPose(f),b=manPose(fp),o={uVP:cam.vp,uPVP:pc.vp,uEye:cam.pos,uCol:A.col,uGl:A.gl,uSun:ISUN,uSunC:[.5,.46,.40],uSky:[.52,.60,.72],uGnd:[.24,.22,.22],uRim:[.55,.65,.8],uGr:16};
  put(A.body,a.B,b.B,o);put(A.head,a.H,b.H,o);for(const s of'RL'){put(A.upper,a[s][0],b[s][0],o);put(A.fore,a[s][1],b[s][1],o);}};
 // she passes the train with both hands on the stick and only looks across to it (owner: no moving of the arms here)
 pose.I=(P,f,q)=>{const l=hump(2256,2270,2294,2312,f);P.hyaw+=l*.55;P.hpitch+=l*-.06;P.hroll+=l*.05;};

 // the cat looks after the train too, when they are across
 cat.I=(mv,f)=>{const l=hump(2300,2312,2326,2340,f);if(l<=0)return mv;return{...mv,hy:mix(mv.hy,-1.2,l),hp:mix(mv.hp,.06,l)};};
 // ================= M: a dolphin comes up beside her, leaps twice, the second time close enough for her to stroke its back =================
 // smooth normals for a mesh given by corners and triangles; at(i) -> the six values behind them
 const solid=(P,I,at)=>{const n=P.length,N=Array.from({length:n},()=>[0,0,0]);for(let i=0;i<I.length;i+=3){const[a,b,c]=[P[I[i]],P[I[i+1]],P[I[i+2]]],x=V.cross(V.sub(b,a),V.sub(c,a));for(const k of[I[i],I[i+1],I[i+2]])N[k]=V.add(N[k],x);}const v=[];P.forEach((p,i)=>v.push(...p,...V.norm(N[i]),...at(i,p,V.norm(N[i]))));return new Mesh(new Float32Array(v),[3,3,4,2],I);};
 const DL=1.25;let dol=null;
 function DOL(){if(dol)return dol;const P=[],I=[],A=[],L=DL,Z=u=>(u-.42)*L,ring=(pts,first)=>{const o=P.length;P.push(...pts);const S=pts.length;if(!first)for(let i=0;i<S;i++){const a=o-S+i,b=o-S+(i+1)%S;I.push(a,b,o+i,b,o+(i+1)%S,o+i);}return o;};
  // half width and half height from the tip of the beak to the root of the flukes, height of the middle line
  const T=[[0,.004,.004,-.020],[.012,.016,.012,-.020],[.05,.021,.016,-.019],[.085,.026,.024,-.015],[.105,.044,.052,.000],[.14,.066,.076,.006],[.20,.092,.098,.006],[.30,.116,.118,.002],[.40,.120,.124,0],[.50,.110,.118,0],[.62,.084,.098,.002],[.74,.052,.070,.006],[.85,.026,.045,.010],[.93,.015,.026,.012],[.97,.012,.012,.012]],S=22;
  for(let j=0;j<=60;j++){const u=.97*Math.pow(j/60,1.15),[a,b,c]=spline(T,u);ring(Array.from({length:S},(_,i)=>{const e=i/S*TAU;return[a*sin(e),c+b*cos(e),Z(u)];}),j===0);for(let i=0;i<S;i++){const h=cos(i/S*TAU),k=.10+.42*sstep(.12,.34,u)*(1-sstep(.42,.62,u))-.75*sstep(.60,.80,u);A.push([0,1,0,0,sstep(.05,-.32,h-k+.0),0]);}}
  // fins: root, direction of the span, of the chord (backwards), span, chord at the root, sweep, thickness
  const fin=(r,sp,ch,l,c0,sw,th,pw=1.6)=>{const nm=V.norm(V.cross(sp,ch)),J=12,S=14;for(let j=0;j<=J;j++){const t=j/J,c=c0*Math.pow(max(0,1-Math.pow(t,pw)),.75)+.002,x0=sw*t*t;ring(Array.from({length:S},(_,i)=>{const e=i/S*TAU,q=.5-.5*cos(e),h=th*c/c0*sin(e)*(1-.55*q);return V.mad(V.mad(V.mad(r,sp,t*l),ch,x0+(q)*c),nm,h);}),j===0);for(let i=0;i<S;i++)A.push([0,1,.12*t,0,0,0]);}};
  fin([0,.105,Z(.44)],[0,1,0],[0,0,1],.125,.19,.135,.013,1.9);for(const g of[-1,1]){fin([g*.078,-.052,Z(.25)],V.norm([g*.82,-.52,.24]),V.norm([g*-.10,-.1,1]),.17,.085,.09,.011);fin([g*.004,.012,Z(.93)],[g,0,0],[0,0,1],.165,.085,.075,.010,2.2);}
  const body=solid(P,I,i=>A[i]),E=[];const eye=part([[2,p=>sph(p,[0,0,0],.0085)]],[-.015,-.015,-.015],[.015,.015,.015],10);
  return dol={body,eye,col:flat([D(50,58,92),D(150,142,172),D(8,8,12)]),gl:gloss([.9,.8,1])};}
 // she is drawn a good two times nearer than the water she seems to touch, and as much smaller: everything beside her lives in this small space around the camera; in the world of the water it is DK times as far
 const DK=2.5,DG=.0109;
 // leaps: frame of the highest point, height there over the water, place beside the camera's way at that frame (to the right, ahead) and its change per frame, first and last frame
 const LEAP=[{t:3127,h:.36,r:.92,a:2.15,dr:-.012,da:.006,f0:3108,f1:3146,yaw:.45},{t:3164,h:.29,r:.250,a:1.50,dr:-.0010,da:.008,f0:3148,f1:3184,yaw:.05}];
 function dolAt(L,f){const c=SCENES.M.camAt(f),y=rad(spline(TRACKS.cam.M,f)[2]),fw=[sin(y),0,-cos(y)],rt=[cos(y),0,sin(y)],s=f-L.t,yw=c.pos[1]*(1-1/DK),u=s*.92,r=L.r+L.dr*s+(L.out||.0007)*max(0,s-3)**2,a=L.a+L.da*s,h=yw+L.h-.5*DG*u*u*1.0,vy=-DG*u,pt=clamp(Math.atan2(vy,.20)*1.12,-.75,.75),p=V.add(V.add([c.pos[0],h,c.pos[2]],V.mul(rt,r)),V.mul(fw,a));
  const hd=-y+L.yaw-.03*s*(L.yaw>.2?.35:.0),roll=.12*sin(s*.16)+(L.yaw>.2?.10:-.16*sstep(-12,2,s));
  return{m:M.mul(M.tr(...p),M.mul(M.ry(hd),M.mul(M.rx(pt),M.rz(roll)))),b:[-.42-.10*cos(s*.2),1.5*sin(s*.42+.6)*(.35+.65*sstep(4,12,abs(s))),0,.18],yw,c,p};}
 const bend=(p,b)=>{let y=0,z=0;const h=p[2]/10;for(let i=0;i<10;i++){const m=(i+.5)*h,s=b[0]*m+b[1]*max(m-b[3],0);y+=sin(s)*h;z+=cos(s)*h;}const s=b[0]*p[2]+b[1]*max(p[2]-b[3],0);return[p[0],y+p[1]*cos(s),z-p[1]*sin(s)];};
 const still=fn=>{const a=CAMX,b=CAMO,c=SWING;CAMX=CAMO=SWING=null;try{return fn();}finally{CAMX=a;CAMO=b;SWING=c;}};
 // water it throws up where it comes out and goes in, and what runs off it: lives in the small space (world of the water / DK), so that it falls as fast as the dolphin
 let spl=null;const SPL=()=>spl||still(()=>{const em=[],way=f=>{const y=rad(spline(TRACKS.cam.M,f)[2]);return[sin(y),-cos(y)];},V0=SCENES.M.V/DK,sm=(q,p)=>{const c=q.c.pos;return[p[0]-c[0]*(1-1/DK),p[1]-q.yw,p[2]-c[2]*(1-1/DK)];},
   cross=(L,f)=>{const q=dolAt(L,f),n=M.pt(q.m,[0,0,-.52]),t=M.pt(q.m,[0,0,.50]),k=clamp((q.yw-n[1])/(t[1]-n[1]||1e-3));return sm(q,V.mix(n,t,k));},
   throwUp=(L,a,b,n,up,o)=>{const at=w=>(f,R)=>{const p=cross(L,f),e=R()*TAU,r=w*sqrt(R());return[p[0]+cos(e)*r,.005+.02*R(),p[2]+sin(e)*r];},v=(u0,u1,out,sh)=>(R,f)=>{const h=way(f),e=R()*TAU,r=out*(.3+.7*R());return[h[0]*V0*sh+cos(e)*r,mix(u0,u1,Math.pow(R(),1.6)),h[1]*V0*sh+sin(e)*r];},s=f=>sstep(a-1,a+1.5,f)*sstep(b+2,b-1,f);
     em.push({f0:a-1,f1:b+2,n:n*1.5,s,k:1,at:at(.13),v:v(.010*up,.075*up,.030,.62),life:12,drag:.05,size:R=>.018+.060*R()*R(),grow:.0060,a:.30});em.push({f0:a-1,f1:b+2,n:n*1.2,s,k:2,at:at(.12),v:v(.030*up,.100*up,.026,.70),life:13,drag:.04,size:R=>.008+.014*R(),grow:3.2,a:.40});
     em.push({f0:a-1,f1:b+2,n:n*5,s,at:at(.11),v:v(.03*up,.115*up,.030,.70),life:22,drag:.02,cl:7,cw:.45,size:R=>.0012+.0036*Math.pow(R(),4),a:.95});
     em.push({f0:a+1,f1:b+9,n:n*.8,s:f=>sstep(a,a+2,f)*sstep(b+9,b,f),k:1,at:at(.16),v:v(.001,.005,.020,.10),life:16,drag:.09,size:R=>.035+.06*R(),grow:.007,a:.15});};
   throwUp(LEAP[0],3115,3123,8,.85);throwUp(LEAP[0],3131,3140,9,1);throwUp(LEAP[1],3152,3160,9,.85);throwUp(LEAP[1],3167,3177,11,1.1);
   for(const L of LEAP)em.push({f0:L.t-9,f1:L.t+8,n:9,at:(f,R)=>{const q=dolAt(L,f),z=(R()-.35)*.8,e=R()*TAU;return sm(q,M.pt(q.m,bend([.11*sin(e),.10*cos(e),z],q.b)));},v:(R,f)=>{const h=way(f);return[h[0]*V0*.93+.008*(R()-.5),-.05*(f-L.t)/9*.8+.006*R(),h[1]*V0*.93+.008*(R()-.5)];},life:14,drag:.02,size:R=>.0011+.0020*R()*R(),a:.95});
   return spl=new DuskSpray(em,91);});
 const dolphinSpray=(f,cam,pc,part,sp)=>{if(!on()||peek()||f<3105||f>3215)return;const k=1/DK,sc=c=>mkCam(c.w,V.mul(c.pos,k),c.F),L=f<3148?LEAP[0]:LEAP[1];SPL().draw(f,sc(cam),sc(pc),{...sp,part,z0:L.a+L.da*(f-L.t)-.05});};
 // her hand is out of the water while it is on the dolphin
 const wet=f=>on()?1-hump(3146,3153,3170,3176,f):1,drops=s=>on()?(s.dry||=Object.assign(Object.create(s),{L:s.L.filter(q=>q[0]<3149||q[0]>3174)})):s;
 pose.M=(P,f,q)=>{const l=hump(3110,3122,3174,3190,f),w=hump(3149,3160,3168,3177,f);if(l<=0&&w<=0)return;P.hyaw+=.62*l;P.hpitch+=.06*l;P.hroll+=.06*l;P.side+=.11*w;P.twist-=.02*w;if(w<=0)return;P.under=.02*w;
  const L=LEAP[1],d=still(()=>dolAt(L,f)),g=still(()=>riderAt('M',f)),gi=M.invRigid(g),sl=mix(-.06,.22,clamp((f-3158)/12)),c=M.pt(gi,M.pt(d.m,bend([-.055,.118,sl],d.b))),fw=V.norm(M.dir(gi,M.dir(d.m,[.10,.10,-1]))),up=V.norm(M.dir(gi,M.dir(d.m,[-.35,1,0])));
  hand(P,'R',w,V.mad(V.mad(c,fw,-.085),up,.030),fw,V.mul(up,-1),.05,.03,[.5,-.7,.35]);};
 const dolphin=(f,cam,pc,L,part)=>{if(!on()||peek())return;for(const q of LEAP){if(f<q.f0||f>q.f1)continue;const A=DOL(),a=dolAt(q,f),b=dolAt(q,f-.5),o={uVP:cam.vp,uPVP:pc.vp,uEye:cam.pos,uCol:A.col,uGl:A.gl,uSun:V.norm(skyDir(27,14)),uSunC:[3.0,1.8,1.05],uSky:[.30,.32,.60],uGnd:[.03,.05,.16],uRim:[.9,.55,.42],uGr:9,uWet:.85,uWat:[a.yw,.035,7,1+f*.21],uBend:a.b,uBendP:b.b};
   put(A.body,a.m,b.m,o);}};
 // ================= K: she reaches down for a tall dandelion clock, plucks it, holds it up, and the wind takes the seeds =================
 // parachutes of seeds: a disc of fine hairs across its axis and a thread below it. Drawn over what is there, without writing depth: [x,y,z, size, axis x,y,z, cover, thread]
 const VS_S=`#version 300 es
layout(location=0)in vec2 aQ;layout(location=1)in vec4 aA;layout(location=2)in vec4 aB;layout(location=3)in float aL;uniform mat4 uVP;uniform vec3 uEye;out vec2 q;out vec3 vP,vN;out float vA,vK;
void main(){vec3 x=normalize(cross(aB.xyz,abs(aB.y)>.9?vec3(1,0,0):vec3(0,1,0))),y=cross(aB.xyz,x),p;vA=aB.w;vN=aB.xyz;if(gl_VertexID<4){q=aQ;vK=0.;p=aA.xyz+(x*aQ.x+y*aQ.y)*aA.w-aB.xyz*aA.w*.0;}else{vK=1.;q=vec2(aQ.x,aQ.y*.5+.5);vec3 s=normalize(cross(aB.xyz,uEye-aA.xyz));p=aA.xyz-aB.xyz*aL*q.y+s*aQ.x*aA.w*.045;}vP=p;gl_Position=uVP*vec4(p,1.);}`;
 const FS_S=`in vec2 q;in vec3 vP,vN;in float vA,vK;uniform vec3 uCw,uCs,uEye,uSun;layout(location=0)out vec4 o;
void main(){float a;vec3 V=normalize(vP-uEye);float th=clamp(.42+.52*dot(vN,uSun)+.30*pow(max(dot(V,uSun),0.),2.),0.,1.);if(vK>.5){a=.42*clamp(1.-abs(q.x),0.,1.);o=vec4(uCs*.55,1.)*a*vA;return;}float r=length(q);if(r>1.)discard;float f=atan(q.y,q.x)*18./6.28318,w=max(fwidth(q.x),fwidth(q.y));
 // hairs as long as one can see them, else their mean
 float d=abs(fract(f)-.5)*2.*r*.1745,h=1.-smoothstep(.012,.012+w*1.2,.1745*r-d),m=clamp(.20/max(r,.12),0.,.75);a=mix(h*.80,m*.50,smoothstep(.03,.14,w))*(1.-smoothstep(.70,1.,r)*.9)+.10*(1.-r)+.03;o=vec4(mix(uCs,uCw,th),1.)*min(a,1.)*vA;}`;
 let sdp=null,sdv=null;const seeds=(L,vp,eye,rt,o)=>{if(!L.length)return;const p=sdp||=new Prog('seeds2',FS_S,VS_S);if(!sdv){sdv=gl.createVertexArray();gl.bindVertexArray(sdv);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1,-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);sdv.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,sdv.b);[[1,4,0],[2,4,16],[3,1,32]].forEach(([l,n,a])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,gl.FLOAT,false,36,a);gl.vertexAttribDivisor(l,1);});sdv.i=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,sdv.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array([0,1,2,1,3,2,4,5,6,5,7,6]),gl.STATIC_DRAW);}
  const d=L.map(s=>[(s[0]-eye[0])**2+(s[1]-eye[1])**2+(s[2]-eye[2])**2,s]).sort((a,b)=>b[0]-a[0]),D_=new Float32Array(L.length*9);d.forEach(([,s],i)=>D_.set(s,i*9));gl.bindVertexArray(sdv);gl.bindBuffer(gl.ARRAY_BUFFER,sdv.b);gl.bufferData(gl.ARRAY_BUFFER,D_,gl.DYNAMIC_DRAW);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);const cf=gl.isEnabled(gl.CULL_FACE);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthMask(false);blendPre();p.use({uVP:vp,uEye:eye,...o});gl.drawElementsInstanced(gl.TRIANGLES,12,gl.UNSIGNED_SHORT,0,L.length);gl.disable(gl.BLEND);gl.depthMask(true);if(cf)gl.enable(gl.CULL_FACE);gl.drawBuffers(rt.at);gl.bindVertexArray(null);};
 const FC=2620,FL=2682,CR=.082,NS=230,SR=(()=>{const R=rng(811),L=[];for(let i=0;i<NS;i++){const y=1-2*(i+.5)/NS,r=sqrt(1-y*y),a=i*2.399963;L.push({d:[cos(a)*r,y,sin(a)*r],r:R(),q:R(),w:[R()-.5,R()-.5,R()-.5]});}return L;})();
 let clk=null;const CLK=()=>{if(clk)return clk;const st=(z0,z1,n)=>{const P=[],I=[],S=8;for(let j=0;j<=n;j++){const z=mix(z0,z1,j/n);for(let i=0;i<S;i++){const e=i/S*TAU,r=.0052*(1+.12*sin(z*40));P.push([r*cos(e),r*sin(e),z]);}if(j)for(let i=0;i<S;i++){const o=j*S,a=o-S+i,b=o-S+(i+1)%S;I.push(a,b,o+i,b,o+(i+1)%S,o+i);}}return solid(P,I,()=>[0,1,.35,0,0,0]);};
  const core=part([[1,p=>ell(p,[0,0,.006],[.016,.016,.011])],[0,p=>ell(p,[0,0,-.004],[.013,.013,.010])]],[-.03,-.03,-.03],[.03,.03,.03],22,.004);return clk={st:st(-.20,.20,14),long:st(-1.2,.20,30),core,col:flat([D(150,176,92),D(150,120,84)]),gl:gloss([.2,.1])};};
 // place and direction of the stalk in her fist: its middle, up along it, backwards against her flight
 function fist(P,g){const m=M.mul(g,RIG.pose(P)[BONE.haR]),h=RIGDATA.haR;return{p:M.pt(m,RIGDATA.gcR),u:V.norm(M.dir(m,[h[8],h[9],h[10]]))};}
 const holdAt=f=>still(()=>{const q=flyPose(f),P=riderParams(f,q),g=riderAt('K',f),h=fist(P,g),b=V.norm(M.dir(g,[0,0,1]));return{...h,b:V.norm(V.mad(b,h.u,-V.dot(b,h.u)))};});
 let at0=null;const contact=()=>at0||=holdAt(FC);
 const jr=fn=>{const j=JOURNEY;JOURNEY=1;try{return fn();}finally{JOURNEY=j;}};
 // matrix of a stalk (z along it, y against the flight), its bend, and the frame of its head
 const stalk=(p,u,b,be)=>{const x=V.norm(V.cross(b,u)),y=V.cross(u,x),m=M.basis(x,y,u,p),e=bend([0,0,.20],be),s=be[0]*.2+be[1]*max(.2-be[3],0),t=[0,sin(s),cos(s)],n=[0,cos(s),-sin(s)];return{m,be,h:M.mul(m,M.basis([1,0,0],n,t,e))};};
 const plucked=f=>{const c=contact(),k=glide(FC-1,FC+10,f);if(f>FL){const r=jr(()=>holdAt(FL)),g=jr(()=>still(()=>riderAt('K',FL))),t=f-FL,v=jr(()=>V.sub(holdAt(FL).p,holdAt(FL-1).p)),e=(1-exp(-.05*t))/.05,p=V.mad([r.p[0]+g[0]*.085*t,r.p[1]-.035*t-.0045*t*t,r.p[2]+g[2]*.085*t],v,e),a=.30*t;return stalk(p,V.norm(V.add(V.mul(r.u,cos(a)),V.mul(r.b,sin(a)))),V.norm(V.sub(V.mul(r.b,cos(a)),V.mul(r.u,sin(a)))),[.4,1.2,0,.02]);}
  const h=jr(()=>holdAt(f)),fl=.35*sin(f*1.7)+.25*sin(f*2.9+1);return stalk(h.p,V.norm(V.mix(c.u,h.u,glide(FC,FC+6,f))),h.b,[0,(5.2+fl)*k,0,.015]);};
 // seeds still on the clock and those in the air. m: frame of the head
 const freed=i=>{const s=SR[i];return s.r<.10?FC+1+s.q*3:FC+12+44*Math.pow(s.q,.80);};
 const HOME={};const homeOf=i=>HOME[i]||=(()=>{const f=freed(i),h=plucked(f).h,d=M.dir(h,SR[i].d),v=V.sub(plucked(f+.5).h.slice(12,15),plucked(f-.5).h.slice(12,15));return{f,p:V.mad(h.slice(12,15),d,CR*.78),d,v};})();
 const clock=(L,h,f,all,al=1)=>{SR.forEach((s,i)=>{if(!all&&f>=freed(i))return;const d=M.dir(h,V.norm(V.mad(s.d,s.w,.16))),l=.80+.16*s.w[1];L.push([...V.mad(h.slice(12,15),d,CR*l),CR*(.27+.07*s.w[2]),...d,al,CR*(l-.08)]);});};
 // each seed is smeared along its way across the picture while the shutter is open: as many faint copies as the way needs, seen from the moving camera
 const SH2=f=>.5;
 const flying=(L,f,cam,pc)=>{const sh=.2,dc=V.mul(V.sub(cam.pos,pc.pos),sh/SH2(f));for(let i=0;i<NS;i++){const t0=freed(i);if(f<t0||f>t0+18)continue;const s=SR[i],o=homeOf(i),w=s.w,k=.085+.05*w[0],
   at=t=>{const e=(1-exp(-k*t))/k,q=t*t/(t+6);return[0,1,2].map(j=>o.p[j]+o.v[j]*e+(w[j]*.085+.016*sin(t*.8+w[(j+1)%3]*9))*q+(j===1?.012*q:0));};
   const t=f-t0,p1=at(t),nf=sstep(1.1,2.3,V.len(V.sub(p1,cam.pos)));if(nf<.02)continue;const ts=max(0,t-.5*sh),u=(t-ts)/(.5*sh),p0=V.mad(at(ts),dc,u),R=CR*(.27+.21*sstep(0,3,t)),a=V.norm(V.mix(o.d,V.norm([w[0]*.8,1,w[2]*.8]),sstep(0,6,t))),T=V.len(V.sub(p1,p0)),N=max(1,min(28,Math.ceil(T/(R*.16)))),m=max(1,min(N,2*R*N/max(T,1e-4))),e=Math.pow(min(1,2*R/max(T,1e-4)),.6),al=nf*(1-Math.pow(1-min(.92,e),1/m));
   for(let g=0;g<N;g++)L.push([...V.mix(p0,p1,N>1?(g+.5)/N:1),R,...a,N>1?al:nf,CR*.74]);}};
 const KO=()=>({uCol:CLK().col,uGl:CLK().gl,uSun:SCENES.K.L,uSunC:[1.5,1.4,1.2],uSky:[.42,.52,.62],uGnd:[.16,.24,.10],uGr:40}),SO=()=>({uCw:[1.65,1.60,1.48],uCs:[.36,.47,.66],uSun:SCENES.K.L});
 // others of its kind along her way; the one she takes is the first
 let STAND=null;const standing=()=>STAND||=jr(()=>still(()=>{const c=contact(),F=SCENES.K.fd,R=rng(4711),L=[{p:c.p,u:[0,1,0],b:c.b,one:1}];for(let i=0;i<46;i++){const f=FC-16+i*1.35+R(),g=riderAt('K',f),s=i%4===0?-1:1,l=.62+1.5*R()*R(),x=V.norm([g[0],0,g[2]]),p=V.mad([g[12],0,g[14]],x,s*l);if(Math.hypot(p[0]-c.p[0],p[2]-c.p[2])<.30)continue;p[1]=F.at(p[0],p[2])+.38+.36*R();L.push({p,u:V.norm([(R()-.5)*.25,1,(R()-.5)*.25]),b:c.b,r:R()});}return L;}));
 const kOn=f=>on()&&!peek()&&f>2540&&f<2705&&!(LAY.on()&&LAY.leg('K').b<2705);
 const meadowClocks=(f,c,p,rt)=>{if(!kOn(f))return;const A=CLK(),L=[],o={...KO(),uFz:1,uVP:c.vp,uPVP:p.vp,uEye:c.pos,uHz:[...D(176,206,196),.0055]};if(f>FL&&f<FL+20){const a=still(()=>plucked(f)),q=o;put(A.st,a.m,a.m,{...q,uBend:a.be,uBendP:a.be});put(A.core,a.h,a.h,q);}for(const s of standing()){if(s.one&&f>=FC)continue;const dx=s.p[0]-c.pos[0],dz=s.p[2]-c.pos[2],z=-(dx*c.w[8]+dz*c.w[10]);if(z<2.2||z>60)continue;const w=stalk(s.p,s.u,s.b,[.12,.5+.3*sin(f*.21+(s.r||0)*9),0,-.6]);put(A.long,w.m,w.m,{...o,uBend:w.be,uBendP:w.be});put(A.core,w.h,w.h,o);clock(L,w.h,f,1);}seeds(L,c.vp,c.pos,rt,SO());};
 const heldClock=(f,cam,pc,rt)=>{if(!kOn(f)||f<FC)return;jr(()=>still(()=>{const A=CLK(),a=plucked(f),b=plucked(max(FC,f-.5)),o={...KO(),uVP:cam.vp,uPVP:pc.vp,uEye:cam.pos},L=[];if(f<=FL){put(A.st,a.m,b.m,{...o,uBend:a.be,uBendP:b.be});put(A.core,a.h,b.h,o);clock(L,a.h,f);}flying(L,f,cam,pc);seeds(L,cam.vp,cam.pos,rt,SO());}));};
 pose.K=(P,f,q)=>{const w=hump(2600,2616,FL,2697,f);if(w<=0)return;const up=glide(FC+2,FC+20,f),g=M.invRigid(riderAt('K',f)),U=V.norm(M.dir(g,[0,1,0])),l=hump(2594,2606,2684,2700,f);
  P.hyaw+=.95*l;P.hpitch+=mix(-.42,.16,up)*l;P.twist+=.10*w*(1-up);P.side+=.20*w*(1-up);
  const S=shoulder(P,'R'),lo=V.norm([.42,-.80,-.32]),hi=V.norm([.66,.62,-.36]),d=V.norm(V.mix(lo,hi,up)),p=V.mad(S,d,mix(.385,.352,sin(PI*up))),c=V.norm(V.mix(U,V.norm([.22,1,-.10]),up)),a=V.norm(V.mad([.25,0,-1],c,-V.dot([.25,0,-1],c))),b=V.cross(c,a);
  hand(P,'R',w,p,a,b,.02,.10,[.85,-.35,.35]);if(f>=FC&&f<FL)P.fistR=1;};

 // ================= L: a firefly travels along in the slipstream and teases the cat, who swats at it twice and misses =================
 // points of light with their way during the open shutter: [x,y,z now, radius, x,y,z before, core, r,g,b, strength]
 const VS_G=`#version 300 es
layout(location=0)in vec2 aQ;layout(location=1)in vec4 aA;layout(location=2)in vec4 aB;layout(location=3)in vec4 aC;uniform mat4 uVP;uniform vec2 uFA;out vec2 q;out float vL,vK;out vec3 vC;
void main(){vec4 a=uVP*vec4(aA.xyz,1.),b=uVP*vec4(aB.xyz,1.);if(a.w<.06||b.w<.06){gl_Position=vec4(2.,2.,2.,1.);return;}vec2 A=a.xy/a.w*vec2(uFA.y,1.),B=b.xy/b.w*vec2(uFA.y,1.),d=B-A;float l=length(d),R=aA.w*uFA.x/min(a.w,b.w);vec2 x=l>1e-5?d/l:vec2(1,0),y=vec2(-x.y,x.x);float h=l*.5/R;vL=h;q=aQ*vec2(h+1.,1.);vK=aB.w;vC=aC.rgb*aC.w*pow(1./(1.+h*2.2),.75)*smoothstep(.10,.45,min(a.w,b.w));
 vec2 p=(A+B)*.5+(x*q.x+y*q.y)*R;float t=clamp(aQ.x*.5+.5,0.,1.);gl_Position=vec4(p/vec2(uFA.y,1.),mix(a.z/a.w,b.z/b.w,t),1.);}`;
 const FS_G=`in vec2 q;in float vL,vK;in vec3 vC;layout(location=0)out vec4 o;void main(){float d=length(vec2(max(abs(q.x)-vL,0.),q.y));if(d>1.)discard;float e=1.-d*d,h=e*e*e*.10+.16*pow(max(1.-d,0.),4.),c=vK>0.?1.-smoothstep(vK*.45,vK,d):0.;o=vec4(vC*h+(vC+vec3(.28)*dot(vC,vec3(.33)))*c*2.2,0.);}`;
 let glp=null,glv=null;const lights=(L,cam,rt)=>{if(!L.length)return;const p=glp||=new Prog('motes2',FS_G,VS_G);if(!glv){glv=gl.createVertexArray();gl.bindVertexArray(glv);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);glv.b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,glv.b);for(let l=1;l<4;l++){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,48,(l-1)*16);gl.vertexAttribDivisor(l,1);}}
  gl.bindVertexArray(glv);gl.bindBuffer(gl.ARRAY_BUFFER,glv.b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(L.flat()),gl.DYNAMIC_DRAW);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);const cf=gl.isEnabled(gl.CULL_FACE);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthMask(false);blendPre();p.use({uVP:cam.vp,uFA:[cam.F,W/H]});gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,L.length);gl.disable(gl.BLEND);gl.depthMask(true);if(cf)gl.enable(gl.CULL_FACE);gl.drawBuffers(rt.at);gl.bindVertexArray(null);};
 // the space of the cat in rider space: from its shoulder, x right, y up, z back, in lengths of the cat
 const catAt=P=>{const T=RIG.pose(P)[BONE.broom],k=RCAT.k;return M.mul(T,[k,0,0,0,0,k,0,0,0,0,k,0,0,RCAT.rod-.005+RCAT.foot*k-.080*k,catZ(P),1]);};
 const FLY=[[2848,.75,.95,-1.7],[2854,.46,.55,-.92],[2859,.27,.30,-.46],[2863,.205,.215,-.29],[2867,.175,.155,-.205],[2870,.162,.138,-.180],[2872.4,.158,.130,-.172],[2874,.185,.235,-.150],[2876,.150,.385,-.030],[2878.5,.170,.350,.110],[2881,.225,.225,.055],[2883.5,.175,.140,-.110],[2885.4,.165,.120,-.165],[2887,.255,.060,-.245],[2889.5,.300,.120,-.420],[2893,.300,.400,-.80],[2898,.24,.85,-1.7]];
 // where it flies, in the cat's space; it hums a little on the spot
 const flyAt=f=>{const p=spline(FLY,f),w=.006;return[p[0]+w*sin(f*1.9),p[1]+w*1.3*sin(f*2.7+1),p[2]+w*sin(f*2.2+2)];},flyOn=f=>LWOOD.own&&on()&&!peek()&&f>2848&&f<2898,pulse=f=>.80+.20*sin(f*.55)+.25*exp(-(((f-2874)/1.5)**2));
 const PAW=[[2863,.022,-.155,-.022,0],[2866,.050,-.030,-.085,.75],[2870,.070,.070,-.070,1],[2871.4,.075,.095,-.060,1],[2873.2,.103,.085,-.110,1],[2874.6,.100,-.045,-.115,1],[2877,.075,-.020,-.085,1],[2881,.075,.070,-.075,1],[2883.6,.080,.095,-.060,1],[2885.6,.108,.065,-.100,1],[2887,.100,-.060,-.110,1],[2890,.050,-.120,-.060,.7],[2893,.022,-.155,-.022,0]];
 cat.L=(mv,f,it)=>{if(!LWOOD.own)return mv;const l=hump(2852,2859,2891,2902,f);if(l<=0||f>2902)return mv;const t=clamp(f-.8,2848,2897),p=flyAt(t),h=[p[0],p[1]-.080-.03,p[2]+.02],yaw=clamp(Math.atan2(h[0],-h[2]),-.3,1.75),up=clamp(Math.atan2(h[1],Math.hypot(h[0],h[2])),-.45,.95),w=hump(2858,2869,2870.8,2873,f)+.7*hump(2878,2882,2883.5,2885.5,f),j=hump(2871,2873,2874.5,2879,f)+hump(2883.4,2885.4,2886.4,2890,f),q=spline(PAW,clamp(f,2863,2893));
  return{...mv,hy:mix(mv.hy,yaw,l),hp:mix(mv.hp,up,l),cr:(mv.cr||0)+.34*w,sq:(mv.sq||0)+.07*j,lx:mix(mv.lx,.05,l)+.09*j,lz:mv.lz-.05*j,bl:mv.bl*(1-l),eL:mix(mv.eL,-.10*j,l),eR:mix(mv.eR,-.10*j,l),ex:mv.ex*(1-l),ey:mv.ey*(1-l),tx:mv.tx+.35*l*sin(f*.62)*(w+.35),pR:mv.pR*(1-q[3]),aR:q[3]>.01?q:mv.aR};};
 pose.L=(P,f)=>{if(!LWOOD.own)return P;const l=hump(2864,2873,2888,2900,f);if(l>0){P.hyaw+=.20*l;P.hpitch-=.10*l;}
  // the lantern flower: she sees it coming, reaches out for it, gives it a tap in passing
  const w=hump(2972,2989,2997,3016,f),g=hump(2966,2980,2995,3006,f);if(g>0){P.hyaw+=.62*g;P.hpitch+=.10*g;}if(w>0){P.side+=.07*w;P.twist+=.06*w;const S=shoulder(P,'R'),t=glide(2987,2998,f),d=V.norm(V.mix([.80,.22,-.42],[.88,.12,-.46],t)),p=V.mad(S,d,mix(.355,.385,glide(2988,FT,f)));hand(P,'R',w,p,V.norm(V.mix([.45,.72,-.30],[.40,.20,-.90],t)),V.norm(V.mix([.35,.10,-.93],[.60,-.40,-.50],t)),.03,.10,[.75,-.55,.35]);}};
 // the others: further off, each on its own slow way beside and behind her
 const SWARM=(()=>{const R=rng(2389),L=[];for(let i=0;i<9;i++)L.push({p:[(i%3?1:-1)*(.35+.55*R()),-.25+1.15*R(),-1.0+2.4*R()],a:R()*TAU,b:R()*TAU,w:.05+.06*R(),r:.55+.45*R()});return L;})();
 const swarm=(f,i)=>{const s=SWARM[i],a=s.w*f;return[s.p[0]+.10*sin(a+s.a)+.03*sin(a*3.1),s.p[1]+.09*sin(a*1.3+s.b)+.025*sin(a*3.7),s.p[2]+.16*sin(a*.8+s.b)+.6*(1-glide(2850,2866,f))*-1.5+1.2*glide(2886,2925,f)];};
 const FC1=[1.0,.78,.22];
 const flyLight=(f,it,L)=>{if(!flyOn(f))return;const p=M.pt(M.mul(it.m,catAt(it.P)),flyAt(f)),k=pulse(f)*hump(2850,2858,2889,2897,f);L.uPt=[...p,.0035,0,0,0,0,0,0,0,0];L.uPtC=[.15*k,.112*k,.030*k,0,0,0,0,0,0];};
 const fireflies=(f,cam,pc,it,rt)=>{if(!LWOOD.own||!on()||peek()||f<2850||f>2926)return;const L=[],sh=.18,e=hump(2850,2862,2900,2926,f);SWARM.forEach((s,i)=>L.push([...M.pt(it.m,swarm(f,i)),.030*s.r,...M.pt(it.m,swarm(f-sh,i)),.13,...FC1,1.0*e*(.55+.45*sin(f*.23+s.a))]));
  if(flyOn(f)){const m=M.mul(it.m,catAt(it.P)),k=pulse(f);L.push([...M.pt(m,flyAt(f)),.095,...M.pt(m,flyAt(f-sh)),.085,...FC1,1.5*k]);}lights(L,cam,rt);};
 // ================= L: lantern flowers hang along her way, asleep. She taps the first one; it swings, wakes, and its light runs on ahead from flower to flower, each letting go of glowing dust =================
 const FT=2994,NF=13;let lan=null;const LAN=()=>{if(lan)return lan;const P=[],A=[],I=[],S=36,T=22,pr=[[0,.010],[.05,.030],[.16,.062],[.36,.088],[.58,.090],[.78,.070],[.90,.064],[1,.090]];
  for(let t=0;t<=T;t++){const u=t/T,q=spline(pr,u);for(let i=0;i<S;i++){const a=i/S*TAU,rib=Math.pow(abs(cos(a*3)),.6),k=sstep(.86,1,u),R=q[0]*(1-.13*(1-rib)*sstep(0,.15,u)*(1-k))*(1+.22*k*(rib-.5));P.push([R*cos(a),-.20*u-.030*k*rib,R*sin(a)]);A.push([u<.10?1:0,.75+.25*rib,.65,(.22+.78*sstep(.10,.75,u))*(.38+.62*rib*rib),0,0]);}
   if(t)for(let i=0;i<S;i++){const o=t*S,a=o-S+i,b=o-S+(i+1)%S;I.push(a,b,o+i,b,o+(i+1)%S,o+i);}}
  const bell=solid(P,I,i=>A[i]),Q=[],J=[];for(let j=0;j<=24;j++)for(let i=0;i<7;i++){const e=i/7*TAU,R=.0055*(1+.25*sin(j*2.1));Q.push([R*cos(e),j/24,R*sin(e)]);if(j){const o=j*7,a=o-7+i,b=o-7+(i+1)%7;J.push(a,b,o+i,b,o+(i+1)%7,o+i);}}
  return lan={bell,stem:solid(Q,J,()=>[1,.7,.2,0,0,0]),gl:gloss([.35,.15,.2])};};
 let row=null;const ROW=()=>row||=jr(()=>still(()=>{const R=rng(5150),L=[],w=RIG.pose(riderParams(FT,flyPose(FT)))[BONE.haR],h=M.pt(w,RIGDATA.gcR),g=riderAt('L',FT);L.push({p:V.add(M.pt(g,V.add(h,[.095,.03,-.09])),[0,.105,0]),l:FT,s:1.35,o:V.norm([g[0],0,g[2]]),v:V.norm([-g[8],0,-g[10]]),a:0});
  for(let i=1;i<NF;i++){const f=FT+i*5.6,m=riderAt('L',f),s=i%2?-1:1,x=V.norm([m[0],0,m[2]]),p=V.mad([m[12],m[13]+.35+.75*R()+(i%3===0?.5:0),m[14]],x,s*(.72+.45*R()+(i>7?1.3:0)));L.push({p,l:FT+1.5+2.3*i,s:.85+.4*R(),o:V.mul(x,s),v:[0,0,0],a:R()*TAU});}return L;}));
 const lanOn=f=>LWOOD.own&&on()&&!peek()&&f>2930&&f<3071,wake=(q,f)=>{const t=f-q.l;return t<0?0:(1-exp(-t*.55))*(1+.55*exp(-t*.16));};
 // how it hangs at f: place of the top of the bell, tilt
 const hang=(q,i,f)=>{const t=f-FT,b=.02*sin(f*.07+q.a);let o=[0,0,0],k=[b,b*.7];if(!i&&t>0){const e=exp(-t*.045),x=1-exp(-t*.8),sw=sin(t*.17+.25)*e*x;o=V.add(V.mul(q.v,.34*sw),V.mul(q.o,.20*sw+.05*x*e));k=[.95*sin(t*.23+.5)*e*x,.5*sin(t*.23+.5)*e*x];}else if(i&&f>q.l){const u=f-q.l;k=[b+.16*sin(u*.5)*exp(-u*.09),b*.7];}
  const v=V.len(q.v)?q.v:[q.o[2],0,-q.o[0]],y=V.norm(V.add(V.mad([0,1,0],v,-k[0]),V.mul(q.o,-k[1]))),x=V.norm(V.cross(y,v)),z=V.cross(x,y);return{p:V.add(q.p,o),m:x,y,z};};
 const lanterns=(f,cam,pc,ks,rt)=>{if(!lanOn(f))return;const A=LAN(),G=[];ROW().forEach((q,i)=>{const d=V.sub(q.p,cam.pos);if(V.dot(d,[cam.w[8],cam.w[9],cam.w[10]])>-.05||V.len(d)>45)return;const h=hang(q,i,f),h0=hang(q,i,f-.5),S=q.s,mt=h=>M.basis(V.mul(h.m,S),V.mul(h.y,S),V.mul(h.z,S),h.p),st=h=>{const e=V.add(q.p,[0,3.4,0]),y=V.sub(e,h.p),x=V.norm(V.cross(y,[0,0,1])),z=V.norm(V.cross(x,y));return M.basis(x,y,z,h.p);},w=wake(q,f),
   o={uCol:flat([V.mix([.80,.66,.60],[1,.50,.17],min(1,w)),D(70,104,74),D(120,200,190)]),uGl:A.gl,uSun:V.norm([.25,.9,-.35]),uSunC:[.25,.30,.38],uSky:[.10,.26,.62],uGnd:[.03,.08,.16],uGr:30,uFz:1,uVP:cam.vp,uPVP:pc.vp,uEye:cam.pos,uHz:[.012,.17,.62,.030],uGlow:V.mix([.42,.34,.36],[1.9,1.55,1.0],min(w,1.5))};
   put(A.bell,mt(h),mt(h0),o);put(A.stem,st(h),st(h0),{...o,uGlow:[0,0,0]});if(w>.01){const b=V.mad(h.p,h.y,-.13*S),c=V.mad(b,V.norm(V.sub(cam.pos,b)),min(.35,V.len(V.sub(cam.pos,b))*.4));G.push([...c,.46*S,...c,.0,1,.50,.14,.42*w]);}});lights(G,cam,rt);};
 // the dust: thrown out, soon slowed by the air, then it sinks and drifts
 const DUST=(()=>{const R=rng(77),L=[];for(let i=0;i<NF;i++)for(let k=0;k<(i?22:64);k++){const a=R()*TAU,u=R();L.push({i,d:[cos(a)*sqrt(1-u*u),-.75*u+.25,sin(a)*sqrt(1-u*u)],v:.05+.11*R(),r:.4+.6*R()*R(),t:R()*(i?7:9),a:R()*TAU,w:.05+.10*R()});}return L;})();
 const dust=(f,cam,pc,rt)=>{if(!lanOn(f)||f<FT)return;const L=[],Q=ROW(),dc=V.mul(V.sub(cam.pos,pc.pos),.5);for(const s of DUST){const q=Q[s.i],t=f-q.l-s.t;if(t<0||t>85)continue;const at=t=>{const e=(1-exp(-t*.10))/.10,b=hang(q,s.i,q.l+s.t);return[0,1,2].map(j=>b.p[j]-b.y[j]*.17+s.d[j]*s.v*e+(j===1?-.0035*t:0)+.035*sin(t*s.w*2+s.a+j*2)*sstep(0,20,t)+(s.i?0:q.v[j]*.10*e));},p=at(t),p0=V.add(at(max(0,t-.25)),dc);L.push([...p,.062*s.r,...p0,.16,1,.70,.26,(.9+.5*sin(t*.3+s.a))*1.1*sstep(0,3,t)*(1-sstep(55,85,t))]);}lights(L,cam,rt);};
 const lanLight=(f,it,L)=>{if(!lanOn(f)||f<FT)return;const c=M.pt(it.m,[0,.4,0]),N=ROW().map((q,i)=>{const p=V.mad(hang(q,i,f).p,[0,1,0],-.12),d=V.len(V.sub(p,c));return[wake(q,f)*(1-sstep(1.2,3.6,d)),p];}).sort((a,b)=>b[0]-a[0]).slice(0,3);L.uPt=N.flatMap(n=>[...n[1],.03]);L.uPtC=N.flatMap(n=>[1.9*n[0],1.15*n[0],.42*n[0]]);};
 // ---- hooks
 const rp=riderParams;riderParams=(f,q)=>{q=q||riderPose(f);const P=rp(f,q);if(on()&&pose[q.k]){pose[q.k](P,f,q);}return P;};
 return{on,pose,lanterns,dust,lanLight,flyLight,fireflies,meadowClocks,heldClock,dolphin,dolphinSpray,wet,drops,dolAt,LEAP,DK,look,cat,stoker,hooks(){for(const k in look){const o=RLOOK[k];RLOOK[k]=(f,q)=>{const l=o(f,q);return on()?look[k](l,f,q):l;};}CATACT.push((mv,f,it)=>on()&&it.q&&cat[it.q.k]?cat[it.q.k](mv,f,it):mv);}};
})();

TOUCH2.hooks();
