// ---------- the one flight, above the clouds (pictures 3215-4240): she really flies about three times as fast there as the short film does ----------
// The film keeps its length and every moment its picture: where the eye looks, the roll, the light, the evening go by the picture as before (HIGH.k). Only the way through the world of clouds has a clock of its own, HSPD.k(n):
// up to picture A it is the old one, then it runs faster (gas) and slows into the dive at the end. The course is therefore longer, and what lies along it from K on is new: heaps and sheets of the same kinds in the same light,
// great towers beside her that she shoots past, heaps close to her line, torn clouds over her, and now and then a thin wisp right on it that she tears through.
// All of it stands still in the world. The great sheets keep their share of her speed (HIGH.DR): they are a lower, wider layer, so the heaps stand before them.
// ---- the film shows this stretch in 290 pictures less. What happens (camera, her pose, the moments, the evening) goes by a clock of its own, the picture n of the long version: it runs at nearly its natural pace at the roll, the gull,
// the great airliner, more slowly when it grows dusk, and faster where she only flies from one to the next. Her way through the clouds goes by the pictures of the film, so she is not faster for it; so do cloth and hair: their clock (CITY.cloth) comes round every 70 pictures,
// and gains TURN pictures on the way, so that it stands at the end where it stood before (290-10 is four times 70). Nothing is cut: the picture after a gap in the numbers (HSHORT.SKIP, left out by FILMSKIP) is simply the next one.
const HSHORT={A:3215,B:4262,LESS:290,TURN:10,off:0,
 w:(n,a,b,c,d)=>glide5(a,b,n)*(1-glide5(c,d,n)),
 // pictures of the clock for one of the film; x: how much more between the moments
 pace(n,x){const w=this.w;return n<=this.A||n>=this.B?1:1+.25*w(n,3222,3245,4205,4240)-.36*w(n,3812,3842,3936,3962)-.10*w(n,3580,3592,3632,3646)-.42*w(n,4112,4150,4204,4238)+x*(w(n,3226,3264,3366,3408)+w(n,3486,3516,3540,3570)+w(n,3664,3698,3796,3836)+w(n,3950,3978,4034,4070));},
 // film pictures from A -> the clock
 tab(){if(this.t_)return this.t_;const N=this.B-this.A-this.LESS,run=x=>{const t=[this.A];for(let i=0;i<N;i++){let v=t[i];for(let j=0;j<8;j++)v+=this.pace(v,x)/8;t.push(v);}return t;};let a=0,b=4;for(let i=0;i<40;i++){const m=(a+b)/2;if(run(m)[N]<this.B)a=m;else b=m;}this.x=a;const t=run(a);t[N]=this.B;return this.t_=t;},
 // how many film pictures after A the clock shows n, and how fast it runs there
 at(n){if(n<=this.A||this.off)return n-this.A;const t=this.tab();if(n>=this.B)return n-this.A-this.LESS;let a=0,b=t.length-1;while(b-a>1){const c=(a+b)>>1;if(t[c]<=n)a=c;else b=c;}return a+(n-t[a])/(t[b]-t[a]);},
 rate(n){if(this.off)return 1;this.tab();return this.pace(n,this.x);},
 // the clock of cloth and hair, in whole rounds of 70 the same as the picture's number before and behind
 cloth(n){return this.A+this.at(n)+(this.off?0:this.TURN*glide5(this.A+20,this.B-20,n));},
 // numbers left out of the film [first, first one shown again]: before the roll and twice in the open sky, so that those keep (nearly) the numbers they had
 SKIP:[[3281,3381],[3665,3805],[3967,4017]],
 // picture n of the film -> the clock
 now(n){if(this.off||n<=this.A||n>=this.B)return n;let m=n-this.A;for(const[a,b]of this.SKIP)m-=clamp(n-(a-1),0,b-a);const t=this.tab(),i=clamp(floor(m),0,t.length-2);return mix(t[i],t[i+1],m-i);}};
