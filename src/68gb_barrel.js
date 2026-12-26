// ---------- the great breaker of the storm: a long wave rolls over along her way, she shoots into its hollow, races through under the falling roof and breaks out through the lip that closes before her ----------
// It lies in the axes of the storm sea (68g_storm_sea.js), its crest along her own way (STORMSEA.raw), the wave to her left, the lip thrown over her to the right. Along the crest places are counted in the pictures at which she passes them (sg).
// Its section is one line from its back over the crest to the rim of the lip, and from there back along the inside: roof, hollow face, trough (20 points, SEC): a swell with a steep front, the lip thrown, the closed roll, the roll pressed shut.
// The body stands still, its water runs: up the hollow face, over, and down with the lip. Sea and body meet under water.
const BARREL={A:2716,B:2880,IN:[2762,2772],OUT:[2836,2844],N:43,SD:1,FALL:2839,/* the place of the curtain of water before the way out */
 SEC:[
  [[-75,-1.6],[-55,1.5],[-34,5.2],[-19,8.7],[-11,10.2],[-8,10.9],[-6.6,10.9],[-5.8,10.6],[-5.2,10.1],[-5.0,9.5],[-5.0,8.6],[-5.2,7.2],[-5.6,5.6],[-5.9,4.2],[-5.4,2.3],[-3.6,.3],[0,-.8],[8,-1.0],[14,-1.5],[21,-4.4]],
  [[-75,-1.6],[-56,2.2],[-35,6.6],[-17,10.7],[-7.5,12.1],[-1.5,12.8],[3.2,12.2],[6.4,10.7],[8.0,8.5],[6.9,9.0],[4.2,10.4],[0,10.8],[-4.2,9.5],[-7.2,6.4],[-7.6,2.7],[-5,0],[0,-1],[8,-1.0],[14,-1.5],[21,-4.4]],
  [[-75,-1.6],[-56,2.2],[-34,6.8],[-15,11.0],[-4,12.4],[3.2,12.1],[8.4,9.1],[10.8,4.6],[11.6,-1.6],[10.9,.2],[10.3,4.3],[7.5,8.3],[2.5,10.6],[-3,10.0],[-7,6.6],[-7.7,2.6],[-4.6,-.5],[4,-1.1],[13.5,-1.4],[22,-4.6]],
  [[-75,-1.6],[-48,.8],[-31,4.4],[-19,8.4],[-11.5,10.6],[-7.6,10.5],[-4.9,8.4],[-3.5,4.4],[-2.6,-1.6],[-3.4,.2],[-4.2,4.0],[-5.6,7.6],[-7.9,9.0],[-10.4,8.2],[-12,5.4],[-11.6,2.0],[-9,-.6],[-3,-1.2],[11,-1.3],[21,-4.4]]],
 // the middle line for the sea around it: G_STORMSEA, barAt
 set(at){const z0=at(2716)[2],d=16.5,P=[];for(let n=2700;n<=2960;n++)P.push(at(n));this.bx=new Float32Array(24);this.bg=new Float32Array(24);for(let i=0;i<24;i++){const z=z0+i*d;let j=0;while(j<P.length-2&&P[j+1][2]<z)j++;const a=P[j],b=P[j+1],t=clamp((z-a[2])/max(b[2]-a[2],.01));this.bx[i]=mix(a[0],b[0],t);this.bg[i]=2700+j+t;}
  this.q=[z0,d,1,0];STORMSEA.uni.uBx=this.bx;STORMSEA.uni.uBq=this.q;this.cv=new Float32Array(this.N*2);for(let i=0;i<this.N;i++){const p=at(this.A+i*4+2-4);this.cv.set([p[0],p[2]],i*2);}},
 spot(p){const[z0,d]=this.q,x=clamp((p[1]-z0)/d,0,22.999),i=floor(x),a=this.bx[i],b=this.bx[i+1];return[(p[0]-mix(a,b,x-i))/Math.hypot(1,(b-a)/d),x*d];},
 zone:z=>sstep(20,95,z)*sstep(375,325,z),
 calm(p){if(!this.q)return 1;const[x,z]=this.spot(p);return 1-.9*this.zone(z)*sstep(-105,-55,x)*sstep(75,28,x);},
 dip(p){if(!this.q)return 0;const[x,z]=this.spot(p);return 3.4*sstep(88,116,z)*sstep(345,318,z)*sstep(-66,-46,x)*sstep(20,11,x);},
 // 0..1: how far she is under the roof
 in(n){return sstep(...this.IN,n)*(1-sstep(...this.OUT,n));},
 // inside she keeps the middle of the hollow
 rise(n,r){const w=sstep(2738,2766,n)*(1-sstep(2838,2866,n));return mix(r,1.0,w);},
 mesh(){if(this.M)return this.M;const v=[],ix=[],S=760,U=230;for(let j=0;j<=S;j++)for(let i=0;i<=U;i++)v.push(j/S,i/U*19);for(let j=0;j<S;j++)for(let i=0;i<U;i++){const k=j*(U+1)+i;ix.push(k,k+1,k+U+2,k,k+U+2,k+U+1);}return this.M=new Mesh(v,[2],ix);},
 puffs(){if(this.P)return this.P;const I=[];const add=(k,n)=>{for(let i=0;i<n;i++)I.push(k,i,n,0);};add(2,150);add(3,2200);add(4,1700);add(6,7000);add(7,6000);return this.P=new Mesh([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1],[2],null,I,[4]);},
 draw({n,q,x,look,uni,D}){if(n<2655||n>2905)return;const fb=FRONT.best(x),fl=min(1,fb[1]),o=STORMSEA.view(n-1),way=[(q.pos[0]-o.pos[0])*.24,(q.pos[2]-o.pos[2])*.24],sec=this.sec||=new Float32Array(this.SEC.flat(2)),
  U={...uni,...look,uNoi:cloudTile(),uFl:q.m,uPos:q.pos,uF:q.F,uAsp:ASP,uT:n/30,uN:n,uSea:STORMSEA.SEA,uCv:this.cv,uSec:sec,uA:this.A,uGr:[sstep(2655,2722,n),sstep(2700,2744,n)],uIn:this.in(n),uSd:this.SD,uWay:way,uWv:RAINSEA.wv,uDt:RAINSEA.dt,uGl:.75*fl,uGx:fl>.01?fb[0]/Math.hypot(1,fb[0]):0,uGlow:[.84,.9,1],uDep:POST.dep||POST.env.tex[1],uScn:D?q.k:0};
  gl.disable(gl.CULL_FACE);// how far off the wave stands in every point, half as fine: the white water in the air ends there
  const back=gl.getParameter(gl.DRAW_FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT),w2=W>>1,h2=H>>1,dp=this.dp||=new RT(w2,h2,1,{depth:1,nearest:1}),vo=this.vo||=new RT(w2,h2,1);
  dp.bind([500,0,0,0]);(this.pd||=new Prog('barreldepth',FS_BARDEP,VS_BARREL)).use(U);this.mesh().draw();
  const V={...U,uBx:this.bx,uBg:this.bg,uBq:this.q,uDp:dp.tex[0],uFr:n%64};vo.bind([0,0,0,0]);gl.disable(gl.DEPTH_TEST);fsq(this.pv||=new Prog('barrelwhite',FS_BARVOL),V);
  gl.bindFramebuffer(gl.FRAMEBUFFER,back);gl.viewport(...vp);gl.enable(gl.DEPTH_TEST);
  (this.p||=new Prog('barrel',FS_BARREL,VS_BARREL)).use(U);this.mesh().draw();
  gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);if(n>2756&&n<this.FALL+1){this.F||=(()=>{const v=[],ix=[],X=60,Y=40;for(let j=0;j<=Y;j++)for(let i=0;i<=X;i++)v.push(i/X*2-1,j/Y);for(let j=0;j<Y;j++)for(let i=0;i<X;i++){const k=j*(X+1)+i;ix.push(k,k+1,k+X+2,k,k+X+2,k+X+1);}return new Mesh(v,[2],ix);})();(this.pf||=new Prog('barrelfall',FS_BARFALL,VS_BARFALL)).use({...U,uFall:this.FALL});for(let i=0;i<4;i++){this.pf.set('uLay',i);this.F.draw();}}
  gl.disable(gl.DEPTH_TEST);fsq(this.pc||=new Prog('barrelwhiteon',FS_BARON),{uV:vo.tex[0],uPx:[1/w2,1/h2]});gl.enable(gl.DEPTH_TEST);
  (this.pp||=new Prog('barrelspray',FS_BARPUFF,VS_BARPUFF)).use(U);this.puffs().draw();gl.disable(gl.BLEND);gl.depthMask(true);}
};
const G_BARREL=`uniform vec2 uCv[43],uSec[80],uGr;uniform float uA,uN;
vec2 cr(vec2 a,vec2 b,vec2 c,vec2 d,float t){return .5*(2.*b+(c-a)*t+(2.*a-5.*b+4.*c-d)*t*t+(3.*b-a-3.*c+d)*t*t*t);}
// her way at the place sg (counted in pictures): x, z
vec2 bWay(float g){float x=clamp((g-uA+2.)/4.,1.,40.999),i=floor(x);int k=int(i);return cr(uCv[k-1],uCv[k],uCv[k+1],uCv[min(k+2,42)],x-i);}
vec2 bSec(int s,float u){float i=min(floor(u),18.);int k=int(i),b=s*20;return cr(uSec[b+max(k-1,0)],uSec[b+k],uSec[b+k+1],uSec[b+min(k+2,19)],u-i);}
float n1(float x){float i=floor(x),f=x-i;vec2 h=fract(sin(vec2(i,i+1.)*12.9898)*43758.5453);return mix(h.x,h.y,f*f*(3.-2.*f));}
// how high it stands at a place, how far the lip has come over, how far it is pressed shut
vec3 bStage(float g){float h=(.16+.84*smoothstep(2742.,2769.,g))*smoothstep(2722.,2752.,g)*smoothstep(2874.,2846.,g)*uGr.x,j=(n1(g*.21)-.5)*5.+(n1(g*.77+9.)-.5)*2.;return vec3(h,smoothstep(2752.,2772.,g+j*.6+(uGr.y-1.)*20.)*uGr.y*smoothstep(2852.,2836.,g+j*.5),0.);}
vec3 bAt(float g,float u,float t){vec3 k=bStage(g);float q=k.y*2.;vec2 p=q<1.?mix(bSec(0,u),bSec(1,u),smoothstep(0.,1.,q)):mix(bSec(1,u),bSec(2,u),q-1.);if(k.z>0.)p=mix(p,bSec(3,u),k.z);
 float lp=smoothstep(5.,8.,u)*smoothstep(11.,8.6,u)*k.y,m=g*2.3;   // the lip: tongues, some ahead, some hanging back
 p.y+=lp*((n1(m*.31+t*.6)-.5)*2.6+(n1(m*1.1-t)-.5)*1.1)*(1.-k.y*.55);p.x+=lp*((n1(m*.23+4.)-.5)*2.2+(n1(m*.9+t*1.3)-.5)*.8);
 float in_=smoothstep(8.5,10.,u)*smoothstep(17.5,15.5,u),ou=smoothstep(1.,2.5,u)*smoothstep(7.,5.,u);
 p+=in_*vec2(.42*sin(m*.21+u*.9+t*1.1)+.20*sin(m*.63-u*1.7+t*2.),.36*sin(m*.17-u*1.1-t*1.3)+.16*sin(m*.71+u*2.1));p.y+=ou*(.55*sin(m*.11+u*1.3+t)+.35*sin(m*.29-u*2.3+t*1.4));
 p.y+=smoothstep(15.,17.,u)*(.22*sin(m*.33+u*3.1+t*2.)+.14*sin(m*.9-u*4.+t*3.1));
 p.y=mix(min(p.y,-.3)-2.4,p.y,k.x);
 p*=1.+(.50*smoothstep(2806.,2766.,g)+.30*smoothstep(2822.,2840.,g))*vec2(1.,1.)*step(.0,p.y)*smoothstep(-.5,5.,p.y);   // at its mouth it stands highest, further in it draws close about her
 vec2 c=bWay(g),d=normalize(bWay(g+1.5)-bWay(g-1.5));return vec3(c.x+d.y*p.x,p.y-uSea,c.y-d.x*p.x);}
// metres along the section, from the back
const float BL[20]=float[20](0.,27.,46.,62.,72.,80.,86.,91.,98.,100.,104.,109.,115.,120.,125.,129.,133.,142.,149.,157.);
float bArc(float u){int k=int(min(floor(u),18.));return mix(BL[k],BL[k+1],u-float(k));}
`;
const VS_BARREL=`#version 300 es
precision highp float;layout(location=0)in vec2 aG;uniform mat4 uFl;uniform vec3 uPos;uniform float uF,uAsp,uT,uSea;uniform sampler2D uWv,uDt;out vec3 vP,vN,vK;out vec3 vM,vS,vC;
${G_BARREL}
void main(){float g=mix(uA,uA+164.,aG.x),u=aG.y,e=.35,f=.10;vec3 a=bAt(g,u,uT),b=bAt(g+e,u,uT)-bAt(g-e,u,uT),c=bAt(g,min(u+f,19.),uT)-bAt(g,max(u-f,0.),uT);vN=cross(b,c);{float lp=smoothstep(6.,8.,u)*smoothstep(11.,9.,u),in_=smoothstep(8.4,9.4,u)*smoothstep(16.5,15.,u);vec2 m=vec2(g*2.3+uT*3.,bArc(u)+(uT-92.9)*mix(-9.,9.,in_));float h1=textureLod(uWv,m*vec2(.045,.022),1.).z,h2=textureLod(uWv,m*vec2(.13,.07)+.3,2.).z;a+=normalize(vN)*(h1*mix(.16,.09,in_)+h2*mix(.10,.05,in_)+lp*(textureLod(uDt,m*vec2(.030,.012),4.).r-.5)*.8)*smoothstep(.1,.5,bStage(g).x);}vS=normalize(b);vC=normalize(c);vP=a;vK=bStage(g);vM=vec3(g*2.3,bArc(u),u);
 vec3 v=a-uPos;v=transpose(mat3(uFl))*vec3(v.xy,-v.z);float w=-v.z;gl_Position=vec4(v.x*uF/uAsp,v.y*uF,w*1.00002-.6,w);}`;
