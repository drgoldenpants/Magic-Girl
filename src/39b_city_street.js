// ---------- the city: the life of the streets (roads, lamps, traffic, trees, the square, shops, flowers, animals) ----------
// Everything invented. Static things are laid out once from CITY.plan(); whatever moves is a pure function of the picture number.
// Not drawn here: the start straight x = 0 (39d), the houses (39c), ground, sea and quays (39a).
(()=>{
const S={};
// the square before the grand building; the building itself (houses) belongs to x 96..134, z -20..100, front to the west
S.SQ={x0:16,x1:92,z0:-70,z1:150,palace:{x:115,z:40,w:110,d:36}};
// height of the ground as the plain ground mesh has it (8 m grid), so that nothing sinks into it
const gy=(x,z)=>{const s=8,i=Math.floor((x-CITY.X0)/s),j=Math.floor((z-CITY.Z0)/s),x0=CITY.X0+i*s,z0=CITY.Z0+j*s,u=(x-x0)/s,v=(z-z0)/s,H=CITY.H,
 h=u+v<1?H(x0,z0)*(1-u-v)+H(x0+s,z0)*u+H(x0,z0+s)*v:H(x0+s,z0+s)*(u+v-1)+H(x0,z0+s)*(1-u)+H(x0+s,z0)*(1-v);return max(h,H(x,z));};
const rnd=(a,b)=>a+(b-a)*S.R();
// ---- meshes: position 3, normal 3, colour 3, part 1. part: 0 lit, 1 leaves, 2 glows, 3 paint (instance colour), 4 glass, 5 cloth (instance colour), 6 flag, 7 awning stripes
const G=()=>({v:[],I:[]});
const vert=(g,p,n,c,m)=>{g.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],m);return g.v.length/10-1;};
const quad=(g,a,b,c,d,col,m=0)=>{const x_=V.cross(V.sub(c,a),V.sub(d,b)),l=Math.hypot(...x_),n=l>1e-9?V.mul(x_,1/l):[0,1,0],i=[a,b,c,d].map(p=>vert(g,p,n,col,m));g.I.push(i[0],i[1],i[2],i[0],i[2],i[3]);};
const tri=(g,a,b,c,col,m=0)=>{const x_=V.cross(V.sub(b,a),V.sub(c,a)),l=Math.hypot(...x_),n=l>1e-9?V.mul(x_,1/l):[0,1,0],i=[a,b,c].map(p=>vert(g,p,n,col,m));g.I.push(...i);};
// box from its middle and size; taper shrinks the top (x, z), lean shifts it in z
const box=(g,x,y,z,w,h,d,col,m=0,tx=1,tz=1,lean=0)=>{const P=(i,j,k)=>[x+i*w/2*(j>0?tx:1),y+j*h/2,z+k*d/2*(j>0?tz:1)+(j>0?lean:0)],q=(a,b,c,e)=>quad(g,P(...a),P(...b),P(...c),P(...e),col,m);
 q([-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]);q([1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]);q([1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]);q([-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]);q([-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]);};
// a ring of n sides from radius r0 at y0 to r1 at y1
const tube=(g,x,z,y0,y1,r0,r1,n,col,m=0,x1=x,z1=z)=>{for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI;quad(g,[x+cos(b)*r0,y0,z+sin(b)*r0],[x+cos(a)*r0,y0,z+sin(a)*r0],[x1+cos(a)*r1,y1,z1+sin(a)*r1],[x1+cos(b)*r1,y1,z1+sin(b)*r1],col,m);}};
const blob=(g,x,y,z,rx,ry,rz,nu,nv,col,R)=>{const P=[];for(let j=0;j<=nv;j++){const t=-PI/2+j/nv*PI;for(let i=0;i<nu;i++){const a=i/nu*2*PI,k=j&&j<nv?.82+.36*R():1;P.push([x+cos(a)*cos(t)*rx*k,y+sin(t)*ry*k,z+sin(a)*cos(t)*rz*k]);}}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*nu+i,b=j*nu+(i+1)%nu,c=b+nu,d=a+nu,s=.8+.4*R();quad(g,P[a],P[d],P[c],P[b],col.map(v=>v*s),1);}};
// ---- instanced things whose list is made anew for every picture: A = place and turn, B = width, height, depth scale and colour seed, C = place a moment before
// The same thing for the distance, simpler but of the same size and colour: its corners are gathered in a grid of `cell` metres (the outermost stay where they are), every face keeps its own light, colour and kind.
// Long thin parts (posts, rods) stay as they are in the first step and are left out in the second, where they are finer than a third of a pixel
const coarse=(g,cell,thin)=>{const v=g.v,n=v.length/10,lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9],C=new Map(),id=new Int32Array(n),P=[],F=new Map(),out=G();for(let i=0;i<n;i++)for(let k=0;k<3;k++){lo[k]=min(lo[k],v[i*10+k]);hi[k]=max(hi[k],v[i*10+k]);}
 for(let i=0;i<n;i++){const o=i*10,key=Math.round((v[o]-lo[0])/cell)+','+Math.round((v[o+1]-lo[1])/cell)+','+Math.round((v[o+2]-lo[2])/cell);let c=C.get(key);if(c===undefined){c=P.length;C.set(key,c);P.push([0,0,0,0,null,null,null]);}id[i]=c;}
 const at=i=>[v[i*10],v[i*10+1],v[i*10+2]],area=(a,b,c)=>Math.hypot(...V.cross(V.sub(b,a),V.sub(c,a)))/2;
 for(let t=0;t<g.I.length;t+=3){const q=[g.I[t],g.I[t+1],g.I[t+2]],A=area(...q.map(at))+1e-7;for(const i of q){const p=P[id[i]];for(let k=0;k<3;k++){const x=v[i*10+k];p[k]+=x*A;if(x<lo[k]+cell*.02)p[4+k]=lo[k];else if(x>hi[k]-cell*.02)p[4+k]=hi[k];}p[3]+=A;}}
 const pos=P.map(p=>[0,1,2].map(k=>p[4+k]??p[k]/(p[3]||1)));
 for(let t=0;t<g.I.length;t+=3){const q=[g.I[t],g.I[t+1],g.I[t+2]],c=q.map(i=>id[i]),O=q.map(at),A=area(...O);if(A<1e-9)continue;let X=c.map(i=>pos[i]),key=c.slice().sort((a,b)=>a-b).join();
  if(c[0]===c[1]||c[1]===c[2]||c[0]===c[2]){const l=max(V.len(V.sub(O[0],O[1])),V.len(V.sub(O[1],O[2])),V.len(V.sub(O[0],O[2])));if(!thin||l<cell*2.2)continue;X=O;key='t'+t;}
  const m=v[q[0]*10+9],N=[0,1,2].map(k=>q.reduce((s,i)=>s+v[i*10+3+k],0)),col=q.map(i=>[v[i*10+6],v[i*10+7],v[i*10+8]]);let f=F.get(key);if(!f)F.set(key,f={A:0,W:{},X});const w=f.W[m]||(f.W[m]={A:0,c:[0,0,0],best:0});w.A+=A;for(let k=0;k<3;k++)w.c[k]+=A*(col[0][k]+col[1][k]+col[2][k])/3;if(A>w.best){w.best=A;w.N=N;w.col=col;w.X=X;}f.A+=A;}
 for(const f of F.values()){let m=0,w=null;for(const k in f.W)if(!w||f.W[k].A>w.A){w=f.W[k];m=+k;}const l=Math.hypot(...w.N)||1,N=w.N.map(x=>x/l),uv=m>=8&&m<=11||m>=13,c=w.c.map(x=>x/w.A);let X=w.X,U=w.col;if(V.dot(V.cross(V.sub(X[1],X[0]),V.sub(X[2],X[0])),N)<0){X=[X[0],X[2],X[1]];U=[U[0],U[2],U[1]];}
  for(let k=0;k<3;k++)out.I.push(vert(out,X[k],N,uv?U[k]:c,m));}
 return out;};
// instanced things. far: with two simpler shapes for the distance; each instance takes the one whose grid is as fine as a pixel of the finished film
class Things{constructor(g,max,far=0){this.d=new Float32Array(max*12);this.max=max;this.n=0;this.rad=0;this.top=0;for(let i=0;i<g.v.length;i+=10){this.rad=Math.max(this.rad,Math.hypot(g.v[i],g.v[i+2]));this.top=Math.max(this.top,g.v[i+1]);}this.L=[g];if(far)this.L.push(coarse(g,CELL[0],1),coarse(g,CELL[1],0));this.L=this.L.map((g,l)=>{CITYCALM.sized(g);const q={ni:g.I.length,n:0,d:l||far?new Float32Array(max*12):this.d};q.vao=gl.createVertexArray();gl.bindVertexArray(q.vao);const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.v),gl.STATIC_DRAW);
  [3,3,3,1].reduce((o,s,l)=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,40,o*4);return o+s;},0);
  q.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q.ib);gl.bufferData(gl.ARRAY_BUFFER,max*48,gl.DYNAMIC_DRAW);for(let k=0;k<3;k++){const l=4+k;gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,48,k*16);gl.vertexAttribDivisor(l,1);}
  const eb=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(g.I),gl.STATIC_DRAW);gl.bindVertexArray(null);return q;});}
 add(x,y,z,yaw,sx,sy,sz,seed,px=x,py=y,pz=z){if(this.n>=this.max)return;if(CHIDE.on&&CHIDE.hid(x,y+this.top*sy,z,this.rad*max(sx,sz)))return;this.d.set([x,y,z,yaw,sx,sy,sz,seed,px,py,pz,0],this.n*12);this.n++;}
 draw(){if(!this.n)return;const D=this.d,L=this.L,E=Things.eye;if(L.length<2)L[0].n=this.n;else{for(const q of L)q.n=0;for(let i=0,o=0;i<this.n;i++,o+=12){const w=Math.hypot(D[o]-E[0],D[o+1]-E[1],D[o+2]-E[2]),q=L[w<Things.q*CELL[0]?0:w<Things.q*CELL[1]?1:2],e=q.d,b=q.n++*12;for(let k=0;k<12;k++)e[b+k]=D[o+k];}}
  for(const q of L){if(!q.n||!q.ni)continue;gl.bindVertexArray(q.vao);gl.bindBuffer(gl.ARRAY_BUFFER,q.ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,q.d,0,q.n*12);gl.drawElementsInstanced(gl.TRIANGLES,q.ni,gl.UNSIGNED_INT,0,q.n);}}}
