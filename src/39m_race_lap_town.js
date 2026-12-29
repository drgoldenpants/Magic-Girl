// a car parked at the kerb: a rounded body, its glass house with a painted roof, wheels in their arches. It stands along z, its tail towards her. l: half its length, m: colour (39d_race_side.js, 2), h: 0..1 how high and how short its tail is
const kerbCar=(g,x,z,l,m,h)=>{const C=(T,t)=>{let i=0;while(i<T.length-2&&T[i+1][0]<t)i++;const a=T[i],b=T[i+1],k=clamp((t-a[0])/(b[0]-a[0]),0,1),e=k*k*(3-2*k);return mix(a[1],b[1],e);},up=.10*h,
  // along the car (0 the tail, 1 the nose): edge of the body, half its width, roof line, foot of the body
  Y=t=>C([[0,.56],[.035,.80],[.14,.90+up*.6],[.62,.90+up*.4],[.74,.86],[.93,.70],[1,.50]],t),B=t=>C([[0,.70],[.06,.83],[.22,.88],[.78,.88],[.93,.80],[1,.62]],t),F=t=>C([[0,.36],[.06,.24],[.92,.24],[1,.34]],t),t0=mix(.13,.04,h),
  H=t=>C([[t0,0],[t0+.13,.49],[.36,.55],[.52,.52],[.74,0]],t)+up*.7*sstep(t0,t0+.13,t)*sstep(.74,.56,t),P=(t,q)=>{const w=B(t),y=Y(t),f=F(t);return[[-w*.90,f],[-w,mix(f,y,.42)],[-w*.985,mix(f,y,.78)],[-w*.88,y],[-w*.45,y+.035],[w*.45,y+.035],[w*.88,y],[w*.985,mix(f,y,.78)],[w,mix(f,y,.42)],[w*.90,f]][q];},
  at=(t,p)=>[x+p[0],p[1],z+l-2*l*t],U=[[0,0],[1,0],[1,1],[0,1]],put=(p,k,c)=>{let n=V.norm(V.cross(V.sub(p[2],p[0]),V.sub(p[3],p[1])));const o=V.sub(p[0],[x,.5,p[0][2]]);if(V.dot(n,[o[0],o[1],0])<0&&abs(n[2])<.9)n=V.mul(n,-1);g.quad(p,[[p[0][2],p[0][1]],[p[1][2],p[1][1]],[p[2][2],p[2][1]],[p[3][2],p[3][1]]],k,c,n);};
 const N=16;for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N;for(let q=0;q<9;q++)put([at(a,P(a,q)),at(b,P(b,q)),at(b,P(b,q+1)),at(a,P(a,q+1))],2,m);}
 for(const e of[0,1]){const L=Array.from({length:10},(_,q)=>at(e,P(e,q)));for(let q=0;q<4;q++)g.quad([L[q],L[9-q],L[8-q],L[q+1]],U,2,m,[0,0,e?-1:1]);}
 // glass: sides that lean in, both screens; the roof is painted and stands a little over
 {const n=12,G=(t,s,k)=>{const y=Y(t)+.02,r=H(t);return at(t,[s*mix(B(t)*.84,B(t)*.66,k*r/.55),y+r*k]);};for(let i=0;i<n;i++){const a=mix(t0,.74,i/n),b=mix(t0,.74,(i+1)/n),top=min(H(a),H(b))>.45;for(const s of[-1,1])put([G(a,s,0),G(b,s,0),G(b,s,1),G(a,s,1)],2,0);put([G(a,-1,1),G(b,-1,1),G(b,1,1),G(a,1,1)],2,top?m:0);}
  for(const t of[.40])for(const s of[-1,1]){const p=[G(t,s,0),G(t+.022,s,0),G(t+.022,s,1),G(t,s,1)].map(q=>[q[0]+s*.012,q[1],q[2]]);put(p,2,m);}}
 // wheels
 for(const t of[.205,.80])for(const s of[-1,1]){const w=B(t),c=z+l-2*l*t,D=(r,o,k,M)=>{const K=14;for(let i=0;i<K;i+=2){const p=j=>{const a=j/K*TAU;return[x+s*(w+o),.325+r*sin(a),c+r*cos(a)];};g.quad([[x+s*(w+o),.325,c],p(i),p(i+1),p(i+2)],U,k,M,[s,0,0]);}};D(.40,.006,2,0);D(.315,.022,2,0);D(.19,.030,2,5);D(.06,.036,2,1);}
 // lamps at the tail, a plate between them
 const T=(a,b,c,d,k)=>g.quad([[x+a,c,z+l+.012],[x+b,c,z+l+.012],[x+b,d,z+l+.012],[x+a,d,z+l+.012]],U,2,k,[0,0,1]);T(-.60,-.36,.44,.54,6);T(.36,.60,.44,.54,6);T(-.20,.20,.40,.50,1);};
