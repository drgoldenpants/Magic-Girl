// ---------- the one flight: she never starts or stops within one picture ----------
// Where two worlds are joined, both stand still at their last and first picture while the link holds (LINKS[..].hold, journeyAt), and her place and pose are blended from the one to the other. Her own movement in these worlds stopped
// and began there within a single picture. Here only she runs on: past the edge of its clip each world gives her the place and pose she would have if her speed at the edge died away softly. World, eye and light stay as they are.
const RUNON=(()=>{const TAU=8,soft=(u,t=TAU)=>t*(1-exp(-u/t)),C=new Map(),
 peek=(k,f)=>{const c=k+f+'|'+JOURNEY;if(!C.has(c)){if(C.size>400)C.clear();C.set(c,journeyPeek(k,f));}return C.get(c);},
 // how many pictures of the flight one of the film is there: above the clouds and behind the race the clock runs faster
 pace=n=>n>HSHORT.A&&n<HSHORT.B?max(1,HSHORT.rate(n)):n>5478&&n<5718?1.7:1,
 // values on the line from a through b, s times its length beyond b; what is not a number stays that of p
 on=(a,b,s,p)=>{if(typeof b==='number')return typeof a==='number'?b+(b-a)*s:b;if(Array.isArray(b))return Array.isArray(a)&&a.length===b.length&&b.every(v=>typeof v==='number')?b.map((v,i)=>v+(v-a[i])*s):p??b;return p??b;},
 rel=(a,b,s)=>unquat(slerp(quat(a),quat(b),1+s),[12,13,14].map(i=>b[i]+(b[i]-a[i])*s)),
 run=(a,b,s,r)=>{const P={...r.P};for(const c in b.P)if(c in a.P)P[c]=on(a.P[c],b.P[c],s,r.P[c]);return{...r,rel:rel(a.rel,b.rel,s),P,own:r,on:1};};
 // over the evening clouds the clock runs up to 2.4 times as fast from one moment to the next (HSHORT, 38r_high_speed.js): how she sways in shot G keeps the time of the film. She goes on in it from picture A, comes to B in it, and glides from the one to the other
 const CALM={id:'G',A:3655,B:3834},calm=(l,from,n,r)=>{const H=HSHORT,a=H.at(CALM.A),b=H.at(CALM.B),m=H.at(n),fa=l.a+CALM.A-from+m-a,fb=l.a+CALM.B-from-(b-m),w=glide5(a+6,b-6,m),A=w<1?journeyPeek(l.k,fa):null,B=w>0?journeyPeek(l.k,fb):null,q=!A?B:!B?A:{...A,rel:unquat(slerp(quat(A.rel),quat(B.rel),w),[12,13,14].map(i=>mix(A.rel[i],B.rel[i],w))),P:posesBetween(A.P,B.P,w),broom:between(A.broom,B.broom,w)};
  return{...r,rel:q.rel,P:q.P,broom:q.broom,own:r,on:1};};
 return{soft,rel,
  // leg, picture of the flight, what journeyPeek gives of that leg there
  at(leg,n,r){const l=LEGS[leg],from=JT().leg[leg].from,x=n-from,e=l.b-l.a-1,L=x<0?LINKS[leg-1]:LINKS[leg];if(l.id===CALM.id&&!HSHORT.off&&n>CALM.A&&n<CALM.B)return calm(l,from,n,r);
   if(!L||!L.hold||L.one||L.type==='spell'||x>=0&&x<=e)return r;return x<0?run(peek(l.k,l.a+1),peek(l.k,l.a),soft(-x,TAU*pace(from)),r):run(peek(l.k,l.b-2),peek(l.k,l.b-1),soft(x-e,TAU*pace(from+e)),r);},
  // the rider item of the scene itself follows
  to(own){const me=JX.me;if(!me||!me.on||me.held/* already there */)return own;const o=me.own,P={...own.P};for(const c in me.P){const a=o.P[c],b=me.P[c],q=own.P[c];if(typeof b==='number')P[c]=typeof q==='number'&&typeof a==='number'?q+b-a:b;else if(Array.isArray(b)&&Array.isArray(a)&&Array.isArray(q)&&b.every(v=>typeof v==='number'))P[c]=q.map((v,i)=>v+b[i]-a[i]);}return{...own,rel:M.mul(M.mul(me.rel,M.invRigid(o.rel)),own.rel),P};},
  // the swing is worked out once for every picture and kept. In the race her pose is another one while the journey is drawn (RACEPOSE), so it depended on who asked first: whole pictures had no swing, those between them had, and where the film
  // leaves the whole numbers (5478) the eye jumped by more than a degree. It is always that of the way (journeyFlight)
  swinging(k,f,pose){if(this.SWAY[k])return this.swing(k,f,pose);if(k!=='F')return swingFor(pose(f));const q=[JX,JOURNEY];JX=null;JOURNEY=0;try{return swingFor(pose(f));}finally{[JX,JOURNEY]=q;}},
  // the swing of the eye behind her (swingFor): in the storm she turns over so quickly that it let go and took hold again within a few pictures. There its angle is the soft mean of the pictures around
  SWAY:{J:5},swing(k,f,pose){const s=this.SWAY[k],l=LEGS.find(l=>l.k===k),m=pose(f);if(!l)return swingFor(m);let t=0,g=0;for(let j=-3*s;j<=3*s;j++){const w=exp(-.5*(j/s)**2),q=swingFor(pose(clamp(f+j,l.a,l.b-.01)));t+=w*(q?q.th:0);g+=w;}const th=t/g;if(abs(th)<1e-4)return null;
   const p=[m[12],m[13],m[14]],R=M.ry(th),z=1+.45*(1-cos(th));return{R,th,k:z,o:V.sub(p,M.dir(R,V.mul(p,z)))};}};})();
