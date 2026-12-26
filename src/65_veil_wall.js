// ---------- link of the journey: a high sea cliff she flies at, climbs in front of and shoots over ----------
// The cliff stands still in the world of the coast (scene B), upright, its foot in that sea: it is seen with her true camera (journeyFlight) from the first picture of the coast on.
// Its own axes: x right, y up, z towards the wall; the sea is y = 0, the face z = -h(x,y) (h: how far it stands out); one of its units is CLIFF_LINK.s of the scene's. On top lies a flower meadow.
// Height, rock colour and sun are baked once; each picture ray-marches the face, adds real grass and flowers on lip, top and ledges and smears everything along the camera's own motion.
const CLFBOX='const vec2 X0=vec2(-220.,0.),XS=vec2(440.,168.);';
const G_CLFLIP=`${CLFBOX}
float lip(float x){float far=smoothstep(26.,90.,abs(x)),end=smoothstep(70.,200.,abs(x));
 return 142.+.8*sin(x*.13+1.3)+.6*sin(x*.33+.4)+.45*sin(x*.91+2.)+.22*sin(x*2.3)+far*(15.*sin(x*.047+.6)+9.*sin(x*.101+2.7)+4.*sin(x*.23)-13.)-38.*end*end;}
vec2 hUv(vec2 p){return (p-X0)/XS;}`;
const G_CLFN=`
float off(float y){return 12.*smoothstep(12.,68.,y)+.14*max(0.,y-60.);}
float hh(ivec2 p){uint n=uint(p.x)*374761393u+uint(p.y)*668265263u;n=(n^(n>>13u))*1274126177u;return float(n^(n>>16u))/4294967296.;}
float vn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);ivec2 q=ivec2(i);return mix(mix(hh(q),hh(q+ivec2(1,0)),f.x),mix(hh(q+ivec2(0,1)),hh(q+ivec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.03+7.1)*.27+vn(p*4.11+3.3)*.15+vn(p*8.3+1.7)*.08;}`;
// h: r = stands out (m), g = which bed (0..1), b = crack, a = grass
const G_CLFFORM=`
float warpY(vec2 p){return p.y+3.4*(vn(p*vec2(.028,.02))-.5)+.9*(vn(p*.13)-.5)+p.x*.035;}
// beds of rock: thickness and how far each stands out
vec2 beds(float y,float th,float seed){float s=y/th+1.3*vn(vec2(seed,y/th*.43)),i=floor(s),f=s-i;float a=hh(ivec2(int(i),int(seed))),b=hh(ivec2(int(i)+1,int(seed)));return vec2(mix(a,b,smoothstep(.88,.995,f)),a);}
vec4 form(vec2 p){float y=warpY(p)+9.*(vn(p*vec2(.011,.006)+5.)-.5),path=1.-smoothstep(10.,30.,abs(p.x));
 // buttresses and gullies
 vec2 q=p+vec2(7.*(fbm(p*.035)-.5),0.);float r1=1.-abs(2.*vn(q*vec2(.043,.010))-1.),r2=1.-abs(2.*vn(q*vec2(.11,.03)+9.)-1.);
 float big=(r1*r1*11.-4.)*mix(1.,.40,path)+(r2*r2*3.4-1.3)*mix(1.,.6,path)+3.*(fbm(p*.06+4.)-.5);
 vec2 A=beds(y,5.6,3.),B=beds(y+9.,1.55,11.),C=beds(y+4.,.46,23.);
 // great headlands and coves, seen from afar
 float r0=1.-abs(2.*vn(q*vec2(.019,.004)+21.)-1.);big+=(r0*r0*17.-8.)*mix(1.,.25,path);
 float ch=1.-smoothstep(.02,.17,abs(vn(q*vec2(.055,.006)+47.)-.5));big-=ch*5.5*mix(1.,.3,path);
 float m1=smoothstep(.25,.7,vn(p*vec2(.045,.07)+61.)),h=big+A.x*2.6+B.x*(.3+1.25*m1)+C.x*(.45-.3*m1);
 // blocks between joints
 float bi=floor(y/1.55+1.3*vn(vec2(11.,y/1.55*.43)));float bw=1.6+3.6*hh(ivec2(int(bi),91));float u=(p.x+2.2*(vn(p*.21)-.5)+y*.12*(hh(ivec2(int(bi),5))-.5)*4.)/bw+hh(ivec2(int(bi),17))*7.,ci=floor(u),cf=fract(u);
 float blk=hh(ivec2(int(ci),int(bi)+300)),jd=min(cf,1.-cf)*bw;float joint=1.-smoothstep(.02,.22,jd);h+=(blk-.5)*1.25-joint*.7*step(.3,hh(ivec2(int(ci),int(bi))));
 float u2=(p.x+1.5*(vn(p*.3+4.)-.5))/(3.5+2.*vn(vec2(p.y*.07,2.)))+vn(vec2(p.y*.11,7.))*1.7;h+=(vn(vec2(floor(u2)*7.3,y*.16))-.5)*2.1;
 // long cracks and rough skin
 float cr=1.-smoothstep(.0,.035,abs(vn(q*vec2(.33,.055)+31.)-.5));h-=cr*.7;h+=(fbm(p*.9)-.5)*.55+(fbm(p*3.1)-.5)*.14;
 h+=off(p.y);                                          // the upper wall leans out over the water
 h+=2.6*(1.-smoothstep(.5,7.,p.y))*fbm(p*vec2(.22,.3));  // boulders at the foot
 return vec4(h,fract(hh(ivec2(int(floor(y/5.6+1.3*vn(vec2(3.,y/5.6*.43)))),41))*.7+B.y*.3),clamp(cr+joint*.6,0.,1.),0.);}`;
