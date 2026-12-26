// ---------- the one flight: the storm that comes out of the distance ----------
// It is there from the first look at the sea: from the top of the cliff (picture 1560 of the film on) it stands far out to the right behind the ships, and when she comes out of the dive (1935) it lies ahead, a tenth of the picture high.
// It never appears and never swells: one place in the world, one shape, and from picture to picture her way to it grows shorter by the same share (far()): 26 km at 1940, 12 at 2100, 6 at 2200, 3 at 2260.
// Then its ragged front edge climbs the picture and goes over her (about 2280 to 2300); from there on she looks up at the underside of the same cloud. The shadow edge runs over the water towards her meanwhile.
// It is made of the stuff of the fair clouds: the billows of the living sky (29_live_sky.js), its sun, its light, its three colours, the air that lies before it, and rain that hangs from the base in veils.
// It is drawn into the picture of the living sky, behind its clouds (sky()): ships, rocks and she stand before it. When its ceiling covers all of the sky (NEAR: 2313 to 2373) the old storm of 68d takes over.
// The body: one long, low, broad bank with a flat foot and a few broad, round tops that lean with the wind; towards both ends it goes over into single heaps like those of the fair sky. Baked once (km; x right, y up, z behind its edge):
// r: way to the surface, g: how much sun comes through to it, b: how open it lies to the sky
const STORMBANK=(()=>{const N_=[250,36,72],LO=[-50,.1,-2],SZ=[100,8.9,24],D=SZ.map((v,i)=>v/N_[i]),
 // the tops: place, half width, height, place behind the edge
 TOPS=[[-37,7,3.6,9],[-29,7,4.6,9],[-20,7,3.4,8],[-10.5,8,6.0,9],[1,10,7.6,8.5],[11.5,7,5.0,9],[20,8,6.6,9],[29,8,5.0,8.5],[37,7,4.1,8]];
 const heads=()=>{const R=rng(5203),o=[];for(const[x,w,h,z]of TOPS){const n=Math.round(w*2.6);for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,zz=(R()*2-1)*.95,e=h*(1-.62*u*u)*(1-.38*Math.pow(zz<0?-zz:zz*.7,1.6)),r=mix(1.05,2.15,R())*mix(.72,1.05,e/7.3);o.push([x+u*w*.92+.20*e,max(1.2,e-r*(1+.25*R())),z+zz*6.2,r]);}}
  for(let i=0;i<70;i++){const x=mix(-40,40,(i+R())/70),r=mix(.55,1.25,R()*R());o.push([x,1.35+r*mix(.2,1.1,R()),mix(1.9,5,R()),r]);}   // its lower front
  for(let i=0;i<26;i++){const a=mix(35,47,Math.pow(R(),.8))*(i&1?1:-1),z=mix(1,17,R()),r=mix(.45,1.15,R()*R()),h=mix(1.7,2.7,R())-.05*(Math.abs(a)-35);for(let k=0;k<4;k++)o.push([a+(R()-.5)*3*r+.2*h,max(1.1,h*mix(.6,1,R())-r*.6),z+(R()-.5)*2*r,r*mix(.6,1,R())]);}return o;};   // single heaps out to both sides
 const made=new Map();const bake=sun=>{const key=sun.map(v=>v.toFixed(3)).join();let T=made.get(key);if(T)return T;const[NX,NY,NZ]=N_,N=NX*NY*NZ,sd=new Float32Array(N).fill(4),K=.55;
  for(const[x,y,z,r]of heads()){const m=r*1.2+2.2,a=(v,k)=>clamp(Math.ceil((v-m-LO[k])/D[k]-.5),0,1e9),b=(v,k,n)=>min(n-1,floor((v+m-LO[k])/D[k]-.5));for(let k=a(z,2),k1=b(z,2,NZ);k<=k1;k++){const dz=(k+.5)*D[2]+LO[2]-z;for(let j=0,j1=b(y,1,NY);j<=j1;j++){const h=(j+.5)*D[1]+LO[1]-y,dy=max(h,0),rr=h<0?r*(1-.05*h*1.2):r,q=dz*dz+dy*dy;for(let i=a(x,0),i1=b(x,0,NX),o=(k*NY+j)*NX;i<=i1;i++){const dx=(i+.5)*D[0]+LO[0]-x-(h<0?.12*h:0),s=sqrt(dx*dx+q)-min(rr,r*1.2),c=sd[o+i],t=clamp(.5+.5*(c-s)/K);sd[o+i]=mix(c,s,t)-K*t*(1-t);}}}}   // round heads on trunks, run together softly
  const E=new Float32Array(N),B=new Float32Array(N),at=(i,j,k)=>{if(j>=NY-1||i<0||k<0||i>=NX-1||k>=NZ-1)return 4;j=max(j,0);const a=floor(i),c=floor(k),b=floor(j),f=i-a,g=j-b,h=k-c,o=(c*NY+b)*NX+a,p=NX*NY;let r=0;for(let q=0;q<8;q++)r+=sd[o+(q&1)+(q&2?NX:0)+(q&4?p:0)]*(q&1?f:1-f)*(q&2?g:1-g)*(q&4?h:1-h);return r;};
  for(let k=0,o=0;k<NZ;k++)for(let j=0;j<NY;j++)for(let i=0;i<NX;i++,o++){if(sd[o]>1.6){E[o]=B[o]=1;continue;}let e=0,m=0;for(let q=1;q<9;q++){const l=q*q*.09+q*.18;e+=max(0,.25-at(i+sun[0]*l/D[0],j+sun[1]*l/D[1],k+sun[2]*l/D[2]))*(.36+.18*q);}for(const[a,b,c]of[[0,1,0],[.6,.5,-.6],[-.6,.5,-.6],[0,.2,-1],[.9,.3,.2],[-.9,.3,.2]])m+=clamp(at(i+a*1.3/D[0],j+b*1.3/D[1],k+c*1.3/D[2])/1.1+.25);E[o]=exp(-e*.75);B[o]=m/6;}
  const px=new Float32Array(N*4);for(let o=0;o<N;o++){px[o*4]=sd[o];px[o*4+1]=E[o];px[o*4+2]=B[o];px[o*4+3]=1;}
  const G=gl,t=G.createTexture();G.bindTexture(G.TEXTURE_3D,t);G.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,false);G.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);G.texImage3D(G.TEXTURE_3D,0,G.RGBA16F,NX,NY,NZ,0,G.RGBA,G.FLOAT,px);for(const[p,q]of[[G.TEXTURE_MIN_FILTER,G.LINEAR],[G.TEXTURE_MAG_FILTER,G.LINEAR],[G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE],[G.TEXTURE_WRAP_R,G.CLAMP_TO_EDGE]])G.texParameteri(G.TEXTURE_3D,p,q);made.set(key,t);return t;};
 const v=a=>`vec3(${a.map(x=>x.toFixed(3)).join()})`;return{bake,GL:`uniform sampler3D uBk;vec4 bank(vec3 p){const vec3 L=${v(LO)},S=${v(SZ)};p.z-=edge(p.x);vec3 q=clamp((p-L)/S,vec3(.003,.014,.007),vec3(.997,.986,.993)),e=p-(L+q*S);if(e.y<0.)e.y=0.;vec4 c=textureLod(uBk,q,0.);c.r+=length(e);return c;}
`};})();
const FS_COME=G_FRONT+G_VEILS+STORMBANK.GL+`in vec2 uv;out vec4 o;uniform mat4 uFl;uniform float uF,uAsp,uPa,uAir,uDkn,uEh;uniform vec3 uSn;uniform vec4 uFs[6];uniform int uFn;uniform float uGap,uBe,uVi;   // uBe: 1 when she is so near that she looks up at its underside
float gap(float z){return uGap*(.35+.13*clamp(z-2.,0.,18.));}float base(float x,float z){return under(x,z)+gap(z);}   // from afar the base hangs higher towards the back: under it the bright sky beyond the storm is seen, and before that the rain

vec3 flash(vec3 p,float hol){vec3 c=vec3(0.);for(int k=0;k<uFn;k++){vec3 e=(p-uFs[k].xyz)*.9;float d2=dot(e,e);c+=vec3(.72,.78,.98)*uFs[k].w*(.36*exp(-d2*.15)+.20*exp(-sqrt(d2)*.30))*hol;}return c/(1.+.55*c);}
float NB=0.;   // height over the base
float cloud(vec3 p,float fp,out vec3 G,out float cr){float z=p.z-edge(p.x),yb=base(p.x,z);NB=p.y-yb;vec4 c=bank(p);G=vec3(0.);cr=1.;vec3 pd=p*vec3(1.,.6,1.);float hd=uLf+.85+sag(p.x,z)*.7+2.*nt(pd,.055,fp)+1.4*nt(pd+7.,.14,fp)+.6*nt(pd+3.,.37,fp)-4.*smoothstep(20.,37.,abs(p.x+1.))*(1.-uBe)+uBe*(gap(z)*smoothstep(2.,8.,z)+.4+2.*smoothstep(3.,9.,z)),s=smn(c.r,smx(smx(1.3+.22*max(abs(p.x+1.)-14.,0.)-z,z-17.,.5),(p.y-hd)*.6,.7),.6);
 if(s>2.6)return s-1.5;float s0=s;
 float up=smoothstep(.1,1.7,NB);vec3 fl=vec3(0.,-uT*.012,uT*.016),b=RB*p;
 vec4 n=textureLod(uBil,b/4.8+fl*.3,max(0.,log2(fp*128./4.8)));float a=mix(.30,.95,up);s-=a*(n.r-.5);G-=a/4.8*SLB*((n.gba-.5)*RB);cr=mix(.70,1.,crs(n.r));
 if(s<1.1){n=textureLod(uBil,(b.zxy+1.7)/1.45-fl*.55,max(0.,log2(fp*128./1.45)));a=mix(.09+.16*uBe,.27,up);s-=a*(n.r-.5);G-=a/1.45*SLB*((n.gba-.5).yzx*RB);cr*=mix(.80,1.,crs(n.r));}
 if(s<.5&&fp<.09){float k=smoothstep(.09,.03,fp);n=textureLod(uBil,b.yzx/.50+fl*1.3,max(0.,log2(fp*128./.50)));a=mix(.02+.07*uBe,.05,up)*k;s-=a*(n.r-.5);G-=a/.50*SLB*((n.gba-.5).zxy*RB);cr*=mix(1.,mix(.86,1.,crs(n.r)),k);}
 if(uBe>0.&&s<.6)s-=uBe*(1.-.7*up)*(.42*nt(p*vec3(1.,1.6,1.)+fl,.62,fp)+.26*nt(p*vec3(1.,1.4,1.)-fl*2.,1.7,fp)+.13*nt(p+fl*3.,4.3,fp));   // torn, close by
 if(s0>0.)s=mix(s,s0-(s0-s)*smoothstep(.75,.12,s0),1.);return smx(s,-NB,.25);}   // no crumbs loose in the air
// colours as the clouds of the fair sky have them: warm white in the sun, blue-grey in the shade, slate below
vec3 lightOn(vec3 p,vec3 G,float cr,float nb,float t){vec4 b=bank(p);float h=.6+1.3*t*uPa;vec3 N=normalize((vec3(bank(p+vec3(h,0.,0.)).r,bank(p+vec3(0.,h,0.)).r,bank(p+vec3(0.,0.,h)).r)-b.r)/h+G*.40);
 // as in the living sky (29_live_sky.js, L2 of its picture): the same sum of sun and sky, the same three colours
 float E=mix(b.g,bank(p+uSn*(.7+t*uPa)).g,.5),lam=mix(.30,1.,smoothstep(-.95,1.05,dot(N,uSn))),v=(.50*E*E*lam+.30*sqrt(E)*mix(.45,1.,lam)*mix(.6,1.,cr))*(1.-.62*uDkn)+.28*mix(.25,1.,b.b)*cr*(1.-.35*uDkn)-.13*(1.-smoothstep(.2,3.,nb));
 vec3 c=mix(mix(vec3(.345,.425,.525),vec3(.690,.769,.863),smoothstep(.06,.50,v)),vec3(.957,.969,.973),smoothstep(.42,1.05,v));
 float hb=nb-1.5*nt(p*vec3(1.,.5,1.),.085,.2)-1.1*nt(p+5.,.26,.1)-.3*nt(p+9.,.75,.1),low=smoothstep(1.9+1.3*smoothstep(9.,26.,uD),-.2,hb);c=mix(c,mix(vec3(.200,.250,.330),vec3(.145,.172,.210),uDkn)*(1.+1.1*nt(p*vec3(1.,1.6,1.),.30,.05)+.4*nt(p+3.,.9,.15))*mix(1.35,.92,smoothstep(1.2,-.1,nb)),low*.93);c*=mix(vec3(1.),vec3(.965,1.02,.995),uVi);   // uVi: as the living sky, against the violet finish of the picture
 if(uBe>0.&&low>0.){/* the underside from below: hanging bulges, lit from the open sky that she comes from; the lowest are the darkest, where the cloud above is thin it is lighter */vec3 fl_=vec3(uT*.02,-uT*.012,0.);float z=p.z-edge(p.x),e=.22,B=base(p.x,z);float lw=smoothstep(1.5,.2,nb);vec2 g=lw*vec2(base(p.x+e,z)-B,base(p.x,z+e)-B)/e;vec3 M=normalize(vec3(g.x*.8,-1.,g.y*.8)+G*.40);float op=exp(-max(z,0.)*.42),fp=t*uPa,k=.36+1.15*nt(vec3(p.x*.7+uT*.010,4.+p.y,p.z*1.3),.10,fp)+.80*nt(vec3(p.x*.8+uT*.016,9.+p.y,p.z*1.2),.27,fp)+.42*nt(p+fl_,.75,fp)+.26*nt(p-fl_,2.1,fp)-(.40+.45*op)*M.z-.32*M.x+.22*lw*(B-uLf-gap(z)-.95)+.16*(1.-lw)+.34*op;
  k=clamp(.5+.62*(k-.42)/(.55+abs(k-.42)),0.,1.);c=mix(c,mix(mix(vec3(.085,.102,.126),vec3(.215,.248,.288),smoothstep(0.,.55,k)),vec3(.40,.445,.495),smoothstep(.5,1.,k))*mix(.80,1.,cr),uBe*low);}
 return c+flash(p,.75)*(.35+.65*cr);}
void main(){vec3 rd=normalize(mat3(uFl)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.));rd.z=-rd.z;o=vec4(0.);float ry=rd.y;if(ry<-.03||rd.z<.02)return;rd=normalize(vec3(rd.x,max(ry,.0008),rd.z));
 vec3 ro=vec3(uX0.x,uEh,-uD),G,C=vec3(0.);float A=0.,t0=max(0.,(uD-3.)/rd.z),t1=min((uD+31.)/rd.z,10.5/rd.y),t=t0,T=1.,ta=0.,hit=1e4;
 // the cloud: its soft skin is gathered first and lit once
 if(abs(ro.x+rd.x*t0)<60.){vec3 Ga=vec3(0.);float cr,ca=0.,na=0.,Af=0.,tl=0.,th=0.;int nf=0;for(int i=0;i<130&&t<t1;i++){vec3 p=ro+rd*t;float fp=t*uPa,so=.10+2.1*fp+mix(.26,.10,uBe)*smoothstep(3.2,.9,p.y-uLf),s=cloud(p,fp,G,cr),st;
   if(s<so){float q=1.-T-Af;if(t-tl>.7+.05*t&&nf<3){if(q>.004){float k=1./q;C+=lightOn(ro+rd*ta*k,Ga*k,ca*k,na*k,ta*k)*q;nf++;}th+=ta;Af=1.-T;Ga=vec3(0.);ta=ca=na=0.;}tl=t;/* a rim before a cloud that stands farther back: each is lit in its own place */st=max(so*.30,.008*t);float w=T*(1.-exp(-smoothstep(so,-so*.8,s)*2.5*st/so*mix(smoothstep(30.,9.,p.z),1.,smoothstep(3.6,6.5,p.y))));Ga+=G*w;ca+=cr*w;na+=NB*w;ta+=t*w;T-=w;if(T<.03)break;}else st=max((s-so*.6)*.66,max(.4*so,.010*t));t+=st*(1.+.05*max(float(i)-80.,0.));}
  A=1.-T;if(A-Af>.002){float k=1./(A-Af);C+=lightOn(ro+rd*ta*k,Ga*k,ca*k,na*k,ta*k)*(A-Af);}if(A>.002)hit=(th+ta)/A;}
 float Ac=A,Af_=1.;
 // the anvil: ice that the wind up there draws out into fibres, away to the right and towards her; the blue shines through it
 if(ry>.004&&uAn>.01){float a=(13.1-uEh)/rd.y;vec3 p=ro+rd*a;vec2 q=p.xz-vec2(-4.,10.),w=vec2(.94,-.34);float x=dot(q,w),y=dot(q,vec2(-w.y,w.x)),fp=a*uPa/max(rd.y,.05),l=x>0.?uAn*62.:uAn*17.,wd=uAn*(11.+.24*max(x,0.)),b=.45*nt(vec3(x*.30,y,3.),.045,fp)+.28*nt(vec3(x*.22,y,7.),.12,fp);
   float e=length(vec2(x/l,y/wd))+1.5*b*smoothstep(.12,.6,length(vec2(x/l,y/wd))),fi=.55+2.3*nt(vec3(x*.10+uT*.004,y+.12*x*nt(vec3(x,y,1.),.02,fp),11.),.30,fp)+1.1*nt(vec3(x*.08+uT*.006,y,17.),.85,fp)+.8*b;
   float od=smoothstep(1.02,.22,e)*mix(pow(max(fi,0.),1.5),1.2,smoothstep(.40,.05,e))*2.6;od+=uDkn*2.*smoothstep(1.7,.6,e);float al=(1.-exp(-od*min(1./sqrt(max(rd.y,.02)),2.2)))*smoothstep(.004,.03,ry);
   vec3 c=mix(mix(vec3(.70,.75,.83),vec3(.93,.925,.92),smoothstep(.9,.15,od)),vec3(.36,.41,.47),uDkn);c+=flash(p,.35);float f=A>0.?smoothstep(hit+2.,hit-2.,a):0.;C=mix(C,c,al*f*.85);A=mix(A,1.,al*f*.85);al*=1.-f;C+=c*al*(1.-A);A+=al*(1.-A);}
 // the rain under it: veils one behind the other, at the bottom they end in mist on the sea
 {vec3 R=vec3(0.),Rb=vec3(0.);float Tr=1.,Tb=1.;for(int i=0;i<4;i++){float k=float(i),pz=1.6+3.1*k+1.1*k*k,tt=(uD+pz)/rd.z;for(int j=0;j<2;j++)tt=(uD+pz+edge(ro.x+rd.x*tt))/rd.z;vec3 p=ro+rd*tt;p.y=uEh+(min(ry,.05)-.0)*tt;if(ry>.05)p.y=ro.y+rd.y*tt;float fp=tt*uPa,top=base(p.x,pz),w=smoothstep(26.,14.,abs(p.x+3.-.8*k));if(w<=0.||p.y>top+.6)continue;
   float a=veils(p.x,max(p.y,0.),k+1.,top,fp)*(1.25-.15*k)*w;a=1.-exp(-a);vec3 c=mix(vec3(.365,.420,.490),vec3(.245,.285,.345),smoothstep(.1,1.,p.y/max(top,.3)))*mix(1.,.62,uDkn);c+=flash(p,.5);float f=smoothstep(hit+1.5,hit-1.5,tt);R+=Tr*a*f*c;Tr*=1.-a*f;f=a*(1.-f);Rb+=Tb*f*c;Tb*=1.-f;}
  // what lies in the rain farther back, and the mist over the water
  {float tt=(uD+14.)/rd.z;vec3 p=ro+rd*tt;p.y=uEh+ry*tt;float far=smoothstep(7.,30.,uD),w=smoothstep(mix(40.,190.,far),mix(18.,50.,far),abs(p.x)),a=w*(far*.42*smoothstep(6.5,.5,p.y)+.10*smoothstep(3.4,.6,p.y)+.34*smoothstep(.45,.0,p.y)*(.8+1.4*nt(vec3(p.x+uT*.02,1.,p.y*2.),.21,tt*uPa)));a=clamp(a,0.,.92);float f=smoothstep(hit+1.5,hit-1.5,tt);vec3 c=mix(vec3(.43,.49,.56),vec3(.30,.34,.39),uDkn);R+=Tr*a*f*c;Tr*=1.-a*f;f=a*(1.-f);Rb+=Tb*f*c;Tb*=1.-f;}
  C+=Rb*(1.-A);A=1.-(1.-A)*Tb;
  // torn rags that hang from its front edge and drift in the wind
  if(uBe>0.&&ry>.02){float ta=max(max(0.,(uLf+.15)/ry),(uD-1.2)/rd.z),tb=min((uLf+3.2)/ry,(uD+5.5)/rd.z);if(tb>ta){float T=1.,st=(tb-ta)/16.;vec3 S=vec3(0.);for(int i=0;i<16&&T>.03;i++){float tt=ta+st*(float(i)+.5),fp=tt*uPa;vec3 p=ro+rd*tt;float z=p.z-edge(p.x);p.y-=uGap*.35;float g=rags(p,z,max(fp,st*.35));if(g<0.&&tt<hit+1.){float a=1.-exp(-smoothstep(0.,.30,-g)*st*3.5*uBe),op=exp(-max(z,0.)*.45);S+=T*a*(mix(vec3(.105,.125,.152),vec3(.36,.40,.45),clamp(.15+.6*op+.4*clamp(-g*2.,0.,.4),0.,1.))+flash(p,.6));T*=1.-a;}}C=C*T+S;A=1.-(1.-A)*T;}}
  C=C*Tr+R;A=1.-(1.-A)*Tr;Af_=Tr;}   // what falls behind the cloud and what falls before it
 // the air before it: the farther, the more of the sky itself lies over it
 float q=exp(-pow(mix(uD+8.,min(hit,uD+60.),Ac*Af_)/uAir,1.15))*smoothstep(-.020,-.004,ry);o=vec4(min(C,vec3(1.)),A)*q;}`;
