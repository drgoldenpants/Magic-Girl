// Volumetric cloud kit used by tools/bake_clouds.py (ctypes). gcc -O3 -march=native -ffast-math -fopenmp -shared -fPIC
// A cloud is a voxel grid of density in 0..1. Shapes: hierarchies of spheres, displaced by billow noise. Light: direct sun by a
// slice sweep, multiple scattering of sun and sky by photon tracing. Views: any perspective through a spherical (azimuth, elevation) window.
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <omp.h>
typedef float F;
#define NV 128
static F *PN=0,*WN=0;                     // tiling noise: gradient noise and cellular distance, 8 cells across 128 voxels
static inline uint32_t hs(uint32_t x,uint32_t y,uint32_t z){uint32_t n=x*1597334673u^y*3812015801u^z*2798796415u;n=(n^(n>>15))*2246822519u;n^=n>>13;n*=3266489917u;return n^(n>>16);}
static inline F hf(uint32_t n){return (n>>8)*(1.f/16777216.f);}
static inline F qn(F t){return t*t*t*(t*(t*6-15)+10);}
static void noise_init(void){if(PN)return;PN=malloc(sizeof(F)*NV*NV*NV);WN=malloc(sizeof(F)*NV*NV*NV);const int C=8,S=NV/C;static F G[8*8*8][3],P[8*8*8][3];
 for(int i=0;i<C*C*C;i++){uint32_t n=hs(i,17,3),m=hs(i,5,91),k=hs(i,77,29);F z=hf(n)*2-1,a=hf(m)*6.2831853f,r=sqrtf(fmaxf(0,1-z*z));G[i][0]=r*cosf(a);G[i][1]=r*sinf(a);G[i][2]=z;P[i][0]=hf(n);P[i][1]=hf(m);P[i][2]=hf(k);}
 #pragma omp parallel for
 for(int z=0;z<NV;z++)for(int y=0;y<NV;y++)for(int x=0;x<NV;x++){F px=(x+.5f)/S,py=(y+.5f)/S,pz=(z+.5f)/S;int ix=px,iy=py,iz=pz;F fx=px-ix,fy=py-iy,fz=pz-iz,v=0,d=9;
  for(int k=0;k<2;k++)for(int j=0;j<2;j++)for(int i=0;i<2;i++){F*g=G[((iz+k)%C*C+(iy+j)%C)*C+(ix+i)%C];F w=(i?qn(fx):1-qn(fx))*(j?qn(fy):1-qn(fy))*(k?qn(fz):1-qn(fz));v+=w*(g[0]*(fx-i)+g[1]*(fy-j)+g[2]*(fz-k));}
  for(int k=-1;k<2;k++)for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){F*g=P[((iz+k+C)%C*C+(iy+j+C)%C)*C+(ix+i+C)%C];F a=i+g[0]-fx,b=j+g[1]-fy,c=k+g[2]-fz,q=a*a+b*b+c*c;if(q<d)d=q;}
  PN[(z*NV+y)*NV+x]=v*1.55f;WN[(z*NV+y)*NV+x]=sqrtf(d);}}
static inline F nz(const F*v,F x,F y,F z){x*=16;y*=16;z*=16;F ax=floorf(x),ay=floorf(y),az=floorf(z);int i=(int)ax&127,j=(int)ay&127,k=(int)az&127,i1=(i+1)&127,j1=(j+1)&127,k1=(k+1)&127;F fx=x-ax,fy=y-ay,fz=z-az;
 const F*a=v+(k*NV+j)*NV,*b=v+(k*NV+j1)*NV,*c=v+(k1*NV+j)*NV,*d=v+(k1*NV+j1)*NV;F p=a[i]+(a[i1]-a[i])*fx,q=b[i]+(b[i1]-b[i])*fx,r=c[i]+(c[i1]-c[i])*fx,s=d[i]+(d[i1]-d[i])*fx;p+=(q-p)*fy;r+=(s-r)*fy;return p+(r-p)*fz;}
