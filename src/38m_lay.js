// ---------- the scenes of the short film laid beside each other as places of ONE land (journey only) ----------
// Glowing wood (L), green hills (K), flower hill (C), the dive from the cliff (D0): every one is drawn by its own scene in its own light, exactly as in the short film. Each has a fixed place in the land
// (own(), place()), so one camera on one unbroken way sees them all: what lies beyond the edge of the present one (a door between the trees, the crest of a hill) is the next one, drawn from where the eye is now.
// Nothing is faded over in time. What changes, changes by place: behind the crest, beyond the door, in another part of the sky.
// The film with cuts never comes here: LAY.now is only set while a picture of these legs is drawn.
//
// LINKDEF[a>b].lay = {turn: how far her way bends between a and b (degrees, right +), up/pit/bank: extra height (m), climb of the eye (degrees), roll, of the share u of the bridge,
//   edge(LAY): {n:[x,z], d} the plane where a ends, in the axes of the land (n.p > d is beyond it), at: picture of the bridge at which she crosses it,
//   sky:{az:[from,to], from:n…}: the directions (degrees right of -z, axes of the land) in which the sky of a goes over into that of b, sink:[…], lit: pictures before the edge in which the light of b comes over her}
const G_UNFIN=`uniform float bExp,bSat,bCon;uniform vec3 bLift,bGamma,bGain,bT0,bT1,bT2;
// from the finished picture back to the light of the scene that is being drawn: finishFrame() run backwards
vec3 unfin(vec3 c){c=clamp(c,0.,.998);c=bT0+pow(c,1./bT2)/bT1;c=clamp(c,0.,1.);if(bCon>0.){vec3 y=c,x=c;for(int i=0;i<4;i++){vec3 g=mix(x,x*x*(3.-2.*x),bCon)-y,d=vec3(1.-bCon)+bCon*6.*x*(1.-x);x=clamp(x-g/d,0.,1.);}c=x;}
 float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,1./bSat),0.);c=pow(c,bGamma);c=clamp((c-bLift)/(bGain-bLift),0.,1.);c=pow(c,vec3(2.2));vec3 a=2.43*c-2.51,b=.59*c-.03;return min((-b-sqrt(max(b*b-.56*a*c,0.)))/(2.*a),vec3(7.))/bExp;}
`;
const unfinU=g=>{g={...GRADE0,...g};return{bExp:g.exp,bSat:g.sat,bCon:g.con,bLift:g.lift,bGamma:g.gamma,bGain:g.gain,bT0:g.tone[0],bT1:g.tone[1],bT2:g.tone[2]};};
const LAY=(()=>{const D=180/PI,L_={now:null,rt:{},only:null,back:null,bare:null,DEF:{}},IDS=['L','K','C','D0'];
 const near=(a,b)=>a+360*Math.round((b-a)/360),ypr=w=>[Math.atan2(-w[8],w[10])*D,Math.asin(clamp(-w[9],-1,1))*D,Math.atan2(w[1],w[5])*D],rot=(y,p,r)=>M.mul(M.ry(-rad(y)),M.mul(M.rx(rad(p)),M.rz(rad(r))));
 // from p0 (slope m0) to p1 (slope m1) while u goes from 0 to 1, no change of slope at either end
 const go=(p0,m0,p1,m1,u)=>{const v=u*u,w=v*u,x=w*u,y=x*u;return p0+(p1-p0)*(10*w-15*x+6*y)+m0*(u-6*w+8*x-3*y)+m1*(-4*w+7*x-3*y);};
 const li=id=>LEGS.findIndex(l=>l.id===id),leg=id=>id==='K'?(L_.kl||=(l=>({...l,b:l.b-HILLSKIP.n}))(LEGS[li(id)])):LEGS[li(id)],key=id=>leg(id).k,on=()=>L_.is??=IDS.every((d,i)=>li(d)>=0&&(!i||li(d)===li(IDS[i-1])+1));
 L_.on=on;L_.IDS=IDS;L_.go=go;L_.ypr=ypr;L_.rot=rot;L_.leg=leg;L_.key=key;
 const quiet=(fn,J=0)=>{const k=[JX,CAMX,CAMO,SWING,JOURNEY,L_.now];JX=CAMX=CAMO=SWING=L_.now=null;JOURNEY=J;try{return fn();}finally{[JX,CAMX,CAMO,SWING,JOURNEY,L_.now]=k;}};L_.quiet=quiet;
 // the camera of a scene as the short film has it: turn, place, lens, metres per unit
 const own=(id,f)=>quiet(()=>{const k=key(id);if(k==='L'){const c=SCENES.L.cam(f<2860?0:f<2950.5?1:2,f);return{w:c.w,p:c.pos,F:c.F,s:c.ks};}const S=SCENES[k],c=k==='D'?S.camAt(f).env:S.at(f);return{w:c.w,p:c.pos,F:c.F,s:1};},id==='L'?1:0);L_.own=own;
 // her place in the axes of the lens, her pose
 const her=(id,f)=>quiet(()=>{const k=key(id),q=flyPose(f),rel=k==='D'?flyGlide(f):poseM(q);let P=riderParams(f,q);if(k==='L'){const c=SCENES.L.cam(2,f);P=RIDEFEEL.away(P,M.mul(c.r.w,rel),c.r);}return{p:[rel[12],rel[13],rel[14]],r:quat(rel),q,P,look:{},broom:broomShape(q,RBROOM[q.k]?RBROOM[q.k](f,q):{})};},id==='L'?1:0);L_.her=her;
 // ---- the places of the scenes in the land, and the ways between them ----
 // place(id): {y: turned to the right by so many degrees, s: metres per unit, o: where its origin lies}; bridge(j): from IDS[j] to IDS[j+1], every half picture
 const P={},B={};
 const end=(id,last)=>{const l=leg(id),f0=last?l.b-.01:l.a,f1=last?f0-1:f0+1,a=own(id,f0),b=own(id,f1),k=last?1:-1,v=V.mul(V.sub(a.p,b.p),k*a.s),v2=V.mul(V.sub(b.p,own(id,last?f0-2:f0+2).p),k*a.s),A=ypr(a.w),A1=ypr(b.w).map((q,i)=>near(q,A[i])),hd=q=>Math.atan2(q[0],-q[2])*D,h=hd(v),sp=q=>Math.hypot(q[0],q[2]);
  return{f:f0,p:a.p,s:a.s,F:a.F,h,dh:(h-near(hd(v2),h))*k,sp:sp(v),dsp:(sp(v)-sp(v2))*k,vy:v[1],dvy:(v[1]-v2[1])*k,A,dA:A.map((q,i)=>(q-A1[i])*k)};};
 const bridge=j=>{if(B[j])return B[j];const ia=IDS[j],ib=IDS[j+1],S=LINKDEF[ia+'>'+ib].lay,N=LINKDEF[ia+'>'+ib].hold,a=end(ia,1),b=end(ib,0),st=2*N,du=1/st,hA=0,hB=S.turn;   // h: heading against that at the end of a
  // slopes at the ends: gone after S.soft pictures, if given, with S.calm those of her way too (a scene that ends in a quick turn of the eye would else swing far out)
  const gs=S.soft?(p0,m0,p1,m1,u)=>{const t=S.soft,x=u*N;return mix(p0+m0/N*t*(1-exp(-x/t)),p1-m1/N*t*(1-exp((x-N)/t)),glide5(0,1,u));}:go;
  const hd=u=>(S.calm?gs:go)(hA,a.dh*N,hB,b.dh*N,u)+(S.head?S.head(u):0),sp=u=>go(a.sp,a.dsp*N,b.sp,b.dsp*N,u),vy=u=>go(a.vy,a.dvy*N,b.vy,b.dvy*N,u),up=S.up||(()=>0),X=[[0,0,0]];
  for(let i=0;i<st;i++){const u=(i+.5)*du,h=rad(hd(u)),s=sp(u)/2,q=X[i];X.push([q[0]+sin(h)*s,q[1]+vy(u)/2,q[2]-cos(h)*s]);}
  X.forEach((q,i)=>{q[1]+=up(i*du);});
  // the eye: looking beside her way as far as each scene does at its end, and lying into the bend
  const bk=r=>-(S.lean??20)*Math.tanh(r*.7),rt=u=>{const e=.004;return(hd(min(u+e,1))-hd(max(u-e,0)))/(min(u+e,1)-max(u-e,0))/N;},b0=bk(rt(0)),b1=bk(rt(1)),yA=near(a.A[0]-a.h,0),yB=near(b.A[0]-b.h,0),A=X.map((_,i)=>{const u=i*du;return[hd(u)+gs(yA,(a.dA[0]-a.dh)*N,yB,(b.dA[0]-b.dh)*N,u),gs(a.A[1],a.dA[1]*N,b.A[1],b.dA[1]*N,u)+(S.pit?S.pit(u):0),gs(a.A[2]-b0,a.dA[2]*N,b.A[2]-b1,b.dA[2]*N,u)+bk(rt(u))+(S.bank?S.bank(u):0)];});
  return B[j]={N,X,A,a,b,hd,sp,F:u=>exp(mix(Math.log(a.F),Math.log(b.F),glide5(...(S.lens||[0,1]),u)))};};
 // the second one is the ground on which the others are laid
 const place=id=>{if(P[id])return P[id];const i=IDS.indexOf(id);if(i===1)return P[id]={y:0,s:1,o:[0,0,0]};
  const turn=(y,v)=>M.dir(M.ry(-rad(y)),v);
  if(i>1){const A=place(IDS[i-1]),q=bridge(i-1),y0=q.a.h+A.y,pe=V.add(V.add(A.o,V.mul(turn(A.y,q.a.p),A.s)),turn(y0,q.X.at(-1))),y=y0+q.hd(1)-q.b.h,s=q.b.s;q.y0=y0;q.p0=V.add(A.o,V.mul(turn(A.y,q.a.p),A.s));return P[id]={y,s,o:V.sub(pe,V.mul(turn(y,q.b.p),s))};}
  const q=bridge(0),y0=q.b.h-q.hd(1),p0=V.sub(q.b.p,turn(y0,q.X.at(-1)));q.y0=y0;q.p0=p0;const y=y0-q.a.h,s=q.a.s;return P[id]={y,s,o:V.sub(p0,V.mul(turn(y,q.a.p),s))};};L_.place=place;
 // how far the axes of scene a are turned against those of scene b (degrees); 0 outside the one flight
 L_.turnTo=(a,b)=>L_.now&&IDS.includes(a)&&IDS.includes(b)?place(a).y-place(b).y:0;
 L_.bridge=j=>{place(IDS[j]);place(IDS[j+1]);return bridge(j);};
 L_.reset=()=>{L_.kl=null;for(const k in P)delete P[k];for(const k in B)delete B[k];L_.x_=null;for(const k in lows)delete lows[k];for(const k in E)delete E[k];for(const k in gr)delete gr[k];for(const k in states)delete states[k];};
 const toLand=(id,w,p)=>{const T=place(id),R=M.ry(-rad(T.y));return{w:M.mul(R,[...w.slice(0,12),0,0,0,1]),p:V.add(T.o,V.mul(M.dir(R,p),T.s))};},toOwn=(id,w,p)=>{const T=place(id),R=M.ry(rad(T.y));return{w:M.mul(R,[...w.slice(0,12),0,0,0,1]),p:V.mul(M.dir(R,V.sub(p,T.o)),1/T.s)};};L_.toLand=toLand;L_.toOwn=toOwn;L_.dirOwn=(id,d)=>M.dir(M.ry(rad(place(id).y)),d);
 // which stretch picture n lies in: {id,f} on the way of a scene, {j,i} in the bridge after IDS[j]
 const range=()=>L_.x_||=IDS.map((d,j)=>{const l=JT().leg[li(d)],n=HILLSKIP.n;return j>1?l:{from:l.from+n,to:l.to+(j?0:n)};});   // the numbers of these legs run on through what is left out (33g_short_hills.js)
 const at=n=>{const R=range();for(let j=0;j<IDS.length;j++){if(n<R[j].to||j===IDS.length-1)return{id:IDS[j],j,f:leg(IDS[j]).a+n-R[j].from};if(n<R[j+1].from)return{j,i:n-R[j].to};}};L_.at=at;L_.range=range;
 const table=(T,x)=>{const k=clamp(floor(x),0,T.length-2),u=x-k,b=T[k],c=T[k+1],a=T[k-1]||b.map((v,i)=>2*v-c[i]),d=T[k+2]||c.map((v,i)=>2*v-b[i]);return b.map((v,i)=>v+.5*u*(c[i]-a[i]+u*(2*a[i]-5*v+4*c[i]-d[i]+u*(3*(v-c[i])+d[i]-a[i]))));};
 // the eye in the land at picture n
 const eye=n=>{const s=at(n);if(s.id){const c=own(s.id,clamp(s.f,leg(s.id).a-40,leg(s.id).b-.01));return{...toLand(s.id,c.w,c.p),F:c.F};}const q=L_.bridge(s.j),x=s.i*2,p=table(q.X,x),A=table(q.A,x);return{w:rot(A[0]+q.y0,A[1],A[2]),p:V.add(q.p0,M.dir(M.ry(-rad(q.y0)),p)),F:q.F(s.i/q.N)};};L_.eye=eye;
 // the camera of the scene that is being drawn (its picture f0 is picture n of the flight): turn of picture f, place of picture g. Called by the scenes
 L_.cam=(k,f,g=f)=>{const W_=L_.now;if(!W_||W_.k!==k)return null;const m0=W_.n+f-W_.f,m1=W_.n+g-W_.f,sa=at(m0),sb=at(m1);if(sa.id===W_.id&&sb.id===W_.id)return null;const a=eye(W_.n+f-W_.f),b=g===f?a:eye(W_.n+g-W_.f),q=toOwn(W_.id,a.w,b.p),F=eye(W_.n).F,s=place(W_.id).s,[n0,n1]=k==='L'?[.03,400]:k==='D'?[.08,9e3]:[.08,4e3],c=mkCam(q.w,q.p,F,n0,n1);c.r=mkCam(q.w,q.p,focal(k));if(k==='L')c.ks=s;return c;};
 // helpers of the scenes: the edge in the coordinates of the picture; from which picture on she can have stirred up anything here; what grows on this side of the edge; the painted distance beyond its keys; her place in the wide lens of the land
 L_.clip=c=>{const u=L_.now&&L_.now.cut;if(!u||!u[3])return[0,0,0,0];const P=M.mul(c.vp,c.w),n=M.dir(c.view,[u[0],0,u[1]]),d=u[0]*c.pos[0]+u[1]*c.pos[2]-u[2];return[n[0]/P[0],n[1]/P[5],d/P[14],n[0]*P[8]/P[0]+n[1]*P[9]/P[5]-n[2]+d*P[10]/P[14]];};
 L_.since=f=>{const j=IDS.indexOf(L_.now.id);return j<1?199:leg(L_.now.id).a+edge(j-1).m-range()[j].from;};
 // the ways of the flight through scene id beside its own, in its axes: from the edge before it, and on to the edge behind it
 const melds=j=>j>=0&&j<IDS.length-1&&!!LINKDEF[IDS[j]+'>'+IDS[j+1]].lay.meld;
 L_.wayIn=id=>{const j=IDS.indexOf(id),R=range(),o=[];if(j>0)for(let n=melds(j-1)?R[j-1].to:edge(j-1).m-6;n<R[j].from;n+=2)o.push(n);if(j<IDS.length-1)for(let n=R[j].to;n<(melds(j)?R[j+1].from:edge(j).m+8);n+=2)o.push(n);return o.map(n=>{const e=eye(n);return toOwn(id,e.w,e.p).p;});};
 // what she stirs up in the meadow (MWK) grows less the higher she flies over it
 const lows={};L_.low=(w,te)=>{const W_=L_.now,q=Math.round((W_.n+te-W_.f)*2)/2,k=lows[q]??=(()=>{const e=eye(q),p=toOwn('C',e.w,e.p).p;return at(q).id==='C'?1:1-sstep(1.9,3.6,p[1]-(SCENES.C.fx||SCENES.C.fd).at(p[0],p[2]));})();return k>=1?w:[w[0]*k,w[1]*k,...w.slice(2)];};
 // the ground under her way: P: places [x, height, z, how much of it], m0..m1: from how far beside it on the land has its own height again
 L_.bed=(P,m0,m1)=>(x,z,h)=>{let m=1e9,y=0,w=0,o=0;for(const p of P)m=min(m,(p[0]-x)**2+(p[2]-z)**2);if(m>m1*m1)return h;for(const p of P){const k=exp((m-(p[0]-x)**2-(p[2]-z)**2)/40);y+=k*p[1]*p[3];o+=k*p[3];w+=k;}m=Math.sqrt(m);return o<=1e-6?h:mix(h,y/o,o/w*sstep(m1,m0,m));};
 L_.stays=(x,z)=>{const u=L_.now.cut;return !u||!(u[0]*x+u[1]*z>u[2]);};
 L_.drift=(k,f)=>{const n=k.length,go=(a,b)=>a.slice(1).map((v,i)=>v+(b[i+1]-v)*(f-a[0])/(b[0]-a[0]));return f<k[0][0]?go(k[0],k[1]):f>k[n-1][0]?go(k[n-1],k[n-2]):spline(k,f);};
 L_.wide=(it,cam)=>{const r=M.mul(M.invRigid(it.cam.w),it.m);r[14]*=cam.F/it.cam.F;return M.mul(cam.w,r);};
 L_.keep=cur=>{const r=L_.bareRT||=new RT(W,H,1);if(r.w!==W||r.h!==H)r.alloc(W,H);r.bind();gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);fsq(POST.copy,{uC:cur.tex[0]});};
 // the edge a|b as a plane in the land {n,d}: beyond it n.p > d; cross(j): the picture at which the eye goes through it
 const E={};const edge=j=>E[j]||=(()=>{const S=LINKDEF[IDS[j]+'>'+IDS[j+1]].lay,m=range()[j].to+S.at,q=eye(m),v=V.sub(eye(m+1).p,q.p),l=Math.hypot(v[0],v[2]),t=rad(S.skew||0),x=v[0]/l,z=v[2]/l,n=[x*cos(t)-z*sin(t),0,x*sin(t)+z*cos(t)];return{n,d:V.dot(n,q.p),m,p:q.p};})();L_.edge=edge;
 // the plane in the axes and units of scene id: [n.x,n.z,d,side]
 L_.cut=(id,j,side)=>{const e=edge(j),T=place(id),n=L_.dirOwn(id,e.n);return[n[0]*side,n[2]*side,(e.d-V.dot(e.n,T.o))/T.s*side,1];};
 // how the ground of scene k goes on beyond the ends of its clip: LINKDEF[a>b].lay.ground(LAY, height) gives a function (x, z, height) in the axes of the scene
 const gr={};L_.ground=k=>{if(k in gr)return gr[k];const a=IDS.filter(d=>key(d)===k).flatMap(d=>{const j=IDS.indexOf(d);return[[j-1,1],[j,0]];}).filter(([j])=>j>=0&&j<IDS.length-1).map(([j,side])=>{const S=LINKDEF[IDS[j]+'>'+IDS[j+1]].lay,g=S.ground&&S.ground[k];return g?g(L_,j):null;}).filter(Boolean);return gr[k]=a.length?(x,z,h)=>a.reduce((v,g)=>g(x,z,v),h):null;};
 // ---- her on the bridges: from the last picture of the one scene to the first of the next, with the speed she has there; hair and cloth run on over calm stretches of both ----
 // many tracks of the short film end one picture before their scene does, so she stood still in the last one: her place one picture on, at the speed she really had
 const onward=(id,f)=>{const a=her(id,f-1),b=her(id,f);return{...b,p:b.p.map((v,i)=>2*v-a.p[i]),r:slerp(a.r,b.r,2)};};
 const states={},ride=(j,i)=>{const N=L_.bridge(j).N,s=states[j]||=(()=>{const a=leg(IDS[j]).b-1,b=leg(IDS[j+1]).a;const o=[onward(IDS[j],a),her(IDS[j],a),her(IDS[j+1],b),her(IDS[j+1],b+1)];
   // the backpack keeps one height and one size through all of it (oneBag, 25_rider_pose.js), whatever the shots of the short film give it
   for(const h of o)h.P={...h.P,packUp:0,packS:1};return o;})(),q=qBetween(...s,i,N),w=bend(j,i);
  // she does not stop turning at once: what is left of her roll dies away, and that of the next scene begins as softly
  const sp=(a,b,k)=>{const t=7*(1-exp(-k/7)),o=a.map((v,m)=>v+(v-b[m])*t),l=Math.hypot(...o);return o.map(v=>v/l);},fl=(a,b)=>a.reduce((v,x,m)=>v+x*b[m],0)<0?b.map(x=>-x):b;q.r=slerp(sp(s[0].r,fl(s[0].r,s[1].r),i),sp(s[2].r,fl(s[2].r,s[3].r),N-i),glide5(0,1,i/N));
  let m=unquat(q.r,q.p);const c=[0,.12,.2];m=M.mul(m,M.mul(M.tr(...c),M.mul(M.rz(rad(w.roll)),M.tr(-c[0],-c[1],-c[2]))));q.p=[m[12]+w.x,m[13],m[14]];q.r=quat(m);
  const P=q.P;P.lean+=w.lean;P.hyaw=(P.hyaw||0)+w.look;P.side=(P.side||0)+w.side;P.hroll=(P.hroll||0)-w.side;return q;};
 // where she is in the land at picture n, and the axes of the eye there
 L_.herAt=n=>{const s=at(n),e=eye(n),p=s.id?her(s.id,clamp(s.f,leg(s.id).a,leg(s.id).b-.01)).p:ride(s.j,s.i).p;return{p:V.add(e.p,M.dir(e.w,V.add(p,[0,.05,.10]))),eye:e};};
 // what the bend and the change of pace do with her: she looks into the bend, lies into it a little more than the eye, bows forward as she gathers speed
 const bend=(j,i)=>{const q=L_.bridge(j),N=q.N,e=glide5(0,22,i)*glide5(0,22,N-i),h=x=>q.hd(clamp(x/N,0,1)),r=(h(i+4)-h(i-4))/8,a=(h(i+18)-h(i+6))/12,s=x=>q.sp(clamp(x/N,0,1)),g=Math.log(s(i+6)/s(i-6))/12*30;return{roll:-7*Math.tanh(r*.8)*e,x:.10*Math.tanh(r*.8)*e,look:.30*Math.tanh(a*.7)*e,side:.07*Math.tanh(r*.8)*e,lean:(.10*Math.tanh(g*1.5)+.012*sin(i*.11))*e};};
 // the cat: from its place in the one scene to that in the next, tail and ears by the clock meanwhile
 const catAt=(j,i)=>{const N=L_.bridge(j).N,x=clamp(i,0,N),a=leg(IDS[j]),b=leg(IDS[j+1]),A=catMove({k:a.k},a.b-1),B=catMove({k:b.k},b.a),w=glide5(0,N,x),e=glide5(0,20,x)*glide5(0,20,N-x),t=HILLSKIP.clock(range()[j].to+i)/FPS,o={};for(const c in A)o[c]=mix(A[c],B[c],w);
  const p={lx:.05*sin(t*1.7),lz:.02*sin(t*1.1),hy:.30*sin(t*.55),hp:.06*sin(t*.83),ex:.3*sin(t*.55+.5),tx:.40*sin(t*1.3),tz:.28*sin(t*.9+1),bl:max(0,sin(t*1.9))**40};for(const c in p)o[c]+=p[c]*e;return o;},
  catLook=(j,i)=>{const N=L_.bridge(j).N,a=leg(IDS[j]),b=leg(IDS[j+1]),A=RCAT.shots[a.k],B=RCAT.shots[b.k],w=glide5(0,N,i);return{yaw:A.yaw,tilt:mix(A.tilt||0,B.tilt||0,w),look:[[0,...spline(A.look,a.b).map((v,m)=>mix(v,spline(B.look,b.a)[m],w))]]};};
 // which pictures of cloth and hair: {f, mix}
 const cloth=(j,i)=>{const N=L_.bridge(j).N,a=leg(IDS[j]).b-1,b=leg(IDS[j+1]).a+1,h=14,m=N/2,w=min(12,m-h-1),on=IDS[j]==='K',A=on?a+1+i:a-N/2-h-w-4+i,B_=b+6+(i-m+w);   // A, B: running on in the last pictures of the one scene and in the first of the next
  if(i<h&&!on)return{f:a-(Math.hypot(i,3)-3)*.4,mix:{b:A,t:sstep(0,h,i)}};if(i<m-w)return{f:A};if(i<m+w)return i<m?{f:A,mix:{b:B_,t:sstep(m-w,m+w,i)}}:{f:B_,mix:{b:A,t:1-sstep(m-w,m+w,i)}};if(i<N-h||IDS[j+1]==='D0')return{f:B_};return{f:b+(Math.hypot(N-i,3)-3)*.4,mix:{b:B_,t:1-sstep(N-h,N,i)}};};L_.cloth=cloth;
 // called by qRider (62d_joined.js) for the rider item of every scene
 L_.rider=it=>{const W_=L_.now;
  // out of that bridge her dress and hair run on forward and go over into the dive's own in its first pictures: they never stand or step back
  if(W_&&W_.j==null&&W_.id==='D0'){const k=W_.f-leg('D0').a,j=IDS.indexOf('D0')-1;if(k<30){const b=cloth(j,L_.bridge(j).N).f+k;it.mix={b,t:1-glide5(0,30,k)};}return it;}
  if(!W_||W_.j==null)return it;const now=ride(W_.j,W_.i),pre=ride(W_.j,max(0,W_.i-.5)),c=cloth(W_.j,W_.i),k=W_.k,id=W_.id,l=leg(id),f=W_.side?l.a:l.b-.01;
  it.m=M.mul(it.cam.w,unquat(now.r,now.p));it.pm=M.mul(it.pcam.w,unquat(pre.r,pre.p));it.P=now.P;it.P0=pre.P;it.broom=now.broom;it.f=c.f;it.f0=c.f-.5;if(c.mix)it.mix=c.mix;it.air=f;it.t=W_.at/FPS;it.feel=1;it.q={...quiet(()=>flyPose(f),k==='L'?1:0),catAt:g=>catAt(W_.j,W_.i+g-it.f)};it.look=quiet(()=>{const q=flyPose(f);return{...(RLOOK[q.k]?RLOOK[q.k](f,q):{}),cat:catLook(W_.j,W_.i)};},k==='L'?1:0);return it;};
 // ---- the door of the wood: what stands beyond it, seen through the mist that lies before it. The mist grows thin over the last metres ----
 const doorOf=(j,n)=>{const e=edge(j),T=place(IDS[j]),S=LINKDEF[IDS[j]+'>'+IDS[j+1]].lay,q=eye(n),w=S.clear||14,D=e.d-V.dot(e.n,q.p),m=L_.dirOwn(IDS[j],e.n);return{D:D/T.s,n:m,on:sstep(0,20,n-e.m+(S.lead??100)),mist:{uRm:[-m[0],0,-m[2],.94/w],uRs:D-w}};};
 L_.door=(S,src,i,cam)=>{const d=L_.now.door,ar=S.airs&&S.airs[i]||S.room(i),rt=src||Land.rt.resolve(),o=S.keep(2),g={...L_.grade.L(),tone:toneAt(L_.now.f,'L')},N=M.dir(cam.view,d.n);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);o.bind();
  fsq(L_.pw||=new Prog('laydoor',WOODEDGE.add(LFOG)+G_UNFIN+`in vec2 uv;uniform sampler2D uC,uV,uB;uniform mat4 uCamM;uniform vec3 uN;uniform float uD,uOn;uniform vec2 uK;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 r=vec3((uv*2.-1.)*uK,-1.);float a=dot(uN,r),z=a>1e-5?uD/a:1e9;vec4 v=texture(uV,uv);if(v.z<z){vec4 c=texture(uC,uv);float w=clamp(v.w,0.,1.);oC=c;oV=v;/* the last metres of the floor: the field comes up through it (coverE in 38l_d_edge.js), in the mist of this place, not in that of the edge farther off: a bush stood without ground in the blue (V 1138-1148). It has its own blur already */if(w<.996&&v.z>0.&&v.z<600.){vec4 h=haze(normalize(mat3(uCamM)*r),v.z*length(r));oC.rgb=mix(unfin(texture(uB,uv).rgb)*h.a+h.rgb,c.rgb,w);oV=vec4(v.xy*w,v.z,w<.5?2.:1.);}return;}vec4 h=haze(normalize(mat3(uCamM)*r),z*length(r));oC=vec4(unfin(texture(uB,uv).rgb)*h.a+h.rgb,1.);float k=1.;if(v.z>600.){vec3 c=texture(uC,uv).rgb;/* where one looks along the edge the far mist of the wood goes over into the bright field; it stopped in a straight upright line (1066-1085) */float y=(mat3(uCamM)*r).y/length(r);oC.rgb=mix(c,oC.rgb,max(smoothstep(0.,.30,a/length(r)),smoothstep(-.06,-.22,y)));/* half covered pixels, petals and the rims of leaves: only the open share of them shows the field */{float m=v.z;vec2 q=1./vec2(textureSize(uV,0));for(int i=0;i<8;i++){float g=float(i)*.785398;m=min(m,texture(uV,uv+q*1.4*vec2(cos(g),sin(g))).z);}if(m<z)k=clamp(v.z/3e4,0.,1.);}oC.rgb=mix(c,oC.rgb,k);}/* the mist before the field grows thin over its first half second: the sky with its clouds stood there from one picture to the next (1064) */if(uOn<1.)oC.rgb=mix(texture(uC,uv).rgb,oC.rgb,uOn);oV=vec4(k<.5?v.xy:vec2(0.),z,k<.5?1.:2.);/* 2: it lies far behind the edge, whose distance stands in z. expose() in 38_forest.js softens what is right before the lens: in the last two pictures before the edge that was the whole field (1161, 1162) */}`),{uC:rt.tex[0],uV:rt.tex[1],uB:L_.back,uCamM:cam.w,uN:N,uD:d.D,uOn:d.on,uK:[ASP/cam.F,1/cam.F],...ar.k,uKs:cam.ks,uFogT:ar.fog,uDayW:0,...WOODEDGE.uni(i,cam),...d.mist,...unfinU(g)});
  gl.bindFramebuffer(gl.FRAMEBUFFER,Land.rt.fb);gl.viewport(0,0,W,H);fsq(L_.pc||=new Prog('laycopy',`in vec2 uv;uniform sampler2D uC,uV;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;void main(){oC=texture(uC,uv);oV=texture(uV,uv);}`),{uC:o.tex[0],uV:o.tex[1]});o.open=1;return o;};
 // ---- pictures of single worlds ----
 const RTT=(n,w=OW,h=OH)=>{let r=L_.rt[n];if(!r)r=L_.rt[n]=new RT(w,h);else if(r.w!==w||r.h!==h)r.alloc(w,h);return r;};L_.RTT=RTT;
 const plain={vig:0,grain:0,bloom:0,sharp:0,ca:0};
 // the picture of scene id that stands in the flight at n. o: back: finished picture in place of its sky, only: nothing but that and her, bare: the picture without her is kept as well (rt 'bare'), sky: nothing but its sky,
 // cut: plane beyond which its land is not drawn, clean: without glow, dark corners and grain, target
 const world=(id,n,o={})=>{const j=IDS.indexOf(id),l=leg(id),R=range()[j],k=l.k,f=l.a+n-R.from,s=at(n),keep=[JX,CAMX,CAMO,SWING,JOURNEY,AIR,JLIGHT.k,JLIGHT.F,JONLY,NORIDER,L_.now,L_.back,L_.only,L_.bare,QOV],S=SCENES[k];
  JX=CAMX=CAMO=SWING=AIR=null;JOURNEY=k==='L'?1:0;JONLY=NORIDER=o.girl===false?1:0;JLIGHT.k=k==='L'?'L':null;L_.now={id,k,n,at:HILLSKIP.clock(n),f,door:o.door!=null?doorOf(o.door,n):null,cut:o.cut||[0,0,0,0],sky:o.sky,sink:o.sink||[0,0,0,0],...(s.id?{}:{j:s.j,i:s.i,side:id===IDS[s.j]?0:1})};L_.back=o.back||null;L_.only=o.only||null;L_.bare=o.bare?1:null;QOV=s.id?null:{lay:1};
  if(typeof STORMCOME!=='undefined')STORMCOME.before(k,HILLSKIP.clock(n),f);
  try{const t=k==='L'?lifeT(clamp(f,l.a,l.b),'L'):f/FPS,out=o.sky?{rt:S.laySky(f,t),grade:S.layGrade?S.layGrade(f):L_.grade[k](f)}:k==='K'?S.draw(f,t):S.frame(f,t,k),g={...out.grade,tone:out.tone||(k==='D'?TONE.D||TONE1:toneAt(f,k))};
   if(o.bare){finishFrame(L_.bareRT,{...g,...plain},0,RTT('bare').fb);}
   finishFrame(out.rt,o.clean?{...g,...plain}:g,o.clean?0:o.seed??0,o.target===undefined?RTT(o.name||'w').fb:o.target);return g;}
  finally{[JX,CAMX,CAMO,SWING,JOURNEY,AIR,JLIGHT.k,JLIGHT.F,JONLY,NORIDER,L_.now,L_.back,L_.only,L_.bare,QOV]=keep;}};L_.world=world;
 L_.grade={L:()=>({exp:1.1,bloom:.11,th:.9,vig:.24,con:.20,sat:1.04,grain:.008}),C:()=>({bloom:.07,th:1.25,vig:.20,con:.04,sat:1.03}),K:()=>({bloom:.05,th:2.2,vig:.10,con:.03,sat:1.04,ca:.003}),D:f=>{const s=placeAt(max(409,f)),dv=sstep(470,515,s);return{bloom:.07,th:1.0,vig:mix(.30,.48,dv),con:mix(.08,.14,dv),sat:1.06,...dTone(s)};}};
 // a finished picture turned back into the light of scene k (its picture f), drawn over the bound target; velocity 0, as far as the sky
 L_.lay=(tex,k,f,depth)=>{const g={...L_.grade[k](f),tone:k==='D'?TONE.D||TONE1:toneAt(f,k)};fsq(L_.pb||=new Prog('layback',G_UNFIN+'in vec2 uv;uniform sampler2D uB;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;void main(){oC=vec4(unfin(textureLod(uB,uv,0.).rgb),1.);oV=vec4(0.,0.,3e4,1.);}'),{uB:tex,...unfinU(g)});};
 // the same for a scene that draws its sky together with its sea: only above the horizon, smeared by the turn of the eye
 L_.dome2=(tex,k,f,U)=>{const g={...L_.grade[k](f),tone:TONE.D||TONE1};fsq(L_.pu||=new Prog('laysky',G_CAM+G_UNFIN+'in vec2 uv;uniform sampler2D uB;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;void main(){vec3 d=camRay(uv);if(d.y<-.0006)discard;oC=vec4(unfin(textureLod(uB,uv,0.).rgb),1.);oV=vec4(velDir(d),0.,1.);gl_FragDepth=.99999;}'),{...U,uB:tex,...unfinU(g)});};
 // the sky pass of a scene: true if something else stands there (called by the scenes in place of it)
 L_.sky=(k,f)=>{const t=L_.only||L_.back;if(!t||!L_.now||L_.now.k!==k)return false;L_.lay(t,k,L_.now.f);return true;};
 // one sky for two neighbours: from direction az0 to az1 (land axes) the one goes over into the other. Both pictures are of this very moment and eye
 const dome=(j,n,az)=>{const a=IDS[j],b=IDS[j+1],S=LINKDEF[a+'>'+b].lay.sky,own=(id,s,i)=>s?[s[0]-place(id).y,s[1]-place(id).y,i,s[2]]:[0,0,0,0];world(a,n,{sky:1,clean:1,name:'skA',girl:false,sink:own(a,S.sink[0],1)});world(b,n,{sky:1,clean:1,name:'skB',girl:false,sink:own(b,S.sink[1],-1)});
  const e=eye(n),r=RTT('dome');r.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(L_.pd||=new Prog('laydome',G_NOISE+`in vec2 uv;uniform sampler2D uA,uB,uL;uniform float uLa;uniform mat4 uM;uniform vec2 uK,uAz;out vec4 o;void main(){vec3 d=mat3(uM)*normalize(vec3((uv*2.-1.)*uK,-1.));float az=degrees(atan(d.x,-d.z)),el=degrees(asin(clamp(d.y,-1.,1.))),m=.5*(uAz.x+uAz.y);az=m+mod(az-m+180.,360.)-180.;az+=(fbm2(vec2(az*.055,el*.09)+7.,3)-.5)*22.;float w=smoothstep(uAz.x,uAz.y,az);w=max(w,texture(uL,uv).a*uLa);vec3 g=vec3(2.2);o=vec4(pow(mix(pow(max(texture(uA,uv).rgb,0.),g),pow(max(texture(uB,uv).rgb,0.),g),w),1./g),1.);}`),{uA:RTT('skA').tex[0],uB:RTT('skB').tex[0],uL:RTT('raw',W,H).tex[0],uLa:key(b)==='K'?1:0,uM:e.w,uK:[ASP/e.F,1/e.F],uAz:az});return r.tex[0];};L_.dome=dome;
 // how far to either side the eye sees at picture n: [left, right] in degrees of the land
 const seen=n=>{const e=eye(n);let a=1e9,b=-1e9;const m=ypr(e.w)[0];for(const x of[-1,0,1])for(const y of[-1,0,1]){const d=M.dir(e.w,V.norm([x*ASP/e.F,y/e.F,-1])),z=near(Math.atan2(d[0],-d[2])*D,m);a=min(a,z);b=max(b,z);}return[a,b];};L_.seen=seen;
 // ---- the flight ----
 // pictures drawn here: from the moment the first door can be seen to the end of the last scene
 L_.takes=n=>on()&&HILLSKIP.of(n)>=range()[0].to-(LINKDEF[IDS[0]+'>'+IDS[1]].lay.lead??100)&&n<range().at(-1).to;
 L_.draw=(n,opt={})=>{for(const d of IDS)journeyScene(key(d));const target=opt.target||null,seed=(opt.seed??floor(n*7))%997;n=HILLSKIP.of(n);JNOW=HILLSKIP.clock(n);let c=0;while(c<IDS.length-1&&n>=edge(c).m)c++;   // c: the world the eye is in
  const id=IDS[c],S=c<IDS.length-1?LINKDEF[id+'>'+IDS[c+1]].lay:null,nx=c<IDS.length-1?IDS[c+1]:null;let back=null;
  // two open lands beside each other: the one goes over into the other by itself (38m_meld.js)
  if((melds(c)||melds(c-1))&&MELD.draw(n,target,seed))return;if(melds(c)){world(id,n,{target,seed});return;}
  // the sky: that of this world, unless one sees into the part of it that belongs to a neighbour
  const dm=j=>{const q=LINKDEF[IDS[j]+'>'+IDS[j+1]]?.lay;if(!q||!q.sky||melds(j))return null;if(q.sky.open)return MELD.opens(j,n);if(n<range()[j].to+(q.sky.on??0)||n>range()[j].to+(q.sky.off??1e9))return null;const az=q.sky.az,[a,b]=seen(n),m=(az[0]+az[1])/2,x=near(a,m),y=x+b-a;return j===c?(y>az[0]-14?dome(j,n,az):null):(x<az[1]+14?dome(j,n,az):null);};
  const sky=(c<IDS.length-1?dm(c):null)||(c>0?dm(c-1):null),plainSky=()=>{if(!S.sky)return null;world(id,n,{sky:1,clean:1,name:'skA',girl:false});return RTT('skA').tex[0];};
  if(nx&&n>edge(c).m-(S.lead??1e9)){MELD.both=melds(c+1)&&MELD.two(n);try{world(nx,n,{back:sky||plainSky(),girl:false,clean:1,cut:S.free?null:L_.cut(nx,c,-1).map((v,i)=>i===2?v+(S.under||0):v),name:'next'});}finally{MELD.both=false;}back=RTT('next').tex[0];}
  const u=nx?sstep(edge(c).m-(S.lit??40),edge(c).m-1,n):0,base={back:back||sky,cut:back&&id!=='L'?L_.cut(id,c,1):null,door:id==='L'&&back?c:null,seed};
  if(u<=0){world(id,n,{...base,target});return;}
  world(id,n,{...base,bare:1,name:'p1'});world(nx,n,{only:RTT('bare').tex[0],name:'p2',seed});
  gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.viewport(0,0,OW,OH);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);fsq(POST.mix,{uA:RTT('p1').tex[0],uB:RTT('p2').tex[0],uW:u});};
 return L_;})();
