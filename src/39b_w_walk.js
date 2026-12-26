// ---------- the city: the walking street, laid out like a street that is looked after: a free middle with the stars in the paving, stalls and terraces in blocks beside it,
// then a row of lamps and trees, then the pavement along the shops. Lights hang across it from lamp to lamp. Everything that gives light is told to the light map
// (39b_l_light.js), and everything that stands in its way. ----------
const CWALK=(()=>{
const PITCH=18,Z0=755;   // the pairs of lamps
const vert=(g,p,n,c,m)=>{g.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],m);return g.v.length/10-1;};
const quad_=(g,a,b,c,d,col,m=0)=>{const x_=V.cross(V.sub(c,a),V.sub(d,b)),l=Math.hypot(...x_),n=l>1e-9?V.mul(x_,1/l):[0,1,0],i=[a,b,c,d].map(p=>vert(g,p,n,col,m));g.I.push(i[0],i[1],i[2],i[0],i[2],i[3]);};
// a turned body: outline of [radius, height] round (x, z), n sides, smooth across the sides when round
const turned=(g,x,z,P,n,col,m=0)=>{for(let j=0;j<P.length-1;j++){const[r0,y0]=P[j],[r1,y1]=P[j+1],L=Math.hypot(r1-r0,y1-y0)||1,ny=(r0-r1)/L,nr=(y1-y0)/L,o=g.v.length/10;for(let i=0;i<=n;i++){const a=i/n*2*PI,c=cos(a),s=sin(a);vert(g,[x+c*r0,y0,z+s*r0],[c*nr,ny,s*nr],col,m);vert(g,[x+c*r1,y1,z+s*r1],[c*nr,ny,s*nr],col,m);}for(let i=0;i<n;i++){const q=o+i*2;g.I.push(q,q+1,q+3,q,q+3,q+2);}}};
const rod=(g,pts,rs,n,col,m=0)=>{let base=-1;for(let i=0;i<pts.length;i++){const a=pts[max(0,i-1)],b=pts[min(pts.length-1,i+1)],d=V.norm(V.sub(b,a)),x=V.norm(V.cross(abs(d[1])<.95?[0,1,0]:[1,0,0],d)),y=V.cross(d,x),o=g.v.length/10,r=rs[i]??rs[rs.length-1];for(let j=0;j<=n;j++){const t=j/n*2*PI,nr=V.add(V.mul(x,cos(t)),V.mul(y,sin(t)));vert(g,V.add(pts[i],V.mul(nr,r)),nr,col,m);}
  if(base>=0)for(let j=0;j<n;j++)g.I.push(base+j,base+j+1,o+j+1,base+j,o+j+1,o+j);base=o;}};
const iron=[.026,.034,.032],gilt=[.50,.33,.10];
// a glass lantern with six sides: foot at y, its light in the middle
const lantern=(g,x,y,z,k=1,hang=0)=>{const n=6,A=i=>[cos(i/n*2*PI),sin(i/n*2*PI)],r0=.085*k,r1=.155*k,h=.40*k,P=(i,r,yy)=>[x+A(i)[0]*r,yy,z+A(i)[1]*r];
 turned(g,x,z,[[.02*k,y-.05*k],[.09*k,y-.03*k],[.10*k,y],[.0,y+.005]],n,iron);
 for(let i=0;i<n;i++){quad_(g,P(i+1,r0,y),P(i,r0,y),P(i,r1,y+h),P(i+1,r1,y+h),[1.75,1.12,.52],2);rod(g,[P(i,r0*1.04,y),P(i,r1*1.04,y+h)],[.009*k],4,iron);}
 turned(g,x,z,[[r1*1.0,y+h-.01],[r1*1.22,y+h],[r1*1.18,y+h+.025*k],[r1*.62,y+h+.12*k],[r1*.46,y+h+.13*k],[r1*.44,y+h+.17*k],[r1*.52,y+h+.18*k],[.02*k,y+h+.235*k],[.022*k,y+h+.26*k],[.004,y+h+.31*k]],n,iron,4);};
