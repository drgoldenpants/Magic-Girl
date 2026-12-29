// ---------- the one flight, above the clouds, after her roll (V 2878-3016): the eye swings round to her right side, looks at her from there for a while and swings back behind her (wish of the owner) ----------
// Only the eye does it, as in 68ld_dive_head.js: her way, the clouds and the sea stay what they are, everything is reckoned from the old eye and the new one comes in when a thing is drawn.
// It turns round the upright through her, so the horizon keeps its lean, and goes a little farther off, because from the side the broom is as long as the picture is wide.
// T: it sets out, is beside her, still beside her, is back, in pictures of the film (the way over the clouds has a clock of its own that runs unevenly here)
const SIDEEYE={off:0,T:[2874,2928,2962,3018],TURN:94,FAR:1.15,LOW:.10,HEAD:.9,in_:0,
 v:n=>HEADUP.v+clamp(n-JNOW,-1,1),
 on(n){return!this.off&&JOURNEY&&n!=null&&JNOW!=null&&HEADUP.v!=null&&!(JX&&JX.peek)&&this.v(n)>this.T[0]&&this.v(n)<this.T[3];},
 // slow away and slow into place; no corner in speed or in what changes it
 k(n){n=this.v(n);const T=this.T,s=u=>{u=clamp(u);return u*u*u*(10+u*(-15+6*u));};return s((n-T[0])/(T[1]-T[0]))*s((T[3]-n)/(T[3]-T[2]));},
 about(u,a){const c=cos(a),s=sin(a),t=1-c,[x,y,z]=u;return[t*x*x+c,t*x*y+s*z,t*x*z-s*y,0,t*x*y-s*z,t*y*y+c,t*y*z+s*x,0,t*x*z+s*y,t*y*z-s*x,t*z*z+c,0,0,0,0,1];},
 // the turn in the axes of the eye c, round the point p (null: far off, only the turn counts)
 A(c,p,n){const k=this.k(n),R=this.about(V.norm(M.dir(M.invRigid(c.w),[0,1,0])),rad(this.TURN)*k);return p?M.mul(M.tr(...p),M.mul(R,M.tr(-p[0],-p[1]-this.LOW*k,-p[2]+this.FAR*k))):R;},
 eye(c,p,n,near,far){if(!this.on(n)||this.k(n)<=0)return c;const w=M.mul(c.w,this.A(c,p,n)),keep=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;try{return Object.assign({},c,mkCam([...w.slice(0,12),0,0,0,1],p?[w[12],w[13],w[14]]:c.pos,c.F,near,far));}finally{[CAMX,CAMO,SWING]=keep;}}};
{const D=SIDEEYE,cam=HIGH.cam;HIGH.cam=function(c,n){const r=cam.call(this,c,n);return D.in_&&D.on(n)?D.eye(r,null,n,.02,400):r;};
 const own=HIGH.draw;HIGH.draw=function(...a){D.in_++;try{return own.apply(this,a);}finally{D.in_--;}};
 const draw=drawObjects;drawObjects=function(items,c,p,...r){const n=JNOW,it=items[0];if(!D.on(n)||items.length!==1||it.kind!=='rider2'||it.land||it.takeoff)return draw(items,c,p,...r);
  const at=(c,m)=>M.pt(M.mul(M.invRigid(c.w),m),[0,.30,.10]);return draw(items,D.eye(c,at(c,it.m),n,.05,2e5),D.eye(p,at(p,it.pm||it.m),n-.36,.05,2e5),...r);};
 // from the side she is seen looking ahead along her way, not over her shoulder
 const up=riderUpdate;riderUpdate=function(it){const n=JNOW;if(it.kind==='rider2'&&D.on(n)&&!it.land&&!it.takeoff&&!it.sidep){it.sidep=1;const f=(P,n)=>{const k=D.HEAD*D.k(n);return{...P,hyaw:(P.hyaw||0)*(1-k),hroll:(P.hroll||0)*(1-.5*k)};};it.P0=f(it.P0||it.P,n-.5);it.P=f(it.P,n);}return up(it);};}
