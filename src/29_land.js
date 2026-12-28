// ---------- land: real meadow geometry shared by the cosmos hillside (C) and the green hills (K) ----------
// Everything is placed in world metres. Plants live in square cells, sorted by a random rank, so that thinning out with
// distance is a simple count and never flickers. Flowers close to the lens are drawn as analytic motion streaks.
// Pigment on the scenery, before the scene's own mist, depth and shutter.
// These are linear colours. Grass, leaves and their distant painted doubles
// share a ramp so a tuft can give way to a line of grass without changing hue.
const G_LEAF_PAINT=`
vec3 leafPaint(vec3 c){
 float g=max(c.g,0.);
 float leaf=smoothstep(.05,.32,(g-max(c.r,.94*c.b))/max(g,.016));
 // Three loads of paint: malachite in shade, sap green and a sunlit yellow.
 // Leave some of the leaf's own colour in every plane, especially the tips.
 float sky=smoothstep(.065,.110,g),sun=smoothstep(.165,.240,g);
 vec3 ink=mix(vec3(.32,1.05,.86),vec3(.42,1.05,.44),sky);
 ink=mix(ink,vec3(.64,1.03,.23),sun);
 ink=mix(ink,vec3(.91,1.,.38),smoothstep(.33,.49,g));
 float tone=.043+.089*sky+.139*sun+.153*smoothstep(.33,.49,g);
 return mix(c,ink*mix(g,tone,.47),leaf*.62*smoothstep(.008,.045,g));
}
`;

// The long and short daubs come from the same fields that place the grass
// and the flowers. Haze goes on top. Keep the blossoms' own colours.
const G_MEADOW_PAINT=G_LEAF_PAINT+`
vec3 meadowPaint(vec3 c,float broad,float broken){
 float mark=broad*.71+broken*.29;
 vec3 load=mix(vec3(.64,.84,1.09),vec3(1.04,1.02,.99),smoothstep(.34,.414,mark));
 load+=vec3(.30,.12,.023)*smoothstep(.56,.63,mark);
 return leafPaint(c)*mix(vec3(1.),load,smoothstep(.02,.24,(c.g-max(c.r,c.b))/max(.018,c.g)));
}
`;

const LANDGL=`
uniform mat4 uVP,uPVP;uniform vec3 uEye,uL;uniform mat4 uSM;uniform sampler2D uShM;uniform float uShA;
float rsh(vec3 p){vec4 q=uSM*vec4(p,1.);vec2 s=q.xy*.5+.5;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.)return 1.;return 1.-uShA*textureLod(uShM,s,0.).r;}
`;
// the one flight (38m_lay.js): the painted land of a sky sinks towards the seam with the next one (uSink: from az, to az, 0: no seam 1: the sky before it -1: the one behind it, by how many degrees)
const G_SINK=`uniform vec4 uSink;float sinkEl(float az,float el){float m=.5*(uSink.x+uSink.y),a=m+mod(az-m+180.,360.)-180.,s=clamp((a-uSink.x)/(uSink.y-uSink.x),0.,1.);s*=s*(3.-2.*s);return el+uSink.w*s*exp(-max(el,0.)/(uSink.w*1.6));}`;
// velocity target layout: screen velocity (uv units per shutter), linear depth, 1
// uCut: a plane in the coordinates of the picture, nothing is drawn beyond it (38m_lay.js; 0: no edge)
const LANDV=`uniform vec4 uCut;vec4 velo(vec4 a,vec4 b){if(dot(uCut,a)>0.)discard;return vec4(clamp((a.xy/a.w-b.xy/max(b.w,.03))*.5,-1.5,1.5),a.w,1.);}
`;
class Field{
 // coarse heights (metres, delta coded 16 bit rows) -> smooth cubic surface on a fine grid plus small undulations
 constructor(name,t,o){const d=new Uint16Array(ASSET[name]),nx=t.nx,nz=t.nz,c=new Float32Array(nx*nz),k=(t.hi-t.lo)/65535;for(let j=0;j<nz;j++){let a=0;for(let i=0;i<nx;i++){a=(a+d[j*nx+i])&65535;c[j*nx+i]=t.lo+a*k;}}
  const u=o.up,NX=(nx-1)*u+1,NZ=(nz-1)*u+1,s=t.s/u,h=new Float32Array(NX*NZ),W=[];for(let q=0;q<u;q++){const f=q/u;W.push([(1-f)**3/6,(3*f**3-6*f*f+4)/6,(-3*f**3+3*f*f+3*f+1)/6,f**3/6]);}
  const tmp=new Float32Array(NX*nz);for(let j=0;j<nz;j++)for(let I=0;I<NX;I++){const i=min(floor(I/u),nx-1),w=W[I%u];let a=0;for(let q=0;q<4;q++)a+=w[q]*c[j*nx+clamp(i+q-1,0,nx-1)];tmp[j*NX+I]=a;}
  for(let J=0;J<NZ;J++){const j=min(floor(J/u),nz-1),w=W[J%u];for(let I=0;I<NX;I++){let a=0;for(let q=0;q<4;q++)a+=w[q]*tmp[clamp(j+q-1,0,nz-1)*NX+I];h[J*NX+I]=a;}}
  this.x0=t.x0;this.z0=t.z0;this.s=s;this.nx=NX;this.nz=NZ;this.h=h;
  if(o.bump)for(let J=0;J<NZ;J++)for(let I=0;I<NX;I++)h[J*NX+I]+=o.bump(t.x0+I*s,t.z0+J*s);}
 at(x,z){const u=clamp((x-this.x0)/this.s,0,this.nx-1.001),v=clamp((z-this.z0)/this.s,0,this.nz-1.001),i=u|0,j=v|0,a=u-i,b=v-j,q=j*this.nx+i,h=this.h;return(h[q]*(1-a)+h[q+1]*a)*(1-b)+(h[q+this.nx]*(1-a)+h[q+this.nx+1]*a)*b;}
 grad(x,z,e=.8){return[(this.at(x+e,z)-this.at(x-e,z))/(2*e),(this.at(x,z+e)-this.at(x,z-e))/(2*e)];}
 // chunked mesh with 8 byte-sized paint values per vertex: paint(x,z)->8 numbers in 0..1
 mesh(paint,tint,chunk=20){const{nx,nz,s,h}=this,V=new Float32Array(nx*nz*8),P=new Uint8Array(V.buffer);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const q=j*nx+i,o=q*8,x=this.x0+i*s,z=this.z0+j*s,l=h[j*nx+max(i-1,0)],r=h[j*nx+min(i+1,nx-1)],u=h[max(j-1,0)*nx+i],d=h[min(j+1,nz-1)*nx+i],g=1/Math.hypot((l-r)/(2*s),1,(u-d)/(2*s));
   V[o]=x;V[o+1]=h[q];V[o+2]=z;V[o+3]=(l-r)/(2*s)*g;V[o+4]=(u-d)/(2*s)*g;V[o+5]=0;const p=paint(x,z),c=tint?tint(x,z):[128,128,128];for(let k=0;k<8;k++)P[(o+6)*4+k]=clamp(p[k],0,1)*255;for(let k=0;k<3;k++)P[(o+5)*4+k]=clamp(c[k],0,255);}
  const I=[];this.ch=[];for(let J=0;J<nz-1;J+=chunk)for(let K=0;K<nx-1;K+=chunk){const st=I.length;let lo=1e9,hi=-1e9;for(let j=J;j<min(J+chunk,nz-1);j++)for(let i=K;i<min(K+chunk,nx-1);i++){const q=j*nx+i;I.push(q,q+nx,q+1,q+1,q+nx,q+nx+1);lo=min(lo,h[q]);hi=max(hi,h[q]);}
   this.ch.push({st,n:I.length-st,c:[this.x0+(K+chunk/2)*s,(lo+hi)/2,this.z0+(J+chunk/2)*s],r:Math.hypot(chunk*s*.71,(hi-lo)/2+1)});}
  this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,V,gl.STATIC_DRAW);for(const[l,c,ty,nm,of]of[[0,3,gl.FLOAT,false,0],[1,2,gl.FLOAT,false,12],[2,4,gl.UNSIGNED_BYTE,true,24],[3,4,gl.UNSIGNED_BYTE,true,28],[4,4,gl.UNSIGNED_BYTE,true,20]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,ty,nm,32,of);}
  const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(I),gl.STATIC_DRAW);gl.bindVertexArray(null);return this;}
 draw(vis){gl.bindVertexArray(this.vao);let a=-1,b=0;const go=()=>{if(a>=0)gl.drawElements(gl.TRIANGLES,b-a,gl.UNSIGNED_INT,a*4);a=-1;};for(const c of this.ch){if(vis(c.c,c.r)){if(a<0)a=c.st;else if(b!==c.st){go();a=c.st;}b=c.st+c.n;}}go();}}
