// ---------- the one flight: on the lane before the railway (V 375-425) and down at the cliff (V 1750-1800) the lifted head (HEADUP, 27zzz) is not enough: there the eye rises a little round her too, and looks at the same point ----------
// Only the eye does it. Her way, the lane, the train, the cliff and all that is reckoned from the way of the old eye stay as they were.
// At the cliff she is bent past level and the pack stands over her head from every height: there it goes round to her left as well.
// RISE: [first picture, up, still up, down again, degrees up, degrees to her left], pictures of the film
const HEADEYE={off:0,RISE:{T:[338,376,424,466,8,0],D:[1712,1748,1802,1842,8,13]},
 a(k,v){const[a,b,c,d]=this.RISE[k];return this.off||HEADUP.off||HEADUP.v==null||!JOURNEY&&!LAY.now||JX||v<=a||v>=d?0:glide5(a,b,v)*(1-glide5(c,d,v));},
 // turn round the point p (axes of the eye); a: how much of it, 0 to 1
 round(p,a,k){const[,,,,u,l]=this.RISE[k];return M.mul(M.tr(...p),M.mul(M.mul(M.ry(-rad(l)*a),M.rx(-rad(u)*a)),M.tr(-p[0],-p[1],-p[2])));},
 eye(c,A,near,far){const w=M.mul(c.w,A),p=V.add(c.pos,M.dir(c.w,[A[12],A[13],A[14]])),k=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;try{return Object.assign({},c,mkCam([...w.slice(0,12),0,0,0,1],p,c.F,near,far));}finally{[CAMX,CAMO,SWING]=k;}}};
// which picture of the film is being drawn
{let I=null;const film=n=>{if(!I){I=[];for(let m=0,e=TEMPO.length();m<e;m++)I.push([TEMPO.at(m),m]);I.sort((a,b)=>a[0]-b[0]);}let a=0,b=I.length-1;if(n<=I[0][0])return I[0][1];if(n>=I[b][0])return I[b][1];while(b-a>1){const c=a+b>>1;if(I[c][0]<=n)a=c;else b=c;}
  const[x,p]=I[a],[y,q]=I[b],t=(n-x)/(y-x||1);return abs(q-p)<1.5?p+(q-p)*t:t<.5?p:q;};
 const own=drawJourney;drawJourney=function(n,opt){const k=HEADUP.v;HEADUP.v=TEMPO.own?film(n):null;try{return own(n,opt);}finally{HEADUP.v=k;}};}
// the lane: the first two eyes a picture asks for are its own and that of the picture before; what else asks is planted along the way or keeps a table of it
{const T=TAKEOFF,S=SCENES.T,cam=T.cam,frame=S.frame,f0=7500;let n=0;
 S.frame=function(f,t){n=HEADEYE.a('T',f-f0)>0||HEADEYE.a('T',f-f0-.45)>0?2:0;try{return frame.call(this,f,t);}finally{n=0;}};
 T.cam=function(f){const c=cam.call(this,f);if(n<=0)return c;n--;const a=HEADEYE.a('T',f-f0);return a>0?HEADEYE.eye(c,HEADEYE.round(M.pt(M.invRigid(c.w),V.add(T.her(f).slice(12,15),[0,.25,0])),a,'T'),.05,60000):c;};}
// the cliff: she is placed in the axes of the eye there, so she is turned back by as much. (flyGlide asks SLALOM.her first)
{const D=SCENES.D,f0=-1264,camAt=D.camAt,her=SLALOM.her;let own=0;
 const at=f=>{if(!LAY.now||own)return null;const a=HEADEYE.a('D',f-f0);if(!(a>0))return null;own=1;try{const g=flyGlide(f);return HEADEYE.round([g[12],g[13]+.25,g[14]],a,'D');}finally{own=0;}};
 D.camAt=function(f){const c=camAt.call(this,f),A=at(f);return A?{env:HEADEYE.eye(c.env,A,.08,9e3),fg:HEADEYE.eye(c.fg,A)}:c;};
 SLALOM.her=function(f){const z=her.call(this,f),A=at(f);if(!A)return z;own=1;try{return M.mul(M.invRigid(A),flyGlide(f));}finally{own=0;}};}
