// ---------- what stands in the land of the night as she sees it from high up (leg Z, 38z_night.js): the railway line, crossing, lane and pond of the opening by moonlight, a village with a church, hay on the fields, walls, a bridge, the night train on the viaduct ----------
// Everything stands on the fields of 38zc_night_land.js and has the light of the moon from the night's own shaders. World Z, metres.
// NIGHTFAR.init(nightly,nightlyFar)   .forest() the woods as the eyes of the landing see them   .draw(f,cam,pc,U,B,p)   .lamps(f,places,colours): the light of the village on the ground, while she is high up
const NIGHTFAR=(()=>{
 const{sin,cos,hypot,atan2}=Math,G=(x,z)=>TAKEOFF.ground(x,z),R=rng(4711),EYES=[9000,9022,9042,9058,9070];
 let P=null,X=null,dyn=null,sm=null,wood=null;
 // ---- a house: walls, gabled roof with eaves, chimney, windows; lit: how many of them have light
 const house=(b,x,z,yaw,w,l,h,o={})=>{const cy=cos(yaw),sy=sin(yaw),y=G(x,z)-.3,q=(a,u,c)=>[x+cy*a+sy*c,y+u,z-sy*a+cy*c],wall=o.wall||[206,198,180],roof=o.roof||[150,72,52],rh=o.rh||w*.86,e=.38,W=(a,u,c,s,t,col,m)=>b.box(q(a,u,c),[s,t,.03],col,yaw,m);
  b.box(q(0,h/2,0),[w,h/2,l],wall,yaw);b.box(q(0,.25,0),[w+.05,.3,l+.05],[122,116,108],yaw);
  for(const s of[-1,1])b.tri(...(s>0?[q(-w,h,l),q(w,h,l),q(0,h+rh,l)]:[q(w,h,-l),q(-w,h,-l),q(0,h+rh,-l)]),wall);
  // the roof in courses, each a little over the next: the edges catch the light
  const N=7;for(const s of[-1,1])for(let i=0;i<N;i++){const a0=i/N,a1=(i+1)/N,W_=w+e,x0=s*W_*(1-a0),x1=s*W_*(1-a1),y0=h-e*rh/w+(rh+e*rh/w)*a0+.10,y1=h-e*rh/w+(rh+e*rh/w)*a1+.03,t=.84+.32*R(),c=roof.map(v=>v*t),A=q(x0,y0,-l-e),B=q(x0,y0,l+e),C=q(x1,y1,l+e),D=q(x1,y1,-l-e);s>0?b.quad(B,A,D,C,c):b.quad(A,B,C,D,c);}
  b.limb(q(0,h+rh+.06,-l-e),q(0,h+rh+.06,l+e),.12,.12,roof.map(v=>v*.7),0,6);
  b.box(q(w*.35,h+rh*.95,-l*.55),[.30,.75,.36],[140,104,90],yaw);b.box(q(w*.35,h+rh*.95+.78,-l*.55),[.38,.07,.44],[104,92,86],yaw);
  const lit=o.lit||0,fl=h>4?2:1;let k=0;for(const s of[-1,1]){for(let f=0;f<fl;f++)for(let i=0;i<max(1,Math.round(l/1.7));i++){const c=(i+.5)/Math.round(l/1.7)*2*l-l,on=R()<lit;const p=q(s*(w+.03),1.45+f*2.5,c);b.box(p,[.03,.80,.62],on?[255,206,120]:[50,58,74],yaw,on?3:0);if(on)b.box(q(s*(w+.02),1.45+f*2.5,c),[.02,.92,.74],[226,220,206],yaw);k++;}
   for(const a of[-.45,.45]){const on=R()<lit;b.box(q(a*w,1.45,s*(l+.03)),[.56,.78,.03],on?[255,206,120]:[50,58,74],yaw,on?3:0);}
   const on=R()<lit*.8;b.box(q(0,h+rh*.32,s*(l+.03)),[.36,.42,.03],on?[255,200,110]:[50,58,74],yaw,on?3:0);}};
 const church=(b,x,z,yaw)=>{const y=G(x,z)-.3,cy=cos(yaw),sy=sin(yaw),q=(a,u,c)=>[x+cy*a+sy*c,y+u,z-sy*a+cy*c],st=[188,182,172];house(b,x,z,yaw,3.4,7.2,5.4,{wall:st,roof:[96,92,104],rh:4.6});
  for(const s of[-1,1])for(let i=0;i<4;i++)b.box(q(s*3.46,3.1,-5+i*3.2),[.04,1.35,.42],[255,196,104],yaw,3);
  b.box(q(0,6.5,9.2),[2.1,6.5,2.1],st,yaw);for(const h of[4.4,8.8,12.7])b.box(q(0,h,9.2),[2.28,.14,2.28],[204,198,186],yaw);
  for(const[a,c]of[[1,0],[-1,0],[0,1],[0,-1]])b.box(q(a*2.12,10.7,9.2+c*2.12),[a?.04:.55,1.0,c?.04:.55],[60,58,66],yaw);
  b.box(q(0,7.1,11.33),[.72,.72,.04],[255,226,170],yaw,3);const T=q(0,22.5,9.2),c4=[[-2.4,-2.4],[2.4,-2.4],[2.4,2.4],[-2.4,2.4]].map(([a,c])=>q(a,12.8,9.2+c));for(let i=0;i<4;i++)b.tri(c4[(i+1)%4],c4[i],T,[84,88,104].map(v=>v*(.9+.1*i)));b.limb(T,[T[0],T[1]+1.4,T[2]],.06,.04,[200,180,110],0,5);};
 // ---- all that never moves
 const still=()=>FARM.make(b=>{const L=NIGHTLAND,[vx,vz]=L.VILLAGE;
  church(b,vx+4,vz-13,.95);
  for(const[a,s,yaw,w,l,h,lit,roof]of[[-20,7,1.1,2.8,4.4,2.9,.85],[-9,8,1.15,2.6,3.8,4.6,.8,[126,66,54]],[3,9,1.2,3.,4.6,2.8,.75],[15,9,1.05,2.7,4.,4.5,.85,[120,84,60]],[26,8,1.1,2.8,4.6,2.8,.7],[-24,-7,1.1,2.7,4.,2.8,.75,[112,92,70]],[-13,-8,1.2,2.7,4.4,4.5,.85],[17,-8,1.05,3.,4.8,2.9,.75,[126,66,54]],[28,-9,1.2,2.6,3.8,2.7,.9],[-3,20,.3,2.8,4.2,2.8,.75],[10,22,.2,3.2,6.4,3.2,0,[98,86,76]],[-17,-20,.2,2.7,4.,2.8,.85,[120,84,60]],[34,4,.3,2.7,4.,2.8,.4]]){
    const u=[.90,.44],x=vx+u[0]*a-u[1]*-s,z=vz+u[1]*a+u[0]*s;house(b,x,z,yaw,w,l,h,{lit,roof});}
  // lamps along the village street and at the crossing, on posts
  {const Q=L.STREET;for(let i=0;i<Q.length-1;i++)for(const t of[.1,.6]){const x=mix(Q[i][0],Q[i+1][0],t)+(i%2?1.8:-1.8)*.44,z=mix(Q[i][1],Q[i+1][1],t)-(i%2?1.8:-1.8)*.9,y=G(x,z);b.limb([x,y-.1,z],[x,y+3.4,z],.07,.05,[70,72,78],0,5);b.box([x,y+3.6,z],[.34,.36,.34],[255,214,140],0,3);b.box([x,y+4.02,z],[.44,.07,.44],[60,60,66]);}}
  // the crossing-keeper's house and two lone farms with their barns
  const kx=155.5+.883*11+.469*-11,kz=-290.1+.469*11+.883*11;house(b,kx+2,kz-1,.49,2.3,3.2,2.7,{lit:.9,roof:[120,70,56]});
  for(const[x,z,y]of[[196,-46,.5],[262,-196,1.2],[78,86,1.5]]){house(b,x,z,y,3.,4.8,3.,{lit:.6});house(b,x+11*cos(y),z-11*sin(y),y+1.57,2.9,5.2,3.2,{roof:[168,138,108],wall:[150,124,98]});house(b,x+4,z+12,y+.2,2.2,3.4,2.4,{roof:[160,134,106],wall:[116,96,80]});}
  // hay: cocks in rows on the mown fields, stooks of sheaves on the stubble
  L.F.forEach(([s,,an],i)=>{const kd=L.CROP[i];if(kd!==1&&kd!==5)return;const P=L.ring(s),m=P.reduce((a,p)=>[a[0]+p[0]/P.length,a[1]+p[1]/P.length],[0,0]),a=rad(an),ca=cos(a),sa=sin(a),du=kd===1?9:7,dv=kd===1?10.4:9;for(let u=-54;u<=54;u+=du)for(let v=-46;v<=46;v+=dv){const uu=u+(R()-.5)*2.4,vv=v+(R()-.5)*1.2,x=m[0]+ca*uu-sa*vv,z=m[1]+sa*uu+ca*vv;if(R()<.16||!L.inside(s,x,z)||!L.inside(s,x+3,z+2)||!L.inside(s,x-3,z-2)||L.offRoad(x,z)<5||hypot(x,z)<34||hypot(x-L.POND[0],z-L.POND[1])<15)continue;
    const y=G(x,z),t=.86+.24*R(),c=[186*t,176*t,44*t];if(kd===1){// a cock of hay: round, higher than wide, combed downwards, a tuft on top
      const r=1.15+.35*R(),h=2.0+.6*R(),n=14,pr=[[1.04,0],[1,.16],[.84,.42],[.56,.72],[.22,.94],[0,1.02]],pt=(j,k)=>{const an_=(k%n)/n*TAU+x,w=1+.09*sin(an_*3+x)+.05*sin(an_*5+z);return[x+cos(an_)*pr[j][0]*r*w,y-.05+pr[j][1]*h,z+sin(an_)*pr[j][0]*r*w];},nm=(j,k)=>{const an_=(k%n)/n*TAU+x,u=[.18,.3,.55,.85,1.4,6][j];return V.norm([cos(an_),u,sin(an_)]);},tn=(j,k)=>c.map(v_=>v_*(.42+.11*j+.50*hash1((k%n)*7.7+x*3.1+j*1.3)));
      for(let j=0;j<5;j++)for(let k=0;k<n;k++)for(const[p,q]of[[0,1],[0,0],[1,0],[0,1],[1,0],[1,1]])b.v(pt(j+p,k+q),nm(j+p,k+q),tn(j+p,k+q));}
    else for(let k=0;k<6;k++){const an_=k/6*TAU+x,p=[x+cos(an_)*.55,y,z+sin(an_)*.55],q=[x+cos(an_)*.12,y+1.25,z+sin(an_)*.12];b.limb(p,q,.24,.10,c,0,5);b.limb(q,[q[0]+cos(an_)*.16,q[1]+.30,q[2]+sin(an_)*.16],.10,.22,c.map(v_=>v_*1.12),0,5);}}});
  // walls of field stones along some of the borders, with a gate where the lane goes through
  for(const e of['23','Q2','PQ','RS','ST','TU','78','89','ei','ef','hM','AB','4S','JO']){const P=L.line[e];if(!P)continue;for(let i=0;i<P.length-1;i++){const p=P[i],q=P[i+1],x=(p[0]+q[0])/2,z=(p[1]+q[1])/2,d=L.offRoad(x,z);if(d<2.6||hypot(x,z)<30)continue;const l=hypot(q[0]-p[0],q[1]-p[1]),yaw=atan2(-(q[1]-p[1]),q[0]-p[0]),n=2;for(let k=0;k<n;k++){const t=(k+.5)/n,a=mix(p[0],q[0],t),c=mix(p[1],q[1],t),v=.74+.42*R(),h=.44+.12*R();if(R()<.03)continue;b.box([a,G(a,c)+h-.12,c],[l/n*.52,h,.27+.06*R()],[158*v,160*v,112*v],yaw+(R()-.5)*.08);}
    if(d<4.2){b.limb([x,G(x,z)-.1,z],[x,G(x,z)+1.5,z],.11,.09,[120,98,78]);}}}
  // a low wall round the orchard, fallen in places, open where the way comes in
  {const o=L.ORCH,q=(a,c)=>[o[0]+a*.94-c*.34,o[1]+a*.34+c*.94],C=[q(-5,-5),q(48,-5),q(48,38),q(-5,38)];for(let e=0;e<4;e++){const p=C[e],w=C[(e+1)%4],l=hypot(w[0]-p[0],w[1]-p[1]),n=Math.round(l/.95),yaw=atan2(-(w[1]-p[1]),w[0]-p[0]);for(let i=0;i<n;i++){const t=(i+.5)/n,x=mix(p[0],w[0],t),z=mix(p[1],w[1],t),f=noise3(i*.21,e*3.1,2.),v=.74+.42*R(),h=(.40+.12*R())*sstep(.24,.42,f);if(h<.08||e===1&&abs(t-.42)<.045)continue;b.box([x,G(x,z)+h-.12,z],[l/n*.52,h,.26+.06*R()],[158*v,160*v,112*v],yaw+(R()-.5)*.08);}}}
  // the bridge of the lane over the brook
  {const x=66.5,z=46.6,yaw=.07,y=G(x,z),q=(a,u,c)=>[x+cos(yaw)*a+sin(yaw)*c,y+u,z-sin(yaw)*a+cos(yaw)*c],st=[170,164,152];for(let i=-6;i<6;i++){const u=(i+.5)/6,h=.55*(1-u*u);b.box(q(i*.8+.4,h-.15,0),[.42,.22,2.1],[176,158,130],yaw);for(const s of[-1,1]){const t=.84+.3*R();b.box(q(i*.8+.4,h+.42,s*2.0),[.41,.42,.20],st.map(v=>v*t),yaw);if(abs(i+.5)>2)b.box(q(i*.8+.4,h/2-.6,s*1.9),[.41,.9,.25],st.map(v=>v*.8),yaw);}}}
  // sheep asleep on the pastures
  for(const[x0,z0,n]of[[-46,58,16],[-78,112,12],[24,112,9],[132,18,11],[118,-206,12]])for(let i=0;i<n;i++){const x=x0+(R()+R()-1)*17,z=z0+(R()+R()-1)*12;if(L.offRoad(x,z)<3)continue;const y=G(x,z),a=R()*TAU,X_=[cos(a),0,sin(a)],Z_=[-sin(a),0,cos(a)],t=.8+.25*R();b.ball([x,y+.36,z],[.66,.42,.40],[244*t,238*t,196*t],0,[X_,[0,1,0],Z_],8,5);b.ball([x+X_[0]*.66,y+.52,z+X_[2]*.66],[.20,.17,.14],[70,64,62],0,[X_,[0,1,0],Z_],6,4);}
  // the other farmsteads: house, barn, shed and a lantern in the yard
  L.STEADS.forEach(([x,z,y],i)=>{if(i>2){house(b,x,z,y,2.9,4.6,i%2?3.:4.5,{lit:.85,roof:[[150,72,52],[120,84,60],[126,66,54]][i%3]});house(b,x+10.5*cos(y),z-10.5*sin(y),y+1.57,2.9,5.2,3.2,{roof:[168,138,108],wall:[150,124,98]});house(b,x+4,z+11,y+.2,2.1,3.2,2.3,{roof:[160,134,106],wall:[116,96,80]});}
   const a=x+5.2*cos(y+.7),c=z-5.2*sin(y+.7),h=G(a,c);b.limb([a,h-.1,c],[a,h+3,c],.07,.05,[70,72,78],0,5);b.box([a,h+3.2,c],[.34,.36,.34],[255,214,140],0,3);});
 });
 // ---- the night train: an engine, its tender and nine lit coaches on the viaduct, on the bent line of the train scene (land axes, rail top y = 0)
 const N=9,LEN=15.2,HEAD=f=>-176-(f-9000)*.44;
 const at=(s,x,y)=>{const q=max(0,-s-90);return ALP.toT([-2.7e-4*q*q+x,y,s]);};
 const train=f=>FARM.make(b=>{const h=HEAD(f),bx=(s0,s1,w,y0,y1,c,m=0)=>{const C=(s,x,y)=>at(s,x,y);for(const x of[-1,1]){const A=C(s0,x*w,y0),B=C(s1,x*w,y0),D=C(s1,x*w,y1),E=C(s0,x*w,y1);b.quad(A,B,D,E,c,m);}b.quad(C(s0,-w,y1),C(s0,w,y1),C(s1,w,y1),C(s1,-w,y1),c.map(v=>v*1.25),m);b.quad(C(s0,-w,y0),C(s0,w,y0),C(s0,w,y1),C(s0,-w,y1),c,m);b.quad(C(s1,-w,y0),C(s1,w,y0),C(s1,w,y1),C(s1,-w,y1),c,m);};
   bx(h,h+9.5,.95,1.1,3.0,[46,44,50]);bx(h+1,h+1.8,.28,3.0,4.1,[40,38,44]);bx(h+9.5,h+12.6,1.35,1.0,3.9,[50,44,46]);bx(h+10,h+12.2,1.38,2.3,3.1,[255,170,80],3);bx(h+13,h+20,1.3,1.0,3.0,[44,40,44]);
   b.ball(at(h-.1,0,2.2),[.42,.42,.42],[255,236,190],3,null,8,6);
   for(let k=0;k<N;k++){const s=h+21+k*LEN,e=s+LEN-1;bx(s,e,1.4,.9,3.5,k%2?[74,40,42]:[56,56,50]);bx(s+.2,e-.2,1.15,3.5,3.95,[84,82,88]);for(let i=0;i<7;i++){const a=s+1.1+i*(LEN-3)/6.6;if(hash1(k*7+i)<.10)continue;bx(a,a+1.25,1.44,1.95,3.0,[255,214,132],3);}}});
 const plume=f=>{const o=[],t=f/30;for(let i=0;i<64;i++){const e=Math.floor(f/2)*2-i*2,age=(f-e)/30;if(age<0)continue;const h=k=>hash1(e*.37+k),p=at(HEAD(e)+1.4,0,4.3),r=.9+2.3*Math.sqrt(age)+.5*age,a=.62*Math.exp(-age/2.3)*sstep(0,.1,age)*(1-sstep(54,64,i)),P_=[p[0]+age*1.3+(h(1)-.5)*r*.7,p[1]+1.1*age+2.2*(1-Math.exp(-age*1.5))+(h(2)-.5)*r*.4,p[2]+age*.5+(h(3)-.5)*r*.7];for(const[x,y]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])o.push(...P_,x,y,r,a,h(4));}return new Float32Array(o);};
 // smoke over the roofs of the village
 const roofs=f=>{const o=[],t=f/30,[vx,vz]=NIGHTLAND.VILLAGE;[[-20,-7],[3,-9],[-13,8],[28,9],[15,-9]].forEach(([a,s],k)=>{const x=vx+.9*a+.44*s,z=vz+.44*a-.9*s,y=G(x,z)+6.2;for(let i=0;i<9;i++){const u=(i/9+t*.05+k*.31)%1,r=.45+1.9*u;for(const[X_,Y]of[[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]])o.push(x+u*3.2+sin(t*.6+i+k)*.3,y+u*7,z+u*1.2,X_,Y,r,.34*sstep(0,.15,u)*(1-u),hash1(i+k*9));}});return new Float32Array(o);};
 const line=nightly=>{const q=CROSS.night();let s=q.FS;const r=(a,b,all)=>{if(!s.includes(a))throw new Error('38zd: line, '+a.slice(0,50));s=all?s.split(a).join(b):s.replace(a,b);};
   r(G_LIVE+G_LVMIR,'');r('if(uLvK.z>0.)pk=lvMirror(normalize(vec3(dot(uLvR.xy,r_.xz),abs(r_.y)+.005,dot(uLvR.zw,r_.xz))),.35);','');const i=s.indexOf('void main(){');let h=s.slice(0,i),m=s.slice(i);s=m;r('tsky(','zk_(',1);r('  if(uLvK.z>0.)sk=mix(lvMirror(normalize(vec3(dot(uLvR.xy,r.xz),r.y+.005,dot(uLvR.zw,r.xz))),.35),D(150.,196.,226.),.10);','  {vec3 q_=normalize(vec3(116.1,-6.3,-177.9)-uEye);q_.y=abs(q_.y);vec3 e_=normalize(cross(vec3(0.,1.,0.),q_)),r_=normalize(vec3(-v.x,abs(v.y),-v.z)+vec3(wv.x,0.,wv.y)*.05);float a_=length(vec2(dot(r_,e_),(r_.y-q_.y)*.62))/.0105;sk=zk_(r)*1.5+(vec3(1.,.93,.80)*(1.35*smoothstep(1.25,.75,a_)+.42*exp(-max(a_-1.,0.)*.9)))/vec3(.25,.40,.69)*.62;}');
   // the pond mirrors the night itself, the wooded slope dark at its rim; near the farm the lane is the map's
   r('hl=mix(D(34.,78.,66.),D(86.,138.,170.),smoothstep(1.,top_,el))','hl=D(26.,52.,54.)');r('col+=vec3(2.,1.9,1.7)*pow(max(dot(r,uSun),0.),220.)*cl;','');r('void main(){','void main(){float far_=length(vP.xz);if(far_<46.||abs(vC.a-7.)<.5)discard;/* the lane itself is in the map of the land */');
   r('oC=vec4(haze(col,vP),1.);','col*=1.55*(m==11||m==12?.42:m==7?.85:1.);vec3 hz_=haze(col,vP);if(m==3||m==4)hz_+=vec3(.9,.10,.05)*col.r*.4;oC=vec4(hz_,1.);');
   return new Prog('zline',nightly(h+'vec3 zk_(vec3 r){return zmir(normalize(vec3(r.x,abs(r.y)+.003,r.z)))/vec3(.250,.400,.690);}\n'+s),q.VS);};
 return{
  init(nightly,far){P={line:line(nightly)};X=FARM.buffer([3,3,3,1,3]).set(FARM.withPrev(...(a=>[a,a])(still())));dyn=FARM.buffer([3,3,3,1,3]);sm=FARM.buffer([3,2,3]);},
  forest(){return wood||=ALP.forest(null,EYES.map(f=>NIGHTFALL.cam(f).pos));},
  lamps(f,a,c){const w=1-sstep(9026,9046,f),[x,z]=NIGHTLAND.VILLAGE;a.splice(16,8,x-6,G(x,z)+2,z-2,36,x+4,G(x,z)+3,z-6,13);c.splice(12,6,...V.mul([4.2,2.25,.84],w),...V.mul([3.6,2.0,.78],w));},
  draw(f,cam,pc,U,B,p){const e=cam.pos;if(f>9130)return;const q=CROSS.night();gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
   P.line.use({...U,uLD:q.land.ld});gl.bindVertexArray(q.land.vao);gl.drawArrays(gl.TRIANGLES,0,q.land.n);gl.bindVertexArray(null);
   p.w.use(U);WOODS.bind();q.leafy.wood.draw();gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,false);p.l.use(U);for(const k of q.leafy.leaves)if(GLADE.seen(k,U))k.m.draw();gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.colorMask(true,true,true,true);
   p.farm.use({...U,uSway:0});X.draw();if(f<9075){dyn.set(FARM.withPrev(train(f-.45),train(f))).draw();
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);p.smoke.use(U);sm.set(plume(f)).draw();sm.set(roofs(f)).draw();gl.depthMask(true);gl.disable(gl.BLEND);}}};})();
