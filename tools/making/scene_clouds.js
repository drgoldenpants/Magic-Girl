// Clouds and airliner: a lattice of boxes in dark air, smoke flows into it (a small simulation of its own: moved, whirled, kept from piling up), light walks through it step by step and it is cloud,
// the sea of clouds of the film spreads to the horizon. Beside her the airliner is put together out of its real mesh: ring frames, stringers, ribs, engines, skin; the air runs over the wing; then the film.
// k: -30..0 lattice | -8..34 smoke | 10..36 light | 8..50 airliner | 26..64 the film's world | from END on the plain film | at the end (S.out or MK.OUTK, as in stage.js) it comes apart in wisps over the next scene. Everything of its own is under MK.CLD; the file may be read twice.
MK.def.clouds={glow:[.62,2.4,.9,.08],v:k=>{const a=clamp(k,-30,45),b=clamp(k-45,0,17),c=clamp(k-62,0,45),d=Math.max(k-107,0);/* slow enough that the airliner stays whole until it has come apart */return 3097+(a+30)*.25+b*.25+b*b*.0044+c*.4+d*.4+d*d*.012;},
 d0:3,d1:50000,cell:900,useZ:1,plane:0,grid:.25,cloud:14,also:'cvol',star:{re:/^plbody$/,hide:/^(plbody|plnear|pllamp|pltrail|plmist)$/,cell:6,k:[10,64]},in:[-30,54]};
{const C=MK.CLD||(MK.CLD={one0:MK.one,draw0:MK.draw}),END=67,SEG=13;C.ok=C.sim=C.pv=0;
function cloudSim(NX,NY,NZ,STEPS,LN=.64){const N=NX*NY*NZ,id=(i,j,k)=>i+NX*(j+NY*k),F=()=>new Float32Array(N);let u=F(),v=F(),w=F(),d=F(),a=F(),b=F(),c=F(),e=F();const p=F(),q=F(),T=F(),out=[],sx=1,sy=NX,sz=NX*NY;
 let sd=7;const R=()=>(sd=(sd*16807)%2147483647)/2147483647,cl=(x,l,h)=>x<l?l:x>h?h:x,ss=(l,h,x)=>{x=cl((x-l)/(h-l),0,1);return x*x*(3-2*x);};
 // what it is to become: heaps of round heads on a loose floor, a lane left open for her
 const H=[];for(let n=0;n<120;n++){const far=R(),z=NZ*Math.pow(far,1.45)*.98,s=R()<.76?-1:1,x=NX*(LN+(s<0?-.09-(LN-.12)*R():.09+(.86-LN)*R())),tw=n%7===0&&z<NZ*.4?1.9:1,r=NX*(.030+.042*R())*(s>0?.62:1)*tw*(1-.35*z/NZ),y=NY*(.12+.10*R())+r*.30*(tw>1?1.6:R());if(s>0&&z>NZ*.62)continue;H.push([x,y,z,r]);const m=6+R()*6|0;for(let i=0;i<m;i++){const an=R()*6.283,el=R()*1.3,q=r*(.55+.45*R()),rr=r*(.34+.34*R());H.push([x+Math.cos(an)*Math.cos(el)*q,y+Math.sin(el)*q*1.15,z+Math.sin(an)*Math.cos(el)*q,rr]);}}
 for(const[x,y,z,r]of H)for(let k=Math.max(0,z-r-2|0);k<Math.min(NZ,z+r+2);k++)for(let j=Math.max(0,y-r-2|0);j<Math.min(NY,y+r+2);j++)for(let i=Math.max(0,x-r-2|0);i<Math.min(NX,x+r+2);i++){const D=Math.hypot(i-x,(j-y)*1.1,k-z)/r;if(D<1.15){const t=ss(1.12,.62,D),o=id(i,j,k);if(t>T[o])T[o]=t;}}
 for(let k=0;k<NZ;k++)for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const o=id(i,j,k),ex=ss(0,5,Math.min(i,NX-1-i))*ss(0,6,Math.min(k,NZ-1-k))*ss(0,3,NY-1-j)*ss(0,2,j);const la=Math.abs(i/NX-LN);T[o]=T[o]*ex*(1-ss(.09,.03,la));}
 // streams that carry it in: long rolls beside her, turning against each other, and slower whirls standing upright
 const V=[];for(let n=0;n<9;n++)V.push([NX*(.12+.76*R()),NZ*(n+.5)/9,(R()<.5?-1:1)*(.5+.5*R()),NX*(.10+.08*R())]);
 const J=[];for(let n=0;n<26;n++){const a=n<20;J.push([NX*(a?.05+.52*R():.74+.2*R()),NY*(.18+.34*R()),NZ*(n%5<2?.06+.4*R():.42+.48*R()),(n%5<2?2.6:3.4)+2.6*R(),R()*6.283,t0(n)]);}function t0(n){return (n*7%26)/26*9;}
 const force=(t)=>{for(const[x,y,z,r,a,b]of J){if(t<b||t>b+26)continue;const m=r*1.7;for(let k=Math.max(1,z-m|0);k<Math.min(NZ-1,z+m);k++)for(let j=Math.max(1,y-m|0);j<Math.min(NY-1,y+m);j++)for(let i=Math.max(1,x-m|0);i<Math.min(NX-1,x+m);i++){const D=((i-x)**2+(j-y)**2+(k-z)**2)/(r*r),e=Math.exp(-D*1.6),o=id(i,j,k),g=1-ss(15,26,t-b);u[o]+=Math.cos(a+t*.09)*e*.55*g;w[o]+=Math.sin(a+t*.09)*e*.55*g;v[o]+=.22*e*g;d[o]=Math.max(d[o],Math.min(1,e*1.25)*g*ss(0,4,t-b));}}const g=t<16?1:Math.max(0,1-(t-16)/16);for(let k=1;k<NZ-1;k++)for(let j=1;j<NY-1;j++)for(let i=1;i<NX-1;i++){const o=id(i,j,k),x=(i-NX/2)/NX,y=j/NY-.42;let fu=0,fv=0,fw=0;const s=x<0?-1:1,rx=(Math.abs(x)-.27)/.2,ry=y/.42,rr=Math.exp(-(rx*rx+ry*ry)*1.4);fu+=-s*ry*rr*1.5;fv+=rx*rr*1.1;
   for(const[vx,vz,g1,r]of V){const dx=i-vx,dz=k-vz,e=Math.exp(-(dx*dx+dz*dz)/(r*r))*g1/r*2.6;fu+=-dz*e;fw+=dx*e;}
   u[o]+=(fu*g-u[o]*.10)*.42;v[o]+=(fv*g-v[o]*.10)*.42+d[o]*.012;w[o]+=(fw*g-w[o]*.10)*.42;}};
 const adv=(f,g,dt)=>{for(let k=1;k<NZ-1;k++)for(let j=1;j<NY-1;j++)for(let i=1;i<NX-1;i++){const o=id(i,j,k),x=cl(i-u[o]*dt,0,NX-1.001),y=cl(j-v[o]*dt,0,NY-1.001),z=cl(k-w[o]*dt,0,NZ-1.001),I=x|0,J=y|0,K=z|0,fx=x-I,fy=y-J,fz=z-K,q=id(I,J,K);
   const l=(q)=>f[q]+(f[q+1]-f[q])*fx,m=q=>{const A=l(q);return A+(l(q+sy)-A)*fy;},A=m(q);g[o]=A+(m(q+sz)-A)*fz;}};
 const project=n=>{for(let k=1;k<NZ-1;k++)for(let j=1;j<NY-1;j++)for(let i=1;i<NX-1;i++){const o=id(i,j,k);q[o]=.5*(u[o+1]-u[o-1]+v[o+sy]-v[o-sy]+w[o+sz]-w[o-sz]);}
  for(let s=0;s<n;s++)for(let c=0;c<2;c++)for(let k=1;k<NZ-1;k++)for(let j=1;j<NY-1;j++)for(let i=1+((j+k+c)&1);i<NX-1;i+=2){const o=id(i,j,k);p[o]=(p[o-1]+p[o+1]+p[o-sy]+p[o+sy]+p[o-sz]+p[o+sz]-q[o])/6;}
  for(let k=1;k<NZ-1;k++)for(let j=1;j<NY-1;j++)for(let i=1;i<NX-1;i++){const o=id(i,j,k);u[o]-=.5*(p[o+1]-p[o-1]);v[o]-=.5*(p[o+sy]-p[o-sy]);w[o]-=.5*(p[o+sz]-p[o-sz]);}};
 // grains that drift with it: their ways are the flow lines
 const G=420,P=new Float32Array(G*3);for(let i=0;i<G;i++){P[i*3]=NX*(.06+.88*R());P[i*3+1]=NY*(.06+.6*R());P[i*3+2]=NZ*(.04+.92*R());}const at=(f,x,y,z)=>{x=cl(x,0,NX-1.001);y=cl(y,0,NY-1.001);z=cl(z,0,NZ-1.001);const I=x|0,J=y|0,K=z|0,a=x-I,b=y-J,c=z-K,o=id(I,J,K),l=o=>f[o]*(1-a)+f[o+1]*a,m=o=>l(o)*(1-b)+l(o+sy)*b;return m(o)*(1-c)+m(o+sz)*c;};
 const ways=[P.slice()];
 for(let t=0;t<STEPS;t++){force(t);project(8);const dt=2.2;adv(u,a,dt);adv(v,b,dt);adv(w,c,dt);adv(d,e,dt);[u,a]=[a,u];[v,b]=[b,v];[w,c]=[c,w];[d,e]=[e,d];
  // it flows in from both sides and from below; then it is held more and more to its shape
  const pull=.02+.20*ss(12,STEPS*.72,t),inn=1-ss(10,30,t);for(let k=2;k<NZ-2;k++)for(let j=1;j<NY-2;j++)for(let i=2;i<NX-2;i++){const o=id(i,j,k),x=Math.min(i,NX-1-i)/NX,y=j/NY;if(inn>0){const band=ss(.16,.05,x)*ss(.75,.2,y)*(.5+.5*Math.sin(k*.33+j*.21+(i<NX/2?0:2)+t*.17));d[o]+=(Math.max(d[o],band*.95)-d[o])*.5*inn;}d[o]+=(T[o]-d[o])*pull;}
  for(let i=0;i<G;i++){const x=P[i*3],y=P[i*3+1],z=P[i*3+2];P[i*3]=cl(x+at(u,x,y,z)*dt,1,NX-2);P[i*3+1]=cl(y+at(v,x,y,z)*dt,1,NY-2);P[i*3+2]=cl(z+at(w,x,y,z)*dt,1,NZ-2);}ways.push(P.slice());
  const o8=new Uint8Array(N);for(let i=0;i<N;i++)o8[i]=cl(d[i],0,1)*255;out.push(o8);}
 return{D:out,ways,G,T};}
