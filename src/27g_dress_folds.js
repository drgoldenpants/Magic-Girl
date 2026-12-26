// ---------- the one flight: folds in the cloth of her skirt itself. The simulation gives the great sweep of the skirt, but its cloth hangs almost smooth; here it falls in folds as gathered cloth does: ----------
// they begin below the belt at different heights, widen towards the hem, are round on the ridge and narrow in the valley, no two alike; the wind lets them wander a little and runs down them in slow waves.
// Only outwards (nothing of her comes through) and only along the cloth's own normal: the hem keeps its height. A pure function of the picture of the flight, the same on both sides of every link.
const DRESSFOLD={
 // height of the folds over the way round (NA steps) and down from the belt (NY steps), metres
 NA:1024,NY:48,y0:.255,y1:-.16,
 table(){if(this.T)return this.T;const{NA,NY,y0,y1}=this,T=new Float32Array(NA*NY),R=rng(5150);
  // [middle, half width (radians), height, where it begins, how far it leans] per fold: great ones side by side, small ones on their flanks that begin lower down
  const F=[],row=(n,h0,h1,b0,b1)=>{const w=Array.from({length:n},()=>.55+R()),s=w.reduce((a,b)=>a+b);let a=R()*TAU;for(const x of w){const d=x/s*PI;a+=d;F.push([a,d,(h0+h1*R())*Math.sqrt(x),b0+b1*R(),(R()-.5)*.22]);a+=d;}};
  row(15,.010,.017,.245,-.09);row(27,.0015,.0050,.17,-.20);
  for(let j=0;j<NY;j++){const y=mix(y0,y1,j/(NY-1)),v=(y0-y)/(y0-y1);for(const[c,d,h,b,l]of F){const k=sstep(b,b-.20,y)*(.45+.55*v);if(k<=0)continue;for(let i=0;i<NA;i++){let u=i/NA*TAU-c-l*(v-1);u-=Math.round(u/TAU)*TAU;const q=abs(u)/d;if(q<1)T[j*NA+i]+=h*k*Math.cos(q*PI/2);}}}
  // the valley is a narrow round, not a knife's edge
  const o=new Float32Array(NA);for(let j=0;j<NY;j++)for(let r=0;r<3;r++){for(let i=0;i<NA;i++){let s=0;for(let q=-3;q<=3;q++)s+=T[j*NA+((i+q+NA)&(NA-1))];o[i]=s/7;}T.set(o,j*NA);}
  return this.T=T;},
 // way round, height and share of every point of the fine mesh
 at(D){if(D.fo)return D.fo;const{RF:R,WF:W,nf}=D,l=[],a=[],v=[],w=[];for(let i=0;i<nf;i++){const x=R[3*i],y=R[3*i+1],z=R[3*i+2];if(y>this.y0||W[6*i+2]+W[6*i+3]+W[6*i+4]+W[6*i+5]>.3)continue;l.push(i);a.push(Math.atan2(x,z));v.push((this.y0-y)/(this.y0-this.y1));w.push(1);}return D.fo={l:new Uint32Array(l),a:new Float32Array(a),v:new Float32Array(v)};},
 // share of the folds in picture n: the landing has a dress of its own (27z)
 share:n=>1-glide5(5770,5836,n),
 height(a,v,t,T){const{NA,NY}=this,k=v*v*(3-2*v);
  const s=a+k*(.050*sin(1.7*t+2*a)+.028*sin(2.9*t-4*v+3*a+1)),x=(s/TAU-floor(s/TAU))*NA,i=floor(x)&(NA-1),i1=(i+1)&(NA-1),f=x-floor(x),y=min(v,.9999)*(NY-1),j=floor(y),g=y-j,p=j*NA,q=p+NA;
  return((T[p+i]*(1-f)+T[p+i1]*f)*(1-g)+(T[q+i]*(1-f)+T[q+i1]*f)*g)*(1+.16*sin(1.3*t+5*a))+.0045*k*(1+sin(4.6*t-7*v+4*a+1.4*sin(3*a)));},
 run(D,P,Q){const n=typeof JNOW==='number'?JNOW:0,sh=this.share(n);if(sh<=0||CLOTHX&&CLOTHX.settle&&!CLOTHX.hem)return;const T=this.table(),{l,a,v}=this.at(D),N=D.sh.N;D.normals(P,D.S.idx,N,D.nf);
  for(let u=0;u<l.length;u++){const j=3*l[u],h=sh*this.height(a[u],v[u],n/30,T),h0=sh*this.height(a[u],v[u],(n-.5)/30,T);for(let c=0;c<3;c++){P[j+c]+=N[j+c]*h;Q[j+c]+=N[j+c]*h0;}}}};
