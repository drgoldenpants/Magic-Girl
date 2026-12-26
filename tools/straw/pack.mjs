// node tools/straw/pack.mjs <way.json ...> [report=file.json]: turns what tools/straw/way.cjs has written down into assets/straw_way.bin.gz, the driving forces of the straw (src/27m_straw_life.js), one row for every picture of the film
// wx wy wz: how the broom turns, radians a picture, in its own axes (x right, y up, z back)   ux uy uz: the way up, seen from the broom   kx ky: to which side her way bends, degrees a second   sx sy: how far the stream of the air comes from the side
// gas: gathering of speed (e-folds a second)   air: speed of the air, 1 = about 45 m/s
// Where the world is changed, where two worlds stand still, or a single picture lies elsewhere, there is no movement of hers: those pictures are bridged from their neighbours, and everything is evened out a little.
import{readFileSync,writeFileSync}from'node:fs';import{gzipSync}from'node:zlib';import{dirname,join}from'node:path';import{fileURLToPath}from'node:url';
const IN=process.argv.slice(2).filter(a=>!/^report=/.test(a)),REP=(process.argv.find(a=>/^report=/.test(a))||'').slice(7),R=Object.assign({},...IN.map(f=>JSON.parse(readFileSync(f))));{const K_=Object.keys(R).map(Number).sort((a,b)=>a-b);let miss=0;for(let i=1;i<K_.length;i++)for(let k=K_[i-1]+1;k<K_[i];k++,miss++)R[k]={n:R[K_[i-1]].n+k-K_[i-1],g:[]};if(miss)console.log(miss+' PICTURES ARE MISSING, bridged');}
const K=Object.keys(R).map(Number).sort((a,b)=>a-b),N=K.length,OUT=join(dirname(fileURLToPath(import.meta.url)),'../../assets/straw_way.bin.gz');if(K.some((k,i)=>k!==i))throw new Error('pictures are missing');
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((v,i)=>v-b[i]),len=a=>Math.hypot(...a),mul=(a,s)=>a.map(v=>v*s),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>mul(a,1/(len(a)||1)),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const mm=(a,b)=>{const o=Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o;};
const place=g=>{const m=g.D?mm(g.m,g.D):g.m,z=unit([m[8],m[9],m[10]]),y0=[m[4],m[5],m[6]],y=unit(sub(y0,mul(z,dot(y0,z))));return{x:cross(y,z),y,z,p:[m[12],m[13],m[14]]};};
const P=K.map(k=>{const o={};for(const g of R[k].g||[])o[g.k]={...place(g),s:g.s,c:g.c.length>14?g.c.slice(12,15):null};o._=(R[k].g||[]).at(-1)?.k;return o;}),own=(q,v)=>[dot(v,q.x),dot(v,q.y),dot(v,q.z)];
const NA=()=>new Float64Array(N).fill(NaN),wx=NA(),wy=NA(),wz=NA(),ux=NA(),uy=NA(),uz=NA(),kx=NA(),ky=NA(),sx=NA(),sy=NA(),gas=NA(),air=NA(),sp=NA();
const med=(a,i,w)=>{const l=[];for(let j=Math.max(0,i-w);j<=Math.min(N-1,i+w);j++)if(a[j]===a[j])l.push(a[j]);l.sort((x,y)=>x-y);return l.length?l[l.length>>1]:NaN;};
const V=Array(N).fill(null),tag=Array(N).fill(null),still=new Uint8Array(N);for(let i=0;i<N;i++){const q=P[i][P[i]._];if(!q)continue;[ux[i],uy[i],uz[i]]=own(q,[0,1,0]);air[i]=q.s;if(i===N-1)break;const t=P[i+1]._&&P[i][P[i+1]._]?P[i+1]._:P[i+1][P[i]._]?P[i]._:null;if(!t)continue;const a=P[i][t],b=P[i+1][t];tag[i]=t;V[i]=sub(b.p,a.p);sp[i]=len(V[i]);
 // in the storm and above the clouds the eye stands still and the world goes past: there her place says nothing about her way, only how the broom turns
 still[i]=a.c&&b.c&&len(sub(a.c,b.c))<1e-5&&air[i]>.3?1:0;
 // the farm at the end and the spell over the city have no speed of the air of their own (41_speed.js): it is what she really flies
 if(t==='Z')air[i]=Math.min(1.5,Math.max(sp[i]*.67,K[i]<5035?.35:0));else if(t[0]==='E'&&i>4600)air[i]=Math.min(1.8,Math.max(air[i],sp[i]*.45));

 const X=own(a,b.x),Y=own(a,b.y),Z=own(a,b.z);[wx[i],wy[i],wz[i]]=[(Y[2]-Z[1])/2,(Z[0]-X[2])/2,(X[1]-Y[0])/2];}
