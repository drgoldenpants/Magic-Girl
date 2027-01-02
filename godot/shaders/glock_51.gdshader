// made by tools/convert.mjs from the painter "glock" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
uniform sampler2D uGd : filter_nearest,repeat_disable;
uniform sampler2D uGl : filter_nearest,repeat_disable;
uniform sampler2D uLk : filter_nearest,repeat_disable;
uniform mat4 uHd;
uniform float uHT;
uniform mat4 uM;
uniform mat4 uPM;
uniform mat4 uVPo;
uniform mat4 uPVPo;
uniform mat4 uHdP;
uniform mat4 uSM;
uniform sampler2D uShadow : filter_nearest,repeat_disable;
uniform float uShOn;
uniform vec3 uSunR;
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
uniform vec2 uJx;
uniform vec3 uEyeO;
uniform vec3 uHairA;
uniform vec3 uHairB;
uniform vec3 uHairC;
uniform float uVelK;
uniform float uMaxC;
uniform float uHairS;
uniform vec4 uPt[3];
uniform vec3 uPtC[3];
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform vec3 uPoseAt;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec3 vP;
varying vec3 vT;
varying vec3 vN;
varying vec3 vW;
varying vec3 vR;
varying vec4 vL;
varying vec4 vS;
varying vec4 vV;
varying vec4 vQ;
varying vec4 vU;
void v_bw(float s,out int i,out vec4 b,out vec4 d){float x=clamp(s,0.,.9999)*14.;i=int(x);float f=x-float(i),g=1.-f;b=vec4(g*g*g,3.*f*f*f-6.*f*f+4.,-3.*f*f*f+3.*f*f+3.*f+1.,f*f*f)/6.;d=vec4(-g*g,3.*f*f-4.*f,-3.*f*f+2.*f+1.,f*f)*.5;}
void v_row(sampler2D t,int y,int i,vec4 b,vec4 d,out vec3 p,out vec3 e){vec3 A=texelFetch(t,ivec2(int(max(i-1,0)),int(y)),0).xyz,B=texelFetch(t,ivec2(int(i),int(y)),0).xyz,C=texelFetch(t,ivec2(int(i+1),int(y)),0).xyz,D=texelFetch(t,ivec2(int(min(i+2,14)),int(y)),0).xyz;if(i==0)A=2.*B-C;if(i==13)D=2.*C-B;p=b.x*A+b.y*B+b.z*C+b.w*D;e=d.x*A+d.y*B+d.z*C+d.w*D;}
vec3 v_turn(vec3 v,vec3 a,vec3 b){vec3 w=cross(a,b);return v+cross(w,v)+cross(w,cross(w,v))/(1.+max(dot(a,b),-.6));}
vec2 v_sect(float a,vec3 k){float c=cos(a),s=sin(a),y=s>0.?powabs_(s,1.12):-.55*powabs_(-s,.85),e=c-k.x,g=c-k.y;return vec2(c,y*(1.-step(0.,s)*k.z*(.34*exp(-e*e/.022)+.22*exp(-g*g/.012))));}
void v_lockP(int g,float s,float a,float rho,out vec3 P,out vec3 T,out vec3 N,out vec3 Wd,out vec4 id){int i;vec4 b,d;s=min(s,.996);v_bw(s,i,b,d);vec3 q,e,t0,x0,w,dw,h,dh;v_row(uGd,int(uPoseAt.x)*87+g,i,b,d,q,e);{vec3 q2,e2;v_row(uGd,int(uPoseAt.y)*87+g,i,b,d,q2,e2);q=mix(q,q2,uPoseAt.z);e=mix(e,e2,uPoseAt.z);}v_row(uLk,3*g,i,b,d,t0,x0);v_row(uLk,3*g+1,i,b,d,w,dw);v_row(uLk,3*g+2,i,b,d,h,dh);
 id=vec4(texelFetch(uLk,ivec2(int(0),int(3*g)),0).w,texelFetch(uLk,ivec2(int(0),int(3*g+1)),0).w,texelFetch(uLk,ivec2(int(0),int(3*g+2)),0).w,length(texelFetch(uLk,ivec2(int(7),int(3*g+1)),0).xyz));
 mat3 H=mat3(uHd);vec3 ta=normalize(H*t0),tb=normalize(e);w=v_turn(H*w,ta,tb);h=v_turn(H*h,ta,tb);dw=v_turn(H*dw,ta,tb);dh=v_turn(H*dh,ta,tb);
 vec3 k=vec3(-.55+.75*fract(id.x*7.13),.30+.45*fract(id.x*3.77),id.y*smoothstep(.10,.45,s));vec2 c=v_sect(a,k),c1=v_sect(a+.07,k),c0=v_sect(a-.07,k);
 q+=(sin(vec3(id.x*40.+s*5.+uHT*21.,id.x*77.+s*4.+uHT*17.,id.x*13.+uHT*19.)))*.0010*s*s;
 P=q+(w*c.x+h*c.y)*rho;vec3 da=w*(c1.x-c0.x)+h*(c1.y-c0.y),ds=e+dw*c.x+dh*c.y,o=w*c.x/max(dot(w,w),1e-9)+h*c.y/max(dot(h,h),1e-9);N=normalize(cross(da,ds));if(dot(N,o)<0.)N=-N;N=normalize(N+normalize(P-(uHd*vec4(0.,.757,-.035,1.)).xyz)*(.40*(1.-smoothstep(.10,.50,s))));T=normalize(ds);Wd=normalize(w+1e-7);}
