// ---------- her light on the coast (journey, world D): the real sun of the coast, thrown back by the sea and the white ship; the shade of the arch ----------
// Hook in 34_cliff.js, before her shadow is drawn: if(jn)COASTL.her(it,L,f). Keyed to the scene pictures 6766-7204.
const COASTL={
 // looked up from her place towards the sun, picture by picture: only the arch stands in between, 6634-6651 (the ship does not: the sun is higher than its decks). If the arch or her way is moved, this has to follow.
 shade:f=>sstep(6632,6640,f)*sstep(6652,6645,f),
 her(it,L,f){const w=COASTP.open(f)*sstep(7200,7170,f);if(w<=0)return;const k=it.look||{},c=it.cw,to=a=>a?V.norm(c?M.dir(c,a):a.slice(0,3)):null,old=(a,d,c0)=>a?[to(a),(a[4]||c0).map(v=>v*a[3])]:d,K=old(k.key,[L.uSun,L.uSunC],[1,.86,.72]),R=old(k.rim,[L.uL2,k.key?[0,0,0]:L.uL2C],[1,1,1]);
  const h=rad(COASTP.way(f).h),y=COASTP.way(f).y,sh=this.shade(f),side_=V.norm([Math.cos(h),-.12,Math.sin(h)]),low=sstep(48,3,y);   // side_: to the right across her way, where the sunlit wall of the great liner passes
  const ship=sstep(6908,6932,f)*sstep(7034,7010,f),sun=V.mul([8.6,7.7,6.1],1-.93*sh),side=V.mul([1.85,1.72,1.50],ship);
  L.uSun=V.norm(V.mix(K[0],SUN_D,w));L.uSunC=V.mix(K[1],sun,w);L.uL2=V.norm(V.mix(R[0],side_,w));L.uL2C=V.mix(R[1],side,w);
  L.uGnd=V.mix(L.uGnd,V.mul(V.mix([.10,.34,.42],[.10,.80,.84],low),1-.35*sh),w);L.uSky=V.mul(L.uSky,(1-.22*w)*(1-.45*sh*w));L.uHor=V.mul(L.uHor,(1-.30*w)*(1-.35*sh*w));
  it.look={...k,key:null,rim:null};}};
