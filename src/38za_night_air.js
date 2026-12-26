// ---------- the air of the last night (world Z, 38z_night.js): the last light of the spell and what it wakes ----------
// On the fast way down single sparks come off the straws and stay behind; when she hangs still two lights go round her, down to the path, and leave sparks, never a line; where her toes touch it (TOUCH) a ring of light runs out over path and grass,
// blades bend and shine, petals and golden dust rise and sink again, fireflies wake behind it. Single sparks hang in the air and go out one after the other.
// Everything is a pure function of the picture. A thing in the air has a start, a speed, and air that holds it; it comes and goes by degrees and is never seen smaller than two pixels (it gets fainter instead).
//  NIGHTAIR.rings(f) the wind on the grass (uRing of G_TWIND)   .ring(f) the ring of light (G_ZRING)   .heads(f) the two lights that fly round her   .far(f) the last firework behind the hills
//  .lanterns(b) their shape   .opts(...) for composite()
// how much is seen of something d metres from the eye (s: how soft), past the land and past her and the cat
const G_ZSEE=`uniform sampler2D uD,uFa,uFz;uniform vec2 uRes;
float seen(float d,float s){vec2 q=gl_FragCoord.xy/uRes;float z=texture(uD,q).z,v=z>0.?smoothstep(-s,s,z-d+.5*s):1.,a=min(texture(uFa,q).a,1.);if(a>.004)v*=1.-a*smoothstep(-.5*s,.5*s,d-texture(uFz,q).z/a);return v;}
`;
// a spark: iP place, half width of its heart (m); iC light, its glow; iQ place half a picture before
const VS_ZSPARK=`#version 300 es
precision highp float;layout(location=0)in vec2 aB;layout(location=1)in vec4 iP;layout(location=2)in vec4 iC;layout(location=3)in vec4 iQ;uniform mat4 uVP,uPVP;uniform vec3 uEye;uniform float uAsp,uF,uPx;out vec2 vQ;flat out vec4 vC;flat out vec3 vK;
void main(){vec4 A=uVP*vec4(iP.xyz,1.),B=uPVP*vec4(iQ.xyz,1.);float d=A.w;if(d<.2||B.w<.2){gl_Position=vec4(2.);return;}
 float r=iP.w*uF/d,m=max(r,uPx),en=r*r/(m*m);vec2 a=A.xy/A.w*vec2(uAsp,1.),v=(a-B.xy/B.w*vec2(uAsp,1.))*.5;float l=length(v);vec2 u=l>1e-5?v/l:vec2(1.,0.),n=vec2(-u.y,u.x);l=min(l,iQ.w>0.?iQ.w:.09);
 float g=iC.w*en,q=g>.012?6.:2.7;vec2 p=a+u*aB.x*(q*m+l)+n*aB.y*q*m;gl_Position=vec4(p/vec2(uAsp,1.),0.,1.);vQ=vec2(aB.x*(q+l/m),aB.y*q);vK=vec3(l/m,length(iP.xyz-uEye),g/max(en,1e-4));vC=vec4(iC.rgb*en*smoothstep(.35,1.1,d)/(1.+l/m*.62),1.);}`;
const FS_ZSPARK=G_ZSEE+`in vec2 vQ;flat in vec4 vC;flat in vec3 vK;out vec4 o;
void main(){float u=vQ.x/(vK.x+1.),y=vQ.y*(1.+min(vK.x,3.)*.5*u*u);vec2 q=vec2(max(abs(vQ.x)-vK.x*.35,0.)/(1.+vK.x*.45),y);float r=dot(q,q);float k=exp(-r*.95);vec3 c=vC.rgb*k*mix(vec3(1.,.80,.60),vec3(1.),k);if(vK.z>.012)c+=vC.rgb*vK.z*max(exp(-r*.16)-.0032,0.);o=vec4(c*seen(vK.y,.05),0.);}`;
// a petal: a leaf of its own shape in the air, lit where it is
const VS_ZPETAL=`#version 300 es
precision highp float;layout(location=0)in vec2 aB;layout(location=1)in vec4 iP;layout(location=2)in vec4 iX;layout(location=3)in vec4 iY;layout(location=4)in vec4 iC;uniform mat4 uVP;uniform vec3 uEye;uniform float uF,uPx;out vec2 vQ;out float vD;flat out vec4 vC;
void main(){float d=(uVP*vec4(iP.xyz,1.)).w;if(d<.2){gl_Position=vec4(2.);return;}float s=iP.w*uF/d,k=max(1.,uPx*1.5/s);vec3 p=iP.xyz+(iX.xyz*aB.x*.72+iY.xyz*aB.y+cross(iX.xyz,iY.xyz)*(aB.x*aB.x-.4)*iX.w)*iP.w*k;vQ=aB;vD=length(p-uEye);vC=vec4(iC.rgb,iC.a*smoothstep(3.6,1.4,k));gl_Position=uVP*vec4(p,1.);}`;
const FS_ZPETAL=G_ZSEE+`in vec2 vQ;in float vD;flat in vec4 vC;out vec4 o;void main(){vec2 q=vQ;float w=.92*sqrt(max(1.-q.y*q.y,0.))*(.62+.38*smoothstep(-1.,.5,q.y)),n=.10*exp(-q.x*q.x*30.),e=max(fwidth(q.x),fwidth(q.y))*.8+.02,a=smoothstep(e,-e,abs(q.x)-w)*smoothstep(e,-e,q.y-1.+n*2.4);
 vec3 c=vC.rgb*(.80+.26*q.y)*(1.-.16*exp(-q.x*q.x*70.)*smoothstep(.7,-.6,q.y));a*=vC.a*seen(vD,.03);o=vec4(c*a,a);}`;
