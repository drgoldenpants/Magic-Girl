// ---------- the rock north of the harbour mouth: a crag that climbs from a low west end to a castle, with an old town in terraces on the side of the harbour, woods in its back and cliffs towards the sea ----------
// CITY.rockH(x,z): height of its ground (below 0 in the water). Everything stands still; the light of its lamps is worked out once for every corner of the ground.
CITY.rockH=(()=>{
 const fbm=(x,z,f,s,n=4)=>{let a=.5,r=0;for(let i=0;i<n;i++){r+=a*(noise3(x*f+s,s*1.3+i,z*f)-.5);a*=.5;f*=2.13;}return r*2;};
 const RIDGE=[[240,5],[285,13],[330,27],[372,42],[414,31],[448,50],[482,79],[520,66],[560,46],[600,27],[640,10]];
 const ridge=x=>{let i=0;while(i<RIDGE.length-2&&RIDGE[i+1][0]<x)i++;const a=RIDGE[i],b=RIDGE[i+1];return mix(a[1],b[1],sstep(a[0],b[0],x));};
 const memo=new Map();
 // metres inside the shore: coves and headlands, a narrow west end; where the harbour wall comes in the shore stays
 const inside=(x,z)=>{const keep=exp(-((x-428)**2)/1500-((z-208)**2)/900);return-CITY.rock(x,z)+(34*fbm(x,z,.013,3.1)+15*fbm(x,z,.047,8.2,3)-3-22*sstep(330,250,x)-10*sstep(555,615,x))*(1-keep);};
 const calc=(x,z)=>{const q=inside(x,z);if(q<-9)return-6;if(q<0)return max(-6,q*1.1+1.2+3.5*fbm(x,z,.21,5.5,3)*sstep(-6,-1,q));
  const north=sstep(136,92,z+14*fbm(x,z,.02,6)),east=sstep(528,585,x),bare=max(north,east,sstep(300,268,x)),port=sstep(322,336,x)*sstep(448,436,x)*sstep(120,150,z);
  const t=clamp((q-port*8)/76),soft=.10*sstep(0,.05,t)+.90*Math.pow(t,.92),hard=.60*sstep(0,.20,t)+.40*Math.pow(t,.8);let h=ridge(x+22*fbm(x,z,.017,12.7))*mix(soft,hard,max(north*.9,east));
  // crags: ribs and gullies where the rock is bare, benches of the strata
  const rib=1-abs(2*noise3(x*.052+3,h*.012,z*.052)-1),fine=1-abs(2*noise3(x*.14+9,h*.03,z*.14)-1);h+=((rib*rib-.35)*13+(fine*fine-.35)*5)*sstep(0,.10,t)*mix(.10,1,bare)*(1-.5*sstep(.8,1,t));
  {const s=7.5+2*noise1(x*.02),u=(h+4*fbm(x,z,.02,2.2))/s,f=u-Math.floor(u);h+=(sstep(.25,.75,f)-f)*s*.60*max(bare,.12)*sstep(.02,.12,t);}
  h=max(h,min(q*1.1+1.2,4.5));   // the shore only: further in the line of the ridge decides
  if(port>0)h=mix(h,2.7,port*sstep(1.5,2.5,q)*sstep(11,8.5,q));
  const d=(a,b,x0,z0)=>Math.hypot((x-x0)/a,(z-z0)/b);
  h=mix(h,79,sstep(1.30,.92,d(33,24,484,112)));h=mix(h,44,sstep(1.6,1,d(15,12,372,124)));return h;};
 return(x,z)=>{const k=Math.round((x+64)*8)*16384+Math.round((z+64)*8);let v=memo.get(k);if(v===undefined)memo.set(k,v=calc(x,z));return v;};
})();
CITY.rockTown=({G,lamp,DECOR,LEDGE,WARM,WHITE})=>{const R=rng(7321),H=CITY.rockH,X0=228,X1=648,Z0=6,Z1=236,PI2=2*PI;
 // the town lies where the slope looks to the harbour
 const town=(x,z)=>sstep(268,292,x)*sstep(562,536,x)*sstep(96,112,z);
 const occ=new Uint8Array((X1-X0)*(Z1-Z0)),each=(x,z,w,d,rot,fn)=>{const c=cos(rot),s=sin(rot),n=Math.ceil(w/.9),m=Math.ceil(d/.9);for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=(i/n-.5)*w,b=(j/m-.5)*d,X=x+c*a+s*b,Z=z-s*a+c*b;if(fn((X-X0|0)+(X1-X0)*(Z-Z0|0),X,Z)===false)return false;}return true;};
 const free=(x,z,w,d,rot,lo=3)=>each(x,z,w,d,rot,(k,X,Z)=>X>X0&&X<X1-1&&Z>Z0&&Z<Z1-1&&!occ[k]&&H(X,Z)>lo),mark=(x,z,w,d,rot)=>each(x,z,w,d,rot,k=>{occ[k]=1;});
 const span=(x,z,w,d,rot)=>{let a=1e9,b=-1e9;each(x,z,w,d,rot,(k,X,Z)=>{const h=H(X,Z);a=min(a,h);b=max(b,h);});return[a,b];};
 const grad=(x,z)=>{const e=3,a=H(x+e,z)-H(x-e,z),b=H(x,z+e)-H(x,z-e),l=Math.hypot(a,b)||1;return[-a/l,-b/l,l/(2*e)];};   // downhill
 const L=[];   // light that falls on ground and walls: x,y,z,reach,strength
 // a body with walls (v counts from y0 upwards) and a roof: 0 gable, 1 flat with a parapet, 2 pyramid; k: 0..1 is its own number
 const body=(x,z,lo,y0,w,h,d,rot,mat,k,roof,rh,rm=42)=>{const m=mat+k*.44,r_=rm+k*.44,c=cos(rot),s=sin(rot),P=(a,y,b)=>[x+c*a+s*b,y,z-s*a+c*b],a=w/2,b=d/2,y1=y0+h,v0=lo-y0;
  for(const[p,q,l,o]of[[[-a,b],[a,b],w,0],[[a,b],[a,-b],d,40],[[a,-b],[-a,-b],w,80],[[-a,-b],[-a,b],d,120]])G.quad(P(p[0],lo,p[1]),P(q[0],lo,q[1]),P(q[0],y1,q[1]),P(p[0],y1,p[1]),m,[[o,v0],[o+l,v0],[o+l,h],[o,h]]);
  if(roof===0){const A=a+.3,B=b+.35,e=y1-.12,l=Math.hypot(B,rh);for(const t of[-1,1]){G.quad(P(-A*t,e,B*t),P(A*t,e,B*t),P(A*t,y1+rh,0),P(-A*t,y1+rh,0),r_,[[0,0],[2*A,0],[2*A,l],[0,l]]);G.tri(P(a*t,y1,b*t),P(a*t,y1,-b*t),P(a*t,y1+rh*(1-.35/B),0),m,[200,h],[200+d,h],[200+b,h+rh]);}}
  else if(roof===2){const A=a+.3,B=b+.3,T=P(0,y1+rh,0),l=Math.hypot(B,rh);for(const[p,q]of[[[-A,B],[A,B]],[[A,B],[A,-B]],[[A,-B],[-A,-B]],[[-A,-B],[-A,B]]])G.tri(P(p[0],y1,p[1]),P(q[0],y1,q[1]),T,r_,[0,0],[2*A,0],[A,l]);}
  else{G.quad(P(-a,y1-.7,b),P(a,y1-.7,b),P(a,y1-.7,-b),P(-a,y1-.7,-b),41,[[.35,1],[.35,1],[.35,1],[.35,1]]);}};
 // ---- the castle: a ring of walls grown from the rock, round towers of unlike height, a great square keep, a hall and a chapel with a slate spire
 {const C=[484,112],Y=79,ring=[];const n=11;for(let i=0;i<n;i++){const a=i/n*PI2+.2+(noise1(i*3.7)-.5)*.25,q=.88+.24*noise1(i*2.3+5);ring.push([C[0]+cos(a)*31*q,C[1]+sin(a)*21*q]);}
  const foot=(x,z)=>{let m=1e9;for(let k=0;k<8;k++)m=min(m,H(x+cos(k*PI/4)*5,z+sin(k*PI/4)*5));return min(m,Y)-3;};
  const round=(x,z,r,top,cap,k)=>{const lo=foot(x,z),N=16;for(let i=0;i<N;i++){const p=(t,rr,y)=>{const a=t/N*PI2;return[x+cos(a)*rr,y,z+sin(a)*rr];},u=r*PI2/N,q=(r0,r1,y0,y1,m)=>G.quad(p(i,r0,y0),p(i+1,r0,y0),p(i+1,r1,y1),p(i,r1,y1),m,[[i*u,y0-Y],[i*u+u,y0-Y],[i*u+u,y1-Y],[i*u,y1-Y]]);
    q(r*1.22,r,lo,Y+1,43+k*.44);q(r,r*.98,Y+1,top-2.2,43+k*.44);q(r*.98,r*1.13,top-2.2,top-1.4,43);q(r*1.13,r*1.13,top-1.4,top,43);if(cap)q(r*1.2,.05,top,top+r*2.1,44);else{G.tri(p(i,r*1.1,top-.9),p(i+1,r*1.1,top-.9),[x,top-.9,z],41,[.3,1],[.3,1],[.3,1]);if(i%2===0){const a=(i+.5)/N*PI2;G.box(x+cos(a)*r*1.06,top,z+sin(a)*r*1.06,.6,1.1,1.0,43,-a);}}}};
  for(let i=0;i<n;i++){const a=ring[i],b=ring[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]),rot=Math.atan2(-(b[1]-a[1]),b[0]-a[0]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,lo=min(foot(...a),foot(...b)),top=Y+8+2.5*noise1(i*4.1+2);
   body(x,z,lo,Y,l,top-Y,2.2,rot,43,.3,1,0);const m=Math.floor(l/2.3);for(let k=0;k<m;k++){const t=(k+.5)/m;G.box(mix(a[0],b[0],t),top,mix(a[1],b[1],t),1.15,1.15,.75,43,rot);}
   if(i%2===0)round(a[0],a[1],3.3+noise1(i*5.1)*1.5,Y+12+7*noise1(i*7.7+1),i%4===0,noise1(i*9.3));}
  body(493,107,Y-3,Y,14,31,13,.24,43,.7,1,0);for(let i=0;i<4;i++)for(let k=0;k<5;k++){const t=k/5-.4,c=cos(.24+i*PI/2),s=sin(.24+i*PI/2),a=t*14,b=6.6;G.box(493+c*a+s*b,Y+31,107-s*a+c*b,1.5,1.5,.8,43,.24+i*PI/2);}
  body(497.4,103,Y,Y+31,4.4,7,4.4,.24,43,.2,2,5,44);body(474,118,Y-3,Y,25,14,11,.12,43,.5,0,6.5,44);body(466,104,Y-3,Y,9,11,15,.12,43,.1,0,5.5,44);body(478,103,Y-3,Y,5.5,22,5.5,.12,43,.9,2,13,44);
  for(const p of[[476,126.5],[462,120],[490,117],[503,113],[472,98],[486,96]])L.push(p[0],Y+1.5,p[1],9,2.2);
  // lamps on the ground that throw their light up the walls and the crag below
  for(let i=0;i<n;i++){const a=ring[i],dx=a[0]-C[0],dz=a[1]-C[1],l=Math.hypot(dx,dz),x=a[0]+dx/l*13,z=a[1]+dz/l*13;L.push(x,H(x,z)+2.5,z,11,2.4);}
  mark(484,112,74,54,0);}
 // ---- the church on the second knoll: nave, a small dome, a slender bell tower
 {const Y=44;body(372,124,Y-8,Y,11,10,23,.10,45,.4,0,3.6);body(380.5,119,Y-8,Y,5.2,27,5.2,.10,45,.7,2,6.5);G.cyl(371.5,Y+10,118,3.6,3.5,4.6,14,45.2);G.dome(371.5,Y+14.6,118,3.9,4.4,42.2);G.cyl(371.5,Y+18.7,118,.6,.5,1.8,8,45.2);
  for(const[x,z]of[[372,139],[363,126],[388,121],[381,110]])L.push(x,Y+1.4,z,10,2.6);lamp(376,Y+3.2,139.5,.24,WARM,2.2);lamp(366,Y+3.2,140,.24,WARM,2.0);mark(374,125,26,34,.1);}
 // ---- lanes along the slope, each about seven metres over the last; the houses stand on their upper side and look over the roofs below
 const inTown=(x,z)=>town(x,z)>.5,HOUSE=[];
 const house=(x,z,w,d,rot,fl,tight)=>{if(!free(x,z,w,d,rot,2.4)||!inTown(x,z))return false;const[a,b]=span(x,z,w,d,rot);if(b-a>9.5)return false;const y0=a+(b-a)*.25+.2,h=fl*2.95+.6+(b-a)*.35,k=R(),q=R();mark(x,z,w-(tight?.5:0),d-(tight?.5:0),rot);
  body(x,z,a-1.5,y0,w,h,d,rot,40,k,q<.80?0:1,1.3+R()*.9);const c=cos(rot),s=sin(rot),P=(i,j)=>[x+c*i+s*j,z-s*i+c*j];
  if(R()<.55){const p=P(w*(R()-.5)*.6,d*(R()<.5?-.22:.22));G.box(p[0],y0+h+.2,p[1],.7,2.0,.6,40.1,rot);}
  if(q>.80&&R()<.6){const p=P(w*.18,-d*.12);body(p[0],p[1],y0+h-.7,y0+h-.7,w*.45,2.7,d*.5,rot,40,k,0,.9);}
  HOUSE.push([x,y0,z,h]);return true;};
 for(let lv=0;lv<12;lv++){const Y=7+lv*5.2+lv*lv*.12,P=[];
  for(let x=272;x<556;x+=1.5){let a=106,b=226;if(H(x,a)<Y+3)continue;for(let i=0;i<14;i++){const m=(a+b)/2;H(x,m)>Y?a=m:b=m;}const z=a;const l=P.length?P[P.length-1]:null;if(l&&Math.abs(l[1]-z)<5)P.push([x,z*.5+l[1]*.5]);else P.push([x,z]);}
  let s=0,nx=2,nl=7+R()*12;for(let i=1;i<P.length;i++){const a=P[i-1],b=P[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l>9)continue;s+=l;const[gx,gz]=grad(...b);
   if(s>nl){nl=s+12+R()*15;const x=b[0]+gx*.9,z=b[1]+gz*.9,y=H(x,z);if(free(x,z,.5,.5,0,1.5)&&inTown(x,z)){const k=.7+.5*R();lamp(x,y+3.1,z,.26,WARM,5.0*k);L.push(x,y+3.0,z,7.5,1.9*k);}}
   if(s>nx){const w=6+R()*4.5,d=6.5+R()*2.5,rot=Math.atan2(gx,gz)+(R()-.5)*.14,o=d/2+1.6;if(house(b[0]-gx*o,b[1]-gz*o,w,d,rot,1.6+R()*2.1|0,true))nx=s+w*.94+(R()<.16?2.6:.1);else nx=s+1.5;if(R()<.13)nx+=5+R()*6;}}}
 for(let i=0;i<5200;i++){const x=272+R()*284,z=106+R()*112;if(!inTown(x,z)||H(x,z)<9||noise3(x*.045,7,z*.045)<.34)continue;const g=grad(x,z);house(x,z,5+R()*3.5,5+R()*3,Math.atan2(g[0],g[1])+(R()-.5)*.3,1.3+R()*1.9|0,true);}
 // the little quay at its foot, with a few lamps
 {let l=0;for(let x=338;x<438;x+=2){let a=150,b=236;for(let i=0;i<16;i++){const m=(a+b)/2;H(x,m)>1.6?a=m:b=m;}if(x-l>13+R()*9){l=x;lamp(x,6,a-2,.2,WARM,2.6);L.push(x,5.8,a-2,8.5,2.2);G.cyl(x,2.6,a-2,.08,.06,3.4,5,7,false);}}}
 // three lamps low at the cliffs, so that the crag stands out of the dark
 for(const[x,z,r,k]of[[556,186,17,1.5],[590,150,17,1.2],[262,150,13,1.2]]){L.push(x,max(2,H(x,z))+3,z,r,k);}
 // ---- fallen blocks at the foot of the cliffs, some of them out in the water
 for(let i=0,n=0;i<4000&&n<170;i++){const x=X0+4+R()*(X1-X0-8),z=Z0+4+R()*(Z1-Z0-8),h=H(x,z);if(h<-4.5||h>2.2||(x>318&&x<452&&z>150))continue;n++;const r=1.1+R()*R()*3.4;G.blob(x,max(h,-1.2)+r*.12,z,r,r*(.7+.5*R()),39,R()*60,7,3,-.7);}
 // ---- trees: woods in the back and on the crags, single ones between the houses
 for(let i=0;i<5200;i++){const x=X0+8+R()*(X1-X0-16),z=Z0+6+R()*(Z1-Z0-12),t=town(x,z),h=H(x,z);if(h<6||!free(x,z,2.4,2.4,0,5))continue;const st=grad(x,z)[2];if(st>1.25||R()<t*.12||noise3(x*.03,3,z*.03)<.34*(1-t))continue;
  const q=R();DECOR[t>.5?(q<.34?'cyp':q<.7?'oak':'pine'):(q<.62?'pine':q<.92?'oak':'cyp')].push(x,h-.35,z,R()*7,(t>.5?.55:.72)+R()*.5,R(),R(),1);mark(x,z,t>.5?2.6:3.2,t>.5?2.6:3.2,0);}
 for(let i=0;i<900;i++){const x=X0+8+R()*(X1-X0-16),z=Z0+6+R()*(Z1-Z0-12),h=H(x,z);if(h<5||!free(x,z,1,1,0,4)||grad(x,z)[2]>1.6)continue;LEDGE.push([x,h-.3,z,.45+R()*.7]);}
 // ---- the ground itself, with the light of its lamps and how open it lies to the sky
 {const c=2.2,nx=Math.ceil((X1-X0)/c)+1,nz=Math.ceil((Z1-Z0)/c)+1,h=new Float32Array(nx*nz),V_=new Array(nx*nz);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)h[j*nx+i]=H(X0+i*c,Z0+j*c);const at=(i,j)=>h[clamp(j,0,nz-1)*nx+clamp(i,0,nx-1)];
  const vert=(i,j)=>{const k=j*nx+i;if(V_[k])return V_[k];const x=X0+i*c,z=Z0+j*c,y=h[k],a=(at(i+1,j)-at(i-1,j))/(2*c),b=(at(i,j+1)-at(i,j-1))/(2*c),l=Math.hypot(a,1,b),n=[-a/l,1/l,-b/l];let ao=0;for(const[r,w]of[[2,.5],[5,.3],[10,.2]]){let m=0;for(const[p,q]of[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]])m+=at(Math.round(i+p*r),Math.round(j+q*r));ao+=w*clamp((m/8-y)/(r*c)*1.1+.12,0,.75);}
   let g=0;for(let q=0;q<L.length;q+=5){const dx=L[q]-x,dy=L[q+1]-y,dz=L[q+2]-z,d=Math.sqrt(dx*dx+dy*dy+dz*dz),r=L[q+3];if(d>r*5)continue;g+=L[q+4]*(.25+.75*max(0,(dx*n[0]+dy*n[1]+dz*n[2])/max(d,.1)))/(1+(d/r)*(d/r)*2.2)*sstep(5,3,d/r);}
   const o=1-ao;return V_[k]=[x,y,z,n[0]*o,n[1]*o,n[2]*o,0,min(g,2.6),town(x,z)*sstep(1.3,.7,Math.hypot(a,b))];};
  const push=(...q)=>{for(const p of q){const t=p.slice();t[6]=39;G.v.push(...t);}};
  for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){if(max(at(i,j),at(i+1,j),at(i,j+1),at(i+1,j+1))<-2.5)continue;const A=vert(i,j),B=vert(i+1,j),C=vert(i+1,j+1),D=vert(i,j+1);if(abs(A[1]-C[1])<abs(B[1]-D[1]))push(A,D,C,A,C,B);else push(A,D,B,B,D,C);}}
 return{houses:HOUSE.length,lights:L.length/5};};
