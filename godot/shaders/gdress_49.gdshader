// made by tools/convert.mjs from the painter "gdress" of the browser game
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
uniform sampler2D uAtl : filter_nearest,repeat_disable;
uniform vec3 uAd[32];
uniform vec3 uAx[32];
uniform vec3 uAy[32];
uniform vec3 uAl[32];
uniform vec3 uAc;
uniform vec3 uF2;
uniform vec3 uF3;
uniform float uAr;
uniform sampler2D uPano : filter_linear,repeat_disable;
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
uniform vec3 uBlue;
uniform float uLined;
uniform float uLay;
uniform vec2 uJx;
uniform float uPxS;
uniform float uRace;
uniform float uStand;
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
float shadowAt(vec4 FC_,vec3 p,vec3 n){if(uShOn<.5)return 1.;vec4 q=uSM*vec4(p+n*.006,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;float r=0.;vec2 px=1./vec2(textureSize(uShadow,0));
 float a=6.283*fract(52.98*fract(dot(FC_.xy,vec2(.0671,.00584))));mat2 m=mat2(vec2(cos(a),sin(a)),vec2(-sin(a),cos(a)));
 const vec2 k[8]=vec2[](vec2(-.33,-.94),vec2(.94,-.33),vec2(-.56,.21),vec2(.21,.56),vec2(.55,-.55),vec2(-.85,.6),vec2(.3,.1),vec2(-.1,-.35));for(int i=0;i<8;i++)r+=shade_(uShadow,vec3(s.xy+m*k[i]*px*1.7,s.z-.0012));return r*.125;}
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
void outp(vec3 c,float fz,inout vec4 oC){vec2 v=(vS.xy/vS.w-vV.xy/vV.w)*.5*uVelK;oC=vec4(clamp(c,0.,uMaxC),1.);}
float sunAt(vec4 FC_,vec3 p,vec3 n){if(uShW<=0.||uShOn<.5)return shadowAt(FC_,p,n);vec3 X=normalize(vec3(uSM[0][0],uSM[1][0],uSM[2][0])),Y=normalize(vec3(uSM[0][1],uSM[1][1],uSM[2][1]));float a=6.283*fract(52.98*fract(dot(FC_.xy,vec2(.0671,.00584)))),r=0.,nl=max(dot(n,uSun),.3);
 for(int i=0;i<40;i++){float t=a+float(i)*2.39996,d=sqrt((float(i)+.5)/40.)*uShW;vec3 o=X*(cos(t)*d)+Y*(sin(t)*d);o-=uSun*(dot(n,o)/nl);vec3 q=(uSM*vec4(p+n*.006+uSun*(.012+.25*d)+o,1.)).xyz*.5+.5;r+=any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.)))?1.:shade_(uShadow,vec3(q.xy,q.z-.0012));}r/=40.;return uShW<.02?mix(shadowAt(FC_,p,n),r,uShW*50.):r; }
float folds(vec3 r,float w){float sl=smoothstep(.12,.15,abs(r.x))*smoothstep(.22,.28,r.y),sk=smoothstep(.285,.225,r.y),A=1.-smoothstep(.010,.026,w),B=1.-smoothstep(.004,.011,w),F=1.-smoothstep(.002,.006,w);vec2 d=r.xz/max(length(r.xz),.03);float m=.16*sin(uJx.y*5.3+r.y*17.+d.x*4.)*smoothstep(.24,-.05,r.y);
 float a=n3(vec3(d*4.6+m,r.y*2.6+3.)),b=n3(vec3(d*11.+m*2.,r.y*4.2+9.))-.5,c=n3(r*vec3(17.,5.5,17.)+vec3(0.,0.,abs(r.x)*22.)),e=n3(r*vec3(30.,30.,12.)+5.);
 return mix(mix(.0090*c*A+.0032*n3(r*vec3(44.,15.,44.))*B,(.0190*a*A+.0070*b*B)*smoothstep(.27,.17,r.y)+.0045*n3(vec3(d*21.,r.y*9.))*smoothstep(.10,.24,r.y)*F,sk),.0065*e*B,sl);}
