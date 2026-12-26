// ---------- leg T1: thin cloud that hangs on the wooded slopes behind the road ----------
// Banks of it cling to the forest, drift along it with the wind, tear at the rims and dissolve while others gather. A pure function of the picture number.
// A bank is a handful of flat cards that face the eye. A small map of the slope tells them how high they are above the ground at every point, and they thin out towards it: so the ground never cuts them off along a line, and single trees stand out of them.
// Axes: those of the land behind the road (ALP.land: x up the slope, z along it), metres.
const SLOPEMIST=(()=>{const o={N:11,M:7,GO:[1.4,7.5]};   // N: banks, M: cards of a bank | GO: drift up and along the slope, metres a second
  let P=null,B=null,HM=null;const X0=180,Z0=-600,NX=72,NZ=184,ST=10;   // the map of the slope: corner, points, distance between them
 const map=()=>HM||=(()=>{const g=gl,d=new Float32Array(NX*NZ),t=g.createTexture();for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++)d[j*NX+i]=ALP.land(X0+i*ST,Z0+j*ST);g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,false);g.bindTexture(g.TEXTURE_2D,t);g.texStorage2D(g.TEXTURE_2D,1,g.R16F,NX,NZ);g.texSubImage2D(g.TEXTURE_2D,0,0,0,NX,NZ,g.RED,g.FLOAT,d);for(const[p,v]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,p,v);return t;})();
 o.list=(f,eye)=>{const m=ALP.plan().m,t=f/30,L=[];
  for(let k=0;k<o.N;k++){const p=mix(19,28,hash1(k*3.1+.7)),v=t/p+hash1(k*7.7+1.3),i=floor(v),u=v-i,h=j=>hash1(k*13.7+i*5.31+j*1.93),am=sstep(0,.32,u)*sstep(1,.62,u);if(am<.01)continue;
   const s=(u-.5)*p,zc=-160+900*(k+.5+(h(1)-.5)*.9)/o.N+o.GO[1]*s,xc=mix(335,450,h(2))+o.GO[0]*s,w=mix(46,105,h(3));
   for(let j=0;j<o.M;j++){const q=(j+.5+(h(30+j)-.5)*.7)/o.M*2-1,x=xc+(h(10+j)-.5)*46,z=zc+q*w,R=mix(23,45,h(20+j))*sqrt(1-.55*q*q)*(.80+.35*u),c=M.pt(m,[x,ALP.land(x,z)+R*.42+mix(4,15,h(40+j)),z]);
    L.push([...c,R,am*mix(.56,.92,h(50+j)),h(60+j),s,mix(1.5,2.1,h(70+j)),Math.hypot(c[0]-eye[0],c[1]-eye[1],c[2]-eye[2])]);}}
  return L.sort((a,b)=>b[8]-a[8]);};
 const VS=`#version 300 es
precision highp float;layout(location=0)in vec2 aQ;layout(location=1)in vec4 iP;layout(location=2)in vec4 iQ;uniform mat4 uVP;uniform vec3 uEye;out vec2 vQ;out vec3 vP;flat out vec4 vI;flat out vec3 vR,vU;
void main(){vec3 f=normalize(uEye-iP.xyz),r=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,r);vP=iP.xyz+(r*aQ.x*iQ.w+u*aQ.y)*iP.w;vQ=aQ;vI=iQ;vR=r;vU=u;gl_Position=uVP*vec4(vP,1.);}`,
 FS=G_NOISE+G_D+`uniform vec3 uEye,uSun;uniform sampler2D uHM;uniform mat4 uTL;in vec2 vQ;in vec3 vP;flat in vec4 vI;flat in vec3 vR,vU;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
// density of the wisps: they climb slowly and pull each other along
float wis(vec2 q){vec2 s=vI.y*vec2(37.,91.);float w=fbm2(q*.9+s+vec2(vI.z*.010,-vI.z*.022),3);return fbm2(q*2.1+s.yx+(w-.5)*vec2(2.4,1.7)+vec2(-vI.z*.014,-vI.z*.050),5);}
void main(){vec2 q=vQ*vec2(vI.w,1.);float r=length(vQ*vec2(1.,vQ.y>0.?.92:1.18));float n=wis(q),d=smoothstep(1.02,.10,r+(n-.5)*1.9);
 vec3 l3=(uTL*vec4(vP,1.)).xyz;float h=l3.y-textureLod(uHM,((l3.xz-vec2(${X0}.,${Z0}.))/${ST}.+.5)/vec2(${NX}.,${NZ}.),0.).r,a=d*vI.x*smoothstep(2.,28.,h+(n-.5)*16.)*smoothstep(3.,11.,length(vP-uEye))*smoothstep(1.,.66,max(abs(vQ.x),abs(vQ.y)));if(a<.004)discard;
 vec2 l=normalize(vec2(dot(uSun,vR),dot(uSun,vU))+1e-3);float e=clamp((n-wis(q+l*.30))*2.6+.52+.30*vQ.y+.10*(1.-d),0.,1.);
 vec3 c=mix(mix(D(138.,164.,204.),D(196.,211.,234.),smoothstep(.0,.45,e)),D(243.,246.,249.),smoothstep(.40,.95,e));oC=vec4(c*a,a);oV=vec4(0.);}`;
 // blending is on and set to premultiplied colours
 o.draw=(f,cam,U)=>{const L=o.list(f,cam.pos);if(!L.length)return;P||=new Prog('slopemist',FS,VS);const n=L.length,d=new Float32Array(n*8);L.forEach((l,i)=>{for(let k=0;k<8;k++)d[i*8+k]=l[k];});
  if(!B){const g=gl,vao=g.createVertexArray();g.bindVertexArray(vao);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);for(const k of[1,2]){g.enableVertexAttribArray(k);g.vertexAttribPointer(k,4,g.FLOAT,false,32,(k-1)*16);g.vertexAttribDivisor(k,1);}g.bindVertexArray(null);B={vao,b};}
  P.use({uVP:cam.vp,uEye:cam.pos,uSun:U.uSun,uHM:map(),uTL:ALP.plan().inv});gl.bindBuffer(gl.ARRAY_BUFFER,B.b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.DYNAMIC_DRAW);gl.bindVertexArray(B.vao);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);gl.bindVertexArray(null);};
 return o;})();
