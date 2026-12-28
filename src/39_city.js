// ---------- the city by the sea (scene E of the journey only): plan, ground, light, flight ----------
// Metres. y up, sea level 0; x east, z south. The plan is in tools/CITY.md. The parts of the city live in files of their own (39a to 39e) and put themselves into CITY.part.
const CITY={E0:3840,A:4000,B:4811,GO:4480,LINE:-200,part:{},order:['sky','ground','houses','street','grid','sea','life'],
 X0:-1100,X1:500,Z0:-1500,Z1:1560,EX:[60,1000]};   // EX: the manhole; GO: the clock of the race stands at 0; when she comes to see it the cars have been running for long (39j_race_run.js)
// signed distance from the flat land along the sea, positive up the hill: the streets of the city follow its lines
CITY.e=(x,z)=>{const r=110,a=-45-x+r,b=max(z-740,-1180-z)+r;return Math.hypot(max(a,0),max(b,0))+min(max(a,b),0)-r;};
const cityBox=(x,z,cx,cz,hx,hz,r)=>{const a=abs(x-cx)-hx+r,b=abs(z-cz)-hz+r;return Math.hypot(max(a,0),max(b,0))+min(max(a,b),0)-r;};
// the rock with the palace, north of the harbour mouth; negative on it
CITY.rock=(x,z)=>cityBox(x,z,430,120,185,88,60)+(noise1(x*.013+3)+noise1(z*.017+9))*9;
// distance from the sea, positive on land: harbour basin (x 45..430, z 250..690, open to the east), open sea east of the coast
CITY.d=(x,z)=>{const c=z<250?150+(sstep(-900,-2300,z)*760+sstep(-1000,-1500,z)*(90*noise1(z*.0031)+22*noise1(z*.013))):430+14*noise1(z*.011)-560*sstep(1400,3200,z),b=cityBox(x,z,330,470,285,220,24);return max(min(c-x,b),-CITY.rock(x,z));};
const citySlope=e=>{const a=max(0,e-14);return .2*a+(e>500?(e-500)*(e-500)*.00026:0);};
CITY.H=(x,z)=>{const e=CITY.e(x,z),d=CITY.d(x,z);if(d<0)return -7;const s=sstep(600,900,z)*sstep(-420,-120,x);let h=3.2+citySlope(e)*mix(1,.30,s);
 if(e>640){const w=sstep(640,1500,e);h+=w*((noise3(x*.0021+7,1.3,z*.0021)-.45)*560+(noise3(x*.0063,4.1,z*.0063+3)-.5)*210+(noise3(x*.019,2.2,z*.019)-.5)*60);}
 {const l=3.2+max(0,d-24)*.60,k=34;h=max(3.2,h>l+k?l:smin(h,l,k)+(h<l-k?0:0));}   // towards the sea the hills come down to the shore
 const k=-CITY.rock(x,z);if(k>0)h=max(h,3.2+49*sstep(0,20,k)+(noise3(x*.03,9,z*.03)-.5)*7*sstep(8,40,k));return h;};
// contour streets: value of e, half width of the roadway. Between two of them stand two rows of houses back to back
CITY.EK=[0,66,134,206,282,364,452,546,646];CITY.EW=[7,5.5,5.5,5.5,5.5,5,5,5,5];
CITY.grad=(x,z)=>{const h=.5,a=(CITY.e(x+h,z)-CITY.e(x-h,z))/(2*h),b=(CITY.e(x,z+h)-CITY.e(x,z-h))/(2*h),l=Math.hypot(a,b)||1;return[a/l,b/l];};
// ---- the flight: keys of the camera [picture, x, y, z], heights in the street and over the roofs from the ground of the manhole
CITY.path=(()=>{let T=null;const build=()=>{const g=CITY.H(...CITY.EX),[mx,mz]=CITY.EX,K=[],P=[];
 // the way down (from picture E0): out of the clouds 700 m over the bay, a dive across the city, once round the tall tower up the slope, out low over the roofs
 // and into the street from the south; at 4080 it is the calm glide between the houses. Speed: 200 m/s in the fall, 10 m/s in the street.
 {const E0=CITY.E0,W=[[640,720,1520],[390,590,1270],[120,450,1060],[-130,345,1075],[-275,295,1112],[-332,268,1170],[-275,245,1228],[-175,236,1270],[-55,186,1318],[35,112,1272],[58,70,1175],[60,44,1085],[60,g+17.8,1035],[mx-.9,g+17.8,mz-8.2]];
  let l=0;const C=W.map((w,i)=>{if(i)l+=V.len(V.sub(w,W[i-1]));return[l,...w];}),N=1500,D=[],S=[0];for(let i=0;i<=N;i++){D.push(spline(C,l*i/N));if(i)S.push(S[i-1]+V.len(V.sub(D[i],D[i-1])));}
  const n=4080-E0,end=.345,sh=u=>mix(.7,1,sstep(0,.18,u))*(1-glide5(.36,1,u)),I=[0];for(let i=0;i<n;i++)I.push(I[i]+sh((i+.5)/n));const amp=(S[N]-end*n)/I[n];
  for(let i=0,j=0;i<n;i+=4){const d=end*i+amp*I[i];while(j<N-1&&S[j+1]<d)j++;K.push([E0+i,...V.mix(D[j],D[j+1],clamp((d-S[j])/(S[j+1]-S[j]||1)))]);}}
 K.push([4080,mx-.9,g+17.8,mz-8.2],[4100,mx-2.1,g+17.8,mz-15],[4118,mx-2.3,g+17.5,mz-20.2],[4140,mx-1.2,g+17,mz-26.5],[4180,mx,g+16.8,mz-38.5],[4200,mx,g+18.5,mz-46]);
 // steep over the roofs, the great view (4250-4345), low over the harbour, seen from the side (4365-4480)
 K.push([4216,60.5,g+26,944],[4232,61,g+42,929],[4250,64,g+64,903],[4270,70,g+76,866],[4300,84,88,795],[4345,126,70,672],[4385,160,38,575],[4420,166,27,498],[4450,145,25,434],[4475,108,29,374],[4500,60,43,318]);
 // up to the glass wall and along it (4582-4655), then the dive onto the start line
 K.push([4525,-8,62,264],[4545,-60,75,238],[4563,-93,80.5,212],[4580,-106.4,82,195.5],[4600,-107.5,82,178],[4640,-107.5,82,142],[4650,-107.5,82,133],[4662,-107.2,82,122],[4680,-102.6,80.5,100],[4700,-84,75,58],[4720,-54,64,3],[4738,-26,48.5,-48],[4760,-4.6,24,-117],[4780,-1.95,8.6,-181],[4796,-1.92,4.55,-234.6],[4803,-1.91,4.05,-254.2],[4812,-1.905,3.92,-275],[4822,-1.84,3.92,-296.6],[4832,-1.81,3.92,-318]);   // she comes down in the lane in which the race goes on (LANE in 35_track.js)
 P.push([3840,-36],[3885,-37],[3925,-29],[3965,-22],[4000,-19],[4035,-13],[4062,-3],[4088,4],[4110,2],[4190,3],[4205,12],[4225,28],[4245,8],[4262,-12],[4300,-17],[4345,-13],[4385,-7],[4420,-4],[4460,-3],[4500,-2],[4540,-5],[4590,-1],[4645,-3],[4680,-14],[4710,-22],[4742,-23],[4766,-14],[4782,-5],[4800,.62],[4808,.8],[4812,.8],[4820,.7]);return{K,P,g};};
 return()=>T||=build();})();
