// node moving.mjs <game dist folder> <out folder> <first:last:step> : what moves on the farm, picture by picture (run it like rider.mjs, after it).
// Animals, sails, washing and train: the browser game makes them anew as one big shape. Here the triangles of all those shapes are matched: what never moves becomes one still shape
// (still_<part>.bin), the rest is kept like the poses of the girl (pose_, posefix_, poseix_<part>.bin) and written into rider.json as well.
// Chimney smoke, steam and mist: the places of all puffs in every picture (puffs_<part>.bin, moving.json).
import {createRequire} from 'node:module';import {createServer} from 'node:http';import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';import {join,resolve} from 'node:path';
const {chromium}=createRequire(join(process.cwd(),'x.js'))('playwright');
const[dist,out,range]=process.argv.slice(2),[A,B,ST]=range.split(':').map(Number);mkdirSync(out,{recursive:true});
const server=createServer((q,r)=>{if(q.method==='POST'){const c=[];q.on('data',d=>c.push(d));q.on('end',()=>{writeFileSync(join(out,q.url.slice(1).replace(/[^\w.-]/g,'_')),Buffer.concat(c));r.end('ok')});return;}
 if(q.url==='/'){r.setHeader('Content-Type','text/html');return r.end('<canvas></canvas>')}try{r.setHeader('Content-Type','application/javascript');r.end(readFileSync(resolve(dist)+q.url))}catch{r.writeHead(404);r.end()}}).listen(0,'127.0.0.1');
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--use-angle=metal']});
try{const p=await b.newPage();p.on('pageerror',e=>console.log(String(e).slice(0,400)));p.on('console',m=>m.type()==='error'&&!/404/.test(m.text())&&console.log(m.text().slice(0,300)));await p.goto('http://127.0.0.1:'+server.address().port+'/');
 await p.addScriptTag({content:'const ASSETS={};'});
 await p.evaluate(()=>{const P=WebGL2RenderingContext.prototype,R=self.REC={P:{},tex:new Map(),buf:new Map(),on:null};for(const k of Object.getOwnPropertyNames(P)){const d=Object.getOwnPropertyDescriptor(P,k);if(typeof d.value==='function')R.P[k]=d.value;}const O=R.P;let n=0;
  const T=(g,t)=>O.getParameter.call(g,t===g.TEXTURE_3D?g.TEXTURE_BINDING_3D:g.TEXTURE_BINDING_2D),info=(g,t)=>{const x=T(g,t);let i=R.tex.get(x);if(!i&&x)R.tex.set(x,i={id:n++,x});return i||{}};
  P.texStorage2D=function(t,l,f,w,h){Object.assign(info(this,t),{w,h,f,v:1});return O.texStorage2D.apply(this,arguments)};P.texStorage3D=function(t,l,f,w,h,d){Object.assign(info(this,t),{w,h,d,f,v:1});return O.texStorage3D.apply(this,arguments)};
  P.texImage2D=function(t,l,f,w,h){if(l===0){if(typeof h==='number'&&arguments.length>6)Object.assign(info(this,t),{w,h,f});else{const s=arguments[5];Object.assign(info(this,t),{w:s.width,h:s.height,f});}const i=info(this,t);i.v=(i.v||0)+1}return O.texImage2D.apply(this,arguments)};
  P.bufferData=function(t,d){const r=O.bufferData.apply(this,arguments),x=O.getParameter.call(this,t===this.ARRAY_BUFFER?this.ARRAY_BUFFER_BINDING:t===this.ELEMENT_ARRAY_BUFFER?this.ELEMENT_ARRAY_BUFFER_BINDING:this.ARRAY_BUFFER_BINDING);let i=R.buf.get(x);if(!i)R.buf.set(x,i={id:n++,v:0});i.v++;i.size=typeof d==='number'?d:d.byteLength;return r};
  P.attachShader=function(p,s){(p.sh||=[]).push(O.getShaderSource.call(this,s));return O.attachShader.call(this,p,s)};
  for(const k of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])P[k]=function(...a){if(R.on)R.on(this,k,a);return O[k].apply(this,a)};});
 for(const f of['scene','render',...Array.from({length:13},(_,i)=>'data/'+String(i).padStart(2,'0')).filter(x=>x!=='data/04')])await p.addScriptTag({url:'/'+f+'.js'});
 p.on('console',m=>console.log(m.text()));
 const res=await p.evaluate(async({A,B,ST})=>{const R=REC,O=R.P,sh0=shader;shader=(t,s,n)=>{const r=sh0(t,s,n);r.nm=n;return r};const cv=document.querySelector('canvas');await loadAssets();cv.height=540;cv.width=960;
  const A0=WebGL2RenderingContext.prototype.attachShader;WebGL2RenderingContext.prototype.attachShader=function(p,s){p.nm||=(s.nm||'').replace(/\.[vf]s$/,'');return A0.call(this,p,s)};
  boot(cv,{q:1,fg:1,sm:1024,keep:true});FINE=0;self.farmIdle=false;{const b=FARM.build;FARM.build=function(f){if(!self.keepFarm){this.built=-1;return b.call(this,f);}};}const post=(n,d)=>fetch('/'+n,{method:'POST',body:d}),g=gl;let pic=0,nth;
  const bytes=b=>{const w=O.getParameter.call(g,g.COPY_READ_BUFFER_BINDING);O.bindBuffer.call(g,g.COPY_READ_BUFFER,b);const d=new Uint8Array(O.getBufferParameter.call(g,g.COPY_READ_BUFFER,g.BUFFER_SIZE));O.getBufferSubData.call(g,g.COPY_READ_BUFFER,0,d);O.bindBuffer.call(g,g.COPY_READ_BUFFER,w);return new Float32Array(d.buffer);};
  const PUFF={farmsmoke:1,tpuff:2,slopemist:1},SHAPE={farm:13,tline:10},puffs={},shapes={farm:new Map(),tline:new Map()};const bits=new Float32Array(1),bi=new Uint32Array(bits.buffer);
  // the list of triangles of a shape: the farm as it stands at the start, then the petals and straws whirled up later, one piece after the other
  const master={farm:{poses:new Map(),T:0},tline:{poses:new Map(),T:0}};
  // petals have 48 triangles, straws 6. Which piece is which: every list is laid beside the one three pictures later, in order, so that all pieces together move least
  const pieces=(f,w,from,to)=>{const L=[];for(let t=from;t<to;){const o=t*3*w,straw=Math.abs(f[o+8]-.408)<.01,n=straw?6:48,m=[0,0,0];for(let v=0;v<n*3;v++)for(let c=0;c<3;c++)m[c]+=f[o+v*w+c]/(n*3);L.push({t,n,k:[f[o+6],f[o+7],f[o+8]].map(x=>Math.round(x*100)).join(),m});t+=n;}return L;};
  const lay=(M,w)=>{const P=[...M.poses].sort((a,b)=>b[0]-a[0]),base=Math.min(...P.map(x=>x[1][0].length/w/3));M.T=Math.max(...P.map(x=>x[1][0].length/w/3));let late=null;
   for(const[pc,e]of P){const f=e[0],N=f.length/w/3,to=e[1]=Int32Array.from({length:N},(_,i)=>i);if(M.T===base)continue;const E=pieces(f,w,base,N);if(!late){if(N!==M.T)throw new Error('last picture has not all pieces');E.forEach(q=>q.at=q.t);late=E;continue;}
    const n=E.length,m=late.length,C=Array.from({length:n+1},()=>new Float64Array(m+1).fill(1e9));C[0].fill(0);const cost=(a,b)=>a.k!==b.k?1e6:Math.hypot(a.m[0]-b.m[0],a.m[1]-b.m[1],a.m[2]-b.m[2]);
    for(let i=1;i<=n;i++)for(let j=i;j<=m;j++)C[i][j]=Math.min(C[i][j-1],C[i-1][j-1]+cost(E[i-1],late[j-1]));
    for(let i=n,j=m;i>0;j--){if(C[i][j]===C[i][j-1])continue;if(E[i-1].k===late[j-1].k)E[i-1].at=late[j-1].at;else{E[i-1].at=-1e6;M.lost=(M.lost||0)+1;}i--;}E.forEach(q=>{if(q.at<0)q.t0=1});for(const q of E)for(let t=0;t<q.n;t++)to[q.t+t]=q.at<0?-1:q.at+t;M.worst=Math.max(M.worst||0,C[n][m]/Math.max(n,1));late=E.every(q=>q.at>=0)?E:late.map(l=>{const q=E.find(q=>q.at===l.at);return q?{...l,m:q.m}:l;}).filter(l=>E.some(q=>q.at===l.at)||l.keep!==0);}
   return base;};
  const ver={};
  R.on=(g,k,a)=>{const pr=O.getParameter.call(g,g.CURRENT_PROGRAM),nm=pr?.nm;if(!PUFF[nm]&&!SHAPE[nm])return;const vp=O.getParameter.call(g,g.VIEWPORT);if(vp[2]!==960||vp[3]!==540)return;
   const loc=O.getAttribLocation.call(g,pr,nm==='farmsmoke'||SHAPE[nm]?'aP':'iP'),b=O.getVertexAttrib.call(g,loc,g.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING);
   if(PUFF[nm]){const i=nth[nm]=(nth[nm]??-1)+1;if(i>=PUFF[nm])return;const n=nm==='farmsmoke'?a[2]:a[3],f=bytes(b);(puffs[nm+'_'+i]??=[]).push([pic,n,f.slice(0,n*8)]);return;}
   if((pic-A)%ST||nm==='farm'&&pic>207)return;const t1=performance.now();const u=O.getUniformLocation.call(g,pr,'uSway');if(nm==='farm'&&O.getUniform.call(g,pr,u)>0)return;if(nth[nm]||a[2]>3e5||a[2]<3e4)return;nth[nm]=1;
   const w=SHAPE[nm],n=a[2],f=bytes(b).slice(0,n*w),M=master[nm];M.poses.set(pic,[f]);self.layT=(self.layT||0)+performance.now()-t1;};
  const t0=performance.now();for(pic=1;pic<=B;pic++){nth={};self.keepFarm=(pic-A)%ST!==0||pic>207;/* later the farm lies behind her */drawFlight(pic);}console.log('drawn',performance.now()-t0,'matching',self.layT);R.on=null;
  const info={parts:{},puffs:{},note:[]};
  for(const nm in master){const M=master[nm],w=SHAPE[nm],pics=[...M.poses.keys()],base=lay(M,w),T=M.T;const first=new Array(T),move=new Uint8Array(T).fill(1,base);
   for(const[,[f,to]]of M.poses)for(let t=0;t<to.length;t++){const m=to[t],o=t*3*w;if(m<0)continue;if(!first[m]){first[m]=f.subarray(o,o+3*w);continue;}if(!move[m]){const r=first[m];for(let v=0;v<3&&!move[m];v++)for(let c=0;c<3;c++)if(Math.abs(r[v*w+c]-f[o+v*w+c])>.0015){move[m]=1;break;}}}
   const still=[],go=[];for(let t=0;t<T;t++)(move[t]?go:still).push(t);const F=new Float32Array(still.length*3*w);still.forEach((t,i)=>F.set(first[t],i*3*w));await post('still_'+nm+'.bin',new Uint8Array(F.buffer));
   const lastF=M.poses.get(pics[pics.length-1])[0],whole=T>base?pieces(lastF,w,base,T).map(q=>({...q,at:q.t})):[];
   // points that stay together are one
   const key=new Map(),ix=[],pts=[];go.forEach(t=>{const r=first[t];for(let v=0;v<3;v++){let k=t<base?'':(whole.findIndex(q=>t>=q.at&&t<q.at+q.n)+'/');for(let c=0;c<Math.min(w,10);c++)k+=Math.round(r[v*w+c]*(c<3?4000:c<6?60:200))+',';let p=key.get(k);if(p===undefined){key.set(k,p=pts.length);pts.push([t,v]);}ix.push(p);}});
   const n=pts.length,st=w===13?4:4,X=new Float32Array(n*st);pts.forEach(([t,v],i)=>{for(let c=0;c<st;c++)X[i*st+c]=first[t][v*w+6+c];});
   let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const t of go)for(const[,[f,to]]of[...M.poses].slice(0,1))0;for(const[,[f,to]]of M.poses)for(let t=0;t<to.length;t++)if(move[to[t]])for(let v=0;v<3;v++)for(let c=0;c<3;c++){const x=f[(t*3+v)*w+c];if(x<lo[c])lo[c]=x;if(x>hi[c])hi[c]=x;}
   const H=Math.max(...[0,1,2].map(c=>hi[c]-lo[c]))/2+.01,mid=[0,1,2].map(c=>(hi[c]+lo[c])/2),P=new Uint16Array(pics.length*n*4),e=x=>Math.max(0,Math.min(65535,Math.round((x/H*.5+.5)*65535)));let last=null;
   // a petal or straw that does not fly yet is a mere point at the place where it will start
   const mids=new Map(),start=(t,c)=>{const q=whole.find(q=>t>=q.at&&t<q.at+q.n);let m=mids.get(q.at);if(!m){m=[0,0,0];for(let i=0;i<q.n;i++)for(let v=0;v<3;v++)for(let d=0;d<3;d++)m[d]+=first[q.at+i][v*w+d]/(q.n*3);mids.set(q.at,m);}return m[c];};
   const back=new Float32Array(T*3*6);for(const t of go)for(let v=0;v<3;v++)for(let c=0;c<6;c++)back[(t*3+v)*6+c]=t<base||c>2?first[t][v*w+c]:start(t,c);
   pics.forEach((pc,s)=>{const[f,to]=M.poses.get(pc);for(let t=0;t<to.length;t++){const m=to[t];if(move[m])for(let v=0;v<3;v++)for(let c=0;c<6;c++)back[(m*3+v)*6+c]=f[(t*3+v)*w+c];}
    for(let i=0;i<n;i++){const o=(pts[i][0]*3+pts[i][1])*6,x=back[o+3],y=back[o+4],z=back[o+5],l=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;let a=x/l,b=y/l;if(z<0){const s=a;a=(1-Math.abs(b))*(s>=0?1:-1);b=(1-Math.abs(s))*(b>=0?1:-1);}const k=(s*n+i)*4;for(let c=0;c<3;c++)P[k+c]=e(back[o+c]-mid[c]);P[k+3]=Math.round((a*.5+.5)*255)*256+Math.round((b*.5+.5)*255);}});
   await post('pose_'+nm+'.bin',new Uint8Array(P.buffer));await post('posefix_'+nm+'.bin',new Uint8Array(X.buffer));await post('poseix_'+nm+'.bin',new Uint8Array(Uint32Array.from(ix).buffer));
   info.parts[nm]={prog:nm,n,tris:ix.length/3,tris0:0,fixed:w===13?{aC:[0,3],aM:[3,1]}:{aC:[0,4]},st,at:pics,range:H,mid,still:still.length,w};
   let ch=0,pr=null;for(const pc of pics){const[f]=M.poses.get(pc);if(pr){let d=0;for(let i=0;i<Math.min(f.length,pr.length)&&!d;i+=w)if(Math.abs(f[i]-pr[i])>1e-5)d=1;ch+=d;}pr=f;}
   info.note.push(nm+': worst step '+(M.worst||0).toFixed(3)+' m, lost '+(M.lost||0)+', '+T+' triangles in all, '+go.length+' move, '+n+' points, '+pics.length+' poses '+pics[0]+'-'+pics[pics.length-1]+', '+ch+' changes, half size '+H.toFixed(1));}
  for(const k in puffs){const L=puffs[k],n=Math.max(...L.map(x=>x[1])),F=new Float32Array(L.length*n*8);L.forEach(([,m,f],i)=>F.set(f,i*n*8));await post('puffs_'+k+'.bin',new Uint8Array(F.buffer));let jump=0;for(let i=1;i<L.length;i++)for(let j=0;j<Math.min(L[i][1],L[i-1][1]);j++)jump=Math.max(jump,0);info.puffs[k]={n,at:L.map(x=>x[0]),counts:[...new Set(L.map(x=>x[1]))].slice(0,12)};info.note.push(k+': '+n+' x '+L.length);}
  return info;},{A,B,ST});
 console.log(res.note.join('\n'));const R=JSON.parse(readFileSync(join(out,'rider.json'),'utf8'));Object.assign(R.parts,res.parts);R.puffs=res.puffs;writeFileSync(join(out,'rider.json'),JSON.stringify(R));
}finally{await Promise.race([b.close(),new Promise(r=>setTimeout(r,3000))]);server.close()}
process.exit(0);
