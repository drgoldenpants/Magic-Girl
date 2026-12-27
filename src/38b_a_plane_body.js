// ---------- the body of the airliner above the clouds (38b_plane.js flies and draws it): a wide-body with two decks. Maker, airline and marks are invented. ----------
// 1 unit = 2 m. Own axes: nose -z, top +y, right wing +x, origin at the middle of the fuselage; 30 units long, 31 wide.
// Every point carries its place (in the shape at rest: paint and joints stay where they are when the wing bends), its normal and (u, v, kind + 32 * group).
// Kinds: 0 fuselage, 1 wing, 2 bare metal, 3 cowl, 4 fan blade, 5 spinner, 6 dark hot inside, 7 fin, 8 tailplane, 9 lining of the inlet, 10 pylon and fairings, 11 hot metal of the core, 12 small white fittings, 13 black rubber and carbon, 14 vanes behind the fan
// Groups: 0 stands still, 1 bends with the wing, 2 hangs on the wing with the engine, 3 turns with the fan as well, 4 thin rods (u = their half width: they shrink to nothing before they are finer than a point), 5 the same on the wing
const PLANEBODY=(()=>{
 const EX=4.75,EY=-1.72;
 // a smooth line through points that never swings over them
 const curve=P=>{const n=P.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));for(let i=0;i<n;i++)m.push(i===0?d[0]:i===n-1?d[n-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));
  return x=>{if(x<=P[0][0])return P[0][1];if(x>=P[n-1][0])return P[n-1][1];let i=0;while(x>P[i+1][0])i++;const h=P[i+1][0]-P[i][0],t=(x-P[i][0])/h,a=t*t*(3-2*t);return P[i][1]*(1-a)+P[i+1][1]*a+h*(m[i]*t*(1-t)*(1-t)-m[i+1]*t*t*(1-t));};};
 // the fuselage: over the root of the distance from the tip the nose is round by itself
 const nz=P=>{const c=curve(P.map(([z,v])=>[Math.sqrt(z+15),v]));return z=>c(Math.sqrt(max(z+15,0)));},
  TOP=nz([[-15,-.46],[-14.9,-.17],[-14.6,.07],[-14.1,.31],[-13.6,.53],[-13.1,.85],[-12.6,1.13],[-11.9,1.41],[-10.9,1.65],[-9.6,1.79],[-8,1.82],[4,1.82],[7,1.80],[10,1.70],[12.5,1.51],[14,1.35],[15,1.21]]),
  BOT=nz([[-15,-.46],[-14.9,-.73],[-14.6,-.93],[-14,-1.13],[-13,-1.31],[-11.6,-1.40],[-10,-1.42],[3,-1.42],[5,-1.35],[7.5,-.96],[10,-.32],[12.5,.41],[14,.82],[15,1.03]]),
  WID=nz([[-15,0],[-14.9,.28],[-14.6,.52],[-14,.80],[-13,1.10],[-12,1.29],[-11,1.385],[-9.6,1.42],[4.4,1.42],[7,1.35],[9.5,1.10],[12,.70],[14,.30],[15,.09]]),
  MID=nz([[-15,-.46],[-14,-.35],[-12.5,-.15],[-10.5,-.03],[-9,0],[4,0],[7.5,.20],[10,.50],[12.5,.88],[15,1.12]]);
 const skin=(z,a)=>{const c=Math.cos(a),y=MID(z),h=c>0?TOP(z)-y:y-BOT(z);return[Math.sin(a)*WID(z),y+c*h,z];};
 // the wing: height, front edge and depth at the distance x from the middle
 const wy=x=>-.80+.095*(x-1.1)+.0052*(x-1.1)*(x-1.1),wl=x=>-4.6+(x-1.1)*.70,wc=x=>x<5.3?mix(6.9,4.25,(x-1.1)/4.2):mix(4.25,1.35,(x-5.3)/9.7);
 const HG=.735;   // where flaps and ailerons begin, in parts of the depth
 // P(u,q) -> place; wrap: u closes on itself. uv(u,q) -> [u, v]
 const grid=(o,P,nu,nv,kind,flip,uv,wrap)=>{const{v,I}=o,b0=v.length/9,a=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)a.push(P(i/nu,j/nv));const at=(i,j)=>a[j*(nu+1)+i];
  for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=at(i,j),l=wrap&&i===0?nu-1:max(i-1,0),r=wrap&&i===nu?1:min(i+1,nu);let n=V.cross(V.sub(at(r,j),at(l,j)),V.sub(at(i,min(j+1,nv)),at(i,max(j-1,0))));if(V.len(n)<1e-10)n=[0,0,j===0?-1:1];else n=V.mul(V.norm(n),flip?-1:1);const q=uv?uv(i/nu,j/nv):[i/nu,j/nv];v.push(...p,...n,q[0],q[1],kind);}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const b=b0+j*(nu+1)+i;I.push(b,b+1,b+nu+2,b,b+nu+2,b+nu+1);}};
 // section of the wing: from the back edge over the top to the front and back below. Flat top, full belly, the last third hollow below, as on fast airliners
 const foil=(u,t)=>{const c=.5+.5*Math.cos(u*TAU),h=5*t*(.2969*Math.sqrt(c)-.126*c-.3516*c*c+.2843*c*c*c-.1036*c*c*c*c),cam=.012*Math.sin(PI*Math.pow(c,1.6))+.022*sstep(.45,.85,c)*(1-c)*2;return[c,(u<.5?h*.96:-h*.92)+cam];};
 // st: rows of x, y, front, depth, thickness, lean (0 flat, 1 upright), twist
 const wing=(o,s,st,kind,nu=56)=>{const at=j=>st[j],k=st.length-1,pt=(u,[x,y,l,c,t,e,w=0])=>{let[a,h]=foil(u,t);const A=e*PI/2,H=h*c-(a-.3)*c*w;return[s*(x-H*Math.sin(A)),y+H*Math.cos(A),l+a*c];};
  grid(o,(u,q)=>pt(u,at(Math.round(q*k))),nu,k,kind,s>0,(u,q)=>[.5+.5*Math.cos(u*TAU),at(Math.round(q*k))[0]]);
  const e=at(k);grid(o,(u,q)=>{const a=pt(u/2,e),b=pt(1-u/2,e);return V.mix(a,b,q);},24,2,kind,s<0,()=>[.5,e[0]]);};
 // a round body about the line x = cx, y = cy: r(t) -> [z, radius] for t 0..1
 const turn=(o,cx,cy,r,n,m,kind,flip,sq=1)=>grid(o,(u,q)=>{const[z,R]=r(q),h=u*TAU;return[cx+Math.sin(h)*R,cy+Math.cos(h)*R*sq,z];},n,m,kind,flip,(u,q)=>[u,q],true),
  line=P=>{const z=curve(P.map((p,i)=>[i,p[0]])),r=curve(P.map((p,i)=>[i,p[1]])),k=P.length-1;return t=>[z(t*k),r(t*k)];};
 // a tube through points; r: half width there
 const tube=(o,P,r,kind,n=6)=>{const R=i=>Array.isArray(r)?r[i]:r;grid(o,(u,q)=>{const i=Math.round(q*(P.length-1)),d=V.norm(V.sub(P[min(i+1,P.length-1)],P[max(i-1,0)])),x=V.norm(V.cross(Math.abs(d[1])<.9?[0,1,0]:[1,0,0],d)),y=V.cross(d,x),a=u*TAU;return V.add(P[i],V.add(V.mul(x,Math.cos(a)*R(i)),V.mul(y,Math.sin(a)*R(i))));},n,P.length-1,kind,0,(u,q)=>[R(Math.round(q*(P.length-1))),q],true);};
 // a blade that stands on the skin (aerials, drains): foot, up, height, depth, lean backwards
 const blade=(o,p,up,h,c,lean,w,kind=12)=>{const s=V.norm(V.cross(up,[0,0,1]));grid(o,(u,q)=>{const a=u*TAU,k=c*(1-.50*q),e=q>.86?Math.sqrt(max(0,1-Math.pow((q-.86)/.14,2))):1,f=Math.cos(a),t=Math.sin(a)*w*(1-q*.5)*(.65-.35*f)*e;return V.add(p,V.add(V.mul(up,h*q-.05),V.add(V.mul(s,t),[0,0,f*k*.5*mix(.6,1,e)+lean*q])));},16,8,kind,0,(u,q)=>[.02,q],true);};
 const build=()=>{const o={v:[],I:[]},v=o.v;
  // fuselage: close rows at the nose
  grid(o,(u,q)=>{const z=q<.42?-15+5.4*Math.pow(q/.42,2):q>.62?mix(4.0,15,(q-.62)/.38):mix(-9.6,4.0,(q-.42)/.20);return skin(z,u*TAU);},144,190,0,1,(u,q)=>[u,q],true);
  // end of the tail: the outlet of the small turbine, a ring of metal with a dark hole
  turn(o,0,1.12,line([[14.93,.098],[15.02,.094],[15.10,.080],[15.06,.066],[14.80,.060],[14.70,.0]]),28,14,11,1);
  // fairing under the belly: between the wings, room for the wheels. Its edges run into the fuselage above the wing
  grid(o,(u,q)=>{const z=mix(-6.6,5.8,q),e=sstep(0,.30,q)*sstep(1,.60,q),t=2*u-1,a=t*1.65+PI,E=mix(.62,1,e);return[Math.sin(a)*1.60*mix(.80,1,e)*(1-.32*Math.pow(Math.abs(t),6)),-.50+Math.cos(a)*1.30*E,z];},56,64,10,1,(u,q)=>[u,q]);
  // the dome of the satellite aerial on the back, blades, drains, the red lamp's sockets
  grid(o,(u,q)=>{const t=2*q-1,e=Math.sqrt(max(0,1-Math.pow(Math.abs(t),2.6))),a=(u-.5)*PI;return[Math.sin(a)*.34*e,1.76+Math.cos(a)*.20*e,2.6+t*1.15];},20,28,12,1,()=>[.5,0]);
  for(const[z,s,h,c]of[[-9.2,1,.30,.34],[-5.6,1,.22,.24],[-1.2,1,.26,.30],[6.2,1,.24,.26],[-8.4,-1,.28,.32],[-7.2,-1,.16,.20],[6.4,-1,.22,.26]])blade(o,[0,s>0?TOP(z):BOT(z),z],[0,s,0],h,c,.16,.022);
  // nose: heads that feel the pressure of the air, two on each side, a vane, two wipers
  for(const s of[1,-1]){for(const[z,a]of[[-13.35,1.86],[-13.05,1.98]]){const p=skin(z,s*a),q=skin(z,s*a);q[0]*=1.0;const out=V.norm([p[0],(p[1]-MID(z))*1.2,-.25]);
     tube(o,[V.add(p,V.mul(out,-.02)),V.add(p,V.mul(out,.055)),V.add(p,V.add(V.mul(out,.080),[0,0,-.02])),V.add(p,V.add(V.mul(out,.088),[0,0,-.07])),V.add(p,V.add(V.mul(out,.088),[0,0,-.17]))],[.026,.016,.013,.012,.008],12+128,8);}
    const p=skin(-12.75,s*1.62),out=V.norm([p[0],p[1]-MID(-12.75),0]);tube(o,[p,V.add(p,V.mul(out,.07)),V.add(p,V.add(V.mul(out,.075),[0,-.03,.07]))],[.018,.012,.007],13+128,6);
    const w=[];for(let i=0;i<=6;i++){const t=i/6,a=s*mix(.10,.44,t),z=mix(-13.52,-13.28,t)+.0*a;const g=skin(mix(-13.60,-13.17,t),a*.95+s*.02);w.push(V.add(g,[0,.018,-.018]));}tube(o,w,.0075,13+128,5);}
  for(const s of[1,-1]){
   // ---- wing: rows close enough for a smooth bend, doubled where the aileron ends so that it can turn
   const X=[];for(let x=.7;x<10.3;x+=.32)X.push(x);X.push(10.395,10.405);for(let x=10.7;x<13.5;x+=.32)X.push(x);X.push(13.595,13.605,13.9,14.25,14.6,14.9);
   const st=X.map(x=>[x,wy(x),wl(x),wc(x),mix(.128,.092,sstep(1,7,x))+.045*(1-sstep(1.1,2.5,x)),0,mix(.035,-.030,sstep(1,15,x))]);
   // the tip bends up into a blade
   const R=.62,x0=15,y0=wy(15),l0=wl(15),A=1.36;for(let i=0;i<=9;i++){const a=A*i/9,z=R*a;st.push([x0+R*Math.sin(a),y0+R*(1-Math.cos(a)),l0+z*.62,mix(1.35,1.10,i/9),mix(.092,.080,i/9),a/(PI/2),-.03*(1-i/9)]);}
   {const e=st[st.length-1];for(let i=1;i<=7;i++){const t=i/7,h=1.45*t;st.push([e[0]+h*Math.cos(A),e[1]+h*Math.sin(A),e[2]+h*.95,mix(1.10,.40,Math.pow(t,1.1)),.078,e[5],0]);}}
   wing(o,s,st,1+32,72);
   // tailplane
   const t=[];for(let i=0;i<=16;i++){const x=mix(.2,6.05,i/16);t.push([x,.86+.10*x,10.05+.72*x,mix(3.45,1.25,x/6.05)*(i===16?.88:1),mix(.105,.09,i/16),0]);}wing(o,s,t,8,48);
   // ---- engine
   const ex=s*EX,ey=EY,E=32*2;
   turn(o,ex,ey,line([[-5.44,.862],[-5.56,.872],[-5.655,.892],[-5.70,.930],[-5.675,.972],[-5.61,1.004],[-5.50,1.036]]),88,18,2+E,1);
   turn(o,ex,ey,line([[-5.50,1.036],[-5.10,1.085],[-4.55,1.112],[-3.95,1.105],[-3.30,1.052],[-2.70,.975],[-2.30,.905],[-2.08,.862]]),88,36,3+E,1);
   turn(o,ex,ey,line([[-5.44,.862],[-5.2,.856],[-4.9,.862],[-4.68,.872],[-4.2,.875]]),88,14,9+E,0);
   // the back edges: teeth that mix the cold and the hot air
   const saw=(z0,r0,z1,r1,n,dz,kind,fl)=>grid(o,(u,q)=>{const k=u*n%1,h=u*TAU,t=.5+.5*Math.cos((k-.5)*TAU),z=mix(z0,z1+dz*t,q),r=mix(r0,r1-dz*.20*t,q);return[ex+Math.sin(h)*r,ey+Math.cos(h)*r,z];},n*8,5,kind,fl,(u,q)=>[u,q]);
   saw(-2.08,.862,-1.96,.836,16,.20,3+E,1);saw(-2.08,.840,-1.96,.822,16,.20,6+E,0);
   turn(o,ex,ey,line([[-2.08,.840],[-2.6,.815],[-3.1,.80]]),60,8,6+E,0);turn(o,ex,ey,line([[-3.1,.80],[-3.1,.60]]),60,2,6+E,0);
   turn(o,ex,ey,line([[-3.1,.655],[-2.7,.655],[-2.1,.625],[-1.6,.560],[-1.25,.500]]),64,24,11+E,1);saw(-1.25,.500,-1.13,.478,12,.15,11+E,1);saw(-1.25,.484,-1.13,.466,12,.15,6+E,0);
   turn(o,ex,ey,line([[-1.25,.484],[-1.9,.465],[-1.92,.22]]),44,8,6+E,0);turn(o,ex,ey,line([[-1.92,.34],[-1.5,.325],[-1.1,.265],[-.7,.150],[-.42,.055],[-.36,.0]]),44,24,11+E,1);
   // fan: 18 broad blades, twisted from nearly straight at the foot to nearly flat at the rim, their front edge swept; behind them the ring of standing vanes
   turn(o,ex,ey,line([[-4.22,.88],[-4.20,.2]]),60,4,14+E,1);
   for(let b=0;b<18;b++)grid(o,(u,q)=>{const r=mix(.235,.862,q),c=mix(.26,.36,q)*(1-.10*Math.pow(q,8)),st_=mix(.30,1.08,Math.pow(q,.8)),t=(u-.5)*c,bow=.030*(1-4*(u-.5)*(u-.5))*(1-.5*q),ax=t*Math.cos(st_)-bow*Math.sin(st_)-.05*Math.sin(PI*q*1.15),tg=t*Math.sin(st_)+bow*Math.cos(st_),h=b/18*TAU+tg/r+.30*q*q;return[ex+Math.sin(h)*r,ey+Math.cos(h)*r,-4.56+ax];},8,16,4+96,0,(u,q)=>[u,q]);
   turn(o,ex,ey,line([[-4.42,.250],[-4.62,.232],[-4.80,.165],[-4.95,.070],[-4.995,.0]]),40,18,5+96,0);
   // a fin on the cowl that calms the air over the wing, on the side of the fuselage
   grid(o,(u,q)=>{const h=-s*.80,a=u*TAU,z=-4.55+q*1.05,H=.26*Math.pow(q,.7)*(q>.92?1-(q-.92)/.08*.5:1),r=line([[-4.55,1.112],[-3.95,1.105],[-3.50,1.07]])(q)[1]-.02+H*(.5+.5*Math.cos(a)),w=Math.sin(a)*.012;return[ex+Math.sin(h)*r+Math.cos(h)*w,ey+Math.cos(h)*r-Math.sin(h)*w,z];},10,12,3+E,0,(u,q)=>[u,q],true);
   // pylon: from the cowl up into the wing, long and slender, it ends under the wing
   {const yt=curve([[-4.9,EY+1.09],[-4.3,EY+1.21],[-3.4,EY+1.33],[-2.5,-.28],[-1.9,-.33],[1.4,-.40]]),yb=curve([[-4.9,EY+1.02],[-3.6,EY+.98],[-2.2,EY+.78],[-1.5,EY+.62],[-.5,EY+.86],[.6,-.72],[1.4,-.56]]),ww=curve([[-4.9,.012],[-4.4,.085],[-3.2,.135],[-1.2,.145],[.2,.10],[1.4,.008]]);
    grid(o,(u,q)=>{const z=mix(-4.9,1.4,q),a=u*TAU,c=Math.cos(a),sn=Math.sin(a),k=Math.sign(sn)*Math.pow(Math.abs(sn),.55);return[ex+k*ww(z),mix(yb(z),yt(z),.5+.5*c),z];},28,44,10+E,0,(u,q)=>[u,q],true);}
   // the long boats under the wing that hide the tracks of the flaps
   for(const[x,k]of[[2.75,1.12],[6.35,1],[8.55,.86],[10.95,.68]]){const c=wc(x),z=wl(x)+c*.80,l=c*.20+1.02*k,y=wy(x)-.055*c-.03;grid(o,(u,q)=>{const t=2*q-1,e=Math.pow(max(0,1-Math.pow(Math.abs(t),t<0?2.2:1.7)),.62),a=u*TAU;return[s*x+Math.sin(a)*.105*k*e,y-.05*k*t+Math.cos(a)*.20*k*e+.05*(1-e),z+t*l];},20,30,10+32,1,(u,q)=>[u,q],true);}
   // rods at the back edges that let go of the charge
   for(const x of[11.2,12.0,12.8,13.4,14.0,14.5,14.9]){const z=wl(x)+wc(x);tube(o,[[s*x,wy(x)-.0*x,z-.03],[s*(x+.01),wy(x),z+.10],[s*(x+.02),wy(x)-.004,z+.21]],[.0055,.0045,.0025],13+160,4);}
   for(const x of[4.4,5.0,5.5,5.9]){const z=10.05+.72*x+mix(3.45,1.25,x/6.05);tube(o,[[s*x,.86+.10*x,z-.03],[s*x,.86+.10*x,z+.18]],[.005,.003],13+128,4);}
  }
  // ---- fin: the same section, turned upright
  {const w0=v.length/9,st=[];for(const[h,l,c]of[[1.0,6.6,6.2],[1.35,7.35,5.45],[1.75,8.0,4.85],[2.3,8.65,4.45],[3.2,9.6,3.90],[4.2,10.62,3.32],[5.2,11.65,2.74],[6.1,12.57,2.22],[6.8,13.28,1.82],[7.02,13.55,1.56],[7.10,13.78,1.28]])st.push([h,0,l,c,h>6.9?.075:.092,0]);wing(o,1,st,7,48);
   for(let i=w0;i<v.length/9;i++){const k=i*9,x=v[k],y=v[k+1],a=v[k+3],b=v[k+4];v[k]=-y;v[k+1]=x;v[k+3]=-b;v[k+4]=a;}
   for(const h of[5.0,5.7,6.3,6.8]){const z=curve([[3.2,13.5],[5.2,14.39],[6.8,15.10]])(h);tube(o,[[0,h,z-.03],[0,h,z+.18]],[.005,.003],13+128,4);}}
  return o;};
 // ---- how it moves: the wing bends upwards (h: units at the tip), the fan turns, the ailerons swing about their hinges
 const G_BEND=`float wingY(float x){x-=1.1;return -.80+.095*x+.0052*x*x;}
float wingZ(float x){return -4.6+(x-1.1)*.70;}
float wingC(float x){return x<5.3?mix(6.9,4.25,(x-1.1)/4.2):mix(4.25,1.35,(x-5.3)/9.7);}
vec3 bend(vec3 p,float xc,float h,inout vec3 n){float g=p.x<0.?-1.:1.,s=max(xc-1.4,0.)/13.6,k=2.*h*s/13.6,C=inversesqrt(1.+k*k),S=k*C;vec2 c=vec2(xc,wingY(xc)),q=vec2(p.x*g,p.y)-c,m=vec2(n.x*g,n.y);
 q=vec2(C*q.x-S*q.y,S*q.x+C*q.y)+c+vec2(-h*h*s*s*s*.049,h*s*s);m=vec2(C*m.x-S*m.y,S*m.x+C*m.y);n.xy=vec2(m.x*g,m.y);return vec3(q.x*g,q.y,p.z);}
`,VS=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aU;uniform mat4 uMVP,uM,uMq;uniform vec4 uPose,uAil;uniform vec2 uLR;/* uPose: bend now, bend before, fan now, fan before; uLR: how much more the right wing bends up than the left, now, before; uAil: right, left, the same before */uniform vec3 uEye;uniform float uF;uniform vec2 uRes;out vec3 vW,vN,vU,vL,vS;
// uMVP is multiplied out beforehand: so far from the origin the card's own sums are too coarse for thin parts lying close together
${G_BEND}
vec3 pose(float g,float h,float fan,vec2 al,inout vec3 n,out vec3 L){vec3 p=aP;L=aP;n=aN;float x=abs(p.x);
 if(g==3.){vec2 c=vec2(p.x<0.?-${EX.toFixed(2)}:${EX.toFixed(2)},${EY.toFixed(2)});float C=cos(fan),S=sin(fan);mat2 R=mat2(C,S,-S,C);p.xy=c+R*(p.xy-c);n.xy=R*n.xy;L=p;}
 if(g==1.&&x>10.4&&x<13.6&&aU.x>${HG}){float a=p.x<0.?al.y:al.x,C=cos(a),S=sin(a);vec2 o=vec2(wingY(x),wingZ(x)+${HG}*wingC(x)),q=p.yz-o;p.yz=o+vec2(C*q.x-S*q.y,S*q.x+C*q.y);n.yz=vec2(C*n.y-S*n.z,S*n.y+C*n.z);}
 if(g==1.||g==5.)p=bend(p,min(x,15.),h,n);else if(g==2.||g==3.)p=bend(p,${EX.toFixed(2)},h,n);return p;}
