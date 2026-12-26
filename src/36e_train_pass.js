// ---------- beside the train and away from it, in the one flight only: pictures 575 to 760 ----------
// One line of flight for the end of world I and the beginning of world V (38l_canopy.js): from the top of the tender she comes down on the right side of the engine, flies along it and overtakes wheels and
// chimney; her distance to the rails grows with every picture. From there one long even curve to the right leads down into the valley to the treetops. The old way of the clip came back to the rails
// at 675-705 and then tore away. Before A0 and after B everything is as it was; places, speeds and turns are the same at both ends.
// n: picture of the flight. Land axes (metres, x right of the rails, y from the rail top, the train runs towards -z). Angles in degrees, to the right and up is +.
const TRAINPASS=(()=>{const A0=575,A=590,B=760,D=180/PI,nI=f=>f-1706,nV=f=>f-7499,C={A0,A,B,off:0};let T=null;
 C.old=fn=>{C.off++;try{return fn();}finally{C.off--;}};
 // smooth curve through keys [n,value] with the slopes m0, m1 at its ends (second derivative without steps)
 const curve=(K,m0,m1)=>{const k=K.length,x=K.map(q=>q[0]),y=K.map(q=>q[1]),h=x.slice(1).map((v,i)=>v-x[i]),a=[],b=[],c=[],r=[];
  for(let i=0;i<k;i++){const e=i?h[i-1]:0,g=i<k-1?h[i]:0,s0=i?(y[i]-y[i-1])/e:m0,s1=i<k-1?(y[i+1]-y[i])/g:m1;a.push(e);b.push(2*(e+g));c.push(g);r.push(6*(s1-s0));}
  for(let i=1;i<k;i++){const w=a[i]/b[i-1];b[i]-=w*c[i-1];r[i]-=w*r[i-1];}const m=Array(k);m[k-1]=r[k-1]/b[k-1];for(let i=k-2;i>=0;i--)m[i]=(r[i]-c[i]*m[i+1])/b[i];
  return q=>{let j=0;while(j<k-2&&q>x[j+1])j++;const H=h[j],u=x[j+1]-q,v=q-x[j];return(m[j]*u**3+m[j+1]*v**3)/(6*H)+(y[j]/H-m[j]*H/6)*u+(y[j+1]/H-m[j+1]*H/6)*v;};};
 const ypr=w=>[Math.atan2(-w[8],w[10])*D,Math.asin(clamp(-w[9],-1,1))*D,-Math.atan2(w[1],w[5])*D],rot=(y,p,r)=>M.mul(M.ry(-rad(y)),M.mul(M.rx(rad(p)),M.rz(-rad(r))));
 // the way as it was: her place, the lie of the broom, the turn of the eye, her place in the picture. v: world V's part of it (38l_canopy.js: track)
 const was=n=>C.old(()=>{const keep=[SWING,JOURNEY,JX,CAMX,CAMO];JX=CAMX=CAMO=null;JOURNEY=1;let w,m;
  if(n<701){const f=min(n+1706,2407-.01);SWING=swingOf('I',f);const c=SCENES.I.cam(f);w=c.w.slice();w[14]-=iShift(f);m=poseM(riderPose(f));}else{SWING=null;w=CANOPY.cam(n+7499).w.slice();m=SCENES.V.her(n+7499);}
  [SWING,JOURNEY,JX,CAMX,CAMO]=keep;const p=M.pt(w,[m[12],m[13],m[14]]),h=ypr(M.mul(w,m)),z=-m[14];return[...p,...h,...ypr(w),m[12]/z,m[13]/z,Math.log(z)];});
 const make=()=>{const s0=[A0-1,A0,A0+1].map(was),p0=[A-1,A,A+1,A+2].map(was),e=[B-2,B-1,B,B+1].map(was),X0=[],
  // way of one picture in x, and against z; k: what is still missing at the end is added where the weights of the keys say so
  go=(i,g,K,W)=>{const v=(a,j)=>(a[j+1][i]-a[j][i])*g,a=v(p0,1),b=v(e,1),ma=v(p0,2)-v(p0,1),mb=(v(e,2)-v(e,0))/2,want=(e[2][i]-p0[1][i])*g,
    f=k=>{const q=curve([[A,a-ma/2],...K.map((r,j)=>[r[0],r[1]+W[j]*k]),[B,b+mb/2]],ma,mb),o=[0];for(let n=A;n<B;n++)o.push(o[n-A]+q(n+.5));return o;},
    u=f(0),w=f(1),k=(want-u[B-A])/(w[B-A]-u[B-A]);return f(k).map(s=>p0[1][i]+g*s);};
  const x=go(0,1,[[612,.155],[632,.082],[652,.056],[672,.075],[692,.165],[712,.36],[735,.76]],[0,0,0,.05,.35,.9,1]),z=go(2,-1,[[608,.735],[630,.80],[660,.815],[700,.80],[735,.80]],[0,.7,1,1,1]);
  const L=(i,K,a=s0)=>{const S0=a===s0?A0:A,m=(a[2][i]-a[0][i])/2;return curve([[S0,a[1][i]],...K,[B,e[2][i]]],m,(e[3][i]-e[1][i])/2);};
  const px=v=>(v-.5)*2*ASP/IF,py=v=>(.5-v)*2/IF;
  return{x,z,y:L(1,[[612,5.35],[632,4.75],[655,4.35],[680,4.0],[700,2.5],[715,-1.3],[730,-8.3],[745,-15.6],[753,-18.05]],p0),
   yaw:L(3,[[590,11],[602,13],[617,9.8],[635,6],[655,4.4],[675,5.2],[695,9.6],[715,20.5],[735,39.5],[749,51.5]]),pit:L(4,[[590,4],[605,-2],[625,-4],[660,-3],[690,-4.5],[712,-13],[728,-18],[743,-13]]),rol:L(5,[[590,24],[605,14],[620,7],[638,3],[655,2],[675,5],[695,11.5],[715,21],[735,29],[749,31]]),
   cy:L(6,[[590,2],[610,-1.5],[635,-5.6],[660,-8],[680,-6.6],[700,2],[718,16],[735,35],[749,50.5]]),cp:L(7,[[592,-19],[612,-15],[635,-12.6],[670,-12],[695,-13.5],[715,-17.5],[731,-18.8],[746,-14.5]]),cr:L(8,[[590,5],[610,1.5],[640,0],[665,.6],[690,4],[712,8.6],[730,9.6],[746,6.2]]),
   sx:L(9,[[592,px(.54)],[640,px(.535)],[690,px(.525)],[725,px(.485)]]),sy:L(10,[[592,py(.53)],[614,py(.58)],[640,py(.61)],[682,py(.61)],[718,py(.575)]]),d:L(11,[[600,Math.log(2.70)],[640,Math.log(2.72)],[680,Math.log(2.86)],[710,Math.log(3.18)],[735,Math.log(3.52)]])};};
 const t=()=>{if(!T){CANOPY.track();T||=make();}return T;};   // the track first: it lays the line itself and must be read as it was before that
 // her place in the land; between whole pictures along the smooth curve
 const cub=(L,n)=>{const u=clamp(n-A,0,B-A),i=min(floor(u),B-A-1),q=u-i,g=j=>j<0?2*L[0]-L[1]:j>B-A?2*L[B-A]-L[B-A-1]:L[j],a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);return b+.5*q*(c-a+q*(2*a-5*b+4*c-d+q*(3*(b-c)+d-a)));};
 const her=n=>{if(n<A){const i=floor(n),a=was(i),b=was(i+1);return[0,1,2].map(k=>mix(a[k],b[k],n-i));}const q=t();return[cub(q.x,n),q.y(n),cub(q.z,n)];};
 const turn=n=>{const q=t();return rot(q.cy(n),q.cp(n),q.cr(n));},rel=n=>{const q=t(),z=exp(q.d(n)),m=M.mul(M.invRigid(turn(n)),rot(q.yaw(n),q.pit(n),q.rol(n)));m[12]=q.sx(n)*z;m[13]=q.sy(n)*z;m[14]=-z;return m;};
 const eye=n=>{const m=rel(n);return V.sub(her(n),M.dir(turn(n),[m[12],m[13],m[14]]));};
 const on=n=>!C.off&&n>=A0&&n<B;Object.assign(C,{curve,her,rel,eye,turn,was,on,at:t,I:f=>on(nI(f))&&f<2407.5,V:f=>on(nV(f))});
 // world V: the first pictures of the eye's way are laid on this line (called at the end of CANOPY.track)
 const way=n=>{const a=her(n-.5),b=her(n+.5),d=V.sub(b,a);return[Math.atan2(d[0],-d[2])*D,Math.hypot(d[0],d[2])];};
 C.lay=P=>{t();const F=CANOPY.A,hd=P.hd,sp=P.sp,H=[];for(let n=700;n<=B;n++)H.push(way(min(n,B-.5)));
  for(let n=701;n<B;n++){const i=n-701,p=eye(n),q=T;P.X[i]=[p[0],p[2]];P.Y[i]=p[1];P.yaw[i]=q.cy(n);P.pit[i]=q.cp(n);P.rol[i]=-q.cr(n);}
  const mine=(f,k)=>{const u=clamp(nV(f)-700,0,B-701),i=u|0;return mix(H[i][k],H[i+1][k],u-i);},w=f=>sstep(F+42,F+59,f);P.hd=f=>f>=F+59?hd(f):mix(mine(f,0),hd(f),w(f));P.sp=f=>f>=F+59?sp(f):mix(mine(f,1),sp(f),w(f));};
 // world I: eye and she
 {const S=SCENES.I,cam=S.cam;S.cam=function(f){if(!(JOURNEY||JX)||!C.I(f))return cam.call(this,f);const n=nI(f),p=eye(n);p[2]+=iShift(f);const k=SWING;SWING=null;try{return mkCam(turn(n),p,IF,.15,4200);}finally{SWING=k;}};
  const init=S.init;S.init=function(q){return C.old(()=>init.call(this,q));};   // the mist of the valley was measured with the cameras of the clip
  const own=riderPose;riderPose=function(f){const q=own(f);if(!(JOURNEY||JX)||q.k!=='I'||!C.I(f))return q;const m=rel(nI(f)),b=buffet(f),w=-sstep(672,699,nI(f));   // the trembling of world I (60_main.js: flyPose) dies away before world V, which has none
   return{...q,p:V.mad([m[12],m[13],m[14]],b.p,w),ypr:V.mad([Math.atan2(m[8],m[10]),Math.asin(clamp(-m[9],-1,1)),Math.atan2(m[1],m[5])],b.r,w)};};}
 return C;})();
