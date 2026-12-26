// ---------- the swirling singularity (journey, end of leg E2): the dust of all the fireworks is drawn into it, she flies in, on the other side she is high over the farm. Its clock and its sizes; dust: 68e_spell_dust.js, bent light, her bending and the way through: 68e_spell_hole.js ----------
// All times are pictures of the city's clock (SPELLT in 39g_city_up.js; the picture of the film is 704 more).
const HOLE=(()=>{const T=SPELLT,Z=SPELLP,tilt=rad(50),roll=rad(-17),
 u=V.add(V.mul(Z.X,cos(roll)),V.mul(Z.Y,sin(roll))),y=V.add(V.mul(Z.X,-sin(roll)),V.mul(Z.Y,cos(roll))),v=V.add(V.mul(y,cos(tilt)),V.mul(Z.N,sin(tilt))),n=V.cross(u,v);   // the plane of the bright disc: seen from her side it lies aslant
 return{C:Z.C,OUT:11,U:u,V:v,N:n,
 // what it draws along besides the dust. drawn: clouds [direction to it, how much]; dent: the sea under it [x, z, how much, picture]; slide: a ball of smoke (middle c, radius r) on the spiral of the dust: [middle, radius, share gone]
 drawn(f,e){const k=JOURNEY&&f>T.go&&f<5130?glide5(T.go+4,T.full+24,f):0;return[...V.norm(V.sub(Z.C,e)),k];},
 dent:f=>[Z.C[0],Z.C[2],JOURNEY&&f>T.go&&f<5130?glide5(T.go+8,T.go+62,f):0,f],
 slide(c,r,f,seed){const u=JOURNEY&&f>T.go?glide5(T.go+6+12*seed,T.full+8+14*seed,f):0;if(u<=0)return[c,r,0];const d=V.sub(c,Z.C),x=V.dot(d,Z.X),y=V.dot(d,Z.Y),z=V.dot(d,Z.N),l=Math.hypot(x,y),q=max(1-u,.03),a=Math.atan2(y,x)+1.1*Math.log(1/q),m=l*q;return[V.add(Z.C,V.add(V.add(V.mul(Z.X,m*Math.cos(a)),V.mul(Z.Y,m*Math.sin(a))),V.mul(Z.N,z*q))),r*(1-.80*u),u];},
 // the tip of the broom is caught (PULL), the last straw is gone (GULP: the drop of the song), the farm begins as a point in the middle (GATE), the eye is wholly in the dark and the leg changes (CUT), the farm fills the picture (OPEN)
 PULL:5082,GULP:5119,GATE:5112.5,CUT:5126,OPEN:5132,
 // how big it is, how bright its disc
 rs:f=>5.6*glide5(T.go+14,T.go+80,f),glow:f=>glide5(T.go+20,T.go+82,f),
 // the eye leans over (degrees) with the turning of the dust, first a little against it, more and more as it is drawn in
 roll:f=>-7*glide5(5030,5066,f)+34*glide5(5062,5128,f),
 // metres the eye still has to it
 far:f=>-Z.s(f),
 near:f=>-Z.s(f),
 // half width of the picture of the farm in the dark (tangent); WIDE: the whole picture and more
 WIDE:2.4,/* from a point */wide:f=>2.4*Math.pow(clamp((f-5112)/8,.001,1),.8)*exp(-3.74*Math.pow(clamp((5130-f)/17.5),1.25)),
 // how much smaller than on the whole picture the farm is shown in it, so that all of it lies inside
 part:f=>Math.pow(1+Math.pow(.92/HOLE.wide(f),4),.25)};})();
