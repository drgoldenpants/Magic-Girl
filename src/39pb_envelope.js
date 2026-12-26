// ---------- the sealed letter (39p_letter.js): cream-white envelope, a seal of red wax with a bow pressed into it, a thin line of gold round its edge ----------
// Its own space: x along the long side, y up to the edge the flap hangs from, z out of the side with the seal; metres, 0 in the middle. Everything is worked out anew for each picture, now and half a picture before (motion blur).
//  ENVELOPE.draw(cam, pcam, L, now, before)   now, before: {m place in the world, p picture, top, side: how firmly a hand holds the upper edge and the right one, open: flap 0..1, crack: seal broken 0..1, glow}
const ENVELOPE=(()=>{
 const W=.168,H=.114,FL=.072,R=.0142,SY=H/2-FL+.007,E={W,H,FL,SY};let prog=null,B=null;
 // paper bends: held at the upper edge the lower part follows the wind, held at the right edge the left one
 const bend=(x,y,s)=>{const a=(H/2-y)/H,b=clamp((W/2-x)/W,0,1.2),w=k=>sin(s.p*1.02-k*2.6)+.35*sin(s.p*1.73-k*4+1),fa=a*a*(.013+.0065*w(a)),fb=b*b*(.012+.0060*w(b+.3))+.004*b*y/H,A=s.top,S=s.side;return-(A*(1-S)*fa+S*(1-A)*fb+A*S*.004*sin(PI*clamp(b))*(1+.4*w(b)));};
 // the flap: d along it from its edge, x across
 const flap=(x,d,s,z0)=>{const t=s.open*2.45,n=6;let y=H/2,z=.0014,q=0;for(let i=0;i<n;i++){const e=d/n,a=t*(.55+.75*(i+.5)/n)+s.open*.10*sin(s.p*1.3-i*.5)*(i/n);y-=e*cos(a);z+=e*sin(a);q=a;}return[x,y+z0*sin(q),z+z0*cos(q)];};
 const half=d=>{const k=clamp(d/FL);return W/2*(1-k)*.985+.010*sqrt(max(0,1-k*k))*sstep(0,.3,k);};
 const notch=x=>H/2-.050*(1-abs(2*x/W))**1.05;
 const make=s=>{const v=[],ix=[],pt=(q)=>{q=q.slice();q[2]+=bend(q[0],q[1],s);return q;},bulge=(x,y)=>s.open*.010*sstep(-H/2,H/2,y)*cos(PI*clamp(x/W,-.5,.5));
  // sheet: f(u, v) -> place; m: 0 outside, 1 inside, 2 flap, 3 wax; q(u, v): two numbers for the drawing
  const sheet=(nu,nv,f,m,q)=>{const o=v.length/9,P=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)P.push(pt(f(i/nu,j/nv)));const at=(i,j)=>P[clamp(j,0,nv)*(nu+1)+clamp(i,0,nu)];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){let a=V.sub(at(i+1,j),at(i-1,j)),b=V.sub(at(i,j+1),at(i,j-1));if(V.len(a)<1e-6)a=[1,0,0];const n=V.norm(V.cross(a,b)),p=at(i,j);v.push(...p,...n,m,...q(i/nu,j/nv));}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=o+j*(nu+1)+i,b=a+1,c=a+nu+1,d=c+1;ix.push(a,b,d,a,d,c);}};
  const X=u=>(u-.5)*W;
  sheet(14,10,(u,w)=>[X(u),(w-.5)*H,-.0014],0,(u,w)=>[X(u),(w-.5)*H]);
  sheet(14,10,(u,w)=>[X(u),(w-.5)*H,-.0006],1,(u,w)=>[X(u),(w-.5)*H]);
  sheet(14,8,(u,w)=>{const x=X(u),y=mix(-H/2,notch(x),w);return[x,y,.0006+bulge(x,y)];},4,(u,w)=>[X(u),mix(-H/2,notch(X(u)),w)]);
  sheet(12,10,(u,w)=>flap((u-.5)*2*half(w*FL),w*FL,s,.0006),2,(u,w)=>[(u-.5)*2*half(w*FL),w*FL]);
  // the wax in two halves: the upper one stays on the flap, the lower one on the pocket
  for(const g of[1,-1])sheet(12,5,(u,w)=>{const a=PI*u,r=w*R*(1+.05*sin(a*5+g)+.03*sin(a*9)),x=cos(a)*r,y=sin(a)*r*g-(1-w)*0+s.crack*g*.0009+.0009*sin(x*900)*s.crack,z=.0009+.0030*sqrt(max(0,1-w**5));if(g>0||s.crack<=0)return flap(x,H/2-SY-y,s,z);const q=SY+y;return[x,q,.0010+bulge(x,q)+z];},3,(u,w)=>[cos(PI*u)*w,sin(PI*u)*w*g]);
  // the breath of gold round its edge, a sheet a little larger behind it
  const n0=ix.length;sheet(16,12,(u,w)=>[(u-.5)*(W+.07),(w-.5)*(H+.07),-.0030],5,(u,w)=>[(u-.5)*(W+.07),(w-.5)*(H+.07)]);
  return{v,ix,n0};};
 E.make=make;
 E.draw=(cam,pcam,L,a,b)=>{const g=gl,A=make(a),O=make(b),n=A.v.length/9,D=new Float32Array(12*n);for(let i=0;i<n;i++){for(let k=0;k<9;k++)D[12*i+k]=A.v[9*i+k];for(let k=0;k<3;k++)D[12*i+9+k]=O.v[9*i+k];}
  prog||=new Prog('envelope',FS_ENVEL,VS_ENVEL);if(!B){B={v:g.createVertexArray(),b:g.createBuffer(),i:g.createBuffer(),n:A.n0,h:A.ix.length-A.n0};g.bindVertexArray(B.v);g.bindBuffer(g.ARRAY_BUFFER,B.b);for(const[l,c,o]of[[0,3,0],[1,3,3],[2,1,6],[3,2,7],[4,3,9]]){g.enableVertexAttribArray(l);g.vertexAttribPointer(l,c,g.FLOAT,false,48,o*4);}g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,B.i);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(A.ix),g.STATIC_DRAW);}
  g.bindVertexArray(B.v);g.bindBuffer(g.ARRAY_BUFFER,B.b);g.bufferData(g.ARRAY_BUFFER,D,g.DYNAMIC_DRAW);g.disable(g.CULL_FACE);
  prog.use({uVPo:cam.vp,uPVPo:pcam.vp,uM:a.m,uPM:b.m,uEyeO:cam.pos,uPt:[0,0,0,0,0,0,0,0,0,0,0,0],uPtC:[0,0,0,0,0,0,0,0,0],...L,uGlow:a.glow,uOpen:a.open});g.bindVertexArray(B.v);g.drawElements(g.TRIANGLES,B.n,g.UNSIGNED_SHORT,0);
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.depthMask(false);g.drawBuffers([g.COLOR_ATTACHMENT0,g.NONE]);g.drawElements(g.TRIANGLES,B.h,g.UNSIGNED_SHORT,2*B.n);g.drawBuffers([g.COLOR_ATTACHMENT0,g.COLOR_ATTACHMENT1]);g.depthMask(true);g.disable(g.BLEND);g.bindVertexArray(null);};
 return E;})();
