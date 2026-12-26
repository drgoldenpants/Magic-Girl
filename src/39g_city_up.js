// ---------- the city: the end of the race (journey, leg E2, scene pictures 4812-5140): over the start straight, up and away; the track, the stands and the great city fall away below, she flies out over the bay, casts the spell (68e_spell.js) and flies into the ring ----------
// These pictures lie behind the last one of the dive (4800): place, eye, her pose and her light have their own keys here; everything else of the city goes on by its own clock.
// When it happens, pictures of the city's clock: she lifts her hand (a), her finger tips draw a circle of light (b to c), she draws the hand back and thrusts it out (back, out); the sparks of the fireworks hang still (hold),
// stream together (go) and are a ring (full); she takes hold of the stick again (grip, held), flies faster and faster (run), through the ring (IN); end: the change to the farm at night (61b_E2_Z.js)
const SPELLT={a:4890,b:4914,c:4990,back:5006,out:5022,hold:5002,go:5015,full:5086,grip:5054,held:5080,run:5075,IN:5125,end:5140};
// Where it takes place. C: middle of the ring over the sea, R its radius (metres), N her way through it, X right, Y up
const SPELLP=(()=>{const h=rad(31),dn=rad(7),N=[sin(h)*cos(dn),-sin(dn),-cos(h)*cos(dn)],X=[cos(h),0,sin(h)],Y=V.cross(X,N),A=4900,P=[84,200,-640],V0=2.25,GO=SPELLT.run,IN=SPELLT.IN,c=.0046,
 s0=f=>V0*(f-A)+(f>GO?c*(f-GO)**3/3:0),L=s0(IN),
  // from RUN on she is drawn away ahead and the eye flies after her: by equal and growing shares of what is left, so that the bent world slides past it evenly; END metres are left when it is wholly in the dark (HOLE.CUT)
  RUN=5090,END=9.7,d0=L-s0(RUN),va=(V0+c*(RUN-GO)**2)/d0,vb=(Math.log(d0/END)-va*36)/1296,s=f=>f<RUN?s0(f):L-d0*exp(-va*(f-RUN)-vb*(f-RUN)**2),C=V.mad(P,N,L),R=92;
 return{C,R,N,X,Y,A,GO,IN,H:31,s:f=>s(f)-L,step:V0+c*(IN-GO)**2,
  at:(u,v,w)=>V.add(V.add(V.mad(C,X,u),[0,v,0]),V.mul([N[0],0,N[2]],w)),
  // the eye: along the line, swaying a little as long as she is far; at the end it looks along the way and has the lens of the farm
  //   while the dust gathers it swings out to the right and round behind her, a little higher, and back; it goes on looking at the middle
  swing:f=>sstep(5012,5058,f)*(1-sstep(5058,5108,f)),
  eyes(){const o=[];for(let f=A;f<=IN+52;f+=f<GO?10:f<RUN?5:2){const k=1-sstep(5028,5098,f),w=this.swing(f),d=max(L-s(f),60),q=V.mad(C,N,s(f)-L),b=3*sin((f-A)*.028)*k+46*w,u=2.2*sin((f-A)*.041)*k+15*w;o.push([f,q[0]+X[0]*b,q[1]+u+.9*sstep(4900,4940,f),q[2]+X[2]*b,31+1.3*sin((f-A)*.028+1.3)*k-2.0*k-Math.atan(46*w/d)*57.3,-9.2+1.3*sstep(5060,5116,f)-Math.atan(15*w/d)*57.3,1.70-.08*sstep(5058,5122,f)]);}return o;}};})();
