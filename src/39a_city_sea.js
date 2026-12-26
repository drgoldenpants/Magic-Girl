// ---------- the city by the sea: evening sky, ground and mountains, harbour and yachts, the rock with the palace (scene E, see tools/CITY.md) ----------
(()=>{
const MOON=CITY.moon=V.norm([.60,.215,-.77]);
// ---- lamps and small lights: one set of discs that never get smaller than a pixel, blended over everything solid (also seen in the water)
const LEDGE=[];const LAMPS=[];const lamp=(x,y,z,r,c,k=1,kind=0)=>LAMPS.push(x,y,z,r,c[0]*k,c[1]*k,c[2]*k,kind);
const WARM=[1,.60,.26],WHITE=[.85,.9,1],RED=[1,.12,.06],GREEN=[.1,1,.45],AQUA=[.1,.75,.9];
// ---- geometry: position, normal, material, uv (metres)
class Geo{constructor(){this.v=[];}
 tri(a,b,c,m,ua=[0,0],ub=[0,0],uc=[0,0]){const n=V.norm(V.cross(V.sub(b,a),V.sub(c,a)));for(const[p,u]of[[a,ua],[b,ub],[c,uc]])this.v.push(p[0],p[1],p[2],n[0],n[1],n[2],m,u[0],u[1]);}
 quad(a,b,c,d,m,u=[[0,0],[1,0],[1,1],[0,1]]){this.tri(a,b,c,m,u[0],u[1],u[2]);this.tri(a,c,d,m,u[0],u[2],u[3]);}
 // box: centre of its foot, size, turn about y
 box(x,y,z,w,h,d,m,rot=0){const c=cos(rot),s=sin(rot),P=(a,b,e)=>[x+c*a*w/2+s*e*d/2,y+b*h,z-s*a*w/2+c*e*d/2],S=[[-1,1,1,1,w],[1,1,1,-1,d],[1,-1,-1,-1,w],[-1,-1,-1,1,d]];
  for(const[a,e,b,f,l]of S)this.quad(P(a,0,e),P(b,0,f),P(b,1,f),P(a,1,e),m,[[0,0],[l,0],[l,h],[0,h]]);this.quad(P(-1,1,1),P(1,1,1),P(1,1,-1),P(-1,1,-1),m,[[0,0],[w,0],[w,d],[0,d]]);}
 // a bar from a to b of thickness t
 bar(a,b,t,m){const d=V.norm(V.sub(b,a)),r=V.norm(V.cross(d,abs(d[1])>.9?[1,0,0]:[0,1,0])),u=V.cross(r,d),P=(p,i,j)=>[0,1,2].map(k=>p[k]+(r[k]*i+u[k]*j)*t/2);
  for(const[i,j,k,l]of[[-1,1,1,1],[1,1,1,-1],[1,-1,-1,-1],[-1,-1,-1,1]])this.quad(P(a,i,j),P(a,k,l),P(b,k,l),P(b,i,j),m);}
 cyl(x,y,z,r0,r1,h,n,m,cap=true){for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,p=(t,r,yy)=>[x+cos(t)*r,yy,z+sin(t)*r],l=2*PI*r0/n;this.quad(p(a,r0,y),p(b,r0,y),p(b,r1,y+h),p(a,r1,y+h),m,[[i*l,0],[(i+1)*l,0],[(i+1)*l,h],[i*l,h]]);if(cap&&r1>.01)this.tri([x,y+h,z],p(a,r1,y+h),p(b,r1,y+h),m);}}
 dome(x,y,z,r,h,m,n=10){for(let j=0;j<5;j++){const a=j/5*PI/2,b=(j+1)/5*PI/2;this.cyl(x,y+h*sin(a),z,r*cos(a),r*cos(b),h*(sin(b)-sin(a)),n,m,false);}}
 // walls round a plan outline [x,z], the top pulled back by rake at the front (+z); roof closed
 prism(O,y0,y1,m,roof,rake=0){const n=O.length,cz=O.reduce((s,p)=>s+p[1],0)/n,zm=max(...O.map(p=>p[1])),z0=min(...O.map(p=>p[1])),T=O.map(([x,z])=>[x*.97,z-rake*sstep(cz,zm,z)]);let u=0;
  for(let i=0;i<n;i++){const a=O[i],b=O[(i+1)%n],c=T[(i+1)%n],d=T[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);this.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[c[0],y1,c[1]],[d[0],y1,d[1]],m,[[u,0],[u+l,0],[u+l,y1-y0],[u,y1-y0]]);u+=l;}
  if(roof!=null)for(let i=0;i<n;i++){const d=T[i],c=T[(i+1)%n];this.tri([0,y1,cz],[d[0],y1,d[1]],[c[0],y1,c[1]],roof,[0,0],[d[0],d[1]],[c[0],c[1]]);}}
 // from vertex i0 on: normals averaged where corners meet and turned away from the middle c(p): round instead of in facets
 smooth(i0,c){const v=this.v,M=new Map(),K=i=>Math.round(v[i]*40)+','+Math.round(v[i+1]*40)+','+Math.round(v[i+2]*40);for(let i=i0;i<v.length;i+=9){const q=c([v[i],v[i+1],v[i+2]]),s=(v[i]-q[0])*v[i+3]+(v[i+1]-q[1])*v[i+4]+(v[i+2]-q[2])*v[i+5]<0?-1:1,k=K(i);let n=M.get(k);if(!n)M.set(k,n=[0,0,0]);for(let e=0;e<3;e++)n[e]+=v[i+3+e]*s;}
  for(let i=i0;i<v.length;i+=9){const n=M.get(K(i)),l=Math.hypot(...n)||1;for(let e=0;e<3;e++)v[i+3+e]=n[e]/l;}}
 // a clump of leaves, r wide and h high, with bumps by the seed s; lo: where it ends below (-1..0)
 blob(x,y,z,r,h,m,s,n=7,k=3,lo=-.6){const i0=this.v.length,P=(i,j)=>{const a=mix(Math.asin(lo),PI/2,j/k),b=(i%n)/n*2*PI+s*2.4,q=.80+.42*noise3(cos(b)*1.4+s*7,a*1.6+s*3,sin(b)*1.4),c=cos(a)*r*q;return[x+cos(b)*c,y+sin(a)*h*(j===k?1:q),z+sin(b)*c];};
  for(let j=0;j<k;j++)for(let i=0;i<n;i++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);if(j===k-1)this.tri(b,a,c,m);else this.quad(b,a,d,c,m);}for(let i=0;i<n;i++)this.tri([x,y+lo*h*.8,z],P(i,0),P(i+1,0),m);this.smooth(i0,()=>[x,y,z]);}
 // weld: corners that several faces share are worked out only once (trees: leaves have no use for the place on the face, so it does not keep them apart)
 mesh(inst,sizes){if(this.weld){const v=this.v,M=new Map(),o=[],I=[];for(let i=0;i<v.length;i+=9){const q=v.slice(i,i+9);if(q[6]===14||q[6]===28)q[7]=q[8]=0;const k=q.map(x=>Math.fround(x)).join();let n=M.get(k);if(n===undefined){M.set(k,n=o.length/9);o.push(...q);}I.push(n);}return new Mesh(new Float32Array(o),[3,3,1,2],I,inst,sizes);}return new Mesh(new Float32Array(this.v),[3,3,1,2],null,inst,sizes);}
 // what stands still, cut into pieces of the land, so that only those in view are drawn
 pieces(s=420){const v=this.v,B=new Map();for(let i=0;i<v.length;i+=27){const k=Math.floor((v[i]+v[i+9]+v[i+18])/3/s)+','+Math.floor((v[i+2]+v[i+11]+v[i+20])/3/s);let b=B.get(k);if(!b)B.set(k,b={v:[],lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9]});for(let e=0;e<27;e++)b.v.push(v[i+e]);for(let c=0;c<27;c+=9)for(let e=0;e<3;e++){b.lo[e]=min(b.lo[e],v[i+c+e]);b.hi[e]=max(b.hi[e],v[i+c+e]);}}
  return[...B.values()].map(b=>({m:new Mesh(new Float32Array(b.v),[3,3,1,2]),c:[0,1,2].map(e=>(b.lo[e]+b.hi[e])/2),r:Math.hypot(...[0,1,2].map(e=>(b.hi[e]-b.lo[e])/2))}));}}
// ---- the boats are in 39a_city_boats.js. Nobody sits here: a chair with its cushion and a lantern
const guest=(G,x,y,z,m)=>{G.box(x,y,z,.62,.30,1.25,15);G.box(x,y+.30,z,.56,.12,1.2,m);G.box(x,y+.30,z-.62,.56,.72,.12,m);G.cyl(x+.55,y,z+.2,.12,.12,.06,6,7);G.cyl(x+.55,y+.06,z+.2,.09,.09,.28,6,27,false);G.cyl(x+.55,y+.34,z+.2,.13,.03,.10,6,7);};
// ---- trees and the furniture of the promenade
// each kind stands in three shapes (w: 0, 1, 2), so that no two neighbours are the same: leaning trunks, open crowns with gaps, clumps of unlike size
const twig=(w,k,j)=>{const a=sin(w*57.3+k*127.1+j*311.7+2.1)*43758.5453;return a-Math.floor(a);};
function cypress(w=0){const G=new Geo(),H=[9.2,8.1,10.0][w],B=[.95,1.12,.80][w];G.cyl(0,0,0,.2,.14,1,5,15,false);
 // a slim body with ribs of twigs, and tufts that stand off from it
 const i0=G.v.length,N=9,M=7,P=(i,j)=>{const b=(i%N)/N*2*PI,t=j/M,q=(.62+.76*noise3(cos(b)*2.1+w*9+3,j*1.9,sin(b)*2.1+j))*B*pow_(t),l=.18*sin(t*5+w*2);return[cos(b)*q+l*t,.35+t*H,sin(b)*q+l*t*.6];};
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=P(i,j),b=P(i+1,j),c=P(i+1,j+1),d=P(i,j+1);if(j===M-1)G.tri(b,a,c,28);else G.quad(b,a,d,c,28);}G.smooth(i0,p=>[0,p[1]-.25,0]);
 for(let k=0;k<7;k++){const t=.12+.80*(k+twig(w,k,0)*.8)/7,a=k*2.4+w,r=B*pow_(t)*.72;G.blob(cos(a)*r,.35+t*H,sin(a)*r,.34+.20*(1-t),.75+.5*twig(w,k,1),28,k+w*8,5,3,-.8);}return G;}
const pow_=t=>t<=.001?.45:Math.pow(Math.max(0,1-t),.62)*Math.min(1,.55+t*2.6);
function stonePine(w=0){const G=new Geo(),lx=[.5,-.7,.2][w],lz=[.2,.4,-.6][w],F=[3.3,3.7,2.9][w];G.bar([0,-.4,0],[lx*.6,F*.55,lz*.6],.46,15);G.bar([lx*.6,F*.5,lz*.6],[lx,F+.2,lz],.36,15);
 // a wide, flat, broken umbrella: the middle a little higher, its edge ragged
 const n=[9,8,10][w];for(let k=0;k<n;k++){const a=k*2.4+w*1.3,o=k===0?0:(.75+1.75*Math.sqrt(k/n))*(.8+.4*twig(w,k,0)),x=lx+cos(a)*o,z=lz+sin(a)*o,y=F+1.45-.18*o+.45*(twig(w,k,1)-.5),r=(k===0?1.35:.85+.65*twig(w,k,2));G.blob(x,y,z,r,.52+.30*twig(w,k,3),14,k+1+w*20,6,3,-.35);if(k%2===0)G.bar([lx,F-.1,lz],[mix(lx,x,.85),y-.12,mix(lz,z,.85)],.13,15);}return G;}
// a tree with a full crown, as in gardens and squares
function roundTree(w=0){const G=new Geo(),lx=[.15,-.3,.25][w];G.bar([0,-.4,0],[lx,2.5,.1],.38,15);
 const n=[10,9,11][w],Hc=[4.5,4.2,4.9][w];for(let k=0;k<n;k++){const u=(k+.5)/n*2-1,a=k*2.4+w*.9,rr=Math.sqrt(1-u*u*.9)*(1.25+.55*twig(w,k,0)),x=lx+cos(a)*rr,z=sin(a)*rr,y=Hc+u*1.75+.3*(twig(w,k,1)-.5),r=.85+.55*twig(w,k,2);G.blob(x,y,z,r,r*(.72+.25*twig(w,k,3)),14,k+9+w*20,6,3,-.7);if(k<4)G.bar([lx,2.2,.1],[mix(lx,x,.75),mix(2.4,y,.75),z*.75],.14,15);}return G;}
function shrub(w=0){const G=new Geo();for(let k=0;k<5;k++){const a=k*2.4+w,o=k?.75+.4*twig(w,k,0):0,r=(k?.62:.95)+.35*twig(w,k,1);G.blob(cos(a)*o,r*.30,sin(a)*o,r,r*(.62+.25*twig(w,k,2)),14,k+20+w*9,6,3,-.4);}return G;}
// the same three trees for far slopes: few faces, broken outline
const farTree=k=>(w=0)=>{const G=new Geo();if(k==='cypF'){G.blob(0,3.6,0,1.15,4.6,28,w*7+2,5,3,-.75);return G;}if(k==='pineF'){G.cyl(0,-.4,0,.3,.2,4.2,3,15,false);G.blob(.3,4.5,.2,2.6,1.0,14,w*9+1,6,2,-.35);G.blob(-1.4,4.9,-.7,1.5,.9,14,w*9+4,5,2,-.35);return G;}
 G.blob(.3,3.3,0,2.3,2.4,14,w*9+3,6,2,-.75);G.blob(-1.2,2.9,.8,1.6,1.7,14,w*9+6,5,2,-.75);G.blob(.6,4.7,-.7,1.3,1.4,14,w*9+8,5,2,-.6);return G;};
function palm(){const G=new Geo(),H=8.5;let p=[0,0,0];for(let i=0;i<6;i++){const q=[.04*(i+1)*(i+1),H*(i+1)/6,0];G.cyl(p[0],p[1],0,.26-i*.022,.24-i*.022,q[1]-p[1],7,15,false);p=q;}
 for(let k=0;k<11;k++){const a=k/11*2*PI+.3,d=[cos(a),sin(a)],s=[-d[1],d[0]],up=k%2?1.5:.7;let prev=null;for(let i=0;i<=6;i++){const t=i/6,r=t*3.6,y=H+up*sin(t*2.2)-t*t*2.0,w=.62*sin(PI*min(.95,t*.9+.06)),c=[p[0]+d[0]*r,y,d[1]*r],L=[c[0]+s[0]*w,y-w*.5,c[2]+s[1]*w],R_=[c[0]-s[0]*w,y-w*.5,c[2]-s[1]*w];
   if(prev){G.quad(prev[0],c,L,prev[1],29,[[0,(i-1)/6],[1,t],[1,t],[0,(i-1)/6]]);G.quad(prev[0],c,R_,prev[2],29,[[0,(i-1)/6],[1,t],[1,t],[0,(i-1)/6]]);}prev=[c,L,R_];}}
 G.dome(p[0],H-.2,0,.45,.6,15,7);return G;}
