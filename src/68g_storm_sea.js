// ---------- the storm sea: from the last ship to the evening water nothing but water, long high swell in crossing trains whose crests sharpen, topple over and break ----------
// Axes: those of the link D>J (68b_veil_rain.js, VEILS.rain.see): z along her way (0 where the worlds D and J change, 2.3 a picture), y up from the eye at the change, water at -SEA, 1 unit = 1 m. It is one place, seen by one
// camera (view) over both changes of world. Everything is a function of the place and the picture n of the flight; JS and GLSL are made from the same table.
// STORMSEA.height(x,z,n) / stormH(p,n): height of the water over its mean level there.
// trains: [direction it runs to (degrees from +x towards +z), length, half height, sharpness, metres of a group, how fast a crest runs through its group (radians a second)]. The first four break.
const STORMT=[[-126,150,7.4,.85,225,.60],[-60,96,4.7,.72,150,.70],[-92,61,2.4,.65,98,.85],[-150,38,1.2,.6,64,1.0],[-70,23.5,.50,.6,41,.6],[-112,14.5,.26,.6,27,.8]].map(([a,L,A,Q,G,R],i)=>{const k=TAU/L,w=Math.sqrt(9.81*k),g=TAU/G,r=rad(a);return{d:[cos(r),sin(r)],k,w,A,Q,g,o:g*w/k-R,T:TAU/w,s:i*1.7};});
const STORMN=STORMT.length,STORMB=4;
const G_STORMSEA=(()=>{const f=v=>{const s=(+v).toFixed(6);return s;},v4=q=>`vec4(${q.map(f).join()})`;return`
const vec4 SA[${STORMN}]=vec4[${STORMN}](${STORMT.map(t=>v4([...t.d,t.k,t.w])).join()}),SB[${STORMN}]=vec4[${STORMN}](${STORMT.map(t=>v4([t.A,t.Q,t.g,t.o])).join()});
uniform float uSy;uniform vec4 uSr,uSh;   // uSh: the one great wave that rises beside her: place, second, how much higher
// uSr: where the first swell begins and is there, where the high waves begin and are full
// the great breaker she flies through (68gb_barrel.js): uBx: where its middle line runs, every uBq.y metres from uBq.x on; uBq.z: how far it has risen. Round it the other waves lie down, under it the water sinks out of its way
uniform float uBx[24];uniform vec4 uBq;
vec2 barAt(vec2 p){float x=clamp((p.y-uBq.x)/uBq.y,0.,22.999),i=floor(x),a=uBx[int(i)],b=uBx[int(i)+1];return vec2((p.x-mix(a,b,x-i))/sqrt(1.+pow((b-a)/uBq.y,2.)),x*uBq.y);}
float barZ(float z){return smoothstep(20.,95.,z)*smoothstep(375.,325.,z);}
float barE(vec2 p){if(uBq.z<=0.)return 1.;vec2 q=barAt(p);return 1.-.90*uBq.z*barZ(q.y)*smoothstep(-105.,-55.,q.x)*smoothstep(90.,38.,q.x);}
uniform float uBg[24];uniform vec2 uBr;   // which picture's place on her way each of those points is; how far the breaker has risen, how far its lip is thrown
// how high the breaker stands at a place of its crest, 0..1 (as in G_BARREL)
float barK(float g){float k=(.16+.84*smoothstep(2742.,2769.,g))*smoothstep(2722.,2752.,g)*smoothstep(2874.,2846.,g)*uBr.x;return clamp(1.164*k-.164,0.,1.)*smoothstep(.02,.40,uBr.x);}
// the sea sinks only where the breaker already covers it wholly, or one would see an edge through its thin rim: there both lie level
float barDip(vec2 p){if(uBr.x<=0.)return 0.;vec2 q=barAt(p);if(q.x<-66.||q.x>25.)return 0.;float x=q.y/uBq.y,i=floor(x),g=mix(uBg[int(i)],uBg[int(i)+1],x-i),k=barK(g);if(k<=0.)return 0.;
 float b=mix(-44.8,-65.5,smoothstep(0.,.5,smoothstep(2752.,2772.,g+(uBr.y-1.)*20.)*uBr.y*smoothstep(2852.,2836.,g)));return smoothstep(.10,.36,k)*(1.2*smoothstep(19.5,14.5,q.x)+2.2*smoothstep(15.,10.,q.x))*smoothstep(b+8.,b+21.,q.x);}
float stormE(vec2 p){return (.15*smoothstep(uSr.x,uSr.y,p.y)+.85*smoothstep(uSr.z,uSr.w,p.y))*barE(p);}
float sW(float s,float u,float o){return 1.2*sin(s*.0113+o+.003*u)+.5*sin(s*.0291+2.3*o-.005*u);}
float sV(float s,float u,float o){return (o<.01?uSy:0.)+1.9*sin(s*.0092+3.1*o+1.+.0031*u)+1.0*sin(s*.0175+1.3*o-.004*u)+.35*sin(s*.047+2.*o);}
float sZ(float s,float u,float i,float k){float m=sqrt(k*23.873);return smoothstep(-.95,.25,sin(s*.021*m+u*.013+2.1*i)+.7*sin(u*.031*m-s*.017+4.*i)+.28*sin(s*.041*m-u*.027+i));}   // where the sea is wild and where it takes breath, else the breakers would lie on it like a net
float sB(float y,out float r){r=(mod(y+1.570796,6.283185)-3.141593)/1.45+.5;return smoothstep(0.,.22,r)*smoothstep(1.,.72,r);}   // breaking: r runs from 0 to 1 while it lasts
float stormG(vec2 p,float t){vec2 e=p-uSh.xy-SA[0].xy*(SA[0].w/SA[0].z)*(t-uSh.z);float al=dot(e,SA[0].xy),cr=e.y*SA[0].x-e.x*SA[0].y;return 1.+uSh.w*exp(-al*al/1500.-cr*cr/1900.)*exp(-pow((t-uSh.z)/2.6,2.));}
float stormZ(vec2 p,float t,float s,float u,int i){float z=sZ(s,u,float(i),SA[i].z);if(i>0)return z;vec2 e=p-uSh.xy-SA[0].xy*(SA[0].w/SA[0].z)*(t-uSh.z);return mix(z,clamp((stormG(p,t)-1.)*2.4-.42,0.,1.),exp(-dot(e,e)/12000.)*exp(-pow((t-uSh.z)/2.8,2.)));}   // the great wave always breaks, but its shoulder, over which she flies, stays smooth
vec3 stormD(vec2 p,float t,float E,float r){vec3 o=vec3(0.);float gg=clamp((stormG(p,t)-1.)*2.4,0.,1.);for(int i=0;i<${STORMN};i++){vec4 a=SA[i],b=SB[i];b.y*=1.-.80*gg;float z=E*smoothstep(1.6,4.,6.283/a.z/max(r*.020,.01));if(z<.004)continue;float u=dot(p,a.xy),s=p.y*a.x-p.x*a.y,S=float(i)*1.7,h=a.z*u-a.w*t+sW(s,u,S),y=b.z*u-b.w*t+sV(s,u,S),e=.5+.5*sin(y),Z=i<4?stormZ(p,t,s,u,i):.6,A=b.x*z*(.62+.75*e*e)*(.84+.28*Z);if(i==0)A*=stormG(p,t);
 o+=vec3(-a.x*b.y*A*sin(h),A*cos(h)+.36*a.z*A*A*cos(2.*h),-a.y*b.y*A*sin(h));   // the second part makes the crests narrow and high, the troughs wide and flat

 if(i<${STORMB}){float c,k=sB(y,c)*z*Z;k*=smoothstep(0.,.42,c)*smoothstep(1.,.58,c);if(k>.003){float q=(mod(h+3.141593,6.283185)-3.141593)/a.z,L=exp(-pow(q/(1.75*A+.3),2.)),g=i==0?gg:0.,x=(q-.16*A)/A,P=exp(-pow(abs(x)/(x<0.?1.6:.50),2.)),D=exp(-pow(abs(x-.20)/.42,2.));   // the great wave throws a lip: it grows out of the face, reaches forward and falls
   o+=vec3(a.x,0.,a.y)*A*k*mix(mix(.35,1.05,c)*L,mix(.75,1.50,c)*P,g);o.y+=A*k*mix(L*(.42-.75*c),.20*L-D*.75*smoothstep(.3,.85,c),g);}}}o.y-=barDip(p);return o;}
float stormH(vec2 p,float n){float t=n/30.,E=stormE(p);vec2 q=p;for(int i=0;i<6;i++)q=mix(q,p-stormD(q,t,E,0.).xz,.8);return stormD(q,t,E,0.).y;}
`;})();
const VS_STSEA=`#version 300 es
precision highp float;layout(location=0)in vec2 aG;uniform mat4 uFl;uniform vec3 uPos;uniform vec2 uFw,uCe;uniform float uF,uAsp,uT,uSea;out vec2 vR;out vec3 vP,vN;out float vE;
${G_STORMSEA}
// where the white water of a breaking crest tumbles, and its lumps (metres)
float stormK(vec2 p,float t,float E){float o=0.;for(int i=0;i<3;i++){vec4 a=SA[i],b=SB[i];float u=dot(p,a.xy),s=p.y*a.x-p.x*a.y,S=float(i)*1.7,h=a.z*u-a.w*t+sW(s,u,S),c,k=min(1.,sB(b.z*u-b.w*t+sV(s,u,S),c)*stormZ(p,t,s,u,i)*2.)*E,q=(mod(h+3.141593,6.283185)-3.141593)/a.z,A=b.x*1.1;if(i==0)o=max(o,.62*clamp((stormG(p,t)-1.)*2.4,0.,1.)*E*smoothstep(-A*1.5,-A*.2,q)*smoothstep(A*1.8,A*.2,q));   // the crest of the great wave is nowhere a clean line
  o=max(o,k*smoothstep(-A*.9,-A*.1,q)*smoothstep(A*(1.+3.6*c),A*.6,q)*min(1.,A/4.));}return o;}
float lump(vec2 p,float t){vec2 q=p+vec2(t*2.1,-t*2.7);return .52*sin(q.x*1.13+1.7*sin(q.y*.71))*sin(q.y*1.31+1.5*sin(q.x*.63+t))+.30*sin(q.x*2.7+q.y*1.1+1.9*sin(q.y*1.7-t*2.))*sin(q.y*2.3-q.x*.8+t*3.);}
// the falling lip of the great wave is no roll: tongues of water of different length, some far ahead, some still hanging back
float w1(float x){float i=floor(x),f=x-i;vec2 h=fract(sin(vec2(i,i+1.)*12.9898)*43758.5453);return mix(h.x,h.y,f*f*(3.-2.*f));}
vec3 stormT(vec2 p,float t,float E){vec4 a=SA[0],b=SB[0];float gg=clamp((stormG(p,t)-1.)*2.4,0.,1.)*E;if(gg<.02)return vec3(0.);float u=dot(p,a.xy),s=p.y*a.x-p.x*a.y,h=a.z*u-a.w*t+sW(s,u,0.),c,k=sB(b.z*u-b.w*t+sV(s,u,0.),c)*stormZ(p,t,s,u,0),x=(mod(h+3.141593,6.283185)-3.141593)/a.z/(b.x*1.37*(1.+gg*.4)),l=gg*smoothstep(.25,.85,t-uSh.z)*smoothstep(.05,.5,k)*smoothstep(-.15,.25,x)*smoothstep(1.05,.55,x);
 if(l<.01)return vec3(0.);float g=(w1(s*.23+7.)-.5)*1.1+(w1(s*.61+x*.7)-.5)*.8+(w1(s*1.5-x*1.3)-.5)*.42;float fa=smoothstep(.48,.95,t-uSh.z),dr=(.25+1.1*w1(s*.34+3.))*smoothstep(.12,.75,x)*fa;return l*vec3(a.x*(g*3.6+1.6*fa*g),-abs(g)*1.5+.9*g-3.8*dr,a.y*(g*3.6+1.6*fa*g));}
void main(){float r=aG.y,c=cos(aG.x),s=sin(aG.x);vec2 p=uCe+vec2(uFw.x*c+uFw.y*s,uFw.y*c-uFw.x*s)*r;
 // the water lies all round her: what stands well outside the picture, its waves (up to 20 m) and the size of a field of the net counted in, stays flat
 {vec3 v=transpose(mat3(uFl))*vec3(p.x-uPos.x,-uSea-uPos.y,-(p.y-uPos.z));float R=24.+.08*r,w=-v.z,g=uF/uAsp;if(w<-R||abs(v.x)*g>w+R*sqrt(1.+g*g)){gl_Position=vec4(v.x*g,v.y*uF,w*1.00002-.6,w);vR=p;vP=vN=vec3(0.);vE=0.;return;}}
 float E=stormE(p),e=.25+.012*r;vec3 a=stormD(p,uT,E,r),b=stormD(p+vec2(e,0.),uT,E,r)+vec3(e,0.,0.),d=stormD(p+vec2(0.,e),uT,E,r)+vec3(0.,0.,e);
 {float k=stormK(p,uT,E);if(r<260.)k*=1.-.45*clamp((stormG(p,uT)-1.)*2.4,0.,1.)*smoothstep(.45,.80,uT-uSh.z)*smoothstep(2.2,1.4,uT-uSh.z);if(k>.01&&r<260.){a.y+=k*lump(p,uT);b.y+=k*lump(p+vec2(e,0.),uT);d.y+=k*lump(p+vec2(0.,e),uT);}}if(r<160.){a+=stormT(p,uT,E);b+=stormT(p+vec2(e,0.),uT,E);d+=stormT(p+vec2(0.,e),uT,E);}vN=cross(d-a,b-a);vR=p;vE=E;vec3 q=vec3(p.x+a.x,a.y-uSea,p.y+a.z);vP=q;vec3 v=q-uPos;v=transpose(mat3(uFl))*vec3(v.xy,-v.z);float w=-v.z;gl_Position=vec4(v.x*uF/uAsp,v.y*uF,w*1.00002-.6,w);}`;
