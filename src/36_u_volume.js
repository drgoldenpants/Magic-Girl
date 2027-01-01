// ---------- Shot I: steam as a volume ----------
// The travelling puffs of the steam streams (37_steam.js) are summed into a grid that follows the view: x,y = picture (a little wider), z = distance on a log scale.
// Light is carried through a coarser grid of the same shape, the shader then marches the volume: billows of the shared noise volume, moved along with the steam, cut the outline
// and shade the folds. The picture ends at the depth of the scene, so the steam goes behind and around the train correctly.
const IVG3={n:[128,72,96],l:[64,36,48],z0:.9,z1:70,mx:1.14,my:1.18,iso:.20,amp:1.3,lob:.9,dn:3.6,rr:1.32,det:.38};
// display colour of steam for light 0-1, measured in the clip: deep fold, shade, half light, full sun
const IVC=[[80,99,141],[128,144,178],[196,206,233],[252,250,254]];
const G_IVD=`uniform sampler3D uG1,uG2,uG3,uG4,uG5,uN;uniform vec3 uGz;uniform vec2 uGx;uniform vec4 uPh;uniform vec4 uSh0,uSh1;uniform float uLod,uJ;
// view space point -> grid; z = distance along the view axis
vec3 gc(vec3 v){return vec3(v.x/(v.z*uGx.x)*.5+.5,v.y/(v.z*uGx.y)*.5+.5,log(v.z*uGz.x)*uGz.y);}
float bas(vec3 g){float w=texture(uG1,g).x;return w/(w+.35);}
// the billows are drawn out along the way of the steam past the train
vec3 sq(vec3 p){const vec3 d=vec3(.0525,-.0840,.9951);return p-d*(dot(p,d)*.5);}
// billows 0-1 of the size of the local puffs (lr = log2 of the tile in metres): two sizes blended, two copies that take turns; a,b = where this bit of steam was when they started
float bl(vec3 a,vec3 b,float lr,float lod){float k=floor(lr),m=lr-k,s=exp2(-k);
 vec2 x=mix(textureLod(uN,a*s+uSh0.xyz,lod).rb,textureLod(uN,a*s*.5+uSh0.xyz,lod).rb,m),y=mix(textureLod(uN,b*s+uSh1.xyz,lod).rb,textureLod(uN,b*s*.5+uSh1.xyz,lod).rb,m);
 vec2 n=vec2(dot(x,vec2(.72,.28)),dot(y,vec2(.72,.28)))-.48;return .48+dot(n,uPh.zw)/length(uPh.zw);}
// larger lobes and gaps, about -.5 to .5. uJ (the one flight): each copy keeps its own place in the noise until its weight is 0, else all lobes would be exchanged in one picture whenever a copy starts anew
float lob(vec3 a,vec3 b,float lr){float k=floor(lr),m=lr-k,s=exp2(-k)*.36;vec3 sa=uJ>.5?uSh0.zxy:uSh1.xyz,sb=uJ>.5?uSh1.zxy:uSh0.xyz;return dot(vec2(mix(textureLod(uN,a*s+sa,1.).b,textureLod(uN,a*s*.5+sa,1.).b,m),mix(textureLod(uN,b*s+sb,1.).b,textureLod(uN,b*s*.5+sb,1.).b,m))-.5,uPh.zw)/length(uPh.zw)*1.6;}
`;
const FS_IVOL=G_ID+G_IV+G_IVD+`in vec2 uv;uniform sampler2D uDp;uniform mat4 uCm,uVP,uPVP;uniform vec3 uEye,uCol[4],uHz;uniform vec2 uRt,uTn;uniform float uAmp,uIso,uSeed,uDet,uLob,uDn;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
vec3 ramp(float l){
 // The four values travel with each fold of steam. Leave a little
 // graduated light between them so a thinning plume dissolves gently.
 float wash=.078+.275*smoothstep(.19,.27,l)+.296*smoothstep(.45,.55,l)+.296*smoothstep(.75,.83,l);
 l=clamp(mix(l,wash,.80),0.,1.)*3.;
 return l<1.?mix(uCol[0],uCol[1],l):l<2.?mix(uCol[1],uCol[2],l-1.):mix(uCol[2],uCol[3],l-2.);
}
void main(){vec2 q=(uv*2.-1.)*uTn;vec3 rv=vec3(q,1.);float len=length(rv);vec3 rw=mat3(uCm)*vec3(q,-1.);float zs=texelFetch(uDp,ivec2(gl_FragCoord.xy*uRt),0).z/len,z1=min(zs,1./uGz.x*exp(1./uGz.y)*.98),z=1./uGz.x*1.02;
 vec2 gu=vec2(q.x/uGx.x,q.y/uGx.y)*.5+.5;float T=1.,zz=0.,zw=0.,j=fract(52.9829189*fract(dot(gl_FragCoord.xy+uSeed*5.588,vec2(.06711056,.00583715)))),dz1=exp(1./(uGz.y*96.))-1.;vec3 C=vec3(0.),U=vec3(0.);float uw=1e-4;bool in0=false;
 for(int i=0;i<260;i++){if(z>z1||T<.012)break;vec3 g=vec3(gu,log(z*uGz.x)*uGz.y);vec4 a=texture(uG1,g);float b=a.x/(a.x+.35);if(b<.015){z*=1.+dz1*(b<.02?1.:.5);in0=false;continue;}
  float iw=1./max(a.x,1e-4),R=exp2(a.w*iw),A=a.y*iw,br=a.z*iw;vec4 c=texture(uG2,g);vec3 P=uEye+rw*z,a0=sq(P-c.xyz*iw),b0=sq(P-texture(uG4,g).xyz*iw);float lr=a.w*iw+1.85,nr=smoothstep(.5,2.4,z);
  if(!in0){z+=j*.03*R;in0=true;continue;}
  float n=bl(a0,b0,lr,uLod),s=b-uIso-(1.-A)*.25+(n-.48)*uAmp;if(s>-.6)s+=lob(a0,b0,lr)*uLob;
  float nd=(n-.48)*.7;if(s>-.10){float k0=floor(lr),m=lr-k0,k=exp2(-k0)*3.3;vec3 d0=a0*k,d1=b0*k;n=mix(textureLod(uN,d0+uSh0.yzx,uLod).r,textureLod(uN,d0*.5+uSh0.yzx,uLod).r,m)*uPh.z+mix(textureLod(uN,d1+uSh1.yzx,uLod).r,textureLod(uN,d1*.5+uSh1.yzx,uLod).r,m)*uPh.w;n=n/(uPh.z+uPh.w)-.48;nd+=n*.6;s+=n*uAmp*.30;}
  if(s<=0.){z+=clamp(-s*1.1,.05,.30)*R/len;continue;}
  float dn=smoothstep(.045,.70,s),sg=uDn/R*A*nr*(1.+2.*smoothstep(.35,.9,s)),dt=.075*R;float al=1.-exp(-dn*sg*dt);
  if(al*T>.002){vec4 l=texture(uG3,g);vec3 L=normalize(l.xyz);vec3 v=rv*z;float t=0.;
   // light: two short steps with the billows, the rest from the coarse grid
   {float e=.20*R;vec3 v2=v+L*e;vec3 Lw=sq(mat3(uCm)*vec3(L.xy,-L.z));float s1=bas(gc(v2))-uIso+(bl(a0+Lw*e,b0+Lw*e,lr,uLod+.7)-.48)*uAmp;t+=smoothstep(0.,.20,s1)*.38*5.5;e=.62*R;v2=v+L*e;s1=bas(gc(v2))-uIso+(bl(a0+Lw*e,b0+Lw*e,lr,uLod+1.2)-.48)*uAmp;t+=smoothstep(0.,.24,s1)*.52*5.5;}
   float tc=l.w,tt=t*.38+tc*.50;float lit=.56*exp(-tt*.42)+.44*exp(-tt*.15),sky=c.w;lit=lit*.95+.08*sky+nd*uDet;
   vec3 co=ramp(lit)*br;if(uJ>.5){vec3 ch=P-vec3(0.,5.6,-17.6);co+=vec3(.55,.2,.04)*exp(-dot(ch,ch)*.16)+vec3(.22,.09,.02)*exp(-dot(P-vec3(0.,3.4,-2.6),P-vec3(0.,3.4,-2.6))*.09);}C+=T*al*mix(uHz,co,exp(-z*len*.0012));}
  zz+=z*T*al;zw+=T*al;if(al*T>.02){vec4 w=texture(uG5,g);U+=w.xyz/max(w.w,1e-4)*T*al;uw+=T*al;}T*=1.-al;z+=dt/len*(1.+1.5*(1.-T));}
 float a=1.-T;if(a<.004)discard;z=zz/zw;vec3 P=uEye+rw*z,u=U/uw;vec4 c1=uVP*vec4(P,1.),c0=uPVP*vec4(P-u*.5,1.);oC=vec4(C,a);oV=vec4(vel(c1,c0)*.45*a,0.,a);}`;
