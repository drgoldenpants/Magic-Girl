// ---------- the race cars of the one flight: the mesh of 21_car.js with a richer surface. Clear coat over the paint that mirrors what really stands beside the road (lamps, lit fronts of the houses, stands, boards,
// wet asphalt, sky and the nearest other cars), carbon with its weave, tyres with worn and shiny rings, brake discs that glow, a dark closed canopy; the front wheels steer, the body squats and leans ----------
const VS_RCAR=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aA;layout(location=4)in vec4 aT;uniform mat4 uVPo,uM,uPM,uPVPo;uniform float uDrop,uSquat,uSteer,uOpen,uSpin;uniform vec4 uHub,uHub0,uBody,uBody0;out vec3 vP,vR,vRN,vW;flat out int vM;out vec3 vA;out vec4 vT,vC,vPC;
// the springs (21e_race_ride.js): a wheel goes with its hub, its rubber is pressed flat on the road and bulges beside it; the arms bend along between hub and body; the body heaves, nods and leans, the rear wing shivers. h: hubs, b: body
vec3 ride(vec3 q,vec4 h,vec4 b,bool wh,int m){float s=sign(q.x),zc=q.z<-2.?-4.2:0.,u=q.z<-2.?(s<0.?h.z:h.w):(s<0.?h.x:h.y),ax=abs(q.x),by=b.x+b.y*(q.z+2.1)+b.z*q.x+b.w*smoothstep(.62,.78,q.y)*smoothstep(.25,.6,q.z);
 if(wh){vec2 d=vec2(q.y-.36,q.z-zc);float r=length(d);if(m==12||m==13){float on=step(1e-6,abs(u)),c=zc<-2.?.90:.86,p=max(0.,-(q.y+u)),lo=exp(-pow(max(q.y,0.)/.115,2.)),de=.8*clamp(.006-u,0.,.065);d*=1.+on*.007*smoothstep(.29,.36,r);q.yz=vec2(.36,zc)+d;q.x+=s*sign(ax-c)*de*lo*smoothstep(.10,.20,abs(ax-c))*(r<.345?1.:.55);q.y+=u;if(on>0.)q.y=.5*(q.y+sqrt(q.y*q.y+.00012));if(m==13)q.x+=s*.0022*lo*sign(ax-c);return q;}if(m==15){float a=uSpin,x=cos(a),y=sin(a);d=vec2(d.x*x+d.y*y,d.y*x-d.x*y);q.yz=vec2(.36,zc)+d;}q.y+=u;return q;}
 float w=smoothstep(.34,.57,ax)*smoothstep(.47,.34,abs(q.z-zc))*smoothstep(.70,.60,q.y);q.y+=mix(by,u,w);return q;}
