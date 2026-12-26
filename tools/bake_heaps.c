/* Cumulus heads for the daylight skies (used by bake_day.py): every cloud is a heap of balls given in sky degrees (azimuth, elevation, radius),
   roughened by round heads on heads, walked through from the front, with the light of the sun that comes through it.
   stdin:  a0 e1 ppd w h | sun x y z | size of the forms, relief, softness of the lit edge, softness of the shaded side, light, shade | fade x y start width | n | n * (az el r)
   stdout: w*h * (alpha, tone) float32 */
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef unsigned u32;
static inline u32 H(int x,int y,int z){u32 n=(u32)x*1597334673u^(u32)y*3812015801u^(u32)z*2798796415u;n=(n^(n>>15))*2246822519u;return n^(n>>13);}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
/* round heads: 1 on top of a head, falling to a sharp crease between two */
static float heads(float x,float y,float z){int i=(int)floorf(x),j=(int)floorf(y),k=(int)floorf(z);float m=4;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){u32 h=H(i+a,j+b,k+c);
  float X=i+a+(h&1023)/1023.f-x,Y=j+b+((h>>10)&1023)/1023.f-y,Z=k+c+((h>>20)&1023)/1023.f-z,d=X*X+Y*Y+Z*Z;if(d<m)m=d;}return 1-sqrtf(m);}
static float vn(float x,float y,float z){int i=(int)floorf(x),j=(int)floorf(y),k=(int)floorf(z);float a=x-i,b=y-j,c=z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
#define L(X,Y,Z) ((H(i+X,j+Y,k+Z)&65535)/65535.f)
  float p=(L(0,0,0)*(1-a)+L(1,0,0)*a)*(1-b)+(L(0,1,0)*(1-a)+L(1,1,0)*a)*b,q=(L(0,0,1)*(1-a)+L(1,0,1)*a)*(1-b)+(L(0,1,1)*(1-a)+L(1,1,1)*a)*b;return p*(1-c)+q*c;}
static int n;static float B[400][4],Sz,Am,So,Sf,Li,Sh,Fx,Fy,F0,Fw;
/* distance to the heap, balls melt into each other a little */
static float body(float x,float y,float z){float s=0,k=.16f*Sz;for(int i=0;i<n;i++){float X=x-B[i][0],Y=y-B[i][1],Z=z-B[i][3],r=B[i][2],q=X*X+Y*Y+Z*Z,R=r+6*k;if(q>R*R)continue;s+=expf((r-sqrtf(q))/k);}return s<=0?1.2f*Sz:-k*logf(s);}
static float rough(float x,float y,float z,int oc,float*cr){float q=1.15f/Sz,wx=vn(x*q,y*q,z*q)-.5f,wy=vn(x*q+9,y*q+3,z*q)-.5f;x+=.55f*wx/q;y+=.55f*wy/q;float s=0,a=.52f,f=1.05f/Sz,c=0;for(int i=0;i<oc;i++){float h=heads(x*f+i*7.3f,y*f+i*3.1f,z*f+i*5.7f);s+=a*(h-.42f);if(i<3)c+=a*h;f*=2.17f;a*=.52f;float t=x;x=x*.8f-y*.6f;y=t*.6f+y*.8f;}if(cr)*cr=c;return s;}
static float fade(float x,float y,float z){return Fw<=0?0:cl((x*Fx+y*Fy-F0)/Fw+1.1f*(vn(x*.8f/Sz,y*.8f/Sz,z*.5f/Sz)-.5f),0,1);}
static float dens(float x,float y,float z,int oc,float fa,float*cr,float*D){float d=body(x,y,z);if(D)*D=d;float lim=1.1f*Am*Sz;if(d>lim)return 0;float so=So*Sz*(1-fa)+Sf*Sz*fa;if(d<-lim-so){if(cr)*cr=.45f;return 1;}float e=-d+Am*Sz*(1-.45f*fa)*rough(x,y,z,oc,cr);return ss(-.25f*so,so,e);}
int main(void){float a0,e1,ppd,sx,sy,sz;int w,h;if(scanf("%f %f %f %d %d %f %f %f %f %f %f %f %f %f %f %f %f %f %d",&a0,&e1,&ppd,&w,&h,&sx,&sy,&sz,&Sz,&Am,&So,&Sf,&Li,&Sh,&Fx,&Fy,&F0,&Fw,&n)!=19)return 1;
  float x0=1e9,x1=-1e9,y0=1e9,y1=-1e9,zm=0;for(int i=0;i<n;i++){if(scanf("%f %f %f",B[i],B[i]+1,B[i]+2)!=3)return 1;B[i][3]=.5f*B[i][2]*((H(i,3,5)&255)/127.f-1);float r=B[i][2]+Sz;if(B[i][0]-r<x0)x0=B[i][0]-r;if(B[i][0]+r>x1)x1=B[i][0]+r;if(B[i][1]-r<y0)y0=B[i][1]-r;if(B[i][1]+r>y1)y1=B[i][1]+r;if(r+B[i][3]>zm)zm=r+B[i][3];}
  float l=sqrtf(sx*sx+sy*sy+sz*sz);sx/=l;sy/=l;sz/=l;float*o=calloc((size_t)w*h*2,4);
  for(int j=0;j<h;j++)for(int i=0;i<w;i++){float x=a0+(i+.5f)/ppd,y=e1-(j+.5f)/ppd;if(x<x0||x>x1||y<y0||y>y1)continue;
    float T=1,C=0,z=zm,st=.09f*Sz,sg=3.4f/Sz,jit=(H(i,j,7)&255)/255.f;z-=st*jit;float fa=fade(x,y,0);
    for(int s=0;s<260&&z>-zm&&T>.01f;s++){float D,cr=0,q=dens(x,y,z,5,fa,&cr,&D);if(D>1.3f*Am*Sz){z-=fmaxf(st,.7f*(D-Am*Sz));continue;}
      if(q>.004f){float tau=0,t=.10f*Sz;for(int k=0;k<7;k++){tau+=t*dens(x+sx*t,y+sy*t,z+sz*t,k<3?3:2,fa,0,0)*1.0f;t*=1.62f;}tau*=sg*.55f;
        float li=.66f*expf(-tau*1.2f)+.26f*expf(-tau*.34f)+.08f*expf(-tau*.10f),up=ss(-1,1,(body(x,y-.35f*Sz,z)-D)/(.35f*Sz));
        float c=Sh+Li*li*(1-.35f*fa)+.12f*(up-.5f)+.36f*(cr-.52f)*(1-.5f*fa);float a=1-expf(-q*sg*st*(1.7f-1.1f*fa)*3);C+=T*a*c;T*=1-a;}
      z-=st;}
    o[(j*w+i)*2]=1-T;o[(j*w+i)*2+1]=T<.999f?C/(1-T):0;}
  fwrite(o,4,(size_t)w*h*2,stdout);return 0;}
