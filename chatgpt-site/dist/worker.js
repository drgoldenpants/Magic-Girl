const ASSETS={};
self.window=self;
self.document={createElement(tag){if(tag!=='canvas')throw Error(tag);return new OffscreenCanvas(1,1)}};
importScripts('scene.js','render.js');
const renderLive=flightRenderer((msg,items)=>self.postMessage(msg,items));
self.onmessage=e=>renderLive(e.data);
