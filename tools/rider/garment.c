// Cloth solver for the dress (compiled to garment.wasm by build_dress.sh, driven by garment.mjs).
// Extended position based dynamics with many small substeps and one sweep per substep:
//   warp and weft threads (stiff when pulled, soft when pushed together), diagonals (soft: woven cloth shears easily),
//   isometric bending of every pair of neighbouring triangles (no memory of a curved shape) with inner friction,
//   air: pressure from the local wind on every triangle, friction along it, and the pull of the flow around bulges, which makes waves run down the cloth,
//   contacts with capsules, distance grids, the broom stick, a second layer of cloth, and a cover that keeps the back of the skirt down.
// Units: metres, seconds, kilograms. Every array is owned by the caller; the order of the slots is the list SLOTS in garment.mjs.
typedef double D;typedef float F;
#define EX __attribute__((visibility("default")))
extern unsigned char __heap_base;static unsigned long heap;
EX void*alloc(int n){if(!heap)heap=((unsigned long)&__heap_base+63)&~63ul;void*r=(void*)heap;heap=(heap+n+63)&~63ul;unsigned long q=(heap+65535)/65536,m=__builtin_wasm_memory_size(0);if(q>m)__builtin_wasm_memory_grow(0,q-m);return r;}
static int I[96];static D R[64];
EX int*slotsI(void){return I;}
EX D*slotsR(void){return R;}
enum{X_,V_,P_,F_,W_,WI_,NV_,VN_,VT_,TRI_,EA_,EB_,EL_,ET_,EC_,EKT_,EKC_,BI_,BK_,BA_,BQ_,BG_,AI_,A0_,A1_,AC_,TI_,TA_,TD_,CAP_,GRID_,WAVE_,SIG_,PR_,CLIST_,CN_,SHEAD_,SNEXT_,SPAIR_,REST_,ROD_,CVI_,CVP_,CVT_,LAY_,DEG_,SPOS_,CVC_, N_,NT_,NE_,NB_,NA_,NTE_,NCAP_,NGRID_,NWAVE_,NSP_,NROD_,NCV_,NVIS_,SPMAX_, NETA_,NETB_,TUBA_,TUBB_};
// NETA, NETB (may be 0): the air on a net of places at the start and the end of the film frame: 3 x lowest corner, 3 x 1/spacing, 3 x number of points, then x y z of the air, z fastest. It is added to the wind of the skirt.
// TUBA, TUBB (may be 0): the bundle of straw at the start and the end: lowest z, 1/spacing, number of rows, gap, friction, then middle x, y, half width, half height for every row
enum{G0,G1,G2,OM0,OM1,OM2,AL0,AL1,AL2,DAMP,VMAX,TH,MU,SELFT,CD,CT,RHO,FLUT,VISC,BTAU,U0,U1,U2,Q0,Q1,Q2,S0,S1,S2,T0,T1,T2,TBU0,TBU1,TBS0,TBS1,RODR,RODZ0,RODZ1,RODQ0,RODQ1,RODUP,CVU,SMU,PRK0,PRK1,GUARD0,GUARD1,STMAX};
#define DA(s) ((D*)I[s])
#define IA(s) ((int*)I[s])
static inline D sq(D a){return a*a;}
static inline D mn(D a,D b){return a<b?a:b;}
static inline D mx(D a,D b){return a>b?a:b;}
static inline D rt(D a){return __builtin_sqrt(a);}
static inline D fab(D a){return __builtin_fabs(a);}
static inline D sine(D t){t*=.15915494309189535;t-=__builtin_floor(t+.5);D z=t*(8.-16.*fab(t));return z*(.775+.225*fab(z));}
static inline D lerp(D a,D b,D t){return a+(b-a)*t;}
// ---- air
static void net(D u){const D*A=DA(NETA_),*B=DA(NETB_),*x=DA(X_);D*o=DA(WI_);int n=I[N_],ny=(int)A[7],nz=(int)A[8],nn[3]={(int)A[6],ny,nz};for(int i=0;i<n;i++){D f[3];int c[3];for(int k=0;k<3;k++){D q=(x[3*i+k]-A[k])*A[3+k];q=q<0?0:q>nn[k]-1.0001?nn[k]-1.0001:q;c[k]=(int)q;f[k]=q-c[k];}
  for(int q=0;q<8;q++){D w=(q&1?f[2]:1-f[2])*(q&2?f[1]:1-f[1])*(q&4?f[0]:1-f[0]);int j=9+3*(((c[0]+(q>>2))*ny+c[1]+((q>>1)&1))*nz+c[2]+(q&1));for(int k=0;k<3;k++)o[3*i+k]+=w*lerp(A[j+k],B[j+k],u);}}}
