// ---------- take-off (leg T): everything round her on the hill and in the valley, which the wind of the take-off turns upside down: fences and a gate, dry grass and flowers,
// washing, a cottage, a windmill, straw bales, hens; and from above the village, the car, the bridge and the boats. Metres, +y up, SPOT at the origin; she sets out towards -z.
const FARM=(()=>{
 const BL=7705,lerp=V.mix,add=V.add,sub=V.sub,mul=V.mul,norm=V.norm,cross=V.cross;
 // ---- building: corners [place 3, normal 3, colour 3, kind 1]
 let O=[];
 const v=(p,n,c,m)=>{O.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0]/255,c[1]/255,c[2]/255,m||0);};
 const tri=(a,b,c,col,m)=>{const n=norm(cross(sub(b,a),sub(c,a)));v(a,n,col,m);v(b,n,col,m);v(c,n,col,m);};
 const quad=(a,b,c,d,col,m)=>{tri(a,b,c,col,m);tri(a,c,d,col,m);};
 // a box from its middle, half sizes, turned by yaw
 const box=(p,s,col,yaw=0,m=0)=>{const cy=cos(yaw),sy=sin(yaw),q=(x,y,z)=>[p[0]+cy*x*s[0]+sy*z*s[2],p[1]+y*s[1],p[2]-sy*x*s[0]+cy*z*s[2]];
  for(const f of[[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]])quad(...f.map(c=>q(...c)),col,m);};
 // a rounded lump: ellipsoid with half sizes r along the directions ax (x, y, z)
 const ball=(p,r,col,m=0,ax=null,A=12,B=8)=>{const X=ax?ax[0]:[1,0,0],Y=ax?ax[1]:[0,1,0],Z=ax?ax[2]:[0,0,1],P=[];for(let j=0;j<=B;j++){const e=j/B*PI-PI/2;for(let i=0;i<=A;i++){const a=i/A*TAU,d=[cos(a)*cos(e),sin(e),sin(a)*cos(e)];
    const q=[0,1,2].map(k=>p[k]+X[k]*d[0]*r[0]+Y[k]*d[1]*r[1]+Z[k]*d[2]*r[2]),n=norm([0,1,2].map(k=>X[k]*d[0]/r[0]+Y[k]*d[1]/r[1]+Z[k]*d[2]/r[2]));P.push([q,n]);}}
   for(let j=0;j<B;j++)for(let i=0;i<A;i++){const k=j*(A+1)+i;for(const t of[k,k+A+2,k+1,k,k+A+1,k+A+2])v(P[t][0],P[t][1],col,m);}};
 // a round limb from a to b, radius ra to rb
 const limb=(a,b,ra,rb,col,m=0,A=8)=>{const t=norm(sub(b,a)),x=norm(cross(Math.abs(t[1])>.95?[1,0,0]:[0,1,0],t)),y=cross(t,x);for(let i=0;i<A;i++){const P=[];for(const k of[i,i+1]){const q=k/A*TAU,d=add(mul(x,cos(q)),mul(y,sin(q)));P.push([add(a,mul(d,ra)),d],[add(b,mul(d,rb)),d]);}
    for(const k of[0,2,3,0,3,1])v(P[k][0],P[k][1],col,m);}};
 // wood: an uneven round piece along the points P; w: [height over width]. kind 5: place on it = [round 0-1, metres along / 8, tone]
 const pole=(P,r0,r1,seed,tone,o={})=>{const A=o.n||9,m=P.length,flat=o.w||1,R_=[];let len=0;for(let i=0;i<m;i++){const a=P[max(i-1,0)],b=P[min(i+1,m-1)],t=norm(sub(b,a)),x=norm(cross(Math.abs(t[1])>.9?[0,0,1]:[0,1,0],t)),y=cross(t,x);if(i)len+=V.len(sub(P[i],P[i-1]));const row=[];
    for(let k=0;k<=A;k++){const q=(k%A)/A*TAU,w=1+.26*(noise3(cos(q)*1.3+seed*7.1,sin(q)*1.3+seed,len*1.6+seed*3)-.5)+.10*(noise3(cos(q)*3.1+seed,sin(q)*3.1,len*7)-.5),r=mix(r0,r1,i/(m-1))*w*(o.tip&&i===m-1?o.tip:1),d=add(mul(x,cos(q)*(flat>1?1/flat:1)),mul(y,sin(q)*(flat<1?flat:1)));row.push([add(P[i],mul(d,r)),norm(d),k/A,len/8]);}R_.push(row);}
   const pv=(q,m_=5)=>v(q[0],q[1],[q[2]*255,q[3]*255,tone*255],m_);for(let i=0;i<m-1;i++)for(let k=0;k<A;k++)for(const[a,b]of[[0,0],[1,1],[0,1],[0,0],[1,0],[1,1]])pv(R_[i+a][k+b]);
   // cut ends with their rings
   for(const e of[0,m-1]){const t=norm(e?sub(P[m-1],P[m-2]):sub(P[0],P[1])),c=add(P[e],mul(t,e?(o.cap||0):0));for(let k=0;k<A;k++){const a=R_[e][k],b=R_[e][k+1];for(const[p,u]of[[c,0],[a[0],1],[b[0],1]])v(p,t,[u*255,(k/A)*255,tone*255],6);}}};
 // a board: a box with the grain along its longest side, turned like obox
 const board=(p,X,Y,Z,s,tone)=>{const g=s[0]>=s[1]&&s[0]>=s[2]?0:s[1]>=s[2]?1:2,q=(a,b,c)=>[0,1,2].map(k=>p[k]+X[k]*a*s[0]+Y[k]*b*s[1]+Z[k]*c*s[2]);for(const f of[[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]]){
    const P=f.map(c=>q(...c)),n=norm(cross(sub(P[1],P[0]),sub(P[2],P[0]))),U=f.map(c=>[(tone*3.7%1)+(c[(g+1)%3]*s[(g+1)%3]+c[(g+2)%3]*s[(g+2)%3])*4.2+.5,(c[g]*s[g]+3)/8,tone]);for(const i of[0,1,2,0,2,3])v(P[i],n,U[i].map(a=>a*255),5);}};
 // a chain of limbs with round joints
 const chain=(pts,r,col,m)=>{for(let i=0;i<pts.length-1;i++){limb(pts[i],pts[i+1],r[i],r[i+1],col,m);ball(pts[i+1],[r[i+1],r[i+1],r[i+1]],col,m,null,8,5);}};
 // a cloth hanging from the edge a-b: swung out towards `out` by `lift` (0 hangs, 1 level), waving
 const cloth=(a,b,len,col,out,lift,t,ph)=>{const N=6,M_=6,P=(i,j)=>{const u=i/N,w=j/M_,top=lerp(a,b,u),an=lift*1.45+sin(t*9+ph+w*5+u*2.3)*(.05+.32*lift)*w;return add(add(top,[0,-cos(an)*len*w,0]),mul(out,sin(an)*len*w+sin(t*6+ph+u*7)*.02*w));};
   for(let i=0;i<N;i++)for(let j=0;j<M_;j++)quad(P(i,j),P(i+1,j),P(i+1,j+1),P(i,j+1),col,2);};
 // ---- the wind where something stands: how hard it blows outwards (0..), from the rings
 const gust=(p,f)=>{const R=TAKEOFF.ring(f),d=Math.hypot(p[0],p[2]);let s=0;for(const[rad_,k]of R){const x=(d-rad_)/(.6+rad_*.08);s+=k*Math.exp(-x*x)*(x<0?1:.8);if(d<rad_)s+=k*.3*Math.exp(-(rad_-d)*.12);}return s;};
 const away=p=>{const d=Math.hypot(p[0],p[2])||1;return[p[0]/d,0,p[2]/d];};
 // steady push that builds as the magic gathers
 const breeze=(p,f)=>clamp((blow?blow(p):0)+.06+.18*sstep(7600,7690,f)+gust(p,f)*.75+(f>=BL?.55*sstep(BL,BL+5,f)*(1-.75*sstep(BL+20,BL+90,f)):0),0,1.25);
 const ground=(x,z)=>TAKEOFF.ground(x,z);

 // ---- the quiet place by the path, seen from behind her (the eye looks along -z; left is -x). Nothing stands straight behind her shape. Rebuilt every picture.
 const pathX=z=>.25*sin(z*.19)+2.6*sin(z*.047+1.)-2.19+(z<0?.0008*z*z:0);
 const obox=(p,X,Y,Z,s,col,m)=>{const q=(a,b,c)=>[0,1,2].map(k=>p[k]+X[k]*a*s[0]+Y[k]*b*s[1]+Z[k]*c*s[2]);
   for(const f of[[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]],[[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]],[[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]],[[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]],[[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]])quad(...f.map(c=>q(...c)),col,m);};
 const straw=[232,200,104];
 // fences: posts and two rails; [side of the path, offset, from z, to z, gap for the gate]
 const FENCES=[[1.75,5.,-20.],[-1.9,1.2,-3.4],[-1.9,-4.9,-17.]];
 function fences(f,L=FENCES){const t=f/30;let id=0;for(const[off,z0,z1]of L){let prev=null;const n=Math.max(1,Math.round((z0-z1)/1.15));for(let j=0;j<=n;j++){id++;const z=mix(z0,z1,j/n),x=pathX(z)+off,g=ground(x,z),h=k=>hash1(id*3.7+k),sk=f>=BL?sin(t*31+z*2.7)*.035*(1-sstep(BL+12,BL+70,f))*sstep(BL,BL+4,f):0,o=away([x,0,z]),lean=[(h(1)-.5)*.10,0,(h(2)-.5)*.08],H=.84+.10*(h(3)-.5),
      P=u=>[x+(lean[0]*u+o[0]*sk*u),g-.12+(H+.12)*u,z+(lean[2]+o[2]*sk)*u];
     if(off>0&&PATHMAP.fork(x,z)<.45){prev=null;continue;}   // the gap where the fork of the path goes through
     pole([0,.14,.28,.42,.55,.68,.8,.92,.985,1].map(P),.064,.050,id*.37,.15+.5*h(4),{cap:.010,n:Math.hypot(x-.5,z-2.3)<6?18:10,tip:.80});prev=prev&&{p:prev};const at=y=>P((y+.12)/(H+.12)),me={at,h},last=prev&&prev.p;
     // split rails, laid from post to post; they pass each other at the post, sag a little, and no two are alike
     if(prev&&prev.p)prev=prev.p;if(prev)[.31,.64].forEach((y,k)=>{const a=prev.at(y+.05*(prev.h(5+k)-.5)),b=at(y+.05*(h(5+k)-.5)),d=norm(sub(b,a)),side=(j+k)%2?.034:-.034,a1=add(sub(a,mul(d,.13)),[side,.012*(j%2?1:-1),0]),b1=add(add(b,mul(d,.13)),[side,.012*(j%2?1:-1),0]);
        pole([0,.2,.4,.6,.8,1].map(u=>add(lerp(a1,b1,u),[(noise3(u*3+id,k,1.5)-.5)*.022,-.016*sin(u*PI)+(noise3(u*3+id,k+5,3.5)-.5)*.018,0])),.036,.029,id*.91+k*3.3,.2+.6*h(8+k),{n:8,w:.82});});
     // two strands of rusty wire on the field side: slack, with barbs; a staple at every post. As thin as the picture can hold
     if(L===FENCES||z<14){const sd=off>0?1:-1,ew=d=>max(.0015,d*.00062),dd=Math.hypot(x-.5,z-2.3);for(const wy of[.76,.47]){const b=add(at(wy),[sd*.056,0,0]);if(dd<16)limb(add(b,[-sd*.012,.008,0]),add(b,[sd*.004,-.008,0]),ew(dd)*1.3,ew(dd)*1.3,[96,74,58],0,4);if(last&&dd<22){const a=add(last.at(wy),[sd*.056,0,0]),q=u=>add(lerp(a,b,u),[0,-(.020+.018*h(wy*9))*sin(u*PI),0]),N=dd<9?8:4;for(let i=0;i<N;i++)limb(q(i/N),q((i+1)/N),ew(dd),ew(dd),[112,86,66],0,4);
        if(dd<8)for(let i=1;i<9;i++){const c=q((i+.3*h(i+wy))/9.3),an=h(i*3+wy)*6;for(const e of[0,1]){const v_=[cos(an+e*1.7)*.4*.013,sin(an+e*1.7)*.013,cos(an*2+e)*.006];limb(sub(c,v_),add(c,v_),ew(dd)*.9,ew(dd)*.35,[126,98,76],0,3);}}}}}
     prev=me;}}
   if(L!==FENCES)return;   // others only: more of the fence (38z_night.js)
   // the old gate: it flies open at the blast and swings to rest
   const za=-3.4,zb=-4.9,a=[pathX(za)-1.9,0,za],b=[pathX(zb)-1.9,0,zb];a[1]=ground(a[0],za);const s=(f-BL-2)/30,ang=s>0?-1.9*(1-Math.exp(-s*5)*cos(s*7)):breeze(a,f)*-.06*(1+sin(t*5)),d=norm([b[0]-a[0],0,b[2]-a[2]]),c=cos(ang),sn=sin(ang),e=[c*d[0]+sn*d[2],0,-sn*d[0]+c*d[2]],nn=[-e[2],0,e[0]],
    P=(u,h)=>add(a,[e[0]*u,h,e[2]*u]);for(const[u,w]of[[.05,.040],[1.42,.040]])board(P(u,.60),e,[0,1,0],nn,[w,.50,.022],.86);for(const u of[.30,.52,.74,.96,1.18])board(add(P(u,.60+.03*sin(u*9)),mul(nn,.024)),e,[0,1,0],nn,[.040,.42,.010],.80+.08*sin(u*21));
    for(const[p,h]of[[a,1.32],[b,1.32]])pole([-.12,.4,.85,h].map(y=>[p[0]-.06+.01*sin(y*3),a[1]+y,p[2]]),.092,.080,p[2]*.7,.35,{n:11,cap:.03});for(const h of[.30,.88])board(P(.735,h),e,[0,1,0],nn,[.70,.040,.016],.78);{const q=norm(sub(P(1.40,.86),P(.07,.32))),y=norm(cross(nn,q));board(lerp(P(1.40,.86),P(.07,.32),.5),q,y,nn,[.70,.034,.014],.74);}
    for(const h of[.30,.88])limb(P(.02,h),P(.24,h),.012,.010,[52,48,50],4,6);}
 // washing on a line, further off to the left
 function washing(f){const t=f/30,a=[2.4,ground(2.4,-9.4),-9.4],b=[5.,ground(5.,-7.6),-7.6],kn=1.52*sstep(BL+3.0,BL+5.8,f),top=p=>{const o=away(p);return add(p,[o[0]*1.85*sin(kn),1.85*cos(kn),o[2]*1.85*sin(kn)]);}/* the ring of the blast knocks the posts flat: she flies over them */,ta=top(a),tb=top(b);for(const[p,k]of[[a,.31],[b,.74]]){const o=away(p),up=(y,x=0)=>add(p,[o[0]*y*sin(kn)+x,y*cos(kn),o[2]*y*sin(kn)]);pole([-.12,.5,1.2,1.93].map(y=>add(up(y),[.012*sin(y*2.6+k*9),0,.010*sin(y*3.1+k*5)])),.056,.040,k,.42+.2*k,{n:9,cap:.02});const e=norm([-(b[2]-a[2]),0,b[0]-a[0]]);limb(add(up(1.80),mul(e,-.17)),add(up(1.80),mul(e,.17)),.022,.020,[112,92,70]);limb(up(1.85),up(1.88),.050,.050,[214,206,186],0,9);}
   const sag=u=>add(lerp(ta,tb,u),[0,-.09*sin(u*PI)+sin(t*7+u*6)*.015*breeze(a,f),0]);for(let i=0;i<12;i++)limb(sag(i/12),sag((i+1)/12),.01,.01,[226,218,200]);
   [[.05,.22,1.05,[244,240,230]],[.25,.36,.68,[214,70,58]],[.41,.55,.88,[84,132,190]],[.60,.67,.58,[246,200,80]],[.72,.93,1.0,[232,226,214]]].forEach(([u0,u1,len,col],i)=>{
     const p0=sag(u0),p1=sag(u1),out=away(p0),dn=sstep(BL+2.5,BL+5.4,f);/* the sheets stay on the line and are pressed flat on the ground with it: nothing flies past the eye */
     if(dn>0){const up=[0,.10*dn,0];cloth(add(p0,up),add(p1,up),len,col,out,mix(clamp(breeze(p0,f)*1.05,0,1),1.03,dn),t,i*2);}
     else{cloth(p0,p1,len,col,out,clamp(breeze(p0,f)*1.05,0,1),t,i*2);for(const p of[p0,p1])box(p,[.016,.04,.016],[190,150,100]);}});}
 // a stone cottage to the left, turned to the path: warm windows, shutters that bang
 const COT=[-4.9,-9.6],YAW=2.16;
 const cot=(x,y,z)=>[COT[0]+cos(YAW)*x+sin(YAW)*z,ground(...COT)+y,COT[1]-sin(YAW)*x+cos(YAW)*z];
 let HOUSE=null;
 function cottage(f){const t=f/30,q=cot,bx=(p,s,col,m)=>box(p,s,col,YAW,m),X=[cos(YAW),0,-sin(YAW)],Z=[sin(YAW),0,cos(YAW)],Y=[0,1,0];
   if(!HOUSE){const keep=O;O=[];const R=rng(6161);
    // walls: kind 7, place on the wall = [metres along / 8, metres up / 8, tone]
    const wall=(P,uv,tone)=>{const n=norm(cross(sub(P[1],P[0]),sub(P[2],P[0])));for(let i=1;i<P.length-1;i++)for(const k of[0,i,i+1])v(P[k],n,[uv[k][0]/8*255,uv[k][1]/8*255,tone*255],7);};
    const W_=(x0,z0,x1,z1,h0,h1,u0)=>{const l=Math.hypot(x1-x0,z1-z0);wall([q(x0,h0,z0),q(x1,h0,z1),q(x1,h1,z1),q(x0,h1,z0)],[[u0,h0],[u0+l,h0],[u0+l,h1],[u0,h1]],.5);};
    W_(-1.25,-1.6,-1.25,1.6,-.2,2.12,.3);W_(1.25,1.6,1.25,-1.6,-.2,2.12,4.);for(const d of[-1,1]){W_(d*1.25,d*1.6,-d*1.25,d*1.6,-.2,2.12,d>0?1.7:5.6);wall([q(d*1.25,2.1,d*1.6),q(-d*1.25,2.1,d*1.6),q(0,3.06,d*1.6)],[[1,2.1],[3.5,2.1],[2.25,3.06]],.5);
     // corner stones, the beam under the gable, its boards
     for(const e of[-1,1])for(let i=0;i<8;i++){const w=i%2?.17:.11;bx(q(d*1.25+(-d)*w*.62,.13+i*.262,e*1.6+(-e)*(.28-w)*.62),[w,.122,.28-w],[176+24*R(),162+22*R(),140+20*R()],8);}
     board(q(0,2.12,d*1.63),X,Y,Z,[1.36,.07,.05],.30);for(const e of[-1,1]){const a=q(e*1.46,2.02,d*1.74),b=q(0,3.20,d*1.74),u=norm(sub(b,a)),n=norm(cross(u,Z));board(lerp(a,b,.5),u,n,Z,[.94,.075,.022],.24);}board(q(0,2.62,d*1.63),X,Y,Z,[.05,.42,.035],.30);}
    // tiles: rows from the eaves up, each tile a little askew, its lower edge standing free
    // The same two faces per tile, carrying the place on that tile so
    // the painted seams follow its tilt and the irregular lower lip.
    const tile=(a,b,c,d,u,tone)=>{
      const P=[a,b,c,d],U=[u,u+.5,u+.5,u];
      for(const j of [1,2]){
       const n=norm(cross(sub(P[j],a),sub(P[j+1],a)));
       for(const i of [0,j,j+1])v(P[i],n,[U[i]*255,i<2?0:255,tone*255],17);
      }};
    const nr=15,nc=20;for(const d of[-1,1]){const E=u=>[d*1.52*(1-u),2.02+1.17*u-.05*sin(u*PI),0],N0=norm([d*1.17,1.52,0]);quad(q(d*1.50,1.99,-1.74),q(d*1.50,1.99,1.74),q(0,3.13,1.74),q(0,3.13,-1.74),[86,62,48],0);
     for(let r=0;r<nr;r++)for(let c=0;c<=nc;c++){const w=3.56/nc,z0=-1.78+w*(c-(r%2?.5:0)),z1=z0+w*.965;if(z1<-1.80||z0>1.80)continue;const h=R(),h2=R(),u0=r/nr-.012+(R()-.5)*.010,u1=u0+1.42/nr,li=.020+.014*h2,A=E(u0),B=E(min(1,u1)),za=max(z0,-1.80)+(R()-.5)*.010,zb=min(z1,1.80),
       up=(p,k,z)=>q(p[0]+N0[0]*k,p[1]+N0[1]*k,z),old=R()<.12,tone=old?.24*h:.30+.70*(h*.80+.20*(1.-h2));const zm=(za+zb)/2,cu=.011;
       const a0=up(A,li,za),am=up(A,li+cu,zm),a1=up(A,li,zb),b0=up(B,.006,za),bm=up(B,.006+cu,zm),b1=up(B,.006,zb),lo0=up(A,li-.024,za),lo1=up(A,li-.024,zb);
       tile(a0,am,bm,b0,0,tone);tile(am,a1,b1,bm,.5,tone);quad(lo0,lo1,a1,a0,[94+30*tone,51+15*tone,33],9);}}
    for(let i=0;i<15;i++){const z=-1.80+i*.25,h=R();for(let k=0;k<5;k++){const a=k/5*PI,b=(k+1)/5*PI,P=(e,zz,r)=>q(cos(e)*r,3.15+sin(e)*r*.8,zz);quad(P(a,z,.115),P(b,z,.115),P(b,z+.27,.100),P(a,z+.27,.100),[166+34*h,82+26*h,58+16*h],9);}}
    // chimney of small stones with a cap and a pot
    {const c=[.45,3.05,.8];for(let i=0;i<7;i++)bx(q(c[0]+(R()-.5)*.012,2.62+i*.155,c[2]+(R()-.5)*.012),[.205-.004*i,.073,.205-.004*i],[168+30*R(),146+26*R(),122+24*R()],8);bx(q(c[0],3.70,c[2]),[.25,.035,.25],[150,140,124],8);limb(q(c[0],3.72,c[2]),q(c[0],3.92,c[2]),.085,.075,[170,92,66],9,12);}
    // windows: deep reveals, painted frames, a stone sill, a box of flowers
    for(const d of[-1,1]){const z=d*.85;bx(q(-1.245,1.15,z),[.012,.39,.33],[70,62,56],8);{const n=norm(sub(q(-2,1,0),q(-1,1,0))),P=(a,b)=>q(-1.268,1.15+b*.355,z+a*.295);for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])v(P(a,b),n,[(a*.5+.5)*255,(b*.5+.5)*255,(d>0?.25:.75)*255],3);}for(const e of[-1,1]){board(q(-1.285,1.15,z+e*.30),Z,Y,X,[.026,.385,.022],.97);board(q(-1.285,1.15+e*.37,z),Z,Y,X,[.33,.024,.022],.97);}board(q(-1.282,1.15,z),Z,Y,X,[.015,.36,.014],.97);for(const y of[1.03,1.27])board(q(-1.282,y,z),Z,Y,X,[.29,.011,.013],.97);
     board(q(-1.29,1.60,z),Z,Y,X,[.44,.065,.035],.28);bx(q(-1.30,.745,z),[.075,.032,.40],[190,178,158],8);board(q(-1.40,.80,z),Z,Y,X,[.34,.055,.055],.40);
     for(let j=0;j<46;j++){const a=R(),p=q(-1.40+(R()-.5)*.13,.86+R()*.10,z+(a-.5)*.66),g=R()<.5;ball(p,g?[.026,.017,.026]:[.021,.018,.021],g?[70+40*R(),120+30*R(),52]:R()<.6?[222,48,56]:[246,150,176],0,null,6,4);}}
    // the door: planks, a frame, iron, a worn step
    bx(q(-1.245,.66,0),[.012,.72,.36],[62,54,48],8);for(let i=0;i<5;i++)board(q(-1.268,.64,-.24+i*.12),Z,Y,X,[.057,.64,.014],.62+.05*(i%2));for(const e of[-1,1])board(q(-1.285,.67,e*.335),Z,Y,X,[.036,.70,.026],.26);board(q(-1.285,1.40,0),Z,Y,X,[.44,.055,.035],.26);for(const y of[.30,1.02])board(q(-1.288,y,-.06),Z,Y,X,[.22,.016,.006],.02);ball(q(-1.30,.66,.20),[.018,.018,.018],[176,150,92],4,null,8,5);bx(q(-1.46,-.01,0),[.20,.06,.44],[172,162,146],8);
    HOUSE=O;O=keep;}
   for(let i=0;i<HOUSE.length;i++)O.push(HOUSE[i]);
   // shutters: they stir with the rings and bang in the blast
   for(const d of[-1,1]){const z=d*.85;for(const e of[-1,1]){const W=breeze(q(-1.3,1.15,z),f),a=f>=BL+4?Math.abs(sin((f-BL)*.55+d*1.3+e*.8))*1.9*(1-sstep(BL+20,BL+90,f)):W*.35*(1+sin(t*4+e)*.4)+.10,z0=z+e*.335,dz=[-sin(a),0,e*cos(a)],D_=V.norm(add(mul(X,dz[0]),mul(Z,dz[2]))),N=cross(D_,Y);
      const c=add(q(-1.30,1.15,z0),mul(D_,.165));for(let i=0;i<3;i++)obox(add(c,mul(D_,(i-1)*.108)),D_,Y,N,[.051,.385,.011],[46+10*i,120+11*i,91+5*i],18);for(const y of[-.25,.25])obox(add(add(c,[0,y,0]),mul(N,.016*e)),D_,Y,N,[.15,.028,.008],[33,79,60],18);}}}
 // the windmill in the middle distance: it stands still till the magic reaches it, then turns, and races after the blast
 const MILL=[3.9,-41.];MILL.night=[21,-41];   // by night it stands out in the meadow, free of the trees, and turns slowly (38z_night.js)
 function windmill(f){const[x,z]=asleep?MILL.night:MILL,g=ground(x,z),H=7.,base=[x,g,z],n=norm([-.27,0,.96]),r0=norm(cross([0,1,0],n)),hub=add([x,g+H-.15,z],mul(n,1.35));
   // the tower: limewashed rubble, a little hollow in its outline (kind 16: round it 0..1, up it 0..1), a plinth of bare stone
   const TR=h=>mix(1.72,1.06,Math.pow(clamp(h/H),.82)),A=30,ht=[-.4,.55,.56,1.6,2.8,4.,5.2,6.3,H];
   for(let j=0;j<ht.length-1;j++)for(let i=0;i<A;i++){const P=(i,k)=>{const q=i/A*TAU,h=ht[k],r=TR(h)+(j===0?.10:0);v([x+cos(q)*r,g+h,z+sin(q)*r],norm([cos(q),j===1?1.2:.10,sin(q)]),[i/A*255,clamp(h/H)*255,(j<2?1:0)*255],16);};for(const[a,b]of[[0,0],[1,1],[1,0],[0,0],[0,1],[1,1]])P(i+a,j+b);}
   const on=(e,h,o=0)=>{const r=TR(h),w=Math.sqrt(max(r*r-e*e,.01));return add(add([x,g+h,z],mul(r0,e)),mul(n,w+o));},wood=[96,70,48];
   // door in a stone frame, two steps
   box(on(0,.80,-.02),[.46,.86,.05],wood,-.27,10);for(const e of[-1,0,1])box(on(e*.28,.80,.03),[.012,.84,.012],[56,42,32],-.27);for(const h of[.38,1.22])box(on(0,h,.045),[.42,.035,.012],[52,46,42],-.27);
   for(const e of[-1,1])box(on(e*.56,.80,.01),[.10,.90,.10],[176,164,146],-.27,8);box(on(0,1.78,.03),[.70,.11,.12],[184,172,152],-.27,8);box(on(0,-.02,.30),[.75,.12,.30],[168,158,142],-.27,8);
   // two windows: deep frames, sill, shutters laid back against the wall
   for(const[h,k]of[[3.0,1],[5.15,.8]]){box(on(0,h,.0),[.20*k,.24*k,.05],[255,196,112],-.27,3);for(const e of[-1,1]){box(on(e*.225*k,h,.03),[.03,.27*k,.06],[214,204,184],-.27);box(on(e*.42*k,h,.02),[.15*k,.27*k,.022],[70,104,96],-.27,10);}box(on(0,h+.28*k,.03),[.30*k,.035,.08],[214,204,184],-.27);box(on(0,h-.28*k,.05),[.32*k,.035,.11],[186,176,156],-.27,8);box(on(0,h,.045),[.012,.24*k,.015],[214,204,184],-.27);}
   // the cap: rows of shingles, each lying over the next, a finial
   {const N=9,B=26,cap=j=>{const u=j/N;return[mix(1.36,.10,Math.pow(u,.92)),H-.06+1.62*u];};for(let j=0;j<N;j++){const[ra,ha]=cap(j),[rb,hb]=cap(j+1);for(let i=0;i<B;i++){const o=j%2*.5,a0=(i+o)/B*TAU,a1=(i+1+o)/B*TAU,t=hash1(i*7.3+j*31.7),P=(q,r,h)=>[x+cos(q)*r,g+h,z+sin(q)*r],c=[128+44*t,72+24*t,56+16*t];
     quad(P(a0,ra+.035,ha-.02*t),P(a1,ra+.035,ha-.02*t),P(a1,rb,hb+.03),P(a0,rb,hb+.03),c,9);quad(P(a0,ra-.02,ha-.015),P(a1,ra-.02,ha-.015),P(a1,ra+.035,ha-.02*t),P(a0,ra+.035,ha-.02*t),c.map(v=>v*.45),9);}}
    limb([x,g+H+1.5,z],[x,g+H+1.95,z],.05,.02,[70,66,64]);ball([x,g+H+1.72,z],[.085,.085,.085],[120,104,72],0,null,8,6);limb([x,g+H-.12,z],[x,g+H-.02,z],1.12,1.30,[104,78,56],0,24);}
   const q=f-7645,spin=asleep?.5+(f-7500)*.075:.55+(q>0?.45*(q/30)*(q/30)*(q<60?1:0)+(q>=60?1.8+1.8*(q-60)/30:0):0)+(f>BL?(f-BL)/30*5.5-1.8*(1-Math.exp(-(f-BL)/12)):0);
   limb(add([x,hub[1],z],mul(n,.8)),add(hub,mul(n,.10)),.15,.13,[82,66,54]);ball(add(hub,mul(n,.12)),[.17,.17,.17],[64,62,62],0,null,10,7);
   // the sails: a tapered stock, a ladder of laths with a rail outside, a narrow wind board on the other side, canvas that bellies between the laths
   for(let k=0;k<4;k++){const a=spin+k*PI/2,d=add(mul(r0,cos(a)),[0,sin(a),0]),e=add(mul(r0,-sin(a)),[0,cos(a),0]),P=(u,w,o=0)=>add(add(add(hub,mul(d,u)),mul(e,w)),mul(n,o+w*.16)),W=[122,92,66];limb(P(-.2,0),P(3.5,0),.075,.040,W);
     for(let i=0;i<9;i++)limb(P(.70+i*.335,-.16),P(.70+i*.335,.72),.020,.017,W,0,5);limb(P(.66,.72),P(3.42,.72),.022,.018,W,0,5);limb(P(.66,.36),P(3.42,.36),.014,.012,W,0,5);quad(P(.72,-.17,.01),P(3.38,-.17,.01),P(3.38,-.05,.01),P(.72,-.05,.01),[150,122,92],10);
     const NU=8,NW=3,C=(i,j)=>{const u=.72+i/NU*2.62,w=.07+j/NW*.62;return P(u,w,.035+.055*sin(j/NW*PI)*(.7+.3*sin(i*2.1+k*3)));};for(let i=0;i<NU;i++)for(let j=0;j<NW;j++){const t=.93+.07*hash1(i*3.1+j*7.7+k*13);quad(C(i,j),C(i+1,j),C(i+1,j+1),C(i,j+1),[238*t,226*t,200*t],2);}}}
 // close by: a milk can, a basket, and round straw bales that tumble
 function things(f){const t=f/30;
   for(const[x,z,h]of[[1.62,-1.7,.56],[1.95,-1.35,.46]]){const g=ground(x,z),s=max(0,f-BL-3)/30,k=x>1.8?min(1.5,s*5):0,up=norm([sin(k),cos(k),0]),p0=[x+min(s,.5)*.5*(x>1.8),g+sin(k)*.15,z],P=u=>add(p0,mul(up,u*h));
     const tin=[150,156,164],Q=[[0,.150],[.03,.172],[.06,.158],[.60,.160],[.63,.174],[.66,.160],[.72,.150],[.78,.124],[.83,.094],[.90,.086],[.905,.104],[.93,.108],[.96,.100],[.985,.070],[1,.012]];
     for(let i=1;i<Q.length;i++)limb(P(Q[i-1][0]),P(Q[i][0]),Q[i-1][1],Q[i][1],tin,4,20);const sd=cross(up,[0,0,1]);limb(add(P(1),mul(sd,-.035)),add(P(1.03),mul(sd,.035)),.012,.012,tin,4,6);
     for(const e of[-1,1]){const h=[[.60,.158],[.63,.215],[.70,.232],[.77,.205],[.80,.120]].map(([u,r])=>add(P(u),mul(sd,e*r)));chain(h,h.map(()=>.012),tin,4);}}
   {const x=-1.8,z=-1.15,g=ground(x,z);{const A=28;for(let k=0;k<A;k++){const a=k/A*TAU,b=(k+1)/A*TAU,P=(q,u)=>{const r=mix(.165,.235,Math.pow(u,.8));v([x+cos(q)*r,g+.245*u,z+sin(q)*r],norm([cos(q),-.25,sin(q)]),[(q/TAU)*255,u*255,127],13);};for(const[q,u]of[[a,0],[b,1],[a,1],[a,0],[b,0],[b,1]])P(q,u);}for(let k=0;k<A;k++){const a=k/A*TAU,b=(k+1)/A*TAU,P=q=>[x+cos(q)*.238,g+.245+.008*sin(q*14),z+sin(q)*.238];limb(P(a),P(b),.014,.014,k%2?[188,136,78]:[150,102,56],0,6);}}
     const h=[];for(let i=0;i<=8;i++){const a=i/8*PI;h.push([x+cos(a)*.21,g+.24+sin(a)*.2,z]);}chain(h,h.map(()=>.014),[158,112,64]);
     for(let i=0;i<9;i++)ball([x+(hash1(i)-.5)*.26,g+.25+hash1(i+3)*.03,z+(hash1(i+7)-.5)*.26],[.055,.05,.055],[[196,52,44],[226,160,60],[176,44,52]][i%3],0,null,8,6);}
   [[-3.5,-4.4],[-4.4,-5.1],[3.6,-5.2],[-3.2,-2.6]].forEach(([x,z],i)=>{const s=max(0,f-BL-2-i*1.5)/30,o=away([x,0,z]),run=2.6*(1-Math.exp(-s*1.6))*1.6,px=x+o[0]*run,pz=z+o[2]*run,R=.40,p=[px,ground(px,pz)+R*.96+Math.abs(sin(s*7))*.3*Math.exp(-s*2.),pz],
     ax=norm(cross([0,1,0],o)),roll=run/R,h=k=>hash1(i*37.1+k),N=30,M_=9,HL=.34;
     // round it: kind 11, place = [along the axis, round, tone]; the twine draws it in, below it is pressed flat
     const S_=(u,a)=>{const q=a*TAU+roll,tw=[.24,.5,.76].reduce((m,c)=>m+Math.exp(-(((u-c)/.022)**2)),0),rr=R*(1+.05*(noise3(u*4+i*9,cos(a*TAU)*2,sin(a*TAU)*2)-.5)+.05*(noise3(u*14+i,cos(a*TAU)*7,sin(a*TAU)*7)-.5)-.035*tw-.05*Math.exp(-(((u<.5?u:1-u)/.05)**2))),d=add(mul(o,sin(q)),[0,cos(q),0]),c=add(add(p,mul(ax,(u*2-1)*HL)),mul(d,rr));c[1]=max(c[1],p[1]-R*.955);return[c,d];};
     const pt=(j,k)=>{const u=j/M_,a=k/N,[c,d]=S_(u,a);v(c,d,[u*255,(k/N)*255,h(3)*255],11);};for(let j=0;j<M_;j++)for(let k=0;k<N;k++)for(const[a,b]of[[0,0],[1,1],[1,0],[0,0],[0,1],[1,1]])pt(j+a,k+b);
     // the cut ends: kind 12, place on the disc
     for(const e of[-1,1]){const u=e<0?0:1,c=add(p,mul(ax,e*(HL+.012)));for(let k=0;k<N;k++)for(const w of[0,k,k+1])if(w===0&&true){v(c,mul(ax,e),[127.5,127.5,h(4)*255],12);}else{const[a_,d]=S_(u,w/N),q=w/N*TAU;v(a_,mul(ax,e),[(cos(q)*.5+.5)*255,(sin(q)*.5+.5)*255,h(4)*255],12);}}
     // loose straws all over it
     for(let k=0;k<230;k++){const g=n=>hash1(k*2.31+i*71+n),end=g(1)<.30,u=end?(g(2)<.5?0:1):g(2),a=g(3);let[c,d]=S_(u,a);if(end){const w=Math.sqrt(g(7));c=add(add(p,mul(ax,(u*2-1)*(HL+.010))),mul(sub(c,add(p,mul(ax,(u*2-1)*HL))),w));d=mul(ax,u*2-1);}
      const tn=norm(cross(d,norm([g(4)-.5,g(5)-.5,g(6)-.5]))),l=.05+.10*g(8),t1=add(add(c,mul(tn,l*.5)),mul(d,.006+.040*g(9)*g(9))),t0=add(sub(c,mul(tn,l*.5)),mul(d,-.004)),w=mul(norm(cross(d,tn)),.0032),b_=.8+.35*g(10);tri(sub(t0,w),add(t0,w),t1,[236*b_,204*b_,122*b_],2);}
     for(const u of[.24,.5,.76])for(let k=0;k<N;k++){const A=S_(u,k/N),B=S_(u,(k+1)/N);limb(add(A[0],mul(A[1],.004)),add(B[0],mul(B[1],.004)),.0055,.0055,[150,112,66],0,4);}});}
 // hens at the sides: they peck, then flutter up
 function hens(f){const t=f/30;[[2.35,-3.1],[2.9,-4.3],[-2.55,-4.2],[2.45,-.4],[-3.0,-6.6]].forEach(([hx,hz],i)=>{const o=away([hx,0,hz]),s=max(0,f-BL-2-i)/30,up=(s>0?1:0)*Math.abs(sin(s*5.))*(.9-.4*sstep(.7,2.,s))*(1-sstep(1.6,2.4,s)),p=[hx+o[0]*min(s,1.6)*.7,ground(hx,hz)+up,hz+o[2]*min(s,1.6)*.7],fw=norm([cos(i*2.1),0,sin(i*2.1)]),rt=cross(fw,[0,1,0]),col=[[236,230,218],[196,124,66],[236,230,218],[232,214,180],[196,124,66]][i];
   const peck=s>0?0:max(0,sin(t*3.3+i*2.6))*.9,q=(a,b,c)=>add(p,add(add(mul(rt,a),[0,b,0]),mul(fw,c)));ball(q(0,.17,0),[.09,.095,.14],col,0,[rt,[0,1,0],fw]);ball(q(0,.23,-.14),[.035,.08,.06],col,0,[rt,[0,1,0],fw]);
   const hd=q(0,.31-peck*.22,.13+peck*.05);chain([q(0,.2,.09),hd],[.04,.032],col);ball(hd,[.042,.042,.045],col);ball(add(hd,[0,.045,0]),[.01,.028,.03],[214,44,40],0,[rt,[0,1,0],fw]);limb(add(hd,mul(fw,.035)),add(hd,add(mul(fw,.085),[0,-.012,0])),.015,.002,[240,170,50]);
   for(const d of[-1,1]){const fl=s>0&&s<2.2?Math.abs(sin(s*30+d))*.9:0;ball(q(d*(.085+fl*.09),.19+fl*.09,-.01),[.022,.055+fl*.05,.10],col,0,[norm(add(rt,[0,d*fl,0])),[0,1,0],fw]);limb(q(d*.035,.10,0),q(d*.045,0,.015),.008,.008,[220,150,50],0,5);}});}
 // tall dry grass and wild flowers along both sides
 function meadow(f){const t=f/30;for(let i=0;i<520;i++){const h=k=>hash1(i*5.3+k),z=-24+h(1)*29,side=h(2)<.5?1:-1,x=pathX(z)+side*(.95+Math.pow(h(3),1.5)*(side>0?.75:.9)+(h(4)<.35?1.3+h(8)*1.6:0)),g=ground(x,z);if(PATHMAP.fork(x,z)<.1)continue;const p=[x,g,z],w=breeze(p,f),o=away(p),H=.16+.34*h(5)*h(5),col=h(6)<.5?[206,174,100]:h(6)<.8?[168,156,82]:[226,200,138];
     for(let k=0;k<5;k++){const a=h(7+k)*TAU,lx=cos(a)*.09,lz=sin(a)*.09,hh=H*(.6+.4*h(13+k)),tip=[x+lx+o[0]*w*hh*.85+sin(t*2.1+i+k)*.014,g+hh*(1-w*.38),z+lz+o[2]*w*hh*.85];limb([x+lx*.3,g,z+lz*.3],tip,.0055,.0015,col,0,3);if(k<2&&h(6)>.8)limb(tip,add(tip,[o[0]*.02,.06,o[2]*.02]),.011,.004,[214,180,112],0,4);}}
   for(let i=0;i<230;i++){const h=k=>hash1(i*9.7+k),z=-20+h(1)*25,side=h(2)<.55?1:-1,x=pathX(z)+side*(.75+h(3)*1.1),g=ground(x,z);if(PATHMAP.fork(x,z)<.1)continue;const p=[x,g,z],w=breeze(p,f),o=away(p),H=.09+.19*h(4),tip=[x+o[0]*w*H*.8+sin(t*2.3+i)*.012,g+H*(1-w*.35),z+o[2]*w*H*.8];
     limb(p,tip,.004,.003,[96,134,52],0,3);const col=[[250,246,232],[240,120,150],[252,204,60],[156,136,236],[236,86,62]][floor(h(5)*5)];ball(tip,[.026,.012,.026],col,0,null,6,4);ball(add(tip,[0,.01,0]),[.009,.007,.009],[240,170,40],0,null,5,3);}}
 // straw and petals that rise as each ring comes by; at the blast straw, tufts of hay and hen feathers whirl away
 function flying(f){const t=f/30;
   for(let i=0;i<150&&f<BL+14;i++){const h=k=>hash1(i*4.9+k),side=h(1)<.5?1:-1,z=-13+h(2)*15,x=pathX(z)+side*(.9+h(3)*1.8),b_=max(0,f-BL),o_=away([x,0,z]),out=2.2*b_*b_/(b_+7),w=sstep(.2,.55,breeze([x,0,z],min(f,BL)))*(1-sstep(2,14,b_));if(w<=.01)continue;const up=.10*out+w*(.15+1.1*h(4)*h(4))*(.7+.3*sin(t*1.3+i)),p=[x+o_[0]*out+sin(t*2.+i*3)*.12*w,ground(x,z)+.05+up,z+o_[2]*out+cos(t*1.7+i)*.12*w],d=norm([sin(t*3+i),cos(t*2+i*2),sin(t*4+i*3)]);
     if(i%3)limb(p,add(p,mul(d,.08*w)),.0035,.002,straw,0,3);else ball(p,[.02*w,.004,.014*w],[[250,190,200],[252,246,236],[240,120,150]][i%9/3|0],0,[d,norm(cross(d,[0,0,1])),norm(cross(d,cross(d,[0,0,1])))],6,4);}
   if(f<=BL)return;const s=(f-BL)/30,spin=(i,u)=>norm([sin(u*11+i),cos(u*9+i*2),sin(u*7+i*3)]);
   for(let i=0;i<260;i++){const h=k=>hash1(i*7.13+k),a0=h(1)*TAU,r0=.8+h(2)*4.5,u=s-r0*.035;if(u<=0)continue;const r=r0+u*(2.5+h(3)*4)*Math.exp(-u*.25),a=a0+u*(1.4+h(4)*2)/(1+u),y=.05+u*(1.2+h(5)*4.5)-u*u*(.5+h(6)*.6);if(y<0)continue;const p=[cos(a)*r,y,sin(a)*r],d=spin(i,u),e=norm(cross(d,[.3,1,.2]));
     if(i<190)limb(p,add(p,mul(d,.12+.1*h(7))),.005,.004,[240,206,104],0,3);else quad(p,add(p,mul(d,.05)),add(add(p,mul(d,.09)),mul(e,.02)),add(p,mul(e,.035)),[250,246,238],2);}
   // tufts of hay that come past the eye, at both sides of her
   for(let i=0;i<10;i++){const h=k=>hash1(i*11.7+k),u=s-.06-i*.07,side=i%2?1:-1;if(u<=0||u>2.5)continue;const c=[side*(1.1+h(1)*.9+u*.7),.35+u*(1.1+h(2)*1.2)-u*u*.7,-3.+u*(5.+h(3)*4.)];
     for(let k=0;k<22;k++){const d=spin(k+i*31,u*.6),o=mul(spin(k*3+i,.3),.07);limb(add(c,o),add(add(c,o),mul(d,.13)),.0045,.003,k%4?straw:[206,160,80],0,3);}}}
 let asleep=0,blow=null;   // by night the hens are asleep (38z_night.js)
 function farm(f){fences(f);washing(f);cottage(f);windmill(f);things(f);if(!asleep)hens(f);flying(f);}
 function valley(){SMOKE.length=0;}   // the land round the farm is the train scene's (38h_alp.js)
 const SMOKE=[],ROAD=[],CAST=[];
 // the little car on the road
 function car(f){if(!ROAD.length)return;const u=clamp(12+(f-7500)*.06,0,ROAD.length-1.01),i=floor(u),p=lerp(ROAD[i],ROAD[i+1],u-i),d=norm(sub(ROAD[i+1],ROAD[i])),yaw=Math.atan2(-d[2],d[0]);box(add(p,[0,.9,0]),[1.9,.5,.95],[226,70,52],yaw);box(add(p,[-d[0]*.25,1.7,-d[2]*.25]),[1.05,.42,.88],[236,232,220],yaw);
  for(const a of[-1.2,1.2])for(const b of[-.95,.95])ball(add(p,[d[0]*a-d[2]*b,.45,d[2]*a+d[0]*b]),[.42,.42,.42],[36,34,38]);}
 // chimney smoke: soft puffs, bent away as the ring passes
 function smoke(f,nt=0){/* nt 1: by night, thinning out as it rises */const o=[],t=f/30,puff=(src,size,rise,len,n,k,al=.42)=>{const w=breeze(src,f),aw=away(src),B=f>BL?sstep(2,7,f-BL):0,gone=f>BL?1-sstep(2.4,5,f-BL):1,w0=f>BL?mix(breeze(src,BL),w,sstep(2,12,f-BL)):w,ln=.6+4.6*sstep(7545,7650,f);/* a side wind that grows while her magic gathers: the plume leans over to the left, clear of her head *//* the wave of the blast lays the plume over and tears it to shreds while the dust comes up before it; its foot stays on the chimney */for(let i=0;i<n;i++){const u=((i/n+t*.11+k*.37)%1),h=u*rise*(1-.6*clamp(w0,0,1)*(1-B)-.25*B)*(1-.055*ln),dr=u*len*(.25+clamp(w0,0,1)*1.3+3.2*B*u),r=size*(.5+(1.8+1.1*nt)*u),a=al*sstep(0,mix(.12,.03,B),u)*Math.pow(1-u,1+1.3*nt)*gone,p=[src[0]-ln*Math.pow(u,.85)+aw[0]*dr+sin(t*.8+i*2+k)*r*.4+dr*.2,src[1]+h,src[2]-.12*ln*u+aw[2]*dr+cos(t*.7+i*3+k)*r*.4];
     for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])o.push(p[0],p[1],p[2],x,y,r,a,hash1(i+k*9));}};
   /* by day the chimney passes behind her head: the fire burns down to a thin haze before that, no white puff beside her hair */puff(cot(.45,3.65,.8),.36,4.2+1.2*nt,1.3,26,1,nt?.72:mix(1.,.09,sstep(7520,7606,f)));for(let i=0;i<SMOKE.length;i+=2)puff(SMOKE[i],1.0,9,6,8,i);return new Float32Array(o);}

 const VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in float aM;layout(location=4)in vec3 aQ;uniform mat4 uVP;uniform float uT,uSway;uniform vec3 uShadow;out vec3 vP,vN,vC,vS;out float vM;
