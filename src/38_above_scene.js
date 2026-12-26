// ---------- above the clouds: the sky, the deck with its towers, valleys and holes, the sea far below; she on her broom ----------
const G_ABSKY=`
uniform vec3 uSun,uZen,uMid,uHzn,uGlow;uniform float uStars;
vec3 asky(vec3 d){float y=d.y,mu=max(dot(d,uSun),0.);
 vec3 c=mix(uMid,uZen,smoothstep(.10,.75,y));c=mix(uHzn,c,smoothstep(-.02,.22,y));
 // towards the sun the horizon burns
 c=mix(c,uGlow,exp(-abs(y-.01)*9.)*pow(mu,3.)*.85);
 c+=uGlow*(pow(mu,40.)*.45+pow(mu,6.)*.12);return c;}`;
const FS_ABCLOUD=G_NOISE+G_CAM+G_ABSKY+G_ABBODY+G_ABAIR+`in vec2 uv;uniform vec4 uRk;uniform float uRkT;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
float mip(float fr,float fp){return max(0.,log2(fp*fr*96.)-.6);}
// how thick a small cloud under the deck is at a place (below 0: none). fw: width of a point there; what is finer fades to its mean
float puffs(vec2 r,float fw){float n=textureLod(uNoise,vec3(r*.0019+.2,.9),mip(.0019,fw)+.3).b*.62+mix(.5,textureLod(uNoise,vec3(r*.0071,.45),mip(.0071,fw)+.3).b,oct(28.,fw))*.30-.485;if(n<-.10)return n*2.2;
 vec3 q=vec3(r*.0125,.31+uLife*.004);vec3 a=(textureLod(uBil,q,0.).rgb-BM)*vec3(oct(20.,fw*1.3),oct(10.,fw*1.5),oct(5.,fw*1.7));float w=mix(.5,textureLod(uNoise,vec3(r*.031,.6),mip(.031,fw)+.3).b,oct(8.,fw*1.5))-.5;
 return n*2.2+dot(a,vec3(.46,.30,.17))+w*.26;}
// the sea far below the deck: a second, thinner floor of cloud over it, ships and their wakes
vec3 below(vec3 ro,vec3 d,vec3 sea){
 float ts=(ro.y+420.)/-d.y;vec2 p=ro.xz+d.xz*ts,cell=floor(p/300.);
 vec3 h=fract(sin(vec3(dot(cell,vec2(127.1,311.7)),dot(cell,vec2(269.5,183.3)),dot(cell,vec2(419.2,371.9))))*43758.5453);
 if(h.z<.6&&ts<5000.){vec2 q=p-(cell+.25+.5*h.xy)*300.,w=vec2(cos(h.z*10.),sin(h.z*10.));float u=dot(q,w),v=dot(q,vec2(-w.y,w.x)),px=ts*.0045;
  // a hull five times as long as wide with a pointed bow, bright deck houses aft; behind it a narrow band of foam that melts away, and two faint arms of the bow wave. The hull runs along u, its bow at u=+15
  float av=abs(v),e=px*.8,wd=2.7*sqrt(clamp((15.-u)/9.,0.,1.)),hull=smoothstep(e,-e,av-wd)*smoothstep(e,-e,-u-15.)*step(u,15.)*min(1.,5./px),house=smoothstep(e,-e,abs(u+10.)-3.2)*smoothstep(e,-e,av-1.9);
  float back=max(-14.-u,0.),churn=textureLod(uNoise,vec3(p*.06,.3),mip(.06,px)).b,foam=smoothstep(0.,2.,back)*exp(-back/46.)*exp(-pow(v/(1.7+back*.035+px*.6),2.))*(.45+.9*churn),bow=max(14.-u,0.),arm=smoothstep(0.,6.,bow)*exp(-bow/34.)*exp(-pow((av-1.5-bow*.30)/(.8+bow*.03+px*.7),2.))*(.3+churn);
  sea=mix(sea,uAmb*.95+uSunC*.13,clamp(foam*.75+arm*.42,0.,.8)*min(1.,2.5/px));sea=mix(sea,mix(vec3(.10,.045,.05)*(.3+uAmb.b)+uSunC*.05,uAmb*.8+uSunC*.22,house),hull);}
 // small fair weather clouds half way down: round heads out of the same volume as the big ones, a lit side and a shaded one, torn thin rims, and their shadow on the water
 float t2=(ro.y+190.)/-d.y;vec2 r=ro.xz+d.xz*t2,sd=normalize(uSun.xz),dr=uLife*vec2(1.6,-.7);float fw=t2*pa/max(.12,-d.y);
 {float n=smoothstep(-.05,.22,puffs(p+dr+sd*260.,ts*pa/max(.12,-d.y)*2.+14.));sea*=1.-.42*n;}
 float c=puffs(r+dr,fw),al=(1.-exp(-max(c,0.)*7.))*(1.-smoothstep(3000.,7000.,t2));if(al<.004)return sea;
 float c2=puffs(r+dr+sd*9.,fw+3.),c3=puffs(r+dr+sd*30.,fw+10.),li=clamp(.50+1.5*(c-c2)+1.1*(c-c3)-.35*c,0.,1.);
 return mix(sea,mix(uShade*.9+uAmb*.62,uAmb*.72+uSunC*.27,li),al*.94);}
// flocks far ahead: they beat their wings, clouds pass in front of them
vec3 birds(vec3 ro,vec3 d,vec3 bg){
 for(int i=0;i<18;i++){float k=float(i),g=step(9.,k),n=k-9.*g;vec3 h=fract(sin(vec3(k*12.9,k*78.2,k*37.7))*43758.5);
  vec3 P=mix(vec3(-150.,118.,-260.),vec3(120.,105.,520.),g)+vec3((mod(n,2.)*2.-1.)*ceil(n*.5)*9.+h.x*5.,h.y*5.-ceil(n*.5)*.8,ceil(n*.5)*7.+h.z*5.)+vec3(mix(4.5,-3.,g),0.,-6.)*uT;
  vec3 v=P-ro;float D=length(v);v/=D;if(dot(d,v)<.998)continue;vec3 rt=normalize(cross(v,vec3(0.,1.,0.))),up=cross(rt,v),q=d-v;float span=2.6/D,x=abs(dot(q,rt))/span,y=dot(q,up)/span;
  float fl=sin(uT*(9.+2.*h.x)+h.y*6.3),wy=x*fl*.55-x*x*.35,px=.0018/(uF*span),al=smoothstep(.10*(1.1-x)+px,max(0.,.10*(1.1-x)-px),abs(y-wy))*step(x,1.05);
  al=max(al,smoothstep(1.+px*6.,1.-px*6.,length(vec2(x/.13,y/.22))));bg=mix(bg,uShade*.35,al*.85);}
 return bg;}
vec3 behind(vec3 ro,vec3 d,float mu,vec3 hzC){
 // the sea far below, seen through the holes; the sky above
 vec3 bg=asky(d);
 if(d.y<-.015){float ts=(ro.y+420.)/-d.y;vec2 p=ro.xz+d.xz*ts;float w=textureLod(uNoise,vec3(p*.0019,.3),clamp(log2(ts*.0010),0.,6.)).b,w2=textureLod(uNoise,vec3(p*.0083,.6),clamp(log2(ts*.0045),0.,6.)).b;
  vec3 sea=mix(vec3(.006,.050,.125),vec3(.016,.105,.200),smoothstep(.3,.7,w))*(.35+.65*uAmb.b);
  // the sun on the water: a broad path of light broken into sparks
  vec3 n=normalize(vec3((w2-.5)*.22,1.,(w-.5)*.22));float g=max(dot(reflect(d,n),uSun),0.);sea+=uSunC*(pow(g,12.)*.045+pow(g,60.)*.30+pow(g,500.)*2.2*smoothstep(.45,.75,w2)*(1.-smoothstep(250.,900.,ts)));
  {float cl=clamp(log2(ts*.0022),0.,5.),ew=.004+.010*smoothstep(400.,2500.,ts),is=textureLod(uNoise,vec3(p*.00042+.13,.15),cl).b*.68+textureLod(uNoise,vec3(p*.0019,.55),cl).b*.24+textureLod(uNoise,vec3(p*.0083,.75),cl+1.).b*.08;
   float wv=textureLod(uNoise,vec3(p*.021,.35),cl+1.).b,land_=smoothstep(.588-ew,.589+ew,is);vec3 ground=mix(vec3(.018,.040,.028),vec3(.090,.080,.042),smoothstep(.4,.65,wv))*(.5+1.6*uAmb.b)+uSunC*.028*smoothstep(.42,.7,textureLod(uNoise,vec3(p*.006,.2),cl+1.).b);
   sea=mix(sea,vec3(.020,.19,.21)*(.35+.65*uAmb.b),smoothstep(.545-ew,.585+ew,is));sea=mix(sea,vec3(.62,.56,.52)*(uAmb.b+.25),smoothstep(.576-ew,.577+ew,is)*(1.-land_)*(.45+.9*wv));sea=mix(sea,ground,land_);sea=mix(sea,uSunC*.16,smoothstep(.588-ew,.589+ew,is)*(1.-smoothstep(.602-ew,.602+ew,is)));}
  sea=mix(sea,uHzn*.8,.04+.5*pow(clamp(1.+d.y,0.,1.),5.));
  {vec2 g=p/11.,id=floor(g);float hsh=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5453),cl=clamp(log2(ts*.0006),0.,5.),is=textureLod(uNoise,vec3(p*.00042+.13,.15),cl).b*.68+textureLod(uNoise,vec3(p*.0019,.55),cl).b*.24+textureLod(uNoise,vec3(p*.0083,.75),cl+1.).b*.08;   // the first lights along the coasts
   float on=step(.80,hsh)*smoothstep(.586,.592,is)*(1.-smoothstep(.600,.625,is));sea+=vec3(1.8,1.0,.36)*on*smoothstep(.45,.10,length(fract(g)-.5))*smoothstep(1.5,4.,11./(ts*.006));}
  sea=below(ro,d,sea);float hz=1.-exp(-ts*.00013);bg=mix(sea,mix(uAmb*1.15+uHzn*.10,uHzn*.92,smoothstep(-.75,-.10,d.y)),hz);bg=mix(bg,asky(d),smoothstep(-.06,-.015,d.y));}
 vec3 sky=asky(d);if(d.y>0.)bg=high(ro,d,bg,mu);bg=farHeads(ro,d,bg,sky,hzC,mu);
 return birds(ro,d,bg);}
void main(){vec3 ro=uEye,d=camRay(uv);float mu=max(dot(d,uSun),0.);pa=max(length(dFdy(d)),length(dFdx(d)));
 // the deck lies between two heights
 float t0=0.,t1=5200.;if(abs(d.y)>1e-4){float a=(-48.-ro.y)/d.y,b=(232.-ro.y)/d.y;t0=max(0.,min(a,b));t1=min(t1,max(a,b));}else if(ro.y>232.)t1=0.;
 vec3 hzC=mix(uHzn,uGlow,pow(mu,5.)*.6),C=vec3(0.),L=vec3(0.);float T=1.,Dn=0.,Dw=0.,t=t0+.5,tl=t0,sl=-1.,lt=-1e9;bool in_=false;
 for(int i=0;i<200;i++){if(t>=t1||T<.02)break;vec3 p=ro+d*t;float fp=max(.22,t*pa),h=max(mix(.95,.55,near_(fp)),fp*1.35);
  // empty air: nothing within so many units stands higher than this
  vec4 g=min(p.y-textureLod(uHigh,luv(p.xz),0.)-24.,vec4(32.,96.,224.,480.));float e=max(max(g.x,g.y),max(g.z,g.w));if(e>h){tl=t;sl=-e;in_=false;t+=e;continue;}
  float s=body(p,fp);if(s<=0.){tl=t;sl=s;in_=false;t+=max(h,min(-s*.6,14.));continue;}
  // into a cloud: back to its skin, so that all that follows hangs on the cloud and not on the eye
  if(!in_){float hi=t,sh=s;for(int k=0;k<4;k++){float m=mix(tl,hi,clamp(sl/(sl-sh),.12,.88)),sm=body(ro+d*m,fp);if(sm>0.){hi=m;sh=sm;}else{tl=m;sl=sm;}}in_=true;t=hi+h*.45;p=ro+d*t;s=max(body(p,fp),0.);}
  float a=clamp(s/skin(p,fp),0.,1.);a*=a*(3.-2.*a)*.5+.5;a*=mix(1.,smoothstep(3.,48.,t),uThin);
  float al=1.-exp(-a*h*(mix(.36,.24,smoothstep(1.,5.,fp))+.55*near_(fp))*(1.-.72*thin));
  if(al*T>.004){if(t-lt>max(3.6,fp*2.6)){L=light(p,d,fp,mu,s,a);lt=t;
    // the rocket: its flame lights the cloud round it, and a ring of light runs out over the deck
    if(uRk.w>0.){vec3 r=p-uRk.xyz;float q2=length(p.xz-uRk.xz)-uRkT*4.6;L+=uRk.w*(vec3(1.5,.62,.20)*exp(-length(r*vec3(1.,.7,1.))/48.)*(1.-a*.4)+vec3(.62,.46,.30)*exp(-q2*q2/220.)*exp(-uRkT/55.)*smoothstep(40.,5.,abs(p.y+4.)));}
    L=mix(L,hzC,airAt(ro,d,t));}
   C+=T*al*L;Dn+=T*al*t;Dw+=T*al;T*=1.-al;}
  t+=h;}
 // thick cloud is quite closed: what is left of the ray there would show the horizon and the glitter of the sea through it
 {float q=T;T*=smoothstep(.03,.22,T);C*=(1.-T)/max(1.-q,.01);}
 // beyond the march the deck closes to the horizon
 if(T>.015&&d.y<-.002){float tp=(ro.y+4.)/-d.y;if(tp>4200.){vec2 p=ro.xz+d.xz*tp;float n=textureLod(uNoise,vec3(p*.00052+.7,.81),0.).b,m=textureLod(uNoise,vec3(p*.0009,.2),1.).b;float a=smoothstep(.22,.36,n)*smoothstep(4200.,5200.,tp);
    vec3 c=mix(uShade,uAmb,.8)+uSunC*.2*smoothstep(.35,.7,m);c=mix(c,hzC,airAt(ro,d,tp));C+=T*a*c;Dn+=T*a*tp;Dw+=T*a;T*=1.-a;}}
 vec3 col=C;if(T>.004){vec3 bg=behind(ro,d,mu,hzC);col+=T*bg;Dn+=T*FC.y;Dw+=T*FC.x;T*=1.-FC.x;}
 // shafts of light: the air between the towers is bright where the sun gets through and dim in their shadow
 {float tb=d.y<0.?min((ro.y+30.)/-d.y,1500.):1500.,tm=mix(tb,min(Dn/max(Dw,.001),1500.),smoothstep(0.,1.,Dw)),acc=0.;for(int i=0;i<10;i++)acc+=sunAt(ro+d*(tm*(float(i)+.5)/10.));acc/=10.;
  float air=1.-exp(-tm*.0016);col=max(col*(1.-.16*air*(1.-acc))+uSunC*air*(acc-.62)*(.055+.24*pow(mu,3.)),0.);}
 // inside the tower she dives into: rags of cloud, bright and dark, come at her and pass, and the light of the sun wanders in them
 float ins=smoothstep(-6.,22.,land(ro.xz).x-ro.y)*(1.-uThin);
 if(ins>0.){for(int k=2;k>=0;k--){float fk=float(k),tk=13.+17.*fk;vec3 q=ro+d*tk;q=mat3(.80,.36,-.48,-.48,.877,-.0,.421,.19,.877)*q;
   float n=textureLod(uNoise,q*.021+fk*.37,0.).b*.7+textureLod(uNoise,q.zxy*.057+fk*.21,0.).b*.3,w=ins*(.95-.2*fk)*smoothstep(.015,.10,length(cross(d,normalize(vec3(mat3(uCamM)*vec3(0.,0.,-1.))))));
   col=mix(col,uAmb*1.9+uGlow*.32,w*smoothstep(.52,.68,n));col=mix(col,uShade*.75,w*.8*smoothstep(.46,.32,n));}
  float g=textureLod(uNoise,(ro+d*30.)*.009+.6,0.).b;col+=uGlow*ins*(pow(mu,2.)*.22+.30*smoothstep(.50,.72,g));}float dist=Dw>.01?mix(3000.,Dn/Dw,smoothstep(0.,.10,Dw)):0.;
 oC=vec4(col,1.);
 // how the picture moves here, for its motion blur: cloud and what lies behind it by their shares, so that no rim is blurred on one side only
 vec2 vb=d.y<-.02?velOf(ro+d*min((ro.y+420.)/-d.y,20000.),vec3(0.)):velOf(ro+d*20000.,vec3(0.))*(1.-smoothstep(.15,.3,d.y));if(Dw>.001)vb=mix(vb,velOf(ro+d*(Dn/Dw),vec3(0.)),1.-T);oV=vec4(vb,dist,1.);}`;
