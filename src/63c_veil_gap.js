// ---------- from the clouds down to the city: no veil. The billows she dives at tear open on her line, and through the tear lies the real city (scene E, drawn from her place in it).
// The tear stands still in the world: it only grows because she comes nearer, its walls pass her on all sides, and when the last of them is out of the picture nothing but the city is left ----------
const FS_GAP=`in vec2 uv;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;uniform sampler2D uS;uniform sampler3D uNoi,uHd;uniform mat4 uCamM;uniform vec3 uN,uA,uB,uLit,uSh;uniform vec2 uVan;uniform float uF,uAsp,uD,uR,uOpen,uPre,uMist;
float n3(vec3 q){return texture(uNoi,q).r;}
void main(){vec3 d=normalize(mat3(uCamM)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.));float dn=dot(d,uN);if(dn<.05){oC=oV=vec4(0.);return;}vec2 q=vec2(dot(d,uA),dot(d,uB))/dn;
 vec3 glow=vec3(1.,.40,.15);float cw=1.-(uMist+.30*(1.-exp(-uD*.022)));vec3 c=uSh*(1.-cw);float wall=0.,h0=1.,re=0.;
 // the colour of the billows round the tear: read from the picture of the clouds, a little farther out on the same side
 vec2 dir=(uv-uVan)*vec2(uAsp,1.);float dl=max(length(dir),1e-4),rs=uR*uF*.5/max(uD,.8);dir/=dl;vec3 near=vec3(0.);if(abs(length(q*uD)-uR)<uR*.4+22.){vec2 nd=vec2(-dir.y,dir.x);for(int i=0;i<9;i++){vec2 o=uVan+(dir*min(max(dl,rs*1.05)*(1.06+.08*float(i/3)),.62)+nd*(float(i%3)-1.)*.13)/vec2(uAsp,1.);near+=texture(uS,clamp(o,.06+.02*float(i%3),.94-.02*float(i/3))).rgb/9.;}}near=mix(near,uLit,.35);
 // the walls of the tear, from its foot up to the open top
 if(abs(length(q*uD)-uR)>uR*.3+7.){h0=step(uR,length(q*uD));}else for(int k=11;k>=0;k--){float t=float(k)/11.,D=uD+t*6.;vec2 p=q*D;p+=(vec2(n3(vec3(p*.05,.3+t*.5)),n3(vec3(p*.05+.5,.7+t*.5)))-.5)*3.;float n=(n3(vec3(p*.036+3.,.21+t*.25))-.5)*9.+(n3(vec3(p*.10,.57+t*.7))-.5)*4.6+(n3(vec3(p*.27,.13+t*1.6))-.5)*2.2;
  float fi=n3(vec3(p*.8,.63+t*3.))-.5,R=uR*(1.-.10*t),r=length(p*vec2(.86,1.12))+(n+fi*.7)*min(1.,uR*.26),h=smoothstep(R-1.1,R+1.0,r);if(k==0){h0=h;break;}
  float b=n3(vec3(p*.10+vec2(.07,-.10),.57+t*.7))-n3(vec3(p*.10,.57+t*.7));
  vec3 w=near*(1.-.62*smoothstep(0.,.8,t))*(1.+1.7*b+.45*fi);w+=glow*(.015+.15*t*t)*exp(-max(r-R,0.)*.5);c=mix(c,max(w,0.),h*.55);cw*=1.-h*.55;wall=max(wall,h);}
 float al=(1.-h0)*uOpen;vec2 p=q*uD;float g=uPre*exp(-dot(p,p)/(18.+uR*uR*2.2))*(.55+.9*n3(vec3(p*.16,.57)));
 // the billows round it, close to: heads and folds, lit from the side of the sun, on the same place in the world as the tear
 vec2 pp=q*(uD+7.);pp+=(vec2(n3(vec3(pp*.05,.4)),n3(vec3(pp*.05+.5,.8)))-.5)*5.;float rel=0.,ht=0.,am=1.,fq=.0120;vec2 sd=vec2(-.55,.83);
 // round heads of three sizes on one another: bright where they turn to the sun, in shade on the other side and in the folds between them
 for(int i=0;i<4;i++){float z=.13+.21*float(i),h_=textureLod(uHd,vec3(pp*fq+float(i)*.37,z),0.).r;rel+=am*(h_-textureLod(uHd,vec3((pp+sd*.030/fq)*fq+float(i)*.37,z),0.).r);ht+=am*(h_-.47);am*=.60;fq*=2.2;}
 float re2=rel*2.1+ht*.95,kk=smoothstep(.45,1.,uPre)*smoothstep(.05,.4,dn)*(1.-al)*(1.-smoothstep(60.,150.,uD/dn))*.85,hi=smoothstep(-.12,.85,re2)*kk*.72,lo=smoothstep(-.02,.45,-re2)*kk*.95;
 oC=vec4(c*al+glow*g*.16*(1.-al)+uLit*1.7*hi+uSh*.52*lo,al+hi*.55+lo*.9);float st=max(al,min(kk*1.1,.85));oV=vec4(cw*al,al>.01?mix(1.,wall,al):1.,st,1.);}`;
