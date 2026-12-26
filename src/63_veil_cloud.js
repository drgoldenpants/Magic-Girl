// ---------- link of the journey: a bank of cloud she flies into and out of ----------
// Units: about a metre and a half. The bank lies across the flight; its front is a bay (the arms at the sides pass first, the middle closes last), and it opens again in the middle.
const G_VOL=`uniform sampler3D uNoi;float nz(vec3 p){return texture(uNoi,p).r;}`;
// tile of soft noise, 64 a side: R billows (inverted cells on Perlin noise), G fine wisps
function cloudTile(){if(cloudTile.t)return cloudTile.t;const N=64,R=rng(77),d=new Uint8Array(N*N*N*2),hs=(a,b,c,s)=>{let h=(a*374761393+b*668265263+c*2147483647+s*974711)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;},
  pn=(x,y,z,p,s)=>{const i=floor(x),j=floor(y),k=floor(z),u=x-i,v=y-j,w=z-k,q=t=>t*t*t*(t*(t*6-15)+10),a=q(u),b=q(v),c=q(w),g=(I,J,K)=>hs((I%p+p)%p,(J%p+p)%p,(K%p+p)%p,s);return mix(mix(mix(g(i,j,k),g(i+1,j,k),a),mix(g(i,j+1,k),g(i+1,j+1,k),a),b),mix(mix(g(i,j,k+1),g(i+1,j,k+1),a),mix(g(i,j+1,k+1),g(i+1,j+1,k+1),a),b),c);},
  cl=(x,y,z,p,s)=>{const i=floor(x),j=floor(y),k=floor(z);let m=9;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++){const I=((i+a)%p+p)%p,J=((j+b)%p+p)%p,K=((k+c)%p+p)%p,X=i+a+hs(I,J,K,s)-x,Y=j+b+hs(I,J,K,s+1)-y,Z=k+c+hs(I,J,K,s+2)-z;m=min(m,X*X+Y*Y+Z*Z);}return 1-min(1,sqrt(m));};
 for(let z=0,o=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++,o+=2){const X=x/N,Y=y/N,Z=z/N,a=pn(X*4,Y*4,Z*4,4,1)*.5+pn(X*8,Y*8,Z*8,8,2)*.27+pn(X*16,Y*16,Z*16,16,3)*.15,b=cl(X*4,Y*4,Z*4,4,11)*.55+cl(X*9,Y*9,Z*9,9,21)*.3;d[o]=255*clamp(.62*a+.62*b-.08);d[o+1]=255*clamp(cl(X*12,Y*12,Z*12,12,31)*.6+pn(X*24,Y*24,Z*24,24,5)*.45);}
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage3D(gl.TEXTURE_3D,0,gl.RG8,N,N,N,0,gl.RG,gl.UNSIGNED_BYTE,d);Object.getPrototypeOf(gl).generateMipmap.call(gl,gl.TEXTURE_3D);/* also when a scene is only asked for her pose (peekScene, which switches it off): else the tile stays empty */gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,w,gl.REPEAT);return cloudTile.t=t;}
const FS_VCLOUD=`in vec2 uv;out vec4 o;uniform sampler3D uNoi;uniform sampler2D uDep;uniform mat4 uFl;uniform float uCalm;uniform vec3 uPos,uSunF,uSunA,uSunB,uLitA,uShA,uLitB,uShB,uGlA,uGlB,uFlC;uniform vec4 uBank,uTub,uAir,uFlash,uBack,uLvl;uniform float uPuff,uOpen;uniform vec2 uClr;uniform vec4 uSt;uniform vec3 uGapC;uniform float uRagK,uRagM;uniform float uF,uAsp,uSd,uFog,uDeep,uDim,uScn,uSkyD,uFogN,uWis,uMis,uSoft,uOne;   // uOne: shape and grain of a sky bank still far ahead, uSoft: its softness: one whole heap in the air of the sky
// The cloud stands still; all coordinates are its own: z along her flight, y up. uPos: the camera in them.
// uBank: front, back, half height, raggedness | uTub: width of the hollow in it, bend of it, how far below her its base lies (half heights), clearness close to the eye | uAir: colour of the air before it, how fast it takes over | uScn: units of the cloud in one of the scene (0: the scene has no depth)
vec2 way(float z){return vec2(sin(z*.043+uSd*9.)+.5*sin(z*.019+uSd*5.),.7*sin(z*.037+uSd*7.+2.))*uTub.y*smoothstep(uBank.x+6.,uBank.x+46.,z)*smoothstep(uBank.y-6.,uBank.y-46.,z);}
float fD; // how deep behind the front of the bank
// a heap of clouds, wider than high, with a few broken off in front of it, and a hollow inside in which one can see
float solid(vec3 p){float r=length((p.xy-way(p.z))*vec2(.82,1.));float R=length(p.xy*vec2(.66,p.y<0.?1.25:1.)),g=textureLod(uNoi,vec3(p.xy*.0062,p.z*.0075)+uSd*1.7+.21,2.2*uOne).r,o=(g-.40)*uBank.z*2.6,f=p.z-uBank.x-R*R*.18/uBank.z+o*1.3,b=uBank.y-R*R*.18/uBank.z-p.z;fD=f;
 float tw=mix(-14.,uTub.x,smoothstep(5.,24.,f))+uBank.z*1.3*pow(smoothstep(34.,2.,b),1.5); // flat below, like every heap of clouds: its base lies at one height
 float fl=p.y+uBank.z*uTub.z+(g-.45)*uBank.z*.5;return min(min(r-tw,min(uBank.z-R+o,fl)),min(f,b));}
float puff;
// what streams past her in a long stretch of mist, each link its own mixture: uSt = torn rags, holes into the blue, moving light, ice filaments
void stream(vec3 ro,vec3 rd,vec3 fog,inout vec3 C,inout float T){float z=max(rd.z,.12),ahead=smoothstep(.12,.35,rd.z);vec2 sl=rd.xy/z;
 if(uSt.y>0.){vec3 q=vec3(sl*vec2(.55,.75)+uSd*3.,ro.z*.0046+uSd);float b=textureLod(uNoi,q*.40,0.).r*.66+textureLod(uNoi,q*1.1+.31,0.).r*.24+textureLod(uNoi,vec3(sl*vec2(1.1,3.2),ro.z*.006),0.).r*.16,w=smoothstep(.47,.62,b),rim=w*(1.-w)*4.;
  vec3 sky=uGapC*(.75+.45*smoothstep(-.3,.5,sl.y));C=mix(C,sky*max(1.-T,0.),w*uSt.y*.92*ahead)+rim*uSt.y*.16*ahead*max(1.-T,0.);}
 if(uSt.z>0.){float l=max(length(sl),1e-3);vec2 a=sl/l;float n=textureLod(uNoi,vec3(a*.62,ro.z*.0052+uSd*2.),0.).r*.65+textureLod(uNoi,vec3(a*1.7+.3,ro.z*.011),0.).r*.35;
  C+=(vec3(1.,.86,.80)*smoothstep(.46,.66,n)*.34-vec3(.10,.10,.09)*smoothstep(.46,.28,n))*uSt.z*smoothstep(.02,.28,l)*smoothstep(1.9,.35,l)*ahead*max(1.-T,0.);}
 if(uSt.w>0.){float l=max(length(sl),.06);vec2 a=sl/length(sl);float n=textureLod(uNoi,vec3(a*3.1,(ro.z+9./l)*.011+uSd),0.).r,w=smoothstep(.60,.74,n)*smoothstep(.10,.45,l)*uSt.w*.60;C=C*(1.-w)+vec3(.94,.97,1.)*w;T*=1.-w;}
 if(uSt.x>0.&&rd.z>.12){const float sp=23.;float k0=floor(ro.z/sp)+1.;   // ragged sheets of cloud standing in the way, with a torn hole she flies through
  for(int i=2;i>=0;i--){float k=k0+float(i),t=(k*sp-ro.z)/rd.z;if(t<=0.)continue;float dz=k*sp-ro.z;vec3 p=ro+rd*t;vec2 o=fract(vec2(k*.618,k*.371))*9.,u=p.xy-way(k*sp);
   float n=textureLod(uNoi,vec3(u*vec2(.012,.019)+o,k*.173),0.).r*.74+textureLod(uNoi,vec3(u*vec2(.034,.058)-o,k*.29),0.).r*.20+textureLod(uNoi,vec3(u*.17+o,k*.53),0.).g*.10,r=length(u*vec2(.8,1.)),m=n+.20*smoothstep(4.,17.,r)-.20*smoothstep(7.,2.,r),
    e=smoothstep(.52,.72,m),a=e*uSt.x*uRagK*smoothstep(sp*3.,sp*1.6,dz)*smoothstep(1.5,8.,dz)*smoothstep(70.,30.,r);
   float lit=smoothstep(.78,.54,m)*(.55+.45*smoothstep(-6.,8.,u.y))+.10*textureLod(uNoi,vec3(u*.10+o,k*.41),0.).g;float nU=textureLod(uNoi,vec3((u+vec2(-.9,3.6))*vec2(.012,.019)+o,k*.173),0.).r,nV=textureLod(uNoi,vec3((u+vec2(-.9,3.6))*vec2(.034,.058)-o,k*.29),0.).r,n0=textureLod(uNoi,vec3(u*vec2(.012,.019)+o,k*.173),0.).r,n1=textureLod(uNoi,vec3(u*vec2(.034,.058)-o,k*.29),0.).r;
   float sun=clamp(.5+(n0-nU)*4.2+(n1-nV)*1.4,0.,1.);vec3 c=mix(mix(uShA,uShB,uRagM)*.80+fog*.10,mix(uLitA,uLitB,uRagM)*1.04,clamp(sun*.85+lit*.25,0.,1.));C=C*(1.-a)+c*a;T*=1.-a;}}}
float fld(vec3 p,float w,int det){float s=solid(p),s0=s;if(s<-uBank.w*.6)return s;vec3 q=p*vec3(.021,.021,.0175)+uSd;float lw=log2(max(w,.05));vec2 a=textureLod(uNoi,q,max(lw+.4,0.)).rg;float n=a.r*1.35-.18;s+=(n-.5)*uBank.w*1.1;if(s<-3.2)return s;vec2 b=textureLod(uNoi,q*2.9+.37,max(lw+1.9,0.)).rg;s+=(b.r-.42)*uBank.w*.50*(1.-.55*uOne);
 if(det>0){float g=textureLod(uNoi,q*7.9+.11,max(lw+3.4,0.)).g;s+=(g-.45)*3.4*(1.-.75*uOne);puff=clamp((n-.25)*.75+(b.r-.3)*.75+(g-.45)*.5,0.,1.);}return mix(s,min(s,s0*1.6+uBank.w*.30),uOne);}   // far off nothing hangs loose round it
float dn(float s){return smoothstep(0.,2.4,s);}
void main(){vec3 rd=normalize(mat3(uFl)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.));rd.z=-rd.z;vec3 ro=uPos+vec3(way(uPos.z),0.);float ma=uBank.x-uBank.z*1.15;o=vec4(0.);if(ro.z<ma&&rd.z<.02)return;
 vec3 hj=fract(vec3(gl_FragCoord.xyx)*.1031);hj+=dot(hj,hj.yzx+33.33);float j=fract((hj.x+hj.y)*hj.z),far=1e9,t0=max(0.,(ma-ro.z)/max(rd.z,.02)),t=t0+(.4+j*.5)*(1.+.012*t0),T=1.,end=1e9;vec3 C=vec3(0.);
 if(uScn>0.){float z=texture(uDep,uv).z;if(z>0.&&z<uSkyD)end=z*uScn;far=min(end,900.);end=max(end,400.*smoothstep(uBank.x+8.,uBank.x+14.,ro.z)*smoothstep(uBank.y-20.,uBank.y-28.,ro.z)*(1.-smoothstep(0.,.12,uOpen)));}   // deep in the cloud nothing of the world is left
 float mid=smoothstep(uBank.x+12.,uBank.y-12.,ro.z+22.);vec3 gl=mix(uGlA,uGlB,mid),Lm=normalize(mix(uSunA,uSunB,mid));float ax=max(rd.z,0.),deep=smoothstep(8.,70.,uBank.y-ro.z);
 // light at the end of the way: strong in the middle, the colour of the shaded cloud towards the rim
 vec3 fog=mix(mix(uShA,uShB,mid)*1.12,gl,clamp(.22*pow(ax,3.)+(.45*pow(ax,12.)+.40*pow(ax,46.))*deep+.25*pow(max(dot(rd,Lm),0.),5.),0.,1.));
 fog+=uFlC*uFlash.x*(.05+.38*pow(max(dot(rd,normalize(vec3(uFlash.yz,uFlash.w)-ro)),0.),5.));   // lightning lights up the mist around it
 float inside=smoothstep(uBank.x+(uScn>0.?-22.:8.),uBank.x+(uScn>0.?2.:34.),ro.z)*smoothstep(uBank.y-18.,uBank.y-56.,ro.z);   // from within one does not see out below or at the sides
 float thru=.86*smoothstep(uBank.x-34.,uBank.x+4.,ro.z)*smoothstep(uBank.x+40.,uBank.x+10.,ro.z);   // the light behind the closed front comes through before she does
 // she breaks through the wall of the hollow within one picture: the cloud before her eyes thins out over the pictures before it, and closes again slowly, else it would switch
 float near=smoothstep(uBank.x-14.,uBank.x+27.,ro.z)*smoothstep(uBank.x+90.,uBank.x+42.,ro.z);
 float q=0.;   // way in the cloud so far: fine steps at its surface, wider ones deeper in; through empty air as far as it is empty
 for(int i=0;i<84&&T>.01;i++){float h=.32+.0055*t+.062*q;vec3 p=ro+rd*t;if(p.z>uBank.y+10.||t>end)break;float w=max(h*.30,t*.0022),f0=fld(p,w,1),d=dn(f0);if(q>0.||d>0.)q+=h;if(d<=0.)h=max(h,min(-f0*.34*(.85+.3*j),6.));
  float in_=smoothstep(uBank.x+6.,uBank.x+26.,p.z)*smoothstep(uBank.y+2.,uBank.y-16.,p.z)*smoothstep(uBank.z,uBank.z-8.,length(p.xy*vec2(.66,1.)))*smoothstep(2.,14.,fD),fa=1.-exp(-(uFog*in_+uFogN*inside*smoothstep(uScn>0.?3.:10.,uScn>0.?16.:30.,t)*smoothstep(uBank.y+4.,uBank.y-14.,p.z))*h);
  if(fa>0.){float n=textureLod(uNoi,p*vec3(.031,.031,.011)+uSd*2.3,max(log2(max(w,.05))+1.,0.)).r;fa=1.-pow(1.-fa,.35+1.5*n);C+=T*fa*fog*(1.+uWis*(n-.44)*smoothstep(2.,9.,t));T*=1.-fa;}
  if(d>.01){float pf=puff,ff=1.-smoothstep(3.,30.,fD),m=smoothstep(uBank.x+12.,uBank.y-12.,p.z);vec3 L=normalize(mix(mix(uSunA,uSunB,m),uSunF,ff)),sh=mix(uShA,uShB,m),lit=mix(uLitA,uLitB,m);lit=mix(lit,mix(sh,lit,uDim),ff);   // the front is lit from outside, the inside by the light ahead
   float fz=fD,ls=1.+1.2*ff,f1=fld(p+L*1.7*ls,w*1.4,0),f2=fld(p+L*5.*ls,w*2.2,0),s1=smoothstep(-1.2,5.,f1),s2=smoothstep(-1.2,6.,f2),f3=ff>0.?solid(p+L*uBank.z*.45):0.,face=clamp((solid(p)-f3)/uBank.z*1.5+.42,0.,1.),l=mix(exp(-1.5*s1-1.7*s2),mix(exp(-.62*s1-.42*s2),1.,.20)*(.10+.98*face*face*(3.-2.*face)),ff),up=.5+.5*clamp(L.y*.6+rd.y*.5,-1.,1.),pw=1.-exp(-d*2.4),fw=pow(max(dot(rd,L),0.),5.);
   // hollows between the billows stay dark, their edges against the light glow
   float back=ff*uBack.w*pow(max(dot(rd,uBack.xyz),0.),3.);l*=1.-.42*back;float k=clamp(l*mix(.5,1.,pw)*(.70+.30*up)+.35*fw*(1.-s1)+.04+.9*back*smoothstep(1.4,-.6,f0)*smoothstep(-2.,6.,p.y+uBank.z*uTub.z),0.,1.);vec3 c=mix(sh*(mix(uDeep,.50+.42*smoothstep(-uBank.z*.8,uBank.z*.9,p.y),ff)+.42*smoothstep(1.1,.1,s1*.6+s2*.7)+.62*pf*pf*(1.-.8*uOne)),lit,k*k*(1.7-.7*k));c=mix(c,gl,.30*fw+.16*exp(-abs(p.z-ro.z-46.)*.05)*(1.-ff));
   float sun=pow(max(dot(rd,mix(uSunA,uSunB,m)),0.),3.);c*=mix(vec3(1.),mix(vec3(.93,.95,1.02),vec3(1.10,1.01,.91),k),uSoft);c+=uSoft*vec3(.55,.36,.24)*sun*(1.-s1)*smoothstep(5.,.0,f0);   // far off: warm where the sun of the sky reaches it, a thin bright rim towards the sun
   c+=uFlC*(uFlash.x*1.25*exp(-length(p-vec3(uFlash.yz,uFlash.w))*.055));
   // cloud close to the eye is thin mist, further off it closes to a wall
   float a=(1.-exp(-d*h*mix(uTub.w,1.9,smoothstep(3.,22.,t))))*(end<1e8?smoothstep(0.,9.,end-t):1.);a*=1.-near*smoothstep(60.,18.,t);a*=mix(1.,smoothstep(0.,6.,f0),uSoft*uSoft*(.3+.6*s1));C+=T*a*mix(mix(c,fog,max((1.-exp(-max(t-t0-30.,0.)*.012))*smoothstep(8.,40.,fz),thru*smoothstep(0.,2.,t))),uAir.rgb,.62*(1.-exp(-t*uAir.a*(1.+1.4*uSoft*uSoft))));T*=1.-a;}
  t+=h;}
 // the mist closes in over the world by distance: first what is far away goes, what is near last
 if(uScn>0.&&far<1e8){float s=min(smoothstep(uBank.x-uMis,uBank.x+10.,ro.z),smoothstep(uBank.y+uMis*.6,uBank.y-24.,ro.z)),a;
  if(uOpen>0.){float d=min(far,60.),n=textureLod(uNoi,(ro+rd*d*.35)*vec3(.021,.030,.013)+.61,0.).r*.62+textureLod(uNoi,(ro+rd*d*.6)*vec3(.047,.060,.024)+.17,0.).r*.38;s=smoothstep(uClr.y,uClr.x,ro.z);s=clamp(s-smoothstep(.40,.66,n)*.62*smoothstep(0.,.35,uOpen)*smoothstep(uClr.x+78.,uClr.x+46.,ro.z)*smoothstep(0.,.25,s)*smoothstep(1.02,.90,s),0.,1.);}   // it tears open in some places first
  a=s<=0.?0.:1.-exp(-far*(exp(mix(-7.,.2,s))-exp(-7.)));C+=T*a*fog;T*=1.-a;}
 if(uScn<=0.){float a=smoothstep(uBank.x-12.,uBank.x+6.,ro.z)*smoothstep(uBank.y-30.,uBank.y-46.,ro.z);C+=T*a*fog;T*=1.-a;}   // and the sky too
 stream(ro,rd,fog,C,T);
 float A=clamp((1.-T)*1.03,0.,1.);
 // from the ground the cloud is only overhead: the masts and stands, which have no depth of their own against the sky, stand clear of it
 // where nothing but mist is to be seen: thin wisps hang in it, each at its place, and stream past her
 if(uPuff>0.){float n=0.;for(int i=0;i<3;i++){float d=9.+float(i)*13.;n+=(textureLod(uNoi,(ro+rd*d)*vec3(.034,.050,.016)+float(i)*.37,0.).r-.5)*(1.-float(i)*.22);}float w=smoothstep(-.06,.34,n),v=smoothstep(.0,-.30,n);
  C=C*(1.-uPuff*.30*v)+uPuff*w*(vec3(.78,.86,.94)*max(1.-T,0.)-C)*.75;}
 A*=1.-uLvl.w*(1.-smoothstep(.22,.46,dot(rd,uLvl.xyz)));A*=1.-.14*uSoft*uSoft*(1.-smoothstep(.88,.99,A));vec3 cc=clamp(C/max(1.-T,1e-4),0.,1.5),ov=max(cc-.80,0.);cc=min(cc,.80)+.155*(1.-exp(-ov/.20));   // a soft shoulder: the bright heart of the mist stays round instead of clipping into the grain of the noise
 cc=mix(cc,mix(mix(uShA,uShB,.5),mix(uLitA,uLitB,.5),.62),uCalm);   // a calm passage: less of the light and dark that would flicker as it rushes past
 o=vec4(cc*A,A);}`;   // the streaks of the sky show faintly through