// the half-size sky onto the picture, with depth, the sun's disc and the first stars
const FS_ABCOPY=G_CAM+G_ABSKY+`in vec2 uv;uniform sampler2D uC,uV;uniform mat4 uVPc;uniform float uCrisp;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec4 h_=texture(uC,uv);vec2 px_=1./vec2(textureSize(uC,0));vec3 bl_=.25*(texture(uC,uv+vec2(px_.x,0.)).rgb+texture(uC,uv-vec2(px_.x,0.)).rgb+texture(uC,uv+vec2(0.,px_.y)).rgb+texture(uC,uv-vec2(0.,px_.y)).rgb);
 vec4 v=texture(uV,uv);float fz=v.z>0.?smoothstep(90.,600.,v.z):0.;vec3 c=max(h_.rgb+clamp(h_.rgb-bl_,-.24,.08)*uCrisp*(1.-fz),h_.rgb*.6);c=mix(c,mix(h_.rgb,bl_,.6),fz);vec3 d=camRay(uv);
 float zr=v.z;if(v.z>0.){float s=0.,n=0.;vec2 px=1./vec2(textureSize(uV,0));for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){float w=exp(-float(i*i+j*j)*.25),z=textureLod(uV,uv+vec2(i,j)*px*2.5,0.).z;s+=w*log(z>0.?z:3000.);n+=w;}v.z=exp(s/n);}
 // near the sun its angle is measured on the picture, as it would be in the middle: a flat lens draws a ball at the rim as a slanted egg, and this one shall stay round
 float a=acos(clamp(dot(d,uSun),-1.,1.)),a0=a,low=1.-smoothstep(.12,.34,uSun.y);
 // how much of the sun is free: what stands before it takes its glare away
 float see=0.;vec4 sp=uVPc*vec4(uSun,0.);if(sp.w>0.){vec2 su=sp.xy/sp.w*.5+.5;for(int i=0;i<12;i++){float an=float(i)*2.4,r=.010*sqrt((float(i)+.5)/12.);vec2 q=su+r*vec2(cos(an)/uAsp,sin(an));see+=textureLod(uV,q,0.).z<=0.?1./12.:0.;}
  if(su.x<-.05||su.x>1.05||su.y<-.05||su.y>1.05)see=.7;
  float ar=length((sp.xy/sp.w-(uv*2.-1.))*vec2(uAsp,1.))/uF;a=mix(ar,a0,smoothstep(.05,.30,min(ar,a0)));}
 vec3 sx=normalize(cross(uSun,vec3(0.,1.,0.))),sy=cross(sx,uSun);float th=atan(dot(d,sy),dot(d,sx));
 float rays=pow(.5+.5*sin(th*9.+1.3),3.)*.6+pow(.5+.5*sin(th*17.+4.),5.)*.5+pow(.5+.5*sin(th*5.+2.),2.)*.3;
 c+=uGlow*see*(exp(-a*a/.0016)*1.1+exp(-a/.16)*.16+rays*exp(-a/.34)*smoothstep(.015,.07,a)*(.13+.24*low));
 if(v.z<=0.){if(d.y>-.005)c+=mix(vec3(1.,.96,.88),uGlow*vec3(1.,.9,.8),low)*11.*smoothstep(.0270,.0225,a);
  if(uStars>0.&&d.y>.26){vec2 g=vec2(atan(d.x,-d.z)*cos(floor(asin(d.y)*60.)/60.),asin(d.y))*95.,id=floor(g);vec3 h=fract(sin(vec3(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3)),dot(id,vec2(419.2,371.9))))*43758.5453);
   if(h.z<.0045){vec2 q=(fract(g)-.2-.6*h.xy)/95.;float w=.8/(uF*uRes.y*.5);c+=vec3(.85,.9,1.)*exp(-dot(q,q)/(w*w))*uStars*(.3+h.z*200.)*smoothstep(.26,.5,d.y);}}}
 oC=vec4(c,1.);oV=vec4(v.xyz,1.);
 gl_FragDepth=1.;if(zr>0.){vec4 q=uVPc*vec4(uEye+d*zr,1.);gl_FragDepth=clamp(q.z/q.w*.5+.5,0.,.999999);}}`;
