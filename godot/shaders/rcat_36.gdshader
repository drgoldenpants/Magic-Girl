// made by tools/convert.mjs from the painter "rcat" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
uniform float uHT;
uniform float uPuff;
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
uniform vec3 uGz;
uniform float uBlink;
uniform float uPup;
uniform float uDimL;
uniform float uPxS;
uniform vec4 uCatFade;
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
vec3 celTurn(vec3 c,float nv,float strength){
 float k=(1.-smoothstep(.055,.23,abs(nv)))*strength;
 return mix(c,c*vec3(.29,.25,.40)+vec3(.003,.002,.005),k);
}
void outp(vec3 c,float fz,inout vec4 oC){vec2 v=(vS.xy/vS.w-vV.xy/vV.w)*.5*uVelK;oC=vec4(clamp(c,0.,uMaxC),1.);}
const vec3 coat=vec3(.017,.020,.0245);
vec3 catEye(vec2 q,float side,float px,vec3 light){
 vec2 g=q-vec2(uGz.x*.30-side*.19,uGz.y*.27);
 float pupil=length(g*vec2(1.,.73));
 float radius=.49+clamp(uPup,-.08,.17);
 vec3 iris=mix(vec3(.94,.86,.61),vec3(.59,.58,.53),smoothstep(.10,.45,q.y));
 iris=mix(iris,vec3(.002,.002,.003),1.-smoothstep(radius-px,radius+px,pupil));
 float lid=smoothstep(1.-uBlink*1.9-px,1.-uBlink*1.9+px,q.y+.12*q.x*q.x);
 float ink=max(lid,smoothstep(.79-px,.87+px,length(q)));
 vec3 c=mix(iris,vec3(.010,.010,.013),ink)*light;
 float glint=1.-smoothstep(.13-px,.15+px,length(g-vec2(-.17,.24)));
 return c+glint*(1.-ink)*(.23+light)*vec3(1.,.96,.86);
}
uniform sampler2D uPts : filter_nearest;
uniform sampler2D uPose : filter_nearest;
uniform vec3 uPoseAt;
uniform int uPoseN;
vec3 octa_(float w){float q=floor(w*65535.+.5),h=floor(q/256.);vec2 e=vec2(h,q-h*256.)/127.5-1.;vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x<0.?-1.:1.,v.y<0.?-1.:1.);return normalize(v);}
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec4 pt_[5];for(int i=0;i<5;i++){int q_=VERTEX_ID*5+i;pt_[i]=texelFetch(uPts,ivec2(q_&4095,q_>>12),0);}vec3 aR=vec3(pt_[0].x,pt_[0].y,pt_[0].z);vec4 aC=vec4(pt_[0].w,pt_[1].x,pt_[1].y,pt_[1].z);float aK=(pt_[1].w);vec3 iE=vec3(pt_[2].x,pt_[2].y,pt_[2].z);vec3 iB=vec3(pt_[2].w,pt_[3].x,pt_[3].y);vec3 iD=vec3(pt_[3].z,pt_[3].w,pt_[4].x);vec2 iF=vec2(pt_[4].y,pt_[4].z);int a_=int(uPoseAt.x)*uPoseN+VERTEX_ID,b_=int(uPoseAt.y)*uPoseN+VERTEX_ID;vec4 A_=texelFetch(uPose,ivec2(a_&4095,a_>>12),0),B_=texelFetch(uPose,ivec2(b_&4095,b_>>12),0);vec3 aP=(mix(A_.xyz,B_.xyz,uPoseAt.z)*2.-1.)*2.00000+vec3(0.00000,0.00000,0.00000),aN=normalize(mix(octa_(A_.w),octa_(B_.w),uPoseAt.z)),aQ=aP;vec4 aM=vec4(0.);
float gOff=.010;
  float fur=aC.x<.25?aC.y*(1.-max(0.,aC.z)):0.;
  float wind=sin(aP.z*81.-uHT*18.+aP.x*42.+sin(aP.y*45.));
  vec3 of=aN*fur*.0026*uPuff*(1.+.19*wind);
  vec4 w=uM*vec4(aP+of,1.);if(uThin>0.){ float t=dot(vec3(abs(aR.x),aR.y,aR.z)-vec3(.108,.5,-.010),vec3(3.186,-3.525,.119));w.xyz-=mat3(uM)*aN*uThin*smoothstep(.05,.25,t)*(1.-smoothstep(1.05,1.22,t));}vP=w.xyz;vN=mat3(uM)*aN;vR=aR;vC=aC;vM=aM;vec2 f;vec3 d;gOff=aR.y>.63&&aR.y<.80&&aR.z<-.06?.026:.010;vE=iE;vB=iB;d=iD;f=iF;vD=mat3(uM)*d;vF=vec3(f,aK);vS=VP_*w;vV=VP_*(uM*vec4(aQ+of,1.));POSITION=vS;
 
 if(uUnder>0.&&aM.x>.9&&aM.w<.2){vec4 q=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(w.xyz+normalize(vec3(VP_[0][3],VP_[1][3],VP_[2][3]))*uUnder,1.))));POSITION.z=q.z/q.w*vS.w;}
 
 if(uHide>0.&&(aM.w>.7||aM.w<.2&&aM.x>.9||aM.w>.1&&aM.w<.4&&aR.y<-.5)){float h=aM.w<.2?1.:mix(.5,1.,smoothstep(-.135,-.110,aR.y))*(1.-smoothstep(.50,.53,aR.y))*smoothstep(-.205,-.180,aR.z);vec4 q=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(w.xyz+normalize(vec3(VP_[0][3],VP_[1][3],VP_[2][3]))*(uHide*h+uShoe*(1.-smoothstep(-.135,-.110,aR.y))),1.))));POSITION.z=q.z/q.w*vS.w;}
}
uniform float uRich=1.13;
uniform float uDeep=.94;
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
for(int once_=0;once_<1;once_++){bool ff_=(!FRONT_FACING);float gSo=0.;float gLs=0.;vec3 gWr=vec3(.22,.13,.10);vec3 gNg=vec3(0.);
 float part=floor(vC.x*10.+.5);
 vec3 V=normalize(uEyeO-vP),N=normalize(vN);
 if(dot(N,V)<0.)N=-N;
 float px=max(.00035,uPxS*length(uEyeO-vP)),w=clamp(length(fwidth(N))*.38,.056,.22);
 if(part==3.){
  vec3 light=celLamp(vE*.75+uSunC*.12+uHor*.26)+.056;
  vec3 c=catEye((vC.yz-.5)*2.2,sign(vR.x),clamp(px/.017,.035,.25),light);
  outp(c*uCatFade.z*(1.-min(uDimL,1.)*.45),0.,oC);break;
 }
 if(part==8.&&px>.0023)discard;
 float sun=shadowAt(FC_,vP,N),nv=sat(dot(N,V));
 float ao=mix(.43,1.,sat(vC.w))*mix(1.,.29+.71*sat(vF.z),uCatFade.w);
 vec3 light=celLight(vec3(1.),N,vE,sun,clamp(vF.xy,0.,1.),ao,0.,w);
 for(int i=0;i<3;i++)if(uPt[i].w>0.){
  vec3 d=uPt[i].xyz-vP;float q=dot(d,d);
  light+=celLamp(uPtC[i])/(q+uPt[i].w)*.25*celLevel(dot(N,d*inversesqrt(max(q,.00001))),w);
 }
 float level=dot(light,vec3(.30,.55,.15));
 float wash=.68+.31*smoothstep(.09,.29,level)+.19*smoothstep(.68,.90,level);
 vec3 c=coat*wash*mix(.77,1.,ao);
 c*=mix(vec3(1.),clamp(light/max(.04,level),.58,1.45),.19);
 
 
 if(part==1.||part==2.){
  float inner=smoothstep(.32,.88,vC.z)*smoothstep(.116,.154,vR.y);
  c=mix(c,vec3(.040,.020,.031)*wash,inner*(1.-.6*min(uDimL,1.)));
 }else if(part==4.)c*=.40;
 else if(part==5.)c*=vec3(.63,.57,.73);
 else if(part==8.)c*=.46;
 float edge=1.-nv;
 float rim=(1.-smoothstep(.12,.31,nv))*smoothstep(.09,.38,dot(N,uL2));
 vec3 moon=vec3(.11,.15,.23)*powabs_(edge,2.9)*smoothstep(-.35,.85,dot(N,uL2))*ao;
 c+=mix(vec3(.006,.008,.012)*rim,moon,uCatFade.w);
 if(uDimL>1.5)c+=vec3(.013,.017,.028)*powabs_(edge,2.2)*ao;
 c=celTurn(c,nv,.58*(1.-rim));
 outp(c*uCatFade.x*uCatFade.y,0.,oC);
}
ALBEDO=max(vec3(0.),mix(vec3(dot(oC.rgb,vec3(.23,.68,.09))),oC.rgb,uRich)*uDeep);
}