static F fbm(F x,F y,F z,int n){F a=.5f,s=0;for(int i=0;i<n;i++){s+=a*nz(PN,x,y,z);F t=x;x=y*2.03f+3.1f;y=z*2.03f+7.7f;z=t*2.03f+1.3f;a*=.5f;}return s;}
void set_threads(int n){omp_set_num_threads(n);}
// grid g: nx,ny,nz,h,ox,oy,oz as doubles
typedef struct{int n[3];F h,o[3];}Grid;static Grid mk(const double*g){Grid G;for(int i=0;i<3;i++){G.n[i]=(int)g[i];G.o[i]=g[4+i];}G.h=g[3];return G;}
// signed distance (negative inside) of a union of spheres, smooth union of radius k*r ; sph: x,y,z,r (n rows)
void raster(F*d,const double*g,const F*sph,int n,F k,F margin){Grid G=mk(g);size_t N=(size_t)G.n[0]*G.n[1]*G.n[2];if(margin>=0)for(size_t i=0;i<N;i++)d[i]=1e3f;margin=fabsf(margin);
 #pragma omp parallel for schedule(dynamic,2)
 for(int z=0;z<G.n[2];z++){F pz=G.o[2]+(z+.5f)*G.h;for(int s=0;s<n;s++){const F*S=sph+4*s;F r=S[3],R=r+margin*fminf(1.f,r*4+.15f),dz=pz-S[2];if(fabsf(dz)>R)continue;F q=sqrtf(R*R-dz*dz);int y0=fmaxf(0,floorf((S[1]-q-G.o[1])/G.h)),y1=fminf(G.n[1]-1,ceilf((S[1]+q-G.o[1])/G.h));
   for(int y=y0;y<=y1;y++){F dy=G.o[1]+(y+.5f)*G.h-S[1],w=q*q-dy*dy;if(w<0)continue;w=sqrtf(w);int x0=fmaxf(0,floorf((S[0]-w-G.o[0])/G.h)),x1=fminf(G.n[0]-1,ceilf((S[0]+w-G.o[0])/G.h));F*D=d+((size_t)z*G.n[1]+y)*G.n[0];F c=dz*dz+dy*dy,kk=k*r+1e-6f;
     for(int x=x0;x<=x1;x++){F dx=G.o[0]+(x+.5f)*G.h-S[0],e=sqrtf(dx*dx+c)-r,a=D[x],hh=kk-fabsf(a-e);hh=hh>0?hh/kk:0;D[x]=(a<e?a:e)-hh*hh*kk*.25f;}}}}}
static inline F tri(const F*v,const Grid*G,F x,F y,F z,F out){x=(x-G->o[0])/G->h-.5f;y=(y-G->o[1])/G->h-.5f;z=(z-G->o[2])/G->h-.5f;F ax=floorf(x),ay=floorf(y),az=floorf(z);int i=ax,j=ay,k=az;if(i<0||j<0||k<0||i>=G->n[0]-1||j>=G->n[1]-1||k>=G->n[2]-1)return out;
 F fx=x-ax,fy=y-ay,fz=z-az;size_t sy=G->n[0],sz=(size_t)G->n[0]*G->n[1];const F*a=v+k*sz+j*sy+i,*b=a+sy,*c=a+sz,*d=c+sy;F p=a[0]+(a[1]-a[0])*fx,q=b[0]+(b[1]-b[0])*fx,r=c[0]+(c[1]-c[0])*fx,s=d[0]+(d[1]-d[0])*fx;p+=(q-p)*fy;r+=(s-r)*fy;return p+(r-p)*fz;}
void sample(const F*v,const double*g,const F*p,int n,F*o,F out){Grid G=mk(g);
 #pragma omp parallel for
 for(int i=0;i<n;i++)o[i]=tri(v,&G,p[3*i],p[3*i+1],p[3*i+2],out);}