const G=()=>({v:[],I:[]});
// the lamp: a plinth, a fluted foot, rings, a leaf collar, two curved arms and three lanterns
const lamp=()=>{const g=G();turned(g,0,0,[[.25,0],[.25,.10],[.21,.12],[.20,.17],[.165,.20],[.15,.26],[.14,.70],[.165,.74],[.165,.79],[.10,.90],[.085,.98],[.10,1.01],[.10,1.05],[.066,1.09]],12,iron);
 for(let i=0;i<8;i++){const a=i/8*2*PI;rod(g,[[cos(a)*.155,.27,sin(a)*.155],[cos(a)*.146,.69,sin(a)*.146]],[.014],4,iron);}
 turned(g,0,0,[[.064,1.08],[.056,2.20],[.082,2.22],[.082,2.27],[.056,2.29],[.050,3.02],[.085,3.05],[.095,3.10],[.085,3.15],[.048,3.18],[.040,3.95],[.075,3.98],[.075,4.02],[.03,4.06],[.03,4.13]],10,iron);
 turned(g,0,0,[[.098,3.085],[.100,3.10],[.098,3.115]],10,gilt,4);turned(g,0,0,[[.085,2.235],[.087,2.245],[.085,2.255]],10,gilt,4);
 for(const s of[-1,1]){const P=[];for(let i=0;i<=9;i++){const t=i/9;P.push([s*(.04+.58*Math.sin(t*PI*.5)),3.10-.16*Math.sin(t*PI)+.40*t*t*t,0]);}rod(g,P,[.028,.026,.024,.022,.021,.020,.020,.020,.022,.026],6,iron);
   const Q=[];for(let i=0;i<=8;i++){const t=i/8*PI*1.5;Q.push([s*(.26+.09*cos(t)*(1-t*.1)),3.17+.09*sin(t)*(1-t*.1),0]);}rod(g,Q,[.013],5,iron);lantern(g,s*.62,3.54,0,.92);}
 lantern(g,0,4.18,0,1.12);return g;};
