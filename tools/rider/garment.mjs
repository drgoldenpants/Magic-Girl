// Drives the cloth solver of the dress (garment.c -> garment.wasm). Same calls as Cloth in cloth.mjs: attach, tether, step(env,sub), stats, worst.
import fs from'fs';import path from'path';import{fileURLToPath}from'url';
const HERE=path.dirname(fileURLToPath(import.meta.url));
const SLOTS='x v p f w wi nv vn vt tri ea eb el et ec ekt ekc bi bk ba bq bg ai a0 a1 ac ti ta td cap grid wave sig pr clist cn shead snext spair rest rod cvi cvp cvt lay deg spos cvc n nt ne nb na nte ncap ngrid nwave nsp nrod ncv nvis spmax neta netb tuba tubb'.split(' '),
 REALS='g0 g1 g2 om0 om1 om2 al0 al1 al2 damp vmax th mu selft cd ct rho flut visc btau u0 u1 u2 q0 q1 q2 s0 s1 s2 t0 t1 t2 tbu0 tbu1 tbs0 tbs1 rodr rodz0 rodz1 rodq0 rodq1 rodup cvu smu prk0 prk1 guard0 guard1 stmax'.split(' ');
const SI=Object.fromEntries(SLOTS.map((k,i)=>[k,i])),RI=Object.fromEntries(REALS.map((k,i)=>[k,i])),D=Float64Array,Z=Int32Array;
const SP=200000;   // most pairs of touching layers
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
const wasm=new WebAssembly.Module(fs.readFileSync(path.join(HERE,'garment.wasm')));
// damp: braking by the still air around a heavy cloth (1/s): without it the hem beats like a flag, 4 times a second
// MAT: weight kg/m2; stretch, press: threads pulled / pushed (m/N); shear: diagonals; bend: N m; btau: inner friction of the bending (s); visc: friction between neighbours (1/s)
export const MAT={rho:.32,stretch:8e-4,press:8e-3,shear:.03,bend:3e-5,btau:.0008,visc:20,damp:26,thick:.004,mu:.32,selfT:.0060,smu:.3,hemW:1.5,hemB:3,nvis:8};
export class Garment{
 // diag: for every triangle the edge that is only the diagonal of a woven square (0: 0-1, 1: 1-2, 2: 2-0, 3: none); full(i): how much wider than the drawn shape the cloth is cut at vertex i (1 = as drawn); heavy(i): weight factor
 constructor({pos,tri,diag,hem,full,heavy,order,mat={}}){const m=this.mat={...MAT,...mat},n=this.n=pos.length/3,nt=this.nt=tri.length/3,E=this.E=new WebAssembly.Instance(wasm,{}).exports;this.a={};this.len={};
  const P=pos,d=(a,b)=>Math.hypot(P[3*a]-P[3*b],P[3*a+1]-P[3*b+1],P[3*a+2]-P[3*b+2]),map=new Map();
  for(let t=0;t<nt;t++)for(let k=0;k<3;k++){const i=tri[3*t+k],j=tri[3*t+(k+1)%3],o=tri[3*t+(k+2)%3],key=Math.min(i,j)*1048576+Math.max(i,j);let e=map.get(key);if(!e)map.set(key,e={i,j,o:[],g:0});e.o.push(o);if(diag&&diag[t]===k)e.g++;}
  const width=(a,b)=>{if(!full)return 1;const f=(full[a]+full[b])/2;if(f===1)return 1;const dx=P[3*a]-P[3*b],dy=P[3*a+1]-P[3*b+1],dz=P[3*a+2]-P[3*b+2],h=(dx*dx+dz*dz)/(dx*dx+dy*dy+dz*dz+1e-12);return Math.sqrt(1+(f*f-1)*h);};   // wider only round the body, not longer
  const ed=[],bd=[];for(const e of map.values()){const l=d(e.i,e.j)*width(e.i,e.j),g=e.g>0&&e.o.length===2;ed.push([e.i,e.j,l,g?m.shear:m.stretch,g?m.shear*1.5:m.press,g?1:0]);
   if(e.o.length===2){const[c,f]=e.o;if(g)ed.push([c,f,d(c,f)*width(c,f),m.shear,m.shear*1.5,2]);
    // isometric bending of the two triangles laid flat
    const co=(p,q,r)=>{const ux=P[3*q]-P[3*p],uy=P[3*q+1]-P[3*p+1],uz=P[3*q+2]-P[3*p+2],vx=P[3*r]-P[3*p],vy=P[3*r+1]-P[3*p+1],vz=P[3*r+2]-P[3*p+2],D=ux*vx+uy*vy+uz*vz,X=Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);return[D/(X+1e-12),X/2];};
    const[c1,A0]=co(e.i,e.j,c),[c2,A1]=co(e.i,e.j,f),[c3]=co(e.j,e.i,c),[c4]=co(e.j,e.i,f),hb=hem?1+(m.hemB-1)*Math.max(hem[e.i],hem[e.j]):1;bd.push([e.i,e.j,c,f,c3+c4,c1+c2,-c1-c3,-c2-c4,(A0+A1)/(3*m.bend*hb)]);}}
  const R=rng(5),or=order||Array.from({length:n},(_,i)=>-P[3*i+1]),kE=e=>Math.min(or[e[0]],or[e[1]]);for(const l of[ed,bd]){const w=l.map(e=>[kE(e)+(R()-.5)*.022,e]);w.sort((a,b)=>a[0]-b[0]);w.forEach((q,i)=>l[i]=q[1]);}
  this.ed=ed;const ne=this.ne=ed.length,nb=this.nb=bd.length,ma=this.m=new D(n);for(let t=0;t<nt;t++){const[a,b,c]=[tri[3*t],tri[3*t+1],tri[3*t+2]],ux=P[3*b]-P[3*a],uy=P[3*b+1]-P[3*a+1],uz=P[3*b+2]-P[3*a+2],vx=P[3*c]-P[3*a],vy=P[3*c+1]-P[3*a+1],vz=P[3*c+2]-P[3*a+2],A=.5*Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);for(const i of[a,b,c])ma[i]+=m.rho*A/3*(hem?1+(m.hemW-1)*hem[i]:1)*(heavy?heavy[i]:1);}
  let mm=0;for(const q of ma)mm+=q/n;const put=(k,T,a)=>{const len=typeof a==='number'?a:a.length;this.len[k]=[T,len];const p=E.alloc(Math.max(16,len*T.BYTES_PER_ELEMENT));this.a[k]=p;this.view(k);if(typeof a!=='number')this[k].set(a);};this.put=put;
  put('x',D,P);put('v',D,3*n);put('p',D,P);put('f',D,3*n);put('w',D,ma.map(q=>1/Math.max(q,.40*mm)));put('wi',D,3*n);put('nv',D,3*n);put('vn',D,n);put('vt',D,n);put('tri',Z,tri);
  put('ea',Z,ed.map(e=>e[0]));put('eb',Z,ed.map(e=>e[1]));put('el',D,ed.map(e=>1/(e[2]*e[2])));put('et',D,ed.map(e=>e[3]));put('ec',D,ed.map(e=>e[4]));put('ekt',D,ne);put('ekc',D,ne);
  put('bi',Z,bd.flatMap(b=>b.slice(0,4)));put('bk',D,bd.flatMap(b=>b.slice(4,8)));put('ba',D,bd.map(b=>b[8]));put('bq',D,nb);put('bg',D,nb);
  const dg=new D(n);for(const e of ed){dg[e[0]]++;dg[e[1]]++;}put('deg',D,dg.map(q=>1/q));put('sig',D,n);put('pr',D,n);put('rest',D,P);put('shead',Z,(1<<15)+1);put('snext',Z,2*n);put('spos',Float32Array,6*n);put('spair',Z,2*SP);put('rod',Z,ne);put('cn',Z,64);
  this.att=[];this.cover=[];this.t=0;this.R={...Object.fromEntries(REALS.map(k=>[k,0])),damp:m.damp,vmax:14,th:m.thick,mu:m.mu,selft:m.selfT,smu:m.smu,cd:1.15,ct:.05,rho:1.2,visc:m.visc,btau:m.btau,cvu:0};this.N={n,nt,ne,nb,na:0,nte:0,ncap:0,ngrid:0,nwave:0,nsp:0,nrod:0,ncv:0,nvis:m.nvis,spmax:SP};}
 // typed array on the memory of the solver (made again when that memory has grown)
 view(k){const[T,len]=this.len[k];return this[k]=new T(this.E.memory.buffer,this.a[k],len);}
 fresh(){if(this.x.buffer!==this.E.memory.buffer||!this.x.length)for(const k in this.len)this.view(k);}
 attach(i,fr,q,c,fr2=fr,w2=0,over=0){this.att.push([i,fr,q[0],q[1],q[2],c,fr2,w2,over]);}   // fr2, w2: second frame and its share; over: list of capsules that carry the pin where they cross it
 // no free vertex may be further from its nearest firmly held vertex than the cloth between them is long
 tether(max=.02,slack=1.02){const n=this.n,A=Array.from({length:n},()=>[]);for(const e of this.ed)if(e[5]<2){A[e[0]].push(e[1],e[2]);A[e[1]].push(e[0],e[2]);}const Q=new D(n).fill(1e9),S=new Int32Array(n).fill(-1),fix=new Uint8Array(n);let q=[];for(const a of this.att)if(a[5]<max){Q[a[0]]=0;S[a[0]]=a[0];fix[a[0]]=1;q.push(a[0]);}
  while(q.length){const nx=new Set();for(const i of q)for(let k=0;k<A[i].length;k+=2){const j=A[i][k],d=Q[i]+A[i][k+1];if(d<Q[j]-1e-9){Q[j]=d;S[j]=S[i];nx.add(j);}}q=[...nx];}const T=[];for(let i=0;i<n;i++)if(!fix[i]&&S[i]>=0&&Q[i]>.02)T.push([i,S[i],Q[i]*slack]);this.put('ti',Z,T.map(t=>t[0]));this.put('ta',Z,T.map(t=>t[1]));this.put('td',D,T.map(t=>t[2]));this.N.nte=T.length;return T.length;}
 // memory for the things that change from frame to frame
 ready(ncap,grids,nwave){const na=this.att.length,A=this.att;const lay=new Z(this.n);for(const a of A)if(a[5]<.02)lay[a[0]]=1;this.put('lay',Z,lay);this.put('ai',Z,A.map(a=>a[0]));this.put('ac',D,A.map(a=>a[5]));this.put('a0',D,3*na);this.put('a1',D,3*na);this.N.na=na;this.put('cap',D,16*ncap);this.put('clist',Z,(ncap+grids.length)*this.n);this.put('wave',D,8*nwave);this.N.ncap=ncap;this.N.nwave=nwave;
  this.put('cvi',Z,this.cover);this.put('cvp',D,4*this.cover.length);this.put('cvt',D,4*this.cover.length);this.put('cvc',D,new D(this.cover.length).fill(1));this.N.ncv=this.cover.length;
  const ng=this.N.ngrid=grids.length;this.put('grid',D,33*ng);this.gr=grids;grids.forEach((g,k)=>{this.put('ga'+k,Float32Array,g.grid.a);});this.fresh();const gi=new Int32Array(this.E.memory.buffer,this.a.grid,66*ng);grids.forEach((g,k)=>{const o=33*k,q=66*k;this.grid.set(g.grid.lo,o);this.grid[o+3]=g.grid.h;gi.set(g.grid.N,q+8);gi[q+11]=0;gi[q+12]=this.a['ga'+k];this.grid[o+7]=g.mu;this.grid[o+8]=g.th;});this.isReady=true;}
 // env: g, om, al, frames [[start,end],..], caps [[a,b,ra,rb] at the start, .. at the end], wind {U0,U1 (upper body), S0,S1 (skirt), tu:[..], ts:[..], wave:[[kx,ky,kz,phase start,phase end,ax,ay,az]..]}, stick, press, pull [start,end] (0: pins where the cloth was drawn, 1: where they hold it), cover [planes at the start, at the end, compliance, factor of the compliance for every plane]
 step(env,sub=100,dt=1/30){this.fresh();const{R,N}=this,F=env.frames,na=N.na,A=this.att;
  const l=env.pull||[1,1],X=this.rest;if(!env.at)for(let k=0;k<na;k++){const a=A[k],i=3*a[0];for(let e=0;e<2;e++){const M=F[a[1]][e],Q=F[a[6]][e],w=a[7],x=X[i]+(a[2]-X[i])*l[e],y=X[i+1]+(a[3]-X[i+1])*l[e],z=X[i+2]+(a[4]-X[i+2])*l[e],o=e?this.a1:this.a0;for(let r=0;r<3;r++)o[3*k+r]=(M[r]*x+M[4+r]*y+M[8+r]*z+M[12+r])*(1-w)+(w?(Q[r]*x+Q[4+r]*y+Q[8+r]*z+Q[12+r])*w:0);}}
  if(env.at){this.a0.set(env.at[0]);this.a1.set(env.at[1]);}   // the places of the pins themselves
  if(!env.at)for(let k=0;k<na;k++)if(A[k][8])for(const c of A[k][8]){const C=env.caps[c];for(let e=0;e<2;e++){const o=e?this.a1:this.a0,[a,b]=e?[C[2],C[3]]:[C[0],C[1]],j=3*k,dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],t=Math.min(1,Math.max(0,((o[j]-a[0])*dx+(o[j+1]-a[1])*dy+(o[j+2]-a[2])*dz)/(dx*dx+dy*dy+dz*dz))),x=o[j]-a[0]-t*dx,y=o[j+1]-a[1]-t*dy,z=o[j+2]-a[2]-t*dz,d=Math.hypot(x,y,z)+1e-9,r=C[4]+(C[5]-C[4])*t+.0045;if(d<r){const q=(r-d)/d;o[j]+=x*q;o[j+1]+=y*q;o[j+2]+=z*q;}}}
  env.caps.forEach(([a0,b0,a1,b1,ra,rb,mu],k)=>{this.cap.set([...a0,...b0,...a1,...b1,ra,rb,mu??this.mat.mu,0],16*k);});
  this.gr.forEach((g,k)=>{const o=33*k,pack=(M,q)=>{for(let c=0;c<4;c++)for(let r=0;r<3;r++)this.grid[q+3*c+r]=M[4*c+r];};pack(F[g.frame][0],o+9);pack(F[g.frame][1],o+21);});
  const w=env.wind;this.wave.set(w.wave.flat());const s3=(k,v)=>{for(let i=0;i<3;i++)R[k+i]=v[i];};s3('g',env.g||[0,-9.8,0]);s3('om',env.om||[0,0,0]);s3('al',env.al||[0,0,0]);s3('u',w.U0);s3('q',w.U1);s3('s',w.S0);s3('t',w.S1);[R.tbu0,R.tbu1]=w.tu;[R.tbs0,R.tbs1]=w.ts;[R.prk0,R.prk1]=env.press||[0,0];R.flut=env.flut||0;
  const k=env.stick;if(k)Object.assign(R,{rodr:k.r,rodz0:k.z0,rodz1:k.z1,rodq0:k.q0,rodq1:k.q1,rodup:k.up?1:0});else R.rodr=0;
  if(env.cover){this.cvp.set(env.cover[0]);this.cvt.set(env.cover[1]);R.cvu=env.cover[2]??2;if(env.cover[3])this.cvc.set(env.cover[3]);}
  const si=new Int32Array(this.E.memory.buffer,this.E.slotsI(),SLOTS.length),sr=new D(this.E.memory.buffer,this.E.slotsR(),REALS.length);for(const q in SI)si[SI[q]]=q in N?N[q]:this.a[q]||0;for(const q in RI)sr[RI[q]]=R[q];
  this.E.frame(sub,dt);N.nsp=si[SI.nsp];this.t+=dt;}
 strain(k){const e=this.ed[k],x=this.x,a=3*e[0],b=3*e[1];return Math.hypot(x[a]-x[b],x[a+1]-x[b+1],x[a+2]-x[b+2])/Math.max(e[2],.003)-1;}
 // stretch of the threads (diagonals left out)
 stats(){this.fresh();const s=[];let c=0;for(let k=0;k<this.ne;k++)if(this.ed[k][5]===0){const e=this.strain(k);s.push(e);if(e<0)c-=e;}s.sort((a,b)=>a-b);const q=p=>+s[Math.min(s.length-1,Math.floor(p*s.length))].toFixed(3);let V=0;for(const u of this.v)V+=u*u;return{p50:q(.5),p95:q(.95),p99:q(.99),max:q(1),over20:s.filter(e=>e>.2).length,pushed:+(c/s.length).toFixed(4),rms:+Math.sqrt(V/this.n).toFixed(3),pairs:this.N.nsp};}
 worst(N=12){const r=[];for(let k=0;k<this.ne;k++)if(this.ed[k][5]===0){const e=this.strain(k);if(e>.12)r.push([e,k]);}r.sort((a,b)=>b[0]-a[0]);return r.slice(0,N).map(([e,k])=>{const a=3*this.ed[k][0];return'x'+(1+e).toFixed(2)+' rest '+[0,1,2].map(i=>this.rest[a+i].toFixed(3))+' now '+[0,1,2].map(i=>this.x[a+i].toFixed(3))+' L '+(this.ed[k][2]*1000).toFixed(1)+'mm';});}
}
