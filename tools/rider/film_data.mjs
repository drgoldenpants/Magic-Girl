// node film_data.mjs [shots] : the simulated dress, hair locks and bow of whole shots without any reduction, for drawing the film -> film_data/rider_<shot>.js (not part of the page, not committed)
// Needs cache/sim_<shot>.f32 (simshots.mjs) and assets/rider_dress.bm.gz + cache/dress_order.i32 (compress.py). The page reads these files in riderFilm() (src/27_rider.js); without them it draws the compact copy in assets/. A shot simulated on the coarse mesh is stored as it is, the page then refines it.
// Positions in steps of .1 mm; points of the coarse mesh as change since the frame before, the halves between them as distance from the middle of their edge.
import fs from'fs';import path from'path';import zlib from'zlib';import{HERE,ROOT,CACHE}from'./dressup.mjs';
const OUT=path.join(ROOT,'film_data'),Q=1e-4,shots=process.argv[2]?process.argv[2].split(','):fs.readdirSync(CACHE).filter(f=>/^sim_[A-Z]\d?\.f32$/.test(f)).map(f=>f.slice(4,-4)).sort();
fs.mkdirSync(OUT,{recursive:true});fs.writeFileSync(path.join(OUT,'.gitignore'),'*\n');
// bytes as text, the same way as tools/build.mjs
const CH=Array.from({length:94},(_,i)=>String.fromCharCode(33+i)).filter(c=>!'"\\<'.includes(c)).join('');
const packText=b=>{const out=Buffer.alloc(Math.ceil(b.length*8/13)*2);let v=0,m=0,o=0;const put=x=>{out[o++]=CH.charCodeAt(x%91);out[o++]=CH.charCodeAt(x/91|0);};for(const x of b){v|=x<<m;m+=8;if(m>=13){put(v&8191);v>>=13;m-=13;}}if(m)put(v);return b.length+':'+out.toString('latin1',0,o);};
// numbers of the halves: in the page (order of the triangles in rider_dress.bm) and in the solver (order of dress_c.bin, see refine() in parts_dress.py)
const j=JSON.parse(fs.readFileSync(CACHE+'/dress.json')),nc=j.nc,cb=fs.readFileSync(CACHE+'/dress_c.bin'),tc=new Int32Array(cb.buffer.slice(cb.byteOffset+12*nc,cb.byteOffset+12*nc+12*j.tc));
const halves=(idx,n)=>{const m=new Map(),pa=[];for(let i=0;i<idx.length;i+=3)for(let k=0;k<3;k++){const a=idx[i+k],b=idx[i+(k+1)%3],q=a<b?a*n+b:b*n+a;if(!m.has(q)){m.set(q,pa.length);pa.push([a,b]);}}return{m,pa};};
const bm=zlib.gunzipSync(fs.readFileSync(path.join(ROOT,'assets/rider_dress.bm.gz'))),hl=bm.readUInt32LE(4),hd=JSON.parse(bm.subarray(8,8+hl)),ip=bm.length-Math.ceil(hd.m*2/4)*4,ibuf=bm.subarray(bm.length-hd.m*2);
if(hd.n!==nc||hd.n>65535)throw new Error('rider_dress.bm.gz belongs to another mesh: run compress.py first');
const idx=new Uint16Array(ibuf.buffer.slice(ibuf.byteOffset,ibuf.byteOffset+hd.m*2)),ob=fs.readFileSync(CACHE+'/dress_order.i32'),order=new Int32Array(ob.buffer.slice(ob.byteOffset,ob.byteOffset+ob.length)),S=halves(tc,nc),P=halves(idx,nc);
if(S.pa.length!==P.pa.length||nc+S.pa.length!==j.n)throw new Error('the page and the solver do not halve the same edges');
const map=new Int32Array(j.n);map.set(order);P.pa.forEach(([a,b],k)=>{const x=order[a],y=order[b],q=S.m.get(x<y?x*nc+y:y*nc+x);if(q===undefined)throw new Error('edge without a half');map[nc+k]=nc+q;});
for(const s of shots){const m=JSON.parse(fs.readFileSync(CACHE+`/sim_${s}.json`)),rec=m.nd+m.ng+m.nb;if(m.nd!==3*j.n&&m.nd!==3*nc){console.log(s,'was simulated with another mesh, left out');continue;}
 const raw=fs.readFileSync(CACHE+`/sim_${s}.f32`),X=new Float32Array(raw.buffer,raw.byteOffset,raw.length>>2),n=m.n,nv=m.nd/3,ne=nv-nc,no=(m.ng+m.nb)/3,q=(f,k)=>Math.round(X[f*rec+k]/Q);
 const blocks=[[3*nc*n],[3*ne*n],[3*no*n]].map(([l])=>new Int16Array(l)),cur=new Int32Array(3*nv),old=new Int32Array(3*nv),oo=new Int32Array(3*no);let worst=0;
 for(let f=0;f<n;f++){for(let i=0;i<nv;i++)for(let c=0;c<3;c++)cur[3*i+c]=q(f,3*map[i]+c);
  for(let c=0;c<3;c++){let p=(f*3+c)*nc,a=0;for(let i=0;i<nc;i++){const d=cur[3*i+c]-old[3*i+c];blocks[0][p++]=d-a;a=d;worst=Math.max(worst,Math.abs(d));}
   p=(f*3+c)*ne;for(let e=0;e<ne;e++){const[a,b]=P.pa[e];blocks[1][p++]=cur[3*(nc+e)+c]-(cur[3*a+c]+cur[3*b+c]>>1);}
   p=(f*3+c)*no;for(let i=0;i<no;i++){const v=q(f,m.nd+3*i+c);blocks[2][p++]=v-oo[3*i+c];oo[3*i+c]=v;}}
  old.set(cur);}
 if(worst>32000)throw new Error('step too large');
 const planes=blocks.map(b=>{const l=b.length,o=Buffer.alloc(2*l);for(let i=0;i<l;i++){o[i]=b[i]&255;o[l+i]=b[i]>>8;}return o;}),h=Buffer.from(JSON.stringify({shot:s,f0:m.f0,n,nc,nv,ng:m.ng/3,nb:m.nb/3,q:Q})),pre=Buffer.alloc(4);pre.writeUInt32LE(h.length);
 const gz=zlib.gzipSync(Buffer.concat([pre,h,...planes]),{level:6}),file=path.join(OUT,`rider_${s}.js`);fs.writeFileSync(file,`(globalThis.RIDERFILM||={})["${s}"]="${packText(gz)}";\n`);console.log(s,n,'frames',(fs.statSync(file).size/1048576).toFixed(1)+' MB');}
