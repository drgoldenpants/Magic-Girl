// made by tools/convert.mjs from the painter "gstraw" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
uniform vec3 uEyeR;
uniform float uPxS;
uniform float uSeg;
uniform float uMinW;
uniform float uHT;
uniform float uWide;
uniform vec4 uBr;
uniform vec4 uBq;
uniform vec4 uBs;
uniform vec4 uGa[40];
uniform vec4 uGb[40];
uniform vec4 uGl;
uniform vec4 uDt[4];
uniform mat4 uM;
uniform mat4 uPM;
uniform mat4 uVPo;
uniform mat4 uPVPo;
uniform mat4 uSM;
uniform sampler2D uShadow : filter_nearest,repeat_disable;
uniform float uShOn;
uniform vec3 uSunR;
uniform float uSeatH[32];
uniform vec4 uSeatC;
uniform vec4 uSeatA;
uniform vec4 uSeatB;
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
uniform vec3 uStrawA;
uniform vec3 uStrawB;
uniform vec3 uStrawD;
uniform float uRace;
uniform float uVelK;
uniform float uMaxC;
uniform float uSoft;
uniform vec4 uPt[3];
uniform vec3 uPtC[3];
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec3 vP;
varying vec3 vT;
varying vec3 vO;
varying vec4 vS;
varying vec4 vV;
varying vec4 vQ;
varying vec4 vK;
varying float vG;
varying vec2 vDr;
varying vec2 vHem;
vec3 v_side(vec3 p,vec3 t){vec3 v=normalize(uEyeR-p);vec3 s=cross(t,v);float l=length(s);return l>1e-4?s/l:vec3(1.,0.,0.);}
float v_hs(float a,float b){return fract(sin(a*127.1+b*311.7)*43758.5453);}
float v_Rb(float t){return .040+.135*powabs_(t,.85)+.02*sin(3.1416*t);}
float v_gn(float x){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(v_hs(i,21.),v_hs(i+1.,21.),f);}
float v_lc1(float t){return t<=1.?t*t*(3.-t)*.5:1.+1.5*(t-1.);}
float v_lc2(float t){return t<=1.?4.*t*t*(t-.75):1.+3.*(t-1.);}
vec3 v_live_(vec4 aS,vec4 aU,vec3 p,float t,float id,inout int gJ,inout int gI,inout float gO,inout float gF){if(gI<0){float x=fract(mix(aS.x,aU.x,.6)/6.2831853)*20.-.5,i=floor(x),f=x-i,k=mix(.32,.06,uGl.z);f=smoothstep(.5-k-.18,.5+k+.18,f);gI=int(mod(i,20.));gJ=int(mod(i+1.,20.));gF=f;gO=smoothstep(.40,.95,aU.y);}
 
 
 float gather=.85*smoothstep(.5,.92,t)*(1.-step(.1,aU.w))*(1.-uGl.z);
 float own=.80+.42*mix(v_hs(id,31.),v_hs(aU.x,31.),gather);
 float late=mix(v_hs(id,32.),v_hs(aU.x,32.),gather)*mix(.95,.4,uGl.z);t=max(t,0.);own=mix(1.,own,smoothstep(.22,.60,t)); 
 vec4 a=mix(mix(uGa[gI+20],uGa[gJ+20],gF),mix(uGa[gI],uGa[gJ],gF),gO),b=mix(mix(uGb[gI+20],uGb[gJ+20],gF),mix(uGb[gI],uGb[gJ],gF),gO),g=mix(a,b,late)*own;
 p.xy*=mix(1.,uGl.x*(1.+.10*(mix(v_hs(id,33.),v_hs(aU.x,33.),gather)-.5)),smoothstep(.10,.55,t));if(p.z>.46)p.z=.46+(p.z-.46)*mix(1.,uGl.y,smoothstep(0.,.5,t));
 
 if(uGl.z>0.){float w=uGl.z*smoothstep(.22,.90,t)*.86*(1.-step(.1,aU.w)),m=(float(gI)+(gF>.5?1.5:.5))/20.*6.2831853,r=length(p.xy);p.xy=mix(p.xy,vec2(cos(m),sin(m))*r*mix(.78,1.04,v_hs(id,34.)),w*smoothstep(.2,.7,aU.y));}
 if(uGl.z>0.&&p.z>.46)p.z=.46+(p.z-.46)*(1.-uGl.z*smoothstep(.25,.9,t)*(.24*v_hs(float(gF>.5?gJ:gI),35.)+.05*v_hs(id,36.))); 
 if(aU.w>.1)p.z=min(p.z,1.10+.30*(p.z-1.10)); vec2 d=g.xy*v_lc1(t)+g.zw*v_lc2(t);p.z-=.6*dot(d,d)/max(p.z-.42,.12);p.xy+=d;
 for(int i=0;i<4;i++){vec2 e=p.xz-uDt[i].xy;float w=uDt[i].w,h=uDt[i].z*smoothstep(-.03,.05,p.y),k=exp(-dot(e,e)/(w*w));if(w>.06){float s=e.x/w,b=smoothstep(.64,.74,p.z)*exp(-e.y*e.y/(w*w*2.2));p.x+=h*1.7*s*exp(-.55*s*s)*b;p.y+=h*1.5*s*s*exp(-.8*s*s)*b;}p.y-=h*k;}
 return p;}
