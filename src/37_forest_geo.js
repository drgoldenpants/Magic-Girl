// ---------- night forest: geometry (pure functions, also run under node by tools/bake_forest.js for the light bake) ----------
// Trunks, roots and vines are tubes around measured centre lines; everything between them is grown from seeded rules.
// The recovered space is rigid but shrinks along the flight: q = units per metre at a place.
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x);};
// value noise from a table (the shared noise3 is ten times slower, and the fine meshes need millions of values)
const FNT=(()=>{const R=rng(7741),T=new Float32Array(32768);for(let i=0;i<32768;i++)T[i]=R();return T;})();
const fnoise=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z);let u=x-i,v=y-j,w=z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w);const a=i&31,b=(i+1)&31,c=(j&31)<<5,d=((j+1)&31)<<5,e=(k&31)<<10,f=((k+1)&31)<<10,T=FNT,p=T[a|c|e],q=T[a|d|e],r=T[a|c|f],s=T[a|d|f],g=p+(T[b|c|e]-p)*u,h=q+(T[b|d|e]-q)*u,l=r+(T[b|c|f]-r)*u,m=s+(T[b|d|f]-s)*u,n=g+(h-g)*v;return n+(l+(m-l)*v-n)*w;};
const Wood={
 mesh(){return{P:[],N:[],U:[],K:[],I:[],C:[]};},
 // refined twin of a mesh: vertices look their light up in the coarse cell B = [first vertex, row length, u, v]; Y = place on the round section in metres, R = [first index, trunk]
 twin(){const G=this.mesh();G.B=[];G.Y=[];G.R=[];G.cur=0;return G;},
 // tube around [x,y,z,r] points; o: q scale, ds ring spacing, seg, ridge/rough strength, floor(x,z) for the flare of the foot, lobes [dir x, dir z, height (m), size] where roots leave, cap [start,end], kind 0 bark 2 vine, clear(control,x,y,z) distance to the camera path: bumps and flares give way to it, res vertex spacing of the drawn mesh in metres, burl size of its knots and lumps
 tube(G,P,o={}){const Q=o.q||1,K=[],c0=o.ctl==null?-1:o.ctl;let L=0,rm=0;P.forEach((q,i)=>{if(i)L+=Math.hypot(q[0]-P[i-1][0],q[1]-P[i-1][1],q[2]-P[i-1][2])/Q+1e-4;K.push([L,...q]);rm+=q[3]/P.length/Q;});
  const co=s=>{if(o.fix!=null)return o.fix;if(c0<0)return -1;let a=0;while(a<K.length-2&&K[a+1][0]<s)a++;return c0+a+clamp((s-K[a][0])/(K[a+1][0]-K[a][0]),0,1);};
  const ds=o.ds||clamp(rm*.42,.10,.29),n0=max(2,Math.ceil(L/ds)),m0=o.seg||clamp(Math.round(rm*TAU/.165),6,42),kk=G.B&&o.res?clamp(Math.ceil(max(L/n0,rm*TAU/m0)/o.res-.15),1,7):1,n=n0*kk,m=m0*kk,sd=(o.seed||1)*3.17,W=m+1,b0=G.P.length/3,X=new Float64Array((n+1)*W*3),rr=new Float32Array((n+1)*W),F=o.floor,lb=o.lobes||[],CU=new Float64Array(W),SU=new Float64Array(W),ec=new Float64Array(n+1);let N=null;for(let j=0;j<=m;j++){CU[j]=cos((j%m)/m*TAU);SU[j]=sin((j%m)/m*TAU);}
  const cb=G.cur||0,cell=(i,j)=>{if(!G.B)return;const a=min(n0-1,floor(i/kk)),b=min(m0-1,floor(j/kk));G.B.push(cb+a*(m0+1)+b,m0+1,i/kk-a,j/kk-b);};if(G.B)G.cur+=(n0+1)*(m0+1)+((o.cap&&o.cap[0]?1:0)+(o.cap&&o.cap[1]?1:0))*(m0+2);
  // knots: [place along, angle, height, width] in metres
  const bu=(o.burl||0)*Math.min(1,rm*2.2),KN=[];if(bu)for(let i=0;i<L*1.3;i++){const a=hash3(i,sd,1.7),b=hash3(i,sd,5.1),c=hash3(i,sd,9.3);KN.push([L*(i+a)/(L*1.3),b*TAU,(.05+.13*c*c)*bu,.10+.19*hash3(i,sd,3.3)]);}
  const kr=clamp(rm*2.7,.9,2.2),rid=(o.ridge==null?.13:o.ridge),ro=(o.rough==null?.18:o.rough),tw=(o.twist==null?.35:o.twist);
  for(let i=0;i<=n;i++){const s=L*i/n,q=spline(K,s),a=spline(K,max(0,s-L*.01-.01)),b=spline(K,min(L,s+L*.01+.01)),T=V.norm([b[0]-a[0],b[1]-a[1],b[2]-a[2]]);if(!N){N=abs(T[1])>.8?[1,0,0]:[0,1,0];}N=V.norm(V.sub(N,V.mul(T,V.dot(N,T))));const B=V.cross(T,N),h=F?max(0,q[1]-F(q[0],q[2]))/Q:9,fl=F?exp(-h/(.24+rm*.40)):0,cap=o.cap?(o.cap[0]&&i===0?.55:o.cap[1]&&i===n?.55:1):1,e0=ec[i]=co(s),r0=max(.004*Q,q[3]);
   const nr=o.clear&&o.clear(e0,q[0],q[1],q[2])-1.9*r0/Q-.45<1.75,kn=[];for(const k of KN){const e=(s-k[0])/k[3];if(e*e<5)kn.push(k[1],k[2]/bu,rm/k[3],e*e);}
   const LB=[];if(h<3)for(const l of lb){const v=Math.pow(h/l[2],1.4);if(v<4)LB.push(l[0],l[1],l[3]*exp(-v));}
   for(let j=0;j<=m;j++){const C=CU[j],S=SU[j],u=(j%m)/m*TAU,ut=u+s*tw,c=cos(ut),sn=sin(ut),dx=N[0]*C+B[0]*S,dy=N[1]*C+B[1]*S,dz=N[2]*C+B[2]*S,n1=fnoise(c*1.15+sd,sn*1.15+sd,s*.62),n2=fnoise(c*kr+sd+7,sn*kr,s*.42+sd),n3=fnoise(c*kr*1.7+3,sn*kr*1.7+sd,s*.95),e2=1-abs(2*n3-1);let e=1-abs(2*n2-1);
    let R=r0*(1+ro*(n1-.5)*1.5+rid*(e*e-.35)*1.35+rid*.45*(e2-.5));
    if(fl>.01||LB.length){let w=1;if(nr)w=ease((o.clear(e0,q[0]+dx*R,q[1]+dy*R,q[2]+dz*R)-.5)/1.2);if(w>0){R*=1+fl*w*(.10+.16*n2);for(let l=0;l<LB.length;l+=3){let d=dx*LB[l]+dz*LB[l+1];if(d>0){d*=d;d*=d;R+=w*LB[l+2]*d*d*(.75+.5*n3);}}}}R*=cap;
    if(bu){const x=c*rm,y=sn*rm,a1=fnoise(x*2.3+sd,y*2.3+4,s*1.35),a2=fnoise(x*5.6+7,y*5.6+sd,s*2.9+sd),a3=fnoise(x*11.+sd,y*11.+1,s*5.),pl=Math.pow(min(1,abs(a2-.5)*5.),.7);let d=(a1-.5)*.17+(pl-.6)*.034+(a3-.5)*.022;for(let k=0;k<kn.length;k+=4){let v=abs(u-kn[k]);v=min(v,TAU-v)*kn[k+2];const w=kn[k+3]+v*v;if(w<6)d+=kn[k+1]*exp(-w)*(1-.62*exp(-w*7));}R+=d*bu*Q;e=clamp(.52+d*4.6+(e-.5)*.45);}
    const k=(i*W+j)*3;X[k]=q[0]+dx*R;X[k+1]=q[1]+dy*R;X[k+2]=q[2]+dz*R;rr[i*W+j]=e;
    if(nr)for(let a=0;a<24&&o.clear(e0,X[k],X[k+1],X[k+2])<.42;a++)for(let b=0;b<3;b++)X[k+b]=q[b]+(X[k+b]-q[b])*.94;}}
  // normals from the displaced surface, outward by the first ring
  let sg=1;{const c=[0,0,0];for(let j=0;j<m;j++)for(let k=0;k<3;k++)c[k]+=X[j*3+k]/m;const a=0,b=W*3,g=(m-1)*3,d=3,x1=X[b]-X[a],y1=X[b+1]-X[a+1],z1=X[b+2]-X[a+2],x2=X[d]-X[g],y2=X[d+1]-X[g+1],z2=X[d+2]-X[g+2];if((X[0]-c[0])*(y1*z2-z1*y2)+(X[1]-c[1])*(z1*x2-x1*z2)+(X[2]-c[2])*(x1*y2-y1*x2)<0)sg=-1;}
  const uk=max(1,Math.round(rm*TAU))/m,kd=o.kind||0;let tc=1,ts=0;
  for(let i=0;i<=n;i++){const s=L*i/n;if(G.B){tc=cos(s*tw)*rm;ts=sin(s*tw)*rm;}for(let j=0;j<=m;j++){const k=(i*W+j)*3,a=(max(i-1,0)*W+j)*3,b=(min(i+1,n)*W+j)*3,c=(i*W+(j===0?m-1:j-1))*3,d=(i*W+(j===m?1:j+1))*3,x1=X[b]-X[a],y1=X[b+1]-X[a+1],z1=X[b+2]-X[a+2],x2=X[d]-X[c],y2=X[d+1]-X[c+1],z2=X[d+2]-X[c+2],x=y1*z2-z1*y2,y=z1*x2-x1*z2,z=x1*y2-y1*x2,l=sg/(Math.sqrt(x*x+y*y+z*z)||1);G.P.push(X[k],X[k+1],X[k+2]);G.N.push(x*l,y*l,z*l);G.U.push(j*uk,s);G.K.push(kd,rr[i*W+j]);G.C.push(ec[i]);if(G.B){G.Y.push(CU[j]*tc-SU[j]*ts,SU[j]*tc+CU[j]*ts);cell(i,j);}
   if(i<n&&j<m){const v=b0+i*W+j;G.I.push(v,v+1,v+W,v+1,v+W+1,v+W);}}}
  const at=(i,j)=>{const k=(i*W+j)*3;return[X[k],X[k+1],X[k+2]];};
  const caps=i=>{const c=[0,0,0];for(let j=0;j<m;j++)for(let k=0;k<3;k++)c[k]+=X[(i*W+j)*3+k]/m;const q0=spline(K,i?L-.02:0),q1=spline(K,i?L:.02),T=V.mul(V.norm(V.sub(q1,q0)),i?1:-1),b=G.P.length/3,r=q0[3];const s=L*i/n;const ce=ec[i];for(let j=0;j<=m;j++){const p=at(i,j);G.C.push(ce);cell(i,j);if(G.B)G.Y.push(CU[j]*rm,SU[j]*rm);G.P.push(...p);G.N.push(...T);const a=j/m*TAU;G.U.push(cos(a)*r/Q,sin(a)*r/Q);G.K.push(3,1);}G.C.push(ce);cell(i,0);if(G.B)G.Y.push(0,0);G.P.push(...V.mad(c,T,r*.10));G.N.push(...T);G.U.push(0,0);G.K.push(3,0);for(let j=0;j<m;j++)G.I.push(b+j,b+j+1,b+m+1);};
  if(o.cap&&o.cap[0])caps(0);if(o.cap&&o.cap[1])caps(n);return G;},
 // a limb that forks; leaves are collected as clusters [x,y,z,radius]; lengths in metres times q, ok(p) keeps limbs out of the flight path
 limb(G,C,p,d,r,len,lev,R,o){const Q=o.q||1,n=lev>0?4:3,P=[[...p,r]];let q=p.slice(),D=d.slice();const bend=[(R()-.5)*.55,.10+.28*R(),(R()-.5)*.55];
  for(let i=1;i<=n;i++){D=V.norm([D[0]+bend[0]*.5+(R()-.5)*.42,D[1]+bend[1]*.4+(R()-.5)*.34,D[2]+bend[2]*.5+(R()-.5)*.42]);q=V.mad(q,D,len/n);P.push([...q,r*(1-.62*i/n)]);}
  if(o.ok&&!P.every(a=>o.ok(a)))return;
  this.tube(G,P,{q:Q,fix:o.fix,ds:len/Q/n/(lev>1?1.7:1.2),seg:lev>1?7:lev>0?5:4,seed:1+floor(R()*900),ridge:.10,rough:.20});
  if(lev>0){const k=lev>1?3+(R()<.5?1:0):2+(R()<.6?1:0);for(let i=0;i<k;i++){const t=i===0?1:.35+.6*R(),a=min(n-1,floor(t*n-1e-6)),u=t*n-a,A=P[a],B=P[a+1],b=[mix(A[0],B[0],u),mix(A[1],B[1],u),mix(A[2],B[2],u)],dir=V.norm(V.sub(B.slice(0,3),A.slice(0,3)));let e;do{e=V.norm([R()-.5,R()-.35,R()-.5]);}while(abs(V.dot(e,dir))>.75);const f=V.norm(V.add(V.mul(dir,.75),V.mul(e,.35+.55*R())));this.limb(G,C,b,f,max(.012*Q,mix(A[3],B[3],u)*.72),len*(.55+.25*R()),lev-1,R,o);}}
  if(lev<=1&&C)for(let i=1;i<P.length;i++)if(R()<(o.leaf||1)*(lev?.5:1))C.push([P[i][0]+(R()-.5)*.3*Q,P[i][1]+(R()-.4)*.3*Q,P[i][2]+(R()-.5)*.3*Q,(.30+.34*R())*Q]);},
 vine(G,p,len,R,r=.018){const P=[[...p,r]];const a=R()*TAU,s=.10+.25*R();for(let i=1;i<=4;i++)P.push([p[0]+cos(a)*s*i/4*len*.4+(R()-.5)*.10,p[1]-len*i/4,p[2]+sin(a)*s*i/4*len*.4+(R()-.5)*.10,r*(1-.12*i)]);this.tube(G,P,{ds:len/6,seg:3,ridge:0,rough:0});},
 // whole tree in metres, foot at the origin
 tree(R,o={}){const G=this.mesh(),C=[],r=.30+.30*R(),H=1.9+2.1*R(),P=[];let x=0,z=0,a=R()*TAU;const le=.25+.55*R();for(let i=0;i<=5;i++){const t=i/5,b=a+t*2.2*(R()-.5);P.push([x,H*t-.25,z,r*(1.12-.35*t)]);x+=cos(b)*le*H/5*(.4+R());z+=sin(b)*le*H/5*(.4+R());}
  this.tube(G,P,{ds:.42,seg:9,seed:1+floor(R()*900),floor:()=>0,ridge:.16,rough:.30});const q=P[5],n=2+floor(R()*2.6),ph=R()*TAU;
  for(let i=0;i<n;i++){const b=ph+i/n*TAU+(R()-.5)*.7,up=.55+.8*R();this.limb(G,C,q.slice(0,3),V.norm([cos(b),up,sin(b)]),r*(.52+.22*R()),2.3+1.7*R(),2,R,{leaf:o.leaf||1});}
  const m=C.length;for(let i=0;i<4;i++){const c=C[floor(R()*m)];if(c)this.vine(G,[c[0],c[1],c[2]],.9+1.9*R(),R);}
  return{G,C};},
 // roots: plan [direction, height where it leaves the trunk, length, radius] around the foot; the trunk swells towards them, then every root runs out over the ground and into it
 rootPlan(P,g,o){const n=P.length,low=P[0][1]<P[n-1][1],id=k=>low?k:n-1-k,R=rng(o.seed),Q=o.q;let a=0;while(a<n-2&&P[id(a)][1]-g(P[id(a)][0],P[id(a)][2])<.12*Q)a++;const c=P[id(a)];if((c[1]-g(c[0],c[2]))/Q>1.3)return null;
  const rf=c[3]/Q,N=clamp(Math.round(4+rf*4.5+R()*1.5-(o.far?2:0)),4,9),ph=R()*TAU,L=[];
  for(let i=0;i<N;i++){const f=ph+(i+(R()-.5)*.6)/N*TAU,up=(.38+.95*R()*R()+.25*R())*min(1.3,.45+rf),len=(.55+1.05*R())*min(1.4,.45+rf),r0=min(c[3]*(.30+.24*R()),.34*Q);L.push({f,up,len,r0,m:4+floor(R()*2),tw:(R()-.5)*.35,j:[...Array(12)].map(()=>R()),s:o.seed+i*3+1});}
  return{c,at:id(a),L,lobes:L.map(l=>[cos(l.f),sin(l.f),l.up*1.05,l.r0*1.15])};},
 roots(G,T,g,o){const Q=o.q,c=T.c;for(const l of T.L){let f=l.f,d=c[3]*1.22+.14*Q,r=l.r0*.62;const q=[],put=(d,y,r)=>{const x=c[0]+cos(f)*d,z=c[2]+sin(f)*d;q.push([x,g(x,z)+y*Q,z,r]);};
   put(c[3]*.45,l.up,l.r0*.8);put(c[3]*.98,l.up*.44,l.r0*.80);put(d,.01+.08*l.r0/Q,l.r0*.62);
   for(let j=1;j<=l.m;j++){f+=l.tw+(l.j[j*2]-.5)*.42;d+=l.len/l.m*Q;r*=.74;const h=r/Q;put(d,j===l.m?-.08-h:h*(-.10-.75*j/l.m+.9*(l.j[j*2+1]-.5)),max(.016*Q,r));}
   this.tube(G,q,{q:Q,seed:l.s,fix:o.ctl+T.at,ds:o.far?.26:.15,seg:o.far?5:7,ridge:.22,rough:.45,twist:.5,clear:o.clear,res:o.res,burl:1.6});}},
 // continue a trunk into the floor
 foot(P,g,Q){const n=P.length,a=P[n-2],b=P[n-1];let d=V.norm(V.sub(b.slice(0,3),a.slice(0,3))),q=b.slice(0,3),r=b[3];const O=P.slice();for(let i=0;i<8;i++){const h=(q[1]-g(q[0],q[2]))/Q;if(h<-.30)break;d=V.norm([d[0]*.72,min(d[1],-.25)*.8-.45,d[2]*.72]);q=V.mad(q,d,clamp(h*.55+.3,.35,.9)*Q);r*=1.03;O.push([...q,r]);}return O;},
 // continue the last point by len metres, thinning by the factor th
 grow(P,len,R,Q,th=.62,up=.25){const n=P.length,a=P[n-2],b=P[n-1];let d=V.norm(V.sub(b.slice(0,3),a.slice(0,3))),q=b.slice(0,3),r=b[3];const O=P.slice(),k=max(1,Math.round(len/.7));for(let i=1;i<=k;i++){d=V.norm([d[0]+(R()-.5)*.35,d[1]+(R()-.5+up)*.3,d[2]+(R()-.5)*.35]);q=V.mad(q,d,len*Q/k);O.push([...q,r*mix(1,th,i/k)]);}return{P:O,d,q,r:r*th};}
};
// local scale along the flight: q(z) units per metre, y(z) height of the flight in metres, and floor coordinates in metres [u,v] for textures
function forestScale(S){const T=S.pos.map(p=>[p[3],p[4]]).sort((a,b)=>a[0]-b[0]),a=T[0][0]-40,b=T[T.length-1][0]+40,n=160,k=new Float32Array(n+1),v=new Float32Array(n+1);const at=z=>{if(z<=T[0][0])return T[0][1];for(let i=1;i<T.length;i++)if(z<=T[i][0])return mix(T[i-1][1],T[i][1],(z-T[i-1][0])/max(1e-6,T[i][0]-T[i-1][0]));return T[T.length-1][1];};
 const h=(b-a)/n;for(let i=0;i<=n;i++){let s=0,w=0;for(let j=-6;j<=6;j++){const e=exp(-j*j/14);s+=e*at(a+(i+j*.8)*h);w+=e;}k[i]=s/w;}for(let i=1;i<=n;i++)v[i]=v[i-1]+(k[i]+k[i-1])*.5*h;const f=(A,z)=>{const x=clamp((z-a)/h,0,n-1e-4),i=floor(x);return mix(A[i],A[i+1],x-i);};const Y=S.pos.map(p=>[p[3],p[2]*p[4]]).sort((a,b)=>a[0]-b[0]),y=z=>{if(z<=Y[0][0])return Y[0][1];let i=0,j=Y.length-1;if(z>=Y[j][0])return Y[j][1];while(j-i>1){const m=(i+j)>>1;if(Y[m][0]<=z)i=m;else j=m;}return mix(Y[i][1],Y[j][1],(z-Y[i][0])/(Y[j][0]-Y[i][0]));};
 return{y,q:z=>1/f(k,z),v:z=>f(v,z),z:m=>{let i=0,j=n;while(j-i>1){const c=(i+j)>>1;if(v[c]<=m)i=c;else j=c;}return a+(i+(m-v[i])/(v[i+1]-v[i]))*h;},a,h,n,V:v,K:k};}
