// ---------- the city: life on the balconies beside her way. The houses (39c_city_houses.js) give floors, rails, screens between the flats and some furniture; here come flower boxes that hang on the rails,
// bougainvillea and ivy, washing, towels, awnings, lanterns, wind chimes, bird cages, a bicycle on its hooks, a telescope, a radio ... Everything hangs outside the rail or under the slab above, where the houses put nothing ----------
const CBALC=(()=>{
const h=CPLANT.h,ROOM=.8,pickb=c=>[1,2,3,8,4,5,7][min(6,c*7|0)];
// ---- the flats: every pair of windows between two screens. The width of a window, the rounding of the corners and the floors of the old houses come from the first random numbers of a house, as 39c_city_houses.js draws them
// houses whose balconies run round the side that looks up the street (x, z of the plan)
const SIDE=[[83,922],[38,981]];
let FL=null;const flats=()=>FL||(FL=(()=>{const out=[],sills=[];CITY.plan().lots.forEach((q,hi)=>{if(abs(q.x-60)>34||q.z<640||q.z>1075)return;const R=rng(1000+((q.seed*1e6)|0)),s=sin(q.rot),c=cos(q.rot),hw=q.w/2,hd=q.d/2;
  // a place by the axes of the house: a start on the wall, the way out of it, u metres along, o out, e above y
  const wall=(ax,az,nx,nz,y)=>(u,o,e)=>{const x=ax+nz*u+nx*o,z=az-nx*u+nz*o;return[q.x+c*x+s*z,q.y+y+e,q.z-s*x+c*z];},yaw=(nx,nz)=>Math.atan2(c*nx+s*nz,-s*nx+c*nz);
  if(q.type===1&&q.bal&&q.bal.length){R();R();if(q.row!=='canyon')R();const bay=3.3+R()*1.2,r=min([0,2,3.5][min(2,R()*3|0)],hw-.1,hd-.1),arc=r?10*r*sin(PI/20):0,per=2*(q.w+q.d)-8*r+4*arc,ap=2*per/max(4,Math.round(per/bay)),fh=q.bal.length>1?q.bal[1][0]-q.bal[0][0]:3,near=q.z>900&&q.z<1010;
   q.bal.forEach(([y,o],i)=>{const base={q,hi,i,o,fh,rail:o*.95,near},id=k=>(q.seed*13.7+i*.377+k*.1713)%1,edge=(P,a,l,u0,k0)=>{for(let k=-1;u0+k*ap<l-1.2;k++){const a0=max(0,u0+k*ap),a1=min(u0+(k+1)*ap,l);if(a1-a0<2.4)continue;out.push({...base,k:k+k0,id:id(k+k0),w:a1-a0,A:()=>a,P:(u,o,e)=>P(a0+u,o,e)});}};
    edge(wall(-hw+r,hd,0,1,y),yaw(0,1),q.w-2*r,0,0);
    const sd=SIDE.find(p=>abs(p[0]-q.x)<1.5&&abs(p[1]-q.z)<1.5);
    if(sd){const n=s<0?1:-1,L=q.d-2*r,u=n>0?q.w-2*r+arc:2*(q.w-2*r)+3*arc+L;edge(n>0?wall(hw,hd-r,1,0,y):wall(-hw,-hd+r,-1,0,y),yaw(n,0),L,(ap-u%ap)%ap,10);}
    // round corners: only boxes on the rail, along the bend
    if(r>1)for(const n of[-1,1]){const f=(u,o)=>u/(r+o);out.push({...base,k:20+n,id:id(20+n),corner:1,w:(r+base.rail)*(sd?1.45:1.12),A:u=>yaw(n*sin(f(u,base.rail)),cos(f(u,base.rail))),P:(u,o,e)=>{const t=f(u,base.rail),x=n*(hw-r)+n*sin(t)*(r+o),z=hd-r+cos(t)*(r+o);return[q.x+c*x+s*z,q.y+y+e,q.z-s*x+c*z];}});}});}
  // the old houses with shutters: a window and its sill in every bay of the front and of the side that looks up the street
  else if(q.type===0){R();const fh=3.15+R()*.35;let shop=q.row==='canyon';if(!shop)shop=R()<.6;const g0=shop?4.5:fh,bay=2.3+R()*.8,H=q.h,base=min(q.up,H*.4),top=max(g0+fh,H-(R()<.7?2.6:3.1)),per=2*(q.w+q.d),cw=per/max(4,Math.round(per/bay));
   for(let y=g0+base,j=0;y<top-fh*.6;y+=fh,j++)for(const[ax,az,nx,nz,l,u0]of[[-hw,hd,0,1,q.w,0],s<0?[hw,hd,1,0,q.d,q.w]:[-hw,-hd,-1,0,q.d,2*q.w+q.d]]){const P=wall(ax,az,nx,nz,y);for(let i=0;i<per/cw;i++){const u=(i+.5)*cw-u0;if(u-cw/2<0||u+cw/2>l)continue;sills.push({q,j,id:(q.seed*7.3+j*.413+i*.2718+(nx?.5:0))%1,a:yaw(nx,nz),P:(o,e,d=0)=>P(u+d,o,e),w:cw*.42});}}}
 });out.sills=sills;return out;})());
// ---- the shapes; y 0 is where a thing hangs (everything below it) or stands
function models(kit){const{G,box,quad}=kit,{turned,rod}=CWALK,{sheet,ball,paper}=CMARKET,M={},one=[1,1,1],earth=[.030,.019,.012],iron=[.016,.017,.020],wood=[.17,.105,.055],cord=[.12,.10,.08],brass=[.42,.29,.09];
 // a flower box on two hooks, one metre: y 0 is the earth
 {const g=G();box(g,0,-.085,0,1.0,.175,.18,one,12,1.02,1.12);box(g,0,.004,0,1.03,.024,.215,[1.1,1.1,1.1],12);box(g,0,.018,0,.95,.006,.15,earth);for(const x of[-.33,.33])rod(g,[[x,-.10,-.095],[x,.08,-.105],[x,.10,-.16],[x,.03,-.20]],[.010],4,iron);M.gbox=g;}
 // a balcony awning, three metres: canvas from the slab above, two folding arms, a valance
 {const g=G(),w=1.5,N=4,P=(u,t)=>{const x=(u*2-1)*w,f=Math.abs(sin(PI*u*N));return[x,-.08-.92*t-.07*sin(PI*t)-.045*f*sin(PI*min(1,t*.92)),.10+2.05*t];};sheet(g,(u,v)=>P(1-u,v),16,6,(u,v)=>[(1-2*u)*w,v,2],11);
  sheet(g,(u,v)=>{const a=P(1-u,1),c=Math.abs(sin(PI*(1-u)*8));return[a[0],a[1]-v*(.16+.08*Math.pow(c,.7)),a[2]+.012+.02*v*sin(u*21)];},48,1,(u,v)=>[(1-2*u)*w,1,3],11);
  rod(g,[P(0,1),P(1,1)],[.034],6,[.12,.12,.13],4);rod(g,[[-w,-.05,.10],[w,-.05,.10]],[.075],8,[.20,.19,.18]);for(const u of[0,1])rod(g,[0,.2,.4,.6,.8,1].map(t=>{const q=P(u,t);return[q[0],q[1]-.02,q[2]];}),[.022],5,[.12,.12,.13],4);for(const s of[-1,1])rod(g,[[s*1.38,-.18,.08],[s*1.30,-.62,1.12],[s*1.38,-1.0,2.13]],[.030],6,[.12,.12,.13],4);M.awnB=g;}
 // two washing lines on brackets, one metre: y 0 is the height of the rail
 {const g=G();for(const z of[.24,.46])rod(g,[[-.5,0,z],[.5,0,z]],[.007],3,[.46,.44,.40]);for(const s of[-1,1]){rod(g,[[s*.492,-.02,0],[s*.492,0,.50]],[.008],4,[.30,.31,.33]);rod(g,[[s*.492,-.26,0],[s*.492,-.01,.34]],[.006],4,[.30,.31,.33]);}M.lineB=g;}
 // a wind chime: a disc, six pipes of falling length on threads, a clapper with a small sail
 {const g=G();rod(g,[[0,0,0],[0,-.13,0]],[.0035],3,cord);turned(g,0,0,[[0,-.118],[.075,-.122],[.078,-.140],[0,-.145]],12,wood);for(let i=0;i<6;i++){const a=i/6*2*PI,x=cos(a)*.058,z=sin(a)*.058,L=.20+.055*i;rod(g,[[x,-.14,z],[x,-.20,z]],[.0028],3,cord);turned(g,x,z,[[.0125,-.20-L],[.0125,-.20]],6,[.34,.35,.37],3);}
  rod(g,[[0,-.14,0],[0,-.68,0]],[.0025],3,cord);turned(g,0,0,[[0,-.392],[.030,-.388],[.030,-.372],[0,-.368]],9,wood);box(g,0,-.74,0,.085,.12,.007,[.30,.19,.09],0,.55,1);M.chime=g;}
 // a bird cage with a canary on its swing
 {const g=G(),wire=[.46,.40,.26],n=12,P=(a,r,y)=>[cos(a)*r,y,sin(a)*r];rod(g,[[0,0,0],[0,-.07,0]],[.005],4,iron);turned(g,0,0,[[0,-.565],[.178,-.565],[.190,-.55],[.182,-.525],[0,-.522]],16,[.40,.27,.12]);for(let i=0;i<n;i++){const a=i/n*2*PI;rod(g,[P(a,.168,-.525),P(a,.170,-.27),P(a,.140,-.165),P(a,.075,-.095),P(a,.006,-.068)],[.0052],3,wire);}
  for(const[y,r]of[[-.40,.170],[-.27,.171]]){const L=[];for(let i=0;i<=n*2;i++)L.push(P(i/n*PI,r,y));rod(g,L,[.0050],3,wire);}rod(g,[[-.07,-.11,0],[-.07,-.36,0]],[.003],3,wire);rod(g,[[.07,-.11,0],[.07,-.36,0]],[.003],3,wire);rod(g,[[-.075,-.36,0],[.075,-.36,0]],[.006],4,wood);
  ball(g,.01,-.318,.0,[.036,.040,.055],[.80,.56,.03],9,6,-1);ball(g,.01,-.268,.036,[.025,.025,.026],[.84,.62,.05],8,5,-1);rod(g,[[.01,-.33,-.04],[.01,-.352,-.115]],[.014,.008],4,[.66,.44,.03]);rod(g,[[.01,-.270,.058],[.01,-.274,.076]],[.007,.001],4,[.62,.22,.03]);turned(g,-.09,.06,[[.022,-.52],[.026,-.48],[.02,-.482]],7,[.4,.42,.44],4);M.cage=g;}
 // a brass lantern with six panes of coloured glass on a chain
 {const g=G(),L=(i,r,y)=>[cos(i/6*2*PI)*r,y,sin(i/6*2*PI)*r],C=[[2.6,1.25,.35],[2.3,.42,.16],[2.6,1.25,.35],[.55,1.3,1.05],[2.6,1.25,.35],[1.5,.50,1.35]];rod(g,[[0,0,0],[0,-.24,0]],[.006],4,brass);turned(g,0,0,[[.010,-.235],[.035,-.25],[.115,-.325],[.120,-.335]],6,brass);turned(g,0,0,[[.085,-.60],[.04,-.625],[.012,-.66],[0,-.662]],6,brass);
  for(let i=0;i<6;i++){quad(g,L(i,.086,-.60),L(i,.110,-.335),L(i+1,.110,-.335),L(i+1,.086,-.60),C[i],2);rod(g,[L(i,.090,-.605),L(i,.116,-.33)],[.008],4,brass);const m=[0,1].map(k=>V.mix(L(i,.087,-.60),L(i+1,.087,-.60),k));rod(g,m,[.007],3,brass);}M.lantB=g;}
 // a round paper lantern on its cord, white: its colour comes from the number of the thing
 {const g=G();rod(g,[[0,0,0],[0,-.22,0]],[.004],3,cord);paper(g,0,-.43,0,.215,[1.30,.98,.60]);M.paperB=g;const q=G();rod(q,[[0,0,0],[0,-.22,0]],[.004],3,cord);paper(q,0,-.43,0,.215,[1.9,.42,.15]);M.paperR=q;}
 // a basket on three cords, for a plant that hangs from the ceiling: the earth is at y -.52
 {const g=G();for(let i=0;i<3;i++){const a=i/3*2*PI;rod(g,[[0,0,0],[cos(a)*.155,-.52,sin(a)*.155]],[.0045],3,cord);}turned(g,0,0,[[0,-.68],[.07,-.665],[.13,-.61],[.158,-.535],[.166,-.52],[.150,-.525]],12,[.20,.12,.06]);turned(g,0,0,[[.150,-.525],[0,-.524]],12,earth);M.bask=g;}
 // a radio on a small round table: a wooden box, cloth in front of the speaker, a lit dial, two knobs, a rod up
 {const g=G();turned(g,0,0,[[.16,0],[.15,.02],[.022,.05],[.020,.54],[.19,.56],[.20,.585],[0,.59]],14,[.36,.34,.30]);box(g,0,.705,0,.36,.22,.13,[.27,.10,.04],3,.97,.9);box(g,-.075,.705,.064,.17,.16,.012,[.30,.24,.15]);for(let i=0;i<6;i++)box(g,-.075,.645+i*.024,.071,.165,.005,.004,[.12,.09,.05]);box(g,.095,.745,.064,.12,.055,.012,[2.4,1.5,.55],2);for(const x of[.06,.13])turned(g,x,.075,[[.0,.665],[.018,.668],[.018,.692],[0,.695]],8,brass);rod(g,[[.15,.80,-.03],[.33,1.24,-.05]],[.005,.003],4,[.5,.5,.52],4);rod(g,[[-.14,.815,0],[-.10,.85,0],[.10,.85,0],[.14,.815,0]],[.010],5,iron);M.radio=g;}
 // a brass telescope on three wooden legs, pointed at the moon
 {const g=G();for(let i=0;i<3;i++){const a=i/3*2*PI+.5;rod(g,[[cos(a)*.40,0,sin(a)*.40],[cos(a)*.05,1.06,sin(a)*.05]],[.018,.022],5,wood,0);}turned(g,0,0,[[.05,1.03],[.055,1.10],[.03,1.16]],9,brass,3);const A=[-.20,.98,-.50],B=[.18,1.52,.44],at=t=>V.mix(A,B,t);rod(g,[at(-.10),at(0)],[.020,.024],9,iron);rod(g,[at(0),at(.30)],[.030],12,brass,3);rod(g,[at(.29),at(.32)],[.036],12,brass,3);rod(g,[at(.31),at(.62)],[.037],12,brass,3);rod(g,[at(.61),at(.64)],[.046],12,brass,3);rod(g,[at(.63),at(1)],[.046,.050],14,[.10,.045,.022],3);rod(g,[at(.98),at(1.03)],[.056],14,brass,3);M.scope=g;}
 // a surf board that leans at the wall
 {const g=G(),S=(s)=>(u,v)=>{const t=v,wd=.25*Math.pow(max(0,sin(PI*min(1,t*.93+.05))),.55)*(1-.10*t),x=(u*2-1)*wd,th=.034*Math.sqrt(max(0,1-Math.pow(u*2-1,2)))*Math.sqrt(max(0,sin(PI*min(1,t*.96+.02))));return[s>0?x:-x,2.02*t,s*th+.30*(1-t)+.05*t*t*0+.09*Math.pow(max(0,t-.75)*4,2)*.35];},col=(u,v)=>{const x=abs(u*2-1);return x<.10?[.05,.16,.30]:x<.24?[.62,.60,.55]:x<.36?[.55,.10,.05]:[.60,.57,.50];};for(const s of[1,-1]){const n=20,m=24;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const p=S(s),a=p(i/n,j/m),b=p((i+1)/n,j/m),c=p((i+1)/n,(j+1)/m),d=p(i/n,(j+1)/m);quad(g,a,b,c,d,col((i+.5)/n,(j+.5)/m),3);}}M.surf=g;}
 // a parasol of canvas for a balcony, a metre and a half across
 {const g=G(),n=8;rod(g,[[0,0,0],[0,2.18,0]],[.020],6,[.42,.36,.27]);turned(g,0,0,[[.20,0],[.20,.05],[.04,.10]],12,[.30,.29,.27]);const face=(p,u)=>{const x_=V.cross(V.sub(p[2],p[0]),V.sub(p[3],p[1])),m=V.mul(x_,1/(Math.hypot(...x_)||1)),o=g.v.length/10;p.forEach((q,j)=>g.v.push(...q,...m,...u[j],10));g.I.push(o,o+1,o+2,o,o+2,o+3);};
  const Q=(a,t)=>[cos(a)*.86*t,2.14-.30*t-.05*sin(PI*t),sin(a)*.86*t];for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,s=i&1?1:0;for(let j=0;j<4;j++){const t0=max(.02,j/4),t1=(j+1)/4;face([Q(b,t0),Q(a,t0),Q(a,t1),Q(b,t1)],[[t0,1,s],[t0,0,s],[t1,0,s],[t1,1,s]]);}const A=Q(a,1),B=Q(b,1);face([B,A,[A[0],A[1]-.10,A[2]],[B[0],B[1]-.10,B[2]]],[[1,1,s],[1,0,s],[1,0,s],[1,1,s]]);}M.paraB=g;}
 return M;}
