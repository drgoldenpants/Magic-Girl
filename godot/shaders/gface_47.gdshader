// made by tools/convert.mjs from the painter "gface" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
uniform mat4 uHdM;
uniform vec4 uFc;
uniform mat4 uM;
uniform mat4 uPM;
uniform mat4 uVPo;
uniform mat4 uPVPo;
uniform float uUnder;
uniform float uHide;
uniform float uThin;
uniform float uShoe;
uniform sampler2D uAtl : filter_linear,repeat_disable;
uniform vec3 uAd[32];
uniform vec3 uAx[32];
uniform vec3 uAy[32];
uniform vec3 uAl[32];
uniform vec3 uAc;
uniform vec3 uF2;
uniform vec3 uF3;
uniform float uAr;
uniform sampler2D uPano : filter_linear_mipmap,repeat_disable;
uniform vec3 uPanoR;
uniform vec3 uSun;
uniform vec3 uSunC;
uniform vec3 uSky;
uniform vec3 uGnd;
uniform vec3 uHor;
uniform vec3 uL2;
uniform vec3 uL2C;
uniform vec3 uL3;
uniform vec3 uL3C;
uniform float uEnvI;
uniform mat4 uSM;
uniform sampler2D uShadow : filter_nearest,repeat_disable;
uniform float uShOn;
uniform vec3 uEyeO;
uniform float uVelK;
uniform float uMaxC;
uniform vec4 uPt[3];
uniform vec3 uPtC[3];
uniform float uShW;
uniform vec3 uSkinT;
uniform vec3 uFace;
uniform vec3 uEyeH;
uniform vec2 uGaze;
uniform float uClose;
uniform float uOb;
uniform float uArm;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec3 vSn;
varying float vTx;
varying vec3 vH;
varying vec3 vP;
varying vec3 vN;
varying vec3 vR;
varying vec3 vE;
varying vec3 vB;
varying vec3 vD;
varying vec4 vC;
varying vec4 vM;
varying vec4 vS;
varying vec4 vV;
varying vec3 vF;
float v_sm(float a,float b,float x){return smoothstep(a,b,x);}
const float v_MY=681.5;
float v_mW(){return mix(mix(13.5,20.,uFc.y),29.5,v_sm(0.,1.,uFc.x)*.75+.25*uFc.x);}
float v_mouthD(vec2 p){float w=v_mW(),x=p.x/w,o=uFc.x,sag=(1.-o*.85)*mix(1.2,5.,uFc.y);float y=p.y-v_MY-1.-sag*(min(x*x,1.6)-1.)+.6*o,h=y>0.?.05+3.4*o:.05+20.*o,a=y>0.?4.2:2.3,b=y>0.?2.:1.75;float X=abs(x)+1e-4,Yv=abs(y)/h+1e-4;float g=powabs_(X,a)+powabs_(Yv,b)-1.;vec2 q=vec2(a*powabs_(X,a-1.)/w,b*powabs_(Yv,b-1.)/h);return max(g/max(length(q),.02),(abs(x)-1.)*w); }
vec3 v_faceAt(vec3 q){float o=uFc.x,f=v_sm(-45.,-88.,q.z),j=v_sm(690.,660.,q.y)*f*o;q.y-=7.5*j;q.z+=2.5*j;float c=exp(-dot(vec2((abs(q.x)-46.)/20.,(q.y-703.)/15.),vec2((abs(q.x)-46.)/20.,(q.y-703.)/15.)))*f*(.35*uFc.y+.65*o);q+=c*vec3(sign(q.x)*1.6,1.6,-1.2);return q;}
vec3 v_faceMove(vec3 r){vec3 q=r*1000.;if(q.y<640.-20.||q.z>-40.)return r;vec3 k=v_faceAt(q);if(uFc.x>.001&&q.z<-80.&&abs(q.x)<34.&&q.y<700.){float d=v_mouthD(q.xy);k.z+=26.*v_sm(-1.5,-4.6,d)*v_sm(0.,.25,uFc.x);}return k*.001;}
const mat2 R2=mat2(vec2(.8,.6),vec2(-.6,.8));
float sat(float x){return clamp(x,0.,1.);}
vec2 panoUV(vec3 d){float az=atan(d.x,-d.z),el=asin(clamp(d.y,-1.,1.));return vec2(az/uPanoR.x*.5+.5,(el-uPanoR.y)/(uPanoR.z-uPanoR.y));}
vec3 pano(vec3 d,float lod){return textureLod(uPano,panoUV(d),lod).rgb;}
float shadowAt(vec4 FC_,vec3 p,vec3 n){if(uShOn<.5)return 1.;vec4 q=uSM*vec4(p+n*.006,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;float r=0.;vec2 px=1./vec2(textureSize(uShadow,0));
 float a=6.283*fract(52.98*fract(dot(FC_.xy,vec2(.0671,.00584))));mat2 m=mat2(vec2(cos(a),sin(a)),vec2(-sin(a),cos(a)));
 const vec2 k[8]=vec2[](vec2(-.33,-.94),vec2(.94,-.33),vec2(-.56,.21),vec2(.21,.56),vec2(.55,-.55),vec2(-.85,.6),vec2(.3,.1),vec2(-.1,-.35));for(int i=0;i<8;i++)r+=shade_(uShadow,vec3(s.xy+m*k[i]*px*1.7,s.z-.0012));return r*.125;}
vec3 ambient(vec3 n){float u=n.y*.5+.5;return mix(mix(uGnd,uHor,smoothstep(0.,.5,u)),uSky,smoothstep(.45,1.,u));}
float ggx(float nh,float a){float d=nh*nh*(a*a-1.)+1.;return a*a/(3.1416*d*d+1e-6);}
float celLevel(float x,float w){
 return .025+.52*smoothstep(.105-w,.105+w,x)+.33*smoothstep(.70-w,.70+w,x);
}
vec3 celLamp(vec3 c){
 c=max(c,vec3(0.));
 return mix(c,vec3(dot(c,vec3(.3,.55,.15))),.18);
}
vec3 celLight(vec3 pigment,vec3 n,vec3 sky,float sun,vec2 fill,float shade,float skin,float width){
 float w=clamp(width,.045,.23);
 float key=mix(sun,smoothstep(.24,.76,sun),.54);
 float face=celLevel(dot(n,uSun)+.21*skin,w);
 vec3 bounce=mix(max(sky,vec3(0.)),max(.52*uHor+.30*uSky+.18*uGnd,vec3(0.)),.23);
 
 vec3 tint=mix(vec3(.82,.95,1.18),vec3(1.13,.88,.83),skin);
 vec3 bounceTint=mix(tint,vec3(1.),.63*smoothstep(-.14,.06,n.y));
 vec3 light=celLamp(bounce)*bounceTint*clamp(shade,.12,1.);
 light+=.318*(celLamp(uSunC)*key*face+
              celLamp(uL2C)*fill.x*celLevel(dot(n,uL2)+.11*skin,w)+
              celLamp(uL3C)*fill.y*celLevel(dot(n,uL3)+.11*skin,w))*
              mix(.50,1.,clamp(shade,0.,1.));
 light=mix(light,vec3(dot(light,vec3(.32,.54,.14)))*vec3(1.03,.99,.93),.29*skin);
 return pigment*light;
}
vec3 celFromLight(vec3 lit,vec3 painted,float amount){
 const vec3 Y=vec3(.30,.60,.10);
 vec3 base=max(lit,vec3(0.));
 float key=dot(base,Y),level=dot(max(painted,vec3(0.)),Y);
 float relief=clamp((level+.002)/(key+.002),.53,1.64);
 return base*mix(1.,relief,amount);
}
vec3 celTurn(vec3 c,float nv,float strength){
 float k=(1.-smoothstep(.055,.23,abs(nv)))*strength;
 return mix(c,c*vec3(.29,.25,.40)+vec3(.003,.002,.005),k);
}
void outp(vec3 c,float fz,inout vec4 oC){vec2 v=(vS.xy/vS.w-vV.xy/vV.w)*.5*uVelK;oC=vec4(clamp(c,0.,uMaxC),1.);}
float sm(float a,float b,float x){return smoothstep(a,b,x);}
const float MY=681.5;
float mW(){return mix(mix(13.5,20.,uFc.y),29.5,sm(0.,1.,uFc.x)*.75+.25*uFc.x);}
float mouthD(vec2 p){float w=mW(),x=p.x/w,o=uFc.x,sag=(1.-o*.85)*mix(1.2,5.,uFc.y);float y=p.y-MY-1.-sag*(min(x*x,1.6)-1.)+.6*o,h=y>0.?.05+3.4*o:.05+20.*o,a=y>0.?4.2:2.3,b=y>0.?2.:1.75;float X=abs(x)+1e-4,Yv=abs(y)/h+1e-4;float g=powabs_(X,a)+powabs_(Yv,b)-1.;vec2 q=vec2(a*powabs_(X,a-1.)/w,b*powabs_(Yv,b-1.)/h);return max(g/max(length(q),.02),(abs(x)-1.)*w); }
float softSh(vec4 FC_,vec3 p,float rad){if(uShOn<.5)return 1.;vec4 q=uSM*vec4(p,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;float k=.5*length(vec3(uSM[0][0],uSM[1][0],uSM[2][0]))*rad,a=6.283*fract(52.98*fract(dot(FC_.xy,vec2(.0671,.00584)))),r=0.;for(int i=0;i<32;i++){float t=a+float(i)*2.39996,d=sqrt((float(i)+.5)/32.);r+=shade_(uShadow,vec3(s.xy+vec2(cos(t),sin(t))*d*k,s.z-.0012));}return r/32.;}
float seg(vec2 p,vec2 a,vec2 b,float ra,float rb){vec2 d=b-a;float h=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*h)-mix(ra,rb,h);}
float smi(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec2 bez(vec2 p,vec2 A,vec2 B,vec2 C){float bd=1e9,bt=0.;for(int i=0;i<=8;i++){float t=float(i)/8.;vec2 q=mix(mix(A,B,t),mix(B,C,t),t)-p;float d=dot(q,q);if(d<bd){bd=d;bt=t;}}
 for(int i=0;i<4;i++){vec2 q=mix(mix(A,B,bt),mix(B,C,bt),bt)-p,e=2.*mix(B-A,C-B,bt),f=2.*(A-2.*B+C);bt=clamp(bt-dot(q,e)/max(dot(e,e)+dot(q,f),1e-3),0.,1.);}return vec2(length(mix(mix(A,B,bt),mix(B,C,bt),bt)-p),bt);}
vec3 skin(vec4 FC_,vec3 alb,vec3 N,vec3 S,vec3 V,float ao,vec3 E_n,inout vec2 gVis){float s=softSh(FC_,vP+S*.012+uSun*.006,.024);s=mix(s,1.,.5);s=mix(1.,s,sm(.05,.45,dot(S,uSun))); vec3 sh=powabs_(vec3(s),vec3(.62,.95,1.08)),Nr=normalize(mix(N,S,.75)),Ng=normalize(mix(N,S,.5)),Nb=normalize(mix(N,S,.35)),a3=powabs_(vec3(max(ao,.02)),vec3(.70,1.,1.10)),c=alb*E_n*a3;float nv=clamp(dot(N,V),.03,1.);
 vec3 Ls[3]=vec3[3](uSun,uL2,uL3),Lc[3]=vec3[3](uSunC*sh,uL2C*gVis.x,uL3C*gVis.y);const vec3 W=vec3(.62,.52,.46);
 for(int i=0;i<3;i++){vec3 L=Ls[i],nl=vec3(dot(Nr,L),dot(Ng,L),dot(Nb,L)),w=clamp((nl+W)/(1.+W),0.,1.);w*=mix(vec3(1.),w,.30);c+=Lc[i]*.318*alb*w*mix(vec3(1.),a3,.5);
  vec3 H=normalize(L+V),M=normalize(mix(N,S,.4));float nh=sat(dot(M,H)),vh=sat(dot(V,H)),d=sat(dot(M,L))*(i==1?.3:1.),F=.028+.972*powabs_(1.-vh,5.);c+=Lc[i]*F*ggx(nh,.36)*.55*d*.25/max(.35,nv+d*.5);}
 vec3 en=pano(reflect(-V,N),4.5)*uEnvI;c+=en*sat(ao*ao)*sat(dot(E_n,vec3(.6)))*(.012+.20*powabs_(1.-nv,5.));c+=alb*E_n*powabs_(1.-nv,2.5)*.18*a3;c+=(E_n*.55+uL3C*.10*gVis.y)*powabs_(1.-nv,4.)*.55*vec3(1.,.96,.93); 
 
 {float l=dot(c,vec3(.3,.6,.1)),y=smoothstep(.72,.56,c.b/max(c.g,1e-5));vec3 n=vec3(1.,.600,.425);
  
  l*=1.+.38*uArm;n=mix(n,mix(vec3(1.,.41,.235),vec3(1.,.535,.405),smoothstep(.10,.55,l)),uArm);y=max(y,.92*uArm);
  c=mix(c,n*l/dot(n,vec3(.3,.6,.1)),.9*y);}
 
 
 vec3 painted=celLight(alb,S,E_n,s,gVis,ao,1.,.077);
 painted*=mix(vec3(1.),vec3(1.24,1.07,1.0),uArm);
 vec3 fin_=celFromLight(c,painted,.73-.17*uArm);if(uOb>0.){vec3 q=celLight(alb,uSun,E_n,1.,gVis,1.,1.,.077);const vec3 Y=vec3(.3,.6,.1);float a=dot(fin_,Y),b=.62*dot(q,Y);if(a<b)fin_+=uOb*q*.62*(1.-a/b);}
 return celTurn(fin_,dot(N,V),.41);}
float jaw(){return 7.5*uFc.x;}
float upT(vec3 p){vec2 e=p.xz-vec2(0.,-98.);float R=length(e/vec2(25.,27.5)),d=abs((R-1.)*24.)-2.;float an=atan(e.x,-e.y),lx=min(abs(p.x)/mW(),1.),lo=MY+mix(2.-(1.-uFc.x*.85)*mix(1.2,5.,uFc.y)*(1.-lx*lx)+3.4*uFc.x*sqrt(max(0.,1.-lx*lx*lx*lx)),-4.2,sm(.12,.9,uFc.x)); vec2 q=vec2(d,max(lo-p.y,p.y-(MY+9.)))+1.4;return length(max(q,0.))+min(max(q.x,q.y),0.)-1.4;}
float loT(vec3 p){p.y+=jaw();vec2 e=p.xz-vec2(0.,-97.);float R=length(e/vec2(23.,25.)),d=abs((R-1.)*21.)-2.;float an=atan(e.x,-e.y),hi=MY-31.+15.5*sm(.60,1.2,abs(an))+.5*cos(an*11.);vec2 q=vec2(d,max(p.y-hi,(MY-40.)-p.y))+1.4;return length(max(q,0.))+min(max(q.x,q.y),0.)-1.4;}
float tong(vec3 p){p.y+=jaw();vec3 q=p-vec3(0.,MY-21.5,-95.);q.y+=q.z*.10-.012*q.z*q.z*.35;q.y+=1.1*exp(-q.x*q.x/9.);vec3 r=vec3(20.5,12.5,30.);float a=length(q/r);return a*(a-1.)/max(length(q/(r*r)),1e-3);}
float inn(vec3 p,out int id){float a=upT(p),b=loT(p),c=tong(p);id=0;float d=a;if(b<d){d=b;id=1;}if(c<d){d=c;id=2;}return d;}
vec3 mouthCol(vec3 L,vec3 vh){vec3 rd=normalize(vh-uEyeH*1000.),C=vec3(0.,MY-9.-jaw()*.5,-88.),R=vec3(31.,21.+jaw()*.5,35.);vec3 o=vh-rd*46.;
 
 vec3 a=(o-C)/R,b=rd/R;float B=dot(a,b),A=dot(b,b),D=B*B-A*(dot(a,a)-1.),far=D>0.?(-B+sqrt(D))/A:60.;float t=20.;int id=3;for(int i=0;i<56;i++){float d=inn(o+rd*t,id);if(d<.025||t>far)break;t+=max(d*.75,.02);}
 vec3 c;vec3 p;if(t>=far){p=o+rd*far;float dp=sm(-128.,-78.,p.z);c=mix(vec3(.62,.115,.080),vec3(.20,.018,.016),dp);return c*L*.9;}
 p=o+rd*t;int k;vec2 e=vec2(.25,0.);vec3 n=normalize(vec3(inn(p+e.xyy,k)-inn(p-e.xyy,k),inn(p+e.yxy,k)-inn(p-e.yxy,k),inn(p+e.yyx,k)-inn(p-e.yyx,k)));
 float dp=sm(-126.,-84.,p.z),up=n.y*.5+.5,fr=sat(-n.z);inn(p,id);
 if(id<2){c=vec3(1.62,1.40,1.18)*mix(1.,.34,dp)*(.92+.08*fr)*(id==0?mix(.80,1.,sm(MY+4.,MY-2.,p.y)):.80);}
 else c=mix(vec3(.80,.27,.25),vec3(.86,.42,.40),up*fr)*mix(1.,.34,dp)*(.45+.55*up+.18*fr);return mix(vec3(.30,.055,.042),c,id<2?sm(.12,.36,uFc.x):1.)*L;}
uniform sampler2D uPts : filter_nearest;
uniform sampler2D uPose : filter_nearest;
uniform vec3 uPoseAt;
uniform int uPoseN;
vec3 octa_(float w){float q=floor(w*65535.+.5),h=floor(q/256.);vec2 e=vec2(h,q-h*256.)/127.5-1.;vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x<0.?-1.:1.,v.y<0.?-1.:1.);return normalize(v);}
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec4 pt_[7];for(int i=0;i<7;i++){int q_=VERTEX_ID*7+i;pt_[i]=texelFetch(uPts,ivec2(q_&4095,q_>>12),0);}vec3 aR=vec3(pt_[0].x,pt_[0].y,pt_[0].z);vec4 aC=vec4(pt_[0].w,pt_[1].x,pt_[1].y,pt_[1].z);vec4 aM=vec4(pt_[1].w,pt_[2].x,pt_[2].y,pt_[2].z);vec4 aSn=vec4(pt_[2].w,pt_[3].x,pt_[3].y,pt_[3].z);vec3 iE=vec3(pt_[3].w,pt_[4].x,pt_[4].y);vec3 iB=vec3(pt_[4].z,pt_[4].w,pt_[5].x);vec3 iD=vec3(pt_[5].y,pt_[5].z,pt_[5].w);vec2 iF=vec2(pt_[6].x,pt_[6].y);int a_=int(uPoseAt.x)*uPoseN+VERTEX_ID,b_=int(uPoseAt.y)*uPoseN+VERTEX_ID;vec4 A_=texelFetch(uPose,ivec2(a_&4095,a_>>12),0),B_=texelFetch(uPose,ivec2(b_&4095,b_>>12),0);vec3 aP=(mix(A_.xyz,B_.xyz,uPoseAt.z)*2.-1.)*2.00000+vec3(0.00000,0.00000,0.00000),aN=normalize(mix(octa_(A_.w),octa_(B_.w),uPoseAt.z)),aQ=aP;float aK=0.;
float gOff=.010;vec4 w=uM*vec4(aP,1.);if(uThin>0.){ float t=dot(vec3(abs(aR.x),aR.y,aR.z)-vec3(.108,.5,-.010),vec3(3.186,-3.525,.119));w.xyz-=mat3(uM)*aN*uThin*smoothstep(.05,.25,t)*(1.-smoothstep(1.05,1.22,t));}vP=w.xyz;vN=mat3(uM)*aN;vR=aR;vH=v_faceMove(aR)*1000.;vTx=aSn.w;{vec3 q=mat3(uHdM)*(aSn.xyz*2.-1.);vSn=mat3(uM)*normalize(mix(aN,q,smoothstep(.600,.640,aR.y)));}vC=aC;vM=aM;vec2 f;vec3 d;gOff=.020;vE=iE;vB=iB;d=iD;f=iF;vD=mat3(uM)*d;vF=vec3(f,aK);vS=VP_*w;vV=VP_*(uM*vec4(aQ,1.));POSITION=vS;
 
 if(uUnder>0.&&aM.x>.9&&aM.w<.2){vec4 q=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(w.xyz+normalize(vec3(VP_[0][3],VP_[1][3],VP_[2][3]))*uUnder,1.))));POSITION.z=q.z/q.w*vS.w;}
 
 if(uHide>0.&&(aM.w>.7||aM.w<.2&&aM.x>.9||aM.w>.1&&aM.w<.4&&aR.y<-.5)){float h=aM.w<.2?1.:mix(.5,1.,smoothstep(-.135,-.110,aR.y))*(1.-smoothstep(.50,.53,aR.y))*smoothstep(-.205,-.180,aR.z);vec4 q=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(w.xyz+normalize(vec3(VP_[0][3],VP_[1][3],VP_[2][3]))*(uHide*h+uShoe*(1.-smoothstep(-.135,-.110,aR.y))),1.))));POSITION.z=q.z/q.w*vS.w;}
}
uniform float uRich=1.13;
uniform float uDeep=.94;
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
bool ff_=(!FRONT_FACING);vec2 gVis=vec2(float(0));float gSo=0.;float gLs=0.;vec3 gWr=vec3(.22,.13,.10);vec3 gNg=vec3(0.);vec3 V=normalize(uEyeO-vP),N=normalize(vN);if(!ff_)N=-N;vec3 r=vR,q=r*1000.,S=normalize(vSn);{float b=sm(-.030,.012,r.z);gVis=vec2(mix(.45,vF.x,b),vF.y*b);}float front=step(r.z,-.045)*sm(.35,.55,dot(vec3(0.,0.,1.),vec3(1.))),px=max(length(fwidth(q))*.75,.05),ao=1.;
 vec3 alb=powabs_(vec3(.965,.883,.778),vec3(2.2))*vC.rgb,Ein=vE*uFace;{ vec3 am=ambient(S)*uFace;Ein=mix(Ein,am*clamp(dot(Ein,vec3(1.))/max(dot(am,vec3(1.)),1e-4),.70,1.1),.9);}float ear=vM.z;
 
 {vec2 b=vec2(abs(q.x)-57.,q.y-713.);b=vec2(b.x*.97+b.y*.24,b.y*.97-b.x*.24);alb*=mix(vec3(1.),vec3(1.,.80,.72),.75*uFc.w*front*exp(-dot(b/vec2(10.5,5.8),b/vec2(10.5,5.8))));{vec2 u=vec2((abs(q.x)-1.)/6.5,(q.y-706.3)/2.4);alb*=mix(vec3(1.),vec3(.94,.80,.73),.65*front*exp(-dot(u,u))); }vec2 n=vec2(q.x,q.y-713.);alb*=mix(vec3(1.),vec3(1.,.94,.91),front*exp(-dot(n/vec2(8.,6.5),n/vec2(8.,6.5))));alb*=mix(vec3(1.),vec3(1.,.90,.84),ear*.8);}
 
 {float ha=degrees(atan(abs(r.x),-(r.z+.036))),hl=ha<62.?mix(.826,.803,sm(15.,62.,ha)):ha<104.?mix(.803,.745,sm(62.,95.,ha)):mix(.745,.655,sm(104.,165.,ha)),sc=sm(-.002,.007,r.y-hl)*(1.-ear)*step(r.y+abs(r.x)*0.,2.);alb=mix(alb,vec3(0.043,0.0178,0.014)*.45,sc);ao*=1.-.42*sm(-.034,.0,r.y-hl)*sm(70.,50.,ha);}
 vec3 c;float cov=0.;vec3 ink=vec3(0.);bool done=false;
 vec3 L=vec3(0.);   
 if(front>.5){float md=mouthD(q.xy);
  
  
  vec2 freckle=vec2(abs(q.x)-47.,q.y-712.+sign(q.x)*1.2);
  float speck=min(length(freckle)-1.07,min(length(freckle-vec2(7.,2.4))-.87,length(freckle-vec2(4.,-3.))-.80));
  alb=mix(alb,vec3(.31,.087,.046),.74*(1.-sm(-px*.55,px*.55,speck))*(1.-sm(1.5,4.,px)));
  float nose=seg(q.xy,vec2(-1.6,705.3),vec2(2.8,706.6),.34,.71);
  alb=mix(alb,vec3(.42,.158,.084),.69*(1.-sm(-px*.55,px*.55,nose)));
  float line=0.;
  if(uFc.x<.999){float x=q.x/mW(),th=mix(.75,.50,x*x)*(1.-sm(.92,1.06,abs(x)));line=sm(th+px*.7,th-px*.7,abs(md))*mix(1.,.55,sm(.10,.45,uFc.x))*(1.-sm(.45,.80,uFc.x))*step(.02,th);}
  
  float in_=sm(3.5,.5,abs(q.x)-mW()),lip=sm(3.4,.4,md)*sm(-1.,.2,md)*in_;alb=mix(alb,alb*vec3(.98,.78,.72),lip*mix(.35,.55,uFc.x));if(uFc.x>.01){vec3 g=normalize(vec3(dFdx(md),dFdy(md),0.)+1e-6);}
  alb=mix(alb,vec3(.20,.062,.045),line);
  if(uFc.x>.01&&md<px){float sun=softSh(FC_,vP+uSun*.004,.010);L=Ein*.95+uSunC*.318*(.35+.40*sun)*sat(dot(S,uSun)*.6+.4)+uL2C*.318*gVis.x*sat(dot(S,uL2)*.6+.4)+uL3C*.318*gVis.y*sat(dot(S,uL3)*.6+.4);L=mix(L,vec3(1.12,1.,.86)*dot(L,vec3(.33)),.85); { vec3 a=dFdx(vH),b=dFdy(vH);int n=px>1.?6:px>.35?3:1;ink=vec3(0.);for(int i=0;i<n;i++){float t=float(i);vec2 j=n==1?vec2(0.):fract(vec2(.5+t*.7549,.5+t*.5698))-.5;ink+=min(mouthCol(L,vH+a*j.x*1.2+b*j.y*1.2),vec3(1.2));}ink/=float(n);}cov=sm(px,-px,md);}
  
  float sd=sign(q.x);vec2 e=vec2(abs(q.x)-41.5,q.y-732.5);const vec2 H_=vec2(15.00,18.00);
  if(max(abs(e.x),abs(e.y))<30.){
   #define ELL(p,h) ((dot((p)/(h),(p)/(h))-1.)/max(2.*length((p)/((h)*(h))),1e-3))
   float hl=mix(H_.y,-H_.y*.62,uClose);if(abs(hl)<.6)hl=hl<0.?-.6:.6;
   float white=ELL(e,H_);vec2 hv=vec2(H_.x,abs(hl));float lidD=e.y*sign(hl)>0.||hl<0.?0.:0.;
   
   float un;if(hl>0.)un=e.y<0.?white:ELL(e,hv);else un=max(white,-ELL(e,hv));if(hl<0.&&e.y>0.)un=max(un,e.y+.5);
   float eye=max(white+7.*sm(.55,.97,uClose),un) ,on=sm(px*.6,-px*.6,eye);
   
   float gx=uGaze.x*sd,gy=uGaze.y;vec2 ic=e-vec2(-1.0+gx*13.,-.8+gy*13.);float ir=ELL(ic,vec2(10.6,15.0));vec3 wh=vec3(.90,.885,.80);wh*=mix(1.,.80,sm(-3.,-13.,-abs(e.x)+4.))*mix(.70,1.,sm(.2,3.4,-un));
   vec3 iris=mix(vec3(.018,.009,.007),vec3(.052,.026,.020),sm(-6.,10.,ic.y));
   float amber=sm(.18,.85,-ic.y/15.0)*sm(-.35,-2.6,ir)*sm(-6.,-3.,ir);
   iris=mix(iris,vec3(.135,.058,.030),amber*.75);
   vec3 bc=mix(wh,iris,sm(px*.6,-px*.6,ir));
   vec2 hc=ic-vec2(3.8*sd,6.4);float hi=min(ELL(hc,vec2(3.1,3.9)),length(ic-vec2(-4.2*sd,-6.6))-1.35); float sun=softSh(FC_,vP+S*.006+uSun*.004,.010);vec3 Se=normalize(S+normalize(V)*.35);
   vec3 Le=Ein*.95+uSunC*.318*(.30+.70*sun)*sat((dot(Se,uSun)+.5)/1.5)+uL2C*.318*gVis.x*sat(dot(Se,uL2)*.7+.3)+uL3C*.318*gVis.y*sat(dot(Se,uL3)*.7+.3);
   vec3 ec=bc*Le;ec=mix(ec,vec3(1.,.974,.91)*max(Le,vec3(dot(Le,vec3(.33))+.034)),sm(px*.6,-px*.6,hi));
   if(on>0.){ink=mix(ink,ec,on);cov=max(cov,on);}
   
   alb*=mix(vec3(1.),vec3(.93,.82,.76),sm(3.2,0.,white)*(1.-on)*.55*(1.-uClose));
   
   vec2 en=e/vec2(H_.x,hl);float ph=atan(en.y,en.x),ld=abs(ELL(e,hv)+.35);if(en.y<0.&&(ph<-.30&&ph>-2.84))ld=99.;float T=1.8*sm(-.30,.55,ph)*sm(3.35,1.25,ph<-1.57?ph+6.2832:ph);ld-=T;if(T<.03)ld=99.;
   vec2 A=vec2(cos(.80)*H_.x,sin(.80)*hl),A2=vec2(cos(.42)*H_.x,sin(.42)*hl);vec2 up=vec2(1.,mix(1.,.25,uClose));float f1=min(seg(e,A+vec2(-.6,-.3),A+vec2(2.2,2.0)*up,1.25,.75),seg(e,A+vec2(2.2,2.0)*up,A+vec2(3.7,5.0)*up,.75,.06)),f2=seg(e,A2,A2+vec2(3.4,2.3)*up,.95,.06);
   float lk=smi(ld,smi(f1,f2,1.2),2.6),k=sm(px*.6,-px*.6,lk);ink=mix(ink,vec3(.017,.010,.009)*Le,k);cov=max(cov,k);
   
  }
  
  {vec2 b=vec2(abs(q.x)-41.5,q.y-732.5-3.*(uFc.z-1.));vec2 t=bez(b,vec2(-15.5,38.5),vec2(5.,48.),vec2(24.,28.5));float w=1.75*sm(0.,.16,t.y+.06)*(1.-.90*sm(.55,1.,t.y)),k=sm(px*.6,-px*.6,t.x-w);alb=mix(alb,vec3(.020,.011,.010),k*.96);}
 }
 c=skin(FC_,alb*uSkinT,N,S,V,ao,Ein,gVis);
 
 {float s2=shadowAt(FC_,vP+uSun*.013,uSun);c+=uSunC*s2*sat(-dot(N,uSun)*.8+.25)*ear*vec3(.15,.040,.022);}
 c=mix(c,ink,cov);outp(c,0.,oC);
ALBEDO=max(vec3(0.),mix(vec3(dot(oC.rgb,vec3(.23,.68,.09))),oC.rgb,uRich)*uDeep);
}
