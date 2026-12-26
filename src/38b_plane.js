// ---------- the one flight only: the airliner above the clouds (scene S, 38_above.js). Maker, airline and marks are invented. ----------
// 1 unit = 2 m. Own axes: nose -z, top +y, right wing +x, origin at the middle of the fuselage; 30 units long, 31 wide.
// Materials: 11 hot metal of the core, 0 fuselage, 1 wing, 2 bare metal, 3 nacelle, 4 fan, 5 spinner, 6 hot end, 7 fin, 8 tailplane, 9 inside of the inlet, 10 pylon and fairings
const PLANE=(()=>{
 const R0=1.42,EX=4.75;
 // half width and height of the middle line of the fuselage at z
 const body=z=>{if(z<-9.6){const t=clamp((z+15)/5.4,0,1),q=1-t;return[R0*Math.pow(1-Math.pow(q,2.15),.60),-.40*q*q*q-.10*q*q];}
  if(z>4.6){const t=clamp((z-4.6)/10.4,0,1);return[R0*(1-.94*Math.pow(t,1.75)),1.12*Math.pow(t,1.9)];}return[R0,0];};
 // wing: height, front edge and depth at the distance x from the middle
 const wy=x=>-.80+.095*(x-1.1)+.0052*(x-1.1)*(x-1.1),wl=x=>-4.6+(x-1.1)*.70,wc=x=>x<5.3?mix(6.9,4.25,(x-1.1)/4.2):mix(4.25,1.35,(x-5.3)/9.7);
 const grid=(v,I,P,nu,nv,mat,flip,uv)=>{const o=v.length/9,a=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)a.push(P(i/nu,j/nv));const at=(i,j)=>a[j*(nu+1)+i];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=at(i,j);let n=V.cross(V.sub(at(min(i+1,nu),j),at(max(i-1,0),j)),V.sub(at(i,min(j+1,nv)),at(i,max(j-1,0))));if(V.len(n)<1e-9)n=[0,0,-1];n=V.mul(V.norm(n),flip?-1:1);const q=uv?uv(i/nu,j/nv):[i/nu,j/nv];v.push(...p,...n,q[0],q[1],mat);}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const b=o+j*(nu+1)+i;I.push(b,b+1,b+nu+2,b,b+nu+2,b+nu+1);}};
 // section of a wing: u runs from the back edge over the top to the front and back below
 const foil=(u,t)=>{const up=u<.5,c=.5+.5*Math.cos(u*TAU),y=5*t*(.2969*Math.sqrt(c)-.126*c-.3516*c*c+.2843*c*c*c-.1036*c*c*c*c);return[c,(up?y*1.12:-y*.82)+.018*(1-c)*0];};
 const wing=(v,I,s,st,mat)=>{const at=q=>{const k=clamp(q,0,1)*(st.length-1),i=min(floor(k),st.length-2),t=k-i;return st[i].map((a,j)=>mix(a,st[i+1][j],t));};   // st: x, y, front, depth, thickness, lean (0 flat, 1 upright)
  grid(v,I,(u,q)=>{const[x,y,l,c,t,e]=at(q),[a,h]=foil(u,t),A=e*PI/2;return[s*(x-h*c*Math.sin(A)),y+h*c*Math.cos(A),l+a*c];},40,(st.length-1)*3,mat,s>0,(u,q)=>[.5+.5*Math.cos(u*TAU),at(q)[0]]);
  const e=at(1);grid(v,I,(u,q)=>{const[a,h]=foil(u/2,e[4]),h2=foil(1-u/2,e[4])[1],A=e[5]*PI/2,H=mix(h,h2,q)*e[3];return[s*(e[0]-H*Math.sin(A)),e[1]+H*Math.cos(A),e[2]+a*e[3]];},20,1,mat,s<0,()=>[.5,e[0]]);};
 const lathe=(v,I,cx,cy,rows,n,mat,flip,sq)=>{const k=rows.length-1;grid(v,I,(u,q)=>{const i=min(floor(q*k+1e-6),k-1),t=q*k-i,a=rows[i],b=rows[i+1],z=mix(a[0],b[0],t),r=mix(a[1],b[1],t),h=u*TAU;return[cx+Math.sin(h)*r,cy+Math.cos(h)*r*(sq||1),z];},n,k,mat,flip,(u,q)=>[u,q*k]);};
 const VSP=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aU;uniform mat4 uMVP,uM,uMq;out vec3 vW,vN,vU,vL,vS;   // uMVP is multiplied out beforehand: so far from the origin the card's own sums are too coarse for thin parts lying close together
void main(){vL=aP;vec4 w=uM*vec4(aP,1.);vW=w.xyz;vS=(uMq*vec4(aP,1.)).xyz-w.xyz;vN=aN;vU=aU;gl_Position=uMVP*vec4(aP,1.);}`;
 const GLY=`// letters of strokes in a box .40 wide and .46 high: 0 S, 1 O, 2 L, 3 M, 4 A, 5 R, 6 F, 7 -, 8 4, 9 7
float sgm(vec2 p,vec2 a,vec2 b){vec2 d=b-a,e=p-a;return length(e-d*clamp(dot(e,d)/dot(d,d),0.,1.));}
float glyph(int c,vec2 p){p-=vec2(.04,.04);const float W_=.36,H_=.38,M_=.19;
#define S_(a,b,c_,d) sgm(p,vec2(a,b),vec2(c_,d))
 if(c==0)return min(min(S_(W_,H_,0.,H_),S_(0.,H_,0.,M_)),min(min(S_(0.,M_,W_,M_),S_(W_,M_,W_,0.)),S_(W_,0.,0.,0.)));
 if(c==1)return abs(bx(p-vec2(W_,H_)*.5,vec2(W_,H_)*.5,.13));
 if(c==2)return min(S_(0.,H_,0.,0.),S_(0.,0.,W_,0.));
 if(c==3)return min(min(S_(0.,0.,0.,H_),S_(0.,H_,.18,.14)),min(S_(.18,.14,W_,H_),S_(W_,H_,W_,0.)));
 if(c==4)return min(min(S_(0.,0.,.18,H_),S_(.18,H_,W_,0.)),S_(.08,.13,.28,.13));
 if(c==5)return min(min(S_(0.,0.,0.,H_),S_(0.,H_,W_,H_)),min(min(S_(W_,H_,W_,M_),S_(W_,M_,0.,M_)),S_(.14,M_,W_,0.)));
 if(c==6)return min(min(S_(0.,0.,0.,H_),S_(0.,H_,W_,H_)),S_(0.,M_,.28,M_));
 if(c==7)return S_(.06,M_,.30,M_);
 if(c==8)return min(min(S_(.27,0.,.27,H_),S_(.27,H_,0.,.12)),S_(0.,.12,W_,.12));
 return min(S_(0.,H_,W_,H_),S_(W_,H_,.10,0.));}
`;
 // what the heaps of 38q_high_sky.js that are nearer than the airliner leave of it (uFg: how near they are and how thick, uFgk: 0 from the passage on)
 const G_FG=`uniform sampler2D uFg;uniform float uFgk;float fgV(float D){if(uFgk<=0.)return 1.;vec2 q=textureLod(uFg,gl_FragCoord.xy/uRes,0.).xy;return 1.-uFgk*q.y*smoothstep(.75,1.25,D*q.x);}
