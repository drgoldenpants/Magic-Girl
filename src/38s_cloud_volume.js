// ---------- the one flight, above the clouds: the same heaps, sheets and torn clouds as real volume ----------
// Places, sizes and outlines are those of 38q_high_sky.js and 38r_high_speed.js (maps of the sheets, list of the heaps). Here only what fills them is new: density with heads upon heads (the volume of 38_above_cloud.js), eaten away
// at the rim, light that walks through it towards the sun, sky from above, the sea from below, and shadows from one cloud to the next.
// While HIGH.draw runs, its programs for sheets, heaps, torn clouds and blur are exchanged for these; nothing else is touched, the short film never comes here.
// Everything is a function of place and picture. Detail finer than a point, or finer than what she passes in a picture, fades to its mean before it could flicker.
const CLOUDV={off:0,
 floor:n=>sstep(4005,4045,n),   // 1 over the closed floor of cloud: no gaps in it near her
 low:n=>sstep(4085,4135,n),
 // the longest smear of a cloud, as a share of the way it goes in a picture (it was up to 1.7)
 shut:[.5,.30],shutF:[.9,.70],   // the second over the closed floor, which rushes by close under her
 low1:.68,   // how much sun comes through a low flat heap
 lowF:n=>.62*CLOUDV.floor(n),   // and through every heap that stands in the closed floor, or it would be a dark lump in it
 // the low heaps straight under her way beside the airliner thin out before they fill the lower third for two pictures
 pass:n=>sstep(3890,3902,n)*(1-sstep(3934,3943,n)),
 // the wisps: hidden while they would climb over the great tower
 wisp:n=>1-sstep(3922,3931,n)*(1-sstep(3951,3959,n)),
 // the rims of the painted towers in the evening: broken, or one straight bright line stands there
 rim:n=>sstep(4105,4160,n),
 // a furrow that a hand draws into the closed floor. Off: null. Else (n,cam)=>({p:[x,z] from the eye and dir:[x,z], both in the axes of the sky (toSky), w: half its width, d: its depth, l: how far behind it closes}), or null for no hand
 // far out at the right the small heaps behind the great bank were painted over it: level shelves in its side
 // and beyond the sides of the closed floor those behind its hills
 hid:n=>glide5(3205,3228,n)*(1-glide5(3340,3375,n))+glide5(3960,3985,n),
 hand:null,
 // The closed floor is made of two maps: one that drifts along with her, and the end sheet, which stands still and comes up through it (n 4135-4182). Its billows would race past at her full speed, and then be left out as too quick.
 // So near her all billows keep one frame of their own: it drifts as the first map does, and from DN on never quicker than then, until her own way is slower still. off: where that frame lies against the places of the maps, sh: how far the billows go in one picture
 DN:4168,late:n=>sstep(4128,4142,n),
 fru(n){const F=n>4120?this.frame(n):null;return{u:F?[...F.off,this.late(n),n>this.DN?1:0]:[0,0,0,1],sh:F?F.sh||this.drift(n):null,way:F?F.way:0};},
 drift(n){const H=HIGH,r=HSPD.on(n)?HSHORT.rate(n):1,a=H.atF(n),b=H.atF(n-r);return[a[0]-b[0],a[1]-b[1]];},
 frame(n){const H=HIGH,hs=HSPD.on(n),dp=hs?HSPD.dp:undefined,at=m=>H.at(HSPD.on(m)?HSPD.k(m):H.k(m),dp),a=min(n,this.DN),o=at(a),f=H.atF(a),rt=hs?HSHORT.rate(n):1,off=[f[0]-o[0],f[1]-o[1]];
  const f1=H.atF(a-1),v=Math.hypot(f[0]-f1[0],f[1]-f1[1]);let w=0;const lim=(p,q,dn)=>{const x=q[0]-p[0],y=q[1]-p[1],l=Math.hypot(x,y),c=min(1,v*dn/max(l,1e-6));return[x*c,y*c,l*c,x,y];};
  if(n>a){const N=max(1,Math.ceil((n-a)*2)),d=(n-a)/N;let p=o;for(let i=1;i<=N;i++){const q=at(a+d*i),m=lim(p,q,d);off[0]+=m[0]-m[3];off[1]+=m[1]-m[4];w+=m[2];p=q;}}
  const s=n>a?lim(at(n-rt),at(n),rt):null;return{off,w,sh:s?[s[0],s[1]]:null,way:n>a?w-(H.atF(n)[2]-f[2]):0};},
 // From her first sight of the closed floor until she has come to rest in it the floor is one solid thing (one() in the sheet's program) and stands still in the world, on her way HSPD.dpE.
 // ON: first and last picture; LOW: from where to where (pictures at which she is over it) its crowns get lower, for she comes down to it
 ON:[3890,4207],LOW:[4108,4132],
 one(n){const H=HIGH,S=HSPD;if(!S.on(n)||n<this.ON[0]||n>this.ON[1])return{uOne:[0,0,0,0],uFin:[0,0,0,1],uRim:[0,0,0,1],uEnd:[0,0],tGro:this.tg0||=tex2D(1,1),uMapG:[0,0,1,1]};
  const c=this.o1||=(()=>{const N=this.ON[1],at=m=>H.at(S.k(m),S.dpE),e=at(N),o=H.at(S.k(N),S.dp),f=this.frame(N).off,w=H.way(S.k(N),S.dp),s=m=>{const p=at(m);return(p[0]-e[0])*w[0]+(p[1]-e[1])*w[1];},r=H.at(S.KR,S.dpE),q=H.way(S.KR,S.dpE);
   return{uOne:[1,...this.LOW.map(s),s(4045)],uFin:[e[0],e[1],w[0],w[1]],uRim:[r[0],r[1],q[0],q[1]],uEnd:[e[0]-o[0],e[1]-o[1]],uFr:[o[0]+f[0]-e[0],o[1]+f[1]-e[1],1,0],tGro:S.tg.t,uMapG:S.tg.R};})();
  const dp=S.maps(n).dp,a=H.aside(n,H.at(S.k(n),dp),0),b=H.aside(n,S.before(n),-1),d=H.aside(n,H.atF(n),0);return{...c,uShift:[a[0]-b[0],a[1]-b[1]],uDri:[d[0]-a[0],d[1]-a[1],n<4012?1:0]};},
 handU(n,cam){const h=this.hand&&this.hand(n,cam);if(!h)return{uHd:[0,0,0,1],uHw:[1,0,1,0]};const l=Math.hypot(...h.dir)||1;return{uHd:[h.p[0],h.p.length>2?h.p[2]:h.p[1],h.dir[0]/l,h.dir[1]/l],uHw:[h.w,h.d,h.l,0]};},
 calm:.20,
 // shared light and noise
 G:`uniform sampler3D uBil;uniform sampler2D uCast;uniform vec4 uCastR;uniform vec3 uSunL,uSkyL,uLowL,uMot,uRose;uniform float uPix,uLife;
const mat3 RT1=mat3(.80,.36,-.48,-.48,.877,.0,.421,.19,.877);const vec3 BM=vec3(.62,.62,.62);
float oct(float size,float fp){return smoothstep(1.3,3.6,size/fp);}
// shadow that the heaps throw: a map on the plane y = uCastR.w seen along the sun. r how dark, g how high its thrower stands
float castAt(vec3 p){vec2 q=p.xz-uSun.xz/uSun.y*(p.y-uCastR.w);vec4 c=textureLod(uCast,(q-uCastR.xy)*uCastR.z+.5,0.);return 1.-c.r*smoothstep(.0,.35,c.g-p.y);}
// colour of a place in the cloud. od: how much cloud lies before the sun, fold: 0 deep between heads .. 1 on a crown, up: how open to the sky, v: how much sun gets here past other clouds, mu: towards the sun
vec3 glow(float od,float fold,float up,float v,float mu,float a){float f=pow(max(mu,0.),6.),g=pow(max(mu,0.),28.);
 float li=.60*exp(-od*1.15)+.30*exp(-od*.34)+.09*exp(-od*.09),pw=mix(.34,1.12,fold);
 // The low sun draws long ochre ledges through the lavender deck. Keep
 // the original light in the thin mist, especially where her hand parts it.
 float dab=.044+.232*smoothstep(.12,.21,li)+.277*smoothstep(.356,.46,li)
            +.330*smoothstep(.613,.74,li);
 float crest=smoothstep(.47,.65,fold),solid=smoothstep(.05,.64,a);
 li=mix(li,dab,.71*solid);
 vec3 c=mix(uLowL,uSkyL,up)*mix(.42,1.18,mix(fold,.32+.49*crest,.57*solid))*(.55+.45*up);
 c*=mix(vec3(.94,.98,1.13),vec3(1.055,1.,.98),crest);
 c+=uSunL*vec3(1.065,1.,.91)*v*pw*li*(.62+.75*f*(1.-.5*a));
 // the sun behind it: thin rims shine like silver, thicker parts glow softly
 c+=uSunL*v*(exp(-od*2.2)*(.55*f+2.2*g)*(1.-.55*a)+exp(-od*.45)*f*.22);
 return c+uRose*pow(max(mu,0.),6.)*(.30+.70*fold)*(.35+.65*up);}
`,
 // ---- the sheets: ray through the two maps, as FS_SKYBANK reads them (top, foot, light)
 sheet(probe){return G_NOISE+G_DL+G_DEC+G_CAM+`in vec2 uv;uniform sampler3D uNoise;uniform sampler2D tMap,tFlo;uniform vec4 uMap,uMapF,uBv,uWay;uniform vec3 uDri;uniform mat4 uVPc,uPVPc;uniform vec3 uShift,uSun,uHzA,uHzB;uniform vec2 uOrg;uniform float uSeed,uUp;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
`+this.G+`vec2 gD=vec2(0.);
uniform vec4 uFr,uFin,uRim,uOne;uniform vec2 uEnd;
`+PLDECK().replace('uOrg*.018','(uOrg+uFr.xy*uOne.x)*.018').replace('uOrg*.035','(uOrg+uFr.xy*uOne.x)*.035').replace('vec3(w*.42,.37)','vec3((w+uFr.xy*uOne.x)*.42,.37)').replace('vec3(w*1.3,.61)','vec3((w+uFr.xy*uOne.x)*1.3,.61)')+`
// The closed floor (tGro) and the end sheet as ONE solid thing (uOne.x = 1): both maps, the billows and everything that calms them hang on the place in the cloud, never on how far the eye is from it or on the time. So a heap keeps its one shape from the haze till it is gone under her.
// gQ: how far the place lies from her track (beyond its end: from the end itself, uFin), gC: closed floor there, gE: the end sheet, gL: no crown stands higher there, for there she skims, gV: she is quick there
uniform sampler2D tGro;uniform vec4 uMapG;float gQ=0.,gC=0.,gE=0.,gL=0.,gV=0.,Lp=0.;
vec4 one(vec2 X){float s=dot(X-uFin.xy,uFin.zw);vec4 f=textureLod(tGro,(X-uMapG.xy)*uMapG.zw,0.),e=textureLod(tMap,(X-uEnd-uMap.xy)*uMap.zw,0.);gE=smoothstep(-10.,-2.,s);gL=smoothstep(uOne.y,uOne.z,s);gV=1.-smoothstep(uOne.w,uOne.y,s);gC=smoothstep(0.,8.,dot(X-uRim.xy,uRim.zw));gQ=length(vec3(max(s,0.),f.w,.3));gD=uFr.xy;
 e.x-=1.3*(1.-gE)+(gE<=0.?9.:0.);float hi=f.x+.45;if(hi>0.)f.x-=hi*(1.-.20)*gL*(1.-smoothstep(2.5,9.,gQ));/* where she skims no hill stands in her way, they rise to both sides */f.x-=1.3*smoothstep(-7.,1.,s);if(f.x>e.x)e=f;
 // the last of the sheets before it, which drift
 if(uDri.z>0.){f=textureLod(tFlo,(X+uDri.xy-uMapF.xy)*uMapF.zw,0.);if(f.x>e.x){e=f;gD=uDri.xy;gC=0.;}}e.w=0.;return e;}
vec4 mp(vec2 w){if(uOne.x>0.){vec4 k=one(w)+vec4(uUp,uUp,0.,0.);if(uPw.w>0.)furrow(w,k);return k;}vec4 k=textureLod(tMap,(w-uMap.xy)*uMap.zw,0.);gD=vec2(0.);if(uDri.z>0.){vec4 f=textureLod(tFlo,(w+uDri.xy-uMapF.xy)*uMapF.zw,0.);if(f.x>k.x){k=vec4(f.xyz,k.w);gD=uDri.xy;}}k+=vec4(uUp,uUp,0.,0.);if(uPw.w>0.)furrow(w,k);return k;}
uniform float uCalm;   // what is smaller than this share of the way she makes in a picture is left out close to her over the closed floor: it would only flash by
/* uFr, the frame of the billows: place, how much near her, 1 once the drifting map is no longer the measure */uniform float uLate;uniform float uLow,uFlo;   // 1 where she skims the sheet: no crown stands higher than the old outline, else she would fly in white
vec4 K;float fold=.6;
// how deep the place lies in the plain shape (below 0: outside)
float K0=1.,gF=0.;
uniform vec4 uHd,uHw;
float plain(vec3 p){K=mp(p.xz+uOrg);K0=K.x-K.y;K.xy+=uOne.x>0.?vec2(.07-.09*gL,-.32)*gC*(1.-smoothstep(9.,20.,gQ)):vec2(.07-.09*uLow,-.32)*uFlo*(1.-smoothstep(9.,20.,length(p)));
 gF=0.;if(uHw.y>0.){vec2 a=p.xz-uHd.xy;float b=dot(a,uHd.zw),c=abs(a.x*uHd.w-a.y*uHd.z)/uHw.x,g=smoothstep(uHw.x,-uHw.x,b)*exp(min(b,0.)/uHw.z);if(c<4.){gF=g*exp(-c*c);K.x+=uHw.y*g*(.38*exp(-pow((c-1.7)/.6,2.))-exp(-c*c));}}
 return min(K.x-p.y,(p.y-K.y)*1.6);}
// with the heads on it. fp: how wide a point is there; fine: the small ones as well. The crowns reach the old outline, the folds are cut into it
float body(vec3 p,float fp,bool fine){float d=plain(p);if(d<-.40)return d+.20;bool on=uOne.x>0.;vec2 g1=gD;float flo=on?gC:uFlo,low=on?gL:uLow,late=on?gL:uLate,L=on?gQ:length(p);Lp=L;if(on)gD=gE>0.?-uEnd:g1;float wN=on?1.-gE*smoothstep(10.,16.,L):gD.x!=0.&&uFr.w<=0.?1.:uFr.z*(1.-smoothstep(10.,16.,length(p)));vec2 gN=on?g1:wN>0.?uFr.xy:gD;vec3 q=RT1*vec3(p.x+uOrg.x+gN.x,p.y-uUp-uLife*.010,p.z+uOrg.y+gN.y);
 vec3 a=textureLod(uBil,q*.176+.13,0.).rgb;if(wN>0.&&wN<1.)a=mix(textureLod(uBil,RT1*vec3(p.x+uOrg.x+gD.x,p.y-uUp-uLife*.010,p.z+uOrg.y+gD.y)*.176+.13,0.).rgb,a,wN);a=(a-BM)*vec3(oct(1.42,fp),oct(.71,fp),oct(.355,fp));
 // close under her over the closed floor only the large forms, and those softly: she passes them within a picture or two
 float cl=flo*(1.-.20*late)*(1.-smoothstep(2.5,10.,L))*(on?mix(.66,1.,max(gV,gE)):1.)/* where she is slow the middle billows can stay */;a*=1.-cl*vec3(.45,.88,1.);
 // the maps know only upright walls: the place looked up wanders with the heads, so walls bulge and draw in as well
 // (outwards only a little, so that the cloud keeps its old outline)
 float k0=K0+.10;d=min(d+.16,plain(p+vec3(a.r-a.g*.7,0.,a.g+a.b-a.r*.5)*vec3(.55,0.,.55)));K0=min(K0,k0);
 float th=clamp((K.x-K.y)*1.2,0.,1.),lo=smoothstep(.0,.35,p.y-K.y),r=dot(a,vec3(.95,.52,.27))*mix(.25,1.,lo)+mix(.07*flo,-.07,th)-.30*low;fold=.52+dot(a,vec3(.95,.95,.80));d+=(r<0.?r*mix(.22,1.,th):r);
 if(fine&&d>-.22){vec4 e=textureLod(uBil,(q.yzx-vec3(uLife*.006,uLife*.009,0.))*1.37+.57,0.);vec3 b=(e.rgb-BM)*vec3(oct(.182,fp),oct(.091,fp),oct(.046,fp));float w=clamp(.7+a.r*1.8+a.g*1.5,.25,1.4);d+=dot(b,vec3(.150,.080,.040))*w-.02;fold+=dot(b,vec3(.80,.65,.45))*w;
  // torn where it is thin
  d-=(e.a-.38)*.26*(1.-th)*oct(.3,fp);}
 // right under her, where round heads would be gone from one picture to the next, they are drawn out along her way as the wind does it: these stay in sight
 float rush=on?0.:smoothstep(.27,.75,length(uMot)/max(length(p),.05));if(rush>0.&&d>-.3){vec2 g=p.xz;vec3 z=(textureLod(uBil,vec3(dot(g,vec2(-uWay.y,uWay.x))*1.05,(p.y-uUp)*.9,(dot(g,uWay.xy)+uWay.z)*.085)+.31,0.).rgb-BM)*vec3(1.,1.,oct(.06,length(p)*uPix));float ru=rush*(1.-.65*cl);d+=dot(z,vec3(.26,.13,.06))*ru;fold+=dot(z,vec3(1.3,1.,.6))*ru;}fold=mix(fold,.66,.5*cl);
 // the closed floor: folds go only so deep, below them lies the shaded ground of the valley and never the sea
 if(flo>0.){float H=K.x-K.y;d=max(d,min(K.x-min(.50,H*.5)-p.y,(p.y-K.y)*1.6)-2.*(1.-flo)-smoothstep(.40,.12,H));}
 fold=clamp(fold,0.,1.15);return d;}
// where a sheet runs out thin there is nothing, as it always was; only the closed floor near her has no gaps
float thick(float t){return mix(smoothstep(.02,.34,K0),1.,(uOne.x>0.?gC:uFlo)*(1.-smoothstep(9.,20.,uOne.x>0.?Lp:t)));}
`+(probe?`uniform vec3 uAt;void main(){float d=body(uAt,max(length(uAt)*uPix,.002),true),th=clamp((K.x-K.y)*1.1,0.,1.),a=clamp(d/mix(.34,.10,th*th),0.,1.);oC=vec4(a*a*(3.-2.*a)*thick(length(uAt)),d,K.x,K.y);oV=oC;}`:`void main(){vec3 d=camRay(uv);oC=vec4(0.);oV=vec4(0.);float yt=1.65+uUp,yb=-1.42+uUp,t=.05,tm=46.;if(d.y<-.002){tm=min(tm,yb/d.y);if(yt<0.)t=max(t,yt/d.y);}else{if(yt<=0.)return;tm=min(tm,yt/max(d.y,.001));}if(t>=tm)return;
 float mu=dot(d,uSun),ga=degrees(acos(clamp(mu,-1.,1.))),T=1.,dd=0.,vz=length(uMot-d*dot(uMot,d));vec3 C=vec3(0.);float tl=t,sl=-1.;bool in_=false;
 float dkP=hull(d),jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 for(int i=0;i<420;i++){if(t>=tm||T<.02)break;vec3 p=d*t;float fp=uOne.x>0.?max(t*uPix,mix(.02,.062+.24*gV*(1.-smoothstep(3.,12.,gQ)),gC)*(1.-gE)):max(t*uPix,vz*mix(.06,uCalm,uFlo)),h=max(.040,t*.0085)*(1.+1.5*(1.-T));float s=body(p,fp,T>.25);
  if(s<=0.){tl=t;sl=s;in_=false;t+=max(h*1.2,min(-s*.62,t*.22+.1));continue;}
  // back to the skin, so that no stride shows as a step
  if(!in_){float hi=t,sh=s;for(int k=0;k<3;k++){float m=mix(tl,hi,clamp(sl/(sl-sh),.15,.85)),sm=body(d*m,fp,true);if(sm>0.){hi=m;sh=sm;}else{tl=m;sl=sm;}}in_=true;t=hi+h*(.35+.3*jt);p=d*t;s=max(body(p,fp,true),0.);}
  float th=clamp((K.x-K.y)*1.1,0.,1.),sf=max(mix(.34,.10,th*th),fp*1.6),a=clamp(s/sf,0.,1.),al=(1.-exp(-a*a*(3.-2.*a)*h*11.))*thick(t);
  if(al*T>.004){float gf=gF,f0=fold*(1.-.55*gF),tp=K.x,ft=K.y,e=max(.055,fp*1.2);
   float s1=body(p+uSun*e,fp,true),s2=body(p+uSun*e*2.8,fp*1.6,false),s3=body(p+uSun*e*7.5,fp*3.,false),s4=plain(p+uSun*max(e*18.,1.3)),s5=plain(p+uSun*max(e*42.,3.2)),su=body(p+vec3(0.,e*4.,0.),fp*1.7,false);
   float od=(clamp(s1/sf,0.,1.)*1.6+clamp(s2/sf,0.,1.)*3.2)*e*4.6+clamp(s3/.4,0.,1.)*e*22.+clamp(s4/.4,0.,1.)*3.0+clamp(s5/.5,0.,1.)*3.2;
   float lean=clamp((s-s1)/e*.5+(s-s2)/(e*2.8)*.5,-1.,1.),up=clamp(1.-(tp-p.y)*.62,0.,1.)*.62+.38*clamp((s-su)/(e*4.)*.5+.5,0.,1.);
   vec3 c=glow(od+max(0.,.35-lean)*.8,f0,up,castAt(p),mu,a);c=mix(c,glow(1.0,.66,.62,1.,mu,a),(uOne.x>0.?gC*mix(.55*(1.-smoothstep(2.,10.,Lp)),.76*(1.-smoothstep(9.,26.,Lp)),gV)/* where she is quick light and shade would alternate too often: there the floor is lit evenly */:uFlo*(1.-smoothstep(2.,10.,t))*.55)*(1.-gf));C+=T*al*c*mix(vec3(1.),vec3(.40,.44,.62),min(1.,dkP*1.7));dd+=T*al*t;T*=1.-al;}
  t+=h;}
 float a=1.-T;if(a<.004)return;dd/=a;C/=a;a=min(1.,a*1.02);vec3 k=enc(C);
 float hz=.90*(1.-exp(-max(0.,dd-5.)*.040));k=mix(k,mix(uHzA,uHzB,exp(-pow(ga/40.,1.6)))/255.,hz);a*=smoothstep(46.,30.,dd);
 vec3 wp=d*dd;vec4 x=uVPc*vec4(wp,1.),y=uPVPc*vec4(wp+uShift,1.);vec2 ve=y.w<.02?vec2(0.):clamp((x.xy/x.w-y.xy/y.w)*.5,-1.,1.);oC=vec4(k*a,a);oV=vec4(ve*a,dd*a,a);}`);},
 // ---- the heaps: the voxel clouds of 29_clouds.js give the shape and the light that was traced through them; heads of all sizes are carved out of that
 heap(probe){return G_NOISE+G_DL+G_DEC+(probe?`uniform vec4 v0,v1,v2,v3;uniform vec3 uAt;`:`in vec3 vP;flat in vec4 v0,v1,v2,v3;`)+`uniform sampler3D uVol,uNoise;uniform mat4 uVPc,uPVPc;uniform vec3 uSun,uShift,uHzA,uHzB,uHz;uniform vec2 uOrg;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
`+this.G+`const vec3 LO=vec3(-1.3,-.08,-1.1375),DM=vec3(128.,288.,112.);float fold=.6;vec4 S;
// q: place in the cloud's own axes. Density 0..1
float body(vec3 p,float lod,float fp,bool fine){vec3 v=(p-LO)/${CVH};if(any(lessThan(v,vec3(0.)))||any(greaterThan(v,vec3(128.,v2.y,112.))))return 0.;float fo=1.+exp2(lod);fo=smoothstep(.3,1.+fo,v.y)*smoothstep(.3,1.+fo,v2.y-v.y);v.y+=v2.x;S=textureLod(uVol,v/DM,lod);S.a*=fo;float e=S.a;/* the next cloud in the store shines through at the ends */fold=.6;if(e<.03)return 0.;
 vec3 q=RT1*(p*vec3(1.,abs(v1.x)/v0.w,1.))+v2.z*vec3(.37,.71,.53);
 vec3 a=(textureLod(uBil,q*.62,0.).rgb-BM)*vec3(oct(.40,fp),oct(.20,fp),oct(.10,fp));float g=dot(a,vec3(1.25,.80,.50));fold=.50+dot(a,vec3(.85,.90,.75));
 if(fine){vec4 n=textureLod(uBil,(q.yzx-vec3(uLife*.004,uLife*.006,0.))*4.6+.57,0.);vec3 b=(n.rgb-BM)*vec3(oct(.054,fp),oct(.027,fp),oct(.0135,fp));float w=clamp(.7+a.r*1.8+a.g*1.5,.25,1.4);g+=dot(b,vec3(.46,.30,.18))*w;fold+=dot(b,vec3(.75,.60,.45))*w;g-=(n.a-.42)*.45*(1.-e)*oct(.09,fp);}
 fold=clamp(fold,0.,1.15);
 float n=oct(.16,fp);   // far off, where no head is seen any more, the plain soft shape stays: no cuts, no crumbs
 // and where there was next to nothing the heads add nothing
 return clamp((e+g*(1.15-.75*e)-mix(.07,.13,n))*mix(1.7,3.1,n),0.,1.)*smoothstep(.03,.16,e);}
`+(probe?`void main(){vec3 inv=vec3(v1.y/v0.w,1./v1.x,1./v0.w);float e=body((uAt-v0.xyz)*inv,0.,max(length(uAt)*uPix,.002)/v0.w,true);oC=vec4(e*v1.z*v1.w);oV=oC;}`:`uniform vec3 uLw;uniform float uHi;uniform sampler2D uBk;uniform float uHid;/* how much a heap goes under behind the sheet before it: uBk has the sheet's distance */void main(){vec3 rd=normalize(vP),inv=vec3(v1.y/v0.w,1./v1.x,1./v0.w),o=-v0.xyz*inv,d=rd*inv,hi=LO+vec3(128.,v2.y,112.)*${CVH};
 vec3 a=(LO-o)/d,b=(hi-o)/d,mn=min(a,b),mx=max(a,b);float t0=max(max(mn.x,mn.y),max(mn.z,.03)),t1=min(mx.x,min(mx.y,mx.z));if(t1<=t0)discard;
 float ld=length(d),st=max(${CVH}*1.0/ld,t0*uPix*.8),lod=clamp(log2(st*ld/${CVH})-.3,0.,3.),mu=dot(rd,uSun),vz=length(uMot-rd*dot(uMot,rd));vec3 su=uSun*inv/v0.w*v0.w;float sl=1./length(su);su*=sl;
 float jt=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),t=t0+st*(.1+.3*jt),T=1.,wd=0.;vec3 C=vec3(0.);
 float sf=st*.42;/* the thin veils at the rim are thinner than a long step: hit or missed they would stand there as a grid of dots */
 for(int i=0;i<330;i++){if(t>=t1||T<.025)break;vec3 p=o+d*t;float fp=max(t*uPix,vz*.06)/v0.w;float e=body(p,lod,fp,T>.2);
  if(e<=.001){t+=S.a<.03?st:sf;continue;}
  float sn=e<.45?sf:mix(sf,st,min(1.,(e-.45)*3.));
  vec4 s=S;float f0=fold,k=1.-exp(-e*v1.z*17.*sn*ld);
  if(T*k>.004){float h=max(.028,fp*1.3),e1=body(p+su*h,lod,fp,true),e2=body(p+su*h*2.9,lod,fp*1.7,false),e3=body(p+su*h*7.,lod+.6,fp*3.,false);
   // near the skin the way is walked, deeper in the light traced beforehand tells how much gets there
   float od=(e1*1.4+e2*2.9)*h*13.+e3*h*22.-log(clamp(s.r,.03,1.))*1.9,hy=clamp((p.y-.05)/max(v2.y*${CVH}*.8,.1),0.,1.),up=clamp(s.b*s.b*.85+.30*hy-.08,0.,1.);
   // a low flat cloud is thin: the sun comes through it, its underside is no darker than the shade of the great banks
   float lw=max(uLw.x*(1.-smoothstep(.75,1.70,v1.x)),uLw.y);lw=max(lw,uHi*smoothstep(.5,1.5,v0.y))/* torn clouds above her: the sun shines through them */;od*=1.-.62*lw;up=mix(up,max(up,.72),lw);f0=mix(f0,max(f0,.58),lw);
   vec3 c=glow(od,f0,up,mix(castAt(rd*t+vec3(0.,.30,0.)),1.,lw*.6),mu,e)+uSunL*lw*.085*exp(-od*.12);C+=T*k*c;wd+=T*k*t;T*=1.-k;}
  t+=sn;}
 float A=1.-T;if(A<.004)discard;C/=A;wd/=A;A=min(1.,A*1.026);vec3 c=enc(C);
 float hz=uHz.z*(1.-exp(-max(0.,wd-uHz.y)*uHz.x));vec3 hc=mix(uHzA,uHzB,pow(max(0.,dot(normalize(rd.xz),normalize(uSun.xz))),12.));c=mix(c,D(hc.r,hc.g,hc.b),hz);
 A*=v1.w;if(uHid>0.){vec4 b=texelFetch(uBk,ivec2(gl_FragCoord.xy),0);if(b.a>.02)A*=1.-uHid*min(1.,b.a)*smoothstep(.6,2.4,wd-b.z/b.a);if(A<.004)discard;}if(uLw.z>0.){vec2 w=normalize(uMot.xz+1e-5);float la=abs(v0.x*w.y-v0.z*w.x);A*=mix(1.,smoothstep(4.,9.5,length(v0.xyz)),uLw.z*(1.-smoothstep(.6,1.1,v1.x))*(1.-smoothstep(2.8,4.4,la)));}
 vec3 wp=rd*wd;vec4 x=uVPc*vec4(wp,1.),y=uPVPc*vec4(wp+uShift,1.);vec2 ve=y.w<.02?vec2(0.):clamp((x.xy/x.w-y.xy/y.w)*.5,-1.,1.);oC=vec4(c*A,A);oV=vec4(ve*A,wd*A,A);}`);},
 // ---- towers and far crests: painted cards. The same heads are cut into their light and their rim, seen where they stand
 sky(){let s=HIGH.txt.hienv;const r=(a,b)=>{if(!s.includes(a))throw new Error('cloud volume, sky: '+a.slice(0,40));s=s.replace(a,b);};
  r('vec3 rampc(float l)',`uniform sampler3D uBil;uniform float uLife,uRimE;const vec3 BM=vec3(.70);
float octs(float size,float fp){return smoothstep(1.3,3.6,size/fp);}
vec2 heads(vec2 q,float fp,float g){vec3 p=vec3(q*.235*g,uLife*.0025);p=vec3(p.x*.82+p.z*.4,p.y*.93+p.x*.21,p.z+p.x*.30-p.y*.26);vec3 a=textureLod(uBil,p,0.).rgb-BM,b=textureLod(uBil,p.yzx*4.3+.4,0.).rgb-BM;a*=vec3(octs(1.06/g,fp),octs(.53/g,fp),octs(.27/g,fp));b*=vec3(octs(.25/g,fp),octs(.12/g,fp),octs(.06/g,fp));float w=clamp(.8+a.r*1.4+a.g,.3,1.4);return vec2(dot(a,vec3(1.,.62,.36))+dot(b,vec3(.20,.10,.06))*w*w,dot(a,vec3(.5,.55,.5))+dot(b,vec3(.55,.45,.3))*w);}
// h: light and cover of the card at u. q: the place in degrees of the card, sd: towards the sun, wide: cover seen wide
void carve(inout vec4 h,vec2 q,vec2 sd,float fp,float wide,float near,float g){vec2 n=heads(q,fp,g),m=heads(q+sd*.12/g,fp*1.2,g);float in_=smoothstep(.45,1.,wide);
 h.r=clamp(mix(h.r,.47+(h.r-.50)*1.30,in_)+((n.x-m.x)*.36+n.y*.20)*mix(.45,1.,h.r),0.,1.);
 h.a*=smoothstep(.26,.66,wide+n.x*.50+.10);h.r=min(1.,h.r+near*.35*(1.-in_)*smoothstep(-.2,.3,n.x));
 if(uRimE>0.){float b=smoothstep(.14,-.10,n.y+n.x*.6);h.r*=1.-uRimE*(1.-in_)*(.25+.45*b);h.a*=mix(1.,smoothstep(.12,.55,wide+n.x*1.1+n.y*.35),uRimE);}}
vec2 toSun(vec2 q0,vec3 s){vec2 d=vec2(degrees(atan(s.x,-s.z)),degrees(asin(s.y)))-q0;return d/max(length(d),.5);}
vec3 rampc(float l)`);
  
  r('vec4 h=texture(t,u);if(h.a<.003)return;vec3 k=rampc(h.r);','vec4 h=texture(t,u);if(h.a<.003)return;if(op>.99){vec2 z=vec2(textureSize(t,0));if(abs(z.x/z.y-6.667)>.1)carve(h,u*z/z.y*18.,vec2(-.6,.8),18./z.y*max(.6,fwidth(u.y)*z.y),textureLod(t,u,3.6).a,w*.6,.62);}vec3 k=rampc(h.r);');
  r('if(h.a<.003)return;h.r=mix(h.r,.40','if(h.a<.003)return;carve(h,q,toSun(q0,uSd.xyz),114.6/(uF*uRes.y)/k.z,textureLod(t,u,4.).a,w,.40);h.r=mix(h.r,.40');return s;},
 // ---- small torn clouds and the wisps right on her way: their old shapes, eaten into and lit as the others
 frag(){let s=HIGH.txt.hifrag;/* the text with her height in it: without it they hung half as deep under her, twice the size */const r=(a,b)=>{if(!s.includes(a))throw new Error('cloud volume, rags: '+a.slice(0,40));s=s.replace(a,b);};

  r('float dn(',CLOUDV.G+G_DEC+'float dn(');
  r('+uSeed*3.7','');r('i<8','i<12');r('-m*(13.','-m*.667*(13.');r(')/8.,y=',')/12.,y=');
  r('if(m<0.)continue;','if(m<0.)continue;/* only within its old outline: heads added outside it made a cloud where there was none */{float fp=max(length(p)*uPix,length(uMot-d*dot(uMot,d))*.06);vec3 e=(textureLod(uBil,RT1*q*.70,0.).rgb-BM)*vec3(oct(.36,fp),oct(.18,fp),oct(.09,fp));m+=(dot(e,vec3(.115,.075,.05))-.017*oct(.36,fp))*smoothstep(0.,.05,m);fold=clamp(.62+dot(e,vec3(.7,.8,.8)),0.,1.15);}if(m<0.)continue;');
  r('vec3 C=vec3(0.);','vec3 C=vec3(0.);float fold=.6;');
  r('C+=T*al*texture(uRamp,vec2(clamp(l,0.,1.)*.984+.008,.5)).rgb;','C+=T*al*glow(max(g,0.)*14.+max(g2,0.)*9.+(1.-Y)*.5,fold,.45+.5*Y,castAt(p),mu,min(1.,m*8.));');
  r('C=mix(D(118.,108.,178.)*a,C,smoothstep(.0,.55,a));C=mix(C,C*vec3(1.05,1.,.94)+vec3(.03,.012,0.)*a,w);','C=enc(C/a)*a*mix(.74,1.,smoothstep(.0,.55,a));');
  // far out they are mere grain: over the open sea they come in more slowly
  r('float fd=smoothstep(42.,24.,zf)','float fd=mix(smoothstep(42.,24.,zf),smoothstep(34.,9.,zf),uWide)');r('uniform float uSeed,uUp;','uniform float uSeed,uUp,uWide;');return s;},
 smoke(){let s=FS_HISMOKE;const r=(a,b)=>{if(!s.includes(a))throw new Error('cloud volume, wisps: '+a.slice(0,40));s=s.replace(a,b);};

  r('float sm(',CLOUDV.G+G_DEC+'uniform float uWi;float sm(');r('vec4 A=uA[i];','vec4 A=uA[i];A.w*=uWi*mix(.16,1.,smoothstep(3.,14.,length(A.xyz)));/* she tears through them: a veil over all the picture for two pictures would be a blink */');r('+mod(uSeed,8.)*5.588','');
  r('C+=T*al*mix(dark,lit,clamp(.55+(n-n2)*5.+.25*u.y,0.,1.));','C+=T*al*enc(glow(max(0.,1.1-(n-n2)*7.-u.y*.6),clamp(.62+(n-n2)*2.,.3,1.),.6+.35*u.y,castAt(p),mu,al));');return s;},
 // ---- the shadows of the heaps on the plane y = Y, seen along the sun
 VC:`#version 300 es
layout(location=0)in vec2 aQ;layout(location=1)in vec4 aA;layout(location=2)in vec4 aB;uniform vec4 uCastR;uniform vec2 uDir;out vec2 vQ;flat out vec2 vH;void main(){vQ=aQ;vH=aB.zw;vec2 p=aA.xy+uDir*aQ.y*aA.w+vec2(-uDir.y,uDir.x)*aQ.x*aA.z;gl_Position=vec4((p-uCastR.xy)*uCastR.z*2.,0.,1.);}`,
 FC:`in vec2 vQ;flat in vec2 vH;out vec4 o;void main(){float r=length(vQ);if(r>1.)discard;o=vec4(vH.x*smoothstep(1.,.45,r),vH.y,0.,1.);}`,
 cast(list,sun,up){const R=38,Y=-1.1+up,l=Math.hypot(sun[0],sun[2]),u=[sun[0]/l,sun[2]/l],ct=l/sun[1],TOP={cu1:.62,cu2:.85,bank:.40,frac:.34,strat:.24,wall:1},WD={cu1:.80,cu2:.95,bank:1.0,frac:.55,strat:.62,wall:.9},rt=this.rs||=new RT(384,384,1,{}),a=[];
  for(const e of list){const h=TOP[e.t]*(e.sy||e.s),yt=e.p[1]+h,s=WD[e.t]*e.s,k=(yt-Y)*ct;if(Math.hypot(e.p[0],e.p[2])>R+s)continue;a.push(e.p[0]-u[0]*(e.p[1]+h*.5-Y)*ct,e.p[2]-u[1]*(e.p[1]+h*.5-Y)*ct,s,s*.85+h*.5*ct,0,0,.72*(e.a??1)*Math.min(1,(e.d??1)*.7)*(1-sstep(R*.6,R,Math.hypot(e.p[0],e.p[2]))),yt);}
  const U={uCastR:[0,0,1/(2*R),Y],uDir:u};rt.bind([0,-99,0,1]);if(a.length){this.pc||=new Prog('cvcast',this.FC,this.VC);gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);gl.blendFunc(gl.ONE,gl.ONE);gl.disable(gl.CULL_FACE);gl.disable(gl.DEPTH_TEST);this.pc.use(U);const m=new Mesh([-1,-1,1,-1,1,1,-1,-1,1,1,-1,1],[2],null,a,[4,4]);m.draw();gl.bindVertexArray(null);gl.deleteVertexArray(m.vao);gl.blendEquation(gl.FUNC_ADD);gl.disable(gl.BLEND);}return{uCast:rt.tex[0],uCastR:U.uCastR};},
 // all heaps round her at picture n, as HIGH.draw picks them
 list(n,cam){const H=HIGH,up=H.sink(n,cam),L=[],M=[];if(HSPD.on(n))HSPD.near(n,H.aside(n,H.at(HSPD.k(n),HSPD.maps(n).dp),0),up,L,M);else{const o=H.aside(n,H.at(H.k(n)),0);for(const e of H.cl){const x=e.x-o[0],z=e.z-o[1];if(Math.hypot(x,z)<46)L.push({...e,p:[x,e.y+up,z]});}}return[...L,...M];},
 heaps(n,cam,sun){return this.cast(this.list(n,cam),sun,HIGH.sink(n,cam));},
 uni(){const s=this.shs,e=s.ev||0;return{uBil:ABCLOUD.bil,uLife:s.t,uPix:4/H/s.F*1.1,uSunL:V.mix([1.60,1.01,.80],[2.15,.98,.78],e),uSkyL:V.mix([.168,.142,.385],[.17,.145,.38],e),uRose:V.add(V.mul([.62,.10,.13],e),V.mul([3.0,.26,.34],sstep(4150,4192,s.n))),uLowL:V.mix([.052,.047,.19],[.055,.040,.20],e)};},
 init(){this.pb=new Prog('cvsheet',this.sheet());this.ph=new Prog('cvheap',this.heap(),VS_CVOL);this.pf=new Prog('cvrags',this.frag());this.pw=new Prog('cvwisps',this.smoke());this.pe=new Prog('cvsky',this.sky());},
 // for whoever flies through them. density(p,n): how much cloud is at the place p at picture n of the flight (JNOW): 0 clear air .. 1 inside. p: seen from the eye, axes and units of the sky (toSky makes them out of a place of scene S)
 // where(p,n): {d: 0..1, sheet: depth under the skin of the sheet there (units, below 0 outside), top, foot: the sheet's upper and lower side there (or -9)}. Both ask the graphics card with the very shape that is drawn: ask for few places, and keep the answer
 toSky(p,cam,n){const h=HIGH.cam(cam,n),z=w=>w.map((v,i)=>i>11?+(i>14):v),s=(.5-min(0,HIGH.sink(n,cam)))/max(cam.pos[1]-52,20);return V.mul(M.dir(M.mul(z(h.w),M.invRigid(z(cam.w))),V.sub(p,cam.pos)),s);},
 density(p,n){return this.where(p,n).d;},
 where(p,n){if(!HIGH.ready)HIGH.init();const g=gl,was=[g.getParameter(g.FRAMEBUFFER_BINDING),g.getParameter(g.VIEWPORT)],hs=HSPD.on(n),Q=hs?HSPD.maps(n):HIGH,o=HIGH.aside(n,HIGH.at(hs?HSPD.k(n):HIGH.k(n),Q.dp),0),of=HIGH.aside(n,HIGH.atF(n),0),up=HIGH.sink(n),t=this.rp||=new RT(1,1,2,{fmt:g.RGBA32F}),b=new Float32Array(4);
  this.shs||={n,t:n/24,F:1.4};const u={...this.uni(),uNoise:NOISE3,uAt:p,uOrg:o.slice(0,2),uUp:up,tMap:Q.tMap,uMap:Q.mapR,uWay:[...(hs?HSPD.way(n):HIGH.way(HIGH.k(n))).slice(0,3),sstep(3222,3236,n)*(1-sstep(4130,4165,n))],uMot:[0,0,0],uLow:this.low(n),uFlo:this.floor(n),uCalm:this.calm,uFr:this.fru(n).u,uLate:this.late(n),tFlo:Q.tFlo,uMapF:Q.mapF,uDri:[of[0]-o[0],of[1]-o[1],n<4182?1:0],...PWAY.sheet(n),uVol:cloudTex(),...this.one(n),uShift:[0,0,0]},ask=(q,v)=>{t.bind();g.disable(g.BLEND);g.disable(g.DEPTH_TEST);g.disable(g.CULL_FACE);fsq(q,{...u,...v});g.readPixels(0,0,1,1,g.RGBA,g.FLOAT,b);return[...b];};
  const q=ask(this.qb||=new Prog('cvsheetat',this.sheet(1))),out={d:q[0],sheet:q[1],top:q[2],foot:q[3]};
  for(const c of this.list(n)){const l=[(p[0]-c.p[0])/c.s,(p[1]-c.p[1])/(c.sy||c.s),(p[2]-c.p[2])/c.s];if(Math.abs(l[0])>1.3||Math.abs(l[2])>1.14||l[1]<-.08||l[1]>1.5)continue;const v=CVOL[c.t];out.d=max(out.d,ask(this.qh||=new Prog('cvheapat',this.heap(1)),{v0:[...c.p,c.s],v1:[c.sy||c.s,c.m||1,min(1,c.d??1),c.a??1],v2:[v[0],v[1],c.r||0,c.g||0]})[0]);}
  g.bindFramebuffer(g.FRAMEBUFFER,was[0]);g.viewport(...was[1]);return out;},
 // what HIGH.draw asks for, given with our programs
 swap(cam,n,t){const H0=HIGH,A=H0.A,me=this,o={env:H0.env,frag:H0.frag,bank:H0.bank,vol:A.vol,cbl:A.cbl,lay:H0.lay},c=H0.cam(cam,n);if(!this.pb)this.init();this.shs={n,t,F:c.F,ev:H0.evening(n)};
  const drawn=o.vol;let cs=null,bk=0;const hd=this.hid(n),K=this.bk||=new RT(W>>1,H>>1,1);const ps=HSPD.ps;
  H0.env={use(u){me.pe.use({...u,...me.uni(),uRimE:me.rim(n)});}};
  H0.frag={use(u){cs||=me.heaps(n,cam,A.sun);H0.rC.bind();blendPre();me.pf.use({...u,...me.uni(),uWide:HSPD.wide(n),...cs,uMot:u.uShift});}};HSPD.ps={use(u){me.pw.use({...u,...me.uni(),uWi:me.wisp(n),...cs,uMot:u.uShift});}};
  H0.bank={use(u){const F=me.fru(n),O=me.one(n),z=F.sh&&{uShift:[F.sh[0],u.uShift[1],F.sh[1]]};if(z){u={...u,...z,uWay:[u.uWay[0],u.uWay[1],u.uWay[2]+F.way,u.uWay[3]]};}if(O.uShift)O.uShift=u.uShift=[O.uShift[0],u.uShift[1],O.uShift[1]];bk=hd;me.pb.use({...u,...me.uni(),uFr:F.u,uLate:me.late(n),uLow:me.low(n),uFlo:me.floor(n),uCalm:me.calm,...me.handU(n,cam),...O,...cs,uMot:u.uShift});}};
  A.vol={draw(l,U){if(!cs){cs=me.heaps(n,cam,A.sun);H0.rC.bind();}if(bk>0){const C=H0.rC.bind(),g=gl;g.bindTexture(g.TEXTURE_2D,K.tex[0]);g.readBuffer(g.COLOR_ATTACHMENT1);g.copyTexSubImage2D(g.TEXTURE_2D,0,0,0,0,0,C.w,C.h);g.readBuffer(g.COLOR_ATTACHMENT0);}const p=CloudSet.p;CloudSet.p={use:u=>me.ph.use({...u,uBk:K.tex[0],uHid:bk,...me.uni(),uLw:[me.low1,me.lowF(n),me.pass(n)],uHi:.95*HSPD.wide(n),...cs,uMot:U.uShift})};try{drawn.draw(l,U);}finally{CloudSet.p=p;}}};
  A.cbl={use(u){const k=me.floor(n)*(HSPD.brake(n)?sstep(1,.18,HSPD.slow(n)):1),a=mix(me.shut[0],me.shutF[0],k),b=mix(me.shut[1],me.shutF[1],k);o.cbl.use({...u,uK:min(u.uK*a,b-.17*(1-k)*sstep(4105,4145,n)),uX:u.uX*.4});}};
  H0.lay={use(u){o.lay.use({...u,uSh:u.uSh*.45});}};   // less crispening: it drew a bright line round everything small
  return()=>{H0.lay=o.lay;H0.env=o.env;H0.frag=o.frag;HSPD.ps=ps;H0.bank=o.bank;A.vol=o.vol;A.cbl=o.cbl;};}};
{const own=HIGH.draw0||HIGH.draw;HIGH.draw0=own;HIGH.draw=function(rt,cam,pc,n,t,...r){if(CLOUDV.off||!ABCLOUD.bil)return own.call(this,rt,cam,pc,n,t,...r);if(!this.ready)this.init();const back=CLOUDV.swap(cam,n,t);try{return own.call(this,rt,cam,pc,n,t,...r);}finally{back();}};}
