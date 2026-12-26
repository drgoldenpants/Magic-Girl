// Shared helpers of the offline sky / mountain bakes (deterministic, no input pictures).
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
#include <omp.h>
#define PI 3.14159265358979f
#define DG (PI/180.f)
typedef struct{float x,y,z;}v3;
static inline v3 V3(float x,float y,float z){v3 r={x,y,z};return r;}
static inline v3 vadd(v3 a,v3 b){return V3(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline v3 vmul(v3 a,float k){return V3(a.x*k,a.y*k,a.z*k);}
static inline v3 vmix(v3 a,v3 b,float t){return V3(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);}
static inline v3 vmulv(v3 a,v3 b){return V3(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float vdot(v3 a,v3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline v3 vnorm(v3 a){return vmul(a,1.f/sqrtf(vdot(a,a)+1e-20f));}
static inline float clampf(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float mixf(float a,float b,float t){return a+(b-a)*t;}
static inline float sst(float a,float b,float x){float t=clampf((x-a)/(b-a),0,1);return t*t*(3-2*t);}
static inline v3 L3(float r,float g,float b){return V3(powf(r/255.f,2.2f),powf(g/255.f,2.2f),powf(b/255.f,2.2f));}// display colour -> linear display light
static inline uint32_t h32(int x,int y,int z){uint32_t h=(uint32_t)x*0x8da6b343u^(uint32_t)y*0xd8163841u^(uint32_t)z*0xcb1ab31fu;h^=h>>15;h*=0x2c1b3c6du;h^=h>>12;h*=0x297a2d39u;h^=h>>15;return h;}
static inline float hf(int x,int y,int z){return (h32(x,y,z)&0xffffff)/16777216.f;}
static inline float grd(uint32_t h,float x,float y,float z){int k=h&15;float u=k<8?x:y,v=k<4?y:(k==12||k==14)?x:z;return((k&1)?-u:u)+((k&2)?-v:v);}
static float pn3(float x,float y,float z){int i=(int)floorf(x),j=(int)floorf(y),k=(int)floorf(z);x-=i;y-=j;z-=k;float u=x*x*x*(x*(x*6-15)+10),v=y*y*y*(y*(y*6-15)+10),w=z*z*z*(z*(z*6-15)+10);
 float a=mixf(mixf(grd(h32(i,j,k),x,y,z),grd(h32(i+1,j,k),x-1,y,z),u),mixf(grd(h32(i,j+1,k),x,y-1,z),grd(h32(i+1,j+1,k),x-1,y-1,z),u),v),b=mixf(mixf(grd(h32(i,j,k+1),x,y,z-1),grd(h32(i+1,j,k+1),x-1,y,z-1),u),mixf(grd(h32(i,j+1,k+1),x,y-1,z-1),grd(h32(i+1,j+1,k+1),x-1,y-1,z-1),u),v);return mixf(a,b,w);}
static float fbm3(float x,float y,float z,int o){float s=0,a=.5f;for(int i=0;i<o;i++){s+=a*pn3(x,y,z);a*=.5f;x=x*2.03f+11.3f;y=y*2.03f+7.1f;z=z*2.03f+3.7f;}return s;}// about -.6 .. .6
static float wor3(float x,float y,float z){int i=(int)floorf(x),j=(int)floorf(y),k=(int)floorf(z);float m=9;for(int c=-1;c<=1;c++)for(int b=-1;b<=1;b++)for(int a=-1;a<=1;a++){uint32_t h=h32(i+a,j+b,k+c);float u=i+a+(h&1023)/1024.f-x,v=j+b+((h>>10)&1023)/1024.f-y,w=k+c+((h>>20)&1023)/1024.f-z,d=u*u+v*v+w*w;if(d<m)m=d;}return sqrtf(m);}
static inline float bil(const float*h,int nx,int nz,float u,float v){u=clampf(u,0,nx-1.001f);v=clampf(v,0,nz-1.001f);int i=(int)u,j=(int)v;float a=u-i,b=v-j;const float*q=h+(size_t)j*nx+i;return(q[0]*(1-a)+q[1]*a)*(1-b)+(q[nx]*(1-a)+q[nx+1]*a)*b;}
static float poly(const float(*p)[3],int n,float x,int c){if(x<=p[0][0])return p[0][c];for(int i=1;i<n;i++)if(x<p[i][0]){float t=(x-p[i-1][0])/(p[i][0]-p[i-1][0]);t=t*t*(3-2*t)*.5f+t*.5f;return mixf(p[i-1][c],p[i][c],t);}return p[n-1][c];}
static void blurf(float*a,int nx,int nz,float s){int r=(int)(s*1.2247f);if(r<1)return;float*t=malloc(sizeof(float)*(size_t)nx*nz);for(int it=0;it<2;it++){
#pragma omp parallel for
 for(int j=0;j<nz;j++){double q=0;float*A=a+(size_t)j*nx,*T=t+(size_t)j*nx;for(int i=-r;i<=r;i++)q+=A[i<0?0:i>=nx?nx-1:i];for(int i=0;i<nx;i++){T[i]=q/(2*r+1);int p=i+r+1,m=i-r;q+=A[p>=nx?nx-1:p]-A[m<0?0:m];}}
#pragma omp parallel for
 for(int i=0;i<nx;i++){double q=0;for(int j=-r;j<=r;j++)q+=t[(size_t)(j<0?0:j>=nz?nz-1:j)*nx+i];for(int j=0;j<nz;j++){a[(size_t)j*nx+i]=q/(2*r+1);int p=j+r+1,m=j-r;q+=t[(size_t)(p>=nz?nz-1:p)*nx+i]-t[(size_t)(m<0?0:m)*nx+i];}}}free(t);}
// ---- river erosion: priority flood routing + implicit stream power law + hillslope creep ----
typedef struct{float k;int i;}Hp;
static void hpush(Hp*h,int*n,Hp v){int i=(*n)++;while(i>0){int p=(i-1)/2;if(h[p].k<=v.k)break;h[i]=h[p];i=p;}h[i]=v;}
static Hp hpop(Hp*h,int*n){Hp r=h[0],v=h[--(*n)];int i=0;for(;;){int c=2*i+1;if(c>=*n)break;if(c+1<*n&&h[c+1].k<h[c].k)c++;if(h[c].k>=v.k)break;h[i]=h[c];i=c;}h[i]=v;return r;}
static void erode(float*h,const float*U,int nx,int nz,float dx,int steps,float dt,float K,float m,float creep,int seed){size_t N=(size_t)nx*nz;float*f=malloc(N*4),*A=malloc(N*4);int*rc=malloc(N*4),*od=malloc(N*4);uint8_t*vis=malloc(N);Hp*hp=malloc(sizeof(Hp)*N);float*rl=malloc(N*4);
 static const int DX[8]={1,-1,0,0,1,1,-1,-1},DZ[8]={0,0,1,-1,1,-1,1,-1};
 for(int s=0;s<steps;s++){for(size_t i=0;i<N;i++){h[i]+=U[i]*dt;vis[i]=0;}int n=0,c=0;
  for(int j=0;j<nz;j++)for(int i=0;i<nx;i++)if(i==0||j==0||i==nx-1||j==nz-1){size_t q=(size_t)j*nx+i;h[q]=h[q]-U[q]*dt;f[q]=h[q];rc[q]=-1;vis[q]=1;hpush(hp,&n,(Hp){f[q],(int)q});}
  while(n){Hp t=hpop(hp,&n);int q=t.i,x=q%nx,z=q/nx;od[c++]=q;for(int d=0;d<8;d++){int a=x+DX[d],b=z+DZ[d];if(a<0||b<0||a>=nx||b>=nz)continue;int p=b*nx+a;if(vis[p])continue;vis[p]=1;f[p]=h[p]>f[q]+1e-3f?h[p]:f[q]+1e-3f*(1+hf(p,seed,1));hpush(hp,&n,(Hp){f[p],p});}}
  for(size_t i=0;i<N;i++)A[i]=dx*dx;
  for(size_t q=0;q<N;q++){int x=q%nx,z=q/nx;if(x==0||z==0||x==nx-1||z==nz-1)continue;float b=-1;int r=-1;for(int d=0;d<8;d++){int p=(z+DZ[d])*nx+x+DX[d];float g=(f[q]-f[p])*(d<4?1.f:.7071f)*(.72f+.56f*hf((int)q,d,seed));if(f[p]<f[q]&&g>b){b=g;r=p;rl[q]=d<4?dx:dx*1.4142f;}}rc[q]=r;}
  for(int i=c-1;i>=0;i--){int q=od[i];if(rc[q]>=0)A[rc[q]]+=A[q];}
  for(int i=0;i<c;i++){int q=od[i],r=rc[q];if(r<0)continue;float F=K*powf(A[q],m)*dt/rl[q];h[q]=(h[q]+F*h[r])/(1+F);}
  if(creep>0){float k=creep;memcpy(f,h,N*4);
#pragma omp parallel for
   for(int j=1;j<nz-1;j++)for(int i=1;i<nx-1;i++){size_t q=(size_t)j*nx+i;h[q]=f[q]+k*((f[q-1]+f[q+1]+f[q-nx]+f[q+nx])*.2f+(f[q-1-nx]+f[q+1-nx]+f[q-1+nx]+f[q+1+nx])*.05f-f[q]);}}}
 free(f);free(A);free(rc);free(od);free(vis);free(hp);free(rl);}
static float*upsamp(const float*h,int nx,int nz,int NX,int NZ){float*o=malloc(sizeof(float)*(size_t)NX*NZ);for(int j=0;j<NZ;j++)for(int i=0;i<NX;i++)o[(size_t)j*NX+i]=bil(h,nx,nz,(float)i*(nx-1)/(NX-1),(float)j*(nz-1)/(NZ-1));return o;}
// target heights Ht (metres) -> eroded relief with the same broad shape; lv = number of doublings
static float*relief(const float*Ht,int nx,int nz,float dx,int lv,float sig,float rough,float creep,int seed,int lmin,float fine){int s=1<<lv;int cx=nx/s,cz=nz/s;float*h=malloc(sizeof(float)*cx*cz);for(int i=0;i<cx*cz;i++)h[i]=hf(i,seed,77)*2;
 for(int l=lv;l>=0;l--){int d=1<<l,X=nx/d,Z=nz/d;float*keep=NULL;if(l<lv){float*u=upsamp(h,cx,cz,X,Z);free(h);h=u;cx=X;cz=Z;if(l<lmin){blurf(h,X,Z,1.6f);keep=malloc(sizeof(float)*X*Z);memcpy(keep,h,sizeof(float)*X*Z);}for(int i=0;i<X*Z;i++)h[i]+=(hf(i,seed,l)-.5f)*dx*d*.05f;}float*U=malloc(sizeof(float)*X*Z);for(int j=0;j<Z;j++)for(int i=0;i<X;i++)U[j*X+i]=fmaxf(.02f,bil(Ht,nx,nz,(i+.5f)*d-.5f,(j+.5f)*d-.5f)/400.f)*1e-3f;
  static const int st[6]={16,24,34,60,120,160};erode(h,U,X,Z,dx*d,st[l>5?5:l],1.2e5f,rough*2e-4f,.45f,creep*(l==0?1.f:.6f),seed);free(U);if(keep){for(int i=0;i<X*Z;i++)h[i]=mixf(keep[i],h[i],fine);free(keep);}}
 float*a=malloc(sizeof(float)*(size_t)nx*nz),*b=malloc(sizeof(float)*(size_t)nx*nz);memcpy(a,h,sizeof(float)*(size_t)nx*nz);memcpy(b,Ht,sizeof(float)*(size_t)nx*nz);blurf(a,nx,nz,sig/dx);blurf(b,nx,nz,sig/dx);for(size_t i=0;i<(size_t)nx*nz;i++)h[i]=fmaxf(0,h[i])*clampf((b[i]+4)/(fmaxf(a[i],0)+4),.05f,20.f);free(a);free(b);return h;}
// lighting of a height field: sun visibility (soft), openness, normal. res: 5 floats per cell nx,ny,nz,vis,open
static float*shade(const float*h,int nx,int nz,float dx,v3 sun,float maxd,float ao1,float ao2){float*o=malloc(sizeof(float)*5*(size_t)nx*nz);size_t N=(size_t)nx*nz;float*b1=malloc(N*4),*b2=malloc(N*4);memcpy(b1,h,N*4);memcpy(b2,h,N*4);blurf(b1,nx,nz,ao1/dx);blurf(b2,nx,nz,ao2/dx);float hl=sqrtf(sun.x*sun.x+sun.z*sun.z),sx=sun.x/hl,sz=sun.z/hl,ta=sun.y/hl;
#pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<nz;j++)for(int i=0;i<nx;i++){size_t q=(size_t)j*nx+i;float l=h[(size_t)j*nx+(i?i-1:0)],r=h[(size_t)j*nx+(i<nx-1?i+1:i)],u=h[(size_t)(j?j-1:0)*nx+i],d=h[(size_t)(j<nz-1?j+1:j)*nx+i];v3 n=vnorm(V3(l-r,2*dx,u-d));float vis=1;for(float t=dx*1.5f;t<maxd;t+=dx*.8f+t*.05f){float x=i+sx*t/dx,z=j+sz*t/dx;if(x<0||z<0||x>nx-1||z>nz-1)break;float g=(bil(h,nx,nz,x,z)-h[q])/t;float w=clampf((ta-g)/(.06f+.0f*t)+.5f,0,1);if(w<vis)vis=w;if(vis<=0)break;}
  float op=.5f+clampf((h[q]-b1[q])/(ao1*.55f),-.5f,.5f)*.5f+clampf((h[q]-b2[q])/(ao2*.55f),-.5f,.5f)*.5f;float*e=o+q*5;e[0]=n.x;e[1]=n.y;e[2]=n.z;e[3]=vis;e[4]=clampf(op,0,1);}
 free(b1);free(b2);return o;}
// picture: linear display light, premultiplied nothing; az grows to the right, el upward
typedef struct{int w,h;float az0,az1,el0,el1;v3*c;}Img;
static Img newimg(int w,int h,float a0,float a1,float e0,float e1){Img m={w,h,a0,a1,e0,e1,calloc((size_t)w*h,sizeof(v3))};return m;}
static inline float pxaz(const Img*m,int i){return m->az0+(m->az1-m->az0)*(i+.5f)/m->w;}
static inline float pxel(const Img*m,int j){return m->el1-(m->el1-m->el0)*(j+.5f)/m->h;}
static void save(const char*n,const Img*m,int ss){int W=m->w/ss,H=m->h/ss;FILE*f=fopen(n,"wb");fprintf(f,"P6 %d %d 255\n",W,H);uint8_t*r=malloc(W*3);for(int j=0;j<H;j++){for(int i=0;i<W;i++){v3 s=V3(0,0,0);for(int b=0;b<ss;b++)for(int a=0;a<ss;a++)s=vadd(s,m->c[(size_t)(j*ss+b)*m->w+i*ss+a]);s=vmul(s,1.f/(ss*ss));float d=(hf(i,j,5)-.5f)*.9f;r[i*3]=clampf(powf(fmaxf(s.x,0),1/2.2f)*255+.5f+d,0,255);r[i*3+1]=clampf(powf(fmaxf(s.y,0),1/2.2f)*255+.5f+d,0,255);r[i*3+2]=clampf(powf(fmaxf(s.z,0),1/2.2f)*255+.5f+d,0,255);}fwrite(r,1,W*3,f);}fclose(f);free(r);}
// ---- clouds: noisy ellipsoids marched through with a light march, lit with a few scattering octaves ----
typedef struct{float az,el,da,de,rot,flat,rough,dens,freq;v3 tint;float haze;int seed;float fine;}Cloud;
static float cden(const Cloud*c,float x,float y,float z){float a=c->da/c->de,qx=x/a,qy=y<0?y*c->flat:y,qz=z/(.45f+.55f*a);float e=1-(qx*qx+qy*qy+qz*qz);if(e<=-.25f)return 0;float s=c->seed*17.3f,f=c->freq;
 // two steps of domain warping tear the outline, billows and fine filaments fill it
 float wx=fbm3(x*.55f*f+s,y*.8f*f,z*.6f*f,3)*1.15f/f,wy=fbm3(x*.55f*f,y*.8f*f+s,z*.6f*f+31,3)*.70f/f;x+=wx;y+=wy;float w2=fbm3(x*1.9f*f+s,y*2.4f*f,z*1.9f*f+7,2)*.34f/f;x+=w2;y-=w2*.6f;
 float n=fbm3(x*f*.75f+s,y*f*1.25f,z*f*.8f,5)*1.55f,b=.62f*(1-wor3(x*f*1.25f+s,y*f*1.7f,z*f*1.25f))+.38f*(1-wor3(x*f*2.9f,y*f*3.6f+s,z*f*2.9f))-.52f;
 float d=e*.95f-.34f+n*c->rough+b*.75f*c->rough+(c->fine>0?fbm3(x*f*3.4f,y*f*6.5f+s,z*f*3.4f,4)*c->fine*.9f*(1.15f-clampf(e,0,1)):0);return d<=0?0:d>=.55f?c->dens:c->dens*sst(0,.55f,d);}
static void clouds(Img*m,const Cloud*L,int n,v3 sunc,v3 skyc,v3 gndc,float saz,float sel,int steps){
#pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<m->h;j++){float el=pxel(m,j);for(int i=0;i<m->w;i++){float az=pxaz(m,i);v3 C=V3(0,0,0);float T=1;for(int k=0;k<n&&T>.01f;k++){const Cloud*c=L+k;float u=(az-c->az)*cosf(c->el*DG),v=el-c->el,cr=cosf(c->rot*DG),sr=sinf(c->rot*DG),x=(cr*u+sr*v)/c->de,y=(-sr*u+cr*v)/c->de,a=c->da/c->de;float e=1.25f-(x*x/(a*a)+(y<0?y*y*c->flat*c->flat:y*y));if(e<=0)continue;float zz=sqrtf(e)*(.45f+.55f*a),dz=2*zz/steps;
   float la=(saz-c->az)*DG,sx=sinf(la)*cosf(sel*DG),sy=sinf((sel-c->el)*DG)*.8f+.15f,sz=cosf(la)*cosf(sel*DG);v3 s=vnorm(V3(cr*sx+sr*sy,-sr*sx+cr*sy,sz));float mu=s.z;float t=1;v3 q=V3(0,0,0);float jt=hf(i,j,k);
   for(int g=0;g<steps;g++){float z=-zz+(g+jt)*dz,d=cden(c,x,y,z);if(d<=.004f)continue;float od=0,st=.10f,p=.05f;for(int r=0;r<6;r++){od+=cden(c,x+s.x*p,y+s.y*p,z+s.z*p)*st;p+=st*.5f;st*=1.55f;p+=st*.5f;}
    float I=0,A=1,B=1,G=.72f;for(int o=0;o<4;o++){float ph=(1-G*G)/powf(1+G*G-2*G*mu,1.5f)*.55f+.45f*(1-.09f)/powf(1+.09f+.6f*mu,1.5f);I+=A*expf(-od*3.4f*B)*fminf(ph,1.6f);A*=.62f;B*=.36f;G*=.5f;}
    float h=clampf(.5f+.5f*y,0,1);v3 l=vadd(vmul(sunc,I),vmix(gndc,skyc,h));float al=1-expf(-d*dz*3.4f);q=vadd(q,vmul(l,t*al));t*=1-al;if(t<.01f)break;}
   if(t<.999f){v3 tint=c->tint;q=vmulv(q,tint);C=vadd(C,vmul(q,T));T*=t;}}
  if(T<.9995f){v3*o=m->c+(size_t)j*m->w+i;*o=vadd(vmul(*o,T),V3(fminf(C.x,1.02f),fminf(C.y,1.02f),fminf(C.z,1.02f)));}}}}
