// ---------- the letter (the one flight only, film pictures 5532-5790): before she pulls up over the town she sinks to the left side of the red car, slips one arm out of her backpack, lets it swing round to her lap (39pa_satchel.js),
// opens it, draws out a sealed letter (39pb_envelope.js) and hands it to the driver at full speed (39pe_driver.js). He tucks it away unopened and gives her a thumbs up; the bag goes back on her back as she climbs ----------
// p: picture of the film (in the lap 5400 + LAP.j, after it scene picture + 4753). Everything is a pure function of p, so the pose of half a picture before (motion blur) comes from the same numbers.
// Places: car = metres in the frame of the red car (x right, y up, -z ahead, 0 on the road under the rear axle), kept level: the car may roll and tremble, the eye does not. her = the space in which she sits on the broom (24_rig.js).
const FIVE=(()=>{
 const A=5530,B=5802,GIVE=5692,LET=5702,TUCK=5721,n_=V.norm,DEG=PI/180,g5=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*t*(t*(t*6-15)+10);},hump=(a,b,c,d,x)=>g5(a,b,x)*(1-g5(c,d,x)),bell=(c,w,x)=>exp(-(((x-c)/w)**2)),key=(K,p)=>spline(K,p),I4=M.id();
 const F={A,B,GIVE,LET,TUCK,on:false,p:0,LAB:null};
 const ortho=(a,b)=>{a=n_(a);return[a,n_(V.mad(b,a,-V.dot(a,b)))];};

 // ================= the ways of the eye and of her =================
 // the eye: place, and the point it looks at (car)
 const EYE=[[5536,.90,1.95,.10,-.92,1.36,-2.40],[5556,.82,1.76,-.56,-.83,1.21,-2.54],[5652,.80,1.72,-.62,-.83,1.20,-2.54],[5682,.77,1.62,-.92,-.78,1.22,-2.54],[5759,.79,1.62,-.90,-.78,1.25,-2.54],[5775,.86,2.00,.20,-.62,1.90,-2.6],[5786,.92,2.10,.9,-.5,2.42,-2.6],[5800,1.0,2.18,1.5,-.5,2.9,-2.6]];
 // the pictures in which her arm is up and the eye looks under it: the even edge of the sleeves (it ends before the arm comes down on the bag, which would press a nick into it), and the soft shadow on her collar
 const under=p=>hump(5659,5671,5718,5728,p),near=p=>hump(5659,5671,5730,5742,p),/* her far sleeve, seen through the gap under her arm: its even edge stays until the bag sits */far=p=>hump(5659,5671,5771,5780,p);
 const eyeW=p=>g5(5532,5574,p)*(1-g5(5755,5801,p));
 // she: the place of the broom under her (car), heading (right +), nose up, bank (right +), degrees
 const HER=[[5534,-1.50,1.24,-1.90,4,-3,-1],[5550,-1.40,1.12,-2.15,3,-2,0],[5568,-1.32,1.02,-2.38,2,-1,1],[5610,-1.29,1.00,-2.46,1,0,3],[5655,-1.28,.99,-2.53,1,0,3],[5676,-1.21,.95,-2.61,0,0,5],[5694,-1.115,.92,-2.67,0,0,9],[5706,-1.16,.94,-2.67,0,1,6],[5722,-1.27,1.03,-2.62,-1,2,1],[5742,-1.32,1.10,-2.62,-1,4,-2],[5757,-1.32,1.12,-2.62,-1,5,-2],[5770,-1.18,1.40,-2.15,3,11,-6],[5784,-.85,1.90,-1.45,7,12,-3],[5800,-.50,2.46,-.65,7,12,-3]];
 const herW=p=>g5(5532,5570,p)*(1-g5(5757,5799,p));
 const level=c=>{const h=n_([c[8],0,c[10]]);return M.basis([h[2],0,-h[0]],[0,1,0],h,[c[12],c[13],c[14]]);};
 const turn3=m=>[...m.slice(0,12),0,0,0,1];
 // from the old place to the new one, by w: where the old one is without the climb (m0) says how far it is to go, so that the climb (m) goes on underneath
 const toward=(m,m0,T,w)=>{if(w<=0)return m;const R=M.mul(M.mul(turn3(m),M.invRigid(turn3(m0))),unquat(slerp(quat(m0),quat(T),w),[0,0,0]));for(let i=12;i<15;i++)R[i]=m[i]+w*(T[i]-m0[i]);return R;};
 const eyeAt=(L,p)=>{const k=F.LAB||key(EYE,p),e=k.slice(0,3),z=n_(V.sub(e,k.slice(3,6))),x=n_(V.cross([0,1,0],z));return M.mul(L,M.basis(x,V.cross(z,x),z,e));};
 const herAt=(L,p)=>{const k=key(HER,p);return M.mul(L,M.mul(M.tr(k[0],k[1]+.008*sin(p*.19),k[2]),M.mul(M.ry(-k[3]*DEG),M.mul(M.rx(k[4]*DEG),M.rz(-k[5]*DEG)))));};

 // ================= a way through places that may themselves move =================
 // rows {p, m: matrix that carries the row's own space into the common one, x: place, q: turn, c: what it touches}. Between two rows that touch the same thing it stays on it; before and after a touch it comes to rest against the thing
 const flow=(R,p)=>{let i=0;while(i<R.length-2&&R[i+1].p<=p)i++;const a=R[i],b=R[i+1],u=clamp((p-a.p)/(b.p-a.p)),X=r=>r.X||=M.pt(r.m,r.x),Q=r=>r.Q||=quat(M.mul(turn3(r.m),r.r));if(a.c&&a.c===b.c){const t=u*u*(3-2*u);return{x:M.pt(a.m,V.mix(a.x,b.x,t)),q:slerp(quat(M.mul(turn3(a.m),a.r)),quat(M.mul(turn3(a.m),b.r)),t)};}
  const h=b.p-a.p,z=R[i-1],y=R[i+2],near=(q,o)=>q.reduce((s,v,k)=>s+v*o[k],0)<0?q.map(v=>-v):q,qa=Q(a),qb=near(Q(b),qa),sl=(r,o,f)=>!o||r.c?null:f,ma=a.c||!z?null:1,mb=b.c||!y?null:1,u2=u*u,u3=u2*u;
  const H=(pa,pb,pz,py)=>pa.map((v,k)=>{const d0=ma?(pb[k]-pz[k])/(b.p-z.p)*h:0,d1=mb?(py[k]-pa[k])/(y.p-a.p)*h:0;return(2*u3-3*u2+1)*v+(u3-2*u2+u)*d0+(3*u2-2*u3)*pb[k]+(u3-u2)*d1;});
  const q=H(qa,qb,ma?near(Q(z),qa):qa,mb?near(Q(y),qb):qb),l=Math.hypot(...q);return{x:H(X(a),X(b),ma?X(z):X(a),mb?X(y):X(b)),q:q.map(v=>v/l)};};

 // ================= the letter =================
 // its own space (39pb): x along it, y to the edge the flap hangs from, z out of the side with the seal. Her hand holds the end -x, thumb on top (HERS: seen from there); his the lower long edge -y, fingers under it, thumb on top, near the seal
 const sheet=(x,z,c)=>{[x,z]=ortho(x,z);return M.basis(x,V.cross(z,x),z,c);},HERS=[-1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1];
 const MEET=[-.418,1.362,-2.702],meet=p=>sheet([.75,-.26+.02*sin(p*.31),-.62],[.66,.44,.60],(t=>[MEET[0]+.003*sin(p*.7)+.86*t,MEET[1]+.005*sin(p*.42)-.36*t,MEET[2]+.003*sin(p*.6+1)+.36*t])(/* he pulls a little; she does not let go yet */.010*g5(5695,5698,p)-.004*g5(5698,5701,p)));
 // in her hand (a fingers, b palm, c thumb side; millimetres -> metres), and the hand from the letter
 const INH=[.136,.030,.0319],heldBy=(W,a,b)=>{const c=V.cross(a,b);return M.basis(V.mul(a,-1),V.mul(b,-1),c,V.mad(V.mad(V.mad(W,a,INH[0]),b,INH[1]),c,INH[2]));};
 const handOf=f=>{const a=V.mul(f.slice(0,3),-1),b=V.mul(f.slice(4,7),-1),c=f.slice(8,11);return{x:V.mad(V.mad(V.mad(f.slice(12,15),a,-INH[0]),b,-INH[1]),c,-INH[2]),r:M.basis(a,b,c,[0,0,0])};};

 // ================= how she sits =================
 // picture | aside (right +), leaning forward, turned (right shoulder ahead +), head: to the right, up, aslant; shoulders lifted
 const SIT=[[5550,0.0,0.66,0.0,0.05,0.405,0.0,0.0],[5558,0.05,0.62,-0.02,-0.12,0.335,-0.03,0.004],[5566,0.03,0.60,0.16,-0.2,0.25,-0.04,0.016],[5575,0.02,0.60,0.2,-0.05,0.247,0.0,0.01],[5586,0.1,0.62,0.04,0.42,0.225,0.05,0.0],[5598,0.11,0.62,-0.1,0.7,0.097,0.08,-0.004],[5612,0.04,0.64,-0.02,0.62,-0.01,0.06,0.0],[5622,0.05,0.65,-0.03,0.6,-0.057,0.06,0.004],[5640,0.07,0.68,-0.04,0.58,-0.105,0.08,0.008],[5652,0.05,0.64,0.0,0.56,0.015,0.06,0.006],[5662,0.06,0.62,0.02,0.74,0.2,0.05,0.002],[5672,0.12,0.66,0.06,1.02,0.285,0.06,0.002],[5686,0.31,0.7,0.13,0.98,0.21,0.05,0.008],[5695,0.38,0.71,0.15,0.96,0.192,0.06,0.01],[5705,0.32,0.68,0.12,0.98,0.223,0.06,0.006],[5714,0.12,0.64,0.0,0.88,0.205,0.06,0.0],[5722,0.05,0.63,-0.08,0.80,0.16,0.05,0.0],[5734,0.02,0.64,0.04,1.18,0.19,0.06,0.006],[5744,0.0,0.63,0.12,1.30,0.19,0.07,0.01],[5757,0.0,0.64,0.12,1.26,0.22,0.06,0.01],[5771,0.0,0.66,0.02,0.1,0.425,0.0,0.0]];
 const sitW=p=>g5(5536,5556,p)*(1-g5(5760,5788,p)),SEAT=[0,.012,.452];
 // elbows: where they go. right | left
 const ELBOW=[[5560,.75,-.10,.55,-.75,-.10,.55],[5567,.75,-.10,.55,-.80,.25,.60],[5578,.75,-.10,.55,-.80,.00,.60],[5588,.80,.10,.45,-.75,-.10,.55],[5600,.90,.25,.35,-.75,-.10,.55],[5640,.90,.35,.35,-.75,-.10,.55],[5656,.80,-.25,.50,-.75,-.10,.55],[5672,.60,-.70,.35,-.75,-.10,.55],[5694,.35,-.85,.35,-.75,-.10,.55],[5708,.75,-.35,.45,-.75,-.10,.55],[5722,.90,.20,.40,-.75,-.10,.55],[5740,.75,-.10,.55,-.80,.10,.60],[5760,.75,-.10,.55,-.75,-.10,.55]];
 const sit=p=>{const k=key(SIT,p),e=key(ELBOW,p),br=sin(p*.21);return{seat:SEAT,side:k[0],lean:k[1]+.006*br,twist:k[2],hyaw:k[3],hpitch:k[4]+.008*sin(p*.17)-.15*bell(5748.5,3.2,p)+.03*bell(5755,3,p),hroll:k[5],shrug:k[6]+.0015*br,gripL:[0,-.010,.010],gripR:[0,-.010,-.060],poleR:e.slice(0,3),poleL:e.slice(3,6)};};

 // ================= the bag =================
 // its middle; picture, space (w: on her back, h: her space), place, turned to the right about the upright, top tilted outwards, aslant (degrees)
 const C0=[0,.35,.175],BAG=[[5540,'w'],[5570,'w'],[5580,'h',.085,.345,.485,22,-28,6],[5590,'h',.240,.285,.430,62,-10,10],[5601,'h',.290,.255,.265,90,4,4],[5611,'h',.225,.180,.145,103,9,-2],[5617,'h',.222,.168,.140,102,10,-2,'l'],[5668,'h',.222,.168,.140,102,10,-2,'l'],[5684,'h',.246,.140,.225,99,3,-2,'l'],[5702,'h',.246,.140,.225,99,3,-2,'l'],[5711.5,'h',.254,.160,.150,101,8,-2,'l'],[5720.5,'h',.254,.168,.146,101,8,-2],[5727,'h',.290,.255,.255,90,3,4],[5733,'h',.245,.300,.430,58,-14,9],[5740,'h',.080,.350,.492,16,-29,6],[5747,'w'],[5790,'w']];
 const place=k=>M.mul(M.tr(k[0],k[1],k[2]),M.mul(M.ry(k[3]*DEG),M.mul(M.rx(k[4]*DEG),M.rz(k[5]*DEG))));
 const bagAt=(p,T)=>{const R=BAG.map(k=>k[1]==='w'?{p:k[0],m:T,x:C0,r:I4,c:'w'}:{p:k[0],m:I4,x:k.slice(2,5),r:turn3(place(k.slice(2,8))),c:k[8]}),f=flow(R,p),z=s=>s>0?exp(-s/5)*sin(s*.62):0;
  const q=M.mul(unquat(f.q,f.x),M.mul(M.rx((5*z(p-5612)-9*z(p-5746.5))*DEG),M.rz((3*z(p-5613)+4*z(p-5747.5))*DEG)));q[13]-=.012*z(p-5611)+.013*z(p-5746);return M.mul(q,M.tr(-C0[0],-C0[1],-C0[2]));};
 // how far the lid is turned
 const LID=[[5618,0],[5621,.12],[5626,.95],[5630.5,1.85],[5634,2.95],[5638,4.62],[5640.5,4.42],[5643.5,4.60],[5713,4.60],[5714.8,3.95],[5717.4,2.10],[5720.8,.45],[5722.8,.0]],lid=p=>p<=5618||p>=5722.8?0:max(0,key(LID,p)[0]);
 const lidM=t=>{const c=cos(t),s=sin(t),Y=SATCHEL.HY,Z=SATCHEL.HZ;return[1,0,0,0,0,c,-s,0,0,s,c,0,0,Y-c*Y-s*Z,Z+s*Y-c*Z,1];};
 // the letter in the bag, before she has it: upright on its short end, the seal towards her
 const INBAG=sheet([-.36,.93,0],[0,0,-1],[.004,.357,.175]);

 // ================= her hands =================
 // bends of the fingers (39pd_hands.js): round the stick | at ease | open | laid on the bag | paper between thumb and first finger | the same, just let go
 const H_={stick:[58,58,26,0,60,60,28,0,62,62,30,0,64,60,30,0,30,18,8,14,10],ease:[16,18,10,1,22,22,12,0,28,26,14,0,34,30,16,-1,6,10,6,8,4],open:[6,8,4,4,9,10,6,1,13,13,8,-2,18,17,10,-5,-4,-4,2,4,0],lay:[22,20,10,3,24,24,12,1,27,28,14,-1,31,30,15,-4,2,6,4,8,2],
  pinch:[38,38,14,2,44,41,15,0,49,44,17,-1,54,46,19,-2,13,9,8,14,15],loose:[24,24,10,3,30,29,12,0,36,33,14,-2,42,36,16,-3,2,-4,4,8,2]};
 const fingers=(K,p)=>{let i=0;while(i<K.length-2&&K[i+1][0]<=p)i++;const a=H_[K[i][1]],b=H_[K[i+1][1]],u=(p-K[i][0])/(K[i+1][0]-K[i][0]);/* the little finger a little before the others */return a.map((v,k)=>{const q=k<16?k>>2:4,t=K[i][2]?clamp(u*2-.25*(q===4?0:q+1)):clamp(u*1.24-.08*(q===4?0:3-q));/* 1: they open one after the other, the thumb first */return mix(v,b[k],t*t*(3-2*t));});};
 const gripOf=(s,g)=>{const J=RIGDATA,h=J['ha'+s],G=s==='L'?-1:1,a0=n_([G*.16,-.88,-.42]),c=n_(V.mad([0,0,-1],a0,a0[2])),b=V.mul(V.cross(c,a0),G),a=a0;/* as RIG lays it round the stick */const e=V.sub(J['gc'+s],J['wr'+s]),l=[V.dot(e,h.slice(0,3)),V.dot(e,h.slice(4,7)),V.dot(e,h.slice(8,11))];
  return{x:V.mad(V.mad(V.mad(g,a,-l[0]),b,-l[1]),c,-l[2]),a,b};};
 const row=(p,m,x,a,b,c)=>{[a,b]=ortho(a,b);return{p,m,x,r:M.basis(a,b,V.cross(a,b),[0,0,0]),c};};
 // right hand: stick, handle of the bag, edge of the lid, into the bag, the letter out, up before her, over to him; back to the lid, the handle, the stick
 const FR=[[5583,'stick'],[5590,'ease'],[5596,'lay'],[5612,'lay'],[5617,'ease'],[5630,'ease'],[5637,'open'],[5643,'loose'],[5645,'loose'],[5648,'pinch'],[LET-.5,'pinch',1],[LET+4.5,'loose'],[LET+8,'open'],[5716,'ease'],[5722,'lay'],[5727,'lay'],[5731,'ease'],[5737,'ease'],[5742,'stick']];
 const rightHand=(p,S)=>{const{T,M:B,lid:t,C}=S,g=gripOf('R',sit(p).gripR),hand=(q,m,f,c)=>{const h=handOf(f);return{p:q,m,x:h.x,r:h.r,c};};
  // the palm on the outer side of the bag, to lead it round; the edge of the lid on the side of the first finger (k: along the hand, out of the palm, to the thumb)
  const side=[[-.062,.380,.300],[.87,-.32,.36],[.30,-.12,-.93]],/* fingertips over the edge of the lid, l from its seam: she fetches it from behind the bag and throws it over */back=(q,a,b,l,o=[0,0,0])=>{[a,b]=ortho(a,b);const w=V.cross(a,b),T=min(t,2.9),g=T-.7+.5*sstep(.3,1.9,T),e=M.pt(B,[.045,.474+l*sin(g),.150+l*cos(g)]);return{p:q,m:M.tr(...e),x:V.add(o,V.mad(V.mul(a,-.120),b,-.037)),r:M.basis(a,b,w,[0,0,0]),c:'d'};},side0=[[-.025,.462,.293],[.48,-.83,.28],[.16,-.22,-.96]],E=M.pt(M.mul(B,lidM(t)),[.012,.394,.262]),at=(q,a,b,k,c)=>{[a,b]=ortho(a,b);const w=V.cross(a,b);return{p:q,m:M.tr(...E),x:V.mad(V.mad(V.mul(a,-k[0]),b,-k[1]),w,-k[2]),r:M.basis(a,b,w,[0,0,0]),c};};
  const show=sheet([-.10,-.12,.98],[.50,.80,.34],[.235,.425,-.010]),out=sheet([.02,.58,.80],[-.75,.45,-.35],[.262,.345,.080]),up=(q,d)=>hand(q,B,M.mul(M.tr(...V.mul(INBAG.slice(0,3),d)),INBAG));
  return flow([row(5560,I4,g.x,g.a,g.b,'s'),row(5585,I4,g.x,g.a,g.b,'s'),row(5592,I4,[.325,.215,.06],[-.05,-.42,-.90],[-.92,-.35,.10]),row(5600,B,...side0,'h'),row(5612,B,...side,'h'),at(5620,[.12,-.20,-.97],[-.97,-.10,-.10],[.102,.060,.037],'l'),at(5629.5,[-.03,-.23,-.97],[-.84,-.50,.22],[.102,.036,.037],'l'),
   row(5633.5,B,[-.105,.625,.225],[.80,-.55,.20],[-.62,-.78,.0]),row(5637.5,B,[-.075,.612,.212],[.55,-.83,.10],[-.83,-.55,.05]),hand(5643.5,B,INBAG,'e'),hand(5648,B,INBAG,'e'),up(5652,.095),hand(5656,I4,out),hand(5663,I4,show),hand(5669,I4,sheet([-.35,-.13,.93],[.36,.86,.36],[.290,.405,-.040])),/* from the front and above it comes to lie on his fingers */hand(5686,C,M.mul(M.mul(M.tr(-.044,.022,.022),meet(p)),HERS)),hand(GIVE-1,C,M.mul(meet(p),HERS),'m'),hand(LET,C,M.mul(meet(p),HERS),'m'),
   {...hand(LET+3.5,C,M.mul(M.mul(M.tr(-.012,.008,.004),meet(p)),HERS)),c:0},row(5709.5,I4,[.325,.375,.03],[.20,-.05,-.95],[-.60,-.65,-.35]),row(5711.8,I4,[.310,.430,.150],[-.25,-.25,-.93],[-.35,-.88,.25]),back(5714.4,[-.78,-.40,-.48],[-.35,-.88,.20],.105,[.055,.020,-.020]),back(5716.2,[-.70,-.42,-.58],[-.40,-.88,.20],.160,[.045,.010,-.020]),back(5717.4,[-.50,-.40,-.77],[-.45,-.85,.20],.165,[.022,.004,-.010]),back(5718.9,[-.20,-.35,-.91],[-.55,-.80,.25],.155),at(5721,[.08,-.38,-.92],[-.70,-.68,.25],[.115,.056,.0],'d'),row(5724.8,B,...side,'h'),row(5727,B,...side0,'h'),row(5730.3,I4,[.402,.312,.205],[.10,-.62,-.78],[-.92,-.35,.15]),row(5734,I4,[.27,.21,.06],[-.10,-.50,-.86],[-.90,-.40,.15]),row(5743,I4,g.x,g.a,g.b,'s'),row(5790,I4,g.x,g.a,g.b,'s')],p);};
 // her right elbow: where the hand goes on from the lower arm with the least bend at the wrist, not lifted above the shoulder, not inside her or the bag; worked out once for all pictures, and smooth from one to the next
 let bows=null;const elbow=p=>{bows||=(()=>{const a=5586,n=157,K=48,J=RIGDATA,l1=V.len(V.sub(J.elR,J.shR)),l2=V.len(V.sub(J.wrR,J.elR)),D=[],C=[];
   for(let i=0;i<n;i++){const s=stage(a+i,1),h=s.R,R=unquat(h.q,[0,0,0]),sh=M.pt(RIG.pose({...s.P,handR:hold(h)})[5],J.shR),d=V.sub(h.x,sh),l=min(V.len(d),(l1+l2)*.99),u=n_(d),A_=(l1*l1-l2*l2+l*l)/(2*l),q=sqrt(max(0,l1*l1-A_*A_)),I=M.invRigid(s.T),IB=M.invRigid(s.M),through=(...q)=>q.reduce((m,v)=>{const t=M.pt(IB,v),d=min(.165-abs(t[0]),.205-abs(t[1]-.345),.130-abs(t[2]-.180));return m+(d>0?(d/.03)**2+d/.02:0);},0),/* nor her own trunk and shoulder */own=(...q)=>q.reduce((m,v)=>{const t=M.pt(I,v),d=min(.185-abs(t[0]),.545-t[1],t[1]-.05,.120-abs(t[2]));return m+(d>0?(d/.03)**2+d/.02:0);},0),x=n_(V.cross(u,V.norm([.2,.1,-1]))),y=V.cross(x,u);D.push([]);C.push([]);
    for(let k=0;k<K;k++){const w=k/K*TAU,o=V.add(V.mul(x,cos(w)),V.mul(y,sin(w))),e=V.mad(V.mad(sh,u,A_),o,q),t=M.pt(I,e),b=Math.acos(clamp(V.dot(n_(V.sub(h.x,e)),R.slice(0,3)),-1,1))/DEG;D[i].push(o);C[i].push((b/40)**2+(max(0,.17-t[0])/.05)**2+(max(0,e[1]-sh[1]-.02)/.095)**2+.25*(1+o[1])+.3*(1-o[0])+own(V.mix(h.x,e,.25),V.mix(h.x,e,.5),V.mix(h.x,e,.75),e)+through(e,V.mix(sh,e,.6),V.mix(h.x,e,.5),V.mix(h.x,e,.75)));}}
   for(let i=1;i<n;i++){C[i].from=[];const o=C[i].slice();for(let k=0;k<K;k++){let b=1e9,f=0;for(let g=-4;g<=4;g++){const z=(k+g+K)%K,c=C[i-1][z]+.35*g*g*.25;if(c<b){b=c;f=z;}}C[i][k]=o[k]+b;C[i].from[k]=f;}}
   let k=C[n-1].indexOf(min(...C[n-1]));const P=[];for(let i=n-1;i>=0;i--){P[i]=D[i][k];if(i)k=C[i].from[k];}
   return P.map((_,i)=>{let v=[0,0,0];for(let g=-8;g<=8;g++)v=V.mad(v,P[clamp(i+g,0,n-1)],exp(-g*g/14));return n_(v);});})();const u=clamp(p-5586,0,155.999),i=floor(u);return n_(V.mix(bows[i],bows[i+1],u-i));};
 // left hand: off the stick, elbow back, down and out of the strap, back to the stick; later through it again
 const FL=[[5554,'stick'],[5560,'ease'],[5568,'ease'],[5574,'open'],[5580,'ease'],[5588,'stick'],[5741,'stick'],[5746,'ease'],[5752,'open'],[5758,'ease'],[5766,'stick']];
 const leftHand=p=>{const g=gripOf('L',sit(p).gripL),S=(q,c)=>row(q,I4,g.x,g.a,g.b,c),b=[.95,.05,.25];return flow([S(5540,'s'),S(5555,'s'),row(5562,I4,[-.235,.20,.13],[-.05,-.70,-.70],b),row(5569,I4,[-.290,.215,.335],[-.10,-.90,.10],b),row(5575,I4,[-.245,.105,.400],[.05,-.98,.15],b),row(5582,I4,[-.200,.12,.14],[.10,-.70,-.70],b),S(5590,'s'),S(5741,'s'),row(5749.5,I4,[-.235,.13,.30],[-.05,-.90,-.2],b),row(5754,I4,[-.285,.22,.33],[-.10,-.85,-.2],b),row(5760,I4,[-.225,.18,.12],[.05,-.70,-.7],b),S(5768,'s'),S(5790,'s')],p);};
 const pinch=p=>hump(5645,5648,LET,LET+2.5,p),freeR=p=>p>5585&&p<5743,freeL=p=>p>5555&&p<5590||p>5741&&p<5768;

 // ================= everything of her at picture p, in her space =================
 let memo=[];const stage=(p,raw)=>{for(const m of memo)if(m.p===p)return m;const P={...RIG.DEF,...sit(p)};if(!raw&&freeR(p)){const w=hump(5585,5592,5737,5743,p);P.poleR=n_(V.mix(n_(P.poleR),elbow(p),w));}const S_=stage1(p,P);if(!raw){memo.unshift(S_);memo.length=min(memo.length,8);}return S_;},stage1=(p,P)=>{const T=RIG.pose({...P,ankL:[-.065,-.045,.411],ankR:[.065,-.025,.415]})[1],S={p,P,T,C:M.invRigid(herAt(I4,p))};S.M=bagAt(p,T);S.lid=lid(p);if(freeR(p))S.R=rightHand(p,S);if(freeL(p))S.L=leftHand(p);return S;};
 // the straps
 let falls=null;const SLIP=[[5558,0],[5563,.25],[5568,1.0],[5573,1.9],[5577,3.0]],SLIN=[[5748,3],[5751,2.3],[5755,1.2],[5760,.35],[5765,0]];
 const worn=p=>g5(5556,5562,p)*(1-g5(5762,5772,p)),straps=p=>falls||=SATCHEL.swing(5554,5774,q=>{const s=stage(q),J=RIGDATA,arm=(k,h)=>{const O=RIG.pose({...s.P,['hand'+k]:h&&hold(h)}),i=k==='L'?0:1,w=M.pt(O[10+i],J['wr'+k]);return[M.pt(O[4+i],J['sh'+k]),M.pt(O[6+i],J['el'+k]),w,V.mad(w,M.dir(O[10+i],J['ha'+k].slice(0,3)),.13)];};return{T:s.T,M:s.M,lid:s.lid,slack:g5(5606,5631,q)*(1-g5(5716.5,5727,q)),arm:{L:arm('L',s.L),R:arm('R',s.R)},slip:q<5650?q<=5558?0:key(SLIP,min(q,5577))[0]:q<5748?3:key(SLIN,min(q,5765))[0],w:q<5650?1-g5(5576,5578,q):g5(5746,5750,q),/* the bag on her back: a slack strap stays above its lower edge, not under the skirt */low:q<5650?-1:mix(-.25,.225,g5(5728,5737,q))};});
 const hold=(h,fx)=>({p:h.x,a:M.dir(unquat(h.q,[0,0,0]),[1,0,0]),b:M.dir(unquat(h.q,[0,0,0]),[0,1,0]),w:1,...(fx?{fx}:{})});
 const mixN=(a,b,w)=>typeof a==='number'?mix(a,b,w):a.map((v,i)=>mix(v,b[i],w));
 let tied=null;const act=(it,P,p)=>{const w=sitW(p);if(w<=0)return P;const S=stage(p),o={...P};for(const k in S.P)if(k in sit.k||k==='seat')o[k]=mixN(k==='hpitch'?P.hpitch??P.lean*.62:P[k]??RIG.DEF[k]??S.P[k],S.P[k],w);
  if(S.R){const k=fingers(FR,p),g=pinch(p);o.handR=hold(S.R,{k,flat:{n:[0,0,1],d:INH[2]*1e3,w:g}});}if(S.L)o.handL=hold(S.L,{k:fingers(FL,p)});
  if(p>5545&&p<5782){const T=RIG.pose({...o,handL:null,handR:null})[1],X={M:M.mul(T,M.mul(M.invRigid(S.T),S.M)),lid:S.lid,belt:hump(5572,5588,5734,5746,p)},s=worn(p);if(s>0){const R=SATCHEL.rest(),f=straps()(p);for(const[k,i]of[['L',0],['R',1]]){const a=f[k];if(s<1)for(let e=0;e<a.length;e++)a[e]=mix(R[i][e],a[e],s);X[k]=a;}}o.bagX=X;tied=s>0?X:null;}else tied=null;
  return o;};
 sit.k={side:1,lean:1,twist:1,hyaw:1,hpitch:1,hroll:1,shrug:1,gripL:1,gripR:1,poleR:1,poleL:1};

 // ================= the driver =================
 // his wrist: picture, space (c car, m the letter where they meet, e the letter in his hand), place, fingers point, palm looks
 // the letter lies on his fingers, his thumb on top of it
 const GRIPK=[[5690,30,.0150,.012,-.016,.006,-.037,24],[5705,30,.0150,.012,-.016,.006,-.037,24],[5716,34,.0150,.012,-.016,.004,-.034,10],[5790,34,.0150,.012,-.016,.004,-.034,10]];
 const grasp=p=>{const k=key(GRIPK,p);return DRIVER.hold(k[0],k[1],k[2],k[3],[9,6],k[4],k[5],k[6]);};
 const fromSheet=(X,g,off=[0,0,0],back=0/* the hand laid back, degrees */)=>{const h=M.mul(M.mul(X,M.invRigid(g.m)),M.rz(-back*DEG));return{x:V.add(h.slice(12,15),M.dir(h,off)),r:turn3(h)};};
 // the thumbs up: the elbow stays low in front of him, behind the helmet as we see it; only the lower arm stands up out of the cockpit, upright; wrist straight, the thumb in line with the arm, on her side; to us the four fingers rolled into the fist
 // a short friendly pump, once more smaller, the hand a little later than the arm; the car shakes it a little
 const ELUP=[-.134,.775,-2.744],thumbUp=p=>{const pu=q=>bell(5741,2.2,q)+.6*bell(5747.5,2.3,q),sh=.0025*sin(p*.9)+.0015*sin(p*2.1),e=V.add(ELUP,[0,.026*pu(p)+sh,.004*pu(p)]),f=n_([-.05-.02*pu(p-1.2),.97,.08+.05*pu(p-1.2)]),v=[.62,.0,.78],b=n_(V.mad(v,f,-V.dot(v,f))),c=V.cross(f,b),a=V.add(V.mul(f,cos(23*DEG)),V.mul(c,sin(23*DEG)));return[V.mad(e,f,DRIVER.L2),a,b];};
 const wrist=(p,Q)=>{const f=M.mul(Q||I4,meet(p)),at=(q,off,c,back)=>({p:q,m:I4,...fromSheet(f,grasp(5690),off,back),c}),w=(q,x,a,b,c)=>row(q,I4,x,a,b,c),wheel=[[-.128,.605,-2.835],[.10,.34,-.94],[.92,-.30,.10]],THUP=thumbUp(p),TURN=[[[.68,.0,.73]],[[.64,.0,.77]]];
  return flow([w(5640,...wheel,'w'),w(5654,...wheel,'w'),w(5659.5,[-.098,.745,-2.765],[.03,.86,-.50],[.92,.10,.08]),w(5664.5,[-.110,.990,-2.790],[-.03,.93,-.36],[.80,.32,.45]),w(5669.5,[-.180,1.212,-2.768],[-.20,.90,-.38],[.66,.55,.45]),w(5673.5,[-.265,1.254,-2.716],[-.42,.80,-.42],[.55,.68,.46]),at(5678.5,[.014,-.036,.046],0,8),at(5686,[.007,-.023,.030],0,8),at(5689,[.002,-.014,.009],0,4),at(GIVE-1,[0,0,0],'m'),at(LET,[0,0,0],'m'),
   w(5709,[-.200,1.228,-2.762],[-.26,.88,-.40],[.55,.55,.62]),w(5713.5,[-.112,1.000,-2.795],[.03,.95,-.30],[.42,.36,.83]),w(5717.5,[-.098,.745,-2.770],[.40,.86,-.32],[.30,.24,.92]),w(TUCK,[-.120,.590,-2.700],[.86,.32,-.35],[.25,.10,.95]),w(5725,[-.140,.600,-2.730],[.50,.70,-.45],[.65,-.05,.70]),w(5729,[-.150,.800,-2.715],[-.03,.97,.10],...TURN[0]),w(5732.5,[-.154,.950,-2.712],[.0,.97,.08],...TURN[1]),w(5736.5,...THUP,'t'),w(5765,...THUP,'t'),w(5770,[-.165,.930,-2.710],[-.03,.97,.10],...TURN[1]),w(5774,[-.155,.760,-2.715],[-.03,.95,.10],[.80,.05,-.60]),w(5781,...wheel,'w'),w(5800,...wheel,'w')],p);};
 // index finger, middle, ring, little finger: three joints each; spread. on the wheel | reaching | open under the letter | on the paper | holding it against the palm
 const GL={wheel:[74,86,50,78,92,56,82,94,58,84,92,58,0],reach:[34,36,20,38,42,23,43,48,26,48,52,28,.25],fist:[80,102,58,83,104,60,85,104,60,85,100,58,-.35],open:[24,17,10,28,23,13,32,29,16,36,34,19,.3]};
 const GLK=[[5655,'wheel'],[5664,'reach'],[5675,'open'],[5721,'open'],[5729,'fist'],[5766,'fist'],[5779,'wheel']];
 const THUMB=[[5658,.72,.62,-.30,40,0],[5667,.70,.45,-.52,14,0],[5677,.70,.58,-.42,2,0],[5719,.70,.58,-.42,2,0],[5724,.62,.30,-.72,20,0],[5731,.87,-.02,-.47,-6,.013],[5766,.87,-.02,-.47,-6,.013],[5777,.72,.62,-.30,40,0]];
 // where his elbow goes: low beside the wheel; as soon as the hand is up always the same way, forward and a little in, so that the arm never turns over
 const ELB=[[5653,-.19,-.78,-.59],[5658,-.10,-.75,-.66],[5663,-.02,-.62,-.78],[5669,.25,-.45,-.85],[5708,.25,-.45,-.85],[5712,.16,-.58,-.80],[5717,-.10,-.75,-.66],[5721,-.30,-.80,-.50],[5725,-.30,-.80,-.50],[5729,-.02,-.10,-.99],[5735,.03,.34,-.94],[5766,.03,.34,-.94],[5772,-.02,-.20,-.98],[5780,-.19,-.78,-.59]];
 const elbowTo=p=>n_(key(ELB,p));
 // the helmet: he hears her, looks up at her; down at the hand, at the letter; up again with a nod
 const HEAD=[[5646,0,0,0,0],[5650,-2,-2,0,0],[5658,40,8,4,.008],[5662,56,13,5,.010],[5669,60,13,5,.006],[5676,60,13,5,.0],[5688,57,8,5,.0],[5701,58,10,5,.002],[5708,44,8,4,.016],[5713,24,-9,5,.026],[5719,18,-13,5,.024],[5726,50,10,5,.016],[5734,62,13,6,.029],[5768,62,14,6,.029],[5778,8,2,1,.006],[5786,0,0,0,0]];
 // the hand goes on from the lower arm: beyond 26 degrees of bend it turns back towards it, except on the wheel and where it holds the letter together with her
 const calm=(w,p,up)=>{const R=unquat(w.q,[0,0,0]),free=g5(5656,5662,p)*(1-g5(5672,5678,p))+.7*hump(LET+3,LET+7,5772,5780,p);if(free<=0)return R;const J=DRIVER.bones({p:w.x,a:R.slice(0,3),b:R.slice(4,7),pole:elbowTo(p),up,f:Array(12).fill(0),s:0,t:[1,0,0,0],h:[0,0,0]}),d=J[3].slice(4,7),a=R.slice(0,3),x=Math.acos(clamp(V.dot(a,d),-1,1))/DEG,over=max(0,x-26),cut=over*over/(over+14)*free*DEG,ax=V.cross(a,d),l=V.len(ax);if(cut<=0||l<1e-4)return R;const h=sin(cut/2)/l;return M.mul(unquat([...V.mul(ax,h),cos(cut/2)],[0,0,0]),R);};
 // his arm goes up through the opening of the halo, the elbow in front, then out over the bar, and back the same way (bar: x -.30, y .88)
 const driver=(p,Q)=>{const w=wrist(p,Q),lift=(1.52+.07*hump(5684,5691,5702,5707,p))*hump(5655,5667,5709,5720,p)+.25*hump(5724,5734,5766,5777,p),R=calm(w,p,lift);let i=0;while(i<GLK.length-2&&GLK[i+1][0]<=p)i++;const u=clamp((p-GLK[i][0])/(GLK[i+1][0]-GLK[i][0])),f=GL[GLK[i][1]].map((v,k)=>{const t=clamp(u*1.2-.066*floor(k/3));return mix(v,GL[GLK[i+1][1]][k],t*t*(3-2*t));}),H=grasp(p),hw=g5(5686,GIVE,p)*(1-g5(TUCK,TUCK+4,p)),wh=0,h=key(HEAD,p),t=key(THUMB,p),Z=(a,b,w)=>a.map((v,k)=>mix(v,b[k],w));
  return{p:w.x,a:R.slice(0,3),b:R.slice(4,7),pole:elbowTo(p),up:lift,f:Z(Z(f,H.f,hw),GL.wheel,wh).slice(0,12),s:f[12]*(1-.75*hw)*(1-wh),t:Z(Z(t,[...H.t,0],hw),THUMB[0].slice(1),wh),h:[h[0],h[1]+13*(-bell(5707,2.0,p)+.25*bell(5710.5,1.8,p))+9*(-bell(5740,2.5,p)+.25*bell(5744.5,2.3,p)),h[2],h[3]],j:.004*sin(p*1.7)+.003*sin(p*2.9)};};
 // the letter in his hand (car)
 const inHis=(p,Q)=>{const w=driver(p,Q),[a,b]=ortho(w.a,w.b);return M.mul(M.basis(a,b,V.cross(a,b),w.p),grasp(p).m);};
 const inCar=c=>c&&c.five?M.mul(M.invRigid(c.five.car),c.five.L):null;

 // ================= the letter between them =================
 const inHer=(P,m)=>{const O=RIG.pose(P),q=O[BONE.haR],h=RIGDATA.haR;return M.mul(m,M.mul(heldBy(M.pt(q,RIGDATA.wrR),M.dir(q,h.slice(0,3)),M.dir(q,h.slice(4,7))),HERS));};
 // place of the letter in the world at p. q: {L, car} of the camera of that moment
 const letterAt=(P,m,q,p)=>{if(p<5648)return M.mul(m,M.mul(P.bagX.M,M.mul(INBAG,HERS)));const g=g5(GIVE,LET,p);let X=null;if(g>0)X=M.mul(q.car,inHis(p,M.mul(M.invRigid(q.car),q.L)));if(g>=1)return X;const Y=inHer(P,m);return g>0?unquat(slerp(quat(Y),quat(X),g),[0,1,2].map(i=>mix(Y[12+i],X[12+i],g))):Y;};
 const paper=(P,m,q,p)=>({m:letterAt(P,m,q,p),p,side:g5(5645,5648,p)*(1-g5(LET-1,LET+1.5,p)),low:g5(GIVE-1,GIVE+1,p),wind:g5(5650,5656,p)*(1-.75*g5(5704,5713,p)),open:0,crack:0,lift:0,glow:0});
 const shown=p=>p>5619&&p<TUCK+1/* then it is deep behind the edge of the cockpit */;
 // where an arm is lifted high the edge of the sleeve would fray: single points of it hang on the body, their neighbours on the arm. Each point goes to the middle of those round it, and back a little, so that the sleeve keeps its width
 const SLEEVE={at(D){if(D.sleeve)return D.sleeve;const W=D.WF,I=D.S.idx,nb=new Map(),arm=i=>W[6*i+2]+W[6*i+3]+W[6*i+4]+W[6*i+5];for(let i=0;i<I.length;i+=3)for(let k=0;k<3;k++){const a=I[i+k];if(arm(a)<.30)continue;let s=nb.get(a);if(!s)nb.set(a,s=new Set());s.add(I[i+(k+1)%3]);s.add(I[i+(k+2)%3]);}
   for(const t of D.T)if(t.k!=='hem'&&t.k!=='neck')t.L.forEach((v,i)=>{if(nb.has(v))nb.set(v,new Set([t.L[(i+1)%t.L.length],t.L[(i+t.L.length-1)%t.L.length]]));});
   return D.sleeve=[...nb].map(([v,s])=>[v,[...s]]);},
  run(D,X,w){const l=this.at(D),B=new Float32Array(3*l.length);for(let r=0;r<24;r++){const k=(r&1?-.54:.52)*w;l.forEach(([v,s],i)=>{for(let c=0;c<3;c++){let m=0;for(const j of s)m+=X[3*j+c];B[3*i+c]=X[3*v+c]+k*(m/s.length-X[3*v+c]);}});l.forEach(([v],i)=>{X[3*v]=B[3*i];X[3*v+1]=B[3*i+1];X[3*v+2]=B[3*i+2];});}}};
 // the edge of each sleeve is one soft ring without points and corners; the cloth near it goes with it
 const CUFFS={at(D){if(D.cuffs)return D.cuffs;const R=D.RF;return D.cuffs=D.T.filter(t=>t.k.startsWith('cuff')).map(({L,k})=>{const near=[],b=k==='cuffL'?[2,4]:[3,5];for(let v=0;v<D.nf;v++){if(D.WF[6*v+b[0]]+D.WF[6*v+b[1]]<.3)continue;let d=.0036,q=-1;for(let i=0;i<L.length;i++){const j=3*L[i],e=(R[j]-R[3*v])**2+(R[j+1]-R[3*v+1])**2+(R[j+2]-R[3*v+2])**2;if(e<d){d=e;q=i;}}if(q>=0)near.push([v,q,sstep(.060,.0,Math.sqrt(d))]);}return{L,near};});},
  run(D,X,w){for(const{L,near}of this.at(D)){const n=L.length;let A=new Float32Array(3*n),B=new Float32Array(3*n);for(let i=0;i<n;i++)for(let c=0;c<3;c++)A[3*i+c]=X[3*L[i]+c];
   // the first waves round the ring are its form, the rest are creases
   for(let c=0;c<3;c++){const o=new Float64Array(n);for(let h=0;h<4;h++){let u=0,v=0;for(let i=0;i<n;i++){const x=A[3*i+c],t=h*i/n*TAU;u+=x*Math.cos(t);v+=x*Math.sin(t);}u*=(h?2:1)/n;v*=2/n;for(let i=0;i<n;i++){const t=h*i/n*TAU;o[i]+=u*Math.cos(t)+(h?v*Math.sin(t):0);}}for(let i=0;i<n;i++)B[3*i+c]=mix(A[3*i+c],o[i],.9);}[A,B]=[B,A];
   for(let i=0;i<n;i++)for(let c=0;c<3;c++)B[3*i+c]=A[3*i+c]-X[3*L[i]+c];
   for(const[v,q,e]of near)for(let c=0;c<3;c++){let m=0,g=0;for(let z=-4;z<=4;z++){const h=e>.98?+(z===0):1;m+=h*B[3*((q+z+n)%n)+c];g+=h;}X[3*v+c]+=w*e*m/g;}}}};
 // the bag on her lap presses the skirt aside, the shortest way, sides mixed so that nothing jumps from one to another. The sleeve lies on it: its cloth gives way, evenly with what is round it
 const LAP_={run(D,X,O,w){const B=O[BONE.bag],I=M.invRigid(B),n=D.nf,W=D.WF,h=[.123,.150,.082],c=[0,.345,.180],hs=[.131,.146,.088],arm=i=>W[6*i+3]+W[6*i+5],
   // out of the box, along the mixed way
   out=(j,h,o,z0=c[2])=>{const x=X[j]+o[0],y=X[j+1]+o[1],z=X[j+2]+o[2],p=[0,1,2].map(k=>I[k]*x+I[4+k]*y+I[8+k]*z+I[12+k]-(k===2?z0:c[k])),e=p.map((v,k)=>h[k]-abs(v));if(e[0]<=0||e[1]<=0||e[2]<=0)return null;const q=e.map(v=>1/(v*v+1e-7)),l=Math.hypot(...q);return{p,e,q:q.map(v=>v/l),m:min(...e)};},
   turn=v=>[0,1,2].map(k=>B[k]*v[0]+B[4+k]*v[1]+B[8+k]*v[2]);
   for(let i=0;i<n;i++){const a=arm(i);if(a>.45)continue;const j=3*i,r=out(j,h,[0,0,0]);if(!r)continue;const u=1-sstep(.15,.45,a),v=turn(r.p.map((s,k)=>(s<0?-1:1)*r.q[k]*r.m*u));for(let k=0;k<3;k++)X[j+k]+=w*v[k];}
   const l=SLEEVE.at(D),at=D.lapAt||(D.lapAt=new Map(l.map(([v],i)=>[v,i]))),G=l.map(()=>[0,0,0]);let any=0;
   for(let t=0;t<6;t++){l.forEach(([v],i)=>{const r=out(3*v,hs,G[i])||out(3*v,[.052,.186,.037],G[i],.140);if(!r)return;any=1;/* upwards rather than sideways */const q=[r.q[0]*.5,r.q[1]*1.6*(r.p[1]>0?1:.2),r.q[2]],m=min(...q.map((x,k)=>r.e[k]/max(x,1e-6))),d=turn(q.map((x,k)=>(r.p[k]<0?-1:1)*x*m));for(let k=0;k<3;k++)G[i][k]+=d[k];});if(!any)return;
    if(t<5){const N=l.map(([,s],i)=>{let m=[0,0,0],c=0;for(const b of s){const u=at.get(b);if(u!==undefined){m=V.add(m,G[u]);c++;}}return c?V.mix(G[i],V.mul(m,1/c),.5):G[i];});N.forEach((v,i)=>G[i]=v);}}
   l.forEach(([v],i)=>{for(let k=0;k<3;k++)X[3*v+k]+=w*G[i][k];});},
  // The strap at her side hangs loose until the bag sits: her dress, full of wind, gives way where the strap really is (Dress.press knows only its place when worn), or the cloth cuts it into pieces
  under(D,X,O,Q,w){if(!(w>0)||!Q.R)return;const T=O[1],I=M.invRigid(T),W=D.WF,R=D.RF,l=D.flank||(D.flank=Array.from({length:D.nf},(_,i)=>i).filter(i=>R[3*i]>.0&&R[3*i+1]>.13&&R[3*i+1]<.47&&W[6*i+2]+W[6*i+3]+W[6*i+4]+W[6*i+5]<.55)),S=[];
   for(let i=13;i<33;i++)for(let z=0;z<4;z++)for(const e of[0,.33,.67,1]){const u=z/4,m=[0,1,2].map(k=>mix(mix(Q.R[6*i+k],Q.R[6*i+3+k],e),mix(Q.R[6*i+6+k],Q.R[6*i+9+k],e),u));if(m[0]<.01)continue;const n=V.norm([m[0]/.0102,0,(m[2]-.004)/.0081]);S.push([...m,...n]);}
   for(const i of l){const j=3*i,p=M.pt(I,[X[j],X[j+1],X[j+2]]);let b=0,n=null;for(const s of S){const x=p[0]-s[0],y=p[1]-s[1],z=p[2]-s[2];if(x*x+y*y+z*z>.0050)continue;const h=x*s[3]+z*s[5],r=Math.sqrt(max(0,x*x+y*y+z*z-h*h));if(r>.032||h<-.03||h>.05)continue;const o=max(0,r-.007),d=(h+.0025-28*o*o)*sstep(.032,.020,r);if(d>b){b=d;n=s;}}
    if(n){const v=M.dir(T,[n[3],0,n[5]]);b=w*min(b,.034)*sstep(.205,.255,R[j+1]);/* not at the seam of the waist */for(let k=0;k<3;k++)X[j+k]-=v[k]*b;}}},
  // where a strap lies over a sleeve the cloth goes under it, towards the arm
  tie(D,X,O,Q){const J=RIGDATA,T=O[1],l=SLEEVE.at(D),W=D.WF,E=[];for(const[s,o]of[['L',0],['R',1]]){const a=M.pt(O[4+o],J['sh'+s]),b=M.pt(O[4+o],J['el'+s]),c=M.pt(O[6+o],J['wr'+s]),ax=v=>{let r=null;for(const[p,q]of[[a,b],[b,V.mix(b,c,.6)]]){const d=V.sub(q,p),t=clamp(V.dot(V.sub(v,p),d)/V.dot(d,d)),e=V.mad(p,d,t),u=V.sub(v,e),h=V.len(u);if(!r||h<r.h)r={e,h,u:V.mul(u,1/max(h,1e-6)),t,g:p===a?0:1};}return r;};
   const S=[];for(const R of[Q.L,Q.R])if(R)for(let i=0;i<33;i++)for(let z=0;z<3;z++){const y=z/3,m=[0,1,2].map(k=>mix((R[6*i+k]+R[6*i+3+k])/2,(R[6*i+6+k]+R[6*i+9+k])/2,y)),q=M.pt(T,m),r=ax(q);if(r.h>.034&&r.h<.12&&!(r.g===0&&r.t<.02))S.push({q,...r});}
   if(S.length)l.forEach(([v],i)=>{if((W[6*v+2+o]+W[6*v+4+o])<.4)return;const p=[X[3*v],X[3*v+1],X[3*v+2]],r=ax(p);let m=r.h;for(const s of S){const d=V.sub(p,s.q);if(V.dot(d,d)>.012)continue;const c=V.dot(r.u,s.u);if(c<.6)continue;const n=V.dot(d,s.u),z=Math.sqrt(max(0,V.dot(d,d)-n*n));if(z>.040)continue;m=min(m,mix(max(.030,s.h-.007),r.h,sstep(.021,.040,z)));}if(m<r.h)E.push([v,r.u,m-r.h]);});}
   for(const[v,u,d]of E)for(let k=0;k<3;k++)X[3*v+k]+=u[k]*d;}};
 {const own=Dress.prototype.pose;Dress.prototype.pose=function(f,O,out){own.call(this,f,O,out);const w=F.on?hump(5538,5558,5754,5780,F.p):0,e=this.even=F.on?[max(under(F.p),far(F.p)),under(F.p)]:0;/* while her arm is up and the eye looks under it: no slit in the edge */if(w>0){/* both sleeves: one bell of cloth round the arm, to just below the elbow, open in the wind (WAVE.bell, 27zz_wave.js) */WAVE.bell(this,out,O,f,{w:[w,w],len:.90,air:[.05*sin(F.p*.23),0,.50+.06*sin(F.p*.31)],rd:.060,up:.35,t:F.p,even:e});const b=hump(5574,5584,5728,5738,F.p);if(b>0)LAP_.run(this,out,O,b);if(tied){LAP_.tie(this,out,O,tied);LAP_.under(this,out,O,tied,g5(5722,5732,F.p)*(1-g5(5768.5,5772,F.p)));}}};}

 // ================= into the race =================
 // here her shoulders are seen from near: the shadow of her hair lay on the collar in hard teeth; it gets a soft edge as wide as that of a lamp
 const SOFT=.045;
 Object.assign(F,{inCar,eyeAt,EYE,HER,SIT,BAG,HEAD,key,stage,driver,wrist,inHis,meet,level,herAt,straps,elbow,gripOf,H_,open:p=>g5(5533,5546,p)*(1-g5(5774,5788,p))/* no picture shows it shut from above */});
 const clock=f=>LAP.now?5400+LAP.jOf(f):f+(f>LAP.FX+1e-3?4753:4453)/* long before the lap LAP.now is not there yet: those pictures must not be taken for the letter's */,SF=SCENES.F,rig0=SF.rig,frame0=SF.frame,item0=riderItem,feel0=RIDEFEEL.apply,draw0=RCAR.draw,her0=drawRider,soft0=SOFTHAND.mesh;
 SF.frame=function(f,t){F.p=0;F.on=false;if(JOURNEY||JX){F.want=1;}try{return frame0.call(this,f,t);}finally{F.want=0;F.on=false;F.p=0;}};
 SF.rig=function(f){const r=rig0.call(this,f);if(!F.want)return r;const p=clock(f);if(p<A||p>B)return r;if(!F.on||F.f===f){}const L=level(r.car),w=eyeW(p),c=r.cc,old=c.w,old0=c.w0||c.w;if(w>0){const T=eyeAt(L,p),n=toward(old,old0,T,w),n0=toward(old0,old0,T,w),view=M.invRigid(n);r.cc={...c,w:n,w0:n0,pos:[n[12],n[13],n[14]],view,vp:M.mul(M.mul(c.vp,c.w),view)};if(c.w.jx!==undefined)r.cc.w.jx=c.w.jx;}
  r.cc.five={p,L,car:r.car,old,old0};return r;};
 // the picture that is being drawn: known as soon as its frame asks for its place
 {const b0=SF.build;SF.build=function(f,...a){const p=clock(f);F.p=p;F.on=!!F.want&&p>=A&&p<=B;const o=b0.call(this,f,...a);return o;};}
 const mine=(m,c)=>{const q=c.five;if(!q)return m;const rel=M.mul(M.invRigid(c.w),m);return toward(M.mul(q.old,rel),M.mul(q.old0,rel),herAt(q.L,q.p),herW(q.p));};
 riderItem=function(f,cam,pcam,t,extra){const it=item0(f,cam,pcam,t,extra);if(cam&&cam.five){it.m=mine(it.m,cam);it.pm=mine(it.pm,pcam);it.five=1;const e=near(cam.five.p);if(e>0)it.look={...it.look,shw:max((it.look&&it.look.shw)||0,SOFT*e)};}return it;};
 RIDEFEEL.apply=function(it,...a){const m=it.m,pm=it.pm,q=it.five&&it.cam.five;if(!q||it.fived)return feel0.call(this,it,...a);it.fived=1;feel0.call(this,it,...a);const q0=(it.pcam&&it.pcam.five)||q,w=hump(5534,5562,5756,5784,q.p);
  if(w>0){it.m=toward(it.m,it.m,m,w);it.pm=toward(it.pm,it.pm,pm,w);}{const u=hump(5736,5745,5766,5780,q.p);if(u>0){const f=it.face||{};it.face={...f,smile:mix(f.smile??.55,1,u)};}}{const a=hump(5530,5560,5772,5797,q.p);if(a>0)it.face={...it.face,arm:a};/* her face in the light of her arms */}it.P=act(it,it.P,q.p);it.P0=act(it,it.P0||it.P,q0===q?q.p-.5:q0.p);for(const k of['handR','handL','bagX'])if(it.P[k]&&!it.P0[k])it.P0[k]=it.P[k];};
 RCAR.draw=function(mesh_,it,cam,pcam,L,t,lane,bg){if(!F.on||it.no||mesh_!==CAR)return draw0.call(this,mesh_,it,cam,pcam,L,t,lane,bg);const o=F.open(F.p);draw0.call(this,mesh_,{...it,open:o},cam,pcam,L,t,lane,bg);if(o>0)DRIVER.draw(it,cam,pcam,L,t,lane,driver(F.p,inCar(cam)),driver(F.p-.5,inCar(pcam)));};
 // the track keeps for its ground the way along the road, not the depth: seen from close above, the road would cover the cars beside her (39d_race_harbour.js, under). While the eye is down here the ground gets its true depth
 const under0=HARB.under;HARB.under=function(cc){const w=F.on?eyeW(F.p):0;if(!(w>0))return under0.call(this,cc);const m=M.persp(cc.F,ASP,.2,4000);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.ALWAYS);gl.depthMask(true);gl.colorMask(false,false,false,false);
  fsq(F.pz||=new Prog('letterz',FS_LETZ),{uV:POST.env.tex[1],uP:[m[10],m[14]],uW:cc.w,uF:cc.F,uAsp:ASP,uK:sstep(0,.06,w)});gl.colorMask(true,true,true,true);};
 // the letter, in the layer in which she and the car are
 drawRider=function(it,cam,pcam,L,t,velK){const q=F.on&&it.five&&cam.five;if(!q)return her0.call(this,it,cam,pcam,L,t,velK);const p=q.p,q0=(pcam&&pcam.five)||q,pp=q0===q?p-.5:q0.p;
  her0.call(this,it,cam,pcam,L,t,velK);
  if(shown(p))ENVELOPE.draw(cam,pcam,L,paper(it.P,it.m,q,p),paper(it.P0,it.pm||it.m,q0,pp));};
 // the cat sees the bag come, moves over and looks into it; then it watches the letter all the way to the driver, and looks ahead again
 CATX.five=(o,f,k)=>{if(!F.on)return;const p=F.p,u=hump(5588,5602,5758,5776,p);if(u<=0)return;o.hy=mix(o.hy,key([[5588,1.6],[5604,2.6],[5644,2.8],[5653,2.6],[5664,1.7],[5676,1.4],[5694,1.15],[5712,1.45],[5730,1.65],[5760,1.7]],p)[0],u);o.far=.8*u;o.hp=mix(o.hp,key([[5588,-.05],[5606,-.32],[5642,-.42],[5656,.0],[5694,.0],[5730,.0]],p)[0],u);o.lz-=.045*hump(5594,5606,5754,5774,p);o.ex=mix(o.ex||0,mix(-.45,.35,g5(5650,5664,p)),u);o.eR=mix(o.eR||0,-.05,u);o.eL=mix(o.eL||0,-.05,u);};
 return F;})();

const FS_LETZ=`precision highp float;in vec2 uv;uniform sampler2D uV;uniform vec2 uP;uniform mat4 uW;uniform float uF,uAsp,uK;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float z=texture(uV,uv).z;z=z<=0.?3900.:min(z,3900.);vec3 e=uW[3].xyz,d=mat3(uW)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.);
 if(d.y<-1e-4){float t=-e.y/d.y,g=-d.z*t;if(abs(z-min(g,3900.))<.03*abs(g)+.12+t*t*3./(max(e.y,.5)*uF*540.)+3.*(1.-smoothstep(12.,20.,t)))z=mix(z,max(z,min(t,3900.)),uK);}gl_FragDepth=clamp(.5+.5*(uP.y/z-uP.x),0.,1.);oC=vec4(0.);oV=vec4(0.);}`;