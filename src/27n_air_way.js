// ---------- the one flight: the air on her way, one wind for everything that hangs on her (the dress, the straw) ----------
// AIRWAY.at(n)  n: the picture as the film asks for it (the clock of STRAWLIFE.now), fractions allowed. Space: that of the broom (x right, y up, z back), it moves with her. Metres and seconds
//   v [x,y,z] how the air goes past her far from the body, gusts and events in it (z + is the stream from the front)   base: the even stream alone   turb: strength of the small eddies   puff: air that shoves outwards from the broom on all sides
//   up [x,y,z] the way up (gravity is -9.81 up)   w [x,y,z] how the space turns, radians a second   acc [x,y,z] how it is accelerated itself, m/s2 (forces of inertia are -acc)
//   wet 0..1 how heavy the cloth is with water   m: the film picture; everything runs evenly over the places that are left out
// AIRWAY.wind(p, n) the air at a place p of that space, relative to it: v, what the turning of the space adds (-w x p), eddies carried along with the stream, less stream and more swirl in the lee of back and pack
// The speeds are made for cloth: a breath at the start, about 20 in the open, up to 35 above the clouds and beside the cars, whatever the scale of the film is there. The way is the one of the straw (assets/straw_way.bin.gz), the events are its list (EV, 27m):
// the same gust reaches both at the same moment. Pure functions of the picture; the table is made once, at the first question.
const AIRWAY=(()=>{
 const L=STRAWLIFE,g5=L.g5,push=L.push,env=(a,b,c,d,n)=>g5(a,b,n)*(1-g5(c,d,n)),cap=(x,m)=>m*Math.tanh(x/m),EV0=L.EV.slice();
 // ---- noise with soft slopes: along the way (one number), and in space
 const h1=(i,s)=>{let x=Math.imul(i|0,374761393)^Math.imul(s|0,668265263);x=Math.imul(x^x>>>13,1274126177);return((x^x>>>16)>>>0)/2147483648-1;},
  n1=(x,s)=>{const i=Math.floor(x),t=x-i,g=h1(i,s),h=h1(i+1,s);return 2.1*mix(g*t,h*(t-1),t*t*t*(t*(t*6-15)+10));},
  n3=(x,y,z,s)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),f=t=>t*t*(3-2*t),a=f(x-i),b=f(y-j),c=f(z-k),v=(p,q,r)=>h1(p+Math.imul(q,7919)+Math.imul(r,104729),s);return mix(mix(mix(v(i,j,k),v(i+1,j,k),a),mix(v(i,j+1,k),v(i+1,j+1,k),a),b),mix(mix(v(i,j,k+1),v(i+1,j,k+1),a),mix(v(i,j+1,k+1),v(i+1,j+1,k+1),a),b),c);};
 // ---- how fast the air goes for the cloth. s: speed as the film shows it (1: 45 m/s)
 const speed=(s,n,uz)=>{let v=17*Math.pow(max(0,s),.6);
  if(!HSPD.off)v+=max(0,34-v)*.95*HSPD.rush(n);                                                             // above the clouds
  const r=n>=7000?1:env(5225,5262,5480,5520,n);v+=max(0,34-v)*.9*r;                                         // beside the cars
  return v*(1+.25*g5(.35,.85,uz));};                                                                        // nose down
 // how rough the air is, by the picture of the flight: meadow, crowns, wood, hills, sea, storm, clouds, streets, race, farm
 const ROUGH=[[0,.55],[204,.9],[502,1.15],[701,1.1],[921,1.25],[1139,1.1],[1199,1.2],[1632,1.25],[1963,1.2],[2335,1.15],[2640,1.15],[2770,1.3],[2850,1.9],[3085,1.9],[3180,1.15],[3325,1.05],[3843,1.05],[4212,1.1],[4300,1.35],[5190,1.4],[5240,1.35],[5516,1.3],[5830,1],[5930,.6],[7000,1.35]];
 // how much the pushes of the straw's list (metres at its tips) are in m/s of air, by the first picture of the entry; 0: told below by itself
 const GAIN={60:0,204:0,74:0,502:0,701:120,905:150,1199:130,2336:85,2600:95,2756:90,2840:115,3215:0,3840:80,3960:95,4096:60,4265:120,5237:95,7000:95,5715:90,5830:0,5900:0};
 // what is told by itself: o.v pushes of air, o.t eddies, o.p shoves outwards, o.b factor on the stream
 const OWN=[
  // the start: every ring of wind comes up from the ground under her and runs outwards; the held breath; the blast, first against her, then she is off
  [40,210,(n,o)=>{for(const[b,k]of TAKEACT.rings()){const t=n-(b-7500)-3;o.p+=k*(6.5*push(t,5)-2.2*push(t-10,7));o.v[1]+=k*3.6*push(t,6);o.v[2]+=k*1.2*push(t-2,7);o.t+=k*1.5*push(t-1,8);}o.b*=1-.7*env(180,196,204,207,n);}],
  [203,330,(n,o)=>{const t=n-204;o.v[2]+=13*push(t,5);o.v[1]-=4.5*push(t-2,6)-3*push(t-13,9);o.p+=5*push(t,5);o.t+=4.5*Math.exp(-max(0,t)/20)*(t>0);}],
  // steam of the engine: warm puffs, from the same gusts as in the straw's list (the table of the steam flickers from picture to picture, a cloud does not)
  [502,701,(n,o)=>{let k=0,w=0;for(let i=-9;i<=9;i++){const a=n+i,e=Math.exp(-i*i/32);w+=e;if(a>=502&&a<=701)k+=e*clamp(3.2*spline(IVF,a+1706)[0],0,1);}k/=w;if(k<=.002)return;const G=(s,e)=>.65*L.noise(n/e,s)+.35*L.noise(n/(e*.45),s+1);o.v[0]+=4.2*k*G(3,7);o.v[1]+=(1.8+3.4*G(5,8))*k;o.t+=2.2*k;o.b*=1-.12*k;}],
  [905,1160,(n,o)=>{o.t+=.8;}],
  [2336,2580,(n,o)=>{const k=abs(SLALOM.out(n-COASTSKIP.b+COASTP.A0));o.t+=1.2*k;}],
  [2756,2890,(n,o)=>{const k=BARREL.in(n);o.v[2]+=5*k;o.t+=2*k;o.v[2]+=11*push(n-2839,7);o.p+=4*push(n-2840,6);o.t+=3*push(n-2840,12);}],
  // squalls: they come from ahead at the side, swell in a second, break off quicker
  [2850,3130,(n,o)=>{const k=env(2850,2890,3085,3130,n),q=max(0,L.noise(n/26,71)+.25);o.v[2]+=k*8*q*q;o.t+=k*2.4*(.5+q);}],
  [3960,4262,(n,o)=>{const t=PWAY.u(n),x=t-PWAY.HIT,a=push(t-259,7),b=x<=0?0:g5(0,14,x)*Math.exp(-max(0,x-14)/24);o.v[1]+=5*a;o.p+=2*a;o.t+=2*a+4.5*b;o.v[2]+=5*b*L.noise(n/9,73);}],
  [3890,4135,(n,o)=>{const k=.65*PWAY.AIRY(PWAY.u(n));if(k<=0)return;o.t+=2.6*k;o.v[0]+=3.2*k*L.noise(n/8,81);o.v[1]+=2.4*k*L.noise(n/7,82);o.v[2]+=3*k*L.noise(n/11,83);}],
  [4096,4214,(n,o)=>{const t=SKIM.at(n),k=g5(608,638,t)*(1-g5(660,692,t));o.b*=1-.12*k;o.t*=1-.4*k;}],
  [5715,5850,(n,o)=>{const f=n-704,e=g5(5078,5121,f)*(1-g5(5826,5848,n));o.v[2]+=10*e;o.t+=2*e;}],
  [5830,5900,(n,o)=>{const t=n-5830;o.v[2]+=11*push(t,11);o.t+=3*push(t,14);}],
  // the landing: braking throws the air up from the path; then only the evening wind
  [5900,6400,(n,o)=>{const N=NIGHTFALL,a=N.act(n+3119),l=M.dir(M.invRigid(N.her(a)),N.gale(a));for(let i=0;i<3;i++)o.v[i]+=2.2*l[i];const k=env(9066,9084,9098,9126,a);o.v[1]+=2.6*k;o.p+=1.8*k;o.t+=1.2*k;}]];
 // ---- what she passes, one by one. Pictures, sides and distances as they are written down for the sound (tools/sound/part_*.py, read out of the film): picture, side (-1 left .. 1 right), metres [, metres a second]
 // Beside everything big the air is first pressed away from it, then drawn after it, then it is torn. P.s to the right and P.h upwards in the world, P.t eddies, P.b stream
 const HOUSES=[[4374,-1,24,76],[4423,0.5,24,52],[4425,-0.7,20,50],[4435,0.7,18,43],[4439,1,11,40],[4554,-0.9,9,14],[4591,0.9,11,9],[4614,-0.9,11,20],[4619,0.5,21,29],[4639,-0.9,13,98],[4791,0.4,26,145],[4906,-0.9,24,110],[5001,0.7,11,40],[5098,0.7,24,65],[5118,-0.7,14,95],[5132,-0.8,9,107],[5149,-0.8,31,107]],
  CARS=[[5240,-0.6,3.5],[5259,0.6,2.6],[5270,0.69,5],[5284,-0.57,3.1],[5317,0.62,4.2],[5326,0.23,3.6],[5344,0.72,7.1],[5404,-0.57,4.8],[5438,-0.7,6.4],[5463,-0.15,3.2],[7008,-0.67,4.6],[7033,0.49,4.8],[7155,0.39,4.4],[7248,0.14,2.7],[7261,-0.59,5.5]],
  BRIDGES=[[5202,2.9],[5270,7.9],[5306,8.1],[7029,5.2],[5430,6.9]],
  // clouds she brushes: picture, side (0: through it), how thick
  CLOUDS=[[3186,0,0.89],[3222,-0.6,0.5],[3239,0.6,0.5],[3273,0,1],[3276,0.65,0.6],[3390,0.65,0.6],[3399,0,0.89],[3408,-0.65,0.63],[3478,0.6,0.56],[3489,0.7,0.71],[3493,-0.6,0.6],[3502,0,0.94],[3522,0.6,0.53],[3531,0.7,0.75],[3539,-0.6,0.56],[3593,0.7,0.75],[3621,-0.65,0.67],[3623,0.65,0.6],[3629,0,1],[3639,-0.7,0.75],[3654,0,1],[3809,0.7,0.75],[3818,-0.6,0.56],[3834,0,0.94],[3851,0.7,0.75],[3880,0.6,0.75],[3895,-0.55,0.5],[3910,0,0.75],[3921,0.4,0.53],[3936,0,0.6],[3943,0.65,0.53],[4042,-0.65,0.63],[4058,0.6,0.6],[4079,-0.6,0.56],[4195,0,0.71],[4247,0.1,0.89]],
  // metres to the water below her, between the crests
  WATER=[[2690,26.1],[2695,22.3],[2700,18.1],[2705,15.3],[2710,13.3],[2715,10.8],[2720,8.3],[2725,8.4],[2730,10.9],[2735,13.2],[2740,8.4],[2745,3.5],[2750,9.2],[2755,9.8],[2760,8.6],[2765,9],[2770,8.5],[2775,8],[2780,7.4],[2785,6.5],[2790,4.1],[2795,7],[2800,8.5],[2805,7.4],[2810,8.6],[2815,6.3],[2820,3.7],[2825,7.3],[2830,10.9],[2835,13.3],[2840,16.6],[2845,8.8],[2850,8.6],[2855,16.2],[2860,13.8],[2865,9.9],[2870,8.5],[2875,13.5],[2880,9.1],[2885,4.6],[2890,6],[2895,6.1],[2900,9],[2905,8],[2910,6.8],[2915,3.9],[2920,4.8],[2925,5.1],[2930,5.7],[2935,5.6],[2940,4.7],[2945,11.3],[2950,16.4],[2955,11.5],[2960,3.4],[2965,8],[2970,9.2],[2975,10.9],[2980,9.9]],
  TOPS=[[746,-.5],[757,.6],[766,-.7],[775,.55],[782,-.75],[788,.8],[794,-.85],[799,.8],[806,-.6],[815,.6],[826,-.5]],SHIPS=[[2584,1,55,26],[2652,.8,63,20],[2690,-.8,33,14],[2724,-1,22,16]];
 const bell=x=>Math.exp(-x*x),pass=(P,t,side,k,w,torn=.6)=>{if(t<-3*w||t>9*w)return;P.s-=side*k*(bell((t+.55*w)/w)-.85*bell((t-.95*w)/(1.15*w))+.3*bell((t-2.9*w)/(1.3*w)));P.t+=torn*k*push(t+.3*w,1.6*w);P.z-=.35*k*bell((t-.3*w)/w);};
 const PASS=[
  [720,850,(n,P)=>{for(const[q,s]of TOPS){pass(P,n-q,s,1.9,3.5,.5);P.h+=1.1*push(n-q+4,4);}}],
  [1035,1075,(n,P)=>{const t=n-1050.5;P.h-=2.2*bell(t/4);P.b*=1-.30*bell(t/6);P.t+=2.2*push(t+4,6);}],                    // through the curtain of moss
  [2560,2790,(n,P)=>{for(const[q,s,d,w]of SHIPS)pass(P,n-q,s,1.5+22/d,w,.7);}],
  [2690,2990,(n,P)=>{const h=L.line(WATER,n),k=clamp((8.5-h)/5,0,1)*env(2690,2715,2975,2990,n);P.h+=2.6*k*k;P.t+=.8*k;}],     // a crest throws the air up
  [3160,4275,(n,P)=>{for(const[q,s,k]of CLOUDS)if(abs(n-q)<34){pass(P,n-q,s,2.6*k,3.6,.9);if(!s){P.b*=1-.10*k*bell((n-q)/5);P.h+=2.4*k*(bell((n-q+4)/3.4)-.8*bell((n-q-4)/4));P.t+=1.6*k*push(n-q+5,6);}}}],
  [4350,5175,(n,P)=>{for(const[q,s,d,v]of HOUSES)pass(P,n-q,s,min(4.6,2.6*Math.sqrt(v/80)*Math.pow(14/d,.8)),clamp(d/v*22,3.4,16),.55);}],
  // the balloons tear at her hand and swing her about: the air comes now from here, now from there
  [4555,4612,(n,P)=>{const k=env(4557,4565,4592,4606,n);P.s+=k*1.6*L.noise(n/9,81);P.h+=1.4*push(n-4562,5)-1.8*push(n-4594,5)+k*.9*L.noise(n/11,82);}],
  // the wall of glass an arm's length to her left: the air is squeezed between it and her
  [5015,5090,(n,P)=>{const k=env(5018,5032,5066,5080,n);P.s+=k*(1.5+1.1*L.noise(n/5,83));P.z+=2.4*k;P.t+=1.3*k;P.s-=2.6*bell((n-5078)/4.5);}],
  [5195,7300,(n,P)=>{for(const[q,s,d]of CARS)if(abs(n-q)<34){pass(P,n-q,s<0?-1:1,min(6,15/(d+.4)),4.2,.75);P.h+=min(2.2,6/d)*push(n-q+2,6);}for(const[q,d]of BRIDGES)if(abs(n-q)<24){P.h-=min(4,14/d)*(bell((n-q+1.5)/2.6)-.8*bell((n-q-3)/3.2));P.t+=1.6*push(n-q+2,5);}
   if(n>=5236&&n<5480||n>=7000&&!(n>7030&&n<7132)){const i=Math.round((n-(n<5400?5236:n<7000?5405:7000))/12.7);pass(P,n-((n<5400?5236:n<7000?5405:7000)+i*12.7),i&1?-.75:.75,1.1+.5*L.hs(i,84),2.4,.3);}}]];
 // the cloth takes up the water of slalom, storm and wave as the straw does, holds it longer and dries later
 const wetAt=n=>n<2350||n>3700?0:L.line([[2350,0],[2410,.08],[2466,.16],[2560,.12],[2690,.08],[2768,.20],[2836,.55],[2872,.80],[2935,1],[3123,1],[3240,.72],[3400,.42],[3560,.16],[3690,0]],n);
 // ---- the table: one row a film picture
 const C={vx:0,vy:1,vz:2,base:3,turb:4,puff:5,ux:6,uy:7,uz:8,wx:9,wy:10,wz:11,ax:12,ay:13,az:14,wet:15,gx:16,gy:17,gz:18,run:19,ed:20,px:21,py:22,pz:23,go:24},NC=25;
 let T_=null;const table=()=>{if(T_)return T_;const{M:N,at,row}=L.order(),w=L.way(),T=new Float32Array(N*NC),R=(m,c)=>w.T?w.T[row[m]*w.C+c]:c===4?1:0,E=[0,1,2,3,4,5,6,7,8].map(()=>new Float64Array(N));
  // events first, on their own: where pictures are left out or the world is changed what is new comes in within half a second instead of at once
  for(let m=0;m<N;m++){const n=at[m],o={v:[0,0,0],t:0,p:0,b:1};for(const e of EV0){const k=GAIN[e[0]]??80;if(!k||n<e[0]||n>e[1])continue;const q={x:0,y:0,S:0,L:0,q:0,k:1,g:null};e[2](n,q,m);o.v[0]+=k*q.x;o.v[1]+=k*q.y;o.t+=max(0,q.q)*60;}
   for(const e of OWN)if(n>=e[0]&&n<=e[1])e[2](n,o);const P={s:0,h:0,z:0,t:0,b:1};for(const e of PASS)if(n>=e[0]&&n<=e[1])e[2](n,P);
   // right and up of the world, seen from the broom
   const ux=R(m,3),uy=R(m,4),uz=R(m,5),rl=max(.35,Math.hypot(ux,uy));[...o.v,o.t+P.t,o.p,o.b*P.b,P.s*uy/rl+P.h*ux,-P.s*ux/rl+P.h*uy,P.z+P.h*uz].forEach((v,i)=>E[i][m]=v);}
  for(const e of E){const f=e.slice();for(let m=1;m<N;m++)if(abs(at[m]-at[m-1]-1)>.6){const d=f[m]-(m>1&&abs(f[m-1]-f[m-2])<1.5?2*f[m-1]-f[m-2]:f[m-1]);for(let i=0;i<16&&m+i<N;i++)e[m+i]-=d*(1-g5(-1,16,i));}}
  const V=new Float64Array(N);let run=0,ed=0,go=0;for(let m=0;m<N;m++){const n=at[m],calm=n<230?.9+2.1*g5(50,165,n):.5*(1-g5(5940,5990,n));/* a breath over the meadow, more as she rises; none along the broom that stands */V[m]=max(calm*(n<230?E[5][m]:1),speed(R(m,11),n,R(m,5))*E[5][m]);}
  {const f=V.slice();for(let m=0;m<N;m++){let s=0,q=0;for(let j=-6;j<=6;j++){const i=clamp(m+j,0,N-1),k=Math.exp(-j*j/8);s+=k*f[i];q+=k;}V[m]=s/q;}}
  for(let m=0;m<N;m++){const n=at[m],v=V[m],a=m*NC,rg=L.line(ROUGH,n>=5516&&n<7000||n<5516?n:7000),still=g5(1,7,v);run+=v/30;ed+=min(v*.42/30,.12);go+=min(v/30,.26);/* summed up picture by picture: how far the eddies have been carried, as fast as pictures can still show them */
   // gusts lie in the air, she flies through them: long ones of 26 m, shorter ones of 11 and 4.6; now and then a calm, now and then a flurry
   const len=[max(26,v*1.05),max(11,v*.42),max(4.6,v*.19)],fl=.78+.70*max(0,n1(run/61,5)+.35)+.35*n1(run/23,6),G=(s,k)=>k[0]*n1(run/26,s)+k[1]*n1(run/11,s+1)+k[2]*n1(run/max(4.6,4.6),s+2);
   const sg=(.45+.115*v)*rg*max(.25,fl),gx=sg*G(11,[1.1,.85,.45]),gy=sg*.72*G(21,[.9,.9,.5]),gz=sg*.95*G(31,[1.2,.8,.4]);
   const sx=R(m,8),sy=R(m,9),side=cap(Math.hypot(sx,sy),.42)/max(1e-6,Math.hypot(sx,sy));
   T[a]=v*sx*side+gx+E[0][m]+E[6][m];T[a+1]=v*sy*side+gy+E[1][m]+E[7][m];T[a+2]=v*(1-.5*(sx*sx+sy*sy)*side*side)+max(-.55*v,gz)+E[2][m]+E[8][m];T[a+3]=v;T[a+4]=(.12+.075*v)*rg*(.7+.5*fl)+E[3][m];T[a+5]=E[4][m];
   T[a+6]=R(m,3);T[a+7]=R(m,4);T[a+8]=R(m,5);for(let i=0;i<3;i++)T[a+9+i]=30*R(m,i);
   const rk=still*PI/180;T[a+12]=cap(v*R(m,6)*rk,24);T[a+13]=cap(v*R(m,7)*rk,24);T[a+14]=cap(-15*(V[min(N-1,m+1)]-V[max(0,m-1)]),30);T[a+15]=wetAt(n);T[a+16]=gx;T[a+17]=gy;T[a+18]=gz;T[a+19]=run;T[a+20]=ed;T[a+21]=E[6][m];T[a+22]=E[7][m];T[a+23]=E[8][m];T[a+24]=go;}
  return T_={N,T};};
 // ---- between two pictures: a curve through the four around it
 const read=(m,o)=>{const{N,T}=table(),x=clamp(m,0,N-1),i=min(Math.floor(x),N-2),t=x-i,a=max(0,i-1)*NC,b=i*NC,c=b+NC,d=min(N-1,i+2)*NC,t2=t*t,t3=t2*t,A=-.5*t3+t2-.5*t,B=1.5*t3-2.5*t2+1,D=-1.5*t3+2*t2+.5*t,F=.5*t3-.5*t2;for(let k=0;k<NC;k++)o[k]=A*T[a+k]+B*T[b+k]+D*T[c+k]+F*T[d+k];return o;};
 let lm=NaN,lr=null;const row=m=>{if(m===lm)return lr;lm=m;return lr=read(m,new Float64Array(NC));};
 const film=m=>{const q=row(m),u=1/(Math.hypot(q[6],q[7],q[8])||1);return{v:[q[0],q[1],q[2]],base:q[3],turb:max(0,q[4]),puff:q[5],up:[q[6]*u,q[7]*u,q[8]*u],w:[q[9],q[10],q[11]],acc:[q[12],q[13],q[14]],wet:clamp(q[15],0,1),gust:[q[16],q[17],q[18]],pass:[q[21],q[22],q[23]],run:q[19],ed:q[20],m};},at=n=>film(L.film(n));
 // ---- the air at a place. LEE: middle of what stands in the stream (back and pack), half width and half height, where the lee begins
 const LEE={c:[0,.36],r:[.24,.34],z:.10};
 const windAt=(p,m,o=[0,0,0])=>{const q=row(m),[x,y,z]=p,v=max(1,q[3]),tb=max(0,q[4]),r=Math.hypot(x,y+.12)||1,go=q[24],ed=q[20],dx=(x-LEE.c[0])/LEE.r[0],dy=(y-LEE.c[1])/LEE.r[1],b=z-LEE.z,lee=b<=0?0:g5(0,.22,b)*Math.exp(-max(0,b-.5)/1.1)*Math.exp(-(dx*dx+dy*dy)/(1+.5*b)),pf=q[5]*Math.exp(-r*r/1.6)*g5(0,.12,r);
  // eddies of a metre and of half a metre, carried along; in the lee slower and stronger
  const zf=z-go,zl=z*1.6-ed*1.9,sw=.34*v*lee;for(let i=0;i<3;i++)o[i]=q[i]+tb*(.95*n3(x*.9+i*17.3,y*.9+5.1,zf*.9,41+i)+.55*n3(x*2+i*9.7,y*2+2.3,zf*1.3+7,47+i))+sw*(i===2?.6:1)*(1.1*n3(x*1.7+i*13.1,y*1.7,zl,53+i));
  o[2]-=.62*lee*max(0,q[2]);o[0]+=pf*x/r-(q[10]*z-q[11]*y);o[1]+=pf*(y+.12)/r-(q[11]*x-q[9]*z);o[2]-=q[9]*y-q[10]*x;return o;};
 // the straw feels the same gusts of the open air and of what she passes (its own list has the rest)
 L.EV.push([-1e9,1e9,(n,o,m)=>{const{N,T}=table(),a=clamp(m,0,N-1)*NC;o.x+=.0028*cap(T[a+16]+T[a+21],6);o.y+=.0028*cap(T[a+17]+T[a+22],6);}]);
 return{at,film,wind:(p,n,o)=>windAt(p,L.film(n),o),windAt,table,LEE,C,OWN,PASS,GAIN,wetAt,get N(){return table().N;}};})();