// density from the signed distance: billows (cellular bumps with creases) + fine turbulence, edge width varying between crisp and wispy
// q: 0 billow scale (size of the largest bumps) 1 billow amplitude 2 octaves 3 gain 4 warp 5 crisp edge width 6 wispy edge width 7 wisp share 8 wisp scale 9 seed 10 base y 11 base fade 12 fine amplitude 13 inner variation 14 wisp erosion
void density(const F*sd,F*o,const double*g,const double*q){noise_init();Grid G=mk(g);F sc=1/q[0],am=q[1],gn=q[3],wp=q[4],e0=q[5],e1=q[6],ws=q[7],wf=1/q[8],se=q[9]*7.31f,by=q[10],bf=q[11],fa=q[12],iv=q[13],er=q[14];int oc=q[2];
 #pragma omp parallel for schedule(dynamic,2)
 for(int z=0;z<G.n[2];z++)for(int y=0;y<G.n[1];y++){size_t b=((size_t)z*G.n[1]+y)*G.n[0];F py=G.o[1]+(y+.5f)*G.h,pz=G.o[2]+(z+.5f)*G.h;for(int x=0;x<G.n[0];x++){F s=-sd[b+x];if(s<-am*1.6f-e1*1.5f){o[b+x]=0;continue;}F px=G.o[0]+(x+.5f)*G.h;
   if(s>am*2.2f+e1*1.2f&&iv<=0){o[b+x]=1;goto base;}{
   F u=px*sc+se,v=py*sc+se*.7f,w=pz*sc-se*.4f,a1=nz(PN,u*.55f,v*.55f,w*.55f),a2=nz(PN,v*.55f+3.7f,w*.55f+1.9f,u*.55f+5.1f),a3=nz(PN,w*.55f+7.1f,u*.55f+2.3f,v*.55f+4.3f);u+=wp*a1;v+=wp*a2;w+=wp*a3;
   F a=am,f=1,d=s;F mod=.55f+.9f*fminf(1,fmaxf(0,.5f+1.1f*a2));for(int i=0;i<oc;i++){F c=nz(WN,u*f,v*f,w*f);d+=a*mod*(.62f-1.25f*c*(.35f+.65f*c));a*=gn;f*=2.17f;u+=1.7f;v+=3.1f;w+=.9f;}
   F ww=nz(PN,px*wf+se,py*wf-se,pz*wf+4.4f)*.7f+nz(PN,px*wf*2.1f+9.1f,py*wf*2.1f+se,pz*wf*2.1f)*.35f,k=fminf(1,fmaxf(0,(ww+.75f*ws-.32f)*3.2f));k=k*k*(3-2*k);k*=fminf(1.f,ws*4);
   F t=fbm(u*2.9f+1.3f,v*2.9f,w*2.9f,4);d+=fa*t*(1+3.5f*k);F e=e0+(e1-e0)*k;d-=k*e1*er*(.35f+1.3f*t);
   F r=d/e;r=r<0?0:r>1?1:r;r=r*r*(3-2*r);if(k>0){F tt=.5f+.9f*fbm(u*1.7f+5,v*1.7f,w*1.7f+2,5);r*=1-k*.75f*(1-fminf(1,fmaxf(0,(tt-.30f)*2.6f)));}
   if(iv>0)r*=1-iv*fminf(1,fmaxf(0,.5f-1.3f*a1));o[b+x]=r;}
   base:if(bf>0){F t=(py-by)/bf+ .55f*nz(PN,px*sc*.8f+2,3.3f,pz*sc*.8f+se)+.25f*nz(PN,px*sc*2.3f,py*sc*2.3f,pz*sc*2.3f+se);t=t<0?0:t>1?1:t;o[b+x]*=t*t*(3-2*t);}}}}
// direct sun: transmittance at every voxel by sweeping slices away from the sun; L = direction towards the sun
void sun_sweep(const F*den,F*T,const double*g,const double*L,F sig){Grid G=mk(g);int A=fabs(L[2])>=fabs(L[0])&&fabs(L[2])>=fabs(L[1])?2:fabs(L[0])>=fabs(L[1])?0:1,B=A==0?1:0,C=A==2?1:2;size_t st[3]={1,G.n[0],(size_t)G.n[0]*G.n[1]};
 int na=G.n[A],nb=G.n[B],nc=G.n[C],dir=L[A]>0?-1:1,s0=L[A]>0?na-1:0;F db=L[B]/fabs(L[A]),dc=L[C]/fabs(L[A]),ds=G.h/fabs(L[A]);
 for(int i=0;i<na;i++){int a=s0+dir*i;
  #pragma omp parallel for
  for(int c=0;c<nc;c++)for(int b=0;b<nb;b++){size_t q=a*st[A]+b*st[B]+c*st[C];if(i==0){T[q]=1;continue;}F x=b+db,y=c+dc;x=x<0?0:x;y=y<0?0:y;F t=1;if(x<=nb-1&&y<=nc-1){int bi=x<nb-1?x:nb-2,ci=y<nc-1?y:nc-2;F fb=x-bi,fc=y-ci;size_t p=(a-dir)*st[A]+bi*st[B]+ci*st[C];
    F t00=T[p]*expf(-sig*ds*den[p]),t10=T[p+st[B]]*expf(-sig*ds*den[p+st[B]]),t01=T[p+st[C]]*expf(-sig*ds*den[p+st[C]]),t11=T[p+st[B]+st[C]]*expf(-sig*ds*den[p+st[B]+st[C]]);t=(t00*(1-fb)+t10*fb)*(1-fc)+(t01*(1-fb)+t11*fb)*fc;}T[q]=t;}}
 // include half of the voxel itself
 size_t N=(size_t)G.n[0]*G.n[1]*G.n[2];
 #pragma omp parallel for
 for(size_t i=0;i<N;i++)T[i]*=expf(-.5f*sig*ds*den[i]);}