`,FS_FG=`in vec2 uv;uniform sampler2D uL,uZ;layout(location=0)out vec4 o;void main(){float n=0.,w=1e-4;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec4 c=textureLod(uZ,uv+vec2(i,j)*vec2(.009,.016),0.);if(c.a>.01){n+=c.a*c.a/max(c.z,.02);w+=c.a;}}o=vec4(n/w/170./* metres in a unit of that sky */,clamp(texture(uL,uv).a,0.,1.),0.,1.);}`;
 const FSP=G_NOISE+G_CAM+G_FG+`uniform mat4 uM;uniform vec3 uSun,uSunC,uSky,uHor,uGnd;uniform float uFr,uFan;in vec3 vW,vN,vU,vL,vS;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float bx(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float cov(float d,float px){return smoothstep(px*.75,-px*.75,d);}
${GLY}// what the skin mirrors: royal blue above, the pale belt of the horizon with its towers of cloud, below it rosy sheets with the dark sea between them that glide by, and the sun
const vec3 ROSE=vec3(1.42,1.02,1.08);
vec3 env(vec3 d,float ro){float y=d.y;vec3 c=mix(uHor*1.10,uSky*vec3(.52,.72,1.12),smoothstep(0.,.42+ro,y));float a=atan(d.x,-d.z),n=fbm2(vec2(a*3.2,y*7.)+vec2(0.,3.),4),h=.12*(n-.35)*(1.-ro);
 vec2 g=d.xz/(abs(y)+.10)+vec2(0.,-uFr*.022);vec3 k=mix(uSky*vec3(.10,.22,.46),uGnd*ROSE*1.25+uSunC*.05,smoothstep(.36,.54,fbm2(g*vec2(.9,.42),3)));c=mix(c,k,smoothstep(.03+.2*ro,-.03-.2*ro,y-h));float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,10.)*.16+pow(s,3.)*.06);return c;}
// what stands in the empty cabin behind a window. q: place in the window (-1..1), k: random numbers. The back of a seat with its white cover, sometimes a lamp over it
vec4 seat(vec2 q,vec3 k){vec2 c=vec2((k.x-.5)*.55,-.72+.16*k.y);float d=bx(q-c,vec2(.55,.78),.30),a=smoothstep(.06,-.06,d);
 vec3 col=mix(vec3(.030,.050,.115),vec3(.075,.105,.20),smoothstep(-.6,.6,q.x-c.x+q.y-c.y));col=mix(col,vec3(.62,.58,.52),smoothstep(.05,-.05,bx(q-c-vec2(0.,.56),vec2(.34,.17),.08)));col+=vec3(.10,.07,.04)*smoothstep(.05,0.,abs(d+.07));
 return vec4(col,a);}
// livery: white, a pale grey belly, a wave of deep sea blue with a golden edge that rises towards the fin
const vec3 sea=vec3(.012,.105,.165),gold=vec3(.62,.33,.075),coral=vec3(.62,.115,.060);
vec3 livery(vec3 L,float px){float w=.62*pow(clamp((L.z+7.)/19.,0.,1.),2.1)*3.3-.80+.10*sin(L.z*.55),b=L.y-w;vec3 al=mix(vec3(.60,.61,.63),vec3(.34,.37,.42),cov(L.y+.86,.03+px));
 al=mix(al,sea*(1.+.35*n2(L.zy*vec2(.6,1.1))),cov(b,px*1.2)*smoothstep(-8.,-6.,L.z));al=mix(al,gold,cov(abs(b-.045)-.032,px)*smoothstep(-8.,-5.,L.z)*min(1.,.045/px)*smoothstep(12.2,10.4,L.z));return mix(al,coral,cov(abs(b-.150)-.022,px)*smoothstep(-6.,-2.,L.z)*min(1.,.035/px)*smoothstep(12.2,10.4,L.z));}