C.box={o:[-8,-1.75,-15.5],l:[12.5,3,13.5],n:[80,28,96]};
C.at0=k=>{const o=C.box.o;return[o[0],o[1],o[2]+.03*(k+30)];};
// ---- the sun's light in the box: one sweep from the far side towards her
C.light=(D0,D1,f,front)=>{const[X,Y,Z]=C.box.n,N=X*Y*Z,T=C.T||(C.T=new Float32Array(N)),D=C.Df||(C.Df=new Float32Array(N)),O=C.O8||(C.O8=new Uint8Array(N*4)),dz=C.box.l[2]/Z,st=.279/.96*dz/(C.box.l[1]/Y),L=X*Y;
 for(let i=0;i<N;i++)D[i]=(D0[i]+(D1[i]-D0[i])*f)/255;
 for(let k=0;k<Z;k++){const lit=clamp((front-k*dz)/.7+.5,0,1);for(let j=0;j<Y;j++){const q=Math.min(j+st,Y-1),a=q|0,b=Math.min(a+1,Y-1),u=q-a,oj=k*L+j*X;for(let i=0;i<X;i++){const o=oj+i;let t=1;if(k){const pa=(k-1)*L+a*X+i,pb=(k-1)*L+b*X+i,l=i?1:0,r=i<X-1?1:0;const ta=T[pa]*.8+(T[pa-l]+T[pa+r])*.1,tb=T[pb]*.8+(T[pb-l]+T[pb+r])*.1;t=(ta+(tb-ta)*u)*Math.exp(-.17*(D[pa]+(D[pb]-D[pa])*u));}
   T[o]=t;const w=o*4;O[w]=D[o]*255;O[w+1]=t*255;O[w+2]=lit*255;O[w+3]=255;}}}
 if(!C.vt){C.vt=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,C.vt);gl.texStorage3D(gl.TEXTURE_3D,1,gl.RGBA8,X,Y,Z);for(const p of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_3D,p,gl.LINEAR);for(const p of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T,gl.TEXTURE_WRAP_R])gl.texParameteri(gl.TEXTURE_3D,p,gl.CLAMP_TO_EDGE);}
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_3D,C.vt);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.texSubImage3D(gl.TEXTURE_3D,0,0,0,0,X,Y,Z,gl.RGBA,gl.UNSIGNED_BYTE,O);};
C.Dat=p=>{const b=C.box,o=C.o,q=[0,1,2].map(i=>clamp((p[i]-o[i])/b.l[i]*b.n[i]|0,0,b.n[i]-1));return C.Df[q[0]+b.n[0]*(q[1]+b.n[1]*q[2])];};
C.Tat=p=>{const b=C.box,o=C.o,q=[0,1,2].map(i=>clamp((p[i]-o[i])/b.l[i]*b.n[i]|0,0,b.n[i]-1));return C.T[q[0]+b.n[0]*(q[1]+b.n[1]*q[2])];};
// ---- lines: one little sheet for each piece, always turned to the eye
C.VSL=`#version 300 es
precision highp float;layout(location=0)in vec2 aQ;layout(location=1)in vec3 aA;layout(location=2)in vec3 aB;layout(location=3)in vec4 aC;layout(location=4)in vec3 aD;
uniform mat4 uVP;uniform vec2 uPx;uniform float uK,uFade;uniform vec4 uPaint;out vec4 vC;out float vS;
void main(){vec4 c=aC;float wd=aD.x;vec3 A=aA,B=aB;
#ifdef BORN
 float t=uK-aD.y;if(t<=0.){gl_Position=vec4(3.,3.,3.,1.);return;}B=mix(A,B,clamp(t*1.4,0.,1.));float s=aA.z;c.a*=smoothstep(0.,2.,t)*mix(1.,.30,smoothstep(aD.z,aD.z+6.,uK))*(1.-smoothstep(0.,4.,uPaint.x-s))*uFade;c.rgb*=1.+1.6*exp(-t*.45);
#endif
 vec4 a=uVP*vec4(A,1.),b=uVP*vec4(B,1.);const float n=.12;if(a.w<n&&b.w<n||c.a<=.002){gl_Position=vec4(3.,3.,3.,1.);return;}if(a.w<n)a=mix(a,b,(n-a.w)/(b.w-a.w));else if(b.w<n)b=mix(b,a,(n-b.w)/(a.w-b.w));
 vec2 p=a.xy/a.w/uPx,q=b.xy/b.w/uPx,d=q-p;float l=length(d);d=l>1e-4?d/l:vec2(1.,0.);vec4 e=aQ.x<.5?a:b;vec2 o=(d.yx*vec2(-1.,1.)*aQ.y+d*(aQ.x*2.-1.)*.12)*(wd+1.);e.xy+=o*uPx*e.w;
#ifdef BORN
 e.z-=.0006*e.w;
#endif
 gl_Position=e;vC=c;vS=aQ.y*(wd+1.)/max(wd,.4);if(wd<.4)vC.a*=wd/.4;}`;
