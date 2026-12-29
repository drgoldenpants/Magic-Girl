// ---------- the one flight: living straw. The bristles of the broom are 40 bent rods (guides), fixed in the binding, stiff at the root and springy at the tips; every single straw follows the guides next to it, a little late and with a stiffness of its own ----------
// What drives them is what really happens on her way: how the broom turns, rolls, climbs, gathers speed and brakes, and how fast the air goes past it. tools/straw/way.cjs reads that off the film once (every picture as it is flown, with the links, the pictures left out
// and the place of the camera), tools/straw/pack.mjs evens it out where the world is changed and writes assets/straw_way.bin.gz. What happens on the way besides (rings of wind, blast, paws, steam, trunks, spray, storm, wakes, cars, ground) stands in EV below.
// The springs are worked out once, when the first picture is drawn (about a third of a second), from the first picture of the film to the last, in the order of the film: so a picture is a pure function of its number, and where pictures are left out nothing jumps.
// Only the one flight has it (JOURNEY); the short film keeps its own shaders and never comes here.
//
//  STRAWLIFE.surface(n, b, K)   the surface of the bundle in the broom's own space (z along the stick, + to the straws, y up): K+1 rings from the binding to the tips, [{t, c:[x,y,z] middle, r radius across, h radius up and down, top:[x,y,z], n: normal at the top}]
//                               n: picture of the flight as drawJourney counts it (none: the picture being drawn), b: it.broom
//  STRAWLIFE.shift(z, a, n)     how far the straw is moved off its resting shape z metres behind the middle of the broom, on the side a (radians, 0 right, PI/2 top)
const STRAWLIFE=(()=>{
 const A=20,G=2*A,Z0=.41,LZ=.86,SAG=.10;   // SAG: how far the tips hang down by their own weight (metres). Seen from behind, as nearly always, that makes it a brush: straight on it would be a round ball
 // A guides round the outside, A round the inside
 const g5=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10);},
  hs=(i,s=0)=>{const q=Math.sin(i*127.1+s*311.7+4.7)*43758.5453;return q-Math.floor(q);},noise=(x,s)=>{const i=Math.floor(x),t=x-i,u=t*t*(3-2*t);return(hs(i,s)*(1-u)+hs(i+1,s)*u)*2-1;},line=(K,x)=>{if(x<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(x<K[i][0]){const a=K[i-1],b=K[i],t=(x-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t*t*(3-2*t);}return K.at(-1)[1];};
 // a push that comes quickly and goes slowly: 0 before t0, 1 at its height, d pictures long
 const push=(t,d)=>t<=0?0:t/d*Math.exp(1-t/d);
 // ---- what happens on the way, by the pictures n of the flight (drawJourney). fn(n, o, m) adds to o:
 // o.x o.y: push from the side and from below (metres the tips would go if it lasted), o.S: opens (+) or presses (-) the bundle, o.L: longer, o.q: how much the air trembles, o.g: list of pushes that differ from guide to guide, (guide, n) -> [x, y]
 const gust=(n,s,e=9)=>.65*noise(n/e,s)+.35*noise(n/(e*.45),s+1),env=(a,b,c,d,n)=>g5(a,b,n)*(1-g5(c,d,n));
 // hit: something strikes from the side a (radians, 0 right, PI/2 top) at picture t: the guides on that side give way first
 const hit=(o,n,t,a,k,d=5)=>{const e=k*push(n-t,d);if(e<=1e-4)return;o.x-=.55*e*cos(a);o.y-=.55*e*sin(a);(o.g||=[]).push(q=>{const w=max(0,cos(q.a-a))**2*q.r;return[-.8*e*w*cos(a),-.8*e*w*sin(a)];});};
 // trunks, roots and branches of the wood that come nearer than a metre and a half (37_forest_geo.js): [picture, side, how close 0..1]
 const TRUNKS=[[924,-1.2,.8],[934,.1,.4],[968,2.8,.5],[995,-.6,1],[1015,-.3,.95],[1025,-2.6,.4],[1037,-.5,.65],[1061,-.9,.3],[1075,-.8,.6],[1083,-2.6,.9],[1094,.2,.4],[1102,3.0,.9],[1110,-.4,1],[1115,-2.8,.85],[1121,.1,.6],[1138,-2.5,1]];
 // the ground of the landing under the tip of every guide: how deep it would be in it, and the way up in the broom's own space
 const ground=(n,o,m)=>{const N=NIGHTFALL,a=N.act(n+3119),M_=N.her(a),up=[M_[1],M_[5],M_[9]],al=abs(up[2]);o.act=a;/* where the tips hang */const s0=-.92*SAG*up[0],s1=-.92*SAG*up[1];(o.g||=[]).push(q=>{const k=q.r*.11,p=M.pt(M_,[k*q.c+s0,k*q.s+s1,.885]),d=N.ground(p[0],p[2])+.004-p[1];if(d<=0)return[0,0];const e=min(.075,d)*1.5;return[up[0]*e*2.2+q.c*al*e*.9,up[1]*e*2.2+q.s*al*e*.9];});};
 const EV=[
  // the take-off: every ring of wind opens the bundle and closes it again; the held breath before the blast; the blast presses it together and stretches it back, the tips tremble for more than a second
  [60,206,(n,o)=>{for(const[b,k]of TAKEACT.rings()){const t=n-(b-7500)-3;o.S+=k*(.30*push(t,5)-.20*push(t-9,6));o.y+=k*.022*push(t,5);o.q+=k*.0022*push(t,6);}const h=env(178,198,204,206,n);o.S+=.10*h;o.q+=.0016*h;}],
  [204,300,(n,o)=>{const t=n-205;o.S-=.26*push(t,8)+.12*env(204,218,232,276,n);o.L+=.09*push(t,9)+.05*env(204,218,236,280,n);o.y-=.040*push(t,9);o.q+=.017*Math.exp(-max(0,t)/17)*(t>0);}],
  // the cat lands on it, and the bundle dips under its weight
  [74,140,(n,o)=>{const t=n-74.5;o.y-=.045*push(t,7);o.S-=.10*push(t,7);o.x+=.012*push(t,5);}],
  // steam of the engine, wherever it drives between her and the eye (IVF, 37_steam.js), warm and soft, in puffs
  [502,701,(n,o)=>{const k=min(1,3.2*spline(IVF,n+1706)[0]);if(k<=0)return;o.x+=k*.050*gust(n,3,7);o.y+=k*(.024+.040*gust(n,5,8));o.S+=k*.16;o.q+=.004*k;}],
  // through the crowns, and past the trunks: the air held back beside a trunk strikes the straw on that side and sucks at it behind
  [701,921,(n,o)=>{o.x+=.012*gust(n,8,12);o.y+=.012*gust(n,9,11);}],
  [905,1160,(n,o)=>{for(const[t,a,k]of TRUNKS)if(n>t-12&&n<t+40){hit(o,n,t-7,a,.062*k,4);hit(o,n,t-1,a+PI,.048*k,5);o.q+=.0035*k*push(n-t+6,5);}}],
  // over grass and hills: the wind comes in long waves
  [1199,1965,(n,o)=>{const k=env(1199,1230,1930,1965,n);o.x+=k*.011*gust(n,11,17);o.y+=k*.010*gust(n,12,14);}],
  // the slalom (69e_slalom.js): in every curve the brush throws up water on the outside, it beats against the straw from below
  [2336,2580,(n,o)=>{const k=abs(SLALOM.out(n-COASTSKIP.b+COASTP.A0));if(k<=0)return;o.y+=k*(.012+.018*max(0,gust(n,51,5)));o.x+=k*.014*gust(n,52,7);o.q+=.0026*k;}],
  // low over the water: spray strikes from below
  [2600,2766,(n,o)=>{const k=env(2600,2640,2752,2766,n);o.y+=k*(.010+.016*max(0,gust(n,14,6)));o.x+=k*.012*gust(n,15,9);o.q+=.0015*k;}],
  // in the hollow of the great wave the air is pressed forward through the tunnel; it shoots out of the mouth together with her, and the bundle springs open
  [2756,2880,(n,o)=>{const k=BARREL.in(n);o.S-=.12*k;o.x+=k*.030*gust(n,17,7);o.y+=k*.024*gust(n,18,6);o.q+=.0045*k;o.S+=.16*push(n-2840,7);o.x+=.022*push(n-2841,6);}],
  // the storm: squalls from the side
  [2840,3130,(n,o)=>{const k=env(2850,2890,3085,3130,n),g=gust(n,21,8);o.x+=k*(.052*g+.016);o.y+=k*.034*gust(n,22,6);o.S+=k*.06*g;o.q+=.0042*k;}],
  // above the clouds she flies about three times as fast (HSPD, 38r_high_speed.js): slim, the tips flutter finely, now and then a jolt
  [3215,4262,(n,o)=>{const k=HSPD.off?0:HSPD.rush(n);o.S-=.11*k;o.L+=.03*k;o.q+=.0035*k;o.x+=k*.016*gust(n,23,6);o.y+=k*.018*gust(n,24,5);}],
  // she crosses the wind the airliner rides in, and the trail of its engines (38j_jet.js)
  [3840,3970,(n,o)=>{const f=n+1225,k=JET.in_(f);o.x-=k*(.045+.030*Math.sin(f*.33)+.016*gust(n,25,5));o.y+=k*(.022*Math.sin(f*.41+.5)+.026*gust(n,26,5));o.S+=k*.10*gust(n,27,8);o.q+=.006*k;}],
  // the airliner draws ahead (68lb_plane_way.js): a push of pressed air from below as its wing goes by under her, then its wake
  [3960,4262,(n,o)=>{const t=PWAY.u(n),x=t-PWAY.HIT;o.k=1-.62*g5(-24,-4,x)*(1-g5(60,90,x));/* she is thrown about hard there: the tips take less than half of it */const a=push(t-259,7),b=x<=0?0:g5(0,18,x)*Math.exp(-max(0,x-18)/22);if(a+b<.004)return;o.y+=.045*a+b*(.012*Math.sin(x*.29+.6)+.014*gust(n,53,7));o.x-=b*(.018*Math.sin(x*.27)+.012*gust(n,54,7));o.S+=.10*a+.10*b*gust(n,55,7);o.q+=.003*a+.004*b;/* most of it comes from her own shaking */}],
  // the rough air beside the airliner
  [3890,4135,(n,o)=>{const k=.65*PWAY.AIRY(PWAY.u(n));if(k<=0)return;o.x+=k*.030*gust(n,61,7);o.y+=k*.028*gust(n,62,6);o.S+=k*.09*gust(n,63,8);o.q+=.0035*k;}],
  // she skims the closed floor of cloud with her hand (39ed_cloud_hands.js) and the straw runs through its tops: the mist holds it, the tips bend back and up a little and flutter less
  [4096,4214,(n,o)=>{const t=SKIM.at(n),k=g5(608,638,t)*(1-g5(660,692,t));if(k<.004)return;o.k*=1-.25*k;o.y+=k*(.018+.010*gust(n,58,9));o.x+=k*.010*gust(n,59,9);o.S-=.05*k;o.q-=.0025*k;}],
  // between the houses: at every corner another gust
  [4265,5236,(n,o)=>{const k=env(4300,4380,5190,5236,n),g=gust(n,31,11);o.x+=k*.034*g*abs(g)*2;o.y+=k*.022*gust(n,32,10);o.q+=.0012*k;}],
  // the race: hot air behind the cars, from below, in thick puffs; wheels throw water
  [5237,5516,(n,o)=>{const k=env(5237,5262,5470,5516,n);o.y+=k*(.016+.026*gust(n,35,6));o.x+=k*.030*gust(n,36,7);o.S+=k*.05*gust(n,37,8);o.q+=.0045*k;}],
  [7000,7300,(n,o)=>{o.y+=.016+.026*gust(n,38,6);o.x+=.030*gust(n,39,7);o.S+=.05*gust(n,40,8);o.q+=.0045;}],
  // the singularity ahead of her draws at everything: first the tips are lifted out of the bundle, then the whole straw streams away and thins out
  [5715,5831,(n,o)=>{const f=n-704,k=g5(5030,5082,f),e=g5(5078,5121,f);o.S+=.06*k*(1-e)-.24*e;o.L+=.09*k+.08*e;o.q+=.0035*k+.012*e;(o.g||=[]).push(q=>{const w=.030*k+.020*e,a=q.a+1.57;return[w*q.r*cos(a),w*q.r*sin(a)];});}],
  // high over the farm, out of it again
  [5830,5900,(n,o)=>{const t=n-5830;o.S-=.24*Math.exp(-t/9);o.L+=.15*Math.exp(-t/8);o.q+=.012*Math.exp(-t/14);}],
  // the landing: she brakes, the tips sweep over the path; at the end the broom stands on its straw and only the evening wind moves it
  [5900,6400,(n,o,m)=>{ground(n,o,m);const a=o.act,w=NIGHTFALL.gale(a),M_=NIGHTFALL.her(a),l=M.dir(M.invRigid(M_),w),k=g5(9268,9330,a);o.x+=.012*l[0]*k;o.y+=.012*l[1]*k;o.S+=.05*env(9066,9084,9098,9126,a)+.12*g5(9262,9300,a);o.L-=.045*g5(9270,9302,a);}]];
 // how wet the straw is: spray of the slalom and of the great wave, the rain (RAINX.soak); it dries in the wind above the clouds
 const WET=[[2350,0],[2410,.10],[2466,.16],[2540,.08],[2640,0],[2690,0],[2768,.14],[2836,.32],[2872,.62],[2935,1],[2958,1],[3058,.35],[3200,.12],[3300,0]],wetAt=n=>n<2350||n>3300?0:line(WET,n);
 // where a paw or the whole cat presses: x, z of the straw at rest, w: how wide, v(n): how deep
 const SEAT=n=>n<74?0:n<206?.030*push(n-74,5)*(1-g5(92,110,n))+.022*g5(76,104,n)*(1-g5(203,208,n)):.022*g5(228,262,n)*(1-g5(1890,1906,n)),paw=(x,z,a,b,d=.020)=>({x,z,w:.040,v:n=>d*g5(a-2.5,a+1.5,n)*(1-g5(b,b+3,n))-.30*d*push(n-b-3,3)});
 const DENTS=[{x:0,z:.74,w:.085,v:SEAT},
  // the cat climbs to the front (W, 28c_cat_climb.js)
  paw(-.040,.625,1902,1902.5),paw(-.118,.470,1909.5,1914.5,.012),paw(.042,.600,1904.5,1905.5),paw(-.062,.430,1913,1919,.008),paw(-.052,.775,1898.5,1906.5,.024),paw(-.112,.540,1915,1918.5,.018),paw(-.140,.420,1927,1930.5,.008),paw(.050,.790,1901,1911,.024),paw(-.055,.495,1919.5,1923,.016),paw(-.095,.360,1931.5,1935.5,.006)];

 // ---- the way, as packed: rows for the pictures of the film it was read from, each with its number n
 let W_=null;const way=()=>{if(W_)return W_;const buf=ASSET['straw_way.bin'];if(!buf)return W_={n:null};const hl=new DataView(buf).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl)));let o=4+hl;o+=(4-o%4)%4;const N=h.N,C=h.ch.length,d=new Int16Array(buf,o,N*C),T=new Float32Array(N*C);
  for(let c=0;c<C;c++){let a=0;for(let i=0;i<N;i++){a=(a+d[c*N+i])<<16>>16;T[i*C+c]=a*h.q[c];}}const n=new Float64Array(N);let k=0;for(const[a,m]of h.runs)for(let i=0;i<m;i++)n[k++]=a+i;let B=null;if(h.b){const[bn,bc]=h.b,e=new Int16Array(buf,o+2*N*C,bn*bc);B=new Float32Array(bn*bc);for(let c=0;c<bc;c++){let a=0;for(let i=0;i<bn;i++){a=(a+e[c*bn+i])<<16>>16;B[i*bc+c]=a*h.b[3];}}}return W_={n,T,C,N,B,b:h.b};};
 // the resting shape of the bundle (it.broom) for the picture being drawn: evened out over the whole way (pack.mjs), so that nothing but the springs moves the straw. How far it sways by itself (bq[2]) stays as the picture says
 const calm=(b=BROOM0)=>{const w=way();if(!w.B)return b;const[bn,C,st]=w.b,x=clamp(film(NOW)/st,0,bn-1.001),i=Math.floor(x),t=x-i,v=c=>w.B[i*C+c]*(1-t)+w.B[(i+1)*C+c]*t;return{...b,br:[v(0),v(1),v(2),v(3)],bq:[min(.12,v(4))/* the straws lie side by side, or from behind they look like tangled hay */,v(5),b.bq[2],.6*v(7)],bs:[v(8),v(9),v(10),v(11)],soft:max(v(12),.95-.45*wetAt(NOW))/* less, and single straws glitter as she flies */,n:v(13)};};
 // the order of the film: at[m] the picture of the flight that is film picture m; its row in the way
 let O_=null;const order=()=>{if(O_)return O_;const M_=TEMPO.length(),at=new Float64Array(M_),row=new Int32Array(M_),w=way(),R=new Map();if(w.n)w.n.forEach((n,i)=>R.set(n,i));let last=0;for(let m=0;m<M_;m++){at[m]=TEMPO.at(m);const r=R.get(at[m]);
   if(r!==undefined)last=r;else if(w.n){let b=last,bd=1e9;for(let i=max(0,last-400);i<min(w.N,last+400);i++){const e=abs(w.n[i]-at[m]);if(e<bd){bd=e;b=i;}}if(bd>1e8)b=last;last=b;}row[m]=last;}
  // from the flight back to the film: pictures 7000-7299 lie in the middle
  const S=Array.from(at,(n,m)=>[n,m]).sort((a,b)=>a[0]-b[0]);return O_={M:M_,at,row,S};};
 const film=n=>{const{S}=order();let a=0,b=S.length-1;if(n<=S[0][0])return S[0][1];if(n>=S[b][0])return S[b][1];while(b-a>1){const c=(a+b)>>1;S[c][0]<=n?a=c:b=c;}const d=S[b][0]-S[a][0],t=(n-S[a][0])/d;return abs(S[b][1]-S[a][1])>1.5?(d>1.5&&t>.5?S[b][1]:S[a][1]):mix(S[a][1],S[b][1],t);};

 // ---- the springs
 const GN=7;   // slim, long, wet, flutter, speed, spare, spare
 let T_=null;const table=()=>{if(T_)return T_;const{M:N,at,row}=order(),w=way(),D=new Int16Array(N*G*4),Q=new Float32Array(N*GN),H=4,h=1/H;
  const g=Array.from({length:G},(_,i)=>{const k=i%A,a=(k+.5)/A*TAU,out=i<A;return{a,c:Math.cos(a),s:Math.sin(a),r:out?1:.5,w1:(.325*(1+.17*(hs(i,1)-.5)*2)*(out?1:.93))**2,w2:(.94*(1+.14*(hs(i,2)-.5)*2))**2,z1:.27+.07*hs(i,3),own:.75+.5*hs(i,4),sag:hs(i,6),l:i<A?(k+A-1)%A:A+(k+A-1)%A,n:i<A?(k+1)%A:A+(k+1)%A,o:i<A?A+k:k};});
  const s=new Float64Array(G*8),c=new Float64Array(G*2),GP=new Float64Array(G*2);let S=1.05,Sv=0,L=1,Lv=0;const q0=new Float64Array(12),R=i=>{const j=row[i]*w.C;return w.T?w.T.subarray(j,j+w.C):q0;};
  const o={};for(let m=-40;m<N;m++){const n=m<0?at[0]:at[m],r=R(max(0,m)),[wx,wy,wz,ux,uy,uz,kx,ky,sx,sy,gas,air]=r,p=R(max(0,m-1)),v=clamp(air,0,1.6),v2=v*v,wet=wetAt(n);
   o.x=o.y=o.S=o.L=o.q=0;o.k=1;o.g=null;for(const e of EV)if(n>=e[0]&&n<=e[1])e[2](n,o,m);
   // turned with the broom the tips stay behind (inertia); in a bend they are carried outwards, away from the middle of the curve (kx, ky: how the way bends, degrees a second, seen from the broom); the stream of the air draws them into its own direction
   const bend=x=>.088*Math.tanh(x/52),X=-2.3*.65*o.k*(wy-p[1])/.105+o.k*bend(-kx)+.20*o.k*sx*v2/(1+v2)+o.x,Y=2.3*.65*o.k*(wx-p[0])/.105+o.k*bend(-ky)+.20*o.k*sy*v2/(1+v2)+o.y-uy*SAG,X_=X-ux*SAG,
    twist=o.k*clamp(-wz*3.2,-.35,.35),shiver=(.0045+.0085*v)*(1-.45*wet)+o.q;
   const open=1.05-.13*sstep(.25,1.35,v)-.24*Math.tanh(max(0,gas)*.9)+(n>5900&&n<6400?.10:.36)*Math.tanh(max(0,-gas)*.9)-.21*wet+o.S,slim=open<1.12?open:1.12+.24*Math.tanh((open-1.12)/.24)/* it stays a brush */,long=1+.06*Math.tanh(max(0,gas)*.8)-.05*Math.tanh(max(0,-gas)*.8)+o.L;
   let gp=null;if(o.g){gp=GP.fill(0);g.forEach((q,i)=>{for(const f of o.g){const e=f(q,n);gp[2*i]+=e[0];gp[2*i+1]+=e[1];}});}
   for(let u=0;u<H;u++){for(let i=0;i<G;i++){const b=i*8,l=g[i].l*8,k=g[i].n*8,f=g[i].o*8;c[2*i]=(s[l]+s[k])*.35+s[f]*.30-s[b];c[2*i+1]=(s[l+1]+s[k+1])*.35+s[f+1]*.30-s[b+1];}
    for(let i=0;i<G;i++){const q=g[i],b=i*8,t=m+u*h,w1=q.w1*(1+.35*v2-.30*wet),z=2*(q.z1+.10*v+.16*wet)*Math.sqrt(w1),nx=shiver*(.62*noise(t/6.1+i*3.3,20+i)+.50*noise(t/2.7,60+i)),ny=shiver*(.62*noise(t/6.7+i*5.1,100+i)+.50*noise(t/2.9,140+i));
     const rad_=.13*(slim-1)*.35*q.own*q.r;let fx=X_*q.own+nx+q.c*rad_-q.s*twist*.13*q.r,fy=Y*q.own+ny+q.s*rad_+q.c*twist*.13*q.r;const sg=wet*(.012+.050*q.sag);fx-=ux*sg;fy-=uy*sg;if(gp){fx+=gp[2*i];fy+=gp[2*i+1];}
     s[b+4]+=(w1*(fx-s[b])+.55*w1*c[2*i]-z*s[b+4])*h;s[b+5]+=(w1*(fy-s[b+1])+.55*w1*c[2*i+1]-z*s[b+5])*h;
     // the second way of bending: the tip whips back against the middle
     const dr=wet*(.004+.016*q.sag),jx=(fx-s[b])*.10+nx*.35-ux*dr,jy=(fy-s[b+1])*.10+ny*.35-uy*dr;s[b+6]+=(q.w2*(jx-s[b+2])-2*.24*Math.sqrt(q.w2)*s[b+6])*h;s[b+7]+=(q.w2*(jy-s[b+3])-2*.24*Math.sqrt(q.w2)*s[b+7])*h;
     s[b]+=s[b+4]*h;s[b+1]+=s[b+5]*h;s[b+2]+=s[b+6]*h;s[b+3]+=s[b+7]*h;}
    Sv+=(.17*(slim-S)-.27*Sv)*h;S+=Sv*h;Lv+=(.20*(long-L)-.34*Lv)*h;L+=Lv*h;}
   if(m<0)continue;const d=m*G*4;for(let i=0;i<G;i++){const b=i*8,x=s[b],y=s[b+1],l=Math.hypot(x,y),k=l<1e-6?1:.21*Math.tanh(l/.21)/l;D[d+4*i]=clamp(x*k*1e5,-32e3,32e3);D[d+4*i+1]=clamp(y*k*1e5,-32e3,32e3);D[d+4*i+2]=clamp(s[b+2]*1e5,-32e3,32e3);D[d+4*i+3]=clamp(s[b+3]*1e5,-32e3,32e3);}
   Q.set([clamp(S,.45,1.7),clamp(L,.8,1.25),wet,(.45+.35*v+12*o.q)*(1-.7*wet),v,0,0],m*GN);}
  return T_={N,D,Q};};
 const read=(m,g,q)=>{const{N,D,Q}=table(),x=clamp(m,0,N-1),i=min(Math.floor(x),N-2),t=x-i,a=i*G*4,b=a+G*4;if(g)for(let k=0;k<G*4;k++)g[k]=(D[a+k]*(1-t)+D[b+k]*t)*1e-5;if(q)for(let k=0;k<GN;k++)q[k]=Q[i*GN+k]*(1-t)+Q[(i+1)*GN+k]*t;};

 // ---- one picture
 let NOW=0;const on=()=>JOURNEYS()&&!!way().n,JOURNEYS=()=>TEMPO.own&&!PRE&&girlFlies();
 const C_=new Map(),state=(n=NOW)=>{let s=C_.get(n);if(s)return s;const m=film(n),a=new Float32Array(G*4),b=new Float32Array(G*4),q=new Float32Array(GN);read(m,a,q);read(m-2.6,b,null);const me=new Float32Array(4);for(let i=0;i<G;i++)for(let k=0;k<4;k++)me[k]+=a[4*i+k]/G;
  const dt=[];for(const e of DENTS){const v=e.v(n);if(abs(v)>.0004)dt.push([e.x,e.z,v,e.w]);}dt.sort((x,y)=>abs(y[2])-abs(x[2]));while(dt.length<4)dt.push([0,9,0,1]);
  s={m,n,a,b,q,me,U:{uGa:a,uGb:b,uGm:me,uGl:q.slice(0,4),uDt:new Float32Array(dt.slice(0,4).flat())}};if(C_.size>40)C_.clear();C_.set(n,s);return s;};
 const c1=t=>t<=0?0:t<=1?t*t*(3-t)/2:1+1.5*(t-1),c2=t=>t<=0?0:t<=1?4*t*t*(t-.75):1+3*(t-1);
 const shift=(z,a=PI/2,n)=>{const s=state(n),t=(z-Z0)/LZ,x=((a/TAU)%1+1)%1*A-.5,i=Math.floor(x),f=x-i,k=((i%A)+A)%A,l=(k+1)%A,g=j=>s.a[4*k+j]*(1-f)+s.a[4*l+j]*f;return[g(0)*c1(t)+g(2)*c2(t),g(1)*c1(t)+g(3)*c2(t)];};
 const dentAt=(x,z,n)=>{const d=state(n).U.uDt;let y=0;for(let i=0;i<4;i++)y+=d[4*i+2]*Math.exp(-((x-d[4*i])**2+(z-d[4*i+1])**2)/d[4*i+3]**2);return y;};
 // for whoever sits on the straw (28_cat.js, 28f): p, a point of the resting surface over the place z, as the straw lies now
 const seat=(p,z,x=0)=>{if(!on())return p;const s=state(),t=max(0,(z-Z0)/LZ),d=shift(z),k=mix(1,s.q[0],sstep(.10,.55,t)),e=mix(1,s.q[1],sstep(0,.5,t));return[p[0]+d[0],p[1]*k+d[1],p[2]>.46?.46+(p[2]-.46)*e:p[2]];};
 const surface=(n,b=BROOM0,K=12)=>{const[len,rad,yaw,pit]=b.br,q=b.bq,bs=b.bs||BROOM0.bs,lq=(len-.1)/.9,cy=cos(yaw),sy=sin(yaw),cp=cos(pit),sp=sin(pit),live=!!way().n&&TEMPO.own,s=live?state(n):null,o=[];
  const turn=(x,y,z)=>{const d=z-.46;if(d<=0)return[x,y,z];const a=x*cy+d*sy,c=d*cy-x*sy,w=sstep(0,.12,d);return[mix(x,a,w),mix(y,y*cp+c*sp,w),mix(z,c*cp-y*sp+.46,w)];};
  for(let i=0;i<=K;i++){const t=i/K,k=sstep(.08,.62,t)*t,S=s?mix(1,s.q[0],sstep(.10,.55,t)):1,L=s?mix(1,s.q[1],sstep(0,.5,t)):1,r=min((.040+.135*Math.pow(t,.85)+.02*sin(PI*t))*mix(1,rad*(1+q[3]*t),sstep(.12,.40,t)),.044+max(.05,(.1235*rad*(1+.42*q[3])-.044)*3.4)*max(0,t-.118))*S,h=r*mix(1,bs[0],sstep(.10,.45,t)),y0=-.010*k*k+q[1]*k;let z=Z0+LZ*(t*lq+.1*(1-lq)*(1-exp(-10*t)));if(z>.46)z=.46+(z-.46)*L;
   const me=s?[s.me[0]*c1(t)+s.me[2]*c2(t),s.me[1]*c1(t)+s.me[3]*c2(t)]:[0,0],u=s?shift(Z0+LZ*t,PI/2,n):[0,0];o.push({t,c:turn(me[0],y0+me[1],z),r,h,top:turn(u[0],y0+h+u[1]-(s?dentAt(0,z,n):0),z)});}
  for(let i=0;i<=K;i++){const a=o[max(0,i-1)].top,b=o[min(K,i+1)].top,d=V.norm(V.sub(b,a)),y=[0,1,0];o[i].n=V.norm(V.mad(y,d,-V.dot(y,d)));}return o;};

 return{A,G,EV,WET,DENTS,wetAt,way,calm,order,film,table,state,on,shift,seat,surface,push,line,g5,hs,noise,Z0,LZ,get now(){return NOW;},set now(n){NOW=n;}};})();

