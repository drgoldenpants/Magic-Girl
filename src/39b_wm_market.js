// ---------- the city: market stalls with their goods (fruit, flowers, bread, lanterns), lanterns at the walls, paper lanterns, the street lamps of the other streets.
// Vertex layout as the other things of the street (39b_city_street.js); part 11 is woven canvas: (metres across, way down the slope 0..1, 0 roof 1 valance 2 awning) ----------
const CMARKET=(()=>{
const G=()=>({v:[],I:[]}),vert=(g,p,n,c,m)=>{g.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],m);return g.v.length/10-1;};
const quad=(g,a,b,c,d,col,m=0)=>{const x_=V.cross(V.sub(c,a),V.sub(d,b)),l=Math.hypot(...x_),n=l>1e-9?V.mul(x_,1/l):[0,1,0],i=[a,b,c,d].map(p=>vert(g,p,n,col,m));g.I.push(i[0],i[1],i[2],i[0],i[2],i[3]);};
// a box: middle, size, turned about x by t (radians)
const box=(g,c,s,col,m=0,t=0)=>{const k=cos(t),q=sin(t),P=(x,y,z)=>{const a=x*s[0]/2,b=y*s[1]/2,d=z*s[2]/2;return[c[0]+a,c[1]+b*k-d*q,c[2]+b*q+d*k];};
 quad(g,P(-1,-1,1),P(1,-1,1),P(1,1,1),P(-1,1,1),col,m);quad(g,P(1,-1,-1),P(-1,-1,-1),P(-1,1,-1),P(1,1,-1),col,m);quad(g,P(1,-1,1),P(1,-1,-1),P(1,1,-1),P(1,1,1),col,m);quad(g,P(-1,-1,-1),P(-1,-1,1),P(-1,1,1),P(-1,1,-1),col,m);quad(g,P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1),col,m);quad(g,P(-1,-1,-1),P(1,-1,-1),P(1,-1,1),P(-1,-1,1),col,m);};