static inline uint64_t rot(uint64_t x,int k){return(x<<k)|(x>>(64-k));}
typedef struct{uint64_t s0,s1;}Rng;static inline F rnd(Rng*r){uint64_t a=r->s0,b=r->s1,q=a+b;b^=a;r->s0=rot(a,24)^b^(b<<16);r->s1=rot(b,37);return(F)((q>>40)*(1.0/16777216.0));}
static void frame3(const F*d,F*t,F*b){if(fabsf(d[2])<.9f){F l=1/sqrtf(d[0]*d[0]+d[1]*d[1]);t[0]=-d[1]*l;t[1]=d[0]*l;t[2]=0;}else{F l=1/sqrtf(d[1]*d[1]+d[2]*d[2]);t[0]=0;t[1]=-d[2]*l;t[2]=d[1]*l;}b[0]=d[1]*t[2]-d[2]*t[1];b[1]=d[2]*t[0]-d[0]*t[2];b[2]=d[0]*t[1]-d[1]*t[0];}
static inline F hgp(F g,F c){F q=1+g*g-2*g*c;return(1-g*g)/(12.566371f*q*sqrtf(q));}
// photon tracing. mode 0: sun from direction L (deposits light scattered at least once, times the phase towards V when V is given), mode 1: sky dome (upper hemisphere, radiance 1)
// J: radiance carried on by one more (isotropic) scattering, in units of the sun irradiance / sky radiance. Similarity relation speeds up late orders.
void photons(const F*den,F*J,const double*g,int mode,const double*Ld,const double*Vd,F sig,F hg,int np,int seed,F hgdep){Grid G=mk(g);size_t N=(size_t)G.n[0]*G.n[1]*G.n[2];int nt=omp_get_max_threads();double*acc=calloc(N*nt,sizeof(double));
 F ext[3],ctr[3],R=0;for(int i=0;i<3;i++){ext[i]=G.n[i]*G.h;ctr[i]=G.o[i]+ext[i]*.5f;R+=ext[i]*ext[i];}R=.5f*sqrtf(R);F vol=G.h*G.h*G.h;
 #pragma omp parallel for schedule(static)
 for(int th=0;th<nt;th++){double*A=acc+N*th;Rng r={0x9E3779B97F4A7C15ull*(seed*64+th+1),0xBF58476D1CE4E5B9ull^(uint64_t)(seed*977+th*131+7)};for(int i=0;i<20;i++)rnd(&r);long cnt=np/nt;
  for(long ip=0;ip<cnt;ip++){F d[3];if(mode==0){for(int i=0;i<3;i++)d[i]=-Ld[i];}else{F z=rnd(&r),a=6.2831853f*rnd(&r),s=sqrtf(1-z*z);d[0]=s*cosf(a);d[1]=-z;d[2]=s*sinf(a);}
   F t[3],b[3];frame3(d,t,b);F rr=R*sqrtf(rnd(&r)),a=6.2831853f*rnd(&r),u=rr*cosf(a),v=rr*sinf(a),p[3];for(int i=0;i<3;i++)p[i]=ctr[i]-d[i]*R*1.001f+t[i]*u+b[i]*v;
   // enter the box
   F t0=0,t1=1e9;for(int i=0;i<3;i++){F iv=1/(fabsf(d[i])<1e-7f?1e-7f:d[i]),x=(G.o[i]-p[i])*iv,y=(G.o[i]+ext[i]-p[i])*iv;if(x>y){F q=x;x=y;y=q;}t0=fmaxf(t0,x);t1=fminf(t1,y);}if(t0>=t1)continue;for(int i=0;i<3;i++)p[i]+=d[i]*(t0+1e-5f);
   int n=0;F S=sig;for(int ev=0;ev<4000;ev++){F s=-logf(1-rnd(&r)+1e-9f)/S;int q[3],out=0;for(int i=0;i<3;i++){p[i]+=d[i]*s;q[i]=(int)floorf((p[i]-G.o[i])/G.h);if(q[i]<0||q[i]>=G.n[i])out=1;}if(out)break;size_t ix=((size_t)q[2]*G.n[1]+q[1])*G.n[0]+q[0];
    if(mode==1||n>0){F w=1/(S*vol);if(Vd&&n<4&&mode==0)w*=hgp(hgdep,-(d[0]*Vd[0]+d[1]*Vd[1]+d[2]*Vd[2]));else w*=.0795775f;A[ix]+=w;}
    if(rnd(&r)>den[ix])continue;n++;
    if(n<4){F c;if(hg>.01f){F k=(1-hg*hg)/(1-hg+2*hg*rnd(&r));c=(1+hg*hg-k*k)/(2*hg);}else c=2*rnd(&r)-1;F sn=sqrtf(fmaxf(0,1-c*c)),ph=6.2831853f*rnd(&r),cp=cosf(ph)*sn,sp=sinf(ph)*sn;frame3(d,t,b);for(int i=0;i<3;i++)d[i]=d[i]*c+t[i]*cp+b[i]*sp;}
    else{S=sig*(1-hg);F z=2*rnd(&r)-1,a=6.2831853f*rnd(&r),s=sqrtf(fmaxf(0,1-z*z));d[0]=s*cosf(a);d[1]=s*sinf(a);d[2]=z;}}}}
 double A=3.14159265*R*R,norm=mode==0?A/np:6.2831853*A/np;for(size_t i=0;i<N;i++){double s=0;for(int t=0;t<nt;t++)s+=acc[N*t+i];J[i]=s*norm;}free(acc);}
