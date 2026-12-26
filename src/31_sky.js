// ---------- Shots 1 & 6: above the clouds ----------
// The far sky is a panorama; towers, cumuli and the far cloud deck are light cards baked by tools/bake_sky.py (one light value and
// opacity, coloured here through a ramp); everything within 26 units of the camera is a lit voxel cloud (29_clouds.js).
const FS_SKYPANO=G_NOISE+G_D+`in vec2 uv;uniform vec3 uPanoR,uSun;out vec4 o;
void main(){float az=(uv.x*2.-1.)*uPanoR.x,el=mix(uPanoR.y,uPanoR.z,uv.y);vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el));float e=degrees(el),a=degrees(az),ga=degrees(acos(clamp(dot(d,uSun),-1.,1.)));
 vec3 c=mix(D(132.,152.,218.),D(108.,126.,204.),smoothstep(.5,7.,e));c=mix(c,D(80.,98.,186.),smoothstep(5.,14.,e));c=mix(c,D(52.,72.,163.),smoothstep(12.,24.,e));c=mix(c,D(28.,52.,144.),smoothstep(20.,40.,e));
 c=mix(c,D(26.,60.,148.),smoothstep(-6.,-40.,a)*.9*smoothstep(1.,12.,e));c=mix(c,D(70.,122.,210.),smoothstep(-18.,-42.,a)*.85*smoothstep(12.,0.,e));c=mix(c,D(30.,56.,150.),smoothstep(34.,62.,a)*.55*smoothstep(3.,16.,e));
 c=mix(c,mix(D(122.,148.,218.),D(216.,200.,228.),exp(-pow((a-3.)/31.,2.))),exp(-abs(e)/5.4)*.90);
 float up=smoothstep(-.35,.75,(e-16.2)/max(ga,1.)),gi=ga*(.90+.62*up),gw=ga*(1.+.32*smoothstep(0.,-14.,a)+.55*smoothstep(15.,28.,e))*(.94+.22*up);c=mix(c,D(116.,100.,154.),.84*exp(-pow(gw/20.,2.2))*smoothstep(1.,12.,e));c=mix(c,D(170.,140.,156.),.80*exp(-pow(gw/10.8,2.))*smoothstep(0.,9.,e));c=mix(c,D(234.,198.,184.),.92*exp(-pow(gi/5.6,1.8)));
 c+=vec3(.9,.62,.46)*exp(-pow(gi/3.6,1.6))+vec3(.07,.044,.04)*exp(-ga/13.);o=vec4(c,1.);}`;
