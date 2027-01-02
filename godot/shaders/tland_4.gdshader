// made by tools/convert.mjs from the painter "tland" of the browser game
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
uniform vec2 uRing[8];
uniform vec4 uIdle;
uniform sampler2D uGS : filter_nearest,repeat_disable;
uniform mat4 uGM;
uniform sampler2D uPmA : filter_linear_mipmap,repeat_disable;
uniform sampler2D uPmB : filter_linear_mipmap,repeat_disable;
uniform sampler2D uPmC : filter_linear_mipmap,repeat_disable;
uniform sampler2D uPmD : filter_linear_mipmap,repeat_disable;
uniform vec3 uHer;
uniform float uMagic;
uniform float uLow;
uniform sampler2D uDap : filter_linear,repeat_disable;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec3 vP;
varying vec3 vN;
varying vec2 vS;
float h12(ivec2 p){uint n=uint(p.x)*1597334673u^uint(p.y)*3812015801u;n=(n^(n>>15u))*2246822519u;return float((n^(n>>13u))>>8u)*5.9604645e-8;}
float n2(vec2 x){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}
const mat2 R2=mat2(vec2(.8,.6),vec2(-.6,.8));
float fbm2(vec2 p,int n){float a=.5,s=0.;for(int i=0;i<n;i++){s+=a*n2(p);p=R2*p*2.03+17.;a*=.5;}return s;}
vec3 D(float r,float g,float b){vec3 y=min(powabs_(vec3(r,g,b)/255.,vec3(2.2)),.985);vec3 a=2.43*y-2.51,q=.59*y-.03,c=.14*y;return(-q-sqrt(max(vec3(0.),q*q-4.*a*c)))/(2.*a);}
float lvSun(vec2 p){return uLvW.w>0.?1.-uLvW.w*textureLod(uLvD,vec2(dot(uLvR.xy,p),dot(uLvR.zw,p))*uLvW.z+uLvW.xy,0.).r:1.;}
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
float dappleNear(vec3 p,float away){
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
float dapple(vec3 p,float away){if(away<9.)return dappleNear(p,away);vec2 s=normalize(uSun.xz),g=p.xz-uSun.xz/max(uSun.y,.25)*max(p.y,0.);vec2 h=vec2(dot(g,s)*clamp(uSun.y,.45,1.),dot(g,vec2(-s.y,s.x)));vec3 m=textureLod(uDap,h/140.+.5,0.).rgb;return mix(mix(m.r,m.g,smoothstep(10.,26.,away)),m.b,smoothstep(34.,85.,away));}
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
float tk(float a){return floor(a*uIdle.z+.5)*uIdle.x;}
float breezeF(vec2 p,float t){float late=sin(dot(floor(p*2.3),vec2(12.9,78.2)))*.45;float w=dot(p,vec2(.55,.34))-t*2.1+1.9*sin(p.x*.23-p.y*.17)+late;
 float g=.5+.5*sin(w);return g*g*(.55+.45*sin(dot(p,vec2(-.13,.19))+t*.47))+.18*(.5+.5*sin(w*2.7+1.3));}
float breezeI(vec2 p,float t){float late=sin(dot(floor(p*2.3),vec2(12.9,78.2)))*.45;float w=dot(p,vec2(.55,.34))-t*2.1+1.9*sin(p.x*.23-p.y*.17)+late;
 float g=.5+.5*sin(w-tk(2.1));return g*g*(.55+.45*sin(dot(p,vec2(-.13,.19))+t*.47+tk(.47)))+.18*(.5+.5*sin(w*2.7+1.3-tk(5.67)));}
float breeze(vec2 p,float t){return uIdle.y>0.?mix(breezeF(p,t),1.3*breezeI(p,t),uIdle.y):breezeF(p,t);}
float herShade(vec2 g,vec3 her,vec3 sun){vec2 sd=normalize(sun.xz),r=g-her.xz;float u=dot(r,-sd),v=r.x*sd.y-r.y*sd.x;if(u<0.)return 0.;float h=u*max(sun.y/length(sun.xz),.30),soft=.06+u*.012;
 float body=smoothstep(her.y-.24-soft,her.y-.24+soft,h)*smoothstep(her.y+.98+soft,her.y+.98-soft,h),w=mix(.34,.15,smoothstep(her.y+.3,her.y+.85,h));
 float stick=smoothstep(her.y-.04-soft,her.y-.04+soft,h)*smoothstep(her.y+.10+soft,her.y+.10-soft,h)*smoothstep(.62,.45,abs(v));
 return max(body*smoothstep(w+soft*2.,w-soft*2.,abs(v)),stick)*smoothstep(30.,9.,u)*smoothstep(3.5,.9,her.y);}
float wake(vec2 p){float d=length(p),s=0.;for(int i=0;i<8;i++){float w=.22+uRing[i].x*.035,x=(d-uRing[i].x+w*1.9)/(w*1.3);s+=uRing[i].y*exp(-x*x)*step(.3,uRing[i].x);}return min(s,1.);}
float band(vec2 p){float d=length(p),s=0.;for(int i=0;i<8;i++){float b=i==6?1.:0.,x=(d-uRing[i].x)/(.22+uRing[i].x*.035+b*(.6+uRing[i].x*.08));s+=uRing[i].y*(1.-.72*b)*exp(-x*x);}return min(s,1.);}
vec2 wind(vec2 p){float d=length(p)+1e-3,s=0.;for(int i=0;i<8;i++){float x=(d-uRing[i].x)/(.45+uRing[i].x*.07);s+=uRing[i].y*exp(-x*x)*(x<0.?1.:.8);if(d<uRing[i].x)s+=uRing[i].y*.07*exp(-(uRing[i].x-d)*.25);}return p/d*s;}
float pathX(float z){return -.021*max(z,-40.);}
vec3 forkP(vec2 g){vec2 d=g-vec2(0.1806,-8.6000);const vec2 U=vec2(0.020995,-0.999780);const float L=31.4069;float s=dot(d,U),t=clamp(s/L,0.,1.),h=L*((t*t*t-2.*t*t+t)*0.000+(t*t*t-t*t)*0.000),k=(3.*t*t-4.*t+1.)*0.000+(3.*t*t-2.*t)*0.000;return vec3(s,(d.x*U.y-d.y*U.x-h)/sqrt(1.+k*k),mix(.70,2.15,smoothstep(5.,27.,s)));}
float forkE(vec2 g){vec3 q=forkP(g);return max(max(abs(q.y)-q.z,-q.x),q.x-32.41);}
float pathE(vec2 g){return min(abs(g.x-pathX(g.y))-.70,forkE(g))+.30*(n2(g*2.3)-.5)+.12*(n2(g*9.)-.5);}
float gtap(vec3 s){return shade_(uGS,s);}
float gsh(vec3 p,float r,float b){vec3 q=p+uSun*b,s=(uGM*vec4(q,1.)).xyz*.5+.5;float e=min(min(s.x,1.-s.x),min(s.y,1.-s.y));if(e<=0.||s.z>1.)return 1.;float k=r/44.,v=0.;
 v+=gtap(s)+gtap(s+vec3(.92,.38,0.)*k)+gtap(s+vec3(-.38,.92,0.)*k)+gtap(s+vec3(-.92,-.38,0.)*k)+gtap(s+vec3(.38,-.92,0.)*k)+gtap(s+vec3(.35,.35,0.)*k)+gtap(s+vec3(-.35,-.35,0.)*k)+gtap(s+vec3(-.40,.35,0.)*k);
 return mix(1.,v/8.,smoothstep(0.,.05,e));}
vec4 blooms(vec2 g,float S,float share,float seed){vec2 q=g*S,id=floor(q);float h=h12(ivec2(id)+int(seed));if(h>share)return vec4(0.);vec2 o=vec2(h12(ivec2(id)+int(seed)+5),h12(ivec2(id)+int(seed)+9))-.5,d=fract(q)-.5-o*.55;float r=.08+.10*fract(h*91.),aa=fwidth(q.x)*.8+.01,k=smoothstep(r+aa,r-aa,length(d));
 float t=fract(h*57.);vec3 c=t<.34?vec3(246.,244.,232.):t<.62?vec3(250.,214.,60.):t<.80?vec3(232.,120.,164.):t<.92?vec3(92.,112.,226.):vec3(236.,74.,52.);return vec4(c*(.86+.22*smoothstep(0.,r,length(d))),k);}
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec3 aP=vec3(CUSTOM0.x,CUSTOM0.y,CUSTOM0.z);vec3 aN=vec3(CUSTOM0.w,CUSTOM1.x,CUSTOM1.y);vec2 aS=vec2(CUSTOM1.z,CUSTOM1.w);
vP=aP;vN=aN;vS=aS;POSITION=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(aP,1.))));
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
vec3 p=vP,n=normalize(vN);bool strip=vS.x>2.; if(!strip&&p.z<3.18&&p.z>-12.78&&abs(p.x-pathX(p.z))<1.28)discard;vec2 sl_=clamp(vS,0.,1.); float ds=length(p-uEye),near=smoothstep(40.,6.,ds),mid=smoothstep(600.,80.,ds);vec2 g=p.xz,sd=normalize(uSun.xz);
 
 float a=fbm2(g*.021+3.,4),b=fbm2(g*.11,3),k=n2(g*.9),b2=fbm2(g*.31+11.,3);
 vec3 c=mix(vec3(62.,112.,46.),vec3(134.,164.,60.),smoothstep(.30,.66,a+.40*(b-.5)));c=mix(c,vec3(182.,190.,88.),smoothstep(.55,.74,fbm2(g*.047+19.,4))*.55);c=mix(c,vec3(48.,92.,44.),smoothstep(.56,.70,b2)*.55*mid);
 c*=.82+.36*b;c*=mix(1.,.76+.48*k,mid);
 {float fl=smoothstep(.47,.64,fbm2(g*.033+51.,3)),w=fwidth(g.x)+fwidth(g.y),far=smoothstep(.12,.55,w);vec3 tint=mix(vec3(236.,232.,206.),mix(vec3(240.,206.,84.),vec3(222.,136.,172.),step(.55,n2(g*.017+5.))),smoothstep(.4,.6,n2(g*.024+31.)));
  c=mix(c,tint,.20*fl*(.35+1.1*smoothstep(.35,.75,n2(g*1.9)))*mix(.35,1.,far));if(far<1.){for(int i=0;i<3;i++){vec4 f=blooms(g+float(i)*7.3,i==0?6.1:i==1?9.3:13.7,(.05+.36*fl)*(i==2?1.2:1.),float(i*41+3));c=mix(c,f.rgb,f.a*(1.-far)*.92*smoothstep(24.,48.,length(g))*smoothstep(9.,26.,ds));}}}
 
 {float sl=smoothstep(.02,.12,1.-n.y),tr=abs(fract(p.y*.62+fbm2(g*.05,3)*1.6)-.5);c=mix(c,vec3(150.,128.,92.),smoothstep(.07,.015,tr)*sl*.55*mid*smoothstep(.35,.6,n2(g*.06+3.)));}
 {vec2 q=g*.24,id=floor(q);float h=h12(ivec2(id)+77);if(h<.035){vec2 d=fract(q)-.5-(vec2(h12(ivec2(id)+3),h12(ivec2(id)+8))-.5)*.5;d*=vec2(1.,1.+h*5.);float r=.05+.9*h+.03*n2(g*5.),aa=fwidth(q.x)+.004,st=smoothstep(r+aa,r-aa,length(d)),lit=clamp(.55+dot(d/r,sd)*.6,0.,1.);c*=1.-.45*smoothstep(r*1.5,r*.8,length(d+sd*r*.35))*(1.-st);c=mix(c,mix(vec3(96.,100.,104.),vec3(206.,200.,188.),lit)*(.8+.4*fbm2(g*3.1,3)),st);}}
 
 float pe=pathE(g),aw=(fwidth(g.x)+fwidth(g.y))*.5,path=smoothstep(.02+aw,-.02-aw,pe)*smoothstep(-70.,-40.,g.y)*smoothstep(90.,40.,g.y),hol=1.,shd=1.,wet=0.;
 {float turf=1.-path;c*=mix(1.,.62+.76*fbm2(g*7.,3),near*turf);}
 
 if(uLow>0.){float k_=uLow*smoothstep(55.,8.,ds)*smoothstep(24.,46.,length(g))*(1.-path);vec3 gr=mix(vec3(52.,86.,36.),vec3(120.,138.,62.),clamp(.22+.75*(fbm2(g*1.9,3)-.2)+.35*(n2(g*7.)-.5),0.,1.));c=mix(c,gr*(.68+.46*n2(g*.7+9.)),.78*k_);}
 
 {float gd=smoothstep(40.,12.,length(g-vec2(0.,2.)));vec3 soil=mix(vec3(34.,46.,24.),vec3(74.,92.,40.),fbm2(g*3.3,3));soil=mix(soil,vec3(92.,74.,48.),smoothstep(.5,.8,n2(g*13.)*.5+n2(g*37.)*.5)*near);c=mix(c,soil,gd*.85);}
 {vec2 q=vec2((g.x-pathX(g.y))/2.6+.5,(3.2-g.y)/16.),dx=dFdx(q),dy=dFdy(q),hf=vec2(1.,.5);
   
   vec3 fk=forkP(g);vec2 fq=vec2(-fk.y*mix(.70/fk.z,1.,.35)/2.6+.5,.1+min(fk.x,14.)/16.),fx=dFdx(fq),fy=dFdy(fq);bool fo_=!strip&&forkE(g)<abs(g.x-pathX(g.y))-.70;float fa=fo_?1.-smoothstep(6.,13.,fk.x):1.; if(fo_){q=fq;dx=fx;dy=fy;}
   if(path>0.||strip){vec4 A=textureGrad(uPmC,q*hf,dx*hf,dy*hf),B=textureGrad(uPmD,q*hf,dx*hf,dy*hf);float k=smoothstep(0.,.05,q.y)*smoothstep(1.,.95,q.y);if(k>0.){A=mix(A,textureGrad(uPmA,q,dx,dy),k);B=mix(B,textureGrad(uPmB,q,dx,dy),k);}
   vec2 sl=(B.xy-.5)/.42;if(fo_)sl=vec2(sl.x*.753-sl.y*.658,sl.x*.658+sl.y*.753);float on=max(path,strip?1.:0.)*fa;n=normalize(vec3(n.x-sl.x*on,n.y,n.z-sl.y*on));hol=mix(1.,B.w,on);shd=mix(1.,B.z,path*fa);wet=A.a*path*fa;vec3 earth=A.rgb*255.;earth=mix(earth,mix(vec3(122.,98.,72.),vec3(156.,130.,100.),fbm2(g*1.7,3)),smoothstep(30.,60.,ds)*.6);if(fo_)earth=mix(earth,mix(vec3(180.,152.,115.),vec3(200.,174.,137.),smoothstep(.25,.8,n2(g*1.3+4.)))*(.92+.16*n2(g*4.6)),smoothstep(1.,12.5,fk.x)); c=mix(c,earth,path);}}
 c*=1.+.13*(breeze(g,uT)-.3)*(1.-path)*smoothstep(90.,25.,ds);
 
 vec2 wv=wind(g);float wl=length(wv);c*=1.-.30*wake(g)*smoothstep(60.,20.,ds);c=mix(c,c*1.25+vec3(62.,58.,36.),band(g)*mix(.3,.7,smoothstep(120.,25.,ds))*(1.-path*.55));
 
 float steep=strip?0.:smoothstep(.80,.62,normalize(vN).y+.10*(b2-.5));if(steep>0.){float u=dot(g,vec2(.6,.8));float s=fbm2(vec2(u*.22,p.y*1.7+1.6*n2(g*.21)),4),cr=smoothstep(.06,.0,abs(fract(u*.17+n2(vec2(u*.6,p.y*.35))*.8)-.5));vec3 r=mix(vec3(84.,88.,96.),vec3(190.,182.,168.),smoothstep(.28,.72,s))*(1.-.5*cr)*(.8+.4*n2(vec2(u*3.,p.y*4.)));r=mix(r,vec3(84.,122.,52.),smoothstep(.52,.68,fbm2(vec2(u*.5,p.y*.9)+7.,3)));float cl_=uLow*smoothstep(46.,12.,ds);if(cl_>0.){vec2 w=g+vec2(p.y*.55,-p.y*.38);float a1=fbm2(w*1.15+3.,4),a2=fbm2(w*vec2(4.6,3.9)+9.,3),a3=n2(w*17.),j1=abs(fbm2(w*.62+21.,3)-.5),j2=abs(fbm2(w*1.9+5.,3)-.5);vec3 q=mix(vec3(118.,116.,112.),vec3(204.,196.,176.),smoothstep(.30,.68,a1));q=mix(q,vec3(150.,134.,104.),.5*smoothstep(.50,.70,a2));q*=(.74+.40*a2+.16*a3);q*=1.-.34*smoothstep(.014,.002,j1)*smoothstep(.42,.60,a2)-.16*smoothstep(.014,.002,j2)*smoothstep(.45,.62,a1);q*=.80+.34*smoothstep(.40,.56,n2(w*vec2(9.,7.)+3.*a2))*(.6+.8*a3);float tu=smoothstep(.455,.515,fbm2(w*.34+13.,3)+.34*(a2-.5)+.22*(a3-.5));vec3 gr=mix(vec3(58.,92.,38.),vec3(136.,152.,66.),clamp(.15+.9*a2+.5*(a3-.5),0.,1.))*(.72+.5*n2(w*vec2(31.,9.)));r=mix(r,mix(q,gr,tu),cl_);}c=mix(c,r,steep);}
 
 float cs=uLvW.w>0.?lvSun(g):smoothstep(.34,.58,fbm2(g*.0085+vec2(7.,3.)+uT*.0011,3)),l=max(dot(n,uSun),0.)*1.12*sl_.x*mix(uLvW.w>0.?.34:.50,1.,cs)*gsh(p,.06,.02)*shd;
 vec3 lit=SUNL*l+SKYL*(.74+.26*n.y)*mix(.35,1.,hol);vec3 col=D(c.r,c.g,c.b)*lit;
 
 {float fn=n2(g*.55)*.6+n2(g*1.7)*.4;col=mix(mix(D(10.,34.,34.),D(34.,74.,46.),fn*fn*(.4+.9*l)),col,smoothstep(.15,.6,sl_.y+.35*(b-.5)));}
 col*=1.-.55*herShade(g,uHer,uSun);
 {float hh=max(uHer.y,.3);vec2 q=(g-uHer.xz)/vec2(.22+.20*hh,.55+.25*hh);col*=1.-exp(-dot(q,q))*.55*smoothstep(5.,.5,hh);
  vec2 q2=g-uHer.xz;col+=vec3(1.,.70,.30)*uMagic*(exp(-dot(q2,q2)/1.6)*.16+exp(-dot(q2,q2)/.4)*.14)+vec3(1.,.70,.30)*uMagic*band(g)*.13*smoothstep(60.,20.,ds);}
 oC=vec4(haze(col,p),1.);
ALBEDO=oC.rgb;
}