const FS_CLFHGT=`in vec2 uv;out vec4 o;${CLFBOX}${G_CLFN}${G_CLFFORM}
void main(){vec2 p=X0+uv*XS;vec4 f=form(p);
 // grass grows on the tops of the ledges and hangs a little over them
 float g=0.;for(int i=0;i<4;i++){float dy=float(i)*.28;float a=form(p-vec2(0.,dy+.25)).r,b=form(p+vec2(0.,.45-dy)).r;g=max(g,smoothstep(.30,.95,a-b)*(1.-float(i)*.16));}
 g*=smoothstep(.34,.62,fbm(p*vec2(.14,.10)+13.))*smoothstep(4.,11.,p.y);f.a=g;o=f;}`;
const FS_CLFCOL=`in vec2 uv;out vec4 o;uniform sampler2D uH;uniform vec3 uSun;${G_CLFLIP}${G_CLFN}
float H(vec2 p){return textureLod(uH,hUv(p),0.).r;}
vec3 rock(float k){vec3 c[6]=vec3[6](vec3(184,160,118),vec3(150,146,136),vec3(206,192,160),vec3(126,112,98),vec3(176,128,92),vec3(168,160,142));float s=fract(k*3.7)*5.999;int i=int(s);return mix(mix(c[i],c[(i+1)%6],smoothstep(.55,1.,fract(s))),vec3(170,156,130),.35)/255.;}
void main(){vec2 p=X0+uv*XS;vec4 m=textureLod(uH,uv,0.);float h=m.r;vec2 e=XS/vec2(textureSize(uH,0));
 float hx=(H(p+vec2(e.x,0.))-H(p-vec2(e.x,0.)))/(2.*e.x),hy=(H(p+vec2(0.,e.y))-H(p-vec2(0.,e.y)))/(2.*e.y);vec3 n=normalize(vec3(-hx,-hy,-1.));
 vec3 L=normalize(uSun),P=vec3(p,-h);float sh=1.,s=.18;for(int i=0;i<34;i++){vec3 q=P+L*s;float d=-H(q.xy)-q.z;sh=min(sh,clamp(1.+d*5./(s+.3),0.,1.));if(sh<=0.)break;s=s*1.14+.10;}
 float ao=0.;float R[4]=float[4](.35,1.1,3.2,8.);for(int k=0;k<4;k++){float r=R[k],a=0.;for(int i=0;i<8;i++){float t=float(i)*.785398+float(k)*.4;a+=clamp((H(p+vec2(cos(t),sin(t))*r)-h)/r,0.,1.);}ao+=a/8.;}ao=clamp(1.-ao*.46,.16,1.);
 vec3 al=rock(m.g);al*=.80+.42*fbm(p*vec2(.45,1.7));al*=mix(vec3(.72,.73,.78),vec3(1.20,1.16,1.06),smoothstep(.28,.72,fbm(p*vec2(.028,.022)+80.)));al=mix(al,vec3(.80,.70,.52),smoothstep(.62,.80,fbm(p*vec2(.02,.05)+120.))*.55);al*=.88+.26*fbm(p*3.3);
 // streaks of running water and dark stains below ledges, pale lichen
 float st=smoothstep(.52,.80,fbm(vec2(p.x*.55+2.*vn(p*.1),p.y*.035)));al=mix(al,al*vec3(.52,.52,.56),st*.75);al=mix(al,vec3(.78,.76,.66),smoothstep(.66,.80,fbm(p*.62+40.))*.5);al=mix(al,vec3(.72,.52,.24),smoothstep(.70,.82,fbm(p*.85+70.))*.45);
 al*=1.-.45*m.b;
 float g=m.a;vec3 gc=mix(vec3(.30,.40,.12),vec3(.66,.66,.25),fbm(p*1.9));gc=mix(gc,vec3(.78,.68,.38),smoothstep(.62,.8,fbm(p*.4+9.)));al=mix(al,gc*(.75+.5*vn(p*vec2(14.,5.))),smoothstep(.15,.6,g));
 // turf along the upper edge
 float top=lip(p.x),tg=smoothstep(top-3.4-3.*fbm(p*vec2(.5,.2)),top-.6,p.y);al=mix(al,gc*(.7+.6*vn(p*vec2(11.,2.6))),tg);
 // the foot is wet and dark, with weed
 float wet=1.-smoothstep(1.5,7.+4.*fbm(p*.3),p.y);al=mix(al,al*vec3(.36,.38,.36),wet);al=mix(al,vec3(.10,.12,.05),wet*(1.-smoothstep(1.,3.5,p.y))*.6);
 vec3 lin=pow(al,vec3(2.2));float nd=max(0.,dot(n,L));
 vec3 E=vec3(1.,.87,.64)*4.6*nd*sh+vec3(.34,.50,.80)*.80*(.55+.45*n.y)*ao+vec3(.95,.75,.52)*.22*max(0.,-n.y*.5+.5)*ao+vec3(.05,.13,.15)*.6*max(0.,-n.y);
 vec3 c=lin*E*mix(1.,ao,.45);c=vec3(1.)-exp(-c*1.38);o=vec4(pow(c,vec3(1./2.2)),1.);}`;
