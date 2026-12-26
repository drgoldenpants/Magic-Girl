// ---------- the one flight only: where the railway line enters the hill at the far end of the viaduct (shot I and the flight over the treetops) ----------
// The hill reaches the height of the rails at z -228; from there the line lies in a short cutting between walls of stone and goes into a tunnel at z -244. Measured from the middle of the line,
// which bends to the left (iCurve); y from the rail top. The land is left open over the cutting (LINEEND.cut, 36_train.js and 38l_canopy.js), the hill above the portal is wooded (LINEEND.trees).
const LINEEND=(()=>{const ZF=-244,ZA=-223,HW=3.4,RW=2.7,YS=3.6,YT=8.0;let P=null,mesh=null;
 const ground=(x,z)=>SCENES.I.H(iCurve(z)+x,z)-10;
 function build(){const v=[],ix=[],R=rng(2447);
  // one flat piece: four corners in turn, normal, [kind, light at the corners]
  const quad=(a,b,c,d,n,m,l=[1,1,1,1])=>{const o=v.length/8;[a,b,c,d].forEach((p,i)=>v.push(...p,...n,m,l[i]));ix.push(o,o+1,o+2,o,o+2,o+3);};
  const box=(x0,x1,y0,y1,z0,z1,m,l=1)=>{const L=[l,l,l,l];quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],m,L);quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],m,L);quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],m,L);quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],m,L);quad([x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1],[0,-1,0],m,L.map(q=>q*.5));};
  const N=22,arc=i=>{const a=PI*i/N;return[-cos(a)*RW,YS+sin(a)*RW];};
  // the face with its round opening
  for(const s of[-1,1])quad([s*RW,-1,ZF],[s*8,-1,ZF],[s*8,YS,ZF],[s*RW,YS,ZF],[0,0,1],0,[.55,.8,1,.8]);
  for(let i=0;i<N;i++){const[a,b]=arc(i),[c,d]=arc(i+1);quad([a,b,ZF],[c,d,ZF],[c,YT,ZF],[a,YT,ZF],[0,0,1],0);}
  for(const s of[-1,1])quad([s*RW,YS,ZF],[s*8,YS,ZF],[s*8,YT,ZF],[s*RW,YT,ZF],[0,0,1],0);
  // ring of wedge stones, the keystone larger
  for(let i=0;i<17;i++){const k=i===8,a=PI*i/17+.012,b=PI*(i+1)/17-.012,r0=RW-.03,r1=RW+(k?.98:i%2?.62:.74),t=ZF+(k?.30:.16+.03*R()),q=(r,a)=>[-cos(a)*r,YS+sin(a)*r],A=q(r0,a),B=q(r0,b),C=q(r1,b),D_=q(r1,a),l=.92+.16*R(),L=[l,l,l,l];quad([...A,t],[...B,t],[...C,t],[...D_,t],[0,0,1],1,L);const m=(a+b)/2;quad([...D_,t],[...C,t],[...C,ZF],[...D_,ZF],[-cos(m),sin(m),0],1,L);quad([...A,ZF],[...B,ZF],[...B,t],[...A,t],[cos(m),-sin(m),0],1,L.map(q=>q*.45));}
  for(const s of[-1,1]){for(let i=0;i<8;i++){const y=-1+i*(YS+1)/8;box(min(s*(RW-.03),s*(RW+(i%2?.55:.80))),max(s*(RW-.03),s*(RW+(i%2?.55:.80))),y+.02,y+(YS+1)/8-.02,ZF,ZF+.16,1,.9+.15*R());}
   // pillars beside it
   box(s<0?-5.1:4.2,s<0?-4.2:5.1,-1,YT+.45,ZF-.4,ZF+.42,1);box(s<0?-5.25:4.05,s<0?-4.05:5.25,YT+.45,YT+.72,ZF-.5,ZF+.56,2);}
  // a ledge under the parapet and the coping
  box(-8,8,YT-.95,YT-.75,ZF,ZF+.20,2);for(let i=0;i<16;i++)box(-8+i+.015,-7+i-.015,YT,YT+.26+.02*R(),ZF-.75,ZF+.14,2,.9+.2*R());box(-8,8,YT-2,YT,ZF-.7,ZF-.65,0);
  // the vault, darker with every metre
  {const M_=12,D_=i=>20*Math.pow(i/M_,1.5),l=d=>.62*exp(-d/2.6)+.006;for(let j=0;j<M_;j++){const a=D_(j),b=D_(j+1),p=i=>i<0?[-RW,-1]:i>N?[RW,-1]:arc(i);for(let i=-1;i<=N;i++){const A=p(i),B=p(i+1),m=PI*(i+.5)/N,n=i<0?[1,0,0]:i===N?[-1,0,0]:[cos(m),-sin(m),0];quad([...A,ZF-a],[...B,ZF-a],[...B,ZF-b],[...A,ZF-b],n,0,[l(a),l(a),l(b),l(b)]);}
    quad([-RW,-.60,ZF-a],[RW,-.60,ZF-a],[RW,-.60,ZF-b],[-RW,-.60,ZF-b],[0,1,0],3,[l(a),l(a),l(b),l(b)]);}
   quad([-RW,-1,ZF-20],[RW,-1,ZF-20],[RW,YS+RW,ZF-20],[-RW,YS+RW,ZF-20],[0,0,1],4);}
  // the cutting: walls that rise with the hill, in steps, with coping stones
  const n=9,dz=(ZA-ZF)/n;for(const s of[-1,1])for(let i=0;i<n;i++){const a=ZF+i*dz,b=a+dz,top=max(.35,.55+max(ground(s*(HW+.5),a),ground(s*(HW+.5),b),ground(s*(HW+1.4),(a+b)/2))),x0=min(s*HW,s*(HW+.85)),x1=max(s*HW,s*(HW+.85));
   quad([s*HW,-1,a],[s*HW,-1,b],[s*HW,top,b],[s*HW,top,a],[-s,0,0],0,[.45,.45,1,1]);quad([s*(HW+.85),-6,a],[s*(HW+.85),-6,b],[s*(HW+.85),top,b],[s*(HW+.85),top,a],[s,0,0],0);quad([x0,-1,b],[x1,-1,b],[x1,top,b],[x0,top,b],[0,0,1],0);
   for(let k=0;k<2;k++)box(x0-.08,x1+.08,top,top+.20+.03*R(),a+k*dz/2+.012,a+(k+1)*dz/2-.012,2,.9+.2*R());}
  // the bed of the line, gutters beside it, and the pier on which the viaduct ends
  quad([-HW,-.60,ZF],[HW,-.60,ZF],[HW,-.60,ZA],[-HW,-.60,ZA],[0,1,0],3,[.6,.6,1,1]);
  box(-HW-.85,HW+.85,-14,-.60,ZA-3,ZA+.35,0);box(-HW-1.0,HW+1.0,-.60,-.32,ZA-.55,ZA+.5,2);
  return new Mesh(new Float32Array(v),[3,3,2],new Uint32Array(ix));}
 const VS=()=>`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aA;uniform mat4 uVP,uPVP;uniform float uSh,uShP;uniform vec3 uEye;out vec3 vP,vN,vW;out vec2 vA;out vec4 vC,vPC;out float vD;
void main(){vec3 p=aP;vW=p;float q=max(0.,-p.z-90.);p.x-=2.7e-4*q*q;vec3 w=p+vec3(0.,0.,uSh);vP=w;vN=aN;vA=aA;vD=length(w-uEye);vC=uVP*vec4(w,1.);vPC=uPVP*vec4(p+vec3(0.,0.,uShP),1.);gl_Position=vC;}`;
 const FS=()=>G_IM+G_IV+`in vec3 vP,vN,vW;in vec2 vA;in vec4 vC,vPC;in float vD;uniform vec3 uEye;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){int m=int(vA.x+.5);vec3 n=normalize(vN),v=normalize(uEye-vP);vec2 q=abs(n.x)>.7?vW.zy:abs(n.y)>.7?vW.xz:vW.xy;float px=max(length(dFdx(q)),length(dFdy(q)));
 // rough ashlar in courses, each stone with a tone of its own; joints fade before they get thinner than a picture point
 float cy=floor(q.y/.46),cx=(q.x+.43*mod(cy,2.)+.17*n2(vec2(cy*3.1,2.)))/.88,id=n2(vec2(floor(cx)*17.3,cy*9.7)),jt=min(min(fract(cx),1.-fract(cx))*.88,min(fract(q.y/.46),1.-fract(q.y/.46))*.46),jw=1.-smoothstep(.012,.035+px,jt);jw*=smoothstep(.22,.05,px);
 float g=n2(q*2.3)*.5+n2(q*7.1)*.3+n2(q*19.)*.2,big=n2(vW.xz*.31+vW.y*.4);vec3 a=mix(D(164.,154.,136.),D(218.,208.,188.),clamp(.55*g+.65*id-.05,0.,1.));
 if(m==0)a*=1.-.55*jw;else if(m==2)a=mix(D(178.,172.,158.),D(228.,222.,206.),g);else if(m==3)a=mix(D(70.,64.,58.),D(140.,130.,118.),n2(q*5.3)*.5+n2(q*13.)*.5);
 // rain and soot run down from ledge and coping; moss where it stays damp
 float run=smoothstep(.35,.8,n2(vec2(q.x*2.7,q.y*.22)))*.55;if(m!=3&&n.y<.5)a*=1.-.55*run;if(m!=3)a*=mix(1.,.60,smoothstep(2.4,.3,length(vec2(vW.x,(vW.y-7.1)*.8)))*step(vW.z,-243.));
 float mo=smoothstep(.50,.78,big*.6+g*.4+.22*max(n.y,0.)+.18*smoothstep(1.5,-1.,vW.y));if(m!=3||abs(vW.x)>2.4)a=mix(a,mix(D(46.,66.,30.),D(98.,122.,56.),g),mo*.6);
 float sh=1.;if(vW.z>-244.&&vW.y<7.5&&abs(vW.x)<3.45){/* the wall on the side of the sun shades the cutting */float s=sign(uSunD.x),k=(3.4*s-vW.x)/uSunD.x,z=vW.z+uSunD.z*k,y=vW.y+uSunD.y*k,t=mix(.8,7.4,clamp((-226.-z)/18.,0.,1.));sh=smoothstep(t-.25,t+.25,y);}
 float nl=max(dot(n,uSunD),0.)*sh,up=n.y*.5+.5;vec3 sky=mix(D(108.,112.,104.)*.45,D(196.,204.,216.),up);vec3 c=a*(uSunC*1.25*nl+sky*1.05)*vA.y;if(m==4)c=vec3(.002);
 float mm=.75*exp(-max(vP.y+50.,-12.)*.105)+max(0.,vD-120.)*.0012;oC=vec4(haze(c,vD,mm),1.);oV=vec4(vel(vC,vPC),vD,1.);}`;
 return{cut:()=>[ZF-.45,ZA,HW+.3,-.9],
  draw(base){mesh||=build();P||=new Prog('lineend',FS(),VS());P.use(base);mesh.draw();},
  // wood over the tunnel, where the strip along the line was kept free: young trees close to the parapet, tall ones behind
  trees(){const H=SCENES.I.H,R=rng(5113),L=[];for(let z=ZF-3.2;z>-275;z-=2.9)for(let x=-6;x<=6;x+=2.9){const u=R(),w=R(),e=R(),X=iCurve(z)+x+(R()-.5)*2.4,Z=z+(R()-.5)*2.4,T=H(X,Z),m=iMist(X,Z,T),far=sstep(ZF-3,ZF-14,Z),con=u<.35+.4*far,h=con?mix(6,17,far)*mix(.75,1.15,w):mix(4.5,11.5,far)*mix(.8,1.2,w);
    L.push([X,T-10-(con?.12:.32)*h,Z,h,con?floor(e*4.999):7+floor(e*2.999),con?.15+.3*w:.45+.35*w,.55+.5*w,m[0],con?mix(.95,1.2,e):mix(1.2,1.6,e),m[1],0,Math.hypot(X,Z+50)]);}return L;}};})();
