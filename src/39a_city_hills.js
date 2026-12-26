// ---------- the mountains behind the city: a relief worn by running water, with cliffs and scree, on a grid of its own over the slopes that are ever seen ----------
CITY.hills=(()=>{
 const X0=-3096,Z0=-3400,C=8,NX=513,NZ=664,N=NX*NZ;
 // the plain slopes over the last streets
 const old=(x,z)=>{let h=CITY.H(x,z);const w=sstep(1000,2100,CITY.e(x,z));if(w>0&&CITY.d(x,z)>0){let r=0,a=1,f=.0022;for(let i=0;i<4;i++){const v=1-abs(2*noise3(x*f+11,i*3.7,z*f)-1);r+=a*v*v;a*=.52;f*=2.2;}h+=w*(r-.75)*260;}return h;};
 // the range before the water comes: a gentle foot, steep woods, a belt of cliffs, a craggy crest, and behind it the land falls away. [e, height]
 const PR=[[640,134],[840,205],[1010,290],[1180,425],[1400,650],[1520,765],[1640,1010],[1700,1085],[1800,1200],[1900,1300],[2060,1160],[2500,800],[3400,600],[9000,540]];
 const prof=e=>{let i=0;while(i<PR.length-2&&PR[i+1][0]<e)i++;const a=PR[i],b=PR[i+1],t=clamp((e-a[0])/(b[0]-a[0]));return mix(a[1],b[1],t);};
 const N3=(x,z,f,s)=>noise3(x*f+s,s*1.7+.5,z*f)-.5;
 const low=(x,z,d,h)=>{const k=sstep(-2370,-2470,z)*(1-sstep(80,300,d));return k>0?mix(h,3.2+(h-3.2)*.30,k):h;};   // the next headland beyond the spur lies low
 const raw=(x,z)=>{const e=CITY.e(x,z),d=CITY.d(x,z),n_=sstep(-1320,-1620,z)*sstep(20,190,d),h0=CITY.H(x,z)+(n_>0?n_*(64*N3(x,z,.0047,81)+24*N3(x,z,.0125,82)+9*N3(x,z,.031,83)):0),w=sstep(880,1260,e);if(w<=0||d<0)return d<0?h0:low(x,z,d,h0);
  const va=sstep(.30,.68,noise3(x*.00062+37,4.4,z*.00172+3)*.8+noise3(x*.0011+7,9.1,z*.0041)*.2),   // side valleys that part the range: 1 in the valley
   E=e+(300*N3(x,z,.00105,21)+330-1000*va)*sstep(860,1500,e)+190*N3(x,z,.0036,5)*sstep(700,1200,e),up=sstep(1100,1900,E),mid=sstep(760,1150,E)*(1-sstep(1500,1900,E));
  let h=(prof(E-26)+prof(E)+prof(E+26))/3;h*=1+(.62*N3(x,z,.0011,33)+.55*N3(x,z,.0026,34)+.17*exp(-((x+900)*(x+900)+(z+2650)*(z+2650))/1.1e6))*sstep(900,1700,e);h+=up*(170*N3(x,z,.0031,12)+80*N3(x,z,.0088,14))+w*(64*N3(x,z,.0062,8)+24*N3(x,z,.017,3))+mid*190*N3(x,z,.0024,17);
  {let r=0,a=1,f=.0052;for(let i=0;i<3;i++){const v=1-abs(2*noise3(x*f+11,i*3.7,z*f)-1);r+=a*v*v;a*=.5;f*=2.3;}h+=up*(r-.6)*70;}
  // towards the sea the range comes down in spurs
  const q=sstep(60,520,d),l=3.2+max(0,d-24)*(.68+.36*N3(x,z,.0017,51))+q*(150*N3(x,z,.0036,61)+56*N3(x,z,.0105,62)+18*N3(x,z,.028,63));h=max(3.2,h>l+44?l:smin(h,l,44));return low(x,z,d,mix(h0,h,w));};
 // the beds of hard limestone: below each a bench, then the wall. [bench, foot, edge, end] in the height of the layers, which dip a little and wave
 const BED=[[385,432,470,520],[575,660,775,870],[930,985,1065,1130],[1190,1225,1275,1330]],WALL=[62,190,130,84];
 const beds=(x,z,h)=>{const dip=(z-200)*.030+70*N3(x,z,.0016,71)+26*N3(x,z,.0071,72);let y=h+dip;for(let k=0;k<4;k++){const[a,b,c,d]=BED[k];if(y<=a||y>=d)continue;const s=sstep(.36,.60,noise3(x*.0023+k*9,k*3.1+.4,z*.0023)*.62+noise3(x*.0085+k*5,k*2.3,z*.0085)*.38);if(s<=0)continue;
   // the same rise from a to d, but most of it between b and c
   const H=d-a,g=(H-WALL[k])/((b-a)+(d-c)),t=y<b?a+(y-a)*g:y<c?a+(b-a)*g+(y-b)*WALL[k]/(c-b):d-(d-y)*g;y=mix(y,t,s);break;}return y-dip;};
 // the three winding roads over the last streets (39b_city_street.js draws their lamps and cars): the ground under them stays as it is
 const west=(z,e)=>{let a=-2200,b=-45;for(let i=0;i<24;i++){const m=(a+b)/2;CITY.e(m,z)>e?a=m:b=m;}return a;};
 const SERP=[[-820,1],[-60,-1],[700,1]].map(([z0,dir])=>Array.from({length:261},(_,i)=>{const u=i/260,z=z0+dir*150*Math.asin(.985*Math.sin(u*PI*4))/1.4;return[west(z,690+330*u),z];}));
 let T=null;const time={};
 const build=()=>{let t0=performance.now();const tick=k=>{const t=performance.now();time[k]=Math.round(t-t0);t0=t;};
  const h0=new Float32Array(N),h=new Float32Array(N),fix=new Uint8Array(N),keep=new Float32Array(N),serp=new Float32Array(N),lot=new Uint8Array(N),at=(x,z)=>max(0,min(NZ-1,Math.round((z-Z0)/C)))*NX+max(0,min(NX-1,Math.round((x-X0)/C)));
  // disc of radius r round a place: f(cell, distance)
  const disc=(x,z,r,f)=>{const i0=max(0,Math.ceil((x-r-X0)/C)),i1=min(NX-1,Math.floor((x+r-X0)/C)),j0=max(0,Math.ceil((z-r-Z0)/C)),j1=min(NZ-1,Math.floor((z+r-Z0)/C));for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const d=Math.hypot(X0+i*C-x,Z0+j*C-z);if(d<=r)f(j*NX+i,d);}};
  for(const P of SERP)for(const[x,z]of P)disc(x,z,120,(o,d)=>{serp[o]=max(serp[o],1-sstep(26,120,d));});
  {const P=CITY.plan(),hold=(x,z,a,b)=>disc(x,z,b,(o,d)=>{serp[o]=max(serp[o],1-sstep(a,b,d));});
   for(const q of P.lots)if(CITY.e(q.x,q.z)>610||q.z<-1230){const a=Math.hypot(q.w,q.d)*.5+7;hold(q.x,q.z,a,a+62);disc(q.x,q.z,a+9,o=>{lot[o]=1;});}
   for(const r of P.roads)r.p.forEach((p,i)=>{if(i%2===0&&(CITY.e(p.x,p.z)>610||p.z<-1230)){hold(p.x,p.z,r.w+7,r.w+52);disc(p.x,p.z,r.w+12,o=>{lot[o]=1;});}});}
  const foot=(e,z)=>max(sstep(662,770,e),sstep(-1300,-1420,z));   // north of the town the wild land begins at the sea
  for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X0+i*C,z=Z0+j*C,o=j*NX+i,e=CITY.e(x,z),d=CITY.d(x,z);h0[o]=h[o]=raw(x,z);keep[o]=foot(e,z)*sstep(8,70,d)*sstep(0,240,min(x-X0,z-Z0,X0+(NX-1)*C-x,Z0+(NZ-1)*C-z));fix[o]=d<12||(e<664&&z>-1310)||!i||!j||i===NX-1||j===NZ-1?1:0;}
  tick('height');
  const DI=[1,1,0,-1,-1,-1,0,1],DJ=[0,1,1,1,0,-1,-1,-1],OF=DI.map((a,k)=>DJ[k]*NX+a),LE=DI.map((a,k)=>Math.hypot(a,DJ[k])*C);
  // no hollow without a way out: flooded from the sea and the city upwards
  {const key=new Float32Array(N),id=new Int32Array(N),seen=new Uint8Array(N),from=new Int32Array(N).fill(-1);let m=0;
   const push=(o,k)=>{let i=m++;while(i){const p=i-1>>1;if(key[p]<=k)break;key[i]=key[p];id[i]=id[p];i=p;}key[i]=k;id[i]=o;},pop=()=>{const r=id[0],k=key[--m],o=id[m];let i=0;for(;;){let c=2*i+1;if(c>=m)break;if(c+1<m&&key[c+1]<key[c])c++;if(key[c]>=k)break;key[i]=key[c];id[i]=id[c];i=c;}key[i]=k;id[i]=o;return r;};
   for(let o=0;o<N;o++)if(fix[o]){seen[o]=1;const i=o%NX,j=o/NX|0;let edge=false;for(let k=0;k<8;k++){const a=i+DI[k],b=j+DJ[k];if(a>=0&&b>=0&&a<NX&&b<NZ&&!fix[b*NX+a])edge=true;}if(edge)push(o,h[o]);}
   while(m){const o=pop();for(let k=0;k<8;k++){const q=o+OF[k];if(q<0||q>=N||seen[q])continue;seen[q]=1;from[q]=o;if(h[q]<h[o]+.03*LE[k]){h[q]=mix(h[q],h[o],.3);let y=h[q],p=o;while(p>=0&&!fix[p]&&h[p]>y-.2){y-=.2;h[p]=y;p=from[p];}}push(q,h[q]);}}}   // a hollow is filled a little, the rest of it runs out through a gorge
  tick('flood');
  // hard and soft rock: K how fast water cuts in, S how steep a side can stand
  const K=new Float32Array(N),S=new Float32Array(N),jit=new Float32Array(N);{const R=rng(5150);for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X0+i*C,z=Z0+j*C,o=j*NX+i,a=noise3(x*.0032+40,3.1,z*.0032),b=noise3(x*.011,7.7,z*.011+9),hard=sstep(.42,.70,a*.65+b*.35);K[o]=mix(1.4,.5,hard);S[o]=mix(.62,1,max(sstep(690,1050,CITY.e(x,z)),.6*sstep(-1300,-1500,z)))*mix(.95,2.9,hard)*(1+.45*sstep(720,1080,h0[o]))*(.80+.40*noise3(x*.045,1.9,z*.045));jit[o]=R();}}
  tick('rock');
  const rec=new Int32Array(N),A=new Float32Array(N),st=new Int32Array(N),nd=new Int32Array(N+1),dn=new Int32Array(N),IT=14,K0=.0075;
  for(let it=0;it<IT;it++){
   for(let o=0;o<N;o++){rec[o]=o;if(fix[o])continue;let b=0;for(let k=0;k<8;k++){const q=o+OF[k],s=(h[o]-h[q])/LE[k]*(.82+.36*((jit[o]*(k*7+13)*1.37)%1));if(s>b){b=s;rec[o]=q;}}}
   // order from the outlets upwards
   nd.fill(0);for(let o=0;o<N;o++)if(rec[o]!==o)nd[rec[o]+1]++;for(let o=0;o<N;o++)nd[o+1]+=nd[o];{const w=nd.slice();for(let o=0;o<N;o++)if(rec[o]!==o)dn[w[rec[o]]++]=o;}
   let m=0,q=0;for(let o=0;o<N;o++)if(rec[o]===o)st[m++]=o;while(q<m){const o=st[q++];for(let i=nd[o];i<nd[o+1];i++)st[m++]=dn[i];}
   A.fill(1);for(let i=m-1;i>=0;i--){const o=st[i],r=rec[o];if(r!==o)A[r]+=A[o];}
   for(let i=0;i<m;i++){const o=st[i],r=rec[o];if(r===o)continue;const F=K0*K[o]*sqrt(A[o])*C/Math.hypot((o%NX-r%NX)*C,((o/NX|0)-(r/NX|0))*C);h[o]=(h[o]+F*h[r])/(1+F);}
   // the sides slide until they can stand
   for(let j=1;j<NZ-1;j++)for(let i=1;i<NX-1;i++){const o=j*NX+i;if(fix[o])continue;const s=S[o]*C;h[o]=min(h[o],h[o-1]+s,h[o-NX]+s,h[o-NX-1]+s*1.414,h[o-NX+1]+s*1.414);}
   for(let j=NZ-2;j>0;j--)for(let i=NX-2;i>0;i--){const o=j*NX+i;if(fix[o])continue;const s=S[o]*C;h[o]=min(h[o],h[o+1]+s,h[o+NX]+s,h[o+NX+1]+s*1.414,h[o+NX-1]+s*1.414);}}
  tick('water');
  for(let o=0;o<N;o++){if(keep[o]>0&&h[o]>300){const x=X0+(o%NX)*C,z=Z0+(o/NX|0)*C,y=h[o]=beds(x,z,h[o]),k=sstep(620,1050,y);if(k>0){let r=0,a=1,f=.0105;for(let i=0;i<3;i++){const v=1-abs(2*noise3(x*f+31,i*4.1+y*.004,z*f)-1);r+=a*v*v;a*=.55;f*=2.1;}h[o]+=k*((r-.95)*40+46*N3(x,z,.0061,91)+20*N3(x,z,.021,92));{const T_=1120+330*N3(x,z,.0017,93)+90*N3(x,z,.0052,94);if(h[o]>T_)h[o]=T_+(h[o]-T_)*.50;}}}h[o]=mix(h0[o],h[o],keep[o]);if(serp[o]>0)h[o]=mix(h[o],old(X0+(o%NX)*C,Z0+(o/NX|0)*C),serp[o]);}
  tick('beds');
  // ---- roads: three along the slope, others that climb from one to the next in hairpins. They look for their way on the evened slope and are cut into the ground
  const box=(a,r)=>{const t=new Float32Array(N),o_=new Float32Array(N);for(let j=0;j<NZ;j++){let s=0;for(let i=-r;i<=r;i++)s+=a[j*NX+max(0,i)];for(let i=0;i<NX;i++){t[j*NX+i]=s/(2*r+1);s+=a[j*NX+min(NX-1,i+r+1)]-a[j*NX+max(0,i-r)];}}
   for(let i=0;i<NX;i++){let s=0;for(let j=-r;j<=r;j++)s+=t[max(0,j)*NX+i];for(let j=0;j<NZ;j++){o_[j*NX+i]=s/(2*r+1);s+=t[min(NZ-1,j+r+1)*NX+i]-t[max(0,j-r)*NX+i];}}return o_;};
  const smooth=box(box(h,4),3),bil=(A_,x,z)=>{const a=clamp((x-X0)/C,0,NX-1.001),b=clamp((z-Z0)/C,0,NZ-1.001),i=a|0,j=b|0,u=a-i,v=b-j,o=j*NX+i;return(A_[o]*(1-u)+A_[o+1]*u)*(1-v)+(A_[o+NX]*(1-u)+A_[o+NX+1]*u)*v;};
  const up=(x,z)=>{const E=14,a=(bil(smooth,x+E,z)-bil(smooth,x-E,z))/(2*E),b=(bil(smooth,x,z+E)-bil(smooth,x,z-E))/(2*E),l=Math.hypot(a,b)||1e-6;return[a/l,b/l,l];};
  const roads=[],R=rng(8812),cellAt=(x,z)=>max(0,min(NZ-1,Math.round((z-Z0)/C)))*NX+max(0,min(NX-1,Math.round((x-X0)/C))),out=(x,z)=>x<X0+260||x>880||z<Z0+260||z>Z0+NZ*C-200||CITY.d(x,z)<34||(CITY.e(x,z)<668&&z>-1350)||lot[cellAt(x,z)]>0;
  // hairpin roads and the long ones: q(x,z,s) = height wanted there
  const add=(P,w,kind)=>{for(let k=0;k<3;k++)P=P.map((p,i)=>i&&i<P.length-1?[(P[i-1][0]+2*p[0]+P[i+1][0])/4,(P[i-1][1]+2*p[1]+P[i+1][1])/4]:p);if(P.length<20)return null;
   let y=P.map(p=>bil(h,p[0],p[1]));for(let k=0;k<14;k++)y=y.map((v,i)=>i&&i<y.length-1?(y[i-1]+2*v+y[i+1])/4:v);let s=0;const L=P.map((p,i)=>{if(i)s+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1],y[i]-y[i-1]);const a=P[max(0,i-1)],b=P[min(P.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return{x:p[0],z:p[1],y:y[i],s,tx:(b[0]-a[0])/l,tz:(b[1]-a[1])/l};});const r={p:L,w,kind,len:s};roads.push(r);return r;};
  const again=(P,x,z)=>{for(let i=P.length-14;i>=0;i-=2)if(Math.hypot(P[i][0]-x,P[i][1]-z)<11)return true;return false;};
  const along=(x,z,dir,want,n)=>{const P=[];let vx=0,vz=0;for(let i=0;i<n;i++){if((out(x,z)&&i>30)||again(P,x,z))break;P.push([x,z]);const[ux,uz,l]=up(x,z),e=clamp((want(x,z,i*7)-bil(smooth,x,z))/max(.16,l)/34,-1.1,1.1);let a=-uz*dir+ux*e,b=ux*dir+uz*e;const m=Math.hypot(a,b);a/=m;b/=m;vx=i?vx*.72+a*.28:a;vz=i?vz*.72+b*.28:b;const k=7/(Math.hypot(vx,vz)||1);x+=vx*k;z+=vz*k;}return P;};
  const climb=(x,z,dir,y1,leg,grade)=>{const P=[];let l=leg*.5;for(let n=0;n<1400&&bil(smooth,x,z)<y1&&!(out(x,z)&&n>30);n++){if(again(P,x,z))break;P.push([x,z]);const[ux,uz,g]=up(x,z);if(g<.10&&n>20)break;const q=clamp(grade/g,.06,.9),c=sqrt(1-q*q);x+=(-uz*dir*c+ux*q)*7;z+=(ux*dir*c+uz*q)*7;l-=7;
    if(l<0){const[ax,az]=up(x,z),r=12.5,cx=x+ax*r,cz=z+az*r;for(let k=1;k<=6;k++){const f=k/6*PI,A0=-cos(f),B0=sin(f)*dir;x=cx+(ax*A0-az*B0)*r;z=cz+(az*A0+ax*B0)*r;P.push([x,z]);}dir=-dir;l=leg*(.72+.56*R());}}return P;};
  const find=(z,y)=>{let a=-2600,b=-700;for(let x=b;x>a;x-=6)if(bil(smooth,x,z)>y)return x;return a;};
  const wave=(y,a,k)=>(x,z,s)=>y+a*sin(z*.0021+k)+a*.5*sin(z*.0057+k*3);
  const lotS=box(Float32Array.from(lot),8),lowW=wave(292,13,1);   // where the last houses of the town reach up, the road goes round above them
  const low=add(along(find(1250,292),1250,1,(x,z,s)=>lowW(x,z,s)+150*bil(lotS,x,z),1500),4.2,'low'),mid=add(along(find(1050,412),1050,1,wave(408,20,2.2),1500),4,'mid'),high=add(along(find(760,612),760,1,wave(606,16,4),1150),3.6,'high');
  for(const[z,y0,y1,dir,leg]of[[430,300,410,1,215],[-560,298,408,-1,230],[-1240,294,406,1,190],[60,432,600,-1,205],[-880,430,598,1,220]])add(climb(find(z,y0),z,dir,y1,leg,.085),3.6,'climb');
  // on the spur by the sea the upper streets of the town go on as lanes, two climb from the shore
  const findz=(x,y)=>{for(let z=-1500;z>-3000;z-=6)if(bil(smooth,x,z)>y&&!lot[cellAt(x,z)])return z;return-1700;},spur=CITY.plan().roads.filter(r=>r.p[0].x>100&&r.p[0].z<-1500);
  for(const r of spur){const q=r.p[0];add(along(q.x+8,q.z,1,wave(bil(h,q.x,q.z),4,q.z*.01),190),2.8,'lane');}
  add(climb(560,findz(560,16),-1,205,170,.10),2.7,'lane');add(climb(250,findz(250,150),1,262,190,.10),2.7,'lane');
  add(climb(find(240,622),240,1,985,175,.115),3.2,'pass');add(climb(find(-330,618),-330,-1,900,160,.12),3.0,'pass');
  // cut and fill
  const near=new Float32Array(N).fill(1e3),ny=new Float32Array(N);for(const r of roads)for(const p of r.p)disc(p.x,p.z,26,(o,d)=>{if(d<near[o]){near[o]=d;ny[o]=p.y;}});
  for(let o=0;o<N;o++)if(near[o]<26)h[o]=mix(h[o],ny[o],1-sstep(7,25,near[o]));
  for(const P of SERP)for(const[x,z]of P)disc(x,z,26,(o,d)=>{near[o]=min(near[o],d);});
  tick('roads');
  // ---- houses: villas on terraces along the roads, villages where the ground makes a spur or a landing place. Each looks down the slope
  const houses=[],cell=new Map(),ck=(x,z)=>((x+4000)/24|0)*1024+((z+4000)/24|0),free=(x,z,r)=>{for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of cell.get(ck(x+i*24,z+j*24))||[])if(Math.hypot(q.x-x,q.z-z)<(r+q.r)*.5)return false;return true;};
  const put=q=>{houses.push(q);const k=ck(q.x,q.z);(cell.get(k)||cell.set(k,[]).get(k)).push(q);};
  const nearRoad=(x,z)=>{const i=Math.round((x-X0)/C),j=Math.round((z-Z0)/C);return i<0||j<0||i>=NX||j>=NZ?0:near[j*NX+i];};
  const villa=(x,z,kind=0)=>{if(CITY.d(x,z)<18||lot[cellAt(x,z)]||(CITY.e(x,z)<664&&z>-1330)||nearRoad(x,z)<11)return;const[ux,uz,g]=up(x,z);if(g>(kind?1.1:.70))return;const big=R(),w=kind?7+R()*6:12+big*13,d=kind?7+R()*4:9+big*5,hh=kind?6+R()*7:4.5+R()*3.6,r=kind?Math.max(w,d)+.5:w+13;if(!free(x,z,r))return;
   put({x,z,y:bil(h,x,z),r,w,d,h:hh,rot:Math.atan2(-ux,-uz)+(R()-.5)*(kind?.9:.5),kind,g,s:R(),t:R(),pool:!kind&&big>.35&&R()<.62?1:0});};
  const serpR=SERP.map(P=>{let s=0;return P.map((p,i)=>{if(i)s+=Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1]);const a=P[max(0,i-1)],b=P[min(260,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return{x:p[0],z:p[1],s,tx:(b[0]-a[0])/l,tz:(b[1]-a[1])/l};});});
  // villages: [x, z, radius, houses]
  const VIL=CITY.hills.VIL.map(([x,z,r,n])=>({x,z,r,n}));
  for(const v of VIL){v.y=bil(h,v.x,v.z);{const[ux,uz]=up(v.x,v.z);v.rot=Math.atan2(-ux,-uz)+.35;}put({x:v.x,z:v.z,r:26,y:v.y,kind:2});for(let i=0,k=houses.length;i<v.n*30&&houses.length-k<v.n;i++){const a=R()*TAU,q=v.r*Math.pow(R(),.62);villa(v.x+cos(a)*q,v.z+sin(a)*q,1);}}
  const line=p=>p.map((q,i)=>{const a=p[max(0,i-1)],b=p[min(p.length-1,i+1)],l=Math.hypot(b.x-a.x,b.z-a.z)||1;return{x:q.x,z:q.z,tx:(b.x-a.x)/l,tz:(b.z-a.z)/l};});
  for(const L of[...roads.map(r=>[r.p,r.kind]),...serpR.map(p=>[p,'serp']),...spur.map(r=>[line(r.p.filter(p=>p.z<-1500)),'lane'])]){const[P,kind]=L,dens=kind==='low'?.92:kind==='lane'?1.0:kind==='serp'?.95:kind==='mid'?.72:kind==='climb'?.62:kind==='high'?.42:.10;
   for(let i=4,s=0;i<P.length-4;i++){s+=Math.hypot(P[i].x-P[i-1].x,P[i].z-P[i-1].z);if(s<9)continue;s=0;const c=noise3(P[i].x*.0046+3,kind.length*2.7,P[i].z*.0046);if(R()>dens*sstep(kind==='lane'?.24:.30,.58,c)*1.15)continue;const side=R()<.5?-1:1,o=side*(18+R()*R()*(kind==='low'||kind==='serp'?78:46));villa(P[i].x-P[i].tz*o+(R()-.5)*8,P[i].z+P[i].tx*o+(R()-.5)*8);}}
  // the coast in the north: a few houses more, in groups, woods between them
  for(let i=0;i<2600;i++){const x=-260+R()*1130,z=-1500-R()*1560,y=bil(h,x,z),c=noise3(x*.0088+3,1.7,z*.0088)*.7+noise3(x*.021+8,4.7,z*.021)*.3;if(y<5||y>300||c<.52+y*.0004)continue;villa(x,z);}
  for(const q of houses)if(!q.kind&&q.z<-1330&&q.g<.62&&R()<.055)q.kind=3;   // here and there a house of flats
  for(let i=houses.length-1;i>=0;i--)if(houses[i].kind===2)houses.splice(i,1);for(const v of VIL)disc(v.x,v.z,24,(o,d)=>{if(near[o]>=9)h[o]=mix(h[o],v.y,(1-sstep(13,24,d))*.85);});
  // each stands on a terrace of its own
  for(const q of houses){const r=q.kind?7:12;disc(q.x,q.z,r+9,(o,d)=>{if(near[o]<9)return;h[o]=mix(h[o],q.y,(1-sstep(r,r+9,d))*(q.kind?.5:.8));});}
  tick('houses');
  // ---- lamps [x,y,z,radius,strength,tone]: along the roads on the side of the valley, round the houses
  const lamps=[];for(const r of roads){const P=r.p,st=r.kind==='pass'?74:r.kind==='high'?46:r.kind==='lane'?31:36;let nx=st*.5;for(let i=1;i<P.length;i++)if(P[i].s>=nx){nx+=st;const p=P[i],[ux,uz]=up(p.x,p.z),sd=(-p.tz*ux+p.tx*uz)>0?-1:1,o=sd*(r.w+1.2);lamps.push([p.x-p.tz*o,p.y+6.2,p.z+p.tx*o,.34,r.kind==='pass'?.8:1,0]);}}
  const own=lamps.length;for(const q of houses){const c=cos(q.rot),s_=sin(q.rot),P=(a,b,y)=>[q.x+c*a+s_*b,q.y+y,q.z-s_*a+c*b];if(q.kind===3)for(const a of[-.5,.5])lamps.push([...P(q.w*a,q.d*.5+4,3.4),.26,.9,0]);else if(q.kind){if(R()<.62)lamps.push([...P(q.w*.6,q.d*.6,3.4),.24,.75,R()<.8?0:1]);}else for(let i=0;i<2;i++)lamps.push([...P((i-.5)*(q.w+4),q.d*.5+5,2.2),.20,.8,1,1]);}   // the last mark: only its light on the ground counts, the lamp itself stands with the villa
  // ---- light on the ground, once for all: moon with the shadows of the ridges, the city from below, the lamps
  const n_=new Float32Array(N*2),moon=new Float32Array(N),glow=new Float32Array(N),lit=new Float32Array(N),mo=V.norm([.60,.215,-.77]),wide=box(box(h,6),5),fine=box(h,2);
  for(let j=1;j<NZ-1;j++)for(let i=1;i<NX-1;i++){const o=j*NX+i,a=(h[o-1]-h[o+1])/(2*C),b=(h[o-NX]-h[o+NX])/(2*C),l=Math.hypot(a,1,b);n_[o*2]=a/l;n_[o*2+1]=b/l;}
  {// the moon: a step towards it for every cell in turn, from the side it stands on: what the cell before sees of it, this one sees too
   const top=new Float32Array(N).fill(-1e4),sx=mo[0]/-mo[2],rise=mo[1]/-mo[2]*C;   // one row to the north: sx columns east, the ray climbs by rise
   for(let j=1;j<NZ;j++)for(let i=0;i<NX;i++){const q=i+sx,k=min(NX-2,q|0),u=min(1,q-k),p=(j-1)*NX+k,o=j*NX+i,sh=max(top[p],h[p])*(1-u)+max(top[p+1],h[p+1])*u-rise;top[o]=sh;moon[o]=1-sstep(-7,9,sh-h[o]);}}
  {const Q=[];for(let z=-1150;z<760;z+=190)Q.push([-250,46,z,1],[-620,96,z,.42]);for(let x=-150;x<420;x+=190)Q.push([x,30,900,.8]);
   for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const o=j*NX+i;if(h[o]<20)continue;const x=X0+i*C,z=Z0+j*C,a=n_[o*2],b=n_[o*2+1],c=sqrt(max(0,1-a*a-b*b));let s=0;for(const q of Q){const dx=q[0]-x,dy=q[1]-h[o],dz=q[2]-z,l2=dx*dx+dy*dy+dz*dz+9000,l=sqrt(l2);s+=max(0,(dx*a+dy*c+dz*b)/l+.22)/1.22*q[3]/l2;}glow[o]=s*5.2e4;}}
  for(const[x,y,z,r,k]of lamps){const R_=y-bil(h,x,z)>4.5?17:11;disc(x,z,R_*2.2,(o,d)=>{lit[o]+=k*exp(-d*d/(R_*R_))*(R_>12?1:1.2);});}
  // the winding roads of 39b have their lamps too
  for(const P of serpR){let nx=0;for(const p of P)if(p.s>=nx){nx+=19;disc(p.x,p.z,34,(o,d)=>{lit[o]+=.62*exp(-d*d/230);});}}
  const cav=new Float32Array(N);for(let o=0;o<N;o++)cav[o]=clamp(.5+(h[o]-fine[o])/26+(h[o]-wide[o])/150,0,1);
  const ex=new Uint8Array(N);for(let o=0;o<N;o++){const x=X0+(o%NX)*C,z=Z0+(o/NX|0)*C;ex[o]=((keep[o]===0&&serp[o]===0&&near[o]>=26)||serp[o]===1)&&(CITY.e(x,z)<990||abs(old(x,z)-h[o])<.02)?1:0;}
  tick('light');
  return{h,h0,A,keep,time,roads,near,bil,up,smooth,houses,lamps:lamps.filter(l=>!l[6]),VIL,ex,n:n_,moon,glow,lit,cav};};
 return{X0,Z0,C,NX,NZ,raw,old,SERP,VIL:[[-1112,-840,60,78],[-488,-2072,56,64],[-8,-2248,44,40],[760,-2110,70,64]],make:()=>T||=build(),
  // height of the ground: where nothing was changed exactly as before
  H:(x,z)=>{const t=T||=build(),a=(x-X0)/C,b=(z-Z0)/C;if(a<0||b<0||a>=NX-1||b>=NZ-1)return raw(x,z);const o=(b|0)*NX+(a|0);return t.ex[o]&t.ex[o+1]&t.ex[o+NX]&t.ex[o+NX+1]?old(x,z):t.bil(t.h,x,z);}};
})();
// ---- how it is drawn: the maps of the relief and its light, two tiles of detail (woods from above, a face of limestone), both with smaller copies for the distance, so that nothing glitters
CITY.hills.GL=`uniform sampler2D uHA,uHB,uTW,uTR;uniform vec4 uHx;
 // the land beyond the last houses. al: its colour, returned: the light that comes back from it
 vec3 wild(vec3 P,vec3 vn,float fw,vec3 moon,float near_){
  vec2 q=(P.xz-uHx.xy)*uHx.zw,ed=smoothstep(vec2(0.),vec2(.03),q)*smoothstep(vec2(0.),vec2(.03),1.-q);float in_=ed.x*ed.y;
  // the edges of ribs and gullies are ragged, not drawn with a ruler: where the relief is read wanders by some metres
  vec2 qa=q+((vec2(n2(P.xz*.019+3.),n2(P.xz*.019+57.))-.5)*34.+(vec2(n2(P.xz*.061+13.),n2(P.xz*.061+71.))-.5)*13.)*uHx.zw*smoothstep(150.,300.,P.y);
  vec4 A=mix(vec4(vn.x*.5+.5,vn.z*.5+.5,.5,.6),texture(uHA,clamp(qa,.001,.999)),in_),B=texture(uHB,clamp(q,.001,.999))*in_;
  vec3 b=vec3(A.x*2.-1.,0.,A.y*2.-1.);b.y=sqrt(max(.02,1.-dot(b.xz,b.xz)));b=normalize(b);float cav=A.z*2.-1.,flow=B.z,h=P.y;
  // faces of rock, seen from the side
  float ax=smoothstep(.36,.64,abs(b.x)/(abs(b.x)+abs(b.z)+1e-4)),fl=smoothstep(.70,.90,b.y);const float top=.85;vec4 r=mix(texture(uTR,vec2(P.x,P.y)/384.),texture(uTR,vec2(P.z,P.y)/384.+.37),ax);
  // the upright clefts of the tile alone comb a wall like fur: a second copy, lying on its side, crosses them (top: how much of it)
  {vec4 b_=mix(texture(uTR,vec2(P.y,-P.x)/430.+.3),texture(uTR,vec2(P.y,-P.z)/430.+.7),ax),a_=texture(uTR,(R2*P.xz)/300.+.13),c_=texture(uTR,vec2(P.z,-P.x)/390.+.57);b_.xy=vec2(1.-b_.y,b_.x);c_.xy=vec2(1.-c_.y,c_.x);
   b_=mix(r,b_,.62*top);b_.xyz=clamp((b_.xyz-.5)*(1.+.35*top)+.5,0.,1.);a_=mix(a_,c_,.5*top);a_.xyz=clamp((a_.xyz-.5)*(1.+.35*top)+.5,0.,1.);r=mix(b_,a_,fl);}
  if(fw<2.){vec4 s=mix(texture(uTR,vec2(P.x,P.y)/83.+.2),texture(uTR,vec2(P.z,P.y)/83.+.6),ax);r=mix(r,vec4(mix(r.xy,s.xy,.5),r.z*(.45+.9*s.z),r.w),1.-smoothstep(.5,2.,fw));}
  // woods and low scrub, seen from above
  vec4 w=texture(uTW,P.xz/512.),w2=texture(uTW,(R2*P.xz)/214.+.31);
  float n1=n2(P.xz*.0061+41.),n2_=n2(P.xz*.021+4.),n3_=n2(P.xz*.067+11.);
  float slope=.735-b.y-.15*(1.-smoothstep(230.,600.,h))*(.55+.9*n1),rk=smoothstep(-.06,.09,slope+(r.z-.52)*.42+(n2_-.5)*.16-.12*flow+.05*smoothstep(700.,1100.,h));
  rk=max(rk,smoothstep(.64,.80,n2_*.55+n3_*.45+.18*smoothstep(500.,1200.,h)+(w2.w-.5)*.14)*smoothstep(.94,.80,b.y)*.80);   // slabs of bare stone on the open slope
  float lawn=smoothstep(.10,.42,B.y)*(1.-smoothstep(.72,.60,b.y)),dens=n1*.55+n2_*.30+n3_*.15+.20*flow-.10*cav-.30*smoothstep(620.,1080.,h)-.07*smoothstep(260.,60.,h)-.22*lawn,wd=smoothstep(.40,.50,dens+(w.z-.45)*.10)*(1.-rk);
  // colours: pale limestone with rust and dark stains, green on its ledges; pines and oaks; macchia and dry grass
  vec3 st=mix(vec3(.205,.190,.175),vec3(.430,.395,.345),smoothstep(.25,.80,r.z+(n2_-.5)*.25));st=mix(st,vec3(.36,.255,.165),smoothstep(.55,.80,n2(vec2(P.x+P.z,P.y*2.2)*.013+7.))*.45);st*=(.42+1.05*r.z)*mix(.62,.88,smoothstep(280.,820.,h));st=mix(st,vec3(.034,.044,.024),r.w*.85);
  // the beds of the limestone run across the slope: each of its own thickness and tone, a shaded joint at its foot with some green in it
  {float hb=h+.03*P.z+44.*(n2(P.xz*.0037+9.)-.5)+11.*(n2_-.5)+3.*(n3_-.5),y=hb/30.+1.5*n2(vec2(hb*.0095,3.5))+.35*(n2(vec2(hb*.05,P.x*.004+P.z*.004))-.5),w_=max(fwidth(y),1e-3),f=fract(y),k=(1.-smoothstep(.22,.62,w_))*smoothstep(.95,.80,b.y)*(.62+.38*smoothstep(.34,.60,n2(P.xz*.0083+vec2(h*.004,27.))))*.85;
   int id=int(floor(y));float jn=max(smoothstep(.20+w_,.04,f),smoothstep(1.-w_-.02,1.,f)),tn=mix(.74,1.26,h12(ivec2(id+40,5)))*mix(.86,1.14,h12(ivec2(id/4+40,9)));st*=mix(1.,mix(tn,.90,jn)*(1.-.52*jn),k);st=mix(st,vec3(.030,.040,.022),k*jn*.45*smoothstep(.45,.62,n2(P.xz*.047+f)));}
  float g1=n2(P.xz*.041+17.),g2=n2(P.xz*.115+29.);vec3 tr=mix(vec3(.011,.021,.014),vec3(.040,.054,.023),clamp(w.w*.45+n3_*.35+g2*.35-.08,0.,1.))*(.24+1.50*w.z)*(.55+.50*g1+.45*g2);
  vec3 op=mix(vec3(.052,.056,.031),vec3(.128,.110,.066),smoothstep(.35,.75,n3_*.55+n1*.45));op=mix(op,vec3(.024,.034,.018),smoothstep(.30,.62,w2.z)*.80)*(.55+.75*mix(.5,w2.w,.8));op=mix(op,vec3(.060,.068,.036)*(.8+.4*w2.w),lawn*.6);
  // old terraces near the houses: a wall of dry stone, above it a strip of garden, vines or olives
  float tz=smoothstep(.40,.58,n2(P.xz*.0115+63.)*.7+n2_*.3)*smoothstep(.97,.93,b.y)*smoothstep(.66,.76,b.y)*(1.-smoothstep(330.,420.,h))*(1.-rk)*in_*smoothstep(.98,.55,B.w),tw=0.;
  if(tz>.01){float y=h/5.4+(n1-.5)*2.2+(n2_-.5)*1.1,f=fract(y),w_=max(fwidth(y),1e-3),far=smoothstep(.20,.52,w_);tw=mix(smoothstep(0.,w_+.04,f)*smoothstep(.34+w_,.34,f)*smoothstep(.25,.50,n2(vec2(P.x*.043+floor(y)*3.1,P.z*.043))),.26,far);float row=mix(.5,n2(vec2(P.x+P.z*.4,floor(y)*7.)*.22),1.-smoothstep(.8,2.4,fw));
   vec3 tg=mix(vec3(.030,.042,.021),vec3(.082,.080,.044),row)*(.75+.5*n3_);op=mix(op,mix(tg,vec3(.225,.200,.165)*(.7+.6*n3_),tw),tz);wd*=1.-tz*.85;}
  vec3 al=mix(mix(op,tr,wd),st,rk);
  vec3 t=mix(vec3(1.,0.,0.),vec3(0.,0.,1.),ax),nr=mix((r.x*2.-1.)*t*1.25+vec3(0.,(r.y*2.-1.)*1.25,0.),vec3(r.x*2.-1.,0.,r.y*2.-1.)*1.1,fl),nw=vec3(w.x*2.-1.,0.,w.y*2.-1.)*wd*.85+vec3(w2.x*2.-1.,0.,w2.y*2.-1.)*(1.-wd)*.5;
  vec3 n=normalize(b+nr*rk+nw*(1.-rk));
  // light: the sky, less of it in the clefts; the moon where no ridge stands before it; the town below, its lamps and those of the slope itself
  float ao=clamp(.58+.78*cav,.26,1.2);vec3 up=D(38.,58.,122.)*1.15,ea=D(52.,66.,124.)*.5;
  vec3 L=mix(ea,up,n.y*.5+.5)*ao*1.05;
  float mo=max(0.,dot(n,moon)*1.25-.05)*A.w;L+=vec3(.250,.295,.420)*mo*(.45+.55*ao);
  float g=B.x*B.x*.62;L+=vec3(1.,.66,.42)*g*(.26+.62*max(0.,dot(n,normalize(vec3(.92,-.10,.30)))))*(.45+.55*ao);
  L+=vec3(1.,.66,.36)*B.y*B.y*1.55*(.5+.5*max(n.y,0.));
  // the haze over the town shines too: it reaches the flanks that see neither lamps nor moon
  L+=vec3(.098,.074,.072)*exp(-h/900.)*(.35+.65*ao)*(1.-smoothstep(.0,.22,g))*rk*in_;
  return al*L;}
`;
CITY.hills.uni=()=>{const H=CITY.hills;if(H.u)return H.u;
 const off=['drawArrays','generateMipmap'].filter(k=>Object.prototype.hasOwnProperty.call(gl,k)).map(k=>{const f=gl[k];delete gl[k];return[k,f];});   // peekScene (62) takes these away while it looks at a scene: here they are needed all the same
 const T=H.make(),{NX,NZ,X0,Z0,C}=H,N=NX*NZ,a=new Uint8Array(N*4),b=new Uint8Array(N*4),q=v=>max(0,min(255,Math.round(v*255)));
 for(let o=0;o<N;o++){const i=o*4;a[i]=q(T.n[o*2]*.5+.5);a[i+1]=q(T.n[o*2+1]*.5+.5);a[i+2]=q(T.cav[o]);a[i+3]=q(T.moon[o]);b[i]=q(sqrt(T.glow[o]/.62));b[i+1]=q(sqrt(min(1,T.lit[o]/1.55)));b[i+2]=q(Math.log2(T.A[o])/15);b[i+3]=q(T.near[o]/64);}
 const ext=gl.getExtension('EXT_texture_filter_anisotropic'),an=k=>{gl.generateMipmap(gl.TEXTURE_2D);if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,k);},map=d=>{const t=tex2D(NX,NZ,gl.RGBA8,{mips:true});gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,NX,NZ,gl.RGBA,gl.UNSIGNED_BYTE,d);an(4);return t;};
 // tiles that repeat without a seam: drawn once
 const P=`in vec2 uv;layout(location=0)out vec4 o;
  vec2 ph(ivec2 c,ivec2 n){return h22(ivec2((c.x%n.x+n.x)%n.x,(c.y%n.y+n.y)%n.y)+ivec2(n.x*7,n.y*13));}
  float pn(vec2 p,ivec2 n){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);ivec2 k=ivec2(i);return mix(mix(ph(k,n).x,ph(k+ivec2(1,0),n).x,f.x),mix(ph(k+ivec2(0,1),n).x,ph(k+ivec2(1,1),n).x,f.x),f.y);}
  float pq(vec2 u,int a,int b){return pn(u*vec2(a,b),ivec2(a,b));}`;
 const WOOD=P+`vec2 cr(vec2 p,int n){ivec2 i=ivec2(floor(p));vec2 f=p-floor(p),b=vec2(0.,.5);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 e=ph(i+ivec2(x,y),ivec2(n)),d=f-vec2(x,y)-.08-.84*e;float r=.40+.42*fract(e.x*7.3+e.y*3.1),q=1.-dot(d,d)/(r*r);if(q>0.){float h=sqrt(q)*(.40+r*.78);if(h>b.x)b=vec2(h,fract(e.x*13.7+e.y*5.1));}}return b;}
  float H(vec2 u,out float id){vec2 v=u+(vec2(pq(u,90,90),pq(u+.37,90,90))-.5)*.006,a=cr(v*64.,64),b=cr(v*116.+.4,116);b.x*=.60;id=a.x>b.x?a.y:b.y;float h=max(a.x,b.x);return h*(.80+.40*pq(u,300,300));}
  void main(){float id,k,e=1./1024.,h=H(uv,id),x=H(uv+vec2(e,0.),k),y=H(uv+vec2(0.,e),k);vec2 g=vec2(x-h,y-h)*7.;g/=sqrt(1.+dot(g,g));o=vec4(-g*.5+.5,h,id);}`;
 const ROCK=P+`float led;
  // how far the wall stands out: broad pillars parted by clefts, thick beds of uneven height that jump a little from one to the next, ledges, rough stone
  float V(vec2 u,int a,int b){float v=1.-abs(pq(u,a,b)*2.-1.);return v*v*v;}
  float R(vec2 u){vec2 w=u+.020*(vec2(pq(u,5,6),pq(u+.3,6,5))-.5)+.010*(vec2(pq(u,17,19),pq(u+.6,19,17))-.5);float y=w.y*11.+1.7*pq(w+.2,3,4)+.8*pq(w,9,11),f=fract(y),k=floor(y),bed=smoothstep(.50,.80,pq(w+k*.17,7,3)*.7+pq(w+k*.31,19,4)*.3);
   led=smoothstep(.20,.03,f)*bed;vec2 s=w+vec2(k*.023,0.);
   float m1=smoothstep(.36,.64,pq(w+.7,5,4)),m2=smoothstep(.40,.66,pq(w+.23,9,7));return f*bed*2.0-2.9*V(s,14,3)*(.35+.95*m1)-2.0*V(s+.1,33,8)*(.25+1.1*m2*(1.-.5*m1))-1.0*V(w+.4,74,18)*(1.-.8*m2)+7.5*pq(w,7,3)+2.7*pq(w,21,13)+1.7*pq(w,43,33)+1.15*pq(u,89,74)+.75*pq(u,178,160)+.45*pq(u,330,310);}
  void main(){float e=1./1024.,h=R(uv),l=led,x=R(uv+vec2(e,0.)),y=R(uv+vec2(0.,e));vec2 g=vec2(x-h,y-h)*1.15;g/=sqrt(1.+dot(g,g));
   float lo=0.;for(int i=0;i<8;i++){float a=float(i)*.7854;lo+=R(uv+vec2(cos(a),sin(a))*.010);}float oc=clamp(.60+(h-lo/8.)*.17,0.,1.);
   float str=pq(uv+.01*pq(uv,20,20),70,8)*.6+pq(uv,160,16)*.4,dark=smoothstep(.55,.80,pq(uv,14,4)*.70+str*.30);float l2=0.;for(int i=0;i<8;i++){float a=float(i)*.7854+.3;l2+=R(uv+vec2(cos(a),sin(a))*.028);}float tone=(oc+clamp((h-l2/8.)*.075,-.22,.22))*(.80+.30*str)*(1.-.40*dark)*(.72+.56*pq(uv,24,21))*(.80+.40*pq(uv+.3,57,47));
   o=vec4(-g*.5+.5,clamp(tone,0.,1.),l*smoothstep(.42,.66,pq(uv,64,60))*.9);}`;
 const fb0=gl.getParameter(gl.FRAMEBUFFER_BINDING),vp=gl.getParameter(gl.VIEWPORT),dt=gl.isEnabled(gl.DEPTH_TEST),bl=gl.isEnabled(gl.BLEND),sc=gl.isEnabled(gl.SCISSOR_TEST),fb=gl.createFramebuffer(),n=1024;gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.SCISSOR_TEST);
 const tile=(name,src)=>{const t=tex2D(n,n,gl.RGBA8,{mips:true,repeat:true});gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.drawBuffers([gl.COLOR_ATTACHMENT0]);gl.viewport(0,0,n,n);fsq(new Prog(name,G_NOISE+src),{});gl.bindTexture(gl.TEXTURE_2D,t);an(8);return t;};
 H.u={uTW:tile('cthwood',WOOD),uTR:tile('cthrock',ROCK),uHA:map(a),uHB:map(b),uHx:[X0-C/2,Z0-C/2,1/(NX*C),1/(NZ*C)]};
 gl.bindFramebuffer(gl.FRAMEBUFFER,fb0);gl.deleteFramebuffer(fb);gl.viewport(...vp);if(dt)gl.enable(gl.DEPTH_TEST);if(bl)gl.enable(gl.BLEND);if(sc)gl.enable(gl.SCISSOR_TEST);for(const[k,f]of off)gl[k]=f;return H.u;};

