// ---------- WebGL2 helpers ----------
let gl, FSQ, W=1280, H=720, QUAL=1, FGK=1;   // FGK: the layer with the rider is drawn FGK times as large and averaged down (clean edges and fine hair)
// Film quality (boot options ss, fine, sharp, grain): the scene is drawn W x H, that is SS times as large as the picture OW x OH, and filtered down at the end; FINE: motion blur in two passes without noise, more samples; factors for sharpening and grain
let OW=1280, OH=720, SS=1, FINE=0, SHARPK=1, GRAINK=1;
const SCENES={};
const VS_FSQ=`#version 300 es
out vec2 uv;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FS_HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;precision highp sampler2DShadow;
#define pow(a,b) pow(abs(a),b)
// a negative number has no power in GLSL: some drivers give the square of its size, others 0/0, and one such soap bubble made a black patch over the whole street
`;
function shader(type,src,name){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const log=gl.getShaderInfoLog(s);const lines=src.split('\n');const m=/ERROR: \d+:(\d+)/.exec(log);const n=m?+m[1]:1;
  throw new Error(name+': '+log+'\n'+lines.slice(max(0,n-3),n+2).join('\n'));}return s;}
class Prog{static ready=new Map();   // programs the player has compiled ahead of time: vertex + fragment text -> [WebGLProgram, ...]
 constructor(name,fs,vs){const q=(Prog.ready.get((vs||VS_FSQ)+fs)||[]).pop();if(q&&gl.getProgramParameter(q,gl.LINK_STATUS))this.p=q;else{this.p=gl.createProgram();const a=shader(gl.VERTEX_SHADER,vs||VS_FSQ,name+'.vs'),b=shader(gl.FRAGMENT_SHADER,FS_HEAD+fs,name+'.fs');
  gl.attachShader(this.p,a);gl.attachShader(this.p,b);gl.linkProgram(this.p);if(!gl.getProgramParameter(this.p,gl.LINK_STATUS))throw new Error(name+' link: '+gl.getProgramInfoLog(this.p));}
  this.u={};let unit=0;const n=gl.getProgramParameter(this.p,gl.ACTIVE_UNIFORMS);
  for(let i=0;i<n;i++){const q=gl.getActiveUniform(this.p,i),nm=q.name.replace(/\[0\]$/,'');const e={l:gl.getUniformLocation(this.p,q.name),t:q.type,s:q.size};
   if(q.type===gl.SAMPLER_2D||q.type===gl.SAMPLER_3D||q.type===gl.SAMPLER_2D_SHADOW)e.unit=unit++;this.u[nm]=e;}}
 use(vals){gl.useProgram(this.p);for(const k in vals)this.set(k,vals[k]);return this;}
 set(k,v){const e=this.u[k];if(!e||v==null)return;const g=gl,l=e.l;switch(e.t){
  case g.FLOAT:e.s>1?g.uniform1fv(l,v):g.uniform1f(l,v);break;case g.FLOAT_VEC2:g.uniform2fv(l,v);break;case g.FLOAT_VEC3:g.uniform3fv(l,v);break;case g.FLOAT_VEC4:g.uniform4fv(l,v);break;
  case g.FLOAT_MAT4:g.uniformMatrix4fv(l,false,v);break;case g.INT:case g.BOOL:g.uniform1i(l,v);break;
  default:g.activeTexture(g.TEXTURE0+e.unit);g.bindTexture(e.t===g.SAMPLER_3D?g.TEXTURE_3D:g.TEXTURE_2D,v.tex||v);g.uniform1i(l,e.unit);}}}
function tex2D(w,h,ifmt=gl.RGBA16F,opt={}){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const lv=opt.mips?floor(Math.log2(max(w,h)))+1:1;gl.texStorage2D(gl.TEXTURE_2D,lv,ifmt,w,h);
 const f=opt.nearest?gl.NEAREST:gl.LINEAR;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,opt.mips?gl.LINEAR_MIPMAP_LINEAR:f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);
 const wr=opt.repeat?gl.REPEAT:gl.CLAMP_TO_EDGE;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wr);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wr);return t;}