// the cloud at half size laid over the sharp city
const FS_GAP2=`in vec2 uv;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;uniform sampler2D uC,uV,uA,uW;uniform vec2 uVan;uniform float uD;void main(){vec4 a=texture(uA,uv),w=texture(uW,uv),v=texture(uV,uv);oC=vec4(a.rgb+texture(uC,uv).rgb*w.x,a.a);vec2 vw=(uv-uVan)*.18/max(uD,1.);oV=vec4(mix(v.xy,vw,w.y)*w.z,mix(v.z,900.,w.y)*w.z,w.z);}`;
const FS_GMIST=`in vec2 uv;out vec4 o;uniform vec4 uM;void main(){o=vec4(uM.rgb*uM.a,uM.a);}`;
// rags of cloud under the deck: layers that stand still across her way, thick outside, open in the middle; she falls through them one after the other (axes and measure as in the tear: pictures of her way)
const FS_GRAG=`in vec2 uv;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;uniform sampler3D uNoi;uniform mat4 uCamM;uniform vec3 uEye,uO,uN,uA,uB,uLit,uSh;uniform vec4 uK;uniform vec2 uVan;uniform float uF,uAsp,uV1,uAl;
float n3(vec3 q){return texture(uNoi,q).r;}
void main(){vec3 d=normalize(mat3(uCamM)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.));float dn=dot(d,uN),A=0.,Dl=900.;vec3 C=vec3(0.);if(dn>.08)for(int k=3;k>=0;k--){float z=dot(uO-uEye,uN)/uV1+uK[k];if(z<.4)continue;vec3 r=(uEye-uO)/uV1+d*(z/dn)-uN*uK[k];vec2 p=vec2(dot(r,uA),dot(r,uB));float l=length(p),s=float(k)*.23+.09,ho=9.+3.*float(k);if(l<ho*.4||l>150.)continue;
  p+=(vec2(n3(vec3(p*.05,s+.3)),n3(vec3(p*.05+.5,s+.7)))-.5)*4.;float a1=n3(vec3(p*.022,s)),a2=n3(vec3(p*.066,s+.4)),a3=n3(vec3(p*.19,s+.1)),a4=n3(vec3(p*.53,s+.8)),h=a1*.50+a2*.29+a3*.15+a4*.08;
  float a=smoothstep(.505,.63,h+.10*smoothstep(ho*.6,ho*3.,l)-.10*smoothstep(ho*1.4,ho*.5,l))*smoothstep(.4,7.,z)*uAl;if(a<.003)continue;
  float b=(a2-n3(vec3(p*.066+vec2(-.05,.07),s+.4)))*1.3+(a3-n3(vec3(p*.19+vec2(-.06,.08),s+.1)))*.8+(a4-.5)*.35;vec3 c=mix(uSh,uLit,clamp(.36+3.4*b,0.,1.25))+vec3(1.,.42,.16)*.10*clamp(.3-2.2*b,0.,1.);c=mix(c,uSh,1.-exp(-z*.012));a*=.86;C=C*(1.-a)+c*a;A=A*(1.-a)+a;Dl=mix(Dl,z,a);}
 vec2 vw=(uv-uVan)*.36/max(Dl,1.);oC=vec4(C,A);oV=vec4(vw*A,900.*A,A);}`;