const CUP={
 // the light of the bursts on her, at picture f of the city: red, green, blue, and the middle of it (68e_spell_shells.js)
 flash(f,to){const s=[0,0,0],e=CITY.view(f).pos;for(const q of SHELLS.lamps(f)){if(q.disc)continue;const v=V.sub(q.p,e),d2=V.dot(v,v),k=q.I*exp(-d2/9e6)*Math.sqrt(q.R*q.R*28/(d2+q.R*q.R*9));for(let i=0;i<3;i++){s[i]+=k*(q.c[i]*.8+.2);if(to)to[i]+=v[i]/Math.sqrt(d2)*k;}}return s;},
 a:4812,WAIT:36,/* pictures the second hole hangs in the sky over the farm before she comes out of it: the film is that much longer, the landing keeps its own clock */b:SPELLT.end+36,late:345,rim:i=>1-.55*sstep(60,100,i),   // late: pictures of the race that lie between the dive and this climb; rim: the light creeping round her edge (42_light.js) is as wide on the screen as ever and would cover her when she is small
 // she comes up with the long lens of the race and it opens as she levels out
 // picture | eye x y z (metres) | heading (degrees to the right of north) | pitch | lens
 // From picture 4900 on she glides down a straight line towards the place over the bay where the fireworks will wind themselves into a ring (SPELLP), then faster and faster, through it.
 eye:[[4800,.6,43.6,-328,-.6,9.7,2.94],[4812,2,53.8,-386,.2,8.2,2.94],[4822,4.5,64,-433,2,7.6,2.90],[4836,11,86,-487,6,6.5,2.45],[4848,20,116,-519,10,2.5,2.02],[4862,34,155,-549,17,-3.5,1.80],[4875,48.5,182,-576,23,-7.5,1.72],[4888,66,197.5,-607,28,-8.6,1.70],...SPELLP.eyes()],get eye0(){return CUP.eye[1].slice(1,4);},
 // picture | how far she is ahead | aside | above (metres at 3 m) | heading, pitch, roll | how much of her way lies towards the moon
 her:[[4800,3.1,-.16,-.34,-.04,.10,0,0],[4835,3.0,-.22,-.36,-.08,.16,.05,0],[4848,2.55,-.30,-.44,-.12,.15,.06,0],[4862,2.28,-.34,-.56,-.12,.10,.05,0],[4880,2.16,-.36,-.66,-.09,.05,.02,0],[4900,2.10,-.38,-.69,-.05,.03,0,0],[4926,1.97,-.40,-.67,-.05,.03,0,0],[4990,1.94,-.40,-.67,-.05,.02,0,0],[5028,2.03,-.37,-.72,-.04,.02,0,0],[5062,2.16,-.31,-.82,-.03,0,0,0],[5088,2.16,-.27,-.84,-.01,-.03,0,0],[5114,2.24,-.22,-.80,0,-.02,0,0],[5140,2.92,-.12,-.74,0,0,0,0],[5176,2.92,-.12,-.74,0,0,0,0]]};
{const view0=CITY.rider.view,R=CITY.rider,mat0=R.mat,item0=R.item,light0=R.light,own=f=>f>4811.5,sec0=GRID.sec,vs=new Map(),
 // behind the race the eye goes on turning as it did there and comes into the turn of this leg little by little: degrees missing at the change (climb, heading, roll), how fast they grow there, made up in 32 pictures
 late=f=>[[-.10,.02],[-.29,-.18],[-.30,.215]].map(([o,v])=>{const u=clamp((f-4812)/32);return(1-u)*(1-u)*((1+2*u)*o+u*32*v);}),
 view=F=>{const f=calmEnd(F);const k=Math.round(f*64);let c=vs.get(k);if(!c){const q=spline(CUP.eye,f),e=late(f);c=mkCam(M.mul(M.ry(-rad(q[3]+e[1])),M.mul(M.rx(rad(q[4]+e[0])),M.rz(-rad(1.5*sin((f-4812)*.03)-e[2]+HOLE.roll(f))))),q.slice(0,3),q[5],.12,9000);if(!CAMX&&!CAMO)vs.set(k,c);}return c;},
 mat=F=>{const f=calmEnd(F),c=view(F),q=spline(CUP.her,f),D=exp(spline(CUP.her.map(k=>[k[0],Math.log(k[1])]),f)[0]),m=V.norm(M.dir(M.invRigid(c.w),CITY.moon)),t=clamp(q[6]),x=mix(q[1]/3,-m[0]/m[2],t),y=mix(q[2]/3,-m[1]/m[2]-.012,t),s=F/FPS,b=.010*D/3;
  return M.mul(c.w,poseM({p:[x*D+b*noise1(s*.8+5),y*D+b*noise1(s*.7+9),-D],ypr:[q[3]-Math.atan(x)*t*.6,q[4]+Math.atan(y)*t*.5,q[5]+.02*noise1(s*.6+3)]}));};
 CITY.view=f=>own(f)?view(f):view0(f);R.view=CITY.view;R.mat=f=>own(f)?mat(f):mat0(f);
 R.item=(f,cam,pcam,t)=>{const it=item0.call(R,f,cam,pcam,t);if(own(f)){it.m=mat(f);it.pm=mat(f-.5);if(JOURNEY||JX)SPELL.her(it,f);}return it;};
 // the glow of the city from below, the moon as a fine edge from ahead, the last red from the west
 R.light=f=>{if(!own(f))return light0(f);const L={...R.lightAt(4300)},far=sstep(4840,4940,f);L.uSun=CITY.moon;L.uSunC=V.mul([1.5,1.75,2.3],1-.75*sstep(4818,4880,f));L.uGnd=V.mix([.72,.46,.27],[.40,.27,.24],far);L.uL3=V.norm([-.25,-.95,-.15]);L.uL3C=V.mix([1.05,.62,.30],[.55,.33,.18],far);const to=[0,0,0],g=CUP.flash(f,to),k=sstep(4822,4842,f),b=L.uL2C||[0,0,0],lu=c=>c[0]*.3+c[1]*.5+c[2]*.2;
  // the bursts light her from where they are: her edges, the hair, the hem against the light; a breath of their colour lies on all of her
  if(k>0&&lu(g)>1e-4){const w=lu(g)*k*2.4,d=V.norm(to);L.uL2=V.norm(V.mix(V.norm(L.uL2),d,w/(w+lu(b)*.5+1e-4)));L.uL2C=V.add(V.mul(b,1-.6*clamp(w/(w+lu(b)+1e-4))),V.mul(g,3.2*k));L.uSky=V.add(L.uSky,V.mul(g,.16*k));L.uHor=V.add(L.uHor,V.mul(g,.22*k));}
  // the light of the race stays on her at first and gives way to that of the night
  const w=1-sstep(4812,4858,f);if(w>0){const A=light0(4811.4),T=M.mul(view(f).w,M.invRigid(view0(4811.4).w));for(const n of['uSun','uL2','uL3'])L[n]=V.norm(V.mix(L[n],V.norm(M.dir(T,A[n])),w));for(const n of['uSunC','uSky','uHor','uGnd','uL2C','uL3C'])L[n]=V.mix(L[n],A[n],w);L.uEnvI=mix(L.uEnvI,A.uEnvI,w);}return L;};
 GRID.sec=f=>sec0(own(f)||CUP.on?f+CUP.late:f);}
