// Where is she in every picture? node runner/probe18.mjs <dist> <out.json> <a-b>
import {chromium} from 'playwright';import {launchOptions} from './flight/chromium.mjs';
import {createServer} from 'node:http';import {readFileSync,writeFileSync} from 'node:fs';import {once} from 'node:events';
const [dist,out,job]=process.argv.slice(2),[a,z]=job.split('-').map(Number);
const srv=createServer((q,r)=>{if(q.url==='/'){r.setHeader('content-type','text/html');return r.end('<canvas id=c></canvas>')}try{const b=readFileSync(dist+q.url);r.setHeader('content-type','text/javascript');r.end(b)}catch{r.writeHead(404);r.end()}}).listen(0,'127.0.0.1');await once(srv,'listening');
const b=await chromium.launch(launchOptions),p=await b.newPage();p.setDefaultTimeout(0);p.on('pageerror',e=>console.log('page error',e.message.slice(0,300)));
await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.addScriptTag({content:'const ASSETS={};'});
await p.evaluate(async fs=>{await Promise.all(fs.map(f=>new Promise((y,n)=>{const s=document.createElement('script');s.async=false;s.src='/'+f+'.js';s.onload=y;s.onerror=n;document.head.append(s)})));
 await loadAssets();CITY.probeWidth=768;const c=document.getElementById('c');c.width=384;c.height=216;boot(c,{q:.8,fg:1,ss:1,fine:0,sm:1024});
 window.probe=(a,z)=>{const o=[];for(let n=a;n<z;n++){orbitProbe={};drawFlight(n);const q=orbitProbe;orbitProbe=null;o.push(q.pivot?{n,pivot:[...q.pivot],camera:[...q.camera],F:q.F,over:q.over,up:q.up&&[...q.up]}:{n})}gl.finish();return o}},['scene','render',...Array.from({length:13},(_,i)=>'data/'+String(i).padStart(2,'0')).filter(x=>x!=='data/04')]);
const t=Date.now(),all=[];for(let n=a;n<z;n+=40)all.push(...await p.evaluate(([a,z])=>probe(a,z),[n,Math.min(z,n+40)]));
writeFileSync(out,JSON.stringify(all));console.log(job,((Date.now()-t)/(z-a)).toFixed(0),'ms each; without her',all.filter(x=>!x.pivot).length);await Promise.race([b.close(),new Promise(r=>setTimeout(r,2000))]);process.exit(0);
