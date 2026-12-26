// ---------- she shoos the gull away from the cat (city, MOMENT.gull in 39e_city_life.js; x: pictures from its picture c on) ----------
// -52 she notices it: the head turns, a small start back, the shoulders go up. -42 the right hand leaves the broom, the elbow bends, the hand is drawn back to the shoulder. -25 a first small flick, -9 the second, big one with the hand wide open at its end (at 0 the gull takes fright);
// each goes from the shoulder through the elbow into a loose wrist: forearm, hand and fingers come 2, 4 and 5 pictures after the upper arm. The arm swings through and at once, 9-36, back to the broom in one bow, her eyes follow the gull until it is far away.
const SHOO=(()=>{const F0=-62,F1=112,N=V.norm;
 // directions in her own space: x right, y up, -z ahead
 const E=[[-44,.74,-.62,.10],[-36,.79,-.54,.22],[-27,.82,-.46,.30],[-24,.82,-.44,.31],[-16,.88,-.28,-.10],[-9,.82,-.16,.44],[-7,.82,-.12,.46],[-1,.84,.20,-.44],[3,.84,.02,-.56],[8,.80,-.30,-.54],[16,.76,-.46,-.48],[34,.70,-.56,-.46]],   // upper arm
  A=[[-44,.16,.40,-.90],[-36,.15,.62,-.77],[-27,.14,.74,-.66],[-24,.12,.76,-.64],[-16,.50,.52,-.69],[-9,.06,.85,-.52],[-7,.04,.87,-.49],[-1,.80,.40,-.44],[3,.86,.02,-.50],[8,.76,-.30,-.58],[16,.58,-.34,-.74],[34,.42,-.34,-.84]],   // forearm
  H=[[-44,.30,-.12,-.94],[-36,.26,.42,-.87],[-27,.23,.60,-.77],[-24,.22,.62,-.75],[-16,.60,.50,-.62],[-11,.24,.82,-.50],[-7,.10,.94,-.32],[-2,.70,.70,-.14],[3,.92,.22,-.32],[8,.76,-.50,-.42],[16,.50,-.58,-.64],[34,-.05,-.60,-.80]],   // hand
  K=[[-40,-.10],[-33,-.75],[-24,-.70],[-17,-.95],[-11,-.55],[-8,-.70],[-3,-1.45],[4,-1.45],[10,-.75],[17,-.20],[25,.20],[34,.6]],   // how far the fingers are closed: wide open at the end of the second flick
  Q=[[-40,0],[-30,.10],[-24,.20],[-17,.65],[-10,.55],[-7,.65],[-2,1],[4,1],[9,.60],[16,.10],[34,0]];   // how far the palm is turned away from her, towards the gull: then the open fingers are seen from behind
 const slerp=(a,b,t)=>{const c=clamp(V.dot(a,b),-1,1),g=Math.acos(c);if(g<1e-3)return a;const s=Math.sin(g);return N(V.add(V.mul(a,Math.sin((1-t)*g)/s),V.mul(b,Math.sin(t*g)/s)));};
 const flow=(T,x)=>{let r=null,n=0;for(let i=-3;i<=3;i++){const w=Math.exp(-.5*(i/1.6)**2),v=spline(T,clamp(x+i*.7,T[0][0],T.at(-1)[0]));r=r?r.map((a,k)=>a+w*v[k]):v.map(a=>a*w);n+=w;}return r.map(a=>a/n);};
 // the body: leaning back in the start, away before a flick, along with it, and a small swing back. side and twist: to the right
 const B=[[-60,0,0,0,0],[-50,0,0,0,0],[-43,-.075,-.012,.020,.03],[-34,-.030,-.020,.013,.05],[-24,-.035,-.050,.014,.11],[-15,.010,.012,.010,.0],[-8,-.030,-.060,.016,.14],[1,.070,.150,.010,-.20],[8,.035,.080,.004,-.11],[20,-.010,-.014,-.002,.02],[31,.006,.006,0,0],[44,0,0,0,0]];
 // how the broom tips under her (radians, + to the right), half a beat after her weight, and comes to rest again
 const R=[[-50,0],[-40,-.012],[-24,-.030],[-13,.022],[-6,-.034],[4,.082],[12,.050],[22,-.022],[33,.009],[44,0]],roll=x=>x<-50||x>44?0:flow(R,x)[0];
 const lift=x=>glide5(-46,-25,x)*(1-glide5(9,36,x)),head=x=>glide5(-55,-38,x)*(1-glide5(48,78,x));
 // her pose of picture f; at(f): where the gull is, in her space
 const pose=(f,c,P,at)=>{const x=f-c,o={};if(x<=F0||x>=F1)return o;const b=x<-60||x>44?[0,0,0,0]:flow(B,x),k=head(x),w=lift(x);o.lean=P.lean+b[0];o.side=(P.side||0)+b[1];o.shrug=(P.shrug||0)+b[2];o.twist=(P.twist||0)+b[3];
  if(k>0)Object.assign(o,lookAt({...P,...o},at(f),k*.92));if(w<=.002)return o;
  // from the hold on the stick to the task and back the joints turn, each a little after the one before it; the hand follows from them. (Led in a straight line the hand would pass close to the shoulder and the elbow snap outwards)
  const J=RIGDATA,O=RIG.pose({...P,...o,handL:null,handR:null}),S=M.pt(O[1],V.add(J.shR,[0,o.shrug,0])),E0=M.pt(O[7],J.elR),W0=M.pt(O[11],J.wrR),r=O[11],q=J.haR,wa=lift(x-1.5),wh=lift(x-3),wl=glide5(-46,-39,x)*(1-glide5(24,36,x)),/* on the stick the arm is a little stretched: that goes first, or the elbow sticks and then snaps out */
   e=slerp(N(V.sub(E0,S)),N(flow(E,x)),w),a=slerp(N(V.sub(W0,E0)),N(flow(A,x-2)),wa),h=slerp(N(M.dir(r,[q[0],q[1],q[2]])),N(flow(H,x-4)),wh),b1=N(V.mix(M.dir(r,[q[4],q[5],q[6]]),V.mix([.12,-.78,-.62],[.42,-.10,-.90],flow(Q,x-3)[0]),wh)),
   p=V.add(V.add(S,V.mul(e,mix(V.len(V.sub(E0,S)),V.len(V.sub(J.elR,J.shR)),wl))),V.mul(a,mix(V.len(V.sub(W0,E0)),V.len(V.sub(J.wrR,J.elR)),wl)));
  o.handR={p,a:h,b:N(V.mad(b1,h,-V.dot(b1,h))),w:1,fist:wh<.10?1:0};if(wh>=.10)o.handR.soft=clamp(mix(1,flow(K,x-3.5)[0],sstep(.1,.5,wh)),-1.5,1)||.001;o.poleR=e;return o;};
 // what hangs on a spring follows late and swings past (fn over the pictures of the moment)
 const late=(fn,w,z)=>{let T=null;const h=.25;return x=>{if(!T){T=[];let y=fn(F0),v=0;const s=[];for(let i=F0;i<=F1+1;i++)s.push(fn(i));for(let t=F0;t<=F1;t+=h){T.push(y);const i=floor(t-F0),g=mix(s[i],s[i+1],t-F0-i);v+=(w*w*(g-y)-2*z*w*v)*h;y+=v*h;}}const u=clamp((x-F0)/h,0,T.length-1.01),i=floor(u);return mix(T[i],T[i+1],u-i);};};
 let L=null;const lags=c=>L||=(()=>{const hy=x=>CITY.rider.wParams(c+x).hyaw,tl=x=>roll(x)+.5*(x<-60||x>44?0:flow(B,x)[1]);return{hy,tl,hair:late(hy,.24,.30),bow:late(hy,.34,.28),skirt:late(tl,.20,.32),top:late(tl,.26,.30)};})();
 // the cloth: the sleeve of the raised arm is a bell of cloth round it (WAVE.bell, 27zz_wave.js), the skirt swings a little behind the broom, hair and bow behind the head
 const RACE=f=>f>4811.5?0:glide5(4736,4752,f);   // in the race the sleeves of the stored cloth stand off her arms like paddles: there both lie round the arm
 const BALL=f=>glide5(4321,4338,f)*(1-glide5(4398,4424,f));   // the same round the arm that holds the balloons
 const cloth=(f,c)=>{const x=f-c,r=RACE(f),here=x>F0&&x<F1;if(!here&&r<=0&&BALL(f)<=0)return null;const w=BALL(f)>0?BALL(f):here?sstep(0,1,glide5(-47,-26,x)*(1-glide5(14,38,x))):0,q=here?lags(c):null,s=q?clamp(q.skirt(x)-q.tl(x),-.10,.10):0,hs=q?clamp(q.top(x)-q.tl(x),-.12,.12):0,hy=q?clamp(q.hair(x)-q.hy(x),-.6,.6):0,by=q?clamp(q.bow(x)-q.hy(x),-.5,.5):0;
  return{hem:1,dress(){},
   settle(D,P,O){if(w>0||r>0)WAVE.bell(D,P,O,f,{w:[r,max(w,r)],len:.90,air:[0,0,.55],rd:.075});if(abs(s)>1e-4){const R=D.RF;for(let i=0;i<D.nf;i++){const y=R[3*i+1];if(y<.20){const d=.20-y;P[3*i]+=s*d*sstep(0,.12,d)*.9;}}}},
   hair(G){if(abs(hy)+abs(hs)<1e-4)return;for(let g=0;g<G.length/45;g++)for(let i=1;i<15;i++){const j=g*45+3*i,k=Math.pow(i/14,1.5),an=hy*k*.75,co=Math.cos(an),si=Math.sin(an),X=G[j],Z=G[j+2]+.035;G[j]=X*co-Z*si+hs*k*.10;G[j+2]=X*si+Z*co-.035;}},
   bow(o,B){const p=B.pt,q=BOWCAGE.knot;if(abs(by)<1e-4)return o;for(let i=0,j=0;i<B.n;i++,j+=3)if(p[i]<1.5){const X=o[j]-q[0],Z=o[j+2]-q[2],an=by*.5*sstep(.01,.09,Math.hypot(X,o[j+1]-q[1],Z)),co=Math.cos(an),si=Math.sin(an);o[j]=q[0]+X*co-Z*si;o[j+2]=q[2]+X*si+Z*co;}return o;}};};
 return{pose,roll,cloth};})();
