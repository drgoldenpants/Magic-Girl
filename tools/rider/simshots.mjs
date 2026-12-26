// node simshots.mjs <shot> [f0-f1] : simulates dress, hair guides and bow for every source frame of a shot.
// Reads cache/motion_<shot>.json (motion.cjs), writes cache/sim_<shot>.f32: per frame dress (un-posed, see dressWeights), guides and bow (head rest space).
import fs from'fs';import{LIB,CACHE,outfit,makeWind,colliders,envFor,stepDress,getDressed,P0,REST,SK0,WALL}from'./dressup.mjs';import{hairRig,bowRig,headCols}from'./hairsim.mjs';
const{RIG,RIGDATA:J,M,V,BONE,sstep,clamp,spline}=LIB,mix=(a,b,t)=>a+(b-a)*t;
export const DB=['root','torso','uaL','uaR','faL','faR'].map(b=>BONE[b]);
// smooth skin weights of the dress: bodice with the torso, sleeves with the arms, skirt with the broom. The halves of the fine mesh get the mean of their two ends (as the page does)
const SR=[[-.03,.043],[.02,.046],[.07,.0455],[.11,.0450],[.15,.0475],[.19,.0540],[.23,.0630],[.27,.0730],[.31,.0835],[.36,.095]],radius=t=>{for(let k=1;k<SR.length;k++)if(t<SR[k][0]||k===SR.length-1){const[a,b]=[SR[k-1],SR[k]];return b[1]+(a[1]-b[1])*clamp((b[0]-t)/(b[0]-a[0]),0,1);}};   // as in parts_dress.py
export function dressWeights(D){const{pos,n,tri}=D,w=new Float32Array(6*n),m=D.coarse?n:D.nc;for(let i=0;i<m;i++){const p=[pos[3*i],pos[3*i+1],pos[3*i+2]],s=p[0]<0?0:1,d=V.sub(p,J['sh'+'LR'[s]]),t=V.dot(d,D.arm[s]),r=V.len(V.mad(d,D.arm[s],-t))/radius(t);
  const arm=p[1]>.17?sstep(-.02,.10,t)*sstep(1.9,1.25,r):0,fa=arm*sstep(.17,.29,t),tor=(1-arm)*sstep(.07,.235,p[1]);w[6*i]=1-arm-tor;w[6*i+1]=tor;w[6*i+2+s]=arm-fa;w[6*i+4+s]=fa;}
 if(m<n)for(let t=0;t<tri.length;t+=12){const[a,x,z]=[tri[t],tri[t+1],tri[t+2]],b=tri[t+4],y=tri[t+5],c=tri[t+8];for(const[h,p,q]of[[x,a,b],[y,b,c],[z,c,a]])for(let k=0;k<6;k++)w[6*h+k]=(w[6*p+k]+w[6*q+k])/2;}return w;}