// box downsample by k
void down(const F*a,const double*g,int k,F*o){Grid G=mk(g);int nx=G.n[0]/k,ny=G.n[1]/k,nz=G.n[2]/k;F w=1.f/(k*k*k);
 #pragma omp parallel for
 for(int z=0;z<nz;z++)for(int y=0;y<ny;y++)for(int x=0;x<nx;x++){F s=0;for(int c=0;c<k;c++)for(int b=0;b<k;b++){const F*q=a+((size_t)(z*k+c)*G.n[1]+y*k+b)*G.n[0]+x*k;for(int i=0;i<k;i++)s+=q[i];}o[((size_t)z*ny+y)*nx+x]=s*w;}}
// view: camera at the origin of the world, az/el window. clouds: up to n grids with placement (scale, offset, mirror) sorted by the caller front to back
// ch per pixel: direct, ms, sky, alpha, depth (premultiplied)
typedef struct{const F*den,*T,*J,*K;const double*g,*gl;}Vol;
void view(F*img,int w,int h,const double*win,const F*den,const F*T,const double*g,const F*J,const F*K,const double*gl,const double*place,const double*L,F sig,F hg1,F hg2,F hgw,F stp,int ss,int over){
 Grid G=mk(g),C=mk(gl);F sc=place[0],off[3]={place[1],place[2],place[3]},mir=place[4],ax[3]={place[5],place[6],1};F lo[3],hi[3];for(int i=0;i<3;i++){lo[i]=G.o[i];hi[i]=G.o[i]+G.n[i]*G.h;}
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){F*P=img+5*((size_t)y*w+x);F acc[5]={0};
  for(int s=0;s<ss*ss;s++){F az=(win[0]+(win[1]-win[0])*(x+(s%ss+.5f)/ss)/w)*.01745329f,el=(win[3]+(win[2]-win[3])*(y+(s/ss+.5f)/ss)/h)*.01745329f;F d[3]={sinf(az)*cosf(el),sinf(el),-cosf(az)*cosf(el)},o[3];
   for(int i=0;i<3;i++)o[i]=-off[i]/(sc*ax[i]);F dd[3]={d[0]*mir/ax[0],d[1]/ax[1],d[2]};o[0]*=mir;F t0=1e-4f,t1=1e9f;for(int i=0;i<3;i++){F iv=1/(fabsf(dd[i])<1e-8f?1e-8f:dd[i]),a=(lo[i]-o[i])*iv,b=(hi[i]-o[i])*iv;if(a>b){F q=a;a=b;b=q;}t0=fmaxf(t0,a);t1=fminf(t1,b);}
   F Tr=1,A[5]={0};if(t0<t1){F c=d[0]*L[0]+d[1]*L[1]+d[2]*L[2],ph=12.566371f*(hgw*hgp(hg1,c)+(1-hgw)*hgp(hg2,c)),st=G.h*stp;uint32_t r=hs(x,y,s+1);F t=t0+st*hf(r);
    for(;t<t1&&Tr>.004f;t+=st){F px=o[0]+dd[0]*t,py=o[1]+dd[1]*t,pz=o[2]+dd[2]*t,e=tri(den,&G,px,py,pz,0);if(e<.002f)continue;F a=1-expf(-sig*e*st),k=Tr*a;A[0]+=k*tri(T,&G,px,py,pz,1)*ph;A[1]+=k*tri(J,&C,px,py,pz,0);A[2]+=k*tri(K,&C,px,py,pz,1);A[4]+=k*t*sc;Tr*=1-a;}A[3]=1-Tr;}
   for(int i=0;i<5;i++)acc[i]+=A[i];}
  F q=1.f/(ss*ss);if(over){F k=1-P[3];for(int i=0;i<5;i++)P[i]+=k*acc[i]*q;}else for(int i=0;i<5;i++)P[i]=acc[i]*q;}}