vec3 relief(vec3 N,float hx,float hy){vec3 a=dFdx(vP),b=dFdy(vP),p=cross(b,N),q=cross(N,a);float d=dot(a,p);vec3 g=sign(d)*(hx*p+hy*q)/max(abs(d),1e-14);return normalize(N-g/max(1.,length(g)*1.35));}
vec2 fillAt(vec3 q){vec2 f=vec2(0.),w=vec2(1e-4);for(int i=0;i<32;i++){vec2 k=powabs_(max(vec2(0.),vec2(dot(uAd[i],uF2),dot(uAd[i],uF3))),vec2(22.));if(max(k.x,k.y)<.01)continue;vec2 uv=vec2(dot(q,uAx[i]),dot(q,uAy[i]))/uAr;float v=0.,z=.5-.5*dot(q,uAd[i])/uAr-.0035;if(max(abs(uv.x),abs(uv.y))>.95)v=1.;else for(int j=0;j<4;j++)v+=.25*shade_(uAtl,vec3((uv*.5+.5+(vec2(float(j&1),float(j>>1))-.5)*.0085+vec2(float(i&7),float(i>>3)))/vec2(8.,4.),z));w+=k;f+=k*v;}return f/w;}
uniform sampler2D uPts : filter_nearest;
uniform sampler2D uPose : filter_nearest;
uniform vec3 uPoseAt;
uniform int uPoseN;
vec3 octa_(float w){float q=floor(w*65535.+.5),h=floor(q/256.);vec2 e=vec2(h,q-h*256.)/127.5-1.;vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x<0.?-1.:1.,v.y<0.?-1.:1.);return normalize(v);}
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec4 pt_[5];for(int i=0;i<5;i++){int q_=VERTEX_ID*5+i;pt_[i]=texelFetch(uPts,ivec2(q_&4095,q_>>12),0);}vec3 aR=vec3(pt_[0].x,pt_[0].y,pt_[0].z);vec4 aC=vec4(pt_[0].w,pt_[1].x,pt_[1].y,pt_[1].z);float aK=(pt_[1].w);vec3 iE=vec3(pt_[2].x,pt_[2].y,pt_[2].z);vec3 iB=vec3(pt_[2].w,pt_[3].x,pt_[3].y);vec3 iD=vec3(pt_[3].z,pt_[3].w,pt_[4].x);vec2 iF=vec2(pt_[4].y,pt_[4].z);int a_=int(uPoseAt.x)*uPoseN+VERTEX_ID,b_=int(uPoseAt.y)*uPoseN+VERTEX_ID;vec4 A_=texelFetch(uPose,ivec2(a_&4095,a_>>12),0),B_=texelFetch(uPose,ivec2(b_&4095,b_>>12),0);vec3 aP=(mix(A_.xyz,B_.xyz,uPoseAt.z)*2.-1.)*2.00000+vec3(0.00000,0.00000,0.00000),aN=normalize(mix(octa_(A_.w),octa_(B_.w),uPoseAt.z)),aQ=aP;vec4 aM=vec4(0.);
float gOff=.010;vec4 w=uM*vec4(aP,1.);if(uThin>0.){ float t=dot(vec3(abs(aR.x),aR.y,aR.z)-vec3(.108,.5,-.010),vec3(3.186,-3.525,.119));w.xyz-=mat3(uM)*aN*uThin*smoothstep(.05,.25,t)*(1.-smoothstep(1.05,1.22,t));}vP=w.xyz;vN=mat3(uM)*aN;vR=aR;vC=aC;vM=aM;vec2 f;vec3 d;gOff=aR.y>.63&&aR.y<.80&&aR.z<-.06?.026:.010;vE=iE;vB=iB;d=iD;f=iF;vD=mat3(uM)*d;vF=vec3(f,aK);vS=VP_*w;vV=VP_*(uM*vec4(aQ,1.));POSITION=vS;
 
 if(uUnder>0.&&aM.x>.9&&aM.w<.2){vec4 q=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(w.xyz+normalize(vec3(VP_[0][3],VP_[1][3],VP_[2][3]))*uUnder,1.))));POSITION.z=q.z/q.w*vS.w;}
 
 if(uHide>0.&&(aM.w>.7||aM.w<.2&&aM.x>.9||aM.w>.1&&aM.w<.4&&aR.y<-.5)){float h=aM.w<.2?1.:mix(.5,1.,smoothstep(-.135,-.110,aR.y))*(1.-smoothstep(.50,.53,aR.y))*smoothstep(-.205,-.180,aR.z);vec4 q=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(w.xyz+normalize(vec3(VP_[0][3],VP_[1][3],VP_[2][3]))*(uHide*h+uShoe*(1.-smoothstep(-.135,-.110,aR.y))),1.))));POSITION.z=q.z/q.w*vS.w;}
}
uniform float uRich=1.13;
uniform float uDeep=.94;
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
bool ff_=(!FRONT_FACING);float gSo=0.;float gLs=0.;vec3 gWr=vec3(.22,.13,.10);vec3 gNg=vec3(0.);{vec3 a_=dFdx(vP),b_=dFdy(vP);if(length(a_)+length(b_)>uPxS*length(uEyeO-vP)*60.)discard;}vec3 V=normalize(uEyeO-vP),Ng=normalize(vN);float vd=dot(Ng,V);bool bf=!ff_;
 
 float in_=bf&&uStand>0.&&abs(vR.x)>.13&&vR.y>.24?uStand*smoothstep(1.,6.,min(vC.x,min(vC.y,vC.z))*60.):0.; 
 if(bf&&vd>-.30)bf=false;if(bf){Ng=-Ng;vd=-vd;}if(vd<.04)Ng=normalize(Ng+V*(.04-vd));
 vec3 N=Ng,r=vR,rx=dFdx(r),ry=dFdy(r);float fw=length(abs(rx)+abs(ry)),cv=vF.z,far=1.-smoothstep(.010,.026,fw);bool sv=abs(r.x)>.13&&r.y>.24;
 
 float h=folds(r,fw);
 N=relief(N,.32*(folds(r+rx,fw)-h),.32*(folds(r+ry,fw)-h));
 float aa=clamp(length(fwidth(N))*.25,.045,.145);
 vec3 ed=vC.xyz*60.;
 float edge=min(ed.x,min(ed.y,ed.z)),px=clamp(fwidth(edge)*.56,.42,12.);
 float hemLine=(1.-smoothstep(.95,.95+px,abs(edge-4.)))*(1.-smoothstep(2.,8.,px));
 vec3 alb=uBlue;
 if(bf&&!sv&&r.y<.235)alb*=uLined;
 vec2 fl=clamp(vF.xy,0.,1.);
 if(uStand>0.)fl=mix(fl,fillAt(transpose(mat3(uM))*(vP-uM[3].xyz)+normalize(transpose(mat3(uM))*Ng)*.012-uAc),uStand);
 vec3 sky=bf?vB:vE,inside=bf?vE:vB;
 float open=dot(sky,vec3(.3,.5,.2))/max(uJx.x,.001);
 float deep=smoothstep(.065,.23,cv),seam=smoothstep(.31,.68,cv);
 float ao=(1.-.40*deep)*(1.-.49*sat(vC.w))*mix(.68,1.,smoothstep(.1,.64,open));
 if(bf)ao*=.56;
 float direct=sunAt(FC_,vP,Ng),nv=sat(dot(N,V));
 float tone=.43+.17*N.y+.27*direct*sat(dot(N,uSun)*1.2+.12)
           +.10*smoothstep(.22,.80,open)-.36*(1.-ao)-.24*deep;
 if(bf)tone-=.21;
 vec3 c=celSwatch(vec3(.021,.031,.059),vec3(.041,.053,.103),vec3(.051,.065,.131),tone,aa);
 vec3 reflected=celLight(alb,N,sky,direct,fl,ao,0.,aa);
 
 c=mix(c,min(reflected,c*1.65),.16);
 c*=1.-.25*seam*far;
 c*=1.-.16*hemLine;
 float hem=1.-smoothstep(6.,48.,ed.x);
 vec3 through=alb*vec3(.85,1.,1.14)*(.022+.10*hem)*(bf?.34:1.);
 c+=through*(max(inside,vec3(0.))+.27*celLamp(uSunC)*sat(-dot(N,uSun))*shadowAt(FC_,vP+uSun*.034,Ng));
 float rim=(1.-smoothstep(.14,.28,nv))*smoothstep(.15,.45,dot(N,uSun))*direct;
 c=celTurn(c,nv,.54*(1.-rim));
 c+=rim*vec3(.006,.007,.011)*uSunC*(1.-.72*uRace);
 if(uLay>.5||(bf&&!sv&&uLined<1.&&r.y<.235))c*=.79;
 for(int i=0;i<3;i++)if(uPt[i].w>0.){
  vec3 l=uPt[i].xyz-vP;float z=dot(l,l),nl=dot(N,l*inversesqrt(max(z,1e-6)));
  c+=.29*celLamp(uPtC[i])/(z+uPt[i].w)*(alb*celLevel(nl,aa)+through*sat(-nl))*mix(ao,1.,.3);
 }
 c*=1.-uRace*(1.-smoothstep(.27,.31,r.y))*(.20+.34*smoothstep(.10,.27,r.y));
 c=mix(c,clamp(c,uBlue*vec3(.12,.15,.27),uBlue*vec3(.18,.22,.40)),in_);
 outp(c,0.,oC);

ALBEDO=max(vec3(0.),mix(vec3(dot(oC.rgb,vec3(.23,.68,.09))),oC.rgb,uRich)*uDeep);
}
