// ---------- the end of the one flight: the world sinks into the dark, only the cat stays lit; it jumps up, and where its paws come down the letters of the title are born, one by one ----------
// Times are pictures of the flight (n of drawJourney) from N0 on; the film shows picture n as number n-915 here (V 5352 = 6267). Everything is a pure function of the picture.
// The last pictures of the farm by night are drawn as ever (38z) and dimmed as a whole; over them, by as much as they sink, comes the cat alone in the light it has from now on: same place, same posture, so nothing of it moves or jumps.
// When the dark is complete (N1) only the cat, the writing and the dust are drawn.
// The letters are drawings of their own: strokes with a width that swells and thins; once worked out as a field of distances (sharp at any size).
// ENDLET.T: the pictures at which the fore paws come down (tools/sound/part_end.py has the same numbers)
const ENDLET=(()=>{
 const g5=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10);},bell=(c,w,x)=>Math.exp(-(((x-c)/w)**2)),hump=(a,b,c,d,x)=>g5(a,b,x)*(1-g5(c,d,x)),{PI,TAU=2*Math.PI}=Math,{abs,sin,cos,min,max,exp,sqrt}=Math;
 const N0=6267,N1=6301,NEW=N0,F0=9386,on=n=>!PRE&&TEMPO.own&&n>=N0&&n<6999;   // F0: picture of the farm leg shown at N0
 // ---- the letters. Stroke: p: [x, y, half width] in heights of a small letter; a, b: the curl before its first and behind its last point [radius there, at its tip, degrees, half width of the tip]; o: a ring [middle, radii, where it is thin]
 const foot=(x)=>[[x-.005,.30,.074],[x+.008,.13,.064],[x+.058,.028,.036],[x+.135,.004,.018],[x+.205,.05,.011]];
 const flag=(x,y)=>({p:[[x-.215,y-.135,.008],[x-.165,y-.075,.012],[x-.085,y-.035,.021],[x-.01,y-.022,.036]],a:[.06,.028,75,.007]});
 const GL={
 M:{w:2.0,s:[{p:[[.27,1.655,.030],[.40,1.60,.054],[.52,1.32,.082],[.66,.88,.087],[.79,.47,.062],[.862,.25,.020]],a:[.13,.055,205,.008]},
  {p:[[.385,1.60,.012],[.392,1.2,.016],[.33,.66,.021],[.20,.22,.030],[.04,.015,.033],[-.10,.02,.028]],b:[.115,.045,-265,.007]},
  {p:[[.864,.25,.018],[.98,.70,.015],[1.10,1.18,.014],[1.205,1.60,.014]]},
  {p:[[1.225,1.645,.030],[1.285,1.50,.066],[1.295,1.12,.090],[1.325,.70,.096],[1.41,.30,.080],[1.55,.06,.048],[1.71,-.005,.030]],a:[.10,.05,60,.008],b:[.125,.045,275,.007]}]},
 a:{w:.71,s:[{p:[[.105,.80,.036],[.125,.90,.028],[.225,.99,.016],[.34,.975,.026],[.43,.85,.060],[.455,.62,.076],[.45,.38,.078],[.462,.15,.066],[.512,.03,.036],[.585,.004,.018],[.655,.05,.011]],a:[.034,.012,190,.026],b:[.06,.03,70,.007]},
  {p:[[.445,.555,.012],[.28,.535,.015],[.125,.43,.043],[.055,.25,.068],[.10,.07,.048],[.21,.0,.020],[.335,.055,.013],[.445,.21,.012]]}]},
 g:{w:.69,s:[{o:[.265,.66,.198,.338,.16]},{p:[[.175,.352,.012],[.095,.27,.021],[.095,.17,.037],[.24,.115,.049],[.41,.07,.056],[.50,-.075,.054],[.455,-.29,.040],[.30,-.42,.019],[.13,-.41,.022],[.01,-.28,.036],[.02,-.10,.029],[.11,.03,.014],[.215,.11,.011]]},
  {p:[[.40,.885,.011],[.465,.985,.015],[.555,1.04,.024]],b:[.062,.026,-215,.030]}]},
 i:{w:.44,s:[flag(.18,1),{p:[[.182,.965,.050],[.180,.80,.070],[.176,.55,.075],...foot(.18)],b:[.06,.03,75,.007]},{p:[[.165,1.35,.094]]}]},
 c:{w:.60,s:[{p:[[.455,.80,.036],[.445,.905,.026],[.36,.99,.016],[.235,.965,.028],[.11,.82,.062],[.055,.58,.079],[.065,.33,.076],[.145,.11,.055],[.28,.002,.028],[.41,.04,.015],[.50,.14,.010]],a:[.034,.012,-190,.026],b:[.10,.05,45,.007]}]},
 D:{w:1.44,s:[{p:[[.432,1.645,.030],[.424,1.57,.066],[.413,1.45,.077],[.402,1.15,.074],[.398,.80,.073],[.402,.45,.074],[.413,.18,.078],[.422,.07,.066],[.43,.005,.028]]},
  {p:[[.02,1.585,.029],[.24,1.66,.021],[.52,1.67,.023],[.82,1.58,.052],[1.065,1.34,.088],[1.18,.95,.106],[1.135,.54,.095],[.95,.205,.062],[.70,.03,.032],[.43,-.01,.019],[.22,.012,.017]],a:[.20,.05,255,.007],b:[.10,.04,-160,.007]}]},
 e:{w:.62,s:[{p:[[.07,.515,.011],[.25,.590,.012],[.468,.735,.015]]},{p:[[.468,.735,.018],[.485,.84,.042],[.405,.965,.027],[.28,.992,.017],[.135,.86,.055],[.055,.60,.079],[.065,.34,.077],[.145,.112,.056],[.285,.002,.028],[.42,.045,.015],[.515,.15,.010]],b:[.10,.05,45,.007]}]},
 l:{w:.44,s:[flag(.18,1.68),{p:[[.182,1.645,.050],[.182,1.45,.070],[.176,1.10,.074],[.173,.70,.074],...foot(.18)],b:[.06,.03,75,.007]}]},
 v:{w:.64,s:[{p:[[.075,.955,.040],[.150,.80,.072],[.212,.51,.081],[.275,.22,.062],[.328,.0,.018]],a:[.075,.035,120,.007]},{p:[[.328,.0,.018],[.43,.26,.012],[.525,.56,.013],[.555,.80,.017],[.515,.955,.023]],b:[.055,.024,200,.008]}]},
 r:{w:.60,s:[flag(.165,1),{p:[[.167,.965,.050],[.165,.80,.069],[.162,.50,.073],[.162,.20,.070],[.163,.02,.060]]},{p:[[.01,.0,.012],[.10,-.012,.018],[.165,-.014,.020],[.23,-.012,.018],[.32,.0,.012]],a:[.05,.03,-60,.007],b:[.05,.03,60,.007]},{p:[[.215,.60,.011],[.275,.82,.013],[.375,.965,.020],[.475,.975,.034],[.53,.885,.040]],b:[.034,.014,-190,.030]}]},
 y:{w:.66,s:[{p:[[.075,.955,.040],[.150,.80,.072],[.215,.53,.081],[.29,.25,.062],[.365,.05,.018]],a:[.075,.035,120,.007]},{p:[[.545,.955,.023],[.585,.80,.017],[.555,.55,.013],[.455,.24,.013],[.345,-.05,.020],[.17,-.33,.034],[-.08,-.525,.044],[-.37,-.585,.043],[-.62,-.53,.037]],a:[.055,.024,-200,.008],b:[.175,.05,-300,.008]}]}};
 // a natural cubic spline through the points, over the root of their distance; the width between them without overshoot
 const spl=P=>{const n=P.length;if(n<2)return P;const t=[0];for(let i=1;i<n;i++)t.push(t[i-1]+Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1])**.75);
  const H=t.slice(1).map((v,i)=>v-t[i]),nat=k=>{const m=Array(n).fill(0),c=Array(n).fill(0),d=Array(n).fill(0);for(let i=1;i<n-1;i++){const r=6*((P[i+1][k]-P[i][k])/H[i]-(P[i][k]-P[i-1][k])/H[i-1]),b=2*(H[i-1]+H[i])-H[i-1]*c[i-1];c[i]=H[i]/b;d[i]=(r-H[i-1]*d[i-1])/b;}for(let i=n-2;i>0;i--)m[i]=d[i]-c[i]*m[i+1];if(n>3){m[0]=m[1];m[n-1]=m[n-2];}return m;},mx=nat(0),my=nat(1),
  s=H.map((h,i)=>(P[i+1][2]-P[i][2])/h),g=P.map((_,i)=>i===0?s[0]:i===n-1?s[n-2]:s[i-1]*s[i]<=0?0:3*(H[i-1]+H[i])/((2*H[i]+H[i-1])/s[i-1]+(H[i]+2*H[i-1])/s[i])),o=[];
  for(let i=0;i<n-1;i++){const h=H[i],N=max(5,Math.ceil(Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1])/.028));for(let j=i?1:0;j<=N;j++){const u=j/N,a=1-u,c=(m,k)=>a*P[i][k]+u*P[i+1][k]+((a*a*a-a)*m[i]+(u*u*u-u)*m[i+1])*h*h/6;o.push([c(mx,0),c(my,1),(1+2*u)*a*a*P[i][2]+u*a*a*h*g[i]+u*u*(3-2*u)*P[i+1][2]-u*u*a*h*g[i+1]]);}}
  // the hand is steadier than the points: evened out over a few hundredths, the ends stay
  const K=o.length,G=[1,4,6,4,1];let q=o;for(let r=0;r<6;r++)q=q.map((v,i)=>{const R=min(2,i,K-1-i);if(!R)return v;const w=R===2?G:[0,1,2,1,0],S=w.reduce((a,b)=>a+b);return[0,1,2].map(k=>w.reduce((a,b,j)=>a+(b?b*q[i+j-2][k]:0),0)/S);});return q;};
 const curl=(q,p,[r0,r1,deg,w1])=>{const n=max(6,Math.ceil(abs(deg)/9)),s=Math.sign(deg)*PI/180*abs(deg)/n,o=[];let a=Math.atan2(p[1]-q[1],p[0]-q[0]),x=p[0],y=p[1];for(let i=0;i<n;i++){const r=r0*(r1/r0)**((i+.5)/n)*abs(s);a+=s/2;x+=cos(a)*r;y+=sin(a)*r;a+=s/2;o.push([x,y,p[2]*(w1/p[2])**((i+1)/n)]);}return o;};
 const pts=s=>{if(s.o){const[cx,cy,rx,ry,k]=s.o;return Array.from({length:73},(_,i)=>{const a=(.25+i/72)*2*PI;return[cx+rx*cos(a),cy+ry*sin(a),.012+.066*abs(cos(a-k))**1.6];});}
  let Q=spl(s.p);if(s.b)Q=[...Q,...curl(Q.at(-2),Q.at(-1),s.b)];if(s.a)Q=[...curl(Q[1],Q[0],s.a).reverse(),...Q];return Q;};
 // ---- the line of writing: place of every letter, the soft wave it lies on. LAND: where on the letter the cat comes down; GO: pictures to the next landing
 const WORD='Magic Delivery',GAP=.52,XH=.215,LETS=(()=>{let x=0;const o=[];for(const c of WORD){if(c===' '){x+=GAP;continue;}o.push({c,x,w:GL[c].w});x+=GL[c].w;}o.W=x;return o;})();
 const LAND={M:1.262,a:.30,g:.27,i:.165,c:.29,D:.56,e:.29,l:.178,v:.10,r:.36,y:-.04},GO=[8,7,7,7,10,7,8,7,9,7,7,9],SLIP=8;   // SLIP: the dot of the second i: it rolls away under the paws a little
 const T=(()=>{let t=N0+40;const o=[t];for(const g of GO)o.push(t+=g);return o;})(),END=T[12]+77;   // END: number of the first picture after the film
 const wave=x=>.13*sin(TAU*x/LETS.W*.9-1.5);
 const shape={};for(const l of LETS){const s=shape[l.c]||=GL[l.c].s.map(pts);const m=l.x+l.w/2,sl=(wave(m+.05)-wave(m-.05))/.1*.8,a=Math.atan(sl);l.m=m;l.co=cos(a);l.si=sin(a);l.y=wave(m);
  l.at=(x,y)=>[l.m+(x-l.w/2)*l.co-y*l.si,l.y+(x-l.w/2)*l.si+y*l.co];const x=LAND[l.c];let top=l.c==='y'?.99:-9;if(l.c!=='y')for(const q of s)for(const p of q){const d=abs(p[0]-x);if(d<p[2]+.012)top=max(top,p[1]+sqrt(max(0,p[2]*p[2]-d*d)));}l.lx=x;l.ly=top;l.top=l.at(x,top);}
 // the letter gives under the cat and springs back: at the landing, once more at the push. In metres down; b: how much it swings to the side (the dot)
 const dip=(k,n)=>{const x=n-T[k];if(x<=0)return 0;const A=k===SLIP?.030:k===12?.020:.017,sp=(t,a)=>t<=0?0:a*exp(-.20*t)*sin(min(t*.62,40));return sp(x,A)+(k<12?sp(x-GO[k]*.42,A*.5):0);};
 const roll=(k,n)=>k!==SLIP?0:.045*exp(-max(0,n-T[k])*.13)*sin(max(0,n-T[k])*.55);
 // ---- the plane of the writing in the world of the farm: upright, square to the eye, through the place where the cat sits
 let B=null;const base=()=>{if(B)return B;const N=NIGHTFALL,c=N.cam(F0+34),s=NIGHTCAT.sitting(clock(N0)),k=RCAT.k,g=V.mad(s.o,[0,1,0],-RCAT.foot*k),X=V.norm([c.w[0],0,c.w[2]]),Y=[0,1,0],Z=V.cross(X,Y),t0=LETS[0].top,O=V.sub(V.add(g,V.add(V.mul(X,.44),V.mul(Y,.60))),V.add(V.mul(X,t0[0]*XH),V.mul(Y,t0[1]*XH)));
  // the last place of the eye: square before the writing, which fills 78 of 100 parts of the width; a longer lens
  const F=2.1,d=LETS.W*XH/.79/(2*ASP)*F,mid=V.add(O,V.add(V.mul(X,(LETS.W/2-.06)*XH),V.mul(Y,.74*XH)));
  return B={g,X,Y,Z,O,cam:{p:V.mad(mid,Z,d),w:M.basis(X,Y,Z),F}};};
 const world=(x,y,z=0)=>{const b=base();return V.add(b.O,V.add(V.add(V.mul(b.X,x*XH),V.mul(b.Y,y*XH)),V.mul(b.Z,z)));};
 // where the cat's feet are on letter k at picture n
 const topAt=(k,n)=>{const l=LETS[k],p=world(...l.top);p[1]-=dip(k,n);return V.mad(p,base().X,roll(k,n));};
 // ---- the eye: that of the farm, then a slow glide with the cat to its last place
 const cam=n=>{const f=F0+n-N0,c=NIGHTFALL.cam(f),u=g5(N0+30,T[11],n);if(u<=0)return c;const b=base().cam,R=unquat(slerp(quat(c.w),quat(b.w),u),[0,0,0]);return mkCam(R,V.mix([c.w[12],c.w[13],c.w[14]],b.p,u),mix(c.F,b.F,u),.05,60);};
 // ---- the cat
 let CL=null;const clock=n=>{CL||=(()=>{const N=NIGHTFALL,g=f=>N.act(N.calm(f)),a=g(F0),v=g(F0)-g(F0-1);return{g,a,v};})();const f=F0+n-N0;return f<=F0?CL.g(f):CL.a+CL.v*(f-F0);};
 const CR=[N0+15,N0+24],WG=[N0+22,N0+28],OFF=N0+28.5;   // it gets up and turns into the crouch; one wiggle; the push
 // sitting on the path: it sees the light go, looks round and up, and there it wants to go. hy: + to the left of the picture
 const sitA=n=>NIGHTCAT.sitting(clock(n),c=>{const l=hump(N0+2,N0+6,N0+8,N0+12,n),r=g5(N0+8,N0+13,n);return{...c,hy:c.hy+.75*l-.80*r,hp:c.hp+.22*l+.30*r,hr:(c.hr||0)*(1-l)+.05*l,ex:mix(c.ex,.35*l-.35*r,min(1,l+r)),ey:c.ey+.25*(l+r),eR:.35*bell(N0+7,3,n),eL:.35*bell(N0+13,3,n),bl:max(c.bl*.0,bell(N0+9.5,1.3,n)),sq:c.sq+.05*(l+r),lz:c.lz-.03*r};});
 // the middle of its body: thrown from place to place, a stone's way between them; evened out a little, so that the landings are soft
 const G=.0104,UP=.113,NOD=(()=>{let Q=null;return()=>Q||=[[OFF+1.5,null],...T.map((t,k)=>[t+1.5,k])];})();
 const knot=(i,n)=>{const q=NOD()[i];return q[1]==null?V.add(base().g,[0,.150,0]):V.add(topAt(q[1],n),[0,UP,0]);};
 const raw=n=>{const Q=NOD(),b=base();if(n<=Q[0][0]){const h=K(n,[CR[0],.135],[CR[1],.088],[OFF-2,.080],[Q[0][0],.150]),w=sin((n-WG[0])/(WG[1]-WG[0])*TAU)*hump(WG[0],WG[0]+1.5,WG[1]-1.5,WG[1],n);return V.add(b.g,V.add([0,h,0],V.add(V.mul(b.Z,.013*w),V.mul(b.X,-.022*g5(CR[0],CR[1],n)+.030*g5(OFF-1.5,Q[0][0]+1,n)))));}
  let i=0;while(i<Q.length-1&&n>=Q[i+1][0])i++;if(i===Q.length-1)return V.add(knot(i,n),[0,.012*g5(0,6,n-Q[i][0]),0]);const m=Q[i+1][0]-Q[i][0],u=(n-Q[i][0])/m,p=V.mix(knot(i,n),knot(i+1,n),i?u:mix(u,u*u*(3-2*u),.0));p[1]+=G*m*m/2*u*(1-u);if(!i)return p;return p;};
 const K=(x,...k)=>spline(k,x)[0];
 const mid=n=>{let p=[0,0,0],s=0;for(let j=-4;j<=4;j++){const w=exp(-.5*(j*.5/.85)**2);p=V.mad(p,raw(n+j*.5),w);s+=w;}return V.mul(p,1/s);};
 const vel=n=>V.sub(mid(n+.75),mid(n-.75)).map(v=>v/1.5);
 // which hop, how far in it (0 at one soft touch, 1 at the next)
 const hop=n=>{const Q=NOD();let i=0;while(i<Q.length-1&&n>=Q[i+1][0])i++;return n<Q[0][0]?[-1,0]:i===Q.length-1?[i,0]:[i,(n-Q[i][0])/(Q[i+1][0]-Q[i][0])];};
 // paws: on letter k from.. to; the fore paws come down first and leave first
 const ST=i=>i<2?[0,2.3]:[1.9,3.8],spot=(i,k,n)=>{const b=base(),sd=i%2?1:-1,c=k<0?null:LETS[k].c,s=c==='i'||c==='l'?.45:1,fx=(i<2?.036+(i%2?.010:0):-.034+(i%2?.006:0))*s,p=k<0?b.g:topAt(k,n);return V.add(p,V.add(V.mul(b.X,fx+(k<0?.035*(i<2?1.6:-.8):0)),V.mul(b.Z,sd*(i<2?.020:.026)*(k<0?1.2:s*.8))));};
 const soft3=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
 const TURN=.26;   // it goes to the right, turned to the eye by so much: one sees its face
 const run=n=>{const b=base(),c=mid(n),v=vel(n),vh=V.dot(v,b.X),[i,u]=hop(n),air=i<0||i===13?0:sin(PI*u),first=i===0,cr=1-g5(OFF-1,OFF+2,n),y0=Math.atan2(b.X[0],-b.X[2]),gx=g5(CR[0],CR[1],n);
  const pit=i<0&&n<OFF-1?-.10*gx:clamp((first?.80:.62)*Math.atan2(v[1],abs(vh)+.016)*g5(OFF-2,OFF+1,n),-.72,.95),sl=SLIP>=0?bell(T[SLIP]+3.4,2.2,n):0,look=.35+.35*bell(T[4]+1,3,n)+.35*bell(T[9]+2,3,n);
  // the tail swings behind what the body does
  const lagv=d=>vel(n-d)[1],t=n-N0,tu=j=>[.045,.095,.150][j-1]-1.15*lagv(1.2*j)*[1,1.6,2.1][j-1]+.02*sin(t*.31-j*.9),ts=j=>[.012,.035,.055][j-1]*sin(t*.23-j*.8)+.06*sl*j/3*sin(t*.9);
  const o=TAKECAT.make({c,yaw:y0+TURN+.05*sin(t*.5)*air-.20*sin((n-WG[0])/(WG[1]-WG[0])*TAU)*hump(WG[0],WG[0]+1.5,WG[1]-1.5,WG[1],n),pit:pit+.30*sl,roll:.22*sl*sin(t*.8),len:mix(mix(.86,.80,cr),first?1.17:1.10,air),arch:mix(mix(.034,.046,cr*gx),-.006,g5(.05,.5,air)),
   head:[look-(i<0?.0:.10*air),i<0?mix(.05,.50,g5(CR[0]+3,OFF-2,n)):first?mix(.55,-.25,g5(.35,.9,u)):clamp(.05+2.2*v[1],-.32,.30),.06*sin(t*.4)-.18*sl],neck:-.010*(1-air),ears:.10+.25*air*(first?1:.6)+.4*sl,puff:1.04+.05*air,gz:[-.15,i<0?.35:-.15],bk:0,
   tail:(tb,at,H)=>[tb,at(H,ts(1),tu(1),-.125),at(H,ts(2),tu(2),-.185),at(H,ts(3),tu(3),-.215)]});
  const L=(p,r,u_,f)=>V.mad(V.mad(V.mad(p,o.r,r),o.u,u_),o.f,f),leg=(p,q,l)=>{const d=V.sub(q,p),m=V.len(d);return m>l?V.mad(p,d,l/m):q;};
  o.paws=[0,1,2,3].map(j=>{const sd=j%2?1:-1,s=ST(j),e=.35*(j%2),a=k=>k<0?-1e9:T[k]+s[0]+e,z=k=>k<0?(j<2?OFF-.5+e:OFF+2.2+e):k===12?1e9:T[k]+s[1]+e+(k===SLIP?1.5:0);
   let k=-1;while(k<12&&n>=a(k+1))k++;if(n<=z(k)){let p=spot(j,k,n);if(k<0){const q=V.add(spot(j,-1,n),[0,.022*sin(PI*clamp((n-CR[0]-j*1.3)/4.5,0,1)),0]);p=q;}if(k===SLIP)p=V.mad(p,b.X,(j<2?.030:-.004)*sl);return leg(j<2?o.S:o.H,p,j<2?.182:.182);}
   const w=(n-z(k))/(a(k+1)-z(k)),A=spot(j,k,n),C=spot(j,k+1,n),tuck=j<2?V.mix(L(o.S,.030*sd,-.098,.088),L(o.S,.028*sd,-.122,.108),w):V.mix(V.mix(L(o.H,.030*sd,-.082,-.135),L(o.H,.031*sd,-.128,-.052),g5(.20,.65,w)),L(o.H,.030*sd,-.132,.050),g5(.6,1,w));
   return leg(j<2?o.S:o.H,V.mix(V.mix(A,tuck,soft3(0,j<2?.60:.50,w)),C,soft3(j<2?.30:.42,1,w)),j<2?.180:.180);});
  const fold=j=>{const s=ST(j),k=max(0,min(12,i-1));return 1-.8*air;};
  o.hocks=[2,3].map(j=>V.add(o.paws[j],V.add(V.mul(o.f,-.034*fold(j)-.006),V.add(V.mul(o.u,.052*(1-.35*(1-fold(j)))),[0,0,0]))));
  if(cr>0&&i<0)o.hocks=o.hocks.map((h,q)=>V.mix(h,V.add(o.paws[q+2],V.add(V.mul(b.X,-.040),[0,.030,0])),gx*cr*.9));
  return o;};
 // at the end of the word it turns round to us and sits down over both arms of the y
 const SD=[T[12]+4,T[12]+19];
 const sitZ=n=>{const b=base(),k=RCAT.k,t=n-N0,p=topAt(12,n),fw=V.norm(V.add(b.Z,V.mul(b.X,-.30))),X=V.cross(fw,[0,1,0]),o=V.add(p,[0,RCAT.foot*k-.004,0]),e=g5(SD[0]+4,SD[1]+3,n),flick=(c,u,d)=>g5(c,c+u,n)*(1-g5(c+u+1.5,c+u+1.5+d,n));
  const g=base().cam,to=V.sub(g.p,V.add(o,[0,.05,0])),r=V.dot(to,X),f=V.dot(to,fw),yw=Math.atan2(r,f),pt=Math.atan2(to[1],Math.hypot(r,f)),tl=x=>[.55+.16*sin(x*.055)+.06*sin(x*.13),.22+.10*sin(x*.047+1)];
  return CATR.figure(o,X,[0,1,0],V.mul(fw,-1),[0,1,0],fw,{hy:mix(.6,yw,e)+.02*sin(t*.06)-.30*hump(SD[1]+4,SD[1]+9,SD[1]+17,SD[1]+23,n),hp:pt*.7+.02*sin(t*.09+1)-.06*hump(SD[1]+4,SD[1]+9,SD[1]+17,SD[1]+23,n),hr:.11*g5(SD[1]+3,SD[1]+10,n)-.05*g5(SD[1]+24,SD[1]+34,n),cr:.05*(1-e),sq:.016*sin(t*.19),lx:0,lz:.010*sin(t*.09),ex:-.35*hump(SD[1]+3,SD[1]+6,SD[1]+17,SD[1]+20,n),ey:.1*pt,bl:bell(SD[1]+27,1.7,n),eR:.5*flick(SD[1]+20,2.5,6),eL:.45*flick(SD[1]+1,2.5,6)+.25*flick(SD[1]+34,3,7)},[0,1,2,3].map(i=>tl(t-3.5*i)),t/FPS);};
 // the last light: first the letters go, then the coat, its eyes and its bow last
 const LAST_=n=>[(1-soft3(END-28,END-4,n))**2.7,(1-soft3(END-24,END-3,n))**2.2,(1-soft3(END-12,END-1,n))**1.8];
 // from one posture into the other
 const blend=(a,b,t)=>{const P=(x,y)=>V.mix(x,y,t),Q=(x,y)=>V.norm(V.mix(x,y,t)),X=Q(a.h.X,b.h.X),Z0=Q(a.h.Z,b.h.Z),Z=V.norm(V.mad(Z0,X,-V.dot(X,Z0))),m=k=>mix(a[k]||0,b[k]||0,t),kn=p=>p.knee??.5;return{H:P(a.H,b.H),S:P(a.S,b.S),u:Q(a.u,b.u),f:Q(a.f,b.f),r:Q(a.r,b.r),arch:m('arch'),h:{o:P(a.h.o,b.h.o),X,Y:V.cross(Z,X),Z},paws:a.paws.map((v,i)=>P(v,b.paws[i])),hocks:a.hocks.map((v,i)=>P(v,b.hocks[i])),tail:a.tail.map((v,i)=>P(v,b.tail[i])),eR:m('eR'),eL:m('eL'),bk:m('bk'),gz:[0,1].map(i=>mix(a.gz[i],b.gz[i],t)),puff:mix(a.puff||1,b.puff||1,t),claw:0,slim:m('slim'),knee:mix(kn(a),kn(b),t)};};
 // the posture in the world at picture n; cl: how far the body is that of the sitting figure
 const pose=n=>{const J=TAKECAT.joints,a=g5(CR[0],CR[1],n),z=g5(SD[0],SD[1],n);let p,cl=null;if(a<1){const s=sitA(n),j=J(s);p=a<=0?j:blend(j,run(n),a);cl={w:1-g5(CR[0],CR[0]+6,n),s};p.sit=1-a;p.fig=s;p.low=1;}else if(z>0){const s=sitZ(n);p=z>=1?J(s):blend(run(n),J(s),z);p.paws=p.paws.map((v,i)=>V.add(v,[0,.016*sin(PI*clamp(z*1.5-i*.12,0,1)),0]));cl={w:g5(SD[1]-7,SD[1],n),s};p.sit=z;p.fig=s;p.step=[0,1,2,3].map(i=>.016*sin(PI*clamp(z*1.5-i*.12,0,1)));if(z>.0){const b=base(),h=p.H,q=(x,y,k)=>V.add(h,V.add(V.add(V.mul(b.X,x),[0,y,0]),V.mul(b.Z,k))),t=n-N0,e=g5(SD[0]+3,SD[1]+5,n),tp=sin(t*.105),w=[q(.0,.0,-.055),q(.075,-.05,-.06),q(.118+.008*tp,-.155,.005),q(.170+.034*tp,-.116+.034*sin(t*.105-.9),.035)];p.tail=p.tail.map((v,i)=>V.mix(v,w[i],e));}}else p=run(n);
  return{p,cl};};
 // the same in the space of m
 const inTo=(q,m)=>{const i=M.invRigid(m),p=TAKECAT.into(q.p,i);if(q.p.tail.length===10&&q.p.h.C)p.h.C=M.pt(i,q.p.h.C);p.up=V.norm(M.dir(i,[0,1,0]));if(q.cl&&q.cl.w>0)p.cl={w:q.cl.w,s:CATR.move(q.cl.s,i)};p.wind=[0,-.05,.02,.06];if(q.p.sit){p.sit=q.p.sit;p.step=q.p.step;p.low=q.p.low;p.fig=CATR.move(q.p.fig,i);}return p;};
 // as long as the farm is still there, its cat is this one; from picture NEW on in the very skin it has in the dark: one body in both pictures, so nothing is seen twice while the garden goes
 {const own=TAKECAT.update;TAKECAT.update=function(cat,it,O,O0){if(it.land==null||!on(JNOW)||!JOURNEY)return own.call(this,cat,it,O,O0);if(!cat.night)own.call(this,cat,it,O,O0);const n=JNOW;const q=inTo(pose(n),it.m),q0=inTo(pose(n-.5),it.pm||it.m);TAKECAT.put(cat,q,q0,n/FPS);if(n>=NEW)cat.sh=wear(cat,q,q0);return true;};}
 // ---- pictures
 let R_=null;const FS_SDF=`in vec2 uv;out vec4 o;void main(){o=vec4(0.);}`;
 // the field of a letter: how far from its edge (in heights of a small letter, inside less than 0), how far along the writing (0..1)
 const PX=132,PAD=.34;const field=c=>{const S=shape[c];let x0=9,x1=-9,y0=9,y1=-9;for(const s of S)for(const p of s){x0=min(x0,p[0]-p[2]);x1=max(x1,p[0]+p[2]);y0=min(y0,p[1]-p[2]);y1=max(y1,p[1]+p[2]);}x0-=PAD;x1+=PAD;y0-=PAD;y1+=PAD;const w=Math.ceil((x1-x0)*PX),h=Math.ceil((y1-y0)*PX),D=new Float32Array(w*h*4).fill(9);
  let L=0;const len=S.map(s=>s.map((p,i)=>i?Math.hypot(p[0]-s[i-1][0],p[1]-s[i-1][1]):0)),tot=len.flat().reduce((a,b)=>a+b,0)||1;
  S.forEach((s,q)=>{for(let i=0;i<max(1,s.length-1);i++){const a=s[i],b=s[i+1]||a,ex=b[0]-a[0],ey=b[1]-a[1],ee=ex*ex+ey*ey+1e-12,l=len[q][i+1]||0,R=.42,i0=max(0,floor((min(a[0],b[0])-R-x0)*PX)),i1=min(w-1,Math.ceil((max(a[0],b[0])+R-x0)*PX)),j0=max(0,floor((min(a[1],b[1])-R-y0)*PX)),j1=min(h-1,Math.ceil((max(a[1],b[1])+R-y0)*PX));
    for(let j=j0;j<=j1;j++)for(let k=i0;k<=i1;k++){const X=x0+(k+.5)/PX-a[0],Y=y0+(j+.5)/PX-a[1],t=clamp((X*ex+Y*ey)/ee,0,1),dx=X-t*ex,dy=Y-t*ey,d=sqrt(dx*dx+dy*dy)-a[2]-(b[2]-a[2])*t,o=4*(j*w+k);if(d<D[o]){D[o]=d;D[o+1]=(L+l*t)/tot;}}L+=l;}});
  for(let o=0;o<D.length;o+=4){D[o]=min(D[o],.4);if(D[o+1]>1)D[o+1]=1;}
  const t=tex2D(w,h,gl.RGBA32F);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.FLOAT,D);return{t,box:[x0,y0,x0+w/PX,y0+h/PX]};};
 // how many pictures after the touch a place of the letter is written: from the paws outwards, along the strokes
 const WR=8.5,far=l=>l.far||=max(...shape[l.c].flat().map(p=>Math.hypot(p[0]-l.lx,p[1]-l.ly))),when=(l,x,y,u)=>.4+WR*(.74*Math.hypot(x-l.lx,y-l.ly)/far(l)+.26*u);
 const VS_L=`#version 300 es
precision highp float;uniform mat4 uVPo;uniform vec3 uO,uX,uY;uniform vec4 uBx;out vec2 lp;out float gx;void main(){vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1);lp=mix(uBx.xy,uBx.zw,q);vec3 w=uO+uX*lp.x+uY*lp.y;gl_Position=uVPo*vec4(w,1.);}`;
 // white strokes; while they are young, gold and a glow around them; uSh: where the last shimmer is (in the letter's own x)
 const FS_L=`in vec2 lp;uniform sampler2D uD;uniform vec4 uBx;uniform vec3 uLd;uniform float uT,uWr,uSh,uSk,uK;out vec4 o;void main(){vec4 q=texture(uD,(lp-uBx.xy)/(uBx.zw-uBx.xy));float d=q.x,fw=max(length(fwidth(lp))*.62,1e-5),tw=.4+uWr*(.74*length(lp-uLd.xy)/uLd.z+.26*q.y),t=uT-tw,ink=smoothstep(-.2,1.3,t),yg=exp(-max(t,0.)/4.2)*ink,ed=smoothstep(.36,.20,d);
 float tg=uT-(.4+uWr*(.74*length(lp-uLd.xy)/uLd.z+.13)),ig=smoothstep(-1.,2.5,tg),gg=exp(-max(tg,0.)/4.2)*ig;float c=clamp(.5-d/fw,0.,1.),h=exp(-max(d,0.)/.055)*ed,h2=exp(-max(d,0.)/.13)*ed,s=uSk*exp(-pow((lp.x-uSh)/.55,2.));
 vec3 W=vec3(2.85,2.87,2.95),au=vec3(1.,.72,.34);vec3 k=W*c*ink+au*(c*yg*1.5+h*gg*.55+h2*gg*.10)+vec3(.75,.80,1.)*h2*ig*.010+vec3(1.,.90,.70)*s*ink*(h*.40+c*1.2);
 k*=uK;o=vec4(k,c*ink);}`;
 // the dust: every grain has its place in a stroke; it comes out of the dark in a turn, lights up as it settles; a few do not settle and fall
 const VS_D=`#version 300 es
precision highp float;layout(location=0)in vec4 aA;layout(location=1)in vec4 aB;layout(location=2)in vec4 aC;uniform mat4 uVPo,uPV;uniform vec3 uO,uX,uY,uZ;uniform float uN,uPx,uAsp;out vec2 q;out vec3 c;flat out float ln;
vec3 way(float n,out float a){float t=n-aA.z,tw=aA.w,tb=tw*.30*aB.x-.4,k=clamp((t-tb)/(tw-tb+.6),0.,1.),e=1.-k;e=e*e*(1.+.6*k);float an=aB.y*6.2832+e*(2.2+1.6*aB.z),r=(.12+.55*aB.w*aB.w)*e;vec2 p=aA.xy+r*vec2(cos(an),sin(an)*.85);float z=.10*e*sin(an*1.3+aB.x*9.);
 a=smoothstep(0.,.55,k)*(.16+1.1*k*k)*step(0.,t)*smoothstep(0.,2.5,t);float g=t-tw;if(g>0.){if(aC.w>.5){float L=9.+13.*aC.x,x=g/L;p+=vec2((aC.y-.5)*.075*g,.052*aC.z*g-.0052*g*g);z+=.02*aC.y*g*.2;a=1.35*max(0.,1.-x)*max(0.,1.-x);}else a*=exp(-g/1.7);}return uO+uX*p.x+uY*p.y+uZ*z;}
void main(){float a0,a1;vec3 w1=way(uN,a1),w0=way(uN-.45,a0);vec4 p1=uVPo*vec4(w1,1.),p0=uPV*vec4(w0,1.);vec2 s1=p1.xy/p1.w*vec2(uAsp,1.),s0=p0.xy/p0.w*vec2(uAsp,1.),d=s1-s0;float l=length(d);vec2 x=l>1e-5?d/l:vec2(1.,0.),y=vec2(-x.y,x.x);float rr=(.00095+.0016*aC.x*aC.x*aC.x)*(aC.w>.5?1.75:1.),r0=max(rr,uPx*.95),r=r0*2.6;a1*=min(1.,rr*rr/(r0*r0)*1.4);l=aC.w>.5?0.:min(l*.35,r*.75);vec2 g=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
 q=vec2(g.x*(l*.5+r)/r,g.y);ln=l*.5/r;vec2 m=(s0+s1)*.5+x*g.x*(l*.5+r)+y*g.y*r;float a=a1/(1.+ln*1.2);c=mix(vec3(1.,.70,.32),vec3(1.,.93,.80),aC.y)*a*3.6;gl_Position=a<=.002?vec4(2.,2.,2.,1.):vec4(m.x/uAsp,m.y,0.,1.);}`;
 const FS_D=`in vec2 q;in vec3 c;flat in float ln;out vec4 o;void main(){float e=ln+1.,x=q.x/e,r=q.y*q.y,g=max(0.,1.-x*x);if(r>1.)discard;o=vec4(c*max(exp(-6.*r)-.0025,0.)*(ln<.3?exp(-6.*q.x*q.x*.9):mix(exp(-5.4*q.x*q.x),g*g,smoothstep(.3,1.2,ln))),0.);}`;
 const init=()=>{if(R_)return R_;const F={};for(const l of LETS)F[l.c]||=field(l.c);const R=rng(6901),A=[];LETS.forEach((l,k)=>{const P=shape[l.c],all=P.flatMap((s,i)=>s.map((p,j)=>[p,i,j])),len=[],n=[0];let tot=0;for(const s of P){for(let j=0;j<s.length;j++){tot+=j?Math.hypot(s[j][0]-s[j-1][0],s[j][1]-s[j-1][1])*(.25+6*s[j][2]):s.length===1?.35:0;len.push(tot);}}
   const cnt=Math.round(620+620*tot);for(let g=0;g<cnt;g++){const h=R()*tot;let i=0;while(i<len.length-1&&len[i]<h)i++;const p=all[i][0],a=R()*TAU,q=sqrt(R())*p[2]*.9,x=p[0]+cos(a)*q,y=p[1]+sin(a)*q,w=l.at(x,y);A.push(...w,T[k],when(l,x,y,len[i]/tot),R(),R(),R(),R(),R(),R(),R(),R()<.055?1:0);}});
  const v=vao([[vbuf(new Float32Array(A)),12,[[0,4,0],[1,4,4],[2,4,8]],1]]);return R_={F,v,n:A.length/12,l:new Prog('endlet',FS_L,VS_L),l2:new Prog('endlet2',FS_L.replace('out vec4 o;','layout(location=0)out vec4 o;layout(location=1)out vec4 oV;').replace('o=vec4(k,c*ink);','if(c*ink<.5)discard;o=vec4(k,1.);oV=vec4(0.,0.,3.,0.);'),VS_L),d:new Prog('enddust',FS_D,VS_D),mix:new Prog('endmix','in vec2 uv;uniform sampler2D uA,uB;uniform float uW;out vec4 o;void main(){o=vec4(texture(uA,uv).rgb*uW+texture(uB,uv).rgb*(1.-uW),1.);}'),sum:new Prog('endsum','in vec2 uv;uniform sampler2D uA;uniform float uW;out vec4 o;void main(){o=vec4(texture(uA,uv).rgb*uW,1.);}'),out:new Prog('endout','in vec2 uv;uniform sampler2D uA;uniform float uW;out vec4 o;float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}void main(){vec2 p=gl_FragCoord.xy;o=vec4(texture(uA,uv).rgb+(h(p+uW)+h(p+uW+17.3)-1.)*(1./255.),1.);}'),va:gl.createVertexArray()};};
 // ---- its body in the dark, large in the picture: the same head, the same limbs and measures (27e), but all of one skin. Every limb is a line of balls; what lies between two of them is filled softly.
 // The points of finely woven tubes round the limbs are moved onto that skin; where limbs meet there is no seam and no edge
 const TB=[[52,36],[14,28],[44,22],[44,22],[44,22],[44,22],[60,18]],PTS=8;
 // sitting, in the measure of the figure (28_cat.js: times RCAT.k): [to the side, up from the seat, ahead, thickness]. The fore legs stand side by side before the chest, the thighs lie round beside them, the hind paws look out
 const SIT={torso:[[.066,-.044,.054],[.104,-.046,.068],[.158,-.026,.055],[.212,-.010,.034]],neck:[[.200,-.008,.033],[.262,.000,.020]],
  fore:[[.026,.182,.004,.026],[.029,.158,.012,.030],[.030,.124,.024,.0265],[.028,.092,.034,.0215],[.0255,.060,.041,.0180],[.0240,.032,.046,.0170],[.0240,.0175,.053,.0195],[.0245,.0140,.068,.0155]],
  hind:[[.028,.098,-.050,.046],[.037,.094,-.034,.052],[.041,.086,-.010,.048],[.043,.068,.008,.037],[.043,.044,.006,.026],[.044,.022,.000,.0195],[.046,.0170,.022,.0175],[.048,.0140,.037,.0140]]};
 // on the path it still has the outline of the figure it has been so far: drawn together below, as for a seat on a stick; the paws come out as it gets up
 const SIT0={torso:[[.070,-.040,.052],[.108,-.046,.069],[.160,-.027,.059],[.214,-.010,.038]],neck:SIT.neck,
  fore:[[.027,.182,.004,.029],[.030,.158,.010,.032],[.029,.124,.020,.028],[.025,.094,.026,.024],[.020,.066,.030,.020],[.0175,.036,.032,.019],[.0170,.023,.036,.0180],[.0170,.020,.044,.0145]],
  hind:[[.026,.104,-.048,.046],[.036,.100,-.034,.052],[.040,.092,-.012,.047],[.034,.073,.002,.038],[.026,.051,.004,.030],[.022,.035,.004,.024],[.022,.027,.012,.0190],[.022,.024,.020,.0145]]};
 const SM=(a,b,k)=>{const h=max(0,k-abs(a-b))/k;return[min(a,b)-h*h*k*.25,a<b?h*.5:1-h*.5];};
 // the limbs of posture p: lines of [x, y, z, thickness]
 const cr3=(P,m)=>{const o=[],n=P.length;for(let j=0;j<m;j++){const x=j/(m-1)*(n-1),i=min(n-2,floor(x)),t=x-i,a=P[max(0,i-1)],b=P[i],c=P[i+1],d=P[min(n-1,i+2)];o.push([0,1,2,3].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)));}return o;};
 const bz=(P,v)=>{const e=1-v,a=e*e*e,b=3*e*e*v,c=3*e*v*v,d=v*v*v;return[0,1,2].map(i=>a*P[0][i]+b*P[1][i]+c*P[2][i]+d*P[3][i]);};
 const limbs=p=>{const{H,S,u,f,r}=p,w=p.sit||0,md=V.mad(V.mix(H,S,.5),u,p.arch*1.5),q4=(v,t)=>[v[0],v[1],v[2],t],out=[];
  const st=w>0?p.fig:null,SI=p.low?SIT0:SIT,at=st&&((x,y,z,t)=>{const k=st.k,C=st.C,q=clamp(y*k/st.dy,0,C.length-1.001),l=q|0,e=q-l,a=C[l],b=C[l+1]||a,o=y*k-min(y*k,(C.length-1)*st.dy);return[0,1,2].map(i=>mix(a[0][i],b[0][i],e)+a[1][i]*o+a[3][i]*x*k-a[2][i]*z*k).concat(t*k);}),join=(A,B)=>w<=0?A:w>=1?B:A.map((a,i)=>a.map((v,k)=>mix(v,B[i][k],w)));
  const T0=[V.mad(V.mad(H,f,-.030),u,-.004),V.mad(V.mix(H,md,.42),u,.012),V.mad(V.mix(S,md,.42),u,.008),V.mad(V.mad(S,f,.022),u,.008)];
  out.push(cr3(join([q4(T0[0],.050),q4(T0[1],.061),q4(T0[2],.057),q4(T0[3],.045)],st?SI.torso.map(a=>at(0,...a)):null),24));
  const n0=V.mad(V.mad(S,f,.012),u,.016),n1=V.add(p.h.o,V.mul(p.h.Y,.004));out.push(cr3(join([q4(n0,.042),q4(V.mix(n0,n1,.5),.030),q4(n1,.018)],st?[at(0,...SI.neck[0]),at(0,.232,-.008,.026),q4(n1,.018)]:null),5));
  for(let i=0;i<4;i++){const g=i%2?1:-1,front=i<2,paw=p.paws[i],W=V.add(paw,[0,.016,0]),toe=V.add(V.mad(paw,f,.020),[0,.0125,0]);
   const root=front?V.add(V.mad(V.mad(S,r,g*.030),f,-.004),V.mul(u,-.010)):V.add(V.mad(V.mad(H,r,g*.034),f,.004),V.mul(u,-.004));let c;
   if(front){const e=ik_(root,W,.092,.092,V.add(V.mul(f,-1),V.mul(r,g*.12))),z=V.len(V.sub(W,e))>.10?V.mad(e,V.norm(V.sub(W,e)),.092):W;c=[V.mad(root,u,.022),root,V.mix(root,e,.6),e,V.mix(e,z,.5),z,V.add(paw,[0,.0155,0]),toe];}
   else{const hk=p.hocks[i-2],e=ik_(root,hk,.095,.092,V.add(V.mad(f,u,-.5),V.mul(r,g*.25))),h=V.len(V.sub(hk,e))>.10?V.mad(e,V.norm(V.sub(hk,e)),.092):hk;c=[V.mad(root,u,.018),root,V.mix(root,e,.55),e,h,V.mix(h,paw,.55),V.add(paw,[0,.0155,0]),toe];}
   const R=front?[.026,.033,.027,.0205,.0170,.0160,.0180,.0140]:[.032,.047,.039,.026,.0175,.0160,.0180,.0140];
   const A=join(c.map((v,k)=>q4(v,R[k])),st?SI[front?'fore':'hind'].map(a=>at(g*a[0]+.006*(p.low||0)*hump(.0,.035,.07,.125,a[1]),a[1],a[2],a[3]*(1-.03*(p.low||0)*(front?0:1)))):null);
   if(p.step&&p.step[i])for(let k=4;k<8;k++)A[k][1]+=p.step[i];out.push(cr3(A,26));}
  const tl=[];for(let j=0;j<22;j++){const v=j/21;tl.push(q4(bz(p.tail,v),mix(.0165,.0118,sstep(.1,1,v))));}out.push(tl);return out;};
 const ik_=(a,c,l1,l2,pole)=>{const d=V.sub(c,a),m=V.len(d)||1e-6,n=V.mul(d,1/m),L=clamp(m,abs(l1-l2)+.004,l1+l2-.002),x=(l1*l1-l2*l2+L*L)/(2*L),h=sqrt(max(0,l1*l1-x*x));return V.mad(V.mad(a,n,x),V.norm(V.mad(pole,n,-V.dot(pole,n))),h);};
 // distance to the skin and its direction: G_ = [distance, x, y, z]
 const G_=[0,0,0,0],near=(L,x,y,z,o)=>{let bd=9,bx=0,by=1,bz_=0;for(let i=0;i<L.length-1;i++){const a=L[i],b=L[i+1],ex=b[0]-a[0],ey=b[1]-a[1],ez=b[2]-a[2],X=x-a[0],Y=y-a[1],Z=z-a[2];let t=(X*ex+Y*ey+Z*ez)/(ex*ex+ey*ey+ez*ez+1e-12);t=t<0?0:t>1?1:t;const dx=X-t*ex,dy=Y-t*ey,dz=Z-t*ez,l=sqrt(dx*dx+dy*dy+dz*dz)+1e-9,d=l-a[3]-(b[3]-a[3])*t;if(d<bd){bd=d;bx=dx/l;by=dy/l;bz_=dz/l;}}o[0]=bd;o[1]=bx;o[2]=by;o[3]=bz_;return o;};
 const A1=[0,0,0,0],A2=[0,0,0,0],into2=(a,b,k)=>{const[d,t]=SM(a[0],b[0],k);a[0]=d;for(let i=1;i<4;i++)a[i]=a[i]*(1-t)+b[i]*t;return a;};
 const skinAt=(B,x,y,z)=>{const g=near(B[0],x,y,z,G_);into2(g,near(B[1],x,y,z,A1),.030);near(B[2],x,y,z,A1);into2(A1,near(B[3],x,y,z,A2),.004);into2(g,A1,.013);near(B[4],x,y,z,A1);into2(A1,near(B[5],x,y,z,A2),.004);into2(g,A1,.016);into2(g,near(B[6],x,y,z,A1),.012);const l=Math.hypot(g[1],g[2],g[3])||1;g[1]/=l;g[2]/=l;g[3]/=l;return g;};
 let BD=null;const body=cat=>{if(BD)return BD;const D=TAKECAT.mesh(),h=D.hv.length,I=[],src=D.sh.idx;for(let t=0;t<src.length;t+=3)if(src[t]<h&&src[t+1]<h&&src[t+2]<h)I.push(src[t],src[t+1],src[t+2]);let n=h;const C=Array.from(D.C.subarray(0,4*h));
  TB.forEach(([N,M_],m)=>{for(let j=0;j<N;j++){for(let i=0;i<M_;i++)C.push(0,m===6?.80:m<2?.70:.50,0,1);if(j<N-1)for(let i=0;i<M_;i++){const a=n+j*M_+i,b=n+j*M_+(i+1)%M_;I.push(a,b,a+M_,b,b+M_,a+M_);}}n+=N*M_;});
  const R=new Float32Array(3*n);for(let i=0;i<h;i++){const v=D.hv[i];for(let m=0;m<3;m++)R[3*i+m]=cat.R[3*v+m];}
  const T_=new Float32Array(3*n);{let o=3*h;TB.forEach(([N,M_],m)=>{const L=[.20,.10,.23,.23,.25,.25,.22][m],r=[.062,.036,.022,.022,.030,.030,.015][m];for(let j=0;j<N;j++)for(let i=0;i<M_;i++,o+=3){const a=i/M_*TAU;T_[o]=.4*m+r*cos(a);T_[o+1]=j/(N-1)*L;T_[o+2]=r*sin(a);}});}const A=V.norm([.62,.41,.67]),B_=V.norm(V.cross(A,[.3,1,-.2])),E=V.cross(A,B_),z=1/RCAT.k;for(let i=3*h;i<3*n;i+=3){const v=[T_[i]*z,T_[i+1]*z,T_[i+2]*z];R[i]=V.dot(v,A);R[i+1]=V.dot(v,B_);R[i+2]=V.dot(v,E);}
  const sh=new Sheet(n,new Uint32Array(I),R,new Float32Array(C),.013);return BD={sh,h,n,G:new Float32Array(4*n)};};
 // tubes round the limbs, moved onto the skin; g: direction and depth of the folds
 const weave_=(p,P,h,G)=>{const B=limbs(p);let o=3*h;TB.forEach(([N,M_],m)=>{const L=B[m],at=v=>{const x=v*(L.length-1),i=min(L.length-2,floor(x)),t=x-i;return[0,1,2,3].map(k=>mix(L[i][k],L[i+1][k],t));};let X=p.r;
   for(let j=0;j<N;j++){const v=j/(N-1),c=at(v),t=V.norm(V.sub(at(min(1,v+.02)),at(max(0,v-.02)))).slice(0,3);let q=V.mad(X,t,-V.dot(X,t));if(V.len(q)<1e-3)q=V.cross(t,[0,1,0]);X=V.norm(q);const Y=V.cross(t,X),e=v<.12?1-v/.12:v>.88?(v-.88)/.12:0,ca=sqrt(max(0,1-e*e)),en=v<.5?-1:1;
    for(let i=0;i<M_;i++,o+=3){const a=i/M_*TAU,rr=c[3]*max(ca,.02);let x=c[0]+(X[0]*cos(a)+Y[0]*sin(a))*rr+t[0]*en*e*c[3]*.9,y=c[1]+(X[1]*cos(a)+Y[1]*sin(a))*rr+t[1]*en*e*c[3]*.9,z=c[2]+(X[2]*cos(a)+Y[2]*sin(a))*rr+t[2]*en*e*c[3]*.9;
     for(let s=0;s<3;s++){const g=skinAt(B,x,y,z);x-=g[0]*g[1];y-=g[0]*g[2];z-=g[0]*g[3];}P[o]=x;P[o+1]=y;P[o+2]=z;
     if(G){const g=skinAt(B,x,y,z),k=o/3*4,nx=g[1],ny=g[2],nz=g[3];G[k]=nx;G[k+1]=ny;G[k+2]=nz;let s=0;for(const d of[.010,.024,.045]){const e_=skinAt(B,x+nx*d,y+ny*d,z+nz*d)[0]/d;s+=clamp(e_,0,1);}G[k+3]=s/3;}}}});};
 const wear=(cat,p,p0)=>{const b=body(cat),{sh,h,n,G}=b,D=TAKECAT.mesh().sh;sh.P.set(D.P.subarray(0,3*h));sh.Q.set(D.Q.subarray(0,3*h));weave_(p,sh.P,h,G);weave_(p0,sh.Q,h);const{P,Q}=sh,O=sh.D,HN=D.N;
  for(let i=0,o=0;i<n;i++,o+=10){const a=3*i;O[o]=P[a];O[o+1]=P[a+1];O[o+2]=P[a+2];if(i<h){O[o+3]=HN[a];O[o+4]=HN[a+1];O[o+5]=HN[a+2];O[o+9]=1;}else{O[o+3]=G[4*i];O[o+4]=G[4*i+1];O[o+5]=G[4*i+2];O[o+9]=G[4*i+3];}O[o+6]=Q[a];O[o+7]=Q[a+1];O[o+8]=Q[a+2];}gl.bindBuffer(gl.ARRAY_BUFFER,sh.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,O);return sh;};
 // eyes, nose, collar and whiskers as ever (28_cat.js); the coat: black, lit softly, so that one sees every limb; the moon only along the outline
 const FUR=`
 if(part==0.)N=normalize(vN);
 float ear=part==2.||part==1.?vC.z:0.,pk=smoothstep(.25,.85,ear)*smoothstep(uEar.x,uEar.y,r.y);
 float lf=1.-smoothstep(.10,.55,ear),cs=max(uCell,fw*.9),lv=exp2(ceil(log2(cs/.0008)))*.0008;vec3 g=r/lv,ci=floor(g),cf=g-ci-.5;float rn=h31(ci+part*7.),ln=(.45+.55*rn)*lf;
 if(vSh>0.){if(fur<.06||lf<.05)discard;float w=length(cf-(vec3(h31(ci+3.),h31(ci+5.),h31(ci+9.))-.5)*.35),th=.80*(1.-pow(vSh/ln,1.6));if(vSh>ln||w>th)discard;}
 float nv=sat(dot(N,V)),aoK=vF.z*mix(1.,ao,.6),hair=mix(1.,.72+.56*rn,.55*(1.-ear)),sd=mix(.72,1.12,vSh);
 float key=sat(dot(N,uSun)*.62+.38);key*=key;float up=.5+.5*N.y,moon=smoothstep(-.35,.85,dot(N,uL2));
 vec3 c=vec3(.0028,.0031,.0046)+(vec3(.0150,.0148,.0160)*key+vec3(.0050,.0078,.0165)*up*up)*hair*sd;c*=mix(.10,1.12,aoK*aoK)*uCo;
 c+=vec3(.15,.19,.30)*pow(1.-nv,2.9)*moon*mix(.25,1.,aoK)*(1.-.8*pk);
 vec3 pc=vec3(.300,.128,.165)*(.42+.75*key)*mix(.45,1.,smoothstep(uEar.x,uEar.y+.03,r.y))*mix(.6,1.,ao);c=mix(c,pc,pk);
 for(int i=0;i<3;i++)if(uPt[i].w>0.){vec3 d=uPt[i].xyz-vP;float k=dot(d,d);c+=uPtC[i]/(k+uPt[i].w)*.012*sat(dot(N,d/sqrt(k))*.7+.3)*aoK;}
 outp(c,0.);}`;
 const FS_K=()=>{const i=FS_RCAT.indexOf(' // fur: each small cell');return (FS_RCAT.slice(0,i)+FUR).replace('surf(vec3(.80,.76,.74)','surf(vec3(.012,.011,.013)').replace('void main(){float part=','void outq(vec3 c,float z){float p=floor(vC.x*10.+.5);outp(c*(p==3.||p==5.?uLast.y:uLast.x),z);}\nvoid main(){float part=').replaceAll('outp(surf','outq(surf').replaceAll('outp(c','outq(c').replace('outq(c*(p','outp(c*(p').replace('outp(vec3(.30)*L','outq(vec3(.30)*L');};
 // the light the cat has in the dark: the moon from behind and above, cool; a breath of warm gold from the front; and under its paws the young letters
 const LIT=n=>{const b=base(),d=(x,y,z)=>V.norm(V.add(V.add(V.mul(b.X,x),V.mul(b.Y,y)),V.mul(b.Z,z)));return{uSun:d(-.45,.55,.75),uSunC:[1.05,.88,.66],uL2:d(-.30,.80,-.55),uL2C:[3,3.5,4.6],uL3:d(.75,.35,-.55),uL3C:[.5,.6,.9],uSky:[.36,.45,.72],uHor:[.16,.18,.25],uGnd:[.10,.08,.06],uEnvI:.10};};
 const letter=(pr,k,n,c)=>{const l=LETS[k],t=n-T[k];if(t<=0)return;const b=base(),X=V.mul(b.X,XH),Y=V.mul(b.Y,XH),sh=mix(-1.2,LETS.W+1.2,clamp((n-SD[1]-4)/18,0,1)),Q=init(),f=Q.F[l.c],o=world(...l.at(0,0));o[1]-=dip(k,n);if(roll(k,n))o.splice(0,3,...V.mad(o,b.X,roll(k,n)*.5));
  pr.use({uVPo:c.vp,uO:o,uX:V.add(V.mul(X,l.co),V.mul(Y,l.si)),uY:V.add(V.mul(X,-l.si),V.mul(Y,l.co)),uBx:f.box,uD:f.t,uLd:[l.lx,l.ly,far(l)],uT:t,uWr:WR,uSh:sh-l.x,uSk:n>SD[1]+4&&n<SD[1]+22?1:0,uK:LAST_(n)[0]});gl.bindVertexArray(Q.va);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
 let BS=null,KP=null;const drawCat=(n,c,pc)=>{const R=initRider(),cat=R.cat,[p,p0,js]=NOW,at=q=>V.sub(V.mix(q.p.H,q.p.S,.5),[RAMB.c[0],RAMB.c[1]-.02,RAMB.c[2]]),m=M.tr(...at(p)),pm=M.tr(...at(p0)),keep=JOURNEY,L={...LIGHT0,...LIT(n)};R.at=null;JOURNEY=1;try{
  const q1=inTo(p,m),q0=inTo(p0,pm);if(!js){TAKECAT.put(cat,q1,q0,(n-N0)/FPS);BS=wear(cat,q1,q0);}
  if(!js){const s=RAMB.s,h=cat.sh;gl.bindFramebuffer(gl.FRAMEBUFFER,R.atl.fb);gl.viewport(0,0,s*8,s*4);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);const q=R.p.dep.use({});gl.bindVertexArray(h.vl);for(let i=0;i<32;i++){gl.viewport((i&7)*s,(i>>3)*s,s,s);q.set('uMVP',R.am[i]);gl.drawElements(gl.TRIANGLES,h.nl,gl.UNSIGNED_INT,0);}gl.disable(gl.POLYGON_OFFSET_FILL);}
  POST.fg.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.CULL_FACE);const inv=M.invRigid(m),eyeR=M.pt(inv,c.pos),al=new Float32Array(96);R.dir.forEach((d,i)=>al.set(skyRad(L,V.norm(d)),i*3));
  const pt=[],pc_=[];for(const k of T.map((t,k)=>k).filter(k=>n>T[k]&&n<T[k]+16).slice(-3)){const w=topAt(k,n),x=n-T[k];pt.push(w[0]+base().Z[0]*.05,w[1]-.05,w[2]+base().Z[2]*.05,.004);const e=.030*g5(0,2.5,x)*exp(-x/4.5);pc_.push(1.*e,.70*e,.34*e);}while(pt.length<12){pt.push(0,0,0,0);pc_.push(0,0,0);}
  const U={...L,...R.amb,uAl:al,uF2:L.uL2,uF3:L.uL3,uVPo:c.vp,uPVPo:pc.vp,uM:m,uPM:pm,uEyeO:c.pos,uShadow:SHADOW.tex,uShOn:0,uShW:0,uVelK:1,uMaxC:1e3,uEyeR:eyeR,uPxS:2/(c.F*H*FGK),uSunR:L.uSun,uHT:n/FPS,uDimL:0,uPt:pt,uPtC:pc_,uPano:SCENES.Z.pano&&SCENES.Z.pano.tex,uPanoR:SCENES.Z.pano&&SCENES.Z.pano.range};
  gl.vertexAttrib1f(6,0);KP||=new Prog('endcat',FS_K().replace('uniform float uCell','uniform vec2 uEar,uLast;uniform float uCo,uCell'),RAIR.vs(VS_RCAT));const s=cat.s,px=U.uPxS*V.len(V.sub(s.hp,eyeR)),ns=px>.004?6:10;RAIR.run(VS_RCAT,BS,U);
  KP.use({...U,uJx:[0,-1],uEar:[.100,.140],uCo:mix(.34,.66,g5(N0+34,T[1],n)),uLast:LAST_(n).slice(1),uCell:max(.0011,px*.85),uFlow:V.norm([.10*sin(s.t*2.9),-.5,1]),uGz:[...s.gz,0],uBlink:s.bk,uPup:0,uPuf:[s.puff,1/s.puff],uSh:0});gl.bindVertexArray(BS.vd);for(let i=0;i<=ns;i++){KP.set('uSh',i/ns*.98);gl.drawElements(gl.TRIANGLES,BS.ni,gl.UNSIGNED_INT,0);}
  // the letters it sits on stand before what hangs down behind them
  if(n>T[12]){const Q=init();for(const k of[11,12])letter(Q.l2,k,n,c);}gl.bindVertexArray(null);}finally{JOURNEY=keep;}};
 // the same eye, the picture moved by parts of a pixel.
 const shift=(c,jx,jy)=>{const m=Array.from(c.vp);for(let i=0;i<16;i+=4){m[i]+=jx*2/OW*m[i+3];m[i+1]+=jy*2/OH*m[i+3];}return{...c,vp:m};};
 // every picture is the mean of NS ones, each moved by another part of a pixel: smooth edges of fur, letters and whiskers
 const NS=12,dark=(n,seed,target)=>{const Q=init(),S1=Q.S1||=new RT(OW,OH,1,{fmt:gl.RGBA16F}),S2=Q.S2||=new RT(OW,OH,1,{fmt:gl.RGBA16F});gl.bindFramebuffer(gl.FRAMEBUFFER,S2.fb);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  const p=pose(n),p0=pose(n-.5);for(let j=0;j<NS;j++){NOW=[p,p0,j];darkOne(n,seed+j*31,S1.fb,(j+.5)/NS-.5,((j*5+2)%NS+.5)/NS-.5);gl.bindFramebuffer(gl.FRAMEBUFFER,S2.fb);gl.viewport(0,0,OW,OH);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE);fsq(Q.sum,{uA:S1.tex[0],uW:1/NS});gl.disable(gl.BLEND);}
  gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.viewport(0,0,OW,OH);fsq(Q.out,{uA:S2.tex[0],uW:1+n%97});};let NOW=null;
 // the cat, the writing and the dust in the dark
 const darkOne=(n,seed,target,jx,jy)=>{const G_=init(),P=POST,b=base(),c=shift(cam(n),jx,jy),pc=shift(cam(n-.45),jx,jy);P.env.bind([0,0,0,1]);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const X=V.mul(b.X,XH),Y=V.mul(b.Y,XH);
  LETS.forEach((l,k)=>letter(G_.l,k,n,c));
  gl.blendFunc(gl.ONE,gl.ONE);if(n>T[0]&&n<T[12]+40){G_.d.use({uVPo:c.vp,uPV:pc.vp,uO:b.O,uX:X,uY:Y,uZ:b.Z,uN:n,uPx:1/H,uAsp:ASP});gl.bindVertexArray(G_.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,G_.n);}
  gl.bindVertexArray(null);gl.disable(gl.BLEND);gl.depthMask(true);gl.drawBuffers(P.env.at);
  drawCat(n,c,pc);AIR=null;const rt=composite(P.env,P.fg,{k:.8,seed:floor(n),n:32});
  finishFrame(rt,{exp:1.10,bloom:.006,th:.95,vig:0,con:.0,sat:1.05,ca:0,tone:TONE1,grain:.002},seed,target);};
 {const own=drawJourneyOnce;drawJourneyOnce=function(n,opt={}){if(!on(n))return own(n,opt);n=min(n,journeyLength()-.01);const sd=(opt.seed??floor(n*7))%997;journeyScene('Z');let to=opt.target||null;if(to==='float'){POST.out=POST.out||new RT(OW,OH,1,{fmt:gl.RGBA32F,nearest:true});to=POST.out.fb;}
  if(n>=N1){JNOW=n;dark(n,sd,to);return;}const G_=init(),A=G_.A||=new RT(OW,OH),C=G_.C||=new RT(OW,OH);own(n,{...opt,target:A.fb});JNOW=n;dark(n,sd,C.fb);
  gl.bindFramebuffer(gl.FRAMEBUFFER,to);gl.viewport(0,0,OW,OH);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);fsq(G_.mix,{uA:A.tex[0],uB:C.tex[0],uW:1-sstep(N0,N1,n)});};}
 if(!PRE&&TEMPO.own)FILMEND=END;
 return{N0,N1,F0,T,END,LETS,on,cam,pose,dark,base,topAt,mid,vel,shape,init,dip,LAND};})();
