// made by tools/convert.mjs from the painter "farm" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
uniform mat4 uVP;
uniform float uT;
uniform float uSway;
uniform vec3 uShadow;
uniform vec2 uRing[8];
uniform vec4 uIdle;
uniform mat4 uPVP;
uniform mat4 uCamM;
uniform vec3 uEye;
uniform vec3 uPEye;
uniform float uF;
uniform float uAsp;
uniform vec2 uRes;
uniform vec3 uSun;
uniform float uCloudY;
uniform vec2 uDoor;
uniform sampler2D uLvD : filter_linear,repeat_enable;
uniform vec4 uLvW;
uniform vec4 uLvR;
uniform vec3 uFogSun;
uniform float uNew;
uniform float uCrown;
uniform float uAirT;
uniform sampler2D uGS : filter_nearest,repeat_disable;
uniform mat4 uGM;
uniform vec3 uHer;
uniform float uMagic;
uniform sampler2D uWdA : filter_linear_mipmap,repeat_enable;
uniform sampler2D uWdB : filter_linear_mipmap,repeat_enable;
uniform sampler2D uBkA : filter_linear,repeat_disable;
uniform sampler2D uBkB : filter_linear,repeat_disable;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec3 vP;
varying vec3 vN;
varying vec3 vC;
varying vec3 vS;
varying float vM;
float v_tk(float a){return floor(a*uIdle.z+.5)*uIdle.x;}
vec2 v_wind(vec2 p){if(!uWave)return vec2(0.);float d=length(p)+1e-3,s=0.;for(int i=0;i<8;i++){float x=(d-uRing[i].x)/(.45+uRing[i].x*.07);s+=uRing[i].y*exp(-x*x)*(x<0.?1.:.8);if(d<uRing[i].x)s+=uRing[i].y*.07*exp(-(uRing[i].x-d)*.25);}return p/d*s;}
float v_tsin(float a,float b){return mix(sin(uT*a+b),sin(uT*a+b+v_tk(a)),uIdle.y);}
float v_tcos(float a,float b){return mix(cos(uT*a+b),cos(uT*a+b+v_tk(a)),uIdle.y);}
float h12(ivec2 p){uint n=uint(p.x)*1597334673u^uint(p.y)*3812015801u;n=(n^(n>>15u))*2246822519u;return float((n^(n>>13u))>>8u)*5.9604645e-8;}
float n2(vec2 x){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}
const mat2 R2=mat2(vec2(.8,.6),vec2(-.6,.8));
float fbm2(vec2 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*n2(p);p=R2*p*2.03+17.;a*=.5;}return s;}
vec3 D(float r,float g,float b){vec3 y=min(powabs_(vec3(r,g,b)/255.,vec3(2.2)),.985);vec3 a=2.43*y-2.51,q=.59*y-.03,c=.14*y;return(-q-sqrt(max(vec3(0.),q*q-4.*a*c)))/(2.*a);}
vec3 leafPaint(vec3 c){
 float g=max(c.g,0.);
 float leaf=smoothstep(.05,.32,(g-max(c.r,.94*c.b))/max(g,.016));
 float sky=smoothstep(.065,.110,g),sun=smoothstep(.165,.240,g);
 float tone=.043+.089*sky+.139*sun+.153*smoothstep(.33,.49,g);
 float dab=clamp(tone/max(g,.016)-1.,-.16,.16);
 return c*(1.+dab*.45*leaf*smoothstep(.008,.045,g)*(1.-smoothstep(.42,.62,g)));
}
#define SUNL mix(vec3(1.50,1.38,1.16),vec3(1.76,1.51,1.06),uNew)
#define SKYL mix(vec3(.40,.50,.60),vec3(.27,.40,.54),uNew)
float cloudAt(vec2 q){q=q*128.-.5;vec2 f=fract(q);q=floor(q)+.5+f*f*(3.-2.*f);return textureLod(uLvD,q/128.,0.).r;}
float cloudOver(vec2 q){float a=cloudAt(q*4.3),b=cloudAt(q*5.9+vec2(.37,.21)),c=cloudAt(q*3.4+vec2(.71,.58));return smoothstep(.06,.50,1.-(1.-a)*(1.-b)*(1.-c));}
vec4 dapR(vec2 p){vec4 q=fract(p.xyxy*vec4(.1031,.1030,.0973,.1099));q+=dot(q,q.wzxy+33.33);return fract((q.xxyz+q.yzzw)*q.zywx);}
vec3 dapW(vec3 x){x=abs(fract(x)*2.-1.);return x*x*(6.-4.*x)-1.;}
float dapple(vec3 p,float away){
 if(away>85.)return .12+.72*smoothstep(.27,.62,n2(p.xz*.47));
 vec2 s=normalize(uSun.xz),g=p.xz-uSun.xz/max(uSun.y,.25)*max(p.y,0.);float e=clamp(uSun.y,.45,1.);
 vec2 h=vec2(dot(g,s)*e,dot(g,vec2(-s.y,s.x)));
 float thin=.68*n2(h*.47+3.+uAirT*vec2(.0045,.003))+.32*n2(h*1.25+17.-uAirT*vec2(.010,-.007));thin=smoothstep(.27,.62,thin);h+=.05*(n2(h*7.)-.5)*vec2(1.,-.8);
 float dark=1.,c=.62,blur=.0011*away;
 
 for(int k=0;k<3;k++){float seen=1.-smoothstep(float(11*(4-k)-6),float(11*(4-k)),away);if(k>0&&seen<=0.)break;vec2 q=h/c+float(k)*13.7,b=floor(q-.5);
  for(int i=0;i<4;i++){vec2 id=b+vec2(float(i&1),float(i>>1));vec4 r=dapR(id+float(k)*57.+300.);
   vec3 w3=dapW(uAirT*(vec3(.030,.026,.023)+.034*r.yxz)+r.xyw*5.);
   float u=r.z,R=(.17+.36*u)*(.58+.62*thin)*(1.+.10*w3.z),d=length(q-id-.5-(r.xy-.5+.10*w3.xy)*.62),w=.24*R+.02+blur/c;
   dark*=1.-(k>0?seen:1.)*smoothstep(R+w,R-w,d)*(.66+.34*r.w)*smoothstep(-.10,.10,.16+.95*thin-u);}
  c*=.60;}
 float v=1.-dark;v=mix(v,1.,.75*smoothstep(.78,1.,thin));
 return mix(v,.12+.72*thin,smoothstep(34.,85.,away));}