// takes the grain of the rays out of the cloud, edges stay
const FS_VSOFT=`in vec2 uv;out vec4 o;uniform sampler2D uC;void main(){ivec2 q=ivec2(gl_FragCoord.xy),m=textureSize(uC,0)-1;vec4 c=texelFetch(uC,q,0),a=vec4(0.);vec4 av=vec4(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++)av+=texelFetch(uC,clamp(q+ivec2(x,y),ivec2(0),m),0);av/=9.;float w=0.;for(int y=-3;y<4;y++)for(int x=-3;x<4;x++){vec4 s=texelFetch(uC,clamp(q+ivec2(x,y),ivec2(0),m),0),d=s-av;float k=exp(-float(x*x+y*y)*.16-dot(d,d)*22.);a+=s*k;w+=k;}o=a/w;}`;
// lightning ahead of her, sharp: it does not move with the walls
// ice in the air of the cloud: tiny glints drifting outwards, each swelling and fading slowly, more of them towards the light
const FS_VSPARK=`in vec2 uv;out vec4 o;uniform mat4 uFl;uniform vec3 uPos,uSun;uniform float uF,uAsp,uA,uPx,uSd;
void main(){vec3 rd=normalize(mat3(uFl)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.));rd.z=-rd.z;o=vec4(0.);if(rd.z<.25)return;vec2 q=rd.xy/rd.z;float r=length(q);if(r<.04)return;
 float near_=.30+.70*pow(max(dot(rd,uSun),0.),5.);float c=0.;
 for(int k=0;k<3;k++){float fk=float(k),na=floor(34.+fk*17.),sc=na/6.2831853;vec2 g=vec2((log(r)-uPos.z*(.0050+.0018*fk))*sc,atan(q.y,q.x)*sc+fk*7.3),id=floor(g);id.y=mod(id.y,na);
  vec3 h=fract(sin(vec3(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3)),dot(id,vec2(419.2,371.9)))+uSd*9.+fk*3.1)*43758.5453);if(h.z>.055)continue;
  vec2 d=(fract(g)-.2-.6*h.xy)*r/sc;float w=uPx*(1.05+1.15*h.y),m=length(d),glit=exp(-m*m/(w*w))+.30*exp(-abs(d.x)/(w*.55)-abs(d.y)/(w*4.))+.30*exp(-abs(d.y)/(w*.55)-abs(d.x)/(w*4.));
  c+=glit*(.55+.45*sin(uPos.z*(.10+.06*h.y)+h.x*30.));}
 float a=clamp(c*near_*uA,0.,1.);o=vec4(vec3(1.,.97,.93)*a,a*.6);}`;
