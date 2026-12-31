'use strict';
const liveFlight=(()=>{
 const screen=document.querySelector('#c'),copy=screen.getContext('bitmaprenderer'),flat=copy?null:screen.getContext('2d');
 const {sound}=control,levels=[360,540,720,1080,1440],cut=[0,502,701,1169,1608,1956,2385,2669,3476,4168,4737,4970];
 const phone=matchMedia('(pointer:coarse)').matches,strong=!phone&&(navigator.hardwareConcurrency||2)>=8&&(navigator.deviceMemory||8)>=8,most=phone||navigator.deviceMemory<4?2:4;
 // no larger than the screen shows it
 let cap=most;
 const fit=()=>{const r=screen.getBoundingClientRect(),h=Math.max(r.height,r.width*9/16)*(window.devicePixelRatio||1)*.86,i=levels.findIndex(x=>x>=h);cap=Math.min(most,i<0?most:Math.max(1,i));if(level>cap)level=cap};
 // Where each part of the way begins, and the pictures its worker draws unseen before it is needed.
 // They are the places where something is made for the first time: left out here, the film stops there while playing.
 // Found with tools/scan.cjs; look again after every change of scene.js.
 const plans=[
  [0,[0,4,8,92,236,264,340,502,792,0]],
  [875,[875,961,1039,1250,1555,1599,1800,1845,2020,2100,2193,875]],
  [2210,[2210,2460,2478,2610,2720,2880,3090,2210]],
  [3130,[3130,3320,3620,4250,4466,4478,4488,4650,4718,4810,4858,3130]],
  [4910,[4910,4922,4956,5050,5110,5410,4910]]
 ];
 const data=[...document.querySelectorAll('script[src^="data/"]')].map(x=>x.getAttribute('src'));
 let single=!(window.Worker&&window.OffscreenCanvas),singleEngine,shown=false,clicked=false,paused=false;
 // Before the click film picture 0 stands still and a soft wind blows (IDLE, scene.js). Its pictures v = 0, 1, 2 .. have a clock of their own (base: when v = 0 was due) and wait in `calm` until they are due.
 // At the click the film goes on from there without a stop: its first picture takes the place of the next idle picture. from: how long the wind had blown by then, and how strong it was.
 // In the first seconds of the film the wind ebbs away; clouds and mill go on from where they are. At SKY no sky is seen (the wood): there the clouds change to where the film has them.
 const SKY=1000,calm=[];let base=null,nextV=0,from=null,due=0,tick=0,tickAt=0;
 const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)},gale=v=>ease(v/48);
 const idleAir=v=>({clock:v/30%8,hold:v/30%8,share:gale(v),drift:v/30});
 const filmAir=n=>from&&n<SKY?{clock:(from.age+n/30)%8,hold:from.age%8,share:from.share*(1-ease(n/100)),drift:from.age}:null;
 const keep=strong&&(navigator.deviceMemory||8)>=16;   // memory for the first part all the time: at the end of the film it is needed again
 const clear=()=>{for(const d of ready)d.image.close();for(const d of calm)d.image.close();ready.length=calm.length=0;asked=0;plan.length=0;for(const c of team)c.busy=0};
 const mid=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
 let group=0,seq=0,time=0,at=0,held=true,last=-1,level=0,changed=0,failed=false;
 // Finished pictures wait here until the clock reaches them, so that one slow picture does not show as a stop.
 // On a strong computer more of them, so that the short stops while the next part is being prepared do not show.
 const AHEAD=strong?20:4,ready=[];let asked=0,cost=[],waits=[],again=4000,raised=0;
 // Helpers work out her dress on other cores, for the whole film, well ahead of the pictures. Without them (few cores, little memory, a fault) the renderer does it itself.
 let helpers=single?0:strong?(navigator.hardwareConcurrency>=10&&(navigator.deviceMemory||8)>=16?4:3):0;
 const DEEP=45,team=[],able=()=>team.filter(c=>c.ready);   // so many dresses lie ready for the pictures to come
 const plan=[];let sums=[];
 const state={status:'loading',frame:0,drawn:0,fps:0,group:0,errors:[],height:0,preparations:[],sound};
 let lastReport=performance.now(),count=0;
 const workers=new Map(),clock=()=>performance.now();
 const script=src=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)});
 function release(g){workers.get(g)?.renderer?.terminate();workers.delete(g)}
 // With much memory two parts of the way are prepared ahead: the longest preparation takes longer than the part before it lasts
 const roomy=strong&&(navigator.deviceMemory||8)>=32;
 function assist(){
  if(team.length>=helpers)return;
  try{
   const c={worker:new Worker('worker.js'),ready:false,busy:0};team.push(c);
   const drop=e=>{console.warn('Helper',e);c.worker.terminate();if(team.includes(c))team.splice(team.indexOf(c),1);helpers=team.length;for(const p of plan)if(p.by===c&&!p.done)p.done=true};
   c.worker.onerror=e=>drop(e.message);
   c.worker.onmessage=({data:d})=>{
    if(d.error){drop(d.error);return}
    if(d.ready){c.ready=true;state.helpers=able().length;assist();return}
    if(d.seq!==seq)return;
    c.busy--;const p=plan.find(p=>p.n===d.n);if(p){p.dress=d.dress;p.cat=d.cat;p.done=true}
    sums.push(d.cpu);if(sums.length>24)sums.shift();state.team=mid(sums);
   };
   c.worker.postMessage({kind:'setup',calc:true,files:data,list:[60]});
  }catch(e){helpers=team.length}
 }
 function fault(g,error){
  console.warn('Renderer',g,error);
  if(!single&&!shown&&g===0){single=true;for(const key of workers.keys())release(key);seq++;setup(0);return}
  state.errors.push(String(error));
  if(g!==group){release(g);return}
  control.fail();failed=true;sound.stop();state.status='failed';
 }
 function setup(g){
  if(g===plans.length||workers.has(g))return;
  const w={ready:false};workers.set(g,w);
  const receive=d=>{
   if(workers.get(g)!==w){d.image?.close();return}
   if(d.error){fault(g,d.error);return}
   if(d.prep!=null){state.preparations.push([d.prep,Math.round(d.time)]);if(strong&&!single&&g===0&&d.prep===4)setup(1);return}
   if(d.ready){w.ready=true;again=4000;if(roomy&&!single&&g===group+1&&g+1<plans.length)setup(g+1);return}
   if(d.image){
    if(d.seq!==seq){d.image.close();return}
    asked--;
    if(d.idle){judge(d);if(base==null){base=clock();show(d)}else calm.push(d);return}
    let i=ready.length;while(i&&ready[i-1].n>d.n)i--;ready.splice(i,0,d);
    judge(d);
   }
  };
  const msg={kind:'setup',list:single?[0]:plans[g][1],h:g?levels[level]:0,programs:single||typeof PROGRAMS==='undefined'?null:{lines:PROGRAMS.lines,pairs:PROGRAMS.parts[g].map(p=>p.map(i=>PROGRAMS.shaders[i]))}};if(single)msg.assets=ASSETS;else msg.files=data;
  if(single){
   (async()=>{if(!singleEngine){await script('scene.js');await script('render.js');singleEngine=flightRenderer(receive)}
    w.post=d=>singleEngine(d);await w.post(msg);
   })().catch(e=>fault(g,e));
  }else{
   try{
    const r=w.renderer=new Worker('worker.js');w.post=(d,items=[])=>r.postMessage(d,items);r.onmessage=e=>receive(e.data);r.onerror=e=>{if(workers.get(g)===w)fault(g,e.message||'WebGL worker failed')};w.post(msg);
   }catch(e){fault(g,e)}
  }
 }
 function show(d){
  if(screen.height!==d.h){screen.width=d.h*16/9;screen.height=d.h}
  if(copy)copy.transferFromImageBitmap(d.image);else{flat.drawImage(d.image,0,0);d.image.close()}
  control.announce(d.h);if(d.idle)control.paint(d.n/30);
  const now=clock();state.frame=d.n;state.height=d.h;state.drawn++;count++;
  state.onpicture?.(d.n,d.cpu+d.wait,d.cpu,d.h,now,d.idle);
  if(!shown){shown=true;lastReport=now;count=0;screen.style.opacity='1';state.status=clicked?'playing':'idle';if(!single&&group===0&&!phone)setup(1)}
  if(now-lastReport>=1500){state.fps=Math.round(count*10000/(now-lastReport))/10;lastReport=now;count=0}
 }
 // cpu: time of the program, wait: how long it had to stand still because the graphics card was two pictures behind.
 // Only a smaller picture helps the card; it does nothing for the program.
 function judge(d){
  const now=clock();
  if(d.h!==levels[level]||now-changed<700)return;
  cost.push(d.cpu);waits.push(d.wait);if(cost.length>24){cost.shift();waits.shift()}
  if(cost.length<8)return;
  const cpu=mid(cost),wait=mid(waits);let next=level;
  if(wait>3&&cpu+wait>30&&level>0){next--;if(now-raised<9000)again=Math.min(again*2,60000)}
  else if(cost.length===24&&wait<.6&&level<cap&&now-changed>again){next++;raised=now}
  if(next!==level){level=next;cost=[];waits=[];changed=now;for(const[g,w]of workers)if(g!==group&&w.ready)w.post({kind:'size',h:levels[level]})}
 }
 function standby(t){
  time=t;tick=t;tickAt=at=clock();base=null;nextV=0;due=0;held=true;seq++;last=-1;clear();sound.stop();
 }
 function select(g){
  if(g===group)return;
  for(const i of workers.keys())if(i!==g&&i!==g+1&&!(roomy&&i===g+2)&&!(i===0&&keep))release(i);
  group=state.group=g;setup(g);changed=clock();cost=[];waits=[];
 }
 function jump(t){
  standby(t);select(single?0:Math.max(0,plans.findLastIndex(([n])=>n<=t*30+.01)));
  state.status=paused?'paused':'starting';
 }
 function toggle(){
  if(!clicked){
   clicked=true;paused=false;control.run(true);sound.wake();sound.load().then(()=>{if(clicked&&!held&&!paused)sound.play(tick)});
   from={age:nextV/30,share:gale(nextV)};time=tick=0;held=true;last=-1;state.status='starting';
   due=base==null?0:base+nextV*1000/30;
   return
  }
  if(paused){paused=false;sound.wake();jump(state.frame/30)}
  else{paused=true;standby(state.frame/30);last=state.frame;state.status='paused'}
 }
 function seek(key,shift){
  if(!clicked)return;
  from=null;
  const f=state.frame;
  const n=key==='home'?0:key==='end'?5532:key==='arrowleft'?(shift?cut.filter(x=>x<f-5).at(-1)??0:f-150):(shift?cut.find(x=>x>f+4)??5532:f+150);
  jump(Math.max(0,Math.min(5561,n))/30)
 }
 function loop(){
  if(failed)return;
  requestAnimationFrame(loop);
  if(document.hidden)return;
  const now=clock();
  // 0. the idle pictures: those that are due are shown, a few more are always on the way
  if(base!=null&&held&&(!clicked||calm.length)){
   const v=(now-base)*.03;let d=null;
   while(calm.length&&calm[0].v<=v+.25){d?.image.close();d=calm.shift()}
   if(d)show(d);
  }
  if(!clicked){
   const w=workers.get(group);if(!w?.ready)return;
   while(asked<(base==null?1:2)&&asked+calm.length<(strong?6:3)){
    const v=base==null?0:Math.max(nextV,Math.ceil((now-base)*.03+asked*Math.max(1,cost.length?(mid(cost)+mid(waits))/33.4:1)));
    asked++;nextV=v+1;w.post({kind:'frame',n:0,v,h:levels[level],idle:true,seq,air:idleAir(v)});
   }
   return;
  }
  if(paused){if(ready.length){const d=ready.pop();clear();show(d);seq++;last=d.n}return}
  // 1. the film starts when three pictures are ready
  if(held&&now>=due-4&&(ready.length>2||ready.length&&!asked&&!plan.length)){
   for(const d of calm)d.image.close();calm.length=0;
   held=false;at=tickAt=now;time=tick=ready[0].n/30;sound.wake();sound.play(time);state.status='playing';
  }
  // The clock of the film runs evenly and is only drawn towards the sound that is heard: the sound card answers late, and to wait for it would show as a stop
  if(!held){
   const step=Math.max(0,now-tickAt)/1000,audio=sound.heard(),off=audio==null?0:audio-tick-step;
   tick+=off>.6?step+off:step*(1+Math.max(-.07,Math.min(.10,off*1.2)));
  }
  tickAt=now;
  const film=tick*30+.00001;
  // 2. the picture that is due; the ones it overtook are let go
  if(!held){
   let d=null;while(ready.length&&ready[0].n<=film){d?.image.close();d=ready.shift()}
   if(d)show(d);
   if(film>=5562){
    from=null;standby(0);select(0);clicked=false;control.run(false);state.status='idle';control.paint(0);return
   }
  }
  // 3. work ahead. plan: pictures decided on; the helpers make her dress for them, as far ahead as DEEP. If the computer cannot keep up, pictures are left out evenly
  const part=n=>single?0:plans.findLastIndex(([v])=>v<=n),hands=able(),open=()=>plan.reduce((k,p)=>k+!p.done,0);
  while(hands.length?plan.length<DEEP&&open()<hands.length*2:plan.length<1&&asked+ready.length<AHEAD+1){
   const pace=Math.max(1,cost.length?(mid(cost)+mid(waits))/33.4:0,hands.length&&sums.length?mid(sums)/hands.length/33.4:0),under=plan.length+asked,soon=held?0:Math.ceil(film+(under+1)*pace*.98);
   const next=last<0?Math.floor(time*30+.00001):Math.max(last+1,ready.length+asked+plan.length-open()<4?soon:0);
   if(next>=5562)break;
   last=next;const p={n:next,done:!hands.length};plan.push(p);
   if(hands.length){const c=hands.reduce((a,b)=>b.busy<a.busy?b:a);c.busy++;p.by=c;c.worker.postMessage({kind:'frame',n:next,seq,air:filmAir(next)})}
  }
  while(plan.length&&plan[0].done&&asked<2&&asked+ready.length<AHEAD){
   const p=plan[0],g=part(p.n);
   // overtaken while its dress was being made
   if(!held&&p.n<film&&plan.length>1&&plan[1].done){plan.shift();continue}
   if(g!==group){
    if(asked)return;   // the old worker first finishes
    if(!workers.has(g))setup(g);
    if(!workers.get(g)?.ready){
     // the next part of the way is not prepared yet: play out what there is, then wait for it
     if(ready.length)return;
     standby(p.n/30);state.status='preparing';control.loading();select(g);return;
    }
    select(g);return;
   }
   const w=workers.get(group);if(!w?.ready)return;
   if(!single&&group+1<plans.length&&p.n>=plans[group][0]+1){if(!workers.has(group+1))setup(group+1);else if(roomy&&group+2<plans.length&&workers.get(group+1).ready&&!workers.has(group+2))setup(group+2)}
   if(!single&&group===plans.length-1&&p.n>5140&&!workers.has(0))setup(0);
   plan.shift();asked++;w.post({kind:'frame',n:p.n,h:levels[level],idle:false,seq,dress:p.dress,cat:p.cat,air:filmAir(p.n)},p.dress?[...p.dress.flatMap(e=>[e.d.buffer,...(e.l?[e.l.buffer]:[])]),...(p.cat||[]).flatMap(e=>[e.P.buffer,e.Q.buffer,e.G.buffer])]:[]);
  }
 }
 document.addEventListener('visibilitychange',()=>{if(clicked&&!paused)standby(state.frame/30)});
 addEventListener('pagehide',e=>{if(!e.persisted)for(const key of workers.keys())release(key);for(const c of team)c.worker.terminate()});
 fit();level=Math.min(cap,2);addEventListener('resize',fit);control.bind({toggle,seek});setup(0);if(helpers)assist();/* the second part is prepared once the first picture is there: together they would only hold each other up */requestAnimationFrame(loop);
 return state;
})();