function colourPlan(T,s){return(x,z)=>{let w=1e-9,r=0,g=0,b=0;for(const p of T){const u=x-p[0],v=z-p[1],k=exp(-(u*u+v*v)/(2*s*s))+1e-7/(1+u*u+v*v);w+=k;r+=k*p[2];g+=k*p[3];b+=k*p[4];}return[r/w,g/w,b/w];};}
// place on the ground -> coordinates along the flight: metres across the path (+ = right of it) and along it; the path runs on straight beyond both ends.
// flightCoords(F, path) hangs them on the mesh of field F as attribute 5 when attach() is called, and returns a lookup for the plants
function flightCoords(F,P){P=P.filter((p,i)=>!i||Math.hypot(p[0]-P[i-1][0],p[2]-P[i-1][2])>.01);const n=P.length,ext=(a,b)=>{const x=a[0]-b[0],z=a[2]-b[2],l=Math.hypot(x,z);return[a[0]+x/l*300,0,a[2]+z/l*300];},Q=[ext(P[0],P[1]),...P,ext(P[n-1],P[n-2])],S=[-300];for(let i=1;i<Q.length;i++)S.push(S[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][2]-Q[i-1][2]));
 const{nx,nz,s,x0,z0}=F,A=new Float32Array(nx*nz*2);for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=x0+i*s,z=z0+j*s;let m=1e12,u=0,v=0;for(let k=1;k<Q.length;k++){const a=Q[k-1],dx=Q[k][0]-a[0],dz=Q[k][2]-a[2],l=S[k]-S[k-1],t=clamp(((x-a[0])*dx+(z-a[2])*dz)/(l*l)),ex=x-a[0]-dx*t,ez=z-a[2]-dz*t,d=ex*ex+ez*ez;if(d<m){m=d;v=S[k-1]+l*t;u=(dx*ez-dz*ex)<0?-1:1;}}A[(j*nx+i)*2]=u*Math.sqrt(m);A[(j*nx+i)*2+1]=v;}
 const at=(x,z)=>{const u=clamp((x-x0)/s,0,nx-1.001),v=clamp((z-z0)/s,0,nz-1.001),i=u|0,j=v|0,a=u-i,b=v-j,o=(j*nx+i)*2,p=o+nx*2,g=k=>(A[o+k]*(1-a)+A[o+2+k]*a)*(1-b)+(A[p+k]*(1-a)+A[p+2+k]*a)*b;return[g(0),g(1)];};
 at.attach=()=>{gl.bindVertexArray(F.vao);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,A,gl.STATIC_DRAW);gl.enableVertexAttribArray(5);gl.vertexAttribPointer(5,2,gl.FLOAT,false,8,0);gl.bindVertexArray(null);};return at;}
// frustum test for spheres, planes from a view-projection matrix
function frustum(vp){const r=i=>[vp[i],vp[4+i],vp[8+i],vp[12+i]],w=r(3),P=[];for(let i=0;i<2;i++)for(const s of[1,-1]){const q=r(i).map((v,k)=>w[k]+s*v),l=Math.hypot(q[0],q[1],q[2]);P.push(q.map(v=>v/l));}const l=Math.hypot(w[0],w[1],w[2]);P.push([w[0]/l,w[1]/l,w[2]/l,w[3]/l]);
 return(c,R)=>{for(const p of P)if(p[0]*c[0]+p[1]*c[1]+p[2]*c[2]+p[3]<-R)return false;return true;};}
