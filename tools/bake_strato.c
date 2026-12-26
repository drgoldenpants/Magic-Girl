// Broken cloud deck over the sea at dusk, ray marched offline (used by bake_dusk.py).
// The deck is a real slab above the viewer, so it flattens and closes up towards the horizon by itself; WHERE it is
// thick is steered by a coverage map in sky degrees. Light: low sun with six scattering orders (Wrenninge), sky from
// above, sea from below. Output per pixel: sun light, sky light, sea light, transmittance, mean distance (km).
// streak: heading (deg) along which the clouds are drawn out, and how much (1 = not at all)
// usage: bake_strato par.txt cover.f32 out.f32 threads
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <pthread.h>
#define N 128
#define ND 64
typedef float F;
static F *shape,*det;static F *cov;static int CW,CH;static F ca0,ce1,cpp;
static F a0,a1,e0,e1,ppd,sun[3],h0,h1,Ls,Ld,sig,ero,smin,wind,Lb,prof0,prof1,pw=.45f,con=1.5f,sc=1,ss_=0,sr=1,edge=.42f;static int spp=4,steps=96,W,H,seed;static F *out;
static inline unsigned h3(int x,int y,int z,int s){unsigned h=(unsigned)x*374761393u+(unsigned)y*668265263u+(unsigned)z*2147483647u*3u+(unsigned)s*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>16;h*=2246822519u;return h^(h>>13);}
static inline F r01(unsigned h){return(h&0xffffff)/16777216.f;}
static inline F cl(F x,F a,F b){return x<a?a:x>b?b:x;}
static inline F ss(F a,F b,F x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static F grad(int x,int y,int z,int P,int s,F fx,F fy,F fz){unsigned h=h3(((x%P)+P)%P,((y%P)+P)%P,((z%P)+P)%P,s);F a=r01(h)*6.2832f,b=r01(h*7919u+13u)*2-1,c=sqrtf(1-b*b);return cosf(a)*c*fx+b*fy+sinf(a)*c*fz;}
static F perlin(F x,F y,F z,int P,int s){int i=floorf(x),j=floorf(y),k=floorf(z);F a=x-i,b=y-j,c=z-k,u=a*a*a*(a*(a*6-15)+10),v=b*b*b*(b*(b*6-15)+10),w=c*c*c*(c*(c*6-15)+10),q[2][2];
 for(int m=0;m<2;m++)for(int n=0;n<2;n++){F g0=grad(i,j+m,k+n,P,s,a,b-m,c-n),g1=grad(i+1,j+m,k+n,P,s,a-1,b-m,c-n);q[m][n]=g0+(g1-g0)*u;}
 F p=q[0][0]+(q[1][0]-q[0][0])*v,r=q[0][1]+(q[1][1]-q[0][1])*v;return p+(r-p)*w;}
static F worley(F x,F y,F z,int P,int s){int i=floorf(x),j=floorf(y),k=floorf(z);F d=9;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){int X=i+a,Y=j+b,Z=k+c;unsigned h=h3(((X%P)+P)%P,((Y%P)+P)%P,((Z%P)+P)%P,s);
 F u=X+r01(h)-x,v=Y+r01(h*7919u+13u)-y,w=Z+r01(h*104729u+7u)-z,q=u*u+v*v+w*w;if(q<d)d=q;}return 1-cl(sqrtf(d),0,1);}
typedef struct{int a,b,k;}Job;
static void*mk(void*v){Job*J=v;for(int z=J->a;z<J->b;z++)for(int y=0;y<(J->k?ND:N);y++)for(int x=0;x<(J->k?ND:N);x++){
  if(J->k){F X=(F)x/ND,Y=(F)y/ND,Z=(F)z/ND;det[(z*ND+y)*ND+x]=worley(X*4,Y*4,Z*4,4,seed+31)*.56+worley(X*8,Y*8,Z*8,8,seed+32)*.29+worley(X*16,Y*16,Z*16,16,seed+33)*.15;}
  else{F X=(F)x/N,Y=(F)y/N,Z=(F)z/N,p=0,a=1,t=0;int f=3;for(int o=0;o<5;o++){p+=a*perlin(X*f,Y*f,Z*f,f,seed+o);t+=a;a*=.55;f*=2;}p=cl(p/t*1.55f+.5f,0,1);
   F w=worley(X*4,Y*4,Z*4,4,seed+11)*.55+worley(X*8,Y*8,Z*8,8,seed+12)*.29+worley(X*16,Y*16,Z*16,16,seed+13)*.16;shape[(z*N+y)*N+x]=cl((p-(1-w)*.72f+.36f)*.98f,0,1);}}return 0;}
