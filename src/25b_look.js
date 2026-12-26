// ---------- parts of the pose that change from key to key (RIDER_KEYS[shot].x, names in .xn): seat, ankles, feet, knees, grip ----------
// used by RPOSE_X of the shots whose landmarks ask for it (opt.vary in tools/rider/landmarks/<shot>.json)
function poseExtra(K,f){const r=spline(K.x,f),P=K.P,g=n=>{const i=K.xn.indexOf(n);return i<0?0:r[i];};
 return{seat:[0,P.seat[1]+g('seatY'),P.seat[2]+g('seatZ')],ankL:[P.ankL[0]-g('ankX'),P.ankL[1]+g('ankY')-g('ankDY'),P.ankL[2]+g('ankZ')+g('ankDZ')],ankR:[P.ankR[0]+g('ankX'),P.ankR[1]+g('ankY')+g('ankDY'),P.ankR[2]+g('ankZ')-g('ankDZ')],
  toe:P.toe+g('toe'),kneeOut:P.kneeOut+g('kneeOut'),gripL:[0,P.gripL[1],P.gripL[2]+g('grip')],gripR:[0,P.gripR[1],P.gripR[2]+g('grip')]};}
// radius of the bristles for RBROOM from the solved radius of their end (K.strawR in metres, may change from key to key); .175 m is the radius of the plain bundle
function strawRad(K,f,flare){const i=K.xn?K.xn.indexOf('strawR'):-1;return((K.strawR||.15)+(i<0?0:spline(K.x,f)[i]))/(.175*(1+flare));}
// light on her from a table: frame | light from everywhere (rgb) | direction of the main light in camera space, its colour (rgb, linear) | tints of pack, straw and dress (rgb); solved against the clip's colours of pack, straw and dress
function lookOf(T,f,o){const r=spline(T,f),k=r.slice(6,9),m=max(...k);return{gaze:[0,-.02],amb:r.slice(0,3),key:[r[3],r[4],r[5],m,k.map(v=>v/m)],pack:r.slice(9,12),straw:r.slice(12,15),dress:r.slice(15,18),...o};}
