// ---------- the one flight: the skin of her legs under the skirt never shows through it ----------
// In places the shin just below the knee stood up to three centimetres out of the cloth: a small light spot in the blue. Down to there her legs are painted blue already (uUnd, 26_rider_gpu.js), and they lie uHide deeper for the
// eye (VS_RMESH). From the hips to where the skirt still covers the shin (FULL to NONE, metres on the mesh of her body) they lie MORE metres deeper still. Only for the eye: her pose, her shadow and the cloth stay, nothing is cut away,
// and what comes out below the hem is as it was. The short film has another program for her body. Checked by tools/look/legspots.cjs
const LEGDEEP={more:.070,full:-.425,none:-.465,
 at(y){return this.more*sstep(this.none,this.full,y)*sstep(.10,.05,y);},
 vs(s){const a='uHide*h+uShoe*',f=x=>x.toFixed(4),o=s.replace(a,`uHide*h+(aM.w>.7&&abs(aR.x)<.26?${f(this.more)}*smoothstep(${f(this.none)},${f(this.full)},aR.y)*(1.-smoothstep(.05,.10,aR.y)):0.)+uShoe*`);if(o===s)console.log('girl: VS_RMESH has changed, LEGDEEP does not fit');return o;}};
