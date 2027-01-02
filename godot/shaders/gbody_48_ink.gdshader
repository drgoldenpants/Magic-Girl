// made by tools/convert.mjs from the painter "gbody" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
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
uniform float uOb;
uniform vec3 uPackT;
uniform vec3 uSkinT;
uniform vec3 uFace;
uniform float uPxS;
uniform sampler2D uCanv : filter_linear_mipmap,repeat_enable;
uniform sampler2D uLeat : filter_linear_mipmap,repeat_enable;
uniform sampler2D uFold : filter_linear_mipmap,repeat_enable;
uniform vec2 uJx;
uniform float uUnd;
uniform float uFree;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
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
float n3(vec3 x){vec3 i=floor(x),f=x-i;f=f*f*(3.-2.*f);vec2 r=textureLod(uNz,(i.xy+vec2(37.,91.)*i.z+f.xy+.5)/256.,0.).rg;return mix(r.x,r.y,f.z);}
const mat2 R2=mat2(vec2(.8,.6),vec2(-.6,.8));
float sat(float x){return clamp(x,0.,1.);}
vec2 panoUV(vec3 d){float az=atan(d.x,-d.z),el=asin(clamp(d.y,-1.,1.));return vec2(az/uPanoR.x*.5+.5,(el-uPanoR.y)/(uPanoR.z-uPanoR.y));}
vec3 pano(vec3 d,float lod){return textureLod(uPano,panoUV(d),lod).rgb;}
float shadowAt(vec4 FC_,vec3 p,vec3 n){if(uShOn<.5)return 1.;vec4 q=uSM*vec4(p+n*.006,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;float r=0.;vec2 px=1./vec2(textureSize(uShadow,0));
 float a=6.283*fract(52.98*fract(dot(FC_.xy,vec2(.0671,.00584))));mat2 m=mat2(vec2(cos(a),sin(a)),vec2(-sin(a),cos(a)));
 const vec2 k[8]=vec2[](vec2(-.33,-.94),vec2(.94,-.33),vec2(-.56,.21),vec2(.21,.56),vec2(.55,-.55),vec2(-.85,.6),vec2(.3,.1),vec2(-.1,-.35));for(int i=0;i<8;i++)r+=shade_(uShadow,vec3(s.xy+m*k[i]*px*1.7,s.z-.0012));return r*.125;}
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
vec3 celPaper(){
 vec3 light=max(vec3(0.),.36*uSky+.44*uHor+.20*uGnd+.138*uSunC+.067*(uL2C+uL3C));
 float lum=dot(light,vec3(.30,.56,.14));
 float value=mix(lum,clamp(.86+.14*lum,.9,1.25),smoothstep(.25,.90,lum));
 return value*mix(vec3(1.),clamp(light/max(lum,.0001),.25,2.5),.31);
}
vec3 celSwatch(vec3 low,vec3 middle,vec3 high,float tone,float width){
 float w=clamp(width,.035,.145);
 vec3 base=mix(low,middle,smoothstep(.32-w,.32+w,tone));
 return mix(base,high,smoothstep(.60-w,.60+w,tone))*celPaper();
}
vec3 celTurn(vec3 c,float nv,float strength){
 float k=(1.-smoothstep(.055,.23,abs(nv)))*strength;
 return mix(c,c*vec3(.29,.25,.40)+vec3(.003,.002,.005),k);
}
vec3 bump(vec3 n,vec3 p,float s,float k){float e=.35;vec3 q=p*s;float a=n3(q);vec3 g=vec3(n3(q+vec3(e,float(0),float(0)))-a,n3(q+vec3(float(0),e,float(0)))-a,n3(q+vec3(float(0),float(0),e))-a)/e;return normalize(n-k*(g-n*dot(g,n)));}
void outp(vec3 c,float fz,inout vec4 oC){vec2 v=(vS.xy/vS.w-vV.xy/vV.w)*.5*uVelK;oC=vec4(clamp(c,0.,uMaxC),1.);}
float sunAt(vec4 FC_,vec3 p,vec3 n){if(uShW<=0.||uShOn<.5)return shadowAt(FC_,p,n);vec3 X=normalize(vec3(uSM[0][0],uSM[1][0],uSM[2][0])),Y=normalize(vec3(uSM[0][1],uSM[1][1],uSM[2][1]));float a=6.283*fract(52.98*fract(dot(FC_.xy,vec2(.0671,.00584)))),r=0.,nl=max(dot(n,uSun),.3);
 for(int i=0;i<40;i++){float t=a+float(i)*2.39996,d=sqrt((float(i)+.5)/40.)*uShW;vec3 o=X*(cos(t)*d)+Y*(sin(t)*d);o-=uSun*(dot(n,o)/nl);vec3 q=(uSM*vec4(p+n*.006+uSun*(.012+.25*d)+o,1.)).xyz*.5+.5;r+=any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.)))?1.:shade_(uShadow,vec3(q.xy,q.z-.0012));}r/=40.;return uShW<.02?mix(shadowAt(FC_,p,n),r,uShW*50.):r; }