void main(){float g=floor(aU.z/32.+.01);vec3 n,n0,l;float R=aP.x<0.?-1.:1.;vec3 b=pose(g,uPose.y+R*uLR.y,uPose.w,uAil.zw,n0,l),p=pose(g,uPose.x+R*uLR.x,uPose.z,uAil.xy,n,l);vec4 w=uM*vec4(p,1.);
 if(g>=4.){float px=distance(w.xyz,uEye)*2./(uF*uRes.y),k=1.-smoothstep(.25,.6,aU.x/px);p-=n*aU.x*k;b-=n0*aU.x*k;w=uM*vec4(p,1.);}
 vL=l;vW=w.xyz;vS=(uMq*vec4(b,1.)).xyz-w.xyz;vN=n;vU=vec3(aU.xy,aU.z-32.*g);gl_Position=uMVP*vec4(p,1.);}`;
 // ---- the skin
 const FS=(GLY,G_FG)=>G_NOISE+G_CAM+G_FG+`uniform mat4 uM;uniform vec3 uSun,uSunC,uSky,uHor,uGnd;uniform float uFr,uWet,uThr,uBnk;uniform vec3 uVm;/* one speed for all of it on the screen, and how far it holds */in vec3 vW,vN,vU,vL,vS;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
${G_BEND}
const float PI2=6.28318;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h12(vec2 p){return h11(p.x*17.31+p.y*113.7);}
float bx(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float cov(float d,float px){return smoothstep(px*.75,-px*.75,d);}
// a line of half width w at the distance d: never drawn finer than a point; what is finer grows pale by as much, so its tone stays the same at every distance
float ln(float d,float w,float px){float h=max(w,px*.62);return smoothstep(h+px*.5,h-px*.5,abs(d))*w/h;}
// rivets along a row: s along it, d across it, pitch t, radius r. Far off a pale even tone
float rivet(float s,float d,float t,float r,float ps,float pd){float a=(abs(fract(s/t)-.5)-.5)*t,q=length(vec2(a,d)),px=max(ps,pd);return mix(ln(d,r,pd)*.7*r/t*2.,smoothstep(r+px*.5,r-px*.5,q),smoothstep(.26,.12,px/t))*smoothstep(1.2,.3,px/t);}
${GLY}// what the skin mirrors: royal blue above, the pale belt of the horizon with its towers of cloud, below it rosy sheets with the dark sea between them that glide by, and the sun
const vec3 ROSE=vec3(1.42,1.02,1.08);
vec3 env(vec3 d,float ro){float y=d.y;vec3 c=mix(uHor*1.10,uSky*vec3(.52,.72,1.12),smoothstep(0.,.42+ro,y));float a=atan(d.x,-d.z),n=fbm2(vec2(a*3.2,y*7.)+vec2(0.,3.),4),h=.12*(n-.35)*(1.-ro);
 vec2 g=d.xz/(abs(y)+.10)+vec2(0.,-uFr*.022);vec3 k=mix(uSky*vec3(.10,.22,.46),uGnd*ROSE*1.25+uSunC*.05,smoothstep(.36,.54,fbm2(g*vec2(.9,.42),3)));c=mix(c,k,smoothstep(.03+.2*ro,-.03-.2*ro,y-h));float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,10.)*.16+pow(s,3.)*.06);return c;}
