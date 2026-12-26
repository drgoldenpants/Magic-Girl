// ---------- the harbour beside the lap (pictures 7000-7299 of the one flight, 39l_race_lap.js): behind the barrier on the right a quay with palms, bollards and small lamps, its wall, the water of the basin, yachts with
// their sterns to the road and a jetty with masts behind them. Boats, palms and stone are those of the city (39a), in its light and air ----------
// Everything is placed in the metres of the road (x from its axis, s along it) and laid down once, as the bent road lies (LAP.pt). FR: the straight at whose metre the frame of the place stands;
// O: what brings that frame into the basin of the city (height: the road lies 2.1 m over the water). It draws itself in after the yachts beside the old straight (LAP.harbour)
const QUAY={FR:1100,O:[85,2.1,1616],S0:750,S1:1221,A0:474,W:11.55,
 // edge of the paving behind the barrier at the metre s of the road (it swings far out before the old straight begins again), and of the quay
 x0:s=>WAY.at(WAY.RX,s)+.35,
 // pl: place of the road -> basin of the city; ps: the same for the straight on which the old yachts lie (39d_race_harbour.js), it goes straight on at metre 470; hd: how the road is turned there
 build(){journeyScene('E');const S=this.S=CITY.part.sea,D_=S.L.D,Bunch=S.boats[0].b.constructor,Geo=S.L.G.constructor,N=LAP.now,[ox,oy,oz]=this.O,R=rng(6173),TI=M.invRigid(LAP.T(this.FR)),T4=LAP.T(470),into=r=>{const p=M.pt(TI,r);return[p[0]+N.lane+ox,p[1]+oy,p[2]+oz];},pl=(x,s,y=0)=>into(LAP.pt(x,y,s)),ps=(u,w,y=0)=>into(M.pt(T4,[u-N.lane,y,-w])),hd=s=>LAP.th(this.FR)-LAP.th(s),h4=hd(470);
  const I={},L=[],P=[],G=new Geo(),{S0,S1,A0}=this,X0=this.x0,X1=s=>X0(s)+this.W,lamp=(p,r,c,k)=>L.push(p[0],p[1],p[2],r,c[0]*k,c[1]*k,c[2]*k,0),W=[1,.66,.32],C=[.80,.92,1.05];
  // a boat at the place p, turned by h; dry: it stands on land
  const put=(k,p,h,sc,dry)=>{const d=D_[k],c=cos(h),n=sin(h),r2=dry?.1:.55+.45*R();(I[k]||=[]).push(p[0],dry?p[1]:0,p[2],h,sc,dry?.5:R(),r2,dry?1:0);if(!dry)for(const[px,py,pz,r,col,int]of d.pts){if(col[0]===.1&&col[1]===.75)continue;const q=int*1.25;L.push(p[0]+(c*px+n*pz)*sc,py*sc,p[2]+(-n*px+c*pz)*sc,r,col[0]*q,col[1]*q,col[2]*q,0);}},
   boat=(k,x,s,sc,t=0)=>put(k,pl(x,s),PI/2+hd(s)+t,sc),palm=(p,sc)=>{lamp([p[0]+.5,p[1]+.06,p[2]],.09,W,1.1);P.push(p[0],p[1]-.1,p[2],R()*7,sc,R(),R(),1);};
  // the row at the quay, each with its gangway and two lines to the bollards. In a bend to the right the bows come together, so more room is left there
  for(let s=S0+64;s<1204;){const r=R(),hi=s<930,k=hi?(r<.40?'m85':r<.75?'m65':'m55'):r<.14?'m85':r<.36?'m65':r<.62?'m55':r<.84?'m42':'sk',d=D_[k],sc=.90+.18*R(),w0=d.B*sc,ka=LAP.kap(s+w0/2),w=(w0+1.5+R()*1.6)/Math.min(1-ka*(27+d.L*sc*.62),1-ka*26);if(s+w>1206)break;s+=w/2;const E=max(X1(s-w0/2),X1(s+w0/2)),x=E+2.2+d.L*sc/2,a=x-d.L*sc*.485;boat(k,x,s,sc);
   G.bar(pl(E-.9,s+w0*.12,.10),[...pl(a,s+w0*.12)].map((v,i)=>i===1?max(1.1,d.Dk*sc*.62):v),.16,2);for(const e of[-1,1]){const q=pl(a+.6,s+e*w0*.40);q[1]=d.Dk*sc*.8;G.bar(pl(E-.55,s+e*w0*.62,.34),q,.045,15);}s+=w/2;}
  // a jetty farther out, boats at both sides of it, most of them with masts; those towards the quay are short, to leave the fairway free
  for(const e of[-1,1])for(let s=1012;s<S1+24;){const r=R(),k=e<0?(r<.5?'sk':r<.8?'s16':'m18'):r<.42?'sk':r<.70?'s16':r<.86?'m42':'m55',d=D_[k],sc=.92+.26*R(),w=d.B*sc;s+=w/2;boat(k,132+e*(3+d.L*sc/2),s,sc,e<0?PI:0);s+=w/2+1.8+R()*3;}
  // SX: the metre at which the slanting quay of the place (from c0 to c1, below) meets the edge of this one; before it there is land on both sides
  const HX=61.2,HE=806,c0=pl(X0(S0),S0),c1=ps(HX,HE),over=p=>(c1[0]-c0[0])*(p[2]-c0[2])-(c1[2]-c0[2])*(p[0]-c0[0]),sg=Math.sign(over(pl(X0(S0)+1,S0+20)));let SX=S0;while(SX<S0+40&&over(pl(X1(SX),SX))*sg<0)SX+=.25;const cx=pl(X1(SX),SX);
  // the quay itself in pieces of three metres, so that it follows the bend: paving, a strip of planks, the raised coping, the wall down into the water
  for(let s=S0;s<S1;){const e=s<SX?min(s+3,SX):min(s+3,S1),a=X0(s),b=X0(e),w=this.W,q=(x0,y0,x1,y1,m,uv)=>G.quad(pl(a+x0,s,y0),pl(a+x1,s,y1),pl(b+x1,e,y1),pl(b+x0,e,y0),m,uv);if(e<=SX){q(0,.02,w,.02,33,[[0,s],[w,s],[w,e],[0,e]]);s=e;continue;}const pv=v=>v-S0-4;/* the pools of light on the planks lie where the lamps stand */q(0,.02,w-3.2,.02,33,[[0,s],[w-3.2,s],[w-3.2,e],[0,e]]);q(w-3.2,.035,w-.7,.035,37.3,[[-1.25,pv(s)],[1.25,pv(s)],[1.25,pv(e)],[-1.25,pv(e)]]);
   q(w-.7,.16,w,.16,8,[[s,.1],[s,.5],[e,.5],[e,.1]]);q(w-.7,.02,w-.7,.16,8,[[s,.1],[s,.3],[e,.3],[e,.1]]);q(w,.16,w,-2.6,8,[[s,2.4],[s,-.3],[e,-.3],[e,2.4]]);s=e;}
  for(let s=S0+4,i=0;s<S1;s+=5.6,i++){if(s<SX+.5)continue;const E=X1(s),p=pl(E-.35,s,.16);G.cyl(p[0],p[1],p[2],.17,.15,.34,8,7);G.cyl(p[0],p[1]+.34,p[2],.24,.20,.10,8,7);
   // lamps as high as a knee, between them boxes with plants, posts for power and water, ladders
   {const q=pl(X1(s+2.8)-3.35,s+2.8);G.cyl(q[0],q[1],q[2],.08,.08,.72,6,4);G.cyl(q[0],q[1]+.72,q[2],.13,.13,.07,6,7);lamp([q[0],q[1]+.70,q[2]],.11,W,1.6);}
   if(i%3===1&&(s<766||s>930)){const q=pl(E-4.4,s,.02),h=hd(s);G.box(q[0],q[1],q[2],.9,.55,2.2,25,h);G.box(q[0],q[1]+.5,q[2],.74,.42,2.0,34,h);}else if(i%3===2){const q=pl(E-1.3,s+1.4,.03),h=hd(s);G.box(q[0],q[1],q[2],.24,1.05,.24,0,h);G.box(q[0],q[1]+.72,q[2],.26,.12,.26,38,h);}
   if(i%4===3){const z=pl(E+.12,s+1,-.2);G.bar([z[0],z[1],z[2]],[z[0],z[1]-2.1,z[2]],.09,15);}}
  for(let s=932;s<1200;s+=11.4)palm(pl(X1(s)-5.4+R()*.5,s+R()*1.5),.86+R()*.36);
  // ---- the place between the bend and the quay of the old yachts: land from the barrier to x HX of that straight, down to a slanting quay
  const n=92,ln=[],li=[],edge=i=>[mix(A0,S0,i/n),mix(A0,HE,i/n)];for(let i=0;i<=n;i++){const[s,w]=edge(i),a=pl(X0(s),s,.02),b=ps(HX,w,.02),e=[a,b];for(let j=0;j<=6;j++){const q=j/6,z=[0,1,2].map(k=>mix(e[0][k],e[1][k],q)),v=M.pt(M.invRigid(T4),M.pt(LAP.T(this.FR),[z[0]-N.lane-ox,z[1]-oy,z[2]-oz]));ln.push(...z,v[0]+N.lane,-v[2]);if(i<n&&j<6){const o=i*7+j;li.push(o,o+1,o+8,o,o+8,o+7);}}}
  this.land=new Mesh(new Float32Array(ln),[3,2],li);
  const wl=(a,b)=>{const l=Math.hypot(b[0]-a[0],b[2]-a[2]),y=v=>[[a[0],a[1]+v,a[2]],[b[0],b[1]+v,b[2]]],[p,q]=y(.16),[c,d]=y(-2.6);G.quad(p,c,d,q,8,[[0,2.4],[0,-.3],[l,-.3],[l,2.4]]);G.bar([a[0],a[1]+.08,a[2]],[b[0],b[1]+.08,b[2]],.5,17);};
  for(let w=A0;w<HE;w+=8)wl(ps(HX,w),ps(HX,min(w+8,HE)));for(let i=0;i<14;i++){const m=q=>[0,1,2].map(k=>mix(cx[k],c1[k],q));wl(m(i/14),m((i+1)/14));const p=m((i+.5)/14);G.cyl(p[0]+.2,p[1]+.1,p[2]-1,.20,.17,.5,8,7);}
  // bx: x of the barrier on that straight, so that things keep clear of it
  const bl=[];for(let s=A0;s<=S0;s+=3){const p=pl(X0(s),s),v=M.pt(M.invRigid(T4),M.pt(LAP.T(this.FR),[p[0]-N.lane-ox,p[1]-oy,p[2]-oz]));bl.push([-v[2],v[0]+N.lane]);}const bx=w=>{let q=bl[bl.length-1];for(let i=1;i<bl.length;i++)if(bl[i][0]>=w){const a=bl[i-1],b=bl[i];q=[w,mix(a[1],b[1],(w-a[0])/(b[0]-a[0]))];break;}return w>745?q[1]+(w-745)*1.75:q[1];};this.bx=bx;
  // lamps on posts, their light on the ground is in FS_QUAYLAND: every 18 m across, every 20 m along
  for(let i=-3;i<3;i++)for(let j=24;j<40;j++){const u=i*18+9,w=j*20+10;if(u<bx(w)+4||u>49||w>HE-8)continue;const p=ps(u,w);G.cyl(p[0],p[1],p[2],.16,.13,.5,7,7);G.cyl(p[0],p[1]+.5,p[2],.07,.055,4.6,6,4);G.cyl(p[0],p[1]+5.1,p[2],.36,.30,.09,8,7);lamp([p[0],p[1]+5.0,p[2]],.20,W,3.0);}
  // the house of the harbour: two storeys of glass, wide roofs, a terrace
  {const f=(u0,u1,w0,w1,y0,y1,m,roof)=>{const c=[[u0,w0],[u1,w0],[u1,w1],[u0,w1]];for(let i=0;i<4;i++){const a=c[i],b=c[(i+1)%4],l=Math.hypot(b[0]-a[0],b[1]-a[1]);G.quad(ps(...a,y0),ps(...b,y0),ps(...b,y1),ps(...a,y1),m,[[0,0],[l,0],[l,y1-y0],[0,y1-y0]]);}if(roof!=null)G.quad(ps(u0,w0,y1),ps(u1,w0,y1),ps(u1,w1,y1),ps(u0,w1,y1),roof,[[0,0],[u1-u0,0],[u1-u0,w1-w0],[0,w1-w0]]);};
   f(14,45,662,676,.02,.42,0,2);f(16,44,664,675,.4,2.95,3);f(13.4,45.4,661.4,676.6,2.95,3.30,2,0);f(22,43,665,674,3.25,5.85,3);f(20.6,44.4,663.6,675.4,5.85,6.12,2,0);f(20.4,44.6,663.4,675.6,6.12,6.24,0,0);f(29,34,667.5,672,6.2,8.0,2,0);
   // on the roof: rows of panels for the sun, tilted, boxes of the air plant, a mast with two yards and stays
   for(const u of[22.2,24.6,36,38.4,40.8]){G.quad(ps(u,665,6.35),ps(u,674,6.35),ps(u+1.7,674,7.15),ps(u+1.7,665,7.15),7,[[0,0],[9,0],[9,1.7],[0,1.7]]);for(let w=665;w<=674;w+=1.5)G.bar(ps(u,w,6.37),ps(u+1.7,w,7.17),.045,4);G.bar(ps(u,665,6.37),ps(u,674,6.37),.05,4);G.bar(ps(u+1.7,665,7.17),ps(u+1.7,674,7.17),.05,4);}
   for(const w of[665.4,673]){const p=ps(31,w,6.24);G.box(p[0],p[1],p[2],1.5,.95,1.3,17,h4);}
   G.bar(ps(31.5,669.7,8),ps(31.5,669.7,15.5),.16,0);for(const[y,b]of[[11.2,2.2],[13.4,1.3]])G.bar(ps(31.5,669.7-b,y),ps(31.5,669.7+b,y),.10,0);for(const e of[-1,1])G.bar(ps(31.5,669.7+e*2.1,8),ps(31.5,669.7,14.8),.035,4);
   for(let u=15;u<46;u+=5)for(const w of[662.2,675.8]){const p=ps(u,w,.4);G.cyl(p[0],p[1],p[2],.11,.11,2.6,7,0);lamp(ps(u,w,2.85),.09,W,1.8);}for(let u=14;u<45;u+=2.4)G.bar(ps(u,661.6,4.2),ps(u+2.4,661.6,4.2),.05,4);for(let u=14;u<=45;u+=2.4)G.bar(ps(u,661.6,3.2),ps(u,661.6,4.2),.05,4);}
  // the flood lights: from the side of the track and from where the cars come, high up
  {const a=ps(0,700),b=ps(-.26,699.62);this.fd=[b[0]-a[0],.22,b[2]-a[2]];}
  // boats out of the water on their stands, in rows
  {const K=['s12','m18','launch','s16','launch','fish'];let i=0;for(let w=694;w<790;w+=19)for(let u=-24;u<44;u+=8.4){i++;if(u<bx(w+8)+9||u<bx(w-8)+9||R()<.16)continue;const k=K[floor(R()*K.length)],d=D_[k],sc=.95+R()*.15,p=ps(u,w+R()*1.2,1.05),h=h4+(R()<.85?0:PI)+(R()-.5)*.06;put(k,p,h,sc,1);for(const z of[-.28,.05,.30])for(const e of[-1,1]){const o=ps(u+e*d.B*.42*sc,w+z*d.L*sc*(cos(h-h4)>0?-1:1)),t=ps(u+e*d.B*.30*sc,w+z*d.L*sc*(cos(h-h4)>0?-1:1),1.75);G.bar(o,t,.10,23);}}}
  // the lift for the boats: a frame on wheels, slings hanging down
  {const u=44,w=780,b=(a,c,t,m)=>G.bar(ps(...a),ps(...c),t,m);for(const x of[u-4.2,u+4.2]){for(const z of[w-5,w+5]){b([x,z,.5],[x,z,9.4],.55,18);const q=ps(x,z,0);G.cyl(q[0],q[1],q[2],.62,.62,1.1,10,7);}b([x,w-5.4,9.4],[x,w+5.4,9.4],.65,18);b([x,w-5,1.5],[x,w+5,1.5],.40,18);}b([u-4.2,w-5,9.4],[u+4.2,w-5,9.4],.60,18);for(const z of[w-2.4,w+2.4])for(const e of[-1,1])b([u+e*2.6,z,9.3],[u+e*1.7,z,3.2],.12,10);lamp(ps(u-4.2,w-5,9.9),.16,C,1.8);}
  // green: hedges in boxes round the place, palms behind the barrier and in groups
  for(let s=492;s<742;s+=12.5)palm(pl(X0(s)+5.6,s+R()*2),.84+R()*.34);for(let w=640;w<690;w+=9)for(const u of[2,8]){if(u<bx(w)+8)continue;palm(ps(u+R(),w+R()*2),.7+R()*.35);}
  for(let s=500;s<740;s+=9){const h=hd(s),q=pl(X0(s)+8.6,s);if(R()<.8){G.box(q[0],q[1],q[2],1.1,.5,5.4,25,h);G.box(q[0],q[1]+.45,q[2],.9,.55,5.1,34,h);}}
  this.still=G.mesh();this.boats=Object.keys(I).map(k=>({b:new Bunch(I[k],D_[k].G,S.L.lo[k].G,max(D_[k].L*.6,D_[k].top*.75),130),u:{...CITY.fleetU(D_[k]),uFl:1}}));
  this.palms=new Bunch(P,this.palm(Geo),null,8,1e9);this.pf=new Prog('quaypalm',CITYFS+FS_QUAYPALM,VS_QUAYPALM);
  this.lm=new Mesh(new Float32Array([-1,-1,1,-1,1,1,-1,1]),[2],[0,1,2,0,2,3],new Float32Array(L),[4,4]);
  // the water: one level plane under everything
  {const c=pl(0,900);this.w=new Mesh(new Float32Array([-1,-1,1,-1,1,1,-1,1].flatMap((v,i)=>i&1?[v*1600+c[2]]:[v*1600+c[0],0])),[3],[0,1,2,0,2,3]);}
  // where the paving begins, every four metres from A0 on
  this.ux=new Float32Array(192);for(let i=0;i<192;i++)this.ux[i]=X0(A0+i*4);
  this.pz=new Prog('quayz',FS_QUAYZ);this.pg=new Prog('quayland',CITYFS+FS_QUAYLAND,VS_QUAYLAND);this.p0=new Prog('quayw0',CITYFS+FS_QUAYW(0),VS_QUAYW);this.p1=new Prog('quayw1',CITYFS+FS_QUAYW(1),VS_QUAYW);},
 // a palm for near by: one bent trunk with the scars of its old leaves, the cut stalks under the crown, feathered leaves in three storeys, some dry ones hanging. Materials: 0 trunk, 1 leaf, 2 dry leaf, 3 stalk
 palm(Geo){const G=new Geo(),R=rng(881),H=8.6,ax=t=>[1.25*t*t,H*t,.25*sin(t*3.1)],n=9,K=12,ring=(t,r)=>Array.from({length:n+1},(_,i)=>{const a=i/n*2*PI,c=ax(t);return[c[0]+cos(a)*r,c[1],c[2]+sin(a)*r];}),rad=t=>.165+.15*Math.exp(-t*9)+.05*(1-t)+.05*sstep(.90,1,t);
  for(let k=0;k<K;k++){const a=k/K,b=(k+1)/K,A=ring(a,rad(a)),B=ring(b,rad(b)),i0=G.v.length;for(let i=0;i<n;i++)G.quad(A[i],A[i+1],B[i+1],B[i],0,[[i/n,a*H],[(i+1)/n,a*H],[(i+1)/n,b*H],[i/n,b*H]]);for(let i=i0;i<G.v.length;i+=9){const c=ax(G.v[i+1]/H),q=V.norm([G.v[i]-c[0],0,G.v[i+2]-c[2]]);G.v[i+3]=q[0];G.v[i+4]=q[1];G.v[i+5]=q[2];}}
  const T=ax(1);for(let k=0;k<16;k++){const a=k*2.4,y=T[1]-.75+k*.05,c=ax(y/H);G.bar([c[0]+cos(a)*.15,y,c[2]+sin(a)*.15],[c[0]+cos(a)*.42,y+.42,c[2]+sin(a)*.42],.10,3);}
  // up: how steeply the leaf leaves the crown, dr: how far it hangs over, L: length
  const leaf=(a,up,dr,L,W,m)=>{const d=[cos(a),sin(a)],e=[-d[1],d[0]],N=9,tw=(R()-.5)*.5;let q=null;for(let i=0;i<=N;i++){const t=i/N,r=L*(t-.16*dr*t*t*t),y=T[1]+.05+L*(up*t-dr*t*t*(.55+.45*t)),w=W*Math.pow(max(sin(PI*Math.min(.985,.06+t*.93)),.02),.62)*(1-.35*t),fo=.55-.25*t,c=[T[0]+d[0]*r,y,T[2]+d[1]*r],P=s=>[c[0]+e[0]*w*s*cos(fo),c[1]-w*sin(fo)+tw*w*s,c[2]+e[1]*w*s*cos(fo)],n_={c,l:P(1),r:P(-1),t};if(q){G.quad(q.c,c,n_.l,q.l,m,[[0,q.t*L],[0,t*L],[1,t*L],[1,q.t*L]]);G.quad(q.c,c,n_.r,q.r,m,[[0,q.t*L],[0,t*L],[1,t*L],[1,q.t*L]]);G.bar(q.c,c,.055*(1-.75*t),3);}q=n_;}};
  for(let k=0;k<26;k++){const s=k/25,a=k*2.39996+R()*.3;leaf(a,mix(1.05,.02,Math.pow(s,.8))+R()*.12,mix(.62,.72,s)+R()*.16,mix(2.9,3.9,Math.min(1,s*2))*(.92+R()*.16),.62,1);}for(let k=0;k<6;k++)leaf(k*1.13+R(),-.25,.85+R()*.2,2.3+R()*.5,.42,2);return G;},
 draw(cc,pc,A,B,f){const N=LAP.now;if(!N||N.am!==1||N.j<=-70||N.j>=LAP.K||A.S>this.S1+2)return;if(!this.S)this.build();const S=this.S,E=SCENES.E,P=POST,T=LAP.T(this.FR),O=[N.lane+this.O[0],this.O[1],this.O[2]],rise=j=>max(.02,sstep(-70,-20,j)),
   // long before the seam it rises out of the ground, as small as a finger there, as the houses do
   mv=(c0,j)=>{const c=LAP.cam(c0,T),h=rise(j),Z=[1,0,0,0,0,h,0,0,0,0,1,0,0,0,0,1],r={...c,pos:V.add(c.pos,O),w:M.mul(M.tr(...O),c.w),view:M.mul(c.view,M.tr(-O[0],-O[1],-O[2])),vp:M.mul(c.vp,M.tr(-O[0],-O[1],-O[2]))};if(h<1){r.pos=[r.pos[0],r.pos[1]/h,r.pos[2]];r.vp=M.mul(r.vp,Z);r.view=M.mul(r.view,Z);}return r;},
   fl=c=>{const m=[1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1];return{...c,pos:[c.pos[0],-c.pos[1],c.pos[2]],vp:M.mul(c.vp,m),view:M.mul(c.view,m)};},cam=mv(cc,N.j),pcam=mv(pc,N.j-.5),fc=4812+f-784,mk=(a,b)=>({f:fc,t:fc/FPS,cam:a,pcam:b,pass:'main',vis:frustum(a.vp),u:E.uni(a,b,fc)}),X=mk(cam,pcam),Y=mk(fl(cam),fl(pcam)),g=gl;
  const df=g.getParameter(g.DEPTH_FUNC);E.rt.bind([0,0,0,0]);
  // what the track has drawn stays before it, only its ground behind the barrier gives way
  {const m=M.persp(cc.F,ASP,.2,4000);g.enable(g.DEPTH_TEST);g.depthFunc(g.ALWAYS);g.depthMask(true);g.colorMask(false,false,false,false);g.disable(g.BLEND);fsq(this.pz,{uV:P.env.tex[1],uP:[m[10],m[14]],uW:cc.w,uF:cc.F,uAsp:ASP,uX:this.ux,uE:[this.A0,this.S1],...LAP.U()});g.colorMask(true,true,true,true);}
  g.disable(g.CULL_FACE);g.depthFunc(g.LEQUAL);X.u.uClip=Y.u.uClip=.02;X.u.uBox=Y.u.uBox=[1e6,1e6,1,1];/* the city's map ends far from here: its streets and their warm haze are not those of this place */const things=(Z,all)=>{for(const m of this.boats){S.pb.use({...Z.u,...m.u});m.b.draw(Z,!all);}this.pf.use(Z.u);this.palms.draw(Z);},lamps=Z=>{g.depthMask(false);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);S.pl.use(Z.u);this.lm.draw();g.disable(g.BLEND);g.depthMask(true);};
  const k=sstep(-70,-20,N.j);S.ps.use({...X.u,uFd:this.fd});this.still.draw();S.ps.set('uFd',[0,0,0]);this.pg.use({...X.u,uK:k});this.land.draw();
  // the sky in the water, in it the mirror image of all that stands there, over both the water's own colour and its ripples
  g.depthMask(false);this.p0.use({...X.u,uK:k});this.w.draw();g.depthMask(true);things(Y,0);lamps(Y);
  g.depthMask(false);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.drawBuffers([g.COLOR_ATTACHMENT0,g.NONE]);this.p1.use({...X.u,uK:k});this.w.draw();g.drawBuffers([g.COLOR_ATTACHMENT0,g.COLOR_ATTACHMENT1]);g.disable(g.BLEND);g.depthMask(true);
  things(X,1);lamps(X);
  E.rt.resolve();P.env.bind();g.disable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);fsq(HARB.pc||(HARB.pc=new Prog('harbin',FS_HARBIN)),{uC:E.rt.tex[0],uV:E.rt.tex[1],uGn:HARB.gn});g.disable(g.BLEND);g.enable(g.DEPTH_TEST);g.depthFunc(df);}};
