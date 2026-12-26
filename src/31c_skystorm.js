// ---------- Shot N: thunder on one side, sunlit towers on the other, then the world rolls over ----------
// Same parts as shot H (31b_skyroll.js) with its own tables of cloud. "Right" is always the sun's end of the horizon.
// Lightning (31a_lightning.js): the shot opens on a strike close to her, more follow in the storm at her back until she has turned away. `towards the sea` is down here, so they come from below 0
const BOLTN=[{at:3227,drawn:14,seed:4,p:[[-232,-462],[-278,-332],[-224,-212],[-262,-96],[-240,-10]],w:1.7,I:1,veil:.13,re:[[0,1],[3.2,.7],[6.4,.85],[10.2,.4]],cell:[[-235,-440,250,1,1.25],[-420,-400,170,.85,1.3],[-60,-470,150,.7,1.2]]},
 {at:3242,drawn:14,seed:9,p:[[-478,-408],[-436,-292],[-506,-172],[-468,-20]],w:1.25,I:.85,veil:.15,re:[[0,1],[2.6,.8],[7.1,.45]],cell:[[-470,-395,200,1,1.3],[-300,-420,130,.7,1.2]]},
 {at:3258,drawn:14,seed:31,p:[[-326,-560],[-374,-412],[-316,-288],[-362,-150],[-340,-16]],w:1.45,I:.95,veil:.14,cell:[[-330,-530,220,1,1.25],[-500,-470,150,.8,1.3]]},
 {at:3275,haze:1,drawn:14,seed:13,p:[[-556,-352],[-606,-232],[-546,-122],[-585,4]],w:1.05,I:.8,veil:.15,re:[[0,1],[3.4,.7],[7.8,.4]],cell:[[-560,-345,170,1,1.3]]},
 {at:3291,haze:1,drawn:14,seed:22,p:[[-322,-530],[-372,-372],[-318,-206],[-362,6]],w:.95,I:.7,veil:.16,re:[[0,1],[4.2,.6]],cell:[[-330,-510,180,1,1.3]]}];
