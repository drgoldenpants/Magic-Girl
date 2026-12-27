// ---------- the one flight: at the cliff her ducking turns round softly ----------
// Where the two old shots of the edge meet (picture 508.5 of the scene) her bend went straight from rising to falling: one picture with a jerk of her head (V 1799). Around that place bend, head and shoulders
// are the soft mean of the pictures next to it. Only in the joined land; the shots by themselves stay as they were.
const DUCKSOFT={off:0,AT:[490,501,516,527],W:3.2,KEYS:['lean','hpitch','side','twist','proll','hyaw','hroll','shrug','neckY'],busy:0,
 k(f){const[a,b,c,d]=this.AT;return f<=a||f>=d?0:sstep(a,b,f)*(1-sstep(c,d,f));},
 to(P,f,own){const w=this.k(f),S={};let m=0;for(let j=-8;j<=8;j++){const g=exp(-.5*(j/this.W)**2),Q=own(f+j,riderPose(f+j));m+=g;for(const k of this.KEYS)S[k]=(S[k]||0)+g*(Q[k]??NaN);}
  const o={...P};for(const k of this.KEYS)if(typeof P[k]==='number'&&isFinite(S[k]))o[k]=mix(P[k],S[k]/m,w);return o;}};
{const own=riderParams;riderParams=function(f,q){const P=own(f,q);if(DUCKSOFT.off||DUCKSOFT.busy||!LAY.now||!(q||{}).k||(q.k!=='D'&&q.k!=='D2')||DUCKSOFT.k(f)<=0)return P;DUCKSOFT.busy=1;try{return DUCKSOFT.to(P,f,own);}finally{DUCKSOFT.busy=0;}};}
