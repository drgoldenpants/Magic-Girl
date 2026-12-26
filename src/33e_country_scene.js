// ---------- the country (journey only), drawn: ground, grass, flowers, sky with the sea at its edge ----------
// Programs of scene K where they fit; its own are the ground (three kinds of blossom) and the sky (which goes all the way round and has the sea on the right).
// drifts of flowers: how much white/pink, yellow and red/blue grows where, by picture of the way
const CFLOW=[[2340,.86,.26,.06],[2470,.74,.30,.05],[2520,.40,.22,.0],[2600,.36,.24,.0],[2700,.38,.24,.05],[2780,.34,.22,.16],[2850,.34,.20,.32],[2990,.34,.22,.40]];
const CPINK=[[2340,.86],[2470,.80],[2515,.42],[2600,.18],[2740,.14],[2820,.40],[2990,.55]];   // how much of the white is pink
const FS_CGD=G_D+KGL+LANDV+`in vec2 vP;in vec3 vW,vN,vK;in vec4 vA,vB,vS,vT;uniform sampler2D uTile,uCov,uCo2;uniform vec3 uHz;uniform vec4 uHzK,uCr;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){if(vT.w>.5)discard;vec3 n=normalize(vN);float d=distance(vW,uEye);vec2 g=vW.xz;vec3 av=max(textureLod(uTile,vec2(.5),9.).rgb,.02),t1=texture(uTile,g*.25).rgb/av,t2=texture(uTile,vec2(.8*g.x+.6*g.y,-.6*g.x+.8*g.y)*.083+.37).rgb/av;
 vec4 cv=texture(uCov,(g-uCr.xy)*uCr.zw),fl=texture(uCo2,(g-uCr.xy)*uCr.zw);float nr=1.-smoothstep(20.,32.,abs(vP.x));cv=mix(vec4(vS.xy,vT.x,vT.y),cv,nr);
 vec4 a=texture(uNz,vP*vec2(.090,.030)),b=texture(uNz,g*.21+.4),e=texture(uNz,g*.83+.7),c4=texture(uNz,g*.011+.2);float far=smoothstep(10.,45.,d);
 vec3 c=D(vK.r,vK.g,vK.b);c*=mix(t1*mix(vec3(1.),t2,.6),mix(vec3(1.),t2,.45*(1.-smoothstep(60.,160.,d))),smoothstep(8.,34.,d));
 float s1=(a.r-.5)*1.4+(b.g-.5)*1.7;c*=1.+far*(.36*s1+.24*(c4.r-.5));c=mix(c,c*vec3(1.22,1.05,.62),far*clamp((c4.b-.45)*2.6,0.,1.)*.55);c*=mix(vec3(.30,.46,.42),vec3(1.56,1.42,1.20),clamp(mix(.5,cv.b,mix(.5,1.,far))+(e.g-.5)*.9*(1.-.6*far),0.,1.));
 // trodden and dry places, bare earth between the tufts
 c=mix(c,D(206.,200.,132.)*(.7+.6*e.r),cv.a*.5);{float br=max(vT.z,nr*(1.-fl.a));br=smoothstep(.18,.70,br+.35*(e.b-.5)*step(.02,br));vec3 er=mix(D(158.,128.,88.),D(196.,172.,130.),smoothstep(.35,.7,b.a))*(.55+.55*e.g+.35*t1.g);c=mix(c,er,br);}
 float w=clamp(cv.r*(1.+1.5*(a.g-.5)+1.7*(b.b-.5))*1.25-.10,0.,1.)*mix(.55,1.,smoothstep(3.,18.,d)),y=clamp(cv.g*(1.+2.*(a.b-.5)+1.6*(b.r-.5))*1.5-.04,0.,1.)*mix(.5,1.,smoothstep(3.,18.,d)),sp=smoothstep(.46,.60,e.r*.55+b.a*.45);
 {float hid=smoothstep(45.,190.,d),pt=smoothstep(.50,.66,c4.r*.45+a.b*.55);w*=mix(1.,.10+.34*pt,hid);y*=mix(1.,.25+.45*pt,hid);fl.g*=mix(1.,.06+.40*pt*step(0.,.5-max(abs((g.x-uCr.x)*uCr.z-.5),abs((g.y-uCr.y)*uCr.w-.5))),hid);}   // far off and seen from low down the flowers hide between the blades, only thick patches show (none beyond the edge of the map): spread evenly, blue and white ones would make the slope pale and grey
 c=mix(c,mix(D(236.,241.,236.),D(232.,142.,176.),fl.r)*(.80+.40*e.g),w*mix(.80,.62*sp+.30,1.-far));c=mix(c,D(232.,198.,58.)*(.85+.3*e.g),y*mix(.80,.6*sp+.3,1.-far));c=mix(c,mix(D(206.,40.,30.),D(96.,92.,200.),step(.5,fl.b)),fl.g*mix(.5,.36*sp+.1,1.-far));
 float sd=rsh(vW),cs=csh(g),nl=max(0.,dot(n,uL));nl=mix(nl,max(nl,.42),smoothstep(45.,190.,d));/* blades stand up into the light also on a slope that looks away */c*=(uAmb*mix(.86,.62,cs)+uSunC*nl*.80*cs*vS.z)*mix(.45,1.,sd);c=mix(c,uHz*mix(vec3(.50,.62,.66),vec3(1.),cs),uHzK.x*mix(.55,1.,cs)*(1.-exp(-d*uHzK.y)));/* under the shadow of a cloud the air is dark too: bright haze there would turn a green slope grey */oC=vec4(c,1.);oV=velo(vA,vB);}`;