// masses of the distance: how much haze lies in front of a place of the clip tells how far away it is; tools/bake_forest_mass.py puts these depths of all frames together. 4 bit occupancy in metres along x, height above the flight, and flight -> smooth surface
function forestHull(idx,sc){const b=ASSET['l_h'+(idx+1)+'.bin'],v=new DataView(b),nx=v.getUint32(0,true),ny=v.getUint32(4,true),nz=v.getUint32(8,true),x0=v.getFloat32(12,true),y0=v.getFloat32(16,true),z0=v.getFloat32(20,true),s=v.getFloat32(24,true),u=new Uint8Array(b,28),N=nx*ny*nz,A=new Float32Array(N);for(let i=0;i<N;i++)A[i]=((i&1?u[i>>1]&15:u[i>>1]>>4)-7.5)/7.5;
 const P=[],G=[],I=[],S=[],id=new Int32Array(N).fill(-1),sx=1,sy=nx,sz=nx*ny,CO=[0,sx,sy,sy+sx,sz,sz+sx,sz+sy,sz+sy+sx],E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]],a=new Float32Array(8);
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const o=k*sz+j*sy+i;let m=0;for(let c=0;c<8;c++)if(A[o+CO[c]]>0)m++;if(m===0||m===8)continue;for(let c=0;c<8;c++)a[c]=A[o+CO[c]];let qx=0,qy=0,qz=0,n=0;for(const[c,d]of E){if(a[c]>0===a[d]>0)continue;const t=a[c]/(a[c]-a[d]);qx+=(c&1)+((d&1)-(c&1))*t;qy+=(c>>1&1)+((d>>1&1)-(c>>1&1))*t;qz+=(c>>2)+((d>>2)-(c>>2))*t;n++;}
  const nn=V.norm([a[0]+a[2]+a[4]+a[6]-a[1]-a[3]-a[5]-a[7],a[0]+a[1]+a[4]+a[5]-a[2]-a[3]-a[6]-a[7],a[0]+a[1]+a[2]+a[3]-a[4]-a[5]-a[6]-a[7]]),X=x0+(i+qx/n)*s,Y=y0+(j+qy/n)*s,Z=z0+(k+qz/n)*s,d=((fnoise(X*1.1+3,Y*.6,Z*1.1)-.5)*.30+(fnoise(X*2.7,Y*1.6+7,Z*2.7)-.5)*.30+(fnoise(X*6.1,Y*3.9+7,Z*6.1)-.5)*.14),zr=sc.z(Z+nn[2]*d),Q=sc.q(zr);id[o]=P.length/3;P.push((X+nn[0]*d)*Q,(Y+sc.y(zr)+nn[1]*d*.6)*Q,zr);G.push(...nn);}
 // S: first index of every slice along the flight
 for(let k=1;k<nz-1;k++){S.push(I.length);for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=k*sz+j*sy+i,a=A[o]>0;const quad=(p,q,r,t,f)=>{if(p<0||q<0||r<0||t<0)return;if(f)I.push(p,q,r,p,r,t);else I.push(p,r,q,p,t,r);};if(a!==A[o+sx]>0)quad(id[o-sy-sz],id[o-sz],id[o],id[o-sy],a);if(a!==A[o+sy]>0)quad(id[o-sx-sz],id[o-sx],id[o],id[o-sz],a);if(a!==A[o+sz]>0)quad(id[o-sx-sy],id[o-sy],id[o],id[o-sx],a);}}
 return{P,N:G,I,S,s,air:(x,y,z)=>{const Q=sc.q(z),i=Math.round((x/Q-x0)/s),j=Math.round((y/Q-sc.y(z)-y0)/s),k=Math.round((sc.v(z)-z0)/s);return i<0||j<0||k<0||i>=nx||j>=ny||k>=nz?1:A[k*sz+j*sy+i];}};}