const GAP={X0:-84,RAG:[7,19,33,50],
 rags(cam,x){if(!(x>-60&&x<50))return;const v=this.v1||=(()=>{const j=LINKS.findIndex(l=>l.type==='gap'),B=journeyFlight(j+1),N=V.norm(B.v[0]),A=V.norm(V.cross(N,[0,1,0]));return{N,A,B:V.cross(A,N),O:[12,13,14].map(i=>B.w[0][i]),l:V.len(B.v[0])};})(),e=M.dir(M.invRigid(cam.w),v.N);
  gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);fsq(this.pr||=new Prog('grag',FS_GRAG),{uNoi:cloudTile(),uCamM:cam.w,uEye:cam.pos,uO:v.O,uN:v.N,uA:v.A,uB:v.B,uV1:v.l,uK:this.RAG,uF:cam.F,uAsp:ASP,uLit:[.36,.17,.42],uSh:this.SH,uAl:1-sstep(30,50,x),uVan:[e[0]/-e[2]*cam.F/ASP*.5+.5,e[1]/-e[2]*cam.F*.5+.5]});gl.disable(gl.BLEND);},SH:[.150,.080,.285],
 // the light and the colours she had above the clouds stay on her for a moment and go over into those of the city
 onHer(f,cam,L,it){const k=cityDown(f);if(!k)return L;const S=ABOVE.light(ABOVE.B),o={...L},A=RLOOK.D(713),l={...it.look},v3=v=>Array.isArray(v)?v:[v,v,v],col=(n,b)=>{o[n]=V.mix(L[n],b,k);},ky=A.key;
  for(const n of['uSky','uHor','uGnd'])col(n,S[n]);if(ky){o.uSun=V.norm(V.mix(L.uSun,V.norm(M.dir(cam.w,ky.slice(0,3))),k));col('uSunC',V.mul(ky[4]||[1,.86,.72],ky[3]));col('uL2C',[0,0,0]);col('uL3C',[0,0,0]);}
  for(const n of['amb','face','pack','straw','dress','hair','bow','skin'])if(l[n]!=null||A[n]!=null)l[n]=V.mix(v3(l[n]??1),v3(A[n]??1),k);l.hairSun=mix(l.hairSun??1,A.hairSun??1,k);
  o.uEnvI=mix(L.uEnvI,.62,k);it.look=l;it.lit=null;return o;},
 // lilac air under the clouds; it clears while she falls
 mist:x=>.40*(1-sstep(-4,140,x)),
 veil(c,m,rt=POST.env){if(m<.004)return;rt===POST.env?rt.bind():(gl.bindFramebuffer(gl.FRAMEBUFFER,rt.fb),gl.viewport(0,0,rt.w,rt.h));gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);fsq(this.pm||=new Prog('gmist',FS_GMIST),{uM:[...c,m]});gl.disable(gl.BLEND);gl.drawBuffers(rt.at);},
 under(f,cam){if(JOURNEY&&!(JX&&JX.peek)&&f<CITY.E0+142){this.veil(this.SH,this.mist(f-CITY.E0));POST.env.bind();this.rags(cam,f-CITY.E0);}},
 // her place in the city x pictures before the change: back along the way she comes down
 cam(j,x){const q=journeyView(j,x),B=journeyFlight(j+1),w=M.mul(B.w[0],q.rel),p=B.w[0],v=B.v[0],keep=[CAMX,CAMO,SWING],F=VEILS.rain.lens(x,q.L||LINKS[j],LINKS[j].hold/2)||q.F;CAMX=CAMO=SWING=null;const c=mkCam([...w.slice(0,12),0,0,0,1],[12,13,14].map((i,k)=>p[i]+v[k]*x),F,.12,9000);[CAMX,CAMO,SWING]=keep;return c;},
 draw(sky){const l=JX&&!JX.peek&&JX.seen.find(q=>q.L.type==='gap');if(!l||l.x>=0||l.x<this.X0)return;const j=l.L.j,x=l.x,B=journeyFlight(j+1),cam=this.cam(j,x),pc=this.cam(j,x-.36),P=POST,E=SCENES.E,open=sstep(-70,-52,x);
  const N=V.norm(B.v[0]),A=V.norm(V.cross(N,[0,1,0])),e=M.dir(M.invRigid(cam.w),N),van=[e[0]/-e[2]*cam.F/ASP*.5+.5,e[1]/-e[2]*cam.F*.5+.5],uR=2.0+9.5*glide5(-72,-22,x)+6*sstep(-20,0,x),uD=1.2-x;
  // the city is only drawn where the tear can be
  E.targets();if(open>0){const f=CITY.E0+x,rr=(uR*1.35+5)*cam.F/(2*uD)/max(.3,-e[2])**2,cut=(w,h,flip)=>{const y=flip?1-van[1]:van[1],x0=clamp(floor((van[0]-rr/ASP)*w),0,w),x1=clamp(Math.ceil((van[0]+rr/ASP)*w),0,w),y0=clamp(floor((y-rr)*h),0,h),y1=clamp(Math.ceil((y+rr)*h),0,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(x0,y0,max(1,x1-x0),max(1,y1-y0));};
   E.mr.bind([0,0,0,1]);cut(W>>1,H>>1,0);E.world(f,E.mirror(cam),E.mirror(pc),'mirror');gl.disable(gl.SCISSOR_TEST);E.rt.bind([0,0,0,1]);cut(W,H,0);E.world(f,cam,pc,'main',E.mr.tex[0]);gl.disable(gl.SCISSOR_TEST);E.rt.resolve();gl.bindFramebuffer(gl.FRAMEBUFFER,E.rt.fb);gl.drawBuffers(E.rt.at);gl.viewport(0,0,W,H);/* the same order as after the change: the haze lies on the city, the rags float above it */this.veil(this.SH,this.mist(x),E.rt);this.rags(cam,x);}
  // between the billows it is already evening: the last light stays above
  this.veil(this.SH,.62*glide5(-62,-14,x));
  const w=W>>1,h=H>>1,Q=this.half||=new RT(w,h,2,{});if(Q.w!==w||Q.h!==h)Q.alloc(w,h);Q.bind([0,0,0,0]);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);
  fsq(this.p||=new Prog('gap',FS_GAP),{uS:SCENES.S.rt.tex[0],uMist:0,uNoi:cloudTile(),uHd:NOISE3,uCamM:cam.w,uF:cam.F,uAsp:ASP,uN:N,uA:A,uB:V.cross(A,N),uVan:van,uD,uR,uOpen:open,uPre:sstep(-84,-34,x),uLit:[.30,.14,.36],uSh:this.SH});
  P.env.bind();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);fsq(this.p2||=new Prog('gap2',FS_GAP2),{uC:E.rt.tex[0],uV:E.rt.tex[1],uA:Q.tex[0],uW:Q.tex[1],uVan:van,uD});gl.disable(gl.BLEND);}};
VEILS.gap={draw:()=>null};
