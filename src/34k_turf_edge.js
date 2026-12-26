// ---------- grass on the rock body near her way (one flight only): rough tufts on the turf, and at every brink a fringe that hangs over the edge ----------
// The places come from the mesh itself (34h_rock_body.js): grass stands where turf bears it, the fringe where turf meets a steep face. Colour, shadow and sky are those of the turf under it, so nothing stands out as a thing of its own.
// Every tuft grows from nothing as she comes nearer and no blade is ever thinner than a pixel and a half. No flowers on the cliff.
const VS_CTF=`#version 300 es
precision highp float;precision highp sampler2D;
layout(location=0)in vec4 aP;layout(location=1)in vec4 iP;layout(location=2)in vec4 iN;layout(location=3)in vec4 iR;uniform mat4 uVP,uPVP;uniform vec3 uEye;uniform float uT,uPx,uFar;uniform sampler2D uSkV,uTfC;uniform vec2 uSz;out vec3 vP,vB0;out vec4 vC,vB,vS;out vec3 vQ;flat out vec3 vN;
void main(){vec3 b=iP.xyz;float d=length(b-uEye),k=pow(clamp(uFar/max(d,1.),0.,1.),1.6)*smoothstep(uFar*2.6,uFar*1.7,d),s=clamp((k*1.12-iN.w)/.12,0.,1.)*smoothstep(3.,8.,d);/* none right before the eye */if(s<=0.){gl_Position=vec4(2.,2.,2.,1.);return;}
 // aP: turn of the blade, way from the middle of the tuft, side, way up the blade; iR: turn, hang, tone, corner of the mesh
 float a=aP.x+iR.x,t=aP.w,h=iR.y,sz=iP.w*s,r=fract(aP.x*7.31+iR.x);vec3 up=normalize(mix(iN.xyz,vec3(0.,1.,0.),.55)),o=normalize(vec3(iN.x,.001,iN.z)+1e-4),e=vec3(cos(a),0.,sin(a));
 float ln=.9+1.5*(texture(uTfC,b.xz*.021).z-.5);e=normalize(mix(e*.60+vec3(.80,0.,.42)*ln,o*1.3+e*.50,h));/* the wind has combed it */float L=(.50+.75*r)*mix(1.,1.45,h),bend=mix(.75,.80,h)*(.6+.6*r);
 vec3 p=b+e*aP.y*sz*.6+(up*(t*mix(.80,.75,h)-mix(.30,1.25,h)*t*t)+e*bend*t*(.35+.65*t))*L*sz;p.y-=.05*sz;p-=o*h*.38*sz;/* rooted a little inside the edge */
 float w=sin(uT*1.9+b.x*.23+b.z*.17)*.6+sin(uT*3.1+b.x*.6-b.z*.4+iR.x)*.4;p+=vec3(.8,.05,.35)*w*t*t*sz*.10;
 vec3 q=normalize(cross(p-uEye,mix(up,e,.35*h)+1e-3)),wd=q*aP.z*max(.029*sz,d*uPx*.75)*(1.-.75*t*t);p+=wd;
 vP=p;vB0=b;vQ=vec3(t,r,iR.z);vN=iN.xyz;int i=int(iR.w),W=int(uSz.x);vS=texelFetch(uSkV,ivec2(i%W,i/W),0);vC=uVP*vec4(p,1.);vB=uPVP*vec4(p,1.);gl_Position=vC;}`;
