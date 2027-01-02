// made by tools/convert.mjs from the painter "tline" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
uniform mat4 uVP;
uniform mat4 uPVP;
uniform mat4 uCamM;
uniform vec3 uEye;
uniform vec3 uPEye;
uniform float uF;
uniform float uAsp;
uniform float uT;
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
uniform sampler2D uLvT : filter_linear,repeat_disable;
uniform sampler2D uLvP : filter_linear,repeat_disable;
uniform mat4 uLvM;
uniform vec4 uLvK;
uniform vec4 uLvB;
uniform vec4 uLvG;
uniform vec4 uLvH;
uniform vec3 uLvS;
uniform vec4 uLvC;
uniform vec3 uLD;
uniform float uFr;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec3 vP;
varying vec3 vN;
varying vec4 vC;
float h12(ivec2 p){uint n=uint(p.x)*1597334673u^uint(p.y)*3812015801u;n=(n^(n>>15u))*2246822519u;return float((n^(n>>13u))>>8u)*5.9604645e-8;}
float n2(vec2 x){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}
const mat2 R2=mat2(vec2(.8,.6),vec2(-.6,.8));
float fbm2(vec2 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*n2(p);p=R2*p*2.03+17.;a*=.5;}return s;}
vec3 forkP(vec2 g){vec2 d=g-vec2(0.1806,-8.6000);const vec2 U=vec2(0.020995,-0.999780);const float L=31.4069;float s=dot(d,U),t=clamp(s/L,0.,1.),h=L*((t*t*t-2.*t*t+t)*0.000+(t*t*t-t*t)*0.000),k=(3.*t*t-4.*t+1.)*0.000+(3.*t*t-2.*t)*0.000;return vec3(s,(d.x*U.y-d.y*U.x-h)/sqrt(1.+k*k),mix(.70,2.15,smoothstep(5.,27.,s)));}
vec3 D(float r,float g,float b){vec3 y=min(powabs_(vec3(r,g,b)/255.,vec3(2.2)),.985);vec3 a=2.43*y-2.51,q=.59*y-.03,c=.14*y;return(-q-sqrt(max(vec3(0.),q*q-4.*a*c)))/(2.*a);}
vec3 railSky(float e){
 vec3 c=mix(D(206.,226.,236.),D(158.,214.,246.),smoothstep(-1.,3.5,e));
 c=mix(c,D(84.,186.,246.),smoothstep(3.,8.,e));
 return mix(c,D(34.,144.,226.),smoothstep(7.,17.,e));
}
vec3 tsky(vec3 d){return railSky(degrees(asin(clamp(d.y,-1.,1.))));}
float lvSun(vec2 p){return uLvW.w>0.?1.-uLvW.w*textureLod(uLvD,vec2(dot(uLvR.xy,p),dot(uLvR.zw,p))*uLvW.z+uLvW.xy,0.).r:1.;}
vec3 leafPaint(vec3 c){
 float g=max(c.g,0.);
 float leaf=smoothstep(.05,.32,(g-max(c.r,.94*c.b))/max(g,.016));
 float sky=smoothstep(.065,.110,g),sun=smoothstep(.165,.240,g);
 float tone=.043+.089*sky+.139*sun+.153*smoothstep(.33,.49,g);
 float dab=clamp(tone/max(g,.016)-1.,-.16,.16);
 return c*(1.+dab*.45*leaf*smoothstep(.008,.045,g)*(1.-smoothstep(.42,.62,g)));
}
float clsun(vec3 p){return uLvW.w>0.?mix(.34,1.,lvSun(p.xz)):1.;}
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
vec3 lvClear(float az,float el,vec3 d){vec2 n=vec2(textureSize(uLvP,0)),p=clamp((vec2(az,el)-uLvB.xz)/(uLvB.yw-uLvB.xz),0.,1.)*(n-1.),i=floor(p),f=p-i;vec2 a=(1.-f)*(1.-f)*(1.-f)/6.,b=(3.*f*f*f-6.*f*f+4.)/6.,e=f*f*f/6.,c=1.-a-b-e,g0=a+b,g1=c+e;vec2 h0=(i-1.+b/g0+.5)/n,h1=(i+1.+e/g1+.5)/n;
 vec3 t=(textureLod(uLvP,h0,0.).rgb*g0.x+textureLod(uLvP,vec2(h1.x,h0.y),0.).rgb*g1.x)*g0.y+(textureLod(uLvP,vec2(h0.x,h1.y),0.).rgb*g0.x+textureLod(uLvP,h1,0.).rgb*g1.x)*g1.y;
 float s=acos(clamp(dot(d,uLvS),-1.,1.)),k=uLvG.x*exp(-s*s/(uLvG.y*uLvG.y))+uLvG.z*exp(-s/uLvG.w)+(uLvH.w>0.?uLvH.w*exp(-acos(clamp(dot(d,uLvH.xyz),-1.,1.))/.24):0.);return t+(vec3(255.,250.,244.)-t)*k/powabs_(1.+k*k*k*k,.25);}