// a round thing with smooth light, darker towards its foot where it lies among others; lo: from which height of the ball on it is drawn
const ball=(g,x,y,z,r,col,nu=7,nv=3,lo=-.25,m=0)=>{const[rx,ry,rz]=Array.isArray(r)?r:[r,r,r],o=g.v.length/10;for(let j=0;j<=nv;j++){const t=mix(lo*PI/2,PI/2,j/nv);for(let i=0;i<=nu;i++){const a=i/nu*2*PI,n=[cos(a)*cos(t),sin(t),sin(a)*cos(t)],k=.42+.58*sstep(-.3,.75,n[1]);vert(g,[x+n[0]*rx,y+n[1]*ry,z+n[2]*rz],V.norm([n[0]/rx,n[1]/ry,n[2]/rz]),col.map(v=>v*k),m);}}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=o+j*(nu+1)+i;g.I.push(q,q+nu+1,q+nu+2,q,q+nu+2,q+1);}};
const tuft=(g,R,x,y,z,s,n,col)=>{for(let i=0;i<n;i++){const a=R()*7,e=.35+R()*.9,l=s*(.6+.6*R()),d=[cos(a)*cos(e),sin(e),sin(a)*cos(e)],w=V.mul(V.norm(V.cross(d,[0,1,.01])),l*.22),p=[x,y,z],q=V.mad(p,d,l*.55),t=V.add(V.mad(p,d,l),[0,-l*.18,0]),k=.6+.7*R();quad(g,p,V.add(q,w),t,V.sub(q,w),col.map(v=>v*k),0);quad(g,p,V.sub(q,w),t,V.add(q,w),col.map(v=>v*k*.7),0);}};
const wood=[.115,.070,.036],pale=[.24,.165,.09],iron=[.026,.034,.032],zinc=[.20,.21,.22],leaf=[.045,.105,.030];
// a surface given by a function (u, v) -> place, with its true normals; f: (u, v) -> the three numbers of the part
const sheet=(g,P,nu,nv,f,m)=>{const o=g.v.length/10,e=1e-3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=P(u,v),a=V.sub(P(min(1,u+e),v),P(max(0,u-e),v)),b=V.sub(P(u,min(1,v+e)),P(u,max(0,v-e)));vert(g,p,V.norm(V.cross(b,a)),f(u,v),m);}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=o+j*(nu+1)+i;g.I.push(q,q+nu+1,q+nu+2,q,q+nu+2,q+1);}};
// ---- the stall: planked counter, four posts, a canvas roof that sags between its rafters with a scalloped valance, a lantern under the ridge
const stall=(kind,R)=>{const g=G(),W=1.45,D=.98,T=CWALK.turned,q=(a,b)=>a+(b-a)*R();
 for(let i=0;i<8;i++){const w=2.5/8,s=.8+.45*R();box(g,[-1.25+w*(i+.5),.47,.50],[w-.012,.86,.035],wood.map(v=>v*s));}box(g,[0,.90,.51],[2.6,.05,.09],pale);box(g,[0,.10,.51],[2.56,.06,.05],pale.map(v=>v*.7));for(const s of[-1,1])box(g,[s*1.25,.47,0],[.035,.86,1.0],wood.map(v=>v*.8));box(g,[0,.875,0],[2.52,.035,1.04],pale.map(v=>v*.8));
 for(const x of[-1.32,1.32])for(const z of[-.62,.62])CWALK.rod(g,[[x,0,z],[x,2.52,z]],[.030,.026],6,wood);for(const x of[-1.38,0,1.38]){for(const s of[-1,1])CWALK.rod(g,[0,.25,.5,.75,.97].map(t=>[x,2.950-.585*t-.050*sin(PI*t),s*.98*t]),[.017],5,wood);}CWALK.rod(g,[[-W,2.95,0],[W,2.95,0]],[.022],5,wood);
 for(const z of[-.62,.62])CWALK.rod(g,[[-1.32,2.40,z],[1.32,2.40,z]],[.016],5,wood);
 for(const s of[-1,1]){const P=(u,t)=>{const x=(u*2-1)*W,f=Math.abs(sin(PI*x/1.38)),b=.055*f*sin(PI*min(1,t*.92+.04));return[x,2.985-.585*t-.050*sin(PI*t)-b,s*D*t];};if(s>0)sheet(g,(u,v)=>P(1-u,v),14,6,(u,v)=>[(1-2*u)*W,v,0],11);else sheet(g,P,14,6,(u,v)=>[(u*2-1)*W,v,0],11);
  const V_=(u,t)=>{const a=P(u,1),c=Math.abs(sin(PI*u*8));return[a[0],a[1]-t*(.12+.075*Math.pow(c,.7)),a[2]+s*(.012+.02*t*sin(u*19))];};if(s>0)sheet(g,(u,v)=>V_(1-u,v),48,1,(u,v)=>[(1-2*u)*W,1,1],11);else sheet(g,V_,48,1,(u,v)=>[(u*2-1)*W,1,1],11);}
 CWALK.rod(g,[[0,2.93,0],[0,2.44,0]],[.006],4,iron);CWALK.lantern(g,0,2.02,0,.95);
 const S=.36,at=(x,v)=>[x,.93+.34*(1-v)+.02,.42-(1-v)*.86],ts=.375;   // the slope the crates lie on: v 0 at the back, 1 at the front
 const crate=(x,v,w,d)=>{const c=at(x,v);box(g,[c[0],c[1]-.02,c[2]],[w,.02,d],pale.map(z=>z*.55),0,ts);for(const s of[-1,1]){box(g,[c[0],c[1]+.03-s*d*.5*sin(ts),c[2]+s*d*.5*cos(ts)],[w,.11,.014],pale,0,ts);box(g,[c[0]+s*w*.5,c[1]+.03,c[2]],[.014,.11,d],pale.map(z=>z*.9),0,ts);}return c;};
 const on=(c,dx,dz,h)=>[c[0]+dx,c[1]+h*cos(ts)-dz*sin(ts),c[2]+dz*cos(ts)+h*sin(ts)];
 if(kind===0){const F=[[.50,.170,.012],[.50,.36,.030],[.42,.030,.025],[.17,.30,.035],[.10,.030,.085],[.50,.24,.10],[.13,.25,.03],[.48,.050,.022],[.44,.40,.10],[.28,.045,.04]];
  for(let r=0;r<2;r++)for(let i=0;i<5;i++){const w=.475,c=crate(-1.0+i*.5,.22+r*.50,w,.43),f=F[(i*3+r*7)%10],k=(i*3+r*7)%10===4?.030:.041;for(let a=0;a<5;a++)for(let b=0;b<4;b++){const p=on(c,(a-2)*.088+q(-.008,.008)+(b&1?.03:0),(b-1.5)*.094+q(-.008,.008),.045);ball(g,...p,k*q(.94,1.08),f.map(v=>v*q(.8,1.12)),7,3);}for(let a=0;a<11;a++){const p=on(c,q(-.16,.16),q(-.13,.13),.105);ball(g,...p,k*q(.94,1.08),f.map(v=>v*q(.85,1.15)),7,3);}if(i%2===r%2)tuft(g,R,...on(c,q(-.12,.12),-.14,.12),.13,7,leaf);}}
 else if(kind===1){const C=[[.46,.025,.045],[.50,.33,.04],[.50,.43,.40],[.33,.08,.42],[.50,.19,.03],[.46,.13,.24],[.12,.10,.40],[.48,.46,.36]];for(let r=0;r<3;r++)for(let i=0;i<6;i++){const x=-1.03+i*.41+q(-.02,.02),y=.92+.17*(2-r),z=.34-.32*(2-r),c=C[(i*5+r*3)%8];T(g,x,z,[[.075,y-.02],[.10,y+.19],[.108,y+.20],[.092,y+.195]],9,zinc,0);if(r<2&&i===0)box(g,[0,y-.05,z],[2.4,.05,.32],wood);
    tuft(g,R,x,y+.17,z,.27,15,leaf);const n=15;for(let k=0;k<n;k++){const a=k*2.4,e=Math.sqrt((k+.5)/n)*.125,h=y+.36-e*e*5+q(-.02,.02);ball(g,x+cos(a)*e,h,z+sin(a)*e,[.030,.024,.030],c.map(v=>v*q(.7,1.15)),6,2,-.5);if(k%3===0)ball(g,x+cos(a)*e,h+.018,z+sin(a)*e,.010,[.45,.32,.04],4,2,0);}}}
 else if(kind===2){const crust=()=>{const k=q(.7,1.2);return[.33*k,.165*k,.055*k];};for(let i=0;i<4;i++){const x=-.95+i*.62;T(g,x,-.18,[[.17,.92],[.23,1.10],[.245,1.12],[.225,1.11],[.16,.98],[0,.98]],10,[.27,.19,.09],0);for(let k=0;k<9;k++){const a=k*2.4,r=.052*Math.sqrt(k);ball(g,x+cos(a)*r,1.10+.10*(1-r*4),-.18+sin(a)*r,[.075,.052,.062],crust(),7,3);}}
  for(let i=0;i<8;i++){const x=-1.05+i*.17,z=.24;ball(g,x,.945,z,[.055,.045,.19],crust(),7,4,-.1);for(let k=-1;k<=1;k++)box(g,[x,.986,z+k*.085],[.05,.006,.018],[.46,.33,.18],0,.05*k);}for(let i=0;i<3;i++){const x=.52+i*.25;T(g,x,.26,[[.115,.90],[.118,.99],[.108,1.005],[0,1.007]],14,[[.50,.32,.07],[.46,.36,.17],[.50,.40,.16]][i],0);if(i===1)T(g,x,.26,[[.085,1.0],[.088,1.08],[.08,1.09],[0,1.092]],12,[.38,.12,.05],0);}
  T(g,1.02,-.10,[[.12,.90],[.15,1.30],[.158,1.31],[.14,1.30]],9,[.25,.17,.08],0);for(let k=0;k<7;k++){const a=k*.9,r=.07;CWALK.rod(g,[[1.02+cos(a)*r*.6,1.0,-.10+sin(a)*r*.6],[1.02+cos(a)*r*1.4,1.62+.06*sin(k*3),-.10+sin(a)*r*1.4]],[.028,.022],6,crust(),0);}}
 else{const C=[[1.10,.42,.10],[.16,.70,.62],[1.0,.16,.09],[.55,.22,.85],[.95,.68,.18],[.22,.42,1.0]];const lamp=(x,y,z,k,c)=>{CWALK.rod(g,[[x,y+.17*k,z],[x,y+.30*k,z]],[.004],4,iron);T(g,x,z,[[.03*k,y-.15*k],[.085*k,y-.10*k],[.115*k,y],[.085*k,y+.10*k],[.04*k,y+.14*k]],9,c,2);T(g,x,z,[[.045*k,y+.135*k],[.05*k,y+.165*k],[.01,y+.19*k]],8,[.42,.28,.08],4);T(g,x,z,[[.01,y-.19*k],[.04*k,y-.165*k],[.035*k,y-.14*k]],8,[.42,.28,.08],4);for(let i=0;i<6;i++){const a=i/6*2*PI;CWALK.rod(g,[[x+cos(a)*.087*k,y-.10*k,z+sin(a)*.087*k],[x+cos(a)*.118*k,y,z+sin(a)*.118*k],[x+cos(a)*.087*k,y+.10*k,z+sin(a)*.087*k]],[.004*k],3,[.30,.20,.06]);}};
  for(let i=0;i<7;i++)lamp(-1.14+i*.38,2.06-.10*(i&1),.70,.95,C[i%6]);for(let i=0;i<5;i++)lamp(-1.0+i*.5,1.98+.08*(i&1),-.55,.9,C[(i+3)%6]);for(let i=0;i<6;i++){const x=-1.0+i*.4,k=1.0+.25*(i&1);T(g,x,.05+.14*(i&1),[[.07*k,.90],[.075*k,.92],[.03*k,.95],[.03*k,1.02*1]],8,[.42,.28,.08],4);T(g,x,.05+.14*(i&1),[[.035*k,1.02],[.085*k,1.09],[.075*k,1.18],[.045*k,1.24]],9,C[(i*2+1)%6].map(v=>v*.8),2);}}
 // beside it: empty crates, a sack
 const slats=(x,y,z,w,h,d,k)=>{const c=pale.map(v=>v*k);box(g,[x,y+.012,z],[w,.016,d],c.map(v=>v*.6));for(const a of[-1,1])for(const b of[-1,1])box(g,[x+a*(w/2-.02),y+h/2,z+b*(d/2-.02)],[.030,h,.030],c.map(v=>v*.7));for(let j=0;j<3;j++){const yy=y+.035+j*(h-.06)/2,s=.85+.3*R();for(const a of[-1,1]){box(g,[x+a*w/2,yy,z],[.012,h*.24,d],c.map(v=>v*s));box(g,[x,yy,z+a*d/2],[w,h*.24,.012],c.map(v=>v*s));}}};
 const heap=(x,y,z,w,d,r,c,n)=>{for(let i=0;i<n;i++){const u=q(-.5,.5),v=q(-.5,.5);ball(g,x+u*w,y+r*(.9-2.2*(u*u+v*v)),z+v*d,r*q(.9,1.1),c.map(a=>a*q(.75,1.15)),7,3);}};
 {const F=[[.50,.24,.03],[.42,.36,.05],[.30,.20,.10],[.36,.05,.03]];for(let i=0;i<3;i++)slats(-1.76+q(-.03,.03),i*.255,-.12+q(-.05,.05),.40,.25,.56,q(.65,1.0));heap(-1.76,.71,-.12,.30,.44,.045,F[kind],26);slats(-1.80,0,.52,.42,.25,.38,.9);heap(-1.80,.20,.52,.32,.28,.042,F[(kind+1)%4],20);}
 {const T_=(x,z,r,h,c,f)=>{T(g,x,z,[[r*.80,0],[r*1.02,h*.14],[r*1.05,h*.40],[r*.92,h*.78],[r*.90,h*.90],[r*1.04,h*.97],[r*1.06,h*1.03],[r*.94,h*1.04],[r*.80,h*.95],[0,h*.93]],13,c);heap(x,h*.97,z,r*1.1,r*1.1,.034,f,17);};T_(1.74,-.10,.20,.52,[.27,.215,.135],[.24,.16,.08]);T_(1.70,.38,.17,.42,[.25,.20,.13],[[.40,.13,.03],[.33,.30,.08],[.34,.24,.12],[.42,.28,.06]][kind]);}
 return g;};
