// Collects the anonymous speed reports of Magic Delivery. POST /api/report stores one visit, GET /summary and /export show them to the owner (REPORT_KEY).
const FROM=['https://magic-delivery.drgoldenpants.chatgpt.site'],LIMIT=32768,A_DAY=3000;
const text=(x,n)=>typeof x==='string'?x.replace(/[\u0000-\u001f]/g,' ').slice(0,n):'',num=(x,a=0,b=1e7)=>Number.isFinite(+x)?Math.min(b,Math.max(a,+x)):0;
const answer=(body,status=200,type='application/json',more={})=>new Response(body,{status,headers:{'content-type':type,'cache-control':'no-store','x-content-type-options':'nosniff',...more}});
const same=(a,b)=>{if(a.length!==b.length)return false;let d=0;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i);return d===0};
// Only what is known here is stored, never the sender's address or what else the browser sends along
const clean=r=>({
 visit:text(r.visit,16),version:text(r.version,8),card:text(r.card,160),os:text(r.os,20),browser:text(r.browser,24),cores:num(r.cores,0,512),memory:num(r.memory,0,1024),screen:text(r.screen,24),
 ready:num(r.ready,0,3600),seconds:num(r.seconds,0,86400),reached:num(r.reached,0,5561),fps:num(r.fps,0,1000),smallest:num(r.smallest,0,4320),drops:num(r.drops),worst:num(r.worst),errors:Array.isArray(r.errors)?r.errors.length:0,
 detail:JSON.stringify({window:text(r.window,16),turned:num(r.turned),slow:num(r.slow),
  stops:(Array.isArray(r.stops)?r.stops:[]).slice(0,40).map(s=>Array.isArray(s)?s.slice(0,3).map(x=>num(x)):[]),
  parts:(Array.isArray(r.parts)?r.parts:[]).slice(0,12).map(p=>({part:text(p?.part,12),fps:num(p?.fps),cpu:num(p?.cpu),cpu95:num(p?.cpu95),wait:num(p?.wait),wait95:num(p?.wait95),sizes:Object.fromEntries(Object.entries(p?.sizes||{}).slice(0,6).filter(([k])=>/^\d{3,4}$/.test(k)).map(([k,v])=>[k,num(v)]))})),
  prepared:(Array.isArray(r.prepared)?r.prepared:[]).slice(0,120).map(p=>Array.isArray(p)?[typeof p[0]==='number'?p[0]:text(String(p[0]),12),num(p[1])]:[]),
  errors:(Array.isArray(r.errors)?r.errors:[]).slice(0,8).map(e=>text(String(e),300))})});
const COLUMNS=['visit','day','at','version','card','os','browser','cores','memory','screen','ready','seconds','reached','fps','smallest','drops','worst','errors','detail'];
export default{async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname==='/api/report'){
  const origin=request.headers.get('origin');
  if(request.method!=='POST')return answer('{}',405);
  if(!FROM.includes(origin))return answer('{}',403);
  const cors={'access-control-allow-origin':origin,vary:'origin'};
  if(+(request.headers.get('content-length')||0)>LIMIT)return answer('{}',413,undefined,cors);
  let r;try{const body=await request.text();if(body.length>LIMIT)return answer('{}',413,undefined,cors);r=clean(JSON.parse(body))}catch{return answer('{}',400,undefined,cors)}
  if(!/^[0-9a-f]{16}$/.test(r.visit))return answer('{}',400,undefined,cors);
  const at=new Date().toISOString(),day=at.slice(0,10),row={...r,day,at};
  const today=await env.DB.prepare('SELECT count(*) AS n FROM reports WHERE day=?').bind(day).first();
  if(today.n>=A_DAY&&!await env.DB.prepare('SELECT 1 AS x FROM reports WHERE visit=?').bind(r.visit).first())return answer('{}',429,undefined,cors);
  // a later report of the same visit takes the place of the earlier one
  await env.DB.prepare(`INSERT INTO reports (${COLUMNS}) VALUES (${COLUMNS.map(()=>'?')}) ON CONFLICT(visit) DO UPDATE SET ${COLUMNS.slice(2).map(c=>c+'=excluded.'+c)} WHERE excluded.seconds>=reports.seconds`).bind(...COLUMNS.map(c=>row[c])).run();
  return answer('{}',200,undefined,cors);
 }
 if(url.pathname==='/export'||url.pathname==='/summary'){
  const key=env.REPORT_KEY||'',given=url.searchParams.get('key')||(request.headers.get('authorization')||'').replace(/^Bearer /,'');
  if(key.length<16||!same(key,given))return answer('not found',404,'text/plain');
  if(url.pathname==='/export'){const q=await env.DB.prepare('SELECT * FROM reports ORDER BY at DESC LIMIT 2000').all();return answer(JSON.stringify(q.results.map(r=>({...r,detail:JSON.parse(r.detail)})),null,1))}
  const q=await env.DB.prepare(`SELECT card,os,count(*) AS visits,round(avg(fps),1) AS fps,min(fps) AS slowest,round(avg(ready),1) AS ready,round(avg(worst)) AS stop,round(avg(drops),1) AS drops,sum(errors>0) AS faults FROM reports WHERE seconds>=5 OR errors>0 GROUP BY card,os ORDER BY visits DESC LIMIT 200`).all();
  const esc=x=>String(x??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),H=['Card','System','Visits','Pictures a second','Slowest visit','Seconds to load','Longest stop (ms)','Size drops','Visits with faults'];
  return answer(`<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Magic Delivery reports</title><style>body{font:15px/1.5 system-ui;margin:32px;color:#1c2a22}table{border-collapse:collapse}td,th{padding:6px 12px;border-bottom:1px solid #cfd8d2;text-align:left}</style><h1>Magic Delivery reports</h1>${q.results.length?`<table><tr>${H.map(h=>`<th>${h}</th>`).join('')}</tr>${q.results.map(r=>`<tr>${Object.values(r).map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</table>`:'<p>No reports yet.</p>'}`,200,'text/html;charset=utf-8',{'referrer-policy':'no-referrer','content-security-policy':"default-src 'none';style-src 'unsafe-inline'"});
 }
 return url.pathname==='/'?answer('Magic Delivery reports',200,'text/plain'):answer('not found',404,'text/plain');
}};
