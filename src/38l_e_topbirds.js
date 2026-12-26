// ---------- birds over the treetops (scene V, only in the one flight): pigeons that burst out of the crowns before her and veer off to both sides ----------
// They sit hidden inside real crowns, so nothing pops up; for a moment the rush of air carries them along beside and before her, then they tip away over the tops and fall behind. Shape, wings and program are those of BIRDS (34f_birds.js). A pure function of f.
const TOPBIRDS=(()=>{
 // at: picture (V) in which she passes the crowns they sit in, d: metres to the side (right +), n: how many, stay: how long they keep up with her (pictures)
 const FLOCKS=[{at:8250,d:[-13,-1],n:9,seed:3,stay:30},{at:8254,d:[1,13],n:8,seed:8,stay:27}],SPAN=.80,DT=1/30;let L_=null;
 const list=()=>{if(L_)return L_;const t=CANOPY.track(),o=[];for(const F of FLOCKS){
   const i=F.at-CANOPY.A,a=t.X[max(i-6,0)],b=t.X[min(i+6,t.N)],h=Math.hypot(b[0]-a[0],b[1]-a[1]),g=[(b[0]-a[0])/h,(b[1]-a[1])/h],s=[-g[1],g[0]],p=t.X[i],ey=CANOPY.eye(F.at)[1];
   const T=CANOPY.wood().list.map(q=>{const x=q[0]-p[0],z=q[2]-p[1];return{q,l:x*s[0]+z*s[1],u:x*g[0]+z*g[1]};}).filter(e=>e.l>F.d[0]&&e.l<F.d[1]&&abs(e.u)<14&&e.q[3]>7).sort((x,y)=>(y.q[1]+y.q[3])-(x.q[1]+x.q[3])).slice(0,7);
   if(!T.length)continue;const sd=F.d[0]+F.d[1]>0?1:-1;
   for(let k=0;k<F.n;k++){const r=j=>hash3(k*7.31+F.seed,F.seed*3.13+j*5.7,j*2.9+1.3),e=T[k%T.length],q=e.q,c=r(1)*TAU;
    o.push({p:[q[0]+cos(c)*.4,min(q[1]+q[3]*(.80+.08*r(2)),ey-1.5),q[2]+sin(c)*.4],sd,t0:F.at-34+9*r(3)+e.u*.3,x:sd*(2.3+4.6*r(4)),y:-.7+3.6*r(5),z:6.5+7*r(6),st:F.stay*(.8+.4*r(7)),k:k+F.seed,ph:r(8),s:SPAN*(.9+.2*r(9))});}}
  return L_=o;};
 // her place at picture f and the axes of her way there (right, ahead), softened over a few pictures
 const her=f=>{const e=CANOPY.eye(f),h=rad(CANOPY.track().hd(f));return{e,r:[cos(h),sin(h)],a:[sin(h),-cos(h)]};};
 // a place beside her way: x right, y up, z ahead
 const slot=(b,f)=>{const H=her(f),T=(f-b.t0)*DT,u=max(0,(f-b.t0-34-b.st)*DT),x=b.x+.35*sin(f*.07+b.k)+b.sd*(2.6*u+3.4*u*u),y=b.y+.28*sin(f*.10+b.k*1.7)+2.0*u+1.5*u*u,z=b.z-2.2*max(0,T-1.1)+.4*sin(f*.05+b.k*2.3)-11*u*u;return[H.e[0]+H.r[0]*x+H.a[0]*z,H.e[1]+y,H.e[2]+H.r[1]*x+H.a[1]*z];};
 const at=(b,f)=>{const T=f-b.t0;if(T<=0)return b.p;const s=slot(b,f),k=sstep(0,40,T),e=k*k*(1.6-.6*k),l=1.7*sstep(0,12,T)*(1-e);return[mix(b.p[0],s[0],e),mix(b.p[1],s[1],e)+l,mix(b.p[2],s[2],e)];};
 const beat=(b,f)=>{const T=(f-b.t0)*DT,a=mix(1,.35+.65*sstep(.3,.6,.5+.5*sin(T*2.3+b.k*1.9)),sstep(1.1,2,T)),p=TAU*(T*5.6+b.ph);return[.20+a*.72*sin(p),-.14+a*(.36*sin(p-1.1)-.2*max(0,cos(p)))];};
 return{list,at,
  // f, f0: picture now and when the shutter opened; vp: the camera now and then, shifted by s and s0 along z
  draw(f,f0,vp,vp0,eye,s,s0,see){if(f<8200||f>8340)return;const o=[];for(const b of list()){if(f<b.t0-1)continue;const p=at(b,f);if(!see(p,b.s))continue;const q=at(b,f0),a=at(b,f-1.5),c=at(b,f+1.5),d=V.sub(c,a),e=at(b,f+4.5),yaw=Math.atan2(-d[0],-d[2]),y2=Math.atan2(-(e[0]-p[0]),-(e[2]-p[2])),dh=Math.atan2(sin(y2-yaw),cos(y2-yaw)),h=Math.hypot(d[0],d[2]),B=beat(b,f);
    o.push(p[0],p[1],p[2]+s,b.s,yaw,clamp(Math.atan2(d[1],max(h,.05)),-.5,.9),clamp(dh*4,-.7,.7)-b.sd*.10,.05,...B,.3*sin(f*.11+b.k),0,p[0]-q[0],p[1]-q[1],p[2]-q[2]+s-s0,beat(b,f0)[0]);}
   if(!o.length)return;BIRDS.init();const g=gl,m=BIRDS.gpu.gull;BIRDS.prog.use({uVP:vp,uPVP:vp0,uEye:eye,uFogC:D3(116,172,186),uFogL:D3(116,172,186),uFogD:.0035,uSun:ISUN,uSunC:[.92,.84,.72],uSky:[.33,.41,.50],uSea:[.10,.16,.10],uLen:.40});
   g.enable(g.DEPTH_TEST);g.depthMask(true);g.disable(g.BLEND);g.disable(g.CULL_FACE);g.bindVertexArray(m.a);g.bindBuffer(g.ARRAY_BUFFER,m.I);g.bufferData(g.ARRAY_BUFFER,new Float32Array(o),g.DYNAMIC_DRAW);g.drawElementsInstanced(g.TRIANGLES,m.n,g.UNSIGNED_SHORT,0,o.length/16);g.bindVertexArray(null);}};})();