// ---- a lantern on an iron bracket at a wall: the wall lies at z = 0, it reaches out along +z; its light is at y = 0, z = .6
const wallLamp=()=>{const g=G();box(g,[0,.10,.015],[.13,.52,.03],iron,4);CWALK.rod(g,[[0,.30,.03],[0,.37,.25],[0,.36,.48],[0,.32,.60]],[.020,.017,.015,.014],6,iron);const Q=[];for(let i=0;i<=9;i++){const t=i/9*PI*1.6;Q.push([0,.18+.09*cos(t+.6)*(1-t*.1),.16+.09*sin(t+.6)*(1-t*.1)]);}CWALK.rod(g,Q,[.010],5,iron);CWALK.rod(g,[[0,-.10,.03],[0,.05,.14],[0,.27,.17]],[.012],5,iron);CWALK.rod(g,[[0,.33,.60],[0,.20,.60]],[.007],4,iron);CWALK.lantern(g,0,-.20,.60,1.0);return g;};
// ---- the lamp of the other streets, 6 m high: foot, slim fluted post, one arm in a wide bow, a bell with a glass bowl; far: the same outline with few faces
const street=far=>{const g=G(),n=far?5:10,T=CWALK.turned,st=[.030,.036,.038];T(g,0,0,far?[[.17,0],[.13,.5],[.066,.95],[.048,5.6]]:[[.20,0],[.20,.10],[.165,.13],[.15,.42],[.165,.46],[.12,.62],[.10,.90],[.115,.93],[.075,1.0],[.064,2.6],[.082,2.63],[.082,2.70],[.060,2.73],[.050,5.45],[.070,5.48],[.070,5.54],[.03,5.60]],n,st);
 const P=[];for(let i=0,m=far?4:10;i<=m;i++){const t=i/m;P.push([0,5.50+.72*sin(t*PI*.62)-.18*t*t,1.1*(1-cos(t*PI*.5))]);}CWALK.rod(g,P,[.040,.024],far?4:6,st);if(!far){const Q=[];for(let i=0;i<=10;i++){const t=i/10*PI*1.7;Q.push([0,5.62+.13*cos(t-.4)*(1-t*.09),.20+.13*sin(t-.4)*(1-t*.09)]);}CWALK.rod(g,Q,[.012],5,st);T(g,0,0,[[.03,5.60],[.045,5.66],[.012,5.76]],8,st);}
 T(g,0,1.1,far?[[.20,5.93],[.17,6.03],[.03,6.12]]:[[.205,5.925],[.21,5.945],[.19,6.0],[.12,6.06],[.05,6.09],[.045,6.15]],n,st,4);T(g,0,1.1,far?[[.0,5.80],[.13,5.85],[.15,5.93]]:[[.0,5.785],[.075,5.80],[.128,5.85],[.150,5.925]],n,[2.3,1.50,.74],2);return g;};
