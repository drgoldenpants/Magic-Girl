// ---------- link of the journey: the flowery meadow rises to the rim of the cliff, and the rim rushes past below her ----------
// The hill is one fixed piece of scene C's land (units of scene C). It is built under her real flight (journeyFlight): her way bends up with
// camA, and the ground is that way lowered by the height at which she already flies over the meadow. So she stays at an even height, and
// the hill is seen by exactly the camera that sees the meadow. In the tall grass of the crest the world is changed; scene D's camera then
// looks at the same crest, which stands still there too. Coordinates here: l to the right, s along her way at the crest, y up; z=-s.
const CR={C:1.25};
// added climb of her way (degrees) on the way up
const crestOff=x=>spline([[-100,0],[-72,0],[-56,5],[-44,10],[-32,13],[-20,13],[-12,12.5],[-6,12]],clamp(x,-100,-6))[0];
// the eye rises behind her and looks down over her at the flowers: degrees, without bending her way
const crestLook=x=>-34.5*glide5(-66,-9,Math.min(x,-6));
// pitch and level of her camera while she climbs; the banked turn of the meadow is taken out: [pitch, yaw, roll] in the frame of that camera
function crestCamA(x){const off=crestOff(x),k=glide5(-58,-10,Math.min(x,-6));if(off===0&&k===0&&crestLook(x)===0)return[0,0,0];const r=spline(TRACKS.land.C.rot,clamp(415+Math.min(x,-6),208,409)),
 R=M.mul(M.ry(-rad(r[0])),M.mul(M.rx(rad(r[1])),M.rz(rad(r[2])))),Q=p=>M.mul(M.invRigid(R),M.mul(M.ry(-rad(r[0])),M.mul(M.rx(rad(p)),M.rz(rad(mix(r[2],0,k)))))),m=Q(r[1]+off+crestLook(x)),w=Q(r[1]+off),D=180/PI;
 return[Math.asin(clamp(-m[9],-1,1))*D,-Math.atan2(m[8],m[10])*D,Math.atan2(m[1],m[5])*D,Math.asin(clamp(-w[9],-1,1))*D,-Math.atan2(w[8],w[10])*D];}   // turn of the eye, then pitch and heading of her way
const crestGas=x=>1+.75*glide5(-76,-22,x);
const crestYpr=w=>[Math.atan2(-w[8],w[10]),Math.asin(clamp(-w[9],-1,1)),Math.atan2(w[1],w[5])];   // heading, pitch, roll
const crestW=([h,p,r],q)=>{const w=M.mul(M.ry(-h),M.mul(M.rx(p),M.rz(r)));w[12]=q[0];w[13]=q[1];w[14]=q[2];return w;};
// cubic from p0 with slope m0 to p1 with slope m1
const crestH=(p0,m0,p1,m1,t,n)=>{const t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*p0+(t3-2*t2+t)*n*m0+(3*t2-2*t3)*p1+(t3-t2)*n*m1;};
// the hill in the meadow: place and direction, the flight up to it and the way through the crest while both worlds stand still
const crestI=()=>LINKS.findIndex(l=>l.type==='crest');   // the leg before the crest
function crestGeo(){if(crestGeo.g)return crestGeo.g;const A=journeyFlight(crestI()),B=journeyFlight((crestI()+1)),N=A.N,fd=journeyScene(LEGS[crestI()].k).fd,v0=A.v[N],h=LINKS[crestI()].hold/2,
 dir=V.norm([v0[0],0,v0[2]]),rt=[-dir[2],0,dir[0]],o=A.w[N].slice(12,15),toL=M.invRigid(M.basis(rt,[0,1,0],V.mul(dir,-1),[o[0],0,o[2]])),
 world=(l,s)=>[o[0]+rt[0]*l+dir[0]*s,o[2]+rt[2]*l+dir[2]*s],ground=(l,s)=>fd.at(...world(l,s));
 const CC=LEGS[crestI()].id==='W'?2.5:CR.C,cam=i=>M.mul(toL,A.w[i]),way=i=>M.dir(toL,A.v[i]),w0=cam(N),p0=w0.slice(12,15),a0=crestYpr(w0),a0b=crestYpr(cam(N-1)),u0=way(N),
 // as scene D's camera flies at its first picture (heading against its view, climb, speed)
 u1=B.v[0],sp=Math.hypot(...u1),a1=crestYpr(B.w[0]),r1=crestYpr(B.w[1]).map((v,i)=>v-a1[i]),
 len=2*h*(Math.hypot(...u0)+sp)/2,p1=[p0[0]+u0[0]/2*h*.6+u1[0]*h,p0[1]+(u0[1]+u1[1])*h,p0[2]-len];
 const hold=x=>{const t=(x+h)/(2*h),n=2*h;return{p:[0,1,2].map(k=>crestH(p0[k],u0[k],p1[k],u1[k],t,n)),a:[0,1,2].map(k=>crestH(a0[k],a0[k]-a0b[k],a1[k],r1[k],t,n))};};
 // height of the ground under her way, by s
 const tab=[];for(let i=N-100;i<=N;i++){const p=cam(i).slice(12,15),q=[-p[2],p[1]-CC,p[0]];q[1]=p[1]-mix(CC,2.5,sstep(N-64,N-8,i));if(!tab.length||q[0]>tab.at(-1)[0]+.05)tab.push(q);}
 const w0D=B.w[0],TD=[p1[0]-w0D[12],p1[1]-w0D[13],p1[2]-w0D[14]],toD=M.tr(...TD),rimI=COASTP.rim-COASTP.a,inD=(l,s)=>[l-TD[0],s+TD[2]],near=(l,s)=>COASTJ.near(...inD(l,s));   // from world D into the hill
 for(let x=-h+1;x<=h;x++){const p=hold(x).p;tab.push([-p[2],p[1]-2.5,p[0]]);}for(let i=1;i<=rimI+4;i++){const w=B.w[i];tab.push([-(w[14]+TD[2]),w[13]+TD[1]-mix(2.5,1.9,sstep(0,rimI,i)),w[12]+TD[0]]);}
 const S1=tab.at(-1)[0],Y1=tab.at(-1)[1],prof=s=>{if(s<=tab[0][0])return-1e9;if(s>=S1)return Y1;let j=1;while(j<tab.length-1&&tab[j][0]<s)j++;const[a,b]=[tab[j-1],tab[j]];return mix(a[1],b[1],clamp((s-a[0])/(b[0]-a[0]),0,1));};
 const way_l=s=>{if(s<=tab[0][0])return tab[0][2];if(s>=S1)return tab.at(-1)[2];let j=1;while(j<tab.length-1&&tab[j][0]<s)j++;const[a,b]=[tab[j-1],tab[j]];return mix(a[2],b[2],clamp((s-a[0])/(b[0]-a[0]),0,1));};
 // the ridge: broad, gently curved, rolling off far to both sides with the land
 const end=(l,s,al)=>mix(1,sstep(-150,-52,s+(noise3(l*.014+5,s*.009,6.6)-.5)*44+(noise3(l*.055,1.5,4.4)-.5)*16),sstep(16,48,al))*sstep(-108,-84,s+(noise3(l*.07+9,s*.05,3.3)-.5)*14);
 const height=(l,s)=>{const g=ground(l,s),lw=way_l(s),al=Math.abs(l-lw);let y=prof(s);if(y<-1e8)return g;const soft=sstep(12,60,al);
  y+=(-.0009*Math.min(al,70)**2-.03*Math.max(0,al-70))+(ground(l,s)-ground(lw,s))*.55*sstep(25,110,al)
    +((noise3(l*.028+3,s*.02,8.2)-.5)*5.5+(noise3(l*.085,s*.085,3.7)-.5)*1.6)*soft+(noise3(l*.21,s*.21,9.1)-.5)*.35*sstep(3,12,al);
  y+=11*sstep(12,60,al)*(1-.45*sstep(90,260,al))*sstep(-72,-20,s)*sstep(S1+4,S1-46,s);
  // far from her way: spurs and gullies, and an end that rolls out unevenly into the meadow's land
  const off=sstep(22,60,al);y+=((noise3(l*.045+11,s*.014,5.1)-.5)*13+(noise3(l*.11,s*.045+3,2.4)-.5)*4.5)*off;
  const k=1.2,e=clamp(.5+(y-g)/(2*k),0,1),t0=tab[0][0],w=end(l,s,al);
  // beside her way the flank sinks in a long curve until the meadow's own slope hides it: no end stands in the air
  const full=g+(mix(g,y,e)+k*e*(1-e)-g)*Math.max(sstep(t0,t0+28,s),sstep(16,48,al));
  let h=mix(Math.min(g,ground(lw,s))-34,full,w);
  // towards the rim, and at the sides near it, it goes over into the land of world D
  // away from her way the plateau does not start at a line: a long, uneven slope with spurs climbs to it out of the meadow
  const far=sstep(36,150,al),sw=s+((noise3(l*.022+4,s*.008,1.9)-.5)*80+(noise3(l*.07,s*.025,6.1)-.5)*26)*far;
  if(s>-40||(far>0&&sw>-215)){const q=near(l,s),d=inD(l,s),k=Math.max(s>-40?sstep(16,1,q.w):0,sstep(24,44,al)*sstep(mix(-40,-200,far),mix(-14,130,far),sw)*(s>-40?1:sstep(-188,-140,s)));if(k>0)h=mix(h,COASTJ.land(d[0],d[1],q.u,Math.max(q.w,0))+TD[1],k);}
  return h;};
 return crestGeo.g={toL,o,dir,rt,world,ground,height,way_l,rise:(l,s)=>height(l,s)-ground(l,s),end:(l,s)=>end(l,s,Math.abs(l-way_l(s))),hold,p1,a1,S1,h,N,toD,near,rim:(l,s)=>s>-60?near(l,s).w:99};}