const FS_STSEA=G_RSEA+G_STORMSEA+G_SQUALL+`in vec2 vR;in vec3 vP,vN;in float vE;layout(location=0)out vec4 o;uniform sampler2D uWv,uDt,uDep;uniform vec2 uWay,uEdA;uniform vec3 uFoam;uniform vec4 uMi;uniform vec2 uMl;uniform float uScn,uFog;const mat2 Q=mat2(.8,.6,-.6,.8);
vec2 gx,gy;vec4 wv(vec2 p,mat2 m,float s){return textureGrad(uWv,m*p*s,m*gx*s,m*gy*s);}float dt(vec2 p,mat2 m,float s){return textureGrad(uDt,m*p*s,m*gx*s,m*gy*s).r;}
void main(){vec3 e=vP-uPos;float t=length(e);vec3 rd=e/t;
 if(uScn>0.){float z=texelFetch(uDep,ivec2(gl_FragCoord.xy),0).z*uScn;if(z>0.&&z<2e4*uScn&&z<t*1.02&&uPos.y+rd.y*z>-uSea-14.)discard;}   // a ship before it. What lies on the water there is the sea of that world, not a ship
 vec2 p=vR;float cw=0.,cr1=0.,ed=(nz(p*.007)-.5)*60.,al=smoothstep(uEdA.x,uEdA.y,p.y+ed);if(al<.004)discard;
 gx=dFdx(p);gy=dFdy(p);vec2 gy0=gy;gy+=uWay*(dot(gy,uWay)<0.?-1.:1.);   // her way within the open shutter draws the grain of the water out
 mat2 I=mat2(1.),QQ=Q*Q;vec3 n=normalize(vN);if(n.y<0.&&dot(n,rd)>0.)n=-n;
 vec4 a=wv(p+uT*vec2(-1.1,-2.3),Q,.0135),b=wv(p+uT*vec2(.9,-1.7),QQ,.047),c=wv(p+uT*vec2(-.5,-1.1),I,.163);vec2 s=(a.xy*Q)*.13+(b.xy*QQ)*.12+c.xy*.085;{vec4 e1=wv(p+uT*vec2(-.7,-1.5),Q,.47),e2=wv(p+uT*vec2(.5,-1.2),QQ,1.31);s+=((e1.xy*Q)*.085+(e2.xy*QQ)*.060)*smoothstep(90.,25.,t);}
 // the long slope of the great wave is furrowed: fine folds that run down it, gathered by the wind
 float fu=0.,yo=0.,ey=smoothstep(-.15,-.70,uT-uSh.z);{float k=clamp((stormG(p,uT)-1.)*2.4,0.,1.)*max(smoothstep(140.,30.,t),ey*smoothstep(330.,120.,t)*.999),kn=clamp((stormG(p,uT)-1.)*2.4,0.,1.)*smoothstep(140.,30.,t);if(k>.01){vec4 A=SA[0];vec2 pe=vec2(-A.y,A.x);mat2 F=mat2(pe.x,A.x,pe.y,A.y);vec2 w=F*p;w.x+=(nz(p*.030)-.5)*5.+(nz(p*.13)-.5)*.45+ey*((nz(p*.017+.3)-.5)*26.+(nz(p*.071)-.5)*7.);vec2 wx=F*gx,wy=F*mix(gy0,gy,.25),k1=vec2(.16,.016),k2=vec2(.62,.05),d=vec2(.35,0.),d_=vec2(.10,0.);
  float h1=textureGrad(uDt,w*k1,wx*k1,wy*k1).r,h2=textureGrad(uDt,w*k2,wx*k2,wy*k2).r,e1=textureGrad(uDt,(w+d)*k1,wx*k1,wy*k1).r-h1,e2=textureGrad(uDt,(w+d_)*k2,wx*k2,wy*k2).r-h2;s-=pe*(e1*1.3+e2*.9)*kn;fu=kn*((h1-.5)*.9+(h2-.5)*.8);if(ey>.01){float H_=vP.y+uSea,to=smoothstep(3.,13.,H_);float g1=dt(p+vec2(0.,3.),Q,.043),g2=dt(p,QQ,.131);yo=k*ey*max(smoothstep(.10,.015,abs(h1-.47))*smoothstep(.42,.66,g1*.6+h2*.4)*(.30+.70*to),smoothstep(.60,.86,g1*.40+g2*.30+h2*.25+.34*to)*(.25+.75*to));}}}s*=mix(.6,1.,vE);vec3 m=normalize(n+vec3(-s.x,0.,-s.y)*.9);
 // foam: what each breaking crest pours down its front, and what lies on the water since the last two passed here
 float fo=0.,th=0.,fm=.02,dn=0.,bg=0.,kb=1.,hw=0.,cu=0.,cx=0.,ch=0.;vec2 pf=p;for(int i=0;i<${STORMB};i++){vec4 A=SA[i],B=SB[i];float u=dot(p,A.xy),sd=p.y*A.x-p.x*A.y,S=float(i)*1.7,h=A.z*u-A.w*uT+sW(sd,u,S),y=B.z*u-B.w*uT+sV(sd,u,S),be=mod(-h,6.283185),ag=be/A.w,TT=6.283185/A.w,r0,r1,r2,Z=stormZ(p,uT,sd,u,i),k0=min(1.,sB(y,r0)*Z*2.2)*(i==0?1.:1.-.85*clamp((stormG(p,uT)-1.)*2.4,0.,1.)),k1=min(1.,sB(y+B.w*ag,r1)*Z*2.2),k2=sB(y+B.w*(ag+TT),r2)*Z,q=(6.283185-be)/A.z,am=B.x*1.37*(i==0?stormG(p,uT):1.),w=clamp(B.x/3.4,.5,1.);
  float jag=nz(vec2(sd*.045,uT*.35+S))-.5+.6*(nz(vec2(sd*.21,uT*.9+S))-.5),re=max(0.,am*(mix(.1,i==0?4.6:2.7,r0)+min(3.2,.45*am)*jag)),fr=k0*smoothstep(re*1.15+1.4,re*.35-.8,q);
  float ba=k1*smoothstep(.10,.35,r1+.0)*exp(-ag/(2.2+2.6*w)),old=k2*exp(-(ag+TT)/(3.+3.*w))*.75;th=max(th,max(fr*(i==0?1.:1.-.55*smoothstep(0.,re+.5,q)),k1*exp(-ag/.55))*w);{float g=max(fr,k1*exp(-ag/.5));if(i==0&&q<3.14159/A.z)g=max(g,clamp((stormG(p,uT)-1.)*2.4,0.,1.)*smoothstep(0.,.20,k0)*.9*smoothstep(2.6*am,.6*am,q));   // under the lip of the great wave threads run on
   if(i==0&&q<3.14159/A.z){float x=q/am;hw=clamp((stormG(p,uT)-1.)*2.4,0.,1.)*smoothstep(.05,.6,k0)*smoothstep(.30,.62,x)*smoothstep(1.8,.85,x);cx=x;cu=clamp((stormG(p,uT)-1.)*2.4,0.,1.)*smoothstep(.05,.45,k0)*smoothstep(-.25,.05,x)*smoothstep(1.02,.80,x)*smoothstep(.48,.80,uT-uSh.z)*smoothstep(9.,24.,t);/* close under the eye the torn rim would be a comb of dark teeth */ch=clamp((stormG(p,uT)-1.)*2.4,0.,1.)*smoothstep(.60,.82,uT-uSh.z)*smoothstep(.03,.25,k0)*smoothstep(.5,.8,x)*smoothstep(1.55,1.25,x)*smoothstep(34.,46.,t);}   // the hollow under the lip lies in shade
   if(g>fm){fm=g;kb=k0;bg=smoothstep(1.6,3.6,am);dn=q>3.14159/A.z?clamp(ag/1.1,0.,1.):clamp(q/max(.32*am+.40*re,1.),0.,1.);pf=vec2(dot(vP.xz,vec2(-A.y,A.x)),dot(vR,A.xy)-1.1*(vP.y+uSea-am*1.15)*smoothstep(-1.,3.,q>3.14159/A.z?q-6.283185/A.z:q)-.72*A.w/A.z*uT);}}fo=max(fo,max(max(fr*1.25,ba*1.05),old)*w);}
 // far off the grain of the foam is finer than a point and the breaking front would stand there as one white tent: a coarser grain, that keeps its size in the picture, tears it into tongues that run down the front, and only the upper part stays white
 {float fa=smoothstep(90.,210.,t);if(fa>0.&&fm>.03){float l=max(0.,log2(t/90.)),k=exp2(-floor(l)),w=fract(l);vec2 fx=dFdx(pf),fy=dFdy(pf),z=vec2(.052,.013)*k;if(max(length(fx),length(fy))<24.){float v=mix(textureGrad(uDt,pf*z,fx*z,fy*z).r,textureGrad(uDt,pf*z*.5+.37,fx*z*.5,fy*z*.5).r,w),H0=vP.y+uSea;v+=.16*smoothstep(1.5,7.,H0)-.10;th*=mix(1.,.10+.95*smoothstep(.43,.60,v),fa*.92);fo*=mix(1.,.35+.65*smoothstep(.40,.60,v),fa*.8);}}}
 th*=vE;fo*=vE;float vF=max(vE,.42);
 float d0=dt(p,Q,.043),d1=dt(p+3.,I,.131),d2=dt(p,QQ,.40),gf=0.,ub=gl_FrontFacing?0.:1.,gx1=clamp((stormG(p,uT)-1.)*2.4,0.,1.),gw=max(gx1,bg*.85*smoothstep(150.,60.,t)*smoothstep(.50,.80,vE)),ri=0.;
 if(fm>.05){vec2 fx=dFdx(pf),fy=dFdy(pf);float L=max(length(fx),length(fy));if(L<6.){float g=smoothstep(.05,.35,fm);gf=g;
  // the front of the great wave: whole white only where the lip is torn, below it long rills that thin out down the smooth glass
  if(gw>.01){vec2 w1=pf+vec2((nz(pf*vec2(.05,.016))-.5)*7.,0.),k1=vec2(.115,.0085),k2=vec2(.34,.021);float a1=textureGrad(uDt,w1*k1,fx*k1,fy*k1).r,a2=textureGrad(uDt,w1*k2+.37,fx*k2,fy*k2).r,a3=textureGrad(uDt,pf*.27,fx*.27,fy*.27).r,D=1.-smoothstep(.0,.95,dn+.55*(a1-.5)+.75*(1.-smoothstep(.15,.95,kb+1.1*(a1-.5)+.5*(a2-.5)))+(1.-gx1)*(.16+.5*(nz(pf*vec2(.09,.05))-.5)));
   float tp=smoothstep(.46-.10*gx1,.86-.14*gx1,D+.55*(a3-.5)+.35*(a2-.5))*(.72+.28*smoothstep(.3,.6,a3)),lo=1.-.80*smoothstep(.25,1.,dn);
   float rl=smoothstep(.085,.012,abs(a1-.5))*(.35+.65*smoothstep(.32,.58,a2))+.75*smoothstep(.050,.008,abs(a2-.52))*smoothstep(.38,.60,a1);
   // seen from below, the thrown lip is the roof of the barrel: water with the light in it and threads drawn round its curve, white only along its torn edge
   if(ub>.5){tp*=.65;lo=.95;rl=max(rl,.8*smoothstep(.07,.01,abs(a2-.45)));}
   ri=smoothstep(.25,.9,fm)*max(tp,min(rl,1.)*.72*lo*(.55+.9*a3));
   // the water of the lip in its fall: a sheet that tears into strands, white where it is torn, dark glass between them, open towards its rim
   if(max(cu,ch)>.01&&ub<.5){vec4 A=SA[0];vec2 pe=vec2(-A.y,A.x),ps=vec2(dot(p,pe),dot(p,A.xy)-.72*A.w/A.z*uT),sx=vec2(dot(gx,pe),dot(gx,A.xy)),gm=mix(gy0,gy,.2),sy=vec2(dot(gm,pe),dot(gm,A.xy)),q1=vec2(.105,.0095),q2=vec2(.31,.022),q3=vec2(.92,.055);ps.x+=(nz(ps*vec2(.05,.03))-.5)*2.2;   // in the axes of the wave itself: the strands run straight down, however the water is torn
    float b1=textureGrad(uDt,ps*q1,sx*q1,sy*q1).r,b2=textureGrad(uDt,ps*q2+.37,sx*q2,sy*q2).r,b3=textureGrad(uDt,ps*q3+.61,sx*q3,sy*q3).r,fa=smoothstep(.42,.76,uT-uSh.z),w=(b1-.5)*.85+(b2-.5)*.75+(b3-.5)*.55,x=clamp(cx,0.,1.);float st=smoothstep(-.16,.30,w+.24*smoothstep(.30,.0,x)+.26*smoothstep(.35,.9,x)+.30*smoothstep(.55,.12,abs(dot(n,rd)))-.02);cw=w;cr1=st*(.50+.70*b3);ri=mix(ri,max(cr1,ri*.42*(1.-fa)),cu);
    float ra=abs(dot(n,rd));if(w<mix(.16,-.6,smoothstep(.0,.42,ra))*cu-(1.-cu)*.7)discard;
    // it falls apart: from its rim upwards the sheet thins into single strands, the sky stands in the gaps
    float ho=w+.55*(nz(ps*vec2(.16,.035)+.7)-.5);float th_=.16+.16*smoothstep(.1,.6,x)+.60*smoothstep(31.,46.,t);if(ho<mix(-.75,th_,fa*smoothstep(-.05,.30,x)*smoothstep(1.0,.86,cx))*cu-(1.-cu)*.9||ho<mix(-.9,.42,ch))discard;ri=max(ri,cu*fa*smoothstep(th_+.12,th_,ho)*.75);}}{float w=(nz(pf*.021)-.5)*9.;pf.x+=w;}   // the rills wind
  d0=mix(d0,textureGrad(uDt,pf*.043,fx*.043,fy*.043).r,g);d1=mix(d1,textureGrad(uDt,pf*vec2(.131,.045)+.3,fx*vec2(.131,.045),fy*vec2(.131,.045)).r,g);d2=mix(d2,textureGrad(uDt,pf*vec2(.31,.085)+.6,fx*vec2(.31,.085),fy*vec2(.31,.085)).r,g);}}   // on the front the white water tumbles down the face
 float ns=smoothstep(86.6,89.,uT)*max(smoothstep(210.,70.,t)*(1.-gx1),smoothstep(80.,35.,t)*(1.-smoothstep(91.7,93.,uT)))*(1.-cu);   // under the storm the foam close by lies in shade: soft rims, and never as white as in the sun
 float la=d0*.42+d1*.36+d2*.22,wd=dt(p,mat2(.030,.0,.0,.0085)*mat2(.53,.85,-.85,.53),1.);
 float sq=uSqA.x>0.?squall(vP.xz):0.;   // the gust tears the caps open and draws their foam out
 float base=.17*sq*uSqA.w+.26*vF*smoothstep(-3.,4.*vF,vP.y+uSea)+.15,fq=min(max(fo,base),.80),f=smoothstep(1.02-.80*fq-.10*ns,1.22-.62*fq+.26*ns,la+.10);f=max(f,smoothstep(.62,.90,wd)*smoothstep(.40,.66,d1*.6+d2*.4)*.6*vF);
 // long thin lines the wind draws the foam into
 {mat2 W=mat2(.53,.85,-.85,.53);vec2 w=W*p,wx=W*gx,wy=W*gy;w.x+=2.6*(nz(p*.011)-.5)*4.;float px=max(length(wx),length(wy)),l1=textureGrad(uDt,w*vec2(.062,.0052),wx*vec2(.062,.0052),wy*vec2(.062,.0052)).r,l2=textureGrad(uDt,w*vec2(.19,.013)+.4,wx*vec2(.19,.013),wy*vec2(.19,.013)).r;
  float li=max(smoothstep(.13,.02,abs(l1-.5))*.8*smoothstep(5.,1.2,px),smoothstep(.10,.02,abs(l2-.52))*.6*smoothstep(1.4,.3,px))*smoothstep(.36,.62,wd*.5+d0*.5)*(.45+.9*d1);f=max(f,li*mix(.36,.60,smoothstep(8.,60.,t))*max(vE,sq*.42)*smoothstep(.15,.8,n.y));}
 float wh=smoothstep(.40,.90,th+1.1*(d0-.5)*(1.-.6*th)+.7*(d1-.5)+.35*(d2-.5));{float la2=d1*.55+d2*.45+.11*gw,th2=1.-smoothstep(.02,.16,abs(d1*.5+d0*.5-.5)),so=smoothstep(.80,1.05,th)*(.45+.25*gw)*smoothstep(260.,60.,t);f=max(f*(1.-.85*gw*gf),wh*(1.-gw*gf)*max(max(smoothstep(.40-.12*ns,.66+.26*ns,la2),th2*.55*smoothstep(.25,.5,d2)),so)*mix(1.,.62+.3*gw,smoothstep(70.,380.,t)));}
 f=max(f,yo*.95);   // foam runs down its back in threads and lies torn along its top
 if(gw*gf>.01)f=max(f*(1.-cu),gw*ri*(1.-.40*ns));
 // close before the lens the white shows what it is made of: a net with holes, drawn out by the speed
 {float nr=smoothstep(55.,18.,t);if(nr>0.&&f>.02){vec2 W=normalize(uWay+vec2(1e-4)),k=vec2(.50,.11),k3=vec2(1.7,.30);mat2 R=mat2(-W.y,W.x,W.x,W.y);vec2 w=R*p,wx=R*dFdx(p),wy=R*dFdy(p);w.x+=(nz(p*.22)-.5)*.8;float h4=textureGrad(uDt,p*1.1,1.1*dFdx(p),1.1*dFdy(p)).r,h1=textureGrad(uDt,w*k,wx*k,wy*k).r,h2=textureGrad(uDt,w*k3,wx*k3,wy*k3).r;f*=mix(1.,(.12+.88*smoothstep(.34-.10*ns,.70+.20*ns,h1*.50+h2*.28+h4*.22+.10*(f-.5)))*(.62+.76*h4),nr);}}
 // water
 vec3 v=-rd;float nv=max(.03,dot(m,v)),va=clamp((a.w-dot(a.xy,a.xy))*.012+(b.w-dot(b.xy,b.xy))*.012+(c.w-dot(c.xy,c.xy))*.006,0.,.2),F=.022+.95*pow(1.-nv,5.)/(1.+11.*sqrt(va)+.8);vec3 r=reflect(rd,m);r.y=abs(r.y)+.02;r=normalize(r);vec3 sk=skyc(r);
 float H=vP.y+uSea,cr=smoothstep(-1.,6.,H),st=clamp(1.-n.y,0.,1.);
 vec3 body=uDeep*(1.+fu)*mix(.55,1.15,smoothstep(-6.,4.,H))*(1.+.9*(a.z*.3+b.z*.2)*.5);
 // thin crests let the light of the sky behind them through
 float tb_=.40*b.z+.30*a.z,thin=smoothstep(mix(.8,4.,gx1),mix(5.5,34.,gx1),H+.48*b.z/(1.+.5*abs(b.z)))*smoothstep(-.05,.45,dot(n.xz,v.xz)+.15)*(.35+.65*smoothstep(.03,.30,st));thin*=mix(.30,1.,smoothstep(12.,45.,t))*mix(1.,(.56+.34*tb_/(1.+abs(tb_))-.16*(d1-.5)-.16*(d0-.5)-.12*(d2-.5)),1.-.80*gx1)*(1.-.32*gx1);   // close by one looks down into deep water, not through the crest
 body+=uTeal*thin*.90*(1.+1.1*fu)+uGlow*uGl*thin*.10;
 F*=smoothstep(-.02,.35,n.y);   // where the surface folds over itself no sky is seen in it
 F+=.42*pow(1.-clamp(dot(n,v),0.,1.),3.)*smoothstep(60.,20.,t)*(1.-gx1);   // the back of a wave close by, seen along its surface, turns into the light of the sky before it ends
 F=clamp(F,0.,1.);F/=1.+uBq.w*smoothstep(160.,60.,t)*(.95-.55*(d2-.5)-.55*(d1-.5))*F;   // storm water close by is too rough to be a mirror: its slopes stay dark water, broken by every small wave
 vec3 co=mix(body,sk,F);
 // a stroke of lightning: its light runs over every slope that faces it, in a broken lane towards the place where it stands
 if(uGl>.01){vec3 Lg=normalize(vec3(uGx,.16,1.));float sp=max(0.,dot(r,Lg));co+=uGlow*uGl*(.75*pow(sp,38.)+.16*pow(sp,5.))*smoothstep(8.,60.,t)*(.4+1.2*smoothstep(.35,.7,c.z*.25+.5))*exp(-t/420.);}
 co*=mix(vec3(1.),vec3(.50,.55,.60),sq);
 // the white water is a rough body of its own: its lumps have a lit and a shaded side
 float bu=(dt(p+vec2(.9,1.3),I,.131)-d1)*.9+(dt(p+vec2(.30,.42),QQ,.40)-d2)*.55,old_=clamp(1.2-th*1.6,0.,1.);
 float lz=.62+.38*clamp(dot(m,normalize(vec3(.25,.80,.45))),0.,1.)+.16*(d2-.5)-.62*bu*(1.-.75*gf)+gf*((d0-.5)*.55+(d1-.5)*.30);vec3 fc=uFoam*lz*mix(.80,1.,cr)*(1.-.44*ns)*(1.+.35*uGl*max(0.,dot(m,normalize(vec3(uGx,.35,1.)))));vec3 mi=mix(body*1.3,uTeal*1.05+uFoam*.12,.55);mi*=mix(1.,.42+.75*smoothstep(-.35,.35,cw)+.25*smoothstep(-.2,.6,n.y),cu);
 co=mix(co,mi,clamp(max(fo,th)*.75,0.,.65)*(1.-f));co=mix(co,fc*mix(1.,.86,old_),clamp(f,0.,.96));
 {float l=max(co.r,max(co.g,co.b)),k=.56,e1=.27+.05*uGl;if(l>k)co*=(k+e1*(1.-exp(-(l-k)/e1)))/l;}   // white water under a black cloud: never full white, so that its lumps stay visible
 co*=1.-.52*hw*(1.-.6*cu);
 float dm=0.,hz=1.-exp(-pow(t/uFog,1.25));vec3 hc=mix(uLo,uHi,smoothstep(.0,.35,rd.y))*1.0;
 {vec2 M=vP.xz;float g=smoothstep(.36,.64,.72*nz(M*vec2(.0024,.0015)+uT*vec2(-.027,.042))+.28*nz(M*vec2(.0080,.0045)+uT*vec2(-.09,.12)));dm=min((1.-exp(-pow(t/112.,1.75)))*(.22+.78*g)*1.05,.62)*uMi.w;dm=max(dm,.13*uMi.w*smoothstep(1.5,7.,t));}   // what the striking drops leave over the sea: mist in wide swaths
 co=mix(co,hc,hz*.97);float ml=0.;if(uMl.y>0.){float e_=rd.x/max(rd.z,.15)-uMl.x;ml=uMl.y*(.35+.65*exp(-e_*e_*1.1));}co=mix(co,mix(uMi.rgb,vec3(.86,.90,1.)*.8,min(1.,ml*.9)),dm);o=vec4(max(co,0.)*al,al);}`;
