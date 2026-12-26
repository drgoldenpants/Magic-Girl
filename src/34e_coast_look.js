// ---------- the journey's coast: look of rock and land (G_CROCK, taken by 34d_coast.js) and what stands on the coast (COASTX): arch, waterfall, sea stacks ----------
// big relief first (she is close and fast, fine detail alone turns into streaks); fine detail fades with distance so nothing crawls
const G_CROCK=`
// height of the small relief (units), along the coast and up: hard beds that stand out, rough broken stone
float crH(float u,float y,float k){float b=y*.36,i=floor(b),f=b-i,a=h12(ivec2(int(i),5)),c=h12(ivec2(int(i)+1,5));
 return mix(a,c,smoothstep(.55,1.,f))*1.1+(n2(vec2(u*.31,y*.52))-.5)*.9+(n2(vec2(u*.9,y*1.4))-.5)*.5*k;}
// one family of cracks: slanted, wandering, each alive only over a part of the height, so they cross beds or end inside one
float crk(float u,float y,float f,float sl,float aw){float q=u*f+y*sl+.9*n2(vec2(u*.06,y*.11))+.25*n2(vec2(u*.4,y*.55)),j=floor(q),d=abs(fract(q)-.5)/f;
 return(1.-smoothstep(.05,.12+aw,d))*smoothstep(.54,.66,n2(vec2(j*7.31,y*.075+j*3.1)));}
vec3 crock(vec3 p,vec3 n,float ds,float dr,float u){float ao=clamp(length(vN),0.,1.),y=p.y,near=smoothstep(110.,20.,ds),mid=smoothstep(420.,90.,ds);
 float wu=u+3.*(fbm2(vec2(u*.05,y*.07),3)-.44),yb=y+4.5*(fbm2(vec2(u*.014,y*.012),3)-.44)+u*.022+5.5*(n2(vec2(y*.105+u*.003,1.7))-.5);
 // the rock: big fields of warm grey, buff and dark, thick and thin beds in them
 float big=fbm2(vec2(wu*.030,yb*.045)+3.,3),b1=yb*.13,b2=yb*.36,t1=mix(h12(ivec2(int(floor(b1)),1)),h12(ivec2(int(floor(b1))+1,1)),smoothstep(.85,1.,fract(b1))),t2=mix(h12(ivec2(int(floor(b2)),5)),h12(ivec2(int(floor(b2))+1,5)),smoothstep(.82,1.,fract(b2)));
 vec3 t=mix(vec3(92.,86.,82.),vec3(178.,158.,130.),smoothstep(.24,.66,big));t*=.76+.50*t1;t*=mix(1.,.72+.56*t2,mid);
 // cracks, sparse, and places where stone has broken out
 {float b2i=floor(b2),h=h12(ivec2(int(b2i),9)),aw=fwidth(u)*.6;float cr=max(crk(wu,y,.12,.055,aw),.8*crk(wu+41.,y,.07,-.038,aw));t*=1.-.48*cr*mid;
  float sc=fbm2(vec2(wu*.11+.04*y,yb*.17)+53.,3);t*=1.-.36*mid*smoothstep(.57,.61,sc)*smoothstep(.69,.62,sc);
  t*=1.-.40*mid*(1.-smoothstep(.0,.16,fract(b2)))*smoothstep(.34,.58,n2(vec2(wu*.13,b2i*5.3)));
  // fresh breaks, pale
  t=mix(t,vec3(196.,180.,152.)*(.85+.3*h),.8*smoothstep(.66,.74,fbm2(vec2(wu*.075,yb*.10)+19.,3))*step(.3,h));}
 // each bed is broken into blocks by its own upright joints; a block has its own tone and stands a little out or back
 {float cl=smoothstep(150.,40.,ds);if(cl>0.){float i2=floor(b2),h=h12(ivec2(int(i2),31)),q=u*mix(.16,.42,h)+h*17.+.07*(n2(vec2(u*.9,y*1.3))-.5),j=floor(q),e=abs(fract(q)-.5),hb=h12(ivec2(int(j)+400,int(i2)+77)),f=.5-e,on=step(.28,h12(ivec2(int(j)+90,int(i2)+7)));
  t*=1.+cl*.34*(hb-.5);t*=1.-cl*.62*on*(1.-smoothstep(.0,.045,f));t*=1.+cl*.22*on*smoothstep(.045,.07,f)*(1.-smoothstep(.08,.16,f));}}
 // rust, lichen, seep lines down the face
 t=mix(t,vec3(150.,98.,58.),.65*smoothstep(.56,.72,fbm2(vec2(wu*.055,yb*.16)+41.,3)));
 t=mix(t,vec3(164.,168.,140.),.55*smoothstep(.62,.76,fbm2(vec2(wu*.11,y*.11)+7.,4))*smoothstep(14.,30.,y));
 t*=1.-.42*smoothstep(.55,.75,n2(vec2(wu*.33,y*.018)))*smoothstep(.35,.65,n2(vec2(wu*.05,y*.03)+8.));
 t*=1.+near*.55*(fbm2(vec2(wu*2.2,y*3.1),3)-.44);
 // close by: thin beds, chips and grit, small cracks with a lit edge
 {float cl=smoothstep(48.,12.,ds);if(cl>0.){float b3=yb*1.35+.22*n2(vec2(wu*.7,yb*.9)),i3=floor(b3),f3=fract(b3),h3=h12(ivec2(int(i3),17)),br=n2(vec2(wu*(.8+1.2*h3)+i3*3.7,i3)),g=fbm2(vec2(wu*6.,y*8.),3)-.44,g2=n2(vec2(wu*19.,y*23.))-.5;
  t*=1.+cl*(.42*(h3-.5)+.55*g+.30*g2);t*=1.-cl*.34*(1.-smoothstep(.0,.16,f3))*smoothstep(.25,.6,br);t*=1.+cl*.28*smoothstep(.16,.24,f3)*(1.-smoothstep(.26,.5,f3));
  float q=wu*.62+.35*n2(vec2(i3*2.3,wu*.4)),k=abs(fract(q+h3)-.5);t*=1.-cl*.45*(1.-smoothstep(.0,.035,k))*step(.35,br);}}
 // bump of the small relief (grass goes by the shape of the face, not by the bump)
 float ny=n.y;
 {vec3 tu=normalize(cross(vec3(0.,1.,0.),n)+vec3(1e-4,0.,0.));float k=near,e=.12,h0=crH(wu,yb,k),du=(crH(wu+e,yb,k)-h0)/e,dy=(crH(wu,yb+e,k)-h0)/e;n=normalize(n-(tu*du*.55+vec3(0.,1.,0.)*dy*.15)*mix(.15,1.,mid));}
 // grass: on the ledges, in big cushions on the face, hanging over the rim
 float patchy=fbm2(vec2(u*.045,y*.085)+13.,4),gr=max(smoothstep(.46,.68,ny+.7*(patchy-.5))*smoothstep(8.,20.,y),smoothstep(.64,.71,patchy)*smoothstep(14.,50.,y)*.88);
 float hang=smoothstep(1.,.25,dr/(2.5+11.*pow(n2(vec2(u*.16,3.)),2.)+4.*n2(vec2(u*1.1,y*.06))*near));gr=max(gr,hang);
 float ledge=smoothstep(.40,.65,ny)*smoothstep(8.,20.,y);gr*=mix(1.,.3+.7*smoothstep(.34,.58,n2(vec2(u*.21,y*.62)+9.)),(1.-hang)*.85);
 t=mix(t,vec3(186.,182.,166.),.55*ledge*(1.-gr)*smoothstep(.56,.72,n2(vec2(u*.5,y*.9)+61.))*mid);
 if(gr>.01){float a=n2(vec2(u*.6,y*.6)),c=n2(vec2(u*2.6,y*(hang>.5?.5:2.6)));vec3 gc=mix(vec3(66.,92.,34.),vec3(128.,146.,62.),smoothstep(.25,.75,a));gc=mix(gc,vec3(160.,142.,74.),smoothstep(.62,.8,fbm2(vec2(u*.08,y*.1)+27.,2)));gc*=1.+near*1.0*(c-.5);
  // paler cushions of moss
  float cu=smoothstep(.66,.76,n2(vec2(u*.33,y*.33)+31.)),dot_=mix(.25,smoothstep(.62,.75,n2(vec2(u*4.2,y*4.2))),near);gc=mix(gc,vec3(150.,152.,84.),.5*cu*dot_*mid*(1.-hang*.5));gc*=.84;
  // at the rim the turf is the meadow's own
  gc=mix(gc,mix(vec3(74.,108.,26.),vec3(140.,156.,46.),smoothstep(.3,.7,fbm2(p.xz*.07,3)))*(1.+near*.8*(c-.5)),smoothstep(230.,90.,length(p.xz))*smoothstep(128.,158.,y));t=mix(t,gc,gr);}
 // seeps: dark wet streaks that run down the face, shining where one looks along it; under the ledges where birds sit, pale streaks
 float wet=smoothstep(.50,.66,n2(vec2(u*.31,y*.011)+41.))*smoothstep(.26,.58,fbm2(vec2(u*1.9,y*.07)+7.,3))*(1.-gr);
 t=mix(t,t*vec3(.46,.48,.52),wet*.85);
 t=mix(t,vec3(214.,212.,198.),smoothstep(.66,.80,n2(vec2(u*.11,y*.045)+83.))*smoothstep(.52,.78,fbm2(vec2(u*3.3,y*.16)+19.,3))*(1.-gr)*(1.-wet)*.7);
 // the foot: dark and wet, weed, a pale line of barnacles above
 {float w=y+3.*(n2(vec2(u*.3,y*.2))-.5);t=mix(t,t*vec3(1.2,1.16,1.05),smoothstep(1.6,0.,abs(w-8.2))*.6);t=mix(t,t*vec3(.34,.33,.33),smoothstep(7.4,5.4,w));t=mix(t,vec3(52.,58.,22.)*(.6+.8*n2(vec2(u*2.,y*3.))),smoothstep(3.6,2.2,w));}
 float l=clamp(dot(n,uSun)*.78+.34,0.,1.),sky=.6+.4*n.y;vec3 lit=vec3(1.30,1.18,.98)*l+vec3(.34,.42,.56)*sky+vec3(.08,.22,.24)*max(0.,-n.y+.35)*smoothstep(70.,5.,y);
 vec3 col=t*lit*(.48+.52*ao);col=min(col,vec3(168.))+max(col-168.,0.)*.3;
 col+=vec3(52.,68.,92.)*wet*.55*smoothstep(.45,.85,n2(vec2(u*2.7,y*.55)))*ao;
 // blue light off the water inside the caves
 col+=vec3(8.,50.,70.)*smoothstep(.82,.48,ao)*smoothstep(20.,4.,y);
 // the swell runs up the foot and drains back: lace of foam, water streaming off
 if(y<12.){float run=.9+3.4*pow(n2(vec2(u*.085,uT*.34)),2.)+.9*n2(vec2(u*.43,uT*.8)),lace=fbm2(vec2(u*1.05,y*2.2-uT*1.2),3),foam=smoothstep(run+.35,run*.45,y+2.2*(lace-.5))*smoothstep(.34,.58,lace),
   drain=smoothstep(run+4.,run,y)*smoothstep(.62,.80,n2(vec2(u*2.3,y*.45+uT*1.9)));col=mix(col,vec3(224.,233.,236.),clamp(foam+.45*drain,0.,1.)*mid);}
 return col;}
vec3 cland(vec3 p,vec3 n,float ds){vec2 g=vec2(p.x,-p.z);float near=smoothstep(140.,30.,ds),mid=smoothstep(700.,150.,ds);
 vec2 q=g*.022+.55*(vec2(n2(g*.03),n2(g*.03+7.))-.5);vec2 w=wor2(q);ivec2 id=ivec2(floor(q+.5*(vec2(n2(q),n2(q+3.))-.5)));float h=fbm2(g*.011+2.,3);
 vec3 t=mix(vec3(62.,98.,30.),vec3(140.,162.,58.),smoothstep(.3,.66,h));t=mix(t,vec3(164.,150.,82.),smoothstep(.56,.68,fbm2(g*.017+11.,3)));t*=.82+.36*fbm2(g*.07+5.,3);
 // stone walls between the fields
 {float e=abs(w.y-w.x),aw=fwidth(e)+.015;t=mix(t,vec3(92.,88.,70.),(1.-smoothstep(.03,.03+aw*1.5,e))*.75*mid*smoothstep(.45,.55,n2(g*.01+4.)));}
 t*=1.+near*.75*(fbm2(g*1.3,3)-.44)+mid*.24*(n2(g*.33)-.5);
 {float f=smoothstep(.64,.75,fbm2(g*.09+31.,3))*near;t=mix(t,mix(vec3(230.,166.,196.),vec3(238.,232.,190.),step(.5,n2(g*.05))),f*smoothstep(.70,.80,n2(g*3.3)));}
 // cloud shadows that move slowly over the land
 float cs=uLvW.w>0.?mix(.38,1.,lvSun(p.xz)):1.-.42*smoothstep(.45,.66,fbm2(g*.006+uT*vec2(.02,.012)+5.,4));
 t=mix(t,mix(vec3(80.,118.,26.),vec3(156.,176.,50.),smoothstep(.32,.68,fbm2(g*.07,3)))*(1.+near*.6*(fbm2(g*1.3,3)-.44)),smoothstep(230.,90.,length(p.xz)));
 return t*(vec3(1.22,1.14,.94)*max(0.,dot(n,uSun))*cs+vec3(.24,.30,.40));}
`;
// ---- what stands on the coast ----
const FS_CFALL=G_NOISE+G_D+G_CAM+`in vec3 vP;in vec4 vA;uniform vec3 uFogC,uSun;uniform float uFogD;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float ds=length(vP-uEye);vec3 v=(vP-uEye)/ds;float a,sh;
 if(vA.w<.5){ // the falling water: strands of their own that part and join, mist between them, see-through at the sides
  float x=vA.x,d=vA.y,g=vA.z,v=d-uT*17.,side=step(.1,vA.w);
  float w=x+.35*(n2(vec2(x*1.7,v*.045))-.5)*(.3+g),st=fbm2(vec2(w*13.,v*.020),3),to=fbm2(vec2(w*3.4+5.,v*.065),4),edge=smoothstep(1.,.10,abs(x)+1.0*(fbm2(vec2(x*2.,v*.12)+3.,3)-.45));
  float core=smoothstep(.36,.70,st*.6+to*.4),line=smoothstep(.55,.10,abs(w+.18));a=edge*(.05+.58*core+.36*line*(.4+.6*st))*mix(1.,.74,g)*smoothstep(0.,.02,g)*smoothstep(1.,.9,g);a=min(a,.82)*mix(1.,.30*smoothstep(-1.,.4,x)*smoothstep(.04,.35,g),side);sh=.72+.30*core+.22*line;}
 else{ // spray: soft veils that drift and turn over
  vec2 q=vA.xy;float r=length(q),m=fbm2(vec2(q.x*5.+vA.z*19.,q.y*1.3+uT*2.2),4);a=smoothstep(1.,.0,r+.5*(m-.45))*smoothstep(.25,.75,m)*.55;sh=.92+.2*m;}
 vec3 c=D(246.,247.,244.)*sh*(1.+.12*pow(max(0.,dot(v,uSun)),3.));
 // a faint bow where the spray stands 41 degrees from the point opposite the sun
 {float g=degrees(acos(clamp(dot(v,-uSun),-1.,1.))),k=(g-39.5)/3.;if(k>0.&&k<1.&&vA.w>.5){vec3 sp=clamp(abs(mod((1.-k)*4.8+vec3(0.,4.,2.),6.)-3.)-1.,0.,1.);c=mix(c,D(255.*sp.r,255.*sp.g,255.*sp.b),.38*sin(k*3.14159));a=min(1.,a*1.25);}}
 c=mix(c,uFogC,1.-exp(-pow(max(0.,ds-60.)*uFogD*1.15,1.5)));a*=.92*smoothstep(3.,9.,ds);
 oC=vec4(c*a,a);oV=a>.22?vec4(velOf(vP,vec3(0.))*.45,ds,1.):vec4(0.);}`;
