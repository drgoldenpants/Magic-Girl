// Which thing in the picture takes the card's time. The same picture again and again, each time without one of the drawing programs, or with its triangles sent but none filled.
const ASSETS={};self.window=self;self.document={createElement(){return new OffscreenCanvas(1,1)}};
importScripts('../scene.js?names');
const P=WebGL2RenderingContext.prototype,sleep=t=>new Promise(r=>setTimeout(r,t)),med=a=>{const b=a.slice().sort((x,y)=>x-y);return b[b.length>>1]},r1=x=>Math.round(x*10)/10;
let mode=null,name='',tf=false,prog=null,vw=0,count=null;
const own={};for(const k of['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced','useProgram','viewport','beginTransformFeedback','endTransformFeedback'])own[k]=P[k];
P.useProgram=function(p){prog=p;return own.useProgram.call(this,p)};P.viewport=function(...a){vw=a[2];return own.viewport.apply(this,a)};
P.beginTransformFeedback=function(m){tf=true;return own.beginTransformFeedback.call(this,m)};P.endTransformFeedback=function(){tf=false;return own.endTransformFeedback.call(this)};
const wrap=(k,num)=>{const f=own[k];P[k]=function(...a){if(tf||!mode&&!count)return f.apply(this,a);const n=prog&&prog.nm||'?',t=num(a);if(count){const key=t<=4?'flat pictures':n,c=count.get(key)||[0,0,vw];c[0]++;c[1]+=t/3;c[2]=Math.max(c[2],vw);count.set(key,c);}
 if(mode){const hit=name==='*'||(name==='flat pictures'?t<=4:name[0]==='@'?String(vw)===name.slice(1):n===name&&t>4);if(hit){if(mode==='without')return;const g=this,on=g.isEnabled(g.CULL_FACE),c=g.getParameter(g.CULL_FACE_MODE);g.enable(g.CULL_FACE);g.cullFace(g.FRONT_AND_BACK);f.apply(g,a);g.cullFace(c);if(!on)g.disable(g.CULL_FACE);return;}}return f.apply(this,a)}};
wrap('drawElements',a=>a[1]);wrap('drawArrays',a=>a[2]);wrap('drawElementsInstanced',a=>a[1]*a[4]);wrap('drawArraysInstanced',a=>a[2]*a[3]);
self.onmessage=async e=>{const{files,frames,h,few}=e.data;try{
 importScripts(...files);delete ASSETS['flight.mp3'];await loadAssets();const cv=new OffscreenCanvas(768,432);boot(cv,{q:.8,fg:1,sm:1024,keep:false});CITY.probeWidth=768;resizeAll(h*16/9,h,1);
 const px=new Uint8Array(4),full=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)},Q=gl.getExtension('EXT_disjoint_timer_query_webgl2');
 for(const n of frames){const o={n,timer:!!Q,rows:[]};for(let k=few?1:4;k--;){drawFlight(n-k);full();await sleep(1)}
  const run=async(times,card)=>{const s=[],c=[],g=[];for(let i=0;i<times;i++){let q=null;if(card&&Q){q=gl.createQuery();gl.beginQuery(Q.TIME_ELAPSED_EXT,q)}const t=performance.now();drawFlight(n);if(q)gl.endQuery(Q.TIME_ELAPSED_EXT);const u=performance.now();full();const z=performance.now();s.push(z-t);c.push(u-t);if(q){for(let j=0;j<60&&!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE);j++)await sleep(3);if(gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))g.push(gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6);gl.deleteQuery(q)}await sleep(1)}return[r1(med(s)),r1(med(c)),...(g.length?[r1(med(g))]:[])]};
  count=new Map();drawFlight(n);full();const C=[...count].sort((a,b)=>b[1][1]-a[1][1]);count=null;
  const keep=few?2:n===240||n===5116?8:17,L=C.slice(0,keep).map(c=>c[0]);if(!L.includes('flat pictures'))L.push('flat pictures');o.count=C.slice(0,30).map(([k,c])=>k+':'+c[0]+'x'+Math.round(c[1])+'@'+c[2]).join(' ');
  o.base=await run(few?1:5,true);postMessage({stage:n+' base'});
  mode='flat';name='*';o.nofill=await run(few?1:3);mode=null;
  const W_=[...new Set(C.map(c=>c[1][2]))].filter(w=>w!==Math.round(h*16/9)).slice(0,few?1:5);for(const w of W_){mode='without';name='@'+w;o.rows.push(['size '+w,...(await run(few?1:2)).slice(0,2)]);mode=null;}
  for(const k of L){name=k;mode='without';const a=await run(few?1:3);mode=null;o.rows.push([k,a[0],a[1]]);}
  o.again=await run(few?1:3);
  // the four that cost the most: their triangles without filling them
  const top=o.rows.filter(r=>!/^size|^flat/.test(r[0])).sort((a,b)=>a[1]-b[1]).slice(0,few?1:4);o.lines=[];for(const r of top){name=r[0];mode='flat';o.lines.push([r[0],...(await run(few?1:3)).slice(0,2)]);mode=null;}
  postMessage({o});await sleep(20);}
 postMessage({done:true});
}catch(x){postMessage({error:String(x.stack||x).slice(0,600)});}};
