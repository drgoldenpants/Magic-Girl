// Shapes for meshes made in the page (rocks, sea stacks): signed distance helpers, surface nets, mesh collector. Metres, y up
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25;};
const smax=(a,b,k)=>-smin(-a,-b,k);
const sph=(p,c,r)=>Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2])-r;
const ell=(p,c,r)=>{const x=(p[0]-c[0]),y=(p[1]-c[1]),z=(p[2]-c[2]),k0=Math.hypot(x/r[0],y/r[1],z/r[2]),k1=Math.hypot(x/(r[0]*r[0]),y/(r[1]*r[1]),z/(r[2]*r[2]));return k1<1e-9?-min(r[0],r[1],r[2]):k0*(k0-1)/k1;};
const cap=(p,a,b,ra,rb)=>{const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],px=p[0]-a[0],py=p[1]-a[1],pz=p[2]-a[2],h=clamp((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz));
 return Math.hypot(px-bx*h,py-by*h,pz-bz*h)-mix(ra,rb==null?ra:rb,h);};
const rbox=(p,c,b,r)=>{const x=abs(p[0]-c[0])-b[0]+r,y=abs(p[1]-c[1])-b[1]+r,z=abs(p[2]-c[2])-b[2]+r;return Math.hypot(max(x,0),max(y,0),max(z,0))+min(max(x,y,z),0)-r;};
const mx=p=>[abs(p[0]),p[1],p[2]];

// Naive surface nets -> indexed mesh with SDF-gradient normals
function surfaceNets(f,lo,hi,res){
 const ext=max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]),h=ext/res,n=[0,1,2].map(i=>Math.ceil((hi[i]-lo[i])/h)+2),[nx,ny,nz]=n;
 const g=new Float32Array(nx*ny*nz);const P=[0,0,0];
 // coarse-to-fine: skip evaluation where a 4-cell block is far from the surface
 const B=4;for(let k0=0;k0<nz;k0+=B)for(let j0=0;j0<ny;j0+=B)for(let i0=0;i0<nx;i0+=B){
  const c=[lo[0]+(i0+B/2-.5)*h,lo[1]+(j0+B/2-.5)*h,lo[2]+(k0+B/2-.5)*h],d=f(c),far=abs(d)>h*B*1.6;
  for(let k=k0;k<min(nz,k0+B);k++)for(let j=j0;j<min(ny,j0+B);j++)for(let i=i0;i<min(nx,i0+B);i++){
   if(far)g[i+nx*(j+ny*k)]=d;else{P[0]=lo[0]+i*h;P[1]=lo[1]+j*h;P[2]=lo[2]+k*h;g[i+nx*(j+ny*k)]=f(P);}}}
 const id=new Int32Array(nx*ny*nz).fill(-1),pos=[],nrm=[],idx=[];const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];const v=new Float32Array(8);
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let m=0;for(let c=0;c<8;c++){v[c]=g[i+(c&1)+nx*(j+(c>>1&1)+ny*(k+(c>>2)))];if(v[c]<0)m|=1<<c;}
  if(m===0||m===255)continue;let x=0,y=0,z=0,w=0;for(const[a,b]of E){if((m>>a&1)===(m>>b&1))continue;const t=v[a]/(v[a]-v[b]);x+=(a&1)+((b&1)-(a&1))*t;y+=(a>>1&1)+((b>>1&1)-(a>>1&1))*t;z+=(a>>2)+((b>>2)-(a>>2))*t;w++;}
  const p=[lo[0]+(i+x/w)*h,lo[1]+(j+y/w)*h,lo[2]+(k+z/w)*h];id[i+nx*(j+ny*k)]=pos.length/3;const e=h*.5;
  const nn=V.norm([f([p[0]+e,p[1],p[2]])-f([p[0]-e,p[1],p[2]]),f([p[0],p[1]+e,p[2]])-f([p[0],p[1]-e,p[2]]),f([p[0],p[1],p[2]+e])-f([p[0],p[1],p[2]-e])]);
  pos.push(...p);nrm.push(...nn);}
 const q=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?idx.push(a,b,c,a,c,d):idx.push(a,c,b,a,d,c);};
 for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=i+nx*(j+ny*k),s=g[o]<0;
  if(s!==(g[o+1]<0))q(id[o],id[o-nx],id[o-nx-nx*ny],id[o-nx*ny],s);
  if(s!==(g[o+nx]<0))q(id[o],id[o-nx*ny],id[o-nx*ny-1],id[o-1],s);
  if(s!==(g[o+nx*ny]<0))q(id[o],id[o-1],id[o-1-nx],id[o-nx],s);}
 return{pos,nrm,idx};}

