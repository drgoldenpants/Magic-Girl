#!/usr/bin/env node
// Speed tests of the film in a real browser with the graphics card of this computer. Needs only Node and Chrome.
//   node test.mjs film  [version]                   the film once from beginning to end, as a visitor sees it (4 minutes)
//   node test.mjs ab    [version version] [n,n,..]  single pictures from two versions in turns: time, and whether they look the same
//   node test.mjs parts [version] [n,n,..]          single pictures, each time without one of the things in it: what takes the card's time
// version: dist = what is on the Site now, next = the faster version in work; any other folder in here counts too (files it does not have come from dist)
// --h=540 size of the pictures   --pictures keeps the pictures of ab   --window=1470x923   --url only shows the address, for a browser you open yourself   --few a quick try
import http from 'node:http';import {readFileSync,existsSync,writeFileSync,mkdirSync,mkdtempSync,rmSync,readdirSync} from 'node:fs';import {join,dirname,normalize} from 'node:path';import {fileURLToPath} from 'node:url';import {spawn} from 'node:child_process';import {tmpdir,platform} from 'node:os';
const here=dirname(fileURLToPath(import.meta.url)),dist=join(here,'../../dist'),args=process.argv.slice(2).filter(a=>!a.startsWith('--')),opt=Object.fromEntries(process.argv.slice(2).filter(a=>a.startsWith('--')).map(a=>{const[k,v]=a.slice(2).split('=');return[k,v??true]}));
const kind=args.shift()||'film',versions=args.filter(a=>!/^\d[\d,]*$/.test(a)),list=args.find(a=>/^\d[\d,]*$/.test(a));
if(!['film','ab','parts'].includes(kind)){console.log(readFileSync(fileURLToPath(import.meta.url),'utf8').split('\n').slice(1,9).join('\n'));process.exit(1);}
if(!versions.length)versions.push(...(kind==='ab'?['dist','next']:['next']));if(kind==='ab'&&versions.length<2)versions.unshift('dist');
for(const v of versions)if(v!=='dist'&&(!/^[\w-]+$/.test(v)||!existsSync(join(here,v)))){console.log('There is no version '+v+' in '+here);process.exit(1);}
if(kind==='film'&&!/onpicture/.test(readFileSync(existsSync(join(here,versions[0],'flight.js'))?join(here,versions[0],'flight.js'):join(dist,'flight.js'),'utf8'))){console.log('film needs a player that reports every picture (state.onpicture in flight.js); '+versions[0]+' does not. Use ab for it.');process.exit(1);}
const frames=(list||'240,3620,3735,3945,4960').split(',').map(Number),h=+opt.h||540,data=readdirSync(join(dist,'data')).filter(f=>/^\d\d\.js$/.test(f)).sort();
const TEST={kind,versions,frames,h,few:opt.few?1:0,pictures:!!opt.pictures,data:data.map(f=>'/v/dist/data/'+f)};
const stamp=new Date().toISOString().slice(0,19).replace(/[:T]/g,'-'),results=join(here,'results'),type={html:'text/html',js:'text/javascript',css:'text/css',jpg:'image/jpeg',png:'image/png'};mkdirSync(results,{recursive:true});
const find=(v,f)=>[...(f.startsWith('pages/')?[join(here,f)]:[]),...(v==='dist'?[]:[join(here,v,f)]),join(dist,f)].find(p=>existsSync(p));
const box='<div id="test"><p id="test-line" role="status">Speed test. Loading.</p><p id="test-note">The result stays on this computer.</p><div id="test-out"></div><button id="test-copy" hidden>Copy result</button></div>';
const page=()=>{const css=readFileSync(join(here,'pages/box.css'),'utf8'),set=`<script>self.TEST=${JSON.stringify(TEST)};</script>`;
 if(kind!=='film')return`<!doctype html><html lang="en"><meta charset="utf-8"><title>Speed test</title><style>body{background:#151d17}${css}</style><body>${box}${set}<script src="/pages/${kind}.js"></script></body></html>`;
 return readFileSync(find(versions[0],'index.html'),'utf8').replace(/<html([^>]*)>/,`<html$1 data-build="${versions[0]}">`).replace('</style>',css+'</style>').replace('</main>','</main>'+box+set+'<script>self.LOCALTEST={wait:4};</script>').replace('</body>','<script defer src="/pages/film.js"></script></body>');};
