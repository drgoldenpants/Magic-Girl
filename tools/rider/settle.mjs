// node settle.mjs job.json : lets one piece of cloth come to rest over a collider (used for the bag, socks, boots shaft and bow)
import fs from'fs';import{Cloth,Grid}from'./cloth.mjs';import{makeWind}from'./dressup.mjs';
const j=JSON.parse(fs.readFileSync(process.argv[2])),f=(n,T)=>{const b=fs.readFileSync(j.dir+'/'+n);return new T(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));};
const pos=f('pos.bin',Float32Array),tri=f('tri.bin',Int32Array),rest=f('rest.bin',Float32Array),C=new Cloth({pos,tri,restPos:rest,...j.cloth});
const I=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],pin=f('pin.bin',Float32Array);for(let k=0;k<pin.length;k+=5)C.attach(pin[k],0,[pin[k+1],pin[k+2],pin[k+3]],pin[k+4]);
const cols=[];if(j.grid){const G=Object.create(Grid.prototype);G.lo=j.grid.lo;G.h=j.grid.h;G.N=j.grid.N;G.a=f('grid.bin',Float32Array);cols.push({type:'grid',frame:0,grid:G,mu:j.mu??.4});}
const env={g:j.g||[0,-9.8,0],cd:1,ct:.05,t:0,press:j.press||0,cols,frames:[[I,I]],selfT:j.selfT},W=makeWind(j.seed||1),w=W(j.wind||[0,0,0],j.turb??.4);env.wind=w;const N=j.frames||60,t0=Date.now();
for(let k=0;k<N;k++){if(j.ramp)env.press=(j.press||0)*Math.min(1,k/(N*j.ramp));if(k>N*.8){C.damp=6;env.wind=(x,y,z,t,o)=>{w(x,y,z,.8*N/30,o);};}C.step(env,j.sub||20);}
console.log(j.name||'settle',pos.length/3,JSON.stringify(C.stats()),Date.now()-t0+' ms');fs.writeFileSync(j.dir+'/out.bin',Buffer.from(Float32Array.from(C.x).buffer));
