// ---------- the one flight: another cloth for two stretches, together with her lower shins (69h) ----------
// Where the eye is level behind her one could look into the skirt: there the cloth that was worked out for the lower shins takes over (assets/dress_wind_meadow, dress_wind_storm: windsim.mjs, windcalm.mjs, windpack.py),
// and one weight blends cloth and pose together. ROWS: first and last picture of a stretch (film), its file. In the first and the last three pictures the weight is nothing: there everything is as without this file.
const DRESSTWO={on:true,SOFT:25,ROWS:[[1140,1310,'dress_wind_meadow.bin'],[2484,2760,'dress_wind_storm.bin']],
 at(v){if(!this.on||v==null)return 0;for(const[a,b]of this.ROWS)if(v>a+2&&v<b-3)return glide5(a+2,a+2+this.SOFT,v)*(1-glide5(b-3-this.SOFT,b-3,v))/* one picture sooner at the end: the blur looks half a picture back */;return 0;}};
{const far=DRESSWIND.far,own=DRESSTWO.ROWS.map(([,,file])=>Object.assign(Object.create(DRESSWIND),{file,S:undefined,d:null,far}));
 DRESSWIND.far=function(D,v,o){const r=far.call(this,D,v,o),w=DRESSTWO.at(v);if(w<=0)return r;const W=own[DRESSTWO.ROWS.findIndex(([a,b])=>v>a&&v<b)];if(!W.sim())return r;const p=this.two&&this.two.length===o.length?this.two:this.two=new Float32Array(o.length);W.far(D,v,p);for(let i=0;i<o.length;i++)o[i]+=w*(p[i]-o[i]);return r;};}
