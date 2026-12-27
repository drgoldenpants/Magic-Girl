// ---------- the one flight: the back and the sides of her skirt stream in the wind ----------
// Worked out once with the cloth solver of the project (tools/rider/windsim.mjs) for every picture of the film: threads, weight, bending, the air on every triangle (AIRWAY, 27n), the way the broom swings under the cloth,
// the straw, her legs. The file holds how far every point is from where the seat lays it (27k); at the belt, in her lap and where she sits that is nothing. A pure function of the picture; the short film never comes here.
//   node tools/rider/winddump.cjs page.html folder 3 0-5094 (in stretches), catdump.cjs page.html folder/cat 3 0-1620, windsim.mjs folder a.f32 0 1839 (and so on), windcalm.mjs folder a.f32,b.f32 all.f32, windpack.py folder/head.json all.f32 assets/dress_wind.bin.gz 220 0
// To be worked out again for the pictures in which her way, her pose or the broom change.
const DRESSWIND={
 on:true,
 sim(){if(this.S!==undefined)return this.S;const b=typeof ASSET!=='undefined'&&ASSET[this.file||'dress_wind.bin'];if(!b)return this.S=null;const S=new RiderSim(b),s=S.s.wind;let a=0;S.id=Uint32Array.from(S.h.id,d=>a+=d);S.v=new Float32Array(3*s.n);
  // where the main movements alone would be more than 7 mm off, the rest is written down point by point (tools/rider/windpack.py): how many in each picture, which, how far
  const F=S.h.fix;if(F){let o=4+new DataView(b).getUint32(0,true)+F.at;const up=x=>x+3&~3,c=new Uint16Array(b,o,S.nf);o+=up(2*S.nf);const j=new Uint16Array(b,o,F.n);o+=up(2*F.n);S.fix={a:new Uint32Array(S.nf+1),j,d:new Int8Array(b,o,3*F.n)};for(let i=0;i<S.nf;i++)S.fix.a[i+1]=S.fix.a[i]+c[i];}return this.S=S;},
 rest(S,v){const F=S.fix;if(!F)return;const r=S.row(v),i=floor(r),t=r-i,put=(f,w)=>{if(w<=0)return;for(let q=F.a[f],k=0;q<F.a[f+1];q++){k+=F.j[q];const x=3*k;S.v[x]+=w*F.d[q];S.v[x+1]+=w*F.d[q+F.j.length];S.v[x+2]+=w*F.d[q+2*F.j.length];}};put(i,(1-t)*.001);put(min(i+1,S.hi),t*.001);},
 // how far the points of the fine mesh are from the seat in picture v of the film. The points are those of the coarse mesh, the ones between follow as in the dress itself
 far(D,v,o){const S=this.sim(),d=this.d&&this.d.length===3*D.n0?this.d:this.d=new Float32Array(3*D.n0);S.eval('wind',v,S.v);this.rest(S,v);for(let i=0;i<S.id.length;i++){const j=3*S.id[i],k=3*i;d[j]=S.v[k];d[j+1]=S.v[k+1];d[j+2]=S.v[k+2];}return D.S.run(d,3,o);},
 // the back lies on the bare stick like a tent, never lower than the wood: as overStick in tools/rider/windsim.mjs, for every point of the fine mesh and after the packing
 tent(D,P,B,l,sh){const I=B?M.invRigid(B):null,u=B?[B[4],B[5],B[6]]:[0,1,0],R=D.RF;for(let c=0;c<l.length;c++){const i=3*l[c];if(R[i+2]<.4*abs(R[i]))continue;const p=I?M.pt(I,[P[i],P[i+1],P[i+2]]):[P[i],P[i+1],P[i+2]];if(p[2]<.10||p[2]>.95||abs(p[0])>.075)continue;const h=.026-.10*(p[0]/.075)**2;if(p[1]>=h||p[1]<-.09)continue;
  const w=sh*(h-p[1])*sstep(-.09,-.05,p[1])*sstep(.10,.16,p[2]);P[i]+=u[0]*w;P[i+1]+=u[1]*w;P[i+2]+=u[2]*w;}},
 // which picture of the film picture n of the journey is: the wind is kept by the film's own count. Not DRESSSEAT.clock, which knows nothing of the places where the film runs at another pace (69c: V 4725 to 4845, 4985)
 film(n){if(!TEMPO.own)return DRESSSEAT.clock(n);if(!this.T){const L=[];for(let v=0;v<TEMPO.length();v++)L.push([TEMPO.at(v),v]);this.T=L.sort((a,b)=>a[0]-b[0]);}const T=this.T;let a=0,b=T.length-1;if(n<=T[0][0])return T[0][1];if(n>=T[b][0])return T[b][1];while(b-a>1){const c=(a+b)>>1;if(T[c][0]<=n)a=c;else b=c;}
  const[p,v]=T[a],[q,w]=T[b],f=(n-p)/(q-p||1);return w===v+1?v+f:f<.5?v:w;},
 // share: only inside the pictures that were worked out
 share(v,S){return S.h.shots.some(([,a,n])=>v>a-.6&&v<a+n-.4)?1:0;},
 add(D,P,Q,it,n){const S=this.on&&this.sim();if(!S)return;const v=this.film(n),sh=DRESSSEAT.share(it)*this.share(v,S);if(sh<=0)return;const L=3*D.nf,A=this.A&&this.A.length===L?this.A:this.A=new Float32Array(L);this.far(D,v,A);
  const o=new Float32Array(7),B=DRESSSEAT.table(it,n),g=DRESSSEAT.GAP,l=DRESSFOLD.at(D).l,z0=.40+(BROOMBACK.at(it)||0);for(let i=0;i<L;i++)P[i]+=sh*A[i];
  // between the points of the coarse mesh the cloth may still dip into the straw: out of it
  for(let u=0;u<l.length;u++){const j=3*l[u],z=P[j+2];if(z<z0||A[j]===0&&A[j+1]===0)continue;B.read(z,o);const r=o[3]+g,H=o[4]+g,ex=(P[j]-o[1])/r,ey=(P[j+1]-o[2])/H,d=Math.sqrt(ex*ex+ey*ey)+1e-6;if(d<1.02&&d>.3){P[j]=o[1]+ex/d*1.02*r;P[j+1]=o[2]+ey/d*1.02*H;}}
  this.tent(D,P,it.P&&it.P.broomM,l,sh);},
};
// ---- the garment of the one flight is a little shorter than the skirt that was sewn: hem a little under her knees. In the wind (above) that is in the cloth already; where another cloth is worn (start, landing) every point
// takes the place that lies a little higher in the same cloth, so it falls and folds as before. Standing, the hem lies 4 to 13 cm under her knees (tools/rider/lengthcheck.cjs); with .775, as long along the cloth as LONG in tools/rider/windsim.mjs, it ended at the knee and her shorts showed
const DRESSSHORT={k:.94,v0:.10,
 net(D){if(D.sho)return D.sho;const F=[],n=D.n0,R=D.RF,W=D.WF,m=RID.dress===D?parseMesh('rider_dress.bm').idx:[],B=Array.from({length:72},()=>[]),a=new Float32Array(n),v=new Float32Array(n),ok=new Uint8Array(n),bn=x=>((floor((x/TAU+.5)*72)%72)+72)%72;
  for(let i=0;i<n;i++){a[i]=Math.atan2(R[3*i],R[3*i+2]);v[i]=(.255-R[3*i+1])/.415;ok[i]=R[3*i+1]<.245&&W[6*i+2]+W[6*i+3]+W[6*i+4]+W[6*i+5]<.3?1:0;}
  for(let t=0;t<m.length;t+=3){if(!ok[m[t]]||!ok[m[t+1]]||!ok[m[t+2]])continue;const s=new Set();for(let c=0;c<3;c++){const b=bn(a[m[t+c]]);s.add(b);s.add((b+1)%72);s.add((b+71)%72);}for(const b of s)B[b].push(t);}
  for(let i=0;i<n;i++){if(!ok[i]||v[i]<=this.v0)continue;const y=this.v0+(v[i]-this.v0)*mix(1,this.k,sstep(this.v0,this.v0+.25,v[i]));let e0=1e9,b=null;for(const t of B[bn(a[i])]){const p=m[t],q=m[t+1],r=m[t+2],w=j=>{const d=a[j]-a[i];return d-TAU*Math.round(d/TAU);},ax=w(p),bx=w(q),cx=w(r),ay=v[p]-y,by=v[q]-y,cy=v[r]-y,A=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(abs(A)<1e-12)continue;
    const wa=(bx*cy-cx*by)/A,wb=(cx*ay-ax*cy)/A,wc=1-wa-wb,e=-min(0,wa,wb,wc);if(e<e0){e0=e;b=[p,q,r,wa,wb,wc];if(!e)break;}}if(!b||e0>.5)continue;const s=[3,4,5].map(c=>max(0,b[c])),z=s[0]+s[1]+s[2];F.push([i,b[0],b[1],b[2],s[0]/z,s[1]/z,s[2]/z]);}
  return D.sho=F;},
 to(D,X,k){const F=this.net(D),d=this.d&&this.d.length===3*D.n0?this.d:this.d=new Float32Array(3*D.n0),o=this.o&&this.o.length===3*D.nf?this.o:this.o=new Float32Array(3*D.nf);d.fill(0);for(const[i,p,q,r,a,b,c]of F)for(let e=0;e<3;e++)d[3*i+e]=k*(a*X[3*p+e]+b*X[3*q+e]+c*X[3*r+e]-X[3*i+e]);D.S.run(d,3,o);for(let i=0;i<o.length;i++)X[i]+=o[i];}};
{const own=HEMSAFE.run;HEMSAFE.run=function(D,P,Q,it){own.call(this,D,P,Q,it);const W=DRESSWIND,S=W.on&&W.sim(),sh=it&&it.kind==='rider2'&&S&&DRESSSEAT.on?DRESSSEAT.share(it)*W.share(W.film(DRESSSEAT.n),S):0;if(sh<1&&W.on){DRESSSHORT.to(D,P,1-sh);DRESSSHORT.to(D,Q,1-sh);}};}
// The wind was worked out from the seat as it is laid with the broom in its old place (winddump.cjs reads it so); the same seat has to lie under it here, not the one for the broom that stands farther back (BROOMBACK, 27q). Checked by tools/rider/seatcheck.cjs
{const own=DRESSSEAT.lay;DRESSSEAT.lay=function(D,X,it,O,n){const W=DRESSWIND,S=W.on&&W.sim(),k=BROOMBACK.on;if(S&&W.share(W.film(n),S)>0)BROOMBACK.on=false;try{own.call(this,D,X,it,O,n);}finally{BROOMBACK.on=k;}DRESSWIND.add(D,X,null,it,n);};
 // the blur of movement: where the cloth was half a picture ago
 const run=DRESSSEAT.run;DRESSSEAT.run=function(D,P,Q,it){run.call(this,D,P,Q,it);const W=DRESSWIND,S=this.on&&W.on&&it&&it.kind==='rider2'&&W.sim();if(!S)return;const v=W.film(this.n),sh=this.share(it)*W.share(v,S);if(sh<=0||!W.A)return;
  const B=W.B&&W.B.length===W.A.length?W.B:W.B=new Float32Array(W.A.length);W.far(D,v-.5,B);for(let i=0;i<B.length;i++)Q[i]+=sh*(B[i]-W.A[i]);};}
