const ASSETS={};
self.window=self;
self.document={createElement(tag){if(tag!=='canvas')throw Error(tag);return new OffscreenCanvas(1,1)}};
importScripts('orbit.js','scene.js','render.js');
const renderLive=flightRenderer((msg,items)=>self.postMessage(msg,items));
// Compute the exact same coast geometry once for the two adjacent worlds.
// The mesh stays in GPU-independent typed arrays until a renderer uploads it.
self.onmessage=async({data})=>{
 if(data.kind!=='terrain')return renderLive(data);
 try{
  if(data.geo)ASSETS['D_geo.bin.gz']=data.geo;else importScripts('data/00.js');
  for(const k of Object.keys(ASSETS))if(k!=='D_geo.bin.gz')delete ASSETS[k];
  await loadAssets();
  const G=SCENES.D.G0=cliffGeo();scaleCliffBlock(G);
  const mesh=CLIFFB.mesh(),{first,last,end,shore}=FARC;
  self.postMessage({mesh,first,last,end,shore},[mesh.V.buffer,mesh.N.buffer,mesh.A.buffer,mesh.I.buffer]);
 }catch(e){self.postMessage({error:String(e.stack||e).slice(0,300)})}
};
