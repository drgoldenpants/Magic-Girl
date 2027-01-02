// Simpler versions of a mesh for things far away: only the list of triangles changes, the points stay as they are.
// Points that lie in the same small cell, face the same way and are of the same stuff become one. Long thin triangles (masts, railings) stay whole.
// P: [x,y,z] of every point, N: normals or null, K: a word that must be the same for two points to become one (or null), I: triangles, cell: how far a point may move
export function simpler(P,N,K,I,cell){const at=new Map(),to=new Int32Array(P.length/3).fill(-1),f=1/cell,out=[];
 const rep=i=>{if(to[i]>=0)return to[i];let n=0;if(N){const x=N[i*3],y=N[i*3+1],z=N[i*3+2],l=Math.hypot(x,y,z)||1;n=(Math.round(x/l*1.4)+2)*25+(Math.round(y/l*1.4)+2)*5+Math.round(z/l*1.4)+2;}
  const k=Math.floor(P[i*3]*f)+','+Math.floor(P[i*3+1]*f)+','+Math.floor(P[i*3+2]*f)+','+n+','+(K?K[i]:0);let r=at.get(k);if(r===undefined){r=i;at.set(k,i);}return to[i]=r;};
 const d=(a,b)=>Math.hypot(P[a*3]-P[b*3],P[a*3+1]-P[b*3+1],P[a*3+2]-P[b*3+2]),seen=new Set();
 for(let t=0;t<I.length;t+=3){const a=I[t],b=I[t+1],c=I[t+2],A=rep(a),B=rep(b),C=rep(c);if(A===B||B===C||A===C){if(Math.max(d(a,b),d(b,c),d(a,c))>cell*2.5)out.push(a,b,c);continue;}
  const s=Math.min(A,B,C)+'.'+Math.max(A,B,C)+'.'+(A+B+C);if(seen.has(s))continue;seen.add(s);out.push(A,B,C);}
 return Uint32Array.from(out);}
// grass: the blade is a strip of rows (t from 0 to 1): keep only so many of them
export function rows(B,I,keep){const T=[...new Set(B.filter((_,i)=>i%2===1))].sort((a,b)=>a-b),use=Array.from({length:keep},(_,i)=>T[Math.round(i*(T.length-1)/(keep-1))]),key=new Map(),near=t=>use.reduce((b,x)=>Math.abs(x-t)<Math.abs(b-t)?x:b);for(let i=0;i<B.length/2;i++){const k=B[i*2]+','+B[i*2+1];if(!key.has(k))key.set(k,i);}
 const top=T[T.length-1],rep=i=>key.get(B[i*2]+','+near(B[i*2+1]))??key.get(B[i*2]+','+top)??(near(B[i*2+1])===top?[...key].find(([k])=>k.endsWith(','+top))[1]:i),out=[];for(let t=0;t<I.length;t+=3){const a=rep(I[t]),b=rep(I[t+1]),c=rep(I[t+2]);if(a!==b&&b!==c&&a!==c)out.push(a,b,c);}return Uint32Array.from(out);}
