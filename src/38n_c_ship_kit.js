// ---------- workshop for the great ships of the one flight: shapes, paint, light, shadow ----------
// A ship is built along its own x (bow forward), y up from the water, z to starboard; 1 unit = 2 m. All light is reckoned in scene light: one sun, the sky, the light the sea throws back.
// Every ship keeps two pictures of itself, drawn once: how far each place is seen from the sun (its shadow, also on the water) and how high it stands (how much of the sky the places between its walls still see).
// Materials (aM.x): 0 paint, 1 hull, 2 planks, 3 steel deck, 4 panes in frames, 5 cabins with balconies, 6 wall with windows, 7 container, 8 funnel, 9 letters, 10 pool, 11 sail, 12 gull, 13 cloth, 14 gloss, 16 radar, 17 lamp, 18 wall of a promenade, 19 dolphin
const G_FLEET=G_NOISE+G_D+G_CAM+G_LVSUN+`uniform vec3 uFogC,uFogL,uSun;uniform float uFogD,uEw,uSunK;uniform sampler2D uEnv;uniform vec4 uEr;
const vec3 SUNL=vec3(1.66,1.54,1.33),SKYL=vec3(.335,.420,.530),HORL=vec3(.40,.455,.51),SEAL=vec3(.062,.120,.142);
vec3 air(vec3 c,vec3 p,float ds){float hz=1.-exp(-pow(ds*uFogD,1.25));return mix(c,mix(uFogL,uFogC,smoothstep(-.60,-.12,(p.y-uEye.y)/ds)),hz);}
// what a smooth surface mirrors: the sky of this very picture, below the horizon the sea under it
vec3 envR(vec3 r,float lod){float e=atan(r.y,length(r.xz)),a=atan(dot(r.xz,uEr.xy),dot(r.xz,uEr.zw))/uEw+.5;vec3 c=textureLod(uEnv,vec2(clamp(a,.03,.97),abs(e)/1.5708),lod).rgb;return e>=0.?c:mix(c*.86,vec3(.020,.062,.092)+c*.05,smoothstep(0.,-.30,e));}
vec3 ambL(vec3 n){return n.y>0.?mix(mix(SEAL,HORL,.52),SKYL,n.y):mix(mix(SEAL,HORL,.52),SEAL*1.5,-n.y);}
float fr5(float c,float f0){float m=1.-clamp(c,0.,1.),q=m*m;return f0+(1.-f0)*q*q*m;}
`;
// The anchor chain of the tanker hangs in a real curve from her bow to the ground: H high over the ground, there after uChn.y units (uChn: H, y, sway, sine of her pitch; 68h_storm_boats.js).
// In the shape it lies straight ahead of the bow; here every point is laid on the curve by its length along the chain, so that no link is stretched. t: its direction
const CHAIN_AT=`vec3 chainAt(float s,out vec3 t){float H=uChn.x,G=uChn.y,X=0.,h=s/8.;for(int i=0;i<8;i++){float q=2.*H/G*max(0.,1.-X/G);float m=2.*H/G*max(0.,1.-(X+.5*h/sqrt(1.+q*q))/G);X+=h/sqrt(1.+m*m);}
 float u=max(0.,1.-X/G),D=H*(u*u-1.),q=2.*H/G*u,a=uChn.w,c=sqrt(1.-a*a),w=sin(min(1.,X/G)*3.1416);t=normalize(vec3(c-q*a,-a-q*c,-.12));return vec3(78.55+X*c+D*a,9.4-X*a+D*c,-.12*X+uChn.z*w);}`;
