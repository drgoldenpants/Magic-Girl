// ---------- Shots H and N: two layers of cloud, one over the sea and one on the other side of her ----------
// Three things make a picture. (1) A coarse table of the light by direction, measured in the clip; over time it changes only slowly and widely, so that no cloud swells up or fades in place. (2) A coarse map of each layer: how much lighter or darker than the table the
// cloud is there (assets/storm_H.bin.gz, storm_N.bin.gz, written by tools/storm_fit/fit.py). The layers lie still in the air and rush past, each with its own measured speed.
// (3) Everything fine is computed: puffs from a tile of cloud tops (assets/storm_puffs.webp, tools/bake_puffs.mjs) cut out along a height, so that clouds get crisp round outlines, lit from the sun's side
// and drawn out along the flight by the time the shutter is open. How strong the fine part is comes from the table, too (measured roughness).
// (4) Cloud fronts: outlines the eye follows (golden edges on the floor, the line of cloud at the horizon, the towers). Their course was read from the clip (a few points, see `fronts` in the
// scenes); they lie still in the air like everything else. The billowed outline, the bright rim, the shaded body and the dark in front of it are computed from the same tile.
// Rule for all of it: a cloud comes out of the distance or in over the edge of the picture and leaves past her. Nothing may be faded in or out by the frame number.
// Directions in the picture frame: R right along the horizon (sun side), U towards the sea side, C along the flight. All positions in the picture are in 1280 x 720 units.
const STORMF=360/Math.tan(rad(35));
// straight lines between keys [frame, value]
const linKeys=(K,f)=>{if(f<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(f<=K[i][0])return mix(K[i-1][1],K[i][1],(f-K[i-1][0])/(K[i][0]-K[i-1][0]));return K[K.length-1][1];};
// the tile of cloud tops, blurred along the flight over 4, 8 .. 512 of its 1024 rows; spread of height and light left after each blur
const PUFFN=1024,PUFFL=8;
const FS_PBLUR=`uniform sampler2D uC;uniform int uN,uD;out vec4 o;void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 s=vec4(0.);for(int i=0;i<uN;i++){vec4 c=texelFetch(uC,ivec2(p.x,(p.y+(uD==1?i-2:(2*i-1)*uD/2)+4096)&1023),0);s+=uD==1?vec4(c.r,c.a,0.,1.):c;}o=s/float(uN);}`;
const G_PUFF=`uniform highp sampler2DArray uTile;const vec2 PS[8]=vec2[8](vec2(1.,1.),vec2(.99,.99),vec2(.99,.98),vec2(.99,.95),vec2(.97,.90),vec2(.92,.82),vec2(.83,.70),vec2(.59,.50));
// height and light of the cloud tops at p (in tiles), drawn out over L rows (in tiles); m: size of a picture point across. Both have mean 0 and spread 1
// h: share of the large shapes that is taken out, because those come from the measured maps
vec2 puff(vec2 p,float L,float m,float h){float k=clamp(log2(max(L*1024.,1.)),2.,8.99)-2.,l=clamp(log2(max(m*1024.,1e-3)),0.,7.),i=floor(k);k-=i;int j=int(i);vec2 a=textureLod(uTile,vec3(p,i),l).rg,b=textureLod(uTile,vec3(p,i+1.),l).rg;a=mix(a,b,k)-.50196;if(h>0.)a-=h*(textureLod(uTile,vec3(p,i+floor(k+.5)),7.).rg-.50196);return a*8./mix(PS[j],PS[j+1],k);}
`;
const FS_STORM=G_NOISE+G_DL+G_DEC+G_PUFF+`in vec2 uv;layout(location=0)out vec4 o;layout(location=1)out vec4 v;uniform sampler2D uE,uM0,uM1,uIsle;uniform vec3 uX,uY,uZ,uGX,uGY,uGZ,uGo;uniform vec4 uMap,uLand,uGv;uniform vec3 uLg;uniform vec4 uFl[4];uniform vec3 uFc,uWarm;
uniform vec4 uRun;      // way flown over the sea side and the other side, way during the shutter
uniform vec2 uDz,uXs;   // length of a row of the maps; columns: x = uXs.x * sinh(uXs.y * (-1..1))
uniform vec4 uP0,uP1,uP2,uP3,uP4,uP5,uP6,uP7;uniform float uPx;
uniform vec2 uFp[54],uFr;uniform vec4 uFa[6],uFb[6],uFd[6],uFe[6];   // fronts: 9 points each, horizon cos sin | strength, side, size of the puffs, their height | rim width strength, body width shade | gold, flatness | relief, 1: lies on the floor, distance its sizes are given for, way flown (standing fronts: share of the distance flown during the exposure)
float s2(float t){t=clamp(t,0.,1.);return sin(t*t*(3.-2.*t)*1.5707963);}
vec4 E(vec2 p){vec2 z=vec2(textureSize(uE,0)),i=floor(p),f=p-i;vec4 s=vec4(0.);vec4 a=vec4((1.-f.x)*(1.-f.x)*(1.-f.x),3.*f.x*f.x*f.x-6.*f.x*f.x+4.,-3.*f.x*f.x*f.x+3.*f.x*f.x+3.*f.x+1.,f.x*f.x*f.x)/6.,b=vec4((1.-f.y)*(1.-f.y)*(1.-f.y),3.*f.y*f.y*f.y-6.*f.y*f.y+4.,-3.*f.y*f.y*f.y+3.*f.y*f.y+3.*f.y+1.,f.y*f.y*f.y)/6.;
 for(int y=0;y<4;y++)for(int x=0;x<4;x++)s+=a[x]*b[y]*texelFetch(uE,ivec2(clamp(i+vec2(x-1,y-1),vec2(0.),z-1.)),0);return s;}
// colour that goes with a brightness: night blue, lavender, rose, peach, cream
const vec3 RC[12]=vec3[12](vec3(-0.0310,-0.0341,0.0711),vec3(0.0097,0.0484,0.2419),vec3(0.0503,0.1309,0.4128),vec3(0.1615,0.2220,0.5147),vec3(0.3104,0.3104,0.5708),vec3(0.4687,0.3989,0.6083),vec3(0.5978,0.4982,0.6576),vec3(0.7278,0.5982,0.6979),vec3(0.8403,0.7002,0.7503),vec3(0.9537,0.8031,0.7930),vec3(1.0001,0.9193,0.8991),vec3(1.0200,1.0200,1.0000));
vec3 ramp(float l){float x=clamp(l*10.+.5,0.,10.999);int i=int(x);return mix(RC[i],RC[i+1],x-float(i));}
float lay(vec2 p,bool s){float c=(clamp(asinh(p.x/uXs.x)/uXs.y,-1.,1.)+1.)*.5;vec2 n=vec2(textureSize(uM0,0)),k=vec2(c*(n.x-1.001)+.5,(min(p.y,12.)+(s?uRun.x:uRun.y))/(s?uDz.x:uDz.y)+.5);
 return s?(textureLod(uM0,k/n,0.).r-.50196)*1.2850:(textureLod(uM1,k/vec2(textureSize(uM1,0)),0.).r-.50196)*1.2850;}
void front(int i,vec2 P,vec3 F,vec2 fp,float lc,inout float l,inout vec3 G){vec4 a=uFa[i],b=uFb[i],c=uFd[i],h=uFe[i];bool fl=h.y>.5;float so=1.6;if(fl){if(F.z>0.||F.y>11.9)return;float z=clamp(h.z/max(F.y,.1),.05,12.);a.w*=z;so=max(1.6,3.*z);b.xz*=z;c.x*=z;a.x*=smoothstep(12.,6.,F.y);}else so=clamp(.5*h.w*${STORMF.toFixed(1)}*sqrt(F.x*F.x+1.)/max(F.y,.01),1.6,60.);float m=1e9,t=0.,g=1.;for(int j=0;j<8;j++){vec2 p=uFp[i*9+j],d=uFp[i*9+j+1]-p,v=P-p;float k=clamp(dot(v,d)/dot(d,d),0.,1.);v-=d*k;float q=dot(v,v);if(q<m){m=q;t=(float(j)+k)*.125;g=sign(d.x*v.y-d.y*v.x);}}
 float s=sqrt(m)*g*a.y;if(s>b.z*4.+b.x*4.+60.||s<-c.x*4.-60.)return;vec2 o=P-uFp[i*9+4],q=vec2(o.x*uFr.x-o.y*uFr.y,(o.x*uFr.y+o.y*uFr.x)*c.w)/a.z;float u=uPx*${STORMF.toFixed(1)}/a.z,L=0.;if(fl){float k=${STORMF.toFixed(1)}/(h.z*a.z);q=vec2(F.x,(F.y+h.w)*c.w/h.z)*k;u=fp.x*k;L=fp.y*c.w/h.z*k;}if(!fl)u=max(u,.6*so*step(1.7,so)/a.z);vec2 n=puff(q+.13*float(i),L,u,0.),k=puff(q*2.9+.37,L*2.9,u*2.9,0.);float z=h.x;s+=(n.x*.8+k.x*.3*z)*a.w;
 float w=a.x*smoothstep(0.,.16,t)*smoothstep(1.,.84,t),e=smoothstep(-so,so,s),r=exp(-max(s,0.)/b.x),y=(n.y*.7+k.y*.5)*z;
 l=mix(l,lc,w*e*.75*exp(-max(s,0.)/(b.z*2.)));l+=w*mix(-c.y*exp(min(s,0.)/c.x),b.y*r*max(.8+.3*y,0.)-b.w*(1.-r)*exp(-max(s,0.)/b.z)*max(1.-.7*y,0.),e);G+=w*e*r*c.z*vec3(.06,-.003,-.075);}
void main(){vec2 P=vec2(uv.x*1280.,720.-uv.y*720.);vec3 d=normalize(vec3((P.x-640.)/${STORMF.toFixed(5)},(360.-P.y)/${STORMF.toFixed(5)},-1.)),q=vec3(dot(d,uX),dot(d,uY),dot(d,uZ));float az=degrees(atan(q.x,q.z)),el=degrees(asin(clamp(q.y,-1.,1.)));vec2 z=vec2(textureSize(uE,0));
 vec4 e=E(vec2(clamp((az+66.)/132.,0.,1.)*(z.x-1.),clamp((sign(el)*pow(abs(el)/60.,.6)+1.)*.5,0.,1.)*(z.y-1.)));float l0=dot(e.rgb,vec3(.3,.55,.15)),am=e.a;
 // place in the layer
 bool s=q.y>0.;float y=max(abs(q.y),1e-3),X=q.x/y,Z=max(q.z,0.)/y,sp=s?uRun.z:uRun.w,r2=X*X+Z*Z+1e-6,ra=uPx*(1.+r2),ta=uPx*sqrt(1.+r2),m=sqrt((X*X*ra*ra+Z*Z*ta*ta)/r2),L=sp+sqrt((Z*Z*ra*ra+X*X*ta*ta)/r2),run=s?uRun.x:uRun.y,Zf=min(Z,40.);
 // cloud tops in three fixed sizes, pinned to the layer: she flies past them, nothing changes its shape on the way
 float pl=s?uP0.x*uP1.x:uP0.y*uP1.y;vec2 n=vec2(0.);for(int i=0;i<3;i++){vec2 sc=vec2(s?uP0.x:uP0.y,pl)*(i==0?1.:i==1?.37:.14);n+=(i==0?vec2(1.):i==1?uP4.xy:uP6.xy)*smoothstep(i==0?3.:.8,i==0?.8:.2,L/sc.y)*puff(vec2((X+(s?0.:1.7)+float(i)*.37)/sc.x,(Zf+run+float(i)*2.1)/sc.y),L/sc.y,m/sc.x,i==0?uP6.z:0.);}
 // the clouds at the horizon are so far away that they stand still in their direction
 float far=uP7.z*smoothstep(uP7.w,uP7.w*.3,abs(el));if(far>0.){vec2 g=vec2(az,abs(el))/uP7.xy+(s?.31:.77);float u=uPx*57.3/uP7.x;n=mix(n,puff(g,0.,u,0.)+vec2(.4,.6)*puff(g*2.9+.37,0.,u*2.9,0.),far);L*=1.-far;}
 float fd=clamp((13.-Z)/5.,0.,1.)*clamp((Z+.2)/.3,0.,1.)*clamp((9.-abs(X))/6.,0.,1.);fd=fd*fd*(3.-2.*fd);
 vec2 wp=uP1.zw*n.x*clamp(am/.08,0.,1.5);wp.y*=max(Z*.5,1.);float l=l0+lay(vec2(X,Z)+wp,s)*fd*(s?uP5.x:uP5.y);am*=max(clamp((uP2.x-Z)/uP2.x*1.6,0.,1.),far);
 // cloud is where the tops reach above a level that falls as the coarse picture gets lighter
 float th=clamp((l-(s?uP3.x:uP3.y))/uP2.y,-.5,.5)*3.2,we=mix(uP2.z,uP4.w,clamp((log2(max(L/pl*1024.,1.))-3.)*.2,0.,1.)),c=clamp((n.x+th)/we*.5+.5,0.,1.);c=c*c*(3.-2.*c);float dk=clamp(5.3*(l-.02),0.,1.)*clamp((1.12-l)/.3,0.,1.);
 float lc=l;l+=dk*am*((s?uP3.z:uP3.w)*(c-clamp(.5+th*.38,0.,1.))+(s?uP2.w:uP5.z)*n.y*(.35+.65*c)+1.5*4.*c*(1.-c)*clamp(.35+.5*n.y,0.,1.5)*clamp((l-.2)/.3,0.,1.));vec3 gold=vec3(0.);for(int i=0;i<6;i++)if(uFa[i].x>0.)front(i,P,vec3(X,Z,q.y),vec2(ta,ra),lc,l,gold);
 for(int i=0;i<4;i++)if(uFl[i].w<0.){float g=length(P-uFl[i].xy)/uFl[i].z;l*=1.+uFl[i].w*exp(-g*g*g);}
 l=max(l<.85?l:.85+.17*(1.-exp((.85-l)/.17)),.03+.22*l0);
 // the cast of a direction (table minus ramp): where the cloud opens on the sea side the warm part of it goes, there is blue water behind
 vec3 tone=e.rgb-ramp(l0);if(s)tone*=1.-clamp((l0-l)/l0*1.8,0.,1.)*smoothstep(0.,.06,tone.r-tone.b);vec3 C=ramp(l)+tone+dk*am*n.y*uP6.w*vec3(.35,0.,-.45)+gold+uWarm*clamp((l-.3)*2.5,0.,1.);
 q=vec3(dot(d,uGX),dot(d,uGY),dot(d,uGZ));      // the coast has its own measured far point
 vec2 g=q.xz/max(q.y,.012)*uGo.z+uGo.xy,u=vec2(g.x-uMap.x,uMap.y-g.y)/uMap.zw,gx=dFdx(u),gy=dFdy(u);
 if(q.y>.012&&uLand.y>0.){
  if(all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.)))){vec4 h=vec4(0.);for(int i=0;i<5;i++){vec4 b=textureGrad(uIsle,u-vec2(-uGv.x,uGv.y)/uMap.zw*(float(i)*.25-.5),gx,gy);h+=vec4(b.rgb*b.a,b.a)*.2;}h.rgb/=max(h.a,1e-4);
   float cov=1.-(1.-smoothstep(uLand.z,uLand.w,l))*smoothstep(0.,.10,u.x)*(1.-smoothstep(mix(.9,.56,uGv.z*smoothstep(.40,.52,u.y)),mix(1.,.72,uGv.z*smoothstep(.40,.52,u.y)),u.x))*smoothstep(0.,.03,min(u.y,1.-u.y));C=mix(C,h.rgb*uLg,min(1.,h.a*uLand.x)*uLand.y*smoothstep(.012,.05,q.y)*(1.-cov));}}
 for(int i=0;i<4;i++)if(uFl[i].w>0.){float g=length(P-uFl[i].xy)/uFl[i].z;C+=uFl[i].w*uFc*(.34*exp(-pow(g*1.2,1.3))*(.6+.8*c)+.45*exp(-pow(g*3.6,1.4)));}
 o=vec4(dec(clamp(C,0.,.992)),1.);v=vec4(0.);}`;
// the journey only: what lies in the light over the same sky. Its own program, so that the film with cuts keeps its own to the last bit.
// Directions as above (R, U towards the sea, C along the flight). uJs: the sun; uJa: strength of the sun, of the golden edges, of the rain, of the far lightning; uJl: place of the lightning (azimuth, height) and of two shafts of rain
const FS_STORMJ=FS_STORM.replace('void main(){','uniform vec3 uJs;uniform vec4 uJa,uJl;uniform float uEnd;float LAND=0.;void main(){').replace('C=mix(C,h.rgb*uLg,','LAND=min(1.,h.a*1.6)*(1.-cov);C=mix(C,h.rgb*uLg,').replace(' o=vec4(dec(clamp(C,0.,.992)),1.);',` {vec3 J=vec3(dot(d,uX),dot(d,uY),dot(d,uZ)),au=vec3(1.,.70,.36);float an=degrees(acos(clamp(dot(J,uJs),-1.,1.))),saz=degrees(atan(uJs.x,uJs.z)),sel=degrees(asin(uJs.y)),da=az-saz;
  // the sea where the clouds are open: swell, the shadow of the clouds, and the road of light under the sun
  if(J.y>.012){vec2 w=fwidth(g)+1e-6;float ww=max(w.x,w.y),op=(1.-c)*(1.-smoothstep(.30,.62,l))*smoothstep(.02,.10,J.y),f1=1.-smoothstep(.15,.6,ww*26.),f2=1.-smoothstep(.15,.6,ww*90.),a=n2(g*vec2(26.,9.)),b=n2(g*vec2(90.,34.)+7.),sh=smoothstep(-.02,.22,lay(vec2(X-.35,Z+.5),true));
   C*=1.+op*((a-.5)*.22*f1+(b-.5)*.26*f2-.34*sh);
   float ro=exp(-pow(da/(5.+.30*el+17.*uEnd),2.)-max(el-5.,0.)/13.)*uJa.x,gli=pow(a,2.)*.9*f1+pow(b,3.)*2.4*f2+.18;C+=au*op*ro*gli*(.80+.55*uEnd)*(1.-.6*sh);
   // the last pictures (uEnd): the open sea mirrors the evening sky, violet, warmer towards the sun, the more the flatter one looks at it
   op*=1.-LAND;C+=op*uEnd*mix(vec3(.30,.20,.50),vec3(.95,.50,.36),exp(-an/34.))*(.09+.34*pow(1.-clamp(J.y,0.,1.),3.))*(.62+.55*a*f1+.35*b*f2)*(1.-.35*sh)+op*uEnd*vec3(1.,.62,.36)*(pow(b,4.)*f2*2.6+pow(a,4.)*f1*1.1)*exp(-abs(da)/46.)*(1.-.6*sh);}
  C+=uEnd*c*mix(vec3(.050,.006,.075),vec3(.03,-.035,-.075),exp(-an/42.))*(.4+.6*l);
  // shafts of rain under the far clouds, slanting a little; they stand so far away that they keep their direction
  for(int i=0;i<2;i++){float a0=i==0?uJl.z:uJl.w,x=(az-a0+el*.55)/(i==0?5.5:4.),r=exp(-x*x)*smoothstep(1.6,-.4,el)*smoothstep(-15.,-5.,el)*uJa.z;C=mix(C,vec3(.17,.19,.40)*(.75+.5*l),r*(.42+.18*n2(vec2((az+el*.55)*.8,3.+float(i)))));}
  // light inside a far cloud
  {vec2 e2=vec2(az-uJl.x,(el-uJl.y)*1.5);C+=vec3(.62,.50,1.)*uJa.w*exp(-dot(e2,e2)/70.)*(.25+.75*smoothstep(.1,.9,l))*(.55+.7*c);}
  // edges of the clouds that catch the sun
  C+=vec3(1.,.62,.22)*uJa.y*(4.*c*(1.-c))*(.35+.65*exp(-an/28.))*smoothstep(.18,.5,l)*(.5+.5*clamp(n.y+.5,0.,1.));
  // the sun itself between the far clouds, its glow and rays that open round it
  float ph=atan(el-sel,da),ry=n2(vec2(ph*4.1+3.,1.7))*.65+n2(vec2(ph*11.+9.,5.1))*.35;ry=smoothstep(.40,.78,ry);
  C+=uJa.x*(au*(.62*exp(-an/2.2)+.20*exp(-an/8.)+.085*(1.-.55*uEnd)*exp(-an/28.))*(1.-.55*smoothstep(.45,1.,l))+vec3(1.,.76,.44)*ry*.26*exp(-an/21.)*(1.-exp(-an/3.5))+vec3(1.,.93,.78)*1.1*smoothstep(.5,.95,uJa.x)*smoothstep(1.9,1.1,an));}
 o=vec4(dec(clamp(C,0.,.992)),1.);`);
class StormLayers{
 constructor(name){const b=ASSET[name],[nt,ne,na,nx,...nz]=new Uint16Array(b,0,6),dz=[...new Float32Array(b,16,2)],N=nt*ne*na,e=new Uint16Array(b,24,N*3),a=new Uint8Array(b,24+N*6,N),E=this.E=new Float32Array(N*4);for(let i=0;i<N;i++){for(let c=0;c<3;c++)E[i*4+c]=e[i*3+c]/40000;E[i*4+3]=a[i]/255*.16;}this.n=[nt,ne,na];this.dz=dz;
  this.et=tex2D(na,ne,gl.RGBA32F,{nearest:true});this.eb=new Float32Array(na*ne*4);let o=24+N*7;this.map=nz.map(h=>{const t=tex2D(nx,h,gl.R8);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,nx,h,gl.RED,gl.UNSIGNED_BYTE,new Uint8Array(b,o,nx*h));gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);o+=nx*h;return t;});
  if(!StormLayers.p){StormLayers.p=new Prog('storm',FS_STORM);StormLayers.tile();}}
 // the tile and its blurred copies: every step averages two copies of the one before
 static tile(){const n=PUFFN,T=gl.createTexture(),A=gl.TEXTURE_2D_ARRAY,q=new Prog('pblur',FS_PBLUR),raw=assetTex('storm_puffs.webp',{mips:false}),t=[0,1].map(()=>tex2D(n,n,gl.RG8,{nearest:true})),fb=t.map(x=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,x,0);return f;});
  gl.activeTexture(gl.TEXTURE0+12);gl.bindTexture(A,T);gl.texStorage3D(A,8,gl.RG8,n,n,PUFFL);gl.texParameteri(A,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
  for(let k=0;k<PUFFL;k++){gl.bindFramebuffer(gl.FRAMEBUFFER,fb[k&1]);gl.viewport(0,0,n,n);fsq(q,k?{uC:t[1-(k&1)],uN:2,uD:2<<k}:{uC:raw,uN:4,uD:1});gl.activeTexture(gl.TEXTURE0+12);gl.bindTexture(A,T);gl.copyTexSubImage3D(A,0,0,0,k,0,0,n,n);}
  gl.generateMipmap(A);gl.bindFramebuffer(gl.FRAMEBUFFER,null);fb.forEach(f=>gl.deleteFramebuffer(f));[...t,raw].forEach(x=>gl.deleteTexture(x));gl.activeTexture(gl.TEXTURE0);StormLayers.T=T;}
 // colours and roughness by direction at time x (0..1)
 table(x){const[nt,ne,na]=this.n,t=clamp(x*(nt-1),0,nt-1.001),i=floor(t),u=t-i,m=ne*na*4,E=this.E,b=this.eb;for(let k=0;k<m;k++)b[k]=mix(E[i*m+k],E[(i+1)*m+k],u);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.et);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,na,ne,gl.RGBA,gl.FLOAT,b);return this.et;}
 // the fronts of a scene at frame f as uniforms. They lie still in the air: points read from the picture at frame `at` are put on the cloud floor (floor) or upright at a distance (depth) and she flies past them,
 // so they come out of the haze or in over the edge and leave the same way; way: the layer they belong to, far: for clouds farther off than that layer, how much slower they pass. still: so far away that they stand still in their direction
 static fronts(S,f,toS){const p=new Float32Array(108),A=new Float32Array(24),B=new Float32Array(24),D=new Float32Array(24),R=new Float32Array(24),[,,g]=S.cam(f),lev=(k,[x,y])=>{const[a,b,h]=S.cam(k),c=cos(rad(h)),s=sin(rad(h)),u=x-a,v=b-y;return[u*c+v*s,-u*s+v*c];};
  // 9 points on a smooth curve through the given ones
  const nine=Q=>{const m=Q.length-1,o=[];for(let h=0;h<9;h++){const x=h/8*m,e=min(floor(x),m-1),v=x-e,[a,b,c,d]=[-1,0,1,2].map(n=>Q[clamp(e+n,0,m)]);o.push([0,1].map(n=>.5*(2*b[n]+(c[n]-a[n])*v+(2*a[n]-5*b[n]+4*c[n]-d[n])*v*v+(3*b[n]-a[n]-3*c[n]+d[n])*v*v*v)));}return o;};
  S.fronts.slice(0,6).forEach((F,i)=>{let Q,z=1,w=F.s,fl=0,m=1,go=0;
   if(F.still)Q=nine(F.p.map(q=>lev(F.at,q)));
   else{go=(S.run(f)[F.way]-S.run(F.at)[F.way])*(F.far||1);Q=F.p.map(q=>lev(F.at,q));
    if(F.depth){const d=F.depth-go;if(d<F.depth*.035)return;z=F.depth/d;Q=nine(Q).map(q=>[q[0]*z,q[1]*z]);w*=sstep(.1,.3,z);const h=linKeys(S.shutter,f)/2;go=(S.run(f+h)[F.way]-S.run(f-h)[F.way])*(F.far||1)/d;}
    else{fl=1;Q=nine(Q.map(q=>{const t=STORMF/-q[1];return[q[0]*t/STORMF,t];}));m=Q[4][1];if(Q.every(q=>q[1]-go<.3))return;Q=Q.map(q=>{const d=max(q[1]-go,.12);return[q[0]*STORMF/d,-STORMF/d];});}}
   Q.forEach((q,h)=>p.set(toS(...q),(i*9+h)*2));
   A.set([w,F.side,F.size*z,F.size*F.bulge*z],i*4);B.set([F.rim[0]*z,F.rim[1],F.body[0]*z,F.body[1]],i*4);D.set([F.dark[0]*z,F.dark[1],F.gold,F.flat||1],i*4);R.set([F.relief,fl,m,go],i*4);});return{uFp:p,uFa:A,uFb:B,uFd:D,uFe:R,uFr:[cos(rad(g)),sin(rad(g))]};}
 // K: look of the fine part (see SCENES.H.puffs)
 draw(x,U,K){const p=(U.uJs?StormLayers.pJ||=new Prog('stormj',FS_STORMJ):StormLayers.p).use({uE:this.table(x),uM0:this.map[0],uM1:this.map[1],uDz:this.dz,uXs:[.7,3.1],uPx:1280/W/STORMF,
   uP0:[K.size[0],K.size[1],0,0],uP1:[K.long[0],K.long[1],K.warp[0],K.warp[1]],uP2:[K.far,K.range,K.edge[0],K.light[0]],uP3:[K.level[0],K.level[1],K.deep[0],K.deep[1]],uP4:[K.mid[0],K.mid[1],0,K.edge[1]],uP5:[K.map[0],K.map[1],K.light[1],0],uP6:[K.small[0],K.small[1],K.own,K.warm],uP7:K.band});
  gl.activeTexture(gl.TEXTURE0+12);gl.bindTexture(gl.TEXTURE_2D_ARRAY,StormLayers.T);gl.uniform1i(p.u.uTile.l,12);gl.activeTexture(gl.TEXTURE0);fsq(p,U);}}
