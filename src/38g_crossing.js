// ---------- take-off, after the blast: low and fast over the fields, down the lane to a level crossing; the train comes in from the right, she banks left and falls in beside it ----------
// World T. The last picture (E) has eye and girl exactly where scene picture 2208 of world I has them against the train, so the link into I changes only the land.
// The train's frame (36_train.js: origin back wall of the cab, -z forwards, y up from the rail top) stands in this world at (Ox(f), yR, zT), turned so that it runs towards -x.
const CROSS=(()=>{
 const BL=7705,E=8002,TH=PI/2,CH=[0,5.05,-17.75],TURN=rad(-28);   // TURN: the whole course swung to the right of the old way, clear of the village
 let AM=null,AI=null;const A=()=>AM||=(()=>{const o=D0.cam(BL).pos;return M.mul(M.tr(o[0],0,o[2]),M.mul(M.ry(TURN),M.tr(-o[0],0,-o[2])));})(),Ai=()=>AI||=M.invRigid(A()),G=(x,z)=>{const p=M.pt(A(),[x,0,z]);return TAKEOFF.ground(p[0],p[2]);};
 const SPD=[[BL-1,0],[BL,0],[7706,.45],[7709,2.3],[7716,3.1],[7730,2.6],[7752,1.45],[7790,1.13],[E,1.13],[E+20,1.13]];
 const vT=f=>mix(1.15,16/30,sstep(7885,7992,f)),psi=f=>90*glide5(7882,7990,f);
 let DT=null;
 const data=plan=>{if(DT&&(plan||DT.y))return DT;if(!DT){const old=D0.cam(BL),o0=old.pos,wl=M.mul(Ai(),old.w),x=[],z=[],xr=[];let px=o0[0],pz=o0[2];
  for(let f=BL;f<=E+20;f++){x.push(px);z.push(pz);const v=spline(SPD,f+.5)[0],a=rad(psi(f+.5));px-=v*sin(a);pz-=v*cos(a);}
  const zT=z[E-BL]-4.4,ox1=x[E-BL]-31.8,ox=[];let s=ox1;for(let f=E+20;f>E;f--)s-=vT(f-.5);for(let f=E+20;f>=BL-240;f--){ox[f-(BL-240)]=s;s+=vT(f-.5);}
  const yR=ALP.YR;DT={x,z,zT,yR,ox,old,wl};}
  if(plan)return DT;const{x,z,yR,old}=DT,o0=old.pos;
  // the eye's height: from where it was at the blast down to a little over the ground, at the end on the rails' measure
  const h=[];for(let i=0;i<x.length;i++){let g=0;for(let k=-8;k<=8;k++){const j=clamp(i+2*k,0,x.length-1);g+=G(x[j],z[j]);}h.push(g/17);}
  const y=x.map((_,i)=>{const f=BL+i,low=mix(o0[1],h[i]+2.7,sstep(BL+2,7752,f));return mix(low,yR+2.031,glide5(7900,7992,f));});
  DT.y=y;return DT;};
 const at=(a,f)=>{const i=clamp(f-BL,0,a.length-1.001),k=floor(i);return mix(a[k],a[k+1],i-k);};
 const Ox=f=>{const d=data(true),i=clamp(f-BL+240,0,d.ox.length-1.001),k=floor(i);return mix(d.ox[k],d.ox[k+1],i-k);};
 const D0={cam:TAKEOFF.cam,her:TAKEOFF.her,pos:TAKEOFF.pos};
 // ---- the eye
 const rot=f=>{const turn=(psi(f+3)-psi(f-3))/6,yaw=psi(f)-11.5*glide5(7895,7990,f),pit=mix(-7,-14.783,glide5(7890,7996,f)),roll=-turn*13-2.146*glide5(7950,E,f);
  return M.mul(M.ry(rad(yaw)),M.mul(M.rx(rad(pit)),M.rz(rad(roll))));};
 const spot=f=>{const d=data();return[at(d.x,f),at(d.y,f),at(d.z,f)];};
 let EI=null;const endI=()=>EI||=(()=>{const k=[JX,CAMX,CAMO,SWING];JX=CAMX=CAMO=null;SWING=swingOf('I',2208);const c=SCENES.I.cam(2208),q=flyPose(2208);SWING=swingOf('I',2209);const c2=SCENES.I.cam(2209);[JX,CAMX,CAMO,SWING]=k;return{rot:c.w,pos:c.pos,v:V.sub(c2.pos,c.pos),F:c.F,q};})();
 const cam=f=>{if(f<=BL)return D0.cam(f);const d=data(),w=sstep(BL,7740,f),r=slerp(quat(d.wl),quat(rot(f)),w),m=unquat(r,[0,0,0]),F=mix(d.old.F,mix(1.55,2.367,glide5(7880,7990,f)),w),p=spot(f);
  const a=f-BL-1,rough=Math.exp(-a/16)*sstep(0,4,a);p[1]+=.11*rough*sin(a*.71+2);p[0]+=.09*rough*sin(a*.55);let W=M.mul(A(),m),P=M.pt(A(),p),Fl=F;const e=glide5(7925,E,f);
  if(e>0){const I=endI(),T=M.mul(frameM(f),M.mul(M.tr(...V.mad(I.pos,I.v,f-E)),[...I.rot.slice(0,12),0,0,0,1])),r0=W.slice(0,12),q=slerp(quat([...r0,0,0,0,1]),quat([...T.slice(0,12),0,0,0,1]),e);W=unquat(q,[0,0,0]);P=V.mix(P,[T[12],T[13],T[14]],e);Fl=mix(F,I.F,e);}
  return mkCam(W,P,Fl,.05,60000);};
 // ---- her: her place in the axes of the eye glides from the take-off's to the one she has in world I
 const relI=()=>relI.m||=poseM(endI().q);
 const rel=f=>{const d=data(),r0=M.mul(M.invRigid(d.old.w),D0.her(BL)),r1=relI(),fly=[.2,-.46,-2.75],a=glide5(BL,7742,f),b=glide5(7890,7992,f);
  const q=slerp(slerp(quat(r0),quat(M.mul(M.ry(.12),M.rx(-.06))),a),quat(r1),b),bob=(1-b)*a,
   r=D0.her(BL-1),c0=D0.cam(BL-1),v0=M.mul(M.invRigid(c0.w),r),p=[0,1,2].map(i=>mix(mix(r0[12+i]+(r0[12+i]-v0[12+i])*RUNON.soft((f-BL)*2)/2,fly[i],a),r1[12+i],b)+bob*[.05*sin(f*.047),.035*sin(f*.083+1),0][i]);
  return M.mul(unquat(q,p),M.rz(rad(-(psi(f+10)-psi(f+4))*1.6)));};
 const her=f=>f<=BL?D0.her(f):M.mul(cam(f).w,rel(f));
 const pos=f=>{if(f<=BL)return D0.pos(f);const m=her(f);return[m[12],m[13],m[14]];};
 TAKEOFF.cam=cam;TAKEOFF.her=her;TAKEOFF.pos=pos;
 // ---- where the train stands
 const frameM=f=>M.mul(A(),M.mul(M.tr(Ox(f),data(true).yR,data(true).zT),M.ry(TH)));
 const toTrain=(c,f)=>{const m=frameM(f);return{pos:M.pt(M.invRigid(m),c.pos),vp:M.mul(c.vp,m),F:c.F,w:M.mul(M.invRigid(m),c.w),view:M.mul(c.view,m)};};
 // ---- the line, the lane, fences, poles, the crossing
 let O=null;
 const vx=(p,n,c,m=0)=>O.push(...M.pt(A(),p),...M.dir(A(),n),c[0]/255,c[1]/255,c[2]/255,m);
 const quadn=(a,b,c,d,col,m)=>{const n=V.norm(V.cross(V.sub(b,a),V.sub(c,a)));for(const p of[a,b,c,a,c,d])vx(p,n,col,m);};
 const box=(c,sx,sy,sz,col,m)=>{const q=(x,y,z)=>[c[0]+x*sx,c[1]+y*sy,c[2]+z*sz];for(const f of[[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]]])quadn(...f.map(k=>q(...k)),col,m);};
 const laneY=(x,z)=>{const d=data();return mix(G(x,z),d.yR-.3,sstep(16,3,abs(z-d.zT)))+.2;};
 // beyond the line it goes on over the meadow and bends away
 const laneX=z=>{const d=data(true),q=max(0,d.zT-12-z);return d.x[0]+.3+q*q*.011;};
 // beyond the edge of the meadow or in the forest
 const off=(x,z)=>{const q=ALP.toLand(M.pt(A(),[x,0,z]));return ALP.lawn(q[0],q[2])<.8;};
 // ---- what grows and stands beside the lane (all in the course's own axes, like the lane)
 let SHAD=null,COWS=null,LEAFY=null;
 // the cows in two tones like the rest of the painting: the under side lies in cool shade. y: how far the surface looks up
 const shade=(q,y)=>{const k=sstep(-.10,-.34,y);return q.map((v,i)=>v*mix(1,[.66,.70,.84][i],k));};
 const sunL=()=>{const u=M.dir(Ai(),TAKEOFF.light(7900).uSun);return V.norm([u[0],0,u[2]]);};
 function fields(d,lx,R){const{zT}=d,sd=sunL(),SH=[];COWS=[];
  const clear=(x,z,m)=>{if(abs(x-lx)<m*.7+1||z<zT+8||off(x,z)||((x-lx-17)/11.5)**2+((z-mix(-8,zT+12,.66))/17)**2<1)return false;for(let i=0;i<d.x.length;i+=2)if(Math.hypot(d.x[i]-x,d.z[i]-z)<m)return false;return true;};
  const tri=(a,b,c,col,m,out)=>{let n=V.norm(V.cross(V.sub(b,a),V.sub(c,a)));if(out&&V.dot(n,out)<0)n=V.mul(n,-1);vx(a,n,col,m);vx(b,n,col,m);vx(c,n,col,m);};
  // a long shadow from the low sun: w wide at the foot, len long, lying on the ground
  const shadow=(x,z,w,len)=>{len*=.24;const s=[-sd[2],0,sd[0]],N=6;for(let i=0;i<N;i++){const P=(k,e)=>{const t=k/N,px=x-sd[0]*len*t+s[0]*e*w*(1-.4*t),pz=z-sd[2]*len*t+s[2]*e*w*(1-.4*t);return M.pt(A(),[px,G(px,pz)+.07,pz]);},a=1-i/N*.75,b=1-(i+1)/N*.75;
    for(const[p,k]of[[P(i,-1),a],[P(i,1),a],[P(i+1,1),b],[P(i,-1),a],[P(i+1,1),b],[P(i+1,-1),b]])SH.push(...p,k);}};
  // the trees and hedges of the farm (38ib_leaves.js), branch by branch; the nearer to her way, the finer
  const gw=GLADE.grow(rng(6161)),way=(x,z)=>{let m=1e9;for(let i=0;i<d.x.length;i+=2)m=min(m,Math.hypot(d.x[i]-x,d.z[i]-z));return m;};
  const tree=(x,z,H)=>{const w=M.pt(A(),[x,0,z]),h=H*1.15,q=way(x,z);GLADE.oak(gw,w[0],w[2],h,h*mix(.34,.42,R()),q<16?1:q<30?.7:.5);shadow(x,z,H*.36,H*3.2);};
  const z1=-8,z0=zT+12,rz=()=>z0+(z1-z0)*R();
  // single trees and three hedges
  for(let k=0,n=0;k<200&&n<30;k++){const x=lx+(R()<.5?-1:1)*(9+38*Math.pow(R(),1.3)),z=rz();if(clear(x,z,8)){tree(x,z,4+4*R());n++;}}
  for(const[u,s]of[[.22,-1],[.48,1],[.74,-1]]){const z=mix(z1,z0,u);for(let q=5;q<46;q+=1.25){const x=lx+s*q,zz=z+(R()-.5)*.8+q*.12;if(!clear(x,zz,5))continue;{const w=M.pt(A(),[x,0,zz]);GLADE.bush(gw,w[0],w[2],1.15+.6*R(),.80+.35*R(),.8);}if(R()<.13)tree(x,zz,3.5+2*R());if(floor(q/1.25)%3===0)shadow(x,zz,.9,3.4);}}
  // poppies and cornflowers along the verges
  for(let k=0;k<2400;k++){const s=R()<.5?-1:1,near=R()<.6,x=lx+s*(near?2.2+.9*R():3.6+2.4*R()),z=rz();if(!clear(x,z,2.6))continue;const g=G(x,z),h=.3+.35*R(),col=R()<.62?[222,44,28]:[70,104,226],c=[x+(R()-.5)*.2,g+h,z],r=.024+.016*R();
   tri([x-.012,g,z],[x+.012,g,z],c,[76,112,40],8,[0,.5,1]);for(const[a,b]of[[[1,0,0],[0,.55,.45]],[[0,0,1],[.45,.55,0]]]){const P=(i,j)=>V.add(c,V.add(V.mul(a,i*r),V.mul(b,j*r)));tri(P(-1,0),P(0,-1),P(1,0),col,8,[0,1,.3]);tri(P(-1,0),P(1,0),P(0,1),col,8,[0,1,.3]);}}
  // round bales in the stubble, their cut ends spiralled
  // (kind 15: the colour carries where on the bale a point is: along it, round it or out from the middle, side or end)
  for(let k=0,n=0;k<200&&n<22;k++){const x=lx+7+34*R(),z=mix(z1,z0,.28+.66*R());if(!clear(x,z,6))continue;n++;const g=G(x,z),a=R()*PI,u=[cos(a),0,sin(a)],w=[-sin(a),0,cos(a)],r=.68,N=30,ph=R()*9;
   // a heavy roll: it has settled on the ground and is not quite round
   const rad=t=>r*(1+.030*sin(t*2+ph)+.022*sin(t*3+ph*2)+.012*sin(t*7+ph*3)),pt=(t,e,q=1)=>{const y=sin(t)*rad(t)*q;return V.add([x,g+r*.90+max(y,-r*.86),z],V.add(V.mul(u,e),V.mul(w,cos(t)*rad(t)*q*(1+.05*max(0,-sin(t))))));},nm=t=>V.add(V.mul(w,cos(t)),[0,sin(t),0]);
   const put=(p,nn,al,b,f)=>vx(p,V.norm(nn),[al*255,b*255,f*255],15);
   for(let i=0;i<N;i++){const t=i/N*TAU,q=(i+1)/N*TAU;
    for(const[e0,e1]of[[-.55,.55]])for(const[tt,e]of[[t,e0],[q,e0],[q,e1],[t,e0],[q,e1],[t,e1]])put(pt(tt,e),nm(tt),(e+.6)/1.2,tt/TAU,0);
    for(const s of[-1,1]){const E=[[.55*s,1],[.61*s,.93],[.60*s,.45],[.585*s,0]];for(let m=0;m<3;m++){const A=E[m],B=E[m+1],d=m===0?.6:.05,o=tt=>V.add(V.mul(u,s),V.mul(nm(tt),d));for(const[tt,c]of[[t,A],[q,A],[q,B],[t,A],[q,B],[t,B]])put(pt(tt,c[0],c[1]),o(tt),c[1],tt/TAU,1);}}}
   shadow(x,z,.8,4.2);}
  // a pond with the sky in it, rushes round it
  {const x=lx+17,z=mix(z1,z0,.66),rx=8,rz2=13,N=40;let y=-1e9;for(let i=0;i<N;i++){const a=i/N*TAU;y=max(y,G(x+cos(a)*rx*.7,z+sin(a)*rz2*.7));}y=max(y,G(x,z))+.1;
   const P=(i,k)=>{const a=i/N*TAU,w=1+.22*noise3(i*.45,3.3,1.1)-.11;return[x+cos(a)*rx*w*k,y,z+sin(a)*rz2*w*k];};
   for(let i=0;i<N;i++){tri([x,y,z],P(i+1,1),P(i,1),[150,150,190],6,[0,1,0]);const a=P(i,1),b=P(i+1,1),c=P(i,1.16),e=P(i+1,1.16),f=q=>[q[0],G(q[0],q[2])-.1,q[2]];tri(a,b,f(e),[96,104,50],1,[0,1,0]);tri(a,f(e),f(c),[96,104,50],1,[0,1,0]);
    for(let j=0;j<14;j++){const q=V.add(P(i+R(),1.02+.1*R()),[0,-.1,0]),h=.45+.5*R();tri(V.add(q,[-.03,0,0]),V.add(q,[.03,0,0]),V.add(q,[(R()-.5)*.25,h,(R()-.5)*.25]),[104,120,52],8,[0,.5,1]);}}}
  // cows: bodies here, heads are drawn picture by picture (they look up as she comes)
  for(const[dx,u,yaw]of[[-12,.34,.5],[-17,.40,-.9],[-10,.56,1.9],[-22,.60,.2],[12,.30,3.6],[-14,.80,-2.2]]){const x=lx+dx,z=mix(z1,z0,u);if(!clear(x,z,6))continue;const g=G(x,z),f=[sin(yaw),0,cos(yaw)],r=[cos(yaw),0,-sin(yaw)],at=(a,b,c)=>[x+r[0]*a+f[0]*c,g+b,z+r[2]*a+f[2]*c];
   // one body from rump to chest: rings [along, middle height, half width, half height], smooth, with patches that run over it
   // a level back, a deep belly and a broad chest; six animals, no two with the same coat
   const id=COWS.length,ink=id%3===2?[142,80,46]:[56,46,46],cream=[240,232,214];
   const L=[[-1.10,1.28,.06,.09],[-1.06,1.24,.17,.21],[-.94,1.18,.27,.29],[-.74,1.125,.335,.35],[-.45,1.075,.372,.395],[-.10,1.045,.402,.42],[.20,1.045,.397,.415],[.48,1.07,.350,.395],[.70,1.105,.295,.36],[.88,1.14,.245,.31],[1.00,1.17,.19,.24],[1.09,1.19,.10,.13]];
   const ring=c=>{let i=0;while(i<L.length-2&&L[i+1][0]<c)i++;const g=q=>L[clamp(q,0,L.length-1)],a=g(i-1),b=g(i),e=g(i+1),h=g(i+2),t=clamp((c-b[0])/(e[0]-b[0]),0,1);return[1,2,3].map(k=>{const m0=(e[k]-a[k])*.5,m1=(h[k]-b[k])*.5,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*b[k]+(t3-2*t2+t)*m0+(3*t2-2*t3)*e[k]+(t3-t2)*m1;});};
   const skin=(c,a)=>{const q=ring(c),s=sin(a),hip=.05*Math.exp(-(((c+.72)/.16)**2))*max(0,s)*abs(cos(a))*2,rib=.007*sin(c*30)*sstep(-.35,-.1,c)*sstep(.55,.3,c)*(1-abs(s));return[(q[1]+hip+rib)*cos(a),q[0]+(q[2]+hip)*(s>0?Math.pow(s,.8):s*(1+.06*sstep(.5,0,abs(c)))),c];};
   // the coat: a dark hood over head, neck and shoulder, a saddle and a patch on the rump, all round and with one soft edge
   const spots=[[0,1.30,-.18,.40,.42,.34],[id%2?.30:-.30,1.02,-.34,.30,.34,.30],[id%2?-.32:.32,1.06,.02,.26,.32,.22],[0,1.34,-1.02,.34,.26,.20]].map(q=>q.map((v,i)=>v+(i<3?.10:.07)*(noise3(id*3.7+i*1.9,q[2]*5,i+.3)-.5)*2));
   const patch=q=>{const w=.13*(noise3(q[0]*3.1+id*5,q[1]*3.1+7.3,q[2]*3.1)-.5);let d=.47+.05*sin(q[1]*5+id)-q[2]+w;for(const a of spots)d=min(d,(Math.hypot((q[0]-a[0])/a[3],(q[1]-a[1])/a[4],(q[2]-a[2])/a[5])-1)*.27+w);return sstep(.014,-.014,d);};
   const coat=(q,s=0)=>{const k=s?0:patch(q),dirt=sstep(.50,.10,q[1])*.10;return[0,1,2].map(i=>mix(cream[i],ink[i],k)*(1-dirt)*(.985+.03*noise3(q[0]*7,q[1]*7+x,q[2]*7)));};
   const put=(q,n,col)=>{const N=V.norm([r[0]*n[0]+f[0]*n[2],n[1],r[2]*n[0]+f[2]*n[2]]);vx(at(...q),N,shade(col,N[1]),8);};
   const sheet=(P,nu,nv,col)=>{const g=[];for(let i=0;i<=nu;i++){g[i]=[];for(let j=0;j<=nv;j++){const u=i/nu,v=j/nv,q=P(u,v),du=V.sub(P(min(1,u+.01),v),P(max(0,u-.01),v)),dv=V.sub(P(u,v+.01),P(u,v-.01));let n=V.cross(du,dv);if(V.dot(n,n)<1e-12)n=[0,1,0];g[i][j]=[q,V.norm(n),col(q)];}}
    const m=P(.5,0),m2=P(.5,.5),mid=V.mul(V.add(m,m2),.5),t=g[nu>>1][0],sg=V.dot(t[1],V.sub(t[0],mid))<0?-1:1;for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)for(const[a,b]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const w=g[i+a][j+b];put(w[0],V.mul(w[1],sg),w[2]);}};
   const ell=(c,h,col,nu=8,nv=12)=>sheet((u,v)=>{const t=(u-.5)*PI*.998,a=v*TAU;return[c[0]+h[0]*cos(t)*cos(a),c[1]+h[1]*sin(t),c[2]+h[2]*cos(t)*sin(a)];},nu,nv,typeof col==='function'?col:()=>col);
   const leg=(pts,col)=>sheet((u,v)=>{const w=u*(pts.length-1),i=min(floor(w),pts.length-2),t=w-i,p=pts[i],q=pts[i+1],rr=mix(p[3],q[3],t),a=v*TAU;return[mix(p[0],q[0],t)+rr*cos(a),mix(p[1],q[1],t),mix(p[2],q[2],t)+rr*1.25*sin(a)];},(pts.length-1)*3,10,col);
   sheet((u,v)=>skin(mix(-1.10,1.09,u),v*TAU),60,48,q=>coat(q));
   const pale=q=>coat(q,5),hoof=[52,44,40];
   for(const s of[-1,1]){leg([[s*.19,1.06,.66,.17],[s*.22,.80,.64,.135],[s*.21,.52,.64,.082],[s*.21,.44,.65,.086],[s*.20,.16,.63,.056],[s*.20,.09,.64,.070]],q=>q[1]>.74?coat(q):pale(q));ell([s*.20,.045,.66],[.065,.055,.085],hoof,5,9);
    ell([s*.21,.98,-.72],[.155,.36,.28],q=>coat(q),10,14);leg([[s*.23,.78,-.74,.15],[s*.23,.60,-.84,.094],[s*.22,.50,-.90,.078],[s*.22,.17,-.82,.056],[s*.22,.09,-.80,.068]],pale);ell([s*.22,.045,-.77],[.065,.055,.085],hoof,5,9);}
   ell([0,.66,-.47],[.17,.13,.22],[236,184,170],8,12);for(const s of[-1,1])for(const c of[-.56,-.38])ell([s*.08,.52,c],[.018,.05,.018],[222,160,150],4,6);
   leg([[0,1.42,-1.03,.044],[0,1.22,-1.15,.032],[0,.94,-1.17,.024],[0,.72,-1.16,.021]],pale);ell([0,.58,-1.16],[.055,.19,.055],ink,7,9);
   COWS.push({at,f,r,x,z,ph:R(),ink,cream});shadow(x,z,.7,4.6);}
  // fence posts cast theirs across the verge
  for(const s of[-1,1])for(let z=-30;z>zT+12;z-=3.1){const x=lx+s*3.3;shadow(x,z,.07,3.0);}
  LEAFY=GLADE.trees(gw);for(const[x,,z,w,l]of RIM.shades()){const q=M.pt(Ai(),[x,0,z]);shadow(q[0],q[2],w,l);}/* boulders and thorn at the rim of the meadow: 38gb_rim.js */
  const a=new Float32Array(SH),vao=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,16,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,1,gl.FLOAT,false,16,12);gl.bindVertexArray(null);SHAD={vao,n:a.length/4};}
 // the cows' necks and heads: down in the grass, up as she comes near
 let cowBuf=null;
 function cows(f,d){const keep=O;O=[];const R=rng(8);for(const c of COWS){
    // the picture at which her way comes nearest before it, less a little
    c.f0??=(()=>{for(let g=BL;g<E;g++){const i=g-BL;if(d.z[i]<c.z+52)return g;}return E;})();
    const up=glide5(c.f0+30*c.ph,c.f0+52+30*c.ph,f),chew=sin(f*.21+c.ph*9)*.02,turn=sin(f*.03+c.ph*7)*.06*up,
     // the neck in the picture from the side, from inside the shoulder to the poll: its upper line and its lower one [height, ahead], half its width; grazing and looking up. The upper line runs on straight from the back
     NK=[[[1.42,.66,.84,.74,.26],[1.44,.66,.84,.74,.26]],[[1.36,.98,.74,1.02,.225],[1.47,.92,.78,1.02,.225]],[[1.17,1.20,.68,1.16,.165],[1.54,1.12,.90,1.24,.165]],[[.96,1.36,.60,1.26,.125],[1.64,1.29,1.12,1.37,.128]],[[.79,1.48,.54,1.36,.108],[1.75,1.43,1.40,1.46,.110]]].map(([a,b],i)=>[...a.map((v,k)=>mix(v,b[k],up)),turn*i*i/16]),
     N4=NK[4],head=c.at(turn,(N4[0]+N4[2])/2-.02*(1-up)+chew,(N4[1]+N4[3])/2+.03),dn=mix(.69,.27,up),nose=V.add(head,[c.f[0]*.4*Math.sqrt(1-dn*dn),-.4*dn,c.f[2]*.4*Math.sqrt(1-dn*dn)]);
    // neck and head, smooth: a tube of rings between two places, and round pieces that lie along the way it looks
    const look=V.norm(V.sub(nose,head)),upv=V.norm(V.cross(look,c.r)),U=upv[1]<0?V.mul(upv,-1):upv;
    const tube=(pts,wy,col,nu=8,nv=12)=>{const n=pts.length-1,at=(u,a)=>{const w=u*n,i=min(floor(w),n-1),t=w-i,m=(k,q)=>mix(pts[i][k][q],pts[i+1][k][q],t),ax=V.norm(V.sub(pts[i+1][0],pts[i][0])),s=V.norm(V.cross(ax,c.r)),e=mix(pts[i][1],pts[i+1][1],t);return[V.add([m(0,0),m(0,1),m(0,2)],V.add(V.mul(c.r,cos(a)*e*.8),V.mul(s,sin(a)*e*wy))),V.norm(V.add(V.mul(c.r,cos(a)),V.mul(s,sin(a))))];};
     for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)for(const[p,q]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const u=(i+p)/nu,w=at(u,(j+q)/nv*TAU);vx(w[0],w[1],shade(col(u,(j+q)/nv),w[1][1]),8);}};
    const ell=(o,h,X,Y,Z,col,nu=8,nv=12)=>{const at=(i,j)=>{const t=(i/nu-.5)*PI,a=j/nv*TAU,d=[cos(t)*cos(a),sin(t),cos(t)*sin(a)];return[V.add(o,V.add(V.mul(X,d[0]*h[0]),V.add(V.mul(Y,d[1]*h[1]),V.mul(Z,d[2]*h[2])))),V.norm(V.add(V.mul(X,d[0]/h[0]),V.add(V.mul(Y,d[1]/h[1]),V.mul(Z,d[2]/h[2]))))];};for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)for(const[p,q]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const w=at(i+p,j+q);vx(w[0],w[1],shade(col,w[1][1]),8);}};
    // a short deep neck out of the shoulder, flat towards the throat where the skin hangs loose, a wedge of a head with a white blaze, a soft pink muzzle, dark quiet eyes, ears that stand out sideways
    const white=c.cream,dark=c.ink,on=(a,b,g)=>V.add(head,V.add(V.mul(c.r,a),V.add(V.mul(U,b),V.mul(look,g))));
    {const NU=20,NV=20,cr=(k,w)=>{const i=min(floor(w),3),t=w-i,q=n=>NK[clamp(n,0,4)][k],m0=(q(i+1)-q(i-1))/2,m1=(q(i+2)-q(i))/2,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*q(i)+(t3-2*t2+t)*m0+(3*t2-2*t3)*q(i+1)+(t3-t2)*m1;},
      P=(i,j)=>{const w=i/NU*4,a=j/NV*TAU,h=sin(a),e=(1+h)/2;return c.at(cos(a)*cr(4,w)*(h<0?1-.42*h*h:1)+cr(5,w),mix(cr(2,w),cr(0,w),e),mix(cr(3,w),cr(1,w),e));},
      n=(i,j)=>{const a=V.sub(P(min(NU,i+.2),j),P(max(0,i-.2),j)),b=V.sub(P(i,j+.2),P(i,j-.2)),q=V.norm(V.cross(a,b)),o=V.sub(P(i,j),V.mul(V.add(P(i,NV/4),P(i,3*NV/4)),.5));return V.dot(q,o)<0?V.mul(q,-1):q;};
     for(let i=0;i<NU;i++)for(let j=0;j<NV;j++)for(const[p,q]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const N=n(i+p,j+q);vx(P(i+p,j+q),N,shade(dark,N[1]),8);}}
    ell(on(0,.01,.05),[.145,.150,.205],c.r,U,look,dark,12,16);
    // the face narrows evenly from the brow to the muzzle
    tube([[on(0,.005,.08),.150],[on(0,-.005,.22),.124],[on(0,-.02,.34),.112],[on(0,-.028,.42),.112]],.84,(u,v)=>{const a=cos(v*TAU);return abs(a)<.42+.35*u*u?white:dark;},8,28);
    ell(on(0,-.028,.425),[.112,.090,.085],c.r,U,look,[232,178,164],9,14);ell(on(0,-.090,.36),[.075,.040,.11],c.r,U,look,white,6,10);
    for(const s of[-1,1]){ell(on(s*.118,.045,.13),[.024,.036,.040],c.r,U,look,[24,18,18],8,12);ell(on(s*.137,.060,.142),[.008,.011,.011],c.r,U,look,[250,246,236],5,6);ell(on(s*.050,-.010,.500),[.020,.015,.012],c.r,U,look,[120,72,66],5,8);
     // now and then an ear flicks, softly
     const S=V.mul(c.r,s),ed=V.norm(V.add(S,V.mul(U,-.10+.16*sin(f*.09+c.ph*20+s)*sin(f*.031+c.ph*5)))),eu=V.norm(V.cross(ed,look)),E0=on(s*.115,.085,-.035);ell(V.add(E0,V.mul(ed,.105)),[.125,.062,.026],ed,eu,look,dark,8,12);ell(V.add(E0,V.add(V.mul(ed,.112),V.mul(look,.014))),[.092,.040,.018],ed,eu,look,[214,158,144],6,10);
     tube([[on(s*.075,.125,-.02),.030],[on(s*.135,.165,-.02),.024],[on(s*.165,.225,.0),.016],[on(s*.160,.265,.015),.005]],1,()=>[232,218,184],7,9);}}
   const a=new Float32Array(O);O=keep;if(!a.length)return;if(!cowBuf){const vao=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);[3,3,4].reduce((o,n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o*4);return o+n;},0);gl.bindVertexArray(null);cowBuf={vao,b};}
   gl.bindBuffer(gl.ARRAY_BUFFER,cowBuf.b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.DYNAMIC_DRAW);gl.bindVertexArray(cowBuf.vao);gl.drawArrays(gl.TRIANGLES,0,a.length/10);gl.bindVertexArray(null);}
 // dawn mist lying in the hollows
 let MIST=null;
 function mist(f,cam){MIST||=(()=>{const d=data(),R=rng(1312),out=[],lx=d.x[0]+.3;for(let k=0;k<900&&out.length<110;k++){const x=lx+(R()<.5?-1:1)*(12+75*R()),z=d.zT+10+(-d.zT)*R(),g=G(x,z);if(g>(G(x+25,z)+G(x-25,z)+G(x,z+25)+G(x,z-25))/4-.05&&R()<.85)continue;const p=M.pt(A(),[x,g+.6,z]);out.push([p[0],p[1],p[2],1.6+1.8*R(),.025+.03*R(),R(),R()*9]);}return out;})();
  puffs(MIST.map(m=>[m[0]+sin(f*.004+m[6])*.8,m[1],m[2],m[3],m[4],m[5],m[6]+f*.003,0,Math.hypot(m[0]-cam.pos[0],m[1]-cam.pos[1],m[2]-cam.pos[2])]));}
 function build(){const d=data(),{zT,yR}=d,xc=d.x[0];O=[];
  // embankment, ballast, sleepers, rails
  const x0=Ox(E)+iShift(2208)+55.3,x1=Ox(E)+1100;   // from the edge of the meadow on, where the viaduct begins (land z = 55.3)
  box([x0+1.6,yR-7.4,zT],1.7,6.9,2.7,[126,122,114],10);box([x0+1.9,yR-.56,zT],2.1,.16,2.95,[138,132,122],10);
  for(let x=x0;x<x1;x+=3){const b=x+3,w=(x,s)=>3.15+.9*noise3(x*.31,s*3.1,4.7);for(const s of[-1,1]){const A=[x,yR-.32,zT+s*2.05],B=[b,yR-.32,zT+s*2.05],F=[x,yR-.98,zT+s*w(x,s)],H=[b,yR-.98,zT+s*w(b,s)];s>0?quadn(F,H,B,A,[118,112,108],9):quadn(A,B,H,F,[118,112,108],9);}
   quadn([x,yR-.32,zT+2.05],[b,yR-.32,zT+2.05],[b,yR-.32,zT-2.05],[x,yR-.32,zT-2.05],[112,106,102],9);}
  for(let x=x0;x<x1;x+=.62){const near=abs(x-xc)<420;if(!near&&floor((x-x0)/.62)%3)continue;const w=noise3(x*3.3,1.7,2.2)-.5;box([x+w*.03,yR-.245+w*.012,zT+w*.09],.125,.07,1.32,V.mul([112,94,80],.86+.4*noise3(x*7.7,4.1,.3)),14);
   if(near)for(const s of[-1,1])for(const e of[-1,1])box([x+w*.03,yR-.158,zT+s*.825+e*.085],.055,.014,.03,[92,62,48],13);}
  for(let x=x0;x<x1;x+=12)for(const s of[-1,1]){// a rail as it is rolled: head worn bright on top, rusty flanks, web and foot
   const z=zT+s*.825,b=x+12,q=(z0,y0,z1,y1,c,m)=>{const P=[[x,yR+y0,z+z0],[b,yR+y0,z+z0],[b,yR+y1,z+z1],[x,yR+y1,z+z1]];quadn(...P,c,m);},R=[116,74,50];
   q(.022,0,-.022,0,[196,200,206],2);for(const e of[-1,1]){q(e*.036,-.006,e*.022,0,[150,132,118],13);q(e*.037,-.042,e*.036,-.006,R,13);q(e*.010,-.052,e*.037,-.042,R,13);q(e*.010,-.130,e*.010,-.052,[98,64,46],13);q(e*.068,-.150,e*.010,-.130,[124,82,56],13);}}
  // telegraph poles along the line, wires between them
  for(let x=x0;x<x1-38;x+=38)for(const s of[-1,1])for(let i=0;i<6;i++){const y=u=>mix(G(x,zT-5),G(x+38,zT-5),u)+6.42-.55*4*u*(1-u),a=i/6,b=(i+1)/6,z=zT-5+s*.6;quadn([x+38*a,y(a),z],[x+38*b,y(b),z],[x+38*b,y(b)+.035,z],[x+38*a,y(a)+.035,z],[52,44,44],0);}
  // the lane to the crossing, with a fence on both sides
  const lx=xc+.3;
  const lane=(z,b)=>{const P=(z,s)=>[laneX(z)+s*2.3,laneY(laneX(z)+s*2.3,z)-.05*abs(s)**4,z],v=(z,s)=>vx(P(z,s),[0,1,0],[150,126,86],6.55+.9*abs(s));for(const[u,w]of[[-1,-.5],[-.5,0],[0,.5],[.5,1]])for(const q of[[z,u],[z,w],[b,w],[z,u],[b,w],[b,u]])v(...q);
   // where it climbs to the line it lies on a bank of its own
   if(abs(z-zT)<17)for(const s of[-1,1]){const e=z=>{const p=P(z,s*.97),x=p[0]+s*2.4;return[[p[0],p[1]-.02,z],[x,min(p[1]-.02,G(x,z)-.1),z]];},[a0,a1]=e(z),[b0,b1]=e(b);s>0?quadn(a0,a1,b1,b0,[92,124,52],1):quadn(a1,a0,b0,b1,[92,124,52],1);}};
  for(let z=-6;z>zT+1.9;z-=1)lane(z,max(z-1,zT+1.9));
  for(let z=zT-1.9;z>zT-60;z-=1){if(off(laneX(z),z-3))break;lane(z,z-1);}
  // round posts, a little askew, and split rails laid from post to post (kind 11 and 12: the grain runs along)
  const log=(P,r0,r1,c,m,A=7,rough=.22)=>{const n=P.length;let len=0;const rings=P.map((p,i)=>{const t=V.norm(V.sub(P[min(i+1,n-1)],P[max(i-1,0)])),a=V.norm(V.cross(Math.abs(t[1])>.8?[0,0,1]:[0,1,0],t)),b=V.cross(t,a);return[...Array(A+1)].map((_,k)=>{const q=(k%A)/A*TAU,w=1+rough*(noise3(p[0]*.9+k%A*2.1,p[1]*1.3,p[2]*.9+k%A*1.3)-.5),d=V.add(V.mul(a,cos(q)),V.mul(b,sin(q)));return[V.mad(p,d,mix(r0,r1,i/(n-1))*w),d];});});
   for(let i=0;i<n-1;i++)for(let k=0;k<A;k++)for(const[a,b]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){const[q,d]=rings[i+a][k+b];vx(q,d,c,m);}for(const i of[0,n-1])for(let k=0;k<A;k++)for(const q of[P[i],rings[i][k][0],rings[i][k+1][0]])vx(q,V.norm(V.sub(P[i],P[i?i-1:1])),c.map(v=>min(255,v*1.25)),m);};
  // the poles: tarred round wood, two arms with iron braces, white insulators, a tin cap; the wires hang from the insulators (z -5 +-.6)
  for(let x=x0,i=0;x<x1;x+=38,i++){const g=G(x,zT-5),z=zT-5,t=.86+.28*noise3(x*.7,2.1,5.5),W=[112*t,88*t,70*t],e=(noise3(x*.3,7.7,1.1)-.5)*.16,near=abs(x-xc)<420,at=y=>[x+e*y/6.4,g+y,z];
   log([at(-.4),at(2.2),at(4.6),at(6.62)],.135,.095,W,12,near?10:6,.10);log([at(6.61),at(6.68)],.115,.05,[96,100,102],17,8,0);
   for(const[y,h]of near?[[6.30,.80],[5.72,.62]]:[[6.30,.80]]){const p=at(y);box([p[0]+.12,p[1],z],.045,.055,h,W,16);
    if(near)for(const s of[-1,1]){log([[p[0]+.12,p[1]-.03,z+s*h*.62],[p[0]+.08,p[1]-.36,z]],.012,.012,[70,66,64],17,5,0);for(const q of y>6?[.60]:[.30,.52]){log([[p[0]+.12,p[1]+.05,z+s*q],[p[0]+.12,p[1]+.13,z+s*q]],.012,.012,[70,66,64],17,5,0);log([[p[0]+.12,p[1]+.09,z+s*q],[p[0]+.12,p[1]+.17,z+s*q],[p[0]+.12,p[1]+.21,z+s*q]],.045,.026,[224,226,220],17,8,0);}}}}
  const RF=rng(3131);for(const s of[-1,1]){let prev=null,j=0;for(let z=-30;z>zT+9;z-=3.1,j++){const x=lx+s*3.3,g=G(x,z),e=[(RF()-.5)*.10,0,(RF()-.5)*.12],H=.98+.10*(RF()-.5),at=y=>[x+e[0]*y,g+y,z+e[2]*y],w=.82+.32*RF(),me={at,k:[RF(),RF()]};log([at(-.15),at(.45),at(H+.06)],.082,.066,[190*w,162*w,132*w],12);
    if(prev)for(let k=0;k<2;k++){const y=[.40,.80][k],o=((j+k)%2?.055:-.055),a=prev.at(y+.06*(prev.k[k]-.5)),b=at(y+.06*(me.k[k]-.5)),d=V.norm(V.sub(b,a)),a1=V.add(V.mad(a,d,-.16),[o,0,0]),b1=V.add(V.mad(b,d,.16),[o,0,0]),v=.86+.34*RF();log([0,.33,.67,1].map(u=>V.add(V.mix(a1,b1,u),[(RF()-.5)*.03,-.03*sin(u*PI)+(RF()-.5)*.02,0])),.052,.040,[168*v,140*v,110*v],11);}prev=me;}}
  const R2=rng(2718);
  fields(d,lx,R2);
  // the crossing: worn planks beside and between the rails, both barriers down for the train, a mast with two hooded lamps and the crossed boards
  for(const[z0,z1]of[[-1.92,-.885],[-.745,.745],[.885,1.92]]){const n=Math.round((z1-z0)/.235),w=(z1-z0)/n;for(let i=0;i<n;i++)for(const s of[-1,1]){const l=1.17+.05*R2(),t=.82+.34*R2();box([lx+s*1.19+(R2()-.5)*.05,yR-.07+(R2()-.5)*.016,zT+z0+w*(i+.5)],l,.055,w*.5-.007,[136*t,114*t,90*t],16);}}
  // a board or block with axes of its own
  const slab=(c,u,v,w,h,col,m)=>{const q=(x,y,z)=>V.add(c,V.add(V.mul(u,x*h[0]),V.add(V.mul(v,y*h[1]),V.mul(w,z*h[2]))));for(const f of[[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]])quadn(...f.map(k=>q(...k)),col,m);};
  const WHITE=[232,226,212],RED=[186,38,30],IRON=[74,78,80],DARK=[34,34,38];
  for(const[sx,sz]of[[-1,1],[1,-1]]){const x=lx+sx*3.05,z=zT+sz*5.4,g=min(laneY(x,z)-.2,G(x,z)+.25),py=laneY(lx,z)+.98,X=[-sx,0,0],Y=[0,1,0],Z=[0,0,sz],at=(a,b,c)=>[x-sx*a,b,z+sz*c];
   // footing, stand with its gear box, pivot
   slab(at(0,g-.25,0),X,Y,Z,[.34,.42,.34],[150,146,138],17);slab(at(0,(g+py)/2,0),X,Y,Z,[.13,(py-g)/2+.10,.10],[96,108,100],17);slab(at(0,py+.12,0),X,Y,Z,[.15,.025,.12],[82,92,86],17);log([at(0,py,-.16),at(0,py,.24)],.062,.062,IRON,17,14,0);
   // the boom: a tapered pole in bands, resting a hand's breadth lower at its end; behind the pivot the weights
   const L=5.7,N=14,bp=t=>at(-.25+t*(L+.25),py+.02-.05*t*t,.19),rr=t=>mix(.062,.034,t);for(let i=0;i<N;i++)log([bp(i/N),bp((i+1)/N)],rr(i/N),rr((i+1)/N),i%2?RED:WHITE,17,12,0);
   for(const s of[-1,1])slab(at(-.52,py-.05,s*.16+.02),X,Y,Z,[.44,.035,.018],IRON,17);slab(at(-.86,py-.12,.02),X,Y,Z,[.17,.20,.13],[58,60,62],17);
   {const m=bp(.56);log([V.add(m,[0,0,sz*.05]),V.add(m,[0,0,sz*.062])],.17,.17,WHITE,17,24,0);log([V.add(m,[0,0,sz*.061]),V.add(m,[0,0,sz*.070])],.135,.135,RED,17,24,0);}
   // the mast
   const mx=-.62,mz=.62,top=g+3.55;slab(at(mx,g-.2,mz),X,Y,Z,[.24,.34,.24],[150,146,138],17);for(let i=0;i<6;i++)log([at(mx,mix(g,top,i/6),mz),at(mx,mix(g,top,(i+1)/6),mz)],.052,.052,i%2?WHITE:[196,190,178],17,12,0);
   for(const s of[-1,1]){const c=Math.cos(.56),q=Math.sin(.56),U=V.add(V.mul(X,c),V.mul(Y,s*q)),W=V.add(V.mul(X,-s*q),V.mul(Y,c)),o=at(mx,top-.28,mz+.075+.03*(s>0?1:0));slab(o,U,W,Z,[.42,.075,.013],WHITE,17);for(const e of[-1,1])slab(V.add(o,V.mul(U,e*.52)),U,W,Z,[.10,.075,.013],RED,17);}
   const ly=top-1.02;slab(at(mx,ly,mz+.07),X,Y,Z,[.40,.05,.03],DARK,17);
   for(const s of[-1,1]){const o=k=>at(mx+s*.30,ly,mz+k);log([o(.085),o(.10)],.225,.225,DARK,17,24,0);log([o(.02),o(.09)],.10,.12,DARK,17,14,0);log([o(.10),o(.118)],.108,.100,[235,40,28],s<0?3:4,18,0);
    for(let i=0;i<10;i++){const P=(i,k)=>{const a=-.35+i/10*(PI+.7),q=k?.27:.10;return V.add(o(q),V.add(V.mul(X,cos(a)*.124),V.mul(Y,sin(a)*.124)));};quadn(P(i,0),P(i,1),P(i+1,1),P(i+1,0),DARK,17);}}
   log([at(mx,top,mz),at(mx,top+.05,mz)],.07,.03,DARK,17,12,0);}
  const a=new Float32Array(O),vao=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);
  [3,3,4].reduce((o,n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o*4);return o+n;},0);gl.bindVertexArray(null);
  // grass and young corn along the whole way, in tufts
  // the farm's path runs on to the mill: no corn on it, and low grass beside it, or it seemed to end in a wall of grass (film 0-130)
  const farmWay=(x,z)=>z<-10&&z>-75?abs(x-(.25*Math.sin(z*.19)+2.6*Math.sin(z*.047+1)-2.19+.0008*z*z)):99,R=rng(5150),I=[],n=d.x.length;
  for(let k=0;k<30000;k++){const i=floor(R()*(E-BL)),off=(R()<.5?-1:1)*(2.4+30*Math.pow(R(),1.7)),a=rad(psi(BL+i)),x=d.x[i]+cos(a)*off+(R()-.5)*3,z=d.z[i]-sin(a)*off+(R()-.5)*3;
   if(abs(z-zT)<6||(abs(x-lx)<2.5&&z>zT)||Math.hypot(...[M.pt(A(),[x,0,z])].map(q=>[q[0],q[2]])[0])<22)continue;const crop=noise3(x/23,2.5,z/23),h=(crop>.55?.75:.32)*(.6+.8*R()),tone=clamp((crop-.3)*2+(R()-.5)*.3);
   for(let m=0;m<5;m++){const cx=x+(R()-.5)*.5,cz=z+(R()-.5)*.5;const w=M.pt(A(),[cx,0,cz]),q=[w[0],TAKEOFF.ground(w[0],w[2]),w[2],h*(.7+.6*R()),R()*6.283,R(),tone,R()],l_=farmWay(w[0],w[2]);q[3]*=mix(.30,1,sstep(1.2,5.5,l_));if(PATHMAP.fork(w[0],w[2])>.12&&l_>.85)I.push(...q);}}
  for(let k=0;k<9000;k++){const s=R()<.5?-1:1,off=4.6+13*Math.pow(R(),1.4),x=lx+s*off,z=-10+(zT+22)*R(),band=floor(-z/38+(s>0?.5:0));if(band%3!==0||z<zT+14)continue;let hit=false;for(let i=0;i<d.x.length&&!hit;i+=3)hit=Math.hypot(d.x[i]-x,d.z[i]-z)<4.5;if(hit)continue;const h=.85+.45*R();
   for(let m=0;m<6;m++){const w=M.pt(A(),[x+(R()-.5)*.6,0,z+(R()-.5)*.6]);const q=[w[0],TAKEOFF.ground(w[0],w[2]),w[2],h*(.8+.35*R()),R()*6.283,R(),band%2?.35:.95,.1+.9*R()],l_=farmWay(w[0],w[2]);q[3]*=mix(.30,1,sstep(1.2,5.5,l_));if(l_>.85)I.push(...q);}}
  for(let k=0;k<2600;k++){const z=-6+(zT+22)*R(),x=lx+(R()-.5)*.42,w=M.pt(A(),[x,0,z]),q=[w[0],laneY(x,z)-.02,w[2],.05+.09*R(),R()*6.283,R(),.2+.3*R(),.1+.9*R()];if(Math.hypot(w[0],w[2])>38)I.push(...q);}
  for(let k=0;k<8000;k++){const x=d.x[E-BL]-130+340*R(),s=R()<.5||(x>Ox(E)-52&&x<Ox(E)+66)?-1:1,u=R(),z=zT+s*(2.9+5*u),y=G(x,z)-.03;if(off(x,z)||x>-76&&x<48)continue;
   for(let m=0;m<5;m++){const w=M.pt(A(),[x+(R()-.5)*.5,0,z+(R()-.5)*.4]);I.push(w[0],y,w[2],.16+.22*R(),R()*6.283,R(),R()*.6,R());}}
  const v=[],ix=[];for(let i=0;i<=3;i++)v.push(-1,i/3,1,i/3);for(let i=0;i<3;i++){const j=i*2;ix.push(j,j+1,j+2,j+2,j+1,j+3);}
  // wheels under the far end of the last coach (in the train's own frame: world I never shows that end, here the eye passes it)
  O=[];{const raw=(p,n,c)=>O.push(...p,...n,c[0]/255,c[1]/255,c[2]/255,0),tri=(a,b,c,n,col)=>{raw(a,n,col);raw(b,n,col);raw(c,n,col);};
   for(const z of[32.4,34.5])for(const x of[-.825,.825])for(let i=0;i<20;i++){const a=i/20*TAU,b=(i+1)/20*TAU,P=(q,dx,r=.46)=>[x+dx,.46+sin(q)*r,z+cos(q)*r],o=Math.sign(x)*.07;
    tri([x+o,.46,z],P(a,o),P(b,o),[Math.sign(x),0,0],[36,31,32]);tri(P(a,-.07),P(a,.07),P(b,.07),[0,sin(a),cos(a)],[118,104,98]);tri(P(a,-.07),P(b,.07),P(b,-.07),[0,sin(a),cos(a)],[118,104,98]);}
   const bx=(c,h,col)=>{const q=(x,y,z)=>[c[0]+x*h[0],c[1]+y*h[1],c[2]+z*h[2]];for(const[k,sg]of[[0,1],[0,-1],[1,1],[1,-1],[2,1],[2,-1]]){const u=(k+1)%3,v=(k+2)%3,P=(a,b)=>{const t=[0,0,0];t[k]=sg;t[u]=a;t[v]=b;return q(...t);},n=[0,0,0];n[k]=sg;tri(P(-1,-1),P(1,-1),P(1,1),n,col);tri(P(-1,-1),P(1,1),P(-1,1),n,col);}};
   for(const x of[-1,1])bx([x,.62,33.45],[.07,.16,1.6],[44,38,40]);bx([0,.85,33.45],[1.05,.1,.35],[30,28,31]);bx([0,1.08,33.45],[.4,.18,.3],[30,28,31]);}
  const bg=new Float32Array(O),vb=gl.createVertexArray(),bb=gl.createBuffer();gl.bindVertexArray(vb);gl.bindBuffer(gl.ARRAY_BUFFER,bb);gl.bufferData(gl.ARRAY_BUFFER,bg,gl.STATIC_DRAW);[3,3,4].reduce((o,n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,40,o*4);return o+n;},0);gl.bindVertexArray(null);
  const zs=-12,ze=zT+7,verge=GLADE.verge((o,s,r)=>{const z=mix(zs,ze,s),x=lx+o;let low=1;for(let i=0;i<d.x.length&&abs(o)>4;i+=4)if(Math.hypot(d.x[i]-x,d.z[i]-z)<2.2)low=.55;const w=M.pt(A(),[x,0,z]),h=Math.hypot(w[0],w[2]-2);if(h<24||PATHMAP.fork(w[0],w[2])<.10||h<44&&hash1(x*7.7+z*3.1)>(h-24)/20||off(x,z))return null;
   // no ruled line where the turf meets the sand: the blades begin nearer or further out, short and thin at first
   const oa=abs(o);if(oa<3){const e0=1.40+.95*noise3(z*.55,o>0?3.7:8.1,1.9)*(.6+.8*noise3(z*2.3,o>0?6.1:2.2,4.4))+.35*hash1(x*5.3+z*9.1);low*=sstep(e0-.05,e0+.75,oa);}
   return[w[0],TAKEOFF.ground(w[0],w[2]),w[2],low];},430000,60000);
  // the same grass and flowers beside the line, where she flies low along it (off: metres from the foot of the bank, + on her side)
  const side=GLADE.verge((o,s,r)=>{const x=mix(-70.5,48,s),z=zT+(o>0?.40:-.40)+o;if(o<2.6&&o>-2.6&&x<-66||abs(x-lx)<2.7||o<0&&hash1(x*5.1+z*7.3)>.35||off(x,z))return null;const w=M.pt(A(),[x,0,z]),sd=z>zT?1:-1,wb=3.15+.9*noise3(x*.31,sd*3.1,4.7),e=abs(z-zT),g=TAKEOFF.ground(w[0],w[2]);
   // the foot of the bank is overgrown too, in tufts
   if(e<wb&&noise3(x*1.1,z*1.4,3.3)<mix(.60,.34,sstep(1.95,2.9,e)))return null;return[w[0],e<wb?max(g,yR-.32-.66*clamp((e-2.05)/(wb-2.05))-.02):g,w[2],mix(2.5,1,sstep(1.5,3.1,abs(o)))];},300000,26000);
  // round the first stone of the viaduct: the turf creeps over its rim in tufts, nothing lies there as if it had been laid down yesterday
  const sill=GLADE.verge((o,s,r)=>{const x=x0+.05+9*s,e=mix(2.35,6.2,hash1(o*91.7+s*713.1)),z=zT+e,on=x<x0+4&&e<2.95,n=noise3(x*1.7,z*2.1,6.6)*.6+noise3(x*5.1,z*5.3,2.2)*.4;if(on?n<.50+.30*sstep(2.9,2.4,e):n<.34||hash1(o*37.3+s*411.7)<sstep(2.9,5.6,e+2.4*(n-.5)))return null;const w=M.pt(A(),[x,0,z]),wb=3.15+.9*noise3(x*.31,3.1,4.7);
   return[w[0],on?yR-.42:e<wb?max(TAKEOFF.ground(w[0],w[2]),yR-.34-.66*clamp((e-2.05)/(wb-2.05))):TAKEOFF.ground(w[0],w[2]),w[2],on?.55:(.6+.7*sstep(.36,.62,n))*mix(1,.6,sstep(3.2,5.6,e))];},9000,260);
  const LD=M.dir(A(),[0,0,1]),LP=M.pt(A(),[0,0,zT]);return{verge,side,sill,ld:[LD[0],LD[2],LP[0]*LD[0]+LP[2]*LD[2]],vao,n:a.length/10,bogie:{vao:vb,n:bg.length/10},tuft:GLADE.parts(I,8,q=>new Mesh(v,[2],ix,q,[4,4]))};}
 const VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;uniform mat4 uVP;out vec3 vP,vN;out vec4 vC;void main(){vP=aP;vN=aN;vC=aC;gl_Position=uVP*vec4(aP,1.);}`;
 // ---- the plume: soft balls of steam left where the chimney was
 const VS_PUFF=`#version 300 es
