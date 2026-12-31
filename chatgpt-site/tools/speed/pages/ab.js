// Two versions side by side in the same run: the same picture first from one, then from the other, in turns. How long each takes, and whether the pictures are the same
(async()=>{const line=document.getElementById('test-line'),out=document.getElementById('test-out'),T=self.TEST,R={kind:'ab',versions:T.versions,at:new Date().toISOString(),browser:navigator.userAgent,h:T.h,rows:[],errors:[]},med=a=>a.slice().sort((x,y)=>x-y)[a.length>>1],r1=x=>Math.round(x*10)/10;
const open=v=>{const w=new Worker('/v/'+v+'/pages/ab-worker.js'),q=[];w.onmessage=e=>q.shift()(e.data);w.onerror=e=>{const f=q.shift();f&&f({error:String(e.message)})};return m=>new Promise(r=>{q.push(r);w.postMessage(m)})};
const say=x=>{line.textContent=x+' Please keep this window in front.'},ask=async(w,m)=>{const d=await w(m);if(d.error)throw new Error(d.error);return d};
const png=async(b,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').putImageData(new ImageData(b,w,h),0,0);return c.toDataURL('image/png')};
try{say('Loading both versions.');const W=T.versions.map(open);for(const w of W)R.card=(await ask(w,{files:T.data,h:T.h})).card;
 for(const n of T.frames){say('Picture '+n+'.');for(const w of W)await ask(w,{n,warm:T.few?1:4});const t=[[],[]],c=[[],[]];
  for(let i=0;i<(T.few?1:8);i++)for(const k of i&1?[1,0]:[0,1]){const d=await ask(W[k],{n,time:1});t[k].push(d.all);c[k].push(d.cpu)}
  const A=await ask(W[0],{n,shot:1}),A2=await ask(W[0],{n,shot:1}),B=await ask(W[1],{n,shot:1});
  const far=(a,b)=>{let m=0,s=0,o=0;const D=new Uint8ClampedArray(a.length);for(let i=0;i<a.length;i+=4){const d=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),Math.abs(a[i+2]-b[i+2]));s+=d;if(d>m)m=d;if(d>8)o++;D[i]=D[i+1]=D[i+2]=Math.min(255,d*8);D[i+3]=255}return{most:m,over8:o,mean:+(s*4/a.length).toFixed(3),D}};
  const x=far(A.px,B.px),y=far(A.px,A2.px),row={n,ms:t.map(a=>r1(med(a))),program:c.map(a=>r1(med(a))),apart:[x.most,x.over8,x.mean],sameTwice:[y.most,y.over8,y.mean]};R.rows.push(row);out.textContent=R.rows.map(r=>r.n+': '+r.ms.join(' / ')+' ms, apart '+r.apart.join(' ')).join('\n');out.style.whiteSpace='pre';
  if(T.pictures)await fetch('/picture',{method:'POST',body:JSON.stringify({n,a:await png(A.px,A.w,A.h),b:await png(B.px,B.w,B.h),d:await png(x.D,A.w,A.h)})})}
}catch(e){R.errors.push(String(e.message).slice(0,500))}
await fetch('/result',{method:'POST',body:JSON.stringify({...R,ended:true})});line.textContent='Finished. You can close this window.'})();
