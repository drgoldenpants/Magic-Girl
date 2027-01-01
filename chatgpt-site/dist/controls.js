const control=(()=>{
const $=s=>document.querySelector(s),stage=$('main'),icon=$('svg'),halo=$('#halo');
// Start fetching the WebGL engine in parallel with the deferred asset scripts.
let firstWorker=null;
if(window.Worker&&window.OffscreenCanvas)try{
 const w=firstWorker=new Worker('worker.js');
 w.onerror=()=>{w.terminate();firstWorker=null};
}catch{}
const bar=$('#load');
let progress=0,loaded=0;
const missing=[];
function advance(percent){
 const value=Math.min(100,Math.round(percent));
 if(value<=progress)return;
 progress=value;
 bar.firstElementChild.style.transform='scaleX('+value/100+')';
 bar.setAttribute('aria-valuenow',value);
 stage.classList.toggle('ready',value===100);
 if(value===100){bar.setAttribute('aria-hidden','true');hover()}
}
// a word to the visitor, in the small line under the bar
function advise(text){const small=bar.querySelector('small');if(small)small.textContent=text}
function buffering(value){
 if(progress===100){
  progress=0;
  bar.removeAttribute('aria-hidden');
 }
 advance(value);
}
function downloaded(e){
 if(e.target.tagName==='SCRIPT'&&e.target.defer){
  advance(35*++loaded/document.querySelectorAll('script[defer]').length);
 }
}
function packFailed(e){
 const src=e.target.getAttribute?.('src');
 if(src?.startsWith('data/')&&src!=='data/04.js')missing.push(src);
}
document.addEventListener('error',packFailed,true);
document.addEventListener('load',downloaded,true);
let queued=false,engine=null,muted=false;
const max=Math.max,min=Math.min,clamp=(x,a=0,b=1)=>max(a,min(b,x)),ASSET={};
// ---------- sound: the effects mix for the full flight or a test track for the short edit, decoded when it is first needed ----------
// The sound is the master clock of the film: heard() is the film time that reaches the ear right now.
// Every start and stop is a short ramp on its own gain, so jumping about never clicks.
const RAMP=.018,LEAD=.045;   // seconds: length of the ramps, head start the sound card gets
// ---------- music before the film and while it is held: two loops of their own, made with tools/music/music.py ----------
// They have a clock of their own and never touch the clock of the film. They hang on the same volume, so M mutes them too.
// want(name, fade) says which tune fits the moment: 'farm' on the start screen, 'pause' while the film is held, null in the film. The rest follows as soon as the browser lets sound out.
const TUNES={farm:{src:'music/farm.mp3',from:.5,len:32*4*.6447,gain:1.25,rise:1.6},pause:{src:'music/pause.mp3',from:.5,len:16*4*.6447,gain:1.15,rise:.4}};
const SLOWED=.7,PHRASE=32*.6447;   // slow motion: speed of the music, and how far it may run ahead (film seconds, whole bars)
const BEAT=.6447,GRID=.203;   // seconds of a beat in the film's sound, and where the first one lies
class Tunes{
 constructor(sound){this.sound=sound;this.name=null;this.now=null;this.bufs={};this.phrase=0;this.beat=0;}
 load(name){return this.bufs[name]||=(async()=>{const r=await fetch(TUNES[name].src);if(!r.ok)throw Error(r.status);const b=await this.sound.ctx.decodeAudioData(await r.arrayBuffer()),t=TUNES[name],over=b.duration-(t.len+1);
  return{b,skip:over>.015?1105/44100:0};   // some browsers keep the silence the encoder puts in front
 })().catch(e=>{console.warn('No music',e);return null});}
 // film: seconds of the film's sound that the sound card is given at this moment, where it is held. The music then takes over its beat
 want(name,fade=.4,film=null){
  if(name===this.name){this.start();return;}
  this.name=name;this.beat=film==null?null:this.sound.ctx.currentTime+GRID-film;
  this.hush(fade);this.start();
 }
 hush(fade){const n=this.now,c=this.sound.ctx;if(!n)return;this.now=null;const t=c.currentTime+.005,g=n.g.gain;if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t);else{const v=g.value;g.cancelScheduledValues(t);g.setValueAtTime(v,t);}g.linearRampToValueAtTime(0,t+fade);
  try{n.s.stop(t+fade+.02);}catch(e){}n.s.onended=()=>n.g.disconnect();this.sound.doze();}
 async start(){
  const name=this.name,s=this.sound,t=TUNES[name];if(!name||this.now||document.hidden||!s.ctx)return;
  const d=await this.load(name),c=s.ctx;if(!d||name!==this.name||this.now||document.hidden||c.state!=='running')return;
  const n=c.createBufferSource(),g=c.createGain(),from=t.from+d.skip,part=t.len/4;n.buffer=d.b;n.loop=true;n.loopStart=from;n.loopEnd=from+t.len;n.connect(g);g.connect(s.out);
  // every pause goes on with the next phrase of the tune; what lies before it leads up to its first beat
  const at=c.currentTime+.03,lead=this.beat==null?0:((this.beat-at)%BEAT+BEAT)%BEAT;
  const p=name==='pause'?this.phrase++%4:0,late=max(0,lead-.45),o=from+p*part-min(lead,.45);
  g.gain.setValueAtTime(0,at+late);g.gain.linearRampToValueAtTime(t.gain,at+late+t.rise);n.start(at+late,max(0,o));this.now={s:n,g,name};
 }
 hide(){if(document.hidden)this.hush(.25);else this.start();}
}
class Sound{
 constructor(seconds,full=false){this.full=full;this.len=seconds;this.vol=1;this.mute=false;this.on=false;this.at=0;this.ctx=this.buf=this.job=this.node=null;this.skip=0;this.rate=1;this.way=[];this.silent=false;this.lastT=-1;this.lastN=0;this.fade=0;this.tunes=new Tunes(this);}
 // browsers let sound begin only inside a click, tap or key press: call this there. False = no sound on this device
 wake(){
  try{
   if(!this.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;this.ctx=new C({latencyHint:'playback'});this.out=this.ctx.createGain();this.out.gain.value=this.level();this.out.connect(this.ctx.destination);this.ctx.onstatechange=()=>{if(this.ctx.state==='running')this.tunes.start();if(this.onstop&&this.on&&this.ctx.state!=='running')this.onstop();};}
   clearTimeout(this.nap);if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});return true;
  }catch(e){this.ctx=null;return false;}
 }
 // waits until the sound card has started (or gives up after a moment)
 async up(ms=800){const c=this.ctx,end=performance.now()+ms;while(c&&c.state!=='running'&&performance.now()<end)await new Promise(r=>setTimeout(r,15));return!!c&&c.state==='running';}
 // decodes the song once; without a song (or if it cannot be decoded) the film runs with silence of the same length
 load(){return this.job||(this.job=(async()=>{
  const c=this.ctx,raw=typeof ASSET!=='undefined'&&ASSET[this.full?'flight.mp3':'song.mp3'];if(!c)return;
  try{if(!raw)throw 0;this.buf=await c.decodeAudioData(raw.slice(0));this.skip=Sound.lead(this.buf,this.full?this.len:0);}
  catch(e){this.silent=true;this.buf=c.createBuffer(1,Math.ceil(this.len*8000),8000);}
 })());}
 // an MP3 begins with some samples of silence from the encoder; most browsers cut them off, some keep them. The exact length in SONG tells which
 static lead(buf,len=0){const S=len?{samples:Math.round(len*44100),rate:44100}:typeof SONG==='undefined'?null:SONG,n=S&&S.samples,r=S&&S.rate||44100;if(!n)return 0;const extra=buf.duration-n/r,pre=(S.delay??1105)/r;return extra>pre*.6?pre:0;}
 level(){return this.mute?0:this.vol*this.vol;}
 set(vol,mute){this.vol=clamp(vol);this.mute=!!mute;if(this.ctx)this.out.gain.setTargetAtTime(this.level(),this.ctx.currentTime,.012);}
 play(at){const over=this.tunes.now?.35:0;this.tunes.want(null,.4);this.stop();this.at=at;this.on=true;const c=this.ctx;if(!c||!this.buf)return;this.tunes.load('pause');
  const t=c.currentTime+LEAD;this.node=this.voice(t,at,over||(at<.01?.002:RAMP));this.way=[{t,at,rate:this.rate}];this.lastT=-1;}
 // the music from film second `from` on, beginning at the sound card's time t. a: ramp at the start, b: ramp at the end
 voice(t,from,rise){const c=this.ctx,s=c.createBufferSource(),a=c.createGain(),b=c.createGain(),tempo=this.tempo();s.buffer=this.buf;s.connect(a);a.connect(b);b.connect(this.out);s.playbackRate.value=tempo;
  a.gain.setValueAtTime(0,0);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(1,t+rise);s.start(t,max(0,from+this.skip));return{s,b,t,from,tempo};}
 // Slow motion: the same music goes on, only slower. At the quarter speed of the pictures nobody would know it again (two octaves down),
 // so it is played at SLOWED and runs ahead of them; the pictures keep their own clock (way). Once it is PHRASE ahead it goes back by as much,
 // on the beat, and at full speed it is taken up again at the place of the picture.
 tempo(){return this.rate>=1?this.rate:SLOWED+(1-SLOWED)*clamp((this.rate-.25)/.75);}
 heardAt(t){const n=this.node;return n.from+max(0,t-n.t)*n.tempo;}
 go(from,t=this.ctx.currentTime+.03,fade=.3){const n=this.node;n.b.gain.setValueAtTime(1,t);n.b.gain.linearRampToValueAtTime(0,t+fade);n.s.stop(t+fade+.02);n.s.onended=()=>n.b.disconnect();this.node=this.voice(t,from,fade);}
 pace(rate){const n=this.node,c=this.ctx;if(rate===this.rate){if(rate<1&&n)this.near();return;}this.rate=rate;if(!n)return;const first=this.way[0],last=this.way.at(-1),t=c.currentTime,q=max(last.t,t-this.late());   // the new speed counts from what is heard now: counted from what the card is given now, the clock ran on at the old speed for as long as the card is late, and the pictures had to catch up for seconds
  if(this.way.length===1&&t<=first.t)first.rate=rate;else{this.way.push({t:q,at:this.film(q),rate});if(this.way.length>90)this.way.shift();}
  if(rate===1){const on=t+.03;this.go(this.film(on),on);return;}
  n.from=this.heardAt(t);n.t=max(n.t,t);n.tempo=this.tempo();n.s.playbackRate.setValueAtTime(n.tempo,t);}
 near(){const t=this.ctx.currentTime+.03,h=this.heardAt(t);if(t<this.node.t+1)return;const d=h-this.film(t);if(d>=PHRASE||h>this.len-2&&d>1)this.go(max(0,h-PHRASE),t,.12);}
 // the film time the sound card is given at its time t
 film(t){const w=this.way;let i=w.length-1;while(i>0&&w[i].t>t)i--;return w[i].at+(t-w[i].t)*w[i].rate;}
 stop(){if(!this.on)return this.at;const h=this.heard();this.on=false;if(h!=null)this.at=max(this.at,h);const n=this.node,c=this.ctx,ramp=this.fade||RAMP;this.node=null;this.fade=0;
  if(n){const t=c.currentTime+.005;n.b.gain.setValueAtTime(1,t);n.b.gain.linearRampToValueAtTime(0,t+ramp);try{n.s.stop(t+ramp+.01);}catch(e){}n.s.onended=()=>n.b.disconnect();}
  this.doze();return this.at;}
 // nothing to be heard for eight seconds: the sound card may rest
 doze(){const c=this.ctx;if(!c)return;clearTimeout(this.nap);this.nap=setTimeout(()=>{if(!this.on&&!this.tunes.now&&c.state==='running')c.suspend().catch(()=>{});},8000);}
 // film seconds heard now (a little less than `at` until the first note is out); null = the sound is not running, the caller then goes on by its own clock
 heard(){const c=this.ctx;if(!this.on||!this.node||c.state!=='running')return null;const now=performance.now(),t=c.currentTime;
  if(t!==this.lastT){this.lastT=t;this.lastN=now;}else if(now-this.lastN>400)return null;   // the device has stalled
  return this.film(t-this.late());}
 // how long the card takes until what it is given is heard
 late(){const c=this.ctx,t=c.currentTime,s=c.getOutputTimestamp&&c.getOutputTimestamp();let late=c.outputLatency||c.baseLatency||0;
  if(s&&s.contextTime>0&&s.performanceTime>0){const q=t-(s.contextTime+(performance.now()-s.performanceTime)/1000);if(q>-.02&&q<.6)late=q;}
  return clamp(late,0,.6);}
}
function unpackText(s){const k=s.indexOf(':');if(k<0)return Uint8Array.from(atob(s),c=>c.charCodeAt(0));const n=+s.slice(0,k),b=new Uint8Array(n),D=c=>c-33-(c>34)-(c>60)-(c>92);let v=0,m=0,o=0;
 for(let i=k+1;o<n;i+=2){v|=(D(s.charCodeAt(i))+91*D(s.charCodeAt(i+1)))<<m;m+=13;while(m>7&&o<n){b[o++]=v;v>>=8;m-=8;}}return b;}
