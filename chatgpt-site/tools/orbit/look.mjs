// contact sheets: every picture from several directions, or a run of pictures along the demo's own way.
// node runner/look.mjs <dist> <out> <n,n,...> [yaws|demo|film] [pitch]   env W, COLS, PAR
import {spawn,execFileSync} from 'node:child_process';import {mkdirSync,existsSync,readFileSync} from 'node:fs';import {dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const [dist,out,ns,mode='8',pit='-0.1']=process.argv.slice(2),here=dirname(fileURLToPath(import.meta.url)),W=process.env.W||640,PAR=+(process.env.PAR||3),COLS=+(process.env.COLS||4);
const N=ns.split(',').flatMap(x=>{const m=x.match(/^(\d+)-(\d+)(?:\/(\d+))?$/);if(!m)return[+x];const r=[];for(let i=+m[1];i<=+m[2];i+=+(m[3]||1))r.push(i);return r;});
const one=mode==='demo'||mode==='film',Y=/^\d$/.test(mode)?Array.from({length:+mode},(_,i)=>+(i*2*Math.PI/+mode).toFixed(3)):one?[0]:mode.split('/').map(Number);
const J=N.flatMap(n=>Y.map(y=>mode==='demo'?{s:''+n,f:`${n}.png`,n}:mode==='film'?{s:`${n}@0@0`,f:`${n}_0_0.png`,n}:{s:`${n}@${y}@${pit}`,f:`${n}_${y}_${+pit}.png`,n}));
mkdirSync(out,{recursive:true});const R=Array.from({length:PAR},()=>[]);J.forEach((j,i)=>{const k=one?Math.floor(i*PAR/J.length):N.indexOf(j.n)%PAR;j.p=`${out}/r${k}/stills/${j.f}`;R[k].push(j.s)});
await Promise.all(R.map((l,k)=>l.length&&new Promise(ok=>{const c=spawn('node',[here+'/demo18-run.mjs',dist,`${out}/r${k}`,'stills:'+l.join(',')],{env:{SS:'1',SM:'1024',FINE:'0',...process.env,W}});let t='';c.stdout.on('data',d=>t+=d);c.stderr.on('data',d=>t+=d);c.on('exit',e=>{if(e||/FAILED|error|refused/.test(t))console.log(t.slice(-900));ok()})})));
const sheet=(l,f,c)=>{l=l.filter(j=>existsSync(j.p));if(!l.length)return;const w=Math.floor(1920/c),h=Math.round(w*9/16);
 execFileSync('ffmpeg',['-v','error','-y',...l.flatMap(j=>['-i',j.p]),'-filter_complex',l.map((j,i)=>`[${i}]scale=${w}:${h}[a${i}];`).join('')+(l.length>1?l.map((j,i)=>`[a${i}]`).join('')+`xstack=inputs=${l.length}:fill=black:layout=${l.map((j,i)=>(i%c*w)+'_'+(Math.floor(i/c)*h)).join('|')}`:'[a0]null'),'-q:v','3','-update','1','-frames:v','1',f]);console.log(f)};
if(one)sheet(J,`${out}/${mode}.jpg`,COLS);else for(const n of N)sheet(J.filter(j=>j.n===n),`${out}/${n}.jpg`,COLS);
