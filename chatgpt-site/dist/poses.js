// Her poses. A helper works out her dress for the pictures it is given and needs nothing of the world for it: how she sits, where the eye is and how the broom lies has been written down once
// for every picture of the film (poses-data.js, made with tools/poses: grab.cjs, pack.py). If scene.js moves her, the camera or the broom, they have to be written down again; until then nothing
// goes wrong: the renderer compares and works out for itself what does not fit (DRESSONCE.near, scene.js).
const POSES={
 async open(){
  const z=Uint8Array.from(atob(self.POSEDATA),c=>c.charCodeAt(0));self.POSEDATA=null;
  const b=new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()),n=new DataView(b.buffer).getUint32(0,true);
  this.h=JSON.parse(new TextDecoder().decode(b.subarray(4,4+n)));this.b=b.subarray(4+n);this.at=new Map();
  this.h.runs.forEach((r,k)=>{for(let i=0;i<r[2];i++){const q=r[0]+i;(this.at.get(q)||this.at.set(q,[]).get(q)).push([k,i])}});
 },
 // a stretch of pictures: numbers in columns, each kept as its distance from the straight line through the two before it
 run(k){
  const c=this.kept||=new Map();let v=c.get(k);if(v)return v;
  const[,,rows,,cols,at]=this.h.runs[k],b=this.b,u=1/this.h.u;v=new Float64Array(rows*cols);let o=at;
  for(let c=0;c<cols;c++){let a=0,p=0;for(let i=0;i<rows;i++){let x=0,m=1,y;do{y=b[o++];x+=(y&127)*m;m*=128}while(y>127);const q=(x%2?-(x+1)/2:x/2)+(i>1?2*p-a:p);v[i*cols+c]=q*u;a=p;p=q}}
  if(c.size>5)c.delete(c.keys().next().value);c.set(k,v);return v;
 },
 of(n){return(this.at.get(n)||[]).map(([k,i])=>{const r=this.h.runs[k],v=this.run(k);let o=i*r[4];const fill=t=>typeof t==='number'?v[o++]:Array.isArray(t)?t.map(fill):t&&typeof t==='object'?Object.fromEntries(Object.entries(t).map(([k,x])=>[k,fill(x)])):t;return fill(this.h.shapes[r[3]])})},
 // from here on this program draws no scenes any more: a picture is her dress and nothing else
 alone(){
  const done={},update=Dress.prototype.update;
  paintPicture=(t,draw)=>draw(t);GIRLFACE.skin=()=>{};journeyScene=k=>{throw Error('A pose asks for scene '+k)};
  Dress.prototype.update=function(...a){update.apply(this,a);throw done};
  RIDEFEEL.at=n=>{for(const[q,r]of this.now.R)if(Math.abs(q-n)<1e-5)return r;throw Error('No feeling of the ride for '+n)};
  SKIM.pose=it=>{Object.assign(it,this.now.skim)};
  drawJourneyOnce=()=>{for(const e of this.list){
   this.now=e;JNOW=e.now;JOURNEY=e.J;JX=e.X?{}:null;LAY.now=e.L;SWING=e.SW;EYEBACK.v=e.s;STRAWLIFE.now=e.sl;SCENES.F.cloth(e.race||{});let it=e.it;
   // start and landing have cloth of their own, which is made together with her; with the wind before the click (IDLE) she is not where the film has her
   if(e.mk){const x=(e.mk.k==='CITY'?CITY.rider:SCENES[e.mk.k]).item(...e.mk.a);it=IDLE.on?x:Object.assign(x,it)}else if(it.sleeveUp)it.clothx=CITY.sleeveOf(it.sleeveUp);
   try{riderUpdate(it)}catch(x){if(x!==done)throw x}
  }};
 },
 // the skin of the cat in the dark, for the end of the film
 cat(n){return this.of(n).filter(e=>e.cat).map(e=>CATSKIN.make(e.cat))},
 dress(n){
  const one=n=>{this.list=this.of(n).filter(e=>!e.cat);if(!this.list.length)return[];drawFlight(n);this.last=n;return DRESSONCE.give()};
  // how the cloth moves is told from one of the three pictures before
  if(!(this.last<n&&this.last>=n-3)&&n>0)one(n-1);
  return one(n);
 }
};