float chord(float x){return x<5.3?mix(6.9,4.25,(x-1.1)/4.2):mix(4.25,1.35,(x-5.3)/9.7);}
void main(){vec3 n=normalize(vN),vw=normalize(uEye-vW),v=vw*mat3(uM);if(dot(n,v)<0.)n=-n;float m=floor(vU.z+.5),px=length(fwidth(vL))*.75+1e-5;vec3 L=vL,al=vec3(.80,.81,.82),em=vec3(0.);float ro=.13,mt=0.,ao=1.,sg=L.x<0.?-1.:1.;float glass=0.;
 float fine=smoothstep(.045,.012,px);
 if(m==0.){
  al=livery(L,px);
  // joints of the panels, rows of rivets; both vanish before they are finer than a point
  float a=atan(L.x,L.y)*1.42;vec2 q=vec2(L.z/1.27,a/.74);q.x+=.5*mod(floor(q.y),2.);vec2 id=floor(q),e=(.5-abs(fract(q)-.5))*vec2(1.27,.74);float pl=h11(dot(id,vec2(17.3,31.7)));al*=.90+.15*pl;ro+=.12*(pl-.5);
  float jo=max(cov(e.x-.011,px),cov(e.y-.011,px))*min(1.,.05/px);al*=1.-.55*jo;al*=1.+.10*cov(e.x-.032,px)*(1.-jo)*min(1.,.03/px);vec2 rv=vec2(fract(L.z*13.)-.5,fract(a*13.)-.5)/13.;float rr=(e.x<.055&&e.x>.02)||(e.y<.055&&e.y>.02)?1.:0.;al*=1.-.45*rr*cov(length(rv)-.016,px)*smoothstep(.040,.014,px);
  // grime that the air has drawn out backwards, thickest on the belly and behind the doors
  {float g1=fbm2(vec2(L.z*.55,a*5.5),4),g2=fbm2(vec2(L.z*1.6+9.,a*17.),3);al*=1.-smoothstep(.46,.78,g1*.6+g2*.4)*(.07+.20*smoothstep(.1,-1.0,L.y));ro+=.14*smoothstep(.4,.7,g2);}
  // small hatches, vents and their red frames
  for(int i=0;i<7;i++){float fi=float(i);vec2 hp=vec2(L.z-(-11.2+fi*3.35+h11(fi*3.1)),L.y-(-.42-.45*h11(fi*5.7)));float hd=bx(hp,vec2(.13+.10*h11(fi),.11),.05);al*=1.-.55*cov(abs(hd)-.010,px)*min(1.,.04/px);al=mix(al,coral,cov(abs(hd-.05)-.008,px)*step(.55,h11(fi*9.3))*min(1.,.03/px));al*=1.-.5*cov(length(hp-vec2(.0,-.04))-.022,px);}
  // the name of the line (invented) above the windows and its registration near the tail, in drawn strokes; read from the left on both sides
  {float u=(L.z+9.4)*(sg<0.?1.:-1.)+(sg<0.?0.:3.9),v=L.y-.56;if(u>0.&&u<3.9&&v>0.&&v<.46){float ci=floor(u/.55);vec2 g=vec2(fract(u/.55)*.55,v);int c=int(ci);al=mix(al,sea*.9,cov(glyph(c==3?3:c==4?4:c==5?5:c==6?4:c,g)-.028,px)*min(1.,.06/px));}
   float u2=(L.z-6.2)*(sg<0.?1.:-1.)+(sg<0.?0.:2.0),v2=L.y+.10;if(u2>0.&&u2<2.0&&v2>0.&&v2<.30){float ci=floor(u2/.33);vec2 g=vec2(fract(u2/.33)*.33,v2)*1.55;int c=int(ci);al=mix(al,vec3(.05,.06,.09),cov((glyph(c==0?3:c==1?6:c==2?7:c==3?1:c==4?8:9,g)-.030)/1.55,px)*min(1.,.04/px));}}
  float sk=.012*(n2(vec2(L.z*1.7,a*2.3))-.5)+.006*(n2(vec2(L.z*5.,a*6.))-.5);n=normalize(n+vec3(0.,sk*3.,sk*2.));
  // doors with a frame, a small window and a handle
  float win=1.;for(int i=0;i<4;i++){float dz=i==0?-10.55:i==1?-4.95:i==2?3.35:9.15;vec2 p=vec2(L.z-dz,L.y-.17);float d=bx(p,vec2(.27,.50),.08);win*=step(.33,abs(p.x));al*=1.-.60*cov(abs(d)-.009,px)*min(1.,.02/px);al*=1.-.12*cov(abs(d-.045)-.03,px);float dw=length((p-vec2(0.,-.17+.34)*vec2(1.,1.))/vec2(.045,.065))-1.;al=mix(al,vec3(.55),cov((dw-.35)*.055,px));al=mix(al,vec3(.10,.09,.085),cov(dw*.055,px));al=mix(al,vec3(.35),cov(bx(p-vec2(sg*.13,.0),vec2(.06,.012),.01),px));}
  // the row of windows
  const float PI_=.2667;float zz=L.z/PI_,wi=floor(zz);vec2 p=vec2((fract(zz)-.5)*PI_,L.y-.30);if(L.z>-10.1&&L.z<10.2&&win>.5){float d=bx(p,vec2(.060,.090),.045);al=mix(al,vec3(.62,.63,.65),cov(d-.020,px));float in_=cov(d,px)*smoothstep(.16,.07,px);
   if(in_>0.){float s=wi+(sg>0.?0.:300.);vec3 k=vec3(h11(s*1.37+2.),h11(s*2.71+7.),h11(s*3.33+4.));
    // into the cabin: the lit wall behind, the backs of empty seats, reading lamps
    vec3 dd=-v;float ax=max(abs(dd.x),.12);vec2 par=vec2(dd.z,dd.y)/ax,q1=(p+par*.055)/vec2(.075,.105);vec2 far=vec2(L.z,L.y)+par*2.2;vec3 cab=mix(vec3(.60,.36,.17),vec3(.95,.68,.40),smoothstep(-.4,1.2,far.y))*(.55+.45*smoothstep(.45,.1,abs(fract(far.x*.9)-.5)));cab*=smoothstep(-.9,.2,far.y)*.8+.2;q1.x*=-sg;
    vec4 pr=seat(vec2(q1.x,-q1.y),k);vec3 c=mix(cab*.85,pr.rgb*(uHor*.55+uSky*.3+vec3(.75,.52,.30)),pr.a*step(.18,k.y));
    if(k.x>.72)c+=vec3(1.6,1.15,.65)*exp(-dot(q1-vec2(.3,-.75),q1-vec2(.3,-.75))*14.);
    // blinds: some half down
    float bl=k.z>.66?1.-2.1*h11(s*5.1):-9.;c=mix(c,vec3(.55,.52,.47)*(uHor*.8+uSky*.3)*(.88+.12*step(.5,fract(p.y/.022))),cov((bl-(p.y/.09))*-.09,px)*step(-5.,bl));c+=env(reflect(-vw,normalize(mat3(uM)*n)),0.)*.10;
    c*=mix(.55,1.,smoothstep(0.,-.03,d));em=mix(em,c,in_);al*=1.-in_;glass=in_;ro=mix(ro,.02,in_);}}
  // cockpit: six panes in dark frames, dark inside but for the lamps of the instruments
  if(L.z<-12.2){float ph=atan(L.x,-(L.z+11.2)),an=abs(ph);float cy=L.y-.36+.10*an;float d=max(bx(vec2(an-.60,cy),vec2(.60,.20-.05*an),.05),-9.);al=mix(al,vec3(.030),cov(d-.035,px));float pn=min(min(abs(an),abs(an-.42)),abs(an-.84));float g=cov(d,px)*(1.-cov(pn-.018,px));vec3 c=vec3(.030,.035,.045);float si=ph>0.?1.:-1.;vec2 pq=vec2(an*26.,cy*34.),pi_=floor(pq);float h=h11(dot(pi_,vec2(17.,59.)));c+=(h<.33?vec3(.10,.9,.35):h<.66?vec3(1.,.55,.10):vec3(.20,.55,1.))*step(.80,h11(h*91.))*step(cy,-.02)*smoothstep(.36,.20,length(fract(pq)-.5))*.55;c+=env(reflect(-vw,normalize(mat3(uM)*n)),0.)*.08;em=mix(em,c,g);al*=1.-g;glass=max(glass,g);ro=mix(ro,.02,g);}
  // the shade under the wing roots
  ao*=1.-.45*exp(-pow((L.y+.80)/.32,2.))*smoothstep(-5.4,-3.4,L.z)*smoothstep(3.4,1.4,L.z);
 }else if(m==1.||m==8.){float c=vU.x,x=abs(vU.y),ch=m==1.?chord(min(x,15.)):mix(3.3,1.25,x/5.6),d=c*ch;al=vec3(.36,.38,.42);ro=.24;bool top=vN.y>0.;
  // all lengths in units: the front edge is a row of slats of bare metal, behind it lie long planks of skin, then spoilers, flaps and ailerons with dark gaps
  float hg=m==1.?.735:.68,sl=m==1.?.115:.055,j=0.,gap=0.,lit=0.;
  float pk=(c-sl)/(hg-sl)*(m==1.?5.:3.),pi=floor(pk),pf=.5-abs(fract(pk)-.5),pd=pf*(hg-sl)*ch/(m==1.?5.:3.);bool box=c>sl&&c<hg;
  float rx=m==1.?2.65:1.4,rq=x/rx+(box?.37*pi:0.),rf=(.5-abs(fract(rq)-.5))*rx,id=h11(floor(rq)*7.1+pi*3.3+(top?0.:50.));
  if(box){al*=.86+.22*id;ro+=.14*(id-.5);j=max(.55*cov(pd-.006,px),.45*cov(rf-.006,px));
   vec2 rv=(fract(vec2(x,d)*9.)-.5)/9.;float e=min(pd,rf);al*=1.-.40*step(.018,e)*step(e,.075)*cov(length(rv)-.013,px)*smoothstep(.034,.012,px);}
  if(c<sl&&x<15.05){al=mix(vec3(.80,.81,.83),al,smoothstep(.55,.75,c/sl)*.6);mt=.80*(1.-smoothstep(.55,.75,c/sl)*.7);ro=.15;gap=.8*cov(abs((.5-abs(fract(x/1.55+.2)-.5))*1.55)-.008,px);}
  gap=max(gap,cov(abs(d-sl*ch)-.010,px));lit=cov(abs(d-sl*ch-.030)-.010,px);
  gap=max(gap,cov(abs(d-hg*ch)-.014,px));lit=max(lit,cov(abs(d-hg*ch-.040)-.012,px));
  if(m==1.){float s1=min(min(abs(x-5.3),abs(x-10.4)),min(abs(x-13.6),abs(x-7.8)));if(c>hg){gap=max(gap,cov(s1-.012,px));al*=x>10.4&&x<13.6?.94:1.;}
   // spoilers: a row of plates in front of the flaps, their hinges showing as small dark points
   if(top&&x>2.6&&x<10.4&&c>.60&&c<hg){float w=1.3,k=floor((x-2.6)/w),e=(.5-abs(fract((x-2.6)/w)-.5))*w;al*=.955+.07*h11(k+3.);j=max(j,max(cov(e-.010,px),cov(abs(d-.60*ch)-.008,px)));al*=1.-.5*cov(length(vec2(e-.22,d-.60*ch-.05))-.028,px);}
   float t=step(x,15.05);al=mix(sea*1.2,al,t);if(x>15.05&&x<15.35)al=gold;}
  // what the air has drawn over it: thin streaks from front to back, stains behind the joints, polished places
  {float s1=fbm2(vec2(x*9.,c*1.6),4),s2=fbm2(vec2(x*31.,c*3.+7.),3),k=smoothstep(.42,.74,s1*.65+s2*.35);al*=1.-(top?.15:.24)*k*smoothstep(.02,.3,c);ro+=.16*k;}
  if(m==1.&&top){float wk=cov(abs(d-.585*ch)-.018,px)*step(1.7,x)*step(x,4.7)*step(.35,fract(x*2.6));al=mix(al,coral,wk*.8);   // no foot behind this line
   for(int i=0;i<3;i++){float fx=i==0?6.4:i==1?9.1:11.9;vec2 q=vec2(x-fx,d-.36*chord(fx));al*=1.-.45*cov(abs(length(q)-.085)-.010,px);al*=1.-.18*exp(-abs(q.x)/.05)*smoothstep(0.,.1,q.y)*exp(-max(q.y,0.)*1.2);}
   float so=smoothstep(.55,.05,abs(x-${EX.toFixed(2)}))*smoothstep(.15,.75,c)*(.5+.8*fbm2(vec2(x*13.,c*3.),3));al*=1.-.26*so;}
  if(m==1.&&!top){vec2 ov=vec2(fract(x/1.05)-.5,(c-.38)*5.);float od=length(ov*vec2(3.2,3.))-.62;al*=1.-.4*cov(abs(od)*.3-.012,px)*step(2.,x)*step(x,13.);}
  al*=1.-.55*j*min(1.,.012/px+.12);al*=1.-.85*gap*min(1.,.022/px+.15);al*=1.+.22*lit*min(1.,.02/px);
  if(m==1.){ao*=1.-.42*smoothstep(3.0,1.1,x);n=normalize(n+vec3(.010*(n2(vec2(x*1.9,d*1.3))-.5)+.03*(h11(id*91.)-.5)*float(box),0.,.02*(n2(vec2(x*1.3+5.,d*2.1))-.5)));}
 }else if(m==2.){al=vec3(.78,.78,.80);mt=1.;ro=.12;}
 else if(m==3.){float an=atan(L.x-sg*${EX.toFixed(2)},L.y+1.62),r=length(vec2(L.x-sg*${EX.toFixed(2)},L.y+1.62)),w=an*r;al=sea*1.15;ro=.10;
  // cowls: a golden ring, the joint of the reverser, hinges below, latches, a round door for the oil, the maker's mark
  al=mix(al,gold,cov(abs(L.z+2.75)-.035,px));float j=max(max(cov(abs(L.z+3.95)-.007,px),cov(abs(L.z+1.98)-.012,px)),max(cov(abs(abs(an)-1.5)*r-.007,px),cov(abs(abs(an)-3.05)*r-.007,px)));
  vec2 rv=vec2(fract(L.z*11.)-.5,fract(w*11.)-.5)/11.;float e=min(abs(L.z+3.95),abs(L.z+1.98));al*=1.+.6*step(.02,e)*step(e,.09)*cov(length(rv)-.013,px)*smoothstep(.034,.012,px);
  al=mix(al,vec3(.62),cov(bx(vec2(L.z+3.3,abs(an)*r-1.15),vec2(.10,.018),.01),px));al*=1.-.5*cov(abs(length(vec2(L.z+4.45,abs(an)*r-.95))-.10)-.008,px);
  {vec2 q=vec2(L.z+3.45,abs(an)*r-.72);float k=abs(length(q)-.16)-.022;k=min(k,max(abs(q.y+.05*sin(q.x*20.))-.020,abs(q.x)-.15));al=mix(al,vec3(.78),cov(k,px));}
  al*=1.-.55*j*min(1.,.02/px+.1);float g=fbm2(vec2(w*7.,L.z*.8),4);al*=1.-.30*smoothstep(.45,.75,g)*smoothstep(-5.3,-2.2,L.z);al=mix(al,vec3(.50,.50,.52),smoothstep(-2.10,-2.02,L.z)*.9);}
 else if(m==11.){// the core behind the fan: metal that the heat has coloured, straw, brown and blue in rings
  float t=smoothstep(-2.4,-.4,L.z)+.10*(fbm2(L.xz*3.+L.y,3)-.5);al=mix(vec3(.62,.60,.57),vec3(.55,.42,.24),smoothstep(.25,.50,t));al=mix(al,vec3(.36,.22,.20),smoothstep(.50,.66,t));al=mix(al,vec3(.22,.27,.38),smoothstep(.66,.85,t));mt=.92;ro=.26;
  float an=atan(L.x-sg*${EX.toFixed(2)},L.y+1.62);al*=1.-.5*cov(abs(fract(L.z*3.1)-.5)/3.1-.008,px)*min(1.,.02/px);al*=1.-.25*cov(abs(fract(an*12./6.28318)-.5)*.2-.006,px);ao*=.55+.45*smoothstep(-2.2,-1.5,L.z);}
 else if(m==4.){// the fan: swept blades, quick, so their edges run into each other
  vec2 d=vec2(L.x-sg*${EX.toFixed(2)},L.y+1.62);float r=length(d)/.73,a=atan(d.y,d.x)*sg+uFan-1.1*r*r;float b=fract(a*20./6.28318),bl=smoothstep(.0,.35,b)*smoothstep(1.,.62,b);al=mix(vec3(.05,.055,.065),vec3(.30,.31,.34),bl*.8+.1);al*=.35+.65*smoothstep(.2,.95,r);mt=.6;ro=.4;ao=.5;n=normalize(n+vec3(.4*(b-.5),.0,0.));}
 else if(m==5.){vec2 d=vec2(L.x-sg*${EX.toFixed(2)},L.y+1.62);float r=length(d)/.22,a=atan(d.y,d.x)*sg+uFan;al=vec3(.06,.065,.075);al=mix(al,vec3(.8),smoothstep(.13,.06,abs(fract(a/6.28318-r*1.1)-.5))*smoothstep(.1,.3,r)*.7);ao=.7;}
 else if(m==6.){al=vec3(.13,.115,.11);mt=.7;ro=.5;ao*=.45;em=vec3(.9,.30,.08)*.10*smoothstep(.45,.0,length(vec2(L.x-sg*${EX.toFixed(2)},L.y+1.62)));}
 else if(m==9.){al=vec3(.24,.25,.27);ro=.6;ao=.45+.55*smoothstep(-4.4,-5.2,L.z);}
 else if(m==10.){bool fa=abs(L.x)<1.7&&L.z<4.6;al=fa?livery(vec3(L.x,min(L.y,-.5),L.z),px):vec3(.70,.71,.735);float j=fa?max(cov(abs(fract(L.z/1.6)-.5)*1.6-.007,px),cov(abs(abs(L.x)-.55)-.007,px)*step(L.y,-1.2)):cov(abs(fract(L.z/.62+.3)-.5)*.62-.006,px);al*=1.-.45*j*min(1.,.02/px);float g=fbm2(vec2(L.z*.7,L.x*8.+L.y*5.),4);al*=1.-.28*smoothstep(.42,.74,g);ro=.24;ao*=fa?1.:.8;}
 else if(m==7.){// the fin: deep blue, a golden sun over three waves
  al=sea;float h=L.y-1.2,z=L.z-10.4-h*.52;vec2 p=vec2(z-.55,h-2.75);float r=length(p);al=mix(al,gold*1.35,cov(r-.78,px));float wv=min(min(abs(p.y+.30-.10*sin(p.x*4.2)),abs(p.y+.62-.10*sin(p.x*4.2+.9))),abs(p.y+.94-.10*sin(p.x*4.2+1.8)))-.060;al=mix(al,sea,cov(wv-.02,px)*cov(r-.82,px));al=mix(al,vec3(.80),cov(wv+.02,px)*cov(abs(p.x)-1.15,px)*step(p.y,-.18));al=mix(al,coral,cov(abs(h-.42-z*.10)-.05,px));al*=1.-.4*cov(abs(vU.x-.68)-.003,px/3.);if(vU.x<.05){al=vec3(.72);mt=.8;}}
 // light: sun, the sky above, the bright deck below; a clear coat that mirrors
 vec3 N=normalize(mat3(uM)*n);float nl=max(dot(N,uSun),0.),up=N.y*.5+.5,nv=max(dot(N,vw),0.);
 vec3 amb=mix(mix(uGnd*ROSE*1.05+uSunC*.04,uHor*vec3(.74,.76,.86),smoothstep(0.,.5,up)),uSky*vec3(.62,.84,1.16),smoothstep(.42,.90,up)),c=al*(1.-mt)*(uSunC*nl*.74+amb*.62*ao);
 // where the skin turns away within a point of the picture its mirror would make a string of dots along every rim: there it is dull
 float cv=smoothstep(.75,.15,length(fwidth(N)))*smoothstep(.17,.05,px);
 if((m==1.||m==8.)&&vU.x<.12||m==7.&&vU.x<.05)mt*=mix(.25,1.,cv);
 vec3 rf=env(reflect(-vw,N),ro);float F=mix(m==0.||m==3.?.13:.070,1.,pow(1.-nv,4.2)*(1.-ro)*.85*cv);vec3 sp=mix(vec3(F),al*(F*.4+.75),mt);c+=rf*sp*ao*(glass>0.?1.25:1.);
 vec3 H=normalize(uSun+vw);float nh=max(dot(N,H),0.),pw=mix(900.,60.,smoothstep(.02,.4,ro));c+=uSunC*sp*pow(nh,pw)*(pw*.022+1.)*step(0.,dot(N,uSun))*2.2*mix(.12,1.,cv);
 // the sun runs along everything round as the airliner draws past: the plates are a little uneven, so its glint is drawn out lengthwise
 if(m==0.||m==3.){vec3 A=normalize(uM[2].xyz);float hz=dot(H,A);vec3 Np=normalize(N-A*dot(N,A)),Hp=normalize(H-A*hz);float g=exp(-hz*hz/.045),q=max(dot(Np,Hp),0.);c+=uSunC*g*(pow(q,700.)*3.2+pow(q,60.)*.055)*(1.-glass)*smoothstep(-.05,.10,dot(N,uSun))*ao;}
 // the bright sheet below lights the belly: its blue does not melt into the sea
 if(m==0.||m==3.||m==10.){float dn=smoothstep(.25,-.65,N.y);c+=uGnd*ROSE*dn*ao*(al*.70+.035+.20*pow(1.-nv,2.2))*(1.-glass);}
 c+=em;float D=length(vW-uEye);c=mix(c,uHor*.92,1.-exp(-D*.00036));
 // a rim seen edge-on or far off may not be brighter than white: smoothed against the dark sky it would stand as a row of dots or as teeth
 float cp=mix(.74,m==1.||m==8.?5.:12.,smoothstep(.10,.45,nv)*smoothstep(.10,.03,px)*cv),mx=max(c.r,max(c.g,c.b));c*=min(1.,cp/max(mx,1e-3));float fv=fgV(D);oC=vec4(c,1.)*fv;oV=vec4(velOf(vW,vS),D,1.)*fv;}`;
 // the trails of the engines: water vapour that turns to ice a few lengths behind them, winds itself up, grows and catches the sun
 const VST=`#version 300 es
