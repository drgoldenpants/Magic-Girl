// ---------- the city draws in less time: what stands in front comes first, so that the ground under and behind the houses is never worked out (journey only; the picture stays the same) ----------
{const E=SCENES.E,world=E.world,late=['ground','slopes'],by=new Map(),
 // the ground and what lies on the slopes right behind the houses
 order=o=>{const k=o.join();let q=by.get(k);if(!q){const i=o.indexOf('houses');q=o;if(i>0){q=o.filter(n=>!late.includes(n));q.splice(q.indexOf('houses')+1,0,...late.filter(n=>o.includes(n)));}by.set(k,q);}return q;};
 E.world=function(f,cam,pc,pass,ref){if(!JOURNEY)return world.call(this,f,cam,pc,pass,ref);const o=CITY.order;CITY.order=order(o);try{return world.call(this,f,cam,pc,pass,ref);}finally{CITY.order=o;}};
 // its pieces from near to far
 const G=CITY.part.ground,draw=G.draw;G.draw=function(X){if(JOURNEY){const p=X.cam.pos,d=t=>Math.hypot(t.c[0]-p[0],t.c[1]-p[1],t.c[2]-p[2])-t.r;this.a.sort((a,b)=>d(a)-d(b));}draw.call(this,X);};}
