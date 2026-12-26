// ---------- what the ships do to the water of the open sea (38n_a_open_sea.js reads it) ----------
// Two pictures as the eye sees the still water (a little wider than the film): wash 0: slopes of the ship's waves (x, z), foam, pale water full of bubbles; wash 1: shadow of the ship, smooth water of the wake.
// And the mirror image of the ships at half size, with the length of the way of the light beside it. All measures here in metres.
const WASH_W=1.22;   // how much wider than the film
const VS_WASH=`#version 300 es
layout(location=0)in vec2 aQ;uniform mat4 uVPw;uniform vec4 uAt,uBox;uniform vec2 uR;out vec2 vL0,vX;
void main(){vL0=mix(uBox.xy,uBox.zw,aQ);vec2 w=uAt.xy+(uAt.zw*vL0.x+uR*vL0.y)*.5;vX=w*2.;gl_Position=uVPw*vec4(w.x,0.,w.y,1.);}`;
const FS_WASH=G_NOISE+`in vec2 vL0,vX;vec2 vL;uniform vec4 uTurn,uAt,uS0,uS1,uTop;uniform vec2 uR;uniform vec3 uSunL;uniform float uT,uWay;layout(location=0)out vec4 a;layout(location=1)out vec4 b;
// uS0: half length, half beam, speed that shapes the waves, height of the hull | uS1: height of the waves, foam at the bow, foam of the wake, share of the hull at the water line | uTop: what stands on the hull: from, to, height, half width
// the water is never even: phase and height of these waves wander over the sea (kW: place that stays with the water), the more the farther behind, so no crest runs parallel to the next for long
vec2 kW=vec2(0.);
// the waves behind a moving point: q: way behind it, way to the side | the two crests that cross in every place (transverse and diverging)
vec2 kelvin(vec2 q,float v,float sm,float am){float X=q.x,Y=abs(q.y),sg=q.y<0.?-1.:1.;if(X<=0.)return vec2(0.);float k0=9.81/(v*v),r=Y/X,c=r/.35355,e=1.-c*c,env=c<1.?1.:exp(-pow((c-1.)*4.2,2.));if(env<.01)return vec2(0.);Y=min(Y,X*.3533);Y=max(Y,X*.004);
 float s=sqrt(max(X*X-8.*Y*Y,0.)),R=length(q),kf=smoothstep(.0,260.,X),kp=5.5*kf*(n2(kW*.0105+3.)-.5)+3.2*kf*(n2(kW*.027+17.)-.5),ka=mix(1.,smoothstep(.28,.72,n2(kW*vec2(.0075,.011)+41.)*.65+n2(kW*.021+9.)*.35)*1.5,smoothstep(20.,200.,X))*(.35+.65*exp(-X/520.)),dc=ka*inversesqrt(1.+k0*R)/pow(max(e,0.)+1.6*pow(1.+k0*R,-.667),.25);vec2 g=vec2(0.);
 for(int i=0;i<2;i++){float t=(-X+(i==0?s:-s))/(4.*Y),u=sqrt(1.+t*t),k=k0*u*u;vec2 K=k0*u*vec2(1.,t);float ph=k0*(X+Y*t)*u+(i==0?.785:-.785)+kp*(i==0?1.:1.6),A=am*dc*exp(-k*k*sm*sm)*(i==0?.40:1.)*smoothstep(0.,.10*float(i)+.0001,r);float w=length(vec2(dFdx(ph),dFdy(ph)));A*=1.-smoothstep(.9,2.4,w);g+=-A*sin(ph)*K;}
 return vec2(-g.x,g.y*sg)*env;}   // along the way of the ship, to its starboard side
float hull(float x,float y,float hl,float hb,float k){float u=x/hl,m=.9+.1*pow(k,.4),bw=u>.35?pow(max(0.,1.-pow((u-.35)/.65,2.)),.62+.5*(1.-k)):1.,st=u<-.7?1.-pow((-.7-u)/.3,2.)*(.34+.3*(1.-k)):1.;return hb*bw*st*m;}
float box(vec3 o,vec3 d,vec3 lo,vec3 hi){vec3 p=(lo-o)/d,q=(hi-o)/d,n=min(p,q),f=max(p,q);return step(max(max(max(n.x,n.y),n.z),0.),min(min(f.x,f.y),f.z));}
// the roll of water that the bow throws to both sides: its crest leaves the stem and runs away from the hull; the side towards the open water is the steep one
vec4 bow(vec2 p,float hl,float hb,float sc){float back=hl+1.2*sc-p.x;if(back<=0.)return vec4(9.,0.,0.,0.);float w=p.x<hl&&p.x>-hl?hull(p.x,0.,hl,hb,uS1.w):0.,ln=(26.+hb*1.5)*sc,d=abs(p.y)-(w+(.5+.9*sqrt(back))*sc+.175*max(0.,back-4.*sc)),wd=(1.1+.045*back)*mix(.5,1.,smoothstep(4.,30.,hb));return vec4(d,wd,back/ln,exp(-pow(d/(wd*(d>0.?1.05:2.1)),2.))*exp(-back/(ln*1.5))*smoothstep(-.3,3.*sc,back)*uS1.y*2.3*sc);}
void main(){vL=vL0;if(uTurn.x>0.){float b_=max(0.,uTurn.w-vL.x);vL.y-=uTurn.x*b_*b_;}float x=vL.x,z=vL.y,az=abs(z),hl=uS0.x,hb=uS0.y,v=uS0.z,hh=uS0.w,px=max(length(dFdx(vX)),length(dFdy(vX))),big=smoothstep(4.,30.,hb),sc=mix(.35,1.,big);vec2 wq=vec2(x+uWay,z);kW=wq;   // wq: stays with the water
 float w=x<hl&&x>-hl?hull(x,0.,hl,hb,uS1.w):0.,out_=x>hl?length(vec2(x-hl,az)):x<-hl?length(vec2(-hl-x,max(0.,az-hb*.5))):az-w;
 vec2 g=kelvin(vec2(hl*.97-x,z),v,hb*.10+.3,uS1.x)-.55*kelvin(vec2(-hl*.93-x,z),v,hb*.13+.4,uS1.x);
 float n1=n2(wq*.085),n2_=n2(wq*.34+7.),n3_=n2(R2*wq*.9),foam=0.,pale=0.,calm=0.;
 // the bow: the water climbs up the stem, falls over to both sides as one white roll and is torn into lace behind it
 float hgt=0.;{vec4 B=bow(vL,hl,hb,sc);if(B.w>.004){hgt=B.w;const float e=.35;g+=vec2(bow(vL+vec2(e,0.),hl,hb,sc).w-bow(vL-vec2(e,0.),hl,hb,sc).w,bow(vL+vec2(0.,e),hl,hb,sc).w-bow(vL-vec2(0.,e),hl,hb,sc).w)/(2.*e);}
  float back=hl+1.2*sc-x;if(back>0.&&B.z<5.){float d=B.x+(n1-.5)*(1.+back*.05)+(n2_-.5)*(.9+back*.014),wd=B.y,roll=exp(-pow(max(d*1.2,-d*.42)/wd,2.)),in_=smoothstep(wd*.4,-wd*.4,d)*smoothstep(-.6,.3,out_);
   foam+=uS1.y*(roll*(.92*exp(-B.z*.9)+.30*exp(-B.z*.4))*(.55+.75*n3_)+in_*exp(-B.z*1.15)*(.20+.62*n2_*n2_+.25*n1));pale+=uS1.y*exp(-B.z*.8)*(in_*.85+.55*roll);}}
 // along the side: a seam of foam that lags behind, wider towards the stern
 if(x<hl&&x>-hl-2.){float t=(hl-x)/(2.*hl),wd=(.7+2.2*t)*sc*(.45+1.1*n1),sm=n2(vec2(wq.x*.045,z*.6));foam+=smoothstep(wd*1.6,0.,out_)*smoothstep(-1.5,-.2,out_)*(.10+.75*smoothstep(.30,.85,sm*.6+n2_*.4))*uS1.z;float o2=out_-(2.5+9.*t)*sc*(.7+.8*n1);foam+=.26*exp(-pow(o2/(.8+1.6*t),2.))*smoothstep(.45,.75,n2(wq*vec2(.05,.35)+3.))*uS1.z;pale+=.4*smoothstep(5.*sc,0.,out_)*sm*uS1.z;
  // right at the plates it never lies still: a white lip that swells and sinks as it runs aft, torn threads that come loose from it
  {float s1=n2(vec2(wq.x*.115,uT*.32)),s2=n2(vec2(wq.x*.41,uT*.55+z*.3)),wl=(.9+2.3*t)*sc*(.30+1.7*s1*s1+.6*s2),lp=smoothstep(wl*1.5,wl*.25,out_)*smoothstep(-1.8,-.4,out_),th=smoothstep(.52,.78,n2(vec2(wq.x*.055,out_*.42-.03*wq.x))*.6+n3_*.4)*smoothstep((5.+9.*t)*sc,1.*sc,out_)*smoothstep(-.6,.4,out_);
   foam+=uS1.z*(lp*(.80+.55*s2)+.72*th);pale+=uS1.z*(.55*lp+.45*smoothstep((3.+7.*t)*sc,0.,out_)*(.4+.8*s1));}calm+=.5*smoothstep(9.*sc,0.,out_);}
 // behind the stern: the water of the screws boils up white, then a smooth pale lane with torn streaks that thins out for a long way
 float bk=-hl+2.-x;
 if(bk>-4.){float b0=max(bk,0.),mz=z+(n2(vec2(wq.x*.011,3.))-.5)*min(b0*.05,9.),wd=hb*.62+(1.05*sqrt(b0)+.012*b0)*sc,q=abs(mz)/wd,on=smoothstep(-4.,3.,bk);
  // clouds of foam that turn over and are drawn out along the way: two sizes of whirls, bent by one another
  vec2 u=vec2(wq.x*.030,mz*.085)+1.1*vec2(n2(wq*vec2(.031,.06)+3.),n2(wq*vec2(.027,.07)+21.));float s1=n2(u*vec2(1.,2.1)+5.),s2=n2(u*vec2(2.6,5.)+vec2(1.3,9.)),s3=n2(vec2(wq.x*.13,mz*.34)+1.4*s1),st=mix(.5,s1*.45+s2*.33+s3*.22,1.-smoothstep(4.,18.,px)),near=exp(-b0/(hl*.30+12.)),mid=exp(-b0/(hl*1.1+46.)),far=exp(-b0/(hl*4.+200.));
  float ed=exp(-pow((q-.98-.25*(s1-.5))*4.4,2.)),co=exp(-q*q*1.5);
  foam+=uS1.z*on*(co*(.95*near*(.55+.75*st)+.62*mid*smoothstep(.40,.72,st))+.46*ed*mid*smoothstep(.36,.66,s2*.6+s3*.4)+far*(.20*co+.16*ed)*smoothstep(.48,.72,st));
  pale+=uS1.z*on*co*(1.0*near+(.35+.5*st)*mid+.22*far);calm+=on*exp(-pow(q*.86,4.))*(1.-.75*near)*far;
  float bo=near*exp(-q*q*1.6)*on*(1.-smoothstep(.8,3.5,px));if(bo>.01){vec3 e=n2d(wq*vec2(.5,.62)+vec2(0.,uT*.6)),h=n2d(R2*wq*1.5-uT*.8);g+=bo*(e.yz*.22+h.yz*.10);}}
 if(uTurn.x>0.&&x<-hl){float k=1.-smoothstep(uTurn.y,uTurn.z,-hl-x+44.*(n2(wq*.015+5.)-.5));foam*=k;pale*=k;calm*=k;g*=k;}
 // the shadow: several rays towards the sun, a little apart
 float sh=0.;{vec3 d=uSunL+1e-4;float wb=(n2_-.5)*2.4;for(int i=0;i<5;i++){float f=float(i)-2.;vec3 o=vec3(x+f*.9,0.,z+f*1.1+wb);sh+=.2*max(box(o,d,vec3(-hl,0.,-hb*.94),vec3(hl*.82,hh,hb*.94)),box(o,d,vec3(uTop.x,hh,-uTop.w),vec3(uTop.y,uTop.z,uTop.w)));}}
 float ed=1.;a=vec4(uAt.zw*g.x+uR*g.y,clamp(foam,0.,1.3),clamp(pale,0.,1.));b=vec4(sh,clamp(calm,0.,1.),hgt,1.);}`;