// ---- the airliner sees itself: a ray from p towards d (its own axes) meets a wing or the fuselage. x: how much, y: distance, z: 1 wing, 2 fuselage, w: height there
float onWing(vec3 p,vec3 d,float soft,out float t){t=0.;if(abs(d.y)<1e-3)return 0.;float x=abs(p.x);for(int i=0;i<3;i++){t=(wingY(min(x,16.))-p.y)/d.y;if(t<=0.)return 0.;x=abs(p.x+d.x*t);}if(t>14.)return 0.;float z=p.z+d.z*t,c=(z-wingZ(x))/max(wingC(x),.8),s=soft*(.02+.05*t);return smoothstep(-s,s,c)*smoothstep(1.+s,1.-s,c)*smoothstep(15.5+s*3.,15.5-s*3.,x)*smoothstep(.02,.10,t);}
float onBody(vec3 p,vec3 d,float soft,out float t){vec2 a=vec2(p.x/1.42,p.y>0.?p.y/1.8:p.y/1.42),b=vec2(d.x/1.42,d.y/1.6);float B=dot(b,b);t=-dot(a,b)/max(B,1e-4);if(t<=.02)return 0.;float r=length(a+b*t);t-=sqrt(max(1.-r*r,0.)/max(B,1e-4));float z=p.z+d.z*t;return smoothstep(1.+.06*soft,1.-.06*soft-.01,r)*smoothstep(-14.5,-13.,z)*smoothstep(12.,9.,z);}
// livery: white, a pale grey belly, a wave of deep sea blue with a golden edge that rises towards the fin
const vec3 sea=vec3(.012,.105,.165),gold=vec3(.62,.33,.075),coral=vec3(.62,.115,.060);
vec3 livery(vec3 L,float px){float w=.62*pow(clamp((L.z+7.)/19.,0.,1.),2.1)*3.3-.80+.10*sin(L.z*.55),b=L.y-w;vec3 al=mix(vec3(.60,.61,.63),vec3(.34,.37,.42),cov(L.y+.86,.03+px));
 al=mix(al,sea*(1.+.35*n2(L.zy*vec2(.6,1.1))),cov(b,px*1.2)*smoothstep(-8.,-6.,L.z));al=mix(al,gold,cov(abs(b-.045)-.032,px)*smoothstep(-8.,-5.,L.z)*min(1.,.045/px)*smoothstep(12.2,10.4,L.z));return mix(al,coral,cov(abs(b-.150)-.022,px)*smoothstep(-6.,-2.,L.z)*min(1.,.035/px)*smoothstep(12.2,10.4,L.z));}