C.FSL=`in vec4 vC;in float vS;out vec4 o;void main(){float a=vC.a*smoothstep(1.7,.35,abs(vS));o=vec4(vC.rgb*a,0.);}`;
C.lines=()=>{if(C.vl)return;C.vl=gl.createVertexArray();gl.bindVertexArray(C.vl);C.vb=C.quad(0);gl.bindVertexArray(null);C.buf=new Float32Array(SEG*60000);};
C.quad=data=>{const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([0,-1,1,-1,0,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);if(data)gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);let o=0;[3,3,4,3].forEach((s,i)=>{gl.enableVertexAttribArray(i+1);gl.vertexAttribPointer(i+1,s,gl.FLOAT,false,SEG*4,o*4);gl.vertexAttribDivisor(i+1,1);o+=s;});return b;};
C.n=0;C.seg=(a,b,r,g,bl,al,w=1)=>{if(al<=.004||C.n>=60000)return;const q=C.buf,o=C.n++*SEG;q[o]=a[0];q[o+1]=a[1];q[o+2]=a[2];q[o+3]=b[0];q[o+4]=b[1];q[o+5]=b[2];q[o+6]=r;q[o+7]=g;q[o+8]=bl;q[o+9]=al;q[o+10]=w;q[o+11]=0;q[o+12]=0;};
C.flush=(vp,rt)=>{if(!C.n)return;gl.bindVertexArray(C.vl);gl.bindBuffer(gl.ARRAY_BUFFER,C.vb);gl.bufferData(gl.ARRAY_BUFFER,C.buf.subarray(0,C.n*SEG),gl.DYNAMIC_DRAW);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);const s=rt.h/720;C.pl.use({uVP:vp,uPx:[2*s/rt.w,2*s/rt.h],uK:0,uFade:1,uPaint:[0,0,0,0]});gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,C.n);gl.bindVertexArray(null);C.n=0;};
// ---- the airliner, out of the buffers of its own mesh
C.plane=()=>{if(C.pv)return;const B=PLANE.body;gl.bindVertexArray(B.vao);const ab=gl.getVertexAttrib(0,gl.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING),st=gl.getVertexAttrib(0,gl.VERTEX_ATTRIB_ARRAY_STRIDE)/4,I=new Uint32Array(B.idx);gl.getBufferSubData(gl.ELEMENT_ARRAY_BUFFER,0,I);gl.bindBuffer(gl.ARRAY_BUFFER,ab);const V=new Float32Array(gl.getBufferParameter(gl.ARRAY_BUFFER,gl.BUFFER_SIZE)/4);gl.getBufferSubData(gl.ARRAY_BUFFER,0,V);gl.bindVertexArray(null);
 const nt=I.length/3,out=new Float32Array(nt*3*15),cells=new Map(),key=new Array(nt),mat=new Uint8Array(nt),P=(i,c)=>V[i*st+c];
 for(let t=0;t<nt;t++){const a=I[t*3],b=I[t*3+1],c=I[t*3+2],m=mat[t]=Math.round(V[a*st+8])&31,x=(P(a,0)+P(b,0)+P(c,0))/3,y=(P(a,1)+P(b,1)+P(c,1))/3,z=(P(a,2)+P(b,2)+P(c,2))/3;let nx=0,ny=0,nz=0;for(const q of[a,b,c]){nx+=P(q,3);ny+=P(q,4);nz+=P(q,5);}const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
  const s=m===0?1.9:m===1||m===8||m===7?1.7:1.3,d=m===0||m===3?Math.round(Math.atan2(nx,ny)/.785):ny>0?1:0,k=key[t]=m+':'+Math.floor(x/s)+':'+(m===0?0:Math.floor(y/s))+':'+Math.floor(z/s)+':'+d;let q=cells.get(k);if(!q)cells.set(k,q=[0,0,0,0,0,0,0,m]);q[0]+=x;q[1]+=y;q[2]+=z;q[3]+=nx;q[4]+=ny;q[5]+=nz;q[6]++;}
 for(const[k,q]of cells){const n=q[6];for(let i=0;i<3;i++)q[i]/=n;const l=Math.hypot(q[3],q[4],q[5]);if(l>.2*n)for(let i=3;i<6;i++)q[i]/=l;else{q[3]=0;q[4]=1;q[5]=0;}let h=0;for(const c of k)h=(h*31+c.charCodeAt(0))%9973;h/=9973;const m=q[7],ax=Math.abs(q[0]);q[8]=(m===0?25+(q[2]+15)*.40:m===1?28+(ax-1)*.70:m===7||m===8?38+ax*.6+Math.max(q[1]-1,0)*.5:m===10?36:34+(q[2]+5.5)*.7)+h*4.5;q[9]=h;}
 let o=0;for(let t=0;t<nt;t++){const q=cells.get(key[t]);for(let j=0;j<3;j++){const i=I[t*3+j];for(let c=0;c<6;c++)out[o++]=P(i,c);for(let c=0;c<6;c++)out[o++]=q[c];out[o++]=q[8];out[o++]=q[9];out[o++]=mat[t];}}
 C.pm=new Mesh(out,[3,3,3,3,3]);
 // cuts through the mesh: n.p=c gives a ring, a rib, a stringer
 const S=[],cut=(ms,n,cs,f)=>{for(let t=0;t<nt;t++){if(!ms.includes(mat[t]))continue;const p=[0,1,2].map(j=>{const i=I[t*3+j];return[P(i,0),P(i,1),P(i,2)];}),sg=p[0][0]+p[1][0]+p[2][0]<0?-1:1,N=typeof n==='function'?n(sg):n,d=p.map(q=>q[0]*N[0]+q[1]*N[1]+q[2]*N[2]),lo=Math.min(...d),hi=Math.max(...d);
   for(const c of cs){if(c<=lo||c>=hi)continue;const e=[];for(let j=0;j<3;j++){const a=d[j]-c,b=d[(j+1)%3]-c;if(a<0!==b<0){const u=a/(a-b),A=p[j],Q=p[(j+1)%3];e.push([0,1,2].map(i=>A[i]+(Q[i]-A[i])*u));}}if(e.length<2)continue;const r=f(e[0],e[1],c);if(r)S.push(e[0],e[1],r);}}},R=(a,b,s)=>{const o=[];for(let x=a;x<=b+1e-6;x+=s)o.push(x);return o;},an=p=>(Math.atan2(p[0],-(p[1]+.05))/Math.PI+1)*.5,bl=[.30,.68,1.],li=[.55,.85,1.],wa=[1.,.74,.44];
 cut([0],[0,0,1],R(-14.6,14.6,1.46),(a,b,c)=>[...bl,.62,.95,7+(c+15)*.42+Math.abs(an(a)-.5)*6,28+(c+15)*.40]);
 for(let i=0;i<8;i++){const h=i*Math.PI/8+.11;cut([0],[Math.cos(h),Math.sin(h),0],[-.03*Math.sin(h)],(a,b)=>Math.abs(a[0])<1.6?[...bl,.30,.6,15+(Math.min(a[2],b[2])+15)*.42,28+(a[2]+15)*.40]:null);}
 cut([1],[1,0,0],[...R(1.6,15.2,1.7),...R(-15.2,-1.6,1.7)],(a,b,c)=>[...li,.52,.85,17+Math.abs(c)*.72+(a[2]+4)*.12,33+Math.abs(c)*.75]);
 cut([1],s=>[-.60*s,0,1],R(-5,3.2,2.0),(a,b)=>[...li,.50,.85,15+Math.abs(a[0])*.8,33+Math.abs(a[0])*.75]);
 cut([8],[1,0,0],[...R(.5,5.5,1.),...R(-5.5,-.5,1.)],(a,b,c)=>[...li,.55,.85,23+Math.abs(c)*1.1,41]);cut([8],s=>[-.72*s,0,1],R(10.5,13.5,.9),a=>[...li,.4,.7,22+Math.abs(a[0])*1.2,41]);
 cut([7],[0,1,0],R(1.3,7,1.),(a,b,c)=>[...li,.45,.75,23+c*1.1,41]);cut([7],[0,-.95,1],R(5.5,12,1.1),a=>[...li,.4,.7,22+a[1]*1.2,41]);
 cut([3,2,11],[0,0,1],[-5.35,-4.6,-3.8,-3.,-2.15,-1.5,-.8],(a,b,c)=>Math.abs(a[0])>2.5&&a[1]<0?[...wa,.6,.8,24+(c+5.5)*1.6,40]:null);
 for(let i=0;i<4;i++){const h=i*Math.PI/4+.2;for(const s of[1,-1])cut([3,11],[Math.cos(h),Math.sin(h),0],[4.75*s*Math.cos(h)-1.72*Math.sin(h)],(a,b)=>Math.abs(a[0]-4.75*s)<1.1?[...wa,.35,.6,25+(a[2]+5.5)*1.6,40]:null);}
 const q=new Float32Array(S.length/3*SEG);for(let i=0;i<S.length/3;i++){const a=S[i*3],b=S[i*3+1],r=S[i*3+2],o=i*SEG;q.set(a,o);q.set(b,o+3);q.set(r,o+6);}C.sn=S.length/3;C.vs=gl.createVertexArray();gl.bindVertexArray(C.vs);C.quad(q);gl.bindVertexArray(null);
 // the air over the wing: along the upper side of a cut, before it and after it
 C.fl=[];for(const x of[2.6,3.7,5.8,7,8.3,9.7,11.1,12.5,13.8])for(const s of[1,-1]){const X=x*s,top=new Map();let z0=1e9,z1=-1e9;for(let t=0;t<nt;t++){if(mat[t]!==1)continue;for(let j=0;j<3;j++){const i=I[t*3+j];if(Math.abs(P(i,0)-X)>.75)continue;const z=P(i,2)-.62*(Math.abs(P(i,0))-x),y=P(i,1);z0=Math.min(z0,z);z1=Math.max(z1,z);const b=Math.round(z/.3);top.set(b,Math.max(top.get(b)??-9,y));}}if(z1<z0)continue;
  const y=z=>{let v=-9;for(let b=Math.round(z/.3)-1;b<=Math.round(z/.3)+1;b++)v=Math.max(v,top.get(b)??-9);return v;},ya=y(z0+.15),yb=y(z1-.15),L=[];for(let z=z0-9;z<=z1+20;z+=.45){const h=z<z0?ya+.10+.34*Math.exp((z-z0)*.55):z>z1?yb+.12-.05*(z-z1)*Math.exp(-(z-z1)*.04):Math.max(y(z),mix(ya,yb,(z-z0)/(z1-z0)))+.16;L.push([X,h,z,z<z0?Math.exp((z-z0)*.8)*.6:z>z1?.35*Math.exp((z1-z)*.25):1-.65*(z-z0)/(z1-z0)]);}for(let r=0;r<3;r++)for(let i=1;i<L.length-1;i++)L[i][1]=(L[i-1][1]+L[i][1]*2+L[i+1][1])/4;C.fl.push(L);}
 C.pv=1;};
