// ---------- she over the last bend of the race (the one flight only): in the clip she turns her tail to the eye there, and of her only straw, rucksack and a ball of blue are left.
// Here she stays turned a little to the side as just before and after it, broom level, so that head, back, dress and shoe can be told apart ----------
const RACEPOSE={
 // [picture of the scene: turned, nose up, leaning to the side (degrees), broom to the side, broom up, bent forward]
 K:[[958,-17.5,-5.5,-38,.02,.12,.82],[972,-21,-2,-27,.0,.10,.86],[990,-25,1,-15,.0,.08,.86],[1010,-25,2,-11,.0,.07,.86],[1024,-20,1,-17,.01,.06,.88],[1036,-13,0,-21,.01,.02,.98]],
 w:f=>sstep(956,974,f)*(1-sstep(1018,1038,f)),
 to(q,f){const w=this.w(f);if(w<=0||q.k!=='F')return q;const k=spline(this.K,f),d=PI/180,m=(a,b)=>mix(a,b,w);return{...q,ypr:q.ypr.map((v,i)=>m(v,k[i]*d)),broom:[m(q.broom[0],k[3]),m(q.broom[1],k[4])],lean:m(q.lean,k[5])};}};
{const own=riderPose;riderPose=function(f){const q=own(f);return JX||JOURNEY?RACEPOSE.to(q,f):q;};}
