// ---------- the rider on the GPU: skinned body, simulated dress / bow / hair guides, strand hair, straw, soft ambient shadows ----------
// Ambient light: 32 directions, each with its own small depth map (one atlas) of a ball around her: soft shadows from the sky, evaluated per vertex.
const RAMB={n:32,c:[0,.16,.17],r:.84,s:160};
const G_AMB=`
uniform sampler2DShadow uAtl;uniform vec3 uAd[32],uAx[32],uAy[32],uAl[32],uAc,uF2,uF3;uniform float uAr;
float atl(int i,vec3 q){vec2 uv=vec2(dot(q,uAx[i]),dot(q,uAy[i]))/uAr;if(max(abs(uv.x),abs(uv.y))>.97)return 1.;return texture(uAtl,vec3((uv*.5+.5+vec2(i&7,i>>3))/vec2(8.,4.),.5-.5*dot(q,uAd[i])/uAr-.0035));}
float gOff=.010;   // distance from the surface at which the shadows of the surroundings are looked up
// E: light arriving on the outside, B: on the inside, D: main direction of E, f: visibility of the two fill lights
void ambientAt(vec3 p,vec3 n,out vec3 E,out vec3 B,out vec3 Dm,out vec2 f){E=vec3(0.);B=vec3(0.);Dm=vec3(0.);f=vec2(0.);vec2 w=vec2(1e-4);vec3 a=p+n*gOff-uAc,b=p-n*.010-uAc;
 for(int i=0;i<32;i++){float c=dot(n,uAd[i]);float v=atl(i,c>0.?a:b);vec3 l=uAl[i]*(abs(c)*v*.125);if(c>0.){E+=l;Dm+=uAd[i]*dot(l,vec3(.3,.5,.2));}else B+=l;
  vec2 k=pow(max(vec2(0.),vec2(dot(uAd[i],uF2),dot(uAd[i],uF3))),vec2(22.));w+=k;f+=k*v;}f/=w;}
`;
const VS_SKIN=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aI;layout(location=3)in vec4 aW;layout(location=4)in float aL;uniform mat4 uB[24],uBp[24];uniform float uTip,uPk,uPks;uniform vec3 uLid;out vec3 oP,oN,oQ;
uniform vec4 uBr,uBq,uBs;   // the dark core between the straws follows their length, radius, bend and lift (path() in G_STRAWV)
vec3 core(vec3 r){float t=(r.z-.41)/.86,k=smoothstep(.10,.75,t)*t,lq=(uBr.x-.1)/.9;r.xy*=mix(1.,uBr.y*(1.+uBq.w*t),smoothstep(.12,.40,t))*(1.-.35*max(-uBs.y,0.)*smoothstep(.3,.6,t));r.y*=mix(1.,uBs.x,smoothstep(.10,.45,t));r.z=.41+.86*(t*mix(1.,.80,max(uBs.y,-2.*uBs.y)*smoothstep(.4,1.,t))*lq+.1*(1.-lq)*(1.-exp(-10.*t)));r.y+=uBq.y*k-.013*k*k;float z=r.z-.46;vec3 o=vec3(r.x*cos(uBr.z)+z*sin(uBr.z),r.y,z*cos(uBr.z)-r.x*sin(uBr.z));o=vec3(o.x,o.y*cos(uBr.w)+o.z*sin(uBr.w),o.z*cos(uBr.w)-o.y*sin(uBr.w)+.46);return mix(r,o,smoothstep(0.,.12,z));}
void main(){ivec4 b=ivec4(aI*255.+.5);vec3 r=aP,nn=aN;if(aL!=0.){float c=cos(aL*uLid.z),s=sin(aL*uLid.z);vec2 d=r.yz-uLid.xy;r.yz=uLid.xy+vec2(d.x*c+d.y*s,d.y*c-d.x*s);nn.yz=vec2(nn.y*c+nn.z*s,nn.z*c-nn.y*s);}if(b.x==1&&r.z>.06&&r.y>.14&&r.y<.60){float w=smoothstep(.06,.115,r.z);r.xy=mix(r.xy,vec2(0.,.35)+(r.xy-vec2(0.,.35))*uPks,w);r.z=mix(r.z,.10+(r.z-.10)*uPks,w);r.y+=uPk*w;}if(b.x==18&&r.z<-.45)r.z=-.45+(r.z+.45)*uTip;if(b.x==18&&r.z>.46)r=core(r);vec4 w=aW/(aW.x+aW.y+aW.z+aW.w);mat4 m=uB[b.x]*w.x+uB[b.y]*w.y+uB[b.z]*w.z+uB[b.w]*w.w,q=uBp[b.x]*w.x+uBp[b.y]*w.y+uBp[b.z]*w.z+uBp[b.w]*w.w;oP=(m*vec4(r,1.)).xyz;oN=normalize(mat3(m)*nn);oQ=(q*vec4(r,1.)).xyz;gl_Position=vec4(0.,0.,0.,1.);}`;
const VS_RDEP=`#version 300 es
layout(location=0)in vec3 aP;uniform mat4 uMVP;void main(){gl_Position=uMVP*vec4(aP,1.);}`;
const FS_RDEP=`void main(){}`;
// meshes (body, dress, bow): position, normal, previous position + colour/material/rest position
const VS_RMESH=`#version 300 es
precision highp sampler2DShadow;
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aQ;layout(location=3)in vec3 aR;layout(location=4)in vec4 aC;layout(location=5)in vec4 aM;layout(location=6)in float aK;
uniform mat4 uM,uPM,uVPo,uPVPo;uniform float uUnder,uHide,uThin,uShoe;out vec3 vP,vN,vR,vE,vB,vD;out vec4 vC,vM,vS,vV;out vec3 vF;`+G_AMB+`
void main(){vec4 w=uM*vec4(aP,1.);if(uThin>0.){/* the arm under the sleeve is slimmer in the image in the glass, so that no skin stands out beside the cloth: t runs from the shoulder (0) to the elbow (1) */float t=dot(vec3(abs(aR.x),aR.y,aR.z)-vec3(.108,.5,-.010),vec3(3.186,-3.525,.119));w.xyz-=mat3(uM)*aN*uThin*smoothstep(.05,.25,t)*(1.-smoothstep(1.05,1.22,t));}vP=w.xyz;vN=mat3(uM)*aN;vR=aR;vC=aC;vM=aM;vec2 f;vec3 d;gOff=aR.y>.63&&aR.y<.80&&aR.z<-.06?.026:.010;ambientAt(aP,aN,vE,vB,d,f);vD=mat3(uM)*d;vF=vec3(f,aK);vS=uVPo*w;vV=uPVPo*(uPM*vec4(aQ,1.));gl_Position=vS;
 // the shorts (rough .95) lie uUnder metres deeper than they are, so that they do not show through the skirt
 if(uUnder>0.&&aM.x>.9&&aM.w<.2){vec4 q=uVPo*vec4(w.xyz+normalize(vec3(uVPo[0][3],uVPo[1][3],uVPo[2][3]))*uUnder,1.);gl_Position.z=q.z/q.w*vS.w;}
 // journey: skin and shorts under the dress lie uHide metres deeper, shins and shoes half of it: where they touch the cloth from inside, single light or dark pixels of them came through it
 if(uHide>0.&&(aM.w>.7||aM.w<.2&&aM.x>.9||aM.w>.1&&aM.w<.4&&aR.y<-.5)){float h=aM.w<.2?1.:mix(.5,1.,smoothstep(-.135,-.110,aR.y))*(1.-smoothstep(.50,.53,aR.y))*smoothstep(-.205,-.180,aR.z);vec4 q=uVPo*vec4(w.xyz+normalize(vec3(uVPo[0][3],uVPo[1][3],uVPo[2][3]))*(uHide*h+uShoe*(1.-smoothstep(-.135,-.110,aR.y))),1.);gl_Position.z=q.z/q.w*vS.w;}}`;
// The painted cels share a light table. The two cuts are in the angle of each
// light, before exposure, so they stay attached to the model through dusk and lightning.
// Keep light coloured in the shadows and let the palette survive the neon at night.
const G_RIDER_CEL=`
float celLevel(float x,float w){
 return .025+.52*smoothstep(.105-w,.105+w,x)+.33*smoothstep(.70-w,.70+w,x);
}
vec3 celLamp(vec3 c){
 c=max(c,vec3(0.));
 return mix(c,vec3(dot(c,vec3(.3,.55,.15))),.18);
}
vec3 celLight(vec3 pigment,vec3 n,vec3 sky,float sun,vec2 fill,float shade,float skin,float width){
 float w=clamp(width,.045,.23);
 float key=mix(sun,smoothstep(.24,.76,sun),.54);
 float face=celLevel(dot(n,uSun)+.21*skin,w);
 vec3 bounce=mix(max(sky,vec3(0.)),max(.52*uHor+.30*uSky+.18*uGnd,vec3(0.)),.23);
 // The cool underside of a fold and a warm reflected light on skin.
 vec3 tint=mix(vec3(.82,.95,1.18),vec3(1.13,.88,.83),skin);
 vec3 bounceTint=mix(tint,vec3(1.),.63*smoothstep(-.14,.06,n.y));
 vec3 light=celLamp(bounce)*bounceTint*clamp(shade,.12,1.);
 light+=.318*(celLamp(uSunC)*key*face+
              celLamp(uL2C)*fill.x*celLevel(dot(n,uL2)+.11*skin,w)+
              celLamp(uL3C)*fill.y*celLevel(dot(n,uL3)+.11*skin,w))*
              mix(.50,1.,clamp(shade,0.,1.));
 light=mix(light,vec3(dot(light,vec3(.32,.54,.14)))*vec3(1.03,.99,.93),.29*skin);
 return pigment*light;
}
// Take the hue of the actual light on the material. The cel supplies the
// steps in brightness. Keep the original exposure near shadows and bright glints.
vec3 celFromLight(vec3 lit,vec3 painted,float amount){
 const vec3 Y=vec3(.30,.60,.10);
 vec3 base=max(lit,vec3(0.));
 float key=dot(base,Y),level=dot(max(painted,vec3(0.)),Y);
 float relief=clamp((level+.002)/(key+.002),.53,1.64);
 return base*mix(1.,relief,amount);
}
// Three swatches from the painted daylight sheet, in scene-linear space.
// The same exposure and local colour follow the moving figure into the wood,
// the storm and the night streets. Smooth only the boundary of each tone.
vec3 celPaper(){
 vec3 light=max(vec3(0.),.36*uSky+.44*uHor+.20*uGnd+.138*uSunC+.067*(uL2C+uL3C));
 float lum=dot(light,vec3(.30,.56,.14));
 float value=mix(lum,clamp(.86+.14*lum,.9,1.25),smoothstep(.25,.90,lum));
 return value*mix(vec3(1.),clamp(light/max(lum,.0001),.25,2.5),.31);
}
vec3 celSwatch(vec3 low,vec3 middle,vec3 high,float tone,float width){
 float w=clamp(width,.035,.145);
 vec3 base=mix(low,middle,smoothstep(.32-w,.32+w,tone));
 return mix(base,high,smoothstep(.60-w,.60+w,tone))*celPaper();
}
// Colour of the narrow line where a surface turns away. Leave the outer
// silhouette to the compositor, which knows what is behind the rider.
vec3 celTurn(vec3 c,float nv,float strength){
 float k=(1.-smoothstep(.055,.23,abs(nv)))*strength;
 return mix(c,c*vec3(.29,.25,.40)+vec3(.003,.002,.005),k);
}
`;
const G_RLIT=G_RIDER_CEL+`
uniform vec3 uEyeO;uniform float uVelK,uMaxC;uniform vec4 uPt[3];uniform vec3 uPtC[3];
in vec3 vP,vN,vR,vE,vB,vD;in vec4 vC,vM,vS,vV;in vec3 vF;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
vec3 bump(vec3 n,vec3 p,float s,float k){float e=.35;vec3 q=p*s;float a=n3(q);vec3 g=vec3(n3(q+vec3(e,0,0))-a,n3(q+vec3(0,e,0))-a,n3(q+vec3(0,0,e))-a)/e;return normalize(n-k*(g-n*dot(g,n)));}
float dirt(vec3 p){return n3(p)*.6+n3(p*2.1+7.)*.4;}
void outp(vec3 c,float fz){vec2 v=(vS.xy/vS.w-vV.xy/vV.w)*.5*uVelK;oC=vec4(clamp(c,0.,uMaxC),1.);oV=vec4(v,length(uEyeO-vP),fz);}
// one opaque surface under sun, two fills, point lights, sky. tr: light through thin cloth, sk: skin, sh: sheen
// gWr: how far light wraps around skin, gSo: small features closer than this do not cast shadows, gLs: lightens cast shadows
// uShW: width (m) of the soft edge of cast shadows under a clouded sun, 0 = clear sun. The samples lie in the plane of the surface, so it does not shade itself
uniform float uShW;
float sunAt(vec3 p,vec3 n){if(uShW<=0.||uShOn<.5)return shadowAt(p,n);vec3 X=normalize(vec3(uSM[0][0],uSM[1][0],uSM[2][0])),Y=normalize(vec3(uSM[0][1],uSM[1][1],uSM[2][1]));float a=6.283*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),r=0.,nl=max(dot(n,uSun),.3);
 for(int i=0;i<40;i++){float t=a+float(i)*2.39996,d=sqrt((float(i)+.5)/40.)*uShW;vec3 o=X*(cos(t)*d)+Y*(sin(t)*d);o-=uSun*(dot(n,o)/nl);vec3 q=(uSM*vec4(p+n*.006+uSun*(.012+.25*d)+o,1.)).xyz*.5+.5;r+=any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.)))?1.:texture(uShadow,vec3(q.xy,q.z-.0012));}r/=40.;return uShW<.02?mix(shadowAt(p,n),r,uShW*50.):r;/* a width that grows from nothing begins with the sharp shadow */}