// ---- plants modelled as parametric surfaces ----
// flower head in its own frame: axis +y, petals in the xz plane, radius 1. detail: [across, along]. attributes: pos, nrm, (radius, across, petal id, part: 0 petal 1 disc)
function flowerGeo(k,det){const P=[],N=[],A=[],I=[],R=rng(k.seed||7),[na,nl]=det;const pt=(q,s,t,o)=>{// s -1..1 across, t 0..1 along
   const L=q.len*(1-(k.notch||0)*(.5-.5*cos(s*PI*3))-(k.round||0)*s*s*(t>.5?(t-.5)*2:0)),w=q.w*Math.pow(sin(PI*min(1,.10+t*k.wide)),k.pw||.8)*(t>.8?1-(k.taper||0)*(t-.8)/.2:1),r=.10+t*(L-.10),x=s*w,y=q.lift*sin(t*1.7)-q.droop*t*t+(k.pleat||0)*cos(s*PI*2.5)*t-(k.cup||0)*(1-s*s)*.12*sin(PI*t)+o;const c=cos(q.a),n=sin(q.a);return[c*x-n*r,y,n*x+c*r];};
 for(let p=0;p<k.petals;p++){const q={a:p/k.petals*TAU+(R()-.5)*.16,len:1-.12*R(),w:k.w*(1-.14*R()),lift:k.lift*(.6+.8*R()),droop:k.droop*(.4+1.2*R())},o=(p&1)*.014,b=P.length/3;
  for(let j=0;j<=nl;j++)for(let i=0;i<=na;i++){const s=i/na*2-1,t=j/nl,a=pt(q,s,t,o),e=.02,dx=V.sub(pt(q,s+e,t,o),pt(q,s-e,t,o)),dy=V.sub(pt(q,s,min(1,t+e),o),pt(q,s,max(0,t-e),o));let n=V.norm(V.cross(dx,dy));if(n[1]<0)n=V.mul(n,-1);P.push(...a);N.push(...n);A.push(.1+.9*t,s,p/k.petals,0);
   if(i<na&&j<nl){const v=b+j*(na+1)+i;I.push(v,v+1,v+na+1,v+1,v+na+2,v+na+1);}}}
 // disc: small dome
 const m=det[0]>2?14:5,dr=k.disc,b=P.length/3;P.push(0,dr*.62+.03,0);N.push(0,1,0);A.push(0,0,0,1);for(let j=1;j<=(det[0]>2?3:1);j++)for(let i=0;i<m;i++){const a=i/m*TAU,e=j/(det[0]>2?3:1);P.push(cos(a)*dr*e,.03+dr*.62*(1-e*e),sin(a)*dr*e);N.push(...V.norm([cos(a)*e,1.1-e,sin(a)*e]));A.push(e,0,i/m,1);const c=(i+1)%m;if(j===1)I.push(b,b+1+i,b+1+c);else{const u=b+1+(j-2)*m,w=b+1+(j-1)*m;I.push(u+i,w+i,u+c,u+c,w+i,w+c);}}
 if(k.stem!==false){const b=P.length/3;for(let j=0;j<=2;j++)for(const s of[-1,1]){P.push(s,j/2,0);N.push(0,1,0);A.push(j/2,s,0,2);}for(let j=0;j<2;j++){const o=b+j*2;I.push(o,o+1,o+2,o+1,o+3,o+2);}}
 return{P,N,A,I};}
const FLW={cosmos:{petals:8,w:.36,wide:.70,pw:.75,len:1,lift:.20,droop:.16,notch:.07,pleat:.020,cup:.5,disc:.15,seed:3},gold:{petals:9,w:.32,wide:.74,pw:.7,lift:.26,droop:.18,notch:.10,pleat:.022,cup:.4,disc:.17,seed:5},daisy:{petals:16,w:.135,wide:.72,pw:.6,lift:.10,droop:.12,round:.10,pleat:.01,disc:.25,seed:9},butter:{petals:5,w:.52,wide:.72,pw:.7,lift:.48,droop:.10,round:.22,cup:1.,disc:.16,seed:11}};
// grass tuft: blades leaning outwards. attributes: pos (y 0..1), (along 0..1, blade id), side
function tuftGeo(n,seg,R,sp=.17,ln=.55){const v=[],I=[];for(let b=0;b<n;b++){const a=R()*TAU,r=sp*Math.sqrt(R()),x=cos(a)*r,z=sin(a)*r,d=a+(R()-.5)*2.2,le=(.25+.9*R())*ln,h=.55+.45*R(),w=.011+.012*R(),id=R(),o=v.length/6,tw=d+PI/2+(R()-.5)*1.2;for(let j=0;j<=seg;j++){const t=j/seg,k=le*t*t*h,y=h*(t-.30*le*t*t),q=w*(1-t*t*.96);for(const s of j<seg?[-1,1]:[0])v.push(x+cos(d)*k+cos(tw)*q*s,y,z+sin(d)*k+sin(tw)*q*s,t,id,s);if(j<seg){const i=o+j*2;if(j<seg-1)I.push(i,i+1,i+2,i+1,i+3,i+2);else I.push(i,i+1,i+2);}}}return{v,I};}
// cells of instances, each sorted by rank; stride in floats
class Cells{constructor(size,stride){this.size=size;this.st=stride;this.m=new Map();this.list=[];}
 add(x,z,rec){const i=floor(x/this.size),j=floor(z/this.size),k=i*4096+j;let c=this.m.get(k);if(!c){c={i,j,a:[],lo:1e9,hi:-1e9};this.m.set(k,c);this.list.push(c);}c.a.push(rec);const y=rec[1];if(y<c.lo)c.lo=y;if(y>c.hi)c.hi=y;}
 seal(rank){let n=0;for(const c of this.list){c.a.sort((a,b)=>a[rank]-b[rank]);n+=c.a.length;}const D=this.data=new Float32Array(n*this.st);let o=0;for(const c of this.list){c.o=o;c.n=c.a.length;for(const r of c.a){D.set(r,o*this.st);o++;}c.a=null;c.c=[(c.i+.5)*this.size,(c.lo+c.hi)/2,(c.j+.5)*this.size];c.r=Math.hypot(this.size*.71,(c.hi-c.lo)/2+.6);}return this;}
 // geo:{v,sizes,I} instanced mesh, or null for points; layout: instance attribute sizes
 gpu(geo,layout){this.vao=gl.createVertexArray();gl.bindVertexArray(this.vao);let l=0;if(geo){const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(geo.v),gl.STATIC_DRAW);const s=geo.sizes.reduce((a,b)=>a+b,0);let o=0;for(const c of geo.sizes){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,gl.FLOAT,false,s*4,o*4);o+=c;l++;}
   const e=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(geo.I),gl.STATIC_DRAW);this.ni=geo.I.length;}
  this.ib=this.ib||(()=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,this.data,gl.STATIC_DRAW);return b;})();this.l0=l;this.lay=layout;for(let i=0;i<layout.length;i++){gl.enableVertexAttribArray(l+i);if(geo)gl.vertexAttribDivisor(l+i,1);}if(!geo)this.point(0);gl.bindVertexArray(null);return this;}
 point(o){gl.bindBuffer(gl.ARRAY_BUFFER,this.ib);let q=0;this.lay.forEach((c,i)=>{gl.vertexAttribPointer(this.l0+i,c,gl.FLOAT,false,this.st*4,(o*this.st+q)*4);q+=c;});}
 // keep(d) = share of the cell to draw at distance d
 draw(vis,eye,dmin,dmax,keep){gl.bindVertexArray(this.vao);for(const c of this.list){const d=Math.hypot(c.c[0]-eye[0],c.c[1]-eye[1],c.c[2]-eye[2]);if(d-c.r>dmax||d+c.r<dmin||!vis(c.c,c.r))continue;const n=min(c.n,Math.ceil(c.n*keep(max(0,d-c.r))));if(n<1)continue;if(this.ni){this.point(c.o);gl.drawElementsInstanced(gl.TRIANGLES,this.ni,gl.UNSIGNED_SHORT,0,n);}else gl.drawArrays(gl.POINTS,c.o,n);}}}
