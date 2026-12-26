// ---------- the great breaker of the storm: a long wave rolls over along her way, she shoots into its hollow, races through under the falling roof and breaks out through the lip that closes before her ----------
// It lies in the axes of the storm sea (68g_storm_sea.js), its crest along her own way (STORMSEA.raw), the wave to her left, the lip thrown over her to the right. Along the crest places are counted in the pictures at which she passes them (sg).
// Its section is one line from its back over the crest to the rim of the lip, and from there back along the inside: roof, hollow face, trough (20 points, SEC): a swell with a steep front, the lip thrown, the closed roll, the roll pressed shut.
// The body stands still, its water runs: up the hollow face, over, and down with the lip. Sea and body meet under water.
const BARREL={A:2738,B:2876,IN:[2762,2772],OUT:[2836,2844],N:35,SD:1,FALL:2839,/* the place of the curtain of water before the way out */
 SEC:[
  [[-75,-1.6],[-48,.5],[-30,4],[-18,7.9],[-11,10.2],[-8,10.9],[-6.6,10.9],[-5.8,10.6],[-5.2,10.1],[-5.0,9.5],[-5.0,8.6],[-5.2,7.2],[-5.6,5.6],[-5.9,4.2],[-5.4,2.3],[-3.6,.3],[0,-.8],[8,-1.0],[14,-1.5],[21,-4.4]],
  [[-75,-1.6],[-48,1],[-30,5],[-16,9.8],[-7.5,12.1],[-1.5,12.8],[3.2,12.2],[6.4,10.7],[8.0,8.5],[6.9,9.0],[4.2,10.4],[0,10.8],[-4.2,9.5],[-7.2,6.4],[-7.6,2.7],[-5,0],[0,-1],[8,-1.0],[14,-1.5],[21,-4.4]],
  [[-75,-1.6],[-48,1],[-29,5.2],[-14,10.2],[-4,12.4],[3.2,12.1],[8.4,9.1],[10.8,4.6],[11.6,-1.6],[10.9,.2],[10.3,4.3],[7.5,8.3],[2.5,10.6],[-3,10.0],[-7,6.6],[-7.7,2.6],[-4.6,-.5],[4,-1.1],[13.5,-1.4],[22,-4.6]],
  [[-75,-1.6],[-48,.8],[-31,4.4],[-19,8.4],[-11.5,10.6],[-7.6,10.5],[-4.9,8.4],[-3.5,4.4],[-2.6,-1.6],[-3.4,.2],[-4.2,4.0],[-5.6,7.6],[-7.9,9.0],[-10.4,8.2],[-12,5.4],[-11.6,2.0],[-9,-.6],[-3,-1.2],[11,-1.3],[21,-4.4]]],
 // the middle line for the sea around it: G_STORMSEA, barAt
 set(at){const z0=at(2716)[2],d=16.5,P=[];for(let n=2700;n<=2960;n++)P.push(at(n));this.bx=new Float32Array(24);for(let i=0;i<24;i++){const z=z0+i*d;let j=0;while(j<P.length-2&&P[j+1][2]<z)j++;const a=P[j],b=P[j+1],t=clamp((z-a[2])/max(b[2]-a[2],.01));this.bx[i]=mix(a[0],b[0],t);}
  this.q=[z0,d,1,0];STORMSEA.uni.uBx=this.bx;STORMSEA.uni.uBq=this.q;this.cv=new Float32Array(this.N*2);for(let i=0;i<this.N;i++){const p=at(this.A+i*4+2-4);this.cv.set([p[0],p[2]],i*2);}},
 spot(p){const[z0,d]=this.q,x=clamp((p[1]-z0)/d,0,22.999),i=floor(x),a=this.bx[i],b=this.bx[i+1];return[(p[0]-mix(a,b,x-i))/Math.hypot(1,(b-a)/d),x*d];},
 zone:z=>sstep(20,95,z)*sstep(375,325,z),
 calm(p){if(!this.q)return 1;const[x,z]=this.spot(p);return 1-.9*this.zone(z)*sstep(-105,-55,x)*sstep(75,28,x);},
 dip(p){if(!this.q)return 0;const[x,z]=this.spot(p);return 3.4*sstep(105,131,z)*sstep(345,318,z)*sstep(-66,-46,x)*sstep(20,11,x);},
 // 0..1: how far she is under the roof
 in(n){return sstep(...this.IN,n)*(1-sstep(...this.OUT,n));},
 // inside she keeps the middle of the hollow
 rise(n,r){const w=sstep(2738,2766,n)*(1-sstep(2838,2866,n));return mix(r,1.0,w);},
 mesh(){if(this.M)return this.M;const v=[],ix=[],S=560,U=190;for(let j=0;j<=S;j++)for(let i=0;i<=U;i++)v.push(j/S,i/U*19);for(let j=0;j<S;j++)for(let i=0;i<U;i++){const k=j*(U+1)+i;ix.push(k,k+1,k+U+2,k,k+U+2,k+U+1);}return this.M=new Mesh(v,[2],ix);},
 puffs(){if(this.P)return this.P;const I=[];const add=(k,n)=>{for(let i=0;i<n;i++)I.push(k,i,n,0);};add(0,1300);add(5,500);add(1,420);add(2,150);add(3,1500);add(4,1400);return this.P=new Mesh([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1],[2],null,I,[4]);},
 draw({n,q,look,uni,D}){if(n<2655||n>2905)return;const o=STORMSEA.view(n-1),way=[(q.pos[0]-o.pos[0])*.24,(q.pos[2]-o.pos[2])*.24],sec=this.sec||=new Float32Array(this.SEC.flat(2)),
  U={...uni,...look,uNoi:cloudTile(),uFl:q.m,uPos:q.pos,uF:q.F,uAsp:ASP,uT:n/30,uN:n,uSea:STORMSEA.SEA,uCv:this.cv,uSec:sec,uA:this.A,uGr:[sstep(2655,2722,n),sstep(2700,2744,n)],uIn:this.in(n),uSd:this.SD,uWay:way,uWv:RAINSEA.wv,uDt:RAINSEA.dt,uGl:0,uGx:0,uGlow:[.84,.9,1],uDep:POST.dep||POST.env.tex[1],uScn:D?q.k:0};
  gl.disable(gl.CULL_FACE);(this.p||=new Prog('barrel',FS_BARREL,VS_BARREL)).use(U);this.mesh().draw();
  gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);if(n>2756&&n<this.FALL+1){this.F||=(()=>{const v=[],ix=[],X=60,Y=40;for(let j=0;j<=Y;j++)for(let i=0;i<=X;i++)v.push(i/X*2-1,j/Y);for(let j=0;j<Y;j++)for(let i=0;i<X;i++){const k=j*(X+1)+i;ix.push(k,k+1,k+X+2,k,k+X+2,k+X+1);}return new Mesh(v,[2],ix);})();(this.pf||=new Prog('barrelfall',FS_BARFALL,VS_BARFALL)).use({...U,uFall:this.FALL});this.F.draw();}
  (this.pp||=new Prog('barrelspray',FS_BARPUFF,VS_BARPUFF)).use(U);this.puffs().draw();gl.disable(gl.BLEND);gl.depthMask(true);}
};
const G_BARREL=`uniform vec2 uCv[35],uSec[80],uGr;uniform float uA,uN;
vec2 cr(vec2 a,vec2 b,vec2 c,vec2 d,float t){return .5*(2.*b+(c-a)*t+(2.*a-5.*b+4.*c-d)*t*t+(3.*b-a-3.*c+d)*t*t*t);}
// her way at the place sg (counted in pictures): x, z
vec2 bWay(float g){float x=clamp((g-uA+2.)/4.,1.,32.999),i=floor(x);int k=int(i);return cr(uCv[k-1],uCv[k],uCv[k+1],uCv[min(k+2,34)],x-i);}
vec2 bSec(int s,float u){float i=min(floor(u),18.);int k=int(i),b=s*20;return cr(uSec[b+max(k-1,0)],uSec[b+k],uSec[b+k+1],uSec[b+min(k+2,19)],u-i);}
float n1(float x){float i=floor(x),f=x-i;vec2 h=fract(sin(vec2(i,i+1.)*12.9898)*43758.5453);return mix(h.x,h.y,f*f*(3.-2.*f));}
// how high it stands at a place, how far the lip has come over, how far it is pressed shut
vec3 bStage(float g){float h=smoothstep(2746.,2767.,g)*smoothstep(2872.,2846.,g)*uGr.x,j=(n1(g*.21)-.5)*5.+(n1(g*.77+9.)-.5)*2.;return vec3(h,smoothstep(2752.,2772.,g+j*.6+(uGr.y-1.)*20.)*uGr.y*smoothstep(2852.,2836.,g+j*.5),0.);}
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
precision highp float;layout(location=0)in vec2 aG;uniform mat4 uFl;uniform vec3 uPos;uniform float uF,uAsp,uT,uSea;out vec3 vP,vN,vK;out vec3 vM,vS,vC;
${G_BARREL}
void main(){float g=mix(uA,uA+138.,aG.x),u=aG.y,e=.35,f=.10;vec3 a=bAt(g,u,uT),b=bAt(g+e,u,uT)-bAt(g-e,u,uT),c=bAt(g,min(u+f,19.),uT)-bAt(g,max(u-f,0.),uT);vN=cross(b,c);vS=normalize(b);vC=normalize(c);vP=a;vK=bStage(g);vM=vec3(g*2.3,bArc(u),u);
 vec3 v=a-uPos;v=transpose(mat3(uFl))*vec3(v.xy,-v.z);float w=-v.z;gl_Position=vec4(v.x*uF/uAsp,v.y*uF,w*1.00002-.6,w);}`;
