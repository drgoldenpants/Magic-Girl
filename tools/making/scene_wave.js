// The great wave: a flat net on dark water, one wave after the other is added until it swings, the wall rises and curls over as cuts through the water, clay runs over it, then it is water with foam and spray.
MK.def.wave={v:k=>k<55?2338+Math.max(k,-8)*.62:2372.1+(k-55)*.46,d0:2.2,d1:260,span:.35,cell:9,mode:2,clay:[.30,.35,.41],y0:-3.3,loose:1,at:'end',slice:/^(stormsea|barrel|osea|duskSea[JM])$/,grid:.09,
 line:k=>mix(-.12,1.6,clamp((k+26)/34,0,1)),sim:k=>mix(-.1,1.3,clamp((k-2)/50,0,1)),rise:.010,in:[56,98]};