// ---- a paper lantern: round, on hoops, bright in the middle where its flame is; for the mesh of the strings
const paper=(g,x,y,z,r,c)=>{const nu=16,nv=14,o=g.v.length/10;for(let j=0;j<=nv;j++){const t=mix(-1.22,1.22,j/nv),hoop=j&1?1:.965,R=r*cos(t)*hoop;for(let i=0;i<=nu;i++){const a=i/nu*2*PI,k=(.34+.86*Math.exp(-((t+.18)*(t+.18))*1.5))*(j&1?1.06:.80);vert(g,[x+cos(a)*R,y+sin(t)*r*.94,z+sin(a)*R],[cos(a)*cos(t),sin(t),sin(a)*cos(t)],c.map(v=>v*k),2);}}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=o+j*(nu+1)+i;g.I.push(q,q+nu+1,q+nu+2,q,q+nu+2,q+1);}CWALK.turned(g,x,z,[[r*.34,y+r*.87],[r*.36,y+r*.93],[r*.10,y+r*.97]],8,[.06,.035,.015]);CWALK.turned(g,x,z,[[r*.10,y-r*.97],[r*.36,y-r*.93],[r*.34,y-r*.87]],8,[.06,.035,.015]);CWALK.rod(g,[[x,y-r*.95,z],[x,y-r*1.45,z]],[.016,.004],4,[.42,.10,.04]);};
// ---- an awning over a shop: canvas that sags between its ribs, folding arms, a valance
const awning=()=>{const g=G(),w=1.8,N=5,P=(u,t)=>{const x=(u*2-1)*w,f=Math.abs(sin(PI*u*N));return[x,3.05-.52*t-.055*sin(PI*t)-.040*f*sin(PI*min(1,t*.92)),.1+1.28*t];};sheet(g,(u,v)=>P(1-u,v),20,6,(u,v)=>[(1-2*u)*w,v,2],11);
 sheet(g,(u,v)=>{const a=P(1-u,1),c=Math.abs(sin(PI*(1-u)*10));return[a[0],a[1]-v*(.15+.07*Math.pow(c,.7)),a[2]+.012+.02*v*sin(u*23)];},60,1,(u,v)=>[(1-2*u)*w,1,3],11);
 CWALK.rod(g,[P(0,1),P(1,1)],[.020],5,[.30,.31,.33],4);CWALK.rod(g,[[-w,3.08,.10],[w,3.08,.10]],[.045],7,[.10,.10,.11]);for(const u of[.06,.94]){const a=P(u,1),m=[a[0]*.93,2.62,.72];CWALK.rod(g,[[a[0],2.70,.08],m,a],[.016],5,[.16,.17,.18],4);}return g;};
