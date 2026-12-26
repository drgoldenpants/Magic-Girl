// ---------- the city: cars, the bus and the scooter: bodies drawn through cross-sections so that the paint curves, glass, wheels with spoked rims, lamps.
// They face +z. Nobody is to be seen inside: the glass mirrors the evening. Same vertex layout as the other things of the street ----------
const CCARS=(()=>{
const G=()=>({v:[],I:[]});
const vert=(g,p,n,c,m)=>{g.v.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2],m);return g.v.length/10-1;};
const face=(a,b,c)=>V.cross(V.sub(b,a),V.sub(c,a));
// a flat panel whose front looks towards `to`
const panel=(g,pts,to,col,m,uv)=>{let n=face(pts[0],pts[1],pts[2]);if(Math.hypot(...n)<1e-9)n=face(pts[0],pts[2],pts[3]);const flip=V.dot(n,to)<0;n=V.norm(flip?V.mul(n,-1):n);const i=pts.map((p,k)=>vert(g,p,n,uv?uv[k]:col,m));
 for(let k=1;k<i.length-1;k++)flip?g.I.push(i[0],i[k+1],i[k]):g.I.push(i[0],i[k],i[k+1]);};
// a skin over sections (each a ring of points at one z): normals run smoothly, colour and part are chosen quad by quad
const skin=(g,S,axis,mat)=>{const ns=S.length,n=S[0].length,N=S.map(s=>s.map(()=>[0,0,0])),F=[];
 for(let i=0;i<ns-1;i++)for(let j=0;j<n;j++){const k=(j+1)%n,a=S[i][j],b=S[i][k],c=S[i+1][k],d=S[i+1][j];let nr=V.cross(V.sub(c,a),V.sub(d,b));const mid=V.mul(V.add(V.add(a,b),V.add(c,d)),.25),out=V.sub(mid,[0,axis,mid[2]]),flip=V.dot(nr,out)<0;if(flip)nr=V.mul(nr,-1);
   const l=Math.hypot(...nr);if(l<1e-9)continue;for(const[p,q]of[[i,j],[i,k],[i+1,k],[i+1,j]])N[p][q]=V.add(N[p][q],V.mul(nr,1/l));F.push({i,j,k,flip});}
 for(const{i,j,k,flip}of F){const[col,m]=mat(i,j),q=[[i,j],[i,k],[i+1,k],[i+1,j]].map(([p,r])=>vert(g,S[p][r],V.norm(N[p][r][0]||N[p][r][1]||N[p][r][2]?N[p][r]:[0,1,0]),col,m));
  flip?g.I.push(q[0],q[2],q[1],q[0],q[3],q[2]):g.I.push(q[0],q[1],q[2],q[0],q[2],q[3]);}
 for(const[s,dir]of[[S[0],-1],[S[ns-1],1]]){const c=V.mul(s.reduce((a,b)=>V.add(a,b),[0,0,0]),1/n),[col,m]=mat(dir<0?0:ns-2,-1);for(let j=0;j<n;j++)panel(g,[c,s[j],s[(j+1)%n]],[0,0,dir],col,m);}};
const steelc=[.20,.21,.23],paint=[1,1,1],glass=[.012,.018,.028],black=[.012,.012,.014],rubber=[.022,.022,.024],chrome=[.42,.43,.46],head=[11,10,8.2],tail=[7,.22,.10],amber=[4,1.6,.2];
const at=(tab,z)=>{if(z<=tab[0][0])return tab[0][1];for(let i=1;i<tab.length;i++)if(z<=tab[i][0]){const a=tab[i-1],b=tab[i];return mix(a[1],b[1],(z-a[0])/(b[0]-a[0]));}return tab[tab.length-1][1];};
// a wheel about an axle along x at (x, y, z), its face looking out to the side s
const wheel=(g,x,y,z,r,w,s,n=16)=>{const P=(a,rr,dx)=>[x+dx*s,y+sin(a)*rr,z+cos(a)*rr];
 for(let i=0;i<n;i++){const a=i/n*2*PI,b=(i+1)/n*2*PI,o=a=>[0,sin(a),cos(a)],m=(a+b)/2;
  panel(g,[P(a,r,-w/2),P(b,r,-w/2),P(b,r,w/2-.04),P(a,r,w/2-.04)],o(m),rubber,0);
  panel(g,[P(a,r,w/2-.04),P(b,r,w/2-.04),P(b,r*.88,w/2),P(a,r*.88,w/2)],[s,sin(m),cos(m)],rubber,0);
  panel(g,[P(a,r*.88,w/2),P(b,r*.88,w/2),P(b,r*.68,w/2-.005),P(a,r*.68,w/2-.005)],[s,0,0],[.015,.015,.017],0);
  // the rim: its five spokes are drawn by the shader from these coordinates
  panel(g,[P(a,0,w/2+.012),P(a,r*.68,w/2+.004),P(b,r*.68,w/2+.004)],[s,0,0],null,9,[[0,0,0],[cos(a),sin(a),0],[cos(b),sin(b),0]]);}};
