// ---------- the one flight, down through the cloud to the city (V 3380-3500): her head stands clear of the backpack ----------
// From straight behind the pack hides her head and looks like a face itself. So the eye goes round her a little, up and to her right, and looks at the same point of her; and she lifts her head and looks ahead along her way.
// Only the eye does it: her way, the cloud and the town stay what they are, so everything is reckoned from the old eye and the new one comes in when a thing is drawn (as SKIM.eye does it for her hand, 68lc: this file has to come after it).
// n: picture of the flight (JNOW); V 3380, 3420, 3460, 3500 are n 4177.4, 4210.6, 4249, 4289.
const DIVEH={off:0,UP:11,SIDE:13,LIFT:.36,NECK:.022,T:[4177.4,4211,4249,4289],
 // where she is before the old eye: right, up, back, in metres
 HER:[[4170,-.750,-.17,-1.775],[4177,-.795,-.183,-1.745],[4184,-.800,-.150,-1.755],[4190,-.620,-.030,-1.880],[4196,-.330,.020,-1.970],[4203,-.090,-.035,-1.998],[4210,0,-.048,-2.0],[4220,.030,-.022,-2.0],[4233,.030,-.002,-2.005],[4245,0,-.004,-2.040],[4255,-.024,-.036,-2.125],[4265,-.045,-.112,-2.255],[4275,-.040,-.186,-2.430],[4285,-.004,-.243,-2.610],[4293,.040,-.266,-2.716]],
 on(n){return!this.off&&JOURNEY&&n!=null&&!(JX&&JX.peek)&&n>this.T[0]&&n<this.T[3];},
 k(n){const T=this.T,g=u=>glide5(0,1,clamp(u)**.8);return g((n-T[0])/(T[1]-T[0]))*g((T[3]-n)/(T[3]-T[2]));},   // soon up, late gone: she is hidden from V 3398 on, and till far into the way out
 // between the two worlds (n 4264.5) her way bends before the eye by 20 degrees from one picture to the next, and the town began to run down the picture all at once: a small nod of the eye, as sharp as that bend, spreads it over 28 pictures
 bend(n){return 1.2*Math.max(0,1-abs(n-4264.5)/14)**2;},
 // the eye round her: c with its look and its place turned
 eye(c,n){if(!this.on(n)||c.dive)return c;const k=this.k(n);if(k<=0)return c;const p=SKIM.place(spline(this.HER,n),n)/* while her hand is in the cloud and on the way over: her own way, 39ed */,A=M.mul(M.tr(...p),M.mul(M.mul(M.ry(rad(this.SIDE)*k),M.rx(-rad(this.UP*k-this.bend(n)))),M.tr(-p[0],-p[1],-p[2]))),w=M.mul(c.w,A),keep=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;
  const q=mkCam([...w.slice(0,12),0,0,0,1],[w[12],w[13],w[14]],c.F,this.near,this.far);[CAMX,CAMO,SWING]=keep;return Object.assign({},c,q,{dive:1});},near:.05,far:2e5,
 look(P,n){const k=this.k(n);return k<=0?P:{...P,hpitch:(P.hpitch??P.lean*.62)+this.LIFT*k,neckY:(P.neckY??RIG.DEF.neckY)+this.NECK*k};}};
{const D=DIVEH,lens=(a,b,fn)=>{const o=[D.near,D.far];D.near=a;D.far=b;try{return fn();}finally{[D.near,D.far]=o;}};
 // sky, cloud, airliner: only the turn counts there, they are far off or as big as hills
 let in_=0;const cam=HIGH.cam;HIGH.cam=function(c,n){const r=cam.call(this,c,n);return in_&&D.on(n)?lens(.02,400,()=>{const q=D.eye({...r,pos:[0,0,0],w:[...r.w.slice(0,12),0,0,0,1],dive:0},n),k=[CAMX,CAMO,SWING];if(!q.dive)return r;CAMX=CAMO=SWING=null;const e=mkCam([...q.w.slice(0,12),0,0,0,1],[0,0,0],r.F,.02,400);[CAMX,CAMO,SWING]=k;return Object.assign({},r,e);}):r;};
 for(const O of[HIGH,PWAY]){const own=O.draw;O.draw=function(...a){in_++;try{return own.apply(this,a);}finally{in_--;}};}
 // the town, in the picture itself and in the water
 const E=SCENES.E,world=E.world,S=[1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1],back=c=>({w:M.mul(S,c.w),pos:[c.pos[0],-c.pos[1],c.pos[2]],F:c.F});
 E.world=function(f,c,p,pass,...r){const n=JNOW;if(!D.on(n)||pass!=='main'&&pass!=='mirror')return world.call(this,f,c,p,pass,...r);
  return lens(.12,9000,()=>{const t=pass==='main'?(q,m)=>D.eye(q,m):(q,m)=>this.mirror(D.eye(back(q),m));return world.call(this,f,t(c,n),t(p,n-.36),pass,...r);});};
 // she herself
 const eye=SKIM.eye,at=(c,n)=>SKIM.on(n)?eye(c,n):c,draw=drawObjects;drawObjects=function(items,c,p,...r){const n=JNOW;if(!D.on(n)||items.length!==1||items[0].kind!=='rider2'||items[0].land||items[0].takeoff)return draw(items,c,p,...r);
  SKIM.eye=(c,n)=>D.eye(eye(c,n),n);try{return SKIM.on(n)?draw(items,c,p,...r):draw(items,D.eye(c,n),D.eye(p,n-.36),...r);}finally{SKIM.eye=eye;}};
 const up=riderUpdate;riderUpdate=function(it){const n=JNOW;if(it.kind==='rider2'&&D.on(n)&&!it.land&&!it.takeoff&&!it.divep){it.divep=1;it.P=D.look(it.P,n);it.P0=D.look(it.P0||it.P,n-.5);}return up(it);};}