vec3 gWr=vec3(.22,.13,.10),gNg=vec3(0.);float gSo=0.,gLs=0.;   // gNg: normal of the surface, if the caller already knows it
vec3 surf(vec3 alb,vec3 N,vec3 V,float ro,float sp,float sheen,float tr,float sk,float metal,float ao,vec3 E,vec3 Bk){
 vec3 Ng=normalize(vN);if(!gl_FrontFacing)Ng=-Ng;if(dot(gNg,gNg)>.5)Ng=gNg;float s=mix(sunAt(vP+uSun*gSo,Ng),1.,gLs),nv=clamp(dot(N,V),.02,1.);vec3 F0=mix(vec3(sp),alb,metal),df=alb*(1.-metal);
 E=max(E+.75*dot(vD,N-Ng),E*.35);vec3 c=df*E*ao*mix(vec3(1.),pow(vec3(max(ao,.05)),vec3(-.14,.0,.03)),sk)+df*Bk*tr*.55;
 vec3 Ls[3]=vec3[3](uSun,uL2,uL3),Lc[3]=vec3[3](uSunC*s,uL2C*vF.x,uL3C*vF.y);float a=max(ro*ro,.02);
 for(int i=0;i<3;i++){vec3 L=Ls[i];float nl=dot(N,L),d=sat(nl);vec3 H=normalize(L+V);float nh=sat(dot(N,H)),vh=sat(dot(V,H));
  vec3 wa=gWr,w=mix(vec3(d),clamp((nl+wa)/(1.+wa),0.,1.),sk);float bk=sat(-nl);
  c+=Lc[i]*.318*(df*w+df*tr*bk*(.55+.45*pow(sat(dot(-L,V)),3.)));vec3 F=F0+(1.-F0)*pow(1.-vh,5.);float k=(ro+1.)*(ro+1.)*.125,g=1./((nv*(1.-k)+k)*(max(d,.001)*(1.-k)+k));c+=Lc[i]*F*ggx(nh,a)*g*d*.25*mix(1.,ao,.5);
  c+=Lc[i]*alb*sheen*pow(1.-nv,3.)*sat(nl*.7+.3)*.22;}
 vec3 R=reflect(-V,N);float oc=sat(ao*ao*1.1)*sat(dot(E,vec3(.6)));vec3 en=pano(R,2.+ro*5.)*uEnvI;c+=en*(F0+(max(vec3(1.-ro),F0)-F0)*pow(1.-nv,5.))*mix(oc,1.,.15)*mix(1.,1.6,metal);c+=alb*sheen*E*pow(1.-nv,3.)*.5;
 for(int i=0;i<3;i++)if(uPt[i].w>0.){vec3 d=uPt[i].xyz-vP;float q=dot(d,d),l=sqrt(q);d/=l;vec3 H=normalize(d+V);float nl=dot(N,d);c+=uPtC[i]/(q+uPt[i].w)*(df*(sat(nl*.8+.2)+tr*sat(-nl)*.5)*.318+ggx(sat(dot(N,H)),max(a,.05))*sat(nl)*.012*(1.+20.*metal))*mix(ao,1.,.3);}
 return c;}
