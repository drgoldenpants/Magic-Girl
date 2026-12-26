// ---------- the one flight: the green hills are left early, for the flower hill ----------
// From the wood she flies over open pasture straight into the flower bed. n pictures of the long way over the hills are left out: the film goes from picture a - 1 to picture a + n (FILMSKIP, 62f_hills_skip.js).
// Nothing is cut there: the scenes laid beside each other (38m_lay.js) are flown in ONE row of numbers m that has no gap. of(n): the number m of picture n. What lies before the gap moves up to it, from the flower hill on everything keeps its number.
const HILLSKIP=(()=>{const a=1212,n=290,S={a,n};S.of=x=>x<a+n/2?x+n:x;
 // the clocks of what lives by the picture: early is that of the pictures before the gap, late that of those behind it. Neither jumps in m
 S.early=m=>m-n;
 // the sky has to come to where it was over the cliff: its clouds drift on somewhat faster all the way over pasture and flowers, evenly, and slowly into it and out of it
 const A=1140+n,B=1846,R=60,sp=x=>x<=0?0:x<R?x*x/(2*R):x-R/2,V=B-A-R;S.clock=m=>m-n+n*(sp(m-A)-sp(m-B+R))/V;
 // what can be mixed goes over from the one clock to the other: share of the late one
 S.late=m=>glide5(1512,1604,m);
 // flower hill and cliff lie nearer to the wood than they did; the shadows of the clouds lie on them as before
 S.shadeAt=(id,o)=>{if(id!=='C'&&id!=='D')return o;const c=LAY.place('C').o,w=[-83.45,-62,-392.44];return o.map((v,i)=>v-c[i]+w[i]);};return S;})();
// the folds of her skirt wander at their own pace, whatever the number of the picture
{const own=DRESSFOLD.height;DRESSFOLD.height=function(a,v,t,T){const L=LAY.now;if(!L)return own.call(this,a,v,t,T);const w=HILLSKIP.late(L.n),e=(L.n-L.at)/FPS,g=HILLSKIP.n/FPS;   // t is the clock of the sky here
  return w<=0?own.call(this,a,v,t+e-g,T):w>=1?own.call(this,a,v,t+e,T):mix(own.call(this,a,v,t+e-g,T),own.call(this,a,v,t+e,T),w);};}
// the cat: what it does by the clock of the flight goes over in the same way, channel by channel; how the bends draw at it comes from the way really flown
{const at=(fn,q)=>{const L=LAY.now;if(!L||L.id==='D0')return fn(q);const m=L.n+(q-L.n),w=HILLSKIP.late(m);return w<=0?fn(HILLSKIP.early(m)):w>=1?fn(m):[fn(HILLSKIP.early(m)),fn(m),w];},
  blend=r=>{if(!Array.isArray(r)||r.length!==3||typeof r[0]!=='object')return r;const[a,b,w]=r;if(Array.isArray(a))return a.map((v,i)=>mix(v,b[i],w));const o={...a};for(const k in b)o[k]=typeof b[k]==='number'?mix(a[k]??b[k],b[k],w):b[k];return o;};
 const now=CATL.now,tail=CATL.tailAt;CATL.now=n=>blend(at(now,n));CATL.tailAt=n=>blend(at(tail,n));}
{const own=RIDEFEEL.at,c=new Map();RIDEFEEL.at=n=>{const S=HILLSKIP;if(!LAY.on()||n<S.a-66||n>S.a+110)return own(n);
  const k=glide5(S.a-66,S.a-40,n),q=c.get(n)||(()=>{const v=i=>V.sub(LAY.eye(n+S.n+i+1).p,LAY.eye(n+S.n+i-1).p),a=v(-6),b=v(6),h=q=>Math.atan2(q[0],-q[2])*180/PI,d=h(b)-h(a),l=q=>Math.hypot(...q);const o={turn:(d-360*Math.round(d/360))/12*FPS,gas:Math.log(l(b)/l(a))/12*FPS};c.set(n,o);return o;})(),o=own(n)||{turn:0,ahead:0,gas:0,lean:0,up:0,sh:[0,0]};
  return{...o,turn:mix(o.turn,q.turn,k),gas:mix(o.gas,q.gas,k)};};}