const FS_BARREL=G_RSEA+G_BARREL+`in vec3 vP,vN,vK,vM,vS,vC;layout(location=0)out vec4 o;uniform sampler2D uWv,uDt,uDep;uniform vec3 uFoam;uniform vec2 uWay;uniform vec4 uMi;uniform float uFog,uIn,uScn,uSd;const mat2 Q=mat2(.8,.6,-.6,.8);
vec2 gx,gy,wx,wy;float dt(vec2 p,vec2 s){return textureGrad(uDt,p*s,gx*s,gy*s).r;}vec4 wv(vec2 p,vec2 s){return textureGrad(uWv,p*s,gx*s,gy*s);}
vec4 ww(vec2 p,mat2 m,float s){return textureGrad(uWv,m*p*s,m*wx*s,m*wy*s);}float dw(vec2 p,mat2 m,float s){return textureGrad(uDt,m*p*s,m*wx*s,m*wy*s).r;}
// metres of water behind a place of the sheet, from the rim (u 8.5) into the wave
float thick(float u,float ins){float d=ins>.5?u-8.5:8.5-u;return .10+.42*d+.55*d*d+smoothstep(2.6,5.2,d)*26.;}
void main(){vec3 e=vP-uPos;float t=length(e);vec3 rd=e/t;if(uScn>0.){float z=texelFetch(uDep,ivec2(gl_FragCoord.xy),0).z*uScn;if(z>0.&&z<2e4*uScn&&z<t*1.02&&uPos.y+rd.y*z>-uSea-14.)discard;}
 float u=vM.z,g=vM.x/2.3,ins=smoothstep(8.4,8.6,u),h=vP.y+uSea,tr=ins*smoothstep(14.4,16.2,u);vec3 n=normalize(vN);if(dot(n,rd)>0.)n=-n;
 if(ins<.5&&u>4.6&&dot(vN,rd)*uSd>0.&&uIn>.02)discard;
 // two grains: one that runs with the water of the wave (up the face and over), one that lies on the sea all round it, the very same as there
 float tt=uT-92.9;vec2 p=vec2(vM.x+tt*3.,vM.y+tt*mix(-11.,11.,ins)*mix(.35,1.,smoothstep(17.,14.,u))),P=vP.xz;
 gx=dFdx(p);gy=dFdy(p);gx.x=dFdx(vM.x);gy.x=dFdy(vM.x);wx=dFdx(P);wy=dFdy(P);wy+=uWay*(dot(wy,uWay)<0.?-1.:1.);
 {vec3 W=vec3(uWay.x,0.,uWay.y),D=W-rd*(dot(W,n)/(min(dot(rd,n),-.06)));vec2 gk=vec2(dot(D,vS),dot(D,vC));gk*=min(1.,.9/max(length(gk),1e-4));gy+=gk*(dot(gy,gk)<0.?-1.:1.);}
 p.x+=(nz(p*.021)-.5)*9.+(nz(p*.09+3.)-.5)*1.6;p.y+=(nz(p.yx*.05+.7)-.5)*3.;
 float flat_=max(tr,(1.-ins)*smoothstep(.55,.85,n.y))*mix(1.,.0,vK.y*(1.-ins)*smoothstep(4.,6.,u)),near=smoothstep(60.,10.,t);
 // slopes
 vec4 a=ww(P+uT*vec2(-1.1,-2.3),Q,.0135),b=ww(P+uT*vec2(.9,-1.7),Q*Q,.047),c=ww(P+uT*vec2(-.5,-1.1),mat2(1.),.163),d=ww(P+uT*vec2(-.7,-1.5),Q,.47);
 vec2 sw=(a.xy*Q)*.13+(b.xy*(Q*Q))*.12+c.xy*.085+(d.xy*Q)*.085*near;vec3 mw=normalize(n+vec3(-sw.x,0.,-sw.y)*.9);
 vec4 w1=wv(p,vec2(.050,.019)),w2=wv(p.xy+7.,vec2(.17,.075)),w3=wv(p+3.,vec2(.55,.27)),w4=wv(p+11.,vec2(1.7,.95));vec3 ta=normalize(vS),tb=normalize(vC);
 vec2 sl=w1.xy*vec2(.10,.05)+w2.xy*vec2(.085,.055)+w3.xy*vec2(.065,.05)+w4.xy*.060*near;if(near>.01){vec4 w5=wv(p+19.,vec2(4.3,1.5)),w6=wv(p+23.,vec2(2.2,.30));sl+=(w5.xy*vec2(.055,.030)+w6.xy*vec2(.085,.02))*smoothstep(26.,5.,t);}vec3 m=normalize(mix(normalize(n-ta*sl.x-tb*sl.y),mw,flat_));
 float gr=mix(w1.z*.35+w2.z*.30+w3.z*.18,a.z*.3+b.z*.2+c.z*.15,flat_);
 float nv=max(.03,dot(m,-rd)),fr=.022+.95*pow(1.-nv,5.);vec3 r=reflect(rd,m);
 // the water itself: sky light that comes through the sheet dies on its way (red first), what is scattered in it glows green
 float k1=dt(p,vec2(.052,.0125)),k2=dt(p+5.,vec2(.190,.045)),k3=dt(p+9.,vec2(.62,.17)),st=(k1-.5)*1.1+(k2-.5)*.9+(k3-.5)*.55+(dt(p+13.,vec2(1.9,.34))-.5)*.55*near;float T=thick(u,ins)*max(.25,1.+.8*clamp(gr,-.7,.9)-1.1*st);vec3 sg=vec3(.40,.125,.165),thr=exp(-sg*T),sky=mix(uHi,uLo,.35)*1.25+vec3(.07,.10,.09);sky*=1.+uGl*.8;
 float open_=mix(1.,smoothstep(.05,.7,vK.y),ins)*vK.x;vec3 body=uDeep*mix(.55,1.15,smoothstep(-6.,4.,h))*(1.+.5*gr);
 vec3 glow=sky*thr*vec3(.80,1.05,1.)+vec3(.030,.165,.145)*(1.-exp(-.45*T))*exp(-.050*T)*(1.1+.7*gr+.9*st)*(1.+uGl*.7);vec3 col=mix(body,body*.35+glow,smoothstep(16.,3.,T)*vK.x);col+=vec3(.010,.050,.050)*ins*vK.y*(1.+1.2*st)*(1.-tr);
 if(ins<.5){float thin=smoothstep(3.5,11.,h)*(.35+.65*smoothstep(.03,.30,1.-n.y));col+=uTeal*thin*(.32+.30*gr)*vK.x;}
 // what it mirrors
 vec3 rs=r;rs.y=abs(rs.y)+.02;rs=normalize(rs);vec3 env=skyc(rs);
 if(ins>.5){vec2 ax=normalize(bWay(uN+34.)-bWay(uN+4.));vec3 Ax=normalize(vec3(ax.x,.05,ax.y)),ri=normalize(vec3(ax.y,.25,-ax.x));float to=max(0.,dot(r,Ax)),q=vK.y*smoothstep(2752.,2768.,g);
  vec3 roof=mix(vec3(.030,.095,.105),vec3(.13,.33,.30),smoothstep(-.25,.75,r.y+.55*dot(r,ri)));vec3 tun=roof*(1.+uGl*.6)+(uLo*1.1+.12)*(pow(to,7.)*.40+pow(to,60.)*1.0);env=mix(env,tun,q*(1.-tr*.35));}
 float va=clamp((a.w-dot(a.xy,a.xy))*.012+(b.w-dot(b.xy,b.xy))*.012+(c.w-dot(c.xy,c.xy))*.006,0.,.2),F=clamp(mix(fr+.04*ins,.022+.95*pow(1.-nv,5.)/(1.8+11.*sqrt(va))+.42*pow(1.-clamp(dot(n,-rd),0.,1.),3.)*smoothstep(60.,20.,t),flat_),0.,1.);col=mix(col,env,F);
 if(uGl>.01){vec3 Lg=normalize(vec3(uGx,.16,1.));float sp=max(0.,dot(r,Lg));col+=uGlow*uGl*(.75*pow(sp,38.)+.16*pow(sp,5.))*smoothstep(8.,60.,t)*(1.-ins*vK.y*.8)*exp(-t/420.);}
 // fine glints of the furrows
 col+=(uLo*.6+vec3(.25,.33,.33))*pow(max(0.,dot(m,normalize(-rd+vec3(0.,.9,0.)))),90.)*.35*near*(1.-tr);
 // white water: one net of bubbles, its holes grow as it ages; amount fq from what happens at the place
 float lo1=nz(p*vec2(.020,.011)+.3),lo2=nz(p*vec2(.07,.030)+.9),wa=nz(P*.013+uT*.01),wb=nz(P*.05+.4);
 float A1=dt(p,vec2(.052,.0165)),A2=dt(p+5.,vec2(.160,.058)),A3=dt(p+9.,vec2(.52,.21)),B1=dw(P,Q,.043),B2=dw(P+3.,mat2(1.),.131),B3=dw(P,Q*Q,.40),l1=mix(A1,B1,flat_),l2=mix(A2,B2,flat_),l3=mix(A3,B3,flat_),la=l1*.42+l2*.36+l3*.22;
 float spill=vK.x*smoothstep(.12,.45,vK.x)*(1.-smoothstep(.25,.9,vK.y)),rim=vK.y,cl=.8*(lo1-.5)+.5*(lo2-.5),fq;
 if(ins<.5)fq=.20+.30*smoothstep(1.,9.,h)+(wa-.5)*1.1+.5*(wb-.5)+.30*smoothstep(3.,5.5,u)*(.4+lo1)+rim*smoothstep(4.6,8.3,u)*(.55+cl)+spill*smoothstep(3.6,6.6,u)*(.75+cl);
 else fq=mix(.10+.55*smoothstep(.50,.72,lo1)*(.4+.6*lo2)+rim*smoothstep(10.6,8.7,u)*(.75+.8*cl)+smoothstep(12.6,14.8,u)*(.22+cl*.5)+spill*smoothstep(13.5,9.5,u)*(.80+cl),.26+.9*(wa-.5)+.5*(wb-.5)+rim*smoothstep(15.7,17.2,u)*.75+spill*.25-.5*(1.-smoothstep(.35,.85,vK.y)),tr);
 fq=clamp(fq,0.,.92);float f=smoothstep(1.02-.80*fq,1.20-.62*fq,la+.10);
 {float e1=dt(p+17.,vec2(1.55,.75)),e2=dt(p+29.,vec2(4.1,2.3)),k=smoothstep(34.,7.,t);f*=mix(1.,(.18+.82*smoothstep(.28,.62,e1*.62+e2*.38+.25*(fq-.4)))*(.68+.64*e2),k);}
 // the torn sheet: near its rim only strands hold together
 {float ou=smoothstep(2828.,2842.,g),cu=vK.y*max(smoothstep(mix(7.1,5.6,ou),8.4,u)*(1.-ins),ins*smoothstep(mix(9.9,11.8,ou),8.6,u)),gap=l1*.40+l2*.36+l3*.24;if(h>-1.&&gap<mix(-.2,.53,cu))discard;f=max(f,smoothstep(.10,.0,gap-mix(-.2,.53,cu))*.7*cu);}
 // bubbles under the surface: milky green round the white
 vec3 mi=mix(col*1.25,vec3(.17,.46,.43)*(.75+.5*smoothstep(0.,6.,h))+uFoam*.05,.55);col=mix(col,mi,smoothstep(.30,.95,fq+.5*(la-.5))*.55*(1.-f));
 float bu=(mix(dt(p+vec2(.35,.9),vec2(.160,.058)),dw(P+vec2(3.9,1.3),mat2(1.),.131),flat_)-l2)*1.0+(mix(dt(p+vec2(9.12,9.3),vec2(.52,.21)),dw(P+vec2(.30,.42),Q*Q,.40),flat_)-l3)*.75;
 float up=ins*(1.-tr)*vK.y,lz=.60+.40*clamp(dot(m,normalize(vec3(.25,.80,.45))),0.,1.)+.20*(l3-.5)-.80*bu;vec3 fc=uFoam*max(lz,.12)*(1.+.35*uGl);fc=mix(fc,uFoam*vec3(.62,.86,.84)*(.62-.7*bu+.35*(l3-.5)),up*.8+tr*vK.y*.45);
 col=mix(col,fc,clamp(f,0.,.96));
 {float l=max(col.r,max(col.g,col.b)),k=.58;if(l>k)col*=(k+.30*(1.-exp(-(l-k)/.30)))/l;}
 float hz=1.-exp(-pow(t/uFog,1.25));vec3 hc=mix(uLo,uHi,smoothstep(0.,.35,rd.y));float M=ins*vK.y*min(.90,1.-exp(-pow(t/105.,2.)));col=mix(col,mix(vec3(.10,.30,.31),vec3(.62,.76,.75),smoothstep(30.,130.,t)),M*uIn);col=mix(col,hc,hz*.97);
 float dm=min((1.-exp(-pow(t/112.,1.75)))*.60,.55)*uMi.w*(1.-uIn*.6);dm=max(dm,.13*uMi.w*smoothstep(1.5,7.,t)*(1.-uIn)*(1.-ins*vK.y*(1.-tr)));col=mix(col,uMi.rgb,dm);o=vec4(max(col,0.),1.);}`;
