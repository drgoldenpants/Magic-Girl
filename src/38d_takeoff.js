// ---------- take-off (leg T, scene pictures 7500-7860, 30 a second): from a path on a hill at dawn she blasts up into the clouds ----------
// Contract. Units: 1 = 1 metre. +y up; the ground at SPOT is y = 0; she faces and sets out towards -z; +x is at her right. The valley floor lies about 55 m lower.
//   TAKEOFF.SPOT          [0,0,0]: the ground under her
//   TAKEOFF.ground(x,z)   height of the land (the same the mesh has)
//   Opening 7500-7600: eye at her left side (-x), about 1 m up, looking +x, she flies to the picture's left (-z). The path runs along z through x = 0; the place
//   for the village children is on it behind the broom's tail, z = +1.3 .. +3.0 (right third of the picture). Dark trees and bushes stand at x >= 5.4.
//   TAKEOFF.her(f)        4x4 of the broom (the rider's own space: nose -z, metres)
//   TAKEOFF.cam(f)        camera {w, pos, F, view, vp}
//   TAKEOFF.ring(f)       the wind rings on the ground, a list of 8 [radius (m, round SPOT), strength 0..1.5]; G_TWIND has wind(p) -> push of the grass (x,z) for shaders (uniform vec2 uRing[8])
//   TAKEOFF.light(f)      {uSun,uSunC,uSky,uHor,uGnd} as for the rider
// Beats: 7500 side view, she waves; 7600 the magic gathers (rings, she rises to 1.5 m, the eye goes round to her front quarter), 7680 held breath, 7705 BLAST, 7728 torn up after her, 7830 into the underside of the cloud.
// Hooks (each optional):
//   FARM.init(), FARM.draw(f,U)           into the scene target after the land and grass (depth test on; outputs 0 colour, 1 vec4(velOf, distance, 1))
//   DUST.draw(f,cam,pcam,U)               after those, blended by itself; depth tested
//   DUST.front(f,cam,pcam,U)              after she is drawn, into her layer (premultiplied), for what is between her and the eye
//   TAKEACT.pose(f) -> rider params        her whole pose (as riderParams gives it); TAKEACT.item(f,it) may change the rider item (hair, dress, cat)
// Colours in shaders: D(r,g,b) takes the colour as it shall be seen (0..255).
const G_TSHADE=`float herShade(vec2 g,vec3 her,vec3 sun){vec2 sd=normalize(sun.xz),r=g-her.xz;float u=dot(r,-sd),v=r.x*sd.y-r.y*sd.x;if(u<0.)return 0.;float h=u*max(sun.y/length(sun.xz),.30),soft=.06+u*.012;
 float body=smoothstep(her.y-.24-soft,her.y-.24+soft,h)*smoothstep(her.y+.98+soft,her.y+.98-soft,h),w=mix(.34,.15,smoothstep(her.y+.3,her.y+.85,h));
 float stick=smoothstep(her.y-.04-soft,her.y-.04+soft,h)*smoothstep(her.y+.10+soft,her.y+.10-soft,h)*smoothstep(.62,.45,abs(v));
 return max(body*smoothstep(w+soft*2.,w-soft*2.,abs(v)),stick)*smoothstep(30.,9.,u)*smoothstep(3.5,.9,her.y);}
`;
const G_TWIND=`uniform vec2 uRing[8];
float breeze(vec2 p,float t){float late=sin(dot(floor(p*2.3),vec2(12.9,78.2)))*.45;float w=dot(p,vec2(.55,.34))-t*2.1+1.9*sin(p.x*.23-p.y*.17)+late;
 float g=.5+.5*sin(w);return g*g*(.55+.45*sin(dot(p,vec2(-.13,.19))+t*.47))+.18*(.5+.5*sin(w*2.7+1.3));}
`+G_TSHADE+`float wake(vec2 p){float d=length(p),s=0.;for(int i=0;i<8;i++){float w=.22+uRing[i].x*.035,x=(d-uRing[i].x+w*1.9)/(w*1.3);s+=uRing[i].y*exp(-x*x)*step(.3,uRing[i].x);}return min(s,1.);}
// the last ring (6) is the front of the blast: broad and soft, no pale line in the grass
float band(vec2 p){float d=length(p),s=0.;for(int i=0;i<8;i++){float b=i==6?1.:0.,x=(d-uRing[i].x)/(.22+uRing[i].x*.035+b*(.6+uRing[i].x*.08));s+=uRing[i].y*(1.-.72*b)*exp(-x*x);}return min(s,1.);}
vec2 wind(vec2 p){float d=length(p)+1e-3,s=0.;for(int i=0;i<8;i++){float x=(d-uRing[i].x)/(.45+uRing[i].x*.07);s+=uRing[i].y*exp(-x*x)*(x<0.?1.:.8);if(d<uRing[i].x)s+=uRing[i].y*.07*exp(-(uRing[i].x-d)*.25);}return p/d*s;}
`;
// the train scene's own sky (FS_ISKY); its clouds are laid over the finished land (ALP.air)
const G_TSKY=G_RAIL_SKY+`uniform vec3 uSun;uniform float uCloudY;uniform vec2 uDoor;
vec3 tsky(vec3 d){return railSky(degrees(asin(clamp(d.y,-1.,1.))));}
`;
// light on the land: the high clear sun of the train scene, its haze in the distance
// clsun(p): how much of the sun the clouds of the one flight let through at the point p (1 in the film with cuts)
const G_TLIT=G_LVSUN+G_LEAF_PAINT+`float clsun(vec3 p){return uLvW.w>0.?mix(.34,1.,lvSun(p.xz)):1.;}uniform vec3 uFogSun;const vec3 SUNL=vec3(1.50,1.38,1.16),SKYL=vec3(.40,.50,.60);
vec3 haze(vec3 c,vec3 p){float d=length(p-uEye);return mix(D(52.,136.,198.),leafPaint(c),exp(-d*.00042-.0000014*d*d));}
`;
const VS_TLAND=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aS;uniform mat4 uVP;out vec3 vP,vN;out vec2 vS;void main(){vP=aP;vN=aN;vS=aS;gl_Position=uVP*vec4(aP,1.);}`;
const G_TPATH=`float pathX(float z){return .25*sin(z*.19)+2.6*sin(z*.047+1.)-2.19+.0008*z*z*step(z,0.);}
`;
const FS_TLAND=()=>G_NOISE+G_D+G_CAM+G_TSKY+G_TLIT+G_TWIND+G_TPATH+G_PATHE+G_GSH+`uniform sampler2D uPmA,uPmB,uPmC,uPmD;/* the path's own sheets (38da_path.js) */uniform vec3 uHer;uniform float uMagic;uniform float uLow;/* uLow 1: she rides low over the fields. The night scene (38z_night.js) looks for the declaration before it word by word */in vec3 vP,vN;in vec2 vS;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
// flowers seen as single dots: one in some of the cells
vec4 blooms(vec2 g,float S,float share,float seed){vec2 q=g*S,id=floor(q);float h=h12(ivec2(id)+int(seed));if(h>share)return vec4(0.);vec2 o=vec2(h12(ivec2(id)+int(seed)+5),h12(ivec2(id)+int(seed)+9))-.5,d=fract(q)-.5-o*.55;float r=.08+.10*fract(h*91.),aa=fwidth(q.x)*.8+.01,k=smoothstep(r+aa,r-aa,length(d));
 float t=fract(h*57.);vec3 c=t<.34?vec3(246.,244.,232.):t<.62?vec3(250.,214.,60.):t<.80?vec3(232.,120.,164.):t<.92?vec3(92.,112.,226.):vec3(236.,74.,52.);return vec4(c*(.86+.22*smoothstep(0.,r,length(d))),k);}
