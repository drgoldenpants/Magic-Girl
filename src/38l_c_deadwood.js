// ---------- what lies on the floor of the way down (world V, the one flight only): trunks the storm has thrown, stumps, mossy stones ----------
// Built from the kit of the old trees (38l_b_oldwood.js): the same vertices, bark, moss and light. All models are in metres; per piece the same 16 numbers as for a tree.
const DEADWOOD=(()=>{let S=null;const N_=R=>()=>Math.sqrt(-2*Math.log(1-R()*.999999))*cos(TAU*R());
 const kit=()=>({v:[],I:[]}),rep=r=>max(1,Math.round(r*TAU));
 // a broken end: pale, crumbling heartwood that stands out of the bark
 const end=(o,p,d,r,seed)=>OLDWOOD.tube(o,[V.mad(p,d,-.10),V.mad(p,d,r*.10),V.mad(p,d,r*.34),V.mad(p,d,r*.46)],[r*.93,r*.90,r*.52,r*.03],14,0,{kd:3,rep:rep(r),ao:()=>.75,mo:()=>.30,f:(i,h)=>1+(i?.70:.1)*(noise3(cos(h)*2.3+seed,sin(h)*2.3,i*.9)-.5)}),
 splinters=(o,p,d,r,R)=>{const s=V.norm(V.cross(d,[.1,1,.2])),u=V.cross(d,s);for(let i=0;i<11;i++){const a=(i+R())/11*TAU,e=r*(.55+.38*R()),q=V.add(V.mad(p,d,-.12),V.add(V.mul(s,cos(a)*e),V.mul(u,sin(a)*e))),l=r*(.5+1.7*R()*R())+.12,w=V.norm(V.add(d,V.mul(V.add(V.mul(s,cos(a)),V.mul(u,sin(a))),.30*(R()-.4)))),b=r*(.13+.13*R());OLDWOOD.tube(o,[q,V.mad(q,w,l*.55),V.mad(q,w,l)],[b,b*.62,.004],5,0,{kd:i%3?3:0,rep:1,ao:()=>.8,mo:()=>.22});}};
 // a stem that lies along x. L: length, r0 r1: its radii, plate: with the torn-out roots at its foot, stubs: how many broken branches
 function log(seed,{L,r0,r1,plate=0,stubs=6,mo=.6,kd=0,seg=16}){const R=rng(seed*173+5),g=N_(R),o=kit(),n=12,P=[],Q=[],ph=R()*9;for(let i=0;i<=n;i++){const t=i/n,r=mix(r0,r1,Math.pow(t,.8));P.push([t*L,r*.92+plate*.30*Math.pow(1-t,2.2),.16*r0/.3*sin(t*2.6+ph)+.03*g()]);Q.push(r);}
  OLDWOOD.tube(o,P,Q,seg,0,{kd,rep:rep(r0),ao:(t,p)=>mix(.35,1,sstep(-.05,r0*1.1,p[1])),mo:(t,p)=>mo*mix(.75,1.15,noise3(p[0]*.9+seed,p[2]*2,3.3)),f:(i,h)=>(1+.16*(noise3(cos(h)*1.5+seed,sin(h)*1.5,i*1.1)-.5))*(plate&&i<2?1.28-.2*i:1)});
  const at=t=>{const k=clamp(t,0,.9999)*n,i=k|0;return[V.mix(P[i],P[i+1],k-i),mix(Q[i],Q[i+1],k-i)];};
  for(let i=0;i<stubs;i++){const[p,r]=at(.16+.80*(i+R())/stubs),a=rad(-12+204*R()),d=V.norm([.45+.3*g(),sin(a),cos(a)]),l=(.12+.75*R()*R())*(1+r0),q=r*(.16+.14*R()),e=V.mad(p,d,r*.8),m=V.add(V.mad(e,d,l*.55),[.04*g()*l,.05*g()*l,.05*g()*l]);OLDWOOD.tube(o,[e,m,V.mad(m,d,l*.45),V.mad(m,d,l*.45+q*.5)],[q*1.35,q*.85,q*.6,.004],6,0,{kd,rep:1,mo:()=>mo*.5});}
  const brk=(p,d,r,s)=>{end(o,p,d,r,s);if(r>.06)splinters(o,p,d,r,R);};brk(P[n],V.norm(V.sub(P[n],P[n-1])),Q[n],seed);
  if(plate){const c=V.add(P[0],[-.05,.18,0]),W_=r0*3.3,f=(i,h)=>1+.70*(noise3(cos(h)*2.1+seed,sin(h)*2.1,i*.35)-.5)+.34*(noise3(cos(h)*5+seed,sin(h)*5,i*.6)-.5)+.35*(noise3(cos(h)*11+seed,sin(h)*11,i*.9)-.5);
   OLDWOOD.tube(o,[-.52,-.46,-.34,-.16,.05,.22,.30].map(x=>V.add(c,[x*r0*2.6,0,0])),[.04,.42,.78,1,.86,.45,.30].map(q=>q*W_),40,0,{kd:4,rep:4,ao:(t,p)=>mix(.35,.9,sstep(0,.7,p[1])),mo:t=>.10+.55*t,f});
   for(let i=0;i<26;i++){const a=(i*2.39996+.6*R());let d=V.norm([-.55+.75*R(),sin(a),cos(a)]),p=V.add(c,[-r0*.5,sin(a)*W_*.45,cos(a)*W_*.45]),r=r0*(.07+.20*R()*R()+.03);const A=[p],B=[r],l=W_*(.26+.50*R());for(let k=0;k<4;k++){d=V.norm(V.add(d,[.28*g(),.30*g()-.06,.30*g()]));p=V.mad(p,d,l*.42);r*=.66;A.push(p);B.push(k===3?.004:r);}OLDWOOD.tube(o,A,B,6,0,{kd:0,rep:1,ao:()=>.8,mo:()=>.15});}}
  else brk(P[0],V.norm(V.sub(P[0],P[1])),Q[0],seed+4);
  return{o,L,r:r0};}
 // a stump: roots that spread, bark, and on top the old wood, torn (h: how high the splinters stand)
 function stump(seed,{r,H_,h,mo}){const R=rng(seed*91+3),o=kit(),lob=[];for(let i=0;i<6;i++)lob.push([(i+.5*(R()-.5))/6*TAU,.5+.8*R(),.26+.14*R()]);const Y=[-.22,-.05,.03,.10,.20,.34,.55,.8,1].map((y,i)=>i<5?y:.20+(H_-.20)*(i-4)/4),fl=(y,h)=>{let m=0;for(const l of lob){let d=abs(h-l[0])%TAU;if(d>PI)d=TAU-d;m=max(m,l[1]*exp(-((d/l[2])**2)));}return 1+exp(-max(y,0)/.17)*(.18+.95*m);};
  OLDWOOD.tube(o,Y.map(y=>[.05*y,y,.03*y]),Y.map(y=>r*(1-.10*y/H_)),24,0,{kd:0,rep:rep(r),ao:(t,p)=>mix(.4,1,sstep(-.02,.3,p[1])),mo:()=>mo,f:(i,h)=>fl(Y[i],h)*(1+.16*(noise3(cos(h)*2+seed,sin(h)*2,Y[i]*2)-.5))});
  const q=o.v.length/OLDWOOD.NV,m=5,s=24,z=(a,e)=>H_-.03+(e<.98?-.10*(1-e):0)+h*Math.pow(noise3(cos(a)*2.6*e+seed,sin(a)*2.6*e,1.7),1.6)*sstep(.15,.7,e)*(1-sstep(.93,1,e)*.9);
  for(let j=0;j<=m;j++)for(let k=0;k<=s;k++){const e=j/m,a=k/s*TAU,x=e*r*.92*(1+.16*(noise3(cos(a)*2+seed,sin(a)*2,H_*2)-.5)),p=[cos(a)*x+.05*H_,z(a,e),sin(a)*x+.03*H_],e1=.04,n=V.norm([-(z(a,min(1,e+e1))-z(a,e-e1))/(2*e1*r)*cos(a),1,-(z(a,min(1,e+e1))-z(a,e-e1))/(2*e1*r)*sin(a)]);OLDWOOD.put(o,p,mix(.45,.85,e),n,mo*.85,[0,.2,1],3,cos(a)*x,sin(a)*x);}
  for(let j=0;j<m;j++)for(let k=0;k<s;k++){const a=q+j*(s+1)+k;o.I.push([0,a,a+1,a+s+1],[0,a+1,a+s+2,a+s+1]);}
  return{o,L:0,r:r*1.7};}
 // a stone: a body cut by planes, its edges worn, then roughened
 function stone(seed,ax){const R=rng(seed*57+11),o=kit(),pl=[];for(let i=0;i<13;i++){const y=1-2*(i+.5)/13,a=i*2.39996+R(),s=sqrt(1-y*y);pl.push([V.norm([cos(a)*s+.3*(R()-.5),y+.3*(R()-.5),sin(a)*s+.3*(R()-.5)]),.70+.28*R()]);}
  const rd=u=>{let s=0;for(const[n,d]of pl)s+=Math.pow(max(0,V.dot(u,n))/d,14);return Math.pow(s,-1/14)*(1+.16*(noise3(u[0]*2.2+seed,u[1]*2.2,u[2]*2.2)-.5)+.07*(noise3(u[0]*6+seed,u[1]*6,u[2]*6)-.5));},pt=(a,b)=>{const u=[cos(a)*sin(b),cos(b),sin(a)*sin(b)],r=rd(u);return[u[0]*r*ax[0],u[1]*r*ax[1],u[2]*r*ax[2]];},n1=26,n2=15,e=.05;
  for(let j=0;j<=n2;j++)for(let i=0;i<=n1;i++){const a=(i%n1)/n1*TAU,b=.02+(PI-.04)*j/n2,p=pt(a,b),da=V.sub(pt(a+e,b),pt(a-e,b)),db=V.sub(pt(a,min(b+e,PI-.01)),pt(a,max(b-e,.01)));let n=V.norm(V.cross(da,db));if(V.dot(n,p)<0)n=V.mul(n,-1);OLDWOOD.put(o,p,mix(.35,1,sstep(-.15*ax[1],.5*ax[1],p[1])),n,.62,V.norm(db),5,a/TAU*4,b*.8);}
  for(let j=0;j<n2;j++)for(let i=0;i<n1;i++){const a=j*(n1+1)+i;o.I.push([0,a,a+1,a+n1+1],[0,a+1,a+n1+2,a+n1+1]);}
  return{o,L:0,r:max(ax[0],ax[2])*.8,st:1};}
 // ---- where they lie: before the door, off her way, clear of the trunks; a stem only where the ground carries it
 const place=()=>{const g=CANOPY.door(),t=CANOPY.track(),at=HOLLOW.init().at,R=rng(8803),way=[],tr=CANOPY.wood().list.filter(q=>q[3]>4),out=[],dn=(x,z)=>(x-g.p[0])*g.n[0]+(z-g.p[2])*g.n[2];for(let i=t.N-130;i<=t.N;i+=2)way.push([t.X[i][0],t.X[i][1],t.Y[i]]);
  const free=(P,r,h)=>{for(const p of P){if(dn(p[0],p[1])>-1.2-r)return false;const y=at(p[0],p[1])+h;for(const w of way){const d=Math.hypot(w[0]-p[0],w[1]-p[1]);if(d<r+1.9&&w[2]-y<1.7)return false;}for(const q of tr)if(Math.hypot(q[0]-p[0],q[2]-p[1])<r+(q.own&&q[4]>11?2.3:.45))return false;for(const o of out)for(const u of o.P)if(Math.hypot(u[0]-p[0],u[1]-p[1])<r+o.r*.8)return false;}return true;};
  const spot=(w)=>{const i=t.N-108+floor(R()*104),a=R()*TAU,r=2.5+w*Math.pow(R(),.75);return[t.X[i][0]+cos(a)*r,t.X[i][1]+sin(a)*r];},add=(k,x,z,T,s,y,P,r)=>out.push({k,x,y,z,T,s,P,r});
  for(const[ks,n,w]of[[[0,1],7,20],[[2],4,16],[[3],14,18]])for(let c=0,m=0;c<n&&m<900;m++){const k=ks[floor(R()*ks.length)],q=S.m[k],s=.85+.35*R(),[x,z]=spot(w),T=R()*TAU,P=[],H=[];for(let i=0;i<=6;i++){const l=q.L*s*i/6,X=x+cos(T)*l,Z=z-sin(T)*l;P.push([X,Z]);H.push(at(X,Z));}const lo=Math.min(...H),hi=Math.max(...H),r=q.r*s;if(k<2&&dn(x,z)>-17||hi-lo>r*.95||!free(P,r*(k<2?2:1.2),r*2))continue;add(k,x,z,T,s,mix(lo,hi,.45)-r*(k===2?.62:.34),P,r);c++;}
  for(const[k,n]of[[4,8],[5,5]])for(let c=0,m=0;c<n&&m<500;m++){const[x,z]=spot(20),s=.75+.5*R(),r=S.m[k].r*s;if(!free([[x,z]],r,k===5?1.7:.8))continue;add(k,x,z,R()*TAU,s,at(x,z)-.06,[[x,z]],r);c++;}
  // stones in groups, a large one and smaller ones about it
  for(let c=0,m=0;c<17&&m<600;m++){const[x,z]=spot(21),n=1+floor(R()*4);let ok=0;for(let i=0;i<n;i++){const s=i?.16+.30*R():.42+.75*R()*R(),a=R()*TAU,d=i?.7+1.2*R():0,X=x+cos(a)*d,Z=z+sin(a)*d,k=6+floor(R()*3),r=S.m[k].r*s;if(!free([[X,Z]],r,s*.6))continue;add(k,X,Z,R()*TAU,s,at(X,Z)+s*(-.10+.12*R()),[[X,Z]],r);ok=1;}c+=ok;}
  return out;};
 const init=()=>{if(S)return S;S={m:[log(1,{L:10.5,r0:.30,r1:.13,plate:1,stubs:13,mo:.42}),log(2,{L:8.2,r0:.36,r1:.22,plate:1,stubs:7,mo:.62}),log(3,{L:5.6,r0:.40,r1:.31,stubs:5,mo:.66}),log(4,{L:4.6,r0:.085,r1:.04,stubs:6,mo:.45,seg:8}),stump(5,{r:.36,H_:.46,h:.34,mo:.62}),stump(6,{r:.30,H_:1.15,h:.75,mo:.45}),stone(7,[1,.62,.78]),stone(8,[.8,.75,.95]),stone(9,[1.1,.48,.9])]};
  S.gm=S.m.map(q=>OLDWOOD.mesh(q.o,[2]));S.L=place();S.p=new Prog('dwday',OLDWOOD.FS_DAY().replace('FLAG','1.'),OLDWOOD.VS);return S;};
 const gpu=(m,d)=>{gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,m.ib);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(d),gl.DYNAMIC_DRAW);gl.drawElementsInstanced(gl.TRIANGLES,m.n[0],gl.UNSIGNED_INT,0,d.length/16);},row=(o,h)=>[o.x,o.y,o.z,h, .5,0,0,0, 1,o.T,0,o.y+h, 0,0,0,0];
 // draws all that lies within r metres of e; p: the program
 const rows=(e,r,vis)=>{const B=S.m.map(()=>[]);for(const o of S.L){if(e&&(Math.hypot(o.x-e[0],o.z-e[2])>r+12||(vis&&!vis([o.x,o.y+.5,o.z],(S.m[o.k].L+1.6)*o.s))))continue;B[o.k].push(...row(o,o.s));}
  S.gm.forEach((m,i)=>{if(B[i].length)gpu(m,B[i]);});gl.bindVertexArray(null);};
 return{init,place:()=>init().L,
  draw(U,e,vis){init();S.p.use({uKs:1,...U,...FIRWOOD.light(),...OLDWOOD.tex(),uWi:[0,0,0],uLod:[66,78,0,1]});gl.disable(gl.CULL_FACE);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);rows(e,78,vis);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);},
  // in the glowing wood (its own axes and lengths): where the short film has a round black lump right on the edge of her way, mossy stones lie further to the left. [model, x, z, size, turn]
  room(i,U,cam){if(i)return;init();const q=1/cam.ks,F=SCENES.L.room(0).F,L=S.R0||=[[7,-.50,-7.0,1.05,.7],[7,.40,-6.25,.42,2.1],[6,.30,-7.80,.34,.4],[8,-.25,-5.75,.26,3.6],[8,.66,-6.95,.17,1.2]].map(([k,x,z,s,T])=>({k,x,z,s,T,y:F.at(x,z)-.07*s}));if(cam.pos[2]<-14*q)return;
   (S.g||=new Prog('dwglow',WOODEDGE.glow(OLDWOOD.FS_GLOW()).replace('oC=vec4(c*hz','{float e=1.-abs(dot(s.n,v));c+=glowOn(normalize(s.n-v))*e*e*e*.16*vM.x;}oC=vec4(c*hz'),OLDWOOD.VS)).use({...U,...OLDWOOD.tex(),uRL:M.id(),uOf:[0,0,0],uOfP:[0,0,0],uWi:[0,0,0],uLod:[42*q,50*q,0,1]});gl.disable(gl.CULL_FACE);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);for(const o of L)gpu(S.gm[o.k],row(o,o.s*q));gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.bindVertexArray(null);},
  // into the map of the sun; the program for depth is set already
  depth(){init();rows();}};})();