// distances of the track's picture as depth; the flat ground beyond x uE.x, between the metres uE.y and uE.z, counts as far away
const FS_QUAYZ=`precision highp float;`+G_LAP+`in vec2 uv;uniform sampler2D uV;uniform vec2 uP;uniform mat4 uW;uniform float uF,uAsp;uniform vec2 uE;uniform vec4 uX[48];float xe(float s){float q=clamp((s-uE.x)/4.,0.,190.);int i=int(q);return mix(uX[i>>2][i&3],uX[(i+1)>>2][(i+1)&3],q-float(i));}layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float z=texture(uV,uv).z;z=z<=0.?3900.:min(z,3900.);vec3 e=uW[3].xyz,d=mat3(uW)*vec3((uv*2.-1.)*vec2(uAsp,1.)/uF,-1.);
 // the track keeps for its ground the way along the road, not the depth: so the ground is found by the look itself, and gets its true depth
 if(d.y<-1e-4){float t=-e.y/d.y;vec3 p=e+d*t;float g=e.z-p.z;if(abs(z-min(g,3900.))<.03*g+.12+t*t*3./(max(e.y,.5)*uF*540.)){z=min(t,3900.);vec2 q=lapInv(p.xz);if(q.y>uE.x&&q.y<uE.y&&q.x>xe(q.y))z=3900.;}}gl_FragDepth=clamp(.5+.5*(uP.y/z-uP.x),0.,1.);oC=vec4(0.);oV=vec4(0.);}`;
