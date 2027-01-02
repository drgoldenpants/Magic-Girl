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
 let cv,line=Promise.resolve(),pivot=null,pivotFrame=-1;const fences=[];
 const emit=(m,t=[])=>send(m,t);
 // Windows may round a short timer up to 15 ms. Counted as waiting for the card, that made the picture smaller on fast cards. There a message wakes the program instead
 const bell=/Windows/.test(navigator.userAgent)&&typeof MessageChannel!=='undefined'?new MessageChannel():null;let rung=null;if(bell)bell.port1.onmessage=()=>rung?.();
 const nap=since=>new Promise(r=>{if(bell&&performance.now()-since<12){rung=r;bell.port2.postMessage(0)}else setTimeout(r,1)});
 // All shader programs of a part are handed to the card at once: it works on several at a time and nobody waits for it meanwhile.
 const translate=async list=>{
  const par=gl.getExtension('KHR_parallel_shader_compile');if(!par||!list)return;
  const jobs=[],text=q=>q.map(i=>list.lines[i]).join('');
  for(const[v,f]of list.pairs){
   const vs=text(v),fs=text(f),p=gl.createProgram();
   for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);gl.attachShader(p,x);gl.deleteShader(x)}
   gl.linkProgram(p);jobs.push(p);if(fs.startsWith(FS_HEAD))Prog.ready.set(vs+fs.slice(FS_HEAD.length),[p]);
   if(jobs.length%6===0){gl.flush();await new Promise(r=>setTimeout(r,4));await breathe(30)}
  }
  gl.flush();
  for(let k=0,t=performance.now();k<jobs.length&&performance.now()-t<60000;){if(gl.getProgramParameter(jobs[k],par.COMPLETION_STATUS_KHR))k++;else await new Promise(r=>setTimeout(r,12))}
 };
 // Where she, the broom and the cat are in the picture that was just drawn: 960 x 540 bits in the order of rider.bin.
 // Only for the start screen while it is turned, where the prepared outlines do not fit.
 let sil=null;   // false: this card cannot do it
 const silhouette=()=>{
  if(!sil){
   sil={p:new Prog('silhouette','uniform sampler2D uF;out vec4 o;void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 r;for(int c=0;c<4;c++){float b=0.;for(int j=0;j<8;j++)b+=step(.5,texture(uF,vec2((float(p.x*32+c*8+j)+.5)/960.,1.-(float(p.y)+.5)/540.)).a)*exp2(float(j));r[c]=b/255.;}o=r;}'),t:gl.createTexture(),f:gl.createFramebuffer()};
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,sil.t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,30,540);gl.bindFramebuffer(gl.FRAMEBUFFER,sil.f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,sil.t,0);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,sil.f);gl.viewport(0,0,30,540);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  fsq(sil.p,{uF:POST.fg.tex[0]});
  const out=new Uint8Array(30*540*4);gl.readPixels(0,0,30,540,gl.RGBA,gl.UNSIGNED_BYTE,out);
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);return out;
 };
 let helper=false,rest=0;   // rest: while the film plays, the preparing of a later part stands back after each step, by so many times as the step took
 const breathe=async ms=>{for(const t=performance.now();rest>0&&performance.now()-t<Math.min(ms*rest,2500);)await new Promise(r=>setTimeout(r,15))};
 const work=async({kind,assets,files,programs,list,h,n,idle,seq,calc,dress,cat,air,v,fine=false,coast,orbit})=>{
  try{
   if(kind==='setup'){
    if(assets)Object.assign(ASSETS,assets);
    // Re-fetch only packs that failed during the initial download.
    for(const f of files||[])for(let k=0;;k++)try{importScripts(f);break}catch(e){if(k>2)throw e;await new Promise(r=>setTimeout(r,500*(k+1)))}
    delete ASSETS['flight.mp3'];
    if(calc)for(const key of Object.keys(ASSETS))if(!/^(rider_|dress_wind|landing_sim|straw_way)/.test(key))delete ASSETS[key];
    await loadAssets(calc?null:p=>emit({decoded:p}));if(assets)assets=null;
    if(calc){
     // A helper: the same program without a graphics card and without a world. It works out her dress from the poses that were written down (poses.js) and hands the points over.
     helper=true;importScripts('poses.js','poses-data.js');boot(noCard(),{q:.8,fg:1,sm:1024,keep:false});CITY.probeWidth=768;
     await POSES.open();POSES.alone();POSES.dress(list[0]);
     emit({ready:true});return;
    }
    cv=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(768,432):document.createElement('canvas');
    cv.width=768;cv.height=432;
    boot(cv,{q:.8,fg:1,sm:1024,keep:false});CITY.probeWidth=768;
    {const X=gl.getExtension('WEBGL_debug_renderer_info');emit({card:String(gl.getParameter(X?X.UNMASKED_RENDERER_WEBGL:gl.RENDERER)||'')})}   // the player holds as many parts ready as this card has room for (flight.js, cardOf)
    cv.addEventListener('webglcontextlost',()=>emit({error:'Graphics context lost'}));
    const t0=performance.now();await translate(programs);emit({prep:'programs',time:performance.now()-t0});
    for(const sample of list){
     if(coast&&(sample===1039||sample===2210)){
      const data=await new Promise(resolve=>{coast.onmessage=e=>resolve(e.data);coast.onmessageerror=()=>resolve(null)});
      coast.close();coast=null;
      if(data){CLIFFB.prepared=data;emit({prep:'coast',time:data.mesh.ms})}
     }
     const t=performance.now();
     if(sample.length){try{orbitTransform=orbitLive(sample[0],2.4,-.1);orbitMoving=1;drawFlight(sample[0])}finally{orbitTransform=null;orbitMoving=0}}else drawFlight(sample);
     const fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();
     while(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)await new Promise(r=>setTimeout(r,8));
     gl.deleteSync(fence);
     const took=performance.now()-t;emit({prep:sample.length?-sample[0]:sample,time:took});await breathe(took);
    }
    for(const l of Prog.ready.values())for(const p of l)gl.deleteProgram(p);Prog.ready.clear();
    if(h&&H!==h)resizeAll(h*16/9,h,1);
    emit({ready:true});return;
   }
   // the wind before the click, and what of it goes on into the film (IDLE, scene.js)
   self.idleClock=air?.clock||0;self.idleHold=air?.hold||0;self.idleShare=air?.share||0;self.idleDrift=air?.drift||0;self.idleCat=air?.cat;
   if(helper){
    const t=performance.now(),L=POSES.dress(n),K=POSES.cat(n);emit({dress:L,cat:K,n,seq,cpu:performance.now()-t},[...L.flatMap(e=>[e.d.buffer,...(e.l?[e.l.buffer]:[])]),...K.flatMap(e=>[e.P.buffer,e.Q.buffer,e.G.buffer])]);return;
   }
   if(kind==='size'){if(H!==h)resizeAll(h*16/9,h,1);return;}
   // The card may be two pictures behind, not more.
   const w0=performance.now();
   while(fences.length>1){const f=fences[0];gl.flush();while(gl.clientWaitSync(f,0,0)===gl.TIMEOUT_EXPIRED)await nap(w0);gl.deleteSync(f);fences.shift();}
   const wait=performance.now()-w0;
   const t=performance.now();
   self.farmIdle=idle;
   // Film-quality motion sampling. At 720p supersample the foreground at
   // 1440p, with the same texture size limit as the normal 1440p pass.
   FINE=fine?1:0;
   const fg=fine&&h===720?2:1;
   if(H!==h||FGK!==fg)resizeAll(h*16/9,h,fg);
   DRESSONCE.far=dress?{n,L:dress.a?DRESSONCE.between(dress.a,dress.b,dress.f):dress}:null;CATSKIN.far=cat?cat.a?{n,near:.01,L:cat.a.length===cat.b.length?cat.a.map((a,i)=>DRESSONCE.mix(a,cat.b[i],cat.f)):[]}:{n,L:cat}:null;
   if(orbit?.live){
    try{orbitTransform=orbitLive(n,orbit.x,orbit.y);orbitMoving=1;orbitCircle=orbit.circle||0;drawFlight(n)}finally{orbitTransform=null;orbitMoving=orbitCircle=0}
   }else if(orbit){
    try{
     if(pivotFrame!==n){
      orbitProbe={};drawFlight(n);pivot=orbitProbe.pivot?orbitProbe:ORBITAHEAD(n);pivotFrame=n;orbitProbe=null;
     }
     if(pivot){
      orbitTransform=orbitClear(n,pivot,pausedView(n,pivot,orbit.x,orbit.y),orbit.x,orbit.y);
     }
     drawFlight(n);
    }finally{orbitProbe=orbitTransform=null}
   }else drawFlight(n);
   let outline=null;if(idle&&orbit&&sil!==false)try{outline=silhouette()}catch(e){sil=false;console.warn(e)}   // without it only the glow is missing
   fences.push(gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0));
   const cpu=performance.now()-t;
   if(gl.isContextLost())throw Error('Graphics context lost');
   const image=cv.transferToImageBitmap?cv.transferToImageBitmap():await createImageBitmap(cv);
   emit({image,n,h,fine,idle,seq,v,cpu,wait,orbit,outline},outline?[image,outline.buffer]:[image]);
  }catch(e){emit({error:String(e.stack||e).slice(0,700)})}
 };
 // One after the other, also when two pictures have been asked for.
 return m=>{if(m.kind==='pace'){rest=m.rest;return}return line=line.then(()=>work(m))};
}