// ---- shaders ----
const VS_LFLW=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aA;layout(location=3)in vec4 iP;layout(location=4)in vec4 iQ;layout(location=5)in vec4 iC;
`+LANDGL+`uniform vec4 uRng;uniform vec3 uSunC,uAmb;out vec3 vC;out vec4 vA,vB;out vec3 vW;
// iP: head position, radius | iQ: axis tilt x,z, spin, rank | iC: colour, second colour amount
void main(){float d=distance(iP.xyz,uEye),k=smoothstep(uRng.x,uRng.x+1.2,d)*(1.-smoothstep(uRng.y-3.,uRng.y,d))*smoothstep(uRng.z*1.02,uRng.z*.80,iQ.w);
 vec3 u=normalize(vec3(iQ.x,1.,iQ.y)),x=normalize(cross(u,vec3(0.,0.,1.))),z=cross(x,u);float c=cos(iQ.z),s=sin(iQ.z);vec2 q=vec2(c*aP.x-s*aP.z,s*aP.x+c*aP.z),m=vec2(c*aN.x-s*aN.z,s*aN.x+c*aN.z);
 vec3 p=iP.xyz+(x*q.x+u*aP.y+z*q.y)*iP.w*k;if(aA.w>1.5){vec3 vr=normalize(cross(uEye-iP.xyz,vec3(0.,1.,0.)));float w=max(.004,d*uRng.w);p=iP.xyz-vec3(0.,iC.w*aP.y,0.)+vr*aP.x*w*k+vec3(iQ.x,0.,iQ.y)*(-.10)*sin(aP.y*3.1416);}vec3 n=x*m.x+u*aN.y+z*m.y,v=normalize(uEye-p);if(dot(n,v)<0.)n=-n;
 float nl=dot(n,uL),tr=max(0.,-nl)*.80,df=max(0.,nl);vec3 a=iC.rgb;float r=aA.x;a=mix(a*mix(vec3(1.),vec3(.86,.74,.80),fract(iQ.w*7.31)),a,smoothstep(.15,.55,r));a*=.90+.12*r;
 if(aA.w>1.5)a=mix(vec3(.30,.36,.10),vec3(.16,.17,.05),r);else if(aA.w>.5)a=vec3(.80,.47,.045)*(.75+.35*(1.-r));
 float sd=rsh(iP.xyz);vec3 lt=(uAmb*(.55+.45*n.y)*mix(.45,1.,sd)+uSunC*(df+tr*vec3(1.05,.92,.98))*sd);vC=a*lt*(aA.w>.5?.8:1.);vA=uVP*vec4(p,1.);vB=uPVP*vec4(p,1.);vW=p;gl_Position=k<.01?vec4(9.,9.,9.,1.):vA;}`;
const FS_LCOL=LANDV+G_LEAF_PAINT+`in vec3 vC;in vec4 vA,vB;in vec3 vW;uniform vec3 uHz;uniform vec4 uHzK;uniform vec3 uEye;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float d=distance(vW,uEye);oC=vec4(mix(leafPaint(max(vC,0.)),uHz,uHzK.x*(1.-exp(-d*uHzK.y))),1.);oV=velo(vA,vB);}`;// colours run below zero at the edge of thin blades
const VS_LGRS=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aB;layout(location=2)in vec4 iP;layout(location=3)in vec4 iQ;layout(location=4)in vec4 iC;
`+LANDGL+`uniform vec4 uRng;uniform vec3 uSunC,uAmb;out vec3 vC;out vec4 vA,vB;out vec3 vW;
// iP: root, height | iQ: ground slope x,z, spin, rank | iC: colour, dryness
void main(){float d=distance(iP.xyz,uEye),th=clamp(1.-(d-uRng.x)/(uRng.y-uRng.x),0.,1.),kp=mix(uRng.z,1.,th),k=smoothstep(kp*1.02,kp*.82,iQ.w)*(1.-smoothstep(uRng.y-5.,uRng.y,d)),wd=mix(uRng.w,1.,th);
 float c=cos(iQ.z),s=sin(iQ.z);vec3 q=vec3(c*aP.x-s*aP.z,aP.y,s*aP.x+c*aP.z);vec3 p=iP.xyz+vec3(q.x*wd,q.y+dot(q.xz,iQ.xy)*wd,q.z*wd)*iP.w*vec3(1.35,1.,1.35)*k;
 float t=aB.x;vec3 a=iC.rgb*mix(.90,1.12,aB.y);a=mix(a,mix(vec3(.42,.33,.15),vec3(.52,.40,.24),aB.y),smoothstep(.45,1.,t)*(.25+.75*iC.w)*step(.35,aB.y));float ao=mix(.42,1.,smoothstep(.0,.60,t));
 vec3 v=normalize(uEye-p);float bk=pow(max(0.,-dot(v,uL)),2.);float sd=rsh(p);vec3 lt=uAmb*(.45+.55*t)*ao*mix(.35,1.,sd)+uSunC*(.44+.42*t+.55*bk*t)*ao*sd;
 vC=a*lt;vA=uVP*vec4(p,1.);vB=uPVP*vec4(p,1.);vW=p;gl_Position=k<.01?vec4(9.,9.,9.,1.):vA;}`;