// ---- a sign over a shop: a dark enamelled board in a frame, a ring of neon round it and a picture of what the shop sells drawn in neon (both sides); q its colour, k which picture
const SIGN=(()=>{const arc=(x,y,r,a,b,n=9,ry=r)=>{const o=[];for(let i=0;i<=n;i++){const t=(a+(b-a)*i/n)*PI/180;o.push([x+cos(t)*r,y+sin(t)*ry]);}return o;};return[
 // a cup that steams
 [[[-.24,.06],[-.20,-.20],[-.10,-.27],[.10,-.27],[.20,-.20],[.24,.06],[-.24,.06]],arc(.23,-.06,.10,80,-90,7),[[-.32,-.33],[.32,-.33]],[[-.09,.13],[-.05,.20],[-.12,.27],[-.07,.35]],[[.08,.13],[.12,.20],[.05,.27],[.10,.35]]],
 // a fish
 [[...arc(-.04,0,.26,155,25,9,.155),[.34,.13],[.29,0],[.34,-.13],...arc(-.04,0,.26,-25,-155,9,.155),[-.30,0],[-.276,.065]],arc(-.17,.04,.022,0,360,6),arc(-.16,0,.12,-55,55,6,.10)],
 // a flower
 [...[0,1,2,3,4].map(i=>{const a=90+i*72,c=cos(a*PI/180),s=sin(a*PI/180);return arc(c*.145,.12+s*.145,.088,a-130,a+130,8);}),arc(0,.12,.055,0,360,8),[[0,-.02],[.01,-.20],[-.02,-.36]],arc(.10,-.24,.10,180,60,6,.08)],
 // a loaf
 [[[-.30,-.12],[-.32,.02],[-.24,.14],[-.08,.19],[.08,.19],[.24,.14],[.32,.02],[.30,-.12],[-.30,-.12]],[[-.18,.13],[-.10,-.02]],[[-.02,.16],[.06,.01]],[[.14,.14],[.22,0]]],
 // a pair of scissors
 [[[-.13,-.12],[.10,.34]],[[.13,-.12],[-.10,.34]],arc(-.18,-.22,.105,60,420,11),arc(.18,-.22,.105,120,480,11)],
 // the head of a cat
 [[[-.25,.31],[-.115,.20],...arc(0,-.03,.265,115,65,3,.235),[.115,.20],[.25,.31],[.262,.02],...arc(0,-.05,.262,0,-180,12,.24),[-.262,.02],[-.25,.31]],arc(-.105,.01,.028,0,360,6,.045),arc(.105,.01,.028,0,360,6,.045),[[-.03,-.09],[.03,-.09],[0,-.125],[-.03,-.09]],arc(-.045,-.135,.045,0,-150,5),arc(.045,-.135,.045,180,330,5),[[-.16,-.10],[-.34,-.06]],[[-.16,-.14],[-.33,-.17]],[[.16,-.10],[.34,-.06]],[[.16,-.14],[.33,-.17]]],
 // an ice cream
 [[[-.17,.0],[0,-.36],[.17,0],[-.17,0]],arc(-.085,.09,.10,180,20,8),arc(.085,.09,.10,160,0,8),arc(0,.21,.10,200,-20,9)]];})();