const CELL=[.22,.5];
// how far off a thing is still drawn: until it is less than two pixels high in the finished film; there, and not before, it sinks away
const CUT={bollard:320,bench:420,bin:380,bike:320,cafe:900,kiosk:1300,shop:1400,awning:900,planter:520,steps:480,arbor:1100,ghouse:1100,stall0:1100,stall1:1100,stall2:1100,stall3:1100,barrow:600,tub:420,wall:1000,escal:1000,hedge:900,bed:700,signalR:420,signalG:420,signA:380,signB:380,busstop:900,fountain:1400,carousel:1600,grate:240,crate:300,wallLamp:300,car:1100,scooter:500,pot:360,lant:360,pigSit:110,cat:190,tree:2600};
Things.eye=[0,0,0];Things.q=686;
// ---- the shapes
const dark=[.018,.018,.022],steel=[.10,.11,.13],stone=[.36,.33,.28],bark=[.09,.065,.045],leaf=[.035,.10,.045],warm=[5.2,3.0,1.35];
function models(){const R=rng(9119),M_={};
 // cars, the bus and the scooter: 39b_c_cars.js
 Object.assign(M_,CCARS.models());
 // what stands about in the streets where nobody walks: a big floor lantern (pots and crates of flowers: 39b_v_plants.js)
 {const g=G();box(g,0,.04,0,.36,.08,.36,dark);for(const x of[-.15,.15])for(const z of[-.15,.15])box(g,x,.34,z,.03,.56,.03,dark);tube(g,0,0,.08,.30,.055,.05,6,[.8,.74,.6]);tube(g,0,0,.10,.56,.12,.12,6,[2.6,1.6,.7],2);tube(g,0,0,.62,.80,.26,.05,4,dark);tube(g,0,0,.80,.90,.015,.015,4,steel);M_.lant=g;}
 // trees: 39b_t_trees.js
 // the dark core of a hedge, one metre each way
 {const g=G();box(g,0,.485,0,.94,.97,1,[.010,.030,.013],1,.96,1);M_.hedge=g;}
 // the lamp of the walking street: a cast iron post with a foot, rings and leaves, a lantern on top and one on each arm
 M_.lampW=CWALK.lamp();
 // café tables, shop fronts and awnings: 39b_d_shops.js
 Object.assign(M_,CSHOPS.models());
 // stalls, awnings, wall lanterns, street lamps: 39b_wm_market.js
 Object.assign(M_,CMARKET.models());
 // a big wheel (radius 11 about its hub) and a carousel
 {const g=G(),n=16;for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,c=[[3,.5,.6],[3,2,.6],[.5,1.8,3],[1,2.6,1]][i%4];for(const z of[-.7,.7]){const P=(t,r)=>[cos(t)*r,sin(t)*r,z];quad(g,P(a,11),P(b,11),P(b,10.8),P(a,10.8),c,2);/* the cables: 39b_w_wheel.js */}}M_.wheel=g;
  const q=G();box(q,0,0,0,1.3,1.1,1.2,[1,1,1],5,1.2,1.1);box(q,0,.1,0,1.45,.45,1.3,warm,2);box(q,0,.72,0,1.6,.12,1.4,[.3,.05,.05]);M_.cabin=q;
  const t=G();for(const s of[-1,1])for(const z of[-1.5,1.5])tube(t,s*6,z,-15,0,.28,.2,6,steel,0,0,z);box(t,0,0,0,.6,.6,3.4,steel);M_.stand_=t;}
 {const g=G();tube(g,0,0,0,.5,5,5,20,[.35,.05,.07]);tube(g,0,0,.5,.52,5,.1,20,[.6,.45,.2]);tube(g,0,0,.5,4.4,.5,.5,8,[2.6,1.7,.7],2);for(let i=0;i<12;i++){const a=i/12*2*PI,x=cos(a)*3.9,z=sin(a)*3.9,y=1.2+.35*(i&1);tube(g,x,z,.5,4,.04,.04,4,[.7,.55,.2]);box(g,x,y,z,.45,.55,1.1,[[.8,.8,.75],[.7,.1,.1],[.1,.3,.6]][i%3]);box(g,x,y+.45,z+.45,.22,.55,.3,[.75,.72,.68]);}
  tube(g,0,0,3.9,4.4,5.3,5.3,20,[2.4,1.3,.45],2);{// its roof: striped cloth on a curve like a bell, ribs, a scalloped border, a small crown
   const N=24,Q=[[5.4,4.4],[4.35,4.72],[3.1,5.25],[1.75,6.05],[.62,6.75]],P=(a,r,y)=>[cos(a)*r,y,sin(a)*r],W=[.50,.44,.34],R_=[.34,.035,.05];for(let i=0;i<N;i++){const a=i/N*2*PI,b=(i+1)/N*2*PI,m=(a+b)/2,c=i&1?W:R_;for(let j=0;j<4;j++){const[r,y]=Q[j],[r1,y1]=Q[j+1];quad(g,P(b,r,y),P(a,r,y),P(a,r1,y1),P(b,r1,y1),c);}
    quad(g,P(m,5.44,3.72),P(a,5.44,3.92),P(a,5.44,4.42),P(m,5.44,4.42),c);quad(g,P(b,5.44,3.92),P(m,5.44,3.72),P(m,5.44,4.42),P(b,5.44,4.42),c);}
   for(let i=0;i<12;i++){const a=i/12*2*PI;for(let j=0;j<4;j++){const[r,y]=Q[j],[r1,y1]=Q[j+1];tube(g,cos(a)*r,sin(a)*r,y+.03,y1+.03,.05,.05,4,[.62,.44,.16],0,cos(a)*r1,sin(a)*r1);}}
   tube(g,0,0,6.7,7.0,.70,.70,12,[.62,.44,.16]);tube(g,0,0,7.0,7.7,.74,.08,12,R_);}tube(g,0,0,7.7,8.2,.07,.02,6,warm,2);M_.carousel=g;}
 // a flight of steps, one metre of the way up (z)
 {const g=G();for(let i=0;i<3;i++)box(g,0,.06+i*.01,-.33+i*.333,2.2,.16,.34,i&1?stone:[.52,.48,.40]);for(const x of[-1.15,1.15])box(g,x,.55,0,.07,.07,1,steel);M_.steps=g;}
 // pots, planters, beds, the barrow and the garden wall: 39b_v_plants.js (what grows in them is drawn with the trees)
 // furniture of the streets: 39b_f_furniture.js
 Object.assign(M_,CFURN.models(),CGARD.models({G,box,tube,quad,blob}));Object.assign(M_,CPLANT.boxes({G,box,quad}));
 // beside her way: a cat on a window ledge (the head turns by itself), pigeons with wings up, level, down and folded, a hat
 {const g=G(),st=[.42,.36,.30];box(g,0,-.09,0,.75,.18,1.7,st);box(g,.05,-.32,0,.5,.28,1.2,st,0,1.3,1.1);box(g,-.08,.16,-.6,.3,.32,.3,[.30,.08,.04],0,1.2,1.2);const Q_=rng(5);for(let i=0;i<14;i++)blob(g,-.08+Q_()*.2-.1,.36+Q_()*.16,-.6+Q_()*.2-.1,.07,.07,.07,4,2,i%3?leaf:[.7,.05,.1],Q_);
  box(g,.36,.55,0,.05,1.1,1.5,[1.25,.8,.38],2);for(const z of[-.76,0,.76])box(g,.33,.55,z,.06,1.15,.07,[.55,.5,.44]);box(g,.33,1.13,0,.08,.09,1.62,[.55,.5,.44]);M_.ledge=g;}
 // fountains: 39b_wf_fountain.js
 M_.fountain=CFOUNT.model();
 // steps with a lit glass roof (an escalator up the hill), one metre long along +z
 {const g=G();box(g,0,.12,0,2.4,.24,1,stone);for(const s of[-1,1]){box(g,s*1.15,.75,0,.08,1.0,1,steel);box(g,s*1.05,1.28,0,.06,.07,1,[1.6,2.3,3.0],2);}box(g,0,2.9,0,2.5,.08,1,[.16,.22,.32],4);box(g,0,2.84,0,.16,.04,1,warm,2);M_.escal=g;}
 return M_;}
