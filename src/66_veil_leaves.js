// ---------- link of the journey: through the crown of a huge tree ----------
// Units: about a metre; z ahead along the flight, x to the right, y up. The camera is at z = x * L.v (x: pictures from the change).
// Behind: two walls of foliage around the flight line (closed for |x| <= hold/2, they close from the sides and part in the middle) over a deep dark ground with light in the gaps.
// In them: thousands of cards with drawn sprays of leaves, clumps, boughs and vines, fixed in their world, sorted and drawn from far to near, smeared along their way through the picture.
// L.pal: colours at the entry and at the exit [shadow, middle, lit, translucent, rim, deep ground, light in the gaps]

// atlas 4 x 3 cells of 512: 0-3 sprays, 4-5 clumps, 6 bough, 7 one leaf, 8-9 vines, 10-11 dense sheets that tile (the walls)
// channels: R lightness of the leaf, G its hue (0..1, one number per leaf), B bark; alpha cover
function leafAtlas(){if(leafAtlas.t)return leafAtlas.t;const S=512,c=document.createElement('canvas');c.width=S*4;c.height=S*4;const g=c.getContext('2d'),R=rng(4177);
 const col=(l,h,b=0)=>'rgb('+[l,h,b].map(v=>Math.round(255*clamp(v))).join(',')+')';
 // one leaf: foot, direction, length, width
 const leaf=(x,y,a,l,w,li,hu)=>{g.save();g.translate(x,y);g.rotate(a);const b=(R()-.5)*l*.22;
  const half=s=>{g.beginPath();g.moveTo(0,0);g.bezierCurveTo(l*.18,s*w*1.15,l*.62,s*w*.95+b,l,b*.6);g.quadraticCurveTo(l*.5,b*.9,0,0);g.closePath();};
  const tilt=(R()-.5)*.36;for(const s of[1,-1]){half(s);const G=g.createLinearGradient(0,0,l,s*w);const k=li+s*tilt;G.addColorStop(0,col(k*.62,hu));G.addColorStop(.55,col(k,hu));G.addColorStop(1,col(k*1.2,hu));g.fillStyle=G;g.fill();}
  g.strokeStyle=col(li*1.45,hu);g.lineWidth=Math.max(1,w*.09);g.beginPath();g.moveTo(-l*.1,0);g.quadraticCurveTo(l*.45,b*.8,l*.92,b*.6);g.stroke();
  g.strokeStyle=col(li*.6,hu);g.lineWidth=Math.max(.7,w*.045);for(let i=1;i<5;i++){const u=i/6;for(const s of[1,-1]){g.beginPath();g.moveTo(u*l,b*u);g.quadraticCurveTo((u+.1)*l,b*u+s*w*.35,(u+.2)*l,b*u+s*w*.55*(1-u*.5));g.stroke();}}
  g.restore();};
 const stem=(P,w0,w1,l=.34)=>{g.strokeStyle=col(l,.3,1);g.lineCap='round';for(let i=1;i<P.length;i++){g.lineWidth=mix(w0,w1,i/(P.length-1));g.beginPath();g.moveTo(...P[i-1]);g.lineTo(...P[i]);g.stroke();}};
 const path=(x,y,a,len,n,bend)=>{const P=[[x,y]];for(let i=0;i<n;i++){a+=bend+(R()-.5)*.28;x+=cos(a)*len/n;y+=sin(a)*len/n;P.push([x,y,a]);}return P;};
 const cell=(i,f)=>{g.save();g.translate(i%4*S,floor(i/4)*S);g.beginPath();g.rect(0,0,S,S);g.clip();f();g.restore();};
 // sprays: a twig with side twigs, leaves along all of them
 for(let n=0;n<4;n++)cell(n,()=>{const main=path(36,S/2+(R()-.5)*80,(R()-.5)*.2,370,9,(R()-.5)*.09),tw=[main];for(let i=1;i<8;i++){const p=main[i];tw.push(path(p[0],p[1],(p[2]||0)+(i%2?1:-1)*(.65+.4*R()),90+90*R(),4,(R()-.5)*.2));}
  tw.forEach((t,j)=>stem(t,j?7:15,2));for(const t of tw)for(let i=1;i<t.length;i++){const p=t[i],a=p[2]||0;for(const s of[1,-1])if(i%2&&R()<.8)leaf(p[0],p[1],a+s*(.5+.7*R()),84+46*R(),30+14*R(),.34+.5*R(),R());if(i===t.length-1)leaf(p[0],p[1],a,90+40*R(),32+10*R(),.45+.4*R(),R());}});
 // clumps: a round head of many small leaves, darker inside
 for(let n=4;n<6;n++)cell(n,()=>{for(let k=0;k<7;k++){const a=R()*TAU;stem(path(S/2,S/2,a,150,5,(R()-.5)*.25),8,2,.26);}
  for(let k=0;k<120;k++){const u=k/120,a=R()*TAU,r=Math.sqrt(R())*190*(.8+.35*sin(a*5+n));leaf(S/2+cos(a)*r,S/2+sin(a)*r*.86,a+(R()-.5)*1.7,60+40*R(),23+12*R(),clamp(.16+.55*u+.28*R()-.1*sin(a-.9)),R());}});
 // a bough: thick bark from the left, forks, leaves at the ends
 cell(6,()=>{const main=path(34,S/2+40,-.22,420,11,.028),tw=[];for(let i=2;i<11;i+=2){const p=main[i];tw.push(path(p[0],p[1],(p[2]||0)+(i%4?1:-1)*(.7+.4*R()),110+80*R(),5,(R()-.5)*.25));}
  stem(main,38,5,.34);for(const t of tw)stem(t,15,2,.3);
  for(let k=0;k<170;k++){const i=1+floor(R()*(main.length-2)),p=main[i],q=main[i+1],w=mix(38,5,i/11)*.4,o=(R()-.5)*w*2,u=R();g.strokeStyle=col(.16+.5*R()*R(),.3,1);g.lineWidth=1+2*R();g.beginPath();g.moveTo(mix(p[0],q[0],u),mix(p[1],q[1],u)+o);g.lineTo(mix(p[0],q[0],u+.5),mix(p[1],q[1],u+.5)+o);g.stroke();}
  for(const t of[...tw,main.slice(6)])for(let i=2;i<t.length;i++)for(let k=0;k<2;k++)leaf(t[i][0]+(R()-.5)*26,t[i][1]+(R()-.5)*26,(t[i][2]||0)+(R()-.5)*2.6,62+40*R(),23+12*R(),.3+.5*R(),R());});
 cell(7,()=>{stem([[14,S/2+26],[60,S/2+8],[100,S/2]],14,9,.4);const edge=s=>{const P=[];for(let i=0;i<=40;i++){const u=i/40,w=105*Math.pow(sin(PI*Math.pow(u,.75)),.9)*(1-.25*u)*(1+.012*sin(u*31));P.push([92+u*405,S/2+s*w-30*sin(PI*u)*u]);}return P;};
  for(const s of[1,-1]){g.beginPath();g.moveTo(92,S/2);for(const q of edge(s))g.lineTo(...q);for(let i=40;i>=0;i--){const u=i/40;g.lineTo(92+u*405,S/2-22*sin(PI*u)*u);}const G=g.createLinearGradient(0,S/2,0,S/2+s*110);G.addColorStop(0,col(s>0?.42:.66,.55));G.addColorStop(1,col(s>0?.62:.95,.55));g.fillStyle=G;g.fill();}
  g.strokeStyle=col(.98,.55);g.lineWidth=7;g.beginPath();g.moveTo(90,S/2);g.quadraticCurveTo(290,S/2-28,480,S/2-4);g.stroke();g.strokeStyle=col(.3,.55);g.lineWidth=3.5;for(let i=1;i<7;i++){const u=i/8,x=92+u*405,y=S/2-22*sin(PI*u)*u;for(const s of[1,-1]){g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+40,y+s*38,x+78,y+s*76*(1-u*.45));g.stroke();}}});
 // vines: hanging strands (along +u) with small heart leaves
 for(let n=8;n<10;n++)cell(n,()=>{for(let s=0;s<3;s++){const P=path(8,110+s*140+(R()-.5)*60,(R()-.5)*.16,300+180*R(),14,(R()-.5)*.03);stem(P,7,1.5,.3);for(let i=1;i<P.length;i++)for(const q of[1,-1])if(R()<.8)leaf(P[i][0]+R()*16,P[i][1],(P[i][2]||0)+q*(.6+.8*R()),22+30*R()*(1-i/22),11+9*R(),.3+.5*R(),R());}});
 // sprays of a few large leaves (cells 12-14): the shapes of the night layers
 for(let n=12;n<15;n++)cell(n,()=>{const main=path(30,S/2+(R()-.5)*60,(R()-.5)*.2,300,8,(R()-.5)*.08),tw=[main];for(const i of[2,4,6]){const p=main[i];tw.push(path(p[0],p[1],(p[2]||0)+(i%4?1:-1)*(.8+.3*R()),100+40*R(),4,(R()-.5)*.2));}
  tw.forEach((t,j)=>stem(t,j?9:17,3));for(const t of tw){const e=t[t.length-1],a=e[2]||0;for(const[i,q]of[[2,1],[3,-1]]){const p=t[Math.min(i,t.length-1)];leaf(p[0],p[1],(p[2]||0)+q*(.75+.45*R()),104+30*R(),40+11*R(),.3+.5*R(),R());}leaf(e[0],e[1],a+(R()-.5)*.5,120+30*R(),44+10*R(),.45+.4*R(),R());}});
 // a tuft of long narrow leaves, like the green bushes of the glowing wood (cell 10)
 cell(10,()=>{for(let k=0;k<64;k++){const a=R()*TAU,r=R()*46,x=S/2+cos(a)*r,y=S/2+sin(a)*r,d=a+(R()-.5)*.9;leaf(x,y,d,150+80*R(),9+8*R(),.28+.62*R(),R());}});
 const up=(src,w,h,rep)=>{const t=tex2D(w,h,gl.RGBA8,{mips:true,repeat:rep});gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,src);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);return t;};
 return leafAtlas.t={at:up(c,S*4,S*4,false)};}

// ---------- the colours of a leaf, for cards and walls ----------
const LVL=`uniform vec3 uSh[2],uMid[2],uLit[2],uTr[2],uRim[2],uDeep[2],uGap[2];
vec3 pal(vec3 p[2],float m){return mix(p[0],p[1],m);}
float hs(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
// li, hu: lightness and hue of the leaf, sun: 0 shade .. 1 full light, m: entry .. exit
vec3 leafCol(float li,float hu,float bark,float sun,float m){vec3 sh=pal(uSh,m),mid=pal(uMid,m),lit=pal(uLit,m),tr=pal(uTr,m);
 vec3 c=mix(sh,mid,smoothstep(.08,.75,li));c=mix(c,lit,sun*smoothstep(.28,.95,li));c=mix(c,tr*(.55+.5*li),sun*sun*smoothstep(.52,.96,hu)*.9);c*=.82+.36*hu;
 return mix(c,sh*(.5+1.6*li)+lit*sun*li*.16,bark);}`;

