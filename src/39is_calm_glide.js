// ---------- from the gull to the glass tower and on: her way and the eye behind her as one calm curve (row of 39dz_short_city.js, w 4430-4700) ----------
// Before, five things worked on her size and place one over the other (the keys before the camera, the swing round her, the turn that keeps her seen from behind, the longer lens, the bank of the way), each with joints of its own:
// she shrank to half within twenty pictures, slid sideways past the tower at the corner and swung upright again. Here thirteen curves are laid down as a whole: where she is in the city, where the eye looks, and how large and where in the picture she is.
// Each curve is the smoothest one that comes near its keys: the sum of the squares of its third differences is the least possible. The first and last pictures are held where they were, so before and behind everything is as it was.
const GLIDE=(()=>{const A=4430,B=4700,D=180/PI,
 // [picture of the row, value]
 KEYS={
  // her middle in the city, metres: over the edge of the harbour, one long bend to the left round the corner tower, slowing down evenly, and out of it along the pane
  x:[[4440,72.2],[4456,81],[4470,82.5],[4500,61],[4516,36],[4530,5],[4548,-41],[4566,-78],[4582,-98],[4596,-106.2],[4610,-108.3],[4622,-108.45],[4634,-108.45],[4646,-108.3],[4658,-107.0],[4672,-101],[4686,-85.2]],
  y:[[4440,84.1],[4456,95],[4470,95.6],[4490,92.6],[4510,88.4],[4530,84.6],[4550,82.4],[4570,81.7],[4600,81.8],[4630,81.9],[4650,81.4],[4668,78.8],[4686,71.6]],
  z:[[4440,853],[4456,762],[4470,672.4],[4500,478],[4516,385],[4530,317],[4548,250],[4566,212],[4582,193],[4596,181.5],[4610,169.5],[4622,158.5],[4634,146.5],[4646,132.3],[4658,114.5],[4672,88.8],[4686,56.5]],
  // the look of the eye: heading, pitch, lean (degrees), lens (as a power)
  yaw:[[4440,9.6],[4456,9],[4470,5.5],[4484,-1.5],[4498,-10.5],[4512,-19.5],[4526,-26.5],[4540,-30.5],[4554,-31],[4568,-28],[4582,-23],[4596,-18],[4610,-14],[4624,-11.8],[4638,-8],[4652,-1],[4666,8],[4684,17.5]],
  pit:[[4440,3.6],[4456,-3.6],[4470,-5.8],[4490,-4.2],[4510,-2.6],[4540,-2.8],[4570,-3.2],[4600,-3.8],[4630,-4.8],[4650,-7],[4668,-10.8],[4686,-15.6]],
  rol:[[4440,2.2],[4456,1],[4470,-.6],[4490,-3],[4510,-3.6],[4530,-2],[4550,.6],[4570,2.4],[4590,2.4],[4610,1.4],[4630,1.2],[4650,2.8],[4668,4.8],[4686,5]],
  len:[[4440,1.30],[4470,1.42],[4500,1.515],[4530,1.51],[4570,1.495],[4600,1.505],[4630,1.52],[4660,1.485],[4686,1.45]].map(([w,v])=>[w,Math.log(v)]),
  // her place in the picture (halves of its width and height) and how large she is (lens / distance, as a power): close while she shoos the gull, then slowly smaller, all the way to the tower
  sx:[[4440,-.138],[4460,-.185],[4480,-.175],[4500,-.115],[4520,-.045],[4540,.005],[4560,.005],[4580,-.06],[4600,-.15],[4620,-.20],[4640,-.18],[4660,-.09],[4680,-.02]],
  sy:[[4440,-.075],[4460,-.02],[4480,.045],[4496,.068],[4512,.045],[4530,.0],[4550,-.03],[4580,-.045],[4620,-.045],[4660,-.052],[4680,-.06]],
  siz:[[4440,.585],[4456,.690],[4472,.815],[4486,.905],[4498,.930],[4512,.905],[4528,.840],[4546,.765],[4566,.700],[4590,.650],[4616,.620],[4644,.585],[4668,.535],[4686,.490]].map(([w,v])=>[w,Math.log(v)]),
  // her body before the eye, degrees: heading, nose up, lean
  ry:[[4440,3],[4456,5],[4470,6.5],[4486,4],[4504,-1],[4526,-5.5],[4548,-8],[4568,-7],[4588,-1],[4606,3],[4636,3],[4660,2],[4684,2]],
  rp:[[4440,8],[4460,5],[4490,4],[4520,4.6],[4560,4.4],[4600,3.6],[4640,4],[4670,6],[4688,8]],
  rr:[[4440,0],[4460,-.5],[4490,-1],[4526,-3.5],[4546,-3],[4568,.5],[4584,2.5],[4600,1.5],[4614,0],[4640,0],[4680,-1.5]]},
 names=Object.keys(KEYS),N=B-A+1,STIFF={x:1e-4,y:1e-5,z:1e-4,yaw:1e-5},
 // the smoothest row of numbers near its keys; own: the old values, kept at the three first and the three last pictures
 fit=(K,own,name)=>{const n=N,k0=STIFF[name]||4e-6,a=Array.from({length:n},()=>[0,0,0,0]),r=new Float64Array(n),c=[-1,3,-3,1],add=(i,j,v)=>{if(j<=i)a[i][i-j]+=v;};
  for(let i=0;i+3<n;i++)for(let p=0;p<4;p++)for(let q=0;q<=p;q++)add(i+p,i+q,c[p]*c[q]);for(const[w,v]of K){const i=w-A;a[i][0]+=k0;r[i]+=k0*v;}
  for(const i of[0,1,2,n-3,n-2,n-1]){a[i][0]+=1e6;r[i]+=1e6*own(A+i);}
  for(let i=0;i<n;i++)for(let k=min(3,i);k>=0;k--){let s=a[i][k];const j=i-k;for(let m=1;m<=3-k&&j-m>=0;m++)s-=a[i][k+m]*a[j][m];a[i][k]=k?s/a[j][0]:Math.sqrt(s);}
  for(let i=0;i<n;i++){let s=r[i];for(let k=1;k<=3&&i-k>=0;k++)s-=a[i][k]*r[i-k];r[i]=s/a[i][0];}for(let i=n-1;i>=0;i--){let s=r[i];for(let k=1;k<=3&&i+k<n;k++)s-=a[i+k][k]*r[i+k];r[i]=s/a[i][0];}
  return r;},
 // between the pictures: a curve through six of them, smooth in slope and bend
 read=(L,x)=>{const n=L.length,i=clamp(floor(x),0,n-2),u=x-i,g=k=>k<0?L[0]+(L[1]-L[0])*k:k>n-1?L[n-1]+(L[n-1]-L[n-2])*(k-n+1):L[k],a=g(i-2),b=g(i-1),c=g(i),d=g(i+1),e=g(i+2),f=g(i+3);
  const c1=(a-8*b+8*d-e)/12,d1=(b-8*c+8*e-f)/12,c2=(-a+16*b-30*c+16*d-e)/12,d2=(-b+16*c-30*d+16*e-f)/12,h=d-c;
  const p3=10*h-6*c1-4*d1-(3*c2-d2)/2,p4=-15*h+8*c1+7*d1+(3*c2-2*d2)/2,p5=6*h-3*c1-3*d1-(c2-d2)/2;return c+u*(c1+u*(c2/2+u*(p3+u*(p4+u*p5))));};
 const o={A,B,KEYS,names,fit,read,on:w=>w>A&&w<B,
  // how far the wall of the glass tower is the framed one of paneWall (39c_city_houses.js): it changes while it is far off, and after it has gone past
  pane:w=>sstep(4452,4500,w)*(1-sstep(4662,4680,w)),
  // 0 at both ends, 1 between them: what else has to go over from the old way to the new one
  win:w=>glide5(A,A+40,w)*(1-glide5(B-40,B,w))};
 //=====HOOK
 let T=null;const angles=m=>[Math.atan2(-m[8],m[10])*D,Math.asin(clamp(-m[9],-1,1))*D,-Math.atan2(m[1],m[5])*D],turned=(y,p,r)=>M.mul(M.ry(-rad(y)),M.mul(M.rx(rad(p)),M.rz(-rad(r)))),C=[0,.3,0];
 // view, mat: the eye and her place as they were (39e_city_life.js)
 o.build=(view,mat)=>{const keep=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;const own={};for(const w of[0,1,2,N-3,N-2,N-1].map(i=>A+i)){const c=view(w),m=mat(w),rel=M.mul(M.invRigid(c.w),m),q=M.pt(rel,C),p=M.pt(m,C),a=angles(c.w),b=angles(rel),F=c.F;
   own[w]={x:p[0],y:p[1],z:p[2],yaw:a[0],pit:a[1],rol:a[2],len:Math.log(F),sx:q[0]*F/-q[2]/ASP,sy:q[1]*F/-q[2],siz:Math.log(F/-q[2]),ry:b[0],rp:b[1],rr:b[2]};}
  [CAMX,CAMO,SWING]=keep;T={};for(const n of names)T[n]=fit(KEYS[n],w=>own[w][n],n);return T;};
 const at=w=>{const v={};for(const n of names)v[n]=read(T[n],w-A);const F=Math.exp(v.len),d=F/Math.exp(v.siz),R=turned(v.yaw,v.pit,v.rol),q=[v.sx*d/F*ASP,v.sy*d/F,-d],pos=V.sub([v.x,v.y,v.z],M.dir(R,q));return{v,F,R,q,pos};};
 o.view=w=>{const a=at(w);return mkCam(a.R,a.pos,a.F,.12,9000);};
 // her: the same place, and how the broom tips while she shoos the gull (39ea_shoo.js)
 o.her=w=>{const{v,R,q,pos}=at(w),b=turned(v.ry,v.rp,v.rr-.5*SHOO.roll(w-4494)*D),m=M.mul(R,b),p=V.sub(V.add(pos,M.dir(R,q)),M.dir(m,C));return[...m.slice(0,12),...p,1];};
 // how much of the bank of the way (27f_ride_feel.js) she takes: none while her hand runs along the pane
 o.free=w=>1-glide5(4536,4606,w)*(1-glide5(4650,4700,w));o.get=()=>T;
 return o;})();
