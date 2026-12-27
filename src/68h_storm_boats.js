// ---------- ships and boats in the storm (one flight, pictures 2580-2950): every hull rides the waves of 68g_storm_sea.js ----------
// The water is read at many places under a hull, its middle height and slopes push a body that has weight: it answers late, swings on and calms down. That is worked out once for the whole stretch from a fixed
// beginning and kept as a table over the pictures, so each picture stands for itself. Axes: those of the storm sea (metres, left-handed: z along her way); ships of the world D are turned into them.
const STORMBOAT={A:2540,B:2960,ST:2,
 // how a kind answers: length and width under water, seconds of its own swing up and down, along, across; how fast each calms; how far the wind lays it over (degrees); thrown spray; how much of the slope it takes
 KIND:{tanker:{w:[13,11,14],z:[.45,.40,.16],gust:0,sp:3.6,k:1,th:1.6},tug:{w:[2.4,2.5,3.5],z:[.45,.38,.22],gust:3,sp:1.0,k:.95,th:.45,hits:[[2604,.45],[2640,.7]]},sail:{w:[2.1,2.3,4.0],z:[.45,.38,.28],gust:11,sp:.7,k:.70,th:.6},fisher:{w:[2.1,2.2,3.3],z:[.45,.38,.25],gust:4,sp:1.1,k:.95,th:1.4}},
 // the boats inside the storm: kind, place, heading (degrees from +z towards +x), size (metres a unit of the kit)
 NEAR:[['fisher',46,62,58,1.62]],
 // height of the water for a hull: that of the storm; before it, where the sea is still drawn flat, a low swell that begins gently
 H(x,z,n){const S=STORMSEA,t=n/30,E=S.env([x,z]);if(E<.004)return 0;let q=[x,z];for(let i=0;i<5;i++){const d=S.disp(q,t,E);q=[mix(q[0],x-d[0],.8),mix(q[1],z-d[2],.8)];}return S.disp(q,t,E)[1];},
 // the sea of the world D before the storm: its long waves, read once out of the spectrum it is drawn from (worked out and checked against the drawn sea by the helper of the exit, 38n_j_ride.js on claude/film-exit). Metres there; x, z in units of the world D
 open(x,z,f){if(!this.wv){OSEA.init();const g=gl,c=OSEA.sea.c[0],N=SEA_N,a=new Float32Array(N*N*4),fb=g.createFramebuffer(),was=g.getParameter(g.FRAMEBUFFER_BINDING);g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,c.h,0);g.readPixels(0,0,N,N,g.RGBA,g.FLOAT,a);g.bindFramebuffer(g.FRAMEBUFFER,was);g.deleteFramebuffer(fb);
   const L=[],dk=TAU/c.L;for(let j=0;j<N;j++)for(let i=0;i<N;i++){const q=(j*N+i)*4,h=2*Math.hypot(a[q],a[q+1]);if(h<1e-4)continue;const kx=(i<N/2?i:i-N)*dk,kz=(j<N/2?j:j-N)*dk,k=Math.hypot(kx,kz);L.push([kx,kz,sqrt(9.81*k),h,Math.atan2(a[q+1],a[q])-(kx+kz)*c.L/N*.5]);}this.wv=L.sort((p,q)=>q[3]-p[3]).slice(0,60);}
  const T=f/30;let h=0;for(const w of this.wv)h+=w[3]*Math.cos(w[0]*x*2+w[1]*z*2+w[2]*T+w[4]);return h*OSEA.state(f).A[0];},
 gust:n=>clamp(.55+.55*noise1(n*.021+3)+.25*noise1(n*.063+11),.1,1.25),
 // the table of one hull. o: kind, p(n) -> [x,z], d forward and r to starboard (level), L, B in metres
 table(o){const K=this.KIND[o.kind],N=floor(((o.end||this.B)-this.A)/this.ST)+1,T=new Float32Array(N*8),dt=this.ST/30,sub=3,U=[-.46,-.23,0,.23,.46],V_=[-.42,0,.42],w=K.w.map(s=>TAU/s);STORMSEA.way();const bq=BARREL.q,bl=bq[2];bq[2]=o.wd?1:.35;   // how far the sea lies down round the great breaker: one fixed value for the whole table, else it would hang on the picture that happened to be drawn first
 
  let y=null,v=0,a=0,va=0,b=0,vb=0,l=0,vl=0;const tg=[];
  for(let i=0;i<N;i++){const n=this.A+i*this.ST,[x,z]=o.p(n);let m=0,sa=0,sb=0,ua=0,ub=0,bow=0;for(const e of U)for(const g of V_){const X=e*o.L,Z=g*o.B,h=o.wd?o.wd(n,X,Z,()=>this.H(x+o.d[0]*X+o.r[0]*Z,z+o.d[1]*X+o.r[1]*Z,n)):this.H(x+o.d[0]*X+o.r[0]*Z,z+o.d[1]*X+o.r[1]*Z,n);m+=h/15;sa+=h*X;ua+=X*X;sb+=h*Z;ub+=Z*Z;if(e>.4&&!g)bow=h;}
   const soft=(v,l)=>l*Math.tanh(v*K.k*(o.kk||1)/l);tg.push([m,soft(Math.atan(sa/ua),.42),soft(-Math.atan(sb/ub)*(o.L>100?.35:1),o.kind==='sail'?.36:.50),bow]);}
  for(let i=0;i<N;i++){const n=this.A+i*this.ST,c=tg[i],e=tg[min(i+1,N-1)],cal=sstep(2590,2700,n);if(y===null){y=c[0];a=c[1];b=c[2];}
   {const nod=K===this.KIND.tanker?Math.cos((n-2729)/164*TAU)*sstep(2560,2610,n):0,A_=a+rad(3.4)*nod;   // the great ship nods slowly, in a swing of her own of five and a half seconds: her bow is down when she is first seen, and up when the girl goes under the chain
    T.set([y+.9*nod,A_,b,l,c[3]-(y+.9*nod+Math.sin(A_)*o.L*.46),0,c[0],0],i*8);}const G=rad(K.gust)*this.gust(n)*(.35+.65*cal)*(o.lee||1);
   for(let s=0;s<sub;s++){const u=(s+.5)/sub,h=dt/sub,f=(q,p_,x,vx,W,z_)=>W*W*(mix(q,p_,u)-x)-2*z_*W*vx;v+=h*f(c[0],e[0],y,v,w[0],K.z[0]);y+=h*v;va+=h*f(c[1],e[1],a,va,w[1],K.z[1]);a+=h*va;vb+=h*f(c[2]+G,e[2]+G,b,vb,w[2],K.z[2]);b+=h*vb;const wl=TAU/1.7;vl+=h*(wl*wl*(-b-l)-2*.07*wl*vl);l+=h*vl;}}
  // where the bow drives into the water: how fast it goes under. Each such moment throws a sheet of spray
  const ev=[],R=i=>T[clamp(i,0,N-1)*8+4],rate=i=>(R(i+2)-R(i-2))/(4*dt);let last=-99;for(let i=3;i<N-3;i++){const s=rate(i);T[i*8+5]=s;if(s>rate(i-1)&&s>=rate(i+1)&&s>K.th&&i-last>9){last=i;ev.push({n:this.A+(i+1)*this.ST,s:min(1,s/(K.th*3.6))});}}bq[2]=bl;
  if(K.hits){for(const[n,s]of K.hits)ev.push({n,s});ev.sort((p,q)=>p.n-q.n);}   // set by hand: short waves the hull is too long to feel burst at the bow of the tug while its bow comes down
  return{T,N,ev,o,K};},
 read(t,n){const u=clamp((n-this.A)/this.ST,0,t.N-1.001),i=floor(u),k=u-i;return[0,1,2,3,4,5].map(c=>mix(t.T[i*8+c],t.T[i*8+8+c],k));},
 // ---- the ships of the world D: place, height, pitch and roll in its own units
 off(){if(this.of!=null)return this.of;STORMSEA.way();return this.of=journeyAt(2650).f(STORMSEA.P.j)-2650;},
 ship(o,f){const k=o.row[0];if(!this.KIND[k])return null;const n=f-this.off(),key=SHIPS.TABLE.indexOf(o.row),D=STORMSEA.D();let t=(this.S||={})[key];
  if(!t){const at=m=>{const P=SHIPS.place(o.row,m+this.off()),q=D.p(P.p);return[q[0],q[2]];},d=D.dir(o.P.d),r=D.dir(o.P.r),k_=D.k,wd=(m,X,Z,storm)=>{const f_=m+this.off(),P=SHIPS.place(o.row,f_),x=P.p[0]+(P.d[0]*X+P.r[0]*Z)/k_,z=P.p[2]+(P.d[2]*X+P.r[2]*Z)/k_,s=sstep(...STORMSEA.ed,D.p([x,0,z])[2]);return(s<1?this.open(x,z,f_)*k_/2*(1-s):0)+(s>0?storm()*s:0);};t=this.S[key]=this.table({wd,end:2776,kind:k,p:at,d:[d[0],d[2]],r:[r[0],r[2]],L:o.K.L*D.k,B:o.K.S.B*2*D.k,lee:1,kk:1,key});}
  return{t,n,D};},
 // called by FLEET.draw: the matrix of a ship, or null where nothing of the storm is felt yet
 mat(o,f){if(!(JOURNEY||JX))return null;const q=this.ship(o,f);if(!q||q.n<=this.A+2||q.n>this.B-4)return null;const{t,n,D}=q,[y,a,b]=this.read(t,n),{p,d,r}=o.P,z=D.p(p)[2],on=sstep(2560,2600,n);
  // the storm sea is seen by an eye that rises over the waves, the ships by one that does not: what she rises, they sink, so the water line is the same
  const S=STORMSEA,sea=sstep(...S.ed,z),Y=(y-S.rise(n)*sea)/D.k;return M.mul(new Float32Array([d[0],0,d[2],0, 0,1,0,0, r[0],0,r[2],0, p[0],on*Y,p[2],1]),M.mul(M.rz(on*a),M.rx(on*b)));},
 // where the storm's water covers that of the world D, the latter gives way downwards: it would cover the hulls that ride on the storm's, and they would leave no distance there to be seen by
 sink(f){const no={uSnk:[0,0,0,0],uSnE:[0,1],uSqA:[0,0,0,0],uSqX:[0,0,0],uSqZ:[0,0,0]};if(!(JOURNEY||JX))return no;const n=f-this.off();if(n<this.A||n>this.B)return no;const D=STORMSEA.D(),z=(x,y)=>D.p([x,0,y])[2],c=z(0,0),x_=(x,y)=>D.p([x,0,y])[0],e=x_(0,0);return{...STORMSEA.squall(n),uSqX:[x_(1,0)-e,x_(0,1)-e,e],uSqZ:[z(1,0)-c,z(0,1)-c,c],uSnk:[z(1,0)-c,z(0,1)-c,c,5/D.k*sstep(2590,2620,n)],uSnE:STORMSEA.ed};},
 // the anchor chain (CHAIN_AT, 38n_c_ship_kit.js): height of the bow over the ground, how far out it comes down there, sway, sine of her pitch.
 // When her bow goes down it hangs slack and steep into the water close by; when the bow rises it is drawn tight, comes up out of the water and stands far out
 GR:9,
 chain(o,f){if(o.row[0]!=='tanker')return[0,1,0,0];const q=JOURNEY||JX?this.ship(o,f):null;if(!q||q.n<=this.A+2||q.n>this.B-4)return[9.4+this.GR,38,0,0];const on=sstep(2560,2600,q.n),hw=n=>{const r=this.read(q.t,n);return on*r[0]/q.D.k+78.5*sin(on*r[1])+9.4;},a=this.read(q.t,q.n)[1],b=this.read(q.t,q.n-13)[1];return[hw(q.n)+this.GR,mix(26,140,sstep(3.5,17,hw(q.n-4))),1.1*sin(q.n/30*2.1)*on+(b-a)*14*on,sin(on*a)];},
 // where it goes into the water, in the axes of the storm
 dip(o,f){const c=this.chain(o,f),q=this.ship(o,f);if(!q||q.n<=this.A+2||q.n>this.B-4)return null;const n=q.n,D=q.D,S=STORMSEA,{p,d}=o.P,wat=(x,z)=>{const e=D.p([x,0,z]),s=sstep(...S.ed,e[2]);return(s<1?this.open(x,z,f)*D.k/2*(1-s):0)+(s>0?this.H(e[0],e[2],n)*s:0);};
  /* seen from low over the water the wave crests hide its last metres */const up=mix(-.2,.8,sstep(2670,2697,n));let lo=0,hi=c[1],r=null;const at=X=>{const w=78.5+X,z=-4-.12*X,u=1-X/c[1];return{x:p[0]+d[0]*w+o.P.r[0]*z,z:p[2]+d[2]*w+o.P.r[2]*z,y:c[0]*u*u-this.GR};};for(let i=0;i<12;i++){const X=(lo+hi)/2;r=at(X);r.w=wat(r.x,r.z)/D.k;if(r.y>r.w+up)lo=X;else hi=X;}
  const e=D.p([r.x,0,r.z]);return[e[0],r.w*D.k-S.SEA,e[2]];},
 // the small spray of 38n_i_bowspray.js at the stem of the ship at anchor: her bow leaves the water here
 dry(o,f){const n=f-this.off();return !!(JOURNEY||JX)&&o.row[0]==='tanker'&&n>2590&&n<this.B;},
 // ---- shapes of the boats inside the storm: those of the fleet, the sails reefed
 kit(kind){const c=this.kits||={};if(c[kind])return c[kind];const fin=SHIPKIT.finish;let K;SHIPKIT.finish=function(o){if(kind==='sail')STORMBOAT.reef(o);return fin.call(this,o);};try{K=kind==='sail'?SHIPKIT.yacht(1):SHIPKIT.trawler(1);}finally{SHIPKIT.finish=fin;}return c[kind]=K;},
 // the great sail tied down to a third, the front one to a storm jib; the seams that were lines on them go
 reef(o){const H=.72,c=cos(rad(9)),s=sin(rad(9)),up=(y,z)=>[y*c+z*s,-y*s+z*c],dn=(y,z)=>[y*c-z*s,y*s+z*c],fit=(x,y,z)=>x<.95?[1.01+(x-1.01)*.80,H+1.15+(y-H-1.15)*.40,z*.55]:[5.2+(x-5.2)*.52,H+.75+(y-H-.62)*.42,z*.5],T=o.G.T;
  // which sail a corner belongs to: the front one lies before the mast or beyond its own foot
  let part=0;for(let i=0;i<T.length;i+=14){if(T[i+10]!==11)continue;const[y,z]=up(T[i+1],T[i+2]),red=T[i+11]>T[i+13]*2,q=red?[5.2+(T[i]-5.45)*.55,H+.80+(y-H-.62)*.45,z*.45]:[1.01+(T[i]-1.01)*.80,H+1.15+(y-H-1.15)*.40,z*.6],[a,b]=dn(q[1],q[2]);T[i]=q[0];T[i+1]=a;T[i+2]=b;part++;}
  // a stout short mast for heavy weather, a little higher than the reefed sails need; with it come down its spreaders and all the wires. A line of its own keeps it readable from far off
  o.F.line([[1.15,...dn(H,0)],[1.05,...dn(H+12.4,0)]],.095,[226,222,208]);
  {const low=(P,i)=>{const[y,z]=up(P[i+1],P[i+2]);if(y>H+1.3){const[a,b]=dn(H+1.3+(y-H-1.3)*.5,z);P[i+1]=a;P[i+2]=b;}};for(let i=0;i<o.F.T.length;i+=14)low(o.F.T,i);const q=o.F.Q;for(let i=0;i<q.length;i+=11)low(q,i);for(let i=0;i<q.length;i+=44){const d=V.norm([0,1,2].map(k=>q[i+22+k]-q[i+k]));for(let j=0;j<4;j++)for(let k=0;k<3;k++)q[i+j*11+3+k]=d[k];}}
  const Q=o.F.Q,J=[],bad=i=>{const r=Q[i*11+8],g=Q[i*11+9],b=Q[i*11+10];return abs(r-222*.72/255)<.01&&abs(g-214*.72/255)<.01||abs(r-166*.72/255)<.01&&abs(g-58*.72/255)<.01;};for(const j of o.F.J)if(!bad(j))J.push(j);if(J.length%3===0)o.F.J=J;return part;},
 near(){return this.nr||=this.NEAR.map(([kind,x,z,h,k],i)=>{const K=this.kit(kind),S=STORMSEA,d=[sin(rad(h)),cos(rad(h))],r=[d[1],-d[0]],
   // it does not stand still: the water carries it round with every wave, and it drifts a little
   p=n=>{const u=[x+d[0]*(n-2820)*.012,z+d[1]*(n-2820)*.012],e=S.disp(u,n/30,S.env(u));return[u[0]+e[0]*.55,u[1]+e[2]*.55];};return{kind,K,k,p,d,r,i,t:this.table({kind,p,d,r,L:K.L*k,B:K.S.B*2*k,lee:kind==='sail'?1:-1})};});},
 // matrix of such a boat, in the axes of the storm
 pose(b,n){const[y,a,c,l]=this.read(b.t,n),[x,z]=b.p(n),h=rad(5)*noise1(n*.017+b.i*7),ch=cos(h),sh=sin(h),d=[b.d[0]*ch-b.d[1]*sh,b.d[0]*sh+b.d[1]*ch],r=[d[1],-d[0]],k=b.k;return{m:M.mul(new Float32Array([d[0]*k,0,d[1]*k,0, 0,k,0,0, r[0]*k,0,r[1]*k,0, x,y-STORMSEA.SEA,z,1]),M.mul(M.rz(a),M.rx(c))),l};},
 // ---- drawn into the picture of the storm sea, with its depth
 draw({n,q,look,uni,D}){if(n<2585||n>2948)return;const g=gl,f=[-q.m[8],0,q.m[10]],U={...uni,...look,uNoi:cloudTile(),uFl:q.m,uPos:q.pos,uF:q.F,uAsp:ASP,uT:n/30,uSea:STORMSEA.SEA,uGlow:[.84,.90,1],uGl:.35*sstep(2690,2760,n),uGx:.1,uDep:POST.dep||POST.env.tex[1],uScn:D?q.k:0,uN:n};
  const see=(x,z,R)=>{const v=[x-q.pos[0],z-q.pos[2]],w=v[0]*f[0]+v[1]*f[2];return w>-R&&Math.hypot(...v)<760;};
  if(n>2600){this.p||=new Prog('stormboat',FS_STBOAT,VS_STBOAT);this.pl||=new Prog('stormline',FS_STLINE,VS_STLINE);const L=this.near().filter(b=>see(...b.p(n),14)),P=L.map(b=>this.pose(b,n));
   L.forEach((b,i)=>{const s=b.kind==='sail'?[.36,.09,.08]:[.14,.36,.45];this.p.use({...U,uM:P[i].m,uHu:s,uFh:b.kind==='sail'?.32:1});b.K.b.draw();if(b.K.f)b.K.f.draw();if(b.K.mv)b.K.mv.draw();});
   g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);L.forEach((b,i)=>{if(b.K.w){this.pl.use({...U,uM:P[i].m,uRy:H});b.K.w.draw();}});
   // the lamps: the fishing boat's working lamp hangs from its frame and swings, the sailing boat has one at the mast top
   this.pg||=new Prog('stormlamp',FS_STLAMP,VS_STLAMP);this.qd||=new Mesh(new Float32Array([-1,-1,1,-1,1,1,-1,1]),[2],[0,1,2,0,2,3]);L.forEach((b,i)=>{const m=P[i].m,at=(x,y,z)=>[0,1,2].map(c=>m[c]*x+m[4+c]*y+m[8+c]*z+m[12+c]),lp=b.kind==='sail'?[[1.05,7.62,1.21],[1,.93,.80],.9]:null,l=P[i].l,q_=lp?at(...lp[0]):at(-3.35,3.35-.62*cos(l),-.62*sin(l));
     this.pg.use({...U,uAt:[...q_,b.kind==='sail'?.10:.24],uCol:lp?lp[1]:[1,.76,.44]});this.qd.draw();});}
  else{g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);}
  if(n<2764)this.wet(n,U,see);this.spray(n,U,see);g.depthMask(true);g.disable(g.BLEND);},
 // white water on the ships of the world D, laid over their picture: waves that climb the side, water that runs over the deck and out through the scuppers
 wet(n,U,see){const f=n+this.off(),st=STORMSEA;for(const o of SHIPS.list(f)){if(!o.K.fl)continue;const q=this.ship(o,f);if(!q)continue;const{t,D}=q,k=D.k,p=D.p(o.P.p);if(!see(p[0],p[2],o.K.L*k*.6))continue;const m=this.mat(o,f);if(!m)continue;
   const S=new Float32Array(16);for(let c=0;c<3;c++){const v=D.dir([m[c*4],m[c*4+1],m[c*4+2]]);S[c*4]=v[0]*k;S[c*4+1]=v[1]*k;S[c*4+2]=v[2]*k;}S[12]=p[0];S[13]=m[13]*k+st.rise(n)-st.SEA;S[14]=p[2];S[15]=1;const E=t.ev.filter(e=>e.n<=n).slice(-2).map(e=>[(n-e.n)/30,e.s]).reverse();while(E.length<2)E.push([99,0]);
   (this.pw||=new Prog('stormwet',FS_STWET,VS_STWET)).use({...U,uM:S,uEv:[...E[0],...E[1]],uSh:[o.K.L*.5,o.K.S.H,k,sstep(2575,2625,n)*(o.K.L>100?1:.5)]});o.K.b.draw();}},
 // sheets of spray, thrown up where a bow went under: for the boats here and for the ships of the world D alike
 spray(n,U,see){const E=[],life=78,add=(t,bw,lift)=>{for(const e of t.ev){const a=n-e.n;if(a<0||a>life)continue;const o=t.o,[x,z]=o.p(e.n);if(!see(x,z,o.L))continue;const c=this.read(t,e.n),big=o.L>100;E.push({e,o,big,K:t.K,at:[x+o.d[0]*o.L*.47,c[0]+c[1]*o.L*.46-STORMSEA.SEA,z+o.d[1]*o.L*.47]});}};
  for(const k in this.S||{}){const t=this.S[k];if(n<2764)add(t);}if(n>2600)for(const b of this.near())add(b.t);
  // a little of it again and again where the anchor chain of the great ship cuts through the waves
  if(n<2764){const o=SHIPS.list(n+this.off()).find(o=>o.K.fl&&o.row[0]==='tanker');if(o){const at=n>2600&&this.dip(o,n+this.off());if(at&&see(at[0],at[2],20))for(let i=Math.ceil((n-66)/6);i*6<=n;i++){const s=abs(noise1(i*1.7+5));E.push({e:{n:i*6,s:.1+.5*s},o:{d:[.25,.25],r:[.25,-.25],B:.9},K:{sp:.34+.3*s},few:34,at});}}}
  if(!E.length)return;
  this.ps||=new Prog('stormspray',FS_BTSPR,VS_BTSPR);if(!this.va){const g=gl;this.va=g.createVertexArray();g.bindVertexArray(this.va);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindVertexArray(null);}
  this.ps.use({...U,uPuf:sprayPuff(),uRy:H});gl.bindVertexArray(this.va);for(const{e,o,big,few,K,at}of E){this.ps.set('uAt',[...at,(n-e.n)/30]);this.ps.set('uDr',[o.d[0],o.d[1],o.r[0],o.r[1]]);this.ps.set('uSz',[K.sp*(.55+.6*e.s),o.B*.5,e.s,e.n%97]);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,few||(big?420:230));}gl.bindVertexArray(null);},
};
STORMSEA.THINGS.push(o=>STORMBOAT.draw(o));
const G_STPROJ=`uniform mat4 uFl;uniform vec3 uPos;uniform float uF,uAsp;vec4 proj(vec3 p){vec3 v=p-uPos;v=transpose(mat3(uFl))*vec3(v.xy,-v.z);float w=-v.z;return vec4(v.x*uF/uAsp,v.y*uF,w*1.00002-.6,w);}`;
const G_STVS=`#version 300 es
precision highp float;precision highp int;uniform float uT,uSea;uniform mat4 uM;
`+G_STPROJ;
// the hulls: paint in the grey light under the cloud, wet and shining low down, white water where a wave climbs them
const VS_STBOAT=G_STVS+G_STORMSEA+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aU;layout(location=3)in vec4 aM;uniform float uN;out vec3 vP,vN,vL;out float vH;out vec4 vU;flat out float vM;flat out vec3 vC;
void main(){vec3 p=aP,n=aN;int m=int(aM.x+.5);if(m==12||m==19){gl_Position=vec4(9.,9.,9.,1.);return;}
 if(m==13){float k=aU.x,a=uT*13.-k*7.+aU.y*2.3;p.z+=k*(.30*sin(a)+.16*sin(a*1.9+1.))*aU.w;p.y+=(.10*sin(a*.7)-k*k*.10)*aU.w;}
 else if(m==16){float a=uT*aU.z;vec2 d=p.xz-aU.xy,c=vec2(cos(a),sin(a));p.xz=aU.xy+vec2(d.x*c.x-d.y*c.y,d.x*c.y+d.y*c.x);n.xz=vec2(n.x*c.x-n.z*c.y,n.x*c.y+n.z*c.x);}
 else if(m==11)p.z+=.05*sin(uT*11.+p.x*2.1+p.y*1.3);
 vL=p;vec4 w=uM*vec4(p,1.);vP=w.xyz;vN=mat3(uM)*n;vU=aU;vM=aM.x;vC=aM.yzw;vH=p.y<3.?w.y+uSea-stormH(w.xz,uN):9.;gl_Position=proj(vP);}`;
const G_STLIT=`uniform sampler2D uDep;uniform float uScn,uFog;uniform vec3 uFoam;
void hid(vec3 p){if(uScn>0.){float z=texelFetch(uDep,ivec2(gl_FragCoord.xy),0).z*uScn;if(z>0.&&z<2e4*uScn&&z<length(p-uPos)-1.2)discard;}}
vec3 mist(vec3 c,vec3 p){vec3 e=p-uPos;float t=length(e),hz=1.-exp(-pow(t/uFog,1.25));return mix(c,mix(uLo,uHi,smoothstep(.0,.35,e.y/t)),hz*.97);}
`;
const FS_STBOAT=G_RSEA+G_STLIT+`in vec3 vP,vN,vL;in float vH;in vec4 vU;flat in float vM;flat in vec3 vC;uniform vec3 uHu;uniform float uFh;/* how high the foam climbs: the low hull of the sailing boat would be spotted all over by it */layout(location=0)out vec4 o;
void main(){hid(vP);int m=int(vM+.5);vec3 V=normalize(uPos-vP),n=normalize(vN),c=vC;if(dot(n,V)<0.)n=-n;float px=length(fwidth(vL)),g=nz(vL.xy*.31+vL.z*.17),g2=nz(vec2(vL.x*.9+vL.z*.7,vL.y*.35)),em=0.;
 if(m==1){c=mix(uHu,vC,.35);c=mix(c,vec3(.33,.12,.09),1.-smoothstep(.10,.10+px+.03,vL.y));c*=.80+.35*g;c=mix(c,vec3(.34,.20,.12),.35*smoothstep(.58,.80,g2));}
 else if(m==2){float s=fract(vL.z*4.2);c*=mix(.70+.40*smoothstep(.03,.12,s)*smoothstep(.97,.88,s),1.,smoothstep(.05,.2,px))*(.85+.3*g);}
 else if(m==4||m==5||m==6){vec2 q=vec2(vL.x+vL.z*.7,vL.y);float w=m==6?smoothstep(.42,.36,abs(fract(q.x*1.05)-.5))*smoothstep(.36,.30,abs(fract(q.y*1.0+.1)-.55)):1.;c=mix(c,vec3(.05,.07,.09),m==6?w*.85:.75);em=(m==4?.55:.25*w)*step(0.,1.);}
 else if(m==11){c=mix(c,vec3(.52,.24,.16),step(c.g*2.,c.r)*.6)*(.86+.22*g);}
 float wet=smoothstep(2.6+1.6*g,.2,vH),up=.5+.5*n.y;vec3 li=mix(uLo*.52,uHi*.50+uLo*.95,up)*1.34+uLo*.42*max(0.,dot(n,normalize(vec3(-.45,.55,-.55))));c*=mix(1.,.62,wet*.8);c*=li*(m==11?1.18:1.);
 float rim=pow(1.-max(0.,dot(n,V)),3.);c=mix(c,skyc(reflect(-V,n)),(.06+.30*wet+(m==4||m==14?.22:0.))*(.25+.75*rim));
 // a warm light burns in the wheelhouse
 c+=vec3(1.,.66,.33)*em*.55;if(m==17)c=vec3(1.,.90,.70);
 // foam that climbs the side, torn, and runs down again in threads
 float t=uT,f0=nz(vec2(vL.x*.33+vL.z*.2,vL.y*.22-t*.10)),f1=nz(vec2(vL.x*1.3,vL.y*.30+t*.42)),hi_=(.30+2.1*smoothstep(.40,.72,f0))*uFh,f=smoothstep(hi_,hi_*.35,vH)*smoothstep(.30,.62,f1*.6+f0*.5);f=max(f,.55*smoothstep(3.2*uFh,.6*uFh,vH)*smoothstep(.60,.76,f1));if(m==11||m==13||m==17)f=0.;c=mix(c,uFoam*(.62+.38*up),clamp(f,0.,.94));
 o=vec4(max(mist(c,vP),0.),1.);}`;
const VS_STLINE=G_STVS+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aT;layout(location=2)in vec2 aS;layout(location=3)in vec3 aC;uniform float uRy;out vec3 vP;out float vA;flat out vec3 vC;
void main(){vec3 p=(uM*vec4(aP,1.)).xyz,t=normalize(mat3(uM)*aT),v=uPos-p;float k=length(uM[1].xyz),px=length(v)/(uF*uRy*.5),r=aS.y*k,h=max(r,.62*px);vec3 s=normalize(cross(t,v)+1e-6);vP=p+s*aS.x*h;vA=min(1.,r/h)*smoothstep(.02,.10,r/px);vC=aC;gl_Position=vA<.004?vec4(9.,9.,9.,1.):proj(vP);}`;
const FS_STLINE=G_RSEA+G_STLIT+`in vec3 vP;in float vA;flat in vec3 vC;layout(location=0)out vec4 o;void main(){hid(vP);o=vec4(mist(vC*(uHi*.5+uLo*.9),vP)*vA,vA);}`;
// the white water on a ship that another shader has painted: only what lies on it, times its cover. uEv: age and strength of the last two dives of the bow | uSh: half length, height of the deck, metres a unit, strength
const VS_STWET=G_STVS+G_STORMSEA+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=3)in vec4 aM;uniform float uN;out vec3 vP,vN,vL;out float vH;void main(){int m=int(aM.x+.5);if(m>=11&&m!=14){gl_Position=vec4(9.,9.,9.,1.);return;}vL=aP;vec4 w=uM*vec4(aP,1.);vP=w.xyz;vN=aN;vH=aP.y<uSea+20.?w.y+uSea-stormH(w.xz,uN):99.;gl_Position=proj(vP);}`;
const FS_STWET=G_RSEA+G_STLIT+`in vec3 vP,vN,vL;in float vH;uniform vec4 uEv,uSh;layout(location=0)out vec4 o;
// noise along the ship that never repeats: the tile of nz does so every one or two metres here, and on a long hull that looks like a rope
float r1(float n){return fract(sin(n*12.9898)*43758.5453);}float w1d(float x){float i=floor(x),f=x-i;return mix(r1(i),r1(i+1.),f*f*(3.-2.*f));}
void main(){float ds=length(vP-uPos);if(uScn>0.){float z=texelFetch(uDep,ivec2(gl_FragCoord.xy),0).z*uScn;if(z>0.&&z<2e4*uScn&&abs(z-ds)>.35+.006*ds)discard;}
 vec3 u=vL,n=normalize(vN);float k=uSh.z,X=u.x/uSh.x,t=uT,px=length(fwidth(vP)),big=smoothstep(20.,60.,uSh.x),f=0.,film=0.,bow=smoothstep(.45,1.,X);
 float a0=nz(vec2(u.x*.11*k,t*.05)+u.z*.01),a1=nz(vec2(u.x*mix(.20,.47,big)*k+t*.11,u.y*mix(.42,.18,big)*k-t*.22)),a2=nz(vec2(u.x*mix(.43,1.1,big)*k-t*.17,u.y*mix(.9,.5,big)*k+t*.35));a2=mix(a2,.5,smoothstep(.15,.6,px));float tuft=1.;
 if(big>.5){float m=u.x*k+step(u.z,0.)*371.,g0=w1d(m*.11+t*.13),g1=w1d(m*.31-t*.21+7.),g2=w1d(m*.83+t*.47+19.),y=u.y*k;vec2 q=vec2(m*.083+g0*.45,y*.12-t*.07+g0*.22);a0=g0*.6+g1*.4;a1=nz(q)*.55+nz(q*2.63+vec2(.37,t*.05))*.45;a2=mix(nz(q*5.71+vec2(.71,t*.11)),.5,smoothstep(.15,.6,px));tuft=mix(.30,1.75,smoothstep(.20,.85,g1*.45+g2*.30+g0*.25));}
 vec2 E=uEv.yw*exp(-uEv.xz*vec2(.55));
 if(abs(n.y)<.6){// the side: a torn edge of foam that rises and sinks, higher at the bow when it goes under
  float hi_=(mix(.22,.5,big)+mix(1.0,3.4,big)*smoothstep(.40,.70,a0)*(.5+.5*sin(t*1.7+u.x*.35))+mix(1.6,8.,big)*bow*bow*(uEv.y*exp(-uEv.x*1.1)+uEv.w*exp(-uEv.z*1.1)))*uSh.w*tuft;f=smoothstep(hi_,hi_*mix(.4,.1,big),vH+mix(.7,1.3,big)*(a1-.5))*smoothstep(.34,.60,a1*.55+a2*.5)*step(-1.,vH);
  // out of the scuppers: white threads down the side, one after the other from the bow aft
  float c=3.7/k,id=floor(u.x/c),h=fract(sin(id*12.99)*43758.5),h2_=fract(h*91.7),e0=(fract(u.x/c)-.5+.85*(h2_-.5))*c*k,fall=(uSh.y-u.y)*k,wv=.22*(nz(vec2(h*9.+fall*.05,t*.8))-.5)*fall*.35,w=(.10+.16*h)*(1.+.42*fall),e=abs(e0+wv),w1=max(w,.9*px),dl=(1.-X)*uSh.x*k/14.;vec2 A=uEv.xz-dl-.5;
  vec2 g=uEv.yw*smoothstep(0.,.8,A)*exp(-max(A,0.)*.30);float s=max(g.x,g.y)*smoothstep(w1,w1*.35,e)*(w/w1)*smoothstep(uSh.y-.05,uSh.y-.35,u.y)*step(.42,h);s*=smoothstep(.34,.66,nz(vec2(h*7.+e0*.35,-fall*.10+t*1.1))*.6+nz(vec2(h*3.+e0*1.9,-fall*.33+t*2.6))*.4)*(1.-.86*smoothstep(.5,9.,fall));s*=step(X,.935);f=max(f,s*big*.72);}
 else if(n.y>.6&&u.y>uSh.y-.7&&u.y<uSh.y+1.6){// the deck: the water comes over the bow, runs aft and to the sides, thinner and thinner
  float d=(1.-X)*uSh.x*k,q1=nz(vec2(u.x*.09*k+t*.9,u.z*.16*k)),q2=nz(vec2(u.x*.31*k+t*2.1,u.z*.42*k+.3));q2=mix(q2,.5,smoothstep(.3,1.2,px));vec2 A=uEv.xz,fr=smoothstep(0.,9.,A*15.-d+8.*(q1-.5))*exp(-d/(uSh.x*k*.75));vec2 g=uEv.yw*fr*exp(-A*.42);float s=max(g.x,g.y);film=clamp(s*1.5,0.,1.);f=smoothstep(.72-.62*s,.98-.55*s,q1*.55+q2*.5)*smoothstep(.02,.2,s);}
 f=clamp(f,0.,.92);film*=.45*(1.-f);if(f+film<.004)discard;vec3 V=normalize(uPos-vP);vec3 c=uFoam*(.70+.30*max(0.,n.y))*f+skyc(reflect(-V,vec3(0.,1.,0.)))*.55*film;float al=f+film;o=vec4(mist(c/al,vP)*al,al);}`;
// a lamp: its bright glass and the light it gives to the wet air
const VS_STLAMP=G_STVS+`layout(location=0)in vec2 aQ;uniform vec4 uAt;out vec2 vQ;out vec3 vP;void main(){vec3 p=uAt.xyz,v=normalize(uPos-p),s=normalize(cross(vec3(0.,1.,0.),v)),u=cross(v,s);vQ=aQ*12.;vP=p+(s*aQ.x+u*aQ.y)*uAt.w*12.+v*.3;gl_Position=proj(vP);}`;
const FS_STLAMP=G_RSEA+G_STLIT+`in vec2 vQ;in vec3 vP;uniform vec3 uCol;layout(location=0)out vec4 o;void main(){hid(vP);float r=length(vQ),t=length(vP-uPos),a=max(smoothstep(1.25,.75,r),.42*pow(max(0.,1.-r/12.),3.)+.35*exp(-r*r*.16))*exp(-t/uFog);if(a<.004)discard;o=vec4(mix(uCol,vec3(1.,.97,.90),smoothstep(1.6,.6,r))*a,a);}`;
// spray: a fan of torn water. uAt: place and age (seconds) | uDr: forward and to the side | uSz: size, half the width, strength, number of the throw
const VS_BTSPR=G_STVS+`layout(location=0)in vec2 aQ;uniform vec4 uAt,uDr,uSz;uniform float uRy;out vec2 vQ;out vec3 vP;out float vA;flat out vec2 vS;float h1(float n){return fract(sin(n)*43758.5453);}
void main(){float i=float(gl_InstanceID),s=i*3.17+uSz.w*7.3,u=h1(s+1.),v=h1(s+2.),w=h1(s+3.),k=h1(s+4.),g=h1(s+5.)<.5?-1.:1.,K=uSz.x;bool dr=k<.42;
 float a=uAt.w-.28*h1(s+8.),L=(dr?1.5:2.1)*(.7+.5*w);if(a<0.||a>L){gl_Position=vec4(9.,9.,9.,1.);vQ=vec2(0.);vP=vec3(0.);vA=0.;vS=vec2(0.);return;}
 vec3 F=vec3(uDr.x,0.,uDr.y),S=vec3(uDr.z,0.,uDr.w)*g,wi=vec3(-.18,0.,-1.);
 vec3 p=uAt.xyz+S*uSz.y*(.15+.85*u)-F*uSz.y*2.2*u*u+vec3(0.,.3*K*w,0.),q=(S*(2.2+4.2*v)+F*(1.6-1.4*u)+vec3(0.,(3.6+7.*w*w)*(1.-.35*u),0.))*sqrt(K)*(.55+.75*uSz.z);
 float dg=dr?.35:1.25,e=(1.-exp(-dg*a))/dg;vec3 vel=q*exp(-dg*a)+wi*7.*(1.-exp(-dg*a*.8))-vec3(0.,(dr?8.2:3.2)*a,0.);p+=q*e+wi*7.*(a-e)*.8-vec3(0.,(dr?4.1:1.6)*a*a,0.);
 float ds=length(p-uPos),px=ds/(uF*uRy*.5),r=dr?.055*K*(.6+w):K*(.34+.5*v)*(.6+1.1*a),r0=r;r=max(r,.8*px);float f=a/L;vA=(dr?.80*(1.-smoothstep(.6,1.,f)):.50*smoothstep(0.,.10,f)*pow(1.-f,1.3))*pow(r0/r,1.6)*smoothstep(1.5,5.,ds);
 vec3 V=normalize(uPos-p),up=dr?normalize(vel-V*dot(vel,V)+1e-4):vec3(0.);float A=6.2832*h1(s+6.);vec3 x=normalize(cross(vec3(0.,1.,0.),V)),y=cross(V,x);if(dr){y=up;x=normalize(cross(y,V));}else{vec3 x0=x;x=x0*cos(A)+y*sin(A);y=y*cos(A)-x0*sin(A);}
 vQ=aQ;vS=vec2(k*97.,dr?1.:0.);vP=p+x*aQ.x*r+y*aQ.y*(r+(dr?length(vel)*.012:0.));gl_Position=vA<.004?vec4(9.,9.,9.,1.):proj(vP);}`;
const FS_BTSPR=G_RSEA+G_STLIT+`in vec2 vQ;in vec3 vP;in float vA;flat in vec2 vS;uniform sampler2D uPuf;layout(location=0)out vec4 o;void main(){hid(vP);float r=length(vQ);if(r>1.)discard;int k=int(vS.x)&3;vec4 w=textureLod(uPuf,(clamp(vQ*.72,-.98,.98)*.5+.5+vec2(k&1,k>>1))*.5,1.5);float a=vS.y>.5?1.-r*r:w.x*smoothstep(1.,.5,r);a*=vA;if(a<.003)discard;vec3 c=mist(uFoam*(.80+.16*vQ.y),vP);o=vec4(c*a,a);}`;
