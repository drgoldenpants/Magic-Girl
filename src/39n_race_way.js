// ---------- the lap (pictures 7000-7299, 34z_race_lap.js, 39l_race_lap.js): the way of the eye and her own way ----------
// One move without a stop: behind the red car, up over the left bend with the whole field below, down into the chicane, low beside the red car's front wheel, and in a wide sweep to the right side of the road while the red car passes
// between the two in front of it, back behind it. Her place in the picture is given; where she really is follows from it, and heading, slope and bank of the broom follow from the way she really flies.
// Both ends are the old race, in place, speed and turn (LAP.ends). j: pictures since LAP.X
const RACEWAY=(()=>{const D=180/PI,R_=46,
 // [j, metres right of the axis (plus .75 of the racing line), metres above the road, look up, turned to the right (degrees)]
 EYE=[[0,.9,1.7,0,0],[22,.6,2.5,-1.6,0],[50,-.5,6.9,-6.4,-1],[80,-.6,11.2,-10.2,-1],[100,-.1,10.0,-9.6,1],[122,.5,5.0,-5.0,2],[142,-.1,1.55,-.6,3],[160,-.5,.95,.8,4],[178,-.3,1.25,.4,2],[198,.7,2.7,-2.6,-3],[218,2.4,3.3,-4.2,-12],[238,3.4,3.1,-4.2,-20],[256,2.4,2.75,-3.2,-14],[276,.7,1.75,-.5,-3],[301,0,1.7,0,0]],
 // [j, her place in the picture (share of its width from the left, of its height from the top), metres from the eye, broom turned to the right of her way, nose up (degrees)]
 HER=[[0,.48,.43,3.5,14,-2],[24,.56,.45,3.5,8,1],[50,.66,.46,3.7,-4,2],[78,.70,.46,3.8,0,0],[102,.63,.49,3.8,6,-2],[124,.44,.52,3.6,8,-3],[146,.29,.53,3.45,10,0],[164,.27,.52,3.4,10,2],[182,.34,.49,3.4,8,3],[204,.46,.45,3.5,2,2],[224,.44,.44,3.6,0,0],[244,.38,.44,3.6,0,0],[262,.37,.44,3.6,6,1],[280,.42,.43,3.5,12,0],[301,.48,.43,3.5,14,0]];
 let C=null;const col=(K,i)=>TRAINPASS.curve(K.map(r=>[r[0],r[i]]),0,0),t=()=>C||={e:[1,2,3,4].map(i=>col(EYE,i)),h:[1,2,3,4,5].map(i=>col(HER,i))},in_=j=>clamp(j,0,LAP.K);
 LAP.eye=(j,l0,h0)=>{if(j<=0||j>=LAP.K)return[l0,h0,0,0,0];const e=LAP.ends(j,34),c=t().e,S=LAP.S(j);
  // half of the bend ahead, seen early and evened out over the metres, so that the look goes round before the road does
  let a=0,w=0;for(let k=14;k<=70;k+=8){const g=exp(-(((k-40)/20)**2));a+=g*(LAP.th(S+k)-LAP.th(S));w+=g;}
  let kp=0,kw=0;for(let k=-24;k<=36;k+=6){const g=exp(-(((k-6)/18)**2));kp+=g*LAP.kap(S+k);kw+=g;}
  return[mix(l0,c[0](j)+.75*LAP.line(S),e),mix(h0,c[1](j),e),e*c[2](j),e*(c[3](j)+.5*a/w*D),-e*7*Math.tanh(kp/kw*110)];};
 // her place in the axes of the eye
 const place=j=>{const c=t().h,q=in_(j),z=c[2](q);return[(c[0](q)-.5)*2*ASP*z/NF,(.5-c[1](q))*2*z/NF,-z];};
 // where she is d pictures from now, in the room as the eye has it
 const at=d=>{const N=LAP.now;return M.pt(LAP.rig(N.f+d).cc.w,place(N.j+d));};
 const lie=()=>{const N=LAP.now;if(N.lie)return N.lie;const L=[-9,-6,-3,0,3,6,9].map(at),d=V.mul(V.sub(L[4],L[2]),1/6),h=Math.hypot(d[0],d[2]),yaw=Math.atan2(d[0],-d[2]),slope=Math.atan2(d[1],h),
   // how sharply her way bends to the right (metres a picture squared), over eighteen pictures
   s=[cos(yaw),0,sin(yaw)],b=V.dot(V.sub(V.add(L[0],L[6]),V.mul(L[3],2)),s)/81,c=t().h,q=in_(N.j);
  return N.lie={yaw:yaw+rad(c[3](q)),pit:.8*slope+rad(c[4](q)),bank:rad(40*Math.tanh(b/.055)),b,slope};};
 const own=riderPose;riderPose=function(f){const q=own(f);if(!LAP.now||q.k!=='F'||abs(f-LAP.now.f)>30)return q;const N=LAP.now,j=LAP.jOf(f);if(j<=0||j>=LAP.K)return q;const e=LAP.ends(j,R_);if(e<=0)return q;
  // f may be half a picture back (the pose before, for the blur): her place then is that of its own picture, the lie of the broom that of this one
  const l=lie(),w=LAP.rig(N.f).cc.w,m=M.mul(M.invRigid([...w.slice(0,12),0,0,0,1]),M.mul(M.ry(-l.yaw),M.mul(M.rx(l.pit),M.rz(-l.bank)))),a=[Math.atan2(m[8],m[10]),Math.asin(clamp(-m[9],-1,1)),Math.atan2(m[1],m[5])],p=place(j);
  const near=(x,y)=>y+TAU*Math.round((x-y)/TAU);return{...q,p:V.mix(q.p,p,e),ypr:q.ypr.map((v,i)=>mix(v,near(v,a[i]),e))};};
 return{EYE,HER,lie,place,at,reset(){C=null;}};})();