// camera of the wall: o place, R columns right / up / ahead
const G_CLFCAM=`uniform vec3 uO;uniform mat4 uR;uniform float uF,uAsp;
vec3 rayOf(vec2 uv){return mat3(uR)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,1.);}`;
const FS_CLF=`in vec2 uv;layout(location=0)out vec4 oC;layout(location=1)out vec4 oD;uniform sampler2D uH,uC;uniform sampler3D uNoi;uniform float uPx,uX,uS;uniform vec3 uSun;uniform vec4 uBird[24];${G_CLFCAM}${G_CLFLIP}${G_CLFN}
float H(vec2 p){return textureLod(uH,hUv(p),0.).r;}
float fallX(float y){return -9.2+.9*sin(y*.061+1.)+.5*(vn(vec2(y*.07,1.))-.5);}
float side(vec3 p){float w=16.*(fbm(vec2(p.y*.05,3.+step(0.,p.x)*9.))-.5)+6.*(fbm(vec2(p.y*.19,8.))-.5);float ax=abs(p.x+4.)+9.*(fbm(vec2(p.x*.09,p.y*.16))-.5),low=ax<146.?31.:ax<172.?19.:ax<196.?11.:ax<214.?5.:-1.;
 return max(134.+w*1.7-p.y*.34+9.*sin(p.y*.085+step(0.,p.x)*2.)-abs(p.x+4.),(low+5.*(fbm(vec2(p.x*.13,2.))-.5)-p.y)*1.6);}
// the meadow on top: grass in patches, drifts of pink and yellow flowers
vec3 meadow(vec2 q,float w){float n=fbm(q*.11),n2=fbm(q*.37+9.),fine=1.-smoothstep(.04,.5,w);vec3 g=mix(vec3(.52,.47,.18),vec3(.84,.72,.38),smoothstep(.3,.72,n2));
 g=mix(g,vec3(.90,.70,.62),smoothstep(.42,.66,n)*.8);g*=1.+fine*(vn(q*vec2(7.,3.))-.5)*.55;
 // the same flowers everywhere, each at its place; far away they melt into the tint they make together
 {vec2 c=q*1.15,i=floor(c);float h=fract(sin(dot(i,vec2(12.99,78.23)))*43758.55),h2=fract(h*57.31),aw=w*1.15,d=length(fract(c)-.5-vec2(h-.5,h2-.5)*.45),dt=mix(smoothstep(.38+aw,.38-aw,d),.30,smoothstep(.25,.9,aw));g=mix(g,h2<.62?vec3(.95,.66,.74):h2<.85?vec3(.97,.94,.90):vec3(.95,.82,.34),dt*step(.3,fract(h*13.7)+.35*n));}
 float f=vn(q*3.1),f2=vn(q*5.3+17.);g=mix(g,vec3(.92,.66,.72),smoothstep(.68,.80,f)*(.45+.55*fine));g=mix(g,vec3(.96,.93,.88),smoothstep(.76,.86,f2)*.8*fine);
 // the light and the green of the meadow she dives into, so that nothing changes colour where one gives way to the other
 g=mix(g,vec3(.60,.58,.19),.34*(1.-.7*smoothstep(.40,.62,n)));return g*vec3(.87,.85,.76);}
void main(){vec3 rd=rayOf(uv);float fp=2./(uF*uPx);   // size of a pixel at distance 1
 vec3 col=vec3(0.);float a=0.,T=1e4;
 float tSea=rd.y<0.?-uO.y/rd.y:1e9;
 // from above: the top, everywhere behind the edge
 bool top=false;if(rd.y<-.001){float yl=lip(clamp(uO.x,-30.,30.)),t=(yl-uO.y)/rd.y;for(int i=0;i<4;i++){yl=lip(clamp(uO.x+rd.x*max(t,0.),-30.,30.));t=(yl-uO.y)/rd.y;}
  if(t>0.){vec3 p=uO+rd*t;float d=p.z+H(vec2(p.x,yl-.6));float ends=side(vec3(p.x,yl-2.,p.z))+max(0.,d-3.)*40.;
   if(d>0.&&d<1400.&&ends>0.){top=true;T=t;col=meadow(p.xz,t*fp);
    // the brow of the rock shows through the grass at the very edge
    float e=1.-smoothstep(.2,2.6,d+2.2*(fbm(p.xz*.8)-.5));col=mix(col,textureLod(uC,hUv(vec2(p.x,yl-1.2-d*.6)),1.).rgb,e*.6);a=clamp(d/(t*fp*1.5)+.35,0.,1.)*clamp(ends/(t*fp*1.2),0.,1.);}}}
 // two hill ranges of the same country behind the meadow, the nearer darker, the farther bluer and paler; the sun lights one flank of every ridge. They stand high on the left, before the coast's rocks
 if(uO.y>lip(0.)){float l=length(rd.xz),az=atan(rd.x,rd.z),left=smoothstep(-.12,-.55,az);
  for(int j=1;j>=0;j--){float fj=float(j),R=820.+fj*520.;vec3 p=uO+rd*(R/max(l,1e-4));
   float u=az*(7.+fj*4.)+fj*31.,hh=lip(0.)+92.+fj*75.+(120.+fj*40.)*fbm(vec2(u,2.))+18.*fbm(vec2(u*4.4,5.))+(230.+fj*190.)*left;
   if(rd.z<=0.||p.z<=40.||(top&&T*l<=R))continue;float k=smoothstep(hh+1.5,hh-1.5,p.y)*smoothstep(lip(0.),lip(0.)+14.,uO.y);if(k<=0.||!(top||rd.y>-.06))continue;
   float dn=(hh-p.y)/90.,g=(fbm(vec2(u*2.6+dn*1.3+.09,dn*.9))-fbm(vec2(u*2.6+dn*1.3-.09,dn*.9)))*3.2+(fbm(vec2(u*8.-dn*3.+.11,dn*2.4))-fbm(vec2(u*8.-dn*3.-.11,dn*2.4)))*1.6;
   float li=clamp(.62+g*(uSun.x<0.?-1.:1.),.12,1.15),wood=smoothstep(.42,.62,fbm(vec2(u*9.,p.y*.045)));
   vec3 hc=mix(vec3(.44,.46,.24),vec3(.17,.27,.17),wood)*(.45+.85*li)*(.94+.12*fbm(vec2(u*30.,p.y*.2)));
   hc=mix(hc,vec3(.50,.62,.78),clamp(.30+fj*.34+.22*smoothstep(1.3,0.,dn),0.,.85));
   col=mix(col,hc,k);a=max(a,k);T=R/l;top=true;}}
 if(!top&&rd.z>.004){float t=max(.2,(-48.-uO.z)/rd.z),tEnd=min((8.-uO.z)/rd.z,min(tSea,4000.));float prev=t;bool hit=false;int i=0;
  for(;i<170&&t<tEnd;i++){vec3 p=uO+rd*t;if(p.y>168.&&rd.y>=0.)break;float f=p.z+H(p.xy);if(f>0.&&p.y<lip(p.x)+.02&&side(p)>0.){hit=true;break;}prev=t;t+=max(-f*.55/max(.35,rd.z+.9*length(rd.xy)),max(.06,t*fp*1.3));}
  if(!hit&&i==170){vec3 p=uO+rd*t;if(p.y<lip(p.x)&&side(p)>0.){hit=true;prev=t;}}
  if(hit){float lo=prev,hi=t;for(int i=0;i<7;i++){float m=(lo+hi)*.5;vec3 p=uO+rd*m;if(p.z+H(p.xy)>0.&&p.y<lip(p.x)+.02&&side(p)>0.)hi=m;else lo=m;}t=hi;vec3 p=uO+rd*t;float w=t*fp;
   // gradient of the colour in the plane of the wall, long on slopes seen edge on
   vec3 px=rayOf(uv+vec2(1./uPx/uAsp,0.)),py=rayOf(uv+vec2(0.,1./uPx));float e=.12;vec3 nn=normalize(vec3(-(H(p.xy+vec2(e,0.))-H(p.xy-vec2(e,0.)))/(2.*e),-(H(p.xy+vec2(0.,e))-H(p.xy-vec2(0.,e)))/(2.*e),-1.));
   float dn=min(dot(rd,nn),-.12);vec3 dx=(px-rd)*t,dy=(py-rd)*t;dx-=rd*dot(dx,nn)/dn;dy-=rd*dot(dy,nn)/dn;
   col=textureGrad(uC,hUv(p.xy),dx.xy/XS,dy.xy/XS).rgb;
   // close up: grain, knobs and fine cracks from the noise tile, lit from the upper left
   vec3 L=uSun;float near=1.-smoothstep(.04,.45,w);
   if(near>0.){vec3 q=p*vec3(1.,1.7,1.);float l1=log2(max(1.,w*64./1.9)),n0=textureLod(uNoi,q/1.9,l1).r,n1=textureLod(uNoi,(q+L*.09)/1.9,l1).r,m0=textureLod(uNoi,q/7.3+.3,0.).r,m1=textureLod(uNoi,(q+L*.35)/7.3+.3,0.).r,f0=textureLod(uNoi,q/.55+.6,log2(max(1.,w*64./.55))).g;
    col*=1.+near*clamp((n0-n1)*3.0+(m0-m1)*2.2,-.5,.5)+near*(f0-.5)*.30*(1.-smoothstep(.008,.05,w));
    float rg=1.-smoothstep(.0,.045,abs(textureLod(uNoi,p*vec3(1.,.45,1.)/5.1,0.).r-.5));col*=1.-.34*rg*near;float l2=textureLod(uNoi,p*vec3(.9,2.6,.9)/3.1+.15,0.).r;col*=1.+near*.55*clamp(l2-.5,-.3,.3);}
   // wet rock behind the stream
   col*=1.-.30*(1.-smoothstep(1.,4.5,abs(p.x-fallX(p.y))))*(1.-smoothstep(52.,62.,p.y));
   col=min(col,.74)+max(col-.74,0.)*.35;a=clamp((lip(p.x)-p.y)/(w*1.2)+.5,0.,1.)*clamp(side(p)/(w*1.2),0.,1.);T=t;}}
 // a stream that leaps off the edge and falls free before the face, in strands
 if(rd.z>.004){float t=(-12.5-uO.z)/rd.z,y=uO.y+rd.y*t;vec3 p=uO+rd*t;
  if(t>.5&&t<T+4.&&y>0.&&y<58.){float wf=.45+1.9*(1.-y/58.)+.5*smoothstep(50.,54.,y),dx=(p.x-fallX(y))/wf;if(abs(dx)<2.8){
   float s1=fbm(vec2(dx*2.2,y*.11+uX*.34)),s2=vn(vec2(dx*7.+s1*1.5,y*.30+uX*.95)),s3=vn(vec2(dx*19.+s2,y*.85+uX*2.4));
   float body=1.-smoothstep(.25,1.6,abs(dx+(s1-.5)*1.3)),m=body*smoothstep(.22,.76,s1*.40+s2*.38+s3*.22),mist=(1.-smoothstep(.3,2.6,abs(dx)))*smoothstep(.30,.80,s1)*.34;
   float k=clamp(mist+(1.-mist)*m*.90,0.,.86)*(1.-smoothstep(49.,57.,y+3.*(s1-.5)));vec3 wc=mix(vec3(.64,.75,.85),vec3(.97,.99,1.),smoothstep(.25,.80,s2*.55+s3*.45));
   col=(col*a*(1.-k)+wc*k);a=a+(1.-a)*k;col/=max(a,1e-4);T=mix(T,t,step(.5,k));}}}
 // the sea at its foot: the dark mirror of the wall and the surf
 if(a<.999&&tSea<4000.&&tSea<T){vec3 p=uO+rd*tSea;float d=-H(vec2(p.x,1.5))-p.z,sd=side(vec3(p.x,8.,p.z));if(sd>-8.&&p.z<14.){
   float n=fbm(p.xz*vec2(.16,.30)+vec2(uX*.018,uX*.031)),n2=vn(p.xz*vec2(.9,1.5)+vec2(0.,uX*.14)),ends=smoothstep(-8.,6.,sd);
   float ref=(1.-smoothstep(4.,95.,d+16.*(n-.5)))*.62*ends;vec3 rc=vec3(.035,.115,.125)*(.8+.6*n2);
   float fo=smoothstep(5.,.5,d+9.*(n-.5)+3.*(n2-.5))*ends,thin=smoothstep(.64,.82,n2*.5+n*.5)*smoothstep(20.,4.,d)*ends;fo=clamp(fo*(.55+.75*n2)+thin*.5,0.,1.);
   vec3 sc=mix(rc,vec3(.84,.90,.92)*(.86+.2*n2),fo);float sa=max(ref,fo);col=(col*a+sc*sa*(1.-a));a=a+sa*(1.-a);col/=max(a,1e-4);T=min(T,tSea);}}
 // spray leaping at the foot
 if(T<2000.&&a>0.){vec3 p=uO+rd*T;if(p.y<10.&&p.y>.05){float n=fbm(vec2(p.x*.22,p.y*.34-uX*.09)),n2=fbm(vec2(p.x*.9,p.y*1.1-uX*.3));float s=smoothstep(1.+7.*smoothstep(.35,.8,n),.2,p.y+2.5*(n2-.5));col=mix(col,vec3(.90,.94,.95),s*.92);}}
 // the air between: far off the rock turns a little blue
 if(a>0.&&T<3000.){float D=T*length(rd)*uS,k=min(1.-exp(-max(0.,D-25.)*.0036),.70);col=mix(col,mix(vec3(.55,.68,.80),vec3(.45,.60,.74),smoothstep(90.,320.,D)),k);}
 // white birds
 vec2 sp=(uv*2.-1.)*vec2(uAsp,1.)/uF;
 for(int i=0;i<24;i++){vec4 b=uBird[i];if(b.z<=0.)continue;vec2 q=(sp-b.xy)/b.z;if(abs(q.x)>1.15||abs(q.y)>.9)continue;float ax=abs(q.x),fl=b.w,w=.55*fl*ax-.50*ax*ax*(.6+fl),px=fp*.8/b.z;
  float th=mix(.085,.012,smoothstep(.12,1.,ax))*(1.-.25*smoothstep(.2,.4,ax));float wing=clamp((th-abs(q.y-w))/px+.5,0.,1.)*clamp((1.-ax)/px+.5,0.,1.);
  float body=clamp((1.-length(q/vec2(.10,.17)))*.10/px+.5,0.,1.),head=clamp((.065-length(q-vec2(0.,.17)))/px+.5,0.,1.),tail=clamp((min(-q.y-.08,.30+q.y)>0.?(-q.y)*.34-ax:-.1)/px+.5,0.,1.);
  float k=max(max(wing,body),max(head,tail));if(k<=0.)continue;vec3 bc=mix(vec3(.62,.67,.74),vec3(.90,.91,.89),smoothstep(-.03,.03,q.y-w));bc=mix(bc,vec3(.13,.14,.17),smoothstep(.76,.90,ax));bc=mix(bc,vec3(.93,.93,.90)*(.82+.18*smoothstep(-.08,.08,q.x)),max(body,head));bc=mix(bc,vec3(.86,.62,.22),head*step(.21,q.y));
  col=(col*a*(1.-k)+bc*k);a=a+(1.-a)*k;col/=max(a,1e-4);T=mix(T,(-24.-uO.z)/max(.05,rd.z),step(.5,k));}
 oC=vec4(col*a,a);oD=vec4(min(T,6000.)*a,0.,0.,a);gl_FragDepth=a>.5?clamp(T/8000.,0.,1.):1.;}`;