const NROLL=[3294,3346];
SCENES.N={...SCENES.H,F0:3227,F1:3373,ready:false,data:'storm_N.bin',tint:[1.083,1.068,1.013],
 track:'N',calm:null,speedJ:[[[3217,.34],[3383,.34]],[[3217,.16],[3383,.16]]],   // in the flight the low clouds pass at under half the way: no flicker
 // the journey: she completes her roll, so that the film ends with the sea below her
 turnJ:f=>-180*glide5(NROLL[0],NROLL[1],f),
 // the end of the journey: the sun breaks through between the far clouds, and white birds come up beside her
 endJ:f=>glide5(3300,3342,f),   // 0 .. 1: the last pictures, when she comes to rest over the sea: calmer streaks, light on the water (29b_storm_layers.js)
 sunJ:[37,-6.5],powJ:f=>{const k=sstep(3286,3334,f);return[mix(.12,1,k),mix(.10,.42,k),.8,.25*humpJ(3240,3250,3252,3268,f)];},placeJ:[-30,-6,-38,8],
 birdsJ(it,cam,L){const n=T1.n;if(!(n>3676))return;const{Mk,gull,paint}=T1.tools,m=it.m,o=M.pt(m,[0,.40,0]),X=[0,1,2].map(i=>V.norm(M.dir(m,[+(i===0),+(i===1),+(i===2)]))),B=M.basis(...X,o),mk=new Mk();
  // [right, up, back] beside her, picture in which it has come, how fast it beats its wings, seed
  for(const[x,y,z,a,w,s]of[[-1.75,.42,-1.3,3738,11,.3],[-2.55,.86,-.7,3748,12,2.1],[1.95,.62,-1.7,3743,11.5,4.0],[2.95,1.10,-1.1,3756,12.5,1.2],[-3.6,1.25,-2.6,3760,12,5.2],[3.9,.35,-3.4,3764,13,3.3],[.85,1.75,-4.4,3752,12,.9]]){
   const e=1-Math.pow(clamp((a-n)/62),2)*1.,k=clamp((n-(a-62))/62);if(k<=0)continue;const q=1-(1-k)*(1-k)*(1-k),sd=x<0?-1:1,p=[x+sd*3.4*(1-q),y-1.5*(1-q)+.035*sin(n*.09+s),z+3.6*(1-q)+.05*sin(n*.06+s*2)];
   const beat=mix(1,.28+.55*sstep(.2,.8,.5+.5*sin(n*.035+s*3)),sstep(.7,1,k)),ph=n*TAU/w+s,fl=.14+beat*.55*sin(ph),bd=-.16+beat*.40*sin(ph-1.1),R=M.mul(M.ry(-sd*.10*(1-q)),M.mul(M.rx(.10+.10*(1-q)),M.rz(-sd*(.30*(1-q)-.05*sin(n*.05+s)))));
   gull(mk,M.mul(B,M.mul(M.tr(...p),R)),{flap:fl,bend:bd,fold:.10+.30*beat*max(0,cos(ph)),sweep:.30,tail:.35,hyaw:-sd*.35*sstep(.6,1,k),hpitch:-.10});}
  paint(mk,cam,L);},
 // one steady flight
 speed:[[[3217,.80],[3383,.80]],[[3217,.32],[3383,.32]]],
 shutter:[[3227,.2],[3250,.2],[3262,.35],[3272,.9],[3315,.9],[3335,.5],[3373,.5]],
 puffs:{...SCENES.H.puffs,size:[4,5],long:[2,1.8],mid:[.42,.7],small:[.08,.35],map:[1.2,1.15],own:.8,edge:[.55,1.2],deep:[4.6,4.2],light:[1.2,1.2],band:[46,26,.35,9]},
 streak:f=>.30*(1-sstep(3234,3244,f))+.14*sstep(3262,3272,f)*(1-sstep(3286,3292,f))+.05+.12*sstep(3345,3360,f),
 // two towers at the left, the golden edge over a dark cloud that passes out at the upper left, the bank on the sea side that comes towards her
 fronts:[{at:3235,way:1,depth:24,p:[[425,-9],[489,9],[543,45],[572,100],[575,136],[554,181],[548,244]],s:1,side:1,size:360,bulge:.055,relief:1.1,rim:[22,.30],body:[150,.20],dark:[130,.24],gold:.35},
  {at:3235,way:1,depth:24,p:[[550,210],[556,172],[584,149],[615,147],[638,167],[647,195]],s:1,side:1,size:170,bulge:.075,relief:.8,rim:[10,.32],body:[40,.16],dark:[25,.08],gold:.1},
  {at:3240,way:0,depth:38,p:[[-90,150],[40,120],[150,160],[250,195],[350,235],[440,290],[500,340]],
   s:1,side:-1,size:240,bulge:.08,relief:.8,rim:[20,.30],body:[60,.05],dark:[130,.24],gold:.9},
  {at:3245,way:0,depth:27,p:[[385,346],[452,321],[516,312],[597,317],[656,342]],
   s:1,side:1,size:200,flat:1.3,bulge:.07,relief:.8,rim:[14,.28],body:[45,.13],dark:[30,.10],gold:.6}],
 // way over the coast: to the side, along the flight, height; one steady course that keeps the island where the clip shows it
 gnd:[[3217,-.04,-.734,1.08],[3383,-.04,-.214,1.08]],
 cut:0,warmth(){return[0,0,0];},
 ground(f){return{o:spline(this.gnd,f),Q:this.axes(f)};},
 bolts:BOLTN,
 bolt(f,toS){return typeof QOV!=='undefined'&&QOV?null:SCENES.H.bolt.call(this,f,toS);},
 // the storm cell on the right is darker than the rest of the sky until she has turned away
 shades(f,toS){const sh=JOURNEY||JX||typeof QOV!=='undefined'&&QOV?0:sstep(3290,3240,f);if(!(sh>0))return[];const[a,b,g]=this.cam(3235),c=cos(rad(g)),s=sin(rad(g)),x=1050-a,y=b-250;return[[...toS(x*c+y*s,-x*s+y*c),330,-.42*sh]];},
 light(f,cam){const k=sstep(3280,3335,f),i=d=>V.norm(M.dir(cam.w,d)),m=(a,b)=>V.mix(a,b,k);return{uPano:this.pano.tex,uPanoR:this.pano.range,uSun:i(m([-.52,.66,.50],V.mix([.62,.62,.42],[-.68,.46,.42],JOURNEY||JX?glide5(NROLL[0],NROLL[1],f):0))),uSunC:m([4.8,4.0,3.2],[5.0,4.1,3.3]),uSky:[.34,.36,.74],uHor:[.34,.30,.46],uGnd:[.09,.09,.21],uL2:i([.80,.35,-.30]),uL2C:V.mix([.95,.80,1.65],[.34,.36,.62],sstep(3240,3270,f)),uL3:i([.1,-.9,.2]),uL3C:[.16,.16,.36],uEnvI:.35};},
 girl(f,cam,pc,t){return riderItem(f,cam,pc,t);}};   // in the journey she keeps her distance here: riderPose in 27b_touch_first.js