const STORMCOME={SUN:[-.6407,.7431,.1930],
 // x: pictures of the film - 2385. km to its foremost edge. Its tops stand BACK behind that, and they come nearer by the same share in every picture: so it grows evenly, 0.4 % a picture, and while she stands high over the cliff hardly at all.
 // At the end the edge goes up the picture and over her, below 0 it lies behind her
 BACK:7,far(x){const u=x+445,w=40;/* 1940 */return 36*exp(-.0009*u-.0031*w*Math.log(1+exp(clamp(u/w,-30,30))))-this.BACK;},
 // the way to it in the axes of the living sky: right, up, ahead; and x from the picture of the flight, also before the way to the ships (1951), where 89 pictures are left out
 AX:[[.5187,0,.8551],[0,1,0],[.8551,0,-.5187]],x:n=>n<2290?n-2675:n-2764,
 FROM:1790,
 // the storm of 68d takes over behind it, unseen, at its old distance
 dist(x,own){const w=sstep(-90,-64,x);if(w>=1)return own(x);const d=this.far(x);return w>0?mix(d,own(x),w):d;},
 // how much of the picture of the storm is drawn here (1) and in 68d (0)
 NEAR:[-72,-12],on(x){return 1-sstep(...this.NEAR,x);},
 // the fair clouds before it: they reach up to its foot (km, by its distance), and the nearer to it they stand, the taller they are and the darker below (29_live_sky.js)
 clear(x){return mix(46,.85*this.far(x)-.5,sstep(-880,-780,x))-6*sstep(-90,-55,x);},grow:()=>0,
 // the far water under it: no pale band, it is as grey as the rain that hangs there. [picture, as in STORMSEA.LOOK]; from 2729 on the old one
 SEA:[[2570,[.42,.50,.58],[.28,.36,.46],[.035,.115,.190],[.09,.26,.32],[.80,.85,.88],1100],[2650,[.37,.43,.50],[.25,.31,.39],[.033,.098,.152],[.11,.265,.31],[.81,.86,.89],900],[2700,[.38,.43,.48],[.25,.30,.37],[.032,.085,.125],[.12,.27,.30],[.82,.87,.90],680]],
 // the shadow of the cloud: it creeps over the water towards her, km from her to its edge; what stands beyond it is dark already, what stands before it still in the sun. how: 1 so long as this is seen
 shadow(x){return[Math.max(.02,this.far(x)-2.4),1-sstep(-112,-72,x),mix(sstep(-165,-62,x),1,sstep(-70,-58,x))];},
 sea(n,own){if(n>=2729)return own(n);const S=this.LS||=[...this.SEA,(o=>[2729,o.uLo,o.uHi,o.uDeep,o.uTeal,o.uFoam,o.uFog])(own(2729))];let i=0;while(i<S.length-2&&S[i+1][0]<n)i++;const a=S[i],b=S[i+1],t=clamp((n-a[0])/(b[0]-a[0])),m=k=>V.mix(a[k],b[k],t);return{uLo:m(1),uHi:m(2),uDeep:m(3),uTeal:m(4),uFoam:m(5),uFog:mix(a[6],b[6],t)};},
 // it is laid into the picture of the living sky, rt, behind its clouds, as camera m (its axes in those of the sky) sees it with F: so ships, rocks and she herself stand before it, and it is blurred with the sky. MG: how far that picture reaches over the rim
 // Only at the very end (over), when its ceiling covers everything and moves no more, the same picture is laid over the finished one, as that of the old storm is, and then goes out of the sky (gone)
 MG:1.1,over:x=>sstep(-46,-28,x),gone:x=>sstep(-28,-12,x),haze(n){const x=this.x(n);return x<-470||x>-12?0:.85*sstep(-330,-150,x)*(1-this.gone(x));},
 // up to picture 1955 the one flight (LAY, 38m_lay.js) draws, which knows nothing of the link to the storm: the colours of the finished picture are asked for here, so that the same storm stands there
 before(k,n,f){this.own=null;if(k!=='D'||this.x(n)<-470)return;const g=LAY.quiet(()=>journeyPeek('D',f)).grade;this.own={n,leg:LEGS.findIndex(l=>l.id==='D0'),seen:[],th:.96*(g.th??1.1),inv:gradeInv(g)};},
 sky(n,rt,m,F){const x=this.x(n);if(n<this.FROM||x>=-12)return;const put=(p,u)=>{rt.bind();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE_MINUS_DST_ALPHA,gl.ONE);fsq(p,u);gl.disable(gl.BLEND);};
  const A=this.AX,row=i=>[0,1,2].map(c=>V.dot(A[i],[m[c*4],m[c*4+1],m[c*4+2]])),R=row(0),P=row(1),Z=row(2),fl=[R[0],P[0],-Z[0],0,R[1],P[1],-Z[1],0,R[2],P[2],-Z[2],0,0,0,0,1],J=JX&&!JX.peek&&JX.inv?JX:!JX&&LAY.now?this.own:null;this.F=F*this.MG;
  if(x>=-460&&J){const L=LINKS.find(l=>l.front),p=FRONT.paint(x,L,J,{...VEILS.rain.see(x,L),m:fl});put(this.si||=new Prog('comein','in vec2 uv;out vec4 o;uniform sampler2D uC,uInv;uniform vec3 uDi;uniform float uK,uTop;float iv(float v,int i){return texture(uInv,vec2(v*(255./256.)+.5/256.,.5))[i];}void main(){vec4 c=texture(uC,uv);if(c.a<.002)discard;vec3 k=clamp(c.rgb/c.a,0.,1.);float m=max(k.r,max(k.g,k.b));if(m>.84)k*=(.84+.10*(1.-exp((.84-m)/.10)))/m;/* close to white the light would run away, each colour elsewhere */vec3 l=vec3(iv(k.r,0),iv(k.g,1),iv(k.b,2));m=max(l.r,max(l.g,l.b));o=vec4(l*min(1.,uTop/max(m,1e-4))/uDi,1.)*c.a*uK;}'),{uC:p.wide.tex[0],uInv:J.inv,uDi:FRONT.dim(x),uK:1-this.gone(x),uTop:4*J.th});return;}
  const t=this.st||=new RT(8,8,1),w=Math.round(rt.w*.8),h=Math.round(rt.h*.8);if(t.w!==w||t.h!==h)t.alloc(w,h);
  const r=this.draw(x,1,{F,pos:[0,.05/.0024-STORMSEA.SEA,0]},t,{uFl:fl,uF:F,uAsp:ASP,uD:0,uT:(x+500)/30,uNoi:cloudTile(),uX0:[0,0],uRe:[0,1,99,0],uVb:0,uEs:[0,1,0,1]},new Float32Array(24),0,1);
  put(this.sp||=new Prog('comesky',G_D+'in vec2 uv;out vec4 o;uniform sampler2D uC;void main(){vec4 c=texture(uC,uv);if(c.a<.002)discard;vec3 k=c.rgb/c.a*255.;o=vec4(D(k.r,k.g,k.b),1.)*c.a;}'),{uC:r.tex[0]});},
 draw(x,k,q,rt,U,fs,n,F){const D=this.far(x),w=rt.w,h=rt.h,r=this.rt||=new RT(w,h,1);if(r.w!==w||r.h!==h)r.alloc(w,h);r.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
    fsq(this.p||=new Prog('come',FS_COME),{...U,uD:D,uBil:LIVESKY.bulges(),uCb:STORMBANK.bake(this.SUN),uBk:STORMBANK.bake(this.SUN),uLf:mix(.35,.75,sstep(2.5,10,D)),uBw:.004,uFi:1,uLu:0,uRa:1,uNe:0,uDm:mix(.42,.8,1-sstep(2.2,6,D)),uVi:sstep(-324,-164,x),uGap:mix(.45,1,sstep(1.2,4,D)),uBe:1-sstep(2.2,6,D),uSk:0,uAn:0,uYo:0,uRn:1,uGw:0,uPa:2/(q.F*h),uAir:mix(92,125,sstep(9,26,D)),uDkn:sstep(-150,-70,x),uEh:max(.01,(q.pos[1]+STORMSEA.SEA)*.0024),uSn:this.SUN,uFs:fs.map((v,i)=>i%4==2&&i<4*n?v+U.uD-D:v),uFn:n});
  if(F||k>=1)return r;const m=this.mx||=new RT(w,h,1);if(m.w!==w||m.h!==h)m.alloc(w,h);m.bind();fsq(this.mp||=new Prog('comemix','in vec2 uv;out vec4 o;uniform sampler2D uA,uB;uniform float uK;void main(){o=mix(texture(uA,uv),texture(uB,uv),uK);}'),{uA:rt.tex[0],uB:r.tex[0],uK:k});return m;}};
{const own=FRONT.dist.bind(FRONT);FRONT.dist=x=>STORMCOME.dist(x,own);FRONT.come=STORMCOME;const look=STORMSEA.look.bind(STORMSEA);STORMSEA.look=n=>STORMCOME.sea(n,look);}
// what else hangs on the storm keeps the time it had: at(x) leads its old count of pictures (nine seconds) into the six that are left behind the ships
{const L=LINKS.find(l=>l.front),from=COASTSKIP.b-JT().cut[L.j],at=x=>x>=-170?x:x-(from+446)*Math.pow(1-clamp((x-from)/(-170-from)),1.7),on=L.on,shade=FRONT.shade;L.on=x=>on(at(x));FRONT.shade=x=>shade(at(x));
 // the light in the far cloud and the first strikes: at the same moments as before, in the storm where it now stands
 for(const[a,x,d]of[[-372,-304,19],[-318,-274,16],[-266,-243,13.5],[-222,-213,11.5]]){const s=FRONT.STRIKES.find(s=>s.x===a);s.x=x;s.d=d;}}
// She flies before its bright tops (pictures 2160 to 2300): their glow, and the light that creeps round her outline from behind, lay over hair, bow and bag like mist. Both step back as long as it lasts; the cloud itself keeps its light.
{const k=n=>{const x=n-2764;return sstep(-225,-200,x)*(1-sstep(-105,-80,x));},of=SEAMGRADE.of,rim=SEAMGRADE.rim;
 SEAMGRADE.of=function(q,leg,g){const r=of.call(this,q,leg,g),w=JX&&LEGS[leg].k==='D'?k(JX.n):0;return w>0?{...r,bloom:(r.bloom??GRADE0.bloom)*(1-.93*w)}:r;};
 SEAMGRADE.rim=function(leg,n){return rim.call(this,leg,n)*(LEGS[leg].k==='D'?1-.8*k(n):1);};}