static inline F tri(const F*t,int n,F x,F y,F z){x=(x-floorf(x))*n;y=(y-floorf(y))*n;z=(z-floorf(z))*n;int i=x,j=y,k=z;F a=x-i,b=y-j,c=z-k;i&=n-1;j&=n-1;k&=n-1;int I=(i+1)&(n-1),J=(j+1)&(n-1),K=(k+1)&(n-1);
 const F*p=t+(k*n+j)*n,*q=t+(k*n+J)*n,*r=t+(K*n+j)*n,*s=t+(K*n+J)*n;F e=(p[i]+(p[I]-p[i])*a),f=(q[i]+(q[I]-q[i])*a),g=(r[i]+(r[I]-r[i])*a),h=(s[i]+(s[I]-s[i])*a);e+=(f-e)*b;g+=(h-g)*b;return e+(g-e)*c;}
static const F RE=2.2e6f;// tighter than the earth: the deck meets the horizon inside the picture
static inline F alt(const F*p){return p[1]+(p[0]*p[0]+p[2]*p[2])/(2*RE);}
static inline void cover(const F*p,F*c){F r=sqrtf(p[0]*p[0]+p[2]*p[2]),az=atan2f(p[0],-p[2])*57.2958f,el=atan2f(p[1],r)*57.2958f,x=cl((az-ca0)*cpp-.5f,0,CW-1.01f),y=cl((ce1-el)*cpp-.5f,0,CH-1.01f);int i=x,j=y;F a=x-i,b=y-j;
 for(int k=0;k<2;k++){const F*q=cov+(j*CW+i)*2+k;F e=q[0]+(q[2]-q[0])*a,f=q[CW*2]+(q[CW*2+2]-q[CW*2])*a;c[k]=e+(f-e)*b;}}
static inline F dens(const F*p,int fine){F y=alt(p),h=(y-h0)/(h1-h0);if(h<=0||h>=1)return 0;F c[2];cover(p,c);if(c[0]<=.01)return 0;
 F r=sqrtf(p[0]*p[0]+p[2]*p[2]),wz=powf(3000.f/fmaxf(r,600.f),pw),X=p[0]+wind*h,x=(X*sc+p[2]*ss_)*wz,z=(p[2]*sc-X*ss_)*wz*sr,n=tri(shape,N,x/Ls,y/Ls*1.15f,z/Ls)*.68f+tri(shape,N,x/Lb+.37f,y/Lb,z/Lb+.61f)*.32f;n=cl((n-.42f)*con+.5f,0,1);
 F t=.35f+.65f*c[0],pr=ss(0,prof0,h)*ss(1,1-prof1*t,h);F d=(n*pr-(1-c[0]))/fmaxf(c[0],.05f);if(d<=0)return 0;
 if(fine){F e=tri(det,ND,x/Ld,y/Ld,z/Ld)*.7f+tri(det,ND,x/Ld*2.7f,y/Ld*2.7f,z/Ld*2.7f)*.3f,k=ero*(1-ss(.05,.75,d));d=(d-e*k)/(1-e*k);if(d<=0)return 0;}
 return ss(0,edge,d)*sig*c[1];}