// cards of leaves and trunks that stand in the world. iP: place, size | iQ: roll, cell, tone, light | iR: tilt x, tilt y, mirror, place in the change of colour
const VS_LVC=`#version 300 es
precision highp float;layout(location=0)in vec4 iP;layout(location=1)in vec4 iQ;layout(location=2)in vec4 iR;uniform float uF,uAsp;uniform vec2 uRes;uniform vec3 uEye,uRr,uUu,uFf,uPe,uPr,uPu,uPf;
out vec2 vU;out vec3 vW;out float vD;flat out vec4 vI;flat out vec2 vMv;flat out float vM;
// a leaf of the thicket right before the lens is bent aside by what flies through it: outwards, until it is past the edge of the picture. Never thinner, never through the lens
vec3 aside(vec3 o,vec3 e,vec3 r,vec3 u,vec3 f){vec3 m=o-e;float d=dot(m,f),k=1.-smoothstep(.30,2.3,d+.25*(iQ.z-.5));if(k<=0.||iR.w>=0.)return o;vec2 l=vec2(dot(m,r),dot(m,u));float a=length(l),t=iQ.z*6.283;vec2 n=normalize(l+vec2(cos(t),sin(t))*.12);float need=iP.w*.62+max(d,.0)*2.1;return o+(r*n.x+u*n.y)*k*max(0.,need-a);}
void main(){int k=gl_VertexID;vec2 c=vec2(k==1||k==4||k==5?1.:-1.,k==2||k==3||k==5?1.:-1.);float s=iP.w*.5,co=cos(iQ.x),si=sin(iQ.x);
 vec3 o=aside(iP.xyz,uEye,uRr,uUu,uFf),a=vec3(co,si,iR.x),b=vec3(-si,co,iR.y);if(iQ.y>14.5){vec3 t=normalize(vec3(uEye.z-o.z,0.,o.x-uEye.x));a=t;b=vec3(0.,1.,0.);}   // a trunk stands upright and is round
 vec3 w=o+(a*c.x+b*c.y)*s,q=w-uEye;vec3 p=vec3(dot(q,uRr),dot(q,uUu),dot(q,uFf));
 // the way its middle makes over the picture in half a picture's time
 vec3 m=o-uEye,n=aside(iP.xyz,uPe,uPr,uPu,uPf)-uPe;float md=dot(m,uFf),nd=dot(n,uPf);vec2 mv=vec2(0.);if(md>.15&&nd>.15){mv=(vec2(dot(m,uRr),dot(m,uUu))/md-vec2(dot(n,uPr),dot(n,uPu))/nd)*uF*.2*uRes.y*.5;float l=length(mv);mv*=min(1.,uRes.y*.09/max(l,1e-3));}
 vU=vec2(c.x*sign(iR.z),c.y)*.5+.5;vW=w;vD=p.z;vI=vec4(iQ.y,iQ.z,iQ.w,md);vMv=mv;vM=iR.w;
 // room for the smear
 float sz=s*uF/max(md,.6)*uRes.y*.5;if(iQ.y<14.5&&sz>.5){float e=min(length(mv)/sz*.5,.6);vec3 w2=o+(a*c.x+b*c.y)*s*(1.+e);q=w2-uEye;p=vec3(dot(q,uRr),dot(q,uUu),dot(q,uFf));vU=vec2(c.x*(1.+e)*sign(iR.z),c.y*(1.+e))*.5+.5;vW=w2;vD=p.z;}
 gl_Position=md<.15?vec4(9.,9.,9.,1.):vec4(p.xy*uF/vec2(uAsp,1.),0.,p.z);}`;
// what stands nearer hides: the drawn scene (mode 1: its distance), or the hills of scene K (mode 2: their heights)
const LVH=`uniform float uOcc;uniform vec3 uHaze;uniform vec2 uFog;
float fogAt(float d){return 1.-exp(-max(d-uFog.x,0.)/uFog.y);}uniform sampler2D uDep,uHt;uniform vec3 uEye;uniform vec4 uHr;uniform vec2 uRes;
float ground(vec2 p){return texture(uHt,(p-uHr.xy)/uHr.zw).r;}
uniform int uMode;uniform vec3 uMist;uniform float uCome;uniform float uFloor;
float cover(float d){return uCome*(1.-uMist.z*smoothstep(uMist.x,uMist.y,d));}   // what the blue mist leaves of it
float hidden(vec3 w,float d){
 if(uMode==2){if(d<25.)return 0.;float k=0.;for(int i=1;i<20;i++){vec3 p=mix(uEye,w,float(i)/20.);k=max(k,smoothstep(0.,1.5,ground(p.xz)-p.y-.3));}return k*uOcc;}   // scene K: its hills, by their heights
 float z=texture(uDep,gl_FragCoord.xy/uRes).z;return z>0.&&z<3500.?uOcc*smoothstep(z-.3-z*.01,z+.3+z*.01,d):0.;}
`;
const LVG=`uniform float uSky,uEnd;
// metres from the edge of the water (link 10), and the ground there: a low dune that falls to the water. The sea is seen from the same height all the time while her way in the wood still climbs, so this last piece lies level with the sea
float shore(vec2 p){return uEnd-p.y-3.*(vn(p*.23)-.5)-1.1*(vn(vec2(p.x*.55,4.))-.5);}
float gs(vec2 p){float g=ground(p);if(uSky<.5||p.y<uEnd-15.)return g;float s=shore(p),d=uEye.y-.86+.30*smoothstep(-.2,5.5,s)+.10*(vn(p*.6)-.5)*smoothstep(1.,4.,s);return mix(d,min(g,d),smoothstep(5.5,11.,s));}
`;
const FS_LVC=LVL+LVH+LVG+`uniform float uLift;uniform sampler2D uAt;uniform vec3 uSunD;in vec2 vU;in vec3 vW;in float vD;flat in vec4 vI;flat in vec2 vMv;flat in float vM;out vec4 o;
void main(){float cl=vI.x,d=vI.w,m=vM,light=vI.z;vec2 sc=vec2(.25),org=vec2(mod(cl,4.),floor(cl*.25+.01));vec2 gx=dFdx(vU),gy=dFdy(vU);
 float fog=fogAt(d);
 if(cl>14.5){   // a trunk: tapered, round, with bark; tone = width. At the shore it ends where the ground is
  float up=9.;if(uSky>.5){up=vW.y-gs(vW.xz);if(up<0.)discard;}
  float u=(vU.x-.5)/(vI.y*(1.25-.5*vU.y)),aa=fwidth(u)+length(vMv)*length(gx)/vI.y*.5,a=(1.-smoothstep(1.-aa,1.+aa,abs(u)))*(1.-smoothstep(.96,1.,vU.y));if(a<.01)discard;a*=(1.-hidden(vW,vD))*cover(vD);if(a<.01)discard;
  float bark=vn(vec2(u*4.,vU.y*38.))*.6+vn(vec2(u*11.,vU.y*90.))*.4;vec3 col=mix(pal(uSh,m)*.6+vec3(.012,.008,.002),mix(vec3(.30,.23,.13),pal(uMid,m)*.9,m),clamp(.45-u*.55,0.,1.)*(.4+.9*bark)*light*1.6)*(1.-.45*smoothstep(.45,.9,vU.y));
  col*=.45+.55*smoothstep(0.,.5,up);col=mix(col,uHaze,fog);o=vec4(col*a,a);return;}
 float len=length(vMv*gx);int n=int(clamp(length(vMv)*.6,1.,m<0.&&d>2.2?2.:5.));float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 vec2 um=gx*vMv.x+gy*vMv.y;float st=max(1.,length(um)/max(length(gx),1e-5)/float(n)*.6);
 if(textureLod(uAt,(org+clamp(vU,.02,.98))*sc,clamp(log2(max(length(um),length(gx))*512.+2.),4.,6.)).a<.006)discard;
 float soft=m<-1.4&&m>-1.6?3.6:m<0.?1.:1.+(1.-smoothstep(2.,9.,d));   // very near: out of focus
 vec4 t=vec4(0.);for(int i=0;i<n;i++){vec2 u=vU+um*((float(i)+(n>1?j:.5))/float(n)-.5);if(u.x>.005&&u.x<.995&&u.y>.005&&u.y<.995)t+=textureGrad(uAt,(org+u)*sc,gx*sc*st*soft,gy*sc*st*soft);}t/=float(n);
 if(t.a<.012)discard;vec3 q=t.rgb/t.a;float a=clamp(t.a*mix(1.3,3.,smoothstep(50.,280.,d)),0.,1.)*smoothstep(.10,.22,vD);a*=(1.-hidden(vW,vD))*cover(vD);if(a<.008)discard;
 float sun=clamp(light*(.72+.56*vn(vU*3.+vI.y*17.)),0.,1.);vec3 col=leafCol(q.r,q.g,q.b,sun,m)*(.68+.5*light);
 if(m<0.){float k=clamp(q.r*light*1.25,0.,1.);col=mix(vec3(.008,.040,.075),vec3(.075,.27,.22),k)*(.7+.6*q.g)+vec3(.095,.30,.17)*smoothstep(.45,.88,q.r)*smoothstep(.25,.85,light);   // the thicket in the glowing wood: blue-green shade, light on a few edges
   if(m<-1.9)col+=vec3(.20,.17,.02)*q.r*q.r;
   col+=uLift*(vec3(.008,.085,.225)+vec3(.030,.230,.300)*q.r*(.45+.8*light)+vec3(.05,.10,.12)*smoothstep(.55,.9,q.r));}   // the bush she brushes through: the blue light of the wood shines through its leaves                                                          // and where a patch of sun falls
 if(uSky>.5&&m>0.){float b=max(0.,dot(normalize(vW-uEye),uSunD));col+=vec3(1.,.60,.22)*(pow(b,5.)*.20+pow(b,40.)*.26)*(.25+.75*q.r)*m*sun;}   // the low sun shines through them
 col=mix(col,uHaze,fog);o=vec4(min(col,vec3(1.))*a,a);}`;