function parasol(){const G=new Geo();G.cyl(0,0,0,.05,.05,2.5,5,4,false);G.cyl(0,2.1,0,1.7,0,.7,9,30,false);G.cyl(.0,0,0,.55,.55,.75,8,0);for(let k=0;k<4;k++){const a=k*PI/2+.7;G.box(cos(a)*1.1,0,sin(a)*1.1,.45,.5,.45,15);if(k&1)guest(G,cos(a)*1.1,0,sin(a)*1.1,23+k%3);}return G;}
function plants(){const R=rng(3303),P=CITY.plan(),I={cyp:[],pine:[],shr:[],palm:[],par:[],oak:[],pineF:[],oakF:[],cypF:[]},put=(k,x,z,s,y)=>I[k].push(x,y==null?farH(x,z)-.15:y,z,R()*7,s,R(),R(),1);
 const empty=(x,z)=>{const i=(x-CITY.X0)/P.cs|0,j=(z-CITY.Z0)/P.cs|0;if(i<1||j<1||i>=P.nx-1||j>=P.nz-1)return false;const q=j*P.nx+i;return!(P.occ[q]||P.occ[q+1]||P.occ[q-1]||P.occ[q+P.nx]||P.occ[q-P.nx])&&CITY.d(x,z)>11&&CITY.rock(x,z)>6&&!(x>-40&&z<712&&z>-1160&&CITY.e(x,z)<0);};
 // the plots of the houses: trees behind the gardens, in the round beds of the squares (the same chances as in the ground, 39a_city_yards.js), along the walls of the yards
 {const Y=CITY.yard.make(),K=Y.KIND,h12=(x,y)=>{let n=(Math.imul(x,1597334673)^Math.imul(y,3812015801))>>>0;n=Math.imul(n^(n>>>15),2246822519)>>>0;return((n^(n>>>13))>>>8)*5.9604645e-8;};
  for(const{q,i,D,st}of Y.lots){const g=(k,u,v,s)=>{const[x,z]=Y.world(q,u,v);if(Y.mine(i,x,z)&&CITY.d(x,z)>11)put(k,x,z,s);},hw=q.w/2,hd=q.d/2,back=()=>-hd-1.8-R()*max(D-3,1),any=()=>{const a=R();return a<.2?'cyp':a<.36?'pine':a<.72?'oak':'shr';};
   if(st===K.garden)for(let k=0,n=3+D*.35;k<n;k++)g(any(),(R()-.5)*q.w,back(),.55+R()*.6);
   else if(st===K.villa)for(let k=0;k<7;k++)g(R()<.35?'palm':any(),(R()-.5)*(q.w+12),(R()<.6?-1:1)*(hd+2+R()*max(D-2,3)),.6+R()*.6);
   else if(st===K.patio){g(R()<.5?'palm':'cyp',(R()-.5)*q.w,back(),.6+R()*.4);g('shr',(R()-.5)*q.w,back(),.7);}
   else if(st===K.cars){for(let k=0;k<3;k++)g(R()<.6?'oak':'cyp',(R()-.5)*q.w,-hd-max(D-1.2,6.6),.55+R()*.4);}
   else if(st===K.plaza)for(let a=-6;a<6;a++)for(let b=-6;b<6;b++){const u=(a+.5)*6.4,v=(b+.5)*6.4,o=Math.hypot(max(abs(u)-hw,0),max(abs(v)-hd,0));if(o<3.6||o>13||h12(a+i*7+300,b+i*7+300)>=.55)continue;g(q.seed*7%1<.62?'oak':'palm',u,v,.62+R()*.3);}}
  for(let n=0,i=0;i<60000&&n<2600;i++){const x=CITY.X0+R()*(490-CITY.X0),z=CITY.Z0+R()*(CITY.Z1-CITY.Z0);if(!empty(x,z)||Y.da[Y.at(x,z)]<15)continue;n++;const k=R(),clump=noise3(x*.012,2,z*.012);put(k<.2+(clump>.55?.3:0)?'cyp':k<.42?'pine':k<.66?'oak':'shr',x,z,.6+R()*.6);}}
 for(let i=0;i<9000;i++){const x=-1100+R()*520,z=-1500+R()*3060;if(CITY.e(x,z)<660)continue;put(R()<.45?'pine':R()<.35?'cyp':R()<.5?'oak':'shr',x,z,.9+R()*.9);}
 // trees on the hills south of the town, where the eye passes close over their crest
 for(let i=0;i<5200;i++){const x=-760+R()*1160,z=1360+R()*560,e=CITY.e(x,z);if(e<664||e>1180||CITY.d(x,z)<14||noise3(x*.013+7,5.1,z*.013)<.36+.2*R()||CITY.plan().lots.some(q=>q.z>1330&&abs(q.x-x)<15&&abs(q.z-z)<15))continue;const k=R();put(k<.42?'pine':k<.72?'oak':k<.84?'cyp':'shr',x,z,.8+R()*.8,farH(x,z)-.25);}
 for(const[x,y,z,s]of LEDGE)put('shr',x,z,s,y);
 // promenade: palms, parasols of the cafes with their light
 for(let z=262;z<=682;z+=11){put('palm',34.5,z,.85+R()*.3,3.2);if(R()<.55){const zz=z+5.5,x=38.5;put('par',x,zz,1,3.25);lamp(x,5.2,zz,.16,WARM,2.4);}}
 for(let x=52;x<=424;x+=12){put('palm',x,703,.85+R()*.3,3.2);put('palm',x+6,237.5,.8+R()*.3,3.2);if(R()<.4){put('par',x+6,697.5,1,3.25);lamp(x+6,5.2,697.5,.16,WARM,2.4);}}
 for(const k in DECOR)for(let i=0;i<DECOR[k].length;i++)I[k].push(DECOR[k][i]);
 return I;}
// ---- where everything lies: fleet, quays, breakwaters, rock
// many copies of one thing: each picture only those in view are handed over, the plain shape for those far off
class Bunch{constructor(data,near,far,radius,dist){this.n=data.length/8;this.d=new Float32Array(data);this.r=radius;this.dist=dist;this.b=new Float32Array(data.length);
  this.m=[near,far||near].map((g,i)=>{if(i&&!far)return null;const m=g.mesh(new Float32Array(8),[4,4]);gl.bindVertexArray(m.vao);m.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.ib);gl.bufferData(gl.ARRAY_BUFFER,data.length*4,gl.DYNAMIC_DRAW);for(const[l,o]of[[4,0],[5,16]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,o);gl.vertexAttribDivisor(l,1);}gl.bindVertexArray(null);return m;});}
 draw(X,plain){const d=this.d,e=X.cam.pos,pick=[[],[]];for(let i=0;i<this.n;i++){const o=i*8,c=[d[o],d[o+1]+this.r*.3,d[o+2]],r=this.r*d[o+4];if(!X.vis(c,r))continue;pick[this.m[1]&&(plain||Math.hypot(c[0]-e[0],c[1]-e[1],c[2]-e[2])-r>this.dist)?1:0].push(o);}
  pick.forEach((L,k)=>{if(!L.length)return;const m=this.m[k];let j=0;for(const o of L){for(let q=0;q<8;q++)this.b[j++]=d[o+q];}gl.bindBuffer(gl.ARRAY_BUFFER,m.ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,this.b,0,j);m.draw(gl.TRIANGLES,L.length);});}}