CITY.at=f=>spline(CITY.path().K,f);
CITY.turn=(()=>{let T=null;// heading and lean from the way itself, evened out
 const build=()=>{const A=CITY.E0-20,n=CITY.B-A+29,h=[],o=[];let last=0;for(let i=0;i<n;i++){const f=A+i,a=CITY.at(f-5),b=CITY.at(f+15);let y=Math.atan2(b[0]-a[0],-(b[2]-a[2]))*180/PI;y*=sstep(4806,4772,f);while(y-last>180)y-=360;while(y-last<-180)y+=360;last=y;h.push(y);}
  const G=(X,s)=>X.map((_,i)=>{let v=0,w=0;for(let d=-3*s;d<=3*s;d++){const q=X[clamp(i+d,0,n-1)],e=exp(-.5*d*d/(s*s));v+=q*e;w+=e;}return v/w;}),y=G(h,9),r=G(y.map((v,i)=>clamp((y[min(n-1,i+4)]-y[max(0,i-4)])/8*13,-32,32)),7);return{A,y,r};};
 return f=>{T||=build();const u=clamp(f-T.A,0,T.y.length-1.01),i=u|0,t=u-i;return[mix(T.y[i],T.y[i+1],t),mix(T.r[i],T.r[i+1],t)];};})();