float v_collar_(float z){float u=clamp((z-0.384)/0.1160,0.,1.);return 0.0128+0.0308*(.35*u+.65*u*u*(3.-2.*u));}
vec3 v_path(vec4 aS,vec4 aU,float s,float id,inout float gA,inout int gJ,inout int gI,inout float gO,inout float gF){float q=aS.y,a=aS.x;if(aU.w>.5){return vec3(0.,0.,.430+.002*s);float z=.514-(.094+.040*aS.w)*s,u=(.514-z)/.12,r=(.0440+.0080*u*u)*(aS.z>.30?.92+.11*aU.y:.40+1.6*aS.z);a+=.20*(aU.z-.5)*s;return vec3(cos(a)*r,sin(a)*r,z);}
 float tw=6.28318/28.,tf=aU.w>.1?0.:min(1.,uBq.x*3.)*smoothstep(.45,.75,q),ti=floor((aU.x+.10*sin(aU.x*5.))/tw),tr=v_hs(ti,11.),L=aS.z*(1.+uBq.x*(.45*(aS.w-.5)+.38*(tr-.6)*tf))*mix(1.,.93+.07*q*q,max(uBs.y,0.)),t=s*L,t1=min(t,1.);float ck=smoothstep(.08,.62,t);float da=aU.x-a,sy=step(.1,aU.w);a+=da*ck*.26*uBs.z*smoothstep(.12,.45,q)+(.05*(v_hs(id,3.)-.5)*sin(t*5.+aS.w*20.)+.02*sin(t*4.+aU.x*9.)*smoothstep(.2,.7,q)+(v_hs(id,4.)-.5)*(.12+.10*tf)*t/(.3+q)+((ti+.5)*tw-aU.x+.5*tw*(v_hs(ti,12.)-.5))*tf*.55*smoothstep(.22,1.,t))*ck+sy*(aS.w-.5)*.7*t*t;
 
 
 float tuft=smoothstep(.55,1.,s)*(1.-sy);
 a=mix(a,aU.x+.046*(aS.w-.5),.71*tuft);
 gA=a;q=mix(q,aU.y,max(.76*tuft,ck*.22*uBs.z)*smoothstep(.12,.45,q));float r=q*v_Rb(t1)*(1.+.14*max(0.,t-1.))*mix(1.,uBr.y*(1.+uBq.w*t),smoothstep(.12,.40,t));r=min(r,q*(.0440+max(.05,(.1235*uBr.y*(1.+.42*uBq.w)-.0440)*3.4)*max(0.,t-.118))+.044*(1.-q)*step(t,.118));
 float lim=smoothstep(.135,.085,t);r=mix(r,min(r,mix(.0245,.0435,smoothstep(-.02,.112,t))*(.80+.2*q)),lim);vec3 p=vec3(cos(a)*r,sin(a)*r,.40+.02+.86*t*uBr.x);{float lq=(uBr.x-.1)/.9;p.z=.41+.86*(t*lq+.1*(1.-lq)*(1.-exp(-10.*t)));}
 p.xy*=1.+tf*smoothstep(.35,1.,t)*(.16*(v_hs(ti,13.)-.6)+.24*(1.-.78*tuft)*powabs_(v_hs(id,6.),7.));p.xy*=1.+sy*(.02+.13*aU.z*aU.z)*smoothstep(.14,.9,t);p.y*=mix(1.,uBs.x,smoothstep(.10,.45,t));float k=ck*t;p.y-=sy*.09*aS.w*t*t;p.x+=k*(.011*sin(uHT*31.+aU.x*3.+p.z*9.)+.006*(1.-.81*tuft)*sin(uHT*53.+id*.37+p.z*14.))*uBq.z;p.y+=k*(.012*sin(uHT*27.+aU.x*2.+1.+p.z*8.)+.006*(1.-.81*tuft)*sin(uHT*47.+id*.71+p.z*13.))*uBq.z;p.x+=(aS.w-.5)*.020*k*k;p.y+=(aU.z-.5)*.020*k*k-.018*k*k*(1.-q*.5)+uBq.y*k;p=v_live_(aS,aU,p,t,id,gJ,gI,gO,gF);if(p.z<.505)p.xy*=min(1.,.86*v_collar_(p.z)/max(length(p.xy),1e-4));
 float zr=p.z-.46;if(zr>0.){float cy=cos(uBr.z),sy=sin(uBr.z),cp=cos(uBr.w),sp=sin(uBr.w);vec3 o=vec3(p.xy,zr);o=vec3(o.x*cy+o.z*sy,o.y,o.z*cy-o.x*sy);o=vec3(o.x,o.y*cp+o.z*sp,o.z*cp-o.y*sp);p=mix(p,vec3(o.xy,o.z+.46),smoothstep(0.,.12,zr));}return p;}