const FS_SKYENV=G_NOISE+G_D+G_CAM+G_PANO+`in vec2 uv;uniform sampler2D uH0,uH1,uH2,uTow,uFar,uRamp,uBand,uBank;uniform vec4 uSl;uniform vec3 uSb;uniform float uHd,uZb,uGl,uCl;uniform vec2 uVe;uniform vec4 uSg;uniform vec2 uFw;uniform vec4 uHk[3],uHq[3],uTk,uPk;uniform vec3 uTr;uniform vec2 uPq;uniform vec2 uWarp,uCo;uniform vec3 uCg;uniform vec4 uSd;uniform sampler3D uN3;
// uSf: direction of the long streaks on the sea | uSl: long streets on the right, elevation of the lowest and of the top line at azimuth 25 and 50; uSb: their bend, where the top line starts, stretch | uFw: opacity of the high wisps on the left, share of fine streaks | uPk: feathery patch az, el, size, opacity; uPq its tilt and slant | uWarp: size of the second tower | uCo: camera over the cirrus layer | uCg: broad lit beams of high cloud round the sun, rays of the sun, size of its glare, uCl: how clear the sky is between the streaks | uSd: where the sun stands in this picture, and how many degrees below its usual place
vec3 rampc(float l){return texture(uRamp,vec2(l*.984+.008,.5)).rgb;}
void card(sampler2D t,vec2 u,float op,float hz,vec3 hc,float w,inout vec3 c){if(op<=0.||any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.))))return;vec4 h=texture(t,u);if(h.a<.003)return;vec3 k=rampc(h.r);k=mix(k,k*vec3(1.10,1.,.93)+vec3(.05,.03,.02),w);c=mix(c,mix(k,hc,hz),h.a*op);}
// high ice clouds: fibres along one fixed direction (azimuth 12), so they run together at the foot of the towers
vec3 gF;
vec4 fibres(vec3 d,vec2 fl){float t=5.5/max(d.y,.045);vec2 p=d.xz*t+uCo,q=vec2(dot(p,vec2(-fl.y,fl.x)),dot(p,fl));vec4 b=textureLod(uN3,vec3(q.x*.021,.13,q.y*.006),0.);float ld=log2(t*2./514.*(1.+t*.09)),w=q.x+2.6*(b.r-.5);vec4 m4=textureLod(uN3,vec3(w*.075,.57+w*.011,q.y*.013),0.);w+=.9*(m4.r-.5);
 float mu=.5-textureLod(uN3,vec3(.5),9.).b,m=m4.b+mu,k=mu+textureLod(uN3,vec3(w*.20,.83+w*.037,q.y*.030),max(0.,ld+4.3)).b,n=mu+textureLod(uN3,vec3(w*.56,.21+w*.13,q.y*.066),max(0.,ld+5.8)).b,h=mu+textureLod(uN3,vec3(w*1.6,.41+w*.31,q.y*.14),max(0.,ld+7.2)).b;
 gF=vec3(b.b+mu,m,k);float g=smoothstep(.40,.66,(b.b+mu)*.55+m*.45),f=m*.50+k*.32+n*.13+h*.05,a=smoothstep(.44,.70,f+.16*(g-.5));float z=smoothstep(.52,.70,n*.46+h*.30+k*.24)*smoothstep(.40,.62,m*.6+(b.b+mu)*.4);return vec4(max(a*(.35+.65*g),z*uFw.y),smoothstep(.44,.70,k*.40+n*.35+h*.25),g,t);}
// a great cumulus: k = its direction (azimuth, elevation), degrees per unit of its card (32 x 20 units), k0 the same one frame earlier
vec3 dirOf(vec2 a){a=radians(a);return vec3(sin(a.x)*cos(a.y),sin(a.y),-cos(a.x)*cos(a.y));}
void hero(sampler2D t,vec4 k,vec4 k0,float w,vec2 q0,mat4 pvp,inout vec3 c,inout vec2 vel){vec2 q=vec2(mod(q0.x-k.x+540.,360.)-180.,q0.y-k.y)/k.z,u=q/vec2(32.,20.)+.5;if(any(lessThan(u,vec2(0.)))||any(greaterThan(u,vec2(1.))))return;float z=k.z*.449,n=smoothstep(.5,1.02,z);vec4 h=textureLod(t,u,max(0.,log2(1.4/z))+1.5*smoothstep(.8,1.8,z)*n);if(h.a<.003)return;h.r=mix(h.r,.40+(h.r-.40)*.96,n);
 // close by it stands in its own shade and has lost the blue of the air
 vec4 y=pvp*vec4(dirOf(k0.xy+q*k0.z),1.);if(y.w>.02)vel=mix(vel,clamp(uv-(y.xy/y.w*.5+.5),-1.,1.),min(1.,h.a*1.5));
 vec3 s=rampc(h.r-.19*n*(1.-smoothstep(.36,.84,h.r)))*mix(vec3(1.),vec3(.99,.97,.86),n);s=mix(s,s*vec3(1.10,1.,.93)+vec3(.05,.03,.02),w*.8);c=mix(c,mix(s,D(158.,150.,214.),.16*(1.-n)),h.a);}
uniform sampler2D uIsle;uniform vec2 uJ;uniform mat4 uVPc,uPVPc;uniform vec3 uSea,uSun,uCs;uniform vec2 uGo,uFl,uSf;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 d=camRay(uv);float e0=degrees(asin(d.y)),e2=radians(e0+uSd.w*smoothstep(1.,11.,e0));vec4 pn=textureLod(uPano,panoUV(vec3(normalize(d.xz)*cos(e2),sin(e2)).xzy),0.);vec3 col=pn.rgb;vec2 vel=velDir(d);vec2 q0=vec2(degrees(atan(d.x,-d.z)),degrees(asin(d.y)));float ga=degrees(acos(clamp(dot(d,uSd.xyz),-1.,1.))),wm=exp(-pow(ga/13.,1.6));
 vec4 sp=uVPc*vec4(uSd.xyz,0.);float sr=sp.w>0.?length((uv-sp.xy/sp.w*.5-.5)*vec2(uAsp,1.))/uCg.z:9.;
 if(d.y>.02){vec4 k=fibres(d,vec2(.2079,-.9781));float lf=smoothstep(-12.,-32.,q0.x),s=exp(-pow(ga/16.,1.6));k.x=mix(k.x,k.x*smoothstep(.12,.62,k.x),lf);float a=k.x*smoothstep(1.5,9.,q0.y)*(1.-.8*smoothstep(11.,4.,ga))*(uFw.x+(.74-uFw.x)*smoothstep(-24.,14.,q0.x));a*=(.60+.40*min(1.,uCg.x*2.8))*mix(1.,smoothstep(.43,.57,gF.x*.55+gF.y*.45),uCl);vec3 c=mix(mix(D(120.,130.,204.),D(200.,196.,232.),k.y),mix(D(172.,162.,200.),D(242.,230.,232.),k.y),s);{float v=smoothstep(.36,.64,gF.y*.5+gF.z*.3+gF.x*.2),v2=.5*v+.5*k.y,m=(.55+.45*min(1.,uCg.x*2.8))*smoothstep(1.5,10.,q0.y)*smoothstep(5.,16.,ga)*smoothstep(uVe.x+26.,uVe.x,q0.x)*uVe.y*(1.-.72*lf)*(1.-.35*uCl);vec3 vc=mix(mix(D(70.,82.,166.),D(154.,154.,214.),v2),mix(D(124.,108.,166.),D(222.,200.,216.),v2),s);col=mix(col,vc,m*(.35+.65*abs(v-.45)*1.8));}col=mix(col,c,a);
  // broad beams of thin cloud that the sun shines through, and its own rays
  {float bm=smoothstep(mix(.34,.42,uCl),mix(.60,.57,uCl),gF.x*.45+gF.y*.55)*(.55+.45*smoothstep(.36,.62,gF.z)),e1=exp(-pow(abs(q0.x+7.)/36.,2.2))*smoothstep(2.,15.,q0.y),nr=exp(-pow(ga/22.,1.5));col=mix(col,mix(mix(D(136.,140.,200.),D(202.,196.,227.),k.y),mix(D(212.,198.,212.),D(253.,244.,240.),k.y),nr),clamp(uCg.x*bm*e1,0.,.93));
   vec2 u=normalize(vec2(d.x,-d.y*uSd.z+d.z*uSd.y)+1e-5);float r1=textureLod(uN3,vec3(u*.24+.5,.37),0.).b,r2=textureLod(uN3,vec3(u*.62+.2,.71),0.).b;col+=vec3(.62,.47,.42)*uCg.y*smoothstep(.44,.66,r1*.78+r2*.22)*exp(-sr/.19)*smoothstep(.03,.12,sr);}
  vec3 wp=d*k.w;vec4 x=uVPc*vec4(wp,1.),y=uPVPc*vec4(wp+uCs,1.);if(y.w>.02)vel=clamp((x.xy/x.w-y.xy/y.w)*.5,-1.,1.);}
 // sea and islands: p is measured in camera altitudes, uGo moves the ground under the camera, uSea its shift since the last frame
 if(d.y<-.0004){float ds=-1./d.y;vec2 p=d.xz*ds,g=p-uGo;vec2 fl=vec2(dot(g,vec2(-uSf.y,uSf.x)),dot(g,uSf));
  float w1=fbm2(g*.9+3.,4),sw=fbm2(vec2(fl.x*3.2+w1,fl.y*.55),4);vec3 c=mix(D(4.,25.,80.),D(10.,52.,118.),smoothstep(.30,.68,w1));c=mix(c,D(26.,74.,148.),smoothstep(.45,.75,sw)*.45);float ll=smoothstep(.34,.66,fbm2(vec2(fl.x*1.1+2.*w1,fl.y*.10+7.),3));c*=uSg.rgb*mix(.66,1.26,ll);c=mix(c,mix(D(78.,112.,180.),D(110.,124.,184.),uSg.w),mix(.30,.50,uSg.w)*smoothstep(.52,.80,fbm2(vec2(fl.x*2.6+w1,fl.y*.16+3.),4))*smoothstep(1.1,2.2,ds));float ln=0.;
  // far islands on the right, only outlines in the haze
  if(ds>5.&&g.x>2.){vec2 q=g*vec2(.16,.42);float n=fbm2(q+vec2(3.7,1.9),6),l=smoothstep(.565,.60,n)*smoothstep(2.2,4.5,g.x)*smoothstep(5.,8.5,ds);c=mix(c,mix(D(66.,72.,118.),D(150.,140.,168.),smoothstep(.45,.7,fbm2(q*9.,3))),l*.8);}
  vec2 u=(g-vec2(-2.6,-5.1))/vec2(4.1,4.9);if(all(greaterThan(u,vec2(0.)))&&all(lessThan(u,vec2(1.)))){vec4 h=texture(uIsle,u,-.7);ln=smoothstep(.55,.95,h.a);vec3 k=h.rgb*255.;{float l=dot(k,vec3(.3,.6,.1)),la=log2(ds*ds*.0022*96.),t1=textureLod(uN3,vec3(g*vec2(2.7,1.5)+.1,.23),max(0.,la+1.2)).b,t2=textureLod(uN3,vec3(g*vec2(7.9,4.6)+.6,.57),max(0.,la+2.8)).b,t3=textureLod(uN3,vec3(g*vec2(19.,12.)+.3,.91),max(0.,la+4.1)).b,rg=smoothstep(.055,.0,abs(t2-.5))*smoothstep(1.2,-.6,la);
   vec3 e=mix(vec3(l),k,.80)*mix(vec3(.88,.89,.93),vec3(1.06,1.03,1.02),min(1.,(uGl-1.)*1.25));e=mix(e,e*vec3(1.12,.96,.92)+vec3(5.,0.,0.),smoothstep(.46,.60,t1));e*=1.+.55*(t2-.5)+.75*(t3-.5);e+=vec3(30.,24.,24.)*rg*smoothstep(30.,110.,l);e=mix(vec3(38.,58.,106.),e,.55+.40*smoothstep(26.,110.,l));
   vec3 w=k*vec3(.80,.93,1.);w=mix(w,mix(vec3(12.,52.,112.),w,.50),smoothstep(150.,90.,k.r));k=mix(w,e,ln);}{vec2 gq=vec2(g.x+.12*g.y,g.y*.42);float lg=log2(ds*ds*.0022*96.),g1=textureLod(uN3,vec3(gq*3.1,.3),max(0.,lg+1.6)).b*.62+textureLod(uN3,vec3(gq*7.7+.4,.6),max(0.,lg+2.9)).b*.38,gd=smoothstep(.40,.66,textureLod(uN3,vec3(g*.55,.8),0.).b);k+=vec3(92.,96.,106.)*(.5+.5*uGl)*smoothstep(.61,.72,g1+.05*gd+.03*(uGl-1.))*smoothstep(.35,.8,h.a)*mix(1.,.12+.50*gd,smoothstep(.9,1.,h.a));}c=mix(c,D(k.r,k.g,k.b),min(1.,h.a*2.)*mix(1.,.55,smoothstep(.94,1.08,g.x)));}
  // the one flight only: shadows of the clouds on water and land, surf round the shores, a few white boats drawing their wakes, sparks of the sun
  if(uJ.x>0.){float pw=ds*ds*.0011,near_=smoothstep(9.,4.,ds);
   float cs=smoothstep(.50,.66,fbm2(g*vec2(.95,.75)+vec2(5.3,2.1),5));c*=1.-cs*vec3(.40,.34,.20);
   vec2 iu=(g-vec2(-2.6,-5.1))/vec2(4.1,4.9);float in_=step(0.,iu.x)*step(iu.x,1.)*step(0.,iu.y)*step(iu.y,1.),ha=textureLod(uIsle,iu,max(0.,log2(pw*120.))).a*in_,hb=textureLod(uIsle,iu,max(2.6,log2(pw*120.)+1.)).a*in_;
   float sf=smoothstep(.07,.20,hb)*(1.-smoothstep(.02,.22,ha))*smoothstep(.48,.74,textureLod(uN3,vec3(g*7.3,.41),max(0.,log2(pw*460.))).b+.12*sin(hb*38.-uJ.y*.09));c=mix(c,D(176.,196.,232.),min(1.,sf)*.60*near_);
   float sea=(1.-smoothstep(.02,.10,hb))*near_;
   if(sea>0.){vec2 bc=floor(g/.42);float bo=0.,wk=0.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++){vec2 id=bc+vec2(i,j);vec3 hh=fract(sin(vec3(dot(id,vec2(127.1,311.7)),dot(id,vec2(269.5,183.3)),dot(id,vec2(419.2,371.9))))*43758.5453);if(hh.z>.15)continue;
      float an=hh.z*230.;vec2 dir=vec2(cos(an),sin(an)),o_=(id+.2+.6*hh.xy)*.42+dir*uJ.y*.00022,v=g-o_;float a_=dot(v,dir),b_=abs(dot(v,vec2(-dir.y,dir.x))),sz=.55+hh.x*.7;
      bo+=(1.-smoothstep(.7,1.3,length(vec2(a_/(.022*sz+pw*.6),b_/(.0065*sz+pw*.6)))))*min(1.,.012*sz/(pw*.8+1e-4));
      float back=-a_-.02*sz;if(back>0.){float wd=.005+back*.16;wk+=(exp(-pow((b_-wd)/(.0035+back*.03+pw*.7),2.))*.6+exp(-pow(b_/(.004+back*.025+pw*.7),2.)))*exp(-back*15./sz)*min(1.,.008/(pw+1e-4));}}
     c=mix(c,D(128.,160.,214.),min(.6,wk*.45)*sea);c=mix(c,D(226.,224.,230.),min(1.,bo)*sea);}
   float gq=degrees(acos(clamp(dot(reflect(d,vec3(0.,1.,0.)),uSun),-1.,1.)));
   if(gq<26.&&ln<.5){float lq=max(0.,log2(pw*260.)),sp_=textureLod(uN3,vec3(g*vec2(4.6,9.1),.13),lq).b*textureLod(uN3,vec3(g*vec2(11.,5.3)+.5,.77+uJ.y*.0016),lq+.6).b;
    c+=(1.-ln)*(1.-ha)*uGl*vec3(1.9,1.65,1.35)*smoothstep(.36,.56,sp_)*exp(-pow(gq/13.,2.))*(1.-.7*cs);}}
  // sun glitter and air
  float gz=degrees(acos(clamp(dot(reflect(d,vec3(0.,1.,0.)),uSun),-1.,1.)));c+=(1.-ln)*mix(.12,1.,smoothstep(-.45,.10,g.x))*(vec3(.30,.27,.28)*exp(-pow(gz/11.,1.5))*(.5+w1)+uGl*vec3(1.5,1.4,1.3)*exp(-pow(gz/4.4,2.)));
  float dk=smoothstep(4.,-32.,q0.x)*smoothstep(-11.,-30.,q0.y);c=mix(c,D(7.,21.,76.),.74*dk);float hz=(1.-.30*ln)*(1.-exp(-pow(ds*uHd,1.32)))*(1.-.7*dk);vec3 hc=mix(D(82.,116.,190.),D(176.,164.,212.),exp(-pow((q0.x-2.)/20.,2.)));hc=mix(hc,mix(D(122.,148.,218.),D(208.,194.,226.),exp(-pow((q0.x-3.)/28.,2.))),smoothstep(-7.,0.,q0.y));c=mix(c,hc,hz);col=c;
  vec3 wp=d*ds;vec4 a=uVPc*vec4(wp,1.),b=uPVPc*vec4(wp+uSea,1.);vel=b.w<.02?vec2(0.):clamp((a.xy/a.w-b.xy/b.w)*.5,-1.,1.);}
 col+=vec3(6.,5.1,4.3)*pow(smoothstep(.054,.024,sr),1.3)+vec3(1.45,.98,.74)*exp(-pow(sr/.054,2.))+vec3(.30,.18,.14)*exp(-pow(sr/.098,1.6));
 // towers, then the crests in front of their feet, then the cumuli on the left
 vec3 hz0=mix(D(122.,148.,218.),D(210.,194.,226.),exp(-pow((q0.x-3.)/26.,2.)));
 // atlas of the patch and the far islands (480 x 200 px, 20 px per unit)
 {vec2 q=q0-vec2(52.,(uSl.x+uSl.z)*.175-4.7);if(abs(q.x)<12.&&abs(q.y)<1.5){vec4 h=texture(uBand,(q+vec2(12.,1.5))*20./vec2(480.,200.));col=mix(col,mix(D(58.,82.,142.),D(176.,186.,214.),smoothstep(.1,.9,h.r)),h.a*.75*uPk.w*smoothstep(-6.8,-3.,-abs(q0.y+5.)-1.5));}}
 {vec2 q=(q0-uPk.xy)/uPk.z*20.;q.y-=uPq.x*q.x;q.x-=uPq.y*q.y;if(abs(q.x)<12.&&abs(q.y)<3.5)card(uBand,(q*20.+vec2(240.,130.))/vec2(480.,200.),uPk.w,.10,hz0,wm,col);}
 {vec2 p=q0-vec2(12.,10.)-uTk.xy;p=vec2(p.x*uTk.z+p.y*uTk.w,-p.x*uTk.w+p.y*uTk.z)*uTr.x;p+=vec2(12.,10.);{float k=smoothstep(15.,21.,p.x);p.y=mix(p.y,3.+(p.y-3.)*uWarp.y,k);p.x+=(p.x-17.)*(uWarp.x-1.)*k;}card(uTow,(p-vec2(-2.,-1.))/vec2(35.,21.),1.,.10*smoothstep(12.,3.,p.y),hz0,wm,col);}
 {vec2 p=q0-vec2(12.,2.)-uTk.xy*uTr.y;float r=uTr.z*exp(-pow(p.x/60.,2.));p=vec2(p.x+p.y*r,-p.x*r+p.y)+vec2(12.,2.);card(uFar,(p-vec2(-66.,-7.))/vec2(148.,16.),1.,.30*smoothstep(-3.,1.,p.y)*(1.-.5*smoothstep(1.5,3.,p.y)),hz0,wm,col);}
 if(q0.x>12.){float x=25.6+(q0.x-uSb.y)*uSb.z,u=(q0.x-25.)/25.,b=uSb.x*u*(1.-u)*4.,lo=mix(uSl.x,uSl.y,u)+b,to=mix(uSl.z,uSl.w,u)+b;card(uBank,vec2((min(x,84.)+max(x-84.,0.)*.42-14.)/80.,((q0.y-lo)/(to-lo)*2.+4.)/12.),smoothstep(14.5,18.,x),.14,hz0,wm,col);}
 hero(uH2,uHk[2],uHq[2],wm,q0,uPVPc,col,vel);hero(uH1,uHk[1],uHq[1],wm,q0,uPVPc,col,vel);hero(uH0,uHk[0],uHq[0],wm,q0,uPVPc,col,vel);col+=vec3(.13,.09,.075)*exp(-pow(sr/.13,1.4));
 // a flock far off, beating slowly
 if(uJ.x>0.){vec2 fc=vec2(-7.+(uJ.y-1200.)*.010,7.8+.3*sin(uJ.y*.011));vec2 r_=q0-fc;if(abs(r_.x)<7.&&abs(r_.y)<3.5){float m=0.;for(int i=0;i<13;i++){float k=float(i),sd=mod(k,2.)*2.-1.,rk=floor((k+1.)*.5);vec2 o_=vec2(-rk*.82+.3*sin(k*7.1),sd*rk*.27+.16*sin(k*3.3+uJ.y*.02)),v=(r_-o_)/(.33+.07*sin(k*5.7));
     float fl=sin(uJ.y*.34+k*1.9),x=abs(v.x),y=v.y-(x*.55*fl-x*x*.34*(.4+fl));m=max(m,(1.-smoothstep(.10,.34,abs(y)+.10*x*x))*(1.-smoothstep(.85,1.15,x)));m=max(m,1.-smoothstep(.12,.30,length(v*vec2(1.,1.8))));}
   col=mix(col,D(46.,52.,96.),m*.82);}}
 if(uZb>0.){vec4 z=uVPc*vec4(uFl.x,0.,uFl.y,1.);vel+=(uv-(z.xy/z.w*.5+.5))*uZb*smoothstep(-1.,4.,q0.y);}
 oC=vec4(col,1.);oV=vec4(vel,0.,1.);}`;
