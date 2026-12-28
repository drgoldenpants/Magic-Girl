// ---------- she comes out of the second hole over the farm (leg Z): SPELLBEND.out, called by drawRider in 68h_hole_out.js, and only there ----------
// First only threads of sparks run out of the dark middle and round it on a spiral, bent and stretched. The tip of the broom is ahead. As they reach her place they draw together to her shape, and from the head to the
// last straw she becomes firm: a front runs through her; ahead of it there are only sparks, on points of her own surface, at it the surface glows for a moment, behind it she is complete, in her own colours.
// Nothing of her is ever half transparent. All times are pictures of leg Z, F = picture of the film + 3155. The hole itself: HOLEX (39hb_hole_out.js): C its middle, N the side she comes out of, OUT and WHOLE the first and last picture.
const SPELLOUT=(()=>{
 const T={a:8976,thread:9014,head:9004,whole:9025},LEN=1.60,ALL=53,
 out=g=>{const u=clamp((g-T.a)/(T.thread-T.a));return 1-(1-u)**2.2;},   // 0 all of her in the hole .. 1 her own shape
 // where the front stands (0 head .. 1 last straw); BAND: how wide it glows
 BAND=.16,front=g=>mix(-BAND,1+BAND*.8,clamp((g-T.head)/(T.whole-T.head))),firm=(g,a)=>sstep(a-BAND*.1,a+BAND*.7,front(g));
 // the bending: a point of her at place a along the way (1 tip, 0 last straw) has the share u of the way still before it: u = 1 in the middle of the hole, 0 at its own place. Between them the way winds round the axis of the hole
 const GL_=`
uniform vec3 uOax;/* along her broom, ahead */uniform vec4 uHb[6];/* middle of the hole, how far out the spiral reaches | its axis, time that is left | her place, 0; the same half a picture before */
vec3 bend_(vec3 w,int k){float t=uHb[k+1].w;if(t<=0.)return w;vec3 C=uHb[k].xyz,N=uHb[k+1].xyz,h=uHb[k+2].xyz;float s=dot(w-h,uOax),a=clamp((s+.95)/1.9,0.,1.),q=clamp((t-17.*a)/36.,0.,1.);if(q<=0.)return w;
 float u=q*q*(3.-2.*q),v=1.-u,turn=6.6*u,c=cos(turn),n=sin(turn);vec3 d=w-h-uOax*s,x=normalize(cross(N,vec3(0.,1.,0.))),y=cross(N,x);
 d*=v*(.35+.65*v)+.012*u;d=d*c+cross(N,d)*n;return C+(h-C+uOax*s)*v+(x*cos(turn-2.2)+y*sin(turn-2.2))*uHb[k].w*6.75*u*v*v+d;}
vec4 holeB(vec4 w,int k){return vec4(bend_(w.xyz,k),1.);}
`;
 const OWN=`uniform mat4 uOinv;uniform vec3 uOhd;/* a point above her head */uniform vec4 uOut;/* the front, pictures since the first thread, sparks: share, size */
float oH(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float oN(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(oH(i),oH(i+vec3(1,0,0)),f.x),mix(oH(i+vec3(0,1,0)),oH(i+vec3(1,1,0)),f.x),f.y),mix(mix(oH(i+vec3(0,0,1)),oH(i+vec3(1,0,1)),f.x),mix(oH(i+vec3(0,1,1)),oH(i+vec3(1,1,1)),f.x),f.y),f.z);}
// place of a point of her on the way of the front
float oA(vec3 w){vec3 h=(uOinv*vec4(w,1.)).xyz;return length(h-uOhd)/${LEN.toFixed(2)}+.09*(oN(h*17.)-.5);}
`;
 // firm part: nothing ahead of the front, a glowing rim at it
 const firmV=s=>SPELLBEND.vs(s,GL_).replace('out vec3 vPb,','out vec3 vPu,vPb,').replace('vPb=vP;','vPu=vPb=vP;');
 const firmF=s=>{const v=/\bin\s+[^;]*\bvP\b/.test(s);s=SPELLBEND.fs(s,true);if(!/\bvPb\b/.test(s))return s;s='in vec3 vPu;'+OWN+s;const o=/layout\(location=0\)\s*out\s+vec4\s+(\w+)/.exec(s);
  return s.replace(/void main\(\s*\)/,'void main0_()')+`\nvoid main(){float a=oA(vPu)-uOut.x;if(a>0.)discard;main0_();float e=1.+a/${BAND.toFixed(2)};if(e>0.)${o?o[1]:'oC'}.rgb+=(vec3(1.,.50,.17)*e*e*e+vec3(1.,.80,.5)*pow(e,8.))*uOut.y;}`;};
 // sparks: the corners of all her surfaces as points
 const sparkV=(s,[...c])=>{const one=c.pop();s=SPELLBEND.vs(s,GL_);const i=s.lastIndexOf('void main(){'),m=s.slice(0,i).replace('void main0_(',OWN+'uniform vec4 uOut2;uniform vec3 uOeye;out vec4 vSp;out float vSo;\nvoid main0_(');return m+`void main(){main0_();gl_PointSize=0.;vSp=vec4(0.);vSo=0.;vec3 id=vec3(float(gl_VertexID)*.37+3.,float(gl_InstanceID)*.61+7.,float(gl_VertexID%97)+float(gl_InstanceID%89)*1.7);
 float h=oH(id),k=oH(id+11.3),l=oH(id+27.1);vec4 no=vec4(2.,2.,2.,1.);if(h>uOut.z*mix(.30,1.,smoothstep(.55,.95,uOut2.x))){gl_Position=no;return;}
 // d: how far ahead of the front; the sparks lie loosely round their point and draw together before the front is there, then they go out
 float d=oA(vP)-uOut.x,near=smoothstep(.55,.04,d),on=smoothstep(-.20,-.02,d)*uOut2.y;if(on<=0.){gl_Position=no;return;}
 vec3 r=vec3(k,l,oH(id+41.7))*2.-1.;float turn=uOut2.z*(.05+.05*k)+6.28*l;r+=.6*vec3(cos(turn),sin(turn*.8),sin(turn));/* corners that lie close together would all run at one spot of the thread, like a bead: they are strewn along it, and across it by a share of the distance */float so_=1.-smoothstep(.55,.97,uOut2.x),l2=oH(id+71.9)+oH(id+88.3)-1.;vec3 p=bend_(vP+r*(.20*(1.-near)*(.35+.65*k)+.012)+uOax*l2*1.3*so_,0);p+=normalize(uOeye-p)*.02;
 p+=r*length(p-uOeye)*.0085*so_*(.15+.85*l*l);vec4 c=uVPo*vec4(p,1.);if(c.w<.2){gl_Position=no;return;}gl_Position=c;float z=uOut.w/c.w*(.010+.016*k*k*k);/* as long as she is a thread they are soft and glow into one another; hard dots would stand there like a chain of beads */vSo=1.-smoothstep(.70,.97,uOut2.x);float fine_=step(.90,oH(id+101.7));/* most of them only a wide faint glow, one in ten a fine spark */z*=mix(1.,mix(3.6,.9,fine_),vSo);gl_PointSize=clamp(z,mix(2.,mix(9.,2.6,fine_),vSo),34.);float q=min(z/2.,1.);
 float gold=step(.88,oH(id+53.9));vSp=vec4(mix(vec3(${c.map(x=>x.toFixed(3))}),mix(vec3(1.,.42,.12),vec3(1.,.80,.50),l),gold)*(.45+2.2*k*k*k*k)*(.8+.2*sin(turn*7.)),on*q*q*smoothstep(.8,2.2,c.w)*mix(${one.toFixed(3)},.5,gold*.5));vSp.rgb*=uOut2.w;vSp=mix(vSp,vec4(mix(mix(vec3(1.,.40,.08),vec3(1.,.55,.18),l)*.42,vec3(1.,.70,.34)*(.7+1.6*k),fine_),vSp.w*mix(.009,.75*(.6+.4*sin(turn*7.+k*30.)),fine_)),/* their own colours come last: small dark parts of her stood as black dots in the gold */1.-smoothstep(.84,.99,uOut2.x));}`;};
 // a spark covers what is behind it instead of only adding its light: however many lie on one spot, it never gets brighter than their own colour, so it cannot burn out
 const sparkF=`in vec4 vSp;in float vSo;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;float e=1.-r;e=mix(min(1.,e*.7+e*e*e),e*e,vSo)*vSp.w;oC=vec4(vSp.rgb*e,e);oV=vec4(0.);}`;
 // the light of the sparks: the colour of the part they will be, and how much one of them covers
 // Spark colours follow the same material palette as the 3D flight.
 const tone=f=>f===FS_GDRESS||f===FS_RDRESS?[.05,.16,.85,.75]:f===FS_RBOW?[1.,.05,.04,.8]:f===FS_RSTRAW||f===FS_GSTRAW||f===FS_SEATSTRAW||f===FS_BIND?[1.,.50,.11,.6]:f===FS_GFACE||f===FS_RHEAD?[1.,.56,.38,.5]:f===FS_GBODY||f===FS_RBODY?[1.,.36,.07,.6]:f===FS_GLOCK||f===FS_RLOCK||f===FS_RSTR?[.42,.18,.09,.6]:[.10,.11,.26,.45];
 const make=(p,k)=>{const m=p.outs||(p.outs={});return m[k]!==undefined?m[k]:m[k]=(()=>{if(!p.u.uVPo||p.u.uHb)return null;/* never a twin of a twin */const[a,b]=gl.getAttachedShaders(p.p),v=gl.getShaderParameter(a,gl.SHADER_TYPE)===gl.VERTEX_SHADER?[a,b]:[b,a],[V_,F_]=v.map(s=>gl.getShaderSource(s));if(!/\bout\s+vec3\s+[^;]*\bvP\b/.test(V_))return null;
  return k?new Prog('outspark',sparkF,sparkV(V_,tone(F_.slice(FS_HEAD.length)))):new Prog('outfirm',firmF(F_.slice(FS_HEAD.length)),firmV(V_));})();};
 let made=0;
 // fn with every program of hers replaced by its twin k
 const as=(k,vals,fn)=>{const P=Prog.prototype,use=P.use,set=P.set;let cur=null,wait=false;P.use=function(v){const q=make(this,k);cur=q;wait=!q&&!!this.u.uVPo&&vals.uOut&&vals.uOut[0]<1.05;if(!q)return use.call(this,v);use.call(q,v);for(const n in vals)set.call(q,n,vals[n]);return q;};P.set=function(n,v){return set.call(this.outs&&this.outs[k]||this,n,v);};
  const G=['drawElements','drawElementsInstanced','drawArraysInstanced'],own=G.map(n=>{const f=gl[n];gl[n]=function(m,...a){if(k?cur&&!(n==='drawElements'&&a[0]<1500)/* the smallest part of her would lie as black dots among the sparks: she has it when she is firm */:!wait)f.call(gl,k?gl.POINTS:m,...a);};return n;});   // wait: small things without a twin (whiskers, light in the cat's eyes) come last
  try{fn();}finally{P.use=use;P.set=set;own.forEach(n=>delete gl[n]);}};
 const row=(m,t)=>[...HOLEX.C,HOLEX.WIND||3.6,...HOLEX.N,t,...M.pt(m,[0,0,0]),0];
 SPELLBEND.out=(dr,a,g)=>{const[it,cam]=a;if(g<T.a)return;if(g>=T.whole)return dr(...a);
  const t=g=>ALL*(1-out(g)),e=front(g),vals={uHb:new Float32Array([...row(it.m,t(g)),...row(it.pm||it.m,t(g-.5))]),uOinv:M.invRigid(it.m),uOax:V.norm(M.dir(it.m,[0,0,-1])),uOhd:M.pt(riderUpdate(it).hd,[0,1.04,.02]),uOeye:cam.pos,uOut:[e,.55,.045*clamp(cam.F*H*FGK*.7/V.len(V.sub(M.pt(it.m,[0,.2,0]),cam.pos))/110,.5,3),cam.F*H*FGK],uOut2:[out(g),sstep(T.a-1,T.a+6,g),g-T.a,mix(1.1,.5,out(g))]};
  if(e>0)as(0,vals,()=>dr(...a));
  gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);try{as(1,vals,()=>dr(...a));}finally{gl.depthMask(true);gl.disable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);}};
 // the first picture of her at the farm makes the twins of her programs: the player draws one while it gets ready, so nothing stands still later
 const dr=drawRider;drawRider=function(...a){const F=JOURNEY&&JLIGHT.k==='Z'&&a[0].kind==='rider2'&&typeof HOLEX!=='undefined'&&HOLEX.now||0;if(F&&F<T.whole)return dr(...a);
  if(!made&&JOURNEY&&JLIGHT.k==='Z'&&a[0].kind==='rider2'&&!(JX&&JX.peek)){made=1;const P=Prog.prototype,use=P.use;P.use=function(v){make(this,0);make(this,1);return use.call(this,v);};try{return dr(...a);}finally{P.use=use;}}return dr(...a);};
 return{T,out,firm};})();
