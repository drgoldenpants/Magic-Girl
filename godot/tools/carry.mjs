// What one picture needs from those before it. keep: steps that make something later pictures still use (they are done even where the picture itself is left out).
// cuts: pictures after which another world begins: nothing is mixed between them and the next one.
export function carry(S,eyes){const tx=new Map(S.tex.map(t=>[t.id,t])),last=new Map(),keep={},names=[];
 S.pics.forEach((o,i)=>{const w=new Map(),nms=new Set(),read=t=>{if(w.has(t)||!tx.get(t)?.rt&&tx.get(t)?.f!=='depth')return;const b=last.get(t);if(b&&b.i<i-1)for(const k of b.at)(keep[b.i]||=new Set()).add(k);},write=(t,k)=>{if(t==null)return;if(!w.has(t))w.set(t,[]);w.get(t).push(k);};
  for(let k=0;k<o.length;k+=4){const q=S.ops[o[k]],n=k/4;
   if(q.k==='draw'||q.k==='feed'){if(q.k==='draw'&&!o[k+2])continue;nms.add(S.progs[q.p].nm);for(const v of Object.values(q.tx||{}))if(v)read(v[0]);if(q.fb){if(q.m&0x4000)for(const c of q.fb.c)if(c)write(c[0],n);if(q.m&0x100&&q.fb.d)write(q.fb.d[0],n);}}
   else if(q.k==='clear'){if(q.m&0x4000)for(const c of q.fb.c)if(c)write(c[0],n);if(q.m&0x100&&q.fb.d)write(q.fb.d[0],n);}
   else if(q.k==='blit'){if(q.from)read(q.from[0]);if(q.fd)read(q.fd[0]);for(const c of q.fb.c)if(c)write(c[0],n);if(q.fb.d)write(q.fb.d[0],n);}
   else if(q.k==='copy'){read(q.from[0]);write(q.to,n);}else if(q.k==='mip')write(q.t,n);}
  for(const[t,at]of w)last.set(t,{i,at});names.push(nms);});
 // a step that is kept needs what it reads itself: the steps of the same picture that made that, and so on
 for(const[i,set]of Object.entries(keep)){const o=S.pics[i],made=new Map(),from=[],add=(m,x)=>m?.length&&from[x].push(...m);for(let k=0;k<o.length;k+=4){const q=S.ops[o[k]],n=k/4,W=t=>{if(t==null)return;if(!made.has(t))made.set(t,[]);made.get(t).push(n);};from[n]=[];
   if(q.k==='draw'||q.k==='feed'){if(q.k==='draw'&&!o[k+2])continue;for(const v of Object.values(q.tx||{}))if(v)add(made.get(v[0]),n);for(const a of q.at||[])if(a[1]!==-1)add(made.get('b'+a[1]),n);if(q.out)W('b'+q.out[0]);if(q.fb)for(const c of[...q.fb.c,q.fb.d])if(c){add(made.get(c[0]),n);W(c[0]);}}
   else if(q.k==='clear'){if(q.m&0x4000)for(const c of q.fb.c)if(c)W(c[0]);if(q.m&0x100&&q.fb.d)W(q.fb.d[0]);}
   else if(q.k==='blit'){if(q.from)add(made.get(q.from[0]),n);if(q.fd)add(made.get(q.fd[0]),n);if(q.m&0x4000)for(const c of q.fb.c)if(c)W(c[0]);if(q.m&0x100&&q.fb.d)W(q.fb.d[0]);}
   else if(q.k==='copy'){add(made.get(q.from[0]),n);W(q.to);}else if(q.k==='mip'){add(made.get(q.t),n);W(q.t);}}
  const todo=[...set];while(todo.length)for(const k of from[todo.pop()]||[])if(!set.has(k)){set.add(k);todo.push(k);}}
 S.keep=Object.fromEntries(Object.entries(keep).map(([i,s])=>[i,[...s].sort((a,b)=>a-b)]));
 const cuts=new Set();for(let i=0;i+1<names.length;i++){const a=names[i],b=names[i+1];let c=0;for(const x of a)if(b.has(x))c++;if(c/(a.size+b.size-c)<.62)cuts.add(i);}
 // the eye is somewhere else from one picture to the next
 const far=eyes.map((e,i)=>{const f=eyes[i+1];if(!f)return 0;const d=[];for(const[k,a]of e){const b=f.get(k);if(b)d.push(Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]));}d.sort((a,b)=>a-b);return d.length?d[d.length>>1]:0;});
 if(process.env.SHOW)console.log('eye moves',far.map(x=>+x.toFixed(3)).join(' '));
 far.forEach((d,i)=>{if(i+1<far.length-1&&d>5*Math.max(far[i-1]??0,far[i+1],.05))cuts.add(i);});
 S.cuts=[...cuts].sort((a,b)=>a-b);return S;}
// pictures drawn into whose old content is really used: what was in them when the recording began has to be kept (of all others it is painted over first)
export function fromBefore(L){const need=new Set(),had=new Set();
 for(const p of L.pics){const w=new Set(),read=t=>{if(!w.has(t)&&!had.has(t))need.add(t);};
  for(const[id,,cnt]of p.ops){const q=L.ops[id];
   if(q.k==='draw'){if(!cnt)continue;for(const v of Object.values(q.tx||{}))if(v)read(v[0]);const all=cnt===3&&!q.st.b&&!q.sc&&q.st.m==='1111'&&!q.st.z&&q.fb.c.every(c=>{const t=c&&L.tex.find(t=>t&&t.id===c[0]);return!t||q.vp[0]===0&&q.vp[1]===0&&q.vp[2]>=t.w>>c[1]&&q.vp[3]>=t.h>>c[1];});for(const c of[...q.fb.c,q.fb.d])if(c){if(!w.has(c[0])&&!(all&&c!==q.fb.d))read(c[0]);w.add(c[0]);}}
   else if(q.k==='feed')for(const v of Object.values(q.tx||{})){if(v)read(v[0]);}
   else if(q.k==='clear'){if(q.sc)for(const c of[...q.fb.c,q.fb.d])if(c)read(c[0]);if(q.m&0x4000)for(const c of q.fb.c)if(c)w.add(c[0]);if(q.m&0x100&&q.fb.d)w.add(q.fb.d[0]);}
   else if(q.k==='blit'){if(q.from)read(q.from[0]);if(q.fd)read(q.fd[0]);if(q.m&0x4000)for(const c of q.fb.c)if(c)w.add(c[0]);if(q.m&0x100&&q.fb.d)w.add(q.fb.d[0]);}
   else if(q.k==='copy'){read(q.from[0]);read(q.to);w.add(q.to);}else if(q.k==='mip')read(q.t);}
  for(const t of w)had.add(t);}
 return need;}
