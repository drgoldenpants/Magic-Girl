// ---------- the one flight only: the backs of the train (owner: closed, and in detail). The film with cuts never sees them ----------
// Three closed ends, drawn with the train's own program, light and shadow (36_train.js), in the numbers of its mesh (1 unit = 1 m, z towards the end of the train):
//   the wagon: boarded end wall with door, windows, ladder, brake wheel, number, tail lamps; platform with railing, canopy, buffers, coupling, hoses; steps, tool boxes and rods under the floor
//   the long sides of the wagon: posts, windows, sliding door, number
//   running gear of the locomotive: valve gear, sand pipes, brakes, bearings
//   the top of the tender: joints, walk, rails, water hole, chest, hose
//   the two cabs: riveted rear wall with hatch, lit windows, rails, pipes and tools
// Material 31 is their own: e 0 red paint, 1 red glass with its lamp behind, 2 window with the warm light of the inside, 3 white paint
const TRAINEND=(()=>{
 const st=14,CAR=27,DARK=3,STEEL=6,BRIGHT=10,BRASS=5,PLATE=24,WOOD=18,GOLD=26,ROOF=15,BLACK=4,OWN=31,TOPP=25;let V_=[],I_=[],L_=[],K=0,MAP=null;   // MAP puts a part drawn from the front (x to the right, y up, z towards the eye) somewhere else
 // what each corner sees of the six directions: a free surface, less where something stands before it (ao, and from above: up)
 const vert=(p,n,m,e,ao,up)=>{L_.push(p);if(MAP)[p,n]=MAP(p,n);const t=(v,s)=>{const q=v*v,c=.75*v-.25*q*v,w=(1+q)*.25;return Math.sqrt(2*w*max(.5+s*c,.04)*ao);};V_.push(...p,...n,m+K,t(n[1],1)*Math.sqrt(up),t(n[1],-1),e,t(n[0],1),t(n[0],-1),t(n[2],1),t(n[2],-1));return V_.length/st-1;};
 const O=(o,k,d)=>o&&o[k]!=null?o[k]:d;
 const face=(P,n,m,o)=>{const e=O(o,'e',0),a=O(o,'ao',.85),u=O(o,'up',.8),i=P.map(p=>vert(p,n,m,e,a,u));for(let k=1;k<i.length-1;k++)I_.push(i[0],i[k],i[k+1]);};
 // a box with broken edges: they catch the light
 const box=(c,h,m,o)=>{const b=min(O(o,'b',.008),...h.map(v=>v*.45)),P=(s,k)=>c.map((v,i)=>v+s[i]*(h[i]-(i===k?0:b)));
  for(let k=0;k<3;k++)for(const s of[-1,1]){const u=(k+1)%3,v=(k+2)%3,n=[0,0,0];n[k]=s;face([[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,d])=>{const q=[0,0,0];q[k]=s;q[u]=a;q[v]=d;return P(q,k);}),n,m,o);}
  for(let k=0;k<3;k++)for(const a of[-1,1])for(const d of[-1,1]){const u=(k+1)%3,v=(k+2)%3,n=[0,0,0];n[u]=a*.7071;n[v]=d*.7071;const q=s=>{const r=[0,0,0];r[k]=s;r[u]=a;r[v]=d;return r;};face([P(q(-1),u),P(q(1),u),P(q(1),v),P(q(-1),v)],n,m,o);}};
 // a round bar along a line of points; closed ends
 const tube=(L,r,m,o)=>{const N=O(o,'n',8);let up=null;const R=L.map((p,i)=>{const d=V.norm(V.sub(L[min(i+1,L.length-1)],L[max(i-1,0)]));let x=up?V.sub(up,V.mul(d,V.dot(up,d))):V.cross(d,abs(d[1])<.9?[0,1,0]:[1,0,0]);x=V.norm(x);up=x;const y=V.cross(d,x),rr=Array.isArray(r)?r[i]:r;return Array.from({length:N+1},(_,k)=>{const a=k/N*TAU,n=V.add(V.mul(x,cos(a)),V.mul(y,sin(a)));return vert(V.mad(p,n,rr),n,m,O(o,'e',0),O(o,'ao',.85),O(o,'up',.8));});});
  for(let i=0;i<L.length-1;i++)for(let k=0;k<N;k++)I_.push(R[i][k],R[i][k+1],R[i+1][k],R[i][k+1],R[i+1][k+1],R[i+1][k]);
  if(!O(o,'open',0))for(const[i,j]of[[0,1],[L.length-1,L.length-2]]){const d=V.norm(V.sub(L[i],L[j])),c=vert(L[i],d,m,O(o,'e',0),O(o,'ao',.85),.8),q=R[i].map(k=>vert(L_[k],d,m,O(o,'e',0),O(o,'ao',.85),.8));for(let k=0;k<N;k++)I_.push(c,q[k],q[k+1]);}};
 const ring=(c,R,r,m,o)=>{const n=O(o,'seg',28);tube(Array.from({length:n+1},(_,i)=>[c[0]+cos(i/n*TAU)*R,c[1]+sin(i/n*TAU)*R,c[2]]),r,m,{n:6,open:1,...o});};
 const disc=(c,r,m,o)=>face(Array.from({length:22},(_,i)=>[c[0]+cos(i/22*TAU)*r,c[1]+sin(i/22*TAU)*r,c[2]]),[0,0,1],m,o);
 const rivet=(x,y,z,m,r=.013,o)=>{const c=vert([x,y,z+r*.8],[0,0,1],m,0,O(o,'ao',.85),.8),q=Array.from({length:7},(_,i)=>{const a=i/6*TAU;return vert([x+cos(a)*r,y+sin(a)*r,z],V.norm([cos(a),sin(a),.35]),m,0,O(o,'ao',.85),.8);});for(let i=0;i<6;i++)I_.push(c,q[i],q[i+1]);};
 const prof=L=>x=>{x=abs(x);let i=0;while(i<L.length-2&&x>L[i+1][0])i++;return mix(L[i][1],L[i+1][1],clamp((x-L[i][0])/(L[i+1][0]-L[i][0])));};
 // an upright sheet or board between x0 and x1, from the foot to the arch
 const strip=(x0,x1,y0,top,z0,z1,m,o)=>{const b=O(o,'b',.007),n=max(1,Math.ceil((x1-x0)/.12));for(let i=0;i<n;i++){const a=mix(x0+b,x1-b,i/n),c=mix(x0+b,x1-b,(i+1)/n);face([[a,y0,z1],[c,y0,z1],[c,top(c),z1],[a,top(a),z1]],[0,0,1],m,o);}
  for(const[x,s]of[[x0,-1],[x1,1]])face([[x-s*b,y0,z1],[x,y0,z1-b],[x,top(x),z1-b],[x-s*b,top(x-s*b),z1]],[s*.7071,0,.7071],m,o),face([[x,y0,z0],[x,y0,z1-b],[x,top(x),z1-b],[x,top(x),z0]],[s,0,0],m,{...o,ao:.35});};
 // a lit window: glass, frame, bars; round or with corners
 const window_=(x,y,z,w,h,m,o)=>{const t=O(o,'t',.026);if(o&&o.round){disc([x,y,z+.006],w,OWN,{e:2});ring([x,y,z+.012],w,t*.8,m);for(let i=0;i<8;i++)rivet(x+cos(i/8*TAU)*(w+t*1.6),y+sin(i/8*TAU)*(w+t*1.6),z,m,.008);tube([[x-w,y,z+.014],[x+w,y,z+.014]],.007,m);tube([[x,y-w,z+.014],[x,y+w,z+.014]],.007,m);return;}
  face([[x-w,y-h,z+.006],[x+w,y-h,z+.006],[x+w,y+h,z+.006],[x-w,y+h,z+.006]],[0,0,1],OWN,{e:2});for(const s of[-1,1]){box([x+s*(w+t*.4),y,z+.018],[t*.6,h+t,.02],m);box([x,y+s*(h+t*.4),z+.018],[w+t,t*.6,.02],m);}box([x,y,z+.016],[.013,h,.012],m);if(h>.25)for(const q of[-.33,.33])box([x,y+q*h,z+.016],[w,.011,.012],m);box([x,y-h-t*1.7,z+.03],[w+t*1.8,.012,.034],m);};
 const lamp=(x,y,z)=>{tube([[x,y,z],[x,y,z+.17]],[.060,.074],DARK,{n:18});ring([x,y,z+.17],.072,.013,BRASS);disc([x,y,z+.182],.064,OWN,{e:1});tube([[x,y+.06,z+.08],[x,y+.12,z+.08]],[.034,.022],DARK);tube([[x,y-.06,z+.06],[x,y-.16,z+.005]],.012,DARK);ring([x,y+.145,z+.08],.028,.006,BRIGHT,{seg:12});};
 const bail=(L,m=BRIGHT,r=.014)=>{tube(L,r,m);for(const p of[L[0],L.at(-1)])tube([[p[0],p[1],p[2]-.004],[p[0],p[1],p[2]+.012]],r*2.1,m);};   // a grab rail with its feet
 const FONT={4:'00010001100101010010111110001000010',7:'11111000010001000100010000100001000',2:'01110100010000100010001000100011111'};

 // ================= the wagon =================
 function wagon(){K=0;const Z=28.50,top=prof([[0,4.40],[.2,4.39],[.4,4.37],[.6,4.32],[.8,4.27],[1,4.21],[1.2,4.15],[1.4,4.05],[1.52,3.97]]),yb=1.24;
  // closed: a tight wall, then the boards on it, each a little different in depth
  strip(-1.49,1.49,1.02,x=>top(x)-.005,Z-.10,Z-.02,BLACK);
  const N=16;for(let i=0;i<N;i++){const x0=-1.44+2.88*i/N,x1=-1.44+2.88*(i+1)/N,d=.006*hash1(i*7.7);strip(x0+.003,x1-.003,yb,x=>top(x)-.02,Z-.02,Z+.022+d,CAR,{b:.011,ao:.80,up:.55});for(const y of[1.34,2.02,3.30])for(const s of[-.045,.045])rivet((x0+x1)/2+s,y,Z+.022+d,DARK,.007);}
  // corner posts, cross rails, the arch and the head beam
  for(const s of[-1,1]){strip(s*1.44-.062,s*1.44+.062,1.05,x=>top(x)-.01,Z-.02,Z+.060,DARK);for(let y=1.32;y<3.9;y+=.17)rivet(s*1.44,y,Z+.060,DARK,.013);}
  for(const y of[2.02,3.30])for(const s of[-1,1]){box([s*.93,y,Z+.045],[.45,.035,.018],DARK);}
  {const n=26,P=i=>{const x=-1.5+3*i/n;return[x,top(x)];};for(let i=0;i<n;i++){const a=P(i),b=P(i+1);face([[a[0],a[1]-.10,Z+.055],[b[0],b[1]-.10,Z+.055],[b[0],b[1]+.03,Z+.055],[a[0],a[1]+.03,Z+.055]],[0,0,1],DARK,{up:.5});face([[a[0],a[1]-.10,Z],[b[0],b[1]-.10,Z],[b[0],b[1]-.10,Z+.055],[a[0],a[1]-.10,Z+.055]],[0,-1,0],DARK,{ao:.4});if(i%2)rivet(a[0],a[1]-.035,Z+.055,DARK,.012);}}
  // the door, shut: frame, leaf with two sunk panels, window, handle, hinges, sill
  {const w=.37,y0=1.27,y1=3.40,z=Z+.03;for(const s of[-1,1])box([s*(w+.045),(y0+y1)/2,z+.03],[.045,(y1-y0)/2+.05,.034],DARK);box([0,y1+.045,z+.03],[w+.09,.045,.036],DARK);box([0,y0-.02,z+.05],[w+.10,.022,.075],BRIGHT);
   box([0,(y0+y1)/2,z+.010],[w-.004,(y1-y0)/2,.018],WOOD,{ao:.7});for(const[a,b]of[[1.38,1.86],[1.95,2.36]]){for(const s of[-1,1]){box([s*(w-.07),(a+b)/2,z+.036],[.028,(b-a)/2+.03,.010],WOOD);box([0,s>0?b:a,z+.036],[w-.07,.024,.010],WOOD);}box([0,(a+b)/2,z+.032],[w-.13,(b-a)/2-.05,.008],WOOD,{b:.014});}
   window_(0,2.86,z+.028,.235,.36,BRASS);tube([[.275,2.18,z+.03],[.275,2.18,z+.075],[.20,2.18,z+.080]],.012,BRASS);box([.275,2.18,z+.034],[.026,.06,.008],BRASS);for(const y of[1.55,2.45,3.22]){box([-w+.02,y,z+.040],[.085,.022,.010],DARK);tube([[-w-.012,y-.05,z+.05],[-w-.012,y+.05,z+.05]],.014,DARK);}
   for(const s of[-1,1])bail([[s*.50,1.62,z+.02],[s*.50,1.66,z+.085],[s*.50,2.62,z+.085],[s*.50,2.66,z+.02]]);}
  // two round windows; the number of the wagon over the door
  for(const s of[-1,1])window_(s*.79,2.72,Z+.03,.165,0,BRASS,{round:1});
  box([0,3.66,Z+.050],[.36,.115,.014],DARK);{const px=.024;[...'427'].forEach((c,i)=>{for(let y=0;y<7;y++)for(let x=0;x<5;x++)if(FONT[c][y*5+x]==='1')box([-.215+i*.155+x*px,3.735-y*px,Z+.069],[px*.5,px*.5,.006],GOLD,{b:.002});});for(const s of[-1,1])for(const t of[-1,1])rivet(s*.335,3.66+t*.09,Z+.064,BRASS,.010);}
  // ladder to the roof
  {const x0=1.10,x1=1.34;for(const x of[x0,x1])tube([[x,1.30,Z+.04],[x,1.34,Z+.12],[x,3.95,Z+.12],[x,4.20,Z+.09],[x,top(x)+.13,Z-.06],[x,top(x)+.10,Z-.36],[x,top(x)+.02,Z-.40]],.016,BRIGHT);for(let y=1.50;y<4.05;y+=.262)tube([[x0,y,Z+.12],[x1,y,Z+.12]],.012,BRIGHT);}
  // brake wheel on its staff
  {const x=-1.17,y=2.16,z=Z+.20;tube([[x,1.16,Z+.10],[x,y,Z+.10]],.018,STEEL);tube([[x,y,Z+.03],[x,y,z+.03]],.022,STEEL);ring([x,y,z],.215,.019,OWN,{e:0,seg:34});for(let i=0;i<5;i++){const a=i/5*TAU+.3;tube([[x,y,z],[x+cos(a)*.20,y+sin(a)*.20,z]],[.017,.011],OWN,{e:0});}tube([[x,y,z-.02],[x,y,z+.045]],.040,DARK,{n:12});for(const q of[1.42,1.86])box([x,q,Z+.07],[.05,.02,.05],DARK);}
  for(const s of[-1,1])lamp(s*1.235,3.62,Z+.055);
  // platform: boards on a frame, steps, railing with a chain across the way
  {const z0=Z+.02,z1=Z+.72;for(let i=0;i<5;i++)box([0,1.105,z0+.07+i*.142],[1.42,.028,.064],WOOD,{b:.012});for(const s of[-1,1]){box([s*1.40,1.02,(z0+z1)/2],[.035,.075,.36],STEEL);
    for(let i=0;i<3;i++)box([s*1.33,.42+.23*i,z0+.20],[.17,.015,.135],STEEL);for(const q of[z0+.06,z0+.34])tube([[s*1.49,.40,q],[s*1.49,1.02,q]],.014,STEEL);
    const R=[[s*.42,z1-.03],[s*.92,z1-.03],[s*1.40,z1-.03],[s*1.40,z0+.44]];for(const[x,z]of R)tube([[x,1.12,z],[x,2.06,z]],.017,BRIGHT);for(const y of[1.42,1.74,2.06])tube(R.map(([x,z])=>[x,y,z]),y>2?.021:.012,y>2?BRASS:BRIGHT);
    for(const[x,z]of R)tube([[x,2.06,z],[x,2.115,z]],[.026,.012],BRASS);
    tube([[s*1.40,2.06,z1-.03],[s*1.40,3.98,z1-.03]],.020,STEEL);}
   tube(Array.from({length:13},(_,i)=>{const u=i/12*2-1;return[u*.42,1.96-.16*(1-u*u),z1-.03];}),.011,BRIGHT);
   // canopy over it, with a valance
   const n=26,q=i=>-1.58+3.16*i/n,tp=x=>top(x)+.02;for(let i=0;i<n;i++){const a=q(i),b=q(i+1),ya=tp(a),yb_=tp(b),l=Math.hypot(b-a,yb_-ya),nx=-(yb_-ya)/l,ny=(b-a)/l;face([[a,ya+.05,Z],[b,yb_+.05,Z],[b,yb_+.05,z1+.08],[a,ya+.05,z1+.08]],[nx,ny,0],ROOF,{ao:1,up:1});face([[a,ya,Z],[b,yb_,Z],[b,yb_,z1+.08],[a,ya,z1+.08]],[-nx,-ny,0],CAR,{ao:.5});
     const v=.055+.030*abs(sin((i+.5)*PI/2));face([[a,ya-v,z1+.08],[b,yb_-v,z1+.08],[b,yb_+.05,z1+.08],[a,ya+.05,z1+.08]],[0,0,1],ROOF);if(i%2)rivet(a,ya+.022,z1+.08,DARK,.010);}
   for(let i=0;i<3;i++)tube(Array.from({length:15},(_,k)=>{const x=-1.5+3*k/14;return[x,tp(x)-.015,z0+.16+i*.24];}),.014,DARK,{ao:.5});
   // head beam in red with white ends, buffers, coupling hook with its links, two hoses, lower lamps
   box([0,.86,z1-.02],[1.46,.15,.055],OWN,{e:0});for(const s of[-1,1]){box([s*1.38,.86,z1+.037],[.075,.146,.004],OWN,{e:3});for(const t of[-1,1])for(const x of[.22,.50,1.18])rivet(s*x,.86+t*.10,z1+.035,DARK,.016);
    tube([[s*.86,.86,z1+.03],[s*.86,.86,z1+.20]],.095,DARK,{n:16});tube([[s*.86,.86,z1+.20],[s*.86,.86,z1+.36]],.062,BRIGHT,{n:16});tube([[s*.86,.86,z1+.36],[s*.86,.86,z1+.40]],[.215,.200],STEEL,{n:26});for(let i=0;i<4;i++)rivet(s*.86+cos(i*PI/2+.78)*.125,.86+sin(i*PI/2+.78)*.125,z1+.035,DARK,.018);
    tube(Array.from({length:12},(_,i)=>{const u=i/11;return[s*(.30+.05*sin(u*PI)),.80-.44*sin(u*PI*.62),z1+.04+.20*sin(u*PI)];}),.026,BLACK);tube([[s*.30,.80,z1+.03],[s*.30,.80,z1+.07]],.038,BRASS,{n:10});lamp(s*1.12,1.30,z1-.01);}
   tube([[0,.86,z1+.03],[0,.86,z1+.20],[0,.92,z1+.27],[0,.98,z1+.24]],[.045,.040,.034,.022],STEEL);box([0,.86,z1+.045],[.11,.09,.014],STEEL);for(let i=0;i<3;i++){const y=.80-.125*i;ring([0,y-.03,z1+.20+(i%2)*.004],.052,.014,STEEL,{seg:14});}}
  // under the floor: floor, long beams, cross beams, rods, boxes, air tank; frames of the bogies with springs and boxes
  face([[-1.44,1.04,15.6],[1.44,1.04,15.6],[1.44,1.04,Z],[-1.44,1.04,Z]],[0,-1,0],BLACK);for(const s of[-1,1]){box([s*.62,.93,22],[.06,.11,6.4],DARK);tube([[s*1.18,.98,17.6],[s*1.18,.66,20.2],[s*1.18,.66,23.6],[s*1.18,.98,26.0]],.018,STEEL);for(const z of[20.2,23.6])tube([[s*1.18,.66,z],[s*1.18,1.02,z]],.03,DARK);
   box([s*1.10,.74,21.2+s*.5],[.24,.24,.55],DARK);for(const z of[20.8,21.2,21.6])rivet(s*1.10,.80,21.75+s*.5,BRASS,.015);
   for(const z of[24.76,26.86]){box([s*1.02,.50,z],[.055,.13,.15],STEEL);tube([[s*1.08,.46,z],[s*1.12,.46,z]],[.075,.062],BRIGHT,{n:12});for(let i=0;i<4;i++)box([s*1.00,.70+.03*i,z],[.045,.012,.36-.07*i],DARK,{b:.004});}box([s*1.02,.62,25.81],[.045,.07,.72],DARK);for(const z of[25.4,25.81,26.2])tube([[s*1.02,.50,z],[s*1.02,.82,z]],.036,STEEL,{n:10});box([s*1.02,.86,25.81],[.05,.045,1.35],DARK);}
  tube([[-.28,.66,19.0],[-.28,.66,20.4]],.17,STEEL,{n:18});for(let z=16.6;z<28;z+=1.6)box([0,.98,z],[1.42,.05,.05],DARK);
  // on the roof: a walk of boards, vents
  for(const x of[-.16,0,.16])box([x,4.485,22.2],[.066,.014,6.6],WOOD);for(let z=16.2;z<28.6;z+=1.24)box([0,4.45,z],[.27,.022,.025],DARK);for(const z of[18.0,22.2,26.4])for(const s of[-1,1]){tube([[s*.62,4.30,z],[s*.62,4.50,z]],.075,DARK,{n:12});tube([[s*.62,4.50,z],[s*.62,4.555,z]],[.15,.05],ROOF,{n:14});}
  // rails at the corners of the long sides
  for(const s of[-1,1])for(const z of[28.28,15.75])bail([[s*1.50,1.50,z],[s*1.575,1.54,z],[s*1.575,2.40,z],[s*1.50,2.44,z]]);
 }

 // ================= the long sides of the wagon =================
 // iron posts and rails with rivets, windows, the sliding door with its rollers, bar and lock, the number, a gutter and hooks. z: places along the train
 function sides(){K=0;for(const s of[-1,1]){MAP=(p,n)=>[[s*(1.50+p[2]),p[1],-s*p[0]],[s*n[2],n[1],-s*n[0]]];const a=z=>-s*z,post=(z,w=.045,y0=1.14,y1=3.92,t=.020)=>{box([a(z),(y0+y1)/2,t/2],[w,(y1-y0)/2,t/2+.004],DARK);for(let y=y0+.09;y<y1-.04;y+=.155)rivet(a(z),y,t+.004,DARK,.014);};
  for(const z of[17.0,19.08,24.12,26.0,27.86])post(z);post(28.44,.06);
  const run=(z0,z1,y,h,t,m)=>box([a((z0+z1)/2),y,t/2],[(z1-z0)/2,h,t/2+.004],m);
  // foot and head rail, gutter under the eaves with its two pipes
  run(15.56,28.5,1.185,.050,.026,STEEL);run(15.56,28.5,3.905,.040,.026,STEEL);for(let z=15.75;z<28.4;z+=.21){rivet(a(z),1.185,.030,DARK,.013);rivet(a(z),3.905,.030,DARK,.011);}
  tube([[a(15.6),3.985,.075],[a(28.5),3.985,.075]],.026,DARK,{n:8});for(const z of[16.35,28.15]){tube([[a(z),3.98,.07],[a(z),3.86,.045],[a(z),1.10,.045],[a(z),1.02,.085]],.019,DARK,{n:8});for(const y of[1.6,2.5,3.4])box([a(z),y,.03],[.040,.014,.03],STEEL);}
  // diagonal braces of flat iron between the posts at the end
  for(const[z0,z1]of[[24.20,25.92],[26.08,27.78]]){const n=V.norm([a(z1)-a(z0),1.00,0]),q=[-n[1]*.030,n[0]*.030];face([[a(z0)+q[0],1.27+q[1],.016],[a(z0)-q[0],1.27-q[1],.016],[a(z1)-q[0],2.27-q[1],.016],[a(z1)+q[0],2.27+q[1],.016]],[0,0,1],DARK);for(const k of[.06,.35,.65,.94])rivet(mix(a(z0),a(z1),k),mix(1.27,2.27,k),.016,STEEL,.014);}
  // windows: glass that lies back behind a deep frame, sill, a hood over it
  for(const z of[19.62,25.06,26.93]){const w=.30,h=.34,y=2.92;window_(a(z),y,.004,w,h,BRASS);for(const q of[-1,1]){box([a(z)+q*(w+.060),y,.034],[.034,h+.095,.036],WOOD,{ao:.75});box([a(z),y+q*(h+.060),.034],[w+.03,.034,.036],WOOD,{ao:.75});}box([a(z),y-h-.115,.055],[w+.13,.018,.058],STEEL);box([a(z),y+h+.115,.055],[w+.13,.012,.060],DARK);for(const q of[-1,1])tube([[a(z)+q*(w+.05),y-.09,.085],[a(z)+q*(w+.05),y+.09,.085]],.011,BRASS);}
  // the sliding door: frame, cross of flat iron, rollers on the rail, long handle, bar with a lock
  {const z0=20.60,z1=22.80,y0=1.27,y1=3.70,d=.056,zm=(z0+z1)/2;for(const z of[z0+.06,z1-.06])box([a(z),(y0+y1)/2,d],[.058,(y1-y0)/2,.014],DARK);for(const y of[y0+.06,(y0+y1)/2,y1-.06])box([a(zm),y,d],[(z1-z0)/2-.12,.050,.012],DARK);
   for(const z of[z0+.06,z1-.06])for(let y=y0+.10;y<y1;y+=.17)rivet(a(z),y,d+.014,STEEL,.014);for(let z=z0+.25;z<z1-.2;z+=.19)for(const y of[y0+.06,(y0+y1)/2,y1-.06])rivet(a(z),y,d+.012,STEEL,.013);
   for(const z of[z0+.35,z1-.35]){tube([[a(z),3.79,.060],[a(z),3.79,.115]],.062,STEEL,{n:16});tube([[a(z),3.79,.115],[a(z),3.79,.128]],.024,BRASS,{n:10});box([a(z),3.68,.085],[.034,.11,.010],DARK);}
   bail([[a(z1-.24),1.95,d],[a(z1-.24),1.99,d+.075],[a(z1-.24),2.70,d+.075],[a(z1-.24),2.74,d]],BRIGHT,.017);box([a(z1+.02),2.36,d+.022],[.30,.030,.012],BRIGHT);box([a(z1+.13),2.30,d+.045],[.050,.060,.022],BRASS,{b:.012});ring([a(z1+.13),2.385,d+.045],.030,.007,BRIGHT,{seg:12});}
  // the number, hooks for lamps, a small plate
  {const px=.046;[...'427'].forEach((c,i)=>{const L=5*px+.09,xs=a(18.08)-1.5*L+.045+i*L;for(let y=0;y<7;y++)for(let x=0;x<5;x++)if(FONT[c][y*5+x]==='1')box([xs+(x+.5)*px,2.24-y*px,.004],[px*.5,px*.5,.004],GOLD,{b:.001});});}
  box([a(18.08),1.60,.012],[.21,.075,.010],BRASS);for(const q of[-1,1])rivet(a(18.08)+q*.18,1.60,.022,DARK,.010);
  for(const z of[15.86,28.28])tube([[a(z),3.52,.01],[a(z),3.50,.09],[a(z),3.56,.11]],.012,STEEL);}MAP=null;}

 // ================= the top of the tender =================
 // seen from above by her: x across, y = - place along the train, z up from the arched sheet
 function top(){K=0;MAP=(p,n)=>{const q=(iDk(p[0]+.05)-iDk(p[0]-.05))/.1,l=Math.hypot(1,q);return[[p[0],iDk(p[0])+p[2],-p[1]],[(n[0]-n[2]*q)/l,(n[0]*q+n[2])/l,-n[1]]];};
  // cover strips over the joints with rivets on both sides, a joint along each shoulder
  const N=16;for(const z of[2.25,3.95,5.65,7.35,9.05,12.15]){for(let i=0;i<N;i++){const a=-1.22+2.44*i/N,b=-1.22+2.44*(i+1)/N;face([[a,-z-.055,.010],[b,-z-.055,.010],[b,-z+.055,.010],[a,-z+.055,.010]],[0,0,1],TOPP);for(const s of[-1,1])face([[a,-z+s*.055,-.004],[b,-z+s*.055,-.004],[b,-z+s*.055,.010],[a,-z+s*.055,.010]],[0,s,0],DARK);}
   for(let x=-1.14;x<1.15;x+=.114)for(const s of[-1,1])rivet(x,-z+s*.033,.010,TOPP,.014);}
  for(const s of[-1,1])for(let z=2.1;z<12.1;z+=.125)rivet(s*1.03,-z,.0,STEEL,.013);
  // the walk: sheets with raised bars, on feet
  for(let i=0;i<6;i++){const z=2.75+i*1.18;box([0,-z,.052],[.25,.575,.008],TOPP);for(const s of[-1,1]){box([s*.246,-z,.066],[.009,.575,.012],STEEL,{b:.003});for(const q of[-.45,.45])box([s*.20,-z+q,.02],[.022,.03,.03],DARK);}}
  // rails at both shoulders
  for(const s of[-1,1]){const x=s*1.10,L=[];for(let z=2.3;z<12.2;z+=1.4){L.push(z);tube([[x,-z,0],[x,-z,.30]],.013,DARK);tube([[x,-z,.0],[x,-z,.022]],.034,DARK,{n:10});tube([[x,-z,.285],[x,-z,.325]],[.024,.016],DARK,{n:8});}tube([[x,-L[0],.02],[x,-L[0]-.06,.27],[x,-L[0]-.16,.31],[x,-6,.31],[x,-L.at(-1)+.16,.31],[x,-L.at(-1)+.06,.27],[x,-L.at(-1),.02]],.014,DARK);}
  // the water hole: ring with bolts, domed lid on a hinge, hand wheel, chain; a lower box round it that catches the spill
  {const y=-10.55;tube([[0,y,-.03],[0,y,.13]],.40,DARK,{n:36});tube([[0,y,.13],[0,y,.155]],.445,STEEL,{n:36});for(let i=0;i<18;i++){const a=i/18*TAU;rivet(cos(a)*.42,y+sin(a)*.42,.155,BRIGHT,.017);}
   tube([[0,y,.155],[0,y,.180],[0,y,.215],[0,y,.235]],[.385,.375,.26,.06],PLATE,{n:36});for(let i=0;i<4;i++){const a=i/4*TAU+.78;box([cos(a)*.385,y+sin(a)*.385,.185],[.03,.03,.022],BRIGHT);}
   tube([[0,y,.23],[0,y,.32]],.022,BRASS);ring([0,y,.315],.115,.012,BRIGHT,{seg:26});for(let i=0;i<4;i++){const a=i/4*TAU+.3;tube([[0,y,.315],[cos(a)*.11,y+sin(a)*.11,.315]],.009,BRIGHT);}
   for(const s of[-1,1])box([s*.13,y-.43,.17],[.035,.07,.035],DARK);tube([[-.22,y-.47,.185],[.22,y-.47,.185]],.020,BRIGHT);tube(Array.from({length:10},(_,i)=>{const u=i/9;return[.40+.22*u,y+.12+.05*sin(u*9),.16*(1-u)+.02];}),.011,BRIGHT);
   for(const s of[-1,1])box([s*.60,y,.03],[.016,.62,.045],DARK);for(const s of[-1,1])for(let i=0;i<8;i++){const a=-.6+1.2*i/8;box([a+.075,y+s*.62,.03],[.076,.016,.045],DARK);}}
  // chest with an iron band and a lock, a coil of hose, two air pipes, fire irons on their hooks, a bucket
  box([-.66,-6.45,.135],[.21,.46,.115],WOOD,{b:.012});box([-.66,-6.45,.262],[.225,.475,.016],DARK);for(const q of[-.3,.3]){box([-.66,-6.45+q,.14],[.217,.022,.125],STEEL);box([-.66,-6.45+q,.279],[.23,.022,.004],STEEL);}box([-.440,-6.45,.21],[.010,.045,.05],BRASS);
  for(let i=0;i<4;i++)ring([.66,-7.95,.035+i*.052],.30-.012*(i%2),.028,BLACK,{seg:32,n:8});tube([[.36,-7.95,.05],[.40,-7.45,.045],[.55,-7.10,.05],[.62,-6.95,.055]],.026,BLACK);tube([[.62,-6.95,.055],[.65,-6.84,.055]],[.036,.030],BRASS,{n:12});
  for(const s of[-1,1]){tube([[s*.62,-9.55,0],[s*.62,-9.55,.20]],.050,DARK,{n:14});tube([[s*.62,-9.55,.17],[s*.62,-9.55,.20],[s*.62,-9.55,.245]],[.115,.110,.02],STEEL,{n:18});tube([[s*.62,-9.55,0],[s*.62,-9.55,.018]],.095,STEEL,{n:18});}
  for(const x of[-.56,-.66])tube([[x,-5.7,.085],[x,-2.4,.085]],.012,DARK);box([-.56,-2.32,.085],[.06,.09,.008],STEEL);tube([[-.66,-2.4,.085],[-.66,-2.3,.085],[-.60,-2.26,.085]],.012,STEEL);for(const z of[2.8,4.1,5.4])box([-.61,-z,.045],[.11,.014,.045],DARK);
  tube([[.60,-3.2,.01],[.60,-3.2,.22]],[.085,.115],OWN,{e:0,n:18,open:1});tube([[.60,-3.2,.03],[.60,-3.2,.04]],.085,BLACK,{n:18});ring([.60,-3.2,.22],.115,.008,BRIGHT,{seg:18});
  MAP=null;}

 // ================= the running gear and the boiler =================
 // on both sides of the locomotive: valve gear, pipes for the sand, brakes, springs, rods with their bearings (material 13 goes round with the rods), plugs and pipes on the boiler
 function gear(){K=0;const W=[-6.50,-8.45,-10.40,-12.35],ROD=13;for(const s of[-1,1]){MAP=(p,n)=>[[s*(1+p[2]),p[1],-s*p[0]],[s*n[2],n[1],-s*n[0]]];const a=z=>-s*z;
   // bearings of the coupling rod: a ring, a nut, an oil cup with a brass lid. They stand at the centre of the axle and are carried round by the program
   for(const z of W){tube([[a(z),.86,.045],[a(z),.86,.185]],.150,ROD,{n:22});tube([[a(z),.86,.185],[a(z),.86,.235]],.078,ROD,{n:6});ring([a(z),.86,.188],.118,.012,ROD,{seg:22});tube([[a(z),1.005,.115],[a(z),1.075,.115]],[.034,.026],ROD,{n:10});}
   for(let i=0;i<3;i++){const z0=W[i]-.17,z1=W[i+1]+.17;for(const y of[-.052,.052])box([a((z0+z1)/2),.86+y,.137],[(z0-z1)/2,.013,.010],ROD,{b:.003});}
   // sand pipes in front of the wheels, brake shoes behind them on their hangers, the long pull rod
   for(const z of W){tube([[a(z-.62),1.98,-.02],[a(z-.80),1.55,-.03],[a(z-.86),.70,-.10],[a(z-.80),.22,-.16]],.021,STEEL,{n:8});box([a(z-.86),.86,-.10],[.05,.03,.04],BRIGHT);
    tube([[a(z+.98),1.62,-.10],[a(z+.95),.80,-.10]],.024,STEEL);box([a(z+.935),.74,-.12],[.034,.20,.050],DARK,{b:.012});rivet(a(z+.95),.80,-.068,BRIGHT,.022);}
   tube([[a(-5.4),.42,-.06],[a(-13.2),.42,-.06]],.020,STEEL);
   // leaf springs over the axles
   for(const z of W)for(let i=0;i<5;i++)box([a(z),1.86+i*.024,-.03],[.42-.065*i,.010,.045],STEEL,{b:.003});
   // valve gear: curved link on its bracket, rod to the valve, crosshead lever, reversing rod up to the cab
   {const L=Array.from({length:9},(_,i)=>{const u=i/8*2-1;return[a(-10.15+.07*u*u),1.52+.30*u,.33];});for(const q of[-.045,.045])tube(L.map(p=>[p[0]+q,p[1],p[2]]),.018,BRIGHT);for(const p of[L[0],L[8]])box([p[0],p[1],p[2]],[.075,.032,.028],STEEL);tube([[a(-10.15),1.52,.20],[a(-10.15),1.52,.40]],.050,STEEL,{n:14});box([a(-10.15),1.72,.24],[.05,.30,.030],DARK);
    tube([[a(-10.13),1.64,.33],[a(-14.0),1.60,.33]],.026,BRIGHT);tube([[a(-13.55),1.62,.36],[a(-13.62),1.02,.36]],.022,BRIGHT);tube([[a(-13.62),1.04,.36],[a(-13.0),.98,.36]],.019,BRIGHT);for(const p of[[-13.55,1.62],[-13.62,1.03],[-10.13,1.64]])tube([[a(p[0]),p[1],.31],[a(p[0]),p[1],.405]],.045,STEEL,{n:12});
    tube([[a(-10.3),1.90,.30],[a(-7.2),1.94,.30],[a(-4.6),2.02,.30]],.022,BRIGHT);tube([[a(-10.3),1.90,.30],[a(-10.3),1.66,.32]],.018,BRIGHT);}
   // bolts round the cylinder and its cover, drain cocks under it
   for(let i=0;i<14;i++){const q=i/14*TAU;for(const z of[-14.42,-15.62])tube([[a(z),.86+sin(q)*.30,.27+cos(q)*.30],[a(z)+s*.0-.02,.86+sin(q)*.30,.27+cos(q)*.30]],.018,BRIGHT,{n:6});}
   for(const z of[-14.55,-15.5])tube([[a(z),.58,.25],[a(z),.40,.27],[a(z)+.04,.33,.28]],.018,BRASS);
   // under the cab: injector with pipes
   tube([[a(-3.6),1.12,.28],[a(-3.05),1.12,.28]],[.075,.050],BRASS,{n:14});tube([[a(-3.6),1.12,.28],[a(-4.1),1.15,.28],[a(-4.3),1.5,.26],[a(-4.4),2.0,.2]],.030,STEEL);tube([[a(-3.05),1.12,.28],[a(-2.6),1.05,.28],[a(-1.2),1.0,.26]],.034,STEEL);
  }MAP=null;}

 // ================= the rear wall of a cab =================
 // z: its plane, y0 foot, deck: where one stands, top: the arch; k: 1 = part of the second body
 function cab(z,y0,deck,top,k,W){K=k*64;const m=PLATE,q=(x0,x1)=>strip(x0,x1,y0,x=>top(x)-.01,z-.05,z,m,{ao:.8,up:.55});
  strip(-W,W,y0,x=>top(x)-.004,z-.12,z-.03,BLACK);q(-W,-.47);q(-.465,.465);q(.47,W);
  const hd=top(0)-deck,dh=min(hd*.72,1.62),w=.31;
  // seams and rivets
  for(const s of[-1,1]){for(let y=y0+.08;y<top(.47)-.08;y+=.095)for(const t of[-.035,.035])rivet(s*.467+t,y,z,STEEL,.010);for(let y=y0+.06;y<top(W-.05)-.06;y+=.095)rivet(s*(W-.045),y,z,STEEL,.011);}
  for(let i=0;i<=28;i++){const x=(i/28*2-1)*(W-.08);rivet(x,top(x)-.065,z,STEEL,.011);if(abs(x)>.5||deck>y0+.05)rivet(x,deck+.05,z,STEEL,.011);}
  {const n=26,P=i=>{const x=-W+2*W*i/n;return[x,top(x)];};for(let i=0;i<n;i++){const a=P(i),b=P(i+1);tube([[a[0],a[1]-.012,z+.012],[b[0],b[1]-.012,z+.012]],.020,DARK,{n:6,open:1});}}
  // hatch: rounded sheet on three hinges, round window, wheel, drip strip
  {const c=deck+.07+dh/2;box([0,c,z+.016],[w,dh/2,.016],DARK,{b:.02});box([0,c,z+.036],[w-.045,dh/2-.045,.010],STEEL,{b:.016});for(let i=0;i<=8;i++)for(const s of[-1,1])rivet(s*(w-.022),c-dh/2+.03+i*(dh-.06)/8,z+.032,BRIGHT,.008);
   const yw=c+dh*.23,r=min(.135,dh*.17);disc([0,yw,z+.050],r,OWN,{e:2});ring([0,yw,z+.054],r+.008,.018,BRASS);for(let i=0;i<8;i++)rivet(cos(i/8*TAU)*(r+.04),yw+sin(i/8*TAU)*(r+.04),z+.046,BRASS,.007);
   const yh=c-dh*.17;ring([.03,yh,z+.095],.085,.011,BRIGHT,{seg:22});for(let i=0;i<3;i++){const a=i/3*TAU+.4;tube([[.03,yh,z+.095],[.03+cos(a)*.08,yh+sin(a)*.08,z+.095]],.008,BRIGHT);}tube([[.03,yh,z+.04],[.03,yh,z+.105]],.017,BRASS);
   for(const y of[-.36,0,.36]){box([-w-.004,c+y*dh,z+.034],[.070,.020,.012],DARK);tube([[-w-.03,c+y*dh-.045,z+.040],[-w-.03,c+y*dh+.045,z+.040]],.013,BRIGHT);}box([0,c+dh/2+.030,z+.040],[w+.08,.010,.040],DARK);}
  // a window on either side, a rail beside each
  const wy=min(top(.82)-.30,deck+hd*.62);for(const s of[-1,1]){window_(s*.80,wy,z+.004,.205,min(.17,hd*.15),BRASS);for(const a of[-1,1])for(const b of[-1,1])rivet(s*.80+a*.262,wy+b*.21,z,BRIGHT,.009);bail([[s*.52,deck+.18,z],[s*.52,deck+.21,z+.065],[s*.52,wy+.24,z+.065],[s*.52,wy+.27,z]]);}
  // pipes with a valve on the right, a rack with shovel and rake on the left, buckets, a lantern on its hook
  {const x=W-.13;tube([[x,y0+.05,z+.045],[x,top(x)-.16,z+.045]],.021,BRASS);tube([[x-.075,y0+.05,z+.040],[x-.075,wy-.34,z+.040],[x-.02,wy-.30,z+.045]],.014,BRIGHT);for(let y=deck+.12;y<top(x)-.2;y+=.34)box([x-.03,y,z+.035],[.075,.014,.034],DARK);ring([x,wy-.36,z+.11],.050,.009,OWN,{e:0,seg:16});tube([[x,wy-.36,z+.045],[x,wy-.36,z+.115]],.012,BRASS);
   const u=-W+.16;tube([[u,deck+.10,z+.055],[u,wy+.12,z+.055]],.015,WOOD);box([u,deck+.16,z+.060],[.085,.11,.010],STEEL,{b:.02});tube([[u+.10,deck+.06,z+.055],[u+.10,wy+.02,z+.055]],.010,STEEL);for(const y of[deck+.34,wy-.05])box([u+.05,y,z+.045],[.11,.013,.045],DARK);
   for(const x of[-.72,-.94])tube([[x,deck+.02,z+.13],[x,deck+.20,z+.13]],[.062,.084],OWN,{e:0,n:14});tube([[.74,deck+.02,z+.13],[.74,deck+.17,z+.13],[.74,deck+.21,z+.13]],[.075,.075,.03],DARK,{n:14});ring([.74,deck+.24,z+.13],.05,.006,BRIGHT,{seg:12});
   box([.98,deck+.10,z+.13],[.12,.10,.10],WOOD);box([.98,deck+.205,z+.13],[.13,.010,.11],DARK);}
 }
 let mesh=null,al,pr;
 function build(){V_=[];I_=[];L_=[];wagon();sides();top();gear();
  const lo=prof([[0,4.80],[.2,4.79],[.4,4.75],[.6,4.68],[.8,4.58],[1,4.44],[1.2,4.25],[1.36,3.98]]);
  cab(6.50,3.30,3.30,x=>lo(x)-.03,1,1.335);cab(-1.13,1.20,2.05,lo,0,1.34);
  // every triangle faces the way of its normal
  for(let i=0;i<I_.length;i+=3){const a=I_[i]*st,b=I_[i+1]*st,c=I_[i+2]*st,u=[0,1,2].map(k=>V_[b+k]-V_[a+k]),v=[0,1,2].map(k=>V_[c+k]-V_[a+k]),n=V.cross(u,v);if(n[0]*V_[a+3]+n[1]*V_[a+4]+n[2]*V_[a+5]<0){const t=I_[i+1];I_[i+1]=I_[i+2];I_[i+2]=t;}}
  const S=SCENES.I;al=S.al.slice();pr=S.pr.slice();const set=(m,c,p)=>{const d=D(...c);for(let i=0;i<3;i++)al[m*3+i]=d[i];if(p)for(let i=0;i<4;i++)pr[m*4+i]=p[i]||0;};
  set(OWN,[172,38,32],[.42,.05,.25]);set(CAR,[178,146,156]);set(DARK,[66,60,66],[.42,.06,.3]);set(STEEL,[112,104,106],[.36,.16,.3]);set(WOOD,[150,104,74],[.55,.04,.3]);set(PLATE,[126,108,106],[.36,.06,.4]);set(BRASS,[206,158,78],[.26,.5,0]);set(GOLD,[232,190,110],[.4,.2,.1]);
  mesh=new Mesh(new Float32Array(V_),[3,3,4,4],I_);V_=I_=L_=null;}
 return{raw(){if(!mesh)build();return mesh;},draw(){if(!mesh)build();const T=SCENES.I.tn;T.set('uAl',al);T.set('uPr',pr);mesh.draw();}};})();
