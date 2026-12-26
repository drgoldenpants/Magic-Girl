// ---------- the way of the eye through the city: the dive into the lit street, over the harbour to the glass wall, down to the start line ----------
// CITY.path and CITY.at stay what they were: the houses were built round that way (roofs, balconies, how fine they are drawn). What the eye really does is laid down here:
// 3840-4075  one long dive out of the clouds over the roofs into the street. Given are its speed, heading and slope; the places follow from them, laid backwards from the place where it meets the calm glide.
//            It slows down evenly, the nearer the houses the slower, so nothing rushes past at the sides. First the turn, then the fall, then she comes up level: one movement after the other.
// 4075-4275  as in 39_city.js, nothing changed (the balloons)
// 4275-4597, 4655-4811  the places of CITY.at, only their pace is evened out; the view turns in long curves instead of swinging
const CWAY=(()=>{const cam=CITY.cam,A=CITY.E0,B=4075;let T=null;
 // a curve through the keys [picture, values...] without a step in its bend; d0, d1: slopes at its ends
 const soft=(K,k,d0,d1)=>{const n=K.length,x=K.map(q=>q[0]),y=K.map(q=>q[k]),h=i=>x[i+1]-x[i],b=[1],r=[d0],m=[];for(let i=1;i<n;i++){const e=i===n-1,w=e?0:h(i)/b[i-1];b[i]=e?1:2*(h(i-1)+h(i))-w*(i>1?h(i-2):0);r[i]=e?d1:3*((y[i]-y[i-1])/h(i-1)*h(i)+(y[i+1]-y[i])/h(i)*h(i-1))-w*r[i-1];}
   m[n-1]=r[n-1];for(let i=n-2;i>=0;i--)m[i]=i?(r[i]-h(i-1)*m[i+1])/b[i]:r[0];
   return f=>{let i=0;while(i<n-2&&f>x[i+1])i++;const H=h(i),u=(f-x[i])/H,v=u*u,w=v*u;return(2*w-3*v+1)*y[i]+(w-2*v+u)*H*m[i]+(3*v-2*w)*y[i+1]+(w-v)*H*m[i+1];};};
 // the old camera: heading, pitch, lean, lens (as a power); and the old speed (as a power), heading and slope of the way
 const ang=f=>{const t=CITY.turn(f);return[t[0]+CITY.side(f),spline(CITY.path().P,f)[0],t[1]+2.16*sstep(4772,4814,f),Math.log(CITY.lens(f))];},wv=f=>{const d=V.sub(CITY.at(f+.5),CITY.at(f-.5)),l=V.len(d);return[Math.log(l),Math.atan2(d[0],-d[2])/rad(1),-Math.asin(d[1]/l)/rad(1)];},
  end=(q,f)=>[q(f),q(f+1).map((v,i)=>(v-q(f-1)[i])/2)],ln=k=>q=>q.map((v,i)=>i===k?Math.log(v):v),look=(p,[y,q,r,l])=>mkCam(M.mul(M.ry(-rad(y)),M.mul(M.rx(rad(q)),M.rz(-rad(r)))),p,Math.exp(l),.12,9000);
 // 1. picture, metres a picture, heading of the way, its slope down (degrees; north is 0, east 90) | picture, heading of the view, its pitch, lean, lens
 const W=[[3870,8.6,-26,33],[3900,5.8,-15,42],[3920,3.9,-10.5,46],[3940,2.7,-9.5,47],[3960,2.2,-9.5,47],[3980,1.95,-7.5,47],[4000,1.55,-3.5,46],[4015,1.2,-2,41],[4030,.92,-1.5,30],[4045,.7,-1,16],[4060,.48,-1,5]],
  S=[[3870,-26,-34.5,5,1.36],[3900,-15,-31,2,1.45],[3930,-10,-28.5,.8,1.5],[3990,-5.5,-25.5,0,1.5],[4020,-4,-17.5,-.5,1.47],[4050,-4,-7,-1.6,1.4]];
 const dive=()=>{const[a1,da]=end(ang,B),[w1,dw]=end(wv,B),K=[[A,-51.45,-36,20.02,Math.log(1.3)],...S.map(ln(4)),[B,...a1]],Q=[[A,Math.log(9.06),-45.3,20.3],...W.map(ln(1)),[B,...w1]],
   s=[[1,0],[2,0],[3,0],[4,0]].map(/* the view does not turn yet when she comes out of the clouds: above them it was still */([k,d])=>soft(K,k,d,da[k-1])),w=[[1,-.002],[2,1.1],[3,.3]].map(([k,d])=>soft(Q,k,d,dw[k-1])),
   v=f=>{const[l,y,p]=w.map(q=>q(f)),e=Math.exp(l),c=cos(rad(p))*e;return[sin(rad(y))*c,-sin(rad(p))*e,-cos(rad(y))*c];},P=[],D=[];
   for(let f=B,p=CITY.at(B);f>=A;f--){P[f-A]=p;D[f-A]=v(f);if(f>A)p=V.sub(p,V.mul(V.add(V.add(v(f),v(f-1)),V.mul(v(f-.5),4)),1/6));}
   const at=f=>{const x=f-A,i=clamp(floor(x),0,B-A-1),u=x-i,v=u*u,w=v*u;return x<0?V.mad(P[0],D[0],x):V.add(V.add(V.mul(P[i],2*w-3*v+1),V.mul(D[i],w-2*v+u)),V.add(V.mul(P[i+1],3*v-2*w),V.mul(D[i+1],w-v)));};
   return f=>look(at(f),s.map(q=>q(max(f,A))));};
 // 2. and 3. the same places at another pace. V_: picture, metres a picture (the rest that is missing or too much is spread over the middle), S_: as S
 const PART=[{a:4275,b:4597,V_:[[4300,2.45],[4340,2.5],[4380,2.55],[4420,2.5],[4460,2.6],[4500,2.8],[4525,2.85],[4545,2.6],[4562,2],[4576,1.35],[4587,1]],
   S_:[[4300,15,-16.5,2.2,1.40],[4330,17.5,-14.5,-1,1.48],[4350,13,-12,-3.5,1.5],[4375,0,-8.5,-5.5,1.55],[4400,-15,-5.5,-5.5,1.6],[4425,-30,-4,-5,1.62],[4450,-43,-3.2,-4.5,1.6],[4475,-52,-2.7,-3.5,1.55],[4500,-55.5,-2.3,-1.5,1.5],[4520,-52.5,-2.8,1,1.48],[4540,-43,-3.3,4,1.47],[4560,-28.5,-2.8,6.5,1.48],[4578,-13,-1.6,7,1.49]]},
  {a:4655,b:4811,V_:[[4668,1.8],[4685,3.3],[4700,4.2],[4715,4.45],[4730,4.1],[4745,3.3],[4760,2.6],[4775,2.3],[4795,2.25]],
   S_:[[4672,16,-10.5,7,1.45],[4688,22.5,-15.5,4.3,1.44],[4704,26.5,-20,.5,1.49],[4722,23.5,-22,-4,1.66],[4740,14,-19.5,-6,2.02],[4758,5.5,-12.7,-4.3,2.43],[4776,1,-5.2,-1,2.75],[4794,0,-1.2,1.1,2.93]]}];
 const same=({a,b,V_,S_})=>{const st=.125,n=(b-a)/st,[w0,d0]=end(wv,a),[w1,d1]=end(wv,b),v=soft([[a,w0[0]],...V_.map(ln(1)),[b,w1[0]]],1,d0[0],d1[0]),L=[0],N=[0],H=[0],hill=u=>sin(PI*u)**2;let p=CITY.at(a);
   for(let i=1;i<=n;i++){const q=CITY.at(a+i*st),f=a+(i-.5)*st;L[i]=L[i-1]+V.len(V.sub(q,p));N[i]=N[i-1]+Math.exp(v(f))*st;H[i]=H[i-1]+hill((i-.5)/n)*st;p=q;}
   const c=(L[n]-N[n])/H[n],G=[a];for(let i=1,j=0;i<=n;i++){const l=N[i]+c*H[i];while(j<n-1&&L[j+1]<l)j++;G[i]=a+(j+clamp((l-L[j])/(L[j+1]-L[j]),0,1))*st;}
   const[s0,e0]=end(ang,a),[s1,e1]=end(ang,b),K=[[a,...s0],...S_.map(ln(4)),[b,...s1]],s=[1,2,3,4].map(k=>soft(K,k,e0[k-1],e1[k-1]));
   const g=f=>{const x=clamp((f-a)/st,0,n-1e-6),i=x|0;return mix(G[i],G[i+1],x-i);},q=f=>look(CITY.at(g(f)),s.map(q=>q(f)));q.g=g;q.c=c;q.s=f=>s.map(q=>q(f));return q;};
 // 4505-4811  one long curve: to the glass wall, along it, and in a wide swoop over the race down among the cars. Laid down is HER way (metres of the city); the eye keeps to it, at the place before her that CITY.rider.KEYS give.
 //            near: how far her breast is from the pane; it only falls, ever slower, and stays at the length of her arm. G: picture, x, y, z of her | S_: as S
 const GL={a:4505,b:4811,E:4607,k:2.0e-4,D:.47,P:4645,
   X0:[[4535,0]],X1:[[4668,-103],[4688,-82],[4708,-50.5],[4728,-22],[4748,-6.2],[4768,-1.7],[4790,-1.55]],
   Y:[[4530,63.5],[4555,75.2],[4580,80.6],[4605,81.6],[4630,81.7],[4652,81.2],[4675,76.5],[4697,63.5],[4720,43.5],[4742,25.5],[4764,12.8],[4786,6.6]],
   Z:[[4530,255.5],[4555,225],[4580,196.5],[4605,172.5],[4630,149.5],[4644,132.5],[4660,110.5],[4676,80.4],[4692,40.5],[4708,-7.4],[4724,-57.9],[4740,-106.5],[4756,-150.4],[4772,-189.9],[4788,-226.4]],
   S_:[[4530,-48.5,-3.2,2.6,1.47],[4556,-34.5,-3.0,4.6,1.48],[4582,-19.5,-3.2,3.6,1.49],[4608,-9.5,-4.0,1.0,1.51],[4634,-5,-4.8,.8,1.52],[4658,4.5,-8,4.2,1.49],[4682,17,-14.5,5.6,1.45],[4706,22,-20,1.5,1.48],[4730,16.5,-19.5,-4.2,1.70],[4754,6.5,-13,-5,2.22],[4778,.6,-5.2,-1.4,2.72]]};
 const near=f=>GL.D+GL.k*max(0,GL.E-f)**3;
 const glass=()=>{const{a,b,E,P,S_}=GL,c0=base2,K=CITY.rider.KEYS,off=f=>spline(K,f).slice(0,3),her=f=>M.pt(c0(f).w,off(f)),q0=her(a),q1=her(b),d0=V.sub(her(a+1),q0),d1=V.sub(q1,her(b-1)),
   R=2.35/* from the middle of her body to the breast, nearly along the way */,wall=f=>near(f)-109,J=4560,x0=soft([[a,q0[0]],[4532,(q0[0]+d0[0]*27)*.35+wall(4532)*.65],[J,wall(J)]],1,d0[0],wall(J+.5)-wall(J-.5)),x1=soft([[P,wall(P)],...GL.X1,[b,q1[0]]],1,0,d1[0]),x=f=>f<J?x0(f):f<P?wall(f):x1(f),
   y=soft([[a,q0[1]],...GL.Y,[b,q1[1]]],1,d0[1],d1[1]),z=soft([[a,q0[2]],...GL.Z,[b,q1[2]]],1,d0[2],d1[2]),A2=[[a,...ang2(a)],...S_.map(ln(4)),[b,...ang(b)]],sl=(q,f,k)=>(q(f+1)[k]-q(f-1)[k])/2,s=[0,1,2,3].map(k=>soft(A2,k+1,sl(ang2,a,k),sl(ang,b,k)));
   const g=f=>[x(f),y(f),z(f)],q=f=>{const c=look([0,0,0],s.map(q=>q(f)));return look(V.sub(g(f),M.dir(c.w,off(f))),s.map(q=>q(f)));};q.her=g;return q;};
 const base2=f=>{for(let i=0;i<2;i++)if(f>PART[i].a&&f<PART[i].b)return T[i+1](f);return cam(f);},ang2=f=>{for(let i=0;i<2;i++)if(f>PART[i].a&&f<PART[i].b)return T[i+1].s(f);return ang(f);};
 const flat=f=>{if(!T){T=[dive(),...PART.map(same)];T.push(glass());}if(f>GL.a&&f<GL.b)return T[3](f);if(f<B)return T[0](f);for(let i=0;i<2;i++)if(f>PART[i].a&&f<PART[i].b)return T[i+1](f);return cam(f);};
 // out of the street of the balloons up over the roofs: the view rises with the climb and sinks as the way grows level, in one flat arch (before: 26 degrees up and 44 down again within fifty pictures). [picture, pitch, up is +]
 const RISE={a:4180,b:4318,K:[[4200,6],[4215,12],[4229,15.6],[4243,13.2],[4258,5.6],[4274,-4.6],[4290,-12.2],[4304,-15.6]]};let rise=null;
 CITY.cam=f=>{const c=flat(f),{a,b,K}=RISE;if(f<=a||f>=b)return c;const up=g=>Math.asin(clamp(-flat(g).w[9],-1,1))/rad(1);rise||=soft([[a,up(a)],...K,[b,up(b)]],1,(up(a+1)-up(a-1))/2,(up(b+1)-up(b-1))/2);
  const y=Math.atan2(-c.w[8],c.w[10]),R=M.mul(M.mul(M.ry(-y),M.rx(rad(rise(f)-up(f)))),M.ry(y));return mkCam(M.mul(R,[...c.w.slice(0,12),0,0,0,1]),c.pos,c.F,.12,9000);};
 return{A,B,W,S,PART,GL,near,part:i=>{CITY.cam(A);return T[i];},
  // how the city was seen from the old way at nine places: by that the towers were given their shapes (39c_c_towers.js)
  looks:()=>[[70,93.962,866,9.9562,-14.8219,1.3633,1.2757],[84,88,795,16.4327,-17,2.8829,1.2692],[126,70,672,20.1595,-13,0.138,1.311],[159.0083,37.6676,575.4739,-18.1073,-0.3387,-7.3682,1.5779],[164.414,26.2102,498.3556,-27.9469,10.9084,0.0969,1.6466],[144.0913,24.5458,435.1203,-49.3292,6.0217,-1.9365,1.6294],[107.9178,28.9854,374.4405,-66.0169,-1.9795,-5.4034,1.5521],[60,43,318,-48.4901,-2,-5.837,1.3711],[-7.995,62.0005,264.0009,-59.5559,-4.2038,-2.5226,1.3446]].map(([x,y,z,...q])=>look([x,y,z],q.map((v,i)=>i===3?Math.log(v):v)))};})();
