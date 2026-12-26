// ---------- the one flight: the ending without waiting ----------
// Between the race and the last picture nothing is cut and nothing is dropped: where the film would linger, its one clock runs faster for a while, softly into it and softly out of it, and with it everything there is: way, eye, her, the cat, cloth,
// fireworks, dust, light. The pictures won that way are left out in one block a..a+k (FILMSKIP); the clock stands still over the block, so the picture before it and the one behind it are neighbours like any others.
// ENDRUN.at(n): which picture of the flight (drawJourney; need not be whole) is shown as number n of the flight; ENDRUN.when(x): the other way round. drawJourney itself knows nothing of it: X: of tools/render_part.mjs still draws the ending at its full length.
const ENDRUN=(()=>{
 // k: pictures won | a: where the block lies | keys: [picture of the flight, how fast the clock runs]; the first and the last key are 1. The speeds are taken together by a hair until exactly k pictures are won.
 const PARTS=[
  // out of the race over the bay, the fireworks, her circle in the air. Before the hand goes out and the dust starts inwards (5719) all runs as it did
  {k:92,a:5560,keys:[[5478,1],[5504,1.65],[5540,2.0],[5596,1.95],[5626,1.65],[5688,1.60],[5718,1]]},
  // the hole hangs over the farm
  {k:14,a:5846,keys:[[5828,1],[5840,1.5],[5860,1.6],[5880,1]]},
  // the dust of the landing rolls out, she gets off, the broom stands, the cat walks round her
  {k:40,a:6040,keys:[[5974,1],[5994,1.38],[6026,1.26],[6048,1.5],[6088,1.5],[6112,1.12],[6150,1.08],[6166,1]]}];
 const H=8;for(const q of PARTS){const K=q.keys,s0=q.s0=K[0][0],s1=q.s1=K.at(-1)[0],n=(s1-s0)*H,r=x=>{let i=0;while(i<K.length-2&&x>K[i+1][0])i++;return mix(K[i][1],K[i+1][1],sstep(K[i][0],K[i+1][0],x));},won=x=>1-1/r(x),w=[0];
  for(let i=0;i<n;i++)w.push(w[i]+won(s0+(i+.5)/H)/H);q.fit=q.k/w[n];q.m=w.map((v,i)=>s0+i/H-v*q.fit);}
 const find=(q,m)=>{const T=q.m;let a=0,b=T.length-1;while(b-a>1){const c=a+b>>1;if(T[c]<=m)a=c;else b=c;}return q.s0+(a+(m-T[a])/(T[b]-T[a]))/H;};
 return{PARTS,EARLY:27,/* one wave less at the goodbye (27zz_wave.js): so many pictures earlier it gets dark and the film ends */
  at(n){for(const q of PARTS)if(n>q.s0&&n<q.s1)return find(q,n<q.a?n:max(q.a,n-q.k));return n;},
  when(x){for(const q of PARTS)if(x>q.s0&&x<q.s1){const u=(x-q.s0)*H,i=floor(u),m=mix(q.m[i],q.m[i+1],u-i);return m<q.a?m:m+q.k;}return x;}};})();
if(!PRE&&TEMPO.own){const d=LAP.K-1,at=TEMPO.at;for(const q of ENDRUN.PARTS)FILMSKIP.push([q.a+d,q.a+q.k+d]);
 {const N=journeyLength()+d;FILMSKIP.push([N-ENDRUN.EARLY,N]);}
 TEMPO.at=m=>{const n=at(m);return n>6999?n:ENDRUN.at(n);};
 // how fast the clock runs in a picture: for the trail of the cat's tail and the threads of air. (TEMPO.rateAt stays 1: her lean, 27f_ride_feel.js, asks it by pictures of the flight.)
 const pace=m=>{const n=at(m);return n>6999||!ENDRUN.PARTS.some(q=>n>q.s0&&n<q.s1)?1:TEMPO.at(m+.5)-TEMPO.at(m-.5);};
 drawFlight=(m,opt={})=>{TEMPO.rate=pace(m);try{drawJourney(TEMPO.at(m),{seed:floor(m*7)%997,...opt});}finally{TEMPO.rate=1;}};}
