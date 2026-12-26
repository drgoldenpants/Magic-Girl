// ---------- the letter (the one flight only, film pictures 5630-5790): before she pulls up over the town she sinks to the left side of the red car, reaches over her shoulder into her backpack (39pa_satchel.js), draws out a sealed letter
// (39pb_envelope.js) and hands it to the driver at full speed. He breaks the seal with his thumb, golden sparks fly out (39pc_letter_sparks.js), go round the cockpit and after her; thumbs up, and the canopy closes ----------
// p: picture of the film (in the lap 5400 + LAP.j, after it scene picture + 4753). Everything is a pure function of p, so the pose of half a picture before (motion blur) comes from the same numbers.
// Places are metres in the frame of the red car (x right, y up, -z ahead, 0 on the road under the rear axle), kept level: the car may roll and tremble, the eye does not.
// Pictures: 5652 her hand leaves the stick, 5666 it is at the bag, 5682 the letter is out, 5706-5710 both hold it, 5724 the seal breaks, 5725 the first sparks, 5744-5752 thumbs up.
const FIVE=(()=>{
 const GIVE=5706,LET=5710,SEAL=5724,A=5628,B=5792,g5=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*t*(t*(t*6-15)+10);},hump=(a,b,c,d,x)=>g5(a,b,x)*(1-g5(c,d,x)),bell=(c,w,x)=>exp(-(((x-c)/w)**2)),n_=V.norm,DEG=PI/180;
 // a blow that rises within w pictures and dies away: 0 before t=0, 1 at t=w
 const blow=(t,w)=>t<=0?0:t/w*exp(1-t/w);
 // rows [picture, values...]: smooth through all of them, resting at both ends
 const key=(K,p)=>spline(K,p);

 // ================= the ways of the eye and of her =================
 // the eye: place, and the point it looks at
 const EYE=[[5656,.60,2.06,.05,-1.00,1.72,-2.2],[5672,.12,1.94,-.72,-1.02,1.46,-2.42],[5686,.24,1.82,-.80,-.90,1.24,-2.56],[5706,.56,1.72,-.70,-.56,1.12,-2.60],[5724,.60,1.76,-.66,-.50,1.16,-2.60],[5742,.72,1.88,-.10,-.56,1.34,-2.60],[5758,.85,2.02,.6,-.5,1.94,-2.6],[5774,.90,2.10,.9,-.5,2.42,-2.6]];
 const eyeW=p=>g5(5636,5674,p)*(1-g5(5738,5788,p));
 // she: the place of the broom under her, heading (right +), nose up, bank (right +), degrees
 const HER=[[5648,-.80,1.78,-1.20,6,-6,-4],[5660,-1.12,1.30,-1.88,7,-6,-6],[5672,-1.30,1.06,-2.30,5,-3,-2],[5686,-1.33,.92,-2.48,3,-1,2],[5696,-1.24,.86,-2.55,2,0,11],[5706,-1.12,.84,-2.58,1,0,16],[5714,-1.16,.86,-2.58,0,1,10],[5726,-1.34,.96,-2.56,-3,4,-4],[5740,-1.42,1.16,-2.44,-2,10,-10],[5756,-1.2,1.48,-2.0,3,12,-6]];
 const herW=p=>g5(5630,5668,p)*(1-g5(5732,5782,p));
 const level=c=>{const h=n_([c[8],0,c[10]]);return M.basis([h[2],0,-h[0]],[0,1,0],h,[c[12],c[13],c[14]]);};
 const turn3=m=>[...m.slice(0,12),0,0,0,1];
 // from the old place to the new one, by w: where the old one is without the climb (m0) says how far it is to go, so that the climb (m) goes on underneath
 const toward=(m,m0,T,w)=>{if(w<=0)return m;const R=M.mul(M.mul(turn3(m),M.invRigid(turn3(m0))),unquat(slerp(quat(m0),quat(T),w),[0,0,0]));for(let i=12;i<15;i++)R[i]=m[i]+w*(T[i]-m0[i]);return R;};
 const eyeAt=(L,p)=>{const k=key(EYE,p),e=k.slice(0,3),z=n_(V.sub(e,k.slice(3,6))),x=n_(V.cross([0,1,0],z));return M.mul(L,M.basis(x,V.cross(z,x),z,e));};
 const herAt=(L,p)=>{const k=key(HER,p);return M.mul(L,M.mul(M.tr(k[0],k[1]+.010*sin(p*.21),k[2]),M.mul(M.ry(-k[3]*DEG),M.mul(M.rx(k[4]*DEG),M.rz(-k[5]*DEG)))));};

 // ================= the letter between the two hands =================
 const ortho=(a,b)=>{a=n_(a);return[a,n_(V.mad(b,a,-V.dot(a,b)))];},frameOf=(y,n,o)=>{[y,n]=ortho(y,n);return M.basis(V.cross(y,n),y,n,o);};
 // where they meet: middle of the letter, its up (towards her hand), and the side with the seal, which looks at the eye
 const MEET=[-.475,1.175,-2.60],MY=[-.56,.81,-.12],MN=[.50,.21,.84];
 const meet=p=>frameOf(MY,MN,[MEET[0]+.004*sin(p*.9),MEET[1]+.006*sin(p*.55),MEET[2]+.004*sin(p*.7+1)]);
 // the letter in her hand (hand: a fingers, b palm, c = a x b): her fingers lie on the side with the seal, the thumb behind; and in his: palm behind it, fingers round its right edge, the thumb free in front of it
 const INHER=[.126,.0229,.060],TILT=[Math.cos(.1489),Math.sin(.1489)],INHIS=[.082,.0215,-.070];
 // the level frame seen from the car, which rolls a little (five: SF.rig below)
 const inCar=c=>c&&c.five?M.mul(M.invRigid(c.five.car),c.five.L):null;

 // ================= the driver =================
 const S_=[-.172,.660,-2.475],L1=.292,L2=.270;
 // wrist, fingers point, palm looks (car): on the wheel, up through the ring of the halo, ready beside the letter; with it back before the halo, thumb up, down to the wheel
 const WRIST=[[5684,-.128,.605,-2.835,.10,.34,-.94,.92,-.30,.10],[5689,-.150,.735,-2.76,.05,.75,-.62,.75,-.10,.2],[5694,-.205,.930,-2.670,-.10,1,-.25,.62,.05,.55],[5699,-.285,1.060,-2.665,-.40,.90,-.14,.55,.20,.78]];
 const BACK=[[5711,0],[5718,-.300,1.030,-2.665,-.26,.96,-.04,.58,.25,.76],[5723,-.268,.975,-2.665,-.13,.98,.04,.60,.26,.75],[5738,-.268,.980,-2.660,-.13,.98,.02,.62,.26,.73],[5743,-.305,1.105,-2.640,-.60,.22,-.77,.76,.10,.42],[5752,-.305,1.110,-2.640,-.60,.20,-.77,.76,.10,.42],[5757,-.215,.940,-2.67,-.1,.8,-.5,.8,.1,.1],[5762,-.155,.745,-2.76,.05,.62,-.7,.9,-.2,.1],[5768,-.128,.605,-2.835,.10,.34,-.94,.92,-.30,.10]];
 const hold=p=>{const F_=meet(p),y=F_.slice(4,7),n=F_.slice(8,11),x=F_.slice(0,3),c=F_.slice(12,15);return{q:V.mad(V.mad(V.mad(c,y,-INHIS[0]),n,-INHIS[1]),x,-INHIS[2]),a:y,b:n,x};};
 // the wrist: until the letter is his it goes to the place at the letter's right edge, coming from the right; then it takes the letter along
 const wrist=(p,Q)=>{const pre=p<LET+1,h=hold(p),w=pre?g5(5694,5703,p):1-g5(LET+.5,5718,p),pt=v=>Q?M.pt(Q,v):v,dr=v=>Q?M.dir(Q,v):v,k=key(pre?WRIST:BACK.slice(1),pre?p:max(p,5718));let q=k.slice(0,3),a=k.slice(3,6),b=k.slice(6,9);
  if(w>0){const g=.085*(1-g5(5698,GIVE,p)),X=V.mad(h.q,h.x,g);q=V.mix(q,pt(X),w);a=V.mix(n_(a),dr(h.a),w);b=V.mix(n_(b),dr(h.b),w);}
  [a,b]=ortho(a,b);const sh=.009*sin((p-5744)*.95)*hump(5742,5746,5750,5754,p),jolt=.006*blow(p-SEAL+1,2);return{p:[q[0],q[1]+sh-jolt,q[2]],a,b};};
 // before the thumb goes up he lets the letter slide down through his fist, so that it hangs below it
 const slide=p=>g5(5733,5742,p);
 // the letter in his hand (car)
 const inHis=(p,Q)=>{const w=wrist(p,Q),e=V.cross(w.a,w.b);return M.basis(e,w.a,w.b,V.mad(V.mad(V.mad(w.p,w.a,INHIS[0]),w.b,INHIS[1]),e,INHIS[2]+.128*slide(p)));};
 // fingers: 0 straight and a little apart .. 1 closed; round the edge of the letter they close as far as the paper lets them
 const grip=p=>p<5699?1-.86*g5(5688,5697,p):.14+.66*g5(5701,GIVE,p)-.10*hump(5732,5736,5739,5743,p)+.08*g5(5740,5745,p)+.12*g5(5760,5768,p),spread=p=>1-grip(p);
 // the thumb, shares: laid over the closed fingers (on the wheel) | beside the open hand | on the paper | at the seal | held up
 const THUMB=[[5688,1,0,0,0,0],[5697,0,1,0,0,0],[5701,0,1,0,0,0],[5706,0,0,1,0,0],[5717,0,0,1,0,0],[5722,0,0,0,1,0],[5725,0,0,0,1.25,-.1],[5728,0,0,.45,.35,.2],[5732,0,0,.8,0,.2],[5737,0,.2,.2,0,.6],[5742,0,0,0,0,1],[5755,0,0,0,0,1],[5763,1,0,0,0,0]],TDIR=[[.72,.62,-.30],[.62,.10,-.78],[.86,.46,-.22],[.66,.47,-.58],[.10,.16,-1]];
 // the helmet: turned to the left (degrees), up; a nod with the clap and one with the thumb
 const HEAD=[[5670,0,0],[5676,2,-1],[5686,34,10],[5698,40,13],[5706,38,9],[5712,34,4],[5719,24,2],[5735,22,2],[5743,38,14],[5751,40,18],[5760,20,8],[5768,0,0]];
 const bones=(p,Q)=>{const O=[],h=key(HEAD,p),w=wrist(p,Q),r=.5*blow(p-SEAL,3),jt=.004*sin(p*1.7)+.003*sin(p*2.9),S=[S_[0]-.026*g5(5688,5698,p)*(1-g5(5756,5768,p))+.006*r,S_[1]+.030*g5(5688,5698,p)*(1-g5(5756,5768,p))-.004*r,S_[2]];
  // 0 trunk, 1 helmet, 2 upper arm, 3 lower arm, 4 hand, 5.. fingers (three each, from the index finger on), 17, 18 thumb
  O[0]=M.tr(0,jt*.3,0);O[1]=M.mul(M.tr(0,.690+jt,-2.475),M.mul(M.ry(h[0]*DEG),M.mul(M.rx((h[1]+3*bell(5748,3,p)-3*r)*DEG),M.rz(h[0]*.10*DEG))));
  const d=V.sub(w.p,S),l=min(V.len(d),(L1+L2)*.992),u=n_(d),a=(L1*L1-L2*L2+l*l)/(2*l),k=sqrt(max(0,L1*L1-a*a)),pole=V.mix([-.25,-1,.25],[-.62,-.55,.45],g5(5688,5697,p)*(1-g5(5756,5765,p))),e=n_(V.mad(pole,u,-V.dot(pole,u))),E=V.mad(V.mad(S,u,a),e,k),W=V.mad(S,u,l),nn=n_(V.cross(u,e)),fr=(y,o)=>{y=n_(y);const z=n_(V.mad(nn,y,-V.dot(nn,y)));return M.basis(V.cross(y,z),y,z,o);};
  O[2]=fr(V.sub(E,S),S);O[3]=fr(V.sub(W,E),E);const H=O[4]=M.basis(w.a,w.b,V.cross(w.a,w.b),W),c=grip(p),s=spread(p),tk=key(THUMB,p);
  FING.forEach((f,i)=>{let m=M.mul(H,M.mul(M.tr(f.o[0],0,f.o[1]),M.mul(M.ry(-f.s*(.35+.65*s)*DEG),M.rz((c*78+4+r*-5)*DEG))));O[5+3*i]=m;m=M.mul(m,M.mul(M.tr(f.l[0],0,0),M.rz((c*92+7)*DEG)));O[6+3*i]=m;O[7+3*i]=M.mul(m,M.mul(M.tr(f.l[1],0,0),M.rz((c*58+5)*DEG)));});
  let dir=[0,0,0];TDIR.forEach((d,i)=>dir=V.mad(dir,n_(d),tk[i]));dir=n_(dir);const z=n_(V.mad([0,1,0],dir,-V.dot([0,1,0],dir)));let m=M.mul(H,M.basis(dir,z,V.cross(dir,z),[.022,.004,-.030]));O[17]=m;O[18]=M.mul(m,M.mul(M.tr(.042,0,0),M.rz((tk[0]*48-tk[4]*12-tk[2]*14-tk[3]*10+4)*DEG)));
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
 const FS_FIVE=()=>FS_RCAR.slice(0,FS_RCAR.indexOf('void main(){int m=vM;'))+`uniform vec4 uGo;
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
 /* the golden light out of the letter */{vec3 L=uGo.xyz-vR;float q=dot(L,L);L/=sqrt(q);float nl=dot(n,L);col+=vec3(1.,.50,.13)*uGo.w/(q+.10)*(al*.318*max(nl*.85+.15,0.)+(.02+.10*coat)*pow(max(dot(n,normalize(L+v)),0.),24.)*max(nl,0.));}
 col=min(col+sp,vec3(16.));vec2 vel=(vC.xy/vC.w-vPC.xy/vPC.w)*.5;oC=vec4(max(col,0.),1.);oV=vec4(vel,length(uEyeO-vP),0.);}`;
 let prog=null;const driver=(it,cam,pcam,L,t,lane)=>{const p=F.p,C=CAR,inv=M.invRigid(it.m),lm=[],n=min(NLM,L.lm.length);for(let i=0;i<n;i++)lm.push(...M.pt(inv,L.lm[i]),L.lm[i][3]);while(lm.length<NLM*4)lm.push(0,1,0,0);
  prog||=new Prog('five',FS_FIVE(),VS_FIVE.replace('void main(){',restGLSL()+'void main(){'));const m=mesh||build(),f=a=>Float32Array.from(a.flat());
  prog.use({uVPo:cam.vp,uPVPo:pcam.vp,uM:it.m,uPM:it.pm||it.m,uEyeO:cam.pos,uEyeC:M.pt(inv,cam.pos),uLm:lm,uLn:n,uT:t,...L.u,...RLIV.uni(0),uRd:[lane,0,0],uNb:it.near||[0,0,0,0,0,0,0,0],uNc:it.nearC||[0,0,0,0,0,0],uB:f(bones(p,inCar(cam))),uBp:f(bones(p-.5,inCar(pcam))),uGo:gold(p)});m.draw();};
 // the light of the sparks on the red car: place (car) and strength
 const gold=p=>[...LSPARK.at(p),1.15*LSPARK.light(p)];

 // ================= how she moves =================
 // her right hand on the way to the bag and back, in the space of her body (rest pose: x right, y up, z behind her): picture, wrist, fingers point, palm looks
 const REACH=[[5652,.3,.3,-.12,.1,-.6,-.75,-.5,-.6,.3],[5657,.33,.42,.06,-.25,-.1,.7,-.9,.1,-.35],[5662,.255,.485,.215,-.8,-.1,.42,-.35,-.15,-.9],[5666,.172,.452,.262,-.86,-.48,.02,-.05,.25,-.95],[5669,.165,.5,.272,-.86,-.42,-.1,-.02,.1,-1],[5672,.108,.564,.258,-.8,-.58,-.12,0,0,-1],[5676,.016,.5325,.2035,-.5,-.866,0,0,0,-1],[5678,.0225,.550,.218,-.5,-.866,0,0,0,-1],[5680,.058,.602,.247,-.48,-.876,.015,.01,0,-1],[5682,.108,.652,.262,-.46,-.885,.03,.02,0,-1],[5686,.232,.662,.215,-.22,-.96,.1,.1,-.05,-1],[5690,.335,.585,.06,.1,-.97,-.1,.05,-.1,-1],[5695,.35,.52,-.1,.45,-.85,-.25,-.2,-.1,-1]];
 // how far the lid is turned
 const LID=[[5665,0],[5668,.55],[5672,1.95],[5676,2.18],[5681,2.20],[5684,1.95],[5688,.50],[5690,.0],[5691.5,.10],[5693,0]];
 const lid=p=>p<=5665||p>=5693?0:max(0,spline(LID,p)[0]);
 // how far her fingers are bent (27y), and the thumb laid against the paper
 const FINGERS=[[5650,2.7],[5656,.6],[5662,.35],[5666,.9],[5671,1.0],[5674,.12],[5677,.30],[5709,.30],[5712,-.15],[5720,.4],[5732,2.7]],pinch=p=>hump(5673,5677,5709.5,5713,p);
 const off=p=>g5(5650,5657,p)*(1-g5(5719,5733,p)),after=p=>g5(LET+.6,5719,p);
 const act=(it,P,m,L,p)=>{const w=hump(5640,5668,5720,5756,p);if(w<=0)return P;const o={...P},J=RIGDATA,bag=hump(5652,5665,5682,5693,p),lk=hump(5684,5695,5732,5748,p),ln=hump(5690,5704,5711,5724,p),op=bell(5719,6,p);
  o.side=mix(P.side,.05-.05*bag+.27*ln-.12*op,w);o.twist=mix(P.twist,-.16*bag+.08*ln,w);o.lean=mix(P.lean,.52-.06*bag+.06*ln,w);o.hpitch=mix(P.hpitch??P.lean*.62,.46-.02*bag-.10*lk,w);
  o.hyaw=mix(P.hyaw,.10+.42*bag+.80*lk,w);o.hroll=mix(P.hroll,.10*lk+.08*bag,w);o.shrug=(P.shrug||0)+.02*ln+.012*bag;o.bag=lid(p);
  const h=off(p);if(h>.001){const i=M.invRigid(m),O=RIG.pose({...o,handR:null}),q=O[BONE.haR],ha=J.haR,T=O[1],p0=M.pt(q,J.wrR),a0=M.dir(q,ha.slice(0,3)),b0=M.dir(q,ha.slice(4,7)),k=key(REACH,p);
   let W=M.pt(T,k.slice(0,3)),a=M.dir(T,n_(k.slice(3,6))),b=M.dir(T,n_(k.slice(6,9)));
   // at the driver's hand (metres of the car -> her own): where the letter has to be
   const g=g5(5688,5703,p);if(g>0){const Q=M.mul(i,L),F_=meet(p),x=F_.slice(0,3),y=F_.slice(4,7),n=F_.slice(8,11),ah=V.mad(V.mul(y,-TILT[0]),n,TILT[1]),bh=V.mad(V.mul(y,-TILT[1]),n,-TILT[0]),c=V.mad(V.mad(V.mad(F_.slice(12,15),ah,-INHER[0]),bh,-INHER[1]),x,-INHER[2]);W=V.mix(W,M.pt(Q,c),g);a=V.mix(a,M.dir(Q,ah),g);b=V.mix(b,M.dir(Q,bh),g);}
   // after it: the open hand draws back, up and out beside her
   const u=after(p);if(u>0){W=V.mix(W,V.add(M.pt(T,J.shR),[.27,-.19+.03*op,-.02]),u);a=V.mix(a,[.62,.06,-.78],u);b=V.mix(b,[.20,-.92,-.30],u);}
   if(h<1){const e=sin(PI*h);W=V.mix(p0,W,h);W=[W[0]+.05*e,W[1]+.02*e,W[2]];a=V.mix(a0,a,h);b=V.mix(b0,b,h);}[a,b]=ortho(a,b);
   let s=key(FINGERS,p)[0];o.handR={p:W,a,b,w:h,soft:abs(s)<.02?.02:s,pinch:pinch(p)};o.liftR=1;o.poleR=V.mix(V.mix(P.poleR||[.75,-.10,.55],[.95,.55,.10],g5(5650,5660,p)),[.45,-.75,.45],g5(5686,5700,p));}
  return o;};
 // the letter in a hand of hers: wrist W, fingers a, palm b. It lies a little slanted between the straight fingers and the thumb
 const held=(W,a,b)=>{const c=V.cross(a,b),[u,v]=TILT;return M.basis(c,V.mad(V.mul(a,-u),b,-v),V.mad(V.mul(b,-u),a,v),V.mad(V.mad(V.mad(W,a,INHER[0]),b,INHER[1]),c,INHER[2]));};
 // the letter in her hand (in the world)
 const inHer=(P,m)=>{const O=RIG.pose(P),q=O[BONE.haR],ha=RIGDATA.haR,W=M.pt(q,RIGDATA.wrR),a=M.dir(q,ha.slice(0,3)),b=M.dir(q,ha.slice(4,7));return M.mul(m,held(W,a,b));};
 // in the bag, before she has it: standing a little slanted, in the space of her body
 const INBAG=(()=>{const k=[.016,.5325,.2035,-.5,-.866,0,0,0,-1],[a,b]=ortho(k.slice(3,6),k.slice(6,9));return held(k.slice(0,3),a,b);})();
 // place of the letter in the world at p. five: {L, car} of the camera of that moment
 const letterAt=(P,m,q,p)=>{if(p<5676)return M.mul(m,M.mul(RIG.pose(P)[1],INBAG));const g=g5(GIVE-2,GIVE+2,p);let X=null;if(g>0)X=M.mul(q.car,inHis(p,M.mul(M.invRigid(q.car),q.L)));if(g>=1)return X;const Y=inHer(P,m);return g>0?unquat(slerp(quat(Y),quat(X),g),[0,1,2].map(i=>mix(Y[12+i],X[12+i],g))):Y;};
 const paper=(P,m,q,p)=>({m:letterAt(P,m,q,p),p,top:p<5676?1:1-g5(GIVE,LET+1,p),side:g5(GIVE-2,GIVE+1,p),open:p<SEAL?0:.86*g5(SEAL,SEAL+7,p)+.14*sin(p*.9)*g5(SEAL+2,SEAL+8,p)*.4,crack:p<SEAL?0:g5(SEAL,SEAL+1.5,p),glow:.55*g5(5666,5676,p)+.35*g5(5714,SEAL,p)+.5*hump(SEAL,SEAL+4,5744,5760,p)});
 const shown=p=>p>5665&&p<5769;

 // where an arm is lifted high the edge of the sleeve would fray: single points of it hang on the body, their neighbours on the arm. Each point goes to the middle of those round it, and back a little, so that the sleeve keeps its width
 const SLEEVE={at(D){if(D.sleeve)return D.sleeve;const W=D.WF,I=D.S.idx,nb=new Map(),arm=i=>W[6*i+2]+W[6*i+3]+W[6*i+4]+W[6*i+5];for(let i=0;i<I.length;i+=3)for(let k=0;k<3;k++){const a=I[i+k];if(arm(a)<.30)continue;let s=nb.get(a);if(!s)nb.set(a,s=new Set());s.add(I[i+(k+1)%3]);s.add(I[i+(k+2)%3]);}
   for(const t of D.T)if(t.k!=='hem'&&t.k!=='neck')t.L.forEach((v,i)=>{if(nb.has(v))nb.set(v,new Set([t.L[(i+1)%t.L.length],t.L[(i+t.L.length-1)%t.L.length]]));});
   return D.sleeve=[...nb].map(([v,s])=>[v,[...s]]);},
  run(D,X,w){const l=this.at(D),B=new Float32Array(3*l.length);for(let r=0;r<24;r++){const k=(r&1?-.54:.52)*w;l.forEach(([v,s],i)=>{for(let c=0;c<3;c++){let m=0;for(const j of s)m+=X[3*j+c];B[3*i+c]=X[3*v+c]+k*(m/s.length-X[3*v+c]);}});l.forEach(([v],i)=>{X[3*v]=B[3*i];X[3*v+1]=B[3*i+1];X[3*v+2]=B[3*i+2];});}}};
 // the edge of each sleeve is one soft ring without points and corners; the cloth near it goes with it
 const CUFFS={at(D){if(D.cuffs)return D.cuffs;const R=D.RF;return D.cuffs=D.T.filter(t=>t.k.startsWith('cuff')).map(({L,k})=>{const near=[],b=k==='cuffL'?[2,4]:[3,5];for(let v=0;v<D.nf;v++){if(D.WF[6*v+b[0]]+D.WF[6*v+b[1]]<.3)continue;let d=.0036,q=-1;for(let i=0;i<L.length;i++){const j=3*L[i],e=(R[j]-R[3*v])**2+(R[j+1]-R[3*v+1])**2+(R[j+2]-R[3*v+2])**2;if(e<d){d=e;q=i;}}if(q>=0)near.push([v,q,sstep(.060,.0,Math.sqrt(d))]);}return{L,near};});},
  run(D,X,w){for(const{L,near}of this.at(D)){const n=L.length;let A=new Float32Array(3*n),B=new Float32Array(3*n);for(let i=0;i<n;i++)for(let c=0;c<3;c++)A[3*i+c]=X[3*L[i]+c];
   // the first waves round the ring are its form, the rest are creases
   for(let c=0;c<3;c++){const o=new Float64Array(n);for(let h=0;h<4;h++){let u=0,v=0;for(let i=0;i<n;i++){const x=A[3*i+c],t=h*i/n*TAU;u+=x*Math.cos(t);v+=x*Math.sin(t);}u*=(h?2:1)/n;v*=2/n;for(let i=0;i<n;i++){const t=h*i/n*TAU;o[i]+=u*Math.cos(t)+(h?v*Math.sin(t):0);}}for(let i=0;i<n;i++)B[3*i+c]=mix(A[3*i+c],o[i],.9);}[A,B]=[B,A];
   for(let i=0;i<n;i++)for(let c=0;c<3;c++)B[3*i+c]=A[3*i+c]-X[3*L[i]+c];
   for(const[v,q,e]of near)for(let c=0;c<3;c++){let m=0,g=0;for(let z=-4;z<=4;z++){const h=e>.98?+(z===0):1;m+=h*B[3*((q+z+n)%n)+c];g+=h;}X[3*v+c]+=w*e*m/g;}}}};
 {const own=Dress.prototype.pose;Dress.prototype.pose=function(f,O,out){own.call(this,f,O,out);const w=F.on?hump(5642,5656,5736,5764,F.p):0;if(w>0){SLEEVE.run(this,out,w);CUFFS.run(this,out,w);}};}

 // ================= into the race =================
 const F={GIVE,LET,SEAL,A,B,inCar,on:false,p:0,EYE,HER,HEAD,REACH,LID,key,bones,wrist,inHis,meet,off,level,open:p=>g5(5658,5678,p)*(1-g5(5759,5774,p))};
 const clock=f=>LAP.now?5400+LAP.jOf(f):f+4753,SF=SCENES.F,rig0=SF.rig,frame0=SF.frame,item0=riderItem,feel0=RIDEFEEL.apply,draw0=RCAR.draw,her0=drawRider,soft0=SOFTHAND.mesh;
 SF.frame=function(f,t){F.p=0;F.on=false;if(JOURNEY||JX){F.want=1;}try{return frame0.call(this,f,t);}finally{F.want=0;F.on=false;F.p=0;}};
 SF.rig=function(f){const r=rig0.call(this,f);if(!F.want)return r;const p=clock(f);if(p<A||p>B)return r;if(!F.on||F.f===f){}const L=level(r.car),w=eyeW(p),c=r.cc,old=c.w,old0=c.w0||c.w;if(w>0){const T=eyeAt(L,p),n=toward(old,old0,T,w),n0=toward(old0,old0,T,w),view=M.invRigid(n);r.cc={...c,w:n,w0:n0,pos:[n[12],n[13],n[14]],view,vp:M.mul(M.mul(c.vp,c.w),view)};if(c.w.jx!==undefined)r.cc.w.jx=c.w.jx;}
  r.cc.five={p,L,car:r.car,old,old0};return r;};
 // the picture that is being drawn: known as soon as its frame asks for its place
 {const b0=SF.build;SF.build=function(f,...a){const p=clock(f);F.p=p;F.on=!!F.want&&p>=A&&p<=B;const o=b0.call(this,f,...a);if(F.on&&o&&o.sp&&LSPARK.light(p)>0){/* the wet road shines golden beside and below the car */const r=this.rig(f),c=r.cc,at=LSPARK.at(p),e=LSPARK.light(p);
   for(const[x,z,w,k]of[[-1.15,-.1,1.9,.50],[.1,.5,2.6,.34],[-.7,-1.5,1.5,.26]]){const q=M.pt(level(r.car),[at[0]+x,.02,at[2]+z]),m=c.vp,h=m[3]*q[0]+m[7]*q[1]+m[11]*q[2]+m[15];if(h<.4)continue;const s=w*c.F/h;o.sp.push((m[0]*q[0]+m[4]*q[1]+m[8]*q[2]+m[12])/h,(m[1]*q[0]+m[5]*q[1]+m[9]*q[2]+m[13])/h,s,s*.42,0,9,0,0,k*e,k*.50*e,k*.13*e,0);}}return o;};}
 const mine=(m,c)=>{const q=c.five;if(!q)return m;const rel=M.mul(M.invRigid(c.w),m);return toward(M.mul(q.old,rel),M.mul(q.old0,rel),herAt(q.L,q.p),herW(q.p));};
 riderItem=function(f,cam,pcam,t,extra){const it=item0(f,cam,pcam,t,extra);if(cam&&cam.five){it.m=mine(it.m,cam);it.pm=mine(it.pm,pcam);it.five=1;}return it;};
 RIDEFEEL.apply=function(it,...a){const m=it.m,pm=it.pm,q=it.five&&it.cam.five;if(!q||it.fived)return feel0.call(this,it,...a);it.fived=1;feel0.call(this,it,...a);const q0=(it.pcam&&it.pcam.five)||q,w=hump(5638,5672,5730,5764,q.p);
  if(w>0){it.m=toward(it.m,it.m,m,w);it.pm=toward(it.pm,it.pm,pm,w);}it.P=act(it,it.P,it.m,q.L,q.p);it.P0=act(it,it.P0||it.P,it.pm,q0.L,q0.p);if(it.P.handR&&!it.P0.handR)it.P0.handR=it.P.handR;};
 RCAR.draw=function(mesh_,it,cam,pcam,L,t,lane,bg){if(!F.on||it.no||mesh_!==CAR)return draw0.call(this,mesh_,it,cam,pcam,L,t,lane,bg);const o=F.open(F.p),lit=gold(F.p),own=RCAR.prog;if(lit[3]>0){RCAR.prog=F.prog||=new Prog('rcargold',FS_RCARG,VS_RCAR);F.prog.use({uGo:lit});}draw0.call(this,mesh_,{...it,open:o},cam,pcam,L,t,lane,bg);if(lit[3]>0)RCAR.prog=own;if(o>0)driver(it,cam,pcam,L,t,lane);};
 // the track keeps for its ground the way along the road, not the depth: seen from close above, the road would cover the cars beside her (39d_race_harbour.js, under). While the eye is down here the ground gets its true depth
 const under0=HARB.under;HARB.under=function(cc){const w=F.on?eyeW(F.p):0;if(!(w>0))return under0.call(this,cc);const m=M.persp(cc.F,ASP,.2,4000);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.ALWAYS);gl.depthMask(true);gl.colorMask(false,false,false,false);
  fsq(F.pz||=new Prog('letterz',FS_LETZ),{uV:POST.env.tex[1],uP:[m[10],m[14]],uW:cc.w,uF:cc.F,uAsp:ASP,uK:sstep(0,.06,w)});gl.colorMask(true,true,true,true);};
 // the letter and what flies out of it, in the layer in which she and the car are
 drawRider=function(it,cam,pcam,L,t,velK){const q=F.on&&it.five&&cam.five;if(!q)return her0.call(this,it,cam,pcam,L,t,velK);const p=q.p,q0=(pcam&&pcam.five)||q,pp=q0===q?p-.5:q0.p,g=LSPARK.light(p);
  if(g>0&&L.uPt){const c=M.pt(q.L,LSPARK.at(p));L={...L,uPt:[...L.uPt.slice(0,4),...c,.05,0,0,0,0],uPtC:[...L.uPtC.slice(0,3),2.6*g,1.35*g,.36*g,0,0,0]};}
  her0.call(this,it,cam,pcam,L,t,velK);
  if(shown(p))ENVELOPE.draw(cam,pcam,L,paper(it.P,it.m,q,p),paper(it.P0,it.pm||it.m,q0,pp));
  if(p>LSPARK.T0){const Q=M.mul(M.invRigid(q.L),q.car)/* the car rolls in the level frame */;LSPARK.draw(p,{L:q.L,L0:q0.L,m:it.m,m0:it.pm||it.m,cam,pcam,from:(x,u)=>M.pt(Q,M.pt(inHis(x),[u,.050,.003])),dir:x=>{const X=inHis(x);return M.dir(Q,n_(V.add(X.slice(4,7),V.mul(X.slice(8,11),.5))));}});}};
 // her fingers and thumb on the paper: the fingers nearly straight before it, the thumb turned over behind it. No point of them may come through the paper: what would, lies flat on it
 const FLAT=[[-46,-24,-10],[-24,-19,-15],[-11,-10,-8],[-3,-3,-3]],OPP=[.75,.40];
 SOFTHAND.mesh=function(k){const g=F.on?pinch(F.p):0;if(!(g>0))return soft0.call(this,k);const S=this.S||=this.init(),kt=max(k,-.40),h=RIGDATA.haR,W=RIGDATA.wrR,r=rad(1),pl=a=>16+.15*(a-80);S.k=-99;
  for(const v of S.L){let[a,b,c]=v.p,[x,y,z]=v.n;
   if(v.t>0){const e=v.t*sstep(20,44,v.p[0]);let t=-(27*r*mix(kt,0,g)+OPP[0]*g)*e,o=Math.cos(t),s=Math.sin(t),da=a-22,dc=c-36;a=22+da*o-dc*s;c=36+da*s+dc*o;[x,z]=[x*o-z*s,x*s+z*o];t=-OPP[1]*g*e;o=Math.cos(t);s=Math.sin(t);da=a-22;const db=b-30;a=22+da*o-db*s;b=30+da*s+db*o;[x,y]=[x*o-y*s,x*s+y*o];}
   for(let j=2;j>=0;j--){let t=0,A=0,B=0,n=0;for(let q=0;q<4;q++){const w=v.w[q],f=this.F[q];n+=w;t+=w*mix(f[2][j]*k,FLAT[q][j],g)*sstep(f[3][j]-8,f[3][j]+8,v.p[0]);A+=w*f[3][j];B+=w*this.b[q][j];}if(n<=0||!t)continue;const m=1-v.t;A/=m;B/=m;t*=r;const o=Math.cos(t),s=Math.sin(t),da=a-A,db=b-B;a=A+da*o-db*s;b=B+da*s+db*o;[x,y]=[x*o-y*s,x*s+y*o];}
   if(a>58&&g>.5){const e=(g-.5)*2*sstep(58,66,a),q=pl(a),d=v.t>.5?max(b,q+.35):min(b,q-.35);b=mix(b,d,e);}
   const i=15*v.i,D=S.D;a/=1e3;b/=1e3;c/=1e3;for(let e=0;e<3;e++){D[i+e]=W[e]+h[e]*a+h[4+e]*b+h[8+e]*c;D[i+3+e]=h[e]*x+h[4+e]*y+h[8+e]*z;}}
  gl.bindBuffer(gl.ARRAY_BUFFER,S.mesh.sk);gl.bufferSubData(gl.ARRAY_BUFFER,0,S.D);gl.bindBuffer(gl.ARRAY_BUFFER,null);return S.mesh;};
 // the cat watches the letter all the way from the bag to the driver and looks ahead again
 CATX.five=(o,f,k)=>{if(!F.on)return;const u=hump(5664,5672,5722,5736,F.p);if(u<=0)return;o.hy=mix(o.hy,mix(2.2,1.05,g5(5684,5698,F.p)),u);o.hp=mix(o.hp,.02,u);o.ex=mix(o.ex||0,.3,u);o.eR=mix(o.eR||0,-.05,u);o.eL=mix(o.eL||0,-.05,u);};
 return F;})();