precision highp float;layout(location=0)in vec2 aQ;layout(location=1)in vec4 iP;layout(location=2)in vec4 iQ;uniform mat4 uVP;uniform vec3 uEye;out vec2 vQ;out vec3 vP;out vec4 vI;
void main(){vec3 f=normalize(uEye-iP.xyz),r=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,r);vP=iP.xyz+(r*aQ.x+u*aQ.y)*iP.w;vQ=aQ;vI=iQ;gl_Position=uVP*vec4(vP,1.);}`;
 let GP=null,puffBuf=null;const LINE={};
 const progs=()=>GP||={land:build(),
  p:new Prog('tline',LINE.FS=G_NOISE+G_TPATH+G_PATHE+G_D+G_CAM+G_TSKY+G_TLIT+G_LIVE+G_LVMIR+`uniform vec3 uLD;/* the lane's direction, and where along it the line lies */uniform float uFr;in vec3 vP,vN;in vec4 vC;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP);if(dot(n,v)<0.)n=-n;vec3 c=vC.rgb*255.;float ds=length(uEye-vP);int m=int(vC.a+.5);float cl=clsun(vP);
 if(m==1){c*=.8+.4*n2(vP.xz*3.)*smoothstep(90.,20.,ds)+.2*(1.-smoothstep(90.,20.,ds));c*=.72+.56*fbm2(vP.xz*.55+vP.y,3);if(c.g>c.r)c=mix(c,vec3(150.,128.,70.),smoothstep(.48,.72,fbm2(vP.xz*.9+17.,3))*.7);}
 vec3 col=D(c.r,c.g,c.b)*(SKYL*(.66+.34*n.y)+SUNL*cl*max(dot(n,uSun),0.)+.06);
 // a round bale: straw wound in layers, the net round it, grey where the rain fell; the ends show the winding
 if(m==15){vec3 q=vC.rgb;float an=q.g*6.2832,px=.5*(fwidth(vP.x)+fwidth(vP.y)+fwidth(vP.z)),f1=smoothstep(.20,.05,px),f2=smoothstep(.05,.012,px),sd_=h12(ivec2(floor(vP.xz*.3)))*7.;vec2 g=q.b<.5?vec2(q.r*1.2,min(q.g,1.-q.g)*8.5):vec2(q.r*.68,min(q.g,1.-q.g)*5.);
  float s1=n2(g*vec2(21.,2.2)+sd_),s2=n2(g*vec2(70.,6.)+3.),s3=n2(g*vec2(9.,9.)+17.),h=.5+(s1-.5)*.8*f1+(s2-.5)*.7*f2;c=mix(vec3(134.,104.,54.),vec3(224.,192.,118.),clamp(h,0.,1.));c*=.80+.38*s3;
  if(q.b<.5){c=mix(c,vec3(166.,156.,132.),.45*smoothstep(.35,.95,n.y)*(.5+s3));c*=1.-.16*f2*smoothstep(.40,.5,abs(fract(q.r*15.)-.5));}
  else{float w=fract(q.r*9.+q.g+.25*(s3-.5));c*=mix(1.,.62+.62*smoothstep(0.,.35,w)*smoothstep(1.,.8,w),f1);c=mix(c,vec3(92.,68.,38.),.55*smoothstep(.16,.02,q.r));}
  c*=mix(.58,1.,smoothstep(-.95,.1,n.y));col=D(c.r,c.g,c.b)*(SKYL*(.62+.38*n.y)+SUNL*cl*max(dot(n,uSun)*.88+.12,0.)+vec3(.05,.06,.02)*max(-n.y+.4,0.));}
 if(m==13||m==14||m==16){vec2 L=normalize(uLD.xy),g=vec2(dot(vP.xz,vec2(L.y,-L.x)),dot(vP.xz,L));if(m==16)g=g.yx;float px=fwidth(g.x)+fwidth(g.y);
  if(m==13){float f=smoothstep(.12,.02,px);c*=.80+.4*n2(g*vec2(3.,9.)+vP.y*30.)+(.5*n2(vec2(g.x*42.,vP.y*160.+g.y*60.))-.25)*f;}
  else{// old sleepers: grain along them, cracks, dust of the brake blocks near the rails
   float f=smoothstep(.10,.02,px),gr=n2(vec2(g.x*38.,g.y*2.6)),cr=smoothstep(.16,.03,abs(n2(vec2(g.x*13.,g.y*.9)+7.)-.5))*f;c*=.74+.42*n2(g*vec2(2.1,5.))+(.36*gr-.18)*f;c*=1.-.55*cr;c=mix(c,m==16?vec3(150.,128.,98.):vec3(118.,82.,60.),(m==16?.75:.35)*n2(g*1.7+3.));}
  col=D(c.r,c.g,c.b)*(SKYL*(.60+.40*n.y)+SUNL*cl*max(dot(n,uSun),0.)+.04);}
 if(m==2)col=col*.55+tsky(reflect(-v,vec3(0.,1.,0.)))*(.20+.5*pow(1.-max(v.y,0.),3.));
 if(m==2){vec3 h=normalize(uSun+v);col+=vec3(2.,1.9,1.7)*pow(max(dot(n,h),0.),60.);}
 // paint in the weather: dull patches, dirt in streaks, chips down to the rust, a soft shine
 if(m==17){vec2 q=vec2(dot(vP.xz,vec2(.8,.6)),vP.y);float px=fwidth(vP.x)+fwidth(vP.y)+fwidth(vP.z),f1=smoothstep(.20,.05,px),f2=smoothstep(.05,.012,px),s1=n2(vec2(q.x*9.,q.y*1.3)),s2=n2(vP.xz*7.+vP.y*5.),ch=smoothstep(.70,.78,n2(vP.xz*17.+vP.y*23.)*.55+s2*.45)*f2;
  c*=1.+(.30*(s1-.5)+.22*(s2-.5))*f1;c=mix(c,vec3(112.,96.,76.),.22*smoothstep(.5,.8,s1)*f1);c=mix(c,vec3(108.,66.,42.),.8*ch);vec3 h_=normalize(uSun+v);col=D(c.r,c.g,c.b)*(SKYL*(.66+.34*n.y)+SUNL*cl*max(dot(n,uSun),0.)+vec3(.08,.10,.04)*(.6-.4*n.y));col+=(SUNL*cl*.10*pow(max(dot(n,h_),0.),40.)+SKYL*.05*pow(1.-max(dot(n,v),0.),4.))*(1.-ch);}
 // wood in the weather: fibres along the log, dark cracks, silver where the rain beats, moss on top
 if(m==11||m==12){vec2 LD=normalize(uLD.xy);float al=m==11?dot(vP.xz,LD):vP.y,ac=m==11?atan(n.y,dot(n.xz,vec2(-LD.y,LD.x))):atan(n.z,n.x);float f1=n2(vec2(ac*2.6,al*1.1)),f2=n2(vec2(ac*7.,al*2.3)+5.),cr=smoothstep(.13,.02,abs(n2(vec2(ac*2.1,al*.7)+9.)-.5));c*=(.58+.44*f2+.30*f1)*(1.-.55*cr);c=mix(c,vec3(dot(c,vec3(.34))),.35);c=mix(c,mix(vec3(74.,98.,42.),vec3(132.,150.,72.),f2),.75*smoothstep(.55,.78,n2(vP.xz*2.7+vP.y*3.)*.6+.35*max(n.y,0.)));float px=smoothstep(24.,5.,ds);n=normalize(n+vec3(0.,1.,0.)*(f2-.5)*.7*px);col=D(c.r,c.g,c.b)*(SKYL*(.62+.36*n.y)+SUNL*cl*max(dot(n,uSun),0.)+vec3(.20,.24,.11)*(.65-.4*n.y));}
 if(m==7){float w=(vC.a-6.55)/.9*2.3,pw=fwidth(vP.x)+fwidth(vP.z),nw=.5+.55*(n2(vP.xz*.33+9.)-.5),e=mix(n2(vP.xz*1.7),nw,smoothstep(.12,.40,pw))*.6+mix(n2(vP.xz*6.),nw,smoothstep(.04,.13,pw))*.4;/* far off a pixel is longer than the finer patches: there only the slow swing of the rim is left, or it falls into stripes *//* the turf of the lane thins out into the meadow in small grains, no line along the flight */if(w>1.22+.34*e+.95*mix(h12(ivec2(floor(vP.xz*34.))+77),mix(h12(ivec2(floor(vP.xz*9.))+31),.42,smoothstep(.12,.30,pw)),smoothstep(.03,.09,pw)))discard;float kv=1.,tu_=1.;/* tu_: 0 where the fork is earth: no turf of the road */float ns=.5*(n2(vP.xz*.8)-.5),px=fwidth(vP.x)+fwidth(vP.z),r=smoothstep(.42,.04,abs(w-.80-.25*ns)),rr=length(vP.xz),old=smoothstep(45.,135.,rr),mid=smoothstep(.46,.18,w+.35*(e-.5)),out1=smoothstep(1.25,1.75,w+.5*(e-.5));
  // by the farm the fork of its path (38da_path.js, FORK) runs on into it; the two go over into each other in patches
  // From there on it is the farm's own path that goes on: broad and sandy at first, the grass in the middle, the ruts and the water come little by little
  {float k=smoothstep(15.,22.,rr+4.*(n2(vP.xz*.35+3.)-.5));if(k<1.&&k*(.55+1.1*r)<.12+.95*e)discard;
   // it lies a hand above the meadow: as long as it is in patches it keeps within the rims of the fork
   if(rr<44.){vec3 q=forkP(vP.xz);float qe=abs(q.y)-q.z+.3*(e-.5);if(rr<36.&&qe>mix(-.15,2.9,smoothstep(22.,31.,rr)))discard;/* and has no turf of its own in the middle of it */tu_=mix(smoothstep(-.75,.05,qe),1.,smoothstep(34.,44.,rr));out1*=tu_;}}/* the fork lies under it, earth too: no tint of grass at the rims of the patches */
  r*=mix(.30,1.,old);mid*=smoothstep(62.,140.,rr+14.*(n2(vP.xz*.21)-.5));
  // pressed earth with relief: ruts, clods, crumbs; every scale goes before it is smaller than a point
  float a1=smoothstep(1.4,.35,px),a2=smoothstep(.42,.10,px),a3=smoothstep(.12,.03,px),g1=n2(vP.xz*1.3+4.),g2=n2(vP.xz*4.6),g3=n2(vP.xz*15.),gg=.5+(g1-.5)*.9*a1+(g2-.5)*.7*a2+(g3-.5)*.45*a3;
  float h=-.085*r*a1+.075*(g1-.5)*a1+.045*(g2-.5)*a2+.014*(g3-.5)*a3+.05*mid*a1;
  // water stands in the deepest places of the ruts
  float dp=r*.86+.80*(n2(vP.xz*.30+21.)-.5)+.16*(g2-.5)*a2,wet=smoothstep(.78,1.,dp)*(1.-mid)*smoothstep(75.,140.,rr),pud=smoothstep(.985,1.06,dp)*(1.-mid)*smoothstep(100.,160.,rr);
  c=mix(vec3(186.,158.,120.),vec3(134.,106.,78.),clamp(r*.8+.5*(gg-.5),0.,1.));c*=mix(.90+.20*gg,.62+.76*gg,old);c=mix(c,vec3(206.,184.,148.),.5*smoothstep(.55,.8,g1)*(1.-r)*(1.-mid));c*=mix(1.,.56,wet);
  // stones, half sunk
  float sth=0.;for(int L=0;L<2;L++){float S=L==0?3.1:7.4;vec2 q=vP.xz*S+float(L)*5.3,id=floor(q);float hh=h12(ivec2(id)+31+L*17),vis=smoothstep(.55,.16,px*S);if(hh<.26&&vis>0.){vec2 d=fract(q)-.5-(vec2(h12(ivec2(id)+3),h12(ivec2(id)+8))-.5)*.5;float an=hh*91.;d=mat2(cos(an),-sin(an),sin(an),cos(an))*d*vec2(1.,1.35);float R=.07+.55*hh,l=length(d)+.05*(n2(q*3.)-.5),aa=px*S*.7+.01,k=smoothstep(R+aa,R-aa,l)*(1.-mid)*vis*(1.-pud);
    vec2 sd=normalize(uSun.xz);c*=1.-.5*vis*(1.-k)*smoothstep(R*1.7,R*.9,length(d+mat2(cos(an),-sin(an),sin(an),cos(an))*sd*R*.45));c=mix(c,mix(vec3(120.,112.,106.),vec3(208.,198.,182.),h12(ivec2(id)+61))*(.8+.4*g3),k);sth+=k*.03*(1.-l*l/(R*R));}}
  h+=sth;
  vec3 gr=mix(vec3(46.,84.,36.),vec3(112.,138.,56.),gg*.6+.4*fbm2(vP.xz*1.6+3.,3));float gk=max(mid,out1)*smoothstep(.12,.50,e+.35*gg);c=mix(c,mix(gr,vec3(84.,116.,48.),.45)*(.74+.42*gg),gk);c=mix(c,mix(vec3(70.,104.,38.),vec3(112.,142.,58.),smoothstep(7.,34.,ds))*(.80+.40*gg),mix(max(gk,.75),gk*.8,smoothstep(7.,34.,ds))*smoothstep(.95,1.5,w+.3*(e-.5))*tu_);/* near the eye one looks down between the blades: there the turf goes over into their deeper green */c=mix(vec3(104.,134.,56.)*(.84+.32*gg),c,.25+.75*kv);
  {vec3 sx=dFdx(vP),sy=dFdy(vP),r1=cross(sy,n),r2=cross(n,sx);float dt=dot(sx,r1);vec3 gd=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2);n=normalize(mix(n,normalize(abs(dt)*n-gd*(1.-pud)+n*1e-9),smoothstep(70.,30.,ds)));}
  col=D(c.r,c.g,c.b)*(SKYL*(.66+.34*n.y)*mix(1.,.72,r*a1)+SUNL*cl*max(dot(n,uSun),0.)*1.08+.03);
  if(wet>0.){vec3 r_=reflect(-v,normalize(vec3((n2(vP.xz*3.+uT)-.5)*.02,1.,(n2(vP.xz*3.-uT)-.5)*.02)));float fr=.045+.955*pow(1.-max(v.y,0.),3.6),dw=smoothstep(1.,1.16,dp);vec3 pk=tsky(vec3(r_.x,abs(r_.y),r_.z));if(uLvK.z>0.)pk=lvMirror(normalize(vec3(dot(uLvR.xy,r_.xz),abs(r_.y)+.005,dot(uLvR.zw,r_.xz))),.35);
   // a puddle: straight down one sees the mud through it, brown and darker where it is deep; further off it mirrors the sky with its clouds; its rim runs out thin into the damp earth
   col=mix(col,col*mix(vec3(.92,.86,.80),vec3(.66,.58,.48),dw)*(1.-fr)+mix(pk,D(214.,224.,230.),.50)*fr*1.25,pud*mix(.55,1.,dw));col+=tsky(vec3(0.,.4,0.))*.05*(wet-pud)*fr;}}
 // broken stone: every stone its own face to the light
 if(m==9){vec2 q=vP.xz*7.5,i0=floor(q);float a=9.,b=9.;vec2 id=i0;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 k=i0+vec2(i,j);float d=length(q-k-vec2(h12(ivec2(k)+7),h12(ivec2(k)+19)));if(d<a){b=a;a=d;id=k;}else b=min(b,d);}
  float aa=smoothstep(1.1,.25,fwidth(q.x)+fwidth(q.y)),h=h12(ivec2(id)+3),h2=h12(ivec2(id)+13);vec3 sn=normalize(n+vec3(h-.5,0.,h2-.5)*1.5);vec3 s=mix(vec3(88.,84.,86.),vec3(172.,162.,150.),h)*mix(.42,1.,smoothstep(.02,.24,b-a));s=mix(s,vec3(120.,86.,62.),.35*step(.8,h2));c=mix(vec3(112.,106.,102.),s,aa);c*=.82+.36*fbm2(vP.xz*.5,3);
  float gr=smoothstep(.56,.74,fbm2(vP.xz*.7+9.,3)+.24*smoothstep(.96,.80,n.y)+.30*(n2(vP.xz*3.1+5.)-.5)+.42*smoothstep(1.45,2.25,abs(dot(vP.xz,normalize(uLD.xy))-uLD.z)));c=mix(c,mix(vec3(52.,86.,36.),vec3(120.,138.,62.),clamp(.6*n2(vP.xz*.9)+.55*n2(vP.xz*4.3)-.1+.2*(h-.5)*aa,0.,1.))*(.60+.55*n2(vP.xz*2.1+3.)),gr*.85);col=D(c.r,c.g,c.b)*(SKYL*(.66+.34*n.y)+SUNL*cl*max(dot(mix(n,sn,aa),uSun),0.)+.06);}
 // laid stone: courses, joints, moss, rain streaks
 if(m==10){vec2 q=abs(n.y)>.7?vP.xz:vec2(dot(vP.xz,normalize(vec2(-n.z,n.x))),vP.y);q*=vec2(1.05,2.0);float row=floor(q.y);q.x+=.5*mod(row,2.)+.3*h12(ivec2(int(row),5));vec2 id=floor(q),e=min(fract(q),1.-fract(q))/vec2(1.05,2.0);float j=smoothstep(.012,.05,min(e.x,e.y)),h=h12(ivec2(id)+11);c*=mix(.42,1.,j)*(.78+.40*h)*(.80+.40*fbm2(vP.xz*3.+vP.y*3.,3));c=mix(c,vec3(86.,116.,58.),smoothstep(.50,.74,fbm2(vP.xz*.9+vP.y*.8+4.,4))*.65);if(abs(n.y)<.7)c*=.72+.42*n2(vec2(q.x*2.6,vP.y*.22));else{float e_=abs(dot(vP.xz,uLD.xy)-uLD.z),g_=fbm2(vP.xz*2.3+7.,3);c=mix(c,vec3(96.,84.,62.)*(.7+.6*g_),.8*smoothstep(2.35,2.85,e_+1.1*(g_-.5)));c=mix(c,vec3(82.,112.,46.)*(.7+.6*g_),.9*smoothstep(2.6,2.95,e_+1.2*(g_-.5)));}/* soil and turf creep in from the rim */
  col=D(c.r,c.g,c.b)*(SKYL*(.66+.34*n.y)+SUNL*cl*max(dot(n,uSun),0.)+.06);}
 // the pond: small waves in gusts, the wooded slope and the sky upside down in it, brown ground where the eye looks steeply down
 if(m==6){float px=fwidth(vP.x)+fwidth(vP.z),w1=smoothstep(1.2,.25,px),w2=smoothstep(.30,.06,px),gu=smoothstep(.35,.70,n2(vP.xz*.16+uT*vec2(.10,.07)));vec2 q=vP.xz;
  vec2 wv=vec2(n2(q*1.3+uT*.55)-.5,n2(q*1.3+vec2(7.,3.)-uT*.5)-.5)*.06*w1+vec2(n2(q*5.1-uT*1.1)-.5,n2(q*5.1+vec2(3.,9.)+uT*1.2)-.5)*.10*w2;wv*=.35+1.1*gu;vec3 wn=normalize(vec3(wv.x,1.,wv.y)),r=reflect(-v,wn);r.y=abs(r.y);
  float el=degrees(asin(clamp(r.y,0.,1.))),az=atan(r.x,-r.z),top_=6.5+7.*n2(vec2(az*4.,1.))+1.6*n2(vec2(az*46.,4.));vec3 sk=mix(tsky(r),D(238.,242.,248.),.75*smoothstep(.48,.66,fbm2(vec2(az*3.2,el*.085)+5.,3))*smoothstep(top_,top_+7.,el));
  // the one flight: the living sky itself
  if(uLvK.z>0.)sk=mix(lvMirror(normalize(vec3(dot(uLvR.xy,r.xz),r.y+.005,dot(uLvR.zw,r.xz))),.35),D(150.,196.,226.),.10);
  vec3 hl=mix(D(34.,78.,66.),D(86.,138.,170.),smoothstep(1.,top_,el));col=mix(hl,sk,smoothstep(top_-.8,top_+1.2,el));col=mix(col,sk,.16*gu);
  float fr=.03+.97*pow(1.-max(dot(v,wn),0.),4.2);vec3 bed=mix(D(74.,82.,52.),D(40.,70.,58.),n2(q*.3))*(SKYL+SUNL*.35*cl);col=mix(bed,col,clamp(fr*1.15+.06,0.,1.));col+=vec3(2.,1.9,1.7)*pow(max(dot(r,uSun),0.),220.)*cl;}
 if(m==5){float t=fbm2(vP.xz*.045+vP.y*.11,4);col*=.55+.9*t;}
 if(m==3||m==4)col=vec3(2.6,.16,.08)*(.25+.75*smoothstep(-.35,.35,sin(uT*3.14+(m==3?0.:3.14))));
 oC=vec4(haze(col,vP),1.);oV=vec4(velOf(vP,vec3(0.)),ds,1.);}`,VS),
  blade:new Prog('tcrop',FS_TBLADE,VS_TBLADE.replace('(.0065+.004*iQ.z)','(.026+.016*iQ.z)*smoothstep(2.5,11.,distance(iP.xyz,uEye))').replace('float bl=min(','{float wv2=sin(dot(iP.xz,vec2(.21,.14))-uT*3.1+sin(iP.z*.07)*2.);bend+=vec2(.83,.55)*(.22+.34*wv2)*t*t;}float bl=min(')),
  shade:new Prog('tshade',`uniform vec3 uEye;in vec3 vP;in float vK;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;void main(){float k=.55*vK*(1.-smoothstep(120.,260.,length(vP-uEye)));oC=vec4(1.-k*vec3(1.,.95,.72),1.);oV=vec4(1.);}`,`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in float aK;uniform mat4 uVP;out vec3 vP;out float vK;void main(){vP=aP;vK=aK;gl_Position=uVP*vec4(aP,1.);}`),
  puff:new Prog('tpuff',G_NOISE+G_D+`uniform vec3 uEye,uSun;in vec2 vQ;in vec3 vP;in vec4 vI;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float r=length(vQ),n=fbm2(vQ*1.9+vI.y*17.+vec2(0.,vI.z),4),a=smoothstep(1.,.25,r+(n-.5)*.9)*vI.x*smoothstep(3.,11.,length(vP-uEye));if(a<.004)discard;
 float up=clamp(vQ.y*.75+.5+(n-.5)*1.6,0.,1.),mu=max(dot(normalize(vP-uEye),uSun),0.);
 float edge=smoothstep(.12,.45,vI.x);
 up=mix(up,.10+.28*smoothstep(.18,.31,up)+.30*smoothstep(.47,.59,up)+.28*smoothstep(.74,.84,up),.82*edge);
 vec3 c=mix(mix(D(104.,122.,162.),D(166.,180.,212.),smoothstep(.05,.45,up)),D(250.,250.,252.)*1.15,smoothstep(.35,.95,up));a=min(1.,a*(1.35+.28*edge));oC=vec4(c*a,a);oV=vec4(0.);}`,VS_PUFF)};
 // m: from the take-off's axes to those of the picture (none in world T); what leaves the chimney after the change thins out while the steam of world I takes over
 function steam(f,cam,m){const list=[];
  for(let e=floor(f/2)*2,k=0;k<130;k++,e-=2){const w=1-sstep(E,E+44,e),age=(f-e)/30,h=k=>hash1(e*.37+k);if(w<=0)continue;let p=M.pt(frameM(min(e,E)),CH);if(e>E)p=V.add(p,M.dir(frameM(E),[0,0,-(e-E)*16/30]));
   const q0=[p[0]+age*1.1+(h(1)-.5)*1.4*sqrt(age+.2),p[1]+.5+2.6*(1-Math.exp(-age*1.4))+.45*age+(h(2)-.5)*sqrt(age+.2),p[2]-age*.5+(h(3)-.5)*1.4*sqrt(age+.2)],q=m?M.pt(m,q0):q0;
   list.push([...q,.8+1.9*sqrt(age)+.35*age,.95*w*Math.exp(-age/5.5)*sstep(0,.12,age)*(1-sstep(110,129,k)),h(4),age*.25,0,Math.hypot(q[0]-cam.pos[0],q[1]-cam.pos[1],q[2]-cam.pos[2])]);}
  if(list.length)puffs(list);}
 function puffs(list){list.sort((a,b)=>b[8]-a[8]);const o=new Float32Array(list.length*8);list.forEach((l,i)=>{for(let k=0;k<8;k++)o[i*8+k]=l[k];});
  if(!puffBuf){const vao=gl.createVertexArray();gl.bindVertexArray(vao);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);for(const[loc,off]of[[1,0],[2,16]]){gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,4,gl.FLOAT,false,32,off);gl.vertexAttribDivisor(loc,1);}gl.bindVertexArray(null);puffBuf={vao,b};}
  gl.bindBuffer(gl.ARRAY_BUFFER,puffBuf.b);gl.bufferData(gl.ARRAY_BUFFER,o,gl.DYNAMIC_DRAW);gl.bindVertexArray(puffBuf.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,list.length);gl.bindVertexArray(null);}
 function train(f,c,pc){const S=SCENES.I,cc=toTrain(c,f),pp=toTrain(pc,f-.45),
   cr=q=>{const a=16*2208/30/.86-(Ox(q)-Ox(E))/.86;return[sin(a),cos(a)];};
  const base=ALP.base(f,f-.45,cc,pp);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,false);
  S.tn.use({...base,uTx:S.plate,uAl:S.al,uPr:S.pr,uCr:[...cr(f),...cr(f-.45)],uTr:iTr,uTq:iTr,uTon:ITON});S.train.draw();TRAINEND.draw();gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,true);
}
 return{BL,E,TH,frameM,toTrain,Ox,data,A,night:()=>({land:progs().land,leafy:LEAFY,shad:SHAD,FS:LINE.FS,VS}),/* line, lane, crossing and pond for 38zd_night_far.js */
  init(){if(!SCENES.I.ready){SCENES.I.init(QUAL);SCENES.I.ready=true;}progs();RIM.init();},
  // from the first picture on: the lane lies to her right behind the meadow, nothing comes only with the dust of the blast
  draw(f,c,pc,U){const g=progs(),L=g.land,lv=LIVESKY.uni('A',toTrain(c,f),LIVESKY.n());/* the pond mirrors the living sky */gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(true);
   g.p.use({...U,...lv,uLD:L.ld});gl.bindVertexArray(L.vao);gl.drawArrays(gl.TRIANGLES,0,L.n);gl.bindVertexArray(null);cows(f,data());GLADE.drawTrees(LEAFY,U);g.blade.use(U);for(const q of L.tuft)if(GLADE.seen(q,U))q.m.draw();GLADE.drawVerge(L.verge,U);GLADE.drawVerge(L.side,U);GLADE.drawVerge(L.sill,U);RIM.draw(U);
   gl.enable(gl.BLEND);gl.blendFunc(gl.DST_COLOR,gl.ZERO);gl.depthMask(false);g.shade.use(U);gl.bindVertexArray(SHAD.vao);gl.drawArrays(gl.TRIANGLES,0,SHAD.n);gl.bindVertexArray(null);gl.disable(gl.BLEND);gl.depthMask(true);
   if(f>BL||GLADE.seen({c:M.pt(frameM(f),[0,2,12]),r:32},U)){train(f,c,pc);const cc=toTrain(c,f);g.p.use({...U,...lv,uVP:cc.vp,uEye:cc.pos,uSun:V.norm(M.dir(M.invRigid(frameM(f)),U.uSun))});gl.bindVertexArray(L.bogie.vao);gl.drawArrays(gl.TRIANGLES,0,L.bogie.n);gl.bindVertexArray(null);}
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);SLOPEMIST.draw(f,c,U);/* cloud on the slopes: 38g_slope_mist.js */g.puff.use(U);mist(f,c);steam(f,c);gl.depthMask(true);gl.disable(gl.BLEND);},
  // nothing may stand on her way or on the line
  near(x,z){const d=data(),p=M.pt(Ai(),[x,0,z]);if(abs(p[2]-d.zT)<16)return true;for(let i=0;i<d.x.length;i+=3)if(Math.hypot(d.x[i]-p[0],d.z[i]-p[2])<24)return true;return false;},
  // world I: the same mountains round it, and the plume of the crossing drifting away behind
  after(f,cc,pc,b){if(!ALP.P.net)return;gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.CULL_FACE);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);SCENES.I.tr.use({...b,uWm:IMT.wm,uAt:SCENES.I.atlas,uTc:TCOL});{const v=b.uNr===1&&f>=CANOPY.fI(CANOPY.A);if(v)SCENES.I.tr.use({uDr:sstep(CANOPY.fI(CANOPY.A)+4,CANOPY.fI(CANOPY.A)+34,f)});(v?ALP.P.over:ALP.P.trees).draw();SCENES.I.tr.use({uDr:0});}gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);ALP.under(f,cc,pc);
   const t=f-2208;if(t>150)return;const g=progs(),m=M.mul(M.tr(0,0,t*16/30),M.invRigid(frameM(E)));
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);g.puff.use({uVP:cc.vp,uEye:cc.pos,uSun:b.uSunD});steam(E+t,cc,m);gl.depthMask(true);gl.disable(gl.BLEND);},
  // the light on her and the colour of the picture glide over to world I's before the change
  light(f,c,L){const w=sstep(7930,E,f);if(w<=0)return L;const R=frameM(f),d=a=>V.norm(M.dir(R,a)),o={uSun:d(ISUN),uSunC:[3.3,3.0,2.6],uSky:D(150,196,226),uHor:D(170,200,206),uGnd:D(80,116,108),uL2:d(V.norm([-.5,.4,.7])),uL2C:[.35,.42,.5],uEnvI:.35};
   // the fire in the cab, as in world I
   {const g=(f-5794)/30,q=M.pt(M.invRigid(R),M.pt(TAKEOFF.her(f),[0,.3,0])),e=V.sub([0,3.1,-2.6],q),k=exp(-max(V.len(e)-2.5,0)/5)*(.93+.07*sin(g*7.3)*sin(g*3.1));o.uL2=V.norm(V.mix(o.uL2,d(V.norm(e)),k));o.uL2C=V.mix(o.uL2C,[2.3,.95,.32],k);}
   const r={...L};for(const k in o)r[k]=between(L[k],o[k],w);r.uSun=V.norm(r.uSun);r.uL2=V.norm(r.uL2);return r;},
  where:f=>({train:M.pt(M.invRigid(frameM(f)),cam(f).pos),eye:cam(f).pos,ground:TAKEOFF.ground(cam(f).pos[0],cam(f).pos[2])})};})();
