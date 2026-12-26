// ---------- one sky above the clouds: the legs A, N, H and G are flown in the world of S ----------
// One camera path over one sea of clouds with one sun; only she (her pose, the roll, the cat) comes from each leg's own world. It runs into the camera of S without a seam.
const MASTER=(()=>{const F0=STRETCH.S.a,LEG=new Set(PRE?[]:['A','N','H','G']);let K=null;
 const keys=()=>{if(K)return K;const T=JT(),at=id=>T.leg[LEGS.findIndex(l=>l.id===id)].from,s=at('S'),a=at('A')-s,N=at('N')-s,h=at('H')-s,g=at('G')-s,
   c=(keep=>{CAMX=CAMO=SWING=null;const c=ABOVE.cam(F0);[CAMX,CAMO,SWING]=keep;return c;})([CAMX,CAMO,SWING]),w=c.w,yaw=Math.atan2(-w[8],w[10])*180/PI,pit=Math.asin(clamp(-w[9],-1,1))*180/PI,roll=-Math.atan2(w[1],w[5])*180/PI;   // S begins banked: the path rolls into it
  // [pictures before S, x, height, yaw (left is -, the sun stands at -62), pitch, roll]
  return K={s,c,list:[[a-200,0,70,-30,4,0],[a,0,80,-36,8,0],[a+70,-6,112,-40,-3,0],[N,-10,105,-46,-6,4],[N+70,-6,100,-56,-4,16],[h,0,122,-52,-11,-6],[h+100,8,124,-40,-12,0],
    [g-40,6,120,-30,-7,0],[g+30,0,134,-26,8,-6],[g+110,-4,170,-30,-14,0],[-96,c.pos[0]-1.4,c.pos[1]+16,-15.5,-11.8,4.2]/* one key: two of them eleven pictures apart threw the eye round at 3744-3755 */,[0,c.pos[0],c.pos[1],yaw,pit,roll],[60,c.pos[0],c.pos[1],yaw,pit,roll]]};};
 // the last 96 pictures: from the pace it has there softly to rest, for S begins without any turn
 const way=(k,d)=>{const q=spline(k.list,d);if(d<=-96)return q;const a=spline(k.list,-96),b=spline(k.list,-96.5),e=spline(k.list,0),u=1+d/96,v=u*u,w=v*u;return q.map((_,i)=>(2*w-3*v+1)*a[i]+(w-2*v+u)*96*(a[i]-b[i])*2+(3*v-2*w)*e[i]+(i===1?(w-v)*96*.09:0));};
 const cam=n=>{const k=keys(),d=min(0,n-k.s),q=way(k,d),R=M.mul(M.ry(-rad(q[2])),M.mul(M.rx(rad(q[3])),M.rz(-rad(q[4]))));// its lens glides into the one S begins with; and it is nobody's camera: the swing and the bends of the single legs stay out of it
   const keep=[CAMX,CAMO,SWING];CAMX=CAMO=SWING=null;const c=mkCam(R,[q[0],q[1],k.c.pos[2]-3*d],mix(1.30,k.c.F,sstep(-320,-20,d)),.12,60000);[CAMX,CAMO,SWING]=keep;return c;};
AIRC.S[2]=.07;   // a mote of the airflow seen end on is a soft round disc: beside the sun it must not look like a second one
 // the last pictures before S has begun are already drawn as S (the change lies a little earlier): they fly on the same path
 // the one sun in the axes of the camera of leg A at the change into it
 const sunA=()=>{const T=JT(),j=LEGS.findIndex(l=>l.id==='A'),J=journeyFlight(j),n=T.cut[j-1]+1,w=J.w[clamp(Math.round(n-J.a),0,J.N)];return V.norm(M.dir(w,M.dir(M.invRigid(cam(n).w),ABOVE.sun(F0))));};
 return{sunA,F0,has:k=>LEG.has(k),cam,before:n=>n<keys().s};})();
