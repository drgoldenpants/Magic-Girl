// ---------- the one flight: the back of the skirt lies on the straw ----------
// The simulated skirt ends as a hard edge in front of the bristles. Here its back is laid down as cloth that is sat on: from her hips it goes down behind her on to the binding, runs back over the first part of
// the straw, lies round its top and falls down on both sides in folds. A pure function of the picture (her pose, the broom, the wind of that moment): the same from every start, nothing is carried over, nothing jumps.
// Works on the fine mesh, after the folds (27g) and after the skirt has been closed towards the eye (27h); the short film never comes here.
const DRESSSEAT={
 V0:.30,        // height on the skirt (0 belt, 1 hem) from which the cloth is laid
 ALL:1.35,END:2.3, // way round (radians from the middle of the back): laid fully up to ALL, not at all from END
 GAP:.0035,     // metres between the pressed straw and the cloth
 on:true,
 // ---- the bundle of straw. With the living straw (27m) it is STRAWLIFE.surface; else the resting shape of path() in 26_rider_gpu.js. A function of the way s along the unbent brush (.41 .. 1.27) ->
 // {p: middle, x, y, z: right, up, along, R: half width, H: half height} in the broom's own space
 rest(b){const[len,rad,yaw,pit]=b.br,q=b.bq,bs=b.bs||BROOM0.bs,lq=(len-.1)/.9,cy=cos(yaw),sy=sin(yaw),cp=cos(pit),sp=sin(pit),cap=max(.05,(.1235*rad*(1+.42*q[3])-.0440)*3.4),
   along=t=>.41+.86*(t*lq+.1*(1-lq)*(1-exp(-10*t))),
   at=(x,y,t)=>{const k=sstep(.08,.62,t)*t,Y=y-.010*k*k+q[1]*k,z=along(t)-.46;if(z<=0)return[x,Y,z+.46];const o0=x*cy+z*sy,o2=z*cy-x*sy,w=sstep(0,.12,z);return[mix(x,o0,w),mix(Y,Y*cp+o2*sp,w),mix(z,o2*cp-Y*sp,w)+.46];};
  return s=>{const t=max(0,(s-.41)/.86),r=.945*min((.040+.135*Math.pow(t,.85)+.02*sin(PI*min(t,1)))*mix(1,rad*(1+q[3]*t),sstep(.12,.40,t)),.0445+cap*max(0,t-.118)),p=at(0,0,t),d=V.norm(V.sub(at(0,0,t+.03),at(0,0,max(0,t-.03)))),x=V.norm(V.sub(at(.03,0,t),at(-.03,0,t))),y=V.cross(d,x);return{p,x,y,z:d,R:r,H:r*mix(1,bs[0],sstep(.10,.45,t))};};},
 alive(n,b){const K=24,o=STRAWLIFE.surface(n,b,K),V3=(a,c,f)=>[mix(a[0],c[0],f),mix(a[1],c[1],f),mix(a[2],c[2],f)];return s=>{const x=clamp((s-.41)/.86*K,0,K-1e-4),i=floor(x),f=x-i,a=o[i],c=o[i+1],p=V3(a.c,c.c,f),d=V.norm(V.sub(o[min(K,i+2)].c,o[max(0,i-1)].c)),x_=V.norm(V.cross([0,1,0],d)),y=V.cross(d,x_);
  return{p,x:x_,y,z:d,R:mix(a.r,c.r,f),H:max(.03,V.dot(V.sub(V3(a.top,c.top,f),p),y))};};},
 // the same as a table over z (metres behind her), every 8 mm: middle, half width, half height with binding and gap, axis
 table(it,n){const f=typeof STRAWLIFE!=='undefined'?this.alive(STRAWLIFE.now,it.broom||BROOM0):this.rest(it.broom||BROOM0),D=BROOMBACK.of(it),N=72,z0=.34,dz=.008,T=new Float32Array(N*7);let L=[];for(let i=0;i<=60;i++){const s=.41+i*.0145,q=f(s);let{p,x,y}=q;if(D){p=M.pt(D,p);x=M.dir(D,x);y=M.dir(D,y);}L.push([p[2],p[0],p[1],q.R,q.H??q.R,x[1],y[0]]);}
  for(let i=0,k=0;i<N;i++){const z=z0+i*dz;while(k<L.length-2&&L[k+1][0]<z)k++;const a=L[k],b=L[k+1],t=clamp((z-a[0])/max(1e-5,b[0]-a[0]),0,1),bind=.0620*sstep(.36,.41,z)*(1-sstep(.525,.56,z));for(let c=1;c<7;c++)T[i*7+c]=mix(a[c],b[c],t);T[i*7+3]=max(T[i*7+3],bind);T[i*7+4]=max(T[i*7+4],bind);}
  // evened out along the brush, so that the step at the binding does not print through as an edge
  for(let r=0;r<3;r++)for(const c of[3,4]){let p=T[c];for(let i=1;i<N-1;i++){const v=T[i*7+c];T[i*7+c]=max(v,.25*p+.5*v+.25*T[i*7+7+c]);p=v;}}
  return{T,N,z0,dz,read(z,o){const x=clamp((z-z0)/dz,0,N-1.001),i=floor(x),t=x-i,a=i*7,b=a+7;for(let c=1;c<7;c++)o[c]=T[a+c]+(T[b+c]-T[a+c])*t;return o;}};},
 // ---- the points of the skirt that are laid: way round a, share u of the way from V0 to the hem, share of the change
 at(D){if(D.st)return D.st;const F=DRESSFOLD.at(D),hem=D.T.find(t=>t.k==='hem').L,R=D.RF,NB=96,hv=new Float32Array(NB),hw=new Float32Array(NB),y0=DRESSFOLD.y0,y1=DRESSFOLD.y1;
  for(const i of hem){const a=Math.atan2(R[3*i],R[3*i+2]),x=(a/TAU+.5)*NB;for(let k=-3;k<=3;k++){const j=floor(x)+k,w=exp(-.5*(j+.5-x)**2);hv[(j+NB)%NB]+=w*(y0-R[3*i+1])/(y0-y1);hw[(j+NB)%NB]+=w;}}for(let j=0;j<NB;j++)hv[j]/=hw[j];
  const hemV=a=>{const x=(a/TAU+.5)*NB-.5,i=floor(x),t=x-i;return hv[(i+NB)%NB]*(1-t)+hv[(i+1+NB)%NB]*t;},l=[],a=[],u=[],w=[],v=[],ri=[],rb=[],rw=[],sum=new Float32Array(NB);
  for(let k=0;k<F.l.length;k++){const A=F.a[k],q=(F.v[k]-this.V0)/(hemV(A)-this.V0);
   if(abs(F.v[k]-this.V0)<.035){const x=(A/TAU+.5)*NB,g=exp(-.5*((F.v[k]-this.V0)/.014)**2);for(let j=-4;j<=4;j++){const b=floor(x)+j,c=g*exp(-.5*((b+.5-x)/1.6)**2);ri.push(3*F.l[k]);rb.push((b+NB)%NB);rw.push(c);sum[(b+NB)%NB]+=c;}}
   if(q<=0||abs(A)>=this.END)continue;l.push(F.l[k]);a.push(A);v.push(F.v[k]);u.push(min(q,1));w.push((1-sstep(this.ALL,this.END,abs(A)))*sstep(0,.40,q));}
  for(let k=0;k<rw.length;k++)rw[k]/=sum[rb[k]];
  // neighbours among the laid points
  const no=new Int32Array(D.nf).fill(-1),E=[],cn=new Float32Array(l.length),I=D.S.idx,seen=new Set();l.forEach((i,k)=>no[i]=k);for(let i=0;i<I.length;i+=3)for(let c=0;c<3;c++){const p=no[I[i+c]],q=no[I[i+(c+1)%3]];if(p<0||q<0)continue;const g=p<q?p*65536+q:q*65536+p;if(seen.has(g))continue;seen.add(g);E.push(p,q);cn[p]++;cn[q]++;}
  // the points of the coarse mesh among them with their neighbours, and the two of them every other point lies between
  const n0=D.n0,pa=D.S.pa,co=[],ce=[],cc=new Float32Array(l.length),mid=[];l.forEach((i,k)=>{if(i<n0){co.push(k);return;}const p=no[pa[4*(i-n0)]],q=no[pa[4*(i-n0)+1]];if(p>=0&&q>=0){ce.push(p,q);cc[p]++;cc[q]++;}mid.push(k,p>=0?p:q>=0?q:-1,q>=0?q:p>=0?p:-1);});
  // for evening out the sides near the hem: the edges that run round her (not up and down, the cloth keeps its length), with their weights
  const er=[],ew=[],es=new Float32Array(l.length),em=l.map((_,k)=>.55*sstep(.30,.70,u[k])*sstep(.35,.60,abs(a[k]))*(1-sstep(1.9,2.2,abs(a[k]))));for(let i=0;i<E.length;i+=2){const p=E[i],q=E[i+1],g=exp(-(((u[p]-u[q])/.022)**2));if(g<.05||em[p]+em[q]===0)continue;er.push(p,q);ew.push(g);es[p]+=g;es[q]+=g;}
  return D.st={er:new Uint32Array(er),ew:new Float32Array(ew),es,em:new Float32Array(em),hemV,co:new Uint32Array(co),ce:new Uint32Array(ce),cc,mid:new Int32Array(mid),NB,E:new Uint32Array(E),cn,l:new Uint32Array(l),a:new Float32Array(a),u:new Float32Array(u),v:new Float32Array(v),w:new Float32Array(w),ri:new Uint32Array(ri),rb:new Uint8Array(rb),rw:new Float32Array(rw)};},
 // which way is down, seen from the broom (x right, y up, z back): in a climb the sides hang back along the bristles, in a bend hem and folds go to the lower side
 g:[0,-1,0],down(it){const d=V.norm(M.dir(M.invRigid(it.m),[0,-1,0]));this.g=[clamp(d[0],-.8,.8),d[1],clamp(d[2],-.35,1)];},
 // how low the eye stands behind her (0 .. 1): from about ten degrees above the broom downwards it would look between the two sides of the skirt under the straw at her soles. There they fall together
 eyeLow(it){if(!it.cam)return 0;const e=M.pt(M.invRigid(it.m),it.cam.pos),h=Math.hypot(e[0],e[2])+1e-6;return(1-sstep(.08,.24,e[1]/h))*sstep(.30,.70,e[2]/h);},
 // how wet she is, by the pictures of the flight: spray, the great wave, rain (as in 27m_straw_life.js)
 wet(n){const W=[[2690,0],[2768,.14],[2836,.34],[2851,.78],[2930,1],[3123,1],[3240,.62],[3400,.26],[3560,0]];if(n<=2690||n>=3560)return 0;let i=1;while(n>W[i][0])i++;const a=W[i-1],b=W[i];return mix(a[1],b[1],sstep(a[0],b[0],n));},
 // folds that begin where she sits and run back to the hem, metres: round ridges of uneven width with the cloth lying on the straw between them. They wander a little in the wind
 pleat(a,u,t){const b=a-.26*u*this.g[0]+u*(.030*sin(1.3*t+2*a)+.016*sin(2.3*t-3*u+a)),x=b*25+2.6*sin(b*2.3+.6)+1.7*sin(b*5.1+2)+.9*sin(b*11.+4),y=b*13.3+1.8*sin(b*3.1+1),c=.5+.5*sin(x),d=.5+.5*sin(y),big=.55+.45*sin(b*6.7+1.9),k=sstep(.02+.22*(.5+.5*sin(b*9.+3)),.70,u)*(.65+.35*u);
  return k*(.0150*c*Math.sqrt(c)*big+.0110*d*d);},
 // n: the picture as drawJourney is asked for it (69f_seat_clock.js). Picture of the finished film, which has no gaps where pictures of the flight are left out: clock of the wind
 n:0,clock(n){const p=n>=7000?LAP.X+n-6999:n>LAP.X?n+LAP.K-1:n;let m=p;for(const[a,b]of FILMSKIP)if(p>=b)m-=b-a;return m;},
 // share of the seat: at the landing until she rises from the stick and her leg comes over it (her act, 9138); then the dress worked out for it takes over
 share:it=>it.land?1-NIGHTFALL.g5(9100,9138,it.land):1,
 turn(n){/* the lap of the race has pictures of its own (7000 and on), for which the feeling of the ride knows no bend: there one long bend that comes and goes softly */if(n>=7000){const q=n-6999;return -22*glide5(0,40,q)*(1-glide5(LAP.K-40,LAP.K,q));}try{const q=RIDEFEEL.at(n);/* where pictures of the hills are left out the bend is read on both sides from another place: it fades before and comes back after */const v=this.clock(n),k=sstep(0,30,abs(v-1211.5));return q?q.turn*k:0;}catch(e){return 0;}},
 lay(D,X,it,O,n){const sh=this.share(it);if(sh<=0)return;const S=this.at(D),{NB,l,a,u,v,w}=S,B=this.table(it,n),o=new Float32Array(7),t=this.clock(n)/FPS,J=RIGDATA;
  // the ring at her hips where the cloth leaves her
  const A=new Float32Array(3*NB);for(let k=0;k<S.ri.length;k++){const i=S.ri[k],b=3*S.rb[k],c=S.rw[k];A[b]+=c*X[i];A[b+1]+=c*X[i+1];A[b+2]+=c*X[i+2];}
  const mid=3*(NB/2),zb=.5*(A[mid-1]+A[mid+2]),back=zb+.070;   // behind her: here the cloth comes down on the straw
  const zh=.5*(.870+back+Math.sqrt((.610-back)**2+.0009))-.004,gust=(.62+.24*sin(.83*t)+.14*sin(2.1*t+1))*(1-.6*this.wet(n)),slide=-.030*Math.tanh(this.turn(n)/45)+.045*this.g[0],hang=this.g[2],wet=this.wet(n),folds=DRESSFOLD.table();
  const cap=[];for(const[g,s]of[[0,'L'],[1,'R']]){const h=M.pt(O[12+g],J['hip'+s]),k=M.pt(O[14+g],J['kn'+s]),an=M.pt(O[14+g],J['an'+s]),foot=(x,y,z)=>M.pt(O[16+g],V.add(J['an'+s],[g?x:-x,y,z])),he=foot(0,-.092,.004),to=foot(.010,-.064,-.155);/* the shoe as it is in rider_body.bm: the heel 12 cm below the ankle, the tip 17 cm in front of it */cap.push([h,V.sub(k,h),.092,.080],[k,V.sub(an,k),.078,.046],[an,V.sub(he,an),.042,.042],[he,V.sub(to,he),.044,.038]);}for(const c of cap)c.push(V.dot(c[1],c[1]));
  const hip=V.mad(V.mul(V.add(cap[0][0],cap[4][0]),.5),[0,0,1],.005),rh=.128;
  // where a foot hangs lower than usual the skirt falls lower on that side too, so that it still covers the shoe
  const low=[0,1].map(g=>{const c=cap[g*4+3],y=min(c[0][1],c[0][1]+c[1][1])-.042;return .55*(-.168-y+Math.sqrt((-.168-y)**2+.0004));}).map(x=>.115*Math.tanh(x/.115));
  // the hem reaches farther back than her soles do
  const soles=max(...[2,3,6,7].map(c=>cap[c][0][2]))+.045,/* only with her feet wholly drawn up: where they stand lower the sides hang outside them, and half closed the hem would jerk (under water) */ vf=this.clock(n),shut=this.eyeLow(it)*(1-sstep(.022,.040,-min(cap[2][0][1]+cap[2][1][1],cap[6][0][1]+cap[6][1][1])))*(1-sstep(3270,3310,vf)*(1-sstep(3476,3490,vf)))/* not over the clouds and on the way down through them (until the city is there): the eye or her feet are just low enough for a few pictures only, and the hem would twitch */;
  // how far out her legs reach on either side, z metres behind her (every 2 cm): there the cloth hangs outside them
  const LG=[0,1].map(g=>{const T=new Float32Array(40);for(let i=0;i<40;i++){const z=.20+.02*i;let m=0;for(let c=g*4;c<g*4+4;c++){const[p,d,ra,rb]=cap[c];for(let e=0;e<=6;e++){const t=e/6,X_=(g?1:-1)*(p[0]+d[0]*t)+ra+(rb-ra)*t+.012,dz=(p[2]+d[2]*t-z)/(p[2]+d[2]*t<z?.095:.14);m=max(m,X_*(1-dz*dz));}}T[i]=m;}for(let r=0;r<2;r++){let q=T[0];for(let i=1;i<39;i++){const v=T[i];T[i]=.25*q+.5*v+.25*T[i+1];q=v;}}return T;}),
   leg=(z,s)=>{const x=clamp((z-.20)/.02,0,38.99),i=floor(x),T=LG[s<0?0:1];return(T[i]+(T[i+1]-T[i])*(x-i))*sstep(.02,.16,abs(s));};
  // cross-section of the laid cloth at z: round over the straw, then down, a little inwards. s: metres from the middle line, wide: half width where her hips still hold it apart
  const GAP=this.GAP,ct1=cos(1.72)*.9,st1=sin(1.72),c_=[0,0,0],cross=(z,s,wide)=>{B.read(z,o);const r=max(o[3]+GAP,wide,leg(z,s)),H=o[4]+GAP,q=abs(s),m=.5*(max(o[3]+GAP,.6*wide)+H),th=min(q/m,1.72),down=max(0,q-m*1.72);c_[0]=o[1]+(s<0?-1:1)*(r*sin(th)+down*ct1);c_[1]=o[2]+H*cos(th)-down*st1;c_[2]=z;};
  const N=l.length,Y=this.Y&&this.Y.length===3*N?this.Y:this.Y=new Float32Array(3*N);
  // three points of every column, all the way round in NC steps: at her hips, where the cloth comes down, at the hem
  const NC=400,CL=this.CL||=new Float32Array(9*(NC+1)),cs=NC/(2*this.END);
  for(let i=0;i<=NC;i++){const an=i/cs-this.END,aa=abs(an),x=(an/TAU+.5)*NB-.5,j=floor(x),f=x-j,i0=3*((j+NB)%NB),i1=3*((j+1+NB)%NB),e=9*i;for(let c=0;c<3;c++)CL[e+c]=A[i0+c]*(1-f)+A[i1+c]*f;
   // the hem: over the straw in the middle, then down and forwards, not quite even
   // (at the sides, where little width goes a long way down, the waves of the edge are small: else the hem runs back over itself in loops; and its lowest corner is round)
   // under: this side is the lower one in a bend. It hangs down by itself and gets no longer corner than it needs
   const even=1-sstep(.45,1.05,aa),under=sstep(.02,.68,(an<0?-1:1)*this.g[0]),sH=.385*Math.tanh(an*.90)-(an<0?-1:1)*(.050+.060*under)*sstep(1.0-.2*under,1.75-.3*under,aa)+slide*(1-.85*sstep(.6,1.1,aa)),edge0=(.35+.65*even)*.030*sin(3.7*an+.75)+even*(.017*sin(7.9*an+2.6)+.008*sin(15.1*an+.4)),/* no trough of the waves beside the straw: there the sky would show between straw and corner */edge=edge0+sstep(.30,.55,aa)*((1-shut)*(.5*(edge0+.006+Math.sqrt((edge0-.006)**2+.0001))-edge0)-.020*shut)/* closed under the straw it needs none, and the hem must not lean towards a low eye */,
    z_=zh-.080*Math.pow(aa,2.2)/(1-.02*aa)*(1-.75*max(0,hang))-.10*sstep(1.1,2,aa)*(1-.55*max(0,hang))+.075*max(0,hang)*sstep(.5,1.5,aa)+.045*this.g[0]*Math.tanh(an)+edge+.55*even*this.pleat(an,1,t)+.004*gust*sin(1.9*t+2.2*an),zs=soles+.030-(.30-.22*shut)*max(0,aa-1.15),zH=.5*(z_+zs+Math.sqrt((z_-zs)**2+.0004)),
    zK=back-.055*aa*aa,sK=.215*Math.tanh(an*.95)+.6*slide,wd=sstep(.95,1.9,aa);
   cross(zK,sK,.125+.035*min(aa,1)+.03*wd);CL.set(c_,e+3);cross(zH,sH,.02+.16*wd+max(0,hang)*(.055+.020*sin(6*an))*sstep(.40,1.1,aa)*(.3+.7*sstep(.10,.25,hang)));const lo=low[an<0?0:1]*sstep(.45,1.05,aa)*(1-.9*under);CL.set(c_,e+6);CL[e+7]-=lo;CL[e+4]-=.45*lo;
   // below the middle of the straw: the hem falls close beside it, and where the eye is low it follows the round of the straw to its underside, where both sides meet
   {const si=an<0?-1:1,dy=(o[2]-CL[e+7])/(o[4]+GAP),r=o[3]+GAP,fr=1-sstep(1.45,2.15,aa),m=sstep(-.60,.10,dy)*fr;CL[e+6]+=(o[1]+si*r*1.05-CL[e+6])*.96*m*(1-.7*sstep(.02,.07,low[an<0?0:1]));
    const w_=shut*sstep(-.1,.2,dy)*fr;if(w_>0){const c=dy<1?Math.sqrt(1-dy*dy):0;CL[e+6]+=(o[1]+si*(r*c*1.03-.032*sstep(.8,1.2,dy))-CL[e+6])*w_;}}}
  for(let k=0;k<N;k++){const q=u[k],x=(a[k]+this.END)*cs,i=min(NC-1,floor(x)),f=x-i,e=9*i,b0=(1-q)*(1-q),b1=2*q*(1-q),b2=q*q;for(let c=0;c<3;c++)Y[3*k+c]=b0*(CL[e+c]+(CL[e+9+c]-CL[e+c])*f)+b1*(CL[e+3+c]+(CL[e+12+c]-CL[e+3+c])*f)+b2*(CL[e+6+c]+(CL[e+15+c]-CL[e+6+c])*f);}
  for(let k=0;k<N;k++){const j=3*l[k],m=w[k]*sh;for(let c=0;c<3;c++)X[j+c]+=(Y[3*k+c]-X[j+c])*m;}
  // ---- folds and wind
  const Nn=D.sh.N;D.normals(X,D.S.idx,Nn,D.nf);
  // both worked out on a net (way round, way down) and read between its lines: over the free cloth, over the straw
  const NA=260,NU=14,F=this.FT||=new Float32Array(2*(NA+1)*(NU+1)),as=NA/(2*this.END),g1=1.2*sin(1.1*t);
  for(let i=0;i<=NA;i++){const an=i/as-this.END,vh=S.hemV(an)-this.V0;for(let j=0;j<=NU;j++){const q=j/NU,h=DRESSFOLD.height(an,this.V0+q*vh,t,folds),p=this.pleat(an,q,t),e=2*(i*(NU+1)+j);
    F[e]=(.55*h+1.25*p)*(1+.45*wet)+gust*q*q*.013*(.5+sin(5.1*t-6.5*q+3*an)*.5+.35*sin(8.3*t-9*q-4*an));F[e+1]=.06*h+.62*p+.0016*q*sin(31*an+3*sin(5*an))+gust*q*q*sstep(.70,1,q)*.007*(.5+.5*sin(3.7*t+4*an+g1))**2;}}
  for(let k=0;k<N;k++){const j=3*l[k],x=X[j],y=X[j+1],z=X[j+2];B.read(z,o);const dx=(x-o[1])/(o[3]+GAP),dy=(y-o[2])/(o[4]+GAP),lies=(1-sstep(1.02,1.5,Math.sqrt(dx*dx+dy*dy)))*sstep(-.35,.25,dy),
     xa=(a[k]+this.END)*as,xu=u[k]*NU,ia=min(NA-1,floor(xa)),iu=min(NU-1,floor(xu)),fa=xa-ia,fu=xu-iu,e0=2*(ia*(NU+1)+iu),e1=e0+2*NU+2,f=c=>(F[e0+c]*(1-fu)+F[e0+2+c]*fu)*(1-fa)+(F[e1+c]*(1-fu)+F[e1+2+c]*fu)*fa,h0=f(0),e=w[k]*sh*(h0+(f(1)-h0)*lies)*(1-.45*sstep(.75,1.15,abs(a[k]))*u[k]);
   X[j]=x+Nn[j]*e;X[j+1]=y+Nn[j+1]*e;X[j+2]=z+Nn[j+2]*e;}
  // ---- her hips and legs hold the cloth out: the push spreads softly through it, so that it lies over them like cloth and does not show their shape
  const G=this.G&&this.G.length===3*N?this.G:this.G=new Float32Array(3*N),G2=this.G2&&this.G2.length===3*N?this.G2:this.G2=new Float32Array(3*N),CP=this.CP||=new Float64Array(80);
  cap.forEach((c,i)=>CP.set([...c[0],...c[1],c[2],c[3],1/c[4],0],10*i));
  const push=k=>{const j=3*l[k],m=min(1,4*w[k])*sh,x0=X[j],y0=X[j+1],z0=X[j+2];let x=x0,y=y0,z=z0;
    const vx=x-hip[0],vy=y-hip[1],vz=z-hip[2],d2=vx*vx+vy*vy+vz*vz;if(d2<rh*rh){const d=Math.sqrt(d2)+1e-6,g=(rh-d)/d*m;x+=vx*g;y+=vy*g;z+=vz*g;}
    for(let i=0;i<80;i+=10){const d0=CP[i+3],d1=CP[i+4],d3=CP[i+5],vx=x-CP[i],vy=y-CP[i+1],vz=z-CP[i+2];let c=(vx*d0+vy*d1+vz*d3)*CP[i+8];c=c<0?0:c>1?1:c;const qx=vx-c*d0,qy=vy-c*d1,qz=vz-c*d3,e2=qx*qx+qy*qy+qz*qz,rr=CP[i+6]+(CP[i+7]-CP[i+6])*c;
     if(e2<rr*rr){const bx=i%40?qx+(i<40?-.9:.9)*(rr-Math.sqrt(e2)):qx,f=rr/(Math.sqrt(bx*bx+qy*qy+qz*qz)+1e-6);x+=(bx*f-qx)*m;y+=(qy*f-qy)*m;z+=(qz*f-qz)*m;}}
    G[3*k]=x-x0;G[3*k+1]=y-y0;G[3*k+2]=z-z0;},
   spread=(E,cn,L,n)=>{for(let r=0;r<n;r++){G2.fill(0);for(let e=0;e<E.length;e+=2){const p=3*E[e],q=3*E[e+1];G2[p]+=G[q];G2[p+1]+=G[q+1];G2[p+2]+=G[q+2];G2[q]+=G[p];G2[q+1]+=G[p+1];G2[q+2]+=G[p+2];}for(let i=0;i<L;i++){const k=L===N?i:S.co[i],j=3*k,f=.6/(cn[k]||1);G[j]=.4*G[j]+f*G2[j];G[j+1]=.4*G[j+1]+f*G2[j+1];G[j+2]=.4*G[j+2]+f*G2[j+2];}}};
  // first far and softly, on the coarse mesh; then close by on the fine one
  for(const soft of[4,2]){for(const k of S.co)push(k);spread(S.ce,S.cc,S.co.length,soft);const Mi=S.mid;for(let i=0;i<Mi.length;i+=3){const k=3*Mi[i],p=3*Mi[i+1],q=3*Mi[i+2];for(let c=0;c<3;c++)G[k+c]=p<0?0:.5*(G[p+c]+G[q+c]);}
   for(let k=0;k<N;k++){const j=3*l[k];X[j]+=G[3*k];X[j+1]+=G[3*k+1];X[j+2]+=G[3*k+2];}}
  // where folds and legs have pushed the narrow sides of the hem over each other they are evened out again
  {const{er,ew,es,em}=S;for(let r=0;r<16;r++){G.fill(0);for(let e=0,i=0;e<er.length;e+=2,i++){const p=er[e],q=er[e+1],g=ew[i],P=3*p,Q=3*q,a_=3*l[p],b_=3*l[q];for(let c=0;c<3;c++){const d=g*(X[b_+c]-X[a_+c]);G[P+c]+=d;G[Q+c]-=d;}}for(let k=0;k<N;k++)if(em[k]>0&&es[k]>0){const f=em[k]*sh/es[k],j=3*l[k];X[j]+=f*G[3*k];X[j+1]+=f*G[3*k+1];X[j+2]+=f*G[3*k+2];}}}
  for(const soft of[3,0]){for(let k=0;k<N;k++)push(k);spread(S.E,S.cn,N,soft);for(let k=0;k<N;k++){const j=3*l[k];X[j]+=G[3*k];X[j+1]+=G[3*k+1];X[j+2]+=G[3*k+2];}}
  // ---- the straw
  for(let k=0;k<N;k++){const j=3*l[k],z=X[j+2];if(z<=.36)continue;B.read(z,o);const r=o[3]+this.GAP,H=o[4]+this.GAP,ex=(X[j]-o[1])/r,ey=(X[j+1]-o[2])/H,d=Math.sqrt(ex*ex+ey*ey)+1e-6;
   // near the hem the folds settle on the straw instead of standing over it like a roof
   if(d>1&&d<1.9){const g=1-(d-1)/d*.80*(1-sstep(1.2,1.9,d))*sstep(.55,.95,u[k])*sstep(-.55,.1,ey/d)*w[k]*sh;X[j]=o[1]+ex*g*r;X[j+1]=o[2]+ey*g*H;}
   // out of the straw all the way, also at the sides where the seat fades; a little more room at the hem, where single straws stand higher
   const d1=1+.020*sstep(.6,1,u[k])*sstep(.52,.62,z);if(d<d1){const g=mix(1,d1/d,min(1,4*w[k])*sh*sstep(.36,.40,z));X[j]=o[1]+ex*g*r;X[j+1]=o[2]+ey*g*H;}}},
 // where the hem lies on the straw, 32 steps round the bundle: how far back (metres behind her), 0: no cloth there. For the shade on the straw (uSeatH)
 line(D,X,it,n){const o=this.H||=new Float32Array(32),w=this.Hw||=new Float32Array(32);o.fill(0);w.fill(0);this.live=0;const sh=this.share(it);if(sh<=0||!this.on)return;const B=this.table(it,n),q=new Float32Array(7);for(const i of D.T.find(t=>t.k==='hem').L){const j=3*i,z=X[j+2];if(z<.45)continue;B.read(z,q);const x=(X[j]-q[1])/(q[3]+this.GAP),y=(X[j+1]-q[2])/(q[4]+this.GAP),d=Math.hypot(x,y);if(d>1.6)continue;const f=(Math.atan2(y,x)/TAU+.5)*32,g=1-sstep(1.25,1.6,d);for(let k=-2;k<=2;k++){const b=floor(f)+k,c=g*exp(-1.2*(b+.5-f)**2);o[(b+32)&31]+=c*z;w[(b+32)&31]+=c;}}
  for(let k=0;k<32;k++)o[k]=w[k]>.05?o[k]/w[k]:0;const at=z=>{B.read(z,q);return[q[1],q[2],q[3],q[4]];};this.C=at(.66);this.A_=at(.56);this.B_=at(.80);this.live=sh;},
 run(D,P,Q,it){this.live=0;if(!this.on||!it||it.kind!=='rider2')return;const n=this.n,sh=this.share(it);if(sh<=0)return;const{l,w}=this.at(D),b=this.b&&this.b.length===3*l.length?this.b:this.b=new Float32Array(3*l.length);
  // where it was a moment ago (for the blur of movement): as far away as the skirt it is laid from, held by the seat
  for(let k=0;k<l.length;k++)for(let c=0;c<3;c++)b[3*k+c]=Q[3*l[k]+c]-P[3*l[k]+c];this.down(it);this.lay(D,P,it,RID.O,n);this.line(D,P,it,n);for(let k=0;k<l.length;k++){const f=1-.85*w[k]*sh;for(let c=0;c<3;c++)Q[3*l[k]+c]=P[3*l[k]+c]+b[3*k+c]*f;}}};
{const own=HEMSAFE.run;HEMSAFE.run=function(D,P,Q,it){own.call(this,D,P,Q,it);DRESSSEAT.run(D,P,Q,it);};}
// ---- the straw under and behind the hem: in the shade of the cloth, and a few single straws beside the hem that spring up over its edge. A program of its own for the flight; the short film keeps the old one
const seatVS=s=>s.replace('void main(){vec3 p,t;float s,sd,id;straw(p,t,s,sd,id);',`uniform float uSeatH[32];uniform vec4 uSeatC,uSeatA,uSeatB;out vec2 vHem;
float hemAt(vec3 p){float f=(atan(p.y-uSeatC.y,p.x-uSeatC.x)/6.28318+.5)*32.-.5;int i=int(floor(f));float a=uSeatH[(i+32)&31],b=uSeatH[(i+33)&31];return min(a,b)<.1?max(a,b):mix(a,b,f-floor(f));}
void main(){vec3 p,t;float s,sd,id;straw(p,t,s,sd,id);vHem=vec2(9.,0.);if(uSeatC.w>0.&&aU.w<.5){float h=hemAt(p);if(h>.1){vec2 od=normalize(p.xy-uSeatC.xy+1e-5);float d=p.z-h,k=hs(id,51.);
 // pressed together under the cloth, and held under it: no lock stands out farther than the surface the cloth lies on (uSeatA, uSeatB: middle, half width, half height of the bundle .56 and .80 m behind her)
 float un=uSeatC.w*(1.-smoothstep(-.004,.060,d))*smoothstep(.26,.31,p.z);vec4 su=mix(uSeatA,uSeatB,clamp((p.z-.56)/.24,-.2,1.3));vec2 sr=max(su.zw,vec2(.045))*mix(.52,1.,smoothstep(.45,.55,p.z))/* the cut ends in front of the binding */,sd_=p.xy-su.xy;float se=length(sd_/sr);sd_*=mix(1.,min(.985,.965/max(se,1e-3)),un);p.xy=su.xy+sd_;
 if(k<.0028&&aS.y>.85&&od.y>-.2){float g=(.25+.75*hs(id,52.))*uSeatC.w,e=max(0.,d+.012);p.xy+=od*g*.42*e*exp(-e*4.5);t=normalize(t+vec3(od*g*.32*step(0.,d),0.));}
 vHem=vec2(d,uSeatC.w*smoothstep(.55,.95,aS.y+.35*step(d,0.)));}}`),
 seatFS=s=>s.replace('in float vG;','in float vG;in vec2 vHem;').replace(' oC=vec4(clamp(c,0.,uMaxC),1.);',' {float d=vHem.x;c*=mix(vec3(1.),vec3(.12,.09,.09)+vec3(.88,.91,.91)*(d<0.?0.:.50*(1.-exp(-d*45.))+.50*smoothstep(.0,.13,d)),clamp(vHem.y,0.,1.));}\n oC=vec4(clamp(c,0.,uMaxC),1.);');
