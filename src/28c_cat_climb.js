// ---------- the cat goes to the front (only the one flight): up over her left hip and the side of the pack, round her left shoulder, down along her left arm and onto the stick before her hands, where it rides from the dive on ----------
// The body with joints of the take-off (TAKECAT, 27e) stands in for the seated cat (28_cat.js) from picture N0 to N1; at both ends it has the very posture of the seated one.
// Every paw stands on a fixed spot of the brush, her skirt, the pack, her shoulder, her arm or the stick until it takes the next step, never more than two of them in the air; the body goes smoothly from key to key above them
// and is drawn to its paws so that no leg is ever longer than it is.
let CATCLIMB=(()=>{const N0=1888,N1=1990,{make,into,filmPose,put}=TAKECAT;
 // the picture of the flight that is being drawn. before the climb it sits behind her, afterwards in front
 const now=()=>LAY.now?LAY.now.n:JOURNEY||JX?CATNOW:null,front=()=>{const n=now();return n!=null&&!PRE&&LAY.on()&&n>=N1;};
 // places: B space of the broom (-z ahead, y up), T her back (torso bone: y up along the spine, z out of the back; the pack lies on it)
 const PZ=[[.18,.225],[.24,.258],[.38,.262],[.44,.243],[.50,.205],[.56,.13]],pack=(x,y)=>{let i=1;while(i<PZ.length-1&&PZ[i][0]<y)i++;const a=PZ[i-1],b=PZ[i];return[x,y,mix(a[1],b[1],clamp((y-a[0])/(b[0]-a[0]),0,1))-.02*(x/.1)**2+.006];};
 // the left side of the pack, with its pocket: how far out it stands at height y; place there
 const side_=y=>-(y<.35?mix(.150,.159,clamp((y-.22)/.06,0,1)):mix(.159,.128,clamp((y-.35)/.09,0,1)))-.014;
 // her back as ground: along the spine is ahead, out of the back is up
 const Q=O=>{const T=O[BONE.torso];return[T[0],T[1],T[2],0,T[8],T[9],T[10],0,-T[4],-T[5],-T[6],0,T[12],T[13],T[14],1];};
 const back=(x,y,z)=>[x,z,-y];   // place on her back -> space Q
 const tail=(s,up=1)=>(tb,at,H)=>[tb,at(H,.02*s,.07*up,-.12),at(H,.06*s,.16*up,-.16),at(H,.10*s,.25*up,-.12)];
 // out to the side away from her, down and up again at its tip: never before its head, never straight at the eye
 const sweep=s=>(tb,at,H)=>[tb,at(H,-.050,.010,-.105),at(H,-.108,.022+.010*s,-.135),at(H,-.160,.075+.022*s,-.130)];
 // the body: [picture, space, what make() takes, still: it rests there]
 const KEYS=n=>{const t=n/FPS,w=sin(t*4.2),wig=.010*sin((n-1946)*.9)*sstep(1944,1947,n)*(1-sstep(1951,1954,n));return[
  [N0,'F0',null,1],
  [1900,'B',{c:[-.030,.215,.705],pit:.10,yaw:-.12,len:.95,arch:.012,head:[-.05,.22,0],tail:tail(w,.8),gz:[0,.3]}],
  [1911,'B',{c:[-.100,.285,.590],pit:.42,yaw:-.22,roll:-.08,len:1.0,arch:.012,head:[.05,-.12,0],tail:sweep(w)}],
  [1922,'B',{c:[-.165,.340,.455],pit:.34,yaw:-.12,roll:-.22,len:1,arch:.012,head:[.05,-.05,0],tail:sweep(w)}],
  [1932,'B',{c:[-.200,.365,.330],pit:.16,yaw:-.05,roll:-.34,len:1,arch:.012,head:[.08,-.05,0],tail:sweep(w)}],
  [1943.5,'B',{c:[-.196,.374,.195],pit:-.04,yaw:.02,roll:-.40,len:1.0,arch:.010,head:[.20,.02,.1],tail:sweep(w),gz:[0,-.2]}],
  [1951,'B',{c:[-.180,.362,.092],pit:-.20,yaw:.08,roll:-.38,len:1.0,arch:.012,head:[.32,.06,.1],tail:sweep(w),gz:[0,-.3]}],
  [1959,'B',{c:[-.160,.334,-.012],pit:-.40,yaw:.14,roll:-.36,len:1.0,arch:.010,head:[.34,.12,.1],ears:.1,tail:sweep(w),gz:[0,-.3]}],
  [1967,'B',{c:[-.150,.286,-.122],yaw:.22,pit:-.50,roll:-.34,len:1.0,arch:.012,head:[.20,.20,.1],tail:sweep(.8*w)}],
  [1975,'B',{c:[-.112,.222,-.262],yaw:.28,pit:-.46,roll:-.26,len:1.02,arch:.012,head:[-.10,.26,.1],tail:tail(.7*w,.6)}],
  [1982,'B',{c:[-.036,.158,-.400],yaw:.12,pit:-.20,roll:-.07,len:.98,arch:.020,head:[-.04,.14,0],tail:tail(w,.6)}],
  [N1,'F1',null,1]];};
 // the paws (left and right fore paw, left and right hind paw): [stands from, to, space, place]. 'A': her left arm, 0 shoulder, 1 elbow, 2 wrist; then how far round to the outside; at the end: so much higher is the step that leads there
 const ST=.020,W=[
  [[0,1896,'F0'],[1902,1902.5,'B',[-.040,.105,.625]],[1909.5,1914.5,'B',[-.118,.222,.470]],[1922.5,1926,'S',[.27,.17]],[1934,1936.5,'S',[.39,.15]],[1944.5,1950.5,'A',[.36,.3],.03],[1958,1961.5,'A',[1.00,.8]],[1969.5,1972.5,'A',[1.72,.4]],[1980,1982.5,'B',[-.013,ST,-.530]],[1990,9e9,'F1']],
  [[0,1898,'F0'],[1904.5,1905.5,'B',[.042,.125,.600]],[1913,1919,'B',[-.062,.262,.430]],[1927,1931.5,'S',[.31,.20]],[1939,1943.5,'S',[.40,.17]],[1951,1955,'A',[.75,.1],.05],[1962.5,1966,'A',[1.36,.4]],[1974,1979,'B',[.012,ST+.010,-.345]],[1987.5,9e9,'F1']],
  [[0,1892,'F0'],[1898.5,1906.5,'B',[-.052,.090,.775]],[1915,1918.5,'B',[-.112,.170,.540]],[1927,1930.5,'B',[-.140,.225,.420]],[1939,1943.5,'S',[.25,.16]],[1949,1956,'S',[.37,.13]],[1963.5,1968.5,'A',[.36,1.2]],[1977,1980.5,'A',[1.25,.7]],[1989.8,9e9,'F1']],
  [[0,1894,'F0'],[1901,1911,'B',[.050,.090,.790]],[1919.5,1923,'B',[-.055,.232,.495]],[1931.5,1935.5,'B',[-.095,.272,.360]],[1942,1947.5,'S',[.31,.19]],[1953.5,1959.5,'S',[.38,.13]],[1969,1972.5,'A',[.60,.85],.03],[1984.5,9e9,'F1']]];
 // the joints of her left arm, and the place on the sleeve at k; n: the outside there
 const armOf=O=>{const J=RIGDATA;return[M.pt(O[BONE.uaL],J.shL),M.pt(O[BONE.faL],J.elL),M.pt(O[BONE.haL],J.wrL)];},onArm=(A,B,k,side)=>{const i=k<1?0:1,q=k-i,d=V.norm(V.mix(V.sub(A[1],A[0]),V.sub(A[2],A[1]),sstep(.7,1.3,k))),n0=M.dir(B,V.norm([-.30-.75*side,.62,-.60])),n=V.norm(V.mad(n0,d,-V.dot(n0,d)));return{p:V.mad(V.mix(A[i],A[i+1],q),n,mix(.080,.030,sstep(.6,1.9,k))),n};};
 const film=(cat,it,O,f,side,n)=>{CATSIDE=side;try{return CATL.ride(cat,it,O,f,n,side===1);}finally{CATSIDE=null;}};
 // ten points of the tail and the middle of the skull for a pose of make()
 const whole=p=>({...p,tail:p.tail.length===10?p.tail:CATL.links(p.tail),h:{...p.h,C:p.h.C||CATL.skull(p)}});
 const pose=(n,cat,it,O,f)=>{const B=O[BONE.broom],T=O[BONE.torso],q=Q(O),K=KEYS(n),fl={},F=s=>fl[s]||=film(cat,it,O,f,s==='F0'?0:1,n),keyC=[],key=j=>keyC[j]||=(k=>whole(k[1][0]==='F'?F(k[1]):into(make({yaw:0,...k[2]}),k[1]==='B'?B:q)))(K[j]),AR=armOf(O),yB=M.dir(B,[0,1,0]),zT=M.dir(T,[0,0,1]),yT=M.dir(T,[0,1,0]);
  const soft=k=>1-(k[3]||0),way=n=>{let i=0;while(i<K.length-2&&K[i+1][0]<=n)i++;const ix=[i-1,i,i+1,i+2].map(j=>K[j]?key(j):null),[a,b,c,d]=ix,t0=K[i][0],t1=K[i+1][0],h=t1-t0,u=clamp((n-t0)/h,0,1),u2=u*u,u3=u2*u;
   const ma=a?soft(K[i])*h/(t1-K[i-1][0]):0,mb=d?soft(K[i+1])*h/(K[i+2][0]-t0):0,H=(x,y,z,w)=>(2*u3-3*u2+1)*y+(3*u2-2*u3)*z+(u3-2*u2+u)*(a?ma*(z-x):0)+(u3-u2)*(d?mb*(w-y):0);
   return get=>{const v=ix.map(p=>p?get(p):0);return typeof v[1]==='number'?H(...v):v[1].map((_,m)=>H(v[0]?v[0][m]:0,v[1][m],v[2][m],v[3]?v[3][m]:0));};},g=way(n),N=get=>V.norm(g(get));
  const X=N(p=>p.h.X),Z0=N(p=>p.h.Z),Z=V.norm(V.mad(Z0,X,-V.dot(X,Z0))),Hh=g(p=>p.H),S=g(p=>p.S),f_=V.norm(V.sub(S,Hh)),u0=N(p=>p.u),up=V.norm(V.mad(u0,f_,-V.dot(u0,f_))),r=V.cross(f_,up);
  const o={H:Hh,S,u:up,f:f_,r,arch:g(p=>p.arch),h:{o:g(p=>p.h.o),C:g(p=>p.h.C),X,Y:V.cross(Z,X),Z},tail:[0,1,2,3,4,5,6,7,8,9].map(m=>g(p=>p.tail[m])),eR:g(p=>p.eR),eL:g(p=>p.eL),bk:clamp(g(p=>p.bk),0,1),gz:[g(p=>p.gz[0]),g(p=>p.gz[1])],puff:g(p=>p.puff||1),pup:g(p=>p.pup??.15),nar:g(p=>p.nar??.3),sit:g(p=>p.sit||0),splay:g(p=>p.splay||0),up:yB,wind:F('F0').wind,claw:0,slim:clamp(g(p=>p.slim||0),0,1)};
  // the paws and the hocks over them
  const at=(p,a,b,d)=>V.mad(V.mad(V.mad(p,r,a),up,b),f_,d),spot=(s,k)=>s[2]==='B'?M.pt(B,s[3]):s[2]==='T'?M.pt(T,s[3]):s[2]==='S'?M.pt(T,[side_(s[3][0]),...s[3]]):s[2]==='A'?onArm(AR,B,...s[3]).p:F(s[2]).paws[k],nor=s=>s[2]==='S'?V.norm(V.mad(V.mul(M.dir(T,[1,0,0]),-1),zT,.35)):s[2]==='T'?V.norm(V.mad(zT,yT,1.5*sstep(.27,.46,s[3][1]))):s[2]==='A'?onArm(AR,B,...s[3]).n:yB;
  const hk0=F('F0').hocks,hk1=F('F1').hocks,w0=1-g5(N0,1899,n),w1=g5(1976,N1,n);
  const step=n=>{const z={pn:[],hold:[],air:[0,0,0,0],oa:[null,null,null,null],on:[]};z.paws=W.map((L,k)=>{let m=0;while(m<L.length-1&&n>=L[m+1][0])m++;const s=L[m],e=L[m+1];if(!e||n<=s[1]){z.on[k]=spot(s,k);z.pn[k]=nor(s);z.hold[k]=1;if(s[2][0]!=='F')z.oa[k]=0;return spot(s,k);}
    const v=(n-s[1])/(e[0]-s[1]),x=v*v*(3-2*v),A=spot(s,k),E=spot(e,k),nn=V.norm(V.mix(nor(s),nor(e),x));z.pn[k]=nn;z.hold[k]=1-.7*sin(PI*v)**2;z.oa[k]=.3*sin(PI*v)**2;z.air[k]=g5(0,.3,v)*(1-g5(.7,1,v));return V.mad(V.mix(A,E,x),nn,((e[4]||0)+min(e[2]==='A'?.066:.042,.012+(e[2]==='A'?.30:.22)*V.len(V.sub(E,A))))*sin(PI*v)**1.6);});return z;};
  const z0=step(n),air=z0.air;o.pn=z0.pn;o.air=z0.oa;o.on=z0.on;o.paws=z0.paws;
  // the body goes where its legs reach: every paw that is too far draws shoulder or hip to it, one that is too near pushes it off
  {const lim=[.166,.200],near=[.080,.075],soft_=x=>.5*(x+sqrt(x*x+.00006));
   const drawn=n=>{const G=way(n),Hh=G(p=>p.H),S=G(p=>p.S),f_=V.norm(V.sub(S,Hh)),u0=V.norm(G(p=>p.u)),up=V.norm(V.mad(u0,f_,-V.dot(u0,f_))),r=V.cross(f_,up),{paws,hold}=step(n),k0=g5(N0,N0+10,n)*(1-g5(N1-10,N1,n));let dS=[0,0,0],dH=[0,0,0];const root=k=>k<2?V.add(V.add(S,dS),[0,1,2].map(i=>r[i]*(k?1:-1)*.031-up[i]*.015+f_[i]*.0135)):V.add(V.add(Hh,dH),[0,1,2].map(i=>r[i]*(k%2?1:-1)*.030+up[i]*.006));
   for(let q=0;q<10;q++)for(const j of[0,1]){let c=[0,0,0];for(const k of[2*j,2*j+1]){const d=V.sub(paws[k],root(k)),l=V.len(d)||1e-6,e=soft_(l-lim[j])-soft_(near[j]-l);c=V.mad(c,d,hold[k]*.42*e/l);}if(j){dH=V.add(dH,c);dS=V.mad(dS,c,.3);}else{dS=V.add(dS,c);dH=V.mad(dH,c,.3);}}
   return[V.mad(S,dS,k0),V.mad(Hh,dH,k0)];};
   // the middle over some pictures before and after, so that it keeps an even pace when a paw lets go or takes hold
   o.S=[0,0,0];o.H=[0,0,0];{const w=7*g5(N0,N0+14,n)*(1-g5(N1-14,N1,n));let sum=0;for(let j=-5;j<=5;j++){const c=cos(j/6*PI/2)**2,[a,b]=drawn(n+w*j/5);o.S=V.mad(o.S,a,c);o.H=V.mad(o.H,b,c);sum+=c;}o.S=V.mul(o.S,1/sum);o.H=V.mul(o.H,1/sum);}{const c=V.sub(o.S,o.H),l=V.len(c),L0=V.len(V.sub(S,Hh)),w=L0*clamp(l/L0,.86,1.14),mid=V.mix(o.S,o.H,.5);o.S=V.mad(mid,c,w/l/2);o.H=V.mad(mid,c,-w/l/2);}
   const d=V.sub(o.S,S);o.h.o=V.add(o.h.o,d);o.h.C=V.add(o.h.C,d);
   // its neck stays as short as in the seat: where the way up would draw it long, the head stays with the shoulders
   {const e=V.sub(o.h.C,o.S),l=V.len(e),x=l-.089,q=V.mul(e,-.5*(x+sqrt(x*x+.00002))/l*g5(N0,N0+12,n)*(1-g5(N1-12,N1,n)));o.h.o=V.add(o.h.o,q);o.h.C=V.add(o.h.C,q);}
   o.f=V.norm(V.sub(o.S,o.H));o.r=V.norm(V.mad(r,o.f,-V.dot(r,o.f)));o.u=V.cross(o.r,o.f);
   {const t=o.tail,b=V.sub(o.H,Hh),L=CATL.LK,Q=[V.add(t[0],b)];for(let i=1;i<10;i++)Q.push(V.mad(Q[i-1],V.norm(V.sub(t[i],t[i-1])),L));o.tail=Q;}
   for(let k=0;k<4;k++){const R0=k<2?V.add(o.S,[0,1,2].map(i=>o.r[i]*(k?1:-1)*.031-o.u[i]*.015+o.f[i]*.0135)):V.add(o.H,[0,1,2].map(i=>o.r[i]*(k%2?1:-1)*.030+o.u[i]*.006)),m=k<2?.186:.226,e=air[k];let d=V.sub(o.paws[k],R0),l=V.len(d);if(e>0){const q=(k<2?.105:.100)-l;d=V.mad(d,V.norm(V.mad(d,o.u,-.06)),e*.5*(q+sqrt(q*q+.0004)));l=V.len(d);}o.paws[k]=l>m?V.mad(R0,d,m/l):V.add(R0,d);}}
  {const e=n<(N0+N1)/2,w=e?1-g5(N0,N0+10,n):g5(N1-10,N1,n);if(w>0)o.cl={w,s:F(e?'F0':'F1').fig};}
  // the heel stands behind the paw; the further back the leg reaches, the more it rises towards the hip, so that the knee stays bent and the leg never becomes one straight line
  o.hocks=[2,3].map(k=>{let p=V.mad(V.mad(o.paws[k],o.f,-.040),V.norm(V.mix(o.pn[k],o.u,.4)),.050);{const R=V.add(o.H,[0,1,2].map(i=>o.r[i]*(k%2?1:-1)*.034+o.f[i]*.006-o.u[i]*.006)),d=V.sub(p,o.paws[k]),l=V.len(d),q=.58*g5(1935,1944,n)*(1-g5(1968,1978,n))*sstep(.085,.175,V.len(V.sub(R,p)));p=V.mad(o.paws[k],V.norm(V.mix(V.mul(d,1/l),V.norm(V.sub(R,o.paws[k])),q)),l);}for(const[w,h,s]of[[w0,hk0,'F0'],[w1,hk1,'F1']])if(w>0)p=V.mix(p,V.add(o.paws[k],V.sub(h[k-2],F(s).paws[k])),w);return p;});return o;};
 const g5=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10);};
 return{N0,N1,now,front,pose,
  update(cat,it,O,O0){const n=now();if(n==null||PRE||!LAY.now||n<N0||n>=N1)return false;put(cat,pose(n,cat,it,O,it.f),pose(max(n-.5,N0),cat,{...it,P:it.P0||it.P},O0,it.f0),n/FPS);return true;},
  // what she does meanwhile: she makes room with her head as it passes and looks after it, once
  her(it){const n=now();if(n==null||PRE||!LAY.now||n<N0||n>=N1||it.climb)return;it.climb=1;const p=(P,n)=>{const a=g5(1922,1940,n)*(1-g5(1953,1972,n)),b=g5(1936,1950,n)*(1-g5(1966,1986,n));return{...P,side:(P.side||0)+.07*a,hroll:(P.hroll||0)+.06*a,hyaw:(P.hyaw||0)-.20*b};};it.P0=p(it.P0||it.P,n-.5);it.P=p(it.P,n);}};})();