static void wind(D u){int n=I[N_],nw=I[NWAVE_];const D*x=DA(X_),*sg=DA(SIG_),*Wv=DA(WAVE_);D*o=DA(WI_);const D om[3]={R[OM0],R[OM1],R[OM2]};
 D a[3],b[3];for(int k=0;k<3;k++){a[k]=lerp(R[U0+k],R[S0+k],u);b[k]=lerp(R[Q0+k],R[T0+k],u);}D ta=lerp(R[TBU0],R[TBU1],u),tb=lerp(R[TBS0],R[TBS1],u);
 for(int i=0;i<n;i++){o[3*i]=0;o[3*i+1]=0;o[3*i+2]=0;}
 for(int q=0;q<nw;q++){const D*w=Wv+8*q;D kx=w[0],ky=w[1],kz=w[2],ph=lerp(w[3],w[4],u),A=w[5],B=w[6],C=w[7];for(int i=0;i<n;i++){D s=sine(kx*x[3*i]+ky*x[3*i+1]+kz*x[3*i+2]+ph);o[3*i]+=A*s;o[3*i+1]+=B*s;o[3*i+2]+=C*s;}}
 for(int i=0;i<n;i++){D s=sg[i],t=lerp(ta,tb,s),X=x[3*i],Y=x[3*i+1],Z=x[3*i+2];o[3*i]=lerp(a[0],b[0],s)+o[3*i]*t-(om[1]*Z-om[2]*Y);o[3*i+1]=lerp(a[1],b[1],s)+o[3*i+1]*t-(om[2]*X-om[0]*Z);o[3*i+2]=lerp(a[2],b[2],s)+o[3*i+2]*t-(om[0]*Y-om[1]*X);}}