const FS_BARREL=G_RSEA+G_BARREL.replace('uniform float uA,uN;','uniform float uA,uN;')+`in vec3 vP,vN,vK,vM,vS,vC;layout(location=0)out vec4 o;uniform sampler2D uWv,uDt,uDep;uniform vec3 uFoam;uniform vec2 uWay;uniform vec4 uMi;uniform float uFog,uIn,uScn,uSd;
vec2 gx,gy;float dt(vec2 p,vec2 s){return textureGrad(uDt,p*s,gx*s,gy*s).r;}vec4 wv(vec2 p,vec2 s){return textureGrad(uWv,p*s,gx*s,gy*s);}
void main(){vec3 e=vP-uPos;float t=length(e);vec3 rd=e/t;if(uScn>0.){float z=texelFetch(uDep,ivec2(gl_FragCoord.xy),0).z*uScn;if(z>0.&&z<2e4*uScn&&z<t*1.02&&uPos.y+rd.y*z>-uSea-14.)discard;}
 float u=vM.z,ins=smoothstep(8.2,8.8,u),h=vP.y+uSea;vec3 n=normalize(vN);if(dot(n,rd)>0.)n=-n;
 // the water runs up the face and over (inside: against the count of the section), and a little along with the wave
 if(ins<.5&&u>4.6&&dot(vN,rd)*uSd>0.&&uIn>.02)discard;
 float tt=uT-92.9;vec2 p=vec2(vM.x+tt*3.,vM.y+tt*mix(-11.,11.,ins)*mix(.45,1.,smoothstep(17.8,14.,u)));   // counted from the middle of the scene: where the speeds differ, the grain must not be drawn out without end
 gx=dFdx(p);gy=dFdy(p);gx.x=dFdx(vM.x);gy.x=dFdy(vM.x);vec2 gk;{vec3 W=vec3(uWay.x,0.,uWay.y),D=W-rd*(dot(W,n)/(min(dot(rd,n),-.06)));gk=vec2(dot(D,vS),dot(D,vC));gk*=min(1.,2.2/max(length(gk),1e-4));}gy+=gk*(dot(gy,gk)<0.?-1.:1.);
 p.x+=(nz(p*.021)-.5)*9.+(nz(p*.09+3.)-.5)*1.6;
 float d0=dt(p,vec2(.0125,.0031)),d1=dt(p+3.,vec2(.041,.0085)),d2=dt(p+7.,vec2(.135,.026)),d3=dt(p,vec2(.47,.13)),l0=dt(p+11.,vec2(.006,.018)),l1=dt(p+5.,vec2(.017,.060)),c0=dt(p,vec2(.0105,.0105)),c1=dt(p,vec2(.036,.036)),c2=dt(p,vec2(.13,.13)),e1=dt(p+17.,vec2(.36,.62)),e2=dt(p+29.,vec2(.95,1.5));
 vec4 w1=wv(p,vec2(.045,.022)),w2=wv(p.yx,vec2(.10,.13)),w3=wv(p,vec2(.33,.20));
 // furrows of the water
 vec3 ta=normalize(vec3(-n.z,0.,n.x)+1e-4),tb=cross(n,ta);vec2 sl=w1.xy*.13+w2.yx*.13+w3.xy*.11+vec2(d2-.5,c2-.5)*.30;vec3 m=normalize(n-ta*sl.x-tb*sl.y);
 // how thin the water is here: the lip and the roof let the light through, the face stands before the whole wave
 float thin=smoothstep(14.2,9.2,u)*ins+(1.-ins)*smoothstep(5.2,7.6,u),nv=max(.02,dot(m,-rd)),fr=.03+.97*pow(1.-nv,5.);
 float lipn=smoothstep(3.4,.2,abs(u-8.5));
 float rib=.40*d0+.34*d1+.30*d2-.02;   // bright and dark strands
 float li=vK.y*(1.-smoothstep(.15,.8,vK.z));vec3 gl1=vec3(.10,.40,.40),gl2=vec3(.42,.80,.74),col;
 if(ins>.5){
  float deepIn=smoothstep(2756.,2772.,vM.x/2.3)*smoothstep(2852.,2838.,vM.x/2.3);
  col=mix(uDeep*.75,mix(uTeal*.50,gl1,.45),smoothstep(-1.,8.,h)*.70);
  col=mix(col,mix(gl1,gl2,smoothstep(.42,.72,rib+.25*(thin-.5))),thin*(.35+.65*smoothstep(.36,.60,rib)));
  
  // what it mirrors: the far mouth, ahead and bright, and the glowing roof
  vec3 r=reflect(rd,m);vec2 ax=normalize(bWay(uN+34.)-bWay(uN+4.));float to=max(0.,dot(r,normalize(vec3(ax.x,.06,ax.y))));
  vec3 en=mix(vec3(.05,.17,.19),mix(gl1,gl2,.35),smoothstep(-.1,.8,r.y));en+=mix(uLo,vec3(.80,.90,.92),.45)*(pow(to,5.)*.55+pow(to,34.)*.9);
  col=mix(col,en,clamp(fr*1.25+.10,0.,.85));
  col+=vec3(.75,.88,.90)*pow(max(0.,dot(r,normalize(vec3(ax.x,.18,ax.y)))),60.)*.5;
  // the floor of the trough lies in the green light of the roof
  float fl=smoothstep(14.8,16.2,u);vec3 ro=r;ro.y=abs(ro.y)+.02;vec3 oc=mix(uDeep*1.1+uTeal*.10,skyc(normalize(ro)),clamp(fr*.8+.03,0.,.8));col=mix(col,mix(oc,mix(uDeep*.8+gl1*.12,en*.70,clamp(fr+.10,0.,.8)),li),fl);
  col+=mix(gl1,gl2,.6)*(e1-.5)*(.20+.35*thin)*smoothstep(60.,8.,t);col+=vec3(.70,.90,.88)*smoothstep(.66,.86,e1*.55+e2*.45)*.30*smoothstep(45.,6.,t);
  col*=mix(1.,.80+.20*thin,deepIn);
 }else{
  vec3 r=reflect(rd,m);r.y=abs(r.y)+.02;col=mix(uDeep*mix(.7,1.25,smoothstep(0.,10.,h)),uTeal*.95,smoothstep(3.,11.,h)*(.30+.45*rib));col=mix(col,skyc(normalize(r)),clamp(fr*.8+.03,0.,.7));
  col=mix(col,mix(gl1,gl2,.15+.5*smoothstep(.4,.6,rib)),thin*.45);}
 // white water: threads drawn up the face, lines along the roll, the torn rim, the foot where the lip strikes
 float f=0.;
 {float big=nz(p*vec2(.021,.013)+.3),pt=smoothstep(.40,.66,big+.30*(nz(p*.07)-.5)),s1=d1*.40+d2*.34+d3*.26,s2=l1*.45+c2*.30+d3*.25,th=smoothstep(.53,.68,s1+.10*(big-.5))*(.25+.75*pt),ln=smoothstep(.54,.69,s2)*pt;
  if(ins>.5){float fl=smoothstep(14.6,16.,u);f=max(th*.62,ln*.55)*mix(.95,.55,thin)*(1.-fl);
   float pat=smoothstep(.47,.62,c0*.42+c1*.33+c2*.25)*(.25+.95*d3);f=max(f,fl*max(pat*.85,.6*ln)*mix(.45,1.,li));}
  else f=max(th*.80*smoothstep(1.,6.,h),smoothstep(.54,.70,d0*.30+d1*.28+c1*.22+c2*.20+.16*smoothstep(8.,13.,h))*(.35+.75*d3));
  float torn=smoothstep(5.2,8.,u)*(1.-ins)+ins*smoothstep(10.6,8.8,u);torn*=vK.y;f=max(f,smoothstep(1.02,.45,1.-torn+(.75-1.2*(d1*.5+d2*.3+d3*.2)))*.96);
  float foot=vK.y*(1.-vK.z)*(smoothstep(5.2,1.0,abs(u-17.35+1.0*0.)*3.)+smoothstep(2.6,-.6,h)*step(6.5,u)*step(u,10.5));f=max(f,clamp(foot,0.,1.)*(.55+.6*c1)*(.6+.6*d3));
  f=max(f,smoothstep(.2,1.,vK.z)*smoothstep(.36,.60,c1*.5+d2*.3+c0*.2)*.92);{float g_=e1*.5+e2*.5;f=clamp(f*(.55+.95*smoothstep(.30,.68,mix(d3,g_,smoothstep(40.,8.,t)*.7))),0.,1.);}}
 // the falling sheet is no wall: it tears into strands, the light stands in the gaps
 {float cu=vK.y*max(smoothstep(6.6,8.2,u)*(1.-ins),ins*smoothstep(10.6,9.0,u)),gap=d0*.42+d1*.34+d2*.24+.05*(d3-.5);cu*=mix(.55,1.,vK.z);float nr=smoothstep(9.,2.5,t)*max(cu,vK.z*step(u,15.));if((gap<mix(-.2,.485,cu)||gap<nr*.75)&&h>-1.)discard;}
 float bu=(dt(p+vec2(.5,.8),vec2(.46,.085))-d2)*1.2+(dt(p+vec2(.2,.3),vec2(1.2,.30))-d3)*.7;vec3 fc=uFoam*(.70+.22*clamp(m.y,-.3,1.)-.62*bu+.34*(e1-.5)*smoothstep(50.,10.,t))*mix(1.,.80,ins*(1.-vK.z));fc=mix(fc,fc*vec3(.78,1.,.98),ins*.7*(1.-vK.z));
 float near=smoothstep(9.,2.5,t);f*=mix(1.,.35+.65*d3,near);col=mix(col,fc,clamp(f,0.,.95));
 // the mist in the roll, lit from its mouth; outside the haze of the storm
 float hz=1.-exp(-pow(t/uFog,1.25));vec3 hc=mix(uLo,uHi,smoothstep(0.,.35,rd.y));float M=ins*(1.-smoothstep(.2,.9,vK.z))*min(.92,1.-exp(-pow(t/92.,1.9)));col=mix(col,mix(vec3(.10,.34,.35),vec3(.74,.90,.87),smoothstep(25.,120.,t)),M*uIn);col=mix(col,hc,hz*.97);
 float dm=min((1.-exp(-pow(t/112.,1.75)))*.60,.55)*uMi.w*(1.-uIn*.6);col=mix(col,uMi.rgb,dm);
 {float l=max(col.r,max(col.g,col.b)),k=.62;if(l>k)col*=(k+.30*(1.-exp(-(l-k)/.30)))/l;}
 o=vec4(max(col,0.),1.);}`;