SHIPS.WASH={   // speed that shapes the waves (m/s), height of the waves (m), foam at the bow, foam of the wake
 white:[8.2,.62,1,1],box:[7.4,.75,1.05,1],classic:[7.8,.6,1,.95],tanker:[5,0,.10,.10],tug:[4.6,.42,.9,.8],sail:[3.0,.16,.45,.35],fisher:[3.4,.22,.6,.5]};
SHIPS.onWater=function(f,o){this.init();const cam=o.cam,R=this.wr||={wash:new RT(W,H,2),mir:new RT(W>>1,H>>1,2,{mips:true,depth:true})},list=this.list(f);
 this.pwash||=new Prog('wash',FS_WASH,VS_WASH);
 // the mirror image: drawn from below the water
 {const e=o.U.uEye,U={...o.U,uVP:mirrorVP(cam),uEye:[e[0],-e[1],e[2]]};R.mir.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.disable(gl.BLEND);this.p.use({...U,...o.fog,uSun:SUN_D,uNames:this.names,uGirl:[0,-99,0],uMirr:1});
  for(const q of list){if(q.K.fl)continue;const{p,d,r,v}=q.P;this.p.set('uM',new Float32Array([d[0],0,d[2],0, 0,1,0,0, r[0],0,r[2],0, p[0],0,p[2],1]));this.p.set('uShift',[0,0,0]);this.p.set('uTopH',q.K.S.H);this.p.set('uKind',q.row[0]==='white'?0:q.row[0]==='box'?2:1);q.K.m.draw();}
  this.p.set('uMirr',0);FLEET.draw(list,f,{...U,...o.fog,uSun:SUN_D,uGirl:[0,-99,0]},1);for(const t of R.mir.tex){gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D);}}
 // the wash
 {const k=1/WASH_W,m=cam.vp,vp=m.map((x,i)=>i%4<2?x*k:x);R.wash.bind([0,0,0,0]);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  for(const q of list){const{p,d,r}=q.P,S=q.K.S,w=this.WASH[q.row[0]],hl=S.L,hb=S.B*2,ln=min(2400,hl*6+500),wd=hb+60+.36*(ln+2*hl)*.8;
   this.pwash.use({uVPw:vp,uAt:[p[0],p[2],d[0],d[2]],uR:[r[0],r[2]],uBox:[-hl-ln,-wd,hl+hb+14,wd],uS0:[hl,hb,w[0],S.H*2],uS1:[w[1],w[2],w[3],clamp(.8/(S.H+.8))],uTop:[S.S[0]*2,S.S[1]*2,S.S[2]*2,S.S[3]*2],uSunL:[SUN_D[0]*d[0]+SUN_D[2]*d[2],SUN_D[1],SUN_D[0]*r[0]+SUN_D[2]*r[2]],uT:f/30,uTurn:this.turn(q.row,hl,2),uWay:q.P.s*2});this.q.draw();}
  gl.disable(gl.BLEND);}
 return R;};