// ---- the cabin behind a window: the ray goes on into a long lit room with rows of empty seats, a light strip under the ceiling and the bright windows of the far side. o: where it goes in (height over the sill, z), d: its way; dp: how deep
vec3 cabin(vec2 o,vec3 d,float wd){float ax=max(abs(d.x),.05);vec2 k=vec2(d.y,d.z)/ax;float tc=k.x>0.?(.50-o.x)/k.x:(-.62-o.x)/k.x,t=min(tc,wd),z=o.y+k.y*t,y=o.x+k.x*t;vec3 c;
 if(t<wd&&k.x>0.){float u=t/wd;c=vec3(.80,.58,.36)*(.42+.25*smoothstep(.0,.5,u));c+=vec3(1.5,1.05,.58)*(smoothstep(.10,.03,abs(u-.22))+smoothstep(.10,.03,abs(u-.80)));c*=.92+.08*step(.05,abs(fract(z/.53)-.5));}
 else if(t<wd)c=vec3(.17,.125,.095);
 else{c=mix(vec3(.50,.33,.19),vec3(.92,.66,.40),smoothstep(-.4,.45,y));vec2 q=vec2((fract(z/.2667)-.5)*.2667,y-.02);c=mix(c,(uHor*.9+uSky*.4),smoothstep(.02,-.02,bx(q,vec2(.055,.085),.04))*.75);c*=smoothstep(-.7,0.,y)*.7+.3;}
 for(int i=2;i>=0;i--){float s=wd*(.16+.30*float(i));if(s>t)continue;vec2 q=vec2(o.y+k.y*s,o.x+k.x*s);float n=q.x/.44+.31*float(i);float w=(fract(n)-.5)*.44;float e=bx(vec2(w,q.y+.36),vec2(.085,.38),.06);float a=smoothstep(.012,-.012,e);vec3 g=mix(vec3(.050,.066,.105),vec3(.090,.110,.165),smoothstep(-.08,.08,w))*(1.+1.4*smoothstep(-.3,.02,q.y))+vec3(.16,.105,.055)*smoothstep(-.09,.03,q.y);g=mix(g,vec3(.62,.55,.45),smoothstep(.01,-.01,bx(vec2(w,q.y+.045),vec2(.060,.050),.02)));c=mix(c,g,a);}
 return c;}