// grass and flowers: real shapes. iA: x, y (ledge tufts), depth behind the face, size; iB: turn, chance, lean, kind (0 lip, 1 ledge)
const VS_CLFBL=`#version 300 es
precision highp float;precision highp sampler2D;layout(location=0)in vec3 aP;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;uniform sampler2D uH,uC;uniform float uX;uniform vec3 uO;uniform mat4 uR;uniform float uF,uAsp;${G_CLFLIP}
out vec3 vC;out float vT;out vec2 vQ;out float vK;
void main(){bool ledge=iB.w>.5;float x=iA.x,y=ledge?iA.y:lip(mix(x,clamp(x,-30.,30.),smoothstep(3.,12.,iA.z)))-.25+iA.y;vec4 m=textureLod(uH,hUv(vec2(x,y)),0.);
 if(ledge&&m.a<.45){gl_Position=vec4(9.,9.,9.,1.);return;}
 // beside the headland the rim falls away: there the meadow's plants show only from above, never against the sky
 float beside=ledge||iA.z<=3.?1.:mix(1.,smoothstep(1.,9.,uO.y-y),smoothstep(.05,.4,abs(y+.25-lip(x))));if(beside<=0.){gl_Position=vec4(9.,9.,9.,1.);return;}
 // the meadow's plants are not seen from below the edge, and nothing grows beyond the ends of the headland
 if(!ledge&&(abs(x+4.)>118.+max(0.,iA.z-5.)*40.||(iA.z>5.&&uO.y+(y+1.5*iA.w-uO.y)*clamp((-textureLod(uH,hUv(vec2(x,y-.3)),0.).r+2.-uO.z)/max(-textureLod(uH,hUv(vec2(x,y-.3)),0.).r+iA.z-uO.z,1.),0.,1.)<lip(x)-1.5&&uO.y<y))){gl_Position=vec4(9.,9.,9.,1.);return;}
 float face=-textureLod(uH,hUv(vec2(x,ledge?y:y-.3)),0.).r;if(!ledge&&iA.z<0.)face-=.25;vec3 root=vec3(x,y,face+iA.z);
 float sz=iA.w*beside,sway=sin(uX*.55+x*1.7+iA.z*2.)*.10+sin(uX*.21+x*.43)*.08,ang=iB.x;
 vec3 p;vQ=vec2(0.);vK=0.;
 if(aP.z<.5){float t=aP.x,s=aP.y;vec3 dir=vec3(cos(ang),0.,sin(ang));float lean=iB.z+sway;
  p=root+vec3(0.,1.,0.)*sz*(t-.34*t*t*abs(lean)*1.6)+dir*sz*lean*t*t+vec3(-dir.z,0.,dir.x)*s*.030*(1.-t*t*.94)*(.6+sz*.6)+vec3(s*.030*(1.-t*.9),0.,0.);
  vec3 base=textureLod(uC,hUv(vec2(x,y-.8)),3.).rgb;vec3 tip=iB.y<.35?vec3(.80,.74,.42):iB.y<.7?vec3(.62,.70,.26):vec3(.44,.54,.18);
  vC=mix(mix(vec3(.11,.16,.05),base,.25),tip*(.80+.5*fract(iB.y*13.)),smoothstep(0.,.85,t));if(!ledge&&iA.z>2.)vC*=mix(vec3(1.),vec3(.84,.86,.76),smoothstep(2.,8.,iA.z));vT=t;}
 else{vec3 head=root+vec3(iB.z*.35*sz+sway*sz*.6,sz,0.);float r=(.13+.17*fract(iB.y*7.31))*(iA.z>5.?2.3:1.8);
  vec3 right=uR[0].xyz,up=uR[1].xyz;p=head+(right*aP.x+up*aP.y*.82)*r;vQ=aP.xy;vK=1.+iB.y;vC=mix(vec3(1.),vec3(.84,.84,.78),smoothstep(2.,8.,iA.z));vT=iA.z<=5.?0.:1.;}
 vec3 q=transpose(mat3(uR))*(p-uO);gl_Position=vec4(q.x*uF/uAsp,q.y*uF,0.,q.z);vQ.x+=0.;vT=vT;if(q.z<.3)gl_Position=vec4(9.,9.,9.,1.);}`;