// ---- lay everything out once
function layout(){const P=CITY.plan(),R=S.R=rng(5150),lamps=[],lampsW=[],trees=[],fix=[],halos=[],cars=[],parked=[],ppl=[],Q=S.SQ,EX=CITY.EX,LT=CLITE,LC=LT.LC,mul=(c,f)=>c.map(v=>v*f);LT.clear();S.wetL=[];
 // where roads cross: distance along each road to the nearest such place
 const cell=new Map(),key=(x,z)=>(Math.floor(x/16)+200)*1000+Math.floor(z/16)+200;P.roads.forEach((r,i)=>r.p.forEach(p=>{const k=key(p.x,p.z);(cell.get(k)||cell.set(k,[]).get(k)).push([p.x,p.z,i,r.w]);}));
 const near=(x,z,me,extra)=>{for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const q of cell.get(key(x+a*16,z+b*16))||[])if(q[2]!==me&&(q[0]-x)**2+(q[1]-z)**2<(q[3]+extra)**2)return true;return false;};
 P.roads.forEach((r,i)=>{const J=r.p.map(p=>near(p.x,p.z,i,1.5)?0:1e3);for(let k=1;k<J.length;k++)J[k]=min(J[k],J[k-1]+3);for(let k=J.length-2;k>=0;k--)J[k]=min(J[k],J[k+1]+3);r.J=J;r.pw=r.kind==='boulevard'?r.w+4.6:r.kind==='canyon'?r.w+4.2:r.w+2.6;});
 const at=(r,s,lat)=>{const k=clamp(s/r.len*(r.p.length-1),0,r.p.length-1.001),i=k|0,t=k-i,a=r.p[i],b=r.p[i+1],tx=mix(a.tx,b.tx,t),tz=mix(a.tz,b.tz,t);return[mix(a.x,b.x,t)-tz*lat,mix(a.z,b.z,t)+tx*lat,tx,tz,r.J[t<.5?i:i+1]];};S.at=at;
 const inSq=(x,z)=>x>Q.x0&&x<Q.x1&&z>Q.z0&&z<Q.z1;
 const dry=(x,z)=>CITY.d(x,z)>2&&!(abs(x)<14&&z<430&&z>-1170);
 const halo=(x,y,z,r,c,k=0)=>halos.push(x,y,z,r,c[0],c[1],c[2],k);
 // a street lamp: the light itself, the damp air round it, its light on the ground
 const lampLight=(x,y,z,h,k=1)=>{halo(x,y+h,z,1.1,[2.9*k,1.85*k,.88*k]);halo(x,y+h,z,2.6,[.11,.062,.024],1);LT.point(x,z,h,mul(LC.lamp,1.25*k),h*4.6);};
 P.roads.forEach((r,i)=>{if(r.kind==='straight')return;const blvd=r.kind==='boulevard',canyon=r.kind==='canyon';
  // lamps, one side and the other in turn (the pools of light on the road are drawn from the same rule)
  for(let k=0,s=12;s<r.len&&!canyon;k++,s+=24){for(const side of blvd?[1,-1]:[k&1?-1:1]){const[x,z,tx,tz]=at(r,s,side*(r.w+.7));if(!dry(x,z)||near(x,z,i,.5))continue;const nx=tz*side,nz=-tx*side,y=gy(x,z);
    lamps.push([x,y,z,Math.atan2(nx,nz)]);lampLight(x+nx*1.1,y,z+nz*1.1,5.9);}}
  // trees: palms on the boulevard and the quays, plane trees in the streets, cypresses on the way up
  const step=blvd?13:r.kind==='quay'?14:r.kind==='up'?17:canyon?0:21;
  if(step)for(let s=6;s<r.len;s+=step*rnd(.85,1.2))for(const side of blvd||r.kind==='quay'?[1,-1]:[R()<.5?1:-1]){if(!blvd&&r.kind!=='quay'&&R()<.35)continue;const[x,z]=at(r,s,side*(r.w+(blvd?2.6:1.3)));if(!dry(x,z)||near(x,z,i,2)||inSq(x,z))continue;
    const t=blvd||r.kind==='quay'?'palm':r.kind==='up'?'cypress':R()<.6?'plane':R()<.5?'cypress':'pine';trees.push({t,x,y:gy(x,z),z,a:R()*7,s:rnd(.8,1.15),c:R()});}
  if(blvd)for(let s=12.5;s<r.len;s+=13){const[x,z,tx,tz]=at(r,s,0);if(!near(x,z,i,3)&&dry(x,z)){fix.push({m:'hedge',x,y:gy(x,z),z,a:Math.atan2(tx,tz),sx:.8,sy:.6,sz:7,c:R()});if(R()<.4)fix.push({m:'bed',x,y:gy(x,z)+.45,z,a:Math.atan2(tx,tz),sx:1,sy:1,sz:5,c:R()});}}
  // traffic
  if(!canyon&&r.kind!=='up'){const lanes=blvd?[[2.6,19],[5.2,27],[-2.6,19],[-5.2,27]]:[[r.w*.46,30],[-r.w*.46,30]];for(const[lat,gap]of lanes){const dir=lat>0?1:-1,v=blvd?rnd(12,16):rnd(7,10);
     for(let s=R()*gap;s<r.len;s+=gap*rnd(.6,1.5)){const q=R();cars.push({r,s,lat:blvd&&lat>0?lat:lat,dir,v,m:q<.45?'sedan':q<.66?'sport':q<.82?'taxi':q<.88&&abs(lat)>3?'bus':q<.94?'sedan':'sport',c:R()});}}}
  if(blvd)for(const lat of[5.2,-5.2])for(let s=R()*300;s<r.len;s+=rnd(330,520)){const c=R();for(let k=0;k<3;k++)cars.push({r,s:s+k*11.3,lat,dir:lat>0?1:-1,v:13,m:'bus',c:.34,tram:1});}
  else if(r.kind==='up')for(let s=R()*60;s<r.len;s+=rnd(50,130)){const dir=R()<.5?1:-1;cars.push({r,s,lat:dir*2.2,dir,v:rnd(5,8),m:R()<.6?'sedan':'sport',c:R()});}
  // parked cars along the kerb
  if(!blvd&&!canyon)for(let s=R()*40;s<r.len;s+=rnd(6,30)){const side=R()<.5?1:-1,[x,z,tx,tz,j]=at(r,s,side*(r.w-.85));if(j<8||!dry(x,z))continue;parked.push({x,y:gy(x,z),z,a:Math.atan2(tx*side,tz*side),m:R()<.55?'sedan':R()<.6?'sport':R()<.7?'taxi':'scooter',c:R()});}
  // people on the pavements
  if(!canyon&&r.kind!=='up')for(let s=R()*10;s<r.len;s+=rnd(3,blvd||r.kind==='quay'?9:22)){const lat=(R()<.5?1:-1)*(r.w+rnd(1.4,r.pw-r.w-.2)),n=R()<.6?1:R()<.7?2:3;const walk=R()<.6;for(let k=0;k<n;k++)ppl.push({r,s:s+rnd(-.6,.6),lat:lat+k*.55-.3,v:walk?rnd(.9,1.5)*(R()<.5?1:-1):0,a:R()*7,c:R()});}
  // bus stops, kiosks
  if(blvd||r.kind==='quay')for(let s=40;s<r.len;s+=rnd(110,170)){const side=R()<.5?1:-1,[x,z]=at(r,s,side*(r.w+3.2));if(dry(x,z)&&!near(x,z,i,2.5)&&!inSq(x,z)){fix.push({m:'kiosk',x,y:gy(x,z),z,a:R()*7,sx:1,sy:1,sz:1,c:R()});halo(x,gy(x,z)+1.5,z,2.4,[.12,.07,.028],1);LT.point(x,z,2.2,mul(LC.shop,.9),8);}}
 });
 // ---- the foot of the houses: shop fronts, awnings, cafes (all houses near the way, fewer far off)
 for(const q of P.lots){if(q.near>330||q.type===4)continue;const c=cos(q.rot),s=sin(q.rot),n=Math.max(1,Math.floor((q.w-1)/4)),canyon=q.row==='canyon',col=R();
  for(let i=0;i<n;i++){const u=(i-(n-1)/2)*4,x=q.x+c*u+s*(q.d/2+.02),z=q.z-s*u+c*(q.d/2+.02),y=gy(x,z);if(!canyon&&R()<.18)continue;const cs=R(),cool=(cs*7.31)%1>.72;fix.push({m:'shop',x,y,z,a:q.rot,sx:1,sy:1,sz:1,c:cs});if(canyon||q.near<120){const k_=cool?[.42,.50,.62]:[.86,.52,.22],f_=.55+.6*((cs*31.7)%1);for(const e of[-.85,.85])S.wetL.push([x+s*1.2+c*e,gy(x+s*1.2,z+c*1.2)-.05,z+c*1.2-s*e,2.3,...k_.map(v=>v*f_),0, 0,0,0,.62]);}LT.pane(x+s*.1,z+c*.1,s,c,3.3,2.7,mul(cool?LC.cool:LC.shop,(canyon?.80:.62)*(.65+.7*((cs*31.7)%1))),9);
   if(R()<(canyon?.7:.45))fix.push({m:'awning',x,y,z,a:q.rot,sx:1,sy:1,sz:1,c:canyon?R():col});
   const out=(o,du)=>[q.x+c*(u+du)+s*(q.d/2+o),q.z-s*(u+du)+c*(q.d/2+o)];
   if(R()<(canyon?.0:.14)){const[a,b]=out(2.5,0);fix.push({m:'cafe',x:a,y:gy(a,b),z:b,a:q.rot,sx:1,sy:1,sz:1,c:R()});for(const d of[-.72,.72])if(R()<.8){const[e,f]=out(2.5,d);ppl.push({x:e,y:gy(e,f)-.42,z:f,a:q.rot+(d<0?1.57:-1.57),c:R(),v:0});}}
   else if(R()<(canyon?.45:.12)){const[a,b]=out(.7,1.7);fix.push({m:'planter',x:a,y:gy(a,b),z:b,a:q.rot,sx:1,sy:1,sz:1,c:R()});}
   // goods in front of the shops of the walking street, close to the wall
   if(canyon&&R()<.42&&abs(z-EX[1])>5){const[e,f]=out(.62,rnd(-1.2,.2));fix.push({m:'crate',x:e,y:gy(e,f),z:f,a:q.rot,sx:1.25,sy:1.35,sz:1.1,c:R()});}}}
 // beside the manhole the plan keeps the houses low or leaves them out: kiosks, planters and trees there
 for(const s of[-1,1])for(let z=772;z<1186;z+=3.6){const x=EX[0]+s*(8.6+R()*.8);if(P.lots.some(q=>q.row==='canyon'&&(q.x-EX[0])*s>0&&abs(q.z-z)<q.w/2+1.5)||Math.hypot(x-EX[0],z-EX[1])<6||near(x,z,P.roads.findIndex(r=>r.kind==='canyon'),2))continue;const y=gy(x,z),q=R(),a=-s*PI/2;
  if(q<.12){fix.push({m:'kiosk',x,y,z,a,sx:.8,sy:.85,sz:.8,c:R()});LT.point(x,z,2.0,mul(LC.shop,.8),7);}else if(q<.6)fix.push({m:'planter',x,y,z,a,sx:1.6,sy:1.3,sz:1.4,c:R()});else trees.push({t:'cypress',x:x+s*1.2,y,z,a:R()*7,s:rnd(.8,1),c:R()});}
 // ---- the walking street: its strings of lights, stalls, terraces, lamps and trees are laid out in 39b_w_walk.js
 const flags=G(),bunt=CCLOTH.make();
 // banners hanging from brackets at the walls, each with an emblem of its own
 for(let z=780,k=0;z<1180;z+=9.5,k++)for(const s of[-1,1]){if(abs(z-EX[1])<8||(k+(s>0))%3===0)continue;const x=EX[0]+s*9.6,y=gy(x,z)+rnd(8.6,10.4),c=[[.40,.03,.06],[.03,.10,.30],[.03,.20,.17],[.45,.22,.02],[.22,.04,.24]][(k*3+(s>0?1:0))%5],gold=[.75,.55,.14];
  box(flags,x,y+.08,z,1.7,.07,.07,steel);for(const e of[-.84,.84])box(flags,x+e,y+.08,z,.1,.13,.13,gold);CCLOTH.piece(bunt,[x-.65,y,z],[x+.65,y,z],4.15,5,c,gold,6,k*3+(s>0?1:0)+.3);}
 // shop signs on brackets, each a colour and a mark of its own; 39c's shader lights the walls round them by the same rule
 for(let k=0;k<31;k++)for(const s of[-1,1]){const z=784.5+13*k+(s<0?6.5:0);if(abs(z-EX[1])<8||z>1180)continue;const x=EX[0]+s*9.3,y=gy(x,z)+6.2,q=(k*2+(s>0?1:0))%5,c=[[2.6,.35,.75],[.25,1.9,1.7],[2.8,1.45,.25],[1.25,.55,2.7],[.35,.95,2.8]][q],w=[1.8,1.7,1.5];
  box(flags,x+s*.55,y+.8,z,1.3,.06,.06,steel);for(const e of[-.3,.3])box(flags,x+e,y+.755,z,.02,.07,.02,steel);CMARKET.sign(flags,x,y,z,c,w,k*5+q+(s>0?3:0));
  halo(x,y,z,1.9,c.map(v=>v*.045),1);LT.point(x,z,5.6,c.map(v=>v*.085),12);S.wetL.push([x,gy(x,z)-.05,z,6.2,...c.map(v=>v*.40),0, 0,0,0,.8]);}
 // (nothing stands where another road crosses)
 const ci=P.roads.findIndex(r=>r.kind==='canyon'),cross=(x,z)=>near(x,z,ci,1.6);
 S.fountains=[];CWALK.lay({gy,cross,fix,trees,halo,flags,bunt,quad,tube,box,EX,ppl,lampsW,S});
 S.flags=new Things(flags,1);S.bunt=new CCLOTH.Cloth(bunt);
 // washing hung across the walking street from balcony to balcony, below her way (journey only): shirts, trousers, sheets, towels and socks that stir in the wind
 {const g=G(),Q_=rng(3391),C=[[.55,.54,.51],[.48,.08,.07],[.07,.14,.32],[.62,.40,.08],[.12,.28,.22],[.55,.28,.30],[.26,.36,.48],[.40,.17,.08],[.30,.33,.20]],white=[.58,.56,.52],wc=CCLOTH.make();
  for(let z=906,k=0;z<1130;z+=15+9*Q_(),k++){if(abs(z-EX[1])<11)continue;const w=10.4,y=gy(EX[0],z)+11.6+3.4*Q_(),sag=.5+.7*Q_(),skew=(Q_()-.5)*4,P_=t=>[EX[0]-w+2*w*t,y-sag*4*t*(1-t),z+skew*(t-.5)];
   for(let i=0;i<20;i++){const a=P_(i/20),b=P_((i+1)/20);quad(g,a,b,[b[0],b[1]+.055,b[2]],[a[0],a[1]+.055,a[2]],[.62,.59,.54]);quad(g,[a[0],a[1]+.05,a[2]+.035],[b[0],b[1]+.05,b[2]+.035],[b[0],b[1]+.05,b[2]-.035],[a[0],a[1]+.05,a[2]-.035],[.62,.59,.54]);}
   for(let u=.04+.05*Q_();u<.93;){const kind=floor(Q_()*5),n=floor(Q_()*C.length),c=C[n],c2=n?white:C[1+floor(Q_()*7)],r=Q_(),wd=[1.35,.75,2.1,.8,.7][kind],du=wd/(2*w),a=P_(u),b=P_(u+du),sd=Q_()*40;
    // pegs
    for(const t of kind===4?[.02,.64]:[.04,.9]){const q=P_(u+du*t);box(g,q[0],q[1]+.02,q[2],.035,.11,.05,[.22,.14,.07]);}
    if(kind===0){if(r<.3)CCLOTH.piece(wc,a,b,1.45,6,c,c2,[0,4,5][n%3],sd);else CCLOTH.piece(wc,a,b,1.05,1,c,c2,[0,0,1,3][n%4],sd);}
    else if(kind===1)CCLOTH.piece(wc,a,b,1.45,2,c,c2,0,sd);
    else if(kind===2)CCLOTH.piece(wc,a,b,1.75,0,r<.5?white:c,r<.5?c:white,[5,1,3,4,0][floor(r*9.9)%5],sd);
    else if(kind===3)CCLOTH.piece(wc,a,b,1.15,0,c,c2,r<.4?5:r<.75?2:1,sd);
    else for(const t of[0,.62])CCLOTH.piece(wc,P_(u+du*t),P_(u+du*(t+.38)),.6,3,c,c2,r<.6?1:0,sd+t*5);
    u+=du+(.35+Q_()*Q_()*2.2)/(2*w);}}
  S.cwash=new CCLOTH.Cloth(wc);
  S.wash=new Things(g,1);}
 // ---- the square: paving, lawns, paths, hedges, flower beds, fountains, palms, lamps (z runs along the straight)
 const lawns=[],fy=(x,z)=>gy(x,z);
 for(const[cz,ln]of[[-40,44],[18,44],[92,44],[134,26]])for(const[cx,wx]of[[34,24],[72,28]]){lawns.push([cx-wx/2,cx+wx/2,cz-ln/2,cz+ln/2]);
   for(const s of[-1,1]){fix.push({m:'hedge',x:cx+s*(wx/2+.5),y:fy(cx,cz),z:cz,a:0,sx:.9,sy:.9,sz:ln-4,c:R()});fix.push({m:'hedge',x:cx,y:fy(cx,cz),z:cz+s*(ln/2+.5),a:PI/2,sx:.9,sy:.9,sz:wx-6,c:R()});}
   fix.push({m:'bed',x:cx,y:fy(cx,cz),z:cz,a:0,sx:7,sy:1.4,sz:7,c:R()});for(const s of[-1,1])for(const t of[-1,1]){const x=cx+s*(wx/2-3),z=cz+t*(ln/2-3);trees.push({t:'palm',x,y:fy(x,z),z,a:R()*7,s:rnd(.9,1.2),c:R()});fix.push({m:'bed',x:cx+s*7,y:fy(cx,cz),z:cz+t*8,a:0,sx:3,sy:1,sz:3,c:R()});}}
 S.fountains.unshift([53,55,1.5],[53,-11,.9],[53,121,.9]);for(const[x,z,k]of S.fountains.slice(0,3)){const y=fy(x,z);fix.push({m:'fountain',x,y,z,a:0,sx:k,sy:k,sz:k,c:0});halo(x,y+1.2,z,6*k,[.025,.10,.17],1);LT.point(x,z,1.6*k,[.12,.48,.68],12*k);}
 for(let z=-66;z<=146;z+=12)for(const x of[19,89]){const y=fy(x,z);lamps.push([x,y,z,x<50?PI/2:-PI/2]);lampLight(x+(x<50?1.1:-1.1),y,z,5.9);}
 for(let k=0;k<420;k++){const x=rnd(Q.x0+2,Q.x1+2),z=rnd(Q.z0,Q.z1);if(S.fountains.some(f=>Math.hypot(x-f[0],z-f[1])<5.6*f[2])||lawns.some(l=>x>l[0]-1&&x<l[1]+1&&z>l[2]-1&&z<l[3]+1))continue;ppl.push({x,y:fy(x,z),z,a:R()*7,c:R(),v:0});}
 // ---- escalators up the hill beside every second steep street
 for(const i of P.roads.map((r,i)=>i).filter(i=>P.roads[i].kind==='up').filter((_,k)=>k%2===0)){const r=P.roads[i];for(let s=24;s<r.len-6;s+=4){const[x,z,tx,tz,j]=at(r,s,r.w+4.4),[x2,z2]=at(r,s+4,r.w+4.4);if(j<10||!dry(x,z)||(abs(x-EX[0])<12&&z>736))continue;const y=gy(x,z),y2=gy(x2,z2);
    fix.push({m:'escal',x:(x+x2)/2,y:(y+y2)/2,z:(z+z2)/2,a:Math.atan2(tx,tz),sx:1,sy:1,sz:4.3,c:0,tilt:y2-y});if(s%24<4)halo(x,y+2.6,z,3,[.18,.11,.05],1);}}
 // ---- between the quay and the boulevard: a car park, a carousel, the big wheel, pavilions and gardens
 {const one=(m,x,z,a,sx=1,sy=sx,sz=sx)=>fix.push({m,x,y:gy(x,z),z,a,sx,sy,sz,c:R()});
  for(let z=322;z<416;z+=3)for(const x of[-32,-25,-18]){if(R()<.3)continue;parked.push({x,y:gy(x,z),z,a:PI/2*(x===-25?-1:1),m:R()<.5?'sedan':R()<.7?'sport':'taxi',c:R()});}
  for(let z=326;z<420;z+=22)for(const x of[-37,-13]){lamps.push([x,gy(x,z),z,x<-25?PI/2:-PI/2]);lampLight(x+(x<-25?1.1:-1.1),gy(x,z),z,5.9);}
  for(const z of[282,304]){const x=-25;one('carousel',x,z,0,.9);halo(x,gy(x,z)+3,z,7,[.12,.06,.025],1);LT.point(x,z,3.6,[2.2,1.35,.6],17);for(let k=0;k<36;k++){const a=k/36*2*PI;halo(x+cos(a)*4.9,gy(x,z)+3.5,z+sin(a)*4.9,.2,[3.2,2.2,.9]);}for(let k=0;k<50;k++){const a=R()*7,d=rnd(6,10);ppl.push({x:x+cos(a)*d,y:gy(x+cos(a)*d,z),z:z+sin(a)*d,a:R()*7,c:R(),v:0});}}
  S.wheel=[-25,gy(-25,226)+14,226];
  for(let z=206;z<420;z+=13)for(const x of[-38,-11]){trees.push({t:'palm',x,y:gy(x,z),z,a:R()*7,s:rnd(.8,1),c:R()});}
  for(let z=246;z<420;z+=9)for(const x of[14,33.5]){if(x>30&&R()<.4){one('kiosk',x+3,z,R()*7);halo(x+3,gy(x+3,z)+1.5,z,2.4,[.12,.07,.028],1);LT.point(x+3,z,2.2,mul(LC.shop,.9),8);}else one('bed',x,z,0,4,1.2,5);}}
 // ---- the hill: steps on the steep streets, walls with bougainvillea where no house stands against a street
 for(const r of P.roads){if(r.kind==='up')for(let s=10;s<r.len-4;s+=1){const[x,z,tx,tz,j]=at(r,s,-(r.w+1.3)),[x2,z2]=at(r,s+1,-(r.w+1.3));if(j<3||!dry(x,z)||(abs(x-EX[0])<12&&z>736))continue;fix.push({m:'steps',x,y:gy(x,z),z,a:Math.atan2(x2-x,z2-z),sx:1,sy:1,sz:1.06,c:0,tilt:gy(x2,z2)-gy(x,z)});}
   if(r.kind==='street')for(let s=14,k=0;s<r.len;s+=4,k++){const[x,z,tx,tz,j]=at(r,s,-(r.w+2.9));if(j<6||!dry(x,z)||CITY.e(x,z)<60)continue;const gr=CITY.grad(x,z),up=(x+gr[0]-x)*(-tz)+gr[1]*tx;if(!P.free(x-tz*-1.5,z+tx*-1.5,3.6,2,tz,tx)&&!P.free(x,z,3,1,tz,tx))continue;fix.push({m:'wall',x,y:gy(x,z),z,a:Math.atan2(tz,-tx),sx:4.1,sy:1,sz:1,c:R()});}}
 // ---- gardens in the flat ground beside the straight: paving, lawns, paths with lamps, palms, pavilions, people (nothing within 13 m of the straight)
 {S.ground=[];const lamp=(x,z)=>{const y=gy(x,z);lampLight(x,y,z,4.6,.9);lamps.push([x,y,z,x<0?PI/2:-PI/2]);},
   strip=(x0,x1,z0,z1,cw)=>{S.ground.push([x0,x1,z0,z1,0,.08]);for(let z=z0+4;z+22<z1;z+=28){for(let x=x0+2.5;x+cw-2<x1;x+=cw){const w=cw-5,cx=x+w/2,cz=z+11;if(CITY.d(x+w,cz)<9)continue;const q_=R();
       if(w>18&&q_<.12){fix.push({m:'fountain',x:cx,y:gy(cx,cz),z:cz,a:0,sx:1.3,sy:1.3,sz:1.3,c:0});S.fountains.push([cx,cz,1.3]);halo(cx,gy(cx,cz)+1.6,cz,8,[.025,.10,.17],1);LT.point(cx,cz,2,[.12,.48,.68],15);}
       else if(w>18&&q_<.22){for(let i=0;i<60;i++){const a=i/60*2*PI,r_=i%2?7:9;halo(cx+cos(a)*r_,gy(cx,cz)+2.6,cz+sin(a)*r_,.28,[3,2.0,.9]);}for(let i=0;i<26;i++){const a=R()*7,d=R()*8;ppl.push({x:cx+cos(a)*d,y:gy(cx,cz),z:cz+sin(a)*d,a:R()*7,c:R(),v:0});}}
       else S.ground.push([x+(R()<.3?3:0),x+w-(R()<.3?3:0),z+(R()<.3?4:0),z+22-(R()<.25?5:0),1,.12]);
       if(R()<.16){fix.push({m:'kiosk',x:cx,y:gy(cx,cz),z:cz,a:R()*7,sx:1.7,sy:1.3,sz:1.7,c:R()});halo(cx,gy(cx,cz)+2,cz,4,[.13,.07,.028],1);LT.point(cx,cz,2.8,mul(LC.shop,1.1),12);for(let k=0;k<6;k++){const a=R()*7;fix.push({m:'cafe',x:cx+cos(a)*6,y:gy(cx,cz),z:cz+sin(a)*6,a,sx:1,sy:1,sz:1,c:R()});}}
       else{fix.push({m:'bed',x:cx,y:gy(cx,cz),z:cz,a:0,sx:w*.35,sy:1.2,sz:7,c:R()});LT.point(cx,cz,2.8,mul(LC.lamp,.6),9);}
       for(const t of[z+3,z+19]){if(R()<.8)trees.push({t:'palm',x:x+2.5,y:gy(x,t),z:t,a:R()*7,s:rnd(.8,1.1),c:R()});if(R()<.55)trees.push({t:R()<.5?'plane':'cypress',x:x+w-2.5,y:gy(x,t),z:t,a:R()*7,s:rnd(.7,1),c:R()});}}
     for(let x=x0+1.2;x<x1;x+=cw)if(CITY.d(x,z)>9){lamp(x,z-2);if(R()<.5)lamp(x,z+11);}
     for(let k=0;k<(x1-x0)/8;k++){const x=rnd(x0+1,x1-1),pz=z+rnd(-3.5,-.5);if(CITY.d(x,pz)>9)ppl.push({x,y:gy(x,pz),z:pz,a:R()*7,c:R(),v:0});}}};
  strip(-33,-13,-1100,200,17);strip(14,116,-1100,-84,32);strip(96,128,-80,190,32);strip(12,16,-70,150,9);}
 // ---- serpentine roads up the slopes above the last streets, with lamps and traffic: seen across the bay as winding lines of light
 {S.serp=[];// (the slopes as the ground of the far hills has them: ridges above the plain height)
  const high=(x,z)=>{let h=CITY.H(x,z);const w=sstep(1000,2100,CITY.e(x,z));if(w>0&&CITY.d(x,z)>0){let r=0,a=1,f=.0022;for(let i=0;i<4;i++){const v=1-abs(2*noise3(x*f+11,i*3.7,z*f)-1);r+=a*v*v;a*=.52;f*=2.2;}h+=w*(r-.75)*260;}return h;};
  const west=(z,e)=>{let a=-2200,b=-45;for(let i=0;i<24;i++){const m=(a+b)/2;CITY.e(m,z)>e?a=m:b=m;}return a;};
  for(const[z0,dir]of[[-820,1],[-60,-1],[700,1]]){const pts=[];let len=0;for(let i=0;i<=260;i++){const u=i/260,e=690+330*u,z=z0+dir*150*Math.asin(.985*Math.sin(u*PI*4))/1.4,x=west(z,e),y=high(x,z)+2.5;const q=[x,y,z,0];if(i){const o=pts[i-1];len+=Math.hypot(x-o[0],y-o[1],z-o[2]);q[3]=len;}pts.push(q);}S.serp.push({pts,len});}}   // three roads in long hairpins, far apart: none crosses another
 // beside the track the flat land stays open: its flood lights stand there (39d_city_grid.js)
 {const open=(x,z)=>x>12.5&&x<62&&z<-281;for(const L of[trees,fix,ppl])for(let i=L.length-1;i>=0;i--)if(open(L[i].x,L[i].z))L.splice(i,1);for(let i=lamps.length-1;i>=0;i--)if(open(lamps[i][0],lamps[i][2]))lamps.splice(i,1);for(let i=halos.length-8;i>=0;i-=8)if(open(halos[i],halos[i+2]))halos.splice(i,8);}
 S.furn=CFURN.lay({P,at,gy,dry,near,inSq,fix,halo});{const open=(x,z)=>x>12.5&&x<62&&z<-281;for(let i=fix.length-1;i>=0;i--)if(open(fix[i].x,fix[i].z))fix.splice(i,1);}
 CGARD.lay({gy,fix,LT,LC,mul,halo,trees,lampsW,S});   // the gardens at the harbour: 39b_g_gardens.js
 S.lamps=lamps;S.lampsW=lampsW;S.trees=trees;S.fix=fix;S.green=CPLANT.lay(fix);S.cars=cars;S.parked=parked;S.ppl=ppl;S.halos=halos;S.lawns=lawns;}
