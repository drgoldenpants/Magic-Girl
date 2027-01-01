// A lightweight site for the full flight. Video playback loads just the page,
// film and contact strip. #live fetches the WebGL code and shape data on demand.
// Usage: node tools/build_web.mjs <new site folder>
import {readFileSync,writeFileSync,readdirSync,mkdirSync,rmSync,existsSync,copyFileSync} from 'node:fs';import {dirname,join,resolve} from 'node:path';import {fileURLToPath} from 'node:url';import {execFileSync} from 'node:child_process';import {tmpdir} from 'node:os';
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

// The video page shares its controls and chapter list with the offline page.
// Keep the loader scoped so switching to WebGL never declares the same global twice.
const root=join(here,'..'),media=join(out,'film');
mkdirSync(media,{recursive:true});
for(const f of ['Magic-Delivery.mp4','cover.jpg','scenes.jpg']){
 const from=join(root,'film',f);
 if(existsSync(from)&&media!==join(root,'film'))copyFileSync(from,join(media,f));
}
const loader=`const ASSETS={};
{const at=id=>document.getElementById(id),start=at('start'),say=at('status');
if(location.hash==='#live'||location.hash==='#short'||/[?&]headless=1/.test(location.search))live();
else{
 ${readFileSync(join(root,'src','69z_screening.js'),'utf8')}
 screenFlight(${readFileSync(join(root,'src','flight.json'),'utf8')});
 window.addEventListener('hashchange',()=>location.reload());
}
function live(){const FILES=${JSON.stringify(files)},all=FILES.reduce((s,f)=>s+f[1],0);let got=0,early=false;
const wish=()=>{early=true;start.setAttribute('aria-busy','true');start.lastElementChild.textContent='Starts by itself';};start.addEventListener('click',wish);
const add=n=>{got+=n;say.textContent='Loading: '+Math.min(99,Math.floor(got/all*100))+' %';};add(0);
async function text([f]){for(let go=1;;go++){let mine=0;try{const r=await fetch(f);if(!r.ok)throw new Error(f+' '+r.status);const q=r.body.getReader(),d=new TextDecoder();let t='';for(;;){const{done,value}=await q.read();if(done)return t+d.decode();mine+=value.length;add(value.length);t+=d.decode(value,{stream:true});}}catch(e){add(-mine);if(go>3)throw e;await new Promise(r=>setTimeout(r,800*go));}}}
const run=t=>{const s=document.createElement('script');s.textContent=t;document.body.append(s);s.remove();};
Promise.all(FILES.map(text)).then(async L=>{const code=L.pop();for(const t of L){run(t);await new Promise(r=>setTimeout(r));}start.removeEventListener('click',wish);say.textContent='Getting ready';run(code);if(early)start.click();})
 .catch(e=>{console.error(e);say.textContent='The film could not be loaded. Please check the connection and load the page again.';start.removeAttribute('aria-busy');start.lastElementChild.textContent='Load again';start.onclick=()=>location.reload();});}}`;
const page=h.slice(0,a)+'<script>\n'+loader+h.slice(e);
writeFileSync(join(out,'index.html'),page);console.log('index.html '+(page.length/1024).toFixed(0)+' KiB, film.js '+(app.length/1048576).toFixed(2)+' MiB, data '+files.slice(0,-1).map(f=>(f[1]/1048576).toFixed(1)).join(' + ')+' MiB');
