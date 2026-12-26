// ---------- the city: the fleet in the harbour: lines of the hulls, deck houses with rooms behind the glass, decks lit from their overhangs, rigging. Nobody is on board (scene E, see tools/CITY.md) ----------
// Local: length along z (bow +z), waterline y = 0. Each kind gives back its shape, its measures, its lamps (pts) and H: the deck houses [aft end, front end, half width (below 0: open all round), deck],
// from which the shader knows where light falls and what stands behind a window. plain: the shape for far away, without rails, chairs and fenders
CITY.fleet=function(Geo,plain){
 const WARM=[1,.60,.26],WHITE=[.85,.9,1],RED=[1,.12,.06],AQUA=[.1,.75,.9],N=plain?10:20,sides=[-1,1];
 const outline=(za,zf,w,n=plain?4:7)=>{const o=[[-w,za],[w,za]],L=zf-za,zb=zf-L*.34;for(let i=0;i<=n;i++){const t=i/n*PI/2;o.push([w*cos(t),zb+(zf-zb)*sin(t)]);}for(let i=n-1;i>=0;i--){const t=i/n*PI/2;o.push([-w*cos(t),zb+(zf-zb)*sin(t)]);}return o;};
 const ring=(O,y)=>[...O,O[0]].map(([x,z])=>[x,y,z]);
 // half widths at the deck and at the waterline; k: the fine lines of a sailing boat
 const deckW=(s,B,k)=>B/2*(s<.5?1-(k?.20:.12)*((.5-s)*2)**2:Math.pow(max(0,1-((s-.5)*2)**(k?1.9:2.6)),k?.95:.8)),waterW=(s,B,k)=>B/2*(k?.82:.93)*(s<.4?1-(k?.45:.06)*((.4-s)/.4)**2:max(0,1-((s-.4)/.55)**1.7));
 const F=plain?[-.16,.12,.5,1]:[-.16,.10,.30,.55,.80,1];
 // a hull: smooth sides with flare and a raking stem, transom, deck, bulwark with its cap
 function hull(G,L,B,Dk,paint,o={}){const k=o.sail?1:0,bw=o.bw||.12,rise=o.rise??.34,rk=o.rk??(k?.05:.085),S=[],i0=G.v.length;
  for(let i=0;i<=N;i++){const s=1-Math.pow(1-i/N,1.25),h=Dk*(1+rise*s**2.6),bd=max(deckW(s,B,k),.02),bu=max(waterW(s,B,k),.012),p=mix(.5,1.8,sstep(.42,.95,s));
   S.push({s,w:bd,h,y:h-bw,z:(s-.5)*L,P:F.map(f=>[f<0?bu*.96:mix(bu,bd,Math.pow(f,p)),f<0?-.35:f*h,(s-.5)*L-rk*L*(1-max(f,0))*sstep(.5,1,s)])});}
  for(let i=0;i<N;i++)for(const e of[1,-1])for(let j=0;j+1<F.length;j++){const a=S[i].P[j],b=S[i+1].P[j],c=S[i+1].P[j+1],d=S[i].P[j+1],f=q=>[q[0]*e,q[1],q[2]];G.quad(f(a),f(b),f(c),f(d),paint,[[a[2],a[1]],[b[2],b[1]],[c[2],c[1]],[d[2],d[1]]]);}
  G.smooth(i0,p=>[0,p[1],p[2]]);
  const P=S[0].P;for(let j=0;j+1<F.length;j++)G.quad([-P[j][0],P[j][1],P[j][2]],[P[j][0],P[j][1],P[j][2]],[P[j+1][0],P[j+1][1],P[j+1][2]],[-P[j+1][0],P[j+1][1],P[j+1][2]],o.tr??0,[[-P[j][0],P[j][1]],[P[j][0],P[j][1]],[P[j+1][0],P[j+1][1]],[-P[j+1][0],P[j+1][1]]]);
  for(let i=0;i<N;i++){const a=S[i],b=S[i+1];G.quad([-a.w*.985,a.y,a.z],[a.w*.985,a.y,a.z],[b.w*.985,b.y,b.z],[-b.w*.985,b.y,b.z],o.deck??2);
   if(!plain)for(const e of sides){G.quad([e*a.w,a.h,a.z],[e*b.w,b.h,b.z],[e*b.w*.985,b.y,b.z],[e*a.w*.985,a.y,a.z],0);if(o.cap!=null){const q=c=>max(c.w-.17,0);G.quad([e*a.w*1.012,a.h+.02,a.z],[e*b.w*1.012,b.h+.02,b.z],[e*q(b),b.h+.02,b.z],[e*q(a),a.h+.02,a.z],o.cap);}}}
  return S;}
 const rail=(G,pts,h=1.0,step=1.6,t=.05)=>{if(plain)return;for(let i=0;i+1<pts.length;i++){const a=pts[i],b=pts[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=max(1,Math.round(l/step));for(let k=0;k<=n;k++){const p=V.mix(a,b,k/n);G.bar(p,[p[0],p[1]+h,p[2]],t*.8,4);}G.bar([a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],t,4);G.bar([a[0],a[1]+h*.55,a[2]],[b[0],b[1]+h*.55,b[2]],t*.55,4);}};
 // a round rod that tapers: masts, furled sails, the tubes of a dinghy
 const rod=(G,a,b,ra,rb,n,m)=>{const d=V.norm(V.sub(b,a)),r=V.norm(V.cross(d,abs(d[1])>.9?[1,0,0]:[0,1,0])),u=V.cross(r,d),l=V.len(V.sub(b,a)),P=(p,q,i)=>{const t=i/n*2*PI;return[0,1,2].map(k=>p[k]+(r[k]*cos(t)+u[k]*sin(t))*q);},i0=G.v.length;for(let i=0;i<n;i++)G.quad(P(a,ra,i),P(a,ra,i+1),P(b,rb,i+1),P(b,rb,i),m,[[i/n,0],[(i+1)/n,0],[(i+1)/n,l],[i/n,l]]);G.smooth(i0,p=>{const t=V.dot(V.sub(p,a),d);return V.add(a,V.mul(d,t));});};
 // furniture: a deck chair with its cushion, a sofa round a low table, a dining table with chairs
 const chair=(G,x,y,z,m=6)=>{if(plain)return;G.box(x,y,z,.62,.28,1.7,15);G.box(x,y+.28,z,.58,.11,1.65,m);G.box(x,y+.36,z-.66,.56,.40,.14,m);};
 const lounge=(G,y,z,w)=>{G.box(0,y,z-1.25,w*2,.42,.78,6);if(plain)return;G.box(0,y+.42,z-1.56,w*2,.42,.2,6);for(const e of sides){G.box(e*(w-.36),y,z,.74,.42,1.75,6);G.box(e*(w-.08),y+.42,z-.1,.2,.42,1.95,6);G.box(e*w*.5,y+.42,z-1.36,.5,.34,.16,9);}G.box(0,y,z+.05,w*.8,.38,.86,15);};
 const dining=(G,y,z,w,d)=>{G.box(0,y+.68,z,w,.07,d,15);G.box(0,y,z,w*.3,.68,d*.6,0);if(plain)return;for(let t=-d/2+.45;t<d/2;t+=.78)for(const e of sides){G.box(e*(w/2+.38),y,z+t,.5,.44,.52,6);G.box(e*(w/2+.60),y+.44,z+t,.09,.44,.52,6);}};
 // motor yachts from 18 to 84 metres
 function motor(L,tiers,o={}){const G=new Geo(),B=L<25?L*.27:L<50?L*.22:L*.17,Dk=L<25?1.5:L<50?2.4:L<70?3.2:3.8,big=L>40,mid=L>25,bw=big?.5:.14,S=hull(G,L,B,Dk,26,{bw,cap:mid?15:null}),th=L<25?1.95:2.45,A=L*.085,H=[];
  const at=z=>{const s=clamp(z/L+.5,0,1);return{y:Dk*(1+.34*s**2.6)-bw,w:deckW(s,B,0)};};
  for(const e of sides)rail(G,S.filter((_,i)=>i>=1&&(i%2===1||i===N)).map(q=>[e*q.w*.975,q.h,q.z]),big?.55:mid?.85:.62,L<25?1.4:1.8,L<25?.045:.055);
  let y=Dk-bw+.02,za=L*(o.za??-.28),zf=L*(o.zf??.20),w=B*(o.w??.38);
  for(let i=0;i<tiers;i++){H.push([za,zf,w,y]);G.prism(outline(za,zf,w),y,y+th,3,null,th*1.15);
   const O=outline(za-A,zf-th*.55,w*1.12);G.prism(O,y+th,y+th+.22,0,i===tiers-1?0:2);for(let j=0;j<O.length;j++){const a=O[j],b=O[(j+1)%O.length];G.tri([0,y+th,(za+zf)/2-A/2],[b[0],y+th,b[1]],[a[0],y+th,a[1]],28);}
   // wings of the superstructure, sweeping down from the overhang to the deck
   for(const e of sides){const x=e*w*1.06;G.quad([x,y+th,za-A*.96],[x,y+th,za+L*.03],[x,y,za+L*.018],[x,y,za-A*.18],0);if(!plain)G.quad([x*.965,y+th,za-A*.96],[x*.965,y+th,za+L*.03],[x*.965,y,za+L*.018],[x*.965,y,za-A*.18],0);}
   if(i<tiers-1||tiers<3)rail(G,ring(outline(za-A*.95,zf-th*.8,w*1.07,4),y+th+.22).slice(0,-1),.95,1.7,.045);
   for(const e of sides)G.bar([e*w*1.1,y+th-.03,za-A*.94],[e*w*1.1,y+th-.03,za+(zf-za)*.55],.06,27);G.bar([-w*1.1,y+th-.03,za-A*.97],[w*1.1,y+th-.03,za-A*.97],.06,27);
   if(i){if(L>45)lounge(G,y,za-A*.42,w*.72);else{G.cyl(0,y,za-A*.5,.5,.5,.7,10,15);for(const e of sides)G.box(e*w*.6,y,za-A*.5,.6,.46,1.6,6);}if(i===1){chair(G,w*.88,y,za-A*.55,9);}}
   y+=th+.22;za+=L*(o.sa??.055);zf-=L*(o.sf??.075);w*=.86;}
  // the open deck on top: windscreen, helm, seats, on the larger ones a roof on slim posts; then the arch with radar, domes and masthead
  G.prism(outline(za,zf-L*.02,w*.82,5),y,y+.75,0,null,.6);const zm=(za+zf)/2;G.box(0,y,zm-L*.01,w*.9,.55,L*.035,6);for(const e of sides)G.box(e*w*.5,y,za+L*.03,w*.42,.42,L*.07,6);
  let ay=y+th*.95,az=zm-L*.04;if(mid){const z0=za-L*.015,z1=zm+L*.01,yt=y+2.1;G.prism(outline(z0,z1,w*.86,5),yt,yt+.13,0,0,.3);G.quad([-w*.8,yt-.01,z0+.1],[w*.8,yt-.01,z0+.1],[w*.8,yt-.01,z1-1.2],[-w*.8,yt-.01,z1-1.2],28);for(const e of sides)for(const z of[z0+.5,z1-1.4])G.bar([e*w*.74,y,z],[e*w*.74,yt,z],.13,0);H.push([z0+1,z1,-w*.8,y]);ay=yt+1.1;az=zm-L*.03;for(const e of sides)G.bar([e*w*.6,yt,az-L*.02],[e*w*.42,ay,az],max(.16,L*.007),0);}
  else for(const e of sides)G.bar([e*w*.85,y,az-L*.05],[e*w*.5,ay,az],.18,0);
  G.box(0,ay-.1,az,w*1.1,.2,max(.5,L*.018),0);const mt=ay+L*.07;rod(G,[0,ay,az],[0,mt,az-L*.012],.07,.04,6,0);G.bar([-w*.35,ay+L*.04,az-.3],[w*.35,ay+L*.04,az-.3],.07,4);G.box(0,ay+L*.022,az+.1,w*.5,.12,.2,0);G.dome(w*.36,ay+.1,az,L*.009+.16,L*.010+.2,0,8);if(big){G.dome(-w*.36,ay+.1,az,L*.012,L*.014,0,8);for(const e of sides)G.bar([e*w*.5,ay,az-.2],[e*w*.56,ay+L*.055,az-.5],.035,4);}G.box(0,mt,az-L*.012,.16,.16,.16,16);
  // stern: bathing platform, steps, dining table and sofas under the overhang, gangway
  const y0=Dk-bw;G.box(0,.28,-L/2-L*.035,B*.74,.2,L*.075,2);for(let k=0;k<4;k++)for(const e of sides)G.box(e*B*.29,.46+k*(Dk-.6)/4,-L/2+.15+k*.28,B*.14,(Dk-.6)/4,.3,2);
  if(o.work){}else if(L>45){lounge(G,y0,-L*.44,B*.27);dining(G,y0,-L*.335,B*.15,L*.062);}else{G.box(0,y0,-L*.455,B*.52,.44,L*.03,6);G.box(0,y0+.44,-L*.468,B*.52,.45,L*.008,6);G.box(0,y0+.62,-L*.40,B*.24,.06,L*.045,15);G.box(0,y0,-L*.40,.16,.62,.16,4);}
  if(mid){const g0=[-B*.26,Dk*.92,-L/2+.2],g1=[-B*.26,.95,-L/2-L*.08-1.5],e=.34;G.quad([g0[0]-e,g0[1],g0[2]],[g0[0]+e,g0[1],g0[2]],[g1[0]+e,g1[1],g1[2]],[g1[0]-e,g1[1],g1[2]],2);for(const q of sides)G.bar([g0[0]+q*e,g0[1]+.8,g0[2]],[g1[0]+q*e,g1[1]+.8,g1[2]],.04,4);}
  // bow: sun pads with their cushions, hatches, windlass and anchor; larger ones carry a dinghy under its cover and a pool aft, the largest a round bath on the foredeck
  const f=at(L*.27);G.box(0,f.y,L*.27,B*.34,.30,L*.07,6);if(!plain){G.box(0,f.y+.3,L*.27-L*.03,B*.34,.22,.3,9);for(const e of sides)G.box(e*B*.15,at(L*.345).y,L*.345,.6,.1,.6,7);}const an=at(L*.42);G.box(0,an.y,L*.42,.5,.34,.8,4);G.bar([0,an.y+.1,L*.42],[0,an.y+.35,L*.495],.12,4);
  if(big){const t=at(L*.34),x=B*.17;G.prism(outline(L*.34-2.3,L*.34+2.5,.95,5).map(([a,b])=>[a+x,b]),t.y+.25,t.y+.95,8,8,.5);G.box(x,t.y,L*.34,1.1,.25,2.6,7);G.bar([-x*.6,t.y,L*.33],[-x*.6,t.y+1.5,L*.33],.24,0);G.bar([-x*.6,t.y+1.45,L*.33],[x*.7,t.y+1.9,L*.35],.16,0);}
  if(L>60){const py=y0+.02;G.box(0,py,-L*.385,B*.30,.5,L*.045,5);rail(G,[[-B*.17,py,-L*.41],[B*.17,py,-L*.41]],.9,1.2);}
  if(L>75){const t=at(L*.265);G.cyl(0,t.y,L*.262,1.75,1.75,.66,18,0);G.cyl(0,t.y+.66,L*.262,1.45,1.45,.02,18,5);}
  // an explorer carries its boats on the long deck aft, under a crane
  if(o.work){for(const e of sides){G.prism(outline(-L*.40,-L*.40+5.2,.95,5).map(([a,b])=>[a+e*B*.22,b]),y0+.3,y0+1.05,8,8,.6);G.box(e*B*.22,y0,-L*.40+2.4,1.1,.3,3,7);}G.bar([0,y0,-L*.27],[0,y0+3.4,-L*.27],.5,0);G.bar([0,y0+3.3,-L*.27],[B*.12,y0+4.1,-L*.27-6.5],.3,0);}
  for(const e of plain?[]:sides){for(const s of L<25?[.2,.45]:[.14,.32,.50,.64]){const h=Dk*(1+.34*s**2.6),x=e*(deckW(s,B,0)+.17);G.cyl(x,h*.72-.9,(s-.5)*L,.19,.19,.95,7,7);G.bar([x,h*.72,(s-.5)*L],[e*deckW(s,B,0),h,(s-.5)*L],.03,7);}chair(G,e*B*.11,at(L*.21).y,L*.205,9);if(!big)chair(G,e*B*.24,y0,-L*.36,6);else chair(G,e*B*.36,y0,-L*.30,9);}
  return{G,L,B,Dk,H,th,A,pow:1,top:mt,pts:[[0,mt+.2,az-L*.012,.14,WHITE,1.3],...sides.flatMap(e=>[0,1,2].map(k=>[e*B*.38*1.1,Dk-bw+th*.93,-L*.3+k*L*.1,.08,WARM,.9])),[0,.35,-L/2-L*.075,.16,AQUA,1.1],[-B*.25,.35,-L/2-L*.07,.13,AQUA,.9],[B*.25,.35,-L/2-L*.07,.13,AQUA,.9]]};}
 // standing rigging and sails put away: mast with spreaders, boom with the sail under its cover, the headsail rolled round its stay
 function rig(G,mz,y,mast,B,boom,bow,stern){const top=y+mast;rod(G,[0,y,mz],[0,top,mz],.12,.065,7,0);rod(G,[0,y+1.75,mz],[0,y+1.62,mz-boom],.08,.07,6,0);rod(G,[0,y+2.02,mz-.15],[0,y+1.84,mz-boom*.95],.19,.10,6,8);G.bar([0,y+.3,mz-.1],[0,y+1.7,mz-boom*.28],.05,4);
  for(const k of[.45,.72])for(const e of sides)G.bar([0,y+mast*k,mz],[e*B*.30,y+mast*k+.12,mz-.25],.05,0);
  for(const e of sides){G.bar([e*B*.46,y,mz-.3],[e*B*.30,y+mast*.45+.12,mz-.25],.035,4);G.bar([e*B*.30,y+mast*.45+.12,mz-.25],[e*B*.30,y+mast*.72+.12,mz-.25],.035,4);G.bar([e*B*.30,y+mast*.72+.12,mz-.25],[0,top,mz],.035,4);G.bar([e*B*.44,y,mz-.9],[0,y+mast*.45,mz],.03,4);}
  if(stern!=null)G.bar([0,top,mz],[0,y,stern],.035,4);if(bow!=null)rod(G,[0,y+.55,bow],[0,top-mast*.06,mz+.25],.085,.04,6,13);
  if(!plain)for(const k of[.30,.55])for(const e of sides)G.bar([0,y+mast*.45,mz],[e*.18,y+1.95,mz-boom*k],.02,4);return top;}
 const wheel=(G,x,y,z,r)=>{if(plain)return;const n=12;for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI;G.bar([x+cos(a)*r,y+sin(a)*r,z],[x+cos(b)*r,y+sin(b)*r,z],.035,4);}for(let i=0;i<3;i++){const a=i/3*PI;G.bar([x-cos(a)*r,y-sin(a)*r,z],[x+cos(a)*r,y+sin(a)*r,z],.025,4);}G.bar([x,y-r-.35,z+.08],[x,y,z+.08],.12,0);};
 function sail(L,mast,o={}){const G=new Geo(),B=L*.25,Dk=1.0+L*.016,S=hull(G,L,B,Dk,1,{sail:1,rise:.20,tr:1}),y=Dk-.11,zr=-L*.15,zf=L*.19,w=B*.27;
  for(const e of sides)rail(G,S.filter((_,i)=>i>=1&&(i%3===1||i===N)).map(q=>[e*q.w*.96,q.h-.05,q.z]),.62,1.9,.03);
  G.prism(outline(zr,zf,w,5),y,y+.60,31,0,L*.075);G.box(0,y+.6,L*.015,w*.7,.07,w*.7,7);G.box(0,y+.02,L*.27,.6,.09,.6,7);
  // cockpit: benches with cushions round a table, wheels, a spray hood over the way down and a canvas roof
  for(const e of sides){G.box(e*B*.27,y,-L*.27,B*.15,.40,L*.20,2);G.box(e*B*.27,y+.40,-L*.27,B*.14,.09,L*.19,6);}if(!plain){G.box(0,y+.55,-L*.25,.55,.05,L*.08,15);G.box(0,y,-L*.25,.12,.55,.12,4);}
  G.dome(0,y+.52,zr+.25,w*.92,.78,8,8);if(o.two)for(const e of sides)wheel(G,e*B*.2,y+.85,-L*.385,.48);else wheel(G,0,y+.85,-L*.385,.52);
  if(o.top){const yt=y+2.05,z0=-L*.42,z1=-L*.27;G.box(0,yt,(z0+z1)/2,B*.62,.06,z1-z0,8);for(const e of sides)for(const z of[z0,z1])G.bar([e*B*.30,y,z],[e*B*.30,yt,z],.035,4);}
  G.box(0,.26,-L/2-.35,B*.5,.07,.8,2);const top=rig(G,L*.075,y,mast,B,L*.36,L*.485,-L*.49);for(const e of plain?[]:sides)for(const s of[.3,.52]){const x=e*(deckW(s,B,1)+.14);G.cyl(x,.25,(s-.5)*L,.13,.13,.7,6,0);}
  return{G,L,B,Dk,H:[[zr,zf,w,y]],th:1.9,A:L*.24,pow:.62,top,pts:[[0,top+.12,L*.075,.1,WHITE,1.0],[0,y+1.0,-L*.2,.09,WARM,1.0],[0,.3,-L/2-.6,.12,AQUA,.8]]};}
 // two masts, 31 metres
 function ketch(){const d=sail(31,30,{two:1,top:1}),L=31,y=d.Dk-.11;rig(d.G,-L*.27,y,20,d.B*.8,L*.18,null,-L*.49);d.G.bar([0,y+20,-L*.27],[0,y+30,L*.075],.035,4);d.pts.push([0,y+20.1,-L*.27,.09,WHITE,.9],[-2,2.3,-L*.12,.07,WARM,.9],[2,2.3,-L*.12,.07,WARM,.9]);return d;}
 // an old fishing boat of painted wood: wheelhouse aft, crates, floats, a small derrick
 function fish(){const G=new Geo(),L=8.5,Dk=1.0;hull(G,L,3,Dk,1,{deck:15,bw:.34,rise:.7,rk:.04,tr:1,cap:15});G.box(0,.6,-1.3,1.6,1.75,1.7,32);G.box(0,2.35,-1.2,1.95,.10,2.15,0);rod(G,[0,2.4,-1.6],[0,4.5,-1.7],.05,.03,5,15);G.bar([0,2.3,1.2],[0,3.9,1.4],.09,15);G.bar([0,3.8,1.4],[0,3.3,3.0],.06,15);
  if(!plain){G.box(.5,.62,1.3,.7,.32,.5,8);G.box(.45,.94,1.3,.7,.3,.5,15);G.box(-.5,.62,1.9,.6,.34,.6,9);G.box(-.4,.62,.5,.9,.22,.9,17);for(const e of sides)for(const z of[-1.8,.2,2])G.cyl(e*1.62,.3,z,.17,.17,.5,7,7);}
  return{G,L,B:3,Dk,H:[[-2.15,-.45,.8,.62]],th:1.75,A:1.4,pow:.6,top:4.6,pts:[[0,4.6,-1.7,.1,WHITE,.8],[0,2.2,-2.3,.07,WARM,.9]]};}
 // a motor launch of varnished wood with cream cushions and a low windscreen
 function launch(){const G=new Geo(),L=10.5,Dk=1.0;hull(G,L,3,Dk,15,{deck:15,tr:15,rise:.16,rk:.07});const y=.9;G.box(0,y,2.1,1.9,.10,2.6,15);G.box(0,y,-3.9,2.2,.26,1.9,15);G.box(0,y+.26,-3.9,2.0,.10,1.7,6);for(const z of[-2.3,-.6]){G.box(0,y-.04,z,2.1,.34,.7,6);G.box(0,y+.30,z-.34,2.1,.42,.14,6);}
  G.quad([-1.2,1.0,.55],[1.2,1.0,.55],[1.0,1.52,.2],[-1.0,1.52,.2],33);G.bar([-1.0,1.52,.2],[1.0,1.52,.2],.05,4);for(const e of sides)G.bar([e*1.2,1.0,.55],[e*1.0,1.52,.2],.05,4);G.bar([0,1.0,-4.9],[0,2.0,-5.0],.05,4);G.bar([0,1.1,4.4],[0,1.6,4.5],.05,4);wheel(G,-.5,1.12,.1,.24);
  return{G,L,B:3,Dk,H:[[-1,.4,-1.3,.86]],th:1.5,A:3.6,pow:.38,top:2.2,pts:[[0,2.1,-5.0,.09,WHITE,.8],[0,1.0,.1,.07,WARM,.9],[-1.1,.3,-5.5,.1,AQUA,.8]]};}
 // an open boat asleep under its canvas
 function covered(){const G=new Geo(),L=8,S=hull(G,L,2.7,.95,1,{rise:.25,tr:1}),i0=G.v.length;for(let i=0;i<N;i++){const a=S[i],b=S[i+1],r=c=>c.h+.62*Math.pow(max(sin(PI*clamp((c.s+.10)/1.12,0,1)),0),.6);for(const e of sides){const p=(c,u)=>[e*c.w*(1-u)*1.02,mix(c.h-.03,r(c),1-(1-u)**2.2),c.z];for(const[u,v]of[[0,.35],[.35,1]])G.quad(p(a,u),p(b,u),p(b,v),p(a,v),8,[[a.z,u],[b.z,u],[b.z,v],[a.z,v]]);}}G.smooth(i0,p=>[0,.3,p[2]]);
  G.box(0,.2,-L/2-.32,.4,.95,.5,7);return{G,L,B:2.7,Dk:.95,H:[],th:1,A:0,pow:0,top:1.8,pts:[]};}
 // an inflatable tender: grey tubes round a wooden floor, helm seat, outboard engine
 function rib(){const G=new Geo(),L=6.8,P=[[1.08,.42,-3.3],[1.10,.44,-1.2],[1.08,.48,.8],[.92,.56,2.0],[.52,.68,2.95],[0,.76,3.35]];for(const e of sides)for(let i=0;i<5;i++)rod(G,[P[i][0]*e,P[i][1],P[i][2]],[P[i+1][0]*e,P[i+1][1],P[i+1][2]],i===4?.22:.27,i===4?.17:i===3?.22:.27,plain?6:9,18);
  G.box(0,.02,-.7,1.75,.26,5.0,2);G.box(0,.28,1.3,1.3,.32,1.2,6);G.box(0,.28,-.35,.74,.86,.5,0);G.quad([-.36,1.12,-.12],[.36,1.12,-.12],[.3,1.5,-.26],[-.3,1.5,-.26],33);G.box(0,.28,-1.25,.9,.62,.7,6);G.box(0,.9,-1.55,.9,.4,.12,6);G.box(0,.28,-2.5,1.3,.36,.6,9);G.box(0,.18,-3.45,.42,.98,.5,7);G.bar([-.8,.6,-2.9],[-.8,1.9,-2.9],.05,4);G.bar([.8,.6,-2.9],[.8,1.9,-2.9],.05,4);G.bar([-.8,1.9,-2.9],[.8,1.9,-2.9],.05,4);
  return{G,L,B:2.75,Dk:.65,H:[],th:1,A:0,pow:0,top:2,pts:[[0,1.98,-2.9,.07,WHITE,.8]]};}
 // two slim hulls, a broad deck with a glazed saloon, one mast
 function cat(){const G=new Geo(),L=15,y=1.3;for(const e of sides){const h=new Geo();hull(h,L,2.1,1.3,34,{sail:1,rise:.12,tr:0,rk:.02});for(let i=0;i<h.v.length;i+=9)h.v[i]+=e*2.6;for(const q of h.v)G.v.push(q);}
  G.box(0,1.05,-1.3,5.4,.26,9.0,2);G.prism(outline(-3.4,2.2,2.3,5),y,y+1.55,3,null,1.3);G.prism(outline(-6.3,1.5,2.6,5),y+1.55,y+1.72,0,0,.8);for(const e of sides)G.bar([e*2.45,y,-6.1],[e*2.45,y+1.55,-6.1],.09,0);
  G.box(0,y,-5.6,4.4,.42,.75,6);G.box(-1.4,y,-4.5,1.5,.42,1.4,6);G.box(-1.2,y+.62,-4.6,1.2,.05,.9,15);for(const e of sides){G.box(e*1.25,1.31,3.1,1.7,.14,1.6,6);G.box(e*2.6,.35,-7.2,1.3,.12,1.2,2);}G.quad([-1.8,1.24,3.4],[1.8,1.24,3.4],[1.8,1.24,6.4],[-1.8,1.24,6.4],17);G.bar([-2.6,1.35,6.3],[2.6,1.35,6.3],.14,0);
  const top=rig(G,.7,y+1.5,16.5,6.4,5.8,null,null);rod(G,[0,1.7,6.3],[0,top-1,.95],.085,.04,6,13);for(const e of sides)G.bar([e*3.4,1.3,-.8],[0,top,.7],.035,4);rail(G,[[-2.7,y,-6.0],[2.7,y,-6.0]],.7,1.3,.035);
  return{G,L,B:7.3,Dk:1.3,H:[[-3.4,2.2,2.3,y]],th:1.55,A:2.9,pow:.9,top,pts:[[0,top+.1,.7,.1,WHITE,1.0],[-1.8,2.7,-5.4,.08,WARM,1.0],[1.8,2.7,-5.4,.08,WARM,1.0],[-2.6,.3,-L/2-.4,.13,AQUA,1.0],[2.6,.3,-L/2-.4,.13,AQUA,1.0]]};}
 // a low fast cruiser: one long raked roof of dark glass, sun pads fore and aft
 function sport(){const G=new Geo(),L=23,B=5.6,Dk=1.7,S=hull(G,L,B,Dk,26,{rk:.10,rise:.22}),y=Dk-.12;G.prism(outline(-4.5,5.0,1.95),y,y+1.28,3,null,3.4);G.prism(outline(-6.6,1.2,2.08),y+1.28,y+1.44,0,0,1.6);for(const e of sides){G.quad([e*2.0,y+1.3,-6.5],[e*2.0,y+1.3,-4.0],[e*2.1,y,-3.6],[e*2.1,y,-5.2],0);}
  const f=Dk*1.10-.12;G.box(0,f,6.6,2.3,.22,2.8,6);if(!plain)G.box(0,f+.22,5.6,2.3,.2,.25,9);G.box(0,y,-9.0,3.6,.42,2.0,6);G.box(0,y+.42,-7.95,3.6,.38,.2,6);G.box(0,y+.6,-6.4,1.2,.05,1.0,15);G.box(0,.28,-L/2-.7,4.2,.2,1.5,2);rod(G,[0,y+1.44,-4.6],[0,y+2.9,-5.1],.06,.04,6,0);G.dome(.6,y+1.44,-4.8,.3,.34,0,8);
  for(const e of sides){rail(G,S.filter((_,i)=>i>=11&&(i%2===1||i===N)).map(q=>[e*q.w*.96,q.h-.04,q.z]),.5,1.9,.03);if(!plain)for(const s of[.22,.5])G.cyl(e*(deckW(s,B,0)+.16),.35,(s-.5)*L,.17,.17,.85,7,7);}
  return{G,L,B,Dk,H:[[-4.5,5.0,1.95,y]],th:1.3,A:2.2,pow:.9,top:Dk+3,pts:[[0,y+3.0,-5.1,.09,WHITE,1.0],[-2.0,y+1.2,-6.2,.07,WARM,.9],[2.0,y+1.2,-6.2,.07,WARM,.9],[-1.5,.3,-L/2-1.3,.16,AQUA,1.1],[1.5,.3,-L/2-1.3,.16,AQUA,1.1]]};}
 // the cruise ship on the roads: rows of cabins with balconies, boats in their davits, a funnel, pools under the sky
 function cruise(){const G=new Geo(),L=230,B=32,Dk=12;hull(G,L,B,Dk,35,{rise:.16,rk:.07,bw:.3});let y=11.9,za=-L*.44,zf=L*.30,w=B*.47;
  for(let i=0;i<7;i++){G.prism(outline(za,zf,w,9),y,y+3,37+i*.05,null,2.5);if(i===4)for(const e of sides){G.box(0,y+.1,zf-13,B*1.06,2.7,5.5,30);G.box(e*B*.5,y+2.8,zf-13,3.2,.25,6.2,29);}G.prism(outline(za-2,zf-2,w*1.04,9),y+3,y+3.25,29,i===6?2:29);y+=3.25;za+=i<4?2:9;zf-=i<4?5:11;w*=.975;}
  for(const e of sides)for(let i=0;i<9;i++){const z=-62+i*12.5,x=e*(B*.47+1.5);G.prism(outline(z-4.6,z+4.6,1.5,4).map(([a,b])=>[a+x,b]),14.2,16.4,36,0,.8);for(const t of[-3.6,3.6])G.bar([e*B*.47,18.2,z+t],[x+e*.4,17.6,z+t],.3,0);}
  // the funnel leans aft, with a dark cap; before it a glazed hall, behind the bridge a mast with two spheres
  G.prism(outline(-31,-13,4.6,6),y,y+4,29);G.prism(outline(-30,-15,3.6,6),y+4,y+12.5,38,null,4.5);G.prism(outline(-31,-17.5,3.8,6),y+12.5,y+14,7,7);for(const e of sides)G.box(e*1.6,y+14,-25,.9,1.8,1.4,7);G.prism(outline(8,24,7.5,6),y,y+3.4,37.4,29,1.5);G.dome(-4,y,38,3,3.4,29,10);rod(G,[0,y+3.3,19],[0,y+16,17.6],.6,.25,8,0);G.box(0,y+9.5,18.2,6.5,.35,.5,0);G.dome(0,y+3.4,12,2.6,3.2,29,12);G.box(0,y-.05,-58,12,.3,20,5);G.box(0,y-.05,4,9,.3,16,5);for(let k=0;k<12;k++)for(const e of sides)G.box(e*(9.5-(k%3)*.4),y,-66+k*2.4+(k>5?48:0),.8,.35,1.8,6);
  const pts=[[0,y+16.4,17.6,.7,WHITE,1.5],[0,y+17.6,-25,.35,RED,.8]];
  // a string of lamps over the whole ship, from the bow over mast and funnel to the stern, as they carry it at anchor
  for(const[a,b,n]of[[[0,16,111],[0,y+15.6,17.6],24],[[0,y+15.6,17.6],[0,y+15.2,-25],11],[[0,y+15.2,-25],[0,15,-111],22]])for(let i=1;i<n;i++){const t=i/n;pts.push([0,mix(a[1],b[1],t)-4*t*(1-t)*n*.14,mix(a[2],b[2],t),.26,WARM,1.5]);}for(let i=0;i<17;i++){const s=.05+i/17*.9;for(const e of sides)pts.push([e*deckW(s,B,0)*1.02,Dk*(1+.16*s**2.6)+.6,(s-.5)*L,.20,WARM,.9]);}
  return{G,L,B,Dk,H:[],th:3,A:0,pow:0,top:y+17,pts};}
 return{m18:motor(18,1),m32:motor(30,2),m32n:motor(35,2,{za:-.24,zf:.25,sa:.085,sf:.10}),m27:motor(26,1,{za:-.23,zf:.23,w:.40}),m42:motor(42,2,{za:-.12,zf:.27,sa:.03,sf:.055,work:1}),m55:motor(52,3),m85:motor(84,3),m65:motor(66,3),s16:sail(17,18.5,{two:1,top:1}),s12:sail(12.5,15),fish:fish(),ship:cruise(),scat:cat(),launch:launch(),sk:ketch(),sport:sport(),cov:covered(),rib:rib()};};
