// ---------- the one flight: out of the dive straight to the ships ----------
// Pictures a .. b-1 of the flight (the low way along the long wall and over the reefs) do not exist any more. That is no cut: the way to the ships begins where the dive is left (COASTP.d, 11b_coast_path.js),
// the ships and the storm lie that much nearer to the cliff, and everything that runs by a clock is led over from the pictures before the gap to those behind it. Here are those clocks. From picture 2600 on everything is as it was.
const COASTSKIP=(()=>{const a=1554+COASTP.d,n=COASTP.K,b=a+n,S={a,b,n};
 // place of the eye in the numbers of the way to the ships, over the join and back into the dive
 S.eye=f=>f>=COASTP.a?COASTP.eye(f).p:flyCam(FLY_D,placeAt(COASTP.back(f))).p;S.f=m=>m-b+COASTP.a;
 return S;})();
FILMSKIP.push([COASTSKIP.a,COASTSKIP.b]);
// the sky: its clouds come to where they are over the ships while she looks down into the depth and sees none of it
{const own=HILLSKIP.clock;HILLSKIP.clock=m=>own(m)+COASTSKIP.n*glide5(2044,2240,m);}
// folds of her skirt, and what the cat does by itself: from the one clock to the other in two and a half seconds
{const own=DRESSFOLD.height,{b,n}=COASTSKIP;DRESSFOLD.height=function(v0,v,t,T){if(LAY.now||!JOURNEY&&!JX||JNOW==null||JNOW<b-1||JNOW>b+74)return own.call(this,v0,v,t,T);const w=glide5(b,b+74,JNOW);return w<=0?own.call(this,v0,v,t-n/FPS,T):mix(own.call(this,v0,v,t-n/FPS,T),own.call(this,v0,v,t,T),w);};
 const lead=fn=>q=>{if(q<b-n/2||q>b+74)return fn(q);const w=glide5(b,b+74,q),x=fn(q-n);if(w<=0)return x;const y=fn(q);if(Array.isArray(x)||x.length!=null)return y.map((v,i)=>mix(x[i],v,w));const o={...x};for(const k in y)o[k]=typeof y[k]==='number'?mix(x[k]??y[k],y[k],w):y[k];return o;};
 CATL.now=lead(CATL.now);CATL.tailAt=lead(CATL.tailAt);}
// how the way draws at her: at the ends of a world this fades out, here she flies on through both
{const own=RIDEFEEL.at,{a,b}=COASTSKIP,c=new Map(),R=50,T=()=>T.o||=(()=>{const f0=COASTP.a-R-60,N=2*R+120,v=[];for(let i=0;i<=N;i++)v.push(V.sub(COASTSKIP.eye(f0+i+1),COASTSKIP.eye(f0+i)));
  const t=[],g=[],at=k=>v[clamp(k,0,N)];for(let k=0;k<=N;k++){const p=at(k-2),q=at(k+2),h=V.dot(q,q),w=(p[0]*q[2]-p[2]*q[0])/Math.max(1e-9,Math.sqrt(V.dot(p,p)*h));t.push(clamp(Math.asin(clamp(w,-1,1))*180/PI/4*FPS,-130,130));g.push(clamp(.5*Math.log(h/V.dot(p,p))/4*FPS,-2.5,2.5));}
  const soft=(L,s)=>L.map((_,k)=>{let v=0,m=0;for(let j=-3*s;j<=3*s;j++){const w=Math.exp(-.5*(j/s)**2);v+=w*L[clamp(k+j,0,N)];m+=w;}return v/m;});return{f0,t:soft(t,10),g:soft(g,14)};})();
 RIDEFEEL.join=(n,o)=>{const before=n<a+COASTSKIP.n/2,m=before?n-a:n-b;if(!o||n<a-R||n>b+R)return o;const k=before?glide5(-R,4-34,m):1-glide5(34,R,m),q=T(),x=COASTP.a+m-q.f0,rd=(L,x)=>{const i=floor(x);return mix(L[i],L[i+1],x-i);},t=(before?m+COASTSKIP.n:m)/FPS;
  return{...o,turn:mix(o.turn,rd(q.t,x),k),ahead:mix(o.ahead,rd(q.t,x+16),k),gas:mix(o.gas,rd(q.g,x+3),k)};};RIDEFEEL.at=n=>RIDEFEEL.join(n,own(n));}
// the storm: it begins to show itself behind the ships as before, and comes up in six seconds instead of nine; from x = to on (picture 2594) it is exactly the one it was. x: pictures from the change of the worlds
const STORMSOON=(()=>{const L=LINKS.find(l=>l.front),S={from:null,to:-170,x0:-446};let in_=0;
 S.at=x=>{S.from??=COASTSKIP.b-JT().cut[L.j];if(x>=S.to)return x;const u=clamp((x-S.from)/(S.to-S.from));return x-(S.from-S.x0)*Math.pow(1-u,1.7);};
 for(const k of['dist','light','best','shade','under','over']){const own=FRONT[k];FRONT[k]=function(x,...r){if(in_||x>=S.to)return own.call(this,x,...r);in_++;const y=S.at(x),bf=LIVESKY.before;if(k==='under')LIVESKY.before=v=>bf(v==null?v:x);try{return own.call(this,y,...r);}finally{in_--;LIVESKY.before=bf;}};}
 const on=L.on;L.on=x=>on(S.at(x));return S;})();
// gulls that ride the same wind beside her when she comes out over the open water: [picture, right, up, ahead]; to the left of her, the ship lies on the right
BIRDS.BESIDE=[[[[6872,-9,4.4,-3],[6894,-5.4,2.7,6],[6916,-4.6,2.2,8.5],[6940,-5.4,2.9,10],[6971,-28,12,4]],2],[[[6886,-11,5.4,-3],[6908,-7.4,3.6,8],[6932,-6.6,3.3,11],[6956,-8,4.4,13],[6982,-32,13,5]],6]];