// how far off it stands
const FS_BARDEP=`in vec3 vP,vK,vM;uniform vec3 uPos;layout(location=0)out vec4 o;void main(){if(vK.y>.4&&abs(vM.z-8.5)<.45)discard;o=vec4(length(vP-uPos),0.,0.,1.);}`;
// the white water in the air as a body of its own: the ray goes through it step by step, every place knows how much spray lies between it and the sky. Where the lip strikes it bursts up in billows and runs outwards,
// along the shoulders the crest spills, off the crest the storm draws it back in veils
const FS_BARVOL=G_RSEA+G_BARREL+`in vec2 uv;layout(location=0)out vec4 o;uniform sampler2D uDp;uniform mat4 uFl;uniform float uF,uAsp,uFr,uIn,uFog;uniform vec2 uWay;uniform vec3 uFoam;uniform float uBx[24],uBg[24];uniform vec4 uBq;
vec2 loc(vec2 p){float x=clamp((p.y-uBq.x)/uBq.y,0.,22.999),i=floor(x),a=uBx[int(i)],b=uBx[int(i)+1];return vec2((p.x-mix(a,b,x-i))/sqrt(1.+pow((b-a)/uBq.y,2.)),mix(uBg[int(i)],uBg[int(i)+1],x-i));}
float N(vec3 q){return textureLod(uNoi,q,0.).r;}
float dens(vec3 x,bool fine){float h=x.y+uSea;if(h<-.8||h>24.)return 0.;vec2 q=loc(x.xz);float g=q.y;if(g<2724.||g>2878.)return 0.;vec3 k=bStage(g);if(k.x<.1)return 0.;float s=g*2.3,D=0.,w1=N(vec3(s*.021,uT*.11,.2)),w2=N(vec3(s*.075,uT*.31,.6));
 // the strike
 float a=smoothstep(.62,.95,k.y);if(a>0.){float dx=q.x-11.4,H=(2.2+9.5*w1*w1+5.*w2*w2)*a,W=5.5+7.*w2,e=1.-pow(max(dx,0.)/W,2.)-pow(max(-dx,0.)/1.7,2.)-pow(max(h,0.)/(H*mix(.45,1.,smoothstep(-1.5,2.,dx))),1.5);
  if(e>-.75){vec3 m=vec3(s*.052,(h-uT*5.2)*.050,(q.x-uT*4.2)*.050);float n=N(m),b=N(m*2.7+.31);n=n*.62+(1.-abs(2.*b-1.))*.38;if(fine)n+=(N(m*7.1+.7)-.5)*.30;D=max(D,smoothstep(.02,.75,e*.85+(n-.5)*2.1)*2.2);}}
 // the foot of the curtain at the way out
 {float dz=s-2839.*2.3,H=(1.6+3.4*N(vec3(q.x*.11,uT*.5,.4)))*smoothstep(2756.,2790.,uN),e=1.-dz*dz/(6.+14.*w2)-pow(max(h,0.)/max(H,.1),1.4)-pow((q.x-1.)/14.,4.);if(e>-.6){vec3 m=vec3(q.x*.070,(h-uT*5.)*.065,(s-uT*3.)*.065);float n=N(m)*.6+(1.-abs(2.*N(m*2.7+.4)-1.))*.4;if(fine)n+=(N(m*7.+.2)-.5)*.3;D=max(D,smoothstep(.05,.8,e*.8+(n-.5)*2.1)*.9);}}
 // the shoulders: the crest spills down its front
 float sp=smoothstep(.30,.62,k.x)*(1.-smoothstep(.10,.55,k.y));if(sp>0.){float top=mix(-2.7,11.,k.x)*mix(1.,1.25,smoothstep(2822.,2850.,g)),dy=h-top,dx=q.x+5.2;float e=1.-pow(max(dx,0.)/(.9+max(-dy,0.)*.50),2.)-pow(max(-dx,0.)/2.6,2.)-pow(max(dy,0.)/(.5+1.3*w2*w2),2.)-pow(max(-dy,0.)/(1.+4.2*k.x*w1),2.);
  if(e>-.8){vec3 m=vec3(s*.060,(h+uT*4.6)*.060,(q.x-uT*2.)*.060);float n=N(m)*.6+(1.-abs(2.*N(m*2.6+.2)-1.))*.4;if(fine)n+=(N(m*6.7+.4)-.5)*.32;D=max(D,smoothstep(.05,.8,e*.8+(n-.5)*2.2+(w1-.5)*2.2)*1.3*sp);}}
 // the veil the storm tears off the crest
 {float sc=1.+.5*smoothstep(2806.,2766.,g)+.3*smoothstep(2822.,2840.,g),cx=mix(-7.,3.,smoothstep(.2,1.,k.y)),top=mix(-2.7,mix(11.,12.6,k.y),k.x)*sc,dx=cx-q.x+2.,L=16.;if(dx>0.&&dx<L&&k.x>.4){float dy=h-top-.10*dx+.012*dx*dx,e=1.-abs(dy-.35)/(.55+.16*dx);if(e>0.){vec3 m=vec3((s+dx*.2)*.050,h*.055,(q.x+uT*11.)*.022);float n=N(m)*.55+N(m*3.1+.3)*.45;D=max(D,e*smoothstep(.50,.80,n+.12*w2)*.42*(1.-dx/L)*smoothstep(.4,.8,k.x));}}}
 return D*smoothstep(-.8,.15,h);}
void main(){vec2 c=uv*2.-1.;vec3 d=mat3(uFl)*vec3(c.x*uAsp/uF,c.y/uF,-1.);d=normalize(vec3(d.xy,-d.z));float hs=fract(52.9829189*fract(dot(gl_FragCoord.xy+uFr*5.588238,vec2(.06711056,.00583715)))),h2=fract(hs*7.13+.37),tm=min(texture(uDp,uv).x,190.);
 vec3 O=uPos+vec3(uWay.x,0.,uWay.y)*(h2-.5);float t=1.2,tr=1.;vec3 C=vec3(0.);if(d.y<0.)tm=min(tm,(O.y+uSea+.7)/-d.y);
 float s0=max(.30,t*.05);t+=s0*hs;for(int i=0;i<92;i++){float st=max(.30,t*.045);if(t>tm||tr<.02)break;vec3 x=O+d*t;float D=dens(x,t<70.)*smoothstep(2.,13.,t);
  if(D>.004){float sh=dens(x+vec3(-.2,1.,.25)*1.1,false)*1.6+dens(x+vec3(-.3,2.9,.8),false)*2.6,hh=x.y+uSea,li=.22+.78*exp(-sh*.80),pw=1.-.35*exp(-D*2.);vec3 k=uFoam*mix(vec3(.30,.38,.42),vec3(.90,.92,.94),li)*pw*(1.+.5*uGl)*mix(.82,1.,smoothstep(0.,4.,hh));float al=1.-exp(-D*st*.85);float hz=1.-exp(-pow(t/uFog,1.25));k=mix(k,mix(uLo,uHi,smoothstep(0.,.35,d.y)),hz*.9);C+=tr*al*k;tr*=1.-al;}
  t+=st;}
 o=vec4(C,1.-tr);}`;