void v_straw(vec4 aS,vec4 aU,out vec3 P,out vec3 T,out float s,out float sd,out float id,inout float gA,inout int gJ,inout int gI,inout float gO,inout float gF,inout int vid_,inout int iid_){s=float(vid_>>1)/uSeg;sd=float(vid_&1)*2.-1.;id=float(iid_);P=v_path(aS,aU,s,id,gA,gJ,gI,gO,gF);T=normalize(v_path(aS,aU,min(s+.03,1.03),id,gA,gJ,gI,gO,gF)-v_path(aS,aU,s-.03,id,gA,gJ,gI,gO,gF));}
float v_sv(vec3 p){vec4 q=uSM*vec4((uM*vec4(p,1.)).xyz,1.);vec3 s=q.xyz*.5+.5;return shade_(uShadow,vec3(s.xy,s.z-.0008));}
float v_hemAt(vec3 p){float f=(atan(p.y-uSeatC.y,p.x-uSeatC.x)/6.28318+.5)*32.-.5;int i=int(floor(f));float a=uSeatH[(i+32)&31],b=uSeatH[(i+33)&31];return min(a,b)<.1?max(a,b):mix(a,b,f-floor(f));}
float n2(vec2 x){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}
const mat2 R2=mat2(vec2(.8,.6),vec2(-.6,.8));
float sat(float x){return clamp(x,0.,1.);}
vec3 ambient(vec3 n){float u=n.y*.5+.5;return mix(mix(uGnd,uHor,smoothstep(0.,.5,u)),uSky,smoothstep(.45,1.,u));}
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
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec4 aS=vec4(MODEL_MATRIX[0][0],MODEL_MATRIX[1][0],MODEL_MATRIX[2][0],MODEL_MATRIX[3][0]);vec4 aU=vec4(MODEL_MATRIX[0][1],MODEL_MATRIX[1][1],MODEL_MATRIX[2][1],MODEL_MATRIX[3][1]);
int iid_=INSTANCE_ID;int vid_=VERTEX_ID;float gF=0.;float gO=0.;int gI=-1;int gJ=0;float gA=0.;vec3 p,t;float s,sd,id;v_straw(aS,aU,p,t,s,sd,id,gA,gJ,gI,gO,gF,vid_,iid_);vHem=vec2(9.,0.);if(uSeatC.w>0.&&aU.w<.5){float h=v_hemAt(p);if(h>.1){vec2 od=normalize(p.xy-uSeatC.xy+1e-5);float d=p.z-h,k=v_hs(id,51.);
 
 float un=uSeatC.w*(1.-smoothstep(-.004,.060,d))*smoothstep(.26,.31,p.z);vec4 su=mix(uSeatA,uSeatB,clamp((p.z-.56)/.24,-.2,1.3));vec2 sr=max(su.zw,vec2(.045))*mix(.52,1.,smoothstep(.45,.55,p.z)) ,sd_=p.xy-su.xy;float se=length(sd_/sr);sd_*=mix(1.,min(.985,.965/max(se,1e-3)),un);p.xy=su.xy+sd_;
 if(k<.0028&&aS.y>.85&&od.y>-.2){float g=(.25+.75*v_hs(id,52.))*uSeatC.w,e=max(0.,d+.012);p.xy+=od*g*.42*e*exp(-e*4.5);t=normalize(t+vec3(od*g*.32*step(0.,d),0.));}
 vHem=vec2(d,uSeatC.w*smoothstep(.55,.95,aS.y+.35*step(d,0.)));}}v_path(aS,aU,s,id,gA,gJ,gI,gO,gF);vG=aU.w>.1?.8:.13+.49*aU.z+.38*v_gn(gA*16.+40.)-.17*smoothstep(.024,.093,abs(aS.x-aU.x));float d=length(uEyeR-p),w=max(aU.w>.5?mix(.0040,.0054,v_hs(id,5.)):mix(.0036,.0060,v_hs(id,5.))*(1.-.30*s*s)*uWide*(aS.y<.5?1.7:1.)*(aU.w>.1?.6:1.),uMinW*d*uPxS)*(aU.w>.5?.5:.5*(1.-.96*smoothstep(.69,1.,s)));vec3 q=p+v_side(p,t)*w*sd;vec4 W=uM*vec4(q,1.);vP=W.xyz;vT=mat3(uM)*t;float r=length(p.xy);float lu=aU.w>.1?0.:clamp((aS.x-aU.x)*11.,-1.,1.)*smoothstep(.08,.45,s)*smoothstep(.45,.75,aS.y);vec2 od=normalize(p.xy+1e-5);vO=mat3(uM)*vec3(od*cos(lu)+vec2(-od.y,od.x)*sin(lu),0.);float T=1.;if(uShOn>.5)T=.5*v_sv(p+uSunR*.007)+.3*v_sv(p+uSunR*.020)+.2*v_sv(p+uSunR*.045);
 vQ=vec4(s,T,v_hs(id,7.),aU.w>.5?aS.z:mix(aS.y,aU.y,.22*s)-.12*lu*lu);vK=vec4(sd,aU.z,aU.w,s*aS.z);vS=VP_*W;{vec4 e=VP_*(W+vec4(vT*.02,0.));vDr=(e.xy/e.w-vS.xy/vS.w)*vec2(1.7778,1.);}vV=VP_*(uM*vec4(q,1.));POSITION=vS;
}
uniform float uRich=1.13;
uniform float uDeep=.94;
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
vec4 gQ=vQ,gK=vK;float gG=vG;
 
 if(uJx.x>0.){gQ=clamp(vQ,vec4(0.,0.,0.,-.2),vec4(1.,1.,1.,1.5));gK=clamp(vK,vec4(-1.,0.,0.,0.),vec4(1.,1.,1.,2.));gG=clamp(vG,0.,1.);}
 vec3 V=normalize(uEyeO-vP),T=normalize(vT),O=normalize(vO);float s=gQ.x,rn=gQ.z,q=gQ.w,tt=gK.w;vec3 S=normalize(cross(T,V)),N0=normalize(cross(S,T));if(dot(N0,V)<0.)N0=-N0;float ex=gK.x*gK.x,end=abs(dot(T,V)),hy=uJx.x>0.?min(uBs.y,.34):uBs.y,hw=smoothstep(.15,.9,hy),ho=max(hy,0.),fu=max(-uBs.y,0.);vec3 N=normalize(N0*sqrt(max(0.,1.-.9*ex))+S*gK.x*.95);
 vec3 alb=mix(uStrawA,uStrawB,smoothstep(.15,.95,rn*.55+.25*gK.y+.30*gG-.06));alb*=.86+.28*n2(vec2(rn*91.,tt*6.));alb=mix(alb,uStrawD,0.*(1.-gK.z));if(gK.z>.5)alb*=vec3(.74,.68,.66);alb=mix(alb,alb*vec3(1.10,1.02,.88),smoothstep(.7,1.,s));alb*=mix(vec3(1.),mix(vec3(.12,.075,.05),vec3(1.16),smoothstep(.38,.55,.74*gG+.26*fract(rn*7.31))),(.25+.75*smoothstep(.12,.55,tt))*min(1.,uBs.w*(1.-gK.z)*1.15)*smoothstep(.97,.92,q));alb*=1.-.45*ex*ex;alb*=vec3(1.)+(fract(rn*97.7)-.5)*vec3(.10,.16,.26);float lone=step(.90,fract(rn*5.77))*smoothstep(.45,.7,s),tip=smoothstep(.72,.97,s)*mix(1.,.75*(1.-smoothstep(.40,.80,end)),ho),deep=(1.-smoothstep(.34,.92,q))*(1.-.85*tip)*(1.-.9*fu);alb=mix(alb,uStrawD*vec3(.75,.62,.60),deep*(1.-gK.z)*(1.-lone)*mix(.22,.92,hw));
 float ao=mix(mix(.62,.10,smoothstep(.2,.9,hy)),1.,smoothstep(.74,1.,q+.05*(rn-.5)));ao=max(ao,.72*tip);ao=max(ao,.8*lone);ao=mix(ao,max(ao,.85),fu*smoothstep(.15,.6,s));ao*=.90+.10*smoothstep(.10,.24,tt);if(gK.z>.5)ao=(.12+.88*smoothstep(.15,.42,gQ.w))*(.45+.55*smoothstep(0.,.30,s));ao*=mix(mix(.62,.22,max(hw,gK.z)),1.,smoothstep(-.45,.10,dot(O,V)+.25*(1.-gK.z)));ao*=mix(1.,mix(.80,.34,hw),smoothstep(.72,.97,end)*(1.-smoothstep(.80,.93,q)*.8)*(1.-.85*fu));float thr=1.;if(uJx.x>0.){float o=smoothstep(.80,.98,q)*(1.-gK.z),n=fract(rn*53.7);alb*=mix(1.,mix(.66,1.42,n*n*(3.-2.*n)),smoothstep(.10,.35,tt)*(.45+.55*o));ao*=1.-.35*(1.-smoothstep(.0,.55,n))*o;thr=1.+1.5*o;}   
 
 if(uJx.x>0.){float cut=smoothstep(.55,.95,s)*smoothstep(.45,.90,end)*(1.-gK.z),nn=fract(rn*31.3),g=.42+.58*smoothstep(.10,.75,q);ao=mix(ao,max(ao*.9,(.16+.74*nn*nn)*g*(.26+.74*smoothstep(.30,.66,gG))),cut);alb=mix(alb,mix(uStrawA,uStrawB,nn)*(.50+.95*nn)*(1.-.45*ex),.8*cut);
  vec3 gold=vec3(1.,.54,.22);alb=mix(alb,gold*dot(alb,vec3(.3,.6,.1))/dot(gold,vec3(.3,.6,.1)),.55*(1.-gK.z));
   if(uRace>0.){float w=uRace*(1.-gK.z);ao=mix(ao,max(ao,.40+.22*rn),w);float a_=dot(alb,vec3(.3,.6,.1)),b_=dot(uStrawA,vec3(.3,.6,.1))*(.62+.3*rn);alb*=mix(1.,max(1.,min(b_/max(a_,1e-4),5.)),w);}}
 if(uGl.z>0.){ float w=uGl.z*(1.-gK.z),a_=dot(alb,vec3(.3,.6,.1)),b_=dot(uStrawA,vec3(.3,.6,.1))*(.50+.25*rn);ao=mix(ao,max(ao,.52+.14*rn),w);alb*=mix(1.,max(1.,min(b_/max(a_,1e-4),5.)),w);alb*=mix(vec3(1.),vec3(.36,.30,.25),uGl.z);}
 vec3 Na=normalize(mix(O,N,.55));vec3 am=ambient(normalize(Na+vec3(0.,.1,0.)));vec3 c=alb*am*ao;
 vec3 Ls[3]=vec3[3](uSun,uL2,uL3),Lc[3]=vec3[3](uSunC*mix(.38,1.,gQ.y),uL2C*sat(.35+.65*dot(O,uL2)),uL3C*sat(.35+.65*dot(O,uL3)));for(int i=0;i<3;i++){float tl=dot(T,Ls[i]),st=sqrt(max(0.,1.-tl*tl)),nl=dot(Na,Ls[i]);vec3 H=normalize(Ls[i]+V);float th=dot(T,H),sp=powabs_(sqrt(max(0.,1.-th*th)),38.);
  c+=Lc[i]*ao*(alb*.318*(st*.35+.75*sat(nl*.8+.2))+thr*alb*(.22+.40*ex*smoothstep(.8,1.,q))*powabs_(sat(dot(-Ls[i],V)),3.)*st+vec3(1.,.92,.78)*(.030+.045*uGl.z)*sp*sat(nl+.3));}
 for(int i=0;i<3;i++)if(uPt[i].w>0.){vec3 d=uPt[i].xyz-vP;float k=dot(d,d);c+=uPtC[i]/(k+uPt[i].w)*alb*.16*ao;}
 if(uJx.x>0.&&c.r>10.)discard;   
 
 if(uJx.x>0.&&gK.z<.5){vec3 own=vec3(1.,.55,.25);c=mix(c,own*dot(c,vec3(.3,.6,.1))/dot(own,vec3(.3,.6,.1)),.70);}
 
 vec3 ochre=mix(uStrawA,uStrawB,.15+.62*smoothstep(.28,.72,gG));
 float damp=clamp(dot(alb,vec3(.3,.6,.1))/max(dot(ochre,vec3(.3,.6,.1)),.01),.22,1.3);
 vec3 paint=celLight(ochre,Na,am,gQ.y,vec2(.8),ao,0.,.15);
 c=celFromLight(c,paint*(.65+.35*damp),.40*(1.-gK.z));
 
 
 float strandTone=.37+.35*gG+.17*ao+.10*dot(O,uSun)-.095*(1.-gQ.y);
 
 
 float tips=smoothstep(.65+.21*gG,.995,s)*smoothstep(.29,.90,end);
 float beneath=1.-smoothstep(.68,.96,q);
 strandTone-=tips*(.105+.12*beneath)+.085*(1.-smoothstep(.25,.48,gG));
 vec3 bundle=celSwatch(vec3(.158,.089,.043),vec3(.366,.176,.082),vec3(.680,.295,.128),strandTone,.102);
 bundle*=mix(.75,1.04,smoothstep(.09,.73,gG))*(1.-tips*(.12+.21*beneath));
 c=mix(c,bundle*mix(vec3(1.),vec3(.36,.30,.25),uGl.z),(.81-.36*uGl.z)*(1.-gK.z));
 {float d=vHem.x;c*=mix(vec3(1.),vec3(.12,.09,.09)+vec3(.88,.91,.91)*(d<0.?0.:.50*(1.-exp(-d*45.))+.50*smoothstep(.0,.13,d)),clamp(vHem.y,0.,1.));}
 oC=vec4(clamp(c,0.,uMaxC),1.); 
 
ALBEDO=max(vec3(0.),mix(vec3(dot(oC.rgb,vec3(.23,.68,.09))),oC.rgb,uRich)*uDeep);
}
