// ---------- from the train over the treetops down into the glowing wood (world V, journey only) ----------
// The land, sky, mist, trees and light are the train scene's own (36_train.js): V only has a camera of its own in it. She leaves the train to the right, swoops down to the treetops, flies low over them and then sinks,
// slowly, along a gap between the trees. The crowns come up beside her, close over her, and the wood of world L really stands at the end of the gap, seen by the same camera, long before she is in it.
// Nothing here depends on the time: shade and mist are properties of places. Land axes as in 38h_alp.js (metres, y = 0 at the rail top).
const CANOPY=(()=>{const A=8200,B=8420,fI=f=>2407+(f-A),C={A,B,fI};
 // smooth line through keys [f,value], with the slopes given at both ends
 const line=(K,m0,m1)=>{const n=K.length,m=K.map((k,i)=>{if(i===0)return m0??0;if(i===n-1)return m1??0;const a=(k[1]-K[i-1][1])/(k[0]-K[i-1][0]),b=(K[i+1][1]-k[1])/(K[i+1][0]-k[0]);return a*b<=0?0:2*a*b/(a+b);});
  return f=>{if(f<=K[0][0])return K[0][1]+m[0]*(f-K[0][0]);if(f>=K[n-1][0])return K[n-1][1]+m[n-1]*(f-K[n-1][0]);let i=0;while(f>K[i+1][0])i++;const h=K[i+1][0]-K[i][0],t=(f-K[i][0])/h,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*K[i][1]+(t3-2*t2+t)*h*m[i]+(3*t2-2*t3)*K[i+1][1]+(t3-t2)*h*m[i+1];};};
 C.line=line;
 const ypr=w=>[Math.atan2(-w[8],w[10])*180/PI,Math.asin(clamp(-w[9],-1,1))*180/PI,Math.atan2(w[1],w[5])*180/PI],near=(a,b)=>a+360*Math.round((b-a)/360);
 let T=null,P=null;
 // where world I leaves her: place, way of one picture, turn of the camera and how it changes; and the same at the first picture of L (its lengths are ks metres)
 const ends=()=>T||TRAINPASS.old(ends_),ends_=()=>{const keep=[CAMX,CAMO,JX,SWING,JOURNEY];CAMX=CAMO=JX=SWING=null;JOURNEY=1;
  const I=f=>{SWING=swingOf('I',f);const c=SCENES.I.cam(f);SWING=null;return{w:c.w,p:[c.pos[0],c.pos[1],c.pos[2]-iShift(f)]};},b=2407-.01,i0=I(b),i1=I(b-1),L=f=>SCENES.L.cam(0,f),L0=L(2821),L1=L(2822);[CAMX,CAMO,JX,SWING,JOURNEY]=keep;
  const a=ypr(i0.w),a1=ypr(i1.w),k=L0.ks,e=ypr(L0.w),e1=ypr(L1.w);
  return T={p:i0.p,v:V.sub(i0.p,i1.p),a,da:a.map((q,j)=>near(q,a1[j])-a1[j]),L0,lv:V.mul(V.sub(L1.pos,L0.pos),k),k,e,de:e.map((q,j)=>near(e1[j],q)-q),F0:IF,F1:L0.F,r0:IF,r1:L0.r.F};};
 C.ends=ends;
 let HG=null;const H=(x,z)=>(HG||=SCENES.I.H||iGrid())(x,z);
 const D=180/PI,head=v=>Math.atan2(v[0],-v[2])*D;
 // the way: heading (degrees right of -z) and speed (metres a picture), then the height over the tops
 const track=()=>{if(P)return P;const E=ends(),s0=Math.hypot(E.v[0],E.v[2]),s1=Math.hypot(E.lv[0],E.lv[2]),h0=head(E.v),hE=C.HE,dE=-2.4,
   hd=line([[A,h0],...C.HD,[B,hE]],.25,dE),sp=line([[A,s0],...C.SP,[B,s1]],.004,0),N=B-A,X=[[E.p[0],E.p[2]]];
  for(let i=0;i<N;i++){const h=rad(hd(A+i+.5)),s=sp(A+i+.5);X.push([X[i][0]+sin(h)*s,X[i][1]-cos(h)*s]);}
  // the tops under her, evened out along the way
  const tp=X.map(q=>{let m=-1e9;for(const[a,b]of[[0,0],[2.5,0],[-2.5,0],[0,2.5],[0,-2.5]])m=max(m,H(q[0]+a,q[1]+b));return m;}),ev=(L,s)=>L.map((_,i)=>{let v=0,n=0;for(let d=-3*s;d<=3*s;d++){const w=Math.exp(-.5*(d/s)**2);v+=w*L[clamp(i+d,0,N)];n+=w;}return v/n;}),ts=ev(tp,14),
   cl=line(C.CL.map(([f,v])=>[f,v]),0,0),y1=X.map((_,i)=>ts[i]+cl(A+i));
  // the swoop: from the height beside the train to that over the tops
  const u=line([[A,0],[A+C.SW*.5,.5],[A+C.SW,1]],0,0),y=X.map((_,i)=>mix(E.p[1]+E.v[1]*i*exp(-i/30),y1[i],glide5(4,C.SW,i)));
  const Y=ev(y,5);for(let i=0;i<12;i++)Y[i]=mix(y[i],Y[i],sstep(0,12,i));{const e=C.floor??(Y[N]);for(let i=N-24;i<=N;i++)Y[i]=mix(Y[i],e-E.lv[1]*(N-i),sstep(N-24,N-4,i));}
  P={X,Y,tp,ts,N,hd,sp};
  // the camera: it looks along the way, a little into the bend and below the horizon
  const sl=i=>{const a=max(i-3,0),b=min(i+3,N);return Math.atan2(Y[b]-Y[a],Math.hypot(X[b][0]-X[a][0],X[b][1]-X[a][1]))*D;},
   yw=ev(X.map((_,i)=>hd(A+min(i+8,N))),6),sm=ev(X.map((_,i)=>sl(i)),7),pt=X.map((_,i)=>13.6*Math.tanh(sm[i]/22)+C.pit(A+i)),rl=ev(X.map((_,i)=>{const r=(hd(A+min(i+5,N))-hd(A+max(i-5,0)))/10;return-13*Math.tanh(r*.55);}),7);
  // both ends go over into the cameras of the neighbours: place of the angle and its change
  const hermite=(L,i0,i1,a,da)=>{};
  const join=(L,a,da,b,db)=>{const n0=34,n1=30,o=L.slice(),d0=a-L[0],e0=da-(L[1]-L[0]),d1=b-L[N],e1=db-(L[N]-L[N-1]);for(let i=0;i<=N;i++){if(i<n0){const t=i/n0,h=1-glide5(0,1,t);o[i]+=(d0+e0*i*(1-t))*h;}const j=N-i;if(j<n1){const t=j/n1,h=1-glide5(0,1,t);o[i]+=(d1-e1*j*(1-t))*h;}}return o;};
  P.yaw=join(yw,near(E.a[0],yw[0]),E.da[0],hE+(E.e[0]-head(E.lv)),E.de[0]);P.pit=join(pt,E.a[1],E.da[1],E.e[1],E.de[1]);P.rol=join(rl,E.a[2],E.da[2],E.e[2],E.de[2]);
  if(typeof TRAINPASS!=='undefined'){const b=C.feel(A);FB=FL;TRAINPASS.lay(P);FL=null;}   // the way down from the train: one line with the end of world I (36e_train_pass.js)
  return P;};
 C.track=track;
 // settings of the way
 C.HD=[[8210,8],[8226,29],[8248,51],[8275,60],[8318,60],[8350,66],[8371,80],[8389,91]];C.HE=58;
// fast over the tops, she brakes as she sinks in between the crowns, glides slowly under them, and gathers way again into the glowing wood
C.SP=[[8235,1.30],[8264,1.62],[8284,1.50],[8304,1.14],[8324,.80],[8344,.54],[8364,.40],[8380,.34],[8397,.40]];
C.CL=[[8200,9],[8238,7.2],[8262,5.2],[8278,2.2],[8294,-2.8],[8310,-7.9],[8327,-11.9],[8347,-14],[8420,-14.6]];C.SW=56;C.floor=null;
C.pit=line([[8200,-10],[8240,-9],[8280,-9],[8306,-10],[8332,-8],[8365,-4],[8395,-2],[8420,-1]],0,0);
const get=(L,f)=>{const u=f-A,i=clamp(floor(u),0,L.length-2),t=u-i;return Array.isArray(L[0])?L[i].map((v,k)=>mix(v,L[i+1][k],t)):mix(L[i],L[i+1],t);};
 C.lens=f=>{const E=ends(),k=C.sink(f);return[exp(mix(Math.log(E.F0),Math.log(E.F1),k)),exp(mix(Math.log(E.r0),Math.log(E.r1),k))];};
 C.sink=f=>glide5(B-95,B,f);
// what she feels on the way: gas (+ gathering speed, - braking, about -1 to 1) and turn (degrees a second, right is +), both softened; slope of her way (degrees)
let FL=null,FB=null;/* FB: as it was before the new way was laid; it holds from picture 760 on */C.feel=f=>{const t=track(),q=FL||=(()=>{const n=t.N,V=[],g=[],w=[],y=[],sf=(L,s)=>L.map((_,i)=>{let v=0,m=0;for(let d=-3*s;d<=3*s;d++){const k=Math.exp(-.5*(d/s)**2);v+=k*L[clamp(i+d,0,n)];m+=k;}return v/m;});for(let i=0;i<=n;i++){const f=A+i;g.push((t.sp(f+3)-t.sp(f-3))/6/.015);w.push((t.hd(f+3)-t.hd(f-3))/6*30);const a=max(i-3,0),b=min(i+3,n);y.push(Math.atan2(t.Y[b]-t.Y[a],Math.hypot(t.X[b][0]-t.X[a][0],t.X[b][1]-t.X[a][1]))*D);V.push(t.sp(f));}return{V,gas:sf(g,6),turn:sf(w,6),slope:sf(y,6)};})();const w=FB?sstep(A+36,A+59,f):0,o=k=>w>0?mix(get(q[k],f),get(FB[k],f),w):get(q[k],f);return{v:o('V'),gas:o('gas'),turn:o('turn'),slope:o('slope')};};
 C.eye=f=>{const t=track(),q=get(t.X,f);return[q[0],get(t.Y,f),q[1]];};
 C.rot=f=>{const t=track();return M.mul(M.ry(-rad(get(t.yaw,f))),M.mul(M.rx(rad(get(t.pit,f))),M.rz(rad(get(t.rol,f)))));};
 C.cam=f=>{const F=C.lens(f),R=C.rot(f),p=C.eye(f),c=mkCam(R,p,F[0],.12,4200);c.r=F[0]===F[1]?c:mkCam(R,p,F[1],.05,400);return c;};
 // ---- the wood round her way
 // the way on the ground, one point in six pictures, from where she has left the train
 let W_=null;const pts=()=>W_||=(()=>{const t=track(),o=[];for(let i=18;i<=t.N;i+=4)o.push([t.X[i][0],t.X[i][1],t.Y[i]]);return o;})();
 const gap=(x,z)=>{let m=1e18;for(const p of pts()){const d=(p[0]-x)**2+(p[1]-z)**2;if(d<m)m=d;}return sqrt(m);};
 C.tall=(x,z)=>x<-160||x>470||z>60||z<-560?0:sstep(130,80,gap(x,z));
 // the door: a plane across the way, a few metres before the first picture of L. In front of it stands the wood of the valley, beyond it that of L. n: across it, p: its place, y: the floor there
 let G=null;C.door=()=>{if(G)return G;const t=track(),E=ends(),i=t.N-10,h=rad(C.HE+6),n=[sin(h),0,-cos(h)];return G={p:[t.X[i][0],t.Y[t.N]-.90*E.k,t.X[i][1]],n,y:t.Y[t.N]-.90*E.k};};
 // how far a place belongs to the deep hollow in which the two woods meet (0-1): its floor is level, its trees are old and tall, with bare trunks
 C.deep=(x,z)=>{const g=C.door();return sstep(78,40,Math.hypot(x-g.p[0],z-g.p[2]));};
 C.floorAt=(x,z)=>mix(H(x,z)-mix(10,6.5,iSurv(x,z)),C.door().y+.5*(noise3(x/9,2.2,z/9)-.5),C.deep(x,z));
 // from the land into the axes of L and back: a turn about the upright and the measure k
 let ML=null;C.toL=()=>{if(ML)return ML;const E=ends(),f=B,w=C.rot(f),p=C.eye(f),k=E.k,R=M.mul([...E.L0.w.slice(0,12),0,0,0,1],M.invRigid([...w.slice(0,12),0,0,0,1])),o=V.sub(E.L0.pos,V.mul(M.dir(R,p),1/k)),m=R.map((v,i)=>i<12?v/k:v);m[12]=o[0];m[13]=o[1];m[14]=o[2];
  const Ri=M.invRigid(R);return ML={k,R,m,pt:q=>M.pt(m,q),back:q=>V.add(p,V.mul(M.dir(Ri,V.sub(q,E.L0.pos)),k))};};
 C.before=f=>{const g=C.door(),e=C.eye(f);return V.dot(g.n,V.sub(e,g.p));};C.mood=f=>f<A+70?0:sstep(-62,-9,C.before(f));
 // half width of a crown at height y (metres over its foot): the forms of 38l_a_trees.js
 const crown=(q,y)=>{const u=y/q[3],b=q[10];if(u<0||u>1)return 0;if(u<b)return .02*q[3];return FIRWOOD.wide(q[4],b>.001?.07+(u-b)*.93/(1-b):u)*q[3]*q[8];};
 // the trees of L that stand before the door: whole trees too, but none in her way. side(a): how far beyond the door it stands (metres)
 let SD=null;C.side=a=>{const Q=C.toL(),g=SD||={n:M.dir(Q.R,C.door().n),o:Q.pt(C.door().p)};return V.dot(g.n,V.sub([a[0],a[1],a[2]],g.o))*Q.k;};
 let WL=null;C.stay=a=>{WL||=(()=>{const t=track(),o=[];for(let i=t.N-95;i<=t.N;i++)o.push(C.toL().pt([t.X[i][0],t.Y[i],t.X[i][1]]));return o;})();const s=C.side(a);if(s>1.5)return true;let d=1e9;for(const p of WL)d=min(d,Math.hypot(a[0]-p[0],a[2]-p[2]));return d>2.0*a[4]+.6;};
 let WD=null;C.wood=()=>{if(WD)return WD;const S=SCENES.I,g=C.door(),P_=pts(),TK=track(),OW=OLDWOOD.place(0).filter(a=>C.side([a.x,a.y,a.z])<=2).map(a=>{const Q=C.toL(),p=Q.back([a.x,a.y,a.z]);return{...a,p,h:a.h*Q.k,T:a.T+Math.atan2(-Q.R[8],Q.R[0])};}),LT=()=>C.lt||=OLDWOOD.place(0).filter(a=>C.side([a.x,a.y,a.z])<9).map(a=>C.toL().back([a.x,a.y,a.z])),eye=[];for(let f=8206;f<=8385;f+=22)eye.push(C.eye(f));
  const seen=(x,y,z)=>{for(const e of eye){const dx=x-e[0],dy=y-e[1],dz=z-e[2],l=Math.hypot(dx,dz);let ok=true;for(let k=1;k<30;k++){const t=1-k*k/900*.97,X=e[0]+dx*t,Z=e[2]+dz*t;if(l*(1-t)<9)continue;if(e[1]+dy*t<H(X,Z)-6){ok=false;break;}}if(ok)return true;}return false;};
  const L=S.plant((x,y,z)=>S.see(x,y,z)||C.tall(x,z)>0||(x>-120&&z<-60&&seen(x,y,z)),C.tall).concat(LINEEND.trees()),O=[];
  for(const q of L){const x=q[0],z=q[2],tl=C.tall(x,z);
   // kinds in groups, as woods grow: spruce most of all, fir in the hollows, larch where it is light, now and then an old tree with a dead top
   {const r=hash1(floor(x*5.1)*17+floor(z*6.7)*3.3),n=noise3(x/27+7,3.1,z/27),m=noise3(x/19,8.4,z/19+5);if(q[4]<7){q[4]=r>.965?6:m*.75+r*.25>.60?5:n*.7+r*.3>.55?3+(floor(r*97)%2):floor(r*89)%3;if(q[4]===5)q[5]=min(1,q[5]*.4+.40+.25*r);else{q[5]*=q[4]<3?.50:.30;q[6]*=q[4]<3?.86:.78;}}else{if(q[4]>9&&r>.45)q[4]=q[4]===10?11:10;if(q[4]===11)q[5]*=.4;else{q[5]=q[5]*.75-.06;q[6]*=.80;}}}
   if(q[3]>17&&q[4]<7)q[8]*=Math.pow(17/q[3],.55);   // tall trees are slender
   q[6]=mix(q[6],.98,.40*tl);
   // far away the trees of the train scene are drawn at half their size and hang from the line of the tops: their feet were 4 m above the ground, and on a crest one saw the sky under them (633-670). They stand on the ground here (leaf trees with their bare stems in it), half of the gap goes into the height
   {const k=sstep(150,300,q[11])*(1-tl);if(k>0){const e=q[1]-(H(x,z)-mix(10,6.5,iSurv(x,z))-.9-(q[4]>6?.30:.06)*q[3]);if(e>0){q[1]-=e*k;q[3]+=e*k*.5;}}}
   if(tl>0){const T_=H(x,z),dp=C.deep(x,z),top=q[1]+q[3],u=hash1(floor(x*3.7)*31+floor(z*5.3)*7.7);
     if(dp>0){if(dp>.45&&q[4]>6&&u<sstep(.45,.75,dp)*1.2)continue;if(q[4]<7&&u<.30*dp)continue;const ft=mix(q[1],g.y-.7,dp);q[3]=(top-ft)*mix(1,1.06,dp);q[1]=ft;q[10]=q[4]<7?.40*sstep(.1,.8,dp):0;q[8]*=mix(1,.92,dp);
      // no tree stands in the door itself
      const dn=(x-g.p[0])*g.n[0]+(z-g.p[2])*g.n[2],dl=abs((x-g.p[0])*g.n[2]-(z-g.p[2])*g.n[0]);if(dl<15&&dn>-1.2&&dn<4.5)continue;if(LT().some(p=>Math.hypot(p[0]-x,p[2]-z)<3.6))continue;}
     // her way stays free: what would reach into it from below is lower there, what stands in it is not there
     let cut=1e9;for(const p of P_){const d=Math.hypot(p[0]-x,p[1]-z);if(d>9)continue;const y=p[2]-q[1],r=max(crown(q,y),crown(q,y-1.6),crown(q,y+1.2),crown(q,y+2.4));if(d<r+1.7&&y<q[3]+1.7){cut=min(cut,y-1.8);}}
     // where she comes down between them, young trees grow in the light of the gap
     if(cut<1e8){const y0=q[1],gd=C.floorAt(x,z),u2=hash1(floor(x*2.9)*7+floor(z*3.3)*13);if(cut<q[3]*.72){q[1]=max(y0,gd-.2);const top=min(y0+cut,q[1]+mix(2.2,8.5,u2*u2));q[3]=top-q[1];if(q[3]<.9)continue;q[10]=0;q[8]=mix(1.0,1.35,u);if(q[4]<7)q[4]=q[4]===5?5:u2<.4?4:u2<.6?3:1;}else q[3]=cut;}}
    O.push(q);}
   // the old trees and the slender ones between them: from the floor up to the height of the tops
   for(const a of OW){const[x,,z]=a.p,y=HOLLOW.init().at(x,z)-.12,q=[x,y,z,a.h,a.k,a.k>11?.30+.3*a.u:.25+.35*a.u,.92,0,a.w,-1/* it may reach through the door */,a.b,Math.hypot(x,z+50)];q.turn=a.T;q.own=1;O.push(q);}
   // young trees under them, in groups where some light comes down; none in her way
   {const R=rng(6607),t=track(),at=HOLLOW.init().at;let n=0;for(let m=0;m<900&&n<120;m++){const i=t.N-112+floor(R()*106),a=R()*TAU,r=3+24*Math.pow(R(),.7),x=t.X[i][0]+cos(a)*r,z=t.X[i][1]+sin(a)*r,c=noise3(x/7,5.3,z/7),k=R()<.42?7+floor(R()*3):floor(R()*5),h=(k>6?1.0:.7)+(k>6?1.2:2.6)*R()*R();if(c<.50||(x-g.p[0])*g.n[0]+(z-g.p[2])*g.n[2]>-1.5-h*.4)continue;
     const y=at(x,z);let ok=true;for(let j=t.N-120;j<=t.N;j+=2){const d=Math.hypot(t.X[j][0]-x,t.X[j][1]-z);if(d<1.8+h*.42&&t.Y[j]-y<h+1.3){ok=false;break;}}if(!ok||O.some(p=>Math.hypot(p[0]-x,p[2]-z)<(p[3]>4?1.1:.6)))continue;const q=[x,y-(k>6?.30*h:.05),z,h,k,k>6?.18+.25*R():.30+.35*R(),.96,0,k>6?mix(1.3,1.9,R()):mix(1.0,1.3,R()),0,0,Math.hypot(x,z+50)];q.young=1;O.push(q);n++;}}
  FIRWOOD.atlas();O.sort((a,b)=>a[11]-b[11]);const o=new Float32Array(O.length*11);O.forEach((l,i)=>{for(let k=0;k<11;k++)o[i*11+k]=k===4&&l[4]>11?7+(l[4]-12)%3:k===9?max(0,l[k]):l[k];});
  return WD={list:O,mesh:new Mesh(new Float32Array([-.5,-.5,.5,-.5,-.5,.5,.5,.5]),[2],[0,1,2,1,3,2],o,[4,4,3])};};
 return C;})();