class IVol{constructor(){const g=gl,[a,b,c]=IVG3.n,[d,e,h]=IVG3.l,mk=(w,q,s)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_3D,t);g.texStorage3D(g.TEXTURE_3D,1,g.RGBA16F,w,q,s);for(const[p,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_R,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_3D,p,v);return t;};
  this.t1=mk(a,b,c);this.t2=mk(a,b,c);this.t3=mk(d,e,h);this.t4=mk(a,b,c);this.t5=mk(d,e,h);this.g4=new Float32Array(a*b*c*4);this.g5=new Float32Array(d*e*h*4);this.g1=new Float32Array(a*b*c*4);this.g2=new Float32Array(a*b*c*4);this.g3=new Float32Array(d*e*h*4);this.w=new Float32Array(d*e*h*2);this.pr=new Prog('ivol',FS_IVOL);}
 // puffs P: {p,pp (half a frame earlier),d0,d1 (way since the start of the two noise copies),R,b brightness,L light,a opacity,wt weight} in the train frame; returns the part of the picture they cover
 build(P,cc){const{n:[NX,NY,NZ],l:[LX,LY,LZ],z0,z1,mx,my,rr}=IVG3,g1=this.g1.fill(0),g2=this.g2.fill(0),g3=this.g3.fill(0),g4=this.g4.fill(0),g5=this.g5.fill(0),lw=this.w.fill(0),m=cc.w,e=cc.pos,hx=ASP/IF*mx,hy=1/IF*my,lz=Math.log(z1/z0),zc=k=>z0*exp((k+.5)/NZ*lz),view=v=>[v[0]*m[0]+v[1]*m[1]+v[2]*m[2],v[0]*m[4]+v[1]*m[5]+v[2]*m[6],-(v[0]*m[8]+v[1]*m[9]+v[2]*m[10])];
  let X0=NX,X1=-1,Y0=NY,Y1=-1;this.any=false;const ls=new Map();
  for(const u of P){if(u.a<.004)continue;const c=view(V.sub(u.p,e)),R=max(u.R,c[2]*.022),lR=Math.log2(R),Q=R*rr,Q2=Q*Q;if(c[2]+Q<z0||c[2]-Q>z1)continue;const wt=u.wt||1,vx=(u.p[0]-u.pp[0])*2,vy=(u.p[1]-u.pp[1])*2,vz=(u.p[2]-u.pp[2])*2,[ax,ay,az]=u.d0,[bx,by,bz]=u.d1;let L=ls.get(u.L);if(!L){L=view(u.L);ls.set(u.L,L);}
   const k0=max(0,Math.ceil(Math.log(max(c[2]-Q,z0)/z0)/lz*NZ-.5)),k1=min(NZ-1,floor(Math.log(min(c[2]+Q,z1)/z0)/lz*NZ-.5));
   for(let k=k0;k<=k1;k++){const z=zc(k),dz=(z-c[2])**2,r2=Q2-dz;if(r2<=0)continue;const r=sqrt(r2),sx=2*z*hx/NX,sy=2*z*hy/NY,ox=-z*hx+sx*.5,oy=-z*hy+sy*.5,i0=max(0,Math.ceil((c[0]-r-ox)/sx)),i1=min(NX-1,floor((c[0]+r-ox)/sx)),j0=max(0,Math.ceil((c[1]-r-oy)/sy)),j1=min(NY-1,floor((c[1]+r-oy)/sy));if(i1<i0||j1<j0)continue;
    X0=min(X0,i0);X1=max(X1,i1);Y0=min(Y0,j0);Y1=max(Y1,j1);
    for(let j=j0;j<=j1;j++){const dy=(oy+j*sy-c[1])**2+dz;let o=((k*NY+j)*NX+i0)*4;for(let i=i0;i<=i1;i++,o+=4){let w=1-((ox+i*sx-c[0])**2+dy)/Q2;if(w<=0)continue;w*=w*wt;g1[o]+=w;g1[o+1]+=w*u.a;g1[o+2]+=w*u.b;g1[o+3]+=w*lR;g2[o]+=w*ax;g2[o+1]+=w*ay;g2[o+2]+=w*az;g4[o]+=w*bx;g4[o+1]+=w*by;g4[o+2]+=w*bz;
      const q=(((k>>1)*LY+(j>>1))*LX+(i>>1))*4;g3[q]+=w*L[0];g3[q+1]+=w*L[1];g3[q+2]+=w*L[2];g5[q]+=w*vx;g5[q+1]+=w*vy;g5[q+2]+=w*vz;g5[q+3]+=w;}}}}
  if(X1<X0)return null;
  // coarse grid: optical depth towards the sun and the sky
  const dn=new Float32Array(LX*LY*LZ),on=new Uint8Array(LX*LY*LZ),L0=[...ls.values()][0];
  for(let k=0,q=0;k<LZ;k++)for(let j=0;j<LY;j++)for(let i=0;i<LX;i++,q++){let w=0,a=0,r=0;for(let c=0;c<8;c++){const o=(((k*2+(c>>2))*NY+j*2+(c>>1&1))*NX+i*2+(c&1))*4;w+=g1[o];a+=g1[o+1];r+=g1[o+3];}if(w>0){const x=w/8/(w/8+.35);dn[q]=clamp((x-.30)/.22)*a/w*5.5/exp(r/w*.6931);on[q]=1;}}
  const A=LX*LY,at=(x,y,z)=>{if(z<z0||z>=z1)return 0;const i=floor((x/(z*hx)*.5+.5)*LX),j=floor((y/(z*hy)*.5+.5)*LY),k=floor(Math.log(z/z0)/lz*LZ);return i<0||j<0||k<0||i>=LX||j>=LY||k>=LZ?0:dn[(k*LY+j)*LX+i];},UP=view([0,1,0]);
  for(let k=0,q=0;k<LZ;k++){const z=z0*exp((k+.5)/LZ*lz);for(let j=0;j<LY;j++)for(let i=0;i<LX;i++,q++){let L=L0;const n=Math.hypot(g3[q*4],g3[q*4+1],g3[q*4+2]);if(n>1e-6)L=[g3[q*4]/n,g3[q*4+1]/n,g3[q*4+2]/n];let t=0,s=0;
    if(on[q]||i&&on[q-1]||i<LX-1&&on[q+1]||j&&on[q-LX]||j<LY-1&&on[q+LX]||k&&on[q-A]||k<LZ-1&&on[q+A]){const x=((i+.5)/LX*2-1)*z*hx,y=((j+.5)/LY*2-1)*z*hy;let d=z*.050,p=z*.030;for(let c=0;c<11;c++){const h=p+d*.5;t+=at(x+L[0]*h,y+L[1]*h,z+L[2]*h)*d;if(c<8)s+=at(x+UP[0]*h,y+UP[1]*h,z+UP[2]*h)*d;p+=d;d*=1.22;}}
    g3[q*4]=L[0];g3[q*4+1]=L[1];g3[q*4+2]=L[2];g3[q*4+3]=min(t,40);lw[q]=exp(-s*.16);}}
  // the sky light goes into the free channel of the fine grid
  for(let k=0,o=3;k<NZ;k++)for(let j=0;j<NY;j++)for(let i=0;i<NX;i++,o+=4)g2[o]=lw[((k>>1)*LY+(j>>1))*LX+(i>>1)];
  const g=gl;g.bindTexture(g.TEXTURE_3D,this.t1);g.texSubImage3D(g.TEXTURE_3D,0,0,0,0,NX,NY,NZ,g.RGBA,g.FLOAT,g1);g.bindTexture(g.TEXTURE_3D,this.t2);g.texSubImage3D(g.TEXTURE_3D,0,0,0,0,NX,NY,NZ,g.RGBA,g.FLOAT,g2);g.bindTexture(g.TEXTURE_3D,this.t4);g.texSubImage3D(g.TEXTURE_3D,0,0,0,0,NX,NY,NZ,g.RGBA,g.FLOAT,g4);g.bindTexture(g.TEXTURE_3D,this.t3);g.texSubImage3D(g.TEXTURE_3D,0,0,0,0,LX,LY,LZ,g.RGBA,g.FLOAT,g3);g.bindTexture(g.TEXTURE_3D,this.t5);g.texSubImage3D(g.TEXTURE_3D,0,0,0,0,LX,LY,LZ,g.RGBA,g.FLOAT,g5);
  const px=(i,n,mm)=>clamp(((i/n*2-1)*mm)*.5+.5);return[px(X0-1,NX,mx),px(Y0-1,NY,my),px(X1+2,NX,mx),px(Y1+2,NY,my)];}
 // rt: half-size target that is bound already
 draw(rt,f,box,cc,pc,scene){const g=gl,{z0,z1,mx,my}=IVG3,ph=iPh(f);
  const inv=(v,k)=>{const p=Math.pow(v/255,IGRADE.gamma[k]);return clamp((p-IGRADE.lift[k])/(IGRADE.gain[k]-IGRADE.lift[k]))*255;},col=IVC.flatMap(c=>{const e=c.map(inv);return D(...e);});
  g.enable(g.SCISSOR_TEST);g.scissor(floor(box[0]*rt.w),floor(box[1]*rt.h),Math.ceil((box[2]-box[0])*rt.w)+1,Math.ceil((box[3]-box[1])*rt.h)+1);blendPre();
  fsq(this.pr,{uG1:this.t1,uG2:this.t2,uG3:this.t3,uG4:this.t4,uG5:this.t5,uN:NOISE3,uGz:[1/z0,1/Math.log(z1/z0),0],uGx:[ASP/IF*mx,1/IF*my],uPh:[ph[0].o,ph[1].o,ph[0].w,ph[1].w],uSh0:ph[0].s,uSh1:ph[1].s,uLod:0,uDp:scene,uCm:cc.w,uVP:cc.vp,uPVP:pc.vp,uEye:cc.pos,uCol:col,uHz:D(96,160,196),uRt:[W*FGK/rt.w,H*FGK/rt.h],uTn:[ASP/IF,1/IF],uAmp:IVG3.amp,uIso:IVG3.iso,uDet:IVG3.det,uLob:IVG3.lob,uDn:IVG3.dn,uSeed:floor(f)%8,uJ:JOURNEY?1:0});g.disable(g.SCISSOR_TEST);g.disable(g.BLEND);}}