// (Prog.prototype.use is looked up anew each time: the singularity puts its bent twins in there, 68g and 68h)
const seatUse=p=>{p.use=function(U){const S=DRESSSEAT;return Prog.prototype.use.call(this,{...U,uSeatH:S.H||new Float32Array(32),uSeatC:S.live>0?[S.C[0],S.C[1],0,S.live]:[0,0,0,0],uSeatA:S.A_||[0,0,1,1],uSeatB:S.B_||[0,0,1,1]});};return p;};
// the straw program of the flight, made when it is first asked for: out of the living straw's shaders (27m) if they are there, else out of the old ones
const seatProg=(vs,fs)=>{const v=seatVS(vs),f=seatFS(fs);if(!v.includes('vHem=vec2(d')||!f.includes('in vec2 vHem')||!f.includes('float d=vHem.x')){console.log('seat: the straw shader has changed, no shade under the hem');return new Prog('gstraw',fs,vs);}
 return seatUse(new Prog('gstraw',f,v));};
{const own=initRider;initRider=function(){const first=!RID,R=own();if(!first)return R;
  if(typeof STRAWLIFE!=='undefined'){const mk=STRAWLIFE.prog;STRAWLIFE.prog=(R,k)=>{if(k==='straw'&&!R.p.strawG)R.p.strawG=seatProg(VS_GSTRAW,FS_GSTRAW);
   // the shadow of the straw too: held under the cloth like the straw itself, else it would lie on the hem in dark points
   if(k==='depth'&&!R.p.strawGD)R.p.strawGD=seatUse(new Prog('gstrawd',FS_RDEP,seatVS(VS_GSTRAWD)));return mk(R,k);};}
  else{const s0=R.p.straw;let s1=null;Object.defineProperty(R.p,'straw',{get:()=>girlFlies()?s1||=seatProg(VS_RSTRAW,FS_RSTRAW):s0,configurable:true});}return R;};}