// spray: what the wind tears off a crest while it topples, and what the falling lip throws up where it strikes. Every puff belongs to one place of one crest and one moment, and flies on its own from there
// instance: train, crest from the nearest one, place along the crest, number of the puff
const VS_STSPR=`#version 300 es
precision highp float;layout(location=0)in vec2 aP;layout(location=1)in vec4 aI;uniform mat4 uFl;uniform vec3 uPos;uniform vec2 uFw;uniform float uF,uAsp,uT,uSea,uDs;out vec2 vU;out vec4 vA;out float vS;out float vT;
${G_STORMSEA}
vec4 h4(vec4 q){vec4 p=fract(q*vec4(.1031,.1030,.0973,.1099));p+=dot(p,p.wzxy+33.33);return fract((p.xxyz+p.yzzw)*p.zywx);}
void puff(vec3 x,float R,float ag,float L,float hx,float al){vec3 e=x-uPos;float t=length(e);if(t>420.||t<3.)return;
 vec3 z=transpose(mat3(uFl))*vec3(e.xy,-e.z);if(z.z>-1.)return;float cr=cos(6.28*hx),sr=sin(6.28*hx);vec2 o=vec2(aP.x*1.7,aP.y*.85)*R;o=vec2(o.x*cr-o.y*sr,o.x*sr+o.y*cr);z.xy+=o;
 float f=ag/L;vA=vec4(smoothstep(0.,.10,f)*pow(1.-f,1.4)*al*smoothstep(420.,260.,t),hx*7.+aI.w*.37,ag,.5+.5*o.y/R);vT=t;vS=9.;if(aI.x>2.5&&t<90.){vec3 w=mat3(uFl)*z;w=uPos+vec3(w.xy,-w.z);vS=(w.y+uSea-stormH(w.xz,uT*30.))/(.55*R);}gl_Position=vec4(z.x*uF/uAsp,z.y*uF,(-z.z)*1.00002-.6,-z.z);}
void crest(){int i=int(aI.x);vec4 a=SA[i],b=SB[i];vec2 c=uPos.xz+uFw*62.,pe=vec2(-a.y,a.x);float S=aI.x*1.7,j=floor((a.z*dot(c,a.xy)-a.w*uT)/6.283185)+aI.y,si=floor(dot(c,pe)/uDs)+aI.z;
 vec4 h=h4(vec4(j+7.,si,aI.w,aI.x)+400.),g=h4(vec4(si,aI.w,j,aI.x)+911.);float L=1.0+1.1*h.x,ag=fract(uT/L+h.y)*L,tb=uT-ag,s=(si+h.z)*uDs,u=(6.283185*j+a.w*tb)/a.z;u-=sW(s,u,S)/a.z;vec2 p=a.xy*u+pe*s;float E=stormE(p);if(E<.05)return;
 float r,y=b.z*u-b.w*tb+sV(s,u,S),k=sB(y,r)*E*stormZ(p,tb,s,u,i);if(h.w>k*1.15)return;float A=b.x*E*1.37*(i==0?stormG(p,tb):1.),bu=0.;for(int m=0;m<3;m++)if(m!=i){vec4 q=SA[m];float w=dot(p,q.xy);bu=max(bu,smoothstep(.72,.97,cos(q.z*w-q.w*tb+sW(p.y*q.x-p.x*q.y,w,float(m)*1.7)))*min(1.,SB[m].x/2.4));}
 float up=max(step(.40,r)*step(g.x,.62),step(g.x,bu));   // bu: here the crest runs into another one, and the water bursts upwards
vec3 x=stormD(p,tb,E,0.);
 // torn off the crest it flies ahead with the wind, low and long; thrown up by the lip it climbs steeply and falls back
 float q=sqrt(A/5.);x+=vec3(p.x,-uSea,p.y)+up*vec3(a.x,0.,a.y)*A*1.5*r*(1.-bu)-up*(1.-bu)*vec3(0.,.55*A,0.);vec2 w=a.xy*(a.w/a.z)*mix(1.,.72,up)+a.xy*mix(4.+7.*g.y,2.*g.y,up)*q+pe*(g.z-.5)*mix(2.,7.,up)*q;float v=mix(.8+2.6*g.w,4.5+7.*g.w*g.w+2.*g.y,up)*q*(1.+.45*bu);
 x+=vec3(w.x,v,w.y)*ag+vec3(a.x*2.2,-4.6,a.y*2.2)*ag*ag;
 float R=(.45+.95*g.y*g.y+(1.0+.8*g.z)*ag)*mix(.45,1.,q)*(1.+.2*bu);R=min(R,.45+.020*length(x-uPos));/* near the lens no single puff may grow so large that one sees its outline */puff(x,R,ag,L,h.x,mix(.40,.56,up)*smoothstep(.12,.42,k)*smoothstep(8.,45.,length(x-uPos)));}
void main(){gl_Position=vec4(9.,9.,9.,1.);vA=vec4(0.);vU=aP;vT=0.;if(aI.x<2.5){crest();return;}
 // the great wave as it falls: a veil torn back off its crest, drops that go down with the rim of the lip, and the splash where it strikes
 vec4 a=SA[0],b=SB[0];vec2 pe=vec2(-a.y,a.x);float cc=a.w/a.z;vec4 h=h4(vec4(aI.y+60.,aI.w,3.,7.)+311.),g=h4(vec4(aI.w,aI.y+60.,5.,1.)+733.);
 int kd=h.w<.42?0:h.w<.78?1:2;float L=(kd==0?1.5:kd==1?.75:1.15)*(.75+.5*h.x),ag=fract(uT/L+h.y)*L,tb=uT-ag,id=floor(uT/L+h.y);vec4 v=h4(vec4(id,aI.y+60.,aI.w,2.)+97.);
 vec2 c=uSh.xy+a.xy*cc*(tb-uSh.z);float s=c.y*a.x-c.x*a.y+aI.y+v.x*1.4,u=dot(c,a.xy);{float q=a.z*u-a.w*tb+sW(s,u,0.);u-=(mod(q+3.141593,6.283185)-3.141593)/a.z;}
 vec2 p=a.xy*u+pe*s;float r,k=sB(b.z*u-b.w*tb+sV(s,u,0.),r),gg=clamp((stormG(p,tb)-1.)*2.4,0.,1.),A=b.x*1.37*stormG(p,tb);k*=gg*stormZ(p,tb,s,u,0)*stormE(p);if(kd==0)k=max(k,.62*gg*stormE(p)*smoothstep(-.15,-.70,tb-uSh.z)*smoothstep(-.35,.45,sin(s*.31+tb*2.1)+.5*sin(s*.13-tb*1.3)));if(k<.12+.5*v.w)return;if(kd==2&&r<.45)return;
 float xo=kd==0?mix(-.12,.35,v.y):kd==1?mix(.25,.85,v.y):mix(.95,1.25,v.y);vec2 p1=p+a.xy*A*xo;vec3 x=stormD(p1,tb,stormE(p1),0.)+vec3(p1.x,-uSea,p1.y);
 vec3 w=kd==0?vec3(a.x*cc*(.30+.5*v.z),2.6+3.4*g.x*g.x,a.y*cc*(.30+.5*v.z)):kd==1?vec3(a.x*cc*(.92+.25*v.z),-1.+3.5*g.x,a.y*cc*(.92+.25*v.z)):vec3(a.x*cc*(.85+.3*v.z),4.+7.5*g.x*g.x,a.y*cc*(.85+.3*v.z));w.xz+=pe*(g.y-.5)*3.;
 x+=w*ag+vec3(0.,kd==0?-1.8:-4.4,0.)*ag*ag;float t=length(x-uPos);
 float fa=smoothstep(.40,.80,tb-uSh.z);if(kd==1&&g.w<.45){puff(x,.10+.14*g.z,ag,L,h.x,.95*smoothstep(4.,12.,t));return;}   // heavy drops
 puff(x,(kd==0?.45+1.1*g.z*g.z+1.7*ag:kd==1?.30+.75*g.z+1.1*ag:.45+.9*g.z+1.6*ag)*(1.+.70*fa*float(kd>0)),ag,L,h.x,(1.+.75*fa*float(kd>0))*(kd==0?.34+.40*smoothstep(-.15,-.70,tb-uSh.z):kd==1?.42:.46)*smoothstep(.12,.5,k)*smoothstep(5.,22.,t));}`;