// the red car while the golden light lies on it
const FS_RCARG=FS_RCAR.replace('void main(){int m=vM;','uniform vec4 uGo;\nvoid main(){int m=vM;').replace(' col=min(col,vec3(16.));col+=em;',' '+`{vec3 L=uGo.xyz-vR;float q=dot(L,L);L/=sqrt(q);float nl=dot(n,L);col+=vec3(1.,.50,.13)*uGo.w/(q+.10)*(al*.318*max(nl*.85+.15,0.)+(.015+.09*coat)*pow(max(dot(n,normalize(L+v)),0.),24.)*max(nl,0.));}`+'\n col=min(col,vec3(16.));col+=em;');

const FS_LETZ=`precision highp float;in vec2 uv;uniform sampler2D uV;uniform vec2 uP;uniform mat4 uW;uniform float uF,uAsp,uK;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float z=texture(uV,uv).z;z=z<=0.?3900.:min(z,3900.);vec3 e=uW[3].xyz,d=mat3(uW)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.);
 if(d.y<-1e-4){float t=-e.y/d.y,g=-d.z*t;if(abs(z-min(g,3900.))<.03*abs(g)+.12+t*t*3./(max(e.y,.5)*uF*540.)+3.*(1.-smoothstep(12.,20.,t)))z=mix(z,max(z,min(t,3900.)),uK);}gl_FragDepth=clamp(.5+.5*(uP.y/z-uP.x),0.,1.);oC=vec4(0.);oV=vec4(0.);}`;
