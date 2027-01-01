// ---------- the race: her dress flutters as fast as the cars are ----------
// On the cloth that was worked out for every picture (27o) run quick waves, born at her hips and running out to the hem, larger the farther down and back they get. In front, over her knees, there are none. They come as she dives to the track
// and go as she climbs away. v: picture of the film, also half pictures (the blur asks for the cloth half a picture ago)
const RACEDRESS={on:true,k:v=>sstep(4092,4150,v)*(1-sstep(4698,4765,v)),
 wave(D,v,o){const k=this.on?this.k(v):0;if(k<=0)return o;const{l,a,v:h}=DRESSFOLD.at(D),R=D.RF,g=1+.28*sin(v*.083)+.18*sin(v*.191+1),p=.60*v,q=.93*v;
  for(let u=0;u<l.length;u++){const j=3*l[u],s=clamp(h[u],0,1.05),m=Math.hypot(o[j],o[j+1],o[j+2]),b=sstep(-.35,.75,Math.cos(a[u])),w=k*g*s*s*b*sstep(.0005,.03,m);if(w<1e-4)continue;const c=Math.cos(a[u]),n=Math.sin(a[u]),
    f=.034*sin(p-6.2*s+1.6*a[u])+.017*sin(q-9.5*s-2.3*a[u]+1.3)*s,e=.022*sin(.52*v-5.4*s+2.2*a[u]+2.1);
   o[j]+=w*(n*f+.8*e);o[j+1]+=w*(.95*f+.006);o[j+2]+=w*(.35*c*f+.010*sin(q-7*s));}return o;}};
{const own=DRESSWIND.far;DRESSWIND.far=function(D,v,o){return RACEDRESS.wave(D,v,own.call(this,D,v,o));};}
