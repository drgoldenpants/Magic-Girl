// ---------- the one flight only: the rocket that comes out of the deck of cloud (scene S, 38_above.js). Everything about it is invented. ----------
// 1 unit = 2 m. Body 52 units (104 m) tall: a core with four side boosters. Height of its foot over time: y0 + a t + b t^2; the smoke at a height is as old as the time since the foot was there.
// SHEET: height of the sheet of cloud it comes through (38q_high_sky.js cuts the furrow there); below it nothing of the rocket is drawn, for the sheets have no depth of their own.
// ---------- hot air behind engines: what lies behind it trembles ----------
// HAZE.draw(cam, A, B, rA, rB, k, f): a tapering tube of hot air from A (radius rA) to B (radius rB), strength k (part of the picture height). Draws into SCENES.S.rt what S.rt already holds, shifted
const HAZE={pr:null,
 draw(cam,A,B,rA,rB,k,f){if(k<=0)return;const S=SCENES.S;if(!this.pr)this.pr=new Prog('haze',G_NOISE+`in vec2 uv;uniform sampler2D uTex;uniform vec4 uA,uB;uniform float uK,uFr,uAsp;out vec4 oC;
void main(){vec2 sc=vec2(uAsp,1.),p=uv*sc,a=uA.xy*sc,b=uB.xy*sc,e=b-a;float h=clamp(dot(p-a,e)/max(dot(e,e),1e-6),0.,1.),r=mix(uA.w,uB.w,h),d=length(p-a-e*h)/max(r,1e-5);if(d>1.)discard;
 vec2 dir=normalize(e+1e-6),q=vec2(dot(p-a,dir),dot(p-a,vec2(-dir.y,dir.x)))/max(r,.004);
 vec2 o=vec2(n2(q*vec2(1.7,3.1)-vec2(uFr*.55,0.))-.5,n2(q*vec2(2.3,2.7)-vec2(uFr*.71,3.7))-.5)+.5*vec2(n2(q*7.-vec2(uFr*1.3,1.))-.5,n2(q*7.-vec2(uFr*1.1,9.))-.5);
 float w=(1.-d*d)*(1.-d*d)*smoothstep(0.,.08,h)*(1.-h*h);oC=vec4(texture(uTex,uv+o*uK*w/sc).rgb,1.);gl_FragDepth=clamp(mix(uA.z,uB.z,h),0.,.999999);}`);
  // ends on the screen: uv, depth a little in front of the axis, radius in picture heights
  const end=(P,r)=>{const m=cam.vp,q=[0,1,2,3].map(i=>m[i]*P[0]+m[4+i]*P[1]+m[8+i]*P[2]+m[12+i]);return q[3]<.2?null:[q[0]/q[3]*.5+.5,q[1]/q[3]*.5+.5,q[2]/q[3]*.5+.5,min(.35,r*cam.F*.5/q[3])];};
  const a=end(A,rA),b=end(B,rB);if(!a||!b)return;
  S.rt.resolve();S.rt.bind();gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(false);
  fsq(this.pr,{uTex:S.rt.tex[0],uA:a,uB:b,uK:k,uFr:f,uAsp:W/H});gl.drawBuffers(S.rt.at);}};
