// ---------- the driver of the red car (39p_letter.js): helmet, trunk, both arms; one hand stays on the wheel, the other takes the letter ----------
//  DRIVER.draw(it, cam, pcam, L, t, lane, now, before)   now, before: what FIVE.driver(p) says: {p, a, b: wrist, fingers point, palm looks; pole: where the elbow goes, up: how far the shoulder is lifted, f: 12 bends of the fingers (index finger first, three joints each, degrees), s: spread, t: [thumb along the hand, out of the palm, across, bend], h: [helmet to the left, up, aslant, degrees]}, places in the car
const DRIVER=(()=>{
 const n_=V.norm,DEG=PI/180,ortho=(a,b)=>{a=n_(a);return[a,n_(V.mad(b,a,-V.dot(a,b)))];},bell=(c,w,x)=>exp(-(((x-c)/w)**2));
 const S_=[-.172,.660,-2.475],L1=.292,L2=.270,HS=1/* size of the glove */;
 // the arm is modelled with its elbow bent by 60 degrees, half way of all it does: so the elbow keeps its point and the crook its folds. YL, XL: along the lower arm and to its inner side, BI: the way straight through the elbow
 const FX=60*DEG,YL=[sin(FX),cos(FX),0],XL=[cos(FX),-sin(FX),0],BI=[sin(FX/2),cos(FX/2),0];
 const bones=q=>{const O=[],h=q.h,j=q.j||0,S=[S_[0]-.03*q.up,S_[1]+.045*q.up,S_[2]-.01*q.up],[a_,b_]=ortho(q.a,q.b);
  // 0 trunk, 1 helmet, 2 upper arm, 3 lower arm, 4 hand, 5.. fingers (three each, from the index finger on), 17, 18 thumb
  O[0]=M.tr(0,j*.3,0);O[1]=M.mul(M.tr(0,.690+j,-2.475),M.mul(M.ry(h[0]*DEG),M.mul(M.rx(h[1]*DEG),M.rz(h[2]*DEG))));
  const d=V.sub(q.p,S),l=min(V.len(d),(L1+L2)*.992),u=n_(d),a=(L1*L1-L2*L2+l*l)/(2*l),k=sqrt(max(0,L1*L1-a*a)),e=n_(V.mad(q.pole,u,-V.dot(q.pole,u))),E=V.mad(V.mad(S,u,a),e,k),W=V.mad(S,u,l),nn=n_(V.cross(u,e)),fr=(y,o)=>{y=n_(y);const z=n_(V.mad(nn,y,-V.dot(nn,y)));return M.basis(V.cross(y,z),y,z,o);};
  O[2]=fr(V.sub(E,S),S);O[3]=fr(V.sub(W,E),E);const H=O[4]=M.basis(V.mul(a_,HS),V.mul(b_,HS),V.mul(V.cross(a_,b_),HS),W);bones.miss=V.len(V.sub(W,q.p));
  FING.forEach((f,i)=>{let m=M.mul(H,M.mul(M.tr(f.o[0],0,f.o[1]),M.mul(M.ry(-f.s*(.35+.65*q.s)*DEG),M.rz(q.f[3*i]*DEG))));O[5+3*i]=m;m=M.mul(m,M.mul(M.tr(f.l[0],0,0),M.rz(q.f[3*i+1]*DEG)));O[6+3*i]=m;O[7+3*i]=M.mul(m,M.mul(M.tr(f.l[1],0,0),M.rz(q.f[3*i+2]*DEG)));});
  const dir=n_(q.t.slice(0,3)),z=n_(V.mad([0,1,0],dir,-V.dot([0,1,0],dir)));let m=M.mul(H,M.basis(dir,z,V.cross(dir,z),[.022,.004,-.030]));O[17]=m;O[18]=M.mul(m,M.mul(M.tr(.046,0,0),M.rz(q.t[3]*DEG)));O[19]=M.tr(...V.sub(S,S_));
  return O;};
 // fingers from the index finger to the little one: root (along the hand, across), length of the joints, spread, thickness
 const FING=[{o:[.092,-.0335],l:[.036,.024,.020],s:-9,r:.0110},{o:[.097,-.0112],l:[.040,.027,.021],s:-2.5,r:.0114},{o:[.094,.0112],l:[.037,.026,.020],s:4,r:.0110},{o:[.086,.0325],l:[.029,.020,.018],s:11,r:.0099}];
 // ---- the body: distances, each part with its bones. A point: place, normal, (material, shade, bone a, bone b), share of b
 // 0 suit, 1 dark front of the suit, 3 glove, 5 helmet, 6 wheel, 7 left arm with the cuff of the glove
 let mesh=null;const build=()=>{const v=[],ix=[],E=(q,r)=>p=>ell(p,q,r),Bx=(q,b,r)=>p=>rbox(p,q,b,r),C=(a,b,r,s)=>p=>cap(p,a,b,r,s);
  const part=(list,lo,hi,res,k,bone,dim)=>{const f=p=>{let d=1e9;for(const[,s,kk]of list)d=smin(d,s(p),kk??k);return d;},m=surfaceNets(f,lo,hi,res),o=v.length/11;for(let i=0;i<m.pos.length;i+=3){const p=[m.pos[i],m.pos[i+1],m.pos[i+2]],n=[m.nrm[i],m.nrm[i+1],m.nrm[i+2]];let b=1e9,mt=0;for(const[c,s]of list){const d=s(p);if(d<b){b=d;mt=typeof c==='function'?c(p):c;}}let ao=0;for(const e of[.008,.02,.045])ao+=max(0,e-f(V.mad(p,n,e)))/e;v.push(...p,...n,mt,clamp(1-ao*.26,.25,1)*(dim?dim(p):1),...bone(p));}for(const t of m.idx)ix.push(t+o);};
  // trunk, right arm and hand on the wheel, the wheel
  part([[0,C([-.165,.625,-2.465],[.165,.625,-2.465],.072)],[1,E([0,.50,-2.52],[.20,.17,.125])],[0,C([0,.64,-2.47],[0,.71,-2.475],.062)],[0,C([.172,.645,-2.475],[.215,.500,-2.66],.055,.048),.02],[0,C([.215,.500,-2.66],[.140,.590,-2.83],.046,.038),.01],[3,C([.150,.575,-2.81],[.128,.612,-2.88],.036,.034),.008],[3,C([.120,.632,-2.915],[.138,.590,-2.935],.026),.01],
   [6,C([-.075,.655,-2.905],[.075,.655,-2.905],.015),.004],[6,C([-.128,.560,-2.935],[-.128,.640,-2.905],.016),.004],[6,C([.128,.560,-2.935],[.128,.640,-2.905],.016),.004],[6,Bx([0,.600,-2.93],[.095,.050,.020],.012),.02]],[-.27,.42,-2.98],[.29,.76,-2.33],84,.03,()=>[0,0,0]);
  // helmet; origin where it turns
  part([[5,E([0,.075,.000],[.122,.132,.142])],[5,E([0,.018,-.062],[.098,.068,.098])],[5,E([0,.060,.045],[.112,.105,.105])],[5,C([0,.150,.075],[0,.128,.150],.022,.010),.05]],[-.15,-.07,-.19],[.15,.23,.19],70,.035,()=>[1,1,0]);
  // arm: along y, the elbow at L1
  {const E0=[0,L1,0],lo=(p)=>{const e=V.sub(p,E0);return[V.dot(e,XL),V.dot(e,YL),p[2]];},on=(x,y,z)=>V.add(E0,V.add(V.mad(V.mul(XL,x),YL,y),[0,0,z])),el=p=>[2,3,sstep(-.050,.050,V.dot(V.sub(p,E0),BI))],
    // folds of the overall: a fan out of the crook, rings pushed together above the elbow and before the cuff, long slack ones below the shoulder; over the point of the elbow the cloth is tight
    ruck=p=>{const q=lo(p),up=V.dot(V.sub(p,E0),BI)<0,x=p[0]-.034,y=p[1]-(L1-.020),r=Math.hypot(x,y),a=Math.atan2(y*BI[1]+x*BI[0],x*BI[1]-y*BI[0]),A=up?Math.atan2(p[2],p[0]):Math.atan2(p[2],q[0]),t=up?p[1]:q[1],in_=.5+.5*cos(A);
     return .0070*sin(a*6.5+1.1*sin(p[2]*55)+.6)*exp(-(((r-.034)/.034)**2))*in_+(up?.0048*sin(t*108+1.7*sin(A*1.+.7)+1.2*sin(A*2.))*bell(.205,.050,t)*(.35+.65*in_)+.0044*sin(t*62+2.1*A+.8)*bell(.085,.055,t):.0044*sin(t*112+1.6*sin(A+2.)+.9*sin(2.*A+1.))*bell(.165,.045,t)+.0032*sin(t*66-1.6*A)*bell(.09,.045,t));};
   const G=(g,k)=>p=>g(p)+(k??1)*ruck(p);
   part([[7,G(E([-.004,.026,0],[.080,.090,.077]))],[7,G(C([0,.03,0],[0,L1-.045,0],.0665,.0555)),.02],[7,G(E([.020,.150,0],[.051,.090,.052])),.02],[7,G(E([-.018,.135,.004],[.052,.100,.055])),.02],
    [7,G(C([-.004,L1-.040,0],[-.008,L1+.002,0],.0535,.0510)),.022],[7,G(E([-.030,L1+.013,0],[.030,.034,.032]),0),.020],[7,G(C(on(0,.010,0),on(0,L2-.070,0),.0525,.0400)),.018],[7,G(E(on(.006,.078,-.006),[.052,.074,.055])),.022],
    [7,C(on(0,L2-.082,0),on(0,L2-.024,0),.0415,.0400),.005]],[-.10,-.085,-.09],[.31,.50,.09],150,.02,el,p=>V.dot(V.sub(p,E0),YL)>L2-.085?1:clamp(1.02+72*ruck(p),.50,1.06));}
  // the shoulder of the overall: it goes up and out with the arm, its inner end stays at the neck
  part([[7,C([-.055,.668,-2.470],[-.168,.660,-2.475],.060,.069)]],[-.26,.57,-2.56],[.02,.75,-2.38],44,.02,p=>[0,19,sstep(-.055,-.150,p[0])]);
  // hand with its cuff: a along it, b out of the palm, e towards the little finger
  {const L=[[3,Bx([.050,-.001,0],[.049,.0165,.0435],.015)],[3,E([.034,.011,-.022],[.030,.012,.017]),.010],[3,E([.034,.010,.026],[.034,.010,.014]),.010],[3,C([-.010,0,0],[.016,0,0],.0315,.029),.016]],T=[];
   FING.forEach((f,i)=>{const s=f.s*DEG,d=[cos(s),0,sin(s)],o=[f.o[0],0,f.o[1]],J=[o,V.mad(o,d,f.l[0]),V.mad(o,d,f.l[0]+f.l[1]),V.mad(o,d,f.l[0]+f.l[1]+f.l[2]-f.r*.8)];T.push({o,d,l:f.l,i});L.push([3,C(V.mad(o,d,-.012),J[1],f.r*1.06,f.r*1.02),.006],[3,C(J[1],J[2],f.r*1.02,f.r*.97),.003],[3,C(J[2],J[3],f.r*.97,f.r*.86),.003]);});
   FING.forEach(f=>L.push([3,E([f.o[0]-.003,-.0075,f.o[1]],[.0135,.0105,.0100]),.005]));/* knuckles */
   const td=n_([.62,.10,-.78]),to=[.022,.004,-.030],t1=V.mad(to,td,.046);L.push([3,C(to,t1,.0165,.0148),.012],[3,C(t1,V.mad(to,td,.083),.0148,.0125),.004]);
   part(L,[-.055,-.05,-.118],[.20,.05,.078],160,.006,p=>{let best=null,bd=.002;const dt=cap(p,V.mad(to,td,.012),V.mad(to,td,.083),.015,.013);
    for(const t of T){const q=V.sub(p,t.o),x=V.dot(q,t.d),e=abs(-q[0]*t.d[2]+q[2]*t.d[0]);if(x<-.012)continue;const m=e-.0118;if(!best||m<best.m)best={t,x,m};}
    if(dt<.0035&&!(best&&best.x>.0&&best.m<0)){const x=V.dot(V.sub(p,to),td);return x>.026?[17,18,sstep(.038,.054,x)]:[4,17,sstep(.0,.020,x)*sstep(.0035,-.003,dt)];}
    if(!best)return[4,4,0];const{t,x}=best,b=5+3*t.i,l0=t.l[0],l1=t.l[1];return x<l0*.5?[4,b,sstep(-.011,.011,x)]:x<l0+l1*.5?[b,b+1,sstep(l0-.009,l0+.009,x)]:[b+1,b+2,sstep(l0+l1-.008,l0+l1+.008,x)];});}
  return mesh=new Mesh(new Float32Array(v),[3,3,4,1],ix);};
 const VS_FIVE=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aA;layout(location=3)in float aW;uniform mat4 uVPo,uM,uPM,uPVPo,uB[20],uBp[20];out vec3 vP,vR,vRN,vW;flat out int vM;out vec3 vA;out vec4 vT,vC,vPC;
void main(){int a=int(aA.z+.5),b=int(aA.w+.5);// bones of the arm: the lower one is laid from the elbow on
 vec4 p=vec4(aP,1.);mat4 A=uB[a],Q=uB[b],A0=uBp[a],Q0=uBp[b];vec4 pa=vec4(aP-uO(a),1.),pb=vec4(aP-uO(b),1.);
 mat3 ra=uI(a),rb=uI(b);vec3 qa=ra*pa.xyz,qb=rb*pb.xyz;vec3 r=mix((A*vec4(qa,1.)).xyz,(Q*vec4(qb,1.)).xyz,aW),r0=mix((A0*vec4(qa,1.)).xyz,(Q0*vec4(qb,1.)).xyz,aW);vRN=normalize(mix(mat3(A)*(ra*aN),mat3(Q)*(rb*aN),aW));
 vR=r;vM=int(aA.x+.5);vA=vec3(aA.y,0.,0.);vT=vec4(aP,0.);vec4 w=uM*vec4(r,1.);vP=w.xyz;vC=uVPo*w;vPC=uPVPo*(uPM*vec4(r0,1.));gl_Position=vC;}`;
 // rest places of the bones: where each part was modelled
 const restGLSL=()=>{const o=Array.from({length:20},()=>[0,0,0]),d=Array.from({length:20},()=>null);o[3]=[0,L1,0];d[3]=[XL,YL];FING.forEach((f,i)=>{const s=f.s*DEG,q=[cos(s),0,sin(s)];let c=[f.o[0],0,f.o[1]];for(let j=0;j<3;j++){o[5+3*i+j]=c;d[5+3*i+j]=[q,[0,1,0]];c=V.mad(c,q,f.l[j]);}});
  const td=n_([.62,.10,-.78]),tz=n_(V.mad([0,1,0],td,-V.dot([0,1,0],td))),to=[.022,.004,-.030];o[17]=to;o[18]=V.mad(to,td,.046);d[17]=d[18]=[td,tz];const F=x=>x.toFixed(5),I=q=>{if(!q)return'mat3(1.)';const[x,y]=q,z=V.cross(x,y);/* transposed: rest space -> bone */return'mat3('+[x[0],y[0],z[0],x[1],y[1],z[1],x[2],y[2],z[2]].map(F).join(',')+')';};
  return'const vec3 RO[20]=vec3[20]('+o.map(p=>'vec3('+p.map(F).join(',')+')').join(',')+');const mat3 RI[20]=mat3[20]('+d.map(I).join(',')+');\n#define uO(i) RO[i]\n#define uI(i) RI[i]\n';};
 const FS_FIVE=()=>FS_RCAR.slice(0,FS_RCAR.indexOf('void main(){int m=vM;'))+`void main(){int m=vM;vec3 n=normalize(vRN),v=normalize(uEyeC-vR),q=vT.xyz;if(!gl_FrontFacing)n=-n;float nv=max(dot(n,v),.03),ao=vA.x,fw=length(dFdx(q))+length(dFdy(q));gp=gm=vec3(1.);
 vec3 red=uTeam[0],al;float ro=.8,f0=.02,coat=0.,cloth=1.;const float ARMEND=${(L1+L2).toFixed(4)};
 if(m==0)al=red*.62;else if(m==1)al=vec3(.020,.021,.027);else if(m==7){// dark stripe down the outside, light band, then the cuff
  vec2 e=q.xy-vec2(0.,${L1.toFixed(4)});float k=smoothstep(-.034,.034,dot(e,vec2(${BI[0].toFixed(5)},${BI[1].toFixed(5)})))*step(-1.,q.z);vec3 a=vec3(mix(q.x,dot(e,vec2(${XL[0].toFixed(5)},${XL[1].toFixed(5)})),k),${L1.toFixed(4)}+mix(e.y,dot(e,vec2(${YL[0].toFixed(5)},${YL[1].toFixed(5)})),k),q.z);
  float w=max(fw,.0008),b=a.y-(ARMEND),sd=step(-1.,q.z);al=mix(red*.62,vec3(.020,.021,.027),sd*smoothstep(w,-w,abs(a.x+.006)-.013)*step(.02,abs(a.z)));al=mix(al,vec3(.50,.49,.46),sd*smoothstep(w,-w,abs(abs(a.x+.006)-.0165)-.0022)*step(.02,abs(a.z)));if(q.z<-1.)b=-1.;al=mix(al,vec3(.50,.49,.46),smoothstep(w,-w,abs(b+.094)-.0085));al=mix(al,vec3(.43,.425,.42),smoothstep(-w,w,b+.076));al=mix(al,vec3(.020,.021,.027),smoothstep(w,-w,abs(b+.072)-.0035));}
 else if(m==3){al=vec3(.43,.425,.42);ro=.6;float w=max(fw,.0008);/* dark padded back of the glove, seams between the palm and it */if(q.x>-.5){/* across the hand: 0 in the middle of a finger, .5 between two */float dz=max(q.x-.09,0.),zf=q.z/(1.+5.2*dz),gz=abs(fract((zf+.0447)/.0223)-.5),gr=smoothstep(.26,.5,gz)*smoothstep(.070,.094,q.x)*step(-.040,zf)*step(zf,.040);float k=smoothstep(w,-w,q.y+.0068)*smoothstep(-w,w,q.x-.018)*smoothstep(w,-w,q.x-.086+12.*q.z*q.z)*smoothstep(-.0350,-.0310,q.z)*smoothstep(.0390,.0350,q.z);al=mix(al,vec3(.034,.035,.042),k);al*=1.-.45*smoothstep(w+.0012,.0,abs(q.y+.0055))*step(.018,q.x);al*=1.-.78*gr;ao*=1.-.5*gr;}}else if(m==6){al=vec3(.012);ro=.5;f0=.04;cloth=0.;}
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
 // how the hand holds a sheet: it lies on the inner side of the four fingers, the end of the thumb on top of it.
 //  tilt: the sheet against the palm (degrees), d: how far from the knuckles, s, e: where the thumb touches (along the fingers from the knuckles, across), bend: second and third joint of the index finger; x, y: the point of the sheet under the thumb, turn: the sheet turned round it (degrees)
 //  gives {f: 12 bends, t: thumb, m: the sheet in the space of the hand}
 const hold=(tilt,d,s,e,bend,x,y,turn)=>{const c=cos(tilt*DEG),k=sin(tilt*DEG),u=[c,k,0],n=[-k,c,0],K=[.0925+n[0]*d,n[1]*d,0],f=[];
  FING.forEach((q,i)=>{const j1=bend[0]+i*3.2,j2=bend[1]+i*2;let lo=-25,hi=95;for(let r=0;r<18;r++){const a=(lo+hi)/2,A=[a,a+j1,a+j1+j2].map(v=>v*DEG),hh=g=>(q.o[0]+q.l[0]*cos(A[0])+q.l[1]*cos(A[1])+g*cos(A[2])-K[0])*n[0]+(q.l[0]*sin(A[0])+q.l[1]*sin(A[1])+g*sin(A[2])-K[1])*n[1],h=max(hh(.2*q.l[2]),hh(q.l[2]-q.r*.8)+.0006);if(h<-q.r*1.0)lo=a;else hi=a;}f.push(lo,j1,j2);});
  const at=V.mad(V.mad(K,u,s),[0,0,1],e),o=[.022,.004,-.030],T=V.sub(V.mad(at,n,.0128),o),l=V.len(T),a1=.046,a2=.0305,D=min(l,(a1+a2)*.996),h=n_(T),w=n_(V.mad(n,h,-V.dot(n,h))),ca=(a1*a1+D*D-a2*a2)/(2*a1*D),al=Math.acos(clamp(ca,-1,1)),cb=(a1*a1+a2*a2-D*D)/(2*a1*a2),dir=V.add(V.mul(h,cos(al)),V.mul(w,sin(al)));hold.miss=l-D;
  const cg=cos(turn*DEG),sg=sin(turn*DEG),X=V.add(V.mul([0,0,1],cg),V.mul(u,-sg)),Y=V.add(V.mul(u,cg),V.mul([0,0,1],sg));return{f,t:[...dir,-(PI-Math.acos(clamp(cb,-1,1)))/DEG],m:M.basis(X,Y,n,V.mad(V.mad(V.mul(at,HS),X,-x),Y,-y))};};
 let prog=null;const E={hold,bones,S:S_,L1,L2,FING};E.draw=(it,cam,pcam,L,t,lane,now,before)=>{const C=CAR,inv=M.invRigid(it.m),lm=[],n=min(NLM,L.lm.length);for(let i=0;i<n;i++)lm.push(...M.pt(inv,L.lm[i]),L.lm[i][3]);while(lm.length<NLM*4)lm.push(0,1,0,0);
  prog||=new Prog('five',FS_FIVE(),VS_FIVE.replace('void main(){',restGLSL()+'void main(){'));const m=mesh||build(),f=a=>Float32Array.from(a.flat());
  prog.use({uVPo:cam.vp,uPVPo:pcam.vp,uM:it.m,uPM:it.pm||it.m,uEyeO:cam.pos,uEyeC:M.pt(inv,cam.pos),uLm:lm,uLn:n,uT:t,...L.u,...RLIV.uni(0),uRd:[lane,0,0],uNb:it.near||[0,0,0,0,0,0,0,0],uNc:it.nearC||[0,0,0,0,0,0],uB:f(bones(now)),uBp:f(bones(before))});m.draw();};
 return E;})();