const VS_QUAYW=CITYVS+`layout(location=0)in vec3 aP;out vec3 vP;out vec4 vA,vB;void main(){vP=aP;vA=uVP*vec4(aP,1.);vB=uPVP*vec4(aP,1.);gl_Position=vA;}`;
const FS_QUAYW=over=>`uniform float uK;in vec3 vP;in vec4 vA,vB;void main(){vec3 v=vP-uEye;float l=length(v);v/=l;vec2 q=vP.xz;float fw=max(fwidth(q.x),fwidth(q.y));vec3 a=n2d(q*.09+vec2(uT*.11,uT*.07)),b=n2d(q*.37-uT*.33+7.),c3=n2d(q*1.25+vec2(-uT*.9,uT*.6)+3.);
 vec2 sl=a.yz*.022+b.yz*.020*(1.-smoothstep(.5,2.,fw))+c3.yz*.022*(1.-smoothstep(.15,.7,fw));vec3 n=normalize(vec3(sl.x,1.,sl.y));float cs=max(0.,-dot(v,n)),f=.035+.965*pow(1.-cs,4.);
`+(over?` float k=clamp(1.08-f*1.05-.28*smoothstep(.45,.75,b.x),.16,.74);vec3 c=D(5.,24.,40.)*k*(.75+.5*a.x)+D(34.,58.,108.)*max(0.,sl.x*9.+sl.y*3.)*.22+vec3(1.,.66,.34)*max(0.,-sl.x*8.)*.050*exp(-max(vP.x-111.,0.)*.05);k*=uK;o=vec4(cair(c/max(k,.01)*uK,vP)*k,k);vel=vec4(0.);}`
 :` vec3 r=reflect(v,n);r.y=abs(r.y)+.01;o=vec4(cair(skyR(r),vP)*uK,uK);vel=velo(vA,vB);}`);
