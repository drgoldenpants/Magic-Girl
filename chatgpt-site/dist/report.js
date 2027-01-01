'use strict';
// Anonymous speed reports: which card, how large and how fast the pictures were, where the film stood still, what went wrong.
// No cookie, no name, nothing kept on the visitor's computer. `visit` is a number of chance for this one visit, so that a later report replaces the earlier one.
// Nothing is sent while REPORTS is empty, or where the browser asks not to be followed. `?report` shows the report on the page instead of sending it.
(()=>{
 const REPORTS='https://magic-delivery-reports.drgoldenpants.chatgpt.site';   // address of the small Site that collects them (tools/reports/README.md), without a stroke at the end
 const VERSION='21',show=new URLSearchParams(location.search).has('report'),state=liveFlight;
 const near=h=>/^(localhost|127\.|\[::1\])/.test(h);   // played on the maker's own computer: a test, not a visit (unless the collector stands there too)
 if(!show&&(!REPORTS||near(location.hostname)&&!near(new URL(REPORTS).hostname)||navigator.globalPrivacyControl||navigator.doNotTrack==='1'))return;
 const CUT=[0,502,701,1169,1608,1956,2385,2669,3476,4168,4737,4970],NAME=['farm','bridge','forest','meadow','cliffs','ship','storm','sky','city','race','space','home'];
 const visit=[...crypto.getRandomValues(new Uint8Array(8))].map(x=>x.toString(16).padStart(2,'0')).join('');
 const ua=navigator.userAgent,os=/Windows/.test(ua)?'Windows':/Android/.test(ua)?'Android':/iPhone|iPad/.test(ua)?'iOS':/Mac/.test(ua)?'macOS':/CrOS/.test(ua)?'ChromeOS':/Linux/.test(ua)?'Linux':'other';
 const browser=/(Edg|OPR|Firefox)\/(\d+)/.exec(ua)||/(Chrome)\/(\d+)/.exec(ua);
 const name=browser?browser[1]+' '+browser[2]:/Version\/(\d+).*Safari/.test(ua)?'Safari '+/Version\/(\d+)/.exec(ua)[1]:'other';
 const part=n=>{let i=CUT.length-1;while(i&&CUT[i]>n)i--;return i};
 const rows=CUT.map(()=>({time:0,shown:0,cpu:[],wait:[],h:{}})),stops=[];let ready=0,last=null,turned=0,slow=0,drops=0,height=0,reached=0,smallest=1e9;
 const mid=(a,q=.5)=>a.length?Math.round(a.slice().sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*q))]*10)/10:null;
 const keep=(a,x)=>{if(a.length<400)a.push(x);else a[Math.floor(Math.random()*400)]=x};
 state.watch=(d,now)=>{
  if(!ready)ready=now;   // since the visitor opened the page
  if(d.idle||state.status!=='playing'){last=null;return}
  const i=part(d.n),r=rows[i];
  // a jump by key, a pause or a hidden page is no stop of the film
  if(last&&d.n>last.n&&d.n-last.n<150){const gap=now-last.now;if(gap<10000){r.time+=gap;r.shown++;if(gap>250&&stops.length<40)stops.push([Math.round(d.n),Math.round(gap),d.h])}}
  if(height&&d.h<height)drops++;height=d.h;smallest=Math.min(smallest,d.h);reached=Math.max(reached,d.n);
  keep(r.cpu,d.cpu);keep(r.wait,d.wait);r.h[d.h]=(r.h[d.h]||0)+1;if(d.orbit)turned++;if(state.slow)slow++;last={n:d.n,now};
 };
 const report=()=>{
  const all=rows.reduce((a,r)=>({t:a.t+r.time,n:a.n+r.shown}),{t:0,n:0});
  return{visit,version:VERSION,card:String(state.card||'').slice(0,160),os,browser:name,cores:navigator.hardwareConcurrency||0,memory:navigator.deviceMemory||0,
   screen:[screen.width,screen.height,Math.round(devicePixelRatio*100)/100].join('x'),window:[innerWidth,innerHeight].join('x'),
   ready:Math.round(ready/100)/10,seconds:Math.round(all.t/1000),reached:Math.round(reached),fps:all.t?Math.round(all.n*10000/all.t)/10:0,
   smallest:smallest<1e9?smallest:0,drops,stops,worst:stops.reduce((a,s)=>Math.max(a,s[1]),0),turned,slow,
   parts:rows.map((r,i)=>r.shown?{part:NAME[i],fps:Math.round(r.shown*10000/r.time)/10,cpu:mid(r.cpu),cpu95:mid(r.cpu,.95),wait:mid(r.wait),wait95:mid(r.wait,.95),sizes:r.h}:null).filter(Boolean),
   prepared:(state.preparations||[]).slice(0,120),errors:[...state.errors,...faults].slice(0,8).map(e=>String(e).slice(0,300))};
 };
 const faults=[];addEventListener('error',e=>{if(e.message&&faults.length<8)faults.push(e.message)});addEventListener('unhandledrejection',e=>{if(faults.length<8)faults.push(String(e.reason))});
 let sent='';
 const send=()=>{
  const text=JSON.stringify(report());if(text===sent||text.length>30000)return;sent=text;
  // plain text: no question to the other Site beforehand, and it still goes out while the page closes
  try{if(!navigator.sendBeacon(REPORTS+'/api/report',text))throw 0}catch{fetch(REPORTS+'/api/report',{method:'POST',body:text,keepalive:text.length<60000,credentials:'omit'}).catch(()=>{})}
 };
 if(show){
  const box=document.createElement('pre');box.style.cssText='position:fixed;left:12px;top:12px;max-height:92vh;max-width:46vw;overflow:auto;margin:0;padding:12px;border-radius:8px;background:#0b1712d9;color:#fff4cf;font:12px/1.4 ui-monospace,monospace;user-select:text;-webkit-user-select:text;white-space:pre-wrap;z-index:9';
  document.body.append(box);for(const k of['pointerdown','click','pointermove'])box.addEventListener(k,e=>e.stopPropagation());setInterval(()=>{if(!getSelection().toString())box.textContent=JSON.stringify(report(),null,1).replace(/\[\s+([^\[\]{}]{0,60}?)\s+\]/g,(m,x)=>'['+x.replace(/\s+/g,' ')+']')},1000);return;
 }
 // at the end of the film, when something breaks, and when the visitor leaves
 let ended=false,broken=0;setInterval(()=>{if(reached>5400&&!ended){ended=true;send()}const n=state.errors.length+faults.length;if(n>broken){broken=n;send()}},3000);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)send()});addEventListener('pagehide',send);
})();
