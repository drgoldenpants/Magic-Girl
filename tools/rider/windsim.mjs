// node windsim.mjs <folder of winddump.cjs> <out.f32> <first> <last> [options] : the skirt of the flight in the wind, worked out with the cloth solver of the project (garment.c).
// Space of the broom (x right, y up, z behind her). The cloth is held at the belt, in her lap and where she sits, by the places the seat gives it (27k_dress_seat.js); everything behind and beside her is free:
// it is carried by its threads, its weight, the air on every triangle, the way the broom swings under it, the straw, her legs and the cat. Out: a row a picture, how far every point of the skirt is from where the seat lays it.
import fs from'fs';import path from'path';import{Garment}from'./garment.mjs';import{Grid}from'./cloth.mjs';import{LIB,pelvis,COARSE}from'./dressup.mjs';
const{RIGDATA:J,M,V,BONE,mix,sstep,clamp}=LIB;
export function open(dir){const h=JSON.parse(fs.readFileSync(dir+'/head.json','utf8')),S={};let W=0;for(const k in h.LEN){S[k]=[W,W+h.LEN[k]];W+=h.LEN[k];}
 const F=fs.readdirSync(dir).filter(f=>/^\d+\.f32$/.test(f)).map(f=>({a:+f.slice(0,-4),f:dir+'/'+f,n:fs.statSync(dir+'/'+f).size/4/W|0})).sort((x,y)=>y.n-x.n),fd=new Map();
 const row=v=>{for(const q of F)if(v>=q.a&&v<q.a+q.n){let d=fd.get(q.f);if(d===undefined)fd.set(q.f,d=fs.openSync(q.f));const b=Buffer.alloc(4*W);fs.readSync(d,b,0,4*W,(v-q.a)*4*W);const f=new Float32Array(b.buffer,b.byteOffset,W);if(!(f[S.x[0]]===f[S.x[0]]))continue;const o={v};for(const k in S)o[k]=f.subarray(...S[k]);return o;}return null;};return{h,row,F};}
// the skirt cut out of the dress: its points, triangles, way round a (0 behind her), way down v (0 belt, 1 hem in front)
export function skirt(h,o={}){const n0=h.n0,R=h.rest,W=h.W,no=new Int32Array(n0).fill(-1),id=[];for(let i=0;i<n0;i++)if(R[3*i+1]<(o.top??.245)&&W[6*i+2]+W[6*i+3]+W[6*i+4]+W[6*i+5]<.3){no[i]=id.length;id.push(i);}
 const tri=[];for(let t=0;t<h.tri.length;t+=3){const a=no[h.tri[t]],b=no[h.tri[t+1]],c=no[h.tri[t+2]];if(a>=0&&b>=0&&c>=0)tri.push(a,b,c);}const n=id.length,a=new Float64Array(n),v=new Float64Array(n),P=new Float64Array(3*n);
 for(let k=0;k<n;k++){const i=3*id[k];a[k]=Math.atan2(R[i],R[i+2]);v[k]=(.255-R[i+1])/.415;for(let c=0;c<3;c++)P[3*k+c]=R[i+c];}
 // the border: edges with one triangle only, below the belt
 const E=new Map();for(let t=0;t<tri.length;t+=3)for(let k=0;k<3;k++){const p=tri[t+k],q=tri[t+(k+1)%3],g=Math.min(p,q)*65536+Math.max(p,q);E.set(g,(E.get(g)||0)+1);}const rim=new Uint8Array(n);for(const[g,c]of E)if(c===1){const p=g>>>16,q=g&65535;if(v[p]>.5)rim[p]=1;if(v[q]>.5)rim[q]=1;}
 // share of the way to the hem, 0..1, by the height of the hem at that place
 const NB=72,hv=new Float64Array(NB),hw=new Float64Array(NB);for(let k=0;k<n;k++)if(rim[k])for(let j=-3;j<=3;j++){const x=(a[k]/6.2831853+.5)*NB,b=Math.floor(x)+j,w=Math.exp(-.5*(b+.5-x)**2);hv[(b+2*NB)%NB]+=w*v[k];hw[(b+2*NB)%NB]+=w;}for(let j=0;j<NB;j++)hv[j]/=hw[j]||1;
 const u=new Float64Array(n);for(let k=0;k<n;k++){const x=(a[k]/6.2831853+.5)*NB-.5,i=Math.floor(x),f=x-i,H=hv[(i+NB)%NB]*(1-f)+hv[(i+1+NB)%NB]*f;u[k]=clamp((v[k]-.055)/(H-.055),0,1);}
 return{n,id,tri:Int32Array.from(tri),a,v,u,rim,P};}