const CAP={bubm:2,skyl:80,bask:60,gbox:1800,awnB:60,lineB:60,chime:80,cage:40,lantB:90,paperB:90,paperR:90,radio:20,scope:12,surf:16,paraB:30,bikeB:16};
// ---- what is where: things = {m place turn scale c}, green = plants as in 39b_v_plants.js, cloth = one mesh of all washing and towels
let LAY=null;function lay(){const T=[],Gr=[],wc=CCLOTH.make(),H=[];
 // the cats on the rails (39e_city_life.js, 39b_k_cats.js) stay in full view: nothing on the rail where they sit and walk
 const cats=[];{const t=BYSTANDERS.to();cats.push([t[0],t[1]-.42,972.0,977.8]);for(const q of CCAT.rails())cats.push(q.walk?[q.at[0],q.at[1],q.z-2.9,q.z+2.9]:[q.at[0],q.at[1],q.z-.6,q.z+.6]);}
 const free=(p,m=.9)=>!cats.some(c=>abs(p[0]-c[0])<1.2&&abs(p[1]-c[1])<.75&&p[2]>c[2]-m&&p[2]<c[3]+m);
 const C=[[.55,.53,.49],[.46,.07,.06],[.06,.13,.32],[.60,.38,.07],[.10,.27,.22],[.54,.26,.29],[.24,.35,.48],[.40,.16,.07],[.30,.10,.30]],white=[.60,.58,.54];
 for(const b of flats()){const id=b.id,R=k=>h(id,k+b.i*.5),pick=(L,k)=>L[R(k)*L.length|0],put=(m,u,o,e,c=R(9),da=0,sx=1,sy=1,sz=1)=>{const p=b.P(u,o,e);T.push({m,x:p[0],y:p[1],z:p[2],a:b.A(u)+da,sx,sy,sz,c,far:b.near?240:300});},
   grow=(k,u,o,e,bl,sx=1,sy=1,sz=1,da=0)=>{const p=b.P(u,o,e);if(!free(p))return;Gr.push([k,p[0],p[1],p[2],b.A(u)+da,sx,sy,sz,h(id,Gr.length%97),h(id,Gr.length%89+3),bl,ROOM,b.near?300:420]);},
   // n boxes side by side on the rail, the middle one at u; what grows in them
   row=(u,n,k,bl,c=.1)=>{for(let j=0;j<n;j++){const x=u+(j-(n-1)/2)*1.05;if(x<.6||x>b.w-.6||!free(b.P(x,b.rail,1.03)))continue;put('gbox',x,b.rail+.15,.95,c);grow(k,x,b.rail+.14,.965,Array.isArray(bl)?bl[j%bl.length]:bl,1,.85+.35*R(j+30));}},
   cloth=(u,w,o,e,hh,shape,c,c2,pat,s)=>free(b.P(u,b.rail,1.03),.5)&&CCLOTH.piece(wc,b.P(u-w/2,o,e),b.P(u+w/2,o,e),hh,shape,c,c2,pat,1000+s*40);
  const w=b.w,mid=w/2,r=R(1),bl=pick([1,1,2,3,4,5,7,2],2),clay=pick([.05,.05,.12,.42,.58,.70,.93],3)/11.31+.0001;
  // ---- on the rail
  const wash=(u,L)=>{put('lineB',u,b.rail+.03,1.00,0,0,L);let x=-L/2+.14;for(let j=0;x<L/2-.3;j++){const q=R(40+j),kind=q<.24?0:q<.42?1:q<.60?2:q<.84?3:4,wd=[.60,.44,1.15,.62,.34][kind],c=C[R(60+j)*C.length|0],c2=R(80+j)<.6?white:C[(R(60+j)*C.length+3|0)%C.length],o=b.rail+(j%3===1?.27:.49);if(x+wd>L/2)break;const xu=u+x+wd/2,s=R(100+j);
     if(kind===0)s<.25?cloth(xu,wd,o,1.0,1.0,6,c,c2,[0,4,5][j%3],s):cloth(xu,wd,o,1.0,.74,1,c,c2,[0,1,3,0][j%4],s);else if(kind===1)cloth(xu,wd,o,1.0,1.0,2,c,c2,0,s);else if(kind===2)cloth(xu,wd,o,1.0,1.15,0,white,c,[5,1,3,4,0][j%5],s);else if(kind===3)cloth(xu,wd,o,1.0,.95,0,c,white,[5,2,1][j%3],s);else for(const e of[-.10,.10])cloth(xu+e,.17,o,1.0,.34,3,c,c2,j%2,s+e);
     x+=wd+.05+.20*R(120+j);}},
   towel=(u,s)=>{const c=C[1+(s*8|0)],q=h(s,3);cloth(u,.72+.2*q,b.rail+.075,1.075,.80+.25*h(s,4),0,q<.5?c:white,q<.5?white:c,[2,1,5,2][h(s,5)*4|0],s);};
  if(b.corner){if(r<.52)row(w/2,Math.max(1,Math.floor((w-.3)/1.12)),R(6)<.75?'gera':'ivy',bl,clay);else if(r<.74)grow('casc',w*(.3+.4*R(5)),b.rail,1.04,R(6)<.7?0:4,.9,1);continue;}
  if(b.near){const pos=.30+.40*R(4);
   if(r<.30)row(w*pos,2+(R(5)*3|0),'gera',R(6)<.25?[bl,3]:bl,clay);
   else if(r<.48){const u=1.1+(w-2.2)*R(5);grow('casc',u,b.rail,1.04,R(6)<.72?0:R(7)<.5?4:3,1,1.0+.35*R(8));if(R(10)<.55)grow('casc',clamp(u+1.25,1,w-.9),b.rail,1.04,R(6)<.72?0:4,.9,.75+.4*R(11));if(R(12)<.5&&w>5)row(u>w/2?1.5:w-1.6,2,'gera',3,clay);}
   else if(r<.60){row(w*pos,2+(R(5)*2|0),'ivy',0,clay);if(R(7)<.5)grow('casc',w*(1-pos),b.rail,1.04,7,.8,.7);}
   else if(r<.74){const L=min(w-1.0,2.3+1.4*R(5)),u=L/2+.4+(w-.8-L)*R(6);wash(u,L);if(w-L>2.6)row(u>w/2?1.2:w-1.2,1,'gera',bl,clay);}
   else if(r<.84){const n=1+(R(5)*2.4|0);for(let j=0;j<n;j++)towel(w*pos+(j-(n-1)/2)*1.05,R(20+j));if(w>5)row(pos<.5?w-1.6:1.6,2,'gera',bl,clay);}
   else if(r<.93)row(mid,min(5,w/1.05-.4|0),'gera',R(6)<.5?[1,3]:[2,5],clay);
   // ---- a sail of canvas from the slab above
   if(R(13)<.17&&b.i<11){const W=min(w-.5,3.4);let dye=R(15);while((dye*11.73)%1<.38)dye=(dye+.029)%1;/* striped, never a plain white sheet */put('awnB',mid+(w-W)*.3*(R(14)-.5),0,b.fh-.26,dye,0,W/3,1,(b.o+1.0)/2.15);}
   // ---- under the slab above
   const top=b.fh-.25,o=min(b.o*.74,b.o-.16);
   if(R(16)<.20)put('chime',.7+(w-1.4)*R(17),o,top);if(R(18)<.13){put('cage',.8+(w-1.6)*R(19),o,top,R(20),R(21)*6);}
   if(R(22)<.16){const u=.8+(w-1.6)*R(23);put('lantB',u,o,top,R(24),R(25)*6);H.push([...b.P(u,o,top-.46),.8,.55,.27,.09]);}
   else if(R(22)<.32){const u=1+(w-2.6)*R(23),n=2+(R(24)*2|0),red=R(25)<.4;for(let j=0;j<n;j++){const e=top+.06*j;put(red?'paperR':'paperB',u+j*.62,o,e,R(j+26));H.push([...b.P(u+j*.62,o,e-.43),.9,...(red?[.42,.11,.05]:[.36,.27,.15])]);}}
   if(R(27)<.17){const u=1+(w-2)*R(28);put('bask',u,o*.85,top);const p=b.P(u,o*.85,top-.52);for(const e of[0,PI])Gr.push(['ivy',p[0],p[1],p[2],b.A(u)+e,.30,.62*(.7+.6*R(29)),.95,R(30),R(31)+e*.1,0,ROOM,240]);Gr.push(['shrub',p[0],p[1]-.10,p[2],0,.42,.42,.42,R(30),R(31),pickb(R(32)),ROOM,240]);}}
  else{if(r<.34)row(mid+(R(4)-.5)*w*.4,2+(R(5)*3|0),'gera',bl,clay);else if(r<.52)grow('casc',1+(w-2)*R(5),b.rail,1.04,R(6)<.7?0:4,1.1,1.1);else if(r<.62)row(mid,2,'ivy',0,clay);else if(r<.72){const L=min(w-1,3);wash(mid,L);}}}
 // placed by hand where the house on the left passes closest (its floors 3 to 7): a bicycle hung on the rail, a radio, a surf board, a telescope that looks at the moon, a parasol
 {const q=CEVT.place().A;if(q){const s=Math.sign(sin(q.rot)),set=(m,i,z,o,e,a,c,k=1)=>q.bal[i]&&T.push({m,x:q.x+s*(q.d/2+o),y:q.y+q.bal[i][0]+e,z,a,sx:k,sy:k,sz:k,c,far:280});
  set('scope',6,950.1,.80,0,2.22,.3);set('radio',4,937.2,.44,0,s*PI/2+.2,.5);set('surf',5,943.9,.03,0,s*PI/2,.7);set('paraB',7,949.3,.90,0,.4,.2);set('bikeB',3,948.3,q.bal[3][1]*.95+.30,.10,0,.05);}}
 // window boxes on the sills of the old houses
 for(const w of flats().sills){const id=w.id;if(h(id,1)>.40||w.q.z<700&&h(id,2)<.5)continue;const p=w.P(.27,1.09),c=[.05,.05,.42,.70][h(id,3)*4|0]/11.31+.0001,k=min(1.25,w.w+.12);T.push({m:'gbox',x:p[0],y:p[1],z:p[2],a:w.a,sx:k,sy:1,sz:1,c,far:300});Gr.push([h(id,4)<.84?'gera':'ivy',p[0],p[1]+.01,p[2],w.a,k,.8+.3*h(id,5),1,h(id,6),h(id,7),[1,1,2,3,4][h(id*0+w.q.seed,8+w.j)*5|0],ROOM*.55,420]);}
 return LAY={T,Gr,H,cloth:new CCLOTH.Cloth(wc)};}
