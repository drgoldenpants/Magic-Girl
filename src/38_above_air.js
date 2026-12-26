// ---------- what stands and drifts far from her above the sea of clouds (scene S, the one flight only): towers on the horizon, silky ice clouds and fields of small heaps high up ----------
// All of it stands at a real place and height: it draws nearer and passes as she flies, the wind carries it, and it slowly changes its shape (uLife, the seconds of the flight).
// The far towers: a plan 20480 units wide, 40 units a point. r: height of the top; away from a tower it falls 2.5 to 1, far below the deck, so everywhere it tells how far the next tower is
const FAR_=`const vec3 FQ=vec3(20480.,-1500.,-4500.);`;
const FS_ABFAR=FAR_+`in vec2 uv;out vec4 o;vec3 h3(vec2 c){return fract(sin(vec3(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3)),dot(c,vec2(419.2,371.9))))*43758.5453);}
float dm(vec2 q,float R){float k=1.-dot(q,q)/(R*R);return k>0.?pow(k,.62):0.;}
// a heap: a broad foot, shoulders, a main head and turrets on it. H: its height
float heap(vec2 q,float H,vec3 a){float s=a.x<.5?-1.:1.,t=.42*dm(q,H*1.05);t=max(t,.60*dm(q-vec2(.42*s,.10)*H,H*.62));t=max(t,.52*dm(q+vec2(.50*s,-.22)*H,H*.60));t=max(t,.86*dm(q-vec2(.10*s,-.16)*H,H*.44));t=max(t,dm(q+vec2(.10*s,.06)*H,H*.33));
 t=max(t,.93*dm(q-vec2(.26*s,.05)*H,H*.20));t=max(t,.74*dm(q+vec2(.36*s,.10)*H,H*.26));return t*H;}
void main(){vec2 p=(uv-.5)*FQ.x+FQ.yz;float h=-4000.;vec2 g=floor(p/2500.);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=g+vec2(i,j);vec3 a=h3(c+3.7),e=h3(c+71.9);vec2 m=(c+.2+.6*a.xy)*2500.;if(a.z>.66)continue;
  // none near her way, none where the sun goes down
  vec2 n=m-vec2(0.,clamp(m.y,-1500.,2500.));if(length(n)<3500.)continue;vec2 s=normalize(m-vec2(-20.,-1100.));if(dot(s,vec2(-.236,-.972))>.978)continue;
  float H=mix(640.,1650.,e.x*sqrt(e.x));h=max(h,heap(p-m,H,e)-30.);h=max(h,heap(p-m-vec2(1.1,.5)*H*(e.y<.5?-1.:1.),H*.55,a)-30.);}
 o=vec4(h,0.,0.,1.);}`;