CITY.lens=f=>Math.exp(spline(CITY.lens.K||=[[3840,1.3],[3960,1.25],[4080,1.35],[4104,1.55],[4190,1.55],[4245,1.3],[4350,1.32],[4390,1.6],[4465,1.6],[4510,1.34],[4590,1.5],[4650,1.5],[4716,1.32],[4799,NF],[4820,NF]].map(([a,b])=>[a,Math.log(b)]),f)[0]);
// the camera turned away from the way, degrees to the right: over the harbour it looks across at her and at the city behind
CITY.side=f=>-58*sstep(4350,4392,f)*sstep(4500,4458,f)-.18*sstep(4778,4810,f);
CITY.cam=f=>{const p=CITY.at(f),[y,r]=CITY.turn(f),q=spline(CITY.path().P,f)[0];return mkCam(M.mul(M.ry(-rad(y+CITY.side(f))),M.mul(M.rx(rad(q)),M.rz(-rad(r+2.16*sstep(4772,4814,f)/* the lean with which the race begins */)))),p,CITY.lens(f),.12,9000);};
// ---- plan: streets, squares, lots. All of it once, the same on every machine
CITY.plan=(()=>{let T=null;const build=()=>{const {X0,X1,Z0,Z1}=CITY,cs=2,nx=(X1-X0)/cs|0,nz=(Z1-Z0)/cs|0,occ=new Uint8Array(nx*nz),R=rng(77001),roads=[],lots=[],ce=CITY.e,H=CITY.H;
 const mark=(x,z,r,v)=>{const i0=max(0,(x-r-X0)/cs|0),i1=min(nx-1,(x+r-X0)/cs|0),j0=max(0,(z-r-Z0)/cs|0),j1=min(nz-1,(z+r-Z0)/cs|0);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const a=X0+(i+.5)*cs-x,b=Z0+(j+.5)*cs-z;if(a*a+b*b<=r*r&&occ[j*nx+i]!==1)occ[j*nx+i]=v;}};
 const road=(pts,w,kind)=>{let s=0;const P=pts.map((p,i)=>{if(i)s+=Math.hypot(p[0]-pts[i-1][0],p[1]-pts[i-1][1]);const a=pts[max(0,i-1)],b=pts[min(pts.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return{x:p[0],z:p[1],y:H(p[0],p[1]),s,tx:(b[0]-a[0])/l,tz:(b[1]-a[1])/l};});for(const p of P)mark(p.x,p.z,w+2.4,1);const q={p:P,w,kind,len:s};roads.push(q);return q;};
 // the square (x 16..92) and the palace on its east side (x 96..134): no lots there
 for(let x=17;x<=134;x+=cs)for(let z=-68;z<=148;z+=cs)if(x<=92||(x>=95&&z>=-20&&z<=100))mark(x,z,cs*.75,2);
 // contour streets, from the north round the bay to the south coast
 const line=k=>{const lv=CITY.EK[k];let x=130,z=-1180-lv;const o=[];for(let i=0;i<1600;i++){const g=CITY.grad(x,z),er=ce(x,z)-lv;x-=g[0]*er;z-=g[1]*er;o.push([x,z]);const t=[g[1],-g[0]];/* land uphill on the right: keep going west, south, east */x+=t[0]*3;z+=t[1]*3;if(z>300&&CITY.d(x,z)<16)break;if(x<X0+20)break;}return o;};
 CITY.EK.forEach((_,k)=>road(line(k),CITY.EW[k],k?'street':'boulevard'));
 // streets straight up the hill
 const up=(x,z,e1,w=4.6,kind='up')=>{const o=[[x,z]];for(let i=0;i<400&&ce(x,z)<e1;i++){const g=CITY.grad(x,z);x+=g[0]*3;z+=g[1]*3;o.push([x,z]);}road(o,w,kind);};
 for(let i=0;i<11;i++)up(-45,-1050+i*152,[640,452,646,364][i&3]);up(-13,708,646);up(190,740,452);up(320,740,364);up(-70+0,740+0,646);
 {const o=[];for(let z=738;z<=1300;z+=3)o.push([CITY.EX[0],z]);road(o,6.4,'canyon');}   // the street with the manhole, straight down to the harbour
 // flat land: quays, start straight, road round the basin
 {const o=[];for(let z=420;z>=-1160;z-=3)o.push([0,z]);road(o,8.5,'straight');}
 {const o=[];for(let z=240;z<=700;z+=3)o.push([24,z]);road(o,6,'quay');const q=[];for(let x=20;x<=420;x+=3)q.push([x,712]);road(q,6,'quay');}
 {const o=[];for(let x=20;x<=300;x+=3)o.push([x,232]);road(o,5,'quay');}
 const pk=[];for(let f=4204;f<=CITY.B;f+=2)pk.push(CITY.at(f));const pc=[];for(let f=4044;f<4204;f+=3)pc.push(CITY.at(f));
 // roof height that keeps clear of the flight
 const sky=(x,z,r)=>{let h=1e3;for(const p of pk){const d=Math.hypot(p[0]-x,p[2]-z);if(d<r+15)h=min(h,p[1]-9);}return h;};
 const near=(x,z)=>{let m=1e9;for(const P of[pk,pc])for(const p of P)m=min(m,(p[0]-x)**2+(p[2]-z)**2);return Math.sqrt(m);};
 const free=(x,z,w,d,c,s,v)=>{for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++){const a=i/3*w*.5,b=j/3*d*.5,X=x+c*a+s*b,Z=z-s*a+c*b,I=(X-X0)/cs|0,J=(Z-Z0)/cs|0;if(I<0||J<0||I>=nx||J>=nz)return false;if(occ[J*nx+I])return false;if(CITY.d(X,Z)<9)return false;}
  if(v)for(let a=-w/2;a<=w/2;a+=cs*.8)for(let b=-d/2;b<=d/2;b+=cs*.8)mark(x+c*a+s*b,z-s*a+c*b,cs*.75,v);return true;};
 // lot: centre x,z, y lowest ground under it, front (the side with the door) towards (fx,fz), w along the street, d away from it, h from y, type 0 classic house, 1 apartments with balconies, 2 residential tower, 3 glass tower, 4 villa, 5 hotel
 const lot=(x,z,w,d,h,fx,fz,type,o={})=>{const c=fz,s=fx,rot=Math.atan2(fx,fz);if(!o.force&&!free(x,z,w,d,c,s))return null;free(x,z,w,d,c,s,2);let y0=1e9,y1=-1e9;for(const a of[-.5,0,.5])for(const b of[-.5,0,.5]){const y=H(x+c*a*w+s*b*d,z-s*a*w+c*b*d);y0=min(y0,y);y1=max(y1,y);}
  const top=o.keep?1e3:sky(x,z,Math.hypot(w,d)/2);h=min(h+(y1-y0),top-y0);if(h<7)return null;if(abs(x+67)<8&&abs(z-36)<8)h=min(h,31);const q={x,z,y:y0,w,d,h,rot,type,seed:R(),near:near(x,z),up:y1-y0,...o};lots.push(q);return q;};
 // landmarks that the flight is made for: the long glass wall she flies along (its front lies at x=-109, z 126..190), a tower opposite, the slender tower beside the manhole street, the hotel over the harbour
 lot(-120.5,158,64,23,128,1,0,3,{force:1,keep:1,mark:'glass'});lot(-62,112,28,28,152,-1,0,2,{force:1,keep:1,mark:'gate'});lot(36.4,942,30,26,118,1,0,3,{force:1,keep:1,mark:'canyon'});lot(-150,-60,34,30,150,1,0,3,{force:1,keep:1});lot(-190,330,30,30,168,.8,-.6,2,{force:1,keep:1});lot(94,836,30,30,66,-1,0,2,{force:1,mark:'canyon'});
 // both sides of the manhole street
 for(const s of[-1,1])for(let z=1186;z>770;){const w=20+R()*12,d=22+R()*6,t=R()<.45?2:R()<.6?1:0,h=t===2?62+R()*38:t===1?34+R()*16:24+R()*8;lot(CITY.EX[0]+s*(6.4+4.2+d/2),z-w/2,w-.4,d,h,-s,0,t,{row:'canyon',keep:z-w/2>930?1:0});z-=w+(R()<.25?5:.2);}
 // rows along the contour streets, uphill side (door towards the sea is at the back) and downhill side
 const nb=(x,z)=>noise3(x*.006+3,.7,z*.006),kindOf=(x,z,e)=>{const n=nb(x,z),r=R();if(e<70&&z>-1100&&z<720)return r<.34?5:r<.72?1:r<.86?0:3;if(n>.56&&r<.55)return r<.33?2:3;if(e>430&&r<.35)return 4;return r<.50?0:r<.92?1:r<.965?2:3;};
 const tall=(t,x,z,e)=>{const f=t===0?6+R()*3:t===1?9+R()*7:t===2?18+R()*34:t===3?17+R()*30:t===4?2.4+R():11+R()*5;return f*3.25;};
 roads.slice(0,CITY.EK.length).forEach((q,k)=>{for(const side of[1,-1]){if(side<0&&k===0)continue;for(let s=10;s<q.len-10;){let i=0;const m=R()<.16?R()*16+6:R()*2.2;const t0=q.p[min(q.p.length-1,s/3|0)],g=CITY.grad(t0.x,t0.z),e=CITY.EK[k]+side*20,t=kindOf(t0.x,t0.z,e),w=t===4?12+R()*5:t>=2&&t<=3?22+R()*10:17+R()*19,d=t===4?11+R()*3:t===2||t===3?21+R()*5:15+R()*6;
   const c=s+w/2,p=q.p[clamp(c/3|0,0,q.p.length-1)],gg=CITY.grad(p.x,p.z),o=q.w+(k?3.4:5)+d/2;i=lot(p.x+side*gg[0]*o,p.z+side*gg[1]*o,w,d,tall(t,p.x,p.z,e),-side*gg[0],-side*gg[1],t);s+=i?w+m:7;}}});
 // villas and single towers higher up
 for(let i=0;i<1500;i++){const x=X0+30+R()*(X1-X0-60),z=Z0+30+R()*(Z1-Z0-60),e=ce(x,z);if(e<655||e>1080)continue;const g=CITY.grad(x,z),r=R();if(r<.10*(1-sstep(660,980,e)))lot(x,z,20+R()*8,20+R()*6,(14+R()*16)*3.25,-g[0],-g[1],2);else lot(x,z,11+R()*7,10+R()*4,6.5+R()*5,-g[0],-g[1],4);}
 // small and middle houses close together wherever ground is still bare in the lower town, 5 to 12 floors
 for(let i=0;i<60000;i++){const x=X0+30+R()*(X1-X0-60),z=Z0+30+R()*(Z1-Z0-60),e=ce(x,z);if(e<4||e>500)continue;const g=CITY.grad(x,z),r=R();
  lot(x,z,9+R()*10,9+R()*6,(5+R()*R()*7)*3.25,-g[0],-g[1],r<.62?0:r<.95?1:5,{fill:1});}
 // glow of the streets on the ground and low on the walls, and how much of a place is paved
 const paved=new Float32Array(nx*nz),glow=new Float32Array(nx*nz);for(let i=0;i<nx*nz;i++){paved[i]=occ[i]===1?1:0;glow[i]=paved[i];}const tmp=new Float32Array(nx*nz),blur=(A,r)=>{const n=2*r+1;for(let j=0;j<nz;j++){let a=0;for(let i=-r;i<=r;i++)a+=A[j*nx+clamp(i,0,nx-1)];for(let i=0;i<nx;i++){tmp[j*nx+i]=a/n;a+=A[j*nx+min(nx-1,i+r+1)]-A[j*nx+max(0,i-r)];}}for(let i=0;i<nx;i++){let a=0;for(let j=-r;j<=r;j++)a+=tmp[clamp(j,0,nz-1)*nx+i];for(let j=0;j<nz;j++){A[j*nx+i]=a/n;a+=tmp[min(nz-1,j+r+1)*nx+i]-tmp[max(0,j-r)*nx+i];}}};blur(glow,3);blur(glow,3);blur(paved,1);
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=X0+(i+.5)*cs,z=Z0+(j+.5)*cs;if(x>-34&&x<44&&z<36&&z>-640&&!occ[j*nx+i])occ[j*nx+i]=3;}   // stand, straight and pits of the race: nobody plants here
 return{occ,nx,nz,cs,roads,lots,paved,glow,free,mark,lot,sky,near,R};};return()=>T||=build();})();