// fine water in the air. aI.x 0: thrown up where the lip strikes, 1: torn off the crest, 2: mist that drifts in the roll, 3: drops that fall from the roof, 4: the burst when she breaks through the lip
const VS_BARPUFF=`#version 300 es
precision highp float;layout(location=0)in vec2 aP;layout(location=1)in vec4 aI;uniform mat4 uFl;uniform vec3 uPos;uniform vec2 uWay;uniform float uF,uAsp,uT,uSea;out vec2 vU;out vec4 vA;flat out float vD;
${G_BARREL}
vec4 h4(vec4 q){vec4 p=fract(q*vec4(.1031,.1030,.0973,.1099));p+=dot(p,p.wzxy+33.33);return fract((p.xxyz+p.yzzw)*p.zywx);}
void main(){gl_Position=vec4(9.,9.,9.,1.);vU=aP;vA=vec4(0.);vD=0.;int k=int(aI.x+.5);float i=aI.y;vec4 a=h4(vec4(i,i*.37+11.,aI.x*7.+3.,5.)),b=h4(vec4(i*1.7+91.,i,3.,aI.x*3.+1.)+77.);
 float L=(k==0||k==5?.9:k==1?1.5:k==2?2.4:k==3?.7:.62)*(.7+.6*a.x),q=uT/L+a.y,id=floor(q),ag=fract(q)*L;if(k==4){L=.9+.5*a.x;ag=uT-(2836.5+4.5*a.y)/30.;if(ag<0.||ag>L)return;id=0.;}
 vec4 c=h4(vec4(id,i,aI.x+.5,8.)+13.),d=h4(vec4(i,id*1.3,2.,aI.x)+59.);float tb=uT-ag,g,al=0.,R=1.;vec3 x,v;
 if(k==4){g=2840.;vec2 w=bWay(2840.),f=normalize(bWay(2842.)-w);float an=6.28*c.x,r=.5+2.8*sqrt(c.y);vec3 rt=vec3(f.y,0.,-f.x);x=vec3(w.x,3.6-uSea+0.,w.y)+(rt*cos(an)+vec3(0.,1.,0.)*sin(an))*r;v=(rt*cos(an)+vec3(0.,1.,0.)*sin(an))*(3.+9.*d.x)+vec3(f.x,0.,f.y)*(30.+44.*d.y)+vec3(0.,2.,0.);
  R=(d.z<.6?.010+.035*d.w*d.w:.45+.8*d.w+2.4*ag);vD=d.z<.6?1.:0.;al=vD>.5?.9:.55;x+=v*ag+vec3(0.,-4.9,0.)*ag*ag;}
 else{g=uN+mix(-6.,k==2?70.:95.,c.x*c.x);if(k==1)g=mix(2748.,2862.,c.x);if(k==0||k==3)g=max(g,2757.);if(k==5)g=mix(2834.,2860.,c.x);if(g>2864.||g<2744.)return;vec3 s=bStage(g);vec2 f=normalize(bWay(g+1.)-bWay(g-1.));vec3 rt=vec3(f.y,0.,-f.x),fw=vec3(f.x,0.,f.y);
  if(k==0){if(s.y<.62)return;x=bAt(g,8.6,tb)*vec3(1.,0.,1.)+vec3(0.,-uSea-.4,0.);float si=c.y<.55?1.:-1.;v=rt*si*(1.5+6.*d.x)*(si>0.?1.:.55)+vec3(0.,3.+7.*d.y*d.y,0.)*(si>0.?1.:.62)+fw*(d.z-.3)*5.;R=.35+.8*d.w+1.7*ag;al=.55*s.x;x+=v*ag-vec3(0.,4.9,0.)*ag*ag;}
  else if(k==5){if(uN<2790.||s.x<.12)return;x=bAt(g,mix(3.5,8.6,c.y),tb);v=rt*(1.+7.*d.x)+vec3(0.,2.+8.*d.y*d.y,0.)+fw*(d.z-.3)*7.;R=.5+1.1*d.w+2.*ag;al=.60*min(1.,s.x*2.);x+=v*ag-vec3(0.,4.9,0.)*ag*ag;}
  else if(k==1){if(s.x<.3)return;x=bAt(g,mix(4.6,7.2,c.y),tb);v=-rt*(3.+7.*d.x)+vec3(0.,1.5+3.*d.y,0.);R=.4+.9*d.w+1.9*ag;al=.38*s.x*uGr.y;x+=v*ag-vec3(0.,1.6,0.)*ag*ag;}
  else if(k==2){if(s.y<.7)return;vec2 w=bWay(g);x=vec3(w.x,0.,w.y)+rt*mix(-5.5,8.5,c.y)*(1.-.8*s.z)+vec3(0.,mix(-.5,7.5,d.x)-uSea,0.);v=fw*(6.+10.*d.y);R=1.4+2.*d.w;al=.13;x+=v*ag;}
  else{if(s.y<.7)return;x=bAt(g,mix(9.6,13.2,c.y),tb);v=vec3(0.,-1.-3.*d.x,0.)+fw*(d.y-.2)*4.;R=.010+.028*d.w*d.w;vD=1.;al=.85;x+=v*ag-vec3(0.,4.9,0.)*ag*ag;}}
 vec3 e=x-uPos;float t=length(e);al*=smoothstep(vD>.5?.8:2.2,vD>.5?2.4:9.,t);if(x.y<-uSea-1.2)return;
 mat3 T=transpose(mat3(uFl));vec3 z=T*vec3(e.xy,-e.z);if(z.z>-.4)return;float fd=ag/L;
 if(vD>.5){// a drop is a short thread: the way it seems to fly while the shutter is open
  vec3 rel=vec3(v.x,v.y-9.8*ag,v.z)/30.*.24-vec3(uWay.x,0.,uWay.y);rel=T*vec3(rel.xy,-rel.z);vec3 z2=z+rel;if(z2.z>-.3)return;vec2 A=z.xy/-z.z,B=z2.xy/-z2.z,D=B-A;float l=length(D),rr=max(R/-z.z,.0011);vec2 dir=l>1e-5?D/l:vec2(0.,1.),nr=vec2(-dir.y,dir.x);vec2 P=mix(A,B,aP.y*.5+.5)+dir*aP.y*rr+nr*aP.x*rr;al*=min(1.,2.2*rr/(rr+l*.35));gl_Position=vec4(P.x*uF/uAsp*-z.z,P.y*uF*-z.z,-z.z*1.00002-.6,-z.z);vA=vec4(al*smoothstep(1.,.75,fd),0.,0.,1.);return;}
 float cr_=cos(6.28*a.z),sr=sin(6.28*a.z);vec2 O=aP*vec2(1.35,.95)*R;z.xy+=vec2(O.x*cr_-O.y*sr,O.x*sr+O.y*cr_);
 vA=vec4(al*smoothstep(0.,.12,fd)*pow(1.-fd,1.3),a.w*7.,ag,.5+.5*aP.y);gl_Position=vec4(z.x*uF/uAsp,z.y*uF,-z.z*1.00002-.6,-z.z);}`;
