// bake_cliffsky.c : clouds of the cliff shot, ray-marched in 3D (called by bake_cliffsky.py)
// stdin: W H azimuth el0 el1, sun vector, number of groups; per group: count, dist, f1 a1 f2 a2 f3 a3 sigma, then per puff az el rx ry strength.  stdout: float32 sunlight, skylight, transmittance per pixel
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define N 96
#define RD .017453292f
static float *T0,*T1;
static unsigned hh(int x,int y,int z,int s){unsigned n=(unsigned)x*1597334673u^(unsigned)y*3812015801u^(unsigned)z*2798796415u^(unsigned)s*668265263u;n=(n^(n>>15))*2246822519u;n=(n^(n>>13))*3266489917u;return n^(n>>16);}
static float h1(int x,int y,int z,int s){return (hh(x,y,z,s)>>8)*5.9604645e-8f;}
static int md(int a,int p){a%=p;return a<0?a+p:a;}
static float wor(float x,float y,float z,int P,int s){int i=floorf(x),j=floorf(y),k=floorf(z);float b=9;for(int c=-1;c<=1;c++)for(int d=-1;d<=1;d++)for(int e=-1;e<=1;e++){int a0=i+c,a1=j+d,a2=k+e,q0=md(a0,P),q1=md(a1,P),q2=md(a2,P);float u=a0+h1(q0,q1,q2,s)-x,v=a1+h1(q0,q1,q2,s+1)-y,w=a2+h1(q0,q1,q2,s+2)-z,r=u*u+v*v+w*w;if(r<b)b=r;}return sqrtf(b);}
static float gr(int a,int b,int c,int P,int s,float x,float y,float z){unsigned h=hh(md(a,P),md(b,P),md(c,P),s)%12;static const signed char g[12][3]={{1,1,0},{-1,1,0},{1,-1,0},{-1,-1,0},{1,0,1},{-1,0,1},{1,0,-1},{-1,0,-1},{0,1,1},{0,-1,1},{0,1,-1},{0,-1,-1}};return g[h][0]*x+g[h][1]*y+g[h][2]*z;}
static float per(float x,float y,float z,int P,int s){int i=floorf(x),j=floorf(y),k=floorf(z);x-=i;y-=j;z-=k;float u=x*x*x*(x*(x*6-15)+10),v=y*y*y*(y*(y*6-15)+10),w=z*z*z*(z*(z*6-15)+10);
#define L(a,b,t) ((a)+((b)-(a))*(t))
 return L(L(L(gr(i,j,k,P,s,x,y,z),gr(i+1,j,k,P,s,x-1,y,z),u),L(gr(i,j+1,k,P,s,x,y-1,z),gr(i+1,j+1,k,P,s,x-1,y-1,z),u),v),L(L(gr(i,j,k+1,P,s,x,y,z-1),gr(i+1,j,k+1,P,s,x-1,y,z-1),u),L(gr(i,j+1,k+1,P,s,x,y-1,z-1),gr(i+1,j+1,k+1,P,s,x-1,y-1,z-1),u),v),w);}
static float smp(const float*t,float x,float y,float z){x*=N;y*=N;z*=N;int i=floorf(x),j=floorf(y),k=floorf(z);x-=i;y-=j;z-=k;i=md(i,N);j=md(j,N);k=md(k,N);int a=(i+1)%N,b=(j+1)%N,c=(k+1)%N;
#define A(p,q,r) t[((r)*N+(q))*N+(p)]
 return L(L(L(A(i,j,k),A(a,j,k),x),L(A(i,b,k),A(a,b,k),x),y),L(L(A(i,j,c),A(a,j,c),x),L(A(i,b,c),A(a,b,c),x),y),z);}
typedef struct{float c[3],r[3],u[3],d[3],ix,iy,iz,s,R;}E;
typedef struct{int n;float D,f1,a1,f2,a2,f3,a3,sg;E e[64];}G;
static float den(const G*g,const float*p){float m=-3;for(int i=0;i<g->n;i++){const E*e=&g->e[i];float x=p[0]-e->c[0],y=p[1]-e->c[1],z=p[2]-e->c[2];if(x*x+y*y+z*z>e->R*e->R)continue;float a=(x*e->r[0]+y*e->r[1]+z*e->r[2])*e->ix,b=(x*e->u[0]+y*e->u[1]+z*e->u[2])*e->iy,c=(x*e->d[0]+y*e->d[1]+z*e->d[2])*e->iz;if(b<0)b*=1.5f;float v=e->s-.80f*powf(a*a+b*b+c*c,.72f);float q=fabsf(m-v);m=(m>v?m:v)+.16f*expf(-q*3.f);}
 if(m<-1.6f)return 0;float w=smp(T1,p[0]*.021f+.3f,p[1]*.021f,p[2]*.021f)*2.2f,X=p[0]+w*2.f,Y=p[1]+w*1.2f,Z=p[2]-w*2.f;
 m+=(smp(T0,X*g->f1,Y*g->f1,Z*g->f1)-.5f)*g->a1;if(m<-.8f)return 0;m+=(smp(T0,Y*g->f2+.37f,Z*g->f2,X*g->f2)-.5f)*g->a2;m+=smp(T1,X*g->f3,Y*g->f3+.21f,Z*g->f3)*g->a3;if(m<=0)return 0;float t=m/.95f;if(t>1)t=1;return g->sg*t*(.35f+.65f*t);}
