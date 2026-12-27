// ---------- one girl: at a change of scene both worlds draw the very same girl, cat and broom ----------
// Pose and place glide in stage.js already; but the film corrects bow, hair, skirt, straw and cat once more after that, by its own clock, and those differed between the two worlds: two of her lay over each other.
// Here everything of her is worked out for the older and for the younger world, finished as the film finishes it, and what is drawn lies between the two (w: 0 older, 1 younger). As both worlds draw the same shape, mixing their pictures of her only mixes the light on her.
const ONE={
 lerp(a,b,w){if(a==null||b==null||a===b)return a??b;if(typeof a==='number')return a+(b-a)*w;if(ArrayBuffer.isView(a)){if(a.length!==b.length)return w<.5?a:b;const o=a.slice();for(let i=0;i<o.length;i++)o[i]+=(b[i]-a[i])*w;return o;}if(Array.isArray(a))return a.map((v,i)=>ONE.lerp(v,b[i],w));if(typeof a==='object'&&a.constructor===Object){const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)]))o[k]=ONE.lerp(a[k],b[k],w);return o;}return w<.5?a:b;},
 to(m,s){const d=new Float32Array(s.length);for(let i=0;i<s.length;i+=3)for(let c=0;c<3;c++)d[i+c]=m[c]*s[i]+m[4+c]*s[i+1]+m[8+c]*s[i+2]+m[12+c];return d;},
 // everything of her as it stands after the film has worked it out; bow and hair in the space of her head
 take(it,R){const s=q=>q?{P:q.P.slice(),Q:q.Q.slice()}:null,h=M.invRigid(R.hd),h0=M.invRigid(M.mul(R.hdq,R.hd)),c=R.catOn?R.cat:null;return{rel:M.mul(M.invRigid(it.cam.w),it.m),F:it.cam.F,P:it.P,P0:it.P0||it.P,broom:it.broom,t:it.t||0,race:it.race||0,free:it.free||0,
  dress:s(R.dress.sh),lining:s(LINING.sh),bow:{P:this.to(h,R.bow.sh.P),Q:this.to(h0,R.bow.sh.Q)},hair:R.gT.slice(),cat:c&&{...s(c.sh),s:c.s},bl:R.bl&&{...R.bl},bk:R.bk.slice()};},
 // she between a (older world) and b (younger one), before the eye of the world that is being drawn
 put(f,it,a,b,w){const R=RID,L=(k)=>this.lerp(a[k],b[k],w),F=Math.exp(mix(Math.log(a.F),Math.log(b.F),w)),m=placesBetween(a,b,w,F),z=it.cam.F/F,mz=m.map((v,i)=>i%4===2?v*z:v);
  it.m=M.mul(it.cam.w,mz);it.pm=M.mul((it.pcam||it.cam).w,mz);it.mr=M.mul(it.cam.w,m);it.P=posesBetween(a.P,b.P,w);it.P0=posesBetween(a.P0,b.P0,w);it.broom=between(a.broom,b.broom,w);it.t=w<.5?a.t:b.t;it.race=L('race');it.free=L('free');it.lit=null;
  const bl=a.bl&&b.bl?{...L('bl'),uHT:(w<.5?a:b).bl.uHT}:null,u=STRAWLIFE.uniforms;if(bl)STRAWLIFE.uniforms=()=>bl;R.at=null;try{f(it);}finally{STRAWLIFE.uniforms=u;}
  const lay=(sh,q,...e)=>{if(sh&&q&&q.P.length===sh.P.length){sh.P.set(q.P);sh.Q.set(q.Q);sh.finish(...e);}};lay(R.dress.sh,L('dress'),.75,.45);lay(LINING.sh,L('lining'),.75,0);
  const bow=L('bow'),H=R.hd;lay(R.bow.sh,{P:this.to(H,bow.P),Q:this.to(M.mul(R.hdq,H),bow.Q)},1.2);
  const g=this.to(H,L('hair')),d=R.gd;for(let i=0,j=0;i<g.length;i+=3,j+=4){d[j]=g[i];d[j+1]=g[i+1];d[j+2]=g[i+2];}gl.bindTexture(gl.TEXTURE_2D,R.gtx);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,15,R.ng,gl.RGBA,gl.FLOAT,d);
  if(R.catOn&&a.cat&&b.cat){const mid=P=>{const o=[0,0,0],n=P.length/3;for(let i=0;i<P.length;i++)o[i%3]+=P[i]/n;return o;},leap=V.len(V.sub(mid(a.cat.P),mid(b.cat.P)))>.3,u=leap?sstep(.2,.8,w):w,c={P:this.lerp(a.cat.P,b.cat.P,u),Q:this.lerp(a.cat.Q,b.cat.Q,u)};
   if(leap){/* it sits behind her in the one world and before her in the other: it leaps past her side, not through her: stretched, first with its nose up, then down */const h=sin(PI*u),t=.6*sin(TAU*u),C=cos(t),S=sin(t);
    for(const X of[c.P,c.Q]){const o=mid(X);for(let i=0;i<X.length;i+=3){const y=(X[i+1]-o[1])*(1-.18*h),z=(X[i+2]-o[2])*(1+.30*h);X[i]+=.38*h;X[i+1]=o[1]+y*C-z*S+.30*h;X[i+2]=o[2]+z*C+y*S;}}}
   lay(R.cat.sh,c,1);R.cat.s=this.lerp(a.cat.s,b.cat.s,u);}R.bk=L('bk');
  // the light that her own body keeps from her: worked out again for this shape
  const s=RAMB.s;gl.bindFramebuffer(gl.FRAMEBUFFER,R.atl.fb);gl.viewport(0,0,s*8,s*4);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);riderDepth(it,null,R.am);gl.disable(gl.POLYGON_OFFSET_FILL);return R;}};
