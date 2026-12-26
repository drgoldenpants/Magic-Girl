// ---------- the cat in the one flight (only the journey; the film of the shots stays as it is) ----------
// It landed on the bristles behind her at the take-off and stays there (RCAT.behind, 28_cat.js): in front of her hands she would hide it from the eye, which flies behind her.
// Its tail, ears and fur keep their natural pace although she flies twice as fast, it braces at the great accelerations, leans with the broom and looks after what passes.
RCAT.behind=true;
// seconds at the natural pace for the cat that is drawn (for the picture before as well)
const catClock=(it,f)=>!(JOURNEY||JX)?f/FPS:typeof TEMPO!=='undefined'&&!TEMPO.own&&it.t!=null?it.t+(f-it.f)/(FPS*TEMPO.rate):catN(it,f)/FPS;   // one clock over all worlds
// the baked movement, evened out over as many more pictures as she flies faster, so that ears and tail never tremble; a blink stays long enough to be seen
const catCalm=(q,f)=>{const r=(JOURNEY||JX)&&typeof TEMPO!=='undefined'?TEMPO.rate:1,w=3.5*(r-1);if(w<.5)return catMove(q,f);const o=catMove(q,f),N=4;
 for(let i=1;i<=N;i++)for(const s of[-1,1]){const m=catMove(q,f+s*w*i/N);for(const k of['lx','lz','sw','eR','eL','tx','tz','pR','pL'])o[k]+=m[k];o.bl=max(o.bl,i<3?m.bl:0);}
 for(const k of['lx','lz','sw','eR','eL','tx','tz','pR','pL'])o[k]/=2*N+1;return o;};
// what the story does with it: [world pictures]. Small movements, so that it never hides her
const catStory=(o,k,f,t)=>{const G=(a,b,c,d)=>sstep(a,b,f)*(1-sstep(c,d,f)),put=(u,v)=>{if(u>0)for(const n in v)o[n]=mix(o[n]??(n==='puff'?1:0),v[n],u);},add=(u,v)=>{if(u>0)for(const n in v)o[n]=(o[n]??0)+v[n]*u;};
 // Where it is seen large there is one clear move in a scene, slow in and slow out, carried by head, ears and tail.
 // the glowing wood: it turns its whole head aside and up to the lights, ears pricked, pupils wide, tail rising
 if(k==='L'){const u=G(2838,2884,2960,3012);put(u,{hy:-1.15,hp:.36,ex:-.4,ey:.2,eR:-.14,eL:-.14,pup:.22,bl:0,cr:.1,tx:-.9,tz:.7});add(u,{hy:.12*sin(t*1.2)});}
 // the flower meadow: it snaps once at a petal going by
 if(k==='C'){const c=280,u=G(c-22,c-6,c+6,c+26),snap=Math.exp(-(((f-c)/3.2)**2));put(u,{hy:.8,hp:.34,eR:-.12,eL:-.12,pup:.12,tz:.6});add(snap,{hp:-.4,lz:-.14,sq:.08});add(u,{ex:.4,ey:.3});}
 // rain: two good shakes to get the drops off
 if(k==='J')for(const c of[2462]){const u=G(c-12,c-6,c+6,c+12),w=sin((f-c)*1.25);add(u,{hy:.55*w,lx:.09*sin((f-c)*1.25+1.3)});put(u,{eR:.35+.45*w,eL:.35-.45*w,bl:1,puff:1.55});}
 // the storm over the evening sea, and up through it: flat against the brush, ears back
 if(k==='M'){put(G(3128,3160,3227,3244),{cr:.95,hy:-.7,eR:1.15,eL:1.15,hp:-.12,puff:1.4,tx:0,tz:-1});}   // flat on the brush, tail down, one eye on the storm
 if(k==='A'){const u=1-sstep(62,92,f);put(u,{cr:.8,eR:.85,eL:.85,puff:1.3});}
 // the evening sun above the clouds: a long stretch, chin up, eyes shut
 if(k==='H'){const a=G(2062,2082,2104,2120),b=G(2102,2118,2140,2162);put(a,{cr:.7,sq:.16,lz:-.24,hp:.05,eR:.2,eL:.2});put(b,{cr:0,sq:.15,lz:.06,hp:.7,hy:0,bl:1,eR:.55,eL:.55,ex:0,ey:0,tx:.2,tz:1.1});}
 // the balloons: it rears its head after them, tail up (the city adds its paw)
 if(k==='E'&&f<4812){const w=CSHORT.late(f),u=sstep(4310,4342,w)*(1-sstep(4384,4416,w));/* 39dz_short_city.js */add(u,{hy:.45,hp:.32,lz:.04});put(u,{eR:-.14,eL:-.14,pup:.1,tz:1});}
 // low over the bay: ears back in the spray, whiskers down towards it
 if(k==='D'){const u=G(6686,6700,6776,6798);put(u,{lx:-.05,lz:0,sq:.05,cr:.25,eR:.75,eL:.75,puff:1.15});add(u,{hp:-.16});add(G(6738,6750,6766,6778),{hy:.45,hp:-.14,lx:.07,ex:.3,ey:-.35});}
 // the last flight over city and bay: it sits calm, leans against her and watches the fireworks and the moon
 if(k==='E'&&f>=4812){const u=sstep(4812,4840,f);const turn=sstep(4860,4896,f)-sstep(4916,4950,f);put(u,{cr:.2,sq:.04,lx:0,lz:.18,hp:.62,hy:.85*turn,ex:.3*turn,ey:.45,eR:-.14,eL:-.14,bl:max(0,sin(t*1.25))**60,pup:.14,tx:.2*sin(t*.8),tz:.9});}
 // the race: it keeps an eye on the car beside them
 if(k==='F'){const u=G(836,856,985,1010);put(u,{hp:-.05,eR:.15,eL:.15});add(u,{hy:.8+.15*sin(t*2.1),ex:.35});
  // at the end it leans back against her and looks up at the sky
  const e=sstep(1018,1045,f);put(e,{lz:.20,lx:0,cr:.15,hy:-.15,hp:.62,ey:.55,ex:0,eR:0,eL:0,bl:0,pup:.1});}};