// the breath of light that stands over the front of the ring, a hand high; it breaks up as it runs out
const VS_ZWALL=`#version 300 es
precision highp float;layout(location=0)in vec2 aB;uniform mat4 uVP;uniform vec3 uEye;uniform vec4 uW;out vec3 vP;out vec2 vU;void main(){float a=aB.x*6.283185;vec3 p=vec3(uW.x+cos(a)*uW.z,-.02+aB.y*uW.w,uW.y+sin(a)*uW.z);vP=p;vU=aB;gl_Position=uVP*vec4(p,1.);}`;
const FS_ZWALL=G_NOISE+G_ZSEE+`uniform vec4 uW;uniform vec3 uEye;uniform float uI,uTm;in vec3 vP;in vec2 vU;out vec4 o;void main(){float d=length(vP-uEye),a=vU.x*6.283185,n=n2(vec2(cos(a),sin(a))*(1.6+uW.z*1.1)+uTm*.05)*.65+n2(vec2(cos(a),sin(a))*(4.+uW.z*3.4)-uTm*.07)*.35;
 vec3 q=normalize(vP-uEye);float e_=abs(dot(q.xz,vec2(cos(a),sin(a)))),fc=smoothstep(.04,.62,e_)/max(e_+.22,.3);/* seen along its edge it would be a line: there it fades */float y=vU.y,k=exp(-y*y*5.)*smoothstep(1.,.6,y)*smoothstep(.0,.46,y)*1.25;/* it begins softly over the ground: a bright foot would be a thread on the path */o=vec4(mix(vec3(1.,.56,.18),vec3(1.,.76,.42),k)*k*fc*smoothstep(.22,.80,n+.25*exp(-uW.z))*uI*seen(d,.06),0.);}`;
