// ---------- rock geometry + shader, daytime cloud panorama (shots 2 and 4) ----------
const fb3=(x,y,z,n)=>{let a=.5,s=0;for(let i=0;i<n;i++){s+=a*noise3(x,y,z);const t=x;x=y*2.03+3.1;y=z*2.03+7.7;z=t*2.03+1.3;a*=.5;}return s;};
// strata ledges: each bed sticks out by its own amount, with bedding planes that dip gently
const ledge=(x,y,z,th,amp)=>{const t=(y+x*.05+z*.03+3*noise3(x*.03,1.5,z*.03))/th,i=floor(t),f=t-i;const a=hash1(i*7.3)*amp,b=hash1((i+1)*7.3)*amp;return mix(a,b,sstep(.82,1,f))*(0.65+.7*noise3(x*.09,i*3.1,z*.09));};
function rockMesh(list,ao=6){const B=new Builder();for(const r of list){const s=B.v.length/12;B.nets(0,r.f,r.lo,r.hi,r.res,p=>[r.hue||0,r.grass||0,0]);B.bakeAO(r.f,r.ao||ao,s);}return B.mesh();}
const VS_ROCK=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aA;uniform mat4 uVP;uniform vec3 uOff;out vec3 vP,vN;out vec4 vA;void main(){vP=aP;vN=aN;vA=aA;gl_Position=uVP*vec4(aP+uOff,1.);}`;
const G_ROCK=`
float gDip=0.; // 1: beds dip steeply away from the camera path
float rockH(vec3 p,int oc){float t=mix(p.y+p.x*.05+p.z*.03,p.y*.62-p.z*.50+p.x*.10,gDip)+2.4*n3(p*vec3(.05,.02,.05));float s=0.;float b=t*.55;float i=floor(b),f=b-i;s+=mix(h12(ivec2(int(i),7)),h12(ivec2(int(i)+1,7)),smoothstep(.75,1.,f))*.55;
 b=t*1.9;i=floor(b);f=b-i;s+=mix(h12(ivec2(int(i),3)),h12(ivec2(int(i)+1,3)),smoothstep(.7,1.,f))*.22;vec3 q=p*vec3(.55,.9,.55);s+=.75*fbm3(q,oc);float c=n3(p*vec3(.35,.10,.35)+4.);s-=.35*smoothstep(.07,.0,abs(c-.5));return s;}
vec3 rockShade(vec3 p,vec3 n0,float ao,float hue,float grass,float dist,vec3 sun,vec3 sunC,vec3 skyC,vec3 grA,vec3 grB,out float gm){gDip=step(1.9,hue);if(gDip>.5)hue-=2.;int oc=dist<40.?5:dist<160.?4:3;float e=clamp(dist*.004,.05,1.2);
 float h=rockH(p,oc);vec3 g=vec3(rockH(p+vec3(e,0,0),oc)-h,rockH(p+vec3(0,e,0),oc)-h,rockH(p+vec3(0,0,e),oc)-h)/e;vec3 n=normalize(n0-.62*(g-n0*dot(n0,g)));
 float f=fbm3(p*.16+2.,4),st=n2(vec2((p.y+p.x*.05+p.z*.03)*1.1,f*3.));vec3 c=mix(D(28.,30.,40.),D(98.,93.,100.),clamp(st*.5+f*.95-.36,0.,1.));c=mix(c,D(134.,110.,92.),hue*smoothstep(.35,.7,f)*.8);
 c*=.42+.85*smoothstep(.2,1.1,h);float ms=smoothstep(.52,.70,fbm3(p*vec3(.09,.20,.09)+20.,4));c=mix(c,D(116.,104.,38.),ms*.55*smoothstep(4.,12.,p.y)*grass);
 float gt=n0.y+(fbm3(p*.35+9.,3)-.5)*.7;gm=smoothstep(.60,.78,gt)*step(.01,grass)*smoothstep(3.,8.,p.y);vec3 gc=mix(grA,grB,fbm3(p*.5,4));if(hue<0.)gm=smoothstep(.62,.86,n0.y+(fbm3(p*vec3(.5,2.4,.5)+9.,3)-.5)*.8)*step(.01,grass)*smoothstep(.9,2.4,p.y);c=mix(c,gc,gm);n=normalize(mix(n,n0,gm*.7));
 float td=smoothstep(5.5,1.6,p.y+(f-.5)*3.);{vec3 tc=D(64.,38.,36.);if(gDip>.5){td=smoothstep(3.4,1.4,p.y+(f-.5)*3.);tc=D(52.,26.,29.);}c=mix(c,tc*(.4+.8*h),td*.75);}if(hue<0.){c=mix(D(26.,24.,31.),D(15.,12.,17.),step(hue,-1.5))*(.35+.9*h);c=mix(c,D(104.,62.,50.)*(.35+.9*h),smoothstep(1.7,.5,p.y+(f-.5)*1.6)*.8*step(-1.5,hue));c=mix(c,gc*(.55+.6*h),gm);}c*=mix(1.,.30,smoothstep(hue<0.?.5:1.4,.1,p.y));
 float nl=max(0.,dot(n,sun));vec3 col=c*(sunC*nl*ao+skyC*(.35+.65*(n.y*.5+.5))*ao*ao);float wet=smoothstep(4.,.5,p.y);col+=skyC*.10*wet*pow(max(1.-abs(n.y),0.),3.)*ao*h;return col;}