// far blooms and tussocks: points whose number thins out while their size grows
const VS_LPTS=`#version 300 es
precision highp float;layout(location=0)in vec4 iP;layout(location=1)in vec4 iC;
`+LANDGL+`uniform vec4 uRng;uniform float uPx;uniform vec3 uSunC,uAmb;out vec3 vC;out vec4 vA,vB;out vec3 vW;
// iP: position, radius | iC: colour, rank (+2 = tussock: taller than wide)
void main(){float d=distance(iP.xyz,uEye);bool g=iC.w>1.5;float rk=g?iC.w-2.:iC.w,kp=min(1.,uRng.z/max(d,1.)),f=smoothstep(kp*1.02,kp*.8,rk)*smoothstep(uRng.x,uRng.x+3.,d)*(1.-smoothstep(uRng.y*.8,uRng.y,d));
 vA=uVP*vec4(iP.xyz,1.);vB=uPVP*vec4(iP.xyz,1.);vW=iP.xyz;float px=iP.w*uPx/vA.w*2./sqrt(max(kp,.02));vC=iC.rgb*(uAmb*.9+uSunC*.62*rsh(iP.xyz));float m=uPx/514.;gl_PointSize=clamp(px*f,m,(g?9.:6.)*m);gl_Position=f<.02?vec4(9.,9.,9.,1.):vA;}`;
// ground: painted layers + a tile baked from the same tufts
const VS_LGND=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec2 aN;layout(location=2)in vec4 aS;layout(location=3)in vec4 aT;layout(location=4)in vec4 aK;
`+LANDGL+`out vec3 vW,vN,vK;out vec4 vA,vB,vS,vT;void main(){vK=aK.rgb*255.;vW=aP;vN=vec3(aN.x,sqrt(max(0.,1.-dot(aN,aN))),aN.y);vS=aS;vT=aT;vA=uVP*vec4(aP,1.);vB=uPVP*vec4(aP,1.);gl_Position=vA;}`;
// near blooms: sprite swept along its path during the shutter
const VS_LSTK=`#version 300 es
precision highp float;layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;layout(location=3)in vec4 iC;layout(location=4)in vec4 iD;uniform vec2 uRes;out vec2 vp;flat out vec4 A,B,C,D_;
// iA: start x,y (px), radius, depth | iB: end x,y, radius, sprite | iC: colour, opacity | iD: sprite spin, samples
void main(){A=iA;B=iB;C=iC;D_=iD;vec2 d=iB.xy-iA.xy;float l=length(d);vec2 u=l>.5?d/l:vec2(1.,0.),n=vec2(-u.y,u.x);float s=aQ.x<0.?iA.z:iB.z;vp=(aQ.x<0.?iA.xy:iB.xy)+u*s*aQ.x*1.58+n*max(iA.z,iB.z)*aQ.y*1.58;gl_Position=vec4(vp/uRes*2.-1.,0.,1.);}`;
const FS_LSTK=`in vec2 vp;flat in vec4 A,B,C,D_;uniform sampler2D uAt,uV;uniform vec2 uRes,uGrid;uniform float uGain;layout(location=0)out vec4 o;
void main(){vec4 s=vec4(0.);int n=int(D_.y);vec2 cs=vec2(cos(D_.x),sin(D_.x)),cell=vec2(mod(B.w,uGrid.x),floor(B.w/uGrid.x));const float j=.5;float wt=0.,sp=length(B.xy-A.xy)*.86/float(n),ld=D_.z+max(0.,log2(max(40./max(A.z,1.5),sp*20./max(A.z,1.5))));
 for(int i=0;i<n;i++){float t=.07+.86*(float(i)+j)/float(n),w=exp(-11.*(t-.5)*(t-.5));wt+=w;vec2 q=(vp-mix(A.xy,B.xy,t))/mix(A.z,B.z,t);q=vec2(cs.x*q.x+cs.y*q.y,-cs.y*q.x+cs.x*q.y);if(max(abs(q.x),abs(q.y))<1.6)s+=w*textureLod(uAt,(cell+.5+q*.31)/uGrid,ld);}
 s/=wt;float ga=1.-pow(1.-min(s.a,.995),uGain);s*=ga/max(s.a,1e-3);float zb=textureLod(uV,gl_FragCoord.xy/uRes,0.).z,oc=smoothstep(-.5,.25,zb-A.w+.35);o=vec4(s.rgb*C.rgb,s.a)*C.a*oc;}`;
// sprite sheet: every species seen from several elevations (rows: species, columns: angle)
const VS_LSPR=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aA;uniform float uEl;uniform vec4 uCell;out vec3 vN,vP;out vec4 vA;
void main(){float c=cos(uEl),s=sin(uEl);vec3 p=vec3(aP.x,c*aP.y-s*aP.z,s*aP.y+c*aP.z);vN=vec3(aN.x,c*aN.y-s*aN.z,s*aN.y+c*aN.z);vA=aA;vP=aP;gl_Position=vec4(uCell.xy+p.xy*uCell.zw*.62,-p.z*.4,1.);}`;
const FS_LSPR=G_NOISE+`in vec3 vN,vP;in vec4 vA;uniform vec3 uC1,uC2,uC3;layout(location=0)out vec4 o;
void main(){vec3 n=normalize(vN);if(n.z<0.)n=-n;float r=vA.x,s=vA.y;vec3 c=mix(uC2,uC1,smoothstep(.10,.62,r));c*=.93+.07*cos(s*19.)+.05*(n2(vec2(s*9.+vA.z*50.,r*3.))-.5);c*=mix(.72,1.,smoothstep(.10,.42,r))*(.84+.20*n.z+.10*n.y);c*=1.-.16*smoothstep(.75,1.,abs(s))*(1.-r);
 if(vA.w>.5){float g=n2(vP.xz*46.);c=uC3*(.62+.55*g)*mix(1.,.72,r*r);}o=vec4(c,1.);}`;