const FS_ABCONE=`uniform sampler2D uL;uniform int uO;out vec4 o;void main(){ivec2 q=ivec2(gl_FragCoord.xy),n=textureSize(uL,0)-1;float m=texelFetch(uL,q,0).r,w=20480./float(n.x+1)*2.5*float(uO);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)m=max(m,texelFetch(uL,clamp(q+ivec2(i,j)*uO,ivec2(0),n),0).r-length(vec2(i,j))*w);o=vec4(m);}`;
// the body of a far tower: as body() in 38_above_cloud.js, four times as large
const G_ABFARBODY=FAR_+`uniform sampler2D uFar;
float fbody(vec3 p,float fp){float R=textureLod(uFar,(p.xz-FQ.yz)/FQ.x+.5,0.).r,d=(R-p.y)*.371;top=R;thin=0.;fold=.6;if(d<-165.)return d+105.;
 vec3 w=vec3(oct(200.,fp),oct(100.,fp),oct(50.,fp)),q=RT1*vec3(p.x,p.y-uLife*14.,p.z),a=(textureLod(uBil,q*.00125+.31,0.).rgb-BM)*w;
 d+=a.r*136.*smoothstep(-165.,-98.,d)+dot(a.gb,vec2(76.,38.))*smoothstep(-130.,-72.,d);float f=.44+dot(a,vec3(.55,.75,.62));
 if(d>-46.&&d<64.&&fp<17.){vec3 v=vec3(oct(24.,fp),oct(12.,fp),oct(6.,fp)),b=(textureLod(uBil,q.yzx*.0104+.57,0.).rgb-BM)*v;d+=dot(b,vec3(22.,12.,6.))*smoothstep(-44.,-20.,d);f+=dot(b,vec3(.42,.34,.22));}
 fold=clamp(f,0.,1.3);return d;}
`;
const G_ABAIR=`
vec2 FC=vec2(0.);   // how much a far tower covers here, and that times its distance
// smooth noise in a plane, f: how fine, fw: width of a point there. It fades to its mean before it is finer than the picture
float nb(vec2 p,vec2 f,float z,float fw){return textureLod(uNoise,vec3(p*f,z),max(0.,log2(fw*max(f.x,f.y)*96.)+.3)).b;}
// high over her the sky is clear: all clouds lie below, only a few thin streaks of ice are drawn out by the wind up there
float ns(vec2 p,float z){return textureLod(uNoise,vec3(p,z),3.6).b-.5;}   // only its broadest swells: bends without kinks
vec3 high(vec3 ro,vec3 d,vec3 bg,float mu){if(d.y<.012)return bg;
 vec3 gold=uSunC*(.20+.45*pow(mu,3.))+uMid*.35,dim=uShade*1.3+uMid*.5;
 {float k=1./(d.y+.075),fw=pa*k*k*.6,zt=uLife*.0009;vec2 p=d.xz*k+(ro.xz+uLife*vec2(30.,-12.))/2300.;p=mat2(.875,.485,-.485,.875)*p;/* the fibres run to a point of the horizon that never comes into view, else they would stand upright there */float w=ns(p*vec2(.07,.10),.21+zt),w2=ns(p*vec2(.16,.27),.67-zt);
  p.y+=w*3.4+w2*.9;
  // a soft veil, in it long fibres of three finenesses, thick here and thin there
  float a=nb(p,vec2(.09,.34),.90+zt,fw)*.66+nb(p,vec2(.26,.95),.35+zt,fw)*.34,f=nb(p,vec2(.24,2.7),.12+zt,fw)*.50+nb(p,vec2(.45,6.1),.53,fw)*.32+nb(p,vec2(.8,13.),.73,fw)*.18;
  float s=smoothstep(.56,.80,a+.30*(f-.5));s*=mix(.45,1.,smoothstep(.36,.64,f));bg=mix(bg,gold*(1.02+.35*pow(mu,10.)),s*.40*smoothstep(.02,.16,d.y));}
 return bg;}
// towers on the horizon, softened by all the air before them
vec3 farHeads(vec3 ro,vec3 d,vec3 bg,vec3 sky,vec3 hzC,float mu){if(d.y>.42||d.y<-.012)return bg;SC=4.;float t=2300.,t1=min(14000.,d.y>.001?(1900.-ro.y)/d.y:14000.),T=1.,lt=-1e9,tl=t,sl=-1.,tn=0.;vec3 C=vec3(0.),L=vec3(0.);bool in_=false;
 for(int i=0;i<44;i++){if(t>=t1||T<.03)break;vec3 p=ro+d*t;float fp=t*pa,h=max(10.,fp*1.25),s=fbody(p,fp);if(s<=0.){tl=t;sl=s;in_=false;t+=max(h,-s*.75);continue;}
  if(!in_){float hi=t,sh=s;for(int k=0;k<3;k++){float m=mix(tl,hi,clamp(sl/(sl-sh),.12,.88)),sm=fbody(ro+d*m,fp);if(sm>0.){hi=m;sh=sm;}else{tl=m;sl=sm;}}in_=true;t=hi+h*.45;p=ro+d*t;s=max(fbody(p,fp),0.);}
  float a=clamp(s/max(12.,fp*1.8),0.,1.),al=1.-exp(-a*h*.055);
  if(al*T>.006){if(t-lt>max(44.,fp*3.)){L=light(p,d,fp,mu,s,a);lt=t;L=mix(L,mix(hzC,sky,smoothstep(-.01,.14,d.y)*.8),1.-exp(-t*.000125));}C+=T*al*L;tn+=T*al*t;T*=1.-al;}
  t+=h;}
 SC=1.;FC=vec2(1.-T,tn);return bg*T+C;}
`;