// what a design hands to the shader
CITY.aboard=(L,r)=>r>(L<20?.52:L<40?.40:.16);
CITY.fleetU=d=>{const h=new Float32Array(20);d.H.forEach((q,i)=>h.set(q,i*4));return{uH:h,uBt:[d.L,d.B,d.Dk,d.A],uBl:[d.th,d.H.length,d.pow],uFl:0};};
CITY.fleetFS=CITYFS+`in vec3 vP,vN,vL;in vec2 vU;flat in float vM;flat in vec4 vS;in vec4 vA,vB;uniform vec4 uH[5],uBt;uniform vec3 uBl;uniform float uFl,uNl;
float aa(float x,float a,float b){float w=fwidth(x)+1e-4;return smoothstep(a-w,a+w,x)-smoothstep(b-w,b+w,x);}
// metres outside (above 0) or inside the walls of a deck house
float outd(vec2 p,vec3 h){float zb=h.y-(h.y-h.x)*.34;vec2 q=vec2(abs(p.x),p.y);if(q.y<h.x)return length(vec2(max(q.x-h.z,0.),h.x-q.y));if(q.y<zb)return q.x-h.z;vec2 k=vec2(q.x,q.y-zb);float r=length(k/vec2(h.z,h.y-zb));return(r-1.)*length(k)/max(r,.01);}
// light that reaches a place on board from the windows of the deck house beside it and from the small lamps in the overhang above
float board(vec3 p,vec3 n,float px){float s=0.;int N_=int(uBl.y);for(int i=0;i<5;i++){if(i>=N_)break;vec4 h=uH[i];float y=p.y-h.w;if(y<-.35||y>uBl.x+.08)continue;float w=abs(h.z),d=outd(p.xz,vec3(h.xy,w));
  if(h.z>0.)s+=.42*exp(-max(d,0.)/1.2)*(.4+.6*max(n.y,0.));
  float in_=smoothstep(w*1.12+.2,w*1.12-.4,abs(p.x))*smoothstep(h.x-uBt.w-.5,h.x-uBt.w+.7,p.z)*smoothstep(h.y,h.y-2.5,p.z);
  float fine=1.-smoothstep(.12,.45,px),a=y/uBl.x;vec2 g=fract(p.xz/1.45)-.5;float pool=n.y>.5?mix(.95,.42+1.75*exp(-dot(g,g)*10.),fine*(1.-.5*a)):n.y<-.5?.42:.34+.75*a*a;s+=in_*pool*1.05;}
 return s*uBl.z;}
// a lit room behind the glass: from p on the window along d to floor, ceiling, bulkhead or the far side, with sofas and a table on the way
vec3 room(vec3 p,vec3 d,vec4 h,float sd,out float on){float y0=h.w+.03,y1=h.w+uBl.x-.2,W=h.z-.12,len=max(h.y-h.x,2.5),nR=max(floor(len/6.4+.5),1.),rl=len/nR,ci=clamp(floor((p.z-h.x)/rl),0.,nR-1.),za=h.x+ci*rl;
 float r=h12(ivec2(int(ci)+int(sd*91.),int(h.w*7.)+int(sd*53.))),r2=fract(r*17.3);on=smoothstep(.86,.80,r);
 vec3 e=vec3(abs(d.x)<1e-3?1e-3:d.x,abs(d.y)<1e-3?1e-3:d.y,abs(d.z)<1e-3?1e-3:d.z);float tx=max(((e.x>0.?W:-W)-p.x)/e.x,0.),ty=max(((e.y>0.?y1:y0)-p.y)/e.y,0.),tz=max(((e.z>0.?za+rl:za)-p.z)/e.z,0.),t=min(tx,min(ty,tz));vec3 q=p+e*t,c;
 vec2 g=fract(q.xz/1.6)-.5;float sp=exp(-dot(g,g)*9.);
 if(t==ty)c=e.y>0.?vec3(.62,.58,.50)*.75+vec3(1.5)*smoothstep(.10,.05,length(g)):mix(D(176.,138.,100.),D(222.,212.,196.),step(.32,r2)*step(abs(q.x),W*.72))*(.42+.95*sp);
 else if(t==tz){float art=step(abs(q.x+W*.25),.75)*step(.85,q.y-y0)*step(q.y-y0,1.65);c=mix(D(126.,84.,54.)*(.55+.6*smoothstep(0.,2.,q.y-y0)),r2<.5?mix(D(30.,70.,120.),D(230.,190.,120.),step(.5,fract(q.x*1.3+q.y))):D(196.,90.,60.),art);}
 else c=(q.y-y0>.6&&q.y-y0<1.9)?D(20.,26.,40.):D(214.,204.,188.)*.6;
 if(e.y<0.){float tf=(y0+.46-p.y)/e.y;if(tf>0.&&tf<t){vec2 f=(p+e*tf).xz;float zf=f.y-za,so=step(W*.42,abs(f.x))*step(abs(f.x),W*.86)*step(.7,zf)*step(zf,rl-1.6),ta=step(abs(f.x),W*.22)*step(1.5,zf)*step(zf,rl-2.4);if(so>0.)c=(r2<.4?D(224.,216.,202.):r2<.7?D(96.,112.,136.):D(186.,140.,104.))*(.65+.5*sp);else if(ta>0.)c=D(96.,62.,40.)*.9+vec3(.5,.42,.3)*smoothstep(.16,.06,length(vec2(f.x,fract(zf*.7)-.5)));}
  else if(t==ty){float zf=q.z-za;c*=mix(1.,.45,step(W*.30,abs(q.x))*step(.5,zf)*step(zf,rl-1.4));}}
 return c*vec3(1.,.72,.44)*(1.15+.5*r2);}
// the lit town in the west as polished surfaces show it
vec3 town(vec3 r){float w=smoothstep(.15,-.7,r.x),e=exp(-abs(r.y-.05)*6.);float a=atan(r.z,-r.x);return vec3(1.,.66,.36)*w*e*(.10+.75*smoothstep(.42,.80,n2(vec2(a*17.,r.y*26.+3.))));}
void main(){if(vP.y<uClip)discard;vec3 v=vP-uEye;float l=length(v);v/=l;vec3 n=normalize(vN);if(dot(n,v)>0.)n=-n;int m=int(vM+.5);float px=uPx*l,c_=vS.z,s_=vS.w;
 vec3 nl=vec3(c_*n.x-s_*n.z,n.y,s_*n.x+c_*n.z),vl=vec3(c_*v.x-s_*v.z,v.y,s_*v.x+c_*v.z);float hp=fract(vS.x*13.7+vS.y*5.3),hc=fract(vS.x*31.1+vS.y*17.9),home=vS.y>(uBt.x<20.?.52:uBt.x<40.?.40:.16)?.72+.4*hc:0.;
 vec3 al=D(214.,215.,216.),em=vec3(0.);float gloss=0.,lit=board(vL,nl,px)*home;
 vec3 canvas=hc<.34?D(28.,44.,86.):hc<.56?D(206.,196.,176.):hc<.74?D(96.,104.,116.):hc<.88?D(38.,82.,92.):D(120.,40.,44.);
 if(m==0){gloss=.45;
  // a roof seen from above: joints of its shell, the grey film of salt, on some boats a field of solar panels as large as the house below it allows
  if(nl.y>.9&&uBl.y>.5&&vL.y>uBt.z+1.){vec4 h=uH[0];for(int i=1;i<5;i++)if(i<int(uBl.y)&&uH[i].z>0.)h=uH[i];float len=h.y-h.x,w=abs(h.z),zc=(vL.z-(h.x+h.y)*.5)/len,fine=1.-smoothstep(.05,.22,px);
   al*=.80+.20*n2(vL.xz*vec2(1.3,.5)+hp*40.);al*=1.-.42*fine*(1.-aa(fract(vL.z/1.45+hp),.014,.986)*aa(fract(vL.x/(w*.66)+.5),.012,.988));
   float so=step(fract(hp*7.3+hc*3.1),.46)*aa(vL.x/w,-.62,.62)*aa(zc,-.40,.10);if(so>0.){vec2 g=vec2(vL.x/w*.5*3./.62+.5,(zc+.40)/.50*max(2.,floor(len*.5/1.1))),q=fract(g);float fr=aa(q.x,.05,.95)*aa(q.y,.04,.96),ce=mix(.88,aa(fract(q.x*6.),.06,.94)*aa(fract(q.y*4.),.06,.94),fine);al=mix(al,mix(D(150.,156.,166.),D(17.,26.,52.)*(.7+.3*ce),mix(.86,fr,1.-smoothstep(.10,.40,px))),so);gloss=mix(gloss,.85,so);}}
  // the wings aft of each deck house: on two boats of three a pane of dark glass in them, behind it a glimpse of the lit deck
  if(uBt.x>40.&&abs(nl.x)>.9&&uBl.y>.5&&fract(hp*5.3+hc*2.7)<.66){vec4 h=uH[0];for(int i=1;i<5;i++)if(i<int(uBl.y)&&uH[i].z>0.&&vL.y>uH[i].w-.05)h=uH[i];float t=(vL.y-h.w)/uBl.x,zb=h.x-uBt.w*mix(.18,.96,t),u=(vL.z-zb)/(h.x+uBt.x*.024-zb);
   if(t>0.&&t<1.&&u>0.&&u<1.){float g=aa(u,.17,.88)*aa(t,.22,.82);al=mix(al,D(12.,17.,27.),g);em+=vec3(1.,.70,.40)*g*min(home,1.)*(.05+.16*smoothstep(.3,.8,t)*(.6+.4*sin(vL.z*2.1+hp*30.)));gloss=mix(gloss,1.15,g);}}}
 else if(m==26||m==1||m==34){bool y_=m==26;float Dk=uBt.z,far=smoothstep(.16,.5,px);
  al=m==34?D(222.,222.,220.):y_?(hp<.60?al:hp<.72?D(30.,46.,88.):hp<.82?D(122.,130.,144.):hp<.90?D(222.,208.,180.):hp<.95?D(24.,28.,38.):D(26.,66.,62.)):(hp<.46?al:hp<.64?D(24.,38.,78.):hp<.74?D(122.,30.,34.):hp<.84?D(30.,74.,84.):hp<.93?D(224.,210.,178.):D(34.,36.,42.));
  float y=vU.y,wh=dot(al,vec3(.333));al=mix(al,wh>.3?D(26.,40.,78.):D(214.,214.,210.),aa(y,.20,.32));al=mix(al,D(92.,34.,34.),smoothstep(.16,.10,y));   // boot top and antifouling
  al*=1.-.30*aa(y/Dk,.80,.83)*step(.1,wh)*(y_?1.:0.);
  if(y_){float c=vU.x/(uBt.x>40.?2.5:1.7),b=aa(y/Dk,.40,.60)*step(abs(vU.x+uBt.x*.05),uBt.x*.33)*step(abs(nl.z),.6),g=b*mix(aa(fract(c),.16,.84),.62,far),r=h12(ivec2(int(floor(c)),int(vS.x*63.)));al=mix(al,D(12.,17.,28.),g);em=vec3(1.,.66,.34)*g*mix(step(r,.40)*(.45+.9*fract(r*31.))*(.7+.5*fract(y/Dk*5.)),.30,far)*min(home,1.);}
  gloss=.8;}
 else if(m==2){float w=vL.x*8.,far=smoothstep(.25,.9,fwidth(w)+fwidth(vL.z)*.2),g=fract(w);al=D(196.,158.,116.)*mix(mix(.52,1.05,smoothstep(.03,.14,g)*smoothstep(1.,.95,g)),.97,far)*(.86+.28*mix(h12(ivec2(int(floor(w)),int(floor(vL.z*.4+h12(ivec2(int(floor(w)),7))*3.)))),.5,far));gloss=.10;}
 else if(m==3||m==33){float th=uBl.x,far=smoothstep(.22,.6,px),pane=th>1.6?1.9:1.45,c=vU.x/pane+vS.x*3.,pn=m==33?1.:aa(vU.y,th*.21,th*.80)*mix(aa(fract(c),.035,.965),.93,far);vec4 h=uH[0];int k=0,N_=int(uBl.y);for(int i=0;i<5;i++){if(i<N_&&uH[i].z>0.&&vL.y>uH[i].w-.05){h=uH[i];k=i;}}
  bool last=k+1>=N_||uH[min(k+1,4)].z<0.;
  if(m==3&&pn>.0){float on;vec3 q=vL-vec3(0.,0.,0.);vec3 rm=far<1.?room(q,vl,h,vS.x,on):vec3(0.);if(far>=1.)on=.82;
   float bl=h12(ivec2(int(floor(c)),k+int(vS.y*77.)));if(bl<.16){float pl=mix(.5,sin(vU.x*46.)*.5+.5,1.-smoothstep(.02,.08,px));rm=vec3(.80,.52,.29)*(.62+.35*pl)*(.8+.3*smoothstep(0.,th,vU.y));}   // a drawn curtain here and there
   rm=mix(rm*on,vec3(.52,.33,.18)*.84,far);float fr=smoothstep(.25,.65,nl.z)*(last?1.:.35);rm=mix(rm,vec3(.020,.030,.040)+vec3(.05,.22,.20)*aa(vU.y,th*.21,th*.30)*.5,fr);   // the bridge is kept dark, with the glow of its instruments
   em=rm*pn*.92*min(home,1.);}
  al=mix(al,D(10.,14.,22.),pn);gloss=mix(.4,1.15,pn);if(m==33){em=vec3(.05,.045,.04);al=D(60.,70.,80.);}}
 else if(m==31){float far=smoothstep(.06,.2,px),g=aa(vU.y,.20,.40)*mix(aa(fract(vU.x/1.3+.2),.22,.88),.66,far)*step(abs(nl.y),.5);al=mix(al,D(14.,20.,32.),g);em=vec3(1.,.66,.34)*g*.95*min(home,1.);gloss=.4;}
 else if(m==32){float g=aa(vU.y,.95,1.5)*aa(fract(vU.x/.85+.08),.14,.9);al=mix(D(206.,214.,212.),D(14.,20.,30.),g);em=vec3(1.,.68,.36)*g*.9;}
 else if(m==4){al=D(150.,156.,168.);gloss=1.;}
 else if(m==5){float t=n2(vP.xz*1.6+vec2(uT*.5,-uT*.35))*.6+n2(vP.xz*3.7-uT*.6)*.4;al=nl.y>.5?D(20.,90.,120.):al;em=nl.y>.5?D(60.,196.,214.)*(.30+.55*smoothstep(.35,.7,t))*(.15+.85*min(home,1.)):vec3(0.);gloss=.5;}
 else if(m==6){al=D(222.,212.,194.);}
 else if(m==7){al=D(28.,30.,36.);gloss=.25;}
 else if(m==8){al=canvas*(.86+.28*n2(vL.xz*vec2(3.,1.1)+vL.y*2.));}
 else if(m==9){al=hc<.4?D(34.,62.,110.):hc<.7?D(204.,118.,72.):D(64.,132.,136.);}
 else if(m==13){float s=fract(vU.x+vU.y*.42),far=smoothstep(.05,.2,px);al=mix(D(216.,210.,198.),canvas,mix(aa(s,.0,.42),.42,far));}
 else if(m==15){float g=n2(vL.zx*vec2(1.1,17.));al=D(132.,78.,44.)*(.7+.55*g);gloss=.65;}
 else if(m==16){al=D(80.,70.,60.);em=vec3(1.,.72,.42)*4.;}
 else if(m==17){al=D(132.,134.,138.);}
 else if(m==18){al=hc<.6?D(120.,126.,136.):hc<.8?D(56.,60.,68.):D(206.,204.,196.);al*=mix(1.,.55,aa(fract(vU.y*.9),.47,.53));gloss=.25;}
 else if(m==19){float c=floor(vU.x/2.6),r=h12(ivec2(int(c),int(vL.y/3.25))),far=smoothstep(.35,.95,px),g=aa(vU.y,.35,2.45)*mix(aa(fract(vU.x/2.6),.10,.90),.80,far);al=mix(al,D(20.,28.,44.),g);em=vec3(1.,.70,.38)*(g*mix(step(r,.60)*(.35+.85*fract(r*11.)),.46,far)+.10*aa(vU.y,2.5,3.));gloss=.3;}
 else if(m==27){al=D(120.,110.,100.);em=vec3(1.,.70,.38)*2.4*mix(.3,1.,min(1.,.08/px))*min(home,1.);}
 else if(m==28){vec2 g=fract(vL.xz/1.45)-.5;al=D(226.,218.,204.);em=min(home,1.)*vec3(1.,.74,.44)*(.34+2.2*smoothstep(.12,.05,length(g))*(1.-smoothstep(.06,.2,px)));}
 else if(m==35){   // the hull of the cruise ship: dark blue, a red foot at the waterline, two rows of round ports and one of larger windows, each its own lamp or dark; a pale strake along the top
  float wx=max(fwidth(vU.x),.03),wy=max(fwidth(vU.y),.03),top_=uBt.z*(1.+.16*pow(clamp(vU.x/uBt.x+.5,0.,1.),2.6)),d_=top_-vU.y;al=mix(D(26.,38.,70.),D(20.,28.,52.),n2(vU*vec2(.03,.4)));
  al=mix(al,D(222.,222.,220.),clamp((1.5-d_)/wy+.5,0.,1.));al=mix(al,D(126.,38.,34.),clamp((1.3-vU.y)/wy+.5,0.,1.));al=mix(al,D(214.,214.,212.),clamp((.16-abs(vU.y-1.45))/wy+.5,0.,1.));al*=.90+.14*n2(vec2(vU.x*.35,vU.y*.05));
  float row=vU.y<5.4?0.:vU.y<7.9?1.:2.,yc=row<.5?4.1:row<1.5?6.6:9.2,P=row>1.5?5.2:3.9,hw=row>1.5?1.25:.55,hh=row>1.5?.62:.55,c=vU.x/P+row*.5,id=floor(c),far=smoothstep(1.1,2.6,wx);
  float gx=clamp((hw-abs(fract(c)-.5)*P)/wx+.5,0.,1.)*min(1.,2.*hw/wx),gy=clamp((hh-abs(vU.y-yc))/wy+.5,0.,1.)*min(1.,2.*hh/wy),in_=step(abs(vU.x),uBt.x*(row>1.5?.36:.41))*step(abs(nl.y),.7);float r=h12(ivec2(int(id)+400,int(row)*7+(nl.x>0.?3:51))),r2=fract(r*23.7);
  em=mix(vec3(1.,.62,.30),vec3(1.,.80,.56),r2)*gy*in_*mix(gx*step(r,row>1.5?.62:.50)*(.8+1.5*r2),2.*hw/P*.85,far);al=mix(al,D(12.,16.,26.),gx*gy*in_*(1.-far));em+=al*vec3(1.,.70,.42)*.34*exp(-max(d_-.6,0.)*.42);if(uNl>.5){em*=1.35*uNl;em+=al*vec3(1.,.70,.42)*.45*exp(-max(d_-.4,0.)*.30);}gloss=.55;}
 else if(m==37){   // its cabins: one balcony beside the other between white walls, a door of glass behind, lit or dark, the parapet of smoked glass
  float wx=max(fwidth(vU.x),.03),wy=max(fwidth(vU.y),.03),deck=floor(fract(vM+.5)*20.+.01),P=3.5,c=vU.x/P+deck*.37,id=floor(c),far=smoothstep(1.2,2.8,wx),sd_=nl.x>0.?0.:900.;
  float r=h12(ivec2(int(id)+int(sd_)+2000,int(deck)*13+5)),r2=fract(r*19.3),r3=fract(r*77.1),gx=clamp((1.42-abs(fract(c)-.5)*P)/wx+.5,0.,1.),gy=clamp((1.15-abs(vU.y-1.45))/wy+.5,0.,1.),pr=clamp((.42-abs(vU.y-.72))/wy+.5,0.,1.);
  float g=gx*gy,on=step(r,.46);vec3 lc=mix(vec3(1.,.58,.27),vec3(1.,.78,.52),r2);al=mix(D(206.,208.,212.)*.75,D(18.,24.,36.),mix(g,.72*gy,far));
  em=lc*mix(g*on*(.22+1.25*r3*r3)*(1.-.45*pr),gy*.72*.21,far);em+=vec3(1.,.72,.44)*.030*(1.-g)*step(.5,vU.y);
  if(uNl>.5){   // the one flight: two cabins of three are lit. Where they grow finer than the pixels, cells of twice, four times the width take their place (two sizes mixed), so the rows of light live on and nothing blinks; under each deck its lamps
   float lv=max(log2(wx/.85),0.),k0=floor(lv),t_=smoothstep(0.,1.,lv-k0),wn=0.;vec3 e_=vec3(0.);for(int k=0;k<2;k++){float z=exp2(k0+float(k)),Q=3.5*z,cc=vU.x/Q+deck*.37,q=k==0?1.-t_:t_,a=h12(ivec2(int(floor(cc))+int(sd_)+2000+int(z)*577,int(deck)*13+5)),b_=fract(a*19.3),d_=fract(a*77.1),x_=clamp((.405*Q-abs(fract(cc)-.5)*Q)/wx+.5,0.,1.)*min(1.,.81*Q/wx),o_=k0+float(k)<.5?step(a,.66):smoothstep(.80,.55,a)*.93;
     e_+=q*x_*o_*mix(vec3(1.,.55,.22),vec3(1.,.74,.44),b_)*(.24+.95*d_*d_);wn+=q*x_;}
   float row=clamp((1.15-abs(vU.y-1.45))/wy+.5,0.,1.)*min(1.,2.3/wy);em=e_*row*(1.-.35*pr*(1.-far))+vec3(1.,.68,.36)*.30*clamp((.20-abs(vU.y-2.78))/wy+.5,0.,1.)*min(1.,.4/wy)+vec3(1.,.70,.40)*.030;em*=uNl;}
  al=mix(al,D(44.,60.,80.),pr*gx*.45*(1.-far));gloss=.18;}
 else if(m==38){al=D(196.,198.,196.);{float k_=max(fwidth(vU.y),.05),b_=min(abs(vU.y-3.9),abs(vU.y-5.7));al=mix(al,D(40.,104.,86.),clamp((.55-b_)/k_+.5,0.,1.));}em=al*vec3(1.,.74,.48)*(.55*exp(-max(vU.y,0.)*.22)+.10)*(1.+uNl*.9);gloss=.3;}
 else if(m==29){al=D(196.,200.,206.);em=n.y>.5?al*vec3(1.,.68,.38)*(.10+.26*uNl):al*vec3(1.,.70,.42)*(.05+.16*uNl);}
 else if(m==30){float wx=max(fwidth(vU.x),.03),g=clamp((.62-abs(vU.y-1.65))/max(fwidth(vU.y),.03)+.5,0.,1.)*mix(clamp((.95-abs(fract(vU.x/2.1)-.5)*2.1)/wx+.5,0.,1.),.9,smoothstep(.6,1.8,wx))*step(abs(n.y),.5);al=mix(D(214.,216.,218.),D(12.,18.,28.),g);em=vec3(.05,.12,.12)*g*.5;gloss=.4;}   // the bridge, dark behind its slanting panes
 else if(m==36){al=vL.y<15.4?D(224.,112.,40.):al;em=al*vec3(1.,.72,.44)*.20*uNl;}
 // the open decks of the cruise ship: planks of teak, pools of light under their lamps, which melt into an even warmth far off
 if(uBt.x>100.&&n.y>.7&&vL.y>10.&&vL.y<36.&&m!=5&&m!=6){vec2 g=(fract(vL.xz/vec2(4.6,7.)+.5)-.5)*vec2(4.6,7.);float k_=mix(exp(-dot(g,g)*.35),.28,smoothstep(.12,.55,px));al=D(172.,130.,88.)*(.84+.32*mix(n2(vL.xz*vec2(3.,.12)),.5,smoothstep(.15,.5,px)));em=al*vec3(1.,.77,.52)*(.36+2.5*k_)*(.72+.56*n2(vL.xz*vec2(.16,.055)+vL.y))*(vL.z>uBt.x*.32?.55:1.);gloss=0.;}
 if(m==4){float k=min(1.,.05/px);gloss*=k*k;al=mix(D(70.,78.,100.),al,k);}
 // blue hour: soft light of the sky, a breath from the moon, the lit town to the west and the lamps of the quays, the lamps on board
 float up=n.y*.5+.5;vec3 L_=mix(vec3(.030,.034,.050),vec3(.056,.078,.150),up)+vec3(.090,.100,.140)*max(0.,dot(n,normalize(vec3(.60,.36,-.70))));
 L_+=vec3(1.,.66,.37)*((.42*exp(-max(vP.x-46.,0.)/95.)+.07)*max(0.,.25-.80*n.x+.05*n.y)+.30*exp(-max(691.-vP.z,0.)/15.)*max(0.,.3+.7*n.z)+.26*exp(-max(vP.z-252.,0.)/15.)*max(0.,.3-.7*n.z))*step(vP.x,470.)*exp(-max(vP.y-6.,0.)*.035);
 L_+=vec3(1.,.64,.34)*.34*exp(-max(vL.z+uBt.x*.5,0.)/3.2)*exp(-max(vL.y-1.,0.)*.35)*(.45-.55*nl.z);   // lamps of the jetty at the stern
 // beside the race track (uFl 1): the white flood lights stand behind the sterns
 if(uFl>0.)L_=L_*mix(vec3(1.),vec3(.62,.74,.92),uFl)+uFl*vec3(.70,.85,1.08)*(.05+.20*max(0.,n.y)+.34*max(0.,-nl.z)+.07*abs(nl.x))*exp(-max(vL.z+uBt.x*.5,0.)/(uBt.x*.55));
 L_+=vec3(1.,.70,.41)*lit;
 vec3 c=al*L_+em;c+=al*vec3(.02,.42,.52)*exp(-max(vP.y,0.)*1.1)*exp(-max(vL.z+uBt.x*.5,0.)/2.6)*min(home,1.)*.6;   // its own lights under water shine back on the stern
 if(gloss>0.){vec3 r=reflect(v,n);float f=.045+.955*pow(clamp(1.+dot(v,n),0.,1.),5.);vec3 sk=(r.y>0.?skyR(r):mix(D(24.,34.,62.),D(8.,16.,30.),smoothstep(0.,-.5,r.y)))+town(r);c=mix(c,sk,min(f*gloss,1.))+vec3(1.,.95,.85)*pow(max(0.,dot(r,normalize(vec3(.60,.215,-.77)))),160.)*gloss*1.2;}
 // seen from far away a roof, a window and the dark between them are single points that come and go: they draw together to the mean tone of the boat, some lit, some asleep
 {float k=smoothstep(.22,1.15,px*22./uBt.x)*.62;if(k>0.&&uBt.x<100.)c=mix(c,mix(vec3(.050,.055,.085),vec3(.185,.130,.082),min(home,1.)*.75+.10)*(.65+.70*hp)*mix(.42,1.45,max(n.y,0.)),k);}
 o=vec4(cair(c,vP),1.);vel=velo(vA,vB);}`;