// ---------- the same straw shaders (26_rider_gpu.js), bent by the guides ----------
const G_LIVE_STRAW=`uniform vec4 uGa[40],uGb[40],uGl,uDt[4]; // guides now and a moment ago: how far the tip is moved (xy), the second way of bending (zw) | slim, long, wet, flutter | where something presses: x, z, how deep, how wide
int gI=-1,gJ;float gF,gO;
float lc1(float t){return t<=1.?t*t*(3.-t)*.5:1.+1.5*(t-1.);}float lc2(float t){return t<=1.?4.*t*t*(t-.75):1.+3.*(t-1.);}
// aS: angle, place, aU: lock. Neighbours of one lock hold together; wet straw keeps to one guide alone and hangs in strands
vec3 live_(vec3 p,float t,float id){if(gI<0){float x=fract(mix(aS.x,aU.x,.6)/6.2831853)*20.-.5,i=floor(x),f=x-i,k=mix(.32,.06,uGl.z);f=smoothstep(.5-k-.18,.5+k+.18,f);gI=int(mod(i,20.));gJ=int(mod(i+1.,20.));gF=f;gO=smoothstep(.40,.95,aU.y);}
 // The last part of each lock takes most of its motion from one guide.
 // Preserve the individual lag near the root and on stray or wet stems.
 float gather=.85*smoothstep(.5,.92,t)*(1.-step(.1,aU.w))*(1.-uGl.z);
 float own=.80+.42*mix(hs(id,31.),hs(aU.x,31.),gather);
 float late=mix(hs(id,32.),hs(aU.x,32.),gather)*mix(.95,.4,uGl.z);t=max(t,0.);own=mix(1.,own,smoothstep(.22,.60,t));/* near the binding they lie as one: there the hem of the dress rests on them */
 vec4 a=mix(mix(uGa[gI+20],uGa[gJ+20],gF),mix(uGa[gI],uGa[gJ],gF),gO),b=mix(mix(uGb[gI+20],uGb[gJ+20],gF),mix(uGb[gI],uGb[gJ],gF),gO),g=mix(a,b,late)*own;
 p.xy*=mix(1.,uGl.x*(1.+.10*(mix(hs(id,33.),hs(aU.x,33.),gather)-.5)),smoothstep(.10,.55,t));if(p.z>.46)p.z=.46+(p.z-.46)*mix(1.,uGl.y,smoothstep(0.,.5,t));
 // wet: the outer straws are drawn to the middle of their strand
 if(uGl.z>0.){float w=uGl.z*smoothstep(.22,.90,t)*.86*(1.-step(.1,aU.w)),m=(float(gI)+(gF>.5?1.5:.5))/20.*6.2831853,r=length(p.xy);p.xy=mix(p.xy,vec2(cos(m),sin(m))*r*mix(.78,1.04,hs(id,34.)),w*smoothstep(.2,.7,aU.y));}
 if(uGl.z>0.&&p.z>.46)p.z=.46+(p.z-.46)*(1.-uGl.z*smoothstep(.25,.9,t)*(.24*hs(float(gF>.5?gJ:gI),35.)+.05*hs(id,36.)));/* strands of different length */
 if(aU.w>.1)p.z=min(p.z,1.10+.30*(p.z-1.10));/* the few long ones that stand off stay near the others */vec2 d=g.xy*lc1(t)+g.zw*lc2(t);p.z-=.6*dot(d,d)/max(p.z-.42,.12);p.xy+=d;
 for(int i=0;i<4;i++){vec2 e=p.xz-uDt[i].xy;float w=uDt[i].w,h=uDt[i].z*smoothstep(-.03,.05,p.y),k=exp(-dot(e,e)/(w*w));if(w>.06){float s=e.x/w,b=smoothstep(.64,.74,p.z)*exp(-e.y*e.y/(w*w*2.2));p.x+=h*1.7*s*exp(-.55*s*s)*b;p.y+=h*1.5*s*s*exp(-.8*s*s)*b;}p.y-=h*k;}
 return p;}
`;
// the binding (27la_broom_binding.js): the blunt ends of straw before the cord are not drawn, and under the collar every straw stays inside it
const G_STRAWL=(()=>{const at='\n float zr=p.z-.46;',s=G_STRAWV.replace('vec3 path(float s,float id){',G_LIVE_STRAW+BIND.GLSL+'vec3 path(float s,float id){').replace('if(aU.w>.5){','if(aU.w>.5){return vec3(0.,0.,.430+.002*s);').replace(at,'p=live_(p,t,id);if(p.z<.505)p.xy*=min(1.,.86*collar_(p.z)/max(length(p.xy),1e-4));'+at);if(!s.includes('p=live_(p,t,id)')||!s.includes('uDt[4]')||!s.includes('.430+.002*s'))console.log('straw: the shader has changed, 27m does not fit');return s;})();
const VS_GSTRAW=VS_RSTRAW.replace(G_STRAWV,()=>G_STRAWL),VS_GSTRAWD=VS_RSTRAWD.replace(G_STRAWV,()=>G_STRAWL);
const FS_GSTRAW=FS_RSTRAW.replace('uniform vec2 uJx;','uniform vec2 uJx;uniform vec4 uGl;')
 // wet straw: darker, a little redder, with a sharp wet shine
 .replace(' vec3 Na=normalize(mix(O,N,.55));',' if(uGl.z>0.){/* between the wet strands one sees into the bundle: straw in the shade, no black cleft */float w=uGl.z*(1.-gK.z),a_=dot(alb,vec3(.3,.6,.1)),b_=dot(uStrawA,vec3(.3,.6,.1))*(.50+.25*rn);ao=mix(ao,max(ao,.52+.14*rn),w);alb*=mix(1.,max(1.,min(b_/max(a_,1e-4),5.)),w);alb*=mix(vec3(1.),vec3(.36,.30,.25),uGl.z);}\n vec3 Na=normalize(mix(O,N,.55));').replace('*.030*sp*','*(.030+.045*uGl.z)*sp*')
 // one colour from the binding to the tips: no dark roots; the grooves between the locks begin softly behind the cord
 .replace('c=mix(c,bundle,.81*(1.-gK.z));','c=mix(c,bundle*mix(vec3(1.),vec3(.36,.30,.25),uGl.z),(.81-.36*uGl.z)*(1.-gK.z));')
 .replace('/dot(own,vec3(.3,.6,.1)),.50);','/dot(own,vec3(.3,.6,.1)),.70);')
 .replace('(1.-smoothstep(.02,.24,tt))*.40*','0.*').replace('ao*=.78+.22*smoothstep(.10,.24,tt);','ao*=.90+.10*smoothstep(.10,.24,tt);').replace('min(1.,uBs.w*(1.-gK.z)*1.15)','(.25+.75*smoothstep(.12,.55,tt))*min(1.,uBs.w*(1.-gK.z)*1.15)');