C.VSB=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aO;layout(location=3)in vec3 aD;layout(location=4)in vec3 aT;uniform mat4 uMVP,uM;uniform float uK;out vec3 vN,vP;out float vA,vZ,vH;
void main(){float t=clamp((uK-aT.x)/9.,0.,1.),e=1.-pow(1.-t,3.),a=(1.-e)*1.5*(aT.y>.5?1.:-1.),q=aT.z>3.5&&aT.z<10.5&&aT.z<6.5||aT.z>8.5?.8:3.4;vec3 r=(aP-aO)*mix(.55,1.,e),x=aD;r=r*cos(a)+cross(x,r)*sin(a)+x*dot(x,r)*(1.-cos(a));vec3 p=aO+r+aD*(1.-e)*q*(.6+aT.y)+vec3(0.,.5,2.5)*(1.-e)*(1.-e);vA=smoothstep(0.,.45,t);vH=(1.-smoothstep(.6,1.,t));vN=mat3(uM)*aN;vP=(uM*vec4(aP,1.)).xyz;vZ=aP.z;gl_Position=t<=0.?vec4(3.,3.,3.,1.):uMVP*vec4(p,1.);}`;
C.FSB=`in vec3 vN,vP;in float vA,vZ,vH;out vec4 o;uniform sampler2D uF1;uniform vec2 uR;uniform vec4 uPaint;uniform vec3 uEye;void main(){vec3 n=normalize(vN),v=normalize(uEye-vP);if(dot(n,v)<0.)n=-n;float d=max(dot(n,normalize(vec3(-.45,.8,.35))),0.),r=1.-max(dot(n,v),0.);vec3 c=mix(vec3(.035,.075,.16),vec3(.60,.66,.76),.10+.80*d)*uPaint.y+vec3(.16,.36,.70)*r*r*.7+vec3(.20,.55,1.)*vH*.55;
 float p=smoothstep(0.,4.,uPaint.x-vZ);c+=vec3(.5,.8,1.)*exp(-pow((uPaint.x-vZ-.8)/.8,2.))*.55*uPaint.z;c=mix(c,texture(uF1,gl_FragCoord.xy/uR).rgb,p);o=vec4(c,1.)*vA;o.a=vA;}`;
// ---- the smoke, and the cloud it becomes
C.FSV=`in vec2 uv;out vec4 o;uniform sampler3D uV,uN;uniform mat4 uCamM;uniform vec2 uT;uniform vec3 uO,uL;uniform vec4 uS;/* slices, how far it is cloud, all of it, noise moves */
vec4 at(vec3 p){return texture(uV,(p-uO)/uL);}
float sm(vec3 p){vec3 n=vec3(textureSize(uV,0)),q=(p-uO)/uL*n-.5,i=floor(q),f=q-i,a=(1.-f)*(1.-f)*(1.-f)/6.,b=(4.-6.*f*f+3.*f*f*f)/6.,d=f*f*f/6.,c=1.-a-b-d,g=a+b,h=c+d,u=(i-.5+b/g)/n,v=(i+1.5+d/h)/n;
 return mix(mix(mix(texture(uV,vec3(v.x,v.y,v.z)).r,texture(uV,vec3(u.x,v.y,v.z)).r,g.x),mix(texture(uV,vec3(v.x,u.y,v.z)).r,texture(uV,vec3(u.x,u.y,v.z)).r,g.x),g.y),mix(mix(texture(uV,vec3(v.x,v.y,u.z)).r,texture(uV,vec3(u.x,v.y,u.z)).r,g.x),mix(texture(uV,vec3(v.x,u.y,u.z)).r,texture(uV,vec3(u.x,u.y,u.z)).r,g.x),g.y),g.z);}