// foliage cells, light patches and the free sight lines measured in the clip
function forestCells(idx){const b=ASSET['l_c'+(idx+1)+'.bin'],h=new Uint32Array(b.slice(0,16)),L=new Float32Array(b.slice(16,40)),u=new Uint8Array(b);let o=40;const rd=n=>{const r=[];const c=[];for(let a=0;a<3;a++){let p=0;const A=new Float32Array(n);for(let i=0;i<n;i++){p=(p+u[o+i]+256*u[o+n+i])&65535;A[i]=mix(L[a],L[a+3],p/65535);}o+=2*n;c.push(A);}const s=u.subarray(o,o+n),w=u.subarray(o+n,o+2*n);o+=2*n;for(let i=0;i<n;i++)r.push([c[0][i],c[1][i],c[2][i],s[i]/255,w[i]/255]);return r;};
 const leaf=rd(h[0]),sun=rd(h[1]),nx=h[2],nz=h[3],o0=o;return{leaf,sun,free:(i,j)=>i>=0&&j>=0&&i<nx&&j<nz?(u[o0+((j*nx+i)>>3)]>>(7-((j*nx+i)&7)))&1:0,nx,nz};}
// trunks: control points [x,y,z,radius] and their measured offsets at key frames (the filmed space is not quite rigid). The rooms are built with these; what is drawn stands still, see rest()
function forestWood(idx){const b=ASSET['l_t'+(idx+1)+'.bin'],v=new DataView(b),nt=v.getUint32(0,true),T=[],nm=TRACKS.land.L[idx].nm.split(' ');let o=4;for(let i=0;i<nt;i++){const t={n:nm[i],k:['trunk','branch','root','vine','log'][v.getUint8(o)],e:[v.getUint8(o+1)&3,v.getUint8(o+1)>>2],nc:v.getUint8(o+2),f:[]},nk=v.getUint8(o+3);o+=4;for(let k=0;k<nk;k++,o+=2)t.f.push(2800+v.getUint16(o,true));T.push(t);}
 o=(o+3)&~3;let c=0;for(const t of T){t.c=c;t.p=[];for(let i=0;i<t.nc;i++,o+=16)t.p.push([0,4,8,12].map(a=>v.getFloat32(o+a,true)));c+=t.nc;}for(const t of T){t.d=t.f.map(()=>{const d=new Float32Array(t.nc*4);for(let i=0;i<d.length;i++,o+=2)d[i]=v.getInt16(o,true)/250;return d;});}
 // small corrections read off the clip: shape(name, (control, key frame, [x,y,z,r]) -> change)
 const shape=(n,g)=>{const t=T.find(t=>t.n===n);if(t)t.d.forEach((d,k)=>{for(let j=0;j<t.nc;j++){const o=j*4,q=t.p[j].map((v,m)=>v+d[o+m]),e=g(j,t.f[k],q,t.nc);if(e)for(let m=0;m<4;m++)d[o+m]+=e[m];}});},key=(n,...f)=>{const t=T.find(t=>t.n===n);if(t)for(const x of f){let a=0;while(a<t.f.length&&t.f[a]<x)a++;if(!a||a===t.f.length||t.f[a]===x)continue;const u=(x-t.f[a-1])/(t.f[a]-t.f[a-1]);t.d.splice(a,0,t.d[a-1].map((v,i)=>v+(t.d[a][i]-v)*u));t.f.splice(a,0,x);}};
 if(idx===0){shape('stump',(j,f,q)=>[0,0,0,-.24*q[3]]);shape('arch1',(j,f,q)=>[0,0,0,-max(0,q[3]-mix(.80,.44,sstep(9,12,j)))]);shape('rt3',(j,f,q)=>[0,0,0,-max(0,q[3]-.38)]);shape('l21',(j,f,q)=>[0,0,0,-.42*q[3]]);
  key('log',2836,2841);shape('log',(j,f,q)=>f<2838&&j<4?[0,-[.30,.30,.18,.06][j],0,-[.25,.22,.14,.05][j]]:0);}
 if(idx===1){// the far end of the fallen trunk runs into the foot of the giant behind it; the giant behind it is slim above and shows light on its left
  const e=[[0,-.09,0,.36],[-.07,-.25,-.29,.52],[-.21,-.86,-.21,.50],[-.47,-1.75,-.16,.42],[-.54,-2.09,-.35,.30]];shape('paleL',(j,f,q)=>j>4?[...e[j-5].slice(0,3),e[j-5][3]-q[3]]:0);const w=[.58,.58,.58,.58,.58,.58,.50,.40,.28,.16,.07];shape('giant2',(j,f,q)=>j<11?[.85*w[j]*q[3],.17*w[j]*q[3],-.49*w[j]*q[3],-w[j]*q[3]]:0);}
 if(idx===1){shape('mossR2',(j,f,q)=>[.02,0,.48,0]);shape('r07',(j,f,q)=>[.95,-.27,.07,-.30*q[3]]);}
 // a limb that the clip shows only from afar sinks away before the camera reaches it
 if(idx===2){shape('far3f',(j,f,q)=>[0,0,0,-.22*q[3]]);shape('br03',(j,f)=>[0,-2.6*clamp((f-2984)/8,0,1),0,0]);{const t=T.find(t=>t.n==='y4R');shape('y4R',(j,f,q)=>j>7?[0,1,2].map(m=>t.p[7][m]-t.p[j][m]).concat(-.9*q[3]):0);}shape('twig',(j,f)=>{const s=f>3051?.11:f>3048?.05:0;return[.87*s,-.42*s,.28*s,0];});}
 return{T,nc:c,
  // the one place where the wood stands during the whole flight: mean of the measured offsets, those seen from near count most. cams: cameras of all frames, first frame a
  rest(cams,a){const N=c*4,s=new Float32Array(N),w=new Float32Array(c),o=new Float32Array(N);cams.forEach((m,n)=>{this.at(a+n,o);const v=m.vp;for(const t of T)for(let i=0;i<t.nc;i++){const k=(t.c+i)*4,p=t.p[i],x=p[0]+o[k],y=p[1]+o[k+1],z=p[2]+o[k+2],h=v[3]*x+v[7]*y+v[11]*z+v[15],e=h>.05?exp(-4*max(0,abs((v[0]*x+v[4]*y+v[8]*z+v[12])/h)-1)**2-4*max(0,abs((v[1]*x+v[5]*y+v[9]*z+v[13])/h)-1)**2):0,g=(e+1e-3)*Math.pow(max(.8,Math.hypot(x-m.pos[0],y-m.pos[1],z-m.pos[2])*m.ks),-4);w[t.c+i]+=g;for(let q=0;q<4;q++)s[k+q]+=g*o[k+q];}});
   for(let i=0;i<N;i++)s[i]/=w[i>>2];for(let r=0;r<2;r++)for(const t of T){const b=s.slice(t.c*4,(t.c+t.nc)*4),n=t.nc-1;for(let i=0;i<=n;i++)for(let q=0;q<4;q++)s[(t.c+i)*4+q]=.25*b[max(0,i-1)*4+q]+.5*b[i*4+q]+.25*b[min(n,i+1)*4+q];}return s;},
  // offsets of all controls at frame f
  at(f,out){for(const t of T){const F=t.f,n=F.length;let a=0;while(a<n-2&&F[a+1]<f)a++;const b=min(a+1,n-1),u=b>a?clamp((f-F[a])/(F[b]-F[a]),0,1):0,A=t.d[a],B=t.d[b];for(let i=0;i<A.length;i++)out[t.c*4+i]=A[i]+(B[i]-A[i])*u;}return out;}};}
