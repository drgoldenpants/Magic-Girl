// node landdump.mjs <page.html> <out.json> [first last] : what the cloth of the landing needs to know, taken from the built page (node tools/build.mjs page.html):
// for every picture of leg Z the bones, her place and the place of the broom (NIGHTFALL, 27z_land_act.js). Then:
//   node landsim.mjs out.json dress.f32 && python3 landpack.py dress.f32 ../../assets/landing_sim.bin.gz 64      (about 80 s) – needed again whenever her movement or the broom's has changed
import{writeFileSync}from'node:fs';import{createRequire}from'node:module';import path from'node:path';
const need=createRequire(import.meta.url);let chromium;try{({chromium}=need('playwright'));}catch{({chromium}=createRequire('/opt/node22/lib/node_modules/')('playwright'));}
const[page,out,a='9094',b='9440']=process.argv.slice(2),B=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']}),p=await B.newPage();p.setDefaultTimeout(0);
await p.goto('file://'+path.resolve(page)+'?headless=1');const r=await p.evaluate(async([a,b])=>{await loadAssets();const c=document.getElementById('c');c.width=64;c.height=36;boot(c,{q:1,fg:1,ss:1,fine:0,sm:256});
 const N=NIGHTFALL,n=b-a+1,W=23*16+32,X=new Float64Array(n*W);for(let i=0;i<n;i++){const O=RIG.pose(N.pose(a+i));let o=i*W;for(const m of O){X.set(m,o);o+=16;}X.set(N.body(a+i),o);X.set(N.her(a+i),o+16);}
 const u=new Uint8Array(X.buffer);let s='';for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode.apply(null,u.subarray(i,i+32768));return{a,n,X:btoa(s)};},[+a,+b]);
writeFileSync(out,JSON.stringify(r));await B.close();console.log('pictures',r.a,'to',r.a+r.n-1);