// her camera at picture x in the hill's coordinates, and its focal length
function crestCam(x){const G=crestGeo(),A=journeyFlight(crestI());
 if(x<=-G.h){const i=clamp(x+JT().cut[crestI()]-A.a,0,A.N),k=Math.min(Math.floor(i),A.N-1),w=camBetween(A.w,i);return{w:M.mul(G.toL,w),F:A.F};}
 if(x<G.h){const q=G.hold(x);return{w:crestW(q.a,q.p),F:exp(mix(Math.log(A.F),Math.log(COASTP.eye(COASTP.a).F),sstep(-G.h,G.h,x)))};}
 const B=journeyFlight((crestI()+1)),i=clamp(x+JT().cut[crestI()]-B.a,0,B.N),k=Math.min(Math.floor(i),B.N-1),w=camBetween(B.w,i);
 return{w:M.mul(G.toD,w),F:COASTP.eye(COASTP.a+i).F};}
const GL_CRH=`#version 300 es
precision highp float;precision highp sampler3D;uniform mat4 uVP;uniform vec3 uEye,uSun;uniform sampler3D uNoi;uniform float uT,uNew,uCalm,uMore,uOcc,uJoin,uEnd,uWave;uniform sampler2D uEnv;uniform vec2 uPx;
float nz(vec2 p,float s){return textureLod(uNoi,vec3(p*s,.31),0.).r;}
// colours as they are seen: meadow with flowers below, greener wind-combed grass higher up
vec3 land(vec3 P){vec2 g=P.xz,q=vec2(P.x,P.z-P.y*1.1);float d=-g.y,u=smoothstep(-6.,24.,d+(nz(g,.031)-.5)*26.),a=nz(g,.017),b=nz(g+19.,.071),wave=smoothstep(.36,.66,nz(vec2(g.x*.45+g.y*.2,g.y*1.3),.058));
 vec3 lo=mix(vec3(118.,124.,52.),vec3(183.,160.,92.),smoothstep(.34,.66,a)),hi=mix(vec3(50.,92.,26.),vec3(124.,152.,44.),smoothstep(.32,.68,a)),old=mix(lo,hi,u)*mix(.80,1.20,smoothstep(.3,.7,b))*mix(vec3(.84,.90,.90),vec3(1.34,1.27,1.04),wave);
 // the meadow's own colours at the foot, fresher green higher up, sunlit; broad strips of light and shade up the slope
 float nr=mix(.25,1.,smoothstep(10.,48.,distance(P,uEye)));a=mix(.5,a,nr);
 vec3 lo2=mix(vec3(142.,132.,66.),vec3(190.,168.,104.),smoothstep(.34,.66,a)),hi2=mix(vec3(92.,138.,30.),vec3(182.,204.,58.),smoothstep(.32,.68,a));float u2=smoothstep(-84.,2.,d+(nz(g,.031)-.5)*40.),strip=smoothstep(.34,.66,nz(vec2(q.x*1.1+q.y*.9+22.*nz(q,.009),q.y*.55-q.x*.2),.026));
 // close to the eye the broad patches rush by too fast to be seen as patches: there they are nearly even
 strip=mix(.55,strip,nr);b=mix(.5,b,nr);
 vec3 nu=mix(lo2,hi2,u2)*mix(.90,1.10,smoothstep(.3,.7,b))*mix(vec3(.91,.94,.95),vec3(1.08,1.06,1.),strip)*mix(.80,1.14,smoothstep(-4.,34.,d));
 // waves of wind run through the grass: long bands, dark where it stands, pale where it lies over
 {float gw=smoothstep(.43,.57,nz(vec2(g.x*.34+g.y*.14,g.y+uT*6.),.037));// only far off: close by they would rush past and make the whole picture brighten and dim
  nu*=mix(vec3(1.),mix(vec3(.72,.80,.86),vec3(1.34,1.27,1.03),gw),u2*uWave*smoothstep(28.,80.,distance(P,uEye)));}
 return mix(old,nu,uNew)/255.;}
// shadows of the clouds wander over the land: soft edges, bluish inside
vec3 cloudy(vec3 p){vec2 g=vec2(p.x+uT*2.6,p.z*.8-uT*1.7);float a=nz(g,.0050)*.86+nz(g+31.,.017)*.14;return mix(vec3(.80,.86,.92),vec3(1.05,1.04,1.01),smoothstep(.28,.74,a));}
vec3 air(vec3 c,vec3 p){float d=distance(p,uEye);vec3 o=mix(c,vec3(.69,.80,.88),.55*(1.-exp(-max(0.,d-22.)*.006))),n=mix(c,vec3(.83,.68,.65),.62*(1.-exp(-max(0.,d-55.)*.0055)));return mix(o,n,uNew);}
`;
// a brow: beyond uBrow.x metres ahead the ground rolls away (nothing moves where the uniform is not set, as here; 67b_veil_brow.js sets it)
const G_BROW=`uniform vec3 uBrow;vec4 brow(vec3 p){float e=max(0.,uEye.z-p.z-uBrow.x+uBrow.z*(p.x*p.x*.012+.10*p.x+min(.35*uBrow.x,2.2)*(sin(p.x*.23+uBrow.x*.01)+.55*sin(p.x*.61+2.)+.3*sin(p.x*1.7+.7))));p.y-=uBrow.y*e*e;return uVP*vec4(p,1.);}`;
const VS_CRG=GL_CRH+G_BROW+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aR;out vec3 vP,vN;out vec3 vR;void main(){vR=aR;vP=aP;vN=aN;gl_Position=brow(aP);}`;
const FS_CRG=GL_CRH.slice(GL_CRH.indexOf('\n')+1).replace('uniform mat4 uVP;','').replace(/textureLod\(uNoi,vec3\(p\*s,\.31\),0\.\)/,'texture(uNoi,vec3(p*s,.31))')+`in vec3 vP,vN,vR;out vec4 o;
void main(){if(vR.z<.25*(nz(vP.xz,.9)-.4))discard;{vec4 e=texture(uEnv,gl_FragCoord.xy*uPx);if((uOcc>.5?e.z<.985/gl_FragCoord.w:e.w>1.5&&e.z<1./gl_FragCoord.w))discard;}vec3 n=normalize(vN);vec2 g=vP.xz;float ds=distance(vP,uEye),s=texture(uNoi,vec3(g.x*.55,g.y*.075,.6)).g,f=texture(uNoi,vec3(g*.21,.13)).g;
 vec3 c=land(vP)*(.62+.34*max(0.,dot(n,uSun))+.16*uNew)*mix(mix(.66,.84,uNew),mix(1.30,1.16,uNew),smoothstep(.2,.75,s*.6+f*.4));
 float u=smoothstep(-4.,22.,-g.y),fl=texture(uNoi,vec3(g*.047,.83)).r,dot_=smoothstep(.52,.72,texture(uNoi,vec3(g*.37,.47)).g)*smoothstep(.42,.60,fl)*smoothstep(10.,40.,ds);
 c=mix(c,mix(vec3(.88,.66,.70),vec3(.93,.90,.78),step(.5,f)),dot_*(1.-.45*u)*(1.-.5*uNew));
 // from afar the flowers melt into patches of pink, white and yellow
 vec2 sq=vec2(vP.x,vP.z-vP.y*1.1);float pk=smoothstep(.52,.66,nz(sq+53.,.024)),wh=smoothstep(.60,.74,nz(sq+91.,.043));float dst=smoothstep(12.,48.,ds);pk*=dst;wh*=dst;c=mix(c,vec3(.87,.66,.68),pk*uNew*mix(.60,.40,u));c=mix(c,vec3(.95,.86,.72),wh*uNew*mix(.45,.15,u));
 float low=1.-smoothstep(-92.,-34.,-g.y+(nz(g,.05)-.5)*30.);c=mix(c,mix(vec3(.60,.56,.31),vec3(.76,.62,.52),smoothstep(.4,.65,nz(g+7.,.09)))*mix(.82,1.18,f),.6*low*mix(.45,1.,dst));
 // close by: a turf of many small blades with shade between them, clover and moss
 {float k=smoothstep(34.,9.,ds);if(k>0.){float a=texture(uNoi,vec3(g*vec2(1.7,1.1),.21)).g,b=texture(uNoi,vec3(g*vec2(5.3,3.1)+a*.35,.67)).g,q=texture(uNoi,vec3(g*13.7,.37)).r,h=a*.40+b*.38+q*.22;vec3 t=c*mix(vec3(.42,.52,.42),vec3(1.26,1.23,1.04),smoothstep(.33,.66,h));t=mix(t,vec3(.20,.42,.13)*mix(.7,1.4,q),smoothstep(.56,.66,texture(uNoi,vec3(g*.31,.91)).g)*.55);c=mix(c,t,k*.9);}}
 c*=cloudy(vP);
 float fa=smoothstep(45.,110.,ds)*(1.-uJoin);if(fa>0.){float p=nz(g+31.,.021),q=nz(g*vec2(1.,1.4)+9.,.052),r=nz(g+71.,.13);vec3 m=mix(vec3(.40,.43,.17),vec3(.66,.58,.33),smoothstep(.34,.66,p));m=mix(m,vec3(.86,.60,.64),smoothstep(.44,.60,q));m=mix(m,vec3(.22,.30,.10),smoothstep(.58,.72,nz(g*vec2(1.3,.8)+47.,.033))*.8);m=mix(m,vec3(.90,.80,.72),smoothstep(.62,.76,r)*.7);m*=mix(.78,1.16,smoothstep(.3,.7,nz(g+13.,.09)));
  m*=clamp(.55+.75*dot(n,uSun)+.55*n.x,.55,1.3);c=mix(c,m,fa);}
 float a=max(smoothstep(.5,4.,vR.x+(nz(g,.11)-.5)*1.4),uJoin);if(uEnd>0.)a*=smoothstep(52.,40.,abs(vP.x)+(nz(g,.2)-.5)*9.);if(uOcc>.5&&vR.y>.04){vec2 q=gl_FragCoord.xy*uPx,e=uPx*max(4.,9./(uPx.y*1080.));if(max(max(texture(uEnv,q).z,texture(uEnv,q+vec2(0.,e.y)).z),max(texture(uEnv,q+vec2(e.x,0.)).z,texture(uEnv,q-vec2(e.x,0.)).z))>2e4)a=1.;}if(a<=0.)discard;o=vec4(air(min(c,vec3(1.)),vP)*a,a);}`;
// a tuft: aP blade in its own space (aP.y 0..1 along the blade), iP foot and size, iQ turn, random, lean, kind (1 = long grass on the ridge)
const VS_CRB=GL_CRH+G_BROW+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aB;layout(location=2)in vec4 iP;layout(location=3)in vec4 iQ;out vec3 vC;
void main(){float c=cos(iQ.x),s=sin(iQ.x),t=aB.x;vec3 q=vec3(c*aP.x-s*aP.z,aP.y,s*aP.x+c*aP.z)*iP.w;float dist=distance(iP.xyz,uEye);
 float wv=nz(iP.xz+vec2(uT*5.,uT*2.),.043),comb=(wv-.35)*1.5+iQ.z;q.xz+=vec2(comb*.75,comb*.35)*t*t*iP.w;q.y*=1.-.22*abs(comb)*t;
 // far off the blades are made wider, so that they do not break into dots
 q.xz+=vec2(c,s)*aB.z*max(0.,dist*.0011-.008)*(1.-t*.7);
 if(iQ.w>.95){vec3 r0=iP.xyz+vec3(0.,q.y,0.);q.xz*=mix(.25,1.,smoothstep(.3,3.,distance(r0,uEye)));}
 vec3 p=iP.xyz+q,v=normalize(p-uEye);vec3 base=land(iP.xyz)*(.84+.34*iQ.y);float patch_=smoothstep(.55,.72,nz(iP.xz+31.,.047))*smoothstep(12.,34.,dist);base=mix(base,vec3(.82,.60,.58),patch_*.55*step(.4,aB.y)*smoothstep(.5,.9,t));vec3 col=base*mix(.60,1.38,smoothstep(0.,.9,t))*(.86+.28*aB.y);
 col=mix(col,col*vec3(1.30,1.20,.80),smoothstep(.55,1.,t)*step(.55,aB.y));
 float back=pow(max(0.,dot(v,uSun)),3.);col+=vec3(.55,.52,.16)*t*t*(back*.55+iQ.w*.24);col*=.94+.34*wv;
 if(uNew>0.){vec2 sq=vec2(iP.x,iP.z-iP.y*1.1);float big=smoothstep(.36,.64,nz(sq*vec2(1.,2.4)+vec2(uT*13.,uT*30.),.013)),pk=smoothstep(.50,.64,nz(vec2(iP.x,iP.z-iP.y*1.1)+53.,.024));
  vec3 n=base*mix(.66,1.30,smoothstep(0.,.9,t))*(.93+.14*aB.y);float rl=nz(sq*vec2(1.,.7)+17.,.0085)-nz(sq*vec2(1.,.7)+vec2(24.,11.),.0085),nr=mix(.22,1.,smoothstep(10.,48.,dist));big=mix(.55,big,nr);rl*=nr;n*=mix(vec3(.70,.80,.82),vec3(1.24,1.20,.98),big)*clamp(1.+1.5*rl,.68,1.32)*mix(.82,1.14,smoothstep(-4.,34.,-iP.z));
  n+=vec3(.52,.62,.12)*t*t*(.22+back*.45+iQ.w*.20)*(.45+.75*big);n=mix(n,vec3(.95,.60,.68),pk*smoothstep(12.,48.,dist)*step(.35,aB.y)*smoothstep(.30,.85,t));
  col=mix(col,min(n,vec3(.95)),uNew);col=mix(col,mix(vec3(.62,.54,.30),vec3(.86,.70,.62),step(.6,aB.y))*mix(.62,1.18,t),mix(.22,.5,smoothstep(12.,48.,dist))*(1.-smoothstep(-92.,-34.,-iP.z)));}
 if(iQ.w>.95){float big=smoothstep(.3,.7,nz(iP.xz*1.7+uT*9.,.05));col=mix(vec3(.17,.27,.05),mix(vec3(.55,.66,.16),vec3(.86,.78,.34),step(.62,aB.y)),smoothstep(0.,.95,t))*(.8+.4*iQ.y)*(.82+.36*big);col+=vec3(.30,.26,.08)*t*t*pow(max(0.,dot(v,uSun)),2.);}
 vC=air(col*cloudy(p),p);gl_Position=dist>1000.||iP.w<=0.?vec4(9.,9.,9.,1.):brow(p);}`;
