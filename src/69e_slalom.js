// ---------- the one flight: the slalom low over the water towards the great liner ----------
// Out of the plunge she lies into three curves one after the other: left, right, left, and comes to rest beside the ship. She rolls first, then nose and way follow; the eye rolls later and only by a fifth, so her lean stands against a calm horizon.
// Everything is laid over the way that was there: at both ends place, bank and speed are the old ones. In between eye and rider are evened out as well: the joints of the way there gave the eye a jerk to the side.
// g: pictures of the way to the ships (film picture = g - 4825). Up to COASTP.a it is still the dive that is drawn (38m_lay.js, D0), from there on the way to the ships.
const SLALOM=(()=>{const A=COASTP.a-20,Z=7034,st=glide5,S={A,Z,eye0:COASTP.eye,off:0,on:g=>!S.off&&g>A&&g<Z},eye0=COASTP.eye,her0=BOATS.her.bind(BOATS),D=180/PI,near=(v,q)=>v-360*Math.round((v-q)/360),memo=(fn,c=new Map())=>f=>{let v=c.get(f);if(v===undefined){if(c.size>4e3)c.clear();c.set(f,v=fn(f));}return v;};
 // ---- the lean, degrees, right is +. was: how she lay before
 const lean=(g,was=0)=>(mix(was,-37,st(A,A+42,g))+74*st(6813,6851,g)-74*st(6863,6901,g))*(1-st(6912,6954,g));S.lean=lean;
 // the climb to the ships begins a little later, so that the third curve is still flown low over the water
 const late=g=>g-18*st(6850,6892,g)*(1-st(6892,6984,g));
 // how much of the slalom is in the eye, in her place, in her bank
 const wE=g=>st(A,A+42,g)*(1-st(6954,7024,g)),wP=g=>st(A,A+46,g)*(1-st(6950,7024,g)),wB=g=>1-st(6950,7010,g);
 // evening out: a soft mean over the pictures round about, as wide (s, pictures) as the place in the slalom allows
 const wide=g=>7*st(A,A+22,g)*(1-st(Z-26,Z-1,g)),even=(fn,s0=wide)=>memo(f=>{const s=s0(f),o=fn(f);if(s<.05)return o;const v=o.map(()=>0);let n=0;for(let i=-21;i<=21;i++){const w=exp(-i*i/(2*s*s));if(w<1e-6)continue;const q=fn(f+i);n+=w;for(let k=0;k<v.length;k++)v[k]+=w*q[k];}return v.map(x=>x/n);});
 const raw=memo(f=>{const e=eye0(f),q=late(f),o=q===f?e:eye0(q);return[e.p[0],o.p[1],e.p[2],near(e.h,40),o.v,e.r,e.F];}),soft=even(raw);
 COASTP.eye=f=>{if(!S.on(f))return eye0(f);const[x,y,z,h,v,r,F]=soft(f);return{p:[x,y,z],h,v,r:mix(r,-.21*lean(f-9,-r/.21),wE(f)),F};};
 // ---- she. Bearing against the eye, climb and bank of a turn in the axes of a level eye
 const ypr=m=>[Math.atan2(-m[8],m[10])*D,Math.asin(clamp(-m[9],-1,1))*D,-Math.asin(clamp(m[1]/Math.hypot(m[1],m[5]),-1,1))*D],tilt=e=>M.mul(M.rx(rad(e.v)),M.rz(rad(e.r)));
 const lev=memo(f=>{const e=eye0(f),m=her0(f);return[...M.dir(M.rz(rad(e.r)),[m[12],m[13],m[14]]),...ypr(M.mul(tilt(e),[...m.slice(0,12),0,0,0,1]))];}),old=even(lev),pit=even(f=>[lev(late(f))[4]]);
 // to the side: every move begins while the one before is still running out, so she never stands
 const X=g=>-.80-.90*st(6777,6845,g)+3.40*st(6829,6897,g)-2.80*st(6879,6947,g),Y=g=>-.60-.16*(lean(g-4)/37)**2;
 const her=memo(f=>{const o=old(f),l=lean(f,o[5]),n=COASTP.eye(f),w=wP(f),p=V.mix(o.slice(0,3),[X(f),Y(f),-4.35],w),bank=f<6950?mix(l,o[5],st(6912,6954,f)*(1-wB(f))):mix(o[5],l,wB(f)),pitch=pit(f)[0],yaw=mix(o[3],.42*lean(f-5,o[5])+.5*Math.atan2(X(f),4.35)*D,w),r=M.mul(M.invRigid(tilt(n)),M.mul(M.ry(-rad(yaw)),M.mul(M.rx(rad(pitch)),M.rz(-rad(bank)))));
  return[...r.slice(0,12),...M.dir(M.rz(-rad(n.r)),p),1];});
 BOATS.her=f=>S.on(f)?her(f).slice():her0(f);
 // ---- the last pictures of the dive, drawn in the world of the short film: the same way in its axes. d: picture of the dive
 const row=d=>d-COASTP.d+COASTP.a;S.dive=d=>LAY.now&&LAY.now.id==='D0'&&d<COASTP.d+1&&S.on(row(d))?row(d):0;
 S.her=ft=>{const g=ft<6000?S.dive(ft):0;return g?her(g).slice():null;};   // asked by flyGlide (11_dive_path.js)
 S.cam=g=>{const c=COASTP.cam(g),q=COASTP.D;return{...c,p:[c.p[0]+q[0],c.p[1],c.p[2]+q[2]]};};
 // the picture of the way that a drawn rider belongs to; the same for a picture of the flight
 S.air=f=>f>=6000?f:S.dive(f);const G=n=>n<COASTSKIP.s?n-COASTSKIP.s+COASTP.a:n<COASTSKIP.e?0:n-COASTSKIP.b+COASTP.A0;
 // ---- the water is thrown to the outside: -1 left .. 1 right
 S.out=g=>S.on(g)?-lean(g-2)/37*st(COASTP.a,COASTP.a+14,g)*(1-st(6930,6990,g)):0;
 // how far the drops start where the brush is while the picture is taken, not where it is at its end (Spray.draw)
 S.born=g=>st(COASTP.a,COASTP.a+12,g)*(1-st(6950,6990,g));
 // ---- body and head: she leans in with the hips and looks into the next curve before it comes. Her bank is given above: the ride adds none (still)
 {const own=RIDEFEEL.join,was=RIDEFEEL.was;RIDEFEEL.join=(n,o)=>{const r=own(n,o),g=G(n);if(!r||!S.on(g))return r;const w=st(A,A+36,g)*(1-st(6950,7024,g));return w>0?{...r,turn:mix(r.turn,1.5*lean(g,0),w),ahead:mix(r.ahead,1.2*lean(g+11,0),w),still:st(A,A+17,g)*(1-st(6950,7024,g))}:r;};
  // what she feels of the ride is softened over many pictures: it goes by the way without the slalom, so that nothing changes beyond its ends
  RIDEFEEL.flight=i=>{if(LEGS[i].k!=='D')return journeyFlight(i);const c=journeyFlight.c;journeyFlight.c={};S.off++;try{return journeyFlight(i);}finally{S.off--;journeyFlight.c=c;}};
  RIDEFEEL.was=n=>{S.off++;try{return was(n);}finally{S.off--;}};}
 // ---- what hangs on her swings out in every curve, a little too far, and settles
 const sw={},swing=(g,k)=>{const T=sw[k]||=(()=>{const a=A-60,N=Z+60-a,L=[];let x=0,v=0;for(let i=0;i<=N;i++){L.push(x);for(let j=0;j<4;j++){const t=-lean(a+i+j/4,0)/37*(a+i>=A?1:0);v+=((t-x)*k*k-2*.32*k*v)/4;x+=v/4;}}return{a,L};})(),u=clamp(g-T.a,0,T.L.length-1.001),i=floor(u);return mix(T.L[i],T.L[i+1],u-i)*(1-st(6980,7020,g));};S.swing=swing;
 const CL={hair(G,k,k2){for(let g=0;g<G.length/45;g++){const o=g*45;for(let i=1;i<15;i++){const u=i/14,j=o+3*i;G[j]+=.062*Math.pow(u,1.4)*mix(k,k2,u);}}},
  bow(o,B,k){const q=BOWCAGE.knot,p=B.pt;for(let i=0,j=0;i<B.n;i++,j+=3){if(p[i]>1.5)continue;const r=Math.hypot(o[j]-q[0],o[j+1]-q[1],o[j+2]-q[2]);o[j]+=.016*k*sstep(.01,.10,r);}return o;},
  hem(D_,P,O,k,k2){const{l,v}=DRESSFOLD.at(D_),x=M.dir(O[0],[1,0,0]);for(let u=0;u<l.length;u++){const j=3*l[u],s=clamp(v[u],0,1),y=.032*s*s*mix(k,k2,s);for(let i=0;i<3;i++)P[j+i]+=x[i]*y;}}};
 {const own=riderUpdate;riderUpdate=function(it){const g=S.air(it.air);if((JOURNEY||JX||LAY.now)&&it.kind==='rider2'&&g&&S.on(g)&&!it.sl&&!it.land&&!it.takeoff&&!(JX&&JX.peek)){it.sl=1;const k=.20,h=swing(g,k),h2=swing(g-4,k),q=.24,a=ff=>ff-it.f>-.01?g:g-.5,c=it.clothx||{hem:1,dress(){},hair(){},bow:o=>o,settle(){}};
   it.clothx={...c,hair:(G,R)=>{if(c.hair)c.hair(G,R);CL.hair(G,h,h2);},bow:(o,B)=>CL.bow(c.bow?c.bow(o,B)||o:o,B,swing(g-2,q)),settle:(D_,P,O,ff)=>{if(c.settle)c.settle(D_,P,O,ff);CL.hem(D_,P,O,swing(a(ff)-1,k),swing(a(ff)-5,k));}};}return own(it);};}
 S.CL=CL;S.cat=n=>{const g=G(n);return S.on(g)&&g<COASTP.A0?st(A,A+22,g):0;};
 // the cat leans against the curve and holds its head level
 CATACT.push((mv,g,it)=>{if(!it||!(it.air>=0))return mv;const f=S.air(it.air)+g-it.f;if(!S.on(f))return mv;const k=swing(f-3,.22);return{...mv,lx:mv.lx+.34*k,sw:(mv.sw||0)+.10*k,tx:mv.tx+.5*swing(f-7,.18)};});
 return S;})();