// ---- a sheet of leaf sprays (38i_glade.js); the trees close to her are in 38l_a_trees.js
const NEARWOOD=(()=>{const N_=R=>{const g=()=>Math.sqrt(-2*Math.log(1-R()*.999999))*cos(TAU*R());return g;};
 // the drawn sprays: 0-3 cedar, 4-5 bamboo, 6-7 broad leaves. rgb: light on the needles, how open they lie, turn to the side (all times the cover), a: cover
 function sheet(){const V_=[],I=[],CW=1/8,quads=[];
  for(let c=0;c<8;c++){const R=rng(900+c*17),n=N_(R),Q=[],add=(b,d,L,w,sh,ao,nx,z)=>{const l=Math.hypot(d[0],d[1])||1,s=[-d[1]/l*w,d[0]/l*w];Q.push([z,b,d,L,s,sh,ao,nx]);};
   if(c<4){for(let k=0;k<250;k++){const u=-.42+1.40*R(),w=.36*sqrt(clamp(1-u,0,1))*Math.pow(clamp(u+.62,0,1),.5),a=TAU*R(),r=.35+.65*sqrt(R()),x=cos(a)*r,z=sin(a)*r;
      for(let q=0;q<3;q++){const d=[x*.62+n()*.30,.90+n()*.25],L=(.17+.20*R())*(1-.25*max(u,0));add([x*w+n()*.03,u+n()*.05],d,L,.020+.018*R(),clamp(.34+.34*(u+.45)/1.45+.16*z+n()*.09,0,1),clamp(.42+.30*(u+.45)/1.45+.26*z,0,1),x,z+n()*.12);}}}
   else if(c<6){for(let k=0;k<120;k++){const u=-.35+1.35*Math.pow(R(),.8),x=n()*.20*(1.1-.5*u),z=n()*.5;for(let q=0;q<2;q++){const d=[x*1.4+n()*.45,.8+n()*.35];add([x,u+n()*.05],d,.24+.20*R(),.022+.014*R(),clamp(.62+.18*u+.12*z+n()*.09,0,1),clamp(.60+.20*z+.1*u,0,1),clamp(x*2.5,-1,1),z);}}}
   else{for(let k=0;k<210;k++){const a=TAU*R(),r=Math.pow(R(),.5),x=cos(a)*r,y=sin(a)*r,z=(R()*2-1)*sqrt(max(0,1-r*r));for(let q=0;q<2;q++){const d=[x+n()*.6,y*.6+n()*.6+.1];add([x*.46+n()*.03,.34+y*.62+n()*.03],d,.13+.11*R(),.034+.020*R(),clamp(.46+.18*y+.16*z+n()*.10,0,1),clamp(.52+.16*y+.24*z,0,1),x,z+n()*.1);}}}
   Q.sort((a,b)=>a[0]-b[0]);
   const X=(x,y)=>[(c+clamp(.5+x/1.30,.012,.988))*CW*2-1,clamp((y+.62)/1.94,.008,.992)*2-1];
   for(const[z,b,d,L,s,sh,ao,nx]of Q){const l=Math.hypot(...d)||1,e=[d[0]/l*L,d[1]/l*L],o=V_.length/6,N=nx*.5+.5;V_.push(...X(b[0],b[1]),max(0,sh-.13),ao,N,1,...X(b[0]+e[0]*.45+s[0],b[1]+e[1]*.45+s[1]),sh,ao,N,1,...X(b[0]+e[0],b[1]+e[1]),min(1,sh+.12),min(1,ao+.08),N,1,...X(b[0]+e[0]*.45-s[0],b[1]+e[1]*.45-s[1]),sh-.04,ao,N,1);I.push(o,o+1,o+2,o,o+2,o+3);}}
  const rt=new RT(2560,480,1,{mips:true,fmt:gl.RGBA8}),p=new Prog('nsheet','in vec4 vA;out vec4 o;void main(){o=vA;}','#version 300 es\nprecision highp float;layout(location=0)in vec2 aP;layout(location=1)in vec4 aA;out vec4 vA;void main(){vA=aA;gl_Position=vec4(aP,0.,1.);}');
  rt.bind([0,0,0,0]);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);p.use({});new Mesh(new Float32Array(V_),[2,4],I).draw();gl.bindTexture(gl.TEXTURE_2D,rt.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);const e=gl.getExtension('EXT_texture_filter_anisotropic');if(e)gl.texParameterf(gl.TEXTURE_2D,e.TEXTURE_MAX_ANISOTROPY_EXT,4);return rt.tex[0];}
 let TU=null;return{sprays:()=>TU||=sheet()};})();
