// ---------- the one flight: her thighs under the skirt ----------
// She sits astride with her thighs side by side; as they were made for the short film they stood wider than her shoulders and held the skirt apart. Under the cloth of the one flight they are thinner and a little closer together at
// the hips, so that the skirt falls straight from the belt. Only the bones that move the skin: pose, knees, shins and shoes stay where they are. Nobody sees them, the skirt reaches to the middle of her calves. The short film is not touched.
// The same measures as THIN in tools/rider/windsim.mjs, where they hold the cloth
const SLIMHIP={thick:.60,near:.018,hips:.68,A:null,
 set(){const J=RIGDATA;return this.A=['L','R'].map(s=>{const h=J['hip'+s],k=J['kn'+s],e=V.sub(k,h),L=V.len(e),d=V.mul(e,1/L),t=this.thick,n=-Math.sign(h[0])*this.near,m=new Array(16).fill(0);
  // along the thigh nothing changes, across it everything comes nearer to its middle; the middle itself moves inwards at the hip and not at the knee
  for(let c=0;c<3;c++)for(let r=0;r<3;r++)m[4*c+r]=(r===c?t:0)+(1-t)*d[r]*d[c]-(r===0?n*d[c]/L:0);const p=[0,1,2].map(r=>m[r]*h[0]+m[4+r]*h[1]+m[8+r]*h[2]);m[12]=h[0]+n-p[0];m[13]=h[1]-p[1];m[14]=h[2]-p[2];m[15]=1;return m;});},
 skin(O,it){if(!girlFlies()||!DRESSWIND.on)return O;const A=this.A||this.set(),o=O.slice(),h=this.hips;o[0]=M.mul(O[0],[h,0,0,0,0,1,0,0,0,0,.80,0,0,0,0,1]);/* the shorts, all that hangs on this bone */o[12]=M.mul(O[12],A[0]);o[13]=M.mul(O[13],A[1]);const s=BROOMBACK.at(it);if(s)o[18]=M.mul(O[18],[1,0,0,0,0,1,0,0,0,0,1,0,0,0,s,1]);return o;}};
