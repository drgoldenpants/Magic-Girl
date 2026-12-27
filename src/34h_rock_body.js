// ---------- the cliff of the one flight as ONE closed body of rock ----------
// Mainland, headland, the ridge she dives along, their feet in the sea and the rocks before them are one solid: field(x,y,n) is negative inside the rock, positive in the air. Nothing hangs in the air, nothing is cut off.
// 1. The shape: the mainland out of the surveyed contours of the coast (34_a_shape.js), the headland out of the heights the original dive shows (its crag, the pale ridge running down to the sea), rocks at their foot.
// 2. The structure: the solid is broken along the beds (they lie flat, tilted a little) and along two sets of upright joints, one of them along the ridge. A block of rock stands or is gone as a whole: that gives ledges, overhangs, buttresses and corners. Under turf the breaks are healed.
// 3. The mesh: the skin of the solid, cells from .25 units beside her way to 8 units far out; where two sizes meet the skin is closed.
// The short film keeps its own sheets (34_cliff.js); this body is only built and drawn in the one flight.
// World frame of 11_dive_path.js: sea at y=0, x to the right, n = -z to the north, 1 unit = 2 m.
const CLIFFB=(()=>{const B={};
 const E1=[-.668,.745],E2=[.745,.668];   // the two sets of joints: along the ridge and across it (x,n)
 const hh=(a,b,c)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)+Math.imul(c|0,1274126177)|0;h=Math.imul(h^h>>>13,1274126177);h=Math.imul(h^h>>>16,2246822519);return((h^h>>>15)>>>0)/4294967296;};
 const smin=(a,b,k)=>{const h=max(0,k-abs(a-b));return min(a,b)-h*h/(4*k);},smax=(a,b,k)=>-smin(-a,-b,k);
 // ---- the beds: one list from the sea floor to the top, the same for body, colour and every part of the coast. b = y + dip
 const BD=.05,B0=-24,BN=4200,bedTop=[],bedOf=new Uint16Array(BN),bedHard=[];B.dip=(x,n)=>.045*x-.028*n+3.2*(noise3(x*.011,5.5,n*.011)-.5);
 {const R=rng(77);let y=B0;while(y<B0+BN*BD+8){const g=R();   // packets: thick banks, then a run of thin beds, a soft band between
   if(g<.42)bedAdd(2.6+3.4*R(),.75+.25*R());else if(g<.78){const m=3+floor(R()*5);for(let i=0;i<m;i++)bedAdd(.45+1.15*R(),i%2?.15+.35*R():.55+.4*R());}else bedAdd(.8+1.4*R(),.08*R());}
  function bedAdd(t,h){y+=t;bedTop.push(y);bedHard.push(h);}
  let k=0;for(let i=0;i<BN;i++){while(bedTop[k]<B0+(i+.5)*BD)k++;bedOf[i]=k;}}
 B.beds={top:bedTop,hard:bedHard,of:bedOf,D:BD,B0,N:BN};
 // thick groups for the big blocks
 const bigTop=[],bigOf=new Uint16Array(bedTop.length);{let y=-99,k=-1;bedTop.forEach((t,i)=>{const lo=i?bedTop[i-1]:B0;if(lo-y>5.5||k<0){k++;y=lo;}bigTop[k]=t;bigOf[i]=k;});}
 // ---- plans: signed distance to a closed outline, on a grid
 const plan=(P,x0,x1,n0,n1,c)=>{const w=Math.ceil((x1-x0)/c)+1,h=Math.ceil((n1-n0)/c)+1,g=new Float32Array(w*h),m=P.length;for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=x0+i*c,n=n0+j*c;let d=1e12,ins=false;for(let k=0;k<m;k++){const a=P[k],b=P[(k+1)%m];if((a[1]>n)!==(b[1]>n)&&x<(b[0]-a[0])*(n-a[1])/(b[1]-a[1])+a[0])ins=!ins;const ex=b[0]-a[0],en=b[1]-a[1],t=clamp(((x-a[0])*ex+(n-a[1])*en)/(ex*ex+en*en)),dx=x-a[0]-ex*t,dn=n-a[1]-en*t;d=min(d,dx*dx+dn*dn);}g[j*w+i]=(ins?-1:1)*sqrt(d);}
  const s=(x,n)=>{const u=(x-x0)/c,v=(n-n0)/c,uc=u<0?0:u>w-1.001?w-1.001:u,vc=v<0?0:v>h-1.001?h-1.001:v,i=uc|0,j=vc|0,a=uc-i,b=vc-j,k=j*w+i,r=(g[k]*(1-a)+g[k+1]*a)*(1-b)+(g[k+w]*(1-a)+g[k+w+1]*a)*b,ox=(u-uc)*c,on=(v-vc)*c;return ox||on?r+Math.hypot(ox,on):r;};return s;};
 // the headland seen from above: neck in the south, crag, the shoulders left and right, the ridge down to its tip
 const HEAD=[[8,-150],[9,-90],[9,-50],[7,-26],[5,0],[1,18],[-3,30],[-6,40],[-5,50],[-4,60],[-9,70],[-16,78],[-20,86],[-23,93],[-31,96],[-40,94],[-46,96],[-50,101],[-53,107],[-58,113],[-64,117],[-72,119],[-78,114],[-77,105],[-74,98],[-70,92],[-65,85],[-60,78],[-56,70],[-55,60],[-50,55],[-44,51],[-43,44],[-45,32],[-48,20],[-54,2],[-66,-14],[-90,-24],[-130,-30],[-190,-38],[-260,-44],[-260,-150]];
 // the coast goes on to the north, headland behind headland into the haze (x,n at half height)
 const NORTH=[[-140,548],[-172,610],[-158,690],[-112,745],[-52,800],[-18,862],[-26,930],[-92,1000],[-176,1080],[-206,1180],[-164,1280],[-76,1360],[30,1430],[104,1520],[122,1620],[66,1720],[-44,1800],[-122,1920],[-108,2060],[4,2200],[168,2330],[318,2480],[404,2640],[372,2800],[250,2960],[90,3100]],COASTN=COAST.map(([y,l])=>[y,[...l.slice(0,-1),[l[l.length-1][0],500],...NORTH.map(([x,n],i)=>[x-(y-45)*.26-(i%3)*2,n])]]);
 let main,mainF,head,path;const rocks=[];
 // the plateau: rolling land that rises inland
 const plat=(x,n)=>FARC.land(x,n,plateauH(x,n)+(x<-190||n>560?22*(noise3(x*.0042+3,8.8,n*.0042)-.42)*max(sstep(-190,-520,x),sstep(560,900,n)):0));B.plat=plat;
 // a rock of the old scene as heights over a grid, its outline at the water as a distance
 const rock=(name,c)=>{const g=SCENES.D.G0[name],v=g.v;let x0=1e9,x1=-1e9,n0=1e9,n1=-1e9,top=0;for(let k=0;k<v.length;k+=12){if(v[k+1]<-.5)continue;x0=min(x0,v[k]);x1=max(x1,v[k]);n0=min(n0,-v[k+2]);n1=max(n1,-v[k+2]);top=max(top,v[k+1]);}const pad=14;x0-=pad;x1+=pad;n0-=pad;n1+=pad;const w=Math.ceil((x1-x0)/c)+1,h=Math.ceil((n1-n0)/c)+1,H=new Float32Array(w*h).fill(-3);
  for(let i=0;i<g.ix.length;i+=3){const a=g.ix[i]*12,b=g.ix[i+1]*12,d=g.ix[i+2]*12,ax=(v[a]-x0)/c,an=(-v[a+2]-n0)/c,bx=(v[b]-x0)/c,bn=(-v[b+2]-n0)/c,dx=(v[d]-x0)/c,dn=(-v[d+2]-n0)/c,D=(bn-dn)*(ax-dx)+(dx-bx)*(an-dn);const lx=max(0,Math.ceil(min(ax,bx,dx)-.01)),hx=min(w-1,floor(max(ax,bx,dx)+.01)),ln=max(0,Math.ceil(min(an,bn,dn)-.01)),hn=min(h-1,floor(max(an,bn,dn)+.01));if(abs(D)<1e-9)continue;for(let n=ln;n<=hn;n++)for(let x=lx;x<=hx;x++){const p=((bn-dn)*(x-dx)+(dx-bx)*(n-dn))/D,q=((dn-an)*(x-dx)+(ax-dx)*(n-dn))/D,r=1-p-q;if(p<-.01||q<-.01||r<-.01)continue;const y=p*v[a+1]+q*v[b+1]+r*v[d+1],o=n*w+x;if(y>H[o])H[o]=y;}}
  for(let t=0;t<2;t++){const Q=new Float32Array(H);for(let n=1;n<h-1;n++)for(let x=1;x<w-1;x++){const o=n*w+x;H[o]=(Q[o]*2+Q[o-1]+Q[o+1]+Q[o-w]+Q[o+w])/6;}}
  // way to the outline (two sweeps), + outside
  const E=new Float32Array(w*h),I=new Float32Array(w*h),big=1e3;for(let o=0;o<w*h;o++){E[o]=H[o]>.4?0:big;I[o]=H[o]>.4?big:0;}for(const A of[E,I]){for(let n=0;n<h;n++)for(let x=0;x<w;x++){const o=n*w+x;let e=A[o];if(x)e=min(e,A[o-1]+1);if(n){e=min(e,A[o-w]+1);if(x)e=min(e,A[o-w-1]+1.414);if(x<w-1)e=min(e,A[o-w+1]+1.414);}A[o]=e;}for(let n=h-1;n>=0;n--)for(let x=w-1;x>=0;x--){const o=n*w+x;let e=A[o];if(x<w-1)e=min(e,A[o+1]+1);if(n<h-1){e=min(e,A[o+w]+1);if(x<w-1)e=min(e,A[o+w+1]+1.414);if(x)e=min(e,A[o+w-1]+1.414);}A[o]=e;}}
  const S=new Float32Array(w*h);for(let o=0;o<w*h;o++)S[o]=(E[o]-I[o])*c;const smp=(A,x,n)=>{const u=clamp((x-x0)/c,0,w-1.001),q=clamp((n-n0)/c,0,h-1.001),i=u|0,j=q|0,a=u-i,b=q-j,k=j*w+i;return(A[k]*(1-a)+A[k+1]*a)*(1-b)+(A[k+w]*(1-a)+A[k+w+1]*a)*b;};
  rocks.push({name,x0,x1,n0,n1,top,at:(x,y,n)=>{const t=smp(H,x,n),e=smp(S,x,n);rt=t;return smax(e-.18*max(0,t-y),(y-t)*.72,1.2);}});};let rt=0;
 const setup=()=>{if(main)return;main=contourField(COASTN,-440,60,-170,640,2);mainF=contourField(COASTN,-440,480,560,3140,8);head=plan(HEAD,-120,40,-110,140,1);for(const[k,c]of[['r_fin',.7],['r_shelf',.7],['r_ledge',.5],['r_ledge2',.6],['r_block',2],['r_stack',2],['r_sk4',.5],['r_sk5',.6]])rock(k,c);   // the low reefs r_sk1-3 are left out: there the ships lie now
  path=[];for(let f=409;f<=766;f+=1.5){const c=flyCam(FLY_D,placeAt(f));path.push([c.p[0],c.p[1],-c.p[2]]);}};
 // her way on past the two big rocks in the sea (pictures 2330-2450): what stands beside it needs cells of half a unit too
 const WAY2=[[3,1,295],[20,9,315],[38,14,333],[61,16,351],[87,16,369],[115,16,386],[145,16,404]];
 // the big rocks themselves: clefts from the top to the sea, terraces where a soft bed gave way, a bitten edge, fallen stone at the foot
 const carve=(r,x,y,n,e)=>{const T=r.top,up=clamp(y/T),l=y*.07*(noise3(x*.03,4.2,n*.03)-.5),c=1-abs(2*noise3((x+l)*.040+5,y*.004,(n+l)*.040)-1),c2=1-abs(2*noise3((x-l)*.105+2,y*.009,(n+l)*.105)-1),b=noise3(x*.05+1,3.4,n*.05),y1=T*(.63+.20*(noise3(x*.022,7.3,n*.022)-.5)),y2=T*(.34+.18*(noise3(x*.026+4,5.3,n*.026)-.5)),in_=sstep(3,-14,e);
  let d=e+(6.5*c**8*(.4+.6*up)+2.6*c2**7+4.2*sstep(y1-.6,y1+1.2,y)*sstep(.40,.60,b)+3.6*sstep(y2-.6,y2+1.2,y)*sstep(.60,.42,b)-1.6)*(1-.8*in_*sstep(.8,1,up));
  const hp=-3+15*sstep(.38,.72,noise3(x*.045+9,1.8,n*.045)+.25*(c-.5));if(hp>.5&&y<hp+3)d=smin(d,(y-hp+max(0,e+2)*.85+3.2*(noise3(x*.24,y*.1,n*.24)-.5)+1.5*(noise3(x*.6,y*.4,n*.6)-.5))*.75,1.5);return d;};
 // how high the headland stands: crag 141 to 149, a rounded edge, then the slope of the ridge (54 degrees)
 const headTop=(x,n)=>{const crag=139+9.5*exp(-((x+21)*(x+21)/420+(n-42)*(n-42)/900))+3*(noise3(x*.045,2.5,n*.045)-.5)-(n<0?-n*.02:0)-max(0,-52-x)*.42,s=94+(x+48)*.95-(n-88);return smin(crag,s+2.4*(noise3(x*.06+9,1.5,n*.06)-.5),9);};
 B.headTop=headTop;
 // the long wall north of her way (she keeps 37 units away from it): clefts that run from the rim down to the sea, terraces where a soft bed has given way, bowls under the rim, heaps of fallen stone at the foot
 let heap=0;const longWall=(x,y,n,m,H)=>{heap=0;const k=sstep(146,182,n);if(k<=0)return 0;const l=y*.10*(noise3(x*.008,1.2,n*.008)-.5),c=1-abs(2*noise3((x+l)*.0135+2,y*.0018,(n+l)*.0135)-1),c2=1-abs(2*noise3((x-l)*.031+9,y*.0035,(n+l)*.031)-1),up=clamp(y/H),a=noise3(x*.012+6,2.8,n*.012),
   y1=H*(.60+.22*(noise3(x*.009,7.3,n*.009)-.5)),y2=H*(.30+.16*(noise3(x*.011+4,5.3,n*.011)-.5)),b=noise3(x*.02+1,9.4,n*.02);
  heap=n>228?k*sstep(228,262,n)*max(0,-4+30*sstep(.42,.80,a+.35*(c-.5))*(.6+.8*b)):0;
  return k*(17*c**10*(.45+.55*up)+6*c2**8+7*sstep(y1-1,y1+2.5,y)*sstep(.36,.60,b)+5.5*sstep(y2-1,y2+2,y)*sstep(.62,.40,b)+9*sstep(.52,.75,a)*sstep(.62,1,up)**2-3.5);};
 // side of the shape without its breaks. out: [distance, share of wall]
 let wl=0;
 // room for the eye in the dive (2115-2190): it grazed the rock at one to three units, and nothing can be read at that distance. A gully follows its way down the wall; wayAt: where the eye is at height y, a quarter of a unit apart
 let wayT=null;const wayRoom=(x,y,n)=>{if(y>142||y<22||x<-100||x>0||n<40||n>150)return-9;if(!wayT){wayT=[];for(let f=550,h=0;h<=490;h++){const Y=142-h*.25;let c=flyCam(FLY_D,placeAt(f));while(c.p[1]>Y&&f<700){f+=.05;c=flyCam(FLY_D,placeAt(f));}wayT.push([c.p[0],-c.p[2]]);}}
  const u=min(489.99,(142-y)*4),i=u|0,k=u-i,a=wayT[i],b=wayT[i+1],r=.95*Math.hypot(x-mix(a[0],b[0],k),n-mix(a[1],b[1],k));return(8.4+3.2*sstep(98,74,y)+2.4*(noise3(x*.09,y*.05,n*.09)-.5))*sstep(142,130,y)*sstep(22,40,y)-r;};
 const base=(x,y,n)=>{// mainland: contours, gullies and buttresses between them, the plateau on it
  let d=9e9,w=1;
  if(x<70||n>700){const yy=y>0?y:0,m=n<590?main(x,yy,n):n>630?mainF(x,yy,n):mix(main(x,yy,n),mainF(x,yy,n),(n-590)/40);if(m<60){const jo=sstep(622,634,n)/* its end sinks under the sheet of the far coast */,H=plat(x,n)-4*jo,g=noise3(x*.036,1.7+y*.004,n*.036),g2=noise3(x*.095+5,3.3+y*.008,n*.095),gu=1-abs(2*g-1),gv=1-abs(2*g2-1),up=clamp(y/70),dw=m+7.5*(gu*gu-.42)*(.55+.45*up)+2.6*(gv*gv-.4)+(H-y<14?(14-(H-y))*.10:0)+longWall(x,y,n,m,H)+6*jo,dt=(y-H)*.96;d=smax(dw,dt,2.2);w=clamp((dw-dt)*.22+.5);
    if(heap>1&&m<40&&y<heap+4){const h=(y-heap+max(0,m+3)*.74+2.4*(noise3(x*.11,4.1,n*.11)-.5))*.80;if(h<d+4)w=h<d?.62:mix(w,.62,clamp(1-(h-d)/4));d=smin(d,h,3);}}else d=m;}
  if(x>-275&&x<60&&n<165&&n>-170){// headland
   const h0=head(x,n),T=headTop(x,n);if(h0<70){const dep=max(0,T-y),g=noise3(x*.055+3,y*.006,n*.055),g2=noise3(x*.14+8,2.2+y*.012,n*.14),gu=1-abs(2*g-1),gv=1-abs(2*g2-1),dw=h0-.115*dep-.0006*dep*dep*.5+3.4*(gu*gu-.42)*clamp(dep*.08)+1.5*(gv*gv-.4)*clamp(dep*.12),st=n>52?.60:1,dt=(y-T)*(T<136?.62:mix(1,.62,sstep(146,134,T))),e=smax(dw,dt,1.6);if(e<d+8){const we=clamp((dw-dt)*.25+.5);w=e<d?we:mix(we,w,clamp((e-d)/8));d=smin(d,e,4);}}
  }
  if(y<92)for(const r of rocks){if(x<r.x0||x>r.x1||n<r.n0||n>r.n1||y>r.top+9)continue;let e=r.at(x,y,n);if(r.top>50&&e<14&&e>-12)e=carve(r,x,y,n,e);if(r.name==='r_ledge'&&n<160)e+=9*sstep(-104,-99,x)*sstep(159,154,n);/* its thin spur stood in the water like a strand under her broom */if(e<d+4)w=e<d?(y>rt-1.5?.35:.85):w;d=smin(d,e,1.5);}
  if(d<4){const c=wayRoom(x,y,n);if(c>d-3){d=smax(d,c,3);w=max(w,.45*clamp((c-d+3)/3));}}
  if(x<-32&&x>-50&&y>80&&y<104&&n>90&&n<108){const c=7.5-Math.hypot(x+41,(y-92)*.6,n-98.5);if(c>d)d=c;}/* beside the gully a thin plate was left standing over the water, held by nothing (2137-2147) */
  wl=w;return d;};
 B.base=base;
 // where turf holds the ground together: 1 turf, 0 bare rock. On the crag and the plateau turf with rock breaking through, on the ridge bare rock with turf lying in patches
 const ridgeTurf=(x,n)=>{const u=(x+48)*E1[0]+(n-88)*E1[1],v=(x+48)*E2[0]+(n-88)*E2[1];return noise3(u*.075+4,6.6,v*.17)+.35*(noise3(u*.24,2.6,v*.42)-.5);};
 const turf=(x,y,n,w)=>{let t;const h=x>-120&&n<130&&n>-120?headTop(x,n):0;if(h&&y>h-9&&head(x,n)<3){const sl=sstep(143,134,h),e=ridgeTurf(x,n),c=.95*noise3(x*.075,3.1,n*.075)+.35*(noise3(x*.23,1.1,n*.23)-.5);t=mix(.50+2.4*(mix(c,e,.35)-mix(.26,.44,sstep(4,40,n))),2.3*(e-.40),sl);}else t=1.05+.8*(noise3(x*.05,8.2,n*.05)-.42);return clamp(t)*clamp(1.25-w*1.6)*sstep(11,24,y);};
 B.turf=turf;
 // one set of blocks: the point is drawn towards the middle of its block by the share k
 const J=[0,0,0];
 const cut=(u,L,row,s)=>{const q=u/L+.5*hh(row,s,3),i=Math.floor(q),f=q-i,a=.5+.62*(hh(i,row,s)-.5)*0+(-.31+.62*hh(i,row,s)),lo=i-1+(-.31+.62*hh(i-1,row,s))+.5,md=i+a,hi=i+1+(-.31+.62*hh(i+1,row,s))+.5;   // uneven spacing
  if(q<md){J[0]=(lo+md)*.5*L-.5*hh(row,s,3)*L;J[1]=i*2;J[2]=min(q-lo,md-q)*L;}else{J[0]=(md+hi)*.5*L-.5*hh(row,s,3)*L;J[1]=i*2+1;J[2]=min(q-md,hi-q)*L;}};
 let id=0,fine=1;
 const field=(x,y,n)=>{let d=base(x,y,n);if(d>7||d<-9)return d;const w=wl,t=turf(x,y,n,w),bare=(1-t)*(y>138&&n>34&&n<50?1-.72*sstep(6.5,3.2,Math.hypot(x+15.4,(y-147.8)*.8,n-42)):1)/* on the ridge right under her (2040-2065) the steps between blocks were deeper than the cells of the skin and came out as rows of teeth */,cm=max(1-.62*sstep(150,250,n),n>405&&x>-30?1:0);/* far from her way the small blocks are calmer: there they would be nothing but grain */
  let u=x*E1[0]+n*E1[1],v=x*E2[0]+n*E2[1],Y=y;const dp=B.dip(x,n),b=y+dp,k0=((b-B0)/BD)|0,bi=bedOf[k0<0?0:k0>=BN?BN-1:k0],lo=bi?bedTop[bi-1]:B0,hi=bedTop[bi],G=bigOf[bi],glo=G?bigTop[G-1]:B0,ghi=bigTop[G];
  const wob=1.1*(noise3(x*.16,y*.05,n*.16)-.5);
  // big blocks: buttresses and banks
  const kA=.62*bare*(.35+.65*w);cut(v+wob*2,8.5,G,11);const v1=J[0]-wob*2,iv=J[1];cut(u-wob*2,13,iv*31+G,12);const u1=J[0]+wob*2,iu=J[1];u+=(u1-u)*kA;v+=(v1-v)*kA;Y+=((glo+ghi)*.5-b)*kA*.8;const r1=hh(iu,iv,G);
  // smaller ones inside them, a bed thick
  const kB=.70*bare*cm;cut(v+wob,2.6,bi+iv*7,21);const v2=J[0]-wob,jv=J[1];let gap=J[2];cut(u-wob,4.6,jv*13+bi,22);const u2=J[0]+wob,ju=J[1];gap=min(gap,J[2]*1.3);u+=(u2-u)*kB*.8;v+=(v2-v)*kB*.8;const c2=clamp((lo+hi)*.5-dp,y-3,y+3);Y+=(c2-y)*kB*(1-kA*.5);const r2=hh(ju,jv,bi);
  const X=u*E1[0]+v*E2[0],N=u*E1[1]+v*E2[1];d=base(X,Y,N);
  d-=bare*((r1-.5)*1.5*w+(r2-.5)*.95*cm+(bedHard[bi]-.55)*1.25*w);
  d+=.30*bare*sstep(.40,.06,gap);   // open joints: wider than two cells of the mesh, else they would be rows of holes
  if(fine>0)d+=((noise3(x*1.1,y*1.3,n*1.1)-.5)*.30+(noise3(x*2.7+4,y*3.1,n*2.7)-.5)*.15)*bare+t*(1-w)*(.20+(noise3(x*.55,1,n*.55)-.5)*.42+(noise3(x*1.5,3,n*1.5)-.5)*.16);
  id=r2;return d;};
 B.field=field;B.setup=setup;
 // ---- the skin: one vertex per cell at the middle of the crossings of its edges; an edge belongs to the smallest cells round it, so the skin is closed where two sizes meet
 const BS=8,H0=.25,RX=-432,RY=-8,RN=-96,NBX=114,NBY=21,NBN=92,/* to n = 640; beyond it 34j_far_coast.js */FAR=[14,38,95,900,1e4];
 B.mesh=()=>{if(B.M_)return B.M_;setup();const nb=NBX*NBY*NBN,blk=new Int32Array(nb).fill(-1),bl=[],t0=performance.now();
  const block=(i,j,k)=>{const q=(k*NBY+j)*NBX+i;let r=blk[q];if(r>=0)return bl[r];const x=RX+(i+.5)*BS,y=RY+(j+.5)*BS,n=RN+(k+.5)*BS;let d=1e9;for(const p of path){const a=x-p[0],b=y-p[1],c=n-p[2],e=a*a+b*b+c*c;if(e<d)d=e;}d=sqrt(d);let L=0;while(L<5&&d>FAR[L])L++;if(L>1&&n>400&&x>-30){let q=1e9;for(const p of WAY2)q=min(q,(x-p[0])**2+(y-p[1])**2+(n-p[2])**2);q=sqrt(q);L=min(L,q<60?1:q<125?2:q<330?3:4);}const m=32>>L,g=m>=8?4:m>=4?2:1;blk[q]=bl.length;r={i,j,k,L,m,g,h:H0*(1<<L),v:new Float32Array((m+1)**3).fill(NaN),c:new Int32Array(m*m*m),near:new Uint8Array((m/g)**3)};bl.push(r);return r;};
  const P=[],F=[],todo=[],E3=[[1,0,0],[0,1,0],[0,0,1]];let nv=0,ev=0;   // P: sums of crossings and their number; todo: groups of cells still to be looked through
  const val=(b,i,j,k)=>{const m1=b.m+1,o=(k*m1+j)*m1+i,V=b.v;let f=V[o];if(f!==f){const h=b.h;ev++;fine=1;f=field(RX+b.i*BS+i*h,RY+b.j*BS+j*h,RN+b.k*BS+k*h);if(f===0)f=1e-6;V[o]=f;}return f;};
  const mark=(X,Y,Z)=>{const i=X>>5,j=Y>>5,k=Z>>5;if(X<0||Y<0||Z<0||i>=NBX||j>=NBY||k>=NBN)return;const b=block(i,j,k),w=b.g<<b.L,mg=b.m/b.g,o=((((Z&31)/w|0)*mg)+((Y&31)/w|0))*mg+((X&31)/w|0);if(!b.near[o]){b.near[o]=1;todo.push(b,o);}};
  // seeds: every block the skin may pass is asked once in each group of cells; from there the skin finds its own way
  for(let k=0;k<NBN;k++)for(let j=0;j<NBY;j++)for(let i=0;i<NBX;i++){if(abs(base(RX+(i+.5)*BS,RY+(j+.5)*BS,RN+(k+.5)*BS))>9)continue;const b=block(i,j,k),mg=b.m/b.g,w=b.g*b.h;fine=0;for(let c=0,o=0;c<mg;c++)for(let y=0;y<mg;y++)for(let x=0;x<mg;x++,o++){ev++;if(abs(field(RX+b.i*BS+(x+.5)*w,RY+b.j*BS+(y+.5)*w,RN+b.k*BS+(c+.5)*w))<.45*w&&!b.near[o]){b.near[o]=1;todo.push(b,o);}}}
  const at=(X,Y,Z)=>{const i=X>>5,j=Y>>5,k=Z>>5;if(X<0||Y<0||Z<0||i>=NBX||j>=NBY||k>=NBN)return-1;return blk[(k*NBY+j)*NBX+i];};
  const vert=(X,Y,Z)=>{const q=at(X,Y,Z);if(q<0)return 0;const b=bl[q],L=b.L,m=b.m,o=((((Z&31)>>L)*m)+((Y&31)>>L))*m+((X&31)>>L);let v=b.c[o];if(!v){v=b.c[o]=++nv;P.push(0,0,0,0);}return v;};
  const lev=(X,Y,Z)=>{const q=at(X,Y,Z);return q<0?9:bl[q].L;},id4=[0,0,0,0];let lost=0;
  for(let t=0;t<todo.length;t+=2){const b=todo[t],oo=todo[t+1],m=b.m,L=b.L,s=1<<L,h=b.h,g=b.g,mg=m/g,X0=b.i*32,Y0=b.j*32,Z0=b.k*32,ii=oo%mg,jj=(oo/mg|0)%mg,kk=oo/mg/mg|0;{
    // edges on the outside of the group lead on to its neighbours
    for(let k=kk*g;k<kk*g+g;k++)for(let j=jj*g;j<jj*g+g;j++)for(let i=ii*g;i<ii*g+g;i++){const li=i===ii*g,hi=i===ii*g+g-1,lj=j===jj*g,hj=j===jj*g+g-1,lk=k===kk*g,hk=k===kk*g+g-1;if(!(li||hi||lj||hj||lk||hk))continue;for(let a=0;a<3;a++){const pa=E3[a],pu=E3[(a+1)%3],pv=E3[(a+2)%3];for(let w=0;w<4;w++){const du=w&1,dv=w>>1,ei=i+du*pu[0]+dv*pv[0],ej=j+du*pu[1]+dv*pv[1],ek=k+du*pu[2]+dv*pv[2];if(val(b,ei,ej,ek)>0===val(b,ei+pa[0],ej+pa[1],ek+pa[2])>0)continue;const X=X0+ei*s,Y=Y0+ej*s,Z=Z0+ek*s;for(let q=0;q<4;q++){const qu=q&1,qv=q>>1;for(let r=0;r<(s>1?2:1);r++){const e=r?s>>1:0;mark(X-qu*pu[0]-qv*pv[0]+e*pa[0],Y-qu*pu[1]-qv*pv[1]+e*pa[1],Z-qu*pu[2]-qv*pv[2]+e*pa[2]);}}}}}
    for(let k=kk*g;k<kk*g+g;k++)for(let j=jj*g;j<jj*g+g;j++)for(let i=ii*g;i<ii*g+g;i++)for(let a=0;a<3;a++){const pa=E3[a],pu=E3[(a+1)%3],pv=E3[(a+2)%3],cu=a===0?j:a===1?k:i,cv=a===0?k:a===1?i:j;   // u,v follow a in the ring x,y,z
     for(let w=0;w<4;w++){const du=w&1,dv=w>>1;if(du&&cu!==m-1||dv&&cv!==m-1)continue;const ei=i+du*pu[0]+dv*pv[0],ej=j+du*pu[1]+dv*pv[1],ek=k+du*pu[2]+dv*pv[2],f0=val(b,ei,ej,ek),f1=val(b,ei+pa[0],ej+pa[1],ek+pa[2]);if(f0>0===f1>0)continue;
      const X=X0+ei*s,Y=Y0+ej*s,Z=Z0+ek*s;let mine=true;
      if(du||dv||cu===0||cv===0){let seen=0;for(let q=0;q<4&&mine;q++){const qu=q&1,qv=q>>1,l=lev(X-qu*pu[0]-qv*pv[0],Y-qu*pu[1]-qv*pv[1],Z-qu*pu[2]-qv*pv[2]);if(l<L)mine=false;else if(l===L&&!seen){seen=1;if(qu!==du||qv!==dv)mine=false;}}if(!mine)continue;}
      let lo=0,hi=1,fl=f0,fh=f1;const wx=RX+X*H0,wy=RY+Y*H0,wz=RN+Z*H0;if(L<3)for(let r=0;r<(L<2?2:1);r++){const md=(lo+hi)*.5;fine=1;ev++;const fm=field(wx+pa[0]*md*h,wy+pa[1]*md*h,wz+pa[2]*md*h);if(fm>0===fl>0){lo=md;fl=fm;}else{hi=md;fh=fm;}}
      const t=lo+(hi-lo)*fl/(fl-fh),px=wx+pa[0]*t*h,py=wy+pa[1]*t*h,pz=wz+pa[2]*t*h;let n0=0;
      for(let q=0;q<4;q++){const qu=q===0||q===3?1:0,qv=q<2?1:0,v=vert(X-qu*pu[0]-qv*pv[0],Y-qu*pu[1]-qv*pv[1],Z-qu*pu[2]-qv*pv[2]);id4[q]=v;if(!v){n0++;continue;}if(q&&id4.indexOf(v)<q)continue;const o=(v-1)*4;P[o]+=px;P[o+1]+=py;P[o+2]+=pz;P[o+3]++;}
      if(n0){lost++;continue;}
      // seen from outside the corners go round to the left; the world has z = -n, which turns them once more
      if(f0<0)F.push(id4[3],id4[2],id4[1],id4[0]);else F.push(id4[0],id4[1],id4[2],id4[3]);}}}}
  for(const b of bl){b.v=b.c=b.near=null;}
  // where joints cut all round a block it was left hanging in the air (a slab beside the ridge, V 1728-1770): a piece that has no hold on the rock and does not reach down to the sea is left out
  const loose=[];{const up=new Int32Array(nv+1).map((_,i)=>i),top=i=>{while(up[i]!==i){up[i]=up[up[i]];i=up[i];}return i;};for(let q=0;q<F.length;q+=4){const a=top(F[q]);for(let k=1;k<4;k++){const b=top(F[q+k]);if(a!==b)up[b]=a;}}
   const box=new Map();for(let i=1;i<=nv;i++){const o=(i-1)*4,c=P[o+3];if(!c)continue;const t=top(i);let b=box.get(t);if(!b)box.set(t,b=[1e9,1e9,1e9,-1e9,-1e9,-1e9]);for(let g=0;g<3;g++){const v=P[o+g]/c;if(v<b[g])b[g]=v;if(v>b[g+3])b[g+3]=v;}}
   const off=new Set();for(const[t,b]of box)if(b[1]>1&&max(b[3]-b[0],b[4]-b[1],b[5]-b[2])<40){off.add(t);loose.push(b);}
   if(off.size){let w=0;for(let q=0;q<F.length;q+=4)if(!off.has(top(F[q])))for(let k=0;k<4;k++)F[w++]=F[q+k];F.length=w;}}
  // the coast beyond the cells
  nv=FARC.add(P,F,nv,plat);
  // inland, beyond the cells: the same plateau as a plain net of heights out to the horizon
  {const xs=[-428,-440,-456,-478,-508,-548,-600,-670,-760,-880,-1030,-1220,-1460,-1760,-2140,-2620,-3220,-4000,-5000,-6400,-8200],n0=nv;let nn=0;for(let n=-900;n<=8400;n+=n<700?16:n<3100?44:240,nn++)for(const x of xs){P.push(x,plat(x,n)-(x<-430?.25:.6),n,1);nv++;}const w=xs.length;for(let j=0;j<nn-1;j++)for(let i=0;i<w-1;i++){const o=n0+j*w+i+1;F.push(o,o+w,o+w+1,o+1);}}
  const V=new Float32Array(nv*3),N=new Float32Array(nv*3),nq=F.length/4,I=new Uint32Array(nq*6);for(let i=0;i<nv;i++){const c=P[i*4+3]||1;V[i*3]=P[i*4]/c;V[i*3+1]=P[i*4+1]/c;V[i*3+2]=-P[i*4+2]/c;}
  // chunks of 32 units, so that what the eye does not see is not drawn
  const key=new Int32Array(nq),cnt=new Map();for(let q=0;q<nq;q++){const o=(F[q*4]-1)*3,c=V[o]<-425?-1-(floor((V[o+2]+3200)/400)*8+floor(Math.log2(-V[o]/425)*2)):V[o+2]<-320?1e6+floor((V[o]+500)/128)*64+floor((V[o+2]+3300)/128):(floor((V[o]+500)/32)*8+floor((V[o+1]+40)/64))*256+floor((V[o+2]+3300)/32);key[q]=c;cnt.set(c,(cnt.get(c)||0)+1);}
  const ch=[...cnt.keys()].sort((a,b)=>a-b).map(c=>({c,n:cnt.get(c),o:0,w:0,lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9]})),byc=new Map();{let o=0;for(const c of ch){c.o=o;o+=c.n*6;byc.set(c.c,c);}}
  const D2=(a,b)=>{const x=V[a*3]-V[b*3],y=V[a*3+1]-V[b*3+1],z=V[a*3+2]-V[b*3+2];return x*x+y*y+z*z;},tri=(c,a,b,d)=>{if(a===b||b===d||a===d){I[c.o+c.w]=I[c.o+c.w+1]=I[c.o+c.w+2]=a;c.w+=3;return;}I[c.o+c.w++]=a;I[c.o+c.w++]=b;I[c.o+c.w++]=d;const ax=V[b*3]-V[a*3],ay=V[b*3+1]-V[a*3+1],az=V[b*3+2]-V[a*3+2],bx=V[d*3]-V[a*3],by=V[d*3+1]-V[a*3+1],bz=V[d*3+2]-V[a*3+2],nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=(nx*nx+ny*ny+nz*nz)**-.25||0;for(const v of[a,b,d]){N[v*3]+=nx*l;N[v*3+1]+=ny*l;N[v*3+2]+=nz*l;for(let g=0;g<3;g++){const w=V[v*3+g];if(w<c.lo[g])c.lo[g]=w;if(w>c.hi[g])c.hi[g]=w;}}};
  for(let q=0;q<nq;q++){const a=F[q*4]-1,b=F[q*4+1]-1,c=F[q*4+2]-1,d=F[q*4+3]-1,C=byc.get(key[q]);if(D2(a,c)<=D2(b,d)){tri(C,a,b,c);tri(C,a,c,d);}else{tri(C,a,b,d);tri(C,b,c,d);}}
  for(let i=0;i<nv;i++){const l=Math.hypot(N[i*3],N[i*3+1],N[i*3+2])||1;N[i*3]/=l;N[i*3+1]/=l;N[i*3+2]/=l;}
  for(const c of ch){c.m=c.lo.map((v,g)=>(v+c.hi[g])/2);c.r=Math.hypot(...c.lo.map((v,g)=>(c.hi[g]-v)/2));}
  const A=new Float32Array(nv*2);for(let i=0;i<nv;i++){const x=V[i*3],y=V[i*3+1],n=-V[i*3+2];if(i>=FARC.first){const j=i-FARC.last;A[i*2]=j<0?FARC.turf[i-FARC.first]:1.1;A[i*2+1]=j>=0&&i<FARC.end?FARC.foam[j]:.5;continue;}base(x,y,n);A[i*2]=turf(x,y,n,wl);fine=0;field(x-N[i*3]*.12,y-N[i*3+1]*.12,n+N[i*3+2]*.12);A[i*2+1]=id;}
  return B.M_={V,N,A,I,ch,nv,ev,lost,loose,blocks:bl.length,ms:performance.now()-t0};};
 // ---- maps for the water: way to the shore, height of the land, its shadow on the sea (as 34_cliff.js keeps them for the short film)
 const sweep=(E,w,h)=>{for(let n=0;n<h;n++)for(let x=0;x<w;x++){const o=n*w+x;let e=E[o];if(x&&E[o-1]+1<e)e=E[o-1]+1;if(n){if(E[o-w]+1<e)e=E[o-w]+1;if(x&&E[o-w-1]+1.4142<e)e=E[o-w-1]+1.4142;if(x<w-1&&E[o-w+1]+1.4142<e)e=E[o-w+1]+1.4142;}E[o]=e;}
  for(let n=h-1;n>=0;n--)for(let x=w-1;x>=0;x--){const o=n*w+x;let e=E[o];if(x<w-1&&E[o+1]+1<e)e=E[o+1]+1;if(n<h-1){if(E[o+w]+1<e)e=E[o+w]+1;if(x<w-1&&E[o+w+1]+1.4142<e)e=E[o+w+1]+1.4142;if(x&&E[o+w-1]+1.4142<e)e=E[o+w-1]+1.4142;}E[o]=e;}};
 // along the wall her way runs just where the shadow of the wall would end: in and out of it the whole water near the eye went from green to navy and back within two pictures. There the shadow lies only at the foot of the wall
 // (s: metres from the shore, k: how much of this place belongs to that stretch), so her water keeps one colour from the plunge to the liner
 B.foot=(s,k)=>1-k*sstep(3.5,9,s);
 B.map=(x0,n0,dx,w,h,LO,HI,HM)=>{const m=B.mesh(),V=m.V,I=m.I,H=new Float32Array(w*h),A=new Float32Array(w*h),C=new Float32Array(w*h);
  for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,d=I[i+2]*3;if(V[a+1]<0&&V[b+1]<0&&V[d+1]<0)continue;const ax=(V[a]-x0)/dx,an=(-V[a+2]-n0)/dx,bx=(V[b]-x0)/dx,bn=(-V[b+2]-n0)/dx,cx=(V[d]-x0)/dx,cn=(-V[d+2]-n0)/dx,lx=max(0,Math.ceil(min(ax,bx,cx)-.5)),hx=min(w-1,floor(max(ax,bx,cx)+.5)),ln=max(0,Math.ceil(min(an,bn,cn)-.5)),hn=min(h-1,floor(max(an,bn,cn)+.5));if(lx>hx||ln>hn)continue;const y=max(V[a+1],V[b+1],V[d+1]),y1=min(V[a+1],V[b+1],V[d+1]);for(let n=ln;n<=hn;n++)for(let x=lx;x<=hx;x++){const o=n*w+x;if(y>H[o])H[o]=(hx-lx>2||hn-ln>2)?(y+y1)/2:y;}}
  fine=0;for(let n=0,o=0;n<h;n++)for(let x=0;x<w;x++,o++){const X=x0+(x+.5)*dx,Y=n0+(n+.5)*dx,s=Y>FARC.NJ-14?FARC.inside(X,Y):field(X,.05,Y)<0;A[o]=s?0:1e3;C[o]=s?1e3:0;}sweep(A,w,h);sweep(C,w,h);
  const sh=V3n([SUN_D[0],0,SUN_D[2]]),sl=SUN_D[1]/Math.hypot(SUN_D[0],SUN_D[2]),d=new Uint8Array(w*h*4);
  for(let n=0,o=0;n<h;n++)for(let x=0;x<w;x++,o++){const s=(A[o]-C[o])*dx,Y=n0+(n+.5)*dx;let q=0;if(s>-3)for(let k=.8;k<190&&q<1;k*=1.12){const u=floor(x+sh[0]*k/dx),v=floor(n-sh[2]*k/dx);if(u<0||v<0||u>=w||v>=h)break;q=max(q,sstep(-.5,.5,(H[v*w+u]-k*sl)/(.8+.05*k)));q*=B.foot(s,sstep(165,185,Y)*(1-sstep(300,330,Y)));}else q=1;d[o*4]=255*clamp((s-LO)/(HI-LO));d[o*4+1]=255*clamp(H[o]/HM);d[o*4+2]=q*255;d[o*4+3]=255;}
  return{x:x0,n:n0,dx,w,h,d,lo:LO,hi:HI,hm:HM};};
 const V3n=v=>{const l=Math.hypot(...v);return v.map(a=>a/l);};
 return B;})();