function layout(){const R=rng(5150),D_=CITY.fleet(Geo,false),lo=CITY.fleet(Geo,true),I={};for(const k in D_)I[k]=[];
 const G=new Geo(),glow=[];   // glow: [x,z,radius,r,g,b] light in the water
 // head: angle about y (0 = bow to +z, south)
 const way=[];for(let f=4340;f<=4520;f+=2){const c=CITY.cam(f),w=c.w;way.push(c.pos,[c.pos[0]-w[8]*4.5,c.pos[1]-w[9]*4.5,c.pos[2]-w[10]*4.5]);}
 const boat=(k,x,z,head,sc=1,lights=true)=>{if(k[0]==='s'&&way.some(p=>Math.hypot(p[0]-x,p[2]-z)<D_[k].L*.5+3&&p[1]<D_[k].top*sc+3))k='m18';const d=D_[k],r2=R(),home=CITY.aboard(d.L,r2);I[k].push(x,0,z,head,sc,R(),r2,0);const c=cos(head),s=sin(head);if(lights){const on=R();for(const[px,py,pz,r,col,int]of d.pts){const aq=col[0]===.1&&col[1]===.75;if(!home&&(aq||col[2]<.5))continue;if(aq&&on<.30)continue;const X=x+(c*px+s*pz)*sc,Z=z+(-s*px+c*pz)*sc;lamp(X,py*sc,Z,r,col,int*(home?1.4:.6));if(aq){const h=on*37%1;glow.push(X,Z,4.4+d.L*.07,...(h<.42?[.02,.40,.50]:h<.70?[.02,.17,.56]:h<.88?[.16,.40,.50]:[.02,.44,.26]));}}}};
 // a pontoon or quay face with boats stern to it: from a to b, boats lie towards side (unit x,z)
 const berth=(a,b,side,pick,gap=1.0,skip=0)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l];for(let t=2;t<l-2;){const k=pick(t),d=D_[k],sc=.84+R()*.32,w=d.B*sc+gap;if(t+w>l)break;if(R()>=skip){const c=t+w/2,off=d.L*sc*.5+d.L*.08+1.2,x=a[0]+u[0]*c+side[0]*off,z=a[1]+u[1]*c+side[1]*off,head=Math.atan2(side[0],side[1]);boat(k,x,z,head,sc);
    G.bar([a[0]+u[0]*(c-w*.2),.7,a[1]+u[1]*(c-w*.2)],[x-side[0]*d.L*sc*.48-u[0]*d.B*.3,d.Dk*sc*.8,z-side[1]*d.L*sc*.48-u[1]*d.B*.3],.07,15);G.bar([a[0]+u[0]*(c+w*.2),.7,a[1]+u[1]*(c+w*.2)],[x-side[0]*d.L*sc*.48+u[0]*d.B*.3,d.Dk*sc*.8,z-side[1]*d.L*sc*.48+u[1]*d.B*.3],.07,15);{const px=a[0]+u[0]*(c+w*.5)+side[0]*(d.L*.55),pz=a[1]+u[1]*(c+w*.5)+side[1]*(d.L*.55);G.cyl(px,-.6,pz,.17,.15,2.3,7,15);G.cyl(px,1.7,pz,.20,.12,.16,7,0);}}t+=w;}};
 const jetty=(a,b,w=3)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),u=[(b[0]-a[0])/l,(b[1]-a[1])/l],rot=Math.atan2(u[0],u[1]),cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2,at=(t,o,y)=>[a[0]+u[0]*t+u[1]*o,y,a[1]+u[1]*t-u[0]*o],h=w*.47;G.box(cx,.1,cz,w,.55,l,17,rot);
  for(let t=0;t<l;t+=30){const e=min(t+30,l);G.quad(at(t,-h,.70),at(t,h,.70),at(e,h,.70),at(e,-h,.70),37,[[-h,t],[h,t],[h,e],[-h,e]]);}for(const s of[-1,1])G.bar(at(0,s*(w*.5+.03),.52),at(l,s*(w*.5+.03),.52),.16,15);
  for(let t=1.5;t<l;t+=3)for(const s of[-1,1]){const p=at(t,s*w*.44,0),q=at(t,s*w*.55,0);G.box(p[0],.70,p[2],.12,.12,.42,7,rot);G.cyl(q[0],-.6,q[2],.16,.16,1.65,7,15);}
  for(let t=3;t<l;t+=9)for(const s of[-1,1]){const p=at(t,s*w*.42,0);G.cyl(p[0],.7,p[2],.07,.07,.86,6,4);G.cyl(p[0],1.52,p[2],.12,.12,.06,6,7);lamp(p[0],1.5,p[2],.10,WARM,1.7);}
  // between the lamps: posts for power and water, boxes for gear, a coiled hose, a life ring on its stand
  for(let t=7.2,i=0;t<l-1;t+=4.5,i++)for(const s of[-1,1]){const k=(i*7+(s>0?3:0)+(l|0))%5,p=at(t,s*w*.40,0);if(k<2){G.box(p[0],.7,p[2],.24,1.0,.24,0,rot);G.box(p[0],1.38,p[2],.26,.12,.26,38,rot);}else if(k===2)G.box(p[0],.7,p[2],.5,.5,1.05,35,rot);else if(k===3){G.cyl(p[0],.7,p[2],.30,.26,.10,9,7);G.cyl(p[0],.8,p[2],.24,.20,.08,9,24);}else{G.box(p[0],.7,p[2],.08,1.25,.08,15,rot);const c=at(t,s*w*.40,1.62);for(let j=0;j<8;j++){const A=j/8*2*PI,B=(j+1)/8*2*PI,P=q=>[c[0]+u[0]*cos(q)*.30,c[1]+sin(q)*.30,c[2]+u[1]*cos(q)*.30];G.bar(P(A),P(B),.11,j&1?23:0);}}}};
 const small=()=>{const r=R();return r<.20?'m18':r<.31?'s12':r<.40?'s16':r<.50?'fish':r<.60?'launch':r<.70?'rib':r<.79?'cov':r<.89?'sport':r<.95?'scat':'m32';};
 for(const z of[318,398,478,558,636]){jetty([46,z],[104,z]);berth([50,z-1.6],[104,z-1.6],[0,-1],small);berth([50,z+1.6],[104,z+1.6],[0,1],small);}
 jetty([134,300],[134,642],3.6);berth([132,300],[132,642],[-1,0],()=>{const q=R();return q<.32?'m18':q<.52?'s12':q<.68?'s16':q<.82?'sport':q<.91?'launch':'scat';},1.0,.06);berth([136,304],[136,400],[1,0],()=>{const q=R();return q<.4?'m18':q<.6?'s12':q<.8?'sport':'launch';},1.2);berth([136,404],[136,640],[1,0],()=>{const q=R();return q<.3?'s16':q<.5?'s12':q<.65?'scat':q<.78?'sk':q<.9?'sport':'m18';},1.5,.05);
 jetty([230,300],[230,644],3.6);berth([228,300],[228,644],[-1,0],()=>R()<.45?'s16':R()<.5?'m18':'s12',1.5,.05);berth([232,300],[232,640],[1,0],()=>{const q=R();return q<.24?'m32':q<.44?'m32n':q<.62?'m27':q<.74?'sk':q<.86?'sport':q<.94?'m42':'scat';},1.6,.05);
 jetty([330,296],[330,404],4);berth([328,298],[328,404],[-1,0],()=>R()<.5?'m32':'m18',1.6);berth([332,298],[332,404],[1,0],()=>R()<.5?'m32n':R()<.5?'m42':'m27',1.6);
 jetty([330,550],[330,648],4);berth([328,550],[328,646],[-1,0],()=>R()<.5?'m32':'s16',1.6);berth([332,550],[332,646],[1,0],()=>R()<.4?'m32':R()<.5?'m42':'m27',1.6);
 // the big ones along the north and south quays and inside the breakwaters
 {let n=0;const big=['m55','sk','m65','m32n','m85','m42','m32','sport','m65','m27'];berth([56,691],[420,691],[0,-1],()=>{const k=big[n++%10];return k==='m85'?'m55':k;},2.2);n=3;berth([56,252],[424,252],[0,1],()=>big[n++%10]==='m32'?'m32':big[n%10],2.4);}
 berth([424,268],[424,400],[-1,0],()=>R()<.5?'m32':'m55',2.5,.1);berth([424,540],[424,676],[-1,0],()=>R()<.5?'m32':'m65',2.5,.1);
 // further out
 boat('ship',760,330,-.25);boat('m85',560,640,2.4);boat('m65',640,-60,-2.0);boat('s16',540,300,1.2);boat('m32',700,820,.6,1,true);
 // quay walls round the basin and along the sea, with copings, bollards, steps and lamps
 const wall=(P,out,lamps)=>{let s=0;for(let i=0;i+1<P.length;i++){const a=P[i],b=P[i+1],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.01)continue;let nx=-dz/l,nz=dx/l;if(nx*out(a)[0]+nz*out(a)[1]<0){nx=-nx;nz=-nz;}const e=(p,o,y)=>[p[0]+nx*o,y,p[1]+nz*o];
    G.quad(e(a,1.2,-2),e(b,1.2,-2),e(b,1.2,3.0),e(a,1.2,3.0),8,[[s,0],[s+l,0],[s+l,5],[s,5]]);G.quad(e(a,1.6,3.0),e(b,1.6,3.0),e(b,1.6,3.45),e(a,1.6,3.45),17);G.quad(e(a,1.6,3.45),e(b,1.6,3.45),e(b,-7,3.34),e(a,-7,3.34),8,[[s,0],[s+l,0],[s+l,8.6],[s,8.6]]);
    for(let t=Math.ceil(s/9)*9;t<s+l;t+=9){const u=(t-s)/l,p=[mix(a[0],b[0],u),mix(a[1],b[1],u)],q=e(p,1.0,3.45);G.cyl(q[0],3.45,q[2],.22,.3,.55,7,7);if(lamps&&t%27===0){const m=e(p,-.6,3.4);G.cyl(m[0],3.4,m[2],.1,.07,4.2,6,7);G.box(m[0],7.55,m[2],.45,.3,.45,16);lamp(m[0],7.75,m[2],.34,WARM,3.2);}else lamp(...e(p,1.66,2.7),.1,WARM,1.2);
     // between the bollards a timber that keeps the hulls off the stone, here and there a ladder down to the water
     if(t+4.5<s+l){const p2=[p[0]+dx/l*4.5,p[1]+dz/l*4.5],r2=Math.atan2(dx,dz),q3=e(p2,1.31,0);G.box(q3[0],-.7,q3[2],.24,3.5,.34,15,r2);if(t%36===9)for(const h of[-.24,.24]){const w=y=>{const v=e([p2[0]+dx/l*(1.3+h),p2[1]+dz/l*(1.3+h)],1.36,y);return v;};G.bar(w(-.6),w(3.9),.07,7);if(h>0)for(let y=-.3;y<3.4;y+=.36){const v=w(y);G.bar(v,[v[0]-dx/l*.48,y,v[2]-dz/l*.48],.05,7);}}}
     if(t%72===36)for(let k=0;k<6;k++){const q2=e([p[0]+dx/l*k*.55,p[1]+dz/l*k*.55],1.9,0);G.box(q2[0],-.3,q2[2],1.4,.6+k*.55,.55,17,Math.atan2(dx,dz));}}s+=l;}};
 {const P=[];const arc=(cx,cz,a0,a1)=>{for(let i=0;i<=8;i++){const a=mix(a0,a1,i/8);P.push([cx+24*cos(a),cz+24*sin(a)]);}};P.push([430,250]);arc(69,274,-PI/2,-PI);arc(69,666,PI,PI/2);P.push([430,690]);wall(P,p=>V.norm([330-p[0],0,470-p[1]]).filter((_,i)=>i!==1),true);}
 const coast=(z0,z1,far)=>{const P=[];for(let z=z0;z<=z1;z+=8){let a=0,b=1300;for(let i=0;i<22;i++){const m=(a+b)/2;CITY.d(m,z)>0?a=m:b=m;}P.push([a,z]);}return P;};
 wall(coast(-1180,24),()=>[1,0],true);wall([[430,208],[430,250]],()=>[1,0],false);
 // breakwaters: boulders and a walk on top, a lighthouse at each head of the mouth
 const boulder=(x,y,z,r)=>{const P=[[1,0,0],[0,1,0],[0,0,1],[-1,0,0],[0,-1,0],[0,0,-1]].map(p=>[x+p[0]*r*(.7+R()*.7),y+p[1]*r*(.5+R()*.5),z+p[2]*r*(.7+R()*.7)]);for(const s of[[0,1,2],[2,1,3],[3,1,5],[5,1,0],[2,4,0],[3,4,2],[5,4,3],[0,4,5]])G.tri(P[s[0]],P[s[1]],P[s[2]],22);};
 const mole=(a,b,col)=>{const l=Math.hypot(b[0]-a[0],b[1]-a[1]),rot=Math.atan2(b[0]-a[0],b[1]-a[1]);for(let t=0;t<l;t+=1.7)for(const s of[-1,1])for(let k=0;k<3;k++){const o=s*(5+k*2.2+R()*1.6),x=mix(a[0],b[0],t/l)+cos(rot)*o,z=mix(a[1],b[1],t/l)-sin(rot)*o;boulder(x,1.9-k*1.0,z,1.2+R()*.8);}
  G.box((a[0]+b[0])/2,-2,(a[1]+b[1])/2,9,5,l,17,rot);for(let t=8;t<l;t+=16){const x=mix(a[0],b[0],t/l),z=mix(a[1],b[1],t/l);G.cyl(x-3,3,z,.09,.07,3.4,6,7);lamp(x-3,6.5,z,.28,WARM,2.6);}
  G.cyl(b[0],.5,b[1],8,7,3.4,16,8);G.cyl(b[0],3.9,b[1],2.6,1.7,13,12,0);G.cyl(b[0],9,b[1],2.3,2.2,1.6,12,col===RED?23:24,false);G.cyl(b[0],16.9,b[1],2.5,2.5,.35,12,7);G.cyl(b[0],17.25,b[1],1.3,1.3,2,10,16,false);G.dome(b[0],19.25,b[1],1.6,1.4,7);lamp(b[0],18.3,b[1],1.3,col,7,1);for(let k=0;k<10;k++){const t=k/10*2*PI;G.bar([b[0]+cos(t)*2.4,17.25,b[1]+sin(t)*2.4],[b[0]+cos(t)*2.4,18.3,b[1]+sin(t)*2.4],.08,7);}};
 mole([436,252],[440,418],RED);mole([436,690],[440,522],GREEN);
 CITY.south({G,lamp,wall,jetty,boat,boulder,coast,DECOR,WARM,WHITE,RED,AQUA});CITY.belt.build({G,lamp,DECOR,WARM,WHITE});
 for(let i=0;i<14;i++){const x=262+R()*140,z=420+R()*110+(i<7?-4:60);G.cyl(x,-.3,z,.5,.35,1.2,8,i&1?23:24);lamp(x,1.1,z,.14,i&1?RED:GREEN,2,1);}
 for(let i=0;i<7307;i++)R();CITY.rockTown({G,lamp,DECOR,LEDGE,WARM,WHITE});
 lowland(G,R);
 villas(G);CITY.hill(G,{lamp,WARM,AQUA,WHITE,DECOR});CITY.woods({DECOR});
 return{D:D_,lo,I,G,glow};}
// x of the shore north of the harbour
function shore(z){let a=0,b=1300;for(let i=0;i<22;i++){const m=(a+b)/2;CITY.d(m,z)>0?a=m:b=m;}return a;}
// is any water in view? (the mirrored camera sees the same patch of it)
const WET=X=>[[240,470,330],[1500,-1600,1800],[1500,1600,1800],[1900,-6000,4200],[1900,6000,4200],[6000,0,5200]].some(([x,z,r])=>X.vis([x,0,z],r));
const DECOR={par:[],palm:[],cyp:[],shr:[],pine:[],oak:[],pineF:[],oakF:[],cypF:[]};
function lowland(G,R){const put=(k,x,z,s,y=3.15)=>DECOR[k].push(x,y,z,R()*7,s,R(),R(),1),rect=(x,z,w,d,m,y=3.25,h=.12)=>G.box(x,y,z,w,h,d,m);
 const post=(x,z)=>{G.cyl(x,3.2,z,.07,.05,3.4,5,7,false);lamp(x,6.75,z,.24,WARM,2.6);};
 const pool=(x,z,w,d)=>{rect(x,z,w+3,d+3,35,3.25,.14);rect(x,z,w,d,5,3.3,.14);lamp(x,3.8,z,.3,AQUA,2.2);for(let k=0;k<5;k++){const px=x-w/2+w*k/4;G.box(px,3.4,z+d/2+1.1,.6,.3,1.6,0);G.box(px,3.4,z-d/2-1.1,.6,.3,1.6,0);}put('par',x-w/2-1,z,1,3.4);put('par',x+w/2+1,z,1,3.4);};
 const court=(x,z)=>{rect(x,z,15,27,31,3.28);for(const sx of[-1,1])for(const sz of[-1,0,1]){const px=x+sx*9,pz=z+sz*13;G.cyl(px,3.2,pz,.09,.07,7,5,4,false);if(sz){G.box(px,10.1,pz,.5,.3,.5,16);lamp(px,10.3,pz,.3,WHITE,2.4);}}G.bar([x-7,3.9,z],[x+7,3.9,z],.12,0);};
 const pavilion=(x,z,w,d)=>{G.box(x,3.2,z,w,3.4,d,12);G.box(x,6.6,z,w+1.6,.3,d+1.6,17);G.box(x,6.45,z,w+1.2,.1,d+1.2,27);for(const e of[-1,1]){G.box(x+e*(w/2+.65),6.9,z,.22,.22,d+1.6,2);G.box(x,6.9,z+e*(d/2+.65),w+1.1,.22,.22,2);}G.box(x,6.9,z,w*.52,.62,d*.46,27);G.box(x,7.52,z,w*.58,.10,d*.52,2);for(const e of[-1,0,1])G.box(x+e*w*.26,6.9,z,.10,.64,d*.47,17);G.box(x,6.9,z,w*.53,.64,.10,17);lamp(x,4.6,z+d/2+1.2,.3,WARM,3);};
 // the strip between the race ground and the sea: from x 62 to the shore: gardens in squares, then a promenade and a beach
 for(let z=-1140;z<222;z+=34){const c=shore(z),x0=z>-1120&&z<186?131:63,x1=c-21;   // beside the straight the gardens of 39b lie (x -34..128, z -1100..200)
  rect((c-12),z,13,34.2,32,3.22,.1);rect(c-20.5,z,4,34.2,33,3.22,.14);
  for(let t=-16;t<16;t+=8){if(t%16===0)post(c-22.5,z+t);put('palm',c-19,z+t+4,.8+R()*.3);}
  for(let t=-14;t<16;t+=5.5)if(R()<.8){put('par',c-12+R()*4,z+t,.9,3.3);G.box(c-7.5,3.3,z+t-1,.7,.3,1.8,0);G.box(c-7.5,3.3,z+t+1,.7,.3,1.8,0);if(R()<.3)lamp(c-11,4.4,z+t,.2,WARM,1.8);}
  if(x1-x0<22)continue;const mid=(x0+x1)/2,w=x1-x0,k=R();rect(mid,z+15.5,w,3,33,3.2,.14);for(let x=x0+4+(z&7);x<x1;x+=23){post(x,z+15.5);}
  if(k<.3){pool(x0+12+R()*(w-26),z-4,12,8);pavilion(x1-8,z+4,9,7);}else if(k<.52&&w>40){court(x0+12,z-3);court(x0+31,z-3);pavilion(x1-8,z-6,10,8);}else{rect(mid,z-2,3,30,33,3.21,.12);for(let x=x0+9;x<x1-2;x+=21){post(x,z-2);}pavilion(x0+9+R()*(w-18),z-9,7,6);}
  for(let i=0;i<w*.55;i++){const x=x0+R()*w,zz=z-14+R()*27,q=R();put(q<.25?'cyp':q<.45?'pine':q<.6?'palm':'shr',x,zz,.55+R()*.45);if(i%5===0)lamp(x,3.6,zz,.16,WARM,1.6);}}
 // between boulevard and quay, south of the start: a garden with paths, pools and cafes
 for(let z=452;z<700;z+=31){rect(-11,z+14,50,3,33,3.2,.14);rect(-4,z,3,30,33,3.21,.12);for(let x=-31;x<14;x+=21)post(x,z+14);for(let t=-7;t<14;t+=17)post(-6.5,z+t);
  if((z/31|0)%3===0)pool(-22,z-1,11,9);else pavilion(-22+R()*6,z-2,9,8);for(let k=0;k<4;k++){const x=4+R()*9,zz=z-10+k*6;put('par',x,zz,1,3.3);lamp(x,5.2,zz,.18,WARM,2.2);}
  for(let i=0;i<26;i++){const x=-34+R()*47,zz=z-13+R()*24,q=R();if(Math.abs(x+4)<3||x>2&&q<.6)continue;put(q<.2?'cyp':q<.4?'palm':q<.5?'pine':'shr',x,zz,.55+R()*.4);}}}