const FS_CLFBL=`in vec3 vC;in float vT;in vec2 vQ;in float vK;layout(location=0)out vec4 oC;layout(location=1)out vec4 oD;
void main(){vec3 c=vC;float t=1./gl_FragCoord.w;
 if(vK>.5){float r=length(vQ),an=atan(vQ.y,vQ.x),edge=.52+.48*pow(abs(cos(an*2.5+vK*9.)),.5);if(r>edge)discard;float k=fract(vK*5.77);
  c=k<.46?vec3(.94,.66,.72):k<.72?vec3(.98,.93,.92):k<.88?vec3(.84,.44,.60):vec3(.96,.80,.28);c*=(.82+.28*smoothstep(.2,.9,r)+.10*vQ.y)*vC;if(r<.26)c=vec3(.86,.66,.16)*(.8+.6*vQ.y);if(vT<.5){if(fract(vK*13.3)<.38)c=mix(vec3(.26,.36,.10),vec3(.48,.56,.20),fract(vK*29.));else c*=.70;}}
 oC=vec4(c,1.);oD=vec4(t,0.,0.,1.);gl_FragDepth=clamp(t/8000.,0.,1.);}`;
// smear along the way every point of the picture moves; two passes of it leave no steps
const FS_CLFBLUR=`in vec2 uv;out vec4 o;uniform sampler2D uC,uD;uniform vec3 uO0,uO1;uniform mat4 uR0,uR1;uniform float uShut,uStep,uMax,uPlat;uniform int uN;${G_CLFCAM}${G_CLFLIP}
void main(){vec4 d=texture(uD,uv);vec3 rd=rayOf(uv);float t;if(d.a>.01)t=d.r/d.a;else{t=rd.z>.02?(-22.-uO.z)/rd.z:400.;if(t<6.)t=14.;t=min(t,4000.);}
 vec3 P=uO+rd*t;float edge=max(mix(.22,1.,smoothstep(2.5,16.,lip(P.x)-P.y)),uPlat*step(lip(P.x)-3.,P.y));vec3 a=transpose(mat3(uR0))*(P-uO0),b=transpose(mat3(uR1))*(P-uO1);vec2 v=vec2(0.);if(a.z>.3&&b.z>.3)v=(b.xy/b.z-a.xy/a.z)*uF*.5/vec2(uAsp,1.)*uShut*edge;
 float l=length(v*vec2(uAsp,1.));if(l>uMax)v*=uMax/l;v*=uStep;vec4 s=vec4(0.);for(int i=0;i<uN;i++)s+=texture(uC,uv+v*((float(i)+.5)/float(uN)-.5));o=s/float(uN);}`;
