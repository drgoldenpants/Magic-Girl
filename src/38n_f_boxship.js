// ---------- the container ship of the one flight: 400 m long, 61 m wide, near four thousand boxes on deck, nobody on board ----------
// Parts: 38n_c_ship_kit.js. x forward, y up from the water, z to starboard, 1 unit = 2 m. She comes from its port side and crosses it before the bridge.
// Parts that several ships share
const SHIPPART={
 // rust-stained anchor in its pocket on both sides of the bow; f: form of the hull
 anchor(G,F,f,x,y,k=1,c=[46,42,40]){for(const g of[1,-1]){const q=g*(SHIPKIT.side(f,x,y)+.05),o=(dx,dy,d)=>[x+dx*k,y+dy*k,q+g*d*k];G.quad(o(-1.1,-1.2,.02),o(1.1,-1.2,-.14),o(1.1,1.2,.02),o(-1.1,1.2,.18),0,[30,32,36]);F.bar(o(0,1.0,.24),o(0,-.7,.18),.24*k,.22*k,0,c);F.bar(o(-.82,-.2,.32),o(0,-.85,.2),.28*k,.30*k,0,c);F.bar(o(.82,-.2,.14),o(0,-.85,.2),.28*k,.30*k,0,c);F.bar(o(-.55,-.85,.22),o(.55,-.85,.1),.34*k,.34*k,0,c);}},
 radar(M_,F,x,y,z,l,w,c=[232,232,228]){F.cyl(x,z,y,y+.42,.24,.18,0,[200,204,204],{seg:10});const b=[[-.12,-l],[.12,-l],[.12,l],[-.12,l]],u=Array(4).fill([x,z]);for(let i=0;i<4;i++){const p=b[i],q=b[(i+1)%4];M_.quad([x+p[0],y+.46,z+p[1]],[x+q[0],y+.46,z+q[1]],[x+q[0],y+.74,z+q[1]],[x+p[0],y+.74,z+p[1]],16,c,u,[w,0]);}M_.quad(...b.map(p=>[x+p[0],y+.74,z+p[1]]),16,c,u,[w,0]);},
 flag(M_,p,l,h,cs,ph,w=1){const n=12;cs.forEach((c,k)=>{const y=p[1]-h*(k+1)/cs.length,e=h/cs.length;for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n;M_.quad([p[0]-l*a,y,p[2]],[p[0]-l*b,y,p[2]],[p[0]-l*b,y+e,p[2]],[p[0]-l*a,y+e,p[2]],13,c,[[a,ph],[b,ph],[b,ph],[a,ph]],[0,w]);}});},
 // closed boat in its davits, g: side of the ship
 boat(G,F,x,y,z,g,k=1,c=[206,84,30]){G.ball(x,y,z,2.1*k,.72*k,.80*k,14,c,-1,.05,18,6);G.ball(x,y+.02,z,2.0*k,.78*k,.74*k,14,c,0,1,18,6);G.ball(x,y+.03,z,2.18*k,.07,.86*k,0,[40,42,46],-1,1,18,4);G.ball(x-1.1*k,y+.62*k,z,.42*k,.34*k,.36*k,4,[60,70,76],-.3,1,10,4,[.5,.4]);
  for(const s of[-1.35*k,1.35*k]){F.bar([x+s,y-1.0,z-g*1.3],[x+s,y+1.5,z-g*.2],.16,.20,0,[214,216,212]);F.bar([x+s,y+1.5,z-g*.25],[x+s,y+1.45,z+g*.1],.14,.14,0,[214,216,212]);F.line([[x+s,y+.5*k,z],[x+s,y+1.45,z]],.02,[70,72,74]);}},
 // windlass with its drum, bollards in pairs
 winch(F,x,y,z,c=[74,104,98]){F.tube([[x,y+.62,z-1.0],[x,y+.62,z+1.0]],.46,14,c,12);F.box(x-.7,x+.7,y,y+.34,z-1.35,z+1.35,0,c);for(const s of[-1.1,1.1])F.box(x-.5,x+.5,y+.2,y+1.15,z+s-.09,z+s+.09,0,c);},
 bitts(F,x,y,z){for(const s of[-.36,.36])F.cyl(x+s,z,y,y+.58,.19,.23,0,[38,40,44],{seg:10,cap:[60,62,64]});},
 // small crane in its rest: post, cabin, boom that lies on a fork, rope and block
 crane(G,F,x,y,z,h,l,c=[206,164,60]){G.cyl(x,z,y,y+h,.52,.44,14,c,{seg:14});G.box(x-.75,x+.85,y+h,y+h+1.3,z-.62,z+.62,14,c);G.box(x+.3,x+.88,y+h+.35,y+h+1.1,z-.5,z+.5,4,[70,80,86],{zw:{x:[.5,.7],z:[1,.7]}});const e=[x+l,y+h+.75,z];for(const s of[-.24,.24])G.bar([x+.4,y+h+1.0,z+s],[e[0],e[1]+.1,z+s*.45],.15,.2,14,c);for(let i=1;i<9;i++){const t=i/9,w=.24-.13*t;F.bar([x+.4+(l-.4)*t,y+h+1.0-.15*t,z-w],[x+.4+(l-.4)*(t-.06),y+h+1.0-.15*t,z+w],.07,.07,0,c);}
  F.line([[x-.2,y+h+1.9,z],[e[0]-.2,e[1]+.2,z]],.024,[52,54,58]);F.bar([x-.3,y+h+1.2,z],[x-.2,y+h+1.95,z],.2,.2,0,c);F.bar([e[0]-.7,y+.0,z],[e[0]-.7,e[1]-.05,z],.24,.24,0,[150,152,150]);F.line([[e[0]-.1,e[1],z],[e[0]-.1,e[1]-.7,z]],.02,[52,54,58]);F.box(e[0]-.26,e[0]+.06,e[1]-1.1,e[1]-.7,z-.14,z+.14,0,[196,150,30]);},
};
SHIPKIT.boxship=function(){const G=this.geo(),F=this.geo(),Mv=this.geo(),X_=this.geo(),L=200,B=15.3,H=8.2,rd=rng(41877),W1=[222,224,220],W2=[196,200,198],HU=[36,60,88],GR=[146,148,144],YL=[206,164,60],P_=SHIPPART;
 const f=this.hull(G,{L,B,H,rake:8,ent:.25,run:.16,p0:1.55,p1:2.7,a0:.5,a1:.05,cs:3.5,sheer:2.6,flare:.02,Y0:-1.7},HU,{deck:[112,62,50]});
 const both=g=>[1,-1].forEach(g),sh=x=>Math.pow(max(0,(x+L/2)/L-.72)/.28,2)*2.6,y=x=>H+sh(x)-.5,wd=x=>this.side(f,x,H-.05);
 // ---- boxes. Lines of ships that lent them (colour, name on the side: row of the letters + 1, share)
 const C=[[[112,46,36],0,20],[[34,60,96],2,24],[[166,76,38],4,13],[[38,82,66],5,11],[[122,126,124],0,9],[[176,132,58],0,5],[[198,200,195],0,6],[[46,106,112],0,6],[[92,34,42],5,6],[[70,78,88],4,5]],all=C.reduce((s,c)=>s+c[2],0),pick=()=>{let r=rd()*all;for(const c of C)if((r-=c[2])<0)return c;return C[0];};
 const WB=1.219,PZ=1.252,BL=6.1,PX=7.34;
 // one box: only the sides that something can see. id: chance and name, packed into the place on the side
 const box=(x,l,y0,h,z,c,code,sides,top)=>{const id=(Math.floor(rd()*32)*8+code)*8,k=.90+.16*rd(),col=c.map(v=>v*k),q=(a,b,m,n,u,zw)=>G.quad(a,b,m,n,7,col,[[id,0],[id+u,0],[id+u,zw[1]],[id,zw[1]]],zw),x1=x+l,z1=z+WB,y1=y0+h;
  if(sides&1)q([x,y0,z1],[x1,y0,z1],[x1,y1,z1],[x,y1,z1],l,[l,h]);if(sides&2)q([x1,y0,z],[x,y0,z],[x,y1,z],[x1,y1,z],l,[l,h]);q([x1,y0,z1],[x1,y0,z],[x1,y1,z],[x1,y1,z1],WB,[WB,h]);q([x,y0,z],[x,y0,z1],[x,y1,z1],[x,y1,z],WB,[WB,h]);if(top)q([x,y1,z1],[x1,y1,z1],[x1,y1,z],[x,y1,z],l,[l,WB]);};
 const bay=(x,t)=>{const w=min(wd(x-.3),wd(x+BL+.3))+.12,n=Math.floor((2*w+.03)/PZ),z0=-n*PZ/2+(PZ-WB)/2,b=H+.92+sh(x+BL);
  // hatch covers, the coaming below them, the posts of the outer rows at the edge of the deck
  G.box(x-.15,x+BL+.15,b-.42,b-.03,-w+1.35,w-1.35,0,[126,66,52]);G.box(x-.45,x+BL+.45,H-.5,b-.42,-w+1.7,w-1.7,0,[104,56,46]);both(g=>{G.box(x-.2,x+BL+.2,b-.28,b-.03,g>0?w-1.3:-w,g>0?w:-w+1.3,0,[118,62,50],{low:1});for(const e of[.1,BL/2,BL-.1])G.box(x+e-.13,x+e+.13,y(x)-.2,b-.28,g>0?w-.3:-w+.02,g>0?w-.02:-w+.3,0,[118,62,50]);});
  // stacks: groups of rows at one height, here and there a step
  const hs=[];let g=0,v=t;for(let i=0;i<n;i++){if(g--<=0){g=2+Math.floor(rd()*5);v=max(1,t-Math.floor(rd()*rd()*3.4));}hs.push(max(1,v-(rd()<.10?1:0)));}
  const S=hs.map(k=>{const p=[];let yy=b;const st=rd()<.45?pick():null;for(let j=0;j<k;j++){const h=rd()<.55?1.448:1.295;p.push([yy,h,st&&rd()<.7?st:pick(),rd()<.13]);yy+=h+.012;}p.top=yy;return p;});
  S.forEach((p,i)=>{const z=z0+i*PZ,a=S[i-1]?.top??-9,d=S[i+1]?.top??-9;p.forEach(([yy,h,c,two],j)=>{const s=(d<yy+h-.02?1:0)|(a<yy+h-.02?2:0),T=j===p.length-1,o=(rd()-.5)*.03;if(two){box(x+o,2.99,yy,h,z,c[0],0,s,T);const e=pick();box(x+o+3.11,2.99,yy,h,z,e[0],0,s,T);}else box(x+o,BL,yy,h,z,c[0],c[1],s,T);});
   // crossed rods that hold the stack, at both ends
   if(p.length>2)for(const[e,q]of[[x-.07,-1],[x+BL+.07,1]]){const a0=b+.05,a1=p[2][0]+.05;F.line([[e+q*.28,a0,z+.05],[e,a1,z+WB-.05]],.014,[96,96,94]);F.line([[e+q*.28,a0,z+WB-.05],[e,a1,z+.05]],.014,[96,96,94]);}});return{w,b,n};};
 // between two bays a frame of steel with three floors to walk on
 const frame=(x,w,b,lv=3)=>{const h=1.38;for(let z=-w+.2;z<=w-.1;z+=(2*w-.4)/Math.round((2*w-.4)/2.5))G.box(x-.22,x+.22,H-.5,b+lv*h,z-.07,z+.07,0,GR);for(let k=1;k<=lv;k++){G.box(x-.36,x+.36,b+k*h-.09,b+k*h,-w+.05,w-.05,0,k===lv?[164,166,160]:GR,{low:1});F.rail([[x-.34,b+k*h,-w+.06],[x+.34,b+k*h,-w+.06]],{h:.52,step:.7,n:2,c:YL});F.rail([[x-.34,b+k*h,w-.06],[x+.34,b+k*h,w-.06]],{h:.52,step:.7,n:2,c:YL});}for(const s of[-.34,.34])F.rail([[x+s,b+lv*h,-w+.06],[x+s,b+lv*h,w-.06]],{h:.52,step:1.25,n:2,c:[176,178,172]});
  both(g=>{for(let k=0;k<lv;k++)F.bar([x,b+k*h,g*(w-.25)],[x,b+(k+1)*h-.1,g*(w-1.3)],.07,.07,0,GR);});};
 const aft=[6,7,7,7,8],mid=[9,10,9,10,9,10,10,9,9,8,9,7],fore=[6,6,5,4];let r;
 aft.forEach((t,i)=>{const x=-97+i*PX;r=bay(x,t);if(i)frame(x-.62,r.w,r.b);});frame(-97+5*PX-.62,r.w,r.b);
 mid.forEach((t,i)=>{const x=-46.4+i*PX;r=bay(x,t);frame(x-.62,r.w,r.b,i===4||i===9?4:3);});frame(-46.4+12*PX-.62,r.w,r.b);
 fore.forEach((t,i)=>{const x=50.6+i*PX;r=bay(x,t);frame(x-.62,r.w,r.b,i>1?2:3);});frame(50.6+4*PX-.62,r.w,r.b,2);
 // the edge of the deck: a rail, below it a thin edge along the whole hull; a step in the side for the pilot
 both(g=>{const e=(a,b,d,y_)=>Array.from({length:41},(_,i)=>{const x=mix(a,b,i/40);return[x,y_??H+sh(x),g*(wd(x)+d)];});F.rail(e(-98,80,-.08),{h:.56,step:1.2,n:3,c:[196,198,192]});let p=null;for(const q of e(-97,62,0,7.25).map(q=>[q[0],q[1],g*this.side(f,q[0],7.25)])){if(p)for(const[a,b]of[[[0,-.12],[.12,-.07]],[[.12,-.07],[.12,.07]],[[.12,.07],[0,.12]]])G.quad([p[0],p[1]+a[1],p[2]+g*a[0]],[q[0],q[1]+a[1],q[2]+g*a[0]],[q[0],q[1]+b[1],q[2]+g*b[0]],[p[0],p[1]+b[1],p[2]+g*b[0]],0,HU);p=q;}
  // the way up for the pilot: a stair of light metal along the side, a rope ladder below it
  const q=x=>g*(this.side(f,x,5)+.2);F.bar([28.5,H-.1,q(28.5)],[36.5,3.6,q(36.5)],.42,.10,0,[196,198,196]);F.rail([[28.5,H,q(28.5)+g*.2],[36.5,3.7,q(36.5)+g*.2]],{h:.5,step:.8,n:2});for(const s of[-.12,.12])F.line([[36.9+s,3.7,q(37)],[36.9+s,.7,q(37)]],.018,[170,150,110]);for(let i=0;i<9;i++)F.line([[36.74,.9+i*.31,q(37)],[37.06,.9+i*.31,q(37)]],.022,[170,150,110]);});
 // ---- the house with the bridge, right across the ship, slender and high
 {const x0=41.7,x1=47.6,b=12.4,a=H+.4,n=12,CH=1.45,t=a+n*CH;G.wall([[x0,b],[x1-.7,b],[x1,b-.7],[x1,-b+.7],[x1-.7,-b],[x0,-b]],a-.9,t,6,W1,{lid:W2,lidm:3,zw:[1.62,CH],yb:a});
  // the front: a thin ledge at every deck, pipes and cables beside a ladder in the columns without windows, grilles, lamps that light the boxes, one walk with a rail across
  for(let k=1;k<=n;k++)G.box(x1,x1+.16,a+k*CH-.07,a+k*CH+.03,-b+.75,b-.75,0,W2,{low:1});
  for(const g of[-1,1]){const z=g*4.9,X=x1+.2;for(const[d,r,c]of[[-.52,.13,W2],[-.22,.09,[150,154,152]],[-.02,.06,[172,82,36]]])F.tube([[X,a,z+d],[X,a+6*CH,z+d],[X,t,z+d]],r,0,c,7);for(const s of[.30,.66])F.bar([X+.06,a,z+s],[X+.06,t,z+s],.05,.05,0,[176,180,176]);for(let y=a+.3;y<t;y+=.42)F.line([[X+.06,y,z+.30],[X+.06,y,z+.66]],.026,[176,180,176]);for(let k=1;k<n;k+=2)F.box(x1,X+.16,a+k*CH+.55,a+k*CH+.68,z-.72,z+.12,0,[150,154,152]);
   for(const k of[5,9])F.box(x1+.1,x1+.7,a+k*CH+.30,a+k*CH+.62,g*9.6-.34,g*9.6+.34,14,[90,94,96]),F.bar([x1,a+k*CH+.15,g*9.6],[x1+.4,a+k*CH+.34,g*9.6],.12,.12,0,W2);}
  for(const k of[2,4,6,9])for(let i=0;i<5;i++)F.box(x1+.01,x1+.12,a+k*CH+.36+i*.15,a+k*CH+.43+i*.15,-.62,.62,0,[118,124,124]);
  {const k=8,yy=a+k*CH;G.box(x1,x1+1.05,yy-.09,yy+.0,-b+.2,b-.2,0,W2,{low:1});F.rail([[x1+.98,yy,-b+.25],[x1+.98,yy,b-.25]],{h:.54,step:1.1,n:3});for(let i=-5;i<=5;i++)F.bar([x1,yy-.75,i*2.2],[x1+.95,yy-.08,i*2.2],.08,.08,0,W2);}
  // outside stairs and landings at both ends, every deck; two boats
  both(g=>{for(let k=1;k<n;k++){const yy=a+k*CH;G.box(x0+.2,x1-.9,yy-.08,yy,g>0?b:-b-1.15,g>0?b+1.15:-b,0,W2,{low:1});F.rail([[x0+.2,yy,g*(b+.02)],[x0+.2,yy,g*(b+1.1)],[x1-.9,yy,g*(b+1.1)],[x1-.9,yy,g*(b+.02)]],{h:.54,step:1.0,n:3});const o=k%2;F.bar([o?x0+.7:x1-1.6,yy-CH,g*(b+.55)],[o?x1-1.8:x0+.9,yy-.05,g*(b+.55)],.5,.07,0,[172,176,174]);F.box(x0+1.8,x0+2.3,yy+.0,yy+.98,g>0?b:-b-.03,g>0?b+.03:-b,0,[176,182,182]);F.box(x0+1.98,x0+2.14,yy+1.12,yy+1.22,g>0?b:-b-.12,g>0?b+.12:-b,17,[255,220,160]);}
   P_.boat(G,F,x0+2.2,a+6.4*CH,g*(b+2.1),g);G.box(x0+.2,x1-.9,a+5.55*CH,a+5.65*CH,g>0?b+1.1:-b-2.3,g>0?b+2.3:-b-1.1,0,W2,{low:1});});
  // the bridge: a band of leaning panes from side to side, its wings end flush with the hull
  const P=[[x0-.4,B-.05],[x1-1.4,B-.05],[x1+.2,B-1.6],[x1+.9,6.5],[x1+1.0,0]],R=[...P,...P.slice(0,-1).reverse().map(([x,z])=>[x,-z])],by=t+.5;both(g=>{for(const x of[x0+.6,x1-1.9])G.bar([x,by,g*(B-.7)],[x,t-2.1,g*b],.26,.3,0,W1);});G.wall(R,by,by+.75,0,W1,{floor:W2});G.wall(R,by+.75,by+1.85,4,[214,218,216],{zw:[1.1,1.1],lean:.30});G.wall(R.map(([x,z])=>[x+(x>45?.7:.2),z*1.01]),by+1.85,by+2.15,0,W1,{lid:[150,154,152],lidm:3,floor:W2});G.box(x0+.4,x1-.6,t,by,-b+1,b-1,0,W1);
  both(g=>F.box(x0+.7,x0+.95,by+.25,by+.5,g>0?B-.05:-B-.07,g>0?B+.07:-B+.05,17,g>0?[20,220,90]:[230,30,24]));F.rail([[x0-.2,by+2.15,B-.4],[x1-.9,by+2.15,B-.4],[x1+1.1,by+2.15,B-2.2],[x1+1.6,by+2.15,0],[x1+1.1,by+2.15,-B+2.2],[x1-.9,by+2.15,-B+.4],[x0-.2,by+2.15,-B+.4],[x0-.2,by+2.15,B-.4]],{h:.55,step:1.2,n:3});
  // on its roof: mast with yards, radars, domes, floodlights
  const u=by+2.15,X=x0+2.2;both(g=>{F.bar([X+1.2,u,g*1.2],[X-.2,u+5.6,g*.3],.36,.28,0,W1);F.ball(X-1,u+1.5,g*6.4,.95,.95,.95,14,[230,232,229],-1,1,16,10);F.cyl(X-1,g*6.4,u,u+.8,.3,.3,0,W2,{seg:8});F.ball(X+1.6,u+.9,g*9.2,.45,.45,.45,14,[230,232,229],-1,1,12,8);F.cyl(X+1.6,g*9.2,u,u+.6,.14,.14,0,W2,{seg:8});});F.bar([X-1.6,u,0],[X-.4,u+5.6,0],.26,.26,0,W1);for(const[y_,w]of[[2.2,2.4],[4.0,1.9],[5.5,1.4]]){F.box(X-.8,X+.9,u+y_,u+y_+.12,-w,w,0,W2);F.rail([[X-.8,u+y_+.12,-w],[X+.9,u+y_+.12,-w],[X+.9,u+y_+.12,w],[X-.8,u+y_+.12,w]],{h:.4,step:.8,n:2});}
  F.bar([X-.2,u+5.6,0],[X-.4,u+9.4,0],.18,.16,0,W1);P_.radar(Mv,F,X+.5,u+2.34,0,1.9,2.5);P_.radar(Mv,F,X+.3,u+4.14,.7,1.4,3.2);for(const z of[-.8,.8])F.line([[X-.3,u+5.7,z],[X-.3,u+8.4,z]],.02,[210,212,210]);both(g=>F.line([[X-.3,u+5.5,g*1.4],[x0+.2,u,g*10]],.018,[120,122,124]));
  P_.flag(Mv,[X-.4,u+9.2,0],2.0,1.2,[[27,46,70],[206,164,60],[27,46,70]],.7,.6);P_.flag(Mv,[X-.4,u+5.2,-1.3],1.0,.62,[[204,40,34],[232,232,226]],2.1,.35);P_.flag(Mv,[X-.4,u+4.4,-1.3],1.0,.62,[[240,200,40]],3.0,.35);F.line([[X-.4,u+5.4,-1.3],[X-.4,u,-1.6]],.018,[150,150,150]);
  // the great lamps that look down on the boxes
  both(g=>{for(const z of[3,8,13])F.box(x1+.9-(z>9?1.8:0),x1+1.3-(z>9?1.8:0),by+2.2,by+2.5,g*z-.2,g*z+.2,14,[210,212,208]);});}
 // ---- the engine house with the funnel, far aft
 {const x0=-59.4,x1=-48.4,b=9.6,a=H,t=H+16.5;G.wall([[x0,b],[x1,b],[x1,-b],[x0,-b]],a-.9,t,6,W1,{lid:W2,lidm:3,zw:[2.6,1.83],yb:a});G.box(x0+.6,x1-.6,t,t+1.9,-b+2.5,b-2.5,0,W1,{top:W2,topm:3});
  both(g=>{for(let k=1;k<9;k++){const yy=a+k*1.83;G.box(x0+.4,x1-.4,yy-.08,yy,g>0?b:-b-.95,g>0?b+.95:-b,0,W2,{low:1});F.rail([[x0+.4,yy,g*(b+.9)],[x1-.4,yy,g*(b+.9)]],{h:.54,step:1.1,n:3});}F.rail([[x0,t,g*b],[x1,t,g*b]],{h:.56,step:1.1,n:3});for(let i=0;i<3;i++){const x=x0+2+i*3.2;F.cyl(x,g*(b-1.4),t,t+1.5,.62,.62,0,W2,{seg:12});F.cyl(x,g*(b-1.4),t+1.4,t+1.95,1.0,.7,0,W2,{seg:12,cap:W2});}P_.crane(G,F,x0+1.2,t,g*(b-.2)*.55,1.2,7.6);});
  for(let k=0;k<7;k++)for(const s of[1,-1])F.box(x0+3,x1-2,t+.35+k*.2,t+.43+k*.2,s*(b-2.5)-.05,s*(b-2.5)+.05,0,[120,124,124]);
  const X=-54,h=7.6,N=40,K=8,R=[];for(let j=0;j<=K;j++){const v=j/K;R.push(Array.from({length:N+1},(_,i)=>{const q=i/N*TAU+PI/2,sg=e=>Math.sign(e)*Math.pow(abs(e),.55);return[X-.9*v+sg(cos(q))*mix(3.4,3.0,v),t+1.9+h*v,sg(sin(q))*mix(4.6,4.2,v)];}));}G.skin(Array.from({length:N+1},(_,i)=>R.map(r=>r[i])),8,[172,82,36],(i,j)=>[i/N,j/K]);const c=[X-.9,t+1.9+h-.3,0];for(let i=0;i<N;i++)G.quad(c,R[K][i],R[K][i+1],c,0,[20,22,24]);
  for(const[x,z,r_,e]of[[-2.2,-1.6,.62,1.5],[-2.2,1.6,.62,1.5],[.2,-2.2,.46,1.1],[.2,0,.8,1.7],[.2,2.2,.46,1.1],[1.9,-1,.36,.8],[1.9,1,.36,.8]])G.cyl(X-.9+x,z,t+1.4+h,t+1.9+h+e,r_,r_,14,[62,62,64],{rake:-.25,seg:12,cap:[12,12,14]});
  F.bar([x1-1.5,t+1.9,0],[x1-1.5,t+13.5,0],.3,.2,0,W1);F.box(x1-1.7,x1-1.3,t+11,t+11.15,-1.6,1.6,0,W2);P_.radar(Mv,F,x1-1.5,t+11.2,0,1.3,3.0);}
 // ---- foredeck: wall against the waves, windlasses, chains, bollards, the mast with its lamp; anchors
 {const x=80.4,p=(d,z,h)=>[x+d-abs(z)*.16,y(x)+h,z],w=wd(80)-.6;both(g=>{G.quad(p(0,0,0),p(-.0,g*w,0),p(-.5,g*w,2.7),p(-.5,0,2.7),0,[126,66,52]);for(let i=0;i<6;i++){const z=g*w*(i+.3)/6;G.bar([x-abs(z)*.16-.4,y(x)+2.4,z],[x-abs(z)*.16-1.9,y(x),z],.12,.3,0,[118,62,50]);}
   P_.winch(F,86,y(86),g*3.2);P_.winch(F,83.4,y(84),g*6.4);F.tube([[86.6,y(86)+.75,g*3.2],[89.6,y(89)+.55,g*3.0],[91.2,y(91)+.1,g*3.0]],.13,0,[52,46,42],6);G.cyl(91.4,g*3.0,y(91),y(91)+.7,.42,.46,0,[104,56,46],{seg:12,cap:[30,30,30]});for(const e of[83,88,92.4])P_.bitts(F,e,y(e),g*(wd(e)-1.1));for(let i=0;i<3;i++){F.cyl(82.6,g*(1.4+i*1.5),y(82),y(82)+1.1,.2,.2,0,W2,{seg:8});F.cyl(82.6,g*(1.4+i*1.5),y(82)+1.05,y(82)+1.4,.42,.3,0,W2,{seg:10,cap:W2});}
   F.rail(Array.from({length:9},(_,i)=>{const e=mix(81,97,i/8);return[e,H+sh(e),g*max(.3,wd(e)-.1)];}),{h:.5,step:1.1,n:2,c:[196,198,192]});});
  F.bar([90.2,y(90),0],[89.8,y(90)+6.6,0],.42,.26,0,W1);F.box(89.3,90.3,y(90)+4.4,y(90)+4.5,-1,1,0,W2);F.rail([[89.3,y(90)+4.5,-1],[90.3,y(90)+4.5,-1],[90.3,y(90)+4.5,1],[89.3,y(90)+4.5,1]],{h:.45,step:.6,n:2});F.box(90.0,90.3,y(90)+5.2,y(90)+5.5,-.15,.15,17,[255,240,210]);for(let i=0;i<14;i++)F.line([[90.4-.0*i,y(90)+.3+i*.3,-.18],[90.4,y(90)+.3+i*.3,.18]],.018,W2);
  P_.anchor(G,F,f,86.6,6.9,1.12);}
 // the bulb just breaks the surface; the name on both sides, large; small names at bow and stern
 G.ball(L/2-8.6,-.95,0,5.4,1.55,1.7,0,[122,40,32],-1,1,22,10);
 this.letters(X_,f,1,-34,38,1.75,7.35,[214,216,210],60);this.letters(X_,f,1,71,85.5,8.35,9.9,[206,208,202],24);
 {const x=e=>-L/2+3.5*Math.pow(1-clamp((e+1.7)/(H+1.7)),1.3)-.06,v=this.rowV(1);X_.quad([x(4.6),4.6,-7],[x(4.6),4.6,7],[x(6.2)-.02,6.2,7],[x(6.2)-.02,6.2,-7],9,[214,216,210],[[0,v[0]],[1,v[0]],[1,v[1]],[0,v[1]]]);F.bar([-99.6,H,0],[-100.8,H+3.8,0],.1,.1,0,W2);P_.flag(Mv,[-100.7,H+3.7,0],2.8,1.7,[[30,120,100],[232,232,226]],5,.9);}
 return this.finish({G,F,M:Mv,X:X_,S:{L,B,H,S:[-97,78,21,14.6],hull:HU,sup:[120,80,66],boot:[130,40,32]},hb:[1.05,H,0,.95],kd:1,L});};
