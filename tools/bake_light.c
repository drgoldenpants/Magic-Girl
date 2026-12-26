// Gathers the light of the forest haze at every vertex: cosine weighted rays against a BVH of all wood and floor.
// A ray collects in-scattered haze along its way and, where it hits something, the dim light of that surface.
// Every vertex carries its local scale (metres per unit); haze and glow are counted in metres.
// usage: bake_light in.bin out.bin   (see tools/bake_forest.js for the layout)
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
typedef struct{float x,y,z;}V;static V v(float x,float y,float z){V r={x,y,z};return r;}static V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}static V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}static V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);}static float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}static V cross(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}static V norm(V a){float l=sqrtf(dot(a,a));return l>0?mul(a,1/l):a;}
typedef struct{float lo[3],hi[3];int a,n;}Node;static Node*N;static int nn=0;static int*ix;static float*T;static float*cen;static int nt;
static int build(int a,int n){int id=nn++;Node b;for(int k=0;k<3;k++){b.lo[k]=1e9;b.hi[k]=-1e9;}float cl[3]={1e9,1e9,1e9},ch[3]={-1e9,-1e9,-1e9};for(int i=a;i<a+n;i++){float*t=T+ix[i]*9;for(int j=0;j<3;j++)for(int k=0;k<3;k++){float q=t[j*3+k];if(q<b.lo[k])b.lo[k]=q;if(q>b.hi[k])b.hi[k]=q;}for(int k=0;k<3;k++){float q=cen[ix[i]*3+k];if(q<cl[k])cl[k]=q;if(q>ch[k])ch[k]=q;}}
 if(n<=4){b.a=a;b.n=n;N[id]=b;return id;}int ax=0;for(int k=1;k<3;k++)if(ch[k]-cl[k]>ch[ax]-cl[ax])ax=k;float m=(cl[ax]+ch[ax])*.5f;int i=a,j=a+n-1;while(i<=j){if(cen[ix[i]*3+ax]<m)i++;else{int t=ix[i];ix[i]=ix[j];ix[j]=t;j--;}}int L=i-a;if(L==0||L==n)L=n/2;b.n=0;build(a,L);b.a=build(a+L,n-L);N[id]=b;return id;}
static float hit(V o,V d,float tm,int any,int*ti){float id[3]={1/d.x,1/d.y,1/d.z},oo[3]={o.x,o.y,o.z};int st[64],sp=0;st[sp++]=0;while(sp){Node*b=N+st[--sp];float t0=0,t1=tm;for(int k=0;k<3;k++){float a=(b->lo[k]-oo[k])*id[k],c=(b->hi[k]-oo[k])*id[k];if(a>c){float q=a;a=c;c=q;}if(a>t0)t0=a;if(c<t1)t1=c;}if(t0>t1)continue;
  if(b->n){for(int i=b->a;i<b->a+b->n;i++){float*t=T+ix[i]*9;V p=v(t[0],t[1],t[2]),e1=v(t[3]-t[0],t[4]-t[1],t[5]-t[2]),e2=v(t[6]-t[0],t[7]-t[1],t[8]-t[2]),h=cross(d,e2);float a=dot(e1,h);if(fabsf(a)<1e-9f)continue;float f=1/a;V s=sub(o,p);float u=f*dot(s,h);if(u<0||u>1)continue;V q=cross(s,e1);float w=f*dot(d,q);if(w<0||u+w>1)continue;float x=f*dot(e2,q);if(x>1e-3f&&x<tm){tm=x;*ti=ix[i];if(any)return x;}}}
  else{st[sp++]=(int)(b-N)+1;st[sp++]=b->a;}}return tm;}