// parts wants to know the program behind every draw: the names are put in as the file is served
const named=s=>{const a='this.u={};let unit=0;';if(s.split(a).length!==2)throw new Error('scene.js: the place for the names has changed (test.mjs, named)');return s.replace(a,'this.p.nm=name;'+a);};
let chrome,dir;const quit=c=>{try{chrome?.kill()}catch{}setTimeout(()=>{if(dir)try{rmSync(dir,{recursive:true,force:true})}catch{}process.exit(c)},600)};
const show=r=>{const file=join(results,`${stamp}-${kind}.json`);writeFileSync(file,JSON.stringify(r,null,1));if(r.errors?.length)console.log('ERRORS',r.errors);
 if(kind==='film'){console.log('Scene'.padEnd(16),'pictures/s of 30'.padStart(17),'longest stop ms'.padStart(16),'program ms'.padStart(11),'size'.padStart(6));for(const c of r.scenes||[])console.log(c.name.padEnd(16),c.fps.toFixed(1).padStart(17),String(Math.round(c.slow)).padStart(16),c.cpu.toFixed(1).padStart(11),String(c.h+'p').padStart(6));console.log('Card:',r.gpu,' pictures shown:',r.pictures,'of 5562');}
 if(kind==='ab'){console.log('ms for a picture, the lower the better. apart: largest difference of a pixel (0-255), pixels over 8, mean; next to it the same for one version drawn twice\n'+'picture'.padEnd(9)+versions.map(v=>v.padStart(10)).join('')+'   program ms        apart                  same twice');for(const q of r.rows)console.log(String(q.n).padEnd(9)+q.ms.map(x=>String(x).padStart(10)).join('')+'   '+q.program.join(' / ').padEnd(18)+q.apart.join(' ').padEnd(23)+q.sameTwice.join(' '));console.log('Card:',r.card);}
 if(kind==='parts')for(const q of r.rows){const b=q.base[0];console.log(`\nPicture ${q.n}: ${b} ms (program ${q.base[1]}${q.base[2]?', card '+q.base[2]:''}); nothing filled ${q.nofill[0]}; again ${q.again[0]}\n left out                 ms saved`);for(const[k,t]of q.rows.slice().sort((x,y)=>x[1]-y[1]))console.log(' '+k.padEnd(24),String(Math.round((b-t)*10)/10).padStart(8),' '+(q.count.split(' ').find(c=>c.startsWith(k+':'))||''));console.log(' its triangles sent, not filled:',q.lines.map(l=>l[0]+' '+l[1]).join(', '));}
 console.log('\nEverything is in',file);};
const srv=http.createServer((q,r)=>{const u=new URL(q.url,'http://x'),send=(b,t)=>{r.writeHead(200,{'content-type':t,'cache-control':'no-store'});r.end(b)};
 if(q.method==='POST'){let b='';q.on('data',d=>b+=d);q.on('end',()=>{r.end('ok');let d;try{d=JSON.parse(b)}catch{return}
  if(u.pathname==='/picture'){for(const k of['a','b','d'])writeFileSync(join(results,`${stamp}-${d.n}-${k==='d'?'apart':versions[k==='a'?0:1]}.png`),Buffer.from(d[k].split(',')[1],'base64'));return;}
  if(u.pathname==='/result'&&!d.ended)console.log('  '+(d.last||''),d.errors?.length?d.errors:'');
  if(u.pathname==='/result'&&d.ended){srv.done=true;show(d);quit(0)}});return;}
 if(u.pathname==='/')return send(page(),'text/html');
 let v=versions[0],f=normalize(u.pathname).replace(/^\/+/,'');const m=f.match(/^v\/([\w-]+)\/(.*)$/);if(m){v=m[1];f=m[2];}if(f.includes('..')||!(v==='dist'||versions.includes(v))){r.writeHead(404);return r.end();}
 const p=find(v,f);if(!p){r.writeHead(404);return r.end();}const b=readFileSync(p);send(u.search==='?names'?named(b.toString()):b,type[f.split('.').pop()]||'application/octet-stream');});
srv.listen(+opt.port||0,'127.0.0.1',()=>{const url=`http://127.0.0.1:${srv.address().port}/`;console.log(`${kind} ${versions.join(' / ')} ${kind==='film'?'':frames.join(',')}\n${url}`);if(opt.url)return;
 const bin=[process.env.CHROME,'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Chromium.app/Contents/MacOS/Chromium','/usr/bin/google-chrome','/usr/bin/chromium','C:/Program Files/Google/Chrome/Application/chrome.exe'].find(p=>p&&existsSync(p));
 if(!bin){console.log('Chrome was not found. Set CHROME to its path, or open the address above in a browser.');return;}
 dir=mkdtempSync(join(tmpdir(),'speed-'));chrome=spawn(bin,[`--user-data-dir=${dir}`,'--no-first-run','--no-default-browser-check','--autoplay-policy=no-user-gesture-required',`--window-size=${String(opt.window||'1470x923').replace('x',',')}`,...(process.env.CHROME_FLAGS||'').split(' ').filter(Boolean),url],{stdio:'ignore'});
 chrome.on('exit',()=>{if(!srv.done){console.log('The browser was closed before the test was over.');quit(1)}});setTimeout(()=>{console.log('No result after 15 minutes, stopped.');quit(1)},(+opt.minutes||15)*60000).unref();});
for(const s of['SIGINT','SIGTERM'])process.on(s,()=>quit(1));
