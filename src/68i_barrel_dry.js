// ---------- the great breaker (68gb_barrel.js): what it does to rain and light ----------
// under the roof no rain falls on her, and the light is the green one of the water
{const own=RAINX.paint;RAINX.paint=function(rt,o){return own.call(this,rt,{...o,a:o.a*(1-BARREL.in(this.n(o.X)))});};
 const t=VEILS.rain.tint;VEILS.rain.tint=function(x,L){const c=t.call(this,x,L),w=(L.front||L.storm)?BARREL.in(x+JT().cut[L.j]):0;return w>0?c.map((v,i)=>v*mix(1,[.80,1.10,1.08][i],w)):c;};}
