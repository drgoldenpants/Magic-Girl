// ---------- the ground between the houses, seen from the roofs and from high above: every house has its plot, up to the middle between it and its neighbour. Behind the house lies what such a house has: bays with
// parked cars, a garden, a paved court with planters and parasols, the flat roof of a shop, a pool with its deck, a playing field, a square round a tower; light falls out of the windows, lamps stand where people walk ----------
CITY.yard={KIND:{narrow:0,cars:1,garden:2,patio:3,plaza:4,villa:5,roof:6,court:7,hill:8},
 // plan of the plots: for every cell of 2 m the two nearest houses, for every house what lies behind it and where its lamps stand. All of it once, the same on every machine
 make(){if(this.map)return this;const P=CITY.plan(),{nx,nz,cs,lots,occ}=P,{X0,Z0}=CITY,n=nx*nz,A=new Uint16Array(n).fill(65535),B=new Uint16Array(n).fill(65535),da=new Float32Array(n).fill(99),db=new Float32Array(n).fill(99),R=rng(8817),K=this.KIND;
  const local=(q,x,z)=>{const c=cos(q.rot),s=sin(q.rot),e=x-q.x,f=z-q.z;return[c*e-s*f,s*e+c*f];},world=(q,u,v)=>{const c=cos(q.rot),s=sin(q.rot);return[q.x+c*u+s*v,q.z-s*u+c*v];},out=(q,x,z)=>{const[u,v]=local(q,x,z),a=abs(u)-q.w/2,b=abs(v)-q.d/2;return Math.hypot(max(a,0),max(b,0))+min(max(a,b),0);};
  lots.forEach((q,i)=>{const r=Math.hypot(q.w,q.d)/2+24,i0=max(0,(q.x-r-X0)/cs|0),i1=min(nx-1,(q.x+r-X0)/cs|0),j0=max(0,(q.z-r-Z0)/cs|0),j1=min(nz-1,(q.z+r-Z0)/cs|0);
   for(let j=j0;j<=j1;j++)for(let k=i0;k<=i1;k++){const d=out(q,X0+(k+.5)*cs,Z0+(j+.5)*cs);if(d>24)continue;const o=j*nx+k;if(d<da[o]){db[o]=da[o];B[o]=A[o];da[o]=d;A[o]=i;}else if(d<db[o]){db[o]=d;B[o]=i;}}});
  const at=(x,z)=>{const i=(x-X0)/cs|0,j=(z-Z0)/cs|0;return i<0||j<0||i>=nx||j>=nz?-1:j*nx+i;},mine=(i,x,z)=>{const o=at(x,z);return o>=0&&A[o]===i&&occ[o]!==1&&occ[o]!==3&&CITY.d(x,z)>8;};
  this.at=at;this.A=A;this.da=da;this.world=world;this.mine=mine;
  const W_=256*5,H_=Math.ceil(lots.length/256),T=new Float32Array(W_*H_*4);this.lots=lots.map((q,i)=>{
   const reach=sgn=>{const L=[];for(const f of[-.3,0,.3]){let t=0;while(t<22&&mine(i,...world(q,f*q.w,sgn*(q.d/2+t+.5))))t++;L.push(t);}return L.sort((a,b)=>a-b)[1];},D=reach(-1),F=reach(1),r=R(),r2=R(),r3=R();
   const st=CITY.hillLot(q)?K.hill:q.type===4?K.villa:q.type===2||q.type===3?K.plaza:D<4?K.narrow:q.type===5&&D>8&&r<.5?K.villa:D>12&&r<.10?K.court:r<.36?K.cars:r<.70?K.garden:r<.87?K.patio:K.roof;
   // lamps: one or two behind the house, one at the side or the door
   const L=[];const put=(u,v)=>{const[x,z]=world(q,u,v);if(L.length<3&&mine(i,x,z))L.push([u,v]);};const hw=q.w/2,hd=q.d/2,v=hd+min(max(D*.55,1.2),6);
   if(st===K.plaza){put(-hw*.6,hd+2.4);put(hw*.6,hd+2.4);put((r2-.5)*hw,-hd-min(5,D*.5));}else if(st===K.hill){put((r2-.5)*q.w,-hd-3);put(hw+3.4,hd*.3);put(hw+3.4,-hd*.8);}else if(st===K.villa){put((r2-.5)*q.w,-v);put((r3-.5)*q.w,hd+3);put(hw+2.5,0);}else{if(r3<.86)put((r2-.5)*q.w*.9,-v);if(r2<.45)put(hw+1.6,(r3-.5)*q.d*.7);if(r3>.35)put((r3-.5)*q.w*.8,hd+1.2);}
   const tone=r2<.62?0:r2<.86?1:2,lev=.55+.75*r3,o=((i>>8)*W_+(i&255)*5)*4,l=k=>L[k]||[999,999];T.set([q.x,q.z,cos(q.rot),sin(q.rot), hw,hd,q.seed,q.type, D,F,st,q.h, ...l(0),...l(1), ...l(2),tone,lev],o);
   return{q,i,D,F,st,L,tone,lev};});
  const cell=new Uint8Array(n*4);for(let o=0;o<n;o++){cell[o*4]=A[o]&255;cell[o*4+1]=A[o]>>8;cell[o*4+2]=B[o]&255;cell[o*4+3]=B[o]>>8;}
  this.map=tex2D(nx,nz,gl.RGBA8,{nearest:true});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,nx,nz,gl.RGBA,gl.UNSIGNED_BYTE,cell);
  this.tab=tex2D(W_,H_,gl.RGBA32F,{nearest:true});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,W_,H_,gl.RGBA,gl.FLOAT,T);return this;},
 uni(){this.make();return{uYard:this.map,uLots:this.tab};},
 GL:`uniform sampler2D uYard,uLots;
float box2(vec2 p,vec2 h){vec2 g=abs(p)-h;return length(max(g,0.))+min(max(g.x,g.y),0.);}
float inn(float d,float fw){return clamp(.5-d/max(fw,1e-3),0.,1.);}
struct YL{vec4 a,b,c,l,m;vec2 q;float d;};
YL yl(int i,vec2 p){YL r;ivec2 k=ivec2((i&255)*5,i>>8);r.a=texelFetch(uLots,k,0);r.b=texelFetch(uLots,k+ivec2(1,0),0);r.c=texelFetch(uLots,k+ivec2(2,0),0);r.l=texelFetch(uLots,k+ivec2(3,0),0);r.m=texelFetch(uLots,k+ivec2(4,0),0);
 vec2 e=p-r.a.xy;r.q=vec2(r.a.z*e.x-r.a.w*e.y,r.a.w*e.x+r.a.z*e.y);r.d=box2(r.q,r.b.xy);return r;}
// a parked car from above: body, the dark ring of its windows round the roof
vec4 yCar(vec2 p,float s,float fw){float a=inn(box2(p,vec2(.64,1.86))-.25,fw);vec3 c=s<.28?vec3(.58,.60,.63):s<.5?vec3(.27,.29,.33):s<.7?vec3(.045,.05,.06):s<.82?vec3(.06,.11,.25):s<.92?vec3(.34,.045,.045):vec3(.46,.38,.25);
 float win=inn(box2(p-vec2(0.,.12),vec2(.68,1.18)),fw)-inn(box2(p-vec2(0.,.02),vec2(.55,.66)),fw);return vec4(mix(c,vec3(.015,.02,.035),clamp(win,0.,1.)),a);}
// colour of the ground at P; li: light that falls on it from windows and lamps; em: what shines itself; k: how much of the place belongs to a plot. r: metres to the next road, fw: metres of a pixel
vec3 yards(vec3 P,float fw,float r,out vec3 li,out vec3 em,out float k){
 k=0.;li=vec3(0.);em=vec3(0.);ivec4 t=ivec4(texelFetch(uYard,ivec2((P.xz-uBox.xy)*.5),0)*255.+.5);int i=t.x+256*t.y,j=t.z+256*t.w;if(i>65000)return vec3(0.);
 YL A=yl(i,P.xz);float dB=40.;if(j<65000){YL B=yl(j,P.xz);if(B.d<A.d){YL T=A;A=B;B=T;i=j;}dB=B.d;}
 float v=max(A.d,0.),edge=(dB-v)*.5,sd=A.b.z,s1=fract(sd*71.3),s2=fract(sd*313.7),st=A.c.z,D_=A.c.x;vec2 q=A.q,h=A.b.xy,g=abs(q)-h;bool lat=g.x>g.y;float u=lat?q.y:q.x,hu=lat?h.y:h.x,back=!lat&&q.y<0.?1.:0.,front=!lat&&q.y>0.?1.:0.;
 k=1.-smoothstep(13.,21.,v);float near=1.-smoothstep(.55,1.5,fw),w=mix(n2(P.xz*.9+sd*17.),.5,smoothstep(.5,1.6,fw)),w2=n2(P.xz*.11+sd*40.);
 vec3 slab=mix(vec3(.30,.285,.255),vec3(.235,.225,.225),s1),asph=vec3(.078,.080,.092),lawn=mix(vec3(.026,.058,.020),vec3(.070,.110,.038),n2(P.xz*.33+7.))*(.7+.6*w),bush=vec3(.016,.040,.016)*(.5+1.3*w),al;
 // slabs with their joints
 vec2 sq=abs(fract(q/1.25)-.5)*1.25;slab*=(.82+.30*h12(ivec2(floor(q/1.25))+i))*(1.-.45*(1.-inn(max(sq.x,sq.y)-.60,fw))*near)*(.78+.40*w2);al=slab;
 if(st<.5){al*=.8;}
 else if(st<1.5){ // bays along the wall, a second row on the far side when there is room
  al=asph*(.75+.5*w2);float n_=back*step(abs(u),hu-.6);
  for(int e=0;e<2;e++){if(e==1&&D_<12.5)break;float vb=e==0?v-3.9:v-(D_-3.6),bw=2.6,ci=floor(u/bw+float(e)*.5),cu=(fract(u/bw+float(e)*.5)-.5)*bw,hs=h12(ivec2(int(ci)+64+e*31,i));
   al=mix(al,vec3(.40),inn(abs(abs(cu)-bw*.5)-.05,fw)*step(abs(vb),2.4)*n_*near*.8);
   if(hs<.70){vec4 c=yCar(vec2(cu+(fract(hs*37.)-.5)*.3,(vb+(fract(hs*91.)-.5)*.5)*(e==0?1.:-1.)),fract(hs*9.7),fw);al=mix(al,c.rgb,c.a*n_*near);al*=1.-.55*n_*near*inn(box2(vec2(cu,vb),vec2(.95,2.1))-.25,max(fw,.35))*(1.-c.a);}
   al=mix(al,vec3(.16,.165,.18),(1.-near)*n_*.6*step(abs(vb),2.3));}}
 else if(st<2.5){ // a lawn with beds of bushes, a gravel path from the door through it
  al=mix(lawn,bush,smoothstep(.54,.60,n2(P.xz*.21+sd*90.))*smoothstep(1.,1.8,v));float pth=abs(u-(s1-.5)*hu-1.8*sin(v*.33+sd*30.));al=mix(al,vec3(.33,.285,.22)*(.8+.4*w),inn(pth-.7,fw)*(1.-front*.3));}
 else if(st<3.5){ // a paved court, planters and parasols on it
  vec2 tq=q/.62;al=mix(vec3(.27,.120,.068),vec3(.33,.28,.215),step(.5,s1))*(.74+.36*mix(h12(ivec2(floor(tq))+i*3),.5,smoothstep(.2,.7,fw)))*(.8+.4*w2);
  vec2 gq=q/4.3+sd*9.,gi=floor(gq);float hh=h12(ivec2(gi)+i*7+300);vec2 o_=(gq-gi-.5)*4.3-(h22(ivec2(gi)+i*5+90)-.5)*1.5;float dd=length(o_),ok=step(1.9,v)*step(1.4,edge)*step(2.,r);
  if(ok>0.){if(hh<.36){al=mix(al*(1.-.4*inn(dd-1.25,max(fw,.5))),bush*1.5,inn(dd-.95,fw));}else if(hh<.60){float a=inn(dd-1.35,fw),seg=step(.5,fract(atan(o_.y,o_.x)*1.2732));al=mix(al*(1.-.45*inn(length(o_-vec2(.4))-1.4,max(fw,.4))),mix(vec3(.60,.56,.47),s2<.4?vec3(.42,.075,.05):s2<.7?vec3(.06,.16,.26):vec3(.60,.56,.47),mix(seg,.5,smoothstep(.3,1.,fw)))*(1.-.28*dd/1.35),a);li+=vec3(.55,.33,.15)*exp(-dd*dd*.35);}}}
 else if(st<4.5){ // the square round a tower: bands in the paving, trees in round beds, a line of light in the ground
  al=slab*mix(1.,.62,step(.5,fract((abs(q.x)-h.x)*.21))*.6)*1.05;vec2 gq=q/6.4,gi=floor(gq);vec2 o_=(gq-gi-.5)*6.4;float dd=length(o_),ok=step(3.4,v)*step(1.6,edge)*step(2.5,r)*step(h12(ivec2(gi)+i*7+300),.55);
  al=mix(al,vec3(.36,.33,.29),inn(abs(dd-1.7)-.16,fw)*ok);al=mix(al,bush*1.4,inn(dd-1.54,fw)*ok);float ln=inn(abs(v-2.5)-max(.07,fw*.4),fw)*min(1.,.14/max(fw,.07));em+=vec3(.95,.80,.58)*1.1*ln*step(s2,.7);li+=vec3(.75,.62,.45)*.45*exp(-pow((v-2.5)/1.3,2.))*step(s2,.7);}
 else if(st<5.5){ // garden with a pool in its deck, hedges, a drive
  al=mix(lawn,bush,smoothstep(.55,.61,n2(P.xz*.19+sd*90.))*smoothstep(2.6,3.4,v));al=mix(al,slab*1.1,inn(v-2.2,fw));float vc=h.y+max(min(D_*.5,8.),4.6);vec2 o_=q-vec2((s1-.5)*h.x*.8,-vc),hp=vec2(4.2+2.*s2,1.9);
  if(D_>7.||A.b.w>3.5&&A.b.w<4.5){float dd=box2(o_,hp);al=mix(al,vec3(.30,.20,.12)*(.75+.5*mix(step(.5,fract(o_.x*3.)),.5,smoothstep(.1,.4,fw))),inn(dd-1.5,fw));al=mix(al,vec3(.42,.40,.36),inn(dd-.25,fw));float a=inn(dd,fw),ca=n2(P.xz*1.9+uT*.35)*.6+n2(P.xz*3.7-uT*.3)*.4;em+=mix(vec3(.012,.17,.20),vec3(.03,.33,.37),ca)*(.75+.35*exp(-dot(o_-vec2(hp.x,0.),o_-vec2(hp.x,0.))/18.))*a;al*=1.-.9*a;li+=vec3(.015,.15,.17)*exp(-max(dd,0.)/1.6)*(1.-a);}
  float dr=abs(q.x-h.x*.55);al=mix(al,vec3(.25,.22,.19),inn(dr-1.6,fw)*front);}
 else if(st<6.5){ // the shop below reaches out behind the house: its flat roof, with skylights and boxes on it
  float dep=min(D_*.66,8.),e=max(v-dep,abs(u)-hu+.3);float a=inn(e,fw)*back;vec3 rf=mix(vec3(.17,.165,.175),vec3(.115,.12,.135),s1)*(.75+.5*w2)*(.85+.3*w);vec2 gq=vec2(u,v)/vec2(4.6,3.2),gi=floor(gq),gf=(gq-gi-.5)*vec2(4.6,3.2);float hh=h12(ivec2(gi)+i*7+50);
  float bx=inn(box2(gf,vec2(.95,.62)),fw);rf=mix(rf,hh<.34?vec3(.02):vec3(.36,.36,.38),bx*step(hh,.62)*step(1.2,v)*step(v,dep-1.2));em+=vec3(1.,.70,.40)*(.5+1.2*fract(hh*77.))*bx*step(hh,.34)*step(1.2,v)*step(v,dep-1.2)*a;rf=mix(rf,vec3(.40,.38,.35),inn(abs(e+.2)-.2,fw));al=mix(al*(1.-.5*inn(e-1.6,1.5)*back),rf,a);}
 else if(st>7.5){ // the garden round a villa on the slope: grass, beds, the drive
  al=mix(lawn,bush,smoothstep(.52,.58,n2(P.xz*.17+sd*90.)));float dr=abs(q.x-h.x-3.4-.8*sin(q.y*.2+sd*9.));al=mix(al,vec3(.27,.235,.20)*(.8+.4*w),inn(dr-1.5,fw)*(1.-smoothstep(12.,18.,v)));al=mix(al,slab,inn(v-1.6,fw));}
 else{ // a playing field under its lamps
  vec2 o_=q+vec2(0.,h.y+D_*.5),hp=vec2(min(h.x,13.),D_*.5-1.2);float dd=box2(o_,hp),L_=min(min(abs(abs(o_.x)-hp.x+.5),abs(abs(o_.y)-hp.y+.5)),min(abs(o_.x),abs(length(o_)-1.8)));L_=dd<-.4?L_:9.;al=mix(al,s1<.45?vec3(.24,.085,.05):s1<.75?vec3(.05,.13,.20):vec3(.05,.15,.07),inn(dd,fw)*back);al=mix(al,vec3(.62),inn(L_-.05,fw)*near*back);li+=vec3(.95,.90,.80)*.75*inn(dd-2.,4.)*back;}
 // along the houses a strip of slabs, between two plots a wall or a hedge
 al=mix(al,slab,inn(v-1.1,fw)*(st>5.5&&st<6.5?1.-back:1.));if(j<65000&&st>.5){float hg_=fract(sd*17.+float(j)*.37);al=mix(al,hg_<.5?bush*1.3:vec3(.38,.34,.29),inn(edge-(hg_<.5?.42:.17),fw)*smoothstep(1.,1.6,v));}
 al=mix(al,slab*1.1,(1.-smoothstep(1.4,1.9+fw,r))*(1.-smoothstep(0.,1.,-r)));
 // light: out of the windows of the ground floor, from small lamps on the walls, from the lamps of the plot
 vec3 warm=vec3(1.,.62,.30);float win=mix(smoothstep(.35,.65,n2(vec2(u*.45+sd*60.,1.5))),.5,smoothstep(1.,3.,fw));li+=warm*(.42*exp(-v/2.4)*(.15+1.35*win)*step(s2,.86)+.075*exp(-v/8.));
 {float sp=6.5+3.*s1,du=(fract(u/sp+s2)-.5)*sp;li+=warm*.75*mix(exp(-(du*du+v*v)/5.),.30*exp(-v/2.5),smoothstep(2.,5.,fw))*step(s1,.62);}
 vec3 tone=A.m.z<.5?vec3(1.,.60,.28):A.m.z<1.5?vec3(1.,.80,.56):vec3(.80,.92,.86);for(int e=0;e<3;e++){vec2 lp=e==0?A.l.xy:e==1?A.l.zw:A.m.xy;if(lp.x>900.)continue;vec2 o_=q-lp;float d2=dot(o_,o_);li+=tone*A.m.w*(1.25*exp(-d2/8.)+.20*exp(-d2/55.));}
 return al;}
`};