// ---- the floor of the hollow with its ferns, in both lights
// the floor of L itself reaches some metres out before the door; it takes over from the floor of the valley in ragged patches of moss, so that the two meet nowhere in a line
const FLOOR_OWN=`uniform vec4 uFb;bool ownFloor(vec3 q,float w){float e=min(min(q.x-uFb.x,uFb.y-q.x),min(q.z-uFb.z,uFb.w-q.z));return e+(textureLod(uMoss,q.xz*.13,3.).b-.5)*5.+(textureLod(uMoss,q.xz*.6,1.).g-.5)*2.6>w;}
`;
const HOLLOW=(()=>{let S=null;const Rd=76;
 const VS=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;uniform mat4 uVP,uPVP;uniform vec3 uOf,uOfP;out vec3 vP,vN;out vec4 vC,vPC;void main(){vP=aP;vN=aN;vC=uVP*vec4(aP+uOf,1.);vPC=uPVP*vec4(aP+uOfP,1.);gl_Position=vC;}`,
 VF=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aA;layout(location=2)in vec4 iP;layout(location=3)in vec4 iQ;uniform mat4 uVP,uPVP;uniform vec3 uOf,uOfP;uniform float uT;out vec3 vP,vA;flat out vec4 vQ;out vec4 vC,vPC;void main(){float c=cos(iQ.x),s=sin(iQ.x);vec3 p=aP;p.y+=.03*sin(uT*1.3+iP.x*2.)*aA.x*aA.x;p=vec3(p.x*c+p.z*s,p.y,p.z*c-p.x*s)*iP.w+iP.xyz;vP=p;vA=aA;vQ=iQ;vC=uVP*vec4(p+uOf,1.);vPC=uPVP*vec4(p+uOfP,1.);gl_Position=vC;}`,
 COM=`uniform vec3 uEye,uOf;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
${FIRWOOD.LIGHT}${FIRWOOD.FLOOR}${OLDWOOD.GLOW()}${OLDWOOD.LUT}${FLOOR_OWN}uniform mat4 uMl;
`,
 GA=`in vec3 vP,vN;in vec4 vC,vPC;void albedo(out vec3 a,out float h,out vec3 n){vec2 g=vP.xz;vec4 t=texture(uMoss,g*.30,.9),t2=texture(uMoss,mat2(.8,.6,-.6,.8)*g*.083+.3),t3=texture(uBark,g*.35);h=t.r;float hc=min(2.4,pow(h*1.9,2.));a=mix(vec3(.042,.096,.046),vec3(.080,.160,.058),t.g)*(.14+.80*hc)*(.25+1.4*t2.r*t2.r+.35*t2.g);a=mix(a,vec3(.12,.095,.075)*(.4+t3.r),smoothstep(.55,.75,t2.b+.15*(t.g-.5)));n=normalize(vN+vec3(t.g-.5,0.,t2.g-.5)*.5);}
`,
 FA=`in vec3 vP,vA;flat in vec4 vQ;in vec4 vC,vPC;void albedo(out vec3 a,out float h,out vec3 n){h=.35+.65*vA.x;a=mix(vec3(.05,.13,.06),vec3(.11,.20,.06),vQ.y)*(.35+.9*vA.x);n=normalize(vec3(sin(vA.y*40.)*.5,.8,cos(vA.y*57.)*.5));}
`,
 DAY=`void main(){vec3 a,n;float h,d=length(vP+uOf-uEye);float q=dayAt(vP),g=glowAt(vP);if(dot(vP-uDoor.xyz,uDoorN.xyz)<.3&&ownFloor((uMl*vec4(vP,1.)).xyz,4.8))discard;vec3 k=woodFloor(vP,normalize(vN),d,n),c=woodLight(k,vP,n,d,uLvW.w>0.?lvSun(vP.xz):1.)*q;if(g>0.)c+=toV(look(k*1.35*glowOn(n)*g));oC=vec4(haze(c,d,0.),1.);oV=vec4(vel(vC,vPC),d,1.);}`,
  // ferns: light comes through the leaves
  DAF=`void main(){if(dot(vP-uDoor.xyz,uDoorN.xyz)>.7)discard;vec3 a,n;float h,d=length(vP+uOf-uEye),q=dayAt(vP),g=glowAt(vP);albedo(a,h,n);vec3 A=air(vP+vec3(0.,.5,0.));float sh=sunSee(vP+vec3(0.,.12,0.),.12)*(uLvW.w>0.?lvSun(vP.xz):1.);vec3 v=normalize(uEye-uOf-vP);float f=pow(max(dot(-v,uSunD),0.),3.);
   vec3 c=a*(uSunC*2.6*sh*(.35+.5*max(n.y,0.)+.6*f*vec3(1.1,1.05,.5))+vec3(.40,.56,.62)*A.r*.9+vec3(.30,.46,.12)*A.g*1.3+.010)*q;if(g>0.)c+=toV(look(a*glowOn(n)*(.35+.65*h)*g));oC=vec4(haze(c,d,0.),1.);oV=vec4(vel(vC,vPC),d,1.);}`;
 return{Rd,init(){if(S)return S;const C=CANOPY,g=C.door(),F=SCENES.L.room(0).F,X1=F.x0+(F.nx-1)*F.s,Z1=F.z0+(F.nz-1)*F.s,ML=C.toL(),
   // close to the door the floor is that of L going on
   at=(x,z)=>{const q=ML.pt([x,g.y,z]),w=sstep(F.x0+.5,F.x0+3,q[0])*sstep(X1-.5,X1-3,q[0])*sstep(Z1-.5,Z1-3,q[2])*sstep(F.z0,F.z0+3,q[2]),b=C.floorAt(x,z);return w>0?mix(b,ML.back([q[0],F.at(q[0],q[2]),q[2]])[1],w):b;};
   const s=.8,n=Math.ceil(2*(Rd+4)/s),v=[],ix=[],hh=new Float32Array((n+3)*(n+3)),x0=g.p[0]-n*s/2,z0=g.p[2]-n*s/2;for(let j=-1;j<=n+1;j++)for(let i=-1;i<=n+1;i++)hh[(j+1)*(n+3)+i+1]=at(x0+i*s,z0+j*s);
   for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const o=(j+1)*(n+3)+i+1;v.push(x0+i*s,hh[o],z0+j*s,...V.norm([hh[o-1]-hh[o+1],2*s,hh[o-n-3]-hh[o+n+3]]));}for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;ix.push(a,a+n+1,a+1,a+1,a+n+1,a+n+2);}
   const t=C.track(),way=[];for(let i=t.N-110;i<=t.N;i+=2)way.push([t.X[i][0],t.X[i][1],t.Y[i]]);const R=rng(5521),f=[];
   for(let k=0;k<5200;k++){const a=R()*TAU,r=46*sqrt(R()),x=g.p[0]-g.n[0]*14+cos(a)*r,z=g.p[2]-g.n[2]*14+sin(a)*r,c=noise3(x/5,1.1,z/5);if((x-g.p[0])*g.n[0]+(z-g.p[2])*g.n[2]>-.3||c<.42)continue;let h=(.35+.75*R())*(.6+.8*c),y=at(x,z),bad=false;for(const p of way){const d=Math.hypot(p[0]-x,p[1]-z);if(d<2.2){const m=p[2]-y-1.0+.35*max(0,d-1);if(h>m)h=m;}}if(h<.12)continue;f.push(x,y-.03,z,h,R()*TAU,R(),0,0);}
   for(let k=0;k<5200;k++){const i=52+floor(R()*62),a=R()*TAU,r=1+21*Math.pow(R(),.7),x=t.X[i][0]+cos(a)*r,z=t.X[i][1]+sin(a)*r,c=noise3(x/4.2,3.7,z/4.2);if(c<.36||Math.hypot(x-g.p[0],z-g.p[2])<42)continue;const y=at(x,z);f.push(x,y-.03,z,(.30+.75*R())*(.6+.8*c),R()*TAU,R(),0,0);}
   const G=G_IM+G_IV+COM,fe=FGEO.fern(9,10,rng(77),{w:.17});
   S={at,fb:[F.x0,X1,F.z0,Z1],floor:new Mesh(new Float32Array(v),[3,3],ix),fern:new Mesh(fe.v,[3,3],fe.I,f,[4,4]),p:[new Prog('hfd',G+GA+DAY,VS),new Prog('hed',G+FA+DAF,VF)]};return S;},
  draw(U){const q=this.init();U={...U,uKs:1,uMl:CANOPY.toL().m,uFb:q.fb,uMoss:SCENES.L.moss,uBark:SCENES.L.bark,...FIRWOOD.light()};gl.disable(gl.CULL_FACE);q.p[0].use(U);q.floor.draw();q.p[1].use(U);q.fern.draw();}};})();
