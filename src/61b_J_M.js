// the rain ends with one last gust full of spray; behind it lies the evening sea with the light on the horizon
LINKDEF['J>M']={type:'rain',storm:1/* the sky belongs to the storm that came up before (68d_storm_front.js) */,inn:113,out:112,hold:12,pose:30,near:[40,20],cross:9,sea:3.3,seed:11,bank:[-60,60,34,.0045],deck:[-900,130,110,0],least:.95,on:x=>sstep(-112,-72,x)*(1-sstep(40,110,x)),wet:x=>max(VEILS.rain.deep(x,LINKDEF['J>M']),.8*sstep(-110,-62,x)*sstep(56,14,x)),glowX:.22,line:x=>.72*sstep(-38,-2,x)*sstep(70,26,x),thin:x=>.0012*sstep(-100,-60,x)*sstep(30,0,x),drops:x=>max(VEILS.rain.deep(x,LINKDEF['J>M']),.45*sstep(-100,-74,x)*sstep(34,4,x)),
water:[-84,84,34],light:x=>.85*sstep(-60,20,x),deepc:[[.050,.085,.125],[.055,.075,.145]],tealc:[[.11,.19,.25],[.13,.19,.31]],gulls:12,
rocks:[],buoys:[],kelp:[],   // under the storm nothing but water: 68g_storm_sea.js
lo:[[.50,.55,.61],[.66,.60,.65]],hi:[[.24,.28,.35],[.30,.28,.39]],glowC:[1,.78,.58],glow:x=>.55*sstep(-22,24,x)};