const FS_CSK=G_D+G_CAM+`in vec2 uv;uniform sampler2D uSky,uLand,uNz;uniform vec4 uX,uCl;uniform sampler2D uBy,uByI;uniform float uByK;vec3 iv(vec3 c){c=c*(255./256.)+.5/256.;return vec3(texture(uByI,vec2(c.r,.5)).r,texture(uByI,vec2(c.g,.5)).g,texture(uByI,vec2(c.b,.5)).b);}
// the painted sky is 156 degrees wide: beyond it goes on with other parts of itself
vec3 sk0(float az,float el){return textureLod(uSky,vec2((az+72.)/156.,(38.-max(el,-.6))/39.),0.).rgb;}
// where two parts overlap only the blue goes over from one to the other; a cloud of either stays whole
vec3 skyM(vec3 a,vec3 b,float w){float ca=smoothstep(.36,.58,min(a.r,a.g)),cb=smoothstep(.36,.58,min(b.r,b.g));return mix(a,b,clamp(w+cb*(1.-ca)-ca*(1.-cb),0.,1.));}
vec3 skyT(float az,float el){el=min(el,37.6);vec3 a=sk0(clamp(az,-71.,83.),el);if(az>66.)a=skyM(a,sk0(az-137.,el),smoothstep(66.,82.,az));if(az<-50.)a=skyM(sk0(min(az+137.,83.),el),a,smoothstep(-70.,-56.,az));return a;}
float cloudy(vec3 t){return smoothstep(.42,.80,min(t.r,t.g));}
layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;void main(){vec3 d=camRay(uv);float az=degrees(atan(d.x,-d.z)),el=degrees(asin(d.y));vec3 t=min(skyT(az,el)*255.,vec3(247.));vec3 c=D(t.r,t.g,t.b);
 if(el>-.5){float m=cloudy(t/255.);if(m>.01){float h=.55+el*.045,k=.6*cloudy(skyT(az-h*.45,min(el+h,37.5)))+.4*cloudy(skyT(az-h*1.1,min(el+h*2.4,37.5)));
   c*=mix(vec3(1.),mix(vec3(1.10,1.07,1.01),vec3(.56,.67,.84),smoothstep(.20,.85,k)),m*smoothstep(-.5,2.5,el));}}
 // the sea: a plane far below, dark blue near, pale at the edge of the sky; wind and shadows of clouds on it
 if(el<.05){float D_=70./max(-d.y,.0004);vec2 p=d.xz*D_;float fz=1.-exp(-D_/5200.);float w1=textureLod(uNz,p*.0021+uCl.xy*.5,1.).r,w2=textureLod(uNz,p*vec2(.013,.009)+uCl.xy,log2(max(1.,D_/900.))).g,w3=textureLod(uNz,p*vec2(.052,.036)-uCl.xy*2.,log2(max(1.,D_/260.))).b;
  vec3 s=mix(D(40.,104.,150.),D(66.,142.,178.),smoothstep(.3,.7,w1));s*=1.+(.4*(w2-.5)+.5*(w3-.5))*(1.-fz);s+=vec3(.5,.55,.55)*smoothstep(.70,.80,w3)*smoothstep(1500.,300.,D_)*.5;
  s=mix(s,D(168.,204.,226.),smoothstep(.35,1.,fz)*.86);c=mix(c,s,smoothstep(.05,-.02,el));}
 float A=dot(d.xz,d.xz),B=dot(uX.xz,d.xz),C=dot(uX.xz,uX.xz)-uX.w*uX.w;vec3 P=uX.xyz+d*(sqrt(B*B-A*C)-B)/A;float pa=degrees(atan(P.x,-P.z)),pe=degrees(atan(P.y,length(P.xz)));
 // towards the sea the ranges sink and end in capes: the land is drawn lower and lower and stops at a shore
 float q=smoothstep(38.,76.,pa),lo=mix(1.,.10,q),fin=smoothstep(79.,75.,pa),x=pa<-44.?-88.-pa:pa;x=x<-90.?x+90.:x;float e0=pe/lo;vec2 u=vec2((x+46.)/128.,(8.-e0)/26.);
 vec4 l=textureLod(uLand,vec2(clamp(u.x,.002,.998),clamp(u.y,.004,.996)),0.);if(u.y>0.&&fin>0.){vec3 e=l.rgb*255.;vec3 f=D(e.r,e.g,e.b);float y=u.y*26.,a=textureLod(uNz,vec2(u.x*2.1,1.9/(y*.16+.35))+uCl.xy*1.6,2.).r*.65+textureLod(uNz,vec2(u.x*5.3,4.1/(y*.16+.35))+uCl.xy*2.7+.4,1.).r*.35;f*=mix(vec3(1.),mix(vec3(.60,.70,.86),vec3(1.12,1.09,1.),smoothstep(.40,.58,a)),.85);
  f=mix(f,D(150.,190.,216.),.45*q);float sh=mix(-34.,-2.2,smoothstep(34.,66.,pa+1.2*sin(pa*.55)+.5*sin(pa*1.9)+.2*sin(pa*5.3))),in_=smoothstep(sh-.10,sh+.10,pe)*fin;float surf=(1.-smoothstep(.0,.10,abs(pe-sh)))*smoothstep(-40.,-20.,sh)*step(pa,78.);c=mix(c,f,l.a*in_);c=mix(c,D(228.,238.,240.),surf*.6);}
 if(uByK>0.)c=mix(c,iv(clamp(textureLod(uBy,uv,0.).rgb,0.,1.)),uByK);
 oC=vec4(c,1.);oV=vec4(velDir(d),3e4,1.);}`;
