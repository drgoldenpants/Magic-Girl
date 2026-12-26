// ---------- the race in the one flight (pictures 5237-5540 and the lap): the clip's own cloth blew up there like a pillow and lifted from her legs, and the eye is often lower than she is.
// She keeps the calm, long cloth of the city (CITY.cloth) all through it, and the seat and legs that belong to it; how she bends, turns and leans stays that of the race ----------
const RACESKIRT={A:5207,B:5557,
 on(it){return JOURNEY&&JNOW!=null&&JNOW>this.A&&JNOW<this.B&&it.kind==='rider2'&&!it.land&&!it.takeoff&&!(JX&&JX.peek);},
 // clock of the cloth: the city's goes on; the lap takes up four whole rounds of it, so that it ends in step with the climb after it
 clock(n){const j=LAP.j!=null?LAP.j:n>LAP.X?LAP.K:0;return(j>0&&j<LAP.K?LAP.X:j?n-1:n)-425+j*(282/LAP.K);},
 // pictures as they run in the finished film, the lap counted in
 time(n){const j=LAP.j;return j!=null&&j>0&&j<LAP.K?LAP.X+j:n>LAP.X?n-1+LAP.K:n;},
 // the wind of the race: a waist under the pack, and from the knees down the cloth trails back and flutters in long waves. In front it stays on her legs; it is only pushed back, never up
 wind(D,P,O,w,t){const{l,a,v}=DRESSFOLD.at(D),R=D.RF,c=M.pt(O[0],[0,.2,0]),x=M.dir(O[0],[1,0,0]);
  for(let u=0;u<l.length;u++){const j=3*l[u],y=R[j+1],s=clamp(v[u],0,1),q=(P[j]-c[0])*x[0]+(P[j+1]-c[1])*x[1]+(P[j+2]-c[2])*x[2],in_=-.27*w*q*sstep(.285,.255,y)*sstep(.10,.22,y),b=.5+.5*Math.cos(a[u]),h=w*s*s;
   for(let i=0;i<3;i++)P[j+i]+=x[i]*(in_+h*.011*sin(.31*t-5*s+1.7*a[u]));P[j+2]+=h*(.12+.88*b)*(.062+.016*sin(.23*t-4*s+2*a[u])+.008*sin(.47*t-6*s-3*a[u]));}},
 to(it){if(it.rs)return;it.rs=1;const n=JNOW,a=CITY.cloth(this.clock(n)),k=glide5(5207,5232,n);
  {it.f=a.f;it.f0=a.f-.5;it.mix=a.mix||null;}   // at the end the climb (leg E2) stands at the very same picture of it
  const C=this.C||=CITY.rider.params(4700),w=k*(1-glide5(5530,5558,n)),legs=P=>{const o={...P};for(const q of['seat','ankL','ankR','kneeOut','toe'])if(C[q]!=null&&P[q]!=null)o[q]=Array.isArray(C[q])?V.mix(P[q],C[q],w):mix(P[q],C[q],w);/* where the eye is below her the feet are drawn in under the skirt */for(const[q,x]of[['ankL',-1],['ankR',1]])if(o[q])o[q]=V.mix(o[q],[x*.045,x<0?-.03:-.02,.36],tuck);return o;},tuck=.5*glide5(5362,5384,n)*(1-glide5(5490,5525,n));
  it.P=legs(it.P);it.P0=legs(it.P0||it.P);const r=glide5(5207,5232,n)*(1-glide5(5520,5556,n));it.race=r;if(!it.clothx&&r>0)it.clothx={hem:1,dress(){},hair(){},bow:o=>o,settle(D,P,O,ff){WAVE.bell(D,P,O,n,{w:[r,r],len:.90,air:[0,0,.55]});RACESKIRT.wind(D,P,O,glide5(5236,5272,n)*(1-glide5(5500,5539,n)),/* it rises and falls inside the leg of the race: outside of it the cloth of the city goes on alone */RACESKIRT.time(n)+(ff-it.f>-.01?0:-.5));}};}};
{const own=riderUpdate;riderUpdate=function(it){if(RACESKIRT.on(it))RACESKIRT.to(it);return own(it);};}