// ---- textures of the ground: uMap = [height, e, distance from the sea, glow of the streets], uPav = [paved, building, metres to the next path of the green belt (0..32), metres to the edge of the next road (-4..32)]
CITY.maps=function(){if(this.map)return;const P=this.plan(),{X0,X1,Z0,Z1}=this,w=800,h=1530,d=new Float32Array(w*h*4);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=X0+(i+.5)/w*(X1-X0),z=Z0+(j+.5)/h*(Z1-Z0),o=(j*w+i)*4;d[o]=this.H(x,z);d[o+1]=this.e(x,z);d[o+2]=this.d(x,z);d[o+3]=P.glow[min(P.nz-1,(z-Z0)/P.cs|0)*P.nx+min(P.nx-1,(x-X0)/P.cs|0)];}
 this.map=tex2D(w,h,gl.RGBA32F,{});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.FLOAT,d);if(!gl.getExtension('OES_texture_float_linear')){this.map=tex2D(w,h,gl.RGBA16F,{});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.FLOAT,d);}
 const b=new Uint8Array(P.nx*P.nz*4),rd=new Float32Array(P.nx*P.nz).fill(32);
 for(const r of P.roads)for(let k=0;k<r.p.length;k++){const a=r.p[k],c=r.p[k+1]||a;for(const t of[0,.5]){const x=mix(a.x,c.x,t),z=mix(a.z,c.z,t),R_=r.w+32,i0=max(0,(x-R_-X0)/P.cs|0),i1=min(P.nx-1,(x+R_-X0)/P.cs|0),j0=max(0,(z-R_-Z0)/P.cs|0),j1=min(P.nz-1,(z+R_-Z0)/P.cs|0);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const u=X0+(i+.5)*P.cs-x,v=Z0+(j+.5)*P.cs-z,q=u*u+v*v,o=j*P.nx+i;if(q<(rd[o]+r.w)**2)rd[o]=Math.sqrt(q)-r.w;}}}
 for(let i=0;i<P.nx*P.nz;i++){b[i*4]=P.paved[i]*255;b[i*4+1]=P.occ[i]===2?255:0;b[i*4+3]=clamp((rd[i]+4)/36,0,1)*255;b[i*4+2]=255;}
 {const pd=new Float32Array(P.nx*P.nz).fill(32);for(const r of this.belt.ways())for(let k=0;k<r.p.length;k++){const a=r.p[k],c=r.p[k+1]||a;for(const t of[0,.5]){const x=mix(a.x,c.x,t),z=mix(a.z,c.z,t),i0=max(0,(x-32-X0)/P.cs|0),i1=min(P.nx-1,(x+32-X0)/P.cs|0),j0=max(0,(z-32-Z0)/P.cs|0),j1=min(P.nz-1,(z+32-Z0)/P.cs|0);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const u=X0+(i+.5)*P.cs-x,v=Z0+(j+.5)*P.cs-z,q=u*u+v*v,o=j*P.nx+i;if(q<pd[o]*pd[o])pd[o]=Math.sqrt(q);}}}for(let i=0;i<P.nx*P.nz;i++)b[i*4+2]=pd[i]/32*255;}
 this.pav=tex2D(P.nx,P.nz,gl.RGBA8,{mips:true});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,P.nx,P.nz,gl.RGBA,gl.UNSIGNED_BYTE,b);gl.generateMipmap(gl.TEXTURE_2D);this.box=[X0,Z0,1/(X1-X0),1/(Z1-Z0)];};