// builds one room: measured trunks (hero), floor, random trees around them
function forestRoom(idx,fine){const R=rng(9100+idx*77),S=TRACKS.land.L[idx],sc=forestScale(S),cl=forestCells(idx),F=new Field('l_g'+(idx+1)+'.bin',S.g,{up:2,bump:(x,z)=>{const q=sc.q(z),u=x/q,v=sc.v(z);return q*((noise3(u*.55+3,1.5,v*.55)-.5)*.20+(noise3(u*1.4+9,4.5,v*1.4)-.5)*.12);}}),g=(x,z)=>F.at(x,z),H=Wood.mesh(),C=[],path=[];
 for(let f=S.a;f<=S.b;f+=1)path.push(spline(S.pos,f));
 // distance to the flight path in metres
 const near=(x,z,y)=>{let m=1e9;for(const p of path){const d=((p[0]-x)**2+(p[2]-z)**2+(y==null?0:(p[1]-y)**2))*p[3]*p[3];if(d<m)m=d;}return Math.sqrt(m);};
 const wd=forestWood(idx),trunks=[];
 // 'l29' is the upper edge of a bank: the ground rises to it, steep towards the flight and gentle behind
 if(idx===2){const t=wd.T.find(q=>q.n==='l29'),L=[];for(let s=0;s<t.nc-1;s+=.25)L.push(spline(t.p.map((p,i)=>[i,...p]),s));const add=new Float32Array(F.h.length);
  for(let j=0;j<F.nz;j++)for(let i=0;i<F.nx;i++){const x=F.x0+i*F.s,z=F.z0+j*F.s,Q=sc.q(z);let b=1e9,k=-1;for(let e=0;e<L.length;e++){const d=(L[e][0]-x)**2+(L[e][2]-z)**2;if(d<b){b=d;k=e;}}b=Math.sqrt(b)/Q;if(b>3.4)continue;const l=L[k],h0=F.h[j*F.nx+i],h=(l[1]+l[3]*.75-h0)/Q,nc=near(l[0],l[2]),inn=near(x,z)<nc,w=inn?ease(1-b/min(.45+.60*h,max(.35,nc*.62))):ease(1-b/3.4);if(h>0)add[j*F.nx+i]=min(h,3.4)*Q*w*ease((h+.1)/.5);}
  for(let i=0;i<add.length;i++)F.h[i]+=add[i];F.bank=add;}
 // free way for the camera, with the place the wood has at each frame
 const offs=path.map((p,i)=>wd.at(S.a+i,new Float32Array(wd.nc*4))),clear=(s,Q)=>{const F=[];path.forEach((E,i)=>{const O=offs[i];for(let j=0;j<s.nc;j++){const p=s.p[j],o=(s.c+j)*4;if(Math.hypot(p[0]+O[o]-E[0],p[1]+O[o+1]-E[1],p[2]+O[o+2]-E[2])<2.6*Q+1.9*(p[3]+O[o+3])){F.push(i);break;}}});if(!F.length)return null;
  return(e,x,y,z)=>{const a=floor(e),u=e-a,o=a*4,b=min(a+1,wd.nc-1)*4;let m=1e9;for(const i of F){const O=offs[i],E=path[i],dx=x+O[o]*(1-u)+O[b]*u-E[0],dy=y+O[o+1]*(1-u)+O[b+1]*u-E[1],dz=z+O[o+2]*(1-u)+O[b+2]*u-E[2],d=(dx*dx+dy*dy+dz*dz)*E[3]*E[3];if(d<m)m=d;}return Math.sqrt(m);};};
 // two meshes with the same shape: a coarse one that carries the baked light, and a fine one that is drawn
 const build=(G,C)=>wd.T.forEach((s,i)=>{if(G.B)G.R.push([G.I.length,i]);const P=s.p,n=P.length,seed=i*13+idx*101+5,Q=sc.q(P[n>>1][2]),rm=P.reduce((a,b)=>a+b[3],0)/n/Q,steep=abs(P[0][1]-P[n-1][1])/(Math.hypot(P[0][0]-P[n-1][0],P[0][1]-P[n-1][1],P[0][2]-P[n-1][2])+1e-6);
  if(s.k==='vine'){Wood.tube(G,P,{q:Q,seg:7,ds:.22,ridge:.05,rough:.12,seed,kind:2,ctl:s.c});if(s.n==='uroot'){const a=P[0],b=P[1],d=V.sub(a.slice(0,3),b.slice(0,3));Wood.tube(G,[a,[...V.mad(a,d,.9),a[3]*1.1],[...V.mad(V.mad(a,d,1.8),[0,1,0],.35*Q),a[3]*1.3],[...V.mad(V.mad(a,d,2.6),[0,1,0],1.0*Q),a[3]*1.4]],{q:Q,seg:7,ds:.22,ridge:.05,rough:.25,seed,kind:2,fix:s.c});}return;}
  const dm=s.dm,res=dm<2.4?.040:dm<5?.062:dm<9?.11:0,cq=s.cq;
  if(rm>.12&&!G.B)trunks.push(...P);const far=dm>6,rp=s.k==='trunk'&&steep>.35&&rm>.14&&dm<11?Wood.rootPlan(P,g,{q:Q,seed:seed*5+2,far}):null;Wood.tube(G,P,{q:Q,seed,ctl:s.c,clear:cq,floor:steep>.4&&rm>.15?g:null,lobes:rp&&rp.lobes,cap:s.n==='stump'?[1,1]:s.n==='log'?[0,1]:null,ridge:.13,twist:.2+.3*hash3(seed,2,5),res,burl:G.B?s.n==='stump'?0:1:0});
  if(rp)Wood.roots(G,rp,g,{q:Q,ctl:s.c,clear:cq,far,res});
  // where a trunk leaves the picture it ends in a few crooked limbs
  for(const e of[0,1])if(s.e[e]===2){const a=P[e?n-1:0],b=P[e?n-2:1],d=V.norm(V.sub(a.slice(0,3),b.slice(0,3))),RR=rng(seed*7+e),k=rm>.45?3:2,ph=RR()*TAU;for(let j=0;j<k;j++){const c=ph+j/k*TAU+(RR()-.5)*.6;Wood.limb(G,C,a.slice(0,3),V.norm([d[0]*.8+cos(c)*.75,d[1]*.8+.25+.3*RR(),d[2]*.8+sin(c)*.75]),a[3]*(.55+.2*RR()),(1.5+1.1*RR()),2,RR,{q:Q,fix:s.c+(e?n-1:0),leaf:.8,ok:q=>near(q[0],q[2],q[1])>1.1+q[3]/Q});}}});
 // nearest approach of the camera to every trunk, with the place it has at that frame
 for(const s of wd.T){const Q=sc.q(s.p[s.nc>>1][2]);s.cq=clear(s,Q);s.dm=1e9;path.forEach((E,i)=>{const O=offs[i];for(let j=0;j<s.nc;j++){const p=s.p[j],o=(s.c+j)*4,d=(Math.hypot(p[0]+O[o]-E[0],p[1]+O[o+1]-E[1],p[2]+O[o+2]-E[2])-p[3]-O[o+3])*E[3];if(d<s.dm)s.dm=d;}});}
 build(H,C);const HF=fine?Wood.twin():null;if(fine)build(HF,[]);
 // filler trees: outside the flight corridor, away from the measured trunks and never where the clip shows a free view
 const hull=forestHull(idx,sc),types=[];for(let i=0;i<10;i++)types.push(Wood.tree(rng(500+i*31),{leaf:1}));
 const trees=[],x0=F.x0+1,x1=F.x0+(F.nx-1)*F.s-1,z0=F.z0+1,z1=F.z0+(F.nz-1)*F.s-1,cs=S.g.s*2,free=(x,z,e)=>{for(const a of[0,1,2,3,4]){const i=floor((x+(a===1?e:a===2?-e:0)-S.g.x0)/cs),j=floor((z+(a===3?e:a===4?-e:0)-S.g.z0)/cs);if(cl.free(i,j))return true;}return false;};
 for(let k=0;k<9000&&trees.length<200;k++){const x=mix(x0,x1,R()),z=mix(z0,z1,R()),d=near(x,z);if(d<4.2||d>34)continue;if(R()>clamp(1.15-d/42))continue;const Q=sc.q(z);if(free(x,z,.55*Q))continue;let ok=true;const gap=(d<14?3.0:2.5)*Q;for(const t of trees)if((t[0]-x)**2+(t[2]-z)**2<gap*gap){ok=false;break;}if(ok)for(const t of trunks)if((t[0]-x)**2+(t[2]-z)**2<(1.7*Q)**2){ok=false;break;}if(!ok)continue;const s=(.95+.75*R())*(1+.012*d)*Q,T=[x,g(x,z)-.1*Q,z,R()*TAU,s,floor(R()*types.length),R(),d];{const G=types[T[5]].G.P,c=cos(T[3]),e=sin(T[3]);let n=0,m=0;for(let i=0;i<G.length;i+=33){m++;if(hull.air(x+(c*G[i]+e*G[i+2])*s,T[1]+G[i+1]*s,z+(-e*G[i]+c*G[i+2])*s)<-.55)n++;}if(n>m*.42)continue;}trees.push(T);}
 return{F,H,HF,C,types,trees,path,near,S,R,sc,cl,wd,hull};}