// a body built from smooth sections. Part 13 is lacquer: its colour slots carry where one is on the body (see GLSL below), so that the shut lines, the lamps and the
// grille are drawn as fine as the picture allows; part 14 is glass with the seats behind it.
// o: len, w, rw, zf, zr (axles), clear, belt, roof (height along z), top (where the roof is sheet metal), seams (shut lines of the doors), hood, boot (their ends)
const car=o=>{const g=G(),L=o.len/2,W=o.w/2,zw=[o.zf,o.zr],R=o.rw,belt=z=>at(o.belt,z),
  // the plan: nearly straight sides that turn round the corners
  hw=z=>{const e=max(0,abs(z)-(L-.62))/.62;return W*(1-.035*Math.pow(abs(z)/L,2))*(1-.30*Math.pow(e,2.6));},
  lamp=[belt(L-.12)-.155,belt(-L+.12)-.165],near=(z,A)=>A.reduce((m,a)=>min(m,abs(a-z)),9),K=o.seams,top_=[...o.hood,...o.boot];
 const zs=[-L,-L+.02,-L+.07,-L+.16,-L+.30,-L+.46,-L+.62,L-.62,L-.46,L-.30,L-.16,L-.07,L-.02,L];for(let i=1;i<20;i++)zs.push(-L+2*L*i/20);
 for(const z of zw)for(const d of[-1,-.94,-.8,-.55,-.28,0,.28,.55,.8,.94,1])zs.push(z+d*(R+.075));
 const KK=[...K,...top_].sort((a,b)=>a-b);KK.forEach((k,i)=>{zs.push(k);if(i)zs.push((k+KK[i-1])/2);});for(const A of[K,top_])for(let i=1;i<A.length;i++)zs.push((A[i]+A[i-1])/2);
 zs.sort((a,b)=>a-b);const keep=z=>KK.some(k=>k===z),Z=[];for(const z of zs){if(abs(z)>L)continue;const l=Z[Z.length-1];if(Z.length&&z-l<.018){if(keep(z)&&!keep(l))Z[Z.length-1]=z;continue;}Z.push(z);}
 const arch=z=>{let y=o.clear+.16*Math.pow(max(0,abs(z)-L+.42)/.42,2);for(const c of zw){const d=abs(z-c),r=R+.075;if(d<r)y=max(y,R+Math.sqrt(r*r-d*d));}return y;},
  low=z=>o.clear+.16*Math.pow(max(0,abs(z)-L+.42)/.42,2),capY=z=>{const e=max(0,abs(z)-L+.16)/.16;return .075*e*e;};
 const NP=10,S=Z.map(z=>{const h=hw(z),t=belt(z)-capY(z),b=min(arch(z),t-.10),lo=low(z),H=t-lo,cl=z>o.zf?1:z<o.zr?1:0,
   pr=[[.86,0],[.965,.09],[.996,.24],[1,.42],[.990,.58],[1.004,.74],[.985,.87],[.935,.965],[.86,1.0],[.52,1+.030/H]],
   side=s=>pr.map(([x,y],k)=>[s*h*x,max(b+k*.004,lo+H*y),z]);
  return[[0,b,z],...side(1),[0,t+.045,z],...side(-1).reverse()];}),M_=S[0].length;
 // normals over the whole skin, then every quad with its part and its place on the body
 {const N=S.map(q=>q.map(()=>[0,0,0])),F=[];for(let i=0;i<S.length-1;i++)for(let j=0;j<M_;j++){const k=(j+1)%M_,a=S[i][j],b=S[i][k],c=S[i+1][k],d=S[i+1][j];let nr=V.cross(V.sub(c,a),V.sub(d,b));const l=Math.hypot(...nr);if(l<1e-9)continue;const mid=V.mul(V.add(V.add(a,b),V.add(c,d)),.25);if(V.dot(nr,V.sub(mid,[0,.55,mid[2]*.93]))<0)nr=V.mul(nr,-1);
    for(const[p,q]of[[i,j],[i,k],[i+1,k],[i+1,j]])N[p][q]=V.add(N[p][q],V.mul(nr,1/l));F.push([i,j,k,nr]);}
  const nz=(p,q)=>{const n=N[p][q].slice(),z=Z[p],e=max(0,abs(z)-L+.10)/.10;n[2]+=Math.sign(z)*e*e*3.2;return V.norm(n);};
  const quad=(P,Nn,C,m,nr)=>{const q=P.map((p,k)=>vert(g,p,Nn[k],C[k],m)),f=V.dot(V.cross(V.sub(P[1],P[0]),V.sub(P[2],P[0])),nr)<0;f?g.I.push(q[0],q[2],q[1],q[0],q[3],q[2]):g.I.push(q[0],q[1],q[2],q[0],q[2],q[3]);};
  for(const[i,j,k,nr]of F){const zm=(Z[i]+Z[i+1])/2,js=j<=NP?j:2*NP+1-j,ids=[[i,j],[i,k],[i+1,k],[i+1,j]],P=ids.map(([a,b])=>S[a][b]),Nn=ids.map(([a,b])=>nz(a,b));
   if(js===0){quad(P,Nn,P.map(()=>black),0,nr);continue;}
   if(js===1&&(o.clad||(zm<o.zf-R&&zm>o.zr+R)||abs(zm)>L-.5)||js===2&&o.clad){quad(P,Nn,P.map(()=>[.020,.021,.024]),4,nr);continue;}
   const end=abs(zm)>L-.32,tp=js>=9;
   quad(P,Nn,P.map(p=>end&&!tp?[p[0]/hw(L),p[1]-lamp[zm>0?0:1],zm>0?2:-2]:tp?[near(p[2],top_),(zm>o.hood[0]&&zm<o.hood[1])||(zm>o.boot[0]&&zm<o.boot[1])?abs(p[0])/hw(p[2])*W-W*.80:.9,1]:[zm>K[0]-.4&&zm<K[K.length-1]+.4?near(p[2],K):.9,p[1]-belt(p[2]),0]),13,nr);}
  // the flat middle of nose and tail
  for(const e of[0,S.length-1]){const d=e?1:-1,q=S[e],c=[0,(q[0][1]+q[NP+1][1])/2,q[0][2]],C=p=>[p[0]/hw(L),p[1]-lamp[e?0:1],2*d];for(let j=0;j<M_;j++)quad([c,q[j],q[(j+1)%M_],c],[0,1,2,3].map(()=>[0,0,d]),[c,q[j],q[(j+1)%M_],c].map(C),13,[0,0,d]);}}
 // the arches: a dark lip round each wheel
 for(const z of zw)for(const s of[-1,1]){const n=12,r0=R+.055,r1=R+(o.clad?.125:.085);for(let i=0;i<n;i++){const a=-.12+(PI+.24)*i/n,b=-.12+(PI+.24)*(i+1)/n,x=t=>s*(hw(z+cos(t)*r1)+.006),P=(t,r)=>[x(t),R+sin(t)*r,z+cos(t)*r];panel(g,[P(a,r0),P(b,r0),P(b,r1),P(a,r1)],[s,0,0],[.018,.018,.021],4);}}
 // the house of glass
 const zc=[],z0=o.roof[0][0],z1=o.roof[o.roof.length-1][0];for(let i=0;i<=26;i++)zc.push(mix(z0,z1,i/26));for(const k of[...o.pillars.flat(),...o.top])zc.push(k);zc.sort((a,b)=>a-b);const Zc=zc.filter((z,i)=>!i||z-zc[i-1]>.012);
 const C=Zc.map(z=>{const t=at(o.roof,z),b=belt(z)-.012,h=hw(z)*.905,H=max(t-b,.01),u=clamp(H/.5,0,1),tw=mix(h*.93,h-(o.tumble??.21),u),yr=max(b+.008,t-.075*u);
  const side=s=>[[s*h,b,z],[s*mix(h*.96,(h+tw)/2+.022,u),b+(yr-b)*.52,z],[s*(tw+.012),yr,z],[s*tw*.955,max(b+.012,t-.030*u),z],[s*tw*.80,max(b+.014,t-.004),z],[s*tw*.42,t+.018*u,z]];
  return[...side(1),[0,t+.024*u,z],...side(-1).reverse()];}),MC=C[0].length;
 {const N=C.map(q=>q.map(()=>[0,0,0])),F=[];for(let i=0;i<C.length-1;i++)for(let j=0;j<MC-1;j++){const a=C[i][j],b=C[i][j+1],c=C[i+1][j+1],d=C[i+1][j];let nr=V.cross(V.sub(c,a),V.sub(d,b));const l=Math.hypot(...nr);if(l<1e-9)continue;const mid=V.mul(V.add(V.add(a,b),V.add(c,d)),.25);if(V.dot(nr,V.sub(mid,[0,.8,mix(mid[2],0,.25)]))<0)nr=V.mul(nr,-1);for(const[p,q]of[[i,j],[i,j+1],[i+1,j+1],[i+1,j]])N[p][q]=V.add(N[p][q],V.mul(nr,1/l));F.push([i,j,nr]);}
  for(const[i,j,nr]of F){const zm=(Zc[i]+Zc[i+1])/2,js=j<MC/2-.5?j:MC-2-j,s=j<MC/2-.5?1:-1,ids=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]],P=ids.map(([a,b])=>C[a][b]),roofed=zm>o.top[0]&&zm<o.top[1],pil=o.pillars.some(([a,b])=>zm>a&&zm<b)||o.blind&&zm<o.blind;
   let m=13,col=P.map(()=>[.9,.9,1]);if(js<=1){if(!pil){m=14;col=P.map(p=>[p[2],p[1]-belt(p[2]),s]);}else if(!(o.blind&&zm<o.blind)){m=4;col=P.map(()=>black);}}
   else if(js>=4&&!roofed&&!(o.blind&&zm<0)){m=14;col=P.map(p=>[p[0],zm>0?1:-1,3]);}else if(js>=4&&o.pan&&zm>o.pan[0]&&zm<o.pan[1]){m=14;col=P.map(p=>[p[0],0,3]);}
   const q=P.map((p,k)=>vert(g,p,V.norm(N[ids[k][0]][ids[k][1]]),col[k],m)),f=V.dot(V.cross(V.sub(P[1],P[0]),V.sub(P[2],P[0])),nr)<0;f?g.I.push(q[0],q[2],q[1],q[0],q[3],q[2]):g.I.push(q[0],q[1],q[2],q[0],q[2],q[3]);}}
 // a bright strip under the side windows, handles, mirrors, wipers, a fin on the roof, exhausts, wheels
 for(const s of[-1,1]){if(!o.blind)for(let i=0;i<Zc.length-1;i++){const a=Zc[i],b=Zc[i+1],p=z=>[s*(hw(z)*.905+.012),belt(z)+.004,z],q=z=>[s*(hw(z)*.905+.008),belt(z)+.024,z];panel(g,[p(a),p(b),q(b),q(a)],[s,.4,0],chrome,4);}
  const zm=z1-.30,x=s*(hw(zm)*.93+.12),y=belt(zm)+.10;box(g,x,y,zm,.17,.115,.085,[.9,.9,1],13);box(g,x-s*.115,y-.045,zm+.01,.10,.03,.045,black);panel(g,[[x-.075,y-.045,zm-.044],[x+.075,y-.045,zm-.044],[x+.075,y+.045,zm-.044],[x-.075,y+.045,zm-.044]],[0,0,-1],glass,4);panel(g,[[x-.06,y-.012,zm+.044],[x+.07,y-.012,zm+.044],[x+.07,y+.002,zm+.044],[x-.06,y+.002,zm+.044]],[0,0,1],[.30,.13,.03],0);
  for(const zh of o.handles)box(g,s*(hw(zh)*.99+.012),belt(zh)-.135,zh,.028,.024,.19,o.clad?black:chrome,4);
  if(o.rails)box(g,s*(W*.905-(o.tumble??.21)-.045),at(o.roof,(o.top[0]+o.top[1])/2)+.045,(o.top[0]+o.top[1])/2,.035,.03,(o.top[1]-o.top[0])*.86,chrome,4);
  for(const z of zw)wheel(g,s*(hw(z)-.125),R,z,R,.225,s,18);
  box(g,s*W*.52,o.clear+.045,-L+.03,.13,.05,.08,chrome,4);
  const zp=z1-.10,yp=at(o.roof,zp)+.03;panel(g,[[s*.08-.30,yp,zp],[s*.08-.30,yp+.016,zp-.03],[s*.08+.24,yp+.088,zp-.17],[s*.08+.24,yp+.072,zp-.14]],[0,1,1],black,0);}
 if(!o.blind)box(g,0,at(o.roof,o.top[0]+.16)+.05,o.top[0]+.16,.035,.055,.13,[.9,.9,1],13);
 o.extra&&o.extra(g);return g;};
