// ---------- the one flight: the storm that comes out of the distance ----------
// From the first moment the horizon is seen (picture 1951 of the film) the storm stands there, two hundred kilometres off, a pale low bank deep in the air; it never appears, it only comes nearer: 46 km at 2100, 8 at 2200, 4 at 2260.
// Then its ragged front edge climbs the picture (from about 2230 on) and goes over her (about 2300); from there on she looks up at the underside of the same cloud. The shadow edge runs over the water towards her meanwhile.
// It has the bodies (68c_storm_body.js) and the place of the storm of 68d_storm_front.js, but is drawn as a fair sky would show it: the billows of the living sky (29_live_sky.js), its sun, its colours,
// the air that lies before it, an anvil of thin fibres, and rain that hangs from the base in veils. Only when its ceiling covers all of the sky (NEAR: 2339 to 2373) the storm of 68d takes over. From picture 2373 on nothing is changed.
const FS_COME=G_FRONT+G_VEILS+`in vec2 uv;out vec4 o;uniform mat4 uFl;uniform float uF,uAsp,uPa,uAir,uDkn,uEh;uniform vec3 uSn;uniform vec4 uFs[6];uniform int uFn;uniform float uGap,uBe;   // uBe: 1 when she is so near that she looks up at its underside
float gap(float z){return uGap*(.35+.13*clamp(z-2.,0.,18.));}float base(float x,float z){return under(x,z)+gap(z);}   // from afar the base hangs higher towards the back: under it the bright sky beyond the storm is seen, and before that the rain

vec3 flash(vec3 p,float hol){vec3 c=vec3(0.);for(int k=0;k<uFn;k++){vec3 e=(p-uFs[k].xyz)*.9;float d2=dot(e,e);c+=vec3(.72,.78,.98)*uFs[k].w*(.36*exp(-d2*.15)+.20*exp(-sqrt(d2)*.30))*hol;}return c/(1.+.55*c);}
// heaps and towers, and more of them out to both sides, smaller and farther back; light: g sun, b sky
vec4 heaps(vec3 p){vec4 c=cbody(p);float q=abs(p.x);if(q>22.){const float k=.72;vec3 r=vec3((q-52.)*(p.x<0.?1.:-1.),p.y,p.z-17.)/k;if(p.x<0.)r.x+=3.;vec4 d=cbody(r);d.a=smx(d.a*k,17.-q,1.5);if(d.a<c.r)c=vec4(min(c.r,d.a),d.gba);c.a=min(c.a,d.a);}return c;}
float NB=0.;   // height over the base
float cloud(vec3 p,float fp,out vec3 G,out float cr){float z=p.z-edge(p.x),yb=base(p.x,z);NB=p.y-yb;vec4 c=heaps(p-vec3(0.,uLf*.8,0.));G=vec3(0.);cr=1.;vec3 pd=p*vec3(1.,.6,1.);float hd=uLf+1.15+sag(p.x,z)*.7+3.4*nt(pd,.055,fp)+1.5*nt(pd+7.,.14,fp)+.5*nt(pd+3.,.37,fp)-5.*smoothstep(24.,38.,abs(p.x))*(1.-uBe)+uBe*(gap(z)+.9),s=smn(c.a,smx(c.r,(p.y-hd)*.6,.7),.6);
 if(s>2.6)return s-1.5;float s0=s;
 float up=smoothstep(.1,1.7,NB);vec3 fl=vec3(0.,-uT*.012,uT*.016),b=RB*p;
 vec4 n=textureLod(uBil,b/7.3+fl*.3,max(0.,log2(fp*128./7.3)));float a=mix(.35,1.55,up);s-=a*(n.r-.5);G-=a/7.3*SLB*((n.gba-.5)*RB);cr=mix(.70,1.,crs(n.r));
 if(s<1.1){n=textureLod(uBil,(b.zxy+1.7)/2.35-fl*.55,max(0.,log2(fp*128./2.35)));a=mix(.10+.24*uBe,.30,up);s-=a*(n.r-.5);G-=a/2.35*SLB*((n.gba-.5).yzx*RB);cr*=mix(.80,1.,crs(n.r));}
 if(s<.5&&fp<.09){float k=smoothstep(.09,.03,fp);n=textureLod(uBil,b.yzx/.66+fl*1.3,max(0.,log2(fp*128./.66)));a=mix(.02+.07*uBe,.05,up)*k;s-=a*(n.r-.5);G-=a/.66*SLB*((n.gba-.5).zxy*RB);cr*=mix(1.,mix(.86,1.,crs(n.r)),k);}
 if(uBe>0.&&s<.6)s-=uBe*(1.-.7*up)*(.42*nt(p*vec3(1.,1.6,1.)+fl,.62,fp)+.26*nt(p*vec3(1.,1.4,1.)-fl*2.,1.7,fp)+.13*nt(p+fl*3.,4.3,fp));   // torn, close by
 if(s0>0.)s=mix(s,s0-(s0-s)*smoothstep(.75,.12,s0),1.);return smx(s,-NB,.25);}   // no crumbs loose in the air
// colours as the clouds of the fair sky have them: warm white in the sun, blue-grey in the shade, slate below
vec3 lightOn(vec3 p,vec3 G,float cr,float nb,float t){vec3 pb=p-vec3(0.,uLf*.8,0.);vec4 b=heaps(pb);float h=.6+1.3*t*uPa;vec3 N=normalize((vec3(heaps(pb+vec3(h,0.,0.)).r,heaps(pb+vec3(0.,h,0.)).r,heaps(pb+vec3(0.,0.,h)).r)-b.r)/h+G*.34);
 float E=mix(b.g,heaps(pb+uSn*(.7+t*uPa)).g,.5),nl=dot(N,uSn),lam=smoothstep(-.45,.95,nl),hi=smoothstep(.2,5.5,nb),v=(.78*E*lam+.13*sqrt(E))*(1.-.80*uDkn)+(.36*b.b*(.62+.38*N.y)*mix(.72,1.,cr)+.05*cr)*mix(.45,1.,hi)*(1.-.45*uDkn);
 vec3 c=mix(mix(vec3(.375,.415,.500),vec3(.690,.715,.785),smoothstep(.06,.44,v)),vec3(.985,.955,.910),smoothstep(.34,.74,v));
 float hb=nb-2.6*nt(p*vec3(1.,.5,1.),.085,.2)-1.6*nt(p+5.,.26,.1)-.3*nt(p+9.,.75,.1),low=smoothstep(2.6,-.1,hb);c=mix(c,mix(vec3(.190,.228,.290),vec3(.145,.172,.210),uDkn)*(1.+1.1*nt(p*vec3(1.,1.6,1.),.30,.05)+.4*nt(p+3.,.9,.15))*mix(1.35,.92,smoothstep(1.2,-.1,nb)),low*.93);
 if(uBe>0.&&low>0.){/* the underside from below: hanging bulges, lit from the open sky that she comes from; the lowest are the darkest, where the cloud above is thin it is lighter */vec3 fl_=vec3(uT*.02,-uT*.012,0.);float z=p.z-edge(p.x),e=.22,B=base(p.x,z);float lw=smoothstep(1.5,.2,nb);vec2 g=lw*vec2(base(p.x+e,z)-B,base(p.x,z+e)-B)/e;vec3 M=normalize(vec3(g.x*.8,-1.,g.y*.8)+G*.40);float op=exp(-max(z,0.)*.42),fp=t*uPa,k=.36+.80*nt(vec3(p.x+uT*.010,4.+p.y,p.z),.085,fp)+.50*nt(vec3(p.x+uT*.016,9.+p.y,p.z),.27,fp)+.42*nt(p+fl_,.75,fp)+.26*nt(p-fl_,2.1,fp)-(.40+.45*op)*M.z-.32*M.x+.22*lw*(B-uLf-gap(z)-.95)+.16*(1.-lw)+.34*op;
  k=clamp(.5+.62*(k-.42)/(.55+abs(k-.42)),0.,1.);c=mix(c,mix(mix(vec3(.085,.102,.126),vec3(.215,.248,.288),smoothstep(0.,.55,k)),vec3(.40,.445,.495),smoothstep(.5,1.,k))*mix(.80,1.,cr),uBe*low);}
 return c+flash(p,.75)*(.35+.65*cr);}
void main(){vec3 rd=normalize(mat3(uFl)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.));rd.z=-rd.z;o=vec4(0.);float ry=rd.y;if(ry<-.03||rd.z<.02)return;rd=normalize(vec3(rd.x,max(ry,.0008),rd.z));
 vec3 ro=vec3(uX0.x,uEh,-uD),G,C=vec3(0.);float A=0.,t0=max(0.,(uD-3.)/rd.z),t1=min((uD+58.)/rd.z,17.5/rd.y),t=t0,T=1.,ta=0.,hit=1e4;
 // the cloud: its soft skin is gathered first and lit once
 if(abs(ro.x+rd.x*t0)<120.){vec3 Ga=vec3(0.);float cr,ca=0.,na=0.,Af=0.,tl=0.,th=0.;int nf=0;for(int i=0;i<130&&t<t1;i++){vec3 p=ro+rd*t;float fp=t*uPa,so=.10+2.1*fp+mix(.26,.10,uBe)*smoothstep(3.2,.9,p.y-uLf),s=cloud(p,fp,G,cr),st;
   if(s<so){float q=1.-T-Af;if(t-tl>.7+.05*t&&nf<3){if(q>.004){float k=1./q;C+=lightOn(ro+rd*ta*k,Ga*k,ca*k,na*k,ta*k)*q;nf++;}th+=ta;Af=1.-T;Ga=vec3(0.);ta=ca=na=0.;}tl=t;/* a rim before a cloud that stands farther back: each is lit in its own place */st=max(so*.30,.008*t);float w=T*(1.-exp(-smoothstep(so,-so*.8,s)*2.5*st/so*mix(smoothstep(30.,9.,p.z),1.,smoothstep(3.6,6.5,p.y))));Ga+=G*w;ca+=cr*w;na+=NB*w;ta+=t*w;T-=w;if(T<.03)break;}else st=max((s-so*.6)*.66,max(.4*so,.010*t));t+=st*(1.+.05*max(float(i)-80.,0.));}
  A=1.-T;if(A-Af>.002){float k=1./(A-Af);C+=lightOn(ro+rd*ta*k,Ga*k,ca*k,na*k,ta*k)*(A-Af);}if(A>.002)hit=(th+ta)/A;}
 float Ac=A,Af_=1.;
 // the anvil: ice that the wind up there draws out into fibres, away to the right and towards her; the blue shines through it
 if(ry>.004){float a=(13.1-uEh)/rd.y;vec3 p=ro+rd*a;vec2 q=p.xz-vec2(-4.,10.),w=vec2(.94,-.34);float x=dot(q,w),y=dot(q,vec2(-w.y,w.x)),fp=a*uPa/max(rd.y,.05),l=x>0.?uAn*62.:uAn*17.,wd=uAn*(11.+.24*max(x,0.)),b=.45*nt(vec3(x*.30,y,3.),.045,fp)+.28*nt(vec3(x*.22,y,7.),.12,fp);
   float e=length(vec2(x/l,y/wd))+1.5*b*smoothstep(.12,.6,length(vec2(x/l,y/wd))),fi=.55+2.3*nt(vec3(x*.10+uT*.004,y+.12*x*nt(vec3(x,y,1.),.02,fp),11.),.30,fp)+1.1*nt(vec3(x*.08+uT*.006,y,17.),.85,fp)+.8*b;
   float od=smoothstep(1.02,.22,e)*mix(pow(max(fi,0.),1.5),1.2,smoothstep(.40,.05,e))*2.6;od+=uDkn*2.*smoothstep(1.7,.6,e);float al=(1.-exp(-od*min(1./sqrt(max(rd.y,.02)),2.2)))*smoothstep(.004,.03,ry);
   vec3 c=mix(mix(vec3(.70,.75,.83),vec3(.93,.925,.92),smoothstep(.9,.15,od)),vec3(.36,.41,.47),uDkn);c+=flash(p,.35);float f=A>0.?smoothstep(hit+2.,hit-2.,a):0.;C=mix(C,c,al*f*.85);A=mix(A,1.,al*f*.85);al*=1.-f;C+=c*al*(1.-A);A+=al*(1.-A);}
 // the rain under it: veils one behind the other, at the bottom they end in mist on the sea
 {vec3 R=vec3(0.),Rb=vec3(0.);float Tr=1.,Tb=1.;for(int i=0;i<4;i++){float k=float(i),pz=1.6+3.1*k+1.1*k*k,tt=(uD+pz)/rd.z;for(int j=0;j<2;j++)tt=(uD+pz+edge(ro.x+rd.x*tt))/rd.z;vec3 p=ro+rd*tt;p.y=uEh+(min(ry,.05)-.0)*tt;if(ry>.05)p.y=ro.y+rd.y*tt;float fp=tt*uPa,top=base(p.x,pz),w=smoothstep(26.,14.,abs(p.x+3.-.8*k));if(w<=0.||p.y>top+.6)continue;
   float a=veils(p.x,max(p.y,0.),k+1.,top,fp)*(1.25-.15*k)*w;a=1.-exp(-a);vec3 c=mix(vec3(.365,.420,.490),vec3(.245,.285,.345),smoothstep(.1,1.,p.y/max(top,.3)))*mix(1.,.62,uDkn);c+=flash(p,.5);float f=smoothstep(hit+1.5,hit-1.5,tt);R+=Tr*a*f*c;Tr*=1.-a*f;f=a*(1.-f);Rb+=Tb*f*c;Tb*=1.-f;}
  // what lies in the rain farther back, and the mist over the water
  {float tt=(uD+14.)/rd.z;vec3 p=ro+rd*tt;p.y=uEh+ry*tt;float far=smoothstep(22.,80.,uD),w=smoothstep(mix(40.,190.,far),mix(18.,50.,far),abs(p.x)),a=w*(far*.42*smoothstep(6.5,.5,p.y)+.10*smoothstep(3.4,.6,p.y)+.34*smoothstep(.45,.0,p.y)*(.8+1.4*nt(vec3(p.x+uT*.02,1.,p.y*2.),.21,tt*uPa)));a=clamp(a,0.,.92);float f=smoothstep(hit+1.5,hit-1.5,tt);vec3 c=mix(vec3(.43,.49,.56),vec3(.30,.34,.39),uDkn);R+=Tr*a*f*c;Tr*=1.-a*f;f=a*(1.-f);Rb+=Tb*f*c;Tb*=1.-f;}
  C+=Rb*(1.-A);A=1.-(1.-A)*Tb;
  // torn rags that hang from its front edge and drift in the wind
  if(uBe>0.&&ry>.02){float ta=max(max(0.,(uLf+.15)/ry),(uD-1.2)/rd.z),tb=min((uLf+3.2)/ry,(uD+5.5)/rd.z);if(tb>ta){float T=1.,st=(tb-ta)/16.;vec3 S=vec3(0.);for(int i=0;i<16&&T>.03;i++){float tt=ta+st*(float(i)+.5),fp=tt*uPa;vec3 p=ro+rd*tt;float z=p.z-edge(p.x);p.y-=uGap*.35;float g=rags(p,z,max(fp,st*.35));if(g<0.&&tt<hit+1.){float a=1.-exp(-smoothstep(0.,.30,-g)*st*3.5*uBe),op=exp(-max(z,0.)*.45);S+=T*a*(mix(vec3(.105,.125,.152),vec3(.36,.40,.45),clamp(.15+.6*op+.4*clamp(-g*2.,0.,.4),0.,1.))+flash(p,.6));T*=1.-a;}}C=C*T+S;A=1.-(1.-A)*T;}}
  C=C*Tr+R;A=1.-(1.-A)*Tr;Af_=Tr;}   // what falls behind the cloud and what falls before it
 // the air before it: the farther, the more of the sky itself lies over it
 float q=exp(-pow(mix(uD+8.,min(hit,uD+60.),Ac*Af_)/uAir,1.15))*smoothstep(-.020,-.004,ry);o=vec4(min(C,vec3(1.)),A)*q;}`;
