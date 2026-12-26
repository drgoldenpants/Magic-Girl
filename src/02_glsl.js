const G_D=`vec3 D(float r,float g,float b){vec3 y=min(pow(vec3(r,g,b)/255.,vec3(2.2)),.985);vec3 a=2.43*y-2.51,q=.59*y-.03,c=.14*y;return(-q-sqrt(max(vec3(0.),q*q-4.*a*c)))/(2.*a);}
`;
// ---------- shared GLSL ----------
const G_NOISE=`
float h13(ivec3 p){uint n=uint(p.x)*1597334673u^uint(p.y)*3812015801u^uint(p.z)*2798796415u;n=(n^(n>>15))*2246822519u;return float((n^(n>>13))>>8)*5.9604645e-8;}
float h12(ivec2 p){uint n=uint(p.x)*1597334673u^uint(p.y)*3812015801u;n=(n^(n>>15))*2246822519u;return float((n^(n>>13))>>8)*5.9604645e-8;}
vec2 h22(ivec2 p){uint n=uint(p.x)*1597334673u^uint(p.y)*3812015801u;n=(n^(n>>15))*2246822519u;uint m=n*3266489917u;return vec2(float((n^(n>>13))>>8),float((m^(m>>16))>>8))*5.9604645e-8;}
vec3 h33(ivec3 p){uint n=uint(p.x)*1597334673u^uint(p.y)*3812015801u^uint(p.z)*2798796415u;n=(n^(n>>15))*2246822519u;uint m=n*3266489917u,k=m*668265263u;return vec3(float((n^(n>>13))>>8),float((m^(m>>16))>>8),float((k^(k>>15))>>8))*5.9604645e-8;}
float n3(vec3 x){vec3 i=floor(x),f=x-i;f=f*f*(3.-2.*f);ivec3 p=ivec3(i);
return mix(mix(mix(h13(p),h13(p+ivec3(1,0,0)),f.x),mix(h13(p+ivec3(0,1,0)),h13(p+ivec3(1,1,0)),f.x),f.y),mix(mix(h13(p+ivec3(0,0,1)),h13(p+ivec3(1,0,1)),f.x),mix(h13(p+ivec3(0,1,1)),h13(p+ivec3(1,1,1)),f.x),f.y),f.z);}
float n2(vec2 x){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);ivec2 p=ivec2(i);return mix(mix(h12(p),h12(p+ivec2(1,0)),f.x),mix(h12(p+ivec2(0,1)),h12(p+ivec2(1,1)),f.x),f.y);}
vec3 n2d(vec2 x){vec2 i=floor(x),f=x-i,u=f*f*f*(f*(f*6.-15.)+10.),du=30.*f*f*(f*(f-2.)+1.);ivec2 p=ivec2(i);float a=h12(p),b=h12(p+ivec2(1,0)),c=h12(p+ivec2(0,1)),d=h12(p+ivec2(1,1));
return vec3(a+(b-a)*u.x+(c-a)*u.y+(a-b-c+d)*u.x*u.y,du*(vec2(b-a,c-a)+(a-b-c+d)*u.yx));}
const mat2 R2=mat2(.8,.6,-.6,.8);
float fbm2(vec2 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*n2(p);p=R2*p*2.03+17.;a*=.5;}return s;}
float fbm3(vec3 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*n3(p);p=p.yzx*2.03+vec3(3.1,7.7,1.3);a*=.5;}return s;}
float ridge2(vec2 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){float v=1.-abs(2.*n2(p)-1.);s+=a*v*v;p=R2*p*2.03+9.;a*=.5;}return s;}
vec2 wor2(vec2 x){ivec2 p=ivec2(floor(x));vec2 f=fract(x);float a=8.,b=8.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 r=vec2(i,j)+h22(p+ivec2(i,j))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(vec2(a,b));}
float wor3(vec3 x){ivec3 p=ivec3(floor(x));vec3 f=fract(x);float a=8.;for(int k=-1;k<=1;k++)for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 r=vec3(i,j,k)+h33(p+ivec3(i,j,k))-f;a=min(a,dot(r,r));}return sqrt(a);}
float sat(float x){return clamp(x,0.,1.);}
vec3 srgb(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
`;
// Panorama mapping: azimuth range +-uPanoR.x around -z, elevation uPanoR.y..uPanoR.z (radians)
const G_PANO=`
uniform sampler2D uPano;uniform vec3 uPanoR;
vec2 panoUV(vec3 d){float az=atan(d.x,-d.z),el=asin(clamp(d.y,-1.,1.));return vec2(az/uPanoR.x*.5+.5,(el-uPanoR.y)/(uPanoR.z-uPanoR.y));}
vec3 pano(vec3 d,float lod){return textureLod(uPano,panoUV(d),lod).rgb;}
`;
// Camera + velocity helpers. uVP: current view-proj, uPVP: previous (shutter) view-proj
const G_CAM=`
uniform mat4 uVP,uPVP;uniform mat4 uCamM;uniform vec3 uEye,uPEye;uniform float uF,uAsp,uT;uniform vec2 uRes;
vec3 camRay(vec2 uv){vec2 q=uv*2.-1.;return normalize(mat3(uCamM)*vec3(q.x*uAsp/uF,q.y/uF,-1.));}
vec2 velOf(vec3 wp,vec3 shift){vec4 a=uVP*vec4(wp,1.),b=uPVP*vec4(wp+shift,1.);return b.w<.02?vec2(0.):clamp((a.xy/a.w-b.xy/b.w)*.5,-1.,1.);}
vec2 velDir(vec3 d){vec4 a=uVP*vec4(d,0.),b=uPVP*vec4(d,0.);return(a.xy/a.w-b.xy/b.w)*.5;}
`;
// ---------- object shader (rider + car) ----------
const VS_OBJ=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aA;layout(location=3)in vec2 aB;
uniform mat4 uVPo,uM,uPM,uPVPo;uniform vec3 uEyeO;uniform float uT,uLean,uWind,uStrandW;uniform vec2 uHead;uniform float uFlare,uTailL,uHeadUp;uniform float uLining,uHeadS,uHairT;uniform vec2 uSkirt;uniform vec4 uBroom,uBroomP,uPose; // broom: binding, bristle, handle length and bristle thickness | offset y,z, yaw, pitch | feet split, left foot inwards, flat pack, hands lowered
uniform float uHairK,uBindK,uHi,uBowR,uBowP,uHeadY,uHairV;uniform vec3 uHairW;uniform vec4 uBowO;uniform vec4 uRag;uniform vec4 uMod; // per-shot shape: pack width, bow squeeze, dress fullness, feet tucked back