`+G_TWIND+`void main(){vec3 p=aP,q=aQ;if(uSway>.5&&aM>3.5){vec2 w=wind(p.xz);float h=clamp((p.y+58.)*.0+1.,0.,1.);p.xz+=(w*1.1+.08*vec2(sin(uT*1.3+p.x*.3),cos(uT*1.1+p.z*.3)))*h*step(0.,aP.y+200.);q=p;}
 vP=p;vN=aN;vC=aC;vM=aM;vS=q-p;gl_Position=uVP*vec4(p,1.);}`;
 const FS=()=>G_NOISE+G_D+G_CAM+G_TSKY+G_TLIT+G_GSH+G_MAG+`in vec3 vP,vN,vC,vS;in float vM;`+WOODS.G+`layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
// relief: the normal tipped by the slope of the height h (metres) on the surface
vec3 relief(vec3 n,float h){vec3 a=dFdx(vP),b=dFdy(vP),r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);if(abs(d)<1e-12)return n;vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);vec3 k=abs(d)*n-g;return dot(k,k)>0.?normalize(k):n;}
void main(){vec3 n=normalize(vN),V=normalize(uEye-vP);if(dot(n,V)<0.)n=-n;float ds=length(uEye-vP),fine=smoothstep(26.,5.,ds);int m=int(vM+.5);vec3 c=vC*255.;float gloss=0.,h=0.,ao=1.,thin=0.;vec3 n0=n;const vec2 RD=vec2(${sin(YAW).toFixed(5)},${cos(YAW).toFixed(5)}),WD=vec2(${cos(YAW).toFixed(5)},${(-sin(YAW)).toFixed(5)});
 vec2 rf=vec2(dot(vP.xz,RD),vP.y*1.64),fc=abs(n.y)>.7?vP.xz:abs(dot(n.xz,RD))>.7?vec2(dot(vP.xz,WD),vP.y):vec2(dot(vP.xz,RD),vP.y);
 if(m==0||m==2){float g=n2(vP.xy*31.+vP.z*17.)+n2(vP.zx*57.)-1.;c*=1.+(m==2?.035:.10)*g*fine;if(m==2)thin=1.;if(m==0)gloss=.05;}
 // weathered wood (38fa_wood.js): fibres, cracks, knots, lichen; moss on top, at the foot and on the side away from the sun
 else if(m==5){float tone=vC.z,sd=floor(tone*61.);vec2 st=vec2(vC.x,vC.y*4.)+sd*vec2(.37,.219);vec4 A=texture(uWdA,st),B=texture(uWdB,st);float pt=step(.92,tone),fr=smoothstep(.62,.80,tone)*(1.-pt);
  c=A.rgb*255.*mix(.86,1.16,fract(sd*.618));c=mix(c,c*vec3(1.16,.98,.78),fr*.8);c=mix(c,vec3(226.,220.,206.)*(.84+.22*A.a),pt);if(tone<.05)c=vec3(58.,52.,50.)*(.7+.6*A.a);
  float up=smoothstep(.35,.95,n.y),ft=smoothstep(.40,.02,vP.y),no=max(-dot(n,normalize(vec3(uSun.x,0.,uSun.z))),0.),ms=smoothstep(.42,.70,B.w*.62+.42*up+.42*ft+.16*no)*(1.-pt)*step(.05,tone);
  c=mix(c,mix(vec3(62.,80.,30.),vec3(126.,142.,56.),A.a*.6+.4*n2(vP.xz*61.+vP.y*47.)),ms*(1.-fr*.6));c=mix(c,c*vec3(.62,.60,.58),ft*.7*(1.-ms));ao=mix(1.,B.z,1.-.6*pt);n=bump(n,st,(B.xy-.5)/.40,vec2(mix(1.,.35,pt)*(1.-.5*ms)*smoothstep(30.,6.,ds)));h=0.;gloss=.04*(1.-ms);
  // Split oak. A broad stripe of worn grain beside the dark split
  // follows the length of each post, even as the gate swings open.
  float split=vC.x*6.+sd+.33*(n2(vec2(sd,st.y*4.))-.5);
  float size=fwidth(split),groove=abs(fract(split)-.5);
  float line=1.-smoothstep(.023,.094+.35*size,groove);
  float ridge=smoothstep(.11,.17,groove)*(1.-smoothstep(.21,.31,groove));
  float wood=(1.-pt)*step(.05,tone)*(1.-.7*ms)*(1.-smoothstep(.17,.52,size));
  c=mix(c,c*(1.-.58*line)+vec3(44.,35.,24.)*ridge,wood);
  c=mix(c,vec3(198.,177.,139.),.42*smoothstep(.43,.88,n0.y)*(1.-pt)*(1.-ms));}
 else if(m==6){float tone=vC.z;vec2 u=vec2(vC.x*4.5,vC.y*6.);float sd=floor(tone*61.);u+=sd*vec2(1.7,3.1);float rg=sin(vC.x*30.+3.*n2(vec2(vC.y*7.,vC.x*3.)+sd)),ck=smoothstep(.07,.0,abs(fract(vC.y*5.+tone+.05*n2(vec2(vC.x*9.,sd)))-.5))*vC.x;c=mix(vec3(128.,110.,88.),vec3(164.,150.,130.),n2(u*2.+4.))*(.82+.16*rg)*(1.-.55*ck);c=mix(c,vec3(92.,110.,48.),smoothstep(.48,.70,n2(vP.xz*38.+7.)*.6+.4*vC.x)*step(.5,n.y)*.85);h=(.0008*rg-.003*ck)*fine;}
 // laid stone: uneven courses, deep joints, every stone its own tone
 else if(m==7){vec2 u=vC.xy*8.*vec2(3.1,5.6);u.y+=.22*(n2(u*vec2(.45,.2))-.5);float row=floor(u.y);u.x=u.x*(.8+.4*h12(ivec2(int(row),3)))+h12(ivec2(int(row),7))*3.;u.x+=.20*(n2(u*.8)-.5);vec2 id=vec2(floor(u.x),row),fr=fract(u);vec2 e=min(fr,1.-fr)/vec2(3.1,5.6);float r1=h12(ivec2(id)+11),r2=h12(ivec2(id)+37),j=smoothstep(.006,.024,min(e.x,e.y)-.006*n2(fc*46.));
  c=mix(mix(vec3(150.,136.,116.),vec3(206.,190.,162.),r1),vec3(166.,146.,136.),step(.72,r2)*.7)*(.78+.34*fbm2(fc*11.+id*3.7,3));c=mix(vec3(120.,112.,98.)*(.8+.3*n2(fc*38.)),c,j);h=(.014*j+.004*fbm2(fc*17.+id*1.3,3))*smoothstep(34.,8.,ds);
  // Warm patches of limewash let the joints show on the exposed stone.
  float coat=smoothstep(.29,.54,fbm2(fc*1.6,3)+.15*(r1-.5))*.72+.17;
  c=mix(c,vec3(231.,217.,186.)*(.87+.13*j),coat);
  c=mix(c,vec3(96.,110.,62.),smoothstep(.52,.80,n2(fc*3.1)*.34+n2(fc*17.)*.16+.5*smoothstep(.9,.0,vP.y))*.65);c*=mix(.78,1.,smoothstep(2.15,1.7,vP.y));}
 // limewash on rubble: brushed, stained by the rain, fallen off in places so that the stones show; green at the foot
 else if(m==16){vec2 u=vec2(vC.x*22.,vC.y*14.);float rw=floor(u.y*1.55+.16*(n2(u*1.3)-.5)),sx=u.x*.95+h12(ivec2(int(rw),7))*3.+.2*(n2(u*1.7)-.5);vec2 id=vec2(floor(sx),rw),fr=vec2(fract(sx),fract(u.y*1.55+.16*(n2(u*1.3)-.5)));vec2 e=min(fr,1.-fr)/vec2(.95,1.55);float jn=smoothstep(.02,.09,min(e.x,e.y)),r1=h12(ivec2(id)+11);
  vec3 st=mix(vec3(150.,138.,118.),mix(vec3(142.,130.,112.),vec3(196.,180.,152.),r1),jn);float wear=smoothstep(.57,.63,fbm2(u*.42+3.,4)+.10*(n2(u*3.)-.5)+.10*smoothstep(.25,.05,vC.y)),run=n2(vec2(u.x*3.2,u.y*.30));
  vec3 lw=vec3(232.,222.,200.)*(.84+.18*fbm2(u*1.1,3))*(1.-.09*smoothstep(.40,.90,run));lw*=.97+.03*jn;c=mix(lw,st,max(wear,step(.5,vC.z)));c*=1.-.18*smoothstep(.0,.35,wear)*smoothstep(1.,.5,wear)*step(vC.z,.5);
  c=mix(c,vec3(96.,112.,60.),smoothstep(.42,.75,n2(u*1.6)*.4+n2(u*6.)*.2+.55*smoothstep(.16,.0,vC.y))*.7);c*=mix(1.,.80,smoothstep(.93,1.,vC.y));}
 else if(m==8){c*=.76+.42*fbm2(fc*13.,3);h=.004*fbm2(fc*19.,3)*fine;c=mix(c,vec3(104.,116.,70.),smoothstep(.60,.80,n2(fc*6.)*.7+n2(fc*31.)*.3)*.45);}
 // fired clay: smoke-dark patches, lichen, moss in the shade of the rows
 else if(m==9){c*=.78+.34*fbm2(rf*15.,3);c=mix(c,vec3(196.,186.,150.),smoothstep(.62,.72,n2(rf*8.)*.45+n2(rf*41.)*.55)*.55);c=mix(c,vec3(92.,112.,52.),smoothstep(.56,.80,n2(rf*2.3)*.6+n2(rf*14.)*.3)*.75);h=.002*n2(rf*52.)*fine;}
 else if(m==17){
  // Fired clay with a dark overlap and a bright worn side. Fade the
  // marks with the footprint of a pixel on the individual tile.
  vec2 px=fwidth(vC.xy);
  float tone=vC.z,side=min(vC.x,1.-vC.x);
  float joint=(1.-smoothstep(.035,.105+.36*px.x,side))*(1.-smoothstep(.18,.54,px.x));
  float lip=(1.-smoothstep(.024,.106+.31*px.y,vC.y))*(1.-smoothstep(.20,.54,px.y));
  float edge=smoothstep(.09,.21,vC.x)*(1.-smoothstep(.34,.48,vC.x))*(1.-smoothstep(.16,.52,px.x));
  float clay=smoothstep(.22,.84,n2(rf*vec2(4.,5.))+tone*.19);
  c=mix(vec3(154.,86.,58.),vec3(231.,139.,78.),tone);
  c+=vec3(16.,22.,13.)*(clay-.25)+vec3(19.,25.,14.)*edge;
  c=mix(min(c,vec3(240.,174.,116.)),vec3(86.,44.,31.),max(.94*lip,.78*joint));}
 else if(m==18){
  float plank=n2(vec2(dot(vP.xz,RD)*15.,vP.y*2.3));
  c*=.84+.29*smoothstep(.33,.60,plank);
  c=mix(c,vec3(168.,155.,112.),.4*smoothstep(.72,.88,plank));}
 else if(m==10){float g=n2(vec2(vP.x*60.+vP.z*47.,vP.y*2.));c*=.84+.22*g;c=mix(c,vec3(150.,132.,108.),smoothstep(.70,.80,n2(vec2(vP.x*22.+vP.z*17.,vP.y*5.)))*.55);h=.0006*g*fine;gloss=.10;}
 // straw, wound round: long fibres laid over each other, dark gaps between
 else if(m==11||m==12){vec2 u=m==11?vec2(vC.x*.68,vC.y*2.5):vec2(0.);float sp=0.;vec2 q=(vC.xy*2.-1.)*.40;if(m==12){float r=length(q),a=atan(q.y,q.x)/6.2832;sp=r/.045-a;u=vec2(r+.010*n2(q*30.),a*r*6.2832+floor(sp)*3.);}
  float s1=n2(vec2(u.x*210.+8.*n2(u*vec2(9.,3.)),u.y*9.)),s2=n2(vec2(u.x*150.+u.y*38.,u.y*13.+7.)),s3=n2(vec2(u.x*170.-u.y*46.,u.y*11.+3.)),fp=smoothstep(.016,.004,fwidth(vP.x)+fwidth(vP.y)+fwidth(vP.z)),st=mix(.60+.30*(n2(u*vec2(34.,5.))-.5),max(s1,max(s2*.94,s3*.9)),fp),dk=smoothstep(.22,.80,st);/* fibres finer than a pixel become an even tone, not grains */
  c=mix(vec3(146.,112.,58.),mix(vec3(204.,168.,92.),vec3(232.,206.,136.),mix(.5,n2(u*vec2(60.,4.)+vC.z*9.),fp)),dk);c*=.82+.32*n2(vP.xz*6.+vP.y*5.);c=mix(c,vec3(172.,160.,100.),.35*smoothstep(.5,.8,n2(vP.xz*3.+vP.y*4.+5.)));h=.007*st*smoothstep(16.,4.,ds);
  if(m==12){float g=abs(fract(sp)-.5)*2.;float gp=smoothstep(.030,.009,fwidth(q.x)+fwidth(q.y));c*=mix(.90,mix(.62,1.05,smoothstep(1.,.55,g)),gp);h=h*gp+.006*(1.-g)*fine*gp;}thin=.35;}
 // wicker: over and under
 else if(m==13){vec2 u=vC.xy*vec2(34.,11.);float over=mod(floor(u.x)+floor(u.y),2.),r=sin(fract(u.y)*3.1416)*(over>.5?1.:.55+.45*abs(fract(u.x)-.5)*2.);c=mix(vec3(84.,54.,28.),mix(vec3(176.,126.,70.),vec3(214.,166.,102.),h12(ivec2(floor(u))+3)),r);h=.006*r*fine;gloss=.08;}
 if(m>5&&h!=0.)n=relief(n,h);
 float nl=dot(n,uSun),sh=gsh(vP+n0*.034,.035,.045),low=smoothstep(0.,.30,vP.y+.02),rim=pow(1.-max(dot(n0,V),0.),3.);
 vec3 a=D(c.r,c.g,c.b),sky=SKYL*(.60+.40*n.y)*mix(.55,1.,low)*mix(.45,1.,ao),bounce=vec3(.22,.25,.11)*(.62-.5*n.y)*mix(.4,1.,ao);
 vec3 col=a*(SUNL*1.12*max(nl,0.)*sh+sky+bounce)+a*vec3(1.2,1.1,.8)*thin*max(-nl,0.)*sh*.75;
 // Warm light from the lane still reaches the front under the eaves.
 if(m==7||m==18)col+=a*vec3(.46,.36,.21)*low;
 if(m==17)col+=a*vec3(.26,.22,.14);
 vec3 hv=normalize(uSun+V);col+=gloss*vec3(1.5,1.4,1.2)*pow(max(dot(n,hv),0.),30.)*sh+SKYL*rim*(m==2?.10:.05);
 // tin, brushed and dull: sky above, meadow below, a soft streak of sun
 if(m==4){float w=n2(vP.xz*9.+vP.y*4.),sp=n2(vP.xz*46.+vP.y*31.);n=normalize(n+.055*(vec3(n2(vP.yz*13.+3.),n2(vP.xz*13.),n2(vP.xy*13.+9.))-.5));/* tinned sheet: nearly smooth, a few flat dents */nl=dot(n,uSun);vec3 r=reflect(-V,n);vec3 env=mix(D(104.,112.,78.)*.62,mix(D(204.,212.,214.),D(150.,176.,198.),smoothstep(.05,.8,r.y)),smoothstep(-.22,.30,r.y));
  col=D(164.,164.,160.)*mix(.82,1.08,w)*(.92+.16*sp)*(SUNL*max(nl,0.)*sh+sky*1.25+bounce)*.80+env*mix(.24,.38,w)*mix(.45,2.3,smoothstep(.36,.66,n2(vec2(atan(r.x,r.z)*2.6+4.,1.7))))*mix(.6,1.,low)+vec3(2.,1.9,1.65)*sh*(pow(max(dot(n,hv),0.),36.)*.34+pow(max(dot(n,hv),0.),7.)*.07);col*=mix(.55,1.08,pow(max(dot(n0,V),0.),.8));float ru=smoothstep(.74,.90,n2(vP.xz*21.+vP.y*9.)*.6+n2(vP.xz*70.+vP.y*50.)*.4+.10*smoothstep(.10,.0,vP.y));col=mix(col,D(126.,84.,54.)*(SUNL*max(nl,0.)*sh+sky+bounce),ru*.45);}
 // panes: the sky in the glass, a warm room behind it
 if(m==3){vec3 r=reflect(-V,n0),d=-V;vec2 w=vC.xy;vec3 X=vec3(RD.x,0.,RD.y);float dz=max(-dot(d,n0),.15),k=.55/dz;vec2 rm=w+vec2(dot(d,X),d.y)*k/vec2(.59,.71);
  // back wall of the room with a shelf, a lamp that burns; lace curtains drawn to the sides
  float wl=.75+.25*n2(rm*5.);vec3 room=D(104.,74.,52.)*wl*.55;room=mix(room,D(60.,42.,32.)*.6,smoothstep(.03,.015,abs(rm.y-.62))+smoothstep(.20,.18,rm.y)*.6);float pl=step(.62,rm.y)*step(rm.y,.62+.05+.10*h12(ivec2(int(floor(rm.x*7.)),5)))*step(.18,abs(fract(rm.x*7.)-.5)*-1.+.5);room=mix(room,mix(D(196.,120.,80.),D(120.,150.,160.),h12(ivec2(int(floor(rm.x*7.)),9)))*.5,pl);
  vec2 lp=(rm-vec2(vC.z>.5?.30:.70,.92))*vec2(.83,1.);room+=vec3(1.05,.62,.22)*(.80*exp(-dot(lp,lp)*46.)+.22*exp(-dot(lp,lp)*5.));
  float ed=abs(w.x-.5)*2.,op=.40+.42*smoothstep(.95,.15,w.y)-.30*smoothstep(.45,.95,w.y)*(1.-ed),cu=smoothstep(op-.02,op+.02,ed+.02*sin(w.y*40.)),fo=.72+.28*sin(w.x*92.+3.*sin(w.y*3.));vec3 lace=D(240.,230.,196.)*fo*(SUNL*max(nl,0.)*sh*.5+vec3(.40,.42,.36));col=mix(room,lace,cu*.88);
  float fr=.04+.60*pow(1.-max(dot(n0,V),0.),4.);col=col*(1.-fr)+mix(D(110.,140.,84.)*.7,mix(D(206.,222.,226.),D(120.,176.,220.),smoothstep(.05,.7,r.y)),smoothstep(-.12,.10,r.y+.10*(n2(w*vec2(5.,2.))-.5)))*fr;col+=vec3(.5,.55,.6)*.10*smoothstep(.46,.5,fract((w.x+w.y*.7)*1.3))*smoothstep(.62,.5,fract((w.x+w.y*.7)*1.3));}
 if(m!=3)col+=a*magicOn(vP,.8);
 oC=vec4(haze(col,vP),1.);oV=vec4(velOf(vP,vS),ds,1.);}`;
 const VS_S=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec2 aQ;layout(location=2)in vec3 aR;uniform mat4 uVP;uniform vec3 uEye;out vec3 vP;out vec2 vQ;out vec2 vK;
void main(){vec3 f=normalize(uEye-aP),r=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,r);vP=aP+(r*aQ.x+u*aQ.y)*aR.x;vQ=aQ;vK=aR.yz;gl_Position=uVP*vec4(vP,1.);}`;
 const FS_S=G_NOISE+G_D+G_CAM+G_TSKY+G_TLIT+`in vec3 vP;in vec2 vQ;in vec2 vK;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float r=length(vQ),n=n2(vQ*2.3+vK.y*31.+uT*.3),a=vK.x*smoothstep(1.,.25,r+(n-.5)*.7);if(a<.004)discard;vec3 c=D(222.,230.,240.);c=haze(c,vP);oC=vec4(c*a,a);oV=vec4(0.);}`;
 // a buffer filled anew for every picture
 const buffer=sizes=>{const va=gl.createVertexArray(),b=gl.createBuffer(),st=sizes.reduce((a,c)=>a+c,0);gl.bindVertexArray(va);gl.bindBuffer(gl.ARRAY_BUFFER,b);let o=0;sizes.forEach((s,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,st*4,o*4);o+=s;});gl.bindVertexArray(null);
   return{n:0,set(a){gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.DYNAMIC_DRAW);this.n=a.length/st;return this;},draw(){if(!this.n)return;WOODS.bind();gl.bindVertexArray(va);gl.drawArrays(gl.TRIANGLES,0,this.n);gl.bindVertexArray(null);}};};
 const moving=f=>{O=[];farm(f);car(f);return O;};
 // corners with the place they had the picture before (for the motion blur)
 const withPrev=(a,b)=>{const n=a.length/10,o=new Float32Array(n*13),same=b.length===a.length;for(let i=0;i<n;i++){for(let k=0;k<10;k++)o[i*13+k]=a[i*10+k];for(let k=0;k<3;k++)o[i*13+10+k]=(same?b:a)[i*10+k];}return o;};
 // soft shadows under what stands near her, drawn out away from the low sun: [x, z, radius, height]
 const CASTERS=[[1.62,-1.7,.2,.56],[1.95,-1.35,.2,.46],[-1.8,-1.15,.22,.3],[-3.5,-4.4,.36,.7],[-4.4,-5.1,.36,.7],[3.6,-5.2,.36,.7],[-3.2,-2.6,.36,.7],[2.35,-3.1,.14,.3],[2.9,-4.3,.14,.3],[-2.55,-4.2,.14,.3],[2.45,-.4,.14,.3],[2.4,-9.4,.07,1.85],[5,-7.6,.07,1.85],[-4.9,-9.6,1.5,3.],[3.9,-41,1.8,6.]];
 const throwShadows=(C,S,lift,o)=>{const l=Math.hypot(S[0],S[2]),d=[-S[0]/l,-S[2]/l],e=[-d[1],d[0]];
   for(const[x,z,r,h]of C){const len=min(h*l/S[1],45),m=[x+d[0]*len*.5,z+d[1]*len*.5];for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){const X=m[0]+d[0]*a*(len*.5+r)+e[0]*b*r*1.25,Z=m[1]+d[1]*a*(len*.5+r)+e[1]*b*r*1.25,Y=ground(X,Z)+lift;o.push(X,Y,Z,0,1,0,a,b,0,0,X,Y,Z);}}return o;};
 const shadows=S=>{const C=[...CASTERS];for(const[off,z0,z1]of FENCES)for(let z=z0;z>=z1;z-=1.15)if(off<0||PATHMAP.fork(pathX(z)+off,z)>=.45)C.push([pathX(z)+off,z,.06,.8]);return new Float32Array(throwShadows(C,S,.015,[]));};
 return{src:{FS,VS,FS_S,VS_S},buffer,cot,smoke,withPrev,COT,YAW,MILL,make(fn){const k=O;O=[];fn({v,tri,quad,box,ball,limb,pole,board,chain,fences,cloth});const o=O;O=k;return o;},   // for the same farm by night (38z_night.js)
  init(){if(this.ready)return;this.ready=1;O=[];CAST.length=0;valley();this.fixed=buffer([3,3,3,1,3]).set(withPrev(O,O));this.far=buffer([3,3,3,1,3]).set(new Float32Array(throwShadows(CAST,TAKEOFF.light(0).uSun,.9,[])));O=[];this.dyn=buffer([3,3,3,1,3]);this.sh=buffer([3,3,3,1,3]);this.sm=buffer([3,2,3]);this.p=new Prog('farm',FS(),VS);this.ps=new Prog('farmsmoke',FS_S,VS_S);},
  // ivy on the corner of the cottage and round its door, a rose over the lintel (for the sprays of 38i_glade.js)
  ivy(G){const{L,R,g}=G,n=[-cos(YAW),0,sin(YAW)],ng=[sin(YAW),0,cos(YAW)];for(let k=0;k<1500;k++){const gable=R()<.45,u=R(),y=.05+2.3*R()*R()+.25*R();let p,nn;if(gable){const x=-1.25+2.0*Math.pow(R(),1.4);if(y>2.6-1.05*(x+1.25)*.9+.5*noise3(x*3,y*2,1))continue;p=cot(x,y,1.62);nn=ng;}else{const z=1.6-1.0*Math.pow(R(),1.5),lim=2.25-1.5*(1.6-z)+.7*(noise3(z*4,y*3,7)-.3);if(y>lim||(z<1.22&&y>.62&&y<1.66))continue;p=cot(-1.27,y,z);nn=n;}
    const s=.10*mix(.7,1.3,R());L.push(...V.mad(p,nn,.015+.05*R()),s,...V.norm([nn[0]*.5+g()*.35,.75+g()*.4,nn[2]*.5+g()*.35]),6+floor(R()*1.999)+.55+.4*R(),...nn,clamp(.12+.4*R(),0,1),.95);}},
  // the things of this picture; shade(): what of them throws shade
  build(f){const a=moving(f-.45).slice(),b=moving(f);this.dyn.set(withPrev(b,a));},shade(){this.dyn.draw();},
  buildNight(f,b){asleep=1;blow=b||null;/* b(p): a gust that comes past there */try{this.build(f);}finally{asleep=0;blow=null;}},
  draw(f,U){const u={...U,uSway:0};
   gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);
   this.p.use(u);this.dyn.draw();this.p.use({...u,uSway:1});this.fixed.draw();
   gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);this.ps.use(U);this.sm.set(smoke(f)).draw();gl.depthMask(true);gl.disable(gl.BLEND);},
 };})();