// the lists of one picture: TB holds the things, plants go to the trees, a little glow round the lanterns
function list(TB,X,vis,d2,Ha){const L=LAY||lay(),fade=(d,c)=>1-sstep(c*.85,c,d);for(const k in TB)TB[k].n=0;
 for(const q of L.T){const d=d2(q.x,q.y,q.z);if(d>q.far||!vis([q.x,q.y,q.z],2.4))continue;const k=fade(d,q.far);TB[q.m].add(q.x,q.y,q.z,q.a,q.sx*k,q.sy*k,q.sz*k,q.c);}
 for(const q of L.Gr){const d=d2(q[1],q[2],q[3]);if(d>q[12]||!vis([q[1],q[2],q[3]],1.6))continue;const k=fade(d,q[12]);CTREE.put(q[0],q[1],q[2],q[3],q[4],q[5]*k,q[6]*k,q[7]*k,q[8],q[9],q[10],q[11],d);}
 for(const q of L.H)if(vis([q[0],q[1],q[2]],1)&&d2(q[0],q[1],q[2])<260)Ha.add(q[0],q[1],q[2],q[3],q[4],q[5],q[6],1);}
return{flats,models,CAP,lay,list,cloth:()=>(LAY||lay()).cloth,reset:()=>{FL=LAY=null;}};})();