const FS_BARON=`in vec2 uv;uniform sampler2D uV;uniform vec2 uPx;layout(location=0)out vec4 o;void main(){o=texture(uV,uv)*.28;for(int i=0;i<4;i++){float a=1.5708*float(i)+.4;o+=texture(uV,uv+vec2(cos(a),sin(a))*uPx*1.15)*.18;}if(o.a<.003)discard;}`;
// fine water in the air. aI.x 0: thrown up where the lip strikes, 1: torn off the crest, 2: mist that drifts in the roll, 3: drops that fall from the roof, 4: the burst when she breaks through the lip
const VS_BARPUFF=`#version 300 es
precision highp float;layout(location=0)in vec2 aP;layout(location=1)in vec4 aI;uniform mat4 uFl;uniform vec3 uPos;uniform vec2 uWay;uniform float uF,uAsp,uT,uSea;out vec2 vU;out vec4 vA;flat out float vD;
${G_BARREL}
vec4 h4(vec4 q){vec4 p=fract(q*vec4(.1031,.1030,.0973,.1099));p+=dot(p,p.wzxy+33.33);return fract((p.xxyz+p.yzzw)*p.zywx);}
void main(){gl_Position=vec4(9.,9.,9.,1.);vU=aP;vA=vec4(0.);vD=0.;int k=int(aI.x+.5);float i=aI.y;vec4 a=h4(vec4(i,i*.37+11.,aI.x*7.+3.,5.)),b=h4(vec4(i*1.7+91.,i,3.,aI.x*3.+1.)+77.);
 float L=(k==6?.75:k==7?1.15:k==0||k==5?.9:k==1?1.5:k==2?2.4:k==3?.7:.62)*(.7+.6*a.x),q=uT/L+a.y,id=floor(q),ag=fract(q)*L;if(k==4){L=.9+.5*a.x;ag=uT-(2836.5+4.5*a.y)/30.;if(ag<0.||ag>L)return;id=0.;}
 vec4 c=h4(vec4(id,i,aI.x+.5,8.)+13.),d=h4(vec4(i,id*1.3,2.,aI.x)+59.);float tb=uT-ag,g,al=0.,R=1.;vec3 x,v;
 if(k==4){g=2840.;vec2 w=bWay(2840.),f=normalize(bWay(2842.)-w);float an=6.28*c.x,r=.5+2.8*sqrt(c.y);vec3 rt=vec3(f.y,0.,-f.x);x=vec3(w.x,3.6-uSea+0.,w.y)+(rt*cos(an)+vec3(0.,1.,0.)*sin(an))*r;v=(rt*cos(an)+vec3(0.,1.,0.)*sin(an))*(3.+9.*d.x)+vec3(f.x,0.,f.y)*(30.+44.*d.y)+vec3(0.,2.,0.);
  R=(d.z<.75?.006+.020*d.w*d.w*d.w:.45+.8*d.w+2.4*ag);vD=d.z<.75?1.:0.;al=vD>.5?.75:.34;x+=v*ag+vec3(0.,-4.9,0.)*ag*ag;}
 else{g=uN+mix(k>5?-2.:-6.,k==2?70.:k>5?46.:95.,c.x*c.x);if(k==1)g=mix(2748.,2862.,c.x);if(k==0||k==3)g=max(g,2757.);if(k==5)g=mix(2834.,2860.,c.x);if(g>2864.||g<2744.)return;vec3 s=bStage(g);vec2 f=normalize(bWay(g+1.)-bWay(g-1.));vec3 rt=vec3(f.y,0.,-f.x),fw=vec3(f.x,0.,f.y);
  if(k==0){if(s.y<.62)return;x=bAt(g,8.6,tb)*vec3(1.,0.,1.)+vec3(0.,-uSea-.4,0.);float si=c.y<.55?1.:-1.;v=rt*si*(1.5+6.*d.x)*(si>0.?1.:.55)+vec3(0.,3.+7.*d.y*d.y,0.)*(si>0.?1.:.62)+fw*(d.z-.3)*5.;R=.35+.8*d.w+1.7*ag;al=.55*s.x;x+=v*ag-vec3(0.,4.9,0.)*ag*ag;}
  else if(k==6){if(s.y<.45)return;x=bAt(g,mix(7.6,8.7,c.y),tb);v=rt*(.5+3.5*d.x)+fw*(d.z-.5)*2.5+vec3(0.,-1.5-3.*d.y,0.);R=.007+.030*d.w*d.w*d.w;vD=1.;al=.8*s.y;x+=v*ag-vec3(0.,4.9,0.)*ag*ag;}
  else if(k==7){if(s.y<.7)return;float si=c.y<.72?1.:-.5;x=bAt(g,8.6,tb)*vec3(1.,0.,1.)+vec3(0.,-uSea,0.);v=rt*si*(1.+9.*d.x)+fw*(d.z-.4)*6.+vec3(0.,4.+11.*d.y*d.y,0.)*(si>0.?1.:.55);R=.008+.040*d.w*d.w*d.w;vD=1.;al=.85*s.y;x+=v*ag-vec3(0.,4.9,0.)*ag*ag;}
  else if(k==5){if(uN<2790.||s.x<.12)return;x=bAt(g,mix(3.5,8.6,c.y),tb);v=rt*(1.+7.*d.x)+vec3(0.,2.+8.*d.y*d.y,0.)+fw*(d.z-.3)*7.;R=.5+1.1*d.w+2.*ag;al=.60*min(1.,s.x*2.);x+=v*ag-vec3(0.,4.9,0.)*ag*ag;}
  else if(k==1){if(s.x<.3)return;x=bAt(g,mix(4.6,7.2,c.y),tb);v=-rt*(3.+7.*d.x)+vec3(0.,1.5+3.*d.y,0.);R=.4+.9*d.w+1.9*ag;al=.38*s.x*uGr.y;x+=v*ag-vec3(0.,1.6,0.)*ag*ag;}
  else if(k==2){if(s.y<.7)return;vec2 w=bWay(g);x=vec3(w.x,0.,w.y)+rt*mix(-5.5,8.5,c.y)*(1.-.8*s.z)+vec3(0.,mix(-.5,7.5,d.x)-uSea,0.);v=fw*(6.+10.*d.y);R=1.4+2.*d.w;al=.13;x+=v*ag;}
  else{if(s.y<.7)return;x=bAt(g,mix(9.6,13.2,c.y),tb);v=vec3(0.,-1.-3.*d.x,0.)+fw*(d.y-.2)*4.;R=.010+.028*d.w*d.w;vD=1.;al=.85;x+=v*ag-vec3(0.,4.9,0.)*ag*ag;}}
 vec3 e=x-uPos;float t=length(e);al*=smoothstep(vD>.5?1.4:2.2,vD>.5?4.5:9.,t);if(x.y<-uSea-1.2)return;
 mat3 T=transpose(mat3(uFl));vec3 z=T*vec3(e.xy,-e.z);if(z.z>-.4)return;float fd=ag/L;
 if(vD>.5){// a drop is a short thread: the way it seems to fly while the shutter is open
  vec3 rel=vec3(v.x,v.y-9.8*ag,v.z)/30.*.24-vec3(uWay.x,0.,uWay.y);rel=T*vec3(rel.xy,-rel.z);vec3 z2=z+rel;if(z2.z>-.3)return;vec2 A=z.xy/-z.z,B=z2.xy/-z2.z,D=B-A;float l=length(D),rr=max(R/-z.z,.0011);vec2 dir=l>1e-5?D/l:vec2(0.,1.),nr=vec2(-dir.y,dir.x);vec2 P=mix(A,B,aP.y*.5+.5)+dir*aP.y*rr+nr*aP.x*rr;al*=min(1.,2.2*rr/(rr+l*.35));gl_Position=vec4(P.x*uF/uAsp*-z.z,P.y*uF*-z.z,-z.z*1.00002-.6,-z.z);vA=vec4(al*smoothstep(1.,.75,fd),0.,0.,1.);return;}
 float cr_=cos(6.28*a.z),sr=sin(6.28*a.z);vec2 O=aP*vec2(1.35,.95)*R;z.xy+=vec2(O.x*cr_-O.y*sr,O.x*sr+O.y*cr_);
 vA=vec4(al*smoothstep(0.,.12,fd)*pow(1.-fd,1.3),a.w*7.,ag,.5+.5*aP.y);gl_Position=vec4(z.x*uF/uAsp,z.y*uF,-z.z*1.00002-.6,-z.z);}`;