float v_sv(vec3 p){vec4 q=uSM*vec4((uM*vec4(p,1.)).xyz,1.);vec3 s=q.xyz*.5+.5;return shade_(uShadow,vec3(s.xy,s.z-.0008));}
float v_sunAt(vec3 p){return uShOn>.5?.45*v_sv(p+uSunR*.006)+.30*v_sv(p+uSunR*.018)+.25*v_sv(p+uSunR*.042):1.;}
vec4 v_lightAt(int g,float s){float x=clamp(s,0.,.9999)*14.;int i=int(x);return mix(texelFetch(uGl,ivec2(int(i),int(g)),0),texelFetch(uGl,ivec2(int(i+1),int(g)),0),x-float(i));}
const mat2 R2=mat2(vec2(.8,.6),vec2(-.6,.8));
void outH(vec3 c,float a,inout vec4 oC){vec2 v=(vS.xy/vS.w-vV.xy/vV.w)*.5*uVelK;oC=vec4(clamp(c,0.,uMaxC),1.);}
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
const vec3 GHAIR=vec3(0.043,0.0178,0.014);
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec2 aV=vec2(CUSTOM0.x,CUSTOM0.y);
vec3 p,t,n,w;vec4 id;int g=INSTANCE_ID;float fr=step(texelFetch(uLk,ivec2(int(0),int(3*g+2)),0).w,1.5);v_lockP(g,aV.x,aV.y,1.-(1.-fr)*.10*smoothstep(.55,1.,aV.x),p,t,n,w,id);mat3 m=mat3(uM);vec4 W=uM*vec4(p,1.);vP=W.xyz;vT=m*t;vN=m*n;vW=m*w;vR=m*(p-(uHd*vec4(0.,.757,-.035,1.)).xyz);vL=v_lightAt(g,aV.x);
 vQ=vec4(aV.x,v_sunAt(p+n*.002),id.x,cos(aV.y));vU=vec4(cos(aV.y)*id.w,aV.x,id.z,sin(aV.y));vS=VP_*W;vV=VP_*(uM*vec4((uHdP*vec4(p,1.)).xyz,1.));POSITION=vS;
}
uniform float uRich=1.13;
uniform float uDeep=.94;
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);

 vec3 V=normalize(uEyeO-vP),N=normalize(vN),radial=normalize(vR);
 if(dot(N,V)<0.)N=normalize(N-1.02*V*dot(N,V));
 float s=vU.y,r=vQ.z,edge=abs(vQ.w),width=clamp(fwidth(vQ.w),.025,.37);
 
 
 vec3 n=normalize(mix(N,radial,.79-.24*smoothstep(.52,.93,s)));
 float gap=(1.-smoothstep(-.55,.1,vU.w))*.16;
 float tone=.41+.20*dot(n,uSun)*vQ.y+.17*n.y+.08*(r-.5)-gap;
 float aa=clamp(length(fwidth(n))*.24,.053,.16);
 vec3 crown=celSwatch(vec3(.020,.016,.015),vec3(.037,.027,.023),vec3(.053,.034,.027),tone,aa);
 vec3 dye=GHAIR*(.92+.14*r);
 vec3 light=celLight(dye,n,vL.rgb,vQ.y,vec2(vL.w),1.-gap,0.,aa);
 vec3 c=mix(crown,min(light,crown*1.45),.12);
 
 float outline=1.-smoothstep(.04,.32,dot(N,V));
 float rim=outline*smoothstep(.22,.56,dot(n,uSun))*vQ.y;
 c+=vec3(.0055,.0036,.0021)*uSunC*rim;
 float line=smoothstep(.90-width*.4,.99+width*.4,edge)*smoothstep(.50,.84,s);
 c*=1.-.32*line*(1.-smoothstep(.21,.37,width));
 for(int i=0;i<3;i++)if(uPt[i].w>0.){
  vec3 d=uPt[i].xyz-vP;float q=dot(d,d);
  c+=uPtC[i]/(q+uPt[i].w)*dye*.18*celLevel(dot(n,d*inversesqrt(max(q,1e-6))),.11);
 }
 outH(celTurn(c,dot(N,V),.23*(1.-rim)),0.,oC);

ALBEDO=max(vec3(0.),mix(vec3(dot(oC.rgb,vec3(.23,.68,.09))),oC.rgb,uRich)*uDeep);
}
