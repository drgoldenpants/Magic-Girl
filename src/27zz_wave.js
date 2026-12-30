// ---------- goodbye: she stands on the path by the house, turns round to the eye in two small steps, lifts her right arm in a curve, waves twice and a last time softly and lets the hand sink ----------
// A layer over the standing pose of the landing (27z_land_act.js). WAVE.on(it,f) is called once, when the item of the landing is ready (38z_night.js). Everything is a pure function of the picture.
// at: the picture she starts to turn (she must stand on both feet), N_: how many waves; the last one dies away softly, while the cat lifts its paw. Both belong to the way of the landing and are all that has to change with it.
// The wave runs in pictures of the leg (f); what the landing says about her is told in its other clock (NIGHTFALL.act).
// x: pictures since WAVE.at. 0 her eyes and head go first, 8 her body follows, 13-30 the right foot, 27-46 the left one; 30 the elbow lifts, forearm and hand trail behind; 60-W1 the slow waves; W1-W1+43 the arm sinks, the hand last.
const WAVE=(()=>{
 const at=9225,PER=27,W0=60,N_=2.5,clock=f=>NIGHTFALL.act(NIGHTFALL.calm(f)),W1=W0+PER*N_,g5=NIGHTFALL.g5,late=NIGHTFALL.late,flow=NIGHTFALL.flow;
 const TA=.1768,TB=.0625,tip=t=>TB*cos(t)+TA*sin(t),reach=t=>TA*cos(t)-TB*sin(t);   // the sole (27z): ankle to the tip of the toes
 // how far she has turned round to her right: body, shoulders ahead of it, head ahead of both (radians)
 const BODY=2.06,yaw=flow(f=>BODY*(.52*g5(at+7,at+32,f)+.48*g5(at+24,at+50,f)),2.5),sh=flow(f=>.34*g5(at+3,at+30,f)-.05*g5(at+142,at+180,f),2.5),hd=flow(f=>1.02*g5(at-1,at+20,f)-.24*g5(at+26,at+54,f),2);
 const total=f=>yaw(f)+sh(f)+hd(f),yawL=late(yaw,.17,.30),headL=late(total,.24,.30),upF=f=>arm(f)[0];
 // the arm: how far upper arm, forearm and hand have been lifted; every part starts and ends after the one before it
 const arm=flow(f=>{const x=f-at,k=(a,b,c,d)=>g5(a,b,x)*(1-g5(c,d,x));return[k(28,62,W1+4,W1+42),k(31,71,W1+1,W1+44),k(33,79,W1-2,W1+48),k(50,70,W1-20,W1+17)];},1.8);
 // place of the swing in the wave: starts and stops softly, the second one is the widest
 const swing=(f,d=0)=>{const x=f-at-d;return Math.sin(TAU*(x-W0)/PER+.25*Math.sin(TAU*(x-W0)/PER))*(.86+.14*Math.sin(PI*clamp((x-W0)/(W1-W0),0,1)));};
 const slerpD=(a,b,t)=>{a=V.norm(a);b=V.norm(b);const c=clamp(V.dot(a,b),-1,1),w=Math.acos(c);if(w<1e-3)return b;const s=Math.sin(w);return V.add(V.mul(a,Math.sin((1-t)*w)/s),V.mul(b,Math.sin(t*w)/s));};
 // feet: the right one opens and steps round, the left one follows. c: the middle she turns about (world)
 const STEP={R:[13,30,1.76,.013],L:[27,46,2.14,.012]};
 const foot=(s,f,c)=>{const q=NIGHTFALL.foot(s,clock(f)),[a,b,y1,h]=STEP[s],x=f-at,u=clamp((x-a)/(b-a),0,1),e=g5(0,1,u)*.6+u*u*(3-2*u)*.4;if(u<=0&&x<a-7)return q;
  // it goes in a flat curve round her to where the turn puts it; the heel rises first and comes down last
  const pre=g5(a-7,a+2,x)*(1-g5(b-7,b+5,x)),t=q.t+.30*pre,y=q.yaw+y1*e,d0=[sin(q.yaw),-cos(q.yaw)],toe=[q.p[0]+d0[0]*reach(q.t),q.p[2]+d0[1]*reach(q.t)],dx=toe[0]-c[0],dz=toe[1]-c[2],r=mix(1,s==='L'?.96:1.02,e),tx=c[0]+(dx*cos(y1*e)-dz*sin(y1*e))*r,tz=c[2]+(dx*sin(y1*e)+dz*cos(y1*e))*r,d=[sin(y),-cos(y)];
  return{p:[tx-d[0]*reach(t),NIGHTFALL.ground(tx,tz)+tip(t)+h*sin(PI*u)**1.5,tz-d[1]*reach(t)],yaw:y,t};};
 // pose and place of picture f from those of the landing
 const layer=(P0,m0,f,cam)=>{const x=f-at;if(x<=-8)return{P:P0,m:m0};const P={...P0},c0=M.pt(m0,[0,0,0]),ps=NIGHTFALL.psi(clock(f)),Y=yaw(f),k=g5(-4,34,x),[ku,kf,kh,kw]=arm(f),t=f-9000;
  // weight: over the left foot while the right one steps, over the right one while the left one follows, then she rests on the right leg and gives a little with every wave
  const wt=flowW(f),sway=.0055*kw*swing(f,5),side=[cos(ps+Y),sin(ps+Y)],br=Math.sin(t*.075)+.2*Math.sin(t*.151+.8),dip=-.012*sin(PI*clamp((x-10)/22,0,1))**2-.010*sin(PI*clamp((x-26)/22,0,1))**2-.004*g5(50,80,x);
  const m=M.mul(M.tr(c0[0]+side[0]*(wt+sway),c0[1]+dip,c0[2]+side[1]*(wt+sway)),M.mul(M.ry(-Y),(()=>{const r=m0.slice();r[12]=r[13]=r[14]=0;return r;})())),mi=M.invRigid(m);
  // the broom goes round with her, a hand's width over the ground, and is set down on its straws again
  const lag=.10*(yawL(f)-Y),lift=.040*g5(8,20,x)*(1-g5(40,54,x)),B=M.mul(M.tr(0,lift+(c0[1]-m[13])*0-dip,0),M.ry(-lag)),mv=h=>h&&({...h,p:M.pt(B,h.p),a:M.dir(B,h.a),b:M.dir(B,h.b)});
  if(P0.broomM)P.broomM=M.mul(B,P0.broomM);P.handL=mv(P0.handL);
  // back and head. When the arm is up, the spine leans a little to the other side
  P.twist=P0.twist-sh(f);P.side=mix(P0.side,.006*Math.sin(t*.041),k)-.050*ku-.010*kw*swing(f,4);P.proll=P0.proll+.030*g5(44,76,x)+.008*kw*swing(f,6);P.lean=mix(P0.lean,.015+.007*br,k)+.020*sin(PI*clamp((x-8)/40,0,1));
  P.shrug=(P0.shrug||0)+.010*ku+.0035*br;
  P.hyaw=mix(P0.hyaw,0,k)+hd(f)+.05*g5(80,120,x)*Math.sin((x-80)*.045);P.hpitch=mix(P0.hpitch,.035+.02*Math.sin(t*.027),k)-.05*sin(PI*clamp((x-2)/34,0,1))+.035*sin(PI*clamp((x-66)/26,0,1))**2-.045*g5(W1+9,W1+39,x);P.hroll=mix(P0.hroll,0,k)+.10*g5(30,66,x)+.018*kw*swing(f,8)+.055*g5(W1+16,W1+52,x);
  // ---- the right arm, joint by joint from the shoulder: directions in the frame of her chest (x right, y up, -z ahead)
  // own: from the landing's hand to hers and, once the arm hangs again, softly back
  const own=g5(27,44,x)*(1-g5(W1+26,W1+72,x));if(own>0){const J=RIGDATA,O=RIG.pose({...P,handL:null,handR:null}),T=O[1],S=M.pt(T,V.add(J.shR,[0,P.shrug,0])),l1=V.len(V.sub(J.elR,J.shR)),l2=V.len(V.sub(J.wrR,J.elR)),dn=v=>M.dir(T,v),
    H=P0.handR;
   // towards the eye, level, as seen from the hand
   let v=[0,0,-1];if(cam){v=V.sub(cam.pos,M.pt(m,V.add(S,[0,.2,0])));v=M.dir(mi,v);v[1]*=.4;v=V.norm(v);}
   const up=V.norm(V.mad([0,1,0],v,-v[1])),sd=V.cross(up,v),dir=(a,l=0)=>V.norm(V.add(V.add(V.mul(up,cos(a)),V.mul(sd,sin(a))),V.mul(v,l)));   // sd: to the right as the eye sees it
   const sw=swing(f)*kw,sl=swing(f,4.2)*kw,out=-.20;
   // up and down it goes in a curve beside her: straight towards the eye the forearm would look like a stump in the sleeve
   const back=mix(.72,1,g5(W1-40,W1-10,x)),side=(a,b,c)=>V.add(V.add(V.mul(sd,a),V.mul(up,b)),V.mul(v,c)),mw=V.norm(V.mix(dn([.62,.10,-.78]),side(-.80,-.28,.34),back)),mh=V.norm(V.mix(dn([.70,-.45,-.55]),side(-.62,-.62,.28),back));
   const e=slerpD(dn([.20,-.97,.10]),V.add(dn([.96,-.16+.05*sw,.06]),V.mul(sd,.06*sw)),ku),w=slerpD(slerpD(dn([.18,-.95,-.25]),mw,kf*kf),dir(out+.36*sw,.05),kf),hnd=slerpD(slerpD(dn([.12,-.97,-.20]),mh,min(1,kh*1.5)),dir(out*.5+.60*sl,.06-.05*abs(sl)),kh*kh*(3-2*kh)),
    palm0=dn([-.92,-.10,-.38]),palm=V.norm(V.mix(palm0,V.norm(V.add(v,V.mul(dn([0,0,-1]),.22))),g5(.15,.95,kh)));
   const p=V.add(V.add(S,V.mul(e,l1)),V.mul(w,l2));P.handR={p:V.mix(H.p,p,own),a:V.norm(V.mix(H.a,hnd,own)),b:V.norm(V.mix(H.b,palm,own)),w:1,fist:own<.35?H.fist:0,soft:mix(.95,-.90,kh*kh*(3-2*kh))};P.poleR=V.norm(V.mix(P0.poleR||[.70,-.15,.45],e,own));}
  for(const s of'LR'){const q=foot(s,f,c0),p=M.pt(mi,q.p);P['ank'+s]=M.dir(M.rz(P.proll),p);P['foot'+s]=M.mul(M.ry(ps+Y-q.yaw),M.rx(-q.t));}
  return{P,m};};
 const flowW=flow(f=>{const x=f-at;return -.022*g5(4,14,x)*(1-g5(24,34,x))+.022*g5(26,36,x)*(1-g5(44,54,x))+.016*g5(48,78,x);},2);
 // the wide sleeves. The shape worked out for the landing belongs to hanging arms; here each one is a bell of cloth that hangs from her arm wherever the arm goes: its upper side lies on the arm, the rest hangs below it,
 // it slides back to the elbow as the forearm rises and gathers in soft rings, and its opening swings a little behind the movement
 const TUBE=D=>D.wv||=(()=>{const J=RIGDATA,R=D.RF,W=D.WF,o=[];['L','R'].forEach((s,q)=>{const S=J['sh'+s],E=J['el'+s],Z=J['wr'+s],l1=V.len(V.sub(E,S)),e=V.norm(V.sub(E,S)),h=V.norm(V.sub(Z,E)),fr=a=>{const u=V.norm(V.mad([0,1,0],a,-a[1]));return[u,V.cross(a,u)];},[u1,v1]=fr(e),[u2,v2]=fr(h),i_=[],la=[],an=[],ra=[],w=[],wt_=[];
   for(let i=0;i<D.nf;i++){const wt=W[6*i+2+q]+W[6*i+4+q];if(wt<.02)continue;const p=[R[3*i],R[3*i+1],R[3*i+2]],a=V.sub(p,S),b=V.sub(p,E),t=V.dot(a,e),k=sstep(l1-.05,l1+.05,t),t2=V.dot(b,h),x=mix(t,l1+t2,k),x1=mix(V.dot(a,u1),V.dot(b,u2),k),x2=mix(V.dot(a,v1),V.dot(b,v2),k);i_.push(i);la.push(x);an.push(x1);ra.push(x2);wt_.push(wt);w.push(sstep(.10,.75,wt)*sstep(-.005,.055,x));}
   // the middle line of the sleeve as it was sewn (it hangs beside the arm, not round it); angles are measured round it
   const NB=40,hi=Math.max(...la),mid=Array.from({length:NB+1},(_,b)=>{let a=0,c=0,n=1e-9;for(let k=0;k<la.length;k++){const g=wt_[k]*Math.exp(-.5*((la[k]-b/NB*hi)/.012)**2);a+=g*an[k];c+=g*ra[k];n+=g;}return[a/n,c/n];});
   for(let k=0;k<la.length;k++){const b=clamp(la[k]/hi,0,.9999)*NB,j=floor(b),u=b-j,m=[0,1].map(c=>mix(mid[j][c],mid[j+1][c],u));an[k]=Math.atan2(ra[k]-m[1],an[k]-m[0]);}
   // the opening was cut slanting for a bent arm (35 cm on one side, 16 on the other): here it is nearly as long all round, or its short side stands open at the elbow like a hole
   {const T=D.T.find(t=>t.k==='cuff'+s),m=new Map(i_.map((v,k)=>[v,k])),c=T.L.filter(v=>m.has(v)).map(v=>m.get(v)),NA=48,en=Array.from({length:NA},(_,b)=>{let x=0,n=1e-9;for(const k of c){let d=an[k]-b/NA*TAU;d-=Math.round(d/TAU)*TAU;const g=Math.exp(-.5*(d/.12)**2);x+=g*la[k];n+=g;}return x/n;});
    for(let k=0;k<la.length;k++){const u=(an[k]/TAU-floor(an[k]/TAU))*NA,j=floor(u)%NA,e0=mix(en[j],en[(j+1)%NA],u-floor(u));const e1=mix(.335,e0,.15);la[k]=min(e1,la[k]+(e1-e0)*sstep(.15,1,la[k]/e0));}/* no point of the edge hangs out */}
   // round the shoulder: where the bell goes over into the cloth of the back, with the neighbours of every point
   const sh=(()=>{const I=D.S.idx,nb=new Map(),L=[],K=[],of=[0],to=[],near=new Map(i_.map((v,k)=>[v,la[k]])),g=q?1:-1;for(let i=0;i<I.length;i+=3)for(let c=0;c<3;c++){const a=I[i+c];let s_=nb.get(a);if(!s_)nb.set(a,s_=new Set());s_.add(I[i+(c+1)%3]);s_.add(I[i+(c+2)%3]);}
    for(let i=0;i<D.nf;i++){if(!nb.has(i)||g*R[3*i]<.045||R[3*i+1]<.30)continue;const p=[R[3*i],R[3*i+1],R[3*i+2]],l=near.has(i)?near.get(i):V.dot(V.sub(p,S),e),k=sstep(-.085,-.035,l)*sstep(.135,.080,l)*sstep(.045,.075,g*p[0]);if(k<=0)continue;L.push(i);K.push(k);for(const b of nb.get(i))to.push(b);of.push(to.length);}return{L,K,of,to,x:new Float32Array(3*L.length)};})();
   o.push({sh,e0:e,u0:u1,i:new Uint32Array(i_),la,an,w,l1,end:Math.max(...la)});});return o;})();
 // As it was sewn, the edge of each sleeve does not run round the arm everywhere: under the arm it goes 5 to 8 cm straight up along it, a slit, whose sides hung in points like torn cloth. Here is a second plan of both sleeves:
 // the edge is one even ring, and the cloth behind it follows more and more towards it. da, dl: what every point moves round the arm and along it; inn: the point behind each one of the edge, straight up the sleeve (bell: even, Dress.trims)
 const EVEN=D=>D.wve||=TUBE(D).map((B,q)=>{const n=B.i.length,at=new Map(),nb=Array.from({length:n},()=>new Set()),I=D.S.idx,turn=x=>x-Math.round(x/TAU)*TAU;B.i.forEach((v,k)=>at.set(v,k));const T=D.T.find(t=>t.k==='cuff'+'LR'[q]).L.map(v=>at.get(v)),c=T.length;
  for(let t=0;t<I.length;t+=3)for(let j=0;j<3;j++){const a=at.get(I[t+j]),b=at.get(I[t+(j+1)%3]);if(a!==undefined&&b!==undefined){nb[a].add(b);nb[b].add(a);}}
  const step=T.map((k,i)=>turn(B.an[T[(i+1)%c]]-B.an[k])),dir=Math.sign(step.reduce((a,b)=>a+b)),go=step.map(s=>max(s*dir,0)*.35+.65*TAU/c),sum=go.reduce((a,b)=>a+b),a_=[0];for(let i=1;i<c;i++)a_.push(a_[i-1]+dir*go[i-1]/sum*TAU);
  {let x=0,y=0;T.forEach((k,i)=>{const d=B.an[k]-a_[i];x+=Math.cos(d);y+=Math.sin(d);});const o=Math.atan2(y,x);for(let i=0;i<c;i++)a_[i]+=o;}
  // the edge is as long as it was in the middle, a little slanting as before
  const f=[0,0,0];T.forEach((k,i)=>{const w=go[i]/sum*B.la[k];f[0]+=w;f[1]+=1.2*w*Math.cos(a_[i]);f[2]+=1.2*w*Math.sin(a_[i]);});const E=a=>f[0]+f[1]*Math.cos(a)+f[2]*Math.sin(a);
  const da=new Float64Array(n),dl=new Float64Array(n),fix=new Uint8Array(n),rim=new Uint8Array(n);T.forEach((k,i)=>{rim[k]=fix[k]=1;da[k]=turn(a_[i]-B.an[k]);dl[k]=E(a_[i])-B.la[k];});for(let k=0;k<n;k++)if(B.la[k]<.12)fix[k]=1;
  for(let r=0;r<400;r++)for(let k=0;k<n;k++){if(fix[k])continue;let a=0,l=0;for(const b of nb[k]){a+=da[b];l+=dl[b];}da[k]+=1.6*(a/nb[k].size-da[k]);dl[k]+=1.6*(l/nb[k].size-dl[k]);}
  // nothing behind the edge reaches past it
  for(let k=0;k<n;k++){if(rim[k])continue;const e=E(B.an[k]+da[k])-.040,x=B.la[k]+dl[k]-e;if(x>0)dl[k]+=.036*(1-Math.exp(-x/.036))-x;}
  const inn=T.map((k,i)=>{let S_=new Set([k]),best=-1,s=-9;for(let h=0;h<4;h++){const N=new Set(S_);for(const a of S_)for(const b of nb[a])N.add(b);S_=N;}for(const b of S_){if(rim[b])continue;const u=B.la[k]+dl[k]-B.la[b]-dl[b],v=.07*turn(B.an[b]+da[b]-a_[i]),d=Math.hypot(u,v);if(d<.008||d>.045)continue;const g=u/d-d*4;if(g>s){s=g;best=b;}}return best<0?null:B.i[best];});
  return{da,dl,inn};});
 const swayS=late(f=>arm(f)[3]*swing(f),.30,.28);
 // They begin in the air, while the cloth of the flight still lies round both arms: in the dress worked out for the landing the arms slip out of the slanting openings and the sleeves hang beside them like wings
const SLV=[9073,9097],sleeves=(D,P,O,f,m)=>{const all=g5(SLV[0],SLV[1],f);if(all<=0)return;const g_=clock(f),v=V.mul(M.dir(M.invRigid(m),V.sub(NIGHTFALL.pel(g_+1),NIGHTFALL.pel(g_-1))),-15*.16),l=V.len(v);bell(D,P,O,f,{w:[all,all],rd:.075,air:V.mul(v,1/Math.sqrt(1+l*l)),sw:swayS(f)-arm(f)[3]*swing(f)});};
// the bell itself, for any arm: w: how far it takes the place of the simulated sleeve (left, right), len: its length, air: wind (her space, below 1), sw: swing of the right opening, even: how far the edge is the even ring of EVEN
const bell=(D,P,O,f,{w:W_,len=1,air=[0,0,0],sw:sR=0,rd=0,up:U,t:tt=f,even=0})=>{const blow=V.len(air),J=RIGDATA;TUBE(D).forEach((B,q)=>{const all=W_[q];if(all<=0)return;const ev=typeof even==='number'?even:even[q];if(ev>0){const X=EVEN(D)[q];B={...B,la:B.la.map((l,k)=>l+ev*X.dl[k]),an:B.an.map((a,k)=>a+ev*X.da[k])};}const s='LR'[q],S=M.pt(O[4+q],J['sh'+s]),E=M.pt(O[6+q],J['el'+s]),Z=M.pt(O[6+q],J['wr'+s]),e=V.norm(V.sub(E,S)),h=V.norm(V.sub(Z,E)),l1=V.len(V.sub(E,S)),up=U??sstep(-.35,.85,h[1])*sstep(-.75,-.25,e[1]),/* raised, the sleeve ends well before the elbow: ending just behind it, the elbow stood in the opening and cut through its edge as a pale notch */slide=len*mix(.95,.80*l1/B.end,up),
   sw=q?sR:0,dn=V.norm(V.add(air,[.10*sw,-1,.16*sw])),
   // the frame round the arm is carried along from the sewn dress: chest -> upper arm -> forearm, each by the shortest turn. Taken from 'up' it would tip over whenever an arm passes the vertical, and the sleeve would jump
   e0=M.dir(O[1],B.e0),u0_=M.dir(O[1],B.u0),carry=(a,b,x)=>{const c=V.add(a,b),d=V.dot(c,x)/(1+V.dot(a,b));return[x[0]-c[0]*d+2*b[0]*V.dot(a,x),x[1]-c[1]*d+2*b[1]*V.dot(a,x),x[2]-c[2]*d+2*b[2]*V.dot(a,x)];},ue=carry(e0,e,u0_),fr=a=>{const u=carry(e,a,ue);return[u,V.cross(a,u)];};
   for(let n=0;n<B.i.length;n++){const j=3*B.i[n],l=B.la[n]*slide,t_=clamp((l-l1+rd)/(2*rd||1)),k=rd?t_:sstep(l1-.045,l1+.045,l),ax=V.norm(V.mix(e,h,k)),[u,v]=fr(ax),c=rd&&t_>0&&t_<1?V.add(V.mad(S,e,l1-rd*(1-t_)*(1-t_)),V.mul(h,rd*t_*t_)):V.add(V.mad(S,e,min(l,l1)),V.mul(h,max(0,l-l1))),/* rd: the sleeve goes round the bent elbow in a curve */open=clamp(B.la[n]/B.end,0,1),ring=1+up*sin(PI*open)*(.026*sin(B.la[n]*(92+34*sin(B.an[n]+.7+q))+2.1*sin(B.an[n]*2+q)+1.7*B.an[n])+.018*sin(B.la[n]*61-2.3*B.an[n]+1.9*q))/* the slack of the raised sleeve lies in slanting folds of unlike width, not in rings like a hose */,
     // the cloth falls into a few folds along the arm, deeper towards the opening
     fold=1+.10*open*open*(.12+.44*(1-cos(B.an[n])))*sin(B.an[n]*5+1.1*sin(B.an[n]*2+2*q)+.5*sin(tt*.05)),rh=mix(.0625,.079,Math.pow(open,1.3)),r=rh*ring*fold,g=V.mad(dn,ax,-V.dot(dn,ax)),a=B.an[n],drop=(rh-.0585)+.020*open*open*blow,w=B.w[n]*all;
     // the opening hangs a little ahead of the arm at its lower side
     const tilt=.022*open*open*up*(1-cos(a))*.5;for(let x=0;x<3;x++)P[j+x]=mix(P[j+x],c[x]+(u[x]*cos(a)+v[x]*sin(a))*r+g[x]*drop+ax[x]*tilt,w);}
   // the seam at the shoulder is evened out, or its points fold over each other when the arm goes far from where the cloth was worked out
   const Y=B.sh;for(let go=0;go<16;go++){for(let n=0;n<Y.L.length;n++){let a=0,b=0,c=0;for(let t=Y.of[n];t<Y.of[n+1];t++){const j=3*Y.to[t];a+=P[j];b+=P[j+1];c+=P[j+2];}const m=1/(Y.of[n+1]-Y.of[n]);Y.x[3*n]=a*m;Y.x[3*n+1]=b*m;Y.x[3*n+2]=c*m;}for(let n=0;n<Y.L.length;n++){const j=3*Y.L[n],k=.7*all*Y.K[n];for(let x=0;x<3;x++)P[j+x]+=(Y.x[3*n+x]-P[j+x])*k;}}});};
 // hair and bow follow late: they hang back as she turns and swing past a little when she stops
 const follow=(c,f,m)=>({...c,
  settle(D,P,O,ff){if(c.settle)c.settle(D,P,O,ff);sleeves(D,P,O,f,m);/* the swing of the skirt in the turn comes from the cloth solver: landsim.mjs knows this layer */},
  hair(G,R){if(c.hair)c.hair(G,R);const a=clamp(headL(f)-total(f),-.7,.7);if(abs(a)<1e-4)return;for(let g=0;g<G.length/45;g++)for(let i=1;i<15;i++){const j=g*45+3*i,an=a*Math.pow(i/14,1.5)*.75,co=Math.cos(an),si=Math.sin(an),x=G[j],z=G[j+2]+.035;G[j]=x*co-z*si;G[j+2]=x*si+z*co-.035;}},
  bow(o,B){if(c.bow)o=c.bow(o,B)||o;const a=clamp(headL(f)-total(f),-.6,.6),q=BOWCAGE.knot,p=B.pt;if(abs(a)<1e-4)return o;for(let i=0,j=0;i<B.n;i++,j+=3)if(p[i]<1.5){const x=o[j]-q[0],z=o[j+2]-q[2],an=a*.5*sstep(.01,.09,Math.hypot(x,o[j+1]-q[1],z)),co=Math.cos(an),si=Math.sin(an);o[j]=q[0]+x*co-z*si;o[j+2]=q[2]+x*si+z*co;}return o;}});
 const blink=x=>{let c=0;for(const b of[9,44,W1+24]){const d=x-b;if(d>-4&&d<7)c=max(c,d<0?sstep(-4,0,d):sstep(7,1,d));}return c;};
 return{at,yaw,arm,layer,bell,EVEN,step(s,f,g){return foot(s,f,M.pt(NIGHTFALL.body(g),[0,0,0]));},on(it,f){if(f<=at-8){if(f>SLV[0]&&it.clothx)it.clothx=follow(it.clothx,f,it.m);return it;}const a=layer(it.P,it.m,f,it.cam),b=layer(it.P0,it.pm,f-.5,it.pcam||it.cam),x=f-at;it.P=a.P;it.m=a.m;it.P0=b.P;it.pm=b.m;if(it.clothx)it.clothx=follow(it.clothx,f,it.m);
  it.look={...it.look,gaze:{cam:max(.001,g5(-2,14,x))},lid:max(.13+.07*g5(30,60,x),.97*blink(x))};it.wave=g5(16,52,x)*(1-.35*g5(W1+29,W1+59,x));/* her face: a closed gentle smile, the laugh opens with the first wave and dies away into a soft open smile */{const l=g5(50,76,x),e=g5(W1+2,W1+44,x);it.face={open:l*(1-.62*e),smile:.6+.4*g5(20,60,x),brow:1+.7*l*(1-.6*e),blush:1};}return it;}};})();
