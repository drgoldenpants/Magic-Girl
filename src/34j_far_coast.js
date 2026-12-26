// ---------- the coast north of the bay (one flight only): headland behind headland into the haze ----------
// From n = 600 on the rock body (34h_rock_body.js) goes over into one sheet that is shaped by eye, not cut out of blocks: turf that rolls over the rim, a broken face with buttresses and gullies, ledges where the beds are soft,
// scree in the bays, a foot of boulders, rocks before the points. Its columns stand 1.6 units apart near by and wider with distance, so it never shows steps.
// It begins inside the last piece of the body, behind the point at n = 420, and hands its corners and faces to the same mesh: same stone, same light, same shadows.
const FARC=(()=>{const F={N0:600,NJ:640};
 // the shore at half height [x, n], and how high the land stands over it against the plateau there (1 = the same)
 const LINE=[[-190,570],[-180,600],[-184,640],[-166,684],[-128,712],[-92,738],[-62,770],[-36,806],[-18,846],[-14,884],[-34,914],[-78,946],[-120,996],[-168,1060],[-196,1130],[-186,1200],[-140,1262],[-96,1300],[-40,1346],[6,1388],[52,1424],[92,1490],[118,1560],[112,1622],[70,1690],[4,1750],[-60,1830],[-104,1930],[-90,2040],[-20,2130],[60,2200],[160,2290],[250,2390],[330,2480],[398,2590],[404,2690],[350,2810],[250,2960],[120,3120],[40,3400],[180,3900],[480,4600],[640,5400],[520,6600],[300,8400]],
  HIGH=[[560,1],[660,1],[730,.80],[800,.90],[870,1.04],[930,.86],[1010,.55],[1100,.34],[1180,.42],[1270,.80],[1350,.98],[1450,1.12],[1560,1.26],[1650,1.14],[1760,.80],[1880,.52],[1960,.44],[2060,.70],[2200,1.05],[2400,1.25],[2620,1.42],[2800,1.2],[3000,.9],[3400,.8],[4200,1.2],[5400,1.5],[8400,1.4]];
 const rg=(x,y,z)=>1-abs(2*noise3(x,y,z)-1),lin=(K,v)=>{let i=0;while(i<K.length-2&&v>K[i+1][0])i++;const a=K[i],b=K[i+1];return mix(a[1],b[1],sstep(0,1,clamp((v-a[0])/(b[0]-a[0]))));};
 // rows of the shore, smooth, with even steps that grow with distance: x, n, normal to the sea, way along it
 const rows=()=>{if(F.R)return F.R;const N=LINE.length,Q=[],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);for(let i=0;i<N-1;i++){const a=LINE[max(0,i-1)],b=LINE[i],c=LINE[i+1],d=LINE[min(N-1,i+2)],m=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/1.5);for(let k=0;k<m;k++)Q.push([cr(a[0],b[0],c[0],d[0],k/m),cr(a[1],b[1],c[1],d[1],k/m)]);}
  const R=[];let u=0,nx=0;for(let i=12;i<Q.length-12;i++){u+=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]);if(u<nx)continue;const a=Q[i-12],b=Q[i+12],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Q[i][1],c=Q[max(0,i-40)],d=Q[min(Q.length-1,i+40)];
    // bend: + a point that stands out into the sea, - a bay
    const mx=(c[0]+d[0])/2,mn=(c[1]+d[1])/2,o=[(b[1]-a[1])/l,-(b[0]-a[0])/l];R.push({x:Q[i][0],n,o,u,bend:clamp(((Q[i][0]-mx)*o[0]+(n-mn)*o[1])/14,-1,1)});nx=u+(n<1100?1.6:n<1700?2.6:n<3100?6:30);}
  return F.R=R;};
 const rimX=n=>{const L=LINE;let i=0;while(i<L.length-2&&n>L[i+1][1])i++;return mix(L[i][0],L[i+1][0],clamp((n-L[i][1])/(L[i+1][1]-L[i][1])));};
 // height of the land behind the shore: valleys that run out to the bays, high ground behind the points; far inland long ridges that reach the horizon
 F.land=(x,n,h)=>{const w=sstep(630,730,n),r=max(Math.hypot(x+100,n-300)-2300,0),far=r>0?(30+46*(noise3(x*.0011+2,4.4,n*.0011))+26*(noise3(x*.0031,6.1,n*.0031)-.5))*sstep(0,2600,r):0;if(w<=0)return h+far;const d=max(0,rimX(n)-x),k=mix(1,lin(HIGH,n+26*(noise3(x*.012,9.3,n*.006)-.5)),w*(1-.75*sstep(60,420,d)));
  // the far headlands step down towards their points in saddles and shoulders, else they would stand there like cut slabs
  const z=sstep(760,900,n)*sstep(210,10,d),sh=z?z*(.10+.62*sstep(.40,.66,noise3(x*.010+7,3.6,n*.010))*(.45+.55*noise3(x*.034+1,8.2,n*.034))):0;
  return h*k*(1-.55*sh)+w*(9*(noise3(x*.016,2.7,n*.016)-.5)+3*(noise3(x*.05,1.2,n*.05)-.5))+far;};
 // how hard the beds between two heights are, on the average
 const beds=(b0,b1)=>{const B=CLIFFB.beds;let s=0,m=0;for(let b=min(b0,b1);b<=max(b0,b1);b+=.25){const i=clamp(floor((b-B.B0)/B.D),0,B.N-1);s+=B.hard[B.of[i]];m++;}return s/max(1,m);};
 F.V=70;   // rows of the face
 const WS=[0,.8,2,3.8,6.5,10,15,22,32,46,66,95,140,210,320,500,800,1300];
 // rocks before the points: [x, n, radius, height]
 F.ROCKS=[[14,862,7,16],[26,880,4,5],[22,846,3.4,4],[36,892,9,30],[-2,922,5,5],[150,1560,12,44],[172,1584,7,14],[146,1530,5,7],[164,1548,5,6],[136,1606,6,8],[-70,980,4,4],[-150,1090,4,4],[30,1372,6,7],[80,1440,5,6],[430,2640,18,66],[462,2664,12,30]];
 // adds the corners P [x,y,n,1] and the faces Q (corners counted from 1) behind the nv there are; returns the new number. turf: how much turf each corner of the sheet bears
 F.add=(P,Q,nv,plat)=>{const R=rows().filter(r=>r.n>=F.N0),W=F.V+1,L=WS.length,row=W+L-1,n0=nv,T=[];F.first=nv;F.shore=[];
  R.forEach((r,i)=>{const step=i?r.u-R[i-1].u:1.6,fine=sstep(9,2,step),{u}=r,e=sstep(F.NJ-16,F.NJ-38,r.n),big=sstep(1150,1480,r.n);   // e: still inside the body; big: so far off that only great shapes can be seen
   // buttresses and gullies: the same line down the face, leaning a little; wide ones, narrow ones, ribs
   const gul=(y,s)=>{const v=u+(y-60)*.16*(noise3(u*.008,3.3,1)-.5)*2;return(26*(rg(v*.0085,1.1,y*.0016)-.52)+13*(rg(v*.021+7,2.2,y*.004)-.5))*s+(6.4*(rg(v*.052,3.7,y*.010)-.5)+3.0*(rg(v*.125+3,4.1,y*.02)-.5)*fine)*(.35+.65*s)
     +big*(46*(rg(v*.0062+4,5.5,y*.0012)-.5)+30*(rg(v*.0145+9,6.3,y*.0026)-.5)+15*(rg(v*.034+2,7.7,y*.005)-.5))*(.25+.75*s);};
   // terraces of the far faces: a soft bed gave way, the wall below stands further out
   const ter=(y,H)=>big*(17*sstep(3,-3,y-H*(.68+.26*(noise3(u*.012,2.2,31)-.5)))*sstep(.38,.60,noise3(u*.011+3,4.4,33))+21*sstep(3,-3,y-H*(.36+.24*(noise3(u*.010,6.1,35)-.5)))*sstep(.62,.40,noise3(u*.009+8,1.4,37)));
   const c0=gul(100,.55),X=q=>r.x+r.o[0]*q,N=q=>r.n+r.o[1]*q,H=plat(X(c0-1),N(c0-1)),bay=clamp(.5-.6*r.bend+.5*(noise3(u*.013,6.6,2)-.5)*2),brow=mix(2.5,H*.20,bay)*(.5+noise3(u*.03,1.9,4)),scr=H*(.05+.42*bay*sstep(.30,.75,noise3(u*.02,8.1,6)+.25*bay)),st=.10+.26*noise3(u*.017,5.2,8)+.12*bay;
   // land behind the rim, from far inside to the edge
   for(let k=L-1;k>0;k--){const w=min(WS[k],r.x+c0+470+k*2),x=X(c0-1)-w,n=N(c0-1);P.push(x,plat(x,n)-(w<12?1.1*(1-w/12)**2:0)-.9*e-(x<-420?.35:0),n,1);T.push(1.1);nv++;}
   let q=0,y0=H-1.1-.9*e,yp=y0,wall=0;for(let j=0;j<W;j++){const v=j/(W-1),y=y0-(y0+3)*v,dep=y0-y,dy=yp-y;yp=y;
    if(j){const hard=beds(y+CLIFFB.dip(r.x,r.n),y+dy+CLIFFB.dip(r.x,r.n)),bw=sstep(brow*1.25,brow*.7,dep),sc=sstep(scr*1.15+2,scr*.8,y),ft=sstep(5,1.5,y);
     const cw=st*.5+.95*sstep(.62,.22,hard+.30*(noise3(u*.05,y*.05,3)-.5));q+=dy*mix(mix(cw,mix(1.25,.7,sstep(0,brow,dep)),bw),mix(1.42,2.4,ft),sc);wall=(1-bw)*(1-sc);}
    const sc=sstep(scr*1.25+2,scr*.6,y),s=mix(.55,1,sstep(0,30,dep))*(1-.55*sc),rough=((noise3(u*.17,y*.15,5.5)-.5)*4.4+(noise3(u*.36+4,y*.42,7.5)-.5)*2.2*fine)*sstep(0,6,dep)*(1-.6*sc)+(noise3(u*.42,y*.9,2.5)-.5)*5*sstep(7,0,y);
    const o=c0-1+q+(gul(y,s)-gul(y0,.55))+rough+ter(y,H)-7*e,x=X(o),n=N(o);P.push(x,y,n,1);nv++;T.push(clamp(1.25-wall*1.5)*(1-sc*.75*sstep(.35,.6,noise3(u*.05,2.4,y*.02)+.2))*sstep(6,20,y));if(y>-.6&&y<1.6&&(!F.shore.length||F.shore.at(-1)[2]!==i))F.shore.push([x,n,i]);}});
  const m=R.length;for(let i=0;i<m-1;i++)for(let j=0;j<row-1;j++){const o=n0+i*row+j+1;Q.push(o,o+1,o+row+1,o+row);}
  // the rocks: rings from the top down into the water
  for(const[cx,cn,rr,h]of F.ROCKS){const A=22,B_=9,o0=nv;for(let j=0;j<B_;j++)for(let a=0;a<A;a++){const t=j/(B_-1),w=a/A*2*PI,c=cos(w),s=sin(w),k=noise3(cx+c*1.3+5,t*2.2,cn+s*1.3),g=rr*(.10+.90*t**.72)*(.72+.62*k)+(j===B_-1?1.5:0);P.push(cx+c*g*1.25,mix(h*(.86+.3*noise3(cx+c,1,cn+s)),-3,t**1.12),cn+s*g*.85,1);T.push(h>25&&j<2?.7:0);nv++;}
   P.push(cx,h*1.02,cn,1);T.push(h>25?.8:0);nv++;for(let a=0;a<A;a++){const b=(a+1)%A;Q.push(nv,nv,o0+b+1,o0+a+1);for(let j=0;j<B_-1;j++){const o=o0+j*A;Q.push(o+a+1,o+b+1,o+A+b+1,o+A+a+1);}}}
  // the surf: a band on the water along the shore and round every rock, wide where a point stands out into the swell. foam: way across it, 0 at the rock, 1 outside
  F.last=nv;const D=[],lift=n=>.32+max(0,n-760)*.0013,band=(A,shut)=>{const q0=nv,K=5;for(const[x,n,ox,on,w]of A)for(let k=0;k<K;k++){const t=k/(K-1);P.push(x+ox*(w*t-1.6),lift(n),n+on*(w*t-1.6),1);D.push(2+t);nv++;}const c=A.length;for(let i=0;i<(shut?c:c-1);i++)for(let k=0;k<K-1;k++){const a=q0+i*K+k+1,b=q0+(i+1)%c*K+k+1;Q.push(a,a+1,b+1,b);}};
  {const Z=F.shore,A=[];Z.forEach((z,i)=>{if(z[1]<F.NJ+4||z[1]>3200)return;const r=R[z[2]],a=Z[max(0,i-5)],b=Z[min(Z.length-1,i+5)];let ox=b[1]-a[1],on=a[0]-b[0];const l=Math.hypot(ox,on)||1;ox=mix(ox/l,r.o[0],.5);on=mix(on/l,r.o[1],.5);A.push([z[0],z[1],ox,on,(8+13*noise3(r.u*.02,7.7,3)+7*noise3(r.u*.11,2.7,3))*(1+.45*r.bend)*(1+max(0,z[1]-900)*.0015)]);});band(A);}
  for(const[cx,cn,rr]of F.ROCKS){const A=[];for(let a=0;a<28;a++){const w=-a/28*2*PI,c=cos(w),s=sin(w);A.push([cx+c*rr*1.12,cn+s*rr*.78,c,s,4+rr*.5+5*noise3(cx+c*1.7,3.1,cn+s*1.7)]);}band(A,1);}
  F.foam=D;F.end=nv;F.turf=T;return nv;};
 // for the water: furthest point of the shore to the sea at n
 F.wx=n=>{if(!F.wm){const M_=F.wm=new Float32Array(1300).fill(-1e4);for(let i=0;i<F.shore.length-1;i++){const a=F.shore[i],b=F.shore[i+1];for(let k=0;k<=6;k++){const q=floor((mix(a[1],b[1],k/6)-F.N0)/2);if(q>=0&&q<1300)M_[q]=max(M_[q],mix(a[0],b[0],k/6));}}}return F.wm[clamp(floor((n-F.N0)/2),0,1299)];};
 F.inside=(x,n)=>x<F.wx(n)||F.ROCKS.some(r=>((x-r[0])/1.25)**2+((n-r[1])/.85)**2<r[2]*r[2]*.9);
 return F;})();