const ROCKET=(()=>{
 const F0=5214,Y0=-64,VA=.50,VB=.0072,HT=52,SHEET=52,yAt=t=>Y0+VA*t+VB*t*t,FIRE=[1,.25,.032],
  // it climbs straight up. The wide lens would still tip it over to the left by more than ten degrees: a very slight bend to the right from 100 units on takes that away, so that in the picture rocket, flame and smoke stand upright in one line. How far at a height, and how steep
  TY=100,TK=1500,TD=[1,0],off=y=>{const q=max(0,y-TY);return q*q/TK;},lean=y=>2*max(0,y-TY)/TK;
 // the body: rings [radius, height, material]; materials 0 white tank, 1 dark band, 2 engine bell, 3 red band, 4 bare metal
 const lathe=(v,I,cx,cz,rows,n)=>{for(let r=0;r<rows.length-1;r++){const[a,y0,m]=rows[r],[b,y1]=rows[r+1],l=Math.hypot(b-a,y1-y0)||1,ny=(a-b)/l,nr=(y1-y0)/l,o=v.length/9;
   for(let k=0;k<=n;k++){const t=k/n*TAU,c=cos(t),s=sin(t);v.push(cx+c*a,y0,cz+s*a,c*nr,ny,s*nr,t*max(a,b),y0,m,cx+c*b,y1,cz+s*b,c*nr,ny,s*nr,t*max(a,b),y1,m);}
   for(let k=0;k<n;k++){const p=o+k*2;I.push(p,p+1,p+3,p,p+3,p+2);}}};
 const box=(v,I,c,x,y,z,m)=>{for(const[n,a,b]of[[x,y,z],[y,z,x],[z,x,y]])for(const s of[-1,1]){const o=v.length/9,N=V.mul(V.norm(n),s);for(const[p,q]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const P=V.add(c,V.add(V.mul(n,s),V.add(V.mul(a,p),V.mul(b,q))));v.push(...P,...N,p*2,q*2,m);}I.push(o,o+1,o+2,o,o+2,o+3);}};
 const VSB=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aU;uniform mat4 uMVP,uM;out vec3 vW,vN,vU,vL;
void main(){vL=aP;vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM)*aN;vU=aU;gl_Position=uMVP*vec4(aP,1.);}`;
 // below the sheet, or within the hill it lifts, nothing of the body is seen; torn edge
 const CUT=`uniform float uHi;bool under(){return vW.y<uSh+uHi*.8+7.*(fbm2(vW.xz*.35+vW.y*.2+uFr*.02,3)-.5);}`;
 // how far away the body is, for the steam that stands before and behind it
 const FSD=G_NOISE+G_CAM+`uniform float uSh,uFr;in vec3 vW,vN,vU,vL;out vec4 oC;
${CUT}
void main(){if(under())discard;oC=vec4(length(vW-uEye));}`;
 // before it breaks through: the sheet is lifted to a soft hill and lit from below. It has the colours of the sheet behind it (uB), only its slopes and the light within are new
 const FSH=G_NOISE+G_CAM+`in vec2 uv;uniform sampler2D uB;uniform sampler3D uNoise;uniform vec3 uCol,uSun,uSunC;uniform float uSh,uHi,uLt,uFr;out vec4 oC;
float hh(vec2 q){float n=textureLod(uNoise,vec3(q*.0062+.2,uFr*.0006),3.).b-.5,m=textureLod(uNoise,vec3(q*.0125+.6,uFr*.0009+.4),2.6).b-.5,l=length(q*vec2(1.,.86))*(1.+.9*n);return uHi*exp(-l*l/620.)*(1.+1.9*m);}   // broad round billows only: fine ones would stand as gravel on the soft sheet
void main(){vec3 d=camRay(uv);if(d.y>-.02)discard;float t=(uEye.y-uSh-uHi*1.6)/-d.y,e=(uEye.y-uSh)/-d.y,h=(e-t)/14.;vec3 p=uEye+d*t;bool hit=false;
 for(int i=0;i<15;i++){p=uEye+d*t;if(p.y-uSh<hh(p.xz-uCol.xz)){hit=true;break;}t+=h;}
 vec2 q=p.xz-uCol.xz;float l=length(q);if(l>70.)discard;float y=hh(q);vec2 g=vec2(hh(q+vec2(3.,0.))-y,hh(q+vec2(0.,3.))-y)/3.;
 float s=dot(-g,normalize(uSun.xz)),k=smoothstep(66.,30.,l);vec3 c=texture(uB,uv).rgb;c*=1.+k*clamp(s*1.15,-.42,.55);
 // the light comes through where the cloud is thin: warm, uneven, no disc
 float w=textureLod(uNoise,vec3(q*.016,uFr*.0015),2.5).b;c+=vec3(.50,.15,.155)*uLt*k*exp(-l*l/330.)*(.45+1.1*w);
 oC=vec4(c,1.);}`;
 const FSB=G_NOISE+G_CAM+`uniform vec3 uSun,uSunC,uSky,uHor,uGnd,uFire;uniform float uBurn,uFr,uUp;in vec3 vW,vN,vU,vL;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
uniform mat4 uM;
float bx(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float cov(float d,float px){return smoothstep(px*.75,-px*.75,d);}
${PLANE.GLY}
uniform float uSh;
${CUT}
void main(){if(under())discard;vec3 n=normalize(vN),v=normalize(uEye-vW),ln=n*mat3(uM);float m=floor(vU.z+.5),h=vL.y,px=length(fwidth(vU.xy))*.75+1e-4,r0=length(vL.xz),an=atan(vL.z,vL.x);bool core=r0<2.75;
 vec3 al=vec3(.60,.60,.615);float ro=.30,mt=0.,ao=1.;const vec3 INK=vec3(.030,.034,.045),RED=vec3(.50,.030,.022),GOLD=vec3(.66,.36,.08);
 if(m==1.){al=INK;ro=.4;}else if(m==2.){al=vec3(.20,.17,.155);mt=1.;ro=.35;}else if(m==3.)al=RED;else if(m==4.){al=vec3(.42,.43,.46);mt=1.;ro=.3;}
 else if(m==5.){// ribs of sheet metal between the tanks
  float k=fract(vU.x*3.4)-.5,w=clamp(px*3.4,0.,1.);al=mix(vec3(.60,.61,.63),vec3(.30,.31,.34),mix(smoothstep(.12,.34,abs(k)),.5,w));n=normalize(n+mat3(uM)*vec3(-sin(an),0.,cos(an))*k*.9*(1.-w));ro=.4;}
 else if(m==6.){// the quarters by which one sees it turn
  al=mix(INK,al,step(.5,fract(an/3.14159+step(h,(core?43.6:22.2))*.5)));}
 // panels: plates, joints, rivets; all fades out where it would be finer than a point
 if(m<4.&&m!=2.||m==6.){vec2 q=vec2(vU.x/1.18,vU.y/2.1);q.x+=.5*mod(floor(q.y),2.);vec2 id=floor(q),e=(.5-abs(fract(q)-.5))*vec2(1.18,2.1);float pl=n2(id*7.3+m*3.);al*=.92+.13*pl;ro+=.12*(pl-.5);
  float jo=max(cov(e.x-.010,px),cov(e.y-.016,px));al*=1.-.55*jo*min(1.,.03/px+.12);float g=min(e.x,e.y);al*=1.-.35*step(.03,g)*step(g,.10)*cov(length((fract(vec2(vU.x,h)*6.)-.5)/6.)-.018,px)*smoothstep(.05,.02,px);}
 if(m==0.&&core){// its name up along the body on two sides, an emblem of its own on the nose: a lighthouse beam over waves
  float a2=(fract(an/3.14159+.78)-.5)*3.14159*r0;vec2 g=vec2(h-31.9,a2+.75)/2.6;if(g.x>0.&&g.x<3.3&&g.y>0.&&g.y<.5){float ci=floor(g.x/.55);int c=int(ci);al=mix(al,INK,cov(glyph(c==0?6:c==1?4:c==2?5:c==3?1:c==4?7:9,vec2(fract(g.x/.55)*.55,g.y))*2.6-.115,px));}
  vec2 q=vec2(a2,h-45.6);if(h>43.9){float d=length(q);al=mix(al,vec3(.02,.13,.20),cov(d-.98,px));al=mix(al,GOLD*1.3,cov(max(d-.86,abs(q.x-.1)-.10-.42*max(q.y+.3,0.)),px)*step(-.3,q.y));for(int i=0;i<2;i++){float w=abs(q.y+.42+.24*float(i)-.07*sin(q.x*5.+float(i)*1.4))-.055;al=mix(al,vec3(.85),cov(max(w,d-.86),px));}}}
 // the cold tanks: a crust of frost between two edges, patches where it has slid off, long tears of melt; further down clean paint
 float lo=core?18.4:13.1,hi=core?26.8:20.8,b1=core?38.2:2.2,b2=core?41.5:11.6,wy=.9*(fbm2(vec2(vU.x*1.7,3.),3)-.5)*2.;
 float tk=(m==0.||m==1.&&core&&h<27.)?smoothstep(lo-.4,lo+.5,h+wy)*smoothstep(hi+.2,hi-.3,h-wy*.2)+.45*smoothstep(b1,b1+.8,h+wy)*smoothstep(b2+1.,b2-2.,h):0.;
 float fz=fbm2(vec2(vU.x*1.1,h*.16)+3.,4),fy=fbm2(vec2(vU.x*4.3,h*1.1),3),cold=clamp(tk*smoothstep(.30,.50,fz+.30*(fy-.5)+.10),0.,1.);
 al=mix(al,vec3(.90,.97,1.06)*(.86+.28*fy),cold*.95);ro=mix(ro,.85,cold);n=normalize(n+cold*.45*(vec3(fy,n2(vU.xy*7.),n2(vU.yx*6.))-.5)*smoothstep(.25,.03,px));
 // melt water and dust in streaks downwards, soot towards the engines
 {float s1=fbm2(vec2(vU.x*4.5,h*.13+9.),4),s2=fbm2(vec2(vU.x*13.,h*.3),3);al*=1.-.24*(1.-cold)*(1.-mt)*smoothstep(.42,.74,s1*.65+s2*.35);}
 float so=smoothstep(9.,0.,h+5.*(fbm2(vec2(vU.x*1.5,h*.35),3)-.5));al*=1.-.66*so*(1.-mt);
 // narrow gaps are dark: the core between its boosters, their inner sides, the places below every step
 if(h<26.5&&m!=2.){float f=smoothstep(26.5,22.,h);if(core)ao*=1.-.62*f*smoothstep(-.1,.9,cos((an-.7854)*4.));else ao*=1.-.62*f*smoothstep(-.1,.9,-dot(ln.xz,normalize(vL.xz)));}
 if(core)ao*=1.-.35*smoothstep(1.4,0.,30.4-h)*step(h,30.4);
 // light: the sun, the sky round it brighter than the sky behind us, the clouds below; varnish that mirrors them
 float nl=max(dot(n,uSun),0.),up=n.y*.5+.5,to=.5+.5*dot(normalize(n.xz+1e-4),normalize(uSun.xz));
 vec3 amb=mix(mix(uGnd,uHor,smoothstep(0.,.5,up)),uSky,smoothstep(.45,1.,up));amb=mix(uSky*.62+uGnd*.22,amb*1.15,.15+.85*to*to);vec3 c=al*(1.-mt)*(uSunC*nl*.95+amb*mix(.27,.58,smoothstep(4.,34.,h)))*ao;/* we see its shaded side: darker than the lit cloud behind it, most of all below */
 vec3 rd=reflect(-v,n);float fr=mix(.05,1.,pow(1.-max(dot(n,v),0.),4.)*(1.-ro)),sd=max(dot(rd,uSun),0.);vec3 ev=mix(mix(uGnd*.8,uHor,smoothstep(-.25,.04,rd.y)),uSky,smoothstep(.05,.6,rd.y))*mix(.75,1.1,.5+.5*dot(rd,uSun))+uSunC*(pow(sd,8.)*.20+pow(sd,mix(300.,20.,ro))*1.6);
 c+=ev*mix(vec3(fr),al*(.75+.25*fr),mt)*ao;
 // the fire below: strong on everything that looks down, creeping up along the body, and thrown back by the smoke
 c+=(al+.04)*uFire*uBurn*(1.9*max(-n.y,0.)*exp(-max(h,0.)/9.)+.95*exp(-max(h,0.)/6.5)+.26*exp(-max(h,0.)/26.));
 if(m==2.){c+=vec3(1.1,.30,.05)*uBurn*smoothstep(.9,-1.,h);if(!gl_FrontFacing)c=vec3(9.,5.2,2.4)*uBurn+.02;}
 // flashing lamps round the upper band and on the boosters: red, and a white one that flashes twice
 {float r=r0,t=fract(uFr/40.);float lr=smoothstep(.20,.06,length(vec2((fract(an/1.5708+.5)-.5)*r*1.5708,h-31.6))),lw=smoothstep(.18,.05,length(vec2((fract(an/1.5708)-.5)*r*1.5708,h-13.4)))*step(3.,r);
  c+=vec3(9.,.5,.2)*lr*(.15+smoothstep(0.,.05,t)*smoothstep(.30,.12,t))+vec3(8.,8.5,9.)*lw*(.08+step(abs(t-.55),.035)+step(abs(t-.68),.035));}
 float D=length(vW-uEye);c=mix(c,uHor*.9,1.-exp(-D*.00030));
 oC=vec4(c,1.);oV=vec4(velOf(vW,vec3(0.,-uUp*.36,0.)),D,1.);}`;
 // smoke, ring, flame: one march at half size. uRk: y0, a, b, time; uFoot: height of the foot now
 const GAGE=`uniform vec4 uRk;uniform vec3 uCol;uniform float uFoot,uBurn,uFr,uStar,uSh;uniform vec4 uSw;uniform vec4 uTilt;
vec2 axOf(float y){float q=max(0.,y-uTilt.z);return uCol.xz+uTilt.xy*q*q/uTilt.w;}
float tOf(float y){return(-uRk.y+sqrt(max(uRk.y*uRk.y+4.*uRk.z*(y-uRk.x),0.)))/(2.*uRk.z);}`;
 const FSM=G_NOISE+G_CAM+GAGE+`in vec2 uv;uniform sampler3D uNoise;uniform sampler2D uDk;uniform vec3 uSun,uSunC,uSky,uHor,uGnd,uFire;uniform float uBound,uWm;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
const vec2 WIND=vec2(.085,.020);
float ns(vec3 p,float l){return textureLod(uNoise,p,l).b;}
// x density, y how deep inside the column (0 edge, 1 axis)
vec2 dens(vec3 p,float lod){float s=uFoot-p.y,a=0.,k=0.,R=1.;if(s>0.){float age=max(uRk.w-tOf(p.y),0.),sl=2.*max(0.,p.y-uTilt.z)/uTilt.w;
 vec2 c=axOf(p.y)+WIND*age*(1.+.45*sin(p.y*.021+1.)+.004*max(p.y,0.)),r=p.xz-c;float al=dot(r,uTilt.xy);r-=uTilt.xy*al*(1.-1./sqrt(1.+sl*sl));k=length(r);R=2.6+11.5*(1.-exp(-age/26.))+.045*age;
 vec3 q=p-vec3(c.x,uFr*.045,c.y);
 if(k<R*1.9){float w=ns(q*vec3(.0125,.0105,.0125),lod),w2=ns(q.zxy*.036+.31,lod+.7),w3=lod<1.6?ns(q.yzx*.108+.63,lod+1.):.5;
  float ya=mix(.40,1.,smoothstep(12.,80.,age)),d=R*(1.+.12*(1.-ya))-k+(w-.47)*R*1.75*ya+(w2-.48)*R*.95+(w3-.5)*R*.36;/* the young smoke right under the flame holds together, only with age it tears: else a narrow neck stands between the two */a=clamp(d*.30,0.,1.)*smoothstep(18.,56.,s)*exp(-age*.0021)*smoothstep(-7.,5.,p.y-uSh+14.*(w2-.5));}}
 // steam that wells up round the place where it comes through the sheet, spreads flat over it and thins out
 if(uSw.x>0.){vec3 z=(p-vec3(uCol.x,uSh-1.5,uCol.z))*vec3(1.,1.9,1.);float l=length(z),B=uSw.y;if(l<B*1.8){float w=ns(p*.027+vec3(0.,-uFr*.0013,0.),lod),w2=ns(p.yzx*.075+.2,lod+.7),b=clamp((B-l+(w-.47)*B*1.05+(w2-.48)*B*.75)*.20,0.,1.)*uSw.x*smoothstep(-6.,1.,p.y-uSh+9.*(w2-.5))*mix(.18,1.,smoothstep(5.5,12.,length(p.xz-uCol.xz)+3.*(w-.5)));/* the body pushes it aside */if(b>a){a=b;k=l;R=B*1.1;}}}
 // rags of the sheet that hang on its sides, are carried up a way, stay behind and slide off
 if(uSw.w>0.&&p.y<uSh+uSw.z+4.){vec2 e=p.xz-uCol.xz;float l=length(e),h=clamp((p.y-uSh)/max(uSw.z,1.),0.,1.2);if(l<17.){float w=ns(vec3(e.x*.085,(p.y-uFoot*.62)*.030,e.y*.085)+.17,lod*.6),w2=ns(vec3(e.x*.19,(p.y-uFoot*.62)*.075,e.y*.19)+.5,lod*.6),rb=p.y-uFoot<27.?5.2:2.5;
  float b=clamp((rb+mix(8.,3.4,min(h,1.))*(w*4.6+w2*2.4-3.35)-l)*.85,0.,1.)*uSw.w*smoothstep(1.15,.6,h+1.3*(w-.5));if(b>a){a=b;k=l;R=rb+7.;}}}
 return vec2(a,clamp(1.-k/R,0.,1.));}
// read exactly: smoothed, the 0 of the sky and the far deck would mix to a false near distance along the horizon and cut a seam into the smoke
float dkAt(vec2 q){ivec2 z=textureSize(uDk,0);return texelFetch(uDk,clamp(ivec2(q*vec2(z)),ivec2(0),z-1),0).x;}
void main(){vec3 ro=uEye,d=camRay(uv);float dk=dkAt(uv),t1=dk>0.?dk:30000.,t0=0.;
 float A=max(dot(d.xz,d.xz),1e-7);vec2 o=ro.xz-uCol.xz;float B=dot(o,d.xz),Cc=dot(o,o)-uBound*uBound,q=B*B-A*Cc;
 vec3 C=vec3(0.);float T=1.,Dn=0.,Dw=0.;
 // the flame: the ray passes the axis at one place, there its light is worked out as a whole
 float tc=-B/A;vec3 fl=vec3(0.);vec2 fx=axOf(uFoot);float sl=2.*max(0.,uFoot-uTilt.z)/uTilt.w;vec3 F=vec3(fx.x,uFoot,fx.y),ax=-normalize(vec3(uTilt.x*sl,1.,uTilt.y*sl)),w0=ro-F;
 float bb=dot(d,ax),dd=dot(d,w0),ee=dot(ax,w0),den=max(1.-bb*bb,1e-4),sv=(ee-bb*dd)/den;tc=(bb*ee-dd)/den;float fa=0.;
 if(tc>0.&&tc<t1&&sv>-1.2&&sv<150.&&uBurn>0.){vec3 kv=ro+d*tc-F-ax*sv;float k=length(kv),s=max(sv,0.),L=40.;
  float tw=ns(vec3(kv.xz*.05,s*.022+uFr*.021),0.)-.48,tw2=ns(vec3(kv.xz*.13,s*.05+uFr*.05),0.)-.48;
  float R=4.3+.060*s+s*.055*(tw*2.6+tw2*1.4),x=k/max(R,.5),body=pow(max(1.-x*x,0.),.9),al=exp(-s/L*2.2)*smoothstep(95.,20.,s)*smoothstep(-1.2,.4,sv);
  float ph=.92*sqrt(s*1.25+.4)-.45+.10*tw2,cl=fract(ph)*2.-1.,cw=pow(max(1.-abs(cl),0.),.8)*.66,dia=(smoothstep(cw+.22,cw*.2-.05,x*1.15)*smoothstep(1.,.2,abs(cl))*.62+smoothstep(.20,.0,abs(x*1.15-cw))*.13)*exp(-s/24.)*smoothstep(.1,.9,s),core=pow(max(1.-x*1.25,0.),1.2)*exp(-s/17.);
  al=exp(-s/L*1.35)*smoothstep(-1.2,.4,sv)*smoothstep(95.,30.,s);fa=clamp(body*1.4,0.,1.)*al*uBurn;
  fl=(mix(vec3(1.25,.30,.022),vec3(.95,.17,.018),smoothstep(4.,45.,s))*body*1.7*al+vec3(1.6,.80,.18)*core*1.9+vec3(1.,.86,.62)*dia*7.)*uBurn;
  fl+=uFire*exp(-k/(3.5+.05*s))*exp(-s/24.)*.38*smoothstep(-1.2,2.,sv)*uBurn;}
 {float yf=F.y+ax.y*max(sv,0.),vis=smoothstep(-5.,4.,yf-uSh+10.*(ns(vec3(ro+d*tc)*.05,0.)-.48));fl*=vis;fa*=vis;}
 bool done=false;
 if(q>0.&&tc>-1e6){q=sqrt(q);t0=max(0.,(-B-q)/A);t1=min(t1,(-B+q)/A);float ya=uSh-9.,yb=max(uFoot,uSh+max(uSw.x>0.?uSw.y:-8.,uSw.w>0.?uSw.z+4.:-8.));if(abs(d.y)>1e-5){float a=(ya-ro.y)/d.y,b=(yb-ro.y)/d.y;t0=max(t0,min(a,b));t1=min(t1,max(a,b));}
  if(t1>t0){float h=max((t1-t0)/104.,.9),j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))+uT*7.31)),t=t0+j*h;
   for(int i=0;i<118&&t<t1&&T>.012;i++,t+=h){if(!done&&t>tc){C+=T*fl;Dn+=T*tc*min(dot(fl,vec3(.3)),1.);Dw+=T*min(dot(fl,vec3(.3)),1.);T*=1.-fa;done=true;}
    vec3 p=ro+d*t;float lod=clamp(log2(t*.004),0.,3.);vec2 a=dens(p,lod);if(a.x<.004)continue;
    float s1=dens(p+uSun*4.,lod+.5).x,s2=dens(p+uSun*11.,lod+1.).x,s3=dens(p+uSun*24.,lod+1.6).x,lit=exp(-(s1*1.5+s2*1.9+s3*1.6)),s=uFoot-p.y;
    float mu=max(dot(d,uSun),0.),up=clamp(.5+.5*(dens(p-vec3(0.,5.,0.),lod+1.).x-dens(p+vec3(0.,5.,0.),lod+1.).x),0.,1.);
    vec3 c=mix(vec3(.20,.105,.27),vec3(.30,.25,.50),up)*(.55+.45*dot(uHor,vec3(.6)))+uSunC*lit*(.30+.30*pow(mu,6.)*(1.-a.x*.6));
    // lit from inside by the fire near the top, and from the flame outside it
    float gl=s>0.?exp(-s/26.):0.;c*=1.-.72*gl*uBurn;c*=mix(1.,.62+.38*lit,smoothstep(.1,.8,uSw.x)*(1.-gl));c+=vec3(1.,.33,.055)*uBurn*gl*(.55+1.5*a.y*a.y)*(1.15-.55*a.x*(1.-a.y));
    vec3 fp=F+ax*10.-p;c+=uFire*uBurn*(1.2+.5*step(.001,uSw.x)*a.y)/(1.+dot(fp,fp)/420.);c*=mix(vec3(1.),vec3(1.14,.94,.98),uWm);   // steam of the sheet has its tone
    float e=1.-exp(-a.x*h*.30);c=mix(c,uHor*.95,1.-exp(-t*.00021));C+=T*e*c;Dn+=T*e*t;Dw+=T*e;T*=1.-e;}}}
 if(!done&&(dk<=0.||tc<dk)){C+=T*fl;float w=T*min(dot(fl,vec3(.3)),1.);Dn+=w*tc;Dw+=w;T*=1.-fa;}
 // high above it is a bright star with a soft glow
 if(uStar>0.&&dk<=0.){float an=acos(clamp(dot(d,normalize(F-ro)),-1.,1.));C+=T*uStar*(vec3(1.,.90,.72)*9.*exp(-an*an/.00005)+vec3(1.,.50,.18)*(.55*exp(-an/.018)+.16*exp(-an/.08)));}
 float D=Dw>.001?Dn/Dw:20000.;if(dk>0.)D=min(D,dk);   // the glow lies on the deck, never behind it
 oC=vec4(C,1.-T);vec3 wp=ro+d*D;oV=vec4(velOf(wp,vec3(0.)),D,Dw>.001?1.:0.);}`;
 const FSP=G_CAM+`in vec2 uv;uniform sampler2D uC,uV,uDk;uniform float uSh;uniform vec3 uCol;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){
 // of the four half-size points only those on the same side of the body's edge: steam behind it does not run over its rim
 ivec2 hz=textureSize(uC,0),fz=textureSize(uDk,0),me=ivec2(gl_FragCoord.xy);float b0=texelFetch(uDk,me,0).x;vec2 e0=uv*vec2(hz)-.5;ivec2 i0=ivec2(floor(e0));vec2 f0=fract(e0);vec4 c=vec4(0.),v=vec4(0.);float ws=0.,bn=b0;for(int i=0;i<4;i++)bn=max(bn,texelFetch(uDk,clamp(me+ivec2((i&1)*4-2,(i>>1)*4-2),ivec2(0),fz-1),0).x);
 for(int i=0;i<4;i++){ivec2 o=ivec2(i&1,i>>1),q=clamp(i0+o,ivec2(0),hz-1);float b=texelFetch(uDk,clamp(ivec2((vec2(q)+.5)/vec2(hz)*vec2(fz)),ivec2(0),fz-1),0).x,w=(o.x==1?f0.x:1.-f0.x)*(o.y==1?f0.y:1.-f0.y)*((b>0.)==(b0>0.)?1.:.002)+1e-6;c+=w*texelFetch(uC,q,0);v+=w*texelFetch(uV,q,0);ws+=w;}c/=ws;v/=ws;
 if(c.a<.002&&dot(c.rgb,vec3(1.))<.002)discard;vec3 d=camRay(uv);oC=c;oV=vec4(v.xy,v.z,1.)*c.a;float z=v.z-3.-.12*v.z*(1.-c.a);if(d.y<-.02){vec2 e=uCol.xz-uEye.xz,k=normalize(d.xz);z=min(z,(uSh+(bn>0.?mix(3.,18.,smoothstep(2.6,4.6,abs(e.x*k.y-e.y*k.x))):18.)-uEye.y)/d.y);}/* the sheet, whose relief has a depth here, must not cut into the steam that stands on it; at the rocket itself the steam behind it stays behind, but only where something of it is seen: under its foot the sheet cut a pale strip into the steam */if(b0>0.)z=min(z,b0-1.5);/* on the body lies only what the march found before it */vec4 q=uVP*vec4(uEye+d*max(z,.5),1.);gl_FragDepth=clamp(q.z/q.w*.5+.5,0.,.999999);}`;
 // flakes of ice that break off the tanks and sparks that fly out of the fire: small turning plates
 const VSI=`#version 300 es