// the ground of the place: slabs in fields, darker joints, damp patches; pools of light under the lamps (the same grid as in build), oil and wheel marks where the boats stand
const VS_QUAYLAND=CITYVS+`layout(location=0)in vec3 aP;layout(location=1)in vec2 aU;out vec3 vP;out vec2 vU;out vec4 vA,vB;void main(){vP=aP;vU=aU;vA=uVP*vec4(aP,1.);vB=uPVP*vec4(aP,1.);gl_Position=vA;}`;
const FS_QUAYLAND=`uniform float uK;in vec3 vP;in vec2 vU;in vec4 vA,vB;float jn(float x,float h){float w=fwidth(x)+1e-4,a=abs(fract(x)-.5);return smoothstep(.5-h-w,.5-h+w,a)*min(1.,h*2.5/w);}
void main(){vec3 v=vP-uEye;float l=length(v);v/=l;vec2 u=vU,f=u/vec2(1.2,.8);float fw=max(fwidth(f.x),fwidth(f.y)),far=smoothstep(.25,.8,fw);f.x+=.5*step(1.,mod(f.y,2.));vec2 id=floor(f),F=floor(u/9.);
 vec3 al=mix(D(142.,130.,118.),D(116.,112.,112.),step(.5,h12(ivec2(F)+40)))*mix(.84+.32*h12(ivec2(id)+500),1.,far)*(.80+.42*n2(u*.23));al*=1.-.45*(1.-far)*max(jn(f.x,.012),jn(f.y,.018));al*=1.-.30*max(jn(u.x/9.,.006),jn(u.y/9.,.006));
 float yard=smoothstep(684.,690.,u.y),st=n2(vec2(u.x*.9,u.y*.11)+9.);al=mix(al,al*vec3(.55,.56,.60),yard*smoothstep(.45,.75,st)*.8);
 vec2 q=(fract(u/vec2(18.,20.))-.5)*vec2(18.,20.);float d2=dot(q,q);vec3 em=vec3(1.,.66,.34)*(1.25*exp(-d2*.030)+.16);
 float wet=smoothstep(.42,.70,n2(u*.17+3.));al*=mix(1.,.62,wet);vec3 r=reflect(v,normalize(vec3((n2(u*3.)-.5)*.03,1.,(n2(u*3.+7.)-.5)*.03)));float fr=.03+.97*pow(1.-max(-v.y,0.),5.);
 vec3 c=al*(clight(vec3(0.,1.,0.),0.,9.)*.80+em+vec3(.62,.76,1.)*.16)+csky(vec3(r.x,abs(r.y)+.02,r.z))*fr*mix(.10,.55,wet);o=vec4(cair(c,vP)*uK,uK);vel=velo(vA,vB);}`;