layout(location=0)in vec2 aQ;uniform mat4 uVP,uM;uniform vec3 uEye;uniform float uSide;out vec2 vQ;out vec3 vW;out float vS,vR;
void main(){float s=aQ.y*aQ.y*620.+1.5,R=.20+.010*s+.10*sqrt(s);vec3 b=vec3(uSide*(4.75+.35*sin(s*.045)*smoothstep(10.,90.,s)-.004*s),-1.62-.0035*s,-1.4+s);vec3 c=(uM*vec4(b,1.)).xyz,ax=normalize(mat3(uM)*vec3(0.,0.,1.)),x=normalize(cross(ax,uEye-c));vS=s;vR=R;vQ=aQ;vW=c+x*aQ.x*R*1.5;gl_Position=uVP*vec4(vW,1.);}`;
 // a round body of puffs, not a flat ribbon: the ray goes through it in five steps. The puffs stand still in the air while the airliner flies on; the wider the trail has grown, the larger they are. None is finer than the picture
 const FST=G_CAM+G_FG+`uniform sampler3D uBil;uniform sampler2D uCv;uniform mat4 uM;uniform vec3 uSun,uSunC,uSky,uHor,uGnd;uniform float uSide,uFr;in vec2 vQ;in vec3 vW;in float vS,vR;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