const FS_BARPUFF=G_RSEA+`in vec2 vU;in vec4 vA;flat in float vD;layout(location=0)out vec4 o;uniform vec3 uFoam;uniform float uIn;void main(){float l=dot(vU,vU);if(vA.x<.003||l>1.)discard;if(vD>.5){float a=vA.x*smoothstep(1.,.1,l);o=vec4(mix(uFoam,vec3(.72,.94,.93),uIn*.6)*a,a);return;}
 vec2 w=vU+vec2(vA.y*3.1,vA.y*1.7);float a=textureLod(uNoi,vec3(w*.13,vA.y*.17+vA.z*.05),0.).r,b=textureLod(uNoi,vec3(w*.45,vA.y*.41+vA.z*.09),0.).r,c1=textureLod(uNoi,vec3(w*1.5,vA.y*.23+vA.z*.12),0.).r;
 float d=smoothstep(.12,1.30,(1.-l)*(1.05+(a-.5)*2.2+(b-.5)*1.5)+(c1-.5)*.55*(1.-l))*(.62+.76*c1)*vA.x*smoothstep(1.,.55,l);if(d<.004)discard;vec3 c=uFoam*(.74+.24*vA.w+.30*(b-.5));c=mix(c,c*vec3(.74,.98,.97),uIn*.7);o=vec4(c*d,d);}`;