// the houses on the slopes (where they stand: 39a_city_hills.js): villas on their terraces with lit windows and pools, villages round a church with a tower
function villas(G){const R=rng(8181),T=CITY.hills.make(),kit={lamp,WARM,AQUA,WHITE,DECOR};
 const at=(q,a,y,b)=>{const c=cos(q.rot),s=sin(q.rot);return[q.x+c*a+s*b,y,q.z-s*a+c*b];},roof=(q,a,y,b,w,d,h,m)=>{const W_=w/2+.4,D2=d/2+.4,r=max(W_-D2,.05),t=W_>=D2?[at(q,a-r,y+h,b),at(q,a+r,y+h,b)]:null,P=(u,v)=>at(q,a+u,y,b+v);
  if(t){G.quad(P(-W_,D2),P(W_,D2),t[1],t[0],m);G.quad(P(W_,-D2),P(-W_,-D2),t[0],t[1],m);G.tri(P(W_,D2),P(W_,-D2),t[1],m);G.tri(P(-W_,-D2),P(-W_,D2),t[0],m);}else{const k=D2-W_,e=at(q,a,y+h,b+k),f=at(q,a,y+h,b-k);G.quad(P(W_,D2),P(W_,-D2),f,e,m);G.quad(P(-W_,-D2),P(-W_,D2),e,f,m);G.tri(P(-W_,D2),P(W_,D2),e,m);G.tri(P(W_,-D2),P(-W_,-D2),f,m);}},
  block=(q,a,y,b,w,h,d,m)=>{const p=at(q,a,y,b);G.box(p[0],p[1],p[2],w,h,d,m,q.rot);};
 for(const q of T.houses){if(q.kind===3){ // flats: floors of glass between white slabs, each a little further back than the one below
   const n=3+(q.s*4|0),w=q.w+8,d=q.d+1;block(q,0,q.y-9,0,w+2,9.3,d+4,36);for(let i=0;i<n;i++){const b=-i*.55;block(q,0,q.y+i*3.25,b,w,2.95,d,19);block(q,0,q.y+i*3.25+2.95,b+.8,w+1.6,.30,d+2.6,33);block(q,0,q.y+i*3.25+2.83,b+.7,w+.8,.12,d+1.7,27);}block(q,w*.2,q.y+n*3.25,-n*.5,5,2.4,4,12);
   for(let i=0;i<5;i++)DECOR[R()<.5?'palm':'pine'].push(...(p=>[p[0],farH(p[0],p[2])-.2,p[2]])(at(q,(R()-.5)*w*1.3,0,d/2+4+R()*8)),R()*7,.7+R()*.4,R(),R(),1);continue;}
  if(!q.kind){CITY.villa(G,kit,R,{x:q.x,z:q.z,rot:q.rot,w:q.w,d:q.d,F:(6+R()*4)*clamp(1.35-q.g*1.05,.55,1)},farH,q.x<-1150?1.5:1);continue;}
  // a house of a village: plaster, a roof of tiles, on the lower side a floor more
  const lo=min(...[[-1,1],[1,1],[-1,-1],[1,-1]].map(([i,j])=>{const p=at(q,i*q.w/2,0,j*q.d/2);return farH(p[0],p[2]);})),y=q.y;block(q,0,lo-1,0,q.w,y-lo+1+q.h,q.d,R()<.8?12:13);roof(q,0,y+q.h,0,q.w,q.d,1.5+R()*.7,11);if(R()<.35)block(q,q.w*.25,y+q.h+.5,0,.7,1.9,.7,8);if(R()<.4)DECOR[R()<.5?'cyp':'pine'].push(...at(q,q.w/2+2.5,y-.8,q.d/2+1.5),R()*7,.6+R()*.4,R(),R(),1);}
 // the church: a nave, a tower with a pointed roof, both in the light of lamps on the ground
 for(const v of T.VIL){const q={x:v.x,z:v.z,rot:v.rot},y=v.y;block(q,0,y-6,0,9,15,19,13);roof(q,0,y+9,0,9,19,3.6,11);block(q,-7,y-6,5,5.4,28,5.4,13);block(q,-7,y+22,5,6.2,.6,6.2,8);roof(q,-7,y+22.6,5,5.4,5.4,7.5,18);
  for(const[a,b,k]of[[-10.6,8,1.2],[-3.6,9.5,1.2],[5.4,9,.9],[5.6,0,.9],[5.6,-8,.8]]){const p=at(q,a,0,b);lamp(p[0],max(farH(p[0],p[2]),y-1)+1.2,p[2],.5,WARM,3.4*k);}lamp(...at(q,-7,y+18,8.3),.5,WARM,2.2);}}
// (the rock with the castle and the old town: 39a_city_rock.js)
// ---- shader of everything built here
const FS_HARB=CITYFS+`uniform float uNl;in vec3 vP,vN,vL;in vec2 vU;flat in float vM;flat in vec4 vS;in vec4 vA,vB;uniform vec3 uFd;   // uFd: white flood lights beside the race track, whence they come and how strong; nothing in the city
float aa(float x,float a,float b){float w=fwidth(x)+1e-4;return smoothstep(a-w,a+w,x)-smoothstep(b-w,b+w,x);}
float bd(float x,float c,float h){float w=fwidth(x)+1e-4;return clamp((h-abs(x-c))/w+.5,0.,1.)*min(1.,2.*h/w);}
void main(){if(vP.y<uClip)discard;vec3 v=vP-uEye;float l=length(v);v/=l;vec3 n=normalize(vN);int m=int(vM+.5);if(dot(n,v)>0.&&m!=14&&m!=28)n=-n;vec3 al=D(206.,210.,216.),em=vec3(0.);float gloss=0.,flood=0.;
 if(m==0){gloss=.5;if(n.y>.9&&vP.y>11.){al=D(142.,130.,118.);gloss=0.;flood=.05;}}
 else if(m==26){float c=vU.x/2.3,far=smoothstep(.2,.6,fwidth(c)),rows=aa(vU.y,.95,1.5)*step(.45,vU.y);float g=rows*mix(aa(fract(c),.22,.80),.55,far);float r=h12(ivec2(int(floor(c)),int(vS.x*63.)));float hp=fract(vS.x*13.7+vS.y*5.3);al=hp<.58?al:hp<.70?D(226.,208.,172.):hp<.82?D(36.,54.,100.):hp<.90?D(128.,136.,150.):hp<.95?D(34.,76.,66.):D(110.,34.,44.);al=mix(al,D(14.,20.,34.),g);em=vec3(1.,.66,.32)*g*mix(step(r,.34)*(.5+fract(r*31.)),.3,far);al=mix(al,D(34.,46.,76.),aa(vU.y,.42,.62));gloss=.7;}
 else if(m==27){al=D(120.,110.,100.);em=vec3(1.,.66,.32)*2.2;}
 else if(m==1){al=vS.y<.5?D(24.,40.,78.):vS.y<.75?D(30.,66.,70.):D(120.,30.,32.);gloss=.8;}
 else if(m==2){float g=fract(vU.x*7.),far=smoothstep(.2,.8,fwidth(vU.x*7.));al=D(204.,174.,140.)*mix(mix(.75,1.05,smoothstep(.06,.14,g)),1.,far)*(.9+.2*n2(vU*vec2(3.,.4)));}
 else if(m==3){float s=vS.x*37.,cell=floor(vU.x/1.9+s),r=h12(ivec2(int(cell),int(vL.y*.7)+int(s*7.))),far=smoothstep(.25,.7,fwidth(vU.x/1.9));float glass=aa(vU.y,.55,1.95)*mix(aa(fract(vU.x/1.9+s),.05,.95),.9,far),on=mix(step(r,.62),.62,far);
   vec3 lit=vec3(1.,.64,.30)*(.6+1.5*fract(r*17.))*(.75+.25*smoothstep(.6,1.7,vU.y));al=mix(al,D(16.,24.,40.),glass);em=lit*on*glass*(1.+.0);gloss=mix(.4,1.,glass);em+=vec3(1.,.7,.4)*.30*aa(vU.y,2.2,2.4);}
 else if(m==4){al=D(150.,156.,168.);gloss=1.;}
 else if(m==5){al=D(30.,120.,150.);em=D(40.,190.,210.)*.9*(.8+.4*n2(vP.xz*1.7+uT));gloss=.6;}
 else if(m==6){al=D(212.,196.,170.);}
 else if(m==7){al=D(26.,28.,34.);gloss=.3;}
 else if(m==8){vec2 g=vec2(vU.x/1.6+.5*step(1.,mod(vU.y/.65,2.)),vU.y/.65);float far=smoothstep(.2,.7,fwidth(g.x)),j=mix(aa(fract(g.x),.04,.98)*aa(fract(g.y),.07,.98),.9,far);al=D(150.,138.,124.)*(.72+.45*mix(h12(ivec2(floor(g))),.5,far))*mix(.6,1.,j)*mix(.45,1.,smoothstep(.1,1.2,vP.y));em=al*vec3(1.,.6,.28)*.30*step(vP.y,3.4);
  // the wall of the basin: wet and green where the water comes and goes, streaks below the coping, a pool of light under each of its lamps
  if(abs(n.y)<.5&&vP.y<3.05&&vP.x>40.&&vP.x<436.&&vP.z>244.&&vP.z<696.){float d_=abs(fract(vU.x/9.+.5)-.5)*9.,wy=.55+.55*n2(vec2(vU.x*.7,3.))+.18*n2(vU*vec2(5.,2.)),wt=smoothstep(wy+.18,wy-.12,vP.y);al*=.78+.34*n2(vec2(vU.x*1.7,vU.y*.22));al=mix(al,mix(D(34.,42.,30.),D(20.,24.,24.),smoothstep(.45,.05,vP.y)),wt*.88);gloss=wt*.35;em=al*vec3(1.,.62,.30)*(.14+1.25*exp(-d_*d_*.22-(3.-vP.y)*.55));}}
 else if(m==9){float a=n2(vU*vec2(.11,.35)),b=n2(vU*vec2(.5,.9)+7.),st=n2(vec2(vU.x*.03,vU.y*.55)+3.);al=mix(D(128.,112.,100.),D(212.,188.,158.),smoothstep(.3,.7,a))*(.7+.45*b)*(.82+.36*st)*(.85+.3*n2(vU*vec2(1.7,2.3)));al=mix(al,D(34.,52.,32.),smoothstep(.52,.72,n2(vU*vec2(.14,.2)+17.))*smoothstep(.1,.6,n.y+.25));al*=1.-.55*smoothstep(.55,.88,ridge2(vec2(vU.x*.085,vU.y*.012)+5.,3));al*=mix(.62,1.15,smoothstep(.3,.6,fract(vU.y*.13+b*.45+a*.5)));al*=mix(.4,1.,smoothstep(0.,3.,vP.y));float sp=smoothstep(.45,.75,n2(vec2(vU.x*.055,3.)));al=mix(al,vec3(dot(al,vec3(.3,.6,.1))),.45);al*=.72+.56*n2(vec2(vU.x*1.9+vU.y*.4,vU.y*1.4));al*=.8+.4*n3(vP*.9);flood=.55*sp*exp(-max(vP.y-2.,0.)*.08)+.25*smoothstep(30.,51.,vP.y)*(.3+.7*sp)+.05;}
 else if(m==10){al=D(226.,196.,150.);}
 else if(m==11){float r=aa(fract(vP.x*1.1+vP.z*1.1),.1,.9),far=smoothstep(.3,.9,fwidth(vP.x*1.1));al=D(166.,88.,62.)*mix(mix(.75,1.05,r),.95,far)*(.72+.55*h12(ivec2(floor(vP.xz/9.))));flood=.10;}
 else if(m==12){float s=h12(ivec2(floor(vP.xz/11.)));al=s<.3?D(224.,184.,132.):s<.55?D(214.,148.,118.):s<.75?D(232.,214.,182.):D(196.,160.,126.);vec2 g=vec2(vU.x/2.1+.2,vU.y/2.9),f=fract(g),w=fwidth(g);float far=smoothstep(.3,.8,max(w.x,w.y)),b=aa(f.x,.3,.72)*aa(f.y,.28,.78)*step(abs(n.y),.5);float r=h13(ivec3(floor(g),int(s*999.)));
   al=mix(al,D(40.,44.,52.),b*(1.-far));em=vec3(1.,.62,.28)*(.8+1.4*fract(r*9.))*mix(b*step(r,.38),.075*step(abs(n.y),.5),far);flood=.22*smoothstep(3.5,0.,vU.y);}
 else if(m==13){al=D(232.,208.,170.);vec2 g=vec2(vU.x/4.,vU.y/5.2),f=fract(g),w=fwidth(g);float far=smoothstep(.3,.8,max(w.x,w.y)),top=.66+.14*sqrt(max(0.,1.-pow((f.x-.5)/.17,2.))),b=aa(f.x,.33,.67)*aa(f.y,.22,top)*step(abs(n.y),.5)*step(3.2,vU.y);float r=h13(ivec3(floor(g),int(vP.x*.05)));
   al*=mix(1.,.6,aa(f.y,.95,1.02))*(.9+.2*n2(vP.xz*.6+vP.y));al=mix(al,D(46.,44.,50.),b*(1.-far));em=vec3(1.,.66,.30)*1.6*mix(b*step(r,.55),.05,far);flood=.55*exp(-max(vU.y,0.)*.10)+.12;}
 else if(m==14||m==28){float fw_=fwidth(vP.x)+fwidth(vP.y)+fwidth(vP.z),f1=1.-smoothstep(.25,.9,fw_),f2=1.-smoothstep(.8,2.6,fw_),a=f1>0.?mix(.5,n3(vP*3.3),f1):.5,b=f2>0.?mix(.5,n3(vP*1.2+7.),f2):.5;
  if(f1>0.&&abs(dot(n,v))<.44*n3(vP*6.5)*f1)discard;   // twigs, not a smooth outline
  vec3 t=m==28?mix(vec3(.018,.038,.022),vec3(.030,.050,.022),vS.x):vS.x<.4?vec3(.030,.056,.020):vS.x<.75?vec3(.044,.062,.022):vec3(.022,.046,.028);al=t*(.30+1.4*a)*(.40+1.2*b)*mix(.42,1.75,smoothstep(-.75,.95,n.y))*(.72+.6*fract(vS.x*7.3));}
 else if(m==15){al=D(112.,78.,52.)*(.8+.4*n2(vU*9.));}
 else if(m==16){al=D(80.,70.,60.);em=vec3(1.,.66,.3)*5.;}
 else if(m==17){al=D(150.,148.,146.)*(.85+.3*n2(vP.xz*.7));}
 else if(m==18){al=D(92.,156.,140.);flood=.3;gloss=.4;}
 else if(m==19){float c=floor(vU.x/2.4),r=h12(ivec2(int(c),int(vL.y/3.25))),far=smoothstep(.2,.65,fwidth(vU.x/2.4)),g=aa(vU.y,.8,2.4)*mix(aa(fract(vU.x/2.4),.12,.88),.76,far);al=mix(al,D(20.,30.,50.),g);em=vec3(1.,.68,.34)*g*mix(step(r,.66)*(.7+1.3*fract(r*11.)),.9,far);gloss=.3;}
 else if(m==21){vec2 p=vP.xz;float fw_=max(fwidth(p.x),fwidth(p.y)),e=vU.x*length(p-vec2(430.,120.))/max(1.-vU.x,.02),gd=max(smoothstep(374.,366.,p.x),smoothstep(486.,494.,p.x)),n0=n2(p*.031+3.),g0=max(length(vec2(dFdx(n0),dFdy(n0)))/max(fw_,1e-3),.012),pt=min(abs(n0-.5)/g0,abs(e-15.)),ph=clamp(1.1-(pt-1.4)/max(fw_,.3),0.,1.);
   vec3 lawn=mix(vec3(.026,.056,.018),vec3(.058,.092,.030),n2(p*.4))*(.7+.6*n2(p*1.9)),stone=D(196.,172.,142.)*(.70+.35*n2(p*.23))*(.85+.25*mix(h12(ivec2(floor(p/1.4))),.5,smoothstep(.5,1.5,fw_)));vec3 gr=mix(lawn,D(186.,164.,134.),ph);al=mix(stone,gr,gd);al=mix(stone,al,smoothstep(4.5,5.5,e));
   em=al*vec3(1.,.62,.31)*(.16+.55*exp(-abs(e-2.)/3.)+gd*.45*exp(-pt/3.5)+(1.-gd)*.75*smoothstep(.42,.72,n2(p*.09+11.)));}
 else if(m==22){al=D(96.,92.,90.)*(.6+.8*n3(vP*.8))*mix(.35,1.,smoothstep(-.1,1.1,vP.y));}
 else if(m==25){al=D(176.,156.,132.)*(.75+.4*n2(vec2(vU.x*.8,vU.y*1.6)));flood=.10+.16*smoothstep(.4,.9,n2(vec2(vU.x*.11,1.)));}
 else if(m==29){float t=fract(vU.y*16.);al=D(52.,92.,48.)*(.7+.5*mix(smoothstep(.2,.5,t),.6,smoothstep(.2,.6,fwidth(vU.y*16.))));flood=.22;}
 else if(m==30){float s=step(.5,fract(atan(vL.z,vL.x)*1.43)),k=vS.x;al=mix(D(226.,218.,200.),k<.34?D(170.,44.,44.):k<.56?D(226.,218.,200.)*.9:k<.78?D(44.,84.,136.):D(196.,158.,92.),s*mix(1.,.5,smoothstep(.4,1.5,fwidth(vP.x)+fwidth(vP.z))));em=al*vec3(1.,.66,.35)*.18;}
 else if(m==31){vec2 u=vU-vec2(7.5,13.5);float line=max(max(bd(abs(u.x),5.4,.09),bd(abs(u.y),11.9,.09)),max(bd(abs(u.y),6.4,.07)*step(abs(u.x),5.4),bd(u.x,0.,.07)*step(abs(u.y),6.4)));al=abs(u.x)<5.5&&abs(u.y)<12.?D(176.,92.,64.):D(52.,110.,84.);al=mix(al,D(232.,232.,226.),line);flood=.30;}
 else if(m==32){al=D(214.,188.,148.)*(.82+.36*n2(vP.xz*1.9));flood=.10;}
 else if(m==33){vec2 g=vP.xz/1.3,w=fwidth(g);float j=mix(aa(fract(g.x),.05,.97)*aa(fract(g.y),.05,.97),.9,smoothstep(.2,.8,max(w.x,w.y)));al=D(188.,170.,150.)*mix(.7,1.,j);flood=.14;}
 else if(m==34){float fw_=max(fwidth(vP.x),fwidth(vP.z)),f1=1.-smoothstep(.2,.8,fw_);al=mix(vec3(.030,.062,.022),vec3(.066,.100,.036),mix(.5,n2(vP.xz*1.3),f1))*(.6+.8*mix(.5,n2(vP.xz*4.1),f1));flood=.12;}
 else if(m==36){float fz=fwidth(vP.x)+fwidth(vP.y)+fwidth(vP.z),f1=1.-smoothstep(.25,.9,fwidth(vU.y)*2.),st=mix(.5,n2(vec2(vU.x*1.1,floor(vU.y*2.1)*3.7+vU.x*.02)),f1);al=D(184.,168.,142.)*(.55+.75*st)*(1.-.4*f1*(1.-smoothstep(.02,.16,fract(vU.y*2.1))));float iv=smoothstep(.50,.60,n2(vec2(vU.x*.42,vU.y*.20)+vP.xz*.05)*.65+n2(vP.xz*1.7+vP.y*1.3)*.35);iv=mix(iv,.30,smoothstep(.5,1.6,fz))*.8;al=mix(al,vec3(.030,.046,.022)*(.5+mix(n3(vP*3.),.5,smoothstep(.3,1.,fz))),iv);em=al*vec3(1.,.70,.44)*(.24+.44*mix(exp(-pow((fract(vU.x*.125)-.5)*3.2,2.)*4.),.45,smoothstep(1.,3.,fz)));}
 else if(m==35){al=D(214.,208.,196.);flood=.2;}
 else if(m==37){float w=vU.y*6.4,far=smoothstep(.25,.9,fwidth(w)),g=fract(w),id=mix(h12(ivec2(int(floor(w)),3)),.5,far),z_=mod(vU.y+1.5,9.)-4.5,e=1.5-abs(vU.x);al=D(166.,146.,122.)*(.55+.60*id)*mix(.45+.55*smoothstep(0.,.13,g)*smoothstep(1.,.88,g),.94,far)*(.85+.3*n2(vec2(vU.x*1.7,vU.y*.6)));em=al*vec3(1.,.63,.33)*(.12+1.15*exp(-z_*z_*.42)*exp(-e*e*.8)+.45*exp(-z_*z_*.12));/* the quay beside the race lap: lamps closer together, softer */if(vM>37.1){z_=mod(vU.y,5.6)-2.8;em=al*vec3(1.,.66,.38)*(.34+.30*exp(-z_*z_*.28)*exp(-max(vU.x+1.25,0.)*.55));}}
 else if(m==38){al=D(200.,206.,212.);em=vec3(.50,.80,1.)*1.1*min(1.,.16/(uPx*l));}
`+CITY.rockFS+` else if(m==23){al=D(170.,30.,30.);}else if(m==24){al=D(24.,130.,84.);}
 if(uNl>.5&&m==0&&vP.y>3.95&&abs(vP.x-440.)<3.2&&min(abs(vP.z-418.),abs(vP.z-522.))<3.2)flood=.25+1.35*exp(-(vP.y-4.)*.17);   // the towers of the harbour mouth stand in the light of lamps at their foot
 float px=uPx*l*1.5;
 if(m==4){float k=min(1.,.06/px);gloss*=k*k;al=mix(D(78.,86.,112.),al,k);}else if(m==27)em*=mix(.3,1.,min(1.,.09/px));else if(m==16)em*=mix(.3,1.,min(1.,.35/px));
 // evening light: sky, afterglow from the west, a breath of moonlight from the east, lamps of the quays from below
 vec3 c=al*(clight(n,0.,9.)*.78+(m<7?D(96.,108.,150.)*.45:vec3(0.))+D(120.,140.,190.)*.40*max(0.,dot(n,normalize(vec3(.60,.5,-.62)))))+al*vec3(1.,.6,.3)*flood*1.3+em;
 if(m!=33&&m!=37)c+=al*vec3(.74,.87,1.06)*max(0.,dot(n,uFd));
 if(vP.y<9.&&m!=9)c+=al*vec3(1.,.62,.32)*.14*exp(-max(vP.y-.5,0.)*.28)*(1.-max(n.y,0.)*.4);
 if(m==22||m==39){c=mix(c,D(150.,170.,200.),(1.-smoothstep(.12,.45,abs(vP.y-.12)))*smoothstep(.45,.75,n2(vP.xz*1.7+uT*.8))*.8);}
 if(m==14||m==28||m==29||m==15){vec4 g_=cmap(vP.xz);float hg=max(vP.y-g_.x,0.);{vec2 q_=abs((vP.xz-uBox.xy)*uBox.zw-.5);if(max(q_.x,q_.y)>.499){hg=7.;g_.w=0.;}}/* outside the map its edge says nothing */c+=al*(vec3(.10,.13,.20)*(.35+.65*max(n.y,0.))+vec3(1.,.62,.30)*(g_.w*.85+.10)*exp(-hg*.16)*(.75-.45*n.y));}
 if(gloss>0.){vec3 r=reflect(v,n);float f=.04+.96*pow(max(1.-max(0.,-dot(v,n)),0.),5.);vec3 sk=r.y>0.?csky(r):D(16.,28.,48.);c=mix(c,sk,f*gloss*.8)+vec3(1.,.95,.85)*pow(max(0.,dot(r,normalize(vec3(.60,.215,-.77)))),120.)*gloss*1.5;}
 o=vec4(cair(c,vP),1.);vel=velo(vA,vB);}`;
