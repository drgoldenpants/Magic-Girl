// ---------- the high five (the one flight only, film pictures 5640-5775): before she pulls up over the town she sinks to the left side of the red car, the dark canopy slides open, the driver looks up, puts a hand out of the halo,
// and the two clap hands at full speed. The eye swings in from behind on the right and goes back to its way ----------
// p: picture of the film (in the lap 5400 + LAP.j, after it scene picture + 4753). Everything is a pure function of p, so the pose of half a picture before (motion blur) comes from the same numbers.
// Places are metres in the frame of the red car (x right, y up, -z ahead, 0 on the road under the rear axle), kept level: the car may roll and tremble, the eye does not.
const FIVE=(()=>{
 const HIT=5706,A=5640,B=5776,g5=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*t*(t*(t*6-15)+10);},hump=(a,b,c,d,x)=>g5(a,b,x)*(1-g5(c,d,x)),bell=(c,w,x)=>exp(-(((x-c)/w)**2)),n_=V.norm,DEG=PI/180;
 // a blow that rises within w pictures and dies away: 0 before t=0, 1 at t=w
 const blow=(t,w)=>t<=0?0:t/w*exp(1-t/w);
 // rows [picture, values...]: smooth through all of them, resting at both ends
 const key=(K,p)=>spline(K,p);

 // ================= the ways of the eye and of her =================
 // the eye: place, and the point it looks at
 const EYE=[[5660,1.05,1.95,.45,-.50,1.12,-2.60],[5690,.80,1.78,-.24,-.62,1.08,-2.60],[5706,.69,1.71,-.52,-.56,1.10,-2.60],[5720,.74,1.78,-.34,-.62,1.18,-2.60],[5736,.80,1.86,.20,-.55,1.42,-2.6],[5750,.8,1.9,.8,-.4,1.6,-2.6]];
 const eyeW=p=>g5(5644,5690,p)*(1-g5(5716,5764,p));
 // she: the place of the broom under her, heading (right +), nose up, bank (right +), degrees
 const HER=[[5655,-.55,2.10,-.90,6,-6,-4],[5670,-1.15,1.40,-1.80,8,-8,-10],[5684,-1.33,.98,-2.40,5,-3,2],[5696,-1.24,.84,-2.53,2,0,12],[5706,-1.11,.83,-2.57,1,0,17],[5714,-1.15,.85,-2.58,0,2,10],[5724,-1.34,.98,-2.54,-3,8,-8],[5736,-1.40,1.22,-2.30,-2,13,-14],[5750,-1.1,1.60,-1.9,3,12,-6]];
 const herW=p=>g5(5642,5684,p)*(1-g5(5722,5768,p));
 const level=c=>{const h=n_([c[8],0,c[10]]);return M.basis([h[2],0,-h[0]],[0,1,0],h,[c[12],c[13],c[14]]);};
 const turn3=m=>[...m.slice(0,12),0,0,0,1];
 // from the old place to the new one, by w: where the old one is without the climb (m0) says how far it is to go, so that the climb (m) goes on underneath
 const toward=(m,m0,T,w)=>{if(w<=0)return m;const R=M.mul(M.mul(turn3(m),M.invRigid(turn3(m0))),unquat(slerp(quat(m0),quat(T),w),[0,0,0]));for(let i=12;i<15;i++)R[i]=m[i]+w*(T[i]-m0[i]);return R;};
 const eyeAt=(L,p)=>{const k=key(EYE,p),e=k.slice(0,3),z=n_(V.sub(e,k.slice(3,6))),x=n_(V.cross([0,1,0],z));return M.mul(L,M.basis(x,V.cross(z,x),z,e));};
 const LAST=HIT+2.6;
 const herAt=(L,p)=>{const k=key(HER,p),r=blow(p-LAST+.8,3);return M.mul(L,M.mul(M.tr(k[0]-.018*r,k[1]+.006*r+.010*sin(p*.21),k[2]),M.mul(M.ry(-(k[3]-1.5*r)*DEG),M.mul(M.rx(k[4]*DEG),M.rz(-(k[5]-4*r)*DEG)))));};

 // ================= the clap =================
 // the plane in which the palms meet: from her to the driver. Seen from the eye it stands nearly on edge, so both hands can be seen
 const N=n_([.88,-.12,-.46]),MEET=[-.495,1.235,-2.60];
 // where the palms are: pushed a little towards the driver, and a little back
 const meet=p=>V.mad(V.mad(MEET,N,.034*blow(p-HIT,2.2)),[0,1,0],-.012*blow(p-HIT,2.6));
 // the level frame seen from the car, which rolls a little (five: SF.rig below)
 const inCar=c=>c&&c.five?M.mul(M.invRigid(c.five.car),c.five.L):null;
 // how far each palm still is from that place: drawn back first, then quickly and still gathering speed; held for three pictures; off again
 const gap=(p,far,t0)=>{if(p<HIT){const u=clamp((p-t0)/(HIT-t0));return far*(1-u*u*(1.35-.35*u));}if(p<=LAST)return 0;return .20*(1-exp(-(p-LAST)/3.2));};

 // ================= the driver =================
 const S_=[-.172,.660,-2.475],L1=.292,L2=.270;
 // wrist, fingers point, palm looks (car): on the wheel, up through the ring of the halo, ready
 const WRIST=[[5684,-.128,.605,-2.835,.10,.34,-.94,.92,-.30,.10],[5689,-.150,.735,-2.76,.05,.75,-.62,.75,-.10,.2],[5694,-.215,.965,-2.655,-.06,1,-.15,.1,-.05,.6],[5699,-.300,1.120,-2.600,-.02,1,-.02,-.75,.1,.45]];
 const BACK=[[5711,-.325,1.140,-2.60,-.08,1,-.05,-.70,.1,.5],[5714,-.322,1.128,-2.61,-.12,1,-.12,-.30,.12,.95],[5717,-.316,1.126,-2.62,-.28,.88,-.38,.52,.42,.74],[5721,-.308,1.140,-2.635,-.48,.38,-.79,.84,.16,-.42],[5726,-.300,1.155,-2.64,-.52,.25,-.82,.80,.05,-.55],[5732,-.300,1.140,-2.64,-.45,.30,-.82,.8,0,-.5],[5738,-.215,.970,-2.67,-.1,.8,-.5,.6,-.1,.0],[5743,-.155,.745,-2.76,.05,.62,-.7,.9,-.2,.1],[5749,-.128,.605,-2.835,.10,.34,-.94,.92,-.30,.10]];
 const ortho=(a,b)=>{a=n_(a);return[a,n_(V.mad(b,a,-V.dot(a,b)))];};
 const AD=n_([.02,1,-.02]),AH=n_([-.10,1,-.16]);   // where the fingers point in the clap: the driver's, hers
 const wrist=(p,Q)=>{const pre=p<HIT+1,k=key(pre?WRIST:BACK,p),w=pre?g5(5694,5702,p):1-g5(LAST+.6,5713,p),pt=v=>Q?M.pt(Q,v):v,dr=v=>Q?M.dir(Q,v):v;let q=k.slice(0,3),a=k.slice(3,6),b=k.slice(6,9);
  if(w>0){const X=V.mad(meet(p),N,p<HIT?gap(p,.085,5700):gap(p)*.75),[a1,b1]=ortho(AD,V.mul(N,-1)),c=V.mad(V.mad(X,a1,-.082),b1,-.021);q=V.mix(q,pt(c),w);a=V.mix(n_(a),dr(a1),w);b=V.mix(n_(b),dr(b1),w);}
  [a,b]=ortho(a,b);const sh=p>5716&&p<5736?.010*sin((p-5718)*.9)*hump(5716,5720,5730,5736,p):0;q=[q[0],q[1]+sh,q[2]];return{p:q,a,b};};
 // fingers: 0 straight and a little apart (the clap) .. 1 closed; thumb: 0 out beside the hand, 1 laid over the closed fingers, up: held up
 const grip=p=>p<HIT+3?1-g5(5688,5697,p):p<5735?.97*g5(5710,5720,p):.97,thumb=p=>p<HIT+3?1-g5(5688,5697,p):g5(5733,5741,p),spread=p=>1-grip(p);
 // the helmet: turned to the left (degrees), up; a nod with the clap and one with the thumb
 const HEAD=[[5670,0,0],[5676,2,-1],[5686,34,10],[5698,40,14],[5706,38,13],[5712,40,15],[5726,42,20],[5736,34,14],[5748,2,0],[5760,0,0]];
 const bones=(p,Q)=>{const O=[],h=key(HEAD,p),w=wrist(p,Q),r=blow(p-HIT,3),jt=.004*sin(p*1.7)+.003*sin(p*2.9),S=[S_[0]-.026*g5(5688,5698,p)*(1-g5(5736,5748,p))+.006*r,S_[1]+.030*g5(5688,5698,p)*(1-g5(5736,5748,p))-.004*r,S_[2]];
  // 0 trunk, 1 helmet, 2 upper arm, 3 lower arm, 4 hand, 5.. fingers (three each, from the index finger on), 17, 18 thumb
  O[0]=M.tr(0,jt*.3,0);O[1]=M.mul(M.tr(0,.690+jt,-2.475),M.mul(M.ry(h[0]*DEG),M.mul(M.rx((h[1]+3*bell(5720,3,p)-3*r)*DEG),M.rz(h[0]*.10*DEG))));
  const d=V.sub(w.p,S),l=min(V.len(d),(L1+L2)*.992),u=n_(d),a=(L1*L1-L2*L2+l*l)/(2*l),k=sqrt(max(0,L1*L1-a*a)),pole=V.mix([-.25,-1,.25],[-.62,-.55,.45],g5(5688,5697,p)*(1-g5(5736,5745,p))),e=n_(V.mad(pole,u,-V.dot(pole,u))),E=V.mad(V.mad(S,u,a),e,k),W=V.mad(S,u,l),nn=n_(V.cross(u,e)),fr=(y,o)=>{y=n_(y);const z=n_(V.mad(nn,y,-V.dot(nn,y)));return M.basis(V.cross(y,z),y,z,o);};
  O[2]=fr(V.sub(E,S),S);O[3]=fr(V.sub(W,E),E);const H=O[4]=M.basis(w.a,w.b,V.cross(w.a,w.b),W),c=grip(p),t=thumb(p),s=spread(p);
  FING.forEach((f,i)=>{let m=M.mul(H,M.mul(M.tr(f.o[0],0,f.o[1]),M.mul(M.ry(-f.s*(.35+.65*s)*DEG),M.rz((c*78+4+r*-5)*DEG))));O[5+3*i]=m;m=M.mul(m,M.mul(M.tr(f.l[0],0,0),M.rz((c*92+7)*DEG)));O[6+3*i]=m;O[7+3*i]=M.mul(m,M.mul(M.tr(f.l[1],0,0),M.rz((c*58+5)*DEG)));});
  // the thumb: beside the open hand, straight up from the closed one, or laid over the fingers
  const up=c*(1-t),dir=n_(V.add(V.add(V.mul([.62,.10,-.78],1-c),V.mul([.10,.10,-1],up)),V.mul([.72,.62,-.30],c*t))),z=n_(V.mad([0,1,0],dir,-V.dot([0,1,0],dir)));let m=M.mul(H,M.basis(dir,z,V.cross(dir,z),[.022,.004,-.030]));O[17]=m;O[18]=M.mul(m,M.mul(M.tr(.042,0,0),M.rz((c*t*48-up*12+4)*DEG)));
  return O;};
 // fingers from the index finger to the little one: root (along the hand, across), length of the joints, spread, thickness
 const FING=[{o:[.092,-.0335],l:[.036,.024,.020],s:-9,r:.0122},{o:[.097,-.0112],l:[.040,.027,.021],s:-2.5,r:.0126},{o:[.094,.0112],l:[.037,.026,.020],s:4,r:.0122},{o:[.086,.0325],l:[.029,.020,.018],s:11,r:.0110}];
 // ---- the body: distances, each part with its bones. A point: place, normal, (material, shade, bone a, bone b), share of b
 // 0 suit, 1 dark front of the suit, 3 glove, 5 helmet, 6 wheel, 7 left arm with the cuff of the glove
 let mesh=null;const build=()=>{const v=[],ix=[],E=(q,r)=>p=>ell(p,q,r),Bx=(q,b,r)=>p=>rbox(p,q,b,r),C=(a,b,r,s)=>p=>cap(p,a,b,r,s);
  const part=(list,lo,hi,res,k,bone)=>{const f=p=>{let d=1e9;for(const[,s,kk]of list)d=smin(d,s(p),kk??k);return d;},m=surfaceNets(f,lo,hi,res),o=v.length/11;for(let i=0;i<m.pos.length;i+=3){const p=[m.pos[i],m.pos[i+1],m.pos[i+2]],n=[m.nrm[i],m.nrm[i+1],m.nrm[i+2]];let b=1e9,mt=0;for(const[c,s]of list){const d=s(p);if(d<b){b=d;mt=typeof c==='function'?c(p):c;}}let ao=0;for(const e of[.008,.02,.045])ao+=max(0,e-f(V.mad(p,n,e)))/e;v.push(...p,...n,mt,clamp(1-ao*.26,.25,1),...bone(p));}for(const t of m.idx)ix.push(t+o);};
  // trunk, right arm and hand on the wheel, the wheel
  part([[0,C([-.165,.625,-2.465],[.165,.625,-2.465],.072)],[1,E([0,.50,-2.52],[.20,.17,.125])],[0,C([0,.64,-2.47],[0,.71,-2.475],.062)],[0,C([.172,.645,-2.475],[.215,.500,-2.66],.055,.048),.02],[0,C([.215,.500,-2.66],[.140,.590,-2.83],.046,.038),.01],[3,C([.150,.575,-2.81],[.128,.612,-2.88],.036,.034),.008],[3,C([.120,.632,-2.915],[.138,.590,-2.935],.026),.01],
   [6,C([-.075,.655,-2.905],[.075,.655,-2.905],.015),.004],[6,C([-.128,.560,-2.935],[-.128,.640,-2.905],.016),.004],[6,C([.128,.560,-2.935],[.128,.640,-2.905],.016),.004],[6,Bx([0,.600,-2.93],[.095,.050,.020],.012),.02]],[-.27,.42,-2.98],[.29,.76,-2.33],84,.03,()=>[0,0,0]);
  // helmet; origin where it turns
  part([[5,E([0,.075,.000],[.122,.132,.142])],[5,E([0,.018,-.062],[.098,.068,.098])],[5,E([0,.060,.045],[.112,.105,.105])],[5,C([0,.150,.075],[0,.128,.150],.022,.010),.05]],[-.15,-.07,-.19],[.15,.23,.19],70,.035,()=>[1,1,0]);
  // arm: along y, the elbow at L1
  {const el=p=>[2,3,sstep(L1-.055,L1+.055,p[1])],wv=(p,a)=>.0022*sin(p[1]*95+2.2*sin(Math.atan2(p[0],p[2])*2.+a))*bell(L1,.085,p[1])+.0014*sin(p[1]*70+3*p[0]/.05)*bell(.09,.07,p[1]);
   part([[7,p=>cap(p,[0,.0,0],[0,L1,0],.060,.047)+wv(p,0)],[7,p=>cap(p,[0,L1,0],[0,L1+L2-.060,0],.047,.037)+wv(p,1)],[7,p=>cap(p,[0,L1+L2-.078,0],[0,L1+L2-.022,0],.0385,.0375),.006]],[-.08,-.08,-.08],[.08,L1+L2+.05,.08],100,.02,el);}
  // hand with its cuff: a along it, b out of the palm, e towards the little finger
  {const L=[[3,Bx([.050,-.001,0],[.049,.0165,.0435],.015)],[3,E([.034,.011,-.022],[.030,.012,.017]),.010],[3,E([.034,.010,.026],[.034,.010,.014]),.010],[3,C([-.010,0,0],[.016,0,0],.0315,.029),.016]],T=[];
   FING.forEach((f,i)=>{const s=f.s*DEG,d=[cos(s),0,sin(s)],o=[f.o[0],0,f.o[1]],J=[o,V.mad(o,d,f.l[0]),V.mad(o,d,f.l[0]+f.l[1]),V.mad(o,d,f.l[0]+f.l[1]+f.l[2]-f.r*.8)];T.push({o,d,l:f.l,i});L.push([3,C(V.mad(o,d,-.012),J[1],f.r*1.06,f.r*1.02),.006],[3,C(J[1],J[2],f.r*1.02,f.r*.97),.003],[3,C(J[2],J[3],f.r*.97,f.r*.86),.003]);});
   const td=n_([.62,.10,-.78]),to=[.022,.004,-.030],t1=V.mad(to,td,.042);L.push([3,C(to,t1,.0165,.0148),.012],[3,C(t1,V.mad(to,td,.074),.0148,.0125),.004]);
   part(L,[-.055,-.05,-.118],[.20,.05,.078],160,.006,p=>{let best=null,bd=.002;const dt=cap(p,V.mad(to,td,.012),V.mad(to,td,.074),.015,.013);
    for(const t of T){const q=V.sub(p,t.o),x=V.dot(q,t.d),e=abs(-q[0]*t.d[2]+q[2]*t.d[0]);if(x<-.012)continue;const m=e-.0118;if(!best||m<best.m)best={t,x,m};}
    if(dt<.0035&&!(best&&best.x>.0&&best.m<0)){const x=V.dot(V.sub(p,to),td);return x>.026?[17,18,sstep(.034,.050,x)]:[4,17,sstep(.0,.020,x)*sstep(.0035,-.003,dt)];}
    if(!best)return[4,4,0];const{t,x}=best,b=5+3*t.i,l0=t.l[0],l1=t.l[1];return x<l0*.5?[4,b,sstep(-.011,.011,x)]:x<l0+l1*.5?[b,b+1,sstep(l0-.009,l0+.009,x)]:[b+1,b+2,sstep(l0+l1-.008,l0+l1+.008,x)];});}
  return mesh=new Mesh(new Float32Array(v),[3,3,4,1],ix);};
 const VS_FIVE=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aA;layout(location=3)in float aW;uniform mat4 uVPo,uM,uPM,uPVPo,uB[19],uBp[19];out vec3 vP,vR,vRN,vW;flat out int vM;out vec3 vA;out vec4 vT,vC,vPC;
void main(){int a=int(aA.z+.5),b=int(aA.w+.5);// bones of the arm: the lower one is laid from the elbow on
 vec4 p=vec4(aP,1.);mat4 A=uB[a],Q=uB[b],A0=uBp[a],Q0=uBp[b];vec4 pa=vec4(aP-uO(a),1.),pb=vec4(aP-uO(b),1.);
 mat3 ra=uI(a),rb=uI(b);vec3 qa=ra*pa.xyz,qb=rb*pb.xyz;vec3 r=mix((A*vec4(qa,1.)).xyz,(Q*vec4(qb,1.)).xyz,aW),r0=mix((A0*vec4(qa,1.)).xyz,(Q0*vec4(qb,1.)).xyz,aW);vRN=normalize(mix(mat3(A)*(ra*aN),mat3(Q)*(rb*aN),aW));
 vR=r;vM=int(aA.x+.5);vA=vec3(aA.y,0.,0.);vT=vec4(aP,0.);vec4 w=uM*vec4(r,1.);vP=w.xyz;vC=uVPo*w;vPC=uPVPo*(uPM*vec4(r0,1.));gl_Position=vC;}`;
 // rest places of the bones: where each part was modelled
 const restGLSL=()=>{const o=Array.from({length:19},()=>[0,0,0]),d=Array.from({length:19},()=>null);o[3]=[0,L1,0];FING.forEach((f,i)=>{const s=f.s*DEG,q=[cos(s),0,sin(s)];let c=[f.o[0],0,f.o[1]];for(let j=0;j<3;j++){o[5+3*i+j]=c;d[5+3*i+j]=[q,[0,1,0]];c=V.mad(c,q,f.l[j]);}});
  const td=n_([.62,.10,-.78]),tz=n_(V.mad([0,1,0],td,-V.dot([0,1,0],td))),to=[.022,.004,-.030];o[17]=to;o[18]=V.mad(to,td,.042);d[17]=d[18]=[td,tz];const F=x=>x.toFixed(5),I=q=>{if(!q)return'mat3(1.)';const[x,y]=q,z=V.cross(x,y);/* transposed: rest space -> bone */return'mat3('+[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]].map(F).join(',')+')';};
  return'const vec3 RO[19]=vec3[19]('+o.map(p=>'vec3('+p.map(F).join(',')+')').join(',')+');const mat3 RI[19]=mat3[19]('+d.map(I).join(',')+');\n#define uO(i) RO[i]\n#define uI(i) RI[i]\n';};
 const FS_FIVE=()=>FS_RCAR.slice(0,FS_RCAR.indexOf('void main(){int m=vM;'))+`
void main(){int m=vM;vec3 n=normalize(vRN),v=normalize(uEyeC-vR),q=vT.xyz;if(!gl_FrontFacing)n=-n;float nv=max(dot(n,v),.03),ao=vA.x,fw=length(dFdx(q))+length(dFdy(q));gp=gm=vec3(1.);
 vec3 red=uTeam[0],al;float ro=.8,f0=.02,coat=0.,cloth=1.;const float ARMEND=${(L1+L2).toFixed(4)};
 if(m==0)al=red*.62;else if(m==1)al=vec3(.020,.021,.027);else if(m==7){// dark stripe down the outside, light band, then the cuff
  float w=max(fw,.0008),b=q.y-(ARMEND);al=mix(red*.62,vec3(.020,.021,.027),smoothstep(w,-w,abs(atan(q.z,q.x)*.045-.0)-.017));al=mix(al,vec3(.50,.49,.46),smoothstep(w,-w,abs(b+.094)-.0085));al=mix(al,vec3(.43,.425,.42),smoothstep(-w,w,b+.076));al=mix(al,vec3(.020,.021,.027),smoothstep(w,-w,abs(b+.072)-.0035));}
 else if(m==3){al=vec3(.43,.425,.42);ro=.6;float w=max(fw,.0008);/* padded back of the glove in the colour of the car, seams between the palm and it */if(q.x>-.5){float k=smoothstep(w,-w,q.y+.0068)*smoothstep(-w,w,q.x-.018)*smoothstep(w,-w,q.x-.128);al=mix(al,red*.72,k);al*=1.-.45*smoothstep(w+.0012,.0,abs(q.y+.0055))*step(.018,q.x);}}else if(m==6){al=vec3(.012);ro=.5;f0=.04;cloth=0.;}
 else{// helmet: paint of the car, a white band round it, black below; the visor is dark glass with a rim
  cloth=0.;al=red*.9;ro=.3;f0=.04;coat=1.;float w=max(fw,.0015),a=atan(q.x,-q.z),y=q.y;
  al=mix(al,vec3(.60,.58,.55),smoothstep(-w,w,.0085-abs(y-.150-.012*cos(a)))*smoothstep(-w*8.,w*8.,abs(a)-.0));al=mix(al,vec3(.014,.014,.018),smoothstep(-w,w,.018-abs(q.x))*step(.10,y));al=mix(al,vec3(.014,.014,.018),smoothstep(w,-w,y-.012+.03*cos(a)));
  float d=max(abs(y-.080)-.036+.010*smoothstep(.9,1.7,abs(a)),(abs(a)-1.52)*.12);al=mix(al,vec3(.012),smoothstep(w,-w,d-.006));float gl=smoothstep(w,-w,d);al=mix(al,vec3(.004,.005,.009),gl);ro=mix(ro,.10,gl);f0=mix(f0,.06,gl);}
 // cloth: weave and seams
 if(cloth>.5){float g=n3(q*vec3(210.,60.,210.))-.5;al*=1.+.22*g*smoothstep(.02,.004,fw)+.25*(n3(q*31.)-.5);}
 // down in the cockpit it is dark
 float deep=smoothstep(.50,.84,vR.y+.10*step(4.5,float(m))*step(float(m),5.5));ao*=mix(.10,1.,deep);
 vec3 u=n*n*step(0.,n),k=n*n*step(0.,-n),col=al*ao*(uEp[0]*u.x+uEp[1]*u.y+uEp[2]*u.z+uEm[0]*k.x+uEm[1]*k.y+uEm[2]*k.z)*.5;
 float nk=min(.30,.35*(dot(dFdx(n),dFdx(n))+dot(dFdy(n),dFdy(n)))),a=sqrt(ro*ro*ro*ro+nk),ac=sqrt(.0004+nk),sh=mix(.35,1.,ao);vec3 sp=vec3(0.),R=reflect(-v,n);
 for(int i=0;i<2;i++){vec3 p=vec3(uRow[i].xy-vR.xy,0.);float dd=dot(p,p),c=dot(p,R);vec3 d=p/sqrt(dd);col+=al*uLw*uRow[i].z*max(dot(n,d)*.9+.1*cloth,0.)*sh;
  if(coat>0.){float tz=c>0.?clamp(dd*R.z/c,-90.,90.):sign(R.z)*90.;vec3 L=normalize(p+vec3(0.,0.,tz));float nl=dot(n,L);if(nl>0.){vec3 h=normalize(L+v);float fr=pow(1.-max(dot(v,h),0.),5.);sp+=uLw*uRow[i].w*sqrt(dd/(dd+tz*tz))*nl*coat*(.04+.96*fr)*ggx(dot(n,h),sqrt(.004+nk))*.05*sh;}}}
 for(int i=0;i<uLn;i++){vec3 L=uLm[i].xyz-vR;float e=dot(L,L);L/=sqrt(e);float nl=dot(n,L)*(1.-.12*cloth)+.12*cloth;if(nl<=0.)continue;float I=uLm[i].w*400./e*sh;col+=al*uLw*I*nl;vec3 h=normalize(L+v);float nh=max(dot(n,h),0.);sp+=uLw*I*nl*smoothstep(.03,.25,nv)*(f0*min(lobe(nh,a),4.)*.25+coat*.04*ggx(nh,max(ac,.05))*.12);}
 float fr=pow(1.-nv,5.);vec3 Rw=mat3(uM)*R,pw=vec3(vP.x+uRd.x,vP.y,-vP.z);Rw.z=-Rw.z;if(coat>0.)sp+=world(pw,Rw,ro*.35+sqrt(nk)*.5)*(.05+.75*fr)*sh;
 // the edge of the cloth against the lit road
 col+=al*cloth*ao*(uHzn+uStd)*.16*pow(1.-max(nv,.2),2.);
 col=min(col+sp,vec3(16.));vec2 vel=(vC.xy/vC.w-vPC.xy/vPC.w)*.5;oC=vec4(max(col,0.),1.);oV=vec4(vel,length(uEyeO-vP),0.);}`;
 let prog=null;const driver=(it,cam,pcam,L,t,lane)=>{const p=F.p,C=CAR,inv=M.invRigid(it.m),lm=[],n=min(NLM,L.lm.length);for(let i=0;i<n;i++)lm.push(...M.pt(inv,L.lm[i]),L.lm[i][3]);while(lm.length<NLM*4)lm.push(0,1,0,0);
  prog||=new Prog('five',FS_FIVE(),VS_FIVE.replace('void main(){',restGLSL()+'void main(){'));const m=mesh||build(),f=a=>Float32Array.from(a.flat());
  prog.use({uVPo:cam.vp,uPVPo:pcam.vp,uM:it.m,uPM:it.pm||it.m,uEyeO:cam.pos,uEyeC:M.pt(inv,cam.pos),uLm:lm,uLn:n,uT:t,...L.u,...RLIV.uni(0),uRd:[lane,0,0],uNb:it.near||[0,0,0,0,0,0,0,0],uNc:it.nearC||[0,0,0,0,0,0],uB:f(bones(p,inCar(cam))),uBp:f(bones(p-.5,inCar(pcam)))});m.draw();};

 // ================= how she moves =================
 // t: what the pose is on the way to; hand: where her right hand is on its way (0 on the stick, 1 at the driver's, or hanging in the air after it)
 const off=p=>g5(5687,5698,p)*(1-g5(5719,5733,p)),after=p=>g5(LAST+.4,5718,p);
 const act=(it,P,m,L,p)=>{const w=hump(5650,5688,5716,5750,p);if(w<=0)return P;const o={...P},r=blow(p-LAST+.8,3),J=RIGDATA,lk=hump(5672,5686,5714,5730,p),ln=hump(5686,5704,5711,5726,p),wind=bell(5697,4.5,p),op=bell(5719,6,p);
  o.side=mix(P.side,.05+.30*ln-.10*wind-.07*r-.16*op,w);o.twist=mix(P.twist,.10*ln-.16*wind+.05*r,w);o.lean=mix(P.lean,.56-.05*op+.05*ln,w);o.hpitch=mix(P.hpitch??P.lean*.62,.50-.10*lk+.05*op,w);
  o.hyaw=mix(P.hyaw,.10+.80*lk,w);o.hroll=mix(P.hroll,.10*lk-.06*r,w);o.shrug=(P.shrug||0)+.02*ln;
  const h=off(p);if(h>.001){const i=M.invRigid(m),O=RIG.pose({...o,handR:null}),q=O[BONE.haR],ha=J.haR,p0=M.pt(q,J.wrR),a0=M.dir(q,ha.slice(0,3)),b0=M.dir(q,ha.slice(4,7));
   // at the driver's hand (metres of the car -> her own)
   const X=V.mad(meet(p),N,-(p<HIT?gap(p,.25,5698):gap(p))),lift=p<HIT?.05*wind:0,[a1,b1]=ortho(AH,N),c=V.mad(V.mad(V.add(X,[0,lift,0]),a1,-.060),b1,-.0125),T=M.mul(i,L);let W=M.pt(T,c),a=M.dir(T,a1),b=M.dir(T,b1);
   // after it: the open hand swings up and out beside her
   const u=after(p);if(u>0){W=V.mix(W,V.add(M.pt(O[1],J.shR),[.27,.10+.10*op,-.13]),u);a=V.mix(a,[.50,.84,.10],u);b=V.mix(b,[.62,-.22,-.75],u);}
   const k=sin(PI*h);W=V.mix(p0,W,h);W=[W[0]+.05*k,W[1]+.03*k,W[2]];[a,b]=ortho(V.mix(a0,a,h),V.mix(b0,b,h));
   // the fingers open as the hand leaves the stick, are straight in the clap and closed again when it takes hold
   const s=mix(2.7,.35,g5(.02,.42,h))-.50*hump(5698,5704,5709,5714,p);o.handR={p:W,a,b,w:h,soft:abs(s)<.02?.02:s};o.liftR=1;o.poleR=V.mix(P.poleR||[.75,-.10,.55],[.55,-.85,.35],sstep(0,.5,h));}
  return o;};
 // ---- the sparks of the clap: a small puff of gold that the wind takes along. From the palms in the plane of the clap, slower and slower, back with the air, and down
 const puff=(S,f,cc)=>{const p=F.p,o=[];if(!F.on||p<HIT||p>HIT+24)return o;const pj=(q,c)=>{const m=c.vp,w=m[3]*q[0]+m[7]*q[1]+m[11]*q[2]+m[15];return w<.3?null:[(m[0]*q[0]+m[4]*q[1]+m[8]*q[2]+m[12])/w,(m[1]*q[0]+m[5]*q[1]+m[9]*q[2]+m[13])/w,w];},L=level(S.rig(f).car),L0=level(S.rig(f-.5).car),x=n_(V.cross([0,1,0],N)),c0=S.rig(f-.5).cc;
  for(let i=0;i<70;i++){const R=q=>hash1(i*17.31+q*5.7+3.1),t0=.2+1.6*R(0),life=9+13*R(1)*R(1),at=u=>{const s=max(0,u-HIT-t0),e=TAU*R(2),v=.010+.030*R(3)*R(3),k=(1-exp(-.20*s))/.20,d=V.add(V.add(V.mul(x,cos(e)*v),[0,sin(e)*v+.004,0]),V.mul(N,(R(4)-.5)*.012)),b=meet(HIT+t0);return[b[0]+x[0]*.04*cos(e)+d[0]*k,b[1]+.05*sin(e)+d[1]*k-.00045*s*s,b[2]+x[2]*.04*cos(e)+d[2]*k+.0011*s*s+.004*s];},age=p-HIT-t0;if(age<=0||age>=life)continue;
   const a=pj(M.pt(L,at(p)),cc),b=pj(M.pt(L0,at(p-.5)),c0);if(!a||!b)continue;const dx=(a[0]-b[0])*ASP,dy=a[1]-b[1],l=Math.hypot(dx,dy),u=age/life,dot=i%2,I=(dot?2.6:2.2)*(.5+R(5))*(1-u)*(1-u*.5)*sstep(0,1,age)/(1+l*(dot?5:9)),s=(dot?.0075:.0042)*(.6+.8*R(6))*cc.F/a[2];o.push((a[0]+b[0])/2,(a[1]+b[1])/2,l*.6+s,s,Math.atan2(dy,dx),dot?4:5,0,0,I*1.0,I*.62,I*.17,0);}
  return o;};

 // ================= into the race =================
 const F={HIT,A,B,inCar,LAST,on:false,p:0,EYE,HER,HEAD,key,bones,wrist,meet,off,level,puff,open:p=>g5(5658,5678,p)};
 const clock=f=>LAP.now?5400+LAP.jOf(f):f+4753,SF=SCENES.F,rig0=SF.rig,frame0=SF.frame,item0=riderItem,feel0=RIDEFEEL.apply,draw0=RCAR.draw,sp0=LAP.sparks;
 SF.frame=function(f,t){F.p=0;F.on=false;if(JOURNEY||JX){F.want=1;}try{return frame0.call(this,f,t);}finally{F.want=0;F.on=false;F.p=0;}};
 SF.rig=function(f){const r=rig0.call(this,f);if(!F.want)return r;const p=clock(f);if(p<A||p>B)return r;if(!F.on||F.f===f){}const L=level(r.car),w=eyeW(p),c=r.cc,old=c.w,old0=c.w0||c.w;if(w>0){const T=eyeAt(L,p),n=toward(old,old0,T,w),n0=toward(old0,old0,T,w),view=M.invRigid(n);r.cc={...c,w:n,w0:n0,pos:[n[12],n[13],n[14]],view,vp:M.mul(M.mul(c.vp,c.w),view)};if(c.w.jx!==undefined)r.cc.w.jx=c.w.jx;}
  r.cc.five={p,L,car:r.car,old,old0};return r;};
 // the picture that is being drawn: known as soon as its frame asks for its place
 {const b0=SF.build;SF.build=function(f,...a){const p=clock(f);F.p=p;F.on=!!F.want&&p>=A&&p<=B;if(F.on&&!F.hook){F.hook=1;const s=RACEL.sparks;RACEL.sparks=function(S,f,cc){return F.on?s.call(this,S,f,cc).concat(puff(S,f,cc)):s.call(this,S,f,cc);};}return b0.call(this,f,...a);};}
 LAP.sparks=function(S,f,own){const a=sp0.call(this,S,f,own);return own===1&&F.on?a.concat(puff(S,f,S.rig(f).cc)):a;};
 const mine=(m,c)=>{const q=c.five;if(!q)return m;const rel=M.mul(M.invRigid(c.w),m);return toward(M.mul(q.old,rel),M.mul(q.old0,rel),herAt(q.L,q.p),herW(q.p));};
 riderItem=function(f,cam,pcam,t,extra){const it=item0(f,cam,pcam,t,extra);if(cam&&cam.five){it.m=mine(it.m,cam);it.pm=mine(it.pm,pcam);it.five=1;}return it;};
 RIDEFEEL.apply=function(it,...a){const m=it.m,pm=it.pm,q=it.five&&it.cam.five;if(!q||it.fived)return feel0.call(this,it,...a);it.fived=1;feel0.call(this,it,...a);const q0=(it.pcam&&it.pcam.five)||q,w=hump(5650,5684,5716,5750,q.p);
  if(w>0){it.m=toward(it.m,it.m,m,w);it.pm=toward(it.pm,it.pm,pm,w);}it.P=act(it,it.P,it.m,q.L,q.p);it.P0=act(it,it.P0||it.P,it.pm,q0.L,q0.p);if(it.P.handR&&!it.P0.handR)it.P0.handR=it.P.handR;};
 RCAR.draw=function(mesh_,it,cam,pcam,L,t,lane,bg){if(!F.on||it.no||mesh_!==CAR)return draw0.call(this,mesh_,it,cam,pcam,L,t,lane,bg);const o=F.open(F.p);draw0.call(this,mesh_,{...it,open:o},cam,pcam,L,t,lane,bg);if(o>0)driver(it,cam,pcam,L,t,lane);};
 // the cat turns its head to the driver, sees the clap, and looks ahead again
 CATX.five=(o,f,k)=>{if(!F.on)return;const u=hump(5684,5694,5722,5736,F.p);if(u<=0)return;o.hy=mix(o.hy,1.05,u);o.hp=mix(o.hp,.02,u);o.ex=mix(o.ex||0,.3,u);o.eR=mix(o.eR||0,-.05,u);o.eL=mix(o.eL||0,-.05,u);};
 return F;})();