// ---- mist in the landscape: marched between the camera and the scene. Texture uHt: height of the tree tops on the 5 m grid of the land. How much mist lies where follows the
// coarse cover table of the clip (36_b_mist.js), laid on the land once for the whole shot (iMistMap); its shape comes from the shared noise volume, which stays with the land too, so the banks pass by with the trees.
// The banks fill the space between the crowns, single tall trees stand out of them; a thin even haze (uTh) joins them.
const IMT={k:[-.40,1.55,1.6,.05],h:[-2,8,8,8],th:[.75,.012,1.15],mw:[1.8,.18,.8,10],wm:.30};
const FS_IFOG=G_ID+G_IV+`in vec2 uv;uniform sampler2D uDp,uHt,uGd;uniform sampler3D uN;uniform mat4 uCm,uVP,uPVP;uniform vec3 uEye,uHz,uFc[3],uFt;uniform vec4 uK,uQ,uMg;uniform vec2 uRt,uTn,uGo,uGn;uniform vec3 uTh;uniform vec4 uMw,uMo;uniform sampler2D uMm;uniform float uFk,uSh,uShP,uT,uSeed,uNr,uEd;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
float land(vec2 p){return textureLod(uHt,(p-uGo)/(uGn*5.)+.5/uGn,0.).r;}
// share and brightness of the mist over the land, coarse map
vec2 guide(vec2 p){return textureLod(uGd,(p-uMg.xy)/uMg.zw,0.).rg;}
// cover from the map of the land (36_b_mist.js), y: how well it is known there
vec2 wld(vec2 p){vec2 c=(p-uMo.xy)/uMo.zw,e=smoothstep(vec2(0.),vec2(.05),c)*smoothstep(vec2(1.),vec2(.95),c);return textureLod(uMm,c,0.).rg*vec2(1.,e.x*e.y*uMw.z);}
// x: mist density at p (landscape metres), h = height above the tree tops, g = share of mist; y: its fine structure for the light. gFar: far away the mist lies higher and is thinner
// over top() there is none, whatever the noise says: there the rest need not be looked up (y does not count where x is 0)
// the one flight (uEd): the maps of the mist end at z = 32, over the meadow behind it stood only the drawn-out last row of them, a bank that she flew through and out of: the whole mountain cleared up in a second.
// There the air is clear; what lies beyond has a thin blue haze that belongs to the distance alone. Share of that air at a place, with a soft, uneven edge
float mead(vec2 p,float n){return uEd*smoothstep(4.,64.,p.y+(n-.5)*36.);}
float gFar;float top(float b,float c){return max(uQ.x,uQ.y+gFar*16.)+(b-.5)*uQ.z+(c-.45)*9.+uQ.w+.01;}
vec2 dn(vec3 p,float h,float lod){vec3 q=vec3(p.x+uT*.5,p.y*1.5,p.z);float a=textureLod(uN,q/170.+vec3(.21,.13,.47),lod).b,b=textureLod(uN,q/64.+vec3(.61,.33+a*.4,.07),lod).b;if(h>top(b,1.))return vec2(0.);float c=textureLod(uN,q/27.+vec3(b,a,b)*.7,lod).r;if(h>top(b,c)||uK.x+max(uK.y,0.)+((a-.5)*.9+(b-.5)+(c-.45)*.62+.18)*uK.z<0.)return vec2(0.);float e=textureLod(uN,q/11.+vec3(a,c,b)*.6,lod).b;
 vec2 wm=wld(p.xz+vec2((b-.5)*uMw.w+(e-.5)*6.,(c-.45)*uMw.w));float g=mix(guide(p.xz+vec2(b-.5,c-.45)*50.).r,clamp((wm.x-.45)*uMw.x+.45+uMw.y,0.,1.),wm.y);
 float t=mix(uQ.x,uQ.y,g)+gFar*16.*g+(b-.5)*uQ.z+(c-.45)*9.,s=uK.x+uK.y*g+((a-.5)*.9+(b-.5)+(c-.45)*.62+(e-.5)*.36)*uK.z;return vec2(smoothstep(0.,uTh.z,s)*smoothstep(t+uQ.w,t-uQ.w,h)*(1.-mead(p.xz,b)),c*.65+e*.35);}
void main(){vec2 q=(uv*2.-1.)*uTn;vec3 rv=vec3(q,-1.);float len=length(rv);vec3 rd=mat3(uCm)*rv/len;float zs=texelFetch(uDp,ivec2(gl_FragCoord.xy*uRt),0).z,j=fract(52.9829189*fract(dot(gl_FragCoord.xy+uSeed*5.588,vec2(.06711056,.00583715)))),zm=min(zs,1150.),t=26.+j*2.4,T=1.,zz=0.,zw=0.;vec3 S0=uEye-vec3(0.,0.,uSh)+rd*min(zs,900.);vec2 G=guide(S0.xz+(vec2(textureLod(uN,S0/290.+vec3(.3,.1,.7),0.).b,textureLod(uN,S0/290.+vec3(.8,.6,.2),0.).b)-.5)*70.);vec3 C=vec3(0.),E=uEye-vec3(0.,0.,uSh);float br=mix(.70,1.06,clamp((G.g-.62)/.32,0.,1.));
 for(int i=0;i<150;i++){if(t>zm||T<.02)break;vec3 p=E+rd*t;float h=p.y-land(p.xz),st=max(2.4,t*.018);if(h>44.){t+=max(st,(h-42.)*.55);if(p.y>240.&&rd.y>0.)break;continue;}
  gFar=smoothstep(150.,480.,t);if(h>top(1.,1.)||uEd*p.z>82.){t+=st;continue;}float lod=log2(max(1.,t/150.));vec2 D1=dn(p,h,lod);float d=D1.x;if(d>.004){st*=.75;float d2=dn(p+vec3(3.4,8.2,-3.2),h+8.,lod+.5).x,li=clamp(.62+(d-d2)*.55+(D1.y-.47)*1.5-max(0.,-h)*.012,.0,1.);
   float al=1.-exp(-d*uK.w*mix(1.1,1.,smoothstep(45.,150.,t))*(1.-.40*gFar)*(1.-gFar*uFk)*(1.+2.5*smoothstep(.08,.45,-rd.y)*(1.-uNr*smoothstep(190.,90.,t)))*mix(1.,.07+.10*smoothstep(.5,.75,D1.y),uNr*smoothstep(170.,70.,t))*min(st,zm-t+.5));vec3 c=li>.5?mix(uFc[1],uFc[2],li*2.-1.):mix(uFc[0],uFc[1],li*2.);c=mix(uHz,c,exp(-t*.00030))*mix(vec3(.70,.86,.88),vec3(1.),smoothstep(45.,150.,t));C+=T*al*c;zz+=t*T*al;zw+=T*al;T*=1.-al;}t+=st;}
 {vec2 wm=wld(S0.xz);G.r=mix(G.r,wm.x,wm.y);}float a0=(uTh.x*G.r*(.35+.65*G.r)+uTh.y)*smoothstep(24.,120.,zs)*(1.-smoothstep(1200.,2600.,zs)),ed=mead(S0.xz,.5);if(ed>0.)a0=mix(a0,min(zs,1200.)*.00045*(1.-smoothstep(1200.,2600.,zs)),ed);a0=1.-exp(-a0);C+=T*a0*uFt;zz+=min(zs,400.)*.8*T*a0;zw+=T*a0;T*=1.-a0;
 C*=br;
 float a=1.-T;if(a<.004)discard;vec3 P=uEye+rd*(zz/zw);oC=vec4(C,a);oV=vec4(vel(uVP*vec4(P,1.),uPVP*vec4(P+vec3(0.,0.,uShP-uSh),1.))*a,0.,a);}`;
