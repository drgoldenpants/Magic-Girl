// ---------- she is bent into the singularity (leg E2): one smooth bending of space for all of her: cloth, skin, hair, pack, straws and the cat's fur, so nothing tears, folds over or opens ----------
// Seen from the eye everything lies along the line to the dark middle (N). Every point has its own clock: the tip of the broom is ahead, the last straw behind, but all of them are on their way at the same time:
// first the whole of her leans into the turn and grows long, then she runs down the spiral like a thread. u (0..1) grows with the place along the line, so what is ahead stays ahead: no fold, no tear.
// Used by drawRider in 68e_spell_hole.js: SPELLBEND.draw(before, its arguments, picture of the city). Every program she is drawn with gets a twin once: the vertex text goes through bend_, and normals and directions
// turn with the cloth (from the bending itself, by its slope), so light and outline belong to the shape one sees. Only the cast shadows are looked up where they were drawn, on the unbent girl.
const SPELLBEND=(()=>{
 // T0: the whole of her begins to lean (city clock); LEN: pictures from the first pull to being gone, for one point; LATE: how much later than the tip the last straw starts
 // T1: before that she only feels the pull: what hangs loose is drawn towards the dark, the skirt with the legs in it by its height below the stick (a pure shift, so the hem stays level and closed towards the eye), hair and bow by their distance from the skull
 const T1=5034,PULLED=f=>glide5(T1,5076,f)*(1+.10*sin(f*.37)+.05*sin(f*.83+1));
 // While she is still a body (t < 30) the last straw is only a third of LATE behind: she leans and turns as one, no gaps open between sleeve, pack, head and cat. Only then she is drawn out to a thread
 const T0=5066,LATE=13,LEN=HOLE.GULP-T0-LATE;
 const GL_=`
uniform vec4 uHb[6];/* eye, metres to the middle | way there, pictures since T0 | her place, 0; the same half a picture before */
uniform vec4 uPl[2];/* the middle of her head, how strongly she is pulled; the same half a picture before */
#define HON (uHb[1].w>0.||uPl[0].w>0.)
#ifndef LOOSE
#define LOOSE 0.
#endif
vec3 pull_(vec3 w,int k){int i=k>0?1:0;float s=uPl[i].w;if(s<=0.)return w;vec3 N=uHb[k+1].xyz,q=w-uPl[i].xyz;float t=clamp((uHb[k+2].y-.02-w.y)/.60,0.,1.);w+=normalize(vec3(N.x,0.,N.z))*(.25*s*t*t*(1.6-.6*t));
 if(LOOSE>0.)w+=(N+vec3(0.,.22,0.))*(.125*s*LOOSE*smoothstep(.10,.24,length(q)));return w;}
vec3 bend_(vec3 w,int k){w=pull_(w,k);vec3 E=uHb[k].xyz,N=uHb[k+1].xyz,h=uHb[k+2].xyz-E,v=w-E;float z=max(dot(v,N),.15),z0=dot(h,N),a=clamp((z-z0+.95)/1.75,0.,1.),q=clamp((uHb[k+1].w-${LATE.toFixed(1)}*(1.-a)*mix(.30,1.,smoothstep(30.,50.,uHb[k+1].w)))/${LEN.toFixed(1)},0.,1.);if(q<=0.)return w;
 float u=q*q*q*(.30+.70*q*q),z1=z*pow(max(uHb[k].w,z)/z,u),turn=2.4*q*q*1.25/(q+.25)*(1.-.35*q)+7.*u,c=cos(turn),s=sin(turn);
 vec3 q0=(h-N*z0)/z0,d=v-N*dot(v,N)-q0*z,l=q0*z1*(1.-u)*(1.+1.2*q*q*(1.-u))+d*pow(z1/z,.36)*(1.-u*u);
 l=l*c+cross(N,l)*s;return E+N*z1+l;}
vec4 holeB(vec4 w,int k){return vec4(bend_(w.xyz,k),1.);}
`,NORM=`
// a direction in her surface, and the normal of that surface, after the bending
vec3 bendT(vec3 p,vec3 b,vec3 t){return (bend_(p+t*.002,0)-b)/.002;}
vec3 bendN(vec3 p,vec3 b,vec3 n){float l=length(n);if(l<1e-5)return n;n/=l;vec3 x=normalize(abs(n.y)<.8?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.))),y=cross(n,x),m=cross(bendT(p,b,x),bendT(p,b,y));float q=length(m);return q>1e-9?m/q*l:n*l;}
`;
 const THIN='smoothstep(8.,26.,uHb[1].w)';   // how thin she has become
 const word=/[A-Za-z0-9_]/;
 // everything that is multiplied by the matrix k goes through holeB first
 const through=(s,k,i)=>{let o='',p=0;for(;;){const a=s.indexOf(k+'*',p);if(a<0)return o+s.slice(p);const b=a+k.length+1;let e=b;if(word.test(s[a-1]||'')){o+=s.slice(p,b);p=b;continue;}while(/[A-Za-z0-9_.]/.test(s[e]))e++;if(s[e]==='('){let n=0;do{if(s[e]==='(')n++;if(s[e]===')')n--;e++;}while(n);}
  // what lies a little deeper than it is (skin and shorts under the cloth) is pushed back after the bending, and further: the layers come closer together when she is drawn thin
  const g=s.slice(b,e),d=/^vec4\(w\.xyz\+([^]*),1\.\)$/.exec(g);o+=s.slice(p,b)+(d?`vec4(bend_(w.xyz,${i})+(${d[1]})*(1.+3.*HTHIN),1.)`:`holeB(${g},${i})`);p=e;}};
 const outs=s=>{const r=new Set();for(const m of s.matchAll(/\bout\s+vec3\s+([^;]+);/g))m[1].split(',').forEach(n=>r.add(n.trim()));return r;};
 // the straws lie deeper than they are, or they come through the cloth in dark specks where the layers are drawn close together
 const DEEP='vec4 q=uVPo*vec4(b+normalize(vec3(uVPo[0][3],uVPo[1][3],uVPo[2][3]))*(.07*smoothstep(6.,24.,uHb[1].w)+.38*smoothstep(28.,35.,uHb[1].w)),1.);gl_Position.z=q.z/q.w*gl_Position.w;';
 const vs=(s,GL=GL_)=>{const straw=s===VS_RSTRAW||s===VS_GSTRAW||s===VS_SEATSTRAW;s=through(through(s,'uPVPo',3),'uVPo',0);const O=outs(s),m=s.indexOf('void main(');s=s.slice(0,m)+(/\blockP\(/.test(s)?'#define LOOSE 1.\n':s===VS_RBOW?'#define LOOSE .6\n':'')+GL+'\n#ifndef HON\n#define HON (uHb[1].w>0.)\n#endif\n'+NORM+'#define HTHIN '+THIN+'\n'+(O.has('vP')?'out vec3 vPb,vN0,vN1;\n':'')+s.slice(m).replace(/void main\(\s*\)/,'void main0_()');
  if(!O.has('vP'))return s+'\nvoid main(){main0_();}';
  return s+'\nvoid main(){main0_();vPb=vP;'+(O.has('vN')?'vN0=vN1=vN;':'vN0=vN1=vec3(0.);')+'if(HON){vec3 b=bend_(vP,0);vPb=b;'+['vN','vO','vSn'].filter(n=>O.has(n)).map(n=>`${n}=bendN(vP,b,${n});`).join('')+['vT','vW'].filter(n=>O.has(n)).map(n=>`{float l=length(${n});if(l>1e-5)${n}=normalize(bendT(vP,b,${n}/l))*l;}`).join('')+(O.has('vN')?'vN1=vN;':'')+(straw?DEEP:'')+'}}';};
 const fs=(s,has)=>{if(!has)return s;s=s.replace(/uEyeO\s*-\s*vP\b/g,'uEyeO-vPb').replace(/px=uPxS\*length\(uEyeO-vPb\)/g,'px=(1.+3.*'+THIN+')*uPxS*length(uEyeO-vPb)').replace(/dFd([xy])\(vP\)/g,'dFd$1(vPb)');
  // the shadow map holds the unbent girl: a point steps off her surface there along the normal it had there, or it lies in its own shadow in single dark specks
  s=s.replace(/float (shadowAt|sunAt)\(vec3 p,vec3 n\)\{/g,m=>m+'if(n!=uSun&&dot(vN0,vN0)>0.)n=normalize(vN0)*(dot(n,vN1)<0.?-1.:1.);');return 'in vec3 vPb,vN0,vN1;uniform vec4 uHb[6];\n'+s;};
 const twin=p=>p.bent!==undefined?p.bent:p.bent=(()=>{if(!p.u.uVPo||p.u.uHb)return null;const[a,b]=gl.getAttachedShaders(p.p),v=gl.getShaderParameter(a,gl.SHADER_TYPE)===gl.VERTEX_SHADER?[a,b]:[b,a],[V_,F_]=v.map(s=>gl.getShaderSource(s));return new Prog('bent',fs(F_.slice(FS_HEAD.length),outs(V_).has('vP')),vs(V_));})();
 const row=(m,cam,f)=>{const v=V.sub(HOLE.C,cam.pos),D=V.len(v);return[...cam.pos,D,...V.mul(v,1/D),f-T0,...M.pt(m,[0,0,0]),0];};
 let made=0;
 // ---- when she is long and thin her picture is drawn out along herself: single straws, laces and sleeves flow together to one strand with a clean outline. uL: her line on the picture, from the last straw to the tip
 // uL: points of one smooth curve, equally far from each other, uS their distance. Every place near her has a place along the curve and one beside it; the light is gathered along the curve itself, pixel by pixel
 const NL=32,FS_SILK=`in vec2 uv;out vec4 o;uniform sampler2D uC;uniform vec2 uL[${NL}];uniform float uAsp,uLen,uK,uPx,uS;
void at_(float u,out vec2 c,out vec2 d){float k=clamp(floor(u),0.,${NL-2}.),t=u-k,e=clamp(t,0.,1.);int i=int(k);vec2 b=uL[i],q=uL[i+1],a=i>0?uL[i-1]:2.*b-q,g=i<${NL-2}?uL[i+2]:2.*q-b,k1=q-a,k2=2.*a-5.*b+4.*q-g,k3=3.*(b-q)+g-a;c=.5*(2.*b+e*(k1+e*(k2+e*k3)));d=.5*(k1+e*(2.*k2+3.*e*k3));/* past the ends straight on */c+=d*(t-e);}
void main(){vec2 p=(uv*2.-1.)*vec2(uAsp,1.),c,d;float bd=9.,u=0.;
 for(int i=0;i<${NL-1};i++){vec2 a=uL[i],v=uL[i+1]-a,w=p-a;float q=clamp(dot(w,v)/max(dot(v,v),1e-9),0.,1.),l=length(w-v*q);if(l<bd){bd=l;u=float(i)+q;}}
 vec4 c0=texture(uC,uv);if(bd>.45){o=c0;return;}
 float u0=u;for(int i=0;i<4;i++){at_(u,c,d);u=clamp(u+clamp(dot(p-c,d)/max(dot(d,d),1e-9),-.5,.5),u0-1.,u0+1.);}at_(u,c,d);d=normalize(d+vec2(1e-9,0.));float n=dot(p-c,vec2(-d.y,d.x)),r=dot(p-c,d);
 float h=max(uLen,uPx*3.),m=clamp(ceil(h/(uPx*1.25)),9.,44.);int M_=int(m);vec4 s=vec4(0.);float W=0.;for(int i=-M_;i<=M_;i++){float x=float(i)/m,g=exp(-x*x*2.6);at_(u+h*x/uS,c,d);d=normalize(d+vec2(1e-9,0.));vec2 b=vec2(-d.y,d.x);for(int j=-1;j<=1;j++){vec4 e=texture(uC,((c+d*r+b*(n+float(j)*uPx*.9))/vec2(uAsp,1.))*.5+.5);/* no colour of hers lights up like a lamp */e.rgb=min(e.rgb,vec3(mix(9.,.62,uK))*e.a);float w=g*(j==0?1.:.7);s+=e*w;W+=w;}}s/=W;
 /* gaps close, the outline stays firm */float a=smoothstep(.10,.62,s.a);s*=a/max(s.a,1e-4);o=mix(c0,s,uK);}`;
 const bent=(w,E,D,N,t,h)=>{const v=V.sub(w,E),H=V.sub(h,E),z=max(V.dot(v,N),.15),z0=V.dot(H,N),a=clamp((z-z0+.95)/1.75),q=clamp((t-LATE*(1-a)*mix(.30,1,sstep(30,50,t)))/LEN);if(q<=0)return w;const u=q*q*q*(.30+.70*q*q),z1=z*Math.pow(max(D,z)/z,u),turn=2.4*q*q*1.25/(q+.25)*(1-.35*q)+7*u,q0=V.mul(V.sub(H,V.mul(N,z0)),1/z0),d=V.sub(V.sub(v,V.mul(N,V.dot(v,N))),V.mul(q0,z));
  let l=V.add(V.mul(q0,z1*(1-u)*(1+1.2*q*q*(1-u))),V.mul(d,Math.pow(z1/z,.36)*(1-u*u)));l=V.add(V.mul(l,cos(turn)),V.mul(V.cross(N,l),sin(turn)));return V.add(V.add(E,V.mul(N,z1)),l);};
 const silk=(it,cam,f)=>{const k=sstep(22,34,f-T0);if(k<=.002)return;const F_=POST.fg,v=V.sub(HOLE.C,cam.pos),D=V.len(v),N=V.mul(v,1/D),h=M.pt(it.m,[0,0,0]),Q=[],L=[],NQ=120,at=[0];
  for(let i=0;i<=NQ;i++){const w=V.add(M.pt(it.m,[0,.22,0]),V.mul(N,-.95+1.75*i/NQ)),p=M.pt(cam.view||M.invRigid(cam.w),bent(w,cam.pos,D,N,f-T0,h)),z=max(-p[2],.05);Q.push([p[0]/z*cam.F,p[1]/z*cam.F]);if(i)at.push(at[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));}
  const len=at[NQ];for(let i=0,j=1;i<NL;i++){const g=len*i/(NL-1);while(j<NQ&&at[j]<g)j++;const t=clamp((g-at[j-1])/max(at[j]-at[j-1],1e-9));L.push(mix(Q[j-1][0],Q[j][0],t),mix(Q[j-1][1],Q[j][1],t));}
  F_.resolve();const m=silk.rt||=new RT(F_.w,F_.h,1);if(m.w!==F_.w||m.h!==F_.h)m.alloc(F_.w,F_.h);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);m.bind();fsq(silk.p||=new Prog('silk',FS_SILK),{uC:F_.tex[0],uL:new Float32Array(L),uAsp:ASP,uLen:.095*len*k,uS:max(len/(NL-1),1e-5),uK:k,uPx:2/F_.h});
  F_.bind();gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);fsq(POST.copy,{uC:m.tex[0]});gl.drawBuffers(F_.at);gl.enable(gl.DEPTH_TEST);};
 return{T0,vs,fs,draw(dr,args,f){const[it,cam,pcam]=args,P=Prog.prototype,use=P.use,set=P.set;if(f>HOLE.GULP+.3)return;
  // the first picture of her in the city makes the twins: the player draws one while it gets ready, so nothing stands still later
  if(f<=T1){if(made)return dr(...args);made=1;P.use=function(v){twin(this);return use.call(this,v);};try{return dr(...args);}finally{P.use=use;}}
  const H_=new Float32Array([...row(it.m,cam,f),...row(it.pm||it.m,pcam,f-.5)]);
  const hd=riderUpdate(it).hd,hm=[0,.76,0],pl=PULLED(f),Q_=new Float32Array([...M.pt(it.m,M.pt(hd,hm)),pl,...M.pt(it.pm||it.m,M.pt(hd,hm)),PULLED(f-.5)]);
  P.use=function(v){const q=twin(this);if(!q)return use.call(this,v);use.call(q,v);set.call(q,'uHb',H_);if(q.u.uPl)set.call(q,'uPl',Q_);return q;};P.set=function(k,v){return set.call(this.bent||this,k,v);};
  try{dr(...args);}finally{P.use=use;P.set=set;}silk(it,cam,f);}};})();