// small torn clouds between the great ones: a thin slab at the height of the deck, thick where the clip shows cloud (tMap: map of
// the deck, uMap its origin and 1 / size). They stand still in the world; the blur of the layer draws them out into streaks.
const FS_SKYFRAG=G_NOISE+G_DL+G_CAM+`in vec2 uv;uniform sampler3D uNoise;uniform sampler2D uRamp,tMap;uniform vec4 uMap;uniform mat4 uVPc,uPVPc;uniform vec3 uShift,uSun,uHzA,uHzB;uniform vec4 uCv;uniform vec2 uOrg;uniform float uSeed;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
// uCv: cover without a patch, gain of a patch, side bias, light
float dn(vec3 q,float Y,float ld){vec4 a=textureLod(uNoise,vec3(q.x*.23,Y*.16+.2,q.z*.23),max(0.,ld+4.4)),b=textureLod(uNoise,vec3(q.x*.61+.3,Y*.4+.1,q.z*.61),max(0.,ld+5.8)),c=textureLod(uNoise,vec3(q.x*1.7,Y*.9+.6,q.z*1.7+.5),max(0.,ld+7.3)),k=textureLod(uNoise,vec3(q.x*4.6+.2,Y*2.1,q.z*4.6),max(0.,ld+8.7));float h=(Y-.42)*2.;return a.b*.34+b.b*.34+c.b*.20+k.b*.08+(b.r-.45)*.10-.070*h*h;}
void main(){vec3 d=camRay(uv);oC=vec4(0.);oV=vec4(0.);if(d.y>-.016)return;float zf=.98/-d.y;if(zf>42.)return;float cv=min(1.,textureLod(tMap,(d.xz*zf+uOrg-uMap.xy)*uMap.zw,0.).a);
 float mu=max(0.,dot(d,uSun)),w=exp(-pow(degrees(acos(min(mu,1.)))/40.,1.6)),j=fract(sin(dot(gl_FragCoord.xy+uSeed*3.7,vec2(12.9898,78.233)))*43758.5453),fk=smoothstep(5.,18.,zf),T=1.,th=.665-uCv.x-uCv.y*cv+.05*fk;j=mix(j,.5,fk*.9);vec3 C=vec3(0.);float D0=0.;vec2 su=normalize(uSun.xz)*.16;
 for(int i=0;i<8;i++){float Y=1.-(float(i)+j)/8.,y=mix(-1.14,-.80,Y);vec3 p=d*(y/d.y),q=vec3(p.x+uOrg.x,y,p.z+uOrg.y);float ld=log2(length(p)*2./514.),m=dn(q,Y,ld)-th;if(m<0.)continue;float g=dn(q+vec3(su.x,0.,su.y),min(1.,Y+.16),ld)-th,g2=dn(q+vec3(su.x*.35,0.,su.y*.35),min(1.,Y+.06),ld)-th;
  float al=1.-exp(-m*(13.+9.*fk)),l=uCv.w+.16*Y+(m-g)*2.7+(m-g2)*2.8-m*.75;C+=T*al*texture(uRamp,vec2(clamp(l,0.,1.)*.984+.008,.5)).rgb;D0+=T*al*length(p);T*=1.-al;if(T<.03)break;}
 float a=1.-T;if(a<.003)return;D0/=a;C=mix(D(118.,108.,178.)*a,C,smoothstep(.0,.55,a));C=mix(C,C*vec3(1.05,1.,.94)+vec3(.03,.012,0.)*a,w);float hz=1.-exp(-pow(D0*.045,1.5));C=mix(C,mix(uHzA,uHzB,w)/255.*a,hz*.7);float fd=smoothstep(42.,24.,zf)*smoothstep(.03,.52,a);a*=fd;C*=fd;
 vec3 wp=d*D0;vec4 x=uVPc*vec4(wp,1.),y=uPVPc*vec4(wp+uShift,1.);vec2 ve=y.w<.02?vec2(0.):clamp((x.xy/x.w-y.xy/y.w)*.5,-1.,1.);oC=vec4(C,a);oV=vec4(ve*a,D0*a,a);}`;
