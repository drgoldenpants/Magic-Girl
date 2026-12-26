// ---------- the city: the gardens between the boulevard and the harbour quay, seen from above by night: in every bay a parterre with clipped hedges, ribbons of flowers,
// gravel and a lawn in two mowings; low lamps along the paths. At the first crossing under her way two small gardens: one round a fountain, one with a bowling lane, an arbour and a glasshouse. The paths themselves, the pools, the pavilions and the posts stand in 39a_city_sea.js (lowland): the same places here ----------
const CGARD=(()=>{
const Z=[];for(let z=452;z<700;z+=31)Z.push(z);
const X0=-33.2,X1=13.8,Z0=436.4,Z1=Z[Z.length-1]+15.6;
const GF=`
float gb(vec2 p,vec2 h){vec2 a=abs(p)-h;return length(max(a,0.))+min(max(a.x,a.y),0.);}
float gc(float d,float w){return clamp(.5-d/w,0.,1.);}
// a line of half width r, its light kept where it is thinner than a pixel
float gl1(float d,float r,float w){return clamp(.5+(r-abs(d))/w,0.,1.)*min(1.,2.*r/w);}

// one lawn of the gardens by the sea: q from its middle, H half its size, w a pixel in metres. Kerb, clipped hedge, ribbon of flowers, a cross of gravel to a ring round the bed in the middle; lt: light from its small lamps, em: the lamps
vec3 parterre(vec2 q,vec2 H,float w,inout vec3 lt,inout vec3 em){vec2 p=vP.xz,cn=p-q;float h=h12(ivec2(floor(cn))+ivec2(3000)),h2=fract(h*7.3),d=gb(q,H),fine=1.-smoothstep(.03,.12,w),a=mix(.5,n2(p*13.),fine),b=n2(p*1.1),e=n2(p*.33+7.),big=step(5.,H.x);
 vec3 grav=vec3(.33,.27,.20)*(.80+.25*b+.20*a);float s_=h<.33?q.x+q.y:h<.66?q.x-q.y:q.x,st=mix(smoothstep(-.1,.1,sin(s_*1.55)),.5,smoothstep(.6,2.2,w));
 vec3 lawn=mix(vec3(.040,.108,.030),vec3(.068,.152,.042),st)*(.72+.36*e+.20*a),al;
 float mid=gb(q,vec2(H.x*.35,3.5)),cross_=min(abs(q.x),abs(q.y))-.62,gr=min(max(mid-1.25,-mid-.2),mix(9.,cross_,big));al=mix(lawn,grav,gc(gr,w));
 float gap=-(min(abs(q.x),abs(q.y))-1.05),cr=length(abs(q)-H+vec2(3.3)),fl=max(abs(d+2.05)-.42,gap),hed=max(abs(d+.95)-.34,gap);
 if(big>.5){float sc=h2<.5?abs(length(vec2(abs(q.x)-H.x*.68,abs(q.y)-H.y*.62))-1.55)-.36:max(abs(abs(q.x)-H.x*.68)+abs(abs(q.y)-H.y*.62)-1.9,1.-abs(abs(q.x)-H.x*.68)-abs(abs(q.y)-H.y*.62));fl=min(fl,max(sc,1.7-mid));}
 {float n=mix(n2(p*5.5),.5,smoothstep(.1,.4,w)),n1=mix(n2(p*11.+9.),.5,smoothstep(.05,.2,w));vec3 F1=h2<.25?vec3(.55,.05,.10):h2<.5?vec3(.60,.36,.05):h2<.75?vec3(.46,.13,.42):vec3(.62,.58,.52),F2=h2<.25?vec3(.60,.52,.42):h2<.5?vec3(.50,.07,.05):h2<.75?vec3(.62,.50,.58):vec3(.52,.16,.30);
  vec3 bed=mix(mix(F1,F2,smoothstep(.40,.60,n2(p*1.7+3.))),vec3(.030,.085,.022),smoothstep(.62,.40,n)*.8)*(.65+.7*n1);al=mix(al,bed,gc(fl,w));}
 al*=1.-.45*gc(hed-.38,w+.5);al=mix(al,mix(vec3(.018,.055,.016),vec3(.055,.130,.032),smoothstep(0.,-.22,hed)*.7+.4*mix(n2(p*8.),.5,smoothstep(.06,.3,w))),gc(hed,w));
 al=mix(al,vec3(.42,.38,.32)*(.85+.3*a),max(gl1(d+.12,.12,w),gl1(mid-1.25,.07,w)*.7));
 {float u=abs(q.x)/H.x>abs(q.y)/H.y?q.y:q.x;vec2 g=vec2(fract(u/2.75+.5)*2.75-1.375,d+.45);lt+=vec3(1.,.70,.38)*.62*exp(-dot(g,g)*.8);em+=vec3(3.2,2.15,1.05)*gc(length(g)-.065,w)*min(1.,.018/(w*w));}
 lt+=vec3(1.,.72,.42)*.26*exp(-pow(max(mid-.5,0.)/1.7,2.))*step(0.,mid);return al;}
// the border between the gardens and the promenade: x from 116 to 127.6. A hedge, waves of flowers and tall grass, a kerb, a track for bicycles with lamps let into its edge
vec3 border(vec2 p,float w,inout vec3 lt,inout vec3 em){float x=p.x-116.,fine=1.-smoothstep(.03,.12,w),a=mix(.5,n2(p*13.),fine),b=n2(p*1.1),wv=1.05*sin(p.y*.21)+.35*sin(p.y*.53+1.),n=mix(n2(p*5.5),.5,smoothstep(.1,.4,w)),n1=mix(n2(p*11.+9.),.5,smoothstep(.05,.2,w));
 vec3 g=vec3(.034,.085,.026)*(.7+.6*n1),al=g;float c=fract(p.y/46.);vec3 F1=c<.34?vec3(.50,.08,.20):c<.67?vec3(.58,.34,.06):vec3(.36,.14,.46),F2=c<.34?vec3(.62,.52,.48):c<.67?vec3(.54,.10,.05):vec3(.58,.50,.62);
 al=mix(al,mix(F1,g,smoothstep(.62,.40,n)*.75)*(.65+.7*n1),gc(abs(x-2.6-wv*.6)-.62,w));al=mix(al,mix(F2,g,smoothstep(.62,.40,n)*.75)*(.65+.7*n1),gc(abs(x-4.6-wv*.6)-.50,w));
 float tuft=length(vec2(x-3.6-wv*.6,fract(p.y/2.3)*2.3-1.15));al=mix(al,vec3(.30,.27,.13)*(.5+.8*n1),gc(tuft-.42,w));
 float hed=abs(x-.62)-.40;al*=1.-.4*gc(hed-.38,w+.5);al=mix(al,mix(vec3(.018,.055,.016),vec3(.055,.130,.032),smoothstep(0.,-.22,hed)*.7+.4*mix(n2(p*8.),.5,smoothstep(.06,.3,w))),gc(hed,w));
 vec3 tr=vec3(.235,.105,.075)*(.82+.22*b+.16*a);float dash=gl1(x-9.35,.06,w)*step(fract(p.y/3.),.5);tr=mix(tr,vec3(.55,.52,.46),max(dash,max(gl1(x-7.25,.05,w),gl1(x-11.35,.05,w))));al=mix(al,tr,gc(6.95-x,w));al=mix(al,vec3(.42,.38,.32)*(.85+.3*a),gl1(x-6.85,.14,w));
 {vec2 q=vec2(fract(p.y/3.4)*3.4-1.7,x-6.62);lt+=vec3(1.,.70,.38)*.80*exp(-dot(q,q)*.55);em+=vec3(3.2,2.15,1.05)*gc(length(q)-.065,w)*min(1.,.018/(w*w));q=vec2(fract(p.y/6.8+.5)*6.8-3.4,x-1.5);lt+=vec3(1.,.70,.38)*.55*exp(-dot(q,q)*.5);}
 return al;}`;
const GH=`in vec3 vP;in vec4 vA,vB;`+GF;
const FS=GH+`void main(){vec2 p=vP.xz;float k=floor((p.y-436.5)/31.),lz=p.y-452.-31.*k,w=max(length(fwidth(p))*.75,.004),h=h12(ivec2(int(k)+71,p.x<-4.?1:2));vec4 m=cmap(p);vec3 v=normalize(uEye-vP),em=vec3(0.);
 bool west=p.x<-4.;vec2 c=west?vec2(-19.3,-1.2):vec2(5.6,-1.2),H=west?vec2(13.6,13.4):vec2(7.9,13.4),q=vec2(p.x,lz)-c;float d=gb(q,H);
 float fine=1.-smoothstep(.03,.12,w),a=mix(.5,n2(p*13.),fine),b=n2(p*1.1),e=n2(p*.33+7.);
 // gravel, raked
 vec3 grav=vec3(.27,.245,.21)*(.76+.25*b+.20*a),al=grav;
 // the lawn: mown in stripes, every bay another way
 float s_=h<.5?p.x+p.y:p.x-p.y,st=mix(smoothstep(-.1,.1,sin(s_*1.55)),.5,smoothstep(.6,2.2,w));vec3 lawn=mix(vec3(.034,.150,.034),vec3(.052,.205,.048),st)*(.76+.34*e+.20*a);
 // west: a lawn round a terrace of gravel (there lie the pool or the pavilion); east: three round lawns in gravel, tables under the parasols between them
 float hed=9.,fl=9.,la=9.,ring=9.;
 if(west){float t=gb(q-vec2(-.5,.2),vec2(8.5,5.5))-.9,cr=length(abs(q)-vec2(11.,10.8));la=max(d+1.9,-t);la=max(la,2.2-cr);la=max(la,.75-abs(q.x+.5)*step(6.,abs(q.y)));ring=t;la=min(la,max(t+2.6,9.));hed=min(abs(d+1.35),max(abs(t-.45),.9-abs(q.x+.5)));fl=min(abs(t-1.35)-.42,max(cr-1.55,.45-cr));fl=min(fl,abs(d+2.35)-.38);fl=max(fl,1.05-abs(q.x+.5)*step(6.,abs(q.y)));hed=min(hed,abs(cr-1.95));}
 else{float g=9.;for(int i=-1;i<=1;i++)g=min(g,length(q-vec2(-3.9,float(i)*8.6)));la=min(g-2.5,max(d+1.25,-(min(abs(q.x-1.9)-2.2,g-3.5))));hed=min(abs(g-2.75),abs(d+.75)+step(q.x,-6.)*9.);fl=min(abs(g-2.05)-.40,g-.55);ring=g-3.2;}
 al=mix(al,lawn,gc(la,w));
 // flowers: clumps of one colour, two colours to a bay
 {vec3 F1=h<.25?vec3(.55,.05,.10):h<.5?vec3(.60,.36,.05):h<.75?vec3(.46,.13,.42):vec3(.62,.58,.52),F2=h<.25?vec3(.60,.52,.42):h<.5?vec3(.50,.07,.05):h<.75?vec3(.62,.50,.58):vec3(.52,.16,.30);float n=mix(n2(p*5.5),.5,smoothstep(.1,.4,w)),n1=mix(n2(p*11.+9.),.5,smoothstep(.05,.2,w));
  vec3 bed=mix(mix(F1,F2,smoothstep(.40,.60,n2(p*1.7+3.))),vec3(.030,.085,.022),smoothstep(.62,.40,n)*.8)*(.65+.7*n1);al=mix(al,bed,gc(fl,w));}
 // hedges: a dark side towards the eye, a lit top, and the shade they throw
 {float sh=gc(hed-.75,w+.5);al*=1.-.45*sh*(1.-gc(hed-.36,w));float n=mix(n2(p*8.),.5,smoothstep(.06,.3,w));vec3 g=mix(vec3(.018,.055,.016),vec3(.050,.120,.030),smoothstep(.36,.05,hed)*.7+.4*n);al=mix(al,g,gc(hed-.36,w));}
 // a kerb of pale stone round the whole and along the gravel
 al=mix(al,vec3(.42,.38,.32)*(.85+.3*a),max(gl1(d+.12,.11,w),gl1(ring,.08,w)*.8));
 // stepping stones over the lawn
 if(west){vec2 t=vec2(abs(q.x)-11.6,fract(q.y/.9)*.9-.45);al=mix(al,vec3(.34,.31,.27),gc(gb(t,vec2(.42,.26))-.05,w)*step(abs(q.y),8.6)*step(la,-.0));}
 vec3 L=lampsAt(p);vec3 lt=clight(vec3(0,1,0),m.w*.15,0.)+L*1.15+vec3(.060,.052,.048);
 // small lamps in the ground beside the paths, each with its pool of light: one every 2.6 metres along the border and round the terrace
 {float u=abs(d+.55)<.9?(abs(q.x)/H.x>abs(q.y)/H.y?q.y:q.x):9.;vec2 g=vec2(fract(u/2.6+.5)*2.6-1.3,d+.55);float r2=dot(g,g),on=step(abs(d+.55),2.4)*step(u,8.9);
  float u2=abs(d+.55)<2.4?(abs(q.x)/H.x>abs(q.y)/H.y?q.y:q.x):0.;vec2 g2=vec2(fract(u2/2.6+.5)*2.6-1.3,d+.55);lt+=vec3(1.,.70,.38)*(.85*exp(-dot(g2,g2)*1.1))*step(abs(d+.55),2.4);em+=vec3(3.4,2.3,1.15)*gc(sqrt(r2)-.07,w)*min(1.,.02/(w*w))*on;
  lt+=vec3(1.,.72,.42)*.30*exp(-pow(ring/1.6,2.));}
 vec3 col=al*lt+em;o=vec4(cair(col,vP),1.);vel=velo(vA,vB);}`;
// the two small gardens: outlines, and what lies in them (all in metres of the plan)
const PA=[[23.3,995.9],[49.0,995.9],[49.1,1013.0],[34.1,1012.2],[28.6,1004.9],[24.8,1000.0]],PB=[[32.3,1029.5],[49.0,1030.4],[49.0,1045.3],[24.0,1045.3],[19.2,1044.6],[20.8,1041.0],[23.9,1037.4],[28.7,1033.5]],FA=[40.6,1004.4];
const arr=P=>P.map(p=>`vec2(${p.map(v=>v.toFixed(2))})`).join();
const FP=GH+`const vec2 PA[${PA.length}]=vec2[${PA.length}](${arr(PA)});const vec2 PB[${PB.length}]=vec2[${PB.length}](${arr(PB)});
// distance to an outline that bulges everywhere, negative inside
float gpA(vec2 p){float d=-1e3;for(int i=0;i<${PA.length};i++){vec2 a=PA[i],e=normalize(PA[(i+1)%${PA.length}]-a);d=max(d,dot(p-a,vec2(e.y,-e.x)));}return d;}
float gpB(vec2 p){float d=-1e3;for(int i=0;i<${PB.length};i++){vec2 a=PB[i],e=normalize(PB[(i+1)%${PB.length}]-a);d=max(d,dot(p-a,vec2(e.y,-e.x)));}return d;}
void main(){vec2 p=vP.xz;float w=max(length(fwidth(p))*.75,.004);vec4 m=cmap(p);vec3 em=vec3(0.),lt=clight(vec3(0,1,0),m.w*.15,0.)+lampsAt(p)*1.15+vec3(.050,.044,.042),al;
 float fine=1.-smoothstep(.03,.12,w),a=mix(.5,n2(p*13.),fine),b=n2(p*1.1),e=n2(p*.33+7.);bool A=p.y<1020.;float d=A?gpA(p):gpB(p);
 vec3 grav=vec3(.34,.28,.21)*(.80+.25*b+.20*a);
 if(A){vec2 q=p-vec2(${FA});float r=length(q),an=atan(q.y,q.x),pa=min(max(abs(q.x)-.95,q.y),abs(q.y)-.95);   // paths to the shops, to the street and to the west
  float path=min(r-4.5,pa),la=max(-path+.12,d+.62);float s_=sin((p.x*.8+p.y)*1.35);vec3 lawn=mix(vec3(.045,.115,.030),vec3(.072,.160,.043),mix(smoothstep(-.1,.1,s_),.5,smoothstep(.6,2.2,w)))*(.74+.34*e+.20*a);
  al=mix(grav,lawn,gc(la,w));
  // the place round the basin: slabs in rings
  float ri=floor(r/.72),u=an/6.28318*floor(ri*6.+7.)+ri*.37;float gap=min(abs(fract(r/.72)-.5)*-.72+.36,(.5-abs(fract(u)-.5))*r*6.28318/floor(ri*6.+7.));vec3 slab=vec3(.40,.35,.28)*(.80+.30*h12(ivec2(int(ri)*31+5,int(floor(u))+97))+.12*a);slab*=1.-.55*gc(gap-.018,w)*min(1.,.036/w);al=mix(al,slab,gc(r-4.32,w));
  // a ring of flowers open to the paths, ribbons along the outer paths, a hedge round everything
  float fl=max(abs(r-5.45)-.55,-pa+.30),n1=mix(n2(p*11.+9.),.5,smoothstep(.05,.2,w)),n=mix(n2(p*5.5),.5,smoothstep(.1,.4,w));fl=min(fl,max(abs(d+1.55)-.36,-pa+.5));fl=max(fl,-(r-4.8));
  vec3 bed=mix(mix(vec3(.60,.10,.22),vec3(.66,.56,.46),smoothstep(.40,.60,n2(p*1.7+3.))),vec3(.030,.085,.022),smoothstep(.62,.40,n)*.8)*(.65+.7*n1);al=mix(al,bed,gc(fl,w));
  float hed=min(max(abs(d+.72)-.36,-pa+.12),max(abs(r-6.35)-.24,-pa+.3));al*=1.-.45*gc(hed-.40,w+.5);vec3 g=mix(vec3(.018,.055,.016),vec3(.055,.130,.032),smoothstep(0.,-.22,hed)*.7+.4*mix(n2(p*8.),.5,smoothstep(.06,.3,w)));al=mix(al,g,gc(hed,w));
  al=mix(al,vec3(.44,.40,.33)*(.85+.3*a),max(gl1(d+.11,.11,w),gl1(r-4.42,.10,w)*step(.1,pa)));
  // lamps in the ground: round the place and beside the paths
  {float k=fract(an/6.28318*14.+.5)-.5;vec2 g2=vec2(k/14.*6.28318*r,r-4.72);lt+=vec3(1.,.70,.38)*.95*exp(-dot(g2,g2)*.9)*step(abs(g2.y),2.6);em+=vec3(3.4,2.3,1.15)*gc(length(g2)-.07,w)*min(1.,.02/(w*w));}
  lt+=vec3(.20,.55,.70)*.55*exp(-max(r-1.2,0.)*.9);}
 else{// slabs of warm stone with a course of brick every third row
  vec2 c=vec2(p.x+floor(p.y/.62)*.31,p.y)/vec2(.93,.62),f=fract(c);ivec2 ci=ivec2(floor(c));float gap=min(min(f.x,1.-f.x)*.93,min(f.y,1.-f.y)*.62);al=mix(vec3(.33,.28,.225),vec3(.30,.17,.115),step(.5,float(((ci.y%4)+4)%4==0)))*(.72+.40*h12(ci+ivec2(900,40))+.14*a);al*=1.-.5*gc(gap-.012,w)*min(1.,.024/w);al*=.86+.26*b;
  // the bowling lane: raked gravel between boards, balls lie on it
  {vec2 q=p-vec2(42.3,1034.6);float r=gb(q,vec2(5.3,1.75));al*=1.-.35*gc(r-.5,w+.4);al=mix(al,vec3(.25,.15,.08)*(.8+.4*a),gc(r-.14,w));al=mix(al,grav*1.25*(1.-.10*gl1(fract(q.y*2.)-.5,.12,w*2.)),gc(r,w));for(int i=0;i<7;i++){vec2 o=vec2(2.9+.62*sin(float(i)*2.4)*(1.+.2*float(i)),.55*cos(float(i)*2.4+.6));float t=length(q-o)-(i==0?.05:.075);al*=1.-.5*gc(length(q-o-vec2(.05,.05))-.10,w+.05);al=mix(al,i==0?vec3(.60,.20,.05):i<4?vec3(.42,.44,.47):vec3(.16,.17,.20),gc(t,w));}}
  // raised beds of timber with rows of greens
  {vec2 q=p-vec2(27.6,1040.9);q=vec2(q.x+q.y*.0,q.y);vec2 k=clamp(floor(q/vec2(3.6,2.1)+.5),vec2(-1.,-1.),vec2(1.,1.)),o=q-k*vec2(3.6,2.1);float r=gb(o,vec2(1.42,.62)),on=step(.5,float(gpB(vec2(27.6,1040.9)+k*vec2(3.6,2.1)+vec2(-1.4,-.6))<-.7));float h=h12(ivec2(int(k.x)+41,int(k.y)+77));
   al*=1.-.45*gc(r-.35,w+.4)*on;al=mix(al,vec3(.27,.165,.085)*(.8+.4*a),gc(r-.09,w)*on);float row=mix(smoothstep(.15,.45,abs(fract(o.y*2.9)-.5)),.5,smoothstep(.1,.35,w)),lf=mix(n2(p*9.),.5,smoothstep(.05,.25,w));vec3 gr=mix(mix(vec3(.050,.150,.030),vec3(.140,.200,.040),h),h>.66?vec3(.40,.10,.10):h>.33?vec3(.20,.09,.22):vec3(.42,.30,.06),smoothstep(.62,.80,lf)*.8);al=mix(al,mix(vec3(.050,.032,.020),gr*(.6+.8*lf),row),gc(r,w)*on);}
  float hed=max(abs(d+.55)-.34,-min(min(abs(p.x-37.)-1.3,49.-p.x-.8),1045.3-p.y-1.2));al*=1.-.45*gc(hed-.40,w+.5);vec3 g=mix(vec3(.018,.055,.016),vec3(.055,.130,.032),smoothstep(0.,-.22,hed)*.7+.4*mix(n2(p*8.),.5,smoothstep(.06,.3,w)));al=mix(al,g,gc(hed,w));
  // lamps in the boards of the lane and along the hedge
  {vec2 q=p-vec2(42.3,1034.6);vec2 g2=vec2(fract(q.x/2.1+.5)*2.1-1.05,abs(q.y)-2.05);float on=step(abs(q.x),6.2);lt+=vec3(1.,.70,.38)*.9*exp(-dot(g2,g2)*1.1)*on*step(abs(g2.y),2.);em+=vec3(3.4,2.3,1.15)*gc(length(g2)-.06,w)*min(1.,.016/(w*w))*step(abs(q.x),5.3);}
  lt+=vec3(1.,.70,.40)*(.60*exp(-pow(max(gb(p-vec2(43.,1041.),vec2(3.6,1.6)),0.)/1.3,2.))+.55*exp(-pow(max(gb(p-vec2(34.6,1041.2),vec2(2.4,1.5)),0.)/1.2,2.)));}
 o=vec4(cair(al*lt+em,vP),1.);vel=velo(vA,vB);}`;
// two things that stand there. The arbour: posts and beams of oak with vines on them, bulbs in rows, a long table laid under it. The glasshouse: iron and panes on a wall of stone, lit, full of plants. Both 1 : 1, long along x
function models({G,box,tube,quad,blob}){const oak=[.23,.135,.07],pale=[.36,.24,.13],iron=[.035,.05,.045],Q=rng(771),M_={},bulb=(g,x,y,z)=>box(g,x,y,z,.075,.09,.075,[4.2,2.5,1.1],2);
 {const g=G(),L=7.2,W=3.2,H=2.75;for(let i=0;i<4;i++)for(const s of[-1,1]){const x=(i/3-.5)*L;box(g,x,H/2,s*W/2,.16,H,.16,oak);box(g,x,.10,s*W/2,.30,.20,.30,[.34,.31,.26]);for(const e of[-1,1])if(abs(x+e*.5)<L/2)box(g,x+e*.26,H-.28,s*W/2,.42,.09,.08,oak);}
  for(const s of[-1,1])box(g,0,H+.08,s*W/2,L+.7,.18,.12,oak);for(let i=0;i<=14;i++)box(g,(i/14-.5)*(L+.3),H+.24,0,.075,.15,W+.8,pale);
  for(let i=0;i<30;i++){const s=Q()<.5?-1:1,x=(Q()-.5)*L,z=s*(W/2-Q()*Q()*1.5);blob(g,x,H+.36+Q()*.10,z,.30+.25*Q(),.13+.08*Q(),.28+.2*Q(),5,3,[[.022,.070,.022],[.032,.088,.024],[.018,.055,.022]][i%3],Q);if(i%3===0)blob(g,x,H-.1,s*W/2+s*.05,.09,.26+.2*Q(),.09,4,3,i%2?[.20,.045,.16]:[.045,.12,.035],Q);}
  for(let k=-1;k<=1;k++)for(let i=0;i<13;i++){const t=i/12;bulb(g,(t-.5)*L,H-.10-.30*4*((t*3)%1)*(1-(t*3)%1)*.8,k*.95);}
  box(g,0,.76,0,5.4,.07,.95,pale);box(g,0,.80,0,5.2,.012,.42,[.62,.58,.50]);for(const x of[-2.2,0,2.2])for(const z of[-.3,.3])box(g,x,.37,z,.10,.74,.10,oak);for(const s of[-1,1]){box(g,0,.45,s*.98,5.2,.06,.34,pale);for(const x of[-2.2,0,2.2])box(g,x,.21,s*.98,.08,.42,.28,oak);for(let i=0;i<6;i++){tube(g,-2.2+i*.88,s*.30,.80,.815,.13,.135,10,[.60,.58,.54]);tube(g,-1.95+i*.88,s*.20,.80,.95,.03,.042,6,[.40,.48,.50],4);}}
  for(const x of[-1.8,0,1.8]){tube(g,x,0,.81,1.05,.09,.09,8,[3.4,1.9,.75],2);tube(g,x,0,1.05,1.12,.11,.03,8,iron);}for(const[x,c]of[[-.9,[.05,.12,.05]],[.9,[.30,.04,.05]]]){tube(g,x,.05,.81,1.02,.045,.045,7,c,4);tube(g,x,.05,1.02,1.14,.045,.016,7,c,4);}M_.arbor=g;}
 {const g=G(),L=4.8,W=3.0,B=.55,H=2.25,T=3.35,lit=[.62,.37,.155];box(g,0,B/2,0,L,B,W,[.36,.32,.26]);box(g,0,B+.02,0,L+.10,.06,W+.10,[.44,.40,.33]);
  const pane=(a,b,c,d)=>quad(g,a,b,c,d,lit,2),X=L/2,Z=W/2;pane([-X,B,Z],[X,B,Z],[X,H,Z],[-X,H,Z]);pane([X,B,-Z],[-X,B,-Z],[-X,H,-Z],[X,H,-Z]);pane([X,B,Z],[X,B,-Z],[X,H,-Z],[X,H,Z]);pane([-X,B,-Z],[-X,B,Z],[-X,H,Z],[-X,H,-Z]);
  pane([-X,H,Z],[X,H,Z],[X,T,0],[-X,T,0]);pane([X,H,-Z],[-X,H,-Z],[-X,T,0],[X,T,0]);for(const s of[-1,1])quad(g,[s*X,H,s*Z],[s*X,H,-s*Z],[s*X,T,0],[s*X,T,0],lit,2);
  // what grows inside stands against the panes
  for(let i=0;i<26;i++){const s=Q()<.5?-1:1,e=i%5===0,x=e?s*(X-.10):(Q()-.5)*(L-.6),z=e?(Q()-.5)*(W-.6):s*(Z-.10),h=.25+Q()*.5;blob(g,x,B+h*.8,z,.16+.14*Q(),h,.16+.10*Q(),5,3,[[.016,.050,.016],[.026,.062,.016],[.012,.038,.018]][i%3],Q);}
  for(let i=0;i<7;i++)blob(g,(i/6-.5)*(L-1),H+.42+.2*Q(),(Q()-.5)*1.5,.34,.42,.34,6,3,[.018,.055,.018],Q);
  const rod2=(a,b,t)=>{const u=V.sub(b,a),l=V.len(u),d=V.mul(u,1/l),s=V.norm(V.cross(d,abs(d[1])>.9?[1,0,0]:[0,1,0])),n=V.cross(s,d),P=(o,i,j)=>V.add(o,V.add(V.mul(s,i*t/2),V.mul(n,j*t/2)));for(const[i,j,k,m]of[[-1,-1,1,-1],[1,-1,1,1],[1,1,-1,1],[-1,1,-1,-1]])quad(g,P(a,k,m),P(a,i,j),P(b,i,j),P(b,k,m),iron);};
  for(let i=0;i<=8;i++){const x=(i/8-.5)*L;for(const s of[-1,1]){rod2([x,B,s*Z*1.01],[x,H,s*Z*1.01],i%8?.045:.08);rod2([x,H,s*Z*1.01],[x,T+.02,0],i%8?.045:.08);}}for(const s of[-1,1]){for(const y of[H,1.42])rod2([-X,y,s*Z*1.01],[X,y,s*Z*1.01],.05);rod2([-X,(H+T)/2+.01,s*Z*.51],[X,(H+T)/2+.01,s*Z*.51],.04);for(let k=-2;k<=2;k++)if(k)rod2([s*X*1.005,B,k*Z/2.5],[s*X*1.005,T-abs(k)/2.5*(T-H),k*Z/2.5],.045);rod2([s*X*1.005,H,-Z],[s*X*1.005,H,Z],.05);}
  rod2([-X-.05,T+.05,0],[X+.05,T+.05,0],.10);for(let i=0;i<=12;i++)box(g,(i/12-.5)*L,T+.14,0,.03,.12,.03,iron);box(g,X+.03,1.35,0,.05,1.9,.95,[.16,.09,.05]);box(g,X+.06,1.65,0,.03,1.1,.70,[1.2,.78,.38],2);box(g,X+.35,.14,0,.6,.28,1.2,[.38,.35,.29]);M_.ghouse=g;}
 return M_;}
// its place on the ground (gy: height as drawn), its lamps, and what stands in it. R of its own: nothing else in the city moves
function lay({gy,fix,LT,LC,mul,halo,trees,lampsW,S}){const R=rng(40417),put=(m,x,z,a,o={})=>fix.push({m,x,y:gy(x,z),z,a,sx:1,sy:1,sz:1,c:R(),...o});
 for(const z of Z){for(let x=-31;x<14;x+=21)LT.point(x,z+14,4.4,mul(LC.lamp,1.0),19);for(let t=-7;t<14;t+=17)LT.point(-6.5,z+t,4.4,mul(LC.lamp,1.0),19);
  LT.point(-20,z+7,2.6,mul(LC.lamp,.6),13);for(const e of[-9,0,9])LT.point(7.5,z+e,2.2,mul(LC.lamp,.42),9);
  // flowers with leaves along the ribbons, tubs at the corners of the terrace, benches that look over the lawn
  for(const s of[-1,1])for(const e of[-1,1]){put('tub',-19.8+s*8.6,z-1+e*5.6,R()*7);put('bed',-19.3+s*11.0,z-1.2+e*10.8,0,{sx:1.7,sy:1.1,sz:1.7});}
  for(const e of[-1,1]){put('bench',-19.3+e*6,z+10.4,PI);put('bench',-19.3+e*6,z-12.4,0);}
  for(const e of[-1,0,1])put('bed',1.7,z-1.2+e*8.6,0,{sx:1.3,sy:1.25,sz:1.3});}
 // what stands in the border by the sea
 for(let z=-1086,k=0;z<-92;z+=13,k++){if(k%3===2)put('bench',122.2,z+6,-PI/2);const wv=1.05*sin(z*.21)+.35*sin(z*.53+1);if(k%2)trees.push({t:'cypress',x:119.6+wv*.6,y:gy(119.6,z),z,a:R()*7,s:.55+.2*R(),c:R()});else trees.push({t:'citrus',x:119.6+wv*.6,y:gy(119.6,z),z,a:R()*7,s:.8+.25*R(),c:R()});}
 // the two small gardens at the crossing
 const post=(x,z,a)=>{const y=gy(x,z);lampsW.push([x,y,z,a]);LT.point(x,z,4.35,mul(LC.lamp,1.05),17);halo(x,y+4.4,z,.55,[3.0,1.95,.95]);halo(x,y+4.4,z,2.3,[.13,.075,.03],1);for(const e of[-1,1])halo(x+cos(a)*e*.62,y+3.73,z-sin(a)*e*.62,.45,[2.8,1.75,.8]);},tr=(t,x,z,s)=>trees.push({t,x,y:gy(x,z),z,a:R()*7,s,c:R()});
 {const[x,z]=FA,y=gy(x,z);fix.push({m:'fountain',x,y,z,a:0,sx:.55,sy:.55,sz:.55,c:0});S.fountains.push([x,z,.55]);halo(x,y+.7,z,3.8,[.03,.12,.20],1);LT.point(x,z,1.2,[.12,.45,.62],9);
  for(const s of[-1,1])for(const e of[-1,1]){put('bench',x+s*2.75,z+e*2.75,Math.atan2(-s,-e));put('bed',x+s*3.95,z+e*3.95,PI/4*(s*e>0?-1:1),{sx:1.5,sy:1.1,sz:.8});}
  post(36.9,1000.9,PI/4);post(44.4,1008.0,PI/4);tr('citrus',46.4,998.6,.95);tr('plane',46.0,1010.2,.72);tr('citrus',34.6,999.0,.9);tr('citrus',36.2,1009.7,1);tr('cypress',28.6,999.0,.8);tr('cypress',31.9,1007.6,.75);
  for(const e of[-1,1]){put('tub',x+e*1.35,996.5,R()*7);put('tub',48.4,z+e*1.35,R()*7);}}
 {const a=43.0,b=1041.0;put('arbor',a,b,0);LT.point(a-1.8,b,2.4,mul(LC.bulb,.9),8);LT.point(a+1.8,b,2.4,mul(LC.bulb,.9),8);halo(a,gy(a,b)+2.5,b,4.6,[.10,.058,.022],1);
  put('ghouse',34.6,1041.2,0);LT.point(34.6,1041.2,1.6,mul(LC.shop,.9),10);halo(34.6,gy(34.6,1041.2)+1.8,1041.2,4.4,[.10,.060,.024],1);
  post(37.2,1032.2,0);post(24.9,1038.2,0);put('bench',39.2,1037.4,PI);put('bench',45.4,1037.4,PI);put('cafe',38.6,1043.2,.4,{par:1});put('cafe',29.0,1036.3,1.1,{par:1});put('barrow',31.0,1037.8,.5);
  tr('citrus',47.6,1037.6,.9);tr('citrus',31.4,1033.4,.95);tr('cypress',22.0,1042.6,.8);for(const e of[-1.6,0,1.6])put('tub',37.4,1041.0+e,R()*7);}}
// one sheet a little over the ground, open where the paths of stone lie
function mesh(gy){const v=[],I=[],put=(x0,x1,z0,z1)=>{const nx=Math.ceil((x1-x0)/5),nz=Math.ceil((z1-z0)/5),o=v.length/3;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+(x1-x0)*i/nx,z=z0+(z1-z0)*j/nz;v.push(x,gy(x,z)+.10,z);}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=o+j*(nx+1)+i;I.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2);}};
 for(const z of Z){put(X0,-5.5,z-15.5,z+12.5);put(-2.5,X1,z-15.5,z+12.5);}const n=I.length;
 for(const P of[PA,PB]){const c=[0,1].map(k=>P.reduce((a,p)=>a+p[k],0)/P.length),Q=[];P.forEach((p,i)=>{const q=P[(i+1)%P.length],m=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/3);for(let j=0;j<m;j++)Q.push([mix(p[0],q[0],j/m),mix(p[1],q[1],j/m)]);});const N=Q.length,o=v.length/3;
  for(let k=0;k<=5;k++)for(const q of Q){const x=mix(c[0],q[0],k/5),z=mix(c[1],q[1],k/5);v.push(x,gy(x,z)+.10,z);}for(let k=0;k<5;k++)for(let i=0;i<N;i++){const a=o+k*N+i,b=o+k*N+(i+1)%N;I.push(a,a+N,b,b,a+N,b+N);}}return[new Mesh(v,[3],I.slice(0,n)),new Mesh(v,[3],I.slice(n))];}
const VS_=`layout(location=0)in vec3 aP;out vec3 vP;out vec4 vA,vB;void main(){vP=aP;vA=uVP*vec4(aP,1.);vB=uPVP*vec4(aP,1.);gl_Position=vA;}`;
let P=null;const prog=()=>P||=[new Prog('cgard',CITYFS+CLITE.GLSL+FS,CITYVS+VS_),new Prog('cgard2',CITYFS+CLITE.GLSL+FP,CITYVS+VS_)];
const C=[[-10,4,(Z0+Z1)/2],[36,19,1020]],rad=[140,36];
function draw(X,M){C.forEach((c,i)=>{if(!X.vis(c,rad[i]))return;prog()[i].use(X.u);M[i].draw();});}
return{GLSL:GF,lay,mesh,prog,models,draw,cap:{arbor:4,ghouse:4}};})();