// Mesh accumulator. Vertex: pos3 nrm3 (mat,ao,wTorso,wHead) (flutter,side)
class Builder{constructor(){this.v=[];this.i=[];}
 vert(p,n,mat,ao=1,wT=0,wH=0,fl=0,side=0){this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],mat,ao,wT,wH,fl,side);return this.v.length/12-1;}
 nets(mat,f,lo,hi,res,w){const m=surfaceNets(f,lo,hi,res),o=this.v.length/12;for(let k=0;k<m.pos.length;k+=3){const p=[m.pos[k],m.pos[k+1],m.pos[k+2]],q=w?w(p):[0,0,0];this.vert(p,[m.nrm[k],m.nrm[k+1],m.nrm[k+2]],mat,1,q[0],q[1],q[2]||0);}for(const t of m.idx)this.i.push(t+o);return this;}
 // parametric sheet P(u,v), smooth normals by finite difference
 sheet(mat,P,nu,nv,w,wrap){const o=this.v.length/12,e=1e-3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=P(u,v);
   const a=V.sub(P(u+e,v),P(u-e,v)),b=V.sub(P(u,min(v+e,1)),P(u,max(v-e,0)));const q=w?w(p,u,v):[0,0,0];this.vert(p,V.norm(V.cross(b,a)),mat,q[3]==null?1:q[3],q[0],q[1],q[2]||0);}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=o+j*(nu+1)+i;this.i.push(a,a+nu+1,a+1,a+1,a+nu+1,a+nu+2);}return this;}
 tube(mat,pts,r,seg=8,w,flat=1){const n=pts.length,o=this.v.length/12;let up=[0,1,0];for(let k=0;k<n;k++){const t=V.norm(V.sub(pts[min(k+1,n-1)],pts[max(k-1,0)]));let x=V.cross(up,t);if(V.len(x)<.05)x=V.cross([1,0,0],t);x=V.norm(x);const y=V.cross(t,x);up=y;const R=typeof r==='function'?r(k/(n-1)):r;
   for(let s=0;s<=seg;s++){const a=s/seg*TAU,d=V.add(V.mul(x,cos(a)),V.mul(y,sin(a)*flat)),nn=V.norm(V.add(V.mul(x,cos(a)*flat),V.mul(y,sin(a))));const p=V.mad(pts[k],d,R),q=w?w(p):[0,0,0];this.vert(p,nn,mat,1,q[0],q[1],q[2]||0);}}
  for(let k=0;k<n-1;k++)for(let s=0;s<seg;s++){const a=o+k*(seg+1)+s;this.i.push(a,a+1,a+seg+1,a+1,a+seg+2,a+seg+1);}
  for(const[k,d]of[[0,-1],[n-1,1]]){const t=V.norm(V.sub(pts[min(k+1,n-1)],pts[max(k-1,0)])),q=w?w(pts[k]):[0,0,0],c=this.vert(pts[k],V.mul(t,d),mat,1,q[0],q[1],q[2]||0);const b=[];for(let s=0;s<seg;s++){const z=(o+k*(seg+1)+s)*12;b.push(this.vert(this.v.slice(z,z+3),V.mul(t,d),mat,1,q[0],q[1],q[2]||0));}for(let s=0;s<seg;s++)this.i.push(c,b[s],b[(s+1)%seg]);}
  return this;}
 box(mat,c,b,m,w){const o=[[1,0,0],[0,1,0],[0,0,1]];for(let a=0;a<3;a++)for(const s of[-1,1]){const n=V.mul(o[a],s),u=o[(a+1)%3],v=o[(a+2)%3],k=[];for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,1]]){let p=[0,1,2].map(i=>n[i]*b[i]+u[i]*x*b[i]+v[i]*y*b[i]);let nn=n;if(m){p=M.dir(m,p);nn=V.norm(M.dir(m,n));}p=V.add(p,c);const q=w?w(p):[0,0,0];k.push(this.vert(p,nn,mat,1,q[0],q[1],q[2]||0));}s>0?this.i.push(k[0],k[1],k[2],k[0],k[2],k[3]):this.i.push(k[0],k[2],k[1],k[0],k[3],k[2]);}return this;}
 // surface of revolution: profile [[x,r],...] around axis x at centre c
 lathe(mat,c,prof,seg=48,matf){const o=this.v.length/12,n=prof.length;for(let j=0;j<n;j++){const a=prof[max(j-1,0)],b=prof[min(j+1,n-1)],dx=b[0]-a[0],dr=b[1]-a[1],l=Math.hypot(dx,dr)||1;for(let s=0;s<=seg;s++){const t=s/seg*TAU,cs=cos(t),sn=sin(t);this.vert([c[0]+prof[j][0],c[1]+prof[j][1]*cs,c[2]+prof[j][1]*sn],[-dr/l,dx/l*cs,dx/l*sn],matf?matf(j):mat);}}
  for(let j=0;j<n-1;j++)for(let s=0;s<seg;s++){const a=o+j*(seg+1)+s;this.i.push(a,a+1,a+seg+1,a+1,a+seg+2,a+seg+1);}return this;}
 // camera-facing ribbon along a polyline (expanded in the vertex shader; nrm carries the tangent)
 strand(mat,pts,width,shade,w){const n=pts.length,o=this.v.length/12;for(let k=0;k<n;k++){const t=V.norm(V.sub(pts[min(k+1,n-1)],pts[max(k-1,0)])),s=k/(n-1),q=w(pts[k],s),wd=width(s);this.vert(pts[k],t,mat,typeof shade==='function'?shade(s):shade,q[0],q[1],q[2],-wd);this.vert(pts[k],t,mat,typeof shade==='function'?shade(s):shade,q[0],q[1],q[2],wd);}
  for(let k=0;k<n-1;k++){const a=o+k*2;this.i.push(a,a+1,a+2,a+1,a+3,a+2);}return this;}
 mesh(){return new Mesh(new Float32Array(this.v),[3,3,4,2],this.i);}
 bakeAO(f,dist,from=0){for(let k=from*12;k<this.v.length;k+=12){if(this.v[k+6]>=20&&this.v[k+6]<30)continue;let o=0,w=1;for(let s=1;s<=5;s++){const d=dist*s/5,q=[this.v[k]+this.v[k+3]*d,this.v[k+1]+this.v[k+4]*d,this.v[k+2]+this.v[k+5]*d];o+=max(0,d-f(q))/d*w;w*=.7;}this.v[k+7]=clamp(1-o*.36,.08,1);}}
}