// towers in groups, ridges and valleys, holes: cell by cell, some placed beside her way
const G_LAND=G_NOISE+`in vec2 uv;uniform sampler3D uNoise;out vec4 o;
float nz(vec2 p,float z){return textureLod(uNoise,vec3(p,z),0.).b;}
vec3 h3(vec2 c){return fract(sin(vec3(dot(c,vec2(127.1,311.7)),dot(c,vec2(269.5,183.3)),dot(c,vec2(419.2,371.9))))*43758.5453);}
float dome(vec2 q,float R){float k=1.-dot(q,q)/(R*R);return k>0.?pow(k,.72):0.;}
void main(){vec2 p=(uv-.5)*8192.+vec2(0.,-600.);
 vec2 w=p+(vec2(nz(p*.0031,.21),nz(p*.0031,.67))-.5)*90.+(vec2(nz(p*.012,.39),nz(p*.012,.93))-.5)*28.;
 float b=nz(p*.0022+.4,.57),m=nz(p*.00075+.7,.81),r=1.-abs(2.*nz(p*.0014,.15)-1.);
 float h=max(-34.,-26.+70.*(b-.45)+52.*r*r*r+58.*(m-.5)),cov=1.;
 vec2 g=floor(w/240.);
 for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=g+vec2(i,j);vec3 a=h3(c),e=h3(c+37.2);vec2 q=w-(c+.2+.6*a.xy)*240.;
  if(a.z<.42){float tall=step(.62,e.z),R=44.+50.*e.x+22.*tall,H=(40.+66.*e.y+95.*tall)*mix(1.,.30,smoothstep(1350.,1800.,p.y));
   float t=H*dome(q,R);t=max(t,H*.68*dome(q-vec2(R*.75,R*.2*(e.z-.5)),R*.72));t=max(t,H*.45*dome(q+vec2(R*.6,-R*.55),R*.7));t=max(t,H*.82*dome(q-vec2(-R*.15,R*.42),R*.5));h=max(h,-18.+t);}
  else if(a.z>.80){float R=58.+64.*e.x,k=length(q*vec2(1.,.75+.5*e.y))/R+(nz(p*.009,.5)-.5)*.9;cov*=smoothstep(.55,1.05,k);h+=14.*exp(-pow((k-1.12)*3.5,2.));}}
 // two great towers on her way: one stands at the left as she comes up, one beyond the turn
 cov*=smoothstep(.6,1.05,length(w-vec2(175.,-470.))/115.+(nz(p*.009,.5)-.5)*.8);cov*=smoothstep(.6,1.05,length(w-vec2(-210.,-830.))/125.+(nz(p*.009,.2)-.5)*.8);
cov*=smoothstep(.6,1.05,length((w-vec2(-40.,-660.))*vec2(1.,.7))/95.+(nz(p*.009,.8)-.5)*.8);cov*=smoothstep(.6,1.05,length(w-vec2(260.,-1010.))/120.+(nz(p*.009,.35)-.5)*.8);
 // broad openings beside her way: the sea and its islands lie there
 vec2 wob=vec2(nz(p*.004,.44),nz(p*.004,.11))-.5;
 cov*=smoothstep(.62,1.12,length((w-vec2(-640.,-650.))/vec2(430.,820.)+wob*.9));cov*=smoothstep(.62,1.12,length((w-vec2(560.,120.))/vec2(380.,640.)+wob*.9));cov*=smoothstep(.62,1.12,length((w-vec2(-520.,980.))/vec2(350.,520.)+wob*.9));
 // beside her way nothing reaches up to her
 float far=length(vec2(max(max(-40.-p.x,p.x-180.),0.),max(max(p.y-3300.,-1200.-p.y),0.)));
 h=min(h,mix(66.,200.,smoothstep(40.,210.,far)));
 // the towers of her way: centre, radius, height of the top; each a heap with two shoulders
 vec4 T[12]=vec4[12](vec4(0.,-85.,62.,34.),vec4(-135.,-250.,66.,172.),vec4(112.,-330.,50.,150.),vec4(-128.,-590.,58.,188.),vec4(150.,-560.,66.,126.),vec4(-150.,-850.,70.,152.),
  vec4(235.,-930.,82.,192.),vec4(-175.,-1110.,86.,178.),vec4(175.,-1170.,70.,140.),vec4(-26.,-1205.,78.,64.),vec4(60.,-1520.,130.,165.),vec4(380.,-620.,120.,200.));
 for(int i=0;i<12;i++){vec2 c=T[i].xy,q=w-c;float R=T[i].z,H=T[i].w+20.;
  float t=max(max(dome(q,R),.74*dome(q-vec2(R*.62,R*.25),R*.66)),max(.56*dome(q+vec2(R*.70,-R*.30),R*.72),.86*dome(q-vec2(-R*.18,R*.40),R*.48)));
  if(t>0.){h=max(h,-20.+H*t);cov=max(cov,smoothstep(0.,.2,t));}}
 for(int i=0;i<24;i++){float k=float(i);vec3 a=h3(vec2(k,7.3));vec2 c=vec2((mod(k,2.)<1.?-1.:1.)*(170.+210.*a.x),120.+k*112.+70.*a.y),q=w-c;float R=56.+52.*a.z,H=(110.+120.*a.y)*mix(1.,.16,smoothstep(1350.,1800.,p.y));
  float t=max(dome(q,R),max(.72*dome(q-vec2(R*.66,R*.3*(a.x-.5)),R*.68),.56*dome(q+vec2(R*.68,-R*.34),R*.7)));if(t>0.){h=max(h,-20.+H*t);cov=max(cov,smoothstep(0.,.2,t));}}
 // the gate: two great heaps left and right of her way, she banks through between them
 vec4 GT[4]=vec4[4](vec4(-176.,665.,84.,190.),vec4(-232.,560.,70.,150.),vec4(158.,590.,82.,205.),vec4(196.,720.,72.,140.));
 for(int i=0;i<4;i++){vec2 q=w-GT[i].xy;float R=GT[i].z,H=GT[i].w+20.;float t=max(dome(q,R),max(.70*dome(q-vec2(R*.60,R*.28),R*.68),.55*dome(q+vec2(R*.66,-R*.34),R*.66)));if(t>0.){h=max(h,-20.+H*t);cov=max(cov,smoothstep(0.,.2,t));}}
 // beyond the gate the deck opens beside her: the sea and a coast
 cov*=smoothstep(.62,1.12,length((w-vec2(-190.,230.))/vec2(160.,240.)+wob*.8));
 o=vec4(h,cov,0.,1.);}`;
