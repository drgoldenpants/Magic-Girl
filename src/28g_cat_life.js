// ---------- the life of the cat in the one flight: how it leaps onto the straw, how its body answers the broom, where it looks, what its ears, paws and tail do ----------
// Everything depends on the picture n of the flight alone (CATNOW), never on the world that is being drawn: so nothing can jump where a world ends.
// What single moments add (CATX, CATACT, it.cat) comes on top. Every paw stands on one spot of the straw until it takes a step; the parts of the body follow each other: eyes, head, chest, hip, tail.
let CATL=(()=>{
 const g5=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10);},hump=(a,b,c,d,x)=>g5(a,b,x)*(1-g5(c,d,x)),bell=(c,w,x)=>exp(-(((x-c)/w)**2));
 const lin=(a,b,c,x,y,z)=>[0,1,2].map(i=>a[i]*x+b[i]*y+c[i]*z),orth=(v,n)=>V.norm(V.mad(v,n,-V.dot(v,n)));
 // a line through rows [n, value(s)] whose corners are rounded over w pictures to both sides: no kink, and it never swings over
 const R_=x=>x<=-1?0:x>=1?x:15/16*(x*x/2-x**4/6+x**6/30)+x/2+5/32;
 const soft=(rows,x,w)=>{const one=g=>{let v=g(rows[0][1]),m=0;for(let k=0;k<rows.length;k++){const a=rows[k],b=rows[k+1];if(x<=a[0]-w)break;const s=b?(g(b[1])-g(a[1]))/(b[0]-a[0]):0;v+=(s-m)*w*R_((x-a[0])/w);m=s;}return v;};return Array.isArray(rows[0][1])?rows[0][1].map((_,i)=>one(v=>v[i])):one(v=>v);};
 // from place and speed to place and speed without a jerk
 const glide=(t,p,v,q,w,T)=>{const a=t*t*t,b=a*t,c=b*t,h=10*a-15*b+6*c;return p.map((x,i)=>x*(1-h)+q[i]*h+T*(v[i]*(t-6*a+8*b-3*c)+w[i]*(-4*a+7*b-3*c)));};
 const way=(K,n)=>{let i=0;while(i<K.length-2&&K[i+1][0]<=n)i++;const a=K[i],b=K[i+1],T=b[0]-a[0];return glide(clamp((n-a[0])/T,0,1),a[1],a[2],b[1],b[2],T);};
 // chance that always falls the same way
 const hs=(i,s=0)=>{const q=sin(i*127.1+s*311.7+17.3)*43758.5453;return q-floor(q);},drift=(x,s)=>{const i=floor(x);return mix(hs(i,s),hs(i+1,s),g5(0,1,x-i))*2-1;};
 // follow-through: the answer of something heavy on a spring to what drives it, as a weighted mean of the pictures before. w: how quick (radians a second), z: 1 never swings over, less: a little
 const KN={},lag=(at,n,w,z=1)=>{const T=(z<1?4.6/z:6.6)/w*FPS,q=z<1?sqrt(1-z*z):0,k=w/FPS,h=t=>z<1?exp(-z*k*t)*sin(k*q*t):t*exp(-k*t);let s=0,o=null;for(let m=floor(n);m>n-T;m--){const e=h(n-m);s+=e;const v=at(m);if(typeof v==='number')o=(o||0)+e*v;else{o||=new Float64Array(v.length);for(let i=0;i<v.length;i++)o[i]+=e*v[i];}}
  if(s<=0)return at(floor(n));if(typeof o==='number')return o/s;for(let i=0;i<o.length;i++)o[i]/=s;return o;};

 // ================= what goes on in it, for whole pictures m =================
 const cuts=()=>JT().cut.map((c,i)=>LEGS[i].id==='D0'?COASTSKIP.cut:c),where=m=>{const T=JT(),C=cuts();let i=0;while(i<C.length&&m>=C[i])i++;let d=1e9;for(const c of C)d=min(d,abs(m-c));return{k:LEGS[i].k,f:LEGS[i].a+m-T.leg[i].from,cut:1-sstep(8,44,d)};};
 // how low it sits of itself: 0 upright, 1 flat on the straw
 const LOW=[[0,0],[104,0],[180,0],[197,1.05],[232,1.05],[262,.62],[340,.48],[500,.42],[560,.30],[690,.38],[740,.58],[900,.52],[960,.22],[1130,.20],[1230,.10],[1460,.14],[1530,.34],[1640,.30],[1830,.30],[1886,.22],[1990,.45],[2030,.75],[2300,.72],[2380,.48],[2740,.50],[2800,.80],[3050,.75],[3140,.40],[3300,.22],[4230,.25],[4290,.45],[5200,.45],[5245,.72],[5480,.66],[5530,.25],[6300,.25]];
 // how fast the air goes past it
 const AIR_=[[0,0],[200,0],[207,1],[216,1],[240,.75],[500,.60],[560,.45],[720,.65],[930,.35],[1200,.35],[1500,.55],[1990,.65],[2060,1],[2300,1],[2400,.7],[2780,.9],[3060,.8],[3200,.4],[4250,.4],[4320,.75],[5230,.75],[5250,1],[5480,1],[5540,.4],[6300,.3]];
 // how wide its pupils stand: slits in the sun, round and large at night and in the wood
 const PUPIL=[[0,.10],[560,.12],[700,.30],[880,.35],[950,.90],[1120,.90],[1190,.10],[1960,.10],[2330,.12],[2760,.20],[2800,.50],[3050,.50],[3120,.28],[3900,.30],[4230,.40],[4300,.85],[6300,.85]];
 // glances: it holds a direction for one to three seconds, then turns its head quickly. Behind her mostly aside, past her, out at the land; in front of her ahead and down
 let GL=null;const glances=()=>{if(GL)return GL;GL=[[104,0,.05,8]];let n=300,side=1;for(let i=0;n<6400;i++){const fr=n>=1980,r=hs(i,1),a=hs(i,2);if(hs(i,3)<.72)side=-side;const q=fr?(r<.50?[(a-.5)*.3,-.04+.10*hs(i,5)]:r<.85?[side*(.30+.70*a),-.10+.22*hs(i,5)]:[(a-.5)*.5,-.40]):(r<.18?[(a-.5)*.3,.10+.15*hs(i,5)]:r<.84?[side*(.50+.62*a),-.08+.22*hs(i,5)]:[side*.35,.38]);
   GL.push([n,q[0],q[1],5.5+4.5*abs(q[0]-GL[GL.length-1][1])]);n+=34+78*hs(i,4)**1.6;}return GL;};
 const gaze=m=>{const G=glances();let i=G.length-1;while(i>0&&G[i][0]>m)i--;const b=G[i],a=G[i-1]||b,u=g5(b[0],b[0]+b[3],m);return[mix(a[1],b[1],u),mix(a[2],b[2],u)];};
 // single short things at times of their own: [picture, chance]. every: how far apart they lie
 const beats=(m,every,s,f)=>{const i=floor(m/every);let v=0;for(let k=i-1;k<=i+1;k++)v+=f(m-(k+.15+.7*hs(k,s))*every,k);return v;};
 const CH=['cr','hy','hp','hr','ex','ey','eR','eL','bl','lx','lz','sq','tx','tz','pup','puff','wr','bw','air'],AT={};CH.forEach((c,i)=>AT[c]=i);
 const G4=(f,a,b,c,d)=>sstep(a,b,f)*(1-sstep(c,d,f));
 const MIND=[];
 const mind=m=>{m=max(0,m);if(MIND[m])return MIND[m];const t=m/FPS,w=where(m),front=m>=1990,g=gaze(m),g2=gaze(m+3),v=soft(AIR_,m,14),lo=soft(LOW,m,14);
  const o={cr:lo,hy:g[0]+.045*drift(m/19,11),hp:g[1]+.035*drift(m/23,12),hr:.05*drift(m/60,13),ex:clamp(1.1*(g2[0]-g[0])+.10*drift(m/13,14),-.8,.8),ey:clamp(.9*(g2[1]-g[1]),-.6,.6),
   eR:.06+.24*v*lo+.12*drift(m/31,15),eL:.06+.24*v*lo+.12*drift(m/29,16),bl:min(1,beats(m,112,3,x=>bell(0,1.75,x))),lx:.030*drift(m/47,17),lz:.020*drift(m/53,18),sq:.012*drift(m/41,19),
   tx:.75*drift(m/27,20)+.25*sin(m*.105),tz:.10+.10*drift(m/37,21),pup:soft(PUPIL,m,14),puff:1,wr:sstep(.45,.15,lo)*(.6+.4*drift(m/210,22)),bw:0,air:v};
  // an ear turns by itself for a moment, now the one, now the other
  o.eR+=beats(m,71,5,x=>.42*bell(0,2.3,x));o.eL+=beats(m,83,6,x=>.42*bell(0,2.3,x));
  // above the clouds the eye stands to her left (68l): it leans out there past her arm, sits up and looks out over that side
  {const u=G4(m,3642,3676,3896,3918);if(u>0){o.lx=mix(o.lx,-.34+.03*drift(m/47,17),u);o.cr=mix(o.cr,.02,u);o.hy=mix(o.hy,-.12-sqrt(o.hy*o.hy+.04),u);o.hp=mix(o.hp,max(o.hp,.02),u);}}
  if(w.k==='T')takeoff(o,m,t);else{const e=1-w.cut,q={...o};story(q,w.k,w.f,t);for(const c of CH)o[c]=mix(o[c],q[c],e);}
  // while it has an eye on the gull beside them (39e) it does not glance about by itself; what it looks at next comes slowly
  {const u=G4(m,4778,4800,4926,4972);if(u>0)for(const c of['hy','hp','ex','ey'])o[c]*=1-u;}
  return MIND[m]=CH.map(c=>o[c]);};
 const put=(o,u,v)=>{if(u>0)for(const n in v)o[n]=mix(o[n],v[n],u);},add=(o,u,v)=>{if(u>0)for(const n in v)o[n]+=v[n]*u;};
 // the take-off: astonished at the rings of wind, then flat on the straw, the blast, and off
 const takeoff=(o,m,t)=>{const w=G4(m,104,112,176,190);
  // left, right, and up after a petal
  put(o,w,{hy:soft([[108,0],[116,.95],[126,1.0],[135,-.85],[146,-.75],[154,-.55],[163,.70],[172,.65],[182,0]],m,4),hp:soft([[108,.10],[116,.32],[135,.26],[147,.52],[156,.50],[163,.28],[180,.05]],m,4),eR:-.10,eL:-.10,bl:bell(130,2,m)+bell(168,2,m),pup:.40,tx:.5*sin(m*.17),tz:.95,wr:.25,lz:0});
  add(o,w,{eR:.5*(bell(121,2.4,m)+bell(151,2.4,m)),eL:.5*(bell(113,2.4,m)+bell(141,2.4,m)),puff:.35});
  // it feels what is coming: down, ears flat, eyes narrow
  const d=G4(m,180,196,232,256);put(o,d,{hy:0,hp:.12,eR:.95,eL:.95,ex:0,ey:.1,bl:.35*G4(m,190,200,206,218),tx:.25*sin(m*.30),tz:.0,wr:0,lx:0,lz:0,sq:0});add(o,d,{puff:.25});
  o.bw=soft([[199,0],[210.5,1],[214,1],[233,0]],m,4);
  // the train comes in from far on the right: it turns its head to it, keeps it there, and looks up at the engine as they draw alongside
  const a=G4(m,308,340,475,498),up=sstep(415,448,m);put(o,a,{hy:.95+.08*sin(t*1.7),hp:.05+.35*up,ex:.35,ey:.35*up,eR:-.10,eL:-.02,tz:.45});};
 // claws in, down and ears back: the rim of the cliff, the dive into the city and its first street, the start of the race
 const BRACE=[['C',392,406,424,444],['E',3840,3852,3885,3905],['E',3955,3975,4030,4060],['F',784,790,815,840]];
 // it looks after what passes: the great white liner on the left, the engine of the train on the right and then on the left
 const LOOKS=[['D',6778,6796,6915,6945,-1.05,.22],['I',2228,2244,2272,2288,.95,.3],['I',2296,2312,2345,2368,-.95,.3]];
 // in the quiet hills it looks round over its shoulder, straight at us, and shuts its eyes slowly: [world, turn from, turned, back from, back, blink]
 const BACK=['K',2630,2652,2700,2718,2676];
 const story=(o,k,f,t)=>{
  // over the wood and down into it: low on the straw in the way down, ears turning to what is ahead
  if(k==='V'){const d=G4(f,CANOPY.B-104,CANOPY.B-76,CANOPY.B-44,CANOPY.B-14);put(o,d,{hy:0,hp:.10,ex:0,eR:.35,eL:.35,lz:-.03});add(o,d,{cr:.35});}
  catStory(o,k,f,t);
  for(const[w,a,b,c,d]of BRACE)if(w===k){const u=G4(f,a,b,c,d);put(o,u,{cr:.98,eR:1.05,eL:1.05,hy:.25*o.hy,hp:.14,lz:-.05,bl:0,wr:0});add(o,u,{puff:.3});}
  for(const[w,a,b,c,d,hy,hp]of LOOKS)if(w===k){const u=G4(f,a,b,c,d);put(o,u,{hy:hy+.10*sin(t*1.9),hp,ex:.4*Math.sign(hy)});}
  {const[w,a,b,c,d,shut]=BACK;if(w===k){const u=g5(a,b,f)*(1-g5(c,d,f));put(o,u,{hy:-2.35,hp:.06,ex:-.1,ey:0,eR:0,eL:0,cr:.05,lx:-.10});o.bl=max(o.bl,exp(-(((f-shut)/8)**2))*u);}}};

 // ================= the way of the broom as the cat feels it =================
 const FEEL=[],feel=m=>FEEL[m]||=(()=>{const q=m>=0?(RIDEFEEL.was||RIDEFEEL.at)(m):null;return q?[rad(clamp(q.turn*.42,-38,38)),Math.tanh(q.gas*1.1),q.up]:[0,0,0];})();
 // all that moves it at picture n, each part with its own weight. d: so many pictures earlier
 const now=n=>{const q=lag(mind,n,21),s=lag(mind,n,9,.72),e=lag(mind,n,42),c=lag(mind,n,10,.85),r=lag(feel,n,7,.55),r0=lag(feel,n,42),o={};
  CH.forEach((k,i)=>o[k]=e[i]);for(const k of['hy','hp','hr'])o[k]=q[AT[k]];for(const k of['cr','lx','lz','sq','wr','bw','puff'])o[k]=s[AT[k]];o.cy=c[AT.hy];
  o.lx+=.85*(r[0]-r0[0]);o.lz+=.09*r[1];o.cr+=.22*max(0,r[1]);o.sw=1.6*(r0[0]-r[0]);return o;};
 // the swing of the tail at an earlier picture, link after link
 const tailAt=n=>{const s=lag(mind,n,12,.8),r=lag(feel,n,5,.45),r0=lag(feel,n,42);return[s[AT.tx]+2.2*(r0[0]-r[0]),s[AT.tz],s[AT.wr]];};
 // what the moments of the story add. f: picture of the world
 const acts=(o,it,f,n)=>{const e=max(1-where(n).cut,SLALOM.cat(n));if(e<=0)return o;const k=it.q&&CATM.d[it.q.k]?it.q.k:shotAt(f)[0];let a={...o,pR:0,pL:0,sw:0};if(!(it.q&&it.q.catAt))for(const h in CATX)CATX[h](a,f,k,n);a=catAdd(it,catAct(a,f,it),f);if(e>=1)return a;const r={...a};for(const c in o)if(typeof o[c]==='number')r[c]=mix(o[c],a[c]??o[c],e);r.share=e;return r;};

 // ================= riding =================
 const LK=.190/9;   // the tail of the figure
 // the straw under a point: how far it lies above it. Beyond the edge the ground falls away
 const above=(it,O,p)=>{const T=O[BONE.broom],l=M.pt(M.invRigid(T),p),x=clamp(l[0],-.064,.064),E=CATR.end(it.broom||BROOM0),g=CATR.ground(it,O,clamp(l[2],.44,E),x,true),q=M.dir(T,[0,1,0]),e=max(0,abs(l[0])-.064)*2.2+max(0,l[2]-E)*3;return[V.dot(V.sub(p,g),q)+e*(1+e*12),q];};
 // a tail of ten points: every link goes its own way, lies on the straw where it would sink in, and keeps its length
 const chain=(tb,dir,hit)=>{const P=[tb];for(let i=1;i<10;i++){let q=V.mad(P[i-1],V.norm(dir(i)),LK);if(hit){const[h,y]=hit(q),r=.0135-.0045*i/9,d=.5*(r-h+sqrt((h-r)**2+.00006));q=V.mad(q,y,d);q=V.mad(P[i-1],V.norm(V.sub(q,P[i-1])),LK);}P.push(q);}return P;};
 // the figure of the short film as it sits at picture n (28f), in joints. f: picture of the world, n: of the flight
 const whole=p=>({...p,tail:p.tail.length===10?p.tail:links(p.tail),h:{...p.h,C:p.h.C||skull(p)}});
 const ride=(cat,it,O,f,n)=>{const s=CATR.sit(cat,it,O,f,n);return{...whole(TAKECAT.joints(s)),fig:s};};

 // ================= the leap (pictures 41 to 104), in the space of the world =================
 // gallop until 41 (27e); it brakes and stands with its eyes on the straw, treads with its hind paws, throws itself up (58-63), flies its bow, touches down with the fore paws first (73), takes up the fall, brings the hind legs under it, turns and sits down
 const ID=M.id(),G0=[-.60,.90],YG=1.29,GR=.0109,n0=58,n1=63,n2=73;
 const gy=(x,z)=>TAKEOFF.ground(x,z),fG=[sin(YG),0,-cos(YG)],rG=[cos(YG),0,sin(YG)],spot=(s,a)=>{const x=G0[0]+rG[0]*s+fG[0]*a,z=G0[1]+rG[2]*s+fG[2]*a;return[x,gy(x,z),z];};
 const skull=p=>{const C=V.mad(V.mad(p.h.o,p.h.Y,.052),p.h.Z,-.018),fh=orth(V.mad(p.f,p.u,-.35),[0,1,0]),d=.032-V.dot(V.sub(C,p.S),fh);return V.mad(C,fh,.5*(d+sqrt(d*d+.0003)));};
 const links=B=>{const bz=v=>{const e=1-v,a=e*e*e,b=3*e*e*v,c=3*e*v*v,d=v*v*v;return[0,1,2].map(i=>a*B[0][i]+b*B[1][i]+c*B[2][i]+d*B[3][i]);},N=48,L=[0],Q=[bz(0)];for(let i=1;i<=N;i++){Q.push(bz(i/N));L.push(L[i-1]+V.len(V.sub(Q[i],Q[i-1])));}return Array.from({length:10},(_,k)=>{const s=k*LK;let i=1;while(i<N&&L[i]<s)i++;return V.mix(Q[i-1],Q[i],(s-L[i-1])/(L[i]-L[i-1]||1));});};
 const run=n=>{const p=TAKECAT.poseAt(7500+n,ID,ID);return{...p,arch:p.arch*2.4,h:{...p.h,C:skull(p)},tail:links(p.tail),air:null};};
 let R41=null;const atRun=()=>R41||=(()=>{const a=run(41),b=run(40),mid=p=>V.mix(p.H,p.S,.5);return{C:mid(a),v:V.sub(mid(a),mid(b)),paws:a.paws,pv:a.paws.map((p,i)=>V.sub(p,b.paws[i]))};})();
 const YAW=[[41,1.24],[50,1.29],[58,1.29],[63,1.24],[68,1.0],[73,.66],[78,.42],[86,.16],[94,0]],PIT=[[41,.02],[48,.10],[54,.13],[57.5,.24],[60.5,.80],[63,.92],[67,.60],[71,.08],[74,-.26],[78,-.14],[83,.08],[90,.16],[96,.20]];
 const LEN=[[41,1],[50,.97],[56,.85],[58,.83],[62.5,1.12],[66,1.15],[70,1.05],[74,1.04],[78,.90],[83,.92],[92,.96]],ARC=[[41,.02],[50,.03],[57,.10],[61,.0],[65,-.03],[71,.02],[76,.09],[80,.08],[90,.04]];
 const NECK=[[41,[.088,.058]],[50,[.080,.066]],[57,[.056,.080]],[62,[.060,.086]],[68,[.062,.080]],[74,[.068,.068]],[78,[.062,.064]],[86,[.078,.054]],[96,[.084,.044]]];
 const HEADY=[[60,1.34],[66,1.29],[70,1.10],[74,.72],[78,.31],[82,.06],[86,0],[96,0]];   // the head comes round ahead of the body; from here on it no longer aims at the straw, which passes under its chin
 const RAISE=[[41,.35],[48,.12],[56,.05],[60,-.10],[64,.05],[70,.30],[75,.95],[79,1.20],[86,.55],[95,.10]];
 const leap=(n,cat,it,O,f)=>{const m=it.m,T=O[BONE.broom],B=M.mul(m,T),inv=M.invRigid(m),a=atRun(),up=[0,1,0],y0=gy(G0[0],G0[1]);
  // ---- the middle of the body
  const c0=V.mad([G0[0],y0+.092,G0[1]],fG,-.022),c2=M.pt(B,[-.088,.235,.860]),T1=n2-n1,T0=n1-n0,vel=V.mul(V.add(V.sub(c2,c0),[0,.5*GR*T1*T1,0]),1/(T0*.5+T1)),I=u=>u*u*u-u*u*u*u/2;let C;
  if(n<n0)C=way([[41,a.C,a.v],[50.5,V.mad([G0[0],y0+.122,G0[1]],fG,.004),[0,-.0012,0]],[n0,c0,[0,0,0]]],n);else if(n<n1)C=V.mad(c0,vel,T0*I((n-n0)/T0));else if(n<n2){const t=n-n1;C=V.add(V.mad(c0,vel,T0*.5+t),[0,-.5*GR*t*t,0]);}
  else{const iB=M.invRigid(B),v=M.dir(iB,V.add(vel,[0,-GR*T1,0]));C=M.pt(B,way([[n2,[-.088,.235,.860],v],[80.5,[-.012,.158,.835],[.0004,.0004,-.0005]],[90,[-.012,.176,.815],[0,0,-.0004]],[104,[-.012,.180,.810],[0,0,0]]],n));}
  // ---- how it lies in space
  const yaw=soft(YAW,n,3),pit=soft(PIT,n,2.6),len=soft(LEN,n,3)*.185,ro=.10*bell(68,4,n)-.05*bell(77,4,n),wig=.012*sin((n-50.5)*.95)*G4(n,50,52.5,55.5,58);
  const ax=(y,p,r=0)=>{const f=[sin(y)*cos(p),sin(p),-cos(y)*cos(p)],r0=[cos(y),0,sin(y)],u0=V.cross(r0,f),u=V.add(V.mul(u0,cos(r)),V.mul(r0,sin(r)));return{f,u,r:V.cross(f,u)};},A=ax(yaw,pit,ro),H=V.mad(V.mad(C,A.f,-len/2),A.r,wig*1.5),S=V.mad(V.mad(C,A.f,len/2),A.r,wig*.15);
  // ---- the head: eyes on the place where it will land, afterwards up to her
  const nk=soft(NECK,n,3),fl=V.norm([sin(yaw),0,-cos(yaw)]),u1=V.norm(V.mix(A.u,up,.55)),f1=V.norm(V.mix(A.f,fl,.35)),Ch=V.add(S,lin(u1,f1,up,nk[0],nk[1],0)),to=V.sub(M.pt(B,[0,.10,.76]),Ch),w=hump(43,51,68,76,n),hy=mix(mix(yaw,Math.atan2(to[0],-to[2]),w),soft(HEADY,n,2.6),g5(61,68,n)),hp=mix(mix(-.06,.30,g5(74,84,n)),clamp(Math.atan2(to[1],Math.hypot(to[0],to[2])),-.45,.55),w),Q=ax(hy,hp,-.4*ro);
  const h={C:Ch,o:V.add(Ch,lin(Q.u,Q.f,Q.r,-.052,-.018,0)),X:Q.r,Y:Q.u,Z:V.mul(Q.f,-1)};
  // ---- the paws
  const on=(k,z=0)=>{const p=CATR.ground(it,O,z,k,true);return M.pt(m,p);},R=n>70?ride(cat,it,O,f,n):null,end=k=>M.pt(m,R.paws[k]);
  const loc=(o,rows)=>{const q=soft(rows,n,2.4);return V.add(o,lin(A.r,A.u,A.f,q[0],q[1],q[2]));},E=(a,b)=>g5(a,b,n),air=[0,0,0,0];
  const step=(p,q,a,b,h)=>{const u=clamp((n-a)/(b-a),0,1);return V.mad(V.mix(p,q,g5(0,1,u)),up,h*sin(PI*u)**2);};
  const ground=(k,q,e)=>n>=e?q:V.mad(glide((n-41)/(e-41),a.paws[k],a.pv[k],q,[0,0,0],e-41),up,.030*sin(PI*clamp((n-41)/(e-41),0,1))**2);
  const paw=k=>{const g=k%2?1:-1;let p;
   if(k<2){const rest=ground(k,spot(g*.041,k?.112:.100),k?49:46),fly=loc(S,[[58,[g*.034,-.110,.020]],[62,[g*.032,-.092,.030]],[66,[g*.030,-.072,.078]],[70,[g*.030,-.060,.128]],[74,[g*.030,-.080,.118]]]),off=k?57.6:58.4,hit=k?74.2:72.8,q=k?on(.030,.752):on(-.024,.730);
    p=V.mix(V.mix(rest,fly,E(off,off+5.5)),q,E(hit-6.5,hit));air[k]=E(off,off+3)*(1-E(hit-2.5,hit+.5));if(n>hit)p=k?step(q,end(1),89,97,.022):step(q,end(0),83,91,.022);p=V.mad(p,up,(k?.030:.012)*hump(70,72.6,73.2,k?78:76.5,n));/* they meet the tips of the loose straw first and press them down as the weight comes */}
   else{const e=k===2?47.5:50.5,s0=spot(g*.046,k===2?-.078:-.094),s1=spot(g*.048,k===2?-.070:-.084);let rest=ground(k,s0,e);const t=k===2?51.5:54.3;if(n>t)rest=step(s0,s1,t,t+3.6,.010);
    const fly=loc(H,[[60,[g*.034,-.150,-.110]],[64,[g*.034,-.155,-.125]],[68,[g*.036,-.100,-.135]],[72,[g*.038,-.110,-.030]],[76,[g*.040,-.118,.045]],[80,[g*.040,-.110,.050]]]),off=k===2?61.8:61.2,hit=k===2?80.5:78.6,q=k===2?on(-.056,.850):on(.020,.862);
    p=V.mix(V.mix(rest,fly,E(off,off+6)),q,E(hit-6,hit));air[k]=E(off,off+3)*(1-E(hit-3,hit));if(n>hit)p=k===2?step(q,end(2),87,95,.024):step(q,end(3),93,101,.024);}
   const R0=k<2?V.add(S,lin(A.r,A.u,A.f,g*.031,-.015,-.0135)):V.add(H,lin(A.r,A.u,A.f,g*.030,.006,0)),lim=k<2?.186:.226,d=V.sub(p,R0),l=V.len(d);if(l>lim)p=V.mad(R0,d,lim/l);return p;};
  const paws=[0,1,2,3].map(paw),hang=soft([[41,1.05],[50,.95],[57,.40],[60,.95],[62.5,1.45],[78,1.0],[84,.50],[95,.22]],n,2.6);
  const hocks=[2,3].map(k=>{const g=V.norm(V.add(V.mul(fl,-cos(hang)),V.mul(up,sin(hang)))),d=V.norm(V.sub(V.mad(H,A.f,-.03),paws[k]));return V.mad(paws[k],V.norm(V.mix(g,d,air[k]*.85)),.0662);});
  // ---- the tail follows the trunk a little later, link after link; it whips up as the body stops
  const tail=chain(V.add(H,lin(A.u,A.f,A.r,.020,-.027,0)),i=>{const q=i/9,k=n-1.15*i,y=soft(YAW,k,3)+.55*q*sin((k-46)*.42)*G4(k,45,49,58,62)-.35*q*bell(80,5,k),p=mix(soft(PIT,n-.4*i,2.6),.30*soft(PIT,k,2.6),min(1,q*1.6))-1.05*soft(RAISE,n-.9*i,3)*Math.pow(q,.7);return[-sin(y)*cos(p),-sin(p),cos(y)*cos(p)];},
   n<70?p=>[p[1]-gy(p[0],p[2]),up]:p=>{const[h_,y]=above(it,O,M.pt(inv,p));return[h_+.10*(1-g5(70,76,n)),M.dir(m,y)];});
  const wake=E(50,57)*(1-E(60,66));
  let o={H,S,u:A.u,f:A.f,r:A.r,arch:soft(ARC,n,3),h,hs:1,paws,air,hocks,tail,ts:1,eR:.10+.35*hump(60,64,70,80,n)-.16*wake,eL:.10+.35*hump(60,64,70,80,n)-.16*wake,bk:.8*bell(76,2,n),gz:[0,.15*w],puff:1+.12*hump(60,66,74,86,n),up,splay:.25*hump(52,57,59,62,n)+.12*hump(76,80,88,98,n),sit:0,twist:.22*bell(69,5,n),pup:.45*w+.1,nar:.4,wind:[0,-.1,1,.25]};
  if(n<49)o=blend(run(n),o,g5(41,49,n),true);
  let p=into(o,inv);p.knee=.5*(1-g5(47,56,n));if(n>84)p=blend(p,R,g5(84,104,n));if(n>90)p.cl={w:g5(90,103.5,n),s:R.fig};return p;};
 // a pose taken into another space
 const into=(p,m)=>{const q=v=>v&&M.pt(m,v),d=v=>M.dir(m,v);return{...p,H:q(p.H),S:q(p.S),u:d(p.u),f:d(p.f),r:d(p.r),h:{C:q(p.h.C),o:q(p.h.o),X:d(p.h.X),Y:d(p.h.Y),Z:d(p.h.Z)},paws:p.paws.map(q),hocks:p.hocks.map(q),tail:p.tail.map(q),up:d(p.up||[0,1,0])};};
 // from one pose to another. feet: the paws, the hip and the shoulder stay as in b (they have their own way)
 const blend=(a,b,t,feet)=>{if(t<=0&&!feet)return a;if(t>=1)return b;const P=(x,y)=>V.mix(x,y,t),N=(x,y)=>V.norm(V.mix(x,y,t)),n=(k,d=0)=>mix(a[k]??d,b[k]??d,t),X=N(a.h.X,b.h.X),Z=orth(N(a.h.Z,b.h.Z),X);let H=P(a.H,b.H),S=P(a.S,b.S);if(feet){const c=V.mix(b.H,b.S,.5),d=V.mul(V.sub(S,H),.5);H=V.sub(c,d);S=V.add(c,d);}const f=V.norm(V.sub(S,H)),r=orth(N(a.r,b.r),f),da=V.sub(a.h.C,a.S),db=V.sub(b.h.C,b.S),C=V.add(S,P(da,db)),Y=V.cross(Z,X);
  const paws=feet?b.paws:a.paws.map((v,i)=>P(v,b.paws[i])),ta=a.tail.map((v,i)=>i?V.sub(v,a.tail[i-1]):V.sub(v,a.H)),tb=b.tail.map((v,i)=>i?V.sub(v,b.tail[i-1]):V.sub(v,b.H)),tail=[];ta.forEach((v,i)=>tail.push(i?V.mad(tail[i-1],V.norm(P(v,tb[i])),LK):V.add(H,P(v,tb[0]))));
  return{...b,H,S,f,r,u:V.cross(r,f),arch:n('arch'),h:{C,o:V.add(C,lin(Y,Z,X,-.052,.018,0)),X,Y,Z},paws,air:b.air&&b.air.map((v,i)=>mix(a.air?a.air[i]:feet?v:0,v,t)),hocks:a.hocks.map((v,i)=>V.add(paws[i+2],P(V.sub(v,a.paws[i+2]),V.sub(b.hocks[i],b.paws[i+2])))),tail,
   eR:n('eR'),eL:n('eL'),bk:n('bk'),gz:[mix(a.gz[0],b.gz[0],t),mix(a.gz[1],b.gz[1],t)],puff:n('puff',1),up:N(a.up||[0,1,0],b.up||[0,1,0]),splay:n('splay'),sit:n('sit'),knee:n('knee',.5),twist:n('twist'),pup:n('pup',.1),nar:n('nar',.25)};};
 // the tail as a curve of four points, for the acts that work with those (28c, 27z)
 const bow=c=>{const[a,b,d,e]=[c[0],c[3],c[6],c[9]],q=(w,x,y,z)=>[0,1,2].map(i=>(w*a[i]+x*b[i]+y*d[i]+z*e[i])/6);return[a,q(-5,18,-9,2),q(2,-9,18,-5),e];};
 return{mind,now,acts,tailAt,whole,ride,leap,run,into,blend,bow,skull,links,LK,soft,lag,glide,way,hs,drift,chain,above,CH,END:104,
  // the pose at n for the item it: gallop, leap or ride
  at(n,cat,it,O,f){return n<41?into(run(n),M.invRigid(it.m)):n<104?leap(n,cat,it,O,f):ride(cat,it,O,f,n);}};})();