const FS_STSPR=G_RSEA+`in float vS;/* height over the water: a cloud ends softly there, not in a straight cut */in vec2 vU;in vec4 vA;in float vT;layout(location=0)out vec4 o;uniform vec3 uFoam;uniform float uFog,uScn;uniform sampler2D uDep;uniform mat4 uFl;uniform float uF,uAsp;void main(){float l=dot(vU,vU);if(vA.x<.003||l>1.)discard;
 if(uScn>0.){ivec2 q=ivec2(gl_FragCoord.xy);float z=texelFetch(uDep,q,0).z*uScn;vec2 w=(gl_FragCoord.xy/vec2(textureSize(uDep,0))*2.-1.)*vec2(uAsp,1.)/uF;vec3 rd=normalize(mat3(uFl)*vec3(w,-1.));if(z>0.&&z<2e4*uScn&&z<vT&&uPos.y+rd.y*z>-uSea-14.)discard;}   // a ship before it

 vec2 w_=vU+vec2(vA.y*3.1,vA.y*1.7);float a=textureLod(uNoi,vec3(w_*.13,vA.y*.17+vA.z*.05),0.).r,b=textureLod(uNoi,vec3(w_*.45,vA.y*.41+vA.z*.09),0.).r,c1=textureLod(uNoi,vec3(w_*1.5,vA.y*.23+vA.z*.12),0.).r;
 // a soft cloud of fine water, thin at its edge, with the grain of its drops in it; never a torn sheet
 float d=smoothstep(.12,1.30,(1.-l)*(1.05+(a-.5)*2.2+(b-.5)*1.5)+(c1-.5)*.55*(1.-l))*(.62+.76*c1)*vA.x*smoothstep(1.,.55,l)*smoothstep(0.,1.,vS);if(d<.004)discard;
 vec3 c=uFoam*(.74+.24*vA.w+.30*(b-.5))*(1.+.4*uGl);float hz=1.-exp(-pow(vT/uFog,1.25));c=mix(c,uLo,hz*.97);d*=1.-.5*hz;o=vec4(c*d,d);}`;
