// The same renderer runs in a worker on most devices and on the UI thread as a fallback.
// A graphics card that does nothing: the same program runs with it only for its sums
function noCard(){
 const g={},P=WebGL2RenderingContext.prototype,no=()=>null;
 for(let p=P;p&&p!==Object.prototype;p=Object.getPrototypeOf(p))for(const k of Object.getOwnPropertyNames(p)){if(k in g)continue;const d=Object.getOwnPropertyDescriptor(p,k);if(typeof d.value==='number')g[k]=d.value;else if(typeof d.value==='function')g[k]=/^create/.test(k)?()=>({}):no;}
 g.fenceSync=()=>({});g.clientWaitSync=()=>g.CONDITION_SATISFIED;g.checkFramebufferStatus=()=>g.FRAMEBUFFER_COMPLETE;g.isContextLost=()=>false;g.getShaderInfoLog=g.getProgramInfoLog=()=>'';
 g.getProgramParameter=(p,k)=>k===g.ACTIVE_UNIFORMS||k===g.ACTIVE_ATTRIBUTES?0:true;g.getShaderParameter=()=>true;g.getUniformLocation=()=>null;g.getAttribLocation=()=>-1;
 g.getExtension=n=>/anisotropic/.test(n)?{TEXTURE_MAX_ANISOTROPY_EXT:34046,MAX_TEXTURE_MAX_ANISOTROPY_EXT:34047}:/color_buffer|float_linear/.test(n)?{}:null;
 g.getParameter=k=>k===g.VIEWPORT||k===g.SCISSOR_BOX?new Int32Array([0,0,768,432]):k===g.MAX_TEXTURE_SIZE||k===g.MAX_RENDERBUFFER_SIZE?16384:k===g.MAX_SAMPLES?4:k===34047?16:k===g.MAX_VERTEX_UNIFORM_VECTORS||k===g.MAX_FRAGMENT_UNIFORM_VECTORS?1024:null;
 g.none=true;g.getContextAttributes=()=>({});g.getError=()=>0;g.getSupportedExtensions=()=>[];
 const own=Object.create(g);   // some scenes put a function of their own in front and take it away again
 return{width:768,height:432,getContext:()=>own,addEventListener(){}};
}
function flightRenderer(send){
 let cv,line=Promise.resolve();const fences=[];
 const emit=(m,t=[])=>send(m,t);
 // All shader programs of a part are handed to the card at once: it works on several at a time and nobody waits for it meanwhile.
 const translate=async list=>{
  const par=gl.getExtension('KHR_parallel_shader_compile');if(!par||!list)return;
  const jobs=[],text=q=>q.map(i=>list.lines[i]).join('');
  for(const[v,f]of list.pairs){
   const vs=text(v),fs=text(f),p=gl.createProgram();
   for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(p,x);gl.deleteShader(x)}
   gl.linkProgram(p);jobs.push(p);if(fs.startsWith(FS_HEAD))Prog.ready.set(vs+fs.slice(FS_HEAD.length),[p]);
   if(jobs.length%6===0){gl.flush();await new Promise(r=>setTimeout(r,4))}
  }
  gl.flush();
  for(let k=0,t=performance.now();k<jobs.length&&performance.now()-t<60000;){if(gl.getProgramParameter(jobs[k],par.COMPLETION_STATUS_KHR))k++;else await new Promise(r=>setTimeout(r,12))}
 };
 let helper=false;
 const work=async({kind,assets,files,programs,list,h,n,idle,seq,calc,dress,cat,air,v})=>{
  try{
   if(kind==='setup'){
    if(assets)Object.assign(ASSETS,assets);
    // a worker reads the files itself: the page would stand still while handing them over
    else for(const f of files)for(let k=0;;k++)try{importScripts(f);break}catch(e){if(k>2)throw e;await new Promise(r=>setTimeout(r,500*(k+1)))}
    delete ASSETS['flight.mp3'];
    await loadAssets();
    if(calc){
     // A helper: the same program without a graphics card and without a world. It works out her dress from the poses that were written down (poses.js) and hands the points over.
     helper=true;importScripts('poses.js','poses-data.js');boot(noCard(),{q:.8,fg:1,sm:1024,keep:false});CITY.probeWidth=768;
     await POSES.open();POSES.alone();POSES.dress(list[0]);
     emit({ready:true});return;
    }
    cv=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(768,432):document.createElement('canvas');
    cv.width=768;cv.height=432;
    boot(cv,{q:.8,fg:1,sm:1024,keep:false});CITY.probeWidth=768;
    cv.addEventListener('webglcontextlost',()=>emit({error:'Graphics context lost'}));
    const t0=performance.now();await translate(programs);emit({prep:'programs',time:performance.now()-t0});
    for(const sample of list){
     const t=performance.now();
     drawFlight(sample);
     const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();
     while(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)await new Promise(r=>setTimeout(r,8));
     gl.deleteSync(fence);
     emit({prep:sample,time:performance.now()-t});
    }
    for(const l of Prog.ready.values())for(const p of l)gl.deleteProgram(p);Prog.ready.clear();
    if(h&&H!==h)resizeAll(h*16/9,h,1);
    emit({ready:true});return;
   }
   // the wind before the click, and what of it goes on into the film (IDLE, scene.js)
   self.idleClock=air?.clock||0;self.idleHold=air?.hold||0;self.idleShare=air?.share||0;self.idleDrift=air?.drift||0;
   if(helper){
    const t=performance.now(),L=POSES.dress(n),K=POSES.cat(n);emit({dress:L,cat:K,n,seq,cpu:performance.now()-t},[...L.flatMap(e=>[e.d.buffer,...(e.l?[e.l.buffer]:[])]),...K.flatMap(e=>[e.P.buffer,e.Q.buffer,e.G.buffer])]);return;
   }
   if(kind==='size'){if(H!==h)resizeAll(h*16/9,h,1);return;}
   // The card may be two pictures behind, not more.
   const w0=performance.now();
   while(fences.length>1){const f=fences[0];gl.flush();while(gl.clientWaitSync(f,0,0)===gl.TIMEOUT_EXPIRED)await new Promise(r=>setTimeout(r,1));gl.deleteSync(f);fences.shift();}
   const wait=performance.now()-w0;
   const t=performance.now();
   self.farmIdle=idle;
   if(H!==h)resizeAll(h*16/9,h,1);
   DRESSONCE.far=dress?{n,L:dress}:null;CATSKIN.far=cat?{n,L:cat}:null;
   drawFlight(n);
   fences.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0));
   const cpu=performance.now()-t;
   if(gl.isContextLost())throw Error('Graphics context lost');
   const image=cv.transferToImageBitmap?cv.transferToImageBitmap():await createImageBitmap(cv);
   emit({image,n,h,idle,seq,v,cpu,wait},[image]);
  }catch(e){emit({error:String(e.stack||e).slice(0,700)})}
 };
 // One after the other, also when two pictures have been asked for.
 return m=>line=line.then(()=>work(m));
}