// ---------- the harbour quarter on the left beside the bends of the lap (39l_race_lap.js; the quay on the right: 39n): houses with lit windows and shops behind the barriers, a street with lamps before them, towers of stairs at the ends of the stands.
// In the metres of the road (x from its axis, -z along it), bent with it by the shader of 39d_race_side.js: kinds 8 (house), 9 (roof) and 10 (stairs behind glass) ----------
Object.assign(LAP,{town(){if(this.tw)return this.tw;const R=rng(5077),P=new Map(),CH=60,geo=s=>{const k=floor(s/CH);let g=P.get(k);if(!g)P.set(k,g=new GridGeo());return g;},L=[],lamp=(x,y,s,r,c,k)=>L.push(x,y,-s,r,c[0]*k,c[1]*k,c[2]*k,0),W=[1,.70,.38],C=[.80,.94,1.1],lx=s=>WAY.at(WAY.LX1,s),rx=s=>WAY.at(WAY.RX,s);
  // a house: side s of the road, its front x metres away, from metre a on, w long, d deep, h high; the wall is cut every eight metres so that it can follow the bend
  const house=(sd,x,a,w,d,h,t)=>{const g=geo(a),x0=sd<0?-x-d:x,x1=x0+d,n=Math.ceil(w/8);for(let i=0;i<n;i++){const p=-a-w*i/n,q=-a-w*(i+1)/n,u=w*i/n,v=w*(i+1)/n,F=sd<0?x1:x0;g.quad([[F,0,p],[F,0,q],[F,h,q],[F,h,p]],[[u,0],[v,0],[v,h],[u,h]],8,t,[-sd,0,0]);g.quad([[x0,h,p],[x1,h,p],[x1,h,q],[x0,h,q]],[[x0,u],[x1,u],[x1,v],[x0,v]],9,t,[0,1,0]);}
   g.quad([[x0,0,-a],[x1,0,-a],[x1,h,-a],[x0,h,-a]],[[40,0],[40+d,0],[40+d,h],[40,h]],8,t,[0,0,1]);
   // a low house on the roof, and the edge of the roof
   if(d>8&&R()<.7){const e=1.8+R()*1.6,k=x0+d*(.2+.3*R()),z=-a-w*(.2+.4*R());g.box([k,h,z-min(4,w*.35)],[k+d*.35,h+e,z],9,t+.4,'u');}};
  for(const[sd,rows]of[[-1,[[15,9,9.8,3.1],[35,11,13,6.2],[58,13,16,12]]]])rows.forEach(([off,d,h,dh],r)=>{for(let s=sd<0?476:650;s<1228;){const w=9+R()*15,e=sd<0?-lx(s+w/2):rx(s+w/2),st=sd>0&&s+w>756&&s<934||sd<0&&s+w>820&&s<934;// where a stand is, the first row makes room for it
     // inside of a sharp bend there is no room for the back rows
     const tight=LAP.kap(s+w/2)*sd>.0032&&e+off+d>46;if(!(st&&r===0)&&!tight&&R()>.10)house(sd,e+off+(st?16:0)+R()*2,s,w,d+R()*4,3.9+3.1*Math.round((h-3.9+R()*dh)/3.1)+.75,floor(R()*5));s+=w+(R()<.35?5+R()*4:.0)+.4;}});
  // lamps of the street between barrier and houses
  for(const sd of[-1])for(let s=sd<0?482:656;s<1226;s+=21){if(sd>0&&s>752&&s<936||sd<0&&s>814&&s<936)continue;const x=sd*((sd<0?-lx(s):rx(s))+5.2),g=geo(s);g.bar([x,0,-s],[x,5.4,-s],.06,2,0);g.bar([x,5.4,-s],[x-sd*1.1,5.55,-s],.05,2,0);lamp(x-sd*1.1,5.4,s,.55,W,.95);}
  // cars parked along the pavement before the shops, and bollards with a small lamp along the promenade
  for(let s=486;s<1222;s+=6.1+R()*2.4){if(s>806&&s<942||R()<.24)continue;const g=geo(s),x=lx(s)-11.6,z=-s,m=[0,1,3,5,1,0,2,5][floor(R()*8)],l=2.05+R()*.25,h=R();kerbCar(g,x,z,l,m,h);}
  for(let s=484;s<1224;s+=7){if(s>812&&s<938)continue;const x=lx(s)-1.3;geo(s).box([x-.09,0,-s-.09],[x+.09,.85,-s+.09],2,5,'u');lamp(x,.92,s,.22,W,.55);}
  // towers of stairs before the open ends of the two stands
  for(const[sd,s,x0,x1,h]of[[1,trackS(1048)+33,15.2,24.5,8.6],[-1,trackS(1064)+49,14.6,26.5,8.0]]){const g=geo(s),a=sd<0?-x1:x0,b=sd<0?-x0:x1;g.box([a,0,-s-3.2],[b,h,-s+3.4],9,1,'fu');g.quad([[a,0,-s+3.42],[b,0,-s+3.42],[b,h,-s+3.42],[a,h,-s+3.42]],[[0,0],[b-a,0],[b-a,h],[0,h]],10,b-a,[0,0,1]);lamp((a+b)/2,h+.3,s-3.4,.8,C,.5);}
  return this.tw={m:[...P.entries()].map(([k,g])=>({s:k*CH,m:g.mesh()})),lamps:L,CH};},
 // with the program of 39d_race_side.js, after its own things; it grows out of the ground far ahead while the road there begins to bend
 townDraw(p,A){const N=LAP.now;if(A.S>1300)return;const T=this.town();p.use({uOff:[0,0,0],uGr:max(.001,N.am)});gl.disable(gl.CULL_FACE);for(const q of T.m)if(q.s+T.CH+16>A.S&&q.s<A.S+620)q.m.draw();p.use({uGr:1});},
 // its lamps, as they lie in the straight (LAP.bend brings them to their places)
 townGlow(o,A){const N=LAP.now;if(A.S>1300||!this.tw)return;const L=this.tw.lamps;for(let i=0;i<L.length;i+=8){const d=-L[i+2]-A.S;if(d<2||d>420)continue;const k=N.am*sstep(2,9,d)*sstep(420,300,d);o.push(L[i]-N.lane,L[i+1]*N.am,L[i+2],L[i+3],L[i+4]*k,L[i+5]*k,L[i+6]*k,0);}}});