`;
// body: skin, leather, canvas, wool, wood, metal. vM = rough, metal, weave, translucency (skin)
const FS_RBODY=G_NOISE+G_PANO+G_LIGHT+G_RLIT+`uniform vec3 uPackT,uSkinT,uFace;uniform float uPxS;uniform sampler2D uCanv,uLeat,uFold;uniform vec2 uJx;uniform float uUnd;
// shadow with a wide soft edge (rad in metres) and light that spreads under the skin: the same as on the face (FS_RHEAD), so that arms, legs and neck agree
float softSh(vec3 p,float rad){if(uShOn<.5)return 1.;vec4 q=uSM*vec4(p,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;float k=.5*length(vec3(uSM[0][0],uSM[1][0],uSM[2][0]))*rad,a=6.283*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),r=0.;for(int i=0;i<16;i++){float t=a+float(i)*2.39996,d=sqrt((float(i)+.5)/16.);r+=texture(uShadow,vec3(s.xy+vec2(cos(t),sin(t))*d*k,s.z-.0010));}return r/16.;}
vec3 skin(vec3 alb,vec3 N,vec3 S,vec3 V,float ro,float ao,vec3 E){
 float s=softSh(vP+S*.0065+uSun*.002,.0055);vec3 sh=pow(vec3(s),vec3(.80,.96,1.02)),Nr=normalize(mix(N,S,.80)),Ng=normalize(mix(N,S,.54)),Nb=normalize(mix(N,S,.38));vec3 a3=pow(vec3(max(ao,.02)),vec3(.78,1.,1.08));vec3 c=alb*E*a3;float nv=clamp(dot(N,V),.03,1.);
 vec3 Ls[3]=vec3[3](uSun,uL2,uL3),Lc[3]=vec3[3](uSunC*sh,uL2C*vF.x,uL3C*vF.y);const vec3 W=vec3(.48,.38,.33);
 for(int i=0;i<3;i++){vec3 L=Ls[i],nl=vec3(dot(Nr,L),dot(Ng,L),dot(Nb,L)),w=clamp((nl+W)/(1.+W),0.,1.);w*=mix(vec3(1.),w,.45);c+=Lc[i]*.318*alb*w*mix(vec3(1.),a3,.55);
  vec3 H=normalize(L+V),M=normalize(mix(N,S,.25));float nh=sat(dot(M,H)),vh=sat(dot(V,H)),d=sat(dot(M,L)),F=.028+.972*pow(1.-vh,5.);c+=Lc[i]*F*(ggx(nh,ro*ro)*.60+ggx(nh,.34)*.45)*d*.25/max(.35,nv+d*.5)*mix(1.,ao,.7);}
 vec3 en=pano(reflect(-V,N),4.5)*uEnvI;float oc=sat(ao*ao)*sat(dot(E,vec3(.6)));c+=en*oc*(.022+.22*pow(1.-nv,5.));c+=alb*E*pow(1.-nv,2.5)*.16*a3;
 for(int i=0;i<3;i++)if(uPt[i].w>0.){vec3 d=uPt[i].xyz-vP;float q=dot(d,d);c+=uPtC[i]/(q+uPt[i].w)*alb*sat(dot(S,d/sqrt(q))*.7+.3)*.318*mix(ao,1.,.3);}
 return c;}
