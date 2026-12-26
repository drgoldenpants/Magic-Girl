// ---------- the water of the dive: spray of the pull-out, drops and mist behind the broom ----------
// Everything hangs in the world and is a pure function of the picture, so the flight itself makes it rush past.
const DIVEFX={
 // way the end of the broom has flown over the water up to picture f (keeps the pattern of the wake in its place)
 way(f){const J=onCoast(f)?1:0;if(J)f=COASTP.back(f);const T=(this.W||=[])[J]||=(()=>{const W=[0],S=SCENES.D,ft=J?this.foot:i=>S.foot(i);let a=ft(672);for(let i=673;i<=784+30*J;i++){const b=ft(i);W.push(W[W.length-1]+Math.hypot(b[0]-a[0],b[1]-a[1]));a=b;}return W;})(),u=clamp(f-672,0,111.999+30*J),i=floor(u);return mix(T[i],T[i+1],u-i);},
 // end of the broom on the one way over the water: that of the dive, then that to the ships
 foot:i=>SCENES.D.foot(i<COASTP.d0?i:i+6000+COASTP.K0),
 init(){this.spray=this.make(0);},
 // J: the drops of the one flight; up to where the dive is left they are the same ones
 // L: the one flight, where the water opens little by little when she comes down to it
 // A: picture in which the water begins to open; foot: her way over the water, if it is another one (34m_reach.js)
 make(J,L=0,A=672,foot=null){const S={foot:foot||(J?this.foot:i=>SCENES.D.foot(i))},Z=784,on=(a,b,c,d)=>f=>sstep(a,b,f)*sstep(d,c,f),dir=b=>{const p=S.foot(b),q=S.foot(b-1),l=Math.hypot(p[0]-q[0],p[1]-q[1])||1;return[(p[0]-q[0])/l,-(p[1]-q[1])/l];},at=w=>(b,R)=>{const p=S.foot(b),d=dir(b),x=(R()-.5)*w;return[p[0]-d[1]*x,.02,-p[1]+d[0]*x];};
  const th=(up,out,al)=>(R,b)=>{const d=dir(b),x=(R()-.5)*2*out;return[-d[1]*x+d[0]*al*R(),up*(.25+R()*R()),d[0]*x+d[1]*al*R()];};
  return new Spray([
   {f0:A+4,f1:Z,n:46,s:J?f=>sstep(A+4,A+10,f)*BOATS.wet(f+6000+COASTP.K0):on(A+4,A+10,Z-6,Z),k:0,at:at(.35),v:th(.17,.11,.35),life:11,drag:.06,size:R=>.004+.011*Math.pow(R(),3),a:.75},   // drops thrown up behind the broom
   {f0:A+4,f1:Z,n:J||L?20:5,s:J?f=>sstep(A+5,A+12,f)*BOATS.wet(f+6000+COASTP.K0):on(A+5,A+12,Z-6,Z),k:1,at:at(.5),v:th(.05,.05,.25),life:9,drag:.09,size:R=>.16+.22*R(),grow:.045,a:J||L?.056:.20},/* the one flight: many thin puffs; of five dense ones a single one before the eye made the plume wide for one picture */           // fine mist over the wake
   {f0:A+2-2*L,f1:A+18+4*L,n:150-30*L,s:L?on(A,A+14,A+12,A+22):on(A+2,A+7,A+8,A+18),k:0,at:at(1.2),v:th(.34,.30,.6),life:14,drag:.05,size:R=>.004+.011*Math.pow(R(),3),a:.8},      // the pull-out presses the water apart
   {f0:A+2-2*L,f1:A+18+4*L,n:9,s:L?on(A,A+14,A+12,A+22):on(A+2,A+7,A+8,A+18),k:1,at:at(1.6),v:th(.10,.16,.4),life:12,drag:.07,size:R=>.22+.40*R(),grow:.07,a:.26}],37);},
 draw(f,cam,pc){if(REACH.on(f)&&onCoast(f))return REACH.spray(f,cam,pc);const J=onCoast(f);if(J)f=COASTP.back(f);if(f>(LAY.now?672:674)&&f<820)(J?this.sprayJ||=this.make(1):LAY.now?this.sprayL||=this.make(0,1):this.spray).draw(f,cam,pc,{shut:.8,sun:SUN_D,amb:D(176,204,218),lit:[.8,.8,.76],shade:D(150,180,198)});}};
