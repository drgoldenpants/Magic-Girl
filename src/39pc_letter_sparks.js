// ---------- what flies out of the letter (39p_letter.js): golden sparks, drawn like those of her spell (68e_spell.js) ----------
// They stream out of the open envelope, go once round the cockpit, then the wind of the drive takes them: a long glittering trail past the eye; part of them goes after her, up over the town, and goes out there.
// A spark is a pure function of the picture: where it is at p and at p - .5 (its streak).
//  LSPARK.draw(p, o)   o: {L, L0: level frame of the red car now and half a picture before; m, m0: she; cam, pcam; from(p): where they come out, dir(p)}     LSPARK.light(p)   how much light they give, and LSPARK.at(p) where (car)
const LSPARK=(()=>{
 const T0=5725,T1=5743,N=3400,E={T0,T1};let P=null,I=null,D=null;const g5=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*t*(t*(t*6-15)+10);};
 const C=[-.01,-2.44];   // what they go round: the cockpit (x, z)
 E.light=p=>g5(T0-1,T0+7,p)*(1-g5(T1-3,T1+24,p));
 E.at=p=>[mix(-.30,-.10,g5(T0,T0+10,p)),1.16,mix(-2.55,-2.35,g5(T0+4,T1+10,p))+1.2*g5(T1,T1+24,p)];
 const init=()=>{P=new Prog('letterspark',FS_LSPK,VS_LSPK);D=new Float32Array(12*N);const g=gl;I={v:g.createVertexArray(),b:g.createBuffer(),q:g.createBuffer()};g.bindVertexArray(I.v);g.bindBuffer(g.ARRAY_BUFFER,I.q);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,8,0);g.bindBuffer(g.ARRAY_BUFFER,I.b);for(let i=0;i<3;i++){g.enableVertexAttribArray(1+i);g.vertexAttribPointer(1+i,4,g.FLOAT,false,48,16*i);g.vertexAttribDivisor(1+i,1);}g.bindVertexArray(null);
  const R=rng(4711);E.S=Array.from({length:N},(_,i)=>{const u=(i+R())/N,late=R();return{t:T0+(T1-T0)*Math.pow(u,1.15),r:R(),a:R(),b:R(),c:R(),d:R(),e:R(),h:R(),n:(R()+R()+R()-1.5)*1.1,k:(R()+R()+R()-1.5)*1.1,go:7+13*late,her:R()<.55,L:26+34*R()*R()+10*R(),big:i%9===0,col:R()};});for(const q of E.S)if(q.her)q.L=min(5788-q.t,q.L+16*q.r);};
 // place in the level frame of the car, s pictures after it came out at o in the direction d
 const way=(q,s,o,d)=>{const x=o[0]-C[0],z=o[2]-C[1],r0=Math.hypot(x,z),f0=Math.atan2(z,x),v=(1-exp(-.16*s))/.16,w=g5(0,9,s),R=mix(r0,.33+.17*q.a,w),f=f0+(q.b*.05+.205)*(s-3.2*(1-exp(-s/3.2)))/* the way round: over the nose, then back */,
   b=[o[0]+(d[0]*.030+.012*q.n)*v,o[1]+(.026+.030*q.c)*v-.0009*s*s*.5,o[2]+(d[2]*.030+.012*q.k)*v],c=[C[0]+R*cos(f),o[1]-.06+.20*(q.c-.35)+.035*sin(f*2+q.d*6)+.004*s,C[1]+R*sin(f)*1.15],m=g5(1.5,8,s);
  const a=V.mix(b,c,m),u=max(0,s-q.go),k=.40+.22*q.e,l=k*(u-9*(1-exp(-u/9)));return[a[0]+.010*u*q.n+.0035*u*(q.her?-.8:.4),a[1]+.011*u*(.6+.8*q.h)+.0006*u*u*q.h,a[2]+l];};
 E.draw=(p,o)=>{if(p<=T0||p>T1+72)return;if(!P)init();let n=0;const{L,L0,m,m0}=o;
  for(const q of E.S){const s=p-q.t;if(s<=0||s>=q.L)continue;const from=o.from(q.t,(q.d-.5)*.12),dir=o.dir(q.t),at=(s,L,m)=>{const a=M.pt(L,way(q,s,from,dir));if(!q.her)return a;const w=g5(q.go+1,q.go+17,s);if(w<=0)return a;const d=.50+.020*max(0,s-q.go-4)*(1+q.h)+.40*q.e,b=M.pt(m,[.05+.16*q.n*(1+d*.35)+.05*sin(s*.21+q.d*6),.02+.14*q.k*(1+d*.3)+.04*sin(s*.17+q.a*6),d]);return V.mix(a,b,w);},A=at(s,L,m),B=at(max(0,s-.5),L0,m0),u=s/q.L,j=12*n++;
   const c=q.col<.80?[1.,.44+.14*q.a,.07+.09*q.b]:q.col<.93?[1.,.74,.40]:[1.,.36,.12],J=(1.2+1.4*q.r)*.80*(q.big?1.7:1)*sstep(0,1.2,s)*(1-u)**1.2*(.86+.14*sin(p*(.28+.2*q.c)+q.d*50));
   D[j]=A[0];D[j+1]=A[1];D[j+2]=A[2];D[j+3]=(.0036+.0062*q.r)*(q.big?1.35:1);D[j+4]=B[0];D[j+5]=B[1];D[j+6]=B[2];D[j+7]=0;D[j+8]=c[0]*J;D[j+9]=c[1]*J;D[j+10]=c[2]*J;D[j+11]=0;}
  if(!n)return;const g=gl;g.bindVertexArray(null);g.bindBuffer(g.ARRAY_BUFFER,I.b);g.bufferData(g.ARRAY_BUFFER,D.subarray(0,12*n),g.DYNAMIC_DRAW);
  g.enable(g.DEPTH_TEST);g.depthMask(false);g.disable(g.CULL_FACE);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.drawBuffers([g.COLOR_ATTACHMENT0,g.NONE]);P.use({uVP:o.cam.vp,uPVP:o.pcam.vp,uPx:2/(H*FGK),uAsp:ASP});g.bindVertexArray(I.v);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,n);g.bindVertexArray(null);
  g.drawBuffers([g.COLOR_ATTACHMENT0,g.COLOR_ATTACHMENT1]);g.disable(g.BLEND);g.depthMask(true);};
 return E;})();
