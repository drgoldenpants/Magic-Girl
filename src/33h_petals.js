// ---------- the flower bed of the one flight: petals she whirls up, petals in the wind, butterflies ----------
// The air she draws along behind her tears petals off the heads she brushes: they fly after her for a moment in two rolling eddies, left and right of her way, are left behind and pass the eye. Others drift by themselves over the flowers.
// Everything has its place in the land and is a pure function of the picture number m of these legs (HILLSKIP): the way she flew is asked for the picture at which a petal came loose.
const PETALS=(()=>{const P_={},I_=M.id(),hs=(i,s)=>{const q=sin(i*127.1+s*311.7+3.3)*43758.5453;return q-floor(q);};let prog=null,vao=null,buf=null;
 // colours (as they look in full sun): cosmos deep, rose, pale, white; daisy, buttercup
 const COL=[[232,104,170],[246,164,206],[251,214,232],[252,248,250],[226,72,148],[246,218,70]],WING=[[250,248,238],[250,226,96],[150,186,246],[248,150,60]];
 // her place at whole pictures, the way there (unit vector, metres a picture) and the ground under her; how thick the flowers stand there
 const T=new Map(),at=m=>{let q=T.get(m);if(q)return q;const a=LAY.herAt(m),b=LAY.herAt(m+1).p,v=V.sub(b,a.p),l=Math.hypot(...v)||1,d=V.mul(v,1/l),r=V.norm([-d[2],0,d[0]]);const w=MELD.s('K',a.p[0],a.p[2]),c=LAY.toOwn('C',I_,a.p).p,id=w<60?'K':'C',o=id==='K'?a.p:c,F=SCENES[id].fx,g=F.at(o[0],o[2])+LAY.place(id).o[1],bed=BED.at(id,o[0],o[2],F.at(o[0],o[2]));
  q={p:a.p,d,r,u:V.cross(r,d),l,g,am:bed.am*sstep(.12,.6,bed.g),g_:bed.g,c:[bed.a,bed.b]};T.set(m,q);return q;};
 const A0=1540,A1=1868,LIFE=46,PER=16;
 const lin=(q,x,y,z)=>[0,1,2].map(i=>q.p[i]+q.r[i]*x+q.u[i]*y+q.d[i]*z);
 // the k-th petal that came loose at picture m0, t pictures later: place; null: there is none
 const loose=(m0,k,t)=>{const i=m0*PER+k,q=at(m0),h=s=>hs(i,s);if(h(1)>q.am*1.15)return null;const s=t/FPS,sd=h(2)<.5?-1:1,V0=q.l*FPS*mix(.55,1.02,h(3)),kd=mix(1.1,2.6,h(4)),z=V0*(1-exp(-kd*s))/kd-.55-.9*h(5),
   ro=mix(.10,.62,h(6))*(1+1.5*(1-exp(-2.2*s))),an=TAU*h(7)+sd*mix(5,10,h(8))*(1-exp(-1.5*s))/1.5*1.5,cx=sd*(.42+.55*(1-exp(-1.8*s))),low=q.g+.45-q.p[1],cy=mix(low,.05,.35+.5*h(9))+.55*(1-exp(-1.6*s))-.35*s*s*mix(.3,1,h(10)),
   p=lin(q,cx+cos(an)*ro+.10*sin(s*5+i),cy+sin(an)*ro*.8,z);p[1]=max(p[1],q.g+.12);return{p,i,q,s};};
 // petals that drift over the flowers by themselves: three to every metre of the way, within some metres of it
 const drift=(m0,k,m)=>{const i=m0*7+k+5e5,q=at(m0),h=s=>hs(i,s);if(h(1)>q.am*.8)return null;const s=(m-m0)/FPS,x=(h(2)-.5)*2;return{p:V.add(lin(q,Math.sign(x)*(1.1+6.5*abs(x)**1.3)+.35*sin(s*1.9+h(3)*9),0,h(4)),[.9*s,q.g-q.p[1]+.6+2.6*h(5)**1.6+.25*sin(s*2.7+h(6)*9)-.22*s,.35*s]),i,q,s:s+9};};
 // butterflies: [picture at which she comes by, metres beside her way (right +), height over the ground, colour, size]
 const FLIES=[[1556,2.3,1.15,0,.050],[1571,-2.8,1.35,1,.046],[1577,-2.2,1.6,1,.044],[1598,3.1,1.5,2,.040],[1612,-1.9,1.35,0,.052],[1616,-2.5,1.75,0,.046],[1634,2.4,1.6,3,.056],[1651,-3.0,1.5,1,.046],[1662,2.0,1.35,2,.040],[1667,2.7,1.7,2,.038],[1688,3.2,1.5,0,.050],[1706,2.4,1.45,3,.056],[1722,3.4,1.9,1,.046],[1741,-2.6,1.6,0,.050],[1746,2.7,1.5,0,.048],[1766,-2.3,1.5,2,.042],[1783,2.5,1.5,1,.048],[1801,-2.7,1.6,3,.056],[1819,2.6,1.5,0,.050],[1826,3.3,1.8,1,.044]];
 const fly=(j,m)=>{const[c,x,y,k,z]=FLIES[j],q=at(c),s=(m-c)/FPS,w=j*1.7;const p=[lin(q,x+.55*sin(s*2.1+w)+.2*sin(s*5.3+w*2),0,.6*cos(s*1.7+w)),0];p[0][1]=q.g+y+.22*sin(s*4.3+w)+.10*sin(s*9.1+w*3);return{p:p[0],k,z,w,s};};
 const VS=`#version 300 es
precision highp float;layout(location=0)in vec4 iP;layout(location=1)in vec4 iQ;layout(location=2)in vec4 iA;layout(location=3)in vec4 iC;uniform mat4 uVP,uPVP;uniform vec3 uEye;uniform vec2 uRes;out vec2 q;out vec3 vN,vW;flat out vec4 vC;out float vF;
// iP: place, size | iQ: place one shutter earlier, kind (0 petal, 1 and 2: left and right wing) | iA: turns, flap | iC: colour, share
mat3 rot(vec3 a){vec3 s=sin(a),c=cos(a);return mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y)*mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x)*mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.);}
void main(){int v=gl_VertexID%6,s=gl_VertexID/6;float a=float(v==1||v==2||v==4),b=float(v==2||v==4||v==5);q=vec2(a*2.-1.,(float(s)+b)/4.);float z=iP.w*(iQ.w<.5?smoothstep(.9,2.1,distance(iP.xyz,uEye)):smoothstep(.6,1.4,distance(iP.xyz,uEye)));vec3 p,n;
 if(iQ.w<.5){float c=q.y-.5;p=vec3(q.x*.40*z,(.55*c*c+.22*q.x*q.x*.4)*z,c*z);n=normalize(vec3(-.35*q.x,1.,-1.1*c));}
 else{float e=iQ.w<1.5?-1.:1.,f=iA.w;q.x=q.x*.5+.5;p=vec3(e*q.x*cos(f),q.x*sin(f),(q.y-.5)*1.25)*z;n=vec3(-e*sin(f),cos(f),0.);}
 mat3 R=rot(iA.xyz);p=R*p;vN=R*n;vec3 w0=iP.xyz+p;vW=w0;vec4 A=uVP*vec4(w0,1.),B=uPVP*vec4(iQ.xyz+p,1.);
 // drawn out along the way it moves in the picture while the shutter is open
 vec4 c=uVP*vec4(iP.xyz,1.),d=uPVP*vec4(iQ.xyz,1.);vec2 m=(c.xy/max(c.w,.05)-d.xy/max(d.w,.05))*uRes;float l=length(m),sz=z*uRes.y*1.4/max(c.w,.05);vec2 o=(A.xy/max(A.w,.05)-c.xy/max(c.w,.05))*uRes;bool back=dot(o,m)<0.;if(c.w>.2&&d.w>.2&&back)A=B;
 // seen from the edge a petal is thinner than a point of the picture and would fall into dots: it keeps a width of some points across the way it is drawn out
 if(iQ.w<.5){vec4 X=uVP*vec4(iP.xyz+R*vec3(.4*z,0.,0.),1.),Z=uVP*vec4(iP.xyz+R*vec3(0.,0.,.5*z),1.);vec2 s0=c.xy/max(c.w,.05),ex=(X.xy/max(X.w,.05)-s0)*uRes,ez=(Z.xy/max(Z.w,.05)-s0)*uRes,ln=length(m)>length(ez)?m:ez,nm=normalize(vec2(-ln.y,ln.x)+1e-4);float e=dot(ex,nm),th=min(1.6*uRes.y/540.+.8,sz*.16);A.xy+=nm*(e<0.?-1.:1.)*q.x*max(0.,th-abs(e))/uRes*A.w;}
 vF=max(.45,sz/(sz+l*.7));vC=iC;gl_Position=c.w<.2||d.w<.2?vec4(9.,9.,9.,1.):A;}`,
 FS=`in vec2 q;in vec3 vN,vW;flat in vec4 vC;in float vF;uniform vec3 uL,uEye;uniform float uKd;layout(location=0)out vec4 o;
void main(){float a;vec3 c=vC.rgb;if(uKd<.5){float w=pow(sin(3.1416*clamp(.10+q.y*.74,0.,1.)),.75),n=.035*sin(q.x*9.)*smoothstep(.6,1.,q.y);a=smoothstep(1.,.80,abs(q.x)/max(w,.05)+smoothstep(.93+n,1.02+n,q.y));c*=mix(vec3(.94,.74,.84),vec3(1.),smoothstep(.0,.45,q.y))*(1.-.10*pow(abs(sin(q.x*11.)),6.));}
 else{vec2 p=vec2(q.x,q.y-.5);float u=length((p-vec2(.42,-.17))*vec2(1.75,2.7)),l=length((p-vec2(.32,.20))*vec2(2.35,2.9)),r=min(u,l);a=smoothstep(1.,.90,r);c*=mix(vec3(1.),vec3(.16,.13,.12),smoothstep(.80,.94,r)*.75+.7*smoothstep(.07,.03,p.x));}
 if(a<.02)discard;vec3 n=normalize(vN),v=normalize(uEye-vW);if(dot(n,v)<0.)n=-n;float l=dot(n,uL),lt=.74+.46*max(l,0.)+.36*max(-l,0.);a*=vF*vC.a;o=vec4(c*lt,1.)*a;}`;
 P_.list=(m,sh)=>{const L=[[],[]],put=(k,p,q,z,kd,a,c,al)=>L[k].push(...p,z,...q,kd,...a,...c,al);
  for(let m0=max(A0,Math.ceil(m-LIFE));m0<=min(m,A1);m0++)for(let k=0;k<PER;k++){const t=m-m0,a=loose(m0,k,t);if(!a)continue;const b=loose(m0,k,max(0,t-sh)),h=s=>hs(a.i,s),w=mix(5,13,h(12)),c=COL[a.q.c[h(13)<.75?0:1]===3?3:a.q.c[h(13)<.75?0:1]===4?5:h(14)*3.6|0];put(0,a.p,b.p,mix(.030,.052,h(15))*sstep(0,3,t),0,[TAU*h(16)+a.s*w,TAU*h(17)+a.s*w*.7,a.s*w*.4,0],c.map(v=>Math.pow(v/255,2.2)),1-sstep(LIFE-12,LIFE,t));}
  for(let m0=max(A0,Math.ceil(m-4));m0<=min(m+26,A1);m0++)for(let k=0;k<3;k++){const a=drift(m0,k,m);if(!a)continue;const b=drift(m0,k,m-sh),h=s=>hs(a.i,s),w=mix(2,6,h(12)),c=COL[h(14)*4.2|0];put(0,a.p,b.p,mix(.022,.038,h(15)),0,[TAU*h(16)+a.s*w,TAU*h(17)+a.s*w*.6,a.s*w*.5,0],c.map(v=>Math.pow(v/255,2.2)),1-sstep(18,26,m0-m));}
  FLIES.forEach((q,j)=>{if(abs(q[0]-m-13)>19)return;const a=fly(j,m),b=fly(j,m-sh),f=.35+.95*sin(a.s*TAU*(5.1+.5*sin(a.w))+a.w),c=WING[a.k].map(v=>Math.pow(v/255,2.2));for(const e of[1,2])put(1,a.p,b.p,a.z*1.25,e,[.18*sin(a.s*3+a.w),a.w*2+.8*sin(a.s*1.3+a.w),.15*sin(a.s*4),f],c,1-sstep(27,32,q[0]-m));});return L;};
 // k: scene that is being drawn, m: picture number of these legs, cam, pc: her lens, rt: the layer she is on, over: how far she has come into the flower hill
 P_.draw=(k,S,m,cam,pc,rt,over)=>{if(m<A0-26||m>A1+LIFE||Object.prototype.hasOwnProperty.call(gl,'drawArrays'))return;const sh=.11,E=LAY.eye(m),E0=LAY.eye(m-sh),F=cam.F,vp=e=>M.mul(M.persp(F,ASP,.05,400),M.invRigid([...e.w.slice(0,12),...e.p,1])),L=P_.list(m,sh),g=gl;
  prog||=new Prog('petals',FS,VS);if(!vao){vao=g.createVertexArray();buf=g.createBuffer();g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,buf);for(let i=0;i<4;i++){g.enableVertexAttribArray(i);g.vertexAttribPointer(i,4,g.FLOAT,false,64,i*16);g.vertexAttribDivisor(i,1);}g.bindVertexArray(null);}
  const sun=M.dir(M.ry(-rad(LAY.place(over<.5?'K':'C').y)),over<.5?SCENES.K.L:azel(53,36));rt.bind();g.drawBuffers(rt.at.map((a,i)=>i?g.NONE:a));g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.depthMask(false);g.disable(g.CULL_FACE);g.enable(g.BLEND);g.blendEquation(g.FUNC_ADD);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
  for(const i of[0,1])if(L[i].length){prog.use({uVP:vp(E),uPVP:vp(E0),uEye:E.p,uRes:[rt.w/2,rt.h/2],uL:sun,uKd:i});g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,buf);g.bufferData(g.ARRAY_BUFFER,new Float32Array(L[i]),g.DYNAMIC_DRAW);g.drawArraysInstanced(g.TRIANGLES,0,24,L[i].length/16);}
  g.bindVertexArray(null);g.drawBuffers(rt.at);g.depthMask(true);g.disable(g.BLEND);};
 return P_;})();
