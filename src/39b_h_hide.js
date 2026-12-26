// ---------- what stands behind a house is left out ----------
// In the inner block of a house (3 m inside its walls, up to .54 of its height; 39c builds the full footprint at least that far) nothing can be looked through. A thing is left
// out if one and the same house covers both its edges at the height of its top: block and lines of sight are convex, so all of it is covered. The picture stays the same.
// The towers of 39c_c_towers.js have plans of many shapes: there the block is the largest box, in the proportions of the lot, that lies inside every floor up to that height
const CHIDE=(()=>{let B=[],ex=0,ey=0,ez=0;
 const core=l=>{if(l.core)return l.core;const F=l.form;if(!F||!F.tiers)return l.core=[l.w/2-3,l.d/2-3,l.h*.54];const Y=min(l.h,F.H,F.y)*.54,P=[];
  for(const t of F.tiers){if(t.y0>=Y)continue;const E=t.E(4).map(e=>[e.a[0],e.a[1],e.b[0],e.b[1]]);for(let j=0;j<=(F.twist?12:0);j++){const v=j/12,a=(F.twist||0)*v,c=cos(a)*(F.taper||1),s=sin(a)*(F.taper||1);P.push(E.map(e=>[c*e[0]+s*e[1],c*e[1]-s*e[0],c*e[2]+s*e[3],c*e[3]-s*e[2]]));}}
  // inside, and 3 m from every wall
  const ok=(x,z)=>P.every(E=>{let n=0,d=1e9;for(const[a,b,p,q]of E){const X=p-a,Z=q-b,t=clamp(((x-a)*X+(z-b)*Z)/(X*X+Z*Z||1),0,1);d=min(d,Math.hypot(x-a-X*t,z-b-Z*t));if((b>z)!==(q>z)&&x<a+(z-b)/Z*X)n^=1;}return n&&d>=3;});
  for(let k=.94;k>.2;k-=.04){const a=l.w/2*k,b=l.d/2*k;let g=1;for(let i=0;g&&i<=8;i++){const u=i/4-1;g=ok(u*a,b)&&ok(u*a,-b)&&ok(a,u*b)&&ok(-a,u*b);}if(g)return l.core=[a,b,Y];}
  return l.core=[0,0,0];};
 const o={on:0,off:0,left:0,
 // the houses that cover most of the picture, seen from this eye
 set(X){o.on=0;o.left=0;if(o.off||X.pass!=='main')return;[ex,ey,ez]=X.cam.pos;const c=[];for(const l of CITY.plan().lots){const[a,b,e]=core(l);if(a<2||b<2)continue;const dx=l.x-ex,dz=l.z-ez,D=Math.hypot(dx,dz);if(D>1100)continue;const R=Math.hypot(a,b),s=R/max(D-R*.5,4);if(s<.025||!X.vis([l.x,l.y+e/2,l.z],Math.hypot(R,e/2)+1))continue;c.push([s,l,a,b,e]);}
  c.sort((p,q)=>q[0]-p[0]);B=c.slice(0,64).map(([,l,a,b,e])=>{const C=cos(l.rot),S=sin(l.rot),dx=ex-l.x,dz=ez-l.z;return[C,S,dx*C-dz*S,dx*S+dz*C,a,b,l.y+e,l];});o.B=B;o.on=1;},
 end(){o.on=0;},
 // x, z: place, y: its top, r: how far it reaches sideways
 hid(x,y,z,r){const dx=x-ex,dz=z-ez,D=Math.hypot(dx,dz);r=r*1.1+.3;if(D<r*4+4)return false;const px=-dz/D*r,pz=dx/D*r,end=1-r*1.2/D,dy=y-ey;
  for(const q of B){let k=0;for(;k<2;k++){const s=k?1:-1,ax=dx+px*s,az=dz+pz*s,ux=ax*q[0]-az*q[1],uz=ax*q[1]+az*q[0];let t0=0,t1=end;
     if(abs(ux)<1e-6){if(abs(q[2])>q[4])break;}else{const m=(-q[4]-q[2])/ux,n=(q[4]-q[2])/ux;t0=max(t0,min(m,n));t1=min(t1,max(m,n));}
     if(abs(uz)<1e-6){if(abs(q[3])>q[5])break;}else{const m=(-q[5]-q[3])/uz,n=(q[5]-q[3])/uz;t0=max(t0,min(m,n));t1=min(t1,max(m,n));}
     if(t0>=t1||ey+dy*(dy<0?t1:t0)>q[6])break;}
   if(k===2){o.left++;return true;}}
  return false;}};return o;})();
// ---------- no sparks through walls ----------
// A face seen exactly edge on is thinner than the grid the graphics hardware puts corners on. Its depth is then worked out far outside the face, and single points of a shop 150 m away showed
// through the wall in front of it: red and yellow sparks for one picture. LEAK leaves out a point
// that lies nowhere near its own face (written so that values that are no numbers count as well), and a face whose depth changes from one pixel to the next by more than the whole thing can reach. f: depth of a corner, reach of the thing, half of the near plane
CHIDE.LEAK=`bool leak(float w,vec3 f){float z=gl_FragCoord.z;return !(abs(w-f.x)<f.y&&z>=0.&&z<=1.&&fwidth(z)*f.x*f.x<f.z*f.y);}
`;
