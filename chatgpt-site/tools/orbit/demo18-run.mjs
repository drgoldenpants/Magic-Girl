// (made from hd17.mjs by demo18.mjs)
// Draws the site version of the film as video pieces in film quality.
// node runner/hd17.mjs <dist> <out folder> <a-b,a-b,...>   pieces (end not included), finished ones are kept
// node runner/hd17.mjs <dist> <out folder> stills:<n,n,...> single pictures as PNG, with times. Env: SS, FINE, SM, Q
import {chromium} from 'playwright';import {launchOptions} from './flight/chromium.mjs';
import {createServer} from 'node:http';import {readFileSync,existsSync,renameSync,writeFileSync,mkdirSync} from 'node:fs';import {execFileSync,spawn} from 'node:child_process';import {once} from 'node:events';
const [dist,out,job]=process.argv.slice(2),W=+(process.env.W||1920),H=W*9/16,opt={q:+(process.env.Q||1),fg:1,ss:+(process.env.SS||1.5),fine:+(process.env.FINE??1),sm:+(process.env.SM||2048)};
const log=(...a)=>console.log(new Date().toISOString().slice(11,19),...a);mkdirSync(out+'/pieces',{recursive:true});mkdirSync(out+'/stills',{recursive:true});
let hand=null;const smooth=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)},FROM=60,EASE=150,TO=5310,TURNS=14;
const speed=n=>smooth(FROM,FROM+EASE,n)*(1-smooth(TO-EASE,TO,n)),YAW=[0];for(let n=0;n<5562;n++)YAW.push(YAW[n]+speed(n));const FULL=YAW[5562];
// the other way round than the windmill at 221 stands; behind her where the clouds give way to the city (3490)
const U0=YAW[3490]/FULL,BEND=(9-TURNS*U0)/(U0*(1-U0)),way=n=>hand||[-(YAW[n]/FULL*TURNS+BEND*YAW[n]/FULL*(1-YAW[n]/FULL))*2*Math.PI,(-.10-.17*Math.sin(2*Math.PI*n/613))*speed(n)];
let next=-1,enc=null,got=null;
const srv=createServer(async(q,r)=>{
 if(q.method==='POST'){const b=[];for await(const c of q)b.push(c);const d=Buffer.concat(b);if(+q.url.slice(1)!==next||d.length!==W*H*4){r.writeHead(409);return r.end()}
  if(enc){if(!enc.stdin.write(d))await once(enc.stdin,'drain')}else got=d;next++;return r.end('ok')}
 if(q.url==='/'){r.setHeader('content-type','text/html');return r.end('<canvas id=c></canvas>')}
 try{const b=readFileSync(dist+q.url);r.setHeader('content-type','text/javascript');r.end(b)}catch{r.writeHead(404);r.end()}}).listen(0,'127.0.0.1');await once(srv,'listening');
const url='http://127.0.0.1:'+srv.address().port+'/';let b=null,p=null,since=0;
const limit=(x,s)=>{let t;return Promise.race([x,new Promise((_,n)=>t=setTimeout(()=>n(Error('took longer than '+s+' s')),s*1000))]).finally(()=>clearTimeout(t))};
async function open(){
 await Promise.race([b?.close().catch(()=>{}),new Promise(r=>setTimeout(r,3000))]);b=await chromium.launch(launchOptions);p=await b.newPage();p.setDefaultTimeout(0);p.on('pageerror',e=>log('page error',e.message.slice(0,300)));since=0;
 await p.goto(url);await p.addScriptTag({content:'const ASSETS={};'});
 await p.evaluate(async({fs,w,h,opt})=>{await Promise.all(fs.map(f=>new Promise((y,n)=>{const s=document.createElement('script');s.async=false;s.src='/'+f+'.js';s.onload=y;s.onerror=n;document.head.append(s)})));
  await loadAssets();CITY.probeWidth=1536;const c=document.getElementById('c');c.width=w;c.height=h;boot(c,opt);gl.finish();const px=new Uint8Array(w*h*4);
  window.pic=async(n,twice,yaw,pitch,hand_=0)=>{const go=()=>{orbitTransform=orbitLive(n,yaw,pitch);orbitMoving=1;if(typeof ORBITKEEP!=='undefined')orbitCircle=Math.min(1,Math.max(0,(n-60)/60));if(typeof OFFICE!=='undefined')OFFICE.want=+!hand_;try{drawFlight(n)}finally{orbitTransform=null;orbitMoving=0}};if(twice)go();go();gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,px);const e=gl.getError();if(e||gl.isContextLost())throw Error('WebGL '+e+' at '+n);const r=await fetch('/'+n,{method:'POST',body:px});if(!r.ok)throw Error('refused '+n)};
 },{fs:['orbit','scene','render',...Array.from({length:13},(_,i)=>'data/'+String(i).padStart(2,'0')).filter(x=>x!=='data/04')],w:W,h:H,opt});}
async function draw(n,twice){for(let go=1;;go++)try{if(!p||since>=700){await open();twice=true}await limit(p.evaluate(([n,t,y,x,h])=>pic(n,t,y,x,h),[n,twice,...way(n),+!!hand]),200);since++;return}catch(e){log('picture',n,'try',go,e.message.slice(0,200));if(next===n+1)return;if(go===3)throw e;p=null}}
const COLOR=['-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv'],count=f=>+execFileSync('ffprobe',['-v','error','-count_packets','-select_streams','v:0','-show_entries','stream=nb_read_packets','-of','csv=p=0',f]).toString().replace(/\D/g,'');
let bad=0;
try{
 if(job.startsWith('stills:'))for(const q of job.slice(7).split(',')){const[n,...v]=q.split('@').map(Number);hand=v.length?[v[0],v[1]||0]:null;next=n;await draw(n,true);const t=Date.now();next=n;await draw(n,false);const TAGV=hand?'_'+hand.join('_'):'',ms=Date.now()-t;execFileSync('ffmpeg',['-v','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size',W+'x'+H,'-i','pipe:0','-vf','vflip','-frames:v','1',`${out}/stills/${process.env.TAG||''}${n}${TAGV}.png`],{input:got});log(n,ms,'ms')}
 else for(const j of job.split(',')){const [a,z]=j.split('-').map(Number),f=`${out}/pieces/${String(a).padStart(5,'0')}_V.mkv`,tmp=f+'.part.mkv';if(existsSync(f)&&count(f)===z-a){log('kept',j);continue}
  const t=Date.now();next=a;enc=spawn('ffmpeg',['-nostdin','-v','error','-y','-f','rawvideo','-pixel_format','rgba','-video_size',W+'x'+H,'-framerate','30','-i','pipe:0','-vf','vflip,scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p','-c:v','libx264','-threads','4','-preset','fast','-crf','14','-x264-params','open-gop=0:keyint=90',...COLOR,tmp],{stdio:['pipe','ignore','inherit']});const end=once(enc,'exit');
  for(let n=a;n<z;n++)await draw(n,n===a);
  enc.stdin.end();const[c]=await end;enc=null;if(c||count(tmp)!==z-a)throw Error('piece '+j+' is not whole');renameSync(tmp,f);log('piece',j,((Date.now()-t)/1000/(z-a)).toFixed(2),'s each')}
}catch(e){log('FAILED',e.message.slice(0,400));bad=1}finally{enc?.kill();await Promise.race([b?.close().catch(()=>{}),new Promise(r=>setTimeout(r,3000))]);process.exit(bad)}