vec3 haze(vec3 c,vec3 p){float d=length(p-uEye);vec2 a=p.xz;vec3 base=leafPaint(c),was=base;
 if(uNew>0.){
  float away=length(p-uEye),soft=smoothstep(14.,70.,away),lane=1.-smoothstep(12.,63.,abs(p.z)),low=(1.-uCrown)*(1.-lane*smoothstep(.45,2.2,abs(p.y)));
  float fleck=lane>0.&&low>0.?dapple(p,away):0.;
  
  float ribbon=1.;if(uLvW.w>0.)ribbon=1.-cloudOver((vec2(dot(uLvR.xy,a),dot(uLvR.zw,a))*uLvW.z+uLvW.xy)+uAirT*vec2(.00572,.00145));
  ribbon=mix(ribbon,.34+.66*ribbon,lane);
  float gold=mix(ribbon,fleck*mix(.22,1.,ribbon),lane);
  float leaf=smoothstep(.02,.21,(base.g-base.r)/max(.025,base.g))*(1.-smoothstep(.76,1.,base.b/max(base.g,.025)));
  vec3 over=mix(vec3(.47,.57,.68),vec3(1.),ribbon),dusk=mix(vec3(.47,.57,.68),mix(vec3(.56,.56,.66),vec3(.44,.60,.64),leaf)*mix(.84,1.,ribbon),lane),noon=mix(vec3(1.10,1.04,.90),mix(vec3(1.56,1.44,1.20),vec3(1.38,1.28,.98),leaf),lane);
  base=mix(base,vec3(dot(base,vec3(.3,.6,.1)))*vec3(1.04,.98,.98),.36*(1.-gold)*(1.-leaf)*lane*low*smoothstep(.55,.25,(base.r-base.b)/max(base.r,.02)));
  base*=mix(vec3(1.),mix(dusk,noon,gold),low);
  base=mix(base,base*vec3(.62,.86,.80),leaf*(1.-gold)*low);
  base+=vec3(.050,.036,.010)*gold*leaf*low*smoothstep(.04,.23,base.g);
  
  float clump=smoothstep(.50,.62,.6*n2(vec2(a.x+a.y,p.y)*.62)+.4*n2(vec2(a.x-a.y,p.y)*1.7+5.));
  base*=mix(vec3(1.),mix(vec3(.55,.70,.76),mix(vec3(1.14,1.10,.96),vec3(1.36,1.27,.96),lane),clump),(1.-low)*leaf);
  base*=mix(over,vec3(1.),low);
  base=mix(was,base,uNew);}
 return mix(D(52.,136.,198.),base,exp(-d*.00042-.0000014*d*d));}
