// ---------- the city: the dark under things. Where something stands on the ground little light reaches the paving beneath and beside it; without that things seem to float.
// Once at the start every shape is looked at from below: what lies close to the ground darkens a sharp patch, what hangs higher a wide soft one. The patches lie in one
// picture (8 x 8 cells of 64 x 64) and are laid under the things of each picture as single quads that take light away from the ground ----------
const CSHADE=(()=>{
const C=64,N=8,cells={},data=new Uint8Array(C*N*C*N);let count=0,tex=null,R_=null,n=0;const MAX=5200,d=new Float32Array(MAX*8);
// heights of the layers, how much of the light each takes, how far it spreads
const H=[.07,.24,.55,1.1,1.9,3.0],K=[.74,.60,.46,.36,.24,.17],S=[.045,.10,.20,.40,.65,.95];
function bake(name,g,cut=3.0){if(count>=N*N)return;const v=g.v,I=g.I;let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<v.length;i+=10)if(v[i+1]<cut&&v[i+9]!==2){x0=min(x0,v[i]);x1=max(x1,v[i]);z0=min(z0,v[i+2]);z1=max(z1,v[i+2]);}
 if(x1<x0)return;const m=.75;x0-=m;x1+=m;z0-=m;z1+=m;const px=(x1-x0)/C,pz=(z1-z0)/C,L=H.map(()=>new Float32Array(C*C)),st=.8*min(px,pz);
 for(let i=0;i<I.length;i+=3){const a=I[i]*10,b=I[i+1]*10,c=I[i+2]*10;if(v[a+9]===2||min(v[a+1],v[b+1],v[c+1])>cut)continue;
  const e=max(Math.hypot(v[b]-v[a],v[b+1]-v[a+1],v[b+2]-v[a+2]),Math.hypot(v[c]-v[a],v[c+1]-v[a+1],v[c+2]-v[a+2]),Math.hypot(v[c]-v[b],v[c+1]-v[b+1],v[c+2]-v[b+2])),k=min(90,max(1,Math.ceil(e/st)));
  for(let p=0;p<=k;p++)for(let q=0;q<=k-p;q++){const u=p/k,w=q/k,y=v[a+1]+(v[b+1]-v[a+1])*u+(v[c+1]-v[a+1])*w;if(y>cut)continue;let l=0;while(l<H.length-1&&y>H[l])l++;
   const ix=(v[a]+(v[b]-v[a])*u+(v[c]-v[a])*w-x0)/px|0,iz=(v[a+2]+(v[b+2]-v[a+2])*u+(v[c+2]-v[a+2])*w-z0)/pz|0;if(ix>=0&&iz>=0&&ix<C&&iz<C)L[l][iz*C+ix]=1;}}
 const blur=(A,sg,dx)=>{const s=sg/(dx===1?px:pz),r=min(C-1,Math.ceil(s*2.6)),w=[];let t=0;for(let i=-r;i<=r;i++){const q=Math.exp(-i*i/(2*s*s+1e-6));w.push(q);t+=q;}const O=new Float32Array(C*C);for(let j=0;j<C;j++)for(let i=0;i<C;i++){let q=0;for(let k=-r;k<=r;k++){const a=(dx===1?i:j)+k;if(a>=0&&a<C)q+=w[k+r]*A[dx===1?j*C+a:a*C+i];}O[j*C+i]=q/t;}return O;};
 const ao=new Float32Array(C*C).fill(1);L.forEach((A,l)=>{if(!A.some(q=>q))return;const B=blur(blur(A,S[l],1),S[l],C);for(let i=0;i<C*C;i++)ao[i]*=1-K[l]*min(1,B[i]*1.12);});
 const cx=count%N*C,cy=(count/N|0)*C;for(let j=0;j<C;j++)for(let i=0;i<C;i++){const e=min(i,j,C-1-i,C-1-j)/5,f=min(1,max(0,e));data[(cy+j)*C*N+cx+i]=Math.round(255*(1-ao[j*C+i])*f*f*(3-2*f));}
 cells[name]=[(x1-x0)/2,(z1-z0)/2,(x0+x1)/2,(z0+z1)/2,count++];}
const VS=`layout(location=0)in vec2 aQ;layout(location=1)in vec4 iA;layout(location=2)in vec4 iB;out vec2 vT;out float vK;flat out vec2 vH;uniform sampler2D uMap;uniform vec4 uBox;
void main(){vH=vec2(0.);float c=cos(iA.w),s=sin(iA.w);vec2 q=aQ*iB.xy,w=iA.xz+vec2(c*q.x+s*q.y,-s*q.x+c*q.y);vec3 p=vec3(w.x,textureLod(uMap,(w-uBox.xy)*uBox.zw,0.).x+.24,w.y);
 vT=(vec2(mod(iB.z,8.),floor(iB.z/8.+.01))+.5+aQ*.49)/8.;vK=iB.w;if(iB.z>99.){vH=iB.xy;vT=q;}gl_Position=uEye.y-p.y<.4?vec4(2.,2.,2.,1.):uVP*vec4(mix(uEye,p,.995),1.);}`;
// the lamps are warm, what still reaches the dark is the blue of the sky
const FS=`in vec2 vT;in float vK;flat in vec2 vH;uniform sampler2D uShade;void main(){float s;if(vH.x>0.){vec2 e=1.-smoothstep(-.35,.5,abs(vT)-vH+.5);s=vK*e.x*e.y;}else s=vK*textureLod(uShade,vT,clamp(log2(length(fwidth(vT))*362.),0.,3.)).r;o=vec4(1.-s*vec3(1.,.985,.94),1.);vel=vec4(1.);}`;
const res=()=>R_||(R_=(()=>{tex=tex2D(C*N,C*N,gl.R8,{mips:true});gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,C*N,C*N,gl.RED,gl.UNSIGNED_BYTE,data);gl.pixelStorei(gl.UNPACK_ALIGNMENT,4);gl.generateMipmap(gl.TEXTURE_2D);
 const va=gl.createVertexArray();gl.bindVertexArray(va);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,8,0);
 const ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,ib);gl.bufferData(gl.ARRAY_BUFFER,d.byteLength,gl.DYNAMIC_DRAW);for(let k=0;k<2;k++){gl.enableVertexAttribArray(1+k);gl.vertexAttribPointer(1+k,4,gl.FLOAT,false,32,k*16);gl.vertexAttribDivisor(1+k,1);}gl.bindVertexArray(null);
 return{va,ib,p:new Prog('cshade',CITYFS+FS,CITYVS+VS)};})());