// Render target; ms>0 => multisampled with resolve
class RT{static all=[];   // weak list of every target, so that those of picture size can follow a new picture size (resizeAll)
 constructor(w,h,n=1,opt={}){this.opt=opt;this.n=n;this.tex=[];this.ms=opt.ms||0;RT.all.push(new WeakRef(this));this.alloc(w,h);}
 alloc(w,h){const{n,opt}=this,fmt=opt.fmt||gl.RGBA16F;for(const t of this.tex)gl.deleteTexture(t);for(const r of this.rb||[])gl.deleteRenderbuffer(r);for(const f of[this.fb,this.mfb])if(f)gl.deleteFramebuffer(f);this.w=w;this.h=h;this.tex.length=0;this.rb=[];
  this.fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);const at=[];
  for(let i=0;i<n;i++){const t=tex2D(w,h,fmt,opt);this.tex.push(t);gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0);at.push(gl.COLOR_ATTACHMENT0+i);}
  gl.drawBuffers(at);this.at=at;
  if(this.ms){this.mfb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,this.mfb);
   for(let i=0;i<n;i++){const r=gl.createRenderbuffer();this.rb.push(r);gl.bindRenderbuffer(gl.RENDERBUFFER,r);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,this.ms,fmt,w,h);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.RENDERBUFFER,r);}
   gl.drawBuffers(at);}
  if(opt.depth){const r=gl.createRenderbuffer();this.rb.push(r);gl.bindRenderbuffer(gl.RENDERBUFFER,r);if(this.ms)gl.renderbufferStorageMultisample(gl.RENDERBUFFER,this.ms,gl.DEPTH_COMPONENT24,w,h);else gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
   gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,r);}
  const st=gl.checkFramebufferStatus(gl.FRAMEBUFFER);if(st!==gl.FRAMEBUFFER_COMPLETE)throw new Error('fbo '+st.toString(16));}
 bind(clear){gl.bindFramebuffer(gl.FRAMEBUFFER,this.ms?this.mfb:this.fb);gl.viewport(0,0,this.w,this.h);if(clear){gl.clearColor(...clear);gl.depthMask(true);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);}return this;}
 resolve(){if(!this.ms)return this;gl.bindFramebuffer(gl.READ_FRAMEBUFFER,this.mfb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,this.fb);
  for(let i=0;i<this.n;i++){gl.readBuffer(gl.COLOR_ATTACHMENT0+i);const d=this.at.map((a,j)=>j===i?a:gl.NONE);gl.drawBuffers(d);gl.blitFramebuffer(0,0,this.w,this.h,0,0,this.w,this.h,gl.COLOR_BUFFER_BIT,gl.NEAREST);}
  gl.drawBuffers(this.at);gl.bindFramebuffer(gl.FRAMEBUFFER,this.fb);return this;}}
// new picture size OW x OH (fg: new FGK, ss: new SS, also without a new size): every target whose size follows from the old one (whole, half, 5/8, tiles of 16, smaller steps) is made again
function resizeAll(ow,oh,fg=FGK,ss=SS){const P=POST,w0=W,h0=H,w=2*Math.round(ow*ss/2),h=2*Math.round(oh*ss/2),step=k=>(a,b)=>[max(2,a>>k),max(2,b>>k)],rule=[step(0),step(1),(a,b)=>[a*5/8|0,b*5/8|0],(a,b)=>[Math.ceil(a/16),Math.ceil(b/16)],step(2),step(3),step(4),step(5),step(6)],done=[],
  known=new Map([[P.fg,()=>[w*fg,h*fg]],[P.mid,()=>[ow,h]],[P.out,()=>[ow,oh]]]),still=new Set([...P.bl,...P.bu,P.b0,P.b1]);   // the steps of the bloom keep their size
 if(w===w0&&h===h0&&ow===OW&&oh===OH){if(fg!==FGK){P.fg.alloc(w*fg,h*fg);done.push(P.fg);}}
 else{RT.all=RT.all.filter(q=>q.deref());for(const q of RT.all){const r=q.deref(),k=!still.has(r)&&(known.get(r)||rule.find(f=>{const[a,b]=f(w0,h0);return r.w===a&&r.h===b;}));if(k){r.alloc(...k(w,h));done.push(r);}}gl.canvas.width=ow;gl.canvas.height=oh;}
 W=w;H=h;OW=ow;OH=oh;FGK=fg;SS=ss;return done;}
function fsq(prog,vals){prog.use(vals);gl.bindVertexArray(FSQ);gl.drawArrays(gl.TRIANGLES,0,3);}
// Mesh: interleaved float buffer with attribute sizes list, optional index + instances
class Mesh{constructor(data,sizes,index,inst,instSizes){this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);const st=sizes.reduce((a,b)=>a+b,0);
  const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,data instanceof Float32Array?data:new Float32Array(data),gl.STATIC_DRAW);let o=0,l=0;
  for(const s of sizes){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,st*4,o*4);o+=s;l++;}this.count=data.length/st;
  if(inst){const ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(inst),gl.STATIC_DRAW);const is=instSizes.reduce((a,b)=>a+b,0);let q=0;
   for(const s of instSizes){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,is*4,q*4);gl.vertexAttribDivisor(l,1);q+=s;l++;}this.inst=inst.length/is;}
  if(index){const eb=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(index),gl.STATIC_DRAW);this.idx=index.length;}
  gl.bindVertexArray(null);}
 draw(mode=gl.TRIANGLES,n){gl.bindVertexArray(this.vao);const N=n==null?this.inst:n;
  if(this.idx)this.inst?gl.drawElementsInstanced(mode,this.idx,gl.UNSIGNED_INT,0,N):gl.drawElements(mode,this.idx,gl.UNSIGNED_INT,0);
  else this.inst?gl.drawArraysInstanced(mode,0,this.count,N):gl.drawArrays(mode,0,this.count);}}
