// ---------- the one flight only: the dust of the take-off (scene T, 38d_takeoff.js). 1 unit = 1 m, a = pictures since the blast at 7705 ----------
// One soft volume, marched at half size: veils that the wind rings carry over the ground, a slow spiral round her, then the wall of the blast (a rolling ring that keeps
// growing), the layer behind it and the column that her way tears up. Every shape grows by itself: the lumps are fixed to the shape, so nothing scrolls or jumps.
const DUST=(()=>{
 const BL=7705,SPOTS=2600;
 // She leaves low and flat, so there is no column: a ring swells out of the ground under her in some eight pictures, faster and faster, runs outward and slows down in the air; she catches up with it, goes through and drags dust behind her.
 // radius of the ring's outer edge, thickness of its roll, height up to which there is dust
 const RAD=[[0,.3],[1,.75],[2,1.6],[3,3.1],[4,5.6],[5,8.8],[6,12.2],[7,15.6],[8,18.9],[10,25.2],[12,30.8],[15,37.3],[20,43.7],[30,48],[60,50]],wall=a=>spline(RAD,clamp(a,0,60))[0],roll=a=>.12+4*(1-Math.exp(-wall(a)/12)),top=a=>roll(a)*2.6;
 const G_DUST=`uniform highp sampler3D uNoise;uniform vec4 uW;uniform vec4 uA;uniform vec4 uB;uniform float uEven,uSig,uGone,uSky,uSoft;uniform vec2 uRing[8];uniform vec3 uTail,uTdir;
float ns(vec3 p,float l){return textureLod(uNoise,p,l).b;}
// what she drags behind her: x along it from the bristles, y how far out of its middle (1 = its edge)
vec2 drag(vec3 p){vec3 q=p-uTail;float s=dot(q,uTdir);q-=uTdir*s;if(q.y<0.)q.y*=.55;return vec2(s,length(q)/(.10+.34*max(s,0.)));}
// on the side of the house (left of her way) the ring reaches further, so that the house goes by in dust: x how much further, y how far it has torn apart there
vec2 lobe_(vec2 e){float s=smoothstep(.04,.26,dot(e,vec2(-.882,-.471)))*smoothstep(8.,13.5,uW.w)*smoothstep(26.,21.,uW.w);return vec2(.38*s,s*smoothstep(13.,19.,uW.w));}
// how far (about) from the dust, negative inside: uW = radius of the wall, its roll, top of the column, a
float envl(vec3 p){float r=length(p.xz),yy=p.y;if(uW.w<0.)return max(r-7.,yy-mix(1.15,2.8,uB.y));
 float R=uW.x*(1.+(uW.w>8.?lobe_(p.xz/max(r,1e-3)).x:0.)),m=uW.y,d=max(max(r-R*1.1-m*.7,R*.66-m*2.6-r),yy-m*2.6);d=min(d,max(r-R*1.08,yy-m*1.3));
 d-=m*.12*smoothstep(8.,30.,uW.w);if(uW.w<12.)d=min(d,max(r-7.-.12*uW.w*uW.w,yy-2.8-.04*uW.w*uW.w));if(uA.z>0.){vec2 g=drag(p);d=min(d,max((g.y-1.9)*(.10+.34*max(g.x,0.)),max(-g.x-.1,g.x-14.)));}return d;}
float veil(vec3 p,float lod){float r=length(p.xz),yy=p.y;vec2 e=p.xz/max(r,1e-3);
  // before: thin veils on the wind rings, a small whirl under the bristles, then a spiral round her
  float s=0.;for(int i=0;i<8;i++){if(uRing[i].y<=0.)continue;float x=(r-uRing[i].x+.12)/(.28+.10*uRing[i].x);s+=uRing[i].y*exp(-x*x)+uRing[i].y*.30*smoothstep(uRing[i].x,uRing[i].x-.6,r);}
  float w=ns(vec3(e*(1.2+r*.35-uB.w*.0016),yy*.6).xzy*.62,lod),w2=ns(vec3(p.x,yy*1.6,p.z)*.62+vec3(uB.w*.0011,-uB.w*.0007,0.),lod),h=.10+.10*r;
  float a=min(s,1.4)*exp(-max(yy,0.)/h)*smoothstep(.36,.72,w*.55+w2*.55)*.42;
  vec3 t=(p-vec3(0.,.09,.62))/vec3(.42,.13,.55);a+=.10*exp(-dot(t,t))*smoothstep(.35,.7,w2)*uB.x;
  if(uB.y>0.){float Rv=mix(2.7,.85,uB.y)+.10*yy,x=(r-Rv)/(.26+.12*yy),an=uB.z-yy*1.5,c=cos(an),q=sin(an);vec2 z=mat2(c,-q,q,c)*e;float n=ns(vec3(z.x*.5,yy*.35,z.y*.5)+.2,lod),n2=ns(vec3(z.x*1.1,yy*.9,z.y*1.1),lod);
   a+=uB.y*exp(-x*x)*smoothstep(2.9*uB.y,.3,yy)*smoothstep(.40,.74,n*.7+n2*.45)*.55;}
  return a;}
// x: thickness of the dust, y: 0 rim .. 1 heart
vec2 dens(vec3 p,float lod,bool fine){float r=length(p.xz),yy=p.y,a=0.,k=0.;if(yy<-.4)return vec2(0.);vec2 e=p.xz/max(r,1e-3);
 if(uW.w>=0.){float R0=uW.x,g0=smoothstep(8.,30.,uW.w),R=R0,m=uW.y;if(g0>0.&&p.y<uW.y*3.){R=min(R0*(1.+g0*(-.13+.75*(ns(vec3(e*.42+.37,.6),0.)-.5)+.36*(ns(vec3(e.y*1.3,.2,e.x*1.3),0.)-.5))),R0*1.08);m*=1.+g0*1.1*(ns(vec3(e*.8,.15),0.)-.5);}vec2 lb=uW.w>8.?lobe_(e):vec2(0.);R*=1.+lb.x;float gn=uGone+.8*lb.y;
  {vec2 q=vec2(r-R+m,yy-m*.62)/m;float l=length(q);if(l<2.){float w=uA.x,c=cos(w),s=sin(w);vec2 z=mat2(c,-s,s,c)*q;vec3 n=vec3(e.x*(5.4+z.x),z.y,e.y*(5.4+z.x));
    float w1=ns(n*.21+.13,lod),w2=fine||l<1.25?ns(n.zxy*.55+.4,lod+.4):.48,w3=fine?ns(n*1.45+.7,lod+.6):.48;float in_=smoothstep(26.,10.,uW.w),b=min(1.-l,1.-.7*in_)+(w1-.47)*(2.5+.8*in_)+(w2-.48)*(1.15+1.2*in_)+(w3-.48)*(.5+.7*in_)-gn*3.2+.45*in_*smoothstep(.35,-.55,q.y)*smoothstep(1.35,.8,l)*(1.-uGone);/* closed at its foot, torn at the rim */a=clamp(b*1.9,0.,1.);k=clamp(b,0.,1.);}}
  if(r<R&&a<.99&&yy<m*1.4){float h=m*(.24+.56*r*r/(R*R)),w=ns(vec3(e*(1.+3.*r/R),yy/h*.5).xzy*.42+.31,lod),w2=fine?ns(vec3(p.xz/R*3.4,yy/h).xzy*.6+.77,lod+.4):.48,b=1.-yy/h+(w-.48)*2.8+(w2-.48)*1.5-gn*4.2;float g=clamp(b*.9,0.,1.)*uA.y;if(g>a){a=g;k=clamp(b*.6,0.,1.);}}
  // what she drags along: thin in the middle, so that she is seen; its lumps stand in the air, she draws them out
  if(uA.z>0.&&a<.99){vec2 g=drag(p);if(g.x>-.1&&g.x<14.&&g.y<1.9){float w1=ns(p*.55+.3,lod),w2=fine?ns(p*1.5+.6,lod+.4):.48,b=.42-abs(g.y-.75)+(w1-.47)*2.4+(w2-.48)*1.5,q=clamp(b*1.6,0.,1.)*uA.z*smoothstep(-.1,.5,g.x)*smoothstep(14.,5.,g.x);if(q>a){a=q;k=clamp(b,0.,1.);}}}
  if(uW.w<12.){float o=1.+.030*uW.w*uW.w,g=veil(vec3(p.x/o,yy/(1.+.02*uW.w*uW.w),p.z/o),lod)*(1.-smoothstep(0.,12.,uW.w))*max(uW.y,.5)/uSig;if(g>a){a=g;k=.3;}}
 }else{a=veil(vec3(p.x,yy,p.z),lod);k=.3;}
 return vec2(a,k);}
`;
 const FSM=G_NOISE+G_D+G_CAM+G_DUST+`in vec2 uv;uniform sampler2D uDk;uniform vec3 uSun,uFwd,uDS,uDA;uniform vec2 uTun;uniform float uHd,uOpen;uniform vec3 uHerP;uniform vec2 uGrow;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;layout(location=2)out vec4 oF;
void main(){vec3 ro=uEye,d=camRay(uv);ivec2 sz=textureSize(uDk,0);float dk=texelFetch(uDk,clamp(ivec2(uv*vec2(sz)),ivec2(0),sz-1),0).z,t1=dk>0.?dk:1400.,t=0.,T=1.,Dn=0.,Dw=0.;vec3 C=vec3(0.);vec4 F=vec4(0.);bool f=false;
 float m=max(uW.y,.5),j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))+uT*7.31)),mu=max(dot(d,uSun),0.),ph=.44+.36*pow(mu,3.)+.62*pow(mu,18.);bool in_=false;
 float ol=uW.w<0.?1.:1.-smoothstep(0.,7.,uW.w);/* 1: still the calm haze of before the blast */float wr=mix(m*.42,.45,ol),tn=9.;
 if(uTun.y>0.){tn=length(d-uFwd*dot(d,uFwd));vec3 z=d*vec3(1.,1.3,1.);tn+=min(tn*1.6,1.)*(1.1*(ns(z*.75+.21,0.)-.48)+.55*(ns(z*1.9+.6+uTun.x*.05,0.)-.48)+.25*(ns(z*4.6,0.)-.48));}
 for(int i=0;i<170;i++){if(t>=t1||T<.012)break;vec3 p=ro+d*t;if(p.y>max(uW.z,3.)+12.&&d.y>0.||p.y>3.&&uW.w<0.&&d.y>0.)break;
  float q=envl(p),hs=mix(max(m*(uW.w<3.?.07:mix(.10,.055,smoothstep(8.,14.,uW.w))),t*.013),max(.11,t*.04),ol);if(uA.z>0.)hs=min(hs,.09+.09*t);if(q>0.){t+=max(q*.75,hs*mix(1.,.5,smoothstep(12.,17.,uW.w)))*(in_?1.:.6+.4*mix(j,.5,.8*smoothstep(12.,17.,uW.w)));in_=false;continue;}
  float h=min(hs,t1-t+.01);if(!in_){in_=true;t+=mix(j,.5,.8*smoothstep(12.,17.,uW.w))*h;p=ro+d*t;}
  if(!f&&t>uHd){F=vec4(C,1.-T);f=true;}
  float lod=clamp(log2(t*.02),0.,2.5);vec2 a=dens(p,lod,true);if(uOpen>0.&&t<uHd+1.5){float u=t/uHd;vec3 z=p-mix(uEye,uHerP,u);a.x*=1.-uOpen*exp(-dot(z,z)/(.50*.50*(.25+u)));}
  // ahead of her the dust is torn open along her way: ragged at the rim, wider from picture to picture
  if(uTun.y>0.){a.x*=1.-uTun.y*smoothstep(uTun.x,uTun.x*.45-.05,tn+.10*(ns(p*(.9/max(m,1.)),lod)-.48));}
  if(a.x>.004){float s1=0.,s2=dens(p+uSun*wr,lod+.9,false).x,s3=0.;if(ol<1.){s1=mix(dens(p+uSun*wr*.35,lod+.4,false).x,s2,ol);s3=mix(dens(p+uSun*wr*2.4,lod+1.5,false).x,s2,ol);}else{s1=s2;s3=s2;}float bi_=smoothstep(6.,9.,uW.w)*smoothstep(17.,13.,uW.w);/* in the thick of it: billows, their hollows dark, their backs bright */float o=s1*.45+s2*.85+s3*1.7,up=clamp(.55+.5*(a.x-.6*s1-.4*s2),0.,1.);if(bi_>0.){float w_=.55*ns(p*.30+.37,.0)+.45*ns(p*.85+vec3(.1,.63,.2),.0),u_=smoothstep(.37,.60,w_);o=mix(o,mix(1.9,.08,u_),bi_*.75);up=mix(up,u_,bi_*.55);}
   float sg=uW.w<0.?1.:uSig/m;float lit=exp(-o*2.7)+.07*exp(-o*.6);lit*=1.45/(1.+1.15*lit);lit=mix(lit,.37,uSoft);/* a thin rim is not a white line */float e=1.-exp(-a.x*h*sg*mix(mix(.05,1.,smoothstep(.3,mix(7.,3.8,smoothstep(3.5,8.,uW.w)),t)),1.,uW.w<0.?1.:1.-smoothstep(0.,3.6,uW.w))/* the eye flies into the cloud at one blow: what is close to it thickens over some pictures */);
   vec3 c=mix(vec3(.050,.024,.014),vec3(.125,.074,.058),up)*(.7+.6*(1.-a.y))+uDS*lit*ph*(.62+.38*a.y);c*=uEven;
   // the whole dawn sky lights the dust too: a thin veil is as bright as the air behind it, never a brown filter
   c+=uSky*uDA*mix(.34,1.,up*up)*(1.-.35*a.y);
   c=mix(c,vec3(.56,.54,.50),1.-exp(-t*.0006));C+=T*e*c;Dn+=T*e*t;Dw+=T*e;T*=1.-e;}
  t+=h;}
 if(!f)F=vec4(C,1.-T);
 // the shadow of the dust on the land, long in the low sun
 if(dk>0.&&dk<1400.&&uW.w>1.&&T>.02){vec3 P=ro+d*dk+vec3(0.,.1,0.);float o=0.,l=wr*(.35+.12*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583)))));for(int i=0;i<12;i++){vec3 q=P+uSun*l;float st=l*.42;if(envl(q)<0.)o+=dens(q,1.8,false).x*st*uSig/m;l+=st;}
  float s=(1.-exp(-o*1.3))*mix(.62,.30,uSky)*smoothstep(1400.,800.,dk);C+=T*s*vec3(.075,.062,.115);T*=1.-s;}
 float D=Dw>.001?Dn/Dw:dk>0.?dk:900.;vec3 w=ro+d*D,sh=uW.w<0.?vec3(0.):-vec3(w.x*uGrow.x,0.,w.z*uGrow.x)-(uEye-uPEye)*uGrow.y*smoothstep(40.,8.,D);
 oC=vec4(C,1.-T);oV=vec4(velOf(w,sh),D,smoothstep(.0,.25,Dw));oF=F;}`;
 // onto the scene: the four nearest half-size points, the ones at the same distance count; and the pressure front, a thin line that bends the picture behind it
 const G_PICK=`vec4 pick(sampler2D s,vec2 uv,float d){vec2 z=vec2(textureSize(s,0)),q=uv*z-.5;ivec2 b=ivec2(floor(q+.5));vec4 r=vec4(0.);float W=0.;for(int i=0;i<9;i++){ivec2 o=ivec2(i%3-1,i/3-1),c=clamp(b+o,ivec2(0),ivec2(z)-1);float g=texelFetch(uDk,clamp(ivec2((vec2(c)+.5)/z*vec2(textureSize(uDk,0))),ivec2(0),textureSize(uDk,0)-1),0).z;
  g=g>0.?g:1400.;vec2 e=vec2(b+o)-q;float w=exp(-dot(e,e)*.75)*exp(-min(abs(g-d)/(.02*d+.15),6.))+1e-5;r+=w*texelFetch(s,c,0);W+=w;}return r/W;}
`;
 const FSP=G_CAM+`in vec2 uv;uniform sampler2D uC,uV,uDk;uniform float uOff;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
`+G_PICK+`void main(){float dk=texture(uDk,uv).z,d=dk>0.?dk:1400.;vec4 c=pick(uC,uv,d),v=texture(uV,uv);
 c*=uOff;if(c.a<.002)discard;oC=c;oV=vec4(v.xy,v.z,1.)*v.w*c.a;}`;
 // on her: darker than it is, so that she stands against the glow as a shape
 const FSF=G_CAM+`in vec2 uv;uniform sampler2D uC,uDk;uniform float uHd;uniform vec2 uDim;uniform float uOff;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
`+G_PICK+`void main(){oC=pick(uC,uv,uHd);oC=vec4(oC.rgb*uDim.x,oC.a*uDim.y)*uOff;oV=vec4(0.);if(oC.a<.002)discard;}`;
 // single things: grains, straws and petals that rise and circle (kind 0..2), stones and clods thrown out by the blast (kind 3)
 const VSB=`#version 300 es
precision highp float;layout(location=0)in vec2 aQ;layout(location=1)in vec4 aS;layout(location=2)in vec4 aR;uniform mat4 uVP;uniform vec3 uEye;uniform vec4 uW;uniform float uFr,uPx;uniform vec3 uSpin,uTail,uTdir;uniform vec2 uTk;out vec2 vQ;out vec4 vK;out vec3 vW;out float vV;
float hill(float r){return 0.;}
void main(){float a=uW.w,k=aR.w;vec3 p;vV=0.;float on=1.,s=aS.w;
 if(k<2.5){float t=uFr-aS.z;float g=clamp(t/60.,0.,1.);g=g*g*(3.-2.*g);float r=aS.x+.35*g*aS.x*.4,an=aS.y,y=.02+(t>0.?(t*t/(t+30.))*aR.x:0.);
  r=mix(r,.55+.45*aR.y+.18*y,uSpin.x);an+=uSpin.y*(.6+.6*aR.y)+.25*sin(uFr*.02+aR.y*40.)*g;y+=uSpin.x*1.1*aR.y;
  if(a>0.){float o=a*a/(a+7.);o=(1.-exp(-o*.12))/.12;r+=o*(1.+2.*aR.y);y+=o*.5*aR.z;on=1.-smoothstep(6.,14.,a);}
  p=vec3(cos(an)*r,y,sin(an)*r);on*=smoothstep(-4.,8.,t);}
 else if(k>3.5&&k<4.5){float z=fract(aS.z-a*aR.x),an=aS.y;float r=1.2+2.6*aR.y;p=uEye+vec3(cos(an)*r,mix(-5.,7.,z),sin(an)*r);on=smoothstep(3.,7.,a)*smoothstep(17.,11.,a)*smoothstep(0.,.12,z)*smoothstep(1.,.8,z);vV=5.*aR.x;}
 else if(k>5.5&&k<6.5){float t=uFr-aS.z,o=(1.-exp(-t*.14))/.14;p=vec3(aS.x+cos(aR.x)*aR.y*o,.02+.010*o*(1.+aR.z),aS.y+sin(aR.x)*aR.y*o);s*=1.+.55*o;on=smoothstep(0.,1.5,t)*exp(-max(t,0.)*.09)*step(t,60.)*step(a,.5);}
 else if(k>6.5){float z=fract(aS.z+uFr*.045),l=-.10+uTk.y*z*z,w=.10+.30*max(l,0.),an=floor(aS.y*.4775)*2.0944+(aR.z-.5)*1.1+l*2.6-uFr*.16;vV=aR.x;vec3 X=normalize(cross(uTdir,vec3(0.,0.,1.)+uTdir.yzx*.01)),Y=cross(uTdir,X);p=uTail+uTdir*l+(X*cos(an)+Y*sin(an))*w*(.25+.75*sqrt(aR.x));s=w*(.26+.42*aR.y*aR.y);on=uTk.x*smoothstep(0.,.06,z)*smoothstep(1.,.6,z)*smoothstep(.5,1.5,distance(p,uEye)/s)*smoothstep(.9,2.,distance(p,uEye));}
 else if(k>4.5){float t=aS.z,q=(1.-exp(-t*.022))/.022,g=max(a-t,0.);float r=.4+aR.x*q,y=.1+aR.y*q-.0055*t*t/(1.+.012*t);p=vec3(cos(aS.y)*r,max(y,hill(r)+.2)-.004*g,sin(aS.y)*r);s*=(1.+.16*g/(1.+.012*g))*(1.+.5*t*.03);on=smoothstep(0.,3.,a-t)*exp(-g*.022)*smoothstep(14.,30.,length(p-uEye)/s)*step(hill(r)-.5,y);}
 else{float t=max(a-aS.z,0.),q=(1.-exp(-t*.022))/.022;float r=.4+aR.x*q,y=.1+aR.y*q-.0055*t*t/(1.+.012*t);p=vec3(cos(aS.y)*r,max(y,hill(r)+s*.4),sin(aS.y)*r);on=smoothstep(0.,1.,a-aS.z);}
 float D=distance(p,uEye),px=.6*D*uPx;if(k>2.5&&k<3.5)s=min(s,D*.020);/* a clod close by stays a clod, never a blot on the lens */float z=max(s,px);on*=k<2.5||k>5.5&&k<6.5?smoothstep(.10,.35,D):k>4.5?1.:k>3.5?smoothstep(.9,1.6,D):smoothstep(1.3,1.4,D)*mix(1.,smoothstep(.005,.011,s/D),smoothstep(3.,8.,a));vec3 f=normalize(uEye-p),X=normalize(cross(vec3(0.,1.,0.),f)),Y=cross(f,X);
 float w=(k<2.5?uFr*.04:min(a,90.)*.35)*(aR.z-.4)*2.+aS.y*9.,c=cos(w),n=sin(w);vec2 q=mat2(c,n,-n,c)*(aQ*(k>.5&&k<1.5?vec2(1.,.07):k>1.5&&k<2.5?vec2(1.,.25+.6*abs(cos(w*1.3+uFr*.05))):vec2(1.)));
 p+=(X*q.x+Y*q.y)*z;vQ=aQ;vK=vec4(k,min(1.,s*s/(px*px)+.15*step(k,.5))*on,fract(aS.y*7.7),abs(sin(w*1.7+uFr*.06)));vW=p;gl_Position=on<.01?vec4(0.,0.,-9.,1.):uVP*vec4(p,1.);}`;
 const FSB=G_NOISE+G_CAM+`uniform vec3 uSun;in vec2 vQ;in vec4 vK;in vec3 vW;in float vV;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float r=length(vQ),a=vK.y;vec3 v=normalize(vW-uEye),c;float mu=max(dot(v,uSun),0.);
 if(vK.x<.5){a*=smoothstep(1.,.3,r);c=vec3(1.9,1.25,.62)*(.35+1.6*vK.w*vK.w)*(.6+.9*mu*mu);}
 else if(vK.x<1.5){a*=smoothstep(1.,.9,max(abs(vQ.x),abs(vQ.y)));c=vec3(1.25,.90,.42)*(.55+.6*vK.w);}
 else if(vK.x>4.5){float n=n2(vQ*1.7+vK.z*31.)*.6+n2(vQ*4.1+vK.z*17.)*.4;a*=smoothstep(1.,.15,r+.9*(n-.5))*(vK.x>6.5?.55:.34);vec3 N=normalize(vec3(vQ+.9*(n-.5),.6));float l=clamp(dot(mat3(uCamM)*N,uSun)*.6+.45,0.,1.);c=mix(vec3(.12,.075,.065),vec3(1.05,.55,.24),l*l)*(.9+.6*mu*mu);if(vK.x>6.5)c=mix(vec3(.30,.17,.095),vec3(1.75,1.02,.46),clamp(.75*vV*vV+.9*(n-.42)+.25*vQ.y,0.,1.));}
 else if(vK.x<2.5||vK.x>3.5&&vK.z>.72){float e=length(vec2(vQ.x*(1.+.25*vQ.x),vQ.y));a*=smoothstep(1.,.88,e);c=mix(vec3(1.05,.62,.66),vec3(1.10,.96,.88),step(.5,vK.z))*(.55+.7*vK.w+.4*mu);}
 else{// a clod: broken edges, flat breaks, crumbs; some carry a tuft of turf
  float e=0.;vec3 N=vec3(0.,0.,1.);float z=sqrt(max(1.-r*r,0.));for(int i=0;i<9;i++){float h=fract(sin(float(i)*12.9898+vK.z*78.233)*43758.5453),g=fract(sin(float(i)*39.3468+vK.z*11.135)*24634.6345),t=float(i)*2.39996+h*1.1,up=i<6?.10+.25*g:.55+.35*g;vec3 d=normalize(vec3(cos(t)*sqrt(1.-up*up),sin(t)*sqrt(1.-up*up),up));float q=dot(vec3(vQ,z),d)/(.60+.30*g);if(i<6)e=max(e,dot(vQ,normalize(d.xy))/(.62+.32*g));if(q>.0&&q>dot(vec3(vQ,z),N))N=d;}
  float n=n2(vQ*4.2+vK.z*31.)*.6+n2(vQ*11.+vK.z*17.)*.4;e+=.22*(n-.5);a*=smoothstep(1.,.93,e);N=normalize(N+vec3(n2(vQ*6.+5.)-.5,n2(vQ*6.+9.)-.5,0.)*.7);mat3 m=mat3(uCamM);float l=max(dot(m*N,uSun),0.);
  c=mix(vec3(.17,.105,.065),vec3(.42,.31,.21),smoothstep(.35,.75,n)*.7+.3*vK.z)*(vec3(2.0,1.6,1.15)*l+vec3(.34,.36,.40));float tf=step(.62,vK.z)*smoothstep(.10,.30,vQ.y+.35*(n2(vec2(vQ.x*9.,vK.z*7.))-.5));c=mix(c,mix(vec3(.05,.13,.03),vec3(.26,.44,.09),n)*(1.7*l+.6),tf);}
 if(a<.004)discard;oC=vec4(c*a,a);oV=vec4(velOf(vW,vV>0.?vec3(0.,vV*.45,0.)-(uEye-uPEye):vec3(0.)),length(vW-uEye),1.)*(vK.x>2.5?0.:a);}`;
 // the light inside the dust is kept even while the eye is torn through it (gain for each picture from the third on)
 const EVEN=[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],even=a=>{const x=clamp(a-3,0,13.999),i=Math.floor(x);return mix(EVEN[i],EVEN[i+1],x-i);};
 return{
  init(){if(this.pm)return;this.pm=new Prog('dust',FSM);this.pp=new Prog('dustput',FSP);this.pf=new Prog('dustfront',FSF);this.pb=new Prog('dustbits',FSB,VSB);
   const Q=rng(7705),s=[];const add=(n,k,sz)=>{for(let i=0;i<n;i++)s.push(.35+3.6*Math.sqrt(Q()),Q()*TAU,7596+92*Q(),sz*(.6+.8*Q()),.004+.010*Q(),Q(),Q(),k);};add(620,0,.0035);add(70,1,.030);add(60,2,.011);
   for(let i=0;i<520;i++){const u=Q(),b=Q();s.push(0,Q()*TAU,1.5*Q(),.010+.060*u*u*u*u+.014*u,.10+.75*b,.10+.62*Q()*(1.1-.5*b),Q(),3);}
   for(let i=0;i<260;i++){const u=Q();s.push(0,Q()*TAU,Q(),.006+.05*u*u*u,.035+.05*Q(),Math.sqrt(Q()),Q(),4);}
   for(let i=0;i<230;i++){const u=Q();s.push(0,Q()*TAU,1.2*Q(),.008+.014*u+.050*u*u*u*u,.05+.55*Q(),1.1+2.9*Q(),Q(),3);}   // torn up with her
   for(let i=0;i<46;i++){const an=Q()*TAU,b=Q(),vx=1.25+1.3*b,vy=.42+.62*Q()*(1.15-.5*b);s.push(0,an,0,.055+.055*Q(),vx,vy,Q(),3);for(let j=0;j<13;j++)s.push(0,an+(Q()-.5)*.012,2+j*2.6+Q(),.20+.16*Q(),vx,vy,Q(),5);}
   {const t=[];for(let i=0;i<340;i++)t.push(0,Q()*TAU,(i+Q())/340,.3,Q(),Q(),Q(),7);this.tail=new Mesh([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1],[2],null,t,[4,4]);}
   if(typeof TAKECAT!=='undefined')for(const q of TAKECAT.steps)for(let i=0;i<7;i++)s.push(q.p[0]+(Q()-.5)*.04,q.p[2]+(Q()-.5)*.04,q.f+Q()*1.5,(.020+.018*Q())*q.s,Q()*TAU,.004+.008*Q()*q.s,Q(),6);
   // clods (and their trails) thrown the way she flies go lower and faster than the others: thrown steeply they left the picture over its upper edge after one or two pictures
   for(let i=0;i<s.length;i+=8)if(s[i+7]===3||s[i+7]===5){let d=(s[i+1]+1.08)%TAU;if(d>PI)d-=TAU;const k=1-sstep(.45,.95,Math.abs(d));if(k<=0)continue;s[i+1]-=d*.45*k;s[i+4]=mix(s[i+4],1.9+.55*s[i+4],k);s[i+5]=mix(s[i+5],.12+.42*s[i+5],k);}
   this.bits=new Mesh([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1],[2],null,s,[4,4]);},
  // colours of the dust: pale earth in the light of sun and sky as the world has them
  hue(f){const L=TAKEOFF.light(f),Y=c=>.3*c[0]+.59*c[1]+.11*c[2],n=(c,a,y)=>{const q=c.map((v,i)=>mix(1,v/max(Y(c),1e-3),.35)*a[i]),k=y/max(Y(q),1e-3);return q.map(v=>v*k);};return{uDS:n(L.uSunC,[1.,.76,.46],1.32),uDA:n(L.uHor.map((v,i)=>v*.6+L.uSky[i]*.4),[1.,.74,.46],.36)};},
  // all numbers of a picture (uGone: from 7724 on the dust tears open and settles, by 7746 it is gone: she has left it behind)
  u(f){const a=f<BL?-1:f-BL,sp=sstep(7678,7703,f);
   return{uOff:1-sstep(7716,7751,f),uW:a<0?[7,.5,2.8,-1]:[wall(a),roll(a),top(a),a],
    uB:[sstep(7500,7530,f),sp,(f-7678)*.035+2.6*sp*sp,f-7500],uEven:even(a),uSoft:a<0?0:.30*sstep(0,6,a)+.12*sstep(5,12,a)+.26*sstep(13,18,a),/* light and shade while the ring stands before her; in the middle of it the light is even, else the picture flickers */uGone:sstep(17,37,a),uSky:.38*sstep(3,12,a)+.17*sstep(13,18,a),uA:a<0?[0,0,0,0]:[2.4*Math.log(1+a*.09),mix(.95,0,sstep(9,21,a)),.85*sstep(1.5,4,a)*(1-sstep(15,33,a)),f-7500],
    uSig:mix(9,4.5,sstep(10,50,a))*(a<0?1:mix(.09,1,sstep(1.5,9,a)**2.2))/* it thickens while it swells */,uGrow:a<0?[0,0]:[.45*(wall(a)-wall(a-1))/wall(a),0],uSpin:[sp,2.2*sp*sp+.012*max(0,f-7640),0]};},
  draw(f,cam,pc,U){if(cam.pos[1]>SPOTS||f>=7752){return;}this.init();const T=SCENES.T,u={...U,...this.u(f)},a=f-BL,n=a>7&&a<30?4:a>2&&a<30?3:2,w=max(2,Math.round(W/n)),h=max(2,Math.round(H/n));if(!this.rt)this.rt=new RT(w,h,3,{});else if(this.rt.w!==w||this.rt.h!==h)this.rt.alloc(w,h);
   T.rt.resolve();const dk=T.rt.tex[1],MH=EYEBACK.put(TAKEOFF.her(f),cam),q0=TAKEOFF.pos(f),q=EYEBACK.by(q0,TAKEOFF.her(f),cam)/* where she is drawn */;gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);
   this.hd=max(.1,V.len(V.sub(V.add(q,[0,.3,0]),cam.pos))-.15);this.rt.bind([0,0,0,0]);gl.depthMask(false);const bk=V.sub(TAKEOFF.pos(f-1),q0);fsq(this.pm,{...u,uTail:[0,1,2].map(i=>MH[12+i]+MH[8+i]*.95),uTdir:V.norm(a>0?bk:[0,-1,0]),uNoise:NOISE3,uDk:dk,uHd:this.hd,uHerP:V.add(q,[0,.35,0]),uOpen:.84*sstep(BL+.5,BL+3,f),...this.hue(f),uFwd:V.norm(V.sub(V.add(TAKEOFF.pos(f+3),[0,1.0,0]),cam.pos)),uTun:[mix(.05,1.9,Math.pow(clamp((a-7)/12.2,0,1),1.2)),.97*sstep(7,10,a)]});
   T.rt.bind();blendPre();gl.enable(gl.DEPTH_TEST);const v=V.sub(TAKEOFF.pos(f-1),q0),tk={uTail:[0,1,2].map(i=>MH[12+i]+MH[8+i]*.95),uTdir:V.norm(a>0?v:[0,-1,0]),uTk:[sstep(BL+1,BL+4,f)*(1-sstep(7726,7750,f)),clamp(this.hd*.5,.7,4.5)]};this.pb.use({...u,...tk,uPx:2/(cam.F*H)});this.bits.draw();
   gl.disable(gl.DEPTH_TEST);fsq(this.pp,{...u,uC:this.rt.tex[0],uV:this.rt.tex[1],uDk:dk});if(a>1&&f<7764){gl.enable(gl.DEPTH_TEST);this.pb.use({...u,...tk,uPx:2/(cam.F*H)});this.tail.draw();gl.disable(gl.DEPTH_TEST);}},
  // what is between her and the eye, only where she is
  front(f,cam,pc,U){if(!this.rt||f>=7752)return;gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.DST_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);fsq(this.pf,{...U,uC:this.rt.tex[2],uDk:SCENES.T.rt.tex[1],uHd:this.hd,uDim:(k=>[mix(1,.20,k),mix(1,.62,k)])(sstep(BL-1,BL+5,f))});}};})();
