// Cameras, scales, haze and measured wood of the three rooms of the night forest as numbers, for tools/bake_forest_mass.py: node tools/dump_forest.cjs <out.json>
const fs=require('fs'),path=require('path'),vm=require('vm'),zlib=require('zlib'),root=path.join(__dirname,'..');
const seen=new Map(),gl=new Proxy({canvas:{}},{get(t,k){if(/^[A-Z0-9_]+$/.test(k)){if(!seen.has(k))seen.set(k,seen.size+1);return seen.get(k);}return()=>/^(create|get)/.test(k)?{}:0;}});
const ctx=vm.createContext({console,Math,TextDecoder,atob,window:{},performance,Map,WeakRef,setTimeout,document:{createElement:()=>({getContext:()=>null})},GL:gl});
const files=fs.readdirSync(path.join(root,'src')).filter(f=>f.endsWith('.js')&&!/^(50|65|70)/.test(f)).sort();
vm.runInContext(files.map(f=>fs.readFileSync(path.join(root,'src',f),'utf8')).join('\n')+';gl=globalThis.GL;globalThis.X={ASSET,SCENES,TRACKS,FLK,forestFog,forestScale,forestRoom};',ctx);
const X=ctx.X;for(const f of fs.readdirSync(path.join(root,'assets')))if(/^l_.*gz$/.test(f)){const b=zlib.gunzipSync(fs.readFileSync(path.join(root,'assets',f)));X.ASSET[f.slice(0,-3)]=b.buffer.slice(b.byteOffset,b.byteOffset+b.length);}
const out=[0,1,2].map(i=>{const T=X.TRACKS.land.L[i],r={cams:[],fog:[...X.forestFog(T)],F:X.FLK[i],pos:T.pos},v=new DataView(X.ASSET['l_h'+(i+1)+'.bin']),sc=X.forestScale(T);
 for(let f=T.a;f<=T.b;f++){const c=X.SCENES.L.shot(i,f);r.cams.push([f,...c.vp,...c.pos,c.ks]);}
 r.sc={a:sc.a,h:sc.h,V:[...sc.V],K:[...sc.K]};r.hd=[0,4,8].map(k=>v.getUint32(k,true)).concat([12,16,20,24].map(k=>v.getFloat32(k,true)));
 // every trunk where it stands while the camera is closest: x, y, z, radius, distance in metres
 const W=X.forestRoom(i,false),wd=W.wd,F=W.F,O=r.cams.map(c=>wd.at(c[0],new Float32Array(wd.nc*4)));
 r.wood=wd.T.map(t=>t.p.map((p,j)=>{let b=1e9,q=null;O.forEach((o,k)=>{const E=W.path[k],a=(t.c+j)*4,s=p.map((v,m)=>v+o[a+m]),d=Math.hypot(s[0]-E[0],s[1]-E[1],s[2]-E[2])*E[3];if(d<b){b=d;q=s;}});return[...q,b];}));
 r.floor={nx:F.nx,nz:F.nz,s:F.s,x0:F.x0,z0:F.z0,h:[...F.h].map(v=>+v.toFixed(3))};return r;});
fs.writeFileSync(process.argv[2],JSON.stringify(out));