const FS_BARPUFF=G_RSEA+`in vec2 vU;in vec4 vA;flat in float vD;layout(location=0)out vec4 o;uniform vec3 uFoam;uniform float uIn;void main(){float l=dot(vU,vU);if(vA.x<.003||l>1.)discard;if(vD>.5){float a=vA.x*smoothstep(1.,.2,abs(vU.x))*smoothstep(1.,.6,abs(vU.y));o=vec4(mix(uFoam,vec3(.72,.94,.93),uIn*.6)*a,a);return;}
 vec2 w=vU+vec2(vA.y*3.1,vA.y*1.7);float a=textureLod(uNoi,vec3(w*.13,vA.y*.17+vA.z*.05),0.).r,b=textureLod(uNoi,vec3(w*.45,vA.y*.41+vA.z*.09),0.).r,c1=textureLod(uNoi,vec3(w*1.5,vA.y*.23+vA.z*.12),0.).r;
 float d=smoothstep(.12,1.30,(1.-l)*(1.05+(a-.5)*2.2+(b-.5)*1.5)+(c1-.5)*.55*(1.-l))*(.62+.76*c1)*vA.x*smoothstep(1.,.55,l);if(d<.004)discard;vec3 c=uFoam*(.74+.24*vA.w+.30*(b-.5));c=mix(c,c*vec3(.74,.98,.97),uIn*.7);o=vec4(c*d,d);}`;
