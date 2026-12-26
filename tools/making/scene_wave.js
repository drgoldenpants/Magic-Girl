// The great wave: a flat net on dark water, one wave after the other is added until it swings, the wall rises and curls over as cuts through the water, clay runs over it, then it is water with foam and spray.
MK.def.wave={v:k=>k<45?2350+k*.4889/* one even speed from the first line on */:2372+(k-45)*.40,d0:2.2,d1:260,span:.35,cell:9,mode:2,clay:[.16,.20,.26],y0:-3.3,loose:1,glow:[.85,1.6,.4,.16],spray:1,fly:.05,sink:2,order:[[/^(rk|ship|fleet|board|stormboat)/,.15]],horizon:2,at:'end',slice:/^(stormsea|barrel|osea|duskSea[JM])$/,grid:.09,
 line:k=>mix(-.12,1.6,clamp((k+20)/38,0,1)**1.2),sim:k=>mix(-.1,1.3,clamp((k+8)/50,0,1)),rise:.010,in:[45,73]};
// the sailing boat behind the wave is no longer in the film
STORMBOAT.NEAR=STORMBOAT.NEAR.filter(b=>b[0]!=='sail');