const HSPD={A:3215,K:-100,CUT:-252,END:4264,off:0,
 on(n){return n>this.A&&!this.off;},
 // how much faster than the short film she flies at picture n
 gas:n=>1+2.3*glide5(3213,3312,n)-.5*glide5(3960,4060,n)-1.0*glide5(4110,4196,n),
 // the way: pictures of the short film's speed, summed up in quarter pictures
 tab(){if(this.t_)return this.t_;const a=[HIGH.k(this.A)],s=.25;for(let n=this.A;n<this.END+40;n+=s){const d=(HIGH.k(n+s)-HIGH.k(n));a.push(a.at(-1)+d*this.gas(n+s/2)/HSHORT.rate(n+s/2));}return this.t_=a;},
 k(n){if(n<=this.A)return HIGH.k(n);const t=this.tab(),x=clamp((n-this.A)*4,0,t.length-1.001),i=floor(x);return mix(t[i],t[i+1],x-i);},
 // the picture at which she is at place k of the way
 n(k){const t=this.tab();if(k<=t[0])return this.A+k-t[0];let a=0,b=t.length-1;if(k>=t[b])return this.A+b/4;while(b-a>1){const c=(a+b)>>1;if(t[c]<=k)a=c;else b=c;}return this.A+(a+(k-t[a])/(t[b]-t[a]))/4;},
 // her place one picture before; when her way forward has run out the blur stays as it was
 before(n){const H=HIGH,k=this.k(n);if(this.brake(n))return H.at(this.k(n-HSHORT.rate(n)),this.dpE);return H.at(mix(this.k(n-HSHORT.rate(n)),k-1,sstep(4184,4206,n)),this.dp);},
 // the ice clouds high over her are farther away than the heaps: they come faster too, but less so
 high(o,w,w1){const g=.35,p=[0,1].map(i=>mix(w[i],o[i],g));const n=clamp(this.now||3300,this.A,4240),z=HSHORT.rate(n),s=this.gas(n)/z;return{o:p,s:[0,1].map(i=>(w[i]-w1[i])*mix(1,s,g)*z).reduce((a,v,i)=>(a[i*2]=v,a),[0,0,0])};},
 // ---- she comes down to the closed floor of cloud: over the clouds she brakes evenly from the great speed (picture BR[0]) to the calm skimming (BR[1]) and to rest in the end sheet (BR[2]).
  // dpE: her way over the clouds then. Floor, heaps, wisps, torn clouds, shadows and sea are one world on it and nothing in it moves by itself. Behind BR[2] she is where she always was
 BR:[4012,4131,4207],brake(n){return n>this.BR[0]&&n<=this.BR[2]&&!this.off;},
 slow(n){const z=HSHORT,r=z.rate(n),own=(this.k(n+r/2)-this.k(n-r/2))*SKYV,a=z.at(this.BR[0]),b=z.at(this.BR[1]),e=sstep(a,b,z.at(n));return min(1,mix(1,max(.18,.20/max(own,1e-3)),e));},
 path(H){const E=Math.ceil(this.k(this.BR[2])),D=[];let p=null;for(let i=0;i<this.dp.length;i++){const k=i+H.K0,q=this.dp[i];if(k>E+170)break;if(!p||k<=this.k(this.BR[0])){p=q.slice();D.push(p);continue;}const a=this.dp[i-1],f=k<=E?this.slow(this.n(k-.5)):.3,x=(q[0]-a[0])*f,z=(q[1]-a[1])*f;p=[p[0]+x,p[1]+z,q[2],q[3],p[4]+Math.hypot(x,z)];D.push(p);}return this.dpE=D;},
  // where on the course the clouds round her were set (in pictures of the short film's speed)
 kE(n){return this.brake(n)?HIGH.at(this.k(n),this.dpE)[2]/SKYV:this.k(n);},
 way(n){const H=HIGH,w=H.way(this.k(n),this.dp);w[2]=this.z0+H.atF(n)[2];return w;},
 // the shutter: the way is three times as long, the smear of it only half as much longer again
 shut:n=>1+.35*glide5(3225,3300,n)*(1-glide5(4120,4180,n))-.55*sstep(3400,3416,n)*(1-sstep(3473,3497,n)),
 init(H){this.course(H);this.clouds(H);this.tiles(H);},
 course(H){const v=SKYV,K1=this.K1=Math.ceil(this.k(this.END))+170,O=H.dp,i0=this.CUT-H.K0,D=O.slice(0,i0+1).map(q=>q.slice()),yaw=k=>{const q=H.dp[clamp(Math.round(k-H.K0),0,H.dp.length-1)];return Math.atan2(q[2],-q[3]);};
  // the bends of the course come at the same pictures as before: the eye turns with them
  const Y=[];for(let k=this.CUT;k<=K1;k++)Y.push(yaw(H.k(min(this.n(k),4262))));const S=Y.map((_,i)=>{let s=0,w=0;for(let j=-24;j<=24;j++){const g=Math.exp(-((j/11)**2));s+=g*Y[clamp(i+j,0,Y.length-1)];w+=g;}return s/w;});
  let p=D[i0].slice(0,2);for(let k=this.CUT+1;k<=K1;k++){const a=S[k-1-this.CUT],b=S[k-this.CUT];p=[p[0]+sin(a)*v,p[1]-cos(a)*v];D.push([p[0],p[1],sin(b),-cos(b),k*v]);}
  this.dp=D;const E=this.KF=this.k(4262),KR=this.k(3959);let x=0,z=0,l=0;
  this.dpF=D.map((q,i)=>{const w=[x,z,q[2],q[3],l],e=D[i+1];if(e){const k=i+H.K0,f=1-(H.DR+.18*sstep(KR-70,KR+30,k))*(1-sstep(E-52,E-20,k))/* the closed floor lies lower still, else its heads would flash by */,u=(e[0]-q[0])*f,o=(e[1]-q[1])*f;x+=u;z+=o;l+=Math.hypot(u,o);}return w;});
  this.z0=H.way(H.k(this.A))[2]-H.at(H.k(this.A),H.dpF)[2];},
 clouds(H){const R=rng(90210),T={cu1:.62,cu2:.85,bank:.40,frac:.34,strat:.24},CLR={cu1:.85,cu2:1.10,bank:.62,frac:.66,strat:.6},N=[],P=[],E=this.KF,KR=this.KR=this.k(3959),pick=(h,...a)=>{for(let i=0;i<a.length;i+=2)if(h<a[i])return a[i+1];return a.at(-1);},
   // top: height of its top over the deck (the eye flies at +1 there); how close to her line it may come follows from its size
   put=(k,la,top,s,sy,t,o={})=>{const q=this.dp[clamp(floor(k-H.K0),0,this.dp.length-1)],f=(k-floor(k))*SKYV,c={x:q[0]-q[3]*la+q[2]*f,z:q[1]+q[2]*la+q[3]*f,y:top-T[t]*sy,s,sy,t,m:R()<.5?-1:1,r:R()*9,g:0,h:[q[2],q[3]],k,la,...o};N.push(c);return c;},
   lane=(la,s,top)=>{const g=top>.45?s*1.12+.75:top>.1?s*.8+.35:0;return Math.sign(la||1)*max(Math.abs(la),g);};
  for(let k=this.CUT;k<this.K1;k++){const n=this.n(k),end=k>E-150,floor_=k>KR-40,cl=.5+.5*sin(k*.0131+1.3)*sin(k*.0057+.4);
   // the deck far below: patches of heaps with gaps, single clouds, greater heaps along the skyline
   if(!end&&R()<.075+.10*cl){const la=(R()<.55?-1:1)*(.9+R()*R()*9),r=.45+1.3*R(),m=r<.9?2:r<1.4?3:4;for(let i=0;i<m;i++){const an=(i+R()*.8)/m*6.283,q=r*(.30+.42*R()),h=R(),s=r*.8*(.85+.5*R()),t=s<.42?pick(h,.55,'frac',.8,'cu1',1,'bank'):s<.8?pick(h,.42,'cu1',.66,'bank',.84,'cu2',1,'frac'):pick(h,.4,'cu1',.76,'cu2',1,'bank');
     if(floor_)continue;const c=put(k+Math.sin(an)*q/SKYV,la+Math.cos(an)*q,-1+.12*R()+.05*s,s,.55*Math.tanh(s*(.72+.36*R())/.55),t,{d:2.8,g:(R()-.5)*.3});c.pp=c.s*CLR[t];}}
   if(R()<.24){const h=R(),s=2.2+2.6*R();put(k,-(9+22*R()),-.66+.42*R(),s,s*(.55+.4*R()),pick(h,.4,'cu1',.8,'cu2',1,'bank'));}
   for(const sd of[-1,1])if(R()<(sd<0?.30:.22)){const la=5.2+R()*R()*22,h=R(),s=1.1+1.7*R()*R();if(floor_&&la<11)continue;put(k,sd*la,-1+.12*R(),s,s*(.6+.35*R()),pick(h,.34,'bank',.62,'strat',.82,'cu1',.92,'cu2',1,'frac'));}
   if(end)continue;
   // torn clouds over her
   if(R()<.020*(.5+cl)){const s=.9+1.6*R(),la=(R()<.5?-1:1)*(1.3+8*R()*R()+s*.5);put(k,la,1.95+1.9*R()+.12*Math.abs(la),s,s*(.45+.25*R()),R()<.6?'frac':'strat',{d:.8,a:.85});}}
  // towers beside her: they come up out of the haze, stand higher than she flies and shoot past. On each side one after the other with open sky between, so that the light does not flutter
  for(const sd of[-1,1])for(let k=-205+(sd>0?38:0);k<E-150;k+=84+80*R()){const s=3.0+3.4*R(),top=1.25+R()*(.8+.42*s),la=lane(sd*(s*1.12+1.6+7*R()*R()),s,top),t=pick(R(),.5,'cu2',.88,'cu1',1,'bank'),b=-1.35-.2*R();if(k>KR-40&&sd>0)continue;
   put(k,la,top,s,min((top-b)/T[t],s*1.25),t,{d:1.4,pr:0,g:.02+.1*(R()-.5)});if(R()<.55){const q=s*(.45+.25*R()),w=.6+R()*.9;put(k+(R()-.5)*s*2,la+sd*s*(.7+.4*R()),w,q,q*(.8+.3*R()),pick(R(),.5,'cu1',.8,'cu2',1,'bank'),{d:1.6,pr:0});}}
  // heaps close to her line, their crowns under her or just beside her
  for(let k=-190;k<KR-50;k+=30+44*R()){const s=.55+.8*R(),top=.28+.62*R()*R(),sd=R()<.5?-1:1,la=lane(sd*(s*.6+.3+2.6*R()*R()),s,top),t=pick(R(),.4,'cu1',.7,'cu2',.9,'bank',1,'frac');put(k,la,top,s,s*(.7+.35*R()),t,{d:1.6,pr:1,g:.05*(R()-.5)});}
  // what lies in the way of the moments is taken out: nothing passes between the eye and her left hand or the airliner
  const L=this.cl_=this.calm(N.filter(c=>this.free(c)),T);this.aside(L);
  for(const c of L)if(c.pp)P.push([c.x,c.z,c.pp]);
  // the end: under the dive the heaps lie beneath the sheet she goes down into
  for(const c of L)c.lo=c.k>E-175?1:0;
  // torn wisps right beside her line, thin as smoke, long in the wind; some lie on it: those she tears through (WISP)
  const at=(k,la)=>{const q=this.dp[clamp(floor(k-H.K0),0,this.dp.length-1)],f=(k-floor(k))*SKYV;return[q[0]-q[3]*la+q[2]*f,q[1]+q[2]*la+q[3]*f,q[2],q[3]];};
  this.wi=[];for(let k=-200;k<E-150;k+=24+34*R()){const n=this.n(k);if(this.WISP.some(w=>Math.abs(w[0]-n)<9))continue;const smear=n>3511&&n<3515;/* only a pale smear on the sea, for three pictures */const h=R(),la=(R()<.5?-1:1)*(1.15+2.6*R()*R()),y=h<.62?-.75+.6*R():.45+1.1*R();this.wi.push({p:at(k,la),y,w:.55+.75*R(),h:.22+.20*R(),l:1.5+2.2*R(),a:.75+.5*R(),r:R()*50,k});if(smear)this.wi.pop();}
  for(const w of this.WISP)this.wi.push({p:at(this.k(w[0]),w[1]),y:w[2],w:w[3],h:w[3]*.42,l:w[3]*2.1,a:w[4],r:w[0]*.37,k:this.k(w[0])});
  // in the closed floor itself no heap stands, only beyond its sides, and the torn clouds over her stay
  const inF=k=>k>this.k(4041)&&k<this.k(4207)-7;for(let i=L.length;i--;)if(inF(L[i].k)&&L[i].y+T[L[i].t]*L[i].sy<1.5&&Math.abs(L[i].la)<11+.5*L[i].s)L.splice(i,1);this.wi=this.wi.filter(w=>!inF(w.k));
  // a dark tower rushed by at her left just as the floor closed under her (V 3243-3254)
  for(let i=L.length;i--;)if(L[i].pr===0&&L[i].la<0&&L[i].la>-12&&L[i].s>4&&Math.abs(L[i].k-this.k(4020))<14)L.splice(i,1);
  this.cl=[...H.cl.filter(c=>{const q=H.dp[this.CUT-H.K0];return(c.x-q[0])*q[2]+(c.z-q[1])*q[3]<0;}).map(c=>({...c,lo:1})),...L].map(c=>({...c,q:c.k??-1e3}));this.pat=[...H.pat.filter(c=>{const q=H.dp[this.CUT-H.K0];return(c[0]-q[0])*q[2]+(c[1]-q[1])*q[3]<0;}),...P];
  // the great sheets, as in 38q: [from, to, left, right, top there and here, foot, light there and here, rim, ...]
  const F=this.F=H.F.filter(b=>b[0]<-100).map(b=>b.slice()),Q=rng(33);let k=F.at(-1)[1]+90,sd=1;
  while(k<KR-90){const l=130+90*Q(),r=1.5+1.7*Q(),e=min(k+l,KR-40);F.push(sd>0?[k,e,r,15.5,-.55+.05*Q(),-.44+.06*Q(),-1.10,.52,.84,1.7,8,-11,15,1]:[k,e,-15.5,-r,-.55+.05*Q(),-.44+.06*Q(),-1.10,.52,.84,1.7,8,11,15,1]);k+=l*(.72+.5*Q())+34;sd=Q()<.72?-sd:sd;}
  this.G=[KR,Math.ceil(this.k(this.BR[2]))+165,-9.8,9.7,-.54,-.46,-1.08,.52,.84,1.7,7,-18,70,1,1];   // the closed floor: it stands still in the world, on the way dpE
  this.B=[H.B.find(b=>b[0]===-376),[E-165,E+146,-17,17,-.46,-.34,-1.35,.62,.84,2.4,7,-35,76]];},
 // nothing small lies close beside her line: at this speed it would swish past in two or three pictures. What does is moved out to its own side, a cluster as one, so that it comes up from ahead and goes by at the side.
 // OUT: the nearest a single cloud may lie. FAR: great heaps moved by hand: [passed at about this picture, larger than, so much farther out]: this one stood before the airliner when it had just come out of the long bank
 OUT:5.6,FAR:[[3858,5,5.6]],
 aside(L){const H=HIGH,near=c=>{const n=this.n(c.k);return n>3290&&n<4125&&c.pr!==0&&c.s<2.5&&Math.hypot(c.la,c.y-.9+c.sy*.4)<this.OUT;},mv=(c,to)=>{const q=this.dp[clamp(floor(c.k-H.K0),0,this.dp.length-1)];c.x-=q[3]*to;c.z+=q[2]*to;c.la+=to;};
  for(const[n,s,to]of this.FAR)for(const c of L)if(c.s>s&&Math.abs(this.n(c.k)-n)<6)mv(c,Math.sign(c.la)*to);
  // a flat scrap of cloud with holes in it, close by at the right (V 2889-2893): it gets a body
  for(const c of L)if(c.t==='strat'&&c.la>0&&c.la<8&&Math.abs(this.n(c.k)-3515)<2){c.t='bank';c.sy=.95;c.s=1.5;}
  // three flat ones before the great heap at the airliner: their tops drew a level line across it
  for(const c of L)if(c.pp&&c.la>5&&c.la<9&&Math.abs(this.n(c.k)-3856)<4.5)c.sy=.95+.25*(c.r*3.7%1);
  const N=L.filter(near).sort((a,b)=>a.k-b.k);for(const sd of[-1,1]){let g=[];const end=()=>{if(!g.length)return;const m=min(...g.map(c=>Math.abs(c.la))),r=g[0].r*7.31,to=Math.hypot(m,this.OUT)-m+1.8*(r-floor(r));for(const c of g){mv(c,sd*to);if(c.pr===1)c.y-=.75;/* seen from above: level with the eye the flat foot would be a straight line */}g=[];};
   for(const c of N)if((c.la<0?-1:1)===sd){if(g.length&&(c.k-g.at(-1).k>5||!c.pp))end();g.push(c);if(!c.pp)end();}end();}},
 // [picture at which she is in it, to the right, up, size, how thick]
 WISP:[[3322,.25,.02,1.5,.8],[3384,-.3,-.05,1.6,.9],[3532,.3,-.1,1.6,.8],[3716,-.35,.0,1.7,.9],[3778,.3,-.05,1.8,1],[3842,-.2,-.05,1.5,.8]],
 // the wisps, marched one by one: smoke that stands still in the world, bright where the sun gets through. Before the heaps, behind her
 smoke(n,o,up,U,CU,A){const k=this.kE(n),R=62,l=this.wi.filter(e=>e.k>k-9&&e.k<k+R*1.7).map(e=>({e,d:Math.hypot(e.p[0]-o[0],e.p[1]-o[1])})).filter(q=>q.d<R).sort((a,b)=>b.d-a.d).slice(-6);if(!l.length)return;const a=[],b=[],c=[];
  for(let i=0;i<6;i++){const q=l[i];if(!q){a.push(0,0,0,0);b.push(1,1,1,0);c.push(0,1);continue;}const e=q.e;a.push(e.p[0]-o[0],e.y+up+1,e.p[1]-o[1],e.a*(1-sstep(R*.6,R,q.d)));b.push(e.w,e.h,e.l,e.r);c.push(e.p[2],e.p[3]);}
  blendPre();fsq(this.ps||=new Prog('hismoke',FS_HISMOKE),{...U,...CU,uA:a,uB:b,uC:c,uNoise:NOISE3,uOrg:o.slice(0,2),uUp:up,uSeed:floor(n)%64});},
 // At this speed the clouds could make the picture flutter between white and deep blue. So the clouds are set one by one, the great ones first, on a coarse picture (18 x 10 fields) of what she sees all along the way,
 // and one that would make too many fields change more than about twice a second is left out. PIT: how far the eye looks down, by picture
 PIT:[[3215,-.05],[3300,.13],[3380,.21],[3500,.13],[3560,-.12],[3600,-.04],[3660,.25],[3720,.22],[3850,.22],[3920,.11],[4000,.06],[4080,.13],[4140,-.2],[4180,.12]],CALM:[3,.10],
 calm(N,T){const H=HIGH,GX=18,GY=10,C=GX*GY,A=this.A,Z=HSHORT,M=Z.B-A-(Z.off?0:Z.LESS),nn=i=>Z.off?A+i:Z.tab()[i],cov=new Uint8Array(C*M),bad=new Uint16Array(M),eye=[],[most,share]=this.CALM,out=[];
  for(let i=0;i<M;i++){const n=nn(i),k=this.k(n)-H.K0,j=clamp(floor(k),0,this.dp.length-2),q=this.dp[j],r=this.dp[j+1],f=k-j,p=this.PIT;let a=0;while(a<p.length-2&&p[a+1][0]<n)a++;const v=mix(p[a][1],p[a+1][1],clamp((n-p[a][0])/(p[a+1][0]-p[a][0]),0,1));eye.push([mix(q[0],r[0],f),mix(q[1],r[1],f),q[2],q[3],Math.sin(v),Math.cos(v)]);}
  const F=1.36,FX=F/ASP,ord=N.map((c,i)=>[c,i]).sort((a,b)=>(a[0].pr??2)-(b[0].pr??2)||a[1]-b[1]);
  for(const[c]of ord){const R=52,nk=Z.at(this.n(c.k)),hit=[];let lo=M,hi=-1;
   for(let i=clamp(floor(nk)-46,0,M-1);i<=min(M-1,Math.ceil(nk)+4);i++){const e=eye[i],x=c.x-e[0],z=c.z-e[1],f=x*e[2]+z*e[3],l=-x*e[3]+z*e[2];if(f<-.4*c.s||f>R)continue;
    const y0=c.y-1-.22*c.sy,y1=c.y-1+T[c.t]*c.sy*.92,ym=(y0+y1)/2,zc=max(.3,f*e[5]-ym*e[4]),cx=FX*l/zc,cy=F*(ym*e[5]+f*e[4])/zc,rx=FX*.78*c.s/zc,ry=F*(y1-y0)*.5/zc;
    const a0=max(0,floor((cx-rx+1)/2*GX)),a1=min(GX-1,floor((cx+rx+1)/2*GX)),b0=max(0,floor((cy-ry+1)/2*GY)),b1=min(GY-1,floor((cy+ry+1)/2*GY));
    for(let b=b0;b<=b1;b++)for(let a=a0;a<=a1;a++){const u=((a+.5)/GX*2-1-cx)/rx,v=((b+.5)/GY*2-1-cy)/ry;if(u*u+v*v<1)hit.push(i*C+b*GX+a);}}
   if(!hit.length){out.push(c);continue;}
   for(const h of hit){cov[h]++;const i=floor(h/C);lo=min(lo,i);hi=max(hi,i);}
   const i0=max(1,lo),i1=min(M-1,hi+31),was=[];
   // how many fields change too often within a second, before and after this cloud is there
   const over=(g,i)=>{let s=0;for(let j=max(1,i-29);j<=i;j++)s+=(cov[j*C+g]>0)!==(cov[(j-1)*C+g]>0)?1:0;return s>most?1:0;};
   let no=false;for(let i=i0;i<=i1;i+=3){let b=0;for(let g=0;g<C;g++)b+=over(g,i);if(b/C>share*(c.pr===0?2:1)*(nn(i)>3402&&nn(i)<3500?.03:1)/* in the roll everything turns as well */&&b>(bad[i]||0)){no=true;break;}was.push([i,b]);}
   if(no){for(const h of hit)cov[h]--;continue;}
   for(const[i,b]of was)bad[i]=b;out.push(c);}
  this.set=[N.length,out.length];return out.sort((a,b)=>a.k-b.k);},
 free(c){const n=this.n(c.k),A=(a,b)=>n>a&&n<b;
  if(A(3575,3690)&&c.la<0&&c.la>-3.2&&c.y>-1.6&&c.s>.5)return false;   // at her left hand (the clouds that follow hang on this choice)
  if(A(3404,3468)&&Math.abs(c.la)<6&&c.s>.6&&(c.y+c.sy*.9)>-.2)return false;   // the roll: everything turns there, a great heap close by would make it flicker
  if(A(3835,4000)&&c.la<0&&c.la>-15&&(c.y+c.sy*.9)>-.1)return false;    // open air at her left while the airliner is beside her
  if(A(4060,4215)&&c.la>0&&c.la<14&&(c.y+c.sy*.9)>.3)return false;      // and at her right where it goes away
  return true;},
 // how much of the great speed there is, 0 .. 1
 rush:n=>n==null||n<=3215||n>=4245?0:glide5(3218,3312,n)*(1-glide5(4150,4244,n)),
 // the way she is ahead of the old one: what flies in the air by her comes faster by that much
 more(n){return n>this.A&&n<4265?this.k(min(n,this.END))-HIGH.k(min(n,this.END)):0;},
 // the shutter for sea and land
 sea:n=>1-.62*glide5(3222,3300,n)*(1-glide5(4120,4200,n)),
 // how far one sees the heaps: they come out of the haze farther away, the faster she is
 wide:n=>glide5(3228,3300,n)*(1-glide5(4035,4110,n)),   // over the open sea, until the floor of cloud closes
 sight:n=>46+58*glide5(3216,3296,n)*(1-.35*glide5(4110,4190,n))+76*HSPD.wide(n)/* a great heap that came out of the haze at a hundred units grew on the spot, scrap by scrap: now it is a speck when it comes in sight */,
 near(n,o,up,L,L2){const R=this.sight(n),w=HIGH.way(this.k(n),this.dp),k=this.kE(n);for(const e of this.cl){if(e.q>-900&&(e.q<k-40||e.q>k+R*2.4))continue;const x=e.x-o[0],z=e.z-o[1],d=Math.hypot(x,z);if(d>=R||x*w[0]+z*w[1]<-1.5*e.s-1)continue;(e.lo?L:L2).push({...e,p:[x,e.y+up,z],a:(e.a??1)*(1-sstep(R*.66,R,d))});}},
 // the long maps in pieces: each holds all that is seen from its stretch of the way
 tiles(H){const cut=(D,l,pre,post,flo)=>{const t=[];for(let a=this.A_K??=H.k(this.A);a<this.k(this.END);a+=l)t.push({a,b:a+l,m:null,make:()=>H.map(flo?this.F:this.B,flo,{D,k0:Math.floor(a-pre),k1:Math.ceil(a+l+post),X0:H.grid[flo],KR:this.KR-8,sc:1.85,tile:1,pat:this.pat})});return t;};
  this.tm=cut(this.dp,520,40,80,0);this.tf=cut(this.dpF,620,60,215,1);for(const t of[...this.tm,...this.tf])t.m=t.make();
  const D=this.path(H);this.tg=H.map([this.G],1,{D,k0:Math.floor(this.KR)-40,k1:H.K0+D.length-1,X0:H.grid[0],KR:this.KR-8,sc:1.85,tile:1,pat:[]});},
 maps(n){this.now=n;const k=this.k(n),p=T=>(T.find(t=>k<t.b)||T.at(-1)).m,a=p(this.tm),b=p(this.tf);return{dp:this.brake(n)?this.dpE:this.dp,tMap:a.t,mapR:a.R,tFlo:b.t,mapF:b.R};}};