// normal of a relief whose height changes by hx, hy metres to the next pixels
// (limited: along the outline the steps between pixels say nothing about the surface, and single white pixels would stand there)
vec3 relief(vec3 N,float hx,float hy){vec3 a=dFdx(vP),b=dFdy(vP),p=cross(b,N),q=cross(N,a);float d=dot(a,p);vec3 g=sign(d)*(hx*p+hy*q)/max(abs(d),1e-14);return normalize(N-g/max(1.,length(g)*1.2));}
// slivers of back faces along the outline keep the direction of the front, turned square to the view: flipped, they would be lit from the wrong side and draw a dotted line around every part
void main(){vec3 V=normalize(uEyeO-vP),N=normalize(vN);float vd=dot(N,V);if(vd<0.){if(vd<-.45)N=-N;else N=normalize(N-V*(vd-.02));}else if(!gl_FrontFacing&&vd>.45)N=-N;gNg=N;float px=uPxS*length(uEyeO-vP);vec4 vc=clamp(vC,0.,1.),vm=clamp(vM,0.,1.);vec3 alb=pow(vc.rgb,vec3(2.2)),r=vR;float ao=vc.a,ro=vm.x,me=vm.y,we=vm.z,sk=vm.w,fw=length(fwidth(r));if(sk<.2&&ro<.9&&r.y>.14&&r.y<.60)alb*=uPackT;   // pack and straps, not the shorts (rough .95)
 // the pale stitches are 1.2 mm thick: once a pixel is wider than that they would show as single white dots, so they take the colour of the leather
 if(abs(ro-.7)<.02&&max(me,max(we,sk))<.01&&dot(vc.rgb,vec3(.34))>.55)alb=mix(alb,vec3(.30,.155,.066)*uPackT,smoothstep(.0005,.0016,px));

 float fine=1.-smoothstep(.0006,.0022,fw),mid=1.-smoothstep(.003,.010,fw);
 // on the journey an underskirt of dark blue covers her legs down to below the knees: where two folds part, cloth is seen between them, never her leg
 if(uJx.x>0.&&sk>.6&&r.y<-.01&&r.y>-uUnd+.012*sin(atan(r.z,abs(r.x)-.14)*3.)&&abs(r.x)<.24){float w=n3(r*vec3(60.,22.,60.));sk=0.;ro=.9;we=0.;alb=vec3(.017,.040,.185)*(.95+.10*w);}
 if(sk>.5){vec3 S=N;float mi=1.-smoothstep(.0002,.0011,fw);N=bump(N,r,1500.,.035*mi);N=bump(N,r,520.,.03*mi);vec3 k=skin(alb*uSkinT,N,S,V,ro,ao,vE*uFace*vec3(1.11,1.035,.82));
  // journey: green light from a meadow or a wood does not turn skin yellow, the blood under it answers in red; it only gets a little paler
  if(uJx.x>0.){float l=dot(k,vec3(.3,.6,.1)),y=smoothstep(.50,.70,k.g/max(k.r,1e-5))*smoothstep(.95,.55,k.b/max(k.g,1e-5));vec3 n=vec3(1.,.520,.365);k=mix(k,n*l/dot(n,vec3(.3,.6,.1)),.92*y);}
  vec3 cSkin=celLight(alb*uSkinT,S,vE*uFace,softSh(vP+S*.007+uSun*.003,.008),vF.xy,ao,1.,.068);
  k=celTurn(celFromLight(k,cSkin,.72),dot(S,V),.48);
  // nor does the blue wood with its red and violet lights turn it pink as a sweet (film 940-1000)
  if(uJx.x>0.){float l=dot(k,vec3(.3,.6,.1)),g=max(k.g,1e-5),y=smoothstep(.72,1.02,k.b/g)*smoothstep(1.35,1.9,k.r/g);vec3 n=vec3(1.,.55,.41);k=mix(k,n*l/dot(n,vec3(.3,.6,.1)),.88*y);}
  outp(k,0.);return;}
 // on the journey, seen from behind and below, the pale soles would pass for bare skin: leather of the same red as the shoes, a little darker
 if(uJx.x>0.&&sk<.4&&r.y<-.5)alb=mix(alb,vec3(.120,.014,.012)*(.8+.4*n3(r*vec3(160.,90.,160.))),smoothstep(.22,.36,alb.g/max(alb.r,.01)));
 // code in the last material channel: .25 smooth clean leather (shoes), .5 wood with the grain along the stick
 float cl=smoothstep(.1,.2,sk)*(1.-smoothstep(.3,.4,sk)),vary=n3(r*vec3(115.,130.,115.))*.6+n3(r*270.+5.)*.4;
 if(sk>.4){float q=n3(vec3(r.xy*330.,r.z*7.)),t=n3(vec3(r.xy*1300.,r.z*24.));alb*=mix(1.,(.80+.42*q)*(1.+.16*(t-.5)*fine),mid*.9+.1);N=bump(N,r*vec3(1.,1.,.03),800.,.10*fine);ro=clamp(ro*(.9+.25*q),.05,1.);}   // wood
 else if(me<.5&&we>.02&&cl<.5){   // canvas (we > .5) and leather: pictures of 26c_rider_mat.js, laid on along the two directions closest to the surface; w: how worn it is
  vec3 rx=dFdx(r),ry=dFdy(r),g=abs(cross(rx,ry));float gm=max(g.x,max(g.y,g.z)),cn=step(.5,we),w=cn>.5?we*2.-1.:we*2.,k=length(dFdx(vP))/max(length(rx),1e-7);vec2 u=g.z>=gm?r.xy:g.x>=gm?r.zy:r.xz,ux=g.z>=gm?rx.xy:g.x>=gm?rx.zy:rx.xz,uy=g.z>=gm?ry.xy:g.x>=gm?ry.zy:ry.xz;
  // the one flight: threads are 1.3 mm apart; before they get thinner than two pixels they go over into plain cloth, or they stand there as a grid of dots
  float gz=uJx.x>0.?mix(1.,2.6,smoothstep(.00035,.0011,max(length(ux),length(uy)))):1.;
  vec4 d=cn>.5?textureGrad(uCanv,u/.128,ux*gz/.128,uy*gz/.128):textureGrad(uLeat,u/.128,ux/.128,uy/.128),b=textureGrad(uFold,u/.4+(g.z>=gm?vec2(.13,.41):vec2(.67,.08)),ux/.4,uy/.4);
  vec2 sl=(d.rg*2.-1.)*(cn>.5?1.:.5)+b.rg*(cn>.5?.90+1.4*w:.45+.9*w);if(uJx.x>0.)sl*=1.5;N=relief(N,dot(sl,ux)*k,dot(sl,uy)*k);
  alb*=d.b*2.13*(1.-(.10+.34*w)*smoothstep(.50,.78,b.a))*(1.+(.04+.12*w)*smoothstep(.46,.24,b.a));alb=mix(alb,alb*1.5+vec3(.020,.015,.010),b.b*(.25+.55*w));ro=clamp(ro+(d.a-(cn>.5?.76:.50))*.45+.10*b.b,.05,1.);}
 else if(me<.5){alb*=1.+(cl>.5?.05:.14)*(vary-.5);N=bump(N,r,900.,.05*fine);}
 else{float far=smoothstep(.0006,.0018,px)*(uJx.x>0.?.45:1.);ro=clamp(mix(ro*(.85+.35*n3(r*vec3(240.,900.,240.))),.7,far),.05,1.);alb*=1.-.55*far;}   // metal, a little scratched; buckles smaller than a few pixels are dull, or they sparkle
 // journey: the band round the straws is a cord of hemp, three strands twisted, with short loose fibres
 if(uJx.x>0.&&abs(r.z-.509)<.013&&abs(we-.30)<.06&&abs(length(r.xy)-.0462)<.012){float an=atan(r.y,r.x),b=atan(r.z-.509,length(r.xy)-.0462),q=3.*b+38.*an,k=1.-smoothstep(.0012,.0042,px),h=.5+.5*cos(q),fb=n3(vec3(q*1.3,b*9.-an*60.,an*9.));alb=mix(vec3(.24,.135,.055),vec3(.38,.24,.108),mix(.55,.35+.65*h,k))*mix(1.,.72+.5*fb,k);ao*=mix(.80,.48+.52*smoothstep(0.,.45,h),k);N=normalize(N+k*.55*sin(q)*normalize(vec3(-sin(an),cos(an),.35)));ro=.82;}
 float sheen=we>.05?.35:.05;if(me<.5)N=normalize(N+V*max(0.,.16-dot(N,V)));if(uJx.x>0.&&sk<.2)ao*=mix(.62,1.,smoothstep(.10,.65,dot(vE,vec3(.3,.5,.2))/uJx.x));
 vec3 c=surf(alb,N,V,ro,mix(.04,.045,cl),sheen,0.,0.,me,ao,vE,vB);
 float sh=shadowAt(vP,gNg);
 vec3 painted=celLight(alb,gNg,vE,sh,vF.xy,ao,0.,.072);
 c=celFromLight(c,painted,.70-.49*me);
 // Flat tawny panels, brown piping and two small metal catches. The panel
 // normals and seam shadows follow the actual lid and articulated straps.
 if(sk<.2&&vm.x<.90&&r.y>.14&&r.y<.60){
  float panel=smoothstep(.46,.58,we);
  float facing=dot(gNg,uSun);
  // where the light only grazes the leather the shadow is mere noise: there it counts for nothing, or ragged dark patches jump over the flat sides
  float graze=smoothstep(.02,.34,facing);
  float tone=.34+.20*gNg.y+.37*(.16*mix(.72,sh,graze)+.84*sat(facing)*mix(.72,sh,graze))+.16*panel-.41*(1.-ao);
  float pigment=dot(vc.rgb,vec3(.55,.35,.10));
  tone+=.13*(pigment-.54);
  vec3 pack=celSwatch(vec3(.111,.054,.032),vec3(.257,.111,.059),vec3(.540,.184,.087),tone,.15);   // a soft step: a flat side turns from dark to light over many pictures, not in one
  // Bring out the long seams and the dark surround of a buckle.
  pack*=mix(.57,1.,smoothstep(.18,.44,pigment));
  pack*=mix(.72,1.,smoothstep(.28,.78,vc.a));
  pack*=mix(1.,.75,.7*me);
  c=mix(pack,min(c,pack*1.48),.12+.21*me);
 }
 outp(celTurn(c,dot(gNg,V),.65),0.);}`;
// head: painted skin (rider_face.webp, front view) lit with separate normals per colour (light spreads under the skin), eyeballs with cornea, single lashes, crimson band
// vM.y: 0 skin, .25 eye, .5 hairs, .75 cloth; vM.z: thin red parts (ear), vM.w: scalp under the hair; vSn: smoothed normal, vTx: share of the painting
const VS_RHEAD=VS_RMESH.replace('uniform mat4 uM,','layout(location=7)in vec4 aSn;uniform mat4 uHdM;out vec3 vSn;out float vTx;uniform mat4 uM,').replace('vR=aR;','vR=aR;vTx=aSn.w;{vec3 q=mat3(uHdM)*(aSn.xyz*2.-1.);vSn=mat3(uM)*normalize(mix(aN,q,smoothstep(.600,.640,aR.y)));}').replace('ambientAt(aP,aN,','ambientAt(aP,normalize(transpose(mat3(uM))*vSn+aN*.35),').replace('gOff=aR.y>.63&&aR.y<.80&&aR.z<-.06?.026:.010;','gOff=aR.y>.63&&aR.y<.80&&aR.z<-.06?.024:.012;');
const FS_RHEAD=G_NOISE+G_PANO+G_LIGHT+G_RLIT+`uniform vec3 uSkinT,uFace,uEyeH,uIrisA,uIrisB,uIrisC,uSkTex;uniform vec4 uEyeS;uniform vec2 uGaze;uniform float uClose;uniform sampler2D uSkin;in vec3 vSn;in float vTx;
float sm(float a,float b,float x){return smoothstep(a,b,x);}
// shadow with a wide soft edge (rad in metres)
float softSh(vec3 p,float rad){if(uShOn<.5)return 1.;vec4 q=uSM*vec4(p,1.);vec3 s=q.xyz*.5+.5;if(any(lessThan(s,vec3(0.)))||any(greaterThan(s,vec3(1.))))return 1.;float k=.5*length(vec3(uSM[0][0],uSM[1][0],uSM[2][0]))*rad,a=6.283*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))),r=0.;for(int i=0;i<16;i++){float t=a+float(i)*2.39996,d=sqrt((float(i)+.5)/16.);r+=texture(uShadow,vec3(s.xy+vec2(cos(t),sin(t))*d*k,s.z-.0010));}return r/16.;}
float gLid=0.;   // share of closing lid at this place
vec3 skin(vec3 alb,vec3 N,vec3 S,vec3 V,float gl,float ao,vec3 E){
 float s=softSh(vP+S*(.0065+.016*gLid)+uSun*(.002+.008*gLid),.0055);vec3 sh=pow(vec3(s),vec3(.80,.96,1.02)),Nr=normalize(mix(N,S,.80)),Ng=normalize(mix(N,S,.54)),Nb=normalize(mix(N,S,.38));vec3 a3=pow(vec3(max(ao,.02)),vec3(.78,1.,1.08));vec3 c=alb*E*a3;float nv=clamp(dot(N,V),.03,1.),ro=mix(.50,.27,gl);
 vec3 Ls[3]=vec3[3](uSun,uL2,uL3),Lc[3]=vec3[3](uSunC*sh,uL2C*vF.x,uL3C*vF.y);const vec3 W=vec3(.48,.38,.33);
 for(int i=0;i<3;i++){vec3 L=Ls[i],nl=vec3(dot(Nr,L),dot(Ng,L),dot(Nb,L)),w=clamp((nl+W)/(1.+W),0.,1.);w*=mix(vec3(1.),w,.45);c+=Lc[i]*.318*alb*w*mix(vec3(1.),a3,.55);
  vec3 H=normalize(L+V),M=normalize(mix(N,S,.25));float nh=sat(dot(M,H)),vh=sat(dot(V,H)),d=sat(dot(M,L)),F=.028+.972*pow(1.-vh,5.);c+=Lc[i]*F*(ggx(nh,ro*ro)*(.55+.45*gl)+ggx(nh,.34)*.45)*d*.25/max(.35,nv+d*.5)*mix(1.,ao,.7);}
 vec3 en=pano(reflect(-V,N),4.5)*uEnvI;float oc=sat(ao*ao)*sat(dot(E,vec3(.6)));c+=en*oc*(.018+.10*gl*.5+.22*pow(1.-nv,5.));c+=alb*E*pow(1.-nv,2.5)*.16*a3;return c;}