const VS_HARB=CITYVS+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in float aM;layout(location=3)in vec2 aU;
#ifdef INST
layout(location=4)in vec4 iA;layout(location=5)in vec4 iB;
#endif
out vec3 vP,vN,vL;out vec2 vU;flat out float vM;flat out vec4 vS;out vec4 vA,vB;
void main(){vec3 p=aP,n=aN;
#ifdef INST
 float ph=iB.y*40.;
 if(iB.w<=.5){float roll=sin(uT*(.9+iB.z*.5)+ph)*.014*(1.-smoothstep(20.,80.,aP.y*6.)),pit=sin(uT*.7+ph*2.)*.004;p*=iB.x;
 float cr=cos(roll),sr=sin(roll);p.xy=mat2(cr,sr,-sr,cr)*p.xy;n.xy=mat2(cr,sr,-sr,cr)*n.xy;p.y+=sin(uT*1.1+ph)*.05+pit*p.z*.3;}
 else{p=aP*iB.x*vec3(1.08-.16*iB.y,.88+.28*iB.y,1.08-.16*iB.y);n=aN;p.xz+=vec2(sin(uT*1.3+ph),cos(uT*1.1+ph))*p.y*p.y*.0007;}
 float c=cos(iA.w),s=sin(iA.w);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+iA.xyz;n=vec3(c*n.x+s*n.z,n.y,-s*n.x+c*n.z);vS=vec4(iB.y,iB.z,c,s);
#else
 vS=vec4(0.);
#endif
 vP=p;vN=n;vL=aP;vU=aU;vM=aM;vA=uVP*vec4(p,1.);vB=uPVP*vec4(p,1.);gl_Position=vA;}`;
const inst=s=>s.replace('precision highp int;','precision highp int;\n#define INST');
// (the sky: 39a_city_sky.js)
// ---- ground, mountains, roads and villages of the hills
// (the relief of the mountains, their roads, houses and light: 39a_city_hills.js)
const farH=CITY.hills.H,gndH=(x,z)=>CITY.rock(x,z)<3?-7:farH(x,z);   // under the rock (39a_city_rock.js) the ground stays below the water
CITY.part.ground={init(){const mk=(x0,x1,z0,z1,s,hole,tile)=>{const nx=Math.round((x1-x0)/s)+1,nz=Math.round((z1-z0)/s)+1,v=new Float32Array(nx*nz*6),I=[],H=new Float32Array(nx*nz);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)H[j*nx+i]=gndH(x0+i*s,z0+j*s);
   for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const q=j*nx+i,x=x0+i*s,z=z0+j*s,gx=((i<nx-1?H[q+1]:tile?farH(x+s,z):H[q])-(i>0?H[q-1]:tile?farH(x-s,z):H[q]))/(2*s),gz=((j<nz-1?H[q+nx]:tile?farH(x,z+s):H[q])-(j>0?H[q-nx]:tile?farH(x,z-s):H[q]))/(2*s),l=Math.hypot(gx,1,gz);v.set([x0+i*s,H[q],z0+j*s,-gx/l,1/l,-gz/l],q*6);}
   for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const x=x0+i*s,z=z0+j*s;if(hole&&x>=hole[0]&&x+s<=hole[1]&&z>=hole[2]&&z+s<=hole[3])continue;const q=j*nx+i;I.push(q,q+nx,q+1,q+1,q+nx,q+nx+1);}return new Mesh(v,[3,3],I);};
  this.a=[];for(let x=-1100;x<540;x+=205)for(let z=-1500;z<1560;z+=204)this.a.push({m:mk(x,Math.min(540,x+205),z,Math.min(1560,z+204),5,null,true),c:[x+102,40,z+102],r:190});this.b=mk(-5100,1500,-5500,5560,30,[-3096,1000,-3400,1896]);
  // the slopes themselves, in pieces, with a mesh as fine as their relief
  for(let x=-3096;x<1000;x+=400)for(let z=-3400;z<1896;z+=400){const x1=Math.min(1000,x+400),z1=Math.min(1896,z+400);if(x>=-1096&&x1<=544&&z>=-1496&&z1<=1560)continue;let lo=1e9,hi=-1e9;for(let i=0;i<=5;i++)for(let j=0;j<=5;j++){const y=farH(mix(x,x1,i/5),mix(z,z1,j/5));lo=min(lo,y);hi=max(hi,y);}if(hi<-5)continue;
   this.a.push({m:mk(x,x1,z,z1,8,x<-1096&&x1>-1096?[-1096,544,-1496,1560]:x>=-1096?[-1096,544,-1496,1560]:null,true),c:[(x+x1)/2,(lo+hi)/2,(z+z1)/2],r:Math.hypot(200,200,(hi-lo)/2)+60});}
  CITY.hills.uni();
  // lamps of the mountain roads, the villages, the gardens and the far coast
  const R=rng(9091);for(const[x,y,z,r,k,t]of CITY.hills.make().lamps)lamp(x,y,z,r,t?[1,.74,.44]:WARM,2.6*k);
  for(let i=0,n=0;i<900&&n<26;i++){const x=-1200+R()*2100,z=-3480-R()*2000,e=CITY.e(x,z);if(CITY.d(x,z)<30)continue;n++;const big=30+R()*R()*150,cnt=10+big*.9|0;for(let k=0;k<cnt;k++){const a=R()*7,r=Math.sqrt(R())*big,X=x+cos(a)*r,Z=z+sin(a)*r*.6;if(CITY.d(X,Z)>8)lamp(X,farH(X,Z)+2+R()*3,Z,.5+R()*.4,WARM,.6+R()*1.2);}}   // villages on the far coast
  for(let z=-5200;z<-1180;z+=9){let a=0,b=3200;for(let i=0;i<22;i++){const m=(a+b)/2;CITY.d(m,z)>0?a=m:b=m;}if(noise1(z*.006+4)>-.25){const x=a-8-R()*14;lamp(x,max(3,farH(x,z))+4,z,.8+R(),R()<.8?WARM:WHITE,1.5+R()*3);}if(R()<.5){const x=a-30-R()*R()*260;if(x>-300)lamp(x,farH(x,z)+5,z,.7,WARM,1+R()*2.5);}}
  for(let i=0;i<5200;i++){const x=-760+R()*1180,z=-1450+R()*2950;if(CITY.d(x,z)<14||CITY.rock(x,z)<15||abs(x-60)<11&&z>738&&z<1300)continue;const P=CITY.plan(),I_=(x-CITY.X0)/P.cs|0,J=(z-CITY.Z0)/P.cs|0;if(I_>=0&&J>=0&&I_<P.nx&&J<P.nz&&P.occ[J*P.nx+I_]===2)continue;const a=1.4+R(),b=.22+R()*.18,c=R()<.9?WARM:AQUA,k=1+R()*1.6;if(I_>=0&&J>=0&&I_<P.nx&&J<P.nz&&CITY.yard.make().da[J*P.nx+I_]<14)continue;lamp(x,CITY.H(x,z)+a,z,b,c,k);}
  // the lamps that stand on the plots, their light on the ground is in 39a_city_yards.js
  for(const{q,L,tone,lev}of CITY.yard.make().lots)for(const[u,v]of L){const[x,z]=CITY.yard.world(q,u,v);lamp(x,CITY.H(x,z)+2.6,z,.20,tone===2?[.80,.92,.86]:tone?[1,.80,.56]:WARM,2.2*lev);}
  this.p=new Prog('cgnd1',CITYFS+CITY.yard.GL+CITY.hills.GL+`uniform vec3 uMoonD;in vec3 vP,vN;in vec4 vA,vB;
   // woods from above: domes of crowns side by side. x: height (dark between them), yz: slope, w: tone of this tree
   vec4 crowns(vec2 p){vec2 i=floor(p),f=p-i;vec4 b=vec4(0.,0.,0.,.5);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=h22(ivec2(i)+ivec2(x,y)),d=f-vec2(x,y)-.12-.76*o;float r=.50+.38*fract(o.x*7.3+o.y*3.1),h=(1.-dot(d,d)/(r*r))*(.45+r*.8);if(h>b.x)b=vec4(h,-2.*d/r,fract(o.x*13.7+o.y*5.1));}return b;}
   void main(){if(vP.y<uClip)discard;vec3 n=normalize(vN);vec4 m=cmap(vP.xz);
    vec2 q=(vP.xz-uBox.xy)*uBox.zw;bool in_=q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.;if(in_?m.z<0.:vP.y<0.)discard;   // outside the map its edge says nothing about sea or land: there the height of the land itself counts
    if(!in_)m.yz=mix(m.yz,vec2(max(m.y,900.),900.),smoothstep(0.,160.,length(max(max(-q,q-1.),0.)/uBox.zw)));
    float pv=in_?texture(uPav,q).r:0.,l=length(vP-uEye),fw=max(fwidth(vP.x),fwidth(vP.z));
    vec2 ed=smoothstep(vec2(0.),vec2(.02),q)*smoothstep(vec2(0.),vec2(.02),1.-q);m.w*=ed.x*ed.y;   // outside the map the street light of its edge must not be drawn out over the slopes
    float city=(1.-smoothstep(620.,700.,m.y))*smoothstep(-1345.,-1255.,vP.z)*smoothstep(1540.,1450.,vP.z),ov=0.;vec3 al=vec3(.070,.074,.050),em=vec3(0.),wl=vec3(0.);   // ov: what lies over the open land (gardens, streets)
    if(city<1.)wl=wild(vP,n,fw,uMoonD,0.);
    if(city>0.){
     // between the houses: terraces held by walls of stone, gardens with bushes, paths
     float t=vP.y/3.6+n2(vP.xz*.02)*.8,ft=fract(t),steep=smoothstep(.995,.965,n.y),wl=steep*smoothstep(.0,.04,ft)*(1.-smoothstep(.30,.42,ft));float fine=1.-smoothstep(.6,2.5,fw);
     vec2 cell=floor(vP.xz/6.5);float k=h12(ivec2(cell));vec3 g=k<.5?mix(D(36.,62.,38.),D(80.,98.,56.),mix(.5,n2(vP.xz*.8),fine))*(.7+.6*mix(.5,n2(vP.xz*2.6),1.-smoothstep(.15,.6,fw))):k<.75?D(152.,132.,112.)*(.85+.3*n2(vP.xz*1.3)):k<.82?D(170.,90.,70.):D(128.,126.,124.);
     float bush=smoothstep(.56,.70,n2(vP.xz*.55+9.))*fine;g=mix(g,D(20.,40.,28.)*(.6+n2(vP.xz*3.)),bush);
     float st=smoothstep(.2,.8,n2(vec2((vP.x+vP.z)*1.3,vP.y*2.4)));vec3 wall=mix(D(148.,132.,114.),D(178.,160.,136.),mix(.5,st,fine));
     vec3 a=mix(g,wall,wl);a=mix(a,D(196.,186.,170.),steep*(1.-smoothstep(.015,.04,abs(ft-.40))));a*=mix(1.,.6,steep*smoothstep(.42,.5,ft)*(1.-smoothstep(.5,.62,ft)));
     al=mix(al,a,city);em+=a*vec3(1.,.6,.3)*wl*.22*smoothstep(.5,.7,n2(vP.xz*.09))*city*(1.-smoothstep(130.,380.,l));}
    float flat_=1.-smoothstep(4.,7.,vP.y);if(city>0.&&flat_>0.&&m.z<90.){vec2 g=vP.xz/2.4,f=fract(g),w=fwidth(g);float j=smoothstep(.02,.02+w.x,f.x)*smoothstep(.02,.02+w.y,f.y);al=mix(al,D(168.,154.,138.)*(.85+.25*h12(ivec2(floor(g))))*mix(.75,1.,mix(j,.95,smoothstep(.3,1.,w.x))),flat_*step(m.z,26.));}
    // the green belt between the two upper streets: lawns with beds, a path of gravel in the light of its lamps
    if(in_){float pd=texture(uPav,q).b*32.-1.5;if(pd<30.){float k=smoothstep(29.,22.,pd)*(1.-smoothstep(.2,.6,pv)),f1=1.-smoothstep(.5,2.,fw);vec3 g=mix(vec3(.026,.058,.019),vec3(.060,.098,.032),mix(.5,n2(vP.xz*.17+5.),.8))*(.75+.5*mix(.5,n2(vP.xz*1.7),f1));
      float bd_=smoothstep(.56,.62,n2(vP.xz*.105+31.))*smoothstep(1.6,3.2,pd);vec4 cr=mix(vec4(.5,0.,0.,.5),crowns(vP.xz*.42),f1);g=mix(g,mix(vec3(.020,.045,.018),vec3(.050,.060,.030),cr.w)*(.3+1.3*cr.x),bd_);
      float e=clamp(.5-pd/max(fw,.05),0.,1.);g=mix(g,vec3(.36,.31,.235)*(.85+.3*mix(.5,n2(vP.xz*2.9),f1)),e);al=mix(al,g,k);em+=al*k*(vec3(1.,.66,.34)*(.34*exp(-max(pd,0.)/4.)+.05)+vec3(.030,.030,.034));ov=max(ov,k);n=normalize(mix(n,normalize(vN),k));}}
    // the plots of the houses
    {vec3 yl_,ye;float yk,rd=texture(uPav,q).a*36.-4.;if(in_&&l<2600.){vec3 y=yards(vP,fw,rd,yl_,ye,yk);yk*=smoothstep(0.,.9,m.z);al=mix(al,y,yk);em=mix(em,ye+y*(yl_+vec3(.052,.042,.036)),yk);ov=max(ov,yk);n=normalize(mix(n,normalize(vN),yk));}}
    // roads of the city
    {vec3 as=D(60.,62.,72.)*(.85+.3*mix(.5,n2(vP.xz*2.),1.-smoothstep(.3,1.,fw)));float r_=smoothstep(.35,.65,pv);al=mix(al,as,r_);ov=max(ov,r_);}
    // light: the glow of the sky, the moon
    vec3 c=al*clight(n,m.w,0.)+al*D(120.,140.,196.)*.85*max(0.,dot(n,normalize(vec3(.60,.5,-.62))))*(1.-city*.6)+em;c=mix(c,wl,(1.-city)*(1.-ov));
    o=vec4(cair(c,vP),1.);vel=velo(vA,vB);}`,CITYVS+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;out vec3 vP,vN;out vec4 vA,vB;void main(){vP=aP;vN=aN;vA=uVP*vec4(aP,1.);vB=uPVP*vec4(aP,1.);gl_Position=vA;}`);},
 draw(X){if(X.pass==='mirror'&&!WET(X))return;this.p.use({...X.u,...CITY.yard.uni(),...CITY.hills.uni(),uMoonD:MOON});for(const t of this.a)if(X.vis(t.c,t.r))t.m.draw();this.b.draw();}};
