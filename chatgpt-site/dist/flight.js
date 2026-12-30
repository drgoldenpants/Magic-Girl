'use strict';
const liveFlight=(()=>{
 const screen=document.querySelector('#c'),copy=screen.getContext('bitmaprenderer'),flat=copy?null:screen.getContext('2d');
 const {sound}=control,levels=[360,540,720,1080,1440],cut=[0,502,701,1169,1608,1956,2385,2669,3476,4168,4737,4970];
 const phone=matchMedia('(pointer:coarse)').matches,cap=phone||navigator.deviceMemory<4?2:4;
 const plans=[
  [0, [0]],
  [875,[1250,950,1555,1800,2020,2100]],
  [2210,[2460,2610,2720,2880,3090]],
  [3130,[3620,3320,4250,4810]],
  [4910,[5050,5410]]
 ];
 let single=!(window.Worker&&window.OffscreenCanvas),singleEngine,shown=false,clicked=false,paused=false,locked=false;
 let returning=0,returnStart=0;
 let group=0,seq=0,time=0,at=0,held=true,last=-1,level=cap,lastIssue=0,issued=0,changed=0,lag=[],fast=[],failed=false;
 const state={status:'loading',frame:0,drawn:0,fps:0,group:0,errors:[],height:0,preparations:[],sound};
 let idleBegin=performance.now(),lastReport=idleBegin,count=0;
 const workers=new Map(),clock=()=>performance.now();
 const script=src=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)});
 function release(g){const w=workers.get(g);w?.renderer?.terminate();workers.delete(g)}
 function fault(g,error){
  console.warn('Renderer',g,error);
  if(!single&&!shown&&g===0){single=true;for(const key of workers.keys())release(key);seq++;locked=false;setup(0);return}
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
   if(d.prep!=null){state.preparations.push([d.prep,Math.round(d.time)]);return}
   if(d.ready){w.ready=true;return}
   if(d.image){
    w.busy=false;
    if(d.seq!==seq||g!==group){d.image.close();return}
    locked=false;
    if(screen.height!==d.h){screen.width=d.h*16/9;screen.height=d.h}
    if(copy)copy.transferFromImageBitmap(d.image);else{flat.drawImage(d.image,0,0);d.image.close()}
    control.announce(d.h);if(d.idle)control.paint(d.n/30);
    const now=clock(),spent=now-issued;
    state.frame=d.n;state.height=d.h;state.drawn++;count++;
    if(!shown){shown=true;lastReport=now;count=0;screen.style.opacity='1';idleBegin=now;state.status=clicked?'playing':'idle';if(!single&&group===0&&!phone)setup(1)}
    if(!d.idle){
     if(held&&!paused&&!document.hidden){held=false;at=now;time=d.n/30;sound.wake();sound.play(time);state.status='playing'}
     
    }
    // Frame time includes simulation, WebGL submission and the canvas handoff.
    if(spent<330&&now-changed>700){
     lag.push(spent);fast.push(d.cpu);if(lag.length>18){lag.shift();fast.shift()}
     const mid=a=>a.slice().sort((x,y)=>x-y)[Math.floor(a.length/2)];
     if(lag.length>=6){
      const ms=mid(lag),cpu=mid(fast);
      let next=level;
      if(ms>39&&level>0&&(level>2||ms-cpu>13||ms>95))next--;
      else if(lag.length===18&&(ms<23||(level<2&&ms<60&&ms-cpu<10))&&level<cap&&now-changed>3500)next++;
      if(next!==level){level=next;lag=[];fast=[];changed=now}
     }
    }
    if(now-lastReport>=1500){state.fps=Math.round(count*10000/(now-lastReport))/10;lastReport=now;count=0}
   }
  };
  const msg={kind:'setup',assets:ASSETS,list:single?[0]:plans[g][1]};
  if(single){
   (async()=>{if(!singleEngine){await script('scene.js');await script('render.js');singleEngine=flightRenderer(receive)}
    w.post=d=>singleEngine(d);await w.post(msg);
   })().catch(e=>fault(g,e));
  }else{
   try{
    const r=w.renderer=new Worker('worker.js');w.post=d=>r.postMessage(d);r.onmessage=e=>receive(e.data);r.onerror=e=>{if(workers.get(g)===w)fault(g,e.message||'WebGL worker failed')};w.post(msg);
   }catch(e){fault(g,e)}
  }
 }
 function standby(t){
  returning=0;
  time=t;at=clock();held=true;locked=false;seq++;last=-1;sound.stop();
 }
 function select(g){
  if(g===group)return;
  for(const i of workers.keys())if(i!==g&&i!==g+1)release(i);
  group=state.group=g;setup(g);level=Math.min(cap,2);lag=[];fast=[];changed=clock();last=-1;
 }
 function jump(t){
  standby(t);select(single?0:Math.max(0,plans.findLastIndex(([n])=>n<=t*30+.01)));
  state.status=paused?'paused':'starting';
 }
 function toggle(){
  if(!clicked){
   clicked=true;paused=false;control.run(true);sound.wake();sound.load().then(()=>{if(clicked&&!held&&!paused)sound.play(time+(clock()-at)/1000)});
   jump(0);
   // Ease out of the exact pose that was visible when the viewer clicked.
   if(shown&&state.frame<=22){returning=state.frame;returnStart=clock()}
   return
  }
  if(paused){paused=false;sound.wake();jump(state.frame/30)}
  else{paused=true;standby(state.frame/30);last=state.frame;state.status='paused'}
 }
 function seek(key,shift){
  if(!clicked)return;
  const f=state.frame;
  const n=key==='home'?0:key==='end'?5532:key==='arrowleft'?(shift?cut.filter(x=>x<f-5).at(-1)??0:f-150):(shift?cut.find(x=>x>f+4)??5532:f+150);
  jump(Math.max(0,Math.min(5561,n))/30)
 }
 function loop(){
  if(failed)return;
  requestAnimationFrame(loop);
  if(document.hidden||locked)return;
  const now=clock();
  if(!clicked&&shown&&now-lastIssue<32)return;
  let n=0,idle=!clicked;
  if(returning){
   const f=Math.min(1,(now-returnStart)/260);
   if(f<1){idle=true;n=Math.max(1,Math.round(returning*(1-f*f*(3-2*f))))}
   else returning=0;
  }
  if(!clicked){
   n=shown?Math.round(11-11*Math.cos((now-idleBegin)*.0022)):0;
  }else if(!idle){
   const audio=held?null:sound.heard(),t=held?time:Math.max(time,audio??time+(now-at)/1000);
   n=Math.floor(t*30+.00001);
   if(n>=5562){
    standby(0);select(0);level=Math.min(cap,2);idleBegin=now;clicked=false;control.run(false);state.status='idle';control.paint(0);return
   }
   const g=single?0:plans.findLastIndex(([v])=>v<=n);
   if(g!==group){select(g);if(!workers.get(g)?.ready){standby(n/30);state.status='preparing';control.loading()}}
  }
  const w=workers.get(group);
  if(!w?.ready||w.busy||n===last)return;
  if(!single&&clicked&&group+1<plans.length&&n>=plans[group][0]+1&&!workers.has(group+1))setup(group+1);
  if(!single&&clicked&&group===plans.length-1&&n>5140&&!workers.has(0))setup(0);
  if(paused&&last!==-1)return;
  locked=w.busy=true;lastIssue=issued=now;last=n;
  w.post({kind:'frame',n,h:levels[level],idle,seq});
 }
 document.addEventListener('visibilitychange',()=>{if(clicked&&!paused)standby(state.frame/30)});
 addEventListener('pagehide',e=>{if(!e.persisted)for(const key of workers.keys())release(key)});
 control.bind({toggle,seek});setup(0);if(!single&&!phone)setTimeout(()=>{if(!single&&group===0&&!workers.has(1))setup(1)},3100);requestAnimationFrame(loop);
 return state;
})();