const CTURF=(()=>{const C={};
 C.make=b=>{const m=CLIFFB.mesh(),{V,N,A,I}=m,path=[];for(let f=409;f<=640;f+=2){const c=flyCam(FLY_D,placeAt(f));path.push(c.p);}
  const R=rng(4711),lim=62,cells=new Map(),near=(x,y,z)=>{let d=1e9;for(const p of path)d=min(d,(p[0]-x)**2+(p[1]-y)**2+(p[2]-z)**2);return sqrt(d);};
  // which corners lie at a steep face, and to which side it looks
  const nv=m.nv,st=new Float32Array(nv*2),tr=[];for(const c of m.ch){if(near(...c.m)>lim+c.r)continue;for(let t=c.o;t<c.o+c.n*6;t+=3){const a=I[t],q=I[t+1],e=I[t+2];if(a===q||a>=FARC.first)continue;const ax=V[q*3]-V[a*3],ay=V[q*3+1]-V[a*3+1],az=V[q*3+2]-V[a*3+2],bx=V[e*3]-V[a*3],by=V[e*3+1]-V[a*3+1],bz=V[e*3+2]-V[a*3+2],nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx,l=Math.hypot(nx,ny,nz);if(l<1e-6)continue;if(ny/l<.34)for(const v of[a,q,e]){st[v*2]+=nx;st[v*2+1]+=nz;}else if(ny/l>.42)tr.push(a,q,e,l/2,ny/l);}}
  const add=(a,q,e,hang,size)=>{let u=R(),w=R();if(u+w>1){u=1-u;w=1-w;}const p=[0,1,2].map(g=>V[a*3+g]+(V[q*3+g]-V[a*3+g])*u+(V[e*3+g]-V[a*3+g])*w),k=floor(p[0]/14)+','+floor(p[2]/14)+','+floor(p[1]/30);let c=cells.get(k);if(!c)cells.set(k,c=[]);let n;if(hang){const x=st[a*2]+st[q*2]+st[e*2],z=st[a*2+1]+st[q*2+1]+st[e*2+1],l=Math.hypot(x,z)||1;n=[x/l*.8,.6,z/l*.8];}else n=[N[a*3],N[a*3+1],N[a*3+2]];c.push([...p,size,...n,R(),R()*6.283,hang,R(),a]);};
  for(let i=0;i<tr.length;i+=5){const a=tr[i],q=tr[i+1],e=tr[i+2],ar=tr[i+3],T=(A[a*2]+A[q*2]+A[e*2])/3;if(T<.34)continue;const x=V[a*3],y=V[a*3+1],z=V[a*3+2];if(y<16||near(x,y,z)>lim)continue;const rim=[a,q,e].some(v=>st[v*2]||st[v*2+1]),big=noise3(x*.09,2.2,z*.09),dn=rim?(3.+9.*sstep(.36,.62,noise3(x*.55,7.1,z*.55)))*sstep(.30,.62,T+.25):(.30+1.1*sstep(.45,.70,big))*sstep(.40,.75,T);let k=ar*dn;k=floor(k)+(R()<k-floor(k)?1:0);for(let j=0;j<k;j++)add(a,q,e,rim?.25+.75*R():0,rim?.26+.62*R()**2:.30+.35*R()+.40*sstep(.5,.75,big));}
  // the tuft: thirteen blades of three pieces
  const g=[];for(let i=0;i<13;i++){const a=i*2.39996,r=1.7*sqrt((i+.5)/13),P=(s,t)=>g.push(a,r,s,t);for(const[t0,t1]of[[0,.38],[.38,.72]]){P(-1,t0);P(1,t0);P(1,t1);P(-1,t0);P(1,t1);P(-1,t1);}P(-1,.72);P(1,.72);P(0,1);}
  C.n=0;C.list=[...cells.values()].map(l=>{l.sort((a,b)=>a[7]-b[7]);const d=new Float32Array(l.length*12),lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];l.forEach((q,i)=>{q[7]=(i+.5)/l.length;d.set(q,i*12);for(let g=0;g<3;g++){lo[g]=min(lo[g],q[g]);hi[g]=max(hi[g],q[g]);}});C.n+=l.length;return{n:l.length,mesh:new Mesh(g,[4],null,d,[4,4,4]),m:lo.map((v,g)=>(v+hi[g])/2),r:Math.hypot(...lo.map((v,g)=>hi[g]-v))/2+1.5};});
  const head=FS_RKB.slice(0,FS_RKB.indexOf('// surf of the far coast')).replace('in vec3 vP,vN,vA;','in vec3 vP,vB0,vQ;flat in vec3 vN;');
  C.p=new Prog('ctf',head+`void main(){vec3 p=vP;float ds=length(uEye-p),t=vQ.x;vec2 xz=vB0.xz;vec4 tm=texture(uTfC,xz*.041+.3);float n1=texture(uRkC,xz*.0113+.2).a,n2=texture(uRkC,xz*.047+.6).a;
 vec3 gr=mix(vec3(60.,74.,30.),vec3(128.,140.,60.),clamp(.42+.5*(vQ.z-.5)+1.1*(tm.z-.5)+.5*(n2-.5)+.25*(vQ.y-.5),0.,1.));gr=mix(gr,vec3(176.,160.,104.),clamp(.75*smoothstep(.70,.95,vQ.y)+.7*smoothstep(.50,.68,n1+.45*(tm.w-.5)),0.,1.)*.7*(.4+.6*t));gr*=mix(.66,1.10,t);
 vec3 n=normalize(vN+vec3(0.,.8,0.));float sh=sunAt(vB0,normalize(vN))*lvSun(xz),nl=.25+.75*max(0.,dot(n,uSunD));vec3 E=vec3(1.05,.985,.86)*nl*sh+vS.rgb*mix(.75,1.1,t);vec3 c=D(gr.r,gr.g,gr.b)*E+sh*vec3(.030,.045,.006)*pow(max(0.,dot(normalize(p-uEye),uSunD)),3.)*t;
 c=mix(c,mix(uFogL,uFogC,smoothstep(-.60,-.12,(p.y-uEye.y)/ds)),1.-exp(-pow(max(0.,ds-40.)*uFogD,1.6)));vec2 v=vB.w<.02?vec2(0.):clamp((vC.xy/vC.w-vB.xy/vB.w)*.5,-1.,1.);oC=vec4(c,1.);oV=vec4(v,ds,1.);}`,VS_CTF);C.for_=b;};
 // u: what the body itself is drawn with; pl: the sides of the picture
 C.draw=(u,eye,pl,b)=>{if(eye[1]<14||eye[2]<-190)return;if(C.for_!==b)C.make(b);C.p.use({...u,uFar:46});C.shown=0;for(const c of C.list){const d=max(0,Math.hypot(c.m[0]-eye[0],c.m[1]-eye[1],c.m[2]-eye[2])-c.r);if(d>46*2.6||pl.some(q=>q[0]*c.m[0]+q[1]*c.m[1]+q[2]*c.m[2]+q[3]<-c.r))continue;const k=min(1,(46/max(d,1))**1.6)*1.12,n=min(c.n,Math.ceil(c.n*k)+1);C.shown+=n;c.mesh.draw(gl.TRIANGLES,n);}gl.bindVertexArray(null);};
 return C;})();
