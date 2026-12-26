// ---------- one order of the storm's layers on both sides of the change J>M (journey only) ----------
// The front of 68d_storm_front.js greys what lies under it. Behind the change it is drawn first and the water of the link over it; before the change it came after that water, greyed it to the last picture and
// hid the light on the horizon, both then broke through within the crossfade. Now it is drawn first on both sides: the violet water and the light come by their own places, far off first, long before the change.
{const under=FRONT.under,after=FRONT.after,over=FRONT.over,ahead=J=>J&&J.seen&&LEGS[J.leg].k==='J'?J.seen.find(v=>v.L.storm&&v.L.type==='rain'):null;
 FRONT.under=function(x,L,J,q){return ahead(J)?[]:under.call(this,x,L,J,q);};
 FRONT.after=function(J,L){const s=ahead(J);if(!s||s.L!==L)return after.call(this,J,L);const v=J.seen.find(v=>v.L.front);return v?under.call(this,v.x,v.L,J,VEILS.rain.see(v.x,v.L)):[];};
 FRONT.over=function(x,L,q,J){return ahead(J)&&!L.front?[]:over.call(this,x,L,q,J);};}   // the lightning stays with the front itself
