// The same renderer runs in a worker on most devices and on the UI thread as a fallback.
function flightRenderer(send){
 let cv;
 const emit=(m,t=[])=>send(m,t);
 return async({kind,assets,list,h,n,idle,seq})=>{
  try{
   if(kind==='setup'){
    Object.assign(ASSETS,assets);
    await loadAssets();
    cv=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(768,432):document.createElement('canvas');
    cv.width=768;cv.height=432;
    boot(cv,{q:.8,fg:1,sm:1024,keep:false});CITY.probeWidth=768;
    cv.addEventListener('webglcontextlost',()=>emit({error:'Graphics context lost'}));
    for(const sample of list){
     const t=performance.now();
     drawFlight(sample);
     const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();
     while(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)await new Promise(r=>setTimeout(r,8));
     gl.deleteSync(fence);
     emit({prep:sample,time:performance.now()-t});
    }
    emit({ready:true});return;
   }
   const t=performance.now();
   self.farmIdle=idle;
   if(H!==h)resizeAll(h*16/9,h,1);
   drawFlight(n);
   const cpu=performance.now()-t;
   if(gl.isContextLost())throw Error('Graphics context lost');
   const image=cv.transferToImageBitmap?cv.transferToImageBitmap():await createImageBitmap(cv);
   emit({image,n,h,idle,seq,cpu},[image]);
  }catch(e){emit({error:String(e.stack||e).slice(0,700)})}
 };
}
