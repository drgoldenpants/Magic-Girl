// node tools/straw/way.cjs <absolute page.html> <out.json> [from to ...]: flies the whole film once without drawing it and writes down, for every film picture, how the broom lies in the world it is in
// (POSE=1: her pose as well and every STEP-th picture only, for tools/straw/bench.cjs)
// (src/27m_straw_life.js bends the straw by it). The worlds are set up as always; only the drawing of the single pictures is left out, so a picture takes some tenths of a second. Then: node tools/straw/pack.mjs <out.json ...>
const{chromium}=(()=>{try{return require('playwright');}catch(e){return require('/opt/node22/lib/node_modules/playwright');}})(),fs=require('fs');(async()=>{const[,,P,O,...L]=process.argv;
const br=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-dev-shm-usage']}),p=await br.newPage();p.setDefaultTimeout(0);p.on('pageerror',e=>console.log('page error '+e.message));p.on('console',m=>{const t=m.text();if(!/GL Driver/.test(t))console.log(t.slice(0,600));});
await p.goto('file://'+P+'?headless=1');
const POSE=!!process.env.POSE,STEP=+(process.env.STEP||1);const N=await p.evaluate(async POSE=>{await loadAssets();const c=document.getElementById('c');c.width=320;c.height=180;boot(c,{q:1,fg:1,ss:1,fine:0,sm:256});
 const D=['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced','generateMipmap','blitFramebuffer'],no=()=>{},off=()=>{for(const m of D)gl[m]=no;},on=()=>{for(const m of D)delete gl[m];};let quiet=0;
 const js=journeyScene;journeyScene=k=>{if(!quiet)return js(k);on();try{return js(k);}finally{off();}};
 let got=[];const r5=v=>+v.toPrecision(8);riderUpdate=()=>RID;riderDepth=()=>{};
 drawRider=(it,cam)=>{if(it.kind!=='rider2'||cam!==it.cam&&got.length)return;const b=it.broom||BROOM0,f=AIR?AIR.f:it.air??it.f;got.push({k:LAY.now?'L'+LAY.now.id:JLIGHT.k,m:[...it.m].map(r5),c:[...it.cam.w].map(r5),F:it.cam.F,s:r5(airSpeed(f)),D:it.P.broomM?[...it.P.broomM].map(r5):0,br:b.br.map(r5),bq:b.bq.map(r5),bs:(b.bs||BROOM0.bs).map(r5),z:b.soft,nn:b.n,f:it.f,...(POSE?{P:it.P,look:it.look,k0:JLIGHT.k,bag:it.bag}:{})});};
 window.way=m=>{got=[];quiet=1;off();try{drawFlight(m);}finally{on();quiet=0;}return got;};return filmLength();},POSE);
if(!L.length)L.push(0,N);console.log('film',N,'here',L.join(' '));const R=fs.existsSync(O)?JSON.parse(fs.readFileSync(O)):{};const t0=Date.now();
await p.evaluate(m=>{drawFlight(m);},+L[0]).catch(e=>console.log('first picture',e.message));
for(let l=0;l<L.length;l+=2)for(let m=+L[l],b=Math.min(+L[l+1],N);m<b;m+=10){if(R[m]&&R[Math.min(m+10-STEP,b-1)])continue;const q=await p.evaluate(([m,e,z])=>{const o={};for(let i=m;i<e;i+=z)try{o[i]={n:TEMPO.at(i),g:way(i)};}catch(x){o[i]={n:TEMPO.at(i),err:x.message.slice(0,200)};}return o;},[m,Math.min(m+10,b),STEP]);Object.assign(R,q);if(m%200<10){fs.writeFileSync(O,JSON.stringify(R));console.log(m,((Date.now()-t0)/1000).toFixed(0)+' s',q[m].err||q[m].g.map(v=>v.k).join());}}
fs.writeFileSync(O,JSON.stringify(R));console.log('done',Object.keys(R).length,'errors',Object.values(R).filter(v=>v.err||!v.g.length).length);await br.close();})();
