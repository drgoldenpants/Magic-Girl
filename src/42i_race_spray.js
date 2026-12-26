// ---------- the water the wheels throw up from the wet road (the one flight only): behind each rear wheel a low plume that grows wider and thinner, lit by the masts, red just behind the rear lamp.
// It moves with its car and hardly changes from picture to picture; close to the eye it is gone, so that it never lies over the picture as a veil ----------
const RSPRAY={K:.030,
 // a: list of light sprites (39d_city_grid.js), at(m): place [x, metres of the way] of the car m pictures ago, eye: [x, y, metres of the way], i: number of the car, k: share
 push(a,at,eye,i,k=1,near=[7,18]){if(k<=0)return;const p0=at(0);for(let j=0;j<12;j++){const m=.2+j*.42,p=at(m),d=Math.hypot(p[0]-eye[0],p[1]-eye[2]),e=k*this.K*sstep(near[0],near[1],d)*(1-sstep(150,260,d))/(1+d/45)*(1-j/12.5)*sstep(-1,1.2,j);if(e<=0)continue;
   const y=.28+.055*j,r=.62+.13*j;for(const s of[-1,1]){const w=.80+.13*sin(i*2.1+j*1.7+s);a.push(p[0]+s*w,y,-p[1]+.75,r,e*.80,e*.95,e*1.15,2);}
   if(j<4)a.push(p[0],.34+.05*j,-p[1]+1.0,.5+.16*j,e*1.5*(1-j/4),e*.18*(1-j/4),e*.05*(1-j/4),2);}}};
// ---------- unburnt fuel goes off in the exhaust when a car lifts off: a short pointed flame, blue at the root, orange behind, now here, now there (the one flight only). A small spot, seldom, never the same car twice in two seconds ----------
const RFLAME={P:66,
 // a: list of light sprites, m: place of the car, i: number of the car, n: picture, k: share
 push(a,m,i,n,k=1){if(LAP.now&&LAP.now.j>0)return;const u=n+this.P*hash1(i*3.1+.7),b=floor(u/this.P),e=(u-b*this.P-20*hash1(i*5.3+b*1.9))/30;if(k<=0||e<=0||e>.42||hash1(i*2.9+b*7.3)>.62)return;this.tongue(a,m,i,n,k,e,hash1(i+b*1.7));},
 tongue(a,m,i,n,k,e,h0){const s=k*sstep(0,.08,e)*(1-sstep(.16,.42,e))*(.8+.4*h0),f=.88+.12*sin(n*1.3+i*2.),l=(.5+1.5*s)*f,r=(.6+.4*s);
  // a tongue: wide and blue at the pipe, orange along its length, thin and red at the point, which rises and sways a little
  for(let j=0;j<16;j++){const v=1-(1-j/15)**1.6,q=(1-v)**.8,p=M.pt(m,[CARD.exh[0]+.10*v*v*sin(n*.9+i),CARD.exh[1]+.04+.42*v*v*l/2,CARD.exh[2]+.22+l*v]),h=sstep(.10,.34,v),z=1-sstep(.55,1,v)*.75;a.push(...p,(.04+.125*q)*r,s*(.05+1.15*h)*z,s*(.20+.30*h*(1-.7*v))*z,s*(.95*(1-h)+.04*h)*z,2);}
  a.push(...M.pt(m,[0,.64,.8]),1.5,.42*s,.15*s,.04*s,0);}};