void main(){vec3 V=normalize(uEyeO-vP),N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 alb=pow(vC.rgb,vec3(2.2)),r=vR;float ao=vC.a,ro=vM.x,k=vM.y,fw=length(fwidth(r));vec3 c;
 if(k<.12){vec3 S=normalize(vSn);float gl=.10;vec4 t=texture(uSkin,vec2(abs(r.x)/uSkTex.x,(r.y-uSkTex.y)/uSkTex.z));if(uClose>.001){vec2 q=vec2(abs(r.x)*1000.-34.,r.y*1000.-733.);float e=length(q/vec2(17.2,11.2)),m=(1.-sm(1.55,2.0,e))*sm(-5.,1.,q.y)*sm(0.,.30,uClose);q*=1.70/max(e,.5);vec4 t2=texture(uSkin,vec2((34.+q.x)*.001/uSkTex.x,((733.+q.y)*.001-uSkTex.y)/uSkTex.z));t=mix(t,t2,m);ao=mix(ao,max(ao,.95),m);gLid=m;vec3 nl_=normalize(mat3(uMh)*vec3(sign(r.x)*.26,.20+.012*q.y/1.44,-.95));N=normalize(mix(N,nl_,m*.68));S=normalize(mix(S,nl_,m*.68));}   // the closing lid is plain skin
  alb=mix(alb,pow(t.rgb,vec3(2.2)),vTx);gl=mix(gl,t.a,vTx)*(1.-vM.w);float ha=degrees(atan(abs(r.x),-(r.z+.036))),hl=ha<62.?mix(.826,.790,sm(15.,62.,ha)):ha<104.?mix(.790,.757,sm(62.,95.,ha)):mix(.757,.655,sm(104.,165.,ha)),sc=sm(-.001,.006,r.y-hl)*(1.-step(.0855,abs(r.x))*step(r.y,.788));alb=mix(alb,vec3(.016,.009,.009),sc);gl*=1.-sc;   // scalp under the hair
  float mi=1.-smoothstep(.0002,.0011,fw);N=bump(N,r,1500.,.035*mi*(1.-gl));N=bump(N,r*vec3(1.,1.,1.),520.,.03*mi);
  alb=mix(alb*uSkinT,alb,vM.w);float low=sm(-.100,-.050,r.z)*sm(.715,.650,r.y);vec3 fE=mix(uFace,uFace*vec3(1.16,1.05,.74),low*.7);
  c=skin(alb,N,S,V,gl,ao,vE*fE);
  float s2=shadowAt(vP+uSun*.013,uSun);c+=uSunC*s2*sat(-dot(N,uSun)*.8+.25)*vM.z*vec3(.17,.028,.018);}
 else if(k<.37){ // eye: q = place on the ball in mm around the looking direction; vC = distance to the upper and lower lid, inner corner
  float sd=r.x<0.?-1.:1.;vec3 C=uEyeS.xyz*vec3(sd,1.,1.),d=normalize(r-C),g=vec3(0.,0.,-1.);float gx=uGaze.x+sd*.25,cx=cos(gx),sx=sin(gx),cy=cos(uGaze.y),sy=sin(uGaze.y);g=vec3(g.x,g.y*cy-g.z*sy,g.z*cy+g.y*sy);g=vec3(g.x*cx-g.z*sx,g.y,g.z*cx+g.x*sx);
  vec3 U=normalize(cross(vec3(0.,1.,0.),g)),B=cross(g,U),v=normalize(uEyeH-r);vec2 q=vec2(dot(d,U),dot(d,B))*uEyeS.w*1000.;if(dot(d,g)<0.)q+=99.;vec2 pv=vec2(dot(v,U),dot(v,B));
  float ty=vC.r*20.,by=vC.g*20.,px=max(fw*1000.,.10),w=px/9.8;ty=max(0.,ty-uClose*(ty+by));vec2 e=(q-vec2(0.,1.2))/vec2(11.5,12.4);float R=length(e);   // large round iris, the upper lid covers its top
  // iris lies a little behind the cornea: it shifts with the view
  vec2 ei=(e-pv*vec2(.16,.11)*sm(1.05,.3,R))/1.0;float Ri=length(ei),ai=atan(ei.y,ei.x),f1=n2(vec2(ai*9.,1.+Ri*1.4)),f2=n2(vec2(ai*23.,7.+Ri*2.1)),fib=mix(.5,f1*.55+f2*.45,sm(3.,.4,px));
  float lo=sm(.60,-.75,ei.y);vec3 ir=mix(uIrisA,uIrisB,sat(lo*sm(.25,.80,Ri)*.95+.30*(fib-.5)));ir+=uIrisC*sm(-.05,-.70,ei.y)*sm(.42,.66,Ri)*sm(1.,.80,Ri)*(.60+.75*fib);ir*=mix(1.,.22,sm(.82,.99,R));ir*=mix(vec3(1.),vec3(.12,.09,.08),sm(.53+w,.43-w,length(ei-vec2(0.,.06))));
  vec3 wh=vec3(.76,.69,.67)*mix(vec3(1.),vec3(1.04,.74,.70),vC.b*.6);wh*=mix(1.,.72,sm(9.,18.,abs(q.x)))*(1.-.10*sm(.45,.75,n2(q*vec2(.55,1.9)+7.)));float on=sm(1.05+w,.93-w,R);alb=mix(wh,ir,on);
  float sh=mix(.16,1.,sm(-.2,6.0,ty))*mix(.60,1.,sm(-.2,1.8,by));alb*=mix(sh,mix(.55,1.,sh),on);vec3 S=normalize(mix(N,V,.35));float s=softSh(vP+N*.004+uSun*.002,.004),nl=dot(S,uSun);
  c=alb*(vE*uFace*mix(vec3(.80,.72,.62),vec3(.52,.36,.25),on)+uSunC*.318*s*sat((nl+.3)/1.3)+uL2C*.318*vF.x*sat(dot(S,uL2)*.8+.2)+uL3C*.318*vF.y*sat(dot(S,uL3)*.8+.2));
  // light caught by the wet cornea: the main light, kept inside the iris, a weak one opposite, the surroundings
  vec3 Ln=normalize(transpose(mat3(uMh))*uSun);vec3 h=normalize(Ln+v*1.05);vec2 hc=vec2(dot(h,U),dot(h,B))/.66;if(dot(Ln,g)<-.2)hc=vec2(-.40,.36);hc=vec2(clamp(hc.x*1.6,-.46,.46),clamp(hc.y,.26,.40));vec2 h0=e-pv*.05-hc;h0=mat2(.96,.28,-.28,.96)*h0;
  float h1=sm(1.12+w*3.,.80-w*2.,length(h0/vec2(.155,.14))),h2=sm(1.3+w*4.,.4-w*4.,length((e-pv*.05+hc*vec2(.80,1.35))/vec2(.13,.085)));float Em=dot(vE*uFace,vec3(.33));vec3 li=vec3(1.04,1.02,1.06)*(Em*1.15+.02)+uSunC*.11*(s*.7+.3);
  c=mix(c,li,h1*.92*sm(.2,1.6,ty)*on);c=mix(c,li*.5,h2*.14*on);vec3 cn=normalize(d+(U*e.x+B*e.y)*.42*on);vec3 rw=reflect(-V,normalize(mat3(uMh)*cn));float fr=.012+.22*pow(1.-sat(dot(normalize(mat3(uMh)*cn),V)),5.);c+=pano(rw,2.5)*uEnvI*fr*sm(.0,5.5,ty)*mix(.6,.16,on);
  c+=li*sm(.75+px*.6,.05,by)*.16*(1.-vC.b);c=mix(c,vec3(.018,.009,.008)*(vE.g+.3),sm(.80,.96,uClose));}
 else if(k<.62){float s=softSh(vP+uSun*.006,.004);vec3 T=normalize(cross(N,V)+1e-4),L=vE*.9+uSunC*.318*s*(.35+.65*sat(dot(N,uSun)));c=alb*L+vE*.010;}
 else{float mid=1.-smoothstep(.0008,.004,fw);alb*=.88+.24*n3(r*vec3(160.,420.,420.));N=bump(N,r,420.,.18*mid);N=bump(N,r*vec3(.4,1.,1.),90.,.10);c=surf(alb,N,V,.66,.035,.55,.10,0.,0.,ao,vE,vB);}
 outp(c,0.);}`.replace('uniform vec2 uGaze;','uniform vec2 uGaze;uniform mat4 uMh;');
// dress: plain matte navy cloth. vC = distance to hem, neckline, cuffs (x 60 mm), w: close to a strap (contact shadow); vF.z = curvature of the folds (+ in the valleys)
const FS_RDRESS=G_NOISE+G_PANO+G_LIGHT+G_RLIT+`uniform vec3 uDressC,uSkirtC;uniform vec2 uJx;   // uJx: only on the journey: how bright the air around her is, time
// folds of the cloth on the journey (metres): in the skirt they run down from the belt and travel with the wind, above it they run from the straps to the belt, in the sleeves around the arm
float folds(vec3 r){float sl=smoothstep(.12,.15,abs(r.x))*smoothstep(.22,.28,r.y),sk=smoothstep(.285,.225,r.y);vec2 d=r.xz/max(length(r.xz),.03);float w=.16*sin(uJx.y*5.3+r.y*17.+d.x*4.)*smoothstep(.24,-.05,r.y);
 float a=n3(vec3(d*4.6+w,r.y*2.6+3.)),b=n3(vec3(d*11.+w*2.,r.y*4.2+9.)),c=n3(r*vec3(17.,5.5,17.)+vec3(0.,0.,abs(r.x)*22.)),e=n3(r*vec3(30.,30.,12.)+5.);
 return mix(mix(.0085*c+.0030*n3(r*vec3(44.,15.,44.)),(.0125*a+.0050*b)*smoothstep(.27,.17,r.y)+.0045*n3(vec3(d*21.,r.y*9.))*smoothstep(.10,.24,r.y),sk),.0060*e,sl);}