const box=(g,x,y,z,w,h,d,col,m=0)=>{const P=(i,j,k)=>[x+i*w/2,y+j*h/2,z+k*d/2],q=(a,b,c,e,n)=>panel(g,[P(...a),P(...b),P(...c),P(...e)],n,col,m);
 q([-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1],[0,0,1]);q([1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1],[0,0,-1]);q([1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1],[1,0,0]);q([-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1],[-1,0,0]);q([-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1],[0,1,0]);q([-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1],[0,-1,0]);};
// a city bus: one smooth body whose windows, doors, lamps and livery the shader draws (part 16, busCol below) from where one is on it.
// vC = (along, height, 0 at the kerb side / .4 on the other), (across, height, 1 nose / 2 tail), (across, along, 3 roof)
const bus=()=>{const g=G(),L=5.5,W=1.265,R=.485,zw=[3.45,-3.35],rc=.34,Z=[];
 for(const e of[0,.02,.06,.12,.20,.28,.36])Z.push(-L+e,L-e);for(let i=1;i<12;i++)Z.push(-L+2*L*i/12);for(const z of zw)for(const d of[-1,-.93,-.78,-.5,-.2,.2,.5,.78,.93,1])Z.push(z+d*(R+.075));Z.sort((a,b)=>a-b);
 const hw=z=>{const e=max(0,abs(z)-(L-rc))/rc;return W-rc*(1-Math.sqrt(max(0,1-e*e)))*.9;},arch=z=>{let y=.30;for(const c of zw){const d=abs(z-c),r=R+.075;if(d<r)y=max(y,R+Math.sqrt(r*r-d*d));}return y;},
  PR=[[.985,.0],[1,.10],[1,.35],[1,.62],[.995,.80],[.982,.90],[.945,.955],[.86,.985],[.5,1.0]],S=Z.map(z=>{const h=hw(z),b=arch(z),e=max(0,abs(z)-(L-.20))/.20,T=3.06-.09*e*e,side=s=>PR.map(([x,f],k)=>[s*h*x,max(b+k*.004,.30+(T-.30)*f),z]);return[...side(1),[0,T+.02,z],...side(-1).reverse()];}),n=S[0].length;
 const N=S.map(q=>q.map(()=>[0,0,0])),F=[];for(let i=0;i<S.length-1;i++)for(let j=0;j<n-1;j++){const a=S[i][j],b=S[i][j+1],c=S[i+1][j+1],d=S[i+1][j];let nr=V.cross(V.sub(c,a),V.sub(d,b));const l=Math.hypot(...nr);if(l<1e-9)continue;const mid=V.mul(V.add(V.add(a,b),V.add(c,d)),.25);if(V.dot(nr,V.sub(mid,[0,1.6,mid[2]*.94]))<0)nr=V.mul(nr,-1);for(const[p,q]of[[i,j],[i,j+1],[i+1,j+1],[i+1,j]])N[p][q]=V.add(N[p][q],V.mul(nr,1/l));F.push([i,j,nr]);}
 for(const[i,j,nr]of F){const js=j<n/2-.5?j:n-2-j,sd=j<n/2-.5?.4:0,ids=[[i,j],[i,j+1],[i+1,j+1],[i+1,j]],P=ids.map(([a,b])=>S[a][b]),zm=(Z[i]+Z[i+1])/2,face=abs(zm)>L-.13,q=P.map((p,k)=>vert(g,p,V.norm(N[ids[k][0]][ids[k][1]]),js>=6?[p[0],p[2],3]:face?[p[0],p[1],zm>0?1:2]:[p[2],p[1],sd],16)),f=V.dot(V.cross(V.sub(P[1],P[0]),V.sub(P[2],P[0])),nr)<0;f?g.I.push(q[0],q[2],q[1],q[0],q[3],q[2]):g.I.push(q[0],q[1],q[2],q[0],q[2],q[3]);}
 for(const e of[0,S.length-1]){const d=e?1:-1,q=S[e];for(let j=0;j<n/2-1;j++)panel(g,[q[j],q[j+1],q[n-2-j],q[n-1-j]],[0,0,d],null,16,[q[j],q[j+1],q[n-2-j],q[n-1-j]].map(p=>[p[0],p[1],d>0?1:2]));}
 box(g,0,.30,0,2.3,.03,10.6,black);
 for(const z of zw)for(const s of[-1,1]){wheel(g,s*1.11,R,z,R,.29,s,20);const m=14,r0=R+.055,r1=R+.105;for(let i=0;i<m;i++){const a=-.1+(PI+.2)*i/m,b=-.1+(PI+.2)*(i+1)/m,P=(t,r)=>[s*(W+.006),R+sin(t)*r,z+cos(t)*r];panel(g,[P(a,r0),P(b,r0),P(b,r1),P(a,r1)],[s,0,0],[.018,.018,.021],4);}}
 // on the roof: the cooling plant with its fans, two hatches, rails along the edges; big mirrors like ears; wipers
 box(g,0,3.17,-2.2,1.72,.20,2.5,[.33,.34,.35],4);box(g,0,3.17,-2.2,1.76,.05,2.54,[.10,.10,.11]);for(const z of[-2.85,-2.2,-1.55])for(const x of[-.42,.42]){const m=10;for(let i=0;i<m;i++){const a=i/m*2*PI,b=(i+1)/m*2*PI;panel(g,[[x,3.274,z],[x+cos(a)*.24,3.274,z+sin(a)*.24],[x+cos(b)*.24,3.274,z+sin(b)*.24]],[0,1,0],i&1?[.05,.05,.055]:[.09,.09,.10],0);}}
 for(const z of[1.1,3.4]){box(g,0,3.11,z,.86,.07,.72,[.40,.41,.42],4);box(g,0,3.15,z,.74,.02,.60,[.08,.09,.10],4);}for(const s of[-1,1]){box(g,s*.98,3.075,-.1,.05,.05,8.6,[.30,.31,.33],4);
  box(g,s*1.22,2.72,L+.12,.05,.05,.34,black,4);box(g,s*1.30,2.42,L+.26,.20,.46,.10,black,4);panel(g,[[s*1.30-.08,2.22,L+.205],[s*1.30+.08,2.22,L+.205],[s*1.30+.08,2.62,L+.205],[s*1.30-.08,2.62,L+.205]],[0,0,-1],glass,4);
  panel(g,[[s*.10,1.14,L+.035],[s*.13,1.14,L+.035],[s*.82,1.72,L+.03],[s*.79,1.74,L+.03]],[0,0,1],black,0);}
 return g;};
