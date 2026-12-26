// ---------- the end of the one flight: the world sinks into the dark, only the cat stays lit; it jumps up, and where its paws come down the letters of the title are born, one by one ----------
// Times are pictures of the flight (n of drawJourney) from N0 on; the film shows picture n as number n-915 here (V 5352 = 6267). Everything is a pure function of the picture.
// The last pictures of the farm by night are drawn as ever (38z) and dimmed as a whole; over them, by as much as they sink, comes the cat alone in the light it has from now on: same place, same posture, so nothing of it moves or jumps.
// When the dark is complete (N1) only the cat, the writing and the dust are drawn.
// The letters are drawings of their own: strokes with a width that swells and thins; once worked out as a field of distances (sharp at any size).
// ENDLET.T: the pictures at which the fore paws come down (tools/sound/part_end.py has the same numbers)
const ENDLET=(()=>{
 const g5=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10);},bell=(c,w,x)=>Math.exp(-(((x-c)/w)**2)),hump=(a,b,c,d,x)=>g5(a,b,x)*(1-g5(c,d,x)),{PI,TAU=2*Math.PI}=Math,{abs,sin,cos,min,max,exp,sqrt}=Math;
 const N0=6267,N1=6301,F0=9386,on=n=>!PRE&&TEMPO.own&&n>=N0&&n<6999;   // F0: picture of the farm leg shown at N0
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
 const LAND={M:1.262,a:.30,g:.27,i:.165,c:.29,D:.56,e:.29,l:.178,v:.10,r:.36,y:.30},GO=[8,7,7,7,10,7,8,7,9,7,7,9],SLIP=8;   // SLIP: the dot of the second i: it rolls away under the paws a little
 const T=(()=>{let t=N0+40;const o=[t];for(const g of GO)o.push(t+=g);return o;})(),END=T[12]+53;   // END: number of the first picture after the film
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
   const w=(n-z(k))/(a(k+1)-z(k)),A=spot(j,k,n),C=spot(j,k+1,n),tuck=j<2?V.mix(L(o.S,.028*sd,-.075,.085),L(o.S,.026*sd,-.110,.095),w):V.mix(V.mix(L(o.H,.030*sd,-.075,-.135),L(o.H,.030*sd,-.085,-.030),g5(.25,.65,w)),L(o.H,.030*sd,-.120,.060),g5(.6,1,w));
   return leg(j<2?o.S:o.H,V.mix(V.mix(A,tuck,soft3(0,j<2?.60:.50,w)),C,soft3(j<2?.30:.42,1,w)),j<2?.180:.180);});
  const fold=j=>{const s=ST(j),k=max(0,min(12,i-1));return 1-.8*air;};
  o.hocks=[2,3].map(j=>V.add(o.paws[j],V.add(V.mul(o.f,-.034*fold(j)-.006),V.add(V.mul(o.u,.052*(1-.35*(1-fold(j)))),[0,0,0]))));
  if(cr>0&&i<0)o.hocks=o.hocks.map((h,q)=>V.mix(h,V.add(o.paws[q+2],V.add(V.mul(b.X,-.040),[0,.030,0])),gx*cr*.9));
  return o;};
 // at the end of the word it turns round to us and sits down over both arms of the y
 const SD=[T[12]+4,T[12]+19];
 const sitZ=n=>{const b=base(),k=RCAT.k,t=n-N0,p=topAt(12,n),fw=V.norm(V.add(b.Z,V.mul(b.X,-.30))),X=V.cross(fw,[0,1,0]),o=V.add(p,[0,RCAT.foot*k-.004,0]),e=g5(SD[0]+4,SD[1]+3,n),flick=(c,u,d)=>g5(c,c+u,n)*(1-g5(c+u+1.5,c+u+1.5+d,n));
  const g=base().cam,to=V.sub(g.p,V.add(o,[0,.05,0])),r=V.dot(to,X),f=V.dot(to,fw),yw=Math.atan2(r,f),pt=Math.atan2(to[1],Math.hypot(r,f)),tl=x=>[.55+.16*sin(x*.055)+.06*sin(x*.13),.22+.10*sin(x*.047+1)];
  return CATR.figure(o,X,[0,1,0],V.mul(fw,-1),[0,1,0],fw,{hy:mix(.6,yw,e)+.02*sin(t*.06)-.30*hump(SD[1]+17,SD[1]+22,SD[1]+29,SD[1]+34,n),hp:pt*.7+.02*sin(t*.09+1)-.06*hump(SD[1]+17,SD[1]+22,SD[1]+29,SD[1]+34,n),hr:.11*g5(SD[1]+3,SD[1]+10,n)-.05*g5(SD[1]+17,SD[1]+24,n),cr:.05*(1-e),sq:.016*sin(t*.19),lx:0,lz:.010*sin(t*.09),ex:-.35*hump(SD[1]+15,SD[1]+18,SD[1]+29,SD[1]+32,n),ey:.1*pt,bl:bell(SD[1]+9,1.7,n),eR:.5*flick(SD[1]+25,2.5,6),eL:.45*flick(SD[1]+1,2.5,6)+.25*flick(SD[1]+17,3,7)},[0,1,2,3].map(i=>tl(t-3.5*i)),t/FPS);};
 // from one posture into the other
 const blend=(a,b,t)=>{const P=(x,y)=>V.mix(x,y,t),Q=(x,y)=>V.norm(V.mix(x,y,t)),X=Q(a.h.X,b.h.X),Z0=Q(a.h.Z,b.h.Z),Z=V.norm(V.mad(Z0,X,-V.dot(X,Z0))),m=k=>mix(a[k]||0,b[k]||0,t),kn=p=>p.knee??.5;return{H:P(a.H,b.H),S:P(a.S,b.S),u:Q(a.u,b.u),f:Q(a.f,b.f),r:Q(a.r,b.r),arch:m('arch'),h:{o:P(a.h.o,b.h.o),X,Y:V.cross(Z,X),Z},paws:a.paws.map((v,i)=>P(v,b.paws[i])),hocks:a.hocks.map((v,i)=>P(v,b.hocks[i])),tail:a.tail.map((v,i)=>P(v,b.tail[i])),eR:m('eR'),eL:m('eL'),bk:m('bk'),gz:[0,1].map(i=>mix(a.gz[i],b.gz[i],t)),puff:mix(a.puff||1,b.puff||1,t),claw:0,slim:m('slim'),knee:mix(kn(a),kn(b),t)};};
 // the posture in the world at picture n; cl: how far the body is that of the sitting figure
 const pose=n=>{const J=TAKECAT.joints,a=g5(CR[0],CR[1],n),z=g5(SD[0],SD[1],n);let p,cl=null;if(a<1){const s=sitA(n),j=J(s);p=a<=0?j:blend(j,run(n),a);cl={w:1-g5(CR[0],CR[0]+6,n),s};}else if(z>0){const s=sitZ(n);p=z>=1?J(s):blend(run(n),J(s),z);p.paws=p.paws.map((v,i)=>V.add(v,[0,.016*sin(PI*clamp(z*1.5-i*.12,0,1)),0]));cl={w:g5(SD[1]-7,SD[1],n),s};if(z>.0){const b=base(),h=p.H,q=(x,y,k)=>V.add(h,V.add(V.add(V.mul(b.X,x),[0,y,0]),V.mul(b.Z,k))),t=n-N0,e=g5(SD[0]+3,SD[1]+5,n),tp=sin(t*.105),w=[q(.0,.0,-.055),q(.075,-.05,-.06),q(.118+.008*tp,-.155,.005),q(.170+.034*tp,-.116+.034*sin(t*.105-.9),.035)];p.tail=p.tail.map((v,i)=>V.mix(v,w[i],e));}}else p=run(n);
  return{p,cl};};
 // the same in the space of m
 const inTo=(q,m)=>{const i=M.invRigid(m),p=TAKECAT.into(q.p,i);if(q.p.tail.length===10&&q.p.h.C)p.h.C=M.pt(i,q.p.h.C);p.up=V.norm(M.dir(i,[0,1,0]));if(q.cl&&q.cl.w>0)p.cl={w:q.cl.w,s:CATR.move(q.cl.s,i)};p.wind=[0,-.05,.02,.06];return p;};
 // as long as the farm is still there, its cat is this one
 {const own=TAKECAT.update;TAKECAT.update=function(cat,it,O,O0){if(it.land==null||!on(JNOW)||!JOURNEY)return own.call(this,cat,it,O,O0);if(!cat.night)own.call(this,cat,it,O,O0);const n=JNOW;TAKECAT.put(cat,inTo(pose(n),it.m),inTo(pose(n-.5),it.pm||it.m),n/FPS);return true;};}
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
 const FS_L=`in vec2 lp;uniform sampler2D uD;uniform vec4 uBx;uniform vec3 uLd;uniform float uT,uWr,uSh,uSk;out vec4 o;void main(){vec4 q=texture(uD,(lp-uBx.xy)/(uBx.zw-uBx.xy));float d=q.x,fw=max(length(fwidth(lp))*.62,1e-5),tw=.4+uWr*(.74*length(lp-uLd.xy)/uLd.z+.26*q.y),t=uT-tw,ink=smoothstep(-.2,1.3,t),yg=exp(-max(t,0.)/4.2)*ink,ed=smoothstep(.36,.20,d);
 float c=clamp(.5-d/fw,0.,1.),h=exp(-max(d,0.)/.055)*ed,h2=exp(-max(d,0.)/.13)*ed,s=uSk*exp(-pow((lp.x-uSh)/.55,2.));
 vec3 W=vec3(2.85,2.87,2.95),au=vec3(1.,.72,.34);vec3 k=W*c*ink+au*(c*yg*1.5+h*yg*.55+h2*yg*.10)+vec3(.75,.80,1.)*h2*ink*.010+vec3(1.,.90,.70)*s*ink*(h*.40+c*1.2);
 o=vec4(k,c*ink);}`;
 // the dust: every grain has its place in a stroke; it comes out of the dark in a turn, lights up as it settles; a few do not settle and fall
 const VS_D=`#version 300 es
precision highp float;layout(location=0)in vec4 aA;layout(location=1)in vec4 aB;layout(location=2)in vec4 aC;uniform mat4 uVPo,uPV;uniform vec3 uO,uX,uY,uZ;uniform float uN,uPx,uAsp;out vec2 q;out vec3 c;flat out float ln;
vec3 way(float n,out float a){float t=n-aA.z,tw=aA.w,tb=tw*.30*aB.x-.4,k=clamp((t-tb)/(tw-tb+.6),0.,1.),e=1.-k;e=e*e*(1.+.6*k);float an=aB.y*6.2832+e*(2.2+1.6*aB.z),r=(.12+.55*aB.w*aB.w)*e;vec2 p=aA.xy+r*vec2(cos(an),sin(an)*.85);float z=.10*e*sin(an*1.3+aB.x*9.);
 a=smoothstep(0.,.55,k)*(.16+1.1*k*k)*step(0.,t)*smoothstep(0.,2.5,t);float g=t-tw;if(g>0.){if(aC.w>.5){float L=9.+13.*aC.x,x=g/L;p+=vec2((aC.y-.5)*.075*g,.052*aC.z*g-.0052*g*g);z+=.02*aC.y*g*.2;a=1.35*max(0.,1.-x)*max(0.,1.-x);}else a*=exp(-g/1.7);}return uO+uX*p.x+uY*p.y+uZ*z;}
void main(){float a0,a1;vec3 w1=way(uN,a1),w0=way(uN-.45,a0);vec4 p1=uVPo*vec4(w1,1.),p0=uPV*vec4(w0,1.);vec2 s1=p1.xy/p1.w*vec2(uAsp,1.),s0=p0.xy/p0.w*vec2(uAsp,1.),d=s1-s0;float l=length(d);vec2 x=l>1e-5?d/l:vec2(1.,0.),y=vec2(-x.y,x.x);float rr=(.0016+.0026*aC.x*aC.x*aC.x)*(aC.w>.5?1.25:1.),r0=max(rr,uPx*.95),r=r0*2.6;a1*=min(1.,rr*rr/(r0*r0)*1.4);l*=.8;vec2 g=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;
 q=vec2(g.x*(l*.5+r)/r,g.y);ln=l*.5/r;vec2 m=(s0+s1)*.5+x*g.x*(l*.5+r)+y*g.y*r;float a=a1/(1.+ln*1.2);c=mix(vec3(1.,.70,.32),vec3(1.,.93,.80),aC.y)*a*3.6;gl_Position=a<=.002?vec4(2.,2.,2.,1.):vec4(m.x/uAsp,m.y,0.,1.);}`;
 const FS_D=`in vec2 q;in vec3 c;flat in float ln;out vec4 o;void main(){float e=ln+1.,x=q.x/e,r=q.y*q.y,g=max(0.,1.-x*x);if(r>1.)discard;o=vec4(c*max(exp(-6.*r)-.0025,0.)*(ln<.3?exp(-6.*q.x*q.x*.9):mix(exp(-5.4*q.x*q.x),g*g,smoothstep(.3,1.2,ln))),0.);}`;
 const init=()=>{if(R_)return R_;const F={};for(const l of LETS)F[l.c]||=field(l.c);const R=rng(6901),A=[];LETS.forEach((l,k)=>{const P=shape[l.c],all=P.flatMap((s,i)=>s.map((p,j)=>[p,i,j])),len=[],n=[0];let tot=0;for(const s of P){for(let j=0;j<s.length;j++){tot+=j?Math.hypot(s[j][0]-s[j-1][0],s[j][1]-s[j-1][1])*(.25+6*s[j][2]):s.length===1?.35:0;len.push(tot);}}
   const cnt=Math.round(260+260*tot);for(let g=0;g<cnt;g++){const h=R()*tot;let i=0;while(i<len.length-1&&len[i]<h)i++;const p=all[i][0],a=R()*TAU,q=sqrt(R())*p[2]*.9,x=p[0]+cos(a)*q,y=p[1]+sin(a)*q,w=l.at(x,y);A.push(...w,T[k],when(l,x,y,len[i]/tot),R(),R(),R(),R(),R(),R(),R(),R()<.13?1:0);}});
  const v=vao([[vbuf(new Float32Array(A)),12,[[0,4,0],[1,4,4],[2,4,8]],1]]);return R_={F,v,n:A.length/12,l:new Prog('endlet',FS_L,VS_L),d:new Prog('enddust',FS_D,VS_D),mix:new Prog('endmix','in vec2 uv;uniform sampler2D uA,uB;uniform float uW;out vec4 o;void main(){o=vec4(texture(uA,uv).rgb*uW+texture(uB,uv).rgb*(1.-uW),1.);}'),va:gl.createVertexArray()};};
 // the light the cat has in the dark: the moon from behind and above, cool; a breath of warm gold from the front; and under its paws the young letters
 const LIT=n=>{const b=base(),d=(x,y,z)=>V.norm(V.add(V.add(V.mul(b.X,x),V.mul(b.Y,y)),V.mul(b.Z,z)));return{uSun:d(-.45,.55,.75),uSunC:[1.05,.88,.66],uL2:d(-.30,.80,-.55),uL2C:[9,10.5,14],uL3:d(.75,.35,-.55),uL3C:[6,7,10],uSky:[.36,.45,.72],uHor:[.16,.18,.25],uGnd:[.10,.08,.06],uEnvI:.10};};
 const drawCat=(n,c,pc)=>{const R=initRider(),cat=R.cat,p=pose(n),p0=pose(n-.5),at=q=>V.sub(V.mix(q.p.H,q.p.S,.5),[RAMB.c[0],RAMB.c[1]-.02,RAMB.c[2]]),m=M.tr(...at(p)),pm=M.tr(...at(p0)),keep=JOURNEY,L={...LIGHT0,...LIT(n)};R.at=null;JOURNEY=1;try{
  TAKECAT.put(cat,inTo(p,m),inTo(p0,pm),(n-N0)/FPS);
  {const s=RAMB.s,h=cat.sh;gl.bindFramebuffer(gl.FRAMEBUFFER,R.atl.fb);gl.viewport(0,0,s*8,s*4);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);const q=R.p.dep.use({});gl.bindVertexArray(h.vl);for(let i=0;i<32;i++){gl.viewport((i&7)*s,(i>>3)*s,s,s);q.set('uMVP',R.am[i]);gl.drawElements(gl.TRIANGLES,h.nl,gl.UNSIGNED_INT,0);}gl.disable(gl.POLYGON_OFFSET_FILL);}
  POST.fg.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.CULL_FACE);const inv=M.invRigid(m),eyeR=M.pt(inv,c.pos),al=new Float32Array(96);R.dir.forEach((d,i)=>al.set(skyRad(L,V.norm(d)),i*3));
  const pt=[],pc_=[];for(const k of T.map((t,k)=>k).filter(k=>n>T[k]&&n<T[k]+16).slice(-3)){const w=topAt(k,n),x=n-T[k];pt.push(w[0]+base().Z[0]*.05,w[1]-.05,w[2]+base().Z[2]*.05,.004);const e=.030*g5(0,2.5,x)*exp(-x/4.5);pc_.push(1.*e,.70*e,.34*e);}while(pt.length<12){pt.push(0,0,0,0);pc_.push(0,0,0);}
  const U={...L,...R.amb,uAl:al,uF2:L.uL2,uF3:L.uL3,uVPo:c.vp,uPVPo:pc.vp,uM:m,uPM:pm,uEyeO:c.pos,uShadow:SHADOW.tex,uShOn:0,uShW:0,uVelK:1,uMaxC:1e3,uEyeR:eyeR,uPxS:2/(c.F*H*FGK),uSunR:L.uSun,uHT:n/FPS,uDimL:0,uPt:pt,uPtC:pc_,uPano:SCENES.Z.pano&&SCENES.Z.pano.tex,uPanoR:SCENES.Z.pano&&SCENES.Z.pano.range};
  gl.vertexAttrib1f(6,0);cat.p.use({uEdge:[.27,.34,.52,.0042]});cat.draw(U,{},eyeR);cat.p.use({uEdge:[0,0,0,0]});gl.bindVertexArray(null);}finally{JOURNEY=keep;}};
 // the cat, the writing and the dust in the dark
 const dark=(n,seed,target)=>{const G_=init(),P=POST,b=base(),c=cam(n),pc=cam(n-.45);P.env.bind([0,0,0,1]);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);gl.disable(gl.CULL_FACE);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  const X=V.mul(b.X,XH),Y=V.mul(b.Y,XH),sh=mix(-1.2,LETS.W+1.2,clamp((n-SD[1]-10)/19,0,1));
  LETS.forEach((l,k)=>{const t=n-T[k];if(t<=0)return;const f=G_.F[l.c],o=world(...l.at(0,0));o[1]-=dip(k,n);if(roll(k,n))o.splice(0,3,...V.mad(o,b.X,roll(k,n)*.5));
   G_.l.use({uVPo:c.vp,uO:o,uX:V.add(V.mul(X,l.co),V.mul(Y,l.si)),uY:V.add(V.mul(X,-l.si),V.mul(Y,l.co)),uBx:f.box,uD:f.t,uLd:[l.lx,l.ly,far(l)],uT:t,uWr:WR,uSh:sh-l.x,uSk:n>SD[1]+10?1:0});gl.bindVertexArray(G_.va);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);});
  gl.blendFunc(gl.ONE,gl.ONE);if(n>T[0]&&n<T[12]+40){G_.d.use({uVPo:c.vp,uPV:pc.vp,uO:b.O,uX:X,uY:Y,uZ:b.Z,uN:n,uPx:1/H,uAsp:ASP});gl.bindVertexArray(G_.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,G_.n);}
  gl.bindVertexArray(null);gl.disable(gl.BLEND);gl.depthMask(true);gl.drawBuffers(P.env.at);
  drawCat(n,c,pc);AIR=null;const rt=composite(P.env,P.fg,{k:.8,seed:floor(n),n:32});
  finishFrame(rt,{exp:1.10,fade:1-sstep(END-10,END-1,n),bloom:.006,th:.95,vig:0,con:.0,sat:1.05,ca:0,tone:TONE1,grain:.002},seed,target);};
 {const own=drawJourneyOnce;drawJourneyOnce=function(n,opt={}){if(!on(n))return own(n,opt);n=min(n,journeyLength()-.01);const sd=(opt.seed??floor(n*7))%997;journeyScene('Z');let to=opt.target||null;if(to==='float'){POST.out=POST.out||new RT(OW,OH,1,{fmt:gl.RGBA32F,nearest:true});to=POST.out.fb;}
  if(n>=N1){JNOW=n;dark(n,sd,to);return;}const G_=init(),A=G_.A||=new RT(OW,OH),C=G_.C||=new RT(OW,OH);own(n,{...opt,target:A.fb});JNOW=n;dark(n,sd,C.fb);
  gl.bindFramebuffer(gl.FRAMEBUFFER,to);gl.viewport(0,0,OW,OH);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);fsq(G_.mix,{uA:A.tex[0],uB:C.tex[0],uW:1-sstep(N0,N1,n)});};}
 if(!PRE&&TEMPO.own)FILMEND=END;
 return{N0,N1,F0,T,END,LETS,on,cam,pose,dark,base,topAt,mid,vel,shape,init,dip,LAND};})();