vec3 lvMirror(vec3 r,float k){vec3 s=lvClear(degrees(atan(r.x,-r.z)),degrees(asin(clamp(r.y,0.,1.))),r);vec2 q=vec2(uLvC.y*r.x-uLvC.x*r.z,uLvC.x*r.x+uLvC.y*r.z);float c=0.,w=0.;
 for(int i=0;i<5;i++){float a=float(i)-2.,t=1.25/max(r.y*exp2(a*.42*k),.045),m=exp(-powabs_(t/22.,1.7));vec2 e=normalize(q+1e-5);c+=m*textureLod(uLvD,(q*t+vec2(-e.y,e.x)*a*.10*t*k)/25.6-uLvC.zw,0.).r;w+=1.;}
 c/=w;return mix(D(s.r,s.g,s.b),mix(D(240.,243.,246.),D(142.,162.,190.),smoothstep(.15,.95,c)),smoothstep(.02,.75,c)*.94);}
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec3 aP=vec3(CUSTOM0.x,CUSTOM0.y,CUSTOM0.z);vec3 aN=vec3(CUSTOM0.w,CUSTOM1.x,CUSTOM1.y);vec4 aC=vec4(CUSTOM1.z,CUSTOM1.w,CUSTOM2.x,CUSTOM2.y);
vP=aP;vN=aN;vC=aC;POSITION=VP_*vec4(aP,1.);
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
vec3 n=normalize(vN),v=normalize(uEye-vP);if(int(vC.a+.5)==7?n.y<0.:dot(n,v)<0.) n=-n;vec3 c=vC.rgb*255.;float ds=length(uEye-vP);int m=int(vC.a+.5);float cl=clsun(vP);
 if(m==1){c*=.8+.4*n2(vP.xz*3.)*smoothstep(90.,20.,ds)+.2*(1.-smoothstep(90.,20.,ds));c*=.72+.56*fbm2(vP.xz*.55+vP.y,3);if(c.g>c.r)c=mix(c,vec3(150.,128.,70.),smoothstep(.48,.72,fbm2(vP.xz*.9+17.,3))*.7);}
 vec3 col=D(c.r,c.g,c.b)*(SKYL*(.66+.34*n.y)+SUNL*cl*max(dot(n,uSun),0.)+.06);
 
 if(m==15){vec3 q=vC.rgb;float an=q.g*6.2832,px=.5*(fwidth(vP.x)+fwidth(vP.y)+fwidth(vP.z)),f1=smoothstep(.20,.05,px),f2=smoothstep(.05,.012,px),sd_=h12(ivec2(floor(vP.xz*.3)))*7.;vec2 g=q.b<.5?vec2(q.r*1.2,min(q.g,1.-q.g)*8.5):vec2(q.r*.68,min(q.g,1.-q.g)*5.);
  float s1=n2(g*vec2(21.,2.2)+sd_),s2=n2(g*vec2(70.,6.)+3.),s3=n2(g*vec2(9.,9.)+17.),h=.5+(s1-.5)*.8*f1+(s2-.5)*.7*f2;c=mix(vec3(134.,104.,54.),vec3(224.,192.,118.),clamp(h,0.,1.));c*=.80+.38*s3;
  if(q.b<.5){c=mix(c,vec3(166.,156.,132.),.45*smoothstep(.35,.95,n.y)*(.5+s3));c*=1.-.16*f2*smoothstep(.40,.5,abs(fract(q.r*15.)-.5));}
  else{float w=fract(q.r*9.+q.g+.25*(s3-.5));c*=mix(1.,.62+.62*smoothstep(0.,.35,w)*smoothstep(1.,.8,w),f1);c=mix(c,vec3(92.,68.,38.),.55*smoothstep(.16,.02,q.r));}
  c*=mix(.58,1.,smoothstep(-.95,.1,n.y));col=D(c.r,c.g,c.b)*(SKYL*(.62+.38*n.y)+SUNL*cl*max(dot(n,uSun)*.88+.12,0.)+vec3(.05,.06,.02)*max(-n.y+.4,0.));}
 if(m==13||m==14||m==16){vec2 L=normalize(uLD.xy),g=vec2(dot(vP.xz,vec2(L.y,-L.x)),dot(vP.xz,L));if(m==16)g=g.yx;float px=fwidth(g.x)+fwidth(g.y);
  if(m==13){float f=smoothstep(.12,.02,px);c*=.80+.4*n2(g*vec2(3.,9.)+vP.y*30.)+(.5*n2(vec2(g.x*42.,vP.y*160.+g.y*60.))-.25)*f;}
  else{
   float f=smoothstep(.10,.02,px),gr=n2(vec2(g.x*38.,g.y*2.6)),cr=smoothstep(.16,.03,abs(n2(vec2(g.x*13.,g.y*.9)+7.)-.5))*f;c*=.74+.42*n2(g*vec2(2.1,5.))+(.36*gr-.18)*f;c*=1.-.55*cr;c=mix(c,m==16?vec3(150.,128.,98.):vec3(118.,82.,60.),(m==16?.75:.35)*n2(g*1.7+3.));}
  col=D(c.r,c.g,c.b)*(SKYL*(.60+.40*n.y)+SUNL*cl*max(dot(n,uSun),0.)+.04);}
 if(m==2)col=col*.55+tsky(reflect(-v,vec3(0.,1.,0.)))*(.20+.5*powabs_(1.-max(v.y,0.),3.));
 if(m==2){vec3 h=normalize(uSun+v);col+=vec3(2.,1.9,1.7)*powabs_(max(dot(n,h),0.),60.);}
 
 if(m==17){vec2 q=vec2(dot(vP.xz,vec2(.8,.6)),vP.y);float px=fwidth(vP.x)+fwidth(vP.y)+fwidth(vP.z),f1=smoothstep(.20,.05,px),f2=smoothstep(.05,.012,px),s1=n2(vec2(q.x*9.,q.y*1.3)),s2=n2(vP.xz*7.+vP.y*5.),ch=smoothstep(.70,.78,n2(vP.xz*17.+vP.y*23.)*.55+s2*.45)*f2;
  c*=1.+(.30*(s1-.5)+.22*(s2-.5))*f1;c=mix(c,vec3(112.,96.,76.),.22*smoothstep(.5,.8,s1)*f1);c=mix(c,vec3(108.,66.,42.),.8*ch);vec3 h_=normalize(uSun+v);col=D(c.r,c.g,c.b)*(SKYL*(.66+.34*n.y)+SUNL*cl*max(dot(n,uSun),0.)+vec3(.08,.10,.04)*(.6-.4*n.y));col+=(SUNL*cl*.10*powabs_(max(dot(n,h_),0.),40.)+SKYL*.05*powabs_(1.-max(dot(n,v),0.),4.))*(1.-ch);}
 
 if(m==11||m==12){vec2 LD=normalize(uLD.xy);float al=m==11?dot(vP.xz,LD):vP.y,ac=m==11?atan(n.y,dot(n.xz,vec2(-LD.y,LD.x))):atan(n.z,n.x);float f1=n2(vec2(ac*2.6,al*1.1)),f2=n2(vec2(ac*7.,al*2.3)+5.),cr=smoothstep(.13,.02,abs(n2(vec2(ac*2.1,al*.7)+9.)-.5));c*=(.58+.44*f2+.30*f1)*(1.-.55*cr);c=mix(c,vec3(dot(c,vec3(.34))),.35);c=mix(c,mix(vec3(74.,98.,42.),vec3(132.,150.,72.),f2),.75*smoothstep(.55,.78,n2(vP.xz*2.7+vP.y*3.)*.6+.35*max(n.y,0.)));float px=smoothstep(24.,5.,ds);n=normalize(n+vec3(0.,1.,0.)*(f2-.5)*.7*px);col=D(c.r,c.g,c.b)*(SKYL*(.62+.36*n.y)+SUNL*cl*max(dot(n,uSun),0.)+vec3(.20,.24,.11)*(.65-.4*n.y));}
 if(m==7){float w=(vC.a-6.55)/.9*2.3,pw=fwidth(vP.x)+fwidth(vP.z),nw=.5+.55*(n2(vP.xz*.33+9.)-.5),e=mix(n2(vP.xz*1.7),nw,smoothstep(.12,.40,pw))*.6+mix(n2(vP.xz*6.),nw,smoothstep(.04,.13,pw))*.4;  if(w>1.22+.34*e+.95*mix(h12(ivec2(floor(vP.xz*34.))+77),mix(h12(ivec2(floor(vP.xz*9.))+31),.42,smoothstep(.12,.30,pw)),smoothstep(.03,.09,pw)))discard;float kv=1.,tu_=1.; float ns=.5*(n2(vP.xz*.8)-.5),px=fwidth(vP.x)+fwidth(vP.z),r=smoothstep(.42,.04,abs(w-.80-.25*ns)),rr=length(vP.xz),old=smoothstep(45.,135.,rr),mid=smoothstep(.46,.18,w+.35*(e-.5)),out1=smoothstep(1.25,1.75,w+.5*(e-.5));
  
  
  {float k=smoothstep(15.,22.,rr+4.*(n2(vP.xz*.35+3.)-.5));if(k<1.&&k*(.55+1.1*r)<.12+.95*e)discard;
   
   if(rr<44.){vec3 q=forkP(vP.xz);float qe=abs(q.y)-q.z+.3*(e-.5);if(rr<36.&&qe>mix(-.15,2.9,smoothstep(22.,31.,rr)))discard; tu_=mix(smoothstep(-.75,.05,qe),1.,smoothstep(34.,44.,rr));out1*=tu_;}} 
  r*=mix(.30,1.,old);mid*=smoothstep(62.,140.,rr+14.*(n2(vP.xz*.21)-.5));
  
  float a1=smoothstep(1.4,.35,px),a2=smoothstep(.42,.10,px),a3=smoothstep(.12,.03,px),g1=n2(vP.xz*1.3+4.),g2=n2(vP.xz*4.6),g3=n2(vP.xz*15.),gg=.5+(g1-.5)*.9*a1+(g2-.5)*.7*a2+(g3-.5)*.45*a3;
  float h=-.085*r*a1+.075*(g1-.5)*a1+.045*(g2-.5)*a2+.014*(g3-.5)*a3+.05*mid*a1;
  
  float dp=r*.86+.80*(n2(vP.xz*.30+21.)-.5)+.16*(g2-.5)*a2,wet=smoothstep(.78,1.,dp)*(1.-mid)*smoothstep(75.,140.,rr),pud=smoothstep(.985,1.06,dp)*(1.-mid)*smoothstep(100.,160.,rr);
  c=mix(vec3(186.,158.,120.),vec3(134.,106.,78.),clamp(r*.8+.5*(gg-.5),0.,1.));c*=mix(.90+.20*gg,.62+.76*gg,old);c=mix(c,vec3(206.,184.,148.),.5*smoothstep(.55,.8,g1)*(1.-r)*(1.-mid));c*=mix(1.,.56,wet);
  
  float sth=0.;for(int L=0;L<2;L++){float S=L==0?3.1:7.4;vec2 q=vP.xz*S+float(L)*5.3,id=floor(q);float hh=h12(ivec2(id)+31+L*17),vis=smoothstep(.55,.16,px*S);if(hh<.26&&vis>0.){vec2 d=fract(q)-.5-(vec2(h12(ivec2(id)+3),h12(ivec2(id)+8))-.5)*.5;float an=hh*91.;d=mat2(vec2(cos(an),-sin(an)),vec2(sin(an),cos(an)))*d*vec2(1.,1.35);float R=.07+.55*hh,l=length(d)+.05*(n2(q*3.)-.5),aa=px*S*.7+.01,k=smoothstep(R+aa,R-aa,l)*(1.-mid)*vis*(1.-pud);
    vec2 sd=normalize(uSun.xz);c*=1.-.5*vis*(1.-k)*smoothstep(R*1.7,R*.9,length(d+mat2(vec2(cos(an),-sin(an)),vec2(sin(an),cos(an)))*sd*R*.45));c=mix(c,mix(vec3(120.,112.,106.),vec3(208.,198.,182.),h12(ivec2(id)+61))*(.8+.4*g3),k);sth+=k*.03*(1.-l*l/(R*R));}}
  h+=sth;
  vec3 gr=mix(vec3(46.,84.,36.),vec3(112.,138.,56.),gg*.6+.4*fbm2(vP.xz*1.6+3.,3));float gk=max(mid,out1)*smoothstep(.12,.50,e+.35*gg);c=mix(c,mix(gr,vec3(84.,116.,48.),.45)*(.74+.42*gg),gk);c=mix(c,mix(vec3(70.,104.,38.),vec3(112.,142.,58.),smoothstep(7.,34.,ds))*(.80+.40*gg),mix(max(gk,.75),gk*.8,smoothstep(7.,34.,ds))*smoothstep(.95,1.5,w+.3*(e-.5))*tu_); c=mix(vec3(104.,134.,56.)*(.84+.32*gg),c,.25+.75*kv);
  {vec3 sx=dFdx(vP),sy=dFdy(vP),r1=cross(sy,n),r2=cross(n,sx);float dt=dot(sx,r1);vec3 gd=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2);n=normalize(mix(n,normalize(abs(dt)*n-gd*(1.-pud)+n*1e-9),smoothstep(70.,30.,ds)));}
  col=D(c.r,c.g,c.b)*(SKYL*(.66+.34*n.y)*mix(1.,.72,r*a1)+SUNL*cl*max(dot(n,uSun),0.)*1.08+.03);
  if(wet>0.){vec3 r_=reflect(-v,normalize(vec3((n2(vP.xz*3.+uT)-.5)*.02,1.,(n2(vP.xz*3.-uT)-.5)*.02)));float fr=.045+.955*powabs_(1.-max(v.y,0.),3.6),dw=smoothstep(1.,1.16,dp);vec3 pk=tsky(vec3(r_.x,abs(r_.y),r_.z));if(uLvK.z>0.)pk=lvMirror(normalize(vec3(dot(uLvR.xy,r_.xz),abs(r_.y)+.005,dot(uLvR.zw,r_.xz))),.35);
   
   col=mix(col,col*mix(vec3(.92,.86,.80),vec3(.66,.58,.48),dw)*(1.-fr)+mix(pk,D(214.,224.,230.),.50)*fr*1.25,pud*mix(.55,1.,dw));col+=tsky(vec3(0.,.4,0.))*.05*(wet-pud)*fr;}}
 
 if(m==9){vec2 q=vP.xz*7.5,i0=floor(q);float a=9.,b=9.;vec2 id=i0;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 k=i0+vec2(float(i),float(j));float d=length(q-k-vec2(h12(ivec2(k)+7),h12(ivec2(k)+19)));if(d<a){b=a;a=d;id=k;}else b=min(b,d);}
  float aa=smoothstep(1.1,.25,fwidth(q.x)+fwidth(q.y)),h=h12(ivec2(id)+3),h2=h12(ivec2(id)+13);vec3 sn=normalize(n+vec3(h-.5,0.,h2-.5)*1.5);vec3 s=mix(vec3(88.,84.,86.),vec3(172.,162.,150.),h)*mix(.42,1.,smoothstep(.02,.24,b-a));s=mix(s,vec3(120.,86.,62.),.35*step(.8,h2));c=mix(vec3(112.,106.,102.),s,aa);c*=.82+.36*fbm2(vP.xz*.5,3);
  float gr=smoothstep(.56,.74,fbm2(vP.xz*.7+9.,3)+.24*smoothstep(.96,.80,n.y)+.30*(n2(vP.xz*3.1+5.)-.5)+.42*smoothstep(1.45,2.25,abs(dot(vP.xz,normalize(uLD.xy))-uLD.z)));c=mix(c,mix(vec3(52.,86.,36.),vec3(120.,138.,62.),clamp(.6*n2(vP.xz*.9)+.55*n2(vP.xz*4.3)-.1+.2*(h-.5)*aa,0.,1.))*(.60+.55*n2(vP.xz*2.1+3.)),gr*.85);col=D(c.r,c.g,c.b)*(SKYL*(.66+.34*n.y)+SUNL*cl*max(dot(mix(n,sn,aa),uSun),0.)+.06);}
 
 if(m==10){vec2 q=abs(n.y)>.7?vP.xz:vec2(dot(vP.xz,normalize(vec2(-n.z,n.x))),vP.y);q*=vec2(1.05,2.0);float row=floor(q.y);q.x+=.5*mod(row,2.)+.3*h12(ivec2(int(int(row)),int(5)));vec2 id=floor(q),e=min(fract(q),1.-fract(q))/vec2(1.05,2.0);float j=smoothstep(.012,.05,min(e.x,e.y)),h=h12(ivec2(id)+11);c*=mix(.42,1.,j)*(.78+.40*h)*(.80+.40*fbm2(vP.xz*3.+vP.y*3.,3));c=mix(c,vec3(86.,116.,58.),smoothstep(.50,.74,fbm2(vP.xz*.9+vP.y*.8+4.,4))*.65);if(abs(n.y)<.7)c*=.72+.42*n2(vec2(q.x*2.6,vP.y*.22));else{float e_=abs(dot(vP.xz,uLD.xy)-uLD.z),g_=fbm2(vP.xz*2.3+7.,3);c=mix(c,vec3(96.,84.,62.)*(.7+.6*g_),.8*smoothstep(2.35,2.85,e_+1.1*(g_-.5)));c=mix(c,vec3(82.,112.,46.)*(.7+.6*g_),.9*smoothstep(2.6,2.95,e_+1.2*(g_-.5)));} 
  col=D(c.r,c.g,c.b)*(SKYL*(.66+.34*n.y)+SUNL*cl*max(dot(n,uSun),0.)+.06);}
 
 if(m==6){float px=fwidth(vP.x)+fwidth(vP.z),w1=smoothstep(1.2,.25,px),w2=smoothstep(.30,.06,px),gu=smoothstep(.35,.70,n2(vP.xz*.16+uT*vec2(.10,.07)));vec2 q=vP.xz;
  vec2 wv=vec2(n2(q*1.3+uT*.55)-.5,n2(q*1.3+vec2(7.,3.)-uT*.5)-.5)*.06*w1+vec2(n2(q*5.1-uT*1.1)-.5,n2(q*5.1+vec2(3.,9.)+uT*1.2)-.5)*.10*w2;wv*=.35+1.1*gu;vec3 wn=normalize(vec3(wv.x,1.,wv.y)),r=reflect(-v,wn);r.y=abs(r.y);
  float el=degrees(asin(clamp(r.y,0.,1.))),az=atan(r.x,-r.z),top_=6.5+7.*n2(vec2(az*4.,1.))+1.6*n2(vec2(az*46.,4.));vec3 sk=mix(tsky(r),D(238.,242.,248.),.75*smoothstep(.48,.66,fbm2(vec2(az*3.2,el*.085)+5.,3))*smoothstep(top_,top_+7.,el));
  
  if(uLvK.z>0.)sk=mix(lvMirror(normalize(vec3(dot(uLvR.xy,r.xz),r.y+.005,dot(uLvR.zw,r.xz))),.35),D(150.,196.,226.),.10);
  vec3 hl=mix(D(34.,78.,66.),D(86.,138.,170.),smoothstep(1.,top_,el));col=mix(hl,sk,smoothstep(top_-.8,top_+1.2,el));col=mix(col,sk,.16*gu);
  float fr=.03+.97*powabs_(1.-max(dot(v,wn),0.),4.2);vec3 bed=mix(D(74.,82.,52.),D(40.,70.,58.),n2(q*.3))*(SKYL+SUNL*.35*cl);col=mix(bed,col,clamp(fr*1.15+.06,0.,1.));col+=vec3(2.,1.9,1.7)*powabs_(max(dot(r,uSun),0.),220.)*cl;}
 if(m==5){float t=fbm2(vP.xz*.045+vP.y*.11,4);col*=.55+.9*t;}
 if(m==3||m==4)col=vec3(2.6,.16,.08)*(.25+.75*smoothstep(-.35,.35,sin(uT*3.14+(m==3?0.:3.14))));
 oC=vec4(haze(col,vP),1.);
ALBEDO=oC.rgb;
}