void main(){vR=aP;vec3 q=aP;vM=int(aA.x+.5)-50;vRN=aN;q.y-=uDrop*step(.12,q.z)*smoothstep(.62,.80,q.y);bool wh=(abs(q.x)>.655||(vM==12||vM==13)&&abs(q.x)>.56)&&(length(vec2(q.y-.36,q.z))<.375||length(vec2(q.y-.36,q.z+4.2))<.375);
 /* no driver: the helmet's points make a dark closed canopy */if(vM==23){q=vec3(q.x*2.15,.595+(q.y-.608)*.86,-2.62+(q.z+2.507)*3.0);vRN=normalize(aN/vec3(2.15,.86,3.0));
  /* it slides forward and down under the nose (uOpen, 39p_letter.js) */if(uOpen>0.){vec3 c=vec3(0.,.70,-2.62);q=c+(q-c)*mix(1.,.62,uOpen);q.z-=1.05*uOpen;q.y-=.15*smoothstep(0.,.75,uOpen);}}else if(vM==11)q.y=min(q.y,.60);
 if(wh&&q.z<-3.){float s=sign(q.x),c=cos(uSteer),e=sin(uSteer);vec2 d=q.xz-vec2(s*.90,-4.2);q.xz=vec2(s*.90,-4.2)+vec2(c*d.x+e*d.y,-e*d.x+c*d.y);vRN.xz=vec2(c*vRN.x+e*vRN.z,-e*vRN.x+c*vRN.z);}
 if(!wh)q.y-=uSquat*.012*(q.z+1.9)*smoothstep(.0,.4,q.y);vec3 q0=ride(q,uHub0,uBody0,wh,vM);q=ride(q,uHub,uBody,wh,vM);vA=aA.yzw;vT=aT;vec4 w=uM*vec4(q,1.);vP=w.xyz;vC=uVPo*w;vPC=uPVPo*(uPM*vec4(q0,1.));gl_Position=vC;}`;
const FS_RCAR=G_NOISE+G_D+`
in vec3 vP,vR,vRN;flat in int vM;in vec3 vA;in vec4 vT,vC,vPC;uniform vec3 uAl[27];uniform vec4 uPr[27];uniform vec4 uLm[${NLM}];uniform int uLn;uniform vec3 uEyeC,uEyeO,uEp[3],uEm[3],uLC,uLw,uZen,uHzn,uGrd,uStd,uFwd;uniform vec3 uLampP;uniform mat4 uS0,uS1,uM;uniform sampler2DShadow uM0,uM1;uniform vec2 uKs;uniform float uLampI,uT;uniform vec4 uRow[2];uniform vec3 uTint,uDc[15];uniform vec4 uDr[5];uniform sampler2D uDec;
uniform float uCar,uNo,uBg,uDisc,uSpin,uArc;uniform vec4 uPt;uniform vec3 uTeam[3],uRd;uniform vec4 uNb[2];uniform vec3 uNc[2];
`+G_LIV+`layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
float shd(sampler2DShadow m,mat4 M,vec3 p){vec3 s=(M*vec4(p,1.)).xyz*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;float a=6.283*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),v=0.;for(int i=0;i<6;i++){float f=sqrt((float(i)+.5)/6.),b=a+float(i)*2.4;v+=texture(m,vec3(s.xy+vec2(cos(b),sin(b))*f*.0035,s.z-.0016));}return v/6.;}
vec3 gp,gm;float vis(vec3 d){return dot(d*d,mix(gm,gp,step(0.,d)));}
float ggx(float nh,float a){float q=nh*nh*(a*a-1.)+1.;return a*a/(3.1416*q*q+1e-6);}
float lobe(float nh,float a){float c=nh*nh,q=c*(a*a-1.)+1.;return (.85*exp((c-1.)/(c*a*a))/(c*c)+.15*a*a*a*a/(q*q))/(3.1416*a*a+1e-6);}
vec3 decal(vec3 p,float s,vec3 dx,vec3 dy){vec3 r=vec3(0.);for(int i=0;i<5;i++){vec3 c=p-uDc[i*3],U=uDc[i*3+1],Q=uDc[i*3+2];vec2 q=vec2(dot(c,U)*s,-dot(c,Q)),k=uDr[i].zw;if(max(abs(q.x),abs(q.y))<.5)r=max(r,textureGrad(uDec,uDr[i].xy+(q+.5)*k,vec2(dot(dx,U)*s,-dot(dx,Q))*k,vec2(dot(dy,U)*s,-dot(dy,Q))*k).rgb);}return r;}
float sgd(vec2 p,vec2 a,vec2 b){vec2 e=b-a,q=p-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
// a line of light along the road at (x,y) of the cross-section, seen in direction d from p: how near the mirror ray comes to it, softened by b
float line(vec2 q,vec2 d,float b){float l=length(q),c=dot(q,d)/max(length(d),1e-4)/l;return c<=0.?0.:exp(-(1.-c)*2./(b*b));}
// what stands beside the road, seen from p (metres across the road, height, metres along it) in direction d (y up, z ahead) by a mirror of roughness r. The car runs three metres a picture, so everything is smeared along the road
vec3 world(vec3 p,vec3 d,float r){if(abs(d.x)<1e-3)d.x=d.x<0.?-1e-3:1e-3;float y=d.y,b=.035+r*.5;vec3 c=mix(uHzn*vec3(1.05,.86,1.25),uZen*vec3(1.6,1.2,1.9),smoothstep(-.02,.55+b,y));
 float ex=d.x<0.?-27.-p.x:44.-p.x,s=ex/d.x,h=p.y+s*y,w=p.z+s*d.z,far=exp(-s*.0035);
 // left: fronts of the houses, floor over floor of lit windows; right: low lit buildings, then the open side with the lights of the shore
 {float top=d.x<0.?34.+16.*(n2(vec2(w*.021,3.))-.5):9.+5.*(n2(vec2(w*.03,8.))-.5),f=smoothstep(top+s*b+1.,top-s*b-1.,h),fl=abs(fract(h/3.4)-.5)*2.,sh=mix(smoothstep(.75,.25,fl)*1.7,.82,smoothstep(.15,.9,s*b/3.4)),on=.25+1.3*n2(vec2(w*.055,floor(h/3.4)*3.7*step(s*b,3.)));vec3 wl=vec3(1.,.63,.31)*.62*sh*on+vec3(.10,.09,.12);c=mix(c,wl*far+c*.25*(1.-far),f*smoothstep(-.02-b,.02,y));}
 // the stands with their lit steps under dark roofs, and the strips of light under the roofs
 {float k=smoothstep(.12,.35,abs(d.x)),q=(y/max(abs(d.x),.05));float st=smoothstep(.02-b,.10+b,q)*smoothstep(.78+b,.60-b,q);c=mix(c,uStd*(.55+.5*n2(vec2(p.z*.09+d.z*4.,floor(q*9.)))),st*k*.80);}
 c+=vec3(.80,.95,1.10)*(line(vec2(-10.2-p.x,8.8-p.y),d.xy,.035+b)*.9+line(vec2(14.5-p.x,9.-p.y),d.xy,.04+b)*.6)*(.035/(.035+b))*2.2;
 // boards at the foot of the walls: coloured light, close over the road
 {float ed=(d.x<0.?-7.6-p.x:12.-p.x)/d.x,hb=p.y+ed*y,g=smoothstep(1.25+ed*b,.95-ed*b*.3,hb)*smoothstep(-.1-ed*b,.1,hb);vec3 bc=.5+.5*cos(6.28*(n2(vec2((p.z+ed*d.z)*.03,d.x<0.?2.:7.))*1.6+vec3(0.,.33,.67)));c=mix(c,bc*vec3(.34,.42,.62)+.10,g*.85*step(0.,ed)*exp(-ed*.03));}
 c+=uFwd*exp(-pow(max(0.,1.-d.z)/(.02+b*.35),1.))*.05/(.05+b*.3)*exp(-abs(y)*5.);
 // the road: dark, damp, with the lamps smeared in it
 {float g=smoothstep(b*.7,-b*.9,y);vec3 rd=uGrd*mix(.62,.34,smoothstep(0.,-.8,y))+vec3(.55,.66,.78)*.34*(line(vec2(-9.8-p.x,-13.),d.xy,.10+b)+line(vec2(9.8-p.x,-13.),d.xy,.10+b));c=mix(c,rd,g);}
 // other cars close by
 for(int i=0;i<2;i++){vec3 q=uNb[i].xyz-p;float t=dot(q,d);if(t>.4&&uNb[i].w>0.){vec3 e=(q-d*t)*vec3(1.05,2.0,.42);float a=smoothstep(1.15+t*b*1.6,.75-t*b*.4,length(e))*uNb[i].w;c=mix(c,uNc[i]*(.35+.9*smoothstep(-.3,.6,-e.y))+vec3(.02,.025,.03),a*.9);}}
 return c;}
void main(){int m=vM;/* the joints of the body are ribs a few millimetres wide: finer than a picture point they would break into dashes, so they melt into the paint */if(m==26&&length(dFdx(vR))+length(dFdy(vR))>.0045)m=0;if(m==10&&vR.z>-.1&&vR.y<.175&&abs(vR.x)<.5)discard;vec3 n=normalize(vRN),v=normalize(uEyeC-vR);if(!gl_FrontFacing)n=-n;float nv=dot(n,v);if(nv<.03){n=normalize(n+v*(.03-nv));nv=.03;}
 vec3 al=uAl[m],em=vec3(0.),dx=dFdx(vR),dy=dFdy(vR);vec4 pr=uPr[m];float ro=pr.x,f0=pr.y,coat=pr.z,fw=length(dx)+length(dy),flk=0.;if(m<5&&vR.x>.40&&vR.z>.25)al*=.70;
 vec4 bT=clamp(vT,0.,1.);vec3 bA=clamp(vA,0.,1.);vec3 Tp=vec3(bT.x,bA.y,bT.z),Tm=vec3(bT.y,bA.z,bT.w);Tp*=Tp*.5;Tm*=Tm*.5;float E=(exp2(bA.x*9.3242)-1.)/16.;if(m<5)E=min(E,.45+.25*E)*(vR.x>.40&&vR.z>.25?.45:1.);
 {vec3 q=n*n,c=.75*n-.25*q*n,w=(1.+q)*.25;gp=clamp(Tp/max(w*(.5+c),.014),0.,1.);gm=clamp(Tm/max(w*(.5-c),.014),0.,1.);}
 if(uCar>.5){al=m<6?livery(m,vR,n,al,dx,dy):lvRim(m,al);// one of the others: its own colours, 21a_race_livery.js
  if(m==13)al=uNo<7.?vec3(.62,.02,.02):uNo<14.?vec3(.8,.6,.02):vec3(.75);}
 if(m==0&&uCar<.5){float s=sign(vR.x);vec3 mx=vec3(s,1.,1.),k=decal(vR*mx,s,dx*mx*1.7,dy*mx*1.7);/* finer than a picture point the joints of the body melt away instead of breaking into dashes */al=mix(al,uAl[24],k.r);al=mix(al,vec3(.86,.29,.012),k.g);al=mix(al,vec3(.42,.075,.006),k.b);f0*=1.-.5*max(k.r,k.g);al=livery(m,vR,n,al,dx,dy);}
 if(m==0){
  float l=min(sgd(vR.zy,vec2(-.62,.788),vec2(-.33,.722)),sgd(vR.zy,vec2(-.33,.722),vec2(-.02,.655)));if(abs(vR.x)<.09)al=mix(al,uAl[24]*.8,smoothstep(.0035+fw*.5,.0035-fw*.3,l)*.8);}
 // paint: deep colour under a clear coat, fine flakes in it; the wings and the flanks carry a little rubber dust towards the back
 if(m<5){/* the end plates of the front wing are bare carbon with a thin edge of colour: painted all over, they stood on the road before the wheel like a loose piece */if(vR.z<-4.62&&abs(vR.x)>.76)al=mix(al,vec3(.010,.011,.014),smoothstep(.285,.27,vR.y));coat=m==2||m==4?.55:1.;ro=.42;f0=max(f0*.55,.03);al=al*al*.35+al*.72;flk=1.;float du=smoothstep(-1.6,.6,vR.z)*smoothstep(.55,.15,vR.y)*(.5+.5*n3(vR*vec3(9.,14.,3.)));al=mix(al,vec3(.035,.036,.040),.45*du);coat*=1.-.55*du;}
 // carbon: twill of two directions, each thread shines across itself
 if(m==6||m==7||m==5){vec2 q=(abs(n.y)>.6?vR.xz:abs(n.x)>.6?vR.zy:vR.xy)*105.;float fd=smoothstep(.80,.25,fwidth(q.x)+fwidth(q.y));vec2 i=floor(q);float t=mod(i.x+i.y,4.)<2.?1.:0.;vec2 f=fract(q)-.5;float a=t>.5?f.x:f.y;vec3 th=t>.5?vec3(1.,0.,0.):abs(n.y)>.6?vec3(0.,0.,1.):vec3(0.,1.,0.);n=normalize(n+th*a*.20*fd);al=mix(al,al*(t>.5?1.22:.82),fd);coat=m==5?.35:.80;ro=.36;f0=.04;}
 if(m==8||m==9)coat=max(coat,.5);
 // the canopy: smoked glass, nothing to be seen behind it
 if(m==23){al=vec3(.004,.005,.008);f0=.04;ro=.16;coat=1.;if(uLv.x>-.5){vec4 k=lvCap(vR,fw);al=mix(al,k.rgb,k.a);}}
 if(m!=21&&m!=22&&m!=12&&m!=13&&vR.z>.40&&vR.y<.392&&abs(vR.x)<.56){al*=.32;f0*=.20;coat=0.;}
 // tyres turn thirty times a second: only rings are left of all that sticks to them. Middle of the tread polished, grained shoulders, rubber picked up at the edges, the lettering of the wall a pale ring
 float rad=length(vec2(vR.y-.36,vR.z>-2.?vR.z:vR.z+4.2)),ax=abs(vR.x),tn=1.;
 if(m==12){float g=(n2(vec2(ax*150.,3.+uNo))-.5)*smoothstep(.016,.004,fw)*.8+(n2(vec2(ax*47.,uNo))-.5)*smoothstep(.05,.015,fw)+(n2(vec2(ax*17.,uNo+5.))-.5)*.7,tr=smoothstep(.335,.352,rad),mid=smoothstep(.17,.05,abs(ax-(vR.z>-2.?.86:.90)));al=vec3(.0150,.0152,.0168)*mix(1.+.3*g,mix(1.45,.80,mid)*(1.+.95*g),tr);ro=mix(.55,mix(.64,.46,mid)-.10*g,tr);f0=mix(.020,.030,tr*mid);
  float wl=(1.-tr)*smoothstep(.262,.272,rad)*smoothstep(.318,.306,rad);al=mix(al,vec3(.046,.047,.050),wl*.6);al=mix(al,vec3(.040,.036,.031),.30*tr*(1.-mid));}
 // the wheel turns: what clings to it goes round, each thing drawn out as far as it runs while the shutter is open (uSpin: how far it has turned, uArc: length of that arc). x: broad worn and wet places, y: fine lines, z: crumbs of rubber, w: a mark that sits once on the round
 if(uArc>0.&&rad<.375&&ax>.56&&m>11&&m<20){float an=atan(vR.y-.36,vR.z>-2.?vR.z:vR.z+4.2)-uSpin,fn=smoothstep(.022,.006,fw),tr=smoothstep(.335,.352,rad)*(m==12?1.:0.);vec4 k=vec4(0.);float X=ax+step(0.,vR.x)*3.+uNo*7.;for(int i=0;i<10;i++){float a=an+(float(i)-4.5)/10.*uArc;vec2 c=vec2(cos(a),sin(a));
   if(m==12){k.x+=n3(vec3(X*8.,c*1.25+3.));k.y+=n3(vec3(X*74.,c*2.7+9.));k.z+=smoothstep(.64,.84,n3(vec3(X*58.,c*3.6+5.)));}k.w+=smoothstep(.1,.95,c.x);}k/=10.;
  if(m==12){float q=(k.x-.5)*1.5+(k.y-.5)*1.5*fn;al*=max(.25,1.+mix(.5,1.,tr)*q);f0*=max(.2,1.+1.9*q*tr);ro*=1.-.45*clamp(q,-.5,.7)*tr;al=mix(al,vec3(.060,.057,.054),clamp(k.z*1.5,0.,.75)*tr*mix(.35,1.,fn));al+=vec3(.05,.052,.055)*(1.-tr)*smoothstep(.262,.272,rad)*smoothstep(.318,.306,rad)*k.w*.8;}
  if(m==13)al*=mix(1.12,.42,k.w);
  if(m==19){float b=smoothstep(.115,.125,rad)*smoothstep(.175,.165,rad),e=0.;for(int i=0;i<6;i++)e+=smoothstep(.1,.8,cos(5.*(an+(float(i)-2.5)/6.*.8)));/* the bowl of the rim lies in its own shade: spokes run together to a grey veil in it, a sheen goes round */em+=uLw*vec3(.92,.96,1.)*(.11*b*(.4+e/6.)+.15*k.w*k.w*smoothstep(.05,.09,rad)*smoothstep(.215,.17,rad)+.03*smoothstep(.10,.06,rad));}
  // turned metal: over a whole round its corners blur into one smooth body
  if(m==14||m==15||m==19){vec2 d=vec2(vR.y-.36,vR.z>-2.?vR.z:vR.z+4.2)/max(rad,.002);float q=smoothstep(.004,.012,rad);n=normalize(vec3(n.x,mix(n.yz,d*dot(n.yz,d),q))+vec3(1e-5,0.,0.));nv=max(dot(n,v),.03);tn=mix(.62,1.30,k.w);}}
 if(m==13)al*=.75;if(m==12||m==13)coat=0.;
 // brake discs behind the spokes: they glow from the inside out and cool down again
 if(uDisc>0.&&rad<.215&&ax>.60&&ax<1.02&&m!=12&&m!=13){float k=smoothstep(.215,.17,rad)*smoothstep(.05,.10,rad)*uDisc;em+=(vec3(1.,.17,.02)*1.9+vec3(1.,.55,.15)*1.6*uDisc*smoothstep(.17,.11,rad))*k*(m==19||m==16||m==14||m==17?1.:.35);}
 float nk=min(.30,.35*(dot(dFdx(n),dFdx(n))+dot(dFdy(n),dFdy(n))));vec3 col=al*(uEp[0]*Tp.x+uEp[1]*Tp.y+uEp[2]*Tp.z+uEm[0]*Tm.x+uEm[1]*Tm.y+uEm[2]*Tm.z);
 float s0=mix(1.,shd(uM0,uS0,vP),uKs.x),s1=mix(1.,shd(uM1,uS1,vP),uKs.y),a=sqrt(ro*ro*ro*ro+nk),/* the paint is waxed and wet, no mirror: lamps lie on its bulges as broad soft lights, a sharp one would draw each bulge with a white outline */ac=sqrt((m<5?.012:.0004)+nk),ad=sqrt((m<5?.022:.001)+nk);vec3 F0=vec3(f0);if(m<5)F0=mix(vec3(f0),al*.55+.02,.75);else if(f0>.2)F0=mix(vec3(f0),al,.7);vec3 sp=vec3(0.),R=reflect(-v,n);float LB=m<5?uPt.x:m==12?.5:1.;
 for(int i=0;i<2;i++){vec3 q=vec3(uRow[i].xy-vR.xy,0.);float dd=dot(q,q),k=dot(q,R),sh=i==0?s1:s0;vec3 d=q/sqrt(dd);col+=al*uLw*uRow[i].z*max(dot(n,d),0.)*vis(d)*sh;
  float tz=k>0.?clamp(dd*R.z/k,-90.,90.):sign(R.z)*90.;vec3 L=normalize(q+vec3(0.,0.,tz));float nl=dot(n,L);if(nl>0.){vec3 h=normalize(L+v);float fr=pow(max(1.-dot(v,h),0.),5.),g=.25/max(.10,mix(nv,1.,.35)*mix(nl,1.,.35));sp+=uLw*uRow[i].w*sqrt(dd/(dd+tz*tz))*vis(L)*sh*nl*g*(LB*(F0+(1.-F0)*fr*(1.-ro))*lobe(dot(n,h),a)*(a*2.5)+coat*(.04+.96*fr)*ggx(dot(n,h),ad)*min(.07*ad/.03,.4)*uPt.y*(m<5?.75:1.));}}
 for(int i=0;i<uLn;i++){vec3 L=uLm[i].xyz-vR;float q=dot(L,L);L/=sqrt(q);float nl=dot(n,L);if(nl<=0.)continue;float I=uLm[i].w*400./q*vis(L)*(L.x>0.?s0:s1);col+=al*uLw*I*nl;
  vec3 h=normalize(L+v);float nh=dot(n,h),fr=pow(max(1.-dot(v,h),0.),5.),g=.25/max(.10,mix(nv,1.,.35)*mix(nl,1.,.35));sp+=uLw*I*nl*g*(LB*(F0+(1.-F0)*fr*(1.-ro))*lobe(nh,a)+coat*(.04+.96*fr)*ggx(nh,ac)*.55);}
 // the mirror of the clear coat, in the axes of the road
 float fr=pow(1.-nv,5.),vr=vis(R);vec3 Rw=mat3(uM)*R,pw=vec3(vP.x+uRd.x,vP.y,-vP.z);Rw.z=-Rw.z;vec3 W0=world(pw,Rw,(m<5?.16:.02)+sqrt(nk)*.5);sp+=W0*coat*(.045+.80*fr)*vr;
 sp+=world(pw,Rw,ro)*(m<5?F0*uPt.z:(m==12?.35:1.)*(F0+(max(vec3(1.-ro),F0)-F0)*fr*.6))*vr;
 col=col*(m<5?1.-.5*fr:1.)+sp;
 if(uCar>.5&&m<6)E*=.22;   // the red tail lamp must not dye the colours of the others
 col+=al*uLC*E;{vec3 L=uLampP-vR;float q=dot(L,L);L/=sqrt(q);col+=uLC*.05*(F0*4.+.02)*ggx(dot(n,normalize(L+v)),max(a,.06))*clamp(dot(n,L),0.,1.)/(q+.02)*smoothstep(.02,.25,E);}
 if(m==21){vec2 q=vec2(vR.x/.0445,(vR.y-.470)/.0655);vec2 c=abs(fract(q*vec2(1.5,2.5)+vec2(.5,.5))-.5);float e=max(abs(q.x),abs(q.y)),g=smoothstep(.40,.20,length(pow(c,vec2(2.))) *3.2)*step(e,1.),sm=smoothstep(.006,.02,fw);g=mix(g,.36,sm);em=(vec3(1.,.16,.012)*.55+vec3(1.,.60,.12)*g*1.5)*uLampI*smoothstep(1.02,.9,e)+vec3(1.,.10,.008)*.2*uLampI;}
 if(m==22){float g=smoothstep(.055,.03,abs(vR.y-.859));em=(vec3(1.,.12,.012)*.8+vec3(.8,.40,.14)*g*.55)*uLampI;}
 col=min(col*tn,vec3(16.));col+=em;vec2 vel=(vC.xy/vC.w-vPC.xy/vPC.w)*.5;oC=vec4(max(col,0.),1.);oV=uBg>.5?vec4(clamp(vel,-1.,1.),vC.w,1.):vec4(vel,length(uEyeO-vP),0.);}`;
// one car: it {m, pm: place now and half a picture before; no: 0 = the red one; livery: number of the car in RLIV (21a_race_livery.js); steer, squat, disc}; L: lights as SCENES.F.carLight gives them; near: the two nearest other cars [x across the road, y, metres along it, how much], and their colours
const RCAR={prog:null,pt:[.09,.32,.16,0],
 // the light baked into the points of the fin and the engine cover jumps from point to point along their ridge (a row of stitches in the picture): here every point takes the mean of those round it
 calm(d,st){const o=d.slice(),L=[],G=new Map(),C=.05,key=(a,b,c)=>a+','+b+','+c;for(let i=0;i<d.length;i+=st)if(d[i+6]===76)L.push(i);/* the ribs of the joints take the light of the paint beside them */else if(d[i+6]===50){if(d[i+1]>.56&&abs(d[i])<.30&&d[i+2]>-2.6&&d[i+2]<.3)L.push(i);const k=key(floor(d[i]/C),floor(d[i+1]/C),floor(d[i+2]/C));G.has(k)?G.get(k).push(i):G.set(k,[i]);}
  for(const i of L){const s=[0,0,0,0,0,0,0],N=[0,0,0];let w=0;const a=floor(d[i]/C),b=floor(d[i+1]/C),c=floor(d[i+2]/C);for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++)for(const q of G.get(key(a+x,b+y,c+z))||[]){const n=d[i+3]*d[q+3]+d[i+4]*d[q+4]+d[i+5]*d[q+5];if(n<(d[i+6]===76?.1:.6))continue;
    const r=(d[i]-d[q])**2+(d[i+1]-d[q+1])**2+(d[i+2]-d[q+2])**2,g=exp(-r/.0008)*n*n;w+=g;for(let k=0;k<3;k++)N[k]+=g*d[q+3+k];for(let k=0;k<7;k++)s[k]+=g*d[q+(k<3?7+k:9+k)];}if(w<1e-9)continue;for(let k=0;k<7;k++)o[i+(k<3?7+k:9+k)]=s[k]/w;const l=Math.hypot(...N)||1;for(let k=0;k<3;k++)o[i+3+k]=N[k]/l;}return o;},draw(mesh,it,cam,pcam,L,t,lane,bg){const C=CAR,inv=M.invRigid(it.m),lm=[],n=min(NLM,L.lm.length);for(let i=0;i<n;i++)lm.push(...M.pt(inv,L.lm[i]),L.lm[i][3]);while(lm.length<NLM*4)lm.push(0,1,0,0);
 (RCAR.prog||=new Prog('rcar',FS_RCAR,VS_RCAR)).use({uVPo:cam.vp,uPVPo:pcam.vp,uM:it.m,uPM:it.pm||it.m,uEyeO:cam.pos,uEyeC:M.pt(inv,cam.pos),uAl:C.al,uPr:C.pr,uLm:lm,uLn:n,uDec:C.dec,uDc:C.pj,uDr:C.pr5,uDrop:0,uLampP:[CARD.lamp[0],CARD.lamp[1],CARD.lamp[2]+.03],uT:t,...L.u,uCar:it.no?1:0,uPt:RCAR.pt,uNo:it.no||0,uBg:bg?1:0,uDisc:it.disc||0,uSteer:it.steer||0,uSquat:it.squat||0,uOpen:it.open||0,...RIDE.uni(it),...RLIV.uni(it.livery||0),uRd:[lane,0,0],uNb:it.near||[0,0,0,0,0,0,0,0],uNc:it.nearC||[0,0,0,0,0,0]});(mesh===CAR&&CAR.race||mesh).draw();}};