// ---- the picture
SCENES.V={init(){journeyScene('I');journeyScene('L');SCENES.L.room(0);FIRWOOD.init();HOLLOW.init();DEADWOOD.init();
  // Before the door everything stands in one picture, in the light of its place (38l_a_trees.js, 38l_b_oldwood.js). Here the air between comes over it: the mist of the glowing wood, denser towards the door, and the sun that falls
  // through the crowns. Beyond the door it is the picture of L. uGl: how far the eye is used to the dark
  this.mx=new Prog('vmix',G_CAM+OLDWOOD.GLOW()+OLDWOOD.LUT+`in vec2 uv;uniform sampler2D uC,uV,uL,uInv,uHt,uMs;uniform vec2 uGo,uGn;uniform vec3 uOf;uniform vec3 uHz;uniform float uAd,uLid,uBe;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
vec3 iv(vec3 c){c=c*(255./256.)+.5/256.;return vec3(texture(uInv,vec2(c.r,.5)).r,texture(uInv,vec2(c.g,.5)).g,texture(uInv,vec2(c.b,.5)).b);}
float tops(vec2 p){return texture(uHt,((p-uGo)/5.+.5)/uGn).r+1.;}
void main(){vec3 c=texture(uC,uv).rgb;vec4 v=texture(uV,uv);if(uLid<-900.){oC=vec4(c,1.);oV=v;return;}vec3 d=camRay(uv),e=uEye-uOf;float z=v.z<.01?4e3:min(v.z,4e3);vec3 p=e+d*z;
 float a=dot(uDoorN.xyz,d),q=dot(uDoorN.xyz,uDoor.xyz-e),t=q<=0.?(a>0.?0.:1e6):a>1e-4?q/a:1e6,yG=e.y+d.y*min(t,2e3),b=smoothstep(-.05,.25,z-t)*smoothstep(uLid+1.,uLid-10.,yG)*(1.-clamp(v.w-1.,0.,1.))*uBe;if(q<=0.&&a<=0.)b=0.;
 c*=uAd;
 // how much of the way of the light lies under the tops
 float h0=tops(e.xz)-e.y,h1=tops(p.xz)-p.y,zi=min(z,260.)*(h0>0.?(h1>0.?1.:h0/(h0-h1)):h1>0.?h1/(h1-h0):0.);vec4 hz=lhaze(mat3(uRL)*d,zi);c=c*mix(1.,hz.a,uGl.x)+toV(look(hz.rgb));
 // sunlight in the air: the small picture, only from places as far away as this one
 vec2 n=vec2(textureSize(uMs,0)),g=uv*n-.5,f=fract(g);ivec2 i=ivec2(floor(g)),m=ivec2(n)-1;vec4 s=vec4(0.);float w=0.;for(int k=0;k<4;k++){ivec2 o=ivec2(k&1,k>>1),j=clamp(i+o,ivec2(0),m);vec4 r=texelFetch(uMs,j,0);float x=(o.x==1?f.x:1.-f.x)*(o.y==1?f.y:1.-f.y)+1e-3;x*=exp(-abs(r.a-min(z,64.))/(.4+.12*min(r.a,z)));s+=r*x;w+=x;}s.rgb/=max(w,1e-5);c+=s.rgb;
 vec3 l=look(iv(clamp(texture(uL,uv).rgb,0.,1.)));l=mix(uHz*uAd,l,exp(-min(t,400.)*.00042));/* the painted distance beyond the door was darker than the mist before it: between the pale trunks stood brown boxes (800-816). Nothing there is darker than the mist on this side */l+=s.rgb;l=mix(l,max(l,c),1.-uGl.y);oC=vec4(mix(c,l,b),1.);oV=vec4(v.xy*(1.-b),mix(z,4000.,step(.6,b)),1.);}`);
  // the sun in the air between the crowns: a walk from the eye to what it sees, twenty steps, each asks the shadow map and the light between the trees; the air is thin above the tops and drifts slowly. rgb: light, a: how far the walk went
  this.ma=new Prog('vsunair',G_CAM+FIRWOOD.LIGHT+`in vec2 uv;uniform sampler2D uV,uHt;uniform highp sampler3D uNoise;uniform vec2 uGo,uGn;uniform vec3 uOf,uSunD,uSunC;uniform vec4 uDoor,uDoorN;uniform float uFr,uAd;out vec4 o;
void main(){vec3 d=camRay(uv),e=uEye-uOf,S=vec3(0.);float z=texture(uV,uv).z;if(z<.01)z=4e3;float L=min(z,64.),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),mu=max(dot(d,uSunD),0.),ph=.20+.75*pow(mu,4.)+1.9*pow(mu,24.),T=1.;
 for(int i=0;i<20;i++){float a=(float(i)+j)/20.,t=.4+(L-.4)*pow(a,1.5),dt=L*1.5*sqrt(a)/20.;vec3 p=e+d*t;float y=texture(uHt,((p.xz-uGo)/5.+.5)/uGn).r+1.-p.y,q=smoothstep(-1.,-20.,dot(p-uDoor.xyz,uDoorN.xyz)),r=.0045*mix(.10,1.,smoothstep(-3.,7.,y))*q;if(r<=0.)continue;r*=.30+1.4*texture(uNoise,p*.045+vec3(.0011,-.0005,.0008)*uFr).b;vec3 A=air(p),s=(uSunM*vec4(p,1.)).xyz;
  float l=any(lessThan(s,vec3(.002)))||any(greaterThan(s,vec3(.998)))?A.b:texture(uSunT,s);S+=T*r*dt*(uSunC*3.1*l*ph*vec3(1.,.96,.74)+vec3(.40,.56,.62)*A.r*.15+vec3(.30,.46,.12)*A.g*.50);T*=exp(-r*dt);}
 o=vec4(S*uAd,L);}`);
  this.mb=new Prog('vsunblur',`in vec2 uv;uniform sampler2D uC;uniform vec2 uD;out vec4 o;void main(){vec4 c=textureLod(uC,uv,0.),s=vec4(c.rgb,1.)*.30;for(int i=1;i<4;i++)for(int k=-1;k<2;k+=2){vec4 q=textureLod(uC,uv+uD*float(i*k),0.);s+=vec4(q.rgb,1.)*(i==1?.24:i==2?.15:.07)*exp(-abs(q.a-c.a)/(.3+.08*min(c.a,q.a)));}o=vec4(s.rgb/s.a,c.a);}`);
  this.mr=[0,1].map(()=>new RT(W>>2,H>>2));
  // the floor of L that reaches out before the door
  this.fl=new Prog('fgndv',WOODEDGE.floor().replace('void main(){',FLOOR_OWN+OLDWOOD.LUT+'uniform vec4 uDn;uniform vec2 uGl;vec3 look(vec3 c){return mix(dot(c,vec3(.25,.45,.30))*vec3(.50,.86,.62),c,uGl.y)*uGl.x;}void main(){if(dot(vW,uDn.xyz)>uDn.w||!ownFloor(vW,4.))discard;').replace('oC=vec4(c*vH.a+vH.rgb,1.);','oC=vec4(toV(look(c)),1.);').replace('oV=velo(vA,vB);','oV=velo(vA,vB);oV.z=distance(vW,uEye)*uKs;'),VS_FGND);
  this.gd=new Prog('vgr',FS_IGR.replace('void main(){',FIRWOOD.LIGHT+FIRWOOD.FLOOR+'uniform float uFlo;void main(){').replace(' oC=vec4(haze(c,vD,m),1.);',` {float k=uFlo*smoothstep(-101.,-118.,vP.z)*smoothstep(175.,120.,vD);if(k>0.){vec3 n,w=woodFloor(vP,normalize(vN),vD,n);c=mix(c,woodLight(w,vP,n,vD,uLvW.w>0.?lvSun(vP.xz):1.),k);}}
 oC=vec4(haze(c,vD,m),1.);`),VS_IGR);
  this.out=new RT(W,H,2);this.pan=new RT(64,32,1,{mips:true});this.pm=new Prog('vpan','in vec2 uv;uniform sampler2D uL;uniform vec3 uPanoR;uniform mat4 uR;uniform float uU;out vec4 o;void main(){float a=(uv.x*2.-1.)*3.14159,e=(uv.y-.5)*3.14159;vec3 d=mat3(uR)*vec3(sin(a)*cos(e),sin(e),-cos(a)*cos(e));vec2 q=vec2(atan(d.x,-d.z)/uPanoR.x*.5+.5,(asin(clamp(d.y,-1.,1.))-uPanoR.y)/(uPanoR.z-uPanoR.y));o=vec4(mix(vec3(.5),textureLod(uL,q,0.).rgb,uU),1.);}');
  this.inv=tex2D(256,1,gl.RGBA16F);},
 cam:f=>CANOPY.cam(f),
 foot(a){const m=this.ft||=new Map();let y=m.get(a);if(y===undefined){const Q=CANOPY.toL(),p=Q.back([a[0],a[1],a[2]]),d=a[1]-SCENES.L.room(0).F.at(a[0],a[2]);m.set(a,y=Q.pt([p[0],HOLLOW.init().at(p[0],p[2]),p[2]])[1]+min(d,-.05)-.42*a[4]);}return y;/* sunk in: the trunks lean, and their ends are cut across */},
 // a camera of the land in the axes of the train, where world I is drawn
 rail(c,f){const s=iShift(CANOPY.fI(f)),w=c.w.slice();w[14]+=s;const pos=[c.pos[0],c.pos[1],c.pos[2]+s],view=M.invRigid(w);return{w,pos,F:c.F,view,vp:M.mul(M.persp(c.F,ASP,.12,4200),view)};},
 // the same camera for things that are given in the axes and lengths of L
 overL(vp,s){const Q=CANOPY.toL(),m=this.lv||=(()=>{const o=Q.back([0,0,0]),R=M.invRigid(Q.R).map((v,i)=>i<12?v*Q.k:v);R[12]=o[0];R[13]=o[1];R[14]=o[2];return R;})(),q=m.slice();q[14]+=s;return M.mul(vp,q);},
 // and in the axes of L
 wood(c){const Q=CANOPY.toL(),pos=Q.pt(c.pos),w=M.mul(Q.R,[...c.w.slice(0,12),0,0,0,1]);w[12]=pos[0];w[13]=pos[1];w[14]=pos[2];const view=M.invRigid(w);return{w,pos,F:c.F,view,vp:M.mul(M.persp(c.F,ASP,.03,400),view),ks:Q.k,r:{F:c.r.F}};},
 // how deep the eye is under the tops (0-1)
 under(f){const t=CANOPY.track(),i=clamp(f-CANOPY.A,0,t.N-1),k=i|0,top=mix(t.ts[k],t.ts[k+1],i-k)+2;return sstep(top-.5,top-13.5,CANOPY.eye(f)[1]);},
 grade(f){const u=CANOPY.mood(f);return between({...GRADE0,bloom:.05,th:1.1,vig:.20,con:.12,sat:1.08,...IGRADE,tone:TONE.I},{...GRADE0,exp:1.1,bloom:.11,th:.9,vig:.24,con:.20,sat:1.04,grain:.008,tone:TONE.L},u);},
 // the glowing wood beyond the door, and in its light everything that stands before it under the trees
 beyond(f,t){const D=CANOPY.door(),Q=CANOPY.toL(),c=this.wood(this.cam(f)),e=this.cam(f).pos,e_=V.dot(D.n,V.sub(e,D.p)),keep=LWOOD.view;LWOOD.view={cam:c,pc:s=>this.wood(this.cam(f-.5*s)),n:M.dir(Q.R,D.n),o:Q.pt(D.p),rm:[...M.dir(Q.R,D.n),1/34],rs:e_,tree:a=>e_>=0||CANOPY.side(a)>2};
  const fL=2821-(CANOPY.B-f)*.6;const o=JSAME.world('L',max(fL,2700),'under');LWOOD.view=keep;return o.tex;},
 // the air of the hollow comes in over some forty pictures (it is drawn from 120 metres before the door on)
 nigh(f){const p=CANOPY.eye(f),D=CANOPY.door();return sstep(120,62,Math.hypot(p[0]-D.p[0],p[2]-D.p[2]));},
 glow(f,gr){const S=SCENES.L,r=S.room(0),D=CANOPY.door(),w=CANOPY.mood(f),e=CANOPY.before(f),T=this.lt||=tex2D(256,1,gl.RGBA16F),n=256;gradeInv(gr,this.inv);const A=gradeInv.last,B=this.gL||=(()=>{gradeInv({...GRADE0,exp:1.1,con:.20,sat:1.04,tone:TONE.L},this.il||=tex2D(256,1,gl.RGBA16F));return gradeInv.last.slice();})(),o=new Float32Array(n*4);
  for(let c=0;c<3;c++){let q=0;for(let i=0;i<n;i++){const v=20*Math.pow(i/(n-1),3);while(q<254&&B[(q+1)*4+c]<v)q++;const u=(v-B[q*4+c])/max(1e-6,B[(q+1)*4+c]-B[q*4+c]);o[i*4+c]=u>1?A[255*4+c]*v/max(1e-6,B[255*4+c]):mix(A[q*4+c],A[(q+1)*4+c],max(0,u));}}
  gl.bindTexture(gl.TEXTURE_2D,T);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,n,1,gl.RGBA,gl.FLOAT,o);
  return{...r.k,uFogT:r.fog,uAmbT:r.amb,uTint:[.012,.235,1.20],uRL:CANOPY.toL().R,uDoor:[...D.p,0],uDoorN:[...D.n,0],uDayW:0,uRm:[...M.dir(CANOPY.toL().R,D.n),1/34],uRs:e,uKs:1,uLut:T,uGl:[mix(.07*this.nigh(f),1,sstep(-66,-24,e)),sstep(-50,-8,e)]};},
 // ---- her: from her place beside the train to the one with which L begins, while the lens glides from the one to the other
 // cloth and hair run on in one piece over the calm pictures of world I, faster in the wind over the tops and slower where she brakes; at the end they go over into those of L
 cloth(f){const u=f-CANOPY.A,n=CANOPY.B-CANOPY.A,z=u-n+22,b=this.run(f);if(z>0)return{f:2821+(Math.hypot(max(n-u,0),3)-3)*.6,mix:{b,t:1-sstep(0,20,z)}};
  return u<22?{f:CANOPY.fI(CANOPY.A)-1-(Math.hypot(u,3)-3)*.25,/* 2406 is the last picture of that recording; 2406.99 would already be the next one */mix:{b,t:sstep(0,20,u)}}:{f:b};},
 run(f){const n=CANOPY.B-CANOPY.A,R=this.rn||=(()=>{const o=[2212];for(let i=0;i<n;i++)o.push(o[i]+mix(.62,1.0,sstep(.3,1.3,CANOPY.feel(CANOPY.A+i+.5).v)));return o;})(),u=clamp(f-CANOPY.A,0,n-.001),i=u|0;return mix(R[i],R[i+1],u-i);},
 ends(){return this.en||TRAINPASS.old(()=>this.ends_());},
 ends_(){const keep=[JX,SWING,JOURNEY],b=2407-.01;JX=null;JOURNEY=1;SWING=swingOf('I',b);const pI=flyPose(b),PI_=riderParams(b);SWING=null;PI_.packUp??=0;PI_.packS??=1;const pL=flyPose(2821),PL=riderParams(2821,pL),pL1=flyPose(2822),E=CANOPY.ends();[JX,SWING,JOURNEY]=keep;
  return this.en={I:{rel:poseM(pI),F:E.r0,P:PI_},L:{rel:poseM(pL),F:E.r1,P:PL},L1:{rel:poseM(pL1),F:E.r1}};},
 // the wood begins with her on the move: over the last pictures before it she takes up that very movement, instead of hanging still and starting off in one picture
 into(E,f){const u=min(f-CANOPY.B,0);return placesBetween(E.L,E.L1,u*exp(u/12),E.r1||E.L.F);},
 // Her place and her lie in the air follow from the way: level where it is straight, into the bend where it turns, nose up and nearer to the eye where she brakes, ahead again as she gathers speed
 free(f){return glide5(CANOPY.A-4,CANOPY.A+62,f)*(1-glide5(CANOPY.B-46,CANOPY.B,f));},
 her(f){if(TRAINPASS.V(f))return TRAINPASS.rel(f-CANOPY.A+701);const E=this.ends(),w=CANOPY.sink(f),c=CANOPY.cam(f),F=c.r.F,m=placesBetween(E.I,{...E.L,rel:this.into(E,f)},w,F),e=this.free(f),q=CANOPY.feel(f),a=CANOPY.feel(min(f+6,CANOPY.B)),h=CANOPY.track().hd(f),slow=max(0,-q.gas),go=max(0,q.gas);
  // the lie of the broom in the world, and from there in the axes of the camera
  const bank=-34*Math.tanh(q.v*30*rad(q.turn)/9.8*1.1),Q=qRot(rad(h+.05*a.turn),rad(.75*q.slope+15*Math.tanh(slow)-5*Math.tanh(go)+1.1*sin(f*.071)),rad(bank+1.6*sin(f*.053+1))),R=M.mul(M.invRigid([...c.w.slice(0,12),0,0,0,1]),Q),k=e<=0?m:unquat(slerp(quat(m),quat(R),e),[0,0,0]),
   piv=[0,.12,.2],p=M.pt(m,piv),z=-p[2],s=1+e*(-.13*Math.tanh(slow)+.09*Math.tanh(go));
  p[0]+=e*z*(.045*Math.tanh(a.turn/22)+.006*sin(f*.047));p[1]+=e*z*(-.030*Math.tanh(max(0,-a.slope-6)/14)+.022*Math.tanh(slow)+.007*sin(f*.061+2));
  const P=V.mul(p,s),d=M.dir(k,piv),o=k.slice();o[12]=P[0]-d[0];o[13]=P[1]-d[1];o[14]=P[2]-d[2];return o;},
 body(f){const E=this.ends(),e=this.free(f),q=CANOPY.feel(f),a=CANOPY.feel(min(f+9,CANOPY.B)),P=posesBetween(E.I.P,E.L.P,CANOPY.sink(f)),slow=max(0,-q.gas),go=max(0,q.gas),sl=.085*e*Math.tanh(slow);P.gripL=[P.gripL[0],P.gripL[1],P.gripL[2]+sl];P.gripR=[P.gripR[0],P.gripR[1],P.gripR[2]+sl];
  const o=RIDEFEEL.bend(P,{turn:q.turn*e,ahead:a.turn*e,gas:0,lean:e*(-.30*Math.tanh(slow)+.12*Math.tanh(go)+.05*Math.tanh(q.v-1)+.012*sin(f*.083)),up:e*(-.10*Math.tanh(max(0,-a.slope-5)/12)+.10*Math.tanh(slow)),sh:[0,0]},1);o.hyaw+=e*.05*sin(f*.037+1);return o;},
 // the broom keeps the hanging fan it has beside the train and only stirs a little; the shapes of the recordings beneath would change from one picture to the next
 fan(f){const B=this.brI||=(()=>{const q=flyPose(2406);return broomShape(q,RBROOM.I(2406,q));})(),u=f-CANOPY.A,e=sstep(0,50,u);return{...B,br:[B.br[0],B.br[1],B.br[2]+e*(.022*sin(u*.13)+.014*sin(u*.29+1)),B.br[3]+e*(.020*sin(u*.11+2)+.012*sin(u*.23))]};},
 item(f,cc,pc,t){const c=this.cloth(f),L_=c.f>=2821,it=riderItem(L_?c.mix.b:c.f,cc,pc,t),g=max(CANOPY.A,f-this.shut(f)),w=this.under(f);it.f=c.f;it.f0=c.f;it.P=this.body(f);it.P0=this.body(g);it.m=M.mul(cc.w,this.her(f));it.pm=M.mul(pc.w,this.her(g));it.air=f;it.t=t;it.feel=1;if(c.mix)it.mix=c.mix;
  const qI={...it.q,k:'I'},a=RLOOK.I(2407-.01,qI),b=RLOOK.L(2821,{...it.q,k:'L'});it.look=between(a,b,w);it.broom=between(this.fan(f),this.brL||=(()=>{const q=flyPose(2821);return broomShape(q,RBROOM.L(2821,q));})(),CANOPY.sink(f));it.u.uFlare=.12*w;return it;},
 // the light on her is that of the place where she is: what of the sky, of the sun and of the light in the leaves comes down between the crowns there (evened out over a few metres of her way); nearer to the door that of the glowing wood
 rig(f,it,s){const R=M.invRigid(CANOPY.toL().R),d=v=>M.dir(R,v),r=SCENES.L.room(0),u=CANOPY.mood(f),p=M.pt(it.m,[0,.4,0]);p[2]-=s;const E=CANOPY.eye(f),o=V.sub(p,E),AV=FIRWOOD.volume(),a=[0,0,0];let w=0;
  for(let i=-7;i<=7;i++){const g=exp(-i*i/18),q=AV.at(V.add(CANOPY.eye(clamp(f+i,CANOPY.A,CANOPY.B)),o));w+=g;for(let k=0;k<3;k++)a[k]+=g*q[k];}
  const ad=this.used(f),day=sstep(-1,-20,V.dot(CANOPY.door().n,V.sub(p,CANOPY.door().p)))*ad,K=a[0]/w,G=a[1]/w,S=a[2]/w,air=(c,g)=>c.map((v,k)=>v*K*day+[.16,.25,.07][k]*G*g*day);
  this.pan.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(this.pm,{uL:r.pano.tex,uPanoR:r.pano.range,uR:CANOPY.toL().R,uU:u});gl.bindTexture(gl.TEXTURE_2D,this.pan.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);
  const X=(A,B)=>V.mix(A,B,u),dir=(A,B)=>V.norm(V.mix(A,d(B),u));
  return{uPano:this.pan.tex[0],uPanoR:[PI,-PI/2,PI/2],uSun:dir(ISUN,V.norm([.25,.9,-.35])),uSunC:X(V.mul([3.3,3.0,2.6],S*day),[1.10,1.0,.95]),uSky:X(air(D(150,196,226),1.3),[.20,.33,.62]),uHor:X(air(D(170,200,206),1.6),[.13,.24,.48]),uGnd:X(air(D(80,116,108),1.),[.05,.07,.11]),uL2:dir(V.norm([-.5,.4,.7]),V.norm([-.5,.3,-.8])),uL2C:X(air([.35,.42,.5],1.),[.20,.42,.85]),uEnvI:mix(.35,.45,u)};},
 // how far the eye has got used to the dark: it opens slowly as she comes down
 used:f=>1+.75*sstep(-60,-20,CANOPY.before(f)),
 // how long the shutter is open (pictures): longer where the tops rush by close to the eye, or their sunny and dark sides would flicker
 // reach: how far (metres) their light is evened out: the nearer a crown, the more. rush came in within nine pictures, by the clock, and the whole slope went flat and milky at once (702-712): now over more than a second
 reach:f=>72,rush:f=>sstep(CANOPY.A-2,CANOPY.A+36,f)*(1-sstep(CANOPY.A+96,CANOPY.A+124,f)),shut(f){const n=f-CANOPY.A;return .5+.42*this.rush(f)+.34*sstep(0,20,n)*(1-sstep(20,40,n));/* longest where she tears past the bridge */},
 frame(f,t){const sh_=this.shut(f),g=gl,P=POST,I=SCENES.I,X=CANOPY.fI(f),c0=this.cam(f),p0=this.cam(f-sh_),u=CANOPY.mood(f),gr=this.grade(f);if(typeof LIGHTS!=='undefined')Object.assign(LIGHTS.V,{ao:.55*(1-u),rim:.51*(1-u)});
  if(!(JX&&JX.peek)){if(this.out.w!==W||this.out.h!==H)this.out.alloc(W,H);
   const cc=this.rail(c0,f),pc=this.rail(p0,f-sh_),sh=iShift(X),shp=iShift(X-sh_),cr=q=>{const a=IV*q/30/.86;return[sin(a),cos(a)];},D=CANOPY.door(),gone=Math.hypot(c0.pos[0]-D.p[0],c0.pos[2]-D.p[2]),in_=gone<120,
    k=this.flat?0:mix(.55,1,sstep(CANOPY.A,CANOPY.A+110,f)),near={u,lod:[50*k,60*k,13,44],B:FIRWOOD.pick(c0.pos,frustum(c0.vp),62*k)};
   const e_=CANOPY.before(f),under=in_&&e_>-75?this.beyond(f,t):null,GW=this.glow(f,gr),DR={uDoor:GW.uDoor,uDoorN:GW.uDoorN};
   const base={uLow:iLow,uVP:cc.vp,uPVP:pc.vp,uSh:sh,uShP:shp,uEye:cc.pos,uHz:D3(52,136,198),uMs:D3(224,232,245),uMv:D3(116,172,186),uSunD:ISUN,uSunC:[.86,.80,.70],...LIVESKY.shade('A',LIVESKY.n(),.72),uTS:I.shTex,uTM:I.sm,uT:t,uNr:1},own={...base,...GW,uOf:[0,0,sh],uOfP:[0,0,shp],uLod:near.lod,uWm:IMT.wm,uTc:TCOL,uWi:[f,f-sh_,1],uSft:[this.rush(f),this.reach(f)]};
   P.fg.bind([0,0,0,0]);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);fsq(I.sky,{...camU(cc,pc,t),...LIVESKY.uni('A',cc,LIVESKY.n()),uFar:0});
   g.enable(g.DEPTH_TEST);g.depthFunc(g.LESS);FIRWOOD.draw(near.B,'day',own);OLDWOOD.draw([near.B[12],near.B[13],near.B[14]],'day',own);
   if(in_){HOLLOW.draw(own);DEADWOOD.draw(own,c0.pos,frustum(c0.vp));if(e_>-70){const S=SCENES.L,r=S.room(0),Q=CANOPY.toL(),n=M.dir(Q.R,D.n);this.fl.use({...GW,uVP:this.overL(cc.vp,sh),uPVP:this.overL(pc.vp,shp),uEye:Q.pt(c0.pos),uKs:Q.k,uGlow:[.10,.005,.17],uLt:[2.2,2.3],uLsC:[2.6,2.35,1.75],uBark:S.bark,uMoss:S.moss,uSpT:r.spot,uSpR:r.spr,uKr:r.kr,uKv:r.kv,uFb:HOLLOW.init().fb,uDn:[...n,V.dot(n,Q.pt(D.p))+.3/Q.k],uEdW:[0,0],...WOODEDGE.near(0,Q.pt(c0.pos),Q.k)});const vw=this.wood(c0);r.F.draw(frustum(vw.vp));}}
   g.enable(g.SAMPLE_ALPHA_TO_COVERAGE);if(f<CANOPY.A+150){I.tn.use({...base,uTx:I.plate,uAl:I.al,uPr:I.pr,uCr:[...cr(X),...cr(X-sh_)],uTr:iTr,uTq:iTr,uTon:ITON});I.train.draw();TRAINEND.draw();}
   I.br.use(base);I.bay.draw();LINEEND.draw(base);
   // the far trees with their sun evened out like that of the near ones (uSft); without it the same picture as in the scene before
   const tr=this.trs||=new Prog('vtr',WOODEDGE.swap(FS_ITR,[['uniform float uWm;','uniform float uWm;uniform vec2 uSft;'],['float sun=pow(s.r,2.5),',TREELIGHT.at+'float sun=mix(pow(s.r,2.5)*mix(1.,pl.w*TL_S,pw),mix(TL_M,(.36*pl.b+.10)*TL_E*(.62+.9*min(pow(s.r,2.5),.45)),pw),.82*uSft.x*smoothstep(uSft.y,8.,vD)),'],
     ['void main(){vec2 q=clamp(vQ',TREELIGHT.decl+'void main(){vec2 q=clamp(vQ'],['al=clamp((s.b-.46)/w+.5,0.,1.);',TREELIGHT.cover],['vec3 c=mix(uTc[0],uTc[1],vI.z)*sun*vI.w+',TREELIGHT.col],['float g=h*vF.z,m=','c*=mix(vec3(1.),vGn,pw);float g=h*vF.z,m=']]),WOODEDGE.swap(VS_ITR,[['layout(location=3)in vec3 aV;','layout(location=3)in vec3 aV;layout(location=4)in vec3 aGn;flat out vec3 vGn;'],['{vW=aT.xyz;','{vGn=aGn;vW=aT.xyz;']]));
   tr.use({...base,uWm:IMT.wm,uAt:I.atlas,uTc:TCOL,uNear:[42*k,52*k],uSft:own.uSft,uPl:[57*k*1.05,57*k*1.05+90*sstep(CANOPY.A,CANOPY.A+36,f)+1],...FIRWOOD.light()});TREELIGHT.mesh().draw();g.disable(g.SAMPLE_ALPHA_TO_COVERAGE);this.gd.use({...base,uFlo:sstep(CANOPY.A+26,CANOPY.A+58,f),/* the floor of the wood; as long as the bridge is in sight the ground is that of world I */uCut:LINEEND.cut(),uHole:in_?[D.p[0],D.p[2],HOLLOW.Rd]:[0,0,0],uMoss:SCENES.L.moss,uBark:SCENES.L.bark,...FIRWOOD.light()});I.ground.draw();I.tr.use({uNear:[0,0]});
   if(typeof CROSS!=='undefined')CROSS.after(X,cc,pc,base);
   if(JOURNEY||JX){const v=frustum(c0.vp);TOPBIRDS.draw(f,f-sh_,cc.vp,pc.vp,cc.pos,sh,shp,v);}
   P.fg.resolve();P.env.bind([0,0,0,0]);g.disable(g.DEPTH_TEST);fsq(I.cp,{uC:P.fg.tex[0],uV:P.fg.tex[1]});
   const st=I.steam;st.draw(X,cc,pc,I.fog,sh,shp,P.fg.tex[1]);st.mask(P.fg.tex[1]);P.env.bind();st.over(P.fg.tex[1]);if(f<CANOPY.A+150)iSparks(X,cc,P.fg.tex[1]);
   const cu=camU(cc,pc,t),ad=this.used(f),HT={uHt:I.fog.t,uGo:[IG.x0,IG.z0],uGn:[IG.nx,IG.nz],uOf:[0,0,sh],uV:P.fg.tex[1]};g.disable(g.DEPTH_TEST);g.disable(g.BLEND);
   if(in_){const m=this.mr,w=max(2,W>>2),h=max(2,H>>2);for(const r of m)if(r.w!==w||r.h!==h)r.alloc(w,h);m[0].bind();fsq(this.ma,{...cu,...HT,...DR,...FIRWOOD.light(),uNoise:NOISE3,uSunD:ISUN,uSunC:base.uSunC,uFr:f,uAd:ad*this.nigh(f)});m[1].bind();fsq(this.mb,{uC:m[0].tex[0],uD:[1.25/w,0]});m[0].bind();fsq(this.mb,{uC:m[1].tex[0],uD:[0,1.25/h]});}
   this.out.bind();fsq(this.mx,{...cu,...GW,...HT,uC:P.env.tex[0],uL:under||P.black,uMs:this.mr[0].tex[0],uInv:this.inv,uHz:base.uHz,uAd:ad,uBe:under?sstep(-74,-60,e_):0,uLid:in_?D.y+15+90*sstep(.55,.95,this.under(f)):-1e3});
   if(JONLY||NORIDER)return{rt:composite({tex:this.out.tex,dep:this.out.tex[1]},null,{k:1-u,seed:floor(f),n:32}),grade:gr};}
  const van=q=>{const z=-1e5,x=iCurve(-260),w=q[11]*z+q[15];return[clamp((q[8]*z+q[12]+q[0]*x)/w*.5+.5,.1,.9),clamp((q[9]*z+q[13])/w*.5+.5,.2,.95)];};
  const cc=this.rail(c0,f),pc=this.rail(p0,f-sh_),lens=(c,q)=>({...c,F:q.r.F,vp:M.mul(M.persp(q.r.F,ASP,.05,2e3),c.view)}),rc=lens(cc,c0),rp=lens(pc,p0),it=this.item(f,rc,rp,t),L=this.rig(f,it,iShift(X));L.uSM=renderShadow([it],M.pt(it.m,[0,.25,.25]),1.25,L);
  P.fg.bind([0,0,0,0]);g.enable(g.DEPTH_TEST);g.depthFunc(g.LESS);g.depthMask(true);drawObjects([it],rc,rp,L,t);
  return{rt:composite({tex:this.out.tex,dep:this.out.tex[1]},P.fg,{dot:1,k:1-.12*u/* the ground this side of the door stood sharp and grainy before the streaked ground beyond it (890-908); what is seen through the door has no velocity here and stays as it is */,seed:floor(f),n:32,fuzz:mix(2.6,3,u),...(f<CANOPY.A+40?{over:rt=>I.steam.veil(rt,X,0,van(cc.vp),1-sstep(0,40,f-CANOPY.A)),post:rt=>I.steam.veil(rt,X,1,van(cc.vp),1-sstep(0,40,f-CANOPY.A))}:{})}),grade:gr};}};
