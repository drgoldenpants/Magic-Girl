// ---------- link of the journey: a thundercloud that stands over the evening sea. She sees it tower ahead of her, flies in at its foot and climbs up a shaft in it, out over its own anvil ----------
// It is a solid thing in the world of the sea (scene M), in its units: a billowing tower on a dark base, a flat anvil in the last light, a curtain of rain below, lightning deep inside.
// The shaft goes along her true way, so the evening sky at its upper end stays in sight all the time; windows in its walls show the sea. The cloud stays the same solid thing past the change of the worlds:
// the way beyond it is carried on in the axes of the sea world. Near the change its own evening sky and sea lie behind it (uBg), the same for both worlds.
const FS_THUNDER=`in vec2 uv;out vec4 o;uniform sampler3D uNoi;uniform sampler2D uDep;uniform vec3 uO,uC,uSun;uniform mat4 uR;uniform highp sampler3D uBil;uniform float uF,uAsp,uT,uH,uIn;uniform vec2 uE;uniform vec4 uFl[5],uW[8],uHo[4];uniform vec3 uHd[4],uTop,uLn;
const float HB=5.;
float sm(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
// how far from her way (uW: places on it, w how wide the shaft is there) and from the windows (uHo: where they begin, how wide; uHd: which way they look out)
float shaft(vec3 p){float m=99.;for(int i=0;i<7;i++){vec3 a=uW[i].xyz,b=uW[i+1].xyz-a,v=p-a;float k=clamp(dot(v,b)/dot(b,b),0.,1.);m=min(m,length(v-b*k)-mix(uW[i].w,uW[i+1].w,k));}
 for(int i=0;i<4;i++){vec3 v=p-uHo[i].xyz;float k=max(dot(v,uHd[i]),0.);m=min(m,length(v-uHd[i]*k)-uHo[i].w*(.7+.022*k));}return m;}
// way to its surface (below 0: inside). det: how fine
float body(vec3 p,int det){vec3 q=p-uC-uLn*max(p.y-HB,0.);float y=p.y/uH,r=length(q.xz);
 float w=mix(30.,19.,smoothstep(.06,.42,y))+5.*smoothstep(.45,.70,y),b=max(r-w,HB-p.y);b=max(b,p.y-uH*.93);
 vec2 e=q.xz-vec2(14.,-4.);float ra=length(e*vec2(.80,1.)),th=uH*(.105*(1.-smoothstep(10.,66.,ra))+.012),an=max(abs(p.y-uH*(.865+.05*smoothstep(20.,60.,ra)))-th,ra-62.);
 float s=sm(b,an,9.),up=smoothstep(.70,.86,y),hl=shaft(p);{float k=clamp(.5+.5*(s+hl)/6.,0.,1.);s=mix(s,-hl,1.-k)+6.*k*(1.-k);}if(s>13.)return s-8.;
 vec3 u=p+vec3(0.,-uT*.02,0.);float n=textureLod(uNoi,u/vec3(46.,40.,46.)+.13,0.).r;s-=(n-.42)*mix(mix(21.,7.,up),9.,smoothstep(16.,4.,hl));if(det<1)return s;
 float m=textureLod(uNoi,u/vec3(17.,15.,17.)+.41,0.).r;s-=(m-.42)*mix(7.5,3.,up);if(det<2)return s;
 float g=textureLod(uNoi,u/vec3(6.3,5.6,6.3)+.77,0.).r,h=textureLod(uNoi,u/7.+.2,0.).g;s-=(g-.42)*mix(2.8,1.4,up)+(h-.4)*.9;if(uE.x<=0.||s>3.2||s<-3.)return s;
 // out over the anvil (uE.x: 0 to 1): small round heads on it, as on the clouds she flies over from here on
 vec3 k=textureLod(uBil,u.yzx/15.+.23,0.).rgb-.62,k2=textureLod(uBil,u/5.2+.61,0.).rgb-.62;return s-uE.x*(dot(k,vec3(2.6,1.6,.9))+k2.g*.55);}
void main(){vec3 rd=normalize(mat3(uR)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.));o=vec4(0.);float z=texture(uDep,uv).z,end=uIn<.5&&z>0.&&z<3000.?z:400.;
 vec3 hj=fract(vec3(gl_FragCoord.xyx)*.1031);hj+=dot(hj,hj.yzx+33.33);float j=fract((hj.x+hj.y)*hj.z);
 // through the round room it fills
 vec3 c0=uC+uLn*uH*.45+vec3(8.,uH*.45,-2.),oc=uO-c0;float B=dot(oc,rd),D=B*B-dot(oc,oc)+90.*90.;if(D<=0.)return;D=sqrt(D);float t=max(-B-D,0.)+j*.5,t1=min(-B+D,end),T=1.;vec3 C=vec3(0.);
 float mu=max(dot(rd,uSun),0.),fw=pow(mu,4.);
 for(int i=0;i<96&&t<t1&&T>.015;i++){vec3 p=uO+rd*t;float s=body(p,2);if(s>0.){t+=max(s*.62,.22+.004*t);continue;}
  float st=.36+.013*t,d=smoothstep(0.,1.1,-s)*smoothstep(.8,7.,t),a=1.-exp(-d*st*1.15);
  // the low sun: how much cloud lies between here and it
  float dep=max(-body(p+uSun*1.4,1),0.)*.9+max(-body(p+uSun*4.5,1),0.)*.7+max(-body(p+uSun*12.,0),0.)*.35,li=exp(-dep*.42),y=clamp(p.y/uH,0.,1.);
  float sky=.35+.65*smoothstep(.05,1.,y),hol=clamp(1.+s*.16,.35,1.),top=clamp(.5+.12*(body(p+vec3(0.,2.6,0.),1)-s),0.,1.);
  vec3 c=mix(vec3(.060,.056,.135),vec3(.30,.27,.47),sky*hol*(.30+.70*top));
  c+=mix(vec3(1.,.56,.38),vec3(1.,.76,.54),smoothstep(.25,1.,y))*li*(.42+.62*fw)*mix(.65,1.,hol);          // peach where the last light reaches it, brightest at its thin edges towards the sun
  c+=vec3(.50,.27,.27)*smoothstep(.72,.90,y)*(1.-top)*.55;                                                   // the anvil is lit from below
  c+=vec3(.40,.27,.23)*exp(-length(p-uTop)*.030)*hol*(.45+.55*top);c+=vec3(.150,.088,.092)*hol*smoothstep(26.,4.,shaft(p));c+=vec3(.170,.092,.088)*exp(-t*.055)*(.5+.5*top);   // what is close to her takes the light of the opening
    // the evening light falls in at the upper end of the shaft
  for(int k=0;k<5;k++)if(uFl[k].w>0.){vec3 e=p-uFl[k].xyz;c+=vec3(.70,.66,1.)*uFl[k].w*(1.5*exp(-length(e)*.13)+.25*exp(-length(e)*.045));}
  // and the light of the clouds up there: violet from below, cream where the sun gets in
  if(uE.y>0.){float lt=clamp(li*(.55+.45*hol)*(.72+.5*fw)+.10*top,0.,1.);c=mix(c,mix(mix(vec3(.36,.29,.56),vec3(.60,.50,.72),hol*.55+.45*top),vec3(.95,.88,.81),lt),uE.y*.92);}
  c=mix(c,vec3(.33,.31,.50),(1.-exp(-t*.0016)));C+=T*a*c;T*=1.-a;t+=st;}
 // the rain under it: a grey curtain down to the sea, in slanting strands
 {vec2 q=uO.xz-uC.xz,h=rd.xz;float hh=max(dot(h,h),1e-4),b=dot(q,h)/hh,e=b*b-(dot(q,q)-27.*27.)/hh;if(e>0.){e=sqrt(e);float ta=max(-b-e,0.),tb=min(-b+e,end);if(tb>ta){float tm=mix(ta,tb,.3),y=uO.y+rd.y*tm;vec3 p=uO+rd*tm;float az=atan(p.x-uC.x+(p.y)*.35,p.z-uC.z),st=textureLod(uNoi,vec3(az*1.9,p.y*.006+uT*.004,.3),0.).r*.6+textureLod(uNoi,vec3(az*5.7,p.y*.012+uT*.01,.7),0.).r*.4;
   float a=(1.-exp(-(tb-ta)*.050*smoothstep(.22,.62,st)))*smoothstep(HB+5.,HB-1.,y)*.88;C+=T*a*vec3(.150,.142,.265);T*=1.-a;}}}
 float A=clamp((1.-T)*1.015,0.,1.);o=vec4(min(C/max(1.-T,1e-4),vec3(1.))*A,A);}`;
