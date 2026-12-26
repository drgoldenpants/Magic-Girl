// ---------- where the high meadow breaks off to the misty valley, just before the viaduct (legs T and I, film pictures 430-500): boulders of pale stone, low thorn, long grass and flowers along the rim, and drifts of tall grass on the meadow she flies over ----------
// Everything stands on the land of 38h_alp.js; laid out in the land's axes (the line runs along z, x < 0 on her side), kept in those of world T. Her way at x -4.5 stays free.
//  RIM.shades() [x,z,w,len] in world T: what throws a shadow (38g_crossing.js lays them on the ground)   .draw(U) with the light and the camera of world T
const RIM=(()=>{
 const{sin,cos,hypot,abs}=Math,W_=(x,z)=>{const p=ALP.toT([x,0,z]);return[p[0],TAKEOFF.ground(p[0],p[2]),p[2]];},edge=x=>ALP.edge(x),
  // how ragged the rim is: 1 where things gather, 0 in the gaps between
  heap=x=>sstep(.40,.62,noise3(x/9,3.3,1.7)*.62+noise3(x/3.1,8.8,2.)*.38);
 let L=null,S=null;
 const plan=()=>L||=(()=>{const R=rng(8123),rock=[],bush=[];
  // the big ones that carry the rim where she passes: an outcrop in three steps, a lone block, one half over the edge; and the thorn between them
  for(const[x,d,q]of[[-10.6,.2,.62],[-12.4,-.9,.95],[-14.6,.5,1.25],[-16.4,-1.3,.9],[-21.5,.9,.8],[-26,-.6,1.55],[-28.6,.8,1.0],[-36,1.,1.3],[-44,-.4,1.7],[-47,1.4,.9],[-12.8,13,.55],[-19,21,.85],[-20.4,22.2,.4],[-27,31,1.1],[-15.5,37,.5]])rock.push([x,edge(x)+d,q,R()]);
  for(const[x,d,h,w]of[[-18.6,.6,1.35,1.25],[-20,-.3,1.0,1.1],[-23.6,.3,1.7,1.5],[-31.5,.4,1.9,1.7],[-33.6,1.2,1.3,1.3],[-40,.5,2.1,1.8],[-24,15,1.2,1.2],[-34,24,1.6,1.5]])bush.push([x,edge(x)+d,h,w]);
  for(let k=0;k<900&&rock.length<96;k++){const u=Math.pow(R(),1.25),x=-7.5-88*u,near=x>-13,z=edge(x)+(R()<.72?-1.2+4.4*R()*R():3+17*R()),r=near?.20+.16*R():.28+1.05*R()*R()*R()+.25*R();if(heap(x)<.35&&R()<.75||rock.some(q=>hypot(q[0]-x,q[1]-z)<(q[2]+r)*.8))continue;rock.push([x,z,r,R()]);
   // small ones lie round a big one
   if(r>.62)for(let i=0;i<3;i++){const a=R()*TAU,d=r*(1.2+.8*R());rock.push([x+cos(a)*d,z+sin(a)*d,r*(.22+.22*R()),R()]);}}
  for(let k=0;k<700&&bush.length<54;k++){const x=-10.5-84*Math.pow(R(),1.15),z=edge(x)+(R()<.7?-.8+3.4*R():3+15*R()),h=(x>-17?.55:.75)+(x>-17?.35:1.05)*R()*R();if(heap(x+4)<.45&&R()<.8||bush.some(q=>hypot(q[0]-x,q[1]-z)<1.5)||rock.some(q=>hypot(q[0]-x,q[1]-z)<q[2]+.4))continue;bush.push([x,z,h,h*(.75+.4*R())]);}
  return{rock,bush};})();
 // a boulder: a ball cut by planes, its beds nearly level, edges worn
 const stones=()=>{const v=[],ix=[],NU=26,NV=15;for(const[x,z,r,h]of plan().rock){const R=rng(floor(h*1e6)+7),P=W_(x,z),cut=[];for(let i=0;i<13;i++){const a=R()*TAU,y=i<3?.55+.4*R():(R()-.35)*1.1,l=Math.sqrt(max(1-min(y*y,.95),.05));cut.push([cos(a)*l,y,sin(a)*l,.62+.34*R()]);}
   const sx=1+.5*R(),sz=.8+.3*R(),sy=.62+.28*R(),ya=R()*TAU,ca=cos(ya),sa=sin(ya),pt=(u,w)=>{const a=u*TAU,b=(w-.5)*PI,d=[cos(b)*cos(a),sin(b),cos(b)*sin(a)];let q=1.02;for(const c of cut){const k=d[0]*c[0]+d[1]*c[1]+d[2]*c[2];if(k>.05){const m=c[3]/k;q=q+m-Math.log(Math.exp(q*14)+Math.exp(m*14))/14;q=min(q,1.05);}}
     q*=1+.10*(noise3(d[0]*2.6+h*50,d[1]*2.6,d[2]*2.6)-.5)+.07*(noise3(d[0]*7+h*90,d[1]*9,d[2]*7)-.5);const X=d[0]*q*r*sx,Y=d[1]*q*r*sy,Z=d[2]*q*r*sz;return[P[0]+ca*X+sa*Z,P[1]+Y+r*sy*.38,P[2]-sa*X+ca*Z];};
   const o=v.length/9;for(let j=0;j<=NV;j++)for(let i=0;i<=NU;i++){const u=i/NU,w=clamp(j/NV,.002,.998),e=.004,p=pt(u,w),a=pt(u+e,w),b=pt(u-e,w),c=pt(u,min(w+e,.999)),d=pt(u,max(w-e,.001));let n=V.norm(V.cross(V.sub(c,d),V.sub(a,b)));if(n[0]*(p[0]-P[0])+n[1]*(p[1]-P[1]-r*sy*.38)+n[2]*(p[2]-P[2])<0)n=V.mul(n,-1);v.push(...p,...n,(p[1]-P[1])/r,h,r);}
   for(let j=0;j<NV;j++)for(let i=0;i<NU;i++){const a=o+j*(NU+1)+i,b=a+NU+1;ix.push(a,b,a+1,a+1,b,b+1);}}
  return new Mesh(v,[3,3,3],ix);};
 const FS=()=>G_NOISE+G_D+G_CAM+G_TSKY+G_TLIT+`in vec3 vP,vN,vA;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
float hgt(vec3 p,float px){float a=smoothstep(.5,.12,px),b=smoothstep(.12,.03,px);vec3 q=p*vec3(1.,2.4,1.);return .16*(n2(q.xz*1.7+q.y*1.3)-.5)+.10*(n2(q.xy*3.9+q.z*2.1)-.5)*a+.045*(n2(q.zy*9.7+q.x*5.)-.5)*a+.018*(n2(q.xz*27.+q.y*19.)-.5)*b;}
void main(){vec3 n=normalize(vN),v=normalize(uEye-vP);float ds=length(uEye-vP),px=fwidth(vP.x)+fwidth(vP.y)+fwidth(vP.z),h=hgt(vP,px);vec3 sx=dFdx(vP),sy=dFdy(vP),r1=cross(sy,n),r2=cross(n,sx);float dt=dot(sx,r1);vec3 gd=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2);n=normalize(abs(dt)*n-gd*1.5+n*1e-9);
 // pale limestone: warm where it broke, grey where the rain runs, dark in the joints; lichen in spots, moss on its shoulders, turf at its foot
 float a=n2(vP.xz*1.3+vP.y*1.7+vA.y*40.),b=n2(vP.xy*4.1+vP.z*3.),c1=n2(vec2(dot(vP.xz,vec2(.7,.7))*6.,vP.y*1.1)),jo=smoothstep(.07,.015,abs(n2(vP.xz*1.1+vP.y*2.3+vA.y*17.)-.5));
 vec3 c=mix(vec3(150.,146.,136.),vec3(206.,198.,178.),a);c=mix(c,vec3(112.,112.,112.),.45*smoothstep(.55,.85,c1)*(1.-.5*n.y));c*=.78+.40*b;c*=1.-.5*jo;
 c=mix(c,vec3(196.,164.,78.),.75*smoothstep(.70,.80,n2(vP.xz*5.3+vP.y*4.+9.))*smoothstep(.2,.05,px));c=mix(c,vec3(226.,226.,214.),.6*smoothstep(.72,.82,n2(vP.zy*6.7+vP.x*5.+3.))*smoothstep(.2,.05,px));
 float mo=smoothstep(.45,.80,n.y*.75+.55*n2(vP.xz*2.3+5.)-.12)*smoothstep(.40,.62,n2(vP.xz*.9+vA.y*9.)+.12*vA.z),ft=smoothstep(.34,.02,vA.x+.30*(b-.5));vec3 g=mix(vec3(66.,96.,34.),vec3(134.,150.,62.),b);c=mix(c,g,max(.85*mo,.70*ft));
 float cl=clsun(vP),ao=mix(.42,1.,smoothstep(-.05,.55,vA.x))*(1.-.35*jo);vec3 bn=vec3(.10,.15,.05)*max(.5-.6*n.y,0.);
 vec3 col=D(c.r,c.g,c.b)*(SKYL*(.60+.40*n.y)*ao+SUNL*cl*max(dot(n,uSun),0.)*mix(.6,1.,ao)+bn);oC=vec4(haze(col,vP),1.);oV=vec4(velOf(vP,vec3(0.)),ds,1.);}`,
 VS_=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aA;uniform mat4 uVP;out vec3 vP,vN,vA;void main(){vP=aP;vN=aN;vA=aA;gl_Position=uVP*vec4(aP,1.);}`;
 const init=()=>S||=(()=>{const g=GLADE.grow(rng(7177));for(const[x,z,h,w]of plan().bush){const p=W_(x,z);GLADE.bush(g,p[0],p[2],h,w,x>-24?1:.7);}
  const stone=(x,z)=>plan().rock.some(q=>hypot(q[0]-x,q[1]-z)<q[2]*.8);
  // along the rim: thick at the very edge, thinner towards the meadow and down the first of the slope
  const along=GLADE.verge((o,s,r)=>{const x=-3.4-96*Math.pow(s,1.35),d=abs(o)-1.55,z=edge(x)+(o>0?-.6+d*.75:-.6-d*.16);if(o<0&&d>9||stone(x,z)||r&&heap(x)<.12&&hash1(x*9.1+z)>.55)return null;const p=W_(x,z);return[p[0],p[1],p[2],x>-9?.75:1.15+.75*heap(x)];},52000,5200),
  // drifts over the open meadow
  drift=GLADE.verge((o,s,r)=>{const x=-12-62*s,z=edge(x)+4+((abs(o)-1.55)/15)**.42*66*(o>0?1:.62),n=noise3(x/8.5,4.4,z/8.5)*.62+noise3(x/2.7,9.,z/2.7)*.38;if(n<.47||stone(x,z)||ALP.lawn(x,z)<.7)return null;const p=W_(x,z);return[p[0],p[1],p[2],mix(.7,1+1.5*sstep(.47,.66,n),sstep(-12,-21,x))];},76000,7600);
  return{p:new Prog('trim',FS(),VS_),stone:stones(),bush:GLADE.trees(g),grass:[along,drift]};})();
 return{plan,init,shades:()=>[...plan().rock.filter(q=>q[2]>.35).map(([x,z,r])=>[...W_(x,z),r*.95,r*5]),...plan().bush.map(([x,z,h,w])=>[...W_(x,z),w*.95,h*3.4])],
  draw(U){const c=ALP.toLand(U.uEye);if(hypot(c[0]+40,c[2]-70)>420)return;const s=init();gl.disable(gl.CULL_FACE);s.p.use(U);s.stone.draw();GLADE.drawTrees(s.bush,U);for(const g of s.grass)GLADE.drawVerge(g,U);}};})();
