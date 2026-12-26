// ---------- the gigantic liner of the one flight: 352 m long, 46 m wide, ten decks of balconies, 28 boats, nobody on board ----------
// Built from the parts of 38n_c_ship_kit.js. x forward, y up from the water, z to starboard, 1 unit = 2 m. She looks at its port side and its stern, from 15 to 30 m above the water.
SHIPKIT.liner=function(){const G=this.geo(),F=this.geo(),Mv=this.geo(),X_=this.geo(),CP=1.42,CH=1.45,L=176,B=11.6,H=8.6,WH=[224,229,233],W2=[208,213,217],NV=[14,40,80],TK=[152,116,80],ST=[118,124,128],DR=[40,44,50],OR=[222,92,26];
 const f=this.hull(G,{L,B,H,rake:10,ent:.27,run:.09,p0:1.45,p1:2.6,a0:.42,a1:.03,cs:4.5,sheer:3.1,flare:.03,Y0:-1.7},WH,{deck:[88,108,104]});
 // a ring of walls: the points of the starboard side from aft to the bow, each with the kind of the wall that begins there; the port side is its mirror image
 const y0=11.2,y1=y0+10*CH,front=(b,x=0)=>[[44+x,b,'c'],[48.6+x,b*.965,'c'],[52.2+x,b*.87,'w'],[54.9+x,b*.70,'w'],[56.6+x,b*.45,'w'],[57.4+x,b*.18,'w']];
 let seed=0;const ring=(s,aft='c')=>{const n=s.length,P=[...s,...s.slice().reverse().map(([x,z,k])=>[x,-z,k])],b=seed+=1000;return{P,mat:(i,a,b_,l)=>{const k=i<n-1?s[i][2]:i===n-1?'w':i<2*n-1?s[2*n-2-i][2]:aft;
   if(k==='c'){const c=max(1,Math.round(l/CP));return{m:5,c:WH,u:[CP*(b+i*31),CP*(b+i*31+c)]};}if(k==='g')return{m:4,c:[150,158,162],zw:[1.2,CH]};if(k==='w'){const c=max(1,Math.round(l/CP));return{m:6,c:WH,zw:[CP,CH],u:[0,c*CP]};}if(k==='q')return{m:18,c:WH};return{m:0,c:WH};}};};
 const both=g=>[1,-1].forEach(g);
 // ---- promenade deck: open to the side, its inner wall set back, the boats hang in front of it
 G.wall([[-86,B-.25],[42,B-.25],[42,-(B-.25)],[-86,-(B-.25)]],8.45,8.6,0,W2,{lid:TK,lidm:2});
 {const r=ring([[-75.5,B-2.5,'q'],[38.4,B-2.5,'p'],[38.4,B-.03,'w'],...front(B-.03)]);G.wall(r.P,8.1,y0,0,WH,{mat:r.mat,yb:8.6});}
 // ---- the great wall of cabins: towers of glass with the lifts, a middle part that stands out
 {const r=ring([[-62,B,'c'],[-47.4,B,'p'],[-47.4,B+.5,'g'],[-42.6,B+.5,'p'],[-42.6,B,'c'],[-28.4,B,'p'],[-27.4,B+1.1,'c'],[8.1,B+1.1,'p'],[9.1,B,'c'],[22.3,B,'p'],[22.3,B+.5,'g'],[27.1,B+.5,'p'],[27.1,B,'c'],...front(B)]);
  G.wall(r.P,y0,y1,5,WH,{mat:r.mat,lid:TK,lidm:2,floor:W2});
  // a dark blue line all round under the cabins, the white edge of the uppermost deck and the glass against the wind on it
  const q=d=>r.P.map(([x,z],i)=>[x+(x>40?d:0),z+Math.sign(z)*d]);G.wall(q(.07),y0-.16,y0+.05,0,NV,{lid:NV,floor:NV});G.wall(q(.09),y1-.10,y1+.20,0,WH,{lid:WH,floor:W2});G.wall(q(-.10),y1+.20,y1+1.05,4,[205,212,214],{zw:[2.2,.95]});}
 // the decks step down to the stern like terraces
 for(let k=0;k<10;k++){const xa=-76.4+1.45*k,a=y0+k*CH,r=ring([[xa,B-2.3,'c'],[xa+.75,B-.75,'c'],[xa+2.3,B,'c'],[-61,B,'c']]);G.wall(r.P,a,a+CH,5,WH,{mat:r.mat,yb:y0,lid:TK,lidm:2,floor:k?null:W2});
  if(k<9){const e=[[-62.4+1.45*k*.0,B-.12],[xa+2.3,B-.12],[xa+.8,B-.82],[xa+.12,B-2.35]],p=[...e,...e.slice().reverse().map(([x,z])=>[x,-z])].map(([x,z])=>[x,a+CH,z]);F.rail(p,{h:.52,step:1.1,n:4});
   both(g=>{for(let i=0;i<5;i++){const x=xa+.55,z=g*(1.2+i*1.75);F.box(x,x+.85,a+CH+.12,a+CH+.22,z-.16,z+.16,0,i%3?[222,222,216]:[30,84,120]);F.box(x+.78,x+.86,a+CH+.2,a+CH+.5,z-.16,z+.16,0,[222,222,216]);}});}}
 // ---- the open deck at the stern: a pool, loungers, parasols, the staff with the flag
 G.quad([-85,8.78,3.2],[-79.8,8.78,3.2],[-79.8,8.78,-3.2],[-85,8.78,-3.2],10,[60,170,190]);for(const[a,b,c,d]of[[-85.35,-79.45,3.2,3.6],[-85.35,-79.45,-3.6,-3.2],[-85.35,-85,-3.2,3.2],[-79.8,-79.45,-3.2,3.2]])G.box(a,b,8.6,8.84,c,d,0,[208,212,210]);
 both(g=>{for(let i=0;i<9;i++){const x=-85.2+i*1.0,z=g*(5.0+(i%2)*.1);F.box(x,x+.34,8.74,8.86,z-.45,z+.45,0,i%4===1?[26,92,130]:[226,226,220]);F.box(x,x+.34,8.86,9.2,z+g*.38,z+g*.46,0,[226,226,220]);}
  for(let i=0;i<4;i++){const x=-84.6+i*2.5,z=g*7.3;F.bar([x,8.6,z],[x,9.95,z],.05,.05,0,[200,190,170]);F.cyl(x,z,9.75,10.2,.95,.03,13,[[232,226,208],[34,86,122]][i%2],{seg:8});}
  F.rail([[-60,8.6,g*(B-.35)],[-83,8.6,g*(B-.4)],[-86.3,8.6,g*(B-1.2)]],{h:.56,step:1.0,n:4});});F.rail([[-87.1,8.6,-(B-1.4)],[-87.1,8.6,B-1.4]],{h:.56,step:1.0,n:4});
 F.bar([-86.8,8.6,0],[-88.6,13.4,0],.10,.10,0,[226,226,220]);
 // ---- boats in their davits: white below, orange above, with small windows, a dark fender all round
 const boat=(x,y,z,g)=>{G.ball(x,y,z,2.75,.86,1.02,14,[226,228,224],-1,.04,22,6);G.ball(x,y+.02,z,2.66,.86,.96,6,OR,0,1,22,6,[.80,.92]);G.ball(x,y+.03,z,2.84,.075,1.10,0,DR,-1,1,22,4);F.ball(x-1.55,y+.76,z,.46,.34,.40,14,OR,-.3,1,10,4);
  for(const s of[-1.95,1.95]){F.bar([x+s,y+.45,z],[x+s,y+.86,z],.10,.10,0,DR);F.line([[x+s-.06,y+.86,z],[x+s-.06,11.05,z]],.028,[60,62,64]);F.line([[x+s+.06,y+.86,z],[x+s+.06,11.05,z]],.028,[60,62,64]);
   G.bar([x+s,11.0,g*(B-2.4)],[x+s,11.0,g*(B+.25)],.26,.30,0,WH);G.bar([x+s,8.6,g*(B-1.75)],[x+s,10.95,g*(B-1.05)],.22,.26,0,WH);F.box(x+s-.17,x+s+.17,10.72,10.98,z-.2,z+.2,0,[196,196,190]);F.box(x+s-.10,x+s+.10,8.62,9.02,g>0?z-.4:z-.1,g>0?z+.1:z+.4,0,[190,150,30]);}};
 both(g=>{for(let i=0;i<14;i++){const x=-68.6+i*7.75;boat(x,9.72,g*(B-.02),g);
   // between them rafts in white drums, a lamp under the ceiling, a door of the ship
   for(let j=0;j<2;j++)if(i<13)F.tube([[x+3.33+j*.0,9.02+j*.62,g*(B-.75)],[x+4.42,9.02+j*.62,g*(B-.75)]],.27,14,[232,232,226],8);G.box(x+3.6,x+4.1,11.05,11.17,g*(B-1.35)-.12,g*(B-1.35)+.12,17,[255,214,150]);}
  F.rail([[-60,8.6,g*(B-.3)],[41,8.6,g*(B-.3)]],{h:.58,step:.95,n:4});
  // thin edges that run along the whole hull; their shadow draws its length
  for(const[y,h,x0,x1,c]of[[7.55,.13,-84,60,WH],[2.05,.12,-80,52,NV]]){let p=null;for(let i=0;i<=60;i++){const x=mix(x0,x1,i/60),z=this.side(f,x,y),q=[[x,y-h,g*z],[x,y-h*.7,g*(z+.13)],[x,y+h*.7,g*(z+.13)],[x,y+h,g*z]];if(p)for(let k=0;k<3;k++)G.quad(p[k],q[k],q[k+1],p[k+1],0,c);p=q;}}});
 // ---- the bridge right across the front, its wings stand out over the sea
 {const s=[[46.6,B-1],[46.6,B+3.1],[50.4,B+3.1],[51.9,B+.2],[54.6,B*.80],[57.0,B*.52],[58.4,B*.2]],P=[...s,...s.slice().reverse().map(([x,z])=>[x,-z])],a=17.0;G.wall(P,a,a+.72,0,WH,{floor:W2});G.wall(P,a+.72,a+1.78,4,[222,226,226],{zw:[1.05,1.06],lean:.34});G.wall(P.map(([x,z])=>[x+(x>50?.75:.34),z*1.012]),a+1.78,a+2.10,0,WH,{lid:WH,floor:W2});
  both(g=>{F.box(48.2,49.4,a+2.1,a+2.6,g*(B+2.1)-.5,g*(B+2.1)+.5,0,W2);F.ball(48.8,a+2.95,g*(B+2.1),.30,.30,.30,14,[228,230,226],-1,1,10,6);F.box(46.9,47.3,a+.2,a+.6,g>0?B+3.1:-(B+3.22),g>0?B+3.22:-(B+3.1),17,g>0?[20,220,90]:[230,30,24]);});}
 // ---- on the uppermost deck: houses of glass, the dome over the pool, slides, the mast with the radars, the funnel
 const house=(x0,x1,b,a,h,m=4,zw=[1.7,2.4])=>{G.wall([[x0,b-1.2],[x0+1.2,b],[x1-1.6,b],[x1,b-1.6],[x1,-(b-1.6)],[x1-1.6,-b],[x0+1.2,-b],[x0,-(b-1.2)]],a,a+h,m,m===6?WH:[214,219,219],{zw});G.wall([[x0-.7,b+.1],[x0+.6,b+.75],[x1-.6,b+.75],[x1+.8,b-.9],[x1+.8,-(b-.9)],[x1-.6,-(b+.75)],[x0+.6,-(b+.75)],[x0-.7,-(b+.1)]],a+h,a+h+.32,0,WH,{lid:[176,184,184],lidm:3,floor:W2});F.rail([[x0-.4,a+h+.32,b],[x0+.7,a+h+.32,b+.6],[x1-.7,a+h+.32,b+.6],[x1+.6,a+h+.32,b-.95],[x1+.6,a+h+.32,-(b-.95)],[x1-.7,a+h+.32,-(b+.6)],[x0+.7,a+h+.32,-(b+.6)],[x0-.4,a+h+.32,-b]],{h:.52,step:1.1,n:3});};
 const u=y1+.2;house(-58,-18,8.6,u,2.6);house(17,48,8.9,u,2.6);house(24,43,6.4,u+2.92,2.3,6,[1.5,2.3]);house(-50,-26,6.2,u+2.92,2.2,0);house(29,39,4.3,u+5.54,1.7,4,[1.25,1.7]);
 G.ball(-.5,u+.1,0,13.4,4.5,8.0,4,[206,214,214],0,1,40,9);
 // funnel: an oval that leans back, cut slanting at the top; pipes stand out of it
 {const X=-38,a=u+5.4,h=12.2,N=36,K=9,R=[];for(let j=0;j<=K;j++){const v=j/K;R.push(Array.from({length:N+1},(_,i)=>{const t=i/N*TAU+PI/2,rx=mix(7.4,5.6,v),rz=mix(3.7,2.9,v);return[X-3.6*v+cos(t)*rx,a+h*v+(v>.88?(cos(t)*.9)*(v-.88)/.12:0),sin(t)*rz];}));}
  G.skin(Array.from({length:N+1},(_,i)=>R.map(r=>r[i])),8,NV,(i,j)=>[i/N,j/K]);const c=[X-3.6,a+h-.35,0],t=R[K];for(let i=0;i<N;i++)G.quad(c,t[i],t[i+1],c,0,[22,24,28]);
  for(const[x,z,r,e]of[[-2.9,0,.62,1.5],[-1.1,.95,.50,1.2],[-1.1,-.95,.50,1.2],[.8,.8,.44,1.0],[.8,-.8,.44,1.0],[2.4,0,.40,.8]])G.cyl(X-3.6+x,z,a+h-.8,a+h+e+.2,r,r,14,[70,72,76],{rake:-.35,seg:12,cap:[12,12,14]});
}
 // slides, wound round one another
 [[[34,132,150],0,1,.62],[[214,84,46],2.2,-1,.58],[[226,186,60],4.1,1,.55]].forEach(([c,q,d,r],k)=>{const P=[];for(let i=0;i<=46;i++){const t=i/46,a=q+d*t*TAU*1.6,R=3.0+1.6*sin(t*PI)+k*.5;P.push([-13.6-k*.9+cos(a)*R*.9,u+8.6-t*7.6-k*.4,sin(a)*R*1.35]);}F.tube(P,r,14,c,8);});
 for(let i=0;i<6;i++){const a=i/6*TAU,x=-14.4+cos(a)*4.1,z=sin(a)*6.2;F.bar([x,u,z],[x,u+7.6-i*.7,z],.16,.16,0,W2);}G.box(-15.6,-13.2,u+8.2,u+8.5,-1.4,1.4,0,WH);F.bar([-14.4,u,0],[-14.4,u+10,0],.5,.5,0,WH);
 // mast: two raking legs, yards, three radars that turn, domes for the wireless, lamps, thin wires
 {const X=36,a=u+7.5;both(g=>{F.bar([X+1.6,a,g*1.3],[X-1.4,a+7.2,g*.35],.46,.34,0,WH);F.bar([X-2.2,a,g*1.1],[X-1.7,a+7.2,g*.3],.30,.26,0,WH);});for(const[y,w,q]of[[2.6,3.2,.45],[4.6,2.5,.05],[6.6,1.9,-.6]]){F.box(X-1.6+q,X-.2+q,a+y,a+y+.14,-w,w,0,W2);both(g=>F.rail([[X-1.6+q,a+y+.14,g*w],[X-.2+q,a+y+.14,g*w],[X-.2+q,a+y+.14,g*.6]],{h:.42,step:.7,n:2}));}
  F.bar([X-1.5,a+7.2,0],[X-1.7,a+12.4,0],.20,.20,0,WH);
  const radar=(x,y,z,l,w)=>{F.cyl(x,z,y,y+.42,.24,.18,0,W2,{seg:10});const b=[[-.12,-l],[.12,-l],[.12,l],[-.12,l]];for(let i=0;i<4;i++){const p=b[i],q=b[(i+1)%4];Mv.quad([x+p[0],y+.46,z+p[1]],[x+q[0],y+.46,z+q[1]],[x+q[0],y+.74,z+q[1]],[x+p[0],y+.74,z+p[1]],16,[232,232,228],[[x,z],[x,z],[x,z],[x,z]],[w,0]);}Mv.quad(...b.map(p=>[x+p[0],y+.74,z+p[1]]),16,[232,232,228],[[x,z],[x,z],[x,z],[x,z]],[w,0]);};
  radar(X-.6,a+2.74,0,1.9,2.6);radar(X-.9,a+4.74,.9,1.45,3.4);radar(X-1.3,a+6.74,-.5,1.15,4.1);
  for(const[x,y,z,r]of[[X-4.2,u+7.8,2.4,1.25],[X-4.2,u+7.8,-2.4,1.25],[X+2.2,u+7.8,2.9,.75],[X+2.2,u+7.8,-2.9,.75],[-28.5,u+5.4,3.4,.95],[-28.5,u+5.4,-3.4,.95]]){F.cyl(x,z,y-.4,y+.5,.32,.32,0,W2,{seg:8});G.ball(x,y+.4+r*.9,z,r,r,r,14,[232,234,231],-1,1,18,10);}
  both(g=>{for(const q of[1.2,2.0,2.8])F.line([[X-.9,a+4.6,g*Math.min(q,2.4)],[X-6.5,u+6.0,g*(q+1.4)]],.018,[120,122,124]);F.line([[X-1.7,a+12.2,0],[X-10.5,u+5.6,g*4.4]],.02,[120,122,124]);});
  F.line([[X-1.7,a+12.0,0],[-36,u+18.4,0]],.02,[110,112,114]);
  // flags: house flag at the mast, signals under the yard, the large one at the stern
  const flag=(p,l,h,cs,ph,w=1)=>{const n=12;cs.forEach((c,k)=>{const y=p[1]-h*(k+1)/cs.length,H_=h/cs.length;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;Mv.quad([p[0]-l*a,y,p[2]],[p[0]-l*b,y,p[2]],[p[0]-l*b,y+H_,p[2]],[p[0]-l*a,y+H_,p[2]],13,c,[[a,ph],[b,ph],[b,ph],[a,ph]],[0,w]);}});};
  flag([-88.5,13.3,0],3.6,2.3,[[18,52,104],[232,232,226],[214,160,40],[232,232,226],[18,52,104]],0,1.1);flag([X-1.7,a+12.2,0],1.9,1.15,[[18,52,104],[214,160,40]],1.3,.6);
  [[[204,40,34],[232,232,226]],[[240,200,40]],[[24,70,140],[232,232,226],[24,70,140]],[[232,232,226],[204,40,34]]].forEach((c,i)=>flag([X-1.2,a+4.3-i*.72,2.2],.95,.6,c,2+i,.35));F.line([[X-1.2,a+4.6,2.2],[X-1.2,u+5.8,2.2]],.018,[150,150,150]);}
 // ---- foredeck: winches, bollards, a wall against the waves, the short mast; the anchors in their pockets
 {const y=x=>{const s=(x+L/2)/L;return f.y(clamp(s),1)-.5;};G.quad([59,y(60),-9],[59,y(60),9],[60.4,y(60)+1.15,8.6],[60.4,y(60)+1.15,-8.6],0,WH);both(g=>{for(const x of[64,70]){F.tube([[x,y(x)+.62,g*2.1],[x,y(x)+.62,g*4.3]],.48,14,[70,112,110],12);F.box(x-.7,x+.7,y(x),y(x)+.35,g>0?1.8:-4.6,g>0?4.6:-1.8,0,[70,112,110]);}for(const x of[62,67,73,77])F.cyl(x,g*(B*.62-(x-60)*.22),y(x),y(x)+.55,.22,.27,0,DR,{seg:10,cap:DR});
   for(let i=0;i<9;i++)F.box(72+i*.62,72.4+i*.62,y(74)+.02+(i*.05),y(74)+.2+(i*.05),g*1.15-.14,g*1.15+.14,0,[36,36,38]);
   // the anchor
   const z=x_=>g*(this.side(f,x_,6.6)+.05),x=70.4,q=z(x);const o=(dx,y_,d)=>[x+dx,y_,q+g*d];G.quad(o(-1.0,5.5,.03),o(1.0,5.5,-.12),o(1.0,7.6,.02),o(-1.0,7.6,.18),0,[52,58,66]);F.bar(o(0,7.4,.22),o(0,5.9,.16),.22,.20,0,DR);F.bar(o(-.72,6.35,.30),o(0,5.8,.18),.24,.26,0,DR);F.bar(o(.72,6.35,.12),o(0,5.8,.18),.24,.26,0,DR);F.bar(o(-.5,5.8,.2),o(.5,5.8,.1),.3,.3,0,DR);});
  F.bar([79.5,y(79),0],[79.2,y(79)+4.4,0],.22,.22,0,WH);F.box(78.9,79.5,y(79)+3.2,y(79)+3.45,-.5,.5,0,WH);F.box(79.05,79.4,y(79)+4.4,y(79)+4.7,-.16,.16,17,[255,240,210]);}
 // ---- names on the bow, the stern and high on the side; openings of the mooring deck in the stern
 this.letters(X_,f,0,40,57,7.62,9.52,NV);
 {const x=y=>-L/2+4.5*Math.pow(1-clamp((y+1.7)/(H+1.7)),1.3)-.05,v=this.rowV(0);X_.quad([x(6.78)-.12,6.78,-6],[x(6.78)-.12,6.78,6],[x(8.)-.12,8.,6],[x(8.)-.12,8.,-6],9,NV,[[0,v[0]],[1,v[0]],[1,v[1]],[0,v[1]]]);
  for(const z of[-8.2,-4.1,0,4.1,8.2]){G.quad([x(5.2),5.2,z-1.45],[x(5.2),5.2,z+1.45],[x(6.6),6.6,z+1.45],[x(6.6),6.6,z-1.45],0,[24,28,34]);G.quad([x(5.2)-.04,5.15,z-1.5],[x(5.2)-.04,5.15,z+1.5],[x(5.3)-.04,5.32,z+1.5],[x(5.3)-.04,5.32,z-1.5],14,[206,208,204]);F.bar([x(5.5)-.02,5.32,z-.35],[x(5.5)-.02,5.95,z-.35],.16,.16,0,[198,170,60]);F.bar([x(5.5)-.02,5.32,z+.35],[x(5.5)-.02,5.95,z+.35],.16,.16,0,[198,170,60]);}
  for(const z of[-6.2,-2.1,2.1,6.2])F.box(x(4.1)-.05,x(4.1)+.05,3.9,4.4,z-.25,z+.25,17,[255,226,176]);}
 // gulls hang behind the stern and over the open water on the far side of her line (27 to port), white before blue; dolphins ride before the bow, below that line
 for(let i=0;i<22;i++){const h=(i*.618)%1,k=(i*.383+.2)%1,q=(i*.271)%1;if(i%3)SHIPPART.gull(Mv,-108+62*h,-35-10*k,6.5+9*q,h*40+i,1.6+1.6*k,1.05);else SHIPPART.gull(Mv,-96-9*k,-4+8*h,13+9*q,h*40+i,2.5+4.5*k,.9);}
 for(let i=0;i<13;i++)SHIPPART.dolphin(Mv,X_,84+((i*.618)%1)*32,-15-((i*.383+.1)%1)*17,(i*.47)%1,2.5+((i*.29)%1)*1.3);
 return this.finish({G,F,M:Mv,X:X_,S:{L,B:B,H,S:[-66,56,26,B],hull:WH,sup:WH,boot:[130,40,32]},hb:[.72,H,1,.22],kd:0,L});};
// half width of the hull at the place x, height y
SHIPKIT.side=function(f,x,y){let lo=0,hi=1;for(let i=0;i<24;i++){const s=(lo+hi)/2;if(f.x(s,this.kAt(f,s,y))<x)lo=s;else hi=s;}return f.z(lo,this.kAt(f,lo,y));};