// a scooter: lacquered body and leg shield, a quilted seat, fork, chrome, a small rack with a case
const scooter=()=>{const g=G(),lac=[.9,.9,1],leather=[.10,.048,.022],
  tube=(P,r,col,m=0,n=7)=>{for(let k=0;k<P.length-1;k++){const a=P[k],b=P[k+1],d=V.norm(V.sub(b,a)),x=V.norm(V.cross(abs(d[1])<.95?[0,1,0]:[1,0,0],d)),y=V.cross(d,x),r0=Array.isArray(r)?r[k]:r,r1=Array.isArray(r)?r[k+1]:r,o=g.v.length/10;for(let i=0;i<=n;i++){const t=i/n*2*PI,q=V.add(V.mul(x,cos(t)),V.mul(y,sin(t)));vert(g,V.add(a,V.mul(q,r0)),q,col,m);vert(g,V.add(b,V.mul(q,r1)),q,col,m);}for(let i=0;i<n;i++){const q=o+i*2;g.I.push(q,q+1,q+3,q,q+3,q+2);}}},
  // rings: [z, half width, foot, top, roundness]
  body=(T,col,m,n=14)=>skin(g,T.map(([z,w,lo,hi,e=2.4])=>{const o=[];for(let i=0;i<n;i++){const a=i/n*2*PI-PI/2,c=cos(a),s=sin(a);o.push([w*Math.sign(c)*Math.pow(abs(c),2/e),(lo+hi)/2+(hi-lo)/2*Math.sign(s)*Math.pow(abs(s),2/e),z]);}return o;}),.62,()=>[col,m]);
 body([[-.80,.04,.58,.66],[-.77,.10,.50,.72],[-.70,.155,.42,.775],[-.60,.19,.35,.80],[-.46,.205,.31,.815],[-.30,.195,.30,.81],[-.15,.17,.30,.79],[-.03,.13,.30,.74],[.02,.09,.30,.60]],lac,13);
 body([[-.60,.09,.80,.845],[-.54,.13,.79,.885],[-.40,.145,.785,.90],[-.25,.145,.785,.885],[-.10,.135,.78,.89],[.02,.10,.77,.875],[.06,.05,.79,.85]],leather,4,12);
 for(const z of[-.45,-.32,-.18,-.05])box(g,0,.893,z,.23,.006,.008,[.05,.024,.012]);
 // floor with ribs, leg shield turning up into the neck, front mudguard
 box(g,0,.275,.17,.36,.05,.42,lac,13);for(let i=0;i<5;i++)box(g,-.12+i*.06,.303,.17,.022,.008,.36,rubber);
 {const P=(u,v)=>{const z=.36+.10*v+.05*v*v,w=(.215-.03*v-.10*Math.pow(max(0,v-.72)/.28,2))*u;return[w,.25+.78*v,z-.10*u*u*(1-v*.3)];},m=6,q=8;for(const f of[0,.035]){const o=g.v.length/10;for(let j=0;j<=q;j++)for(let i=0;i<=m;i++){const u=-1+2*i/m,p=P(u,j/q);vert(g,[p[0],p[1],p[2]+f],V.norm([u*.55,.10,f?1:-1]),lac,13);}for(let j=0;j<q;j++)for(let i=0;i<m;i++){const a=o+j*(m+1)+i;f?g.I.push(a,a+1,a+m+2,a,a+m+2,a+m+1):g.I.push(a,a+m+2,a+1,a,a+m+1,a+m+2);}}
  for(const u of[-1,1])tube([0,.2,.4,.6,.8,1].map(v=>{const p=P(u,v);return[p[0],p[1],p[2]+.018];}),.013,chrome,4,6);}
 body([[.40,.045,.42,.50],[.48,.075,.46,.545],[.60,.085,.485,.565],[.74,.08,.46,.55],[.86,.055,.36,.47],[.91,.02,.31,.38]],lac,13,10);
 tube([[0,.24,.66],[0,.60,.565],[0,1.10,.47]],.026,chrome,4);for(const s of[-1,1])tube([[s*.075,.24,.66],[s*.06,.50,.60]],.017,steelc,4,6);
 // the head: bars, grips, levers, lamp in a chrome ring, dial, round mirrors
 body([[.36,.07,1.08,1.20],[.44,.10,1.06,1.23],[.52,.10,1.07,1.23],[.575,.075,1.085,1.215]],lac,13,12);tube([[-.33,1.215,.37],[-.17,1.20,.44],[.17,1.20,.44],[.33,1.215,.37]],.014,chrome,4);
 for(const s of[-1,1]){tube([[s*.22,1.205,.415],[s*.345,1.217,.363]],.021,rubber,0,8);tube([[s*.19,1.205,.45],[s*.33,1.205,.415]],.006,chrome,4,4);tube([[s*.20,1.21,.43],[s*.26,1.34,.42],[s*.285,1.40,.41]],.006,chrome,4,5);const m=10;for(let i=0;i<m;i++){const a=i/m*2*PI,b=(i+1)/m*2*PI,q=(t,r,z)=>[s*.30+cos(t)*r,1.43+sin(t)*r,z];panel(g,[q(a,0,.392),q(a,.052,.395),q(b,.052,.395)],[0,0,-1],glass,4);panel(g,[q(a,.0,.425),q(a,.056,.405),q(b,.056,.405)],[0,0,1],chrome,4);}
  box(g,s*.155,1.13,.545,.035,.028,.03,[1.6,.62,.09],2);box(g,s*.12,.66,-.775,.035,.03,.02,[1.6,.62,.09],2);}
 {const m=14;for(let i=0;i<m;i++){const a=i/m*2*PI,b=(i+1)/m*2*PI,q=(t,r,z)=>[cos(t)*r,1.15+sin(t)*r,z];panel(g,[q(a,0,.602),q(a,.052,.596),q(b,.052,.596)],[0,0,1],[9,8.2,6.4],2);panel(g,[q(a,.052,.60),q(b,.052,.60),q(b,.066,.585),q(a,.066,.585)],[0,0,1],chrome,4);}}
 box(g,0,.665,-.80,.12,.05,.03,[4.6,.16,.07],2);box(g,0,.52,-.80,.17,.12,.012,[.5,.5,.5]);
 // rack and case behind, exhaust, stand
 for(const s of[-1,1])tube([[s*.09,.80,-.55],[s*.10,.90,-.66],[s*.10,.91,-.98]],.010,chrome,4,5);tube([[-.10,.91,-.98],[.10,.91,-.98]],.010,chrome,4,5);
 body([[-1.02,.10,.93,1.10,4],[-1.0,.16,.92,1.17,4],[-.85,.185,.92,1.20,4],[-.70,.165,.92,1.17,4],[-.68,.10,.93,1.11,4]],lac,13,12);box(g,0,1.055,-.85,.375,.014,.345,black);
 tube([[-.12,.27,-.18],[-.17,.22,-.40],[-.175,.25,-.80]],[.022,.045,.050],chrome,4,9);tube([[.10,.30,.0],[.20,.02,-.10]],.012,black,0,5);
 for(const[z,r]of[[-.55,.235],[.66,.235]])for(const s of[-1,1])wheel(g,0,r,z,r,.105,s,18);
 return g;};
