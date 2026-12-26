// ---------- villas on the plots up the slope and over the mountain: terraces held by walls of stone, on the topmost a house of one or two storeys, white or ochre, old with a tiled roof or new with flat slabs, lit windows,
// a pool that looks over the sea, a drive with lamps, cypresses, palms and pines. (The houses of 39c leave these small plots out.) ----------
CITY.hillLot=q=>!(q.near<330||q.mark)&&q.h<26&&CITY.e(q.x,q.z)>400;
// one of them. at: {x,z,rot,w,d,F: free ground in front}; H_: height of the land; br: how bright its lamps are
CITY.villa=(G,{lamp,WARM,AQUA,WHITE,DECOR},R,at,H_,br=1)=>{
  const c=cos(at.rot),s=sin(at.rot),P=(a,b)=>[at.x+c*a+s*b,at.z-s*a+c*b],H=(a,b)=>H_(...P(a,b)),box=(a,y,b,W,h,D,m)=>{const[x,z]=P(a,b);G.box(x,y,z,W,h,D,m,at.rot);},
   put=(k,a,b,sc,y)=>{const[x,z]=P(a,b);DECOR[k].push(x,y??H_(x,z)-.3,z,R()*7,sc,R(),R(),1);},lit=(a,y,b,r,col,k)=>{const[x,z]=P(a,b);lamp(x,y,z,r,col,k*br);};
  // a hipped roof over the plan W x D: a middle, y foot, h height
  const hip=(a,y,b,W,D,h,m)=>{const o=.55,w=W/2+o,d=D/2+o,r=max(w-d,.05),V=(u,yy,v)=>{const[x,z]=P(a+u,b+v);return[x,yy,z];},f=[V(-w,y,d),V(w,y,d),V(w,y,-d),V(-w,y,-d)],t=W>=D?[V(-r,y+h,0),V(r,y+h,0)]:[V(0,y+h,max(d-w,.05)),V(0,y+h,-max(d-w,.05))];
   if(W>=D){G.quad(f[0],f[1],t[1],t[0],m);G.quad(f[2],f[3],t[0],t[1],m);G.tri(f[1],f[2],t[1],m);G.tri(f[3],f[0],t[0],m);}else{G.quad(f[1],f[2],t[1],t[0],m);G.quad(f[3],f[0],t[0],t[1],m);G.tri(f[0],f[1],t[0],m);G.tri(f[2],f[3],t[1],m);}};
  const w=at.w,d=min(at.d,11),T=clamp(at.F-1.5,2.5,7.5),y=mix(H(0,d/2+T),H(0,-d/2),.66)+.4,k=R(),two=R()<.7,wall=R()<.55?12:13;
  // the terrace of the house and, where the slope is steep, one or two planted steps below it
  {let L=y,o=d/2+T+.5,W=w+5,sx=0;for(let i=0;i<3;i++){const g=min(H(sx-W/2,o),H(sx,o),H(sx+W/2,o)),last=i===2||L-g<3.8,b=last?g-2.5:L-4.4;box(sx,b,(o-d/2-1)/2,W,L-b,o+d/2+1,36);if(i){box(sx,L-.02,(o-d/2-1)/2,W-.7,.12,o+d/2+.4,34);for(let j=0,n=W/2.1|0;j<n;j++)if(R()<.8)put(R()<.8?'shr':'cyp',sx-W/2+1+j*2.1,o-1.1,.5+R()*.35,L);}if(last)break;L-=3.3+R()*.6;o+=2.6+R();W+=(R()-.35)*3;sx+=(R()-.5)*2;}}
  box(0,y-.02,(T-1)/2,w+5.2,.14,d+T+1.2,33);box(0,y+.12,d/2+T+.35,w+5,.75,.18,0);for(const e of[-1,1])box(e*(w/2+2.45),y+.12,d/2+T/2,.18,.75,T,0);
  if(k<.52){ // the old kind: walls of plaster, a roof of tiles, a wing, an arcade towards the terrace
   const W=w*(.62+.12*R()),e=R()<.5?-1:1,h=two?6.3:3.5,a0=e*(w-W)/2,W2=w-W;box(a0,y,0,W,h,d,wall);hip(a0,y+h,0,W,d,1.9,11);if(W2>3){box(-e*(w-W2)/2,y,-d*.08,W2,3.3,d*.84,wall);R()<.5?hip(-e*(w-W2)/2,y+3.3,-d*.08,W2,d*.84,1.2,11):box(-e*(w-W2)/2,y+3.3,-d*.08,W2+.4,.9,d*.84+.4,10);}
   box(a0,y,d/2+1.1,W,2.7,.3,wall===12?13:10);box(a0,y+2.7,d/2+.6,W+.6,.25,1.6,11);box(a0,y+2.5,d/2+.55,W*.92,.1,1.0,27);box(a0+W*.28,y+h+.8,-d*.2,.7,1.7,.7,10);
   if(R()<.3){const t=a0+e*(W/2-1.8);box(t,y,-d/2+1.6,3.6,h+3.4,3.6,wall);hip(t,y+h+3.4,-d/2+1.6,3.6,3.6,1.4,11);}}
  else{ // the new kind: white slabs one over the other, walls of glass between them, a line of light under each
   const W=w*.94,sh=(R()-.5)*w*.22;box(0,y,-.4,W,3.0,d*.86,19);box(-W/2+.6,y,-.4,1.2,3.0,d*.9,0);box(0,y+3.0,.5,W+1.8,.38,d+2.4,0);box(0,y+2.88,.5,W+1.0,.1,d+1.6,27);
   if(two){const W3=W*.66;box(sh,y+3.38,-.9,W3,2.9,d*.68,19);box(sh+W3/2-.5,y+3.38,-.9,1.0,2.9,d*.72,0);box(sh,y+6.28,-.3,W3+1.8,.34,d*.68+2.6,0);box(sh,y+6.16,-.3,W3+1.0,.1,d*.68+1.8,27);}else box(sh,y+3.4,-1,3,.9,2,17);}
  // the pool, long side to the view, deck chairs and a parasol beside it
  const e=R()<.5?-1:1,pw=min(w*.5,8.4);if(T>4.6&&R()<.82){const pa=e*w*.16,pb=d/2+T-1.9;box(pa,y+.04,pb,pw+1.0,.18,3.7,35);box(pa,y+.10,pb,pw,.18,2.8,5);lit(pa,y+.9,pb,.9,AQUA,.55);for(let i=0;i<3;i++)box(-e*(w*.24+i*1.3),y+.14,d/2+T-1.6,.65,.34,1.9,0);put('par',-e*(w*.24+1.9),d/2+T-3.4,.9,y+.1);}
  // lamps: at the door, on the corners of the terrace, along the drive
  lit(0,y+2.2,d/2+1.7,.34,WARM,2.4);for(const g of[-1,1])if(R()<.75)lit(g*(w/2+2.2),y+1.1,d/2+T,.24,WARM,2.0);for(let i=0;i<3;i++){const a=e*(w/2+3.4),b=d*.3-i*6;lit(a,H(a,b)+1.0,b,.18,WARM,1.7);}
  // green round it
  const n=5+R()*5|0;for(let i=0;i<n;i++){const g=R()<.5?-1:1,a=g*(w/2+3.4+R()*7),b=-d/2+R()*(d+T);put(R()<.30?'cyp':R()<.3?'palm':R()<.5?'pine':'oak',a,b,.7+R()*.45);}for(let i=0;i<4;i++)put('shr',(R()-.5)*w*1.3,-d/2-1.5-R()*4,.8+R()*.6);};
CITY.hill=(G,kit)=>{const R=rng(6161);for(const{q,F}of CITY.yard.make().lots)if(CITY.hillLot(q))CITY.villa(G,kit,R,{x:q.x,z:q.z,rot:q.rot,w:q.w,d:q.d,F},CITY.H);};