const FS_CRB=`uniform float uOcc;uniform sampler2D uEnv;uniform vec2 uPx;in vec3 vC;out vec4 o;void main(){{vec4 e=texture(uEnv,gl_FragCoord.xy*uPx);if((uOcc>.5?e.z<.985/gl_FragCoord.w:e.w>1.5&&e.z<1./gl_FragCoord.w))discard;}o=vec4(min(vC,vec3(1.)),1.);}`;
// flowers: aP a head of five petals and its stalk; iP foot and height, iC colour and size of the head
const VS_CRF=GL_CRH+G_BROW+`layout(location=0)in vec3 aP;layout(location=1)in vec2 aB;layout(location=2)in vec4 iP;layout(location=3)in vec4 iC;out vec3 vC;
void main(){float wv=nz(iP.xz+vec2(uT*5.,uT*2.),.043)-.35,dist=distance(iP.xyz,uEye);vec3 top=iP.xyz+vec3(wv*.35*iP.w,iP.w,wv*.15*iP.w),p,col;
 if(aB.x>1.5&&aB.x<2.5){vec3 r=normalize(cross(top-uEye,vec3(0.,1.,0.)));p=mix(iP.xyz,top,aP.y)+r*aP.x*.008*(1.-uCalm*smoothstep(9.,18.,dist));col=land(iP.xyz)*mix(.6,1.,aP.y);}
 else{vec3 f=normalize(uEye-top+vec3(0.,dist*.7,0.)),r=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,r);float sz=iC.a*max(1.,dist*mix(.017,.0075,uCalm))*mix(.42,1.,smoothstep(1.5,9.,dist))*(aB.x>2.5?uCalm:1.)*uMore;p=top+(r*aP.x+u*aP.y)*sz-f*(aB.x>2.5?.004:0.);
  col=aB.x>.5&&aB.x<1.5?mix(vec3(.96,.74,.20),vec3(.82,.64,.22),uCalm):iC.rgb*(mix(.82,.62,uCalm)+.16*aB.y)*(aB.x>2.5?.86:1.);col*=1.+mix(.25,.05,uCalm)*pow(max(0.,dot(-f,uSun)),2.);col=mix(col,min(col,vec3(.82)),uCalm);}
 vC=air(col*mix(vec3(1.),cloudy(p),.8),p);gl_Position=dist>mix(120.,85.,uCalm)||iP.w<=0.?vec4(9.,9.,9.,1.):brow(p);}`;
