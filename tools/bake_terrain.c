// Terrain kit for tools/bake_island.py (ctypes). gcc -O3 -march=native -ffast-math -shared -fPIC
// Landscape evolution: priority flood for drainage, stream power incision solved downstream to upstream, hillslope diffusion.
#include <math.h>
#include <stdlib.h>
#include <string.h>
#include <stdint.h>
typedef float F;typedef struct{F h;int i;}N;
static void push(N*q,int*n,F h,int i){int c=(*n)++;while(c){int p=(c-1)/2;if(q[p].h<=h)break;q[c]=q[p];c=p;}q[c].h=h;q[c].i=i;}
static N pop(N*q,int*n){N r=q[0],l=q[--(*n)];int p=0;for(;;){int c=2*p+1;if(c>=*n)break;if(c+1<*n&&q[c+1].h<q[c].h)c++;if(q[c].h>=l.h)break;q[p]=q[c];p=c;}q[p]=l;return r;}
// h heights, lnd 1 = land (sea stays at 0), up uplift per step, K erosion, m area exponent, dif diffusion; area receives the drainage area (cells)
void erode(F*h,const uint8_t*lnd,const F*up,const F*Kf,int w,int ht,int it,F K,F m,F dif,F*area){int n=w*ht;N*q=malloc(sizeof(N)*(n+8));int*rc=malloc(4*n),*od=malloc(4*n);uint8_t*st=malloc(n);F*fl=malloc(4*n),*dl=malloc(4*n),*t=malloc(4*n);
 const int dx[8]={1,-1,0,0,1,1,-1,-1},dy[8]={0,0,1,-1,1,-1,1,-1};const F ds[8]={1,1,1,1,1.41421f,1.41421f,1.41421f,1.41421f};
 for(int k=0;k<it;k++){int nq=0,no=0;memset(st,0,n);for(int i=0;i<n;i++){rc[i]=i;dl[i]=1;if(!lnd[i]||i%w==0||i%w==w-1||i<w||i>=n-w){fl[i]=lnd[i]?h[i]:0;st[i]=1;push(q,&nq,fl[i],i);}}
  while(nq){N c=pop(q,&nq);int i=c.i;od[no++]=i;int x=i%w,y=i/w;for(int d=0;d<8;d++){int X=x+dx[d],Y=y+dy[d];if(X<0||Y<0||X>=w||Y>=ht)continue;int j=Y*w+X;if(st[j])continue;st[j]=1;fl[j]=h[j]>c.h+1e-6f?h[j]:c.h+1e-6f;rc[j]=i;dl[j]=ds[d];push(q,&nq,fl[j],j);}}
  // steepest receiver on the filled surface
  for(int i=0;i<n;i++){if(!lnd[i]||rc[i]==i)continue;int x=i%w,y=i/w;F b=0;for(int d=0;d<8;d++){int X=x+dx[d],Y=y+dy[d];if(X<0||Y<0||X>=w||Y>=ht)continue;int j=Y*w+X;F s=(fl[i]-fl[j])/ds[d];if(s>b){b=s;rc[i]=j;dl[i]=ds[d];}}}
  for(int i=0;i<n;i++)area[i]=1;for(int o=no-1;o>=0;o--){int i=od[o];if(rc[i]!=i)area[rc[i]]+=area[i];}
  for(int o=0;o<no;o++){int i=od[o];if(!lnd[i]){h[i]=0;continue;}if(rc[i]==i)continue;F f=K*Kf[i]*powf(area[i],m)/dl[i];h[i]=(h[i]+up[i]+f*h[rc[i]])/(1+f);}
  if(dif>0){memcpy(t,h,4*n);for(int y=1;y<ht-1;y++)for(int x=1;x<w-1;x++){int i=y*w+x;if(lnd[i])h[i]=t[i]+dif*(t[i-1]+t[i+1]+t[i-w]+t[i+w]-4*t[i]);}}}
 free(q);free(rc);free(od);free(st);free(fl);free(dl);free(t);}
// shadow of a low sun in the -y direction of the map (rows count away from the sun): tangent of the sun's height, soft edge
void shadow(const F*h,int w,int ht,F tn,F soft,F*o){for(int x=0;x<w;x++){F r=-1e9f;for(int y=0;y<ht;y++){int i=y*w+x;r-=tn;F d=r-h[i];o[i]=d>soft?0:d<0?1:1-d/soft;if(h[i]>r)r=h[i];}}}
// distance (cells) to the nearest set cell with index of it, brute-free two pass approximation is done in python