const VS_LSPK=`#version 300 es
layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;layout(location=3)in vec4 iC;uniform mat4 uVP,uPVP;uniform float uPx,uAsp;out vec2 vQ;out vec3 vC;
void main(){vec4 A=uVP*vec4(iA.xyz,1.),B=uPVP*vec4(iB.xyz,1.);float w0=A.w;if(A.w<.10||B.w<.10){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec2 a=A.xy/A.w*vec2(uAsp,1.),b=B.xy/B.w*vec2(uAsp,1.),d=a-b;float l=length(d);l=min(l*.62,.16);d=l>1e-6?normalize(d):vec2(0.,1.);b=a-d*l;float r=iA.w/w0*1.6,m=clamp(r,uPx*1.1,.020);float k=min(1.,r/m);k*=k;k*=m*2.4/(m*2.4+l)+.25*l/(m*2.4+l);k*=smoothstep(.10,.55,w0);
 vec2 n=vec2(-d.y,d.x),e=mix(b,a,aQ.y*.5+.5)+n*aQ.x*m*2.2+d*aQ.y*m*2.2;vQ=aQ;vC=iC.rgb*k;gl_Position=vec4(e/vec2(uAsp,1.)*w0,A.z,w0);}`;
const FS_LSPK=`in vec2 vQ;in vec3 vC;layout(location=0)out vec4 o;void main(){float r=dot(vQ,vQ);if(r>1.)discard;float e=1.-r;o=vec4(vC*(e*e*.60+pow(e,8.)*1.3)*mix(vec3(1.,.82,.62),vec3(1.),pow(e,6.)),0.);}`;