SCENES.S={
 init(){HIGH.init();this.land=new RT(1024,1024,1,{});this.land.bind();gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);fsq(new Prog('abland',G_LAND),{uNoise:NOISE3});ABCLOUD.init(this.land);
  const pp=new Prog('abpano',G_ABSKY+`in vec2 uv;uniform vec3 uPanoR;out vec4 o;void main(){vec2 s=vec2((uv.x*2.-1.)*uPanoR.x,mix(uPanoR.y,uPanoR.z,uv.y));vec3 d=vec3(sin(s.x)*cos(s.y),sin(s.y),-cos(s.x)*cos(s.y));vec3 c=d.y>0.?asky(d):mix(uHzn,vec3(.75,.72,.76),smoothstep(0.,-.3,d.y));o=vec4(c,1.);}`);
  const s=this.sky(5200);this.pano=bakePano(pp,256,128,[PI,-PI/2,PI/2],s,8);},
 // the evening of world G going on: violet blue overhead, rose and deep gold at the horizon, never a white noon
 sky(f){const g=sstep(5080,5300,f),e=EVENING(f),mx=(a,b,c)=>V.mix(V.mix(a,b,g),c,e);
  return{uSun:ABOVE.sun(f),uZen:mx([.012,.032,.17],[.018,.028,.15],[.008,.010,.07]),uMid:mx([.075,.10,.40],[.13,.095,.34],[.09,.055,.24]),uHzn:mx([.50,.34,.55],[.86,.38,.22],[.60,.20,.30]),uGlow:mx([1.25,.80,.55],[1.35,.62,.20],[1.3,.40,.20]),uStars:sstep(5390,5460,f),
   uSunC:mx([2.9,1.80,1.15],[3.1,1.35,.45],[1.65,.48,.39]),uAmb:mx([.13,.18,.48],[.12,.12,.36],[.10,.078,.265]),uShade:mx([.022,.048,.21],[.024,.030,.16],[.028,.024,.15])};},
 camAt:f=>ABOVE.cam(f),
 // the rocket's light on the cloud: where its flame is, how strong, pictures since it broke through
 glow(f){const k=ABOVE.rocket(f);if(!k)return{uRk:[0,0,0,0],uRkT:0};const t=f-5232;return{uRk:[k.m[12],k.m[13]-6,k.m[14],sstep(2,14,t)*(1-sstep(110,200,t))],uRkT:t};},
 targets(f=0){if(typeof BILLOW!=='undefined')BILLOW.draw=()=>{};   // the heads are in the cloud itself now: relief laid over the picture afterwards crumples them, and only on S's side of the flight
  const mk=(r,w,h,n,o)=>{if(!r)return new RT(w,h,n,o);if(r.w!==w||r.h!==h)r.alloc(w,h);return r;};this.rt=mk(this.rt,W,H,2,{depth:true,ms:4});const q=f>=5425?3:4;this.half=mk(this.half,W*q>>2,H*q>>2,2,{});   /* the clouds at full size: at less their crisp heads go soft; deep in the dive the blur hides that */},
 // her own lens: the same as the scene's, in metres
 near(c){const w=c.w.slice(),pos=V.mul(c.pos,2);w[12]=pos[0];w[13]=pos[1];w[14]=pos[2];const view=M.invRigid(w);return{w,pos,F:c.F,view,vp:M.mul(M.persp(c.F,ASP,.05,2e5),view)};},
 item(f,cam,pc,t){const at=g=>{const k=spline([[5000,0,.02],[5060,0,0],[5300,.0,.0],[5480,0,0]],g),p=ABOVE.her(g),turn=-.35*sstep(5318,5340,g)*(1-sstep(5362,5384,g)),up=sstep(5300,5340,g)*(1-sstep(5395,5425,g));
    const c=ABOVE.cam(g),way=(v=>{const a=ABOVE.att(g);if(!a)return v;const y=Math.atan2(v[0],-v[2]),e=mix(Math.asin(v[1]),a.her,a.w);return[sin(y)*cos(e),sin(e),-cos(y)*cos(e)];})(V.norm(V.sub(ABOVE.her(g+1),ABOVE.her(g-1)))),d=M.dir(M.invRigid(c.w),way),q=M.pt(M.invRigid(c.w),p);
    const pu=typeof ROCKET!=='undefined'?ROCKET.push(g):{p:[0,0,0],r:0};return{p:[q[0]*2+pu.p[0]+.008*noise1(g*.09),q[1]*2+pu.p[1]+.012*noise1(g*.11+7),q[2]*2],ypr:[Math.atan2(-d[0],-d[2]),Math.asin(clamp(d[1],-1,1)),-rad(26)*turn+pu.r],up};};
   const c=CITY.cloth(HSHORT.cloth(f-1225)+225),it=riderItem(c.f,cam,pc,t),a=at(f),b=at(f-.5);
   const lp=(a,b,t)=>Array.isArray(a)&&Array.isArray(b)?a.map((v,i)=>lp(v,b[i],t)):typeof a==='number'&&typeof b==='number'?mix(a,b,t):t<.5?a:b,
    body=g=>{const k=CITY.cloth(HSHORT.cloth(g-1225)+225),A=riderParams(k.f);if(!k.mix)return A;const B=riderParams(k.mix.b),o={};for(const n in A)o[n]=lp(A[n],B[n],k.mix.t);return o;};   // the body of the same picture as the cloth: the knees stay under the dress
   const P=g=>{const base=body(g),br=Math.sin(g*.085)*.012,up=at(g).up;return{...base,lean:base.lean+br,kneeOut:base.kneeOut-.06,hpitch:base.hpitch+.02*Math.sin(g*.06)+.30*up,hyaw:.05*Math.sin(g*.031)-.35*up,side:.015*Math.sin(g*.05)};};
   it.P=P(f);it.P0=P(f-.5);it.m=M.mul(cam.w,poseM(a));it.pm=M.mul(pc.w,poseM(b));it.air=f;it.t=t;if(typeof ROCKET!=='undefined')it.cat=q=>ROCKET.cat(f+q-it.f);if(c.mix)it.mix=c.mix;return it;},
 frame(f,t,k_,over){this.targets(over?0:f);const P=POST,cam=over?over.cam:ABOVE.cam(f),pc=over?over.pc:ABOVE.cam(f-.36),L=HIGH.above(ABOVE.light(f),JNOW??f),sk=this.sky(f),U={...camU(cam,pc,t),...L,uFr:f};
  gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST);
  this.half.bind([0,0,0,1]);if(TORN.hides())this.rt.bind([0,0,0,1]);/* 63d: nothing of it is seen any more */else HIGH.draw(this.rt,cam,pc,JNOW??f,t);
  gl.depthFunc(gl.LEQUAL);
  const pf=over?5070+(JNOW??0)-3845:f;/* it is there before this world begins */if(typeof PLANE!=='undefined'&&(!over||pf>4850)&&pf<5262){const u=over?{...U,uFr:pf}:U;PLANE.draw(pf,u,ABOVE.plane(pf).m);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);}
  const rk=ABOVE.rocket(f);if(typeof ROCKET!=='undefined'){if(rk){ROCKET.draw(f,U,rk.m,rk.burn);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);}
   if(ROCKET.smoke){gl.depthMask(false);ROCKET.smoke(f,cam,pc,U);gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);}}
  gl.bindVertexArray(null);this.rt.resolve();
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,this.rt.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,P.env.fb);for(const i of[0,1]){gl.readBuffer(gl.COLOR_ATTACHMENT0+i);gl.drawBuffers(P.env.at.map((a,j)=>j===i?a:gl.NONE));gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);}gl.drawBuffers(P.env.at);GAP.draw(sk);
  const hn=JNOW??f,rc=this.near(HIGH.cam(cam,hn)),rp=this.near(HIGH.cam(pc,hn-.36)),it=this.item(f,rc,rp,t),gold=sstep(5060,5300,f),dusk=EVENING(f),warm=V.mix(V.mix([3.3,2.6,1.8],[4.2,2.2,.75],gold),[2.6,.95,.6],dusk),
   RL={...L,...HIGH.light(hn,rc),uPano:HIGH.A.pano.tex,uPanoR:HIGH.A.pano.range};
  if(typeof ROCKET!=='undefined')ROCKET.onHer(f,cam,RL,it);
  RL.uSM=renderShadow([it],M.pt(it.m,[0,.25,.25]),1.25,RL);P.fg.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);drawObjects([it],rc,rp,RL,t);if(JOURNEY)ASCENT.wet(JNOW??f);
  return{rt:composite(P.env,P.fg,{dot:1,k:mix(1.35,.5,sstep(5425,5455,f))/* open for about half a picture, as a film camera: near heads rush past and would hop from picture to picture */,seed:7,n:32,fuzz:2.4,front:1}),grade:{sharp:.2,bloom:.075,th:1.05,vig:.22,con:.03,sat:1.0}};}};