const STORMSEA={SEA:3.3,A:2570,B:3046,
 // things that float in the storm: functions(o) called while the picture of the sea with its depth is bound, after the water: o = {n, q: view, x, look, uni, D}. They draw in the axes of the storm, colours as on the screen, times their cover
 THINGS:[],
 // 1: the mist of the striking drops lies on the water here, by its true distance; the rain's layer (68h_rain.js) leaves it off where this water stands (alpha of rt)
 MIST:1,
 mist(x,n,y){const R=typeof RAINX==='undefined'?null:RAINX,c=R?R.col(x).map(v=>v*.8):this.look(n).uLo;return[...c.slice(0,3),(R?R.amt(x):Math.pow(sstep(-72,2,x),1.4))*sstep(70,14,y)];},
 // smooth steps and the wave table in numbers, as in G_STORMSEA
 env(p){const R=this.uni.uSr;return(.15*sstep(R[0],R[1],p[1])+.85*sstep(R[2],R[3],p[1]))*BARREL.calm(p);},
 W:(s,u,o)=>1.2*sin(s*.0113+o+.003*u)+.5*sin(s*.0291+2.3*o-.005*u),V(s,u,o){return(o?0:this.uni.uSy)+1.9*sin(s*.0092+3.1*o+1+.0031*u)+1.0*sin(s*.0175+1.3*o-.004*u)+.35*sin(s*.047+2*o);},
 Z:(s,u,i)=>{const m=sqrt(STORMT[i].k*23.873);return sstep(-.95,.25,sin(s*.021*m+u*.013+2.1*i)+.7*sin(u*.031*m-s*.017+4*i)+.28*sin(s*.041*m-u*.027+i));},
 zone(p,t,s,u,i){const z=this.Z(s,u,i);if(i)return z;const h=this.uni.uSh,a=STORMT[0],c=a.w/a.k*(t-h[2]),x=p[0]-h[0]-a.d[0]*c,y=p[1]-h[1]-a.d[1]*c;return mix(z,clamp((this.great(p,t)-1)*2.4-.42,0,1),exp(-(x*x+y*y)/12000)*exp(-(((t-h[2])/2.8)**2)));},
 brk(y){const m=(a,b)=>((a%b)+b)%b,r=(m(y+PI/2,TAU)-PI)/1.45+.5;return[sstep(0,.22,r)*sstep(1,.72,r),r];},
 disp(p,t,E){const o=[0,0,0];if(E<.004)return o;const gg=clamp((this.great(p,t)-1)*2.4,0,1);for(let i=0;i<STORMN;i++){const a=STORMT[i],[dx,dz]=a.d,u=p[0]*dx+p[1]*dz,s=p[1]*dx-p[0]*dz,h=a.k*u-a.w*t+this.W(s,u,a.s),y=a.g*u-a.o*t+this.V(s,u,a.s),e=.5+.5*sin(y),Z=i<STORMB?this.zone(p,t,s,u,i):.6,A=a.A*E*(.62+.75*e*e)*(.84+.28*Z)*(i?1:this.great(p,t)),q=-a.Q*(1-.80*gg)*A*sin(h);o[0]+=dx*q;o[2]+=dz*q;o[1]+=A*cos(h)+.36*a.k*A*A*cos(2*h);
  if(i<STORMB){const[b,c]=this.brk(y),k=b*E*Z*sstep(0,.42,c)*sstep(1,.58,c);if(k>.003){const m=(((h+PI)%TAU+TAU)%TAU-PI)/a.k,g=i?0:gg,L=exp(-((m/(1.75*A+.3))**2)),x=(m-.16*A)/A,P=exp(-((x/(x<0?1.6:.50))**2)),D=exp(-(((x-.20)/.42)**2)),f=A*k*mix(mix(.35,1.05,c)*L,mix(.75,1.50,c)*P,g);o[0]+=dx*f;o[2]+=dz*f;o[1]+=A*k*mix(L*(.42-.75*c),.20*L-D*mix(.0,.75,sstep(.3,.85,c)),g);}}}o[1]-=BARREL.dip(p);return o;},
 great(p,t){const h=this.uni.uSh,a=STORMT[0],c=a.w/a.k*(t-h[2]),x=p[0]-h[0]-a.d[0]*c,z=p[1]-h[1]-a.d[1]*c;const al=x*a.d[0]+z*a.d[1],cr=z*a.d[0]-x*a.d[1];return 1+h[3]*exp(-al*al/1500-cr*cr/1900)*exp(-(((t-h[2])/2.6)**2));},
 // the place at rest of the water that is now at x, z
 rest(x,z,n){const t=n/30,E=this.env([x,z]);let q=[x,z];for(let i=0;i<6;i++){const d=this.disp(q,t,E);q=[mix(q[0],x-d[0],.8),mix(q[1],z-d[2],.8)];}return q;},
 height(x,z,n){if(BARREL.q)BARREL.q[2]=BARREL.lie(n);this.way();return this.disp(this.rest(x,z,n),n/30,this.env([x,z]))[1];},
 // slope of the water there: [dy/dx, dy/dz], read over the width d
 slope(x,z,n,d=.6){return[(this.height(x+d,z,n)-this.height(x-d,z,n))/(2*d),(this.height(x,z+d,n)-this.height(x,z-d,n))/(2*d)];},
 // white water there, 0..1: what pours down a breaking front and what lies on the water behind it
 foam(x,z,n){this.way();BARREL.q[2]=BARREL.lie(n);const t=n/30,E=this.env([x,z]),q=this.rest(x,z,n);let o=0;
  for(let i=0;i<STORMB;i++){const a=STORMT[i],[dx,dz]=a.d,u=q[0]*dx+q[1]*dz,s=q[1]*dx-q[0]*dz,h=a.k*u-a.w*t+this.W(s,u,a.s),y=a.g*u-a.o*t+this.V(s,u,a.s),be=((-h%TAU)+TAU)%TAU,ag=be/a.w,Z=this.zone(q,t,s,u,i),[k0,r0]=this.brk(y).map((v,j)=>j?v:v*Z),k1=this.brk(y+a.o*ag)[0]*Z,re=a.A*1.37*mix(.1,i?2.7:4.6,r0),w=clamp(a.A/3.4,.5,1);o=max(o,w*max(k0*sstep(re+.8,re*.45-.3,(TAU-be)/a.k),k1*exp(-ag/(2.2+2.6*w))));}return o*E;},
 // a point of the world D (the ships' own sea, 1 unit = 2 m there) in the axes of the storm, a direction of it, and how many units of the storm one of its units is
 D(){if(this.d)return this.d;this.way();const n=2700,q=this.raw(n),F=journeyFlight(this.P.j),w=F.w[n-F.a],S=[1,1,-1],R=v=>{const c=[0,1,2].map(i=>V.dot(v,[w[i*4],w[i*4+1],w[i*4+2]]));return[0,1,2].map(j=>S[j]*(c[0]*q.m[j]+c[1]*q.m[4+j]+c[2]*q.m[8+j]));},o=[w[12],w[13],w[14]];return this.d={k:q.k,dir:R,p:p=>V.add(q.pos,V.mul(R(V.sub(p,o)),q.k))};},
 // the camera of picture n in the axes of the storm, without the rise and fall over the waves
 raw(n){const T=JT(),P=this.P||=LINKS.find(l=>l.front),N=LINKS[P.j+1],y=n-T.cut[N.j];if(y<-N.hold/2-2.5)return VEILS.rain.see(n-T.cut[P.j],P);
  const q=VEILS.rain.see(y,N),g=VEILS.rain.join(P,N),m=[0,1,2].flatMap(i=>[...g.tu([0,1,2].map(c=>q.m[i*4+c]*g.S[c])).map((v,c)=>v*g.S[c]),0]);return{...q,m:[...m,0,0,0,1],pos:g.to(q.pos),k:q.k*g.s};},
 // her way through it, and how high she must be over it at every picture
 way(){if(this.R)return;const a=this.A-6,b=this.B+14,P=[];for(let n=a;n<=b;n++)P.push(this.raw(n).pos);const at=n=>P[clamp(n-a,0,P.length-1)];this.R=[];this.P0=P;
  this.uni={uSr:[at(2590)[2],at(2680)[2],at(2690)[2],at(2790)[2]],uSh:[0,0,0,0],uSy:0};
  // the great wave: a place on a crest of the longest train that travels with it, ahead of her and to the left. It is chosen by what the eye sees: from its rise to its bursting it stands well inside the picture, its front towards her, and is past her side when it is down. T is the second at which it is highest; uSy sets the moment at which it topples
  {let b=null;const w=STORMT[0],cc=w.w/w.k,T=2809/30,see=[2796,2804,2812,2820,2826,2830,2834].map(n=>{const q=this.raw(n),l=Math.hypot(q.m[8],q.m[10]);return{n,x:q.pos[0],z:q.pos[2],f:[-q.m[8]/l,q.m[10]/l],F:q.F};}),
    ph=(c,t)=>{const U=c[0]*w.d[0]+c[1]*w.d[1],S=c[1]*w.d[0]-c[0]*w.d[1];return[w.k*U-w.w*t+this.W(S,U,w.s),w.g*U-w.o*t+this.V(S,U,w.s)];},o=see[1];
   for(let a=-8;a<=36;a+=2)for(let d=80;d<=140;d+=2){const A=rad(a),c=[o.x+d*(o.f[0]*cos(A)-o.f[1]*sin(A)),o.z+d*(o.f[1]*cos(A)+o.f[0]*sin(A))];let m=0;
    for(const q of see){const s=cc*(q.n-o.n)/30,p=[c[0]+w.d[0]*s,c[1]+w.d[1]*s],e=[p[0]-q.x,p[1]-q.z],D=Math.hypot(...e),u=max(.5,e[0]*q.f[0]+e[1]*q.f[1]),X=(e[1]*q.f[0]-e[0]*q.f[1])/u*q.F/ASP,late=q.n>2818;
     m+=Math.abs(sin(ph(p,q.n/30)[0]/2))*(late?5:2)+max(0,X-.60)*4+max(0,.36-X)*(late?3:1.2)+(late?max(0,38-D)*.10+(1+(e[0]*w.d[0]+e[1]*w.d[1])/D)*.7:0);}
    if(!b||m<b.m){const s=cc*(T-o.n/30),p=[c[0]+w.d[0]*s,c[1]+w.d[1]*s];b={m,c:p,t:T,a,d,y:ph(p,T)[1]};}}
   this.G=b;this.uni.uSh=[...b.c,-99,0];/* the great wave is a body of its own now: 68gb_barrel.js */this.uni.uSy=PI/2-1.45*.22-b.y;}BARREL.set(at);this.ed=[at(2630)[2],at(2712)[2]];
  const h=P.map((p,i)=>{const n=a+i,q=P[min(i+3,P.length-1)],o=P[max(i-3,0)],L=Math.hypot(q[0]-o[0],q[2]-o[2])||1,f=[(q[0]-o[0])/L,(q[2]-o[2])/L];let m=-1e9;for(const u of[-1,2,4.5,7,10])for(const v of[-3,-1.5,0,1.5,3])m=max(m,this.height(p[0]+f[0]*u+f[1]*v,p[2]+f[1]*u-f[0]*v,n));return m;});
  // the highest water within a few pictures, then drawn smooth: she swings over the crests and sinks into the troughs, and keeps her distance
  const top=h.map((_,i)=>max(...h.slice(max(0,i-4),i+5))),W=9,ga=i=>exp(-.5*(i/3.8)**2);this.R=top.map((_,i)=>{let s=0,w=0;for(let j=-W;j<=W;j++){const g=ga(j);s+=g*top[clamp(i+j,0,top.length-1)];w+=g;}return s/w;});this.h0=h;this.a0=a;},
 rise(n){this.way();const i=clamp(n-this.a0,0,this.R.length-1.001),k=floor(i);return BARREL.rise(n,mix(this.R[k],this.R[k+1],i-k));},
 // EYE: a camera from outside, n => {m, pos, F} in the axes of the storm or null; pos as in raw(), but with its whole height
 EYE:null,
 view(n){const e=this.EYE&&this.EYE(n);if(e)return e;const q=this.raw(n);return{...q,pos:[q.pos[0],q.pos[1]+this.rise(n),q.pos[2]]};},
 spray(U){if(!this.S){const I=[];[[0,2,0,14],[1,3,0,11],[2,4,0,7]].forEach(([i,J,,K])=>{for(let j=-J;j<=J;j++)for(let s=-75;s<=75;s++)for(let k=0;k<K;k++)I.push(i,j,s,k);});for(let s=-26;s<=26;s++)for(let k=0;k<30;k++)I.push(3,s,0,k);this.S=new Mesh([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1],[2],null,I,[4]);}
  gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);(this.sp||=new Prog('stormspray',FS_STSPR,VS_STSPR)).use({...U,uDs:2});this.S.draw();gl.disable(gl.BLEND);gl.depthMask(true);},
 on(n){return n>this.A&&n<this.B;},
 // the gusts before the rain (G_SQUALL): they come towards her out of the storm, and are lost in it when it rains
 squall(n){return{uSqA:[sstep(2572,2606,n)*(1-sstep(2712,2764,n)),n/30,mix(-290,-470,sstep(2585,2700,n)),.55+.45*sstep(2600,2690,n)]};},
 // for the seas of the worlds J and M in the one flight (uJy): 2 = the storm sea covers them, they need not be shaded
 over(){return JX&&this.on(JX.n)?2:1;},
 mesh(){if(this.M)return this.M;const v=[],ix=[],C=480,R=[0];for(let r=.25;r<1.2;r*=1.25)R.push(r);for(let r=1.2;r<1400;r*=1.0195)R.push(r);R.push(2200,5000,3e4);const a=u=>PI*(.36*u+.64*u*u*u);for(const r of R)for(let i=0;i<=C;i++)v.push(a(i/C*2-1),r);for(let j=0;j<R.length-1;j++)for(let i=0;i<C;i++){const k=j*(C+1)+i;ix.push(k,k+1,k+C+2,k,k+C+2,k+C+1);}return this.M=new Mesh(v,[2],ix);},
 // [picture, haze at the water line, haze above, deep water, light through the crests, foam, reach of the sight]
 LOOK:[[2570,[.60,.68,.75],[.30,.37,.47],[.035,.115,.190],[.09,.26,.32],[.80,.85,.88],620],[2700,[.44,.49,.54],[.25,.30,.37],[.032,.085,.125],[.12,.27,.30],[.82,.87,.90],600],[2764,[.34,.38,.43],[.20,.24,.30],[.030,.066,.084],[.15,.31,.31],[.80,.86,.90],560],[2880,[.32,.35,.41],[.20,.23,.30],[.030,.060,.088],[.15,.28,.31],[.78,.83,.90],600],[3050,[.32,.35,.41],[.20,.23,.30],[.030,.060,.088],[.15,.28,.31],[.78,.83,.90],760]],
 look(n){const L=this.LOOK;let i=0;while(i<L.length-2&&L[i+1][0]<n)i++;const a=L[i],b=L[i+1],t=sstep(a[0],b[0],n),m=k=>V.mix(a[k],b[k],t);return{uLo:m(1),uHi:m(2),uDeep:m(3),uTeal:m(4),uFoam:m(5),uFog:mix(a[6],b[6],t)};},
 draw(J){const n=J.n;if(!this.on(n))return null;this.way();BARREL.q[2]=BARREL.lie(n);BARREL.q[3]=sstep(2700,2738,n);this.uni.uBr=BARREL.stage(n);/* the sea sinks under the great wave only as this one rises: before, one would look through on to the sea of the other world */RAINSEA.wv||=seaTile(256,60,4.5,5);RAINSEA.dt||=detailTile(512);const q=this.view(n),o=this.view(n-1),x=n-JT().cut[this.P.j],b=FRONT.best(x),g=min(1,b[1]),rt=this.rt||=new RT(W,H,1,{depth:1,ms:2}),p=this.p||=new Prog('stormsea',FS_STSEA,VS_STSEA),f=[-q.m[8],0,q.m[10]],l=Math.hypot(f[0],f[2])||1,D=LEGS[J.leg].k==='D';
  rt.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  p.use({...this.uni,...this.look(n),uNoi:cloudTile(),uFl:q.m,uPos:q.pos,uFw:[f[0]/l,f[2]/l],uF:q.F,uAsp:ASP,uT:n/30,uSea:this.SEA,uMi:this.mist(x,n,q.pos[1]+this.SEA),uMl:typeof RAINX==='undefined'?[0,0]:RAINX.light(x).slice(0,2),uCe:this.rest(q.pos[0],q.pos[2],n),uGlow:[.84,.90,1],uGl:.75*g,uGx:g>.01?b[0]/Math.hypot(1,b[0]):0,uWv:RAINSEA.wv,uDt:RAINSEA.dt,uDep:POST.dep||POST.env.tex[1],uScn:D?q.k:0,...this.squall(n),uWay:[(q.pos[0]-o.pos[0])*.24,(q.pos[2]-o.pos[2])*.24],uEdA:this.ed});this.mesh().draw();for(const th of this.THINGS)th({n,q,x,look:this.look(n),uni:this.uni,D});this.spray({...this.uni,...this.look(n),uNoi:cloudTile(),uFl:q.m,uPos:q.pos,uFw:[f[0]/l,f[2]/l],uF:q.F,uAsp:ASP,uT:n/30,uSea:this.SEA,uGl:.75*g,uGx:0,uGlow:[1,1,1],uDep:POST.dep||POST.env.tex[1],uScn:D?q.k:0});rt.resolve();gl.disable(gl.DEPTH_TEST);return{tex:rt.tex,dull:.92};}
};