// blur with neighbourhood maximum: fast plants smear over what is behind them, slow far edges stay crisp
const FS_LTIL=`in vec2 uv;uniform sampler2D uV;uniform vec2 uPx;uniform float uM;out vec4 o;void main(){vec2 b=vec2(0.);float l=0.;for(int j=0;j<8;j++)for(int i=0;i<8;i++){vec2 v=textureLod(uV,uv+(vec2(i,j)-3.5)*uPx,0.).xy;float q=dot(v*vec2(1.7778,1.),v*vec2(1.7778,1.));if(q>l){l=q;b=v;}}o=vec4(b,0.,1.);}`;
const FS_LNBR=`in vec2 uv;uniform sampler2D uV;uniform vec2 uPx;out vec4 o;void main(){vec2 b=vec2(0.);float l=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 v=textureLod(uV,uv+vec2(i,j)*uPx,0.).xy;float q=dot(v*vec2(1.7778,1.),v*vec2(1.7778,1.));if(q>l){l=q;b=v;}}o=vec4(b,0.,1.);}`;
const FS_LBLR=`in vec2 uv;uniform sampler2D uC,uV,uN;uniform vec2 uRes;uniform float uK,uSeed,uMaxL,uTap;uniform int uS;out vec4 o;
void main(){const float j=.5;vec4 c0=texture(uC,uv);vec2 vn=textureLod(uN,uv,0.).xy*uK;vec3 vc=texture(uV,uv).xyz;vec2 v0=vc.xy*uK;
 float ln=length(vn*uRes),lc=length(v0*uRes);if(ln<.8){o=c0;return;}float mx=uMaxL*uRes.x;if(ln>mx){vn*=mx/ln;ln=mx;}if(lc>mx){v0*=mx/lc;lc=mx;}vec2 dc=lc>.8?v0:vn;
 int n=int(clamp(ln*.42,8.,float(uS)));float w=1./max(lc,1.)*1.6;vec3 s=c0.rgb*w;
 for(int i=0;i<n;i++){float t=(float(i)+j)/float(n)-.5;bool alt=(i&1)==1;vec2 d=alt?dc:vn;vec2 p=uv+d*t;if(min(p.x,p.y)<0.||max(p.x,p.y)>1.)continue;float r=length(d*uRes)*abs(t);vec3 q=textureLod(uV,p,0.).xyz;float lq=min(length(q.xy*uRes)*uK,mx);
  float f=clamp(1.-(vc.z-q.z)/(.06*min(vc.z,q.z)+.05),0.,1.),b=clamp(1.-(q.z-vc.z)/(.06*min(vc.z,q.z)+.05),0.,1.);// sample behind / in front
  float cq=clamp(1.-(r-lq*.5)/max(1.,lq*.12),0.,1.),cc=clamp(1.-(r-lc*.5)/max(1.,lc*.12),0.,1.);float k=(b*cq/max(lq,1.)+f*cc/max(lc,1.))+cq*cc*1.0/max(max(lq,lc),1.);k*=mix(1.,exp(-11.*t*t),uTap);
  s+=min(textureLod(uC,p,0.).rgb,vec3(40.))*k;w+=k;}
 o=vec4(s/w,1.);}`;
// second pass: short smear along the motion removes the sampling grain, a little across it melts single blades together
const FS_LBL2=`in vec2 uv;uniform sampler2D uC,uV;uniform vec2 uRes;uniform float uK,uMaxL,uAcross;uniform int uS;out vec4 o;
void main(){vec3 vc=textureLod(uV,uv,0.).xyz;vec2 v=vc.xy*uK*uRes;float l=length(v),mx=uMaxL*uRes.x;if(l<2.5){o=texture(uC,uv);return;}vec2 d=v/l;l=min(l,mx);float n=clamp(l*.42,8.,float(uS)),a=l/n,b=min(l*uAcross,7.);vec2 e=vec2(-d.y,d.x);vec3 s=vec3(0.);float w=0.;
 for(int j=-1;j<=1;j++)for(int i=-2;i<=2;i++){vec2 q=d*(float(i)+float(j)*.33)*a*.56+e*float(j)*b;vec2 p=uv+q/uRes;if(min(p.x,p.y)<0.||max(p.x,p.y)>1.)continue;float z=textureLod(uV,p,0.).z,k=exp(-.25*float(i*i)-.7*float(j*j))*step(abs(z-vc.z),.35*vc.z);s+=textureLod(uC,p,0.).rgb*k;w+=k;}o=vec4(w>0.?s/w:texture(uC,uv).rgb,1.);}`;