// what stands far off is drawn from a simpler list of triangles. Each painter: place of a copy, its size
const KIN={charb1:['iA','iB',0],cfleet:['iA','iB',0],gflower:['iP','iP',3],zflower:['iP','iP',3],ecov:['iP','iP',3],hed:['iP','iP',3],gblade:['iP','iP',3,1],zblade:['iP','iP',3,1]},LEVELS=[200,120,70,40,24,14,8];
// pics: {n, ops: [[step, slot, count, copies]..]}, look: per picture {place of the step: [count, copies] for 18 directions}, hide: per picture a word for every step
export function far({pics,look,hide,ops,progs,uni,list,floats,bufs,get,store,tol}){const made=new Map(),mesh=new Map(),balls=new Map(),vars=new Map(),stat={was:0,is:0};let nth=0;
 const had=new Map(),f32=q=>{if(!had.has(q[0])){const b=get(q);had.set(q[0],new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+(b.length&~3))));}return had.get(q[0]);};
 const points=(o,cnt)=>{const a=Object.fromEntries(o.at.map(x=>[x[0],x])),p=a.aP||a.aB,k=JSON.stringify([p,a.aN,a.aM,o.ix,o.off,cnt]);if(mesh.has(k))return mesh.get(k);let m=null;const st=x=>x&&x[1]!==-1&&bufs[x[1]]?.still&&x[3]===0x1406?x:null,q=st(p);
  if(q&&(!o.ix||bufs[o.ix[0]]?.still)){const v=f32(bufs[q[1]].still),s=q[5]/4,o0=q[6]/4,N=Math.floor((v.length-o0-q[2])/s)+1,grass=!a.aP,w=grass?2:3,P=new Float32Array(N*w),qn=st(a.aN),qm=st(a.aM);for(let i=0;i<N;i++)for(let j=0;j<w;j++)P[i*w+j]=v[i*s+o0+j];
   const pick=(x,c)=>{if(!x)return null;const v=f32(bufs[x[1]].still),s=x[5]/4,o=x[6]/4,r=new Float32Array(N*c);for(let i=0;i<N;i++)for(let j=0;j<c;j++)r[i*c+j]=v[i*s+o+j];return r;};
   let I;if(o.ix){const b=get(bufs[o.ix[0]].still),z=o.ix[1]===0x1403?2:4;I=Uint32Array.from({length:cnt},(_,i)=>z===2?b.readUInt16LE(o.off+i*2):b.readUInt32LE(o.off+i*4));}else{// every point once
    const B=o.at.filter(x=>x[1]!==-1&&!x[7]);if(B.every(x=>st(x)))I=shared(B.map(x=>[f32(bufs[x[1]].still),x[5]/4,x[6]/4+o.off*x[5]/4,x[2]]),cnt).I.map(i=>i+o.off);else I=null;}
   if(I){let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];if(!grass)for(const i of I)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],P[i*3+j]);hi[j]=Math.max(hi[j],P[i*3+j]);}m={P,N:pick(qn,3),K:pick(qm,1),I,grass,size:grass?1:Math.max(...hi.map((x,j)=>x-lo[j])),lv:[]};}}
  mesh.set(k,m);return m;};
 const level=(m,px)=>{if(m.grass)return px>70?0:px>28?1:px>11?2:3;const q=m.size*px/tol;let l=0;while(l<LEVELS.length&&q<LEVELS[l])l++;return l;}; // how many cells of a tolerated size go over it
 const tris=(m,l)=>{if(!l)return m.lv[0]||=m.I;if(m.lv[l])return m.lv[l];const was=tris(m,l-1);let t=m.grass?rows(m.P,m.I,[0,4,3,2][l]):simpler(m.P,null,m.K,m.I,m.size/LEVELS[l-1]);if(t.length>was.length*.85&&!m.grass)t=was;return m.lv[l]=t;};
 const index=(m,l)=>{const t=tris(m,l);let n=made.get(t);if(!n){n='L'+nth++;made.set(t,n);bufs[n]={still:store(t)};}return[n,t.length];};
 const other=(o,change,k)=>{let id=vars.get(k);if(id===undefined){id=ops.length;ops.push({...o,...change});vars.set(k,id);}return id;};
 pics.forEach((p,pi)=>{const out=[],h=[],lk={},L0=look?.[pi];p.ops.forEach((e,i)=>{const[op,slot,cnt,inst]=e,o=ops[op],P=o.p===undefined?null:progs[o.p],keep=()=>{if(L0?.[i])lk[out.length]=L0[i];out.push(e);if(hide)h.push(hide[pi][i]);},kin=o.k==='draw'&&P&&KIN[P.nm];
   if(!kin||slot<0||o.mode!==4||!cnt||cnt%3)return keep();const m=points(o,cnt);if(!m)return keep();
   const u=uni(o.p),ue=u.find(x=>x[0]==='uEye'),uv=u.find(x=>x[0]==='uVP'),val=list[slot].vals.find(v=>v[0]===p.n);if(!ue||!uv||!val)return keep();const F=floats(val[1]),eye=[0,1,2].map(j=>F[ue[3]+j]),row=Math.hypot(F[uv[3]+1],F[uv[3]+5],F[uv[3]+9]),H=o.vp[3]/2*row,px=d=>H/Math.max(d*.95-5,.5);
   const at=Object.fromEntries(o.at.map(x=>[x[0],x])),a=at[kin[0]],z=at[kin[1]];if(!a||a[1]===-1||!z||z[1]!==a[1])return keep();const b=bufs[a[1]],st=a[5],dist=(v,q)=>Math.hypot(v[q]-eye[0],v[q+1]-eye[1],v[q+2]-eye[2]),zo=(z[6]-a[6])/4+kin[2];
   if(b.still){const k=a[1]+'.'+a[6]+'.'+inst;let B=balls.get(k);if(!B){const v=f32(b.still),s=st/4,c=[0,0,0];let big=0;for(let i=0;i<inst;i++){const q=i*s+a[6]/4;for(let j=0;j<3;j++)c[j]+=v[q+j]/inst;big=Math.max(big,v[q+zo]);}let r=0;for(let i=0;i<inst;i++){const q=i*s+a[6]/4;r=Math.max(r,Math.hypot(v[q]-c[0],v[q+1]-c[1],v[q+2]-c[2]));}B={c,r,big};balls.set(k,B);}
    const l=level(m,px(Math.max(0,Math.hypot(...B.c.map((x,j)=>x-eye[j]))-B.r))*B.big),[n,c]=index(m,l);stat.was+=cnt*inst;stat.is+=c*inst;if(process.env.SHOW){const k=P.nm+' level '+l,x=stat[k]||=[0,0,0];x[0]++;x[1]+=cnt*inst/1e6;x[2]+=c*inst/1e6;}const e2=[other(o,{ix:[n,0x1405],off:0},op+n),slot,c,inst];if(L0?.[i])lk[out.length]=L0[i].map((x,j)=>j%2?x:x?c:0);out.push(e2);if(hide)h.push(hide[pi][i]);return;}
   // lists made for this picture: sorted by how far the copies are
   const own=o.at.filter(x=>x[1]!==-1&&x[7]);if(own.some(x=>x[1]!==a[1]||x[5]!==st))return keep();const lists=b.views?b.views[p.n]:b.at?.filter(q=>q[0]===p.n).map(q=>[q[1],q[2]]);if(!lists||b.views&&!L0?.[i]||b.views&&L0[i].some((x,j)=>j%2===0&&x&&x!==cnt))return keep();
   const at0=a[6]-a[6]%st,sets=lists.map((q,s)=>{if(!q)return null;const d=get(q),v=new Float32Array(d.buffer.slice(d.byteOffset,d.byteOffset+d.length)),n=b.views?L0[i][s*2+1]:inst,G={};for(let k=0;k<n;k++){const g=at0/4+k*st/4,l=level(m,px(dist(v,g+(a[6]-at0)/4))*v[g+(a[6]-at0)/4+zo]),t=index(m,l)[0];(G[t]||=[]).push(k);}return{d,G};});
   const all=new Set(sets.flatMap(s=>s?Object.keys(s.G):[]));for(const t of all){const len=bufs[t].still[1]/4,nm=(b.views?'V':'D')+slot+'.'+a[1]+'.'+t,nb=bufs[nm]||=b.views?{views:{},size:16}:{at:[],size:16},L=[];sets.forEach(s=>{const g=s?.G[t];if(!g){L.push(0,0);if(b.views)(nb.views[p.n]||=[]).push(0);return;}const r=Buffer.concat(g.map(k=>s.d.subarray(at0+k*st,at0+k*st+st)));nb.size=Math.max(nb.size,r.length);const q=store(r);if(b.views)(nb.views[p.n]||=[]).push(q);else nb.at.push([p.n,...q]);L.push(len,g.length);});
    stat.is+=L.reduce((s,x,j)=>s+(j%2?x*len:0),0)/sets.length;const id=other(o,{ix:[t,0x1405],off:0,at:o.at.map(x=>x[1]===a[1]?[x[0],nm,x[2],x[3],x[4],x[5],x[6]-at0,...x.slice(7)]:x)},op+nm);if(b.views)lk[out.length]=L;out.push([id,slot,len,b.views?inst:L[1]]);if(hide)h.push(hide[pi][i]);}
   stat.was+=cnt*(b.views?L0[i].reduce((s,x,j)=>s+(j%2?x:0),0)/18:inst);});
  p.ops=out;if(look)look[pi]=lk;if(hide)hide[pi]=Int32Array.from(h);});
 return stat;}
// the same mesh with every point listed once: nothing changes in the picture. words: all numbers of a point, one array per point buffer with its stride in words
export function shared(words,n){const at=new Map(),I=new Uint32Array(n);for(let i=0;i<n;i++){let k='';for(const[w,s,o,c]of words)for(let j=0;j<c;j++)k+=w[i*s+o+j]+',';let r=at.get(k);if(r===undefined){r=i;at.set(k,i);}I[i]=r;}return{I,points:at.size};}
