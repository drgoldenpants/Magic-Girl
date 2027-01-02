'use strict';
const liveFlight=(()=>{
 const screen=document.querySelector('#c'),copy=screen.getContext('bitmaprenderer'),flat=copy?null:screen.getContext('2d');
 const {sound}=control,levels=[360,540,720,1080,1440,2160],cut=[0,502,701,1169,1608,1956,2385,2669,3476,4168,4737,4970];
 const cores=navigator.hardwareConcurrency||4,ram=navigator.deviceMemory||8;
 const phone=matchMedia('(pointer:coarse)').matches&&Math.min(innerWidth,innerHeight)<900;
 const strong=!phone&&cores>=8&&ram>=8,calmMost=ram<4?2:phone||ram<8?3:4;
 // The graphics card, as its worker names it. One part of the way takes about 1.8 GB of its memory at 1080p. Once that is full, Windows moves pictures to and fro and the film stops for it.
 // So on NVIDIA cards, whose memory can be told from the name, only as many parts are held as fit. room: GB. Cards not known here (also "or similar", which some browsers say) are treated as before.
 const cardOf=name=>{
  const n=/NVIDIA|GeForce|Quadro/i.test(name)&&!/similar/i.test(name)?name:'',mine=/Laptop|Mobile|Max-Q|\d{3,4}M\b/i.test(n),q=/(RTX|GTX|GT|MX)\s*(\d{3,4})\s*(Ti)?\s*(SUPER)?/i.exec(n);let room=0;
  const own=/(\d+)\s*GB/i.exec(n);
  if(q){const k=q[1].toUpperCase(),m=+q[2],s=m%100;
   if(k==='MX'||k==='GT')room=2;
   else if(k==='GTX')room=m>=1000?m>=1600?m>=1660?6:4:s>=80?8:s>=70?8:s>=60?6:4:m%100>=70?4:2;
   else{const g=Math.floor(m/1000);room=s>=90?24:s>=80?g===3?10:g===2?8:16:s>=70?g>=4?12:8:s>=60?g===2?6:8:g===5?8:g===4?6:4;if(mine)room=s>=90?16:s>=80?g===2?8:g===5?16:12:s>=70?8:s>=60?g<=3?6:8:g===5?8:g===4?6:4}
  }else if(/RTX|Quadro/i.test(n))room=/(A|PRO )?[4-6]\d00\b/.test(n)?16:4;
  if(own)room=+own[1];
  return{name,room,nvidia:!!n,chip:/Intel/i.test(name)&&!/\bArc\b/i.test(name)||/Radeon\(TM\) (Graphics|\d{3}M)|Radeon (RX )?Vega \d+ Graphics/i.test(name)};
 };
 let card={name:'',room:0},most=calmMost;
 // where the size of the picture begins. A card with room is not asked to prove first what it surely can
 const first=()=>Math.min(cap,card.room>=12?cap:card.room>=8?3:2);
 function know(name){
  card=cardOf(name);state.card=name;
  if(card.nvidia&&card.room){
   if(card.room<=6)most=Math.min(calmMost,3);else if(strong&&card.room>=16)most=5;
   keep=keep&&card.room>=12;roomy=roomy&&card.room>=12;aheadCity=aheadCity&&card.room>=8;fit();
  }
  // Two cards, and the browser took the small one: a page can ask for the other, but on Windows the setting decides
  if(card.chip&&/Windows/.test(navigator.userAgent))control.advise('Running on the small graphics chip. If you have an NVIDIA or AMD card too: Windows Settings › Display › Graphics › this browser › High performance.');
 }
 // Spend extra GPU time on the rider only after sustained headroom at display resolution.
 let fine=false,spare=0,slow=0,retry=0;
 function detail(d,now){
  if(swing)return;   // while the view is turned the time belongs to the hand
  if(d.h!==levels[level]||d.fine!==fine)return;
  const ms=d.cpu+d.wait;
  if(fine){
   slow=ms>31?slow+1:Math.max(0,slow-1);
   if(level<cap||slow>=3||ms>65){fine=false;retry=now+7500;slow=spare=0;cost=[];waits=[]}
  }else if(level===cap&&level>=2&&ram>=8&&now>retry&&now-changed>1200){
   spare=ms<22&&d.wait<3?spare+1:Math.max(0,spare-5);
   if(spare>=45){fine=true;spare=slow=0;cost=[];waits=[];changed=now}
  }else spare=0;
 }
 // no larger than the screen shows it
 let cap=most;
 const fit=()=>{const r=screen.getBoundingClientRect(),h=Math.max(r.height,r.width*9/16)*(window.devicePixelRatio||1)*.86,i=levels.findIndex(x=>x>=h);cap=Math.min(most,i<0?most:Math.max(1,i));if(level>cap)level=cap};
 // Where each part of the way begins, and the pictures its worker draws unseen before it is needed.
 // The third number, where there is one: in the city every core is needed. The last part is prepared before it, in the clouds, if there is still time (early), else only from this picture on.
 // They are the places where something is made for the first time: left out here, the film stops there while playing.
 // Found with tools/scan.cjs; look again after every change of scene.js. tools/speed/programs.mjs names the pictures where a shader is made that no picture here has made before.
 // [n]: picture n turned round her, for what only shows when the view is turned by hand while the film plays.
 const plans=[
  [0,[0,4,8,92,236,264,340,502,792,[60],[600],[770],0]],
  [875,[875,961,1039,1055,1065,1250,1555,1599,1800,1845,2020,2100,2175,2193,[885],[1000],[1100],[1505],[1965],875]],
  [2210,[2210,2230,2400,2460,2478,2570,2610,2720,2880,3090,3100,[2230],[2360],[2400],[2690],[2900],2210]],
  [3130,[3130,3320,3370,3430,3480,3620,3640,3750,3910,3920,4250,4466,4478,4488,4650,4690,4718,4810,4858,4910,4922,4956,5040,5050,5110,[3135],[3700],[4170],[4270],[4900],3130]],
  // only where the city is out of sight for good: it takes six seconds to build, and before that place it would have to be built a second time
  [5180,[5180,5210,5352,5410,5180],4125]
 ];
 // Reuse the downloaded packs. Each worker unpacks its own copy off the UI thread.
 const poseData=Object.fromEntries(Object.entries(ASSETS).filter(([k])=>/^(rider_|dress_wind|landing_sim|straw_way)/.test(k)));
 let single=!(window.Worker&&window.OffscreenCanvas),singleEngine,shown=false,clicked=false,paused=false;
 // Before the click film picture 0 stands still and a soft wind blows (IDLE, scene.js). Its pictures v = 0, 1, 2 .. have a clock of their own (base: when v = 0 was due) and wait in `calm` until they are due.
 // At the click the film goes on from there without a stop: its first picture takes the place of the next idle picture. from: how long the wind had blown by then, and how strong it was.
 // In the first seconds of the film the wind ebbs away; clouds and mill go on from where they are. At SKY no sky is seen (the wood): there the clouds change to where the film has them.
 const SKY=1000,calm=[];let base=null,nextV=0,from=null,due=0,tick=0,tickAt=0;
 // Slow motion: the film runs at a quarter of its speed, with pictures of its own in between, and the eye goes round her. The speed belongs to the place in the film (picture n), not to the moment:
 // so the clock, the sound and the pictures ordered in advance all agree on it. warp: from which place on, over how many pictures, from which speed to which.
 const SLOW=.25;let bullet=false,warp=null;
 const rateAt=n=>{if(!warp)return 1;const x=Math.min(1,Math.max(0,(n-warp.from)/warp.len));return x===1?warp.to:Math.sqrt(warp.was**2+(warp.to**2-warp.was**2)*x)};
 const settle=()=>{warp=bullet?{from:0,len:1,was:SLOW,to:SLOW}:null};
 // the pictures: whole ones at full speed (only for those the helpers can make her dress), quarters in slow motion, as they come while the speed changes
 const onGrid=(x,u)=>u===1?Math.ceil(x-1e-6):u===SLOW?Math.ceil(x*4-1e-6)/4:x;
 const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 let phase=0;
 // At the click the wind blows on for LEAD pictures while the cat runs out of the house (IDLE.cat, scene.js); then the film begins. lead: {v: idle picture of the click, end: the first one that belongs to the film}
 const LEAD=46;let lead=null;
 const idleAir=v=>({clock:(phase+v/30)%8,hold:(phase+v/30)%8,share:1,drift:v/30,cat:lead?Math.max(0,lead.end-v):LEAD});
 const filmAir=n=>from&&n<SKY?{clock:(phase+from.age+n/30)%8,hold:(phase+from.age)%8,share:from.share*(1-ease(n/100)),drift:from.age}:null;
 let keep=strong&&(navigator.deviceMemory||8)>=16;   // memory for the first part all the time: at the end of the film it is needed again
 const clear=()=>{for(const d of ready)d.image.close();for(const d of calm)d.image.close();ready.length=calm.length=0;asked=0;plan.length=0;given.clear();for(const c of team)c.busy=0;run=0;sew.length=0};
 const mid=a=>a.slice().sort((x,y)=>x-y)[a.length>>1];
 let group=0,seq=0,time=0,at=0,held=true,last=-1,level=0,changed=0,failed=false;
 // Finished pictures wait here until the clock reaches them, so that one slow picture does not show as a stop.
 // On a strong computer more of them, so that the short stops while the next part is being prepared do not show.
 // Avoid holding twenty full-resolution bitmaps on a small GPU.
 const AHEAD=()=>strong?Math.min(20,Math.max(5,Math.floor((card.room>=12?256:96)*1024*1024/(levels[level]**2*16/9*4)))):cores>=6&&ram>=4?8:4,ready=[];let asked=0,cost=[],waits=[],again=4000,raised=0;
 // Helpers work out her dress on other cores, for the whole film, well ahead of the pictures. Without them (few cores, little memory, a fault) the renderer does it itself.
 let helpers=single||ram<4||cores<5?0:strong?Math.min(4,Math.floor(cores/3)):cores>=6?2:1;
 // So many dresses lie ready for the pictures to come. Later on more of them: where the cat is seen in the dark (from 5352) one takes six times as long as before, and those few pictures have to be begun early
 const DEEP=()=>strong?(group?90:40):24,team=[],able=()=>team.filter(c=>c.ready);
 // A dress follows from one of the three before it (POSES.dress). Each helper therefore gets RUN pictures in a row: dealt out one by one to four of them, every dress was made twice, and that took the time from the pictures and from the preparing
 // They get them two at a time, and what the film has overtaken by then is let go: else it would stand still until everything handed out is done
 const RUN=8;let hand=null,run=0;
 const feed=c=>{while(c.ready&&c.busy<2){const i=plan.findIndex(p=>p.by===c&&!p.sent&&!p.done);if(i<0){if(stitch(c))continue;return}const p=plan[i];if(!held&&i<plan.length-1&&p.n<soonest()){plan.splice(i,1);continue}p.sent=true;c.busy++;c.worker.postMessage({kind:'frame',n:p.n,seq,air:filmAir(p.n)})}};
 // the picture of the film by the time a dress begun now is done
 const soonest=()=>tick*30+(sums.length?mid(sums)/33.4:0)*rateAt(tick*30);
 // Slow motion: one helper makes her dress for the whole pictures, and those in between wear a mixture of two (DRESSONCE.between, scene.js). sew: the whole ones that are wanted
 const sew=[];let sewer=null;
 const whole=n=>{let p=sew.find(p=>p.n===n);if(!p){const hands=able();if(!hands.includes(sewer))sewer=hands.reduce((a,b)=>b.busy<a.busy?b:a);sew.push(p={n,by:sewer,done:false})}return p};
 const quarter=n=>{const a=whole(Math.floor(n)),b=n%1?whole(Math.floor(n)+1):a;
  return{n,of:a,get done(){return a.done&&b.done},get dress(){return a===b?a.dress:a.dress&&b.dress&&{a:a.dress,b:b.dress,f:n%1}},get cat(){return a===b?a.cat:a.cat&&b.cat&&{a:a.cat,b:b.cat,f:n%1}}}};
 const stitch=c=>{const p=sew.find(p=>p.by===c&&!p.sent&&!p.done);if(!p)return false;if(!held&&p.n<soonest()-1){p.done=true;return true}p.sent=true;c.busy++;c.worker.postMessage({kind:'frame',n:p.n,seq,air:filmAir(p.n)});return true};
 const plan=[];let sums=[];
 const state={status:'loading',frame:0,drawn:0,fps:0,group:0,errors:[],height:0,preparations:[],sound};
 let lastReport=performance.now(),count=0;
 const workers=new Map(),clock=()=>performance.now();
 const early=g=>!plans[g][2]||tick*30<plans[g-1][0]-100;
 const script=src=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=src;s.onload=resolve;s.onerror=reject;document.head.append(s)});
 function release(g){workers.get(g)?.renderer?.terminate();workers.delete(g)}
 // With much memory two parts of the way are prepared ahead: the longest preparation takes longer than the part before it lasts
 let roomy=strong&&ram>=32;
 // Warm up the forest before takeoff on desktops. Keep the opening moving
 // and bound the extra wait if a device is slower than its reported specs.
 let warming=strong&&!single,launchQueued=false,deadline=0;
 function finishWarmup(){
  warming=false;control.advance(100);
  cost=[];waits=[];trial=null;again=3000;changed=clock();level=first();
  if(launchQueued){launchQueued=false;toggle()}
 }
 const preferDetail=strong&&new URLSearchParams(location.search).get('quality')==='high';
 let aheadCity=strong&&cores>=8;
 const retain=(g,i)=>i===g||i===g+1||((roomy||aheadCity&&i===3)&&i===g+2)||(i===0&&keep);
 function assist(){
  if(team.length>=helpers)return;
  try{
   const c={worker:new Worker('worker.js'),ready:false,busy:0};team.push(c);
   const drop=e=>{console.warn('Helper',e);c.worker.terminate();if(team.includes(c))team.splice(team.indexOf(c),1);helpers=team.length;for(const p of[...plan,...sew])if(p.by===c&&!p.done)p.done=true};
   c.worker.onerror=e=>drop(e.message);
   c.worker.onmessage=({data:d})=>{
    if(d.error){drop(d.error);return}
    if(d.ready){c.ready=true;state.helpers=able().length;assist();return}
    if(d.seq!==seq)return;
    c.busy--;const p=plan.find(p=>p.n===d.n&&!p.of)||sew.find(p=>p.n===d.n);if(p){p.dress=d.dress;p.cat=d.cat;p.done=true}
    sums.push(d.cpu);if(sums.length>24)sums.shift();state.team=mid(sums);feed(c);
   };
   c.worker.postMessage({kind:'setup',calc:true,assets:poseData,files:control.missing,list:[60]});
  }catch(e){helpers=team.length}
 }
 function fault(g,error){
  console.warn('Renderer',g,error);
  if(!single&&!shown&&g===0){single=true;for(const key of workers.keys())release(key);seq++;setup(0);return}
  state.errors.push(String(error));
  if(g!==group){release(g);return}
  control.fail();failed=true;sound.stop();state.status='failed';
 }
 let terrain=null,landWorker=null;
 function coast(){
  if(!terrain)terrain=new Promise(resolve=>{
   let timer;
   const finish=value=>{clearTimeout(timer);landWorker?.terminate();landWorker=null;resolve(value)};
   try{
    const w=landWorker=new Worker('worker.js');
    w.onerror=()=>finish(null);
    w.onmessage=({data})=>{if(data.error)console.warn('Terrain fallback',data.error);finish(data.mesh?data:null)};
    timer=setTimeout(()=>finish(null),50000);
    w.postMessage({kind:'terrain',geo:ASSETS['D_geo.bin.gz']});
   }catch{finish(null)}
  });
  return terrain;
 }
 function setup(g){
  if(g===plans.length||workers.has(g))return;
  const w={ready:false,samples:0};workers.set(g,w);
  const receive=d=>{
   if(workers.get(g)!==w){d.image?.close();return}
   if(d.error){fault(g,d.error);return}
   if(d.card!=null){if(!card.name)know(d.card);return}
   if(d.decoded!=null){if(g===0&&!shown)control.advance(35+15*d.decoded);return}
   if(d.prep!=null){
    state.preparations.push([d.prep,Math.round(d.time)]);
    if(typeof d.prep==='number'){w.samples++;w.spent=(w.spent||0)+d.time}
    if(g===0&&!shown){
     if(d.prep==='programs'){
      control.advance(55);
      if(strong&&!single)setup(1);
     }
     else{
      // Approximate the work of the first scene by completed warm-up draws.
      control.advance(warming?56+10*w.samples/plans[0][1].length:70+25*w.samples/plans[0][1].length);
      if(w.samples===1&&warming&&roomy&&!single)setup(2);
      if(w.samples===1&&!single&&helpers)assist();
     }
    }
    // Begin the next world once the most expensive draws have finished.
    if(!single&&roomy&&g===1&&group===0&&d.prep===1065)setup(2);
    if(!single&&aheadCity&&g===2&&group===1&&d.prep===2478)setup(3);
    return
   }
   if(d.ready){
    w.ready=true;
    if(roomy&&!single&&group===0&&(g===1||g===2)&&workers.get(1)?.ready&&workers.get(2))setup(3);
    again=4000;if((roomy||aheadCity&&g===2)&&!single&&g===group+1&&g+1<plans.length&&early(g+1))setup(g+1);return}
   if(d.image){
    if(d.seq!==seq){d.image.close();return}
    asked--;
    if(d.idle&&!!d.orbit!==!!look){d.image.close();return}   // the view was turned or came back meanwhile
    if(d.idle&&d.orbit){turned=d.orbit;show(d);return}
    if(!d.idle&&!paused&&clicked){
     if(swing&&!d.orbit&&d.n>tick*30+2*rateAt(tick*30)){d.image.close();redo(d.n);return}   // ordered before the hand took hold
    }else if(d.orbit?.live){d.image.close();return}
    if(d.orbit&&!d.orbit.live){
     if(!paused||pendingOrbit){d.image.close();return}
     displayedOrbit=d.orbit;show(d);return
    }
    if(d.idle){judge(d);if(base==null){base=clock();show(d)}else calm.push(d);return}
    let i=ready.length;while(i&&ready[i-1].n>d.n)i--;ready.splice(i,0,d);
    judge(d);
   }
  };
  const msg={kind:'setup',list:single?[0]:plans[g][1],h:g?levels[level]:0,programs:single||typeof PROGRAMS==='undefined'?null:{lines:PROGRAMS.lines,pairs:PROGRAMS.parts[g].map(p=>p.map(i=>PROGRAMS.shaders[i]))}};msg.assets=ASSETS;if(!single)msg.files=control.missing;
  if(single){
   (async()=>{if(!singleEngine){await script('orbit.js');await script('scene.js');await script('render.js');singleEngine=flightRenderer(receive)}
    w.post=d=>singleEngine(d);await w.post(msg);
   })().catch(e=>fault(g,e));
  }else{
   try{
    const r=w.renderer=(g===0&&control.takeWorker())||new Worker('worker.js');w.post=(d,items=[])=>r.postMessage(d,items);r.onmessage=e=>receive(e.data);r.onerror=e=>{if(workers.get(g)===w)fault(g,e.message||'WebGL worker failed')};
    if(strong&&(g===1||g===2)){
     const channel=new MessageChannel(),job=coast();
     msg.coast=channel.port2;
     w.post(msg,[channel.port2]);
     job.then(value=>{
      if(workers.get(g)===w){
       // Only the first renderer needs a copy. The last can own the buffers.
       const m=value?.mesh;
       if(g===2&&terrain===job&&m){
        terrain=null;
        channel.port1.postMessage(value,[m.V.buffer,m.N.buffer,m.A.buffer,m.I.buffer]);
       }else channel.port1.postMessage(value);
      }
      channel.port1.close();
      if(g===2&&terrain===job)terrain=null;
     });
    }else w.post(msg);
   }catch(e){fault(g,e)}
  }
 }
 function show(d){
  if(screen.height!==d.h){screen.width=d.h*16/9;screen.height=d.h}
  if(copy)copy.transferFromImageBitmap(d.image);else{flat.drawImage(d.image,0,0);d.image.close()}
  if(waiting){control.advance(100);waiting=false}
  control.announce(d.h);if(d.idle)control.paint(phase+d.v/30,d.outline);
  if(!d.idle&&given.size)for(const n of given.keys())if(n<d.n-1)given.delete(n);   // the last ones are wanted if slow motion begins here
  while(sew.length&&sew[0].n<d.n-1)sew.shift();
  const now=clock();state.view=d.orbit?{x:d.orbit.x,y:d.orbit.y}:null;state.fine=d.fine;state.frame=d.n;state.height=d.h;state.drawn++;count++;
  state.onpicture?.(d.n,d.cpu+d.wait,d.cpu,d.h,now,d.idle);state.watch?.(d,now);
  if(!shown){shown=true;control.handoff();if(warming)deadline||=now+(roomy?24000:12000);else control.advance(100);lastReport=now;count=0;screen.style.opacity='1';state.status=clicked?'playing':'idle';if(!single&&group===0&&!phone)setup(1)}
  if(now-lastReport>=1500){state.fps=Math.round(count*10000/(now-lastReport))/10;lastReport=now;count=0}
 }
 // cpu: time of the program, wait: how long it had to stand still because the graphics card was two pictures behind.
 // Only a smaller picture helps the card; it does nothing for the program. Nor does it help while the card is busy with the next part of the way, or with many small things: so every change is a trial.
 // If the pictures do not come clearly faster, the larger size comes back and stays for a while. If a larger one costs time that is missing, the smaller one comes back.
 // On a strong computer the smallest size is only for places where the next one would come less than twenty times a second.
 let trial=null,stay={till:0,all:0};const enough=l=>strong&&l===1?50:30;
 function judge(d){
  const now=clock();
  if(warming)return;
  detail(d,now);if(d.fine||d.h!==levels[level]||now-changed<700)return;
  cost.push(d.cpu);waits.push(d.wait);if(cost.length>24){cost.shift();waits.shift()}
  if(cost.length<(trial?12:8))return;
  const cpu=mid(cost),wait=mid(waits),all=cpu+wait;let next=level;
  // Do not drop to 360p on a fast machine for a transient spike while
  // the display is keeping up. Require actual slow playback as well.
  const protect540=preferDetail&&level===1&&!d.idle&&(state.fps>=20||ready.length>=4);
  const was=trial;trial=null;
  if(was&&level<was.level&&all>30&&all>was.all*.88){next=was.level;stay={till:now+20000,all:was.all*1.4}}
  else if(was&&level>was.level&&all>enough(level)&&all>was.all*1.15){next=was.level;again=Math.min(again*2,strong&&level<3?6000:16000)}
  else if(!protect540&&wait>3&&all>enough(level)&&level>0&&(now>stay.till||all>stay.all)){trial={level,all};next--;if(now-raised<9000)again=Math.min(again*2,strong&&level<3?6000:16000)}
  else if(cost.length===24&&(!preferDetail||level<2||state.fps>=25)&&(wait<.6||all<18||strong&&level<2&&all<29||strong&&!level&&all<40)&&level<cap&&now-changed>again){trial={level,all};next++;raised=now}
  if(next!==level){level=next;cost=[];waits=[];changed=now;for(const[g,w]of workers)if(g!==group&&w.ready)w.post({kind:'size',h:levels[level]})}
 }
 let waiting=false;
 // The view turned by hand while the film goes on. swing: the angle of the picture ordered last, want: where the hand wants it, home: the way back after it let go.
 // The angle belongs to the film picture, not to the moment it is ordered in: so the turning is as even as the film itself.
 let swing=null;const given=new Map();   // the dresses of the pictures on their way: a picture may have to be drawn once more, turned
 const fresh=()=>{fine=false;spare=slow=0;cost=[];waits=[];trial=null;changed=clock()};
 function redo(n){   // back into the plan
  if(n<=state.frame||plan.some(p=>p.n===n))return;
  let i=0;while(i<plan.length&&plan[i].n<n)i++;
  plan.splice(i,0,{n,done:true,...given.get(n)});
 }
 function swingTo(x,y){
  if(!swing){
   swing={x:0,y:0,n:-1};fresh();
   // the pictures that lie ready show the old view: but for the next two they are drawn again
   const film=tick*30,soon=film+2*rateAt(film),i=ready.findIndex(d=>d.n>soon);
   for(const d of ready.splice(i<0?ready.length:i)){d.image.close();redo(d.n)}
  }
  swing.want={x,y};swing.home=null;swing.round=null;
 }
 // slow motion: the eye goes round her by itself. The hand may take over at any time, and it goes on from where that lets go
 function goRound(){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return false;
  if(!swing){swing={x:0,y:0,n:-1};fresh()}
  swing.want=swing.home=null;swing.round={speed:0};return true;
 }
 function letGo(){if(!(bullet&&swing&&goRound()))swingBack()}
 function slowMotion(){
  if(!clicked||paused||failed||lead)return;
  bullet=!bullet;state.slow=bullet;control.slowed(bullet);
  const byHand=swing?.want;   // in the hand just now: there it stays
  if(held){settle();if(!byHand)bullet?goRound():swingBack();jump(tick);return}
  const film=tick*30;
  warp={from:film,len:bullet?8:12,was:rateAt(film),to:bullet?SLOW:1};
  // What was ordered for the other speed is let go, but for the next moment
  const soon=film+2*warp.was,i=ready.findIndex(d=>d.n>soon);
  for(const d of ready.splice(i<0?ready.length:i))d.image.close();
  seq++;asked=0;
  // dresses that are made already serve the other speed too
  for(const[n,d]of[...given,...plan.filter(p=>!p.of).map(p=>[p.n,p])])if(n%1===0&&Array.isArray(d.dress)&&!sew.some(p=>p.n===n&&p.done)){const i=sew.findIndex(p=>p.n===n);if(i>=0)sew.splice(i,1);sew.push({n,done:true,dress:d.dress,cat:d.cat})}
  sew.sort((a,b)=>a.n-b.n);for(const p of sew)if(!p.done)p.sent=false;
  plan.length=0;given.clear();for(const c of team)c.busy=0;run=0;
  last=Math.max(state.frame,ready.at(-1)?.n??0);
  if(!byHand)bullet?goRound():swingBack();
 }
 function swingBack(){
  if(!swing||swing.home)return;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){swing=null;fresh();return}
  // the short way, also after several turns
  swing.x=Math.atan2(Math.sin(swing.x),Math.cos(swing.x));
  swing.want=swing.round=null;swing.home={x:swing.x,y:swing.y,circle:swing.circle,t:0,len:14+13*Math.min(1,Math.hypot(swing.x,swing.y)/Math.PI)};
 }
 // the angle of picture n; undefined: the film's own view
 function aim(n){
  if(!swing)return;
  const s=swing,dt=s.n<0||n<=s.n?1/30:Math.min(.2,(n-s.n)/30/rateAt(n));   // seconds between the two as they are seen
  if(s.home){
   const t=s.home.t+=dt*30/s.home.len;
   if(t>=1){swing=null;fresh();return}
   const k=(1-t)*(1-t)*(1+2*t);s.x=s.home.x*k;s.y=s.home.y*k;s.circle=(s.home.circle||0)*(1-t);
  }else if(s.round){s.round.speed+=(.45-s.round.speed)*(1-Math.exp(-dt/.5));s.x+=s.round.speed*dt;s.circle=Math.min(1,(s.circle||0)+dt);s.y+=(.1-s.y)*(1-Math.exp(-dt/1.5))
  }else{const k=1-Math.exp(-dt/.05);s.x+=(s.want.x-s.x)*k;s.y+=(s.want.y-s.y)*k}
  s.n=n;return{live:true,x:s.x,y:s.y,circle:s.circle};   // circle: what is set out for the view from the side stays so, also where she is seen from behind
 }
 function standby(t){
  lead=null;
  if(swing){swing.n=-1;if(swing.home)swing.home={...swing.home,x:swing.x,y:swing.y,t:0}}
  if(waiting){control.advance(100);waiting=false}
  time=t;tick=t;tickAt=at=clock();base=null;nextV=0;due=0;held=true;seq++;last=-1;clear();sound.stop();
 }
 function select(g){
  if(g===group)return;
  for(const i of workers.keys())if(!retain(g,i))release(i);
  // A busy previous scene should not hold the new scene at a low resolution.
  if(strong&&!single&&workers.get(g)?.ready){level=Math.max(level,first());again=3000}
  group=state.group=g;fine=false;spare=slow=0;setup(g);changed=clock();cost=[];waits=[];trial=null;
 }
 function jump(t){
  settle();
  standby(t);select(single?0:Math.max(0,plans.findLastIndex(([n])=>n<=t*30+.01)));
  state.status=paused?'paused':'starting';
 }
 // The start screen turned by hand: look is the angle that is wanted, turned the one that is seen. The wind goes on blowing.
 // At the click the view glides back first, then the film begins from there. homing: from which angle and since when.
 let look=null,turned=null,homing=null;
 const homeward=(x,y)=>({x:Math.atan2(Math.sin(x),Math.cos(x)),y,start:clock(),duration:145+75*Math.min(1,Math.hypot(Math.atan2(Math.sin(x),Math.cos(x)),y)/Math.PI)});
 // smoothstep in real time: a slow card leaves pictures out, it does not take longer
 const glide=({x,y,start,duration},now)=>{const t=(now-start)/duration,k=(1-t)*(1-t)*(1+2*t);return t>=1?null:{x:x*k,y:y*k}};
 let pendingOrbit=null,displayedOrbit=null,returning=null,pausedFrame=0;
 function resumeFilm(){
  returning=displayedOrbit=pendingOrbit=null;
  paused=false;jump(pausedFrame/30);if(bullet)goRound();
 }
 function returnToCamera(){
  sound.wake();
  const view=displayedOrbit;
  if(!view||matchMedia('(prefers-reduced-motion: reduce)').matches)return resumeFilm();
  // Use the visible angle, taking the short way even after multiple turns.
  const home=homeward(view.x,view.y);
  if(Math.hypot(home.x,home.y)<.015)return resumeFilm();
  seq++;asked=0;returning=home;
  state.status='returning';
 }
 function orbit(x,y){
  if(!clicked){
   if(!shown||failed||homing)return;
   if(!look){for(const d of calm)d.image.close();calm.length=0}
   look={x,y};return;
  }
  if(paused)pendingOrbit={x,y};else if(!failed&&!lead)swingTo(x,y);
 }
 function toggle(){
  if(warming){launchQueued=!launchQueued;if(launchQueued){sound.wake();sound.load()}return}
  if(!clicked&&look){
   if(homing)return;
   sound.wake();sound.load();
   if(turned&&!matchMedia('(prefers-reduced-motion: reduce)').matches){homing=homeward(turned.x,turned.y);return}
   look=turned=null;
  }
  if(!clicked){
   clicked=true;paused=false;control.run(true);sound.wake();sound.load().then(()=>{if(clicked&&!held&&!paused)sound.play(tick)});
   if(base!=null)lead={v:nextV,end:nextV+LEAD};
   from={age:(nextV+(lead?LEAD:0))/30,share:1};time=tick=0;held=true;last=-1;state.status='starting';
   due=base==null?0:base+(lead?lead.end:nextV)*1000/30;
   return
  }
  if(lead)return;   // the second and a half before the film is not stopped
  pendingOrbit=null;
  if(returning){
   returning=null;seq++;asked=0;state.status='paused';
   control.pauseView(true,displayedOrbit.x,displayedOrbit.y);return
  }
  if(paused){control.pauseView(false);returnToCamera();return}
  // turned at this moment: it stays so while the film is held
  const view=swing&&state.view;swing=null;
  control.pauseView(true,view?.x,view?.y);
  paused=true;pausedFrame=state.frame;jump(pausedFrame/30);last=pausedFrame;
  if(view)displayedOrbit=pendingOrbit={x:view.x,y:view.y};
 }
 function seek(key,shift){
  if(!clicked)return;
  from=null;
  if(returning){returning=null;paused=false}
  displayedOrbit=pendingOrbit=null;
  const f=paused?pausedFrame:state.frame;
  const n=key==='home'?0:key==='end'?5532:key==='arrowleft'?(shift?cut.filter(x=>x<f-5).at(-1)??0:f-150):(shift?cut.find(x=>x>f+4)??5532:f+150);
  const target=Math.max(0,Math.min(5561,n));
  jump(target/30);
  if(paused){pausedFrame=target;control.pauseView(true);orbit(0,0)}
 }
 // While the film plays, the later parts are prepared with pauses, as long as they are in time all the same: the card and the program have the pictures of now to draw.
 let paced=0;
 function pace(now){
  if(single||now-paced<250)return;paced=now;
  for(const[g,w]of workers){
   if(w.ready||!w.post)continue;
   let rest=0;
   if(clicked&&!held&&!paused&&g>group){
    const list=plans[g][1].length,left=plans[g][0]/30-tick,open=(list-w.samples)*(w.samples>3?w.spent/w.samples:350)/1000,after=g+1<plans.length&&!workers.has(g+1)?(plans[g+1][0]-(plans[g+1][2]||0?600:0))/30-tick-20:1e9;
    // no pause where many pictures lie ready and one takes little time: calm places are where this work is done best
    const easy=ready.length>AHEAD()*.6&&cost.length>5&&mid(cost)+mid(waits)<18;
    rest=easy?0:Math.max(0,Math.min(2.5,(Math.min(left,after)-8)/Math.max(open*1.3,.5)-1));
   }
   if(rest!==w.rest&&(rest===0||Math.abs(rest-(w.rest||0))>.2)){w.rest=rest;w.post({kind:'pace',rest})}
  }
 }
 function loop(){
  if(failed)return;
  requestAnimationFrame(loop);
  if(document.hidden)return;
  const now=clock();pace(now);
  if(warming&&shown){
   const forest=workers.get(1);
   if(single||!forest||forest.ready||now>=deadline)finishWarmup();
   else control.advance(66+32*forest.samples/plans[1][1].length);
  }
  // Don't flash a bar for ordinary handoffs. If a world is late, show how
  // many of its warm-up frames have completed until a live frame arrives.
  if(shown&&clicked&&held&&!paused&&now-at>550&&(state.status==='preparing'||(state.status==='starting'&&!workers.get(group)?.ready))){
   waiting=true;
   control.buffering(4+92*(workers.get(group)?.samples||0)/plans[group][1].length);
  }
  // 0. the idle pictures: those that are due are shown, a few more are always on the way
  if(homing&&!clicked){
   look=glide(homing,now);
   if(!look){homing=turned=null;toggle()}
  }
  if(base!=null&&held&&!look&&(!clicked||calm.length)){
   const v=(now-base)*.03;let d=null;
   while(calm.length&&calm[0].v<=v+.25){d?.image.close();d=calm.shift()}
   if(d)show(d);
  }
  if(!clicked){
   const w=workers.get(group);if(!w?.ready)return;
   if(!shown&&base==null&&!asked){
    const preview=control.preview(),forest=workers.get(1);
    if(preview!=null&&warming&&!single&&forest&&!forest.ready){
     deadline||=now+(roomy?24000:12000);
     if(now<deadline){control.advance(66+32*forest.samples/plans[1][1].length);return}
    }
    phase=preview??0;
   }
   if(look){
    // one picture at a time, so that it follows the hand
    if(!asked&&base!=null){
     const v=Math.max(nextV,Math.ceil((now-base)*.03));
     asked++;nextV=v+1;w.post({kind:'frame',n:0,v,h:levels[level],idle:true,seq,air:idleAir(v),orbit:look});
    }
    return;
   }
   while(asked<(base==null?1:2)&&asked+calm.length<(strong?6:3)){
    const v=base==null?0:Math.max(nextV,Math.ceil((now-base)*.03+asked*Math.max(1,cost.length?(mid(cost)+mid(waits))/33.4:1)));
    asked++;nextV=v+1;w.post({kind:'frame',n:0,v,h:levels[level],fine,idle:true,seq,air:idleAir(v)});
   }
   return;
  }
  if(paused){
   const w=workers.get(group);
   if(returning&&!asked){
    const view=glide(returning,now);
    if(!view){resumeFilm();return}
    pendingOrbit=view;
   }
   if(pendingOrbit&&w?.ready&&!asked){
    asked++;w.post({kind:'frame',n:pausedFrame,h:state.height||levels[level],idle:false,seq,air:filmAir(pausedFrame),orbit:pendingOrbit});
    pendingOrbit=null;
   }
   return;
  }
  // 1. the film starts when three pictures are ready
  if(held&&now>=due-4&&(ready.length>2||ready.length&&!asked&&!plan.length)){
   for(const d of calm)d.image.close();calm.length=0;
   lead=null;held=false;at=tickAt=now;time=tick=ready[0].n/30;sound.wake();sound.play(time);state.status='playing';
  }
  // The clock of the film runs evenly and is only drawn towards the sound that is heard: the sound card answers late, and to wait for it would show as a stop
  if(!held){
   const rate=rateAt(tick*30),step=Math.max(0,now-tickAt)/1000*rate;sound.pace(rate);const audio=sound.heard(),off=audio==null?0:audio-tick-step;
   tick+=off>.6?step+off:step*(1+Math.max(-.07,Math.min(.10,off*1.2)));
  }
  tickAt=now;
  const film=tick*30+.00001;
  // 2. the picture that is due; the ones it overtook are let go
  if(!held){
   let d=null;while(ready.length&&ready[0].n<=film){d?.image.close();d=ready.shift()}
   if(d)show(d);
   if(film>=5562){
    from=null;swing=warp=null;state.slow=bullet=false;control.slowed(false);standby(0);select(0);clicked=false;control.run(false);state.status='idle';control.paint(0);return
   }
  }
  // 3. work ahead. plan: pictures decided on; the helpers make her dress for them, as far ahead as DEEP. If the computer cannot keep up, pictures are left out evenly
  // the pictures of the run-up go first; those of the film are ordered when they are all on their way
  const runup=lead&&nextV<lead.end;
  if(runup){
   const w=workers.get(group);
   while(w?.ready&&nextV<lead.end&&asked<2&&asked+calm.length<(strong?6:3)){
    const v=Math.max(nextV,Math.ceil((now-base)*.03+asked*Math.max(1,cost.length?(mid(cost)+mid(waits))/33.4:1)));
    nextV=v+1;if(v>=lead.end)break;
    asked++;w.post({kind:'frame',n:0,v,h:levels[level],fine,idle:true,seq,air:idleAir(v)});
   }
  }
  const part=n=>single?0:plans.findLastIndex(([v])=>v<=n),hands=able(),open=()=>plan.reduce((k,p)=>k+!p.done,0);
  while(hands.length?rateAt(last<0?time*30:last)!==1?plan.length<24:plan.length<DEEP()&&open()<hands.length*RUN:plan.length<1&&asked+ready.length<AHEAD()+1){
   const pace=Math.max(1,cost.length?(mid(cost)+mid(waits))/33.4:0,hands.length&&sums.length?mid(sums)/(rateAt(last<0?time*30:last)===1?hands.length:1/rateAt(last))/33.4:0),under=plan.length+asked,u=rateAt(last<0?time*30:last),soon=held?0:film+(under+1)*pace*.98*u;
   const next=last<0?Math.floor(time*30/u+.00001)*u:onGrid(Math.max(u===1&&last%1?last+.3:last+u,ready.length+asked+plan.length-open()<4?Math.min(u===1?Math.ceil(soon):soon,last+u*(1+Math.ceil(pace))):0),u);   // a few left out each time: all at once they were a hole of up to a second and a half in which the picture stood still
   if(next>=5562)break;
   last=next;const made=u===1&&sew.find(p=>p.n===next&&p.dress),p=!hands.length?{n:next,done:true}:u!==1?quarter(next):made?{n:next,done:true,dress:made.dress,cat:made.cat}:{n:next,done:false};plan.push(p);
   if(!p.done&&!p.of){if(run<1||!hands.includes(hand)){const load=c=>plan.reduce((k,p)=>k+(p.by===c&&!p.done),0);hand=hands.reduce((a,b)=>load(b)<load(a)?b:a);run=RUN}run--;p.by=hand}
  }
  for(const c of hands)feed(c);
  // overtaken while their dresses were being made
  while(!held&&plan.length>1&&plan[0].n<film&&plan.some((p,i)=>i&&p.done))plan.shift();
  while(!runup&&plan.length&&(plan[0].done||plan[0].of&&!asked&&!ready.length)&&asked<2&&asked+ready.length<(swing?3:AHEAD())){   // turned: few in hand, so that the view follows
   const p=plan[0],g=part(p.n);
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
   if(!single&&group+1<plans.length&&p.n>=(plans[group+1][2]??plans[group][0]+1)){if(!workers.has(group+1))setup(group+1);else if(roomy&&group+2<plans.length&&early(group+2)&&workers.get(group+1).ready&&!workers.has(group+2))setup(group+2)}
   if(!single&&roomy&&group===2&&workers.get(3)?.ready&&!workers.has(4))setup(4);
   if(!single&&group===plans.length-1&&p.n>5140&&!workers.has(0))setup(0);
   plan.shift();asked++;if(p.dress)given.set(p.n,{dress:p.dress,cat:p.cat});
   const view=aim(p.n);w.post({kind:'frame',n:p.n,h:levels[level],fine:fine&&!view,idle:false,seq,dress:p.dress,cat:p.cat,air:filmAir(p.n),orbit:view});
  }
 }
 document.addEventListener('visibilitychange',()=>{if(clicked&&!paused)standby(state.frame/30)});
 addEventListener('pagehide',e=>{if(!e.persisted){landWorker?.terminate();for(const key of workers.keys())release(key);for(const c of team)c.worker.terminate()}});
 fit();level=Math.min(cap,2);addEventListener('resize',fit);control.bind({toggle,seek,orbit,slow:slowMotion,release:letGo,angle:()=>swing?{x:swing.x,y:swing.y}:{x:0,y:0}});setup(0);requestAnimationFrame(loop);
 return state;
})();