static void aero(D u,int even){int n=I[N_],nt=I[NT_],ne=I[NE_];const D*x=DA(X_),*v=DA(V_),*wi=DA(WI_),*pr=DA(PR_),*dg=DA(DEG_);D*f=DA(F_),*nv=DA(NV_),*vn=DA(VN_),*vt=DA(VT_);const int*t3=IA(TRI_),*ea=IA(EA_),*eb=IA(EB_);D k=.5*R[RHO]*R[CD]/3,kt=.5*R[RHO]*R[CT]/3,fl=R[FLUT],pk=lerp(R[PRK0],R[PRK1],u)/6;
 for(int i=0;i<3*n;i++){f[i]=0;nv[i]=0;}
 for(int t=0;t<nt;t++){int a=3*t3[3*t],b=3*t3[3*t+1],c=3*t3[3*t+2];D ux=x[b]-x[a],uy=x[b+1]-x[a+1],uz=x[b+2]-x[a+2],wx=x[c]-x[a],wy=x[c+1]-x[a+1],wz=x[c+2]-x[a+2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx;nv[a]+=nx;nv[a+1]+=ny;nv[a+2]+=nz;nv[b]+=nx;nv[b+1]+=ny;nv[b+2]+=nz;nv[c]+=nx;nv[c+1]+=ny;nv[c+2]+=nz;}
 if(fl>0&&even){for(int i=0;i<n;i++){int j=3*i;D l=1/rt(nv[j]*nv[j]+nv[j+1]*nv[j+1]+nv[j+2]*nv[j+2]+1e-30);vn[i]=((wi[j]-v[j])*nv[j]+(wi[j+1]-v[j+1])*nv[j+1]+(wi[j+2]-v[j+2])*nv[j+2])*l;}
  for(int r=0;r<I[NVIS_];r++){for(int i=0;i<n;i++)vt[i]=0;for(int e=0;e<ne;e++){vt[ea[e]]+=vn[eb[e]];vt[eb[e]]+=vn[ea[e]];}for(int i=0;i<n;i++)vn[i]=.4*vn[i]+.6*vt[i]*dg[i];}}
 for(int t=0;t<nt;t++){int ia=t3[3*t],ib=t3[3*t+1],ic=t3[3*t+2],a=3*ia,b=3*ib,c=3*ic;D rx=(wi[a]+wi[b]+wi[c]-v[a]-v[b]-v[c])*(1./3),ry=(wi[a+1]+wi[b+1]+wi[c+1]-v[a+1]-v[b+1]-v[c+1])*(1./3),rz=(wi[a+2]+wi[b+2]+wi[c+2]-v[a+2]-v[b+2]-v[c+2])*(1./3),ux=x[b]-x[a],uy=x[b+1]-x[a+1],uz=x[b+2]-x[a+2],wx=x[c]-x[a],wy=x[c+1]-x[a+1],wz=x[c+2]-x[a+2],nx=uy*wz-uz*wy,ny=uz*wx-ux*wz,nz=ux*wy-uy*wx,l=rt(nx*nx+ny*ny+nz*nz)+1e-14,A=.5*l;nx/=l;ny/=l;nz/=l;
  D q=rx*nx+ry*ny+rz*nz,s=rt(rx*rx+ry*ry+rz*rz),tx=rx-q*nx,ty=ry-q*ny,tz=rz-q*nz,N=k*A*q*s,Q=kt*A*s;
  if(fl>0){D fa=vn[ia],fb=vn[ib]-fa,fc=vn[ic]-fa; // slope of the normal air speed along the flow
   D gx=(fb*(wy*nz-wz*ny)+fc*(uz*ny-uy*nz)),gy=(fb*(wz*nx-wx*nz)+fc*(ux*nz-uz*nx)),gz=(fb*(wx*ny-wy*nx)+fc*(uy*nx-ux*ny));D d=(gx*tx+gy*ty+gz*tz)/l,lim=.5*s*s*R[RHO];d*=fl;d=d>lim?lim:d<-lim?-lim:d;N+=d*A*(1./3);}
  N+=pk*A*2*(pr[ia]+pr[ib]+pr[ic])*(1./3);D fx=N*nx+Q*tx,fy=N*ny+Q*ty,fz=N*nz+Q*tz;f[a]+=fx;f[a+1]+=fy;f[a+2]+=fz;f[b]+=fx;f[b+1]+=fy;f[b+2]+=fz;f[c]+=fx;f[c+1]+=fy;f[c+2]+=fz;}}
// ---- contacts
static inline void fric(D*x,const D*p,int j,D nx,D ny,D nz,D m,D vx,D vy,D vz){D dx=x[j]-p[j]-vx,dy=x[j+1]-p[j+1]-vy,dz=x[j+2]-p[j+2]-vz,dn=dx*nx+dy*ny+dz*nz;dx-=dn*nx;dy-=dn*ny;dz-=dn*nz;D l=rt(dx*dx+dy*dy+dz*dz)+1e-14,k=m>=l?1:m/l;x[j]-=dx*k;x[j+1]-=dy*k;x[j+2]-=dz*k;}
typedef struct{D lo[3],h;int N[3],frame;F*a;int pad;D mu,th;D M0[12],M1[12];}Grid; // M0, M1: frame at the start and the end of the film frame (three axes, origin)
static int samp(const Grid*g,D x,D y,D z,D*o){D X=(x-g->lo[0])/g->h,Y=(y-g->lo[1])/g->h,Z=(z-g->lo[2])/g->h;const int*N=g->N;if(!(X>=0&&Y>=0&&Z>=0&&X<N[0]-1&&Y<N[1]-1&&Z<N[2]-1))return 0;int i=(int)X,j=(int)Y,k=(int)Z;D u=X-i,v=Y-j,w=Z-k;int s=N[2],r=N[1]*s;const F*a=g->a+i*r+j*s+k;
 D c000=a[0],c001=a[1],c010=a[s],c011=a[s+1],c100=a[r],c101=a[r+1],c110=a[r+s],c111=a[r+s+1],c00=c000+(c100-c000)*u,c01=c001+(c101-c001)*u,c10=c010+(c110-c010)*u,c11=c011+(c111-c011)*u,c0=c00+(c10-c00)*v,c1=c01+(c11-c01)*v;
 o[0]=c0+(c1-c0)*w;D gx=((c100-c000)*(1-v)+(c110-c010)*v)*(1-w)+((c101-c001)*(1-v)+(c111-c011)*v)*w,gy=(c10-c00)*(1-w)+(c11-c01)*w,gz=c1-c0,l=1/rt(gx*gx+gy*gy+gz*gz+1e-18);o[1]=gx*l;o[2]=gy*l;o[3]=gz*l;return 1;}
static void gridAt(const Grid*g,D u,D*o){for(int i=0;i<12;i++)o[i]=lerp(g->M0[i],g->M1[i],u);}
// lists of vertices near every collider; list k starts at CLIST+k*n
static void broad(D u,D m){int n=I[N_],nc=I[NCAP_],ng=I[NGRID_];const D*x=DA(X_),*c=DA(CAP_);int*L=IA(CLIST_),*cn=IA(CN_);const int*ly=IA(LAY_); // lay: cloth held firmly by a strap does not feel the limbs
 for(int k=0;k<nc;k++,c+=16){int q=0,*l=L+k*n;D ax=lerp(c[0],c[6],u),ay=lerp(c[1],c[7],u),az=lerp(c[2],c[8],u),bx=lerp(c[3],c[9],u)-ax,by=lerp(c[4],c[10],u)-ay,bz=lerp(c[5],c[11],u)-az,L2=1/(bx*bx+by*by+bz*bz+1e-12),r=mx(c[12],c[13])+m;r*=r;for(int i=0;i<n;i++){if(ly[i])continue;D X=x[3*i]-ax,Y=x[3*i+1]-ay,Z=x[3*i+2]-az,t=(X*bx+Y*by+Z*bz)*L2;t=t<0?0:t>1?1:t;X-=t*bx;Y-=t*by;Z-=t*bz;if(X*X+Y*Y+Z*Z<r)l[q++]=i;}cn[k]=q;}
 const Grid*g=(const Grid*)I[GRID_];for(int k=0;k<ng;k++,g++){int q=0,*l=L+(nc+k)*n;D M[12],s[4];gridAt(g,u,M);for(int i=0;i<n;i++){D X=x[3*i]-M[9],Y=x[3*i+1]-M[10],Z=x[3*i+2]-M[11];if(samp(g,M[0]*X+M[1]*Y+M[2]*Z,M[3]*X+M[4]*Y+M[5]*Z,M[6]*X+M[7]*Y+M[8]*Z,s)&&s[0]<m)l[q++]=i;}cn[nc+k]=q;}
 // broom stick: threads close to it
 int q=0,*l=IA(ROD_);if(R[RODR]>0){D Q=lerp(R[RODQ0],R[RODQ1],u);const int*ea=IA(EA_),*eb=IA(EB_);for(int e=0;e<I[NE_];e++){int a=3*ea[e],b=3*eb[e];if(mn(fab(x[a]),fab(x[b]))<.06&&mn(fab(x[a+1]-Q),fab(x[b+1]-Q))<.06)l[q++]=e;}}I[NROD_]=q;}
static void contacts(D u,D iu,D em){int n=I[N_],nc=I[NCAP_],ng=I[NGRID_];D*x=DA(X_);const D*p=DA(P_),*c=DA(CAP_);const int*L=IA(CLIST_),*cn=IA(CN_);D th=R[TH];
 for(int k=0;k<nc;k++,c+=16){D ax=lerp(c[0],c[6],u),ay=lerp(c[1],c[7],u),az=lerp(c[2],c[8],u),bx=lerp(c[3],c[9],u)-ax,by=lerp(c[4],c[10],u)-ay,bz=lerp(c[5],c[11],u)-az,L2=1/(bx*bx+by*by+bz*bz+1e-12),dr=c[13]-c[12],mu=c[14],vax=(c[6]-c[0])*iu,vay=(c[7]-c[1])*iu,vaz=(c[8]-c[2])*iu,vbx=(c[9]-c[3])*iu-vax,vby=(c[10]-c[4])*iu-vay,vbz=(c[11]-c[5])*iu-vaz;const int*l=L+k*n;
  for(int q=0;q<cn[k];q++){int j=3*l[q];D X=x[j]-ax,Y=x[j+1]-ay,Z=x[j+2]-az,t=(X*bx+Y*by+Z*bz)*L2;t=t<0?0:t>1?1:t;X-=t*bx;Y-=t*by;Z-=t*bz;D r=c[12]+dr*t+th,d2=X*X+Y*Y+Z*Z;if(d2<r*r){D d=rt(d2)+1e-9,e=mn(r-d,em);X/=d;Y/=d;Z/=d;x[j]+=X*e;x[j+1]+=Y*e;x[j+2]+=Z*e;fric(x,p,j,X,Y,Z,e*mu,vax+vbx*t,vay+vby*t,vaz+vbz*t);}}}
 const Grid*g=(const Grid*)I[GRID_];for(int k=0;k<ng;k++,g++){D M[12],s[4];gridAt(g,u,M);const int*l=L+(nc+k)*n;const D*A=g->M0,*B=g->M1;D mt=g->th,mu=g->mu;
  for(int q=0;q<cn[nc+k];q++){int j=3*l[q];D X=x[j]-M[9],Y=x[j+1]-M[10],Z=x[j+2]-M[11],a=M[0]*X+M[1]*Y+M[2]*Z,b=M[3]*X+M[4]*Y+M[5]*Z,e=M[6]*X+M[7]*Y+M[8]*Z;if(!samp(g,a,b,e,s))continue;D d=s[0]-mt;if(d<0){D nx=M[0]*s[1]+M[3]*s[2]+M[6]*s[3],ny=M[1]*s[1]+M[4]*s[2]+M[7]*s[3],nz=M[2]*s[1]+M[5]*s[2]+M[8]*s[3];x[j]-=d*nx;x[j+1]-=d*ny;x[j+2]-=d*nz;
    fric(x,p,j,nx,ny,nz,-d*mu,((B[0]-A[0])*a+(B[3]-A[3])*b+(B[6]-A[6])*e+B[9]-A[9])*iu,((B[1]-A[1])*a+(B[4]-A[4])*b+(B[7]-A[7])*e+B[10]-A[10])*iu,((B[2]-A[2])*a+(B[5]-A[5])*b+(B[8]-A[8])*e+B[11]-A[11])*iu);}}}
 if(R[RODR]>0){const int*l=IA(ROD_),*ea=IA(EA_),*eb=IA(EB_);const D*w=DA(W_);D Q=lerp(R[RODQ0],R[RODQ1],u),r=R[RODR];for(int q=0;q<I[NROD_];q++){int e=l[q],a=3*ea[e],b=3*eb[e];D ax=x[a],ay=x[a+1]-Q,dx=x[b]-ax,dy=x[b+1]-Q-ay,t=-(ax*dx+ay*dy)/(dx*dx+dy*dy+1e-12);t=t<0?0:t>1?1:t;D X=ax+t*dx,Y=ay+t*dy,z=x[a+2]+t*(x[b+2]-x[a+2]),d=rt(X*X+Y*Y);if(d<r&&z>R[RODZ0]&&z<R[RODZ1]){D nx=X/(d+1e-9),ny=Y/(d+1e-9);if(d<.004||(ny<-.2&&R[RODUP]>0)){nx=0;ny=1;}D wa=w[ea[e]]*(1-t),wb=w[eb[e]]*t,c=(r-(X*nx+Y*ny))/(wa*(1-t)+wb*t+1e-9);x[a]+=nx*c*wa;x[a+1]+=ny*c*wa;x[b]+=nx*c*wb;x[b+1]+=ny*c*wb;}}}}
// ---- the bundle of straw: a tube of oval cross-section along z that moves and bends
static void tube(D u,D iu){const D*A=DA(TUBA_),*B=DA(TUBB_);D*x=DA(X_);const D*p=DA(P_);int n=I[N_],N=(int)A[2];D z0=A[0],id=A[1],g=A[3],mu=A[4];for(int i=0;i<n;i++){int j=3*i;D q=(x[j+2]-z0)*id;if(q<0)continue;if(q>N-1.001)q=N-1.001;int k=(int)q;D f=q-k;const D*a=A+5+4*k,*b=B+5+4*k;D c0[4],c1[4],c[4];for(int e=0;e<4;e++){c0[e]=lerp(a[e],a[e+4],f);c1[e]=lerp(b[e],b[e+4],f);c[e]=lerp(c0[e],c1[e],u);}
  D rx=c[2]+g,ry=c[3]+g,X=x[j]-c[0],Y=x[j+1]-c[1],ex=X/rx,ey=Y/ry,d2=ex*ex+ey*ey;if(d2>=1)continue;D d=rt(d2)+1e-6,nx=ex/rx,ny=ey/ry,l=rt(nx*nx+ny*ny)+1e-9;nx/=l;ny/=l;D k_=(1-d)/d,mx_=X*k_,my=Y*k_,e=rt(mx_*mx_+my*my)+1e-12,lim=mn(1.,.0012/e);x[j]+=mx_*lim;x[j+1]+=my*lim;fric(x,p,j,nx,ny,0,mn(e,.0012)*mu,(c1[0]-c0[0])*iu,(c1[1]-c0[1])*iu,0);}}
// ---- cloth on cloth: pairs of vertices of different layers, collected on a hash grid
static void pairs(D T){int n=I[N_],np=0,M=I[SPMAX_],*head=IA(SHEAD_),*key=IA(SNEXT_),*ord=key+n;const D*x=DA(X_),*r=DA(REST_);int*o=IA(SPAIR_);F*sp=(F*)I[SPOS_];const int H=1<<15;D ic=1/T;F Rr=sq(2.6*R[SELFT]),T2=T*T;
#define KEY(a,b,c) ((((unsigned)(a)*73856093u)^((unsigned)(b)*19349663u)^((unsigned)(c)*83492791u))&(H-1))
 // vertices sorted by cell (counting sort), so that the search runs over neighbours in memory
 for(int i=0;i<=H;i++)head[i]=0;for(int i=0;i<n;i++){int j=3*i,k=KEY((int)__builtin_floor(x[j]*ic),(int)__builtin_floor(x[j+1]*ic),(int)__builtin_floor(x[j+2]*ic));key[i]=k;head[k+1]++;}for(int i=0;i<H;i++)head[i+1]+=head[i];
 for(int i=0;i<n;i++){int k=head[key[i]]++;ord[k]=i;for(int e=0;e<3;e++){sp[6*k+e]=x[3*i+e];sp[6*k+3+e]=r[3*i+e];}}for(int i=H;i>0;i--)head[i]=head[i-1];head[0]=0;
 static const signed char NB[13][3]={{1,0,0},{-1,1,0},{0,1,0},{1,1,0},{-1,-1,1},{0,-1,1},{1,-1,1},{-1,0,1},{0,0,1},{1,0,1},{-1,1,1},{0,1,1},{1,1,1}};
 for(int k=0;k<n;k++){const F*A=sp+6*k;F X=A[0],Y=A[1],Z=A[2];int i=ord[k],a=(int)__builtin_floor(x[3*i]*ic),b=(int)__builtin_floor(x[3*i+1]*ic),c=(int)__builtin_floor(x[3*i+2]*ic);for(int q=-1;q<13;q++){int e,s;if(q<0){s=k+1;e=head[key[i]+1];}else{int h=KEY(a+NB[q][0],b+NB[q][1],c+NB[q][2]);s=head[h];e=head[h+1];}
   for(int m=s;m<e;m++){const F*B=sp+6*m;F dx=B[0]-X,dy=B[1]-Y,dz=B[2]-Z;if(dx*dx+dy*dy+dz*dz>=T2)continue;F u=B[3]-A[3],v=B[4]-A[4],w=B[5]-A[5];if(u*u+v*v+w*w<Rr)continue;if(np<M){o[2*np]=i;o[2*np+1]=ord[m];np++;}}}}I[NSP_]=np;}
static void selfc(void){D*x=DA(X_),T=R[SELFT],T2=T*T,mu=R[SMU];const D*p=DA(P_),*w=DA(W_);const int*o=IA(SPAIR_);for(int k=0;k<I[NSP_];k++){int i=o[2*k],q=o[2*k+1],a=3*i,b=3*q;D dx=x[a]-x[b],dy=x[a+1]-x[b+1],dz=x[a+2]-x[b+2],l2=dx*dx+dy*dy+dz*dz;if(l2>=T2||l2<1e-16)continue;D l=rt(l2),W=1/(w[i]+w[q]),s=(T-l)/l*W;D A=w[i],B=w[q];x[a]+=dx*s*A;x[a+1]+=dy*s*A;x[a+2]+=dz*s*A;x[b]-=dx*s*B;x[b+1]-=dy*s*B;x[b+2]-=dz*s*B;
  D nx=dx/l,ny=dy/l,nz=dz/l,rx=(x[a]-p[a])-(x[b]-p[b]),ry=(x[a+1]-p[a+1])-(x[b+1]-p[b+1]),rz=(x[a+2]-p[a+2])-(x[b+2]-p[b+2]),rn=rx*nx+ry*ny+rz*nz;rx-=rn*nx;ry-=rn*ny;rz-=rn*nz;D rl=rt(rx*rx+ry*ry+rz*rz)+1e-14,m=mu*(T-l),c=(m>=rl?1:m/rl)*W;x[a]-=rx*c*A;x[a+1]-=ry*c*A;x[a+2]-=rz*c*A;x[b]+=rx*c*B;x[b+1]+=ry*c*B;x[b+2]+=rz*c*B;}}
// ---- one film frame
EX void frame(int sub,D dt){int n=I[N_],ne=I[NE_],nb=I[NB_],na=I[NA_];D h=dt/sub,ih=1/h,ih2=ih*ih,iu=1./sub;D*x=DA(X_),*v=DA(V_),*p=DA(P_),*f=DA(F_);const D*w=DA(W_);const int*ea=IA(EA_),*eb=IA(EB_),*bi=IA(BI_);const D*el=DA(EL_),*bk=DA(BK_);D*kt=DA(EKT_),*kc=DA(EKC_),*bq=DA(BQ_),*bg=DA(BG_);
 {const D*et=DA(ET_),*ec=DA(EC_),*ba=DA(BA_);for(int e=0;e<ne;e++){D W=w[ea[e]]+w[eb[e]];kt[e]=.5/(W+et[e]*ih2);kc[e]=.5/(W+ec[e]*ih2);}D tau=R[BTAU]*ih;for(int b=0;b<nb;b++){D W=0;for(int k=0;k<4;k++)W+=w[bi[4*b+k]]*sq(bk[4*b+k]);bq[b]=1/((1+tau)*W+ba[b]*ih2);bg[b]=tau;}}
 D dm=1-R[DAMP]*h,vm=R[VMAX],g0=R[G0],g1=R[G1],g2=R[G2],o0=R[OM0],o1=R[OM1],o2=R[OM2],a0=R[AL0],a1=R[AL1],a2=R[AL2];int rot=o0||o1||o2||a0||a1||a2;
 for(int s=0;s<sub;s++){D u=(s+1)*iu;if(s%10==0){wind(s*iu);if(I[NETA_])net(s*iu);broad(u,.022);}if(s%5==0)aero(s*iu,s%10==0);if(R[SELFT]>0&&s%8==0)pairs(R[SELFT]+.006);
  for(int i=0;i<n;i++){int j=3*i;D k=h*w[i],a=v[j]*dm+h*g0+k*f[j],b=v[j+1]*dm+h*g1+k*f[j+1],c=v[j+2]*dm+h*g2+k*f[j+2];if(rot){D X=x[j],Y=x[j+1],Z=x[j+2],q=2*h,cx=o1*Z-o2*Y,cy=o2*X-o0*Z,cz=o0*Y-o1*X,A=a,B=b,C=c;a-=h*(a1*Z-a2*Y+o1*cz-o2*cy)+q*(o1*C-o2*B);b-=h*(a2*X-a0*Z+o2*cx-o0*cz)+q*(o2*A-o0*C);c-=h*(a0*Y-a1*X+o0*cy-o1*cx)+q*(o0*B-o1*A);}D l=a*a+b*b+c*c;if(l>vm*vm){D q=vm/rt(l);a*=q;b*=q;c*=q;}p[j]=x[j];p[j+1]=x[j+1];p[j+2]=x[j+2];x[j]+=h*a;x[j+1]+=h*b;x[j+2]+=h*c;}
  // threads: the direction of the sweep alternates, so that pulls travel both ways
#define EDGE {int a=3*ea[e],b=3*eb[e];D dx=x[a]-x[b],dy=x[a+1]-x[b+1],dz=x[a+2]-x[b+2],c=(dx*dx+dy*dy+dz*dz)*el[e]-1,q=c>0?mn(c,.6)*kt[e]:c*kc[e],A=w[ea[e]]*q,B=w[eb[e]]*q;x[a]-=A*dx;x[a+1]-=A*dy;x[a+2]-=A*dz;x[b]+=B*dx;x[b+1]+=B*dy;x[b+2]+=B*dz;}
  if(s&1)for(int e=ne-1;e>=0;e--)EDGE else for(int e=0;e<ne;e++)EDGE
  for(int b=0;b<nb;b++){const int*i=bi+4*b;const D*k=bk+4*b;int A=3*i[0],B=3*i[1],C=3*i[2],Q=3*i[3];D t=bg[b],q=-bq[b],s0=((1+t)*(k[0]*x[A]+k[1]*x[B]+k[2]*x[C]+k[3]*x[Q])-t*(k[0]*p[A]+k[1]*p[B]+k[2]*p[C]+k[3]*p[Q]))*q,s1=((1+t)*(k[0]*x[A+1]+k[1]*x[B+1]+k[2]*x[C+1]+k[3]*x[Q+1])-t*(k[0]*p[A+1]+k[1]*p[B+1]+k[2]*p[C+1]+k[3]*p[Q+1]))*q,s2=((1+t)*(k[0]*x[A+2]+k[1]*x[B+2]+k[2]*x[C+2]+k[3]*x[Q+2])-t*(k[0]*p[A+2]+k[1]*p[B+2]+k[2]*p[C+2]+k[3]*p[Q+2]))*q;
   D wa=w[i[0]]*k[0],wb=w[i[1]]*k[1],wc=w[i[2]]*k[2],wd=w[i[3]]*k[3];x[A]+=wa*s0;x[A+1]+=wa*s1;x[A+2]+=wa*s2;x[B]+=wb*s0;x[B+1]+=wb*s1;x[B+2]+=wb*s2;x[C]+=wc*s0;x[C+1]+=wc*s1;x[C+2]+=wc*s2;x[Q]+=wd*s0;x[Q+1]+=wd*s1;x[Q+2]+=wd*s2;}
  {const int*ai=IA(AI_);const D*t0=DA(A0_),*t1=DA(A1_),*ac=DA(AC_);for(int k=0;k<na;k++){int i=ai[k],j=3*i;D q=w[i]/(w[i]+ac[k]*ih2);x[j]+=(lerp(t0[3*k],t1[3*k],u)-x[j])*q;x[j+1]+=(lerp(t0[3*k+1],t1[3*k+1],u)-x[j+1])*q;x[j+2]+=(lerp(t0[3*k+2],t1[3*k+2],u)-x[j+2])*q;}}
  {const int*ti=IA(TI_),*ta=IA(TA_);const D*td=DA(TD_);for(int k=0;k<I[NTE_];k++){int a=3*ti[k],b=3*ta[k];D dx=x[b]-x[a],dy=x[b+1]-x[a+1],dz=x[b+2]-x[a+2],l2=dx*dx+dy*dy+dz*dz,d=td[k];if(l2>d*d){D q=1-d/rt(l2);x[a]+=dx*q;x[a+1]+=dy*q;x[a+2]+=dz*q;}}}
  // cover: CVP and CVT hold a plane (normal, offset) at the start and the end of the frame that a listed vertex must not pass; CVC: how soft it is (a vertex may be listed several times)
  {const int*ci=IA(CVI_);const D*c0=DA(CVP_),*c1=DA(CVT_),*cc=DA(CVC_);D cu=R[CVU]*ih2;for(int k=0;k<I[NCV_];k++){int i=ci[k],j=3*i;D nx=lerp(c0[4*k],c1[4*k],u),ny=lerp(c0[4*k+1],c1[4*k+1],u),nz=lerp(c0[4*k+2],c1[4*k+2],u),d=nx*x[j]+ny*x[j+1]+nz*x[j+2]-lerp(c0[4*k+3],c1[4*k+3],u);if(d>0){D q=d*w[i]/(w[i]+cu*cc[k]);x[j]-=nx*q;x[j+1]-=ny*q;x[j+2]-=nz*q;}}}
  if(R[SELFT]>0)selfc();
  if(I[TUBA_])tube(u,iu);
  contacts(u,iu,5.*h);   // limbs push cloth out with 5 m/s at most: cloth that was caught inside does not jump
  for(int j=0;j<3*n;j++)v[j]=(x[j]-p[j])*ih;
  // inner friction: neighbours share a little of their speed, which calms ripples of the size of the mesh and leaves the folds alone
  if(R[VISC]>0&&s%16==15){const D*dg=DA(DEG_);D c=mn(.45,R[VISC]*h*16);for(int e=0;e<ne;e++){int i=ea[e],q=eb[e],a=3*i,b=3*q;D k=c*mn(dg[i],dg[q]);for(int r=0;r<3;r++){D d=(v[b+r]-v[a+r])*k;v[a+r]+=d;v[b+r]-=d;}}}}}