const FS_VBOLT=`in vec2 uv;out vec4 o;uniform mat4 uFl;uniform vec3 uFlC;uniform vec4 uFlash;uniform float uF,uAsp,uSd;
float h1(float i){return fract(sin(i*127.1+uSd*311.7)*43758.5453)*2.-1.;}float zig(float y){float i=floor(y);return mix(h1(i),h1(i+1.),y-i);}
// lightning in a plane ahead: q in units from the axis, s: which one
float bolt(vec2 q,float s){float x=5.*zig(q.y*.07+s)+2.6*zig(q.y*.19+s*3.)+1.2*zig(q.y*.55+s*5.)+.5*zig(q.y*1.5+s*7.),d=abs(q.x-x),b=x+(q.y-2.)*-.75+1.8*zig(q.y*.4+s*11.)+.6*zig(q.y*1.3+s*13.),e=q.y<2.?abs(q.x-b):9.,w=e+.03*max(2.-q.y,0.);return .11/(d+.05)+.045/(w+.05)*smoothstep(-22.,2.,q.y)+.13*exp(-d*.30);}
void main(){vec3 rd=normalize(mat3(uFl)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.));vec2 q=rd.xy/max(-rd.z,.05)*uFlash.w-uFlash.yz;float b=uFlash.x*bolt(q,uFlash.y)*smoothstep(40.,5.,length(q*vec2(1.,.8))),a=1.-exp(-b*1.5);o=vec4(mix(uFlC,vec3(1.),smoothstep(.2,.85,a))*a,a);}`;
const SUNS={A:()=>azel(0,16.2),G:()=>azel(0,16.2),B:()=>V.norm([.42,.62,.30]),I:()=>ISUN,J:()=>skyDir(47,5),M:()=>skyDir(25.2,8),K:()=>V.norm([.62,1,-1.75])};
// per link: when (pictures from the change: from, to), [rags, holes, light, filaments], colour in the holes, strength of the rags
const STREAMS={F:[-18,13,[.6,0,1,0],[.20,.22,.50],.62],G:[-36,18,[.95,.75,0,0],[.10,.22,.58],.85],H:[-36,42,[.55,1,.45,0],[.12,.34,.74],.72],I:[-36,36,[.7,.35,0,1],[.16,.36,.80],.8],M:[-34,15,[1,0,.8,0],[.3,.3,.5],1]};
const streams=(j,x)=>{const S=STREAMS[LEGS[j].k],a=S?sstep(S[0]-12,S[0]+2,x)*sstep(S[1]+14,S[1],x):0;return{uSt:a?S[2].map(v=>v*a):[0,0,0,0],uGapC:S?S[3]:[0,0,0],uRagK:S?S[4]:0,uRagM:LEGS[j].k==='M'?.75*sstep(-24,26,x):.5};};
VEILS.cloud={
 // the bank: from where to where along her flight, 0 = where the worlds change; v: units a picture at the change
 bank(L){const h=L.hold/2,v=L.v||2.3;return[-(L.pre??17)*v-h*v,(h+(L.post??20))*v+20,L.wide??30,L.rag??15];},
 // the camera in the cloud's own axes: turn (matrix from the picture), place, way of this picture, focal length
 see(x,L){const q=journeyView(L.j,x),v=L.v||2.3,h=L.hold/2,d=V.norm(V.mix(q.a.dir,q.b.dir,q.m)),up=V.norm(V.mix(q.a.up,q.b.up,q.m)),r=V.norm(V.cross(d,up)),u=V.cross(r,d),k=v/(x<=0?q.a.step:q.b.step),t=[12,13,14].map(i=>q.rel[i]*k),Q=[0,1,2].map(i=>M.dir(q.rel,[+(i===0),+(i===1),+(i===2)])),z=x<-h?-v*h:x>h?v*h:v*x,m=[];
  for(const c of Q)m.push(V.dot(c,r),V.dot(c,u),-V.dot(c,d),0);return{m:[...m,0,0,0,1],pos:[V.dot(t,r),V.dot(t,u),V.dot(t,d)+z],way:q.way,F:q.F,k,fl:c=>V.norm([V.dot(c,r),V.dot(c,u),V.dot(c,d)]),q};},
 draw(x,L,J){const p=this.p||=new Prog('vcloud',FS_VCLOUD),rt=this.rt||=new RT(W>>1,H>>1,1),q=this.see(x,L),F=q.F,B=this.bank(L),v=L.v||2.3,gone=B[1]+(J&&!'AGHN'.includes(LEGS[J.leg].k)?(L.mistIn??26*v)*.6:12);if(q.pos[2]>gone)return null;
  const wz=max(-q.way[2],.2*Math.hypot(...q.way)),van=[clamp(q.way[0]/wz*F/ASP*.5+.5,-1,2),clamp(q.way[1]/wz*F*.5+.5,-1,2)],fi=(L.show?sstep(L.show[0],L.show[1],x):sstep(-L.inn,-L.inn+(L.fade??1),x))*(L.gone?1-sstep(L.gone[0],L.gone[1],x):1)*sstep(gone,gone-12*v,q.pos[2]),ra=min(L.rad??.065,.55*v/max(B[0]-q.pos[2],8)),fl=L.flash?L.flash(x):[0,0,0,30],add=[],heap=L.heap??(LEGS[L.j].k==='G'||LEGS[L.j].k==='H'?1:0),soft=heap*(1-sstep(-75,-30,x));
  // lightning: it has its place too, she comes closer to it while it burns
  const fz=fl[3]-q.pos[2];if(fl[0]>.03&&fz>6){const b=this.bt||=new RT(W,H,1);b.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(this.bp||=new Prog('vbolt',FS_VBOLT),{uFl:q.m,uFlC:L.glow||[.8,.75,1],uFlash:[fl[0],fl[1],fl[2],fz],uF:F,uAsp:ASP,uSd:(L.seed||0)*.137});add.push({tex:b.tex,van,rad:0});}
  // light: the real sun of each world where there is one (else L.sun, in the axes of the camera at the change). From afar one sees the shaded side when the sun stands ahead: lit from above, bright rim.
  const at=(k,e,o)=>SUNS[k]?V.norm(M.dir(e.m,SUNS[k]())):o,kA=LEGS[L.j].k,sA=at(kA,q.q.a,L.sun[0]),sB=at(LEGS[L.j+1].k,q.q.b,L.sun[1]),up=q.q.a.up,sF=V.norm(L.sunFar||(SUNS[kA]?V.add(V.add(V.mul(sA,.7),V.mul(up,.9)),V.mul(q.q.a.dir,-.45)):V.add(V.mul(up,.62),[sA[0]*.6+.40*(sA[0]<0?-1:1),0,.55]))),deep=J&&!'AGHN'.includes(LEGS[J.leg].k);
  rt.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  fsq(p,{uNoi:cloudTile(),uDep:POST.dep||POST.env.tex[1],uOpen:L.open?L.open(x):0,uCalm:L.calm?L.calm(x):0,...streams(L.j,x),uClr:L.clear||[0,0],uScn:deep?q.k:0,uFl:q.m,uPos:q.pos,uSunF:q.fl(sF),uSunA:q.fl(sA),uSunB:q.fl(sB),uBack:[...q.fl(sA),L.backlit??(SUNS[kA]?max(0,V.dot(sA,q.q.a.dir)):0)],uDim:L.dim??.92,uLitA:L.lit[0],uLitB:L.lit[1],uShA:L.sh[0],uShB:L.sh[1],uGlA:(L.end||L.lit)[0],uGlB:(L.end||L.lit)[1],uFlC:L.glow||[.8,.75,1],uFlash:[fl[4]??fl[0],fl[1],fl[2],fl[3]],uBank:B,uPuff:LEGS[L.j].k==='A'?sstep(4,18,x)*sstep(50,36,x):L.shred?L.shred(x):0,uLvl:LEGS[L.j].k==='F'?[...q.fl(q.q.a.up),1-sstep(-34,-20,V.dot(q.pos,q.fl(q.q.a.up)))]:[0,1,0,0],uTub:[L.tube??8.5,L.bend??5,L.base??.5,L.thin??.10],uAir:[...(L.air||L.sh[0]),L.airK??.0035],uF:F,uAsp:ASP,uSd:(L.seed||0)*.137,uFog:(L.fog??.026)*(L.open?1-.93*L.open(x):1),uDeep:(L.deep??.44)+(L.lift?.46*L.lift(x):0),uSkyD:(L.far&&x>L.far?1e-6:L.sky)||3500,uFogN:(L.fogIn??.05)*(L.open?1-L.open(x):1),uWis:L.wisp??2.6,uMis:L.mistIn??26*v,uSoft:soft,uOne:heap*(1-sstep(-55,-15,x))});
  const ice=LEGS[L.j].k==='J'||L.seed===15?0:1.35*sstep(B[0]+6,B[0]+34,q.pos[2])*sstep(B[1]-10,B[1]-40,q.pos[2]);
  if(ice>.01&&!(L.gone&&x>L.gone[0])){const b=this.it||=new RT(W,H,1);b.bind();gl.disable(gl.BLEND);fsq(this.ip||=new Prog('vspark',FS_VSPARK),{uFl:q.m,uPos:q.pos,uSun:q.fl(sF),uF:F,uAsp:ASP,uA:ice,uPx:2/(F*H),uSd:(L.seed||0)*.137});add.push({tex:b.tex,van,rad:0});}
  const so=this.so||=new RT(W>>1,H>>1,1);so.bind();fsq(this.sp||=new Prog('vsoft',FS_VSOFT),{uC:rt.tex[0]});let out=so;
  if(fi<1){const f=this.f||=new RT(W>>1,H>>1,1);f.bind([0,0,0,0]);gl.enable(gl.BLEND);gl.blendColor(0,0,0,fi);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ZERO);fsq(POST.copy,{uC:so.tex[0]});gl.disable(gl.BLEND);out=f;}
  return[{tex:out.tex,van,rad:ra+.040*soft*soft,n:30,dull:1},...add];},   // its rim rushes like the sky round it
 // mist between the camera and her
 haze(x,L){const h=L.hold/2+3,w=L.mistW||14,k=sstep(-h-w,-h+4,x)*sstep(h+w,h-4,x);if(k<=0)return null;const m=sstep(-L.hold,L.hold,x);return[L.mistC===0?1-Math.pow(1-k,.4):/* she is dark, the cloud glares: a quarter of her would already be lost to the eye */(L.mist??.2)*k,L.mistC===0?null:V.mix(V.mix(L.sh[0],L.lit[0],.6),V.mix(L.sh[1],L.lit[1],.6),m)];}};
const V2={mix:(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t)]};