static float rnd(unsigned*s){*s=*s*1664525u+1013904223u;return((*s>>8)&0xffffff)/16777216.f;}
int main(int c,char**v_){FILE*f=fopen(v_[1],"rb");float h[4];if(!f||fread(h,4,4,f)!=4)return 1;int n=h[0],nl=h[2],R=h[3];nt=h[1];float*P=malloc(n*12),*Q=malloc(n*12),*K=malloc(n*4),*A=malloc(nt*4),*L=malloc(nl*16+16),fg[36*16];T=malloc((size_t)nt*36);size_t ok=fread(P,12,n,f)+fread(Q,12,n,f)+fread(K,4,n,f)+fread(T,36,nt,f)+fread(A,4,nt,f)+fread(L,16,nl,f)+fread(fg,4,576,f);fclose(f);if(ok!=(size_t)n*3+(size_t)nt*2+nl+576){puts("short input");return 1;}
 cen=malloc(nt*12);ix=malloc(nt*4);N=malloc(sizeof(Node)*(nt*2+4));for(int i=0;i<nt;i++){ix[i]=i;for(int k=0;k<3;k++)cen[i*3+k]=(T[i*9+k]+T[i*9+3+k]+T[i*9+6+k])/3;}build(0,nt);
 int S=sqrtf(R);unsigned char*O=malloc(n*4);double av=0;float mx=0;
 #pragma omp parallel for
 for(int i=0;i<n;i++){unsigned s=i*2654435761u+17u;V p=v(P[i*3],P[i*3+1],P[i*3+2]),m=norm(v(Q[i*3],Q[i*3+1],Q[i*3+2])),t=norm(fabsf(m.y)>.9f?cross(m,v(1,0,0)):cross(m,v(0,1,0))),b=cross(m,t),o=add(p,mul(m,.02f/K[i])),D=v(0,0,0);float E=0,k_=K[i];
  for(int a=0;a<S;a++)for(int q=0;q<S;q++){float r=sqrtf((a+rnd(&s))/S),w=6.2831853f*(q+rnd(&s))/S,z=sqrtf(fmaxf(0,1-r*r));V d=add(add(mul(t,r*cosf(w)),mul(b,r*sinf(w))),mul(m,z));int ti=-1;float x=hit(o,d,30/k_,0,&ti)*k_;
   // haze by direction: table for the seen band, brighter canopy light above, dark below
   float el=asinf(fmaxf(-1,fminf(1,d.y)))*57.29578f,az=atan2f(d.x,-d.z)*57.29578f,u=(az+175)/10,e=(el+75)/10;if(u<0)u+=36;if(e<0)e=0;if(e>14.999f)e=14.999f;int u0=(int)u%36,u1=(u0+1)%36,e0=e;float fu=u-floorf(u),fe=e-e0,F=(fg[e0*36+u0]*(1-fu)+fg[e0*36+u1]*fu)*(1-fe)+(fg[e0*36+36+u0]*(1-fu)+fg[e0*36+36+u1]*fu)*fe;
   F*=el>35?1+.030f*(el-35):1;F*=el<-10?fmaxf(.25f,1+(el+10)*.03f):1;float I=.40f*(1-expf(-x/16))+.60f*F*(1-expf(-x*x/(17*17)));if(ti<0)I=fmaxf(I,F*1.15f);else I+=expf(-x/20)*A[ti]*.16f*(.5f+.5f*fminf(1,.5f+d.y+F*.5f));
   E+=I;D=add(D,mul(d,I));}
  E/=S*S;float G=0;for(int k=0;k<nl;k++){V d=sub(v(L[k*4],L[k*4+1],L[k*4+2]),p);float r2=dot(d,d),r=sqrtf(r2),rm=r*k_;if(rm>5.5f)continue;d=mul(d,1/r);float nl_=dot(d,m);if(nl_<=-.2f)continue;int ti;float x=hit(o,d,r-.12f/k_,1,&ti);if(x<r-.13f/k_)continue;float q=L[k*4+3]*k_;G+=q*q*(nl_*.83f+.17f)/(rm*rm+.12f)*(1-rm/5.5f);}
  D=norm(add(norm(D),mul(m,.02f)));float l=fabsf(D.x)+fabsf(D.y)+fabsf(D.z),ox=D.x/l,oz=D.z/l;if(D.y<0){float a=(1-fabsf(oz))*(ox<0?-1:1),b2=(1-fabsf(ox))*(oz<0?-1:1);ox=a;oz=b2;}
  float g=sqrtf(E/2.f)*255,G2=sqrtf(G/2.5f)*255;O[i*4]=g>255?255:g+.5f;O[i*4+1]=G2>255?255:G2+.5f;O[i*4+2]=(ox*.5f+.5f)*255+.5f;O[i*4+3]=(oz*.5f+.5f)*255+.5f;av+=E;if(E>mx)mx=E;}
 printf("  mean light %.3f max %.3f\n",av/n,mx);f=fopen(v_[2],"wb");fwrite(O,4,n,f);fclose(f);return 0;}