const STORMCOME={
 // [x, km to its foremost edge]: at the end the edge goes up the picture and over her, below 0 it lies behind her
 WAY:[[-460,230],[-425,190],[-385,140],[-335,86],[-310,64],[-285,46],[-260,31],[-235,20],[-210,12.8],[-185,8.4],[-165,6.2],[-145,4.75],[-125,3.75],[-105,2.98],[-85,2.25],[-65,1.55],[-45,.85],[-25,.10],[-5,-.7]],
 far(x){return exp(spline(this.W||=this.WAY.map(k=>[k[0],Math.log(k[1]+2)]),clamp(x,-460,-5))[0])-2;},
 // the storm of 68d takes over behind it, unseen, at its old distance
 dist(x,own){const w=sstep(-90,-64,x);if(w>=1)return own(x);const d=this.far(x);return w>0?mix(d,own(x),w):d;},
 // how much of the picture of the storm is drawn here (1) and in 68d (0)
 NEAR:[-46,-12],on(x){return 1-sstep(...this.NEAR,x);},
 // the fair clouds before it: they reach up to its foot (km, by its distance), and the nearer to it they stand, the taller they are and the darker below (29_live_sky.js)
 clear(x,own){return mix(max(own,min(28,.85*this.far(x)-.5)),own,sstep(-80,-45,x));},grow(x){return sstep(-425,-330,x)*(1-sstep(-80,-45,x));},
 // the far water under it: no pale band, it is as grey as the rain that hangs there. [picture, as in STORMSEA.LOOK]; from 2729 on the old one
 SEA:[[2570,[.42,.50,.58],[.28,.36,.46],[.035,.115,.190],[.09,.26,.32],[.80,.85,.88],1100],[2650,[.37,.43,.50],[.25,.31,.39],[.033,.098,.152],[.11,.265,.31],[.81,.86,.89],900],[2700,[.38,.43,.48],[.25,.30,.37],[.032,.085,.125],[.12,.27,.30],[.82,.87,.90],680]],
 // the shadow of the cloud: it creeps over the water towards her, km from her to its edge; what stands beyond it is dark already, what stands before it still in the sun. how: 1 so long as this is seen
 shadow(x){return[Math.max(.02,this.far(x)-2.4),1-sstep(-112,-72,x),mix(sstep(-165,-62,x),1,sstep(-70,-58,x))];},
 sea(n,own){if(n>=2729)return own(n);const S=this.LS||=[...this.SEA,(o=>[2729,o.uLo,o.uHi,o.uDeep,o.uTeal,o.uFoam,o.uFog])(own(2729))];let i=0;while(i<S.length-2&&S[i+1][0]<n)i++;const a=S[i],b=S[i+1],t=clamp((n-a[0])/(b[0]-a[0])),m=k=>V.mix(a[k],b[k],t);return{uLo:m(1),uHi:m(2),uDeep:m(3),uTeal:m(4),uFoam:m(5),uFog:mix(a[6],b[6],t)};},
 draw(x,k,q,rt,U,fs,n){const D=this.far(x),w=rt.w,h=rt.h,r=this.rt||=new RT(w,h,1);if(r.w!==w||r.h!==h)r.alloc(w,h);r.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  const s=M.dir(q.q.a.m,SUN_D),sun=V.norm([V.dot(s,q.r),V.dot(s,q.up),V.dot(s,q.d)]);
  fsq(this.p||=new Prog('come',FS_COME),{...U,uD:D,uBil:LIVESKY.bulges(),uCb:STORMBODY.bake(this.SUN||=sun),uLf:mix(.35,.75,sstep(2.5,10,D)),uBw:.004,uFi:1,uLu:0,uRa:1,uNe:0,uDm:1,uGap:mix(.45,1,sstep(1.2,4,D)),uBe:1-sstep(2.2,6,D),uSk:0,uAn:mix(.75,1.15,sstep(-300,-120,x)),uYo:0,uRn:1,uGw:0,uPa:2/(q.F*h),uAir:mix(92,150,sstep(45,150,D)),uDkn:sstep(-150,-70,x),uEh:max(.01,(q.pos[1]+STORMSEA.SEA)*.0024),uSn:this.SUN,uFs:fs.map((v,i)=>i%4==2&&i<4*n?v+U.uD-D:v),uFn:n});
  if(k>=1)return r;const m=this.mx||=new RT(w,h,1);if(m.w!==w||m.h!==h)m.alloc(w,h);m.bind();fsq(this.mp||=new Prog('comemix','in vec2 uv;out vec4 o;uniform sampler2D uA,uB;uniform float uK;void main(){o=mix(texture(uA,uv),texture(uB,uv),uK);}'),{uA:rt.tex[0],uB:r.tex[0],uK:k});return m;}};
{const own=FRONT.dist.bind(FRONT);FRONT.dist=x=>STORMCOME.dist(x,own);FRONT.come=STORMCOME;const look=STORMSEA.look.bind(STORMSEA);STORMSEA.look=n=>STORMCOME.sea(n,look);}
// what else hangs on the storm keeps the time it had: at(x) leads its old count of pictures (nine seconds) into the six that are left behind the ships
{const L=LINKS.find(l=>l.front),from=COASTSKIP.b-JT().cut[L.j],at=x=>x>=-170?x:x-(from+446)*Math.pow(1-clamp((x-from)/(-170-from)),1.7),on=L.on,shade=FRONT.shade;L.on=x=>on(at(x));FRONT.shade=x=>shade(at(x));
 // the light in the far cloud and the first strikes: at the same moments as before, in the storm where it now stands
 for(const[a,x,d]of[[-372,-304,92],[-318,-274,68],[-266,-243,47],[-222,-213,33]]){const s=FRONT.STRIKES.find(s=>s.x===a);s.x=x;s.d=d;}}