// its surfaces in the shader of the harbour (39a_city_sea.js): 39 rock and lanes, 40 houses, 41 flat roofs and paving, 42 tiles, 43 stone of the castle, 44 slate, 45 the church. The part of the number behind the point is the number of the house
CITY.rockFS=`
 else if(m>=39&&m<=45){float id=clamp((vM-float(m))/.44,0.,1.),fw_=length(fwidth(vP));
  if(m==39){float ao=clamp(length(vN),.2,1.),st=1.-n.y,f1=1.-smoothstep(.25,.9,fw_),f2=1.-smoothstep(.7,2.4,fw_);vec2 ac=vec2(dot(vP.xz,normalize(vec2(-n.z,n.x)+1e-4)),vP.y);
    // relief finer than the ground's own cells: gradients of noise in space, less with distance
    float e=.35,q0=n3(vP*.55),q1=n3(vP*1.7+4.);vec3 g_=vec3(n3((vP+vec3(e,0.,0.))*.55)-q0,n3((vP+vec3(0.,e,0.))*.55)-q0,n3((vP+vec3(0.,0.,e))*.55)-q0)/e*f2*1.5+vec3(n3((vP+vec3(e*.4,0.,0.))*1.7+4.)-q1,n3((vP+vec3(0.,e*.4,0.))*1.7+4.)-q1,n3((vP+vec3(0.,0.,e*.4))*1.7+4.)-q1)/(e*.4)*f1*.35;n=normalize(n-(g_-n*dot(g_,n))*.9*smoothstep(.02,.3,st));
    float bed=vP.y+3.*n2(vP.xz*.045)+1.1*n2(vP.xz*.21),b1=n2(vec2(bed*.62,3.+vP.x*.012)),b2=mix(.5,n2(vec2(bed*2.3,9.+vP.z*.02)),f2),cr=mix(.5,n3(vP*vec3(.42,.10,.42)+3.),f2);
    al=mix(D(98.,90.,86.),D(196.,178.,152.),smoothstep(.25,.75,b1*.6+q0*.4))*(.62+.55*b2)*(.45+.95*smoothstep(.26,.56,cr))*(.8+.4*mix(.5,q1,f1));al=mix(al,D(168.,118.,78.),.35*smoothstep(.62,.85,n2(vP.xz*.07+vP.y*.05+30.)));
    float gr=max(smoothstep(.50,.78,n.y+.34*(n2(vP.xz*.16)-.5)+.22*(q0-.5)),.85*smoothstep(.42,.60,n2(vP.xz*.10+20.)*.7+q0*.3)*smoothstep(.12,.40,n.y));al=mix(al,mix(vec3(.022,.034,.014),vec3(.062,.070,.030),n2(vP.xz*.5))*(.6+.8*mix(.5,q1,f1)),gr*.92);
    al=mix(al,D(150.,134.,114.)*(.7+.5*mix(.5,n2(vP.xz*2.2),f1)),smoothstep(.25,.8,vU.y)*.62);
    al*=mix(.30,1.,smoothstep(.2,3.4,vP.y+1.2*n2(vP.xz*.3)))*ao*ao;float lx=clamp(vU.x,0.,2.6);/* on faces narrower than a pixel it is drawn out beyond its range: white sparks from afar */em=al*vec3(1.,.66,.36)*lx*(.45+.40*min(lx,1.))+al*vec3(.10,.13,.22)*.55;}
  else if(m==40||m==45){float k=fract(id*7.31),ch=float(m==45);al=k<.20?D(232.,204.,156.):k<.33?D(220.,168.,140.):k<.62?D(238.,230.,212.):k<.74?D(208.,178.,146.):k<.86?D(230.,204.,192.):D(196.,196.,194.);al=mix(al,D(226.,214.,190.),ch);
    float f1=1.-smoothstep(.12,.45,fw_);al*=(.80+.30*n2(vU*vec2(.35,.8)+id*40.))*(1.-.30*smoothstep(1.6,0.,vU.y)*n2(vU*1.3+id*9.));
    vec2 g=vec2(vU.x/2.55+id*3.,(vU.y-.35)/2.95),f=fract(g),w=fwidth(g);float far=smoothstep(.28,.85,max(w.x,w.y)),wall=step(abs(n.y),.4)*step(0.,vU.y)*(1.-ch*step(vU.y,9.)),wi=mix(.34,.31,ch),b=aa(f.x,wi,1.-wi)*aa(f.y,.26,.72)*wall,sh=(aa(f.x,wi-.13,wi-.01)+aa(f.x,1.01-wi,1.13-wi))*aa(f.y,.25,.73)*wall*(1.-ch),fr=max(aa(f.x,wi-.05,1.05-wi)*aa(f.y,.21,.77)*wall-b,0.);
    float r=h13(ivec3(floor(g),int(id*997.))),r2=fract(r*31.7);al=mix(al,al*1.25,fr*(1.-far)*.7);al=mix(al,k<.5?D(52.,84.,72.):D(84.,64.,52.),sh*(1.-far)*step(r2,.8));al=mix(al,D(26.,30.,40.),b*(1.-far));
    // from afar single windows are smaller than a pixel: groups of four stand for them, some rooms lit, most dark, until these too run into one even light
    vec2 g4=g*.5+vec2(id*7.,.25),f4=fract(g4),w4=w*.5;float fm=smoothstep(.22,.55,max(w4.x,w4.y)),r4=h13(ivec3(floor(g4),int(id*997.)+31)),mid=step(r4,.30)*(.45+4.*r4)*aa(f4.x,.2,.8)*aa(f4.y,.25,.75);
    float lit=mix(b*step(r,.36),mix(mid*.95,.075,fm)*wall*(.45+1.1*fract(id*23.7)),far);em=mix(vec3(1.,.55,.21),vec3(1.,.74,.44),r2)*(.7+2.0*r2*r2)*lit*(1.-ch*.6);
    // lamplight of the lane: pools at the foot of the wall that die away upwards
    float u=fract(vU.x*.083+id*5.),pl=exp(-pow((u-.5)*3.4,2.)*3.);em+=al*vec3(1.,.68,.38)*(mix(.05,1.25,pl)*exp(-max(vU.y,0.)*.30)*(.25+1.1*fract(id*13.7))+.035+ch*(.65*exp(-max(vU.y,0.)*.055)+.05))*step(abs(n.y),.6)*step(-3.,vU.y);}
  else if(m==41){al=D(150.,138.,124.)*(.7+.5*mix(.5,n2(vP.xz*1.4),1.-smoothstep(.3,1.,fw_)));em=al*vec3(1.,.62,.31)*clamp(vU.x,0.,1.)*.5;}
  else if(m==42){vec2 g=vU/vec2(.24,.42);float fa=smoothstep(.25,.8,fwidth(g.x)),fb=smoothstep(.25,.8,fwidth(g.y));al=mix(D(150.,96.,76.),D(196.,152.,122.),id)*mix(.72+.5*sin(fract(g.x)*3.14159),1.04,fa)*mix(.78+.3*fract(g.y),.93,fb)*(.70+.60*n2(vU*vec2(.5,.7)+id*50.));al=mix(al,D(96.,92.,78.),.45*smoothstep(.55,.8,n2(vU*.45+id*20.)));em=al*vec3(1.,.66,.38)*.05*exp(-max(vU.y,0.)*.5);}
  else if(m==44){al=D(74.,82.,98.)*(.75+.4*mix(h12(ivec2(floor(vP.xy*vec2(1.6,2.4)))),.5,smoothstep(.2,.6,fw_)));em=al*vec3(1.,.66,.36)*.16;gloss=.12;}
  else{float f1=1.-smoothstep(.16,.6,fw_);vec2 g=vec2(vU.x/1.1+.5*mod(floor(vU.y/.55),2.),vU.y/.55);float j=mix(1.,aa(fract(g.x),.05,.97)*aa(fract(g.y),.08,.97),f1*.55),bl=mix(.5,h12(ivec2(floor(g))),f1);al=mix(D(172.,152.,124.),D(206.,186.,154.),n2(vU*vec2(.10,.22)+id*30.))*(.78+.36*bl)*j*(.78+.40*n2(vU*vec2(.55,.16)+7.));
    vec2 q=vec2(vU.x/5.2+id*3.,vU.y/6.),f=fract(q),w=fwidth(q);float far=smoothstep(.10,.30,max(w.x,w.y)),b=aa(f.x,.45,.55)*aa(f.y,.42,.64)*step(4.,vU.y)*step(abs(n.y),.4),r=h13(ivec3(floor(q),int(id*97.)));al=mix(al,D(30.,28.,30.),b*(1.-far));em=vec3(1.,.62,.28)*1.3*b*step(r,.35)*(1.-far);
    // light from below, a row of lamps along the foot: bright at the ground, darker towards the battlements
    float pl=.55+.45*cos(vU.x*.62+id*20.);em+=al*vec3(1.,.66,.35)*(mix(.75,1.75,pl)*exp(-abs(vU.y)*.050)+.16)*step(abs(n.y),.7);}}
`;