// ---- shared GLSL. Vertex: velo() as in the land scenes. Fragment: sky, light, haze, all in scene light (D(): colour of the finished picture -> light)
const CITYVS=`#version 300 es
precision highp float;precision highp int;
uniform mat4 uVP,uPVP;uniform vec3 uEye;uniform float uT,uFr,uPx;
`+LANDV.replace('if(dot(uCut,a)>0.)discard;','');   // in a vertex program nothing can be discarded
// a face seen exactly edge on gets a depth that is no number or far off, and shows as single sparks through the walls before it: a point that would lie a third nearer than its place is left out
const CITYFS=G_NOISE+G_D+LANDV.replace('discard;','discard;float z=gl_FragCoord.z,e=a.z/a.w;if(!(z>=0.&&z*2.-1.>e-(1.-e)*.5-4e-5))discard;')+`
layout(location=0)out vec4 o;layout(location=1)out vec4 vel;uniform vec3 uEye;uniform float uT,uFr,uPx,uClip,uPass;uniform sampler2D uMap,uPav;uniform vec4 uBox;
vec4 cmap(vec2 xz){return texture(uMap,(xz-uBox.xy)*uBox.zw);}
// blue hour: last light behind the mountains in the west (-x), dark blue over the sea in the east
vec3 csky(vec3 d){float a=dot(normalize(d.xz+1e-5),normalize(vec2(-1.,-.30)))*.5+.5,w=a*a*a*a,h=max(d.y,0.);
 // The same washes tint the sky, the harbour and the mirrors in the towers.
 vec3 lo=mix(D(80.,105.,147.),vec3(1.12,.37,.157),w),mi=mix(D(48.,78.,130.),D(224.,144.,133.),w);
 vec3 hi=mix(D(28.,52.,105.),D(105.,93.,151.),w),ze=D(15.,28.,66.);
 vec3 c=mix(lo,mi,smoothstep(0.,.11,h));c=mix(c,hi,smoothstep(.07,.30,h));return mix(c,ze,smoothstep(.24,.85,h));}
// the same with the clouds of the picture in it, for all that mirrors it (39k_sky_mirror.js)
uniform sampler2D uClP;uniform float uClK;vec3 skyR(vec3 r){vec3 c=csky(r);if(uClK<.5||r.y<=0.)return c;r=normalize(r);vec4 q=textureLod(uClP,vec2(atan(r.x,-r.z)/6.2831853+.5,clamp(asin(r.y)/1.5707963,.008,.992)),0.);return mix(c,c*q.a+q.rgb,smoothstep(.01,.06,r.y));}
// light of the sky on a surface, warm glow of the streets from below: g = glow of the place, hg = height above the ground
vec3 clight(vec3 n,float g,float hg){vec3 up=D(38.,58.,122.)*1.15,we=D(224.,196.,176.)*.45,ea=D(52.,66.,124.)*.75;float w=max(0.,dot(n,normalize(vec3(-1.,.12,-.30))));
 vec3 s=mix(ea*.6,up,n.y*.5+.5)+we*w*w*smoothstep(35.,80.,hg);return s+vec3(1.,.82,.62)*g*(.55+.45*max(0.,-n.y)+.25*(1.-abs(n.y)))*(.8*exp(-max(hg,0.)*.085)+.2*exp(-max(hg,0.)*.022))*1.55;}   // the light of the street spills far up the walls
// air between here and there. It thins out upwards, so a look down from high above is clear and one along the coast is not; near by it is dark blue, far off lighter and bluer,
// with a breath of the afterglow in the west. Over the streets lies a thin haze lit by their lamps
vec3 cair0(vec3 c,vec3 p){c=max(c,0.);vec3 d=p-uEye;float l=length(d);d/=max(l,1e-3);
 float y0=max(uEye.y,0.)/620.,y1=max(p.y,0.)/620.,dy=y1-y0,mean=abs(dy)<.03?exp(-.5*(y0+y1)):(exp(-y0)-exp(-y1))/dy,k=1.-exp(-l*.00028*mean);
 float night=smoothstep(3838.,3900.,uFr);   // she comes down out of the clouds: the air turns from their rose to the blue of the city
 float w=dot(normalize(d.xz+1e-5),normalize(vec2(-1.,-.30)))*.5+.5;w*=w;
 vec3 a=mix(vec3(.026,.038,.090),vec3(.064,.090,.186),smoothstep(300.,4200.,l))+vec3(.110,.052,.046)*w*w*exp(-max(d.y,0.)*3.)*smoothstep(400.,3600.,l);
 a=mix(a+vec3(.040,.012,.034),a,night);c=mix(c,a,k);
 vec2 q=(p.xz-uBox.xy)*uBox.zw,ed=smoothstep(vec2(0.),vec2(.03),q)*smoothstep(vec2(0.),vec2(.03),1.-q);if(ed.x*ed.y<=0.)return c;
 vec4 m=textureLod(uMap,q,0.);float hg=p.y-m.x,len=min(min(max(34.-hg,0.)/max(-d.y,.09),l),220.);
 return c+vec3(.36,.205,.092)*(smoothstep(.10,.62,m.w)*(1.-exp(-len/70.))*smoothstep(45.,300.,l)*exp(-l*.00030)*ed.x*ed.y*night);}
`+G_BBLIT+`vec3 cair(vec3 c,vec3 p){return cair0(bbLit(max(c,0.),p),p);}
`;
// ---- first simple parts; the files 39a to 39e replace them one by one
CITY.part.sky={init(){this.p=new Prog('csky0',CITYFS+`in vec2 uv;uniform mat4 uCamM,uVP,uPVP;uniform float uF,uAsp;void main(){vec3 d=normalize(mat3(uCamM)*vec3((uv.x*2.-1.)*uAsp/uF,(uv.y*2.-1.)/uF,-1.));o=vec4(csky(d),1.);vec4 a=uVP*vec4(d,0.),b=uPVP*vec4(d,0.);vel=vec4((a.xy/a.w-b.xy/b.w)*.5,9000.,1.);}`);},
 draw(X){gl.depthMask(false);gl.disable(gl.DEPTH_TEST);fsq(this.p,X.u);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);}};
