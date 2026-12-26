// ---------- the cat of the one flight: it is the cat of the short film (28_cat.js: figure, head, eyes, coat, colours), driven by the life of 28g ----------
// Sitting, on the straw behind her and later on the stick before her hands, it is the very figure of the short film. For what a sitting figure cannot do (gallop, leap, blast, climb, getting off)
// the same head, collar and coat stand on the body with joints (27e); where one passes into the other, that body is laid onto the surface of the sitting figure, so nothing is ever exchanged.
// its shadow on the ground, soft discs
const VS_CATG=`#version 300 es
precision highp float;uniform mat4 uVPo;uniform vec4 uS[5];uniform vec3 uA[5],uB[5];out vec2 q;flat out float k;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;k=uS[gl_InstanceID].w;gl_Position=uVPo*vec4(uS[gl_InstanceID].xyz+uA[gl_InstanceID]*q.x+uB[gl_InstanceID]*q.y,1.);}`;
const FS_CATG=`in vec2 q;flat in float k;layout(location=0)out vec4 oC;void main(){float r=dot(q,q);if(r>1.)discard;oC=vec4(0.,0.,0.,k*(exp(-2.6*r)-.074)*(1.-smoothstep(.7,1.,r)));}`;
let CATR=(()=>{
 let force=null;   // for looking at it by itself: a figure, or a function that gives one
 const g5=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10);},hump=(a,b,c,d,x)=>g5(a,b,x)*(1-g5(c,d,x));
 const on=()=>!!force||!!(JOURNEY||JX||LAY.now);
 // the brush is drawn together and stretched (it.broom.br): which place of the loose brush (28_cat.js, catOnBrush) lies z metres behind her now, and where it ends
 const loose=(b,z)=>{const lq=(b.br[0]-.1)/.9,w=(z-.41)/.86;let t=w/lq;for(let i=0;i<4;i++){const e=exp(-10*max(t,0));t=max(0,t-(t*lq+.1*(1-lq)*(1-e)-w)/(lq+(1-lq)*e));}return .41+.86*t;},end=b=>brush(b,1.20).p[2];
 // the top of the straw itself at a place of the loose brush, as path() in 26_rider_gpu.js lays it: it flares out towards its end. Place, axes, radius
 const brush=(b,z)=>{const[len,rad,yaw,pit]=b.br,q=b.bq,bs=b.bs||BROOM0.bs,lq=(len-.1)/.9,cy=cos(yaw),sy=sin(yaw),cp=cos(pit),sp=sin(pit),
  R=t=>.91*(.040+.135*Math.pow(t,.85)+.02*sin(PI*t))*mix(1,rad*(1+q[3]*t),sstep(.12,.40,t)),
  at=(x,z,e)=>{const t=max(0,(z-.41)/.86),k=sstep(.08,.62,t)*t,py=(R(t)+e)*mix(1,bs[0],sstep(.10,.45,t))-.010*k*k+q[1]*k,d=.41+.86*(t*lq+.1*(1-lq)*(1-exp(-10*t)))-.46,o0=x*cy+d*sy,o2=d*cy-x*sy;return STRAWLIFE.seat([o0,py*cp+o2*sp,o2*cp-py*sp+.46],z);},
  p=at(0,z,0),x=V.norm(V.sub(at(.02,z,0),p)),w=V.sub(at(0,z+.05,0),at(0,z-.05,0)),zz=V.norm(V.mad(w,x,-V.dot(w,x)));return{p,x,y:V.cross(zz,x),z:zz,R:max(.045,R(max(0,(z-.41)/.86)))};};
 // the ground under a paw: top of the brush z metres behind her (rider space), or the stick
 const ground=(it,O,z,x,back)=>{const T=O[BONE.broom];if(!back)return M.pt(T,[x,RCAT.rod-.005-.4*abs(x),z]);const b=it.broom||BROOM0,q=brush(b,min(loose(b,z),1.27)),R=q.R,x1=clamp(x,-R*.95,R*.95);return M.pt(T,V.add(V.mad(q.p,q.x,x),V.mul(q.y,-(R-sqrt(R*R-x1*x1))*1.05)));};
 // the picture of the flight that is being drawn, half a picture earlier for the pose before
 const at=(it,f)=>(LAY.now?LAY.now.n:CATNOW)-(f===it.f?0:.5);

 // ---- the sitting figure from plain numbers, as Cat.state (28_cat.js) builds it. o: the neck, X Y Z right, up, back; up, fwd: upright and ahead for the head; c: channels of the movement, tl: the tail now and earlier
 const figure=(o,X,Y,Z,up,fwd,c,tl,t)=>{const k=RCAT.k,N=27,C=[],y0=-RCAT.foot*k,dy=.0142*k,st=1+c.sq-.15*c.cr,hy=clamp(c.hy,-2.4,2.4),tw=clamp(hy,-1.4,1.4)*.30,lz=c.lz-.30*c.cr;
  let p=V.mad(o,Y,y0);for(let i=0;i<N;i++){const y=y0+i*dy,g=sstep(y0*.9,.03,y),h=sstep(y0*.62,-.01,y),d=V.norm(V.mad(V.mad(Y,X,c.lx*g+.10*(c.sw||0)*g),Z,lz*g)),z0=V.norm(V.mad(Z,d,-V.dot(Z,d))),x0=V.cross(d,z0),z=V.mad(V.mul(z0,cos(tw*h)),x0,-sin(tw*h));C.push([p,d,z,V.cross(d,z)]);p=V.mad(p,d,dy*mix(1,st,sstep(0,4,i)));}
  const j=(RCAT.neck*k-y0)/dy,j0=min(N-2,floor(j)),hp=V.mix(C[j0][0],C[j0+1][0],j-j0),hu=V.norm(V.add(V.mul(up,.72),V.mul(C[j0][1],.55))),a=V.norm(V.sub(fwd,V.mul(hu,V.dot(fwd,hu)))),rt=V.cross(a,hu),
   e=c.hp,h=V.add(V.mul(a,cos(hy)),V.mul(rt,sin(hy))),F=V.add(V.mul(h,cos(e)),V.mul(hu,sin(e))),x1=V.norm(V.cross(F,hu)),y1=V.cross(x1,F),ro=c.hr||0,hx=V.add(V.mul(x1,cos(ro)),V.mul(y1,-sin(ro)));
  return{o,k,X,Y,Z,C,y0,dy,hp,H:[hx,V.cross(hx,F),V.mul(F,-1)],eR:c.eR,eL:c.eL,br:1+.014*sin(t*7.5),t,gz:[clamp(c.ex+.15*hy,-.8,.8),clamp(c.ey,-.7,.7)],bk:clamp(c.bl||0,0,1),pR:c.pR||0,pL:c.pL||0,arm:c.arm,sw:c.sw||0,aR:c.aR,aL:c.aL,puff:c.puff||1,pup:0,paw:null,mv:c,cut:0,tl};};
 // the same figure in another space
 const move=(s,m)=>{const q=v=>M.pt(m,v),d=v=>M.dir(m,v);return{...s,o:q(s.o),X:d(s.X),Y:d(s.Y),Z:d(s.Z),C:s.C.map(c=>[q(c[0]),d(c[1]),d(c[2]),d(c[3])]),hp:q(s.hp),H:s.H.map(d)};};
 // how it sits at picture n: on the straw so far back that pack and skirt stay clear of it, or on the stick as in the short film
 const SEATZ=.735;
 // tail and head stay within what the figure does in the short film: near the limit they go on ever more slowly
 const upto=(v,a,b)=>{const m=abs(v);return m<=a?v:Math.sign(v)*(a+(b-a)*Math.tanh((m-a)/(b-a)));};
 const sit=(cat,it,O,f,n=at(it,f))=>{const back=catBack(),c=CATL.acts(CATL.now(n),it,f,n),T=O[BONE.broom],b=it.broom||BROOM0,k=RCAT.k,m=it.m,q=back?brush(b,min(1.27,loose(b,SEATZ))):null,ax=(v,w)=>V.norm(M.dir(T,q?v:w)),
   o=M.pt(T,q?V.mad(q.p,q.y,RCAT.foot*k-.006):[0,RCAT.rod-.005+RCAT.foot*k,catZ(it.P)]),t=n/FPS,X=ax(q&&q.x,[1,0,0]),Y=ax(q&&q.y,[0,1,0]),Z=ax(q&&q.z,[0,0,1]);
  const s=figure(o,X,Y,Z,V.norm([m[1],m[5],m[9]]),[0,0,-1],{...c,hy:upto(c.hy,1.1,1.7+(c.far||0)),hp:upto(c.hp,.50,.80),cr:clamp(c.cr,0,1.08),lx:c.lx+.12*(c.cy||0)},[0,1,2,3].map(i=>{const q=CATL.tailAt(n-3.5*i);return[upto(q[0],.30,.75),upto(q[1],.10,.30)];}),t);
  // a paw that reaches out: the leg of its own of 28_cat.js, from the shoulder
  const sh=g=>V.add(V.mad(o,Y,-.100*k),V.add(V.mul(X,g*.020*k),V.mul(Z,-.024*k))),re=back&&n<180?hump(136,153,155,174,n):0;
  if(c.paw&&c.paw.s>.001)s.paw=c.paw;else if(c.reach&&c.reach[1]>.001)s.paw={g:c.reach[0]>0?1:-1,s:c.reach[1],to:V.mad(sh(c.reach[0]>0?1:-1),V.norm(c.reach[2]),.155*k)};
  else if(re>.001)s.paw={g:-1,s:re,to:V.add(sh(-1),lin(X,Y,Z,-.085-.02*sin(n*.5),.085+.012*sin(n*.7),-.10))};
  s.bw=back?clamp(c.bw||0,0,1):0;return s;};
 const lin=(a,b,c,x,y,z)=>[0,1,2].map(i=>a[i]*x+b[i]*y+c[i]*z);
 // the blast of the start: it is torn long over the straw, holds on with its fore paws, the hind legs fly behind it
 const blast=(s,n)=>{const p=CATL.whole(TAKECAT.joints(s)),w=s.bw;if(w<=0)return p;const{X,Y,Z}=s,S=V.add(p.S,lin(X,Y,Z,0,-.045,.01)),H=V.add(S,lin(X,Y,Z,0,.012,.165)),fl=i=>lin(X,Y,Z,(i%2?1:-1)*.045+.012*sin(n*.55+i*2),-.012+.018*sin((n*.55+i*2)*1.2+1),.150),q={...p,H,S,f:V.mul(Z,-1),u:Y,r:X,h:{...p.h,o:V.add(p.h.o,lin(X,Y,Z,0,-.040,.006)),C:V.add(p.h.C,lin(X,Y,Z,0,-.040,.006))},
   paws:p.paws.map((v,i)=>i<2?v:V.add(H,fl(i))),hocks:[2,3].map(i=>V.add(H,V.mul(fl(i),.62))),tail:Array.from({length:10},(_,i)=>V.add(H,lin(X,Y,Z,.012*i*sin(n*.5-i*.8)*.5,.012+.006*i*sin(n*.42-i*.7)*.5,.030+CATL.LK*i)))};
  const o=CATL.blend(p,q,w),a=4*w*(1-w);o.knee=mix(1,1.4,w);for(const i of[2,3]){const d=lin(X,Y,Z,(i%2?1:-1)*.045*a,-.012*a,0);o.paws[i]=V.add(o.paws[i],d);o.hocks[i-2]=V.add(o.hocks[i-2],V.mul(d,.6));}o.cl={w:1-sstep(0,.45,w),s};return o;};
 // the riding pose in joints
 const ride=(cat,it,O,f)=>TAKECAT.joints(sit(cat,it,O,f));

 // ---- one picture of it
 const bare=cat=>{if(cat.sh0){cat.sh=cat.sh0;cat.sh0=null;}cat.fl=null;cat.low=null;};
 const show=(cat,s,s0)=>{bare(cat);cat.s=s;cat.pose(s,cat.sh.P);cat.pose(s0,cat.sh.Q);cat.sh.finish(1);if(s.paw){(cat.fa||=new CatArm()).update(s,s0);cat.fl=cat.fa.sh;}return true;};
 const put=(cat,p,p0,t)=>{TAKECAT.body(cat,p,p0);cat.low=p.ground?p:null;cat.fl=null;cat.s={hp:p.h.o,H:[p.h.X,p.h.Y,p.h.Z],t,gz:p.gz,bk:p.bk,puff:p.puff||1,pup:0,k:RCAT.k};return true;};
 const update=(cat,it,O,O0)=>{if(!on())return false;
  if(force){const s=typeof force==='function'?force(cat,it,O):force;return s.C?show(cat,s,s):put(cat,s,s,it.t||0);}
  const n=at(it,it.f),t=n/FPS,J=JOURNEY||JX,J0={...it,P:it.P0||it.P,m:it.pm||it.m};
  if(J&&!LAY.now&&JLIGHT.k==='T'&&n<CATL.END){const p=CATL.at(n,cat,it,O,it.f),q=CATL.at(n-.5,cat,J0,O0,it.f0);if(n<73){p.ground=TAKEOFF.ground;p.m=it.m;}return put(cat,p,q,t);}
  if(CATCLIMB.update(cat,it,O,O0)||it.land!=null&&TAKECAT.update(cat,it,O,O0))return true;
  const s=sit(cat,it,O,it.f,n),s0=sit(cat,J0,O0,it.f0,n-.5);return s.bw>0||s0.bw>0?put(cat,blast(s,n),blast(s0,n-.5),t):show(cat,s,s0);};
 // the coat exactly as in the short film (28_cat.js, draw, without the changes the older journey made to it)
 const draw=(cat,U,k,eye)=>{const s=cat.s,d=V.len(V.sub(s.hp,eye)),px=U.uPxS*d,ns=px>.004?6:12;for(const h of cat.fl?[cat.sh,cat.fl]:[cat.sh])RAIR.run(VS_RCAT,h,U);cat.p.use({...U,uJx:[0,-1],uCell:max(.0011,px*.85),uFlow:V.norm([.16*sin(s.t*2.9)+.08*sin(s.t*7.7),-.22+.12*sin(s.t*4.1),1]),uGz:[...s.gz,0],uBlink:s.bk,uPup:s.pup||0,uPuf:[s.puff,1/s.puff],uSh:0});
  for(const h of cat.fl?[cat.sh,cat.fl]:[cat.sh]){gl.bindVertexArray(h.vd);for(let i=0;i<=ns;i++){cat.p.set('uSh',i/ns*.98);gl.drawElements(gl.TRIANGLES,h.ni,gl.UNSIGNED_INT,0);}}if(cat.low)shade(U,cat.low);};
 // its shadow on the ground while it runs: one under the body, a small one under every paw
 let SP=null,SV=null;const shade=(U,p)=>{SP||=new Prog('catg',FS_CATG,VS_CATG);SV||=gl.createVertexArray();const g=p.ground,m=p.m,S=[],A=[],B=[],s=U.uSun,add=(w,k,l,b,f)=>{const y=g(w[0],w[2]);S.push(w[0],y+.012,w[2],k);for(const[V_,x,z,e]of[[A,f[0],f[2],l],[B,-f[2],f[0],b]])V_.push(x*e,g(w[0]+x*e,w[2]+z*e)-y,z*e);},c=M.pt(m,V.mix(p.H,p.S,.5)),h=max(0,c[1]-g(c[0],c[2])),d=M.dir(m,p.f),f=V.norm([d[0],0,d[2]]),o=min(1.2,h/max(.25,s[1]));
  add([c[0]-s[0]*o,0,c[2]-s[2]*o],.80*sstep(.95,.05,h-.12),.23+.12*h,.105+.12*h,f);for(const q of p.paws){const w=M.pt(m,q),e=w[1]-g(w[0],w[2]);add(w,.85*sstep(.09,0,e),.034+e*.5,.026+e*.5,f);}
  gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);blendPre();gl.depthMask(false);SP.use({uVPo:U.uVPo,uS:S,uA:A,uB:B});gl.bindVertexArray(SV);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,5);gl.bindVertexArray(null);gl.drawBuffers(POST.fg.at);gl.depthMask(true);gl.disable(gl.BLEND);};
 return{on,sit,figure,move,ride,put,update,draw,ground,brush,loose,end,get force(){return force;},set force(v){force=v;}};})();
