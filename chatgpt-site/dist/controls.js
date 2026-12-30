const control=(()=>{
const $=s=>document.querySelector(s),stage=$('main'),icon=$('svg'),halo=$('#halo');
let queued=false,engine=null,muted=false;
const max=Math.max,min=Math.min,clamp=(x,a=0,b=1)=>max(a,min(b,x)),ASSET={};
// ---------- sound: the effects mix for the full flight or a test track for the short edit, decoded when it is first needed ----------
// The sound is the master clock of the film: heard() is the film time that reaches the ear right now.
// Every start and stop is a short ramp on its own gain, so jumping about never clicks.
const RAMP=.018,LEAD=.045;   // seconds: length of the ramps, head start the sound card gets
class Sound{
 constructor(seconds,full=false){this.full=full;this.len=seconds;this.vol=1;this.mute=false;this.on=false;this.at=0;this.ctx=this.buf=this.job=this.node=null;this.skip=0;this.silent=false;this.lastT=-1;this.lastN=0;}
 // browsers let sound begin only inside a click, tap or key press: call this there. False = no sound on this device
 wake(){
  try{
   if(!this.ctx){const C=window.AudioContext||window.webkitAudioContext;if(!C)return false;this.ctx=new C({latencyHint:'playback'});this.out=this.ctx.createGain();this.out.gain.value=this.level();this.out.connect(this.ctx.destination);this.ctx.onstatechange=()=>{if(this.onstop&&this.on&&this.ctx.state!=='running')this.onstop();};}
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
 play(at){this.stop();this.at=at;this.on=true;const c=this.ctx;if(!c||!this.buf)return;
  const s=c.createBufferSource(),a=c.createGain(),b=c.createGain(),t=c.currentTime+LEAD;s.buffer=this.buf;s.connect(a);a.connect(b);b.connect(this.out);   // a: ramp at the start, b: ramp at the end
  a.gain.setValueAtTime(0,0);a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(1,t+(at<.01?.002:RAMP));s.start(t,max(0,at+this.skip));this.node={s,b};this.t0=t-at;this.lastT=-1;}
 stop(){if(!this.on)return this.at;const h=this.heard();this.on=false;if(h!=null)this.at=max(this.at,h);const n=this.node,c=this.ctx;this.node=null;
  if(n){const t=c.currentTime+.005;n.b.gain.setValueAtTime(1,t);n.b.gain.linearRampToValueAtTime(0,t+RAMP);try{n.s.stop(t+RAMP+.01);}catch(e){}n.s.onended=()=>n.b.disconnect();}
  if(c){clearTimeout(this.nap);this.nap=setTimeout(()=>{if(!this.on&&c.state==='running')c.suspend().catch(()=>{});},8000);}return this.at;}
 // film seconds heard now (a little less than `at` until the first note is out); null = the sound is not running, the caller then goes on by its own clock
 heard(){const c=this.ctx;if(!this.on||!this.node||c.state!=='running')return null;const now=performance.now(),t=c.currentTime;
  if(t!==this.lastT){this.lastT=t;this.lastN=now;}else if(now-this.lastN>400)return null;   // the device has stalled
  let late=c.outputLatency||c.baseLatency||0;const s=c.getOutputTimestamp&&c.getOutputTimestamp();
  if(s&&s.contextTime>0&&s.performanceTime>0){const q=t-(s.contextTime+(now-s.performanceTime)/1000);if(q>-.02&&q<.6)late=q;}
  return t-clamp(late,0,.6)-this.t0;}
}
function unpackText(s){const k=s.indexOf(':');if(k<0)return Uint8Array.from(atob(s),c=>c.charCodeAt(0));const n=+s.slice(0,k),b=new Uint8Array(n),D=c=>c-33-(c>34)-(c>60)-(c>92);let v=0,m=0,o=0;
 for(let i=k+1;o<n;i+=2){v|=(D(s.charCodeAt(i))+91*D(s.charCodeAt(i+1)))<<m;m+=13;while(m>7&&o<n){b[o++]=v;v>>=8;m-=8;}}return b;}
const ctx=halo.getContext('2d'),atlas=new Image(),lookup=[],light=[];
let running=false,frame=0,pointer=null;
const announce=h=>{if(!h||+icon.dataset.h===h)return;icon.dataset.h=h;icon.setAttribute('aria-label',h+'p')};
const wait=t=>new Promise(r=>setTimeout(r,t));
function hover(){
 const r=halo.getBoundingClientRect();
 const x=pointer?Math.floor((pointer.x-r.x)*320/r.width):-1,y=pointer?Math.floor((pointer.y-r.y)*620/r.height):-1;
 const near=!running&&x>=0&&x<320&&y>=0&&y<620&&lookup[frame]?.[y*320+x]>225;
 stage.classList.toggle('near',!!near);
}
function paint(t){
 const n=Math.round(t*30)%44;frame=Math.min(n,44-n);
 if(light[frame])ctx.putImageData(light[frame],0,0);
 hover();
}
atlas.onload=()=>{
 const a=document.createElement('canvas');a.width=320;a.height=620;
 const g=a.getContext('2d',{willReadFrequently:true});
 for(let i=0;i<23;i++){
  g.drawImage(atlas,i%6*320,Math.floor(i/6)*620,320,620,0,0,320,620);
  const img=g.getImageData(0,0,320,620),pixels=img.data,bits=new Uint8Array(320*620);
  for(let k=0,j=0;k<bits.length;k++,j+=4){
   bits[k]=pixels[j];const d=(255-bits[k])/5;
   pixels[j]=255;pixels[j+1]=208+43*Math.exp(-d*d/60);pixels[j+2]=86+138*Math.exp(-d*d/44);
   pixels[j+3]=d===0?0:Math.min(255,230*Math.max(0,Math.min(1,4.3-d))+130*Math.exp(-d*d/130)+56*Math.exp(-d*d/830));
  }
  lookup.push(bits);light.push(img);
 }
 paint(frame/30);
};
atlas.src='light.png';
stage.onpointermove=e=>{if(e.pointerType!=='touch'){pointer={x:e.clientX,y:e.clientY};hover()}};
stage.onpointerleave=()=>{pointer=null;hover()};

const sound=new Sound(185.4,true);
function view(){if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else document.documentElement.requestFullscreen?.({navigationUI:'hide'}).catch(()=>{})}
const toggle=()=>{
 sound.wake();
 if(!running&&!queued&&!document.fullscreenElement)view();
 if(engine)engine.toggle();else queued=!queued;
};
stage.onclick=toggle;
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 const k=e.key.toLowerCase();
 if([' ','enter','k'].includes(k)){e.preventDefault();if(!e.repeat)toggle()}
 if(k==='f')view();
 if(k==='m')sound.set(1,!sound.mute);
 if(['arrowleft','arrowright','home','end'].includes(k)){e.preventDefault();engine?.seek(k,e.shiftKey)}
});
return {paint,announce,sound,loading(){delete icon.dataset.h},bind(e){if(ASSETS['flight.mp3'])ASSET['flight.mp3']=unpackText(ASSETS['flight.mp3']).buffer;delete ASSETS['flight.mp3'];engine=e;if(queued){queued=false;e.toggle()}},run(v){running=v;stage.classList.toggle('running',v);hover()},fail(){icon.style.color='#ff5252';stage.onclick=()=>location.reload()}};
})();