function models(){
 const M_={};
 const taxi=g=>{box(g,0,1.60,-.42,.62,.035,.28,black);box(g,0,1.675,-.42,.54,.13,.20,[4.6,3.3,.9],2);};
 const saloon={len:4.62,w:1.84,rw:.335,zf:1.42,zr:-1.38,clear:.20,belt:[[-2.31,.86],[-2.15,.97],[-1.75,1.00],[-.9,.985],[.3,.945],[1.0,.925],[1.7,.885],[2.12,.82],[2.31,.77]],
  roof:[[-1.86,1.01],[-1.55,1.14],[-1.05,1.34],[-.62,1.435],[-.15,1.465],[.25,1.435],[.55,1.33],[.98,1.08],[1.16,.95]],top:[-.95,.33],pillars:[[-1.90,-1.12],[-.30,-.20]],seams:[-1.13,-.25,.72],handles:[-.98,-.08],hood:[1.10,2.02],boot:[-2.22,-1.80]};
 M_.sedan=car({...saloon,pan:[-.55,.12]});
 M_.taxi=car({...saloon,extra:taxi});
 M_.hatch=car({len:4.08,w:1.78,rw:.325,zf:1.28,zr:-1.26,clear:.19,belt:[[-2.04,.80],[-1.92,.98],[-1.4,1.02],[.2,.965],[.92,.935],[1.55,.885],[1.88,.82],[2.04,.77]],
  roof:[[-1.95,.99],[-1.78,1.20],[-1.52,1.42],[-1.05,1.485],[-.2,1.50],[.22,1.455],[.50,1.35],[.92,1.09],[1.10,.95]],top:[-1.50,.30],pillars:[[-1.98,-1.30],[-.28,-.18]],seams:[-1.12,-.23,.68],handles:[-.98,-.08],hood:[1.04,1.82],boot:[-2.0,-1.98]});
 M_.suv=car({len:4.60,w:1.92,rw:.375,zf:1.42,zr:-1.38,clear:.27,clad:1,rails:1,tumble:.17,belt:[[-2.30,.95],[-2.18,1.09],[-1.5,1.12],[.2,1.075],[1.0,1.05],[1.72,1.02],[2.12,.97],[2.30,.92]],
  roof:[[-2.20,1.10],[-2.06,1.34],[-1.82,1.60],[-1.3,1.675],[-.3,1.70],[.22,1.655],[.52,1.54],[.96,1.24],[1.16,1.08]],top:[-1.82,.32],pillars:[[-2.22,-1.62],[-1.16,-1.07],[-.28,-.18]],pan:[-1.0,.10],seams:[-1.12,-.23,.72],handles:[-.98,-.08],hood:[1.10,2.02],boot:[-2.27,-2.25]});
 M_.estate=car({len:4.66,w:1.84,rw:.34,zf:1.44,zr:-1.38,clear:.19,rails:1,belt:[[-2.33,.84],[-2.2,.98],[-1.5,1.01],[.3,.95],[1.0,.925],[1.7,.885],[2.14,.82],[2.33,.77]],
  roof:[[-2.20,1.00],[-2.02,1.20],[-1.78,1.405],[-1.2,1.46],[-.2,1.475],[.24,1.44],[.55,1.33],[.98,1.08],[1.16,.95]],top:[-1.76,.32],pillars:[[-2.22,-1.66],[-1.18,-1.09],[-.28,-.18]],seams:[-1.13,-.23,.72],handles:[-.98,-.08],hood:[1.10,2.02],boot:[-2.30,-2.28]});
 M_.van=car({len:4.66,w:1.92,rw:.33,zf:1.50,zr:-1.42,clear:.22,clad:1,tumble:.10,blind:-.12,belt:[[-2.33,1.0],[-2.24,1.10],[.4,1.08],[1.15,1.04],[1.75,.985],[2.14,.93],[2.33,.88]],
  roof:[[-2.30,1.12],[-2.26,1.80],[-2.05,1.90],[-1.2,1.93],[.2,1.92],[.55,1.86],[.86,1.66],[1.32,1.24],[1.52,1.07]],top:[-2.31,.60],pillars:[[-.13,-.04]],seams:[-1.30,-.08,.86],handles:[-.22,.10],hood:[1.42,2.06],boot:[-2.30,-2.28]});
 M_.sport=car({len:4.44,w:1.92,rw:.345,zf:1.36,zr:-1.30,clear:.13,tumble:.25,belt:[[-2.22,.76],[-2.06,.88],[-1.45,.94],[-.6,.87],[.4,.80],[1.0,.80],[1.5,.775],[1.95,.68],[2.22,.62]],
  roof:[[-1.86,.92],[-1.3,1.09],[-.75,1.215],[-.3,1.25],[.05,1.215],[.36,1.11],[.86,.85],[.98,.81]],top:[-.72,.02],pillars:[[-1.9,-1.02],[-.50,-.42]],seams:[-.46,.66],handles:[-.34,-.32],hood:[.98,1.96],boot:[-2.10,-1.62]});
 M_.bus=bus();M_.scooter=scooter();return M_;}