const CLIFF_LINK={
 // her flight: how far up she looks (degrees, the way follows) and her speed as a multiple of the coast's: up the face, over the edge and nose down into the flowers
 pitch(x){return 72*glide5(-48,-28,x)-122*glide5(-28,-2,x);},
 gas(x){return 1+1.3*glide5(-72,-42,x)-1.3*glide5(-28,-4,x);},
 lipH:40,clear:4,
 // her camera in the world of the coast, x pictures from the change; after the coast's last picture she flies on as she was going
 flight(x){const J=journeyFlight(legI('B')),T=JT(),i=clamp(T.cut[legI('B')]+x-J.a,0,J.N),k=min(floor(i),J.N-1),t=i-k,w=camBetween(J.w,i),over=max(0,T.cut[legI('B')]+x-J.a-J.N),v=J.v[J.N];
  for(const c of[0,4,8]){const l=Math.hypot(w[c],w[c+1],w[c+2]);for(let j=0;j<3;j++)w[c+j]/=l;}
  return{p:[w[12]+v[0]*over,w[13]+v[1]*over,w[14]+v[2]*over],r:[w[0],w[1],w[2]],u:[w[4],w[5],w[6]],f:[-w[8],-w[9],-w[10]]};},
 local(v){const F=this.frame;return[V.dot(v,F.r),v[1],V.dot(v,F.d)];},
 cam(x){const c=this.flight(x),F=this.frame,o=this.local(V.sub(c.p,F.w0)).map(v=>v/this.s),r=this.local(c.r),u=this.local(c.u),f=this.local(c.f);return{o,R:[...r,0,...u,0,...f,0,0,0,0,1],r,u,f};},
 lipAt(x){const sm=(a,b,v)=>sstep(a,b,v),far=sm(26,90,abs(x)),end=sm(70,200,abs(x));return 142+.8*sin(x*.13+1.3)+.6*sin(x*.33+.4)+.45*sin(x*.91+2)+.22*sin(x*2.3)+far*(15*sin(x*.047+.6)+9*sin(x*.101+2.7)+4*sin(x*.23)-13)-38*end*end;},
 // how far the face stands out at (x, y), from the baked heights
 face(x,y){const i=clamp(floor((x+220)/440*2560),0,2559),j=clamp(floor(y/168*1408),0,1407);return this.hv[(j*2560+i)*4];},
 // where the cliff stands: square to the way she comes, so far off that she passes its face and edge with room to spare
 place(){this.s=this.lipH/this.lipAt(0);const c=this.flight(-24),a=this.flight(-23),l=Math.hypot(a.p[0]-c.p[0],a.p[2]-c.p[2]),d=[(a.p[0]-c.p[0])/l,0,(a.p[2]-c.p[2])/l],r=[-d[2],0,d[0]],side=V.dot(c.p,r);let z=-1e9;
  for(let x=-114;x<=-8;x+=.5){const p=this.flight(x).p;if(p[1]>this.lipH+2)continue;const lx=(V.dot(p,r)-side)/this.s,ly=p[1]/this.s;let h=-1e9;for(let dx=-6;dx<=6;dx+=2)for(let dy=-3;dy<=3;dy+=1.5)h=max(h,this.face(lx+dx,ly+dy));z=max(z,V.dot(p,d)+this.s*h+this.clear);}
  this.frame={d,r,w0:[r[0]*side+d[0]*z,0,r[2]*side+d[2]*z]};},
 init(){const q=this.p={h:new Prog('whgt',FS_CLFHGT),c:new Prog('wcol',FS_CLFCOL),w:new Prog('wall',FS_CLF),g:new Prog('wblade',FS_CLFBL,VS_CLFBL),b:new Prog('wblur',FS_CLFBLUR),m:new Prog('wfade',FS_CLFFADE)};
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  const H=this.h=new RT(2560,1408,1);H.bind();fsq(q.h,{});this.hv=new Float32Array(2560*1408*4);gl.readPixels(0,0,2560,1408,gl.RGBA,gl.FLOAT,this.hv);this.place();
  // the light is the coast's sun
  this.sun=this.local(journeyScene('B').sun);
  const C=this.c=new RT(3584,1984,1,{fmt:gl.RGBA8,mips:true});C.bind();fsq(q.c,{uH:H.tex[0],uSun:this.sun});gl.bindTexture(gl.TEXTURE_2D,C.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);
  const R=rng(6512),strip=(seg)=>{const v=[],I=[];for(let i=0;i<=seg;i++){v.push(i/seg,-1,0,i/seg,1,0);if(i<seg){const o=i*2;I.push(o,o+1,o+2,o+1,o+3,o+2);}}return{v,I};};
  // tufts along the edge (blades from one root), single flowers with their stalks, tufts on the ledges
  const blades=[],heads=[],tuft=(x,y,dz,size,n,kind,spread)=>{for(let j=0;j<n;j++){const a=R()*TAU;blades.push(x+cos(a)*spread*R(),y,dz+sin(a)*spread*R(),size*(.45+.75*R()),a,R(),(R()-.5)*1.3+(kind?0:0),kind);}};
  for(let i=0;i<2300;i++){const x=(R()-.5)*(i<1700?56:150),dz=.05+Math.pow(R(),1.5)*4.2;tuft(x,0,dz,.55+1.0*Math.pow(R(),2)+(dz<.6?.25:0),10,0,.28);}
  for(let i=0;i<260;i++)tuft((R()-.5)*60,0,.05+R()*.9,1.7+1.2*R()*R(),7,0,.18);
  // drooping over the edge
  for(let i=0;i<500;i++){const x=(R()-.5)*60;for(let j=0;j<7;j++)blades.push(x+(R()-.5)*.4,0,.02+R()*.12,-(.35+1.0*R()*R()),3*PI/2+(R()-.5)*1.6,R(),(R()-.5)*.8,0);}
  for(let i=0;i<1500;i++){const x=(R()-.5)*(i<1150?54:140),cl=R(),dz=.05+Math.pow(R(),1.3)*3.6,size=.35+1.7*R()*R(),n=1+floor(R()*R()*5),ch=R();for(let j=0;j<n;j++){const X=x+(R()-.5)*.8,Z=dz+(R()-.5)*.5,s=size*(.75+.4*R()),ln=(R()-.5)*.7,c=fract1(ch+R()*.12);heads.push(X,0,Z,s,0,c,ln,0);blades.push(X,0,Z,s*1.0,R()<.5?0:PI,.5,ln*.35,0);}}
  for(let i=0;i<9000;i++){const x=(R()-.5)*(i<6500?70:220),y=8+R()*130;tuft(x,y,-.05-.25*R(),.45+.6*R(),6,1,.3);}
  for(let i=0;i<600;i++){const x=(R()-.5)*(i<430?54:130),y=-.2-2.6*R()*R(),ch=R();for(let j=0;j<1+floor(R()*3);j++)heads.push(x+(R()-.5)*.7,y+(R()-.5)*.5,-.3-.35*R(),.05,0,fract1(ch+R()*.1),0,0);}
  for(let i=0;i<9000;i++){const near=i<6500,x=(R()-.5)*(near?200:520),dz=4+(near?R()*220:Math.pow(R(),1.4)*340);tuft(x,0,dz,1.2+2.2*R()*R(),9,0,.8);}
  for(let i=0;i<64000;i++){const e=R()*2-1,x=260*e*(1+1.6*e*e*e*e),dz=2+R()*(i<48000?420:760),ch=fract1(floor((x+dz*.7)/9)*.37+R()*.3),s=1.+2.*R()*R();heads.push(x,0,dz,s,0,ch,(R()-.5)*.5,0);blades.push(x,0,dz,s,R()<.5?0:PI,.5,0,0);}
  const st=strip(4),sq=[-1,-1,1,1,-1,1,-1,1,1,1,1,1],n=blades.length/8;this.gb=new Mesh(st.v,[3],st.I,blades,[4,4]);this.gh=new Mesh(sq,[3],[0,1,2,1,3,2],heads,[4,4]);
  // birds: a loose flock or two before the wall
  this.birds=Array.from({length:24},(_,i)=>{const near=i>=14,y=near?26+(i-14)*10.5:0,g=i<7?[-24,24,-32]:i<14?[24,58,-36]:[(i%2?1:-1)*(3+5*R()),y,-(12*sstep(12,68,y)+.14*max(0,y-60)+6.5)];return{p:near?[g[0],g[1]+(R()-.5)*5,g[2]+(R()-.5)*3]:[g[0]+(R()-.5)*22,g[1]+(R()-.5)*14,g[2]+(R()-.5)*9],v:[(R()<.5?-1:1)*(.10+.12*R()),(R()-.4)*.06,(R()-.5)*.05],s:.8+.5*R(),ph:R()*TAU,w:.55+.3*R()};});},
 rts(){if(this.g&&this.g.w===W&&this.g.h===H)return;this.g=new RT(W,H,2,{ms:4,depth:true});this.t1=new RT(W,H,1);this.t2=new RT(W,H,1);this.tf=new RT(W,H,1);},
 render(x){if(!this.p)this.init();this.rts();const q=this.p,g=this.g,c=this.cam(x),F=focal('B'),U={uO:c.o,uR:c.R,uF:F,uAsp:ASP};
  const birds=new Float32Array(96);this.birds.forEach((b,i)=>{const p=b.p.map((v,k)=>v+b.v[k]*(x+20)),d=V.sub(p,c.o),z=V.dot(d,c.f);if(z<2)return;birds.set([V.dot(d,c.r)/z,V.dot(d,c.u)/z,b.s/z,.30+.75*sin(x*b.w+b.ph)],i*4);});
  g.bind();gl.viewport(0,0,W,H);gl.depthMask(true);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  fsq(q.w,{...U,uH:this.h.tex[0],uC:this.c.tex[0],uNoi:cloudTile(),uPx:H,uX:x,uS:this.s,uSun:this.sun,uBird:birds});
  q.g.use({...U,uH:this.h.tex[0],uC:this.c.tex[0],uX:x});this.gb.draw();this.gh.draw();g.resolve();gl.disable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);
  const a=this.cam(x-.5),b=this.cam(x+.5),plat=sstep(-20,-8,x),B={...U,uD:g.tex[1],uO0:a.o,uO1:b.o,uR0:a.R,uR1:b.R,uShut:mix(.145,.2,plat),uMax:mix(.040,.055,plat),uPlat:plat};
  this.t1.bind();fsq(q.b,{...B,uC:g.tex[0],uStep:1,uN:16});this.t2.bind();fsq(q.b,{...B,uC:this.t1.tex[0],uStep:1/15,uN:6});
  // what stands nearer in the coast's own picture hides the cliff
  this.tf.bind();fsq(q.m,{...U,uC:this.t2.tex[0],uD:POST.env.tex[1],uW:g.tex[1],uS:this.s,uPx:[1/W,1/H]});return this.tf;}};
