// ---------- the cat jumps on (world T, scene pictures 7500-7860): it gallops up the path, leaps onto the bristles, walks to her and holds on ----------
// The seated cat of 28_cat.js cannot run. While the scene is T, TAKECAT puts in its place the same head, ears, eyes, whiskers and collar with the same fur
// on a body with joints of its own: a spine that bends, four legs, a tail. All places are worked out in the rider's own space (that of the broom's bones).
const TAKECAT=(()=>{
 const A=7500,B=7860,LEAP=7558,LAND=7574,BL=7705,HAND=7756;   // HAND: from here on the seated cat of the film; until then this one has taken on its very posture (film)
 // Nothing here may turn round in less than about eight pictures: at 30 a second anything quicker looks as if pictures were missing.
 const LT=f=>typeof lifeT!=='undefined'&&JOURNEY?lifeT(f,'T'):f/FPS;
 const g5=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10);};
 const gy=(x,z)=>TAKEOFF.ground(x,z);
 // ---- the run: one wide curve from the front left, past her, that ends heading straight at the brush, so it leaps without turning. d: metres run
 const P0=[-.95,-5.4],PA=[-2.52,.01],PB=[-1.13,1.09],P2=[-.60,.90];   // never turns more than 5 degrees a picture, 30 cm clear of the fence
 const bz=u=>{const e=1-u;return[0,1].map(i=>e*e*e*P0[i]+3*e*e*u*PA[i]+3*e*u*u*PB[i]+u*u*u*P2[i]);};
 const ARC=(()=>{const a=[0];let p=bz(0);for(let i=1;i<=200;i++){const q=bz(i/200);a.push(a[i-1]+Math.hypot(q[0]-p[0],q[1]-p[1]));p=q;}return a;})(),LEN=ARC[200];
 const pathAt=d=>{if(d<=0||d>=LEN){const u=d<=0?0:1,a=bz(u?.995:0),b=bz(u?1:.005),l=Math.hypot(b[0]-a[0],b[1]-a[1]),q=bz(u),x=(d-u*LEN)/l;return[q[0]+(b[0]-a[0])*x,q[1]+(b[1]-a[1])*x];}let i=1;while(ARC[i]<d)i++;return bz((i-1+(d-ARC[i-1])/(ARC[i]-ARC[i-1]))/200);};
 const dirAt=d=>{const a=pathAt(d-.05),b=pathAt(d+.05),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l];};
 const V0=4.5/30,TS=14,TE=54;   // metres a picture, slowing from 7514, standing from 7554
 const dist=f=>{const t=f-A;if(t<=TS)return max(-.6,LEN-V0*(TS+(TE-TS)/2)+V0*t);const q=min(t,TE)-TS,T=TE-TS;return LEN-V0*T/2+V0*(q-q*q/(2*T));};
 // the strides get shorter while it slows down. phi: strides run after d metres, back: the other way round
 const lam=d=>mix(1.24,.46,g5(LEN-3.2,LEN-.6,d)),PT=(()=>{const a=[0],D0=-3,H=.01;for(let d=D0;d<LEN+2;d+=H)a.push(a[a.length-1]+H/lam(d+H/2));return{a,D0,H};})(),phi=d=>{const x=clamp((d-PT.D0)/PT.H,0,PT.a.length-1.001),i=x|0;return mix(PT.a[i],PT.a[i+1],x-i);},
  back=p=>{let a=0,b=PT.a.length-1;while(b-a>1){const m=a+b>>1;if(PT.a[m]<=p)a=m;else b=m;}return PT.D0+PT.H*(a+clamp((p-PT.a[a])/(PT.a[b]-PT.a[a]||1),0,1));};
 const DUTY=.32,PH=[.56,.46,0,.10],PAW=[[-.042,.125],[.042,.125],[-.048,-.105],[.048,-.105]];   // stride, share on the ground, order (FL FR HL HR), paws from the middle [right, ahead]
 const onPath=(d,side,ahead)=>{const[x,z]=pathAt(d+ahead),[u,w]=dirAt(d+ahead),px=x-w*side,pz=z+u*side;return[px,gy(px,pz),pz];};
 const footfall=(i,n)=>onPath(back(n+PH[i]+DUTY/2),PAW[i][0],PAW[i][1]);
 const runPaw=(i,d)=>{const s=phi(d)-PH[i],n=floor(s),u=s-n;if(u<DUTY)return footfall(i,n);const k=(u-DUTY)/(1-DUTY),a=footfall(i,n),b=footfall(i,n+1),e=k*k*(3-2*k),p=V.mix(a,b,e);p[1]+=(i<2?.085:.07)*mix(.45,1,lam(d)/1.24)*sin(PI*min(1,k*1.08));return p;};
 let ST=null;const steps=()=>{if(ST)return ST;ST=[];for(let i=0;i<4;i++){let last=null;for(let f=A;f<=A+TE;f+=.25){const x=phi(dist(f))-PH[i],n=floor(x),u=x-n;if(u<DUTY&&n!==last){if(last!==null){const p=footfall(i,n);ST.push({f:Math.round(f),p,s:i<2?.8:1});}last=n;}}}
   for(const[x,z]of[[-.70,.90],[-.60,1.02]])ST.push({f:LEAP+1,p:[x,gy(x,z),z],s:1.5});return ST.sort((a,b)=>a.f-b.f);};
 // ---- a pose: hip H and shoulder S, up of the back, arch of the spine, head {o,X,Y,Z}, paws FL FR HL HR, hocks, tail (4 points of a curve), ears, lids, glance, fur
 const basis=(yaw,pit,roll)=>{const f=[sin(yaw)*cos(pit),sin(pit),-cos(yaw)*cos(pit)],r0=[cos(yaw),0,sin(yaw)],u0=V.cross(r0,f),u=V.add(V.mul(u0,cos(roll)),V.mul(r0,sin(roll)));return{f,u,r:V.cross(f,u)};};
 // o: c middle of the back, yaw (0 = ahead as she flies, + to her right), pit, roll, len, arch, head [yaw,pit,roll], paws (null = hanging under the body), hock [back,up] per hind leg, tail
 const make=o=>{const{f,u,r}=basis(o.yaw,o.pit||0,o.roll||0),c=o.c,L=(o.len??1)*.185,H=V.mad(c,f,-L/2),S=V.mad(V.mad(c,f,L/2),u,o.rise||0);
  const at=(p,a,b,d)=>V.mad(V.mad(V.mad(p,r,a),u,b),f,d),hd=o.head||[0,0,0],HB=basis(o.yaw+hd[0],hd[1],hd[2]),ho=o.ho||at(S,0,.046+(o.neck||0),.046+(o.reach||0));
  const paws=[0,1,2,3].map(i=>o.paws&&o.paws[i]||at(i<2?S:H,i%2?.040:-.040,-.135,i<2?.025:.0));
  const hk=o.hock||[.030,.058],hocks=[2,3].map(i=>V.add(paws[i],V.add(V.mul(f,-hk[0]),[0,hk[1],0])));
  const tb=at(H,0,.020,-.028),tl=o.tail?o.tail(tb,at,H):[tb,at(H,0,.05,-.14),at(H,0,.11,-.19),at(H,0,.19,-.17)];
  return{H,S,u,f,r,arch:o.arch||0,h:{o:ho,X:HB.r,Y:HB.u,Z:V.mul(HB.f,-1)},paws,hocks,tail:tl,eR:o.ears||0,eL:o.ears||0,bk:o.bk||0,gz:o.gz||[0,0],puff:o.puff||1,claw:o.claw||0};};
 // a pose given in another space (matrix m) brought into the rider's
 const into=(p,m)=>{const q=v=>M.pt(m,v),d=v=>M.dir(m,v);return{...p,H:q(p.H),S:q(p.S),u:d(p.u),f:d(p.f),r:d(p.r),h:{o:q(p.h.o),X:d(p.h.X),Y:d(p.h.Y),Z:d(p.h.Z)},paws:p.paws.map(q),hocks:p.hocks.map(q),tail:p.tail.map(q)};};
 const blend=(a,b,t)=>{if(t<=0)return a;if(t>=1)return b;const P=(x,y)=>V.mix(x,y,t),N=(x,y)=>V.norm(V.mix(x,y,t)),X=N(a.h.X,b.h.X),Z0=N(a.h.Z,b.h.Z),Z=V.norm(V.mad(Z0,X,-V.dot(X,Z0)));
  return{H:P(a.H,b.H),S:P(a.S,b.S),u:N(a.u,b.u),f:N(a.f,b.f),r:N(a.r,b.r),arch:mix(a.arch,b.arch,t),h:{o:P(a.h.o,b.h.o),X,Y:V.cross(Z,X),Z},paws:a.paws.map((v,i)=>P(v,b.paws[i])),hocks:a.hocks.map((v,i)=>P(v,b.hocks[i])),tail:a.tail.map((v,i)=>P(v,b.tail[i])),eR:mix(a.eR,b.eR,t),eL:mix(a.eL,b.eL,t),bk:mix(a.bk,b.bk,t),gz:[mix(a.gz[0],b.gz[0],t),mix(a.gz[1],b.gz[1],t)],puff:mix(a.puff,b.puff,t),claw:mix(a.claw,b.claw,t),slim:mix(a.slim||0,b.slim||0,t)};};
 // ---- on the ground (world)
 const G=[P2[0],0,P2[1]],YAW_UP=rad(68);   // where it gathers to jump, facing the brush
 const run=f=>{const d=dist(f),[x,z]=pathAt(d),[u,w]=dirAt(d),yaw=Math.atan2(u,-w),ph=phi(d),sp=clamp((dist(f+.5)-dist(f-.5))/V0,0,1);
  // gathered when the hind paws come under, stretched when the fore paws reach out
  const gather=cos(TAU*(ph-.02))*sp,y=gy(x,z)+.155+sp*(.028*sin(TAU*(ph-.28)));
  const paws=[0,1,2,3].map(i=>runPaw(i,d));
  return make({c:[x,y,z],yaw,pit:.13*sin(TAU*(ph+.22))*sp,len:1-.17*gather,arch:.052*max(0,gather)-.012,paws,head:[0,-.10-.06*sp,0],reach:.012*sp,neck:-.012*sp,ears:.55*sp,
   tail:(tb,at,H)=>[tb,at(H,.02*sin(TAU*ph),.035,-.15),at(H,.04*sin(TAU*ph-1.2),.06+.035*sin(TAU*(ph-.3)),-.25),at(H,.05*sin(TAU*ph-2.3),.10+.06*sin(TAU*(ph-.45)),-.31)]});};
 const stand=(f,crouch,wig)=>{const y=gy(G[0],G[2]),yaw=mix(Math.atan2(dirAt(LEN)[0],-dirAt(LEN)[1]),YAW_UP,g5(7540,7555,f)),b=basis(yaw,0,0),
   at=(s,a)=>{const x=G[0]+b.r[0]*s+b.f[0]*a,z=G[2]+b.r[2]*s+b.f[2]*a;return[x,gy(x,z),z];},wg=.022*sin((f-7547)*.80)*wig;
  const look=g5(7537,7550,f),paws=[at(-.042,.11),at(.042,.11),at(-.052,-.085),at(.052,-.085)],c=[G[0]+b.r[0]*wg*.5,y+.155-.062*crouch,G[2]+b.r[2]*wg*.5];
  const p=make({c,yaw:yaw+wg*2.2,pit:.10*look+.20*crouch*.6,len:1-.14*crouch,arch:.01+.035*crouch,rise:.012*look-.02*crouch,paws,hock:[.030+.04*crouch,.058-.03*crouch],
    head:[mix(0,.20,look),.55*look+.12*crouch,0],neck:.008*look-.022*crouch,ears:.0,gz:[0,.3*look],
    tail:(tb,at_,H)=>[tb,at_(H,0,.0,-.13),at_(H,.07*sin(f*.3)+wg*2,-.005,-.21),at_(H,.12*sin(f*.3-1),.03,-.25)]});
  for(const k of['H','S'])p[k]=V.mad(p[k],b.r,wg*(k==='H'?1.5:.1));return p;};
 // ---- on the broom (broom space: -z ahead, y up, the stick's top at y .012)
 // behind her: the brush from z .45 on; her skirt lies over the stick in front of it, and stands higher once the wind has turned
 const BR=.095,sitZ=.73,sitX=-.014,landZ=.785,LY=rad(28);
 const CALM=[[.3,.39],[.4,.33],[.45,.28],[.5,.25],[.55,.22],[.6,.15],[.66,BR],[1.2,BR]],FLOWN=[[.3,.31],[.4,.27],[.5,.235],[.55,.21],[.6,.155],[.66,BR],[1.2,BR]];
 // how far the stick points up of itself (27d): the cat stays upright on it
 const tiltAt=f=>typeof TAKEACT!=='undefined'&&TAKEACT.tilt?TAKEACT.tilt(f):0;
 const prof=(p,z)=>{let i=1;while(i<p.length-1&&p[i][0]<z)i++;return mix(p[i-1][1],p[i][1],clamp((z-p[i-1][0])/(p[i][0]-p[i-1][0]),0,1));};
 const surf=(z,f)=>mix(prof(CALM,z),prof(FLOWN,z),g5(7692,7708,f));
 const curl=(tb,z,sw=0)=>[tb,[sitX+.095,BR+.030,z+.085],[sitX+.175,BR+.005,z+.045],[sitX+.150+.035*sw,-.085+.012*abs(sw),z+.020+.02*sw]];
 // the brush is fuller before the wind has combed it
 const full=f=>.014*(1-g5(7604,7640,f));
 const sit=(f,o={})=>{const t=f/FPS,z=o.z??sitZ,x=sitX,br=.0025*sin(t*7)+full(f),q=full(f),tl=tiltAt(f);let h=o.head||[0,.06,0];h=[h[0],h[1]-.8*tl,h[2]];
  return make({c:[x,BR+.088+br,z],yaw:o.yaw||0,pit:(o.pit??.86)-.6*tl,len:.80,arch:.048,paws:o.paws||[[x-.026,BR-.014+q,z-.105],[x+.026,BR-.014+q,z-.105],[x-.046,BR-.012+q,z-.012],[x+.046,BR-.012+q,z-.012]],hock:[.052,.014],head:h,neck:.004,reach:-.030,ears:o.ears||0,gz:o.gz,bk:o.bk,puff:o.puff,
   tail:tb=>o.tail||curl(tb,z,sin(t*2.1))});};
 // crouched or walking on the brush or her skirt. s: paws spread
 const low=(f,z,o={})=>{const x=o.x||0,s=o.s??.03,y=surf(z,f),pw=(px,pz)=>[x+px,surf(pz,f),pz];
  return make({c:[x,y+(o.h??.115),z],yaw:o.yaw||0,pit:o.pit||0,roll:o.roll||0,len:o.len||1,arch:o.arch||0,head:o.head,neck:o.neck,ears:o.ears,gz:o.gz,bk:o.bk,puff:o.puff,claw:o.claw,hock:o.hock,
   paws:o.paws||[pw(-s,z-.11),pw(s,z-.11),pw(-s-.012,z+.085),pw(s+.012,z+.085)],tail:o.tail});};
 // the landing: the fore paws first, the hind legs swing in under it, one small give, then the tail comes round and it sits, looking on past her
 const land=f=>{const x=f-LAND,in_=g5(0,7,x),give=sin(PI*clamp(x/15,0,1))**2,yaw=LY*(1-g5(2,22,x)),z=landZ,c=cos(yaw),n=sin(yaw),
   pw=(a,b,up=0)=>{const px=a*c-b*n,pz=z+a*n+b*c;return[px,surf(pz,f)-.016+up,pz];};
  return low(f,z,{yaw,h:.096-.040*give,pit:-.26*(1-g5(0,9,x))+.06*give,arch:.030*give+.012*(1-in_),len:1.08-.16*in_-.04*give,
   paws:[pw(-.028,-.112),pw(.028,-.108),pw(-.044,.075+.060*(1-in_),.085*(1-in_)),pw(.044,.072+.055*(1-in_),.070*(1-in_))],
   ears:.30*(1-g5(1,14,x)),puff:1.12-.12*g5(3,16,x),head:[-yaw,.03,0],
   tail:(tb,at,H)=>{const d=g5(2,22,x);return[tb,at(H,.02*d,.05-.03*d,-.10),at(H,.05*d,.12-.09*d,-.16+.02*d),at(H,.11*d,.16-.16*d,-.17+.09*d)];}});};
 // the rings of wind: it looks up astonished, left and right, reaches for a petal, its hind part floats off
 const wonder=f=>{const t=f/FPS,w=g5(7604,7618,f),lr=1.0*g5(7605,7622,f)-1.85*g5(7625,7647,f)+1.35*g5(7651,7671,f)-.5*g5(7671,7690,f),reach=g5(7640,7653,f)*(1-g5(7655,7670,f)),lift=0;
  const fl=w*(.55+.45*sin(t*3.1)),z=sitZ,x=sitX,q=full(f),flick=[7602,7618,7633,7647,7662,7675].reduce((m,b)=>m+Math.exp(-(((f-b-5)/3.6)**2)),0);
  const s=sit(f,{head:[lr*(1-.5*reach)-.5*reach,.04+.18*w+.25*reach,.12*sin(t*2.3)*w],gz:[clamp(lr*.6,-.7,.7),.25*w],puff:1+.3*w,ears:-.12*w+.26*flick,
    paws:[[x-.026-.085*reach,BR-.014+q+.18*reach+.008*reach*sin(LT(f)*30*.45),z-.105-.02*reach],[x+.026,BR-.014+q,z-.105],[x-.046,BR-.012+q,z-.012],[x+.046,BR-.012+q,z-.012]],pit:.86-.55*lift,
    tail:null});
   {const cu=curl(s.tail[0],z,sin(t*2.1));s.tail=[cu[0],V.mix(cu[1],[x+.15,BR+.08,z+.17],fl),V.mix(cu[2],[x+.23+.03*sin(t*4),BR+.20,z+.15],fl),V.mix(cu[3],[x+.19+.07*sin(t*5),BR+.34,z+.10],fl)];}
  if(lift>0){s.H=V.add(s.H,[0,.14*lift,.075*lift]);s.paws[2]=V.add(s.paws[2],[-.02*lift,.02*lift,0]);}return s;};
 // ears flat, it ducks low on the brush behind her: the fore paws clasp the brush from both sides just behind her skirt, the claws in the straw. Nothing of it reaches in front of z = .60:
 // there her skirt begins, and over it hangs the pack
 const HX=.047,HOLD=[.060,.640],hug=x=>[[x-HX,HOLD[0],HOLD[1]],[x+HX,HOLD[0],HOLD[1]]];
 const press=f=>{const w=g5(7690,7700,f),sh=.0025*sin(f*.55)*w,x=sitX*.6+sh;
  return make({c:[x,.158+.002*sin(f*.4),.800],yaw:0,pit:-.05,arch:.030,len:.92,rise:-.004,ears:.80,claw:1,bk:.45*g5(7690,7698,f),puff:1.08,head:[0,.13-.5*tiltAt(f),0],neck:-.020,reach:-.012,hock:[.040,.030],
   paws:[...hug(x),[x-.060,.082,.885],[x+.060,.082,.885]],tail:(tb,at,H)=>[tb,at(H,.03,-.010,-.10),at(H,.07,-.045,-.17),at(H,.05+.02*sin(f*.35),-.050,-.25)]});};
 // the blast: stretched out behind over the straw, held by the fore claws only; then it pulls itself in and lies flat
 const blown=f=>{const T=LT(f)*30,fl=sin(T*.5),x=sitX*.6;
  return make({c:[x+.012*fl,.196+.012*sin(T*.42),.890],yaw:.06*fl,pit:-.10+.04*sin(T*.42+1),len:1.28,arch:-.012,head:[-.04*fl,.24,0],neck:-.012,reach:-.010,ears:.70,claw:1,puff:1.15,gz:[0,.3],
   paws:[...hug(x),[x-.055+.02*fl,.215+.03*sin(T*.5+.6),1.140],[x+.055+.02*fl,.215+.03*sin(T*.5+2),1.130]],hock:[-.045,.02],
   tail:(tb,at,H)=>[tb,at(H,.03*fl,.01,-.10),at(H,-.04*fl,.025,-.19),at(H,.06*sin(T*.5-2),.03,-.27)]});};
 const flat=f=>{const t=LT(f),w=sin(t*9),x=sitX*.6;
  return make({c:[x,.156+.003*w,.795],yaw:0,pit:-.02,arch:.012,len:.95,ears:.45,claw:1,puff:1.08,head:[0,.12+.04*sin(t*2),0],neck:-.016,reach:-.012,hock:[.040,.030],paws:[...hug(x),[x-.060,.082,.885],[x+.060,.082,.885]],
   tail:(tb,at,H)=>[tb,at(H,.02*w,.010,-.09),at(H,.04*sin(t*9-1.5),.02,-.18),at(H,.06*sin(t*9-3),.03,-.25)]});};
 // ---- the seated cat of the film (28_cat.js) in the joints of this one: hip and shoulder on its middle line, its own head, paws and tail
 const filmPose=(cat,it,O,f)=>typeof CATR!=='undefined'&&CATR.on()?CATR.ride(cat,it,O,f):joints(cat.state(it,O,f)),joints=s=>{const{C,k}=s,at=(x,y,z)=>{const q=clamp((y*k-s.y0)/s.dy,0,C.length-1.001),l=q|0,w=q-l,a=C[l],b=C[l+1]||a;return[0,1,2].map(i=>mix(a[0][i],b[0][i],w)+a[3][i]*x*k+a[2][i]*z*k);},F=FIT,
   H=at(...F.H),S=at(...F.S),f_=V.norm(V.sub(S,H)),r=V.norm(V.mad(s.X,f_,-V.dot(s.X,f_))),T=F.tail.map((p,i)=>{const l=i/3,a=s.tl[i],w=l*l;return at(p[0]+w*(.150*a[0]+.022*sin(s.t*3.1-l*3.4)+.010*sin(s.t*8.3-l*6)),p[1]+w*(.018*sin(s.t*2.3-l*4)-.05*abs(a[0])),p[2]+w*.085*a[1]);}),
   cv=(a,b,c,d)=>[0,1,2].map(k=>(a*T[0][k]+b*T[1][k]+c*T[2][k]+d*T[3][k])/6);
  return{H,S,u:V.cross(r,f_),f:f_,r,arch:F.arch,h:{o:s.hp,X:s.H[0],Y:s.H[1],Z:s.H[2]},paws:F.paws.map(p=>at(...p)),hocks:F.hocks.map(p=>at(...p)),
   tail:[T[0],cv(-5,18,-9,2),cv(2,-9,18,-5),T[3]],
   eR:s.eR,eL:s.eL,bk:s.bk,gz:s.gz,puff:s.puff,claw:0,slim:1,knee:1};};
 const FIT={H:[0,-.180,.058],S:[0,-.050,.012],arch:.004,paws:[[-.019,-.250,-.030],[.019,-.250,-.030],[-.036,-.250,.010],[.036,-.250,.010]],hocks:[[-.036,-.215,.062],[.036,-.215,.062]],tail:[[0,-.190,.125],[-.006,-.113,.166],[-.053,-.042,.173],[-.100,.012,.200]]};   // tail: places on it at 0, 1/3, 2/3, 1
 // ---- the pose at scene picture f, for the rider item's broom matrix m and broom bone T
 const poseAt=(f,m,T,film)=>{const inv=M.invRigid(m),W=p=>into(p,inv),Bm=p=>into(p,T);
  if(f<LEAP){const r=W(run(f)),w=g5(7541,7556,f);if(w<=0)return r;const crouch=g5(7547,7557,f),wig=g5(7547,7551,f)*(1-g5(7553,7558,f));return blend(r,W(stand(f,crouch,wig)),w);}
  if(f<LAND){const u=(f-LEAP)/(LAND-LEAP),a={...W(stand(LEAP,1,0))},b=Bm(land(LAND)),ex=g5(0,.42,u),
    // the middle flies a parabola; the body stretches at the push and swings its hind legs in under it
    C0=V.mix(a.H,a.S,.5),C1=V.mix(b.H,b.S,.5),up=M.dir(inv,[0,1,0]),q=.30,ue=u<q?u*u/(2*q)/(1-q/2):(u-q/2)/(1-q/2),C_=V.mad(V.mix(C0,C1,ue),up,.27*4*ue*(1-ue));
   // the push takes some pictures: the body is already on its way while the hind paws are still on the ground
   {const o=V.sub(C_,C0),m=v=>V.add(v,o);a.H=m(a.H);a.S=m(a.S);a.h={...a.h,o:m(a.h.o)};a.tail=a.tail.map(m);}
   const yaw=mix(YAW_UP,LY,g5(.1,.9,u)),pit=mix(.66,-.34,g5(.05,.95,u)),str=sin(PI*clamp(u*1.15,0,1)),bb=basis(yaw,pit,0),d=v=>M.dir(inv,v);
   const local=(r_,u_,f_)=>V.add(C_,d(V.add(V.add(V.mul(bb.r,r_),V.mul(bb.u,u_)),V.mul(bb.f,f_))));const L=.185*(1+.08*str),front=g5(.30,.75,u);
   const air=make({c:[0,0,0],yaw:0,len:1});const p={...air,H:local(0,0,-L/2),S:local(0,0,L/2),f:d(bb.f),u:d(bb.u),r:d(bb.r),arch:-.02*str+.03*g5(.8,1,u),
    paws:[local(-.038,-.02-.09*front,L/2+.11),local(.038,-.04-.08*front,L/2+.095),local(-.030,-.085-.02*(1-str),-L/2-.05*str+.035),local(.030,-.092,-L/2-.045*str+.035)],eR:.35,eL:.35,bk:0,gz:[0,-.2*u],puff:1.15,claw:0};
   p.hocks=[2,3].map(i=>V.mad(V.mad(p.paws[i],p.f,.03),p.u,.045));const hb=basis(yaw*(1-g5(.55,1,u)),pit*.2-.08,0);p.h={o:local(0,.055,L/2+.05),X:d(hb.r),Y:d(hb.u),Z:d(V.mul(hb.f,-1))};
   const wh=.25*sin(u*5);p.tail=[local(0,.02,-L/2-.045),local(.06*wh,.05,-L/2-.14),local(.12*sin(u*9-1.4),.07-.12*g5(.5,1,u),-L/2-.22),local(.13*sin(u*9-2.8),.15-.2*g5(.5,1,u),-L/2-.27)];
   return blend(blend(a,p,ex),b,g5(.60,1,u));}
  if(f<7604){if(f>=LAND+28)return Bm(sit(f,{head:[.0,.04,0],tail:null}));const q=Bm(land(f));return f<LAND+7?q:blend(q,Bm(sit(f,{head:[.0,.04,0],tail:null})),g5(LAND+7,LAND+28,f));}
  if(f<7676)return Bm(wonder(f));
  if(f<BL){const u=g5(7676,7695,f),p=blend(Bm(wonder(f)),Bm(press(f)),u);if(u>0&&u<1){const h=M.dir(T,[0,.012*sin(PI*u),0]);   // a quick duck
     for(const k of['H','S'])p[k]=V.add(p[k],h);p.h.o=V.add(p.h.o,h);p.paws=p.paws.map((v,i)=>V.add(v,V.mul(h,.6+.5*sin(PI*clamp(u*2-i%2*.6-(i>1?.3:0),0,1)))));p.hocks=p.hocks.map(v=>V.add(v,h));p.tail=p.tail.map(v=>V.add(v,h));}return p;}
  const b=blend(Bm(press(f)),Bm(blown(f)),g5(BL-.5,BL+5.5,f));if(f<7713)return b;const c=blend(b,Bm(flat(f)),g5(7713,7729,f));return film&&f>7728?blend(c,film(),g5(7728,7751,f)):c;};
 // ---- the body: tubes along curves; the same rings and order in every pose, so the hairs stay where they grow
 const tube=(out,o,pts,rad_,N,S,side,sq=1)=>{ // pts(v), rad_(v), v 0..1
  let x=side;for(let j=0;j<N;j++){const v=j/(N-1),c=pts(v),t=V.norm(V.sub(pts(min(1,v+.02)),pts(max(0,v-.02))));let n=V.mad(x,t,-V.dot(x,t));if(V.len(n)<1e-3)n=V.cross(t,[0,1,0]);x=V.norm(n);const y=V.cross(t,x),r=rad_(v);
   for(let i=0;i<S;i++,o+=3){const a=i/S*TAU,ca=cos(a)*r,sa=sin(a)*r*sq;out[o]=c[0]+x[0]*ca+y[0]*sa;out[o+1]=c[1]+x[1]*ca+y[1]*sa;out[o+2]=c[2]+x[2]*ca+y[2]*sa;}}return o;};
 const bez=(p,v)=>{const e=1-v,a=e*e*e,b=3*e*e*v,c=3*e*v*v,d=v*v*v;return[0,1,2].map(i=>a*p[0][i]+b*p[1][i]+c*p[2][i]+d*p[3][i]);};
 const line=pts=>{const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+V.len(V.sub(pts[i],pts[i-1])));const t=L[L.length-1]||1;return v=>{const x=v*t;let i=1;while(i<L.length-1&&L[i]<x)i++;return V.mix(pts[i-1],pts[i],clamp((x-L[i-1])/(L[i]-L[i-1]||1),0,1));};};
 const ik=(a,c,l1,l2,pole)=>{let d=V.sub(c,a),L=V.len(d);const n=V.mul(d,1/(L||1));L=clamp(L,abs(l1-l2)+.004,l1+l2-.002);const x=(l1*l1-l2*l2+L*L)/(2*L),h=sqrt(max(0,l1*l1-x*x)),p=V.norm(V.mad(pole,n,-V.dot(pole,n)));return V.mad(V.mad(a,n,x),p,h);};
 const cap=(v,a,b)=>sqrt(max(0,min(1,v/a)*(2-min(1,v/a))))*sqrt(max(0,min(1,(1-v)/b)*(2-min(1,(1-v)/b))));
 const PARTS=[{N:26,S:16},{N:8,S:12},{N:26,S:12},{N:26,S:12},{N:28,S:12},{N:28,S:12},{N:26,S:9}];   // torso, neck, fore legs, hind legs, tail
 // p.knee: a hind knee bends ahead along the spine; the more of this, the more to the side of the belly (where the leg lies in line with the spine: sitting, or flying out behind)
 const skin=(p,out,o)=>{const{H,S,u,f,r}=p,mid=V.mad(V.mix(H,S,.5),u,p.arch*1.5);
  const spine=[V.mad(V.mad(H,f,-.048),u,-.006),V.mad(V.mix(H,mid,.6),u,.012),V.mad(V.mix(S,mid,.6),u,.006),V.mad(V.mad(S,f,mix(.040,.022,p.slim||0)),u,.006)];
  const sl=p.slim||0,R=v=>mix(mix(mix(.060,.054,sstep(.15,.50,v)),.066,sstep(.55,.82,v)),mix(.067,.036,sstep(.22,.86,v)),sl)*cap(v,.17,.15)*(1-.14*sstep(.82,1,v));
  o=tube(out,o,v=>bez(spine,v),R,PARTS[0].N,PARTS[0].S,r,1.08);
  const n0=V.mad(V.mad(S,f,-.005),u,.012),n1=V.add(p.h.o,V.mul(p.h.Y,.012));o=tube(out,o,v=>V.mix(n0,n1,v),v=>mix(mix(.046,.026,sl),mix(.034,.016,sl),v)*cap(v,.12,.12),PARTS[1].N,PARTS[1].S,r);
  for(let i=0;i<4;i++){const g=i%2?1:-1,front=i<2,paw=p.paws[i],W=V.add(paw,[0,.015,0]),toe=V.add(V.mad(paw,f,.022),[0,.012,0]);
   const root=front?V.add(V.mad(V.mad(S,r,g*.030),f,-.006),V.mul(u,-.012)):V.add(V.mad(V.mad(H,r,g*.034),f,.006),V.mul(u,-.006));
   let chain;if(front){const e=ik(root,W,.092,.092,V.add(V.mul(f,-1),V.mul(r,g*.12))),w=V.len(V.sub(W,e))>.10?V.mad(e,V.norm(V.sub(W,e)),.092):W;chain=[V.mad(root,u,.022),root,V.mix(root,e,.6),e,V.mix(e,w,.5),w,V.add(paw,[0,.012,0]),toe];}
   else{const hk=p.hocks[i-2],e=ik(root,hk,.095,.092,V.add(V.mad(f,u,-(p.knee??.5+.5*(p.cl?p.cl.w:0))),V.mul(r,g*.25*(1-sl)))),h=V.len(V.sub(hk,e))>.10?V.mad(e,V.norm(V.sub(hk,e)),.092):hk;chain=[V.mad(root,u,.018),root,V.mix(root,e,.55),e,h,V.mix(h,paw,.5),V.add(paw,[0,.012,0]),toe];}
   // the joints are rounded: on the bare broken line the legs looked cut from boards
   const L0=line(chain),L=v=>{const w=min(.075,v,1-v),q=[0,0,0];for(const[k,g]of[[-1,.14],[-.5,.22],[0,.28],[.5,.22],[1,.14]]){const c=L0(v+k*w);for(let j=0;j<3;j++)q[j]+=g*c[j];}return q;},base=front?[.030,.037,.029,.0215,.0180,.0165,.0205,.0185]:[.034,.052,.042,.026,.018,.0160,.0205,.0185],ls=[0];for(let k=1;k<8;k++)ls.push(ls[k-1]+V.len(V.sub(chain[k],chain[k-1])));
   const rad2=v=>{const x=v*ls[7];let k=1;while(k<7&&ls[k]<x)k++;return mix(base[k-1],base[k],sstep(0,1,(x-ls[k-1])/(ls[k]-ls[k-1]||1)))*cap(v,.07,.11);};
   o=tube(out,o,L,rad2,PARTS[2+i].N,PARTS[2+i].S,r,front?1:1.05);}
  o=tube(out,o,v=>bez(p.tail,v),v=>mix(.0185,.0125,sstep(.1,.9,v))*cap(v,.03,.07),PARTS[6].N,PARTS[6].S,r);return o;};
 // head, ears, eyes, whiskers and collar of the cat as it is
 const head=(cat,p,out)=>{const R=cat.R,c4=cat.c,k=RCAT.k,{o,X,Y,Z}=p.h,E=[p.eL,p.eR];let j=0;
  for(const i of D.hv){let x=R[3*i],y=R[3*i+1],z=R[3*i+2];const part=cat.part[i];if(part===2){const g=sstep(.122,.150,y),e=x>0?1:0,side=e?1:-1,a=E[e]*g,px=side*.052;
     const dx=x-px,dy=y-.122,sl=p.slim||0,c=cos(a*.95*(1-sl)),w=sin(a*.95*(1-sl))*side,q=mix(1,mix(.74,1,sl),g),nx=px+(dx*c+dy*w)*q,ny=.122+(dy*c-dx*w)*q,b=a*mix(.22,1,sl),ey=ny-.122,dz=z-.010;x=nx;y=.122+ey*cos(b)-dz*sin(b);z=.010+dz*cos(b)+ey*sin(b);}x*=k;y*=k;z*=k;
   out[j++]=o[0]+X[0]*x+Y[0]*y+Z[0]*z;out[j++]=o[1]+X[1]*x+Y[1]*y+Z[1]*z;out[j++]=o[2]+X[2]*x+Y[2]*y+Z[2]*z;}return j;};
 let D=null;
 const build=cat=>{const n0=cat.n0,isHead=i=>i<n0&&(cat.part[i]>0&&cat.part[i]<6||cat.part[i]===8),map=new Int32Array(cat.n).fill(-1),hv=[];
  for(let i=0;i<n0;i++)if(isHead(i)){map[i]=hv.length;hv.push(i);}
  const I=[],src=cat.sh.idx;for(let t=0;t<src.length;t+=3){const a=map[src[t]],b=map[src[t+1]],c=map[src[t+2]];if(a>=0&&b>=0&&c>=0)I.push(a,b,c);}
  let n=hv.length;const C=[];for(const i of hv)C.push(cat.c[4*i],cat.c[4*i+1],cat.c[4*i+2],cat.c[4*i+3]);
  PARTS.forEach((q,m)=>{for(let j=0;j<q.N;j++){for(let i=0;i<q.S;i++)C.push(0,m===6?.95:m<2?.68:.52,0,m>=2&&m<6?.74:.80);if(j<q.N-1)for(let i=0;i<q.S;i++){const a=n+j*q.S+i,b=n+j*q.S+(i+1)%q.S;I.push(a,b,a+q.S,b,b+q.S,a+q.S);}}n+=q.N*q.S;});
  D={hv};const rest=make({c:[0,-.11,.09],yaw:0,head:[0,0,0]}),Rv=new Float32Array(3*n),j=head(cat,rest,Rv);
  let q=0;for(const i of hv){Rv[q++]=cat.R[3*i];Rv[q++]=cat.R[3*i+1];Rv[q++]=cat.R[3*i+2];}skin(rest,Rv,j);
  // the hairs stand in the cells of the skin at rest: as large as on the figure (which is drawn RCAT.k times its size), and turned askew, so that they never stand in rows along the straight body
  {const A=V.norm([.62,.41,.67]),B=V.norm(V.cross(A,[.3,1,-.2])),E=V.cross(A,B),z=1/RCAT.k;for(let i=q;i<3*n;i+=3){const v=[Rv[i]*z,Rv[i+1]*z,Rv[i+2]*z];Rv[i]=V.dot(v,A);Rv[i+1]=V.dot(v,B);Rv[i+2]=V.dot(v,E);}}
  D.sh=new Sheet(n,new Uint32Array(I),Rv,new Float32Array(C),.013);D.cat=cat;
  // hair length and shade of the skin in a buffer of their own: at a passage they go over to those of the figure
  D.C=new Float32Array(C);D.Cn=new Float32Array(C);D.cw=0;D.cb=vbuf(D.Cn,gl.DYNAMIC_DRAW);gl.bindVertexArray(D.sh.vd);gl.bindBuffer(gl.ARRAY_BUFFER,D.cb);gl.vertexAttribPointer(4,4,gl.FLOAT,false,16,0);gl.bindVertexArray(null);return D;};
 const coat=(cat,w)=>{if(w===D.cw)return;D.cw=w;if(w>0){const{I,W,n,h}=D.cl,c=cat.c;for(let i=0;i<n;i++)for(const m of[1,2,3]){const o=4*(h+i)+m;D.Cn[o]=mix(D.C[o],W[3*i]*c[4*I[3*i]+m]+W[3*i+1]*c[4*I[3*i+1]+m]+W[3*i+2]*c[4*I[3*i+2]+m],w);}}else D.Cn.set(D.C);gl.bindBuffer(gl.ARRAY_BUFFER,D.cb);gl.bufferSubData(gl.ARRAY_BUFFER,0,D.Cn);};
 const write=(cat,p,out)=>{const j=head(cat,p,out);skin(p,out,j);};
 // ---- the body laid onto the figure of the short film: p.cl = {w: how far, s: the sitting figure at that moment}. Every point of the tubes knows its nearest spot on the skin of the sitting cat;
 // what the two bodies differ by in the sitting pose is added to the moving one. At w = 1 the surface is that of the figure itself
 const REST=()=>CATR.figure([0,0,0],[1,0,0],[0,1,0],[0,0,1],[0,1,0],[0,0,-1],{sq:0,cr:0,hy:0,hp:0,lx:0,lz:0,eR:0,eL:0,ex:0,ey:0},[[0,0],[0,0],[0,0],[0,0]],0);
 // slim: ears, neck and shoulders exactly as on the figure
 const flat3=p=>({...p,slim:1,tail:CATL.bow(CATL.whole(p).tail)});
 const nearest=cat=>{const F=new Float32Array(3*cat.n),T=new Float32Array(3*D.sh.n),n0=cat.n0,ix=cat.sh0.idx,h=D.hv.length,s=REST(),tris=[[],[]];cat.pose(s,F);write(cat,flat3(joints(s)),T);
  const tail=v=>cat.c[4*v+2]>.02;for(let t=0;t<ix.length;t+=3){const q=[ix[t],ix[t+1],ix[t+2]];if(q.some(v=>v>=n0||cat.part[v]!==0))continue;const c=[0,1,2].map(m=>(F[3*q[0]+m]+F[3*q[1]+m]+F[3*q[2]+m])/3),r=max(...q.map(v=>Math.hypot(F[3*v]-c[0],F[3*v+1]-c[1],F[3*v+2]-c[2])));tris[q.every(tail)?1:0].push({q,c,r});}
  const n=D.sh.n-h,I=new Int32Array(3*n),W=new Float32Array(3*n),nt=PARTS[6].N*PARTS[6].S,sub=(a,b)=>[F[3*a]-F[3*b],F[3*a+1]-F[3*b+1],F[3*a+2]-F[3*b+2]];
  for(let i=0;i<n;i++){const p=[T[3*(h+i)],T[3*(h+i)+1],T[3*(h+i)+2]];let bd=9;for(const{q,c,r}of tris[i>=n-nt?1:0]){const dc=Math.hypot(p[0]-c[0],p[1]-c[1],p[2]-c[2]);if(dc-r>bd)continue;
    // nearest point of a triangle
    const[a,b,g]=q,A=[F[3*a],F[3*a+1],F[3*a+2]],e=sub(b,a),f=sub(g,a),d=V.sub(p,A),ee=V.dot(e,e),ef=V.dot(e,f),ff=V.dot(f,f),de=V.dot(d,e),df=V.dot(d,f),dt=ee*ff-ef*ef||1e-12;let u=(ff*de-ef*df)/dt,v=(ee*df-ef*de)/dt;
    if(u<0||v<0||u+v>1){let best=null;for(const[x,y]of[[clamp(de/(ee||1),0,1),0],[0,clamp(df/(ff||1),0,1)],(w=>[1-w,w])(clamp((V.dot(V.sub(d,e),V.sub(f,e)))/(V.dot(V.sub(f,e),V.sub(f,e))||1),0,1))]){const l=V.len(V.sub(d,V.add(V.mul(e,x),V.mul(f,y))));if(!best||l<best[0])best=[l,x,y];}[,u,v]=best;}
    const l=V.len(V.sub(d,V.add(V.mul(e,u),V.mul(f,v))));if(l<bd){bd=l;I.set(q,3*i);W.set([1-u-v,u,v],3*i);}}}
  D.cl={I,W,n,h,F:new Float32Array(3*cat.n),T:new Float32Array(3*D.sh.n)};};
 const lay=(cat,p,out)=>{const c=p.cl;write(cat,flat3(p),out);if(!c||c.w<=.0005)return;if(!D.cl)nearest(cat);const{I,W,n,h,F,T}=D.cl;cat.pose(c.s,F);write(cat,flat3(joints(c.s)),T);
  for(let i=0;i<n;i++)for(let m=0;m<3;m++){const o=3*(h+i)+m;out[o]+=c.w*(W[3*i]*F[3*I[3*i]+m]+W[3*i+1]*F[3*I[3*i+1]+m]+W[3*i+2]*F[3*I[3*i+2]+m]-T[o]);}};
 // its shadow on the path (its own: the land only knows hers), laid into her layer, darker the closer it is to the ground
 let SP=null,SV=null,SH=null;
 const shadow=U=>{if(!SH||JX||JOURNEY)return;/* the one flight lays none, but measures poses of the path in between: what they left here must not be drawn */if(!SP){SP=new Prog('tcatsh',`
in vec2 q;uniform float uK;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;void main(){float r=length(q);if(r>1.)discard;oC=vec4(0.,0.,0.,uK*exp(-1.7*r*r)*(1.-smoothstep(.75,1.,r)));oV=vec4(0.);}`,`#version 300 es
precision highp float;uniform mat4 uVPo;uniform vec3 uC,uA,uB;out vec2 q;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;gl_Position=uVPo*vec4(uC+uA*q.x+uB*q.y,1.);}`);SV=gl.createVertexArray();}
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);SP.use({uVPo:U.uVPo,...SH});gl.bindVertexArray(SV);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.disable(gl.BLEND);gl.depthMask(true);};
 const shadowOf=(p,m)=>{const a=M.pt(m,V.mix(p.H,p.S,.5)),f=M.dir(m,p.f),l=Math.hypot(f[0],f[2])||1,x=f[0]/l,z=f[2]/l,y=gy(a[0],a[2]),h=a[1]-y-.11,k=.78*sstep(.75,0,h);if(k<=.01)return null;
  const La=.24+.10*max(0,h),Wa=.11+.08*max(0,h),on=(dx,dz)=>[dx,gy(a[0]+dx,a[2]+dz)-y,dz];return{uC:[a[0],y+.022,a[2]],uA:on(-z*Wa,x*Wa),uB:on(x*La,z*La),uK:k};};
 return{
  get steps(){return steps();},
  // called by the cat before it poses itself: true = the cat of the take-off stands in its place
  update(cat,it,O,O0){const f=it.air,on=f!=null&&f>=A&&f<=B+60&&typeof SCENES!=='undefined'&&!((JOURNEY||JX)&&f>=HAND);
   if(!on&&typeof CATCLIMB!=='undefined'&&CATCLIMB.update(cat,it,O,O0))return true;   // the way to the front (28c)
   if(!on){if(cat.sh0){cat.sh=cat.sh0;cat.sh0=null;delete cat.draw;}return false;}
   if(!cat.sh0)cat.draw=function(U,k,eye){const e=(JOURNEY||JX)&&this.air?g5(7728,7752,this.air):0,d=c=>c&&Array.from(c,v=>v*mix(.42,1,e));Object.getPrototypeOf(this).draw.call(this,{...U,uSunC:d(U.uSunC),uL2C:d(U.uL2C),uL3C:d(U.uL3C),uEnvI:(U.uEnvI??1)*mix(.55,1,e)},k,eye);shadow(U);};
   if(!cat.sh0){cat.sh0=cat.sh;}if(!D||D.cat!==cat){const s=cat.sh;cat.sh=cat.sh0;build(cat);cat.sh=s;}
   const T=O[BONE.broom],fit=JOURNEY||JX,p=poseAt(f,it.m,T,fit&&(()=>filmPose(cat,it,O,it.f))),p0=poseAt(f-.5,it.pm||it.m,O0[BONE.broom],fit&&(()=>filmPose(cat,{...it,P:it.P0||it.P},O0,it.f0)));cat.air=f;TAKECAT.last=p;write(cat,p,D.sh.P);SH=f<LAND?shadowOf(p,it.m):null;write(cat,p0,D.sh.Q);D.sh.finish(1);
   cat.sh=D.sh;cat.fl=null;const t=LT(f);cat.s={hp:p.h.o,H:[p.h.X,p.h.Y,p.h.Z],t,gz:p.gz,bk:max(p.bk,.95*Math.exp(-((((f+40)%83-40)/1.8)**2))),puff:p.puff};return true;},
  // poses p and p0 (half a picture before) in place of the seated cat
  put(cat,p,p0,t){if(typeof CATR!=='undefined'&&CATR.on())return CATR.put(cat,p,p0,t);if(!cat.sh0)cat.sh0=cat.sh;if(!D||D.cat!==cat){cat.sh=cat.sh0;build(cat);}SH=null;write(cat,p,D.sh.P);write(cat,p0,D.sh.Q);D.sh.finish(1);cat.sh=D.sh;cat.fl=null;cat.s={hp:p.h.o,H:[p.h.X,p.h.Y,p.h.Z],t,gz:p.gz,bk:p.bk,puff:p.puff};},
  // the poses of the one flight (28f)
  mesh:()=>D,body(cat,p,p0){if(!cat.sh0)cat.sh0=cat.sh;if(!D||D.cat!==cat){cat.sh=cat.sh0;build(cat);}SH=null;lay(cat,p,D.sh.P);lay(cat,p0,D.sh.Q);coat(cat,p.cl&&D.cl?p.cl.w:0);D.sh.finish(1);cat.sh=D.sh;},
  poseAt,filmPose,joints,make,into,FIT,HAND};})();
