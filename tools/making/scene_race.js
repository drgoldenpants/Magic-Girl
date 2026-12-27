// ---------- the making of, scene 7: the race. The course is drawn as a ribbon of lines, the red car as a drawing in the air whose parts come together and lock; its wheels start to turn, it runs over a road of
// simulated bumps, air flows over its wings, the ways of the others lie on the road as lines of light. Then clay, paint, wet road and spray, and last the floodlights, whose masts grow from the ground up ----------
// Times are pictures k of this scene (0 to 111; before 0 the town is still there, from 82 on the race comes loose again). From KT.end on nothing of all this is drawn any more: what is left is the film.
MK.def.race={odust:.6,glow:[.85,1.3,.3,.06],out:[-22,0],lamps:.72,v:k=>4248+.66*Math.max(k,-14),d0:2.2,d1:520,span:.55,cell:7,y0:0,rise:.012,fly:.05,sink:1.2,useZ:1,grid:0,also:'nq',back:.6,skyd:.8,clay:[.34,.38,.45],
 line:k=>mix(-.12,1.75,clamp((k+24)/62,0,1)),sim:k=>mix(-.12,1.7,clamp((k-2)/50,0,1)),in:[21,69],tint:[.32,.80,1.30]};
const MKR=(()=>{
 const C01=(a,b,k)=>clamp((k-a)/(b-a),0,1),SS=(a,b,k)=>sstep(a,b,k),KT={end:76};
 // the parts of the car: [first line, all lines there, sets off, is in its place], and how far from its place it is drawn: to the side (away from the middle), up, back
 const PART=[{t:[-6,6,8,15],o:[-.20,.42,-.25]},   // 0 body
  {t:[-9,2,4,11],o:[0,-.02,1.0]},            // 1 floor
  {t:[-3,7,13,21],o:[0,.20,-1.1]},             // 2 front wing
  {t:[-3,7,15,23],o:[-.22,.36,.15]},              // 3 rear wing
  {t:[-2,7,10,18],o:[.62,.15,0]},             // 4 suspension
  {t:[-1,8,17,25],o:[.95,.0,0]},              // 5 front wheels
  {t:[-1,8,19,27],o:[.85,.0,0]},              // 6 rear wheels
  {t:[-3,7,11,19],o:[-.28,.70,-.3]}];            // 7 hoop and canopy
 // into its place: slowly off, fast, a hair too far and back
 const lock=x=>{if(x<=0)return 0;if(x>=1)return 1;const u=x<.72?.5*Math.pow(x/.72,2.6)*2:1;return x<.72?u*1.0:1+.045*Math.sin((x-.72)/.28*PI)*(1-(x-.72)/.28);};
 const S={KT,PART,on:0,k:0,geo:null};
 // ---- the state of the car at picture k
 // the road of the simulation: metres that have run under the car, and its waves
 const run=k=>.42*Math.max(k-24,0)+.012*Math.max(k-24,0)**1.5,amp=k=>SS(24,31,k)*(1-SS(45,55,k)),bump=s=>.050*Math.sin(s*1.9)+.036*Math.sin(s*3.3+1.)+.018*Math.sin(s*6.1+.4);
 // body on its springs: the mean of what the wheels did a moment ago
 const body=(k,z)=>{let a=0,w=0;for(let i=0;i<14;i++){const e=Math.exp(-i*.22)*Math.cos(i*.42);a+=e*bump(run(k-i*.8)-z);w+=Math.exp(-i*.22);}return a/w*.9;};
 S.car=k=>{const e=PART.map(p=>lock(C01(p.t[2],p.t[3],k))),d=PART.map(p=>C01(p.t[0],p.t[1],k)*1.5),fl=PART.map(p=>Math.exp(-Math.pow((k-p.t[2]-(p.t[3]-p.t[2])*.72)/2.2,2))),A=amp(k),f=body(k,-4.2)*A,r=body(k,0)*A;
  // the wheels: ever faster, at the end one whole turn from picture to picture, so that they seem to stand, as in the film
  let spin=0;for(let i=18;i<k;i++)spin+=2*PI*SS(18,58,i+.5);const all=(()=>{let s=0;for(let i=18;i<58;i++)s+=2*PI*SS(18,58,i+.5);return s;})();
  return{uE:e.flatMap((v,i)=>[v,d[i],fl[i],0]),uO:PART.flatMap(p=>[...p.o,0]),uWh:[bump(run(k)+4.2),bump(run(k)+4.2-.35),bump(run(k)),bump(run(k)-.35)].map(v=>v*A),uBd:[(f+r)/2,(r-f)/4.2,A*.012*Math.sin(k*.33),0],spin:spin-all,
   uC:[mix(-.15,1.5,C01(34,52,k)),mix(-.15,1.5,C01(43,62,k)),1-SS(50,62,k),k]};};
 // ---- the vertex step of the car, with its parts on the move. aQ: part, chance number of the piece, side and kind of wheel (0 none, 1 turns, 2 only goes up and down), how far along the car
 const ASM=`uniform vec4 uE[8],uO[8],uWh,uBd;uniform float uSp;
vec3 asmR(vec3 q){if(aQ.z>.5&&aQ.z<1.5){float zc=q.z<-2.?-4.2:0.,c=cos(uSp),s=sin(uSp);vec2 d=q.yz-vec2(.36,zc);q.yz=vec2(.36,zc)+vec2(c*d.x+s*d.y,-s*d.x+c*d.y);}return q;}
vec3 asmP(vec3 q){int p=int(aQ.x+.5);float sd=sign(q.x),wy=q.z<-2.?(sd<0.?uWh.x:uWh.y):(sd<0.?uWh.z:uWh.w),by=uBd.x+uBd.y*(q.z+2.1)+uBd.z*q.x;float w=p==5||p==6?1.:p==4?smoothstep(.18,.62,abs(q.x)):0.;q=asmR(q);q.y+=mix(by,wy,w);
 float e=1.-uE[p].x;vec3 o=uO[p].xyz;if(p>=4&&p<7)o.x*=sd;if(p==6&&sd<0.)o=vec3(.20,.62,-.35);/* she flies close beside this wheel: it comes from above, not through her */q+=o*e;/* each piece of a part has a little way of its own */q+=(vec3(fract(aQ.y*7.1),fract(aQ.y*13.7),fract(aQ.y*29.3))-.5)*vec3(.22,.20,.30)*e;return q;}
`;
 const IN='layout(location=5)in vec4 aQ;',P={};
 const progs=()=>{if(P.car)return;MK.busy++;
  // the car itself: a dark body under its lines, clay, then the paint of the film. All fronts run along the car, from its nose to the rear lamp
  P.car=new Prog('rcar',FS_RCAR.replace('void main(){','void carMain(){')+`
flat in int kP;in vec3 kQ;in float kA;uniform vec4 uE[8],uC;
void main(){float g=(n3(vR*9.)-.5)*.14,a=uE[kP].y-kA-.10;if(a+g<0.)discard;float kr=kQ.z*.72+clamp(kQ.y,0.,1.)*.28,C=uC.x-kr+g*.5,F=uC.y-kr+g*.35;carMain();vec3 n=normalize(vRN),v=normalize(uEyeC-vR),film=oC.rgb;if(!gl_FrontFacing)n=-n;vec3 N=normalize(mat3(uM)*n);float rim=1.-abs(dot(n,v)),up=.5+.5*N.y;
 vec3 dk=vec3(.004,.005,.012)+vec3(.016,.013,.022)*rim*rim+vec3(.40,.15,.05)*exp(-pow(a*9.,2.))*.12;
 vec3 al=vM==12?vec3(.12,.125,.14):vM>=5&&vM<=11?vec3(.20,.21,.23):vec3(.33,.33,.34),cl=al*(vec3(1.05,1.,.94)*max(dot(N,normalize(vec3(-.45,.8,.35))),0.)*.95+mix(vec3(.10,.11,.13),vec3(.34,.40,.50),up))*mix(.35,1.,smoothstep(.0,.5,vR.y+.1+up*.2));
 vec3 c=mix(dk,cl,smoothstep(-.02,.24,C));c+=vec3(.25,.60,1.2)*exp(-C*C*900.)*.35;c=mix(c,film,smoothstep(-.02,.30,F));c+=vec3(1.4,.55,.18)*exp(-F*F*1600.)*.08;oC=vec4(c,1.);}`,
   VS_RCAR.replace('uniform mat4 uVPo',IN+'flat out int kP;out vec3 kQ;out float kA;uniform mat4 uVPo').replace('void main(){',ASM+'void main(){').replace('vA=aA.yzw;','kP=int(aQ.x+.5);kA=aQ.w;kQ=vec3(aQ.y,q.y,clamp((aP.z+5.4)/6.4,0.,1.));{vec3 q0=q;q=asmP(q);if(aQ.z>.5&&aQ.z<1.5){vec3 b=asmR(vec3(0.,.36,q0.z<-2.?-4.2:0.)+vRN)-vec3(0.,.36,q0.z<-2.?-4.2:0.);vRN=b;}}vA=aA.yzw;'));
  // its lines
  const occ=`uniform sampler2D uCZ,uWZ;uniform vec2 uPx;in float vD,vW;float seen(float e){vec2 u=gl_FragCoord.xy*uPx;float g=texture(uCZ,u).z;return g>0.&&vD>g+e?0.:1.;}float seenW(){vec2 u=gl_FragCoord.xy*uPx;float d=abs(texture(uWZ,u).w);return d>0.&&vW>d*1.06+.8?0.:1.;}`;
  P.net=new Prog('mkrnet','in vec4 vK;in float vZ;layout(location=0)out vec4 o;'+occ+`uniform vec4 uC,uKl;uniform vec4 uE[8];void main(){int p=int(vK.x+.5);float a=uE[p].y-vK.w;if(a<0.)discard;float hot=2.6*exp(-a*a*420.)+1.5*uE[p].z,C=uC.x-vZ,F=uC.y-vZ;float k=(1.-.72*smoothstep(0.,.12,C))*(1.-smoothstep(-.02,.10,F))*seen(.05);o=vec4(mix(uKl.rgb,vec3(1.,.92,.78),clamp(hot*.35,0.,.8))*(1.+hot)*uKl.a*k,1.);}`,
   `#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=2)in vec4 aA;${IN}uniform mat4 uVPo,uM;uniform vec3 uEyeO;out vec4 vK;out float vZ,vD,vW;
${ASM}void main(){vec3 q=aP;int m=int(aA.x+.5)-50;if(m==23)q=vec3(q.x*2.15,.595+(q.y-.608)*.86,-2.62+(q.z+2.507)*3.0);else if(m==11)q.y=min(q.y,.60);vZ=clamp((aP.z+5.4)/6.4,0.,1.);q=asmP(q);vK=aQ;vec4 w=uM*vec4(q,1.);vD=length(uEyeO-w.xyz);gl_Position=uVPo*w;vW=gl_Position.w;}`);
  // free lines and bands of light: place, colour with strength, whether the world hides them
  P.line=new Prog('mkrline','in vec4 vK;in vec2 vF;layout(location=0)out vec4 o;'+occ+`void main(){float e=1.-smoothstep(.35,1.,abs(vF.y));o=vec4(vK.rgb*vK.a*e*seen(.10)*(vF.x>.5?seenW():1.),1.);}`,
   `#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec4 aK;layout(location=2)in vec2 aF;uniform mat4 uVPo;uniform vec3 uEyeO;out vec4 vK;out vec2 vF;out float vD,vW;void main(){vK=aK;vF=aF;vD=length(uEyeO-aP);gl_Position=uVPo*vec4(aP,1.);vW=gl_Position.w;}`);
  // drops that become mist: place, size in metres, strength, how soft
  P.drop=new Prog('mkrdrop','in vec2 vK;layout(location=0)out vec4 o;'+occ+`uniform vec3 uCo;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;o=vec4(uCo*vK.x*mix((1.-r)*(1.-r),exp(-r*3.5)*(1.-r),vK.y)*seen(.3),1.);}`,
   `#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aK;uniform mat4 uVPo;uniform vec3 uEyeO;uniform float uPxM;out vec2 vK;out float vD,vW;void main(){vK=aK.yz;vD=length(uEyeO-aP);gl_Position=uVPo*vec4(aP,1.);vW=gl_Position.w;float s=aK.x*uPxM/max(vW,.1);gl_PointSize=clamp(s,1.6,240.);vK.x*=min(1.,s*s/2.56)*smoothstep(.9,2.4,vW);}`);
  P.add=new Prog('mkradd',MK.SOFT+'in vec2 uv;out vec4 o;uniform sampler2D uC,uL;void main(){vec4 c=texture(uC,uv);vec3 l=texture(uL,uv).rgb;vec3 g=vec3(0.);for(int i=0;i<12;i++){float a=float(i)*.5236;g+=texture(uL,uv+vec2(cos(a)*.5625,sin(a))*(i%2==0?.004:.010)).rgb;}l=l*1.1+g/12.*.8;l=soft(l);o=vec4(1.-(1.-min(c.rgb,1.))*(1.-min(l,1.)),c.a);}');
  S.CZ=new RT(W,H,1,{nearest:true,fmt:gl.RGBA32F});S.vb=gl.createBuffer();S.va=gl.createVertexArray();S.va2=gl.createVertexArray();mesh();MK.busy--;};
 // ---- the pieces of the car: what hangs together is one piece, and every piece belongs to a part
 const mesh=()=>{const g=hsMesh('car.bin'),ns=g.head.sym;let nv=0;for(let i=0;i<ns;i++)nv=max(nv,g.idx[i]+1);const n=g.n,par=new Int32Array(n).map((_,i)=>i),fi=x=>{while(par[x]!==x)x=par[x]=par[par[x]];return x;},key=new Map();
  const wd=new Int32Array(n);for(let i=0;i<n;i++){const q=[0,1,2].map(c=>Math.round(g.pos[i*3+c]*2000)).join();if(key.has(q)){wd[i]=key.get(q);par[fi(i)]=fi(wd[i]);}else{key.set(q,i);wd[i]=i;}}
  for(let i=0;i<g.idx.length;i+=3){par[fi(g.idx[i])]=fi(g.idx[i+1]);par[fi(g.idx[i])]=fi(g.idx[i+2]);}
  const B=new Map();for(let i=0;i<n;i++){const r=fi(i);let b=B.get(r);if(!b)B.set(r,b={n:0,lo:[9,9,9],hi:[-9,-9,-9],m:g.att[7][i],id:B.size});b.n++;for(let c=0;c<3;c++){b.lo[c]=min(b.lo[c],g.pos[i*3+c]);b.hi[c]=max(b.hi[c],g.pos[i*3+c]);}}
  for(const b of B.values()){const{lo,hi}=b,x=max(abs(lo[0]),abs(hi[0])),xm=(lo[0]+hi[0])/2,ax=z=>lo[2]>z-.40&&hi[2]<z+.40;b.w=0;const wh=abs(xm)>.55&&hi[1]<.75&&(ax(0)||ax(-4.2));
   if(wh&&abs(xm)>.70&&(hi[2]-lo[2])<.75&&hi[1]-lo[1]>.15||wh&&(hi[1]-lo[1])>.60){b.p=ax(0)?6:5;b.w=1;}
   else if(b.m===23||b.m===20||b.m===11&&lo[1]>.4||lo[1]>.60&&hi[2]<-1.95&&lo[2]>-3.2&&x<.40)b.p=7;
   else if(hi[2]<-4.7)b.p=2;
   else if(lo[2]>-.08&&hi[1]>.60&&hi[2]>.36&&lo[1]>.40)b.p=3;
   else if((ax(0)||ax(-4.2))&&x>.50&&hi[2]-lo[2]<.60&&lo[1]>.09)b.p=4;
   else if(hi[1]<.38)b.p=1;else b.p=0;b.h=hash1(b.id*3.7+1.3);}
  S.parts=[...B.values()];
  // four numbers for every corner, in the order of buildCar (21_car.js): the right half and the middle, then the mirrored ones
  const Q=new Float32Array((n+nv)*4),put=(o,i,s)=>{const b=B.get(fi(i)),z=(g.pos[i*3+2]+5.4)/6.4;Q[o]=b.p;Q[o+1]=s<0?fract(b.h+.37):b.h;Q[o+2]=b.w;Q[o+3]=clamp(.62*(b.p===0||b.p===1?z:fract(b.h*5.3)*.4+.6*abs(g.pos[i*3])/1.1)+.36*b.h,0,1);};for(let i=0;i<n;i++)put(i*4,i,1);for(let i=0;i<nv;i++)put((n+i)*4,i,-1);
  S.qb=gl.createBuffer();for(const m of[CAR.race]){gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,S.qb);gl.bufferData(gl.ARRAY_BUFFER,Q,gl.STATIC_DRAW);gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,4,gl.FLOAT,false,0,0);}
  // the lines: every edge where the surface bends sharply or ends, and a net over all, as fine as the piece is small
  const pos=i=>[g.pos[i*3],g.pos[i*3+1],g.pos[i*3+2]],N=n+nv,ed=new Map(),NET=new Set(),L=[],Lw=[],add=(a,b,mir,o)=>{o.push(a,b);if(mir)o.push(a+n,b+n);},rep=new Map(),cellOf=b=>b.p>=5&&b.p<7?.085:b.p===0||b.p===1?.10:.085;
  const re=i=>{const b=B.get(fi(i)),c=cellOf(b),q=b.id+':'+[0,1,2].map(k=>Math.floor((g.pos[i*3+k]-b.lo[k])/c)).join();let r=rep.get(q);if(r===undefined)rep.set(q,r=i);return r;};
  for(let t=0;t<g.idx.length;t+=3){const I=[g.idx[t],g.idx[t+1],g.idx[t+2]],mir=t<ns,[a,b,c]=I.map(pos),nn=V.norm(V.cross(V.sub(b,a),V.sub(c,a)));for(let e=0;e<3;e++){const p=wd[I[e]],q=wd[I[(e+1)%3]];if(p===q)continue;const k=p<q?p*n+q:q*n+p,o=ed.get(k);if(o)o.push(nn);else ed.set(k,[mir,nn]);}
   const R=I.map(re);for(let e=0;e<3;e++){const p=R[e],q=R[(e+1)%3];if(p===q)continue;const k=p<q?p*n+q:q*n+p;if(NET.has(k))continue;NET.add(k);const turn=B.get(fi(p)).w;add(p,q,mir&&p<nv&&q<nv,turn?Lw:L);}}
  const F=[],Fw=[];for(const[k,o]of ed){const p=Math.floor(k/n),q=k%n,l=V.len(V.sub(pos(p),pos(q)));if(l<.012)continue;if(o.length===3&&V.dot(o[1],o[2])>.62)continue;if(o.length===2&&l<.03)continue;add(p,q,o[0]&&p<nv&&q<nv,B.get(fi(p)).w?Fw:F);}
  S.ix={};for(const[nm,a]of Object.entries({L,Lw,F,Fw})){const b=gl.createBuffer();gl.bindVertexArray(null);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(a),gl.STATIC_DRAW);S.ix[nm]={b,n:a.length};}MK.stat.race='net '+L.length/2+' '+Lw.length/2+' edges '+F.length/2+' '+Fw.length/2;gl.bindVertexArray(null);};
 const fract=x=>x-Math.floor(x);
 // the glow of the rear lamp comes with the lamp, not before
 S.red=()=>S.on?Math.pow(SS(50,66,S.k),2.2):1;S.dim=()=>{const F=SCENES.F;F.mkrG=S.red;if(F.mkr)return;F.mkr=1;MK.busy++;F.ps=new Prog('ns',FS_NS.replace(/void\s+main\s*\(\s*\)\s*\{/,'uniform float uMkL;void main(){').replace(/\}\s*$/,' if(vK>5.5&&vK<7.5)o*=uMkL;}'),VS_NS);MK.busy--;for(const[p,f]of[[F.ps,o=>({...o,uMkL:F.mkrG()})],[F.pg,o=>o.uGl==null?o:({...o,uGl:o.uGl*F.mkrG()})]]){const own=p.use;p.use=function(o){return own.call(this,o?f(o):o);};}};
 // ---- while the picture of the film is built (the bent road is known only then) the lines of the scene are laid out in its room
 S.lamp=(k,z)=>SS(56+min(z,320)*.018,66+min(z,320)*.018,k);S.mast=(k,z)=>SS(16+min(z,320)*.03,38+min(z,320)*.03,k);
 {const own=SCENES.F.build;SCENES.F.build=function(f,A,B){const G=own.call(this,f,A,B);if(!S.on)return G;S.dim();const k=S.k;
  if(k<KT.end){// the masts of the film grow, their lamps come on last, from near to far
   const o=G.o,sp=G.sp;for(let i=0;i<o.length;i+=10){const K=o[i+8],z=-o[i+2]-A.S;if(K===27){const g=S.mast(k,z);o[i+1]*=g;o[i+4]*=g;}else if(K===16||K===6||K===37)o[i+9]*=S.lamp(k,z);}for(let i=0;i<sp.length;i+=12){const g=S.lamp(k,sp[i+6]||60);sp[i+8]*=g;sp[i+9]*=g;sp[i+10]*=g;}}
  if(MK.pass==='film')layout(f,A,k);return G;};}
 const layout=(f,A,k)=>{const L=[],T=[],D_=[],lane=A.lane,S0=A.S,at=(x,y,s)=>LAP.now?LAP.pt(x,y,s):[x-lane,y,-s],ln=(p,q,c,a,b=a,w=1)=>{if(a<=.002&&b<=.002)return;L.push(...p,...c,a,w,0,...q,...c,b,w,0);};
  // a band of light on the ground, h metres wide to each side, with soft edges
  const band=(p,q,n,h,c,a,b)=>{if(a<=.002&&b<=.002)return;const u=V.mul(n,h),P=[[V.sub(p,u),-1,a],[V.add(p,u),1,a],[V.add(q,u),1,b],[V.sub(q,u),-1,b]];for(const i of[0,1,2,0,2,3])T.push(...P[i][0],...c,P[i][2],1,P[i][1]);};
  const BL=[.24,.62,1.],WH=[.75,.90,1.],OR=[1.,.62,.28];
  // the course: both edges, a line in the middle, ribs across. It runs out before her
  {const F=mix(2,460,Math.pow(C01(-26,14,k),1.7)),out=1-SS(30,52,k),e=s=>{const d=s-S0,h=F-d;return h<0?0:(1+2.4*exp(-h*h/(40+d*2)))*out*1.05/(1+d*.004);};
   if(out>0)for(let s=Math.ceil((S0-2)/3)*3;s<S0+F&&s<S0+460;s+=s-S0<60?3:6){const w=s+(s-S0<60?3:6),a=e(s),b=e(w),lx=WAY.at(WAY.LX,s),rx=WAY.at(WAY.RX,s),lx1=WAY.at(WAY.LX,w),rx1=WAY.at(WAY.RX,w);for(const[x,x1,h]of[[lx,lx1,.07],[rx,rx1,.07],[lx+1.0,lx1+1.0,.03],[rx-1.0,rx1-1.0,.03]])band(at(x,.03,s),at(x1,.03,w),[1,0,0],h*(1+(s-S0)*.010),BL,a,b);for(const[x,x1]of[[lx,lx1],[rx,rx1]])ln(at(x,.03,s),at(x1,.03,w),WH,a*.9,b*.9);
    if(s%6===0||s-S0<60)ln(at(lx,.03,s),at(rx,.03,s),BL,a*.55,a*.55);if(s%12===0&&s-S0<200){for(const x of[lx,rx]){ln(at(x,0,s),at(x,1.1,s),BL,a*.7);ln(at(x,1.1,s),at(WAY.at(x===lx?WAY.LX:WAY.RX,s+12),1.1,s+12),BL,a*.5,e(s+12)*.5);}}}}
  // the sky before it is there: a dome of lines round her
  {const on=SS(0,12,k)*(1-SS(38,54,k))*.42,e=A.cc.pos,pt=(a,h)=>V.add(e,V.mul([Math.sin(a)*Math.cos(h),Math.sin(h),-Math.cos(a)*Math.cos(h)],900));if(on>0){const g=mix(0,1.25,C01(0,30,k)),lit=h=>on*sstep(-.02,.06,g-h)*(1+2.2*exp(-Math.pow((g-h)*9,2)));
   for(let i=-9;i<=9;i++)for(let j=0;j<16;j++){const a=i*.13,h=j*.05,w=h+.05;ln(pt(a,h),pt(a,w),BL,lit(h)*.5,lit(w)*.5);if(i<9&&j%2===0&&j)ln(pt(a,h),pt(a+.13,h),BL,lit(h)*.5);}}}
  // the ways of the others, each in the colour of its car: where it has been and where it will be
  {const n=f+4453,on=SS(4,16,k)*(1-SS(48,66,k)),rows=PACK.list(n);if(on>0)rows.forEach(({q},i)=>{const c0=D(...RLIV.cars[q[0]][0]),m=max(...c0,.02),c=c0.map(v=>.12+.88*Math.pow(v/m,.8)),t0=4+i*1.1,g=C01(t0,t0+26,k),here=PACK.at(q,n)[1];if(g<=0)return;let p0=null,a0=0;const s0=max(S0+1.5,here-70),s1=mix(s0,here+130,g);
    for(let j=-44;j<=60;j+=2){const[x,s]=PACK.at(q,n+j);if(s<S0+1.2||s>s1){p0=null;continue;}const h=s1-s,pulse=.55+.45*Math.pow(.5+.5*Math.sin(s*.16-k*.75+i*2.1),3.),a=on*(.55*pulse+1.6*exp(-h*h/30)*(1-SS(.9,1,g)))/(1+(s-S0)*.010),p=at(x,.05,s);if(p0){band(p0,p,[1,0,0],.055+.0016*(s-S0),c,a0,a);}p0=p;a0=a;}});}
  // the masts: two legs that lean together, struts between them, the frame of the lamps on top
  for(const l0 of RACEL.lamps){const l=[l0[0]-lane,l0[1],l0[2]]/* 35_track.js puts the lane on twice */,z=-l[2]-S0;if(z<4||z>300)continue;const g=S.mast(k-2,z),a=(1-SS(52,64,k))*sstep(4,12,z)*(1-z/420)*1.7;if(g<=0||a<=0)continue;const y=l[1]*g,w=u=>mix(.42,.16,u/l[1]),p=(s,u)=>[l[0]+s*w(u),u,l[2]],hot=u=>a*(.75+2.2*exp(-Math.pow((u-y)*1.1,2))*(1-SS(.96,1,g)));const st=l[1]/12;for(let j=0;j<12;j++){const u0=j*st,u1=min(y,u0+st);if(u1<=u0)break;ln(p(-1,u0),p(-1,u1),BL,hot(u0),hot(u1));ln(p(1,u0),p(1,u1),BL,hot(u0),hot(u1));ln(p(j%2?1:-1,u0),p(j%2?-1:1,u1),BL,hot(u0)*.7,hot(u1)*.7);}
   const h=SS(.9,1,g)*a*1.2;if(h>0){const c=[l[0],l[1],l[2]];for(let i=0;i<4;i++){const x=v=>V.add(c,[v[0]*1.05,v[1]*.85+.1,0]),Q=[[-1,-1],[1,-1],[1,1],[-1,1]];ln(x(Q[i]),x(Q[(i+1)%4]),WH,h);}ln(V.add(c,[-1.05,.1,0]),V.add(c,[1.05,.1,0]),BL,h*.7);ln(V.add(c,[0,-.75,0]),V.add(c,[0,.95,0]),BL,h*.7);}}
  // ---- in the room of the car
  const m=A.car,cp=p=>M.pt(m,p),am=amp(k);
  // the road of the simulation under it: waves that run towards her
  if(am>0){const r=run(k),Y=z=>bump(r-z)*1.0+.012,z0=-8.4,z1=2.4,st=.4,X=[-1.35,-.9,-.45,0,.45,.9,1.35],o=z=>am*sstep(z0,z0+2.5,z)*(1-sstep(z1-1.4,z1,z))*(1-SS(.75,1.,0));const fz=fract(r/st)*st;for(let z=z0-st+fz;z<z1;z+=st){const w=z+st,h=v=>mix(0,1,clamp(Y(v)*9+.4));for(const x of X)ln(cp([x,Y(z),z]),cp([x,Y(w),w]),V.add(V.mul(BL,1-h(z)),V.mul(OR,h(z))),o(z)*.65,o(w)*.65);ln(cp([X[0],Y(z),z]),cp([X[6],Y(z),z]),V.add(V.mul(BL,1-h(z)),V.mul(OR,h(z))),o(z)*.8);}}
  // the air: lines that are lifted by the car and turn behind the ends of its wing
  {const on=SS(24,29,k)*(1-SS(50,62,k)),F=mix(-8,3.2,C01(23,37,k)),H0=[[-8,0],[-5.6,.10],[-5.1,.24],[-4.2,.46],[-3.2,.62],[-2.4,.86],[-1.9,1.02],[-1.2,.93],[-.5,.78],[.1,.80],[.5,1.02],[1.0,1.12],[2.2,1.12],[5.4,1.0]],HZ=z=>{let i=0;while(i<H0.length-2&&z>H0[i+1][0])i++;return mix(H0[i][1],H0[i+1][1],sstep(H0[i][0],H0[i+1][0],z));};
   if(on>0)for(let j=0;j<46;j++){const x0=((j%23)/22*2-1)*1.18+(hash1(j*2.3)-.5)*.06,y0=j<23?.05+.16*hash1(j*4.1):.06+.40*hash1(j*7.7),b=Math.exp(-Math.pow(abs(x0)/.62,4)),tip=abs(abs(x0)-.52)<.13?1:0,ph=hash1(j*9.1)*6.28,P0=z=>{const h=HZ(z)*b,wh=(1-b)*.30*exp(-Math.pow((z+4.2)/.7,2))+(1-b)*.32*exp(-Math.pow(z/.7,2)),y=h+wh+y0*(1-h*.25)+.06,x=x0*(1+.16*h),t=max(z-.6,0),r=tip*.20*(1-exp(-t*.7)),a=t*2.6*Math.sign(x0)+ph;return[x+r*(Math.cos(a)-Math.cos(ph)),y+r*(Math.sin(a)-Math.sin(ph))-tip*.10*t/(1+t*.3),z];};
     let p=null,pa=0,pc=null;for(let z=-7.6;z<=min(F,5);z+=.16){const q=P0(z),v=clamp((HZ(z+.3)-HZ(z-.3))*b*1.6+.25*tip*sstep(.6,1.2,z),-.4,1),c=v>0?V.add(V.mul(BL,1-v),V.mul(OR,v)):V.add(V.mul(BL,1+v),V.mul([.45,.30,1.],-v)),u=.5+.5*Math.sin(z*1.5-k*.62+ph),a=on*(.26+1.5*u*u*u*u)*sstep(-7.6,-6,z)*(1-sstep(.9,3.0,z))+on*1.4*exp(-Math.pow((F-z)*2.2,2))*(1-SS(36,38,k)),r=cp(q);if(p)ln(p,r,c,pa*.75,a*.75);p=r;pa=a;pc=c;}}}
  // spray: drops leave the wheels as short streaks, are braked by the air, fall more slowly and spread to mist
  {const Pt=(i,t)=>{const h=j=>hash1(i*7.13+j*3.77),s=i%2?1:-1,rear=h(2)<.75,dr=(1-exp(-t*.10))/.10;return[s*(.86+(h(4)-.5)*.42)+(h(5)-.5)*.075*dr,(rear?.06:.10)+(.02+.12*h(6)*h(6)+.03*h(7))*dr*(1-.045*t)-.0004*t*t,(rear?.30:-3.86)+(.12+.30*h(3))*dr*(rear?1:1.5)];};
   for(let i=0;i<1500;i++){const h=j=>hash1(i*7.13+j*3.77),t0=42+h(0)*25,life=7+9*h(1),t=k-t0;if(t<=0||t>=life)continue;const p=Pt(i,t);if(p[1]<.015)continue;const q=t/life,mist=sstep(.22,.8,q),all=1-SS(66,76,k);
    if(t<6){const a=1.1*sstep(0,.8,t)*(1-sstep(3,6,t))*all;ln(cp(Pt(i,Math.max(t-.9,0))),cp(p),[.62,.80,1.],a*.2,a);}
    if(i%2)D_.push(...cp(p),mix(.012,.34,mist),mix(.80,.066,Math.sqrt(mist))*sstep(0,2,t)*(1-sstep(.55,1,q))*all,mist);}}
  S.geo={L,T,D:D_,m:A.car,cc:A.cc,car:S.car(k)};};
 // the car of the film, by the program above
 {const own=RCAR.draw;RCAR.draw=function(me,it,cam,pc,L,t,lane,bg){if(!S.on||it.no||me!==CAR||S.k>=KT.end||MK.pass==='peek')return own.call(this,me,it,cam,pc,L,t,lane,bg);progs();const c=S.car(S.k),keep=RCAR.prog;RCAR.prog=P.car;try{return own.call(this,me,it,cam,pc,{...L,u:{...L.u,uLampI:L.u.uLampI*S.red(),uLC:V.mul(L.u.uLC,S.red()),uE:c.uE,uO:c.uO,uWh:c.uWh,uBd:c.uBd,uC:c.uC,uSp:c.spin}},t,lane,bg);}finally{RCAR.prog=keep;}};}
 // the distance of what stands in the foreground (she and the car) is kept for the lines
 {const own=MK.put;MK.put=(rt,t)=>{own(rt,t);if(S.on&&rt===MK.FC&&S.CZ)own(S.CZ,POST.fg.tex[1]);};}
 // what lies behind the track (sky and painted town) has no form of its own, only two distances: one distance for both, or the leap between them stands in the sky as black edges
 {const own=MK.catch;MK.catch=(P,z,c)=>{own(P,z,c);if(z&&S.on)S.uK=P.mv.uK;if(z&&S.on)MK.keep(()=>{MK.DD.bind();fsq(MK.pr.far||=new Prog('mkrfar','in vec2 uv;out vec4 o;uniform sampler2D uC;void main(){o=texture(uC,uv);if(o.z>2500.)o.z=20000.;}'),{uC:MK.EZ.tex[0]});MK.put(MK.EZ,MK.DD.tex[0]);});};}
 // at this speed the colours come with the blur of the film from the first moment on: without it the ends of walls and stacks of tyres close by are hard cuts.
 // What is still clay or net there is drawn out along its way over the picture just the same (first in 24 steps, then between them); what is finished has its blur already, she and the car stay sharp
 {const own=MK.scene;MK.scene=out=>{if(S.on){MK.busy++;gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);MK.put(MK.CO,MK.FI.tex[0]);MK.busy--;}own(out);const w=S.on?SS(20,34,S.k)*(1-SS(60,74,S.k)):0;if(w<=0||!MK.gotZ)return;MK.busy++;gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);
  MK.pr.fast||=new Prog('mkrfast','in vec2 uv;out vec4 o;uniform sampler2D uC,uF,uV,uH;uniform float uK,uW,uN;uniform vec2 uE;float raw(vec2 p){if(texture(uH,p).a>.02)return 0.;vec3 f=abs(texture(uC,p).rgb-texture(uF,p).rgb);return smoothstep(.01,.06,max(f.r,max(f.g,f.b)));}void main(){vec4 c=texture(uC,uv);o=c;if(texture(uH,uv).a>.02)return;vec2 v=texture(uV,uv).xy;for(int i=0;i<4;i++){vec2 q=texture(uV,uv+vec2(i<2?-6.:6.,(i&1)==0?-6.:6.)*uE).xy;if(dot(q,q)>dot(v,v))v=q;}v*=uK;float l=length(v*vec2(1.,uE.x/uE.y));if(!(l<1e3))return;if(l>.12)v*=.12/l;float w=raw(uv);for(int i=1;i<4;i++)w=max(w,min(raw(uv+v*.12*float(i)),raw(uv-v*.12*float(i))));/* a finished post before an unfinished wall goes with the wall */w*=uW;if(w<=0.)return;v/=uN>1.5?24.:1.;float n=uN>1.5?8.:24.;vec4 s=vec4(0.);for(float i=0.;i<n;i++){vec2 p=uv+v*((i+.5)/n-.5);float k=(1.-step(.02,texture(uH,p).a))*step(0.,min(p.x,p.y))*step(max(p.x,p.y),1.)+1e-4;s+=vec4(texture(uC,p).rgb*k,k);}o.rgb=mix(c.rgb,s.rgb/s.a,w);}');
  for(const uN of[1,2]){MK.OUT.bind();fsq(MK.pr.fast,{uC:out.tex[0],uF:MK.FI.tex[0],uV:MK.EZ.tex[0],uH:MK.FC.tex[0],uK:S.uK||1,uW:w,uN,uE:[1/W,1/H]});MK.put(out,MK.OUT.tex[0]);}MK.busy--;};}
 // when the race comes loose the car goes with it: from then on it belongs to the world, not to her
 {const own=S.herOf=MK.herOf.own||MK.herOf;MK.herOf=P=>S.on&&S.k>=KT.end&&P.name==='rcar'?false:own(P);MK.herOf.own=own;}
 // ---- the lines are laid over the finished composition of this scene
 const over=(out,k)=>{const g=S.geo;if(!g||!P.car)return;MK.busy++;const R=MK.W1,c=g.car,U={uVPo:g.cc.vp,uEyeO:g.cc.pos,uCZ:S.CZ.tex[0],uWZ:MK.D0.tex[0],uPx:[1/R.w,1/R.h]};gl.disable(gl.DEPTH_TEST);R.bind([0,0,0,0]);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
  const put=(a,mode)=>{if(!a.length)return;gl.bindVertexArray(S.va);gl.bindBuffer(gl.ARRAY_BUFFER,S.vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(a),gl.DYNAMIC_DRAW);let o=0;[3,4,2].forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,36,o);o+=n*4;});MK.own.drawArrays.call(gl,mode,0,a.length/9);};
  P.line.use(U);put(g.T,gl.TRIANGLES);put(g.L,gl.LINES);
  if(c.uC[2]>0){const net=(x,I,sp)=>{P.net.use({...U,uM:g.m,uE:c.uE,uO:c.uO,uWh:c.uWh,uBd:c.uBd,uC:c.uC,uSp:sp,uKl:[...(I>0?[1.,.40,.17]:[1.,.74,.50]),abs(I)]});gl.bindVertexArray(CAR.race.vao);const eb=gl.getParameter(gl.ELEMENT_ARRAY_BUFFER_BINDING);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,x.b);MK.own.drawElements.call(gl,gl.LINES,x.n,gl.UNSIGNED_INT,0);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);};
   net(S.ix.L,.60,c.spin);net(S.ix.F,-.62,c.spin);const w=2*PI*SS(18,58,k),n=w>.05?6:1;for(let i=0;i<n;i++){const a=c.spin-w*.5*i/n;net(S.ix.Lw,.58*(n>1?1.5/n:1),a);net(S.ix.Fw,-.60*(n>1?1.5/n:1),a);}}
  if(g.D.length){P.drop.use({...U,uPxM:R.h*.5*g.cc.F*2,uCo:[.62,.80,1.]});gl.bindVertexArray(S.va2);gl.bindBuffer(gl.ARRAY_BUFFER,S.vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.D),gl.DYNAMIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12);MK.own.drawArrays.call(gl,gl.POINTS,0,g.D.length/6);}
  gl.bindVertexArray(null);gl.disable(gl.BLEND);R.resolve();MK.OUT.bind();fsq(P.add,{uC:out.tex[0],uL:R.tex[0]});MK.put(out,MK.OUT.tex[0]);MK.busy--;};
 {const own=MK.one;MK.one=(i,k,out)=>{if(MK.SC[i].name!=='race')return own(i,k,out);progs();S.k=k;S.on=1;S.geo=null;try{const r=own(i,k,out);S.on=0;if(k<KT.end)over(out,k);return r;}finally{S.on=0;}};}
 return S;})();