// the great banks she flies over, past and through: a cloud with an upper and a lower side for every place of the deck (tMap), its surface broken up by
// noise. All of it stands still in the world, so a bank rises out of the haze, sweeps in and leaves under or beside her. uBv: roughness, density, light and shade, glow near the sun
const FS_SKYBANK=G_NOISE+G_DL+G_CAM+`in vec2 uv;uniform sampler3D uNoise;uniform sampler2D uRamp,tMap;uniform vec4 uMap,uBv;uniform mat4 uVPc,uPVPc;uniform vec3 uShift,uSun,uHzA,uHzB;uniform vec2 uOrg;uniform float uSeed,uJ1;uniform vec2 uThin;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
float nz(vec3 q,float ld){return textureLod(uNoise,q*vec3(.21,.26,.21)+.1,max(0.,ld+4.3)).b*.46+textureLod(uNoise,q*vec3(.57,.70,.57)+.4,max(0.,ld+5.7)).b*.32+textureLod(uNoise,q*vec3(1.6,1.9,1.6)+.7,max(0.,ld+7.2)).b*.22;}
vec4 mp(vec2 w){return textureLod(tMap,(w-uMap.xy)*uMap.zw,0.);}
void main(){vec3 d=camRay(uv);oC=vec4(0.);oV=vec4(0.);float tm=d.y<-.022?1.35/-d.y:d.y>.12?6./d.y:46.;tm=min(tm,46.);float j=fract(sin(dot(gl_FragCoord.xy+uSeed*3.7,vec2(12.9898,78.233)))*43758.5453),t=.06+.10*j,jt,T=1.,dd=0.,mu=.5-textureLod(uNoise,vec3(.5),9.).b;vec3 C=vec3(0.);
 float ga=degrees(acos(clamp(dot(d,uSun),-1.,1.))),gs=exp(-pow(ga/17.,1.6)),gw=exp(-pow(ga/38.,2.));vec2 su=normalize(uSun.xz);
 for(int i=0;i<90;i++){if(t>tm||T<.03)break;jt=.8+.4*mix(j,.5,smoothstep(4.,14.,t));vec3 p=d*t;vec2 w=p.xz+uOrg;vec4 k=mp(w);float th=max(k.x-k.y,0.),am=uBv.x*(1.+.55*min(th,3.)),sd=max(p.y-k.x,(k.y-p.y)*1.4),st=max(.07,t*.022);
  if(sd>am){t+=max(max(.07,t*.055)*jt,min((sd-am)*.6,t*.25));continue;}
  float ld=log2(t*.0045);vec3 q=vec3(w.x,p.y,w.y);float n=nz(q,ld)+mu-.5,m=(am*4.2*n-sd)/am+.25;
  if(m>0.){float al=(1.-exp(-min(m,1.4)*uBv.y*st))*(1.-uThin.x*(1.-smoothstep(uThin.y*.3,uThin.y,t)));vec4 k2=mp(w+su*.8);float g=n-(nz(q+vec3(su.x,.35,su.y)*.24,ld)+mu-.5),hn=clamp((p.y-k.y)/max(th,.2),0.,1.2),up=clamp(k.x-p.y,0.,2.),lit=smoothstep(-.30,.45,p.y+.30-k2.x);
   float l=k.z+uBv.z*(g*3.4+n*.9+.30*(lit-.5)+.16*(hn-.7)-.10*min(up,1.5))+uBv.w*(.34*gs+.14*gw)*exp(-up*1.1);
   C+=T*al*textureLod(uRamp,vec2(clamp(l,0.,1.)*.984+.008,.5),0.).rgb;dd+=T*al*t;T*=1.-al;}
  t+=st*jt;}
 float a=1.-T;if(a<.004)return;dd/=a;a=min(1.,a*1.03);C*=a/(1.-T);C=mix(C*vec3(.80,.86,1.),C,smoothstep(.05,.7,a));C=mix(C,C*vec3(1.05,1.,.95)+vec3(.05,.035,.02)*a,gs);
 if(uJ1>0.){float aa=C.r*.0+a;C+=vec3(1.25,.98,.80)*uJ1*exp(-pow(ga/30.,2.))*aa*pow(1.-aa,1.3)*2.1*a;C*=1.-.16*uJ1*smoothstep(.55,.95,a)*smoothstep(.50,.66,textureLod(uNoise,vec3((d.xz*dd+uOrg)*.055,.3),0.).b)*(1.-gs);}
 float hz=.92*(1.-exp(-max(0.,dd-4.)*.045));C=mix(C,mix(uHzA,uHzB,exp(-pow(ga/40.,1.6)))/255.*a,hz);float fd=smoothstep(46.,30.,dd);a*=fd;C*=fd;
 vec3 wp=d*dd;vec4 x=uVPc*vec4(wp,1.),y=uPVPc*vec4(wp+uShift,1.);vec2 ve=y.w<.02?vec2(0.):clamp((x.xy/x.w-y.xy/y.w)*.5,-1.,1.);oC=vec4(C,a);oV=vec4(ve*a,dd*a,a);}`;
