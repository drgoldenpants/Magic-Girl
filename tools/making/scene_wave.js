// The great wave: a flat net on dark water, one wave after the other is added until it swings, the wall rises and curls over as cuts through the water, clay runs over it, then it is water with foam and spray.
MK.def.wave={v:k=>k<45?2345+Math.max(k,-8)*.6:2372+(k-45)*.40,d0:2.2,d1:260,span:.35,cell:9,mode:2,clay:[.30,.35,.41],y0:-3.3,loose:1,spray:1,horizon:2,at:'end',slice:/^(stormsea|barrel|osea|duskSea[JM])$/,grid:.09,
 line:k=>mix(-.12,1.6,clamp((k+20)/26,0,1)),sim:k=>mix(-.1,1.3,clamp((k+8)/50,0,1)),rise:.010,in:[45,73]};