vec3 surf(vec4 FC_,vec3 alb,vec3 N,vec3 V,float ro,float sp,float sheen,float tr,float sk,float metal,float ao,vec3 E_n,vec3 Bk,inout vec3 gNg,inout vec3 gWr,inout float gLs,inout float gSo,inout bool ff_){
 vec3 Ng=normalize(vN);if(!ff_)Ng=-Ng;if(dot(gNg,gNg)>.5)Ng=gNg;float s=mix(sunAt(FC_,vP+uSun*gSo,Ng),1.,gLs),nv=clamp(dot(N,V),.02,1.);vec3 F0=mix(vec3(sp),alb,metal),df=alb*(1.-metal);
 E_n=max(E_n+.75*dot(vD,N-Ng),E_n*.35);vec3 c=df*E_n*ao*mix(vec3(1.),powabs_(vec3(max(ao,.05)),vec3(-.14,.0,.03)),sk)+df*Bk*tr*.55;
 vec3 Ls[3]=vec3[3](uSun,uL2,uL3),Lc[3]=vec3[3](uSunC*s,uL2C*vF.x,uL3C*vF.y);float a=max(ro*ro,.02);
 for(int i=0;i<3;i++){vec3 L=Ls[i];float nl=dot(N,L),d=sat(nl);vec3 H=normalize(L+V);float nh=sat(dot(N,H)),vh=sat(dot(V,H));
  vec3 wa=gWr,w=mix(vec3(d),clamp((nl+wa)/(1.+wa),0.,1.),sk);float bk=sat(-nl);
  c+=Lc[i]*.318*(df*w+df*tr*bk*(.55+.45*powabs_(sat(dot(-L,V)),3.)));vec3 F=F0+(1.-F0)*powabs_(1.-vh,5.);float k=(ro+1.)*(ro+1.)*.125,g=1./((nv*(1.-k)+k)*(max(d,.001)*(1.-k)+k));c+=Lc[i]*F*ggx(nh,a)*g*d*.25*mix(1.,ao,.5);
  c+=Lc[i]*alb*sheen*powabs_(1.-nv,3.)*sat(nl*.7+.3)*.22;}
 vec3 R=reflect(-V,N);float oc=sat(ao*ao*1.1)*sat(dot(E_n,vec3(.6)));vec3 en=pano(R,2.+ro*5.)*uEnvI;c+=en*(F0+(max(vec3(1.-ro),F0)-F0)*powabs_(1.-nv,5.))*mix(oc,1.,.15)*mix(1.,1.6,metal);c+=alb*sheen*E_n*powabs_(1.-nv,3.)*.5;
 for(int i=0;i<3;i++)if(uPt[i].w>0.){vec3 d=uPt[i].xyz-vP;float q=dot(d,d),l=sqrt(q);d/=l;vec3 H=normalize(d+V);float nl=dot(N,d);c+=uPtC[i]/(q+uPt[i].w)*(df*(sat(nl*.8+.2)+tr*sat(-nl)*.5)*.318+ggx(sat(dot(N,H)),max(a,.05))*sat(nl)*.012*(1.+20.*metal))*mix(ao,1.,.3);}
 return c;}