// light -> scene colour, keys [light 0..1, r, g, b in display values]
const SKYRAMP=[[0,106,108,172],[.14,126,121,179],[.30,152,140,188],[.46,182,162,195],[.62,211,186,202],[.78,237,214,214],[.90,252,236,232],[1,255,252,247]];
// torn clouds close by: peach in the sun, mauve and violet in the shade
const FRAGRAMP=[[0,50,66,148],[.2,86,90,162],[.42,138,124,178],[.62,190,164,194],[.80,234,206,208],[.92,252,226,216],[1,255,242,232]];
// the deck below her is seen from above and is darker than the far towers
const DECKRAMP=[[0,50,68,140],[.18,86,94,160],[.36,130,124,176],[.54,178,156,187],[.70,219,189,197],[.84,240,211,205],[1,250,230,219]];
const BANKRAMP=[[0,96,104,164],[.25,128,121,171],[.5,172,151,182],[.75,216,188,198],[1,250,228,222]];
const DISP=(r,g,b)=>[r/255,g/255,b/255];   // display colours for the cloud layer, see 29_clouds.js
function rampTex(K,cv=D){const n=64,t=new Float32Array(n*4);for(let i=0;i<n;i++){const x=i/(n-1);let j=1;while(j<K.length-1&&K[j][0]<x)j++;const a=K[j-1],b=K[j],u=clamp((x-a[0])/(b[0]-a[0]));t.set([...cv(mix(a[1],b[1],u),mix(a[2],b[2],u),mix(a[3],b[3],u)),1],i*4);}
 const x=tex2D(n,1,gl.RGBA32F);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,n,1,gl.RGBA,gl.FLOAT,t);return x;}
// blur of the cloud layer along its motion, as FS_CBLUR; what rushes past close by is also spread across it, so that the deck under her breaks into soft clumps and not into threads
// uX: width of that as a share of the way (premultiplied colours and speeds; pass 0 along the motion, pass 1 fills the gaps and works across)
const FS_SKYBLUR=`in vec2 uv;uniform sampler2D uC,uV;uniform vec2 uRes;uniform float uK,uMax,uN,uX,uRim;uniform int uPass;out vec4 o;   // uRim 1 (one flight): across the way a tap beside the picture counts as the point at its rim, else only one side is left there and the last few points show an upright strip
void main(){vec4 q=texture(uV,uv);vec2 v=q.xy/max(q.w,1e-4)*uK;float l=length(v*uRes)/uRes.x;if(l>uMax){v*=uMax/l;l=uMax;}vec2 n=vec2(-v.y*uRes.y/uRes.x,v.x*uRes.x/uRes.y)*uX*smoothstep(.014,.060,l);if(uPass>0){v/=uN;}vec4 s=vec4(0.);float w=0.;
 for(float i=0.;i<uN;i++){float t=(i+.5)/uN-.5,c=0.;if(uPass>0){c=t*2.;t=fract((i+.5)*.61803)-.5;}vec2 p=uv+v*t+n*c;if(uRim>0.&&uPass>0)p=clamp(p,0.,1.);float k=uPass==0?1.-.7*abs(t):1.-.75*c*c;if(min(p.x,p.y)<0.||max(p.x,p.y)>1.)k*=.03;s+=texture(uC,p)*k;w+=k;}o=s/w;}`;
