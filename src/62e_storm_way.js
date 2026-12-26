// ---------- the one flight, pictures 2770-2871 (world J): her way through the storm ----------
// In the clip the eye swings round her while she flies a bend of her own; laid over the storm sea she flew up to sixty degrees sideways there. In the one flight (here: what the storm, the rain and the front are seen from)
// she lies into one bend to the right and one to the left, and the eye looks where she flies. The scene itself goes on drawing her, and the spray she throws up, with the eye of the clip: both only know the place before the eye.
const STORMWAY=(()=>{const A=2407,N0=2770,// [middle of the bend (picture of the flight), half its length, degrees, right is +]
 BENDS=[[2792,22,32],[2838,28,-24]];let T=null;
 // how far she has turned since the leg began, and how fast she turns (degrees, degrees a picture)
 const turned=n=>BENDS.reduce((s,[m,h,d])=>{const u=clamp((n-m)/h,-1,1);return s+d*(.5+.5*u+sin(PI*u)/TAU);},0),rate=n=>BENDS.reduce((s,[m,h,d])=>{const u=clamp((n-m)/h,-1,1);return s+d/h*(.5+.5*cos(PI*u));},0);
 // one place every quarter of a picture, at the speed of the scene
 const table=()=>{if(T)return T;const J=SCENES.J,h=J.way(A),y0=Math.atan2(h[0],-h[1]),P=[J.pos(A).slice()];for(let i=0;i<440;i++){const a=y0+rad(turned(N0+(i+.5)/4)),q=P[i];P.push([q[0]+sin(a)*J.V/4,q[1]-cos(a)*J.V/4]);}return T={y0,P};};
 const own=CAMS.J;CAMS.J=f=>{const keep=SWING;SWING=null;/* the swing that shows her from behind turns eye and girl together: her place before the eye has it already */try{return at(f);}finally{SWING=keep;}};
 const at=f=>{const c=own(f),t=table(),n=N0+f-A,x=clamp((f-A)*4,0,t.P.length-1.001),i=floor(x),p=V.mix([...t.P[i],0],[...t.P[i+1],0],x-i),[v,r]=spline(TRACKS.cam.J,f);
  return mkCam(camRot(c.F,v,r+4*rate(n+3),t.y0+rad(turned(n+5))),[p[0],SCENES.J.H0,p[1]],c.F);};
 return{turned,rate,table};})();