// behind the leaves: the floor of the wood, the dusk deep inside it (link 9) or the evening sky beyond it (link 10)
const FS_LVB=LVL+LVH+LVG+`uniform vec3 uRr,uUu,uFf;uniform float uF,uAsp,uIn,uDeepA,uZc,uEdge,uZm;uniform vec2 uWay;uniform vec3 uSunD,uBank;uniform vec3 uTrk[30];uniform float uThin,uVeil,uGlow,uMead,uFar,uStr,uFir;uniform vec3 uFc0,uFc1;uniform vec4 uExit;uniform sampler2D uNext,uDay;uniform float uDayK,uOutK;uniform vec3 uBr,uBu,uBf;uniform float uBF,uFull;uniform vec2 uPath[8];in vec2 uv;out vec4 o;
void main(){vec3 rd=normalize(uFf+(uRr*(uv.x*2.-1.)*uAsp+uUu*(uv.y*2.-1.))/uF);vec3 c=vec3(0.);float al=0.;
 float tc=rd.z>.02?(uZc-uEye.z)/rd.z:1e5;
 if(tc<1e4){vec3 p=uEye+rd*tc;vec2 q=vec2(p.x,p.y-ground(vec2(p.x,uZc)));float x=(p.x-uZm)/80.;
  float top=uSky>.5?13.+9.*vn(vec2(p.x*.11,3.))-x*x*14.:9.+4.*vn(vec2(p.x*.13,1.))+2.*vn(vec2(p.x*.6,5.));
  float inside=1.-smoothstep(top-1.,top+1.,q.y+1.6*vn(q*.9)-.8);if(uSky>.5)inside*=1.-smoothstep(30.,46.,abs(p.x-uZm));
  if(uSky<.5)inside*=1.-smoothstep(120.,165.,abs(p.x-uZm));
  inside=max(inside,uIn);
  if(uSky>.5){   // what lies beyond the wood: the evening sky and the sea, by direction alone
    float e=rd.y,az=rd.x/max(rd.z,.2),a0=uSunD.x/max(uSunD.z,.2),sun=exp(-(pow((az-a0)/.34,2.)+pow((e-uSunD.y)/.12,2.)));
    if(e>0.){float cl=vn(vec2(az*3.,e*14.))*.65+vn(vec2(az*9.,e*40.))*.35;c=mix(vec3(.93,.82,.80),vec3(.45,.55,.80),smoothstep(.02,.42,e));c=mix(c,vec3(.97,.90,.91),smoothstep(.45,.75,cl)*(1.-smoothstep(.2,.6,e)));}
    else{float w=vn(vec2(az*14./(.15-e),2.2/(.04-e)))*.65+vn(vec2(az*40./(.2-e),7./(.05-e)))*.35;c=mix(vec3(.62,.58,.72),vec3(.11,.15,.36),smoothstep(0.,.22,-e))*(.8+.45*w);c+=vec3(1.,.82,.66)*exp(-pow((az-a0)/(.09-.8*e),2.))*smoothstep(.45,.8,w)*.7;}
    c=mix(c,vec3(1.,.93,.82),clamp(sun*1.15,0.,1.));c=mix(c,uHaze,fogAt(tc*.6)*.8);
    float g=exp(-(pow((az-a0)/.24,2.)+pow((e-uSunD.y)/.17,2.)))*uGlow;vec3 mist=uHaze*(.62+.45*smoothstep(-.25,.35,e))+vec3(.85,.42,.12)*g;
    c=mix(mist,c,uThin);al=inside*max(uVeil,g*.45)*uDeepA;}
  else{float n1=vn(q*.13),n2=vn(q*.31+3.),g=exp(-(pow((p.x-uZm)/15.,2.)+pow((q.y-3.)/8.,2.)));
    c=mix(pal(uDeep,1.)*.75,pal(uGap,1.),clamp(g*(.20+.14*n2)+.06*n1,0.,1.));float fa=smoothstep(60.,210.,tc);c=mix(c,pal(uSh,0.)*1.9+vec3(.012,.030,.022),fa);c=mix(c,uHaze,fogAt(tc)*.7*fa);al=inside*uDeepA;if(uFir>0.)al=0.;}   // (on the way down among the firs nothing is hung behind the trees: the glowing wood itself is there)
  al*=1.-hidden(p,dot(rd,uFf)*tc);
   if(uMead>0.&&rd.z>.1){float te=(uExit.z-uEye.z)/rd.z;float r=9.;if(te>0.){vec3 h=uEye+rd*te;vec2 d=(h.xy-uExit.xy)/vec2(5.2,3.6);r=length(d)+.55*(vn(h.xy*.55)-.5)+.22*(vn(h.xy*1.9)-.5);}
     float open=max(1.-smoothstep(.86,1.10,r),smoothstep(r*.6-.2,r*.6,uFull*4.));
     // the real meadow, as the next world draws it: the same picture before and after
     vec3 pn=vec3(dot(rd,uBr),dot(rd,uBu),dot(rd,uBf)),nu=vec3(pn.xy*uBF/max(pn.z,.1)/vec2(uAsp,1.)*.5+.5,0.),day=texture(uNext,clamp(nu.xy,.001,.999)).rgb;
     day=mix(day,(texture(uNext,vec2(.15,.985)).rgb+texture(uNext,vec2(.85,.985)).rgb)*.5,smoothstep(.94,1.12,nu.y));
     if(uDayK>0.)day=textureLod(uDay,uv,0.).rgb;   // the real place, seen by this very camera
     float halo=exp(-max(r-1.,0.)*2.6)*(1.-open);c+=vec3(.50,.62,.34)*halo*.42*uMead;c=mix(c,day,open);al=max(al,open*uMead);}}
   if(uFar>0.){float az=rd.x/max(rd.z,.2),g=exp(-(az*az/.018+(rd.y+.01)*(rd.y+.01)/.008));c+=vec3(.10,.42,.75)*g*uFar*(.75+.5*vn(vec2(az*40.,rd.y*25.)));}
 // the floor under the trees
 if(rd.y<.25){float t=.5,tp=0.;bool hit=false;for(int i=0;i<34;i++){vec3 p=uEye+rd*t;if(p.y<gs(p.xz)){hit=true;break;}tp=t;t+=.35+t*.13;if(t>min(tc,420.))break;}
  if(hit){for(int i=0;i<5;i++){float tm=(t+tp)*.5;vec3 p=uEye+rd*tm;if(p.y<gs(p.xz))t=tm;else tp=tm;}vec3 p=uEye+rd*t;
   float w=5.*(vn(p.xz*.23)-.5),k=smoothstep(uEdge-5.,uEdge+5.,p.z+w)*(1.-smoothstep(uEnd-1.5,uEnd+1.5,p.z+w*.6));
   float sh=shore(p.xz);if(uSky>.5)k=smoothstep(uEdge-5.,uEdge+5.,p.z+w)*smoothstep(-2.6,-2.2,sh);if(k>0.){   // sh: metres from the edge of the water
float n1=vn(p.xz*.7),n2=vn(p.xz*2.9),m=smoothstep(uEdge+15.,uEdge+45.,p.z);
    vec3 f=mix(pal(uSh,m),pal(uMid,m),.25*n1)*(.7+1.1*n1*n2+.3*n2);
    if(uFir>0.)f=mix(f,mix(uFc0,uFc1,smoothstep(.12,.55,n1*n2+.35*(vn(p.xz*9.)-.5)))*(.75+.5*vn(p.xz*17.)),uFir);
    if(uStr>0.){float sx=uPath[0].x;for(int i=1;i<8;i++)if(p.z>uPath[i-1].y)sx=mix(uPath[i-1].x,uPath[i].x,clamp((p.z-uPath[i-1].y)/max(uPath[i].y-uPath[i-1].y,1e-3),0.,1.));
      float ds=abs(p.x-sx-1.3*sin(p.z*.17)-.5*sin(p.z*.53)),wa=(1.-smoothstep(.9,1.5,ds+.5*(n2-.5)))*uStr,rip=vn(vec2(p.x*2.5,p.z*.8));
      vec3 sky=mix(pal(uDeep,m)*1.5+vec3(.03,.10,.14),vec3(.55,.72,.80),(1.-smoothstep(uEdge-25.,uEdge+12.,p.z))*.8);
      f=mix(f,sky*(.55+.9*smoothstep(.35,.75,rip)),wa);f=mix(f,vec3(.30,.34,.30)*(.6+n2),(1.-smoothstep(.0,.35,abs(ds-1.55)))*.5*uStr);}f=mix(f,uHaze,fogAt(t*(uSky>.5?.4:1.)));if(uSky<.5)f=mix(f,pal(uDeep,1.)*.82,smoothstep(10.,42.,t)*smoothstep(uEdge+20.,uEdge+50.,p.z));
    if(uSky>.5){float moss=vn(p.xz*vec2(.9,.22)),st=vn(vec2(p.x*3.1,p.z*.3)),lv=vn(p.xz*vec2(4.2,1.3)+7.),rt=(1.-smoothstep(.008,.030,abs(vn(vec2(p.x*.55+1.1*vn(p.xz*.8),p.z*.24))-.5)))*smoothstep(.35,.6,vn(p.xz*.7+4.));
      f*=.55+.5*st+.45*moss;f=mix(f,f*.5+vec3(.006,.050,.040),smoothstep(.55,.8,moss));f+=(vec3(.075,.050,.022)*smoothstep(.66,.86,lv)+vec3(.010,.045,.075)*smoothstep(.72,.95,st))*(1.-smoothstep(8.,30.,t));f*=1.-.6*rt*(1.-smoothstep(10.,35.,t));
      // the bank: earth with roots, dry sand, stones, wet sand that mirrors the evening sky, the edge of foam on the water
      f=mix(f,f*(.7+.6*vn(p.xz*vec2(9.,4.))),1.-smoothstep(6.,20.,t));
      if(sh<11.){float gr=vn(p.xz*vec2(7.,2.6)),big=vn(p.xz*vec2(.8,.35)+9.),dry=smoothstep(7.8,5.2,sh+3.*(big-.5)+1.2*(n2-.5)),wet=smoothstep(2.9,1.7,sh+.9*(big-.5));
       vec3 sand=mix(vec3(.235,.155,.120),vec3(.42,.295,.215),.35*gr+.65*big)*(.80+.35*n2);vec3 ws=sand*.34+mix(vec3(.62,.46,.44),vec3(.30,.33,.52),smoothstep(-.10,-.55,rd.y))*(.30+.22*vn(vec2(p.x*.9,p.z*3.)));
       sand=mix(sand,ws,wet);sand*=1.-.45*smoothstep(.80,.92,gr)*(1.-wet);
       float rr=vn(vec2(p.x*.9+1.8*vn(p.xz*.5),p.z*.22+5.)),ro=(1.-smoothstep(.02,.085,abs(rr-.5)))*smoothstep(2.6,4.6,sh)*smoothstep(11.,8.,sh),rl=(1.-smoothstep(.0,.03,abs(rr-.535)));
       f=mix(f,sand,dry);f=mix(f,vec3(.030,.020,.016)+vec3(.115,.070,.045)*rl,ro*.92);
       for(int q=0;q<2;q++){float sc_=q==0?2.7:5.6;vec2 u=p.xz*sc_+float(q)*7.3,ce=floor(u);float bd=9.;vec2 bv=vec2(0.);float bh=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c2=ce+vec2(i,j),h2=fract(sin(vec2(dot(c2,vec2(127.1,311.7)),dot(c2,vec2(269.5,183.3))))*43758.5453),d2=c2+.25+.5*h2-u;float r2=.20+.26*fract(h2.x*17.3),e=length(d2*vec2(1.,mix(.50,1.1,smoothstep(3.,9.,t))+.3*h2.y))/r2;if(fract(h2.y*31.7)<(q==0?.10:.13)*max(0.,2.6*big-.5)&&e<bd){bd=e;bv=-d2/r2;bh=h2.x;}}
        float on=.85*(1.-smoothstep(mix(.25,.7,smoothstep(3.,9.,t)),1.,bd))*(1.-smoothstep(12.,20.,t))*smoothstep(-1.4,-.2,sh)*smoothstep(8.5,6.,sh);if(on>0.){float up=sqrt(max(0.,1.-bd*bd));vec3 st2=mix(vec3(.15,.13,.14),vec3(.36,.28,.24),bh)*(.45+.75*up+.25*gr)+vec3(.55,.38,.32)*pow(max(0.,.35*up+.75*bv.y),3.)*.55;st2*=1.-.35*wet;f=mix(f,st2,on);}}
       float lace=vn(p.xz*vec2(2.4,1.5)+2.*n1),la2=vn(p.xz*vec2(6.5,4.)),band=exp(-pow((sh-.1)/.42,2.)),old=exp(-pow((sh-1.35-.5*big)/.13,2.))*.55,fo=clamp(band*smoothstep(.22,.55,lace*.65+la2*.45)*1.25+old*smoothstep(.35,.6,la2)+smoothstep(0.,-.4,sh)*smoothstep(-2.4,-.3,sh)*smoothstep(.52,.70,lace*.7+la2*.3),0.,1.);
       vec3 fc=vec3(.80,.72,.76)*(.75+.35*la2);f=mix(f,fc,fo);k*=mix(1.,fo,smoothstep(.15,-.35,sh));}
      // the low sun ahead: warm light between the trees, and the long shadows of the trunks that reach towards her
      {vec2 su=normalize(uSunD.xz+vec2(0.,1e-3)),sd=vec2(-su.y,su.x);float shd=0.;for(int i=0;i<30;i++){vec2 q=uTrk[i].xy-p.xz;float al2=dot(q,su);if(uTrk[i].z<=0.||al2<0.)continue;float hw=uTrk[i].z,pn=.05+al2*.022;shd=max(shd,(1.-smoothstep(hw-pn,hw+pn,abs(dot(q,sd))))*(1.-smoothstep(6.,15.,al2)));}
       float cr=vn(vec2(dot(p.xz,sd)*.9,dot(p.xz,su)*.10)+3.)*.6+vn(vec2(dot(p.xz,sd)*2.6,dot(p.xz,su)*.24)+8.)*.4,li=smoothstep(.40,.62,cr)*smoothstep(26.,4.,sh)*(1.-shd);f=f*(1.-.50*shd*smoothstep(20.,8.,sh))+(f*vec3(2.3,1.45,.75)/(1.+15.*max(f.r,max(f.g,f.b)))+vec3(.030,.016,.005))*li*.95;}
      // leaves that have fallen from the trees, thick under them, a few blown out over the sand
      float dl=mix(.10,.55,smoothstep(2.5,9.,sh))*(.5+vn(p.xz*.6+2.));
      for(int q=0;q<3;q++){float sc_=q==0?3.4:q==1?4.8:6.6;vec2 wy=mat2(.8,.6,-.6,.8)*uWay*sc_;float wl=length(wy),hm=min(.18*wl,.5);wy/=max(wl,1e-4);vec2 u=mat2(.8,.6,-.6,.8)*p.xz*sc_+float(q)*11.7,ce=floor(u);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c2=ce+vec2(i,j),h2=fract(sin(vec2(dot(c2,vec2(127.1,311.7)),dot(c2,vec2(269.5,183.3))))*43758.5453);float h3=fract(h2.x*37.7+h2.y*11.3);if(h3>dl)continue;
        float an=h2.y*6.283,ca=cos(an),sa=sin(an);vec2 d2=u-c2-.3-.4*h2;d2-=wy*clamp(dot(d2,wy),-hm,hm);d2=vec2(ca*d2.x+sa*d2.y,ca*d2.y-sa*d2.x)/(.30+.16*h2.x);float wd=.42*(1.-d2.x*d2.x)*(1.+.35*d2.x),e=abs(d2.y)-wd,aa=.04+.035*t;if(abs(d2.x)>1.)continue;
        float on=(1.-smoothstep(-aa-hm*.5,aa,e))*(1.-.75*hm)*(1.-smoothstep(14.,24.,t))*smoothstep(1.2,2.4,sh);vec3 lc=mix(vec3(.20,.055,.018),mix(vec3(.50,.20,.05),vec3(.30,.10,.035),h2.y),h2.x)*(.55+.45*smoothstep(-.4,.4,d2.y*(h2.x-.5)*6.))*(1.-.35*(1.-smoothstep(.0,.07,abs(d2.y))));f=mix(f,lc*mix(.5,1.,smoothstep(12.,3.,sh)),on);}}}
    float af=k*cover(t)*uFloor*(uSky<.5?1.-smoothstep(.3*min(tc,44.),.92*min(tc,44.),t*(.72+.56*vn(p.xz*vec2(.5,.23))))*smoothstep(uEdge+20.,uEdge+50.,p.z):1.)*(1.-hidden(p,dot(p-uEye,uFf)*(uSky<.5?1.:.55)));{if(uSky<.5)af*=uDeepA;vec3 cc=c*al*(1.-af)+f*af;al=al*(1.-af)+af;c=cc/max(al,1e-4);}}}}
 // the steep bank the wood stands on, seen as she comes to it; the world it stands in hides its foot
 if(uSky>.5&&rd.z>.05){float tb=(uBank.x-uEye.z)/rd.z;if(tb>0.){vec3 p=uEye+rd*tb;float top=uBank.y+2.2*(vn(vec2(p.x*.22,2.))-.6)+.8*(vn(vec2(p.x*1.3,7.))-.5),aa=tb/uF/uRes.y*3.;
   float a=(1.-smoothstep(top-aa,top+aa,p.y))*(1.-smoothstep(uBank.z-8.,uBank.z+3.,abs(p.x-uZm)+9.*(vn(vec2(p.y*.3,p.x*.15))-.5)));
   if(a>0.){float n1=vn(vec2(p.x*.8,p.y*.5)),n2=vn(vec2(p.x*3.,p.y*2.2)),n3=vn(vec2(p.x*9.,p.y*7.));vec3 f=mix(pal(uSh,0.),pal(uMid,0.),.5*n1*n1)*(.55+.8*n2+.35*n3)*(1.-.5*smoothstep(0.,7.,top-p.y));f=mix(f,uHaze,fogAt(tb));
    float af=a*cover(tb)*uFloor*(1.-hidden(p,dot(p-uEye,uFf)));vec3 cc=c*al*(1.-af)+f*af;al=al*(1.-af)+af;c=cc/max(al,1e-4);}}}
 if(uDayK>0.||uOutK>0.){float g=max(smoothstep(9.,.5,uExit.z-uEye.z),uOutK);c=mix(c*al,textureLod(uDay,uv,0.).rgb*uDayK,g);al=mix(al,uDayK,g);c/=max(al,1e-4);}o=vec4(clamp(c,0.,1.)*al,al);}`;