int main(){int W,H,ng;float az,e0,e1,S[3];if(scanf("%d %d %f %f %f %f %f %f %d",&W,&H,&az,&e0,&e1,S,S+1,S+2,&ng)!=9)return 1;G*g=calloc(ng,sizeof(G));
 for(int i=0;i<ng;i++){G*q=g+i;if(scanf("%d %f %f %f %f %f %f %f %f",&q->n,&q->D,&q->f1,&q->a1,&q->f2,&q->a2,&q->f3,&q->a3,&q->sg)!=9)return 1;for(int k=0;k<q->n;k++){float a,b,rx,ry,s;if(scanf("%f %f %f %f %f",&a,&b,&rx,&ry,&s)!=5)return 1;E*e=q->e+k;a*=RD;b*=RD;e->d[0]=cosf(b)*sinf(a);e->d[1]=sinf(b);e->d[2]=-cosf(b)*cosf(a);e->r[0]=cosf(a);e->r[1]=0;e->r[2]=sinf(a);e->u[0]=-sinf(b)*sinf(a);e->u[1]=cosf(b);e->u[2]=sinf(b)*cosf(a);float rz=rx*.45f+ry*.55f;for(int j=0;j<3;j++)e->c[j]=e->d[j]*57.3f;e->ix=1/rx;e->iy=1/ry;e->iz=1/rz;e->s=s;float m=rx>ry?rx:ry;e->R=(m>rz?m:rz)*1.75f;}}
 T0=malloc(4*N*N*N);T1=malloc(4*N*N*N);
 #pragma omp parallel for num_threads(2)
 for(int k=0;k<N;k++)for(int j=0;j<N;j++)for(int i=0;i<N;i++){float x=(i+.5f)/N,y=(j+.5f)/N,z=(k+.5f)/N;float a=1-wor(x*5,y*5,z*5,5,11),b=1-wor(x*10,y*10,z*10,10,21),c=1-wor(x*21,y*21,z*21,21,31);T0[(k*N+j)*N+i]=.60f*a+.27f*b+.13f*c+.12f;float q=0,am=.5f;int P=4;for(int o=0;o<4;o++){q+=am*per(x*P,y*P,z*P,P,41+o);P*=2;am*=.5f;}T1[(k*N+j)*N+i]=q;}
 float*o=malloc(12*W*H);
 #pragma omp parallel for num_threads(2) schedule(dynamic,8)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){float a=((i+.5f)/W*2-1)*az*RD,b=((j+.5f)/H*(e1-e0)+e0)*RD,d[3]={cosf(b)*sinf(a),sinf(b),-cosf(b)*cosf(a)};float mu=d[0]*S[0]+d[1]*S[1]+d[2]*S[2];float R=0,Am=0,T=1;
  for(int k=0;k<ng&&T>.012f;k++){const G*q=g+k;float t0=1e9,t1=-1e9;for(int m=0;m<q->n;m++){const E*e=q->e+m;float x=d[0]*e->c[0]+d[1]*e->c[1]+d[2]*e->c[2];if(x<0)continue;float r2=57.3f*57.3f-x*x,h=e->R*e->R-r2;if(h<0)continue;h=sqrtf(h);if(x-h<t0)t0=x-h;if(x+h>t1)t1=x+h;}if(t1<t0)continue;
   float dt=.30f;float t=t0+dt*h1(i,j,k,7);while(t<t1&&T>.012f){float p[3]={d[0]*t,d[1]*t,d[2]*t};float s=den(q,p);if(s<=0){t+=dt*1.6f;continue;}
     float od=0,l=.0f,st=.34f;for(int m=0;m<8;m++){float c=l+st*.5f,p2[3]={p[0]+S[0]*c,p[1]+S[1]*c,p[2]+S[2]*c};od+=den(q,p2)*st;l+=st;st*=1.62f;if(od>14)break;}
     float up=0;{float p2[3]={p[0],p[1]+1.f,p[2]};up+=den(q,p2)*2.f;p2[1]+=2.2f;up+=den(q,p2)*2.6f;}
     float ph=0,am=1,ab=1,gg=.72f;float I=0;for(int m=0;m<4;m++){float g2=gg*gg,hg=(1-g2)/powf(1+g2-2*gg*mu,1.5f)*.5f+.5f;I+=am*hg*expf(-od*ab);am*=.52f;ab*=.38f;gg*=.55f;}(void)ph;
     float tr=expf(-s*dt),w=T*(1-tr);R+=w*I;Am+=w*(.35f+.65f*expf(-up*.30f));T*=tr;t+=dt;}}
  float*q=o+3*(j*W+i);q[0]=R;q[1]=Am;q[2]=T;}
 fwrite(o,4,3*W*H,stdout);return 0;}
