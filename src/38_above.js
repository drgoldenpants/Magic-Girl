// ---------- the one flight only: above the clouds (pictures 5000-5480) ----------
// Contract for the airliner (PLANE) and the rocket (ROCKET). Units: 1 = 2 m, y = 0 is the top of the deck of cloud, she sets out towards -z, +x is at her right.
//   ABOVE.cam(f)    camera of picture f {w, pos, F, view, vp}
//   ABOVE.plane(f)  {m}: 4x4 of the airliner. Its own axes: nose -z, top +y, right wing +x, origin at the middle of the fuselage. About 30 units long.
//   ABOVE.rocket(f) {m, burn}: 4x4 of the rocket, or null before it is out. Own axes: nose +y, origin at its foot. About 30 units tall. burn 0..1.
// PLANE.draw(f,U,m), ROCKET.draw(f,U,m,burn): into the bound target of the scene (depth test on; outputs: 0 colour, linear HDR; 1 vec4(screen velocity as velOf, distance from the eye, 1)).
// ROCKET.smoke(f,cam,pcam,U): after both, blended (premultiplied), depth tested, not written.
// U: camU(cam,pcam,t), ABOVE.light(f) (uSun, uSunC, uSky, uHor, uGnd ... as for the rider) and uFr.
const EVENING=f=>sstep(5265,5462,f);   // the evening comes slowly: it begins while the rocket still climbs
const ABOVE=(()=>{const A=5000,B=5489,S=1/2;let T=null;
 // heading, pitch of her way (degrees) and her speed (units a picture)
 const PITCH=[[4990,60],[5008,58],[5022,46],[5042,20],[5064,3],[5140,0],[5240,1],[5300,5],[5370,3],[5392,-1],[5420,-13],[5448,-38],[5474,-57],[5490,-60]],
  SPD=[[4990,3.5],[5030,3.5],[5080,3],[5258,3],[5290,1.6],[5392,1.5],[5425,2.7],[5460,3.4],[5490,3.6]],
  yawAt=f=>-15*glide5(5318,5362,f)*glide5(5432,5384,f),   // she slows down before the rocket and swings a little to the left, round its smoke
  dirAt=f=>{const p=rad(spline(PITCH,f)[0]),y=rad(yawAt(f));return[sin(y)*cos(p),sin(p),-cos(y)*cos(p)];};
 // She comes out of world G in level flight, so the first pictures run straight and flat at the height the climb used to reach (LV); from LV on the way is as before.
 const LV=5064,GS=5000,GE=1371,gf=f=>GE+(f-GS);   // gf: the picture of world G that stands behind the towers at picture f
 const path=()=>{if(T)return T;const P=[];let p=[0,-70,0];for(let f=A-20;f<=B+20;f++){P.push(p);p=V.add(p,V.mul(dirAt(f+.5),spline(SPD,f+.5)[0]));}
  for(let f=LV-1,q=P[LV-A+20];f>=A-20;f--){q=V.add(q,[0,0,spline(SPD,f+.5)[0]]);P[f-A+20]=q;}return T=P;};
 // G's camera as it flies on: the same attitude, its heading counted from the picture of the change
 let GY=null;const gcam=f=>{const c=SCENES.A.cam(gf(f));GY??=SCENES.A.cam(GE).yaw;return{F:c.F,R:camRot(c.F,c.v,c.r,c.yaw-GY),yaw0:GY};};
 // high over the sea of clouds; on the way down to the city she is back on the old path before its layer begins (63d_torn_deck.js, picture 5451)
 const LIFT=34,lift=f=>LIFT*(1-sstep(5388,5446,f));
 const her=f=>{const P=path(),x=clamp(f-A+20,0,P.length-1.001),i=Math.floor(x),t=x-i,q=V.mix(P[i],P[i+1],t);q[1]+=lift(f);return q;};
 // where she is in the picture (camera space, metres) and how the camera is turned against her way [f, x, y, z, yaw, pitch, roll]
 const KEYS=[[5000,0.000,-0.315,-2.025,0,-6,0],[5050,-0.075,-0.300,-2.100,0,-10,0],[5090,0.210,-0.255,-2.100,-8,3,0],[5150,0.750,-0.330,-2.650,-21,-4,3],[5180,0.860,-0.320,-2.800,-23,-6,2],[5210,0.620,-0.340,-2.550,-18,-2,2],[5250,-0.300,-0.255,-2.100,-2,-9,0],[5285,-0.470,-0.200,-2.080,-5,-14,0],[5320,-0.520,-0.230,-2.080,2,-8,0],[5350,-0.520,-0.360,-2.090,14,11,0],[5372,-0.500,-0.430,-2.100,21,25,0],[5392,-0.440,-0.420,-2.100,23,25,0],[5410,-0.360,-0.400,-2.100,19,20,0],[5435,0.000,-0.300,-2.062,0,0,0],[5480,0.000,-0.225,-2.025,0,-4,0]];
 // From the rocket to the dive she and the eye tip over together [f, her pitch, pitch of the eye]: she lifts her nose after the rocket and then lets it sink.
 // The eye always points further down than she does, so it stays above and behind her back and never sees her from below.
 const ATT=[[5318,5,-2],[5336,10,3],[5358,20,11],[5374,22,13],[5390,16,7],[5404,3,-6],[5420,-14,-20],[5435,-28,-31],[5448,-38.5,-38.5],[5457,-45.3,-42.3],[5466,-51,-46]],
  attW=f=>sstep(5318,5338,f)*(1-sstep(5449,5458,f)),att=f=>{const w=attW(f);if(!w)return null;const a=spline(ATT,f);return{w,her:rad(a[0]),eye:a[1]};};
 const look=f=>{const k=spline(KEYS,f),p=(spline(PITCH,max(LV,f-5))[0]+spline(PITCH,max(LV,f))[0]+spline(PITCH,max(LV,f+5))[0])/3,turn=(yawAt(f+2)-yawAt(f-2))/4;return{k,yaw:(yawAt(f-7)+yawAt(f-3)+yawAt(f+1))/3+k[3],pitch:(q=>{const a=att(f);return a?mix(q,a.eye,a.w):q;})(clamp(p*.86+k[4],-62,64)),bank:turn*7.5+k[5],turn};};
 const cam=f=>{const L=look(f);let R=M.mul(M.ry(-rad(L.yaw)),M.mul(M.rx(rad(L.pitch)),M.rz(-rad(L.bank)))),F=1.30;const w=sstep(5100,5175,f);
  if(w<1){const g=gcam(f);R=unquat(slerp(quat(g.R),quat(R),w),[0,0,0]);F=mix(g.F,F,w);}
  const p=V.sub(her(f),M.dir(R,V.mul(L.k.slice(0,3),S)));return mkCam(R,p,F,.12,60000);};
 // ---- the airliner: beside her on the left, a little higher; she comes up from behind and below, flies along it and leaves it behind
 const planeRel=[[5040,-60,6,-230],[5080,-34,0,-120],[5125,-22,1,-40],[5160,-21,3,-8],[5200,-22,4,14],[5240,-30,6,60],[5300,-70,10,190],[5480,-300,20,800]];
 const plane=f=>{const r=spline(planeRel,f),h=her(5200),z=her(f);   // it flies straight and level: her turn leaves it
  const cruise=g=>{const s=spline(planeRel,min(g,5240));const b=her(min(g,5240)),d=max(0,g-5240);return[b[0]+s[0]-d*.45,b[1]+s[1]+d*.04,b[2]-s[2]-d*2.45];};
  const p=cruise(f),q=cruise(f+1),v=V.norm(V.sub(q,p)),y=Math.atan2(v[0],-v[2]),pit=Math.asin(clamp(v[1],-1,1));
  return{m:M.mul(M.tr(...p),M.mul(M.ry(-y),M.rx(pit)))};};
 // ---- the rocket: out of the deck ahead on the right, in the middle of her turn
 let C=null;const column=()=>C||=(()=>{return[50,0,-1040];})();
 const rocket=f=>{const t=f-5232;if(t<0)return null;const c=column(),y=-32+t*.55+t*t*.0082;return{m:M.tr(c[0],y,c[2]),burn:sstep(0,8,t)};};
 // ---- the time of day: clear late afternoon -> golden -> the sun on the horizon
 // the sun of world G, ahead of her, going down: the same sun on both sides of the change
 const DAY=[[5000,0,16.2],[5120,-2,15],[5270,-6,9],[5380,-9,4],[5440,-10,1.6],[5480,-10,.8]];
 const sun=f=>{const d=spline(DAY,f);GY??=SCENES.A.cam(GE).yaw;return azel(d[0]-GY*180/PI,d[1]);};
 const light=f=>{const g=sstep(5080,5300,f),e=EVENING(f),mx=(a,b,c)=>V.mix(V.mix(a,b,g),c,e);
  return{uSun:sun(f),uSunC:mx([3.4,3.0,2.5],[3.4,1.7,.55],[2.2,.75,.45]),uSky:mx([.30,.46,.86],[.28,.36,.72],[.22,.20,.50]),uHor:mx([.60,.68,.86],[.90,.55,.36],[.62,.30,.42]),uGnd:mx([.55,.55,.62],[.58,.38,.28],[.30,.17,.30]),uL2:V.norm([.6,.3,.5]),uL2C:mx([.20,.26,.45],[.18,.20,.45],[.24,.20,.55]),uL3:[0,-1,0],uL3C:mx([.45,.45,.50],[.55,.32,.20],[.30,.14,.26]),uEnvI:.55};};
 return{A,B,her,cam,att,gf,plane,rocket,column,sun,light};})();
