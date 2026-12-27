// ---------- the surface of the one rock body (34h_rock_body.js): stone, turf, sun and sky on it ----------
// Three tiles are drawn once by the graphics card and then only read (with smaller copies for far away, so nothing glitters): the relief of broken stone, its colours, short turf from above.
// They lie on the body in metres, in three sizes at the same time; the beds come from the same list as the ledges of the body, so a band of stone runs through the whole coast.
// The sun's shadow of the whole coast is drawn once too; how much sky a place sees is worked out for every corner of the mesh from 40 directions.
const G_TILE=`float w1(ivec2 p,int m,int s){p=((p%m)+m)%m;return h13(ivec3(p,s));}vec3 w3(ivec2 p,ivec2 m,int s){p=((p%m)+m)%m;return h33(ivec3(p,s));}
float vn(vec2 x,int m,int s){vec2 i=floor(x),f=x-i;f=f*f*(3.-2.*f);ivec2 p=ivec2(i);return mix(mix(w1(p,m,s),w1(p+ivec2(1,0),m,s),f.x),mix(w1(p+ivec2(0,1),m,s),w1(p+ivec2(1,1),m,s),f.x),f.y);}
float vf(vec2 u,int m,int s,int o){float a=.5,r=0.;for(int i=0;i<o;i++){r+=a*vn(u*float(m),m,s+i);m*=2;a*=.5;}return r;}
// broken stone: cells with flat, tilted faces. x: way to the edge of the cell, y: height of the face, z: number of the cell
vec3 chip(vec2 u,ivec2 m,int s,float tilt){vec2 x=u*vec2(m);ivec2 p=ivec2(floor(x));vec2 f=fract(x);float a=9.,b=9.;vec3 k=vec3(0.);vec2 r0=vec2(0.);for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec3 h=w3(p+ivec2(i,j),m,s);vec2 r=vec2(i,j)+h.xy-f;float d=dot(r,r);if(d<a){b=a;a=d;k=h;r0=r;}else if(d<b)b=d;}
 float an=k.z*6.283;return vec3(sqrt(b)-sqrt(a),(k.x+k.y)*.5+dot(r0,vec2(cos(an),sin(an)))*tilt,k.z);}
`;
const FS_RKH=G_NOISE+G_TILE+`in vec2 uv;layout(location=0)out vec4 o;layout(location=1)out vec4 c;void main(){vec2 u=uv,w=u+.020*(vec2(vf(u,5,300,4),vf(u,5,320,4))-.5);
 vec3 A=chip(w,ivec2(4,11),1,.55),Q=chip(w+.13,ivec2(11,29),2,.6),S=chip(u+.010*(vec2(vf(u,17,340,3),vf(u,17,350,3))-.5),ivec2(35,59),3,.7),T=chip(u,ivec2(113,131),4,.7);
 float crA=smoothstep(.055,.0,A.x)*smoothstep(.44,.60,vf(u,7,360,3)),crB=smoothstep(.07,.0,Q.x)*smoothstep(.46,.62,vf(u,9,370,3)),crC=smoothstep(.12,.0,S.x)*smoothstep(.45,.65,vf(u,21,380,2));
 float g=vf(u,96,390,3),pit=smoothstep(.60,.78,vf(u,60,400,2))*smoothstep(.40,.62,vf(u,10,410,3)),soft=vf(u,6,420,5);
 float h=.36*A.y+.27*Q.y+.15*S.y*(.4+.6*vf(u,8,430,2))+.055*T.y+.09*g+.16*soft-.30*crA-.20*crB-.09*crC-.10*pit;
 o=vec4(h,0.,0.,1.);
 // colours: how light the face is, two kinds of lichen, rust
 float ls=vf(u,19,440,4),lb=vf(u,33,450,3),la=smoothstep(.52,.60,ls*.7+lb*.3+.06*(g-.5)),lo=smoothstep(.60,.66,vf(u+.37,23,460,4)*.75+vf(u,71,470,2)*.25);
 c=vec4(.5+.55*(A.z-.5)*.6+.42*(Q.z-.5)*.6+.30*(S.z-.5)*.6+.34*(g-.45)+.30*(soft-.45)-.34*crA-.30*crB-.18*crC-.22*pit,la,lo,vf(u+.7,7,480,5));}`;
// short turf from above: blades combed by the wind, in tufts
const FS_TFH=G_NOISE+G_TILE+`in vec2 uv;layout(location=0)out vec4 o;layout(location=1)out vec4 c;void main(){vec2 u=uv;float h=0.,t=.5,sh=0.;float cl=vf(u,9,500,4),c2=vf(u,26,510,3);
 for(int L=0;L<4;L++){int m=L<2?58:46;vec2 x=(u+.013*(vec2(vf(u,31,520+L,2),vf(u,31,530+L,2))-.5))*float(m)+vec2(.37,.61)*float(L);ivec2 p=ivec2(floor(x));vec2 f=fract(x);
  for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec3 k=w3(p+ivec2(i,j),ivec2(m),540+L*3),q=w3(p+ivec2(i,j),ivec2(m),541+L*3);float a=(k.z-.5)*4.2+2.2+1.6*(cl-.5);vec2 d=vec2(cos(a),sin(a)),r=f-vec2(i,j)-k.xy;float al=dot(r,d),ac=dot(r,vec2(-d.y,d.x));ac+=(q.x-.5)*.35*al*al;
   float ln=1.2+.9*q.y,v=al/ln;if(v<0.||v>1.)continue;float wd=.085*(1.-v*v)+.012,e=abs(ac)/wd;if(e>1.)continue;float hb=(.22+.78*v)*(.55+.45*q.z)*(.6+.8*c2);if(hb>h){h=hb;t=q.x;sh=ac/wd;}}}
 o=vec4(h*.75+.25*cl,0.,0.,1.);c=vec4(t,.5+.5*sh,cl,c2);}`;