out vec3 vP,vN,vR,vRN;out vec4 vA;out float vS;out vec4 vC,vPC;
vec3 rx(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x,c*p.y-s*p.z,s*p.y+c*p.z);}
vec3 ry(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);}
void main(){vec3 p=aP,n=aN;float mat=aA.x,fl=aB.x*uWind;bool st=mat>19.5&&mat<29.5;
 bool br=mat>8.5&&mat<9.5||mat>12.5&&mat<13.5||mat>19.5&&mat<20.5||(mat>9.5&&mat<10.5||mat>7.5&&mat<8.5)&&p.z>.355&&length(p.xy)<.075;
 if((mat>12.5&&mat<13.5||mat>19.5&&mat<20.5)&&p.z>.45){p.xy*=1.+uFlare*smoothstep(.45,1.2,p.z);p.z=.45+(p.z-.45)*uTailL;
  if(uRag.x>0.){float t=clamp((aP.z-.45)/.83,0.,1.2),a=atan(p.y,p.x),r=length(p.xy),ph=17.*a+2.1*sin(2.*a+1.)+1.6*sin(5.*a+2.);float R0=.04+.15*pow(t,.82)+.02*sin(t*3.14),q=clamp(r/R0,0.,1.1);r*=1.+uRag.z*smoothstep(-.05,.42,t)+uRag.y*.60*cos(ph)*t*t;a-=uRag.x*t*.85*sin(ph)/17.;p.z+=(p.z-.45)*(uRag.y*(.8*cos(ph)+.5*sin(7.*a+1.))+.17*q*q*min(1.,uRag.z*3.)-.05)*smoothstep(.25,1.,t);p.xy=r*vec2(cos(a),sin(a));}}
 if(fl>0.){vec3 k1=vec3(9.,7.,-15.),k2=vec3(-17.,11.,-26.),k3=vec3(23.,-13.,-37.);float a1=dot(k1,p)+uT*17.,a2=dot(k2,p)+uT*26.+1.,a3=dot(k3,p)+uT*41.+2.;
  float w=.022*sin(a1)+.012*sin(a2)+.006*sin(a3);vec3 g=.022*cos(a1)*k1+.012*cos(a2)*k2+.006*cos(a3)*k3;
  if(st){vec3 o=normalize(vec3(p.x,p.y-(mat>20.5?.8:0.),.0001));p+=fl*(o*w+vec3(.010*sin(a2+p.x*40.),.010*sin(a3+p.y*30.),0.));}
  else{p+=n*w*fl;n=normalize(n-fl*(g-n*dot(n,g)));}}
 if(br){p.xy*=mix(1.,uBroom.w,smoothstep(.40,.66,p.z))*mix(1.,uBindK,smoothstep(.20,.36,p.z)*(1.-smoothstep(.47,.66,p.z)));p.z=p.z>.42?.42*uBroom.x+(p.z-.42)*uBroom.y:p.z*(p.z>0.?uBroom.x:uBroom.z);p=ry(rx(p,uBroomP.w),uBroomP.z)+vec3(0.,uBroomP.xy);n=ry(rx(n,uBroomP.w),uBroomP.z);}
 float wh=aA.w,wt=br?0.:aA.z;bool pk=!br&&mat>6.5&&mat<11.5&&p.y>.15&&p.y<.60;if(pk){wt=mix(wt,1.,uPose.z);float k=uPose.z*smoothstep(.0,.09,p.z);p.x*=mix(1.,.80,k*smoothstep(.20,.52,p.y));p.y-=k*1.9*p.x*p.x*smoothstep(.33,.44,p.y);}
 if(mat<12.5){if(mat>6.5&&mat<11.5&&uMod.x>0.){vec3 c=vec3(0.,.37,.17);float k=uMod.x*smoothstep(.05,.11,p.z)*smoothstep(.16,.20,p.y)*step(p.y,.60);p=mix(p,c+(p-c)*vec3(1.29,.75,.90),k);}
  if(abs(mat-2.)<.5&&aB.x>.0005&&uMod.y>0.){vec3 c=vec3(0.,.928,-.022);p=mix(p,c+(p-c)*vec3(.60,.88,.80),uMod.y);}
  if(abs(mat-2.)<.5&&aB.x>.0005){vec3 c=vec3(0.,.926,-.040);p=c+ry(rx(p-c,uBowP),uBowR)*(1.+uBowO.w)+uBowO.xyz*smoothstep(.0,.03,length(p-c));n=ry(rx(n,uBowP),uBowR);}
  if(uHairV>0.&&mat<1.5&&mat>.5){vec3 c=vec3(0.,.80,-.028);p.xz=c.xz+(p.xz-c.xz)*(1.+uHairV*smoothstep(-.12,.02,p.z)*smoothstep(.93,.80,p.y));}
  if(abs(mat-3.)<.5&&uMod.z>0.){float k=uMod.z*smoothstep(.10,.19,length(p.xz-vec2(0.,.02)))*step(p.y,.31)*smoothstep(-.20,-.12,p.z);float v=sqrt(max(0.,aB.x-.12));p.xz=vec2(0.,.02)+(p.xz-vec2(0.,.02))*(1.+k*(.10+.34*sin(2.75*v)));p.y-=k*v*(.020+.085*smoothstep(-.02,.20,p.z));}
  if(abs(mat-3.)<.5&&p.y<.40&&aB.x>=.1199){float v=sqrt(max(0.,aB.x-.12)),b=smoothstep(-.10,.16,p.z);p.y-=uSkirt.x*sin(3.1416*min(1.,v*1.5+.18))*b+uSkirt.y*v*v*mix(.6,1.,b);}
  if((abs(mat-6.)<.5||abs(mat-12.)<.5)&&uMod.w>0.){vec3 c=vec3(p.x,-.115,.185);float k=uMod.w*smoothstep(-.10,-.17,p.y);p=c+rx(p-c,-1.02*k);n=rx(n,-1.02*k);}
  if(!br&&p.y<.10&&p.z>-.24&&(mat<.5||mat>4.5&&mat<6.5||mat>7.5)){float k=smoothstep(-.20,.12,p.z)*smoothstep(.0,-.06,p.y);p.y-=uPose.x*sign(p.x)*k;if(p.x<0.)p.x+=uPose.y*k;}
  if(mat<.5&&p.z<-.27)p.y-=uPose.w*smoothstep(-.27,-.38,p.z);
  if(!br&&uPose.z>0.&&mat>6.5&&p.z>.236&&p.y>.15){p.z=.236+(p.z-.236)*mix(1.,.22,uPose.z);n=normalize(vec3(n.xy,n.z*mix(1.,4.5,uPose.z)));}}
 
 if(uPose.z>0.&&mat>2.5&&mat<3.5&&aB.x<.0005&&abs(p.x)>.12&&p.y<.52&&p.y>.25){float g=sign(p.x);vec3 A=vec3(.138*g,.5,-.012),B=vec3(.058*g,-.155,-.093);float t=dot(p-A,B)/dot(B,B);p+=B*uPose.z*.46*smoothstep(.25,1.,t)+vec3(-g*.012,0.,0.)*smoothstep(.6,1.,t);}
 if(uHairT>0.&&mat>.5&&mat<1.5){p.y-=uHairT*.060*smoothstep(.77,.69,p.y)*smoothstep(-.09,.0,p.z);p.xz*=1.+.05*uHairT*smoothstep(.80,.70,p.y);}
 if(uPose.z>0.&&abs(mat-2.)<.5&&aB.x>.0005){vec3 c=vec3(0.,.930,-.022),q=(p-c)*vec3(.78,.40,.72);float th=.16*sign(q.x)*smoothstep(0.,.03,abs(q.x))*uPose.z,k=cos(th),l=sin(th);q=vec3(k*q.x-l*q.y,l*q.x+k*q.y,q.z);n=vec3(k*n.x-l*n.y,l*n.x+k*n.y,n.z);p=mix(p,c+q,uPose.z);}
 if(uHairV>0.&&mat>20.5&&mat<21.5){vec3 c=vec3(0.,.80,-.028);p.xz=c.xz+(p.xz-c.xz)*(1.+uHairV*smoothstep(-.12,.02,p.z)*smoothstep(.93,.80,p.y));}
 if(uHairT>0.&&mat>20.5&&mat<21.5){vec3 c=vec3(0.,.790,-.028),R=vec3(.107,.119,.117),d=(p-c)/R;float l=length(d);if(l>1.)p=mix(p,c+d/l*R*(1.+.10*(l-1.)),uHairT);}
 if(mat<29.5){vec3 pv=vec3(0.,.62,-.015);
  if(wh>0.){p=mix(p,pv+rx(ry(p-pv,uHead.x),uHead.y),wh);n=mix(n,rx(ry(n,uHead.x),uHead.y),wh);p+=vec3(uHeadS,-.040+uHeadY,.004+uHeadUp)*wh;}
  if(uHi>.5&&mat>20.5&&mat<21.5)p+=uHairW*aB.x*(.7+.5*sin(uT*21.+aP.x*60.+aP.y*30.));
  if(wt>0.){vec3 h=vec3(0.,.10,0.);p=mix(p,h+rx(p-h,-uLean*wt),1.);n=rx(n,-uLean*wt);}}
 if(mat>13.5&&mat<15.5&&uLining<.5||mat>2.5&&mat<3.5&&aB.x>=.1199&&uLining>.5)p=vec3(0.,.3,0.);
 vR=aP;vRN=aN;vec4 wp=uM*vec4(p,1.);vec3 wn=mat3(uM)*n;
 if(st){vec3 v=normalize(uEyeO-wp.xyz);vec3 s=normalize(cross(wn,v)+1e-5);wp.xyz+=s*aB.y*uStrandW*(mat>20.5?uHairK:1.);vS=sign(aB.y);}else vS=0.;
 vP=wp.xyz;vN=wn;vA=aA;vC=uVPo*wp;vPC=uPVPo*(uPM*vec4(p,1.));gl_Position=vC;}`;
const G_LIGHT=`
uniform vec3 uSun,uSunC,uSky,uGnd,uHor,uL2,uL2C,uL3,uL3C;uniform float uEnvI;uniform mat4 uSM;uniform sampler2DShadow uShadow;uniform float uShOn;
float shadowAt(vec3 p,vec3 n){if(uShOn<.5)return 1.;vec4 q=uSM*vec4(p+n*.006,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;float r=0.;vec2 px=1./vec2(textureSize(uShadow,0));
 float a=6.283*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))));mat2 m=mat2(cos(a),sin(a),-sin(a),cos(a));
 const vec2 k[8]=vec2[](vec2(-.33,-.94),vec2(.94,-.33),vec2(-.56,.21),vec2(.21,.56),vec2(.55,-.55),vec2(-.85,.6),vec2(.3,.1),vec2(-.1,-.35));for(int i=0;i<8;i++)r+=texture(uShadow,vec3(s.xy+m*k[i]*px*1.7,s.z-.0012));return r*.125;}
