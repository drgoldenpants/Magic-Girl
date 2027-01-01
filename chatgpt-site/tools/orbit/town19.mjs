// (streets, from wood18.mjs) How near the lens has to be in the streets: node runner/town19.mjs <dist> <probes.json> <out.json> <a-b>
// How high and how near the lens has to be in the wood, for every direction. node runner/wood18.mjs <dist> <probes.json> <out.json> <a-b> (every 4th picture)
import {chromium} from 'playwright';import {launchOptions} from './flight/chromium.mjs';
import {createServer} from 'node:http';import {readFileSync,writeFileSync} from 'node:fs';import {once} from 'node:events';
const [dist,probes,out,job]=process.argv.slice(2),[a,z]=job.split('-').map(Number),all=JSON.parse(readFileSync(probes));
const srv=createServer((q,r)=>{if(q.url==='/'){r.setHeader('content-type','text/html');return r.end('<canvas id=c></canvas>')}try{const b=readFileSync(dist+q.url);r.setHeader('content-type','text/javascript');r.end(b)}catch{r.writeHead(404);r.end()}}).listen(0,'127.0.0.1');await once(srv,'listening');
const b=await chromium.launch(launchOptions),p=await b.newPage();p.setDefaultTimeout(0);p.on('pageerror',e=>console.log('page error',e.message.slice(0,300)));
await p.goto('http://127.0.0.1:'+srv.address().port+'/');await p.addScriptTag({content:'const ASSETS={};'});
await p.evaluate(async fs=>{await Promise.all(fs.map(f=>new Promise((y,n)=>{const s=document.createElement('script');s.async=false;s.src='/'+f+'.js';s.onload=y;s.onerror=n;document.head.append(s)})));
 await loadAssets();CITY.probeWidth=768;const c=document.getElementById('c');c.width=384;c.height=216;boot(c,{q:.8,fg:1,ss:1,fine:0,sm:1024});
 window.wood=(q,K,P)=>{const n=q.n,o=[];drawFlight(n);for(let i=0;i<K;i++)for(const pitch of P){const yaw=i/K*2*Math.PI-Math.PI;
   o.push(+ORBITROOM.share(n,q,pausedView(n,q,yaw,pitch)).toFixed(4))}return{n,o,views:q.see.views.length}}},['scene','render',...Array.from({length:13},(_,i)=>'data/'+String(i).padStart(2,'0')).filter(x=>x!=='data/04')]);
const t=Date.now(),res=[];for(let n=a;n<z;n+=+(process.env.EVERY||2))res.push(await p.evaluate(([q,K,P])=>wood(q,K,P),[all[n],32,[-.6,0,.6]]));
writeFileSync(out,JSON.stringify(res));console.log(job,((Date.now()-t)/res.length).toFixed(0),'ms each, views',Math.max(...res.map(r=>r.views)));await Promise.race([b.close(),new Promise(r=>setTimeout(r,2000))]);process.exit(0);