const FS_RKN=`in vec2 uv;uniform sampler2D uH;uniform float uK;out vec4 o;void main(){ivec2 s=textureSize(uH,0),p=ivec2(gl_FragCoord.xy);
 #define T(x,y) texelFetch(uH,((p+ivec2(x,y))%s+s)%s,0).r
 float h=T(0,0),dx=(T(1,0)-T(-1,0))*.5+(T(2,1)-T(-2,1)+T(2,-1)-T(-2,-1))*.06,dy=(T(0,1)-T(0,-1))*.5+(T(1,2)-T(1,-2)+T(-1,2)-T(-1,-2))*.06,m=0.;for(int i=0;i<12;i++){float a=float(i)*.5236,r=i%2==0?4.:11.;m+=T(int(cos(a)*r),int(sin(a)*r));}m/=12.;
 o=vec4(.5-.5*clamp(vec2(dx,dy)*uK,-1.,1.),clamp(.5+(h-m)*2.2,0.,1.),h);}`;
const VS_RSM=`#version 300 es
layout(location=0)in vec3 aP;uniform mat4 uM;void main(){gl_Position=uM*vec4(aP,1.);}`;
const FS_RSM=`void main(){}`;
// how much sky the corners see: every corner is one point of a picture
const VS_SKV=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;uniform mat4 uM;uniform vec3 uDir;uniform vec2 uSz;uniform float uOff;out vec3 q;flat out float w;void main(){float i=float(gl_VertexID);gl_Position=vec4((vec2(mod(i,uSz.x),floor(i/uSz.x))+.5)/uSz*2.-1.,0.,1.);gl_PointSize=1.;
 vec4 c=uM*vec4(aP+aN*uOff+uDir*uOff,1.);q=c.xyz*.5+.5;w=max(0.,dot(aN,uDir));}`;
const FS_SKV=`in vec3 q;flat in float w;uniform sampler2DShadow uS;uniform vec3 uC;out vec4 o;void main(){float s=any(lessThan(q,vec3(0.)))||any(greaterThan(q,vec3(1.)))?1.:texture(uS,q);o=vec4(uC*w*s,s);}`;
const VS_RKB=`#version 300 es
precision highp float;precision highp sampler2D;
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aA;uniform mat4 uVP,uPVP;uniform sampler2D uSkV;uniform vec2 uSz;out vec3 vP,vN,vA;out vec4 vC,vB,vS;
void main(){vP=aP;vN=aN;vA=aA;int i=gl_VertexID,w=int(uSz.x);vS=texelFetch(uSkV,ivec2(i%w,i/w),0);vC=uVP*vec4(aP,1.);vB=uPVP*vec4(aP,1.);gl_Position=vC;}`;
const VS_RKZ=VS_RKB.replace(/vN=aN;|vS=texelFetch\([^;]*;|int i=[^;]*;|vB=[^;]*;|vP=aP;/g,'').replace('out vec3 vP,vN,vA;out vec4 vC,vB,vS;','out vec3 vA;vec4 vC;');
const FS_RKB=G_D+G_LVSUN+`in vec3 vP,vN,vA;in vec4 vC,vB,vS;uniform vec3 uEye,uSunD,uFogL,uFogC;uniform float uFogD,uPx,uT,uRu;uniform vec4 uCx;uniform sampler2D uRkN,uRkC,uTfN,uTfC,uBed;uniform sampler2DShadow uSmN,uSmF;uniform mat4 uShN,uShF;uniform vec4 uBd;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
const vec2 E1=vec2(-.668,-.745),E2=vec2(.745,-.668);   // the joints of the body, in x and z
float sunAt(vec3 p,vec3 n){vec4 q=uShN*vec4(p+n*.16,1.);vec3 s=q.xyz*.5+.5;float r=0.;if(all(greaterThan(s.xy,vec2(.004)))&&all(lessThan(s.xy,vec2(.996)))){vec2 e=1./vec2(textureSize(uSmN,0));for(int i=0;i<4;i++)r+=texture(uSmN,s+vec3((vec2(i&1,i>>1)-.5)*1.5*e,0.));return r*.25;}
 s=(uShF*vec4(p+n*.9,1.)).xyz*.5+.5;if(any(lessThan(s.xy,vec2(.002)))||any(greaterThan(s.xy,vec2(.998))))return 1.;vec2 e=1./vec2(textureSize(uSmF,0));for(int i=0;i<4;i++)r+=texture(uSmF,s+vec3((vec2(i&1,i>>1)-.5)*1.5*e,0.));return r*.25;}