// flowers close to her way, each a small plant: stem, leaves, a head of real petals. aP: parts of the head in sizes of the head, stem and leaves in heights of the plant; aB: part (0 stem, 1 leaf, 2 petal, 3 heart), place along it, shade
const VS_CRN=GL_CRH+G_BROW+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aB;layout(location=3)in vec4 iP;layout(location=4)in vec4 iQ;layout(location=5)in vec4 iC;uniform vec3 uHeart;out vec3 vC;
void main(){float c=cos(iQ.x),s=sin(iQ.x),wv=nz(iP.xz+vec2(uT*5.,uT*2.),.043)-.35,dist=distance(iP.xyz,uEye);mat3 R=mat3(c,0.,s,0.,1.,0.,-s,0.,c);vec3 lean=vec3(wv*.55+.16*sin(iQ.w*40.),0.,wv*.25+.16*cos(iQ.w*57.)),p,n,col;
 if(aB.x<1.5){float t=aP.y;p=iP.xyz+(R*vec3(aP.x,0.,aP.z)+vec3(0.,t,0.)+lean*t*t)*iP.w;n=R*aN;p.x+=(aB.x<.5?sign(aP.x)*max(0.,dist*.0007-.004):0.);col=mix(vec3(.13,.27,.07),vec3(.44,.62,.17),aB.x<.5?t:aB.y*.8+.15)*(.8+.4*iQ.w);}
 else{vec3 up=normalize(vec3(0.,1.,0.)+lean*1.3+uSun*.35),x=normalize(cross(up,vec3(.13,.2,1.))),z=cross(x,up);mat3 H=mat3(x,up,z);p=iP.xyz+vec3(0.,1.,0.)*iP.w+lean*iP.w+H*(R*aP)*iQ.y*max(1.,dist*.028);n=normalize(H*(R*aN));col=aB.x<2.5?iC.rgb*mix(.62,1.08,smoothstep(0.,.55,aB.y))*aB.z:uHeart*mix(1.15,.7,aB.y);}
 vec3 v=normalize(uEye-p);float nl=dot(n,uSun)*sign(dot(n,v)),th=aB.x<.5?0.:aB.x>2.5?0.:1.;col*=.56+.52*max(0.,nl)+.46*th*max(0.,-nl)+.30*th*pow(max(0.,-dot(v,uSun)),3.);
 vC=air(min(col,vec3(1.))*mix(vec3(1.),cloudy(p),.85),p);gl_Position=dist>46.*(.5+.5*iQ.z)||iP.w<=0.?vec4(9.,9.,9.,1.):brow(p);}`;
// butterflies over the flowers: aP a wing (out to the side, along the body); iP where it dances and its own phase, iC colour
const VS_CRM=GL_CRH+G_BROW+`layout(location=0)in vec2 aP;layout(location=1)in vec4 iP;layout(location=2)in vec4 iC;out vec3 vC;
void main(){float ph=iP.w,h=ph*40.+sin(uT*1.3+ph*9.)*1.2,a=.30+.85*sin(uT*38.+ph*70.);vec3 c=iP.xyz+vec3(sin(uT*1.7+ph*31.)*.55+sin(uT*4.3+ph*67.)*.18,sin(uT*5.1+ph*53.)*.14,cos(uT*1.4+ph*23.)*.55),f=vec3(cos(h),0.,sin(h)),r=vec3(-f.z,0.,f.x),
 p=c+(r*aP.x*cos(a)+vec3(0.,abs(aP.x)*sin(a),0.)+f*aP.y)*iC.a;vC=air(iC.rgb*mix(.55,1.,smoothstep(0.,.35,abs(aP.x)))*mix(vec3(1.),cloudy(p),.8),p);gl_Position=distance(p,uEye)>60.?vec4(9.,9.,9.,1.):brow(p);}`;
// kinds: petals, how wide, how much the cup closes, notch, petals in two rows, heart: size and colour, colours, height, size of the head
const CRN=[
 {n:8,w:.34,cup:.16,notch:.12,rows:1,hr:.20,heart:[.95,.72,.16],col:[[.93,.52,.70],[.98,.78,.86],[.97,.95,.93],[.80,.28,.54]],h:[.34,.62],z:[.085,.125],leaf:'fine'},      // cosmos
 {n:15,w:.13,cup:.05,notch:0,rows:1,hr:.27,heart:[.98,.76,.10],col:[[.98,.97,.94]],h:[.16,.36],z:[.055,.085],leaf:'low'},                                                  // daisy
 {n:4,w:.62,cup:.55,notch:0,rows:1,hr:.17,heart:[.10,.13,.07],col:[[.90,.12,.05],[.93,.19,.06],[.84,.08,.06]],h:[.28,.52],z:[.075,.115],leaf:'low'},                    // poppy
 {n:11,w:.17,cup:.38,notch:.30,rows:2,hr:.24,heart:[.34,.16,.58],col:[[.20,.34,.90],[.26,.42,.95],[.36,.30,.88]],h:[.26,.50],z:[.055,.080],leaf:'fine'},                 // cornflower
 {n:5,w:.50,cup:.45,notch:.06,rows:1,hr:.22,heart:[.93,.80,.14],col:[[.99,.84,.08],[1,.90,.22]],h:[.18,.40],z:[.045,.065],leaf:'low'}];                                      // buttercup
const crnMesh=k=>{const v=[],I=[],add=(p,n,b)=>{v.push(...p,...n,...b);return v.length/9-1;},quad=(a,b,c,d)=>I.push(a,b,c,b,d,c);
 // stem: two crossed strips
 for(const a of[0,PI/2]){const x=cos(a)*.011,z=sin(a)*.011,n=[-sin(a),.2,cos(a)];let q=null;for(let i=0;i<=3;i++){const t=i/3,m=[add([-x,t,-z],n,[0,t,1]),add([x,t,z],n,[0,t,1])];if(q)quad(q[0],q[1],m[0],m[1]);q=m;}}
 // leaves, bent, the fine ones in pairs up the stem
 const L=k.leaf==='fine'?[[.18,0,.26,.018],[.20,2.2,.24,.018],[.36,3.6,.22,.016],[.40,5.4,.22,.016],[.58,1.2,.17,.013],[.60,4.4,.17,.013]]:[[.02,.3,.42,.050],[.03,2.3,.38,.046],[.02,4.2,.44,.052],[.30,1.4,.20,.024],[.40,4.9,.18,.020]];
 for(const[y,a,l,w]of L){const d=[cos(a),0,sin(a)],x=[-sin(a),0,cos(a)];let q=null;for(let i=0;i<=3;i++){const t=i/3,e=w*Math.pow(sin(PI*(.12+.88*t)),.8)+.0004,c=[d[0]*l*t,y+l*(.75*t-.62*t*t),d[2]*l*t],n=V.norm([-d[0]*.4,1,-d[2]*.4]),m=[add(V.mad(c,x,-e),n,[1,t,1]),add(V.mad(c,x,e),n,[1,t,1])];if(q)quad(q[0],q[1],m[0],m[1]);q=m;}}
 for(let r=0;r<k.rows;r++)for(let i=0;i<k.n;i++){const a=(i+r*.5)/k.n*TAU+.12*sin(i*4.7),d=[cos(a),0,sin(a)],x=[-sin(a),0,cos(a)],l=(1-.28*r)*(1+.07*sin(i*7.3)),sh=.93+.10*sin(i*3.1+r*2),cup=k.cup*(1+r*.6);let q=null;for(let j=0;j<=3;j++){const t=j/3,e=k.w*l*[.34,.86,1,.62][j]*(k.w>.3?1:.9),y=cup*t*t*.9+.10*sin(t*PI)*(k.w>.3?.5:.25)-.10*(1-cup)*t*t,c=[d[0]*l*t,y,d[2]*l*t],nn=V.norm([-d[0]*(cup*1.6*t),1,-d[2]*(cup*1.6*t)]),nl=V.norm(V.mad(nn,x,-.22)),nr=V.norm(V.mad(nn,x,.22)),fold=k.w*.22,m=[add(V.add(V.mad(c,x,-e),[0,fold*(k.cup>.4?1.4:.35),0]),nl,[2,t,sh*.95]),add(V.add(c,[d[0]*-k.notch*(j===3),0,d[2]*-k.notch*(j===3)]),nn,[2,t,sh]),add(V.add(V.mad(c,x,e),[0,fold*(k.cup>.4?1.4:.35),0]),nr,[2,t,sh*.95])];if(q){quad(q[0],q[1],m[0],m[1]);quad(q[1],q[2],m[1],m[2]);}q=m;}}
 // heart: a small dome
 {const c=add([0,k.hr*.62,0],[0,1,0],[3,0,1]),m=8;let p=[];for(let i=0;i<m;i++){const a=i/m*TAU;p.push([add([cos(a)*k.hr*.62,k.hr*.46,sin(a)*k.hr*.62],[cos(a)*.6,.8,sin(a)*.6],[3,.5,1]),add([cos(a)*k.hr,.02,sin(a)*k.hr],[cos(a),.25,sin(a)],[3,1,1])]);}for(let i=0;i<m;i++){const a=p[i],b=p[(i+1)%m];I.push(c,a[0],b[0]);quad(a[0],b[0],a[1],b[1]);}}
 return{v,I};};
// the picture of the hill: the way of flight smears what is near; in the tall grass of the crest the last gaps are closed with more of it
const FS_CRP=`precision highp sampler3D;in vec2 uv;out vec4 o;uniform sampler2D uC;uniform sampler3D uNoi;uniform vec2 uVan;uniform float uRad,uFull,uT,uAllR;uniform vec3 uLight;
void main(){float near=max(smoothstep(.45,-.7,uv.y*2.-1.),uAllR);vec2 d=(uv-uVan)*uRad*near;float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
 vec4 s=vec4(0.);float l=length(d*vec2(textureSize(uC,0)));if(l<1.)s=texture(uC,uv);else{int n=int(clamp(l*.55,6.,28.));for(int i=0;i<n;i++)s+=texture(uC,uv+d*((float(i)+j)/float(n)-.5));s/=float(n);}
 if(uFull>0.){vec2 q=(uv-uVan)*vec2(1.78,1.);float an=atan(q.y,q.x),r=length(q),a=texture(uNoi,vec3(an*2.1,r*.5-uT*1.7,.31)).r,b=texture(uNoi,vec3(an*6.3,r*.9-uT*3.1,.73)).g;
  vec3 c=mix(vec3(.20,.29,.07),vec3(.66,.70,.24),smoothstep(.30,.74,a*.6+b*.4+(uv.y-.5)*.35));s+=(1.-s.a)*uFull*vec4(c,1.);} s.rgb*=uLight;o=s;}`;
// the plants by the thousand, kept in blocks of ground, so that only the blocks the camera can see are drawn (the picture is the same, the far veil of the meadow takes half the time)
function crestBlocks(t,sizes,inst,isz,cell=18){const st=isz.reduce((a,b)=>a+b,0),B=new Map();for(let i=0;i<inst.length;i+=st){const k=Math.floor(inst[i]/cell)+','+Math.floor(inst[i+2]/cell);let b=B.get(k);if(!b)B.set(k,b=[]);for(let j=0;j<st;j++)b.push(inst[i+j]);}
 const L=[...B.values()].map(a=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(let i=0;i<a.length;i+=st)for(let j=0;j<3;j++){lo[j]=Math.min(lo[j],a[i+j]);hi[j]=Math.max(hi[j],a[i+j]);}const c=lo.map((v,j)=>(v+hi[j])/2);
   return{c,R:Math.hypot(...hi.map((v,j)=>v-c[j]))+7,m:new Mesh(t.v,sizes,t.I,a,isz)};});
 return{draw(vis){for(const b of L)if(vis(b.c,b.R))b.m.draw();}};}
VEILS.crest={
 init(){if(this.ready)return;this.ready=true;const G=crestGeo(),R=rng(9187);this.pg=new Prog('crg',FS_CRG,VS_CRG);this.pb=new Prog('crb',FS_CRB,VS_CRB);this.pf=new Prog('crf',FS_CRB,VS_CRF);this.pp=new Prog('crp',FS_CRP);
  const way_l0=G.way_l,S1=G.S1,foot=(l,s)=>G.height(l,s),grown=(l,s)=>sstep(.25,2.6,G.rise(l,s))*(s>-60?sstep(.05,.5,G.rim(l,s)):1);
  // ground: finer near her way
  {const ls=[],ss=[];for(let i=-96;i<=96;i++){const t=i/96;ls.push(Math.sign(t)*(Math.abs(t)*60+Math.pow(Math.abs(t),3)*640));}for(let s=-190;s<S1+64;s+=s<-120?5:s<-60?2.5:s<-25?1.4:.8)ss.push(s);
   const v=[],ix=[],nl=ls.length;for(const s of ss)for(const l of ls){const e=.6,y=foot(l,s),n=V.norm([-(foot(l+e,s)-foot(l-e,s))/(2*e),1,(foot(l,s+e)-foot(l,s-e))/(2*e)]);v.push(l,y,-s,...n,y-G.ground(l,s),G.end(l,s),G.rim(l,s));}
   for(let j=0;j<ss.length-1;j++)for(let i=0;i<nl-1;i++){const a=j*nl+i;ix.push(a,a+1,a+nl,a+1,a+nl+1,a+nl);}this.gnd=new Mesh(v,[3,3,3],ix);}
  const tuft=(n,seed,spread,wide=1)=>{const r=rng(seed),v=[],I=[],seg=3;for(let b=0;b<n;b++){const a=r()*TAU,q=spread*Math.sqrt(r()),x=cos(a)*q,z=sin(a)*q,dr=a+(r()-.5)*2,lean=.15+.55*r(),h=.55+.45*r(),w=(.016+.016*r())*wide,id=r(),o=v.length/6;
    for(let j=0;j<=seg;j++){const t=j/seg,k=lean*t*t*h,y=h*(t-.22*lean*t*t),u=w*(1-t*t*.95);for(const s of j<seg?[-1,1]:[0])v.push(x+cos(dr)*k-sin(dr)*u*s,y,z+sin(dr)*k+cos(dr)*u*s,t,id,s);if(j<seg){const i=o+j*2;if(j<seg-1)I.push(i,i+1,i+2,i+1,i+3,i+2);else I.push(i,i+1,i+2);}}}return{v,I};};
  const tg=tuft(9,5,.34),tr=tuft(13,31,.42),rimG=tuft(12,77,.30,.8),inst=[],edge=[],far=[];
  // tufts: dense along her way, larger and thinner further off; only where the hill rises above the meadow
  const sow=(out,l0,l1,s0,s1,per,size,kind,rim=0)=>{const n=Math.round((l1-l0)*(s1-s0)*per);for(let i=0;i<n;i++){const l=mix(l0,l1,R()),s=mix(s0,s1,R()),k=grown(l,s),z=size*(.6+.8*R()*R())*(.55+.9*noise3(l*.16,s*.16,5.5))*k;if(k<.05)continue;out.push(l,foot(l,s)-.04,-s,z,R()*TAU,R(),(R()-.5)*.35,rim);}};
  sow(inst,-13,13,-125,S1+3,4.6,.5,0);sow(inst,-13,13,-20,S1+12,3.4,.5,0);sow(inst,-42,-13,-12,S1+36,2.6,.65,0);sow(inst,13,42,-40,S1+2,2.6,.65,0);
  // along the rim the grass is thicker and hangs over
  {const n=5200;for(let i=0;i<n;i++){const l=mix(-46,44,R()),s=mix(-50,S1+44,R()),q=G.rim(l,s);if(q<.03||q>1.9)continue;edge.push(l,foot(l,s)-.05,-s,.42*(.6+.8*R()),R()*TAU,R(),(R()-.5)*.5,.35);}}sow(inst,-45,-13,-130,S1+3,2.4,.8,0);sow(inst,13,45,-130,S1+3,2.4,.8,0);sow(inst,-110,-45,-140,-12,.14,1.6,0);sow(inst,45,110,-140,-12,.14,1.6,0);
  sow(far,-340,-110,-120,-12,.02,3.4,0);sow(far,110,340,-120,-12,.02,3.4,0);
  sow(far,-110,-42,-150,-30,.11,2.3,0);sow(far,42,110,-150,-30,.11,2.3,0);sow(far,-260,-110,-160,-30,.035,3.4,0);sow(far,110,260,-160,-30,.035,3.4,0);
  const M4=(t,a)=>crestBlocks(t,[3,3],a,[4,4]);this.tufts=M4(tg,inst);this.edge=M4(rimG,edge);this.far=M4(tg,far);
  // flowers: drifts of pink, white and yellow
  {const v=[],I=[],add=(x,y,k,q)=>{v.push(x,y,0,k,q);return v.length/5-1;};for(let p=0;p<5;p++){const a=p/5*TAU,c=add(0,0,0,0),l=add(cos(a-.62)*.72,sin(a-.62)*.72,0,.6),t=add(cos(a)*1.05,sin(a)*1.05,0,1),r=add(cos(a+.62)*.72,sin(a+.62)*.72,0,.6);I.push(c,l,t,c,t,r);}
   const c=add(0,0,1,0);for(let i=0;i<6;i++){const a=i/6*TAU,b=(i+1)/6*TAU;I.push(c,add(cos(a)*.3,sin(a)*.3,1,0),add(cos(b)*.3,sin(b)*.3,1,0));}
   const st=[add(-1,0,2,0),add(1,0,2,0),add(-1,1,2,0),add(1,1,2,0)];I.push(st[0],st[1],st[2],st[1],st[3],st[2]);
   const COL=[[.93,.66,.73],[.97,.80,.83],[.98,.96,.90],[.97,.80,.22],[.86,.48,.62]],fl=[],drift=(l0,l1,s0,s1,n,sz)=>{for(let i=0;i<n;i++){const cl=mix(l0,l1,R()),cs=mix(s0,s1,R()),up=sstep(-45,S1,cs);if(R()<up*.55)continue;
     const k=R(),col=k<.42?0:k<.62?1:k<.80?2:k<.93?3:4,m=3+floor(R()*R()*14),sp=.25+1.1*R();for(let q=0;q<m;q++){const l=cl+(R()-.5)*sp*2,s=cs+(R()-.5)*sp*2,h=.22+.34*R(),z=sz*(.65+.7*R()),g=grown(l,s);if(g<.05)continue;fl.push(l,foot(l,s)-.02,-s,h*g,...COL[R()<.15?floor(R()*5):col],z);}}};
   drift(-13,13,-125,S1,3400,.055);for(let i=0;i<7000;i++){const l=(R()-.5)*76,s=mix(-46,S1+40,R()),g=grown(l,s);if(g<.05||noise3(l*.13,s*.13,2.2)<.42)continue;fl.push(l,foot(l,s)-.02,-s,(.24+.30*R())*g,...COL[R()<.45?0:R()<.6?1:R()<.85?2:3],.05+.04*R());}drift(-60,60,-140,S1,4200,.08);drift(-150,150,-150,S1,2200,.12);
   // blossom in wide drifts up the long flanks of the hill
   drift(-300,-60,-170,90,900,.2);drift(60,300,-170,90,900,.2);
   // great drifts of one colour each, long along her way
   {const q=rng(618),HUE=[[.99,.82,.14],[.99,.97,.90],[.96,.60,.74],[.66,.46,.86],[.93,.20,.12]];for(let i=0;i<34;i++){const cs=mix(-84,S1+24,(i+q())/34),cl=way_l0(cs)+(i%2?1:-1)*(2.5+13*q()*q()),col=HUE[i%5],ra=1.6+2.4*q(),rs=4+6*q();
     for(let n=0;n<190;n++){const a=q()*TAU,d=Math.sqrt(q()),l=cl+cos(a)*d*ra,t=cs+sin(a)*d*rs+cos(a)*d*ra*.8,g=grown(l,t);if(g<.3)continue;fl.push(l,foot(l,t)-.02,-t,(.26+.26*q())*g,...col,.065+.035*q());}}}
   // and at its near end the white of the hills behind her, thinning out on the way to the rim
   {const q=rng(905);for(let i=0;i<60;i++){const cs=mix(-92,-20,q()*q()),cl=way_l0(cs)+(i%2?1:-1)*(1.5+14*q()*q()),ra=1.2+2*q(),rs=3+5*q();for(let n=0;n<110;n++){const a=q()*TAU,d=Math.sqrt(q()),l=cl+cos(a)*d*ra,t=cs+sin(a)*d*rs,g=grown(l,t);if(g<.3)continue;fl.push(l,foot(l,t)-.02,-t,(.24+.24*q())*g,.98,.96,.90,.06+.03*q());}}}
   this.flw=crestBlocks({v,I},[3,2],fl,[4,4]);}
  // butterflies
  {const q=rng(233),HUE=[[.99,.55,.08],[.99,.88,.20],[.97,.96,.92],[.36,.60,.98]],o=[];for(let i=0;i<130;i++){const s=mix(-90,S1+16,(i+q())/130),l=way_l0(s)+(q()<.5?1:-1)*(1+5*q()*q());if(grown(l,s)<.3)continue;o.push(l,foot(l,s)+.7+1.1*q(),-s,q(),...HUE[floor(q()*4)],.075+.035*q());}
   const w=[0,.25, .95,.75, 1,.25, .55,-.05, .75,-.60, .30,-.62, 0,-.25],v=[],I=[];for(const k of[-1,1]){const b=v.length/2;for(let i=0;i<w.length;i+=2)v.push(k*w[i],w[i+1]);for(let i=1;i<w.length/2-1;i++)I.push(b,b+i,b+i+1);}
   this.pm=new Prog('crm',FS_CRB,VS_CRM);this.bf=new Mesh(v,[2],I,o,[4,4]);}
  // the plants with form: each kind in its own drifts, thickest beside her way
  {const r=rng(4471);this.pn=new Prog('crn',FS_CRB,VS_CRN);this.near=CRN.map((k,j)=>{const m=crnMesh(k),o=[],N=[1100,1700,800,800,1000][j];for(let i=0;i<N*3&&o.length<N*12;i++){const s=mix(-96,S1+30,r()),l=way_l0(s)+(r()+r()-1)*(8+5*r()),p=noise3(l*.16+j*17,s*.11,j*5.3+.5);if(p<.44||r()>sstep(.44,.58,p))continue;const g=grown(l,s);if(g<.3)continue;const c=k.col[floor(r()*k.col.length)],v=.92+.12*r();o.push(l,foot(l,s)-.02,-s,mix(k.h[0],k.h[1],r())*g,r()*TAU,mix(k.z[0],k.z[1],r()),r(),r(),c[0]*v,c[1]*v,c[2]*v,1);}return crestBlocks(m,[3,3,3],o,[4,4,4]);});}},
 draw(x,L){if(x<-L.inn||x>L.out)return null;this.init();const G=crestGeo(),rt=this.rt||=new RT(W,H,1,{ms:4,depth:true}),out=this.out||=new RT(W,H,1),c=crestCam(x),F=c.F,w=c.w;
  const eye=[w[12],w[13],w[14]],view=M.invRigid(w),vp=M.mul(M.persp(F,ASP,.08,2400),view),sun=V.norm([.22,.56,-.80]),C=x<-G.h;
  const U={uVP:vp,uEye:eye,uSun:sun,uNoi:cloudTile(),uT:x/30,uNew:1,uCalm:1,uMore:1,uOcc:C?1:0,uWave:1-sstep(-22,-10,x)*sstep(30,14,x),uJoin:sstep(-13,-G.h,x),uEnd:C||x<G.h?0:1,uEnv:C?Land.rt.tex[1]:POST.env.tex[1],uPx:[1/W,1/H]};
  rt.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
  const vis=frustum(vp);this.pg.use(U);this.gnd.draw();this.pb.use(U);this.tufts.draw(vis);this.edge.draw(vis);this.far.draw(vis);this.pf.use(U);this.flw.draw(vis);this.pn.use(U);this.near.forEach((m,j)=>{this.pn.set('uHeart',CRN[j].heart);m.draw(vis);});this.pm.use(U);this.bf.draw();rt.resolve();
  // her way of this picture, seen by this camera: the picture smears away from there
  const d=M.dir(view,V.sub(crestCam(x+.5).w.slice(12,15),crestCam(x-.5).w.slice(12,15))),z=Math.max(-d[2],.05),van=[clamp(.5+d[0]/z*F/ASP*.5,.15,.85),clamp(.5+d[1]/z*F*.5,.15,.85)],rad_=spline([[-90,.0],[-60,.012],[-34,.026],[-18,.036],[-6,.038],[6,.036],[16,.032],[26,.02],[40,.008]],clamp(x,-90,40))[0];
  out.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  fsq(this.pp,{uC:rt.tex[0],uNoi:cloudTile(),uVan:van,uRad:rad_,uAllR:sstep(-24,-G.h,x)*sstep(26,10,x),uT:x/30,uFull:0,uLight:V.mix([1,1,1],[.90,.92,.94],sstep(-G.h,30,x))});
  return{tex:out.tex,van,rad:0};},
 tint(){return null;}};