const VS_FLEET=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aU;layout(location=3)in vec4 aM;uniform mat4 uVP,uM;uniform float uT,uF;uniform vec3 uEye;uniform vec2 uRes;uniform vec4 uChn;out vec3 vP,vN,vL,vK;out vec4 vU;flat out float vMat;flat out vec3 vC;
${CHAIN_AT}
void main(){vec3 p=aP,n=aN;int m=int(aM.x+.5);float age_=0.;vec4 sp_=vec4(0.);vec3 sv_=vec3(0.);
 if(m==12){float a=uT*(.3+1.2/aU.y)+aU.x,sp=p.z;vec2 c=vec2(cos(a),sin(a)),t=vec2(-c.y,c.x);p.y+=abs(sp)*(sin(uT*7.+aU.x*3.)*.4+.12)+sin(a*2.)*.4;p.xz=aU.zw+c*(aU.y+sp)+t*p.x;}
 else if(m==13){float k=aU.x,a=uT*7.5-k*7.+aU.y*2.3;p.z+=k*(.34*sin(a)+.12*sin(a*1.9+1.))*aU.w;p.y-=(k*k*.22+k*.07*sin(a+1.2))*aU.w;p.x+=k*k*.10*aU.w;}
 else if(m==16){float a=uT*aU.z;vec2 d=p.xz-aU.xy,c=vec2(cos(a),sin(a));p.xz=aU.xy+vec2(d.x*c.x-d.y*c.y,d.x*c.y+d.y*c.x);n.xz=vec2(n.x*c.x-n.z*c.y,n.x*c.y+n.z*c.x);}
 else if(m==19){// a dolphin before the bow: it leaps out of the water in a bow, bends along its way and slides back below, across the way of the ship (seen from the side by her). aU: moment, time from leap to leap, place. White parts (aM.y > .95): the splash where it comes out and dives in, it stays behind on the water
  float D_=1.15,a=fract(uT/aU.y+aU.x)*aU.y/D_,hh=1.35+.75*fract(aU.x*7.3),fi=mix(.75,1.35,fract(aU.x*5.1));vec2 wy=vec2(cos(fi),sin(fi));vec3 q;
  if(aM.y>.95){float w0=step(.5,aM.w),tt=(a-(w0>.5?.93:.02))/1.15,on=step(0.,tt)*step(tt,1.);tt=clamp(tt,0.,1.);age_=tt;
   // aP: number, corner. 0: the ring of foam, 1 to 11: torn sheets, the others: drops. Each flies on its own path (1 unit = 2 m) and falls back. sp_: size, kind, how much of it is seen
   float i=aP.x;vec4 h=fract(sin(i*vec4(12.9898,78.233,39.346,11.135)+aU.x*17.+w0*5.)*43758.5453);float t1=max(0.,tt*1.32-.16*h.w),K=i<.5?0.:i<11.5?1.:2.,b=h.z*h.z;
   vec2 d=vec2(cos(h.x*6.2832),sin(h.x*6.2832))*(K<1.5?mix(.25,1.15,h.y):mix(.25,2.1,h.y));float v0=K<1.5?mix(.7,2.5,h.z):mix(1.1,3.9,b),y=v0*t1-2.45*t1*t1;
   q=vec3((w0>.5?1.5:-2.1)+d.x*(.25+t1)+.55*t1,K<.5?.05:.04+y,d.y*(.25+t1));if(K<.5)q.xz=vec2((w0>.5?1.5:-2.1)+.3*tt,0.);sv_=vec3(d.x+.55,v0-4.9*t1,d.y);
   sp_=K<.5?vec4(.35+1.0*sqrt(tt),0.,smoothstep(0.,.12,tt)*(1.-tt),h.w):K<1.5?vec4((.13+.34*t1)*(.6+.9*h.w),1.,smoothstep(0.,.05,t1)*smoothstep(1.,.30,tt)*smoothstep(-.22,.02,y),h.w):vec4(mix(.010,.062,h.w*h.w*h.w),2.,smoothstep(0.,.03,t1)*smoothstep(-.06,.0,y),h.w);sp_.z*=on;
   n=vec3(0.,1.,0.);}
  else{float air=step(a,1.35),s=min(a,1.35)+p.x*.21,y=4.*hh*s*(1.-s)-.10,ds_=4.*hh*(1.-2.*s)/7.5,c=inversesqrt(1.+ds_*ds_);vec2 t=vec2(c,ds_*c);
  q=vec3((min(a,1.35)-.6)*3.6+p.x*2.1-t.y*p.y*2.1,air>.5?y+t.x*p.y*2.1:-3.,p.z*2.1);n=vec3(n.x*t.x-n.y*t.y,n.x*t.y+n.y*t.x,n.z);}
  p=vec3(aU.z-1.6*age_+q.x*wy.x-q.z*wy.y,q.y,aU.w+q.x*wy.y+q.z*wy.x);n=vec3(n.x*wy.x-n.z*wy.y,n.y,n.x*wy.y+n.z*wy.x);sv_=vec3(sv_.x*wy.x-sv_.z*wy.y,sv_.y,sv_.x*wy.y+sv_.z*wy.x);}
 // a link of the anchor chain; one that is smaller than four pixels: the line in its place, VS_FLINE. Near the water it is wet and dark
 float wet_=1.;if(aU.w==77.){vec3 t,o=chainAt(aU.z,t),s=normalize(vec3(-t.z,0.,t.x)),u=cross(s,t),q=vec3(p.x-78.55-aU.z,p.y-9.4,p.z-aU.x);o.z+=aU.x;float k=.6*uF*uRes.y*.5/length((uM*vec4(o,1.)).xyz-uEye);if(k<3.6){gl_Position=vec4(2.,2.,2.,1.);vP=vN=vL=vK=vec3(0.);vU=vec4(0.);vMat=0.;vC=vec3(0.);return;}
  p=o+t*q.x+u*q.y+s*q.z;n=t*n.x+u*n.y+s*n.z;wet_=mix(.45,1.,smoothstep(.5,3.5,(uM*vec4(o,1.)).y))*mix(.24,1.,smoothstep(3.6,15.,k));/* small ones as dark as the line */}
 vL=p;vK=n;vec4 w=uM*vec4(p,1.);
 if(m==19&&aM.y>.95){vec3 e=w.xyz-uEye;float ds=length(e),px=ds/(uF*uRes.y*.5),R=max(sp_.x,.75*px);vec2 c=aP.yz;float al=sp_.z*min(1.,sp_.x*sp_.x/(R*R)*1.6);
  if(sp_.y<.5)w.xz+=c*R;else{vec3 v=mat3(uM)*sv_,f=e/ds,a=sp_.y>1.5?v-f*dot(v,f):vec3(0.,1.,0.)-f*f.y;a=normalize(a+vec3(0.,1e-4,0.));w.xyz+=a*c.y*R*(sp_.y>1.5?1.+min(2.6,.030*length(v)/max(R,.02)):1.35)+normalize(cross(a,f))*c.x*R;}
  if(al<.004)w.xyz=uEye-vec3(0.,9.,0.);vU=vec4(c,sp_.y+.9*sp_.w,al);vP=w.xyz;vN=n;vMat=aM.x;vC=aM.yzw;gl_Position=uVP*w;return;}
 vP=w.xyz;vN=mat3(uM)*n;vU=aU;vMat=aM.x;vC=aM.yzw*wet_;gl_Position=uVP*w;}`;
const FS_FLEET=G_FLEET+`in vec3 vP,vN,vL,vK;in vec4 vU;flat in float vMat;flat in vec3 vC;uniform mat4 uM,uSm;uniform vec4 uTb,uHb;uniform vec3 uShift,uGirl;uniform float uMirr,uKd,uLn,uThin;uniform highp sampler2DShadow uShd;uniform sampler2D uTop,uTxt;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
// uTb: place of the picture of the heights | uHb: height of the red bottom, of the deck, kind of windows, wear
float band(float x,float a,float b,float fw){return mix(smoothstep(a-fw,a+fw,x)-smoothstep(b-fw,b+fw,x),b-a,smoothstep(.22,.6,fw));}
float bandx(float x,float a,float b,float fw){return smoothstep(a-fw,a+fw,x)-smoothstep(b-fw,b+fw,x);}
// share of the sun at a place of the ship (soft by five looks)
float gN=1.;float sunAt(vec3 l,vec3 n){vec4 q=uSm*vec4(l+n*(.07+.40*(1.-gN)*(1.-gN)+.10*(1.-gN)),1.);vec3 s=q.xyz*.5+.5;if(max(abs(q.x),abs(q.y))>.999)return 1.;vec2 t=1./vec2(textureSize(uShd,0));s.z-=.0006;float r=texture(uShd,s);r+=texture(uShd,s+vec3(t.x,t.y*.4,0.))+texture(uShd,s+vec3(-t.x,-t.y*.4,0.))+texture(uShd,s+vec3(-t.x*.4,t.y,0.))+texture(uShd,s+vec3(t.x*.4,-t.y,0.));return r*.2;}
// share of the sky: how high the neighbours stand all round
float hgt(vec2 x,float l){return textureLod(uTop,(x-uTb.xy)/uTb.zw,l).r;}   // l: how blurred, else the edge of the deck shows as saw teeth on the side below it
float skyAt(vec3 l,vec3 n){vec2 b=l.xz+n.xz*.22;float s=0.,w=0.;for(int i=0;i<6;i++){float a=float(i)*1.0472+.3;vec2 d=vec2(cos(a),sin(a));float k=max(.0,dot(d,n.xz)*(1.-n.y)+n.y*.8+.2);if(k<=.01)continue;float e=max(max((hgt(b+d*.7,1.5)-l.y)/.7,(hgt(b+d*2.1,2.2)-l.y)/2.1),(hgt(b+d*5.5,3.)-l.y)/5.5);e=max(e,0.);s+=k/(1.+e*e);w+=k;}return w>0.?s/w:1.;}
// ---- a cabin behind its balcony, looked into through the front of the ship as into a room: nothing is painted on, it all has its depth
const float CP=1.42,CH=1.45,CD=.86;
vec3 cA,cN,cQ,cE;float cG;
float bx(vec3 o,vec3 i,vec3 lo,vec3 hi,out vec3 n){vec3 a=(lo-o)*i,b=(hi-o)*i,m=min(a,b),f=max(a,b);float t=max(max(m.x,m.y),m.z);n=vec3(0.);if(t<=0.||t>min(min(f.x,f.y),f.z))return 1e9;n=t==m.x?vec3(-sign(i.x),0.,0.):t==m.y?vec3(0.,-sign(i.y),0.):vec3(0.,0.,1.);return t;}
// q: along and up on the front, D: way of the eye (along, up, inwards)
void cabin(vec2 q,vec3 D,vec3 paint){vec2 id=floor(q/vec2(CP,CH)),p=q-id*vec2(CP,CH);ivec2 k=ivec2(id);float h=h12(k),h1=h12(k+71),h2=h12(k+193),h3=h12(k+389);cE=vec3(0.);cG=0.;cQ=vec3(p,0.);cN=vec3(0.,0.,1.);cA=paint;
 if(p.y<.15||p.x<.04||p.x>CP-.04)return;
 vec3 o=vec3(p,0.),i=1./(D+vec3(1e-5,1.3e-5,0.)),n;float tx=(D.x>0.?CP-.04-p.x:.04-p.x)*i.x,ty=(D.y>0.?CH-p.y:.15-p.y)*i.y,tz=CD*i.z,t=min(min(tx,ty),tz);
 cN=t==tx?vec3(-sign(D.x),0.,0.):t==ty?vec3(0.,-sign(D.y),0.):vec3(0.,0.,1.);cA=paint*(t==ty&&D.y<0.?vec3(.52,.44,.37):vec3(.93));bool back=t==tz;
 // chairs, a table, a lounger, a plant; every cabin has its own
 float b;vec3 fc=h1<.45?vec3(.20,.13,.08):h1<.75?vec3(.60,.60,.58):vec3(.05,.12,.20);float x0=.62+.25*h2;
 if(h<.62){if((b=bx(o,i,vec3(x0,.15,.30),vec3(x0+.32,.36,.62),n))<t){t=b;cN=n;cA=fc;back=false;}if((b=bx(o,i,vec3(x0+.02,.36,.56),vec3(x0+.30,.66,.62),n))<t){t=b;cN=n;cA=fc*1.15;back=false;}
  if(h<.40&&(b=bx(o,i,vec3(.16,.15,.36),vec3(.42,.40,.60),n))<t){t=b;cN=n;cA=vec3(.55,.55,.52);back=false;}}
 else if(h<.74){if((b=bx(o,i,vec3(.18,.15,.34),vec3(1.16,.32,.66),n))<t){t=b;cN=n;cA=n.y>.5?mix(vec3(.75,.74,.70),vec3(.08,.30,.42),step(.5,h2)):fc;back=false;}}
 else if(h<.80){vec3 c=vec3(1.12,.42,.56);vec3 e=c-o;float m=dot(e,D)/dot(D,D),r=length(o+D*m-c);if(m>0.&&m<t&&r<.20+.05*sin(atan(p.y-c.y,p.x-c.x)*7.+h3*6.)){t=m;cN=normalize(vec3(o.xy+D.xy*m-c.xy,.15));cA=vec3(.05,.13,.035);back=false;}}
 cQ=o+D*t;cQ.z=min(cQ.z,CD);
 if(back){vec2 u=cQ.xy;float x1=.13+.10*step(.5,h3),x2=x1+.86;bool dr=u.x>x1&&u.x<x2&&u.y<1.27;
  if(dr){float a=(u.x-x1)/(x2-x1),fm=max(step(abs(a-.5),.022),max(step(a,.035),step(.965,a)));fm=max(fm,step(1.225,u.y));if(fm>.5)cA=paint*.80;
   else{cG=1.;// behind the glass: curtains with folds, a dim room, now and then a lamp that burns or a door that stands open
    float cu=h2<.30?.96:h2<.62?.52:.20,cs=h3<.5?a:1.-a;bool open=h1>.86&&a>.5;if(open)cG=0.;vec3 cc=h3<.34?vec3(.62,.60,.55):h3<.55?vec3(.56,.47,.34):h3<.72?vec3(.20,.29,.38):h3<.86?vec3(.62,.36,.22):vec3(.42,.50,.46);
    if(cs<cu&&!open)cA=cc*(.70+.25*sin(u.x*52.+h*9.));
    else{vec3 r=vec3(u,0.);float zz=2.6,td=zz*i.z,tf=(D.y>0.?1.3-u.y:.15-u.y)*i.y,ts=(D.x>0.?CP-u.x:-u.x)*i.x,tr=min(min(td,tf),ts);vec3 w=r+D*tr;float dk=1.-.62*clamp(w.z/zz,0.,1.);
     cA=vec3(.11,.095,.08)*dk;if(tr==td)cA=mix(vec3(.12,.10,.08),h*vec3(.10,.16,.22)+.05,step(.5,fract(w.x*1.3+h)))*.7;if(tr==tf&&D.y<0.)cA=mix(vec3(.08,.05,.04),vec3(.30,.28,.26),step(.5,w.z/zz)*step(w.x,.9))*dk;
     if(h>.90){cE=vec3(.62,.36,.14)*(.35+.65*exp(-3.*length(w-vec3(1.1,.75,2.3))));}}}}
  else{float lm=length((u-vec2(x2+.14,.98))*vec2(1.,.7));cA=paint*.90;if(lm<.055)cA=vec3(.75,.72,.62);if(h3>.93)cE+=vec3(.50,.32,.14)*exp(-lm*lm*22.);}}}
// light on what was found. S: to the sun (along, up, outwards)
vec3 cabinLit(vec3 S,vec3 D,float sun,vec3 T,vec3 N,vec3 V,float px){float l=0.;if(S.z>.02&&sun>0.){float t=cQ.z/S.z;vec2 e=cQ.xy+S.xy*t;float w=.015+.03*cQ.z+px*.6;l=cQ.z<=0.?1.:smoothstep(CH+w,CH-w,e.y)*smoothstep(.04-w,.04+w,e.x)*smoothstep(CP-.04+w,CP-.04-w,e.x)*mix(1.,.72,step(e.y,.62));l*=max(0.,dot(cN,S))*sun;}
 float dp=cQ.z/CD,op=1.-.62*dp*smoothstep(.1,1.35,cQ.y)-.25*dp;vec3 n=normalize(T*cN.x+vec3(0.,cN.y,0.)+N*cN.z),am=mix(HORL*.62+SEAL*.35,ambL(n),.45);if(cN.y<-.5)am=SEAL*2.1+vec3(.05,.07,.07);
 vec3 c=cA*(am*op+SUNL*l+vec3(.10,.09,.075)*(sun*dp))+cE;   // the sunlit floor lights the room from below
 if(cG>0.){vec3 R=reflect(-V,N);float F=fr5(dot(N,V),.07);c=c*(1.-F)+envR(R,3.)*F*(1.-.45*dp);}return c;}
