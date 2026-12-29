// ---------- the cliff dive is one dive (wish of the owner: she keeps diving and does not bob her head until the dive is over) ----------
// From the moment she lies flat on the stick until she has levelled out over the water, head and body are one: she looks ahead along the broom, nothing nods, turns or sits up.
// The solved poses of the dive and everything that adds to them (the look at the bend, the look at the butterfly, the lift of the head, the slalom) come before this; it stands right behind
// riderUpdate (27_rider.js), so it has the last word. Cloth, hair, bow and straw are not touched. v: picture of the film (V).
const DIVELOCK={off:!NEWWAY,IN:[1794,1803],OUT:[1944,1986],
 P:{lean:1.43,hpitch:1.45,hyaw:0,hroll:0,side:0,twist:0,proll:0},
 // hands and elbows stay as she took hold before the start: metres before the seat, elbows drawn in
 GRIP:{L:-.38,R:-.30},EL:[.52,-.62,.32],
 // v: picture of the film; the start goes by the clock of the dive
 k(v){if(v<1900)v=DIVECLOCK(v-1263)+1263;return v<=this.IN[0]||v>=this.OUT[1]?0:glide5(...this.IN,v)*(1-glide5(...this.OUT,v));},
 pose(P,v){const k=this.k(v);if(!(k>0))return P;const o={...P};for(const i in this.P)o[i]=mix(P[i]??(i==='hpitch'?P.lean*.62:0),this.P[i],k);o.catZ=P.catZ??min(P.gripL[2],P.gripR[2])-RCAT.gap-RCAT.back*RCAT.k;/* the cat keeps its place */
  for(const s of'LR'){const g=s==='L'?-1:1,G=P['grip'+s];o['grip'+s]=[G[0],G[1],mix(G[2],this.GRIP[s],k)];o['pole'+s]=V.mix(P['pole'+s]||[g*.75,-.10,.55],[g*this.EL[0],this.EL[1],this.EL[2]],k);}
  o.neckY=mix(P.neckY??RIG.DEF.neckY,RIG.DEF.neckY+HEADUP.NECK,k);return o;},
 on(it){return!this.off&&typeof HEADUP!=='undefined'&&HEADUP.v!=null&&it.kind==='rider2'&&!it.land&&!it.takeoff&&!(JX&&JX.peek)&&this.k(HEADUP.v)>0;},
 to(it){if(it.dlock)return;it.dlock=1;const v=HEADUP.v;it.P0=this.pose(it.P0||it.P,v-.5);it.P=this.pose(it.P,v);}};
{const own=riderUpdate;riderUpdate=function(it){if(DIVELOCK.on(it))DIVELOCK.to(it);return own(it);};}