if(!FS_GSTRAW.includes('(.3,.6,.1)),.70);')||!FS_GSTRAW.includes('.90+.10*smoothstep')||!FS_GSTRAW.includes('.25+.75*smoothstep(.12,.55,tt)')||!FS_GSTRAW.includes('uStrawD,0.*'))console.log('straw: the roots of the straw have changed, 27m does not fit');
if(!FS_GSTRAW.includes('.045*uGl.z')||!FS_GSTRAW.includes('vec3(.36,.30,.25)'))console.log('straw: the light of the straw has changed, 27m does not fit');
// the dark core between the straws goes with the middle of them
const VS_STRAWSKIN=VS_SKIN.replace('vec3 core(vec3 r){','uniform vec4 uGl,uGm;vec3 core(vec3 r){').replace('float z=r.z-.46;vec3 o=','r.xy*=mix(1.,uGl.x,smoothstep(.10,.55,t));if(r.z>.46)r.z=.46+(r.z-.46)*mix(1.,uGl.y,smoothstep(0.,.5,t));{float q=min(max(t,0.),1.);r.xy+=uGm.xy*q*q*(3.-q)*.5+uGm.zw*4.*q*q*(q-.75);}float z=r.z-.46;vec3 o=')
 // bone 18 is the broom. Its old ring and dark core are drawn together to nothing (27la); points marked in the second place belong to collar and cord: they only turn with the straw; marked in the third: the new inside
 .replace('if(b.x==18&&r.z>.46)r=core(r);','if(b.x==18){if(b.y==18){float z=r.z-.46;vec3 o=vec3(r.x*cos(uBr.z)+z*sin(uBr.z),r.y,z*cos(uBr.z)-r.x*sin(uBr.z));o=vec3(o.x,o.y*cos(uBr.w)+o.z*sin(uBr.w),o.z*cos(uBr.w)-o.y*sin(uBr.w)+.46);r=mix(r,o,smoothstep(0.,.12,z));}else if(b.z!=18){float at_=length(r.xy);if(r.z>.475||r.z>.42&&at_>.0175)r=vec3(r.xy*.01,min(r.z,.475));}else r=core(r);}');