const D3=(r,g,b)=>D(r,g,b);
// The far trees are pictures that stand in full light; the grown ones have the light of their place (38l_a_trees.js: shade of the neighbours, sky between the crowns, light through the leaves). At the change from one to the other a tree
// went from dull to bright or from light to dark in five pictures. So the picture of a tree takes on the light of its place too, little by little over the last ninety metres before the change (uPl: from, to), with the same numbers.
// What is left between the two was measured tree by tree at the change (GAIN: place of the tree -> red, green, blue of the grown one divided by its picture); a tree that is not in the list keeps 1.
var TREELIGHT={GAIN:{},key:q=>Math.round(q[0]*10)+','+Math.round(q[2]*10),
 mesh(){return this.m||=(()=>{const L=CANOPY.wood().list,o=new Float32Array(L.length*14);L.forEach((l,i)=>{const g=this.GAIN[this.key(l)]||[1,1,1];for(let k=0;k<11;k++)o[i*14+k]=k===4&&l[4]>11?7+(l[4]-12)%3:k===9?max(0,l[k]):l[k];for(let k=0;k<3;k++)o[i*14+11+k]=g[k];});return new Mesh(new Float32Array([-.5,-.5,.5,-.5,-.5,.5,.5,.5]),[2],[0,1,2,1,3,2],o,[4,4,3,3]);})();},
 decl:`flat in vec3 vGn;uniform vec3 uEye;uniform vec2 uPl;const float TL_S=.70,TL_E=.44,TL_G=.09,TL_K=1.22;`+FIRWOOD.LIGHT,
 // the thin tip of a fir was lost in the small picture, and between its twigs there was no gap
 cover:`pw=uPl.y>0.?1.-smoothstep(uPl.x,uPl.y,vD):0.,al=clamp((s.b-mix(.46,mix(.66,.22,smoothstep(.55,.95,vQ.y)),pw))/w+.5,0.,1.);`,
 at:`float TL_M=vI.x<4.5?mix(.087,.153,vI.y):mix(.155,.265,vI.y);/* evened out, the sun on a crown is the mean of its picture: neither paler nor darker than before */vec4 pl=vec4(1.,0.,1.,1.);if(pw>0.){float hh=vQ.y,H_=vF.z;bool co=vI.x<6.5||vI.x>10.5;vec3 c0=vW+vec3(0.,hh*H_,0.),v0=normalize(uEye-vec3(0.,0.,uSh)-c0),r0=normalize(cross(vec3(0.,1.,0.),v0));
 float R_=H_*(co?.20*(1.-hh)+.01:.24*sqrt(clamp(1.22-hh*1.2,0.,1.))),x0=(vQ.x-.5)*H_*.6;vec3 p0=c0+r0*x0+v0*(sqrt(max(R_*R_-x0*x0,0.))+.7);pl.rgb=air(p0);pl.w=sunSee(p0+uSunD*(R_*1.2+.8),.5);}`,
 col:`sky*=mix(1.,pl.r*TL_K,pw);vec3 S0=mix(uTc[0],uTc[1],min(1.,vI.z+(vI.x>6.5&&vI.x<10.5?.10:0.)*pw)),S1=mix(S0,mix(S0,uTc[1],.65)*vec3(1.12,1.10,.50)*.86,.8*pw);vec3 c=S1*sun*vI.w*(vI.x<6.5?1.-.10*pw:1.)+S0*pl.g*TL_G*pw+`};