// ---- the harbour: water, quays, boats, the rock, and all lamps
const WAKES=f=>[0,1].map(i=>{const t=(f-4200)/30,s=i?5.2:7.5,x=(i?330:470)-s*t,z=(i?512:466)+(i?-1.4:.2)*t;return[x,z,-s,i?-1.4:.2];});
CITY.part.sea={mirror:1,init(){const L=layout();this.L=L;
  this.still=L.G.pieces();this.ps=new Prog('charb0',FS_HARB,VS_HARB);this.pi=new Prog('charb1',FS_HARB,inst(VS_HARB));this.pb=new Prog('cfleet',CITY.fleetFS,inst(VS_HARB));
  const PL=plants(),mk={cyp:cypress,pine:stonePine,oak:roundTree,shr:shrub,palm,par:parasol,pineF:farTree('pineF'),oakF:farTree('oakF'),cypF:farTree('cypF')};this.green=[];for(const k in mk)if(PL[k].length){const three=k==='pine'||k==='oak'||k==='cyp'||k==='shr'||k.endsWith('F'),Q=three?[[],[],[]]:[PL[k]];if(three)for(let i=0;i<PL[k].length;i+=8)Q[(twig(PL[k][i]*.013,PL[k][i+2]*.017,1)*3|0)%3].push(...PL[k].slice(i,i+8));Q.forEach((q,w)=>{if(!q.length)return;const g=mk[k](w);g.weld=1;this.green.push({m:new Bunch(q,g,null,9,0),refl:k==='palm'});});}
  this.boats=[];for(const k in L.D)if(L.I[k].length)this.boats.push({b:new Bunch(L.I[k],L.D[k].G,L.lo[k].G,max(L.D[k].L*.6,L.D[k].top*.75),190),u:CITY.fleetU(L.D[k])});
  this.run=['m18','m32'].map(k=>L.D[k].G.mesh(new Float32Array(8),[4,4]));this.runU=['m18','m32'].map(k=>CITY.fleetU(L.D[k]));
  // light under the water: the lamps of the sterns, in a map of the harbour
  const gw=360,gh=400,g=new Float32Array(gw*gh*4);for(let i=0;i<L.glow.length;i+=6){const[x,z,r,cr,cg,cb]=L.glow.slice(i,i+6);for(let J=max(0,(z-r-200)/1.5|0);J<min(gh,(z+r-200)/1.5+1);J++)for(let I=max(0,(x-r)/1.5|0);I<min(gw,(x+r)/1.5+1);I++){const d=Math.hypot(I*1.5-x,200+J*1.5-z)/r,k=exp(-d*d*4),o=(J*gw+I)*4;g[o]+=cr*k;g[o+1]+=cg*k;g[o+2]+=cb*k;}}
  for(let o=0;o<g.length;o+=4){const k=.8/(1+1.3*max(g[o],g[o+1],g[o+2]));g[o]*=k*k;g[o+1]*=k;g[o+2]*=k;}   // many lamps side by side: the water between them stays turquoise and does not burn out
  this.gm=tex2D(gw,gh,gl.RGBA16F,{});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gw,gh,gl.RGBA,gl.FLOAT,g);
  {// a net of cells, small in the harbour, large far out: one single sheet of kilometres has no exact depth when it is drawn, and the light that stands on the water then sank under it for single pictures
   const line=(a,b,f)=>{const o=[a];let x=a;while(x<b){x=min(b,x+f(x));o.push(x);}return o;},X_=line(-1300,9000,x=>x<-200?275:x<800?50:x<2000?200:1000),Z_=line(-9000,9000,z=>z<-1000?1000:z<0?200:z<900?50:z<2000?220:1000),v=[],ix=[],n=X_.length;
   for(const z of Z_)for(const x of X_)v.push(x,0,z);for(let j=0;j<Z_.length-1;j++)for(let i=0;i<n-1;i++){const a=j*n+i;ix.push(a,a+1,a+n+1,a,a+n+1,a+n);}
   this.m=new Mesh(new Float32Array(v),[3],ix);}
  this.p=new Prog('csea1',CITYFS+`in vec3 vP;in vec4 vA,vB;uniform sampler2D uRef,uGlow;uniform vec2 uRes;uniform vec4 uW0,uW1,uDnt;uniform float uJ,uBig,uMh;
   // waves for the distance: bound to the water, but about two pixels high and five wide in the picture however flat it is seen. Sizes and directions stand in steps, the nearest are mixed. pa, pc: metres a pixel covers along the look and across it
   float farWave(vec2 p,vec2 d,float pa,float pc){vec3 L=vec3(atan(d.y,d.x)/.3927,log2(pa*1.45),log2(pc*3.6)),i0=floor(L),t=L-i0;t=t*t*(3.-2.*t);float s=0.,w2=0.;
     for(int k=0;k<8;k++){vec3 e=vec3(k&1,(k>>1)&1,k>>2),w=mix(1.-t,t,e),j=i0+e;float W=w.x*w.y*w.z;if(W<.015)continue;float A=j.x*.3927;vec2 u=vec2(cos(A),sin(A)),g=vec2(dot(p,u)/exp2(j.y)+uT*.30,dot(p,vec2(-u.y,u.x))/exp2(j.z)+uT*.07);s+=W*(n2(g+vec2(mod(j.x,16.)*37.+j.z*11.,j.y*23.))-.5);w2+=W*W;}
     return s/sqrt(max(w2,1e-4))*3.0;}
   // the moon on the waves (one flight only): fine soft glints, about two pixels high and five wide, in slow groups; m (0..1) is how much of the water sends her light to the eye: towards the edge of the path they grow fewer, not only darker
   float moonGlit(vec2 p,vec2 d,float pa,float pc,float m){float h=farWave(p,d,pa*1.15,pc*1.10)*.50+farWave(p+311.,d,pa*2.6,pc*2.6)*.42+farWave(p-173.,d,pa*7.,pc*6.)*.28;return m/(1.+exp(-(h-1.50+.95*m)*2.3));}
   // foam and ripples behind a boat under way
   vec3 wake(vec2 p,vec4 w){vec2 d=normalize(w.zw),r=p-w.xy;float a=-dot(r,d),s=abs(dot(r,vec2(-d.y,d.x)));if(a<-9.||a>170.)return vec3(0.);float u=max(a,0.),arm=exp(-pow((s-2.-u*.30)/(.7+u*.035),2.))*exp(-u/80.),mid=exp(-pow(s/(1.6+u*.05),2.))*exp(-u/38.)*smoothstep(-2.,6.,a);
     float br=n2(p*1.1)*.6+n2(p*3.1)*.4;float foam=clamp(mid*smoothstep(.3,.75,br+mid*.35)+arm*smoothstep(.45,.8,br)*.6,0.,1.);float wav=sin(s*1.6-u*.55)*exp(-u/60.)*smoothstep(2.+u*.33,u*.2,s)*step(0.,a);return vec3(foam,wav*.10*sign(dot(r,vec2(-d.y,d.x))),arm);}
   void main(){vec3 v=vP-uEye;float l=length(v);v/=l;vec2 q=vP.xz;float harb=smoothstep(520.,420.,q.x)*smoothstep(210.,260.,q.y)*smoothstep(740.,690.,q.y);
    float fw=max(fwidth(q.x),fwidth(q.y));
    // waves that are finer than the pixels count for nothing further down: they are not worked out at all
    vec3 a=fw<8.?n2d(q*.09+vec2(uT*.11,uT*.07)):vec3(0.),b=fw<2.?n2d(R2*q*.37-uT*.33+7.):vec3(0.),c3=fw<.7?n2d(q*1.25+vec2(-uT*.9,uT*.6)+3.):vec3(0.);
    float gust=fw<2.?.45+1.1*smoothstep(.35,.75,n2(q*.011+vec2(uT*.02,0.))):1.;
    // far out a pixel covers metres of water: waves that are smaller than that came and went by chance. They fade, and larger ones take their place (farWave)
    vec2 dh=normalize(v.xz);float fk=smoothstep(.9,2.8,fw),fh=fk>0.?farWave(q,dh,uPx*l/max(-v.y,.002),uPx*l)*fk*(1.-.55*smoothstep(25.,160.,fw)):0.;
    float a_=1.-smoothstep(3.,8.,fw);
    vec2 sl=dh*fh*.034*(1.-harb*.5)*(1.-.5*uBig)+a.yz*a_*.09*.55*(1.-harb*.6)+(transpose(R2)*b.yz)*.37*.075*(1.-smoothstep(.5,2.,fw))*gust+c3.yz*1.25*.022*(1.-smoothstep(mix(.15,.05,uBig),mix(.7,.30,uBig),fw))*gust;sl*=mix(1.7,.75,harb);
    vec3 w0=wake(q,uW0),w1=wake(q,uW1);sl+=vec2(w0.y+w1.y);float foam=clamp(w0.x+w1.x,0.,1.);
    /* under the hole the sea is drawn too: a flat hollow, and rings that run into it; every light on the water bends over them */float dn_=0.,dh_=0.;if(uDnt.z>0.){vec2 e=q-uDnt.xy;float r=length(e)+1e-3,x=r+14.*(n2(q*.021+uT*.1)-.5);dn_=uDnt.z*exp(-r*r/52000.)*smoothstep(8.,46.,r)*sin(x*.135+uDnt.w*.17)*(.75+.5*n2(q*.05));dh_=uDnt.z*exp(-r*r/1500.);sl+=e/r*(dn_*.10+uDnt.z*.16*r/60.*exp(.5-r*r/7200.));}
    vec3 n=normalize(vec3(sl.x,1.,sl.y));float cs=max(0.,-dot(v,n)),f=.035+.965*pow(1.-cs,4.);
    vec2 s=gl_FragCoord.xy/uRes,s0=s;float per=clamp(30./l+.22,0.,1.);
    // every light stands long in the water, drawn down and broken by the ripples: the mirror image is read along the way to the eye, softly (coarser steps of it), the edges ragged by the small waves
    float rough_=.45+.55*smoothstep(.35,.75,n2(q*.019+vec2(-uT*.03,uT*.014)+7.));   // calm lanes and ruffled patches
    float f1=1.-smoothstep(.10,.45,fw),f2=1.-smoothstep(.04,.16,fw);vec3 c4=f2>0.?n2d(q*vec2(2.9,3.6)+vec2(uT*.8,-uT*1.1)):vec3(0.);
    vec2 rg=(a.yz*a_+dh*fh*.8)*.022+(transpose(R2)*b.yz)*.024*(1.-smoothstep(.5,2.,fw))+(c3.yz*.030*f1+c4.yz*.020*f2)*(.5+.8*rough_);s+=vec2(rg.x*.62*(uJ>.5?1.-.62*harb*(1.-smoothstep(.5,1.9,fw)):1.),rg.y*.62+rg.x*.15)*per*vec2(1.,.8);
    // in the basin the waves cut the columns into level pieces and shift them against each other: without that they stand like the bars of a grid
    float hv=uJ>.5&&harb>0.?farWave(q,dh,max(uPx*l/max(-v.y,.002),.14)*5.,max(uPx*l,.11)*6.5):0.;s+=vec2(hv*.0068,hv*.0090)*harb*per;
    float len=(.020+.040*rough_)*per*(1.-.6*uBig),lod=clamp(log2(max(len*uMh/(uBig>.5?2.:4.),1.)),0.,2.2);int st_=uBig>.5?2:1;   // over the bay the way is short: half the readings, from the next softer copy
    vec3 r=vec3(0.);float ws=0.;
    for(int i=-4;i<=4;i+=st_){float t=(float(i)+.5*sin(float(i)*5.1))/4.,wt=exp(-t*t*1.5);r+=min(textureLod(uRef,clamp(s+vec2(rg.x*t*.35,t*len),.002,.998),lod).rgb,vec3(6.))*wt;ws+=wt;}
    r/=ws;
    // short dashes across the columns, where the ripples are larger than the pixels
    float dash=.95;if(fw<.55)dash=mix(smoothstep(.30,.72,n2(q*vec2(.45,1.5)+vec2(uT*.35,-uT*.55))*.6+n2(R2*q*vec2(1.1,2.1)-vec2(uT*.4,uT*.2))*.4)*1.9,.95,smoothstep(.12,.55,fw));
    r*=mix(1.,.45+.62*dash,smoothstep(.02,.25,dot(r,vec3(.33)))*(1.-uBig));
    r*=mix(1.,clamp(.86+.34*hv,.25,1.5),harb*smoothstep(.03,.25,dot(r,vec3(.33))));
    // over the bay the small waves cut the lights of the sky into fine grain
    if(uJ>.5&&uBig>.5){float lr=smoothstep(.05,.30,dot(r,vec3(.33)))*smoothstep(4812.,4860.,uDnt.w);if(lr>0.){float pg=max(uPx*l/max(-v.y,.002),.05),pq=max(uPx*l,.05),hg=farWave(q+57.,dh,pg*1.05,pq*1.35)*.62+farWave(q-91.,dh,pg*1.9,pq*2.7)*.42;r*=mix(1.,.36+1.04/(1.+exp(-hg*2.4)),lr);}}
    vec3 deep=mix(D(4.,14.,32.),D(5.,26.,40.),harb)*(.75+.5*n2(q*.008+3.));float nh=uJ>.5?harb*(1.-smoothstep(.5,1.9,fw)):0.,nw=nh*(1.-.72*smoothstep(.20,.46,-v.y));   // nw: seen steeply from above water mirrors little
    // close by in the basin what stands on the water is mirrored in its own outline as well: a hull hangs under itself, only its edges sway, and the water beside it is dark where it takes the sky away
    if(nh>0.){vec2 rs=a.yz*a_*.022+(transpose(R2)*b.yz)*.024*(1.-smoothstep(.5,2.,fw))+c3.yz*.008*f1,sm=s0+(rs*vec2(.09,.40)+vec2(hv*.0016,hv*.0018))*per;vec3 h=vec3(0.);for(int i=0;i<5;i++)h+=min(textureLod(uRef,clamp(sm+vec2(rs.x*.05,.0062*per)*(float(i)-1.6),.002,.998),clamp(log2(fw*2.4)+.8,.8,2.)).rgb,vec3(.34));h/=5.;float lh=dot(h,vec3(.33));r=mix(min(r,vec3(mix(6.,.75,nh))),h,.78*nw);   // single lights come from the soft reading only: in the sharp one they would jump from wave to wave
     deep*=mix(1.,mix(.40,1.,smoothstep(.015,.16,lh)),nh);}
    // a bright cloud must not lie in the basin like a sheet of milk: the ripples break its pale light to glints that keep their size in the picture, with dark water between them. Warm light of lamps stays as it is
    if(uJ>.5&&harb>0.){float lr=dot(r,vec3(.33)),pale=harb*smoothstep(.045,.15,lr)*(1.-smoothstep(.45,.9,lr))*(1.-smoothstep(1.0,1.45,r.r/max(r.b,1e-3)));
     if(pale>0.){float g_=farWave(q+31.,dh,max(uPx*l/max(-v.y,.002),.07)*1.25,max(uPx*l,.05)*3.4),h_=smoothstep(-.7,2.1,g_+.55*hv);r*=mix(1.,.30+.80*h_*h_,pale);}}
    vec3 c=mix(deep,r*.96,clamp(f+.16+.36*nw*(.75+.5*rough_-.5*rough_*rough_),0.,.96));
    // the small waves: their faces turned to the west catch the afterglow, the others the deep blue
    {float ripple=(1.-smoothstep(.5,2.6,fw))*rough_*(1.-.45*nw);float west_=clamp(-sl.x*9.-sl.y*3.,0.,1.),east_=clamp(sl.x*9.+sl.y*3.,0.,1.);c+=(D(96.,60.,86.)*west_*west_*.42+D(34.,66.,118.)*east_*.40)*ripple*(1.-.5*uBig);
     // and a longer, slow movement over them: wind lanes and a low swell that stay visible far out
     vec2 wq=vec2(q.x*.83+q.y*.55,q.y*.83-q.x*.55);vec3 m1=fw<4.5?n2d(wq*vec2(.085,.21)+vec2(uT*.20,uT*.33)):vec3(0.),m2=fw<2.2?n2d(R2*wq*vec2(.19,.44)-vec2(uT*.42,-uT*.18)):vec3(0.);
     float sw=m1.z*.65*(1.-smoothstep(1.5,4.5,fw))+m2.z*.35*(1.-smoothstep(.8,2.2,fw))+fh*.55;c=c*(1.+clamp(sw,-1.,1.)*.30*(1.-.6*uBig))+D(30.,52.,96.)*max(sw,0.)*.16*(1.-uBig);
     if(uBig<1.)c*=mix(1.,.80+.40*smoothstep(.3,.75,n2(wq*vec2(.008,.030)+vec2(uT*.015,0.))),1.-uBig);}
    // light of the lamps under the sterns
    vec2 gu=(q-vec2(0.,200.))/vec2(540.,600.);if(gu.x>0.&&gu.x<1.&&gu.y>0.&&gu.y<1.)c+=texture(uGlow,gu+sl*.004).rgb*(.55+.45*mix(n2(q*1.6+uT),.5,smoothstep(.2,.6,fw)))*(1.-f);
    // the lit ship at anchor (760,330): its lamps on the water round it, broken by the waves
    {vec2 d_=q-vec2(760.,330.);float e=length(vec2(max(abs(d_.y*.9689-d_.x*.2474)-98.,0.),max(abs(d_.x*.9689+d_.y*.2474)-13.,0.)));if(e<80.)c+=vec3(1.,.64,.34)*(.16*exp(-e/8.)+.075*exp(-e/27.))*smoothstep(80.,50.,e)*(.35+1.3*mix(n2(R2*q*.42+vec2(uT*.5,-uT*.4)),.5,smoothstep(1.,3.,fw)))*(1.-f);}
    // the track of the moon
    vec3 rf=reflect(v,n);vec3 M_=normalize(vec3(.60,.215,-.77));float rough=.0012+.014*smoothstep(.1,1.6,fw)+.0016*uBig*smoothstep(.05,.3,fw);float g=max(0.,1.-dot(normalize(vec3(rf.x,rf.y,rf.z)),M_));
    float spark=1.;if(fw<.8)spark=mix(1.,smoothstep(.45,.9,n2(q*vec2(.9,.9)+vec2(uT*2.1,-uT*1.3)))*3.,1.-smoothstep(mix(.2,.08,uBig),mix(.8,.34,uBig),fw));if(uBig>.5&&fw<1.8)spark*=mix(1.,.35+1.9*smoothstep(.38,.80,n2(R2*q*.24+vec2(uT*.8,-uT*.6))),1.-smoothstep(.7,1.8,fw));vec2 hd=normalize(v.xz),hm=normalize(M_.xz);float lane=pow(max(0.,dot(hd,hm)),300.);
    // further out her light is a crowd of glints as well, that keep their size in the picture (two sizes mixed), else it lies there as one white sheet
    float pa_=max(uPx*l/max(-v.y,.002),.05),pc_=max(uPx*l,.05),mg=exp(-g/rough),mk=smoothstep(.12,.5,fw)*(1.-uBig);if(uJ>.5&&mk>0.){mg=mg>.004?mix(mg,moonGlit(q,dh,pa_,pc_,pow(mg,.75))*.70,mk):0.;spark=mix(spark,1.,mk);}else if(uJ>.5&&mk>0.&&mg>.01){float lv=max(log2(fw*2.2),-2.),i0=floor(lv),t=lv-i0,s_=0.;vec2 pq=vec2(q.x*hm.y-q.y*hm.x,dot(q,hm));
     for(int k=0;k<2;k++){float z=exp2(i0+float(k)),n1=n2(vec2(pq.x/(z*4.1),pq.y/(z*2.3))+vec2(-uT*.2,uT*.4)+5.);vec2 g_=vec2(pq.x/(z*2.0),pq.y/z+(n1-.5)*1.8);float n0=.5*(n2(R2*g_+vec2(uT*.3,-uT*.7)+float(k)*17.)+n2(transpose(R2)*g_*1.13+vec2(-uT*.4,-uT*.55)+float(k)*29.));s_+=(k==0?1.-t:t)*smoothstep(.46,.72,n0*.68+n1*.32);}
     mg*=mix(1.,.07+.95*s_*(.45+.55*mg)*(.5+n2(pq*vec2(.012,.03)+uT*.02)),mk);}
    c+=D(220.,224.,240.)*(mg*spark*.9*(1.-.7*uBig)+lane*spark*(1.+.75*fh)*.22*smoothstep(-.6,-.02,v.y)*(1.-harb*.7)*(1.-.75*uBig));
    // under the large moon of the end: a long path to the horizon, made of single glints on the waves; it is widest near by, and the glints keep their size in the picture (two sizes mixed) without a flicker
    if(uBig>0.){float az=atan(hd.x*hm.y-hd.y*hm.x,dot(hd,hm)),dn=max(-v.y,.004),wd=.045+.16*dn,lv=max(log2(fw*3.0),-1.),i0=floor(lv),t=lv-i0,s_=0.,e_=0.;vec2 pq=vec2(q.x*hm.y-q.y*hm.x,dot(q,hm));
     if(uJ>.5){if(abs(az)<2.9*wd)s_=1.;}else if(abs(az)<2.9*wd)for(int k=0;k<2;k++){float z=exp2(i0+float(k)),n1=n2(vec2(pq.x/(z*3.1),pq.y/(z*2.3))+vec2(-uT*.25,uT*.5)+5.);vec2 g_=vec2(pq.x/(z*1.5),pq.y/(z*1.0)+(n1-.5)*1.8);float n0=.5*(n2(R2*g_+vec2(uT*.35,-uT*.9)+float(k)*17.)+n2(transpose(R2)*g_*1.13+vec2(-uT*.5,-uT*.7)+float(k)*29.));s_+=(k==0?1.-t:t)*smoothstep(.47,.68,n0*.68+n1*.32)*1.05;}
     float path=exp(-az*az/(wd*wd)),core=exp(-az*az/(wd*wd*.16));e_=n2(vec2(pq.y*.012,pq.x*.004)+uT*.03);
     if(uJ>.5&&s_>0.){float m_=exp(-az*az/(wd*wd*.9));c+=uBig*D(236.,234.,232.)*(moonGlit(q+(uDnt.z>0.?normalize(q-uDnt.xy+1e-3)*dn_*9.:vec2(0.)),dh,pa_,pc_,clamp(m_*(1.+.75*dn_),0.,1.)*.84)*1.12*(.72+.50*core)*(.75+.5*e_)+core*.06)*(1.-harb*.6);}else
     c+=uBig*D(236.,234.,232.)*(path*s_*(.40+.75*core)*(.65+.6*e_)+core*.07)*(1.-harb*.6);}
    /* crests of those rings take the gold of the hole, between them it is dark; the hollow itself is a dark eye with a bright rim */if(uDnt.z>0.){c*=(1.+.50*min(dn_,0.))*(1.-.60*dh_);c+=vec3(1.,.52,.18)*(.30*max(dn_,0.)*max(dn_,0.)+.22*4.*dh_*(1.-dh_)*uDnt.z)*(.55+.9*b.x*(1.-smoothstep(.5,2.,fw))+.45*smoothstep(.5,2.,fw));}
    c=mix(c,D(176.,188.,214.),foam*.8);
    // the lit city lies along the west: its light stands in the water in long broken columns, warm, rose and cool; far out they fade
    if(uJ>.5){float hw=mix(.22,.42,harb);vec3 r0=reflect(v,normalize(vec3(sl.x*hw,1.,sl.y*hw)));
     // in the basin the ripples cut the columns into short level dashes; seen flat the water mirrors strongly, from above hardly at all, and what a boat covers stays covered
     float hb=1.;if(harb>0.)hb=mix(1.,clamp(f*5.,0.,1.)*clamp(.62+.62*hv,.12,1.6)*(1.-.75*smoothstep(.10,.45,dot(r,vec3(.33)))),harb);
     float to=smoothstep(.15,-.6,r0.x)*hb,off=max(-cmap(q).z,0.);if(to>0.){float az=r0.z/max(-r0.x,.25)+hv*.030*harb,soft=max(smoothstep(1.,6.,fw),.55*harb),col=mix(smoothstep(.45,.85,n2(vec2(az*31.,3.))*.65+n2(vec2(az*97.,9.))*.35),.3,soft),k=n2(vec2(az*13.,17.));
      vec3 lc=mix(vec3(1.10,.60,.24),vec3(1.10,.80,.50),smoothstep(.34,.48,k));lc=mix(lc,mix(D(226.,132.,150.),D(120.,170.,230.),smoothstep(.64,.74,k)),smoothstep(.56,.66,k)*.75);c+=lc*to*col*exp(-max(rf.y,0.)*3.2)*exp(-off/260.)*(.40+.60*dash)*mix(.46,.34,harb);}}
    // far out the waves mirror the higher, darker sky: the sea ends in a clear dark line under the horizon (one flight only)
    vec3 ca=cair(c,vP);if(uJ>.5)ca*=1.-.40*smoothstep(900.,4200.,l)*exp(min(v.y,0.)*14.);
    o=vec4(ca,1.);vel=velo(vA,vB);}`,CITYVS+`layout(location=0)in vec3 aP;out vec3 vP;out vec4 vA,vB;void main(){vP=aP;vA=uVP*vec4(aP,1.);vB=uPVP*vec4(aP,1.);gl_Position=vA;}`);
  // the lamps
  // beside the start of the track stand no garden lamps: the world of the track has none there
  for(let i=LAMPS.length-8;i>=0;i-=8){const[x,y,z]=LAMPS.slice(i,i+3);if(x>-14&&x<75&&y<30&&z<-270&&z>-560)LAMPS.splice(i,8);}
  const n=LAMPS.length/8;this.lm=new Mesh(new Float32Array([-1,-1,1,-1,1,1,-1,1]),[2],[0,1,2,0,2,3],new Float32Array(LAMPS),[4,4]);
  this.pl=new Prog('clamp0',CITYFS+`in vec2 vQ;in vec3 vC;void main(){float r=length(vQ)*2.6;vec3 c=vC*(smoothstep(1.15,.35,r)+.10*exp(-r*r*.55)*smoothstep(2.6,1.8,r));o=vec4(c,0.);vel=vec4(0.);}`,CITYVS+`layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;out vec2 vQ;out vec3 vC;uniform float uClip;
   void main(){vec3 d=iA.xyz-uEye;float l=length(d);d/=l;float pr=max(iA.w,uPx*l*1.35);vec3 r=normalize(cross(d,vec3(0.,1.,.0001))),u=cross(r,d);vec3 p=iA.xyz+(r*aQ.x+u*aQ.y)*pr*2.6-d*min(l*.5,pr*1.5);
    float k=pow(iA.w/pr,1.2);vQ=aQ;vC=iB.rgb*k*exp(-l*.00016);gl_Position=iA.y<uClip?vec4(2.,2.,2.,1.):uVP*vec4(p,1.);}`);},
 draw(X){const small=X.pass==='mirror';if(small&&!WET(X))return;this.ps.use({...X.u,uNl:JOURNEY?1:0});for(const t of this.still)if(X.vis(t.c,t.r))t.m.draw();for(const m of this.boats){this.pb.use({...X.u,...m.u,uNl:JOURNEY&&m.u.uBt[0]>200?small?.62:1:0});m.b.draw(X,small);}this.pb.use({uNl:0});/* the race draws with this program too */this.pi.use(X.u);for(const g of this.green)if(!small||g.refl)g.m.draw(X);
  const W_=WAKES(X.w);W_.forEach((w,i)=>{const m=this.run[i];if(!this.tmp)this.tmp=new Float32Array(8);this.moveRun(m,[w[0],0,w[1],Math.atan2(w[2],w[3]),1,.3+i*.4,.2,0]);this.pb.use({...X.u,...this.runU[i]});m.draw();});
  if(!small&&X.cam.pos[1]>=.5){this.p.use({...X.u,uDnt:HOLE.dent(X.f),uRef:this.soft(X.ref),uGlow:this.gm,uRes:[W,H],uW0:W_[0],uW1:W_[1],uJ:JOURNEY?1:0,uMh:SCENES.E.mr.h,uBig:(X.f>4811.5||CUP.on)?1:0});this.m.draw();}},
 soft(src){const m=SCENES.E.mr,w=m.w,h=m.h;if(!m.tex.includes(src))return src;if(!this.rm||this.rw!==w||this.rh!==h){if(this.rm)gl.deleteTexture(this.rm);this.rm=tex2D(w,h,gl.RGBA16F,{mips:true});this.rw=w;this.rh=h;}gl.bindFramebuffer(gl.READ_FRAMEBUFFER,m.fb);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.rm);gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,w,h);gl.generateMipmap(gl.TEXTURE_2D);return this.rm;},
 // the two boats under way: their one instance is written anew for the picture
 moveRun(m,a){if(!m.ib){gl.bindVertexArray(m.vao);m.ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,m.ib);gl.bufferData(gl.ARRAY_BUFFER,32,gl.DYNAMIC_DRAW);for(const[l,o]of[[4,0],[5,16]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,4,gl.FLOAT,false,32,o);gl.vertexAttribDivisor(l,1);}gl.bindVertexArray(null);}
  gl.bindBuffer(gl.ARRAY_BUFFER,m.ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,new Float32Array(a));},
 glow(X){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);this.pl.use(X.u);this.lm.draw();if(X.pass!=='main'||X.cam.pos[1]<.5)return;
  this.streaks=this.streaks||waterStreaks();this.streaks.p.use(X.u);this.streaks.m.draw();this.streaks.b.use({...X.u,uSoft:JOURNEY?1:0});this.streaks.q.draw();}};