const inv3=(m,o)=>{const a=m[0],b=m[4],c=m[8],d=m[1],e=m[5],f=m[9],g=m[2],h=m[6],i=m[10],A=e*i-f*h,B=f*g-d*i,C=d*h-e*g,D=1/(a*A+b*B+c*C);o[0]=A*D;o[1]=B*D;o[2]=C*D;o[3]=(c*h-b*i)*D;o[4]=(a*i-c*g)*D;o[5]=(b*g-a*h)*D;o[6]=(b*f-c*e)*D;o[7]=(c*d-a*f)*D;o[8]=(a*e-b*d)*D;};
export function unpose(x,O,w,n,out){const m=new Float64Array(16),q=new Float64Array(9);for(let i=0;i<n;i++){m.fill(0);for(let b=0;b<6;b++){const k=w[6*i+b];if(k){const B=O[DB[b]];for(let j=0;j<16;j++)m[j]+=k*B[j];}}inv3(m,q);const X=x[3*i]-m[12],Y=x[3*i+1]-m[13],Z=x[3*i+2]-m[14];out[3*i]=q[0]*X+q[3]*Y+q[6]*Z;out[3*i+1]=q[1]*X+q[4]*Y+q[7]*Z;out[3*i+2]=q[2]*X+q[5]*Y+q[8]*Z;}}
const lerpP=(a,b,t)=>{const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const A=a[k],B=b[k];if(A==null||B==null){o[k]=t<.5?A:B;continue;}if(typeof A==='number')o[k]=mix(A,B,t);else if(Array.isArray(A))o[k]=A.map((v,i)=>mix(v,B[i],t));else{o[k]={};for(const j in A)o[k][j]=A[j].map((v,i)=>mix(v,B[j][i],t));}}return o;};
// rotation of the rider in the world -> smoothed angular velocity and acceleration in rider space, gravity direction, heading lag
function dynamics(mo,F){const n=F.length,R=F.map(f=>{const q=mo[f];return M.mul(q.w||M.id(),q.m);}),raw=[];for(let i=0;i<n;i++){const a=R[Math.max(0,i-1)],b=R[Math.min(n-1,i+1)],dt=(Math.min(n-1,i+1)-Math.max(0,i-1))/30||1,d=[0,1,2].map(c=>[0,1,2].map(r=>(b[c*4+r]-a[c*4+r])/dt)),m=R[i];
   const D=(r,c)=>m[r*4]*d[c][0]+m[r*4+1]*d[c][1]+m[r*4+2]*d[c][2];raw.push([(D(2,1)-D(1,2))/2,(D(0,2)-D(2,0))/2,(D(1,0)-D(0,1))/2]);}
 const smooth=(a,s)=>a.map((_,i)=>{let w=0,o=[0,0,0];for(let k=-Math.ceil(3*s);k<=3*s;k++){const j=clamp(i+k,0,n-1),e=Math.exp(-k*k/(2*s*s));w+=e;for(let c=0;c<3;c++)o[c]+=e*a[j][c];}return o.map(v=>v/w);});
 let om=smooth(raw,3.5).map(v=>{const l=V.len(v),m=5;return l>m?V.mul(v,m/l):v;});let al=om.map((_,i)=>V.mul(V.sub(om[Math.min(n-1,i+1)],om[Math.max(0,i-1)]),30/((Math.min(n-1,i+1)-Math.max(0,i-1))||1)));al=smooth(al,2).map(v=>{const l=V.len(v);return l>25?V.mul(v,25/l):v;});
 const up=smooth(R.map(m=>[m[1],m[5],m[9]]),3).map(V.norm);return{om,al,up,R};}
// [frame, side, up, back] speed of the air in rider space (m/s; + side: towards her right, + back: from the front), strength of the gusts
export const WIND={_:[[0,0,-.4,6.5,.55]],
 A:[[0,1.7,.3,7,.6],[45,2.3,.4,7.2,.65],[101,1.6,.3,7,.6]],
 B:[[102,.4,.3,7.5,.6],[135,-1.2,.2,7,.6],[168,1.2,.2,7,.6],[207,-.8,.2,7,.6]],
 C:[[208,1.3,.3,7,.65],[250,-1.2,.3,7,.65],[300,-.8,.3,7,.65],[340,-1.4,.3,7,.65],[408,1.4,.3,7,.65]],
 D:[[409,.8,.5,7,.6],[440,1.3,.4,7,.6],[475,1.2,.4,7.5,.6],[508,.4,.2,7.5,.6]],
 D2:[[509,.6,.2,7.5,.6],[560,-.7,.2,7.5,.6],[610,.8,.2,7.5,.6],[660,.9,.3,7.5,.65],[720,1.2,.3,7,.6],[783,.6,.2,7,.6]],
 F:[[784,-1.1,.7,7.5,.65],[840,-.7,.6,7.2,.6],[920,-1.4,.5,7,.65],[960,-1.0,.4,7,.6],[1078,-.9,.5,7,.6]],
 G:[[1079,2.6,.6,7,.6],[1100,3.0,.6,7,.65],[1140,2.8,.5,7,.6],[1200,2.4,.4,7,.6],[1260,1.4,.2,7.5,.55],[1371,.8,0,7.5,.55]],
 H:[[2000,-1.6,.3,7,.6],[2060,-1.0,.3,7,.6],[2130,-.9,.3,7.2,.6],[2207,-1.4,.3,7,.65]],
 I:[[2208,1.0,.5,7,.6],[2270,1.5,.4,7,.65],[2300,-.6,.4,7,.6],[2340,-1.2,.4,7,.6],[2375,1.0,.4,6.5,.6],[2406,1.4,.4,7,.6]],
 J:[[2407,-1.0,.4,6.5,.6],[2440,1.0,.4,6.5,.6],[2470,.8,.3,6.5,.55],[2512,.5,.2,6.5,.55]],
 K:[[2513,1.4,.3,7,.65],[2620,1.5,.3,7,.65],[2680,-1.3,.3,7,.65],[2740,1.2,.3,7,.65],[2800,-1.3,.3,7,.65],[2820,-1.0,.3,7,.65]],
 L:[[2821,.9,.3,7,.6],[2870,.4,.4,7,.6],[2920,-.8,.3,7,.6],[2990,.8,.3,7,.6],[3070,-.9,.3,7,.6]],
 M:[[3071,-1.8,.6,7,.65],[3110,-1.3,.5,7,.6],[3170,-1.9,.6,7,.65],[3226,-1.3,.5,7,.6]],
 N:[[3227,.9,1.2,8.5,.7],[3270,.7,1.0,8.5,.7],[3310,.5,.4,7.5,.6],[3372,-.9,.3,7,.6]]};
