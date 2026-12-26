// ---------- the one flight: the city in less time (scene E, pictures 3840-4811) ----------
// 280 pictures are left out of the film in three places (FILMSKIP, 62g_city_skip.js): the slow float down the street before the balloons, the long glide over the roofs, and the harbour behind the gull. Nothing is cut there. All that is seen is laid
// in ONE row w that has no gap: the eye (39i_short_way.js), she, balloons, gull, light, cars, boats, clouds. w(f) is the place of picture f in it. Every event keeps its picture number, from the tower on w and f are the same.
// Each gap is a whole number of rounds of her cloth (70 pictures, CITY.cloth), so the cloth needs no seam.
const CSHORT=(()=>{const S=[[4055,70],[4215,140],[4500,70]],o={S,K:S.reduce((s,q)=>s+q[1],0)};
 // how many pictures still are to be left out behind picture f. Asked for a picture in a gap: its first half goes on from what lies before it, the second leads up to what lies behind it
 o.rem=f=>{let r=0;for(const[a,k]of S)if(f<a+k*.5+1)r+=k;return r;};
 o.w=f=>f>=4811?f:f+o.rem(f);
 // the same for the pictures n of the flight; in a gap always the second half: for what looks back a while (the cat, the lean of her body)
 o.late=f=>{let r=0;for(const[a,k]of S)if(f<a)r+=k;return f+r;};
 // the place in the old row to which light and weight belong: runs faster over the gaps, never jumps
 const P=[[4000,3720],[4310,4030],[4352,4142],[4400,4190],[4450,4262],[4520,4500],[4562,4562],[4900,4900]];o.place=w=>w<4120?w-280:w>4580?w:CATL.soft(P,w,12);
 // what lives by the number of the flight and cannot run on through a gap goes over, within the last pictures before it, to the clock behind it: [number behind the gap, share]
 const N0=425;o.over=n=>{for(const[a,k]of S){const e=a+N0;if(n>=e-52&&n<e)return[n+k,glide5(e-52,e-3,n)];}return null;};
 o.N0=N0;return o;})();
// seconds of the city: everything that moves by itself
CSHORT.t=f=>CSHORT.w(f)/FPS;
// the race that runs below (39j_race_run.js) and the lit track
{const s=GRID.sec,on=GRID.on;GRID.sec=f=>s(CSHORT.w(f));GRID.on=function(f){return on.call(this,CSHORT.w(f));};}
{const c=CSKY.clock;CSKY.clock=function(X){return c.call(this,X.race||X.f>=4811?X:{...X,f:CSHORT.w(X.f)});};}
// the folds of her skirt wander by the number of the flight
{const own=DRESSFOLD.height;DRESSFOLD.height=function(a,v,t,T){const q=!LAY.now&&typeof JNOW==='number'?CSHORT.over(JNOW):null;if(!q||q[1]<=0)return own.call(this,a,v,t,T);return mix(own.call(this,a,v,t,T),own.call(this,a,v,t+(q[0]-JNOW)/FPS,T),q[1]);};}
// the cat: what it does by the clock of the flight
{const blend=(a,b,w)=>{if(Array.isArray(a))return a.map((v,i)=>mix(v,b[i],w));const o={...a};for(const k in b)if(typeof b[k]==='number')o[k]=mix(a[k]??b[k],b[k],w);return o;},put=k=>{const own=CATL[k];CATL[k]=n=>{const q=!LAY.now?CSHORT.over(n):null;return q&&q[1]>0?blend(own(n),own(q[0]),q[1]):own(n);};};put('now');put('tailAt');}
// the lean of her body comes from the way really flown: laid in the row without gaps (put in place in 69d_short_city_lean.js)
{let T=null;const row=()=>{if(T)return T;const i=LEGS.findIndex(l=>l.id==='E'||l.k==='E'&&l.a===CITY.E0),J=journeyFlight(i),A=CITY.E0+CSHORT.K,V0=[];
   for(let n=0;n<=J.N;n++){const f=Math.round(J.a+n-CSHORT.N0);if(f<CITY.E0)continue;/* J.a: first picture of this world in the numbers of the flight */if(!CSHORT.S.some(([a,k])=>f>=a&&f<a+k))V0[CSHORT.w(f)-A]=J.v[n];}
   const n=V0.length-1,soft=(L,s)=>L.map((_,k)=>{let v=0,m=0;for(let j=-3*s;j<=3*s;j++){const w=Math.exp(-.5*(j/s)**2);v+=w*L[clamp(k+j,0,n)];m+=w;}return v/m;}),
    lean=V0=>{const at=k=>V0[clamp(k,0,n)],t=[],g=[];for(let k=0;k<=n;k++){const a=at(k-2),b=at(k+2),h=V.dot(b,b),q=(clamp(k+2,0,n)-clamp(k-2,0,n))||1,w=(a[0]*b[2]-a[2]*b[0])/Math.max(1e-9,Math.sqrt(V.dot(a,a)*h));t.push(clamp(Math.asin(clamp(w,-1,1))*180/PI/q*FPS,-130,130));g.push(clamp(.5*Math.log((h+1e-9)/(V.dot(a,a)+1e-9))/q*FPS,-2.5,2.5));}return[soft(t,10),soft(g,14)];},
    // before and behind the calm way (39is_calm_glide.js) her weight is that of the way as it was before: it looks ahead and back
    pos=(q,w)=>q(w).pos,old=V0.map((v,k)=>{const w=k+A;if(w<GLIDE.A-1||w>GLIDE.B+1)return v;const q=V.sub(pos(CITY.rider.wOld,w+1),pos(CITY.rider.wOld,w)),d=V.sub(v,V.sub(pos(CITY.rider.wView,w+1),pos(CITY.rider.wView,w)));return V.len(d)<1e-9?q:V.add(q,d);}),a=lean(old),b=lean(V0),go=(x,y,d)=>x.map((v,k)=>{const h=GLIDE.win(k+A-d);return h>0?mix(v,y[k],h):v;});
   /* her head reads 16 pictures ahead, her crouch 3 */return T={i,A,n,t:go(a[0],b[0],0),ta:go(a[0],b[0],16),g:go(a[1],b[1],3)};},
  read=(L,x)=>{const k=clamp(x,0,L.length-1.001),i=floor(k);return mix(L[i],L[i+1],k-i);};
 CSHORT.feel=(n,o)=>{const f=n-CSHORT.N0;if(!o||LAY.now||f<CITY.E0||f>=CITY.B)return o;const R=row();if(journeyAt(n).i!==R.i)return o;
  const w=CSHORT.late(f),x=w-R.A,e=glide5(4,34,x)*glide5(4,34,R.n-x),h=RIDEFEEL.hold('E',CSHORT.place(w)),t=w/FPS;
  return{...(GLIDE.on(w)?{free:GLIDE.free(w)}:{}),turn:read(R.t,x)*e,ahead:read(R.ta,x+16)*e,gas:read(R.g,x+3)*e,lean:h[0]*e,up:h[1]*e,sh:[Math.sin(t*7.3)+.6*Math.sin(t*11.9+1),Math.sin(t*6.1+2)+.6*Math.sin(t*10.3)].map(v=>v*.0045*e)};};}