// late in the shot the water on her left is open: frame in which a cloud is passed, how far left the clouds begin (in heights above the deck)
const CLEARK=[[1319,.4],[1326,1.6],[1334,1.9],[1341,1.1],[1351,1.5],[1371,1.7],[1383,1.2]];
let SKYK={hd:.8,cg:[1,1,1],cv:[.060,.185,0,.50],flt:null,nr:.5,stk:.1,cx:.13,cl:1,fs:.3,tone:[2.9,1.8,1.6,.30],sh:1.3,bk:[.17,5.5,1,1]};   // hd haze over the sea | cg gain of beams, rays, glare | cx softness across the motion, cl,fs clear sky between the streaks and share of the fine ones | cv,nr,stk,tone shape and light of the small torn clouds | sh crispness of the cloud layer | bk the great banks: roughness, density, light and shade, glow near the sun
// journey only: she skims the great banks so close that one arrives and ends within a few pictures; what is near thins out over a longer while there. [amount, how far out]
const bankThin=f=>!JOURNEY?[0,1]:f<409?(f<38?[.75*sstep(20,29,f)*(1-sstep(34,38,f)*.6),9]:[mix(.3*(1-sstep(38,48,f)),1,sstep(38,54,f))*(1-sstep(58,66,f)),mix(9,16,sstep(38,48,f))]):[sstep(1284,1310,f)*(1-sstep(1314,1326,f)),16];
SCENES.A={
 init(q){this.sun=azel(0,16.2);
  const r=[rad(100),rad(-14),rad(62)],w=q>=1?1792:1024;this.pano=bakePano(new Prog('skypano',FS_SKYPANO),w,floor(w*.38),r,{uSun:this.sun},12);
  this.env=new Prog('skyenv',FS_SKYENV);this.haze=new Prog('chaze',FS_CHAZE);this.cbl=new Prog('skyblur',FS_SKYBLUR);this.cov=new Prog('cover',FS_COVER);this.bank=new Prog('skybank',FS_SKYBANK);this.crt=new RT(W>>1,H>>1,2);this.cb1=new RT(W>>1,H>>1,1);this.cb2=new RT(W>>1,H>>1,1);this.ramp=rampTex(SKYRAMP);this.dramp=rampTex(DECKRAMP,DISP);this.framp=rampTex(FRAGRAMP,DISP);this.bramp=rampTex(BANKRAMP,DISP);this.frag=new Prog('skyfrag',FS_SKYFRAG);
  for(const[k,n]of[['tTow','sky_tow'],['tFar','sky_far'],['cL','sky_cL'],['cN','sky_cN'],['cM','sky_cM'],['isle','sky_isle'],['tBand','sky_band'],['tBank','sky_bank']])this[k]=assetTex(n+'.webp',{aniso:4});this.deck();
 },
 // the one course over clouds and sea for both shots, picture by picture (the last shot runs straight into the first, as the clip loops): place on the deck (unit = height above it), heading, way flown.
 // She flies at one speed; the heading follows the turns of the camera, but wider
 course(){const n=1371-1079+103,K=[],o=[];for(let i=0;i<n;i++)K.push([i,this.cam(i<292?1079+i:min(101,i-292)).yaw]);const H=calmKeys(K,18);let p=[0,0];for(let i=0;i<n;i++){const y=spline(H,i)[0];o.push([p[0],p[1],sin(y),-cos(y),i*SKYV]);p=[p[0]+sin(y)*SKYV,p[1]-cos(y)*SKYV];}return o;},
 // clouds of the deck: position along the measured path (unit = height above the deck), patches where the clip has them
 deck(){this.dp=this.course();
  this.vol=new CloudSet(1024);this.cl=[];const R=rng(77),H={cu1:.62,cu2:.85,bank:.40,frac:.34,strat:.24,wall:1},add=this.addc=(x,z,top,s,sy,t,o={})=>this.cl.push({x,z,y:top-H[t]*sy,s,sy,t,m:R()<.5?-1:1,r:R()*9,...o});
  // each patch is a group of heaps, so that it has crowns and gaps; DECKS: size and shift of each heap, measured where the clip shows cloud
  let hi=0;const CLR={cu1:.85,cu2:1.10,bank:.62,frac:.66,strat:.6,wall:.95};   // radius of each kind of cloud at size 1
  const rd=s=>s.split(';').map(b=>b.split(',').map(v=>v/20)),pats=rd(DECKP),near=rd(DECKN).map(p=>[...p,1]);for(const[x,z,r,l0,nr]of[...pats,...near]){const far=l0>2.5,g=(far?l0-5:l0)/2,n=r<.5?1:r<.95?2:r<1.5?3:4;for(let i=0;i<n;i++){const an=(i+R()*.8)/n*6.283,q=n>1?r*(.30+.42*R()):0,h=R(),s=r*(n>1?.80:1.25)*(.85+.5*R()),X=x+Math.cos(an)*q,Z=z+Math.sin(an)*q,k=+DECKS[hi]/6,dx=(DECKS[hi+1]-4)*.18*s,dz=(DECKS[hi+2]-4)*.18*s,t=s<.42?(h<.55?'frac':h<.8?'cu1':'bank'):s<.8?(h<.42?'cu1':h<.66?'bank':h<.84?'cu2':'frac'):(h<.40?'cu1':h<.76?'cu2':'bank');hi+=3;add(X+dx,Z+dz,-1+.12*R()+.10*s*k,s*k,.55*Math.tanh(s*k*(.72+.36*R())/.55),t,{g,d:2.8,n:0});}}
  // greater heaps farther out on the left: the skyline of the cloud sea
  for(let i=-16;i<this.dp.length+60;i+=2.3){const k=clamp(floor(i),0,this.dp.length-1),q=this.dp[k],ov=i<0?i*SKYV:i>=this.dp.length?(i-this.dp.length+1)*SKYV:0,la=8+17*R(),h=R(),s=1.9+2.4*R();if(R()<.25)continue;add(q[0]+q[2]*ov+q[3]*la,q[1]+q[3]*ov-q[2]*la,-.66+.42*R(),s,s*(.55+.4*R()),h<.4?'cu1':h<.8?'cu2':'bank',{o:i+(la>15?-40:0)});}
  // outside the band the clip shows from close by: more cover on the left than on the right
  const N=this.dp.length;for(let i=-24;i<N+40;i+=1.1)for(const sd of[-1,1]){const k=clamp(floor(i),0,N-1),q=this.dp[k],ov=i<0?i*SKYV:i>=N?(i-N+1)*SKYV:0,la=5.2+R()*R()*19;if(R()>(sd<0?.62:i>278?0:i<92?.60:.10)*(1-.35*(la>14)))continue;
   const h=R(),s=1.1+1.7*R()*R();add(q[0]+q[2]*ov-q[3]*sd*la,q[1]+q[3]*ov+q[2]*sd*la,-1+.12*R(),s,s*(.6+.35*R()),h<.34?'bank':h<.62?'strat':h<.82?'cu1':h<.92?'cu2':'frac',{o:i});}
  // the wide field of low clouds on the right in the first part of the last shot
  for(let i=-24;i<64;i+=.62){const k=clamp(floor(i),0,N-1),q=this.dp[k],ov=i<0?i*SKYV:0,la=1.5+R()*R()*17,h=R(),s=(.42+.75*R())*(1+.05*la);add(q[0]+q[2]*ov-q[3]*la,q[1]+q[3]*ov+q[2]*la,-1+.10*R(),s,s*(.42+.35*R()),h<.36?'strat':h<.62?'frac':h<.82?'bank':'cu1');}
  // RNDS: size (0..6) and light (0..9) of each of these scattered clouds, DECKL: light of the heaps, both measured in the clip
  let ri=0,li=0;for(const c of this.cl){if(c.n==null){const k=+(RNDS[ri]??6)/6;c.y+=H[c.t]*c.sy*(1-k)-.12*(1-k);c.s*=k;c.sy*=k;c.g=((RNDS[ri+1]??4.5)-4.5)*.07;c.rn=1;c.q=ri;ri+=2;}else{c.g+=((DECKL[li]??4.5)-4.5)*.07;c.q=li++;}}
  this.cl=this.cl.filter(c=>!(c.o>350)&&!(c.rn&&c.s<.05));this.pat=this.cl.filter(c=>c.n!=null&&c.s>.05).map(c=>[c.x,c.z,c.s*CLR[c.t]]);
  // clouds that reach up to her height: [frame, right, ahead, top, size, height factor, kind]
  for(const[f,r,a,top,s,k,t,m,g]of SKYTALL){const q=this.dp[this.idx(f)];add(q[0]-q[3]*r+q[2]*a,q[1]+q[2]*r+q[3]*a,top,s,s*k,t,{m:m||1,g:(g||0)/40});}this.put();
  // direction of flight where each cloud is passed
  for(const c of this.cl){let b=1e9;this.dp.forEach((q,i)=>{const d=(q[0]-c.x)**2+(q[1]-c.z)**2;if(d<b){b=d;c.h=[q[2],q[3]];c.k=1079+i;c.l=(q[0]-c.x)*q[3]-(q[1]-c.z)*q[2];}});}
  // where the clip shows open water on her left, no cloud lies in the way
  this.cl=this.cl.filter(c=>!(c.k>1319&&c.k<1383&&c.l<1.2&&c.l+c.s>-spline(CLEARK,c.k)[0]));this.map=this.mkMap();},
 // map of the deck, .2 units a texel: upper and lower side of the great banks (BANKS), their light, cover with small torn clouds (this.pat)
 mkMap(){const G=.2,N=this.dp.length,E=50,x=this.dp.map(q=>q[0]),z=this.dp.map(q=>q[1]),l=this.dp[N-1];x.push(l[0]+l[2]*E);z.push(l[1]+l[3]*E);const M=18,x0=min(...x)-M,z0=min(...z)-M,w=Math.ceil((max(...x)+M-x0)/G),h=Math.ceil((max(...z)+M-z0)/G),t=new Float32Array(w*h*4),S=new Float32Array(w*h).fill(-1),A=new Float32Array(w*h).fill(99);
  this.mapR=[x0,z0,1/(w*G),1/(h*G)];const R=rng(5),T=Float32Array.from({length:4096},R),vn=(x,z)=>{const i=floor(x),j=floor(z),u=x-i,v=z-j,a=u*u*(3-2*u),b=v*v*(3-2*v),g=(p,q)=>T[(p&63)+(q&63)*64];return mix(mix(g(i,j),g(i+1,j),a),mix(g(i,j+1),g(i+1,j+1),a),b)-.5;};
  // way flown past each texel and how far it lies to the right of the path
  const tv=this.dp[N-1][4];for(let k=0;k<N-1+E;k+=.125){const i=min(floor(k),N-2),u=k<N-1?k-i:1,a=this.dp[i],b=this.dp[i+1],e=max(0,k-N+1),px=mix(a[0],b[0],u)+l[2]*e,pz=mix(a[1],b[1],u)+l[3]*e,hx=mix(a[2],b[2],u),hz=mix(a[3],b[3],u),s=mix(a[4],b[4],u)+e;
   for(let q=-17.5;q<17.5;q+=.13){const c=floor((px-hz*q-x0)/G),r=floor((pz+hx*q-z0)/G),n=r*w+c;if(c<0||r<0||c>=w||r>=h)continue;if(Math.abs(q)<Math.abs(A[n])){A[n]=q;S[n]=s;}}}
  const way=f=>{const i=f-1079,k=clamp(floor(i),0,N-2);return mix(this.dp[k][4],this.dp[k+1][4],i-k);},B=BANKS.map(b=>[way(b[0]),way(b[1]),...b.slice(2)]);
  for(let r=0,n=0;r<h;r++)for(let c=0;c<w;c++,n++){const s=S[n],q=A[n];let tp=-9,bs=-8,lt=.5,n1=9,n2=0,n0=0;if(s>=0)for(const b of B){if(s<b[0]-4||s>b[1]+4||q<b[2]-4||q>b[3]+4)continue;const X=x0+c*G,Z=z0+r*G,W=b[9],b0=b[6];if(n1===9){n0=vn(X*.11+3,Z*.11+8);n1=vn(X*.33,Z*.33)*1.2+vn(X*.9,Z*.9+9)*.6;n2=vn(X*.33+31,Z*.33+17)*1.2+vn(X*.9+5,Z*.9)*.6;}
    const k=clamp((s-b[0])/(b[1]-b[0])),g=min(W,1.6),wd=clamp((b[3]-b[2]-6)/20)*7*n0,e=1-sstep(4,9,Math.abs(q))*clamp(.35+2.4*vn(X*.19+40,Z*.19+3))*1.5*(b[3]-b[2]>20)-Math.hypot(max(0,1-(min(s-b[0]+wd,b[1]-s-wd)+n1*g)/W),max(0,1-(min(q-b[2],b[3]-q)+n2*g)/W)),y=b0+(mix(b[4],b[5],k)-b0)*(e>0?Math.sqrt(1-(1-e)*(1-e))*(1+(b[4]>.9?.62*(.42-Math.abs(vn(X*.42+9,Z*.42+5))*2.6)+.30*(.42-Math.abs(vn(X*1.1+2,Z*1.1+7))*2.6)+.12*n2:.33*(n1+n2))*min(1,e*2)):3*e);if(y>tp){tp=y;bs=b0;lt=mix(b[7],b[8],k)+.10*n2;}}const m=n*4;t[m]=tp;t[m+1]=bs;t[m+2]=lt;}
  for(const[px,pz,pr]of this.pat){const r=pr*1.05+.14,m=r*2.1,c0=max(0,floor((px-m-x0)/G)),c1=min(w-1,floor((px+m-x0)/G)),r0=max(0,floor((pz-m-z0)/G)),r1=min(h-1,floor((pz+m-z0)/G));for(let a=r0;a<=r1;a++)for(let c=c0;c<=c1;c++){const d=((x0+(c+.5)*G-px)**2+(z0+(a+.5)*G-pz)**2)/(r*r);t[(a*w+c)*4+3]+=Math.exp(-d*1.1);}}
  const X=tex2D(w,h);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.FLOAT,t);return X;},