const VS_CFALL=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec4 aA;uniform mat4 uVP;uniform vec3 uEye;out vec3 vP;out vec4 vA;
void main(){vec3 p=aP;vA=aA;if(aA.w>.5){vec3 f=normalize(aP-uEye),r=normalize(cross(f,vec3(0.,1.,0.))),up=cross(r,f);p+=(r*aA.x+up*aA.y*.7)*(aA.w-1.);}vP=p;gl_Position=uVP*vec4(p,1.);}`;
// ferns, hanging grass and nests on the ledges: aC colour as it is lit
const FS_CFERN=G_D+G_CAM+`in vec3 vP,vC;uniform vec3 uFogC;uniform float uFogD;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float ds=length(vP-uEye);vec3 c=mix(vC,uFogC,1.-exp(-pow(max(0.,ds-60.)*uFogD*1.15,1.5)));oC=vec4(c,1.);oV=vec4(velOf(vP,vec3(0.)),ds,1.);}`;
const VS_CFERN=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aC;uniform mat4 uVP;out vec3 vP,vC;void main(){vP=aP;vC=aC;gl_Position=uVP*vec4(aP,1.);}`;
// sun in the spray under the arch: a few broad soft beams, only added light, gone before the eye reaches them
const FS_CSHAFT=G_NOISE+G_CAM+`in vec3 vP;in vec3 vA;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float ds=length(vP-uEye),x=vA.x,a=(1.-x*x)*(1.-x*x)*smoothstep(0.,.3,vA.y)*smoothstep(1.,.55,vA.y)*(.55+.45*n2(vec2(x*2.+vA.z,vA.y*3.-uT*.15)))*smoothstep(12.,45.,ds);
 oC=vec4(vec3(1.,.93,.76)*a*.11,0.);oV=vec4(velOf(vP,vec3(0.))*a*.11,0.,0.);}`;