// lamps drawn long in the water (from where the eye is), and the slow beams of the two lighthouses
function waterStreaks(){const L=[];/* the lamps under the sterns shine from below: they light the water round them (the map uGlow), but they have no mirror image */for(let i=0;i<LAMPS.length;i+=8){const[x,y,z]=LAMPS.slice(i,i+3);if(Math.hypot(x-760,z-330)<128)continue;/* the cruise ship: its row of lamps ran together to one glowing tube; the water shows its real mirror image */if(y<26&&x>-60&&z>140&&z<900){const q=LAMPS.slice(i,i+8),k=q[6]>q[4]*.9?1-sstep(4,11,y):1;/* the white lamps on the mast tops, dozens side by side, lay as a pale veil on the basin */if(k<.03)continue;for(let e=4;e<7;e++)q[e]*=k;L.push(...q);}}
 const m=new Mesh(new Float32Array([-1,-1,1,-1,1,1,-1,1]),[2],[0,1,2,0,2,3],new Float32Array(L),[4,4]);
 const p=new Prog('cstreak',CITYFS+`in vec2 vQ,vR;in vec3 vC,vP;flat in float vK;void main(){
   // broken into short level dashes by the ripples. They keep a size of some pixels at any distance (two sizes mixed, so nothing jumps) and are bound to the lamp, so they drift slowly instead of sparkling
   float fv=fwidth(vR.y),lv=max(log2(fv*3.6),-1.6),i0=floor(lv),t=lv-i0,n=0.,w=0.;
   for(int k=0;k<2;k++){float z=exp2(i0+float(k)),q=k==0?1.-t:t;vec2 g=vec2(vR.x/(z*2.6),vR.y/z)+vK*vec2(31.,57.)+float(k)*13.;n+=q*(n2(g+vec2(uT*.11,-uT*.42))*.6+n2(g*vec2(.61,.57)+vec2(-uT*.17,uT*.23)+5.)*.4);w+=q*(n2(vec2(vR.y/(z*1.7)+vK*91.,uT*.31+float(k)*7.))-.5);}
   float br=mix(.30,1.75,smoothstep(.36,.66,n));
   float x_=vQ.x*1.35+w*1.5*(1.-vQ.x*vQ.x),e=1.-vQ.y*vQ.y,a=exp(-x_*x_*5.)*e*e;o=vec4(vC*a*br,0.);vel=vec4(0.);}`,CITYVS+`layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;out vec2 vQ,vR;out vec3 vC,vP;flat out float vK;
   void main(){float h=max(iA.y,.4),H=max(uEye.y,.5);vec2 d=uEye.xz-iA.xz;float D_=length(d);d/=max(D_,.1);vec2 at=iA.xz+d*D_*h/(h+H);float l=length(vec3(at.x,0.,at.y)-uEye),sn=clamp(H/l,.06,1.);
    // seen flat the image of a lamp is a long column; the steeper the look, the shorter it gets, and from high above it is only a spot under the lamp
    float st=smoothstep(.16,.42,sn),wid=max(iA.w*1.3,uPx*l*mix(2.2,1.1,st)),len=mix(max(clamp(l*.022/sn,1.2,34.),uPx*l*4./sn),max(h*.30/(sn*sn),uPx*l*1.3),st);vK=fract(iA.x*.137+iA.z*.291);len*=mix(.42+.45*vK,1.,st);vec2 r=vec2(-d.y,d.x),q=at+d*aQ.y*len+r*aQ.x*wid*1.7;vP=vec3(q.x,.06,q.y);vQ=aQ;vR=vec2(aQ.x*wid*1.7,aQ.y*len);
    float f=.16+.84*pow(1.-sn,3.);vC=mix(iB.rgb,vec3(dot(iB.rgb,vec3(.33)))*vec3(1.,.80,.56),.45*step(iB.r*.9,iB.b)*step(iB.b*.6,iB.r))*f*(.70+.5*vK)*mix(clamp(iA.w/wid*2.4,.2,1.),clamp(iA.w*iA.w*3./(wid*len),0.,1.),st)*exp(-l*.00035);gl_Position=iB.w>.5?vec4(2.,2.,2.,1.):uVP*vec4(mix(uEye,vP,.994),1.);}`);
 const bv=[],bi=[];for(const l of[0,1])for(let i=0;i<=20;i++){for(const e of[-1,0,1])bv.push((i/20)**1.5,e,l);if(i)for(const k of[0,1]){const v=l*63+i*3+k;bi.push(v-3,v,v+1,v-3,v+1,v-2);}}   // a wedge in short pieces: out of two triangles its brightness would break along the diagonal
 const q=new Mesh(new Float32Array(bv),[3],bi);
 const b=new Prog('cbeam',CITYFS+`in vec2 vQ;in float vI;void main(){float a=exp(-vQ.y*vQ.y*4.5)*pow(1.-vQ.x,1.6)*smoothstep(0.,.02,vQ.x);o=vec4(vec3(.80,.86,1.)*a*vI,0.);vel=vec4(0.);}`,CITYVS+`layout(location=0)in vec3 aP;out vec2 vQ;out float vI;uniform float uSoft;
   void main(){vec3 o0=vec3(440.,18.3,aP.z<.5?418.:522.);float an=uT*.52+aP.z*2.1;vec3 d=normalize(vec3(cos(an),-.035,sin(an))),p=o0+d*aP.x*mix(170.,62.,uSoft),s=normalize(cross(d,uEye-p));
    p+=s*aP.y*mix(1.2+aP.x*11.,1.6+aP.x*7.,uSoft);vQ=aP.xy;float c=abs(dot(d,normalize(uEye-o0)));vI=mix(.34,.075,uSoft)*(1.-smoothstep(.75,.98,c));   // one flight: clear air shows hardly anything of a beam, only a breath of it near the lamp; as a long white line it looked like a laser
    gl_Position=uVP*vec4(p,1.);}`);
 return{m,p,b,q};}
})();