const VS_QUAYPALM=CITYVS+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in float aM;layout(location=3)in vec2 aU;layout(location=4)in vec4 iA;layout(location=5)in vec4 iB;out vec3 vP,vN;out vec2 vU;out float vH;flat out float vM,vR;out vec4 vA,vB;
void main(){float ph=iB.y*40.,h=aP.y/8.6,k=smoothstep(.98,1.08,length(vec3(aP.xz-vec2(1.25,0.),aP.y-8.6))*.35+.6)*step(.5,aM);vec3 p=aP*iB.x;p.xz+=vec2(sin(uT*1.1+ph),cos(uT*.9+ph))*h*h*.05;p+=vec3(sin(uT*1.9+ph+aP.z*1.7),sin(uT*1.5+ph*2.+aP.x*1.3)*.8,cos(uT*1.7+ph+aP.x*1.9))*.045*k;
 float c=cos(iA.w),s=sin(iA.w);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+iA.xyz;vec3 n=aN;n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);vP=p;vN=n;vU=aU;vH=aP.y*iB.x;vM=aM;vR=iB.y;vA=uVP*vec4(p,1.);vB=uPVP*vec4(p,1.);gl_Position=vA;}`;
const FS_QUAYPALM=`in vec3 vP,vN;in vec2 vU;in float vH;flat in float vM,vR;in vec4 vA,vB;void main(){if(vP.y<uClip)discard;vec3 v=vP-uEye;float l=length(v);v/=l;vec3 n=normalize(vN);if(dot(n,v)>0.)n=-n;int m=int(vM+.5);vec3 al;float thr=0.;
 if(m==0){float q=vU.y/.17+.35*n2(vec2(vU.x*4.,vU.y*2.)),far=smoothstep(.25,.8,fwidth(q)),g=fract(q);al=D(134.,112.,90.)*mix(.55+.55*smoothstep(.02,.30,g)*smoothstep(1.,.85,g),.84,far)*(.72+.5*n2(vec2(vU.x*14.,vU.y*3.)));}
 else if(m==3)al=vP.y<0.?vec3(0.):D(122.,112.,58.)*.8;
 else{// leaflets stand in a slant on the stalk, narrow towards their tips, each of its own length; far off they melt into a narrower whole
  float q=vU.y*11.5-vU.x*3.1,far=smoothstep(.22,.62,max(fwidth(q),fwidth(vU.x)*1.5)),id=floor(q),r=h12(ivec2(int(id),int(vR*63.)+m)),g=abs(fract(q)-.5),hw=mix(.47,.13,vU.x*vU.x);
  if(vU.x>mix(.80+.20*r,.76,far)||(far<.98&&g>mix(hw,.62,far)))discard;
  al=m==1?mix(vec3(.030,.066,.020),vec3(.070,.110,.032),r*(1.-far)+.5*far):mix(vec3(.17,.115,.055),vec3(.25,.18,.09),r);al*=mix(.72+.45*smoothstep(hw,0.,g),1.,far)*mix(.62,1.,smoothstep(0.,.25,vU.x));thr=m==1?.55:.25;}
 // the sky, the flood lights of the track from above, a small lamp in the paving under each palm, light that comes through the leaves
 vec3 up=vec3(1.,.66,.34),L=clight(n,0.,9.)*.85+vec3(.62,.76,1.)*(.10+.62*max(n.y,0.))+vec3(.62,.76,1.)*thr*.35*max(-n.y,0.);
 L+=up*(m==0?1.15*exp(-vH*.26)+.18:(.24*max(-n.y,0.)+.07)*exp(-max(vH-6.,0.)*.16));o=vec4(cair(al*L,vP),1.);vel=velo(vA,vB);}`;
Object.assign(LAP,{quay(cc,pc,A,B,f){QUAY.draw(cc,pc,A,B,f);}});
