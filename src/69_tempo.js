// ---------- how fast the one flight runs: film picture m (0 .. TEMPO.N) -> picture n of the flight (62_journey.js), and the clock of everything that lives at its own speed ----------
// The way is the same as at full length, she only flies it about twice as fast. Three things keep it from looking like a film run too fast: the pictures lie between the pictures of the flight (n is not whole),
// the motion blur is as long as the way really flown in half a film picture, and waves, grass, sails, wings and waving arms go on at their natural pace (lifeT).
const TEMPO={own:1,N:2700,rate:1,   // own 1: the flight at its own full length, one film picture is one picture of the flight (3:41); 0: the short film, 2700 pictures in 1:30, with everything below
 // [world, picture of its scene, pictures of the flight per film picture]: the rate wanted, before the beats
 want:[['T',7500,1.15],['T',7560,1.12],['T',7600,1],['T',7690,1],['T',7704,1.05],['T',7722,1.7],['T',7860,1.9],['A',60,2],['B',160,2.05],['C',215,2],['C',340,2.05],['C',392,1.7],['D',6425,1.75],['D',6470,2.1],['D',6700,2.4],['D',7014,2.25],['D',7184,2.05],
  ['S',5030,2.1],['S',5120,1.9],['S',5230,2],['S',5290,1.75],['S',5390,1.85],['S',5470,2.2],['E',3870,2.1],['E',3970,2.2],['E',4060,2.9],['E',4200,2.9],['E',4300,2.6],['E',4420,2.9],['E',4650,2.8],['E',4735,2.1],['E',4795,1.75],['F',800,1.7],['F',900,1.95],['F',1050,1.95],['G',1200,2.05],['G',1350,1.95],['H',2090,1.9],['H',2190,1.75],['I',2300,1.8],['J',2460,1.75],['K',2560,1.9],['K',2700,2.05],['L',2900,1.95],['L',3040,1.95],['M',3150,1.9],['N',3240,1.6],['N',3290,1.35],['N',3325,1],['N',3350,.72],['N',3373,.58]],
 // [world, picture of its scene, second of the film]: what must fall on a beat of the song. The blast on its first great stroke, the rim of the cliff, out of the clouds over the city, the cars start, the hills where it becomes quiet, the last sea where it breaks out once more
 beats:[['T',7705.5,6.60],['C',409,16.91],['F',786,49.40],['G',1080,55.2],['K',2518,70.53],['N',3227,84.0]]};
{const T=()=>{if(TEMPO.t)return TEMPO.t;const J=JT(),L=J.n,at=(k,f)=>{const i=legI(k,f);return i<0?null:J.leg[i].from+f-LEGS[i].a;},keys=TEMPO.want.map(([k,f,r])=>[at(k,f),Math.log(r)]).filter(q=>q[0]!=null),
  marks=[[0,0],...TEMPO.beats.map(([k,f,s])=>[at(k,f),s*30]).filter(q=>q[0]!=null),[L,TEMPO.N]],n0=4,N=L*n0;   // four steps a picture of the flight
  // slowness (film pictures per picture of the flight) along the flight
  let s=new Float64Array(N+1);for(let i=0,j=0;i<=N;i++){const n=i/n0;while(j<keys.length-2&&n>keys[j+1][0])j++;const[a,b]=[keys[j],keys[j+1]],t=sstep(a[0],b[0],n);s[i]=Math.exp(-(a[1]+(b[1]-a[1])*t));}
  const sum=s=>{const m=new Float64Array(N+1);for(let i=1;i<=N;i++)m[i]=m[i-1]+(s[i-1]+s[i])/2/n0;return m;},
   soft=(s,w)=>{const c=new Float64Array(N+2),o=new Float64Array(N+1);for(let i=0;i<=N;i++)c[i+1]=c[i]+s[i];for(let i=0;i<=N;i++){const h=Math.min(w,i,N-i);o[i]=(c[i+h+1]-c[i-h])/(2*h+1);}return o;};
  // stretch between the marks, then soften the steps; what the softening moves is put back in the next round
  for(let go=0;go<14;go++){const m=sum(s);let j=0;const k=marks.slice(1).map((q,i)=>(q[1]-marks[i][1])/(m[Math.round(q[0]*n0)]-m[Math.round(marks[i][0]*n0)]));for(let i=0;i<=N;i++){while(j<marks.length-2&&i>=marks[j+1][0]*n0)j++;s[i]*=k[j];}if(go<13)s=soft(soft(s,go<3?120:40),go<3?120:40);}
  const m=sum(s),z=TEMPO.N/m[N];for(let i=0;i<=N;i++)m[i]*=z;return TEMPO.t={m,n0,N};};
 // film picture of flight picture n
 TEMPO.film=n=>{if(TEMPO.own)return n;const q=T(),x=clamp(n,0,q.N/q.n0)*q.n0,i=min(floor(x),q.N-1);return mix(q.m[i],q.m[i+1],x-i);};
 // flight picture of film picture m
 TEMPO.at=m=>{if(TEMPO.own)return filmOrder(m);/* with the longer race: film picture 5401 is drawJourney(7000) */const q=T();let a=0,b=q.N;if(m<=0)return 0;if(m>=q.m[b])return b/q.n0;while(b-a>1){const c=(a+b)>>1;if(q.m[c]<=m)a=c;else b=c;}return(a+(m-q.m[a])/(q.m[b]-q.m[a]))/q.n0;};
 TEMPO.length=()=>TEMPO.own?filmLength():TEMPO.N;
 TEMPO.rateAt=m=>{if(TEMPO.own)return 1;const c=clamp(m,.25,TEMPO.N-.25);return(TEMPO.at(c+.25)-TEMPO.at(c-.25))*2;};}
// seconds at the natural pace for picture f of a scene, in the one flight; elsewhere it is f/FPS. It begins every world with that world's own time
const lifeT=(()=>{let c={};return(f,k)=>{const l=k?LEGS[legI(k,f)]:LEGS.find(l=>f>=l.a&&f<=l.b);if(!l)return f/FPS;const i=LEGS.indexOf(l),a=JT().leg[i].from,m0=c[l.id]??=TEMPO.film(a);const v=f;return l.a/FPS+(TEMPO.film(a+v-l.a)-m0)/FPS;};})();
// draws film picture m of the one flight
function drawFlight(m,opt={}){TEMPO.rate=TEMPO.rateAt(m);try{drawJourney(TEMPO.at(m),{filmFrame:m,seed:floor(m*7)%997,...opt});}finally{TEMPO.rate=1;}}
