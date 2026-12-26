// ---------- the dust of the hard landing (world Z, 38z_night.js; drawn by NIGHTAIR.opts of 38za_night_air.js) ----------
// She catches the broom just above the path (picture HIT of the leg): a rolling ring of dust runs out over path and meadow, behind it stays a low cloud, and along the path lies what the straws have swept up while she braked.
// It is one soft volume, marched at half size. All its lumps are fixed to shapes that grow by themselves, so nothing scrolls or jumps; it is lit by the moon ahead, the lamps of the farm and the two lights of the spell. It thins out over more than two hundred pictures.
//  NIGHTDUST.draw(rt,f,cam,U,it) onto the finished picture, before the sparks (f: picture of the leg)   .age(f)   .front(f) how far the ring has come (m)   .MID its middle
const NIGHTDUST=(()=>{
 const N=NIGHTFALL,HIT=N.A+83,MID=[-.32,.55],exp=Math.exp,age=f=>f-HIT;
 const front=t=>t<=0?0:.25+12.5*(1-exp(-t/31))+.010*t,roll=t=>.20+.125*front(t)+.0020*max(0,t),high=t=>.35+1.35*(1-exp(-max(t,0)/30))+.0040*max(0,t);
 // the gust runs ahead of the dust: how far it has come (m), and what of it is felt at a place d metres away: a blow, then two or three swings
 const gust_=t=>t<=0?0:.3+17*(1-exp(-t/24)),felt=(t,d)=>{if(d>16.5||t<=0)return 0;const a=t+24*Math.log(max(1-max(d-.3,0)/17,.01));return a<=0?0:sstep(0,6,a)*exp(-a/24)*(1+.45*Math.sin(a*.24))*1.15/(1+d*.035);};
 // when she came past every two metres of the path (pictures of the leg)
 let WK=null;const wake=()=>WK||=(()=>{const o=new Float32Array(16);for(let i=0;i<16;i++){let a=N.A+40,b=N.A+110;for(let k=0;k<24;k++){const m=(a+b)/2;N.track(m)[2]>i*2+.12?a=m:b=m;}o[i]=a;}return o;})();
 const G_NDUST=`uniform highp sampler3D uNoise;uniform vec4 uW,uK;uniform vec3 uO;uniform float uFr,uWk[16];
float ns(vec3 p,float l){return textureLod(uNoise,p,l).b;}
float pthX(float z){return .25*sin(z*.19)+2.6*sin(z*.047+1.)-2.19;}
// uW: radius of the ring, its roll, height of the cloud, how far the ring has rolled round; uK: thickness of ring, cloud and trail, how torn it is
float dens(vec3 p,float lod,bool fine){vec2 g=p.xz-uO.xz;float r=length(g),y=p.y-uO.y,s=0.;if(y<-.5)return 0.;y=max(y,0.);vec2 e=g/max(r,1e-3);float R=uW.x,m=uW.y;
 if(uK.x>0.&&y<m*2.6){float R1=R*(1.+.30*(ns(vec3(e*.45+.3,.2),0.)-.5)),m1=m*(1.+.9*(ns(vec3(e*.8,.7),0.)-.5));vec2 q=vec2(r-R1+m1,y-m1*.60)/m1;float l=length(q);if(l<1.9){float c=cos(uW.w),n=sin(uW.w);vec2 z=mat2(c,-n,n,c)*q;vec3 v=vec3(e.x*(4.2+z.x),z.y,e.y*(4.2+z.x));
   float b=1.-l+(ns(v*.23+.13,lod)-.47)*2.5+(ns(v.zxy*.58+.4,lod+.3)-.48)*1.5+(fine?(ns(v*1.5+.7,lod+.5)-.48)*.6:0.)-uK.w-1.5*smoothstep(.95,1.6,q.y);s=clamp(b*1.6,0.,1.)*uK.x;}}
 if(uK.y>0.&&r<R*1.05&&y<uW.z*2.2){float h=uW.z*(.55+.45*r/R),k=smoothstep(R*1.05,R*.80,r);vec2 a=g/(1.+.55*log(1.+R));float w=ns(vec3(a.x,y/h*.45,a.y).xzy*.30+.31,lod),w2=ns(vec3(a.x,y/h*.8,a.y)*.72+vec3(.77,uFr*.0006,.2),lod+.3),w3=fine?ns(vec3(a.x,y/h,a.y)*1.9+vec3(.1,uFr*.0011,.4),lod+.5):.48;
   float b=.62-y/h-1.7*max(y/h-.95,0.)/* nothing torn off hangs alone over the cloud */+(w-.48)*2.9+(w2-.48)*1.7+(w3-.48)*.7-uK.w;s=max(s,clamp(b*.95,0.,1.)*k*uK.y);
   // fine dust that hangs over the whole of it: what stands further out, a bush or a hedge, lies in the same air
   s+=.075*uK.y*k*smoothstep(2.6,6.5,r)*exp(-y/(uW.z*1.25))*(.45+1.1*w);}
 if(uK.z>0.&&p.z>-1.&&p.z<30.){float i=clamp(p.z*.5,0.,14.99),j=floor(i),a=uFr-mix(uWk[int(j)],uWk[int(j)+1],i-j);if(a>0.){float o=1.-exp(-a/20.),wd=.30+1.75*o+.004*a,h=.16+.85*o+.002*a,x=(p.x-pthX(p.z)+.30*smoothstep(14.,2.,p.z))/wd;
   float w=ns(vec3(x*.9,y/h*.5,p.z*.55)*.42+.6,lod),w2=ns(vec3(x*1.6,y/h*.9,p.z*1.1)*.62+.15,lod+.3),b=.75-x*x-y/h+(w-.48)*2.7+(w2-.48)*1.6-uK.w;s=max(s,clamp(b*1.1,0.,1.)*uK.z*smoothstep(0.,5.,a)*smoothstep(30.,16.,p.z)*smoothstep(-1.,1.5,p.z)/(1.+a*.02));}}
 return s;}
`;
 const FSN=G_NOISE+G_D+G_CAM+G_ZTONE+G_ZLAMP+G_NDUST+`in vec2 uv;uniform sampler2D uDk;uniform vec3 uSun,uHerP;uniform vec4 uCatP;uniform float uHd,uTop;layout(location=0)out vec4 oC;layout(location=1)out vec4 oF;
void main(){vec3 ro=uEye,d=camRay(uv);ivec2 sz=textureSize(uDk,0);float dk=texelFetch(uDk,clamp(ivec2(uv*vec2(sz)),ivec2(0),sz-1),0).z,t1=dk>0.?dk:200.,t0=.25;
 // the piece of the ray that can meet it: under uTop, and not farther out than ring and trail reach
 {float a=(uTop-ro.y)/(abs(d.y)<1e-4?1e-4:d.y);if(ro.y>uTop){if(d.y>=0.)t1=0.;else t0=max(t0,a);}else if(d.y>0.)t1=min(t1,a);float far=max(uW.x*1.1+uW.y,30.);t1=min(t1,length(ro-uO)+far);}
 float T=1.;vec3 C=vec3(0.);vec4 F=vec4(0.);bool f=false;
 if(t1>t0){float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583)))),mu=max(dot(d,${zv(NIGHT.moon)}),0.),ph=.34+.42*pow(mu,4.)+.75*pow(mu,26.),t=t0,h=0.;t+=.06*j;
  for(int i=0;i<84;i++){h=max(.07,t*.030);if(t>t1||T<.02)break;vec3 p=ro+d*(t+h*j);if(!f&&t>uHd){F=vec4(C,1.-T);f=true;}
   float a=dens(p,clamp(log2(t*.05),0.,2.),true);if(t<uHd+.6){float u=clamp(t/uHd,0.,1.);vec3 z=p-mix(uEye,uHerP,u);a*=1.-.72*exp(-dot(z,z)/(.55*.55*(.30+u)));a*=smoothstep(.25,2.6,t);}
   // before the black cat too the air is clear: it would be the first to turn grey
   if(uCatP.w>0.&&t<uCatP.w+.35){float u=clamp(t/uCatP.w,0.,1.);vec3 z=p-mix(uEye,uCatP.xyz,u);a*=1.-.90*exp(-dot(z,z)/(.42*.42*(.30+u)));}
   if(a>.003){float o=dens(p+uSun*.22,1.,false)*.30+dens(p+uSun*.75,1.6,false)*.75,li=exp(-o*2.1)+.10,e=1.-exp(-a*min(h,t1-t+.02)),y=p.y-uO.y;
    vec3 c=vec3(.200,.205,.265)*li*ph*1.55+vec3(.030,.040,.078)*(.75+.35*clamp(y,0.,1.5))+vec3(.95,.80,.62)*lamps(p)*.30*(.55+.45*li);C+=T*e*c;T*=1.-e;}
   t+=h;}}
 if(!f)F=vec4(C,1.-T);oC=vec4(C,1.-T);oF=F;}`;
 // onto the picture: of the half-size points round a place those count that lie as far away as it does; where she is, only what is before her
 const FSNP=`in vec2 uv;uniform sampler2D uC,uB,uDk,uFa;layout(location=0)out vec4 oC;
void main(){float g0=texture(uDk,uv).z,d=g0>0.?g0:200.;vec2 z=vec2(textureSize(uC,0)),q=uv*z-.5;ivec2 b=ivec2(floor(q+.5)),sz=textureSize(uDk,0);vec4 r=vec4(0.),s=r;float w0=0.,w1=0.;
 for(int i=0;i<9;i++){ivec2 o=ivec2(i%3-1,i/3-1),c=clamp(b+o,ivec2(0),ivec2(z)-1);float g=texelFetch(uDk,clamp(ivec2((vec2(c)+.5)/z*vec2(sz)),ivec2(0),sz-1),0).z;g=g>0.?g:200.;vec2 e=vec2(b+o)-q;float w=exp(-dot(e,e)*.75),k=w*exp(-min(abs(g-d)/(.04*d+.15),6.))+1e-5;r+=k*texelFetch(uC,c,0);w0+=k;s+=w*texelFetch(uB,c,0);w1+=w;}
 oC=mix(r/w0,s/w1,min(texture(uFa,uv).a,1.));}`;
 return{HIT,MID,age,front,gust:gust_,
  blow(f){const t=f-HIT;return t<=0||t>190?null:p=>felt(t,Math.hypot(p[0]-MID[0],p[2]-MID[1]));},
  // three waves of it in the grass (uRing of G_TWIND)
  wind(f,o){for(let i=0;i<3;i++){const t=f-HIT-[0,6,15][i];if(t<=0)continue;const k=[12,10,14][i],r=gust_(t);/* the first in the broad soft place of uRing (6): no bright line that runs out of the picture; the others are weak and fade as they widen */o[k]=r;o[k+1]=[1.5,.42,.26][i]*sstep(0,4,t)*exp(-t/30)*(1-sstep(90,140,t))*(i?1-.8*sstep(3,10,r):1);}return o;},
  draw(rt,f,cam,U,it){const t=f-HIT;if(t<-14||t>330)return;this.p||=new Prog('ndust',FSN);this.q||=new Prog('ndustput',FSNP);const s_=H>900?3:2,w=W/s_|0,h=H/s_|0;/* it is soft: at full HD a third is enough, as many points as half of 1280x720 */if(!this.rt)this.rt=new RT(w,h,2,{});else if(this.rt.w!==w||this.rt.h!==h)this.rt.alloc(w,h);
   const cw=NIGHTCAT.world(max(it.land??f,N.LEAP+3)),cp=V.mix(M.pt(it.m,[0,.12,catZ(it.P)]),V.mix(cw.H,cw.h.o,.5),N.g5(N.LEAP-4,N.LEAP+10,it.land??f)),cat=[...cp,V.len(V.sub(cp,cam.pos))],old=exp(-max(0,t-34)/72)*(1-sstep(230,330,t)),her=M.pt(it.m,[0,.10,.10]),y=N.flat(...MID),up=sstep(0,5,t);
   gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.depthMask(false);this.rt.bind([0,0,0,0]);
   fsq(this.p,{...U,uNoise:NOISE3,uDk:POST.env.tex[1],uO:[MID[0],y,MID[1]],uFr:f,uWk:wake(),uW:[front(t),roll(t),high(t),-1.9*Math.log(1+max(0,t)*.11)],
    uK:[up*5.0*exp(-max(t,0)/38)*(1-sstep(80,140,t)),up*(3.4*exp(-max(t,0)/34)+.85)*old,3.0*old,.02+.55*sstep(50,230,t)],uTop:y+2.8+1.7*sstep(0,60,t),uHerP:her,uCatP:cat,uHd:max(.4,V.len(V.sub(her,cam.pos)))});
   rt.bind();gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);fsq(this.q,{uC:this.rt.tex[0],uB:this.rt.tex[1],uDk:POST.env.tex[1],uFa:POST.fg.tex[0]});}};})();
