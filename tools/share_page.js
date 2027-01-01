// The page that chooses: a computer draws the film live, a phone or tablet (not enough memory for that) plays it as a video.
// #live or #video at the end of the address chooses by hand. FILES, PIECES, SECONDS, LENGTH come from tools/build_share.mjs.
const at=id=>document.getElementById(id),ua=navigator.userAgent;
const small=!!navigator.userAgentData?.mobile||/Android|iPhone|iPad|iPod|Mobile/i.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
const draws=()=>{try{const g=document.createElement('canvas').getContext('webgl2');if(!g)return false;const ok=!!g.getExtension('EXT_color_buffer_float');g.getExtension('WEBGL_lose_context')?.loseContext();return ok;}catch(e){return false;}};
const can=!small&&draws(),shown={};let mode='';
// one of the two is in sight; the other one stands still and keeps its place
function show(m){
 if(mode===m)return;const old=shown[mode];if(old){old.stop();for(const e of old.nodes)e.remove();}
 mode=m;let s=shown[m];const first=!s;if(first)s=shown[m]={nodes:[...at('t-'+m).content.cloneNode(true).children],stop(){}};
 document.body.prepend(...s.nodes);if(first)(m==='live'?live:video)(s);
}
// keys belong to the one in sight
addEventListener('keydown',e=>{if(mode==='video')e.stopImmediatePropagation();},true);

function live(self){
 const start=at('start'),say=at('status'),all=FILES.reduce((s,f)=>s+f[1],0);let got=0,early=false;
 self.stop=()=>{window.FILM?.pause();};
 const other=document.createElement('a');other.id='draw-back';other.href='#video';other.textContent='Watch video';at('cover').append(other);other.addEventListener('click',e=>{e.preventDefault();show('video');});
 const wish=()=>{early=true;start.setAttribute('aria-busy','true');start.lastElementChild.textContent='Starts by itself';};start.addEventListener('click',wish);
 const add=n=>{got+=n;say.textContent='Loading: '+Math.min(99,Math.floor(got/all*100))+' %';};add(0);
 async function bytes([f]){for(let go=1;;go++){let mine=0;try{const r=await fetch(f);if(!r.ok)throw new Error(f+' '+r.status);const q=r.body.getReader(),L=[];for(;;){const{done,value}=await q.read();if(done)return new Blob(L);L.push(value);mine+=value.length;add(value.length);}}catch(e){add(-mine);if(go>3)throw e;await new Promise(w=>setTimeout(w,800*go));}}}
 const run=t=>{const s=document.createElement('script');s.textContent=t;document.body.append(s);s.remove();};
 Promise.all(FILES.map(bytes)).then(async L=>{
  window.FILM_SOUND=await L.pop().arrayBuffer();const code=await L.pop().text();
  for(const b of L){run(await b.text());await new Promise(w=>setTimeout(w));}
  start.removeEventListener('click',wish);say.textContent='Getting ready';if(!start.isConnected)await new Promise(w=>{const t=setInterval(()=>{if(start.isConnected){clearInterval(t);w();}},200);});
  run(code);if(early)start.click();
 }).catch(e=>{console.error(e);say.textContent='The film could not be loaded for drawing. You can watch it as a video.';start.removeAttribute('aria-busy');start.lastElementChild.textContent='Watch video';start.onclick=()=>show('video');});
}

function video(self){
 // the film lies beside this page in pieces of a few seconds (v/hd-000.mp4 ...), each a whole small MP4, handed to the player one after the other.
 // A browser that cannot do this gets one lighter file (v/film-light.mp4)
 const TYPE='video/mp4; codecs="avc1.640029, mp4a.40.2"',AHEAD=45,BEHIND=30,film=at('v-film'),go=at('v-go'),say=at('v-say'),full=at('v-full'),box=at('v-screen');
 const Source=window.ManagedMediaSource||window.MediaSource,name=i=>'v/hd-'+String(i).padStart(3,'0')+'.mp4';let light=false;
 self.stop=()=>film.pause();at('v-live').hidden=!can;at('v-live').addEventListener('click',()=>show('live'));
 const tell=t=>{say.textContent=t;},play=()=>film.play().catch(()=>{});
 const useLight=()=>{if(light)return;light=true;const t=film.currentTime||0;film.disableRemotePlayback=false;film.src='v/film-light.mp4';film.load();if(t>0)film.addEventListener('loadedmetadata',()=>{film.currentTime=t;},{once:true});play();};
 const useHD=()=>{
  const ms=new Source();let buf,busy=false,ended=false;film.disableRemotePlayback=true;
  const done=()=>new Promise((ok,no)=>{const off=()=>{buf.removeEventListener('updateend',f);buf.removeEventListener('error',g);},f=()=>{off();ok();},g=()=>{off();no(new Error('buffer'));};buf.addEventListener('updateend',f);buf.addEventListener('error',g);});
  const filled=i=>{const a=i*SECONDS+.3,b=Math.min((i+1)*SECONDS,LENGTH)-.3,r=buf.buffered;for(let k=0;k<r.length;k++)if(r.start(k)<=a&&r.end(k)>=b)return true;return false;};
  const get=async i=>{for(let k=0;;k++)try{const r=await fetch(name(i));if(!r.ok)throw new Error(r.status);return await r.arrayBuffer();}catch(e){if(k>2)throw e;await new Promise(w=>setTimeout(w,700*(k+1)));}};
  const step=async()=>{
   if(busy||light||ms.readyState==='closed')return;busy=true;
   try{for(;;){
    const now=film.currentTime;let i=Math.min(PIECES-1,Math.floor(now/SECONDS));while(i<PIECES&&filled(i))i++;
    if(i>=PIECES){if(!ended&&ms.readyState==='open'){ended=true;ms.endOfStream();}break;}
    if(i*SECONDS-now>AHEAD)break;
    const data=await get(i);if(light)return;
    if(film.currentTime>BEHIND+SECONDS){const w=done();buf.remove(0,film.currentTime-BEHIND);await w;}
    ended=false;const w=done();buf.appendBuffer(data);await w;
   }}catch(e){useLight();}finally{busy=false;}
  };
  ms.addEventListener('sourceopen',()=>{if(buf)return;try{buf=ms.addSourceBuffer(TYPE);buf.timestampOffset=-.066;ms.duration=LENGTH;}catch(e){useLight();return;}step();},{once:true});
  film.src=URL.createObjectURL(ms);for(const e of['timeupdate','seeking','waiting'])film.addEventListener(e,step);play();
 };
 go.addEventListener('click',()=>{go.hidden=true;tell('Loading');if(Source&&Source.isTypeSupported(TYPE))useHD();else useLight();film.focus();});
 film.addEventListener('playing',()=>tell(light?'':'Full HD'));film.addEventListener('waiting',()=>tell('Loading'));film.addEventListener('ended',()=>tell('The end'));
 film.addEventListener('error',()=>{if(!light)useLight();else tell('The film could not be loaded. Please reload the page.');});
 full.addEventListener('click',()=>{const f=box.requestFullscreen||box.webkitRequestFullscreen;try{if(document.fullscreenElement)document.exitFullscreen();else if(f)Promise.resolve(f.call(box)).catch(()=>{});else if(film.webkitEnterFullscreen)film.webkitEnterFullscreen();}catch(e){}});
}
show(location.hash==='#video'?'video':location.hash==='#live'||can?'live':'video');