// cover and brightness of the mist, measured in the pictures of the clip (20 x 11 values every 6 frames), thrown onto the land from the camera of each frame and averaged there: one map for the whole shot
const IMP={x0:-700,z0:-1300,s:12,nx:110,nz:111};
function iMistMap(H,cam){const{x0,z0,s,nx,nz}=IMP,ch='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_',o=new Float32Array(nx*nz*2),w=new Float32Array(nx*nz);
 for(const k in IMG){const f=+k,c=cam(f),m=c.w,e=[c.pos[0],c.pos[1],c.pos[2]-iShift(f)];for(let j=0;j<11;j++)for(let i=0;i<20;i++){const q=(j*20+i)*2,a=ch.indexOf(IMG[k][q])/63,b=.5+ch.indexOf(IMG[k][q+1])/126,d=V.norm(M.dir(m,[((i+.5)/10-1)*ASP/IF,(1-(j+.5)/5.5)/IF,-1]));let t=24,hit=false;for(;t<1150;t+=max(2,t*.02))if(e[1]+d[1]*t<H(e[0]+d[0]*t,e[2]+d[2]*t)){hit=true;break;}if(!hit)continue;
   const x=(e[0]+d[0]*t-x0)/s,z=(e[2]+d[2]*t-z0)/s,R=max(1.1,t*.045/s),n=Math.ceil(R*2.2);for(let v=max(0,floor(z)-n);v<=min(nz-1,floor(z)+n);v++)for(let u=max(0,floor(x)-n);u<=min(nx-1,floor(x)+n);u++){const g=exp(-((u-x)**2+(v-z)**2)/(R*R))/(R*R)*(1.2-a);w[v*nx+u]+=g;o[(v*nx+u)*2]+=g*a;o[(v*nx+u)*2+1]+=g*b;}}}
 // places the clip never shows take the mean of their neighbours
 const kn=w.map(v=>v>.02?1:0);for(let p=0;p<nx*nz;p++)for(let c=0;c<2;c++)o[p*2+c]=kn[p]?o[p*2+c]/w[p]:c?.8:.42;for(let it=0;it<160;it++)for(let v=0;v<nz;v++)for(let u=0;u<nx;u++){const p=v*nx+u;if(kn[p])continue;const l=u?p-1:p,r=u<nx-1?p+1:p,a=v?p-nx:p,b=v<nz-1?p+nx:p;for(let c=0;c<2;c++)o[p*2+c]=(o[l*2+c]+o[r*2+c]+o[a*2+c]+o[b*2+c])/4;}
 return o;}