// the skirt: w = share of the side wind, upward speed, share of the back wind, share of the gusts; th, tb = slope at the belt and at the hem of the bell its back and sides stay under (radians), lap = share of the thigh that stays covered (numbers or keys); c, lc = softness of bell and lap (m/N)
const BEHIND={w:[.6,-.5,.5,1],th:.60,tb:1.12,c:22};   // the camera is right behind her: calmer air, the back hangs down over the seat
export const SKIRT={A:BEHIND,B:BEHIND,C:BEHIND,D:BEHIND,D2:BEHIND,H:BEHIND,K:BEHIND,L:BEHIND,M:BEHIND,N:{th:[[3227,.40],[3275,.44],[3310,.54],[3372,.60]],tb:[[3227,.70],[3275,.75],[3310,1.0],[3372,1.12]]}};
const at=(k,f)=>Array.isArray(k)?spline(k,f)[0]:k;
// Last pass over the finished frames of the dress (positions on the body in its rest pose): quick beats of the hem are smoothed away in time without delay (Gauss, sig frames),
// then every point is set outside of body, shorts, shoes, pack and stick again. Where cloth is pinched (between belly and thighs) there is no outside: the push is held to 2 cm and evened out in time, so that nothing jumps
export function calm(R,Fs,w,n,X,sig=2){const N=R.length,m=Math.ceil(3*sig),k=Array.from({length:m+1},(_,i)=>Math.exp(-.5*(i/sig)**2)),s=k[0]+2*k.slice(1).reduce((a,b)=>a+b,0),out=R.map(()=>new Float32Array(3*n)),cl=(i,c)=>i<0?2*R[0][c]-R[Math.min(N-1,-i)][c]:i>=N?2*R[N-1][c]-R[Math.max(0,2*N-2-i)][c]:R[i][c];
 for(let f=0;f<N;f++){const o=out[f];for(let i=-m;i<=m;i++){const g=k[Math.abs(i)]/s,j=f+i;if(j>=0&&j<N){const r=R[j];for(let c=0;c<3*n;c++)o[c]+=g*r[c];}else for(let c=0;c<3*n;c++)o[c]+=g*cl(j,c);}}
 const gr=colliders(X),mt=new Float64Array(16),q=new Float64Array(9),P=out.map(()=>new Float32Array(3*n)),U=out.map(()=>new Float32Array(3*n)),blend=(F,i)=>{mt.fill(0);for(let b=0;b<6;b++){const u=w[6*i+b];if(u){const B=F.O[DB[b]];for(let j=0;j<16;j++)mt[j]+=u*B[j];}}};let hit=0;
 for(let f=0;f<N;f++){const F=Fs[f],o=out[f],E=envFor(F,F),fr=gr.map(g=>{const T=E.frames[g.frame][0];return[g.grid,T,M.invRigid(T),Math.min(g.th,g.frame===8?.006:.0036)];}),cp=E.caps.map(c=>{const d=V.sub(c[1],c[0]);return[c[0],d,1/V.dot(d,d),c[4],c[5]-c[4]];}),st=E.stick;
  for(let i=0;i<n;i++){blend(F,i);const x0=o[3*i],y0=o[3*i+1],z0=o[3*i+2];let x=mt[0]*x0+mt[4]*y0+mt[8]*z0+mt[12],y=mt[1]*x0+mt[5]*y0+mt[9]*z0+mt[13],z=mt[2]*x0+mt[6]*y0+mt[10]*z0+mt[14],any=0;
   for(let it=0;it<3;it++){let mv=0;
    for(const[g,T,I,th]of fr){const a=I[0]*x+I[4]*y+I[8]*z+I[12],b=I[1]*x+I[5]*y+I[9]*z+I[13],c=I[2]*x+I[6]*y+I[10]*z+I[14];if(g.at(a,b,c)&&g.d<th){const e=th-g.d,gx=g.gx*e,gy=g.gy*e,gz=g.gz*e;x+=T[0]*gx+T[4]*gy+T[8]*gz;y+=T[1]*gx+T[5]*gy+T[9]*gz;z+=T[2]*gx+T[6]*gy+T[10]*gz;mv=1;}}
    for(const[a,d,l,r0,dr]of cp){const X=x-a[0],Y=y-a[1],Z=z-a[2],u=clamp((X*d[0]+Y*d[1]+Z*d[2])*l,0,1),e=X-u*d[0],g=Y-u*d[1],h=Z-u*d[2],r=r0+dr*u+.004,q=e*e+g*g+h*h;if(q<r*r){const t=r/Math.sqrt(q+1e-12);x=a[0]+u*d[0]+e*t;y=a[1]+u*d[1]+g*t;z=a[2]+u*d[2]+h*t;mv=1;}}
    if(z>st.z0&&z<st.z1){const Y=y-st.q0,q=x*x+Y*Y;if(q<st.r*st.r){const t=st.r/Math.sqrt(q+1e-12);x*=t;y=st.q0+Y*t;mv=1;}}
    if(!mv)break;any=1;}
   if(any){hit++;inv3(mt,q);const X=x-mt[12],Y=y-mt[13],Z=z-mt[14],dx=q[0]*X+q[3]*Y+q[6]*Z-x0,dy=q[1]*X+q[4]*Y+q[7]*Z-y0,dz=q[2]*X+q[5]*Y+q[8]*Z-z0,t=Math.min(1,.02/(Math.hypot(dx,dy,dz)+1e-9)),u=U[f];u[3*i]=dx*t;u[3*i+1]=dy*t;u[3*i+2]=dz*t;}}}
 const g2=[.383,.242,.061,.006];
 for(let f=0;f<N;f++){const o=out[f],p=P[f];for(let k=-3;k<=3;k++){const u=U[clamp(f+k,0,N-1)],g=g2[Math.abs(k)]/.9995;for(let c=0;c<3*n;c++)o[c]+=g*u[c];}
  for(let i=0;i<n;i++){blend(Fs[f],i);const x=o[3*i],y=o[3*i+1],z=o[3*i+2];for(let c=0;c<3;c++)p[3*i+c]=mt[c]*x+mt[4+c]*y+mt[8+c]*z+mt[12+c];}}
 return{R:out,P,hit:hit/N/n};}
