// ---------- the one flight, from the water below the cliffs to the ships (world D, from picture COASTP.A0 to 7204; before it 34m_reach.js; the way is in 11b_coast_path.js) ----------
// The dive of the short film is flown as it is up to its picture COASTP.d0. There this takes over with the same place, speed, pose, cloth, wake and light, and everything glides evenly into the calm flight over the open sea.
const BOATS={get seen(){return LAY.now&&LAY.now.id==='D0'?1:0;},   // the dive is drawn for the one flight: the ships already lie out on the sea
 // the ships were laid beside the way of the longer flight: this place and heading of it lies on picture 6994 now, and they move with it
 lay(){const w=COASTP.way(6994),X=-529.49,N=701.24,H=23.98,t=rad(w.h-H);for(const r of SHIPS.TABLE){const x=r[1]-X,n=-r[2]-N;r[1]=w.x+x*cos(t)+n*sin(t);r[2]=-(w.n-x*sin(t)+n*cos(t));r[3]+=w.h-H;}
  // the great liner lies to the right of her way, so that the sun falls on the long side she flies along; the small boats keep clear of it. [x, north (from that place), heading, units per picture]
  for(const[i,...q]of[[0,-20.7,-40.3,64,.06],[7,46,65,101,.02],[8,-88,-9,21,.016]])Object.assign(SHIPS.TABLE[i],{1:w.x+q[0],2:-(w.n+q[1]),3:q[2],4:q[3]});
  // the old tanker lies at anchor across her way: in picture 7174 she is 24 m before its bow, under the chain
  {const p=COASTP.way(7174),h=p.h+82,d=[sin(rad(h)),-cos(rad(h))],r=[cos(rad(h)),sin(rad(h))];SHIPS.TABLE[2]=['tanker',p.x-d[0]*95+r[0]*7,-p.n-d[1]*95+r[1]*7,h,0];const T=SHIPS.TABLE[2],s=SHIPS.TABLE[10];/* the small sailing boat keeps clear of it */s[1]=T[1]+d[0]*36+r[0]*54;s[2]=T[2]+d[1]*36+r[1]*54;}},
 // how close to the water the broom flies: only there it leaves a wake
 wet:f=>f<COASTP.A0?1:sstep(2.5,1.1,COASTP.eye(f).p[1]),
 // the ships are seen from high up and far away at slow turns: less blur than close over the water
 blur:f=>mix(1,.34,sstep(COASTP.A0+6,COASTP.A0+80,f))*(1-(.35+.25*sstep(7014,7054,f))*sstep(6924,6964,f)),
 // her own place, pose and cloth where the dive is left (picture and speed), and the calm seat she glides into
 ends(){if(this.en)return this.en;const keep=[JX,SWING,JOURNEY],a=COASTP.d0,p0=poseTime(a),p1=poseTime(a-1),fc=754;JX=SWING=null;JOURNEY=0;const g=flyGlide(a),h=flyGlide(a-1),at=f=>{const q=flyPose(f);return{P:riderParams(f,q),look:RLOOK[q.k](f,q),broom:broomShape(q,RBROOM[q.k]?RBROOM[q.k](f,q):{})};},E={p:[g[12],g[13],g[14]],v:[12,13,14].map(k=>g[k]-h[k]),r:quat(g),r0:quat(h),f:p0,df:p0-p1,A:at(p0),C:at(fc)};[JX,SWING,JOURNEY]=keep;return this.en=E;},
 run:x=>8*(1-exp(-x/8)),   // the movement of the dive runs out
 her(f){if(f<COASTP.A0)return REACH.her(f);const E=this.ends(),x=max(0,f-COASTP.A0),w=glide5(0,64,x),u=this.run(x),e=glide5(20,80,x),k=1/COASTP.near(f),n=(r,s)=>noise1(f*r+s);
  // long calm curves between the ships, seen from a little above: she drifts across the picture, leans into every turn, comes nearer and glides off again; the air rocks her on top of it and never twice alike
  const a=this.sway(f),c=[(a[0]+.08*n(.021,3))*1.42*k,(.12+a[1]+.07*n(.026,11))*1.42*k,(-5.9+a[2]+.25*n(.017,7))*k],q=M.mul(M.ry(-rad(3.5+a[3]+2*n(.019,20))),M.mul(M.rx(rad(9+a[5]+2.2*n(.024,31))),M.rz(rad(a[4]+3*n(.023,41))))),
   r=slerp(slerp(E.r0,E.r,1+u),quat(q),w);return unquat(r,E.p.map((v,i)=>mix(v+E.v[i]*u,c[i],w)));},
 // where she is over the water, in metres, and her way: for her shadow and her mirror image
 over(f,cam){const at=g=>{const c=COASTP.cam(g),m=M.mul(c.w,this.her(g));return[0,1,2].map(i=>m[12+i]+c.p[i]);},a=at(f),b=at(f-1),d=[a[0]-b[0],a[2]-b[2]],l=Math.hypot(...d)||1;return{uHer:[a[0]*2,a[1]*2,a[2]*2,sstep(COASTP.A0+40,COASTP.A0+90,f)],uHeD:[d[0]/l,d[1]/l,0,0]};},
 // her curves: to the right, up, towards the eye (units); turn, bank and seen from above (degrees), as they follow from the way to the side. They grow out of the calm seat and are over before the chain
 sway(f){const on=sstep(6860,6930,f)*(1-sstep(7130,7168,f)),X=g=>1.15*sin((g-6893)*TAU/124)+.42*sin((g-6880)*TAU/71)-1.75*sstep(6858,6912,g)*sstep(6992,6934,g)/* open water between her and the side of the great liner */,v=(X(f+1)-X(f-1))/2,b=X(f+1)-2*X(f)+X(f-1);return[on*X(f),on*(.26*sin((f-6910)*TAU/97)-.05*abs(X(f))),on*(.75*sin((f-6900)*TAU/143)),on*v*95,-on*b*3000,on*(3.5+2*sin((f-6910)*TAU/97))];},
 pose(f){if(f<COASTP.A0)return poseTime(COASTP.dv(f));const E=this.ends();return min(783,E.f+E.df*this.run(max(0,f-COASTP.A0)));},
 body(f){const E=this.ends(),x=max(0,f-COASTP.A0),w=glide5(0,50,x),e=glide5(20,80,x),n=(r,s)=>noise1(f*r+s),keep=[JX,SWING,JOURNEY];let P=E.C.P;if(w<1){JX=SWING=null;JOURNEY=0;const f1=this.pose(f);P=posesBetween(riderParams(f1,flyPose(f1)),E.C.P,w);[JX,SWING,JOURNEY]=keep;}
  P={...P};P.lean+=e*.03*n(.027,2);P.hyaw=(P.hyaw||0)+e*.13*n(.021,5);if(P.hpitch!=null)P.hpitch+=e*.05*n(.024,9);return P;},
 // cloth and hair run on over calm pictures of the flight over the water, one stretch fading into the next
 cloth(f){if(f<COASTP.A0)return REACH.cloth(f);const E=this.ends(),x0=max(0,f-COASTP.A0),x=max(0,f-6766)/* the stretches are counted as on the longer way */,R=q=>714+(q?x-14-40*q+16:x+2);if(x0<14)return{f:min(783,E.f+E.df*x0),mix:{b:R(floor((x-14)/40)),t:sstep(0,14,x0)}};const q=floor((x-14)/40),p=(x-14)%40;return p>=24?{f:R(q),mix:{b:R(q+1),t:sstep(24,40,p)}}:{f:R(q)};},
 item(it,f){const E=this.ends(),c=this.cloth(f),w=glide5(0,50,max(0,f-COASTP.A0));if(f<COASTP.A0){it.f=c.f;it.f0=c.f-.5;if(c.mix)it.mix=c.mix;return;}/* there she sits as in the dive */it.P=this.body(f);it.P0=this.body(max(COASTP.A0,f-.5));it.f=c.f;it.f0=c.f-.5;if(c.mix)it.mix=c.mix;it.look=between(E.A.look,E.C.look,w);it.broom=between(E.A.broom,E.C.broom,w);}};
