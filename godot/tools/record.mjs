// node record.mjs <game dist folder> <out folder> <first:last> [height=540] [warm=12] [yaw,pitch] : every drawing step of these pictures, for the player in Godot (stage.gd).
// Run from a folder that has playwright. pack.mjs turns the result into what Godot reads.
import {createRequire} from 'node:module';import {createServer} from 'node:http';import {readFileSync,writeFileSync,mkdirSync,openSync,writeSync,closeSync} from 'node:fs';import {join,resolve,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(join(process.cwd(),'x.js'))('playwright'),here=dirname(fileURLToPath(import.meta.url));
const[dist,out,range,h=540,warm=12,turn='']=process.argv.slice(2),[A,B]=range.split(':').map(Number);mkdirSync(out,{recursive:true});const fd=openSync(join(out,'blobs.bin'),'w');let at=0;const index=[];
const server=createServer((q,r)=>{if(q.method==='POST'){const c=[];q.on('data',d=>c.push(d));q.on('end',()=>{const d=Buffer.concat(c);if(q.url.startsWith('/blobs?')){const L=JSON.parse(decodeURIComponent(q.url.slice(7)));let o=0;for(const[i,n]of L){index[i]=[at+o,n];o+=n;}writeSync(fd,d);at+=d.length;}else writeFileSync(join(out,q.url.slice(1).replace(/[^\w.-]/g,'_')),d);r.end('ok')});return;}
 if(q.url==='/'){r.setHeader('Content-Type','text/html');return r.end('<canvas></canvas>')}try{r.setHeader('Content-Type','application/javascript');r.end(readFileSync(resolve(dist)+q.url))}catch{r.writeHead(404);r.end()}}).listen(0,'127.0.0.1');
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--use-angle=metal','--js-flags=--max-old-space-size=8000']});
try{const p=await b.newPage();p.on('pageerror',e=>console.log(String(e).slice(0,400)));p.on('console',m=>m.type()==='error'&&!/404/.test(m.text())&&console.log(m.text().slice(0,300)));await p.goto('http://127.0.0.1:'+server.address().port+'/');
 await p.addScriptTag({content:'const ASSETS={};'});await p.addScriptTag({content:readFileSync(join(here,'record_page.js'),'utf8')});
 for(const f of['orbit','scene','render',...Array.from({length:13},(_,i)=>'data/'+String(i).padStart(2,'0')).filter(x=>x!=='data/04')])await p.addScriptTag({url:'/'+f+'.js'});
 await p.exposeFunction('say',t=>console.log(t));
 console.log(await p.evaluate(async({A,B,h,warm,turn})=>{const R=REC,sh0=shader;shader=(t,s,n)=>{const r=sh0(t,s,n);r.nm=n;return r};const cv=document.querySelector('canvas');await loadAssets();cv.height=h;cv.width=h*16/9;boot(cv,{q:1,fg:1,sm:1024,keep:true});FINE=0;self.farmIdle=false;
  const post=(n,d)=>fetch('/'+n,{method:'POST',body:d}),flush=async()=>{const L=R.blobs.splice(0);let i=0;while(i<L.length){const part=[];let n=0;while(i<L.length&&part.length<300&&n<5e7){part.push(L[i]);n+=L[i][1].length;i++;}await post('blobs?'+encodeURIComponent(JSON.stringify(part.map(([k,d])=>[k,d.length]))),new Blob(part.map(x=>x[1])));}};
  const go=n=>{if(turn){orbitTransform=orbitLive(n,turn[0],turn[1]);orbitMoving=1;}else orbitTransform=null;drawFlight(n);};
  let t=performance.now();R.pic=-1;for(let n=Math.max(0,A-warm);n<A;n++){go(n);}const t1=performance.now()-t;t=performance.now();
  for(let n=A;n<=B;n++){R.begin(n);go(n);R.end();if([A,(A+B)>>1,B].includes(n)){const c=new OffscreenCanvas(cv.width,cv.height);c.getContext('2d').drawImage(cv,0,0);await post('ref_'+n+'.png',await c.convertToBlob());}if(R.blobs.length>200||R.bytes>3e7)await flush();}const ms=performance.now()-t;
  await flush();
  const L=R.lists();await post('rec.json',JSON.stringify(L));const ops=L.pics.map(p=>p.ops.length);
  return'warm '+Math.round(t1)+' ms, '+L.pics.length+' pictures in '+Math.round(ms)+' ms, steps '+Math.min(...ops)+'-'+Math.max(...ops)+', different steps '+L.ops.length+', painters '+L.progs.length+', textures read '+Object.keys(L.shots).length+', data '+(R.bytes/1e6).toFixed(0)+' MB in '+(R.nBlob+1);},{A,B,h:+h,warm:+warm,turn:turn?turn.split(',').map(Number):null}));
 writeFileSync(join(out,'index.json'),JSON.stringify(index));
}catch(e){console.log(String(e).slice(0,900));}finally{closeSync(fd);await Promise.race([b.close(),new Promise(r=>setTimeout(r,3000))]);server.close()}
process.exit(0);
