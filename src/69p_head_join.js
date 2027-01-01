// ---------- the one flight: her head where the meadow goes over into the bridge (film picture 502) ----------
// For one picture the two lands lie over each other. Bend, place and arms were the same in both, but her head looked nine degrees more to the left in the first one: for that picture she had two heads and two bows.
// Over the pictures before it her head now turns softly to where the second land has it.
const HEADJOIN={off:0,A:452,B:500,YAW:.1618,k(v){return v<=this.A||v>506?0:glide5(this.A,this.B,v);},
 to(it){if(it.hjo)return;it.hjo=1;const v=HEADUP.v,a=this.YAW*this.k(v),b=this.YAW*this.k(v-.5);if(a<=0)return;it.P0={...(it.P0||it.P)};it.P={...it.P};it.P0.hyaw=(it.P0.hyaw||0)+b;it.P.hyaw=(it.P.hyaw||0)+a;}};
{const own=riderUpdate;riderUpdate=function(it){if(!HEADJOIN.off&&HEADUP.on(it)&&it.takeoff)HEADJOIN.to(it);return own(it);};}