void main(){vec3 d=normalize(mat3(uCamM)*vec3((uv*2.-1.)*uT,-1.)),i=1./d,a=(uO)*i,b=(uO+uL)*i,l=min(a,b),h=max(a,b);float t0=max(max(l.x,l.y),max(l.z,.35)),t1=min(h.x,min(h.y,h.z));o=vec4(0.);if(t1<=t0||uS.z<=0.)return;
 const int N=60;float dt=(t1-t0)/float(N),t=t0+dt*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))),A=0.,G1=uL.z/12.;vec3 c=vec3(0.);float ph=.55+1.1*pow(max(dot(d,vec3(0.,.279,-.960)),0.),6.);
 for(int n=0;n<N;n++){vec3 p=d*t;
  // a cut through the smoke: its density as lines of equal height
  if(uS.x>0.){float G=t<5.5?G1/3.:G1,z0=(p.z-d.z*dt-uO.z)/G,z1=(p.z-uO.z)/G,c1=ceil(z1);if(c1<z0&&c1>.5&&c1<uL.z/G-.5){float tt=(uO.z+c1*G)/d.z;vec3 q=d*tt;vec4 s=at(q);s.r=sm(q);float e=max(tt*uT.y*.0045,.02);float gx=sm(q+vec3(e,0.,0.))-s.r,gy=sm(q+vec3(0.,e,0.))-s.r,g=max(length(vec2(gx,gy))*4.*tt*uT.y*.0045/e,.012),f=abs(fract(s.r*4.-.5)-.5)/g,k=(1.-smoothstep(.55,1.5,f))*smoothstep(.05,.10,s.r)*smoothstep(.6,1.6,tt)*(mod(c1,3.)<.5||G==G1?1.:smoothstep(5.5,4.,tt)),al=(s.r*(G==G1?.16:.05)+k*.34)*uS.x*(1.-s.b*.9);c+=(1.-A)*al*mix(vec3(.10,.36,.90),vec3(.42,.80,1.),k);A+=(1.-A)*al*.55;}}
  vec4 s=at(p);s.r*=smoothstep(.5,2.2,t);if(s.r>.02){vec4 m=texture(uN,p*vec3(.21,.26,.21)+uS.w),w=texture(uN,p*vec3(.62,.7,.62)-uS.w*2.);float er=(1.-m.r)*.50+(1.-w.r)*.55+(m.b-.5)*.3,q=clamp(mix(s.r*(.25+1.5*smoothstep(.25,.8,m.r*.6+w.r*.45)),(s.r*1.7-er*.95)*1.9,uS.y),0.,1.);float sg=q*mix(1.5,4.6,uS.y*.4+.6*s.b),al=1.-exp(-sg*dt*mix(1.,mix(.22,1.,smoothstep(2.,7.,t)),1.-s.b));
   vec3 blue=mix(vec3(.05,.17,.46),vec3(.16,.44,.88),smoothstep(.15,.95,q*(.6+.6*w.r))),lit=vec3(.44,.47,.74)*(.62+.38*s.g)*(.75+.5*(p.y-uO.y)/uL.y)+vec3(1.06,.90,.84)*pow(s.g,.8)*ph*(1.-.35*q);
   c+=(1.-A)*al*mix(blue,lit,s.b);A+=(1.-A)*al;if(A>.985)break;}t+=dt;}
 o=vec4(c,A)*uS.z;}`;
// ---- all of it over each other
C.FSC=`in vec2 uv;out vec4 o;uniform sampler2D uFI,uF1,uFC,uHT,uVo,uLi,uPl;uniform mat4 uCamM;uniform vec2 uT;uniform vec4 uQ,uG;/* uQ: front of the film, of the net, sun, end; uG: strength of the net */
float H(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}float no(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(H(i),H(i+vec3(1,0,0)),f.x),mix(H(i+vec3(0,1,0)),H(i+vec3(1,1,0)),f.x),f.y),mix(mix(H(i+vec3(0,0,1)),H(i+vec3(1,0,1)),f.x),mix(H(i+vec3(0,1,1)),H(i+vec3(1,1,1)),f.x),f.y),f.z);}
float ln(float v,float e,float w){float f=abs(fract(v-.5)-.5)/max(e,1e-5);return 1.-smoothstep(w,w+1.2,f);}
void main(){vec3 r=normalize(mat3(uCamM)*vec3((uv*2.-1.)*uT,-1.)),S=vec3(0.,.279,-.960);vec3 bg=mix(vec3(.022,.044,.100),vec3(.007,.013,.036),smoothstep(-.25,.7,r.y));float t=1.75/max(-r.y,.0015);vec2 w=(r*t).xz-vec2(0.,uG.y);
 // the radius of a place: along the deck to the horizon, then up the sky
 float up=smoothstep(-.04,.10,r.y),R0=r.y<0.?clamp(log(t/1.8)/log(120./1.8),0.,1.)*.8:.8+r.y*.9,wd=mix(.45,1.5,up),R=mix(r.y<0.?R0*.75:.6,.33+.25*r.y,up);R0=mix(R0,.8,smoothstep(.05,.0,abs(r.y))*.8);R+=(no(r*5.)-.5)*.22+(no(r*17.)-.5)*.07;
 float B=uQ.y-R0-(no(r*5.)-.5)*.22;bg+=vec3(.02,.05,.11)*exp(-B*B*14.)*.8;
 if(r.y<0.&&uG.x>0.){float z=log2(max(t,.5)*.8),f=fract(z),c0=exp2(floor(z)),k=0.;vec2 fw=fwidth(w);for(int i=0;i<2;i++){float g=c0*(i==0?1.:2.);vec2 q=w/g,e=fw/g;k+=max(ln(q.x,e.x,.35),ln(q.y,e.y,.35))*(i==0?1.-f:f);}bg+=vec3(.17,.50,.95)*k*.34*smoothstep(.004,.05,-r.y)*smoothstep(0.,.08,B)*(1.+2.*exp(-B*B*60.))*uG.x;}
 // the lamp of the sun stands there before the sky does
 float a=max(dot(r,S),0.);bg+=vec3(.035,.062,.150)*uG.z*(.55+.45*smoothstep(.6,-.05,r.y))+vec3(.20,.17,.20)*uG.z*pow(a,7.)*.55;bg+=(vec3(.42,.52,.80)*pow(a,14.)*.30+vec3(1.,.95,.88)*smoothstep(.9970,.9992,a)*.8+mix(vec3(.55,.62,.85),vec3(.95,.80,.66),uG.z)*pow(a,190.)*.75)*uQ.z;
 vec3 f=texture(uFI,uv).rgb;f*=mix(1./(1.+1.7*dot(f,vec3(.3,.59,.11))),1.,uG.w);/* no bright cloud before the light is there */float A=uQ.x-R,l=dot(f,vec3(.3,.59,.11));vec3 c=mix(bg,mix(vec3(l)*mix(vec3(.50,.68,1.05),vec3(1.,.97,.95),smoothstep(.45,.95,l)),f,smoothstep(.36*wd,1.3*wd,A)),mix(smoothstep(0.,wd,A),clamp(A/wd,0.,1.),up*.6));c+=vec3(.12,.24,.42)*exp(-pow((A-.08)/.14,2.))*.35*(1.-up);
 vec2 vp=1./vec2(textureSize(uVo,0));vec4 v=texture(uVo,uv),vs=vec4(0.);/* the cloud is marched at half size from scattered starts: over three by three of them it is smooth again. The blue smoke with its fine lines stays as it is */
 for(int i=0;i<9;i++)vs+=texture(uVo,uv+vec2(i%3-1,i/3-1)*vp)/9.;v=mix(v,vs,smoothstep(.20,.42,vs.r/max(vs.a,.05)));c=c*(1.-v.a)+v.rgb;vec3 L=texture(uLi,uv).rgb;c+=L/(1.+.55*max(L.r,max(L.g,L.b)));vec4 p=texture(uPl,uv);p.rgb=min(p.rgb,vec3(p.a))+max(p.rgb-p.a,0.)/(1.+.7*max(p.r,max(p.g,p.b)));c*=1.-.30*smoothstep(.10,.55,max(p.g,p.b)*(1.-p.a))*(1.-uQ.w);c=c*(1.-clamp(p.a,0.,1.))+p.rgb;c=mix(c,texture(uF1,uv).rgb,uQ.w);
 float ha=clamp(texture(uFC,uv).a,0.,1.);c=mix(c,texture(uHT,uv).rgb,ha*(1.-uQ.w));o=vec4(c,1.);}`;
C.init=()=>{if(C.ok)return;MK.busy++;const f=(n,s,v)=>new Prog(n,s,v);C.pl=f('ck line',C.FSL,C.VSL);C.pb=f('ck born',C.FSL,C.VSL.replace('precision highp float;','precision highp float;\n#define BORN\n'));C.pp=f('ck plate',C.FSB,C.VSB);C.pv_=f('ck vol',C.FSV);C.pc=f('ck all',C.FSC);const h=Math.max(H,720),w=Math.round(h*W/H);C.R||=new RT(w,h,1,{ms:4,depth:true});C.V||=new RT(Math.max(640,OW>>1),Math.max(360,OH>>1));C.lines();C.sim||=cloudSim(...C.box.n,56);C.ok=1;MK.busy--;};
// ---- one picture
C.pic=(S,k,v,out)=>{C.init();MK.S={...S,skip:/./,quiet:null};MK.U=-9;MK.QH=2;MK.Q=9;MK.TH=9;MK.herOn=false;MK.cam=null;MK.pass='';C.hi=C.mv=null;const go=()=>{const n=journeyScene.n,g=()=>{MK.pass='film';MK.on=1;try{drawFlight(v,{target:MK.FI.fb});}finally{MK.on=0;MK.pass='';}};g();if(journeyScene.n!==n)g();};
 const end=sstep(56,END-1,k);MK.QS=0;if(k>42){MK.bare=false;go();MK.busy++;gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);MK.put(MK.F1,MK.FI.tex[0]);MK.busy--;}MK.bare=true;go();MK.bare=false;
 MK.busy++;gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.depthMask(true);gl.colorMask(true,true,true,true);MK.put(MK.FC,POST.fg.tex[0]);const plain={...MK.fin[0],bloom:0,vig:0,ca:0,sharp:0,fade:1};MK.OV.bind();fsq(MK.pr.hd,{uF:MK.FC.tex[0]});MK.finish(MK.OV,plain,MK.fin[1],MK.HT.fb);
 const hm=C.hi||{uCamM:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],uF:1.42},cw=[...hm.uCamM].slice(0,12).concat([0,0,0,1]),F=hm.uF,uT=[W/H/F,1/F],vp=M.mul(M.persp(F,W/H,.05,500),M.invRigid(cw)),o=C.o=C.at0(k),L=C.box.l;C.dbg={cw,F};
 // the smoke at this moment, the light in it
 const s=clamp((k+8)*56/42,0,54.999),i=s|0,D=C.sim.D,u=clamp((k-11)/24,0,1)*9,fr=k<11?-1:(u+.35*(Math.floor(u)+sstep(.15,.95,u%1)-u))/9*(L[2]+1.6)-.6;C.light(D[i],D[i+1],s-i,fr);
 const fade=1-sstep(42,60,k),born=sstep(-9,2,k);gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);C.V.bind([0,0,0,0]);if(fade>0&&born>0)fsq(C.pv_,{uV:C.vt,uN:NOISE3,uCamM:cw,uT,uO:o,uL:L,uS:[born*(1-sstep(26,40,k)),sstep(12,34,k),fade*born,k*.0006]});
 // lines of the room
 const Q=mix(1.2,19,clamp((k+29)/30,0,1)**1.3),lf=1-sstep(20,44,k),X=10,Y=4,Z=12,P=(x,y,z)=>[o[0]+x*L[0]/X,o[1]+y*L[1]/Y,o[2]+z*L[2]/Z],ed=(a,b)=>{const c=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],r=Math.hypot(...c),q=Q-r;if(q<0||c[2]>-.6)return;const n=sstep(1.1,2.6,r),e=sstep(0,2,q),h=Math.exp(-q*q*.5),f=k>-9?sstep(.05,.6,C.Dat(c)):0;C.seg(a,b,.24+.4*h+.12*f,.62+.25*h+.12*f,1,n*e*lf*(.24+.75*h+.5*f)*mix(1,.45,sstep(4,16,r)),.62+.35*h+.25*f);};
 if(lf>0)for(let z=0;z<=Z;z++)for(let y=0;y<=Y;y++)for(let x=0;x<=X;x++)for(let h=0;h<2;h++){const g=h*.5;if(x<X)ed(P(x+g,y,z),P(x+g+.5,y,z));if(y<Y&&!h)ed(P(x,y,z),P(x,y+1,z));if(z<Z)ed(P(x,y,z+g),P(x,y,z+g+.5));}
 // grains of the smoke and the way they came
 const gf=sstep(-8,0,k)*(1-sstep(24,40,k));if(gf>0){const w=C.sim.ways,n=C.box.n,at=(g,t)=>{t=clamp(t,0,55.99);const a=t|0,f=t-a,A=w[a],B=w[a+1];return[0,1,2].map(c=>o[c]+(A[g*3+c]*(1-f)+B[g*3+c]*f)/n[c]*L[c]);};for(let g=0;g<C.sim.G;g++){const m=g%6===0?20:7;let p=at(g,s);const gd=gf*sstep(.02,.22,C.Dat(p));if(gd>0)for(let j=1;j<=m;j++){const q=at(g,s-j*.9);if(s-j*.9<0)break;const r=Math.hypot(...p),e=1-j/m;if(p[2]<-1)C.seg(p,q,.38+.4*e,.78,1,gd*e*e*.85*sstep(1.2,3,r)*(m>9?1:.7),m>9?1:.8);p=q;}}}
 // light: rays that go on from step to step, a knot at every step
 const rf=sstep(9,14,k)*(1-sstep(34,46,k));if(rf>0){const sd=[0,-.279,.960],st=L[2]/12;for(let a=0;a<9;a++)for(let b=0;b<5;b++){const p0=[o[0]+(a+.5)*L[0]/9+.3*((b%2)-.5),o[1]+.35+b*1.15,o[2]],len=fr;let p=p0;for(let j=0;j<14;j++){const t=j*st;if(t>len+.2)break;const t1=Math.min(t+st,Math.max(len,t+.01)),q=[p0[0],p0[1]+sd[1]/sd[2]*t1,p0[2]+t1];if(q[2]>-1.2)break;const y=(q[1]-o[1])/L[1];if(y>0&&y<1.1){const T=.25+.75*C.Tat(q),h=Math.exp(-Math.max(len-t1,0)*.8),al=rf*T*(.16+.75*h)*sstep(1.4,3.4,-q[2]);C.seg(p,q,1,.92,.76,al,.8+.5*h);if(t1>=t+st-.02)C.seg(q,[q[0],q[1],q[2]+.012],1,.96,.86,al*1.3,2.1);}p=q;}}}
 MK.W0.bind([0,0,0,0]);C.flush(vp,MK.W0);MK.W0.resolve();
 // the airliner
 const mv=C.mv,R=C.R;R.bind([0,0,0,0]);if(mv&&k>5){C.plane();const paint=[mix(-20,24,sstep(46,63,k)),mix(.75,1,sstep(16,40,k)),1-sstep(59,63,k),0],m=mv.uMVP,px=[2*R.h/720/R.w,2/720];gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.depthMask(true);gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  gl.disable(gl.BLEND);/* the plates cover what lies behind them; C.flush leaves the adding of light switched on */if(k>22){C.pp.use({uMVP:m,uM:mv.uM,uK:k,uF1:MK.F1.tex[0],uR:[R.w,R.h],uPaint:paint,uEye:mv.uEye});C.pm.draw();}gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.bindVertexArray(C.vs);C.pb.use({uVP:m,uPx:px,uK:k,uFade:1,uPaint:paint});gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,C.sn);gl.bindVertexArray(null);
  // fans: they begin to turn, seen through the housings while these are open
  const ff=sstep(25,30,k)*(1-sstep(44,54,k)),w=Math.max(k-30,0),an=w<14?w*w*.012:2.352+(w-14)*.336;if(ff>0)for(const e of[4.75,-4.75]){const c=(a,r,z)=>[e+Math.sin(a)*r,-1.72+Math.cos(a)*r,z];for(let i=0;i<18;i++){const a=i*TAU/18+an*(e>0?1:-1),b=i%6===0;let p=c(a,.2,-4.5);for(let j=1;j<=4;j++){const r=.2+j*.13,q=c(a+j*.07,r,-4.5+j*.02);C.seg(p,q,1,.80,.5,ff*(b?1:.55),b?1.5:1);p=q;}}for(let i=0;i<24;i++)C.seg(c(i*TAU/24,.735,-4.45),c((i+1)*TAU/24,.735,-4.45),1,.8,.5,ff*.8,1);}
  C.flush(m,R);
  // the air: over the wing, out of the engines, round the tips
  const af=1-sstep(53,62,k),fz=mix(-14,34,clamp((k-35)/14,0,1));if(k>34&&af>0){gl.enable(gl.DEPTH_TEST);for(const l of C.fl){const h=hash1(l[0][0]*3.1);for(let i=1;i<l.length;i++){const a=l[i-1],b=l[i],q=fz-a[2];if(q<0)break;const e=a[3],z=a[2],u=(z*.085-k*.11+h)%1,p=Math.exp(-(((u+1)%1)**2)*22)+.35,al=af*sstep(0,3,q)*p*(.17+.45*e)*sstep(-15,-9,z)*(1-sstep(12,24,z));C.seg(a,b,mix(.35,1,e),mix(.72,.80,e),mix(1,.55,e),al,.9+.4*e);}}
   const he=(x,y,z0,z1,r0,r1,tw,n,w,al)=>{for(let j=0;j<n;j++){let p=null;for(let z=z0;z<=z1;z+=.28){if(z>fz)break;const u=(z-z0)/(z1-z0),a=j*TAU/n+z*tw-k*.45*Math.sign(tw),r=mix(r0,r1,u),q=[x+Math.sin(a)*r,y+Math.cos(a)*r,z];if(p)C.seg(p,q,mix(1,.8,u),mix(.82,.88,u),mix(.6,1,u),af*al*.62*sstep(0,.05,u)*(1-u)**1.1,w);p=q;}}};
   for(const e of[1,-1]){he(4.75*e,-1.72,.2,30,.42,.95,.62*e,3,1.1,.8);he(15.9*e,PLANE_Y(),2.4,30,.10,.62,-.75*e,2,1,.75);}C.flush(m,R);}}
 gl.depthMask(true);R.resolve();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
 out.bind();fsq(C.pc,{uFI:MK.FI.tex[0],uF1:k>42?MK.F1.tex[0]:MK.FI.tex[0],uFC:MK.FC.tex[0],uHT:MK.HT.tex[0],uVo:C.V.tex[0],uLi:MK.W0.tex[0],uPl:R.tex[0],uCamM:cw,uT,uQ:[mix(-.35,2.0,clamp((k-25)/38,0,1)**1.12),mix(-.2,1.6,clamp((k+30)/34,0,1)),sstep(6,20,k),end],uG:[1-.6*sstep(20,40,k),.03*(k+30),sstep(4,46,k)**.8,sstep(40,58,k)]});
 gl.colorMask(true,true,true,true);MK.busy--;MK.U_=-9;return 0;};
const PLANE_Y=()=>3.0;
// ---- the end: the picture comes apart as cloud does, in soft wisps that open on the next world; droplets fly past. The radius of a place goes into the alpha, as stage.js wants it
C.FSE=`in vec2 uv;out vec4 o;uniform sampler2D uC,uFC;uniform sampler3D uN;uniform mat4 uCamM;uniform vec2 uT;uniform float uM;void main(){vec3 r=normalize(mat3(uCamM)*vec3((uv*2.-1.)*uT,-1.)),q=r*vec3(.30,.55,.30)+vec3(.1,.3,uM);float n=texture(uN,q).r*.55+texture(uN,q*2.3+.3).r*.30+texture(uN,q*5.1).r*.15;float R=.30+(n-.5)*2.3+.34*smoothstep(-.7,.45,r.y);if(texture(uFC,uv).a>.35)R=101.;else R=clamp(R,.02,1.42);o=vec4(texture(uC,uv).rgb,R);}`;
C.last=(S,k,v,out)=>{C.init();const x=k-S.n,[c,d]=S.out||MK.OUTK,U=mix(-.12,1.75,Math.pow(clamp((x-c)/(d-c),0,1),1.15));MK.S={...S,skip:/./,quiet:null};MK.U=-9;MK.QH=2;MK.Q=9;MK.TH=9;MK.QS=9;MK.herOn=false;MK.cam=null;MK.bare=false;C.hi=null;const go=()=>{MK.pass='film';MK.on=1;try{drawFlight(v,{target:MK.FI.fb});}finally{MK.on=0;MK.pass='';}},n=journeyScene.n;go();if(journeyScene.n!==n)go();
 MK.busy++;gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);const hm=C.hi||{uCamM:[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],uF:1.42},cw=[...hm.uCamM].slice(0,12).concat([0,0,0,1]),F=hm.uF;C.pe||=new Prog('ck end',C.FSE);out.bind();fsq(C.pe,{uC:MK.FI.tex[0],uFC:POST.fg.tex[0],uN:NOISE3,uCamM:cw,uT:[W/H/F,1/F],uM:x*.0035});
 // droplets
 const f=sstep(c,c+14,x)*(1-sstep(-5,5,x)),ri=M.invRigid(cw),vp=M.mul(M.persp(F,W/H,.05,500),ri);if(f>0)for(let i=0;i<900;i++){const a=hash1(i*1.37)*2-1,b=hash1(i*2.71+5)*2-1,z=-9*((hash1(i*3.3+9)+1-(x+30)*.021*(.7+.6*hash1(i*.77)))%1+1)%9-.25,p=[a*7,b*3.6-.4,z],l=.05+.10*hash1(i*5.1),e=sstep(-.3,-1.2,z)*sstep(-9,-7,z);if(Math.hypot(p[0]/-z,(p[1]+.2)/-z)<.16)continue;C.seg(p,[p[0],p[1],z-l],.80,.86,1,f*e*.55*(.4+.6*hash1(i*7.7)),.55+.6*hash1(i*9.1));}
 MK.PT.bind([0,0,0,0]);C.flush(vp,MK.PT);gl.disable(gl.BLEND);MK.busy--;MK.U_=U;return 1;};
MK.draw=(g,fn,a,m,n,inst)=>{if(MK.on&&!MK.busy){const P=MK.p2p.get(MK.cp);if(P){if(P.name==='plbody')C.mv={uMVP:P.mv.uMVP,uM:P.mv.uM,uEye:P.mv.uEye};else if(P.name==='hienv'||P.name==='cvsky')C.hi={uCamM:P.mv.uCamM,uF:P.mv.uF};}}return C.draw0(g,fn,a,m,n,inst);};
MK.one=(i,k,out)=>{const S=MK.SC[i];if(S.name==='clouds'&&k>=S.n+(S.out||MK.OUTK)[0]&&MK.SC[i+1]){const nx=MK.SC[i+1],x=k-S.n,T=MK.TURN;MK.mix=!nx.cutHer&&x>-T?{o:MK.herAt(MK.vAt(nx,x)),w:sstep(-T,T,x)}:null;MK.herOut=!!nx.cutHer;MK.K=1;MK.at=S.at3||[-.02,-.30,-2.32];return C.last(S,k,MK.vAt(S,k),out);}
 if(S.name!=='clouds'||k>=END)return C.one0(i,k,out);
 // she glides over from the scene before, as in stage.js
 const pv=MK.SC[i-1],T=MK.TURN;MK.mix=null;if(pv&&k<T)MK.mix={o:MK.herAt(MK.vAt(pv,pv.n+k)),w:1-sstep(-T,T,k),y:1};MK.herOut=false;MK.K=1;MK.at=S.at3||[-.02,-.30,-2.32];return C.pic(S,k,MK.vAt(S,k),out);};
}