// the curtain: at its end the lip pours down across the way out, a sheet of strands with the light of the open sky behind it
const VS_BARFALL=`#version 300 es
precision highp float;layout(location=0)in vec2 aG;uniform mat4 uFl;uniform vec3 uPos;uniform float uF,uAsp,uT,uSea,uFall,uLay;out vec3 vQ,vP;
${G_BARREL}
void main(){float fa_=uFall+1.2-uLay*.75;vec2 w=bWay(fa_),f=normalize(bWay(uFall+1.)-bWay(uFall-1.));float x=aG.x*17.+1.,y=mix(-2.5,18.,aG.y),b=1.4*sin(x*.31+1.+uLay*1.9)+.7*sin(x*.83)+.35*sin(y*.7+x*1.3-uT*9.);b+=(18.-y)*(18.-y)*-.006;
 vP=vec3(w.x+f.y*x+f.x*b,y-uSea,w.y-f.x*x+f.y*b);vQ=vec3(x,y,0.);vec3 v=vP-uPos;v=transpose(mat3(uFl))*vec3(v.xy,-v.z);float z=-v.z;gl_Position=vec4(v.x*uF/uAsp,v.y*uF,z*1.00002-.6,z);}`;
const FS_BARFALL=G_RSEA+`in vec3 vQ,vP;layout(location=0)out vec4 o;uniform sampler2D uDt;uniform vec3 uFoam;uniform float uIn,uLay;void main(){float t=length(vP-uPos);vec2 p=vec2(vQ.x+(nz(vec2(vQ.x*.05,vQ.y*.03)+uLay*.21)-.5)*2.+uLay*7.3,vQ.y+uT*(14.+uLay*1.3)+uLay*11.);
 vec2 gx=dFdx(p),gy=dFdy(p);gy.y+=(gy.y<0.?-1.:1.)*.45;float a=textureGrad(uDt,p*vec2(.030,.0045),gx*vec2(.030,.0045),gy*vec2(.030,.0045)).r,b=textureGrad(uDt,p*vec2(.115,.0125),gx*vec2(.115,.0125),gy*vec2(.115,.0125)).r,c=textureGrad(uDt,p*vec2(.44,.052),gx*vec2(.44,.052),gy*vec2(.44,.052)).r,d=textureGrad(uDt,p*vec2(1.45,.19),gx*vec2(1.45,.19),gy*vec2(1.45,.19)).r;
 float ed=length((vQ.xy-vec2(1.3,5.6))/vec2(12.,7.6))+.35*(b-.5)+.2*(c-.5),s=a*.26+b*.32+c*.26+d*.16-.16*smoothstep(.55,1.0,ed)*smoothstep(-.5,2.5,vQ.y),lo=smoothstep(3.5,-1.,vQ.y),al=smoothstep(.47,.66,s+.14*lo),wh=smoothstep(.50,.70,b*.28+c*.36+d*.36+.12*lo);
 vec3 k=mix(mix(vec3(.13,.42,.41),vec3(.58,.88,.82),smoothstep(.36,.62,b*.5+c*.5)),uFoam*(.86+.5*(d-.5)),wh);al=al*mix(.26,.62,wh)*(.55+.9*d);al*=smoothstep(1.12,.80,ed+.25*(1.-lo)-.1);al*=smoothstep(1.2,5.,t)*smoothstep(130.,85.,t);
 k=mix(k,vec3(.74,.90,.87),smoothstep(25.,120.,t)*.7);if(al<.004)discard;o=vec4(k*al,al);}`;
STORMSEA.THINGS.unshift(o=>BARREL.draw(o));