const sign=(g,x,y,z,c,w,k)=>{const W=.575,H_=.725,rr=.14,P=(a,h,s,e=0)=>[x+a*s,y+h,z+e];
 // the board: rounded corners, a rim that stands out
 const out=[];for(const[cx,cy,a0]of[[W-rr,H_-rr,0],[-W+rr,H_-rr,90],[-W+rr,-H_+rr,180],[W-rr,-H_+rr,270]])for(let i=0;i<=3;i++){const t=(a0+i*30)*PI/180;out.push([cx+cos(t)*rr,cy+sin(t)*rr]);}
 const n=out.length,body=[.020,.022,.030],rim=[.085,.080,.070];
 for(const s of[-1,1]){const o=g.v.length/10;vert(g,[x,y,z+s*.055],[0,0,s],body.map((v,i)=>v+c[i]*.030),0);for(const p of out)vert(g,[x+p[0]*.96,y+p[1]*.96,z+s*.055],[0,0,s],body.map((v,i)=>v+c[i]*.020),0);for(let i=0;i<n;i++)s>0?g.I.push(o,o+1+i,o+1+(i+1)%n):g.I.push(o,o+1+(i+1)%n,o+1+i);}
 for(let i=0;i<n;i++){const a=out[i],b=out[(i+1)%n],q=(p,f,e)=>[x+p[0]*f,y+p[1]*f,z+e];quad(g,q(a,1,.075),q(a,1,-.075),q(b,1,-.075),q(b,1,.075),rim,4);for(const s of[-1,1]){const A=[q(a,1,s*.075),q(b,1,s*.075),q(b,.955,s*.075),q(a,.955,s*.075)];if(s>0)quad(g,...A,rim,4);else quad(g,A[3],A[2],A[1],A[0],rim,4);}}
 const tube=(p,s,col,r)=>CWALK.rod(g,p.map(q=>P(q[0],q[1],s,s*.085)),[r],4,col,2);
 for(const s of[-1,1]){const f=.84;tube([...out,out[0]].map(p=>[p[0]*f,p[1]*(f+.03)]),s,c.map(v=>v*1.05),.017);for(const p of SIGN[k%SIGN.length])tube(p.map(q=>[q[0]*1.18,q[1]*1.25]),s,w.map(v=>v*1.25),.019);}};