class IFog{constructor(H,cam){const g=gl,{x0,z0,s,nx,nz}=IG,d=new Float32Array(nx*nz);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)d[j*nx+i]=H(x0+i*s,z0+j*s);
  const mk=(f,w,h)=>{const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,f,w,h);for(const[p,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,p,v);return t;};
  this.t=mk(g.R16F,nx,nz);g.texSubImage2D(g.TEXTURE_2D,0,0,0,nx,nz,g.RED,g.FLOAT,d);this.gd=mk(g.RG16F,IMP.nx,IMP.nz);g.texSubImage2D(g.TEXTURE_2D,0,0,0,IMP.nx,IMP.nz,g.RG,g.FLOAT,iMistMap(H,cam));this.mm=mk(g.RG16F,IMW.nx,IMW.nz);g.texSubImage2D(g.TEXTURE_2D,0,0,0,IMW.nx,IMW.nz,g.RG,g.FLOAT,iMW);this.pr=new Prog('ifog',FS_IFOG);}
 draw(rt,f,cc,pc,sh,shp,scene,k){const{x0,z0,nx,nz}=IG,g=gl,F=k?k.F:IF;blendPre();fsq(this.pr,{uDp:scene,uHt:this.t,uGd:this.gd,uN:NOISE3,uCm:cc.w,uVP:cc.vp,uPVP:pc.vp,uEye:cc.pos,uHz:D(66,138,184),uFc:[...D(120,158,184),...D(192,212,232),...D(236,243,250)],uFt:D(132,174,190),uFk:.3,uMg:[IMP.x0-IMP.s/2,IMP.z0-IMP.s/2,IMP.nx*IMP.s,IMP.nz*IMP.s],uMm:this.mm,uMw:IMT.mw,uMo:[IMW.x0,IMW.z0,IMW.nx*IMW.s,IMW.nz*IMW.s],uK:IMT.k,uQ:IMT.h,uTh:IMT.th,uRt:[(k?k.w:W*FGK)/rt.w,(k?k.h:H*FGK)/rt.h],uTn:[ASP/F,1/F],uGo:[x0,z0],uGn:[nx,nz],uSh:sh,uShP:shp,uT:(f-2258)/30,uSeed:floor(f)%8,uNr:iNr(f),uEd:JOURNEY?1:0});gl.disable(gl.BLEND);}}