layout(location=0)in vec2 aQ;layout(location=1)in vec4 aS;layout(location=2)in vec4 aR;uniform mat4 uVP;uniform vec3 uCol,uEye;uniform float uTm,uF,uPx,uSh;uniform vec4 uRk;out vec2 vQ;out vec4 vK;out vec3 vW;out float vVy;
// aS: angle, birth, height on the body (ice) or -1 (spark), size; aR: outward speed, turn, life, light
void main(){bool ice=aS.z>=0.,fog=aS.z>99.;float hs=fog?aS.z-100.:max(aS.z,0.);float life=aR.z,t=mod(uTm-aS.y,life),b=uTm-t;vec3 p=vec3(0.);float y0=uRk.x+uRk.y*b+uRk.z*b*b,on=step(4.,b)*step(y0+hs,135.)*step(uSh,y0+hs),vy=uRk.y+2.*uRk.z*b;
 float dr=ice?(1.-exp(-t*.030))/.030:(1.-exp(-t*.055))/.055;vec2 a=vec2(cos(aS.x),sin(aS.x));
 float r=(ice?2.5:3.)+aR.x*dr,y=fog?y0+hs+vy*(1.-exp(-t*.16))/.16-.25*t:ice?y0+hs+vy*(1.-exp(-t*.05))/.05-.018*t*t/(1.+t*.02):y0-6.-dr*(.5+aR.y*.12)-.004*t*t;p=vec3(uCol.x+a.x*r,y,uCol.z+a.y*r);
 if(fog){r=(hs<22.?5.0:2.5)+aR.x*t;p.xz=uCol.xz+a*r;}float D=distance(p,uEye),s=fog?aS.w*(.55+.13*t)*smoothstep(0.,2.,t)*on:max(aS.w,.55*D*uPx)*on*smoothstep(0.,3.,t)*(ice?1.:1.-t/life);vec3 f=normalize(uEye-p),X=normalize(cross(vec3(0.,1.,0.),f)),Y=cross(f,X);float w=aR.y*t*.35+aS.x*7.,cw=cos(w),sw=sin(w);vec2 q=mat2(cw,sw,-sw,cw)*aQ*vec2(1.,ice?.35+.65*abs(cos(w*1.7)):1.);
 p+=(X*q.x+Y*q.y)*s;vK=vec4(fog?2.:ice?1.:0.,fog?smoothstep(0.,2.5,t)*pow(1.-t/life,1.4):min(1.,aS.w/(.55*D*uPx+1e-5)),aR.w*(ice?.35+.65*abs(sin(w*1.3)):1.-t/life),s);vQ=aQ;vW=p;gl_Position=uVP*vec4(p,1.);if(on<.5)gl_Position=vec4(0.,0.,-9.,1.);}`;
 const FSI=G_NOISE+G_CAM+`uniform vec3 uSunC,uSky,uFire,uHor2,uSunD;uniform float uBurn,uFoot;in vec2 vQ;in vec4 vK;in vec3 vW;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float r=length(vQ),a=vK.y;if(vK.x>1.5){float w=fbm2(vQ*1.5+vK.w*13.+vK.z*40.,3);a*=smoothstep(1.,.15,r+.9*(w-.45))*.34;if(a<.003)discard;vec3 c=uSky*.42+uHor2*.42+uSunC*(.16+.30*pow(max(dot(normalize(vW-uEye),uSunD),0.),3.))+uFire*uBurn*.5*exp(-abs(vW.y-uFoot)/14.);oC=vec4(c*a,a);oV=vec4(velOf(vW,vec3(0.)),length(vW-uEye),1.)*a;return;}
 if(vK.x>.5){a*=smoothstep(1.,.8,r+.25*sin(atan(vQ.y,vQ.x)*3.+vK.w*90.));vec3 c=uSunC*.75*vK.z+uSky*.6+uFire*uBurn*1.6*exp(-abs(vW.y-uFoot)/16.);oC=vec4(c*a,a);}
 else{a*=smoothstep(1.,.2,r);oC=vec4(vec3(1.,.55,.18)*9.*a*vK.z,a*.2);}float D=length(vW-uEye);oV=vec4(velOf(vW,vec3(0.)),D,1.)*min(a,1.);}`;
 const R={F0,HT,
  at(f){const t=f-F0;const y=yAt(t);return t<0?null:{t,y,x:off(y),s:lean(y),up:VA+2*VB*t,burn:sstep(0,6,t)};},
  init(){if(this.pb)return;this.pb=new Prog('rkbody',FSB,VSB);this.pm=new Prog('rksmoke',FSM);this.pp=new Prog('rkput',FSP);this.pd=new Prog('rkdist',FSD,VSB);this.ph=new Prog('rkhill',FSH);this.pi=new Prog('rkice',FSI,VSI);
   const v=[],I=[];
   lathe(v,I,0,0,[[2.02,1.2,1],[2.30,2.2,0],[2.30,14.6,5],[2.30,17,3],[2.30,17.5,0],[2.30,27,1],[2.30,28.0,5],[2.30,30.4,4],[2.34,30.5,4],[2.34,30.9,0],[2.20,31.2,0],[2.20,41,3],[2.20,41.5,5],[2.62,42.8,6],[2.62,44.4,0],[2.62,46.2,0],[2.42,48.2,0],[1.95,49.9,0],[1.25,51.2,0],[.55,51.85,1],[0,52,1]],44);
   for(let k=0;k<4;k++){const a=(k+.5)*TAU/4,x=cos(a),z=sin(a),X=x*3.72,Z=z*3.72;
    lathe(v,I,X,Z,[[1.12,1.0,1],[1.36,1.9,0],[1.36,11.4,5],[1.36,12.9,0],[1.36,21,3],[1.36,21.35,6],[1.36,22.2,6],[1.24,22.9,0],[.86,24.7,0],[.42,26.0,1],[0,26.6,1]],26);
    lathe(v,I,X,Z,[[1.02,-1.0,2],[.86,-.3,2],[.50,1.1,2]],20);
    for(const h of[3.2,20])box(v,I,[x*2.35,h,z*2.35],[x*.45,0,z*.45],[0,.22,0],[-z*.30,0,x*.30],4);
    // a fin at the foot of each booster and a pipe along the core between them
    box(v,I,[x*5.55,2.9,z*5.55],[x*.62,-.35,z*.62],[0,1.15,0],[-z*.07,0,x*.07],1);
    const b=k*TAU/4,c=cos(b),s=sin(b);box(v,I,[c*2.36,16,s*2.36],[c*.12,0,s*.12],[0,13.2,0],[-s*.16,0,c*.16],k%2?1:4);
    // small lattice wings at the band above
    for(let i=-2;i<=2;i++){box(v,I,[c*3.05-s*i*.30,29.3,s*3.05+c*i*.30],[c*.75,0,s*.75],[0,.26,0],[-s*.03,0,c*.03],4);box(v,I,[c*(3.05+i*.33),29.3,s*(3.05+i*.33)],[c*.03,0,s*.03],[0,.26,0],[-s*.62,0,c*.62],4);}}
   for(let k=0;k<7;k++){const a=k*TAU/6,r=k<6?1.32:0;lathe(v,I,cos(a)*r,sin(a)*r,[[.60,-.9,2],[.50,-.2,2],[.28,1.2,2]],16);}
   this.body=new Mesh(v,[3,3,3],I);
   const Q=rng(8123),s=[];for(let i=0;i<260;i++){const life=60+60*Q();s.push(Q()*TAU,Q()*life,3+44*Q(),.05+.38*Q()*Q()*Q()+.03*Q(),.015+.07*Q(),.4+1.6*Q(),life,.5+.5*Q());}
   for(let i=0;i<150;i++){const life=26+40*Q();s.push(Q()*TAU,Q()*life,-1,.05+.06*Q(),.25+.5*Q(),2*Q(),life,.4+.6*Q());}
   for(let i=0;i<150;i++){const life=12+16*Q(),up=Q()<.4,h=up?18.5+8*Q():13+7.6*Q(),k=Math.floor(Q()*4);s.push(up?Q()*TAU:(k+.5)*TAU/4+(Q()-.5)*.5,Q()*life,100+h,.55+.7*Q(),.01+.05*Q(),Q(),life,Q());}
   this.bits=new Mesh([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1],[2],null,s,[4,4]);},
  u(f){const q=this.at(f),c=ABOVE.column(),g=.93+.045*noise1(f*.21)+.025*noise1(f*.47+9);return{uRk:[Y0,VA,VB,q.t],uCol:c,uFoot:q.y,uTilt:[TD[0],TD[1],TY,TK],uSh:SHEET,/* steam: strength, size; rags on its sides: how high, strength */uSw:[sstep(70,86,q.t)*(1-sstep(125,190,q.t)),9+13*sstep(70,96,q.t)+.10*max(0,q.t-80),3+27*sstep(71,92,q.t),sstep(70,77,q.t)*(1-sstep(88,112,q.t))],
   uHi:11*sstep(42,69,q.t)*(1-sstep(74,102,q.t)),uLt:sstep(44,64,q.t)*(1-sstep(76,94,q.t)),uWm:1-sstep(84,110,q.t),uStar:sstep(150,205,q.t)*sstep(-5,40,q.y),uBurn:q.burn*g,uFr:f,uFire:FIRE,uUp:q.up,uTm:q.t};},
  // light of the fire at a place: {d: direction to it, c: colour, k: strength 0..1}
  glow(f,p){const q=this.at(f);if(!q)return{d:[0,-1,0],c:[0,0,0],k:0};const c=ABOVE.column(),L=V.sub([c[0]+TD[0]*q.x,q.y-10,c[2]+TD[1]*q.x],p),D=Math.hypot(...L),k=q.burn/(1+D*D/4200)*sstep(-26,14,q.y)*(.95+.05*noise1(f*.21));return{d:V.norm(L),c:V.mul(FIRE,5.5*k),k};},
  // pressure wave: 0..1, one strong push when the engines come out of the deck, then a fine trembling that dies away with distance
  blast(f){const q=this.at(f);if(!q)return 0;const x=f-F0-88;return clamp((sstep(0,8,x)*(1-sstep(12,46,x)))+.35*this.glow(f,ABOVE.her(f)).k,0,1);},
  // the fire on her: it takes the place of her second light (the edge light of the sun) as far as it is stronger; the dress and hair tremble in the pressure wave
  onHer(f,cam,L,it){const g=this.glow(f,ABOVE.her(f));if(!g.k)return;const k=clamp(g.k*2.6,0,1),back=[cam.w[8],cam.w[9],cam.w[10]];L.uL2=V.norm(V.mix(L.uL2,V.norm(V.mad(g.d,back,.45)),k));L.uL2C=V.add(V.mul(L.uL2C,1-.8*k),V.mul([1,.34,.07],24*g.k));L.uL3C=V.add(L.uL3C,V.mul([1,.34,.07],2.2*g.k));
   // her shot has an edge light of its own (camera space [x, y, z, strength, colour]): the fire is blended into it
   const lk=it.look;if(lk){const d1=M.dir(M.invRigid(cam.w),V.norm(V.mad(g.d,back,1.05))),r=lk.rim||[...d1,0],d0=V.norm(r.slice(0,3)),c0=(r[4]||[1,1,1]).map(v=>v*r[3]);it.look={...lk,rim:[...V.norm(V.mix(d0,d1,k)),1,V.add(V.mul(c0,1-.7*k),V.mul([1,.34,.07],17*g.k))]};}
   const b=this.blast(f);if(b>0&&it.u){const w=it.u.uWind==null?1:it.u.uWind,sk=it.u.uSkirt||[0,0];it.u={...it.u,uWind:w*(1+1.5*b),uSkirt:[sk[0]+.040*b*(1+.3*Math.sin(f*.5)),sk[1]]};}},
  // a soft push away from the fire (metres in the picture, roll in radians) that dies out again, and the cat presses itself flat against the stick
  push(f){const x=f-F0-88,b=x<=0?0:glide5(0,11,x)*(1-glide5(11,52,x));return{p:[-.085*b,.050*b,0],r:.13*b};},
  cat(f){const x=f-F0-80,k=x<=0?0:glide5(0,12,x)*(1-glide5(48,80,x)),t=lifeT(f);return{cr:.9*k,eR:(.9+.08*Math.sin(t*19))*k,eL:(.9+.08*Math.sin(t*17+1))*k,hp:.18*k,lz:-.04*k};},
  draw(f,U,m){this.init();gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);const u={...U,...this.u(f),uM:m,uMVP:M.mul(U.uVP,m)},S=SCENES.S;
   if(u.uHi>.01){S.rt.resolve();S.rt.bind();gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);gl.disable(gl.DEPTH_TEST);fsq(this.ph,{...u,uB:S.rt.tex[0],uNoise:NOISE3});gl.drawBuffers(S.rt.at);gl.enable(gl.DEPTH_TEST);}
   const b=this.bd||=new RT(W,H,1,{depth:true});if(b.w!==W||b.h!==H)b.alloc(W,H);b.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);this.pd.use(u);this.body.draw();
   S.rt.bind();gl.depthFunc(gl.LEQUAL);this.pb.use(u);this.body.draw();},
  smoke(f,cam,pcam,U){if(!this.at(f))return;this.init();const S=SCENES.S,u={...U,...this.u(f)},t=u.uRk[3],w=W>>1,h=H>>1;if(!this.rt)this.rt=new RT(w,h,2,{});else if(this.rt.w!==w||this.rt.h!==h)this.rt.alloc(w,h);
   gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);this.rt.bind([0,0,0,0]);fsq(this.pm,{...u,uNoise:NOISE3,uDk:this.bd.tex[0],uBound:max(44+.20*t+70*sstep(54,120,t),40+off(u.uFoot))});
   S.rt.bind();gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);fsq(this.pp,{...u,uC:this.rt.tex[0],uV:this.rt.tex[1],uDk:this.bd.tex[0]});
   this.pi.use({...u,uHor2:U.uHor,uSunD:U.uSun,uPx:2/(cam.F*H)});this.bits.draw();gl.disable(gl.BLEND);
   {const q=this.at(f),c=ABOVE.column(),P=y=>{const x=off(y);return[c[0]+TD[0]*x,y,c[2]+TD[1]*x];};if(q.y>2)HAZE.draw(cam,P(q.y-6),P(q.y-120),7,30,.016*q.burn*sstep(2,14,q.y),f);gl.depthMask(true);}}};
 // where it comes up: not far at the side, else the lens tips it over
 {const at=[40,0,-1055];ABOVE.column=()=>at;}
 // the way of the rocket for the scene: earlier and slower than the first sketch, for its full height
 ABOVE.rocket=f=>{const q=R.at(f);if(!q)return null;const c=ABOVE.column(),a=Math.atan(q.s);return{m:M.mul(M.tr(c[0]+TD[0]*q.x,q.y,c[2]+TD[1]*q.x),M.mul(M.rz(-a),M.ry(.4+.0012*q.t))),burn:q.burn};};
 return R;})();