static inline F hg(F c,F g){return(1-g*g)/(12.566f*powf(1+g*g-2*g*c,1.5f));}
static void*run(void*v){Job*J=v;for(;;){static pthread_mutex_t mx=PTHREAD_MUTEX_INITIALIZER;static int next=0;pthread_mutex_lock(&mx);int y=next++;pthread_mutex_unlock(&mx);if(y>=H)return 0;
 for(int x=0;x<W;x++){F R[5]={0};for(int s=0;s<spp;s++){unsigned hh=h3(x,y,s,77);F az=(a0+(x+(s%2+r01(hh))*.5f)/ppd)*.0174533f,el=(e1-(y+((s/2)%2+r01(hh*31u+5u))*.5f)/ppd)*.0174533f,d[3]={sinf(az)*cosf(el),sinf(el),-cosf(az)*cosf(el)};
  // slab entry and exit with the curved earth
  F c2=cosf(el)*cosf(el)/(2*RE),b=d[1],t0,t1;F D=b*b+4*c2*h0,D1=b*b+4*c2*h1;if(D<0||D1<0){R[3]+=1;continue;}t0=(-b+sqrtf(D))/(2*c2);t1=(-b+sqrtf(D1))/(2*c2);if(t0>90000){R[3]+=1;continue;}if(t1>t0+16000)t1=t0+16000;
  F ct=d[0]*sun[0]+d[1]*sun[1]+d[2]*sun[2],ph[6],aa=1,bb=1,g=1;for(int o=0;o<6;o++){ph[o]=bb*(.72f*hg(ct,.80f*g)+.28f*hg(ct,-.22f*g))*12.566f;bb*=.62f;g*=.62f;}
  F T=1,dt=(t1-t0)/steps,L=0,A=0,B=0,Z=0,tt=t0+dt*r01(hh*17u+3u);
  for(int i=0;i<steps&&T>.004f;i++,tt+=dt){F p[3]={d[0]*tt,d[1]*tt,d[2]*tt};F q=dens(p,1);if(q<=1e-6f)continue;
   F od=0,st=45,u=20;for(int k=0;k<11;k++){F m=u+st*.5f,P[3]={p[0]+sun[0]*m,p[1]+sun[1]*m,p[2]+sun[2]*m};if(alt(P)>h1)break;od+=dens(P,k<5)*st;u+=st;st*=1.42f;}
   F ls=0,a=1;for(int o=0;o<6;o++){ls+=ph[o]*expf(-od*a);a*=.42f;}
   F h=(alt(p)-h0)/(h1-h0),up=0,dn=0;for(int k=1;k<4;k++){F P[3]={p[0],p[1]+k*k*35.f,p[2]};up+=dens(P,0)*(2*k-1)*35;P[1]=p[1]-k*k*28.f;dn+=dens(P,0)*(2*k-1)*28;}
   F e=1-expf(-q*dt),w=T*e;L+=w*ls;A+=w*(.75f*expf(-up*.35f)+.25f*expf(-up*.08f));B+=w*(.7f*expf(-dn*.4f)+.3f*expf(-dn*.1f));Z+=w*tt;T*=1-e;}
  R[0]+=L;R[1]+=A;R[2]+=B;R[3]+=T;R[4]+=Z*.001f;}
  F*o=out+(y*W+x)*5;for(int k=0;k<5;k++)o[k]=R[k]/spp;}}}
int main(int c,char**v){FILE*f=fopen(v[1],"r");char k[32];F sa=0,se=10;while(fscanf(f,"%31s",k)==1){
  if(!strcmp(k,"view"))fscanf(f,"%f%f%f%f%f",&a0,&a1,&e0,&e1,&ppd);else if(!strcmp(k,"sun"))fscanf(f,"%f%f",&sa,&se);else if(!strcmp(k,"slab"))fscanf(f,"%f%f%f%f",&h0,&h1,&prof0,&prof1);
  else if(!strcmp(k,"noise"))fscanf(f,"%d%f%f%f%f%f",&seed,&Ls,&Lb,&Ld,&ero,&wind);else if(!strcmp(k,"dens"))fscanf(f,"%f%f%f",&sig,&pw,&con);else if(!strcmp(k,"steps"))fscanf(f,"%d%d",&steps,&spp);else if(!strcmp(k,"streak")){fscanf(f,"%f%f",&sc,&sr);sc*=.0174533f;ss_=sinf(sc);sc=cosf(sc);}else if(!strcmp(k,"edge"))fscanf(f,"%f",&edge);else if(!strcmp(k,"cover"))fscanf(f,"%d%d%f%f%f",&CW,&CH,&ca0,&ce1,&cpp);}
 fclose(f);sa*=.0174533f;se*=.0174533f;sun[0]=sinf(sa)*cosf(se);sun[1]=sinf(se);sun[2]=-cosf(sa)*cosf(se);
 cov=malloc(CW*CH*8);f=fopen(v[2],"rb");if(fread(cov,8,CW*CH,f)!=CW*CH){fprintf(stderr,"cover map too short\n");return 1;}fclose(f);
 W=lroundf((a1-a0)*ppd);H=lroundf((e1-e0)*ppd);out=calloc(W*H,20);shape=malloc(N*N*N*4);det=malloc(ND*ND*ND*4);int nt=atoi(v[4]);pthread_t th[16];Job J[16];
 for(int m=0;m<2;m++){int n=m?ND:N;for(int i=0;i<nt;i++){J[i]=(Job){n*i/nt,n*(i+1)/nt,m};pthread_create(&th[i],0,mk,&J[i]);}for(int i=0;i<nt;i++)pthread_join(th[i],0);}
 for(int i=0;i<nt;i++)pthread_create(&th[i],0,run,&J[i]);for(int i=0;i<nt;i++)pthread_join(th[i],0);
 f=fopen(v[3],"wb");fwrite(&W,4,1,f);fwrite(&H,4,1,f);fwrite(out,20,W*H,f);fclose(f);return 0;}