// ---- road surfaces: vertex = place, (metres right of the middle, metres along, half width of the roadway, metres to the nearest crossing)
// where a house stands across the end of a side street of the walking street, that street stops behind the house: none of it lies on the pavement before the shops
const shut=(()=>{let L=null;return(r,p)=>{const X=CITY.EX[0],d=p.x-X,s=Math.sign(d)||1;if(r.kind==='canyon'||abs(d)>30||abs(d)<2.4||p.z<738||p.z>1300)return false;L||=CITY.plan().lots.filter(q=>abs(abs(sin(q.rot))-1)<.02&&abs(q.x-X)<45);return L.some(q=>abs(X+s*16-q.x)<q.d/2&&abs(p.z-q.z)<q.w/2-1);};})();
function roadMesh(walk){const v=[],I=[];for(const r of CITY.plan().roads){if(r.kind==='straight')continue;const lats=walk?[-r.pw,-r.w-.3,-r.w,r.w,r.w+.3,r.pw]:[-r.w,-r.w*.5,0,r.w*.5,r.w];const n=lats.length,o=v.length/7;
  r.p.forEach((p,i)=>{for(const l of lats){const x=p.x-p.tz*l,z=p.z+p.tx*l;v.push(x,gy(x,z)+(walk?.10:.14),z,l,p.s,r.w,r.J[i]);}});
  for(let i=0;i<r.p.length-1;i++)for(let k=0;k<n-1;k++){if(walk&&k===2||shut(r,r.p[i])&&shut(r,r.p[i+1]))continue;const a=o+i*n+k;if(CITY.d(v[a*7],v[a*7+2])<.5)continue;I.push(a,a+n,a+1,a+1,a+n,a+n+1);}}
 return new Mesh(v,[3,4],I);}