vec3 relief(vec3 N,float hx,float hy){vec3 a=dFdx(vP),b=dFdy(vP),p=cross(b,N),q=cross(N,a);float d=dot(a,p);vec3 g=sign(d)*(hx*p+hy*q)/max(abs(d),1e-14);return normalize(N-g/max(1.,length(g)*1.35));}
void main(){vec3 V=normalize(uEyeO-vP),N=normalize(vN);bool bf=!gl_FrontFacing;if(bf)N=-N;vec3 r=vR;float fw=length(fwidth(r)),fine=1.-smoothstep(.00022,.00080,fw),mid=1.-smoothstep(.0015,.0075,fw),cv=vF.z;
 vec3 alb=mix(uSkirtC,uDressC,smoothstep(.05,.40,r.y));alb*=.955+.09*dirt(r*13.);alb*=1.+.10*(n3(r*vec3(330.,900.,330.))-.5)*mid;
 // the threads: plain weave, less than a millimetre
 vec2 th=abs(r.x)>.13&&r.y>.24?vec2(atan(r.y-.45,r.z)*.07,length(r-vec3(sign(r.x)*.108,.5,-.01))):vec2(atan(r.x,-r.z)*.13,r.y);th*=1150.;float a=sin(th.x*6.2832),b=sin(th.y*6.2832),wv=a*b;alb*=1.+(.13*wv-.05)*fine;
 // turned edges: a faint step where the fold ends, 12.5 mm from the edge
 vec3 ed=vC.xyz*60.;float px=max(fw*1000.,.3),e=min(ed.x,min(ed.y,ed.z));alb*=1.-.30*smoothstep(.9+px,.1,abs(e-13.3))*min(1.,1./px);
 // the very edge is rubbed a little lighter, unevenly along its length
 float we=smoothstep(1.9+px,.3,e)*(.35+.65*smoothstep(.30,.72,n3(r*140.)))*min(1.,1.5/px);alb=mix(alb,alb*1.45+vec3(.007,.0075,.009),.55*we);
 N=bump(N,r,60.,.05*mid);N=bump(N,r*vec3(1.,1.6,1.),420.,.05*mid);N=bump(N,r,1500.,.22*fine);
 float ao=(1.-.42*smoothstep(-.02,.30,cv))*(1.-.60*vC.w);alb*=1.-.30*vC.w;alb*=1.+.10*smoothstep(.02,-.22,cv);vec3 E=bf?vB:vE,Bk=bf?vE:vB;if(bf){alb*=.80;ao*=.72;}
 float tr=.10,rim=1.;
 if(uJx.x>0.){vec3 rx=dFdx(r),ry=dFdy(r);float far=1.-smoothstep(.004,.011,fw),h=folds(r),h1=folds(r+rx),h2=folds(r+ry);N=relief(N,(h1-h)*far,(h2-h)*far);float lo=smoothstep(.0085,.0035,h/ (r.y>.27?.75:1.))*far;ao*=1.-.30*lo;alb*=1.-.16*lo;
  vec2 d=r.xz/max(length(r.xz),.03);bool sv=abs(r.x)>.13&&r.y>.24;vec2 q=th/1150.;
  // the weave: slanting ribs of a twill, 4.5 mm apart, with thicker and thinner threads; too fine to be seen from afar
  float tw=1.-smoothstep(.0010,.0023,fw),rb=sin((q.x+q.y*.8)*1396.+n3(r*70.)*2.),yn=n3(r*vec3(420.,70.,420.))-.5,yc=n3(r*vec3(60.,520.,60.))-.5;alb*=1.+.13*rb*tw+(.24*yn+.20*yc)*(1.-smoothstep(.0016,.0045,fw));
  // seams: down the skirt on both sides of the back, with small puckers, and a row of light stitches above the hem
  float R=length(r.xz),pw=max(fw*.75,.0006),st=0.;if(!sv&&r.y<.262){float g=abs(abs(d.x)-.60)*R,l=smoothstep(.0011+pw,.0002,g)*min(1.,.0016/pw);alb*=1.-.36*l;alb*=1.+.10*smoothstep(.007,.002,g)*(1.-l);st=smoothstep(.0007+pw,.0002,abs(g-.0055))*step(.42,fract(r.y*155.));}
  if(!sv&&ed.x<40.){float u=(abs(d.x)>.7?atan(d.y,d.x):atan(d.x,d.y))*30.;st=max(st,smoothstep(.0008+pw,.0002,abs(ed.x-10.)*.001)*step(.40,fract(u)));}
  alb=mix(alb,alb*1.6+vec3(.004,.005,.009),st*min(1.,.0013/pw)*.55);
  // where the sky does not reach (under the pack, under the arms, where she sits) it is darker; the thin cloth lets some light through, most at the hem
  float open=dot(E,vec3(.3,.5,.2))/uJx.x;ao*=mix(.58,1.,smoothstep(.12,.72,open));tr=mix(.20,.34,smoothstep(45.,8.,ed.x));rim=1.55;}
 vec3 c=surf(alb,N,V,.74,.034,0.,tr,0.,0.,ao,E,Bk);
 // fine fibres stand off the cloth: a soft light rim, stronger towards the light
 float nv=clamp(dot(N,V),0.,1.),rm=pow(1.-nv,2.6);vec3 fb=mix(alb,vec3(dot(alb,vec3(.33))),.35)*1.1+.008;c+=rim*fb*rm*(E*1.15*ao+uSunC*.30*sat(dot(N,uSun)*.6+.4)*sunAt(vP,normalize(vN))+uL2C*vF.x*.22*sat(dot(N,uL2)*.6+.4)+uL3C*vF.y*.22*sat(dot(N,uL3)*.6+.4));
 outp(c,0.);}`;
// A scarlet ribbon tied in two loops. The fold and the line at the knot
// use the coordinates of the moving silk, so neither slides while it bends.
const VS_RBOW=VS_RMESH.replace('b=p-n*.010-uAc','b=p-n*(aC.z<1.5?.066:.012)-uAc');
const FS_RBOW=G_NOISE+G_PANO+G_LIGHT+G_RLIT+`
uniform vec3 uBowC;
void main(){
 vec3 V=normalize(uEyeO-vP),N=vN/max(length(vN),1e-6);
 if(dot(N,V)<0.)N=-N;
 float u=sat(vC.x),v=clamp(vC.y,-1.,1.),part=vC.z;
 float w=clamp(fwidth(u)+.16*fwidth(v),.022,.17);
 float direct=shadowAt(vP,N),face=dot(N,uSun),occlusion=sat(vC.w);
 float side=part<.5?-1.:1.;
 float crease=1.-smoothstep(.05,.13+w,abs(v+.26-.49*u+.06*side));
 float pleat=crease*(1.-smoothstep(.10,.57,u));
 float edge=smoothstep(.89-w,.98,abs(v));
 float tone=.54+.19*N.y+.27*face*direct-.27*(1.-occlusion);
 if(part<1.5)tone+=.12*u-.48*pleat-.13*edge;
 else tone+=part>3.5?-.27:-.10;
 vec3 c=celSwatch(vec3(.176,.023,.022),vec3(.415,.031,.022),vec3(.584,.044,.034),tone,w*.65);
 // A sliver of reflected red on the upper edge follows each loop.
 if(part<1.5)c*=1.+.11*edge*smoothstep(.10,.65,u)*sat(v);
 c=mix(c,celLight(uBowC,N,vE,direct,clamp(vF.xy,0.,1.),occlusion,0.,w),.10);
 outp(celTurn(c,dot(N,V),.72),0.);
}`;
// ribbons turned to the eye (hair strands, straw)
const G_STRAND=`
uniform vec3 uEyeR;uniform float uPxS;   // eye in rider space; size of a pixel at distance 1
vec3 side(vec3 p,vec3 t){vec3 v=normalize(uEyeR-p);vec3 s=cross(t,v);float l=length(s);return l>1e-4?s/l:vec3(1.,0.,0.);}
float hs(float a,float b){return fract(sin(a*127.1+b*311.7)*43758.5453);}
`;
// sky light at the guide points: absorption along 32 directions (atlas tested at three depths)
const FS_RGL=`uniform sampler2D uGd;out vec4 o;`+G_AMB+`void main(){ivec2 c=ivec2(gl_FragCoord.xy);vec3 p=texelFetch(uGd,c,0).xyz,q0=texelFetch(uGd,ivec2(max(c.x-1,0),c.y),0).xyz,q1=texelFetch(uGd,ivec2(min(c.x+1,14),c.y),0).xyz,t=normalize(q1-q0+1e-5);vec3 E=vec3(0.);float f=0.,w=1e-4;
 for(int i=0;i<32;i++){vec3 d=uAd[i],q=p-uAc;float v=.42*atl(i,q+d*.010)+.33*atl(i,q+d*.028)+.25*atl(i,q+d*.060),s=sqrt(max(0.,1.-dot(t,d)*dot(t,d)));E+=uAl[i]*v*s;float k=pow(max(0.,dot(d,uF2)),16.);w+=k;f+=k*v;}o=vec4(E/25.,f/w);}`;
// straw of the broom (root space): a = angle, radial place, length, random; tips gathered in locks
const G_STRAWV=`layout(location=0)in vec4 aS;layout(location=1)in vec4 aU;uniform float uSeg,uMinW,uHT,uWide;uniform vec4 uBr,uBq,uBs; // length, radius, yaw, pitch | rag, lift, sway, flare | height of the cross-section (1 = round), dark hollow end, gathering in locks, dark gaps between the straws
float Rb(float t){return .040+.135*pow(t,.85)+.02*sin(3.1416*t);}
float gA=0.; // angle of the straw at this place: neighbours share the dark grooves
float gn(float x){float i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(hs(i,21.),hs(i+1.,21.),f);}
vec3 path(float s,float id){float q=aS.y,a=aS.x;if(aU.w>.5){float z=.514-(.094+.040*aS.w)*s,u=(.514-z)/.12,r=(.0440+.0080*u*u)*(aS.z>.30?.92+.11*aU.y:.40+1.6*aS.z);a+=.20*(aU.z-.5)*s;return vec3(cos(a)*r,sin(a)*r,z);}
 float tw=6.28318/28.,tf=aU.w>.1?0.:min(1.,uBq.x*3.)*smoothstep(.45,.75,q),ti=floor((aU.x+.10*sin(aU.x*5.))/tw),tr=hs(ti,11.),L=aS.z*(1.+uBq.x*(.45*(aS.w-.5)+.38*(tr-.6)*tf))*mix(1.,.93+.07*q*q,max(uBs.y,0.)),t=s*L,t1=min(t,1.);float ck=smoothstep(.08,.62,t);float da=aU.x-a,sy=step(.1,aU.w);a+=da*ck*.26*uBs.z*smoothstep(.12,.45,q)+(.05*(hs(id,3.)-.5)*sin(t*5.+aS.w*20.)+.02*sin(t*4.+aU.x*9.)*smoothstep(.2,.7,q)+(hs(id,4.)-.5)*(.12+.10*tf)*t/(.3+q)+((ti+.5)*tw-aU.x+.5*tw*(hs(ti,12.)-.5))*tf*.55*smoothstep(.22,1.,t))*ck+sy*(aS.w-.5)*.7*t*t;
 // Gather the ends along their moving tuft axis, with breathing room
 // between tufts. A single loose stem keeps its own path.
 float tuft=smoothstep(.55,1.,s)*(1.-sy);
 a=mix(a,aU.x+.046*(aS.w-.5),.71*tuft);
 gA=a;q=mix(q,aU.y,max(.76*tuft,ck*.22*uBs.z)*smoothstep(.12,.45,q));float r=q*Rb(t1)*(1.+.14*max(0.,t-1.))*mix(1.,uBr.y*(1.+uBq.w*t),smoothstep(.12,.40,t));r=min(r,q*(.0440+max(.05,(.1235*uBr.y*(1.+.42*uBq.w)-.0440)*3.4)*max(0.,t-.118))+.044*(1.-q)*step(t,.118));
 float lim=smoothstep(.135,.085,t);r=mix(r,min(r,mix(.0245,.0435,smoothstep(-.02,.112,t))*(.80+.2*q)),lim);vec3 p=vec3(cos(a)*r,sin(a)*r,.40+.02+.86*t*uBr.x);{float lq=(uBr.x-.1)/.9;p.z=.41+.86*(t*lq+.1*(1.-lq)*(1.-exp(-10.*t)));}
 p.xy*=1.+tf*smoothstep(.35,1.,t)*(.16*(hs(ti,13.)-.6)+.24*(1.-.78*tuft)*pow(hs(id,6.),7.));p.xy*=1.+sy*(.02+.13*aU.z*aU.z)*smoothstep(.14,.9,t);p.y*=mix(1.,uBs.x,smoothstep(.10,.45,t));float k=ck*t;p.y-=sy*.09*aS.w*t*t;p.x+=k*(.011*sin(uHT*31.+aU.x*3.+p.z*9.)+.006*(1.-.81*tuft)*sin(uHT*53.+id*.37+p.z*14.))*uBq.z;p.y+=k*(.012*sin(uHT*27.+aU.x*2.+1.+p.z*8.)+.006*(1.-.81*tuft)*sin(uHT*47.+id*.71+p.z*13.))*uBq.z;p.x+=(aS.w-.5)*.020*k*k;p.y+=(aU.z-.5)*.020*k*k-.018*k*k*(1.-q*.5)+uBq.y*k;
 float zr=p.z-.46;if(zr>0.){float cy=cos(uBr.z),sy=sin(uBr.z),cp=cos(uBr.w),sp=sin(uBr.w);vec3 o=vec3(p.xy,zr);o=vec3(o.x*cy+o.z*sy,o.y,o.z*cy-o.x*sy);o=vec3(o.x,o.y*cp+o.z*sp,o.z*cp-o.y*sp);p=mix(p,vec3(o.xy,o.z+.46),smoothstep(0.,.12,zr));}return p;}