const FS_LVT=`uniform sampler2D uC;in vec2 uv;out vec4 o;void main(){o=texture(uC,uv);}`;

// ---------- link of the journey: into a wood and out of it ----------
// Everything stands in the world and is seen by the camera of that world (journeyFlight); nothing grows, fades or moves by itself.
// Frame of a link: the camera of the old world at the end of its way, levelled: X to the right, y up, z ahead.
// her way down from the bridge goes on in the train's own fir wood: the same atlas, colours, haze and mist as scene I (36_train.js), placed in the link's own frame
function firProg(){const vs=VS_ITR.replace('uniform mat4 uVP,uPVP;','uniform vec3 uRr,uUu,uFf;uniform float uF,uAsp;').replace('out vec4 vC,vPC;','out vec4 vC,vPC;vec4 prj(vec3 w){vec3 q=w-uEye,p=vec3(dot(q,uRr),dot(q,uUu),dot(q,uFf));return vec4(p.xy*uF/vec2(uAsp,1.),0.,p.z);}').replace('vC=uVP*vec4(c+p,1.);vPC=uPVP*vec4(c+p+vec3(0.,0.,uShP-uSh),1.);gl_Position=vC;','vC=prj(c+p);vPC=vC;gl_Position=vC;');
 const fs=FS_ITR.replace('uniform float uWm;','uniform float uWm,uOcc,uCome;uniform sampler2D uDep;uniform vec2 uRes;uniform vec3 uShade;uniform float uAir;uniform sampler2D uInv;vec3 lt(vec3 c){c=c*(255./256.)+.5/256.;return vec3(texture(uInv,vec2(c.r,.5)).r,texture(uInv,vec2(c.g,.5)).g,texture(uInv,vec2(c.b,.5)).b);}vec3 shown(vec3 e){vec3 lo=vec3(0.),hi=vec3(1.);for(int i=0;i<9;i++){vec3 m=(lo+hi)*.5,g=step(lt(m),e);lo=mix(lo,m,g);hi=mix(m,hi,g);}return(lo+hi)*.5;}').replace('oC=vec4(haze(c,vD,m),al);','al*=uCome*smoothstep(.6,2.5,vD);if(uOcc>0.){float z=texture(uDep,gl_FragCoord.xy/uRes).z;if(z>0.&&z<3500.)al*=1.-uOcc*smoothstep(z-.5,z+.5,vD);}if(al<.02)discard;vec3 e=shown(haze(c,vD,m))*uShade;float lum=dot(e,vec3(.3,.55,.15));e=mix(e,vec3(.06,.23,.56)+vec3(.10,.30,.45)*lum,uAir*(.48+.34*smoothstep(5.,38.,vD)))+uAir*(vec3(.03,.22,.34)*smoothstep(.10,.45,lum)+vec3(.20,.03,.24)*smoothstep(.55,0.,gl_FragCoord.y/uRes.y)*(.25+lum*1.5));oC=vec4(e,al);');
 return new Prog('lvfir',fs,vs);}
