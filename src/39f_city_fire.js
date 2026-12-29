// ---------- the city: fireworks over the bay for the evening of the race (scene E, pictures 4230-4799), shot from two barges on the water; the sea shows them through its mirror image ----------
// A shell: [picture of the burst (in the row without gaps, 39dz_short_city.js), barge, metres sideways, height, radius, kind, colour, second colour, place it is shot from if not a barge]. Kinds: 0 ball of stars, 1 willow (gold, long, falls far), 2 ring round a heart, 3 palm (few thick arms)
const FIREW={barge:[[700,-430],[520,-1010]],
 col:{gold:[1.0,.46,.10],rose:[1.0,.09,.20],white:[1.0,.86,.66],teal:[.03,.80,.72],blue:[.09,.24,1.0],lilac:[.52,.13,1.0],green:[.14,.90,.18]},
 shells:[[4454,1,-190,330,165,0,'rose','gold'],[4473,0,-60,300,150,1,'gold','gold'],[4494,1,60,400,190,0,'teal','gold'],[4513,0,90,370,150,2,'lilac','gold'],[4532,1,-150,310,175,3,'gold','rose'],[4551,0,-40,340,165,0,'blue','rose'],
  [4572,1,-130,320,170,3,'gold','rose'],[4591,1,90,410,185,0,'teal','gold'],[4611,1,-60,330,195,1,'gold','gold'],[4631,1,40,225,145,2,'rose','teal'],[4650,1,-250,400,185,0,'lilac','gold'],[4670,1,-100,285,170,0,'green','rose'],
  [4688,1,-300,300,165,1,'gold','gold'],[4706,1,-70,215,140,0,'blue','rose'],[4724,1,-40,215,150,3,'gold','teal'],[4741,1,-190,250,150,0,'rose','gold'],[4759,1,90,240,160,1,'gold','gold']],
 n:[330,230,130,26],life:[2.7,4.2,2.7,3.2],rise:1.05};