if(!VS_STRAWSKIN.includes('float at_=')||!VS_STRAWSKIN.includes('uGm.zw*4.'))console.log('straw: the skin shader has changed, 27m does not fit');
// the programs of the flight, made when they are first asked for (27_rider.js): straw, its shadow, skin
STRAWLIFE.prog=(R,k)=>k==='skin'?R.skinG||=skinProg(VS_STRAWSKIN):k==='straw'?R.p.strawG||=new Prog('gstraw',FS_GSTRAW,VS_GSTRAW):R.p.strawGD||=new Prog('gstrawd',FS_RDEP,VS_GSTRAWD);
// what the shaders get for the picture being drawn, null outside the flight
STRAWLIFE.uniforms=b=>{if(!STRAWLIFE.on())return null;const s=STRAWLIFE.state();return{...s.U,flutter:s.q[3],uHT:s.m/FPS};};

// ---------- a few straws that come loose (at the blast, in the great wave, at the landing), and drops that fly off the wet tips ----------
// one loose straw is two vec4 in the broom's space: middle and how far it is bent, half its length as a vector
const VS_GLOOSE=(()=>{const i=VS_RSTRAW.indexOf('void main(){'),j=VS_RSTRAW.indexOf('void straw(out'),h=G_STRAWV.indexOf('vec3 path(float s,float id){'),k=VS_RSTRAW.indexOf(G_STRAWV);
 return VS_RSTRAW.slice(0,k)+G_STRAWV.slice(0,h)+'uniform vec4 uLo[24];const vec4 LS_=vec4(.3,1.,1.,.5),LU_=vec4(.3,1.,.6,0.);vec3 path(float s,float id){int i=int(id)*2;vec4 a=uLo[i],b=uLo[i+1];float u=2.*s-1.;vec3 d=b.xyz;return a.xyz+d*u+normalize(cross(d,vec3(.31,.9,.27))+1e-5)*a.w*(1.-u*u);}\n'+VS_RSTRAW.slice(j,i)+VS_RSTRAW.slice(i).replace(/\baS\b/g,'LS_').replace(/\baU\b/g,'LU_');})();