const VS_ROAD=`layout(location=0)in vec3 aP;layout(location=1)in vec4 aR;out vec3 vP;out vec4 vR,vA,vB;void main(){vP=aP;vR=aR;vA=uVP*vec4(aP,1.);vB=uPVP*vec4(aP,1.);gl_Position=vA;}`;
// the square and the lawns: flat polygons on the ground
// vR: 0 paving, 2 the border by the sea, more: a lawn, 10 + half its width, its middle to here, half its depth
const FS_SQ=()=>CLITE.GLSL+`in vec3 vP;in vec4 vR,vA,vB;uniform vec3 uF0,uF1,uF2;`+CGARD.GLSL+`
void main(){vec4 m=cmap(vP.xz);vec2 q=vP.xz;float far=clamp(length(fwidth(q))*.9,0.,1.);vec3 n=vec3(0,1,0),v=normalize(uEye-vP);vec3 c;
 if(vR.x>.5){float w=max(length(fwidth(q))*.75,.004);vec3 lt=clight(n,m.w*.14,0.)+lampsAt(q)*1.1+vec3(.045,.042,.042),em=vec3(0.);c=vR.x>5.?parterre(vR.yz,vec2(vR.x-10.,vR.w),w,lt,em):border(q,w,lt,em);c=c*lt+em;}
 else{vec2 t=q/1.6;float ch=mod(floor(t.x)+floor(t.y),2.);c=mix(D(128.,112.,104.),D(168.,150.,132.),mix(ch,.5,clamp(length(fwidth(t))*1.5,0.,1.)));
  {float w=length(fwidth(q))*.75+.002;vec2 f=fract(t);float g=min(min(f.x,1.-f.x),min(f.y,1.-f.y))*1.6;c*=1.-.5*gc(g-.022,w)*min(1.,.044/w);c*=(.78+.42*mix(h12(ivec2(floor(t))+ivec2(4000)),.5,smoothstep(.5,1.6,w)))*(.90+.2*n2(q*.9));}
  float rmin=1e3;vec3 F[3]=vec3[3](uF0,uF1,uF2);for(int i=0;i<3;i++)rmin=min(rmin,length(q-F[i].xy)/F[i].z);
  float ring=1.-smoothstep(.0,.6,abs(rmin-8.4)*3.);c=mix(c,D(96.,80.,84.),ring);
  vec3 lit=lampsAt(q);c*=clight(n,m.w*.14,0.)+lit;c+=lit*.02;
  c+=vec3(.10,.42,.66)*exp(-max(rmin-5.,0.)*max(rmin-5.,0.)/6.8)*.10;c+=csky(reflect(-v,n))*pow(max(1.-max(v.y,0.),0.),4.)*.5;}
 o=vec4(cair(c,vP),1.);vel=velo(vA,vB);}`;