// one patch: the thing of this name at (x, z), turned by yaw, scaled; k how strong
const put=(name,x,y,z,yaw,sx,sz,k)=>{const q=cells[name];if(!q||n>=MAX||k<.02)return;const c=Math.cos(yaw),s=Math.sin(yaw),ox=q[2]*sx,oz=q[3]*sz,o=n++*8;d[o]=x+c*ox+s*oz;d[o+1]=y;d[o+2]=z-s*ox+c*oz;d[o+3]=yaw;d[o+4]=q[0]*sx;d[o+5]=q[1]*sz;d[o+6]=q[4];d[o+7]=k;};
return{bake,cells,put,clear(){n=0;},count:()=>n,
 // a plain rectangle with soft edges for long things (hedges, beds): half sizes w and l
 rect(x,y,z,yaw,w,l,k){if(n>=MAX||k<.02)return;d.set([x,y,z,yaw,w+.5,l+.5,100,k],n++*8);},
 // everything in the lists of things that has a patch
 gather(T,eye){for(const name in cells){const t=T[name];if(!t)continue;for(let i=0;i<t.n;i++){const o=i*12,D=t.d,w=Math.hypot(D[o]-eye[0],D[o+1]-eye[1],D[o+2]-eye[2]);if(w<330)put(name,D[o],D[o+1],D[o+2],D[o+3],D[o+4],D[o+6],1-sstep(210,330,w));}}},
 draw(X){if(!n)return;const r=res();gl.enable(gl.BLEND);gl.blendFunc(gl.ZERO,gl.SRC_COLOR);gl.colorMask(true,true,true,false);r.p.use({...X.u,uShade:tex});gl.bindVertexArray(r.va);gl.bindBuffer(gl.ARRAY_BUFFER,r.ib);gl.bufferSubData(gl.ARRAY_BUFFER,0,d,0,n*8);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,n);gl.colorMask(true,true,true,true);gl.disable(gl.BLEND);gl.bindVertexArray(null);}};})();