const fract1=v=>v-Math.floor(v);
VEILS.wall={
 // the cliff belongs to the coast: it is drawn over the coast's pictures; past the change its flowers give way to the next world's, which look the same
 draw(x,L,J){if(x<-L.inn||x>L.cross||(J&&J.leg===legI('C')))return null;return{tex:CLIFF_LINK.render(x).tex,van:[.5,.5],rad:0};},
 // the shade of the wall on her while she is close to it
 tint(x){const k=sstep(-52,-40,x)*sstep(-12,-22,x);return[1-.10*k,1-.07*k,1-.02*k];}};
// uD: the coast as it was drawn (z of its second picture: distance, 0 or very large: sky), uW: how far the cliff is in every point
const FS_CLFFADE=`in vec2 uv;out vec4 o;uniform sampler2D uC,uD,uW;uniform float uS;uniform vec2 uPx;${G_CLFCAM}${G_CLFN}
// how much a point of the coast's picture (distance z along the ray through q) stands before the cliff (distance D): points inside the headland are not to be seen, and where a rock rises out of the meadow the grass thins out softly on it
float before(vec2 q,float z,float D){vec3 d=normalize(rayOf(q)),p=uO+d*z/uS;if(uO.y>136.&&(uO+d*D/uS).y>100.)return 1.-smoothstep(136.,175.,uO.y);return z<D*.93&&!(p.y<136.&&p.z>-(off(p.y)+1.)&&abs(p.x+4.)<130.)?1.:0.;}
void main(){vec4 w=texture(uW,uv);float k=1.;if(w.a>.01){float D=w.r/w.a*length(rayOf(uv))*uS,h=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){float z=texture(uD,uv+vec2(float(i),float(j))*uPx*.7).z;h+=z>0.&&z<3500.?before(uv+vec2(float(i),float(j))*uPx*.7,z,D):0.;}k=1.-smoothstep(.35,.85,h/9.);}o=texture(uC,uv)*k;}`;
