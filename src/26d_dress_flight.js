// ---------- the dress in the one flight: one blue cloth in every place, changed only by the light it stands in (FS_RDRESS in 26_rider_gpu.js stays the dress of the short film) ----------
// true while a picture of the flight is drawn, in every one of its places (in K, C and D0 only LAY knows)
const girlFlies=()=>!!(JX||JOURNEY||LAY.now);
// the colour of the dyed cloth, the same from the first picture to the last
const FLYBLUE=[.0290,.0650,.1920];
// triangles seen exactly from the edge get a wild depth in the renderer (their slope is almost endless) and stand as single light or dark pixels in whatever lies in front of them: they are left out
const G_SLIVER='{vec3 a_=dFdx(vP),b_=dFdy(vP);if(length(a_)+length(b_)>uPxS*length(uEyeO-vP)*60.)discard;}';
// (the short sleeves under the dress are dyed like it: where a raised arm shows them, nothing of another blue stands there)
// uFree: the hands have left the stick (landing): the shade they baked into it goes with them
const FS_GBODY=FS_RBODY.replace('void main(){','uniform float uFree;void main(){'+G_SLIVER).replace('float fine=1.-smooth','if(uFree>0.&&sk>.4&&sk<.6)ao=mix(ao,max(ao,.92),uFree);float fine=1.-smooth').replace(' if(sk>.5){vec3 S=N;',` if(abs(r.x)>.062&&r.y>.25&&r.z<.07&&alb.b>alb.r*1.6&&sk>.2){sk=0.;we=0.;me=0.;ro=.9;alb=vec3(${FLYBLUE.map(v=>(v*.85).toFixed(4))});}
 if(sk>.5){vec3 S=N;`).replace('outp(k,0.);return;}','if(uFree>0.&&vC.w>=0.){/* her hands in the landing: a fine darker edge round every finger, else they melt into the lit wall and the flowers */float h=smoothstep(.16,.13,length(r-vec3(sign(r.x)*WRX)));k*=mix(vec3(1.),vec3(.80,.67,.62),uFree*h*smoothstep(.55,1.,1.-clamp(dot(S,V),0.,1.)));}{float h=smoothstep(.16,.13,length(r-vec3(sign(r.x)*WRX)));k=max(k,alb*uSkinT*uFace*uSunC*.115*uFree*h);}outp(k,0.);return;}').replaceAll('vec3(sign(r.x)*WRX)',`vec3(sign(r.x)*${RIGDATA.wrR[0].toFixed(4)},${(RIGDATA.wrR[1]-.05).toFixed(4)},${RIGDATA.wrR[2].toFixed(4)})`);if(!FS_GBODY.includes(">.062&&")||!FS_GBODY.includes('round every finger'))console.log('girl: the body shader has changed, FS_GBODY does not fit');
