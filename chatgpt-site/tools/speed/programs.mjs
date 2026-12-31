// Writes programs.js, the texts of the shader programs of each part of the way (see render.js, translate): node chatgpt-site/tools/speed/programs.mjs [version, next]
// Needs Chrome. Every part named in flight.js (plans) is prepared and played in steps of ten pictures; each program that is made on the way is written down. Run it again after a change of a shader or of plans.
import http from 'node:http';import {readFileSync,writeFileSync,existsSync,readdirSync,mkdtempSync,rmSync} from 'node:fs';import {join,dirname,normalize} from 'node:path';import {spawn} from 'node:child_process';import {tmpdir} from 'node:os';import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url)),dist=join(here,'../../dist'),version=process.argv[2]||'next',dir=version==='dist'?dist:join(here,version);
const plans=new Function('return '+readFileSync(join(dir,'flight.js'),'utf8').match(/const plans=(\[[\s\S]*?\n \]);/)[1])(),data=readdirSync(join(dist,'data')).filter(f=>/^\d\d\.js$/.test(f)).sort();
const worker=`const ASSETS={};self.window=self;self.document={createElement(){return new OffscreenCanvas(1,1)}};
importScripts('/f/scene.js');
self.onmessage=async({data:{list,to,files}})=>{try{
 const texts=new WeakMap(),of=new WeakMap(),seen=new Set(),pairs=[],P=WebGL2RenderingContext.prototype,own={};for(const k of['shaderSource','attachShader','linkProgram'])own[k]=P[k];
 let asked=false;const get=Prog.ready.get.bind(Prog.ready);Prog.ready.get=k=>{asked=true;return get(k)};
 P.shaderSource=function(s,t){texts.set(s,t);own.shaderSource.call(this,s,t)};P.attachShader=function(p,s){(of.get(p)||of.set(p,[]).get(p)).push(texts.get(s));own.attachShader.call(this,p,s)};
 P.linkProgram=function(p){if(asked){asked=false;const q=of.get(p),k=q.join('\\0');if(!seen.has(k)){seen.add(k);pairs.push(q)}}own.linkProgram.call(this,p)};
 importScripts(...files);delete ASSETS['flight.mp3'];await loadAssets();boot(new OffscreenCanvas(768,432),{q:.8,fg:1,sm:1024,keep:false});CITY.probeWidth=768;
 for(const n of list)drawFlight(n);let k=pairs.length;const late=[];for(let n=list[0];n<=to;n+=10){drawFlight(Math.min(n,5561));if(pairs.length>k){late.push(n+' ('+(pairs.length-k)+')');k=pairs.length}if(n%200<10)gl.finish()}
 postMessage({pairs,late})}catch(e){postMessage({error:String(e.stack||e)})}};`;
const page=`<!doctype html><meta charset=utf-8><title>Shader programs</title><p>Collecting shader programs. This window closes by itself.</p><script>
const plans=${JSON.stringify(plans)},files=${JSON.stringify(data.map(f=>'/f/data/'+f))},send=b=>fetch('/result',{method:'POST',body:JSON.stringify(b)});
(async()=>{const parts=[];for(let g=0;g<plans.length;g++){const r=await new Promise(done=>{const w=new Worker('/worker.js');w.onerror=e=>done({error:e.message});w.onmessage=e=>{w.terminate();done(e.data)};w.postMessage({list:plans[g][1],to:g+1<plans.length?plans[g+1][0]:5561,files})});if(r.error)return send({error:r.error});await send({say:'part '+g+': '+r.pairs.length+' programs'+(r.late.length?'; some are first made while playing, at the pictures '+r.late.join(', ')+': add these to plans in flight.js':'')});parts.push(r.pairs)}send({parts})})();</script>`;
let chrome,profile;const quit=c=>{try{chrome?.kill()}catch{}setTimeout(()=>{if(profile)try{rmSync(profile,{recursive:true,force:true})}catch{}process.exit(c)},400)};
// a text is kept as a list of pieces; pieces that several texts share are written once
const lines=[],known=new Map(),shaders=[],texts=new Map(),piece=t=>{let k=known.get(t);if(k===undefined){k=lines.length;known.set(t,k);lines.push(t)}return k},
 shader=t=>{let k=texts.get(t);if(k===undefined){k=shaders.length;texts.set(t,k);const out=[];for(const l of t.match(/[^\n]*\n|[^\n]+$/g)){let a='';for(const q of l.match(/[^;{}]*[;{}]+|[^;{}]+$/g)||[l]){a+=q;if(a.length>=60){out.push(piece(a));a=''}}if(a)out.push(piece(a))}shaders.push(out)}return k};
const server=http.createServer((q,r)=>{const u=new URL(q.url,'http://x').pathname,send=(b,t)=>{r.writeHead(200,{'content-type':t,'cache-control':'no-store'});r.end(b)};
 if(q.method==='POST'){let b='';q.setEncoding('utf8').on('data',d=>b+=d).on('end',()=>{r.end();const d=JSON.parse(b);if(d.say)return console.log(d.say);if(d.error){console.error(d.error);return quit(1)}
  const parts=d.parts.map(p=>p.map(x=>x.map(shader)));for(const[t,k]of texts)if(shaders[k].map(i=>lines[i]).join('')!==t)throw Error('a text came out differently');
  writeFileSync(join(dir,'programs.js'),'// The texts of the shader programs of each part of the way, so that the card can translate them side by side beforehand (render.js, translate). Written by programs.mjs; only a head start: a program that is missing here or out of date is made when it is needed.\nconst PROGRAMS='+JSON.stringify({lines,shaders,parts})+';\n');console.log(shaders.length+' texts, '+lines.length+' pieces');quit(0)});return}
 if(u==='/')return send(page,'text/html');if(u==='/worker.js')return send(worker,'text/javascript');
 const m=normalize(u).match(/^\/f\/([\w.\/-]+)$/),p=m&&!m[1].includes('..')&&[join(dir,m[1]),join(dist,m[1])].find(existsSync);if(!p){r.writeHead(404);return r.end()}send(readFileSync(p),'text/javascript')});
server.listen(0,'127.0.0.1',()=>{const url='http://127.0.0.1:'+server.address().port+'/',bin=process.env.CHROME||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';profile=mkdtempSync(join(tmpdir(),'programs-'));chrome=spawn(bin,['--user-data-dir='+profile,'--no-first-run','--no-default-browser-check','--window-size=700,300','--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding',url],{stdio:'ignore'});setTimeout(()=>{console.error('took too long');quit(1)},9e5).unref()});