// one place of the front: the cabin behind it, the glass of the rail with the sky in it, its posts, the hand rail, now and then a towel over it, the drip edge
vec3 cab(vec2 e,vec3 S,vec3 D,float sun,vec3 T,vec3 N,vec3 V,float w,vec3 paint){cabin(e,D,paint);vec3 c=cabinLit(S,D,sun,T,N,V,w);vec2 p=mod(e,vec2(CP,CH));w*=.7;
 if(p.y>.15&&p.y<.72&&p.x>.04&&p.x<CP-.04){float F=fr5(dot(N,V),.06);vec3 g=c*vec3(.80,.90,.89)+vec3(.010,.022,.022);g=mix(g,envR(reflect(-V,N),1.5),F*.9);float hr=bandx(p.y,.62,.675,w),ps=bandx(abs(p.x-CP*.5),-1.,.016,w)*step(p.y,.65);vec3 lit=ambL(N)+SUNL*max(0.,S.z)*sun;c=mix(p.y<.64?g:c,paint*lit*.92,max(hr,ps*.8));
  float h=h12(ivec2(floor(e/vec2(CP,CH)))+ivec2(911,5));if(h<.085){float x0=.18+h*7.,k=bandx(p.x,x0,x0+.42,w)*bandx(p.y,.26+h*2.,.69,w);float hh=fract(h*137.);vec3 tc=hh<.30?vec3(.78,.77,.73):hh<.48?vec3(.05,.13,.26):hh<.64?vec3(.62,.20,.12):hh<.80?vec3(.10,.40,.43):vec3(.74,.52,.16);tc=mix(tc,vec3(.78,.77,.73),step(.5,fract(p.y*7.))*step(.4,fract(h*911.))*.8);c=mix(c,tc*lit*.8,k);}}
 if(p.y<.15)c*=1.-.45*bandx(p.y,.0,.022,w)-.10*n2(e*vec2(2.3,.6));return c;}
