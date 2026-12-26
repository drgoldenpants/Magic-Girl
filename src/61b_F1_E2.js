// she climbs away from the track after the finish; lamps, stands and city stay in the lower part of the picture and sink. While she climbs the far city of the track is already the real one, drawn from her place (GRID.far in 39d_city_grid.js),
// so at the change nothing is left to change; then she climbs on over the bay (39g_city_up.js).
// from the city onto the track there is nothing to hide: both worlds draw the same straight, stand, pits, city, hills and evening (39d_city_grid.js), and the eye flies on without a step
LINKDEF['E>F1']={...LINKDEF['E>F'],hold:1,cross:.1};
LINKDEF['F1>E2']={type:'climb',inn:64,out:60,hold:1,cross:.1,pose:30,near:[34,22],shut:.14,camA:x=>[15*glide5(-66,-30,x)-6*glide5(-34,6,x),0,0],gas:x=>1+.75*glide5(-66,-20,x)};
