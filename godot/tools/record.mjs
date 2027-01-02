// node record.mjs <game dist folder> <out folder> <first:last> [h=1080] [warm=12] [mode=film|turned|measure]
// film: every drawing step of these pictures as the film shows them. turned: the same with the view free to be turned (everything round her is there).
// measure: how every number follows the turn, and what is out of sight when she looks elsewhere. pack.mjs makes of all three what stage.gd plays.
// Run from a folder that has playwright.
import {createRequire} from 'node:module';import {createServer} from 'node:http';import {readFileSync,writeFileSync,mkdirSync,openSync,writeSync,closeSync} from 'node:fs';import {join,resolve,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(join(process.cwd(),'x.js'))('playwright'),here=dirname(fileURLToPath(import.meta.url));
const[dist,out,range]=process.argv.slice(2),opt=Object.fromEntries(process.argv.slice(5).map(a=>a.split('='))),h=+(opt.h||1080),warm=+(opt.warm||12),mode=opt.mode||'film',[A,B]=range.split(':').map(Number);mkdirSync(out,{recursive:true});const fd=openSync(join(out,'blobs.bin'),'w');let at=0;const index=[];
const server=createServer((q,r)=>{if(q.method==='POST'){const c=[];q.on('data',d=>c.push(d));q.on('end',()=>{const d=Buffer.concat(c);if(q.url.startsWith('/blobs?')){const L=JSON.parse(decodeURIComponent(q.url.slice(7)));let o=0;for(const[i,n]of L){index[i]=[at+o,n];o+=n;}writeSync(fd,d);at+=d.length;}else writeFileSync(join(out,q.url.slice(1).replace(/[^\w.-]/g,'_')),d);r.end('ok')});return;}
 if(q.url==='/'){r.setHeader('Content-Type','text/html');return r.end('<canvas></canvas>')}try{r.setHeader('Content-Type','application/javascript');r.end(readFileSync(resolve(dist)+q.url))}catch{r.writeHead(404);r.end()}}).listen(0,'127.0.0.1');
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--use-angle=metal','--js-flags=--max-old-space-size=8000']});
try{const p=await b.newPage();p.on('pageerror',e=>console.log(String(e).slice(0,400)));p.on('console',m=>m.type()==='error'&&!/404/.test(m.text())&&console.log(m.text().slice(0,300)));await p.goto('http://127.0.0.1:'+server.address().port+'/');
 await p.addScriptTag({content:'const ASSETS={};'});await p.addScriptTag({content:readFileSync(join(here,'record_page.js'),'utf8')});
 for(const f of['orbit','scene','render',...Array.from({length:13},(_,i)=>'data/'+String(i).padStart(2,'0')).filter(x=>x!=='data/04')])await p.addScriptTag({url:'/'+f+'.js'});
 await p.exposeFunction('say',t=>console.log(t));
 console.log(await p.evaluate(async({A,B,h,warm,mode})=>{const R=REC,sh0=shader;shader=(t,s,n)=>{const r=sh0(t,s,n);r.nm=n;return r};const cv=document.querySelector('canvas');await loadAssets();cv.height=h;cv.width=h*16/9;boot(cv,{q:1,fg:1,sm:1024,keep:true});FINE=0;self.farmIdle=false;
  const post=(n,d)=>fetch('/'+n,{method:'POST',body:d}),flush=async()=>{const L=R.blobs.splice(0);let i=0;while(i<L.length){const part=[];let n=0;while(i<L.length&&part.length<300&&n<5e7){part.push(L[i]);n+=L[i][1].length;i++;}await post('blobs?'+encodeURIComponent(JSON.stringify(part.map(([k,d])=>[k,d.length]))),new Blob(part.map(x=>x[1])));}};
  const see=frustum,all=()=>()=>true,turned=mode!=='film';R.names=turned;
  const go=(n,T)=>{orbitTransform=T;orbitMoving=T?1:0;try{drawFlight(n);}finally{orbitTransform=null;orbitMoving=0;}},rest=n=>orbitLive(n,.01,0)||(()=>{const m=M.id();m[0]=m[10]=Math.cos(.002);m[8]=Math.sin(.002);m[2]=-m[8];return m;})();
  let t=performance.now();R.pic=-1;if(turned)frustum=all;for(let n=Math.max(0,A-warm);n<A;n++)go(n,turned?rest(n):null);const t1=performance.now()-t;t=performance.now();
  if(mode==='measure'){const YAW=Array.from({length:18},(_,i)=>(i+.5)/18*TAU-PI),PIT=[0,.3,-.25,.12,-.4,.5],NEAR=[1,.8,1.15],q=ORBITDATA,pics=[],angle=m=>sstep(.03,.35,Math.acos(clamp((m[0]+m[5]+m[10]-1)/2,-1,1)));R.dry=true;let took=0;
   for(let n=A;n<=B;n++){R.pic=n;const mats=[],passes=[],Rs=[rest(n)],o=Math.min(n,5561)*3,pv=[0,1,2].map(i=>q.q[o+i]/2500);YAW.forEach((y,i)=>{const m=orbitLive(n,y,PIT[i%6]);if(!m)return;const k=NEAR[i%3];for(let c=0;c<3;c++)m[12+c]=pv[c]+(m[12+c]-pv[c])*k;Rs.push(m);});
    frustum=all;for(const m of Rs){R.probe={seen:{},list:[],vals:true};go(n,m);passes.push(R.probe.list);mats.push(R.basis(m,angle(m)));}
    const at=Rs.length>10?R.fit(passes,mats):{rows:[],cols:new Float32Array(0),n:0};
    frustum=see;const views=[],out=YAW.map(y=>{R.probe={seen:{},list:[],vals:false,views:new Map()};views.push(R.probe.views);const m=orbitLive(n,y,0);if(!m)return null;go(n,m);return R.probe.seen;});R.probe=null;const full=passes[0].reduce((s,[k])=>{const b=k.slice(0,k.lastIndexOf('#'));s[b]=(s[b]||0)+1;return s;},{}),gone={};
    if(out[0])for(const k in full){let m=0;out.forEach((s,i)=>{if(!s[k])m|=1<<i;});if(m)gone[R.nameId(k)]=m;}
    const look={};if(out[0]){const keys=new Set(views.flatMap(v=>[...v.keys()]));for(const k of keys){const L=views.map(v=>v.get(k)),f=L.find(x=>x);if(L.every(x=>x&&x[0]===f[0]&&x[1]===f[1]&&x[2].every((d,i)=>d[2]===f[2][i][2])))continue;look[R.nameId(k)]={at:f[2].map(d=>d[1]),v:L.map(x=>x?[x[0],x[1],...x[2].map(d=>R.blob(d[3]))]:0)};}}
    pics.push({look,n,rows:at.rows,cols:R.blob(at.cols),k:at.n,gone});if(R.blobs.length>100)await flush();}
   await flush();await post('measure.json',JSON.stringify({pics,list:R.measure.list,names:R.nameList,bad:R.measure.bad}));
   return'measured '+pics.length+' pictures in '+Math.round(performance.now()-t)+' ms; numbers that follow the turn '+Math.min(...pics.map(p=>p.k))+'-'+Math.max(...pics.map(p=>p.k))+'; patterns '+R.measure.list.length+'; not explained: '+JSON.stringify(R.measure.bad);}
  for(let n=A;n<=B;n++){R.begin(n);go(n,turned?rest(n):null);R.end();if([A,(A+B)>>1,B].includes(n)){const c=new OffscreenCanvas(cv.width,cv.height);c.getContext('2d').drawImage(cv,0,0);await post('ref_'+n+'.png',await c.convertToBlob());}if(R.blobs.length>200||R.bytes>3e7)await flush();}const ms=performance.now()-t;
  // how it looks turned, to compare with
  if(turned){frustum=see;for(const[n,y,q]of[[(A+B)>>1,2.2,.15],[(A+B)>>1,-1.2,-.1]]){go(n,orbitLive(n,y,q));const c=new OffscreenCanvas(cv.width,cv.height);c.getContext('2d').drawImage(cv,0,0);await post('turn_'+n+'_'+y+'_'+q+'.png',await c.convertToBlob());}}
  await flush();const L=R.lists();await post('rec.json',JSON.stringify(L));const ops=L.pics.map(p=>p.ops.length);
  return'warm '+Math.round(t1)+' ms, '+L.pics.length+' pictures in '+Math.round(ms)+' ms, steps '+Math.min(...ops)+'-'+Math.max(...ops)+', different steps '+L.ops.length+', painters '+L.progs.length+', textures read '+Object.keys(L.shots).length+', data '+(R.bytes/1e6).toFixed(0)+' MB in '+(R.nBlob+1);},{A,B,h,warm,mode}));
 writeFileSync(join(out,'index.json'),JSON.stringify(index));
}catch(e){console.log(String(e).slice(0,900));}finally{closeSync(fd);await Promise.race([b.close(),new Promise(r=>setTimeout(r,3000))]);server.close()}
process.exit(0);