CITY.part.ground={init(){const mk=(x0,x1,z0,z1,s,hole)=>{const nx=Math.round((x1-x0)/s)+1,nz=Math.round((z1-z0)/s)+1,v=new Float32Array(nx*nz*3),I=[];for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*s,z=z0+j*s,o=(j*nx+i)*3;v[o]=x;v[o+1]=CITY.H(x,z);v[o+2]=z;}for(let j=0;j<nz-1;j++)for(let i=0;i<nx-1;i++){const x=x0+i*s,z=z0+j*s;if(hole&&x>=CITY.X0-1&&x+s<=CITY.X1+1&&z>=CITY.Z0-1&&z+s<=CITY.Z1+1)continue;const q=j*nx+i;I.push(q,q+nx,q+1,q+1,q+nx,q+nx+1);}return new Mesh(v,[3],I);};
  this.a=mk(CITY.X0,CITY.X1,CITY.Z0,CITY.Z1,8);this.b=mk(-5100,1300,-5500,5560,80,1);
  this.p=new Prog('cgnd0',CITYFS+`in vec3 vP;in vec4 vA,vB;uniform float uFar;void main(){if(vP.y<uClip)discard;vec3 n=normalize(cross(dFdy(vP),dFdx(vP)));if(n.y<0.)n=-n;vec4 m=uFar>0.?vec4(vP.y,900.,900.,0.):cmap(vP.xz);if(m.z<0.)discard;vec2 q=(vP.xz-uBox.xy)*uBox.zw;float pv=uFar>0.?0.:texture(uPav,q).r,w=n2(vP.xz*.05)*.6+n2(vP.xz*.31)*.4;
   vec3 gr=mix(D(40.,58.,44.),D(74.,78.,60.),w),st=D(96.,96.,102.)*(.8+.3*w),ro=D(58.,60.,68.)*(.85+.25*w);vec3 al=mix(m.y<560.?mix(st,gr,smoothstep(.45,.6,n2(vP.xz*.03+9.))):mix(gr,D(96.,90.,86.),smoothstep(.75,.55,n.y)),ro,smoothstep(.35,.65,pv));
   vec3 c=al*clight(n,m.w,0.);o=vec4(cair(c,vP),1.);vel=velo(vA,vB);}`,CITYVS+`layout(location=0)in vec3 aP;out vec3 vP;out vec4 vA,vB;void main(){vP=aP;vA=uVP*vec4(aP,1.);vB=uPVP*vec4(aP,1.);gl_Position=vA;}`);},
 draw(X){this.p.use({...X.u,uFar:0});this.a.draw();this.p.use({...X.u,uFar:1});this.b.draw();}};
// a box per lot: walls u across, v up in metres from its foot
CITY.boxes=(L,extra=()=>[])=>{const v=[],I=[],F=[[0,0,1],[1,0,0],[0,0,-1],[-1,0,0],[0,1,0]];for(const n of F){const o=v.length/6,u=n[1]?[1,0,0]:[n[2],0,-n[0]],w=n[1]?[0,0,-1]:[0,1,0];for(const[a,b]of[[-1,-1],[1,-1],[1,1],[-1,1]])v.push(...[0,1,2].map(k=>(n[k]+u[k]*a+w[k]*b)*.5+(k===1?.5:0)),...n);I.push(o,o+1,o+2,o,o+2,o+3);}
 const ins=[];let n=0;for(const q of L){const e=extra(q);n=e.length;ins.push(q.x,q.y,q.z,q.rot,q.w,q.h,q.d,q.type,q.seed,q.near,q.up,0,...e);}return new Mesh(v,[3,3],I,ins,n?[4,4,4,n]:[4,4,4]);};