STRAWLIFE.extras=(()=>{const S=STRAWLIFE,hs=S.hs,TAU_=2*PI;let P=null,D=null,VA=null;
 // on the way the straw is torn off where it sits and stays behind: [picture, side, how it is thrown]. It turns over slowly, is carried up and to its side and is gone behind the eye
 const FLY=[[206,.6],[207,2.7],[207.5,4.4],[209,1.7],[211,5.5],[214,3.3],[2840,1.2],[2841,2.3],[2843,.3],[2845,5.0]],LIFE=46;
 // at the landing they are swept off, fall on the path and lie there: [picture of what she does, side]
 const FALL=[[9083,4.4],[9085,5.1],[9087,4.0],[9090,5.6],[9093,4.7],[9096,3.7]];
 const straw=(o,p,d,l,b)=>{const v=V.mul(V.norm(d),l/2);o.push(...p,b,...v,0);};
 const tip=(a,z=1.14)=>{const u=S.shift(z,a),q=S.state().q[0];return[.155*q*cos(a)+u[0],.155*q*sin(a)+u[1],z];};
 const loose=(n,U)=>{const o=[];FLY.forEach(([t0,a],i)=>{const t=n-t0;if(t<0||t>LIFE)return;const p=tip(a),r=k=>hs(i*7+k,51)-.5,e=t*t/(1+t*.045);
    // the eye flies three metres behind: they go past it on their own side
    const w=[cos(a)*(.30+.25*r(1))+.2*r(2),sin(a)*(.24+.2*r(3))+.06],q=[p[0]+w[0]*.0052*e+.02*sin(t*.31+i)*t/12,p[1]+w[1]*.0040*e-.00035*t*t,p[2]+.0045*e+.010*t];
    const near=V.len(V.sub(q,U.uEyeR)),f=.10*t*(1+.8*r(4)),d=[.75*sin(f)*cos(a)+.25*r(5)*t/10,.75*sin(f)*sin(a+.6),cos(f)];straw(o,q,d,(.10+.07*hs(i,53))*sstep(.45,1.4,near)/* close to the eye it would be a beam */,.002+.004*hs(i,54));});
  if(n>5940&&n<6400){const N=NIGHTFALL,act=N.act(n+3119),i_=M.invRigid(U.uM);FALL.forEach(([t0,a],i)=>{const t=act-t0;if(t<0)return;const r=k=>hs(i*5+k,57)-.5,m=N.her(t0),m1=N.her(t0-1),q=[.10*cos(a),.10*sin(a),.80],p0=M.pt(m,q),v=V.sub(p0,M.pt(m1,q));
    // thrown up a hand high, the air stops it, it sails down and comes to rest on the path
    const k=(1-Math.exp(-t*.075))/.075,x=[p0[0]+v[0]*.55*k+.010*r(1)*k,0,p0[2]+v[2]*.55*k+.010*r(2)*k],y0=N.ground(x[0],x[2])+.006,up=max(0,p0[1]-y0)+(.030+.012*r(3))*t-.0011*t*t,y=y0+max(0,up),air=min(1,up/.10),lie=up<=0?1:0,yaw=r(4)*5+air*.0+.06*min(t,46+10*r(5)),pit=lie?0:.7*sin(t*.16+i)*max(0,min(1,air));
    straw(o,M.pt(i_,[x[0],y,x[2]]),M.dir(i_,[cos(yaw)*cos(pit),sin(pit),sin(yaw)*cos(pit)]),.15+.08*hs(i,58),.002+.005*hs(i,59));});}
  return o;};
 // drops: each has its guide and its rhythm. They gather at the tip, are torn off and fly back in short bright streaks
 const ND=36,drops=(n,wet)=>{const p=[],v=[];if(wet<.3)return null;const rain=wet>.9?1:sstep(.3,.9,wet)*(n<3140?1:.45);for(let i=0;i<ND;i++){const T=20+9*hs(i,61),x=n/T+hs(i,62),c=Math.floor(x),t_=(x-c)*T,t=max(0,t_-5)/* it gathers at the tip first */,a=TAU_*hs(i*3+c*17,63),L=13+5*hs(i,64);if(t_>L||hs(i+c*31,65)>rain){p.push(0,0,-9,0);v.push(0,0,0,0);continue;}
   const q=tip(a,1.02+.17*hs(i+c,66)),r=k=>hs(i*3+k+c*7,67)-.5,f=.012*t*t+.05*t,vz=.024*t+.05,dx=.016*cos(a)+.018*r(1),dy=.012*sin(a)+.016*r(2)-.0011*t;p.push(q[0]+dx*t,q[1]+dy*t,q[2]+f,.55*sstep(0,4,t_)*sstep(L,L*.6,t_));v.push(dx*.30,dy*.30,vz*.30*(.4+.6*hs(i*2+c,69)),.0006+.0011*hs(i+c,68)**2);}return{uP:p,uV:v};};
 return(R,it,cam,U)=>{const n=S.now,L=loose(n,U);if(L.length){P||=new Prog('gloose',FS_GSTRAW,VS_GLOOSE);const k=L.length/8;while(L.length<96)L.push(0,0,-9,0);P.use({...U,uLo:L,uSeg:12,uWide:max(U.uWide,.55)});gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,26,k);}
  const wet=S.wetAt(n),d=wet>.3?drops(n,wet):null;if(!d)return;D||=new Prog('gdrop','uniform vec3 uSky,uHor,uSunC;in vec2 q;in float vA;layout(location=0)out vec4 oC;void main(){float a=vA*exp(-q.x*q.x*3.)*(1.-q.y*q.y);oC=vec4((uSky*.6+uHor*.55+uSunC*.05)*a,a);}',`#version 300 es
precision highp float;precision highp int;uniform mat4 uM,uVPo;uniform vec4 uP[${ND}],uV[${ND}];uniform vec3 uEyeR;uniform float uPxS;out vec2 q;out float vA;
void main(){vec4 a=uP[gl_InstanceID],v=uV[gl_InstanceID];q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec3 e=uEyeR-a.xyz;float d=length(e),w=max(v.w,1.1*d*uPxS);vA=a.w*min(1.,v.w/w+.12);vec3 s=normalize(cross(v.xyz+vec3(0.,0.,1e-4),e));gl_Position=uVPo*(uM*vec4(a.xyz+s*q.x*w*1.6+v.xyz*q.y*.5+normalize(v.xyz+1e-5)*q.y*w,1.));}`);
  gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);blendPre();gl.depthMask(false);D.use({uSky:U.uSky,uHor:U.uHor,uSunC:U.uSunC,uM:U.uM,uVPo:U.uVPo,uEyeR:U.uEyeR,uPxS:U.uPxS,...d});gl.bindVertexArray(VA||=gl.createVertexArray());gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,ND);gl.drawBuffers(POST.fg.at);gl.depthMask(true);gl.disable(gl.BLEND);};})();