VEILS.leaves={
 // what kind of way it is: into the glowing wood from any world, out of it to the shore, or out of it into the meadow
 kind(L){return LEGS[L.j].k!=='L'?'into':LEGS[L.j+1].k==='M'?'shore':'mead';},
 buf(n,k){const vao=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,b);for(let i=0;i<k;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,k*16,i*16);gl.vertexAttribDivisor(i,1);}gl.bindVertexArray(null);return{vao,b,d:new Float32Array(n*k*4),k};},
 put(B,L){if(!L.length)return;let o=0;for(const c of L){B.d.set(c,o);o+=B.k*4;}gl.bindVertexArray(B.vao);gl.bindBuffer(gl.ARRAY_BUFFER,B.b);gl.bufferData(gl.ARRAY_BUFFER,B.d.subarray(0,o),gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLES,0,6,L.length);gl.bindVertexArray(null);},
 // the next world is set up before a picture is drawn, not in the middle of it (the camera hooks of the link are asked first)
 warm(j){if(!this.warming){this.warming=1;const k=[JX,CAMX,CAMO,AIR,JCAR];JX=CAMX=CAMO=AIR=JCAR=null;try{this.frameOf(LINKS[j]);}finally{[JX,CAMX,CAMO,AIR,JCAR]=k;this.warming=0;}}return[0,0,0];},
 frameOf(L){const all=this.fr||=new Map();if(all.has(L.j))return all.get(L.j);const A=journeyFlight(L.j),B=journeyFlight(L.j+1),We=A.w[A.N],O=[We[12],We[13],We[14]],h=V.norm([-We[8],0,-We[10]]),side=[-h[2],0,h[0]],to=v=>[V.dot(v,side),v[1],V.dot(v,h)];
  // the new world in the same frame: its own vertical stays up, its heading at the change is z (water and ground stay level on both sides)
  const b0=B.w[0],hb=V.norm([-b0[8],0,-b0[10]]),sb=[-hb[2],0,hb[0]],toB=v=>[V.dot(v,sb),v[1],V.dot(v,hb)];
  const va=to(A.v[A.N]),vb=toB(B.v[0]),H=L.hold/2,q=(w,t)=>{const r=t([w[0],w[1],w[2]]),u=t([w[4],w[5],w[6]]),k=t([-w[8],-w[9],-w[10]]);return quat([...r,0,...u,0,...k,0,0,0,0,1]);};
  const F={A,B,We,O,h,side,to,toB,va,vb,H,qa:q(We,to),qb:q(b0,toB)};all.set(L.j,F);return F;},
 // the camera x pictures from the change: place and axes in the frame of the link
 pose(x,L){const R=this.frameOf(L),{A,B,O,to,toB,va,vb,H}=R,n=JT().cut[L.j]+x,axes=(w,t,p)=>({p,r:t([w[0],w[1],w[2]]),u:t([w[4],w[5],w[6]]),f:t([-w[8],-w[9],-w[10]])}),
   at=(S,i)=>{const k=min(floor(i),S.N-1),t=i-k;return S.w[k].map((v,c)=>mix(v,S.w[k+1][c],t));};
  if(x<-H){const w=at(A,clamp(n-A.a,0,A.N));return{...axes(w,to,to([w[12]-O[0],w[13]-O[1],w[14]-O[2]])),F:A.F1};}
  if(x<=H){const t=(x+H)/(2*H),G=t*t*t-t*t*t*t/2,p=va.map((v,i)=>v*(x+H)+(vb[i]-v)*2*H*G),m=unquat(slerp(R.qa,R.qb,sstep(-H,H,x)),p);return{p,r:m.slice(0,3),u:m.slice(4,7),f:m.slice(8,11),F:Math.exp(mix(Math.log(A.F1),Math.log(B.F),sstep(-H,H,x)))};}
  const i=clamp(n-B.a,0,B.N),w=LEGS[L.j+1].id==='L'?at({N:B.N,w:B.one||=B.w.map((w,i)=>SCENES.L.one(LEGS[L.j+1].a+i,w))},i):at(B,i),d=toB([w[12]-B.w[0][12],w[13]-B.w[0][13],w[14]-B.w[0][14]]);return{...axes(w,toB,va.map((v,i)=>H*(v+vb[i])+d[i])),F:B.F};},
 // the camera's way as a function of z: where it is at this depth
 way(L){const R=this.frameOf(L);if(R.path)return R;const P=[],lo=-min(R.A.N+R.H,L.inn),hi=min(L.out,LEGS[L.j].k==='I'?60:46);/* only the shot she is in: scene L cuts before and after */for(let x=lo;x<=hi;x++)P.push(this.pose(x,L).p);
  R.path=z=>{if(z<=P[0][2])return[P[0][0],P[0][1]];for(let i=1;i<P.length;i++)if(P[i][2]>=z){const a=P[i-1],b=P[i],t=(z-a[2])/max(b[2]-a[2],1e-4);return[mix(a[0],b[0],t),mix(a[1],b[1],t)];}const e=P.at(-1);return[e[0],e[1]];};
  R.zAt=x=>this.pose(x,L).p[2];return R;},
 // heights of the ground: scene K's hills, else a floor under the way
 ground(L){const R=this.way(L);if(R.ht)return R;const x0=-192,z0=-352,W_=256,H_=288,s=1.5,d=new Float32Array(W_*H_),k=LEGS[L.j].k==='K'?SCENES.K.fd:null;
 
  R.g=k?(X,z)=>mix(k.at(R.O[0]+R.side[0]*X+R.h[0]*z,R.O[2]+R.side[2]*X+R.h[2]*z)-R.O[1],R.path(z)[1]-1.2,sstep(-6,6,z)):LEGS[L.j].k==='I'?(X,z)=>{const c=mix(mix(30,11,sstep(R.zAt(-18),R.zAt(10),z)),1.7,sstep(R.zAt(8),R.zAt(24),z)),d=abs(X-R.path(z)[0]);return R.path(z)[1]-c+min(max(d-3,0),26)*.16*sstep(R.zAt(-4),R.zAt(-34),z);}:(X,z)=>R.path(z)[1]-1.5;
  for(let j=0;j<H_;j++)for(let i=0;i<W_;i++)d[j*W_+i]=R.g(x0+(i+.5)*s,z0+(j+.5)*s);
  R.ht=tex2D(W_,H_,gl.R16F,{});gl.bindTexture(gl.TEXTURE_2D,R.ht);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,W_,H_,gl.RED,gl.FLOAT,d);R.hr=[x0,z0,W_*s,H_*s];return R;},
 // the wood of a link: cards [x,y,z,size, roll,cell,tone,light, tiltX,tiltY,mirror,colour], and the trunks alone for the checks
 wood(L){const R=this.ground(L);if(R.C)return R;const Q=rng(L.seed*31+7),C=[],T=[],K=LEGS[L.j].k,kind=this.kind(L),out=kind==='shore',sun=V.norm(R.to(K==='K'?SCENES.K.L:V.norm([.25,.9,-.35])));
  const add=(x,y,z,sz,cell,light,m,roll,tilt=.6)=>C.push([x,y,z,sz,roll??Q()*TAU,cell,Q(),clamp(light),(Q()-.5)*tilt,(Q()-.5)*tilt,Q()<.5?1:-1,m]);
  const spray=()=>floor(Q()*4),big=()=>12+floor(Q()*3),clump=()=>4+floor(Q()*2);
  // a trunk from y0 up to y1; w: half its width in units
  const foot=LEGS[L.j].k==='L'?6:K==='I'?24:0,trunk=(x,yg,y1,z,w,light,m)=>{const y0=yg-foot,h=y1-y0;C.push([x,y0+h/2,z,h,0,15,min(.5,w/h),light,0,0,1,m]);T.push([x,yg,y1,z,w]);};
  // a tree: trunk and a round crown, lit from the side of the sun
  const tree=(X,z,r,hc,n,m,shade=1,y0=R.g(X,z))=>{const cy=y0+hc,ry=r*.9;trunk(X,y0-.6,cy+ry*.1,z,.045*r+.12,.55*shade,m);
   for(const q of[-1,1])add(X+q*r*.34,cy-ry*.62,z,r*.95,6,.3*shade,m,q>0?.75+.3*Q():PI-.75-.3*Q(),.3);
   for(let i=0;i<n;i++){const u=Q()*2-1,a=Q()*TAU,k=Math.sqrt(1-u*u),rr=.55+.45*Math.sqrt(Q()),nx=cos(a)*k,ny=u,nz=sin(a)*k;
    add(X+nx*r*rr,cy+ny*ry*rr,z+nz*r*.75*rr,r*(.34+.2*Q()),Q()<.7?clump():spray(),(.46+.55*(nx*sun[0]+ny*sun[1]+nz*sun[2])+(Q()-.5)*.25)*shade,m,null,.5);}
   for(let i=0;i<8;i++)add(X+(Q()-.5)*r,cy+(Q()-.5)*ry,z+(Q()-.3)*r*.5,r*(.65+.3*Q()),clump(),.07*shade,m,null,.3);};
  // leaves and boughs round the way between z0 and z1, none nearer to it than clear
  const around=(n,z0,z1,r0,r1,sz0,sz1,light,m)=>{for(let i=0;i<n;i++){const z=mix(z0,z1,(i+Q())/n),a=i*2.39996+Q(),sz=mix(sz0,sz1,Q()),rr=mix(r0,r1,Q())+sz*.42,[px,py]=R.path(z),x=px+cos(a)*rr*1.15,y=max(py+sin(a)*rr*.85,R.g(x,z)+sz*.2);
    if(Math.hypot(x-px,y-py)<r0+sz*.4)continue;add(x,y,z,sz,big(),light(z),m(z),Math.atan2(py-y,px-x)+(Q()-.5)*1.2,.7);}};
  // a fir: a narrow crown in storeys that grow smaller to the tip
  const fir=(X,z,r,h,m,shade=1)=>{const y0=R.g(X,z);trunk(X,y0-.6,y0+h*.9,z,.06*r+.14,.4*shade,m);for(let k=0;k<9;k++){const t=k/8,rr=r*(1-.82*t),y=y0+h*(.22+.78*t);for(let i=0;i<9-Math.round(t*5);i++){const a=i*2.39996+k+Q(),d=rr*(.35+.55*Q());add(X+cos(a)*d,y+(Q()-.5)*h*.04,z+sin(a)*d*.6,rr*.9+.35,Q()<.5?4+floor(Q()*2):6,(.16+.5*(cos(a)*sun[0]+.5*t)+Q()*.14)*shade,m,null,.45);}}};
  if(kind==='mead'){   // ----- out of the glowing wood into the meadow -----
   const Z=R.zAt(2),px=z=>R.path(z)[0],m=z=>sstep(Z-24,Z+2,z),lit=z=>(.30+.55*Q())*(.45+.75*sstep(Z-26,Z,z));
   // old trunks to both sides, fewer and farther apart towards the edge: between them the daylight
   for(let i=0;i<46;i++){const z=Z-52+i*1.05+Q(),s=i%2?1:-1,[x0,y0]=R.path(z),x=x0+s*(3.6+10*Q()*Q()+(z>Z-12?2.5:0));trunk(x,y0-6,y0+15,z,.22+.30*Q(),.4,m(z));}
   // the roof of leaves, ending before the wood does
   for(let i=0;i<230;i++){const z=mix(Z-50,Z-9,(i+Q())/230),[x0,y0]=R.path(z),x=x0+(Q()-.5)*30,y=y0+4.6+6*Q()*Q()+abs(x-x0)*.07;add(x,y,z,3+2.6*Q(),Q()<.5?clump():big(),(.35+.3*Q())*(.6+m(z)),m(z),null,1.4);}
   // single twigs and young plants that brush past at the sides
   around(130,Z-44,Z-3,3.6,8.5,1,2.2,lit,m);
   for(let i=0;i<30;i++){const z=Z-30+i+Q(),s=i%2?1:-1,[x0,y0]=R.path(z),len=2.5+2*Q(),x=x0+s*(3.4+len*.45),y=y0-.8+2.6*Q();add(x,y,z,len,6,.35,m(z),s>0?PI-.25:.25,.3);for(let q=0;q<2;q++)add(x+(Q()-.5)*2-s*.8,y+(Q()-.5)*1.2+.3,z+(Q()-.5),.8+.8*Q(),floor(Q()*4),lit(z),m(z));}
   for(let i=0;i<620;i++){const z=mix(Z-48,Z+1,Q()),x=px(z)+(Q()<.5?-1:1)*(1.6+14*Q()*Q()),sz=.6+1.1*Q();add(x,R.g(x,z)+sz*.2,z,sz,big(),(.2+.5*Q())*(.5+m(z)),m(z),PI/2+(Q()-.5)*1.3,.9);}
   R.Zc=Z+30;R.Zm=px(Z+30);R.E=Z-20;R.exit=[px(Z),R.path(Z)[1]+.9,Z];
  }else if(!out){   // ----- into the wood -----
   const E=R.E=R.zAt(K==='I'?8:-44),m=z=>sstep(E+22,E+52,z),shade=z=>1-.45*sstep(E,E+30,z),px=z=>R.path(z)[0];
   // the firs of the train's valley: a whole slope of them below her as she comes down, their tops nearer and nearer, and the gap with the stream left open
   // the two big trees at the way in, then the edge to both sides, and more trees behind it
   if(K!=='I')for(const[s,r,hc,dz]of[[-1,7.4,9.4,0],[1,8,10.2,1.5]]){const z=E+dz;tree(px(z)+s*(r+4.6),z,r,hc,120,m(z));}
   if(K!=='I')for(const s of[-1,1]){let d=19;for(let i=0;d<175;i++){const r=4.6+3.4*Q(),z=E-3+9*Q()+(d>60?(d-60)*.12*Q():0);tree(px(E)+s*(d+r*.4),z,r,r+1.2+2*Q(),d<45?70:d<90?34:20,m(z));d+=r*1.25+1.4*Q();}
    d=17;for(let i=0;d<170;i++){const r=6+3.5*Q(),z=E+13+9*Q();tree(px(E)+s*(d+r*.5),z,r,r+2.5+3*Q(),d<40?36:18,m(z),.8);d+=r*1.4+2*Q();}}
   // inside: trunks to both sides of the way, then the crowns close over her
   for(let i=0;i<40;i++){const z=E+5+i*1.15+Q(),s=i%2?1:-1,[x0]=R.path(z),x=x0+s*(3.4+9*Q()*Q()),g=R.g(x,z),w=.22+.3*Q();trunk(x,g-.6,g+14,z,w,.45*shade(z),m(z));}
   for(let i=0;i<380;i++){const z=mix(E+1,E+52,(i+Q())/380),[x0,y0]=R.path(z),x=x0+(Q()-.5)*30,y=y0+4.2+6*Q()*Q()+abs(x-x0)*.06;add(x,y,z,3.4+3*Q(),Q()<.5?clump():big(),(.55+.3*Q())*shade(z),m(z),null,1.4);}
   for(let i=0;i<54;i++){const z=mix(E+4,E+50,(i+Q())/54),s=i%2?1:-1,[x0,y0]=R.path(z),len=5+3*Q(),x=x0+s*(3.2+len*.45),y=y0+1.6+3*Q();add(x,y,z,len,6,.3*shade(z),m(z),s>0?PI-.25:.25,.3);
    for(let q=0;q<3;q++)add(x+(Q()-.5)*3-s,y+(Q()-.5)*1.5+.3,z+(Q()-.5),2+1.4*Q(),big(),(.3+.5*Q())*shade(z),m(z));}
   around(K==='I'?230:520,E+4,E+51,K==='I'?4.6:3.8,11,1.6,3.2,z=>(.35+.45*Q())*shade(z),m);
   if(K==='I'){C.length=0;}
   if(K==='I'){const F=[],z0=R.zAt(-18),z1=R.zAt(46);
    for(let i=0;i<900;i++){const z=mix(z0,z1,(i+Q())/900),s=i%2?1:-1,[x0]=R.path(z),far=Q()<.45,x=x0+s*(far?22+70*Q():6.5+16*Q()),h=(far?10:9)+9*Q(),w=Q();
     F.push([x,R.g(x,z)-1.2,z,h,floor(Q()*6.999),.22+.55*w*w,(1.0+1.8*Q())*(far?1:.85),(2.6*(1-sstep(z0,E+14,z))+.5)*Q(),.88+.28*Q(),.25*Q(),0]);}
    // young firs under the old ones, thick on the floor of the wood
    for(let i=0;i<1400;i++){const z=mix(R.zAt(-6),z1,(i+Q())/1400),s=i%2?1:-1,[x0]=R.path(z),x=x0+s*(1.8+22*Q()*Q()),h=.9+2.6*Q()*Q()+(abs(x-x0)>7?2*Q():0),w=Q();
     F.push([x,R.g(x,z)-h*.12,z,h,7+floor(Q()*4.999),.25+.6*w*w,1.0+2.0*Q(),.3*Q(),1.0+.5*Q(),0,0]);}
    // firs close in on her way further down: the blue wood shows only between their trunks and grows as she passes them
    for(let i=0;i<170;i++){const z=mix(R.zAt(16),R.zAt(50),(i+Q())/170),s=i%2?1:-1,[x0]=R.path(z),x=x0+s*(3.0+4.5*Q()),h=9+9*Q(),w=Q();
     F.push([x,R.g(x,z)-1.2,z,h,floor(Q()*6.999),.22+.55*w*w,1.0+1.6*Q(),.9*Q(),.8+.25*Q(),.2*Q(),0]);}
    // her own way on into the blue wood stays clear: no fir stands near the lens, and ahead of her they step aside more and more
    const Cs=[];for(let x=12;x<=80;x+=2){const c=this.pose(x,L),fh=Math.hypot(c.f[0],c.f[2])||1;Cs.push([c.p[0],c.p[2],c.f[0]/fh,c.f[2]/fh,sstep(14,40,x)]);}
    R.firs=F.filter(t=>Cs.every(([px,pz,fx,fz,o])=>{const dx=t[0]-px,dz=t[2]-pz,a=dx*fx+dz*fz,b=abs(dx*fz-dz*fx);return Math.hypot(dx,dz)>2+3*o&&!(a>0&&a<45&&b<(1+a*.45)*o);}));}
   // ferns on the floor
   if(K!=='I')for(let i=0;i<1100;i++){const z=mix(E-3,E+52,Q()),x=px(z)+(Q()-.5)*(i<730?22:80),sz=.8+1.3*Q(),near=abs(x-px(z))<2.6;add(x,R.g(x,z)+sz*(near?.06:.24),z,sz*(near?.7:1),big(),(.2+.45*Q())*shade(z),m(z),PI/2+(Q()-.5)*1.3,.9);}
   if(K!=='I')for(let i=0;i<300;i++){const X=(Q()-.5)*330,z=E-5+4*Q(),sz=1.6+2.2*Q();if(abs(X-px(E))<13)continue;add(X,R.g(X,z)+sz*.22,z,sz,clump(),.25+.45*Q(),m(z),PI/2+(Q()-.5),.5);}
   for(let i=0;i<260;i++){const z=E+44+21*Q(),x=px(E+52)+(Q()-.5)*46,sz=.9+2.4*Q()*Q();add(x,R.g(x,z)+sz*.3,z,sz,Q()<.5?clump():big(),.12+.3*Q(),m(z),PI/2+(Q()-.5)*1.6,.8);}   // low growth where the ground runs out into the dusk
   R.Zc=E+66;R.Zm=px(E+66);
  }else{   // ----- link 10: out of the glowing wood to the shore -----
   const Z=R.zAt(L.hold/2+4),m=z=>sstep(Z-22,Z+4,z),lit=z=>.25+.55*Q()*(.4+.6*sstep(Z-20,Z+8,z)),px=z=>R.path(z)[0];
   // the thicket she comes through: undergrowth and boughs, with gaps towards the light
   around(560,Z-36,Z+2,2.6,9,1.8,4.2,lit,m);around(150,Z-34,Z-2,7,17,4,7,lit,m);
   for(let i=0;i<26;i++){const z=Z-34+i*1.3+Q(),s=i%2?1:-1,[x0,y0]=R.path(z),x=x0+s*(3.2+8*Q()*Q());trunk(x,y0-2,y0+13,z,.2+.28*Q(),.4,m(z));}
   for(let i=0;i<30;i++){const z=mix(Z-32,Z+6,(i+Q())/30),s=i%2?1:-1,[x0,y0]=R.path(z),len=5+3*Q(),x=x0+s*(3+len*.45),y=y0+1+3*Q();add(x,y,z,len,6,.25,m(z),s>0?PI-.3:.3,.3);trunk(x+s*len*.45,R.g(x+s*len*.45,z)-.5,y+4,z,.18+.2*Q(),.35,m(z));   // every bough grows from a stem
    for(let q=0;q<3;q++)add(x+(Q()-.5)*3-s,y+(Q()-.5)*1.6+.4,z+(Q()-.5),1.8+1.4*Q(),big(),lit(z),m(z));}
   // the last trees of the shore: they stand in the water
   const wy=this.pose(L.hold/2,L).p[1]-.8;R.wy=wy;
   for(const[dz,s,d,r]of[[-6,-1,6.5,4.5],[-4,1,7,5],[0,-1,9,5.5],[2,1,5.6,3.6],[5,-1,5,3],[7,1,10,5]]){const z=Z+dz;tree(px(z)+s*d,z,r,r+3+1.5*Q(),60,m(z),.75,wy);}
   for(const s of[-1,1])for(let i=0;i<9;i++){const r=4+3*Q(),z=Z-8+10*Q(),x=px(z)+s*(12+i*6+r*.5);tree(x,z,r,r+2+2*Q(),28,m(z),.6,wy);}
   for(let i=0;i<220;i++){const z=Z-12+20*Q(),x=px(z)+(Q()<.5?-1:1)*(3.2+16*Q()*Q()),sz=.9+1.8*Q();add(x,wy+sz*.22,z,sz,clump(),.15+.4*Q(),m(z),PI/2+(Q()-.5),.5);}
   R.Zc=Z+34;R.Zm=px(Z+34);R.E=Z-20;
  }
  C.sort((a,b)=>b[2]-a[2]);R.C=C;R.T=T;return R;},
 uni(L){const P=L.pal,f=i=>[...P[0][i],...P[1][i]];return{uSh:f(0),uMid:f(1),uLit:f(2),uTr:f(3),uRim:f(4),uDeep:f(5),uGap:f(6)};},
 draw(x,L,J){if(x<-L.inn||x>L.out)return null;const key=L.j+':'+x.toFixed(3)+':'+W+'x'+H,rt=this.rt||=new RT(W,H,1);if(this.key===key&&this.kw===rt.tex[0])return this.res;
  const R=this.wood(L),K=LEGS[L.j].k,h=L.hold/2,kind=this.kind(L),mead=kind==='mead',p=this.p||={card:new Prog('lvcard',FS_LVC,VS_LVC),back:new Prog('lvback',FS_LVB),blit:new Prog('lvblit',FS_LVT)},T=leafAtlas();
  const c=this.pose(x,L),q=this.pose(x-1,L),u=this.uni(L),F=c.F,z=c.p[2];
  // what hides: K keeps no distances, its hills are tested by their heights; the other worlds are drawn with them
  // the distances of the drawn world: scenes K and L keep them in the land's target, the others in the picture's
  const dep=('KL'.includes(x<=h?K:LEGS[L.j+1].k)?Land.rt:POST.env).tex[1];// the thick blue air of the glowing wood lies over what is far; it thins out where the wood opens
  const thin=K==='L'?sstep(-40,-10,x):1,thick=1-thin,clear=K==='I'?sstep(-8,20,x):1,haze=V.mix([.42,.60,.66],V.mix([.50,.66,.77],[.20,.56,.96],thick),clear),fogv=[mix(14,mix(25,2,thick),clear),mix(150,mix(430,9,thick),clear)];
  // inside a link the core draws the other world too, and K and L share their buffer: K is tested by its hill heights, nothing on L's side of link 9
  const sky=kind==='shore',out=K==='L',gone=mead?1-sstep(-6,8,x):1,hills=K==='K'&&x<-h,occ={uHaze:haze,uFog:fogv,uMode:hills?2:1,uOcc:hills?1:out?sstep(-29,-40,x):0,   // from 28 pictures before the change the other world is drawn too, into the same distances
    uDep:dep,uHt:R.ht,uHr:R.hr,uEye:c.p,uRes:[W,H],
    // in the glowing wood the blue mist hides all that is far; it thins out on the way to the shore
    uMist:[3*Math.pow(60,thin),13*Math.pow(32,thin),out&&x<0?1:0],uFloor:out&&x<0?sstep(-58,-40,x):K==='K'?1:mead?gone:out?1:K==='I'?sstep(-6,6,x)*(1-sstep(7,24,x)):sstep(-4,14,x),uCome:out&&x<0?sstep(-61,-51,x):K==='K'?1:K==='I'?sstep(-32,-14,x):sstep(-L.inn,-L.inn+14,x)};
  const DAY=mead?JSAME.day:null,fine=DAY&&x>-40,hw=fine?W:W>>1,hh=fine?H:H>>1,half=fine?(this.frt||=new RT(W,H,1)):(this.hrt||=new RT(hw,hh,1));
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
  half.bind([0,0,0,0]);
  // the deep behind the leaves; as she comes out into the other world her eyes get used to it
  const adapt=mead?1-sstep(-8,9,x):x<=h?1:1-sstep(h,h+16,x);
  fsq(p.back,{uDay:DAY||POST.black,uDayK:DAY?1:0,uOutK:mead&&x>h&&LEGS[L.j+1].id==='W'?1:0,...u,...occ,uRes:[hw,hh],uRr:c.r,uWay:[c.p[0]-q.p[0],c.p[2]-q.p[2]],uTrk:sky?R.T.filter(t=>t[3]>z-3).sort((a,b)=>a[3]-b[3]).slice(0,30).flatMap(t=>[t[0],t[3],t[4]]).concat(Array(90).fill(0)).slice(0,90):Array(90).fill(0),uUu:c.u,uFf:c.f,uF:F,uAsp:ASP,uIn:sky||mead?1:sstep(R.E+6,R.E+20,z),uThin:K==='I'?sstep(4,22,x):sstep(-26,-10,x),uMead:mead?sstep(-62,-44,x)*(DAY?1:1-sstep(h-3,h,x)):0,...(mead?(()=>{const B=R.B,i=clamp(JT().cut[L.j]+x-B.a,0,B.N),w=B.w[floor(i)];return{uNext:this.next||POST.black,uBr:R.toB([w[0],w[1],w[2]]),uBu:R.toB([w[4],w[5],w[6]]),uBf:R.toB([-w[8],-w[9],-w[10]]),uBF:B.F,uFull:sstep(-12,2,x)};})():{uFull:0}),uExit:mead?[R.exit[0],R.exit[1],R.exit[2],-.01]:[0,0,0,0],uFar:!out&&K!=='K'?sstep(-6,12,x)*(1-sstep(36,54,x)):0,uStr:K==='I'?1:0,uFir:K==='I'?1:0,uFc0:V.mix(D(24,58,40),D(8,30,44),sstep(-30,30,x)),uFc1:V.mix(D(110,160,70),D(20,64,70),sstep(-30,30,x)),uPath:K==='I'?Array.from({length:8},(_,i)=>{const zz=mix(R.zAt(-30),R.zAt(50),i/7);return[R.path(zz)[0],zz];}).flat():Array(16).fill(0),uVeil:sstep(-46,-30,x),uGlow:sstep(-60,-38,x),uDeepA:K==='I'?sstep(-2,20,x)*(1-sstep(36,64,x)):mead?adapt*sstep(-40,-22,x):(x<=h?1:adapt)*(K==='K'||out?1:sstep(2,20,x)),uSky:sky?1:0,uZc:R.Zc,uEdge:sky?R.E-22:mead?R.E-30:R.E,uEnd:sky?R.E+13:1e5,uZm:R.Zm,uBank:sky?[R.E-22,R.path(R.E-22)[1]-1.2,34]:[0,0,0],uSunD:sky?V.norm(R.toB(SCENES.M.sunD)):[0,0,1]});
  rt.bind([0,0,0,0]);fsq(p.blit,{uC:half.tex[0]});
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  // what was already behind her when she came into the new world stays behind
  const list=[],back=x>h?R.zAt(h)-1:-1e9;for(const e of(K!=='I'&&(sky||x<=46||mead)?R.C:[])){if(e[2]<back)continue;const a=e[0]-c.p[0],b=e[1]-c.p[1],g=e[2]-c.p[2],d=a*c.f[0]+b*c.f[1]+g*c.f[2];if(d<=.15||d>900)continue;
   const sz=e[3]*.75*F/d,sx=(a*c.r[0]+b*c.r[1]+g*c.r[2])*F/d,sy=(a*c.u[0]+b*c.u[1]+g*c.u[2])*F/d;if(abs(sx)-sz>ASP*1.15||abs(sy)-sz>1.15)continue;list.push([d,e]);}
  // her wind takes leaves along: they are swept up behind her, turn in the wake, fall back and sink
  if(out)for(let i=0;i<54;i++){const g=k=>{const v=sin(i*127.1+k*311.7)*43758.5453;return v-floor(v);},x0=-36+i*.92+g(1),a=x-x0;if(a<=0||a>30||x0>h+14)continue;const s=this.pose(x0,L),s1=this.pose(x0+1,L),v=V.sub(s1.p,s.p),k=2.2+1.2*g(2),w=(g(3)<.5?-1:1)*(.22+.16*g(4)),r=.22+.030*a+.35*g(5),t=g(6)*TAU+a*w,P=V.add(V.add(s.p,V.mul(s.f,k)),V.add(V.mul(v,7*(1-exp(-a/7))),V.add(V.mul(c.r,cos(t)*r),V.add(V.mul(c.u,sin(t)*r*.7-.25),[0,-.0012*a*a,0])))),m=V.sub(P,c.p),d=V.dot(m,c.f);if(d<.5)continue;
   list.push([d,[...P,(.10+.08*g(7))*sstep(0,3,a)*sstep(30,24,a),t*1.7+a*.21,7,g(8),.75,sin(a*.37+i)*.8,cos(a*.29+i*2)*.8,g(9)<.5?1:-1,1]]);}
  list.sort((a,b)=>b[0]-a[0]);const far=[],near=[];for(const[d,e]of list)(d>=22?far:near).push(e);
  const B=this.cb||=this.buf(16000,3),cam={uF:F,uAsp:ASP,uEye:c.p,uRr:c.r,uUu:c.u,uFf:c.f,uPe:q.p,uPr:q.r,uPu:q.u,uPf:q.f};
  if(R.firs&&x<=74){const q=this.fir||=firProg(),A=SCENES.I,sh=sstep(-48,46,x),dk=(a,b)=>V.mix(a,b,sh),B2=this.fb||=(()=>{const g=gl,vao=g.createVertexArray(),qb=g.createBuffer(),b=g.createBuffer();g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,qb);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-.5,-.5,.5,-.5,-.5,.5,.5,-.5,.5,.5,-.5,.5]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindBuffer(g.ARRAY_BUFFER,b);for(const[i,n,o]of[[1,4,0],[2,4,16],[3,3,32]]){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,n,g.FLOAT,false,44,o);g.vertexAttribDivisor(i,1);}g.bindVertexArray(null);return{vao,b};})();
   const L2=R.firs.filter(t=>{const a=t[0]-c.p[0],b=t[1]-c.p[1],g2=t[2]-c.p[2];return a*c.f[0]+b*c.f[1]+g2*c.f[2]>-6;}).map(t=>[(t[0]-c.p[0])**2+(t[2]-c.p[2])**2,t]).sort((a,b)=>b[0]-a[0]),d2=new Float32Array(L2.length*11);L2.forEach((t,i)=>d2.set(t[1],i*11));
   q.use({uRr:c.r,uUu:c.u,uFf:c.f,uF:F,uAsp:ASP,uEye:c.p,uSh:0,uShP:0,uLow:0,uAt:A.atlas,uTc:TCOL,uWm:IMT.wm,uHz:dk(D(52,136,198),D(8,34,58)),uMs:dk(D(224,232,245),D(40,92,112)),uMv:dk(D(116,172,186),D(12,52,66)),uSunD:V.norm(R.to([ISUN[0],ISUN[1],ISUN[2]])),uShade:dk([1,1,1],[.30,.60,.95]),uAir:sstep(-12,34,x),uOcc:x<=h||K==='I'?1:0,uDep:dep,uInv:J.inv,uRes:[W,H],uCome:sstep(-42,-22,x)*(1-sstep(62,74,x))});
   gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.bindVertexArray(B2.vao);gl.bindBuffer(gl.ARRAY_BUFFER,B2.b);gl.bufferData(gl.ARRAY_BUFFER,d2,gl.DYNAMIC_DRAW);gl.drawArraysInstanced(gl.TRIANGLES,0,6,L2.length);gl.bindVertexArray(null);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);}
  p.card.use({...u,...occ,...cam,uLift:0,uAt:T.at,uSky:sky?1:0,uEnd:sky?R.E+13:1e5,uSunD:sky?V.norm(R.toB(SCENES.M.sunD)):[0,0,1]});this.put(B,far);
  if(near.length){half.bind([0,0,0,0]);p.card.set('uRes',[hw,hh]);this.put(B,near);rt.bind();fsq(p.blit,{uC:half.tex[0]});}
  if(!out&&x>=30&&K!=='I'){   // the bush she brushes through, where the glowing wood turns: the same leaves in both of its rooms, seen along her way
   const Bs=this.bush(),S0=Bs.way(x),S1=Bs.way(x-1);
   // light stands behind it and between its leaves: one steady way from the dusk into the blue, never near black
   const lift=sstep(20,40,x)*(1-.2*sstep(42,49,x)*sstep(56,51,x)),part=sstep(49,53.5,x),open=c=>part>0?c.map((v,i)=>i<2?v*(1+1.5*part)+(i?0:(v<0?-1:1)*1.3*part):v):c;
   const glow=sstep(28,40,x)*(1-sstep(51,60,x));if(glow>0){p.glow||=new Prog('lvglow',`uniform float uA;in vec2 uv;out vec4 o;void main(){vec2 q=(uv-vec2(.53,.54))*vec2(1.6,1.);float r=length(q);vec3 c=mix(vec3(.16,.55,.90),vec3(.015,.13,.38),smoothstep(.02,.75,r));float a=uA*(1.-.45*smoothstep(.35,.95,r));o=vec4(c*a,a);}`);rt.bind();fsq(p.glow,{uA:.88*glow});}
   p.card.use({...u,...occ,uLift:lift,uAt:T.at,uSky:0,uEnd:1e5,uRes:[hw,hh],uF:F,uAsp:ASP,uEye:S0,uRr:[1,0,0],uUu:[0,1,0],uFf:[0,0,-1],uPe:S1,uPr:[1,0,0],uPu:[0,1,0],uPf:[0,0,-1],uOcc:0,uMode:1,uMist:[6,10.5,1],uFog:[4,40],uHaze:[.06,.22,.55]});
   if(Bs.back.length){half.bind([0,0,0,0]);p.card.set('uRes',[hw,hh]);this.put(B,Bs.back.map(open));rt.bind();fsq(p.blit,{uC:half.tex[0]});p.card.use({uRes:[W,H]});this.put(B,Bs.front.map(open));}}
  gl.disable(gl.BLEND);this.key=key;this.kw=rt.tex[0];return this.res={tex:rt.tex,van:[.5,.5],rad:0,n:1};},
 bush(){if(this.bs)return this.bs;const w=LEGS.findIndex(l=>l.k==='L'),A=journeyFlight(w),cut=JT().cut[w-1],vc=[],Q=rng(977),C=[];
  // her way as the camera sees it, picture by picture; the jump into the next room of scene L counts as the step before it
  for(let x=20;x<=70;x++){const i=clamp(cut+x-A.a,0,A.N),w=A.w[i],v=A.v[i];vc.push(Math.hypot(...v)>2?vc.at(-1):[0,4,8].map(k=>v[0]*w[k]+v[1]*w[k+1]+v[2]*w[k+2]));}
  const at=x=>{const t=clamp(x-20,0,49.999),n=floor(t);let p=[0,0,0];for(let k=0;k<n;k++)p=V.add(p,vc[k]);return V.add(p,V.mul(vc[n],t-n));},S=at(48.5),way=x=>V.sub(at(x),S);
  const add=(x,y,d,sz,cell,light,m=-1,roll,tilt=.8)=>C.push([x,y,-d,sz,roll??Q()*TAU,cell,Q(),clamp(light),(Q()-.5)*tilt,(Q()-.5)*tilt,Q()<.5?1:-1,m]);
  const big=()=>12+floor(Q()*3),warm=()=>Q()<.06?-2:-1;
  // a thicket just beyond her line. Behind: a dark heart, closed where she passes, ragged round about
  for(let y=-4.6;y<=3.3;y+=.66)for(let x=-5.4;x<=5.4;x+=.76){const a=Math.atan2(y,x),r=Math.pow((x/4.9)**4+(y/3.1)**4,.25),edge=1.02+.2*sin(a*5+1.3)+.13*sin(a*11+4)+(y<-2?.25:0);if(r>edge||(r>.95&&Q()<.35))continue;
   add(x+(Q()-.5)*.45,y+(Q()-.5)*.45,2.75+1.0*Q(),(r>.9?.8:2.2)+1.0*Q(),Q()<.45?4+floor(Q()*2):Q()<.75?big():10,.1+.6*Q()*Q()+.04*y);}
  // its outline: round mounds of leaves of different size grow out of it at the top and the sides, loose towards their edge; below it spreads out to the ground
  {const q=rng(1511)/* a row of its own: the other leaves stay where they are */;for(const[mx,my,rx,ry]of[[-1.5,3.3,2.0,1.55],[.7,3.5,1.35,1.9],[2.6,2.7,1.5,1.0],[5.0,.9,1.5,1.25],[5.3,-1.5,1.9,1.5],[-4.9,1.2,1.3,1.5],[-5.4,-1.3,1.7,1.3],[-4.3,-3.7,2.9,1.5],[.2,-4.4,3.4,1.4],[4.6,-3.9,3.1,1.5]])
   for(let i=0,n=Math.round(rx*ry*17);i<n;i++){const a=q()*TAU,r=Math.pow(q(),.62)*1.12,x=mx+cos(a)*r*rx,y=my+sin(a)*r*ry,o=sstep(.55,1.1,r);
    C.push([x,y,-(2.75+.9*q()),mix(1.55,.5,o)*(.7+.6*q()),o>.5?a+(q()-.5)*1.4:q()*TAU,o>.5?(q()<.6?floor(q()*4):12+floor(q()*3)):q()<.5?4+floor(q()*2):10,q(),clamp(.10+.42*q()*q()+.10*sin(a)*r+.03*y),(q()-.5)*.8,(q()-.5)*.8,q()<.5?1:-1,-1]),C.at(-1).rim=1;}}
  // long shoots that reach out of it, leaves along them
  for(const[a,len]of[[.25,2.3],[.95,1.7],[1.7,1.4],[2.45,2.1],[3.0,2.6],[3.7,1.8],[-.45,1.9]]){const x0=cos(a)*3.6,y0=sin(a)*2.4,d=2.3+.9*Q(),bend=(Q()-.5)*.8;
   add(x0+cos(a)*len*.5,y0+sin(a)*len*.5,d+.05,len*1.3,6,.12,-1,a,.3);for(let k=1;k<=7;k++){const t=k/7,b=a+bend*t;add(x0+cos(b)*len*t+(Q()-.5)*.3,y0+sin(b)*len*t+(Q()-.5)*.3,d-.1*Q(),.95-.5*t+.3*Q(),Q()<.6?big():floor(Q()*4),.2+.5*Q()*t,-1,b+(Q()-.5)*1.6);}}
  // stems from the ground, leaning over to the trunk at the left
  for(const[x,l]of[[-2.6,.55],[-1.2,.35],[.3,.5],[1.7,.3],[3.0,.2],[-3.6,.75]])add(x-l,-3.1+Q()*.4,2.6+.8*Q(),3.4+Q(),6,.1,-1,PI/2+l,.25);
  const nb=C.length;
  // in front: leaves of every size, dark between them
  for(let i=0;i<120;i++){const a=Q()*TAU,r=Math.sqrt(Q()),x=cos(a)*r*3.9,y=sin(a)*r*2.6,sz=Q()<.7?.35+.6*Q():1+.7*Q();add(x,y,2.05+.65*Q(),sz,Q()<.3?10:Q()<.65?big():floor(Q()*4),.3+.75*Q()**2+.07*y,warm());}
  // the nearest: a few big soft leaves at its leading side, which pass first
  for(let i=0;i<9;i++)add(-4.4+2.0*Q(),(Q()-.5)*4.6-.4,1.65+.3*Q(),.85+.6*Q(),Q()<.6?big():10,.2+.35*Q(),-1.5);
  const far=(a,b)=>a[2]-b[2],back=C.slice(0,nb).sort(far),front=C.slice(nb).sort(far);return this.bs={back,full:back.filter(c=>!c.rim),front,way};/* full: without the mounds, once the bush fills the whole picture */},
 // she flies in the shade of the crowns; flecks of light lie in fixed places along the way
 tint(x,L){const R=this.wood(L),z=this.pose(x,L).p[2]+4,sky=LEGS[L.j].k==='L',k=sky?0:sstep(R.E-3,R.E+8,z)*sstep(L.hold/2+(LEGS[L.j].k==='I'?38:16),L.hold/2,x);if(k<=0)return[1,1,1];
  const n=(t,s)=>{const i=floor(t),u=t-i,a=hash3(i,s,3),b=hash3(i+1,s,3);return mix(a,b,u*u*(3-2*u));},fl=sstep(.56,.86,n(z*.45,L.seed)*.6+n(z*1.0,L.seed+7)*.4),m=sstep(R.E+8,R.E+40,z),sh=V.mix(L.tn[0],L.tn[1],m),li=V.mix(L.tn[2],L.tn[3],m);
  return V.mix([1,1,1],V.mix(sh,li,fl),k);}};