const COUNTRYSCENE={__proto__:SCENES.K,film:SCENES.K,grade:{bloom:.05,th:2.2,vig:.10,con:.03,sat:1.04,ca:.003},
 init(q){Land.init();const C_=COUNTRY,LO=q<1;this.N=LO?4:8;const K=SCENES.K;
  this.sky=new Prog('csk2',FS_CSK);this.skt=assetTex('k_sky.webp',{mips:false});this.lnt=assetTex('k_land.webp',{mips:false});
  this.gnd=new Prog('cgd2',FS_CGD,VS_KGND);this.gp=new Prog('kgrs',FS_KCOL,VS_KGRS);this.fp=new Prog('kflw',FS_KCOL,VS_KFLW);this.crs=new Prog('kcrs',FS_KCRS);this.pp=new Prog('kpts',FS_KPTS,VS_KPTS);
  this.shw=new RT(W,H,1);this.sh2=new RT(W,H,1);this.sft=new RT(W,H,1);this.acc=new RT(W,H,1);
  this.shp=new Prog('kshp','in vec2 uv;uniform sampler2D uC;uniform vec3 uK;out vec4 o;void main(){float s=smoothstep(.04,.80,1.-texture(uC,uv).r);o=vec4(mix(vec3(1.),uK,s),1.);}');
  this.add=new Prog('kadd','in vec2 uv;uniform sampler2D uC;uniform float uK;out vec4 o;void main(){o=vec4(texture(uC,uv).rgb*uK,uK);}');
  {const n=new RT(256,256,1,{mips:true,repeat:true,fmt:gl.RGBA8});n.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(new Prog('knz2',`in vec2 uv;out vec4 o;float h(ivec2 p,int m,int s){p=((p%m)+m)%m;uint n=uint(p.x+s*71)*1597334673u^uint(p.y+s*37)*3812015801u;n=(n^(n>>15))*2246822519u;return float((n^(n>>13))>>8)*5.9604645e-8;}
float n(vec2 x,int m,int s){x*=float(m);vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);ivec2 p=ivec2(i);return mix(mix(h(p,m,s),h(p+ivec2(1,0),m,s),f.x),mix(h(p+ivec2(0,1),m,s),h(p+ivec2(1,1),m,s),f.x),f.y);}
float fb(int m,int s){float a=.5,r=0.,t=0.;for(int i=0;i<5;i++){r+=a*n(uv,m,s+i);t+=a;a*=.55;m*=2;}return r/t;}
void main(){vec4 v=vec4(fb(5,1),fb(9,20),fb(7,40),fb(16,60));o=clamp((v-.5)*1.55+.5,0.,1.);}`),{});gl.bindTexture(gl.TEXTURE_2D,n.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4);this.nz=n.tex[0];}
  const nz=(x,z,s,o=0)=>noise3(x*s+o,7.3+o,z*s+o)*.6+noise3(x*s*2.1+o+9,3.1,z*s*2.1)*.4,F=this.fd=new COUNTRY.Field();F.build();
  const way=(x,z)=>F.way(x,z),near=(x,z)=>abs(way(x,z)[0]);
  const life=this.life=COUNTRYLIFE&&COUNTRYLIFE.plan?COUNTRYLIFE.plan(F):null,shade=(x,z)=>life?life.shade(x,z):1,bare=(x,z)=>life?life.bare(x,z):0;
  // what grows at a place: w white and pink, y yellow, x red and blue, p how much of w is pink here, b red or blue, sh light and dark tussocks, dry, st straw
  const zone=(x,z)=>{const[l,f]=way(x,z),a=abs(l),m=spline(CFLOW,f),n1=nz(x,z,.055,3),n2=nz(x,z,.060,41),n3=nz(x,z,.050,77),k1=nz(x,z,.42,21),k2=nz(x,z,.47,55),k3=nz(x,z,.50,91),fine=nz(x,z,1.3,11),bk=F.beyond(x,z)?1:bare(x,z);
   // under her way the colours stand mixed in small tufts: whole carpets of one colour would flash past below the lens
   const mx=sstep(11,4,a)*sstep(2560,2760,f),g=(n,k,m)=>sstep(.78-.42*m,mix(.92,1.02,mx)-.42*m,n*mix(.60,.14,mx)+k*mix(.40,.16,mx)+(mx?nz(x,z,2.3,400+m*90)*.78*mx:0)+(fine-.5)*.10)*(1-bk);
   return{f,w:g(n1,k1,m[0]),y:g(n2,k2,m[1])*.9,x:g(n3,k3,m[2])*.8,p:sstep(.42,.58,nz(x,z,.09,140)*.7+fine*.3+(spline(CPINK,f)[0]-.5)*.9),b:mix(nz(x,z,.13,170),nz(x,z,1.6,170),mx)>.54?1:0,sh:clamp(.45+mix(1,.35,mx)*1.5*(nz(x,z,.30,130)-.5)+mix(1,.45,mx)*2.4*(nz(x,z,.9,150)-.5)),dry:clamp(.45+1.1*(nz(x,z,.21,3)-.5)),st:sstep(.60,.72,nz(x,z,.13,210)*.6+nz(x,z,.7,230)*.4)*.8,bk};};
  // the green: one palette from the wood to the cliff
  const GR=[[96,150,58],[128,176,74],[166,198,96],[190,204,116]],plan=(x,z)=>{const u=clamp((nz(x,z,.021,300)*.55+nz(x,z,.075,330)*.45-.5)*2.6+.5)*3,i=min(u|0,2),t=u-i;return GR[i].map((v,c)=>mix(v,GR[i+1][c],t));};
  F.mesh((x,z)=>{const far=near(x,z)>150,k=far?{w:.2,y:.1,sh:.5,st:0,bk:0}:zone(x,z);return[k.w,k.y,far?1:shade(x,z),0,k.sh,k.st,k.bk*.8,F.beyond(x,z)?1:0];},plan);F.build();
  {const A=F.pc;gl.bindVertexArray(F.vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,A,gl.STATIC_DRAW);gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,2,gl.FLOAT,false,8,0);gl.bindVertexArray(null);}
  // the same plan as a finer picture for the ground close by
  {const s=LO?.6:.42,x0=-75,z0=-385,w=Math.ceil(235/s),h=Math.ceil(520/s),a=new Uint8Array(w*h*4),a2=new Uint8Array(w*h*4).fill(255);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+(i+.5)*s,z=z0+(j+.5)*s;if(near(x,z)>34)continue;const k=zone(x,z),o=(j*w+i)*4;a[o]=k.w*255;a[o+1]=k.y*255;a[o+2]=k.sh*255;a[o+3]=k.st*255;a2[o]=k.p*255;a2[o+1]=k.x*255;a2[o+2]=k.b*255;a2[o+3]=255*(1-k.bk);}
   const tx=d=>{const t=tex2D(w,h,gl.RGBA8,{mips:true});gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);return t;};this.cov=tx(a);this.co2=tx(a2);this.cr=[x0,z0,1/(w*s),1/(h*s)];}
  const R=rng(5130),L=this.L=azel(-52,58),col=(c,k=1)=>D(c[0],c[1],c[2],k),up=(L,k)=>L.map(c=>c.map(v=>v*k)),
   WH=up([[1.12,1.21,1.24],[1.02,1.13,1.21],[1.18,1.24,1.23]],1.45),YE=up([[1.12,.86,.045],[1.02,.74,.03],[1.18,.95,.15]],1.15),PK=up([[1.05,.34,.55],[.95,.24,.46],[1.12,.52,.68]],1.25),RD=up([[.92,.035,.03],[.80,.02,.03],[.95,.09,.03]],1.15),BL=up([[.12,.17,.85],[.20,.16,.80],[.32,.20,.88]],1.15);
  const pal=(k,s)=>s===1?YE:s===2?(k.b?BL:RD):R()<k.p?PK:WH;
  const gcol=(k,x,z)=>{const v=(.78+.44*R())*mix(.40,1.48,k.sh)*mix(.45,1,shade(x,z)),t=R(),q=R(),b=(.55+.35*R())*mix(.45,1,shade(x,z)),P=col(plan(x,z));if(q<k.w*.45)return pal(k,0)[R()*3|0].map(a=>a*b*.72);if(1-q<k.y*.45)return YE[R()*3|0].map(a=>a*b*.9);if(R()<k.st*.5)return[.80*b,.84*b,.44*b];return[P[0]*v*mix(.66,1.10,t)*mix(.50,1.22,k.sh),P[1]*v*mix(.92,1.05,t),P[2]*v*mix(.56,.95,R())];};
  const g1=new Cells(4,12),g2=new Cells(6,12),g3=new Cells(10,12),fw=new Cells(4,12),fy=new Cells(4,12),pt=new Cells(6,8),pf=new Cells(12,8),dn=LO?.6:1,big=1/Math.sqrt(dn);
  const cells=(s,dmax,fn)=>{for(let j=floor(-400/s);j<=150/s;j++)for(let i=floor(-90/s);i<=180/s;i++){const dp=near((i+.5)*s,(j+.5)*s),f=way((i+.5)*s,(j+.5)*s)[1];if(dp<dmax&&f>2352)fn(i*s,j*s,dp);}};
  const blade=(C,n,x0,z0,s,h0,h1)=>{for(let i=0;i<n;i++){const x=x0+R()*s,z=z0+R()*s,k=zone(x,z);if(k.bk>=1||R()<k.bk*.95)continue;const g=F.grad(x,z),c=gcol(k,x,z);C.add(x,z,[x,F.at(x,z)-.03,z,h0+(h1-h0)*R()*R()*1.5,g[0],g[1],R()*TAU,R(),c[0],c[1],c[2],k.dry]);}};
  cells(4,18,(x,z,dp)=>blade(g1,(dp<11?24:14)*16*dn,x,z,4,.18,.46));cells(6,56,(x,z,dp)=>blade(g2,(dp<30?9:6)*36*dn,x,z,6,.24,.54));cells(10,120,(x,z,dp)=>{if(dp>18)blade(g3,1.6*100*dn,x,z,10,.36,.76);});
  // blossom stands in cushions and as single flowers in between
  cells(4,62,(x0,z0,dp)=>{const m_=spline(CFLOW,way(x0+2,z0+2)[1]),far=dp>17;for(let s=0;s<3;s++){const key='wyx'[s],nn=16*[4.2,5.2,3.6][s]*(far?.8:1);
    for(let q=0;q<nn;q++){const cx=x0+R()*4,cz=z0+R()*4,k=zone(cx,cz),cv=k[key];if(k.bk>=1)continue;if(R()>-Math.log(1-min(cv,.88))/2.1*1.5+(s===2?.10:.05)*m_[s]*(1-k.bk))continue;const r=.10+.30*R()*R(),e=1+1.2*R(),an=R()*PI,ca=cos(an),sa=sin(an),ar=PI*r*r*e,
      put=(C,dens,rec)=>{const n=max(dens*ar*(.8+.4*R()),R()*1.4);for(let i=0;i<n;i++){const a=R()*TAU,t=Math.pow(R(),.72)*1.45,u=cos(a)*t*r,v=sin(a)*t*r*e,x=cx+ca*u-sa*v,z=cz+sa*u+ca*v;if(k.f>2895&&F.beyond(x,z))continue;C.add(x,z,rec(x,z,1-t*t*.7));}},
      T_=pal(k,s),tn=(.90+.14*R())*mix(.5,1,shade(cx,cz)),tall=s===2?.14:0,sz=s===2?1.25:1;
     if(dp<15)put(s===1?fy:fw,(s===1?120:120)*dn,(x,z,m)=>{const c=T_[R()*3|0],v=tn*(.72+.40*R()),h=.17+tall+.09*m+.14*R();return[x,F.at(x,z)+h,z,((s===1?.040:.046)+.024*R())*big*sz,(R()-.5)*.9+L[0]*.35,(R()-.5)*.9+L[2]*.35,R()*TAU,R(),c[0]*v,c[1]*v,c[2]*v,.32+tall];});
     put(pt,(far?54:80)*dn,(x,z,m)=>{const c=T_[R()*3|0],v=tn*(.70+.42*R());return[x,F.at(x,z)+.17+tall+.08*m+.10*R(),z,((far?.074:.056)+.034*R())*big,c[0]*v,c[1]*v,c[2]*v,R()];});}}});
  // petals and bits of grass in the air
  for(let f=2380;f<2930;f+=.25){const n=(.5+.9*sstep(.5,.75,noise3(f*.03,1.1,2.2)))*.25*5;for(let q=n+R();q>=1;q--){const p=C_.ground(f+9),a=R()*TAU,r=1.6+9*Math.sqrt(R()),x=p[0]+cos(a)*r,z=p[2]+sin(a)*r*.6,w=R()<.72,c=w?(R()<spline(CPINK,f)[0]?[1.1,.62,.78]:[1.1,1.15,1.12]):[.10,.26,.03];pf.add(x,z,[x,F.at(x,z)+.5+7*Math.pow(R(),.8),z,(w?.026:.030)+.026*R()*R(),c[0],c[1],c[2],R()*.7]);}}
  this.pf=pf.seal(7).gpu(null,[4,4]);
  const A=tuftGeo(12,3,rng(5));const wide=(n,seg,r,sp,ln,wd)=>{const g=tuftGeo(n,seg,r,sp,ln),v=g.v;for(let i=0;i<v.length;i+=12){if(i+6<v.length&&v[i+5]===-1&&v[i+11]===1){const mx=(v[i]+v[i+6])/2,mz=(v[i+2]+v[i+8])/2;for(const o of[i,i+6]){v[o]=mx+(v[o]-mx)*wd;v[o+2]=mz+(v[o+2]-mz)*wd;}}else i-=6;}return{v,sizes:[3,3],I:g.I};};
  this.g1=g1.seal(7).gpu({v:A.v,sizes:[3,3],I:A.I},[4,4,4]);this.g2=g2.seal(7).gpu(wide(8,2,rng(6),.24,.6,2.1),[4,4,4]);this.g3=g3.seal(7).gpu(wide(9,1,rng(8),.55,.7,4.6),[4,4,4]);
  this.fw=fw.seal(7).gpu(Land.geo('daisy',[1,2]),[4,4,4]);this.fy=fy.seal(7).gpu(Land.geo('butter',[1,2]),[4,4,4]);this.pt=pt.seal(7).gpu(null,[4,4]);
  {const S=4,I=[],r=rng(99);for(let n=0;n<760;n++){const x=r()*S,z=r()*S,h=.26+.30*r(),sp=r()*TAU,v=.62+.66*r(),dr=r(),c=V.mix([.92,1.04,.62],[1.24,1.06,.80],dr);for(const a of[-S,0,S])for(const b of[-S,0,S])if(x+a>-1&&x+a<S+1&&z+b>-1&&z+b<S+1)I.push(x+a,0,z+b,h,0,0,sp,0,c[0]*v,c[1]*v,c[2]*v,dr);}
   const rt=new RT(LO?512:1024,LO?512:1024,1,{ms:4,depth:true,mips:true,repeat:true});rt.bind([.10,.15,.05,1]);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);const vt=[2/S,0,0,0, 0,0,-.05,0, 0,2/S,0,0, -1,-1,0,1],m=new Mesh(A.v,[3,3],A.I,I,[4,4,4]);Land.p.grs.use({uVP:vt,uPVP:vt,uEye:[S/2,40,S/2],uL:L,uSM:M.sc(0,0,0),uShM:Land.zero,uShA:0,uRng:[100,200,1,1],uSunC:[.95,.95,.95],uAmb:[.42,.42,.42],uHzK:[0,0,0,0],uHz:[0,0,0]});m.draw();rt.resolve();gl.bindTexture(gl.TEXTURE_2D,rt.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);this.tile=rt.tex[0];const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4);}
  const pn=new RT(64,32,1,{mips:true});pn.bind();gl.disable(gl.DEPTH_TEST);fsq(new Prog('kpn',G_D+'in vec2 uv;out vec4 o;void main(){float e=(uv.y-.5)*180.;vec3 c=mix(D(190.,222.,244.),D(58.,140.,226.),smoothstep(0.,34.,e));o=vec4(mix(D(150.,180.,96.),c,smoothstep(-6.,2.,e)),1.);}'),{});gl.bindTexture(gl.TEXTURE_2D,pn.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);this.pano={tex:pn.tex[0],range:[PI,-PI/2,PI/2]};
  if(life)COUNTRYLIFE.build(F,this);},
 at(f,g=f){const v=COUNTRY.view;if(v&&(CAMX||CAMO||SWING||1)){const m=v.w(f-v.f),q=v.w(g-v.f);return mkCam(m,[q[12],q[13],q[14]],v.F);}return COUNTRY.cam(f,g);},
 frame(f,t){return this.draw(f,t);},
 // where the eye stands before the painted distance (it moves on a little)
 far(f){const g=f<2560?2560-40*(1-exp((f-2560)/40)):f>2700?2700+60*(1-exp((2700-f)/60)):f;return[...spline(TRACKS.hills.far,g),60];},
 draw(f,t){const B=COUNTRY.view&&COUNTRY.view.beyond,SH=.085,N=this.N,P=POST,L=this.L,cam=this.at(f),pc=this.at(f-.5),F=this.fd,pf_=COUNTRY.pose(f);
  const it=riderItem(pf_,cam,pc,t,{uFlare:.18,uMod:[1,.85,1,1],uHairK:.45,uHairD:.45}),im=it.m,ks=KSUN,sL=V.norm([ks[0],1,-1.75]),sm=M.mul(Land.shadow([{...it,pm:im}],M.pt(im,[0,.25,.25]),1.9,sL,.055),M.tr(ks[0]*ks[1]-ks[2],0,-1.75*ks[1]));
  this.acc.bind([0,0,0,0]);
  for(let s=0;s<N;s++){const a=((s+.5)/N-.5)*SH,RB=.3,c=this.at(f+a*RB,f+a),p=this.at(f+(a-SH/N*.5)*RB,f+a-SH/N*.5),vis=frustum(c.vp),U={...camU(c,p,t),uL:L,uSM:sm,uShM:Land.sm.tex[0],uShA:0,uSunC:[1.16,1.11,.98],uAmb:[.43,.50,.58],uHz:D(176,206,206),uHzK:[.42,.0050,0,0],uPx:c.F*H*.5,uNz:this.nz,...LIVESKY.shade('K',null),uJl:0,uCl:[t*.009,t*.005,.0032,mix(.66,.14,sstep(2830,2950,f))]/* towards the rim the sky clears: the edge of a cloud's shadow would fall just where the coast begins */,uWnd:[.5,.25],uCov:this.cov,uCo2:this.co2,uCr:this.cr,uPk:0,uTn:[.74,.81,.90,0]};
   Land.rt.bind([0,0,0,0]);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(false);fsq(this.sky,{...U,uSky:this.skt,uLand:this.lnt,uX:this.far(f+a),uBy:B?B.tex:POST.black,uByI:B?B.inv:POST.black,uByK:B?B.k:0});gl.depthMask(true);
   this.gnd.use({...U,uTile:this.tile});F.draw(vis);if(this.life)COUNTRYLIFE.draw(U,F,f+a,vis);
   this.gp.use({...U,uRng:[-1,18,.5,6]});this.g1.draw(vis,c.pos,0,18,d=>1);this.gp.use({...U,uRng:[9,55,6,14]});this.g2.draw(vis,c.pos,9,55,d=>1);this.gp.use({...U,uRng:[38,125,14,30]});this.g3.draw(vis,c.pos,38,125,d=>1);
   this.pp.use({...U,uRng:[9,62,40,5]});this.pt.draw(vis,c.pos,9,62,d=>min(1,40/max(d,1)));if(abs(s+.5-N/2)<N*.26){this.pp.use({...U,uRng:[1.2,30,99,1.5]});this.pf.draw((c,r)=>vis(c,r+9),c.pos,0,30,d=>1);}
   this.fp.use({...U,uRng:[.2,16,.8,.55/(c.F*H*.5)]});this.fw.draw(vis,c.pos,0,16,d=>1);this.fp.use({...U,uRng:[.2,16,.8,.55/(c.F*H*.5)],uTn:[.96,.86,.5,0]});this.fy.draw(vis,c.pos,0,16,d=>1);
   TOUCH2.meadowClocks(f+a,c,p,Land.rt);const e=Land.blur({k:2,seed:0,n:20,tap:0,one:1});this.acc.bind();blendAdd();fsq(this.add,{uC:e.tex[0],uK:1/N});gl.disable(gl.BLEND);}
  const Lr={uPano:this.pano.tex,uPanoR:this.pano.range,uSun:V.norm([-.45,.78,.30]),uSunC:[3.6,3.4,3.0],uSky:[.50,.68,.95],uHor:[.60,.70,.78],uGnd:[.30,.36,.16],uL2:V.norm([.5,.4,-.6]),uL2C:[.4,.5,.6],uEnvI:.4};
  Lr.uSM=renderShadow([it],M.pt(im,[0,.25,.25]),1.25,Lr);P.fg.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);drawObjects([it],cam,pc,Lr,t);TOUCH2.heldClock(f,cam,pc,P.fg);
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);this.sft.bind();fsq(this.crs,{uC:this.acc.tex[0],uV:Land.rt.tex[1],uK:2*N,uAsp:ASP,uAcr:.016,uAlg:.12,uTol:.45});
  this.shw.bind([1,1,1,1]);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendEquation(gl.MIN);gl.blendFunc(gl.ONE,gl.ONE);{const a=this.at(f-1).pos,b=this.at(f+1).pos,l=Math.hypot(b[0]-a[0],b[2]-a[2]);Land.p.shp.use({uVP:cam.vp,uSM:sm,uUp:.16,uShM:Land.sm.tex[0],uShC:[0,0,0],uNz:this.nz,uDv:shadowSteps(F,sm,[im[12],0,im[14]],[(b[0]-a[0])/l,(b[2]-a[2])/l]),uRg:KRAG});}F.draw((q,r)=>Math.hypot(q[0]-im[12],q[2]-im[14])<r+14);gl.blendEquation(gl.FUNC_ADD);gl.disable(gl.BLEND);this.sh2.bind();fsq(this.crs,{uC:this.shw.tex[0],uV:Land.rt.tex[1],uK:2*N,uAsp:ASP,uAcr:.075,uAlg:.34,uTol:1e4});
  return{rt:composite({tex:[this.sft.tex[0],Land.zero],dep:Land.rt.tex[1]},P.fg,{k:0,seed:floor(f),fuzz:3.2,over:()=>{if(JONLY)return;gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.DST_COLOR,gl.ZERO);fsq(this.shp,{uC:this.sh2.tex[0],uK:[.44,.56,.54]});gl.disable(gl.BLEND);}}),grade:this.grade};}};
