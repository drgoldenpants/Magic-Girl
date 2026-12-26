// ---------- the take-off as the beginning of the first film (page opened with ?pre=1; letter Y of tools/render_part.mjs) ----------
// The one flight stays as it is. Here the story is only T2 A0: the take-off and the lane as there, but instead of falling in beside the train she pulls up over it, climbs into the open sky,
// into a cloud, and comes out of it above the sea of clouds, in the first shot of the first film.
const PRE=/[?&]pre=1/.test(location.search);
const CLIMBUP=(()=>{
 const A=7786,B=7900,C0={cam:TAKEOFF.cam,her:TAKEOFF.her,pos:TAKEOFF.pos},TURN=rad(-28);   // TURN: the course of the lane (38g_crossing.js)
 // her way: climb and heading in degrees, metres a picture
 const UP=[[A-1,0],[A,0],[7798,5],[7814,22],[7834,42],[7858,53],[7880,57],[B,58],[B+30,58]],YAW=[[A-1,0],[A,0],[7812,2],[7840,9],[7870,7],[B,2],[B+30,0]],SPD=[[A-1,1.13],[A,1.13],[7800,1.30],[7822,2.0],[7850,2.9],[B,3.3],[B+30,3.3]];
 let P=null;const way=()=>{if(P)return P;P=[];let p=C0.cam(A).pos;const q=C0.cam(A+1).pos,s=q[1]-p[1];for(let f=A;f<=B+130;f++){P.push(p);const u=rad(spline(UP,f+.5)[0]),h=TURN+rad(spline(YAW,f+.5)[0]),v=spline(SPD,f+.5)[0];p=V.add(p,[-v*Math.sin(h)*Math.cos(u),v*Math.sin(u)+s*(1-sstep(A,A+14,f)),-v*Math.cos(h)*Math.cos(u)]);}return P;};
 const at=f=>{const q=way(),x=clamp(f-A,0,q.length-1.001),i=floor(x);return V.mix(q[i],q[i+1],x-i);};
 // the eye follows her nose a few pictures late, so the land falls away under them before the sky takes over; both lie into the turns
 const lookUp=f=>-7+(spline(UP,f-7)[0]-0)*sstep(A,A+16,f)*.96,turn=f=>(spline(YAW,f+5)[0]-spline(YAW,f-5)[0])/10;
 const cam=f=>{if(f<=A)return C0.cam(f);const c=C0.cam(A),w=sstep(A,A+22,f),M1=M.mul(M.ry(TURN+rad(spline(YAW,f-3)[0])),M.mul(M.rx(rad(lookUp(f))),M.rz(rad(turn(f-4)*13+1.2*Math.sin((f-A)*.05)*w)))),q=slerp(quat([...c.w.slice(0,12),0,0,0,1]),quat(M1),w);
  return mkCam(unquat(q,[0,0,0]),at(f),c.F,.05,60000);};
 const rel=f=>{const u=sstep(A,B,f),d=(spline(UP,f+6)[0]-spline(UP,f-6)[0])/12;   // d: how hard she pulls up: her nose goes first
  return M.mul(unquat(quat(M.mul(M.ry(.12*(1-.6*u)),M.rx(-.06+.055*d))),[.2*(1-.7*u)+.05*sin(f*.047),-.46+.02*u+.035*sin(f*.083+1)+.05*d,-2.75-.35*sstep(A,7840,f)]),M.rz(rad(turn(f+5)*16)));};
 const her=f=>f<=A?C0.her(f):M.mul(cam(f).w,rel(f)),pos=f=>{if(f<=A)return C0.pos(f);const m=her(f);return[m[12],m[13],m[14]];};
 if(PRE){TAKEOFF.cam=cam;TAKEOFF.her=her;TAKEOFF.pos=pos;}
 return{A,B,cam,her,pos,at};})();
