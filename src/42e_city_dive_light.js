// ---------- her light in the dive onto the city (journey, world E, scene pictures 3840-4130): the lit streets from below, the more the closer they are; the rose sky as a rim ----------
// Hook in 39e_city_life.js, at the end of light(f). Behind 4130 the light is the city's own again.
const CITYL={
 her(L,r){const f=r-280,w=sstep(3846,3890,f)*sstep(4388,4335,r);/* r: place in the row without gaps, 39dz_short_city.js */if(w<=0)return L;const near=glide5(3880,4060,f),v=CITY.rider.wView(4350).w,rose=V.norm(M.dir(v,[.55,.12,-.83])),add=(k,c,s)=>{L[k]=V.add(L[k],V.mul(c,s*w));};
  // from below: at first the whole city as a warm glow, then the street itself
  add('uGnd',[1.0,.58,.26],mix(.55,1.25,near));add('uHor',[.42,.17,.26],mix(.9,.6,near));add('uL3C',[1.0,.60,.28],mix(.7,1.5,near));
  L.uSun=V.norm(V.mix(L.uSun,rose,w*.85));L.uSunC=V.mix(L.uSunC,[4.6,1.75,2.1],w*.85);return L;}};