const models=()=>{const R=rng(3391);return{stall0:stall(0,R),stall1:stall(1,R),stall2:stall(2,R),stall3:stall(3,R),wallLamp:wallLamp(),lamp:street(false),lampFar:street(true),awning:awning()};};
// the woven canvas in the shader of the things: broad stripes in worn colours or plain, sewn in widths, lit from outside by the street and from below by its own lantern
const CLOTH=`if(k==11){float h=fract(vS*5.31),h2=fract(vS*11.73),x=vC.x,t=vC.y,w=max(fwidth(x),1e-4);int j=int(h*6.);vec3 P[6]=vec3[6](vec3(.36,.060,.045),vec3(.060,.155,.105),vec3(.060,.095,.195),vec3(.46,.285,.095),vec3(.33,.150,.070),vec3(.095,.205,.215)),ec=vec3(.53,.485,.390);
  float per=vC.z>1.5?.45:.483,s=abs(fract(x/per)-.5)*2.,st=mix(smoothstep(.5-w/per*1.4,.5+w/per*1.4,s),.5,smoothstep(.5,1.1,w/per));al=h2<.20?ec:h2<.36?P[j]:mix(ec,P[j],st);
  float sm=abs(fract(x/(per*2.)+.25)-.5)*per*2.,seam=(1.-smoothstep(.006,.012+w,sm))*(1.-smoothstep(.006,.03,w)),wv=mix(n2(vec2(x*34.,t*30.))*.6+n2(vec2(x*7.,t*5.)+vS*40.)*.4,.5,smoothstep(.01,.05,w));al*=.86+.28*wv;
  // folds: the cloth hangs in long soft waves down the slope, sharper ones pull from the arms at the corners; a hem along the lower edge
  float sl=vC.z>.5&&vC.z<1.5||vC.z>2.5?0.:1.,lo=1.-smoothstep(.05,.16,w),wx=x+.10*t*sin(x*2.1+vS*31.),fd=n2(vec2(wx*5.5+vS*50.,t*.9+vS*9.))-.5,fe=(n2(vec2(wx*13.+vS*80.,t*1.7))-.5)*lo;al*=1.+sl*(.62*fd*(.45+.55*t)+.34*fe*t);
  al*=1.-.22*sl*lo*(1.-smoothstep(.010,.022+fwidth(t),abs(t-.955)));
  float fall=vC.z>1.5?.62*(1.-.55*t):.26/(.17+x*x*.55+t*t*.85),in_=gl_FrontFacing==(vN.y>0.)?.60:1.55;if(vC.z>.5&&vC.z<1.5||vC.z>2.5)in_=.55;c=al*(li+vec3(1.,.72,.40)*in_*fall)*(1.-.30*seam);
  vec3 r=reflect(-v,n);c+=csky(vec3(r.x,abs(r.y)+.03,r.z))*.05*pow(1.-max(dot(n,v),0.),3.);}`;
return{models,CLOTH,paper,sign,ball,tuft,sheet,box,quad,vert};})();