void straw(out vec3 P,out vec3 T,out float s,out float sd,out float id){s=float(gl_VertexID>>1)/uSeg;sd=float(gl_VertexID&1)*2.-1.;id=float(gl_InstanceID);P=path(s,id);T=normalize(path(min(s+.03,1.03),id)-path(s-.03,id));}
`;
const VS_RSTRAW=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
`+G_STRAND+G_STRAWV+`uniform mat4 uM,uPM,uVPo,uPVPo,uSM;uniform sampler2DShadow uShadow;uniform float uShOn;uniform vec3 uSunR;out vec3 vP,vT,vO;out vec4 vS,vV,vQ,vK;out float vG;out vec2 vDr;
float sv(vec3 p){vec4 q=uSM*vec4((uM*vec4(p,1.)).xyz,1.);vec3 s=q.xyz*.5+.5;return texture(uShadow,vec3(s.xy,s.z-.0008));}
void main(){vec3 p,t;float s,sd,id;straw(p,t,s,sd,id);path(s,id);vG=aU.w>.1?.8:.13+.49*aU.z+.38*gn(gA*16.+40.)-.17*smoothstep(.024,.093,abs(aS.x-aU.x));float d=length(uEyeR-p),w=max(aU.w>.5?mix(.0040,.0054,hs(id,5.)):mix(.0036,.0060,hs(id,5.))*(1.-.30*s*s)*uWide*(aS.y<.5?1.7:1.)*(aU.w>.1?.6:1.),uMinW*d*uPxS)*(aU.w>.5?.5:.5*(1.-.96*smoothstep(.69,1.,s)));vec3 q=p+side(p,t)*w*sd;vec4 W=uM*vec4(q,1.);vP=W.xyz;vT=mat3(uM)*t;float r=length(p.xy);float lu=aU.w>.1?0.:clamp((aS.x-aU.x)*11.,-1.,1.)*smoothstep(.08,.45,s)*smoothstep(.45,.75,aS.y);vec2 od=normalize(p.xy+1e-5);vO=mat3(uM)*vec3(od*cos(lu)+vec2(-od.y,od.x)*sin(lu),0.);float T=1.;if(uShOn>.5)T=.5*sv(p+uSunR*.007)+.3*sv(p+uSunR*.020)+.2*sv(p+uSunR*.045);
 vQ=vec4(s,T,hs(id,7.),aU.w>.5?aS.z:mix(aS.y,aU.y,.22*s)-.12*lu*lu);vK=vec4(sd,aU.z,aU.w,s*aS.z);vS=uVPo*W;{vec4 e=uVPo*(W+vec4(vT*.02,0.));vDr=(e.xy/e.w-vS.xy/vS.w)*vec2(1.7778,1.);}vV=uPVPo*(uPM*vec4(q,1.));gl_Position=vS;}`;
