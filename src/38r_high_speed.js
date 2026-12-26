// ---------- the one flight, above the clouds (pictures 3215-4240): she really flies about three times as fast there as the short film does ----------
// The film keeps its length and every moment its picture: where the eye looks, the roll, the light, the evening go by the picture as before (HIGH.k). Only the way through the world of clouds has a clock of its own, HSPD.k(n):
// up to picture A it is the old one, then it runs faster (gas) and slows into the dive at the end. The course is therefore longer, and what lies along it from K on is new: heaps and sheets of the same kinds in the same light,
// great towers beside her that she shoots past, heaps close to her line, torn clouds over her, and now and then a thin wisp right on it that she tears through.
// All of it stands still in the world. The great sheets keep their share of her speed (HIGH.DR): they are a lower, wider layer, so the heaps stand before them.
const HSPD={A:3215,K:-100,CUT:-252,END:4264,off:0,
 on(n){return n>this.A&&!this.off;},
 // how much faster than the short film she flies at picture n
 gas:n=>1+2.3*glide5(3213,3312,n)-.5*glide5(3960,4060,n)-1.0*glide5(4110,4196,n),
 // the way: pictures of the short film's speed, summed up in quarter pictures
 tab(){if(this.t_)return this.t_;const a=[HIGH.k(this.A)],s=.25;for(let n=this.A;n<this.END+40;n+=s){const d=(HIGH.k(n+s)-HIGH.k(n));a.push(a.at(-1)+d*this.gas(n+s/2));}return this.t_=a;},
 k(n){if(n<=this.A)return HIGH.k(n);const t=this.tab(),x=clamp((n-this.A)*4,0,t.length-1.001),i=floor(x);return mix(t[i],t[i+1],x-i);},
 // the picture at which she is at place k of the way
 n(k){const t=this.tab();if(k<=t[0])return this.A+k-t[0];let a=0,b=t.length-1;if(k>=t[b])return this.A+b/4;while(b-a>1){const c=(a+b)>>1;if(t[c]<=k)a=c;else b=c;}return this.A+(a+(k-t[a])/(t[b]-t[a]))/4;},
 // her place one picture before; when her way forward has run out the blur stays as it was
 before(n){const H=HIGH,k=this.k(n);return H.at(mix(this.k(n-1),k-1,sstep(4184,4206,n)),this.dp);},
 // the ice clouds high over her are farther away than the heaps: they come faster too, but less so
 high(o,w,w1){const g=.35,p=[0,1].map(i=>mix(w[i],o[i],g));const s=this.gas(clamp(this.now||3300,this.A,4240));return{o:p,s:[0,1].map(i=>(w[i]-w1[i])*mix(1,s,g)).reduce((a,v,i)=>(a[i*2]=v,a),[0,0,0])};},
 way(n){const H=HIGH,w=H.way(this.k(n),this.dp);w[2]=this.z0+H.atF(n)[2];return w;},
 // the shutter: the way is three times as long, the smear of it only half as much longer again
 shut:n=>1+.35*glide5(3225,3300,n)*(1-glide5(4120,4180,n))-.55*sstep(3400,3416,n)*(1-sstep(3473,3497,n)),
 light:(U,n)=>U,
 init(H){this.course(H);this.clouds(H);this.tiles(H);},
 course(H){const v=SKYV,K1=this.K1=Math.ceil(this.k(this.END))+170,O=H.dp,i0=this.CUT-H.K0,D=O.slice(0,i0+1).map(q=>q.slice()),yaw=k=>{const q=H.dp[clamp(Math.round(k-H.K0),0,H.dp.length-1)];return Math.atan2(q[2],-q[3]);};
  // the bends of the course come at the same pictures as before: the eye turns with them
  const Y=[];for(let k=this.CUT;k<=K1;k++)Y.push(yaw(H.k(min(this.n(k),4262))));const S=Y.map((_,i)=>{let s=0,w=0;for(let j=-24;j<=24;j++){const g=Math.exp(-((j/11)**2));s+=g*Y[clamp(i+j,0,Y.length-1)];w+=g;}return s/w;});
  let p=D[i0].slice(0,2);for(let k=this.CUT+1;k<=K1;k++){const a=S[k-1-this.CUT],b=S[k-this.CUT];p=[p[0]+sin(a)*v,p[1]-cos(a)*v];D.push([p[0],p[1],sin(b),-cos(b),k*v]);}
  this.dp=D;const E=this.KF=this.k(4262);let x=0,z=0,l=0;
  this.dpF=D.map((q,i)=>{const w=[x,z,q[2],q[3],l],e=D[i+1];if(e){const f=1-H.DR*(1-sstep(E-52,E-20,i+H.K0)),u=(e[0]-q[0])*f,o=(e[1]-q[1])*f;x+=u;z+=o;l+=Math.hypot(u,o);}return w;});
  this.z0=H.way(H.k(this.A))[2]-H.at(H.k(this.A),H.dpF)[2];},
 clouds(H){const R=rng(90210),T={cu1:.62,cu2:.85,bank:.40,frac:.34,strat:.24},CLR={cu1:.85,cu2:1.10,bank:.62,frac:.66,strat:.6},N=[],P=[],E=this.KF,KR=this.KR=this.k(3959),pick=(h,...a)=>{for(let i=0;i<a.length;i+=2)if(h<a[i])return a[i+1];return a.at(-1);},
   // top: height of its top over the deck (the eye flies at +1 there); how close to her line it may come follows from its size
   put=(k,la,top,s,sy,t,o={})=>{const q=this.dp[clamp(floor(k-H.K0),0,this.dp.length-1)],f=(k-floor(k))*SKYV,c={x:q[0]-q[3]*la+q[2]*f,z:q[1]+q[2]*la+q[3]*f,y:top-T[t]*sy,s,sy,t,m:R()<.5?-1:1,r:R()*9,g:0,h:[q[2],q[3]],k,la,...o};N.push(c);return c;},
   lane=(la,s,top)=>{const g=top>.45?s*1.12+.75:top>.1?s*.8+.35:0;return Math.sign(la||1)*max(Math.abs(la),g);};
  for(let k=this.CUT;k<this.K1;k++){const n=this.n(k),end=k>E-150,floor_=k>KR-40,cl=.5+.5*sin(k*.0131+1.3)*sin(k*.0057+.4);
   // the deck far below: patches of heaps with gaps, single clouds, greater heaps along the skyline
   if(!end&&R()<.075+.11*cl){const la=(R()<.55?-1:1)*(.9+R()*R()*9),r=.45+1.3*R(),m=r<.9?2:r<1.4?3:4;for(let i=0;i<m;i++){const an=(i+R()*.8)/m*6.283,q=r*(.30+.42*R()),h=R(),s=r*.8*(.85+.5*R()),t=s<.42?pick(h,.55,'frac',.8,'cu1',1,'bank'):s<.8?pick(h,.42,'cu1',.66,'bank',.84,'cu2',1,'frac'):pick(h,.4,'cu1',.76,'cu2',1,'bank');
     if(floor_)continue;const c=put(k+Math.sin(an)*q/SKYV,la+Math.cos(an)*q,-1+.12*R()+.05*s,s,.55*Math.tanh(s*(.72+.36*R())/.55),t,{d:2.8,g:(R()-.5)*.3});P.push([c.x,c.z,c.s*CLR[t]]);}}
   if(R()<.34){const h=R(),s=1.9+2.4*R();put(k,-(9+22*R()),-.66+.42*R(),s,s*(.55+.4*R()),pick(h,.4,'cu1',.8,'cu2',1,'bank'));}
   for(const sd of[-1,1])if(R()<(sd<0?.42:.28)){const la=5.2+R()*R()*22,h=R(),s=1.1+1.7*R()*R();if(floor_&&la<11)continue;put(k,sd*la,-1+.12*R(),s,s*(.6+.35*R()),pick(h,.34,'bank',.62,'strat',.82,'cu1',.92,'cu2',1,'frac'));}
   if(end)continue;
   // towers beside her: they come up out of the haze, stand higher than she flies and shoot past
   if(R()<.034*(.35+1.3*cl)){const s=2.3+3.4*R()*R()+.6*R(),top=1.15+R()*(.9+.34*s),sd=R()<.5?-1:1,la=lane(sd*(s*1.12+1.0+6.5*R()*R()),s,top),t=pick(R(),.45,'cu2',.85,'cu1',1,'bank'),b=-1.35-.2*R();if(!(floor_&&la>0))put(k,la,top,s,min((top-b)/T[t],s*1.5),t,{d:1.4,g:.02+.1*(R()-.5)});}
   // heaps close to her line, their tops a little under her or beside her
   if(R()<.055*(.4+cl)&&!floor_){const s=.55+.75*R(),top=.35+.75*R(),sd=R()<.5?-1:1,la=lane(sd*(s*.7+.35+2.4*R()*R()),s,top),t=pick(R(),.4,'cu1',.7,'cu2',.9,'bank',1,'frac');put(k,la,top,s,s*(.7+.35*R()),t,{d:1.6,g:.05*(R()-.5)});}
   // torn clouds over her
   if(R()<.020*(.5+cl)){const s=.9+1.6*R(),la=(R()<.5?-1:1)*(1.3+8*R()*R()+s*.5);put(k,la,1.95+1.9*R()+.12*Math.abs(la),s,s*(.45+.25*R()),R()<.6?'frac':'strat',{d:.8,a:.85});}}
  // what lies in the way of the moments is taken out: nothing passes between the eye and the gull, the airliner or the rocket
  const L=this.cl_=N.filter(c=>this.free(c));
  // the end: under the dive the heaps lie beneath the sheet she goes down into
  for(const c of L)c.lo=c.k>E-175?1:0;
  for(const w of this.WISP){const k=this.k(w[0]);L.push(put(k,w[1],1+w[2]+T.frac*w[3]*.30,w[3],w[3]*.62,w[4]||'frac',{d:.34,a:.62,wisp:1}));}
  this.cl=[...H.cl.filter(c=>{const q=H.dp[this.CUT-H.K0];return(c.x-q[0])*q[2]+(c.z-q[1])*q[3]<0;}).map(c=>({...c,lo:1})),...L].map(c=>({...c,q:c.k??-1e3}));this.pat=[...H.pat.filter(c=>{const q=H.dp[this.CUT-H.K0];return(c[0]-q[0])*q[2]+(c[1]-q[1])*q[3]<0;}),...P];
  // the great sheets, as in 38q: [from, to, left, right, top there and here, foot, light there and here, rim, ...]
  const F=this.F=H.F.filter(b=>b[0]<-100).map(b=>b.slice()),Q=rng(33);let k=F.at(-1)[1]+90,sd=1;
  while(k<KR-90){const l=130+90*Q(),r=.35+1.1*Q()*Q(),e=min(k+l,KR-40);F.push(sd>0?[k,e,r,15.5,-.55+.05*Q(),-.44+.06*Q(),-1.10,.52,.84,1.7,8,-11,15,1]:[k,e,-15.5,-r,-.55+.05*Q(),-.44+.06*Q(),-1.10,.52,.84,1.7,8,11,15,1]);k+=l*(.72+.5*Q())+34;sd=Q()<.72?-sd:sd;}
  F.push([KR,E-24,-9.8,9.7,-.54,-.46,-1.08,.52,.84,1.7,7,-18,34,1]);
  this.B=[H.B.find(b=>b[0]===-376),[E-70,E+146,-17,17,-.46,-.34,-1.35,.62,.84,2.4,7,-35,76]];},
 // [picture at which she is in it, to the right, up, size]
 WISP:[[3318,.25,.10,1.3],[3382,-.3,.05,1.5],[3531,.2,-.1,1.4],[3722,-.2,.1,1.5],[3792,.3,0,1.6],[3842,-.1,-.1,1.3]],
 free(c){const n=this.n(c.k),A=(a,b)=>n>a&&n<b;
  if(A(3575,3690)&&c.la<0&&c.la>-3.2&&c.y>-1.6&&c.s>.5)return false;   // the gull at her left hand
  if(A(3880,4040)&&c.la<0&&c.la>-12&&(c.y+c.sy*.9)>.35)return false;    // the airliner
  if(A(4060,4215)&&c.la>0&&c.la<14&&(c.y+c.sy*.9)>.3)return false;      // the rocket
  return true;},
 // how far one sees the heaps: they come out of the haze farther away, the faster she is
 sight:n=>46+58*glide5(3216,3296,n)*(1-.35*glide5(4110,4190,n)),
 near(n,o,up,L,L2){const R=this.sight(n),w=HIGH.way(this.k(n),this.dp),k=this.k(n);for(const e of this.cl){if(e.q>-900&&(e.q<k-40||e.q>k+R*2.4))continue;const x=e.x-o[0],z=e.z-o[1],d=Math.hypot(x,z);if(d>=R||x*w[0]+z*w[1]<-1.5*e.s-1)continue;(e.lo?L:L2).push({...e,p:[x,e.y+up,z],a:(e.a??1)*(1-sstep(R*.66,R,d))});}},
 // the long maps in pieces: each holds all that is seen from its stretch of the way
 tiles(H){const cut=(D,l,pre,post,flo)=>{const t=[];for(let a=this.A_K??=H.k(this.A);a<this.k(this.END);a+=l)t.push({a,b:a+l,m:null,make:()=>H.map(flo?this.F:this.B,flo,{D,k0:Math.floor(a-pre),k1:Math.ceil(a+l+post),X0:H.grid[flo],KR:this.KR-8,tile:1,pat:this.pat})});return t;};
  this.tm=cut(this.dp,520,40,80,0);this.tf=cut(this.dpF,620,60,215,1);for(const t of[...this.tm,...this.tf])t.m=t.make();},
 maps(n){this.now=n;const k=this.k(n),p=T=>(T.find(t=>k<t.b)||T.at(-1)).m,a=p(this.tm),b=p(this.tf);return{dp:this.dp,tMap:a.t,mapR:a.R,tFlo:b.t,mapF:b.R};}};
