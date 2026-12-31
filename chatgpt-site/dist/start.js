(()=>{
 const byId=id=>document.getElementById(id);
 const mobile=byId('mobile'),movie=byId('movie'),back=byId('back'),watch=byId('watch');
 const stage=document.querySelector('main');
 function start(){
  mobile.remove();movie.remove();back.remove();stage.hidden=false;
  // A small, silent loop plays while the live scene is being built.
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData){
   const loop=document.createElement('video');
   loop.id='opening';loop.muted=true;loop.playsInline=true;loop.loop=true;
   loop.setAttribute('aria-hidden','true');loop.disablePictureInPicture=true;
   byId('picture').prepend(loop);
   fetch('opening.mp4',{priority:'high'}).then(r=>r.blob()).then(blob=>{
    if(!loop.isConnected)return;
    loop.src=URL.createObjectURL(blob);return loop.play();
   }).catch(()=>{loop.remove();URL.revokeObjectURL(loop.src)});
  }
  const template=byId('engine');
  // Insert in source order only after the visitor chooses live rendering.
  for(const src of template.content.querySelectorAll('script')){
   const tag=document.createElement('script');
   if(!src.defer)tag.fetchPriority='high';
   tag.async=false;tag.defer=src.defer;tag.src=src.getAttribute('src');
   document.body.appendChild(tag);
  }
  template.remove();
 }
 const handheld=navigator.userAgentData?.mobile||/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||
  (navigator.maxTouchPoints>1&&(navigator.platform==='MacIntel'||matchMedia('(pointer:coarse)').matches));
 if(!handheld||new URLSearchParams(location.search).get("live")==="1"){start();return}
 stage.hidden=true;mobile.hidden=false;
 function close(){
  movie.pause();movie.hidden=back.hidden=true;mobile.hidden=false;watch.focus();
 }
 // The static host may return 200 for byte ranges. A local Blob gives the
 // native player random access without fetching the recording again.
 let objectURL;
 function play(){
  mobile.hidden=true;movie.hidden=back.hidden=false;
  movie.play().catch(()=>{if(movie.error)close()});
 }
 function problem(){
  close();watch.disabled=false;watch.setAttribute('aria-label','Retry recording');
  byId('reason').textContent='The recording could not load. Check your connection and try again.';
  if(objectURL)URL.revokeObjectURL(objectURL);
  objectURL=null;movie.removeAttribute('src');
 }
 watch.onclick=()=>{
  byId('reason').textContent='';
  if(objectURL){play();return}
  const xhr=new XMLHttpRequest();
  xhr.open('GET','flight.mp4');xhr.responseType='blob';xhr.timeout=120000;
  watch.disabled=true;watch.style.setProperty('--loaded','0%');watch.setAttribute('aria-label','Loading recording');
  xhr.onprogress=e=>{
   const percent=Math.min(99,Math.floor(e.loaded*100/(e.lengthComputable?e.total:24451568)));
   watch.style.setProperty('--loaded',percent+'%');
  };
  xhr.onerror=xhr.ontimeout=problem;
  xhr.onload=()=>{
   if(xhr.status!==200||!xhr.response.size){problem();return}
   movie.src=objectURL=URL.createObjectURL(xhr.response);
   watch.disabled=false;watch.setAttribute('aria-label','Play Magic Delivery');play();
  };
  xhr.send();
 };
 movie.onerror=problem;
 back.onclick=close;
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!movie.hidden)close()});
})();