// surf of the far coast (34j_far_coast.js): swell runs in, breaks into white, slides back as lace
void surf(vec3 p,float t,float ds){vec2 q=p.xz;float a=texture(uRkC,q*.0131).a,b=texture(uRkC,q*.0377+vec2(uT*.0011,.3)).g,c=texture(uRkN,q*.061-vec2(.4,uT*.0016)).w,run=.5+.5*sin(uT*.62+a*17.+q.x*.021);
 float w=(1.-smoothstep(mix(.10,.34,run)+.42*(a-.4),mix(.46,.92,run)+.36*(a-.4),t+.30*(c-.5)))*(.50+.75*smoothstep(.25,.75,.5*c+.5*b+.25*a)),und=1.-smoothstep(.35,1.,t+.3*(a-.5));w*=mix(.38,1.,smoothstep(.4,2.2,16.*abs(p.y-uEye.y)/(ds*ds*uPx)));/* a line thinner than two pixels grows pale */if(w+und*.5<.06)discard;
 float sh=lvSun(q);vec3 sea=D(20.,96.,116.),wh=D(236.,240.,240.);vec3 k=mix(sea,wh,clamp(w,0.,1.))*mix(vec3(.50,.58,.68),vec3(1.),sh);k=mix(k,mix(uFogL,uFogC,smoothstep(-.60,-.12,(p.y-uEye.y)/ds)),1.-exp(-pow(max(0.,ds-40.)*uFogD,1.6)));oC=vec4(k,1.);}