// what the shader makes of parts 13 and 14 (39b_city_street.js, FS_T calls it).
// 13: vC=(metres to the next shut line, metres under the window line, 0) on the sides, (metres to the end of bonnet or boot, metres to its long edge, 1) on top,
//     (across, -1..1, metres over the middle of the lamps, 2 nose / -2 tail). 14: vC=(along, height over the window line, side) or (across, 1 windscreen / 0 roof / -1 rear, 3)
const GLSL=`
vec3 carCol(float s){float h=fract(s*17.313),g=fract(s*91.7);return h<.17?vec3(.50,.50,.485):h<.30?vec3(.27,.28,.30):h<.44?vec3(.115,.12,.13):h<.58?vec3(.014,.014,.017):h<.68?vec3(.018,.045,.135):h<.76?vec3(.33,.018,.022):h<.82?vec3(.115,.21,.30):h<.87?vec3(.020,.085,.060):h<.92?vec3(.42,.36,.27):h<.96?vec3(.20,.035,.03):mix(vec3(.50,.20,.03),vec3(.50,.37,.05),g);}
float cseam(float d,float w,float px){return clamp(.5+(w-d)/px,0.,1.)*min(1.,2.*w/px+.0);}
float cbox(vec2 p,vec2 h,vec2 px){vec2 a=clamp(.5+(h-abs(p))/px,0.,1.);return a.x*a.y*min(1.,2.*h.x/px.x)*min(1.,2.*h.y/px.y);}
vec3 carEnv(vec3 r,vec3 warm,float s){vec3 e=skyR(vec3(r.x,max(r.y,.02),r.z));float az=atan(r.z,r.x),b=smoothstep(.42,.80,n2(vec2(az*7.,r.y*5.+s*31.))),hor=exp(-pow((r.y-.12)/.15,2.));
 e+=warm*.9*exp(-pow((r.y-.50)/.035,2.))*smoothstep(.55,.75,n2(vec2(az*4.+3.,s*17.)));e=mix(e,vec3(.040,.033,.036),smoothstep(.04,-.14,r.y));return e+warm*hor*(.10+1.0*b)+vec3(.55,.62,.9)*exp(-pow((r.y-.62)/.09,2.))*.10;}
vec3 carPaint(vec3 u,vec3 q,float s,vec3 n,vec3 v,vec3 li,vec3 warm){float px=max(length(fwidth(q))*.62,1e-4),f0=.075;vec3 al=carCol(s),em=vec3(0.);float gls=1.,k=abs(u.z);
 // flakes in the lacquer near by; drops of the last rain on what lies flat
 float nr=1.-smoothstep(.004,.02,px);if(nr>0.){vec2 d=q.xz*26.;vec2 c=floor(d);float h=h12(ivec2(c)+300);vec2 o=fract(d)-.5-(vec2(fract(h*17.),fract(h*53.))-.5)*.5;float r=length(o)/(.10+.16*h);n=normalize(n+vec3(o.x,0.,o.y)*1.6*(1.-smoothstep(.7,1.,r))*step(.45,h)*nr*smoothstep(.5,.9,n.y));}
 if(k<1.5){float ln=cseam(abs(u.x),.0045,px);if(k>.5)ln=max(ln*step(u.y,.0),cseam(abs(u.y),.0045,px)*step(u.y,.5));else ln*=smoothstep(-.70,-.66,u.y);al*=1.-.92*ln;gls=1.-.9*ln;if(k<.5)al*=mix(.62,1.,smoothstep(-.72,-.38,u.y));}
 else{float x=u.x,a=abs(x),y=u.y;vec2 pw=max(vec2(fwidth(x),fwidth(y)),1e-4);
  if(u.z>0.){float yy=y-.035*smoothstep(.45,1.,a),lens=cbox(vec2(a-.80,yy),vec2(.235,.058),pw),gr=cbox(vec2(x,y+.155),vec2(.50-.25*(y+.155),.085),pw),lo=cbox(vec2(x,y+.36),vec2(.62,.05),pw),bars=mix(smoothstep(.25,.35,abs(fract((y+.155)*24.)-.5)),.45,smoothstep(.012,.03,pw.y));
   al=mix(al,mix(vec3(.010),vec3(.17,.175,.19),bars),gr);al=mix(al,vec3(.010),max(lens,lo));f0=mix(f0,.09,lens);
   float drl=cbox(vec2(a-.80,yy-.040),vec2(.215,.0085),pw),p1=clamp(.5+(.034-length(vec2((a-.73)*.92,yy+.010)))/pw.y,0.,1.),p2=clamp(.5+(.034-length(vec2((a-.87)*.92,yy+.010)))/pw.y,0.,1.);
   em+=vec3(9.,8.6,7.8)*drl*.9+vec3(13.,11.6,9.2)*(p1+p2)*min(1.,.068/pw.y)+vec3(.30,.27,.22)*lens;
   float pl=cbox(vec2(x,y+.275),vec2(.27,.052),pw);al=mix(al,vec3(.50),pl);}
  else{float cl=cbox(vec2(a-.80,y),vec2(.21,.060),pw),ba=cbox(vec2(x,y+.004),vec2(.80,.012),pw),df=cbox(vec2(x,y+.60),vec2(.72,.09),pw),pl=cbox(vec2(x,y+.24),vec2(.27,.055),pw),ln=cbox(vec2(a-.80,y),vec2(.185,.030),pw),bk=cbox(vec2(a-.80,y+.045),vec2(.05,.010),pw);
   al=mix(al,vec3(.10,.004,.004),max(cl,ba));al=mix(al,vec3(.012),df);al=mix(al,vec3(.50),pl);em+=vec3(5.2,.17,.08)*max(ln,ba*.55)+vec3(.55,.018,.010)*cl+vec3(1.0,.82,.6)*.16*pl+vec3(.9)*bk*.5;
   float seam=cseam(abs(y+.40),.0045,pw.y);al*=1.-.8*seam;}}
 vec3 r=reflect(-v,n);float nv=max(dot(n,v),0.),F=f0+(1.-f0)*pow(1.-nv,5.);float metal=step(.17,fract(s*17.313))*step(fract(s*17.313),.44);return al*li*(.88-.30*F-.22*metal)+carEnv(r,warm,s)*(F*gls+.02+.9*metal*al)+em;}
vec3 carGlass(vec3 u,vec3 q,float s,vec3 n,vec3 v,vec3 li,vec3 warm){float px=max(length(fwidth(q)),1e-3);vec3 d=-v,tg=normalize(vec3(n.z,0.,-n.x)+1e-5);float t=1./max(-dot(d,n),.22),near=1.-smoothstep(.05,.16,px);
 vec3 tr=fract(s*7.7)<.5?vec3(.055,.050,.048):fract(s*7.7)<.8?vec3(.20,.13,.075):vec3(.24,.22,.19),in_=vec3(.012,.013,.017);
 if(u.z<2.){float a=u.x-u.z*dot(d,tg)*t*.42,y=u.y+d.y*t*.42,w=px*1.3;     // head rests and backs of the two rows
  for(int i=0;i<2;i++){float c=i==0?-.12:-.95,b=smoothstep(.115+w,.115-w,abs(a-c+.10*y))*smoothstep(.10,.10-w*2.,y),h=smoothstep(1.+w*8.,1.-w*8.,length(vec2((a-c+.03)/.075,(y-.20)/.085)));in_=mix(in_,tr*(li*.95+.03),max(b,h)*near);}
  in_=mix(in_,tr*li*.16,(1.-near)*.35);}
 else{float a=u.x+dot(d,tg)*t*.55;if(u.y>.5){float up=clamp(.6-n.y*.2,0.,1.);for(int i=0;i<2;i++)in_=mix(in_,tr*(li*1.05+.03),smoothstep(.24+px,.24-px,abs(abs(a)-.37))*near*.85);}
  else if(u.y>-.5)in_=mix(in_,tr*li*.8,smoothstep(.26+px,.26-px,abs(abs(a)-.38))*near*.6);else{in_=mix(in_,tr*li*.8,smoothstep(.55+px,.55-px,abs(a))*near*.7);}}
 vec3 r=reflect(d,n);float nv=max(dot(n,v),0.),F=.05+.95*pow(1.-nv,5.);return in_*(1.-F)+carEnv(r,warm,s)*(F*1.35+.05);}
// the bus: livery, windows with the lit room behind them, doors, lamps, the sign over the windscreen (a picture, no words)
float bwin(float a,float w0,float w1,float w){return clamp(.5+(a-w0)/w,0.,1.)*clamp(.5+(w1-a)/w,0.,1.);}
vec3 busRoom(vec2 p,vec3 d,float s,float w){d.z=max(d.z,.12);float t1=.42/d.z,t2=2.2/d.z,tc=d.y>1e-3?(2.62-p.y)/d.y:1e3;vec2 q=p+d.xy*t2;vec3 li=vec3(1.,.86,.66)*1.05;
 vec3 c=mix(vec3(.40,.38,.35)*li*.55,vec3(.030,.034,.050)+vec3(.20,.13,.07)*bwin(fract(q.x/2.7),.2,.5,.2),bwin(q.y,1.10,2.40,w*2.+.01)*bwin(fract(q.x/1.35)*1.35,.05,1.30,w*2.+.01));
 if(tc<t2){float z=d.z*tc,x=p.x+d.x*tc;c=vec3(.52,.50,.46)*li*.7+vec3(2.4,2.1,1.55)*(bwin(z,.45,.62,w*2.+.02)+bwin(z,1.58,1.75,w*2.+.02));}
 vec3 cl=fract(s*5.7)<.5?vec3(.035,.085,.22):vec3(.24,.045,.05);for(int i=1;i>=0;i--){float t=(i==0?.42:1.55)/d.z;if(t>tc)continue;vec2 m=p+d.xy*t;float a=fract(m.x/.82)*.82,b=smoothstep(w+.02,-w,max(abs(a-.41)-.13+.10*(m.y-1.3),m.y-1.62));c=mix(c,cl*li*(i==0?.75:.5)*(.7+.5*smoothstep(1.1,1.6,m.y)),b);
  float po=clamp(.5+(.016-abs(fract(m.x/1.64)*1.64-.82))/w,0.,1.)*min(1.,.032/w);c=mix(c,vec3(.55,.40,.10)*li,po*step(m.y,2.6));}
 return c;}
vec3 busCol(vec3 u,vec3 q,float s,vec3 n,vec3 v,vec3 li,vec3 warm){int k=u.z<.7?0:int(u.z+.5);float px=max(length(fwidth(q))*.7,1e-3),h=fract(s*9.17);vec3 A=h<.3?vec3(.30,.025,.030):h<.55?vec3(.025,.085,.24):h<.8?vec3(.02,.15,.10):vec3(.42,.20,.02),B=vec3(.52,.50,.45),al,em=vec3(0.),d=-v,tg=normalize(vec3(n.z,0.,-n.x)+1e-5);
 float a=u.x,y=u.y,sg=u.z>.2?-1.:1.,F0=.07,glass_=0.;vec3 in_=vec3(0.);
 if(k==0){float wave=1.135;al=mix(A,B,smoothstep(-px,px,y-2.56));al=mix(al,B,bwin(y,wave-.035,wave,px)*min(1.,.035/px));al*=1.-.5*cseam(abs(fract(a/1.35)*1.35-.02),.004,px)*step(y,1.09);al*=1.-.35*cseam(abs(y-.62),.004,px);
  float door=u.z<.2?max(bwin(a,3.95+.18,5.22,px),bwin(a,-.75,.62,px))*bwin(y,.40,2.46,px):0.,mid=a>2.?4.67:-.065,wn=bwin(y,1.17,2.46,px)*bwin(a,-5.05,5.12,px),post=bwin(fract((a+5.05)/1.35)*1.35,.035,1.315,px);
  float fr=max(wn,door);al=mix(al,vec3(.012,.013,.015),fr);glass_=max(wn*post*(1.-door),door*(1.-cseam(abs(a-mid),.03,px))*bwin(y,.52,2.40,px)*bwin(abs(a-mid),.0,.60,px));in_=busRoom(vec2(a,y),vec3(sg*dot(d,tg),d.y,-dot(d,n)),s,px);
  // a thin line over the opening panes, small lamps along the side
  glass_*=1.-.8*cseam(abs(y-2.10),.008,px)*wn*(1.-door);em+=vec3(2.6,1.1,.16)*bwin(y,.80,.84,px)*bwin(abs(fract(a/2.7)*2.7-1.35),-1.,.05,px)*min(1.,.04/px)*.8;}
 else if(k==3){al=B*(.9+.2*n2(q.xz*1.3));al*=1.-.4*cseam(abs(fract(y/1.35)*1.35-.1),.006,px);}
 else{float x=abs(a);al=mix(A,B,smoothstep(-px,px,y-2.86));float sc=bwin(y,k==1?1.02:1.45,k==1?2.50:2.48,px)*(1.-smoothstep(1.13-px,1.13+px,x));al=mix(al,vec3(.012),bwin(y,k==1?.96:1.40,2.86,px)*(1.-smoothstep(1.17-px,1.17+px,x)));
  glass_=sc;vec2 m=vec2(a,y)+vec2((k==1?1.:-1.)*dot(d,tg),d.y)*.9/max(-dot(d,n),.2);in_=vec3(.035,.033,.034)+vec3(1.3,1.05,.75)*bwin(m.y,2.30,2.42,px*2.+.03)*.6;in_=mix(in_,vec3(.06,.045,.04)+li*.05,smoothstep(.05,-.05,length((m-vec2(k==1?-.45:.2,1.45))/vec2(.26,.38))-1.));in_=mix(in_,vec3(.025),step(m.y,1.22));
  if(k==1){float sn=bwin(y,2.56,2.80,px)*(1.-smoothstep(.80-px,.80+px,x));vec2 e=vec2(a,y-2.68);float ds=mix(smoothstep(.45,.25,length(fract(e/.022)-.5)),.45,smoothstep(.004,.012,px)),ic=max(clamp(.5+(.030-abs(length(e+vec2(.52,0.))-.055))/px,0.,1.),bwin(abs(e.y),-1.,.014,px)*bwin(e.x,-.34,.46,px));ic=max(ic,bwin(abs(e.y)+(e.x-.50),-1.,.05,px)*step(.42,e.x));em+=vec3(4.4,2.3,.45)*ic*ds*sn;
   float ln=bwin(y,.66,.86,px)*bwin(x,.66,1.02,px),b1=clamp(.5+(.075-length(vec2(x-.75,y-.76)))/px,0.,1.),b2=clamp(.5+(.075-length(vec2(x-.93,y-.76)))/px,0.,1.);al=mix(al,vec3(.02),ln);em+=vec3(11.,9.8,7.8)*(b1+b2)*min(1.,.15/px)+vec3(.35,.32,.27)*ln+vec3(6.,5.8,5.2)*bwin(y,.885,.90,px)*bwin(x,.62,1.04,px)*min(1.,.015/px);
   float gr=bwin(y,.42,.60,px)*bwin(x,-1.,.62,px);al=mix(al,mix(vec3(.012),vec3(.14),mix(step(.6,fract(y*28.)),.4,smoothstep(.01,.03,px))),gr);al=mix(al,vec3(.5),bwin(y,.46,.57,px)*bwin(x,-1.,.25,px));}
  else{float tl=bwin(x,.96,1.10,px)*bwin(y,.80,1.34,px);al=mix(al,vec3(.08,.004,.004),tl);em+=vec3(5.4,.18,.08)*tl*(.35+.65*step(1.08,y))+vec3(1.8,.7,.1)*tl*bwin(y,.94,1.02,px)*.6;float vt=bwin(y,.74,1.24,px)*bwin(x,-1.,.72,px);al=mix(al,al*mix(step(.45,fract(y*17.)),.55,smoothstep(.015,.04,px)),vt);al=mix(al,vec3(.5),bwin(y,.50,.61,px)*bwin(x,-1.,.26,px));em+=vec3(.5,.42,.3)*.2*bwin(y,.50,.61,px)*bwin(x,-1.,.26,px);}}
 vec3 r=reflect(d,n);float nv=max(dot(n,v),0.),F=F0+(1.-F0)*pow(1.-nv,5.);vec3 E=carEnv(r,warm,s);return mix(al*li*(.90-.3*F)+E*(F+.02),in_*(1.-F)+E*(F*1.2+.03),glass_)+em;}
`;
// the one saloon of the plan becomes five kinds of car, by the chance each car has already
const CAB=[0.17184, 0.17207, 0.1723, 0.17253, 0.40288, 0.40311, 0.40334, 0.57616, 0.57639, 0.57662, 0.57685, 0.74944, 0.74967, 0.7499, 0.75013, 0.98048, 0.98071, 0.98094, 0.98117];   // chances that give a yellow cab
const vary=L=>{for(const c of L)if(c.m==='taxi')c.c=CAB[c.c*CAB.length|0];else if(c.m==='sedan'){const h=(c.c*53.77)%1;c.m=h<.34?'sedan':h<.58?'hatch':h<.80?'suv':h<.92?'estate':'van';}};
const half={sedan:2.2,taxi:2.2,hatch:1.95,suv:2.2,estate:2.23,van:2.23,sport:2.12,bus:5.5,scooter:.7},cap={hatch:1200,suv:1200,estate:900,van:700};
return{models,GLSL,vary,half,cap};})();