// vR: place on the cut of the dress in metres; vC: distance to hem, neckline, cuffs (x 60 mm), w: under a strap; vF.z: curvature of the folds, + in the valleys; vE, vB: light of the sky outside and inside
const FS_GDRESS=G_NOISE+G_PANO+G_LIGHT+G_RLIT+`uniform vec3 uBlue;uniform float uLined,uLay;uniform vec2 uJx;uniform float uPxS;
float charlie(float nh,float r){float i=1./r;return(2.+i)*pow(sqrt(max(1.-nh*nh,1e-4)),i)*.15915;}
// small folds that the mesh does not have (metres): in the skirt they run down from the belt and travel with the wind, above it from the straps to the belt, in the sleeves round the arm
// each size goes before it gets smaller than two pixels (w: metres of cloth in a pixel)
float folds(vec3 r,float w){float sl=smoothstep(.12,.15,abs(r.x))*smoothstep(.22,.28,r.y),sk=smoothstep(.285,.225,r.y),A=1.-smoothstep(.010,.026,w),B=1.-smoothstep(.004,.011,w),F=1.-smoothstep(.002,.006,w);vec2 d=r.xz/max(length(r.xz),.03);float m=.16*sin(uJx.y*5.3+r.y*17.+d.x*4.)*smoothstep(.24,-.05,r.y);
 float a=n3(vec3(d*4.6+m,r.y*2.6+3.)),b=n3(vec3(d*11.+m*2.,r.y*4.2+9.))-.5,c=n3(r*vec3(17.,5.5,17.)+vec3(0.,0.,abs(r.x)*22.)),e=n3(r*vec3(30.,30.,12.)+5.);
 return mix(mix(.0090*c*A+.0032*n3(r*vec3(44.,15.,44.))*B,(.0190*a*A+.0070*b*B)*smoothstep(.27,.17,r.y)+.0045*n3(vec3(d*21.,r.y*9.))*smoothstep(.10,.24,r.y)*F,sk),.0065*e*B,sl);}
vec3 relief(vec3 N,float hx,float hy){vec3 a=dFdx(vP),b=dFdy(vP),p=cross(b,N),q=cross(N,a);float d=dot(a,p);vec3 g=sign(d)*(hx*p+hy*q)/max(abs(d),1e-14);return normalize(N-g/max(1.,length(g)*1.35));}
// how much of the two fill lights a place sees, asked for every pixel (as ambientAt in 26_rider_gpu.js does for every point of the mesh). Standing in the light of the evening the edge of its shade ran along the triangles, and a fold looked torn
uniform float uRace;uniform sampler2DShadow uAtl;uniform vec3 uAd[32],uAx[32],uAy[32],uAc,uF2,uF3;uniform float uAr,uStand;uniform mat4 uM;
vec2 fillAt(vec3 q){vec2 f=vec2(0.),w=vec2(1e-4);for(int i=0;i<32;i++){vec2 k=pow(max(vec2(0.),vec2(dot(uAd[i],uF2),dot(uAd[i],uF3))),vec2(22.));if(max(k.x,k.y)<.01)continue;vec2 uv=vec2(dot(q,uAx[i]),dot(q,uAy[i]))/uAr;float v=0.,z=.5-.5*dot(q,uAd[i])/uAr-.0035;if(max(abs(uv.x),abs(uv.y))>.95)v=1.;else for(int j=0;j<4;j++)v+=.25*texture(uAtl,vec3((uv*.5+.5+(vec2(j&1,j>>1)-.5)*.0085+vec2(i&7,i>>3))/vec2(8.,4.),z));w+=k;f+=k*v;}return f/w;}
void main(){`+G_SLIVER+`vec3 V=normalize(uEyeO-vP),Ng=normalize(vN);float vd=dot(Ng,V);bool bf=!gl_FrontFacing;
 // slivers of back faces along the outline belong to the front: turned round they would be lit from the wrong side and stand there as single light points
 float in_=bf&&uStand>0.&&abs(vR.x)>.13&&vR.y>.24?uStand*smoothstep(1.,6.,min(vC.x,min(vC.y,vC.z))*60.):0.;/* the inside of a wide sleeve, looked into: folds seen along their edge shone there like slits to the bright ground behind */
 if(bf&&vd>-.30)bf=false;if(bf){Ng=-Ng;vd=-vd;}if(vd<.04)Ng=normalize(Ng+V*(.04-vd));
 vec3 N=Ng,r=vR,rx=dFdx(r),ry=dFdy(r);float fw=length(abs(rx)+abs(ry)),cv=vF.z,far=1.-smoothstep(.010,.026,fw);bool sv=abs(r.x)>.13&&r.y>.24;
 float h=folds(r,fw);N=relief(N,folds(r+rx,fw)-h,folds(r+ry,fw)-h);
 float mid=1.-smoothstep(.0015,.0070,fw),fine=1.-smoothstep(.00022,.00080,fw);N=bump(N,r*vec3(1.,.6,1.),120.,.055*mid);N=bump(N,r,420.,.045*mid);N=bump(N,r,1500.,.20*fine);
 // ---- colour: threads of slightly different dye; each kind of detail goes before it gets smaller than the pixels
 vec3 alb=uBlue*(.94+.12*dirt(r*11.));if(bf&&!sv&&r.y<.235)alb*=uLined;/* inside the skirt lies a dark underskirt (27q_lining.js) */vec2 q=sv?vec2(atan(r.y-.45,r.z)*.07,length(r-vec3(sign(r.x)*.108,.5,-.01))):vec2(atan(r.x,-r.z)*.13,r.y);
 {vec2 th=q*1150.;alb*=1.+(.16*sin(th.x*6.2832)*sin(th.y*6.2832)-.04)*fine;}
 float tw=1.-smoothstep(.0010,.0023,fw),rb=sin((q.x+q.y*.8)*1396.+n3(r*70.)*2.),yn=n3(r*vec3(420.,70.,420.))-.5,yc=n3(r*vec3(60.,520.,60.))-.5;alb*=1.+.14*rb*tw+(.26*yn+.22*yc)*(1.-smoothstep(.0016,.0045,fw));
 // ---- seams: beside the middle of the back with small puckers, light stitches above the hem, the step where the turned edge ends, the very edge a little rubbed
 vec3 ed=vC.xyz*60.;vec2 d=r.xz/max(length(r.xz),.03);float px=max(fw*1000.,.3),da=smoothstep(.0009,.0024,fw)/* stitches smaller than some pixels run together to one even line: single ones would crawl */,pw=max(fw*.75,.0006),st=0.,e=min(ed.x,min(ed.y,ed.z));
 if(!sv&&r.y<.262){float g=abs(abs(d.x)-.60)*length(r.xz),l=smoothstep(.0011+pw,.0002,g)*min(1.,.0016/pw);alb*=1.-.36*l;alb*=1.+.10*smoothstep(.007,.002,g)*(1.-l)*mid;st=smoothstep(.0007+pw,.0002,abs(g-.0055))*mix(step(.42,fract(r.y*155.)),.45,da);}
 if(!sv&&ed.x<40.){float u=(abs(d.x)>.7?atan(d.y,d.x):atan(d.x,d.y))*30.;st=max(st,smoothstep(.0008+pw,.0002,abs(ed.x-10.)*.001)*mix(step(.40,fract(u)),.45,da));}
 alb=mix(alb,alb*1.6+vec3(.004,.005,.009),st*min(1.,.0013/pw)*.55*mid);alb*=1.-.30*smoothstep(.9+px,.1,abs(e-13.3))*min(1.,1./px);
 {float we=smoothstep(1.9+px,.3,e)*(.35+.65*smoothstep(.30,.72,n3(r*140.)))*min(1.,1.5/px)*(1.-.75*smoothstep(1.2,3.5,px));alb=mix(alb,alb*1.45+vec3(.007,.0075,.009),.45*we);}
 vec2 fl=vF.xy;if(uStand>0.)fl=mix(fl,fillAt(transpose(mat3(uM))*(vP-uM[3].xyz)+normalize(transpose(mat3(uM))*Ng)*.012-uAc),uStand);
 // ---- how much of the sky a place sees: less in the folds, under straps and pack, under the arms and where she sits
 float lo=smoothstep(.0100,.0040,h/(r.y>.27?.75:1.))*far,ao=(1.-.52*smoothstep(-.02,.32,cv))*(1.-.60*vC.w)*(1.-.34*lo);vec3 E0=bf?vB:vE,Bk=bf?vE:vB;float open=dot(E0,vec3(.3,.5,.2))/uJx.x;ao*=mix(.55,1.,smoothstep(.12,.72,open));if(bf)ao*=.42;
 // light that is thrown to and fro in a fold takes on the blue of the cloth
 vec3 k=clamp(alb*1.9,0.,.9),aoc=max(vec3(ao),((ao*(2.0404*k-.3324)+(-4.7951*k+.6417))*ao+(2.7552*k+.6903))*ao);
 vec3 E=max(E0+.75*dot(vD,N-Ng)*(bf?0.:1.),E0*.35);float nv=clamp(dot(N,V),mix(.03,.42,uRace),1.);/* uRace: under the lamps of the race every fold would get a pale line along its edge */
 vec3 c=alb*E*aoc;
 // ---- light through the thin cloth: most near the hem, where nothing lies behind it
 float thin=mix(.30,1.,smoothstep(50.,10.,ed.x))*(1.-.6*vC.w)*mix(.75,1.,ao);vec3 tc=mix(alb,alb*vec3(.75,1.15,1.10),.6)*(bf?.22:.62)*thin;c+=tc*Bk*mix(.55,1.,ao);
 // ---- sun, light from behind and from the side. Fibres stand off the cloth: seen flat along it, it has a soft pale sheen
 vec3 fib=mix(alb,vec3(dot(alb,vec3(.30,.45,.25))),.45)*1.25+.010;float s=sunAt(vP,Ng),sb=shadowAt(vP+uSun*.034,Ng);
 vec3 Ls[3]=vec3[3](uSun,uL2,uL3),Lc[3]=vec3[3](uSunC,uL2C*fl.x,uL3C*fl.y);
 for(int i=0;i<3;i++){vec3 L=Ls[i];float nl=dot(N,L),sh=i==0?s:1.,sg=i==0?sb:1.,w=sat((nl+.10)/1.10);w*=mix(1.,w,.25);vec3 H=normalize(L+V);float nh=sat(dot(N,H));
  c+=Lc[i]*.318*alb*w*sh*mix(aoc,vec3(1.),.62);
  c+=Lc[i]*fib*charlie(nh,.42)*sat(nl)*sh/(4.*(sat(nl)+nv-sat(nl)*nv)+.12)*.55*mix(ao,1.,.4);
  c+=Lc[i]*.318*tc*sat(-nl*1.1+.12)*sg*(.55+1.1*pow(sat(dot(-L,V)),4.));
  // against the light the outermost fibres catch it
  c+=Lc[i]*sg*fib*.30*pow(1.-nv,4.)*pow(sat(.15-.95*dot(L,V)),1.5);}
 c+=fib*E*ao*pow(1.-nv,2.8)*.95*mix(1.,.55,smoothstep(.0015,.0050,fw))/* far away the pale edge of a fold is thinner than a pixel and would break into dots */;c+=pano(reflect(-V,N),6.)*uEnvI*(.008+.05*pow(1.-nv,5.))*sat(ao*ao)*sat(dot(E,vec3(.6)));
 // the closed layer at the hem and the inside of the skirt face away from every lamp and would be a black hole at night: they get a share of what falls on the outside, thrown to and fro between the cloths, a little less in the hollows
 if(uLay>.5||(bf&&!sv&&uLined<1.&&r.y<.235)){vec3 out_=max(vE,vB)+.318*(uSunC*.45+uL2C*.5+uL3C*.5);c=max(c,alb*out_*(.50+.16*dot(N,V)));}
 for(int i=0;i<3;i++)if(uPt[i].w>0.){vec3 l=uPt[i].xyz-vP;float z=dot(l,l);l/=sqrt(z);float nl=dot(N,l);c+=uPtC[i]/(z+uPt[i].w)*.318*(alb*sat(nl*.8+.2)+tc*sat(-nl))*mix(ao,1.,.3);}
 // the race: the lamps stand high and light the seat much brighter than back and sleeves, as if it were another cloth. Pack and back shade it from the waist down
 c*=1.-uRace*smoothstep(.31,.27,r.y)*(.20+.34*smoothstep(.10,.27,r.y));
 c=mix(c,clamp(c,uBlue*vec3(.12,.15,.27),uBlue*vec3(.18,.22,.40)),in_);
 outp(c,0.);}`;