// what the light baker needs: vertices to light (wood, then floor) with their local scale, occluder triangles with a brightness, glowing plants, haze luminance by direction
function forestFog(S){const s=atob(S.fog),o=new Float32Array(36*16*3);for(let i=0;i<o.length;i+=3){const c=D(s.charCodeAt(i),s.charCodeAt(i+1),s.charCodeAt(i+2));o[i]=c[0];o[i+1]=c[1];o[i+2]=c[2];}return o;}
function forestBake(W){const H=W.H,F=W.F,P=H.P.slice(),N=H.N.slice(),T=[],A=[],tri=(p,a,b,c,m)=>{for(const i of[a,b,c])T.push(p[i*3],p[i*3+1],p[i*3+2]);A.push(m);};
 for(let i=0;i<H.I.length;i+=3)tri(H.P,H.I[i],H.I[i+1],H.I[i+2],1);
 const fp=[];for(let j=0;j<F.nz;j++)for(let i=0;i<F.nx;i++){const x=F.x0+i*F.s,z=F.z0+j*F.s,g=F.grad(x,z,F.s),n=V.norm([-g[0],1,-g[1]]);fp.push(x,F.h[j*F.nx+i],z);N.push(...n);}for(const a of fp)P.push(a);
 for(let j=0;j<F.nz-1;j++)for(let i=0;i<F.nx-1;i++){const q=j*F.nx+i;tri(fp,q,q+F.nx,q+1,1.2);tri(fp,q+1,q+F.nx,q+F.nx+1,1.2);}
 const quad=(x,y,z,r)=>{T.push(x-r,y-r*.4,z-r,x+r,y-r*.4,z-r*.2,x,y+r*.5,z+r);A.push(1.3);};
 for(const t of W.trees){const G=W.types[t[5]].G,c=cos(t[3]),s=sin(t[3]),p=new Float32Array(G.P.length);for(let i=0;i<p.length;i+=3){p[i]=t[0]+(c*G.P[i]+s*G.P[i+2])*t[4];p[i+1]=t[1]+G.P[i+1]*t[4];p[i+2]=t[2]+(-s*G.P[i]+c*G.P[i+2])*t[4];}for(let i=0;i<G.I.length;i+=3)tri(p,G.I[i],G.I[i+1],G.I[i+2],1);
  // leaf clusters block light as small slanted triangles
  for(const q of W.types[t[5]].C)if(hash3(floor(q[0]*97),floor(q[1]*89),floor(q[2]*83))<.6)quad(t[0]+(c*q[0]+s*q[2])*t[4],t[1]+q[1]*t[4],t[2]+(-s*q[0]+c*q[2])*t[4],q[3]*.55*t[4]);}
 for(const c of W.cl.leaf)quad(c[0],c[1],c[2],.26*W.sc.q(c[2]));
 const K=[];for(let i=2;i<P.length;i+=3)K.push(1/W.sc.q(P[i]));
 const f=forestFog(W.S),L=new Float32Array(576);for(let i=0;i<576;i++)L[i]=(.25*f[i*3]/.045+.45*f[i*3+1]/.24+.3*f[i*3+2]/1.15);const fl=[];for(const q of W.S.fl)if(q[4]<.6)fl.push(q[0],q[1]+q[3]*.25,q[2],q[3]);
 return{P,N,K,T,A,L:fl,fog:L};}