const VS_CSHAFT=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aA;uniform mat4 uVP;out vec3 vP,vA;void main(){vP=aP;vA=aA;gl_Position=uVP*vec4(aP,1.);}`;
const COASTX={
 // the arch stands across her way at picture ARCHF, the waterfall hangs where she is at FALLF; stacks [u, out from the face, radius, height]
 ARCHF:6655,FALLF:6584,STACKS:[[150,58,9,46],[300,66,12,72],[318,84,5,26],[520,90,11,64],[545,102,4.5,20],[770,42,14,88],[800,66,7,34],[905,30,10,60]],
 uAt(C,x,n){let b=1e9,u=0;for(let q=-100;q<1000;q+=2){const c=C.edge(q),d=Math.hypot(c[0]-x,c[1]-n);if(d<b){b=d;u=q;}}return{u,d:b};},
 // places, once (also the rocks for the surf, which the sea's map needs first)
 places(C){if(this.pl)return this.pl;const st=this.STACKS.map(([u,o,r,h])=>{const q=C.at(u,2,o);return{u,x:q[0],n:-q[2],r,h};});
  const w=COASTP.way(this.ARCHF),a=this.uAt(C,w.x,w.n),F=C.frame(a.u),arch={u:a.u,x:w.x,n:w.n,o:F.o,t:F.t,wall:a.d-C.out(a.u,66)};
  const fw=COASTP.way(this.FALLF),fu=this.uAt(C,fw.x,fw.n).u+14;
  for(const s of st)C.ROCKS.push([s.x,s.n,s.r*1.25]);C.ROCKS.push([arch.x+arch.o[0]*23,arch.n+arch.o[1]*23,11]);{const q=C.at(fu,1,3);C.ROCKS.push([q[0],-q[2],5]);}
  return this.pl={st,arch,fu};},
 // rock from a distance function, in the layout of the coast's wall: aS.x its u, aS.y says how far below its own top
 rock(f,lo,hi,res,toW,u,H){const m=surfaceNets(f,lo,hi,res),a=new Float32Array(m.pos.length/3*8);
  for(let k=0,j=0;k<m.pos.length;k+=3,j+=8){const p=[m.pos[k],m.pos[k+1],m.pos[k+2]],q=toW(p),n=toW([p[0]+m.nrm[k],p[1]+m.nrm[k+1],p[2]+m.nrm[k+2]]),N=V.norm(V.sub(n,q)),dr=max(0,H(p)-p[1]),ao=mix(.62,1,sstep(0,16,p[1]));
   a.set([...q,...V.mul(N,ao),u+p[0]*.7+p[2]*.7,min(.97,dr/(dr+max(.5,p[1]+5)))],j);}
  return new Mesh(a,[3,3,2],m.idx);},
 init(C){if(this.ready)return;this.ready=true;const P=this.places(C),N=noise3,lump=(x,y,z,s)=>(N(x*.11+s,y*.07,z*.11)-.5)*6+(N(x*.3,y*.16+s,z*.3)-.5)*2.4+(N(x*.8,y*.5,z*.8+s)-.5)*.8,
   beds=(y,s)=>{const b=(y+2*N(s,y*.05,1.7)+7*N(s+3,y*.11,5.2))/5.5,i=floor(b),f=b-i;return(mix(hash1(i*1.7+s),hash1((i+1)*1.7+s),sstep(.82,1,f))-.5)*2.4;};
  this.mesh=[];
  P.st.forEach((s,i)=>{const R=s.r,H=s.h,top=p=>H+3*(N(p[0]*.16+i,2.2,p[2]*.16)-.5)+.25*p[0]*(i%2?1:-1);
   const f=p=>{const[x,y,z]=p,k=clamp(y/H),r=R*(1.18-.48*k)+R*.55*sstep(.16,0,k)+lump(x,y,z,i*3.1)*min(1,R/8)+beds(y,i*5.3)*min(1,R/8),d=Math.hypot(x*(1+.25*(i%3===1?1:0)),z)-r;return max(max(d,y-top(p)),-4-y);},e=R*2.2+5;
   this.mesh.push(this.rock(f,[-e,-5,-e],[e,H+9,e],Math.ceil(max(2*e,H+14)/(H>50?1.1:.75)),p=>[s.x+p[0],p[1],-(s.n+p[2])],s.u+i*53,top));});
  // the arch: a stack out in the sea and a bridge of rock from it into the face; local x out to the sea from her way, z along it
  {const A=P.arch,w=max(17,A.wall+9),toW=p=>[A.x+A.o[0]*p[0]+A.t[0]*p[2],p[1],-(A.n+A.o[1]*p[0]+A.t[1]*p[2])],top=p=>79+5*(N(p[0]*.09,4.4,p[2]*.09)-.5)-.1*p[0];
   const f=p=>{const[x,y,z]=p,k=clamp(y/76),col=Math.hypot(x-23,z*.85)-(10.5-3*k+4*sstep(.18,0,k)),
     under=63+4*(1-min(1,x*x/169))-20*Math.pow(clamp(Math.abs(x+1)/19),5),half=6.5+3*sstep(6,18,Math.abs(x)),br=max(max(Math.abs(z)-half,under-y),max(-w-x,x-24)),
     h=clamp(.5+(br-col)/8),d=mix(br,col,h)-4*h*(1-h);return max(d+lump(x,y,z,9.1)*.55+beds(y,2.2)*.6,y-top(p));};
   this.mesh.push(this.rock(f,[-w-4,-5,-19],[38,88,19],Math.ceil(max(w+42,93)/.8),toW,A.u,top));}
  // the waterfall: a ribbon that leaves the rim and stands off wherever the face falls back, pushed along the coast by the wind; spray on the way and at the foot
  {const at=(uu,y,o)=>C.at(uu,y,o-C.out(uu,min(y,C.top(uu)))),u=P.fu,H=C.top(u),a=[],ix=[],n=90;let o=C.out(u,H-1)+.6;const line=[];
   for(let i=0;i<=n;i++){const s=i/n,y=mix(H+.3,.4,s),uu=u+9*s*s;o=max(o+.02,min(C.out(uu,y)+1.4,8.5));line.push({s,y,uu,o,d:H-y,w:3.6+5.4*Math.pow(s,1.3)});}
   for(let k=0;k<5;k++){const o0=line.map(l=>l.o);for(let i=0;i<=n;i++){let v=0,m=0;for(let j=max(0,i-6);j<=min(n,i+6);j++){v+=o0[j];m++;}line[i].o=max(v/m,1.);}}
   for(let i=0;i<=n;i++){const L=line[i];for(const x of[-1,1]){const c=at(L.uu,L.y,L.o),F=C.frame(L.uu);a.push(c[0]+F.t[0]*x*L.w,L.y,c[2]-F.t[1]*x*L.w,x,L.d,L.s,0);}
    if(i<n){const k=i*2;ix.push(k,k+1,k+2,k+2,k+1,k+3);}}
   const b0=a.length/7;for(let i=0;i<=n;i++){const L=line[i];for(const x of[-1,1]){const c=at(L.uu,L.y,L.o+.3),F=C.frame(L.uu),off=L.w*(.9+1.6*L.s)*L.s+x*L.w*(.6+L.s);a.push(c[0]+F.t[0]*off,L.y,c[2]-F.t[1]*off,x,L.d+7,L.s,.25);}
    if(i<n){const k=b0+i*2;ix.push(k,k+1,k+2,k+2,k+1,k+3);}}
   // the same water standing out from the face, so that it is a body and not a flat ribbon when she passes along the rock
   for(const[turn,wide,drop]of[[1,.75,3],[.6,.55,11]]){const b=a.length/7;for(let i=0;i<=n;i++){const L=line[i],c=at(L.uu,L.y,L.o+.2),d=at(L.uu,L.y,L.o+1.2),F=C.frame(L.uu),N=V.norm([d[0]-c[0],0,d[2]-c[2]]),T=[F.t[0],0,-F.t[1]],X=V.norm(V.add(V.mul(N,turn),V.mul(T,1-turn))),w=L.w*wide*(.35+.65*L.s);
     for(const x of[-1,1])a.push(c[0]+X[0]*(x+.55)*w,L.y,c[2]+X[2]*(x+.55)*w,x,L.d+drop,L.s,0);}
    for(let i=0;i<n;i++){const k=b+i*2;ix.push(k,k+1,k+2,k+2,k+1,k+3);}}
   const R=rng(77),puff=(s,out,du,y,size)=>{const c=at(u+du,y,out),b=a.length/7;for(const[x,z]of[[-1,-1],[1,-1],[1,1],[-1,1]])a.push(...c,x,z,s,1+size);ix.push(b,b+1,b+2,b,b+2,b+3);};
   for(let i=0;i<10;i++){const L=line[floor(mix(.75,1,R())*n)];puff(R(),L.o+(R()-.3)*2,L.uu-u+(R()-.3)*6,L.y+(R()-.5)*5,1.5+2.5*R()*L.s);}
   for(let i=0;i<46;i++){const L=line[floor((.06+.9*R())*n)];puff(R(),L.o+.5+R()*L.w*.45,L.uu-u+(R()-.5)*L.w*1.3,L.y+(R()-.5)*3,.8+2.6*R()*(.4+L.s));}
   const o1=line[n].o;for(let i=0;i<30;i++)puff(R(),o1+(R()-.3)*9,9+(R()-.45)*22,1+Math.pow(R(),2)*20,4+6*R());
   {const q=rng(612);for(const st of P.st)for(let i=0;i<34;i++){const an=q()*TAU,r=st.r*(1.02+.22*q()),c=[st.x+cos(an)*r,.2+Math.pow(q(),2)*3.2,-st.n+sin(an)*r],b=a.length/7,sd=q(),sz=.9+2.2*q()*q();for(const[x,z]of[[-1,-1],[1,-1],[1,1],[-1,1]])a.push(...c,x,z,sd,1+sz);ix.push(b,b+1,b+2,b,b+2,b+3);}}
   this.fall=new Mesh(new Float32Array(a),[3,4],ix);}
  this.prog=new Prog('cfall',FS_CFALL,VS_CFALL);this.ledges(C);
  {const q=rng(88),a=[],ix=[],A=P.arch,d=V.norm([SUN_D[0],Math.max(SUN_D[1],.45),SUN_D[2]]),ax=[A.o[0],0,-A.o[1]],side=V.norm([ax[0],0,ax[2]]);
   for(let k=0;k<7;k++){const out=12+22*(k+q()*.6)/7,top=[A.x+A.o[0]*out,34+6*q(),-(A.n+A.o[1]*out)],len=top[1]/d[1],w=1.2+2.4*q(),sd=q()*9,b=a.length/6,m=8;
    for(let i=0;i<=m;i++){const t=i/m,c=[top[0]-d[0]*len*t,top[1]-d[1]*len*t,top[2]-d[2]*len*t];for(const x of[-1,1])a.push(c[0]+side[0]*x*w*(1+t),c[1],c[2]+side[2]*x*w*(1+t),x,t,sd);if(i<m){const j=b+i*2;ix.push(j,j+1,j+2,j+2,j+1,j+3);}}}
   this.shaft=new Mesh(new Float32Array(a),[3,3],ix);this.sp=new Prog('cshaft',FS_CSHAFT,VS_CSHAFT);}},
 // wherever the face steps back (a ledge) along her way: fronds that arch out and hang, here and there a nest of dry stalks with a sitting bird
 ledges(C){const q=rng(2207),v=[],ix=[],col=(r,g,b,k)=>[D(r,g,b),D(r,g,b)].length&&[r*k/255,g*k/255,b*k/255],put=(p,c)=>{v.push(...p,...c);return v.length/6-1;};
  const us=[6436,6470,6510,6560,6600,6640,6690,6730,6770,6800].map(f=>{const w=COASTP.way(f);return this.uAt(C,w.x,w.n).u;}),lo=Math.min(...us)-12,hi=Math.max(...us)+30;
  let n=0,nests=0;for(let i=0;i<200000&&n<4200;i++){const u=mix(lo,hi,q()),H=C.top(u),y=mix(5,H-1,q());if(C.out(u,y)-C.out(u,y+1.2)<.9)continue;n++;
   const F=C.frame(u),p=C.at(u,y+.25,.8),o=[F.o[0],0,-F.o[1]],t=[F.t[0],0,-F.t[1]],nest=nests<150&&q()<.11,light=.75+.45*q();
   const at=(a,up,out)=>[p[0]+t[0]*a+o[0]*out,p[1]+up,p[2]+t[2]*a+o[2]*out];
   if(nest){nests++;for(let k=0;k<26;k++){const a=k/26*TAU,b=a+.5,r=.45+.12*q(),c=col(150,128,86,.7+.5*q()),j=put(at(cos(a)*r,.02,sin(a)*r*.7+.5),c);put(at(cos(b)*r,.12+.08*q(),sin(b)*r*.7+.5),c);put(at(cos(a)*r*.7,.18,sin(a)*r*.5+.5),c);ix.push(j,j+1,j+2);}
    const w=col(236,236,230,1),g=col(120,128,140,1),b=(a,up,out,c)=>put(at(a,up,out+.5),c),i0=b(-.28,.16,0,w),i1=b(.28,.18,0,w),i2=b(0,.52,.05,w),i3=b(0,.2,.34,w),i4=b(0,.3,-.36,g),h=b(0,.66,.24,w),h1=b(-.09,.5,.14,w),h2=b(.09,.5,.14,w),bk=b(0,.62,.42,col(226,170,40,1));ix.push(i0,i2,i3,i3,i2,i1,i0,i4,i2,i2,i4,i1,h1,h,h2,h,h2,bk,h,bk,h1);continue;}
   // a tussock: many narrow blades of uneven length that rise and hang over, dry ones among them; on some dry seed heads, on others broad leaves (no flowers on the cliffs)
   const size=.55+1.35*q()*q(),kind=q(),m=kind<.18?7:13+floor(q()*8),hue=q(),lean=(q()-.5)*.7;for(let k=0;k<m;k++){const a=-1.6+3.2*(k+q())/m+lean*.4,dry=q()<.16,fat=kind<.18,dx=sin(a),dz=.25+cos(a)*.75,len=size*(fat?.75:.55+.85*q()),rise=.55+.75*q(),x0=(q()-.5)*.35*size,l2=light*(.78+.44*q()),
      c0=col(38,62,24,l2),c1=dry?col(176,158,96,l2):hue<.7?col(92,128,46,l2):col(134,140,64,l2),w=(fat?.13:.034+.022*q())*size;let prev=null;
     for(let s=0;s<=3;s++){const f=s/3,up=len*(rise*f*1.6-1.35*f*f),r=len*f*.9,wd=w*(fat?sin(.5+2.5*f):1-f*.9),cc=c0.map((x,j)=>mix(x,c1[j],Math.pow(f,.7))),a0=put(at(x0+dx*r-dz*wd,up,dz*r+dx*wd*.5),cc),a1=put(at(x0+dx*r+dz*wd,up+.02,dz*r-dx*wd*.5),cc);if(prev)ix.push(prev[0],prev[1],a0,a0,prev[1],a1);prev=[a0,a1];}}
   if(kind>.62)for(let k=0,h=3+floor(q()*7);k<h;k++){const a=(q()-.5)*1.3*size,o_=.15+q()*.6*size,up=.18+.32*q(),r=.045+.035*q(),c=col(150,136,84,light*(.8+.35*q())),d=c.map(x=>x*.62),m0=put(at(a,up+r,o_),c);for(let e=0;e<6;e++){const g=e/6*TAU;put(at(a+cos(g)*r,up+(sin(g)>0?.5:-.4)*r*Math.abs(sin(g)),o_+sin(g)*r),sin(g)>.2?c:d);}for(let e=0;e<6;e++)ix.push(m0,m0+1+e,m0+1+(e+1)%6);}}
  this.fern=new Mesh(new Float32Array(v),[3,3],ix);this.fp=new Prog('cfern',FS_CFERN,VS_CFERN);},
 draw(f,U,fog){const C=COASTJ,q={...U,...fog,uSun:SUN_D};C.pw.use(q);for(const m of this.mesh)m.draw();this.fp.use(q);this.fern.draw();
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);this.prog.use(q);this.fall.draw();this.sp.use(q);this.shaft.draw();gl.depthMask(true);gl.disable(gl.BLEND);},
};
// big relief of the face, laid over 34d's: deep gullies, hollows under the hard beds, caves at the foot. Mostly cut in, so her way stays clear
{const o0=COASTJ.out,gul=(u,y)=>{const n=noise3(u*.028+1.6*noise3(u*.011,y*.013,5.5),y*.004,12.3);return Math.pow(max(0,1-Math.abs(2*n-1)),5);},
  hol=(u,y)=>{const b=(y+9*(noise3(u*.017,y*.006,8.8)-.5))/27,f=b-floor(b),on=sstep(.42,.62,noise3(u*.034,floor(b)*3.7,2.1));return sstep(.45,.68,f)*sstep(.98,.72,f)*on;},
  cave=(u,y)=>sstep(17,4,y)*sstep(.56,.74,noise3(u*.055,2.7,4.9)),
  relief=(u,y)=>{const g=gul(u,y),h=hol(u,y),c=cave(u,y);return{r:-12*g-5.5*h-8*c+2.6*sstep(.55,.85,noise3(u*.024,y*.02,17.))-3.5*Math.exp(-(((u-446)/18)**2)-(((y-50)/22)**2)),g,h,c};}; // the last term keeps her way clear
 COASTJ.out=function(u,y){const H=this.top(u),down=sstep(0,9,H-min(y,H));return o0.call(this,u,y)+relief(u,min(y,H)).r*down;};
 // how open a place of the face is, for the light
 COASTJ.occ=function(u,y){const H=this.top(u),down=sstep(0,9,H-y),r=relief(u,y);return 1-down*min(.8,.62*r.g+.45*r.h+.6*r.c);};
 const m0=COASTJ.map;COASTJ.map=function(){if(!this.S){this.line();COASTX.places(this);}return m0.call(this);};}
// ---- the one flight: a beck comes over the long wall north of the bay (n = 230) and falls into the sea. It follows the rock body (34h_rock_body.js): where the face steps out the water lies on it, below that it falls free
{const N=231,FS=FS_CFALL.replace('D(246.,247.,244.)*sh','D(196.,212.,224.)*sh').replace('st=fbm2(vec2(w*13.,v*.020),3)','st=mix(.5,fbm2(vec2(w*13.,v*.020),3),smoothstep(120.,30.,ds))'),
 // where the face stands at height y (to the sea is +x)
 face=(y,n)=>{let a=-60,b=NaN;for(let x=a;x>-230;x-=.5)if(CLIFFB.base(x,y,n)<0){b=x;break;}return b;};
 COASTX.beck=function(q){if(!this.bk){const m=90,a=[],ix=[],line=[];let H=112;while(H>40&&!(CLIFFB.base(-150,H,N)<0))H-=.5;let x0=-150;for(let x=-150;x<-90;x+=.5)if(CLIFFB.base(x,H-1.5,N)<0)x0=x;let o=x0;
   for(let i=0;i<=m;i++){const t=i/m,y=mix(H+.4,.2,t),n=N+3*t*t;const e=i?face(Math.min(y,H-2),n):x0;o=i?max(o+.03,e===e?e+.9:o):x0;line.push({y,n,x:o,s:t,d:H-y,w:1.7+3.1*Math.pow(t,1.3)});}
   for(let k=0;k<3;k++){const p=line.map(l=>l.x);for(let i=1;i<m;i++){let v=0,c=0;for(let j=max(0,i-4);j<=min(m,i+4);j++){v+=p[j];c++;}line[i].x=max(v/c,p[i]);}}
   for(const l of line)l.x+=2.8*sstep(13,6.5,l.y);/* it bounces off the ledge at its foot: behind it water and mist ended along a ruled line */
   // three sheets through one another, so that it is a body from every side
   for(const[tx,tn,wide,drop]of[[0,1,1,0],[.75,.66,.7,4],[-.6,.8,.6,12]]){const b=a.length/7;for(let i=0;i<=m;i++){const L=line[i];for(const x of[-1,1])a.push(L.x+.4+tx*x*L.w*wide*.6+abs(tx)*L.w*.4,L.y,-(L.n+tn*x*L.w*wide),x,L.d+drop,L.s,0);if(i<m){const k=b+i*2;ix.push(k,k+1,k+2,k+2,k+1,k+3);}}}
   const R=rng(231),puff=(L,out,dn,y,size)=>{const b=a.length/7,sd=R();for(const[x,z]of[[-1,-1],[1,-1],[1,1],[-1,1]])a.push(L.x+out,y,-(L.n+dn),x,z,sd,1+size);ix.push(b,b+1,b+2,b,b+2,b+3);};
   for(let i=0;i<34;i++){const L=line[floor((.12+.85*R())*m)];puff(L,.6+R()*L.w*.5,(R()-.5)*L.w*1.2,L.y+(R()-.5)*3,.8+2.2*R()*(.4+L.s));}
   for(let i=0;i<24;i++){const o=(R()-.2)*7,dn=(R()-.45)*15,y=Math.pow(R(),2)*11,z=2.6+4*R(),k=sstep(2.5,7,Math.abs(dn));puff(line[m],o,dn,.8+y*(1-.8*k),z*(1-.35*k));}   // to the side it stays low, else its veils stood round a dark hole like an eye
   this.bk=new Mesh(new Float32Array(a),[3,4],ix);this.bp=new Prog('cfallj',FS,VS_CFALL);}
  const g=gl;g.enable(g.DEPTH_TEST);g.disable(g.CULL_FACE);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);this.bp.use({...q,uSun:SUN_D});this.bk.draw();g.depthMask(true);g.disable(g.BLEND);};}
