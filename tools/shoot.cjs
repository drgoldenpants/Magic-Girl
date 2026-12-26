// Headless render: node tools/shoot.cjs out_dir frame[,frame...] [--w 1280] [--scene x] [--studio '{json}'] [--q 1] [--fg 2] [--film]   (fg: the rider is drawn that many times larger and averaged down; --film: as in the film, scene 1.5 times as large, smooth motion blur, fine shadows; --boot '{"ss":2}' for other options of boot())
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{const a=process.argv.slice(2),opt=(k,d)=>{const i=a.indexOf('--'+k);return i<0?d:a[i+1];};const out=a[0];fs.mkdirSync(out,{recursive:true});
const w=+opt('w',1280),h=w*9/16;const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();
p.on('console',m=>console.log(m.text()));p.on('pageerror',e=>console.log('PAGEERR',e.message.slice(0,1500)));
await p.goto('file://'+path.resolve(__dirname,'../index.html')+'?headless=1');
await p.evaluate(async({w,h,q,fg,st,more})=>{await loadAssets();const c=document.getElementById('c');c.width=w;c.height=h;const t=performance.now();window.STUDIO=st;boot(c,{q,fg,...more});gl.finish();console.log('boot ms',Math.round(performance.now()-t),'ok');},{w,h,q:+opt('q',.5),fg:+opt('fg',w>1300?1:2),st:opt('studio')?JSON.parse(opt('studio')):null,more:{...(a.includes('--film')?{q:1,fg:1,ss:1.5,fine:1,sm:4096}:{}),...JSON.parse(opt('boot','{}'))}});
const scene=opt('scene');const studios=opt('studios')?JSON.parse(opt('studios')):null;const frames=studios?studios.map((_,i)=>i):a[1].split(',').map(Number);
for(const f of frames){const r=await p.evaluate(async({f,scene,s})=>{if(s)window.STUDIO=s;if(globalThis.riderFilm)await riderFilm(s?s.r||0:f);const t=performance.now();drawScene(s?0:f,{scene});const u=document.getElementById('c').toDataURL('image/png');return{u,ms:Math.round(performance.now()-t)};},{f,scene,s:studios&&studios[f]});
 fs.writeFileSync(path.join(out,String(f).padStart(4,'0')+'.png'),Buffer.from(r.u.split(',')[1],'base64'));console.log('frame',f,r.ms+'ms');}
await b.close();})().catch(e=>{console.error(e.message.slice(0,3000));process.exit(1);});
