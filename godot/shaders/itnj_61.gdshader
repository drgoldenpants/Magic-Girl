// made by tools/convert.mjs from the painter "itnj" of the browser game
shader_type spatial;
render_mode unshaded,cull_disabled,fog_disabled,shadows_disabled,skip_vertex_transform,alpha_to_coverage;
#define shade_(S,q) step((q).z,textureLod(S,(q).xy,0.).r)
float powabs_(float a,float b){return pow(abs(a),b);}
vec2 powabs_(vec2 a,vec2 b){return pow(abs(a),b);}
vec3 powabs_(vec3 a,vec3 b){return pow(abs(a),b);}
vec4 powabs_(vec4 a,vec4 b){return pow(abs(a),b);}
uniform mat4 uVP;
uniform mat4 uPVP;
uniform vec4 uCr;
uniform vec4 uTr;
uniform vec4 uTq;
uniform vec3 uEye;
uniform sampler2D uLvD : filter_linear,repeat_disable;
uniform vec4 uLvW;
uniform vec4 uLvR;
uniform vec3 uHz;
uniform vec3 uMs;
uniform vec3 uMv;
uniform vec3 uSunD;
uniform vec3 uSunC;
uniform float uSh;
uniform sampler2D uTS : filter_nearest,repeat_disable;
uniform mat4 uTM;
uniform float uNew;
uniform float uJT;
uniform vec3 uTon;
uniform vec3 uAl[32];
uniform vec4 uPr[32];
uniform float uT;
uniform sampler2D uTx : filter_linear_mipmap,repeat_disable;
uniform sampler2D uNz : filter_linear,repeat_enable;
uniform bool uWave=true;
uniform mat4 uNode;
uniform vec2 uThinOut=vec2(1000.,1.);
varying vec3 vP;
varying vec3 vN;
varying vec3 vR;
varying flat int vM;
varying flat int vK;
varying flat float vE;
varying vec2 vY;
varying vec4 vB;
varying vec4 vC;
varying vec4 vPC;
vec3 v_rod(vec3 p,int m,vec2 c){if(m<12||m>14)return p;if(p.x<0.)c=vec2(-c.y,c.x);float w=m==14?clamp((p.z+13.6)/5.15,0.,1.):1.;return p+vec3(0.,c.x*.32*w,c.y*.32);}
vec3 v_put(vec3 p,int k,vec4 t){if(k>0)return vec3(p.xy,-.78+(p.z+.78)*t.y);if(p.z>-.2)return p+vec3(0.,0.,t.x);p=vec3(p.xy,p.z+.78)*t.w;float c=cos(t.z),s=sin(t.z);return vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s-.78);}
const vec3 v_AX[12]=vec3[12](vec3(-6.50,.86,.89),vec3(-8.45,.86,.89),vec3(-10.40,.86,.89),vec3(-12.35,.86,.89),vec3(-3.90,.52,.55),vec3(-16.60,.46,.49),vec3(1.75,.46,.5),vec3(3.65,.46,.5),vec3(9.05,.46,.5),vec3(10.95,.46,.5),vec3(16.55,.46,.5),vec3(18.25,.46,.5));
vec3 v_turn(vec3 p,vec3 a,vec2 c){if(a.z<.8)c=vec2(2.*c.x*c.y,c.y*c.y-c.x*c.x);vec2 q=vec2(p.z-a.x,p.y-a.y);return vec3(p.x,a.y+q.x*c.x+q.y*c.y,a.x+q.x*c.y-q.y*c.x);}
float h13(ivec3 p){uint n=uint(p.x)*1597334673u^uint(p.y)*3812015801u^uint(p.z)*2798796415u;n=(n^(n>>15u))*2246822519u;return float((n^(n>>13u))>>8u)*5.9604645e-8;}
float n3(vec3 x){vec3 i=floor(x),f=x-i;f=f*f*(3.-2.*f);vec2 r=textureLod(uNz,(i.xy+vec2(37.,91.)*i.z+f.xy+.5)/256.,0.).rg;return mix(r.x,r.y,f.z);}
float n2(vec2 x){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);return textureLod(uNz,(i+f+.5)/256.,0.).r;}
const mat2 R2=mat2(vec2(.8,.6),vec2(-.6,.8));
vec3 D(float r,float g,float b){vec3 y=min(powabs_(vec3(r,g,b)/255.,vec3(2.2)),.985);vec3 a=2.43*y-2.51,q=.59*y-.03,c=.14*y;return(-q-sqrt(max(vec3(0.),q*q-4.*a*c)))/(2.*a);}
vec3 D(int r,int g,int b){return D(float(r),float(g),float(b));}
vec3 leafPaint(vec3 c){
 float g=max(c.g,0.);
 float leaf=smoothstep(.05,.32,(g-max(c.r,.94*c.b))/max(g,.016));
 float sky=smoothstep(.065,.110,g),sun=smoothstep(.165,.240,g);
 float tone=.043+.089*sky+.139*sun+.153*smoothstep(.33,.49,g);
 float dab=clamp(tone/max(g,.016)-1.,-.16,.16);
 return c*(1.+dab*.45*leaf*smoothstep(.008,.045,g)*(1.-smoothstep(.42,.62,g)));
}
vec3 haze(vec3 c,float d,float m){c=mix(uHz,leafPaint(c),exp(-d*.00042-.0000014*d*d));float t=1.-exp(-m);return mix(c,mix(uMv,uMs,smoothstep(.15,.85,t)),t);}
float tsh(vec4 FC_,vec3 p,float r){vec3 s=(uTM*vec4(p,1.)).xyz*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;float a=6.283*fract(52.98*fract(dot(FC_.xy,vec2(.0671,.00584)))),v=0.;for(int i=0;i<5;i++){float f=sqrt((float(i)+.5)/5.),b=a+float(i)*2.4;v+=shade_(uTS,vec3(s.xy+vec2(cos(b),sin(b)*2.)*f*r,s.z-.0012));}return v/5.;}
vec3 env(vec3 d,float r){float b=.06+r*.6;vec3 s=mix(D(222,220,228)*.80,D(140,164,212)*.9,smoothstep(.05,.9,d.y));{float k=max(dot(d,uSunD),0.);s+=vec3(1.,.97,.96)*(.5*powabs_(k,mix(26.,5.,r))+.12*powabs_(k,3.));}s*=.85+.45*smoothstep(-.2,.6,d.x*.6-d.z*.5);vec3 g=mix(D(134,142,150),D(56,66,66),smoothstep(-.02,-.5,d.y));return mix(s,g,smoothstep(b,-b,d.y));}
float vis(vec3 d,inout vec3 gm,inout vec3 gp){return dot(d*d,mix(gm,gp,step(0.,d)));}
vec2 riv(vec2 p,vec4 ys,float seam,float ph){const float s=.112,r=.0175;vec2 b=vec2(9.);for(int i=0;i<4;i++){vec2 d=vec2((fract(p.x/s)-.5)*s,p.y-ys[i]);if(dot(d,d)<dot(b,b))b=d;}if(seam>0.){float x=(fract(p.x/seam+ph)-.5)*seam;x=abs(x)-.042;vec2 d=vec2(x*sign(fract(p.x/seam+ph)-.5),(fract(p.y/s)-.5)*s);if(dot(d,d)<dot(b,b))b=d;}return b/r;}
float ggx(float nh,float a){float q=nh*nh*(a*a-1.)+1.;return a*a/(3.1416*q*q+1e-6);}
void vertex(){mat4 VP_=PROJECTION_MATRIX*VIEW_MATRIX*uNode;vec3 aP=vec3(CUSTOM0.x,CUSTOM0.y,CUSTOM0.z);vec3 aN=vec3(CUSTOM0.w,CUSTOM1.x,CUSTOM1.y);vec4 aA=vec4(CUSTOM1.z,CUSTOM1.w,CUSTOM2.x,CUSTOM2.y);vec4 aB=vec4(CUSTOM2.z,CUSTOM2.w,CUSTOM3.x,CUSTOM3.y);
for(int once_=0;once_<1;once_++){int m=int(aA.x+.5),k=m/64;m-=k*64;vM=m;vK=k;vE=aA.w;vN=aN;vY=aA.yz;vB=aB;vR=aP-vec3(0.,0.,k==2?7.64:0.);if(k>0&&uTr.y<.02){vP=aP;vC=vPC=vec4(0.,0.,1.,1.);POSITION=vec4(0.,0.,2.,1.);break;}vP=v_rod(aP,m,uCr.xy);vec3 o=v_rod(aP,m,uCr.zw);if(m==11){vec3 a=v_AX[0];for(int i=1;i<12;i++)if(abs(aP.z-v_AX[i].x)<abs(aP.z-a.x))a=v_AX[i];vec2 c=aP.x<0.?vec2(-uCr.y,uCr.x):uCr.xy,d=aP.x<0.?vec2(-uCr.w,uCr.z):uCr.zw;vP=v_turn(aP,a,c);o=v_turn(aP,a,d);vN=v_turn(aN+vec3(0.,a.yx),a,c)-vec3(0.,a.yx);vR=vP;vY=(aP.zy-a.xy)/a.z;vE=a.z;}
 
 if(k==0)if(m==23||(m==3&&abs(abs(aP.x)-.955)<.135&&abs(aP.y-3.985)<.135&&aP.z<-1.3&&aP.z>-1.63)){vP+=vec3(sign(aP.x)*.16,.06,.42);o=vP;}
 if(m==6&&abs(aP.z-.10)<.05&&aP.y>3.55&&aP.y<3.94)vP=o=vec3(0.,3.2,.10);
 vP=v_put(vP,k,uTr);o=v_put(o,k,uTq);vC=(PROJECTION_MATRIX*(VIEW_MATRIX*(uNode*vec4(vP,1.))));vPC=uPVP*vec4(o,1.);POSITION=vC;}
}
void fragment(){vec4 FC_=FRAGCOORD;vec4 oC=vec4(0.);vec4 oV=vec4(0.);
for(int once_=0;once_<1;once_++){vec3 gp=vec3(float(0));vec3 gm=vec3(float(0));int m=vM;vec3 n=normalize(vN),v=normalize(uEye-vP);if(!(!FRONT_FACING))n=-n;float nv=dot(n,v);if(nv<.03){n=normalize(n+v*(.03-nv));nv=.03;}
 if(m==29){if(dot(vN,uEye-vP)<0.)discard;vec2 q=vec2(vR.z+1.84,vR.y-3.72);float w=length(max(abs(q)-vec2(.30,.21),0.))-.07;vec3 d=normalize(vP-uEye);float k=n3(d*7.+3.)*.6+n3(d*19.)*.4;vec3 c=mix(D(84,146,136),D(172,206,198),smoothstep(.32,.60,k+.08));if(vR.x<0.&&q.x<-.17)c=mix(D(120,96,54),D(186,166,112),smoothstep(-.42,-.12,q.x+.03*sin(q.y*30.)));
  oC=vec4(mix(D(9,6,12),c,smoothstep(.012,-.012,w)),1.);break;}
 vec3 al=uAl[m],em=vec3(0.);vec4 pr=uPr[m];if(m==31){if(vE>2.5)al=D(226,222,216);else if(vE>1.5)al=D(60,44,34);else if(vE>.5)al=D(150,16,14);}float ro=pr.x,f0=pr.y;float rao=1.;
 if((m==24||m==16||m==27)&&abs(n.x)>.8){vec2 b=m==24?riv(vR.zy,vec4(3.605,3.41,1.275,4.10),1.62,.12):m==16?riv(vR.zy,vec4(1.27,3.90,2.62,2.62),3.27,.30):riv(vR.zy,vec4(1.17,3.80,3.80,3.80),0.,0.);float l=length(b),px=length(fwidth(vP));float f=smoothstep(.022,.006,px);if(l<1.)n=normalize(n+vec3(0.,b.y,b.x)*1.1*f);rao=1.-.45*f*smoothstep(1.7,1.,l)*step(1.,l);al*=1.+.25*f*step(l,1.);
  if(m==24&&vR.z>1.45&&vR.z<11.25&&vR.y>2.262&&vR.y<2.593){float u=(vR.z-1.45)/9.8;if(vR.x>0.)u=1.-u;float t=texture(uTx,vec2(u,(2.593-vR.y)/.331)).r,g=n3(vR*vec3(1.,5.,2.3))*.6+n3(vR*vec3(1.,30.,14.))*.4;al=mix(D(92,64,46),D(164,116,78),smoothstep(.35,.65,t)*.75)*(.6+.8*g);}}
 float px=length(fwidth(vP));float lime=0.,wet=0.;
 if(m==27&&abs(n.x)>.8){float r=(vR.y-1.47)/.349,row=floor(r),y=fract(r),u=vR.z*.42+h13(ivec3(int(int(row)+9),int(3),int(vR.x<0.?1:2)))*3.,b=floor(u),q=fract(u),e=min(q,1.-q)/.42,t=h13(ivec3(int(int(row)+9),int(int(b)+40),int(vR.x<0.?5:6))),t2=h13(ivec3(int(int(row)+9),int(int(b)+40),int(8)));
  float gk=smoothstep(.016,.004,px),g=mix(.5,n3(vec3(vR.z*1.7+t*9.,vR.y*52.,t*7.)),gk),gg=n3(vec3(vR.z*.9+t*5.,vR.y*13.,t*3.));
  al*=vec3(1.24,.90,.74)*(.80+.42*t);al=mix(al,al*vec3(1.22,.92,.80),t2*.55);al*=.74+.34*g+.22*gg;
  
  float w=n3(vec3(vR.z*3.1,vR.y*9.,t*11.))*.6+n3(vec3(vR.z*11.,vR.y*34.,2.))*.4,k=smoothstep(.60,.72,w+.16*smoothstep(.22,.02,y)+.10*smoothstep(.10,.0,e));al=mix(al,mix(D(118,98,88),D(168,148,132),g),k*.75);ro=mix(ro,.8,k);
  
  float jw=.0045+px*.6;al*=1.-.75*smoothstep(jw+px,jw-px*.4,e)*min(1.,.012/px);
  vec2 d=vec2((fract(vR.z/.61)-.5)*.61,(abs(y-.5)-.30)*.349);float l=length(d)/.0105,f=smoothstep(.014,.005,px);if(l<1.){n=normalize(n+vec3(0.,sign(y-.5)*d.y,d.x)*60.*f);al=mix(al,D(96,84,82),.8*f);}else al*=1.-.35*f*smoothstep(1.9,1.,l);
  al=mix(al,D(70,40,28),.42*f*smoothstep(.016,.0,abs(d.x))*smoothstep(.0,.05,.80*.349-y*.349)*step(y,.8)*n3(vec3(vR.z*40.,vR.y*6.,4.)));}
 if((m==24||m==16)&&abs(n.x)>.8){ 
  vec2 q=vR.zy;float a=n3(vec3(q*vec2(1.9,2.3),1.)),b=n3(vec3((q+vec2(.06,0.))*vec2(1.9,2.3),1.)),c=n3(vec3((q+vec2(0.,.06))*vec2(1.9,2.3),1.));n=normalize(n+vec3(0.,a-c,a-b)*.35);
  float st=n3(vec3(q.x*13.,q.y*.8,3.))*.65+n3(vec3(q.x*37.,q.y*1.7,5.))*.35*smoothstep(.02,.006,px)+.17*smoothstep(.02,.006,px);
  lime=smoothstep(.56,.82,st)*smoothstep(3.62,3.0,q.y)*smoothstep(1.2,2.2,q.y);wet=smoothstep(.44,.22,st);al=mix(al,D(168,160,152),lime*.34);al*=1.-.30*wet;ro=clamp(ro-.10*wet+.16*lime,.12,.9);f0+=.03;}
 
 if(m==25&&n.y>.3){float a=n3(vec3(vR.x*7.,2.,vR.z*.55))*.6+n3(vec3(vR.x*23.,5.,vR.z*2.1))*.4,b=n3(vec3(vR.x*2.3,9.,vR.z*1.7)),c=n3(vR*vec3(15.,3.,15.));al*=.78+.42*a;float e=abs(b-.5);al=mix(al,D(164,152,142),.20*smoothstep(.045,.0,e)*(.4+.6*c));al=mix(al,D(104,72,56),.42*smoothstep(.58,.76,b*.6+c*.4));
  wet=smoothstep(.47,.36,b)*.8+.7*smoothstep(1.25,.5,length((vR.xz-vec2(0.,10.55))*vec2(1.,.75))+.5*c);al*=1.-.24*min(wet,1.);ro=clamp(ro-.08*min(wet,1.)+.12*(c-.5),.14,.9);}
 
 if(m==11){float e=length(vY),pe=px/vE,k=smoothstep(.91-pe,.93+pe,e),N=vE>.8?16.:10.;al=mix(al*1.25,D(178,172,168),k*.75);f0=mix(f0,.4,k);ro=mix(ro,.34,k);al*=1.-.55*smoothstep(.030+pe,.0,abs(e-.895));al=mix(al,D(112,94,80),.16*smoothstep(.25,.85,e)*(1.-k));
  
  if(abs(vN.x)>.5){float q=(fract(atan(vY.y,vY.x)/6.2832*N)-.5)*6.2832/N*e,w=mix(.052,.034,e),g=smoothstep(w-pe,w+pe,abs(q))*smoothstep(.30-pe,.34+pe,e)*smoothstep(.84+pe,.80-pe,e);if(vE>.8)g*=smoothstep(.02,-.02,vY.x*.94-.0+vY.y*.34-.50);al*=1.-.93*g;f0*=1.-.95*g;rao*=1.-.75*g;}}
 if(m<3){float th=atan(vR.x,vR.y-3.28),st=n3(vec3(th*1.7,vR.z*11.,1.3))*.6+n3(vec3(th*3.1,vR.z*27.,2.))*.4,a=n3(vec3(th*3.3,vR.z*1.5,1.)),b=n3(vec3(th*3.3,vR.z*1.5+.16,1.)),c=n3(vec3(th*3.3+.16,vR.z*1.5,1.));n=normalize(n+(vec3(0.,0.,1.)*(a-b)+vec3(n.y,-n.x,0.)*(a-c))*.42);
  float lo=smoothstep(.95,.1,n.y);lime=smoothstep(.57,.80,st)*lo;wet=smoothstep(.44,.24,st)*lo;al=mix(al,D(150,142,136),lime*(m==0?.26:.12));al*=(1.-.35*wet)*(.80+.40*a);ro=clamp(ro+.14*lime-.06*wet+.10*(st-.5),.14,.9);
  if(m==0&&n.y>-.6){float z=vR.z+4.62;for(int i=0;i<4;i++){float q=abs(z+2.72*float(i)+.0);if(q<.16){vec2 d=vec2((fract(th*1.24/.084)-.5)*.084,abs(q-.075)<.05?q-.075:9.);float l=length(d)/.0155,f=smoothstep(.020,.006,px);if(l<1.)n=normalize(n+(vec3(0.,0.,1.)*d.y*sign(z+2.72*float(i))+vec3(n.y,-n.x,0.)*d.x)*62.*f);else al*=1.-.4*f*smoothstep(1.7,1.,l);}}}}
 
 {float k=smoothstep(2.1,1.0,vR.y)*(.35+.65*n3(vR*vec3(3.,5.,2.1)))*step(.4,abs(n.x));if(m==27||m==24||m==16||m==3||m==6||m==11)al=mix(al,D(138,120,106),k*.42);}
 vec3 Tp=vec3(vB.x,vY.x,vB.z),Tm=vec3(vB.y,vY.y,vB.w);if(m==11){Tp=vec3(.80,.50,.62);Tm=vec3(.80,.30,.62);}if(uJT>0.){Tp=clamp(Tp,0.,1.);Tm=clamp(Tm,0.,1.);} Tp*=Tp*.5;Tm*=Tm*.5;{vec3 q=n*n,c=.75*n-.25*q*n,w=(1.+q)*.25;gp=clamp(Tp/max(w*(.5+c),.014),0.,1.);gm=clamp(Tm/max(w*(.5-c),.014),0.,1.);}
 
 float g1=n3(vR*vec3(2.1,.9,1.7)),g2=n3(vR*vec3(9.,2.2,7.)),g3=n3(vR*31.);if(m==22||m==4)al*=.6;float ds=pr.z*(.55*g1+.30*g2+.15*g3)*(.55+.45*max(n.y,0.));bool top=(m==25||m==30||m==15)&&n.y>.4;al=mix(al*(top?.94+.1*g2:.72+.5*g2)*vec3(1.,.96,.93),D(136,128,124),ds*.30);if(m==24||m==26||m==27||m==16||m==25||m==30||m<3){float w=n3(vR*vec3(1.3,2.4,1.1)+7.)*.55+g2*.28+g3*.17;float rf=top?.12:1.;al=mix(al,D(92.,62.,48.),.36*rf*smoothstep(.50,.70,w)*(m<3?.35:1.));al*=1.-.45*rf*smoothstep(.50,.36,w);}ro=clamp(ro+(g2-.5)*(top?.08:.30)+ds*.12,.08,.95);
 if(m==27||m==24||m==31&&vE<.5){float board=floor(vR.y*5.);float streak=n3(vec3(vR.z*.88,vR.y*17.,board));al*=mix(vec3(1.),vec3(1.30,1.00,.84)*(.84+.36*streak),uNew);}
 float sunny=0.;if(uNew>0.&&(m==27||m==24||m==31&&vE<.5)){float row=floor(vR.y*5.),q=n2(vec2(vR.z*.34+vR.y*.45,3.)),b=n2(vec2(vR.z*.75+row*3.7,row*1.9));sunny=(m==24?.30:.72)*smoothstep(.50,.66,.50*q+.50*b+.16*(n2(vec2(vR.z*4.,vR.y*40.))-.5))*smoothstep(.2,.7,abs(n.x)+max(n.y,0.));}
 float nk=min(.25,.4*(dot(dFdx(n),dFdx(n))+dot(dFdy(n),dFdy(n))));float a=sqrt(ro*ro*ro*ro+nk);
 vec3 up=D(200,206,226)*.82,sd=D(160,148,142)*.62,dn=D(92,86,82)*.6;vec3 col=al*(up*(Tp.y)+sd*(Tp.x*1.1+Tm.x*.8+Tp.z*.8+Tm.z)+dn*Tm.y);
 float sh=m==17?1.:tsh(FC_,vR+n*.012,.0011),nl=max(dot(n,uSunD),0.);col*=mix(vec3(1.),vec3(.62,.70,.88),uNew);col+=al*uSunC*nl*sh*mix(1.,1.45,uNew)+al*vec3(1.05,.72,.62)*sunny*uNew;
 vec3 h=normalize(uSunD+v),R=reflect(-v,n);float nh=max(dot(n,h),0.),fr=powabs_(1.-nv,5.);vec3 F0=f0>.2?mix(vec3(f0),al*1.6,.6):vec3(f0);
 vec3 sp=uSunC*9.*nl*sh*(F0+(1.-F0)*powabs_(max(1.-max(dot(v,h),0.),0.),5.)*(1.-ro))*ggx(nh,a)*.25/max(.12,mix(nv,1.,.4)*mix(nl,1.,.4));sp=min(sp,vec3(9.));
 sp+=vec3(.5,.28,.12)*sunny*uNew*powabs_(1.-ro,2.)*(.25+.75*fr);sp+=env(R,ro)*(F0+(max(vec3(1.-ro),F0)-F0)*fr*.8)*vis(R,gm,gp);col+=sp;col*=rao;if((m==24||m==26)&&vR.x>0.&&vN.y<.7)col*=uTon.x;else if(m<3)col*=uTon.z;else if(vK==1&&(m==25||m==30))col*=uTon.y;if(vN.x<-.5&&vR.x<0.&&(m==24||m==27))col*=vec3(.92,.84,.76);
 {
  float u=smoothstep(2.25,1.7,vR.y)*(m==24||m==27||m==16?.25:1.);if(u>0.){vec3 B=mix(D(232,208,180),D(206,214,220),smoothstep(.3,-.3,n.x))*(.17+.30*max(-n.y,0.));col+=al*B*u*rao*(max(n.x,0.)*mix(gp.x,1.,.35)+.35*max(-n.y,0.)+.25*abs(n.z));col+=B*F0*u*.8*rao;}
  float w=smoothstep(.05,-.6,n.x),o=gm.x*w;vec3 L=mix(D(206,210,208)*.44,D(190,204,222)*.66,smoothstep(-.5,.7,n.y));col+=al*L*o*rao*1.05;col+=mix(D(198,206,210),D(176,198,222),smoothstep(-.1,.5,R.y))*(f0>.2?F0*.45:F0+.35*fr*(1.-ro))*vis(R,gm,gp)*w*.62;}
 if(m==23)em=D(247,238,216);if(m==20)em=vec3(2.6,.62,.10);if(m==31&&vE>.5&&vE<2.5){em=vE<1.5?vec3(2.3,.10,.05)*(.55+.45*nv):mix(vec3(.92,.47,.16),vec3(2.35,1.10,.24),uNew)*(mix(.35,.59,uNew)+.85*smoothstep(.25,.75,n3(vR*vec3(6.,3.,6.)+3.)))*(.6+.4*nv)*(.80+.20*sin(vR.x*95.));col*=.5;}if(m==17){col=mix(col,env(R,.05)*(.10+.6*fr),.7);}
 float d=length(uEye-vP);oC=vec4(haze(col+em,d,0.),m==17?.34:1.);}
ALBEDO=oC.rgb;ALPHA=oC.a;ALPHA_SCISSOR_THRESHOLD=.35;ALPHA_ANTIALIASING_EDGE=.30;ALPHA_TEXTURE_COORDINATE=vec2(0.);
}