// the curtain: at its end the lip pours down across the way out, a sheet of strands with the light of the open sky behind it
const VS_BARFALL=`#version 300 es
precision highp float;layout(location=0)in vec2 aG;uniform mat4 uFl;uniform vec3 uPos;uniform float uF,uAsp,uT,uSea,uFall;out vec3 vQ,vP;
${G_BARREL}
void main(){vec2 w=bWay(uFall),f=normalize(bWay(uFall+1.)-bWay(uFall-1.));float x=aG.x*17.+1.,y=mix(-2.5,18.,aG.y),b=1.4*sin(x*.31+1.)+.7*sin(x*.83)+.35*sin(y*.7+x*1.3-uT*9.);b+=(18.-y)*(18.-y)*-.006;
 vP=vec3(w.x+f.y*x+f.x*b,y-uSea,w.y-f.x*x+f.y*b);vQ=vec3(x,y,0.);vec3 v=vP-uPos;v=transpose(mat3(uFl))*vec3(v.xy,-v.z);float z=-v.z;gl_Position=vec4(v.x*uF/uAsp,v.y*uF,z*1.00002-.6,z);}`;
const FS_BARFALL=G_RSEA+`in vec3 vQ,vP;layout(location=0)out vec4 o;uniform sampler2D uDt;uniform vec3 uFoam;uniform float uIn;void main(){float t=length(vP-uPos);vec2 p=vec2(vQ.x+(nz(vec2(vQ.x*.05,vQ.y*.03))-.5)*2.,vQ.y+uT*15.);
 vec2 gx=dFdx(p),gy=dFdy(p);gy.y+=(gy.y<0.?-1.:1.)*.45;float a=textureGrad(uDt,p*vec2(.021,.0042),gx*vec2(.021,.0042),gy*vec2(.021,.0042)).r,b=textureGrad(uDt,p*vec2(.075,.011),gx*vec2(.075,.011),gy*vec2(.075,.011)).r,c=textureGrad(uDt,p*vec2(.29,.045),gx*vec2(.29,.045),gy*vec2(.29,.045)).r,d=textureGrad(uDt,p*vec2(.9,.16),gx*vec2(.9,.16),gy*vec2(.9,.16)).r;
 float ed=length((vQ.xy-vec2(1.3,5.6))/vec2(12.,7.6))+.35*(b-.5)+.2*(c-.5),s=a*.26+b*.32+c*.26+d*.16-.16*smoothstep(.55,1.0,ed)*smoothstep(-.5,2.5,vQ.y),lo=smoothstep(3.5,-1.,vQ.y),al=smoothstep(.41,.60,s+.10*lo),wh=smoothstep(.50,.70,b*.28+c*.36+d*.36+.12*lo);
 vec3 k=mix(mix(vec3(.13,.42,.41),vec3(.58,.88,.82),smoothstep(.36,.62,b*.5+c*.5)),uFoam*(.86+.5*(d-.5)),wh);al=al*mix(.50,.88,wh);al*=smoothstep(1.12,.80,ed+.25*(1.-lo)-.1);al*=smoothstep(1.2,5.,t)*smoothstep(130.,85.,t);
 k=mix(k,vec3(.74,.90,.87),smoothstep(25.,120.,t)*.7);if(al<.004)discard;o=vec4(k*al,al);}`;
STORMSEA.THINGS.unshift(o=>BARREL.draw(o));
