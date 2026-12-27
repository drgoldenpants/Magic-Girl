// ---------- the landing (leg Z, 38z_night.js): what she, the broom, the cat and the eye do. Pictures 9000-9420 (+ the last 36), 30 a second; the farm of the opening by night ----------
// Metres in the axes of world T: +y up, she comes along the path from +z and flies towards -z; the place where she lands is the one she set out from (z about 0).
// 9000 calm flight over the path; 9050 the long soft curve down, the nose of the broom rises; 9130 she sits up and turns sideways on the stick, her feet to the right; 9196 the cat jumps off;
// 9203 she hovers, her toes a hand's width over the path; 9208 she slides off the stick, 9224 the toes of the right foot touch, 9229 those of the left one, the knees give; 9248 one soft step to the front, 9275 the feet come together;
// the broom stands up at her left side and is set down on its straws; the cat walks round behind her and sits down beside her on the side of the house, looking at the eye; she turns round and waves (27zz_wave.js), at the last wave it lifts a paw.
// NIGHTFALL.her(f) 4x4 of the broom   .body(f) her own place, upright on the ground at the end   .pose(f) for RIG.pose   .cam(f) the eye. All are pure functions of the picture.
const NIGHTFALL=(()=>{
 const A=9000,B=9420,LEAP=9196,CATLAND=9216,TOUCH=9224,g5=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*t*(t*(t*6-15)+10);},K=(f,...k)=>spline(k,f)[0];
 const pathX=z=>.25*Math.sin(z*.19)+2.6*Math.sin(z*.047+1)-2.19+(z<0?.0008*z*z:0),ground=(x,z)=>TAKEOFF.ground(x,z),floor_=(x,z)=>ground(x,z)+PATHMAP.y(x,z);   // floor_: with the ruts and stones of the path (38da_path.js); feet, paws and straws stand on it
 // tables, worked out once, half a picture apart. read: smooth between the rows
 const H=.5,N=1340,A0=A-105,read=(T,n)=>f=>{const x=clamp((f-A0)/H,1,N-2.001),i=Math.floor(x),u=x-i,a=.5*u*(-1+u*(2-u)),b=.5*(2+u*u*(3*u-5)),c=.5*u*(1+u*(4-3*u)),d=.5*u*u*(u-1),o=[];for(let k=0;k<n;k++){const j=i*n+k;o.push(a*T[j-n]+b*T[j]+c*T[j+n]+d*T[j+2*n]);}return n===1?o[0]:o;};
 // a curve evened out over sg pictures: neither its speed nor its pull ever jumps. fn: number or list
 const flow=(fn,sg=2.4)=>{let R=null;return f=>{if(!R){const m=Math.ceil(3*sg/H),r=Array.from({length:N+2*m},(_,i)=>[fn(A0+(i-m)*H)].flat()),n=r[0].length,T=new Float64Array(N*n),w=Array.from({length:2*m+1},(_,j)=>Math.exp(-.5*((j-m)*H/sg)**2)),s=w.reduce((a,b)=>a+b);for(let i=0;i<N;i++)for(let j=0;j<=2*m;j++){const q=r[i+j],e=w[j]/s;for(let k=0;k<n;k++)T[i*n+k]+=e*q[k];}R=read(T,n);}return R(f);};};
 // what follows on a spring: late, and swinging past a little. fn may give a number or a list; worked out once from a fixed start
 const late=(fn,w,z)=>{let R=null;return f=>{if(!R){const y=[fn(A0)].flat().slice(),n=y.length,v=y.map(()=>0),T=new Float64Array(N*n);for(let i=0;i<N;i++){const g=[fn(A0+i*H)].flat();for(let k=0;k<n;k++){T[i*n+k]=y[k];v[k]+=(w*w*(g[k]-y[k])-2*z*w*v[k])*H;y[k]+=v[k]*H;}}R=read(T,n);}return R(f);};};
 // what hangs from something that moves: how far it swings out of the plumb line (it does not trail at an even speed)
 const swing=(fn,w,z)=>{let R=null;return f=>{if(!R){let p=[fn(A0-H)].flat(),c=[fn(A0)].flat();const n=c.length,y=c.map(()=>0),v=c.map(()=>0),T=new Float64Array(N*n);for(let i=0;i<N;i++){const g=[fn(A0+(i+1)*H)].flat();for(let k=0;k<n;k++){T[i*n+k]=y[k];v[k]+=(-(g[k]-2*c[k]+p[k])/(H*H)-w*w*y[k]-2*z*w*v[k])*H;y[k]+=v[k]*H;}p=c;c=g;}R=read(T,n);}return R(f);};};
 // ---- the broom while she rides it
 // ---- two clocks. f: picture of the leg, by which the way (DIVE) and the eye go. s=act(f): the clock of what she, the broom and the cat DO; everything below that is called without the word `real` is told in s.
 // so the getting off, drawn in its own time, runs faster behind the fast dive. real(s): back again
 const ACT=[[A-200,A-200],[A-20,A-20],[A+20,A+20],[A+50,A+66],[A+76,A+118],[A+90,A+140],[A+108,A+166],[A+130,A+196],[A+151,A+224],[A+185,A+266],[A+226,A+310],[A+260,A+345],[A+480,A+565]],
  act=(()=>{let T=null;const g=f=>spline(ACT,f)[0];return f=>{if(!T){T=[];for(let i=0;i<=1240;i++){let q=0,n=0;for(let k=-10;k<=10;k++){const w=Math.exp(-.5*(k/4)**2);q+=w*g(A-120+i*.5+k);n+=w;}T.push(q/n);}}const x=clamp((f-A+120)*2,1,1238.999),i=Math.floor(x),u=x-i,a=T[i-1],b=T[i],c=T[i+1],d=T[i+2];return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)));};})(),
  real=s=>{let a=A-119,b=A+498;for(let i=0;i<34;i++){const m=(a+b)/2;act(m)<s?a=m:b=m;}return(a+b)/2;};
 // ---- the dive, in pictures of the leg: out of the swirl high over the farm, down in one long curve, over the path between the trees, and caught hard just above the ground. WAY_: places of the broom; PACE: how fast (metres a picture; only the shape counts, the length is that of the way)
 const SZ=.478,SIDE=-.34,ZEND=.10,   // SIDE, ZEND: where the broom comes to rest beside the middle of the path
  WAY_=[[86,150,285],[62,133,212],[44,116,158],[33,93,122],[22,64,91],[11,35,66],[3.2,14.5,45],[.4,5.2,28],[-.10,1.75,14],[-.34,.92,5.5],[SIDE,.802,ZEND]],
  PACE=[[A-90,.95],[A,1.05],[A+18,1.55],[A+40,2.75],[A+58,3.05],[A+72,2.20],[A+82,1.12],[A+92,.34],[A+101,.06],[A+110,0],[A+700,0]];
 // she comes out of the second singularity (39hb_hole_out.js), which stands on her way: she creeps out of it, then shoots off; from A+54 on this clock is the picture itself
 const out=f=>{if(f>=A+54)return f;const u=clamp((f-A-24)/30),k=u*u*u-.5*u*u*u*u;return A+54-28.8*(.5-k)-.04*(A+54-f);};
 let S_=null;const track=f0=>{const f=out(f0);if(!S_){
   const L=[[0,0]],P=u=>{const i=clamp(Math.floor(u),0,WAY_.length-2),t=u-i,q=k=>WAY_[clamp(k,0,WAY_.length-1)],a=q(i-1),b=q(i),c=q(i+1),d=q(i+2);return[0,1,2].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t));};
   const n=(WAY_.length-1)*60,Q=Array.from({length:n+1},(_,i)=>P(i/60)),l=[0];for(let i=1;i<=n;i++)l.push(l[i-1]+V.len(V.sub(Q[i],Q[i-1])));
   const t=[0];for(let g=A-120;g<A+130;g+=.25)t.push(t.at(-1)+max(0,spline(PACE,g+.125)[0])*.25);const T=t.at(-1);S_={Q,l,t,T,n};}
   const{Q,l,t,T,n}=S_,x=clamp((f-A+120)*4,0,t.length-1.001),i=Math.floor(x),d=l[n]-(T-mix(t[i],t[i+1],x-i));if(d<=0)return V.mad(Q[0],V.norm(V.sub(Q[1],Q[0])),d);let a=0,b=n;while(b-a>1){const m=(a+b)>>1;l[m]<=d?a=m:b=m;}return V.mix(Q[a],Q[b],clamp((d-l[a])/(l[b]-l[a]+1e-9),0,1));};
 // the cat pushes itself off: the stick dips under it and swings out; when her weight leaves it, it rises a little
 const ring=(f,f0,w,z)=>{const t=f-f0;return t<=0?0:Math.exp(-z*w*t)*Math.sin(w*t);},bob=flow(f=>[-.030*ring(f,LEAP-3,.20,.26)+.058*g5(9209,9224,f)+.012*ring(f,9220,.17,.22),-3.2*ring(f,LEAP-3,.22,.24)+1.0*ring(f,9222,.18,.2)],1.5);
 // in pictures of the leg: the nose follows the way down; when she catches the broom it is thrown up and the straws sweep over the path, then it sinks back
 const at_=flow(f=>track(f),2.2),dir_=(f,e=3)=>V.sub(at_(f+e),at_(f-e)),
  NOSE=[[A+60,0],[A+72,4],[A+82,17],[A+90,22],[A+98,13],[A+106,4],[A+116,5],[A+140,5],[A+480,5]],
  nose_=flow(f=>{const d=dir_(f),k=g5(A+66,A+92,f);return mix(Math.atan2(d[1],Math.hypot(d[0],d[2])+.02)*180/PI*.92,0,k)+spline(NOSE,max(f,A+60))[0];},3),
  head_=flow(f=>{const d=dir_(f,5);return mix(Math.atan2(-d[0],-d[2]+.02),0,g5(A+70,A+94,f));},4),bank_=flow(f=>clamp((head_(f+6)-head_(f-6))*180/PI*1.9,-34,34)*(1-g5(A+78,A+98,f)),4);
 const lift_=flow(f=>f<A+60?0:spline(NOSE,f)[0],3);
 const nose=s=>nose_(real(s)),head=s=>head_(real(s)),bank=s=>bank_(real(s));
 const pos=s=>{const f=real(s),p=at_(f),k=g5(A+96,A+112,f);return[p[0],p[1]+ground(pathX(ZEND),ZEND)+SZ*Math.sin(rad(lift_(f)))+.005*Math.sin(s*.10)*k,p[2]];};
 const pitch=f=>rad(nose(f)+bob(f)[1]),place=f=>{const p=pos(f);return[p[0],p[1]+bob(f)[0],p[2]];};
 const fly=f=>M.mul(M.tr(...place(f)),M.mul(M.ry(head(f)),M.mul(M.rx(pitch(f)),M.rz(rad(bank(f))))));
 // ---- her body. H0: height of the rig's zero over the ground when she stands
 const H0=.668,STAND=[0,-.16],psi=flow(f=>K(f,[9128,0],[9152,.26],[9178,.90],[9196,1.0],[9222,.97],[9238,.76],[9251,.47],[9270,.11],[9288,0],[9300,0]),3);   // psi: turned to her right
 // the middle of her pelvis: on the stick, then off it to the front and over her feet: right foot, left foot, both
 const ride=f=>{const s=g5(9132,9184,f);return M.pt(fly(f),[.050*s,.0122+.004*s,SZ-.03*s]);};
 const walk=f=>{const x=K(f,[9196,-.290],[9205,-.286],[9210,-.246],[9215,-.176],[9220,-.114],[9226,-.066],[9237,-.014],[9248,.0],[9258,-.010],[9270,-.036],[9280,-.036],[9292,-.008],[9302,STAND[0]],[9312,STAND[0]]),z=K(f,[9196,.345],[9206,.343],[9216,.320],[9226,.280],[9237,.240],[9248,.222],[9258,.148],[9270,-.008],[9280,-.108],[9292,-.153],[9302,STAND[1]],[9312,STAND[1]]),
   h=K(f,[9196,.818],[9206,.818],[9211,.802],[9216,.757],[9221,.709],[9226,.673],[9231,.643],[9239,.610],[9248,.626],[9258,.648],[9269,.638],[9280,.653],[9292,.665],[9302,H0],[9312,H0])+.0022*Math.sin(f*.085)*g5(9300,9340,f);return[x,ground(x,z)+h,z];};
 const pelS=flow(f=>V.mix(ride(f),walk(f),g5(9199,9212,f)),2),pel=f=>{const k=g5(9130,9170,f);return k<=0?ride(f):k>=1?pelS(f):V.mix(ride(f),pelS(f),k);};
 const body=f=>{const k=g5(9130,9200,f);if(f<9110)return fly(f);const w=M.mul(M.ry(head(f)*(1-k)-psi(f)),M.mul(M.rx(pitch(f)*(1-k)),M.rz(rad(bank(f))*(1-k))));return M.mul(M.mul(M.tr(...pel(f)),w),M.tr(0,-.0122*(1-k),-SZ*(1-k)));};
 const seatZ=f=>SZ*(1-g5(9130,9200,f)),seatY=f=>.0122*(1-g5(9130,9200,f));
 // ---- the broom after she has slipped off: her left hand holds it, it rises beside her and stands up on its straws. zg: place of the hand on the stick (on this ride the straws end at .87)
 // zg: the left hand on the stick, zr: the right one. As she sits up, both come nearer to her: an arm does not grow longer
 const REACH_=[[A-20,.092],[A,.092],[9020,.085],[9040,.081],[9060,.085],[9080,.100],[9100,.133],[9120,.193]],zg=flow(f=>K(f,...REACH_.map(([a,z])=>[a,z+.024]),[9140,.254],[9160,.262],[9180,.262],[9192,.268],[9206,.285],[9222,.295],[9244,.275],[9262,.165],[9280,.020],[9292,-.044],[9302,-.056],[B+90,-.056]),3),zr=flow(f=>K(f,...REACH_.map(([a,z])=>[a,z-.030]),[9140,.198],[9160,.205],[9180,.205]),3);
 const lift=flow(f=>g5(9236,9292,f),2),lift2=late(lift,.22,.38);
 // at the end the straws stand on the path: the height of the hand follows from that
 const handW=flow(f=>{const x=K(f,[9214,SIDE],[9236,-.345],[9258,-.360],[9284,-.358],[9300,-.350],[9310,-.350]),z=K(f,[9214,.20],[9230,.180],[9250,.075],[9270,-.115],[9288,-.222],[9302,-.230],[9312,-.230]),y=K(f,[9214,.905],[9230,.900],[9246,.930],[9262,.965],[9278,.958],[9291,.938],[9300,.9335],[9310,.9335]);return[x,ground(x,z)+y-.042*g5(9258,9292,f),z];},2.5);
 const her=f=>{const k=g5(9212,9232,f),a=fly(f);if(k<=0)return a;const up=lift(f),pit=mix(pitch(f),rad(86.5),up)+.05*(lift2(f)-up),R=M.mul(M.rz(rad(-7)*g5(9238,9286,f)),M.mul(M.ry(.10*Math.sin(PI*up)),M.rx(pit)));
  const b=M.mul(M.mul(M.tr(...handW(f)),R),M.tr(0,.010,-zg(f)));if(k>=1)return b;const p=V.mix(M.pt(a,[0,0,zg(f)]),M.pt(b,[0,0,zg(f)]),k),q=turn(a,b,k);return M.mul(M.mul(M.tr(...p),q),M.tr(0,0,-zg(f)));};
 const turn=(a,b,k)=>{const c=i=>V.norm(V.mix([a[i],a[i+1],a[i+2]],[b[i],b[i+1],b[i+2]],k)),z=c(8),y0=c(4),y=V.norm(V.mad(y0,z,-V.dot(y0,z)));return M.basis(V.cross(y,z),y,z);};
 // ---- her feet. The sole is flat and stiff, from the heel to the tip of the toes: points (ahead, below) seen from the ankle, measured on the shoe itself. t: how far the toes point down, FLAT: it lies on the ground
 // A foot that stands turns only round the tip of its toes, which does not move; so the heel comes down and goes up without any part sliding.
 const TA=.1768,TB=.0625,HA=.0062,HB=.1225,FLAT=Math.atan2(HB-TB,TA-HA),tip=t=>TB*cos(t)+TA*sin(t),deep=t=>max(tip(t),HB*cos(t)+HA*sin(t)),reach=t=>TA*cos(t)-TB*sin(t);
 // she stands on it [from, until, x and z of the toes, turned to the right]
 const PLANT={R:[[TOUCH,9275,.062,.160,.80],[9294,9e9,.082,STAND[1]-.118,.12]],L:[[TOUCH+5,9249,-.090,.258,.62],[9270,9e9,-.076,STAND[1]-.132,-.09]]};
 const PIVOT={R:[9252,9275,.40],L:[9238,9250,.50]};   // while she turns, the heel lifts and the foot turns with her on the tip of its toes: [from, to, to angle]
 const foot=(s,f)=>{const L=PLANT[s],g=s==='L'?-1:1,Y=PIVOT[s];
  // as long as they hang: tucked behind her in the flight, then in front of the stick, at last reaching down for the path; they swing a little as she slows down
  const hang=()=>{const m=body(f),b=base()['ank'+s],sw=.012*Math.sin(f*.11+(g>0?1.3:0))*g5(9165,9182,f)*(1-g5(9204,9218,f)),z=seatZ(f),a=M.dir(M.invRigid(m),most(legs(f),.12));
    const tuck=[b[0],b[1],b[2]-SZ+z],over=s==='L'?[-.005,-.150,-.430]:[.085,-.350,-.130],side=[g*.052+.012,-.318+.026*g,-.345-.02*g],down=[g*.072,-.548-.006*g,-.085+.028*g],u=g5(9122,9176,f),v=g5(9180,9212,f),q=g5(9160,9186,f)*(1-g5(9212,9224,f));
    // the right shin swings down and forward; the left leg goes over the stick in front of her, low and nearly stretched, so that the skirt stays where it is
    const w=2*u*(1-u),se=[0,seatY(f),z],e=V.add(V.mix(side,down,v),se),o=V.add(over,se);let p=[0,1,2].map(i=>tuck[i]*(1-u)**2+(2*o[i]-.5*(tuck[i]+e[i]))*w+e[i]*u*u);p=V.add(p,[clamp(a[0],-.07,.07)*q,0,sw+clamp(a[2],-.09,.09)*q]);return{p:M.pt(m,p),yaw:psi(f)+.05*g,t:mix(1.0,mix(.74,.92,v),u),k:u};};
  let i=-1;while(i<L.length-1&&f>=L[i+1][0])i++;
  const at=([,,x,z,y],t,yy=y)=>{const d=[sin(yy),-cos(yy)],r=reach(t);return[x-d[0]*r,floor_(x,z)+tip(t),z-d[1]*r];};
  const yawOf=(q,j)=>j===0?mix(q[4],Y[2],g5(Y[0],Y[1],f)):q[4],T0=.90,TL=.46;
  // nothing of a foot that is on its way touches the ground
  const clear=(o,x,z,m,k=1)=>{const h=o.p[1]-deep(o.t)-floor_(x,z);o.p[1]+=k*(.5*(h+Math.sqrt((h-m)*(h-m)+4*m*m*.25)+m)-h);return o;};
  if(i<0){const q=L[0],h=hang(),x=clamp((f-q[0]+14)/14,0,1),u=.5*g5(0,1,x)+.5*x*x*(1.5-.5*x),tt=mix(h.t,T0,g5(0,1,x));if(f<=q[0]-21)return{...h,free:1-h.k};const v=g5(q[0]-21,q[0]-2,f),e=at(q,tt),p=V.mix(h.p,e,v);p[1]=mix(h.p[1],e[1],u);return clear({p,yaw:mix(h.yaw,q[4],v),t:tt},q[2],q[3],.024*(1-u),g5(q[0]-21,q[0]-6,f));}
  const q=L[i],rise=i===0?g5(q[1]-(s==='R'?21:12),q[1],f):0,settle=1-g5(q[0],q[0]+(i?11:s==='R'?13:12),f);
  if(f<=q[1]){const t=FLAT+(i?TL-FLAT:T0-FLAT)*settle+.52*rise,y=yawOf(q,i);return{p:at(q,t,y),yaw:y,t};}
  const n=L[i+1],u=clamp((f-q[1])/(n[0]-q[1]),0,1),e=g5(0,1,u)*.55+u*u*(3-2*u)*.45,y0=yawOf(q,i),a=at(q,FLAT+.52,y0),b=at(n,TL),t=mix(FLAT+.52,TL,g5(.05,1,u))+.10*sin(PI*u)**2,p=V.mix(a,b,e);p[1]+=.050*sin(PI*u)**1.5;return clear({p,yaw:mix(y0,n[4],e),t},p[0],p[2],.008*sin(PI*u)**2);};
 const legs=swing(f=>{const p=pel(f);return[p[0],0,p[2]];},.135,.30);
 // ---- her pose
 let BA=null;const base=()=>BA||=(()=>{const p={...RIG.DEF,...riderParams(715)};return{...p,handL:null,handR:null,hyaw:0,hroll:0,twist:0,side:0,proll:0};})();
 // a hand closed round the stick at place z of the broom (D: broom in her space); the same hold as RIG has by itself
 const hold=(s,z,D)=>{const g=s==='L'?-1:1,ha=RIGDATA['ha'+s],a=V.norm([g*.16,-.88,-.42]),c=V.norm(V.mad([0,0,-1],a,a[2])),b=V.mul(V.cross(c,a),g),R=M.mul(M.basis(a,b,c),[ha[0],ha[4],ha[8],0,ha[1],ha[5],ha[9],0,ha[2],ha[6],ha[10],0,0,0,0,1]),W=V.sub([0,-.010,z],M.dir(R,V.sub(RIGDATA['gc'+s],RIGDATA['wr'+s])));
  return{p:M.pt(D,W),a:M.dir(D,a),b:M.dir(D,b),w:1,fist:1};};
 const mixH=(x,y,t)=>({p:V.mix(x.p,y.p,t),a:V.norm(V.mix(x.a,y.a,t)),b:V.norm(V.mix(x.b,y.b,t)),w:1,fist:t<.35?x.fist:y.fist});
 const calm=f=>typeof calmEnd==='function'&&LEGS.at(-1).k==='Z'?calmEnd(f):f;
 // the backpack sits on soft straps: it stays behind when she falls and sinks a little when she stops. Hair and bow: pulled back by the air of the ride, and swinging by themselves
 const packY=swing(f=>pel(f)[1],.50,.22),swayH=swing(pel,.21,.28),swayB=swing(pel,.34,.25),most=(v,m)=>{const l=V.len(v);return V.mul(v,1/Math.sqrt(1+l*l/(m*m)));},air=f=>{const v=V.mul(V.sub(pel(f+1),pel(f-1)),15);return most(V.mul(v,-.0026*V.len(v)),.10);};
 const kick=late(f=>pel(f)[1],.36,.30),nod=late(f=>pel(f)[1],.25,.30),pelH=late(pel,.21,.34),psiH=late(psi,.19,.34);
 // what is set by hand, evened out. Back: over the stick, then upright, a little back while the nose of the broom rises, forward as the knees give, tall at the end
 const SET=flow(f=>[K(f,[A-20,.44],[9050,.46],[9100,.40],[9150,.19],[9186,.14],[9206,.09],[9222,.10],[9238,.205],[9252,.115],[9274,.070],[9298,.02],[9345,-.005],[9375,-.035],[B+60,-.035]),
   K(f,[9120,0],[9146,-.10],[9172,-.165],[9206,-.165],[9217,-.11],[9228,-.02],[9238,.0],[9250,-.032],[9264,.022],[9280,.012],[9302,0],[9312,0]),
   K(f,[9126,0],[9150,.20],[9180,.24],[9208,.18],[9236,.08],[9262,-.03],[9286,0],[9296,0]),   // the shoulders: a little more ahead than the hips, against the step
   K(f,[9222,0],[9238,.022],[9249,.034],[9262,-.012],[9276,-.034],[9292,-.004],[9306,.010],[B+60,.010]),
   g5(9262,9292,f)*(1-g5(9322,9354,f)),g5(9326,9368,f),g5(9165,9205,f)*(1-g5(9240,9266,f))],2.6);
 // the free right hand: off the stick, out to the side for the balance, higher as she comes down, then in a wide curve to her side. From her hips, metres
 const FREE=flow(f=>[K(f,[9140,.30],[9178,.335],[9204,.392],[9222,.408],[9238,.412],[9256,.372],[9276,.300],[9298,.262],[9310,.262]),K(f,[9140,.23],[9178,.265],[9204,.335],[9222,.372],[9238,.385],[9256,.285],[9276,.172],[9298,.128],[9310,.128]),K(f,[9140,-.19],[9178,-.165],[9204,-.105],[9222,-.075],[9238,-.060],[9256,-.045],[9276,-.040],[9298,-.035],[9310,-.035])],3);
 const pose=f=>{const b=base(),m=body(f),mi=M.invRigid(m),D=M.mul(mi,her(f)),t=f-A,P={...b,br:0};delete P.br;const[lean,side,twist,proll,cat_,sky,down]=SET(f);
  const br=Math.sin(t*.075)+.2*Math.sin(t*.151+.8),give=(kick(f)-pel(f)[1])*g5(9200,9220,f),low=nod(f)-pel(f)[1];
  P.lean=lean+.42*clamp(give,-.05,.12)+.007*br;P.side=side+.006*Math.sin(t*.041);P.twist=twist;P.proll=proll;
  P.packUp=(b.packUp||0)+clamp(packY(f),-.018,.018)*g5(9126,9150,f);P.seat=[0,seatY(f),seatZ(f)];P.shrug=.005*br-.022*g5(9010,9050,f)*(1-g5(9210,9226,f))+.010*clamp(low*4,-1,1)*g5(9206,9224,f);
  // head: ahead along the path, down to where the feet will be, over to the cat, at last up to the sky
  P.hyaw=-.80*psi(f)*(1-.35*down)+.72*cat_+.13*sky+.03*Math.sin(t*.031)*(1-sky)+.16*g5(9020,9050,f)*(1-g5(9085,9115,f))*Math.sin((f-9020)*.04);
  P.hpitch=P.lean*.55+.04*Math.sin(t*.027)-.30*down-.27*cat_+.44*sky+.9*clamp(low,-.06,.06)*g5(9206,9226,f);P.hroll=.10*cat_-.03*sky+.025*Math.sin(t*.037);
  P.headS=mix(b.headS,1,g5(9120,9210,f));
  if(f>9116)P.broomM=D;
  // hands: both on the stick; the right one lets go, keeps the balance and sinks to her side, the left one keeps the broom
  
  P.poleL=V.mix(b.poleL,[-.80,-.60,.35],g5(9130,9190,f));P.kneeOut=mix(b.kneeOut,.16,g5(9132,9180,f));
  P.gripL=[0,-.010,-.134];P.gripR=[0,-.010,-.219];   // (the cat finds its seat by these)
  P.handL=hold('L',zg(f),D);P.handR=hold('R',zr(f),D);
  {const h0=P.handR,p=FREE(f),v=V.sub(FREE(f+1.5),FREE(f-1.5)),lag=(pelH(f)[1]-pel(f)[1])*g5(9200,9220,f),up=g5(9168,9215,f)*(1-g5(9246,9298,f)),k=1-g5(9244,9298,f);
   // the arm lags behind the fall of the body and floats; the fingers trail behind the hand
   p[1]+=.55*clamp(lag,-.05,.12)+.012*Math.sin(t*.07)*k;p[0]+=.010*Math.sin(t*.09)*k;const vy=clamp((v[1])*7,-.35,.35),out=V.norm(V.mix([.62,-.42,-.62],[.86,-.30,-.40],up)),rest=[.16,-.96,-.20],a=V.norm(V.add(V.mix(rest,out,k),[0,-vy,0])),bb=V.norm(V.mix([-.94,-.12,-.25],[-.38,-.92,.04],k));
   P.handR=mixH(h0,{p:V.add(p,[0,.002*br,0]),a,b:bb,fist:0},g5(9142,9179,f));P.handR.soft=mix(.45,.9,1-k);/* 27y_soft_hand.js */P.poleR=V.mix(b.poleR,[.70,-.15,.45],g5(9140,9180,f));}
  if(f>9116)for(const s of'LR'){const q=foot(s,f),p=M.pt(mi,q.p);P['ank'+s]=M.dir(M.rz(P.proll),p);const w=q.free==null?1:1-q.free;if(w>0){const a=M.mul(M.ry(psi(f)-q.yaw),M.rx(-q.t));P['foot'+s]=w>=1?a:null;P['foot'+s]||=footMix(s,P,a,w);}}
  return P;};
 // from the shoe as the shin holds it to the shoe as the ground asks for it
 const footMix=(s,P,a,w)=>{const q={...P};delete q['foot'+s];const o=RIG.pose(q)[BONE['ft'+s]];return M.mul(turn(o,a,w),M.id());};
 // ---- the eye, in pictures of the leg: one single shot. Behind her high over the farm; it dives after her and swings from one side to the other; as she catches the broom it runs past to her right and round her, wide enough for the dust;
 //   then in one slow arc back to the place from which cottage, moon and mill stand round her, and at the very end a little back
 // [picture, turned round her to her right (degrees, against the way she flies), how far from her, how high over her hips, how high it looks over them, focal length]
 const EYE=[[A-90,15,3.7,1.35,.30,1.50],[A,15,3.7,1.35,.30,1.50],[A+22,8,3.9,1.45,.30,1.46],[A+44,-20,4.2,1.35,.25,1.40],[A+64,2,4.0,1.10,.20,1.40],[A+80,30,3.9,1.05,.10,1.42],[A+96,48,4.2,1.25,.0,1.45],[A+118,52,3.9,1.30,-.04,1.55],[A+146,45,3.7,1.24,-.06,1.60],[A+180,31,3.5,1.10,.26,1.62],[A+220,16,2.92,.80,.42,1.62],/* for the goodbye it comes closer and stands so that the hand waves before the dark trees, not before the house */[A+270,2,2.40,.66,.33,1.62],[A+340,-5,2.20,.62,.27,1.62],[A+420,-7,2.32,.65,.29,1.62],[A+480,-8,2.44,.68,.30,1.62]];
 const eye_=flow(f=>spline(EYE,f),5),mid_=flow(f=>{const s=act(f);return V.mix(pos(s),[.10,ground(.1,-.15)+.70,STAND[1]+.05],g5(A+100,A+215,f));},1.5),
  // it follows her late: it is where she was a moment ago, seen along her way
  soft=flow(f=>{let a=[0,0,0],n=0;for(let i=0;i<=9;i++){const w=i*Math.exp(-i/2.2);a=V.add(a,V.mul(mid_(f-i*.6),w));n+=w;}return V.mul(a,1/n);},2),
  aim_=flow(f=>{const d=dir_(f,5),l=Math.hypot(d[0],d[2]);return[mix(Math.atan2(-d[0],-d[2]+.02),0,g5(A+70,A+100,f)),mix(Math.atan2(d[1],l+.02),0,g5(A+58,A+92,f))];},6);
 const look=d=>{const yaw=Math.atan2(d[0],-d[2]),pit=Math.asin(clamp(d[1],-1,1));return M.mul(M.ry(-yaw),M.rx(pit));};
 const cam=f0=>{const f=calm(f0),[az,D_,h,lk,F]=eye_(f),m=mid_(f),e=soft(f),[yw,dp]=aim_(f),n=f0-A,a=yw+rad(az),q=[Math.sin(a),Math.cos(a)],c=Math.cos(dp*.55),u=Math.sin(-dp*.55),fly_=g5(A+100,A+60,f),
   // lag: at this pace it may fall back a good metre, not more
   g=V.mad(m,most(V.sub(e,m),1.1),1),p=[g[0]+q[0]*D_*c+.03*Math.sin(n*.061),g[1]+h+u*D_*.9+.018*Math.sin(n*.047+1),g[2]+q[1]*D_*c],
   // where it looks: at her, and as long as she is high up also at the farm below
   t=V.mad(m,[-Math.sin(yw),Math.tan(clamp(dp*.62,-.6,.6)),-Math.cos(yw)],2.6*fly_),tg=[t[0]+.06*Math.sin(n*.023+2)*(1-fly_),t[1]+lk,t[2]];
  const d=V.norm(V.sub(tg,p)),lean=.5*Math.sin(n*.031)-.30*bank_(f),e_=typeof HOLEX!=='undefined'&&f0<HOLEX.EYE?HOLEX.eye(f0,p,d,lean,F,m):{p,d,roll:lean,F};   // before that the eye stands at the second singularity, and its pull towards her has run out by then
  return mkCam(M.mul(look(e_.d),M.rz(rad(e_.roll))),e_.p,e_.F,.05,60000);};
 // the evening wind that comes up while she looks: from the left behind the hills, in slow breaths (the cloth solver blows the dress with the same one, landsim.mjs)
 const gale=f=>{const k=g5(9268,9330,f),t=f-A;return[k*(.60+.30*Math.sin(t*.075)+.14*Math.sin(t*.17+1)),0,k*(.42+.22*Math.sin(t*.066+1)+.10*Math.sin(t*.15))];};
 // ---- dress, hair and bow. The dress of the landing was worked out with the cloth solver (tools/rider/landsim.mjs, assets/landing_sim.bin.gz): every fold comes from her own movement. It takes over from the dress of the flight while she still rides
 const DRESS=()=>NIGHTFALL.dress||=new RiderSim(ASSET['landing_sim.bin']);
 const cloth=(f,it)=>{const c=1-g5(9110,9176,f),t=f-A,
   lagOf=g=>{const k=g5(9120,9165,g),w=air(g);return{b:V.mul(V.add(V.mul(most(swayB(g),.16),.7),w),k),h:V.mul(V.add(V.mul(most(swayH(g),.16),.65),w),k),yh:(psiH(g)-psi(g))};};
  return{
   dress(x,R,W){SLEEVES.dress(x,R,W);},
   settle(D,P,O,ff){const g=f+(ff-it.f>-.01?0:-.5),k=g5(9102,9128,g);if(k<=0)return;const x=D.lx||=new Float32Array(3*D.n0),co=D.lc||=new Float32Array(3*D.n0),Q=D.lq||=new Float32Array(3*D.nf);DRESS().eval('dress',real(g),x);D.skin(x,D.W,D.n0,[0,1,4,5,6,7].map(i=>O[i]),co);D.S.run(co,3,Q);for(let i=0;i<Q.length;i++)P[i]+=(Q[i]-P[i])*k;},
   hair(G,R){const k=1-c;if(k<=0)return;const O=RIG.pose(it.P),L=lagOf(f),h=M.mul(it.m,O[3]),i_=M.invRigid(h),d=M.dir(i_,L.h),wd=M.dir(i_,gale(f)),wl=V.len(wd),n=15;for(let g=0;g<G.length/45;g++){const o=g*45,lk=Math.atan2(R[o+42],R[o+44]+.03);for(let i=0;i<n;i++){const j=o+3*i,u=i/14,q=Math.pow(u,1.6)*k,x=mix(G[j],R[j],k),y=mix(G[j+1],R[j+1],k),z=mix(G[j+2],R[j+2],k),an=clamp(L.yh,-.6,.6)*q*.9,co=Math.cos(an),si=Math.sin(an),fl=(.034+.016*Math.sin(t*.21-u*2.6+lk*2.1)+.007*Math.sin(t*.37-u*4+lk*5))*q;
     G[j]=x*co-z*si+wd[0]*fl+clamp(d[0],-.10,.10)*q+q*.006*Math.sin(t*.058-u*2+lk*1.5);G[j+1]=y+wd[1]*fl+wl*.006*q*Math.sin(t*.16-u*3+lk*3)+clamp(d[1],-.04,.05)*q*.6;G[j+2]=x*si+z*co+wd[2]*fl+clamp(d[2],-.05,.12)*q+q*.007*(.4+Math.sin(t*.049-u*2.2+lk));}}},
   bow(o,B){const k=1-c;if(k<=0)return o;const q=BOWCAGE.knot,R=B.R,p=B.pt,l=lagOf(f),y=clamp(l.b[1],-.05,.05),wd=M.dir(M.invRigid(it.m),gale(f));for(let i=0,j=0;i<B.n;i++,j+=3){if(p[i]>3.5)continue;for(let a=0;a<3;a++)o[j+a]=mix(o[j+a],R[j+a],k*.75);if(p[i]<1.5){const r=Math.hypot(o[j]-q[0],o[j+1]-q[1],o[j+2]-q[2]),w=sstep(.01,.09,r)*k;const s=p[i]<.5?0:1.4,fl=.010+.006*Math.sin(t*.19+s*1.7-r*20);o[j]+=w*wd[0]*fl;o[j+1]+=w*(y*.7+.004*Math.sin(t*.07+s)+V.len(wd)*.007*Math.sin(t*.13+s*2-r*16));o[j+2]+=w*(.004*Math.sin(t*.055)+wd[2]*fl);}}return o;}};};
 return{A,B,act,real,track,out,gale,TOUCH,LEAP,CATLAND,STAND,PLANT,pathX,ground:floor_,flat:ground,pos,her,body,pose,foot,cam,head,calm,cloth,pel,psi,late,flow,swing,g5,K};})();
