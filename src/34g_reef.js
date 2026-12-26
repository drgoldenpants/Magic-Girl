// ---------- the one flight only: the low reef under her way, rebuilt as one closed body of wet rock, and the water at the foot of the near rocks ----------
// The dive's own skerries (r_sk1-3) are thin sheets with slits and overhangs: seen from far that is rock, seen close from above it is not. Here the same ground is taken as a height over the sea
// (so nothing can be open), rounded into masses, with weed, barnacles, a wet dark line and foam. Big rocks keep their meshes and get only the collar: dark reflection and surf that laps at the foot.
// The first film never comes here (34_cliff.js asks for JX, JOURNEY or LAY.now). Everything is a function of the place and of uT.
const VS_REEF=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aA;uniform mat4 uVP;out vec3 vP,vN;out vec2 vA;void main(){vP=aP;vN=aN;vA=aA;gl_Position=uVP*vec4(aP,1.);}`;
const G_REEFH=G_NOISE+G_D+G_CAM+`uniform vec3 uFogC,uFogL,uSun;uniform float uFogD;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
vec3 air(vec3 c,vec3 p,float ds){return mix(c,mix(uFogL,uFogC,smoothstep(-.60,-.12,(p.y-uEye.y)/ds)),1.-exp(-pow(max(0.,ds-60.)*uFogD*1.15,1.5)));}
// how high the swell stands on the rock here and now
float surge(vec2 q){return .5+.5*sin(uT*1.7+6.28*n2(q*.07));}
`;
const FS_REEF=G_REEFH+`in vec3 vP,vN;in vec2 vA;
void main(){vec3 p=vP;float ds=length(p-uEye);if(p.y<-.3)discard;vec2 q=p.xz,g=q+vec2(.9,-.7)*p.y;float near=smoothstep(170.,45.,ds),mid=smoothstep(450.,120.,ds);
 vec3 n=normalize(vN);
 // grain of the stone: a small relief on the normal
 {float e=.14,a=fbm2(g*1.15,4),b=fbm2((g+vec2(e,0.))*1.15,4),c=fbm2((g+vec2(0.,e))*1.15,4);n=normalize(n+vec3(a-b,0.,a-c)*5.*near);}
 float big=fbm2(q*.09+3.,4),med=fbm2(g*.37+9.,4),fine=fbm2(g*2.4,3);
 vec3 t=mix(vec3(44.,48.,54.),vec3(118.,110.,97.),smoothstep(.30,.70,big*.55+med*.45));t=mix(t,vec3(78.,82.,87.),smoothstep(.52,.70,fbm2(q*.16+31.,3))*.8);   // the stone of the cliff (34_a_face.js)
 t*=1.+mid*.9*(med-.45)+near*1.0*(fine-.45);
 // beds of the stone, tilted, and cracks that wander over the tops
 {float b=(p.y+q.x*.06+q.y*.035+1.4*fbm2(q*.2,3))*1.25,f=fract(b);t*=1.+mid*(.28*(h12(ivec2(int(floor(b)),7))-.5)-.30*(1.-smoothstep(.0,.16,f)));
  float k=abs(fbm2(g*.23+17.,4)-.5),k2=abs(fbm2(g*.61+5.,3)-.5);t*=1.-.55*mid*smoothstep(.024,.004,k);t*=1.-.40*near*smoothstep(.030,.006,k2);}
 float y=p.y+1.1*(med-.5);
 // weed: gold-brown and dark green cushions low down and in the hollows
 {float w=smoothstep(.45,.62,fbm2(q*.29+53.,4))*smoothstep(4.6,2.0,y+vA.x*1.5);vec3 wc=mix(vec3(58.,62.,24.),vec3(132.,98.,36.),smoothstep(.35,.65,fbm2(q*.8+7.,3)))*(.65+.8*n2(q*5.+p.y*3.));t=mix(t,wc,w*.92);}
 // barnacles: a pale crust in a band above the water
 {float b=smoothstep(.75,1.15,y)*smoothstep(2.5,1.6,y)*smoothstep(.40,.58,fbm2(q*.6+71.,3)),s=mix(.45,smoothstep(.52,.72,n2(q*7.5+p.y*5.)),smoothstep(110.,30.,ds));t=mix(t,vec3(188.,182.,164.),b*s*.85);}
 float wet=smoothstep(1.25,.55,y);t=mix(t,t*vec3(.34,.33,.35),wet);
 float ao=clamp(1.+vA.x*.8,.38,1.1);
 float l=clamp(dot(n,uSun)*.80+.24,0.,1.),sky=.6+.4*n.y;vec3 col=t*(vec3(1.34,1.20,.98)*l+vec3(.30,.38,.52)*sky)*ao;
 // the wet stone mirrors the sky at a flat look and shines in small points
 {vec3 v=normalize(uEye-p),h=normalize(v+uSun);float damp=max(wet,.55*smoothstep(2.4,1.2,y));col+=damp*(vec3(70.,96.,122.)*pow(1.-max(0.,dot(n,v)),3.)+vec3(150.,150.,140.)*pow(max(0.,dot(n,h)),40.)*smoothstep(.45,.75,n2(q*4.+uT*.6)));}
 col=min(col,vec3(232.));
 // foam on the stone where the swell runs up, and water that drains off it
 {float run=.18+.75*surge(q)*surge(q*2.7+5.),lace=fbm2(q*1.6+vec2(uT*.35,-uT*.22),4),f=smoothstep(run+.22,run-.22,p.y+1.3*(lace-.5))*smoothstep(.36,.58,lace),
   drain=smoothstep(run+1.5,run,p.y)*smoothstep(.66,.84,n2(vec2(q.x*2.6+q.y*1.9,p.y*.8+uT*1.6)));col=mix(col,vec3(222.,232.,236.),clamp(f+.4*drain,0.,1.)*mid);}
 oC=vec4(air(D(col.r,col.g,col.b),p,ds),1.);oV=vec4(velOf(p,vec3(0.)),ds,1.);}`;
// the collar on the water. vN.xz: the way out from the rock, vA: distance from the foot (negative under the rock), height of the rock that stands there
const FS_COLLAR=G_REEFH+`in vec3 vP,vN;in vec2 vA;
void main(){vec3 p=vP;float ds=length(p-uEye),d=vA.x;vec2 q=p.xz;
 vec2 te=normalize(uEye.xz-q),o=vN.xz/max(1e-3,length(vN.xz));
 // the rock stands upside down in the water on the side the eye looks from, broken by the ripples
 float rip=fbm2(q*vec2(.55,.55)+vec2(uT*.5,-uT*.3),3)-.5,L=clamp(vA.y*.6*max(1.,(ds-40.)/55.),1.2,70.),   // at a flat look the image lies far out on the water
 face=smoothstep(-.35,.55,dot(o,te));
 float ref=smoothstep(L,L*.1,d+rip*(3.2+.3*L))*(.25+.75*face)*.70*(1.-smoothstep(L*.7,L+4.,d))*(1.-smoothstep(60.,72.,d));
 // surf: a thin unbroken lip at the foot, lace behind it that comes and goes with the swell
 float s=surge(q),s2=surge(q*2.3+11.),big=smoothstep(12.,22.,vA.y),lace=fbm2(q*1.25+vec2(uT*.28,uT*.17),4),lace2=n2(q*3.7-uT*vec2(.5,.3)),e=d+1.5*(fbm2(q*.55+9.,3)-.5),reach=(.55+2.6*s*s2)*(1.+.8*big);
 float f=max(smoothstep(.75+.7*big,.15,e+.6*(lace2-.5))*(.55+.45*smoothstep(.3,.55,lace)),smoothstep(reach,reach*.25,e)*smoothstep(.45,.66,lace*.75+lace2*.25));
 // old foam that drifts further out
 f=max(f,.45*smoothstep(reach+3.,reach,e)*smoothstep(.58,.74,fbm2(q*.6-vec2(uT*.2,0.)+23.,4))*smoothstep(.4,.6,lace2));
 f*=smoothstep(8.5,6.5,d);
 vec3 fc=D(214.,228.,234.)*(.86+.2*lace2),dk=D(7.,30.,40.);fc=air(fc,p,ds);dk=air(dk,p,ds);
 float a=ref+f*(1.-ref);if(a<.01)discard;oC=vec4(dk*ref*(1.-f)+fc*f,a);oV=a>.5?vec4(velOf(p,vec3(0.)),ds,1.):vec4(0.);}`;
const REEF={
 LOW:['r_sk1','r_sk2','r_sk3'],BIG:['r_block','r_stack'],
 // the highest point of a mesh over every place of a grid (-9: nothing there)
 raster(s,x0,z0,nx,nz,dx){const h=new Float32Array(nx*nz).fill(-9),v=s.v,ix=s.ix;for(let t=0;t<ix.length;t+=3){const a=ix[t]*12,b=ix[t+1]*12,c=ix[t+2]*12,ax=v[a],az=v[a+2],bx=v[b]-ax,bz=v[b+2]-az,cx=v[c]-ax,cz=v[c+2]-az,det=bx*cz-bz*cx;if(Math.abs(det)<1e-9)continue;
    const i0=max(0,floor((ax+min(0,bx,cx)-x0)/dx)),i1=min(nx-1,Math.ceil((ax+max(0,bx,cx)-x0)/dx)),j0=max(0,floor((az+min(0,bz,cz)-z0)/dx)),j1=min(nz-1,Math.ceil((az+max(0,bz,cz)-z0)/dx));
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const px=x0+i*dx-ax,pz=z0+j*dx-az,u=(px*cz-pz*cx)/det,w=(pz*bx-px*bz)/det;if(u<-.02||w<-.02||u+w>1.02)continue;const y=v[a+1]+u*(v[b+1]-v[a+1])+w*(v[c+1]-v[a+1]);if(y>h[j*nx+i])h[j*nx+i]=y;}}return h;},
 blur(a,nx,nz,r){const o=new Float32Array(a.length),t=new Float32Array(a.length);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let s=0,n=0;for(let k=-r;k<=r;k++){const q=i+k;if(q<0||q>=nx)continue;const w=r+1-Math.abs(k);s+=a[j*nx+q]*w;n+=w;}t[j*nx+i]=s/n;}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let s=0,n=0;for(let k=-r;k<=r;k++){const q=j+k;if(q<0||q>=nz)continue;const w=r+1-Math.abs(k);s+=t[q*nx+i]*w;n+=w;}o[j*nx+i]=s/n;}return o;},
 box(s){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let k=0;k<s.v.length;k+=12){if(s.v[k+1]<-.5)continue;x0=min(x0,s.v[k]);x1=max(x1,s.v[k]);z0=min(z0,s.v[k+2]);z1=max(z1,s.v[k+2]);}return[x0,x1,z0,z1];},
 // rounded boulders: how far inside the nearest of a jittered lattice of domes
 domes(x,z,c,seed){const i=floor(x/c),j=floor(z/c);let best=0;for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const q=i+a,r=j+b,h=k=>hash1(q*127.1+r*311.7+k+seed),px=(q+.15+.7*h(1))*c,pz=(r+.15+.7*h(2))*c,R=c*(.62+.35*h(3)),d=((x-px)**2+(z-pz)**2)/(R*R);if(d<1)best=max(best,Math.sqrt(1-d)*(.55+.45*h(4)));}return best;},
 grid(nx,nz,x0,z0,dx,vert,keep){const a=new Float32Array(nx*nz*8),ix=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)a.set(vert(x0+i*dx,z0+j*dx,i,j),(j*nx+i)*8);for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const k=j*nx+i;if(keep(k,k+1,k+nx,k+nx+1))ix.push(k,k+nx,k+1,k+1,k+nx,k+nx+1);}return new Mesh(a,[3,3,2],ix);},
 init(){if(this.ready)return;this.ready=true;const G=SCENES.D.G;   // as the dive stands them up (the far rock is scaled there)
  this.rock=[];this.foot=[];this.p=new Prog('reef',FS_REEF,VS_REEF);this.pc=new Prog('collar',FS_COLLAR,VS_REEF);
  this.LOW.forEach((name,m)=>{const s=G[name],[bx0,bx1,bz0,bz1]=this.box(s),dx=.34,pad=9,x0=bx0-pad,z0=bz0-pad,nx=Math.ceil((bx1-bx0+2*pad)/dx)+1,nz=Math.ceil((bz1-bz0+2*pad)/dx)+1,raw=this.raster(s,x0,z0,nx,nz,dx);
   const land=raw.map(v=>v>.05?1:0),soft=this.blur(land,nx,nz,4),top=this.blur(raw.map(v=>max(0,v)),nx,nz,4),H=new Float32Array(nx*nz),sd=m*57+3;
   for(let j=0,k=0;j<nz;j++)for(let i=0;i<nx;i++,k++){const x=x0+i*dx,z=z0+j*dx,wx=x+1.6*(noise3(x*.21,sd,z*.21)-.5),wz=z+1.6*(noise3(x*.21,sd+9,z*.21)-.5),e=soft[k]+.45*(noise3(x*.33,sd+4,z*.33)-.5),inw=sstep(.22,.62,e);
    const big=this.domes(wx,wz,5.2,sd),small=this.domes(wx,wz,1.9,sd+200),base=top[k]/max(.3,soft[k]);
    H[k]=e<.16?-1.4:mix(-1.4,max(.25,base*(.50+.62*big)+.55*small*(.4+.6*sstep(.5,2.5,base))+.35*(noise3(x*.9,sd+2,z*.9)-.5)+.12*(noise3(x*2.6,sd,z*2.6)-.5)),inw);}
   const low=this.blur(H,nx,nz,3),at=(i,j)=>H[clamp(j,0,nz-1)*nx+clamp(i,0,nx-1)];
   this.rock.push(this.grid(nx,nz,x0,z0,dx,(x,z,i,j)=>{const n=V.norm([at(i-1,j)-at(i+1,j),2*dx,at(i,j-1)-at(i,j+1)]),k=j*nx+i;return[x,H[k],z,...n,clamp((H[k]-low[k])*1.3,-1,.5),0];},(...q)=>q.some(k=>H[k]>-.3)));
   this.foot.push(this.collar(H.map(v=>v>.02?v:-9),x0,z0,nx,nz,dx,2,0,8.6));});
  for(const name of this.BIG){const s=G[name],[bx0,bx1,bz0,bz1]=this.box(s),dx=.6,pad=76,x0=bx0-pad,z0=bz0-pad,nx=Math.ceil((bx1-bx0+2*pad)/dx)+1,nz=Math.ceil((bz1-bz0+2*pad)/dx)+1;
   this.foot.push(this.collar(this.atWater(s,x0,z0,nx,nz,dx),x0,z0,nx,nz,dx,2,1.9,74));}},
// where a rock that leans out over the sea really stands: its walls at the height of the water, and everything they shut in
 atWater(s,x0,z0,nx,nz,dx){const top=this.raster(s,x0,z0,nx,nz,dx),wall=new Uint8Array(nx*nz),v=s.v,ix=s.ix;
  for(let t=0;t<ix.length;t+=3){const P=[0,1,2].map(k=>{const q=ix[t+k]*12;return[v[q],v[q+1],v[q+2]];});if(min(P[0][1],P[1][1],P[2][1])>.6||max(P[0][1],P[1][1],P[2][1])<-.6)continue;
   const[a,b,c]=P,m=Math.ceil(max(V.len(V.sub(b,a)),V.len(V.sub(c,a)),V.len(V.sub(c,b)))/(dx*.5))+1;for(let i=0;i<=m;i++)for(let j=0;j<=m-i;j++){const u=i/m,w=j/m,p=[0,1,2].map(k=>a[k]+(b[k]-a[k])*u+(c[k]-a[k])*w);if(Math.abs(p[1])>.6)continue;const q=Math.round((p[0]-x0)/dx),r=Math.round((p[2]-z0)/dx);if(q>=0&&r>=0&&q<nx&&r<nz)wall[r*nx+q]=1;}}
  const out=new Uint8Array(nx*nz),st=[0];out[0]=1;const wide=k=>wall[k]||wall[k-1]||wall[k+1]||wall[k-nx]||wall[k+nx];while(st.length){const k=st.pop(),i=k%nx;for(const q of[i>0?k-1:-1,i<nx-1?k+1:-1,k-nx,k+nx])if(q>=0&&q<nx*nz&&!out[q]&&!wide(q)){out[q]=1;st.push(q);}}
  return top.map((y,k)=>out[k]?-9:max(.1,y));},
 // the water round what stands in it (h: heights on a grid, above 0 is rock); step: every how manyth point makes the mesh
 // off: how far the foot stands out beyond the grid's own outline
 collar(h,x0,z0,nx,nz,dx,step,off,reach){const N=nx*nz,far=1e9,dist=inside=>{const d=new Float32Array(N).fill(far);for(let k=0;k<N;k++)if((h[k]>0)===inside)d[k]=0;const o=[[-1,0,1],[0,-1,1],[-1,-1,1.414],[1,-1,1.414],[-2,-1,2.236],[2,-1,2.236],[-1,-2,2.236],[1,-2,2.236]];
    for(const s of[1,-1])for(let q=0;q<N;q++){const k=s>0?q:N-1-q,i=k%nx,j=(k-i)/nx;for(const[a,b,c]of o){const u=i+a*s,v=j+b*s;if(u>=0&&u<nx&&v>=0&&v<nz)d[k]=min(d[k],d[v*nx+u]+c);}}return d;};
  const out=dist(true),into=dist(false),D0=new Float32Array(N);for(let k=0;k<N;k++)D0[k]=(out[k]>0?out[k]-.5:.5-into[k])*dx-off;const D_=this.blur(D0,nx,nz,2);
  // the height of the rock that stands nearest: spread the tops outwards
  let T=h.map(v=>max(0,v));for(let it=0;it<(reach>9?7:3);it++){const o=T.slice(),r=reach>9?4+it*4:4+it*3;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){let m=o[j*nx+i];for(const[a,b]of[[-r,0],[r,0],[0,-r],[0,r]]){const u=i+a,v=j+b;if(u>=0&&u<nx&&v>=0&&v<nz)m=max(m,o[v*nx+u]*.96);}T[j*nx+i]=m;}}T=this.blur(T,nx,nz,4);
  const mx=Math.floor((nx-1)/step)+1,mz=Math.floor((nz-1)/step)+1,at=(i,j)=>D_[clamp(j,0,nz-1)*nx+clamp(i,0,nx-1)],ds=[];
  return this.grid(mx,mz,x0,z0,dx*step,(x,z,i,j)=>{const a=i*step,b=j*step,d=at(a,b);ds[j*mx+i]=d;return[x,.07,z,at(a+3,b)-at(a-3,b),0,at(a,b+3)-at(a,b-3),d,T[b*nx+a]];},(...q)=>q.some(k=>ds[k]<reach)&&q.some(k=>ds[k]>-1.6));},
 draw(U,fog){this.init();const u={...U,...fog,uSun:SUN_D};this.p.use(u);for(const m of this.rock)m.draw();
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-4);this.pc.use(u);for(const m of this.foot)m.draw();gl.disable(gl.POLYGON_OFFSET_FILL);gl.depthMask(true);gl.disable(gl.BLEND);},
};
