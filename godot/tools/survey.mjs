// node survey.mjs <game dist folder> <out folder> <first:last:step> : what the browser game draws in these pictures, painter by painter and target by target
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

 await p.exposeFunction('say',t=>console.log(t));
 console.log(await p.evaluate(async({A,B,ST})=>{const R=REC,O=R.P,sh0=shader;shader=(t,s,n)=>{const r=sh0(t,s,n);r.nm=n;return r};const cv=document.querySelector('canvas');await loadAssets();cv.height=540;cv.width=960;
  const A0=WebGL2RenderingContext.prototype.attachShader;WebGL2RenderingContext.prototype.attachShader=function(p,s){p.nm||=(s.nm||'').replace(/\.[vf]s$/,'');return A0.call(this,p,s)};
  boot(cv,{q:1,fg:1,sm:1024,keep:true});FINE=0;self.farmIdle=false;const out=[];let D=null,up=0,upn=0;
  const PP=WebGL2RenderingContext.prototype;for(const k of['bufferData','bufferSubData','texSubImage2D','texSubImage3D','texImage2D']){const w=PP[k];PP[k]=function(...a){for(const x of a)if(x&&x.byteLength){up+=x.byteLength;upn++;}return w.apply(this,a);};}
  R.on=(g,k,a)=>{const G=x=>O.getParameter.call(g,x),vp=G(g.VIEWPORT),pr=G(g.CURRENT_PROGRAM);if(!pr)return;const el=k.startsWith('drawE'),inst=k.includes('Inst'),n=el?a[1]:a[2],c=inst?a[a.length-1]:1;const fb=G(g.DRAW_FRAMEBUFFER_BINDING);
   const key=(pr.nm||'?')+'|'+(fb?vp[2]+'x'+vp[3]:'screen')+'|'+(G(g.BLEND)?G(g.BLEND_SRC_RGB)+','+G(g.BLEND_DST_RGB):'')+(G(g.DEPTH_TEST)?'d':'')+(G(g.DEPTH_WRITEMASK)&&G(g.DEPTH_TEST)?'w':'');const e=D[key]||=[0,0,0];e[0]++;e[1]+=c;e[2]+=Math.round(n*c/3);};
  for(let n=A;n<=B;n+=ST){D={};const t=performance.now();const w0=0;drawFlight(n-1);D={};up=upn=0;const t1=performance.now();drawFlight(n);gl.finish();const J=journeyAt(TEMPO.at(n)),JF=+J.f(J.i).toFixed(1);out.push({n,leg:LEGS[J.i].id,f:JF,link:J.seen(J.i).map(q=>q.L.type+':'+q.x.toFixed(0)).join(' '),up,upn,ms:Math.round(performance.now()-t1),D});await say(n+' '+LEGS[J.i].id+' '+JF+' '+out.at(-1).link+' up '+(up/1e6).toFixed(1)+' MB '+Math.round(performance.now()-t)+' ms '+Object.keys(D).length);}
  await fetch('/survey_'+A+'.json',{method:'POST',body:JSON.stringify(out)});return 'done';},{A,B,ST}));
}finally{await Promise.race([b.close(),new Promise(r=>setTimeout(r,3000))]);server.close()}
process.exit(0);
