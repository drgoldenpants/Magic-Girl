// The first film (with cuts) as a small web site that draws it live: node tools/build_web.mjs <out folder>
// The same player as index.html, but cut into files a browser can fetch side by side: index.html (words, controls), film.js (all code), data/*.js (baked assets).
// tools/web_programs.json (written by tools/web_programs.cjs) names the shader programs this film uses, so that visitors do not wait for those of the one flight.
import {readFileSync,writeFileSync,readdirSync,mkdirSync,rmSync,existsSync,statSync} from 'node:fs';import {dirname,join,resolve} from 'node:path';import {fileURLToPath} from 'node:url';import {execFileSync} from 'node:child_process';import {tmpdir} from 'node:os';
const here=dirname(fileURLToPath(import.meta.url)),out=resolve(process.argv[2]||'');if(!process.argv[2])throw new Error('which folder?');
const one=join(tmpdir(),'film-one-'+process.pid+'.html');execFileSync('node',[join(here,'build.mjs'),one]);const h=readFileSync(one,'utf8');rmSync(one);
const A='<script id="data">\n',B='\n</script>\n<script>\n',a=h.indexOf(A),b=h.indexOf(B,a),e=h.lastIndexOf('\n</script>');if(a<0||b<0||e<b)throw new Error('page.html has changed');
const lines=h.slice(a+A.length,b).replace(/^const ASSETS=\{/,'').replace(/\};\s*$/,'').split(',\n');let app=h.slice(b+B.length,e);
const list=join(here,'web_programs.json'),P0='/*programs*/',P1='/*end*/',i=app.lastIndexOf(P0)+P0.length,j=app.lastIndexOf(P1),all=app.slice(i,j).match(/\[[^\]]*\]/g),use=new Set(JSON.parse(readFileSync(list,'utf8'))),keep=all.filter(x=>use.has(x));if(keep.length!==use.size)console.log('WARNING: '+(use.size-keep.length)+' programs of web_programs.json are gone, run tools/web_programs.cjs again');
app=app.slice(0,i)+keep.map(x=>'()=>'+x).join(',')+app.slice(j);console.log(keep.length+' of '+all.length+' programs ahead');
mkdirSync(join(out,'data'),{recursive:true});for(const f of readdirSync(join(out,'data')))if(/^\d\d\.js$/.test(f))rmSync(join(out,'data',f));
const bins=[];for(const l of lines){let q=bins[bins.length-1];if(!q||q.n+l.length>2.2e6)bins.push(q={n:0,L:[]});q.n+=l.length;q.L.push(l);}
const files=bins.map((q,i)=>{const f='data/'+String(i).padStart(2,'0')+'.js',t='Object.assign(ASSETS,{'+q.L.join(',\n')+'});';writeFileSync(join(out,f),t);return[f,t.length];});
writeFileSync(join(out,'film.js'),app);files.push(['film.js',Buffer.byteLength(app)]);
// A phone has not enough memory for the live film (about 1.2 GB of graphics memory): there the page plays the finished video (film.mp4 and poster.jpg, put beside index.html by hand).
// #video and #live at the end of the address choose by hand. In the live way the files are fetched side by side with real progress, then run in order.
const loader=`const ASSETS={};
{const at=id=>document.getElementById(id),box=at('film'),other=at('other'),start=at('start'),say=at('status'),ua=navigator.userAgent,
 small=navigator.userAgentData?.mobile||/Android|iPhone|iPad|iPod|Mobile/i.test(ua)||/Macintosh/.test(ua)&&navigator.maxTouchPoints>1;
let way=location.hash.slice(1);if(way!=='video'&&way!=='live')try{way=sessionStorage.getItem('film-way');sessionStorage.removeItem('film-way');}catch(e){way='';}
const turn=w=>{try{sessionStorage.setItem('film-way',w);}catch(e){}location.hash=w;location.reload();};
if(way==='live'&&small)try{history.replaceState(null,'',location.pathname+location.search);}catch(e){}   // if the phone gives up, loading the page again brings the video
if(way==='video'||way!=='live'&&small)video();else{other.textContent='Play as video';other.onclick=()=>turn('video');live();}

// the finished film as an ordinary video
function video(){const v=document.createElement('video');box.classList.add('video');v.playsInline=true;v.preload='none';v.poster='poster.jpg';v.setAttribute('aria-label','Broom flight, the film as a video');at('stage').prepend(v);
 at('about').firstElementChild.textContent='A film with music, one and a half minutes long. ';other.textContent=small?'Draw it live':'Draw it live instead';other.onclick=()=>turn('live');say.textContent=small?'Drawing it live can freeze a phone.':'';
 const go=()=>v.play().then(()=>{say.textContent='';v.controls=true;box.classList.remove('idle');at('cover').hidden=true;v.focus({preventScroll:true});});let kept=false;
 // where the server cannot send the video piece by piece, it is fetched whole
 const lost=()=>{v.controls=false;box.classList.add('idle');at('cover').hidden=false;start.removeAttribute('aria-busy');start.lastElementChild.textContent='Load again';start.onclick=()=>location.reload();say.textContent='The video did not load. Check the connection.';};
 async function whole(){if(kept)return lost();kept=true;try{const r=await fetch('film.mp4');if(!r.ok)throw new Error('film.mp4 '+r.status);const all=+r.headers.get('content-length')||VIDEO,q=r.body.getReader(),L=[];let got=0;for(;;){const{done,value}=await q.read();if(done)break;L.push(value);got+=value.length;say.textContent='Loading: '+Math.min(99,Math.floor(got/all*100))+' %';}
   v.src=URL.createObjectURL(new Blob(L,{type:'video/mp4'}));start.removeAttribute('aria-busy');start.lastElementChild.textContent='Start';say.textContent='Ready';await go();}catch(e){if(e.name==='NotAllowedError')return say.textContent='Ready. Press Start.';console.error(e);lost();}}
 v.addEventListener('error',()=>{if(v.getAttribute('src')==='film.mp4'){box.classList.add('idle');at('cover').hidden=false;whole();}});
 start.addEventListener('click',()=>{if(!v.src){start.setAttribute('aria-busy','true');start.lastElementChild.textContent='Loading';v.src='film.mp4';}if(!start.onclick)go().catch(e=>{if(e.name==='NotAllowedError'){start.removeAttribute('aria-busy');start.lastElementChild.textContent='Start';}});});}

function live(){const FILES=${JSON.stringify(files)},all=FILES.reduce((s,f)=>s+f[1],0);let got=0,early=false;
const wish=()=>{early=true;start.setAttribute('aria-busy','true');start.lastElementChild.textContent='Starts by itself';};start.addEventListener('click',wish);
const add=n=>{got+=n;say.textContent='Loading: '+Math.min(99,Math.floor(got/all*100))+' %';};add(0);
async function text([f]){for(let go=1;;go++){let mine=0;try{const r=await fetch(f);if(!r.ok)throw new Error(f+' '+r.status);const q=r.body.getReader(),d=new TextDecoder();let t='';for(;;){const{done,value}=await q.read();if(done)return t+d.decode();mine+=value.length;add(value.length);t+=d.decode(value,{stream:true});}}catch(e){add(-mine);if(go>3)throw e;await new Promise(r=>setTimeout(r,800*go));}}}
const run=t=>{const s=document.createElement('script');s.textContent=t;document.body.append(s);s.remove();};
Promise.all(FILES.map(text)).then(async L=>{const code=L.pop();for(const t of L){run(t);await new Promise(r=>setTimeout(r));}start.removeEventListener('click',wish);say.textContent='Getting ready';run(code);if(early)start.click();})
 .catch(e=>{console.error(e);say.textContent='The film could not be loaded. Please check the connection and load the page again.';start.removeAttribute('aria-busy');start.lastElementChild.textContent='Load again';start.onclick=()=>location.reload();});}}`.replace('||VIDEO','||'+(existsSync(join(out,'film.mp4'))?statSync(join(out,'film.mp4')).size:25e6));
