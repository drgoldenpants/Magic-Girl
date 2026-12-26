// from the blue afternoon sea into the rain: a storm front stands on the horizon and comes slowly up before her (front: 68d_storm_front.js), its rain sets in drop by drop, she flies low into the curtain and comes out over the violet rainy sea
LINKDEF['D>J']={type:'rain',front:1,vault:900,inn:999,out:150,stays:1/* its rocks stand until she has left them behind */,hold:12,pose:30,near:[40,20],cross:9,sea:3.3,seed:3,bank:[-62,60,30,.0042],deck:[-330,900,120,0],least:.97,on:x=>sstep(-374,-330,x)*(1-sstep(46,92,x)),wet:x=>max(LINKDEF['D>J'].build(x),.8*sstep(-30,0,x))*(1-sstep(50,92,x)),thin:x=>.0012*sstep(-40,0,x)*sstep(96,60,x),/* the rain sets in when the shelf of the front comes over her: first single drops, then more and more, until she is in the thick of it */build:x=>Math.pow(sstep(-104,4,x),1.5)*sstep(47,20,x),
drops:x=>max(LINKDEF['D>J'].build(x),.45*sstep(-30,0,x)*sstep(96,70,x)),
water:[-100,104,34],deepc:[[.040,.118,.160],[.050,.090,.130]],tealc:[[.080,.240,.285],[.11,.20,.26]],gulls:16,
rocks:[],buoys:[],kelp:[],   // under the storm nothing but water: 68g_storm_sea.js
lo:[[.60,.68,.75],[.51,.56,.62]],hi:[[.30,.37,.47],[.25,.29,.36]]};
