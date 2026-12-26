// ---------- the one flight above the clouds: she skims her hands through the top of a cloud (pictures 2880-3030 of the film, clock 3480-3718) ----------
// A long bright bank of cloud lies on her course. It stands in the world of the sky (one unit of the deck is SKIM.U metres here), comes nearer from far ahead with the perspective and has a trough along her line between two soft crests.
// She sinks to it, leans to her left and lets that hand run through the crest, has both arms out for a moment, then the other side; then she rises again. The broom she holds with her knees.
// t: pictures of the film from the roll on, HSHORT.at(clock); film picture = t + 2716. Everything here is a pure function of t.
const SKIM=(()=>{
 const T0=164,T1_=316,U=.40,g5=(a,b,t)=>glide5(a,b,t),hump=(a,b,c,d,t)=>g5(a,b,t)*(1-g5(c,d,t));
 // [t]: how long each hand is out (hand leaves the stick, is there, goes back, is back)
 const LH=[209,227,251,269],RH=[241,260,287,304],DAB=277;
 const at=n=>HSHORT.at(n),on=n=>JOURNEY&&n!=null&&n>3440&&n<3745&&!(JX&&JX.peek),wL=t=>hump(...LH,t),wR=t=>hump(...RH,t);
 // height of the cloud's crest under the eye (metres): she sinks to it and leaves it again
 const EYE=[[150,1.75],[186,1.62],[204,1.25],[218,.82],[230,.60],[247,.61],[258,.66],[268,.70],[288,.72],[298,.92],[311,1.7],[326,2.8]],eye=t=>spline(EYE,t)[0];
 // way of the cloud (metres) since the beginning of the bank passed her
 let K0=null;const way=n=>(HSPD.k(n)-(K0??=HSPD.k(clockOf(211))))*SKYV*U,clockOf=t=>{let a=3300,b=3900;for(let i=0;i<40;i++){const m=(a+b)/2;if(at(m)<t)a=m;else b=m;}return a;},LEN=80;
 // the deck itself comes a little nearer too
 const sink=n=>n>3480&&n<3745?.42*hump(188,232,286,318,at(n)):0;
 // heaps of the deck that would pass between the eye and the bank are not there while it passes
 const clear=(n,l)=>{const t=at(n);if(t<T0||t>T1_)return;for(let i=l.length-1;i>=0;i--){const c=l[i];if(c.la==null||c.k==null)continue;const p=at(HSPD.n(c.k)),w=sstep(203,212,p)*(1-sstep(302,311,p))*sstep(10.5,8,Math.abs(c.la))*sstep(T0,T0+18,t);if(w>=1)l.splice(i,1);else if(w>0)c.a*=1-w;}};

 // ---- axes at her: R right of her course, up, F the way she flies; her place is given from the eye [right, up, ahead]
 const frame=n=>{const w=HSPD.way(n),F=V.norm([w[0],0,w[1]]);return{F,R:V.norm(V.cross(F,[0,1,0]))};},to=(f,cam,p)=>{const q=V.sub(p,cam.pos);return[V.dot(q,f.R),q[1],V.dot(q,f.F)];},from=(f,cam,v)=>[0,1,2].map(i=>cam.pos[i]+f.R[i]*v[0]+(i===1?v[1]:0)+f.F[i]*v[2]);
 // the course ahead bends: sideways way at s metres = a s^2 + b s^3
 const bend=(n,f)=>{const k=HSPD.k(n),p=HIGH.at(k,HSPD.dp),q=s=>{const e=HIGH.at(k+s/(SKYV*U),HSPD.dp),d=[(e[0]-p[0])*U,0,(e[1]-p[1])*U];return[V.dot(d,f.R),V.dot(d,f.F)];},[a1,s1]=q(18),[a2,s2]=q(44),x=a1/(s1*s1),y=a2/(s2*s2),b=(y-x)/(s2-s1);return[x-b*s1,b];};

 // ================= her body =================
 // the whole of her: down to the cloud, the broom level, leaning over to the side of the hand
 const LEAN=[[205,0],[228,-1],[246,-.95],[266,1],[286,.95],[307,0]],lean=t=>t<=205||t>=307?0:spline(LEAN,t)[0],low=t=>hump(200,230,288,314,t);
 const body=(m,t)=>{const w=low(t),r=lean(t);if(w<=0&&!r)return m;const c=[0,.10,.15],y=[m[1],m[5],m[9]],k=M.mul(M.tr(...c),M.mul(M.mul(M.rx(-rad(9.5)*w-rad(4)*hump(256,274,288,314,t)),M.rz(-rad(r>0?13:9)*r)),M.tr(-c[0],-c[1],-c[2]))),o=M.mul(m,k);o[13]-=.045*w-.012*w*sin(t*.23);return o;};
 const bow=(it,n)=>{if(!on(n)||it.takeoff||it.land)return;const t=at(n);if(t<=200||t>=314)return;it.m=body(it.m,t);it.pm=body(it.pm||it.m,t-.5);if(it.mr)it.mr=body(it.mr,t);};
 // small unrest of the air on hand s: slow give, quick trembling
 const give=(s,t)=>{const o=s==='L'?0:2.6;return .011*sin(t*.31+o)+.007*sin(t*.53+1.7*o+1);},trem=(s,t,k=0)=>{const o=(s==='L'?0:3.1)+k*1.9;return .6*sin(t*1.33+o)+.4*sin(t*2.17+2.3*o);};
 // her pose at t, from the one she has (P: with both hands on the stick)
 const pose=(P,t,m,cam,f)=>{const l=wL(t),r=wR(t),a=max(l,r);if(a<=0)return P;const o={...P},J=RIGDATA,e=hump(LH[0]-6,LH[1]-2,RH[2]-2,RH[3]+2,t),sd=lean(t+3),mi=M.invRigid(m);
  o.side=(P.side||0)+(sd>0?.31:.23)*sd;o.proll=(P.proll||0)+.05*sd;o.twist=(P.twist||0)*(1-e)+(-.10*sd)*e;o.lean=mix(P.lean,.80,e);o.shrug=(P.shrug||0)+.006*e;
  // she looks down along the arm to her hand, from one to the other
  o.hyaw=mix(P.hyaw||0,.50*sd,e);o.hpitch=mix(P.hpitch??P.lean*.62,.34+.05*sin(t*.09),e);o.hroll=mix(P.hroll||0,.13*sd,e);
  for(const s of'LR'){const w=s==='L'?l:r;if(w<=.002)continue;const g=s==='L'?-1:1,O=RIG.pose({...o,handL:null,handR:null}),S=to(f,cam,M.pt(m,M.pt(O[1],V.add(J['sh'+s],[0,o.shrug,0])))),y=-eye(t)+.006+give(s,t),A=s==='L'?LH:RH;
   // the wrist: as far out as the arm reaches with the elbow a little bent; it comes down on the cloud from above and leaves it upwards
   const in_=g5(A[1]-9,A[1]+1,t)*(1-g5(A[2]-2,A[2]+9,t)),wy=y+.060+.13*(1-in_),dy=wy-S[1],ds=.03+.02*sin(t*.17+g),L=.372,ou=sqrt(max(.014,L*L-dy*dy-ds*ds)),p=[S[0]+g*ou,S[1]+(L*L-dy*dy-ds*ds<.014?-sqrt(L*L-.014-ds*ds):dy),S[2]+ds];
   // where the fingers point and the palm looks: the hand follows the arm late; the air presses it back and up
   const q=g5(A[1]-14,A[1]+1,t)*(1-g5(A[2]+1,A[2]+13,t)),v=.05*trem(s,t*.8,1),dn=mix(-.86,-.40+.9*give(s,t-3)/.018*.10,q),aim=[g*mix(.45,.80,q),dn,mix(.20,-.30,q)+v*.5],pa=[-g*mix(.55,.34,q),mix(-.42,-.92,q),mix(.30,.12,q)],d=u=>M.dir(mi,[0,1,2].map(i=>f.R[i]*u[0]+(i===1?u[1]:0)+f.F[i]*u[2]));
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

 // ================= the cat =================
 // while she is over on her right it leans out on the left, looks at the cloud, dabs at it once and shakes the paw
 const cat=(o,n)=>{if(n==null||!(n>3560&&n<3720))return;const t=at(n),w=hump(DAB-15,DAB-5,DAB+13,DAB+25,t);if(w<=0)return;const hit=hump(DAB-6,DAB,DAB+3,DAB+8,t),up=hump(DAB+4,DAB+8,DAB+16,DAB+22,t),sh=sin((t-DAB-8)*TAU/3.6)*hump(DAB+6,DAB+9,DAB+14,DAB+18,t);
  o.lx=mix(o.lx,-.46-.08*hit,w);o.lz=mix(o.lz,-.05,w);o.cr=mix(o.cr,.34+.30*hit,w);o.hy=mix(o.hy,-.62-.10*hit,w);o.hp=mix(o.hp,-.42+.22*up,w);o.ex=mix(o.ex,-.25,w);o.ey=mix(o.ey,-.35,w);o.eR=mix(o.eR,-.05+.25*hit,w);o.eL=mix(o.eL,-.10+.30*hit,w);o.bl=max(o.bl||0,.7*hump(DAB,DAB+2,DAB+3,DAB+6,t));o.tx=mix(o.tx,.5*sin(t*.33),w);
  const go=max(hit,up,hump(DAB-9,DAB-3,DAB+12,DAB+20,t));o.reach=[-1,go,V.add(V.mix([-.95,-.10,-.15],[-1.00,-.62,.10],hit),V.mul([.10*sh,.42+.45*sh,.10],up))];};

 // ================= the cloud =================
 // drawn as a volume into her layer at half size: the light and cover gathered up to seven depths are kept, so that every point of her takes just the cloud that lies before it
 const CUT=[.62,.86,1.10,1.34,1.60,1.92],FS=G_CAM+`in vec2 uv;uniform sampler3D uNoise;uniform vec3 uR,uF_,uSun,uC0,uC1,uC2,uC3,uHz;uniform vec4 uG;uniform vec2 uBe;uniform vec4 uLa,uCr;uniform vec4 uP[5],uQ[5];uniform vec4 uW[16],uV[16];uniform int uNW;uniform vec4 uS0[6],uS1[6];uniform vec3 uSa,uSb;uniform float uSh;
layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;layout(location=3)out vec4 o3;layout(location=4)out vec4 o4;layout(location=5)out vec4 o5;layout(location=6)out vec4 o6;
// uG: way flown, height of the crest under the eye, length of the bank, picture | uLa: middle of the trough, crest left, crest right (right of her course) | uCr: how high the crests are, how high the heads beside
// uP: what ploughs through it: right, how far ahead, width, depth; uQ: height, rolls, spread, turn | uW: torn shreds: place, thickness; uV: width, length, turn, seed
float N(vec3 p,float l){return textureLod(uNoise,p,l).b;}float B(vec3 p,float l){return textureLod(uNoise,p,l).r;}
float nr;   // 1 close to her: there everything lies in threads along her way, for whatever stands across it would be past in one picture
float ev;   // how much of the bank there is here: it runs out in torn heads at both ends and to the sides
float top(vec2 q,float s){float S=s+uG.x,a=q.x-uLa.x,far=smoothstep(3.,9.,s),t1=N(vec3(q.x*.07,.21,S*.022),0.)-.5,t2=N(vec3(q.x*.16,.71,S*.05),0.)-.5;
 float e0=smoothstep(-1.,13.,S+16.*t1+5.*t2),e1=smoothstep(uG.z+3.,uG.z-13.,S+16.*t1+5.*t2),w1=N(vec3(.13,.37,S*.016),0.)-.5,w2=N(vec3(.63,.17,S*.016),0.)-.5,L=-3.7+5.*w1+2.6*t2,Rr=3.9+5.*w2+2.6*t2,ed=smoothstep(L-.5,L+1.7,a)*smoothstep(Rr+.5,Rr-1.7,a);ev=min(e0*e1,ed);
 float h=-.31+uCr.x*.33*exp(-pow((q.x-uLa.y)/.40,2.))+uCr.y*.33*exp(-pow((q.x-uLa.z)/.40,2.));
 // round heads beside her lane, larger further out; in it they are low
 float o=smoothstep(.75,2.1,abs(a)),b=B(vec3(q.x*.095+.3,.53,S*.052),0.)-.44,c=B(vec3(q.x*.24+.1,.27,S*.115),0.)-.45;h+=o*(uCr.z*2.3*b+.50*c*mix(.45,1.,far))+(1.-o)*(.34*b+.16*c*far)+.04*(N(vec3(q.x*.5,.9,S*.05),0.)-.5);
 return h-.9*(1.-ev)*(1.-ev);}
float fu,ro,rw,pk,rs;
// 0 in the open furrow round a hand and behind it towards the eye
float pocket(vec3 p){float k=1.;for(int i=0;i<2;i++)if(uQ[i].w<0.){vec3 h=vec3(uP[i].x,uQ[i].w+.02,uP[i].y-.07),o=p-h,m=-normalize(h);float a=clamp(dot(o,m),0.,.95);o-=m*a;k*=1.-.97*smoothstep(mix(.155,.10,a),mix(.085,.045,a),length(o))*smoothstep(-.085,-.02,o.y+a*.16);}return k;}
float dens(vec3 p,float H,float lod){float S=p.z+uG.x,h=H;fu=0.;ro=0.;rs=0.;
 // furrows
 if(p.z<2.4)for(int i=0;i<5;i++){vec4 P=uP[i],Q=uQ[i];if(P.w<=0.)continue;float b=P.y-p.z;if(b<-.10)continue;float bb=max(b,0.),w=P.z+Q.z*bb,x=(p.x-P.x-.018*sin(S*1.1+float(i))*min(bb*2.,1.))/w,on=smoothstep(-.09,.05,b)*exp(-bb*.30);h+=on*P.w*(-exp(-x*x*x*x)+.42*exp(-pow((abs(x)-1.75)/.62,2.)));fu-=on*exp(-x*x*x*x*.8)*min(1.,P.w*11.);fu+=on*.55*exp(-pow((abs(x)-1.7)/.6,2.))*min(1.,P.w*11.);
  // two rolls: the vapour turns outwards over the rims, in a spiral that winds on with the way
  if(Q.y>0.&&b>0.){float R_=w*.90,sg=x>0.?1.:-1.;vec2 d=vec2(abs(p.x-P.x)-w*1.75,p.y+uG.y-Q.x-.55*w-.012)/R_;float r=length(d);if(r<1.8){float an=atan(d.y,d.x),ph=an+4.*r+8.5*log(1.+bb*8.)-uG.w*.62+(sg>0.?0.:2.4)+2.5*(N(vec3(sg*.3,.4,bb*.8-uG.w*.05),0.)-.5),sp=.5+.5*cos(ph),n=N(vec3(d*.20+sg*.3,bb*.9-uG.w*.045),0.),v=Q.y*smoothstep(.0,.10,b)*exp(-bb*.55)*(1.-smoothstep(.55,1.45,r+(n-.5)*2.2-.35*sp));ro=max(ro,v*(.25+.75*sp));rs+=v*(sp-.45);}}}
 float u=h-(p.y+uG.y);if(ev<=.0)return 0.;
 // the vapour itself
 float n;{vec3 a=vec3(p.x*.33,p.y*.33,S*.034),b=vec3(p.x*.34,p.y*.34,S*.30);float na=B(a+.2,lod)*.46+N(a*vec3(2.7,2.7,2.)+.4,lod)*.34+N(a*vec3(7.,7.,3.)+.1,lod)*.20,nb=nr<1.?B(b,lod)*.55+B(b*2.9+.37,lod)*.30+N(b*7.+.6,lod)*.15:0.;n=mix(nb,na,nr);}
 rw=u/mix(.24,.115,nr)+(n-.475)*mix(4.2,3.4,nr);float e=clamp(rw,0.,1.);e*=1.-.9*clamp(-fu*1.4-.25,0.,1.)*smoothstep(.09,-.03,u);
 // in the air round her hands it is thin, so that they are seen
 e*=pk;
 ro*=mix(.12,1.,pk);rw+=ro*2.;e=max(e,clamp(ro*1.35,0.,1.));
 return e*smoothstep(0.,.22,ev+.5*(n-.5));}
float shred(vec3 p){float e=0.;for(int i=0;i<16;i++){if(i>=uNW)break;vec4 T=uW[i];if(T.w<.01)continue;vec4 v=uV[i];vec3 o=(p-T.xyz)/vec3(v.x,v.x*.8,v.y);float q=dot(o,o);if(q>1.5)continue;float c=cos(v.z),z=sin(v.z);vec2 g=mat2(c,-z,z,c)*o.xy;g+=.5*vec2(g.y,-g.x)*q;float f=N(vec3(g*.30,o.z*.13)+v.w,0.)*.55+N(vec3(g*.95,o.z*.36)+v.w,0.)*.45;e=max(e,T.w*smoothstep(.12,.50,(1.-q*.8)*.44+(f-.5)*4.6-.10));}return e;}
// her shadow: bars across the light
float shade(vec3 w){vec2 p=vec2(dot(w,uSa),dot(w,uSb));float z=dot(w,uSun),k=1.;for(int i=0;i<6;i++){vec4 a=uS0[i],b=uS1[i];if(a.w<=0.)continue;vec2 d=b.xy-a.xy,q=p-a.xy;float t=clamp(dot(q,d)/max(dot(d,d),1e-5),0.,1.),up=mix(a.z,b.z,t)-z;if(up<.0)continue;float r=mix(a.w,b.w,t),so=.035+.10*up;k*=1.-smoothstep(r+so,max(r-so,0.),length(q-d*t))*smoothstep(3.6,1.2,up);}return k;}
void main(){vec3 d=camRay(uv);vec3 r=vec3(dot(d,uR),d.y,dot(d,uF_));float cz=dot(d,-vec3(uCamM[2]));o0=o1=o2=o3=o4=o5=o6=vec4(0.);
 float hi=.45+.75*uCr.z-uG.y,lo=-1.75-uG.y,t0=.30,t1=62.;if(hi<0.){if(r.y>=-.002)discard;t0=max(t0,hi/r.y);}if(r.y<0.)t1=min(t1,lo/r.y);if(t0>=t1)discard;
 float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),t=t0+.05*j*(1.+t0*.4),T=1.;vec3 C=vec3(0.);vec4 S=vec4(0.);float pz=0.;int kk=0;vec3 su=vec3(dot(uSun,uR),uSun.y,dot(uSun,uF_));float mu=max(dot(d,uSun),0.),fw=pow(mu,5.),pw=pow(mu,22.);
 for(int i=0;i<140;i++){vec3 q=r*t;q.x-=(uBe.x+uBe.y*max(q.z,0.))*q.z*max(q.z,0.);float s=q.z,dz=t*cz;nr=smoothstep(10.,4.,t);
  float H=top(vec2(q.x,0.),s),y=q.y+uG.y,gap=y-H,lm=s<2.6?.34:.24,st;float e=0.,z=0.;
  if(gap<lm+.12){float lod=max(0.,log2(t*.05));pk=s<2.6?pocket(q):1.;e=dens(q,H,lod);if(s<2.6&&uNW>0)z=shred(q)*mix(.10,1.,pocket(q));st=.028+.0135*t;if(t<2.6)st=fu!=0.||z>0.?.021:.034;}else st=max(.04,min((gap-lm)*.8/(abs(r.y)+.45),.20*t+.12));
  float al=1.-exp(-(e*(t<3.?24.:14.)+z*9.)*st);al*=smoothstep(.55,1.15,t)*smoothstep(62.,30.,t)*uCr.w;
  if(al>.002){float g0=fu,r0=ro,w0=rw,s0=rs,v0=ev,H2=top(vec2(q.x+su.x*.55,0.),s+su.z*.55),H3=top(vec2(q.x+su.x*1.8,0.),s+su.z*1.8);ev=v0;float e2=dens(q+su*.16,mix(H,H2,.28),0.),rl=clamp((w0-rw)*.36,-.45,.5),m=clamp((H-H2)*1.05+(H-H3)*.42,-.42,.45);
   float dp=clamp(-gap,0.,1.),l=clamp(.07+.20*smoothstep(4.,13.,t)+rl+m-.35*dp+(g0<0.?.52:.30)*g0+.26*smoothstep(-.45,.45,H)+1.5*s0,0.,1.),k=uSh>0.&&t<5.5?shade(d*t):1.;l*=mix(.30,1.,k);
   l*=1.-.80*clamp(-g0,0.,1.)*smoothstep(.03,-.09,q.y+uG.y-H);vec3 c=l<.5?mix(uC0,uC1,l*2.):mix(uC1,uC2,l*2.-1.);
   // the sun behind it: thin edges, rolls and shreds glow
   float th=(1.-smoothstep(.10,.75,e))*(1.-dp);c+=uC3*k*(.30*fw+.75*pw)*(.35*th+.9*min(r0,1.)+.8*z);c=mix(c,uC2*(1.04+.35*fw)*mix(.72,1.,k)*mix(vec3(.52,.47,.74),vec3(1.),clamp(.55+1.1*s0+z*.5,0.,1.)),min(1.,z*1.3+r0*.8)*.85);
   c=mix(c,uHz,smoothstep(14.,70.,t)*.70);C+=T*al*c;T*=1.-al;}
  for(int n=0;n<6;n++){if(kk<6&&dz>float[6](${CUT.map(v=>v.toFixed(2)).join()})[kk]){vec4 v=mix(S,vec4(C,1.-T),clamp((float[6](${CUT.map(v=>v.toFixed(2)).join()})[kk]-pz)/max(dz-pz,1e-4),0.,1.));if(kk==0)o0=v;else if(kk==1)o1=v;else if(kk==2)o2=v;else if(kk==3)o3=v;else if(kk==4)o4=v;else o5=v;kk++;}else break;}
  S=vec4(C,1.-T);pz=dz;t+=st;if(T<.012||t>t1)break;}
 vec4 v=vec4(C,1.-T);if(T<.012)v/=max(v.a,.5);if(kk<1)o0=v;if(kk<2)o1=v;if(kk<3)o2=v;if(kk<4)o3=v;if(kk<5)o4=v;if(kk<6)o5=v;o6=v;}`;
 // laid over her layer: where nothing of her stands the whole cloud, on her the part before her (uD: her depth)
 const FSL=`in vec2 uv;uniform sampler2D u0,u1,u2,u3,u4,u5,u6,uD;uniform vec2 uZN;uniform float uMe;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
vec4 so(sampler2D t){vec2 p=.5/vec2(textureSize(t,0));return .25*(texture(t,uv+p)+texture(t,uv-p)+texture(t,uv+vec2(p.x,-p.y))+texture(t,uv+vec2(-p.x,p.y)));}
void main(){oV=vec4(0.);if(uMe<.5){oC=so(u6);if(oC.a<.002)discard;return;}
 ivec2 c=ivec2(gl_FragCoord.xy),m=textureSize(uD,0)-1;float z=texelFetch(uD,c,0).r;if(z>.99999)for(int i=0;i<9;i++)z=min(z,texelFetch(uD,clamp(c+ivec2(i%3-1,i/3-1),ivec2(0),m),0).r);if(z>.99999)discard;
 float d=uZN.y/((z*2.-1.)-uZN.x),C[7]=float[7](0.,${CUT.map(v=>v.toFixed(2)).join()});vec4 a=vec4(0.),b=so(u0);int k=0;if(d>C[1]){a=b;b=so(u1);k=1;}if(d>C[2]){a=b;b=so(u2);k=2;}if(d>C[3]){a=b;b=so(u3);k=3;}if(d>C[4]){a=b;b=so(u4);k=4;}if(d>C[5]){a=b;b=so(u5);k=5;}if(d>C[6]){oC=b;return;}
 oC=mix(a,b,clamp((d-C[k])/(C[k+1]-C[k]),0.,1.));if(oC.a<.002)discard;}`;
 // drops: small stars of light on fingers and sleeve, and some that fly off
 const VSD=`#version 300 es
precision highp float;uniform mat4 uVPo;uniform vec4 uA[96];uniform float uAsp;out vec2 q;flat out float k;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec4 a=uA[gl_InstanceID],p=uVPo*vec4(a.xyz,1.);float s=floor(abs(a.w))*.0001;k=fract(abs(a.w))*1.02;p.xy+=q*s*vec2(1./uAsp,1.)*p.w;p.z-=.012*p.w*.06;gl_Position=k<.01?vec4(2.,2.,2.,1.):p;}`,
  FSD=`in vec2 q;flat in float k;uniform vec3 uC;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;void main(){float r=dot(q,q);if(r>1.)discard;float c=exp(-r*15.),x=exp(-abs(q.x)*26.)*exp(-abs(q.y)*3.4)+exp(-abs(q.y)*26.)*exp(-abs(q.x)*3.4);oC=vec4(uC*k*(c*1.5+.35*x*(1.-r)),0.);oV=vec4(0.);}`;
 const hs=(n,s)=>{const v=sin(n*127.1+s*311.7+4.7)*43758.5453;return v-floor(v);};
 const depth=()=>{const F=POST.fg,g=gl;let q=SKIM.dt;if(!q||q.w!==F.w||q.h!==F.h){if(q){g.deleteTexture(q.t);g.deleteFramebuffer(q.fb);}const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,F.w,F.h);for(const[a,b]of[[g.TEXTURE_MIN_FILTER,g.NEAREST],[g.TEXTURE_MAG_FILTER,g.NEAREST],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,a,b);const fb=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,t,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);q=SKIM.dt={t,fb,w:F.w,h:F.h};}
  g.bindFramebuffer(g.READ_FRAMEBUFFER,F.ms?F.mfb:F.fb);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,q.fb);g.blitFramebuffer(0,0,F.w,F.h,0,0,F.w,F.h,g.DEPTH_BUFFER_BIT,g.NEAREST);return q.t;};
 const draw=(it,cam,L)=>{const n=JNOW,t=at(n);if(t<T0||t>T1_||!POST.fg)return;const g=gl,f=frame(n),e=eye(t),O=RIG.pose(it.P),J=RIGDATA,X=p=>to(f,cam,M.pt(it.m,p)),hw=s=>it.P['hand'+s]?(s==='L'?wL(t):wR(t)):0;
  // where what is
  const tail=X(M.pt(O[BONE.broom],[0,-.03,1.02])),hem=X([0,-.10,.62]),lane=X([0,0,.3]),hd=s=>to(f,cam,T1.tip(it,s,.085)),P=[],Q=[],W=[],Vv=[];
  const inC=y=>sstep(.13,.02,y+e);   // how far something is in the cloud
  for(const s of'LR'){const w=hw(s);if(w<.05){P.push(0,0,1,0);Q.push(0,0,0,0);continue;}const h=hd(s),k=inC(h[1]);P.push(h[0],h[2]+.09,.058,.20*k);Q.push(0,1.0*k,.070,h[1]);
   // shreds: one torn loose every 1.6 pictures; the air behind the hand takes it along at first, then it stays back, rolls, rises, thins out and goes by the eye
   const A=s==='L'?LH:RH;for(let i=0;i<6;i++){const m=floor(t/1.6)-i,a=t-m*1.6,o=m+(s==='L'?0:500),sd=o&1?1:-1,on=hump(A[1]-4,A[1]+2,A[2]-2,A[2]+6,m*1.6),r=.030+.010*a+.022*hs(o,1);W.push(h[0]+sd*(.115+.030*a)+.05*(hs(o,2)-.5),-e+.045+.055*a*(.5+.8*hs(o,3))*exp(-a*.06),h[2]-.02-.030*a-.030*a*a,on*.85*sstep(0,1.4,a)*sstep(9.6,5,a));Vv.push(r,r*(1.9+.35*a),sd*a*.42,hs(o,4)*7);}}
  {const k=inC(tail[1]-.04);P.push(tail[0],tail[2]+.35,.13,.17*k);Q.push(0,.18*k,.07,0);const h=inC(hem[1]-.06);P.push(hem[0],hem[2],.20,.035*h);Q.push(0,0,.05,0);}
  // the paw
  const cs=RID.cat&&RID.cat.s,pw=cs&&cs.paw&&t>DAB-8&&t<DAB+22?X(cs.paw.to):null;if(pw){const k=hump(DAB-3,DAB,DAB+2,DAB+6,t);P.push(pw[0],pw[2],.030,.05*k);Q.push(0,.6*k,.05,0);for(let i=0;i<4;i++){const a=t-DAB-i*.9,sd=i&1?1:-1;W.push(pw[0]-.03*sd*a*.5-.03,-e+.05+.030*a,pw[2]-.05-.025*a*a*.7,.75*sstep(0,1.5,a)*sstep(9,4,a));Vv.push(.030+.008*a,.05+.02*a,sd*a*.4,3.1+i);}}else{P.push(0,0,1,0);Q.push(0,0,0,0);}
  const nw=W.length/4;while(W.length<64){W.push(0,0,0,0);Vv.push(1,1,0,0);}
  // her shadow
  const su=V.norm(L.uSun),sa=V.norm(V.cross([0,1,0],su)),sb=V.cross(su,sa),bar=[],bar1=[],seg=(a,b,r0,r1)=>{for(const[p,r,l]of[[a,r0,bar],[b,r1,bar1]]){const q=V.sub(M.pt(it.m,p),cam.pos);l.push(V.dot(q,sa),V.dot(q,sb),V.dot(q,su),r);}};
  seg(M.pt(O[1],[0,.12,0]),M.pt(O[3],[0,.76,0]),.13,.10);seg([0,-.02,.15],[0,-.16,.75],.15,.20);seg(M.pt(O[BONE.broom],[0,0,.40]),M.pt(O[BONE.broom],[0,0,1.2]),.06,.13);seg(M.pt(O[BONE.broom],[0,0,-.55]),M.pt(O[BONE.broom],[0,.10,.1]),.03,.05);for(const[s,i]of[['L',0],['R',1]])seg(M.pt(O[4+i],J['sh'+s]),M.pt(O[BONE['ha'+s]],J['wr'+s]),.055,.03);
  const fb=g.getParameter(g.FRAMEBUFFER_BINDING),vp=g.getParameter(g.VIEWPORT),w=POST.fg.w>>1,h=POST.fg.h>>1,R=SKIM.rt||=new RT(w,h,7,{});if(R.w!==w||R.h!==h)R.alloc(w,h);const dt=depth();
  g.disable(g.DEPTH_TEST);g.disable(g.BLEND);g.disable(g.CULL_FACE);R.bind([0,0,0,0]);const b=bend(n,f),li=wL(t),ri=wR(t);
  fsq(SKIM.pv||=new Prog('skim',FS),{...camU(cam,cam,0),uNoise:NOISE3,uR:f.R,uF_:f.F,uSun:su,uG:[way(n),e,LEN,t],uBe:b,uLa:[lane[0],CR(t)[0],CR(t)[1],0],uCr:[1,1,.42,sstep(T0,T0+20,t)*sstep(T1_-.5,T1_-6,t)],uP:P,uQ:Q,uW:W,uV:Vv,uNW:nw,uS0:bar,uS1:bar1,uSa:sa,uSb:sb,uSh:1,uC0:D(92,86,160),uC1:D(164,146,202),uC2:D(238,216,222),uC3:V.mul(D(255,232,206),.55),uHz:D(170,154,212)});
  g.bindFramebuffer(g.FRAMEBUFFER,fb);g.viewport(...vp);const v=cam.vp,ax=[cam.w[8],cam.w[9],cam.w[10]],z=d=>{const p=V.mad(cam.pos,ax,-d);return(v[2]*p[0]+v[6]*p[1]+v[10]*p[2]+v[14])/(v[3]*p[0]+v[7]*p[1]+v[11]*p[2]+v[15]);},zB=(z(1)-z(5))/(1-.2),zA=z(1)-zB;
  g.enable(g.DEPTH_TEST);g.depthMask(false);blendPre();const pl=SKIM.pl||=new Prog('skiml',FSL,`#version 300 es
precision highp float;out vec2 uv;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;uv=p*.5+.5;gl_Position=vec4(p,1.,1.);}`),tx={uD:dt,uZN:[zA,zB]};R.tex.forEach((q,i)=>tx['u'+i]=q);
  g.depthFunc(g.EQUAL);fsq(pl,{...tx,uMe:0});g.depthFunc(g.GREATER);fsq(pl,{...tx,uMe:1});g.depthFunc(g.LESS);
  drops(it,cam,O,t,f,e);g.depthMask(true);g.disable(g.BLEND);g.bindVertexArray(null);};
 // middle of the left and the right crest (right of her course): where her hands reach it
 const CRL=[[150,-.30],[212,-.36],[232,-.43],[240,-.39],[250,-.18],[264,-.04],[276,.12],[288,.02],[322,-.1]],CRR=[[150,.95],[232,.72],[252,.80],[270,.92],[280,.86],[290,.72],[322,.6]],CR=t=>[spline(CRL,t)[0],spline(CRR,t)[0]];
 const X_=(it,p)=>M.pt(it.m,p),drops=(it,cam,O,t,f,e)=>{const A=[],J=RIGDATA;for(const s of'LR'){const H=HANDS[s],h=it.P['hand'+s],B=s==='L'?LH:RH,wet=g5(B[1]-3,B[1]+6,t)*(1-g5(B[3]-4,B[3]+12,t));if(!H||!h||wet<=0)continue;const o=s==='L'?0:100,m=O[BONE['ha'+s]],L=H.L;
   for(let i=0;i<22;i++){const c=floor(t/9+hs(i+o,1)),a=(t/9+hs(i+o,1)-c),v=L[floor(hs(i+o,c*.37+2)*L.length)];if(v.p[0]<45||!v.q)continue;const q=v.i*15,D_=H.D,p=M.pt(it.m,M.pt(m,[D_[q]+D_[q+3]*.0022,D_[q+1]+D_[q+4]*.0022,D_[q+2]+D_[q+5]*.0022])),tw=.35+.65*Math.max(0,sin(t*(.5+.5*hs(i,5))+i*2.4))**2;A.push(...p,floor(46+70*hs(i+o,3)**2)+.93*wet*sstep(0,.15,a)*sstep(1,.7,a)*tw);}
   const fa=O[6+(s==='L'?0:1)],E=J['el'+s],Z=J['wr'+s];for(let i=0;i<9;i++){const u=.25+.75*hs(i+o,7),an=hs(i+o,8)*TAU,r=.045+.012*u,p0=V.mix(E,Z,u),p=M.pt(it.m,M.pt(fa,[p0[0]+cos(an)*r,p0[1]+sin(an)*r*.8,p0[2]+sin(an)*r*.4])),tw=.25+.75*Math.max(0,sin(t*(.35+.4*hs(i,6))+i*1.7))**2;A.push(...p,floor(40+44*hs(i+o,9))+.75*wet*tw);}
   // those that fly off the fingertips
   const c0=to(f,cam,T1.tip(it,s,.12));for(let i=0;i<9;i++){const k=floor(t/1.1)-i,a=t-k*1.1,z=k+o*7,on=hump(B[1]-1,B[1]+4,B[2]-3,B[2]+3,k*1.1);if(on<.02)continue;const g_=(s==='L'?-1:1);A.push(...from(f,cam,[c0[0]+(hs(z,1)-.5)*.16+g_*.012*a,-e+.03+(.030+.030*hs(z,2))*a-.0042*a*a,c0[2]-.05*a-.030*a*a]),floor(34+52*hs(z,3))+.85*on*sstep(9.5,4,a)*sstep(0,.8,a));}}
  const cs=RID.cat&&RID.cat.s;if(cs&&cs.paw&&cs.paw.s>.3&&t>DAB&&t<DAB+24){const c0=X_(it,cs.paw.to);for(let i=0;i<12;i++){const a=t-DAB-1-i*1.25;if(a<0||a>9)continue;const g_=i&1?1:-1;A.push(...from(f,cam,(q=>[q[0]+g_*(.010+.012*hs(i,31))*a-.01*a,q[1]+(.014+.012*hs(i,32))*a-.004*a*a,q[2]-.03*a-.022*a*a])(to(f,cam,c0))),floor(40+50*hs(i,33))+.85*sstep(9,4,a)*sstep(0,.8,a));}}
  const N=min(96,A.length/4);if(!N)return;while(A.length<384)A.push(0,0,0,0);A.length=384;const p=SKIM.pd||=new Prog('skimd',FSD,VSD);SKIM.va||=gl.createVertexArray();blendAdd();gl.depthFunc(gl.LEQUAL);p.use({uVPo:cam.vp,uA:A,uAsp:ASP,uC:[7,6.2,5.4]});gl.bindVertexArray(SKIM.va);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,N);gl.depthFunc(gl.LESS);};
 return{at,on,wL,wR,sink,clear,bow,cat,pose:both,hand,draw,eye,way,LH,RH,DAB,U,sleeve:n=>{const t=at(n);return[wL(t),wR(t)];}};})();
{const own=HIGH.sink;HIGH.sink=function(n,...r){return own.call(this,n,...r)+SKIM.sink(n);};}
{const own=HSPD.near;HSPD.near=function(n,o,up,L,L2){own.call(this,n,o,up,L,L2);SKIM.clear(n,L);SKIM.clear(n,L2);};}
{const own=RIDEFEEL.apply;RIDEFEEL.apply=function(it,...r){const f=it.feel;own.call(this,it,...r);if(!f&&it.feel)SKIM.bow(it,JNOW);};}
CATX.skim=(o,f,k,n)=>SKIM.cat(o,n);
{const own=drawRider;drawRider=function(it,cam,pcam,L,t,velK){own(it,cam,pcam,L,t,velK);if(SKIM.on(JNOW)&&it.kind==='rider2'&&!it.land&&!it.takeoff&&!cam.armIn&&!(typeof NORIDER!=='undefined'&&NORIDER))SKIM.draw(it,cam,riderLight(it,L));};}
