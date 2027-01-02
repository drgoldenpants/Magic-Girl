// Runs inside the browser game's page (record.mjs). Writes down every step the game gives the graphics card.
// The card's settings are kept as a copy of their own, because asking the card each time is far too slow.
(()=>{const P=WebGL2RenderingContext.prototype,O={};for(const k of Object.getOwnPropertyNames(P)){const d=Object.getOwnPropertyDescriptor(P,k);if(typeof d.value==='function')O[k]=d.value;}
const G=WebGL2RenderingContext,R=self.REC={O,on:false,progs:[],ops:[],opKey:new Map(),tex:[],buf:[],blobs:[],blobKey:new Map(),bytes:0,pics:[],need:{}};
let nT=0,nB=0,nP=0,nF=0,nV=0;const wrap=(k,f)=>{const o=O[k];P[k]=function(...a){return f.call(this,o,a);};};
const S=R.S={prog:null,vao:null,ab:null,unit:0,units:[],fbD:null,fbR:null,rb:null,vp:[0,0,0,0],sc:[0,0,0,0],en:new Set(),bs:[1,0,1,0],be:[0x8006,0x8006],bc:[0,0,0,0],dm:true,df:0x201,cf:0x405,ff:0x901,cm:[true,true,true,true],po:[0,0],cc:[0,0,0,0],cd:1,tf:null,store:{},cw:null};
const V0={id:0,at:{},eb:null};S.vao=V0;const FB0={id:0,c:{},d:null,db:[0x8CE0],rb:0x8CE0};S.fbD=S.fbR=FB0;
// things
wrap('createTexture',function(o,a){const t=o.apply(this,a);t.r={id:nT++,lv:0,sp:{},w:0,h:0,d:0,f:0,ver:0,wr:false};R.tex[t.r.id]=t;return t;});
wrap('createRenderbuffer',function(o,a){const t=o.apply(this,a);t.r={id:nT++,rb:1,w:0,h:0,f:0,ms:0,wr:true};R.tex[t.r.id]=t;return t;});
wrap('createBuffer',function(o,a){const t=o.apply(this,a);t.r={id:nB++,size:0,nth:0,pic:-1,key:null,gpu:false};R.buf[t.r.id]=t;return t;});
wrap('createFramebuffer',function(o,a){const t=o.apply(this,a);t.r={id:++nF,c:{},d:null,db:[0x8CE0],rb:0x8CE0};return t;});
wrap('createVertexArray',function(o,a){const t=o.apply(this,a);t.r={id:++nV,at:{},eb:null};return t;});
wrap('bindVertexArray',function(o,a){S.vao=a[0]?a[0].r:V0;return o.apply(this,a);});
wrap('bindBuffer',function(o,a){if(a[0]===G.ELEMENT_ARRAY_BUFFER)S.vao.eb=a[1];else if(a[0]===G.ARRAY_BUFFER)S.ab=a[1];else if(a[0]===G.COPY_WRITE_BUFFER)S.cw=a[1];return o.apply(this,a);});
const bufOf=t=>t===G.ELEMENT_ARRAY_BUFFER?S.vao.eb:t===G.ARRAY_BUFFER?S.ab:t===G.COPY_WRITE_BUFFER?S.cw:S.ab;
const quick=d=>{const u=new Uint8Array(d.buffer||d,d.byteOffset||0,d.byteLength),n=u.length,st=Math.max(1,Math.floor(n/2048));let h=n|0;for(let i=0;i<n;i+=st)h=Math.imul(h^u[i],0x9E3779B1),h^=h>>>15;return(h>>>0).toString(36)+n.toString(36);};
// the same store filled several times within one picture counts as several (nth)
const filled=(b,data,off,whole)=>{const r=b.r;r.fills=(r.fills||0)+1;r.h=whole&&data&&typeof data!=='number'&&r.fills===1&&!(self.ANEW&&r.size<1e5)?quick(data):'d';r.gpu=false;r.key=null;r.cp=null;const u=r.used===R.pic&&R.on;/* drawn from already in this picture, with what was in it before */if(r.pic!==R.pic){r.pic=R.pic;r.nth=u?1:0;}else if(whole||u)r.nth++;r.used=-2;r.part=!whole;};
wrap('bufferData',function(o,a){const b=bufOf(a[0]),r=b.r,d=a[1];r.size=typeof d==='number'?d:a.length>4&&a[4]?a[4]*d.BYTES_PER_ELEMENT:d?d.byteLength-(a[3]||0)*(d.BYTES_PER_ELEMENT||1):0;filled(b,d,0,true);return o.apply(this,a);});
wrap('bufferSubData',function(o,a){const b=bufOf(a[0]);filled(b,a[2],a[1],false);return o.apply(this,a);});
wrap('vertexAttribPointer',function(o,a){const e=S.vao.at[a[0]]||={};Object.assign(e,{b:S.ab,c:a[1],t:a[2],n:!!a[3],s:a[4],o:a[5],i:false});return o.apply(this,a);});
wrap('vertexAttribIPointer',function(o,a){const e=S.vao.at[a[0]]||={};Object.assign(e,{b:S.ab,c:a[1],t:a[2],n:false,s:a[3],o:a[4],i:true});return o.apply(this,a);});
wrap('enableVertexAttribArray',function(o,a){(S.vao.at[a[0]]||={}).on=true;return o.apply(this,a);});wrap('disableVertexAttribArray',function(o,a){(S.vao.at[a[0]]||={}).on=false;return o.apply(this,a);});
wrap('vertexAttribDivisor',function(o,a){(S.vao.at[a[0]]||={}).d=a[1];return o.apply(this,a);});
// fixed values for points that have no store
S.cv={};for(let i=1;i<5;i++){wrap('vertexAttrib'+i+'f',function(o,a){S.cv[a[0]]=[a[1],a[2]??0,a[3]??0,a[4]??1];return o.apply(this,a);});wrap('vertexAttrib'+i+'fv',function(o,a){S.cv[a[0]]=[a[1][0],a[1][1]??0,a[1][2]??0,a[1][3]??1];return o.apply(this,a);});}
// textures
const TG=t=>t===G.TEXTURE_3D?'3':t===G.TEXTURE_2D_ARRAY?'A':'2',cur=t=>(S.units[S.unit]||={})[TG(t)]||null;
wrap('activeTexture',function(o,a){S.unit=a[0]-G.TEXTURE0;return o.apply(this,a);});wrap('bindTexture',function(o,a){(S.units[S.unit]||={})[TG(a[0])]=a[1];if(a[1])a[1].r.tg=a[0];return o.apply(this,a);});
const texUp=(t)=>{const x=cur(t);if(x){x.r.cpu=(x.r.cpu||0)+1;x.r.snap=null;x.r.wr=false;if(x.r.pic!==R.pic){x.r.pic=R.pic;x.r.nth=0;}else x.r.nth++;}return x;};
wrap('texStorage2D',function(o,a){const x=cur(a[0]);Object.assign(x.r,{lv:a[1],f:a[2],w:a[3],h:a[4],d:0});return o.apply(this,a);});
wrap('texStorage3D',function(o,a){const x=cur(a[0]);Object.assign(x.r,{lv:a[1],f:a[2],w:a[3],h:a[4],d:a[5]});return o.apply(this,a);});
wrap('texImage2D',function(o,a){const x=texUp(a[0]);if(a[1]===0){if(a.length>6&&typeof a[4]==='number')Object.assign(x.r,{f:a[2],w:a[3],h:a[4],lv:1});else Object.assign(x.r,{f:a[2],w:a[5].width,h:a[5].height,lv:1});}return o.apply(this,a);});
wrap('texImage3D',function(o,a){const x=texUp(a[0]);if(a[1]===0)Object.assign(x.r,{f:a[2],w:a[3],h:a[4],d:a[5],lv:1});return o.apply(this,a);});
wrap('texSubImage2D',function(o,a){texUp(a[0]);return o.apply(this,a);});wrap('texSubImage3D',function(o,a){texUp(a[0]);return o.apply(this,a);});
wrap('texParameteri',function(o,a){const x=cur(a[0]);if(x){x.r.sp[a[1]]=a[2];}return o.apply(this,a);});wrap('texParameterf',function(o,a){const x=cur(a[0]);if(x)x.r.sp[a[1]]=a[2];return o.apply(this,a);});
// targets
const fbs=t=>t===G.READ_FRAMEBUFFER?[S.fbR]:t===G.DRAW_FRAMEBUFFER?[S.fbD]:[S.fbD];
wrap('bindFramebuffer',function(o,a){const f=a[1]?a[1].r:FB0;if(a[0]!==G.READ_FRAMEBUFFER)S.fbD=f;if(a[0]!==G.DRAW_FRAMEBUFFER)S.fbR=f;return o.apply(this,a);});
const attach=(t,at,x,l,z)=>{for(const f of fbs(t)){const e=x?{x,l:l||0,z:z??-1}:null;if(at===G.DEPTH_ATTACHMENT||at===G.DEPTH_STENCIL_ATTACHMENT)f.d=e;else f.c[at-G.COLOR_ATTACHMENT0]=e;}};
wrap('framebufferTexture2D',function(o,a){attach(a[0],a[1],a[3],a[4]);return o.apply(this,a);});wrap('framebufferTextureLayer',function(o,a){attach(a[0],a[1],a[2],a[3],a[4]);return o.apply(this,a);});wrap('framebufferRenderbuffer',function(o,a){attach(a[0],a[1],a[3],0);return o.apply(this,a);});
wrap('bindRenderbuffer',function(o,a){S.rb=a[1];return o.apply(this,a);});wrap('renderbufferStorage',function(o,a){Object.assign(S.rb.r,{f:a[1],w:a[2],h:a[3],ms:0});return o.apply(this,a);});wrap('renderbufferStorageMultisample',function(o,a){Object.assign(S.rb.r,{ms:a[1],f:a[2],w:a[3],h:a[4]});return o.apply(this,a);});
wrap('drawBuffers',function(o,a){S.fbD.db=a[0].slice();return o.apply(this,a);});wrap('readBuffer',function(o,a){S.fbR.rb=a[0];return o.apply(this,a);});
// settings
wrap('viewport',function(o,a){S.vp=a.slice();return o.apply(this,a);});wrap('scissor',function(o,a){S.sc=a.slice();return o.apply(this,a);});wrap('enable',function(o,a){S.en.add(a[0]);return o.apply(this,a);});wrap('disable',function(o,a){S.en.delete(a[0]);return o.apply(this,a);});
wrap('blendFunc',function(o,a){S.bs=[a[0],a[1],a[0],a[1]];return o.apply(this,a);});wrap('blendFuncSeparate',function(o,a){S.bs=a.slice();return o.apply(this,a);});wrap('blendEquation',function(o,a){S.be=[a[0],a[0]];return o.apply(this,a);});wrap('blendEquationSeparate',function(o,a){S.be=a.slice();return o.apply(this,a);});wrap('blendColor',function(o,a){S.bc=a.slice();return o.apply(this,a);});
wrap('depthMask',function(o,a){S.dm=!!a[0];return o.apply(this,a);});wrap('depthFunc',function(o,a){S.df=a[0];return o.apply(this,a);});wrap('cullFace',function(o,a){S.cf=a[0];return o.apply(this,a);});wrap('frontFace',function(o,a){S.ff=a[0];return o.apply(this,a);});wrap('colorMask',function(o,a){S.cm=a.map(Boolean);return o.apply(this,a);});wrap('polygonOffset',function(o,a){S.po=a.slice();return o.apply(this,a);});wrap('clearColor',function(o,a){S.cc=a.slice();return o.apply(this,a);});wrap('clearDepth',function(o,a){S.cd=a[0];return o.apply(this,a);});
// painters and their values
wrap('shaderSource',function(o,a){a[0].src=a[1];return o.apply(this,a);});
wrap('attachShader',function(o,a){(a[0].sh||=[]).push(a[1].src);a[0].nm||=(a[1].nm||'').replace(/\.[vf]s$/,'');return o.apply(this,a);});
wrap('transformFeedbackVaryings',function(o,a){a[0].tfv=a[1].slice();return o.apply(this,a);});
wrap('useProgram',function(o,a){S.prog=a[0];return o.apply(this,a);});
const own=new Map();
function look(g,p){if(p.u)return p.u;const U=p.u={by:{},list:[],size:0,smp:[],attr:[]};for(let i=0,n=O.getProgramParameter.call(g,p,G.ACTIVE_UNIFORMS);i<n;i++){const q=O.getActiveUniform.call(g,p,i),nm=q.name.replace(/\[0\]$/,''),c=({0x1406:1,0x8B50:2,0x8B51:3,0x8B52:4,0x8B5A:4,0x8B5B:9,0x8B5C:16,0x1404:1,0x8B56:1,0x8B53:2,0x8B54:3,0x8B55:4,0x1405:1})[q.type];if(c){const e={n:nm,t:q.type,s:q.size,c,o:U.size};U.size+=c*q.size;U.by[nm]=e;U.list.push(e);}else{const e={n:nm,t:q.type,unit:0,smp:1};U.by[nm]=e;U.smp.push(e);}}
 U.v=new Float32Array(U.size);for(let i=0,n=O.getProgramParameter.call(g,p,G.ACTIVE_ATTRIBUTES);i<n;i++){const q=O.getActiveAttrib.call(g,p,i);if(/^gl_/.test(q.name))continue;U.attr.push([q.name,O.getAttribLocation.call(g,p,q.name)]);}
 // values that were set before anybody looked
 for(const e of U.list){for(let j=0;j<e.s;j++){const l=O.getUniformLocation.call(g,p,e.s>1?e.n+'['+j+']':e.n);let v=O.getUniform.call(g,p,l);if(v===true)v=1;if(v===false)v=0;if(typeof v==='number')U.v[e.o+j*e.c]=v;else U.v.set(v,e.o+j*e.c);}}for(const e of U.smp)e.unit=O.getUniform.call(g,p,O.getUniformLocation.call(g,p,e.n));
 const key=p.sh.join('\u0001')+(p.tfv||'');let id=own.get(key);if(id===undefined){id=R.progs.length;own.set(key,id);R.progs.push({nm:p.nm||'?',vs:p.sh[0],fs:p.sh[1],tf:p.tfv||null,uni:U.list.map(e=>[e.n,e.t,e.s,e.o,e.c]),size:U.size,smp:U.smp.map(e=>[e.n,e.t]),attr:U.attr});}p.id=id;return U;}
wrap('getUniformLocation',function(o,a){const l=o.apply(this,a);if(l)l.r={p:a[0],n:a[1]};return l;});
const put=(l,v)=>{if(!l)return;const p=l.r.p,m=l.r.n.match(/^(.*?)(?:\[(\d+)\])?$/),e=p.u&&p.u.by[m[1]];if(!e)return;if(e.smp){e.unit=typeof v==='number'?v:v[0];return;}const at=e.o+(m[2]||0)*e.c;if(typeof v==='number'||typeof v==='boolean')p.u.v[at]=+v;else for(let i=0;i<v.length&&at+i<e.o+e.c*e.s;i++)p.u.v[at+i]=v[i];};
for(const k of Object.keys(O))if(/^uniform(Matrix)?\d/.test(k))wrap(k,function(o,a){const m=/Matrix/.test(k),vec=/v$/.test(k);put(a[0],m?a[2]:vec?a[1]:a.length>2?a.slice(1):a[1]);return o.apply(this,a);});
// blobs: every different piece of data once
const hash=u=>{let h=2166136261>>>0,g=5381;const n=u.length;for(let i=0;i<n;i++){h=Math.imul(h^u[i],0x9E3779B1);h^=h>>>15;g=Math.imul(g+u[i]|0,0x85EBCA77);g=g<<13|g>>>19;}h>>>=0;g>>>=0;return h+':'+g+':'+n;};
const blob=b=>{const u=new Uint8Array(b.buffer,b.byteOffset,b.byteLength),w=b.byteOffset%4===0&&b.byteLength%4===0?new Uint32Array(b.buffer,b.byteOffset,b.byteLength/4):u,k=hash(w)+(w===u?'b':'');let i=R.blobKey.get(k);if(i===undefined){i=R.nBlob=(R.nBlob??-1)+1;R.blobKey.set(k,i);const c=u.slice();R.blobs.push([i,c]);R.bytes+=c.length;}return i;};R.blob=blob;
const op=q=>{const k=JSON.stringify(q);let i=R.opKey.get(k);if(i===undefined){i=R.ops.length;R.opKey.set(k,i);R.ops.push(q);}return i;};
// contents of a buffer as it is now
const bufName=(g,b)=>{const r=b.r;r.used=R.pic;if(r.gpu)return'G'+r.id;const nm=r.pic===R.pic&&r.nth?r.id+'.'+r.nth:''+r.id;if(r.key===null){const was=O.getParameter.call(g,G.COPY_READ_BUFFER_BINDING),d=new Uint8Array(r.size);O.bindBuffer.call(g,G.COPY_READ_BUFFER,b);O.getBufferSubData.call(g,G.COPY_READ_BUFFER,0,d);O.bindBuffer.call(g,G.COPY_READ_BUFFER,was);r.key=blob(d);}
 if(R.cur.bufs[nm]===undefined)R.cur.bufs[nm]=r.key;return nm;};
const texUse=(g,x)=>{const r=x.r;if(!r.wr&&!r.snap){r.snap='T'+r.id+'.'+(r.cpu||0);if(!R.need[r.snap])R.need[r.snap]=R.shot(g,x);}if(!r.wr)R.cur.texs[r.id]=r.snap;return r.id;};
const fbKey=f=>({c:[0,1,2,3].map(i=>{const on=f.db[i]!==undefined&&f.db[i]!==G.NONE,e=f.c[i];return on&&e?[e.x.r.id,e.l,e.z]:null;}),d:f.d?[f.d.x.r.id,f.d.l,f.d.z]:null,s:f.id===0?1:0});
const written=(g,f)=>{for(const i in f.c){const e=f.c[i];if(!e)continue;const on=f.db[i]!==undefined&&f.db[i]!==G.NONE;if(on&&!e.x.r.rb){if(!e.x.r.wr&&!e.x.r.snap&&!e.x.r.fresh)texUse(g,e.x);e.x.r.wr=true;}}if(f.d&&!f.d.x.r.rb){if(!f.d.x.r.wr&&!f.d.x.r.snap)texUse(g,f.d.x);f.d.x.r.wr=true;}};
const state=()=>{const e=S.en;return{b:e.has(G.BLEND)?[...S.bs,...S.be,...(S.bs.some(x=>x>=0x8001&&x<=0x8004)?S.bc:[])]:0,z:e.has(G.DEPTH_TEST)?[S.df,S.dm?1:0]:0,c:e.has(G.CULL_FACE)?S.cf:0,f:S.ff,m:S.cm.map(Number).join(''),a:e.has(G.SAMPLE_ALPHA_TO_COVERAGE)?1:0,p:e.has(G.POLYGON_OFFSET_FILL)?S.po.slice():0};};
const box=()=>S.en.has(G.SCISSOR_TEST)?S.sc.slice():0;
// a name for this draw that is the same in every session
const pname=p=>p.key||=p.nm+'.'+quick(new TextEncoder().encode(p.sh.join('|')+(p.tfv||'')));
// things that are drawn in the order of their distance are told apart by where they stand
const ROOM=['uEdW','uKs'];           // which room of the wood it is (most painters have neither)
const TAG={field:['uTile'],five:['uM'],rcar:['uM'],bowsp:['uM'],shell0:['uC','uS','uV0'],shell1:['uA','uB'],shell2:['uL','uFl','uDi'],bird:['uM']};
const STAYS=new Set(['rdep','gstrawd','rlockd','rgl','skin','gskin']);   // she herself, and light that is worked out in turns: not by the view
const SOFT=.35;                    // a little out of the straight is still better than standing still
const tag=(p,U)=>{const T=TAG[p.nm]||ROOM;const a=[];for(const n of T){const e=U.by[n];if(e)for(let i=0;i<e.c*e.s;i++)a.push(Math.round(U.v[e.o+i]*64));}return a.length?'@'+quick(Int32Array.from(a)):'';};
const dname=(p,U,mode,first,idx)=>{const f=S.fbD,e=f.c[0]||f.d||f.c[1],x=e&&e.x.r;return pname(p)+(S.tf&&S.tf.go?'':'|'+(x?x.w+'x'+x.h+'.'+x.f+'.'+e.l+(e.z>=0?'.'+e.z:''):'s')+(S.ff===0x900?'m':''))+'|'+U.attr.map(([n,l])=>{const a=S.vao.at[l];return a&&a.on&&a.b?(a.b.r.h||'g')+'.'+a.o:'-';}).join(',')+'|'+(idx?S.vao.eb.r.h||'g':'')+'.'+first+'.'+mode+tag(p,U);};
function draw(g,mode,cnt,inst,first,idx){const p=S.prog,U=look(g,p),f=S.fbD;if(f.id===0&&p.nm==='silhouette')return;
 if(R.probe){const k=dname(p,U,mode,first,idx),c=R.probe.seen[k]=(R.probe.seen[k]||0)+1;if(R.probe.vals)R.probe.list.push([k+'#'+c,U.v.slice(),p]);
  // what is picked and sorted for this direction: the contents of small stores that are filled for every picture
  if(R.probe.views&&!STAYS.has(p.nm)&&!(S.tf&&S.tf.go)){const d=[];for(const[n,l]of U.attr){const e=S.vao.at[l];if(!e||!e.on||!e.b||e.b.r.h!=='d'||e.b.r.gpu||e.b.r.size>3e5||d.some(x=>x[0]===e.b.r.id))continue;const r=e.b.r;if(!r.cp){const was=O.getParameter.call(g,G.COPY_READ_BUFFER_BINDING),u=new Uint8Array(r.size);O.bindBuffer.call(g,G.COPY_READ_BUFFER,e.b);O.getBufferSubData.call(g,G.COPY_READ_BUFFER,0,u);O.bindBuffer.call(g,G.COPY_READ_BUFFER,was);r.cp=[hash(new Uint32Array(u.buffer,0,u.length>>2)),u];}d.push([r.id,n,...r.cp]);}if(d.length)R.probe.views.set(k+'#'+c,[cnt,inst,d]);}
  return;}const q={k:S.tf&&S.tf.go?'feed':'draw',p:p.id,mode,at:[],tx:{},off:first};
 for(const[n,l]of U.attr){const e=S.vao.at[l];if(!e||!e.on||!e.b){q.at.push([n,-1,...(S.cv[l]||[0,0,0,1])]);continue;}q.at.push([n,bufName(g,e.b),e.c,e.t,e.n?1:0,e.s,e.o,e.d||0,e.i?1:0]);}
 if(idx)q.ix=[bufName(g,S.vao.eb),idx];
 for(const e of U.smp){const u=S.units[e.unit]||{},x=e.t===0x8B5F||e.t===0x8DCB||e.t===0x8DD3?u['3']:e.t===0x8DC1?u['A']:u['2'];if(!x){q.tx[e.n]=null;continue;}const s=x.r.sp;q.tx[e.n]=[texUse(g,x),s[0x2801]??0x2702,s[0x2800]??0x2601,s[0x2802]??0x2901,s[0x2803]??0x2901,s[0x884C]?s[0x884D]??0x203:0,s[0x84FE]??1];}
 const u=U.size?blob(U.v):-1;
 if(q.k==='feed'){const b=S.tf.b;q.out=['G'+b.b.r.id,b.o||0,b.b.r.size];b.b.r.gpu=true;b.b.r.key=null;}else{q.fb=fbKey(f);q.vp=S.vp.slice();q.sc=box();q.st=state();q.fbs=undefined;}
 const k=dname(p,U,mode,first,idx),c=R.cur.seen[k]=(R.cur.seen[k]||0)+1;R.cur.ops.push([op(q),u,cnt,inst,R.names?R.nameId(k+'#'+c):-1]);if(q.k==='draw')written(g,f);}
R.nameId=k=>{let i=R.nameKey.get(k);if(i===undefined){i=R.nameList.length;R.nameKey.set(k,i);R.nameList.push(k);}return i;};R.nameKey=new Map();R.nameList=[];
for(const[k,i]of[['drawArrays',-1],['drawArraysInstanced',3],['drawElements',-1],['drawElementsInstanced',4]])wrap(k,function(o,a){const el=/Elements/.test(k),inst=i<0?0:a[i];if((R.on||R.probe)&&(i<0||inst>0))el?draw(this,a[0],a[1],inst,a[3],a[2]):draw(this,a[0],a[2],inst,a[1],0);if(!R.dry)return o.apply(this,a);});
// feedback
wrap('createTransformFeedback',function(o,a){const t=o.apply(this,a);t.r={b:null,go:false};return t;});const TF0={b:null,go:false};S.tf=TF0;
wrap('bindTransformFeedback',function(o,a){S.tf=a[1]?a[1].r:TF0;return o.apply(this,a);});wrap('bindBufferBase',function(o,a){if(a[0]===G.TRANSFORM_FEEDBACK_BUFFER)S.tf.b=a[2]?{b:a[2],o:0}:null;return o.apply(this,a);});wrap('bindBufferRange',function(o,a){if(a[0]===G.TRANSFORM_FEEDBACK_BUFFER)S.tf.b=a[2]?{b:a[2],o:a[3]}:null;return o.apply(this,a);});
wrap('beginTransformFeedback',function(o,a){S.tf.go=true;return o.apply(this,a);});wrap('endTransformFeedback',function(o,a){S.tf.go=false;if(S.tf.b)S.tf.b.b.r.gpu=true;return o.apply(this,a);});
// the other steps
wrap('clear',function(o,a){if(R.dry)return;if(R.on){const f=S.fbD;if(f.id||1){R.cur.ops.push([op({k:'clear',fb:fbKey(f),m:a[0],c:S.cc,z:S.cd,cm:S.cm.map(Number).join(''),dm:S.dm?1:0,sc:box()}),-1,0,0]);const all=!box();if(a[0]&G.COLOR_BUFFER_BIT&&all&&S.cm.every(Boolean))for(const i in f.c)if(f.c[i]&&f.db[i])f.c[i].x.r.fresh=true;written(this,f);}}return o.apply(this,a);});
wrap('blitFramebuffer',function(o,a){if(R.dry)return;if(R.on){const s=S.fbR,e=s.c[s.rb-G.COLOR_ATTACHMENT0];if(e&&!e.x.r.rb)texUse(this,e.x);R.cur.ops.push([op({k:'blit',from:a[8]&G.COLOR_BUFFER_BIT?e?[e.x.r.id,e.l,e.z]:null:null,fd:a[8]&G.DEPTH_BUFFER_BIT&&s.d?[s.d.x.r.id,s.d.l,s.d.z]:null,fb:fbKey(S.fbD),r:a.slice(0,8),m:a[8],l:a[9]===G.LINEAR?1:0}),-1,0,0]);written(this,S.fbD);}return o.apply(this,a);});
wrap('generateMipmap',function(o,a){const x=cur(a[0]);if(x){x.r.mips=true;if(x.r.lv===1)x.r.lv=1+Math.floor(Math.log2(Math.max(x.r.w,x.r.h,x.r.tg===G.TEXTURE_3D?x.r.d:1)));}if(R.on&&x&&x.r.wr)R.cur.ops.push([op({k:'mip',t:x.r.id}),-1,0,0]);if(R.dry)return;return o.apply(this,a);});
for(const k of['copyTexSubImage2D','copyTexSubImage3D','copyTexImage2D'])wrap(k,function(o,a){if(R.on){const x=cur(a[0]),s=S.fbR,e=s.c[s.rb-G.COLOR_ATTACHMENT0];R.cur.ops.push([op({k:'copy',to:x&&x.r.id,a:a.slice(1),from:e?[e.x.r.id,e.l,e.z]:null}),-1,0,0]);if(x)x.r.wr=true;}return o.apply(this,a);});
// what a texture holds now, every level
R.shot=(g,x)=>{const r=x.r,n=r.snap,arr=r.tg===G.TEXTURE_2D_ARRAY,tp=arr?G.TEXTURE_2D_ARRAY:r.d?G.TEXTURE_3D:G.TEXTURE_2D,keep=()=>{};if(!r.w)return{id:r.id,w:0};const fl=![G.RGBA8,G.R8,G.RG8,G.SRGB8_ALPHA8,G.RGBA,G.RGB8,G.RGB].includes(r.f),dep=[G.DEPTH_COMPONENT24,G.DEPTH_COMPONENT32F,G.DEPTH_COMPONENT16].includes(r.f),ch=dep||[G.R8,G.R16F,G.R32F].includes(r.f)?1:[G.RG8,G.RG16F,G.RG32F].includes(r.f)?2:4;
 const g0=new Map(),q=k=>O.getParameter.call(g,k),was={p:q(G.CURRENT_PROGRAM),va:q(G.VERTEX_ARRAY_BINDING),fd:q(G.DRAW_FRAMEBUFFER_BINDING),fr:q(G.READ_FRAMEBUFFER_BINDING),vp:q(G.VIEWPORT),ac:q(G.ACTIVE_TEXTURE),cm:q(G.COLOR_WRITEMASK)};const caps=[G.BLEND,G.DEPTH_TEST,G.CULL_FACE,G.SCISSOR_TEST,G.SAMPLE_ALPHA_TO_COVERAGE,G.RASTERIZER_DISCARD,G.POLYGON_OFFSET_FILL].filter(c=>O.isEnabled.call(g,c));for(const c of caps)O.disable.call(g,c);
 O.activeTexture.call(g,G.TEXTURE0);const b2=q(G.TEXTURE_BINDING_2D),b3=q(G.TEXTURE_BINDING_3D),cmp=x.r.sp[0x884C];
 if(!R.rp){const mk=d3=>{const p=O.createProgram.call(g),s=(t,x)=>{const q=O.createShader.call(g,t);O.shaderSource.call(g,q,x);O.compileShader.call(g,q);O.attachShader.call(g,p,q)};s(G.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}');s(G.FRAGMENT_SHADER,'#version 300 es\nprecision highp float;precision highp sampler2D;precision highp sampler3D;precision highp sampler2DArray;uniform '+(d3===2?'sampler2DArray':d3?'sampler3D':'sampler2D')+' t;uniform int z,l,e;out vec4 o;void main(){o=texelFetch(t,'+(d3?'ivec3(ivec2(gl_FragCoord.xy),z)':'ivec2(gl_FragCoord.xy)')+',l);if(e==1)o.rgb=mix(o.rgb*12.92,1.055*pow(max(o.rgb,1e-6),vec3(1./2.4))-.055,step(.0031308,o.rgb));}');O.linkProgram.call(g,p);return p};R.rp=[mk(0),mk(1),mk(2)];R.rv=O.createVertexArray.call(g);}
 const p=R.rp[arr?2:r.d?1:0],bA=q(G.TEXTURE_BINDING_2D_ARRAY);O.useProgram.call(g,p);O.bindVertexArray.call(g,R.rv);O.colorMask.call(g,true,true,true,true);O.bindTexture.call(g,tp,x);if(cmp)O.texParameteri.call(g,tp,0x884C,G.NONE);const m0=O.getTexParameter.call(g,tp,0x2801),m1=O.getTexParameter.call(g,tp,0x2800);if(fl){O.texParameteri.call(g,tp,0x2801,r.lv>1?0x2700:G.NEAREST);O.texParameteri.call(g,tp,0x2800,G.NEAREST);}
 const levels=r.lv>1&&r.mips?r.lv:1,L=[];for(let l=0;l<levels;l++){const w=Math.max(1,r.w>>l),h=Math.max(1,r.h>>l),d=arr?r.d:r.d?Math.max(1,r.d>>l):1,t=O.createTexture.call(g),fb=O.createFramebuffer.call(g);O.activeTexture.call(g,G.TEXTURE1);const k=q(G.TEXTURE_BINDING_2D);O.bindTexture.call(g,G.TEXTURE_2D,t);O.texStorage2D.call(g,G.TEXTURE_2D,1,fl?G.RGBA32F:G.RGBA8,w,h);O.bindTexture.call(g,G.TEXTURE_2D,k);O.activeTexture.call(g,G.TEXTURE0);O.bindFramebuffer.call(g,G.FRAMEBUFFER,fb);O.framebufferTexture2D.call(g,G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,t,0);O.viewport.call(g,0,0,w,h);
  const A=fl?Float32Array:Uint8Array,out=new A(w*h*d*ch),px=new A(w*h*4);O.uniform1i.call(g,O.getUniformLocation.call(g,p,'l'),l);O.uniform1i.call(g,O.getUniformLocation.call(g,p,'e'),r.f===G.SRGB8_ALPHA8?1:0);for(let z=0;z<d;z++){O.uniform1i.call(g,O.getUniformLocation.call(g,p,'z'),z);O.drawArrays.call(g,G.TRIANGLES,0,3);O.readPixels.call(g,0,0,w,h,G.RGBA,fl?G.FLOAT:G.UNSIGNED_BYTE,px);const o=z*w*h*ch;if(ch===4)out.set(px,o);else for(let i=0;i<w*h;i++)for(let c=0;c<ch;c++)out[o+i*ch+c]=px[i*4+c];}
  L.push(blob(out));O.deleteTexture.call(g,t);O.deleteFramebuffer.call(g,fb);}
 if(fl){O.texParameteri.call(g,tp,0x2801,m0);O.texParameteri.call(g,tp,0x2800,m1);}if(cmp)O.texParameteri.call(g,tp,0x884C,cmp);
 O.bindTexture.call(g,G.TEXTURE_2D,b2);O.bindTexture.call(g,G.TEXTURE_3D,b3);O.bindTexture.call(g,G.TEXTURE_2D_ARRAY,bA);O.activeTexture.call(g,was.ac);O.useProgram.call(g,was.p);O.bindVertexArray.call(g,was.va);O.bindFramebuffer.call(g,G.DRAW_FRAMEBUFFER,was.fd);O.bindFramebuffer.call(g,G.READ_FRAMEBUFFER,was.fr);O.viewport.call(g,...was.vp);O.colorMask.call(g,...was.cm);for(const c of caps)O.enable.call(g,c);
 return{id:r.id,fl:fl?1:0,ch,dep:dep?1:0,L};};
R.begin=n=>{R.pic=n;R.cur={n,ops:[],bufs:{},texs:{},seen:{}};R.on=true;};R.end=()=>{R.on=false;delete R.cur.seen;R.pics.push(R.cur);};
R.keys=()=>[...R.blobKey].map(([k])=>k);R.lists=()=>({names:R.nameList,keys:R.keys(),progs:R.progs,ops:R.ops,pics:R.pics,shots:R.need,tex:R.tex.map(t=>{const r=t.r;return{id:r.id,w:r.w,h:r.h,d:r.d||0,f:r.f,lv:r.lv||1,ms:r.ms||0,rb:r.rb||0,arr:r.tg===G.TEXTURE_2D_ARRAY?1:0};})});
// ---- the measuring pass: how every number follows the turn (see stage.gd, turn_basis)
R.basis=(m,turn)=>{const r=[m[0],m[1],m[2],m[4],m[5],m[6],m[8],m[9],m[10]],t=[m[12],m[13],m[14]];return[...r,...t,...[0,1,2].map(i=>-(m[i*4]*t[0]+m[i*4+1]*t[1]+m[i*4+2]*t[2])),sstep(.03,.35,turn),sstep(.035,.42,turn),sstep(.03,.8,turn)];};
// least squares by the smallest solution (few directions may be missing: she is turned round one point)
R.solver=F=>{const K=F.length,N=F[0].length,A=Array.from({length:K},(_,i)=>Array.from({length:K},(_,j)=>{let s=0;for(let k=0;k<N;k++)s+=F[i][k]*F[j][k];return s;}));// symmetric: eigenvectors by Jacobi
 const V=A.map((_,i)=>A.map((_,j)=>+(i===j)));for(let it=0;it<60;it++){let off=0;for(let p=0;p<K;p++)for(let q=p+1;q<K;q++){const x=A[p][q];off+=x*x;if(Math.abs(x)<1e-15)continue;const th=(A[q][q]-A[p][p])/(2*x),t=Math.sign(th||1)/(Math.abs(th)+Math.sqrt(th*th+1)),c=1/Math.sqrt(t*t+1),s=t*c;for(let k=0;k<K;k++){const a=A[k][p],b=A[k][q];A[k][p]=c*a-s*b;A[k][q]=s*a+c*b;}for(let k=0;k<K;k++){const a=A[p][k],b=A[q][k];A[p][k]=c*a-s*b;A[q][k]=s*a+c*b;}for(let k=0;k<K;k++){const a=V[k][p],b=V[k][q];V[k][p]=c*a-s*b;V[k][q]=s*a+c*b;}}if(off<1e-22)break;}
 const top=Math.max(...A.map((r,i)=>r[i]));// P[j][k]: part of pass k in factor j
 return Array.from({length:N},(_,j)=>Array.from({length:K},(_,k)=>{let s=0;for(let e=0;e<K;e++){if(A[e][e]<top*1e-11)continue;let w=0;for(let i=0;i<K;i++)w+=F[i][j]*V[i][e];s+=w*V[k][e]/A[e][e];}return s;}));};
R.measure={key:new Map(),list:[],bad:{}};
// a number known from some directions only: the eye's place, the turn, or both together must explain it exactly
R.few=(F,ds)=>{const m=Math.max(...ds.map(d=>Math.abs(d[1])));for(const B of[[12,13,14],[9,10,11],[0,1,2,3,4,5,6,7,8],[0,1,2,3,4,5,6,7,8,9,10,11]]){const n=B.length;if(ds.length<n+2)continue;
  const A=B.map(a=>[...B.map(b=>{let s=0;for(const[j]of ds)s+=F[j][a]*F[j][b];return s;}),ds.reduce((s,[j,d])=>s+F[j][a]*d,0)]),t=A.reduce((s,r,i)=>s+r[i],0)/n*1e-9;A.forEach((r,i)=>{r[i]+=t;});
  for(let i=0;i<n;i++){let q=i;for(let r=i;r<n;r++)if(Math.abs(A[r][i])>Math.abs(A[q][i]))q=r;[A[i],A[q]]=[A[q],A[i]];if(!A[i][i])break;for(let r=0;r<n;r++)if(r!==i){const f=A[r][i]/A[i][i];if(f)for(let c=i;c<=n;c++)A[r][c]-=f*A[i][c];}}
  const C=new Array(F[0].length).fill(0);B.forEach((b,i)=>{C[b]=A[i][n]/A[i][i];});let e=0;for(const[j,d]of ds){let s=0;for(const b of B)s+=C[b]*F[j][b];e=Math.max(e,Math.abs(s-d));}if(e<=m*4e-3+1e-6)return C;}return null;};
R.fit=(passes,mats)=>{const odd=[];// passes[0] is the picture hardly turned at all
 const F=mats.slice(1).map(m=>m.map((v,j)=>v-mats[0][j])),P=R.solver(F),K=F.length,cols=new Map(),out=[],rows=[],base=passes[0],maps=passes.map(l=>new Map(l.map(x=>[x[0],x])));
 const late=[],shared=new Map(),like=new Map(),keep=(k,pairs)=>{if(!pairs.length)return;const s=k+'~'+pairs.join();let id=R.measure.key.get(s);if(id===undefined){id=R.measure.list.length;R.measure.key.set(s,id);R.measure.list.push([k,pairs]);}rows.push(id);},
  lend=(p,v0,pairs)=>{let i=0;for(const u of p.u.list){const n=u.c*u.s,key=u.n+'|'+v0.subarray(u.o,u.o+n).join();if(like.has(key))continue;const q=[];for(i=0;i<pairs.length;i+=2)if(pairs[i]>=u.o&&pairs[i]<u.o+n)q.push([pairs[i]-u.o,pairs[i+1]]);like.set(key,q);}};
 for(const[k,v0,p]of base){if(STAYS.has(p.nm))continue;const vs=maps.slice(1).map(m=>m.get(k));if(vs.some(x=>!x)){late.push([k,v0,p]);continue;}const pairs=[];for(let i=0;i<v0.length;i++){let mv=false;for(const x of vs)if(x[1][i]!==v0[i]){mv=true;break;}if(!mv)continue;const d=vs.map(x=>x[1][i]-v0[i]),key=d.join();let c=cols.get(key);if(c===undefined){const C=P.map(r=>{let s=0;for(let q=0;q<K;q++)s+=r[q]*d[q];return s;});let e=0,a=0;for(let q=0;q<K;q++){let s=0;for(let j=0;j<C.length;j++)s+=C[j]*F[q][j];e=Math.max(e,Math.abs(s-d[q]));a=Math.max(a,Math.abs(d[q]),Math.abs(v0[i])*1e-4);}const ok=e<=a*2e-3+1e-6;c=e<=a*SOFT?out.length:-1;if(c>=0)out.push(C);cols.set(key,c);if(!ok){const u=p.u.list.find(u=>i>=u.o&&i<u.o+u.c*u.s),nm=p.nm+'.'+(u?u.n:i);const b=R.measure.bad[nm]||=[0,0,1e9,0];b[0]++;b[1]=Math.max(b[1],e/a);b[2]=Math.min(b[2],R.pic);b[3]=Math.max(b[3],R.pic);}}
   if(c>=0)pairs.push(i,c);else odd.push([k,i]);}lend(p,v0,pairs);keep(k,pairs);}
 // what is drawn in other parts when it is seen from elsewhere: each of its values goes by another one of the same name that was just the same
 for(const[k,v0,p]of late){const pairs=[],there=[],sig=maps.slice(1).map(m=>+m.has(k)).join(''),same=shared.get(sig)||shared.set(sig,new Map()).get(sig);maps.slice(1).forEach((m,i)=>{const x=m.get(k);if(x)there.push([i,x[1]]);});
  for(const u of p.u.list){const n=u.c*u.s,q=like.get(u.n+'|'+v0.subarray(u.o,u.o+n).join());if(q){for(const[i,c]of q)pairs.push(u.o+i,c);continue;}
   // nothing like it: worked out from the directions where it is drawn, by few numbers so that it can be trusted elsewhere too
   for(let i=u.o;i<u.o+n;i++){if(there.every(([,x])=>x[i]===v0[i]))continue;const w=there.map(([j,x])=>x[i]-v0[i]),key=w.join();let c=same.get(key);if(c===undefined){const C=R.few(F,there.map(([j],q)=>[j,w[q]]));c=C?out.length:-1;if(C)out.push(C);same.set(key,c);}if(c>=0)pairs.push(i,c);}}keep(k,pairs);}
 return{rows,cols:new Float32Array(out.flat()),n:out.length,odd};};
})();
