// ---------- the one flight: the slalom low over the water towards the great liner ----------
// From the first picture of the reach (34m_reach.js) she lies into three curves one after the other: left, right, left. She rolls first, then nose and way follow; the eye rolls later and only by a fifth, so her lean stands against a calm horizon.
// Everything is laid over the way that was there: at both ends place, bank and speed are the old ones. g: pictures of the way to the ships (film picture = g - 4825).
const SLALOM=(()=>{const A=COASTP.a,Z=7016,st=glide5,S={A,Z,eye0:COASTP.eye,off:0,on:g=>!S.off&&g>A&&g<Z},eye0=COASTP.eye,her0=BOATS.her.bind(BOATS),D=180/PI;
 // ---- the lean, degrees, right is +. was: how she lay before
 const lean=(g,was=0)=>{let p=mix(was,-38,st(A,A+27,g));p=mix(p,37,st(6819,6846,g));p=mix(p,-36,st(6858,6885,g));return mix(p,0,st(6898,6930,g));};S.lean=lean;
 // the climb to the ships begins a little later, so that the third curve is still flown low over the water
 const late=g=>g-15*st(6858,6884,g)*(1-st(6886,6952,g));
 // how much of the slalom is in the eye, in her place, in her bank
 const wE=g=>st(A,A+26,g)*(1-st(6930,6985,g)),wP=g=>st(A,A+34,g)*(1-st(6930,6985,g)),wB=g=>1-st(6936,6992,g);
 COASTP.eye=f=>{if(!S.on(f))return eye0(f);const e=eye0(f),q=late(f),o=q===f?e:eye0(q);return{...e,p:[e.p[0],o.p[1],e.p[2]],v:o.v,r:mix(e.r,-.21*lean(f-9,-e.r/.21),wE(f))};};
 // ---- she. Bearing against the eye, climb and bank of a turn in the axes of a level eye
 const ypr=m=>[Math.atan2(-m[8],m[10])*D,Math.asin(clamp(-m[9],-1,1))*D,-Math.asin(clamp(m[1]/Math.hypot(m[1],m[5]),-1,1))*D],tilt=e=>M.mul(M.rx(rad(e.v)),M.rz(rad(e.r)));
 const lev=f=>{const e=eye0(f),m=her0(f),p=M.dir(M.rz(rad(e.r)),[m[12],m[13],m[14]]);return{p,a:ypr(M.mul(tilt(e),[...m.slice(0,12),0,0,0,1]))};};
 // beside the ship her bank sprang by ten degrees in single pictures (where one of her curves is let in and out): there it is taken evenly
 const bk=new Map(),b1=f=>{let v=bk.get(f);if(v==null)bk.set(f,v=lev(f).a[2]);return v;},even=f=>{let v=0,n=0;for(let i=-12;i<=12;i++){const w=exp(-i*i/36);v+=w*b1(f+i);n+=w;}return v/n;};
 const X=g=>{let x=mix(-.80,-1.70,st(6787,6830,g));x=mix(x,1.80,st(6827,6873,g));return mix(x,-1.10,st(6866,6914,g));},Y=g=>-.60-.16*(lean(g-4)/37)**2;
 const c=new Map(),her=f=>{if(!S.on(f))return her0(f);let m=c.get(f);if(m)return m;const o=lev(f),b0=f>6925?mix(even(f),o.a[2],st(7002,Z-1,f)):o.a[2],n=COASTP.eye(f),w=wP(f),p=V.mix(o.p,[X(f),Y(f),-4.35],w),l=lean(f,b0),
   bank=f<6930?l:mix(b0,l,wB(f)),pitch=lev(late(f)).a[1],yaw=mix(o.a[0],.42*lean(f-5,b0)+.5*Math.atan2(X(f),4.35)*D,w),r=M.mul(M.invRigid(tilt(n)),M.mul(M.ry(-rad(yaw)),M.mul(M.rx(rad(pitch)),M.rz(-rad(bank)))));
  p.splice(0,3,...M.dir(M.rz(-rad(n.r)),p));m=[...r.slice(0,12),...p,1];if(c.size>3e3)c.clear();c.set(f,m);return m;};
 BOATS.her=her;
 // ---- the water is thrown to the outside: -1 left .. 1 right
 S.out=g=>S.on(g)&&g<6930?-lean(g-2)/37*st(A+8,A+20,g):0;
 // how far the drops start where the brush is while the picture is taken, not where it is at its end (Spray.draw)
 S.born=g=>st(A,A+12,g)*(1-st(6950,6990,g));
 // ---- body and head: she leans in with the hips and looks into the next curve before it comes
 {const own=RIDEFEEL.join,G=n=>n-COASTSKIP.b+COASTP.A0;RIDEFEEL.join=(n,o)=>{const r=own(n,o),g=G(n);if(!r||!S.on(g)||n<COASTSKIP.e)return r;const w=st(A,A+24,g)*(1-st(6930,6985,g));return w>0?{...r,turn:mix(r.turn,1.5*lean(g,0),w),ahead:mix(r.ahead,1.2*lean(g+11,0),w)}:r;};}
 // ---- what hangs on her swings out in every curve, a little too far, and settles
 const sw={},swing=(g,k)=>{const T=sw[k]||=(()=>{const a=A-60,N=Z+60-a,L=[];let x=0,v=0;for(let i=0;i<=N;i++){L.push(x);for(let j=0;j<4;j++){const t=-lean(a+i+j/4,0)/37*(a+i>=A?1:0);v+=((t-x)*k*k-2*.32*k*v)/4;x+=v/4;}}return{a,L};})(),u=clamp(g-T.a,0,T.L.length-1.001),i=floor(u);return mix(T.L[i],T.L[i+1],u-i)*(1-st(6980,Z,g));};S.swing=swing;
 const CL={hair(G,k,k2){for(let g=0;g<G.length/45;g++){const o=g*45;for(let i=1;i<15;i++){const u=i/14,j=o+3*i;G[j]+=.062*Math.pow(u,1.4)*mix(k,k2,u);}}},
  bow(o,B,k){const q=BOWCAGE.knot,p=B.pt;for(let i=0,j=0;i<B.n;i++,j+=3){if(p[i]>1.5)continue;const r=Math.hypot(o[j]-q[0],o[j+1]-q[1],o[j+2]-q[2]);o[j]+=.016*k*sstep(.01,.10,r);}return o;},
  hem(D_,P,O,k,k2){const{l,v}=DRESSFOLD.at(D_),x=M.dir(O[0],[1,0,0]);for(let u=0;u<l.length;u++){const j=3*l[u],s=clamp(v[u],0,1),y=.032*s*s*mix(k,k2,s);for(let i=0;i<3;i++)P[j+i]+=x[i]*y;}}};
 {const own=riderUpdate;riderUpdate=function(it){const g=it.air;if((JOURNEY||JX)&&it.kind==='rider2'&&g>=6000&&S.on(g)&&!it.sl&&!it.land&&!it.takeoff&&!(JX&&JX.peek)){it.sl=1;const k=.20,h=swing(g,k),h2=swing(g-4,k),q=.24,a=ff=>ff-it.f>-.01?g:g-.5,c=it.clothx||{hem:1,dress(){},hair(){},bow:o=>o,settle(){}};
   it.clothx={...c,hair:(G,R)=>{if(c.hair)c.hair(G,R);CL.hair(G,h,h2);},bow:(o,B)=>CL.bow(c.bow?c.bow(o,B)||o:o,B,swing(g-2,q)),settle:(D_,P,O,ff)=>{if(c.settle)c.settle(D_,P,O,ff);CL.hem(D_,P,O,swing(a(ff)-1,k),swing(a(ff)-5,k));}};}return own(it);};}
 S.cat=n=>{const g=n-COASTSKIP.b+COASTP.A0;return g>A&&g<COASTP.A0?st(A,A+16,g):0;};
 // the cat leans against the curve and holds its head level
 CATACT.push((mv,g,it)=>{if(!it||!(it.air>=6000))return mv;const f=it.air+g-it.f;if(!S.on(f))return mv;const k=swing(f-3,.22);return{...mv,lx:mv.lx+.34*k,sw:(mv.sw||0)+.10*k,tx:mv.tx+.5*swing(f-7,.18)};});
 return S;})();