void main(){if(uMirr>0.&&vP.y<0.)discard;int m=int(vMat+.5);vec3 V=normalize(uEye-vP),n=normalize(dot(vN,vN)<1e-7?vec3(0.,1.,0.):vN),nl=normalize(dot(vK,vK)<1e-7?vec3(0.,1.,0.):vK);if(dot(n,V)<0.){n=-n;nl=-nl;}float ds=length(uEye-vP),px=ds/(uF*uRes.y*.5);vec2 qx=dFdx(vU.xy),qy=dFdy(vU.xy),fw=max(vec2(length(vec2(qx.x,qy.x)),length(vec2(qx.y,qy.y))),vec2(1e-4));float fp=max(px,max(fw.x,fw.y)*.8);vec3 alb=pow(vC,vec3(2.2)),em=vec3(0.);float rough=.38,f0=.04,gl=0.,wear=uHb.w,sky=1.,cov=1.;
 if(m==9){float w=clamp(length(fw*vec2(1024.,1024.))*.35,.06,.5);cov=smoothstep(.5-w,.5+w,texture(uTxt,vU.xy).r);if(cov<.01)discard;}
 float cs=mix(1.,lvSun(vP.xz-uSun.xz*(max(vP.y,0.)/uSun.y)),.9)*uSunK,sun=0.;gN=dot(n,uSun);if(gN>0.)sun=sunAt(vL,nl)*cs*smoothstep(.0,.34,gN);/* the light dies away softly where it only grazes: there the shadow map would show its steps */vec3 col;
 // a thin edge along the hull (vU.w 91: across it runs vU.y from 0 to 1; vU.xz: the hull's normal behind it) or the fender round a boat (92: vU.z is its height). Nothing smooths the outlines here:
 // narrower than a point it would break into dashes that change from picture to picture. So it takes the paint and the light of what lies behind it, the more the narrower it is in points
 float st_=0.;vec3 oA=alb,oN=n,lq_=vL;if(uThin>.5&&vU.w>90.5&&m==0){if(vU.w<91.5){st_=smoothstep(4.5,1.8,1./fw.y);if(st_>0.){oA*=.93+.10*n2(vec2((vL.x+vL.z)*2.1,vL.y*.4));fw=max(vec2(length(vec2(dFdx(vL.x),dFdy(vL.x))),length(vec2(dFdx(vL.y),dFdy(vL.y)))),vec2(1e-4));fp=max(px,max(fw.x,fw.y)*.8);
   m=1;n=normalize(mat3(uM)*vec3(vU.x,vU.z,sign(vL.z)*sqrt(max(0.,1.-vU.x*vU.x-vU.z*vU.z))));nl=normalize(mix(nl,vec3(vU.x,vU.z,sign(vL.z)*sqrt(max(0.,1.-vU.x*vU.x-vU.z*vU.z))),st_));if(uHb.z>.5)alb=pow(vec3(.878,.898,.914),vec3(2.2));lq_+=.45*vec3(vU.x,vU.z,sign(vL.z));}}
  else{st_=smoothstep(2.6,1.1,(.06*length(V.xz)+.10*abs(V.y))/px);alb=mix(alb,uHb.z<.5?vec3(.625,.087,.009):vL.y>vU.z?vec3(.737,.106,.0066):vec3(.767,.782,.752),st_);n=normalize(mix(n,normalize(vec3(n.x,.08,n.z)),st_));lq_+=vec3(0.,vL.y>vU.z?.1:-.1,.2*sign(vL.z));}
  if(st_>0.){float g=dot(n,uSun);sun=mix(sun,g>0.?sunAt(lq_,nl)*cs*smoothstep(.0,.34,g):0.,st_);}}
 if(m==5){vec3 T=normalize(cross(vec3(0.,1.,0.),n))*(vU.z<0.?-1.:1.),D=vec3(dot(-V,T),-V.y,dot(V,n)),S=vec3(dot(uSun,T),uSun.y,dot(uSun,n));D.z=max(D.z,.03);D=normalize(D);vec2 q=vU.xy;
  // near: the place itself, looked at several times where it is finer than a pixel. Far: the mean of ten cabins that are the same all along the ship, so that nothing can flicker
  float fu=fw.x/CP,fv=fw.y/CH,wm=smoothstep(.22,.44,fu)*step(uMirr,.5)+step(.5,uMirr);col=vec3(0.);
  if(wm<1.){int N=max(fu,fv)>.07?4:1;for(int i=0;i<N;i++){vec2 j=N>1?vec2(float(i&1)*.5-.25+(i>1?.12:-.12),float(i>>1)*.5-.25+((i&1)==1?-.12:.12)):vec2(0.);col+=cab(q+qx*j.x+qy*j.y,S,D,sun,T,n,V,px,alb);}col/=float(N);}
  if(wm>0.){vec3 a=vec3(0.);const int K=10;float v1=min(fv*1.2,1.);for(int i=0;i<K;i++)a+=cab(vec2(CP*(float(i*7+3)+(float(i)+.5)/float(K)),q.y+(fract(float(i)*.618+.31)-.5)*v1*CH),S,D,sun,T,n,V,px,alb);col=mix(col,a/float(K),wm);}
  // close by she passes about one cabin from picture to picture: a camera's open shutter would draw them out along the way. The mean of cabins along the row (floors and rails stay) is mixed in, the more the nearer
  float rush=uMirr>.5?0.:.50*(1.-wm)*smoothstep(.110,.030,fu);if(rush>.01){vec3 a=vec3(0.);for(int i=0;i<5;i++)a+=cab(vec2(CP*(float(i*7+3)+(float(i)+.5)/5.),q.y+(float(i)-2.)*.2*fv*CH),S,D,sun,T,n,V,px,alb);col=mix(col,a*.2,rush);}
  // what is larger than a cabin stays to be seen when she rushes past: a wall from deck to deck every eight cabins, runs of awnings and of darker glass
  {float c8=q.x/(CP*8.),i8=floor(c8),f8=abs(fract(c8)-.5)*8.*CP,lv=floor(q.y/CH),w8=fp*.8+.02;float wa=smoothstep(4.*CP-.34-w8,4.*CP-.34+w8,f8),hh=h12(ivec2(int(i8)+40,int(lv)+90)),py=q.y-lv*CH;vec3 li=ambL(n)+SUNL*max(dot(n,uSun),0.)*sun;
   float gw=CP*(1.+floor(fract(hh*37.)*3.)),gi=smoothstep(gw+w8,gw-w8,f8),aw=gi*step(.76,hh)*smoothstep(1.02-w8,1.02+w8,py)*smoothstep(1.42+w8,1.42-w8,py);vec3 ac=hh<.84?vec3(.62,.20,.12):hh<.92?vec3(.06,.20,.40):vec3(.70,.50,.18);col=mix(col,ac*li*.62,aw*.85);col*=1.-.30*gi*step(hh,.30)*step(.15,py)*step(py,.66);col=mix(col,alb*li*.95,wa);}
  rough=1.;f0=0.;}
 else{
  vec3 T=normalize(cross(vec3(0.,1.,0.),abs(n.y)<.95?n:vec3(1.,0.,0.)));
  if(m==1){float x=st_>0.?vL.x:vU.x,y=vL.y,H=uHb.y;vec2 u=vec2(x,y);
   // plates, a little proud of one another, hollow between the ribs behind them, welded; dents where tugs have pushed
   vec2 pc=vec2(x/6.1,y/1.34);pc.x+=.5*mod(floor(pc.y),2.);float ph=h12(ivec2(floor(pc))),nr=smoothstep(.20,.05,px),seam=(1.-band(fract(pc.x),.003,.997,fw.x/6.1))+(1.-band(fract(pc.y),.012,.988,fw.y/1.34));
   vec2 dn=vec2(cos(x*14.2)*.011*(.4+ph),0.)*nr+(n2d(u*vec2(.55,.8)).yz*.020+n2d(u*vec2(1.7,2.1)+9.).yz*.010)*smoothstep(.6,.1,px);n=normalize(n+T*dn.x+vec3(0.,dn.y,0.));
   float old_=step(2.5,uKd);alb*=mix(.955+.07*ph,.80+.36*ph,old_);alb*=1.-mix(.30,.62,old_)*min(1.,seam)*(.4+.6*nr);
   // the old hull shows its ribs, plates that were painted over at another time, long scrapes of the fenders
   if(old_>.5){float rb=1.-abs(fract(x/2.05)*2.-1.);alb*=1.-.13*smoothstep(.55,1.,rb)*smoothstep(.45,.12,px);float pa=smoothstep(.55,.57,h12(ivec2(floor(vec2(x/8.7+.31*floor(y/2.3),y/2.3)))+91));alb=mix(alb,alb*1.45+.006,.55*pa*step(uHb.x,y));alb=mix(alb,vec3(.12,.125,.13),.42*smoothstep(.70,.84,n2(vec2(x*.06+y*.35,y*4.3-x*.5)))*bandx(y,uHb.x+.4,H*.93,.4));}
   // the paint: red bottom, a white line, weed and salt where the water comes and goes
   vec3 btm=mix(vec3(.200,.036,.026),vec3(.110,.052,.034),smoothstep(.35,.75,fbm2(u*vec2(.35,1.3),3)));float bt=uHb.x+.0*x;alb=mix(alb,vec3(.72,.71,.67),band(y,bt,bt+.22,fw.y)*step(uKd,2.5));if(uKd>2.5){btm*=1.7;float q=n2(vec2(x*.21,y*.8)),old=bandx(y,bt*.52+.5*q,bt-.25-.4*q,.25);btm=mix(btm,vec3(.050,.046,.030),old*(.45+.4*fbm2(u*vec2(.8,.35)+5.,3)));btm=mix(btm,vec3(.20,.17,.13),.5*smoothstep(.62,.80,fbm2(u*vec2(1.1,1.7)+19.,3)));}alb=mix(btm,alb,smoothstep(bt-fw.y,bt+fw.y,y));
   float wl=.55+.35*(n2(vec2(x*.13,uT*.35))-.5)+.30*(n2(vec2(x*.6,uT*.6))-.5),wet=1.-smoothstep(wl,wl+.35,y);alb=mix(alb,vec3(.030,.050,.022),.55*(1.-smoothstep(.25,.75,y+.5*n2(u*vec2(1.3,.4)))));
   float lp_=.16+.75*pow(n2(vec2(x*.23,uT*.32)),2.)+.24*n2(vec2(x*.82,uT*.55));lp_=smoothstep(lp_+max(.10,fw.y),lp_*.5,y)*(.55+.45*n2(vec2(x*2.3,y*5.-uT*.6)))*step(uKd,2.5)*step(20.,uLn);   // white water that licks up the plates

   // marks of the draught at bow and stern, a figure every metre
   {float xs=abs(abs(x)-(uLn*.5-12.));vec2 g=vec2(xs/.34,fract(y/.5)/.62);if(xs<.34&&y>.35&&y<H*.72&&g.y<1.){float d=texture(uTxt,vec2(.02+.045*(mod(floor(y/.5)*2.,10.)+g.x*.86),.755+.20*g.y)).r;alb=mix(alb,vec3(.80,.80,.76),d*smoothstep(.16,.05,px));}}
   // rust that runs down from the scuppers and the seams; dark rubber where the fenders rub
   {float sx=x/3.7,id=floor(sx),hs=h12(ivec2(int(id),5)),xx=fract(sx)-.3-.4*hs,ln=H*(.25+.65*h12(ivec2(int(id),9))),dy=(H-.75-y)/ln,wd=.012+.030*hs+.02*n2(vec2(y*1.9,id));float run=exp(-xx*xx/(wd*wd*2.))*smoothstep(-.02,.03,dy)*smoothstep(1.,.1,dy)*(.35+.65*n2(vec2(x*9.,y*.7)));alb=mix(alb,vec3(.165,.062,.022),run*wear*step(.42,hs)*smoothstep(.5,.12,px)*.85);
    alb=mix(alb,vec3(.018),bandx(xx,-.035,.035,fw.x/3.7+.01)*bandx(y,H-.86,H-.70,fw.y)*smoothstep(.2,.06,px)*.9*step(abs(nl.x),.7));   // none on the stern plate, where the name stands
    float pt=smoothstep(.62-.10*wear,.80,fbm2(u*vec2(.42,.9)+31.,4));alb=mix(alb,vec3(.150,.060,.026),pt*wear*.75);float sc=smoothstep(.66,.80,n2(vec2(x*.045,y*5.+3.*n2(vec2(x*.2,1.)))))*bandx(y,bt+.4,H*.62,.3);alb=mix(alb,alb*.72,sc*.8);}
   // rust and mud from the anchor, washed down over the bow; white marks: the bulb below, the thruster
   if(uKd>2.5&&x>66.){float dx=x-78.2-.10*(9.-y),k=smoothstep(8.4,7.4,y)*smoothstep(-.5,4.5,y),t_=n2(vec2(x*3.1,y*.22))*.6+n2(vec2(x*7.7,y*.5+4.))*.4;alb=mix(alb,vec3(.20,.082,.034),k*.85*smoothstep(.30,.62,t_)*exp(-dx*dx*(.55+.05*(9.-y)*0.)));
    vec2 e=vec2(x-74.6,y-7.1);float r=length(e),w=fp*.7+.01,a=max(bandx(abs(r-.62),-1.,.055,w),bandx(min(abs(e.x+e.y),abs(e.x-e.y)),-1.,.05,w)*step(r,.62));e=vec2(x-72.4,y-7.1);a=max(a,max(bandx(abs(length(e)-.55),-1.,.055,w)*step(e.x,.25),bandx(abs(e.y+.0),-1.,.05,w)*bandx(e.x,.2,1.25,w)));alb=mix(alb,vec3(.52,.51,.47),a*smoothstep(.3,.1,fp)*(.65+.35*n2(u*3.)));}
   // the liner: a dark blue sweep that climbs to the bow, a thin line of gold above it; the marks of the bow thrusters
   if(uHb.z>.5){float w1=.95+6.1*pow(smoothstep(-48.,92.,x),1.45),w2=w1+.30+.42*smoothstep(-30.,60.,x);alb=mix(alb,vec3(.012,.040,.105),smoothstep(w1+fw.y,w1-fw.y,y)*smoothstep(bt+.18,bt+.26,y));alb=mix(alb,vec3(.56,.33,.07),bandx(y,w2,w2+.16,fw.y)*smoothstep(-44.,-20.,x));
    if(uThin>.5&&abs(nl.x)<.9)alb=mix(alb,vec3(.0017,.017,.078),bandx(y,2.05-.12*clamp((x+83.5)/30.,0.,1.),2.05+.12*clamp((x+83.5)/30.,0.,1.),fw.y)*step(-83.5,x)*step(x,52.));   // the blue edge itself, for where it is too thin to be drawn as a body
    for(int i=0;i<3;i++){vec2 e=vec2(x-61.+2.6*float(i),y-1.75);float d=length(e),k=max(bandx(abs(d-.52),-1.,.05,fp),bandx(min(abs(e.x+e.y),abs(e.x-e.y)),-1.,.05,fp)*step(d,.52));alb=mix(alb,vec3(.80,.80,.76),k*smoothstep(.3,.1,fp));}}
   // ports and windows of the liner: three rows, each with its rim, a dark pane or a curtain behind it
   if(uHb.z>.5){float yy=(y-2.35)/1.45,r=floor(yy);if(r>=0.&&r<3.&&x>-uLn*.47&&x<uLn*.375){vec2 c=vec2(fract(x/CP)-.5,fract(yy)-.5)*vec2(CP,1.45);ivec2 k=ivec2(int(floor(x/CP)),int(r)+7);float h=h12(k),h2=h12(k+31),door=step(.985,h12(ivec2(k.x/3,int(r))));vec2 a=r<.5?vec2(.19):vec2(.29,.34);vec2 e=abs(c)-a+.12;float d=length(max(e,0.))+min(max(e.x,e.y),0.)-.12;if(r<.5)d=length(c)-.21;
     float fa=smoothstep(.62,.28,fp/.6),in_=mix(.30,smoothstep(fp*.7,-fp*.7,d),smoothstep(1.1,.5,fp))*(1.-door),rim=smoothstep(fp*.7,-fp*.7,abs(d-.02)-.022)*(1.-door);alb=mix(alb,alb*.80,rim*fa);alb=mix(alb,vec3(.165,.062,.022),(1.-in_)*exp(-c.x*c.x*400.)*smoothstep(-.70,-.25,c.y)*step(c.y,-a.y)*step(.72,h2)*fa*.5);
     // close by the row runs together a little, as in cab(): the open shutter
     float ru_=.55*smoothstep(.10,.03,fw.x/CP);in_=mix(in_,(r<.5?.27:.41)*bandx(c.y,-a.y,a.y,fw.y),ru_);
     vec3 pane=h2<.45?vec3(.018,.026,.032):h2<.8?vec3(.42,.42,.40)*(.8+.2*sin(c.x*60.)):vec3(.06,.10,.14);float up=smoothstep(.0,.07,-d+(c.y>0.?-.05:0.));pane=mix(pane,vec3(.17,.18,.18),ru_);alb=mix(alb,pane*mix(.5,1.,up),in_*mix(.55,1.,fa));gl=in_*fa;if(h>.95)em+=vec3(.42,.28,.14)*in_;}}
   // the water that runs off it
   alb*=1.-.42*wet;rough=mix(.34,.10,wet);f0=mix(.045,.055,wet);alb=mix(alb,vec3(.62,.68,.70),.85*lp_);rough=mix(rough,.9,lp_);
   if(st_>0.){alb=mix(oA,alb,st_);n=normalize(mix(oN,n,st_));rough=mix(.38,rough,st_);f0=mix(.04,f0,st_);gl*=st_;em*=st_;}}
  else if(m==2){float w=vL.z/.075,i=floor(w);alb*=(.86+.24*h12(ivec2(int(i),int(floor(vL.x/2.4+h12(ivec2(int(i),3))*5.)))))*(.88+.2*fbm2(vL.xz*vec2(.35,.9),3));alb*=1.-.35*(1.-band(fract(w),.06,.94,px/.075));rough=.7;}
  else if(m==3){float a=fbm2(vL.xz*.33,4),b=fbm2(vL.xz*1.9+7.,3);alb*=.82+.34*a;alb=mix(alb,vec3(.15,.062,.028),smoothstep(.55,.75,b*.6+a*.4)*wear*.7);alb*=1.-.22*smoothstep(.55,.7,n2(vL.xz*vec2(.8,2.3)+3.));rough=.6;}
  else if(m==4){vec2 c=vU.xy/vU.zw,e=fract(c);float f=1.-band(e.x,.045,.955,fw.x/vU.z)*band(e.y,.05,.95,fw.y/vU.w),h=h12(ivec2(floor(c)));vec3 fc=alb;alb=mix(vec3(.022,.034,.040)*(1.+2.*h),fc,f);gl=1.-f;n=normalize(n+T*(h-.5)*.012+vec3(0.,(fract(h*7.)-.5)*.012,0.));}
  else if(m==6){vec2 c=vec2(vU.x/vU.z,vU.y/vU.w),e=(fract(c)-.5)*vU.zw;ivec2 k=ivec2(floor(c));float h=h12(k),h2=h12(k+57);vec2 a=vec2(vU.z*.30,vU.w*.23);float bl_=0.;
   // the house of the container ship: columns without windows where the stairs and pipes go up, wide panes under the bridge, small ones low down
   if(uKd>.5&&uKd<1.5&&abs(nl.x)>.7){float zc=abs(vL.z+sign(nl.x)*e.x);bl_=max(1.-smoothstep(.79,.83,abs(zc-4.9)),1.-smoothstep(.79,.83,zc));if(c.y>11.)a.x*=1.28;else if(c.y<3.)a*=vec2(.62,.80);else if(mod(float(k.y),4.)>2.5)a.x*=.80;}
   vec2 b=abs(e-vec2(0.,vU.w*.06))-a+.07;float d=length(max(b,0.))+min(max(b.x,b.y),0.)-.07,in_=smoothstep(fp*.7,-fp*.7,d),fa=smoothstep(.55,.25,fp/vU.z);in_=mix(4.*a.x*a.y/(vU.z*vU.w),in_,fa)*(1.-bl_);
   float rim=smoothstep(fp*.7,-fp*.7,abs(d-.03)-.03)*fa*(1.-bl_);if(uKd>.5&&uKd<1.5){float dr=smoothstep(-a.y*.6,-a.y-.02,e.y)*smoothstep(.55,.80,n2(vec2(vU.x*3.7,floor(c.y)*9.)));alb=mix(alb,vec3(.30,.17,.09),.38*dr*(1.-in_));alb*=.93+.09*h12(ivec2(int(floor(vU.x/4.86)),k.y+77));}alb*=1.-.22*rim;alb*=1.-.10*n2(vU.xy*vec2(3.1,.4));vec3 pane=h2<.5?vec3(.018,.026,.032):h2<.84?mix(vec3(.40,.37,.31),vec3(.22,.24,.25),step(.72,h2))*(.75+.25*sin(e.x*55.)):vec3(.07,.10,.13);alb=mix(alb,pane*mix(.45,1.,smoothstep(.0,.10,-d)),in_);gl=in_;if(h>.88)em+=vec3(.55,.34,.15)*in_*.8;}
  else if(m==18){// the inner wall of a promenade: high panes between white piers, a wooden hand rail
   vec2 c=vec2(vU.x/2.84,vU.y);float e=fract(c.x),h=h12(ivec2(int(floor(c.x)),77));float in_=band(e,.12,.88,fw.x/2.84)*bandx(c.y,.35,2.55,fw.y),mu=1.-band(fract(e*3.),.03,.97,fw.x/2.84*3.);vec3 p=h<.5?vec3(.03,.038,.042):vec3(.12,.10,.075);alb=mix(alb,mix(p,alb*.8,mu),in_);gl=in_*(1.-mu);em+=vec3(.42,.27,.12)*in_*(1.-mu)*step(.45,h)*(.35+.65*smoothstep(2.5,.8,c.y));}
  else if(m==7){// a box for freight. In vU.x: chance and name of this very box, then the way along its side
   float key=floor(vU.x/8.),cd=mod(key,8.),h=fract(sin(key*12.9898)*4375.85),hb=fract(h*17.31),s=step(abs(nl.y),.5),end=step(.5,abs(nl.x)),L_=vU.z,HC=vU.w;vec2 u=vec2(vU.x-key*8.,vU.y);float fx=max(px,fw.x),fine=smoothstep(.10,.035,fp);
   // walls and roof of folded steel; the end with the doors: two wings, four bars, their hinges
   bool door=end>.5&&s>.5&&hb>.35;float rb=(door?0.:1.)*smoothstep(.075,.03,fx)*mix(.35,1.,s),a=u.x*6.2831853/.139,wv=sin(a)*2.2,tr=clamp(wv,-1.,1.);alb*=1.+.07*tr*rb-.05*smoothstep(.03,.075,fx)*s;n=normalize(n+T*cos(a)*.55*rb*step(abs(wv),1.)*(s>.5?1.:.6));
   float ed=max(1.-bandx(u.x,.07,L_-.07,fw.x),1.-bandx(u.y,.075,HC-.06,fw.y));ed*=smoothstep(.20,.05,fp);n=normalize(mix(n,nl.x*uM[0].xyz+nl.y*uM[1].xyz+nl.z*uM[2].xyz,ed*.8)*1.);alb*=1.-.30*ed;
   {vec2 cc=min(u,vec2(L_,HC)-u);alb*=1.-.5*bandx(max(cc.x,cc.y),-1.,.085,fp)*fine;}
   if(door){float d=0.;for(int i=0;i<4;i++)d=max(d,bandx(abs(u.x-L_*(.16+.227*float(i))),-1.,.016,fw.x));alb=mix(alb,alb*1.5+.05,d*fine);alb*=1.-.65*bandx(abs(u.x-L_*.5),-1.,.011,fw.x)*fine;float hd=bandx(abs(u.y-HC*.42),-1.,.03,fw.y)*bandx(abs(fract(u.x/L_*2.)-.5),-1.,.32,fw.x);alb=mix(alb,vec3(.42,.42,.40),hd*fine*.8);alb=mix(alb,vec3(.62,.62,.58),bandx(u.x,L_*.60,L_*.90,fw.x)*bandx(u.y,HC*.74,HC*.80,fw.y)*smoothstep(.05,.02,fp)*step(.5,fract(u.x*31.))*.8);}
   // the name of its line on the long side, worn
   if(cd>.5&&end<.5&&s>.5&&L_>4.){vec2 q=vec2((u.x-.95)/4.2,(u.y-HC*.44)/.62);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)alb=mix(alb,vec3(.66,.66,.62),textureLod(uTxt,vec2(q.x,(cd-1.+q.y)*.125),max(0.,log2(fp*244.)-.4)).r*.86*smoothstep(.12,.05,fp)*(1.-.45*smoothstep(.45,.7,n2(u*2.3+h*40.))));}
   // sun has bleached it, rain has run down it, rust starts at the corners and the lower edge
   float dz=n2(vec2(u.x*2.1+h*50.,u.y*.35)),bl=fbm2(u*vec2(.7,1.3)+h*61.,3);alb=mix(alb,vec3(dot(alb,vec3(.3,.6,.1)))*1.15+.02,.10+.26*hb*(s>.5?.8:1.3));alb*=mix(1.,.72+.42*dz,.55*s+.2);alb*=.80+.36*bl;
   float eg=min(min(u.x,L_-u.x),min(u.y*1.4,(HC-u.y)*1.2)),ru=smoothstep(.60,.80,bl*.75+.42*exp(-eg*5.)+.22*(h-.5));alb=mix(alb,mix(vec3(.150,.058,.024),vec3(.085,.036,.020),dz),ru*(.45+.4*h));if(s<.5)alb=mix(alb,vec3(.10,.095,.085),.35*smoothstep(.45,.75,bl));rough=.62;}
  else if(m==8){float v=vU.y,b=band(v,.56,.80,fw.y);alb=mix(alb,vec3(.78,.77,.73),b);vec2 q=vec2((fract(vU.x*2.+.5)-.5)*2.2,(v-.68)*3.6);float r=length(q),a=atan(q.y,q.x);alb=mix(alb,vec3(.62,.32,.03),smoothstep(.04,-.04,r-.3-.16*pow(abs(cos(a*2.)),6.)));alb=mix(alb,vec3(.02),smoothstep(.86,1.,v+.05*n2(vec2(vU.x*40.,3.)))*.85);alb*=1.-.35*band(fract(vU.x*3.),.40,.60,fw.x*3.)*bandx(v,.10,.42,fw.y)*(.5+.5*step(.5,fract(v*42.)));}
  else if(m==10){vec2 g=n2d(vL.xz*1.7+uT*.9).yz*.05+n2d(vL.xz*3.7-uT*.7).yz*.03;n=normalize(vec3(-g.x,1.,-g.y));float ca=pow(1.-abs(n2(vL.xz*2.3+uT*.6)-n2(vL.xz*2.1-uT*.5+9.)),9.);alb=mix(vec3(.03,.34,.42),vec3(.25,.70,.72),ca);gl=.6;}
  else if(m==14){rough=.16;f0=.05;alb*=.95+.08*n2(vL.xy*vec2(2.,.7));}
  else if(m==19){if(vC.y>.95){float l=dot(vU.xy,vU.xy),kd=floor(vU.z),sd=fract(vU.z)*41.;if(l>1.)discard;
   if(kd<.5){float r=sqrt(l),g=n2(vU.xy*3.1+sd)*.6+n2(vU.xy*8.3+sd)*.4;cov=smoothstep(.44,.74,g+.16*exp(-pow((r-.55)/.35,2.))-.10)*smoothstep(1.,.45,r)*vU.w*.55;}   // foam that spreads and falls into threads
   else if(kd<1.5){float a1=n2(vU.xy*vec2(2.6,1.2)+sd),a2=n2(vU.xy*vec2(7.5,3.4)+sd*1.7),a3=n2(vU.xy*17.+sd);cov=smoothstep(mix(.52,.22,vU.w),mix(1.30,1.10,vU.w),(1.-l)*(.10+1.05*a1+.75*a2)+(a3-.5)*.45*(1.-l))*min(1.,vU.w*1.5)*.46;}   // a sheet that tears
   else cov=smoothstep(1.,.0,l)*vU.w*.85;
   if(cov<.01)discard;alb=mix(vec3(.20,.31,.38),vec3(.46,.55,.60),clamp(.35+.45*fract(sd*.37)+.35*vU.y,0.,1.));rough=.9;f0=.0;}else{alb=mix(alb,alb*.9+.05,n2(vL.xz*9.));rough=.10;f0=.05;}}
  else if(m==17){em=alb*2.2;}
  else if(m==0){alb*=.93+.10*n2(vec2((vL.x+vL.z)*2.1,vL.y*.4));alb=mix(alb,vec3(.165,.062,.022),wear*.35*smoothstep(.70,.86,fbm2(vec2((vL.x+vL.z)*.9,vL.y*1.1)+13.,3)));}
  // the gear on the tanker's deck from far: pipes, feet and valves thinner than two points take a mean tone and the light of the deck, else single points of them glitter
  float gk=0.;if(uKd>2.5&&m==0&&vL.x>-54.&&vL.y>uHb.y-.05&&vL.y<uHb.y+2.6&&abs(vL.z)<14.2){gk=smoothstep(.045,.17,px);alb=mix(alb,vec3(.150,.056,.040),.72*gk);n=normalize(mix(n,vec3(0.,1.,0.),.88*gk));}
  // ---- light
  float nl_=max(0.,dot(n,uSun)),tr=m==11||m==13||m==12?.42*max(0.,-dot(n,uSun)):0.;if(tr>0.)sun=max(sun,cs);sky=uMirr>0.?.8:skyAt(st_>0.?lq_:vL,nl);
  // the hull of the liner aft (one flight): how much sky it sees was measured in the picture of heights and stood there as a dark patch with hard corners; here it follows softly from how far the plating leans over
  if(uThin>0.&&uMirr<.5&&uKd<.5&&uLn>100.&&abs(nl.y)<.62&&vL.y<uHb.y+.5&&vL.y>uHb.x-2.)sky=mix(sky,mix(.34,.92,smoothstep(-.55,.02,nl.y))*mix(.72,1.,smoothstep(0.,uHb.y,vL.y)),smoothstep(-34.,-62.,vL.x));if(gk>0.){sky=mix(sky,.72,.85*gk);sun=mix(sun,.6*cs,.85*gk);rough=mix(rough,.9,gk);}vec3 am=ambL(n)*mix(.30,1.,sky);
  // the sea throws the light of the sun back in moving nets on everything that hangs low over it
  if(vP.y<11.&&n.y<.5){vec2 q=vec2(dot(vP.xz,vec2(.83,.79))*1.25,vP.y*1.7);float a=n2(q+vec2(uT*.9,-uT*.5))-.5,b=n2(q*1.35+vec2(-uT*.7,uT*.4)+7.)-.5,net=1.-smoothstep(.02,.15,abs(a+b*.8));am+=vec3(.15,.16,.13)*net*smoothstep(9.,1.,vP.y)*(1.-.6*max(n.y,0.))*cs*smoothstep(.40,.10,px)*smoothstep(-.05,.5,dot(n.xz,uSun.xz))*.75;}
  col=alb*(am+SUNL*(nl_*sun+tr*cs))+em;
  vec3 R=reflect(-V,n);float nv=max(dot(n,V),0.);
  if(gl>0.){float F=fr5(nv,.06);col=mix(col,envR(R,1.2)*mix(.6,1.,sky),F*gl);col+=SUNL*gl*sun*min(3.,pow(max(0.,dot(R,uSun)),220.)*9.);}
  else{float F=fr5(nv,f0)*(1.-rough*.75);col=mix(col,envR(R,1.+rough*6.)*mix(.35,1.,sky),F);float e=mix(260.,14.,sqrt(rough));vec3 h=normalize(V+uSun);col+=SUNL*nl_*sun*pow(max(0.,dot(n,h)),e)*(e+8.)*.04*f0*fr5(dot(V,h),1.);}
 }
 // her shadow glides over the ship
 if(uGirl.y>-50.){vec3 e=uGirl-vP;float k=dot(e,uSun);if(k>0.&&k<70.){vec3 q=e-uSun*k;float w=.05+.010*k;col*=1.-.55*smoothstep(.42+w,.42-w,length(q*vec3(1.,.8,1.)))*step(.2,dot(n,uSun))*sun;}}
 {float rd=smoothstep(1.35,2.2,col.r/max(col.b,1e-4)),up_=smoothstep(.45,.8,n.y);vec3 c0=col*mix(mix(vec3(.58,.56,.54),vec3(1.55,1.12,1.0),rd),vec3(1.65,1.42,1.30),up_*(1.-.4*rd));col=air(col,vP,ds);if(uKd>2.5)col=mix(col,c0,.74*smoothstep(620.,160.,ds));/* the tanker stands solid before the storm: with the whole haze on her she looked like a pane of glass */}if(m==0&&uKd>2.5&&abs(vU.w-77.)<.01)col=mix(dot(col,vec3(.3,.5,.2))*vec3(1.22,.98,.82),col,.25);/* the links of the anchor chain: rusty steel, not the blue of the sky */if(!(col.x+col.y+col.z<1e5))col=vec3(.2);oC=vec4(min(col,vec3(9.))*cov,cov);oV=vec4(velOf(vP,uShift)*mix(.4,1.,smoothstep(15.,90.,ds)),ds,1.)*cov;}`;
// lines: ropes, wires, rails. Never thinner than a pixel: a thinner one grows pale instead, so that nothing flickers
const VS_FLINE=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aT;layout(location=2)in vec2 aS;layout(location=3)in vec3 aC;uniform mat4 uVP,uM;uniform vec3 uEye;uniform float uF;uniform vec2 uRes;uniform vec4 uChn;out vec3 vP,vS,vB;out float vX,vA;flat out vec3 vC;
${CHAIN_AT}
void main(){vec3 l_=aP;float far_=1.;bool cn=abs(aS.y-.2034)<1e-5;vec3 ct=aT;if(cn){/* the anchor chain seen from afar: a dark soft thread */l_=chainAt(aP.x-78.55,ct);l_.z+=aP.z;float k=.6*uF*uRes.y*.5/length((uM*vec4(l_,1.)).xyz-uEye);far_=.80*smoothstep(6.,3.6,k)*smoothstep(.4,1.4,k);}
 vec3 p=(uM*vec4(l_,1.)).xyz,t=normalize(mat3(uM)*ct),v=uEye-p;float d=length(v),px=d/(uF*uRes.y*.5),h=max(aS.y,(cn?.80:.62)*px);vec3 s=normalize(cross(t,v)+1e-6);vP=p+s*aS.x*h;vS=s;vB=normalize(cross(s,t));if(dot(vB,v)<0.)vB=-vB;vX=aS.x;vA=min(1.,aS.y/h)*smoothstep(.02,.10,aS.y/px)*far_;vC=cn?-aC:aC;/* below 0: the chain */if(cn)vA=far_<.30?0.:1.;if(vA<=.004)vP=p;gl_Position=uVP*vec4(vP,1.);}`;