// Bit-packed foreground coverage from the 240 WebGL idle poses. The exact
// same bit drives both the hit test and the light along the outer edge.
// While the start screen is turned by hand, the renderer sends the outline of each picture instead (all of the picture, 960 x 540).
const ctx=halo.getContext('2d'),mask=document.createElement('canvas'),mc=mask.getContext('2d');
const POSE=[halo.width,halo.height],WHOLE=[960,540];
let W,H,pixels;
function measure([w,h]){
 if(w===W&&h===H)return;
 W=mask.width=halo.width=w;H=mask.height=halo.height=h;
 pixels=mc.createImageData(W,H);pixels.data.fill(255);painted=-1;
 halo.classList.toggle('whole',w===WHOLE[0]);
}
let running=false,drag=null,frame=0,pointer=stage.initialPointer||null,bits,painted=-1,outline=null;measure(POSE);
const announce=h=>{if(!h||+icon.dataset.h===h)return;icon.dataset.h=h;icon.setAttribute('aria-label',h+'p')};
const wait=t=>new Promise(r=>setTimeout(r,t));
function glow(){
 if(painted===frame&&!outline)return;
 const from=outline||bits,start=outline?0:frame*W*H/8;
 for(let i=0,k=3;i<W*H/8;i++){
  const word=from[start+i];
  for(let j=0;j<8;j++,k+=4)pixels.data[k]=(word>>j&1)*255;
 }
 mc.putImageData(pixels,0,0);
 ctx.clearRect(0,0,W,H);ctx.save();
 const wide=outline?.75:1;   // the same light, measured in the picture
 for(const [blur,color] of [[16,'#ffac38'],[7,'#ffca4d'],[3,'#fff3a9'],[2,'#ffffde']]){
  ctx.shadowColor=color;ctx.shadowBlur=blur*wide;ctx.drawImage(mask,0,0);
 }
 ctx.shadowBlur=0;ctx.shadowColor='transparent';ctx.globalCompositeOperation='destination-out';
 ctx.drawImage(mask,0,0);ctx.restore();painted=frame;
}
function hover(){
 let near=false;
 const from=outline||bits;
 if(progress===100&&!running&&pointer&&from&&!drag){
  const r=halo.getBoundingClientRect();
  const x=Math.floor((pointer.x-r.x)*W/r.width),y=Math.floor((pointer.y-r.y)*H/r.height);
  const i=((outline?0:frame)*H+y)*W+x;
  near=x>=0&&x<W&&y>=0&&y<H&&!!(from[i>>3]&(1<<(i&7)));
  if(near||stage.classList.contains('near'))glow();
 }
 stage.classList.toggle('near',near);
}
function paint(t,view=null){outline=view;measure(view?WHOLE:POSE);frame=Math.round(t*30)%240;hover()}
if(matchMedia('(any-hover:hover)').matches||!matchMedia('(pointer:coarse)').matches){
 fetch('rider.bin',{priority:'high'}).then(r=>new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
 .then(b=>{bits=new Uint8Array(b);hover()}).catch(()=>{});
}
let opening=$('#opening');
function follow(now,info){
 if(!opening)return;
 paint(info?.mediaTime??opening.currentTime);
 if(opening.requestVideoFrameCallback)opening.requestVideoFrameCallback(follow);
 else requestAnimationFrame(follow);
}
if(opening)follow();
function handoff(){
 const v=opening;opening=null;
 if(v)setTimeout(()=>{v.pause();v.remove();URL.revokeObjectURL(v.src)},260);
}
// in the film the hand shows itself while the mouse moves: the view can be turned
let still;
stage.onpointermove=e=>{if(e.pointerType!=='touch'){pointer={x:e.clientX,y:e.clientY};hover();if(running){stage.classList.add('awake');clearTimeout(still);still=setTimeout(()=>stage.classList.remove('awake'),1600)}}};
stage.onpointerleave=()=>{pointer=null;hover()};

const sound=new Sound(185.4,true);
// The tune of the farm plays from the start where the browser allows it, else from the first touch of mouse or keyboard on.
sound.tunes.want('farm');
const allow=()=>{sound.wake();if(sound.ctx?.state==='running')sound.tunes.start()};
if(navigator.getAutoplayPolicy?.('audiocontext')!=='disallowed')allow();
for(const e of['pointerdown','pointerup','keydown'])addEventListener(e,()=>{if(sound.tunes.name&&sound.ctx?.state!=='running')allow()},{passive:true});
document.addEventListener('visibilitychange',()=>sound.tunes.hide());
function view(){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen?.({navigationUI:'hide'}).catch(()=>{})}
const toggle=()=>{
 sound.wake();
 if(engine)engine.toggle();else queued=!queued;
};
let pausedView=false,yaw=0,pitch=0,suppressClick=false;
function pauseView(value,x=0,y=0){
 if(value&&!pausedView&&sound.on){sound.tunes.want('pause',.4,sound.node&&sound.rate===1?sound.film(sound.ctx.currentTime):null);sound.fade=.45}   // the sounds of the film die away while the music comes up
 else if(value)sound.tunes.want('pause');
 pausedView=value;drag=null;yaw=x;pitch=y;
 stage.classList.toggle('paused',value);stage.classList.remove('dragging');
}
stage.addEventListener('pointerdown',e=>{
 suppressClick=false;
 if(!engine||!pausedView&&!running&&progress<100||e.button!==0||!e.isPrimary)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch};
 stage.setPointerCapture(e.pointerId);if(!running||pausedView)stage.classList.add('dragging');
});
stage.addEventListener('pointermove',e=>{
 if(!drag||e.pointerId!==drag.id)return;
 if(!(e.buttons&1)){releaseDrag(e);return}   // let go where nobody saw it
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
 if(!suppressClick){
  if(Math.hypot(dx,dy)<3)return;
  suppressClick=true;
  // the film goes on: take hold of the view where it is just now, it may still be on its way back
  if(running&&!pausedView){const a=engine.angle();drag.live=true;drag.yaw=a.x;drag.pitch=a.y;stage.classList.add('dragging')}
 }
 yaw=drag.yaw-dx*2*Math.PI/innerWidth;
 pitch=clamp(drag.pitch-dy*2/innerHeight,-.75,.75);
 engine.orbit(yaw,pitch);
});
function releaseDrag(e){
 if(drag?.id!==e.pointerId)return;
 const live=drag.live;drag=null;stage.classList.remove('dragging');
 if(live){yaw=pitch=0;engine.release()}   // back behind her
}
stage.addEventListener('pointerup',releaseDrag);
stage.addEventListener('pointercancel',releaseDrag);
stage.addEventListener('lostpointercapture',releaseDrag);
// Slow motion: the button shows itself with the hand, for a moment when the film begins, and as long as it is on
const slowly=$('#slow');let hint;
slowly.onclick=()=>{slowly.blur();engine?.slow()};
stage.onclick=()=>{if(!suppressClick)toggle();suppressClick=false};
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.key.toLowerCase();
 if(k===' '&&running&&!pausedView){e.preventDefault();if(!e.repeat)engine.slow();return}   // in the film Space is slow motion; else it begins or goes on
 if([' ','enter','k'].includes(k)){e.preventDefault();if(!e.repeat)toggle()}
 if(k==='f'||k==='f11'){e.preventDefault();if(!e.repeat)view()}
 if(k==='m')sound.set(1,!sound.mute);
 if(['arrowleft','arrowright','home','end'].includes(k)){e.preventDefault();engine?.seek(k,e.shiftKey)}
});
return {paint,slowed(on){slowly.setAttribute('aria-pressed',on);slowly.firstElementChild.textContent=on?'Full speed':'Slow motion'},pauseView,handoff,preview:()=>opening?.isConnected&&!opening.paused&&opening.readyState>=2?opening.currentTime:null,announce,sound,advance,advise,buffering,missing,takeWorker(){const w=firstWorker;firstWorker=null;return w},loading(){delete icon.dataset.h},bind(e){document.removeEventListener('error',packFailed,true);document.removeEventListener('load',downloaded,true);advance(35);if(ASSETS['flight.mp3'])ASSET['flight.mp3']=unpackText(ASSETS['flight.mp3']).buffer;delete ASSETS['flight.mp3'];engine=e;if(queued){queued=false;e.toggle()}},run(v){running=v;yaw=pitch=0;drag=null;stage.classList.remove('dragging');sound.tunes.want(v?null:'farm',v?1.1:.4);stage.classList.toggle('running',v);clearTimeout(hint);stage.classList.toggle('hint',v);if(v)hint=setTimeout(()=>stage.classList.remove('hint'),7000);hover()},fail(){sound.tunes.want(null);bar.hidden=true;icon.style.color='#ff5252';stage.onclick=()=>location.reload()}};
})();
