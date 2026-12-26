// ---------- last colour step of each shot: [black, scale, gamma] per channel, fitted to the clips by tools/fit_tone.py (screen colours, after the grade of the scene) ----------
const TONE={A:[[0.004,0.031,0.041],[0.989,1.006,1.046],[0.988,0.915,0.975]],
 B:[[0.027,0.018,0.015],[0.972,0.977,0.992],[0.922,0.937,0.944]],
 C:[[0.078,-0.002,0.020],[1.072,0.957,1.005],[0.979,0.979,0.978]],
 D:[[0.030,0.003,0.007],[0.996,0.979,0.983],[0.877,0.957,0.941]],
 F:[[0.012,0.014,0.003],[1.035,1.001,1.009],[1.004,0.974,1.035]],
 G:[[0.009,0.030,0.029],[0.999,1.012,1.038],[0.955,0.897,0.953]],
 H:[[0.007,-0.016,-0.028],[0.998,0.963,0.954],[1.059,1.061,1.012]],
 I:[[0.012,-0.011,-0.025],[1.006,0.991,0.983],[0.967,1.016,1.065]],
 J:[[0.028,0.042,0.022],[1.005,0.994,1.019],[0.900,0.835,0.936]],
 K:[[0.012,-0.022,0.018],[0.999,0.970,1.028],[0.994,0.996,0.949]],
 L:[[0.040,0.017,0.031],[0.911,0.932,1.030],[0.836,0.897,0.878]],
 M:[[-0.010,0.018,0.003],[0.978,0.986,0.993],[1.035,0.920,0.980]],
 N:[[0.024,0.014,0.030],[1.022,1.016,1.036],[0.907,0.970,0.994]]};
const TONE1=[[0,0,0],[1,1,1],[1,1,1]];
// the first pictures of K still show the sea of J
// journey: the flower valley lies in the same clear air as the hills beside it; the farm and the way to the train have the train scene's own colours
// journey: the storm is one, so its middle world has the colours between those of the seas before and after it
const TONEJJ=[[.010,.010,.005],[.987,.982,.988],[.956,.940,.960]];
const TONEJC=[[.012,-.004,.010],[1.02,1,1.01],[.98,.99,.96]];
const toneAt=(f,k)=>k==='T'||k==='V'?TONE.I:k==='C'&&(JX||JOURNEY)?TONEJC:k==='J'&&(JX||JOURNEY)?TONEJJ:TONE[k==='K'&&f<2513.75&&!LAY.now/* the one flight has no cut there: 1194/1195 */&&SCENES.K!==COUNTRYSCENE?'J':k]||TONE1;