const FS_FLINE=G_FLEET+`in vec3 vP,vS,vB;in float vX,vA;flat in vec3 vC;uniform vec3 uShift;uniform float uMirr;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){if(uMirr>0.&&vP.y<0.)discard;vec3 n=normalize(vS*vX+vB*sqrt(max(0.,1.-vX*vX))),alb=pow(abs(vC),vec3(2.2));float ds=length(uEye-vP),ch=step(vC.r,0.),cs=mix(1.,lvSun(vP.xz),.9)*uSunK;vec3 c0=alb*(ambL(n)+SUNL*max(0.,dot(n,uSun))*cs),c=mix(air(c0,vP,ds),alb*dot(ambL(n)+uFogC*.6,vec3(.3,.5,.2)),ch);/* solid and dark: half transparent the chain showed the calm blue water that lies here under the storm sea, as a straight pale blue line */float a=vA;oC=vec4(c*a,a);oV=vec4(velOf(vP,uShift)*mix(.4,1.,smoothstep(15.,90.,ds))*a,ds*a,a);}`;
const SHIPKIT={
 // triangles and lines of one ship
 geo(){const T=[],I=[],Q=[],J=[];let n=0,q=0;const c2=c=>[c[0]/255,c[1]/255,c[2]/255];const G={T,I,Q,J,
   v(p,k,u,m,c){T.push(p[0],p[1],p[2],k[0],k[1],k[2],u[0],u[1],u[2]||0,u[3]||0,m,c[0]/255,c[1]/255,c[2]/255);return n++;},
   quad(a,b,c,d,m,col,uv,zw=[0,0]){const e=V.sub(b,a),f=V.sub(d,a),k0=V.cross(e,f),k=V.norm(V.len(k0)>1e-7?k0:V.cross(e,V.sub(c,a))),w=V.len(e),h=V.len(f),t=uv||[[0,0],[w,0],[w,h],[0,h]],i=[a,b,c,d].map((p,j)=>G.v(p,k,[...t[j],...zw],m,col));I.push(i[0],i[1],i[2],i[0],i[2],i[3]);},
   // faces that meet at an angle keep their edge; low: with an underside
   box(x0,x1,y0,y1,z0,z1,m,c,{top,topm=0,low=0,zw}={}){G.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],m,c,[[0,0],[x1-x0,0],[x1-x0,y1-y0],[0,y1-y0]],zw?.x);G.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],m,c,[[0,0],[x1-x0,0],[x1-x0,y1-y0],[0,y1-y0]],zw?.x);
    G.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],m,c,[[0,0],[z1-z0,0],[z1-z0,y1-y0],[0,y1-y0]],zw?.z);G.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],m,c,[[0,0],[z1-z0,0],[z1-z0,y1-y0],[0,y1-y0]],zw?.z);G.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],top?topm:m===7?7:0,top||c,[[0,0],[x1-x0,0],[x1-x0,z1-z0],[0,z1-z0]],zw?.x);if(low)G.quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],0,c);},
   // a bar between two points
   bar(a,b,w,h,m,c){const t=V.norm(V.sub(b,a)),s=V.norm(V.cross(abs(t[1])>.95?[1,0,0]:[0,1,0],t)),u=V.cross(t,s),p=(o,i,j)=>[0,1,2].map(k=>o[k]+s[k]*i*w/2+u[k]*j*h/2),R=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const e=R[i],f=R[(i+1)%4];G.quad(p(a,...f),p(a,...e),p(b,...e),p(b,...f),m,c);}G.quad(p(a,-1,-1),p(a,1,-1),p(a,1,1),p(a,-1,1),m,c);G.quad(p(b,1,-1),p(b,-1,-1),p(b,-1,1),p(b,1,1),m,c);},
   // walls round an outline [[x,z],..] (starboard side towards the bow, round the front, port side back). mat(i): own material for a piece; lid and floor
   wall(P,y0,y1,m,c,{lid,lidm=0,floor,lean=0,zw=[0,0],mat,yb=y0,s0=0}={}){const N=P.length;let s=s0;const out=(p,r)=>{const x=r[0]-p[0],z=r[1]-p[1],d=Math.hypot(x,z)||1;return[-z/d,0,x/d];};
    for(let i=0;i<N;i++){const a=P[i],b=P[(i+1)%N],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-4)continue;const f=out(a,b),g=out(P[(i+N-1)%N],a),h=out(b,P[(i+2)%N]),na=V.dot(f,g)>.8?V.norm(V.add(f,g)):f,nb=V.dot(f,h)>.8?V.norm(V.add(f,h)):f,M_=mat?mat(i,a,b,l):null,mm=M_?M_.m:m,cc=M_?.c||c,z=M_?.zw||zw,s1=M_?.u?M_.u[0]:s,s2=M_?.u?M_.u[1]:s+l;
     const j=[G.v([a[0],y0,a[1]],na,[s1,y0-yb,...z],mm,cc),G.v([b[0],y0,b[1]],nb,[s2,y0-yb,...z],mm,cc),G.v([b[0]+lean,y1,b[1]],nb,[s2,y1-yb,...z],mm,cc),G.v([a[0]+lean,y1,a[1]],na,[s1,y1-yb,...z],mm,cc)];I.push(j[0],j[1],j[2],j[0],j[2],j[3]);s+=l;}
    const cap=(y,k,mm,cc,dx)=>{const m0=P.reduce((o,p)=>[o[0]+p[0]/N,o[1]+p[1]/N],[0,0]);/* strips across, so that a long deck has points all along */const v0=G.v([m0[0]+dx,y,m0[1]],[0,k,0],[m0[0],m0[1],0,0],mm,cc),r=P.map(p=>G.v([p[0]+dx,y,p[1]],[0,k,0],[p[0],p[1],0,0],mm,cc));for(let i=0;i<N;i++)I.push(v0,r[i],r[(i+1)%N]);};if(lid)cap(y1,1,lidm,lid,lean);if(floor)cap(y0,-1,0,floor,0);},
   cyl(x,z,y0,y1,r0,r1,m,c,{rake=0,seg=18,cap}={}){for(let i=0;i<seg;i++){const a=i/seg*TAU,b=(i+1)/seg*TAU,A=[cos(a),0,sin(a)],B=[cos(b),0,sin(b)],j=[G.v([x+A[0]*r0,y0,z+A[2]*r0],A,[i/seg,0],m,c),G.v([x+B[0]*r0,y0,z+B[2]*r0],B,[(i+1)/seg,0],m,c),G.v([x+rake+B[0]*r1,y1,z+B[2]*r1],B,[(i+1)/seg,1],m,c),G.v([x+rake+A[0]*r1,y1,z+A[2]*r1],A,[i/seg,1],m,c)];I.push(j[0],j[1],j[2],j[0],j[2],j[3]);if(cap){const u=[0,1,0];I.push(G.v([x+rake,y1,z],u,[0,0],0,cap),G.v([x+rake+A[0]*r1,y1,z+A[2]*r1],u,[0,0],0,cap),G.v([x+rake+B[0]*r1,y1,z+B[2]*r1],u,[0,0],0,cap));}}},
   // part of a ball: e0, e1: from which to which elevation (-1 to 1)
   ball(x,y,z,rx,ry,rz,m,c,e0=-1,e1=1,A=18,B_=10,zw=[1.6,1.3]){const id=[];for(let j=0;j<=B_;j++){const e=mix(e0,e1,j/B_)*PI/2;for(let i=0;i<=A;i++){const a=i/A*TAU,d=[cos(a)*cos(e),sin(e),sin(a)*cos(e)];id.push(G.v([x+d[0]*rx,y+d[1]*ry,z+d[2]*rz],V.norm([d[0]/rx,d[1]/ry,d[2]/rz]),[a*(rx+rz)/2,e*ry*1.3,...zw],m,c));}}for(let j=0;j<B_;j++)for(let i=0;i<A;i++){const k=j*(A+1)+i;I.push(id[k],id[k+1],id[k+A+2],id[k],id[k+A+2],id[k+A+1]);}},
   tube(P,r,m,c,seg=8){const R=[];let s=0;P.forEach((p,i)=>{const a=P[max(0,i-1)],b=P[min(P.length-1,i+1)],t=V.norm(V.sub(b,a)),x=V.norm(V.cross(abs(t[1])>.95?[1,0,0]:[0,1,0],t)),y=V.cross(t,x);if(i)s+=V.len(V.sub(p,P[i-1]));R.push(Array.from({length:seg+1},(_,k)=>{const q=k/seg*TAU,d=[0,1,2].map(j=>x[j]*cos(q)+y[j]*sin(q));return G.v(V.mad(p,d,r),d,[s,k/seg],m,c);}));});for(let i=0;i<R.length-1;i++)for(let k=0;k<seg;k++)I.push(R[i][k],R[i+1][k],R[i+1][k+1],R[i][k],R[i+1][k+1],R[i][k+1]);},
   // a skin over rows of points, with smooth normals; u(i,j): what goes with each point
   skin(R,m,c,u=(i,j)=>[i,j],flip=0){const A=R.length,B_=R[0].length,id=[];for(let i=0;i<A;i++)for(let j=0;j<B_;j++){const a=V.sub(R[min(A-1,i+1)][j],R[max(0,i-1)][j]),b=V.sub(R[i][min(B_-1,j+1)],R[i][max(0,j-1)]);let k=V.norm(V.cross(a,b));if(flip)k=V.mul(k,-1);id.push(G.v(R[i][j],k,u(i,j),typeof m==='function'?m(i,j):m,c));}for(let i=0;i<A-1;i++)for(let j=0;j<B_-1;j++){const k=i*B_+j;I.push(k+id[0],k+B_+id[0],k+B_+1+id[0],k+id[0],k+B_+1+id[0],k+1+id[0]);}},
   // thin line through points
   line(P,r,c){for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],t=V.norm(V.sub(b,a)),C=c2(c);for(const[p,s]of[[a,-1],[a,1],[b,1],[b,-1]])Q.push(...p,...t,s,r,...C);J.push(q,q+1,q+2,q,q+2,q+3);q+=4;}},
   // rail along points [x,y,z]: posts and lines
   rail(P,{h=.55,step=.9,c=[236,238,240],n=3,r=.016,top=.026}={}){for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],l=V.len(V.sub(b,a)),m=max(1,Math.round(l/step));for(let k=1;k<=n;k++){const y=h*k/n,d=[0,y,0];G.line([V.add(a,d),V.add(b,d)],k===n?top:r,c);}for(let k=0;k<m;k++){const p=V.mix(a,b,k/m);G.line([p,[p[0],p[1]+h,p[2]]],r*1.2,c);}}},
  };return G;},
 // the shape of a hull. s: 0 stern to 1 bow, k: 0 below the water to 1 deck
 form(o){const{L,B,H,rake=7,ent=.30,run=.22,p0=1.35,p1=2.3,a0=.45,a1=.10,cs=4,sheer=1.2,flare=.06,Y0=-1.6}=o;return{o,x(s,k){return mix(-L/2+cs*Math.pow(1-k,1.3),L/2-rake*Math.pow(1-k,1.1),s);},y(s,k){return Y0+(H-Y0+Math.pow(max(0,s-.72)/.28,2)*sheer)*k;},
   z(s,k){const u=clamp((s-(1-ent))/ent),v=clamp((run-s)/run),q=clamp((this.y(s,k)-0)/H);return B*(1+flare*q)*(1-Math.pow(u,mix(p0,p1,Math.pow(q,.8))))*(1-mix(a0,a1,q)*v*v)*(k<.12?mix(.86,1,k/.12):1);},
   p(s,k,g){return[this.x(s,k),this.y(s,k),this.z(s,k)*g];}};},
 hull(G,o,c,{deck=[120,100,80],deckm=3,NS=132,NK=14,bul=.5,low=0}={}){const f=this.form(o),S=Array.from({length:NS+1},(_,i)=>{const t=i/NS;return .5-.5*cos(PI*t)*(.55+.45*abs(cos(PI*t)));}),K=Array.from({length:NK+1},(_,j)=>j/NK);
  for(const g of[1,-1])G.skin(S.map(s=>K.map(k=>f.p(s,k,g))),1,c,(i,j)=>[f.x(S[i],K[j]),f.y(S[i],K[j]),S[i],g],g>0?0:1);
  for(let j=0;j<NK;j++){const a=K[j],b=K[j+1];G.quad(f.p(0,a,-1),f.p(0,a,1),f.p(0,b,1),f.p(0,b,-1),1,c,[[-o.L/2-20,f.y(0,a)],[-o.L/2-20+f.z(0,a)*2,f.y(0,a)],[-o.L/2-20+f.z(0,b)*2,f.y(0,b)],[-o.L/2-20,f.y(0,b)]]);}
  // low: how much further down the sides go, for a ship that the waves of the storm uncover below its painted edge
  if(low){const D=[0,.2,.4,.6,.8,1],e=(s,q,g)=>{const p=f.p(s,0,g);return[p[0]-.9*low*(1-Math.sqrt(1-.96*q*q))*Math.pow(max(0,s-.80)/.20,2),p[1]-low*q,p[2]*(1-.10*q*q)];};for(const g of[1,-1])G.skin(S.map(s=>D.map(q=>e(s,1-q,g))),1,c,(i,j)=>{const p=e(S[i],1-D[j],g);return[p[0],p[1],S[i],g];},g>0?0:1);for(let j=0;j<5;j++){const a=1-D[j],b=1-D[j+1],u=-o.L/2-20,y0=f.y(0,0)-low*a,y1=f.y(0,0)-low*b,w=f.z(0,0)*2;G.quad(e(0,a,-1),e(0,a,1),e(0,b,1),e(0,b,-1),1,c,[[u,y0],[u+w,y0],[u+w,y1],[u,y1]]);}}
  // the deck, a little lower than the edge of the hull; the inner side of the bulwark
  const d=(s,g)=>{const p=f.p(s,1,g);return[p[0]-(s>.97?.4:0),p[1]-bul,p[2]-g*min(.10,abs(p[2]))];};for(let i=0;i<NS;i++){const a=S[i],b=S[i+1];G.quad(d(a,1),d(b,1),d(b,-1),d(a,-1),deckm,deck);for(const g of[1,-1]){const p=[d(a,g),d(b,g),f.p(b,1,g),f.p(a,1,g)];g>0?G.quad(p[1],p[0],p[3],p[2],0,c):G.quad(p[0],p[1],p[2],p[3],0,c);}}
  return f;},
 // letters that lie on the hull: row of the texture, from x0 to x1 (always to be read from outside)
 letters(G,f,row,x0,x1,y0,y1,c,n=44){for(const g of[1,-1]){const at=(x,y)=>{let lo=0,hi=1;for(let i=0;i<26;i++){const s=(lo+hi)/2;const kk=this.kAt(f,s,y);if(f.x(s,kk)<x)lo=s;else hi=s;}const kk=this.kAt(f,lo,y);return[x,y,g*(f.z(lo,kk)+.05)];};for(let i=0;i<n;i++){const a=g>0?mix(x0,x1,i/n):mix(x1,x0,i/n),b=g>0?mix(x0,x1,(i+1)/n):mix(x1,x0,(i+1)/n),v=this.rowV(row);G.quad(at(a,y0),at(b,y0),at(b,y1),at(a,y1),9,c,[[i/n,v[0]],[(i+1)/n,v[0]],[(i+1)/n,v[1]],[i/n,v[1]]]);}}},
 // a thin edge: three narrow faces from the row of points P [x,y,z] on side g of the hull f, h high to both sides (h1 at its front), d proud of it. Each point knows the hull behind it, so that it can melt into it far away (vU.w 91 in FS_FLEET)
 // tp: over this length its after end runs out into a point
 edge(G,f,P,g,h,h1,d,c,tp=0){const e=.4,z=j=>tp?clamp((P[j][0]-P[0][0])/tp,0,1):1,K=[[-h,0],[-h1,d],[h1,d],[h,0]],N=P.map(([x,y])=>V.norm([-(this.side(f,x+e,y)-this.side(f,x-e,y))/(2*e),-(this.side(f,x,y+e)-this.side(f,x,y-e))/(2*e),1]));for(let i=1;i<P.length;i++)for(let k=0;k<3;k++){const q=(j,m)=>[P[j][0],P[j][1]+K[m][0]*z(j),g*(P[j][2]+K[m][1]*z(j))],n=N[i];G.quad(q(i-1,k),q(i,k),q(i,k+1),q(i-1,k+1),0,c,[[n[0],0],[n[0],0],[n[0],1],[n[0],1]],[n[1],91]);}},
 kAt(f,s,y){const a=f.y(s,0),b=f.y(s,1);return clamp((y-a)/(b-a));},
 // names (row 0 the liner, 1 the container ship, 5 the tanker) and figures. Row r of the picture; the upper quarter holds the figures 0 to 9
 NAMES:['Astra','Singularity','Astra','Astra','Astra','Astra'],
 rowV(r){return[r*.125,(r+1)*.125];},
 text(){if(this.tx)return this.tx;const c=document.createElement('canvas');c.width=1024;c.height=1024;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,1024);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';
  this.NAMES.forEach((s,i)=>{g.font=(i===1?'900 106px Arial,sans-serif':i===3?'bold 124px "Trebuchet MS",Arial,sans-serif':'bold 124px Georgia,serif');g.letterSpacing=i===1?'2px':'20px';g.fillText(s,512,1024-(i+.5)*128,1000);});
  g.letterSpacing='0px';g.font='bold 200px Arial,sans-serif';for(let i=0;i<10;i++){g.save();g.translate(1024*(.02+.045*i+.0195),1024*(1-.855));g.scale(.36,1);g.fillText(String(i),0,10);g.restore();}
  const t=this.tx=tex2D(1024,1024,gl.RGBA8,{mips:true});gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);Object.getPrototypeOf(gl).generateMipmap.call(gl,gl.TEXTURE_2D);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4);return t;},
 // the finished ship: b: its body (casts shadows), f: fine things that are left out far away, m: things that move, w: lines
 finish(o){const A=[3,3,4,4],mesh=g=>g&&g.I.length?new Mesh(new Float32Array(g.T),A,g.I):null,K={...o,b:mesh(o.G),f:mesh(o.F),mv:mesh(o.M),l:mesh(o.X),w:null};const Q=[],J=[];let k=0;for(const g of[o.G,o.F,o.M])if(g){for(const i of g.J)J.push(i+k);k+=g.Q.length/11;for(const v of g.Q)Q.push(v);}if(J.length)K.w=new Mesh(new Float32Array(Q),[3,3,2,3],J);
  let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const g of[o.G,o.F])if(g)for(let i=0;i<g.T.length;i+=14)for(let c=0;c<3;c++){lo[c]=min(lo[c],g.T[i+c]);hi[c]=max(hi[c],g.T[i+c]);}lo[1]=max(lo[1],-.5);K.lo=lo;K.hi=hi;return K;},
 // its shadow (seen from the sun s, in its own axes) and its heights (seen from above); drawn once
 seen(K,s,q=1){if(K.sh)return K;const g=gl,fb=g.getParameter(g.FRAMEBUFFER_BINDING),vp=g.getParameter(g.VIEWPORT),was=[g.DEPTH_TEST,g.BLEND,g.CULL_FACE].map(k=>[k,g.isEnabled(k)]);
  const pd=this.pd||=new Prog('fldepth','out vec4 o;in float y;void main(){o=vec4(y,0.,0.,1.);}',`#version 300 es
layout(location=0)in vec3 aP;uniform mat4 uS;out float y;void main(){y=aP.y;gl_Position=uS*vec4(aP,1.);}`);
  const x=V.norm(V.sub([1,0,0],V.mul(s,s[0]))),y=V.cross(s,x),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<8;i++){const p=[i&1?K.hi[0]:K.lo[0],i&2?K.hi[1]:K.lo[1],i&4?K.hi[2]:K.lo[2]],q=[V.dot(p,x),V.dot(p,y),V.dot(p,s)];for(let c=0;c<3;c++){lo[c]=min(lo[c],q[c]);hi[c]=max(hi[c],q[c]);}}
  const e=[0,1,2].map(c=>(hi[c]-lo[c])/2+.6),m=[0,1,2].map(c=>(hi[c]+lo[c])/2),S=[x[0]/e[0],y[0]/e[1],-s[0]/e[2],0,x[1]/e[0],y[1]/e[1],-s[1]/e[2],0,x[2]/e[0],y[2]/e[1],-s[2]/e[2],0,-m[0]/e[0],-m[1]/e[1],m[2]/e[2],1];K.Sm=new Float32Array(S);
  const w=(e[0]>60?2048:e[0]>24?1024:512)*q,h=min(w,max(256,2**Math.ceil(Math.log2(w*e[1]/e[0]))));K.sh=g.createTexture();g.bindTexture(g.TEXTURE_2D,K.sh);g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,w,h);for(const[p,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE],[g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE],[g.TEXTURE_COMPARE_FUNC,g.LEQUAL]])g.texParameteri(g.TEXTURE_2D,p,v);
  const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,K.sh,0);g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);g.viewport(0,0,w,h);g.disable(g.BLEND);g.disable(g.CULL_FACE);g.enable(g.DEPTH_TEST);g.depthMask(true);g.depthFunc(g.LESS);g.clear(g.DEPTH_BUFFER_BIT);pd.use({uS:K.Sm});K.b.draw();if(K.f)K.f.draw();g.deleteFramebuffer(f);
  // from above
  const a=[K.lo[0]-6,K.lo[2]-6],b=[K.hi[0]+6,K.hi[2]+6],tw=1024,th=256;K.tp=new RT(tw,th,1,{depth:true,mips:true});K.tp.bind([-9,0,0,0]);pd.use({uS:[2/(b[0]-a[0]),0,0,0,0,0,-.012,0,0,2/(b[1]-a[1]),0,0,-(b[0]+a[0])/(b[0]-a[0]),-(b[1]+a[1])/(b[1]-a[1]),0,1]});K.b.draw();g.bindTexture(g.TEXTURE_2D,K.tp.tex[0]);g.generateMipmap(g.TEXTURE_2D);K.Tb=[a[0],a[1],b[0]-a[0],b[1]-a[1]];
  g.bindFramebuffer(g.FRAMEBUFFER,fb);g.viewport(...vp);for(const[k,v]of was)v?g.enable(k):g.disable(k);return K;},
};
