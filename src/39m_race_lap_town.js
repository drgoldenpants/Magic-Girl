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
  for(let s=486;s<1222;s+=6.1+R()*2.4){if(s>806&&s<942||R()<.24)continue;const g=geo(s),x=lx(s)-11.6,z=-s,m=[0,1,3,5,1,0,2,5][floor(R()*8)],l=2.05+R()*.25,h=.62+R()*.12,y=.30;g.box([x-.88,y,z-l],[x+.88,y+h,z+l],2,m,'u');g.box([x-.74,y+h,z-l*.62],[x+.74,y+h+.56,z+l*.36],2,0,'ut');g.box([x-.70,y+h+.56,z-l*.52],[x+.70,y+h+.60,z+l*.24],2,m,'u');
   for(const e of[-1,1])for(const q of[-1,1])g.box([x+e*.89-.05,0,z+q*l*.64-.33],[x+e*.89+.05,.64,z+q*l*.64+.33],2,0,'u');for(const e of[-1,1])g.quad([[x+e*.62-.2,y+.32,z+l+.01],[x+e*.62+.2,y+.32,z+l+.01],[x+e*.62+.2,y+.46,z+l+.01],[x+e*.62-.2,y+.46,z+l+.01]],[[0,0],[1,0],[1,1],[0,1]],2,2);}
  for(let s=484;s<1224;s+=7){if(s>812&&s<938)continue;const x=lx(s)-1.3;geo(s).box([x-.09,0,-s-.09],[x+.09,.85,-s+.09],2,5,'u');lamp(x,.92,s,.22,W,.55);}
  // towers of stairs before the open ends of the two stands
  for(const[sd,s,x0,x1,h]of[[1,trackS(1048)+33,15.2,24.5,8.6],[-1,trackS(1064)+49,14.6,26.5,8.0]]){const g=geo(s),a=sd<0?-x1:x0,b=sd<0?-x0:x1;g.box([a,0,-s-3.2],[b,h,-s+3.4],9,1,'fu');g.quad([[a,0,-s+3.42],[b,0,-s+3.42],[b,h,-s+3.42],[a,h,-s+3.42]],[[0,0],[b-a,0],[b-a,h],[0,h]],10,b-a,[0,0,1]);lamp((a+b)/2,h+.3,s-3.4,.8,C,.5);}
  return this.tw={m:[...P.entries()].map(([k,g])=>({s:k*CH,m:g.mesh()})),lamps:L,CH};},
 // with the program of 39d_race_side.js, after its own things; it grows out of the ground far ahead while the road there begins to bend
 townDraw(p,A){const N=LAP.now;if(A.S>1300)return;const T=this.town();p.use({uOff:[0,0,0],uGr:max(.001,N.am)});gl.disable(gl.CULL_FACE);for(const q of T.m)if(q.s+T.CH+16>A.S&&q.s<A.S+620)q.m.draw();p.use({uGr:1});},
 // its lamps, as they lie in the straight (LAP.bend brings them to their places)
 townGlow(o,A){const N=LAP.now;if(A.S>1300||!this.tw)return;const L=this.tw.lamps;for(let i=0;i<L.length;i+=8){const d=-L[i+2]-A.S;if(d<2||d>420)continue;const k=N.am*sstep(2,9,d)*sstep(420,300,d);o.push(L[i]-N.lane,L[i+1]*N.am,L[i+2],L[i+3],L[i+4]*k,L[i+5]*k,L[i+6]*k,0);}}});