// ---------- the cat of the landing: it turns on the stick, gathers itself, leaps off to the right in one clean arc, lands on its fore paws, its back rounds and takes up the fall; it walks round behind her, comes out beside her, sits down with its tail round its feet and looks into the eye, once up at her, and lifts a paw at her last wave ----------
// It uses the body with joints of the take-off (TAKECAT, 27e). Places in world T; the way on the ground runs along a soft curve, every paw stands still on it until it takes the next step.
const NIGHTCAT=(()=>{const{make,into,filmPose,put}=TAKECAT,N=NIGHTFALL,{g5,K,LEAP,CATLAND,ground,flow}=N,ON=9160,L0=LEAP-5;   // L0: it begins to push
 // the way on the ground: it lands at her right, curls round behind her and in a wide bow round the straws of the broom, comes out on the side of the path that lies in the light of the house and walks towards the eye
 const P0=[.245,-.500],P2=[-.43,.27],WAY=[P0,[.34,-.64],[.25,-.81],[.03,-.90],[-.26,-.89],[-.56,-.78],[-.78,-.55],[-.86,-.26],[-.78,.02],[-.60,.18],P2];
 // a table of it: place, heading (without a leap at half a turn) and length
 const TB=(()=>{const o=[],n=WAY.length-1,q=k=>k<0?[.02,-.44]:k>n?[P2[0]+.10,P2[1]+.30]:WAY[k];let l=0,last=null,yw=0;for(let i=0;i<=n*24;i++){const u=min(i/24,n-1e-6),k=floor(u),t=u-k,[a,b,c,d]=[-1,0,1,2].map(m=>q(k+m)),e=m=>.5*(2*b[m]+(c[m]-a[m])*t+(2*a[m]-5*b[m]+4*c[m]-d[m])*t*t+(3*b[m]-a[m]-3*c[m]+d[m])*t*t*t),g=m=>(c[m]-a[m])+2*(2*a[m]-5*b[m]+4*c[m]-d[m])*t+3*(3*b[m]-a[m]-3*c[m]+d[m])*t*t,p=[e(0),e(1)];
   let y=Math.atan2(g(0),-g(1));if(last){l+=Math.hypot(p[0]-last[0],p[1]-last[1]);while(y-yw>PI)y-=TAU;while(y-yw<-PI)y+=TAU;}yw=y;last=p;o.push([l,p[0],p[1],y]);}return o;})(),LEN=TB.at(-1)[0];
 const spot=d=>{const x=clamp(d,0,LEN);let a=0,b=TB.length-1;while(b-a>1){const m=a+b>>1;if(TB[m][0]<=x)a=m;else b=m;}const t=(x-TB[a][0])/(TB[b][0]-TB[a][0]||1);return[1,2,3].map(k=>mix(TB[a][k],TB[b][k],t));};
 const yawAt=d=>.25*(spot(d-.05)[2]+2*spot(d)[2]+spot(d+.05)[2]),at=d=>{const q=spot(d),y=yawAt(d),f=[Math.sin(y),-Math.cos(y)],x=d-clamp(d,0,LEN);return{p:[q[0]+f[0]*x,q[1]+f[1]*x],f};};
 const on=(d,side,up=0)=>{const{p,f}=at(d),x=p[0]-f[1]*side,z=p[1]+f[0]*side;return[x,ground(x,z)+up,z];};
 const T1=113,way=flow(f=>K(f-CATLAND,[-8,-.196],[-4,-.098],[0,0],[3,.066],[6,.108],[10,.152],[16,.225],[26,.40],[T1-24,LEN-.44],[T1-10,LEN-.13],[T1-3,LEN-.028],[T1+3,LEN-.003],[T1+9,LEN],[T1+20,LEN]),1.4);
 // [stands from, to, how far along the way, side]: first where it lands, last how it sits, between them the footfalls of a quick walk (STR metres a stride, a paw is down for DUT of it)
 const E=LEN,C=CATLAND,STR=.42,DUT=.60,STEPS=(()=>{const T=[],when=d=>{let a=C,b=C+T1+16;for(let i=0;i<30;i++){const m=(a+b)/2;way(m)<d?a=m:b=m;}return(a+b)/2;},
   L0_=[[C,C+8,.105,-.030],[C+1,C+11,.130,.028],[C+2,C+11,.045,-.038],[C+3,C+14,.070,.038]],END=[[E+.100,-.024],[E+.104,.026],[E+.012,-.048],[E+.012,.048]],AH=[.112,.112,-.075,-.075],PH=[.25,.75,0,.5];
  for(let i=0;i<4;i++){const L=[L0_[i]];for(let n=0;n<12;n++){const d0=(n+PH[i])*STR+.10,m=d0+.5*DUT*STR,a=when(d0),b=when(d0+DUT*STR);if(a<L.at(-1)[1]+5||m+AH[i]<L.at(-1)[2]+.08)continue;if(m+AH[i]>END[i][0]-.07||b>C+T1-4)break;L.push([a,b,m+AH[i],(i%2?1:-1)*(i<2?.028:.036)]);}
   const l=L.at(-1);L.push([max(l[1]+7,C+T1-6+[0,5,3,9][i]),9e9,...END[i]]);T.push(L);}return T;})();
 const paw=(i,f)=>{const L=STEPS[i];let j=0;while(j<L.length-1&&f>=L[j+1][0])j++;const a=L[j],b=L[j+1];if(!b||f<=a[1])return on(a[2],a[3]);const u=clamp((f-a[1])/(b[0]-a[1]),0,1),e=u*u*u*(u*(u*6-15)+10)*.6+u*u*(3-2*u)*.4;return on(mix(a[2],b[2],e),mix(a[3],b[3],e),(i<2?.046:.036)*sin(PI*u)**1.4);};
 // where the cat looks, as turn and height of the head against its body
 // it looks into the eye, up to her once while she lifts her arm, and into the eye again
 let EY=null;const toEye=f=>{EY||=N.cam(9320).pos;const c=on(LEN,0),dx=EY[0]-c[0],dz=EY[2]-c[2];return[Math.atan2(dx,-dz),Math.atan2(EY[1]-c[1]-.27,Math.hypot(dx,dz))];};
 let QS_=null;const near=(y,a)=>{while(y-a>PI)y-=TAU;while(y-a<-PI)y+=TAU;return y;},QS=()=>QS_??=yawAt(LEN)+clamp(near(toEye()[0],yawAt(LEN))-yawAt(LEN),-.6,.6)*.7;   // how it sits: a little across, so that one sees its chest and the tail round its paws
 const eyes=f=>{const her_=g5(C+T1+28,C+T1+43,f)*(1-g5(C+T1+54,C+T1+70,f)),t=f-9000,[y,p]=toEye(),yy=near(y,QS())-QS();return{yaw:mix(yy+.05*sin(t*.043),-1.15,her_),pit:mix(p*.82,.62,her_),roll:-.10*her_+.13*g5(C+T1+76,C+T1+94,f)*(1-g5(C+T1+124,C+T1+149,f))};};
 // at her last wave it lifts its right fore paw too, and dips it twice
 const greet=f=>{const a=N.act(WAVE.at+85),b=N.act(WAVE.at+131);return g5(a,a+15,f)*(1-g5(b,b+18,f));},dips=f=>sin((f-N.act(WAVE.at+85))*.27);
 // it sits down as the figure of the short film (28f), its fore paws where they have stepped; its ears turn, the tip of its tail lifts and falls; the paw it lifts is the reaching foreleg of the short film (CatArm, 28_cat.js)
 const sitting=(f,mod)=>{const t=f-9000,q=mix(yawAt(LEN),QS(),g5(T1+C-8,C+T1+24,f)),hi=typeof WAVE==='undefined'?0:greet(f),c=on(LEN+.075,0),e=eyes(f),flick=(c,u,d)=>g5(c,c+u,f)*(1-g5(c+u+1.5,c+u+1.5+d,f)),fw=[sin(q),0,-cos(q)],tl=x=>[.30*sin(x*.034)+.12*sin(x*.083),.18*sin(x*.047+1)];
  const X=[cos(q),0,sin(q)],k=RCAT.k,o=[c[0],c[1]+RCAT.foot*k-.002,c[2]],cm={hy:e.yaw,hp:e.pit-.04,hr:e.roll,cr:0,sq:.012*sin(t*.05),lx:0,lz:.012*sin(t*.037),ex:clamp(e.yaw*.4,-.5,.5),ey:.25*e.pit,bl:min(1,Math.exp(-(((f-9334)/2.4)**2))+Math.exp(-(((f-9396)/2.6)**2))+Math.exp(-(((f-9478)/2.6)**2))),
   eR:.62*flick(9312,3,8)+.30*flick(9336,3.5,9)+.55*flick(9372,3,9),eL:.55*flick(9334,3,8)+.34*flick(9353,3.5,8)+.40*flick(9397,3,7)},s=CATR.figure(o,X,[0,1,0],V.mul(fw,-1),[0,1,0],fw,mod?mod(cm):cm,[0,1,2,3].map(i=>tl(t-3.5*i)),t/FPS);
  if(hi>.001){const a=.62+.30*dips(f)*hi,sh=V.add(V.mad(o,X,.020*k),[fw[0]*.024*k,-.100*k,fw[2]*.024*k]);s.paw={g:1,s:hi,to:V.mad(sh,V.norm(V.add(V.mul(X,.42+.50*a),V.add([0,.80,0],V.mul(fw,.50)))),.160*k)};}return s;};
 // ---- on the stick, in the space of the broom: it turns to the right, one paw after the other, and gathers its four feet under it; it looks down to where it will land
 let SEAT=null;const seat=()=>SEAT??=catZ(N.pose(9168))+.085,ST=.0205;
 const FROM=[[-.012,-.085],[.013,-.070],[-.013,.095],[.014,.080]],TO=[[-.003,-.066],[.009,-.030],[-.009,.060],[.004,.026]],T_=[[9170,9176],[9174,9180],[9177,9183],[9180,9186]];
 const onStick=(i,f)=>{const z=seat(),u=g5(...T_[i],f);return[mix(FROM[i][0],TO[i][0],u),ST+.016*sin(PI*clamp((f-T_[i][0])/(T_[i][1]-T_[i][0]),0,1)),z+mix(FROM[i][1],TO[i][1],u)];};
 const TURN=.98,cr=flow(f=>{const u=g5(9168,9188,f),d=g5(9180,9190,f),wg=sin((f-9181)*1.02)*g5(9181,9184,f)*(1-g5(9188,9191,f));return[.004+.030*u+.0035*wg,ST+.122-.018*u-.026*d,.015-.004*u+.002*wg,TURN*u+.045*wg,.10*(1-u)-.12*d];},1.6);
 const place=f=>{const q=cr(f);return M.pt(N.her(f),[q[0],q[1],seat()+q[2]]);};
 const crouch=f=>{const q=cr(f),u=g5(9168,9188,f),d=g5(9180,9190,f),z=seat();
  return make({c:[q[0],q[1],z+q[2]],yaw:q[3],pit:q[4],len:.96-.12*u-.06*d,arch:.012+.020*u+.020*d,paws:[0,1,2,3].map(i=>onStick(i,f)),hock:[.034+.012*u,.052-.016*u],head:[.18*u,-.10-.34*u,0],neck:-.012*d,ears:-.05,gz:[.15,-.4],tail:(tb,a,H)=>[tb,a(H,.02,.03,-.12),a(H,.045*sin(f*.17),.05-.03*d,-.20),a(H,.085*sin(f*.17-1),.09-.07*d,-.25)]});};
 // ---- the leap: its middle is pushed off evenly for five pictures, then it is thrown and falls (a little slower than a stone would: this is a night of magic)
 const G=.0084,n=CATLAND-LEAP,PIT1=-.80,LL=.185,SH=.165,Y1=SH-.5*LL*sin(PIT1);   // at the end the fore paws touch, the hind part is still up
 let V0=null;const throw_=()=>V0||=(()=>{const h=(LEAP-L0)/2,vs=V.sub(place(LEAP+.5),place(LEAP-.5)),b=V.add(on(0,0),[0,Y1,0]),a=V.add(V.sub(b,place(LEAP)),[h*vs[0],h*vs[1]+.5*G*n*n,h*vs[2]]),v=V.mul(a,1/(n+h));return{v,vs,p:V.mad(place(LEAP),V.sub(v,vs),h)};})();
 // shoulder and hip after the touch: each sinks on its own spring and comes up again. [height, speed at the touch]
 const sink=(y0,v0,w,z,goal)=>{let T=null;return f=>{if(!T){T=[];let y=y0(),v=v0();for(let i=0;i<=400;i++){T.push(y);v+=(w*w*(goal(i*.125)-y)-2*z*w*v)*.125;y+=v*.125;}}const x=clamp((f-C)*8,0,399.99),i=x|0;return mix(T[i],T[i+1],x-i);};};
 const vy1=()=>throw_().v[1]-G*n,rise_=x=>.045*g5(3,15,x),shoulder=sink(()=>SH,vy1,.66,.86,x=>.106+rise_(x)),hip=sink(()=>SH-LL*sin(PIT1),vy1,.36,.92,x=>.110+.041*g5(4,16,x));
 // middle, turn, pitch, length, arch, head (turn against the body, height), ears, tail (three heights), all evened out
 const MOVE=flow(f=>{const x=f-C,u=clamp((f-LEAP)/n,0,1);let c;if(f<L0)c=place(f);else if(f<LEAP){const{v,vs}=throw_(),s=f-L0;c=V.mad(place(f),V.sub(v,vs),s*s/(2*(LEAP-L0)));}else if(f<C){const{v,p}=throw_(),s=f-LEAP;c=V.mad(p,v,s);c[1]-=.5*G*s*s;}else{const d=way(f),v=clamp((way(f+1)-way(f-1))/.03,0,1);c=on(d,0);c[1]+=.5*(shoulder(f)+hip(f))+.006*v*sin(x*.40)*g5(8,18,x);}
   const pit=f<C?K(f-LEAP,[-6,-.02],[-3,.12],[0,.42],[4,.36],[9,.02],[14,-.42],[18,-.72],[20,PIT1]):Math.asin(clamp((shoulder(f)-hip(f))/LL,-.9,.9)),d=way(f),y0=cr(f)[3];
   return[...c,f<C?mix(y0,yawAt(0),g5(L0,C-2,f)):yawAt(max(0,d)),pit,
    K(x,[-29,.80],[-25,.78],[-21,1.02],[-18,1.13],[-13,1.17],[-7,1.06],[0,.98],[3,.86],[7,.90],[14,1.0],[20,1.0]),K(x,[-29,.050],[-25,.052],[-21,.012],[-17,-.010],[-12,-.013],[-6,.004],[0,.016],[3,.048],[7,.034],[14,.014],[22,.010]),
    K(x,[-27,.18],[-20,.10],[-8,0],[0,0]),K(x,[-27,-.44],[-22,-.22],[-16,-.16],[-8,-.40],[-1,-.22],[3,-.26],[8,-.08],[14,-.04]),K(x,[-25,0],[-19,.30],[-2,.32],[8,.05],[14,0]),
    K(x,[-25,.02],[-19,.00],[-10,.055],[0,.085],[5,.070],[14,.05]),K(x,[-25,.02],[-19,-.03],[-10,.10],[0,.17],[5,.16],[14,.12]),K(x,[-25,.02],[-19,-.06],[-10,.13],[0,.25],[6,.26],[16,.21])];},.75);
 const go=f=>{const[x,y,z,yaw,pit,len,arch,hy,hp,ear,t1,t2,t3]=MOVE(f),b=f-C,ph=b*.42,v=g5(8,18,b)*clamp((way(f+1)-way(f-1))/.03,0,1);
  const o=make({c:[x,y,z],yaw,pit,len:len-.04*v*cos(ph),arch,head:[hy,hp,0],neck:-.008*Math.exp(-(((b-3)/4)**2)),ears:ear,puff:1+.08*g5(L0,LEAP,f)*(1-g5(C,C+10,f)),gz:[0,-.3*(1-g5(C,C+8,f))],
   tail:(tb,a,H)=>[tb,a(H,.01*sin(ph*.5),t1,-.13),a(H,.03*sin(ph*.5-.8),t2,-.18),a(H,.05*sin(ph*.5-1.6),t3,-.205)]});
  const br=N.her(f),L=(p,r_,u_,f_)=>V.mad(V.mad(V.mad(p,o.r,r_),o.u,u_),o.f,f_),leg=(p,q,l)=>{const d=V.sub(q,p),m=V.len(d);return m>l?V.mad(p,d,l/m):q;};
  o.paws=[0,1,2,3].map(i=>{const g=i%2?1:-1,q=paw(i,f),s=STEPS[i][0][0];if(f>=s)return q;const st=M.pt(br,onStick(i,f));
   if(i<2){const off=g5(LEAP-4.5+.8*i,LEAP+4,f),out=g5(LEAP+7,C-3,f),a=V.mix(L(o.S,.030*g,-.070,.128),L(o.S,.028*g,-.128,.098),out),w=g5(C-9,s,f);let p=V.mix(st,a,off);p=V.add(p,V.mul(o.u,.020*sin(PI*off)));return leg(o.S,V.mix(p,q,w),mix(.172,.186,w));}
   const off=g5(LEAP-.5+.6*(i-2),LEAP+4.5,f),tk=g5(LEAP+5,LEAP+14,f),fw=g5(LEAP+8,C+1,f),a=V.mix(V.mix(L(o.H,.028*g,-.085,-.128),L(o.H,.032*g,-.098,-.030),tk),L(o.H,.036*g,-.120,.045),fw),w=g5(C-9,s,f);return leg(o.H,V.mix(V.mix(st,a,off),q,w),.176);});
  // the heel of the hind legs: folded on the stick, in line with the leg when it pushes and trails
  const fold=1-g5(L0,LEAP,f)*(1-g5(LEAP+8,C+4,f));o.hocks=[2,3].map(i=>V.mad(V.mad(V.mix(o.paws[i],o.H,.26),o.f,-.030*fold-.010),o.u,.018*fold));if(f>=C+3)o.hocks=o.hocks.map((h,i)=>V.mix(h,V.add(o.paws[i+2],V.add(V.mul(o.f,-.030),[0,.058,0])),g5(C+3,C+10,f)));return o;};
 const blend=(a,b,t)=>{if(t<=0)return a;if(t>=1)return b;const P=(x,y)=>V.mix(x,y,t),Q=(x,y)=>V.norm(V.mix(x,y,t)),X=Q(a.h.X,b.h.X),Z0=Q(a.h.Z,b.h.Z),Z=V.norm(V.mad(Z0,X,-V.dot(X,Z0)));
  return{H:P(a.H,b.H),S:P(a.S,b.S),u:Q(a.u,b.u),f:Q(a.f,b.f),r:Q(a.r,b.r),arch:mix(a.arch,b.arch,t),h:{o:P(a.h.o,b.h.o),X,Y:V.cross(Z,X),Z},paws:a.paws.map((v,i)=>P(v,b.paws[i])),hocks:a.hocks.map((v,i)=>P(v,b.hocks[i])),tail:a.tail.map((v,i)=>P(v,b.tail[i])),eR:mix(a.eR,b.eR,t),eL:mix(a.eL,b.eL,t),bk:mix(a.bk,b.bk,t),gz:[mix(a.gz[0],b.gz[0],t),mix(a.gz[1],b.gz[1],t)],puff:mix(a.puff,b.puff,t),claw:mix(a.claw,b.claw,t),slim:mix(a.slim||0,b.slim||0,t)};};
 // the pose in the world
 const world=(f,cat,it,O,ff)=>{
  if(f<LEAP+3){const m=N.body(f),s=into(crouch(f),N.her(f));let p=s;const u=g5(ON,ON+14,f);if(u<1)p=blend(into(filmPose(cat,it,O,ff),m),s,u);return blend(p,f>L0-3?go(f):s,g5(L0-3,LEAP+3,f));}
 const u=g5(C+T1-6,C+T1+20,f);return u<=0?go(f):blend(go(f),TAKECAT.joints(sitting(f)),u);};
 // up: which way is up for ears and feet; the wind of the ride falls off, the breeze of the evening strokes its coat; by night its pupils are wide
 const pose=(f,cat,it,O,ff,m)=>{const i=M.invRigid(m),p=into(world(f,cat,it,O,ff),i),u=g5(ON,ON+14,f),k=g5(9160,9214,f),w=N.gale(f),l=V.len(w),d=V.norm(V.add(M.dir(i,V.add(V.mul(w,1/(l+1e-6)*min(1,l*2)),[0,-.05,.02])),V.mul([0,-.10,1],1-k)));p.up=V.norm(V.mix([0,1,0],M.dir(i,[0,1,0]),u));{const w=g5(C+T1-5,C+T1+20,f);if(w>0)p.cl={w,s:CATR.move(sitting(f),i)};else if(u<1)p.cl={w:1-u,s:CATR.sit(cat,it,O,ff)};}p.wind=[...d,mix(.55,.06+.28*min(l,1),k)];return p;};
 const arm_=(f,m)=>{if(f<C+T1+20)return null;const s=sitting(f);if(!s.paw)return null;const i=M.invRigid(m);return{...CATR.move(s,i),paw:{...s.paw,to:M.pt(i,s.paw.to)}};};
 {const own=TAKECAT.update,free=cat=>{if(cat.sh0){cat.sh=cat.sh0;cat.sh0=null;}delete cat.draw;};
  TAKECAT.update=function(cat,it,O,O0){if(it.land==null||it.land<ON){if(cat.night){free(cat);cat.night=0;}return own.call(this,cat,it,O,O0);}
   if(!cat.night){free(cat);cat.night=1;}
   const f=it.land,g=max(ON,it.land0);put(cat,pose(f,cat,it,O,it.f,it.m),pose(g,cat,{...it,P:it.P0},O0,it.f0,it.pm),(f-9000)/FPS);
   const s=arm_(f,it.m);if(s){(cat.fa||=new CatArm()).update(s,arm_(g,it.pm)||s);cat.fl=cat.fa.sh;}return true;};}
 // riding with her it looks ahead over the farm, then down to the path it is going to jump on
 CATACT.push((mv,g,it)=>{if(!it||it.land==null)return mv;const f=it.land,o={...mv},t=f/FPS,d=g5(9130,9160,f);Object.assign(o,{lx:.04*sin(t*1.7),lz:.02*sin(t*1.1),sq:.015*sin(t*2.3),cr:.3+.2*d,hy:(.40*sin(t*.9)+.1)*(1-d)+.35*d,hp:.05*sin(t*.83)-.28*d,ex:.3*sin(t*.9)*(1-d),ey:-.2*d,eR:0,eL:0,bl:max(0,sin(t*1.9))**40,pR:0,pL:0,sw:0,tx:.45*sin(t*1.3),tz:.3*sin(t*.9+1)});o.paw=null;o.arm=o.aL=o.aR=undefined;return o;});
 return{world,ON,LEN,sit:P2,way,on,STEPS,MOVE,sitting/* mod: what the end of the film adds to its movement (69k) */};})();