vec3 ambient(vec3 n){float u=n.y*.5+.5;return mix(mix(uGnd,uHor,smoothstep(0.,.5,u)),uSky,smoothstep(.45,1.,u));}
float ggx(float nh,float a){float d=nh*nh*(a*a-1.)+1.;return a*a/(3.1416*d*d+1e-6);}
`;
const FS_OBJ=G_NOISE+G_D+G_PANO+G_LIGHT+`
uniform vec4 uPt[3];uniform vec3 uPtC[3];float segd(vec2 p,vec2 a,vec2 b){vec2 e=b-a,q=p-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
in vec3 vP,vN,vR,vRN;in vec4 vA;in float vS;in vec4 vC,vPC;uniform vec3 uDressT,uStrawT,uBowA,uPackT;uniform float uSock,uHi,uGaze;uniform vec4 uRag;uniform float uHairK;uniform vec3 uEyeO;uniform float uSole,uT,uVelK,uLampI,uTip,uPackS,uHairD,uInner,uMaxC;
layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
vec3 bumpN(vec3 n,vec3 p,float s,float k){float e=.35/s;float a=n3(p*s),b=n3((p+vec3(e,0,0))*s),c=n3((p+vec3(0,e,0))*s),d=n3((p+vec3(0,0,e))*s);vec3 g=vec3(b-a,c-a,d-a)/.35;return normalize(n-k*(g-n*dot(g,n)));}
void main(){int m=int(vA.x+.5);float ao=vA.y,fz=0.;bool nsk=m==15;if(nsk)m=3;vec3 N=normalize(vN),Vw=normalize(uEyeO-vP),r=vR;bool st=m>=20&&m<30;
 if(!st&&!gl_FrontFacing&&m<30)N=-N;if(!st&&m>=30&&dot(N,Vw)<0.&&!gl_FrontFacing)N=-N;
 vec3 alb=vec3(.5),emi=vec3(0.);float rough=.7,spec=.04,sheen=0.,sss=0.,coat=0.;
 if(m==0&&uHi>.5){alb=srgb(230.,176.,146.);
  if(r.y>.66&&r.z<-.055&&length(r.xz)>.05){float s=r.x<0.?-1.:1.;vec2 q=vec2(abs(r.x),r.y);
   alb=mix(alb,srgb(226.,132.,112.),.38*exp(-dot((q-vec2(.043,.752))*vec2(46.,64.),(q-vec2(.043,.752))*vec2(46.,64.))));
   alb=mix(alb,srgb(206.,128.,108.),.35*exp(-dot((q-vec2(.0,.7595))*vec2(120.,150.),(q-vec2(.0,.7595))*vec2(120.,150.))));
   vec2 e=q-vec2(.0338,.7800);e.y-=.13*e.x;float x=e.x/.0172,arc=sqrt(max(0.,1.-x*x)),hu=.0112*pow(arc,.8),hl=-.0072*arc;
   alb=mix(alb,alb*vec3(.72,.60,.62),.55*smoothstep(.012,.0,abs(e.y-hu-.0035))*smoothstep(1.25,.8,abs(x)));
   float in1=smoothstep(.0008,-.0008,max(e.y-hu,hl-e.y))*step(abs(x),1.);vec3 ey=vec3(.62,.58,.62)*mix(.45,1.,smoothstep(.010,.001,e.y));
   vec2 ic=e-vec2(-s*uGaze,.0010);float ir=length(ic*vec2(1.,.92));ey=mix(ey,mix(srgb(34.,20.,18.),srgb(112.,68.,48.),smoothstep(.003,-.008,ic.y)),smoothstep(.0098,.0088,ir));ey=mix(ey,vec3(.006,.004,.005),smoothstep(.0048,.0038,ir));ey=mix(ey,vec3(.02,.012,.012),smoothstep(.0017,.0004,abs(ir-.0090))*.8);
   ey+=vec3(1.1)*smoothstep(.0026,.0016,length(ic-vec2(s*.0030,.0042)))+vec3(.25)*smoothstep(.0018,.0008,length(ic-vec2(-s*.0032,-.0036)));alb=mix(alb,ey,in1);
   float la=smoothstep(.0030+.0012*max(x,0.),.0012,abs(e.y-hu-.0008))*smoothstep(1.22,1.02,abs(x))*step(-.004,e.y);alb=mix(alb,vec3(.010,.006,.007),la);
   alb=mix(alb,srgb(120.,66.,58.),.55*smoothstep(.0012,.0004,abs(e.y-hl))*smoothstep(1.05,.7,abs(x)));
   vec2 b=q-vec2(.0345,.8015);b.y+=b.x*b.x*9.-.05*b.x;alb=mix(alb,srgb(66.,42.,34.),.85*smoothstep(.0026,.0012,abs(b.y))*smoothstep(.022,.016,abs(b.x)));
   vec2 l=vec2(q.x/.0150,(r.y-.7300)/.0056);alb=mix(alb,srgb(204.,104.,98.),.75*smoothstep(1.1,.55,length(l)));alb=mix(alb,srgb(108.,40.,42.),.9*smoothstep(.0011,.0003,abs(r.y-.7302+.0010*cos(q.x*260.)))*smoothstep(.0150,.0105,q.x));
   alb=mix(alb,srgb(140.,72.,62.),.7*smoothstep(.0022,.0010,length(q-vec2(.0046,.7560))));}
  rough=.50;sss=1.;}
 else if(m==0){alb=srgb(226.,168.,134.);float bl=exp(-dot((r-vec3(sign(r.x)*.045,.752,-.13))*vec3(28.,40.,20.),(r-vec3(sign(r.x)*.045,.752,-.13))*vec3(28.,40.,20.)));alb=mix(alb,srgb(228.,132.,112.),bl*.45);
  if(r.y>.68&&r.z<-.08){vec2 e=vec2(abs(r.x)-.0365,r.y-.793);float lid=length(e*vec2(48.,82.)*vec2(1.,1.+step(0.,-e.y)*.25));float w=smoothstep(1.05,.92,lid);float ir=smoothstep(.0118,.0104,length((e-vec2(-.002,.0005))*vec2(1.,.92)));float pu=smoothstep(.0056,.0044,length(e-vec2(-.002,.0005)));
   vec3 ey=mix(vec3(.80,.80,.82),mix(srgb(92.,52.,30.),srgb(150.,92.,48.),smoothstep(.004,-.01,e.y)),ir);ey=mix(ey,vec3(.01),pu);ey+=smoothstep(.0032,.0020,length(e-vec2(.003,.0055)))*1.2;alb=mix(alb,ey,w);
   float lash=smoothstep(.30,.0,abs(lid-1.02))*step(-.002,e.y);alb=mix(alb,vec3(.018,.01,.008),lash*.95);
   vec2 b=vec2(abs(r.x)-.040,r.y-.8205+(abs(r.x)-.040)*(abs(r.x)-.040)*14.);alb=mix(alb,srgb(62.,36.,24.),smoothstep(.0042,.0022,abs(b.y))*smoothstep(.026,.018,abs(b.x))*.85);
   float lp=length((r.xy-vec2(0.,.7335))*vec2(48.,135.));alb=mix(alb,srgb(206.,96.,88.),smoothstep(1.05,.75,lp)*.85);alb=mix(alb,srgb(110.,40.,38.),smoothstep(.0014,.0006,abs(r.y-.7338))*smoothstep(.019,.014,abs(r.x))*.7);}
  rough=.48;sss=1.;}
 else if(m==1){alb=srgb(52.,31.,21.)*uHairD;rough=.55;alb*=.6+.6*n3(r*vec3(260.,18.,260.));if(uHairD<.5){float a=atan(r.x,r.z+.03);float h=n2(vec2(a*38.,r.y*9.))*.6+n2(vec2(a*90.,r.y*16.))*.4;alb*=.3+1.5*h;rough=.62;spec=.03;ao*=.55+.6*h;N=normalize(N+.35*(h-.5)*vec3(cos(a),0.,-sin(a)));}}
 else if(m==2){alb=mix(srgb(186.,6.,8.),srgb(196.,20.,13.),uPackS)+uBowA;alb*=.86+.24*n3(r*vec3(40.,60.,40.));alb*=.55+.45*ao;rough=.85;spec=.012;sheen=.2;sss=.25;N=bumpN(N,r,60.,.05);}
 else if(m==3){alb=srgb(44.,96.,150.)*uDressT;float w=.5+.25*sin(r.x*1900.)*sin(r.y*1900.)+.5*n3(r*420.)-.25;w=mix(w,.5,smoothstep(.0004,.0014,length(fwidth(r))));if(uInner<1.&&dot(vN,Vw)*dot(vRN.xz,r.xz-vec2(0.,.02))<0.&&r.y<.24){ao*=uInner;alb*=uInner;}alb*=.80+.34*mix(w,.5,.6*uPackS);alb*=.86+.26*fbm3(r*18.,3);rough=.85;sheen=.55;sss=.22;N=bumpN(N,r,38.,nsk?.10:.20);N=bumpN(N,r,120.,nsk?.03:.07);if(nsk){if(!gl_FrontFacing){alb*=.10;ao*=.4;}alb*=.62+.38*ao;}
  float hem=smoothstep(.012,.0,abs(r.y-.0))*0.;alb*=1.-hem;}
 else if(m==4){alb=srgb(24.,24.,30.);rough=.75;sheen=.25;N=bumpN(N,r,40.,.2);}
 else if(m==14){alb=vec3(.0035,.0045,.0085);rough=1.;spec=0.;ao*=.6;}
 else if(m==5&&uPackS>.5){alb=mix(srgb(74.,48.,46.),srgb(168.,92.,52.),smoothstep(.0045,.0025,min(abs(r.z+.004),abs(r.z-.020))));rough=.9;sheen=.2;alb*=.75+.45*n3(r*vec3(300.,40.,40.));}
 else if(m==5){float s=(r.z+.03)*62.;alb=mix(srgb(112.,38.,30.),srgb(196.,150.,120.),smoothstep(.62,.80,sin(s*2.4)*.5+.5)*.55);rough=.92;sheen=.3;N=bumpN(N,r,90.,.35);alb*=.7+.5*n3(r*vec3(300.,40.,40.));}
 else if(m==6){alb=mix(srgb(58.,34.,24.),srgb(92.,56.,38.),fbm3(r*26.,4))*mix(vec3(1.),vec3(.55,.42,.52),uPackS);rough=mix(.42,.8,uPackS);N=bumpN(N,r,60.,.16);}
 else if(m==7&&uHi>.5){float f=fbm3(r*24.,4),lid=smoothstep(.383,.393,r.y);alb=mix(srgb(142.,82.,40.),srgb(204.,132.,66.),f);alb=mix(alb,mix(srgb(92.,46.,36.),srgb(138.,78.,54.),f),lid*.9*smoothstep(-.09,.02,r.x+.4*(r.y-.45)));alb*=(.82+.32*n3(r*95.))*uPackT;
  float sr=smoothstep(.10,.16,r.z);alb*=mix(1.,mix(.30,1.,smoothstep(.0008,.0075,abs(r.y-.388))),sr);alb*=mix(.42,1.,smoothstep(.0005,.0065,abs(abs(r.x)-.121)+step(.39,r.y)));alb*=mix(.25,1.,smoothstep(.05,.75,ao));rough=.62;sheen=.10;N=bumpN(N,r,26.,.34);N=bumpN(N,r,120.,.10);}
 else if(m==7){float f=fbm3(r*vec3(22.,22.,22.),4);alb=mix(srgb(112.,60.,30.),srgb(176.,103.,54.),f)*uPackT;if(uPackS>0.)alb=mix(alb,srgb(158.,92.,50.),.8*uPackS);alb*=mix(.84+.28*n3(r*340.),.96,.8*uPackS);float e=smoothstep(.0035,.0015,abs(abs(r.x)-.118))*step(.25,r.z)*.0;alb*=1.-e;alb*=mix(.62,1.,smoothstep(.0,.35,ao));rough=.68;sheen=.12;N=bumpN(N,r,30.,.28*(1.-.75*uPackS));N=bumpN(N,r,150.,.09*(1.-.5*uPackS));
  float se=min(abs(r.y-.349),abs(r.y-.207));alb*=mix(.45,1.,smoothstep(.001,.0045,uPackS>0.?1.:se));
  if(uPackS>0.){float ax=abs(r.x),l=1.;vec3 q=vec3(ax-.090,.242-r.y,r.z-.196);if(r.y<.34){if(q.y>0.&&q.z>0.)l=min(l,abs(q.y-min(q.z,.042)));if(q.x>0.&&q.z>0.)l=min(l,abs(q.x-q.z));if(q.x>0.&&q.y>0.&&q.z<.03)l=min(l,abs(q.x-q.y));}
   float pp=smoothstep(.0052,.0024,l)*.8+smoothstep(.0085,.0050,abs(r.y-.353))*step(.19,r.z)*.93+smoothstep(.0055,.0030,abs(ax-.1385))*step(.36,r.y)*.8;alb*=1.-uPackS*sat(pp);}}
 else if(m==8&&uHi>.5){float g=n3(r*60.);bool tor=r.y>.15;alb=tor?r.z>.14?mix(srgb(112.,66.,54.),srgb(170.,112.,92.),g):mix(srgb(150.,90.,50.),srgb(214.,146.,90.),g):mix(srgb(84.,50.,32.),srgb(146.,94.,60.),g);alb*=mix(.35,1.,smoothstep(.0,.6,ao));rough=.5;N=bumpN(N,r,90.,.16);}
 else if(m==8){alb=mix(srgb(74.,40.,22.),srgb(120.,70.,36.),n3(r*40.));if(uPackS>.5&&abs(r.x)>.12&&r.y>.2){alb=srgb(196.,122.,72.)*(1.-.75*step(abs(r.y-.279),.016)*step(abs(r.z+.012),.016)*step(.15,abs(r.x)));ao=1.;}rough=mix(.45,.8,uPackS);N=bumpN(N,r,110.,.14);}
 else if(m==9){float g=n3(vec3(r.xy*300.,r.z*9.));alb=mix(srgb(150.,96.,52.),srgb(208.,150.,92.),g);rough=.55;N=bumpN(N,r*vec3(1.,1.,.08),200.,.2);}
 else if(m==10&&uHi>.5){alb=mix(r.y>.15?srgb(30.,18.,15.):srgb(110.,76.,44.),r.y>.15?srgb(58.,36.,26.):srgb(156.,114.,70.),n3(r*vec3(60.,60.,300.)));rough=.8;}
 else if(m==10){alb=mix(srgb(110.,76.,44.),srgb(156.,114.,70.),n3(r*vec3(60.,60.,300.)));rough=.8;}
 else if(m==11){alb=vec3(.72,.70,.66);rough=.28;spec=.75;}
 else if(m==12){alb=mix(srgb(112.,92.,80.),srgb(142.,122.,108.),n3(r*70.));alb*=mix(.80+.22*smoothstep(-.4,.4,sin(dot(r.yz,vec2(1.,.4))*420.)),.95,uPackS);alb*=mix(1.,uSole,uPackS);rough=.8;}
 else if(m==13){alb=srgb(66.,42.,20.)*(.4+.9*n3(vec3(atan(r.y,r.x)*42.,r.z*5.,0.)));rough=.9;ao*=.5;}
 else if(m==20){float cl=n2(vec2(atan(r.y,r.x)*7.,r.z*1.6))*.6+n2(vec2(atan(r.y,r.x)*21.,r.z*2.5+9.))*.4;ao*=mix(1.,.45+1.05*cl,uPackS);alb=mix(srgb(110.,62.,27.),srgb(204.,134.,68.),sat(ao*.9))*mix(.55,1.1,sat(ao));float tt=sat((r.z-.45)/.83),rf=length(r.xy)/(.040+.150*pow(tt,.82)+.020*sin(tt*3.1416));fz=.12+.88*smoothstep(.25,.95,tt);alb*=mix(vec3(1.),mix(vec3(.10,.075,.06),vec3(1.),smoothstep(.62,1.02,rf)),smoothstep(.25,.95,tt)*uTip)*(1.-.25*tt)*uStrawT;if(uRag.w>0.){float k=vA.y*(.55+.75*cl)*mix(1.,smoothstep(.40,1.05,rf),smoothstep(.15,.8,tt)*uTip);k+=.34*smoothstep(.50,.05,tt)*smoothstep(-.02,.06,r.y)*smoothstep(.35,.6,cl);vec3 q=mix(srgb(34.,20.,14.),srgb(134.,92.,54.),smoothstep(.18,.60,k));q=mix(q,srgb(226.,194.,142.),smoothstep(.62,1.20,k)*(1.-.62*tt));{float pl=vA.z;q=mix(q,srgb(206.,166.,112.),smoothstep(.80,.96,pl)*mix(.25,.72,uTip*smoothstep(.1,.5,tt)));q=mix(q,srgb(28.,17.,12.),smoothstep(.34,.10,pl)*.72);q*=.80+.40*fract(pl*7.31);q*=mix(1.,mix(.20,1.22,smoothstep(.12,.86,.46*rf+2.7*r.y+.20)),uTip*smoothstep(.30,.72,tt));}alb=mix(alb,q*uStrawT,uRag.w);ao=mix(ao,.55+.45*sat(k*1.4),uRag.w);}}
 else if(m==21){alb=mix(srgb(44.,25.,16.),srgb(98.,58.,36.),sat(ao*.8))*uHairD;}
 else if(m==30||m==38||m==42){alb=m==30?D(216.,58.,34.):m==38?D(96.,20.,13.)*.55:D(158.,46.,30.);rough=m==30?.52:m==38?.95:.8;coat=m==30?.10:0.;spec=m==30?.03:m==38?0.:.004;float low=m==30?smoothstep(.555,.495,r.y)*smoothstep(-1.45,-1.05,r.z):0.;alb=mix(alb,vec3(.0045,.0045,.006),low);coat*=1.-low;spec*=1.-.8*low;
   if(m==30){float ax=abs(r.x);vec2 q;// panel seams
    q=vec2(ax,r.z);float sm=min(min(segd(q,vec2(.30,-1.52),vec2(.235,-1.20)),segd(q,vec2(.235,-1.20),vec2(.115,-1.34))),min(segd(q,vec2(.115,-1.34),vec2(.10,-.80)),segd(q,vec2(.10,-.80),vec2(.50,-.62))));
    if(r.y>.45&&r.z>-1.6&&r.z<-.3)alb*=1.-.62*smoothstep(.0045,.0018,sm);
    // yellow badge with three bars, on the flank
    vec2 b=(vec2(r.z,r.y+.10*(ax-.68))-vec2(-1.33,.445))/vec2(.088,.085);float e=length(b);
    if(ax>.50){alb=mix(alb,D(232.,214.,196.),smoothstep(1.12,1.06,e));vec3 y=mix(D(246.,170.,24.),D(214.,92.,20.),smoothstep(.20,.08,abs(fract(b.x*2.4+.5)-.5))*step(-.55,b.y));alb=mix(alb,y,smoothstep(1.,.94,e));}
    // made-up signature in white along the shoulder
    vec2 g=vec2(r.z+.98,ax-.545-.10*(r.y-.5))*vec2(sign(r.x),1.);g.x=(g.x*sign(r.x)+.02);float u=g.x/.40;if(u>-.02&&u<1.02&&r.y>.40&&r.z>-1.0){float c=.030*sin(u*31.)*(1.-.45*u)+.018*sin(u*13.+1.)-.10*u,dc=(.93*cos(u*31.)*(1.-.45*u)+.234*cos(u*13.+1.)-.10)/.40;float dd=abs(g.y-c)/sqrt(1.+dc*dc);alb=mix(alb,D(236.,226.,220.),smoothstep(.0085,.0050,dd)*smoothstep(0.,.03,u)*smoothstep(1.,.95,u));}
    // number block on the engine cover
    vec2 nq=vec2(r.z+.62,r.y-.655)*vec2(1.,1.)/vec2(.075,.055);if(max(abs(nq.x),abs(nq.y))<1.&&ax<.2){float bx=max(abs(nq.x),abs(nq.y)),l=smoothstep(.70,.80,bx)*smoothstep(1.,.94,bx)+smoothstep(.16,.08,abs(nq.x+nq.y*.4))*step(abs(nq.y),.55);alb=mix(alb,D(238.,220.,214.),sat(l)*.9);}
   }}
 else if(m==31){vec2 q=(r.zy+r.x)*150.;alb=vec3(.012,.012,.014)*(1.+.5*step(.5,fract(q.x*.5+step(.5,fract(q.y*.5))*.5)));rough=.60;coat=.04;alb*=.35;spec=.018;}
 else if(m==32){alb=vec3(.0068,.0085,.0135);rough=.58;float tr=n3(vec3(r.x*8.,atan(r.y,r.z)*14.,0.));alb*=.8+.6*tr;spec=.030;}
 else if(m==33){alb=vec3(.020,.021,.026);rough=.40;spec=.16;}
 else if(m==34){vec2 q=vec2(r.x/.045,(r.y-.442)/.066)*vec2(1.5,2.5);vec2 c=fract(q+vec2(.5,.5))-.5;float g=smoothstep(.50,.26,length(c));emi=(vec3(1.,.20,.012)*(.35+1.2*g)+vec3(1.,.66,.16)*g*2.2)*uLampI;alb=vec3(.03);}
 else if(m==39){emi=(vec3(1.,.17,.03)*1.15+vec3(.6,.34,.16)*.55)*uLampI;alb=vec3(.05);}
 else if(m==40){alb=D(214.,34.,40.);rough=.5;emi=vec3(.030,.0015,.002);}
 else if(m==41){alb=D(96.,30.,16.);rough=.08;coat=1.;emi=vec3(.05,.010,.004);}
 else if(m==35){alb=vec3(.0030,.0030,.0042);rough=.7;spec=.008;}
 else if(m==36){alb=mix(vec3(.75),srgb(200.,20.,14.),step(.0,sin(r.y*60.)));rough=.2;coat=1.;}
 else if(m==37){alb=srgb(250.,200.,20.);rough=.3;coat=.6;}
 if(uSock>0.&&(m==5||m==12||m==6))alb=mix(alb,m==5?srgb(66.,38.,32.):alb*vec3(.42,.34,.32),uSock);
 if(uHi>.5&&m==12)alb=srgb(104.,76.,60.)*mix(1.,.6,uSock);
 if(uHi>.5&&m==3){float fo=n3(r*vec3(34.,13.,34.)+vec3(0.,1.5*r.x*20.,0.)),fo2=n3(r*vec3(62.,30.,62.)+7.);N=bumpN(N,r*vec3(1.,.22,1.)+vec3(.3*r.y,0.,0.),24.,.20);alb*=.86+.22*n3(r*vec3(26.,5.,26.))+.06*(fo2-.5);}
 float sh=shadowAt(vP,st?vec3(0.):N);vec3 col;
 vec3 Ls[3]=vec3[3](uSun,uL2,uL3),Lc[3]=vec3[3](uSunC*sh,uL2C,uL3C);
 if(st){vec3 T=normalize(vN);float a2=m==20?ao:1.;vec3 c=vec3(0.);vec3 No=normalize(cross(cross(T,Vw),T));vec3 rad=normalize(mat3(1.)*No);
  for(int i=0;i<3;i++){float tl=dot(T,Ls[i]),tv=dot(T,Vw),s=sqrt(max(0.,1.-tl*tl));float sp=pow(max(0.,s*sqrt(max(0.,1.-tv*tv))-tl*tv),m==20?26.:46.);float back=pow(sat(dot(-Ls[i],Vw)),4.);c+=Lc[i]*(alb*s*(m==20?.19:.30)*(1.+back*1.6)+sp*(m==20?.05*vec3(1.,.9,.7):.07*mix(vec3(.35,.38,.45),vec3(1.,.82,.65),uHairD)*(.4+.6*uHairD)));}
  vec3 am=ambient(normalize(No+vec3(0.,.25,0.)));col=c+alb*am*sat(ao)*(m==20?.95:.9);col*=.80+.20*(1.-vS*vS*.6);}
 else{float nv=sat(dot(N,Vw))+1e-3;vec3 F0=mix(vec3(spec),alb,m==11?1.:0.);col=alb*ambient(N)*ao*(m>=30?ao:1.);if(m==11)col*=.25;
  for(int i=0;i<3;i++){vec3 L=Ls[i];float nl=dot(N,L);float d=sat(nl);if(sss>0.){float w=.35*sss;vec3 wr=vec3(sat((nl+w)/(1.+w)),sat((nl+w*.45)/(1.+w*.45)),sat((nl+w*.3)/(1.+w*.3)));if(m!=0)wr=vec3(d)+sss*sat(-nl)*.55*(1.);col+=alb*Lc[i]*wr*.318;}
   else col+=alb*Lc[i]*d*.318*(m==11?.2:1.);
   vec3 Hh=normalize(L+Vw);float a=rough*rough,nh=sat(dot(N,Hh)),vh=sat(dot(Vw,Hh));vec3 F=F0+(1.-F0)*pow(1.-vh,5.);col+=Lc[i]*F*ggx(nh,a)*d*.25/max(.12,mix(nv,1.,.3));
   if(coat>0.){col+=Lc[i]*(.04+.96*pow(1.-vh,5.))*ggx(nh,m>=30?.045:.012)*d*.25*coat;}
   if(sheen>0.)col+=alb*Lc[i]*sheen*pow(1.-nv,3.)*(.25+.75*sat(nl+.3))*.5;}
  if(m>=30)ao*=ao;vec3 Rr=reflect(-Vw,N);float fr=pow(1.-nv,5.);if(m>=31)fr*=(1.-rough)*.7*(m==38||m==42||m==35?.15:1.);vec3 env=pano(Rr,2.+rough*6.)*uEnvI*(m>=31?ao*.8:1.);col+=env*(F0+(max(vec3(1.-rough),F0)-F0)*fr)*mix(ao,1.,.3);
  if(coat>0.)col+=pano(Rr,m>=30?4.3:1.5)*uEnvI*(.045+.75*fr)*coat*ao;}
 for(int i=0;i<3;i++)if(uPt[i].w>0.){vec3 d=uPt[i].xyz-vP;float q=dot(d,d),l=sqrt(q);d/=l;float wr=st?.5:sat(dot(N,d)*.8+.2);vec3 Hh=normalize(d+Vw);col+=uPtC[i]/(q+uPt[i].w)*(alb*wr*.318+(st?0.:ggx(sat(dot(N,Hh)),max(rough*rough,.05))*sat(dot(N,d))*.012))*mix(ao,1.,.35);}
 if(m<30)col=min(col,vec3(uMaxC));col+=emi;vec2 v=(vC.xy/vC.w-vPC.xy/vPC.w)*.5*uVelK;oC=vec4(max(col,0.),1.);oV=vec4(v,length(uEyeO-vP),fz);}`;
const FS_DEPTH=`void main(){}`;