float gtap(vec3 s){return shade_(uGS,s);}
float gsh(vec3 p,float r,float b){vec3 q=p+uSun*b,s=(uGM*vec4(q,1.)).xyz*.5+.5;float e=min(min(s.x,1.-s.x),min(s.y,1.-s.y));if(e<=0.||s.z>1.)return 1.;float k=r/44.,v=0.;
 v+=gtap(s)+gtap(s+vec3(.92,.38,0.)*k)+gtap(s+vec3(-.38,.92,0.)*k)+gtap(s+vec3(-.92,-.38,0.)*k)+gtap(s+vec3(.38,-.92,0.)*k)+gtap(s+vec3(.35,.35,0.)*k)+gtap(s+vec3(-.35,-.35,0.)*k)+gtap(s+vec3(-.40,.35,0.)*k);
 return mix(1.,v/8.,smoothstep(0.,.05,e));}
vec3 magicOn(vec3 p,float k){vec3 q=p-vec3(uHer.x,p.y,uHer.z);return vec3(1.,.70,.30)*uMagic*exp(-dot(q,q)/1.4)*k;}
vec3 bump(vec3 n,vec2 st,vec2 sl,vec2 k){vec3 a=dFdx(vP),b=dFdy(vP);vec2 u=dFdx(st),v=dFdy(st);float d=u.x*v.y-u.y*v.x;if(abs(d)<1e-14)return n;vec3 T=(a*v.y-b*u.y)/d,B=(b*u.x-a*v.x)/d;float t=length(T),w=length(B);if(!(t>1e-9&&w>1e-9))return n;T=T/t;B=B/w;vec3 r=n-(T*sl.x+B*sl.y)*k.x;return normalize(r);}
vec3 relief(vec3 n,float h){vec3 a=dFdx(vP),b=dFdy(vP),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);if(abs(d)<1e-12)return n;vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);vec3 k=abs(d)*n-g;return dot(k,k)>0.?normalize(k):n;}
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec3 aP=vec3(CUSTOM0.x,CUSTOM0.y,CUSTOM0.z);vec3 aN=vec3(CUSTOM0.w,CUSTOM1.x,CUSTOM1.y);vec3 aC=vec3(CUSTOM1.z,CUSTOM1.w,CUSTOM2.x);float aM=(CUSTOM2.y);vec3 aQ=vec3(CUSTOM2.z,CUSTOM2.w,CUSTOM3.x);
vec3 p=aP,q=aQ;if(uSway>.5&&aM>3.5){vec2 w=v_wind(p.xz);float h=clamp((p.y+58.)*.0+1.,0.,1.);p.xz+=(w*1.1+.08*vec2((uIdle.y>0.?v_tsin(1.3,p.x*.3):sin(uT*1.3+p.x*.3)),(uIdle.y>0.?v_tcos(1.1,p.z*.3):cos(uT*1.1+p.z*.3))))*h*step(0.,aP.y+200.);q=p;}
 vec3 nW=aN;if(uIdle.y>0.&&aM>1.5&&aM<2.5&&uSway<.5){vec2 e=vec2(0.8222,0.5692),o=vec2(-e.y,e.x),d=p.xz-vec2(2.4000,-9.4000);float s=dot(d,e),h=mix(1.8500,1.8500,clamp(s/3.1623,0.,1.))-.09*sin(3.1416*clamp(s/3.1623,0.,1.))-p.y;
  if(s>-.4&&s<3.5623&&abs(dot(d,o))<.6&&h>0.&&h<1.3){float th=uIdle.w,f=4.*th-2.7*h-2.2*s,g=7.*th-4.*h-4.6*s+1.,k=uIdle.y*(1.35+.45*sin(2.*th+.6)),A=k*h*(.6+.4*h);p.xz+=o*A*(.10+.085*sin(f)+.030*sin(g))+e*A*(.055+.035*sin(f-.9));p.y+=A*h*.03;
   vec3 n=normalize(aN);float z=dot(n.xz,o)<0.?-1.:1.;nW=n-z*vec3(e.x,0.,e.y)*A*(-.187*cos(f)-.138*cos(g))+z*vec3(0.,1.,0.)*k*(.10+.085*sin(f)-h*.23*cos(f));q=p;}}
 vP=p;vN=nW;vC=aC;vM=aM;vS=q-p;POSITION=VP_*vec4(p,1.);
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
vec3 n=normalize(vN),V=normalize(uEye-vP);if(dot(n,V)<0.)n=-n;float ds=length(uEye-vP),fine=smoothstep(26.,5.,ds);int m=int(vM+.5);vec3 c=vC*255.;float gloss=0.,h=0.,ao=1.,thin=0.;vec3 n0=n;const vec2 RD=vec2(0.83138,-0.55570),WD=vec2(-0.55570,-0.83138);
 vec2 rf=vec2(dot(vP.xz,RD),vP.y*1.64),fc=abs(n.y)>.7?vP.xz:abs(dot(n.xz,RD))>.7?vec2(dot(vP.xz,WD),vP.y):vec2(dot(vP.xz,RD),vP.y);
 if(m==0||m==2){float g=n2(vP.xy*31.+vP.z*17.)+n2(vP.zx*57.)-1.;c*=1.+(m==2?.035:.10)*g*fine;if(m==2)thin=1.;if(m==0)gloss=.05;}
 
 else if(m==5){float tone=vC.z,sd=floor(tone*61.);vec2 st=vec2(vC.x,vC.y*4.)+sd*vec2(.37,.219);vec4 A=texture(uWdA,st),B=texture(uWdB,st);float pt=step(.92,tone),fr=smoothstep(.62,.80,tone)*(1.-pt);
  c=A.rgb*255.*mix(.86,1.16,fract(sd*.618));c=mix(c,c*vec3(1.16,.98,.78),fr*.8);c=mix(c,vec3(226.,220.,206.)*(.84+.22*A.a),pt);if(tone<.05)c=vec3(58.,52.,50.)*(.7+.6*A.a);
  float up=smoothstep(.35,.95,n.y),ft=smoothstep(.40,.02,vP.y),no=max(-dot(n,normalize(vec3(uSun.x,0.,uSun.z))),0.),ms=smoothstep(.42,.70,B.w*.62+.42*up+.42*ft+.16*no)*(1.-pt)*step(.05,tone);
  c=mix(c,mix(vec3(62.,80.,30.),vec3(126.,142.,56.),A.a*.6+.4*n2(vP.xz*61.+vP.y*47.)),ms*(1.-fr*.6));c=mix(c,c*vec3(.62,.60,.58),ft*.7*(1.-ms));ao=mix(1.,B.z,1.-.6*pt);n=bump(n,st,(B.xy-.5)/.40,vec2(mix(1.,.35,pt)*(1.-.5*ms)*smoothstep(30.,6.,ds)));h=0.;gloss=.04*(1.-ms);
  
  
  float split=vC.x*6.+sd+.33*(n2(vec2(sd,st.y*4.))-.5);
  float size=fwidth(split),groove=abs(fract(split)-.5);
  float line=1.-smoothstep(.023,.094+.35*size,groove);
  float ridge=smoothstep(.11,.17,groove)*(1.-smoothstep(.21,.31,groove));
  float wood=(1.-pt)*step(.05,tone)*(1.-.7*ms)*(1.-smoothstep(.17,.52,size));
  c=mix(c,c*(1.-.58*line)+vec3(44.,35.,24.)*ridge,wood);
  c=mix(c,vec3(198.,177.,139.),.42*smoothstep(.43,.88,n0.y)*(1.-pt)*(1.-ms));}
 else if(m==6){float tone=vC.z;vec2 u=vec2(vC.x*4.5,vC.y*6.);float sd=floor(tone*61.);u+=sd*vec2(1.7,3.1);float rg=sin(vC.x*30.+3.*n2(vec2(vC.y*7.,vC.x*3.)+sd)),ck=smoothstep(.07,.0,abs(fract(vC.y*5.+tone+.05*n2(vec2(vC.x*9.,sd)))-.5))*vC.x;c=mix(vec3(128.,110.,88.),vec3(164.,150.,130.),n2(u*2.+4.))*(.82+.16*rg)*(1.-.55*ck);c=mix(c,vec3(92.,110.,48.),smoothstep(.48,.70,n2(vP.xz*38.+7.)*.6+.4*vC.x)*step(.5,n.y)*.85);h=(.0008*rg-.003*ck)*fine;}
 
 else if(m==7){vec2 u=vC.xy*8.*vec2(3.1,5.6);u.y+=.22*(n2(u*vec2(.45,.2))-.5);float row=floor(u.y);u.x=u.x*(.8+.4*h12(ivec2(int(int(row)),int(3))))+h12(ivec2(int(int(row)),int(7)))*3.;u.x+=.20*(n2(u*.8)-.5);vec2 id=vec2(floor(u.x),row),fr=fract(u);vec2 e=min(fr,1.-fr)/vec2(3.1,5.6);float r1=h12(ivec2(id)+11),r2=h12(ivec2(id)+37),j=smoothstep(.006,.024,min(e.x,e.y)-.006*n2(fc*46.));
  c=mix(mix(vec3(150.,136.,116.),vec3(206.,190.,162.),r1),vec3(166.,146.,136.),step(.72,r2)*.7)*(.78+.34*fbm2(fc*11.+id*3.7,3));c=mix(vec3(120.,112.,98.)*(.8+.3*n2(fc*38.)),c,j);h=(.014*j+.004*fbm2(fc*17.+id*1.3,3))*smoothstep(34.,8.,ds);
  
  float coat=smoothstep(.29,.54,fbm2(fc*1.6,3)+.15*(r1-.5))*.72+.17;
  c=mix(c,vec3(231.,217.,186.)*(.87+.13*j),coat);
  c=mix(c,vec3(96.,110.,62.),smoothstep(.52,.80,n2(fc*3.1)*.34+n2(fc*17.)*.16+.5*smoothstep(.9,.0,vP.y))*.65);c*=mix(.78,1.,smoothstep(2.15,1.7,vP.y));}
 
 else if(m==16){vec2 u=vec2(vC.x*22.,vC.y*14.);float rw=floor(u.y*1.55+.16*(n2(u*1.3)-.5)),sx=u.x*.95+h12(ivec2(int(int(rw)),int(7)))*3.+.2*(n2(u*1.7)-.5);vec2 id=vec2(floor(sx),rw),fr=vec2(fract(sx),fract(u.y*1.55+.16*(n2(u*1.3)-.5)));vec2 e=min(fr,1.-fr)/vec2(.95,1.55);float jn=smoothstep(.02,.09,min(e.x,e.y)),r1=h12(ivec2(id)+11);
  vec3 st=mix(vec3(150.,138.,118.),mix(vec3(142.,130.,112.),vec3(196.,180.,152.),r1),jn);float wear=smoothstep(.57,.63,fbm2(u*.42+3.,4)+.10*(n2(u*3.)-.5)+.10*smoothstep(.25,.05,vC.y)),run=n2(vec2(u.x*3.2,u.y*.30));
  vec3 lw=vec3(232.,222.,200.)*(.84+.18*fbm2(u*1.1,3))*(1.-.09*smoothstep(.40,.90,run));lw*=.97+.03*jn;c=mix(lw,st,max(wear,step(.5,vC.z)));c*=1.-.18*smoothstep(.0,.35,wear)*smoothstep(1.,.5,wear)*step(vC.z,.5);
  c=mix(c,vec3(96.,112.,60.),smoothstep(.42,.75,n2(u*1.6)*.4+n2(u*6.)*.2+.55*smoothstep(.16,.0,vC.y))*.7);c*=mix(1.,.80,smoothstep(.93,1.,vC.y));}
 else if(m==8){c*=.76+.42*fbm2(fc*13.,3);h=.004*fbm2(fc*19.,3)*fine;c=mix(c,vec3(104.,116.,70.),smoothstep(.60,.80,n2(fc*6.)*.7+n2(fc*31.)*.3)*.45);}
 
 else if(m==9){c*=.78+.34*fbm2(rf*15.,3);c=mix(c,vec3(196.,186.,150.),smoothstep(.62,.72,n2(rf*8.)*.45+n2(rf*41.)*.55)*.55);c=mix(c,vec3(92.,112.,52.),smoothstep(.56,.80,n2(rf*2.3)*.6+n2(rf*14.)*.3)*.75);h=.002*n2(rf*52.)*fine;}
 else if(m==17){
  
  
  vec2 px=fwidth(vC.xy);
  float tone=vC.z,side=min(vC.x,1.-vC.x);
  float joint=(1.-smoothstep(.035,.105+.36*px.x,side))*(1.-smoothstep(.18,.54,px.x));
  float lip=(1.-smoothstep(.024,.106+.31*px.y,vC.y))*(1.-smoothstep(.20,.54,px.y));
  float edge=smoothstep(.09,.21,vC.x)*(1.-smoothstep(.34,.48,vC.x))*(1.-smoothstep(.16,.52,px.x));
  float clay=smoothstep(.22,.84,n2(rf*vec2(4.,5.))+tone*.19);
  c=mix(vec3(154.,86.,58.),vec3(231.,139.,78.),tone);
  c+=vec3(16.,22.,13.)*(clay-.25)+vec3(19.,25.,14.)*edge;
  c=mix(min(c,vec3(240.,174.,116.)),vec3(86.,44.,31.),max(.94*lip,.78*joint));}
 else if(m==18){
  float plank=n2(vec2(dot(vP.xz,RD)*15.,vP.y*2.3));
  c*=.84+.29*smoothstep(.33,.60,plank);
  c=mix(c,vec3(168.,155.,112.),.4*smoothstep(.72,.88,plank));}
 else if(m==10){float g=n2(vec2(vP.x*60.+vP.z*47.,vP.y*2.));c*=.84+.22*g;c=mix(c,vec3(150.,132.,108.),smoothstep(.70,.80,n2(vec2(vP.x*22.+vP.z*17.,vP.y*5.)))*.55);h=.0006*g*fine;gloss=.10;}
 
 else if(m==11||m==12){vec2 u=m==11?vec2(vC.x*.68,vC.y*2.5):vec2(0.);float sp=0.;vec2 q=(vC.xy*2.-1.)*.40;if(m==12){float r=length(q),a=atan(q.y,q.x)/6.2832;sp=r/.045-a;u=vec2(r+.010*n2(q*30.),a*r*6.2832+floor(sp)*3.);}
  float s1=n2(vec2(u.x*210.+8.*n2(u*vec2(9.,3.)),u.y*9.)),s2=n2(vec2(u.x*150.+u.y*38.,u.y*13.+7.)),s3=n2(vec2(u.x*170.-u.y*46.,u.y*11.+3.)),fp=smoothstep(.016,.004,fwidth(vP.x)+fwidth(vP.y)+fwidth(vP.z)),st=mix(.60+.30*(n2(u*vec2(34.,5.))-.5),max(s1,max(s2*.94,s3*.9)),fp),dk=smoothstep(.22,.80,st); 
  c=mix(vec3(146.,112.,58.),mix(vec3(204.,168.,92.),vec3(232.,206.,136.),mix(.5,n2(u*vec2(60.,4.)+vC.z*9.),fp)),dk);c*=.82+.32*n2(vP.xz*6.+vP.y*5.);c=mix(c,vec3(172.,160.,100.),.35*smoothstep(.5,.8,n2(vP.xz*3.+vP.y*4.+5.)));h=.007*st*smoothstep(16.,4.,ds);
  if(m==12){float g=abs(fract(sp)-.5)*2.;float gp=smoothstep(.030,.009,fwidth(q.x)+fwidth(q.y));c*=mix(.90,mix(.62,1.05,smoothstep(1.,.55,g)),gp);h=h*gp+.006*(1.-g)*fine*gp;}thin=.35;}
 
 else if(m==13){vec2 u=vC.xy*vec2(34.,11.);float over=mod(floor(u.x)+floor(u.y),2.),r=sin(fract(u.y)*3.1416)*(over>.5?1.:.55+.45*abs(fract(u.x)-.5)*2.);c=mix(vec3(84.,54.,28.),mix(vec3(176.,126.,70.),vec3(214.,166.,102.),h12(ivec2(floor(u))+3)),r);h=.006*r*fine;gloss=.08;}
 if(m>5&&h!=0.)n=relief(n,h);
 float nl=dot(n,uSun),sh=gsh(vP+n0*.034,.035,.045),low=smoothstep(0.,.30,vP.y+.02),rim=powabs_(1.-max(dot(n0,V),0.),3.);
 vec3 a=D(c.r,c.g,c.b),sky=SKYL*(.60+.40*n.y)*mix(.55,1.,low)*mix(.45,1.,ao),bounce=vec3(.22,.25,.11)*(.62-.5*n.y)*mix(.4,1.,ao);
 vec3 col=a*(SUNL*1.12*max(nl,0.)*sh+sky+bounce)+a*vec3(1.2,1.1,.8)*thin*max(-nl,0.)*sh*.75;
 
 if(m==7||m==18)col+=a*vec3(.46,.36,.21)*low;
 if(m==17)col+=a*vec3(.26,.22,.14);
 vec3 hv=normalize(uSun+V);col+=gloss*vec3(1.5,1.4,1.2)*powabs_(max(dot(n,hv),0.),30.)*sh+SKYL*rim*(m==2?.10:.05);
 
 if(m==4){float w=n2(vP.xz*9.+vP.y*4.),sp=n2(vP.xz*46.+vP.y*31.);n=normalize(n+.055*(vec3(n2(vP.yz*13.+3.),n2(vP.xz*13.),n2(vP.xy*13.+9.))-.5)); nl=dot(n,uSun);vec3 r=reflect(-V,n);vec3 env=mix(D(104.,112.,78.)*.62,mix(D(204.,212.,214.),D(150.,176.,198.),smoothstep(.05,.8,r.y)),smoothstep(-.22,.30,r.y));
  col=D(164.,164.,160.)*mix(.82,1.08,w)*(.92+.16*sp)*(SUNL*max(nl,0.)*sh+sky*1.25+bounce)*.80+env*mix(.24,.38,w)*mix(.45,2.3,smoothstep(.36,.66,n2(vec2(atan(r.x,r.z)*2.6+4.,1.7))))*mix(.6,1.,low)+vec3(2.,1.9,1.65)*sh*(powabs_(max(dot(n,hv),0.),36.)*.34+powabs_(max(dot(n,hv),0.),7.)*.07);col*=mix(.55,1.08,powabs_(max(dot(n0,V),0.),.8));float ru=smoothstep(.74,.90,n2(vP.xz*21.+vP.y*9.)*.6+n2(vP.xz*70.+vP.y*50.)*.4+.10*smoothstep(.10,.0,vP.y));col=mix(col,D(126.,84.,54.)*(SUNL*max(nl,0.)*sh+sky+bounce),ru*.45);}
 
 if(m==3){vec3 r=reflect(-V,n0),d=-V;vec2 w=vC.xy;vec3 X=vec3(RD.x,0.,RD.y);float dz=max(-dot(d,n0),.15),k=.55/dz;vec2 rm=w+vec2(dot(d,X),d.y)*k/vec2(.59,.71);
  
  float wl=.75+.25*n2(rm*5.);vec3 room=D(104.,74.,52.)*wl*.55;room=mix(room,D(60.,42.,32.)*.6,smoothstep(.03,.015,abs(rm.y-.62))+smoothstep(.20,.18,rm.y)*.6);float pl=step(.62,rm.y)*step(rm.y,.62+.05+.10*h12(ivec2(int(int(floor(rm.x*7.))),int(5))))*step(.18,abs(fract(rm.x*7.)-.5)*-1.+.5);room=mix(room,mix(D(196.,120.,80.),D(120.,150.,160.),h12(ivec2(int(int(floor(rm.x*7.))),int(9))))*.5,pl);
  vec2 lp=(rm-vec2(vC.z>.5?.30:.70,.92))*vec2(.83,1.);room+=vec3(1.05,.62,.22)*(.80*exp(-dot(lp,lp)*46.)+.22*exp(-dot(lp,lp)*5.));
  float ed=abs(w.x-.5)*2.,op=.40+.42*smoothstep(.95,.15,w.y)-.30*smoothstep(.45,.95,w.y)*(1.-ed),cu=smoothstep(op-.02,op+.02,ed+.02*sin(w.y*40.)),fo=.72+.28*sin(w.x*92.+3.*sin(w.y*3.));vec3 lace=D(240.,230.,196.)*fo*(SUNL*max(nl,0.)*sh*.5+vec3(.40,.42,.36));col=mix(room,lace,cu*.88);
  float fr=.04+.60*powabs_(1.-max(dot(n0,V),0.),4.);col=col*(1.-fr)+mix(D(110.,140.,84.)*.7,mix(D(206.,222.,226.),D(120.,176.,220.),smoothstep(.05,.7,r.y)),smoothstep(-.12,.10,r.y+.10*(n2(w*vec2(5.,2.))-.5)))*fr;col+=vec3(.5,.55,.6)*.10*smoothstep(.46,.5,fract((w.x+w.y*.7)*1.3))*smoothstep(.62,.5,fract((w.x+w.y*.7)*1.3));}
 if(m!=3)col+=a*magicOn(vP,.8);
 oC=vec4(haze(col,vP),1.);
ALBEDO=oC.rgb;
}
