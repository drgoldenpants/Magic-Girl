// Cloth solver (XPBD with small substeps). Used offline: node simulates the garments of every shot, the page plays the compressed result.
// Units: metres, seconds, kilograms. All colliders are given at the start and the end of a film frame and interpolated per substep.
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
export class Cloth{
 constructor({pos,tri,lines=null,restPos,rho=.2,stretch=1e-3,press=.02,shear=.06,bend=2.5,thick=.004,mu=.35,damp=.6,self=0,seed=7,shape=0}){
  const n=this.n=pos.length/3;this.x=Float64Array.from(pos);this.rest=Float64Array.from(restPos||pos);this.v=new Float64Array(3*n);this.p=new Float64Array(3*n);this.tri=tri;this.thick=thick;this.mu=mu;this.damp=damp;this.self=self;
  const m=this.m=new Float64Array(n),nt=tri.length/3,E=new Map(),P=this.rest,d=(a,b)=>Math.hypot(P[3*a]-P[3*b],P[3*a+1]-P[3*b+1],P[3*a+2]-P[3*b+2]);
  for(let t=0;t<nt;t++){const a=tri[3*t],b=tri[3*t+1],c=tri[3*t+2],ux=P[3*b]-P[3*a],uy=P[3*b+1]-P[3*a+1],uz=P[3*b+2]-P[3*a+2],vx=P[3*c]-P[3*a],vy=P[3*c+1]-P[3*a+1],vz=P[3*c+2]-P[3*a+2];
   const A=.5*Math.hypot(uy*vz-uz*vy,uz*vx-ux*vz,ux*vy-uy*vx);for(const i of[a,b,c])m[i]+=rho*A/3;
   for(const[i,j,k]of[[a,b,c],[b,c,a],[c,a,b]]){const key=Math.min(i,j)*1048576+Math.max(i,j),e=E.get(key);if(e)e.o.push(k);else E.set(key,{i,j,o:[k]});}}
  let mm=0;for(let i=0;i<n;i++)mm+=m[i];mm/=n;this.w=new Float64Array(n);for(let i=0;i<n;i++)this.w[i]=1/Math.max(m[i],.35*mm);
  const C=[];for(const e of E.values()){const l=d(e.i,e.j);C.push([e.i,e.j,l,stretch,press]);if(e.o.length===2){const q=d(e.o[0],e.o[1]);C.push(q<1.5*l?[e.o[0],e.o[1],q,shear,shear*2]:[e.o[0],e.o[1],q,bend,bend]);}}
  const R=rng(seed);for(let i=C.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[C[i],C[j]]=[C[j],C[i]];}
  this.nc=C.length;this.shearC=shear;this.ca=Int32Array.from(C,c=>c[0]);this.cb=Int32Array.from(C,c=>c[1]);this.cl=Float64Array.from(C,c=>c[2]);this.cs=Float64Array.from(C,c=>c[3]);this.cp=Float64Array.from(C,c=>c[4]);
  if(lines)this.lineMode(lines);
  this.att=[];this.teth=null;this.f=new Float64Array(3*n);this.mask=new Uint32Array(n);this.belt=[];}
 // hair and ribbons as chains of np points: length and bending constraints, air drag per point
 lineMode({np,mass=2.2e-5,drag=1.6e-5,bend=6,bend3=20}){const n=this.n,P=this.rest,d=(a,b)=>Math.hypot(P[3*a]-P[3*b],P[3*a+1]-P[3*b+1],P[3*a+2]-P[3*b+2]),A=[];this.w.fill(1/mass);this.drag=new Float64Array(n).fill(drag);for(let i=0;i<n;i++){const k=i%np;if(k+1<np)A.push([i,i+1,d(i,i+1),0,0]);if(k+2<np)A.push([i,i+2,d(i,i+2),bend,bend]);if(k+3<np&&k%1===0)A.push([i,i+3,d(i,i+3),bend3,bend3]);}
  this.nc=A.length;this.ca=Int32Array.from(A,c=>c[0]);this.cb=Int32Array.from(A,c=>c[1]);this.cl=Float64Array.from(A,c=>c[2]);this.cs=Float64Array.from(A,c=>c[3]);this.cp=Float64Array.from(A,c=>c[4]);}
 // attach vertex i to a point given in a frame (index into env.frames), compliance c
 attach(i,fr,local,c){this.att.push([i,fr,local[0],local[1],local[2],c]);}
 // long-range limits: every free vertex may not move further from its nearest strongly attached vertex than the cloth between them allows
 tether(max=.02,slack=1.0){const{n,ca,cb,cl,cs}=this,A=Array.from({length:n},()=>[]);for(let k=0;k<this.nc;k++)if(cs[k]<=this.shearC){A[ca[k]].push(cb[k],cl[k]);A[cb[k]].push(ca[k],cl[k]);}
  const D=new Float64Array(n).fill(1e9),S=new Int32Array(n).fill(-1),fix=new Uint8Array(n);let q=[];for(const a of this.att)if(a[5]<max){D[a[0]]=0;S[a[0]]=a[0];fix[a[0]]=1;q.push(a[0]);}
  while(q.length){const nx=new Set();for(const i of q)for(let k=0;k<A[i].length;k+=2){const j=A[i][k],d=D[i]+A[i][k+1];if(d<D[j]-1e-9){D[j]=d;S[j]=S[i];nx.add(j);}}q=[...nx];}
  const T=[];for(let i=0;i<n;i++)if(!fix[i]&&S[i]>=0&&D[i]>.02)T.push([i,S[i],D[i]*slack]);this.teth={i:Int32Array.from(T,t=>t[0]),a:Int32Array.from(T,t=>t[1]),d:Float64Array.from(T,t=>t[2])};return T.length;}
 aero(env,T){if(this.drag){const{x,v,f,drag,n}=this,o=[0,0,0];for(let i=0;i<n;i++){const j=3*i;env.wind(x[j],x[j+1],x[j+2],T,o);const a=o[0]-v[j],b=o[1]-v[j+1],c=o[2]-v[j+2],k=drag[i]*(1+.5*Math.hypot(a,b,c));f[j]=k*a;f[j+1]=k*b;f[j+2]=k*c;}return;}const{x,v,f,tri,n}=this,nt=tri.length/3;f.fill(0);const W=env.wind,o=[0,0,0],k=.5*1.2*env.cd,kt=.5*1.2*env.ct;
  for(let t=0;t<nt;t++){const a=3*tri[3*t],b=3*tri[3*t+1],c=3*tri[3*t+2],px=(x[a]+x[b]+x[c])/3,py=(x[a+1]+x[b+1]+x[c+1])/3,pz=(x[a+2]+x[b+2]+x[c+2])/3;W(px,py,pz,T,o);
   const rx=o[0]-(v[a]+v[b]+v[c])/3,ry=o[1]-(v[a+1]+v[b+1]+v[c+1])/3,rz=o[2]-(v[a+2]+v[b+2]+v[c+2])/3,ux=x[b]-x[a],uy=x[b+1]-x[a+1],uz=x[b+2]-x[a+2],wx=x[c]-x[a],wy=x[c+1]-x[a+1],wz=x[c+2]-x[a+2];
   let nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;const l=Math.hypot(nx,ny,nz)+1e-12,A=.5*l;nx/=l;ny/=l;nz/=l;const vn=rx*nx+ry*ny+rz*nz,s=Math.hypot(rx,ry,rz),q=k*A*vn*s/3,r=kt*A*s/3;
   const P=env.press?env.press*A/3:0,fx=(q+P)*nx+r*(rx-vn*nx),fy=(q+P)*ny+r*(ry-vn*ny),fz=(q+P)*nz+r*(rz-vn*nz);f[a]+=fx;f[a+1]+=fy;f[a+2]+=fz;f[b]+=fx;f[b+1]+=fy;f[b+2]+=fz;f[c]+=fx;f[c+1]+=fy;f[c+2]+=fz;}}
 broad(cols){const{x,n,mask}=this,m=.06;mask.fill(0);cols.forEach((c,k)=>{const bit=1<<k;if(c.type==='cap'){const lo=[0,1,2].map(i=>Math.min(c.a0[i],c.b0[i],c.a1[i],c.b1[i])-Math.max(c.ra,c.rb)-m),hi=[0,1,2].map(i=>Math.max(c.a0[i],c.b0[i],c.a1[i],c.b1[i])+Math.max(c.ra,c.rb)+m);
    for(let i=0;i<n;i++){const X=x[3*i],Y=x[3*i+1],Z=x[3*i+2];if(X>lo[0]&&X<hi[0]&&Y>lo[1]&&Y<hi[1]&&Z>lo[2]&&Z<hi[2])mask[i]|=bit;}}else for(let i=0;i<n;i++)mask[i]|=bit;});}
 step(env,sub=20,dt=1/30){const{n,x,p,v,w,f,ca,cb,cl,cs,cp,nc,mask}=this,om=env.om||null,al=env.al,h=dt/sub,ih2=1/(h*h),g=env.g,cols=env.cols,th=this.thick,aeroEvery=env.aeroEvery||4;this.broad(cols);const D=Math.exp(-this.damp*h),vmax=(env.vmax||14);
  const fr=env.frames.map(()=>new Float64Array(12)),nat=this.att.length,att=this.att;
  for(let s=0;s<sub;s++){const u=(s+1)/sub,T=env.t+u*dt;if(s%aeroEvery===0)this.aero(env,env.t+s/sub*dt);
   for(let i=0;i<n;i++){const j=3*i;let a=v[j]*D+h*(g[0]+f[j]*w[i]),b=v[j+1]*D+h*(g[1]+f[j+1]*w[i]),c=v[j+2]*D+h*(g[2]+f[j+2]*w[i]);if(om){const X=x[j],Y=x[j+1],Z=x[j+2],q=2*h,cx=om[1]*Z-om[2]*Y,cy=om[2]*X-om[0]*Z,cz=om[0]*Y-om[1]*X;a-=h*(al[1]*Z-al[2]*Y+om[1]*cz-om[2]*cy)+q*(om[1]*c-om[2]*b);b-=h*(al[2]*X-al[0]*Z+om[2]*cx-om[0]*cz)+q*(om[2]*a-om[0]*c);c-=h*(al[0]*Y-al[1]*X+om[0]*cy-om[1]*cx)+q*(om[0]*b-om[1]*a);}const l=a*a+b*b+c*c;if(l>vmax*vmax){const k=vmax/Math.sqrt(l);a*=k;b*=k;c*=k;}p[j]=x[j];p[j+1]=x[j+1];p[j+2]=x[j+2];x[j]+=h*a;x[j+1]+=h*b;x[j+2]+=h*c;}
   for(let k=0;k<nc;k++){const a=3*ca[k],b=3*cb[k],dx=x[a]-x[b],dy=x[a+1]-x[b+1],dz=x[a+2]-x[b+2],l=Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-12,C=l-cl[k],wa=w[ca[k]],wb=w[cb[k]],q=C/((wa+wb+(C>0?cs[k]:cp[k])*ih2)*l);x[a]-=wa*q*dx;x[a+1]-=wa*q*dy;x[a+2]-=wa*q*dz;x[b]+=wb*q*dx;x[b+1]+=wb*q*dy;x[b+2]+=wb*q*dz;}
   env.frames.forEach((F,k)=>{const o=fr[k],A=F[0],B=F[1];for(let i=0;i<4;i++)for(let r=0;r<3;r++)o[i*3+r]=A[i*4+r]+(B[i*4+r]-A[i*4+r])*u;});
   for(let k=0;k<nat;k++){const a=att[k],o=fr[a[1]],i=a[0],j=3*i,tx=o[0]*a[2]+o[3]*a[3]+o[6]*a[4]+o[9],ty=o[1]*a[2]+o[4]*a[3]+o[7]*a[4]+o[10],tz=o[2]*a[2]+o[5]*a[3]+o[8]*a[4]+o[11],q=w[i]/(w[i]+a[5]*ih2);x[j]+=(tx-x[j])*q;x[j+1]+=(ty-x[j+1])*q;x[j+2]+=(tz-x[j+2])*q;}
   if(this.teth){const{i:ti,a:ta,d:td}=this.teth;for(let k=0;k<ti.length;k++){const a=3*ti[k],b=3*ta[k],dx=x[b]-x[a],dy=x[b+1]-x[a+1],dz=x[b+2]-x[a+2],l2=dx*dx+dy*dy+dz*dz,d=td[k];if(l2>d*d){const q=1-d/Math.sqrt(l2);x[a]+=dx*q;x[a+1]+=dy*q;x[a+2]+=dz*q;}}}
   if(this.extra)this.extra(this,fr,u,ih2);
   if(this.self&&s%this.self===this.self-1)this.selfcol(env.selfT||.0055);
   for(let c=0;c<cols.length;c++){const k=cols[c],bit=1<<c,mu=k.mu??this.mu;
    if(k.type==='cap'){const ax=k.a0[0]+(k.a1[0]-k.a0[0])*u,ay=k.a0[1]+(k.a1[1]-k.a0[1])*u,az=k.a0[2]+(k.a1[2]-k.a0[2])*u,bx=k.b0[0]+(k.b1[0]-k.b0[0])*u-ax,by=k.b0[1]+(k.b1[1]-k.b0[1])*u-ay,bz=k.b0[2]+(k.b1[2]-k.b0[2])*u-az,L2=bx*bx+by*by+bz*bz+1e-12,dr=k.rb-k.ra;
     const vax=(k.a1[0]-k.a0[0])/sub,vay=(k.a1[1]-k.a0[1])/sub,vaz=(k.a1[2]-k.a0[2])/sub,vbx=(k.b1[0]-k.b0[0])/sub-vax,vby=(k.b1[1]-k.b0[1])/sub-vay,vbz=(k.b1[2]-k.b0[2])/sub-vaz;
     for(let i=0;i<n;i++)if(mask[i]&bit){const j=3*i,qx=x[j]-ax,qy=x[j+1]-ay,qz=x[j+2]-az;let t=(qx*bx+qy*by+qz*bz)/L2;t=t<0?0:t>1?1:t;const dx=qx-t*bx,dy=qy-t*by,dz=qz-t*bz,l2=dx*dx+dy*dy+dz*dz,R=k.ra+dr*t+th;if(l2<R*R){const l=Math.sqrt(l2)+1e-9,q=(R-l)/l;x[j]+=dx*q;x[j+1]+=dy*q;x[j+2]+=dz*q;fric(x,p,j,dx/l,dy/l,dz/l,(R-l)*mu,vax+vbx*t,vay+vby*t,vaz+vbz*t);}}}
    else{const o=fr[k.frame],F0=env.frames[k.frame],G=k.grid,m=k.th??th,sc=Math.hypot(o[0],o[1],o[2]),is=1/(sc*sc),i1=1/sc;for(let i=0;i<n;i++){const j=3*i,X=(x[j]-o[9])*is,Y=(x[j+1]-o[10])*is,Z=(x[j+2]-o[11])*is,lx=o[0]*X+o[1]*Y+o[2]*Z,ly=o[3]*X+o[4]*Y+o[5]*Z,lz=o[6]*X+o[7]*Y+o[8]*Z;if(!G.at(lx,ly,lz))continue;const d=G.d*sc-m;if(d<0){const nx=(o[0]*G.gx+o[3]*G.gy+o[6]*G.gz)*i1,ny=(o[1]*G.gx+o[4]*G.gy+o[7]*G.gz)*i1,nz=(o[2]*G.gx+o[5]*G.gy+o[8]*G.gz)*i1;x[j]-=d*nx;x[j+1]-=d*ny;x[j+2]-=d*nz;
       const A=F0[0],B=F0[1],vx=((B[0]-A[0])*lx+(B[4]-A[4])*ly+(B[8]-A[8])*lz+B[12]-A[12])/sub,vy=((B[1]-A[1])*lx+(B[5]-A[5])*ly+(B[9]-A[9])*lz+B[13]-A[13])/sub,vz=((B[2]-A[2])*lx+(B[6]-A[6])*ly+(B[10]-A[10])*lz+B[14]-A[14])/sub;fric(x,p,j,nx,ny,nz,-d*mu,vx,vy,vz);}}}}
   if(env.stick)this.rod(env.stick,u);
   const ih=1/h;for(let j=0;j<3*n;j++)v[j]=(x[j]-p[j])*ih;}
  env.t+=dt;}
 // edges against the broom stick (a thin rod along z at height q): keeps the stick from slipping through between two vertices
 rod(S,u){const{x,w,ca,cb,cs,n}=this;if(!u||u<=1/40||!this.near){this.near=[];for(let k=0;k<this.nc;k++)if(cs[k]<.02||cs[k]===this.shearC){const a=3*ca[k],b=3*cb[k];if(Math.min(Math.abs(x[a]),Math.abs(x[b]))<.09&&Math.min(Math.abs(x[a+1]-S.q0),Math.abs(x[b+1]-S.q0))<.10)this.near.push(k);}}
  const q=S.q0+(S.q1-S.q0)*u,R=S.r;for(const k of this.near){const a=3*ca[k],b=3*cb[k],ax=x[a],ay=x[a+1]-q,dx=x[b]-ax,dy=x[b+1]-q-ay;let t=-(ax*dx+ay*dy)/(dx*dx+dy*dy+1e-12);t=t<0?0:t>1?1:t;const px=ax+t*dx,py=ay+t*dy,z=x[a+2]+t*(x[b+2]-x[a+2]),l=Math.hypot(px,py);if(l<R&&z>S.z0&&z<S.z1){let nx=px/(l+1e-9),ny=py/(l+1e-9);if(l<.004||ny<-.2&&S.up){nx=0;ny=1;}const wa=w[ca[k]]*(1-t),wb=w[cb[k]]*t,W=wa*(1-t)+wb*t+1e-9,c=(R-(px*nx+py*ny))/W;x[a]+=nx*c*wa;x[a+1]+=ny*c*wa;x[b]+=nx*c*wb;x[b+1]+=ny*c*wb;}}}
 selfcol(T){const{x,n,w,rest}=this,cs=T*1.6,H=1<<15,head=this.head||(this.head=new Int32Array(H)),next=this.next||(this.next=new Int32Array(n)),key=(a,b,c)=>(Math.imul(a,73856093)^Math.imul(b,19349663)^Math.imul(c,83492791))&(H-1),R2=(T*2.6)**2,T2=T*T;head.fill(-1);
  for(let i=0;i<n;i++){const j=3*i,a=Math.floor(x[j]/cs),b=Math.floor(x[j+1]/cs),c=Math.floor(x[j+2]/cs);for(let A=a-1;A<=a+1;A++)for(let B=b-1;B<=b+1;B++)for(let C=c-1;C<=c+1;C++)for(let k=head[key(A,B,C)];k>=0;k=next[k]){const q=3*k,dx=x[j]-x[q],dy=x[j+1]-x[q+1],dz=x[j+2]-x[q+2],l2=dx*dx+dy*dy+dz*dz;if(l2<T2&&l2>1e-14){const rx=rest[j]-rest[q],ry=rest[j+1]-rest[q+1],rz=rest[j+2]-rest[q+2];if(rx*rx+ry*ry+rz*rz<R2)continue;const l=Math.sqrt(l2),s=.5*(T-l)/l/(w[i]+w[k]);x[j]+=dx*s*w[i];x[j+1]+=dy*s*w[i];x[j+2]+=dz*s*w[i];x[q]-=dx*s*w[k];x[q+1]-=dy*s*w[k];x[q+2]-=dz*s*w[k];}}
   const h=key(a,b,c);next[i]=head[h];head[h]=i;}}
 stats(){const{nc,x,ca,cb,cl,cs}=this;let m=0,t=0,q=0,k=0,big=0;for(let i=0;i<nc;i++)if(cs[i]<.02){const a=3*ca[i],b=3*cb[i],e=Math.hypot(x[a]-x[b],x[a+1]-x[b+1],x[a+2]-x[b+2])/Math.max(cl[i],.003)-1;if(e>0)t+=e;else q-=e;if(e>.4)big++;k++;if(e>m)m=e;}let V=0;for(const u of this.v)V+=u*u;return{maxStretch:+m.toFixed(2),over40:big,tension:+(t/k).toFixed(4),compression:+(q/k).toFixed(4),rms:+Math.sqrt(V/this.n).toFixed(3)};}
 worst(N=12){const{nc,x,ca,cb,cl,cs,rest}=this,r=[];for(let i=0;i<nc;i++)if(cs[i]<.02){const a=3*ca[i],b=3*cb[i],e=Math.hypot(x[a]-x[b],x[a+1]-x[b+1],x[a+2]-x[b+2])/Math.max(cl[i],.003)-1;if(e>.4)r.push([e,a,b,cl[i]]);}r.sort((a,b)=>b[0]-a[0]);return r.slice(0,N).map(([e,a,b,l])=>'x'+(1+e).toFixed(1)+' rest '+[0,1,2].map(i=>rest[a+i].toFixed(3))+' now '+[0,1,2].map(i=>x[a+i].toFixed(3))+' L '+(l*1000).toFixed(1)+'mm');}
}
function fric(x,p,j,nx,ny,nz,m,vx,vy,vz){let dx=x[j]-p[j]-vx,dy=x[j+1]-p[j+1]-vy,dz=x[j+2]-p[j+2]-vz;const dn=dx*nx+dy*ny+dz*nz;dx-=dn*nx;dy-=dn*ny;dz-=dn*nz;const l=Math.sqrt(dx*dx+dy*dy+dz*dz)+1e-12,k=m>=l?1:m/l;x[j]-=dx*k;x[j+1]-=dy*k;x[j+2]-=dz*k;}
// signed distance grid with trilinear lookup
export class Grid{
 constructor(f,lo,hi,h){this.lo=lo;this.h=h;const N=this.N=lo.map((a,i)=>Math.ceil((hi[i]-a)/h)+1);this.a=new Float32Array(N[0]*N[1]*N[2]);let q=0;for(let i=0;i<N[0];i++)for(let j=0;j<N[1];j++)for(let k=0;k<N[2];k++)this.a[q++]=f(lo[0]+i*h,lo[1]+j*h,lo[2]+k*h);}
 at(x,y,z){const{lo,h,N,a}=this,X=(x-lo[0])/h,Y=(y-lo[1])/h,Z=(z-lo[2])/h;if(!(X>=0&&Y>=0&&Z>=0&&X<N[0]-1&&Y<N[1]-1&&Z<N[2]-1))return false;const i=Math.floor(X),j=Math.floor(Y),k=Math.floor(Z),u=X-i,v=Y-j,w=Z-k,s=N[2],r=N[1]*s,o=i*r+j*s+k;
  const c000=a[o],c001=a[o+1],c010=a[o+s],c011=a[o+s+1],c100=a[o+r],c101=a[o+r+1],c110=a[o+r+s],c111=a[o+r+s+1],c00=c000+(c100-c000)*u,c01=c001+(c101-c001)*u,c10=c010+(c110-c010)*u,c11=c011+(c111-c011)*u,c0=c00+(c10-c00)*v,c1=c01+(c11-c01)*v;
  this.d=c0+(c1-c0)*w;let gx=((c100-c000)*(1-v)+(c110-c010)*v)*(1-w)+((c101-c001)*(1-v)+(c111-c011)*v)*w,gy=(c10-c00)*(1-w)+(c11-c01)*w,gz=c1-c0;const l=Math.hypot(gx,gy,gz)+1e-9;this.gx=gx/l;this.gy=gy/l;this.gz=gz/l;return true;}}
// signed distance pieces
export const ell=(x,y,z,c,r)=>{x-=c[0];y-=c[1];z-=c[2];const k0=Math.hypot(x/r[0],y/r[1],z/r[2]),k1=Math.hypot(x/r[0]**2,y/r[1]**2,z/r[2]**2)+1e-9;return k0*(k0-1)/k1;};
export const caps=(x,y,z,a,b,ra,rb=ra)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],h=Math.min(1,Math.max(0,((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/(dx*dx+dy*dy+dz*dz)));return Math.hypot(x-a[0]-h*dx,y-a[1]-h*dy,z-a[2]-h*dz)-(ra+(rb-ra)*h);};
export const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;};
export const rbox=(x,y,z,c,b,r)=>{const X=Math.abs(x-c[0])-b[0]+r,Y=Math.abs(y-c[1])-b[1]+r,Z=Math.abs(z-c[2])-b[2]+r;return Math.hypot(Math.max(X,0),Math.max(Y,0),Math.max(Z,0))+Math.min(Math.max(X,Y,Z),0)-r;};