const FS_RSTRAW=G_NOISE+G_PANO+G_LIGHT+G_RIDER_CEL+`uniform vec2 uJx;uniform vec4 uBs;uniform vec3 uEyeO,uStrawA,uStrawB,uStrawD;uniform float uRace,uVelK,uMaxC,uSoft;uniform vec4 uPt[3];uniform vec3 uPtC[3];in vec3 vP,vT,vO;in vec4 vS,vV,vQ,vK;in float vG;in vec2 vDr;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec4 gQ=vQ,gK=vK;float gG=vG;
 // a straw thinner than a point of the picture: the values between its edges are then worked out far outside them, and in light from ahead a single point shone like a lamp. On the journey they stay within their limits
 if(uJx.x>0.){gQ=clamp(vQ,vec4(0.,0.,0.,-.2),vec4(1.,1.,1.,1.5));gK=clamp(vK,vec4(-1.,0.,0.,0.),vec4(1.,1.,1.,2.));gG=clamp(vG,0.,1.);}
 vec3 V=normalize(uEyeO-vP),T=normalize(vT),O=normalize(vO);float s=gQ.x,rn=gQ.z,q=gQ.w,tt=gK.w;vec3 S=normalize(cross(T,V)),N0=normalize(cross(S,T));if(dot(N0,V)<0.)N0=-N0;float ex=gK.x*gK.x,end=abs(dot(T,V)),hy=uJx.x>0.?min(uBs.y,.34):uBs.y,hw=smoothstep(.15,.9,hy),ho=max(hy,0.),fu=max(-uBs.y,0.);vec3 N=normalize(N0*sqrt(max(0.,1.-.9*ex))+S*gK.x*.95);
 vec3 alb=mix(uStrawA,uStrawB,smoothstep(.15,.95,rn*.55+.25*gK.y+.30*gG-.06));alb*=.86+.28*n2(vec2(rn*91.,tt*6.));alb=mix(alb,uStrawD,(1.-smoothstep(.02,.24,tt))*.40*(1.-gK.z));if(gK.z>.5)alb*=vec3(.74,.68,.66);alb=mix(alb,alb*vec3(1.10,1.02,.88),smoothstep(.7,1.,s));alb*=mix(vec3(1.),mix(vec3(.12,.075,.05),vec3(1.16),smoothstep(.38,.55,.74*gG+.26*fract(rn*7.31))),min(1.,uBs.w*(1.-gK.z)*1.15)*smoothstep(.97,.92,q));alb*=1.-.45*ex*ex;alb*=vec3(1.)+(fract(rn*97.7)-.5)*vec3(.10,.16,.26);float lone=step(.90,fract(rn*5.77))*smoothstep(.45,.7,s),tip=smoothstep(.72,.97,s)*mix(1.,.75*(1.-smoothstep(.40,.80,end)),ho),deep=(1.-smoothstep(.34,.92,q))*(1.-.85*tip)*(1.-.9*fu);alb=mix(alb,uStrawD*vec3(.75,.62,.60),deep*(1.-gK.z)*(1.-lone)*mix(.22,.92,hw));
 float ao=mix(mix(.62,.10,smoothstep(.2,.9,hy)),1.,smoothstep(.74,1.,q+.05*(rn-.5)));ao=max(ao,.72*tip);ao=max(ao,.8*lone);ao=mix(ao,max(ao,.85),fu*smoothstep(.15,.6,s));ao*=.78+.22*smoothstep(.10,.24,tt);if(gK.z>.5)ao=(.12+.88*smoothstep(.15,.42,gQ.w))*(.45+.55*smoothstep(0.,.30,s));ao*=mix(mix(.62,.22,max(hw,gK.z)),1.,smoothstep(-.45,.10,dot(O,V)+.25*(1.-gK.z)));ao*=mix(1.,mix(.80,.34,hw),smoothstep(.72,.97,end)*(1.-smoothstep(.80,.93,q)*.8)*(1.-.85*fu));float thr=1.;if(uJx.x>0.){float o=smoothstep(.80,.98,q)*(1.-gK.z),n=fract(rn*53.7);alb*=mix(1.,mix(.66,1.42,n*n*(3.-2.*n)),smoothstep(.10,.35,tt)*(.45+.55*o));ao*=1.-.35*(1.-smoothstep(.0,.55,n))*o;thr=1.+1.5*o;}   // on the journey single straws stand out, and light comes through the outer ones
 // seen from behind on the journey the brush is full of straw: thousands of cut ends, each pale at the cut and dark beside its neighbour, a little deeper towards the middle and between the locks
 if(uJx.x>0.){float cut=smoothstep(.55,.95,s)*smoothstep(.45,.90,end)*(1.-gK.z),nn=fract(rn*31.3),g=.42+.58*smoothstep(.10,.75,q);ao=mix(ao,max(ao*.9,(.16+.74*nn*nn)*g*(.26+.74*smoothstep(.30,.66,gG))),cut);alb=mix(alb,mix(uStrawA,uStrawB,nn)*(.50+.95*nn)*(1.-.45*ex),.8*cut);
  vec3 gold=vec3(1.,.54,.22);alb=mix(alb,gold*dot(alb,vec3(.3,.6,.1))/dot(gold,vec3(.3,.6,.1)),.55*(1.-gK.z));
  /* the race looks into the brush from behind: the straw inside is in shade, but golden, no dark hole */if(uRace>0.){float w=uRace*(1.-gK.z);ao=mix(ao,max(ao,.40+.22*rn),w);float a_=dot(alb,vec3(.3,.6,.1)),b_=dot(uStrawA,vec3(.3,.6,.1))*(.62+.3*rn);alb*=mix(1.,max(1.,min(b_/max(a_,1e-4),5.)),w);}}
 vec3 Na=normalize(mix(O,N,.55));vec3 am=ambient(normalize(Na+vec3(0.,.1,0.)));vec3 c=alb*am*ao;
 vec3 Ls[3]=vec3[3](uSun,uL2,uL3),Lc[3]=vec3[3](uSunC*mix(.38,1.,gQ.y),uL2C*sat(.35+.65*dot(O,uL2)),uL3C*sat(.35+.65*dot(O,uL3)));for(int i=0;i<3;i++){float tl=dot(T,Ls[i]),st=sqrt(max(0.,1.-tl*tl)),nl=dot(Na,Ls[i]);vec3 H=normalize(Ls[i]+V);float th=dot(T,H),sp=pow(sqrt(max(0.,1.-th*th)),38.);
  c+=Lc[i]*ao*(alb*.318*(st*.35+.75*sat(nl*.8+.2))+thr*alb*(.22+.40*ex*smoothstep(.8,1.,q))*pow(sat(dot(-Ls[i],V)),3.)*st+vec3(1.,.92,.78)*.030*sp*sat(nl+.3));}
 for(int i=0;i<3;i++)if(uPt[i].w>0.){vec3 d=uPt[i].xyz-vP;float k=dot(d,d);c+=uPtC[i]/(k+uPt[i].w)*alb*.16*ao;}
 if(uJx.x>0.&&c.r>10.)discard;   // a straw that points straight at the eye is a sliver: at its rim the values run far beyond the straw, and it flashed up white for one picture
 // the one flight: coloured lamps (pink ones above all) tint the straw only half, or it turns into copper; where it is golden already nothing changes
 if(uJx.x>0.&&gK.z<.5){vec3 own=vec3(1.,.55,.25);c=mix(c,own*dot(c,vec3(.3,.6,.1))/dot(own,vec3(.3,.6,.1)),.50);}
 // Greater contrast between locks than between the stems in one lock.
 vec3 ochre=mix(uStrawA,uStrawB,.15+.62*smoothstep(.28,.72,gG));
 float damp=clamp(dot(alb,vec3(.3,.6,.1))/max(dot(ochre,vec3(.3,.6,.1)),.01),.22,1.3);
 vec3 paint=celLight(ochre,Na,am,gQ.y,vec2(.8),ao,0.,.15);
 c=celFromLight(c,paint*(.65+.35*damp),.40*(1.-gK.z));
 // All straws in a bundle share a broad stroke from collar to tip.
 // The physical mix still supplies the rain, cast shadow and wet shine.
 float strandTone=.37+.35*gG+.17*ao+.10*dot(O,uSun)-.095*(1.-gQ.y);
 // Irregular strokes at the cut ends. Hide the darker underlayer behind
 // the longer golden stalks instead of painting one dark band across them.
 float tips=smoothstep(.65+.21*gG,.995,s)*smoothstep(.29,.90,end);
 float beneath=1.-smoothstep(.68,.96,q);
 strandTone-=tips*(.105+.12*beneath)+.085*(1.-smoothstep(.25,.48,gG));
 vec3 bundle=celSwatch(vec3(.158,.089,.043),vec3(.366,.176,.082),vec3(.680,.295,.128),strandTone,.102);
 bundle*=mix(.75,1.04,smoothstep(.09,.73,gG))*(1.-tips*(.12+.21*beneath));
 c=mix(c,bundle,.81*(1.-gK.z));
 oC=vec4(clamp(c,0.,uMaxC),1.);oV=vec4(vDr/max(length(vDr),1e-5),length(uEyeO-vP),uSoft*smoothstep(.25,.95,tt)); // direction of the straw in the picture (see FS_COMP)
 }`;
const VS_RSTRAWD=`#version 300 es
precision highp float;precision highp int;
`+G_STRAND+G_STRAWV+`uniform mat4 uMVP;void main(){vec3 p,t;float s,sd,id;straw(p,t,s,sd,id);gl_Position=uMVP*vec4(p+side(p,t)*.0028*uWide*sd,1.);}`;
