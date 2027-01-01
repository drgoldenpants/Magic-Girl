// The same frame numbers drive the MP4 chapters, chapter pictures and live player.
// The video never starts the WebGL renderer. Opening with ?headless=1 does neither.
function screenFlight(cut) {
 const get=id=>document.getElementById(id);
 const box=get('film'),cover=get('cover'),start=get('start'),status=get('status');
 const v=document.createElement('video');
 box.classList.add('screening');
 v.setAttribute('aria-label',cut.title);
 v.playsInline=true;
 v.preload='metadata';
 v.poster='film/cover.jpg';
 get('stage').prepend(v);
 const guide=document.createElement('nav');
 guide.id='guide';
 guide.setAttribute('aria-label','Scenes');
 box.append(guide);
 const links=document.createElement('div');
 links.className='screen-links';
 for(const [title,path] of [['Download film','film/Magic-Delivery.mp4'],['Draw live','#live']]){
   const a=document.createElement('a');
   a.href=path;
   a.textContent=title;
   if(path==='#live')a.title='Draw the full flight with WebGL on a fast graphics card';
   else a.download='Magic-Delivery.mp4';
   links.append(a);
 }
 const now=document.createElement('span');
 now.id='scene-name';
 const line=document.createElement('div');
 line.id='legend';
 line.append(now,links);
 box.append(line);

 const clock=f=>Math.floor(f/60/cut.fps)+':'+String(Math.floor(f/cut.fps)%60).padStart(2,'0');
 let active=-1;
 const scene=(i)=>{
    const c=cut.chapters[i];
    now.textContent=clock(c.from)+'   '+c.name;
 };
 const update=()=>{
   const n=v.currentTime*cut.fps;
   const i=cut.chapters.findLastIndex(c=>n+.001>=c.from);
   if(i<0||active===i)return;
   if(active>=0)guide.children[active].removeAttribute('aria-current');
   guide.children[i].setAttribute('aria-current','true');
   active=i;
   scene(i);
 };
 const idle=message=>{
   v.controls=false;
   cover.hidden=false;
   status.textContent=message;
   box.classList.add('idle');
   start.removeAttribute('aria-busy');
 };
 const lost=()=>idle('Open this page beside the film folder, or choose Draw live.');
 async function play(frame){
   if(v.error)return lost();
   status.textContent='';
   start.setAttribute('aria-busy','true');
   if(frame!==undefined)v.currentTime=frame/cut.fps;
   try{await v.play();}
   catch(e){
     if(e.name==='AbortError')return;
     if(e.name==='NotAllowedError')idle('Press Play film to begin.');
     else lost();
   }
 }
 cut.chapters.forEach((c,i)=>{
   const b=document.createElement('button');
   b.type='button';
   b.setAttribute('aria-label',c.name+' at '+clock(c.from));
   b.style.backgroundPosition=(100*i/(cut.chapters.length-1))+'% center';
   b.style.backgroundSize=(cut.chapters.length*100)+'% 100%';
   b.addEventListener('click',()=>play(c.from));
   b.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')scene(i);});
   b.addEventListener('focus',()=>scene(i));
   for(const e of ['pointerleave','blur'])b.addEventListener(e,()=>scene(active));
   guide.append(b);
 });
 start.lastElementChild.textContent='Play film';
 start.addEventListener('click',()=>play(0));
 v.addEventListener('timeupdate',update);
 v.addEventListener('seeked',update);
 v.addEventListener('error',lost);
 v.addEventListener('playing',()=>{
   start.removeAttribute('aria-busy');
   box.classList.remove('idle');
   const moveFocus=cover.contains(document.activeElement);
   cover.hidden=true;
   v.controls=true;
   if(moveFocus)v.focus({preventScroll:true});
 });
 v.addEventListener('ended',()=>{
   start.lastElementChild.textContent='Play again';
   idle('');
 });
 document.addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey||e.target!==document.body)return;
   if(e.code==='Space'){
     e.preventDefault();
     if(v.paused)play();else v.pause();
   }else if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
     e.preventDefault();
     v.currentTime=Math.max(0,Math.min(cut.frames/cut.fps,v.currentTime+(e.code==='ArrowLeft'?-5:5)));
   }
 });
 v.src='film/Magic-Delivery.mp4';
 update();
 return {video:v,play};
}