// shots that follow each other without a cut run through in one piece and are written to one file each
export const CALM=+(process.env.CALM||1.5);
export const CHAIN={D:['D','D2'],D2:['D','D2']};
export function run(shot,range,o={}){const parts=range?[shot]:CHAIN[shot]||[shot],mo={},own=[],wk=[],wl={th:[],tb:[],lap:[]};for(const s of parts){const q=JSON.parse(fs.readFileSync(CACHE+`/motion_${s}.json`)),f=(range||Object.keys(q).map(Number)).sort((a,b)=>a-b),t={...SK0,...SKIRT[s]};own.push([s,f[0],f.length]);Object.assign(mo,q);wk.push(...(WIND[s]||WIND._));for(const k in wl)wl[k].push(...(Array.isArray(t[k])?t[k]:[[f[0],t[k]],[f[f.length-1]-.5,t[k]]]));}
 const F=own.flatMap(([,f0,n])=>Array.from({length:n},(_,i)=>f0+i)),n=F.length,dy=dynamics(mo,F),sub=o.sub||undefined;
 const sk={...SK0,...SKIRT[parts[0]]},X=outfit(o),{C,D}=X,H=hairRig({loose:o.hair||2}),B=bowRig({loose:o.bow||3}),W=makeWind(o.seed||3),w=dressWeights(D),ble=26,set=o.settle||22,Z=[0,0,0],UP=[0,1,0];
 const eh={t:0},eb={t:0,cd:1,ct:.05,selfT:.0045},t0=Date.now(),th=f=>['th','tb','lap'].map(k=>at(wl[k],f));
 // one film frame: poses, wind rows and roofs at its start and its end
 const step=(A,Bf,wa,wb,ta,tb,om,al,up)=>{const g=V.mul(up,-9.8);stepDress(X,A,Bf,wa,wb,sk,ta,tb,{g,om,al,sub});if(o.bare)return;
  const Wv=W(wb.slice(0,3),wb[3]),ww=(x,y,z,T,out)=>{Wv(x,y,z,T,out);out[0]-=om[1]*z-om[2]*y;out[1]-=om[2]*x-om[0]*z;out[2]-=om[0]*y-om[1]*x;},c=headCols(A,Bf,H.G);Object.assign(eh,{g,wind:ww,om,al,cols:c,frames:[[A.O[3],Bf.O[3]]]});H.C.step(eh,16);Object.assign(eb,{g,wind:ww,om,al,cols:[c[0]],frames:[[A.O[3],Bf.O[3]]]});B.C.step(eb,24);};
 getDressed(X,{sub,watch:o.watchAll?o.watch:null});
 // hair and bow start combed on the head
 {const T=RIG.pose(P0)[3];for(const K of[H.C,B.C]){const x=K.x;for(let i=0;i<K.n;i++)x.set(M.pt(T,[x[3*i],x[3*i+1],x[3*i+2]]),3*i);}}
 const PF=F.map(f=>({...RIG.DEF,...mo[f].P})),fr=(P,br)=>{const O=RIG.pose(P);return{O,P:O[1],q:0,br:br||[1,1,0,0]};},w0=spline(wk,F[0]),b0=mo[F[0]].b||[1,1,0,0];let last=fr(P0),lw=REST,lt=WALL;
 for(let i=0;i<ble+set;i++){const e=sstep(0,1,(i+1)/ble),nx=fr(lerpP(P0,PF[0],e),V.mix([1,1,0],b0,e).concat(mix(0,b0[3],e))),nw=w0.map((v,c)=>mix(REST[c],v,e)),nt=V.mix(WALL,th(F[0]),e);step(last,nx,lw,nw,lt,nt,Z,Z,V.norm(V.mix(UP,dy.up[0],e)));last=nx;lw=nw;lt=nt;o.watch?.(C,nx,i-ble-set);}
 const name=s=>o.tag?(parts.length>1?o.tag+'_'+s:o.tag):s,out=own.map(([s])=>fs.openSync(CACHE+`/sim_${name(s)}.part`,'w')),nd=3*D.n,ng=3*H.C.n,nb=3*B.C.n,buf=new Float32Array(nd+ng+nb);
 const save=S=>{unpose(C.x,S.O,w,D.n,buf);const inv=M.invRigid(S.O[3]);let q=nd;for(const K of[H.C,B.C]){const x=K.x;for(let i=0;i<K.n;i++){buf.set(M.pt(inv,[x[3*i],x[3*i+1],x[3*i+2]]),q);q+=3;}}all.push(buf.slice());poses.push(S);};
 const all=[],poses=[];
 const t1=Date.now(),sum={p95:0,p99:0,max:0,rms:0};for(let i=0;i<n;i++){const S=fr(PF[i],mo[F[i]].b);S.f=F[i];if(i){const k=spline(wk,F[i]),t=th(F[i]);step(last,S,lw,k,lt,t,dy.om[i],dy.al[i],dy.up[i]);lw=k;lt=t;}last=S;save(S);o.watch?.(C,S,F[i]);const s=C.stats();if(!(s.rms<20))throw new Error('the dress simulation broke at frame '+F[i]);for(const q in sum)sum[q]=q==='max'?Math.max(sum[q],s[q]):sum[q]+s[q]/n;if(i%40===39||i===n-1)console.log(shot,F[i],JSON.stringify(s),((Date.now()-t1)/(i+1)).toFixed(0)+' ms/frame');}
 const cm=calm(all.map(b=>b.subarray(0,nd)),poses,w,D.n,X,o.calm??CALM);all.forEach((b,i)=>{b.set(cm.R[i]);const S=poses[i],part=own.findIndex(([,f0,m])=>S.f>=f0&&S.f<f0+m);fs.writeSync(out[part],Buffer.from(b.buffer,b.byteOffset,b.byteLength));o.final?.(cm.P[i],S,S.f);});console.log('set outside again',(100*cm.hit).toFixed(1)+' % of the points');
 own.forEach(([s,f0,m],k)=>{fs.closeSync(out[k]);fs.renameSync(CACHE+`/sim_${name(s)}.part`,CACHE+`/sim_${name(s)}.f32`);fs.writeFileSync(CACHE+`/sim_${name(s)}.json`,JSON.stringify({f0,n:m,nd,ng,nb}));});{const t=CACHE+'/dress_w.'+process.pid;fs.writeFileSync(t,Buffer.from(w.buffer));fs.renameSync(t,CACHE+'/dress_w.f32');}console.log(parts.join('+'),'done',n,'frames',((Date.now()-t0)/1000).toFixed(0)+' s','stretch mean p95 '+(sum.p95*100).toFixed(1)+' %, p99 '+(sum.p99*100).toFixed(1)+' %, largest '+(sum.max*100).toFixed(0)+' %, speed '+sum.rms.toFixed(2)+' m/s');}
if(process.argv[1]?.endsWith('simshots.mjs')){const[,,s,r]=process.argv;run(s,r?(([a,b])=>Array.from({length:b-a+1},(_,i)=>a+i))(r.split('-').map(Number)):null,{tag:process.env.TAG});}