// ---- end of HSPD
const FS_HISMOKE=G_NOISE+G_DL+G_CAM+`in vec2 uv;uniform sampler3D uNoise;uniform mat4 uVPc,uPVPc;uniform vec3 uShift,uSun;uniform vec4 uA[6],uB[6];uniform vec2 uC[6],uOrg;uniform float uUp,uSeed;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
float sm(vec3 p,float r){vec3 q=p*vec3(.33,.50,.33)+r;float a=textureLod(uNoise,q*.55,0.).b,b=textureLod(uNoise,q*1.5+a*.35,0.).b,c=textureLod(uNoise,q*4.1+b*.25,0.).b;return a*.42+b*.36+c*.22;}
void main(){vec3 d=camRay(uv);vec4 S=vec4(0.);vec2 V=vec2(0.);float Z=0.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy+mod(uSeed,8.)*5.588,vec2(.06711056,.00583715)))),mu=max(dot(d,uSun),0.);vec3 lit=mix(D(222.,204.,226.),D(255.,240.,228.),pow(mu,6.)),dark=mix(D(132.,126.,190.),D(196.,170.,196.),pow(mu,4.));
 for(int i=0;i<6;i++){vec4 A=uA[i];if(A.w<=0.)continue;vec3 b=uB[i].xyz;vec2 h=uC[i];
  // the ray in the axes of the wisp: across, up, along
  vec3 o=-A.xyz,O=vec3(dot(o.xz,vec2(-h.y,h.x)),o.y,dot(o.xz,h))/b,E=vec3(dot(d.xz,vec2(-h.y,h.x)),d.y,dot(d.xz,h))/b;float e=dot(E,E),f=dot(O,E),g=dot(O,O)-1.,q=f*f-e*g;if(q<=0.)continue;q=sqrt(q);float t0=max((-f-q)/e,.05),t1=(-f+q)/e;if(t1<=t0)continue;
  float st=(t1-t0)/9.,t=t0+st*j,T=1.,dd=0.;vec3 C=vec3(0.);
  for(int k=0;k<9;k++){vec3 p=d*t,w=vec3(p.x+uOrg.x,p.y-uUp,p.z+uOrg.y),u=O+E*t;float r=dot(u,u),n=sm(w,uB[i].w),m=n-.40-.26*r;if(m>0.){float al=1.-exp(-m*7.5*st*A.w*smoothstep(1.,.55,r)*smoothstep(.0,.9,t));float n2=sm(w+uSun*.30,uB[i].w);C+=T*al*mix(dark,lit,clamp(.55+(n-n2)*5.+.25*u.y,0.,1.));dd+=T*al*t;T*=1.-al;}t+=st;}
  float a=(1.-T);if(a<.003)continue;dd/=a;a*=.86;C*=.86;S=S*(1.-a)+vec4(C,a);vec3 wp=d*dd;vec4 x=uVPc*vec4(wp,1.),y=uPVPc*vec4(wp+uShift,1.);vec2 ve=y.w<.02?vec2(0.):clamp((x.xy/x.w-y.xy/y.w)*.5,-1.,1.);V=V*(1.-a)+ve*a;Z=Z*(1.-a)+dd*a;}
 if(S.a<.003)discard;oC=S;oV=vec4(V,Z,S.a);}`;