void main(){vec3 n=normalize(vN),vw=normalize(uEye-vW),v=vw*mat3(uM);if(dot(n,v)<0.)n=-n;float m=floor(vU.z+.5),D=length(vW-uEye);vec3 L=vL,fw=fwidth(L)*.75+1e-6,S=uSun*mat3(uM),al=vec3(.80,.81,.82),em=vec3(0.);float px=length(fw)+1e-5,pz=fw.z,pa=length(fw.xy),ro=.11,mt=0.,ao=1.,sun=1.,sg=L.x<0.?-1.:1.,glass=0.,ins=0.,t_;vec3 nw=vec3(0.);
 if(m==0.){
  float a=vU.x*PI2,aa=a>3.14159?PI2-a:a,R=1.50*(L.z<-9.6?pow(1.-pow(clamp((-9.6-L.z)/5.4,0.,.995),2.3),.6):1.-.90*pow(clamp((L.z-4.4)/10.6,0.,1.),1.75)),sn=max(sqrt(1.-n.y*n.y),.12);
  al=livery(L,px);
  // the skin: long plates with joints about 6 mm wide, rows of rivets along them. The plates bulge a little between the frames, so everything they mirror is drawn into soft waves
  float jz=(fract(L.z/2.6667+.5)-.5)*2.6667,sd=1e3,k0=0.;   // distance from the ring joints, from the long joints
  {float d1=(aa-.36)*R,d2=(aa-.70)*R,d3=(L.y-.62)/sn,d4=(L.y+.40)/sn,d5=(aa-2.35)*R,d6=(aa-2.80)*R;bool side=aa>.8&&aa<2.2;if(!side){sd=aa<1.?(abs(d1)<abs(d2)?d1:d2):(abs(d5)<abs(d6)?d5:d6);k0=aa<1.?1.:4.;}else{sd=abs(d3)<abs(d4)?d3:d4;k0=2.+step(L.y,.1);}}
  float id=h11(floor(L.z/2.6667+.5)*17.3+floor(k0*2.+step(0.,sd))*5.7+(sg>0.?0.:91.));al*=.955+.075*id;ro+=.05*(id-.5);
  float jo=max(ln(jz,.0032,pz),ln(sd,.0032,pa));
  float rv=max(rivet(a*R,abs(jz)-.020,.030,.0058,pa,pz),rivet(a*R,abs(jz)-.046,.030,.0058,pa,pz));rv=max(rv,rivet(L.z,abs(sd)-.018,.030,.0055,pz,pa));
  {float fr=(fract(L.z/.2667)-.5)*.2667;rv=max(rv,rivet(a*R,abs(fr)-.1333,.034,.0048,pa,pz)*.45);}   // each frame inside shows as a faint row
  al*=(1.-.62*jo)*(1.-.30*rv);
  {float fx=(fract(L.z/.2667)-.5),wv=n2(vec2(L.z*1.1,a*2.6))-.5,w2=n2(vec2(L.z*3.7+3.,a*7.))-.5;nw+=vec3(0.,wv*.016+w2*.008,-fx*.0075+w2*.012+.05*(id-.5)*.35+wv*.010);float e=smoothstep(.016,.0,abs(jz))*smoothstep(.010,.003,pz);nw.z+=sign(jz)*e*.10;}
  // grime drawn out backwards by the air: behind the joints, the doors and the drains, thickest on the belly
  {float g1=fbm2(vec2(L.z*.55,a*5.5),4),g2=n2(vec2(L.z*1.3+9.,a*26.)),bz=fract(L.z/2.6667)*2.6667,low=smoothstep(.1,-1.0,L.y);float st=smoothstep(.45,.95,n2(vec2(floor(L.z/2.6667)*7.,a*34.)))*exp(-bz*1.5)*smoothstep(0.,.03,bz);al*=1.-smoothstep(.46,.78,g1*.65+g2*.35)*(.05+.20*low)-st*(.07+.20*low);ro+=.10*smoothstep(.4,.7,g2)+.10*st;}
  // small hatches, vents and their red frames
  for(int i=0;i<7;i++){float fi=float(i);vec2 hp=vec2(L.z-(-11.2+fi*3.35+h11(fi*3.1)),(L.y-(-.52-.36*h11(fi*5.7)))/sn);if(abs(hp.x)>.3)continue;float hd=bx(hp,vec2(.13+.10*h11(fi),.11),.035);al*=1.-.60*ln(hd,.0035,px);al*=1.-.25*rivet(hp.x+hp.y,hd+.020,.030,.005,px,px);al=mix(al,coral,ln(hd-.03,.004,px)*step(.55,h11(fi*9.3)));al*=1.-.5*cov(length(hp-vec2(.0,-.04))-.014,px)*min(1.,.02/px);if(i==2||i==5){float g=ln((fract(hp.y/.024)-.5)*.024,.006,px);al*=1.-.65*g*cov(hd+.025,px);}}
  // the name of the line (invented) between the two rows of windows and its registration near the tail, in drawn strokes; read from the left on both sides
  {float u=(L.z+9.4)*(sg<0.?1.:-1.)+(sg<0.?0.:3.9),vv=(L.y-.335)/sn;if(u>0.&&u<3.9&&vv>0.&&vv<.46){float ci=floor(u/.55);vec2 g=vec2(fract(u/.55)*.55,vv);int c=int(ci);al=mix(al,sea*.9,cov(glyph(c==3?3:c==4?4:c==5?5:c==6?4:c,g)-.028,px)*min(1.,.06/px));}
   float u2=(L.z-4.7)*(sg<0.?1.:-1.)+(sg<0.?0.:2.0),v2=(L.y-.42)/sn;if(u2>0.&&u2<2.0&&v2>0.&&v2<.30){float ci=floor(u2/.33);vec2 g=vec2(fract(u2/.33)*.33,v2)*1.55;int c=int(ci);al=mix(al,vec3(.05,.06,.09),cov((glyph(c==0?3:c==1?6:c==2?7:c==3?1:c==4?8:9,g)-.030)/1.55,px)*min(1.,.04/px));}}
  // doors on both decks: a gap with a rubber lip, the frame riveted round it, a sill of bare metal, the handle in its hollow, a small window
  float win=1.;{float up=step(.55,L.y);vec2 dd=vec2(1e3);if(up>.5){float z0=L.z<-2.?-4.933:1.20;dd=vec2(L.z-z0,(L.y-.99)/sn);}else{float z0=L.z<-7.7?-10.40:L.z<-1.?-5.07:L.z<6.?3.47:8.27;dd=vec2(L.z-z0,(L.y-.04)/sn);}
   if(abs(dd.x)<.5&&abs(dd.y)<.65){float d=bx(dd,up>.5?vec2(.245,.41):vec2(.265,.47),.07);win=step(.37,abs(dd.x));al=mix(al,al*.93+.02,cov(d,px));al*=1.-.78*ln(d,.0055,px);al*=1.+.16*ln(d-.012,.004,px);al*=1.-.30*rivet(abs(dd.x)>abs(dd.y)*.6?dd.y:dd.x,d-.034,.030,.0055,px,px);nw.z+=sign(dd.x)*.12*smoothstep(.016,.0,abs(d))*smoothstep(.012,.004,px);
    al=mix(al,vec3(.50,.50,.51),cov(bx(dd+vec2(0.,up>.5?.43:.49),vec2(.23,.010),.004),px)*min(1.,.02/px));vec2 h=dd-vec2(.13,-.03);float hh=bx(h,vec2(.070,.030),.012);al*=1.-.40*cov(hh,px);al=mix(al,vec3(.58),cov(bx(h,vec2(.055,.010),.006),px)*min(1.,.02/px));al=mix(al,coral,ln(bx(dd-vec2(.13,-.13),vec2(.05,.018),.004),.003,px)*.8);
    float dw=length((dd-vec2(0.,.165))/vec2(.046,.066))-1.;al=mix(al,vec3(.42),cov((dw-.22)*.055,px));float gi=cov(dw*.055,px);em+=gi*(vec3(.42,.28,.16)*.6+env(reflect(-vw,normalize(mat3(uM)*n)),0.)*.10);al*=1.-gi;glass=gi;}}
  // two rows of windows: a rubber ring, a deep frame, a blind at its own height, behind it the warm empty cabin
  {float up=step(.55,L.y),y0=up>.5?1.02:.09,z0=up>.5?-9.33:-11.2,z1=up>.5?6.93:9.33;const float P_=.2667;float zz=L.z/P_,wi=floor(zz);vec2 p=vec2((fract(zz)-.5)*P_,(L.y-y0)/sn);
   if(L.z>z0&&L.z<z1&&win>.5&&abs(p.y)<.2){float d=bx(p,vec2(.066,.098),.052);al=mix(al,vec3(.66,.67,.69),cov(d-.022,px)*.8);al*=1.-.35*ln(d-.022,.003,px);al=mix(al,vec3(.035),cov(d-.006,px));float in_=cov(d,px)*smoothstep(.20,.09,px);
    if(in_>0.){float s=wi+(sg>0.?0.:300.)+up*700.;vec3 k=vec3(h11(s*1.37+2.),h11(s*2.71+7.),h11(s*3.33+4.)),dd=-v,tu=normalize(vec3(-n.y*sign(n.x),abs(n.x),0.));tu*=sign(tu.y);float dn=max(-dot(dd,n),.10);vec2 q=p+vec2(dd.z,dot(dd,tu))/dn*.050;   // where the ray passes the inner pane, 10 cm behind the skin
     float e=bx(q,vec2(.054,.084),.044);vec3 day=uHor*.55+uSky*.30+uSunC*.10*max(dot(n,S),0.),c;float bl=k.z>.52?.084-.168*h11(s*5.1):9.;
     float ins_=cov(e,px);vec3 w0=vec3(.56,.54,.50)*day*(.45+.55*smoothstep(.06,.0,e))+vec3(.10,.065,.035);c=w0*(q.y>0.?.75:1.10);
     if(ins_>0.){vec3 cb=cabin(vec2(q.y,L.z+q.x-p.x),dd,up>.5?2.05:2.6);cb+=k.x>.80?vec3(.55,.40,.22)*smoothstep(.06,.0,length(q-vec2(.01,.05))):vec3(0.);vec3 bd=vec3(.60,.58,.53)*day*(1.-.14*ln((fract(q.y/.021)-.5)*.021,.004,px))+vec3(.05,.035,.02);bd*=mix(.55,1.,smoothstep(0.,.014,q.y-bl));cb=mix(cb,bd,cov(bl-q.y,px)*step(bl,5.));c=mix(c,cb,ins_);}
     c*=.70+.30*smoothstep(0.,-.018,d);float fr=.045+.95*pow(1.-max(dot(n,v),0.),5.);c=c*(1.-fr)*.92+env(reflect(-vw,normalize(mat3(uM)*(n+vec3(0.,(k.x-.5)*.03,(k.y-.5)*.03)))),0.)*fr*1.6;
     em=mix(em,c,in_);al*=1.-in_;glass=max(glass,in_);}}}
  // radome: its joint, thin strips that lead lightning away
  if(L.z<-11.1){float rz=L.z+13.98-.10*n.y;al*=1.-.55*ln(rz,.0035,pz);al*=1.-.30*rivet(a*R,rz-.022,.030,.0055,pa,pz);if(rz<0.){float s6=(abs(fract(a/PI2*8.+.5)-.5))*PI2/8.*max(R*.8,.05);al=mix(al,vec3(.50,.49,.47),ln(s6,.006,pa)*.7*smoothstep(-14.9,-14.7,L.z));}
   // cockpit: three panes on each side in dark sealed frames; behind them the shaded room, the glow of the instruments on its ceiling, the back of the seats
   float ph=atan(L.x,-(L.z+11.35)),an=abs(ph),y=L.y;vec2 q=vec2(an,y-.02*an);float rA=length(vec2(L.x,L.z+11.35));
   vec2 k1=vec2((an-.285)*rA,(y-.735+.03*an)/max(sn,.45)),k2=vec2((an-.765)*rA,(y-.735-.02*(an-.7))/max(sn,.45)),k3=vec2((an-1.115)*rA,(y-.755)/max(sn,.45));
   float d1=bx(k1-vec2(k1.y*.10,0.),vec2(.235*rA,.215),.055),d2=bx(k2-vec2(k2.y*.16,0.),vec2(.185*rA,.205-.02*k2.x),.060),d3=bx(k3-vec2(k3.y*.30,0.),vec2(.115*rA,.165),.060),d=min(d1,min(d2,d3)),ps=max(px*.8,1e-5);
   float all=bx(vec2((an-.63)*rA,(y-.735)/max(sn,.45)),vec2(.665*rA,.270),.10);al=mix(al,vec3(.028,.030,.034),cov(all,ps));al*=1.-.4*ln(all-.012,.003,ps);al=mix(al,vec3(.16,.165,.17),cov(d-.016,ps)*cov(all,ps));al*=1.-.4*rivet((d1<d2?k1:k2).x,d-.030,.040,.006,ps,ps)*cov(all,ps);
   float g=cov(d,ps);if(g>0.){vec3 dd=-v;float t=.75/max(abs(dd.z)+abs(dd.x),.25);vec3 I=L+dd*t;vec3 c=vec3(.020,.023,.030)+uHor*.030;c=mix(c,vec3(.060,.066,.080)*(1.+.8*smoothstep(-.3,.3,I.x*sg)),smoothstep(.86,1.02,I.y));   // ceiling panel
     float sh=bx(vec2(abs(I.x)-.30,I.y-.42),vec2(.13,.22),.08);c=mix(c,vec3(.10,.085,.070),smoothstep(.03,-.03,sh)*.8);c+=vec3(.10,.22,.26)*.55*smoothstep(.62,.50,I.y)*smoothstep(.25,.45,I.y);c+=vec3(.55,.32,.12)*.35*smoothstep(.02,.0,abs(I.y-.97))*step(.3,fract(I.x*7.));
     float dash=smoothstep(.0,-.02,(d1<d2?k1.y:k2.y)+.150);c=mix(c,vec3(.022),dash*.9);float fr=.05+.95*pow(1.-max(dot(n,v),0.),5.);c+=env(reflect(-vw,normalize(mat3(uM)*n)),0.)*fr*1.35;c*=.55+.45*smoothstep(0.,-.030,d);em=mix(em,c,g);al*=1.-g;glass=max(glass,g);}}
  sun*=1.-onWing(L+n*.02,S,1.,t_);ao*=1.-.40*exp(-pow((L.y+.80)/.30,2.))*smoothstep(-5.4,-3.6,L.z)*smoothstep(3.2,1.2,L.z);if(L.y<-.75)ao*=1.-.25*smoothstep(-5.,-3.,L.z)*smoothstep(3.4,1.4,L.z);
 }else if(m==1.||m==8.){float c=vU.x,x=abs(vU.y),ch=m==1.?wingC(min(x,15.)):mix(3.45,1.25,x/6.05),d=c*ch,px1=fw.x,pd=max(length(vec2(fw.z,fw.x*.7)),1e-5);al=vec3(.36,.38,.42);ro=.20;bool top=n.y>0.,wg=m==1.&&x>15.05;if(m==1.&&x>15.)ch=mix(1.35,.42,clamp((abs(L.y)-1.5)/1.95,0.,1.)),d=c*ch;
  // from the front: slats of bare metal, long planks of milled skin, plates of the spoilers, flaps and ailerons with dark gaps. All lengths in units
  float hg=m==1.?${HG}:.70,sl=m==1.?.115:.055,j=0.,gap=0.,lit=0.,nk=m==1.?5.:3.,pk=(c-sl)/(hg-sl)*nk,pi=floor(pk),pf=(.5-abs(fract(pk)-.5))*(hg-sl)*ch/nk;bool box=c>sl&&c<hg;
  float rx=m==1.?2.65:1.4,rq=x/rx+(box?.37*pi:0.),rf=(.5-abs(fract(rq)-.5))*rx,id=h11(floor(rq)*7.1+pi*3.3+(top?0.:50.));
  if(box&&!wg){al*=.92+.13*id;ro+=.08*(id-.5);j=max(ln(pf,.0030,pd),ln(rf,.0030,px1)*.8);al*=1.-.30*max(rivet(x,pf-.018,.032,.0058,px1,pd),rivet(x,pf-.040,.032,.0058,px1,pd))-.25*rivet(d,rf-.018,.032,.0058,pd,px1);
   {float rb=(fract(x/.62)-.5)*.62;al*=1.-.12*rivet(d,rb,.036,.005,pd,px1);nw.x+=(fract(x/.62)-.5)*.010*(top?1.:-1.);}}
  if(c<sl&&!wg){float k=smoothstep(.60,.72,c/sl);al=mix(vec3(.80,.81,.83),al,k*.6);mt=.85*(1.-k*.8);ro=mix(.10,.2,k);gap=.9*ln((fract(x/1.55+.2)-.5)*1.55,.005,px1);if(!top)gap=max(gap,.6*ln(c-.06,.001,pd/ch));}
  gap=max(gap,ln(d-sl*ch,.006,pd)*(wg?0.:1.));lit=ln(d-sl*ch-.016,.006,pd);
  gap=max(gap,ln(d-hg*ch,.010,pd)*(wg?0.:1.));lit=max(lit,ln(d-hg*ch-.024,.008,pd));
  if(m==1.&&!wg){float s1=min(min(abs(x-5.3),abs(x-10.4)),min(abs(x-13.6),abs(x-7.8)));if(c>hg){gap=max(gap,ln(s1,.009,px1));bool ail=x>10.4&&x<13.6;al*=ail?.95:1.;gap=max(gap,ail?0.:.8*ln(d-(hg+.115)*ch,.006,pd)*step(x,7.8));al*=1.-.15*rivet(x,d-hg*ch-.05,.032,.0058,px1,pd);
     // seen from above the flap's nose dives under the spoilers: a soft shade
     al*=1.-.30*smoothstep(.08,.0,d-hg*ch);}
   if(top&&x>2.6&&x<10.4&&c>.60&&c<hg){float w=1.3,k=floor((x-2.6)/w),e=(.5-abs(fract((x-2.6)/w)-.5))*w;al*=.965+.05*h11(k+3.);j=max(j,max(ln(e,.007,px1),ln(d-.60*ch,.005,pd)));vec2 hq=vec2(e-.22,d-.60*ch-.045);al*=1.-.55*cov(bx(hq,vec2(.022,.030),.01),pd)*min(1.,.025/pd);nw.z+=.012;}
   if(c>.975)al=mix(al,vec3(.55),.5);
   // where the crew looks for ice, and no foot goes behind the red line
   if(top){float wk=ln(d-.585*ch,.014,pd)*step(1.7,x)*step(x,4.7)*step(.35,fract(x*2.6));al=mix(al,coral,wk*.8);
    for(int i=0;i<3;i++){float fx=i==0?6.4:i==1?9.1:11.9;vec2 q=vec2(x-fx,d-.36*wingC(fx));al*=1.-.55*ln(length(q)-.070,.0045,pd);al*=1.-.4*cov(length(q)-.012,pd)*min(1.,.02/pd);al*=1.-.16*exp(-abs(q.x)/.05)*smoothstep(0.,.1,q.y)*exp(-max(q.y,0.)*1.2);}}   // caps of the tanks with the trace of what ran over
   else{vec2 ov=vec2((fract(x/.62)-.5)*.62,d-.37*ch);float od=(length(ov/vec2(.10,.19))-1.)*.12;if(x>1.8&&x<13.){al*=1.-.55*ln(od,.0035,pd)-.20*rivet(atan(ov.y,ov.x)*.15,od+.018,.030,.005,pd,pd);al*=1.-.22*exp(-abs(ov.x+.02)/.035)*smoothstep(.15,.25,ov.y)*exp(-max(ov.y-.2,0.)*1.6)*step(.4,h11(floor(x/.62)*3.7));}}}   // hand holes of the tanks, streaks of fuel behind some of them
  if(wg){al=mix(gold,sea*1.2,smoothstep(15.18,15.22,x+max(0.,L.y-1.9)));vec2 q=vec2(c-.5,(L.y-2.55)*1.);al=mix(al,gold*1.2,cov(length(q*vec2(ch,1.))-.20,px));if(c<.06){al=vec3(.76);mt=.85;}ro=.10;}
  // what the air has drawn over it: thin streaks from front to back, stains behind the joints, polished places
  if(!wg){float s1=fbm2(vec2(x*9.,c*1.6),4),s2=n2(vec2(x*33.,c*4.+7.)),k=smoothstep(.42,.78,s1*.70+s2*.30);al*=1.-(top?.12:.24)*k*smoothstep(.02,.3,c);ro+=.12*k;}
  if(m==1.){float so=smoothstep(.50,.05,abs(x-${EX.toFixed(2)}))*smoothstep(.15,.75,c)*(.4+.8*n2(vec2(x*13.,c*3.)));al*=1.-(top?.12:.34)*so;
   if(!wg){sun*=1.-onBody(L+n*.02,S,1.,t_);ao*=1.-.45*exp(-max(x-1.42,0.)*1.5)*(top?1.:.8);if(!top){ao*=1.-.35*smoothstep(1.3,.2,abs(x-${EX.toFixed(2)}))*smoothstep(.0,.1,c)*smoothstep(.6,.3,c);}}
   {float w1=n2(vec2(x*1.9,d*1.3))-.5,w2=n2(vec2(x*5.3+5.,d*4.1))-.5;nw+=vec3(.012*w1+.006*w2,0.,.014*w1+.008*w2+(box?.012*(id-.5):0.));}}
  al*=1.-.60*j;al*=1.-.90*gap;al*=1.+.22*lit;mt*=1.-gap;
 }else if(m==2.){// lip of bare metal, polished by rain and ice, two seams
  al=vec3(.80,.80,.82);mt=1.;ro=.13;float an=vU.x*PI2,w=n2(vec2(an*7.,L.z*9.))-.5;nw=vec3(cos(an),-sin(an),0.)*w*.03;al*=1.-.5*ln((fract(vU.x*3.+.1)-.5)*1.9,.004,px);al*=.96+.08*n2(vec2(an*30.,L.z*3.));
 }else if(m==3.){float X=L.x-sg*${EX.toFixed(2)},Y=L.y-(${EY.toFixed(2)}),an=atan(X,Y),r=length(vec2(X,Y)),w=an*r,aw=abs(an);al=sea*1.15;ro=.075;
  // cowls: a golden ring, joints, hinges above, latches along the keel, a round door for the oil, grille, the maker's sign
  al=mix(al,gold,cov(abs(L.z+2.62)-.045,pz)*min(1.,.05/pz));float j=max(max(ln(L.z+3.92,.0045,pz),ln(L.z+2.20,.0045,pz)),max(ln((aw-3.02)*r,.0040,pa),ln((aw-.42)*r,.0040,pa)*step(-4.9,L.z)));if(L.z>-3.92)j=max(j,ln((aw-1.72)*r,.003,pa));j=max(j,ln(L.z+5.10,.0025,pz));
  float e=min(abs(L.z+3.92),min(abs(L.z+2.20),abs(L.z+5.10)));al*=1.+.55*max(rivet(w,e-.020,.030,.0055,pa,pz),rivet(w,e-.044,.030,.0055,pa,pz))+.5*rivet(L.z,abs((aw-3.02)*r)-.022,.030,.0055,pz,pa);
  al=mix(al,vec3(.55),cov(bx(vec2((fract((L.z+4.9)/.42)-.5)*.42,(aw-3.02)*r),vec2(.045,.014),.006),px)*step(L.z,-2.3)*step(-4.9,L.z)*min(1.,.02/px));   // latches
  {vec2 q=vec2(L.z+4.50,aw*r-1.02);float d=bx(q,vec2(.095,.070),.03);al*=1.-.55*ln(d,.0035,px);al=mix(al,vec3(.55),cov(bx(q-vec2(.05,0.),vec2(.014,.010),.004),px));q=vec2(L.z+4.40,aw*r-1.95);d=bx(q,vec2(.13,.075),.02);al*=1.-.55*ln(d,.0035,px)-.7*cov(d+.012,px)*ln((fract(q.x/.030)-.5)*.030,.007,px);q=vec2(L.z+3.0,aw*r-2.3);al*=1.-.6*ln(length(q)-.075,.0035,px);}
  {vec2 q=vec2(L.z+3.25,aw*r-1.02);float k=abs(length(q)-.17)-.020;k=min(k,max(abs(q.y+.055*sin(q.x*19.))-.018,abs(q.x)-.155));al=mix(al,vec3(.78),cov(k,px)*min(1.,.03/px));}
  al*=1.-.60*j;float g=fbm2(vec2(w*7.,L.z*.8),4),bz=L.z+3.92,st=smoothstep(.5,.95,n2(vec2(w*24.,3.)))*step(0.,bz)*exp(-bz*1.6);al=mix(al,vec3(.055,.050,.045),(.30*smoothstep(.45,.75,g)*smoothstep(-5.3,-2.2,L.z)+.22*st)*(.35+.65*smoothstep(.6,2.8,aw)));ro+=.10*smoothstep(.45,.75,g);
  float te=smoothstep(-2.10,-2.05,L.z);al=mix(al,vec3(.42,.42,.44),te*.92);mt=te*.6;ro+=te*.16;
  {vec3 T=vec3(cos(an),-sin(an),0.);float w1=n2(vec2(w*1.6,L.z*1.2))-.5,w2=n2(vec2(w*5.,L.z*4.))-.5;nw+=T*(w1*.022+w2*.009);nw.z+=w1*.014+w2*.010+sign(L.z+3.92)*.10*smoothstep(.016,.0,abs(L.z+3.92))*smoothstep(.010,.003,pz);}
  sun*=1.-onWing(L+n*.02,S,1.,t_);sun*=1.-onBody(L,S,1.,t_);ao*=1.-.35*smoothstep(.9,.0,abs(an))*smoothstep(-4.6,-3.0,L.z);
 }else if(m==11.){// the core behind the fan: metal that the heat has coloured, straw, brown and blue in rings
  float X=L.x-sg*${EX.toFixed(2)},Y=L.y-(${EY.toFixed(2)}),an=atan(X,Y),r=length(vec2(X,Y)),t=smoothstep(-2.6,-.5,L.z)+.10*(fbm2(vec2(an*3.,L.z*3.),3)-.5);if(L.z>9.){t=.35+.5*smoothstep(15.0,15.1,L.z);an=0.;}al=mix(vec3(.62,.60,.57),vec3(.52,.44,.33),smoothstep(.25,.50,t));al=mix(al,vec3(.34,.26,.25),smoothstep(.50,.66,t));al=mix(al,vec3(.22,.27,.38),smoothstep(.66,.85,t));mt=.94;ro=.19;
  al*=1.-.55*ln((fract(L.z*3.1)-.5)/3.1,.0035,pz);al*=1.-.4*ln((fract(an*12./PI2)-.5)*PI2/12.*r,.003,pa);al*=1.-.3*rivet(an*r,abs((fract(L.z*3.1)-.5)/3.1)-.016,.028,.005,pa,pz);al*=1.-.25*smoothstep(.4,.8,fbm2(vec2(an*9.,L.z*1.4),3));nw=vec3(cos(an),-sin(an),0.)*(n2(vec2(an*8.,L.z*2.))-.5)*.05;
  if(L.z<9.){ao*=.35+.65*smoothstep(-2.4,-1.5,L.z);ins=smoothstep(-1.5,-2.3,L.z)*.7;em=vec3(1.,.30,.07)*.05*smoothstep(.45,.10,r)*smoothstep(-1.2,-1.9,L.z);}
 }else if(m==4.){// a blade of the fan: dark woven carbon under clear paint, the front edge sheathed in bright titanium
  float u=vU.x,q=vU.y;al=vec3(.026,.030,.040)*(1.+.25*(n2(vec2(u*9.,q*30.))-.5));ro=.24;float k=1.-smoothstep(.09+.05*q,.11+.05*q+fwidth(u),u);k=max(k,smoothstep(.965,.975,q));al=mix(al,vec3(.70,.69,.68),k);mt=k*.95;ro=mix(ro,.12,k);al*=1.-.35*smoothstep(.10,.55,u)*smoothstep(.25,.0,q);ao=mix(.35,.95,smoothstep(0.,.8,q))*mix(1.,.45,smoothstep(.55,1.,u));ins=.80;
 }else if(m==5.){// the spinner with its white comma, so that one sees from outside that it turns
  float u=vU.x,q=vU.y;al=vec3(.045,.050,.060);ro=.12;float s=abs(fract(u-q*1.45+.5)-.5)*PI2*mix(.25,.02,q),w=.026*smoothstep(.97,.80,q)*smoothstep(.02,.40,q);al=mix(al,vec3(.78),cov(s-w,px)*step(.002,w));al*=1.-.5*ln((q-.16)*.6,.004,px);ao=.85;ins=.35;
 }else if(m==14.){// behind the fan: the ring of standing vanes, half in the dark
  vec2 d=vec2(L.x-sg*${EX.toFixed(2)},L.y-(${EY.toFixed(2)}));float r=length(d),a=atan(d.y,d.x),b=abs(fract(a*44./PI2+r*.5)-.5)*2.,w=fwidth(a*44./PI2);al=mix(vec3(.012),vec3(.24,.25,.27),mix(.42,smoothstep(.45,.75,b),smoothstep(1.,.3,w)))*smoothstep(.18,.8,r);ro=.4;mt=.4;ao=.32;ins=.95;em=vec3(.9,.42,.18)*.012*smoothstep(.55,.2,r);
 }else if(m==6.){// deep inside: soot, the breath of the fire
  float r=length(vec2(L.x-sg*${EX.toFixed(2)},L.y-(${EY.toFixed(2)})));al=vec3(.085,.075,.070);mt=.5;ro=.5;ao*=.40;ins=.9;if(r>.70){al=vec3(.30,.30,.31)*(1.-.35*ln((fract(L.z/.03)-.5)*.03,.006,pz));mt=.2;ro=.42;ao=mix(.35,.75,smoothstep(-2.7,-2.0,L.z));ins=.5;}if(r<.52)al=mix(al,vec3(.20,.17,.15),smoothstep(-1.5,-1.2,L.z)),em=vec3(1.,.27,.055)*(1.+2.4*uThr)*(.30*smoothstep(-1.45,-1.92,L.z)+.004)*(.8+.2*n2(vec2(uFr*.35,r*9.)));
 }else if(m==9.){// lining of the inlet: pierced sheets that swallow the sound, three seams, a ring where the blades run
  float an=vU.x*PI2;al=vec3(.40,.41,.43);ro=.34;al*=1.-.4*ln((fract(vU.x*3.+.1)-.5)*1.8,.005,px);al*=1.-.4*ln(L.z+5.38,.004,pz)-.5*ln(L.z+4.80,.006,pz);al*=1.-.30*rivet(an*.86,abs(fract(L.z/.03)-.5)*.03,.03,.009,pa,pz);if(L.z>-4.80)al=vec3(.13);ao=.40+.60*smoothstep(-4.5,-5.5,L.z);ins=.6*smoothstep(-5.6,-5.1,L.z);
 }else if(m==10.){bool fa=abs(L.x)<1.75&&L.z<5.9&&L.y<.2,py=!fa&&abs(abs(L.x)-${EX.toFixed(2)})<.2&&L.z<1.5;al=fa?livery(vec3(L.x,min(L.y,-.35),L.z),px):vec3(.40,.42,.46);ro=.16;if(py)al=mix(vec3(.60,.61,.63),vec3(.38,.38,.40),smoothstep(-3.2,-2.0,L.z)*smoothstep(-.6,-.9,L.y));
  float j;if(fa){float ax=abs(L.x);j=max(ln((fract(L.z/1.55)-.5)*1.55,.0035,pz),ln(ax-1.18,.0035,pa));   // doors of the wheels: a long pair, its middle joint, hinges
    if(L.y<-1.3){float d=bx(vec2(L.z-1.1,ax-.45),vec2(1.45,.44),.08);j=max(j,max(ln(d,.006,px),ln(ax,.005,pa)*step(d,0.)));al*=1.-.4*cov(bx(vec2((fract(L.z/.36)-.5)*.36,ax-.90),vec2(.05,.010),.005),px)*step(abs(L.z-1.1),1.5);}
    al*=1.-.25*rivet(L.x+L.y*.7,abs((fract(L.z/1.55)-.5)*1.55)-.020,.031,.0056,pa,pz);sun*=1.-onWing(L+n*.02,S,1.,t_);ao*=1.-.35*smoothstep(-1.0,-.70,L.y)*smoothstep(-5.6,-4.4,L.z)*smoothstep(3.4,2.0,L.z);}
   else{j=ln((fract(L.z/.62+.3)-.5)*.62,.0032,pz);if(py){j=max(j,ln(L.y+.95+.12*L.z,.003,pa)*step(L.z,-1.5));al*=1.-.3*rivet(L.y,abs((fract(L.z/.62+.3)-.5)*.62)-.018,.030,.0055,pa,pz);sun*=1.-onWing(L+n*.02,S,1.,t_);}else{j=max(j,ln((L.y-wingY(abs(L.x))+.30),.003,pa));ao*=.85;if(L.y<wingY(abs(L.x)))sun*=1.-onWing(L-vec3(0.,.02,0.),S,1.,t_);}}
  al*=1.-.55*j;float g=fbm2(vec2(L.z*.7,L.x*8.+L.y*5.),4);al*=1.-.30*smoothstep(.42,.74,g);ro+=.08*g;{float w1=n2(L.zx*1.7)-.5,w2=n2(L.zx*5.+L.y)-.5;nw=vec3(.012*w1,0.,.016*w1+.010*w2);}}
 else if(m==12.){al=vec3(.62,.63,.65);ro=.12;if(L.z<-12.){al=vec3(.60,.57,.52);mt=.9;ro=.2;}}
 else if(m==13.){al=vec3(.030);ro=.32;if(L.z>-10.)al=vec3(.10);}
 else if(m==7.){// the fin: deep blue, a golden sun over three waves
  al=sea;ro=.14;float h=L.y-1.2,z=L.z-10.4-h*.52;vec2 p=vec2(z-.55,h-2.75);float r=length(p);al=mix(al,gold*1.35,cov(r-.78,px));float wv=min(min(abs(p.y+.30-.10*sin(p.x*4.2)),abs(p.y+.62-.10*sin(p.x*4.2+.9))),abs(p.y+.94-.10*sin(p.x*4.2+1.8)))-.060;al=mix(al,sea,cov(wv-.02,px)*cov(r-.82,px));al=mix(al,vec3(.80),cov(wv+.02,px)*cov(abs(p.x)-1.15,px)*step(p.y,-.18));al=mix(al,coral,cov(abs(h-.42-z*.10)-.05,px));
  float c=vU.x,ch=mix(5.2,1.3,clamp((L.y-1.35)/5.6,0.,1.)),d=c*ch;float gp=ln(d-.68*ch,.009,pz),hh=min(abs(L.y-3.95),abs(L.y-1.75));if(c>.68)gp=max(gp,ln(hh,.007,fw.y));float j=max(ln((fract(L.y/1.10+.2)-.5)*1.10,.003,fw.y),ln(d-.36*ch,.003,pz))*step(c,.68);al*=1.+.5*max(rivet(d,abs((fract(L.y/1.10+.2)-.5)*1.10)-.018,.031,.0056,pz,fw.y),rivet(L.y,d-.68*ch+.030,.031,.0056,fw.y,pz))*step(c,.68);al*=1.-.55*j-.85*gp;al*=1.+.25*ln(d-.68*ch-.020,.006,pz);
  float g=fbm2(vec2(L.y*6.,L.z*.8),4);al*=1.-.22*smoothstep(.45,.75,g);ro+=.10*g;if(c<.045){al=vec3(.74);mt=.88;ro=.12;}{float w1=n2(L.zy*1.6)-.5,w2=n2(L.zy*5.)-.5;nw=vec3(0.,.016*w1+.007*w2,.018*w1+.008*w2);}}
 // the cloud has left it wet: a thin film that darkens and smooths, threads of water that run backwards, small drops that the air pushes along
 if(uWet>.003&&m!=4.&&m!=6.&&m!=11.&&m!=14.&&glass<.9||uWet>.003&&glass>.0){float w=uWet;vec2 q=m==0.?vec2(vU.x*9.4,L.z):m==1.||m==8.||m==10.?vec2(L.x+L.y*.4,L.z):vec2(L.x*.7+L.y,L.z);
  float f1=n2(vec2(q.x*16.,q.y*1.1-uFr*.05)),th=smoothstep(.60,.80,f1)*w;ro=mix(ro,ro*.45,w*(.55+.45*f1)*(1.-mt));al*=1.-.10*w-.06*th;nw.x+=(n2(vec2(q.x*16.+.35,q.y*1.1-uFr*.05))-f1)*.05*w;
  float ce=.034,fa=smoothstep(.17,.07,px/ce);if(fa>0.){for(int i=0;i<2;i++){float k=1.+float(i)*.72;vec2 g=q*k/ce+float(i)*7.3;float col=h11(floor(g.x)+float(i)*31.);g.y=g.y*.62-uFr*(.02+.05*col)*k;vec2 id=floor(g),fq=fract(g)-.5;float a=h12(id+3.1),b=h12(id*1.7+9.);vec2 o=(vec2(a,b)-.5)*.5;float R=.07+.27*h12(id+17.)*h12(id+5.),e=length((fq-o)*vec2(1.,1.25))/R;if(e<1.&&b<w*.62){float z=sqrt(1.-e*e);vec2 t=(fq-o)/R*fa;nw+=vec3(t.x*.55,t.x*.0,t.y*.55)*smoothstep(1.,.75,e);ro=mix(ro,.02,fa);al*=1.-.22*fa*(1.-z);em+=uSunC*.05*fa*smoothstep(.45,.2,length((fq-o)/R-vec2(-.35,-.35)))*max(dot(n,S),0.);}}}}
 // light: sun, the sky above, the bright deck below; a clear coat that mirrors
 n=normalize(n+nw);vec3 N=normalize(mat3(uM)*n);
 // inside the inlet and the nozzle the sun and the mirrored sky only come in through the opening
 if(m==4.||m==5.||m==9.||m==14.||m==6.||m==11.&&L.z<9.){vec2 c=L.xy-vec2(sg*${EX.toFixed(2)},${EY.toFixed(2)});bool fr=m!=6.&&m!=11.;float z0=fr?-5.62:-1.92,s=fr?-1.:1.;if((L.z-z0)*s<0.){float t=(z0-L.z)/S.z;sun*=S.z*s>0.?smoothstep(.95,.85,length(c+S.xy*t)):0.;}}
 float nl=max(dot(N,uSun),0.)*sun,up=N.y*.5+.5,nv=max(dot(N,vw),0.);
 vec3 amb=mix(mix(uGnd*ROSE*1.05+uSunC*.04,uHor*vec3(.74,.76,.86),smoothstep(0.,.5,up)),uSky*vec3(.62,.84,1.16),smoothstep(.42,.90,up)),c=al*(1.-mt)*(uSunC*nl*.74+amb*.62*ao);
 // where the skin turns away within a point of the picture its mirror would make a string of dots along every rim: there it is dull
 float cv=smoothstep(.75,.15,length(fwidth(N)))*smoothstep(.17,.05,px);
 if((m==1.||m==8.)&&vU.x<.12||m==7.&&vU.x<.05)mt*=mix(.25,1.,cv);
 vec3 R=reflect(-vw,N),r=R*mat3(uM),rf=env(R,ro);
 // it mirrors itself: the wing in the flank and in the cowls, the white fuselage in the wing and in the engine
 if(px<.09){float t,k;if(m!=1.&&m!=8.&&m!=7.){k=onWing(L+n*.02,r,1.+ro*8.,t);rf=mix(rf,(r.y<0.?vec3(.30,.32,.36)*(uSunC*max(uSun.y,0.)*.6+uSky*.6+uHor*.2):vec3(.30,.31,.34)*(uGnd*ROSE+uSunC*.03)),k*.92);}
  if(m!=0.&&m!=7.&&!(m==10.&&abs(L.x)<1.75)&&m!=12.&&m!=13.){k=onBody(L,r,1.+ro*10.,t);float hy=L.y+r.y*t;vec3 bn=vec3(sg,0.,0.);rf=mix(rf,mix(vec3(.34,.37,.42)*(uGnd*ROSE*.9+uHor*.2),vec3(.60,.61,.63)*(uHor*.62+uSunC*.74*max(dot(bn,S),0.)),smoothstep(-1.1,-.3,hy)),k*.95);}}
 // beside a sunlit bank of cloud the coloured cowls take its light: in their own shade they mirrored nothing but the blue of the sky, the same as the sea behind them, and looked like glass
 if(uBnk>0.&&m==3.){c+=al*(1.-mt)*uBnk*ao*(uSunC*.21+uHor*.20)*(.60+.50*N.y);rf=mix(rf,uHor*al*1.2,uBnk*.85);}
 if(ins>0.){float open=smoothstep(.2,.9,(m==11.||m==6.?r.z:-r.z));rf*=mix(1.,.06+.94*open,ins);}
 float cc=m==3.?.10:m==0.?.12:m==7.||m==1.&&L.y>1.7?.050:m==4.?.035:.070;cc+=.05*uWet*(1.-mt);float F=mix(cc,1.,pow(1.-nv,m==0.?4.2:m==7.||m==3.||m==1.&&L.y>1.7?5.6:4.8)*(1.-ro)*(m==7.?.50:.80)*cv);vec3 sp=mix(vec3(F),al*(F*.4+.75),mt);c+=rf*sp*ao*(1.-glass);
 vec3 H=normalize(uSun+vw);float nh=max(dot(N,H),0.),pw=mix(1100.,60.,smoothstep(.02,.4,ro));c+=uSunC*sp*pow(nh,pw)*(pw*.022+1.)*step(0.,dot(N,uSun))*2.2*mix(.12,1.,cv)*sun*(1.-glass*.5);
 // the sun runs along everything round as the airliner draws past: the plates are a little uneven, so its glint is drawn out lengthwise
 if(m==0.||m==3.){vec3 A=normalize(uM[2].xyz);float hz=dot(H,A);vec3 Np=normalize(N-A*dot(N,A)),Hp=normalize(H-A*hz);float g=exp(-hz*hz/.045),q=max(dot(Np,Hp),0.);c+=uSunC*g*(pow(q,700.)*3.2+pow(q,60.)*.055)*(1.-glass)*smoothstep(-.05,.10,dot(N,uSun))*ao*sun;}
 // the bright sheet below lights the belly and the undersides: its blue does not melt into the sea
 if(m==0.||m==3.||m==10.||m==1.||m==8.){float dn=smoothstep(.25,-.65,N.y);c+=uGnd*ROSE*dn*ao*(al*.70+.035+.20*pow(1.-nv,2.2))*(1.-glass)*(m==1.||m==8.?.55:m==3.?1.-.75*uBnk:1.);}
 c+=em;c=mix(c,uHor*.92,airH(D));
 // a rim seen edge-on or far off may not be brighter than white: smoothed against the dark sky it would stand as a row of dots or as teeth
 float cp=mix(.74,m==1.||m==8.?5.:12.,smoothstep(.10,.45,nv)*smoothstep(.10,.03,px)*cv),mx=max(c.r,max(c.g,c.b));c*=min(1.,cp/max(mx,1e-3));float fv=fgV(D);oC=vec4(c,1.)*fv;oV=vec4(mix(velOf(vW,vS),uVm.xy,uVm.z),D,1.)*fv;}`;
 return{EX,EY,HG,wy,wl,wc,skin,TOP,BOT,WID,MID,curve,build,G_BEND,VS,FS};})();