const FS_ENVEL=`in vec3 vP,vN;in vec4 vS,vV;in vec2 vQ;flat in int vM;uniform vec3 uEyeO,uSky,uHor,uGnd,uSun,uSunC,uL2,uL2C,uL3,uL3C;uniform vec4 uPt[3];uniform vec3 uPtC[3];uniform float uGlow,uOpen;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
float h1(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float sd(vec2 p,vec2 a,vec2 b){vec2 e=b-a,q=p-a;return length(q-e*clamp(dot(q,e)/dot(e,e),0.,1.));}
// the bow: two loops, two ends, a knot; > 0 inside the raised line
float bow(vec2 p){p.x=abs(p.x);vec2 q=p-vec2(.36,.13);q=mat2(.93,-.36,.36,.93)*q;float l=abs(length(q/vec2(.31,.19))-1.)*.21,e=sd(p,vec2(.05,-.04),vec2(.30,-.52));return max(.075-min(l,e),.12-length(p));}
void main(){if(vM==5){vec2 a=abs(vQ)-vec2(${(ENVELOPE.W/2).toFixed(4)},${(ENVELOPE.H/2).toFixed(4)});float d=length(max(a,0.))+min(max(a.x,a.y),0.),k=d<0.?0.:exp(-d/.0075)*smoothstep(.034,.012,d);oC=vec4(vec3(1.,.55,.13)*uGlow*.62*k,0.);oV=vec4(0.);return;}vec3 v=normalize(uEyeO-vP),N=normalize(vN);if(dot(N,v)<0.)N=-N;vec2 q=vQ;float fw=max(length(fwidth(q)),1e-5),edge=1.,ro=.8,sp=.03,tr=.22;vec3 al=vec3(.60,.505,.345),em=vec3(0.);const vec2 S=vec2(${(ENVELOPE.W/2).toFixed(4)},${(ENVELOPE.H/2).toFixed(4)});
 if(vM==3){float w=max(length(fwidth(q)),.02),b=bow(q);vec2 e=vec2(.03,0.);float k=smoothstep(-.05-w,.02+w,b);vec2 g=vec2(bow(q+e.xy)-bow(q-e.xy),bow(q+e.yx)-bow(q-e.yx))/.06*smoothstep(-.09,-.01,b)*smoothstep(.07,.0,b);vec3 T=normalize(cross(vec3(0,1,0),N)+1e-4),U=cross(N,T);N=normalize(N-(T*g.x+U*g.y)*.35);al=mix(vec3(.50,.012,.014),vec3(.86,.30,.25),k*.85);ro=.32;sp=.05;tr=0.;}
 else{vec2 a=abs(q);float d=vM==2?min(q.y+.02,(S.x*(1.-q.y/${ENVELOPE.FL.toFixed(4)})+.004-a.x)*.65):min(S.x-a.x,S.y-a.y);
  // fibres; the seams of the pocket run from the lower corners to the middle; the flap throws a soft shadow
  al*=.94+.10*n(q*vec2(420.,900.))+.05*n(q*90.);if(vM==4){float l=abs((q.y+S.y)-(S.x-a.x)*.60);al*=1.-.20*smoothstep(.0012+fw,.0002,l);if(uOpen<.5){float t=q.y-(S.y-${ENVELOPE.FL.toFixed(4)}*(1.-a.x/S.x));al*=1.-.22*smoothstep(-.006,.001,t);}}
  if(vM==2&&uOpen<.6)al*=1.-.16*smoothstep(.0022,.0,d);
  if(vM==1){al=vec3(.86,.60,.22);em=vec3(1.,.55,.13)*uGlow*1.5*smoothstep(-S.y,S.y,q.y)*uOpen;}
  // gold leaf along the edge, it shines a little of its own
  float g=smoothstep(.0026+fw*.5,.0016,d)*(vM==1?0.:vM==4?step(q.y,S.y-.052*(1.-a.x/S.x)):1.);al=mix(al,vec3(.95,.62,.20),g);em+=vec3(1.,.56,.13)*uGlow*(g*1.7+.22*smoothstep(.018,.0,d));}
 vec3 c=al*mix(mix(uHor,uSky,clamp(N.y,0.,1.)),uGnd,clamp(-N.y,0.,1.)),Ls[3]=vec3[3](uSun,uL2,uL3),Lc[3]=vec3[3](uSunC,uL2C,uL3C);
 for(int i=0;i<3;i++){vec3 L=normalize(Ls[i]);float nl=dot(N,L);c+=Lc[i]*.318*al*(max(nl*.92+.08,0.)+tr*max(-nl,0.));vec3 h=normalize(L+v);float nh=max(dot(N,h),0.);c+=Lc[i]*sp*pow(nh,mix(90.,10.,ro))*max(nl,0.)*mix(1.6,.25,ro);}
 for(int i=0;i<3;i++)if(uPt[i].w>0.){vec3 d=uPt[i].xyz-vP;float k=dot(d,d);c+=uPtC[i]/(k+uPt[i].w)*al*.318*(clamp(dot(N,d/sqrt(k))*.8+.2,0.,1.));}
 oC=vec4(min(c+em,vec3(6.)),1.);oV=vec4((vS.xy/vS.w-vV.xy/vV.w)*.5,length(uEyeO-vP),0.);}`;
const VS_ENVEL=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in float aM;layout(location=3)in vec2 aQ;layout(location=4)in vec3 aO;uniform mat4 uM,uPM,uVPo,uPVPo;out vec3 vP,vN;out vec4 vS,vV;out vec2 vQ;flat out int vM;
void main(){vec4 w=uM*vec4(aP,1.);vP=w.xyz;vN=mat3(uM)*aN;vM=int(aM+.5);vQ=aQ;vS=uVPo*w;vV=uPVPo*(uPM*vec4(aO,1.));gl_Position=vS;}`;