float softSh(vec4 FC_,vec3 p,float rad){if(uShOn<.5)return 1.;vec4 q=uSM*vec4(p,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;float k=.5*length(vec3(uSM[0][0],uSM[1][0],uSM[2][0]))*rad,a=6.283*fract(52.98*fract(dot(FC_.xy,vec2(.0671,.00584)))),r=0.;for(int i=0;i<16;i++){float t=a+float(i)*2.39996,d=sqrt((float(i)+.5)/16.);r+=shade_(uShadow,vec3(s.xy+vec2(cos(t),sin(t))*d*k,s.z-.0010));}return r/16.;}
vec3 skin(vec4 FC_,vec3 alb,vec3 N,vec3 S,vec3 V,float ro,float ao,vec3 E_n){
 float s=softSh(FC_,vP+S*.0065+uSun*.002,.0055);vec3 sh=powabs_(vec3(s),vec3(.80,.96,1.02)),Nr=normalize(mix(N,S,.80)),Ng=normalize(mix(N,S,.54)),Nb=normalize(mix(N,S,.38));vec3 a3=powabs_(vec3(max(ao,.02)),vec3(.78,1.,1.08));vec3 c=alb*E_n*a3;float nv=clamp(dot(N,V),.03,1.);
 vec3 Ls[3]=vec3[3](uSun,uL2,uL3),Lc[3]=vec3[3](uSunC*sh,uL2C*vF.x,uL3C*vF.y);const vec3 W=vec3(.48,.38,.33);
 for(int i=0;i<3;i++){vec3 L=Ls[i],nl=vec3(dot(Nr,L),dot(Ng,L),dot(Nb,L)),w=clamp((nl+W)/(1.+W),0.,1.);w*=mix(vec3(1.),w,.45);c+=Lc[i]*.318*alb*w*mix(vec3(1.),a3,.55);
  vec3 H=normalize(L+V),M=normalize(mix(N,S,.25));float nh=sat(dot(M,H)),vh=sat(dot(V,H)),d=sat(dot(M,L)),F=.028+.972*powabs_(1.-vh,5.);c+=Lc[i]*F*(ggx(nh,ro*ro)*.60+ggx(nh,.34)*.45)*d*.25/max(.35,nv+d*.5)*mix(1.,ao,.7);}
 vec3 en=pano(reflect(-V,N),4.5)*uEnvI;float oc=sat(ao*ao)*sat(dot(E_n,vec3(.6)));c+=en*oc*(.022+.22*powabs_(1.-nv,5.));c+=alb*E_n*powabs_(1.-nv,2.5)*.16*a3;
 for(int i=0;i<3;i++)if(uPt[i].w>0.){vec3 d=uPt[i].xyz-vP;float q=dot(d,d);c+=uPtC[i]/(q+uPt[i].w)*alb*sat(dot(S,d/sqrt(q))*.7+.3)*.318*mix(ao,1.,.3);}
 return c;}
vec3 relief(vec3 N,float hx,float hy){vec3 a=dFdx(vP),b=dFdy(vP),p=cross(b,N),q=cross(N,a);float d=dot(a,p);vec3 g=sign(d)*(hx*p+hy*q)/max(abs(d),1e-14);return normalize(N-g/max(1.,length(g)*1.2));}
uniform sampler2D uPts : filter_nearest;
uniform sampler2D uPose : filter_nearest;
uniform vec3 uPoseAt;
uniform int uPoseN;
vec3 octa_(float w){float q=floor(w*65535.+.5),h=floor(q/256.);vec2 e=vec2(h,q-h*256.)/127.5-1.;vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x<0.?-1.:1.,v.y<0.?-1.:1.);return normalize(v);}
uniform float uAspI=1.7778;
uniform float uInk=.0024;
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec4 pt_[6];for(int i=0;i<6;i++){int q_=VERTEX_ID*6+i;pt_[i]=texelFetch(uPts,ivec2(q_&4095,q_>>12),0);}vec3 aR=vec3(pt_[0].x,pt_[0].y,pt_[0].z);vec4 aC=vec4(pt_[0].w,pt_[1].x,pt_[1].y,pt_[1].z);vec4 aM=vec4(pt_[1].w,pt_[2].x,pt_[2].y,pt_[2].z);vec3 iE=vec3(pt_[2].w,pt_[3].x,pt_[3].y);vec3 iB=vec3(pt_[3].z,pt_[3].w,pt_[4].x);vec3 iD=vec3(pt_[4].y,pt_[4].z,pt_[4].w);vec2 iF=vec2(pt_[5].x,pt_[5].y);int a_=int(uPoseAt.x)*uPoseN+VERTEX_ID,b_=int(uPoseAt.y)*uPoseN+VERTEX_ID;vec4 A_=texelFetch(uPose,ivec2(a_&4095,a_>>12),0),B_=texelFetch(uPose,ivec2(b_&4095,b_>>12),0);vec3 aP=(mix(A_.xyz,B_.xyz,uPoseAt.z)*2.-1.)*2.00000+vec3(0.00000,0.00000,0.00000),aN=normalize(mix(octa_(A_.w),octa_(B_.w),uPoseAt.z)),aQ=aP;float aK=0.;
float gOff=.010;vec4 w=uM*vec4(aP,1.);if(uThin>0.){ float t=dot(vec3(abs(aR.x),aR.y,aR.z)-vec3(.108,.5,-.010),vec3(3.186,-3.525,.119));w.xyz-=mat3(uM)*aN*uThin*smoothstep(.05,.25,t)*(1.-smoothstep(1.05,1.22,t));}vP=w.xyz;vN=mat3(uM)*aN;vR=aR;vC=aC;vM=aM;vec2 f;vec3 d;gOff=aR.y>.63&&aR.y<.80&&aR.z<-.06?.026:.010;vE=iE;vB=iB;d=iD;f=iF;vD=mat3(uM)*d;vF=vec3(f,aK);vS=VP_*w;vV=VP_*(uM*vec4(aQ,1.));POSITION=vS;
 
 if(uUnder>0.&&aM.x>.9&&aM.w<.2){vec4 q=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(w.xyz+normalize(vec3(VP_[0][3],VP_[1][3],VP_[2][3]))*uUnder,1.))));POSITION.z=q.z/q.w*vS.w;}
 
 if(uHide>0.&&(aM.w>.7||aM.w<.2&&aM.x>.9||aM.w>.1&&aM.w<.4&&aR.y<-.5)){float h=aM.w<.2?1.:mix(.5,1.,smoothstep(-.135,-.110,aR.y))*(1.-smoothstep(.50,.53,aR.y))*smoothstep(-.205,-.180,aR.z);vec4 q=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(w.xyz+normalize(vec3(VP_[0][3],VP_[1][3],VP_[2][3]))*(uHide*h+(aM.w>.7&&abs(aR.x)<.26?0.0700*smoothstep(-0.4650,-0.4250,aR.y)*(1.-smoothstep(.05,.10,aR.y)):0.)+uShoe*(1.-smoothstep(-.135,-.110,aR.y))),1.))));POSITION.z=q.z/q.w*vS.w;}
{vec2 n_=(VP_*vec4(vN,0.)).xy*vec2(uAspI,1.);n_/=max(length(n_),1e-5);POSITION.xy+=n_*vec2(1./uAspI,1.)*uInk*clamp(1.19-.068*POSITION.w,.83,1.14)*POSITION.w;POSITION.z*=.988;}
}
void fragment(){ALBEDO=vec3(.012,.008,.018);}
