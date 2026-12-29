// Compare renderings made by COVERAGE=1 node tools/flight/stills.mjs.
// Run as node tools/flight/palette.mjs reference paint report [earlier-paint].
// This analysis never feeds back into the renderer. The original geometry's
// colour and lighting are the reference, not the source of painted pixels.
import {chromium} from 'playwright';
import {readFileSync,writeFileSync,readdirSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {strict as assert} from 'node:assert';
const [ref,paint,out,earlier]=process.argv.slice(2);
assert(ref && paint && out);
const folders=[ref,paint,...(earlier?[earlier]:[])];
const cut=JSON.parse(readFileSync(new URL('../../src/flight.json',import.meta.url)));
const list=readdirSync(ref).filter(f=>/^\d{5}\.jpg$/.test(f)).sort().map(f=>f.slice(0,-4));
assert(list.length && (!process.env.COUNT || list.length===Number(process.env.COUNT)));
mkdirSync(out,{recursive:true});
const source=(folder,key,ext)=>'data:image/'+(ext==='jpg'?'jpeg':'png')+';base64,'+readFileSync(join(folder,key+'.'+ext)).toString('base64');

function compare(){
 const images=[...document.images],result={};
 const w=images[0].naturalWidth/4,h=images[0].naturalHeight/4;
 // Average small patches in display space so grain and the exact positions of
 // individual hairs and brush marks don't dominate the colour measurement.
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 ctx.imageSmoothingQuality='high';
 const samples=images.map(im=>{
   if(im.naturalWidth!==4*w||im.naturalHeight!==4*h)throw new Error('Size mismatch');
   ctx.drawImage(im,0,0,w,h);return ctx.getImageData(0,0,w,h).data;
 });
 // IEC sRGB to CIE L*a*b*, D65 white. Keep lightness separate from the
 // distance in the a*,b* plane. Dark pen strokes intentionally affect L*.
 const A=Array.from({length:256},(_,i)=>i/255<=.04045?i/3294.6:((i/255+.055)/1.055)**2.4);
 const f=t=>t>216/24389?Math.cbrt(t):841/108*t+4/29;
 function lab(a,i){
   const r=A[a[i]],g=A[a[i+1]],b=A[a[i+2]];
   const x=f((.4124564*r+.3575761*g+.1804375*b)/.95047);
   const y=f(.2126729*r+.7151522*g+.0721750*b);
   const z=f((.0193339*r+.1191920*g+.9503041*b)/1.08883);
   return [116*y-16,500*(x-y),200*(y-z)];
 }
 const masks=samples.filter((a,i)=>i%2===1);
 for(const [layer,inside] of [['rider',true],['scene',false]]){
   const pts=[];
   // Keep only patches all versions agree are opaque foreground or clear background.
   for(let i=0;i<w*h*4;i+=4)if(masks.every(m=>inside?m[i]>242:m[i]<10))pts.push(i);
   const row=result[layer]={patches:pts.length};
   if(pts.length<24)continue;
   for(let j=2;j<samples.length;j+=2){
     let light=0,ab=0,da=0,db=0,dl=0;
     for(const i of pts){
       const [l,a,b]=lab(samples[0],i),[l1,a1,b1]=lab(samples[j],i);
       light+=Math.abs(l1-l);ab+=Math.hypot(a1-a,b1-b);
       da+=a1-a;db+=b1-b;dl+=l1-l;
     }
     const [chroma,lightness,dL,daMean,dbMean]=[ab,light,dl,da,db].map(x=>+(x/pts.length).toFixed(3));
     row[j===2?'paint':'earlier']={chroma,lightness,dL,daMean,dbMean};
   }
 }
 return result;
}
const browser=await chromium.launch();
const rows=[];
try{
 const page=await browser.newPage({viewport:{width:1604,height:510}});
 await page.setContent(`<!doctype html><meta charset=utf-8><style>
 body{margin:0;background:#111f25;color:#faefd9;font-family:Arial,sans-serif}
 header{display:grid;grid-template-columns:1fr 1fr;gap:4px}
 header div{height:60px;display:flex;align-items:center;justify-content:space-between;padding:0 20px}
 b{font-size:22px;font-weight:600}span{font-size:19px;color:#c5d3d0}
 main{display:grid;grid-template-columns:800px 800px;gap:4px}img{display:none}
 img:nth-child(1),img:nth-child(3){width:800px;height:450px;display:block}
 </style><header><div><b>3D reference</b><span id=chapter></span></div>
 <div><b>Painted flight</b><span id=clock></span></div></header><main></main>`);
 for(const key of list){
   const n=Number(key),scene=cut.chapters.findLast(c=>c.from<=n).name;
   const time=new Date(n/cut.fps*1000).toISOString().slice(14,22);
   const data=folders.flatMap(d=>['jpg','png'].map(ext=>source(d,key,ext)));
   await page.evaluate(async({scene,n,time,data})=>{
     document.getElementById('chapter').textContent=scene;
     document.getElementById('clock').textContent=time+'     ·     Frame '+n;
     const root=document.querySelector('main');root.replaceChildren();
     await Promise.all(data.map(async src=>{const im=new Image();im.src=src;root.append(im);await im.decode();}));
   },{scene,n,time,data});
   const scores=await page.evaluate(compare);
   rows.push({n,chapter:scene,...scores});
   await page.screenshot({path:join(out,key+'.jpg'),quality:96});
   console.log(n,scene,scores.rider.paint?.chroma,scores.scene.paint?.chroma);
 }
}finally{await browser.close();}
const summary={};
for(const layer of ['rider','scene']){
 const valid=rows.map(r=>r[layer]).filter(r=>r.paint);
 assert(valid.length);
 summary[layer]={frames:valid.length};
 for(const version of ['paint',...(earlier?['earlier']:[])]){
   summary[layer][version]={};
   for(const k of ['chroma','lightness','dL','daMean','dbMean']){
     const mean=valid.reduce((s,r)=>s+r[version][k],0)/valid.length;
     summary[layer][version][k]=+mean.toFixed(3);
   }
 }
}
console.log(JSON.stringify(summary));
writeFileSync(join(out,'palette.json'),JSON.stringify({summary,rows},null,2)+'\n');