const mat3 RT=mat3(.80,.36,-.48,-.48,.877,.0,.421,.19,.877);float fp;
vec3 mid(float s){return vec3(uSide*(4.75+.35*sin(s*.045)*smoothstep(10.,90.,s)-.004*s),-1.62-.0035*s,-1.4+s);}
float wide(float s){return .20+.010*s+.10*sqrt(s);}
vec3 dm(vec3 p,float f){vec3 w=smoothstep(vec3(1.4),vec3(3.4),vec3(.25,.125,.0625)/(f*fp));return(textureLod(uBil,p*f,0.).rgb-.62)*w;}
float dens(vec3 p){vec3 l=transpose(mat3(uM))*(p-uM[3].xyz);float s=max(l.z+1.4,.1),R=wide(s),k=log2(R)-.4,i=floor(k),u=smoothstep(0.,1.,k-i),f=.17*exp2(-i);vec3 q=RT*p,n=mix(dm(q,f),dm(q+7.3,f*.5),u);return 1.-length(l.xy-mid(s).xy)/R+dot(n,vec3(2.1,1.45,.80))*mix(.30,1.,smoothstep(4.,90.,s))*mix(.35,1.,smoothstep(18.,110.,distance(p,uEye)));}   // close to the eye soft: hard puffs would flicker as they rush by
void main(){vec3 d=normalize(vW-uEye),ax=normalize(uM[2].xyz),c=(uM*vec4(mid(vS),1.)).xyz,o=c-uEye;float b=dot(d,ax),g=max(1.-b*b,mix(.0006,.02,smoothstep(5040.,5066.,uFr))/* far ahead one looks almost along it: with a greater least value the ray goes past it and its young thin end is missing */),t0=(dot(o,d)-b*dot(o,ax))/g,D=length(vW-uEye),hc=min(vR*1.35/sqrt(g),vR*6.);fp=max(D,1.)*2./(uF*uRes.y)/clamp(g*.55,.012,1.);   // seen along its length the puffs crowd together: they fade the sooner, or they stand there like a comb
 float age=mix(1.,.14,smoothstep(30.,330.,vS))*smoothstep(1.6,6.5,vS)*smoothstep(620.,380.,vS)*smoothstep(1.5,1.1,abs(vQ.x*1.5))*smoothstep(3.,26.,D)*mix(.55,1.,smoothstep(16.,80.,D))/* a fresh trail is thin: close to the eye one sees the clouds through it */,mu=max(dot(d,uSun),0.),T=1.,st=hc*.4,sg=1.7/vR*age;// near the engines it comes in swells, thick and thin by turns, not as one even ribbon
 {float pf=textureLod(uBil,vec3(vS*.021-uFr*.012,.3+vQ.x*.05,uSide*.21),0.).r+.6*textureLod(uBil,vec3(vS*.06-uFr*.03,.7+vQ.x*.12,.4),0.).r;age*=mix(1.,(.30+.95*smoothstep(.45,1.35,pf)),smoothstep(130.,50.,vS));}
 float go=(1.-smoothstep(5342.,5390.,uFr))*mix(1.,smoothstep(10.,300.,vS)*smoothstep(12.,110.,D),smoothstep(5330.,5374.,uFr))*smoothstep(620.,170.,vS)*fgV(D);/* its old end is so thin that it is not seen to come past the eye */if(go<=0.)discard;/* works on the finished picture of the trail, not on how thick it is: along the line of sight even a breath of it is seen. Also close to the eye, where the band turns over and would show its folds */   // the airliner is gone: what it drew thins out from its far young end on and has dissolved before the eye turns, else that end stands in the air like a searchlight
 if(age<.00001)discard;vec3 C=vec3(0.),am=uSky*.42+uHor*.30+uGnd*.14;
 float zc=textureLod(uCv,gl_FragCoord.xy/uRes,0.).z;
 for(int i=0;i<5;i++){float t=t0+hc*(float(i)*.4-.8);if(t<.5)continue;vec3 p=uEye+d*t;float e=dens(p);if(e<=0.)continue;float a=smoothstep(0.,1.2,e)*smoothstep(0.,1.2,e)*1.25*(zc>0.?smoothstep(0.,14.,zc-t):1.),al=1.-exp(-a*st*sg);if(al<.00005)continue;/* no higher: while the trail dissolves a threshold cuts hard blocks out of it */
  float s=max(dens(p+uSun*vR*.55),0.),li=exp(-s*2.6)*.78+.22*exp(-s*.7);C+=T*al*(am*(.55+.50*exp(-e*1.3))+uSunC*li*(.30+.62*pow(mu,5.)*(1.-.5*al)));T*=1.-al;}
 // seen close beside the sun the young droplets of ice have a breath of colour, the trail stays white
 {float an=acos(clamp(mu,-1.,1.)),ir=smoothstep(.03,.09,an)*smoothstep(.85,.35,an)*smoothstep(420.,120.,vS)*smoothstep(2.,14.,vS);vec3 q=.5+.5*cos(6.28318*(an*5.5+vQ.x*.35+vS*.004-vec3(0.,.33,.67)));C=mix(C,dot(C,vec3(.33))*(.30+1.40*q),ir*.05);}
 float a=(1.-T)*go;C*=go;if(a<.0002)discard;C=mix(C,uHor*.95*a,1.-exp(-D*.00036));oC=vec4(C,a);oV=vec4(velOf(vW,vec3(0.)),D,1.)*a;}`;
 // condensation: a torn sheet of mist over the top of each wing, and a thin twisting thread from each tip
 const VSC=`#version 300 es