// eddies shed by her hips, her soles and the bundle: seven waves that travel back with the air over the cloth, the shorter the quicker, 1 to 3.5 a second at full speed. Their phase is carried on from picture to picture, their strength
// swells and falls by itself, no two alike, so that nothing ever comes back as it was
export function eddies(seed=1){let s=seed*7919;const R=()=>{s=Math.imul(s^s>>>15,2246822507)+0x9E3779B9|0;s^=s>>>13;return((s>>>0)%1e6)/1e6;},LN=[1.0,.76,.58,.45,.35,.28,.22];let T=0;
 const w=LN.map(L=>{const d=V.norm([(R()-.5)*1.5,(R()-.5)*.8,1]),q=[(R()-.5)*1.2,R()<.5?-1:1,(R()-.5)*.6],a=V.norm(V.mad(q,d,-V.dot(q,d)));return{L,k:V.mul(d,2*Math.PI/L),a,A:.62*Math.pow(L/1.0,.35),ph:R()*6.283,f:.21+.5*R(),g:R()*6.283,h:.9+.2*R()};});
 return(U,rate=1)=>{T+=1/30;return w.map(q=>{const p0=q.ph,f=Math.min(U*.42/q.L,1.25*Math.pow(1/q.L,.62))*rate*q.h*(1+.25*Math.sin(T*q.f*3+q.g));q.ph-=6.2831853*f/30;const A=q.A*(1+.55*Math.sin(T*q.f*6.283+q.g));return[...q.k,p0,q.ph,...V.mul(q.a,A)];});};}
// The garment is SHORT times as long below the belt as the skirt that was sewn: every point takes the place that lies a little higher in the same cloth. For every point three points and their shares
export const SHORT=.90,V0=.10;
export function shorter(S,k=SHORT){const{n,a,v,tri}=S,W=6.2831853,o=[],bins=Array.from({length:72},()=>[]),bn=x=>((Math.floor((x/W+.5)*72)%72)+72)%72;
 for(let t=0;t<tri.length;t+=3){const s=new Set();for(let c=0;c<3;c++){const b=bn(a[tri[t+c]]);s.add(b);s.add((b+1)%72);s.add((b+71)%72);}for(const b of s)bins[b].push(t);}
 for(let i=0;i<n;i++){const vt=v[i]>V0?V0+(v[i]-V0)*mix(1,k,sstep(V0,V0+.25,v[i])):v[i];let best=null,bd=1e9;if(vt<v[i]-1e-5)for(const t of bins[bn(a[i])]){const p=tri[t],q=tri[t+1],r=tri[t+2],w=j=>{const d=a[j]-a[i];return d-W*Math.round(d/W);},ax=w(p),bx=w(q),cx=w(r),ay=v[p]-vt,by=v[q]-vt,cy=v[r]-vt,D=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(Math.abs(D)<1e-12)continue;const wa=(bx*cy-cx*by)/D,wb=(cx*ay-ax*cy)/D,wc=1-wa-wb,e=-Math.min(0,wa,wb,wc);if(e<bd){bd=e;best=[p,q,r,wa,wb,wc];if(!e)break;}}
  if(!best||bd>.5)best=[i,i,i,1,0,0];const s=[3,4,5].map(c=>Math.max(0,best[c])),z=s[0]+s[1]+s[2];o.push([best[0],best[1],best[2],s[0]/z,s[1]/z,s[2]/z]);}
 return X=>{const Y=new Float64Array(3*n);for(let i=0;i<n;i++){const q=o[i];for(let c=0;c<3;c++)Y[3*i+c]=q[3]*X[3*q[0]+c]+q[4]*X[3*q[1]+c]+q[5]*X[3*q[2]+c];}return Y;};}