// ---- the things
const VS_T=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in float aM;layout(location=4)in vec4 iA;layout(location=5)in vec4 iB;layout(location=6)in vec4 iC;out vec3 vP,vN,vC;out vec4 vA,vB;flat out float vM,vS,vY;flat out vec3 vFar;centroid out float vNow;uniform float uSpin,uRoom;
void main(){float c=cos(iA.w),s=sin(iA.w);vec3 q=aP*iB.xyz;
 if(aM>5.5&&aM<6.5)q.z+=sin(uT*3.1+aP.x*1.7+aP.z)*.16*step(.001,fract(aP.x*3.7)+.5);
 if(iC.w!=0.)q.y+=iC.w*aP.z;
 // what hangs under a balcony stirs in the wind
 if(uRoom>.5&&aM<10.5){float w=sin(uT*1.27+iB.w*41.)*.035+sin(uT*2.9+iB.w*97.)*.012;q.xz+=vec2(w,w*.6)*min(aP.y,0.);}
 if(uSpin>0.){float a=uT*.15708;q.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xy;}
 vec3 p=vec3(c*q.x+s*q.z,q.y,-s*q.x+c*q.z)+iA.xyz,n=aN/max(iB.xyz,vec3(.05));vC=aC;if(aM==2.&&abs(aN.y/length(aN)-.12208)<.0004)vC=mix(vC,mix(vec3(2.9,1.95,.80),vec3(.95,.36,.08),clamp(aP.y,0.,1.)),smoothstep(22.,65.,distance(uEye,p))),n=vec3(0.,1.,0.);/* paper of a rising lantern (39b_y_events.js): far off no ribs, only its light; its strips are one body, no thin rods */else if(aM==2.){float k;vec3 e=vec3(c*aN.x+s*aN.z,aN.y,-s*aN.x+c*aN.z);if(uSpin>0.){float a=uT*.15708;e.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*e.xy;}float w=wider(p,e,min(iB.x,iB.y),k);vC*=k;n=vec3(0.,w,0.);}/* never thinner than the picture can show: 39x_city_calm.js */vP=p;vN=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);vM=aM;vS=iB.w;vY=aP.y;
 vA=uVP*vec4(p,1.);vB=uPVP*vec4(p+iC.xyz-iA.xyz,1.);gl_Position=vA;vNow=vA.w;vFar=vec3(vA.w,14.+2.*max(iB.x,iB.z),.5*(vA.w-vA.z));}`;
// leak(): 39b_h_hide.js
const FS_T=()=>CHIDE.LEAK+CSHOPS.GLSL+CLITE.GLSL+CCARS.GLSL+CPLANT.POT+CITYCALM.GLSL+`in vec3 vP,vN,vC;in vec4 vA,vB;flat in float vM,vS,vY;flat in vec3 vFar;centroid in float vNow;uniform float uRoom;
vec3 pick(float s){int i=int(fract(s*13.7)*9.);vec3 P[9]=vec3[9](vec3(.50,.03,.04),vec3(.03,.09,.30),vec3(.55,.55,.57),vec3(.02,.02,.025),vec3(.62,.60,.54),vec3(.04,.22,.16),vec3(.62,.34,.03),vec3(.30,.05,.20),vec3(.05,.28,.36));return P[i];}
void main(){if(vP.y<uClip||leak(vNow,vFar))discard;vec4 m=cmap(vP.xz);float hg=vP.y-m.x;int k=int(vM+.5);vec3 n=normalize(vN),v=normalize(uEye-vP);if(!gl_FrontFacing&&k!=2)n=-n;if(dot(n,v)<-.05)n=reflect(n,v);
 vec3 al=vC;if(k==3)al=vC*(vC.x>.5?pick(vS):vec3(1.));else if(k==5)al=vC*pick(vS*1.7+.21);else if(k==12)al=vC*clay(vS);else if(k==7)al=mix(pick(vS),vec3(.62,.58,.50),step(.5,fract(atan(vN.z,vN.x)*1.2732)));
 vec3 lamps=lampsOn(n,vP.xz,hg),warm=vec3(1.,.62,.28)*clamp(dot(lampsAt(vP.xz),vec3(.4))+.18,0.,1.1)*exp(-max(hg-5.,0.)*.12),li=clight(n,m.w*.17,hg)+lamps+vec3(.035,.042,.062)+uRoom*vec3(1.,.74,.47)*(.34-.12*n.y);vec3 c=al*li;
 if(k==1){// clipped green (hedges, pots, the walls in flower): small leaves, light and dark between them; where fine, their mean
  vec2 q=vec2(vP.x+vP.z*.83,vP.y*1.15+vP.z*.31-vP.x*.27);float fw=max(length(fwidth(q)),1e-3),a=mix(n2(q*19.),.5,smoothstep(.02,.07,fw)),b=mix(n2(q*7.+13.),.5,smoothstep(.05,.18,fw));
  float leafy=step(al.r,al.g);al*=mix(1.,.55+.9*smoothstep(.2,.8,a*.5+b*.5),leafy);al=mix(al,al*vec3(1.5,1.3,.6),smoothstep(.68,.85,b)*leafy);
  c=al*1.9*(clight(n,m.w*.18,hg*1.6)*1.25+lamps*1.15+vec3(.06,.10,.12)*max(n.y,0.));
  c+=(csky(reflect(-v,n))*.04+warm*.04)*smoothstep(.62,.8,a)*leafy;}
 if(k==2)c=calmed(vC*(.86+.14*step(.0,vY)),length(vN)/(uPx*distance(uEye,vP)));
 if(k==8){// glass: the room behind it, and a little of the evening on it
  vec3 tg=normalize(vec3(n.z,0.,-n.x)),d=-v,nf=n;float nv=max(dot(nf,v),0.);c=room(vC.xy,vC.z,vec3(dot(d,tg),d.y,-dot(d,nf)),vS+floor(vC.z),max(length(fwidth(vC.xy)),1e-3));
  vec3 r=reflect(-v,nf);float f=.045+.955*pow(1.-nv,5.);c=c*(1.-f)+(csky(vec3(r.x,abs(r.y)+.02,r.z))*.7+warm*exp(-pow((r.y-.1)/.15,2.))*.5)*(f+.03);}
 if(k==9){// a rim: five spokes, a hub and the edge; where fine, their mean
  float rr=length(vC.xy),w=max(length(fwidth(vC.xy)),1e-3),an=atan(vC.y,vC.x)*.7958,f=abs(fract(an)-.5),sp=clamp(.5+(.17-f*max(rr,.2)*1.0)/(w*.8),0.,1.),metal=max(sp,max(1.-smoothstep(.24-w,.24+w,rr),smoothstep(.80-w,.80+w,rr)));
  metal=mix(metal,.6,smoothstep(.2,.6,w));al=mix(vec3(.012),vec3(.34,.35,.38),metal);vec3 r=reflect(-v,n);c=al*li*1.3+(csky(vec3(r.x,abs(r.y)+.05,r.z))*.3+warm*.25*pow(max(0.,1.-abs(r.y-.1)*2.),3.))*metal;}
 if(k==15)c=board(vC.xy,vS,li);else if(k==16)c=busCol(vC,vP,vS,n,v,li,warm);
 `+CSHOPS.AWN+`
 if(k==13)c=carPaint(vC,vP,vS,n,v,li,warm);else if(k==14)c=carGlass(vC,vP,vS,n,v,li,warm);
 if(k==3||k==4){vec3 r=reflect(-v,n);float nv=max(dot(n,v),0.),f=.045+.955*pow(1.-nv,5.);
  // wet lacquer and glass mirror the evening: the sky above, the row of lit fronts and lamps at the horizon, the dark wet road below
  vec3 env=skyR(vec3(r.x,max(r.y,.02),r.z));float az=atan(r.z,r.x)*9.,bands=smoothstep(.45,.85,n2(vec2(az,r.y*7.+vS*31.))),hor=exp(-pow((r.y-.10)/.13,2.));
  env=mix(env,vec3(.045,.036,.040),smoothstep(.03,-.12,r.y));env+=warm*hor*(.10+1.1*bands)+vec3(.55,.62,.9)*exp(-pow((r.y-.55)/.06,2.))*.12;
  c=c*(k==4?.6:.9)+env*(k==4?f*1.5+.10:f+.075);}
 if(k==7)c+=warm*al*.25*step(n.y,.2);
 if(k==12){vec3 r=reflect(-v,n);c+=(csky(vec3(r.x,abs(r.y)+.02,r.z))*.6+warm*.4*exp(-pow((r.y-.1)/.3,2.)))*(.04+.96*pow(1.-max(dot(n,v),0.),5.))*(fract(vS*11.31)<.44?.25:1.);}   // glaze, or damp clay
 if(k==10){// canvas of a parasol: lit by the street from outside, by its own lamp from below, which shines through; the ribs stay dark
  float h=fract(vS*7.77),t=vC.x,gw=min(vC.y,1.-vC.y)*t,w=max(fwidth(gw),1e-3),rib=1.-smoothstep(.012,.03+w,gw);
  al=h<.52?vec3(.56,.51,.41):h<.66?vec3(.42,.055,.045):h<.78?vec3(.045,.17,.13):h<.90?vec3(.05,.09,.23):vec3(.55,.33,.12);if(vC.z>.5)al=mix(al,vec3(.56,.51,.41),step(.52,h)*.85);
  // two seams in each gore, a hem along the edge, and folds that the pull of the ribs draws into the cloth, deeper towards the edge
  float px=max(fwidth(t),1e-3),near=1.-smoothstep(.02,.07,px),g=vC.y,e=abs(g-.5)*t,seam=(1.-smoothstep(.0,.012+w,abs(e-.17)))*step(.34,t),hem=1.-smoothstep(.006,.010+px,abs(t-.93)),sd=vS*37.+n2(vP.xz*.8)*7.;
  float fo=sin((g-.5)*(17.+5.*t)+sd)*.5+sin((g-.5)*31.+t*4.+sd*1.7)*.3*near,pull=sin(3.14159*g);fo*=smoothstep(.25,1.,t)*(.55+.45*pull);if(vC.z<.5)al*=(1.+.20*fo)*(1.-.26*seam*near)*(1.-.24*hem*near)*(.90+.14*pull);
  float fall=.24/(.16+t*t*1.15);c=al*(li+vec3(1.,.72,.40)*(gl_FrontFacing==(vN.y>0.)?.62:1.5)*fall)*(1.-.45*rib*(1.-smoothstep(.1,.4,w)));}
 `+CMARKET.CLOTH+`
 o=vec4(cair(c,vP),1.);vel=velo(vA,vB);}`;
// ---- light lying on the damp ground: lamps mirrored and drawn out towards the eye (kind 0), beams of headlamps (kind 1)
const VS_L=`layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;layout(location=3)in vec4 iC;out vec2 vQ;out vec3 vC,vP;flat out float vK;uniform sampler2D uMap;uniform vec4 uBox;
void main(){vec3 p;float g=iA.y+.22;vQ=aQ;vK=iB.w;vec3 col=iB.rgb;
 if(iB.w<.5){float h=iA.w,H=max(uEye.y-g,.5);vec2 d=uEye.xz-iA.xz;float D_=length(d);d/=max(D_,.1);vec2 at=iA.xz+d*D_*h/(h+H);float ow=fract(sin(dot(iA.xz,vec2(12.9898,78.233)))*43758.5453);float l=length(vec3(at.x,g,at.y)-uEye),sn=clamp(H/l,.08,1.);
  float st=smoothstep(.30,.60,sn),wid=max(iC.w*(1.+1.5*st),uPx*l*2.3),len=max(clamp(l*.017/sn+h*.52,.9,18.),uPx*l*3.5/sn);vec2 q=at+d*aQ.y*len+vec2(-d.y,d.x)*aQ.x*wid*1.6;p=vec3(q.x,g,q.y);col*=(.13+.90*pow(1.-sn,2.6))*clamp(iC.w/wid*2.3,.25,1.)*(1.-smoothstep(260.,420.,l))*mix(1.,.10+.75*ow*ow,st);/* seen from high up a string of bulbs must not lie on the paving as a row of equal strokes, like a rug: broad, faint, each of its own strength */}
 else{float t=aQ.y*.5+.5;vec2 q=iA.xz+iC.xy*iC.z*t+vec2(-iC.y,iC.x)*aQ.x*iC.w*mix(.35,1.,t);p=vec3(q.x,g,q.y);col*=1.-smoothstep(200.,320.,length(p-uEye));}
 p.y=textureLod(uMap,(p.xz-uBox.xy)*uBox.zw,0.).x+.24;vP=p;vC=col;gl_Position=uEye.y-iA.y<3.?vec4(2.,2.,2.,1.):uVP*vec4(mix(uEye,p,.995),1.);}`;
const FS_L=()=>CROAD.WET+`uniform sampler2D uLawn;uniform vec4 uLawnB;in vec2 vQ;in vec3 vC,vP;flat in float vK;void main(){if(vP.x>-13.&&vP.x<34.&&vP.z<425.&&vP.z>-1165.||vP.x>44.&&vP.z>250.&&vP.z<690.)discard;/* the race road has its own mirror, and over the basin there is no road */float fw=max(fwidth(vP.x),fwidth(vP.z));
 // the lights stand in the same puddles as the ground shows; where finer than pixels, their mean
 float walk=step(abs(vP.x-60.),6.4)*step(738.,vP.z),br=mix(.22+1.5*max(wetAt(vP.xz),filmAt(vP.xz)*walk),.75,smoothstep(.3,1.5,fw))*mix(.75+.5*n2(vP.xz*5.3),1.,smoothstep(.04,.2,fw));float t=vQ.y*.5+.5,a;
 // a streak wanders with the small waves of the film and is bright where the water stands, dull on the drier stones
 if(vK<.5){float e=1.-vQ.y*vQ.y,l=smoothstep(.12,.5,fw),w=mix((n2(vP.xz*vec2(2.7,1.3)+7.)-.5)*1.1+(n2(vP.xz*vec2(7.,3.1))-.5)*.5,0.,l),x=vQ.x+w*(1.-abs(vQ.x)),p=mix(n2(vP.xz*vec2(1.7,.55)+3.)*n2(vP.xz*vec2(.41,.37)+11.)*3.4,.85,smoothstep(.35,1.2,fw));a=exp(-x*x*3.4)*(1.-vQ.x*vQ.x)*e*e*br*p;}else a=exp(-vQ.x*vQ.x*2.6)*(1.-vQ.x*vQ.x)*smoothstep(.0,.14,t)*(1.-t)*(1.-t)*(.75+.25*br);
 {vec2 g=(vP.xz-uLawnB.xy)*uLawnB.zw;if(g.x>0.&&g.x<1.&&g.y>0.&&g.y<1.)a*=1.-(vK<.5?1.:.6)*texture(uLawn,g).r;}   // grass is no mirror
 o=vec4(vC*a,0.);vel=vec4(0.);}`;
class Lying{constructor(max){this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);
  this.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.ib);this.d=new Float32Array(max*12);gl.bufferData(gl.ARRAY_BUFFER,this.d.byteLength,gl.DYNAMIC_DRAW);for(let k=0;k<3;k++){gl.enableVertexAttribArray(1+k);gl.vertexAttribPointer(1+k,4,gl.FLOAT,false,48,k*16);gl.vertexAttribDivisor(1+k,1);}gl.bindVertexArray(null);this.max=max;this.n=0;}
 add(a){if(this.n>=this.max)return;this.d.set(a,this.n*12);this.n++;}
 draw(){if(!this.n)return;gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.d,0,this.n*12);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,this.n);}}
class Halos{constructor(max){this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);
  this.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,this.ib);this.d=new Float32Array(max*8);gl.bufferData(gl.ARRAY_BUFFER,this.d.byteLength,gl.DYNAMIC_DRAW);for(let k=0;k<2;k++){gl.enableVertexAttribArray(1+k);gl.vertexAttribPointer(1+k,4,gl.FLOAT,false,32,k*16);gl.vertexAttribDivisor(1+k,1);}gl.bindVertexArray(null);this.max=max;this.n=0;}
 add(x,y,z,r,cr,cg,cb,k=0){if(this.n>=this.max)return;this.d.set([x,y,z,r,cr,cg,cb,k],this.n*8);this.n++;}
 draw(){if(!this.n)return;gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.d,0,this.n*8);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,this.n);}}
// ---- the part
S.CLS=Things;
CITY.part.street={S,
 init(){layout();const g=models(),cap={sedan:2200,sport:1200,taxi:900,bus:400,scooter:1300,pot:1600,lant:1400,crate:1100,hedge:1200,bed:700,lamp:260,lampFar:1800,lampW:80,wallLamp:120,stall0:30,stall1:30,stall2:30,stall3:30,cafe:700,kiosk:100,shop:2800,awning:1800,planter:900,fountain:40,escal:900,barrow:34,wheel:1,cabin:16,stand_:1,carousel:2,steps:4000,wall:2000,ledge:1,...CFURN.cap,...CCARS.cap,...CGARD.cap};CCARS.vary(S.cars);CCARS.vary(S.parked);
  this.T={};for(const k in cap)this.T[k]=new Things(g[k],cap[k],!{wheel:1,stand_:1,cabin:1,lamp:1,lampFar:1,ledge:1}[k]);
  // life on the balconies beside her way (39b_x_balcony.js): things of their own, in the light of the rooms
  {const b={...CBALC.models({G,box,quad}),...CEVT.models(),bikeB:g.bike};this.TB={};for(const k in CBALC.CAP)this.TB[k]=new Things(b[k],CBALC.CAP[k],k==='skyl'?0:1);CBALC.reset();CEVT.reset();}
  // the dark under things (39b_sh_shade.js); trees by a trunk and a disc for the crown
  for(const k of['sedan','hatch','suv','estate','van','sport','taxi','bus','scooter','pot','lant','crate','lamp','lampW','stall0','stall1','stall2','stall3','cafe','kiosk','planter','barrow','fountain','carousel','stand_','bench','bin','bollard','bike','busstop','signalR','signalG','signA','signB','tub','arbor','ghouse',...CFURN.WARES])if(g[k])CSHADE.bake(k,g[k]);
  for(const[k,r,R_,y]of[['tree',.17,1.9,2.6],['pine_',.24,2.4,2.9],['cypress_',.30,.70,.9],['palm_',.27,1.6,2.95]]){const q=G();tube(q,0,0,0,min(y,2.4),r,r*.9,8,bark);tube(q,0,0,y,y+.02,R_*.35,R_,12,bark);tube(q,0,0,y,y+.01,.02,R_*.7,12,bark);CSHADE.bake(k,q);}
  {const q=G();tube(q,0,0,0,.10,.13,.10,8,bark);CSHADE.bake('cat_',q);const w=G();tube(w,0,0,.02,.06,.07,.06,6,bark);CSHADE.bake('bird_',w);}
  this.gard=CGARD.mesh(gy);CGARD.prog();
  this.walk=roadMesh(true);this.road=roadMesh(false);
  {const v=[],I=[],add=(x0,x1,z0,z1,kind,lift)=>{const nx=Math.ceil((x1-x0)/4),nz=Math.ceil((z1-z0)/4),o=v.length/7;for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+(x1-x0)*i/nx,z=z0+(z1-z0)*j/nz;if(kind===1)v.push(x,gy(x,z)+lift,z,10+(x1-x0)/2,x-(x0+x1)/2,z-(z0+z1)/2,(z1-z0)/2);else v.push(x,gy(x,z)+lift,z,kind,0,0,0);}for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=o+j*(nx+1)+i;I.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2);}};
   add(S.SQ.x0,96,S.SQ.z0,S.SQ.z1,0,.08);for(const[a,b,c,d,k,l]of S.ground)add(a,b,c,d,k,l);for(const[a,b,c,d]of S.lawns)add(a,b,c,d,1,.12);add(116,127.5,-1100,-84,2,.12);this.sq=new Mesh(v,[3,4],I);}
  this.pr=new Prog('cstr0',CITYFS+CLITE.GLSL+CROAD.FS,CITYVS+VS_ROAD);this.ps=new Prog('cstr1',CITYFS+FS_SQ(),CITYVS+VS_ROAD);this.pt=new Prog('cstr2',CITYFS+FS_T(),CITYVS+CITYCALM.WIDER+VS_T);this.ph=new Prog('cstr3',CITYFS+CLITE.FS_H,CITYVS+CLITE.VS_H);CTREE.init({plane:[260,700,2500],plane2:[260,700,2500],pine:[120,400,1500],cypress:[200,600,2500],palm:[160,500,2500],citrus:[300,300,300]});
  this.B={fly:new CBIRD.Flock(CBIRD.fly(),60),sit:new CBIRD.Flock(CBIRD.sit(),600)};this.K={sit:new CBIRD.Flock(CCAT.sit(),90),walk:new CBIRD.Flock(CCAT.walk(),30)};this.H=new Halos(36000);this.Ly=new Lying(9000);CLITE.bake();},
 // the lists of one picture
 lists(X){Things.eye=X.cam.pos;Things.q=X.cam.F*490;const T=this.T,f=X.f,t=X.t,tp=t-.36/FPS,eye=X.cam.pos,vis=X.vis,H=this.H;for(const k in T)T[k].n=0;H.n=0;CTREE.clear();const B=this.B,K=this.K;B.fly.n=B.sit.n=K.sit.n=K.walk.n=0;const at=S.at,h1=n=>{const v=sin(n*12.9898)*43758.5453;return v-floor(v);},mirror=X.pass==='mirror',Ly=this.Ly;Ly.n=0;CHIDE.set(X);
  const d2=(x,y,z)=>Math.hypot(x-eye[0],y-eye[1],z-eye[2]),fade=(d,c)=>1-sstep(c*.82,c,d),h=S.halos;
  for(let i=0;i<h.length;i+=8){const x=h[i],y=h[i+1],z=h[i+2],r=h[i+3],k=h[i+7];const q=k?1-sstep(480,700,d2(x,y,z)):1;if(q<=0||!vis([x,y,z],r+2))continue;H.add(x,y,z,r,h[i+4]*q,h[i+5]*q,h[i+6]*q,k);}
  for(const c of S.cars){const r=c.r,L=r.len,w=v=>((v%L)+L)%L,s=w(c.s+c.dir*c.v*t),[x,z,tx,tz]=at(r,s,c.lat);if((abs(x)<13&&z<425&&z>-1165)||(abs(x-CITY.EX[0])<11.5&&z>750&&z<1290))continue;const y=CITY.H(x,z)+.18,d=d2(x,y,z);if(d>1900||!vis([x,y+1,z],7))continue;
   const fx=tx*c.dir,fz=tz*c.dir,a=Math.atan2(fx,fz),half=CCARS.half[c.m]||2.2,end=min(s,L-s)/14,sc=clamp(end,0,1);
   if(sc<=0)continue;const far=c.m==='scooter'?CUT.scooter:CUT.car;if(!mirror&&d<far){const ds=c.dir*c.v*(tp-t),cs=sc*fade(d,far);T[c.m].add(x,y,z,a,cs,cs,cs,c.c,x+tx*ds,y,z+tz*ds);}
   const front=((eye[0]-x)*fx+(eye[2]-z)*fz)/max(d,1),rx=-fz,rz=fx,lp=1-sstep(170,320,d),lamps=c.m==='scooter'?[0]:lp>0?[-.62*lp,.62*lp]:[0],k=(c.m==='scooter'?1:lp>0?mix(.85,1,lp):1.7)*sc;/* two lamps draw together into one */
   for(const u of lamps){const p=[x+rx*u+fx*(half+.1),y+.7,z+rz*u+fz*(half+.1)],q=[x+rx*u-fx*(half+.1),y+.75,z+rz*u-fz*(half+.1)],hk=(.35+.65*sstep(-.3,.6,front))*k,tk=(.45+.55*sstep(.3,-.6,front))*k;
    H.add(p[0],p[1],p[2],.55,3.2*hk,2.9*hk,2.3*hk);H.add(q[0],q[1],q[2],.5,3.0*tk,.14*tk,.07*tk);}
   if(d<200){const q=sc*fade(d,200);H.add(x+fx*(half+4),y+.4,z+fz*(half+4),4.5,.11*q,.10*q,.08*q,1);}
   if(!mirror&&d<420){const g=y-.18,nx=x+fx*half,nz=z+fz*half,tx_=x-fx*half,tz_=z-fz*half;
    Ly.add([tx_,g,tz_,.75, 3.2*sc,.14*sc,.06*sc,0, 0,0,0,.55]);Ly.add([nx,g,nz,.7, 2.4*sc,2.1*sc,1.6*sc,0, 0,0,0,.6]);
    if(c.m!=='scooter')Ly.add([nx,g,nz,0, .95*sc,.85*sc,.62*sc,1, fx,fz,17,3.0]);}}
  if(!mirror){
   for(const c of S.parked){const d=d2(c.x,c.y,c.z),far=c.m==='scooter'?CUT.scooter:CUT.car;if(d>far||!vis([c.x,c.y+1,c.z],3))continue;const k=fade(d,far);T[c.m].add(c.x,c.y+.08,c.z,c.a,k,k,k,c.c);}
   // nobody is out tonight. Where people would go stand pots, lanterns and flower crates; pigeons walk on the paving and hop aside
   for(const p of S.ppl){let x=p.x,y=p.y,z=p.z,a=p.a,px,pz,m,k0=1;const q1=(p.c*7.31)%1;
    if(p.r){const L=p.r.len;if(p.v||q1<.35){const w=t=>{const u=t*(.35+.3*q1)+p.c*50,n=floor(u),e=sstep(.55,.9,u-n);return p.s+(h1(n+p.c*91)*(1-e)+h1(n+1+p.c*91)*e)*3;},s=((w(t)%L)+L)%L,s_=((w(t+.12)%L)+L)%L,q=at(p.r,s,p.lat),q_=at(p.r,s_,p.lat);x=q[0];z=q[1];m='pigSit';const ds=s_-s;a=abs(ds)>.004?Math.atan2(q[2]*Math.sign(ds),q[3]*Math.sign(ds)):p.a;k0=1.05;y=CITY.H(x,z)+.10+.02*abs(sin(t*9+p.a))*(abs(ds)>.004?1:0);}
     else{const q=at(p.r,((p.s%L)+L)%L,Math.sign(p.lat||1)*max(abs(p.lat),p.hole?3.1:0));x=q[0];z=q[1];y=CITY.H(x,z)+.1;m=q1<.6?'pot':q1<.8?'lant':'crate';}
     if(abs(x)<14&&z<425&&z>-1165)continue;if(p.hole&&Math.hypot(x-CITY.EX[0],z-CITY.EX[1])<3.6)continue;}
    else{if(p.y<CITY.H(x,z)-.2)continue;m=p.pig?'pigSit':q1<.34?'pot':q1<.62?'lant':q1<.80?'crate':'pigSit';}
    const cut=CUT[m],d=d2(x,y,z);if(d>cut||!vis([x,y+1,z],2))continue;const k=fade(d,cut)*k0;if(m==='pigSit'){B.sit.add(x,y,z,a, 0,0,0,0, x,y,z,1.04*k, (p.c*91.7)%1,0,0,sin(t*(.7+q1)+p.c*50)*1.1);continue;}T[m].add(x,y,z,a,k,k,k,p.c,px??x,y,pz??z);if(m==='pot'){const[g,s]=CPLANT.inPot(p.c);CTREE.put(g,x,y+.39*k,z,a,s*k,s*k,s*k,p.c*7%1,p.c*3%1,CPLANT.pickb(p.c,3),0,d);}else if(m==='crate')CTREE.put('strip',x,y+.29*k,z,a,.84*k,.85*k,.72*k,p.c*7%1,p.c*3%1,CPLANT.pickb(p.c,3),0,d);if(m==='lant'&&d<300){const q=k*(1-sstep(200,300,d));H.add(x,y+.4,z,.8,1.1*q,.62*q,.22*q,1);Ly.add([x,y-.08,z,1.6, .8*q,.42*q,.16*q,0, 0,0,0,.6]);}}
   for(const q of S.lamps){const l_=d2(q[0],q[1],q[2]);if(l_<400&&vis([q[0],q[1],q[2]],14))Ly.add([q[0]+sin(q[3])*1.1,q[1],q[2]+cos(q[3])*1.1,5.9, 2.6,1.5,.62,0, 0,0,0,.6]);}
   for(const q of S.lamps){const d=d2(q[0],q[1]+3,q[2]);if(d<440&&vis([q[0],q[1]+3,q[2]],4)){if(d<80)T.lamp.add(q[0],q[1],q[2],q[3],1,1,1,0);else{const k=1-sstep(260,440,d);T.lampFar.add(q[0],q[1],q[2],q[3],k,1,k,0);}}}
   for(const q of S.wetL){if(vis([q[0],q[1],q[2]],10)&&d2(q[0],q[1],q[2])<420)Ly.add(q);}
   for(const q of S.lampsW){const d=d2(q[0],q[1]+3,q[2]);if(d<420&&vis([q[0],q[1]+3,q[2]],4)){T.lampW.add(q[0],q[1],q[2],q[3],1,1,1,0);Ly.add([q[0],q[1],q[2],4.2, 2.0,1.25,.58,0, 0,0,0,.42]);}}
   for(const q of S.fix){const big=q.m==='escal'||q.m==='fountain'||q.m==='shop'||q.m==='hedge'||q.m==='carousel'||q.m==='wall',cut=CUT[q.m]||260,d=d2(q.x,q.y,q.z);if(d>cut||!vis([q.x,q.y+1,q.z],q.m==='fountain'||q.m==='carousel'?9:q.m==='hedge'?q.sz*.6+2:4))continue;
    const k=fade(d,cut),n=T[q.m].n;let x=q.x,z=q.z,a=q.a;if(q.walk){const u=sin(t*.55+q.walk),w=cos(t*.55+q.walk);z+=u*2.2;a=w>0?0:PI;}T[q.m].add(x,q.y,z,a,q.sx*(big?1:k),q.sy*k,q.sz,q.c);if(q.tilt&&T[q.m].n>n)T[q.m].d[n*12+11]=q.tilt;}}
  // what grows in planters, beds, tubs, hedges and on the garden walls (39b_v_plants.js)
  if(!mirror)for(const q of S.green){const d=d2(q[1],q[2],q[3]);if(d>q[12]||!vis([q[1],q[2]+.4,q[3]],1.3))continue;const k=fade(d,q[12]);CTREE.put(q[0],q[1],q[2]-q[13]*(1-k),q[3],q[4],q[5],q[6]*k,q[7],q[8],q[9],q[10],q[11],d);}
  if(!mirror&&(JOURNEY||JX)){CBALC.list(this.TB,X,vis,d2,H);CEVT.list(this.TB,X,vis,d2,H);}else for(const k in this.TB)this.TB[k].n=0;
  // trees: near, middle and far shape are the same crown where they take over from each other (39b_t_trees.js); the plane trees come in two shapes
  for(const q of S.trees){const d=d2(q.x,q.y+4,q.z);if(d>(mirror?420:CUT.tree)||!vis([q.x,q.y+4,q.z],7))continue;CTREE.add(q.t==='plane'&&q.c>.55?'plane2':q.t,q.x,q.y,q.z,q.a,q.s*fade(d,CUT.tree),q.c,q.a*.159,d,mirror?1:0);}
  // the serpentines: warm lamps, white lights coming down, red ones going up
  for(const r of S.serp){const at_=d=>{const P=r.pts;let a=0,b=P.length-1;while(b-a>1){const m=a+b>>1;P[m][3]>d?b=m:a=m;}const p=P[a],q=P[b],u=(d-p[3])/(q[3]-p[3]||1);return[mix(p[0],q[0],u),mix(p[1],q[1],u),mix(p[2],q[2],u)];};
   for(let d=0;d<r.len;d+=19){const p=at_(d);if(vis(p,4))H.add(p[0],p[1],p[2],1.6,.75,.42,.15);}
   for(let k=0,n=r.len/120|0;k<n;k++){const dir=k&1?1:-1,d=(((k*52+dir*t*11+(k*17%29))%r.len)+r.len)%r.len,p=at_(d),e=sstep(0,30,min(d,r.len-d));if(!vis(p,4))continue;H.add(p[0],p[1]-.8,p[2],2.2,4.2*e,(dir<0?3.8:.18)*e,(dir<0?3.2:.1)*e);}}
  // ---- beside her way through the street: a cat on a ledge watches her cat, pigeons burst up from the paving
  {const f=X.w-210;/* the street's own count: 39dz_short_city.js */if(f>4040&&f<4260&&!mirror){const gr=CITY.H(...CITY.EX),eyeF=X.cam.pos,her=[eyeF[0]-.7,eyeF[1]-.45,eyeF[2]-4.2];
   {const x=69.75,y=gr+15.4,z=972.5;T.ledge.add(x,y,z,0,1,1,1,0);const yaw=Math.atan2(her[0]-x,her[2]-z),base=-PI/2,turn=base+clamp(Math.atan2(sin(yaw-base),cos(yaw-base)),-2.2,2.2)*sstep(4070,4092,f);
    K.sit.add(x-.08,y,z+.1,base+.25, 1.22,0,clamp(turn-base-.25,-1.5,1.5),.05, x-.08,y,z+.1,.50, t*1.3,tp*1.3,0,0);}
   CCAT.onRails(K,f,t,tp,her,vis);
   // the pigeons burst up from the paving and bend round over the street (39b_b_birds.js)
   const t0=(f-4092)/30;for(let i=0;i<CBIRD.N;i++){const q=CBIRD.fly_(i,t0,gr),o=CBIRD.fly_(i,t0-.36/30,gr);if(!vis(q.p,1))continue;if(q.u<=0){B.sit.add(q.p[0],CITY.H(q.p[0],q.p[2])+.10,q.p[2],i*2.4, 0,0,0,0, q.p[0],CITY.H(q.p[0],q.p[2])+.10,q.p[2],.84+.14*((i*.53)%1), i*.137%1,0,0,sin(t*1.3+i)*.8);continue;}
     B.fly.add(q.p[0],q.p[1],q.p[2],q.yaw, q.pitch,q.roll,q.ph,q.amp, o.p[0],o.p[1],o.p[2],.84+.14*((i*.53)%1), i*.137%1,o.ph,q.spread,0);}}}
  // palms near by wear lights in their crowns and round their trunks
  for(const q of S.trees){if(q.t!=='palm')continue;const d=d2(q.x,q.y+8,q.z);if(d>520||!vis([q.x,q.y+6,q.z],5))continue;const k=q.s*(1-sstep(420,520,d));H.add(q.x+.4,q.y+7.6*q.s,q.z,4.2,.11*k,.075*k,.025*k,1);if(d<230){const n=(1-sstep(180,230,d))*k;for(let j=0;j<12;j++){const a=j*2.4;H.add(q.x+cos(a)*.3+.4*j/12,q.y+(1+j*.52)*q.s,q.z+sin(a)*.3,.11,2.8*n,1.9*n,.8*n);}}}
  // the big wheel turns once in forty seconds; its cabins hang level
  {const[x,y,z]=S.wheel;if(vis([x,y,z],16)&&d2(x,y,z)<1600){const rz=t*2*PI/40;T.wheel.add(x,y,z,0,1,1,1,0);const n=T.wheel.n;T.wheel.d[(n-1)*12+11]=0;T.stand_.add(x,y,z,0,1,1,1,0);
     for(let i=0;i<16;i++){const a=i/16*2*PI+rz,px=x+cos(a)*11,py=y+sin(a)*11;T.cabin.add(px,py-.7,z,0,1,1,1,(i*.173)%1);H.add(px,py,z+.9,.35,3,1.6+.8*(i&1),.6+1.6*(i%3===0));}
     for(let i=0;i<16;i++)for(const r of[3.6,7.2,10.9]){const a=i/16*2*PI+rz;H.add(x+cos(a)*r,y+sin(a)*r,z+.8,.26,.6+2.4*(r>10),1.8,2.6-1.8*(r>10));}H.add(x,y,z,15,.10,.05,.08,1);}}
  // cats that sit about, the steam and the moths
  if(!mirror){for(const[x,y,z,a,c]of S.furn.cats){const d=d2(x,y,z);if(d>CUT.cat||!vis([x,y+.5,z],2))continue;const k=fade(d,CUT.cat);K.sit.add(x,y+.1,z,a, k,0,sin(t*.4+c*30)*.8+.3*sin(t*.23+c*70),.12*sin(t*.31+c*9), x,y+.1,z,(c*7.3)%1, t*(.8+c)+c*40,tp*(.8+c)+c*40,0,0);}
   CFURN.air(H,S.furn,S.lamps,t,eye,vis);}
  CSHADE.clear();if(!mirror){CSHADE.gather(T,eye);for(let i=0;i<T.hedge.n;i++){const o=i*12,D=T.hedge.d;CSHADE.rect(D[o],D[o+1],D[o+2],D[o+3],.35*D[o+4],.5*D[o+6],.6);}
   for(const q of S.trees){const d=d2(q.x,q.y+2,q.z);if(d<330&&vis([q.x,q.y+2,q.z],5))CSHADE.put({plane:'tree',citrus:'tree',pine:'pine_',cypress:'cypress_',palm:'palm_'}[q.t]||'tree',q.x,q.y,q.z,q.a,q.s,q.s,1-sstep(210,330,d));}
   for(const F of[K.sit,K.walk,B.sit])for(let i=0;i<F.n;i++){const o=i*16,D=F.d,d=d2(D[o],D[o+1],D[o+2]);if(d<75&&abs(D[o+1]-CITY.H(D[o],D[o+2])-.1)<.12)CSHADE.put(F===B.sit?'bird_':'cat_',D[o],D[o+1],D[o+2],D[o+3],1,1,1-sstep(50,75,d));}}CHIDE.end();
 },
 draw(X){if(X.pass==='pano')return;Object.assign(X.u,CLITE.u);if(!this.cache||this.cache!==X){this.lists(X);this.cache=X;}
  if(X.pass==='main'){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(-2,-8);gl.depthMask(false);
   this.pr.use({...X.u,uWalk:1,uEX:[1e6,1e6]});this.walk.draw();this.pr.use({...X.u,uWalk:0,uEX:[1e6,1e6]});this.road.draw();
   const F=S.fountains;this.ps.use({...X.u,uF0:F[0],uF1:F[1],uF2:F[2]});this.sq.draw();CGARD.draw(X,this.gard);CSHADE.draw(X);gl.depthMask(true);gl.disable(gl.POLYGON_OFFSET_FILL);}
  for(const k in this.T){if(k==='wheel'){this.pt.use({...X.u,uSpin:1});this.T[k].draw();}}this.pt.use({...X.u,uSpin:0});for(const k in this.T)if(k!=='wheel')this.T[k].draw();
  if(X.pass!=='mirror'){this.pt.use({...X.u,uSpin:0,uRoom:1});for(const k in this.TB)this.TB[k].draw();this.pt.use({...X.u,uSpin:0,uRoom:0});}
  // the trees: the edges of the leaves take their share of the four samples (the alpha of the picture stays)
  if(X.pass==='main'){gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,false);}CTREE.draw(X);gl.colorMask(true,true,true,true);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);if(X.pass==='main'){CBIRD.prog().use(X.u);this.B.fly.draw();this.B.sit.draw();const pc=CCAT.prog();pc.use({...X.u,uWalk:0});this.K.sit.draw();pc.use({...X.u,uWalk:1});this.K.walk.draw();}
  CFOUNT.draw(X,S.fountains);this.pt.use({...X.u,uSpin:0,uRoom:0});
  if(X.pass==='main'){S.flags.n=0;S.flags.add(0,0,0,0,1,1,1,0);S.flags.draw();S.bunt.draw(X);if(JOURNEY||JX){this.pt.use({...X.u,uSpin:0});S.wash.n=0;S.wash.add(0,0,0,0,1,1,1,0);S.wash.draw();S.cwash.draw(X);CBALC.cloth().draw(X);}}gl.bindVertexArray(null);},
 glow(X){if(X.pass==='pano')return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);if(X.pass==='main'){this.pl_=this.pl_||new Prog('cstreet_lie',CITYFS+FS_L(),CITYVS+VS_L);this.pl_.use({...X.u,uLawn:CITY.lawnMap.get(S),uLawnB:CITY.lawnMap.box});this.Ly.draw();}CWHEEL.glow(X,S.wheel);if(X.pass==='main'){CFOUNT.glow(X,S.fountains);CEVT.glow(X);}this.ph.use({...X.u,uH:X.pass==='mirror'?H>>1:H});this.H.draw();gl.bindVertexArray(null);}};
})();
