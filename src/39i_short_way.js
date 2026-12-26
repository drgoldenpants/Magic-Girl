// ---------- the way of the eye through the city in the row without gaps (39dz_short_city.js): w = 4120 .. 4811 ----------
// 4120-4352  the dive as laid down in 39i_city_way.js; on the way down it is moved some twenty metres along the street, so that it ends where the balloons come up
// 4352-4384  the calm street, 4142-4174 of the old row
// 4384-4592  one swing: up out of the street over the roofs, along the edge of the harbour, and slowing down to the glass tower
// 4592-4811  as before
const CSWAY=(()=>{const old=CITY.cam,J0=4384,J1=4592,D=180/PI,yaw=c=>Math.atan2(-c.w[8],c.w[10])*D,pit=c=>Math.asin(clamp(-c.w[9],-1,1))*D,rol=c=>-Math.atan2(c.w[1],c.w[5])*D,ang=c=>[yaw(c),pit(c),rol(c),Math.log(c.F)],
  look=(p,[y,q,r,l])=>mkCam(M.mul(M.ry(-rad(y)),M.mul(M.rx(rad(q)),M.rz(-rad(r)))),p,Math.exp(l),.12,9000);
 // a curve through the keys without a step in its bend; d0, d1: slopes at its ends
 const soft=(K,k,d0,d1)=>{const n=K.length,x=K.map(q=>q[0]),y=K.map(q=>q[k]),h=i=>x[i+1]-x[i],b=[1],r=[d0],m=[];for(let i=1;i<n;i++){const e=i===n-1,w=e?0:h(i)/b[i-1];b[i]=e?1:2*(h(i-1)+h(i))-w*(i>1?h(i-2):0);r[i]=e?d1:3*((y[i]-y[i-1])/h(i-1)*h(i)+(y[i+1]-y[i])/h(i)*h(i-1))-w*r[i-1];}
   m[n-1]=r[n-1];for(let i=n-2;i>=0;i--)m[i]=i?(r[i]-h(i-1)*m[i+1])/b[i]:r[0];
   return f=>{let i=0;while(i<n-2&&f>x[i+1])i++;const H=h(i),u=(f-x[i])/H,v=u*u,w=v*u;return(2*w-3*v+1)*y[i]+(w-2*v+u)*H*m[i]+(3*v-2*w)*y[i+1]+(w-v)*H*m[i+1];};};
 // where the eye flies between street and tower (metres), how fast (row, metres a picture; what is missing is spread over the middle), where it looks: heading, pitch, lean, lens
 const G=[[60.4,40,949],[61.6,53.5,929],[65.5,71,896],[73.5,86,847],[81.5,94,782],[85.5,96,704],[82.5,95,614],[70.5,92,515],[48,88,412],[17,83.5,309],[-37,80.3,241.5]],
  V_=[[4394,.45],[4405,1.0],[4416,2.15],[4426,3.4],[4436,4.6],[4447,5.5],[4462,5.9],[4500,5.9],[4524,5.5],[4541,4.45],[4557,2.95],[4574,1.65]],
  S_=[[4400,3,6,0,1.50],[4416,6,11.5,1.5,1.39],[4432,9,8.5,2.4,1.31],[4447,10,-1.5,2,1.31],[4462,8.5,-9,.4,1.38],[4478,2.5,-10.8,-2.2,1.46],[4494,-9,-8.6,-4.6,1.51],[4510,-22.5,-6,-5,1.53],[4526,-31.5,-4.2,-2.2,1.51],[4542,-34.5,-3.3,2.2,1.48],[4558,-31.5,-3,4.8,1.48],[4575,-22.5,-3.1,4,1.49]];
 let T=null;const build=()=>{const a=f=>old(f),A=J0-210,st=.125,va=V.sub(a(A+.5).pos,a(A-.5).pos),vb=V.sub(a(J1+.5).pos,a(J1-.5).pos),P=[a(A).pos,...G,...[4570,4581].map(f=>a(f).pos),a(J1).pos];
  const s=[0];for(let i=1;i<P.length;i++)s.push(s[i-1]+V.len(V.sub(P[i],P[i-1])));const K=P.map((p,i)=>[s[i],...p]),c=[0,1,2].map(k=>soft(K,k+1,va[k]/V.len(va),vb[k]/V.len(vb))),at=u=>c.map(q=>q(u));
  // its length, and the clock along it
  const M_=4000,L=[0];let p=at(0);for(let i=1;i<=M_;i++){const q=at(s.at(-1)*i/M_);L.push(L[i-1]+V.len(V.sub(q,p)));p=q;}
  const n=(J1-J0)/st,d=(f,g)=>Math.log(V.len(V.sub(a(f+1.5).pos,a(f+.5).pos))/V.len(V.sub(a(f-.5).pos,a(f-1.5).pos)))/2,v=soft([[J0,Math.log(V.len(va))],...V_.map(q=>[q[0],Math.log(q[1])]),[J1,Math.log(V.len(vb))]],1,d(A),d(J1)),hill=u=>sin(PI*u)**2,N=[0],H=[0];
  for(let i=1;i<=n;i++){const f=J0+(i-.5)*st;N[i]=N[i-1]+Math.exp(v(f))*st;H[i]=H[i-1]+hill((i-.5)/n)*st;}const add=(L[M_]-N[n])/H[n],U=[0];for(let i=1,j=0;i<=n;i++){const l=N[i]+add*H[i];while(j<M_-1&&L[j+1]<l)j++;U[i]=s.at(-1)*(j+clamp((l-L[j])/(L[j+1]-L[j]),0,1))/M_;}
  const e0=ang(a(A)),e1=ang(a(J1)),sl=(f,k)=>(ang(a(f+1))[k]-ang(a(f-1))[k])/2,E=[[J0,...e0],...S_.map(q=>[...q.slice(0,4),Math.log(q[4])]),[J1,...e1]],q=[0,1,2,3].map(k=>soft(E,k+1,sl(A,k),sl(J1,k)));
  // the dive: how far its end lies from the street of the balloons
  const off=V.sub(a(4345-210).pos,a(4345-280).pos);return T={len:L[M_],add,off,fly:w=>{const x=clamp((w-J0)/st,0,n-1e-6),i=x|0;return look(at(mix(U[i],U[i+1],x-i)),q.map(q=>q(w)));}};};
 const cam=w=>{const t=T||build();if(w>=J1)return old(w);if(w>J0)return t.fly(w);if(w>=4356)return old(w-210);
  const c=old(w-280),p=V.mad(c.pos,t.off,glide5(4140,4356,w)),k=glide5(4322,4356,w),h=glide5(4296,4356,w);if(h<=0)return mkCam([...c.w.slice(0,12),0,0,0,1],p,c.F,.12,9000);const s=old(w-210);return look(V.mix(p,s.pos,k),V.mix(ang(c),ang(s),h).concat(mix(Math.log(c.F),Math.log(s.F),h)).slice(0,3).concat(mix(Math.log(c.F),Math.log(s.F),h)));};
 CITY.camR=cam;CITY.cam=w=>w<4811?cam(CSHORT.w(w)):old(w);return{cam,old,J0,J1,G,V_,S_,info:()=>T||build()};})();