void main(){vec3 p=vP,n=normalize(vN);bool strip=vS.x>2.;/* the strip with relief lies in a gap of the net */if(!strip&&p.z<3.18&&p.z>-12.78&&abs(p.x-pathX(p.z))<1.28)discard;vec2 sl_=clamp(vS,0.,1.);/* at the rim of a face seen edge-on the values run out of their range */float ds=length(p-uEye),near=smoothstep(40.,6.,ds),mid=smoothstep(600.,80.,ds);vec2 g=p.xz,sd=normalize(uSun.xz);
 // the high meadow: deep and yellow green in drifts, dry grass, flowers
 float a=fbm2(g*.021+3.,4),b=fbm2(g*.11,3),k=n2(g*.9),b2=fbm2(g*.31+11.,3);
 vec3 c=mix(vec3(62.,112.,46.),vec3(134.,164.,60.),smoothstep(.30,.66,a+.40*(b-.5)));c=mix(c,vec3(182.,190.,88.),smoothstep(.55,.74,fbm2(g*.047+19.,4))*.55);c=mix(c,vec3(48.,92.,44.),smoothstep(.56,.70,b2)*.55*mid);
 c*=.82+.36*b;c*=mix(1.,.76+.48*k,mid);
 {float fl=smoothstep(.47,.64,fbm2(g*.033+51.,3)),w=fwidth(g.x)+fwidth(g.y),far=smoothstep(.12,.55,w);vec3 tint=mix(vec3(236.,232.,206.),mix(vec3(240.,206.,84.),vec3(222.,136.,172.),step(.55,n2(g*.017+5.))),smoothstep(.4,.6,n2(g*.024+31.)));
  c=mix(c,tint,.20*fl*(.35+1.1*smoothstep(.35,.75,n2(g*1.9)))*mix(.35,1.,far));if(far<1.){for(int i=0;i<3;i++){vec4 f=blooms(g+float(i)*7.3,i==0?6.1:i==1?9.3:13.7,(.05+.36*fl)*(i==2?1.2:1.),float(i*41+3));c=mix(c,f.rgb,f.a*(1.-far)*.92*smoothstep(24.,48.,length(g))*smoothstep(9.,26.,ds));}}}
 // cattle tracks along the slopes, bare earth, a few stones
 {float sl=smoothstep(.02,.12,1.-n.y),tr=abs(fract(p.y*.62+fbm2(g*.05,3)*1.6)-.5);c=mix(c,vec3(150.,128.,92.),smoothstep(.07,.015,tr)*sl*.55*mid*smoothstep(.35,.6,n2(g*.06+3.)));}
 {vec2 q=g*.24,id=floor(q);float h=h12(ivec2(id)+77);if(h<.035){vec2 d=fract(q)-.5-(vec2(h12(ivec2(id)+3),h12(ivec2(id)+8))-.5)*.5;d*=vec2(1.,1.+h*5.);float r=.05+.9*h+.03*n2(g*5.),aa=fwidth(q.x)+.004,st=smoothstep(r+aa,r-aa,length(d)),lit=clamp(.55+dot(d/r,sd)*.6,0.,1.);c*=1.-.45*smoothstep(r*1.5,r*.8,length(d+sd*r*.35))*(1.-st);c=mix(c,mix(vec3(96.,100.,104.),vec3(206.,200.,188.),lit)*(.8+.4*fbm2(g*3.1,3)),st);}}
 // close by: the path with its relief (38da_path.js), short turf beside it
 float pe=pathE(g),aw=(fwidth(g.x)+fwidth(g.y))*.5,path=smoothstep(.02+aw,-.02-aw,pe)*smoothstep(-70.,-40.,g.y)*smoothstep(90.,40.,g.y),hol=1.,shd=1.,wet=0.;
 {float turf=1.-path;c*=mix(1.,.62+.76*fbm2(g*7.,3),near*turf);}
 // the fields right under her: thick grass seen from above, dark between the blades
 if(uLow>0.){float k_=uLow*smoothstep(55.,8.,ds)*smoothstep(24.,46.,length(g))*(1.-path);vec3 gr=mix(vec3(52.,86.,36.),vec3(120.,138.,62.),clamp(.22+.75*(fbm2(g*1.9,3)-.2)+.35*(n2(g*7.)-.5),0.,1.));c=mix(c,gr*(.68+.46*n2(g*.7+9.)),.78*k_);}
 // under the thick grass of the glade: moss, old leaves, dark soil
 {float gd=smoothstep(40.,12.,length(g-vec2(0.,2.)));vec3 soil=mix(vec3(34.,46.,24.),vec3(74.,92.,40.),fbm2(g*3.3,3));soil=mix(soil,vec3(92.,74.,48.),smoothstep(.5,.8,n2(g*13.)*.5+n2(g*37.)*.5)*near);c=mix(c,soil,gd*.85);}
 {vec2 q=vec2((g.x-pathX(g.y))/2.6+.5,(3.2-g.y)/16.),dx=dFdx(q),dy=dFdy(q),hf=vec2(1.,.5);
   // on the fork the same earth, along its own line; its ruts lie further apart where it is broad
   vec3 fk=forkP(g);vec2 fq=vec2(-fk.y*mix(.70/fk.z,1.,.35)/2.6+.5,.1+min(fk.x,14.)/16.),fx=dFdx(fq),fy=dFdy(fq);bool fo_=!strip&&forkE(g)<abs(g.x-pathX(g.y))-.70;float fa=fo_?1.-smoothstep(6.,13.,fk.x):1.;/* the sheet ends after 14 m: before that its relief runs out into the sand of the road */if(fo_){q=fq;dx=fx;dy=fy;}
   if(path>0.||strip){vec4 A=textureGrad(uPmC,q*hf,dx*hf,dy*hf),B=textureGrad(uPmD,q*hf,dx*hf,dy*hf);float k=smoothstep(0.,.05,q.y)*smoothstep(1.,.95,q.y);if(k>0.){A=mix(A,textureGrad(uPmA,q,dx,dy),k);B=mix(B,textureGrad(uPmB,q,dx,dy),k);}
   vec2 sl=(B.xy-.5)/.42;if(fo_)sl=vec2(sl.x*.753-sl.y*.658,sl.x*.658+sl.y*.753);float on=max(path,strip?1.:0.)*fa;n=normalize(vec3(n.x-sl.x*on,n.y,n.z-sl.y*on));hol=mix(1.,B.w,on);shd=mix(1.,B.z,path*fa);wet=A.a*path*fa;vec3 earth=A.rgb*255.;earth=mix(earth,mix(vec3(122.,98.,72.),vec3(156.,130.,100.),fbm2(g*1.7,3)),smoothstep(30.,60.,ds)*.6);if(fo_)earth=mix(earth,mix(vec3(180.,152.,115.),vec3(200.,174.,137.),smoothstep(.25,.8,n2(g*1.3+4.)))*(.92+.16*n2(g*4.6)),smoothstep(1.,12.5,fk.x));/* sandier towards the road */c=mix(c,earth,path);}}
 c*=1.+.13*(breeze(g,uT)-.3)*(1.-path)*smoothstep(90.,25.,ds);
 // the ring of the wind runs on through grass and fields: the blades show their pale side
 vec2 wv=wind(g);float wl=length(wv);c*=1.-.30*wake(g)*smoothstep(60.,20.,ds);c=mix(c,c*1.25+vec3(62.,58.,36.),band(g)*mix(.3,.7,smoothstep(120.,25.,ds))*(1.-path*.55));
 // rock where it is steep: layers, cracks, tufts on the ledges
 float steep=strip?0.:smoothstep(.80,.62,normalize(vN).y+.10*(b2-.5));if(steep>0.){float u=dot(g,vec2(.6,.8));float s=fbm2(vec2(u*.22,p.y*1.7+1.6*n2(g*.21)),4),cr=smoothstep(.06,.0,abs(fract(u*.17+n2(vec2(u*.6,p.y*.35))*.8)-.5));vec3 r=mix(vec3(84.,88.,96.),vec3(190.,182.,168.),smoothstep(.28,.72,s))*(1.-.5*cr)*(.8+.4*n2(vec2(u*3.,p.y*4.)));r=mix(r,vec3(84.,122.,52.),smoothstep(.52,.68,fbm2(vec2(u*.5,p.y*.9)+7.,3)));c=mix(c,r,steep);}
 // light: shadows of the clouds wander over the land as over the forest
 float cs=uLvW.w>0.?lvSun(g):smoothstep(.34,.58,fbm2(g*.0085+vec2(7.,3.)+uT*.0011,3)),l=max(dot(n,uSun),0.)*1.12*sl_.x*mix(uLvW.w>0.?.34:.50,1.,cs)*gsh(p,.06,.02)*shd;
 vec3 lit=SUNL*l+SKYL*(.74+.26*n.y)*mix(.35,1.,hol);vec3 col=D(c.r,c.g,c.b)*lit;
 // the floor of the forest, as in the train scene
 {float fn=n2(g*.55)*.6+n2(g*1.7)*.4;col=mix(mix(D(10.,34.,34.),D(34.,74.,46.),fn*fn*(.4+.9*l)),col,smoothstep(.15,.6,sl_.y+.35*(b-.5)));}
 col*=1.-.55*herShade(g,uHer,uSun);
 {float hh=max(uHer.y,.3);vec2 q=(g-uHer.xz)/vec2(.22+.20*hh,.55+.25*hh);col*=1.-exp(-dot(q,q))*.55*smoothstep(5.,.5,hh);
  vec2 q2=g-uHer.xz;col+=vec3(1.,.70,.30)*uMagic*(exp(-dot(q2,q2)/1.6)*.16+exp(-dot(q2,q2)/.4)*.14)+vec3(1.,.70,.30)*uMagic*band(g)*.13*smoothstep(60.,20.,ds);}
 oC=vec4(haze(col,p),1.);oV=vec4(velOf(p,vec3(0.)),ds,1.);}`;
// blades of grass round SPOT, bent by the rings
const VS_TBLADE=`#version 300 es
precision highp float;layout(location=0)in vec2 aB;layout(location=1)in vec4 iP;layout(location=2)in vec4 iQ;uniform mat4 uVP;uniform vec3 uEye;uniform float uT;out vec3 vP;out vec3 vC;out float vH;out float vS;
`+G_TWIND+`uniform vec3 uHer,uSun;void main(){float t=aB.y,H=iP.w,a=iQ.x;vec2 dir=vec2(cos(a),sin(a)),side=vec2(-dir.y,dir.x);vec2 wv=wind(iP.xz);float bd=band(iP.xz);
 vec2 bend=dir*(.25+.35*iQ.y)*t*t+vec2(sin(uT*1.7+iP.x*2.1+iP.z),cos(uT*1.3+iP.z*2.7))*.05*t*t+wv*1.6*t*t+normalize(iP.xz+1e-3)*bd*1.5*t*t+vec2(.83,.55)*breeze(iP.xz,uT)*.42*t*t;float bl=min(length(bend),.96);
 vec3 p=iP.xyz+vec3(bend.x*H,t*H*sqrt(1.-bl*bl*.8),bend.y*H);p.xz+=side*aB.x*(.0065+.004*iQ.z)*(1.-t*.9);
 vP=p;vH=t;vC=vec3(iQ.z,iQ.w,bd);vS=min(1.,herShade(p.xz,uHer,uSun)+.55*wake(iP.xz));gl_Position=uVP*vec4(p,1.);}`;
const FS_TBLADE=G_NOISE+G_D+G_CAM+G_TSKY+G_TLIT+`uniform vec3 uHer;uniform float uMagic;in vec3 vP;in vec3 vC;in float vH;in float vS;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 v=normalize(vP-uEye);float mu=max(dot(v,uSun),0.);
 vec3 c=mix(vec3(58.,108.,40.),vec3(150.,172.,62.),vC.x);c=mix(c,vec3(198.,186.,110.),step(.88,vC.y));c*=.55+.65*vH;
 float straw=smoothstep(.38,.64,n2(vP.xz*vec2(.17,.53)+3.))*.50+vC.y*.75;
 c=mix(c,vec3(222.,194.,96.),smoothstep(.65,.85,straw)*smoothstep(.43,.78,vH)*.82);
 if(vC.y<.052&&vH>.74)c=vC.y<.026?vec3(240.,236.,222.):vec3(236.,170.,190.);
 float cs=clsun(vP);vec3 col=D(c.r,c.g,c.b)*(SUNL*.72*(.35+.75*vH)*(1.-.6*vS)*cs+SKYL*.85)+vec3(.16,.22,.04)*pow(mu,3.)*vH*vH*(1.-vS)*cs;col=mix(col*(1.+.6*vC.z*vH),D(236.,240.,206.),vC.z*vH*.72);
 {vec2 q=vP.xz-uHer.xz;col+=vec3(1.,.70,.30)*uMagic*exp(-dot(q,q)/1.3)*(.2+.8*vH)*.28+vec3(1.,.70,.30)*uMagic*vC.z*vH*.3;}
 oC=vec4(haze(col,vP),1.);oV=vec4(velOf(vP,vec3(0.)),length(vP-uEye),1.);}`;
const VS_TDEW=`#version 300 es
precision highp float;layout(location=0)in vec2 aB;layout(location=1)in vec4 iP;uniform mat4 uVP;uniform vec3 uEye;uniform float uT,uFr;out vec3 vP;out vec2 vQ;out float vK;
void main(){vec3 c=iP.xyz;c.y+=.004*sin(uT*.9+iP.w*30.);
 {float d=length(c.xz),a=max(0.,uFr-7604.-d*8.-fract(iP.w*5.7)*16.);if(a>0.){float k=a*a/(a+30.),up=k*(.006+.018*fract(iP.w*3.1));float th=k*.012*(1.+fract(iP.w*11.))/(.6+d*.3),C=cos(th),S=sin(th);c.xz=mat2(C,S,-S,C)*c.xz;c.y+=up;}
  float b=max(0.,uFr-7705.);c.xz*=1.+b*b/(b+12.)*.20;c.y+=b*b/(b+12.)*.12*fract(iP.w*9.);}vec3 f=normalize(uEye-c),r=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,r);
 float ds=length(uEye-c),s=max(.0045+.004*fract(iP.w*7.3),ds*.0009);vP=c+(r*aB.x+u*aB.y)*s;vQ=aB;vK=(.55+.45*fract(iP.w*13.1))*min(1.,9./ds);gl_Position=uVP*vec4(vP,1.);}`;
const FS_TDEW=G_D+G_CAM+`in vec3 vP;in vec2 vQ;in float vK;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float r=length(vQ);if(r>1.)discard;oC=vec4(D(255.,236.,190.)*(.5+1.9*exp(-r*r*5.))*vK,1.);oV=vec4(velOf(vP,vec3(0.)),length(vP-uEye),1.);}`;
const VS_TPET=`#version 300 es
precision highp float;layout(location=0)in vec2 aB;layout(location=1)in vec4 iP;layout(location=2)in vec4 iQ;layout(location=3)in float aY;uniform mat4 uVP;uniform float uT,uFr;uniform vec3 uHer;out vec3 vP,vN;out vec2 vQ;out float vK;
void main(){float r=iP.x,a0=iP.y,lag=iP.z,h=iP.w;float a=max(0.,uFr-7606.-lag),k=a*a/(a+34.);
 float th=a0+k*(.030+.030*iQ.x)/(.5+r*.45);float rr=r*(1.-.25*smoothstep(0.,80.,a));
 vec3 c=vec3(rr*cos(th),.012+aY*(1.-smoothstep(0.,14.,a))+k*.026*h+.06*sin(uT*1.6+a0*7.)*smoothstep(0.,30.,a),rr*sin(th));
 float b=max(0.,uFr-7705.),bb=b*b/(b+10.);c.xz*=1.+bb*.16*(.6+iQ.y);c.y+=bb*.10*h;
 float s=k*(.05+.07*iQ.y)+a0*9.;vec3 X=normalize(vec3(cos(s),.6*sin(s*1.3)*smoothstep(0.,20.,a),sin(s))),Y=normalize(cross(X,vec3(sin(s*.7)*.8*smoothstep(0.,20.,a),1.,cos(s*.9)*.8*smoothstep(0.,20.,a))));
 float sz=.0085+.0105*iQ.z*iQ.z;vec3 N=normalize(cross(X,Y));N*=N.y<0.?-1.:1.;vP=c+(X*aB.x+Y*aB.y*.72)*sz+N*sz*(.34*aB.x*aB.x+.22*aB.y*aB.y);vN=normalize(N-X*aB.x*.55-Y*aB.y*.4);vQ=aB;vK=iQ.w;gl_Position=uVP*vec4(vP,1.);}`;
const FS_TPET=G_NOISE+G_D+G_CAM+G_TSKY+G_TLIT+`uniform float uMagic;uniform vec3 uHer;in vec3 vP,vN;in vec2 vQ;in float vK;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){if(vQ.x*vQ.x+vQ.y*vQ.y*(1.+.8*vQ.x)>1.-.22*smoothstep(.3,.0,abs(vQ.y))*step(.6,vQ.x))discard;vec3 c=vK<.40?mix(vec3(238.,214.,216.),vec3(226.,164.,180.),smoothstep(.2,-1.,vQ.x)):vK<.70?mix(vec3(246.,240.,228.),vec3(232.,216.,190.),smoothstep(.0,-1.,vQ.x)):vK<.87?vec3(150.,160.,82.):vec3(206.,158.,84.);c*=.90+.10*smoothstep(.0,.12,abs(fract(vQ.y*3.+vQ.x*.4)-.5));
 vec3 v=normalize(vP-uEye);float l=abs(dot(vN,uSun)),mu=max(dot(v,uSun),0.);vec3 col=D(c.r,c.g,c.b)*(SKYL*1.2+SUNL*.75*l+vec3(.5,.45,.35)*pow(mu,4.)*.8);
 vec3 q=vP-uHer;col+=vec3(1.,.70,.30)*uMagic*exp(-dot(q,q)/1.6)*.22;oC=vec4(haze(col,vP),1.);oV=vec4(velOf(vP,vec3(0.)),length(vP-uEye),1.);}`;
// shafts of sun through the trees
const VS_TBEAM=`#version 300 es
precision highp float;layout(location=0)in vec2 aB;layout(location=1)in vec4 iP;layout(location=2)in vec4 iQ;uniform mat4 uVP;uniform vec3 uEye,uSun;out vec3 vP;out vec2 vQ;out float vK;
void main(){vec3 d=-normalize(uSun+vec3(0.,iQ.z,0.));float t=aB.y*.5+.5;vec3 p=iP.xyz+d*t*iQ.x,side=normalize(cross(d,uEye-p));vP=p+side*aB.x*iP.w*(1.+t);vQ=vec2(aB.x,t);vK=iQ.y;gl_Position=uVP*vec4(vP,1.);}`;
const FS_TBEAM=G_D+G_CAM+`uniform vec3 uSun;uniform float uFr;in vec3 vP;in vec2 vQ;in float vK;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 v=normalize(vP-uEye);float mu=max(dot(v,uSun),0.);float a=exp(-vQ.x*vQ.x*3.5)*(1.-vQ.x*vQ.x)*smoothstep(0.,.18,vQ.y)*smoothstep(1.,.35,vQ.y)*smoothstep(.8,2.5,length(vP-uEye));
 oC=vec4(vec3(1.,.86,.60)*a*(1.-smoothstep(7704.,7708.,uFr))*vK*(.12+.50*pow(mu,3.)),0.);oV=vec4(0.);}`;
// what goes by in the climb, in her own frame (along her way, to the right, up): torn rags of cloud, straw from the broom, a few birds
const VS_TPASS=`#version 300 es
precision highp float;layout(location=0)in vec2 aB;layout(location=1)in vec4 iP;layout(location=2)in vec4 iQ;uniform mat4 uVP;uniform vec3 uHer,uDir,uEye;uniform float uFr,uT;out vec3 vP;out vec2 vQ;out vec3 vK;
void main(){float a=uFr-iQ.y,s=iP.x-a*iQ.z,kind=iQ.x;vec3 R=normalize(cross(uDir,vec3(0.,1.,0.))),U=cross(R,uDir);
 vec3 c=uHer+uDir*s+R*iP.y+U*iP.z;float al=a<0.?0.:smoothstep(iP.x,iP.x-5.,s)*smoothstep(-6.5,-3.5,s)*smoothstep(.5,1.6,length(c-uEye));
 vec3 f=normalize(uEye-c),r=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,r);vec2 q=aB;
 if(kind<.5){c+=r*q.x*iP.w*1.6+u*q.y*iP.w*.6;}
 else if(kind<1.5){float th=iQ.w*40.+a*(.16+.2*iQ.w);vec3 X=vec3(cos(th),sin(th*.7),sin(th)),Y=normalize(cross(X,f));c+=vec3(sin(a*.11+iQ.w*9.),cos(a*.09+iQ.w*7.),0.)*.12+normalize(X)*q.x*iP.w+Y*q.y*.007;}
 else{c+=U*sin(a*.07+iQ.w*9.)*.35+r*q.x*iP.w+u*q.y*iP.w*.6;}
 vP=c;vQ=aB;vK=vec3(kind,al,iQ.w+(kind>1.5?0.:0.));if(kind>1.5)vK.z=sin(a*.55+iQ.w*20.);gl_Position=al>0.?uVP*vec4(c,1.):vec4(2.,2.,2.,1.);}`;
const FS_TPASS=G_NOISE+G_D+G_CAM+`uniform vec3 uSun;in vec3 vP;in vec2 vQ;in vec3 vK;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 v=normalize(vP-uEye);float mu=max(dot(v,uSun),0.),a=vK.y;vec3 c;
 if(vK.x<.5){vec2 q=vQ*vec2(1.4,2.2)+vK.z*31.;float n=fbm2(q*1.3+vec2(uT*.2,0.),5);a*=smoothstep(.42,.78,n)*smoothstep(1.,.25,length(vQ))*.55;c=mix(D(206.,190.,214.),D(255.,232.,212.),smoothstep(.45,.75,n))+vec3(.5,.28,.14)*pow(mu,4.);}
 else if(vK.x<1.5){a*=smoothstep(1.,.6,abs(vQ.x));c=D(232.,188.,104.)+vec3(.6,.36,.12)*pow(mu,3.);}
 else{float x=abs(vQ.x),y=vQ.y*.9-vK.z*x*.55+.10*x*x*3.,w=.20*(1.-x)+.03+.12*smoothstep(.14,.0,x);a*=smoothstep(w,w*.6,abs(y));c=D(64.,54.,70.)+vec3(.30,.17,.08)*pow(mu,6.);}
 if(a<.004)discard;oC=vec4(c*a,a);oV=vec4(0.);}`;
const VS_TSPARK=`#version 300 es
precision highp float;layout(location=0)in vec2 aB;layout(location=1)in vec4 iP;uniform mat4 uVP;uniform vec3 uEye;uniform float uT;uniform vec2 uRing[8];out vec3 vP;out vec2 vQ;out float vK;
void main(){int i=int(iP.y);vec2 g=uRing[i];float h=iP.z,th=iP.x+g.x*.11*(iP.w-.5);float r=g.x*(.985+.05*iP.w)-.25*h;
 vec3 c=vec3(r*cos(th),.05+(.08+.55*h*h)*min(g.y,1.)*(1.-exp(-g.x*1.5)),r*sin(th));vec3 f=normalize(uEye-c),R=normalize(cross(vec3(0.,1.,0.),f)),U=cross(f,R);
 float ds=length(uEye-c),sz=max(.006+.008*iP.w,ds*.0011);vK=clamp(g.y*1.4,0.,1.)*step(.3,g.x)*smoothstep(.4,1.2,ds);vP=c+(R*aB.x+U*aB.y*1.8)*sz;vQ=aB;gl_Position=vK>0.?uVP*vec4(vP,1.):vec4(2.,2.,2.,1.);}`;
const FS_TSPARK=`in vec3 vP;in vec2 vQ;in float vK;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float r=length(vQ);if(r>1.)discard;oC=vec4(vec3(2.2,1.7,.85)*exp(-r*r*4.)*vK,0.);oV=vec4(0.);}`;
const TAKEOFF=(()=>{const A=7500,B=7860,BL=7705,SPOT=[0,0,0];
 const ground=(x,z)=>ALP.ground(x,z);   // the train scene's own mountains (38h_alp.js)
 const BORN=[[7602,.6],[7618,.75],[7633,.85],[7647,.95],[7662,1.05],[7675,1.15],[BL,1.5]];
 // ---- her way. The broom hovers (three slow waves), dips when the cat lands, rises in a slight spiral, draws back and down, and is gone in four pictures
 const CAT=7575,give=f=>{const a=f-CAT;return a>0?glide5(0,16,a)*(1-glide5(12,46,a)):0;},dip=f=>-.036*give(f)/* one soft give under the cat, no second swing */;
 const hover=f=>.017*Math.sin((f-A)*.071)+.011*Math.sin((f-A)*.043+1.7)+.006*Math.sin((f-A)*.117+.6);
 const still=f=>{const up=glide5(7578,7690,f),th=sstep(7590,7692,f)*2*PI,r=.13*Math.sin(PI*sstep(7590,7692,f)),back=glide5(7679,BL,f);
   return[r*Math.sin(th)+.008*Math.sin((f-A)*.031),.46+1.45*up+hover(f)*(1-back)+dip(f)-.24*back,r*(1-Math.cos(th))*.7+.22*back];};
 const PITCH=[[BL-1,60],[7712,63],[7735,59],[7800,62],[7830,62],[B,66],[B+30,64]],SPD=[[BL,0],[7706,.9],[7707,2.2],[7709,3.6],[7716,4.3],[7750,3.1],[7830,2.9],[B,3.2],[B+30,3.2]];
 let P=null;const path=()=>{if(P)return P;P=[];let p=still(BL);for(let f=BL;f<=B+30;f++){P.push(p);const a=rad(spline(PITCH,f+.5)[0]);p=V.add(p,V.mul([0,Math.sin(a),-Math.cos(a)],spline(SPD,f+.5)[0]));}return P;};
 // a soft bob upwards as each ring leaves her; a swinging weave up in the climb
 const bump=(f,b,w)=>{const t=(f-b)/w;return t>0?t*t*Math.exp(2-2*t):0;};
 const bob=f=>{let s=0;for(const[b,k]of BORN)if(b<BL)s+=.040*k*bump(f,b,7);return s*(1-sstep(7692,BL,f));};
 const weave=f=>5.2*Math.sin((f-7724)*.058)*sstep(7724,7752,f)*(1-sstep(7796,7836,f));
 const pos=f=>{if(f<=BL){const p=still(f);return[p[0],p[1]+bob(f),p[2]];}const q=path(),x=clamp(f-BL,0,q.length-1.001),i=Math.floor(x),t=x-i,p=V.mix(q[i],q[i+1],t);return[p[0]+weave(f),p[1],p[2]];};
 const nose=f=>f<=BL?12*glide5(7678,BL,f)-7*dip(f)/.11:mix(12,spline(PITCH,f)[0]*.93,sstep(BL,7710,f));
 // bank (degrees, + = right wing up) and heading: she sways while she hovers, rocks when the cat lands, leans into the spiral and the weave, shudders at the blast
 const bank=f=>{const a=f-CAT,b=f-BL,calm=1-sstep(BL-8,BL,f);
   return(1.6*Math.sin((f-A)*.058+.7)+.9*Math.sin((f-A)*.101))*calm+3.2*give(f)+5.5*Math.sin((f-7596)*.066)*sstep(7596,7620,f)*(1-sstep(7672,7696,f))
     +(b>0?5*Math.exp(-b/11)*Math.sin(b*.55):0)-(weave(f+4)-weave(f-4))*8;};
 const head=f=>(2.4*Math.sin((f-A)*.047+2)+1.2*Math.sin((f-A)*.089))*(1-sstep(BL-10,BL,f))+4*Math.sin((f-7590)*.061)*sstep(7590,7615,f)*(1-sstep(7670,7694,f))-(weave(f+2)-weave(f-2))*7;
 const her=f=>M.mul(M.tr(...pos(f)),M.mul(M.ry(rad(head(f))),M.mul(M.rx(rad(nose(f))),M.rz(rad(bank(f))))));
 // ---- the eye: held by someone who flies with her. Always behind her, a little to her right; the face is never seen
 // while she is on the ground: its own place [f, x, y, z] and the height it looks at over her broom
 // never from below: always over the broom, rising with her. On the ground [f, x right, y over the broom, z behind, height aimed at over the broom]
 const LOW=[[A,.56,.66,2.34,.46],[7545,.46,.64,2.27,.45],[7575,.46,.64,2.27,.46],[7640,.68,.60,2.14,.53],[7680,.78,.56,2.06,.55],[7698,.62,.46,2.20,.55],[BL,.60,.52,2.20,.57]];
 // after the blast, from her [f, x, y, z, aim x, y]: she pulls ahead a little, through the dust, then close behind and above; at the end the aim lifts to the cloud
 const AFTER=[[7709,.66,.55,3.0,0,.75],[7713,.62,.75,3.55,0,.45],[7721,.55,1.0,3.3,0,.15],[7729,.46,1.15,2.5,0,0],[7742,.56,1.2,2.75,0,.05],[7765,.85,1.35,2.5,0,-.15],[7790,.6,1.25,2.65,0,-.1],
   [7815,.4,.9,2.85,0,.25],[7840,.15,.65,2.9,0,.7],[B,0,.6,2.8,0,.82],[B+30,0,.6,2.8,0,.82]];
 const LENS=[[A,1.62],[7680,1.58],[7697,1.655],[7702,1.63],[7706,1.62],[7711,1.62],[7712,1.62],[7724,1.34],[7745,1.44],[7800,1.40],[B+30,1.34]];
 const look=d=>{const yaw=Math.atan2(d[0],-d[2]),pit=Math.asin(clamp(d[1],-1,1));return M.mul(M.ry(-yaw),M.rx(pit));};
 // each ring of wind pushes the eye back a little; it sinks with the held breath; while she hovers it drifts
 const push=f=>{let s=0;for(const[b,k]of BORN){if(b>=BL)continue;const t=(f-b-3)/9;if(t>0)s+=.085*k*t*t*Math.exp(2-2*t);}return s;};
 const cam=f=>{let p,tg;
   const soft=g=>{let a=[0,0,0],n=0;for(let i=0;i<=10;i++){const w=i*Math.exp(-i/3.2);a=V.add(a,V.mul(pos(g-i),w));n+=w;}return V.mul(a,1/n);};
   const low=g=>{const k=spline(LOW,g),h=soft(g);return{p:[h[0]+k[0],h[1]+k[1]+.4*dip(g-3),h[2]+k[2]+push(g)],tg:[h[0],h[1]+k[3],h[2]]};};
   if(f<=BL){const l=low(f);p=l.p;tg=l.tg;}
   else{const l=low(BL),h=pos(BL),first=[BL,l.p[0]-h[0],l.p[1]-h[1],l.p[2]-h[2],l.tg[0]-h[0],l.tg[1]-h[1]],k=spline([first,...AFTER],f),q=pos(f),late=weave(f)-weave(f-11);p=V.add(q,[k[0]-.45*late,k[1],k[2]]);tg=V.add(q,[k[3]-.25*late,k[4],0]);}
   const live=(1-.6*sstep(BL,7712,f))+.5*sstep(7725,7760,f);
   p=V.add(p,V.mul([.034*Math.sin((f-A)*.083)+.016*Math.sin((f-A)*.191+2),.024*Math.sin((f-A)*.067+1)+.011*Math.sin((f-A)*.157),.016*Math.sin((f-A)*.049+4)],live));
   // the hand that holds it is not a tripod: the aim wanders a little, and is buffeted in the dust
   const a=f-BL-1,rough=a>0?Math.exp(-a/16)*sstep(0,4,a):0;
   tg=V.add(tg,[.022*Math.sin((f-A)*.097+3)+.010*Math.sin((f-A)*.23)+.13*rough*Math.sin(a*.55),.014*Math.sin((f-A)*.077)+.007*Math.sin((f-A)*.19+1)+.11*rough*Math.sin(a*.71+2),0]);
   p[1]=max(p[1],ground(p[0],p[2])+.45,pos(f)[1]+.32);
   const roll=rad(.7*Math.sin((f-A)*.047)+1.3*rough*Math.sin(a*.7)-(weave(f-6+4)-weave(f-6-4))*5.5+2.2*Math.sin((f-7726)*.052)*sstep(7722,7750,f)*(1-sstep(7810,7850,f)));
   return mkCam(M.mul(look(V.norm(V.sub(tg,p))),M.rz(roll)),p,spline(LENS,f)[0],.05,60000);};
 // rings of wind: born at these pictures, each stronger; the last is the blast
 const ring=f=>{const r=[];for(let i=0;i<8;i++){const b=BORN[i];if(!b||f<b[0]){r.push([0,0]);continue;}const a=f-b[0],blast=b[0]===BL;
     r.push(blast?[.3+a*3.2*(1+1.2*sstep(30,90,a)),b[1]*(1-.55*sstep(40,150,a))*sstep(0,2,a)]:[.25+a*.19,b[1]*sstep(0,6,a)*sstep(70,44,a)*(f<BL?1:sstep(BL+8,BL,f))]);}return r;};
 // the light on her is the one she has beside the train
 let LG=null;const light=()=>LG||={uSun:ALP.dir(ISUN),uSunC:[3.3,3.0,2.6],uSky:D(150,196,226),uHor:D(170,200,206),uGnd:D(80,116,108)};
 // the cloud: its underside just over where she is at the end
 const magic=f=>sstep(7600,7685,f)*(1-sstep(BL,BL+10,f));
 const cloud={get y(){return pos(B)[1]+16;},get door(){const p=pos(B);return[p[0],p[2]-9];}};
 return{A,B,BL,CAT,SPOT,ground,pos,her,cam,dip,ring,light,cloud,magic};})();
SCENES.T={
 init(){const T=TAKEOFF;
  // the land: rings of points round SPOT, fine near, coarse far; per point how much of the low sun reaches it
  {const NA=288,radii=[0];for(let r=.3;r<30;r+=Math.max(.25,r*.034))radii.push(r);const NR=radii.length,a=new Float32Array(NR*NA*8),ix=[];
   for(let i=0;i<NR;i++)for(let j=0;j<NA;j++){const th=j/NA*2*PI,r=radii[i],x=r*Math.cos(th),z=r*Math.sin(th),y=T.ground(x,z),e=Math.max(.15,r*.012),n=V.norm([T.ground(x-e,z)-T.ground(x+e,z),2*e,T.ground(x,z-e)-T.ground(x,z+e)]);
     a.set([x,y,z,...n,1,1],(i*NA+j)*8);if(i<NR-1){const k=i*NA+j,k1=i*NA+(j+1)%NA;ix.push(k,k1,k+NA,k1,k1+NA,k+NA);}}
   this.land=new Mesh(a,[3,3,2],ix);}
  // what grows close by: 38i_glade.js; here only the drops of light in the grass
  {GLADE.init();const R=rng(7777),q=[-1,-1,1,-1,-1,1,1,1],ix=[0,1,2,2,1,3];
   const D=[];for(let k=0;k<700;k++){const r=.5+Math.pow(R(),.8)*7,a=R()*2*PI,x=r*Math.cos(a),z=r*Math.sin(a),pd=Math.abs(x-(.25*Math.sin(z*.19)+2.6*Math.sin(z*.047+1)-2.19));if(pd<.7)continue;D.push(x,T.ground(x,z)+.04+.17*R()*R(),z,R());}
   this.dew=new Mesh(q,[2],ix,D,[4]);}
  {const R=rng(7878),P=[],B=[],q=[-1,-1,1,-1,-1,1,1,1],ix=[0,1,2,2,1,3];
   for(let i=0;i<420;i++){const r=.35+Math.pow(R(),.8)*4.2,a=R()*6.283;P.push(r,a,R()*26+r*7,.25+R()*R()*1.6,R(),R(),R(),R(),PATHMAP.y(r*Math.cos(a),r*Math.sin(a)));}
   this.petals=new Mesh(q,[2],ix,P,[4,4,1]);
   for(let i=0;i<30;i++){const side=R()<.62?-1:1,z=-4-R()*22,x=side*(3.6+R()*4);B.push(x,T.ground(x,z)+1.0+R()*2.6,z,.06+R()*R()*.3,4+R()*6,.03+R()*.045,.02+R()*.10,0);}
   for(let i=0;i<14;i++){const a=R()*6.283,r=.7+R()*2.6,S=T.light(0).uSun;B.push(S[0]*26+Math.cos(a)*r,1.6+S[1]*26+Math.sin(a)*r*.7,S[2]*26,.05+R()*R()*.28,18+R()*7,.012+R()*.02,0,0);}
   this.beams=new Mesh(q,[2],ix,B,[4,4]);}
  {const R=rng(7979),I=[],q=[-1,-1,1,-1,-1,1,1,1];
   for(let i=0;i<22;i++){const side=i%2?1:-1;I.push(24,side*(2.6+R()*4),-2.4+R()*5,1.3+R()*1.9,0,7722+i*4.6+R()*3,.36+R()*.22,R());}
   for(let i=0;i<70;i++){const a=R()*6.283,r=.55+R()*1.8;I.push(5+R()*5,Math.cos(a)*r,Math.sin(a)*r*.8-.2,.07+R()*.12,1,7710+i*1.6+R()*4,.16+R()*.2,R());}
   for(const[f0,x,y,s]of[[7732,-3.2,.5,.34],[7736,-4.1,.9,.30],[7741,-2.7,-.2,.27],[7764,3.6,-.6,.36],[7771,4.6,.2,.30],[7786,-3.6,-1.1,.33]])I.push(17,x,y,s,2,f0,.21,R());
   this.pass=new Mesh(q,[2],[0,1,2,2,1,3],I,[4,4]);}
  this.passing=new Prog('tpass',FS_TPASS,VS_TPASS);
  {const R=rng(8080),K=[],q=[-1,-1,1,-1,-1,1,1,1],ix=[0,1,2,2,1,3];
   for(let i=0;i<8;i++)for(let k=0;k<90;k++)K.push(k/90*6.283+R()*.09,i,R(),R());this.sparks=new Mesh(q,[2],ix,K,[4]);}
  this.spark=new Prog('tspark',FS_TSPARK,VS_TSPARK);
  this.pet=new Prog('tpet',FS_TPET,VS_TPET);this.beam=new Prog('tbeam',FS_TBEAM,VS_TBEAM);
  this.drop=new Prog('tdew',FS_TDEW,VS_TDEW);
  this.ground=new Prog('tland',FS_TLAND(),VS_TLAND);
  if(typeof FARM!=='undefined'&&FARM.init)FARM.init();CROSS.init();ALP.init();this.pano={tex:SCENES.I.pano,range:[PI,-PI/2,PI/2]};},
 camAt:f=>TAKEOFF.cam(f),
 targets(){const r=this.rt;if(!r)this.rt=new RT(W,H,2,{depth:true,ms:4});else if(r.w!==W||r.h!==H)r.alloc(W,H);},
 item(f,cam,pc,t){const T=TAKEOFF,it=riderItem(715,cam,pc,t);
  const base=riderParams(715),P=g=>typeof TAKEACT!=='undefined'?TAKEACT.pose(g):{...base,lean:mix(.05,base.lean,sstep(7686,7712,g))+.012*Math.sin(g*.085),hpitch:mix(-.05,base.hpitch,sstep(7680,7710,g))};
  it.P=P(f);it.P0=P(f-.5);it.m=T.her(f);it.pm=T.her(f-.5);it.air=f;it.t=t;{const l=RLOOK.I(2208,it.q),w=sstep(7880,7990,f);u=sstep(7700,7770,f),k=l.key,q=[-.42,.72,.55,5.6];
   // standing upright she has the light of the open sky behind the eye on her back; as she lies down over the broom it becomes the one from above, as beside the train
   it.look={...it.look,...l,gaze:it.look.gaze,cat:it.look.cat,bow:V.mix([.52,.12,.11],l.bow,w),amb:V.mix([1.10,1.08,1.10],l.amb,w),key:[...V.norm(V.mix(q.slice(0,3),k.slice(0,3),u)),mix(q[3],k[3],u),...k.slice(4)]};}if(typeof TAKEACT!=='undefined'&&TAKEACT.item)TAKEACT.item(f,it);return it;},
 frame(f,t){this.targets();const P=POST,T=TAKEOFF,cam=T.cam(f),pc=T.cam(f-.45),L=T.light(f),ring=new Float32Array(T.ring(f).flat()),
   U={...camU(cam,pc,t),...L,...LIVESKY.shade('A',LIVESKY.n(),1,ALP.toTrain()),uFr:f,uHer:EYEBACK.by(T.pos(f),T.her(f),cam),uMagic:T.magic(f),uCloudY:T.cloud.y,uDoor:T.cloud.door,uRing:ring};
  // the land, the sky and the viaduct are the train scene's, in the train's axes
  const cc=CROSS.toTrain(cam,f),pp=CROSS.toTrain(pc,f-.45),B=ALP.base(f,f-.45,cc,pp);
  const close=GLADE.near(f);Object.assign(U,GLADE.U);if(typeof FARM!=='undefined')FARM.build(f,U);if(close)GLADE.shadow(f,U,()=>FARM.shade());
  this.rt.bind([0,0,0,1]);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.clear(gl.DEPTH_BUFFER_BIT);ALP.world.sky(cc,pp,t);
  ALP.world.land(B);this.ground.use({...U,uLow:1});ALP.P.net.draw();
  if(close)GLADE.draw(f,U);if(cam.pos[1]<30){this.drop.use(U);this.dew.draw();}
  if(close)PATHMAP.draw(f,U);this.pet.use(U);this.petals.draw();
  if(cam.pos[1]<60){gl.enable(gl.BLEND);gl.depthMask(false);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.blendFunc(gl.ONE,gl.ONE);this.spark.use(U);this.sparks.draw();gl.disable(gl.BLEND);gl.depthMask(true);}
  if(typeof FARM!=='undefined')FARM.draw(f,U);
  if(typeof CROSS!=='undefined')CROSS.draw(f,cam,pc,U);
  if(f>7710&&f<7850&&typeof CROSS==='undefined'){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);this.passing.use({...U,uDir:V.norm(V.sub(T.pos(f+3),T.pos(f-3)))});this.pass.draw();gl.disable(gl.BLEND);gl.depthMask(true);}
  if(typeof DUST!=='undefined'){DUST.draw(f,cam,pc,U);gl.disable(gl.BLEND);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);}
  gl.bindVertexArray(null);this.rt.resolve();
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,this.rt.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,P.env.fb);for(const i of[0,1]){gl.readBuffer(gl.COLOR_ATTACHMENT0+i);gl.drawBuffers(P.env.at.map((a,j)=>j===i?a:gl.NONE));gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);}gl.drawBuffers(P.env.at);
  ALP.air(f,f-.45,cc,pp,this.rt.tex[1],P.env);
  const it=this.item(f,cam,pc,t),RL={...L,uPano:this.pano.tex,uPanoR:this.pano.range,uL2:V.norm(M.dir(cam.w,[.45,.35,.82])),uL2C:[.55,.60,.66],uEnvI:.35};{const m=T.magic(f);RL.uGnd=V.mix(RL.uGnd,[2.2,1.35,.6],m*.8);}
  if(typeof CROSS!=='undefined')Object.assign(RL,CROSS.light(f,cam,RL));
  RL.uSM=renderShadow([it],M.pt(it.m,[0,.25,.25]),1.25,RL);P.fg.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);drawObjects([it],cam,pc,RL,t);AIR=null;
  if(close)PATHMAP.water(f,cam,pc,{...U,uDay:1});
  if(typeof DUST!=='undefined'&&DUST.front){DUST.front(f,cam,pc,U);gl.disable(gl.BLEND);gl.depthMask(true);}
  return{rt:composite(P.env,P.fg,{dot:1,tap:.9*sstep(7744,7774,f)*(1-sstep(7966,7998,f)),/* the smear of the rushing meadow fades out at both ends: blades and flowers near the eye leave no hard-edged pieces */k:mix(.8,1,sstep(7940,7998,f)),fuzz:2.6*(STRAWLIFE.on()?1/* the living straw is never drawn as bare single points: they glitter */:sstep(7940,7998,f)),seed:floor(f),n:32,...(typeof TLIGHT!=='undefined'?TLIGHT.opts(f,cam,pc,U):{})}),grade:{bloom:.05*mix(.24,1,sstep(7600,7740,f))/* the glow of the yellow petals turned the black cat beside them red */,th:1.1,vig:.20,con:.12,sat:1.08,...IGRADE}};}};