let page=h.slice(0,a)+'<script>\n'+loader+h.slice(e);
// what only the web page has: the second button and the look of the video
const put=(a,b)=>{if(!page.includes(a))throw new Error('page.html has changed: '+a);page=page.replace(a,b);};
put('<span>Start</span></button>','<span>Start</span></button><button id="other" type="button">Play as video</button>');
put('</style>',`
/* the second way: the finished film as a video */
#other{position:absolute;right:5.500%;bottom:5%;min-height:44px;padding:0 1.100em;border:1px solid rgba(239,241,236,.5);border-radius:999px;background:rgba(9,14,17,.5);font-size:15px;cursor:pointer}
#other:hover{background:#2b393f}
#stage>video{position:absolute;inset:0;width:100%;height:100%;display:block;background:#000}
#film.video{--under:0px}#film.video #ui,#film.video #stage>canvas{display:none}
@media(max-width:620px){#about span{display:none}#other{bottom:calc(5cqw + 32px)}#film.video #cover{background:linear-gradient(to top,rgba(9,14,17,.92),rgba(9,14,17,.6) 55%,rgba(9,14,17,.12))}}
#film.over.video.idle #cover{padding-bottom:5%}
</style>`);
put('This page draws it live while it plays. ','On a computer this page draws it live while it plays. ');
page=page.replace('</title>','</title>\n<meta name="claude:search" content="A short animated film with music that the browser draws live, picture by picture, on the graphics card: a girl with a red bow and her black cat fly on a broom over clouds, sea, meadows, a cliff, a night race track, a steam train and a glowing forest. Press Start to watch; below the picture a strip of scenes, picture size up to 1080p and full screen. On a phone the finished film plays as a video instead. Dark page like a small cinema; also called a WebGL film, real-time animation or demo.">');
writeFileSync(join(out,'index.html'),page);console.log('index.html '+(page.length/1024).toFixed(0)+' KiB, film.js '+(app.length/1048576).toFixed(2)+' MiB, data '+files.slice(0,-1).map(f=>(f[1]/1048576).toFixed(1)).join(' + ')+' MiB');
