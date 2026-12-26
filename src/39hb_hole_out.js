// ---------- the other end of the singularity: it stands high over the farm by night, its dust turns outwards, and out of it she comes back into the world (leg Z, 38z_night.js) ----------
// All times are pictures of leg Z (F; the picture of the film is 3155 less). It stands on her way (NIGHTFALL.out: she creeps out of it, then shoots off into the dive of the landing).
// Until 8950 bent light, then the sky is whole again and the hole hangs in it, with the moon and the lit house, for more than a second. FIRST: the first thread of her; OUT: her place then is its middle; WHOLE: she is whole; EYE: from here on the eye is that of the landing; END: nothing of it is left
const HOLEX=(()=>{const OUT=8993,FIRST=8976,W_=CUP.WAIT,WHOLE=9025,EYE=9058,END=9040,g=(a,b,x)=>glide5(a,b,x);let B=null;
 // h: her way over the ground, r: to the right of it, y: up. The bright disc is seen from the left, a little from above and behind
 const base=()=>{if(B)return B;const N=NIGHTFALL,at=f=>N.pos(N.act(f)),C=at(OUT),d=V.sub(at(WHOLE),C),h=V.norm([d[0],0,d[2]]),y=[0,1,0],r=V.cross(h,y),n=V.norm(V.add(V.add(V.mul(h,-.45),V.mul(y,.55)),V.mul(r,-.70))),u=V.norm(V.cross(y,n)),v=V.cross(n,u);return B={C,h,r,y,N:n,U:u,V:v};},
  put=(p,k=1)=>{const b=base();return V.add(V.add(V.mul(b.h,p[0]*k),V.mul(b.r,p[1]*k)),V.mul(b.y,p[2]*k));};
 // the eye, in metres from the middle: [picture, along her way, to the right, up, how far it no longer looks at the hole but freely (0..1), there: degrees to the right of her way, up, focal length]
 // It comes to rest a few steps behind the hole: hole, moon, she and the lit house stand in one picture. It rises to the hole for a moment while that closes, then it falls after her
 const T=[[8904,-34,1.6,3.4,0,12,-9,1.22],[8930,-22.5,.8,2.4,0,12,-9,1.22],[8944,-13.4,-2.8,.6,.1,14,-8,1.22],[8958,-9.6,-6.0,-.9,.6,18,-5,1.22],[8972,-7.4,-7.0,-1.6,1,23,-4,1.22],[8986,-6.2,-6.2,-1.45,1,24,-4,1.24],[8998,-4.2,-4.6,-1.05,1,24,-6,1.27],[9009,-2.2,-2.95,-.72,1,23,-8,1.29],[9018,-1.6,-2.35,-.72,1,20,-8,1.30],[9026,-1.8,-2.1,-.8,1,17,-8,1.26],[9034,-2.2,-1.9,-.8,1,14,-14,1.26],[9046,-1.,-1.8,-1.5,1,8,-25,1.32],[9070,1,-2,-2,1,5,-30,1.40]],
  way=NIGHTFALL.flow(f=>spline(T,f),3);
 return{mid:[0,0,1.22],OUT,FIRST,WHOLE,EYE,END,get C(){return base().C;},get U(){return base().U;},get V(){return base().V;},get N(){return base().N;},get h(){return base().h;},get r(){return base().r;},
 // how big its dark body is (metres), how bright its disc
 rs:f=>.42*g(8950-W_,8976-W_,f)*(1-.40*g(9004,9024,f)-.60*g(9011,9031,f)),glow:f=>g(8950-W_,8978-W_,f)*(1-g(9029,END,f)),
 on:f=>f>8950-W_&&f<9075,
 // the one number of the world that puts itself together: 0 only bent light, 1 all in its place. Near the hole first, then in a wave outwards; at(f,d): the share of what stands d metres from it
 joined:f=>clamp((f-8940)/42),at(f,d){const q=clamp(Math.log2(max(d,10)/10)/7)*.62,x=clamp((this.joined(f)-q)/.38);return x*x*(3-2*x);},
 // the eye of the landing (place p, direction d, lean, focal length; m: her place) and mine in one line
 eye(f,p,d,roll,F,m){const k=g(9023,9048,f),kd=g(9017,EYE,f)/* the place goes over quickly, for she shoots off; the look takes its time and sinks ahead of her */,q=way(f),C=this.C,e=V.add(C,put(q)),a=rad(q[4]),b=rad(q[5]),B_=base(),t=V.norm(V.mix(V.norm(V.sub(C,e)),V.add(V.add(V.mul(B_.h,Math.cos(a)*Math.cos(b)),V.mul(B_.r,Math.sin(a)*Math.cos(b))),V.mul(B_.y,Math.sin(b))),clamp(q[3])));/* while she shoots off it keeps a fifth nearer to her: she never gets smaller than a tenth of the picture */const z=V.mix(e,p,k);return{p:m?V.mix(z,m,.24*g(9026,9037,f)*(1-g(9033,9051,f))):z,d:V.norm(V.mix(t,d,kd)),roll:mix(-6*g(8975,9000,f)*(1-g(9010,9040,f)),roll,kd),F:mix(q[6],F,kd)};},
 // its light on her
 her(f,R){const k=this.glow(f);if(!this.on(f)||f>9056||f<8960-W_&&k<=.001)return R;const a=[...R.uPt],c=[...R.uPtC],p=NIGHTFALL.pos(NIGHTFALL.act(f));/* the light goes along behind her, high up: her outline stays clear against the dark land */a.splice(0,4,...V.mix(this.C,V.add(p,V.add(V.mul(this.h,-1.6),[.5,1.5,0])),g(9018,9032,f)),.35);c.splice(0,3,...V.mul([1.,.66,.36],1.6*k*(1+2.2*g(9010,9022,f))+7.*g(9018,9030,f)*(1-g(9038,9056,f))));return{...R,uPt:a,uPtC:c};},
 // and on the land below: warm light from high up
 land(f,L){const k=this.on(f)?this.glow(f)+1.4*g(9026,9038,f)*(1-g(9038,9068,f)):0;return k<=.001?L:{...L,uSky:V.add(L.uSky,V.mul([.075,.045,.022],k)),uHor:V.add(L.uHor,V.mul([.045,.027,.014],k))};}};})();
