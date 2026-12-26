// ---------- the air over the city, on the race and over the bay in the one flight: what rushes past close to the eye crosses the picture within one or two pictures and is then only a flash,
// in yellow, blue and rose, somewhere in the dark. Here such a streak fades out the faster it goes; what is seen long enough to be followed stays. Nothing is thinner than the picture can show without breaking it into dots ----------
{const build0=AirLayer.prototype.build;AirLayer.prototype.build=function(f,cam,it){const S=build0.call(this,f,cam,it),k=JOURNEY?shotAt(f)[0]:'';if(k!=='E'&&k!=='F')return S;
 return S.map(P=>P.filter(e=>{const w=1.5,l=Math.hypot(e[4]-e[0],e[5]-e[1])/H,v=e[11]?1-sstep(.022,.065,l):1;
  for(const i of[2,6]){e[i+1]*=v;if(e[i]<w){e[i+1]*=e[i]/w;e[i]=w;}}return e[3]>.002||e[7]>.002;}));};}