// [frame, x, y in px (1280 x 720), height of the top, half width in px, height factor, kind, mirror]: turned into places on the deck with the camera of that frame
 spot(f,x,y,h,w){const c=this.cam(f),W3=camRot(c.F,c.v,c.r,c.yaw),d=V.norm(M.dir(W3,[(x/640-1)*ASP/c.F,(1-y/360)/c.F,-1])),q=this.dpos(f);if(d[1]>-.01)return null;const l=h/d[1];return[q[0]+d[0]*l,q[1]+d[2]*l,w/514*l];},
 put(){for(const[f,x,y,h,w,k,t,m]of SKYPUT){const q=this.spot(f,x,y,h,w);if(q)this.addc(q[0],q[1],h,q[2],q[2]*k,t,{m:m||1});}},
 dpos(f){const i=this.idx(f),a=this.dp[floor(i)],b=this.dp[min(floor(i)+1,this.dp.length-1)],t=i-floor(i);return[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[4],b[4],t)];},
 alt:3000,idx:f=>f>=1079?f-1079:f+292,
 // the camera: heading, horizon and roll as measured in the clip, freed from their shaking
 cam(f){const k=f>=1079?'G':'A',F=focal(k),C=this.calm||(this.calm={});if(!C[k]){const K=[],[a,b]=k==='G'?[1079,1371]:[0,102];for(let g=a;g<b;g++){const[v,r,u]=spline(TRACKS.cam[k],g);K.push([g,yawFor(F,v,r,u,azel(0,16.2))+(g>=1079&&g<1115?rad(spline(YAWG,g)[0]):0),v,r]);}C[k]=calmKeys(K,10);}
  const[yaw,v,r]=spline(C[k],f);return{F,yaw,v,r};},
 // a far cloud that stands still: o = [frame, azimuth, distance (heights above the deck), elevation, size] as seen in that frame -> [azimuth, elevation, size] at frame f
 far(o,f){const a=this.dpos(o[0]),b=this.dpos(f),y=rad(o[1]),x=a[0]+sin(y)*o[2]-b[0],z=a[1]-cos(y)*o[2]-b[1],k=o[2]/Math.hypot(x,z);return[Math.atan2(x,-z)*180/PI,Math.atan(Math.tan(rad(o[3]))*k)*180/PI,o[4]*k];},
 camAt(f){const c=this.cam(f),p=this.dpos(f),m=8.3/SKYV;const k=mkCam(camRot(c.F,c.v,c.r,c.yaw),[p[0]*m,0,p[1]*m],c.F);k.yaw=c.yaw;return k;},
 qLight(f,cam){const g=f>=1079?sstep(1300,1180,f):0,CW=cam.w,inW=d=>V.norm(M.dir(CW,d));   // key light eases off as the shot swings behind her
  return{uSun:this.sun,uSunC:[4.6,3.9,3.3],uSky:V.mix([.30,.37,.74],[.26,.32,.60],g),uHor:V.mix([.26,.27,.42],[.30,.30,.42],g),uGnd:V.mix([.06,.07,.16],[.08,.09,.20],g),uL2:inW(V.mix([-.62,.66,.42],[-.74,.66,.10],g)),uL2C:V.mix([.45,.42,.44],[2.15,1.95,1.72],g),uL3:inW([.8,.15,.2]),uL3C:[.16,.20,.46],uEnvI:.35};},
 frame(f,t){const cam0=f=>spline(TRACKS.cam[f>=1079?'G':'A'],f)[1];const P=POST,lo=f>=1079?1079:0,cam=this.camAt(f),pc=this.camAt(max(lo,f-1)),U=camU(cam,pc,t);if(f-1<lo){const n=this.camAt(f+1);U.uPVP=mkCam(cam.w,V.sub(V.mul(cam.pos,2),n.pos),cam.F).vp;}
  const pan={uPano:this.pano.tex,uPanoR:this.pano.range},fi=f<409?f+1371:f;
  const f1=f-1<lo?f+1:max(lo,f-1),fj=f1<409?f1+1371:f1,X=SKYFAR[f>=1079?'G':'A'],hk=X.hero.map(o=>[...this.far(o,f),0]),hq=X.hero.map((o,i)=>{const a=this.far(o,f1);return[...(f1<f?a:a.map((v,j)=>2*hk[i][j]-v)),0];});gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);P.env.bind();const uFl=[sin(cam.yaw),-cos(cam.yaw)],lp=max(lo,f-1),q0=this.cam(lp),rc=mkCam(cam.w,[0,0,0],cam.F,.02,400),rp=mkCam(pc.w,[0,0,0],cam.F,.02,400),tk=this.far(X.tower,f),sk=X.street,pk=X.patch,o=this.dpos(f),o2=o.slice(0,2),go=[X.sea[0]-o[0]*SKYSEA,X.sea[1]-o[1]*SKYSEA];let op=this.dpos(f1);if(f1>f)op=[2*o[0]-op[0],2*o[1]-op[1]];
  fsq(this.env,{...U,...pan,uH0:this.cL,uH1:this.cN,uTow:this.tTow,uFar:this.tFar,uRamp:this.ramp,uTk:[tk[0]-12,10*(tk[2]-1),1,0],uTr:[1/tk[2],0,0],uH2:this.cM,uHk:hk.flat(),uHq:hq.flat(),uFl,uSf:X.dir,uBand:this.tBand,uBank:this.tBank,uSl:sk.slice(0,4),uSb:[sk[4],sk[5],11.4/(sk[6]-sk[5])],uVe:[62,.62],uSg:X.tint,uHd:X.haze*SKYK.hd,uSd:[...azel(0,X.sun),16.2-X.sun],uCg:X.beam.map((v,i)=>v*SKYK.cg[i]*(JOURNEY&&i===1?1.9:1)),uZb:.16*sstep(1465,1470,fi),uGl:typeof QOV!=='undefined'&&QOV&&QOV.gl!=null?QOV.gl:f<409?1.8:1,uCl:SKYK.cl,uFw:[.44,SKYK.fs],uPk:pk.slice(0,4),uPq:pk.slice(4),uWarp:X.warp,uN3:NOISE3,uCo:o2,uCs:[o[0]-op[0],0,o[1]-op[1]],uIsle:this.isle,uVPc:rc.vp,uPVPc:rp.vp,uGo:go,uSea:[(o[0]-op[0])*SKYSEA,0,(o[1]-op[1])*SKYSEA],uSun:this.sun,uJ:[JOURNEY,f<409?f+1371:f]});
  const e=(c,w)=>Math.exp(-(((f-c)/w)**2));
  // cloud layer at half resolution: haze and cirrus, then the volumes, then its own directional blur
  {const L=[];for(const c of this.cl){const x=c.x-o[0],z=c.z-o[1],d=Math.hypot(x,z);if(d<46&&(!SKYK.flt||SKYK.flt(c,d)))L.push({...c,p:[x,c.y,z],a:1-sstep(30,46,d)});}
   const CU={uVPc:rc.vp,uPVPc:rp.vp,uSun:this.sun,uShift:[o[0]-op[0],0,o[1]-op[1]],uNoise:NOISE3};
   this.crt.bind([0,0,0,0]);fsq(this.haze,{...U,...CU,uRes:[W>>1,H>>1],uHc0:[70,84,160],uHc1:[142,132,194],uHaze:[-1.30,.34,.045,.42],uMist:[-.7,0,0,1],uOrg:o2,uFlc:X.dir,uCir:[2.6,0]});
   const fast=typeof TEMPO!=='undefined'?TEMPO.rate:1,calm=JOURNEY?sstep(1082,1104,f)*(1-sstep(1350,1372,f)):0,near=max(this.calmK=calm,min(1,max(0,fast-1))),th=bankThin(f);   // flown fast: the cloud right before the eye is thinner, the blur as long as the way
   const BM={uThin:near?[max(th[0],.90*near),max(th[1],24)]:th,uJ1:JOURNEY,tMap:this.map,uMap:this.mapR,uOrg:o2,uSeed:floor(f)%64};
   blendPre();fsq(this.frag,{...U,...CU,...BM,uRamp:this.framp,uCv:SKYK.cv,uHzA:[128,138,208],uHzB:[214,186,212]});
   this.vol.draw(L,{...CU,uRamp:this.dramp,uTone:SKYK.tone,uNear:[SKYK.nr,2.7],uStk:SKYK.stk,uPow:2.0,uOrg:o2,uCast:[.062,.50,.30],uHzA:[156,154,212],uHzB:[214,194,220],uHz:[.045,5,.92],uPx:2*2/H/cam.F,uSeed:floor(f)%64,uDet:1});
   blendPre();fsq(this.bank,{...U,...CU,...BM,uRamp:this.bramp,uBv:SKYK.bk,uHzA:[128,138,208],uHzB:[214,190,216]});
   gl.disable(gl.BLEND);const bl=(r,c,p)=>{r.bind();fsq(this.cbl,{uC:c,uV:this.crt.tex[1],uRes:[W,H],uK:1.25*max(1,fast),uMax:.09*max(1,fast),uN:near?36:18,uX:SKYK.cx,uRim:JOURNEY?1:0,uPass:p});};bl(this.cb1,this.crt.tex[0],0);bl(this.cb2,this.cb1.tex[0],1);}
  const g=f>=1079?sstep(1300,1180,f):0,L={...pan,...this.qLight(f,cam),...(typeof QOV!=='undefined'&&QOV&&QOV.light?QOV.light(cam):{})};
  const hy=f>=1079?spline([[1079,1.98,.10,1],[1091,1.90,.10,1],[1095,1.55,.06,.9],[1099,1.0,0,.6],[1104,.42,0,.2],[1111,.10,0,0],[1135,.05,0,0],[1165,.16,0,0],[1185,.10,0,0],[1230,0,0,0]],f):[0,0,0],
   sb=f>=1079?1-sstep(1190,1290,f):0,bs=TRACKS.rider.Gg[0],sh=[mix(1,bs[1]/.42,sb),mix(1,(bs[2]-bs[1])/.86,sb),mix(1,bs[0],sb),mix(1,f<1079?1:spline([[1079,1.12],[1092,1.05],[1101,.88],[1110,.74],[1138,.74],[1152,.82],[1166,.95],[1184,.98],[1200,.90],[1214,.82],[1232,.92],[1290,1]],f),sb)],it=riderItem(f,cam,pc,t,{uHi:1,uHairW:f<409?[0,0,0]:V.mix([.07,.04,.05],[.04,.06,.17],hy[2]),uHairV:.13,uHeadS:-.050*hy[2],uHeadY:-.028*g-.030*hy[2],uHairD:mix(.72,.46,g),uGaze:.0042,uBowR:-hy[0]*.85,uBowP:1.15*(1-g),uBowO:[0,0,.075*(1-g),.12*g],uDressT:V.mix([.62,.27,.36],[.27,.47,.46],g),uStrawT:V.mix([1,1,1.05],[1.30,1.12,.92],g),uRag:[.36*(1-.8*g),.062*(1-.9*g),.36*(1-.92*g),1],uMod:[1-sb,1-g,0,0],uBroom:sh,uBroomP:[bs[4]*sb,0,0,-bs[5]*sb],uBindK:mix(1,1.35,sb),uBowA:V.mix([.30,.085,.045],[.20,.045,.012],g),uSock:1-g,uPackT:V.mix([.70,.72,.80],[.86,.76,.76],g),uFlare:f<409?.06:mix(.10,-.06,g),uTip:f<409?1:mix(1,.25,g)});{const lt=f<409?1:sstep(1180,1290,f);it.u.uHead=[hy[0],mix(-it.q.lean*.45+hy[1],-.30,lt)];it.u.uHeadUp=mix(0,-.05,lt);}L.uSM=renderShadow([it],M.pt(it.m,[0,.25,.25]),1.25,L);P.fg.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);drawObjects([it],cam,pc,L,t);
  const rt=composite(P.env,P.fg,{dot:1,k:1,seed:floor(f),over:()=>{coverClouds(this.cov,this.cb2.tex[0],SKYK.sh,Math.max(.97*(this.calmK||0),typeof TEMPO!=='undefined'?.72*min(1,max(0,TEMPO.rate-1)):0));/*flown fast, the clouds under the eye would jump: they thin to mist there*/gl.disable(gl.BLEND);},fuzz:4.2*(1-.7*g),haze:.012+.03*e(33,3)+.05*e(1298,6)+.05*e(1300,3),hazeC:D(238,212,212)});
  return{rt,grade:{bloom:.065,th:1.15,con:.0,sat:1.0,vig:.27}};}
};