void main(){vec3 p=vP;vec3 V=uEye-p;float ds=length(V);V/=ds;vec3 N=normalize(vN);float px=ds*uPx;
 if(vA.y>1.5){surf(p,vA.y-2.,ds);vec2 v=vB.w<.02?vec2(0.):clamp((vC.xy/vC.w-vB.xy/vB.w)*.5,-1.,1.);oV=vec4(v,ds,1.);return;}
 // the tiles from three sides: from above, and on the two sets of joints
 vec3 w=vec3(N.y,dot(N.xz,E2),dot(N.xz,E1));w=pow(abs(w),vec3(5.));w/=w.x+w.y+w.z;
 vec2 xz=p.xz,a0=vec2(dot(xz,E1),dot(xz,E2)),a1=vec2(dot(p.xz,E1),p.y),a2=vec2(dot(p.xz,E2),p.y),g0x=dFdx(a0),g0y=dFdy(a0),g1x=dFdx(a1),g1y=dFdy(a1),g2x=dFdx(a2),g2y=dFdy(a2);
 vec3 T1=vec3(E1.x,0.,E1.y),T2=vec3(E2.x,0.,E2.y),dn=vec3(0.);float cav=0.,hgt=0.;vec4 col=vec4(0.),big=vec4(0.);
 for(int i=0;i<3;i++){float S=i==0?5.3:i==1?19.7:71.,k=1./S,am=i==0?1.:i==1?.95:.70,cw=i==0?.42:i==1?.34:.24;if(i==0&&ds>90.)continue;vec4 n=vec4(0.),c=vec4(0.);vec3 d=vec3(0.);
  if(w.x>.03){vec2 u=a0*k+.17*float(i);vec4 t=textureGrad(uRkN,u,g0x*k,g0y*k);d+=w.x*((t.x-.5)*T1+(t.y-.5)*T2);n+=w.x*t;c+=w.x*textureGrad(uRkC,u,g0x*k,g0y*k);}
  if(w.y>.03){vec2 u=a1*k*vec2(.8,1.15)+.31;vec4 t=textureGrad(uRkN,u,g1x*k,g1y*k);d+=w.y*((t.x-.5)*T1+(t.y-.5)*vec3(0.,1.,0.));n+=w.y*t;c+=w.y*textureGrad(uRkC,u,g1x*k,g1y*k);}
  if(w.z>.03){vec2 u=a2*k*vec2(.8,1.15)+.57;vec4 t=textureGrad(uRkN,u,g2x*k,g2y*k);d+=w.z*((t.x-.5)*T2+(t.y-.5)*vec3(0.,1.,0.));n+=w.z*t;c+=w.z*textureGrad(uRkC,u,g2x*k,g2y*k);}
  dn+=d*am;cav+=(n.z-.5)*am;hgt+=n.w*cw;col+=c*cw;if(i==2)big=c;}
 if(ds>90.){col/=.58;hgt/=.58;}
 // the beds
 float b=p.y+vA.z,lb=log2(max(1.,length(vec2(dFdx(b),dFdy(b)))/uBd.y));vec4 bed=textureLod(uBed,vec2((b-uBd.x)*uBd.z,.5),lb);
 // the lines of the beds run out and begin anew, some are strong, most are faint: never ruled over the whole wall
 {float bn=texture(uRkC,vec2(dot(xz,vec2(.0083,.0131)),p.y*.031)+.23).a;bed.b*=mix(.10,1.,smoothstep(.50,.60,bn));bed.r=mix(.5,bed.r,.35+.65*smoothstep(.45,.58,bn));}
 float up=N.y,wall=smoothstep(.80,.45,up);
 // the mesh rounds its blocks off; stone breaks flat along its beds and joints, so the direction is drawn towards those three faces
 vec3 nf=vec3(dot(N.xz,E1),N.y,dot(N.xz,E2));nf=sign(nf)*pow(abs(nf),vec3(2.8));nf/=max(length(nf),1e-4);vec3 Nf=nf.x*T1+vec3(0.,nf.y,0.)+nf.z*T2,Nr=normalize(mix(N,Nf,.80)+dn*1.9);
 // stone: warm pale grey where the weather gets at it, darker and cooler on the walls, brown bands, rust
 float tone=clamp(.5+1.25*(col.r-.5)+.28*(bed.r-.5)*(.4+.6*wall),0.,1.);
 vec3 rk=mix(vec3(96.,88.,78.),vec3(206.,190.,166.),tone);rk=mix(rk,rk*mix(vec3(.90,.95,1.02),vec3(1.10,.95,.78),bed.g),.55*wall+.25);rk*=1.-.20*wall;
 rk=mix(rk,rk*vec3(1.12,.86,.62),.6*smoothstep(.52,.72,big.a+.25*(col.a-.5)));
 rk*=1.-.52*bed.b*wall;rk*=clamp(1.+.95*cav,.35,1.35);
 // run-off: water comes over the brink and down the wall for ever; it leaves black algae, rust and thin white lime, all in upright bands. They run the way she falls, so they stay in sight while the wall rushes by and never beat
 vec3 st=vec3(1.);if(w.x<.9&&ds<4000.){vec2 r=vec2(0.);float th=0.;for(int i=0;i<2;i++){float q=i==0?w.y:w.z;if(q<.03)continue;vec2 u=i==0?a1:a2;float o=float(i)*.37;u.x+=.9*(texture(uRkC,u*vec2(.011,.021)+o).a-.5);r+=q*vec2(texture(uRkC,vec2(u.x*.0470+o,u.y*.0021)).a,texture(uRkC,vec2(u.x*.0390+.45-o,u.y*.0017+.3)).a);th+=q*texture(uRkC,vec2(u.x*.1130+o,u.y*.0052+.7)).a;}
  float on=(1.-w.x)*wall*smoothstep(3.,12.,p.y);st=mix(st,vec3(.56,.57,.57),on*smoothstep(.49,.62,r.x+.35*(th-.5)));st*=mix(vec3(1.),vec3(1.17,.98,.75),on*smoothstep(.50,.63,r.y+.35*(th-.5)));st=mix(st,vec3(1.42,1.41,1.36),.75*on*smoothstep(.54,.62,th));rk*=st;
  // upright cracks that wander, open and close; under the ledges high up what the birds leave
  float ck=0.,gu_=0.;if(on>.01)for(int i=0;i<2;i++){float q=i==0?w.y:w.z;if(q<.03)continue;vec2 u=i==0?a1:a2,o=vec2(float(i)*.41+.09,.6),k=vec2(.026,.0046);if(px<.43){float a=textureLod(uRkC,u*k+o,2.5).a,ax=textureLod(uRkC,(u+vec2(1.2,0.))*k+o,2.5).a,dq=abs(a-.5)/max(abs(ax-a)/1.2,.0035),hw=.13+.30*smoothstep(.45,.6,th);ck+=q*smoothstep(hw+px,hw*.3,dq)*clamp(hw/px-1.,0.,1.);}gu_+=q*texture(uRkC,vec2(u.x*.21+o.x,u.y*.014)).a*step(.0,1.);}
  rk*=1.-.62*ck*on*(1.-smoothstep(250.,600.,ds));float gw=smoothstep(.54,.62,gu_+.35*(texture(uRkC,vec2(dot(xz,vec2(.021,.017)),p.y*.024)+.7).a-.5)*2.)*on*smoothstep(16.,26.,p.y);rk=mix(rk,vec3(212.,209.,196.),gw*mix(.62,.16,smoothstep(80.,190.,ds)));}
 // lichen: grey-white crusts and orange spots high up, black below the spray line, wet stone at the water
 float hi=smoothstep(6.,22.,p.y),li=smoothstep(.30,.62,col.g)*hi;rk=mix(rk,vec3(196.,198.,186.)*(.78+.4*col.r),li*.55*(.45+.55*up));rk=mix(rk,vec3(204.,140.,46.)*(.7+.5*col.r),smoothstep(.34,.60,col.b)*hi*.55);
 float ye=p.y+3.*(big.a-.5),blk=smoothstep(8.5,4.2,ye),wet=smoothstep(3.6,1.4,ye);rk=mix(rk,rk*vec3(.36,.36,.37),blk*.85);rk=mix(rk,rk*vec3(.62,.60,.55),wet);
 // turf
 vec4 tn=texture(uTfN,xz*.57),tc=texture(uTfC,xz*.57),tk=texture(uTfN,xz.yx*.131+.4),tm=texture(uTfC,xz*.041+.3);float n1=texture(uRkC,xz*.0113+.2).a,n2=texture(uRkC,xz*.047+.6).a,nr=smoothstep(.034,.012,px),nm=smoothstep(.16,.05,px),bl=mix(tk.w,tn.w,.5*nr);
 float cov=smoothstep(-.09,.09,vA.x-.5+.50*(n2-.5)+.55*(tm.z-.5)-.60*(hgt-.5)+.55*(up-.62)+.55*(bl-.45)*nm);cov*=smoothstep(.30,.50,up+.35*(tm.w-.5));
 // ledges in the wall: grass where something can lie
 float lg=smoothstep(.55,.80,N.y+.3*(n2-.5))*wall*smoothstep(12.,30.,p.y);lg=max(lg,smoothstep(.40,.62,N.y+.55*(n2-.5)+.35*(tm.z-.5)-.25*(hgt-.5))*max(smoothstep(-104.,-140.,p.z),smoothstep(-92.,-122.,p.x))*smoothstep(18.,40.,p.y)*smoothstep(.40,.55,n1+.5*(n2-.5)+.12*smoothstep(-92.,-122.,p.x)));/* the great wall: every slope that holds earth is green */cov=max(cov,lg*.9);cov*=smoothstep(10.,20.,p.y+7.*(n2-.5));
 // the brink she dives over (2095-2104): a flat block ends there along a straight joint. The turf does not reach its rim, it thins out over stone in tongues and tufts, so no green sheet with a ruled edge goes by below her
 float brk=0.;{vec2 e=p.xz-vec2(-23.6,-61.08);float a=dot(e,vec2(.72,.69)),b=dot(e,vec2(-.69,.72)),k=smoothstep(8.,4.5,abs(a))*smoothstep(-2.5,-.8,b)*smoothstep(140.,141.,p.y);if(k>.01){brk=k*smoothstep(.16,-.16,b-1.75-2.6*(n2-.5)-2.2*(tm.z-.5)-1.1*(tk.w-.5)-.7*(tn.w-.5));cov*=1.-brk;}}
 vec3 gr=mix(vec3(60.,74.,30.),vec3(128.,140.,60.),clamp(.5+.55*(tc.x-.5)*nr+1.1*(tm.z-.5)+.6*(tm.x-.5)*nm+.5*(n2-.5),0.,1.));gr=mix(gr,vec3(170.,156.,104.),clamp(.6*smoothstep(.76,.92,tc.x)*nr+.7*smoothstep(.50,.68,n1+.45*(tm.w-.5)),0.,1.)*.75);gr=mix(gr,vec3(74.,70.,40.),.55*smoothstep(.55,.70,n2*.6+tm.w*.4));
 gr*=mix(1.,.50+.95*tn.w,nr)*mix(1.,.62+.80*tk.w,nm)*(.86+.4*(tm.x-.3));vec3 Ng=normalize(N+(vec3(tn.x-.5,0.,tn.y-.5)*nr+vec3(tk.y-.5,0.,tk.x-.5)*1.3*nm)+vec3(big.r-.5,0.,big.a-.5)*.35);
 // the wide land behind the wall: rough pasture with dark heath, bracken in the hollows, sheep tracks, rock breaking through
 float ld=max(smoothstep(-140.,-205.,p.z),smoothstep(-130.,-190.,p.x))*smoothstep(.70,.86,N.y);if(ld>.01){vec2 q=xz*.0043;float h1=texture(uRkC,q+.13).a,h2=texture(uRkC,q.yx*2.3+.41).a,h3=texture(uRkC,q*5.1+.77).a;
  float he=smoothstep(.505,.585,h1+.34*(h2-.5)+.20*(h3-.5)),br=smoothstep(.53,.60,h2+.30*(h3-.5))*(1.-he),dry=smoothstep(.56,.44,h1)*smoothstep(.44,.56,h3);
  vec3 hc=mix(vec3(66.,64.,40.),vec3(100.,80.,56.),clamp(.5+2.4*(h3-.5)+.5*(tm.z-.5),0.,1.)),land=mix(gr,vec3(150.,142.,88.),.42*dry);land=mix(land,vec3(84.,98.,40.),.60*br);land=mix(land,hc,.78*he);
  // tracks: a line of the same height in slow noise, as wide everywhere
  float tw=0.;for(int i=0;i<2;i++){vec2 o=i==0?vec2(.31,.62):vec2(.83,.19);float k=i==0?.0031:.0047,a=textureLod(uRkC,xz*k+o,3.).a,ax=textureLod(uRkC,(xz+vec2(6.,0.))*k+o,3.).a,az=textureLod(uRkC,(xz+vec2(0.,6.))*k+o,3.).a,d=abs(a-.5)/max(length(vec2(ax-a,az-a))/6.,.0009),hw=max(i==0?1.05:.7,px*.8);tw=max(tw,smoothstep(hw+px,hw*.4,d)*min(1.,(i==0?1.05:.7)/(px*.8)));}
  land=mix(land,vec3(158.,138.,102.),.62*tw);
  float out_=smoothstep(.605,.66,h3+.45*(h2-.5)+.25*(hgt-.5))*(1.-.5*he);gr=mix(gr,land,ld);cov*=1.-.9*out_*ld;}
 vec3 al=mix(rk,gr,cov);vec3 Nn=normalize(mix(Nr,Ng,cov));
 // what rushes by faster than the eye can follow: the broad patches of light and dark are evened out and lie a little darker, so they no longer beat (at most three changes a second); fine grain stays and is drawn into streaks by the speed
 // the turf on the top is no wall: it lies open in the sun. Evened out like the wall it went dark and flat as she skimmed over it (1788-1806); it keeps the light of its place, and its own light and dark only draw closer together round the same mean. Towards the brink that goes over into the look of the wall, slowly, with the height. tp: how far a place is such turf
 float tp=cov*smoothstep(.45,.75,N.y)*smoothstep(118.,152.,p.y);
 vec2 v=vB.w<.02?vec2(0.):clamp((vC.xy/vC.w-vB.xy/vB.w)*.5,-1.,1.);float rs=smoothstep(.004,.030,length(v*vec2(1.,.5625))),ru=uRu*smoothstep(.007,.046,length(v*vec2(1.,.5625)));if(ru>.01){float g=w.x*texture(uRkC,a0*.71).r+w.y*texture(uRkC,a1*vec2(.62,.88)).r+w.z*texture(uRkC,a2*vec2(.62,.88)+.4).r;
  // the hue may change where the light may not: grey, ochre and brown stone, fresh and dry grass, all equally bright; the blades themselves are grain
  float h1=smoothstep(.44,.56,big.a),h2=smoothstep(.42,.58,n2),g3=texture(uTfN,xz*.93+.2).w,g4=texture(uTfC,xz*.31+.6).x;vec3 hu=mix(mix(vec3(111.,107.,97.),vec3(125.,104.,79.),h1),vec3(121.,105.,83.),max(.5*h2,.8*brk)),gu=mix(vec3(94.,109.,50.),vec3(122.,103.,62.),.75*clamp(.55*h2+.9*(g4-.35),0.,1.))*(.62+.90*g3);gu=mix(gu,gr*pow(108./max(dot(gr,vec3(.3,.6,.1)),24.),.75),tp);
  al=mix(al,mix(st*inversesqrt(dot(st,vec3(.3,.6,.1)))*mix(hu*mix(.53+.92*g,.30+1.38*g,wall),vec3(74.,71.,69.)*(.10+1.75*g)*clamp(1.+.8*cav,.45,1.3),blk),gu,smoothstep(.25,.75,cov)*(1.-.85*smoothstep(136.,124.,p.y)*(1.-ld))),ru);}Nn=normalize(mix(Nn,N,ru*(1.-.55*blk)));   // the low reef by the water stays black and rough
 // what lives on the reef: olive weed at the water, a pale belt of barnacles above it; pools in the hollows of the flat tops
 float pool=0.;if(blk>.02&&ds<500.){float b1=texture(uRkC,xz*.083+p.y*.05).a,b2=texture(uRkC,xz*.31+p.y*.11+.3).r;al=mix(al,vec3(68.,65.,34.)*(.35+1.1*b2),.75*blk*smoothstep(2.2,.9,ye+5.*(b1-.5)));al=mix(al,vec3(168.,160.,142.)*(.35+1.1*b2),.55*blk*smoothstep(2.4,3.2,ye)*smoothstep(5.6,4.2,ye)*smoothstep(.46,.60,b1+.5*(b2-.5)));
  pool=blk*smoothstep(.93,.975,N.y)*smoothstep(1.6,2.4,p.y);float pf=texture(uRkC,xz*.052+.17).a+.12*(b2-.5);al*=1.-.42*pool*smoothstep(.515,.462,pf);/* the stone round a pool is wet and dark */pool*=smoothstep(.462,.444,pf);}
 // light
 float sh=sunAt(p,N),cl=lvSun(p.xz);pool*=.15+.85*sh;sh*=cl;float nl=max(0.,dot(Nn,uSunD)),nv=max(0.,dot(Nn,V));nl=mix(mix(nl,.25+.75*nl,cov*.6),mix(.62,.80,tp),ru*.90);sh=mix(sh,mix(.6*cl,mix(sh,.9*cl,.5),tp),ru*.92);
 float vis=clamp(vS.a,0.,1.);vec3 sky=mix(vS.rgb,vS.rgb*.15+vec3(.122,.152,.192),ru*.9*(1.-tp))*mix(1.,clamp(1.+1.3*cav,.4,1.25),(1.-cov)*(1.-ru));
 vec3 E=vec3(1.05,.985,.86)*nl*sh+sky*(1.+.35*(Nn.y-N.y))+vec3(.055,.075,.080)*(1.-N.y)*(.4+.6*vis);   // sun, sky, light that comes back from the sea and the land
 vec3 aL=D(al.r,al.g,al.b);const vec3 lm=vec3(.2126,.7152,.0722);E*=pow(uCx.z/max(dot(E,lm),.02),uCx.x*rs);aL*=pow(uCx.w/max(dot(aL,lm),.004),uCx.y*rs);   // what rushes by keeps its shapes, but light and shadow lie closer together: no flicker
 vec3 c=aL*E;
 c+=wet*(1.-cov)*(vec3(.10,.13,.17)*pow(1.-nv,4.)*vis+vec3(.9,.85,.75)*sh*pow(max(0.,dot(Nn,normalize(V+uSunD))),50.)*.5);
 if(pool>.01){vec3 rv=reflect(-V,normalize(vec3((texture(uRkN,p.xz*.21).xy-.5)*.10,1.).xzy));vec2 cq=rv.xz/(max(rv.y,0.)+.30);float cd=smoothstep(.40,.62,texture(uRkC,cq*.045+.6).a*.6+texture(uRkC,cq*.13).a*.4);   // a pool: its bed shows through, and at a flat angle the sky with its clouds lies on it
  c=mix(c,mix(c*vec3(.66,.86,.84)+D(26.,44.,46.)*.35,mix(D(96.,146.,190.),D(214.,221.,230.),cd)*mix(.10,1.,smoothstep(.45,.95,vis)),.07+.85*pow(1.-max(0.,V.y),4.)),pool);}
 c+=cov*sh*vec3(.030,.045,.006)*pow(max(0.,dot(-V,uSunD)),3.);
 c=mix(c,mix(uFogL,uFogC,smoothstep(-.60,-.12,-V.y)),1.-exp(-pow(max(0.,ds-40.)*uFogD,1.6)));c=mix(c,D(178.,203.,219.),.80*smoothstep(1500.,6500.,ds));   // the last hills melt into the bright air at the horizon
 oC=vec4(c,1.);oV=vec4(v,ds,1.);}`;
const ROCKM=(()=>{const R={};
 const depthTex=(w,h)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  const fb=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);return{tex:t,fb,w,h};};R.depthTex=depthTex;
 // a straight view along d (towards the light), centre c, half width r, half depth z
 const ortho=(d,c,r,z)=>{const u0=abs(d[1])>.95?[0,0,-1]:[0,1,0],x=V.norm(V.cross(u0,d)),y=V.cross(d,x);return new Float32Array([x[0]/r,y[0]/r,-d[0]/z,0,x[1]/r,y[1]/r,-d[1]/z,0,x[2]/r,y[2]/r,-d[2]/z,0,-V.dot(x,c)/r,-V.dot(y,c)/r,V.dot(d,c)/z,1]);};R.ortho=ortho;
 const depth=(t,m,draw)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,t.fb);gl.viewport(0,0,t.w,t.h);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,2);(R.psm||=new Prog('rksm',FS_RSM,VS_RSM)).use({uM:m});draw();gl.disable(gl.POLYGON_OFFSET_FILL);};R.depth=depth;
 const mip=(t,an)=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.generateMipmap(gl.TEXTURE_2D);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e&&an)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,an);};
 R.tiles=()=>{if(R.T)return R.T;gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);const S=QUAL<1?512:1024,make=(fs,nm,k)=>{const h=new RT(S,S,2,{repeat:true}),n=new RT(S,S,1,{fmt:gl.RGBA8,mips:true,repeat:true}),c=new RT(S,S,1,{fmt:gl.RGBA8,mips:true,repeat:true});h.bind();fsq(new Prog(nm,fs),{});n.bind();fsq(R.pn||=new Prog('rkn',FS_RKN),{uH:h.tex[0],uK:k});c.bind();fsq(R.pc||=new Prog('rkc','in vec2 uv;uniform sampler2D uH;out vec4 o;void main(){o=textureLod(uH,uv,0.);}'),{uH:h.tex[1]});mip(n.tex[0],4);mip(c.tex[0],2);return[n.tex[0],c.tex[0],h];};
  const a=make(FS_RKH,'rkh',9),b=make(FS_TFH,'tfh',2.2);for(const h of[a[2],b[2]])for(const t of h.tex)gl.deleteTexture(t);
  // the beds as a strip: how light, how warm, joint between two beds
  const Bd=CLIFFB.beds,n=4096,d=new Uint8Array(n*4),Rn=rng(31),tn=Bd.top.map(()=>Rn()),wa=Bd.top.map(()=>Rn());for(let i=0;i<n;i++){const k=Bd.of[i],y=Bd.B0+(i+.5)*Bd.D,lo=k?Bd.top[k-1]:Bd.B0,e=min(y-lo,Bd.top[k]-y),h=Bd.hard[k];d.set([255*clamp(.18+.45*h+.42*(tn[k]-.5)+.10*Math.sin(y*7+k)*(1-h)),255*wa[k],255*clamp(max(sstep(.13,.02,e),(1-h)*.55-.12)),255*h],i*4);}
  const t=tex2D(n,1,gl.RGBA8,{mips:true});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,n,1,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);
  return R.T={uRkN:a[0],uRkC:a[1],uTfN:b[0],uTfC:b[1],uBed:t,uBd:[Bd.B0,Bd.D,1/(n*Bd.D),0]};};
 // the body on the graphics card, its shadow and its sky
 R.body=()=>{if(R.b)return R.b;const m=CLIFFB.mesh(),d=new Float32Array(m.nv*9);for(let i=0;i<m.nv;i++){d.set(m.V.subarray(i*3,i*3+3),i*9);d.set(m.N.subarray(i*3,i*3+3),i*9+3);d[i*9+6]=m.A[i*2];d[i*9+7]=m.A[i*2+1];d[i*9+8]=CLIFFB.dip(m.V[i*3],-m.V[i*3+2]);}
  const b={mesh:new Mesh(d,[3,3,3],m.I),ch:m.ch,nv:m.nv};b.all=()=>b.mesh.draw();
  const S=SUN_D;b.uShN=ortho(S,[-52,62,-86],112,330);b.uShF=ortho(S,[-190,50,-250],470,900);const hq=QUAL<1?.5:1;b.sN=depthTex(3072*hq,3072*hq);b.sF=depthTex(2048*hq,2048*hq);depth(b.sN,b.uShN,b.all);depth(b.sF,b.uShF,b.all);
  // the sky: brighter near the sun and the horizon, blue above
  const w=1024,h=Math.ceil(m.nv/w),rt=new RT(w,h,1,{nearest:true}),sm=depthTex(1024,1024),pv=new Prog('rkskv',FS_SKV,VS_SKV),K=40;b.sz=[w,h];const C=[];let tot=[0,0,0,0];
  for(let i=0;i<K;i++){const z=1-(i+.5)/K,a=i*2.39996,r=sqrt(1-z*z),dir=V.norm([r*cos(a),max(z,.04),r*sin(a)]),s=max(0,V.dot(dir,S)),c=V.add(V.mix([.62,.76,.90],[.30,.47,.78],sqrt(z)),V.mul([1,.93,.80],.55*s**6));C.push([dir,c]);}
  C.forEach(([dir,c],i)=>{const near=i%2===0;depth(sm,near?ortho(dir,[-60,60,-90],150,420):ortho(dir,[-190,50,-250],470,900),b.all);const M_=near?ortho(dir,[-60,60,-90],150,420):ortho(dir,[-190,50,-250],470,900);gl.bindFramebuffer(gl.FRAMEBUFFER,rt.fb);gl.viewport(0,0,w,h);gl.disable(gl.DEPTH_TEST);if(!i){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);}gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);pv.use({uM:M_,uDir:dir,uSz:[w,h],uOff:near?.35:1.2,uS:sm,uC:V.mul(c,2*.36/K)});b.mesh.draw(gl.POINTS);gl.disable(gl.BLEND);});
  gl.deleteTexture(sm.tex);gl.deleteFramebuffer(sm.fb);b.sky=rt;return R.b=b;};
 // the water maps as textures: near her way, and wide
 R.maps=()=>R.wm||=[[-190,-40,.4,640,640,-6,34,165],[-280,-70,1.7,512,1024,-10,90,165]].map(a=>{const m=CLIFFB.map(...a),t=tex2D(m.w,m.h,gl.RGBA8,{mips:true});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,m.w,m.h,gl.RGBA,gl.UNSIGNED_BYTE,m.d);gl.generateMipmap(gl.TEXTURE_2D);return{t,m:[m.x,m.n,m.w*m.dx,m.h*m.dx],r:[m.lo,m.hi,m.hm,0]};});
 // draws the body as camera c sees it; what lies outside the picture is left out
 R.draw=(U,fog,c)=>{const keep=gl.getParameter(gl.FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT),T=R.tiles(),b=R.body();gl.bindFramebuffer(gl.FRAMEBUFFER,keep);gl.viewport(...vp);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.depthFunc(gl.LESS);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  const cx=R.cx||[.45,.22,.55,.22],u_={uRu:R.ru??.92,uCx:[cx[0]*(R.near||0),cx[1]*(R.near||0),cx[2],cx[3]],...U,...fog,...T,...LIVESKY.shade('D',LIVESKY.n()),uSunD:SUN_D,uPx:2/(c.F*H),uSmN:b.sN.tex,uSmF:b.sF.tex,uShN:b.uShN,uShF:b.uShF,uSkV:b.sky.tex[0],uSz:b.sz};(R.p||=new Prog('rkb',FS_RKB,VS_RKB)).use(u_);
  const P=c.vp,pl=[];for(const[i,s]of[[0,1],[0,-1],[1,1],[1,-1]])pl.push([P[3]+s*P[i],P[7]+s*P[4+i],P[11]+s*P[8+i],P[15]+s*P[12+i]]);for(const q of pl){const l=Math.hypot(q[0],q[1],q[2]);for(let g=0;g<4;g++)q[g]/=l;}
  gl.bindVertexArray(b.mesh.vao);const L=[];for(const h of b.ch){if(pl.some(q=>q[0]*h.m[0]+q[1]*h.m[1]+q[2]*h.m[2]+q[3]<-h.r))continue;L.push([Math.hypot(h.m[0]-c.pos[0],h.m[1]-c.pos[1],h.m[2]-c.pos[2])-h.r,h]);if(R.far&&L.at(-1)[0]>R.far)L.pop();/* far: how far off land is still drawn (0: all of it) */}L.sort((a,b)=>a[0]-b[0]);R.tris=0;const go=()=>{for(const[,h]of L)gl.drawElements(gl.TRIANGLES,h.n*6,gl.UNSIGNED_INT,h.o*4);};
  // first only how far away the stone is (not the surf, which has holes), set back by a hair; then its long surface, which so is worked out only where it is seen. Among what lies this close together the old order decides, so the picture is the same
  (R.pz||=new Prog('rkz','in vec3 vA;void main(){if(vA.y>1.5)discard;}',VS_RKZ)).use(u_);DEPTHFIRST(go,()=>{R.p.use(u_);go();});for(const[,h]of L)R.tris+=h.n*2;gl.bindVertexArray(null);CTURF.draw(u_,c.pos,pl,b);};
 return R;})();
// the measured patches of foam belong to the rocks of the short film. In the one flight the shore is another one: along her way (18 units to either side, [x, n]) no rock stands any more, so no white sheet lies there that would rush through the picture
ROCKM.FOAM=(()=>{const W=[[-87,132],[-97,162],[-87,197],[-65,223],[-44,244],[-24,265],[-6,285],[11,305],[29,324],[49,342]],near=(x,n)=>W.some((a,i)=>{if(!i)return false;const b=W[i-1],u=a[0]-b[0],v=a[1]-b[1],t=clamp(((x-b[0])*u+(n-b[1])*v)/(u*u+v*v));return Math.hypot(x-b[0]-u*t,n-b[1]-v*t)<18;});
 return FOAM.map((v,i)=>i%4>1&&near(FOAM[i-i%4],FOAM[i-i%4+1])?v*.02:v);})();