// ---- the roads on the slopes: the roadway, on the side of the valley a wall of stone with a parapet, and the cars, moving points of white and red with their beam
CITY.part.slopes={init(){const T=CITY.hills.make(),v=[],I=[],cars=[],R=rng(6464),W_=max(...T.roads.map(r=>r.p.length+1)),NR=T.roads.length,way=new Float32Array(W_*NR*4);
 T.roads.forEach((r,j)=>{const P=r.p,st=r.kind==='pass'?74:r.kind==='high'?46:r.kind==='lane'?31:36;
  // the lamps stand on the side of the valley: the wall too. One side for the whole road, hairpins change it smoothly by themselves (both sides get a wall)
  P.forEach((p,i)=>{const nx=-p.tz,nz=p.tx,[ux,uz]=T.up(p.x,p.z),down=-(nx*ux+nz*uz),w=r.w,ls=((p.s+st*.5)%st)-st*.5,at=(o,y)=>[p.x+nx*o,y,p.z+nz*o],b=v.length/11;
   // across: foot of the wall, its top, the kerb, the other kerb, the other top, the other foot
   const up1=clamp(down*3+.6),up2=clamp(-down*3+.6),row=(q,n,u,k,l)=>v.push(...q,...n,u,p.s,ls,k,l);
   const a=at(w+.5,p.y-5.5),c=at(w+.5,p.y+.35+.75*up1),d=at(w,p.y+.35),e=at(-w,p.y+.35),f=at(-w-.5,p.y+.35+.75*up2),g=at(-w-.5,p.y-5.5);
   row(a,[nx,.15,nz],-5.5,1,up1);row(c,[nx,.15,nz],.75,1,up1);row(d,[0,1,0],w,0,1);row(e,[0,1,0],-w,0,1);row(f,[-nx,.15,-nz],.75,1,up2);row(g,[-nx,.15,-nz],-5.5,1,up2);
   if(i<P.length-1)for(const k of[0,2,4])I.push(b+k,b+k+1,b+k+6,b+k+1,b+k+7,b+k+6);
   way.set([p.x,p.y+.4,p.z,p.s],(j*W_+i)*4);});
  const gap={low:120,mid:170,high:300,climb:260,lane:330,pass:520}[r.kind];for(const dir of[1,-1])for(let s=R()*gap;s<r.len-30;s+=gap*(.35+R()*1.3)*(R()<.25?.25:1))cars.push(j,s,dir*(r.kind==='low'?14.5:r.kind==='mid'?13:r.kind==='lane'?8:10.5)*(.94+.12*R()),dir*r.w*.45,r.len,R(),.8+.4*R(),P.length-1);});
 this.m=new Mesh(new Float32Array(v),[3,3,3,2],I);this.n=cars.length/8;
 this.way=tex2D(W_,NR,gl.RGBA32F,{nearest:true});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,W_,NR,gl.RGBA,gl.FLOAT,way);
 {const q=[],J=[];for(const k of[0,1]){const b=q.length/3;q.push(-1,-1,k,1,-1,k,1,1,k,-1,1,k);J.push(b,b+1,b+2,b,b+2,b+3);}this.cars=new Mesh(new Float32Array(q),[3],J,cars,[4,4]);}
 this.p=new Prog('cslope0',CITYFS+`in vec3 vP,vN,vU;in vec2 vK;in vec4 vA,vB;void main(){if(vP.y<uClip)discard;float l=length(vP-uEye),px=uPx*l,near_=1.-smoothstep(.12,.45,px);vec3 n=normalize(vN),al,em;
   float pool=exp(-vU.z*vU.z/90.);
   if(vK.x<.5){float x=abs(vU.x);al=D(74.,74.,80.)*(.85+.3*mix(.5,n2(vP.xz*1.7),near_));al=mix(al,vec3(.55),near_*(smoothstep(.16,.10,x)*step(.5,fract(vU.y/7.))+smoothstep(.12,.06,abs(x-3.1))));em=al*vec3(1.,.66,.36)*(.55+1.3*exp(-vU.z*vU.z/210.));}
   else{float j=fract(vU.x/.62),b=fract(vU.y/1.3+.5*floor(vU.x/.62));al=D(176.,158.,134.)*(.75+.35*mix(.5,n2(vU.yx*vec2(.9,1.7)),1.-smoothstep(.4,1.5,px)))*(1.-.35*near_*(1.-smoothstep(.0,.10,j)*smoothstep(.0,.05,b)));
    float iv=smoothstep(.50,.62,n2(vU.yx*vec2(.17,.31)+vP.xz*.03)*.7+n2(vU.yx*.9)*.3)*smoothstep(-.6,-3.2,vU.x);iv=mix(iv,.28*smoothstep(-.6,-3.2,vU.x),smoothstep(.5,1.6,px));al=mix(al,vec3(.030,.044,.022),iv*.85);float ar=near_*smoothstep(.36,.30,abs(fract(vU.y/6.)-.5))*smoothstep(-1.1,-1.5,vU.x+1.6*pow(abs(fract(vU.y/6.)-.5)*3.,2.));al*=1.-.62*ar;em=al*vec3(1.,.66,.38)*(.26+.50*exp(-vU.z*vU.z/210.)*smoothstep(-8.,.6,vU.x))*(1.-.7*ar);}
   vec3 c=al*clight(n,.02,6.)+em;o=vec4(cair(c,vP),1.);vel=velo(vA,vB);}`,CITYVS+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aU;layout(location=3)in vec2 aK;out vec3 vP,vN,vU;out vec2 vK;out vec4 vA,vB;
   void main(){vP=aP;vN=aN;vU=aU;vK=aK;vec3 p=mix(uEye,aP,.9950);vA=uVP*vec4(p,1.);vB=uPVP*vec4(p,1.);gl_Position=vA;}`);
 this.pc=new Prog('cslope1',CITYFS+`in vec3 vQ,vC;void main(){vec3 c;if(vQ.z<.5){float r=length(vQ.xy)*2.4;c=vC*(smoothstep(1.2,.3,r)+.10*exp(-r*r*.7)*smoothstep(2.4,1.7,r));}
    else{float u=vQ.y*.5+.5,w=mix(.25,1.,u);c=vC*exp(-vQ.x*vQ.x*2.2/(w*w))*smoothstep(0.,.10,u)*(1.-u)*(1.-u);}o=vec4(c,0.);vel=vec4(0.);}`,CITYVS+`layout(location=0)in vec3 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;uniform sampler2D uWay;out vec3 vQ,vC;
   // the place on the road at the length s: the points of a road lie almost evenly
   vec3 at(float s,out vec2 t){float n=iB.w;int r=int(iA.x+.5),i=int(clamp(s/iB.x*n,0.,n-1.));for(int k=0;k<12;k++){float a=texelFetch(uWay,ivec2(i,r),0).w;if(a>s&&i>0){i--;continue;}if(texelFetch(uWay,ivec2(i+1,r),0).w<s&&i<int(n)-1){i++;continue;}break;}
    vec4 a=texelFetch(uWay,ivec2(i,r),0),b=texelFetch(uWay,ivec2(i+1,r),0);t=normalize(b.xz-a.xz+vec2(1e-4,0.));return mix(a.xyz,b.xyz,clamp((s-a.w)/max(b.w-a.w,.01),0.,1.));}
   void main(){float dir=sign(iA.z),s=mod(iA.y+iA.z*uT,iB.x);vec2 t,t2;vec3 q=at(s,t);at(clamp(s+6.,0.,iB.x-.1),t2);t=normalize(t+t2+vec2(1e-4,0.));float a=smoothstep(0.,40.,s)*smoothstep(iB.x,iB.x-40.,s);vec2 h=t*dir;q.xz+=vec2(-t.y,t.x)*iA.w;
    float l=length(q-uEye);vec2 to=normalize(uEye.xz-q.xz+1e-4);float f=dot(h,to);vec3 p;vQ=aQ;
    if(aQ.z<.5){float R=.62,pr=max(R,uPx*l*1.05);q.y+=.8;q.xz+=h*2.*sign(f);vec3 d=normalize(q-uEye),r=normalize(cross(d,vec3(0.,1.,.0001))),u=cross(r,d);p=q+(r*aQ.x+u*aQ.y)*pr*2.4;
      float wh=smoothstep(-.10,.35,f),rd=smoothstep(.10,-.35,f);vC=(vec3(5.4,5.0,4.3)*wh*(1.+1.6*pow(max(f,0.),6.))+vec3(4.0,.20,.07)*rd)*iB.z*pow(R/pr,1.05)*a;}
    else{float wd=max(2.4,uPx*l*1.2),ln=max(15.,uPx*l*3.);q.y+=.5;q.xz+=h*(2.6+ln*(aQ.y*.5+.5))+vec2(-h.y,h.x)*aQ.x*wd;p=q;vC=vec3(.80,.72,.58)*iB.z*(2.4/wd)*a;}
    gl_Position=a<=0.?vec4(2.,2.,2.,1.):uVP*vec4(mix(uEye,p,.9955),1.);}`);},
 draw(X){if(X.pass==='mirror')return;this.p.use(X.u);this.m.draw();},
 glow(X){if(X.pass!=='main')return;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);this.pc.use({...X.u,uWay:this.way});this.cars.draw();}};
if(!CITY.order.includes('slopes'))CITY.order.splice(CITY.order.indexOf('ground')+1,0,'slopes');