const NIGHTAIR=(()=>{const N=NIGHTFALL,{g5,TOUCH,ground,pathX,pel}=N,sst=sstep,{sin,cos,exp}=Math;
 const door=()=>FARM.cot(-1.53,1.66,.47),post=()=>{const z=-2.35,x=pathX(z)-1.90;return[x,ground(x,z)+1.06,z];};
 // a small storm lantern: bail, roof, glass between four bars, foot
 const lantern=(b,p)=>{const[x,y,z]=p,k=[58,50,46];b.box([x,y,z],[.044,.062,.044],[128,128,60],0,3);for(const a of[-1,1])for(const c of[-1,1])b.limb([x+a*.048,y-.07,z+c*.048],[x+a*.048,y+.07,z+c*.048],.006,.006,k,0,5);b.box([x,y-.076,z],[.058,.010,.058],k);b.box([x,y+.076,z],[.062,.009,.062],k);b.limb([x,y+.08,z],[x,y+.125,z],.046,.016,k,0,8);b.limb([x,y+.12,z],[x,y+.15,z],.007,.007,k,0,5);};
 const lanterns=b=>{const d=door(),q=(a,h)=>FARM.cot(a,h,.47);lantern(b,d);b.limb(q(-1.24,1.86),q(-1.55,1.86),.012,.010,[52,46,42]);b.limb(q(-1.24,1.70),q(-1.42,1.86),.009,.009,[52,46,42]);b.limb([d[0],d[1]+.14,d[2]],[d[0],d[1]+.20,d[2]],.005,.005,[52,46,42],0,5);
  const p=post(),g=[p[0],ground(p[0],p[2]),p[2]];b.pole([[g[0]+.01,g[1]-.1,g[2]],[g[0],g[1]+.5,g[2]],[p[0],p[1]-.085,p[2]]],.052,.044,7,.42);lantern(b,p);};
 // ---- far away, behind the hills, the feast goes on: one small firework after the other answers her. [picture it bursts, azimuth and height (degrees), radius (degrees), its light, its second light]
 const FAR_=6000,GO_=[1.,.62,.20],RO_=[1.,.30,.36],BL_=[.36,.66,1.],VI_=[.70,.42,1.],WH_=[1.,.86,.60],SHELL=[[9306,26.6,15.4,3.6,GO_,WH_],[9329,30.6,17.4,4.2,RO_,GO_],[9349,23.6,15.6,3.3,BL_,WH_],[9368,28.6,18.6,4.8,GO_,RO_],[9389,32.4,15.2,3.6,VI_,BL_],[9407,25.6,17.4,4.4,GO_,WH_],[9428,30.0,16.0,3.8,RO_,WH_],[9449,24.8,15.4,3.5,BL_,GO_],[9470,31.4,17.8,4.5,GO_,VI_],[9490,27.0,15.6,3.7,WH_,RO_],[9508,33.0,17.0,4.3,VI_,GO_]];
 // the light of the last three in the air and in the mist
 const far=f=>{const a=new Float32Array(12),c=new Float32Array(9);SHELL.forEach(([b,z,e,r,C],i)=>{const t=f-b;if(t<=0||t>62)return;const k=i%3;a.set([...NIGHT.dir(z,e),sst(0,6,t)*exp(-t/19)*(1-sst(40,60,t))*r/2.8],4*k);c.set(C,3*k);});return{uFar:a,uFarC:c};};
 // ---- the ring of light. MID: between her toes. rad_(t): how far it has come t pictures after the touch, when(r): when it gets to r
 const MID=[-.01,.205],T0=TOUCH-1,rad_=t=>t<=0?0:.05+7.2*(1-exp(-t/60)),when=r=>-60*Math.log(max(1-max(r-.05,0)/7.2,.02)),str=t=>t<=0?0:g5(0,9,t)*exp(-t/17)*(1-sst(60,100,t));
 const ring=f=>{const t=f-T0,u=t-9;return[rad_(t),.10+.055*rad_(t),1.6*str(t),.20+.20*rad_(t),rad_(u)*.94,.08+.05*rad_(u),.42*str(u),.2+.2*rad_(u)];};
 // the wind under her as she comes down, soft rings that run out over the grass; the last and strongest is the ring of light
 const RING=[[9172,.18],[9186,.26],[9199,.34],[9211,.36]],rings=f=>{const o=new Float32Array(16);RING.forEach(([a,k],i)=>{const t=f-a;if(t<=0)return;o[2*i]=.30+6.2*(1-exp(-t/44));o[2*i+1]=k*sst(0,8,t)*exp(-t/27)*(1-sst(100,150,t));});const t=f-T0;if(t>0){o[8]=rad_(t)+.04;o[9]=.62*sst(0,8,t)*exp(-t/52)*(1-sst(110,170,t));}return o;};
 // ---- the two lights: they go round the way she flies, ahead of her, so that their sparks slip back over the broom; when she sits still in the air they go round her, lower and lower, and run together under her toes
 const S0=9082,S1=T0+1,spl=(k,f)=>spline(k,f)[0],TURN=[[S0-20,TAU/40],[9120,TAU/36],[9170,TAU/29],[9205,TAU/25],[9216,TAU/19],[9226,TAU/13]];
 let th_=null;const theta=f=>{if(!th_){th_=[2.2];for(let g=S0-20;g<S1+20;g+=.5)th_.push(th_.at(-1)+spl(TURN,g+.25)*.5);}const x=clamp((f-S0+20)*2,0,th_.length-1.001),i=floor(x);return mix(th_[i],th_[i+1],x-i);};
 const head=(k,f)=>{const m=N.her(f),fw=V.norm(M.dir(m,[0,0,-1])),u=g5(9146,9203,f),end=g5(9208,S1,f),/* round her it leans towards the eye: so the loop stays open */ax=V.norm([fw[0]*(1-u)+u*.16*sin(f*.09)*(1-end),fw[1]*(1-u)+u,fw[2]*(1-u)+u*.46*(1-end)]),x=V.norm(V.cross(ax,Math.abs(ax[1])>.999?[0,0,1]:V.cross([1,0,0],ax))),X=x[0]<0?V.mul(x,-1):x,Y=V.cross(X,ax),p=pel(f);
  const on=spl([[S0-20,.92],[9130,.90],[9165,.70],[9186,.36],[9200,.06],[9212,0],[9230,0]],f),up=spl([[S0-20,.10],[9130,.12],[9165,.34],[9186,.60],[9197,.50],[9206,.16],[9214,-.26],[9221,-.62],[9226,-.74]],f),r=spl([[S0-20,.66],[9120,.60],[9165,.56],[9195,.55],[9209,.60],[9216,.48],[9221,.24],[S1,.05],[9230,.05]],f)*(1+.13*sin(f*.131+k*2.4)+.07*sin(f*.29+k*4.1));
  const c=[mix(p[0]+fw[0]*on,MID[0]+.03,end),0,mix(p[2]+fw[2]*on,MID[1]-.02,end)];c[1]=max(p[1]+up+fw[1]*on,ground(c[0],c[2])+.03);const t=theta(f)+k*PI+.22*sin(f*.093+k*1.9),q=V.mad(V.mad(V.mad(c,X,cos(t)*r),Y,sin(t)*r*(1+.12*(1-u))),ax,(.10*sin(f*.117+k*3.)+.05*sin(f*.23+k))*(1-end));q[1]=max(q[1],ground(q[0],q[2])+.025);return q;};
 // They come only when she is caught over the path (film 5935 on): while she shoots down, their way lay across her as long gold lines
 const lit=f=>g5(9136,9164,f)*(1-g5(S1-1,S1+9,f)),heads=f=>{const k=lit(f);if(k<=0)return null;const g=min(f,S1);return{p:[head(0,g),head(1,g)],k};};
 // ---- how things fly. p start, v speed (m a picture), a age, T the air holds it (pictures), g it sinks (m a picture), s how much the moving air takes it along; f the picture
 const W_=[.0021,.0002,.0008],drift=(p,f,k,s,o)=>{const x=p[0]*2.2,y=p[1]*2.4,z=p[2]*2.0,t=f*.031;o[0]+=k*(sin(y+1.1*z+t+s)+.55*sin(2.3*z-1.7*x-1.6*t+1.9));o[1]+=k*.55*(sin(1.2*x-z*1.4+1.2*t+2.2+s*1.3)+.5*sin(2.6*x+1.9*y+1.9*t));o[2]+=k*(cos(x-1.3*y+.9*t+.7+s*.8)+.55*sin(2.1*y+1.6*x-1.4*t+3.));return o;};
 const way=(p,v,a,T,g,k,s,f,o)=>{const e=T*(1-exp(-a/T)),r=a-e;o[0]=p[0]+v[0]*e+W_[0]*r;o[1]=p[1]+v[1]*e+(W_[1]-g)*r;o[2]=p[2]+v[2]*e+W_[2]*r;return drift(p,f,k*(1-exp(-a/26)),s,o);};
 const HUE=(R,w)=>w<.70?[1.,.50+.16*R(),.12+.13*R()]:w<.90?[1.,.80,.50]:w<.965?[1.,.36,.44]:[.46,.66,1.];
 let S=null;const seeds=()=>S||=(()=>{const R=rng(9042),gs=()=>(R()+R()+R()+R()-2)*1.2,o={};
  const vel=(k,b)=>{const a=head(k,b-.5),c=head(k,b+.5),p=pel(b-.5),q=pel(b+.5),v=V.sub(q,p),w=V.sub(V.sub(c,a),v);return[v,w];};
  // sparks that the two lights leave behind them
  // (dense, but uneven: along the way they come in clusters, some stretches are nearly dark, so they never close to a line)
  const spark_=(R,i,n,A,e)=>{const gs=()=>(R()+R()+R()+R()-2)*1.2,k=i&1,b=A+(S1-A)*Math.pow((i+R())/n,e),h=head(k,b),[v,w]=vel(k,b),q=R(),fast=q<.12?2.3:1,L=q<.12?16+16*R():q<.80?16+34*R()*R()+8*R():46+70*R();
   const quick=sst(.10,.60,V.len(v));return{b,L:mix(L,min(L,9+9*q),quick),p:[h[0]+.011*gs(),h[1]+.011*gs(),h[2]+.011*gs()],v:v.map((x,j)=>x*.55+w[j]*(.22+.26*R())+.0105*gs()*fast),T:7+7*R(),g:(q<.80?.0030+.0045*R():.0010+.0014*R()),k:.045+.05*R(),s:gs()*.4,z:.0017+.0036*Math.pow(R(),3),c:V.mul(HUE(R,R()),(1.5+2.8*R())*(q<.12?.8:1)*(1+.9*quick)),w:.10+.12*R(),h:R()*TAU,t:lit(b)*(.30+1.15*Math.pow(.5+.5*sin(b*.83+k*2.1)*sin(b*.31+k*4.+1.3),1.6))};};o.trail=Array.from({length:5600},(_,i)=>spark_(R,i,5600,S0,.86));
  {const Q=rng(5960);for(let i=0;i<4200;i++){const g=spark_(Q,i,4200,9136,1),w=Q();for(let j=0;j<3;j++)g.p[j]+=.055*(Q()+Q()-1);g.z*=.8+1.1*w*w;g.L*=.8+.5*Q();o.trail.push(g);}}
  // sparks that ride on the front of the ring
  o.crest=Array.from({length:520},(_,i)=>{const t=70*Math.pow(R(),1.5),r=rad_(t),a=R()*TAU,sp=7.2/60*exp(-t/60),e=[cos(a),0,sin(a)],x=MID[0]+e[0]*r,z=MID[1]+e[2]*r,u=.35+.5*R();return{b:T0+t,L:14+30*R(),p:[x,ground(x,z)+.02+.05*R(),z],v:[e[0]*sp*u-.02*e[2]*(R()-.3),(.008+.026*R())*exp(-t/45),e[2]*sp*u+.02*e[0]*(R()-.3)],T:9+6*R(),g:.0016+.002*R(),k:.03,s:gs()*.4,z:.0018+.0026*R(),c:V.mul(HUE(R,R()*.9),(1.0+1.7*R())*exp(-t/60)),w:.1+.1*R(),h:R()*TAU,t:1};});
  // golden dust: it lies on path and grass until the ring takes it up
  o.dust=Array.from({length:900},(_,i)=>{const r=.10+4.6*Math.pow(R(),1.25),a=R()*TAU,x=MID[0]+cos(a)*r,z=MID[1]+sin(a)*r,t=when(r)+3*R(),e=exp(-r/3.4),q=R();return{b:T0+t,L:60+120*R(),p:[x,ground(x,z)+.012+(r>.8?.05*R():0),z],v:[cos(a)*.020*e*(.4+R()),(.010+.034*R()*R()+.006)*(.35+.65*e),sin(a)*.020*e*(.4+R())],T:11+9*R(),g:.0011+.0017*R(),k:.05+.05*R(),s:gs()*.5,z:.0013+.0012*R(),c:V.mul([1.,.64+.12*R(),.26+.12*R()],(.55+.9*R())*(.45+.55*e)),w:.07+.10*R(),h:R()*TAU,t:1};});
  // the sparks that stay: born from the two lights near the ground, carried to places round the two; each goes out at a time of its own (e)
  o.last=Array.from({length:62},(_,i)=>{const k=i&1,b=9168+(S1-9170)*(i*.618%1),h=head(k,b),[v,w]=vel(k,b),a=R()*TAU,r=.50+1.35*Math.sqrt(R()),x=.16+cos(a)*r*1.25,z=-.35+sin(a)*r,to=[x,ground(x,z)+.22+1.75*Math.pow(R(),1.5),z];return{b,e:9272+262*Math.pow((i+.5)/62,.9),p:h,v:v.map((x,j)=>x*.5+w[j]*.3),to,s:R()*TAU,q:R(),z:.0040+.0030*R(),c:V.mul(HUE(R,.2+.78*R()),2.1+1.5*R()),h:R()*TAU};});
  // the stars of the far fireworks, seen from the eye: they fly apart, the air stops them, they sink and go out
  o.far=[];SHELL.forEach(([b,z,e,r,C,C2],n)=>{const m=V.mul(NIGHT.dir(z,e),FAR_),R1=FAR_*Math.tan(rad(r)),N_=n%2?110:132;for(let i=0;i<N_;i++){const y=1-2*(i+.5)/N_,q=i*2.39996+n,k=Math.sqrt(1-y*y),in_=i%4===0,R2=R1*(in_?.52:.94+.10*R()),T=8.5;o.far.push({b,p:m,v:[k*cos(q)*R2/T,y*R2/T,k*sin(q)*R2/T],T,g:R1*.0052,L:44+20*R(),z:FAR_*.00078,c:in_?C2:C,k:2.7*(.7+.6*R())});}
   // the spark that climbs before it
   for(let i=0;i<26;i++)o.far.push({up:1,b:b-18+i*.72,p:V.add(m,[0,-R1*1.9*Math.pow(1-(i+.5)/26,1.4),0]),v:[0,R1*.010,0],T:9,g:R1*.002,L:10,z:FAR_*.00085,c:GO_,k:1.25});});
  // petals that lie in the grass and on the path; the ring lifts them
  o.petal=Array.from({length:120},(_,i)=>{const r=.34+3.3*Math.pow(R(),1.1),a=R()*TAU,x=MID[0]+cos(a)*r,z=MID[1]+sin(a)*r,e=exp(-r/3.),b=T0+when(r)+1.5*R(),T=8+3*R(),v=(.034+.050*R())*(.45+.55*e),g=.0062+.0032*R(),out=(.020+.030*R())*e,pd=Math.abs(x-pathX(z)),y0=pd>.72?.035+.05*R():.010;
   let lo=2,hi=400;for(let n=0;n<40;n++){const m=(lo+hi)/2,q=T*(1-exp(-m/T));v*q-g*(m-q)>0?lo=m:hi=m;}return{b,p:[x,ground(x,z)+y0,z],v:[cos(a)*out-sin(a)*out*.5,v,sin(a)*out+cos(a)*out*.5],T,g,L:lo,s:R()*TAU,w:.15+.09*R(),am:.045+.06*R(),yaw:R()*TAU,tilt:.16*gs(),roll:.16*gs(),z:.0125+.0075*R(),bend:.25+.4*R(),c:[[.98,.66,.72],[.98,.94,.88],[.98,.80,.80],[.80,.76,.98]][i%4],spin:(R()-.5)*.06};});
  // leaves and petals that the hard landing throws up (38zb_night_dust.js): the gust takes them as it passes
  {const Q=rng(4410),h0=N.act(NIGHTDUST.HIT);for(let i=0;i<210;i++){const r=.5+6.5*Math.pow(Q(),.9),a=Q()*TAU,x=NIGHTDUST.MID[0]+cos(a)*r,z=NIGHTDUST.MID[1]+sin(a)*r,e=exp(-r/5.),b=h0-34*Math.log(1-r/17.4)+2*Q(),T=9+5*Q(),v=(.075+.115*Q())*(.40+.60*e),g=.0070+.0050*Q(),out=(.055+.075*Q())*(.3+.7*e),pd=Math.abs(x-pathX(z)),leaf=Q()<.62;let lo=2,hi=500;for(let n=0;n<40;n++){const m=(lo+hi)/2,q=T*(1-exp(-m/T));v*q-g*(m-q)>0?lo=m:hi=m;}
   o.petal.push({b,p:[x,ground(x,z)+(pd>.72?.035+.05*Q():.010),z],v:[cos(a)*out-sin(a)*out*.6,v,sin(a)*out+cos(a)*out*.6],T,g,L:lo,s:Q()*TAU,w:.17+.10*Q(),am:.06+.09*Q(),yaw:Q()*TAU,tilt:.3*(Q()-.5),roll:.3*(Q()-.5),z:leaf?.018+.014*Q():.012+.007*Q(),bend:.25+.4*Q(),c:leaf?[[.42,.50,.20],[.62,.50,.20],[.60,.36,.16],[.34,.46,.24]][i%4]:[[.98,.66,.72],[.98,.94,.88]][i%2],spin:(Q()-.5)*.09});}}
  // fireflies: the ring wakes them; a few are awake at the edge of the meadow from the beginning
  o.fly=Array.from({length:78},(_,i)=>{const up=i<16,r=up?0:1.15+6.6*Math.pow(R(),1.15),a=R()*TAU,z=up?-9+30*R():MID[1]+sin(a)*r-1.0,x=up?pathX(z)+(R()<.5?-1:1)*(3.2+6*R()):MID[0]+cos(a)*r*1.12,d=Math.hypot(x-MID[0],z-MID[1]);return{b:up?-1e5:T0+when(min(d,6.9))+14+58*R(),x:Math.abs(x-pathX(z))<.8?x+Math.sign(x-pathX(z)||1)*.7:x,z,h:.30+1.15*Math.pow(R(),1.6),s:R()*TAU,q:R()*TAU,w:.016+.012*R(),P:66+54*R(),on:22+12*R(),r:.22+.4*R(),z0:.0050+.0018*R(),far:up?.6:1};});
  // dew on the tips of the grass beside the path
  o.dew=Array.from({length:300},()=>{const z=7-15*R(),s=R()<.5?-1:1,x=pathX(z)+s*(.78+2.6*Math.pow(R(),1.5)),q=R();return{p:[x,ground(x,z)+.07+.15*R(),z],z:.0018+.0010*q,h:R()*TAU,a:.5+.5*R()};});
  return o;})();
 // what the light round a petal or the like is: moon, sky, ring, lamps
 const lamp=(p,L,C)=>{const s=[0,0,0];for(let i=0;i<6;i++){const r=L[4*i+3],d=((p[0]-L[4*i])**2+(p[1]-L[4*i+1])**2+(p[2]-L[4*i+2])**2)/(r*r),k=exp(-d*1.1)/(1+7*d);for(let j=0;j<3;j++)s[j]+=C[3*i+j]*k;}return s;};
 const ringAt=(p,Q)=>{const d=Math.hypot(p[0]-MID[0],p[2]-MID[1]),h=max(p[1],0),s=[0,0,0];for(let i=0;i<8;i+=4){const x=(d-Q[i])/Q[i+1],f=exp(-x*x),b=x<0?(1-f)*exp(x*Q[i+1]/Q[i+3]):0,k=Q[i+2]*exp(-h*h*1.1-h*.5);s[0]+=k*(f+.22*b);s[1]+=k*(.66*f+.21*b);s[2]+=k*(.27*f+.08*b);}return s;};
 // ---- on the fast way down (leg pictures 9033-9112) single glowing sparks come off the tips of the straws. The wake carries them along for a while, so they fall behind her, spread, sink and go out within a second.
 // Pictures here are those of the leg (F), not those of what she does. None is drawn over her: seen from the eye they give way round her head and body
 let E_=null;const embers=()=>E_||=(()=>{const R=rng(5914),gs=()=>(R()+R()+R()+R()-2)*1.2,HIT=NIGHTDUST.HIT,tb=[],B0=9031,at=b=>{const x=clamp((b-B0)*2,0,tb.length-1.001),i=floor(x);return[0,1].map(j=>V.mix(tb[i][j],tb[i+1][j],x-i));},o=[];
  for(let b=B0;b<=9116;b+=.5){const m=N.her(N.act(b)),q=N.her(N.act(b-1));tb.push([M.pt(m,[0,0,.84]),V.sub(M.pt(m,[0,0,.84]),M.pt(q,[0,0,.84]))]);}
  const add=(b,wild)=>{const[p,v]=at(b),br=sst(HIT-20,HIT-3,b),q=R(),big=Math.pow(q,3.2);o.push({b,L:13+18*R()*(.5+.5*R())+3*big,p:p.map(x=>x+.035*gs()),v:v.map((x,j)=>x*(mix(.965,.74,br)-.05*R())+(j===1?.55:1)*wild*gs()+(j===1?.35*wild*R():0)),T:mix(20,10,br)+4*R(),g:.007+.016*R(),k:.05+.05*R(),s:gs()*.4,z:.0045+.0165*big,c:V.mul(HUE(R,R()*.93),(1.1+3.4*R()*R())*(1+.5*big)),w:.25+.35*R(),h:R()*TAU});};
  for(let b=9033;b<9112;b+=1){const n=9*sst(9033,9056,b)*(1-sst(9092,9112,b));for(let i=0;i<n;i++)if(i+R()<n)add(b+R(),.026+.040*R());}
  for(let i=0;i<120;i++)add(HIT-1+6*R()*R(),.034+.046*R());return o;})();
 const emberList=(F,cam,put)=>{if(F<9033||F>9146)return;const s=N.act(F),m=N.her(s),P=N.pel(s),up=M.dir(m,[0,1,0]),e=cam.pos,o=[0,0,0],q=[0,0,0],body=[.22,.34,.46,.58,.70].map(h=>{const c=V.mad(P,up,h),d=V.sub(c,e),l=V.len(d);return[V.mul(d,1/l),l];});
  for(const g of embers()){const a=F-g.b;if(a<=0||a>=g.L)continue;const u=a/g.L;way(g.p,g.v,a,g.T,g.g,g.k,g.s,F,o);way(g.p,g.v,max(a-.5,0),g.T,g.g,g.k,g.s,F-.5,q);const y=ground(o[0],o[2])+.02;let k=sst(0,1.5,a)*Math.pow(1-u,1.3)*(.78+.22*sin(F*g.w+g.h));if(o[1]<y){k*=max(0,1-(y-o[1])*12);o[1]=y;q[1]=max(q[1],y);}
   const d=V.sub(o,e),l=V.len(d);k*=sst(1.1,2.6,l);for(const[b,L]of body)if(l<L+.45){const c=clamp(V.dot(d,b)/l,-1,1);k*=sst(.21,.31,L*Math.sqrt(1-c*c));}
   if(k>.003)put(o,q,g.z,g.c,k,.05,.012);}};
 // everything at picture f
const list=(f,eye=[0,0,0],F=0,cam=null)=>{const S=seeds(),D=[],o=[0,0,0],q=[0,0,0],f0=f-.5,put=(a,b,s,c,k,g,l=0)=>D.push(a[0],a[1],a[2],s,c[0]*k,c[1]*k,c[2]*k,g,b[0],b[1],b[2],l);if(cam)emberList(F,cam,put);
  // nothing of the swirl passes before her head, and little before her dress: how near the line from the eye to a spark goes by them
  const hd=cam&&f>9130&&f<S1+90?M.pt(N.body(f),M.pt(RIG.pose(N.pose(f))[3],V.add(RIGDATA.head,[0,.07,0]))):null,by=hd?[-.62,-.44,-.26,-.08,.10,.28].map(h=>V.add(pel(f),[0,h,0])):0,near_=(d,l,p,a,b)=>{const c=V.sub(p,eye),L=V.len(c);if(l>L+.12)return 1;const u=clamp(V.dot(d,c)/(l*L),-1,1);return sst(a,b,L*Math.sqrt(1-u*u));},
   free=p=>{if(!hd)return 1;const d=V.sub(p,eye),l=V.len(d);let k=1;for(const q of by)k=min(k,near_(d,l,q,.12,.24));return(.30+.70*k)*near_(d,l,hd,.17,.27);};
  for(const L of[S.trail,S.crest,S.dust])for(const e of L){const a=f-e.b;if(a<=0||a>=e.L)continue;const u=a/e.L;way(e.p,e.v,a,e.T,e.g,e.k,e.s,f,o);way(e.p,e.v,max(a-.5,0),e.T,e.g,e.k,e.s,f0,q);const y=ground(o[0],o[2])+.006;let k=sst(0,L===S.dust?7:2.5,a)*Math.pow(1-u,1.25)*(.80+.20*sin(f*e.w*2.2+e.h))*e.t;if(o[1]<y){k*=max(0,1-(y-o[1])*22);o[1]=y;q[1]=max(q[1],y);}if(L===S.trail)k*=free(o);if(k>.003)put(o,q,e.z,e.c,k,L===S.trail?.022:.006,L===S.trail?.02:0);}
  {const h=heads(f),h0=heads(f0);if(h&&h0)h.p.forEach((p,i)=>put(p,h0.p[i],.0058,[1.,.74,.42],3.2*h.k*free(p),.07,.015));}
  // the sparks that stay: from where they were born to their place in the air, then the night air moves them
  const stay=(e,g,w)=>{const a=g-e.b,k=1-exp(-a/34)*(1+a/34);way(e.p,e.v,a,10,.0006,0,0,g,w);for(let j=0;j<3;j++)w[j]=mix(w[j],e.to[j],k);w[1]-=.00055*max(0,a-60);return drift(e.to,g,.085*k,e.s*.2,w);};
  for(const e of S.last){const a=f-e.b;if(a<=0||f>e.e+12)continue;stay(e,f,o);stay(e,max(f0,e.b),q);const g=ground(o[0],o[2])+.03;o[1]=max(o[1],g);q[1]=max(q[1],g);put(o,q,e.z,e.c,sst(0,12,a)*(.84+.16*sin(f*(.07+.05*e.q)+e.h))*(1+.8*exp(-(((f-e.e+10)/6)**2)))*(1-sst(e.e-7,e.e+11,f))*free(o),.05);}
  for(const e of S.fly){const a=f-e.b;if(a<=0)continue;const pos=(g,w)=>{const t=(g-9000)*e.w,u=g5(0,64,g-e.b),x=e.x+u*(e.r*sin(t+e.s)+.4*e.r*sin(t*2.3+e.q)),z=e.z+u*(e.r*cos(t*.9+e.q)+.35*e.r*sin(t*2.1+e.s));w[0]=x;w[2]=z;w[1]=ground(x,z)+.10+u*(e.h-.1+.14*sin(t*1.7+e.q)+.06*sin(t*3.1+e.s));return w;};pos(f,o);pos(f0,q);
   // a slow stroke of light, then dark for a while
   const c=((f-(e.b<0?0:e.b)+(e.b<0?e.s*20:0))%e.P+e.P)%e.P,k=c<e.on?sst(0,7,c)*(1-sst(9,e.on,c)):0;put(o,q,e.z0,[.78,1.,.20],(.07+2.6*k)*e.far*sst(0,8,a),.055);}
  for(const e of S.dew)put(e.p,e.p,e.z,[.72,.86,1.],.9*e.a*(.6+.4*sin(f*.021+e.h)),.004);
  for(const e of S.far){const a=f-e.b;if(a<=0||a>=e.L)continue;const u=a/e.L;way(e.p,e.v,a,e.T,e.g,0,0,f,o);way(e.p,e.v,max(a-(e.up?.5:mix(1.2,5.5,min(1,a/14))),0),e.T,e.g,0,0,f0,q);for(let j=0;j<3;j++){o[j]+=eye[j];q[j]+=eye[j];}put(o,q,e.z*(1+.9*exp(-a/5)),e.c,e.k*(e.up?sst(0,3,a):Math.pow(sst(0,8,a),1.6))*Math.pow(1-u,1.5),e.up?0:.02);}   // they swell over eight pictures: at first all of them lie on one spot, and together they were a hard white ball
  for(const[p,s,a]of[[door(),.050,.34],[post(),.040,.30]])put(p,p,s,[1.,.60,.24],a,.16);
  // from far away the lit windows are one warm point with a halo; it is gone when she is near
  {const d=door(),w=sst(38,85,Math.hypot(eye[0]-d[0],eye[1]-d[1],eye[2]-d[2]));if(w>0)for(const[p,s,k]of[[FARM.cot(-2.6,1.05,.85),.26,.9],[FARM.cot(-2.6,1.05,-.85),.26,.9],[V.add(d,[0,.3,0]),.42,.8],[post(),.20,.8]])put(p,p,s,[1.,.60,.24],k*w,.16);}
  return new Float32Array(D);};
 const petals=(f,U)=>{const S=seeds(),D=[],Q=ring(f),l=NIGHT.lit;for(const e of S.petal){const a=max(0,f-e.b),u=min(a,e.L),o=way(e.p,e.v,u,e.T,e.g,0,0,f,[0,0,0]),h=max(o[1]-e.p[1],0),air=sst(0,.09,h),am=e.am*air;
   // it rocks from side to side as it falls, and leans into each swing
   const ph=e.s+u*e.w,sw=sin(ph)*am,cw=cos(ph),d=[cos(e.yaw+u*e.spin),0,sin(e.yaw+u*e.spin)];o[0]+=d[0]*sw;o[2]+=d[2]*sw;o[1]=max(e.p[1]+h+.35*am*(1-Math.abs(cw))*air,ground(o[0],o[2])+.008);const roll=e.roll+air*1.05*cw,tilt=e.tilt+air*(.55*sin(ph*.53+e.s)+2.2*exp(-u/9)*sst(0,6,u));
   const m=M.mul(M.ry(-(e.yaw+u*e.spin)),M.mul(M.rz(roll),M.rx(tilt))),X=M.dir(m,[1,0,0]),Y=M.dir(m,[0,0,1]),n=V.cross(X,Y),nl=Math.abs(V.dot(n,l)),q=lamp(o,U.uLamp,U.uLampC),r=ringAt(o,Q),L=[0,1,2].map(j=>[.115,.150,.235][j]+[.16,.20,.30][j]*(.25+.75*nl)+.62*q[j]+.75*r[j]*(1+.8*air));
   D.push(o[0],o[1],o[2],e.z,...X,e.bend,...Y,0,...e.c.map((v,j)=>v*L[j]),.96);}return new Float32Array(D);};
 let G=null;const init=()=>G||=(()=>{const q=vbuf(new Float32Array([-1,-1,1,-1,-1,1,1,1])),va=(b,k,n)=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,b);for(let i=0;i<k;i++){gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,4,gl.FLOAT,false,16*k,16*i);gl.vertexAttribDivisor(i+1,1);}gl.bindVertexArray(null);return v;},
   sb=gl.createBuffer(),pb=gl.createBuffer();
  const w=[],K=180;for(let i=0;i<=K;i++)for(const y of[0,1])w.push(i/K,y);const wv=gl.createVertexArray();gl.bindVertexArray(wv);gl.bindBuffer(gl.ARRAY_BUFFER,vbuf(new Float32Array(w)));gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindVertexArray(null);
  return{spark:new Prog('zspark',FS_ZSPARK,VS_ZSPARK),petal:new Prog('zpetal',FS_ZPETAL,VS_ZPETAL),wall:new Prog('zwall',FS_ZWALL,VS_ZWALL),sb,pb,wv,nw:w.length/2,sv:va(sb,3),pv:va(pb,4)};})();
 return{rings,ring,MID,heads,far,lanterns,door,post,list,petals,seeds,rad:rad_,
 // the light of the spell on her, the cat, the broom: the two lights and, from below, the ring
 pts(f){const h=heads(f),t=f-T0,r=rad_(t),a=[],c=[];for(let i=0;i<2;i++){a.push(...(h?h.p[i]:[0,-99,0]),.045);c.push(...V.mul([1.,.60,.22],h?.20*h.k:0));}a.push(MID[0],.06,MID[1],.05+r*r);c.push(...V.mul([1.,.66,.28],t>0?1.15*g5(0,9,t)*exp(-t/46)*(1-sst(80,130,t)):0));return{uPt:a,uPtC:c};},
 opts(f,cam,pc,U,it,ff){const g=init(),D=list(f,cam.pos,ff,cam),J=typeof HOLEX!=='undefined'&&JOURNEY?sstep(.35,.80,HOLEX.joined(ff)):1,Pt=petals(f,U),u={uVP:cam.vp,uPVP:pc.vp,uEye:cam.pos,uAsp:ASP,uF:cam.F,uPx:2.3/H,uRes:[W,H]};
  /* lights of the farm that nothing bends do not hang in the bent world: they come as the land does */if(J<=0)return{};if(J<1)for(let i=0;i<D.length;i+=12)for(let j=4;j<8;j++)D[i+j]*=J;
  return{post:rt=>{Object.assign(u,{uD:POST.env.tex[1],uFa:POST.fg.tex[0],uFz:POST.fg.tex[1]});NIGHTDUST.draw(rt,ff,cam,U,it);rt.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.bindBuffer(gl.ARRAY_BUFFER,g.pb);gl.bufferData(gl.ARRAY_BUFFER,Pt,gl.DYNAMIC_DRAW);g.petal.use(u);gl.bindVertexArray(g.pv);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,Pt.length/16);
    const Q=ring(f);if(Q[2]>.004){g.wall.use({...u,uW:[...MID,Q[0],.13+.05*Q[0]],uI:.24*Q[2],uTm:f});gl.bindVertexArray(g.wv);gl.drawArrays(gl.TRIANGLE_STRIP,0,g.nw);}
    gl.bindBuffer(gl.ARRAY_BUFFER,g.sb);gl.bufferData(gl.ARRAY_BUFFER,D,gl.DYNAMIC_DRAW);g.spark.use(u);gl.bindVertexArray(g.sv);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,D.length/12);gl.bindVertexArray(null);gl.disable(gl.BLEND);}};}};})();