air[N-1]=air[N-2];let bad=0;for(let i=0;i<N;i++){const m=med(sp,i,12);if(!(sp[i]===sp[i])||air[i]>.15&&(sp[i]<.35*m||sp[i]>2.6*m)){V[i]=null;sp[i]=NaN;bad++;}}
for(const w of[wx,wy,wz]){const c=w.slice();for(let i=0;i<N;i++){const m=med(c,i,4);if(!(V[i])&&air[i]>.15||Math.abs(c[i]-m)>.012+2.5*Math.abs(m))w[i]=NaN;}}
for(let i=1;i<N-1;i++){const a=V[i-1],b=V[i];if(!a||!b||tag[i-1]!==tag[i])continue;if(still[i]){kx[i]=-wy[i]*30*180/Math.PI*1.4;ky[i]=wx[i]*30*180/Math.PI*1.4;sx[i]=sy[i]=0;gas[i]=cl((air[i+1]-air[i-1])*15/air[i],-4,4);continue;}
 const q=P[i][tag[i]],la=len(a),lb=len(b),e=ss(.04,.3,air[i])*ss(.03,.16,len(a));if(la<1e-6||lb<1e-6){kx[i]=ky[i]=sx[i]=sy[i]=gas[i]=0;continue;}const da=mul(a,1/la),db=mul(b,1/lb),k=own(q,mul(sub(db,da),30*180/Math.PI)),w=own(q,mul(db,-1));kx[i]=cl(k[0],-160,160)*e;ky[i]=cl(k[1],-160,160)*e;sx[i]=w[0]*e;sy[i]=w[1]*e;gas[i]=cl(Math.log(lb/la)*30,-4,4)*ss(0,.12,air[i])*ss(.01,.08,len(a));}
// bridged in a straight line from neighbour to neighbour, then evened out sg pictures wide
const soft=(a,sg)=>{const f=a.slice(),o=new Float64Array(N);let p=-1;for(let i=0;i<N;i++)if(f[i]===f[i]){for(let j=p+1;j<i;j++)f[j]=p<0?f[i]:f[p]+(f[i]-f[p])*(j-p)/(i-p);p=i;}for(let j=p+1;j<N;j++)f[j]=p<0?0:f[p];
 for(let i=0;i<N;i++){let s=0,w=0;for(let j=Math.max(0,Math.floor(i-3*sg));j<=Math.min(N-1,i+3*sg);j++){const e=Math.exp(-.5*((j-i)/sg)**2);s+=e*f[j];w+=e;}o[i]=s/w;}return o;};
const cut=(a,w,min)=>{const c=a.slice();for(let i=0;i<N;i++){const l=[];for(let j=Math.max(0,i-w);j<=Math.min(N-1,i+w);j++)if(c[j]===c[j])l.push(c[j]);l.sort((x,y)=>x-y);const m=l[l.length>>1],d=l.map(v=>Math.abs(v-m)).sort((x,y)=>x-y)[l.length>>1];if(Math.abs(c[i]-m)>min+4*d)a[i]=NaN;}return a;};
cut(kx,6,12);cut(ky,6,12);cut(gas,6,.5);cut(sx,8,.04);cut(sy,8,.04);const slow=(a)=>{const f=soft(a,3),s=soft(a,45);return f.map((v,i)=>cl(v-s[i],-.5,.5));};
const ch=[['wx',soft(wx,2),2e-6],['wy',soft(wy,2),2e-6],['wz',soft(wz,2),2e-6],['ux',soft(ux,1.5),4e-5],['uy',soft(uy,1.5),4e-5],['uz',soft(uz,1.5),4e-5],['kx',soft(kx,3),.01],['ky',soft(ky,3),.01],['sx',slow(sx),2e-5],['sy',slow(sy),2e-5],['gas',soft(gas,3),2e-4],['air',soft(air,2),1e-4]];
const D=new Int16Array(N*ch.length);ch.forEach(([,a,q],c)=>{let l=0;for(let i=0;i<N;i++){const v=cl(Math.round(a[i]/q),-32000,32000);D[c*N+i]=v-l;l=v;}});
const runs=[];K.forEach(k=>{const n=R[k].n,r=runs.at(-1);if(r&&n===r[0]+r[1])r[1]++;else runs.push([n,1]);});
let head=JSON.stringify({N,ch:ch.map(c=>c[0]),q:ch.map(c=>c[2]),runs});while((4+Buffer.byteLength(head))%4)head+=' ';const h=Buffer.from(head),l=Buffer.alloc(4);l.writeUInt32LE(h.length);const z=gzipSync(Buffer.concat([l,h,Buffer.from(D.buffer)]),{level:9});writeFileSync(OUT,z);
console.log(N+' pictures, '+bad+' bridged, '+runs.length+' stretches, '+(z.length/1024).toFixed(0)+' KB');for(const[n,a]of ch){const s=Array.from(a,Math.abs).sort((x,y)=>x-y);console.log(n.padEnd(4),'median',s[N>>1].toPrecision(3),'95%',s[N*.95|0].toPrecision(3),'most',s[N-1].toPrecision(3));}
if(REP)writeFileSync(REP,JSON.stringify(Object.fromEntries(ch.map(([n,a])=>[n,Array.from(a,v=>+v.toPrecision(5))]))));