layout(location=0)in vec4 aQ;uniform mat4 uVP,uM;uniform float uSide;uniform vec3 uEye;out vec4 vQ;out vec3 vW;
void main(){float x=aQ.x,u=aQ.y;vec3 b;if(aQ.w<.5){float wx=mix(1.8,13.5,x),front=-4.6+(wx-1.1)*.70,ch=wx<5.3?mix(6.9,4.25,(wx-1.1)/4.2):mix(4.25,1.35,(wx-5.3)/9.7);b=vec3(uSide*wx,-.80+.095*(wx-1.1)+.0052*(wx-1.1)*(wx-1.1)+.42+.55*u*u+.10*aQ.z,front+ch*(.22+1.15*u));}
 else{float s=u*u*60.,r=.05+.012*s;vec3 c=vec3(uSide*(15.7+.12*sin(s*1.3)),1.35+.10*cos(s*1.3)-.01*s,4.2+s);b=c;}
 vec4 w=uM*vec4(b,1.);if(aQ.w>.5)w.xyz+=normalize(cross(mat3(uM)*vec3(0.,0.,1.),uEye-w.xyz))*(x*2.-1.)*(.05+.012*u*u*60.)*2.;/* the thread turns its face to the eye */vW=w.xyz;vQ=aQ;gl_Position=uVP*w;}`;
 const FSC=G_NOISE+G_CAM+G_FG+`uniform vec3 uSunC,uSky,uHor,uSun;uniform float uFr;in vec4 vQ;in vec3 vW;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float x=vQ.x,u=vQ.y,a;if(vQ.w<.5){float n=fbm2(vec2(x*38.+vQ.z*3.,u*3.2-uFr*.33),4),m=fbm2(vec2(x*9.,u*1.4-uFr*.19)+7.,3);a=smoothstep(.34,.68,n)*smoothstep(.22,.52,m)*smoothstep(.34,.10,fwidth(u))/* seen on its edge the sheet is one point thin and would break into white dashes */*smoothstep(0.,.14,u)*smoothstep(1.,.35,u)*smoothstep(0.,.08,x)*smoothstep(1.,.7,x)*.92;}
 else{float n=fbm2(vec2(u*55.-uFr*.6,x*3.),4);a=smoothstep(1.,.25,abs(x*2.-1.))*smoothstep(0.,.05,u)*smoothstep(1.,.3,u)*(.10+.36*n);}
 a*=vQ.w<.5?smoothstep(12.,45.,distance(vW,uEye)):1.;   // close to the lens the sheet would stand as a pale pane in the sky
 a*=smoothstep(4.,18.,distance(vW,uEye));/* thinned away where the eye flies through it */a*=fgV(distance(vW,uEye));if(a<.004)discard;float mu=max(dot(normalize(vW-uEye),uSun),0.);vec3 c=uSky*.45+uHor*.45+uSunC*(.22+.55*pow(mu,5.));oC=vec4(c*a,a);oV=vec4(velOf(vW,vec3(0.)),distance(vW,uEye),1.)*a;}`;
 // lamps: a small bright point with a soft halo
 const VSL=`#version 300 es
