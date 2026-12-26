// ---------- link "climb": no veil. The race ends in a climb over the straight, and the city she climbs over is the real one on both sides (GRID.far in 39d_city_grid.js); only her fireworks shine on her
VEILS.climb={draw:()=>null,tint(x,L){const g=CUP.flash(LEGS[L.j+1].a+x-L.hold/2),k=.95*sstep(-44,-26,x)*sstep(38,22,x);return[0,1,2].map(i=>1+k*g[i]);}};