// a star is a ribbon along its own way: thrown out, held by the air within half a second, then it sinks. uS = kind, seconds since the burst, radius, seed
const VS_FIREW=CITYVS+`uniform vec4 uS;uniform vec3 uC,uA,uB,uFoot;uniform float uLife,uAsp,uFk,uClip,uSoft;layout(location=0)in vec2 aP;out vec3 vC;out float vE;
float hh(float a){return fract(sin(a*12.9898+uS.w*78.233)*43758.5453);}
vec3 way(vec3 d,float R,float t){float k=uS.x>.5&&uS.x<1.5?1.5:uS.x>2.5?1.7:2.3,q=(1.-exp(-k*t))/k;float v=uS.x>.5&&uS.x<1.5?15.:uS.x>2.5?10.+16.*uSoft:10.;return uC+d*R*k*q+vec3(1.6*t,-v*(t-q)*min(1.,.35+t*.3),.4*t);}
void main(){float i=float(gl_InstanceID),s=aP.x;vec3 a,b,c;float w,I;
 if(uS.x>8.){float t=uS.y-s*(.42+.23*uSoft),e=clamp(t/${FIREW.rise.toFixed(2)},0.,1.),g=clamp((t+.02)/${FIREW.rise.toFixed(2)},0.,1.02);vec2 y=1.-(1.-vec2(e,g))*(1.-vec2(e,g));y=mix(y,vec2(e,g)*(1.5-.5*vec2(e,g)),uSoft);a=mix(uFoot,uC,y.x);b=mix(uFoot,uC,y.y);w=mix(.5*(1.-s*.7),.34*(1.-s*.6),uSoft);I=mix(1.,smoothstep(0.,.07,s)*smoothstep(.10,.34,y.x),uSoft)*(1.-s)*(1.-s)*mix(1.,(1.-s)*(1.-s*.6),uSoft)*smoothstep(.05,.45,uS.y)*smoothstep(1.02,mix(.80,.92,uSoft),uS.y/${FIREW.rise.toFixed(2)})*(1.+1.5*uSoft);c=mix(vec3(1.,.55,.20),mix(vec3(1.,.56,.19),vec3(1.,.21,.035),min(s*1.8,1.)),uSoft);}
 else{float h=hh(i+.5),T=uS.y;vec3 d;float R=uS.z*(.93+.12*hh(i+3.1)),L=uLife*(.68+.32*hh(i+7.7)),tl=.42;
  if(uS.x>1.5&&uS.x<2.5){if(i<90.){float g=i/90.*6.2832,ti=.55+uS.w;d=vec3(cos(g),sin(g)*sin(ti),sin(g)*cos(ti));}else{float y=1.-2.*(i-89.5)/40.,g=i*2.39996;d=vec3(sqrt(1.-y*y)*cos(g),y,sqrt(1.-y*y)*sin(g))*.36;}}
  else if(uS.x>2.5){float g=i*2.39996+hh(i+5.3)*.5*uSoft,y=mix(.05+.9*(i+.5)/26.,.97-1.62*(i+.5)/64.,uSoft);R*=1.-.30*uSoft*hh(i+13.7);d=vec3(sqrt(1.-y*y)*cos(g),y,sqrt(1.-y*y)*sin(g));tl=.95;}
  else{float n=uS.x>.5?230.:330.,y=1.-2.*(i+.5)/n,g=i*2.39996+h*.35;d=vec3(sqrt(1.-y*y)*cos(g),y,sqrt(1.-y*y)*sin(g));if(uS.x>.5){tl=1.05;d.y=d.y*.8+.12;}else if(mod(i,3.)<1.)d*=.58;}
  // from afar short sparks run together into rings like a target: there every star draws a long ray, each of its own reach
  {float fa=uSoft*smoothstep(500.,1100.,length(uC-uEye))*step(uS.x,.5);tl=mix(tl,1.05,fa);R*=mix(1.,.62+.42*hh(i+21.3),fa);}
  float t=max(T-s*min(tl,T*.75),0.);a=way(d,R,t);b=way(d,R,t+.02);w=(uS.x>2.5?mix(1.15,.62,uSoft):.52)*(1.-.80*s)*(s<.001?.35:1.);
  // one that comes straight at the eye shows hardly any length: then it is narrow too, a point and not a fan
  {vec3 h0=way(d,R,T),u=normalize(h0-uEye);float t1=T-min(tl,T*.75);w=min(w,(1.-smoothstep(.08,.45,T))*uSoft+.02+.10*min(length(cross(u,way(d,R,t1)-h0)),2.5*length(cross(u,way(d,R,mix(t1,T,.55))-h0))));}
  float q=T/L;I=mix(smoothstep(0.,.10,T),pow(smoothstep(0.,.27,T),1.4),uSoft)*mix(.16,1.,smoothstep(.03,.55,T))*pow(max(1.-q,0.),1.25)*pow(1.-s,1.6)*(uS.x>2.5?mix(2.3,1.7,uSoft):uS.x>.5?1.15:1.9);
  I*=1.-.18*smoothstep(.35,.75,q)*(1.-s*.6);   // they burn out quietly, without glitter
  bool in2=uS.x>1.5&&uS.x<2.5?i>=90.:uS.x<.5&&mod(i,3.)<1.;c=mix(vec3(1.,.74,.42),in2?uB:uA,smoothstep(.02,.30,T));c=mix(c,uA*vec3(.9,.55,.4),.6*s);}
 vec4 A=uVP*vec4(a,1.),B=uVP*vec4(b,1.);float l=length(a-uEye),m=max(w,uPx*l*(uS.x>8.?.85-.30*uSoft:.85));vec2 e=(B.xy/B.w-A.xy/A.w)*vec2(uAsp,1.);e=length(e)>1e-7?normalize(e):vec2(0.,1.);
 float hz=exp(-l*.00030*exp(-a.y*.0016));vC=c*I*3.0*hz*min(1.,w/m)*smoothstep(35.,130.,l)*(a.y<uClip?0.:1.);vE=aP.y;A.xy+=vec2(-e.y/uAsp,e.x)*aP.y*m*2.*uFk/l*A.w;gl_Position=A.w<1.?vec4(2.,2.,2.,1.):A;}`;