// how far from the middle of her body the cloth may lie, metres, by the height on the skirt (0 belt, 1 hem): her own narrow hips, wider only towards the hem
const LIM=[[-1,.30],[.12,.105],[.25,.112],[.42,.118],[.65,.134],[1.2,.165]],limit=v=>{let i=1;while(i<LIM.length-1&&v>LIM[i][0])i++;const p=LIM[i-1],q=LIM[i];return mix(p[1],q[1],clamp((v-p[0])/(q[0]-p[0]),0,1));};
export const THIN={th:.70,in:.012};   // her thighs under the cloth: how thick, and how much nearer to each other at the hips (27p_slim_hips.js)
export function run(dir,out,A,B,o={}){const D=open(dir),h=D.h,S=skirt(h),{n,a,u,P,tri}=S,at=i=>[P[3*i],P[3*i+1],P[3*i+2]],nt=tri.length/3,t0=Date.now(),cutoff=shorter(S,o.short??SHORT);
 const get=v=>{const r=D.row(v);if(!r)return null;const x=new Float64Array(3*n);for(let k=0;k<n;k++)for(let c=0;c<3;c++)x[3*k+c]=r.x[3*S.id[k]+c];r.X0=x;
  // the same skirt shorter and as narrow as she is: only from the belt downwards
  const y=cutoff(x),O=r.O,c0=M.pt(O.subarray(0,16),[0,.1,0]),ax=[O[0],O[1],O[2]];for(let k=0;k<n;k++){const j=3*k,l=(y[j]-c0[0])*ax[0]+(y[j+1]-c0[1])*ax[1]+(y[j+2]-c0[2])*ax[2],m=limit(S.v[k]),q=l/Math.pow(1+Math.pow(Math.abs(l)/m,4),.25),d=(q-l)*sstep(.06,.16,S.v[k]);for(let c=0;c<3;c++)y[j+c]+=d*ax[c];}r.X=y;return r;};
 const nearest=v=>{for(let d=0;d<40;d++){const r=get(v+d)||get(v-d);if(r)return r;}throw new Error('no picture near '+v);};
 // ---- the cut: as wide round her and as long down as the seat lays the skirt in the middle (she sits astride: at her knees it is drawn far apart, down her back it is longer than the skirt that hangs), never narrower than it is sewn.
 // One smooth factor for the way round and one for the way down, over the way round (NA) and the share of the way to the hem (NU)
 const first=nearest(A),len=(X,p,q)=>Math.hypot(X[3*p]-X[3*q],X[3*p+1]-X[3*q+1],X[3*p+2]-X[3*q+2]),NA=36,NU=7,ed=new Map(),pics=(o.cut||[first.v]).map(nearest);
 for(let t=0;t<nt;t++)for(let k=0;k<3;k++){const p=tri[3*t+k],q=tri[3*t+(k+1)%3];ed.set(Math.min(p,q)*65536+Math.max(p,q),1);}
 const da=(p,q)=>{const d=a[p]-a[q];return Math.abs(d-6.2831853*Math.round(d/6.2831853));},around=(p,q)=>Math.min(1,da(p,q)*.5*(Math.hypot(P[3*p],P[3*p+2])+Math.hypot(P[3*q],P[3*q+2]))/len(P,p,q)),FK=[0,1].map(()=>new Float64Array(NA*(NU+1))),FW=[0,1].map(()=>new Float64Array(NA*(NU+1)));
 const flat=X=>{/* the same place without its folds: how wide the skirt has to be, not how much cloth lies in the folds */let Y=Float64Array.from(X);const Z=new Float64Array(3*n),c=new Float64Array(n);for(let r=0;r<24;r++){Z.fill(0);c.fill(0);for(const g of ed.keys()){const p=g>>>16,q=g&65535,w=around(p,q)**4;c[p]+=w;c[q]+=w;for(let e=0;e<3;e++){Z[3*p+e]+=w*Y[3*q+e];Z[3*q+e]+=w*Y[3*p+e];}}for(let i=0;i<n;i++)for(let e=0;e<3;e++)Y[3*i+e]=.4*Y[3*i+e]+.6*Z[3*i+e]/(c[i]||1);}return Y;};
 const wide=pics.map(F=>flat(F.X));
 for(const g of ed.keys()){const p=g>>>16,q=g&65535,l=len(P,p,q),c=around(p,q),x=(a[p]/6.2831853+.5)*NA,y=.5*(u[p]+u[q])*NU;for(const d of[0,1]){let L=0;pics.forEach((F,e)=>L+=len(d?F.X:wide[e],p,q)/pics.length);const w=sstep(.75,.97,d?Math.sqrt(1-c*c):c);if(w<=0)continue;for(let i=-3;i<=3;i++)for(let j=0;j<=NU;j++){const b=Math.floor(x)+i,W=w*Math.exp(-.35*(b+.5-x)**2-1.2*(j-y)**2),k=((b+NA)%NA)*(NU+1)+j;FK[d][k]+=W*L;FW[d][k]+=W*l;}}}
 const cut=(d,k)=>{const x=(a[k]/6.2831853+.5)*NA-.5,i=Math.floor(x),f=x-i,y=Math.min(NU-1e-6,u[k]*NU),j=Math.floor(y),g=y-j,q=(I,J)=>{const e=((I+NA)%NA)*(NU+1)+J;return FW[d][e]>1e-9?FK[d][e]/FW[d][e]:1;};return Math.max(.3,(q(i,j)*(1-f)+q(i+1,j)*f)*(1-g)+(q(i,j+1)*(1-f)+q(i+1,j+1)*f)*g);};
 // the pattern as places: Garment measures its threads from them. The length down is put in afterwards
 const lg=new Int32Array(nt),diag=new Int32Array(nt).fill(3),EM=new Map();for(let t=0;t<nt;t++){let m=0;for(let k=0;k<3;k++){const l=len(P,tri[3*t+k],tri[3*t+(k+1)%3]);if(l>m){m=l;lg[t]=k;}}const p=tri[3*t+lg[t]],q=tri[3*t+(lg[t]+1)%3],g=Math.min(p,q)*65536+Math.max(p,q);(EM.get(g)||EM.set(g,[]).get(g)).push(t);}for(const l of EM.values())if(l.length===2)for(const t of l)diag[t]=lg[t];
 const near=new Float64Array(n).fill(9);{const N_=Array.from({length:n},()=>[]);for(const g of ed.keys()){const p=g>>>16,q=g&65535,l=len(P,p,q);N_[p].push(q,l);N_[q].push(p,l);}let q=[];for(let i=0;i<n;i++)if(S.rim[i]){near[i]=0;q.push(i);}while(q.length){const nx=new Set();for(const i of q)for(let k=0;k<N_[i].length;k+=2){const j=N_[i][k],e=near[i]+N_[i][k+1];if(e<near[j]-1e-9&&e<.05){near[j]=e;nx.add(j);}}q=[...nx];}}
 const hem=near.map(e=>sstep(.026,.010,e)),full=new Float64Array(n);for(let k=0;k<n;k++)full[k]=1+(o.full??.30)*sstep(.30,1,u[k])*(1-sstep(1.7,2.5,Math.abs(a[k])));
 const C=new Garment({pos:P,tri,diag,hem,full,order:Array.from(u),mat:{...COARSE,rho:.30,bend:6e-5,hemW:1.7,hemB:3,visc:o.visc??8,btau:.0010,selfT:.0085,thick:.006,...o.mat}});
 C.fresh();/* memory has grown since: the old views on it are dead */
 {const kd=[0,1].map(d=>Float64Array.from({length:n},(_,k)=>cut(d,k)*(d?1:1-(o.tight??.05)*sstep(.05,.25,u[k])*(1-sstep(.5,1,u[k])*.8))));C.ed.forEach((e,k)=>{const c=around(e[0],e[1]),f=d=>(kd[d][e[0]]+kd[d][e[1]])/2,up=.5*(u[e[0]]+u[e[1]])*(1-sstep(1.9,2.6,Math.max(Math.abs(a[e[0]]),Math.abs(a[e[1]])))),L=e[2]*Math.sqrt(c*c*f(0)**2+(1-c*c)*(f(1)*(1+(o.long??.05)*sstep(.2,.7,up)))**2);e[2]=L;C.el[k]=1/(L*L);});}
 for(let k=0;k<n;k++)C.attach(k,0,[0,0,0],1);
 // ---- how firmly each point is held: belt, lap and seat hard; behind and beside her only a breath of a spring, so that the cloth keeps to its middle place
 const firm=new Float64Array(n),aa=a.map(Math.abs);for(let k=0;k<n;k++){const free=1-sstep(2.1,2.65,aa[k]),back=free,side=0,u0=.03,u1=.13,f=(back+side)*sstep(u0,u1+1e-3,u[k]);firm[k]=clamp(1-f,0,1);}
 const SOFT=o.soft??2.2,cEnd=new Float64Array(n);
 // ---- walls that keep her covered: a roof over the free cloth, how far out it may swing, and how far down and forward her legs stay hidden
 const roof=[],outw=[];for(let k=0;k<n;k++)if(firm[k]<.97){roof.push(k);}C.cover=[...roof,...roof];
 C.tether(.02,1.02);const caps=F=>{const O=b=>F.O.subarray(16*b,16*b+16),Pt=(b,p)=>M.pt(O(BONE[b]),p),c=[];for(const s of'LR'){const H=J['hip'+s],K=J['kn'+s],An=J['an'+s],q=s==='L'?-.006:.006;const Hi=[H[0]-Math.sign(H[0])*THIN.in,H[1],H[2]];c.push([Pt("th"+s,Hi),Pt("th"+s,K),.074*THIN.th*(o.kt??1),.056*THIN.th*(o.kt??1),.25],[Pt('sh'+s,K),Pt('sh'+s,An),.052,.036,.25],[Pt('ft'+s,V.add(An,[q,-.052,.006])),Pt('ft'+s,V.add(An,[q,-.050,-.128])),.040,.036,.3],[Pt('ft'+s,V.add(An,[q,-.01,.004])),Pt('ft'+s,V.add(An,[q,-.085,.004])),.040,.036,.3]);}
   {const b=F.broomM;c.push([M.pt(b,[0,0,-.1]),M.pt(b,[0,0,.42]),.0175,.0175,.2]);}const t=F.cat;for(let i=0;i<2;i++)c.push([[t[3*i],t[3*i+1],t[3*i+2]],[t[3*i+3],t[3*i+4],t[3*i+5]],.075,.065,.3]);return c;};
 const hipsIn=(x,y,z)=>pelvis(x*1.10,y,z*1.08)*.92,GH=new Grid(hipsIn,[-.19,-.03,-.13],[.19,.24,.13],.005),hips=F=>Array.from(F.O.subarray(0,16)),I16=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
 C.ready(caps(first).length,[{grid:GH,frame:1,mu:.35,th:o.gth??.006}],7);C.put('neta',Float64Array,9+h.LEN.air);C.put('netb',Float64Array,9+h.LEN.air);C.put('tuba',Float64Array,5+4*72);C.put('tubb',Float64Array,5+4*72);C.fresh();
 for(let k=0;k<n;k++){C.sig[k]=1;C.pr[k]=sstep(.2,.8,u[k])*(1-sstep(1.0,1.6,aa[k])*.6);}
 // the air made for cloth of this size: what is 20 m/s in the open loads it like 5 or 6, so that its waves are slow enough to be seen
 const ease=v=>(o.air??.60)*Math.pow(Math.max(.05,v),.74),airOf=(F,half)=>{const r=F.film.subarray(half?21:0,half?42:21),b=Math.hypot(r[0],r[1],r[2]),e=ease(b);return{k:e/Math.max(.3,b),e,turb:r[4],up:[r[6],r[7],r[8]],acc:[r[12],r[13],r[14]],wet:r[15],base:r[3]};},
 net=(F,k,T,N)=>{const G=h.NET;['x','y','z'].forEach((q,i)=>{T[i]=G[q][0];T[3+i]=(G[q][2]-1)/(G[q][1]-G[q][0]);T[6+i]=G[q][2];});for(let i=0;i<F.air.length;i++)T[9+i]=F.air[i]*k;},
 tube=(F,T)=>{T[0]=.34;T[1]=1/.008;T[2]=72;T[3]=o.gap??.007;T[4]=.18;for(let i=0;i<72;i++)for(let c=0;c<4;c++)T[5+4*i+c]=F.tab[7*i+1+c];};
 const nc=C.cover.length/2,pl=[new Float64Array(8*nc),new Float64Array(8*nc)],walls=(F,X,T,q)=>{const e=F.eye,el=e[2]>.6?Math.atan2(e[1]-.1,Math.hypot(e[0],e[2]-.6)):1.2,see=Math.tan(clamp(el-.21,-.2,1.2)),top=M.pt(F.O.subarray(16,32),[0,.22,.09]);const d=Math.hypot(...q.up)||1,U=V.mul(q.up,1/d);for(let i=0;i<nc;i++){const k=roof[i],j=3*k,f=1-firm[k],b=1-sstep(.9,1.5,aa[k]),w=u[k]*u[k];
   // roof: the free edge may rise by a hand over the straw, at her sides hardly
   const hi=(o.rise??.13)*(b+(1-b)*.42),r=.012+f*w*clamp(top[1]-(X[j+2]-top[2])*see-X[j+1],.01,hi);/* and never so far that the eye could look under it */T[4*i]=0;T[4*i+1]=1;T[4*i+2]=0;T[4*i+3]=X[j+1]+r;
   // outwards
   const s=a[k]<0?-1:1,e=4*(nc+i);T[e]=s;T[e+1]=0;T[e+2]=0;T[e+3]=s*X[j]+.008+f*w*Math.sqrt(u[k])*(o.out??.13);}};
 const air=eddies(o.seed??11),SH=(o.shed??.18);C.x.set(first.X);C.p.set(first.X);C.v.fill(0);
 const N=B-A+1,W=3*n,fd=fs.openSync(out,'w'),rows=[],PRE=o.pre??45;let F=first,qF=airOf(F),X0=F.X,bad=0,hemT=[];
 if(o.probe)o.probe({first,S,C,cut,P,firm,caps:caps(first),get});
 const step=(G,ramp)=>{const q=airOf(G),mid=airOf(F,1),X1=G.X,ea=Math.min(1,(ramp??1));
  // held places: smoothed a little where the seat itself jumps
  C.fresh();for(let k=0;k<n;k++){const f=firm[k];C.ac[k]=f>.995?2e-4:f<.02?1e12:Math.exp(mix(Math.log(1e-2),Math.log(SOFT*1e3),Math.pow(1-f,.55)));}
  net(F,qF.k*ea,C.neta);net(G,q.k*ea,C.netb);tube(F,C.tuba);tube(G,C.tubb);walls(F,X0,pl[0],qF);walls(G,X1,pl[1],q);
  const c0=caps(F),c1=caps(G),g=V.sub(V.mul(mid.up,-9.81),V.mul(mid.acc,(o.inert??.8)*ea)),tb=[qF.e,q.e].map((e,i)=>ea*SH*e*(.6+.9*Math.min(1.6,(i?q:qF).turb/Math.max(2,.12*(i?q:qF).base+1)))),wv=air(q.e,o.rate??1);
  C.R.damp=o.damp??5;Object.assign(C.R,{ct:.3},o.R||{});C.step({at:[X0,X1],frames:[[I16,I16],[hips(F),hips(G)]],g,caps:c0.map((c,k)=>[c[0],c[1],c1[k][0],c1[k][1],c[2],c[3],c[4]]),press:[0,0],flut:o.flut??.02,cover:[pl[0],pl[1],o.wall??.08],
   wind:{U0:[0,0,0],U1:[0,0,0],S0:V.mul(qF.up,(o.lift??.06)*qF.e*ea),S1:V.mul(q.up,(o.lift??.06)*q.e*ea),tu:[0,0],ts:tb,wave:wv}},o.sub||80);
  const s=C.stats();if(!(s.rms<40)){bad++;throw new Error('the cloth broke at '+G.v+' '+JSON.stringify(s));}F=G;qF=q;X0=X1;return s;};
 for(let k=0;k<PRE;k++)step(get(A-PRE+k)||F,sstep(0,PRE*.6,k));
 const save=()=>{const r=new Float32Array(W);for(let i=0;i<W;i++)r[i]=C.x[i]-F.X0[i];fs.writeSync(fd,Buffer.from(r.buffer));};
 for(let v=A;v<=B;v++){const G=get(v)||{...F,v};const s=step(G);save();if((v-A)%(o.log??20)===0)console.log(v,JSON.stringify(s),((Date.now()-t0)/1000).toFixed(0)+' s');}
 fs.closeSync(fd);fs.writeFileSync(out.replace(/\.f32$/,'.json'),JSON.stringify({a:A,n:N,np:n,id:S.id}));console.log('done',N,'pictures',n,'points',((Date.now()-t0)/1000).toFixed(0)+' s');return{C,S,D};}
if(process.argv[1]&&process.argv[1].endsWith('windsim.mjs')){const[,,d,out,A,B,opt]=process.argv;run(d,out,+A,+B,opt?JSON.parse(opt):{});}
