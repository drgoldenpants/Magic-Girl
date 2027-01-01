// Turning the view while the film plays. <dist> <out.json> <start pictures, ..> : in each place drag, hold, let go, grab again on the way back, let go
import {chromium} from 'playwright';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';
const [dist,out,list]=process.argv.slice(2),T={html:'text/html',js:'text/javascript',json:'application/json',jpg:'image/jpeg',webp:'image/webp',mp4:'video/mp4',mp3:'audio/mpeg',svg:'image/svg+xml'};
const sv=http.createServer((q,r)=>{const f=path.join(dist,decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html'));fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':T[f.split('.').pop()]||'application/octet-stream'});r.end(b)})});
await new Promise(r=>sv.listen(0,'127.0.0.1',r));
const b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio','--autoplay-policy=no-user-gesture-required','--use-angle=metal']}),p=await b.newPage({viewport:{width:1280,height:720}}),bad=[];
p.on('pageerror',e=>bad.push('page: '+e.message.slice(0,300)));p.on('console',m=>{if(['warning','error'].includes(m.type()))bad.push(m.text().slice(0,300))});
const S=()=>p.evaluate(()=>({f:liveFlight.frame,st:liveFlight.status,v:liveFlight.view,on:liveFlight.sound.on,c:document.querySelector('main').className,k:log.length}));
const res=[],need=(ok,t)=>{if(!ok)bad.push(t)};
try{
await p.goto('http://127.0.0.1:'+sv.address().port+'/');
await p.waitForFunction(()=>typeof liveFlight!=='undefined'&&document.querySelector('main.ready'),null,{timeout:60000});
await p.evaluate(()=>{window.log=[];liveFlight.onpicture=(n,ms,cpu,h,now)=>log.push([n,+ms.toFixed(1),h,+now.toFixed(1),liveFlight.view&&[+liveFlight.view.x.toFixed(4),+liveFlight.view.y.toFixed(4)],liveFlight.status,liveFlight.sound.on,+cpu.toFixed(1)])});
await p.keyboard.press('Space');await p.waitForFunction(()=>liveFlight.frame>3,null,{timeout:30000});
const X=640,Y=360,drag=async(dx,dy,ms)=>{const n=Math.round(ms/16);for(let i=1;i<=n;i++){const u=i/n,e=u*u*(3-2*u);await p.mouse.move(X+dx*e,Y+dy*e);await p.waitForTimeout(12)}};
let cur=0;
for(const start of list.split(',').map(Number)){
 // to the place: five seconds a step
 cur=(await S()).f;
 for(let k=Math.round((start-cur)/150);k>0;k--){const was=await p.evaluate(()=>liveFlight.frame);await p.keyboard.press('ArrowRight');await p.waitForFunction(w=>liveFlight.frame>w+100,was,{timeout:60000})}
 await p.waitForFunction(()=>liveFlight.status==='playing'&&liveFlight.sound.on,null,{timeout:60000}).catch(()=>need(0,start+' does not play'));await p.waitForTimeout(700);
 if(process.env.REST){await p.keyboard.press('Space');await p.waitForTimeout(+process.env.REST);console.log(start,'prepared:',await p.evaluate(()=>liveFlight.preparations.length+' '+JSON.stringify(liveFlight.preparations.slice(-3))));await p.keyboard.press('Space');await p.waitForFunction(()=>liveFlight.status==='playing')}
 if(process.env.PLAIN){const a=await S();await p.waitForTimeout(3500);const e=await S();res.push({start,from:a.k,to:e.k,a:a.f,z:e.f});continue}
 const a=await S();await p.mouse.move(X,Y);await p.mouse.down();await drag(260,-60,700);await p.waitForTimeout(500);const h=await S();
 need(h.st==='playing'&&h.on&&h.f>a.f+15,`${start} the film stopped while dragging ${JSON.stringify(h)}`);
 need(h.v&&Math.abs(h.v.x+260*2*Math.PI/1280)<.02&&Math.abs(h.v.y-60*2/720)<.01,`${start} angle ${JSON.stringify(h.v)}`);
 need(/dragging/.test(h.c),start+' no hand');
 if(process.env.SHOT)await p.screenshot({path:process.env.SHOT+start+'.jpg',quality:80,type:'jpeg'});
 await p.mouse.up();await p.waitForTimeout(280);const w=await S();await p.mouse.move(X,Y);await p.mouse.down();await drag(-150,30,350);const g=await S();await p.waitForTimeout(200);await p.mouse.up();
 need(!w.v||Math.abs(w.v.x)<Math.abs(h.v?.x),`${start} does not come back ${JSON.stringify(w.v)}`);
 await p.waitForTimeout(1500);const e=await S();need(e.v===null&&e.st==='playing'&&e.on&&e.f>g.f,`${start} not behind her again ${JSON.stringify(e)}`);
 res.push({start,from:a.k,to:e.k,a:a.f,z:e.f});
}
const L=await p.evaluate(()=>log);
for(const r of res){const q=L.slice(r.from,r.to),gap=q.slice(1).map((x,i)=>x[3]-q[i][3]),turn=process.env.PLAIN?q:q.filter(x=>x[4]),cp=turn.map(x=>x[7]).sort((a,b)=>a-b),cost=turn.map(x=>x[1]).sort((a,b)=>a-b);
 // jerks: the largest step of the angle from picture to picture
 let jump=0;for(let i=1;i<q.length;i++){const d=Math.abs((q[i][4]?.[0]||0)-(q[i-1][4]?.[0]||0))/Math.max(1,q[i][0]-q[i-1][0]);jump=Math.max(jump,Math.min(d,6.283-d))}
 let back=0;for(let i=1;i<q.length;i++)if(q[i][0]<=q[i-1][0])back++;need(!back,r.start+' pictures out of order');
 console.log(`${r.start}: ${r.a}-${r.z} ${(1000*(q.length-1)/(q.at(-1)[3]-q[0][3])).toFixed(1)}/s, longest ${Math.max(...gap).toFixed(0)} ms, over 50 ms: ${gap.filter(x=>x>50).length}, turned ${turn.length} cost ${cost[cost.length>>1]} (cpu ${cp[cp.length>>1]}) / ${cost.at(-1)} ms, h ${[...new Set(q.map(x=>x[2]))]}, largest step ${jump.toFixed(3)}`)}
fs.writeFileSync(out,JSON.stringify({L,res,bad}));
}catch(e){bad.push('stopped: '+String(e.message).slice(0,300)+' '+JSON.stringify(await S().catch(()=>0)))}
console.log(bad.length?'BAD\n'+[...new Set(bad)].join('\n'):'no errors');
await Promise.race([b.close(),new Promise(r=>setTimeout(r,2000))]);process.exit(bad.length?1:0);