// rider shadow turned into a small soft mask
const FS_LSHM=`in vec2 uv;uniform sampler2DShadow uShadow;uniform float uR;out vec4 o;void main(){float s=0.;for(int i=0;i<24;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/24.)*uR;s+=texture(uShadow,vec3(uv+vec2(cos(a),sin(a))*r,.995));}float e=max(abs(uv.x-.5),abs(uv.y-.5));o=vec4((1.-s/24.)*smoothstep(.5,.44,e));}`;
const VS_LSHP=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=5)in vec2 aU;uniform mat4 uVP,uSM;uniform float uUp;uniform vec4 uCut;out float vCt;out vec2 vS,vP;void main(){vP=aU;vec3 p=aP+vec3(0.,uUp,0.);vec4 q=uSM*vec4(p,1.);vS=q.xy*.5+.5;gl_Position=uVP*vec4(p,1.);vCt=dot(uCut,gl_Position);}`;
// the blades break it up: every strand along the flight (vP) carries it a different way forward or back. uDv: a metre forward and a metre to the side in the shadow picture; uRg: raggedness, half length of the smear, shift forward, widening to each side (m)
const FS_LSHP=`in float vCt;in vec2 vS,vP;uniform sampler2D uShM,uNz;uniform vec3 uShC;uniform vec4 uDv,uRg;out vec4 o;void main(){if(vCt>0.)discard;float n1=texture(uNz,vP*vec2(.42,.030)).g-.5,n2=texture(uNz,vP*vec2(1.5,.09)+.3).g-.5;vec2 q=vS+uDv.xy*((n1*1.5+n2*1.1)*uRg.x-uRg.z);float s=0.;for(int j=-1;j<=1;j++)for(int i=-3;i<=3;i++)s+=textureLod(uShM,q+uDv.xy*float(i)*uRg.y/3.+uDv.zw*float(j)*uRg.w,0.).r;s=smoothstep(.04,.30,s/21.*(1.+.8*n2+.5*n1));o=vec4(mix(vec3(1.),uShC,s),1.);}`;
// steps for uDv at place p, a = heading of the flight on the ground (unit x, z)
const shadowSteps=(F,sm,p,a)=>{const h=F.at(p[0],p[2]),k=(x,z)=>{const v=M.dir(sm,[x,F.at(p[0]+x,p[2]+z)-h,z]);return[v[0]*.5,v[1]*.5];};return[...k(a[0],a[1]),...k(-a[1],a[0])];};
const Land={
 init(){if(this.ok)return;this.ok=1;this.p={flw:new Prog('lflw',FS_LCOL,VS_LFLW),grs:new Prog('lgrs',FS_LCOL,VS_LGRS),pts:new Prog('lpts',FS_LCOL,VS_LPTS),stk:new Prog('lstk',FS_LSTK,VS_LSTK),spr:new Prog('lspr',FS_LSPR,VS_LSPR),til:new Prog('ltil',FS_LTIL),nbr:new Prog('lnbr',FS_LNBR),blr:new Prog('lblr',FS_LBLR),bl2:new Prog('lbl2',FS_LBL2),shm:new Prog('lshm',FS_LSHM),shp:new Prog('lshp',FS_LSHP,VS_LSHP)};
  this.rt=new RT(W,H,2,{depth:true,ms:4});const tw=Math.ceil(W/16),th=Math.ceil(H/16);this.r2=new RT(W,H,1);this.t1=new RT(tw,th,1,{nearest:true});this.t2=new RT(tw,th,1);this.sm=new RT(192,192,1,{fmt:gl.R8});this.zero=tex2D(4,4,gl.RGBA16F);gl.bindTexture(gl.TEXTURE_2D,this.zero);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,4,4,gl.RGBA,gl.FLOAT,new Float32Array(64));
  this.dyn=gl.createBuffer();this.svao=gl.createVertexArray();gl.bindVertexArray(this.svao);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,this.dyn);for(let i=0;i<4;i++){gl.enableVertexAttribArray(1+i);gl.vertexAttribPointer(1+i,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(1+i,1);}gl.bindVertexArray(null);},
 // species: [[geometry key, petal colour, inner colour, disc colour], ...] -> sprite sheet, 5 elevations each
 sprites(list){const cs=128,nc=5,nr=list.length,rt=new RT(cs*nc,cs*nr,1,{ms:4,depth:true,mips:true,fmt:gl.RGBA8});rt.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);gl.disable(gl.BLEND);list.forEach((s,r)=>{const g=flowerGeo({...FLW[s[0]],stem:false},[7,8]),v=[];for(let i=0;i<g.P.length/3;i++)v.push(...g.P.slice(i*3,i*3+3),...g.N.slice(i*3,i*3+3),...g.A.slice(i*4,i*4+4));const m=new Mesh(v,[3,3,4],g.I);
   for(let c=0;c<nc;c++){this.p.spr.use({uEl:rad(90-[6,28,48,66,82][c]),uCell:[(c+.5)/nc*2-1,(r+.5)/nr*2-1,1/nc,1/nr],uC1:s[1],uC2:s[2],uC3:s[3]});m.draw();}});rt.resolve();gl.bindTexture(gl.TEXTURE_2D,rt.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);return{tex:rt.tex[0],nc,nr};},
 // sprays of torn grass and soft puffs of dust for the wake
 plumes(){const cs=128,rt=new RT(cs*3,cs*2,1,{ms:4,depth:false,mips:true,fmt:gl.RGBA8});rt.bind([0,0,0,0]);gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);blendPre();const pr=new Prog('lplm','in vec4 vA;layout(location=0)out vec4 o;void main(){float a=(.50+.48*vA.y)*smoothstep(1.02,.55,vA.x)*smoothstep(0.,.12,vA.x);o=vec4(vec3(mix(.30,1.55,fract(vA.y*7.3)*fract(vA.y*7.3)+.25*vA.x)),1.)*a;}',`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aB;uniform vec4 uCell;out vec4 vA;void main(){vA=vec4(aB,0.);gl_Position=vec4(uCell.xy+(aP.xy*vec2(1.,1.)-vec2(0.,.0))*uCell.zw*.62,0.,1.);}`);
  for(let c=0;c<4;c++){const r=rng(300+c),v=[],I=[];for(let b=0;b<40;b++){const a=(r()+r()+r()-1.5)*1.1,le=.55+.75*r(),cu=(r()-.5)*1.7,w=.010+.030*r()*r(),id=r(),o=v.length/6,x0=-.75+.75*r(),y0=(r()-.5)*.95;for(let j=0;j<=7;j++){const t=j/7,an=a+cu*t*t*.8,x=x0+cos(an)*le*t,y=y0+sin(an)*le*t,q=w*(1-.8*t);for(const s of[-1,1])v.push(x-sin(an)*q*s,y+cos(an)*q*s,0,t,id,s);if(j<7){const i=o+j*2;I.push(i,i+1,i+2,i+1,i+3,i+2);}}}const m=new Mesh(v,[3,3],I);pr.use({uCell:[(c%3+.5)/3*2-1,((c/3|0)+.5)-1,1/3,.5]});m.draw();}
  const pf=new Prog('lpuf',G_NOISE+'in vec2 uv;uniform vec2 uC;layout(location=0)out vec4 o;void main(){vec2 g=uv*vec2(3.,2.);if(floor(g)!=uC)discard;vec2 q=(fract(g)-.5)/.31;float r=length(q),n=fbm2(q*1.6+uC*7.3,4),a=smoothstep(1.15,.1,r+(n-.5)*1.3)*(.5+.7*n);o=vec4(vec3(.92+.25*n),1.)*a*.85;}');for(const c of[[1,1],[2,1]])fsq(pf,{uC:c});
  gl.disable(gl.BLEND);rt.resolve();gl.bindTexture(gl.TEXTURE_2D,rt.tex[0]);gl.generateMipmap(gl.TEXTURE_2D);return{tex:rt.tex[0],nc:3,nr:2};},
 // one swept sprite from two world positions; returns a record for drawStreaks
 sweep(cam,c0,c1,p0,p1,r,cell,col,alpha,spin,soft,align){const F=cam.F*H*.5,a=M.pt(c0.view,p0),b=M.pt(c1.view,p1);if(a[2]>-.25||b[2]>-.25)return null;const x0=W/2+a[0]/-a[2]*F,y0=H/2+a[1]/-a[2]*F,x1=W/2+b[0]/-b[2]*F,y1=H/2+b[1]/-b[2]*F,s0=r*F/-a[2],s1=r*F/-b[2],L=Math.hypot(x1-x0,y1-y0);if(max(x0,x1)<-s1||min(x0,x1)>W+s1||max(y0,y1)<-s1||min(y0,y1)>H+s1)return null;const z=(-a[2]-b[2])/2;if(align)spin+=Math.atan2(y1-y0,x1-x0);return[z,x0,y0,s0,z,x1,y1,s1,cell,col[0],col[1],col[2],alpha,spin,clamp(Math.ceil(7*L/max(4,(s0+s1)*.5)),3,28),soft,0];},
 geo(kind,det){const g=flowerGeo(FLW[kind],det),v=[];for(let i=0;i<g.P.length/3;i++)v.push(...g.P.slice(i*3,i*3+3),...g.N.slice(i*3,i*3+3),...g.A.slice(i*4,i*4+4));return{v,sizes:[3,3,4],I:g.I};},
 shadow(items,center,radius,dir,soft=.02){const L={uSun:dir},m=renderShadow(items,center,radius,L);this.sm.bind();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);fsq(this.p.shm,{uShadow:SHADOW.tex,uR:soft});return m;},
 castShadow(field,vp,sm,c,at,o){gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.DST_COLOR,gl.ZERO);this.p.shp.use({uVP:vp,uSM:sm,uUp:.16,uShM:this.sm.tex[0],uShC:c,...o});field.draw((q,r)=>Math.hypot(q[0]-at[0],q[2]-at[2])<r+9);gl.disable(gl.BLEND);},
 // blooms nearer than dmax: swept sprites. c0,c1: cameras at shutter open/close. look(rec)->[sprite row, r,g,b]
 streaks(cells,cam,c0,c1,o){const S=[],D=cells.data,st=cells.st,e=cam.pos,F=cam.F*H*.5,vis=frustum(cam.vp),fw=[-cam.w[8],-cam.w[9],-cam.w[10]],Lm=o.L;for(const c of cells.list){const d=Math.hypot(c.c[0]-e[0],c.c[1]-e[1],c.c[2]-e[2]);if(d-c.r>o.dmax||!vis(c.c,c.r+.5))continue;
   for(let i=c.o;i<c.o+c.n;i++){const q=i*st,x=D[q]-e[0],y=D[q+1]-e[1],z=D[q+2]-e[2],dd=Math.sqrt(x*x+y*y+z*z);if(dd>o.dmax||dd<.35||(o.keep&&!o.keep(D[q],D[q+2])))continue;const zc=x*fw[0]+y*fw[1]+z*fw[2];if(zc<.25)continue;const w=[D[q],D[q+1],D[q+2]],a=M.pt(c0.view,w),b=M.pt(c1.view,w);if(a[2]>-.2||b[2]>-.2)continue;
    const r=D[q+3],x0=W/2+a[0]/-a[2]*F,y0=H/2+a[1]/-a[2]*F,x1=W/2+b[0]/-b[2]*F,y1=H/2+b[1]/-b[2]*F,s0=r*F/-a[2],s1=r*F/-b[2];if(max(x0,x1)<-s1||min(x0,x1)>W+s1||max(y0,y1)<-s1||min(y0,y1)>H+s1)continue;
    // view of the bloom: elevation of the eye over the petal plane and direction of the axis on screen
    const u=V.norm([D[q+4],1,D[q+5]]),v=[-x/dd,-y/dd,-z/dd],nv=abs(V.dot(u,v)),el=Math.asin(min(1,nv))*180/PI,col=el>76?4:el>57?3:el>38?2:el>17?1:0,ax=M.dir(cam.view,u),an=Math.atan2(ax[1],ax[0])-PI/2,sl=V.dot(u,Lm),lit=V.dot(u,v)*sl>0?1:o.back,L=Math.hypot(x1-x0,y1-y0),k=o.look(D,q),g=(o.amb+o.sun*lit*abs(sl))*(o.fade?o.fade(dd):1);
    S.push([zc,x0,y0,s0,zc,x1,y1,s1,k[0]*5+(4-col),k[1]*g,k[2]*g,k[3]*g,sstep(.35,.9,dd)*(o.alpha||1),an,clamp(Math.ceil(5*L/max(4,(s0+s1)*.5)),3,o.smax||30),(o.soft||0)*(1-sstep(1.2,5.5,dd)),0]);}}
  S.sort((a,b)=>b[0]-a[0]);return S;},
 drawStreaks(S,sheet,vel,from,to,gain=1){const L=S.filter(s=>s[0]>=from&&s[0]<to);if(!L.length)return 0;const d=new Float32Array(L.length*16);L.forEach((s,i)=>{for(let k=0;k<16;k++)d[i*16+k]=s[k+1];});gl.bindBuffer(gl.ARRAY_BUFFER,this.dyn);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);blendPre();gl.disable(gl.DEPTH_TEST);this.p.stk.use({uAt:sheet.tex,uV:vel,uRes:[W,H],uGrid:[sheet.nc,sheet.nr],uGain:gain});gl.bindVertexArray(this.svao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,L.length);gl.disable(gl.BLEND);return L.length;},
 // resolve + blur the environment; returns an env-like target for composite(). one: without the second pass, for pictures that are added up and smoothed afterwards
 blur(o){const P=POST,rt=this.rt.resolve();gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);this.t1.bind();fsq(this.p.til,{uV:rt.tex[1],uPx:[2/W,2/H]});this.t2.bind();fsq(this.p.nbr,{uV:this.t1.tex[0],uPx:[1/this.t1.w,1/this.t1.h]});P.b.bind();fsq(this.p.blr,{uC:rt.tex[0],uV:rt.tex[1],uN:this.t2.tex[0],uRes:[W,H],uK:o.k,uSeed:o.seed||0,uS:o.n||40,uMaxL:o.max||.22,uTap:o.tap==null?1:o.tap});if(o.one)return{tex:[P.b.tex[0],this.zero]};this.r2.bind();fsq(this.p.bl2,{uC:P.b.tex[0],uV:rt.tex[1],uRes:[W,H],uK:o.k,uS:o.n||40,uMaxL:o.max||.22,uAcross:o.across==null?.03:o.across});return{tex:[this.r2.tex[0],this.zero]};}
};