// the sea of clouds beyond, sharp, behind the thundercloud: first only in the opening at the end of the shaft, then all round
const FS_THBG=`in vec2 uv;out vec4 o;uniform sampler2D uS;uniform mat4 uR;uniform vec3 uO,uTop;uniform float uF,uAsp,uBg,uBh;void main(){vec3 d=normalize(mat3(uR)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.));float a=max(uBg,uBh*smoothstep(.955,.985,dot(d,normalize(uTop-uO))));o=vec4(texture(uS,uv).rgb*a,a);}`;
VEILS.thunder={
 IN:-34,   // picture (from the change) in which she passes its front
 // one flight through both worlds. The cloud stands in the axes of the sea world; the world above the clouds (62b_master.js) is laid to it at the place where the sea world's own way ends, K of its units to one here.
 // Up to IN-2 she is seen by the camera of the sea, from the change on by that of the clouds, in between the one goes over into the other while the walls of the shaft hide both worlds but for the opening
 K:1.36,AT:-8,
 sea(x,L){const F=journeyFlight(L.j),T=JT(),e=-L.hold/2-3,at=u=>camBetween(F.w,clamp(T.cut[L.j]+u-F.a,0,F.N)),m=at(min(x,e));if(x>e){const q=at(e-1);for(const i of[12,13,14])m[i]+=(m[i]-q[i])*(x-e);}return m;},
 top(x,L){return this.own(JT().cut[L.j]+x).w;},get own(){return this.o_||=MASTER.cam;},
 // the world above the clouds in the axes of the sea world: a turn about the vertical and a shift
 lay(L){if(this.Y)return this.Y;const keep=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;const a=this.sea(this.AT,L),b=this.top(this.AT,L),h=w=>Math.atan2(-w[8],w[10]),R=M.ry(-(h(a)-h(b)+rad(this.TURN))),o=M.dir(R,b.slice(12,15)).map(v=>v/this.K);[CAMX,CAMO,SWING]=keep;return this.Y={R,Ri:M.invRigid(R),o:[a[12]-o[0],a[13]-o[1],a[14]-o[2]]};},
 TURN:18,
 to(w,L){const Y=this.lay(L),m=M.mul(Y.R,[...w.slice(0,12),0,0,0,1]),p=M.dir(Y.R,w.slice(12,15));[0,1,2].forEach(k=>m[12+k]=p[k]/this.K+Y.o[k]);return m;},
 from(m,L){const Y=this.lay(L),w=M.mul(Y.Ri,[...m.slice(0,12),0,0,0,1]),p=M.dir(Y.Ri,[0,1,2].map(k=>(m[12+k]-Y.o[k])*this.K));[0,1,2].forEach(k=>w[12+k]=p[k]);return w;},
 cam(x,L){const m=sstep(this.IN-4,0,x);if(m<=0)return this.sea(x,L);const keep=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;const b=this.to(this.top(x,L),L);[CAMX,CAMO,SWING]=keep;if(m>=1)return b;const a=this.sea(x,L);return unquat(slerp(quat(a),quat(b),m),[12,13,14].map(i=>mix(a[i],b[i],m)));},
 lens(x,L){return mix(journeyFlight(L.j).F1,1.30,sstep(this.IN-4,0,x));},
 // the real cloud sea, as it will be, is drawn ahead of her with this very camera (62_journey.js): it stands in the opening of the shaft all the time
 // While only the opening shows it (up to picture FULL, where the near wall rushes out of the picture) its clouds are drawn at half size, then as sharp as they will be
 FULL:-29,
 ahead(x,L){if(x<-52||x>9.01)return false;if(x<this.FULL){const S=SCENES.S,T=S.targets;this.back=()=>{S.targets=T;this.back=null;};S.targets=()=>T.call(S,5460);}const own=this.own,c=JT().cut[L.j];this.day=DAY.on;DAY.on=0;MASTER.cam=n=>{const u=n-c;if(u>=0)return own(n);const k=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;const w=this.from(this.cam(u,L),L),q=mkCam([...w.slice(0,12),0,0,0,1],w.slice(12,15),this.lens(u,L),.12,60000);[CAMX,CAMO,SWING]=k;return q;};return true;},
 set next(t){if(this.back)this.back();this.real=t;MASTER.cam=this.own;DAY.on=this.day;},
 // the sun: the one of the sea, inside the cloud it goes over into the one above the clouds
 sun(x,L){const a=SUNS.M(),m=sstep(-46,-8,x);return m<=0?a:V.norm(V.mix(a,M.dir(this.lay(L).R,ABOVE.sun(MASTER.F0)),m));},
 set(L){if(this.G)return this.G;const P=x=>this.cam(x,L).slice(12,15),p=P(this.IN),q=P(this.IN-22),d=V.norm([p[0]-q[0],0,p[2]-q[2]]),C=[p[0]+d[0]*27,0,p[2]+d[2]*27],r=[-d[2],0,d[0]],W=[-50,-40,-28,-16,-4,8,22,60].map((x,i)=>[...P(x),[21,20,17,13,11,13,20,30][i]]),e=P(8),l=V.norm([e[0]-C[0],0,e[2]-C[2]]),look=(x,a,b)=>{const w=this.cam(x,L),f=[-w[8],-w[9],-w[10]],s=[-f[2],0,f[0]];return V.norm([f[0]+s[0]*a,f[1]+b,f[2]+s[2]*a]);},
  ho=[[-24,.8,-.40,5],[-16,0,.02,6],[-8,-.5,-.10,8],[-2,.35,-.12,11]];
  return this.G={C,Ln:[l[0]*.55,0,l[2]*.55],W:W.flat(),top:P(6),Ho:ho.flatMap(([x,,,w])=>[...P(x),w]),Hd:ho.flatMap(([x,a,b])=>look(x,a,b))};},
 // lightning inside: place in it (right, up, towards her), when; each swells over 9 pictures and dies away over some 25, never a flash, well over a second apart
 fires:[[-150,-9,24,9],[-112,11,33,8],[-74,-3,17,13],[-30,16,26,4],[4,-18,34,-8]],
 draw(x,L,J){if(x<=-168||x>=68)return null;if(x<-52)this.real=null;const p=this.p||=new Prog('thunder',FS_THUNDER),rt=x>=-6/* out of it: at full size */?this.rl||=new RT(W,H,1):this.rt||=new RT(W>>1,H>>1,1),so=x>=-6?this.sl||=new RT(W,H,1):this.so||=new RT(W>>1,H>>1,1),G=this.set(L),C=G.C,w=this.cam(x,L),fl=new Float32Array(20);
  this.fires.forEach(([a,r,u,f],k)=>{const s=x-a,e=s<0?0:sstep(0,9,s)*exp(-max(s-9,0)/12);fl.set([C[0]+r,u,C[2]+f,.4*e],k*4);});
  rt.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(p,{uNoi:cloudTile(),uBil:ABCLOUD.bil||cloudTile(),uE:[sstep(-34,-12,x),sstep(-18,10,x)],uDep:POST.dep||POST.env.tex[1],uO:[w[12],w[13],w[14]],uR:[...w.slice(0,12),0,0,0,1],uC:C,uSun:this.sun(x,L),uF:this.lens(x,L),uAsp:ASP,uT:x+170,uH:55,uFl:fl,uW:G.W,uHo:G.Ho,uHd:G.Hd,uTop:G.top,uLn:G.Ln,uIn:x>-20?1:0});
  so.bind();fsq(VEILS.cloud.sp||=new Prog('vsoft',FS_VSOFT),{uC:rt.tex[0]});
  const top={tex:so.tex,van:[.5,.5],rad:0,dull:1};if(J.leg!==L.j||!this.real)return[top];const bg=this.bt||=new RT(W,H,1);bg.bind();fsq(this.bp||=new Prog('thbg',FS_THBG),{uS:this.real,uR:[...w.slice(0,12),0,0,0,1],uO:[w[12],w[13],w[14]],uTop:G.top,uF:this.lens(x,L),uAsp:ASP,uBg:sstep(-40,-24,x),uBh:sstep(-52,-42,x)});return[{tex:bg.tex,van:[.5,.5],rad:0,dull:1+9*sstep(-46,-26,x)/* the sun and the bright clouds stand there as they will be after the change */},top];}};
