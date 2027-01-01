// One version of the film for ab.js: draws the picture it is asked for and waits until the card is done
const ASSETS={};self.window=self;self.document={createElement(){return new OffscreenCanvas(1,1)}};
importScripts('../scene.js');const px=new Uint8Array(4),full=()=>{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)};
self.onmessage=async e=>{const m=e.data;try{
 if(m.files){importScripts(...m.files);delete ASSETS['flight.mp3'];await loadAssets();const cv=new OffscreenCanvas(768,432);boot(cv,{q:.8,fg:1,sm:1024,keep:false});CITY.probeWidth=768;resizeAll(Math.round(m.h*16/9),m.h,1);const x=gl.getExtension('WEBGL_debug_renderer_info');return postMessage({card:x?gl.getParameter(x.UNMASKED_RENDERER_WEBGL):'?'})}
 if(m.warm){for(let k=m.warm;k--;){drawFlight(m.n-k);full()}return postMessage({})}
 if(m.time){const t=performance.now();drawFlight(m.n);const u=performance.now();full();return postMessage({cpu:u-t,all:performance.now()-t})}
 if(m.shot){drawFlight(m.n-1);drawFlight(m.n);gl.bindFramebuffer(gl.FRAMEBUFFER,null);const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,a=new Uint8Array(w*h*4),b=new Uint8ClampedArray(w*h*4);gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,a);for(let y=0;y<h;y++)b.set(a.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);for(let i=3;i<b.length;i+=4)b[i]=255;return postMessage({px:b,w,h},[b.buffer])}
}catch(x){postMessage({error:String(x.stack||x).slice(0,500)})}};