CITY.part.houses={init(){this.m=CITY.boxes(CITY.plan().lots);this.p=new Prog('chou0',CITYFS+`in vec3 vP,vN;in vec2 vU;in vec4 vA,vB;flat in vec4 vI,vS;void main(){if(vP.y<uClip)discard;vec4 m=cmap(vP.xz);float hg=vP.y-m.x;vec3 al=vI.w<.5?mix(D(214.,190.,152.),D(206.,164.,140.),vS.x):vI.w<1.5?D(214.,210.,204.):vI.w<3.5&&vI.w>2.5?D(70.,86.,104.):D(196.,196.,200.);vec3 c=al*clight(vN,m.w,hg)*.55;
   if(vN.y<.5){vec2 g=vU/vec2(2.7,3.25),f=fract(g),i=floor(g),w=fwidth(g)+1e-4;float b=smoothstep(.16-w.x,.16+w.x,f.x)*smoothstep(.84+w.x,.84-w.x,f.x)*smoothstep(.22-w.y,.22+w.y,f.y)*smoothstep(.80+w.y,.80-w.y,f.y),r=h13(ivec3(i,int(vS.x*9999.))),far=smoothstep(.35,.9,max(w.x,w.y));
    vec3 lit=mix(vec3(1.,.62,.28),vec3(.9,.92,1.),step(.82,fract(r*7.)))*(.5+1.7*fract(r*13.))*step(r,.42);c=mix(c,mix(al*.03,lit,step(r,.42)),b*(1.-far));c=mix(c,c*.7+vec3(1.,.66,.36)*.30,far);}
   o=vec4(cair(c,vP),1.);vel=velo(vA,vB);}`,CITYVS+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 iA;layout(location=3)in vec4 iB;layout(location=4)in vec4 iC;out vec3 vP,vN;out vec2 vU;out vec4 vA,vB;flat out vec4 vI,vS;
   void main(){float c=cos(iA.w),s=sin(iA.w);vec3 p=aP*iB.xyz;p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+iA.xyz;vP=p;vN=vec3(c*aN.x+s*aN.z,aN.y,-s*aN.x+c*aN.z);vU=vec2(abs(aN.x)>.5?aP.z*iB.z:aP.x*iB.x,aP.y*iB.y);vI=iB;vS=iC;vA=uVP*vec4(p,1.);vB=uPVP*vec4(p,1.);gl_Position=vA;}`);},
 draw(X){this.p.use(X.u);this.m.draw();}};
CITY.part.sea={mirror:1,init(){this.m=new Mesh(new Float32Array([-1300,0,-9000, 9000,0,-9000, 9000,0,9000, -1300,0,9000]),[3],[0,1,2,0,2,3]);
  this.p=new Prog('csea0',CITYFS+`in vec3 vP;in vec4 vA,vB;uniform sampler2D uRef;uniform vec2 uRes;void main(){float l=length(vP-uEye);vec2 q=vP.xz;float k=1./(1.+l*.012);vec3 a=n2d(q*.33+uT*.35),b=n2d(q*.9-uT*.5+7.);vec3 n=normalize(vec3((a.y*.13+b.y*.10)*k,1.,(a.z*.13+b.z*.10)*k)),v=normalize(vP-uEye);float f=.03+.97*pow(max(1.-max(0.,-dot(v,n)),0.),5.);
   vec2 s=gl_FragCoord.xy/uRes+n.xz*vec2(.10,.35)*min(1.,18./l+.12);vec3 r=texture(uRef,clamp(s,.002,.998)).rgb;o=vec4(cair(mix(D(8.,24.,44.),r,f),vP),1.);vel=velo(vA,vB);}`,CITYVS+`layout(location=0)in vec3 aP;out vec3 vP;out vec4 vA,vB;void main(){vP=aP;vA=uVP*vec4(aP,1.);vB=uPVP*vec4(aP,1.);gl_Position=vA;}`);},
 draw(X){if(X.pass==='mirror'||X.cam.pos[1]<.5)return;this.p.use({...X.u,uRef:X.ref});this.m.draw();}};
// ---- her: place before the camera [picture, x, y, z (metres, camera), yaw, pitch, roll], body, cloth and hair borrowed from the flight over the water (scene D, 691..783) in a loop
CITY.cloth=f=>{const p=((f-CITY.A)%70+70)%70;return p<48?{f:713+p}:{f:713+p,mix:{b:643+p,t:sstep(48,70,p)}};};
// CITY.rider and CITY.view (the camera with its small turns round her): 39e_city_life.js
// ---- the scene
// the lilac air right under the clouds (63c_veil_gap.js lays it over the city on both sides of the change): thin, and gone soon, so that the city lies clear under her as she falls out of them
CITY.mist=x=>.17*(1-sstep(-34,46,x));
SCENES.E={first:CITY.E0,init(){GAP.mist=CITY.mist;CITY.plan();CITY.maps();for(const k of CITY.order){const p=CITY.part[k];if(p&&!p.on){p.on=1;p.init&&p.init(CITY);}}
  const pp=new Prog('cpano0',CITYFS.replace('layout(location=1)out vec4 vel;','')+`in vec2 uv;uniform vec3 uPanoR;void main(){vec2 s=vec2((uv.x*2.-1.)*uPanoR.x,mix(uPanoR.y,uPanoR.z,uv.y));vec3 d=vec3(sin(s.x)*cos(s.y),sin(s.y),-cos(s.x)*cos(s.y));vec3 c=d.y>0.?csky(d):mix(csky(vec3(d.x,.02,d.z)),vec3(.16,.11,.08),smoothstep(0.,-.25,d.y));o=vec4(c+vec3(1.,.62,.3)*.5*exp(-d.y*d.y*60.),1.);}`);this.pano=bakePano(pp,512,256,[PI,-PI/2,PI/2],{},8);},
 camAt:f=>CITY.view(f),
 // targets of picture size: the picture itself with four samples a pixel, the mirror image of the water at half size (over the bay three eighths: there the waves break it up anyway)
 targets(){const mk=(r,w,h,n,o)=>{if(!r)return new RT(w,h,n,o);if(r.w!==w||r.h!==h)r.alloc(w,h);return r;};this.rt=mk(this.rt,W,H,2,{depth:true,ms:4});const k=this.mk_||.5;this.mr=mk(this.mr,Math.floor(W*k),Math.floor(H*k),2,{depth:true});this.sz=W+'x'+H;},
 uni(cam,pc,f){return{...camU(cam,pc,CSHORT.t(f)),...(cam.cut?{uCut:cam.cut}:{}),uFr:f,uPx:2/(cam.F*H),uMap:CITY.map,uPav:CITY.pav,uBox:CITY.box,uNoise:NOISE3,uClip:-1e4,uPass:0};},
 // draws the world for a camera into the bound target; pass: 'main', 'mirror' (seen in the water) or 'pano'
 world(f,cam,pc,pass,ref){const X={f,w:CSHORT.w(f),t:CSHORT.t(f),cam,pcam:pc,pass,ref,vis:frustum(cam.vp),u:this.uni(cam,pc,f)};if(pass==='mirror'){X.u.uClip=.05;X.u.uPass=1;X.u.uPx*=2;}gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);
  for(const k of CITY.order){const p=CITY.part[k];if(p){gl.bindVertexArray(null);p.draw(X);gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthMask(true);}}
  // lamps, glows, smoke: over everything solid, with blending, depth is tested but not written
  gl.depthMask(false);for(const k of CITY.order){const p=CITY.part[k];if(p&&p.glow){p.glow(X);gl.enable(gl.DEPTH_TEST);gl.depthMask(false);}}gl.disable(gl.BLEND);gl.depthMask(true);return X;},
 mirror(c){const S=[1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1],w=M.mul(S,c.w),view=M.invRigid(w);return{w,pos:[c.pos[0],-c.pos[1],c.pos[2]],F:c.F,view,vp:M.mul(M.persp(c.F,ASP,.3,9000),view)};},
 light(){return{uPano:this.pano.tex,uPanoR:this.pano.range,uSun:V.norm([-.8,.35,-.3]),uSunC:[2.3,1.35,.95],uSky:[.30,.40,.78],uHor:[.62,.44,.44],uGnd:[.55,.32,.16],uL2:V.norm([.5,.6,.6]),uL2C:[.55,.75,1.25],uL3:V.norm([.1,-.9,.1]),uL3C:[.75,.42,.18],uEnvI:.55};},
 frame(f,t){if(f<=4811.5)t=CSHORT.t(f);/* 39dz_short_city.js */GRID.ready4(f);this.mk_=JOURNEY&&f>4811.5?.375:0;this.targets();this.mk_=0;/* only for this picture: other scenes use the same mirror */const P=POST,cam=this.camAt(f),pc=this.camAt(max(CITY.E0,f-.36));if(f<CITY.E0+.36){const q=this.camAt(f+.36);pc.pos=V.sub(V.mul(cam.pos,2),q.pos);}
  const it=CITY.rider.item(f,cam,pc,t),L=GAP.onHer(f,cam,this.light(f),it);L.uSM=renderShadow([it],M.pt(it.m,[0,.25,.25]),1.25,L);
  const mr=!(JX&&JX.peek)&&cam.pos[1]>1;if(mr){this.mr.bind([0,0,0,1]);this.world(f,this.mirror(cam),this.mirror(pc),'mirror');}
  this.rt.bind([0,0,0,1]);const X=this.world(f,cam,pc,'main',this.mr.tex[0]);this.rt.resolve();
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,this.rt.fb);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,P.env.fb);for(const i of[0,1]){gl.readBuffer(gl.COLOR_ATTACHMENT0+i);gl.drawBuffers(P.env.at.map((a,j)=>j===i?a:gl.NONE));gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);}gl.drawBuffers(P.env.at);GAP.under(f,cam);RROAD.draw(cam,pc,[GRID.Y,GRID.ZC,0,0],f<4811.5?sstep(4740,4770,f):1-sstep(4830,4880,f),null,f);
  P.fg.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);drawObjects([it],cam,pc,L,t);const life=CITY.part.life;life.near(X,it,L);
  const calm=CITYCALM.on(f);return{rt:composite(STREETCALM.pass(CITYCALM.lens(P.env,calm),f),P.fg,{dot:1,k:mix(mix(.5,1,sstep(4672,4735,f)),.5,cityDown(f))*(1+.9*sstep(4740,4758,f)*sstep(4811,4792,f))*(JOURNEY&&f>4811.5?1-mix(.5,.72,sstep(4812,4842,f))*sstep(4950,4910,f):1)/* as she turns away over the bay the town keeps its houses: a third of the smear, from the last pictures of the race on (35_track.js) */*(JOURNEY?1-.4*sstep(3988,4004,f)*sstep(4036,4020,f):1)/* sinking past the round house: its windows stay whole */,seed:floor(f),n:32,fuzz:f>4811.5?2.4*min(1,(3.4/V.len(V.sub(M.pt(it.m,[0,.2,0]),cam.pos)))**1.5):2.4,over:rt=>{if(JOURNEY)LAP.city(rt,X);GRID.stars(rt,f);life.over(X,it,L,rt);}}),grade:{bloom:.085,th:1.05,vig:.22,con:.03,sat:1.0,sharp:mix(.5,CITYCALM.sharp,calm)}};}};