function lay(k){const{gy,cross,fix,trees,halo,flags,bunt,quad,tube,box,EX,ppl,lampsW,S}=k,R=rng(6021),rnd=(a,b)=>a+(b-a)*R(),L=CLITE,C=L.LC,X=EX[0],hole=(z,r)=>abs(z-EX[1])<r,mul=(c,f)=>c.map(v=>v*f);
 const put=(m,x,z,a,o={})=>{const q={m,x,y:gy(x,z),z,a,sx:1,sy:1,sz:1,c:R(),...o};fix.push(q);return q;};
 const dark=[.018,.018,.022];
 for(let z=Z0,i=0;z<1290;z+=PITCH,i++){
  for(const s of[-1,1]){const x=X+s*6.75;
   // the lamps in pairs
   if(!cross(x,z)&&!hole(z,6)){const y=gy(x,z);lampsW.push([x,y,z,-s*PI/2]);L.point(x,z,4.35,mul(C.lamp,1.15),19);halo(x,y+4.40,z,.55,[3.0,1.95,.95]);halo(x,y+4.4,z,2.3,[.13,.075,.03],1);for(const e of[-1,1])halo(x,y+3.73,z+e*.62,.45,[2.8,1.75,.8]);}
   // a tree between two pairs, benches and bicycles under it
   const zt=z+PITCH/2;if(!cross(x,zt)&&!cross(x,zt+2)&&!hole(zt,9)&&!(abs(zt-912)<4)){trees.push({t:'plane',x:x+s*.1,y:gy(x,zt),z:zt,a:R()*7,s:rnd(.98,1.16),c:R()});L.block(x+s*.1,zt,.16,3,.9);L.block(x+s*.1,zt,2.0,-3.6,.55);
     if(i%2===(s>0?1:0))put('bench',x,zt+2.6,-s*PI/2);else if(i%3)for(let j=0;j<4;j++)put('bike',x+s*.2,zt+2+j*.62,-s*PI/2+rnd(-.08,.08));if(i%3===0)put('bin',x,zt-2.2,0);}
   // the blocks: a terrace on one side, stalls on the other, now and then neither
   const kind=(i*2+(s>0?1:0)+(i>>2))%4,zc=z+PITCH/2,free_=zz=>!cross(X+s*4.4,zz)&&!cross(X+s*4.4,zz+1.6)&&!hole(zz,11)&&abs(zz-912)>8.5;
   if(kind===0||kind===3){for(let j=-2;j<=2;j++){const zz=zc+j*2.95,xx=X+s*4.35;if(!free_(zz))continue;put('cafe',xx,zz,s>0?0:PI,{par:1});const h=gy(xx,zz);halo(xx,h+1.98,zz,.42,[2.6,1.7,.8]);L.point(xx,zz,1.98,mul(C.bulb,.62),5.5);L.block(xx,zz,.43,-.75,.85);L.block(xx,zz,1.3,-2.3,.8);for(const e of[-.72,.72])L.block(xx+e,zz,.24,-.47,.7);}
     for(const e of[-1,1]){const zz=zc+e*7.6;if(free_(zz))put('planter',X+s*4.35,zz,0,{sx:2,sy:1.2});}}
   else if(kind===1){for(let j=-1;j<=1;j++){const zz=zc+j*4.3,xx=X+s*4.5;if(!free_(zz))continue;put('stall'+((i*3+j+(s>0?2:0)+40)%4),xx,zz,-s*PI/2);const h=gy(xx,zz);halo(xx,h+2.12,zz,.9,[3.0,1.9,.85]);L.point(xx-s*.1,zz,2.1,mul(C.bulb,1.15),7);for(const e of[-.7,.7]){L.block(xx,zz+e,.62,1.0,1);L.block(xx,zz+e,1.0,-2.5,.9);}}}
   else if(free_(zc)){put('barrow',X+s*4.6,zc,-s*PI/2);L.block(X+s*4.6,zc,.6,.9,.8);for(const e of[-3.6,3.6])if(free_(zc+e))put('tub',X+s*5.0,zc+e,R()*7);}
  }}
 // the fountain and its round place
 {const x=X,z=912;if(!cross(x,z)){fix.push({m:'fountain',x,y:gy(x,z),z,a:0,sx:.5,sy:.5,sz:.5,c:0});S.fountains.push([x,z,.5]);halo(x,gy(x,z)+.6,z,3.4,[.03,.12,.20],1);L.point(x,z,1.1,[.10,.42,.60],8);S.wetL.push([x,gy(x,z)-.05,z,1.6,.18,.62,.85,0, 0,0,0,2.2]);
   for(const s of[-1,1])for(const e of[-1,1])put('bench',X+s*4.6,z+e*4.6,Math.atan2(-s,-e));for(let j=0;j<9;j++){const a=j*2.4,d=3.3+1.5*R();ppl.push({x:x+sin(a)*d,y:gy(x,z),z:z+cos(a)*d,a:R()*7,c:.95,v:0,pig:1});}}}
 // pigeons walk about in small flocks where the street is open
 for(const[z,n]of[[968,11],[938,9],[892,8],[858,10],[826,7],[1040,9],[1090,8]])for(let j=0;j<n;j++){const x=X+rnd(-2.4,2.4),zz=z+rnd(-3,3);ppl.push({x,y:gy(x,zz),z:zz,a:R()*7,c:.95,v:0,pig:1});}
 // lights across the street from house to house beside every pair of lamps; between them now and then a line of pennants or paper lanterns
 const line=(z,y,sag,skew,n,each)=>{const w=10.4,P=t=>[X-w+2*w*t,y-sag*4*t*(1-t),z+skew*(t-.5)];for(let i=0;i<n;i++){const a=P(i/n),b=P((i+1)/n);quad(flags,a,b,[b[0],b[1]+.022,b[2]],[a[0],a[1]+.022,a[2]],dark);each(i,a,b,P);}};
 for(let z=Z0,i=0;z<1200;z+=PITCH,i++){if(z<772)continue;
  if(!hole(z,9)){const y=gy(X,z)+7.6;line(z,y,.9,i%2?1.6:-1.6,26,(j,a)=>{if(!j)return;box(flags,a[0],a[1]-.035,a[2],.035,.07,.035,dark);halo(a[0],a[1]-.10,a[2],.30,[3.0,1.95,.95]);if(abs(a[0]-X)<6.6)S.wetL.push([a[0],gy(X,z)-.05,a[2],a[1]-gy(X,z),1.0,.64,.30,0, 0,0,0,.15]);});for(const u of[-6,0,6])L.point(X+u,z,7.0,mul(C.bulb,.06),18);}
  const zz=z+PITCH/2;if(hole(zz,9))continue;
  if(i%3===0)line(zz,gy(X,zz)+8.6,.7,1.2,20,(j,a,b,P)=>{const Q=[[.45,.05,.07],[.62,.43,.07],[.05,.14,.34],[.58,.56,.50],[.07,.24,.15]],c=Q[j%5];CCLOTH.piece(bunt,a,P(j/20+.036),.62,4,c,j%5===3?Q[0]:[.62,.58,.50],[0,4,0,2,1][(j+i)%5],j*1.7+i);});
  else if(i%3===1)line(zz,gy(X,zz)+8.3,.9,-1.0,20,(j,a)=>{if(j%4!==2)return;const q=(j>>2)%3,c=[[1.5,.20,.07],[1.6,.82,.18],[1.4,.50,.34]][q],y=a[1]-.52;tube(flags,a[0],a[2],y+.28,a[1],.01,.01,3,dark);CMARKET.paper(flags,a[0],y,a[2],.31,c);halo(a[0],y,a[2],1.0,mul(c,.07),1);L.point(a[0],a[2],7.2,mul(c,.05),16);});}
 // lanterns at the walls
 const fronts=CITY.plan().lots.filter(q=>abs(abs(sin(q.rot))-1)<.02&&abs(q.x-X)<40).map(q=>[q.x+sin(q.rot)*q.d/2,q.z-q.w/2+.5,q.z+q.w/2-.5]),wall=(s,z)=>fronts.some(q=>abs(q[0]-(X+s*10.6))<.25&&z>q[1]&&z<q[2]);
 for(let z=778;z<1184;z+=12)for(const s of[-1,1]){const x=X+s*10.0,y=gy(x,z)+4.0;if(cross(X+s*9.4,z)||hole(z,5)||!wall(s,z))continue;put('wallLamp',X+s*10.6,z,-s*PI/2,{y});halo(x,y,z,.7,[2.8,1.6,.65]);halo(x,y,z,1.5,[.11,.06,.022],1);L.point(x,z,3.9,mul(C.lamp,.42),11);}
}
return{lay,lamp,lantern,turned,rod,PITCH};})();