const FS_FIREW=`in vec3 vC;in float vE;layout(location=0)out vec4 o;void main(){float e=1.-vE*vE;o=vec4(vC*e*e,0.);}`;
// smoke of the burst: hangs there, drifts off, and is lit from within as long as the stars burn
const VS_FIRES=CITYVS+`uniform vec4 uG;layout(location=0)in vec2 aP;uniform vec3 uX,uY;out vec2 vU;out vec3 vP;void main(){vU=aP;vP=uG.xyz+(uX*aP.x+uY*aP.y)*uG.w;gl_Position=uVP*vec4(vP,1.);}`;
const FS_FIRES=CITYFS.replace('layout(location=1)out vec4 vel;','')+`in vec2 vU;in vec3 vP;uniform vec3 uL;uniform vec2 uK;void main(){if(vP.y<uClip)discard;float r=dot(vU,vU);if(r>1.)discard;float e=(1.-r)*(1.-r),n=n2(vU*2.6+uK.y)*.62+n2(vU*6.3-uK.y*2.)*.38;o=vec4(uL*(e*e*uK.x+e*smoothstep(.32,.78,n)*uK.x*.55),0.);}`;
CITY.part.fire={init(){const v=[],I=[],N=9;for(let i=0;i<=N;i++){const s=(i/N)**1.3;v.push(s,-1,s,1);if(i<N)I.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);}this.m=new Mesh(new Float32Array(v),[2],I);this.q=new Mesh(new Float32Array([-1,-1,1,-1,-1,1,1,1]),[2],[0,1,2,1,3,2]);
  this.p=new Prog('fire0',FS_FIREW,VS_FIREW);this.s=new Prog('fire1',FS_FIRES,VS_FIRES);
  this.b=CITY.boxes(FIREW.barge.flatMap(([x,z],i)=>[{x,y:-.5,z,rot:.5+i,w:38,h:2.6,d:11,type:0,seed:.3,near:900,up:0},{x:x+4,y:2.1,z:z+2,rot:.5+i,w:7,h:3,d:5,type:0,seed:.6,near:900,up:0}]));
  this.pb=new Prog('fire2',CITYFS+`in vec3 vP,vN,vL;in vec4 vA,vB;void main(){if(vP.y<uClip)discard;
   /* red hull, pale band, planks on deck, a white cabin; the lamps at the corners light it: before it was one black bar on the water */float up=smoothstep(.5,.8,vN.y),cab=step(2.12,vP.y);vec3 al=mix(D(150.,52.,42.),D(226.,214.,196.),smoothstep(1.15,1.25,vP.y)*smoothstep(1.75,1.65,vP.y));al=mix(al,D(150.,116.,84.)*(.80+.20*step(.12,fract(vL.z*1.4))),up);al=mix(al,mix(D(226.,220.,206.),D(120.,60.,48.),up),cab);
   vec3 lampW=vec3(1.,.62,.30)*(.16+1.5*(exp(-length(vL-vec3(sign(vL.x)*18.4,3.4,sign(vL.z)*5.))*.20)));vec3 c=al*(clight(vN,.0,vP.y)*1.3+lampW)+vec3(1.,.62,.28)*1.1*cab*(1.-up)*step(3.2,vP.y)*step(vP.y,4.3)*step(.35,fract(vL.x*.55+vL.z*.6));o=vec4(cair(c,vP),1.);vel=velo(vA,vB);}`,CITYVS+`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 iA;layout(location=3)in vec4 iB;out vec3 vP,vN,vL;out vec4 vA,vB;void main(){float c=cos(iA.w),s=sin(iA.w);vec3 p=aP*iB.xyz;vL=p;vP=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)+iA.xyz;vN=vec3(c*aN.x+s*aN.z,aN.y,-s*aN.x+c*aN.z);vA=uVP*vec4(vP,1.);vB=uPVP*vec4(vP,1.);gl_Position=vA;}`);},
 draw(X){if(X.pass==='pano')return;this.pb.use(X.u);this.b.draw();},
 glow(X){if(X.pass==='pano')return;const F=FIREW,at=q=>q[8]||F.barge[q[1]],l=F.shells.map((q,i)=>({q,i,t:(X.w-q[0])/FPS})).filter(({q,t})=>t>-F.rise&&t<6&&((X.f>4811.5||CUP.on)?q[0]>4812:q[0]<4812)&&(!q[8]||X.sky||(X.f>4811.5||CUP.on))&&X.vis([at(q)[0]+q[2],q[3],at(q)[1]],q[4]*1.7));if(!l.length)return;
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.NONE]);
  for(const{q,i,t}of l){const[x,z]=at(q),c=[x+q[2],q[3],z],A=F.col[q[6]],B=F.col[q[7]],u={...X.u,uAsp:ASP,uFk:X.cam.F,uC:c,uA:A,uB:B,uFoot:[x,3,z],uLife:F.life[q[5]],uSoft:JOURNEY?1:0};   // uSoft, the one flight only: the spark climbs to the very place, then the burst swells out of its middle over eight pictures; no hard ball, no ring with a hole

   if(t<0){this.p.use({...u,uS:[9,t+F.rise,0,i]});this.m.draw();continue;}
   const k=.17*sstep(0,.22,t)*exp(-t*.95)*sstep(6,4,t),grow=JOURNEY?.35+.65*sstep(0,.6,t):1,core=JOURNEY?.55*sstep(0,.20,t)*exp(-t*5):0;if(k>.0004){const d=V.norm(V.sub(c,X.cam.pos)),r=V.norm(V.cross(d,[0,1,0]));
    if(core>.002){this.s.use({...X.u,uG:[...c,q[4]*(.16+.50*sstep(0,.5,t))],uX:r,uY:V.cross(r,d),uL:V.mix(A,[1,.74,.42],.7),uK:[core,i*2.3]});this.q.draw();}
    this.s.use({...X.u,uG:[c[0]+3*t,c[1]-2*t,c[2],q[4]*(1.05+.10*t)*grow],uX:r,uY:V.cross(r,d),uL:V.mix(A,[1,.7,.45],.3),uK:[k,i*3.7]});this.q.draw();}
   if(t<F.life[q[5]]){this.p.use({...u,uS:[q[5],t,q[4],i*.37]});gl.bindVertexArray(this.m.vao);gl.drawElementsInstanced(gl.TRIANGLES,this.m.idx,gl.UNSIGNED_INT,0,JOURNEY&&q[5]===3?64:F.n[q[5]]);gl.bindVertexArray(null);}}
  gl.drawBuffers([gl.COLOR_ATTACHMENT0,gl.COLOR_ATTACHMENT1]);gl.disable(gl.BLEND);}};
CITY.order.push('fire');