layout(location=0)in vec2 aQ;layout(location=1)in vec4 aP;layout(location=2)in vec4 aC;uniform mat4 uVP,uM,uMq,uCamM;uniform vec3 uEye;uniform float uF,uFr;uniform vec2 uRes;out vec2 vQ;out vec4 vC;out vec3 vW,vS;
void main(){vec4 w=uM*vec4(aP.xyz,1.);float D=distance(w.xyz,uEye),r=max(aP.w,3.*D/(uF*uRes.y*.5));vec3 f=normalize(uEye-w.xyz);float on=1.;if(aC.a>.5&&aC.a<1.5){float t=fract(uFr/48.+.25);on=smoothstep(0.,.10,t)*smoothstep(.34,.12,t);}   // the beacon: one soft swell in two seconds
 vC=vec4(aC.rgb*on*min(1.,aP.w/r*1.4)*(1.-smoothstep(5318.,5352.,uFr)),1.);/* so far off that nothing is seen of the airliner any more its lamps go out too */vQ=aQ;vW=w.xyz;vS=(uMq*vec4(aP.xyz,1.)).xyz-w.xyz;vec3 p=w.xyz+f*.12+(uCamM[0].xyz*aQ.x+uCamM[1].xyz*aQ.y)*r;gl_Position=uVP*vec4(p,1.);}`;
 const FSL=G_CAM+G_FG+`in vec2 vQ;in vec4 vC;in vec3 vW,vS;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;void main(){float r=length(vQ);if(r>1.)discard;float k=exp(-r*r*40.)*3.2+pow(1.-r,3.)*.30;oC=vec4(vC.rgb*k*fgV(distance(vW,uEye)),0.);oV=vec4(0.);}`;
 // she is faster than it: it lies far ahead on her way, a speck at first, and grows; then the whole of it lies to the left below her, wings and all, and slides by slowly, from the fin to the nose, and stays behind
 // [picture, to the right, up, ahead of her]
 const REL=[[4850,-60,-26,1010],[4930,-52,-22,700],[4990,-40,-16,400],[5035,-31,-12.5,185],[5065,-26.5,-10.6,94],[5084,-24.5,-9.8,67],[5103,-23.4,-9.3,47],[5123,-22.7,-9,32],[5143,-22.3,-8.9,19],[5163,-22.3,-8.9,6],[5183,-23,-9.2,-8],[5203,-25,-10,-26],[5230,-30,-12,-60],[5260,-38,-15,-120]],FE=5236;
 const rel=f=>{const r=spline(REL,max(f,4850)),h=ABOVE.her(f),z=ABOVE.her(f)[2];return[h[0]+r[0]+.05*noise1(f*.03),h[1]+r[1]+.06*noise1(f*.037+5),z-r[2]];};
 let E0=null;const way=f=>{if(f<=FE)return rel(f);if(!E0){const a=rel(FE-2),b=rel(FE);E0={p:b,v:V.mul(V.sub(b,a),.5)};}const d=f-FE;return[E0.p[0]+E0.v[0]*d-.0006*d*d,E0.p[1]+E0.v[1]*(1-Math.exp(-d/60))*60+.035*d,E0.p[2]+E0.v[2]*d];};
 ABOVE.plane=f=>{const p=way(f),a=way(f-5),b=way(f+5),H=g=>V.sub(ABOVE.her(g+5),ABOVE.her(g-5)),v=V.norm(V.add(V.sub(V.sub(b,a),f>FE-8?[0,0,0]:H(f)),V.mul(H(clamp(f,4996,FE-8)),f>FE-8?0:3.3)))/* above the clouds she really is that much faster than this world says (HSPD), and before 4990 it does not know her way at all: else it would fly backwards while she comes up to it */,bank=clamp((a[0]+b[0]-2*p[0])/25*2.2,-.12,.12);
  return{m:M.mul(M.tr(...p),M.mul(M.ry(-Math.atan2(v[0],-v[2])),M.mul(M.rx(Math.asin(clamp(v[1],-1,1))*.8+.02),M.rz(-bank))))};};
 // Before this world begins (scene picture 5070) another eye flies ahead of it (MASTER), and that is nowhere near the way the airliner is counted from above: it would come from the right, behind her back. So until then its place
 // is given as she sees it, in the sky and the sea of clouds of 38q_high_sky.js: direction and distance from the eye. It flies on one course, a little to the left of her and below; she overhauls it by the same share of the distance
 // in every picture, so it grows evenly, out of a speck. At FS (film picture 3020) place, attitude and pace are those of the passage above
 const FS=5066.4,near_=ABOVE.plane,sees=(f,c)=>{const n=f-1225,h=HIGH.cam(c,n);return M.mul(h.w.map((v,i)=>i>11?+(i>14):v),M.invRigid(c.w.map((v,i)=>i>11?+(i>14):v)));};   // turns the axes of this world into those of the sky
 let J0=null;const join=()=>{if(J0)return J0;const keep=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;/* the plain camera, whichever picture is drawn first */const at=f=>{const c=f<5070?MASTER.cam(f-1225):ABOVE.cam(f),R=sees(f,c),m=near_(f).m,d=M.dir(R,V.sub([m[12],m[13],m[14]],c.pos)),z=M.dir(R,M.dir(m,[0,0,-1])),x=M.dir(R,M.dir(m,[1,0,0])),D=Math.hypot(...d);
   return[Math.atan2(d[0],-d[2]),Math.asin(d[1]/D),Math.log(D),Math.atan2(z[0],-z[2]),Math.asin(z[1]),Math.asin(clamp(x[1]/Math.cos(Math.asin(z[1])),-1,1))];};
  const a=at(FS),b=at(FS+2);[CAMX,CAMO,SWING]=keep;const q=HSHORT.rate(FS-1225)/2;return J0={v:a,s:a.map((v,i)=>(v-b[i])*q)};};   // the values at FS and how much they change in one picture of the film, backwards
 const far_=f=>{const{v,s}=join(),x=HSHORT.at(FS-1225)-HSHORT.at(f-1225),e=Math.exp(-x/14),t=x*e,lD=v[2]+.019*x+(s[2]-.019)*20*(1-Math.exp(-x/20))+.00016*max(0,x-40)**2,D=Math.exp(lD),D0=Math.exp(v[2]);
  // its course, how far to the left of her that leads by, how far below
  const co=g=>v[3]-rad(6)*(1-Math.max(0,1-g/40)**4),L0=D0*Math.sin(v[3]-v[0]),L=g=>L0+38*(1-Math.exp(-g/100)),be=(g,d)=>co(g)-Math.asin(L(g)/d),Y=D0*Math.sin(v[1]),pi=d=>Math.asin((Y-.02*(d-D0))/d),D1=Math.exp(v[2]+s[2]*.02);
  // what is still missing to the pace at FS, soon gone
  const fix=(i,g)=>(s[i]-(g(.02,D1)-g(0,D0))/.02)*t,az=be(x,D)+fix(0,be),el=pi(D)+fix(1,(g,d)=>pi(d)),hd=co(x)+fix(3,co),c=MASTER.cam(f-1225),R=M.invRigid(sees(f,c)),k=Math.exp(-x/22),d=M.dir(R,[Math.sin(az)*Math.cos(el)*D,Math.sin(el)*D,-Math.cos(az)*Math.cos(el)*D]);
  return{m:M.mul(M.tr(...V.add(c.pos,d)),M.mul(R,M.mul(M.ry(-hd),M.mul(M.rx(v[4]*k),M.rz(v[5]*k)))))};};
 ABOVE.plane=f=>f<FS&&JOURNEY&&typeof HIGH!=='undefined'&&HIGH.ready?far_(f):near_(f);
 return{GLY,
  init(){if(this.pb)return;this.pb=new Prog('plbody',FSP,VSP);this.pt=new Prog('pltrail',FST,VST);this.pl=new Prog('pllamp',FSL,VSL);this.pc=new Prog('plmist',FSC,VSC);this.pf=new Prog('plnear',FS_FG);
   {const q=[],qi=[],add=(nx,ny,z,w)=>{const o=q.length/4;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)q.push(i/nx,j/ny,z,w);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const b=o+j*(nx+1)+i;qi.push(b,b+1,b+nx+2,b,b+nx+2,b+nx+1);}};for(const z of[0,1,2])add(40,16,z,0);add(1,60,0,1);this.mist=new Mesh(q,[4],qi);}
   const v=[],I=[];grid(v,I,(u,q)=>{const z=q<.25?-15+5.4*Math.pow(q/.25,1.7):q>.6?mix(4.6,15,(q-.6)/.4):mix(-9.6,4.6,(q-.25)/.35),[r,y]=body(z),a=u*TAU;return[Math.sin(a)*r,y+Math.cos(a)*r,z];},96,150,0,1);
   // belly fairing between the wings
   grid(v,I,(u,q)=>{const z=mix(-6.0,5.0,q),e=mix(.60,1,sstep(0,.34,q)*sstep(1,.52,q)),a=(u-.5)*2.5+PI;return[Math.sin(a)*1.50*e,-.62+Math.cos(a)*1.10*e,z];},24,36,10,1);
   for(const s of[1,-1]){const st=[];for(const x of[.8,1.6,2.6,3.8,5.3,7,9,11,13,14.4])st.push([x,wy(x),wl(x),wc(x),mix(.135,.095,sstep(1,7,x)),0]);
    st.push([15.05,wy(15.05)+.05,wl(15.05)+.10,1.22,.09,.18],[15.42,wy(15)+.32,wl(15.05)+.45,1.02,.085,.55],[15.62,wy(15)+.85,wl(15.05)+.95,.80,.08,.85],[15.74,wy(15)+1.65,wl(15.05)+1.62,.46,.08,.92]);wing(v,I,s,st,1);
    const t=[];for(const x of[.25,1.2,2.6,4.2,5.35,5.6])t.push([x,.86+.10*x,10.3+.72*x,mix(3.3,1.25,x/5.6),.10,0]);wing(v,I,s,t,8);
    const ex=s*EX,ey=-1.62;
    lathe(v,I,ex,ey,[[-5.42,.78],[-5.46,.82],[-5.42,.87],[-5.30,.91]],40,2,1);lathe(v,I,ex,ey,[[-5.30,.91],[-4.9,.955],[-4.3,.975],[-3.6,.965],[-2.9,.91],[-2.2,.80],[-2.0,.768]],40,3,1);
    const saw=(z0,r0,z1,r1,n,dz,mat,fl)=>grid(v,I,(u,q)=>{const k=u*n%1,h=u*TAU,t=1-abs(2*k-1),z=mix(z0,z1+dz*t,q),r=mix(r0,r1-dz*.22*t,q);return[ex+Math.sin(h)*r,ey+Math.cos(h)*r,z];},n*6,3,mat,fl,(u,q)=>[u,q]);
    saw(-2.0,.768,-1.86,.742,14,.20,3,1);saw(-2.0,.735,-1.86,.716,14,.20,6,0);
    lathe(v,I,ex,ey,[[-5.42,.78],[-5.2,.745],[-4.75,.735],[-4.45,.735]],40,9,0);lathe(v,I,ex,ey,[[-4.45,.735],[-4.46,.45],[-4.47,.20]],40,4,1);lathe(v,I,ex,ey,[[-4.46,.22],[-4.62,.185],[-4.80,.10],[-4.86,0]],20,5,0);
    lathe(v,I,ex,ey,[[-2.0,.735],[-2.6,.70],[-2.62,.50]],32,6,0);lathe(v,I,ex,ey,[[-2.62,.57],[-2.1,.565],[-1.6,.52],[-1.22,.455]],36,11,1);saw(-1.22,.455,-1.12,.435,10,.13,11,1);saw(-1.22,.435,-1.12,.415,10,.13,6,0);lathe(v,I,ex,ey,[[-1.22,.435],[-1.75,.42],[-1.76,.2]],32,6,0);lathe(v,I,ex,ey,[[-1.75,.30],[-1.3,.285],[-.95,.22],[-.55,.11],[-.28,.03],[-.25,0]],28,11,1);
    // pylon, fairings of the flap tracks
    grid(v,I,(u,q)=>{const a=u*TAU,z=mix(-4.7,.6,.5+.5*Math.cos(a)),k=sstep(-4.9,-1.2,z),yb=ey+.80,yt=mix(ey+.95,wy(EX)+.02,k);const w=Math.sqrt(max(0,1-Math.pow(clamp((q-.6)/.4,0,1),2)));return[ex+Math.sin(a)*.13*w,mix(yb,yt+.02,q),z];},32,10,10,1);   // closed and rounded at the top
    for(const x of[3.1,6.6,9.2,11.6]){const y=wy(x)-.16,z=wl(x)+wc(x)*.80,l=wc(x)*.34+.25;grid(v,I,(u,q)=>{const e=Math.sqrt(max(0,1-Math.pow(2*q-1,2))),a=u*TAU;return[s*x+Math.sin(a)*.085*e,y+Math.cos(a)*.17*e,z+(2*q-1)*l];},12,14,10,1);}}
   const w0=v.length/9,w1=I.length,fv=[];wing(v,I,1,[[.9,0,8.15,4.9,.10,0],[1.6,0,8.95,4.35,.10,0],[4,0,11.1,2.95,.095,0],[6.2,0,13.05,1.80,.09,0],[6.42,0,13.35,1.45,.08,0]],7);for(let i=w0;i<v.length/9;i++){const k=i*9,x=v[k],y=v[k+1],a=v[k+3],b=v[k+4];v[k]=-y;v[k+1]=x;v[k+3]=-b;v[k+4]=a;}
   for(const[z,y,h]of[[-9.4,1,.42],[-6.2,1,.30],[2.6,1,.36],[7.4,1,.26],[-7.8,-1,.34],[6.0,-1,.28]]){const[r,cy]=body(z);grid(v,I,(u,q)=>{const a=u*TAU,c=.42*(1-.55*q);return[Math.sin(a)*.030*(1-q*.6),cy+y*(r-.05+h*q),z+Math.cos(a)*c*.5+q*.20];},12,3,2,y>0);}
   this.body=new Mesh(v,[3,3,3],I);
   const tq=[],ti=[];for(let j=0;j<=220;j++)for(let i=0;i<=6;i++)tq.push(i/3-1,j/220);for(let j=0;j<220;j++)for(let i=0;i<6;i++){const o=j*7+i;ti.push(o,o+1,o+8,o,o+8,o+7);}this.trail=new Mesh(tq,[2],ti);
   const ty=wy(15)+.2,tz=wl(15)+.25;this.lamps=new Mesh([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1],[2],null,[15.5,ty,tz,.55,.05,2.2,.55,0,-15.5,ty,tz,.55,2.4,.08,.04,0,0,1.15,15.1,.5,1.6,1.6,1.7,0,0,1.50,-1.5,.9,2.6,.10,.05,1,0,-1.62,-.5,.9,2.6,.10,.05,1,1.75,-.60,-4.3,.5,2.6,2.2,1.6,0,-1.75,-.60,-4.3,.5,2.6,2.2,1.6,0],[4,4]);},
  draw(f,U,m){this.init();const q=ABOVE.plane(f-.36).m,u={...U,uM:m,uMVP:M.mul(U.uVP,m),uMq:q,uFr:f,uFan:f*.083,uRes:[W,H]},hz=typeof HIGH!=='undefined'&&HIGH.rC&&HIGH.rD,fk=hz&&f<5066?1-sstep(5044,5066,f):0;
   if(fk){const T=SCENES.S.rt,z=this.near||=new RT(W>>2,H>>2,1,{});if(z.w!==W>>2||z.h!==H>>2)z.alloc(W>>2,H>>2);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);z.bind([0,0,0,0]);fsq(this.pf,{uL:HIGH.rD.tex[0],uZ:HIGH.rC.tex[1]});T.bind();}
   Object.assign(u,{uFgk:fk,uFg:fk?this.near.tex[0]:SCENES.S.half.tex[1]});
   // out of sight: nothing to do
   gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);
   // while it is close nothing stands in front of it, but thin wisps of the cloud pass leave a near depth that would punch holes into it
   if(f>5100&&f<5200)gl.clear(gl.DEPTH_BUFFER_BIT);
   if(fk){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);}this.pb.use(u);this.body.draw();
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);this.pt.use({...u,uBil:ABCLOUD.bil,uCv:SCENES.S.half.tex[1]});for(const s of[-1,1]){this.pt.set('uSide',s);this.trail.draw();}
   // the hot air behind the two engines
   if(typeof HAZE!=='undefined'){const cm=ABOVE.cam(f);for(const s of[-1,1])HAZE.draw(cm,M.pt(m,[s*EX,-1.62,-1.]),M.pt(m,[s*EX,-1.75,15.]),.6,2.6,.011,f+s*7);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}
   this.pc.use(u);for(const s of[-1,1]){this.pc.set('uSide',s);this.mist.draw();}
   this.pl.use(u);this.lamps.draw();gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null);}};})();

// ---- what she and the cat do beside the airliner: the cat ducks from the roar, she looks along its empty lit windows, both look after it, the air behind it rocks them
{const S=SCENES.S,item=S.item,t0=5143;
 // place at the windows beside her (rider space, metres), later the airliner as a whole
 const to=(m,f)=>{const P=ABOVE.plane(f).m,h=ABOVE.her(f),z=M.pt(M.invRigid(P),h)[2],k=sstep(5196,5212,f);return M.pt(M.invRigid(m),V.mul(M.pt(P,[1.42*(1-k),.3+.6*k,mix(clamp(z-1.5,-9,8),8,k)]),2));};
 // the same place as the eye sees it: the eye that draws her stands higher than the one of the airliner (HIGH), so the way goes over the eye itself
 const seen=(it,f)=>{const P=ABOVE.plane(f).m,z=M.pt(M.invRigid(P),ABOVE.her(f))[2],k=sstep(5196,5212,f);return M.pt(M.invRigid(it.m),M.pt(it.cam.w,V.mul(M.pt(M.invRigid(ABOVE.cam(f).w),M.pt(P,[1.42*(1-k),.3+.6*k,mix(clamp(z-1.5,-9,8),8,k)])),2)));};
 const act=(f,P,it)=>{if(f<5090||f>5290)return P;const d=it.cam?seen(it,f):to(it.m,f),look=glide5(5088,5116,f)*(1-glide5(5162,5186,f)),o={...P};if(look>0)Object.assign(o,lookAt(P,d,look*.92,1.25));return o;};
 // the wash: two soft pushes when the wing has gone and when the trail passes
 const rock=f=>{const x=f-5158,e=.6*sstep(5150,5162,f)*(1-sstep(5180,5220,f));return e>0?M.mul(M.tr(.035*e*Math.sin(x*.21),.045*e*Math.sin(x*.27+.6),0),M.rz(.10*e*Math.sin(x*.19+.4))):null;};
 S.item=function(f,cam,pc,t){const it=item.call(this,f,cam,pc,t);it.P=act(f,it.P,it);it.P0=act(f-.5,it.P0,{cam:pc,m:it.pm});const a=rock(f),b=rock(f-.5);if(a)it.m=M.mul(it.m,a);if(b)it.pm=M.mul(it.pm,b);if(f>5110&&f<5300){it.plane=f;}return it;};
 CATACT.push((mv,g,it)=>{if(!it||!it.plane)return mv;const f=it.plane+g-it.f,duck=.7*glide5(5134,5148,f)*(1-glide5(5166,5184,f)),see=glide5(5084,5110,f)*(1-glide5(5160,5184,f));if(duck<=0&&see<=0)return mv;const o={...mv},s=lifeT(f),L=catLook(it.P,it.cam?seen(it,f):to(it.m,f),see),x=(a,b,k)=>mix(a,b,k);
  o.cr=x(mv.cr,.95,duck);o.eR=x(mv.eR,1+.10*Math.sin(s*23),duck);o.eL=x(mv.eL,1+.10*Math.sin(s*21+1),duck);o.hp=x(mv.hp,.20,duck);o.lx=mv.lx+.03*Math.sin(s*11)*duck-.26*see*(1-glide5(5150,5180,f));o.hy=x(mv.hy,L.hy/max(see,1e-3),see);o.hp=x(o.hp,L.hp/max(see,1e-3),see);o.ex=x(mv.ex,L.ex/max(see,1e-3),see);return o;});}