`;
const FS_ROCK=G_NOISE+G_D+G_CAM+G_ROCK+`in vec3 vP,vN;in vec4 vA;uniform vec3 uSun,uSunC,uSkyC,uFogC;uniform float uFogD;uniform vec3 uGrA,uGrB,uShd,uOff,uOffV;uniform vec4 uPatch;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float ds=length(vP+uOff-uEye);if(vP.y<-.6)discard;float gm;vec3 c=rockShade(vP,normalize(vN),vA.y,vA.z,vA.w,ds,uSun,uSunC,uSkyC,uGrA,uGrB,gm);c*=mix(1.,.30,smoothstep(uShd.x,uShd.y,vP.x)*step(vP.z,uShd.z));if(uPatch.w>0.){float q=smoothstep(uPatch.z,uPatch.z+7.,vP.y+6.*(fbm3(vP*.12,3)-.5))*smoothstep(uPatch.x,uPatch.x+9.,vP.z)*smoothstep(uPatch.y,uPatch.y-22.,vP.z)*smoothstep(.30,.52,fbm3(vP*vec3(.16,.34,.16)+5.,4));vec3 gc=mix(D(62.,84.,30.),D(186.,196.,66.),smoothstep(.30,.68,fbm3(vP*vec3(.42,.9,.42)+3.,4)));c=mix(c,gc,q*uPatch.w);}
 c=mix(c,uFogC,1.-exp(-ds*uFogD));oC=vec4(c,1.);oV=vec4(velOf(vP+uOff,uOffV),ds,1.);}`;
// Broken blue sky with hero cumulus
const FS_DAYPANO=G_NOISE+G_D+G_CUM+`in vec2 uv;uniform vec3 uPanoR,uSun,uGlow;uniform vec4 uStyle,uSheet;uniform float uKey,uDay;out vec4 o;
void main(){float az=(uv.x*2.-1.)*uPanoR.x,el=mix(uPanoR.y,uPanoR.z,uv.y);vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));float eld=degrees(el),azd=degrees(az);
 vec3 col=mix(D(150.,196.,214.),D(92.,168.,206.),smoothstep(0.,14.,eld));col=mix(col,D(36.,122.,182.),smoothstep(10.,45.,eld));
 if(uDay>0.){col=mix(mix(D(166.,206.,220.),D(112.,180.,210.),smoothstep(0.,13.,eld)),D(74.,160.,202.),smoothstep(11.,34.,eld));col=mix(col,D(18.,112.,182.),smoothstep(26.,62.,azd)*smoothstep(7.,24.,eld)*.85);}
 if(d.y>.015){vec2 p=d.xz/(d.y+.09);vec2 q=mat2(.86,.51,-.51,.86)*p;float w=fbm2(q*.9,4);float a=fbm2(vec2(q.x*1.5+w*1.3,q.y*.42)+uStyle.x,6),b=fbm2(q*vec2(3.4,1.1)+w*2.+uStyle.y,5);
  float m=smoothstep(uStyle.z,uStyle.z+.22,a*.75+b*.33);float th=smoothstep(uStyle.z+.05,uStyle.z+.38,a*.8+b*.30);vec3 cc=mix(D(196.,210.,222.),D(92.,130.,156.),th);cc=mix(cc,D(222.,226.,232.),smoothstep(.55,.72,b)*.5);col=mix(col,cc,m*.92*smoothstep(1.5,9.,eld));}
 {float l=fbm2(vec2(azd*.045,eld*.42)+7.,5);float m=smoothstep(.46,.62,l)*smoothstep(-.5,2.,eld)*smoothstep(13.,5.,eld);col=mix(col,mix(D(178.,200.,216.),D(228.,232.,236.),smoothstep(.5,.7,l)),m*.8);}
 {vec4 cu=cumulus(d,d*8.+uSun*9.,vec3(0.,.1,.25),vec3(150.,182.,200.),vec3(96.,132.,158.),vec3(252.,252.,252.),vec3(.12*uKey),.25,0.);vec3 ac=mix(cu.rgb,D(150.,188.,210.)*cu.a,.08);col=col*(1.-cu.a)+ac;}
 // broad grey-blue sheet that the towers dissolve into, combed by the wind
 if(uSheet.z>0.){vec2 q=vec2(azd-uSheet.x,eld-uSheet.y);float u=(q.x*18.-q.y*12.)/21.6,v=(q.x*12.+q.y*18.)/21.6,w=fbm2(q*.055+3.,4)-.5;
  float n=fbm2(vec2(u*.17+w*2.2,v*.040),5),n2_=fbm2(vec2(u*.46+w*3.,v*.075+9.),4),big=fbm2(q*.045+vec2(11.,4.),4);
  float m=smoothstep(-26.,-6.,q.x+q.y*.35+14.*w)*smoothstep(34.,12.,q.x-q.y*.55+16.*w)*smoothstep(-17.,-7.,q.y+.10*q.x+7.*w);m*=smoothstep(.16,.52,n*.6+big*.5);
  vec3 c=mix(D(150.,188.,204.),D(66.,122.,152.),smoothstep(.30,.72,big+.35*(.5-n)+.012*(q.x-4.)));c=mix(c,D(206.,216.,226.),smoothstep(.54,.80,n2_+.25*(n-.5))*.75);col=mix(col,c,m*.93);}
 col=mix(col,D(172.,204.,218.),exp(-abs(eld)/2.2)*.65);if(eld<0.)col=D(120.,170.,192.);col+=vec3(1.4,1.35,1.25)*uStyle.w*exp(-pow(degrees(acos(clamp(dot(d,uGlow),-1.,1.)))/9.,1.3));o=vec4(col,1.);}`;
