// ---------- the dive of the one flight only: what stands on the tops ----------
// Tufts, heath, cushions of moss and stones as real things on the turf of the spur, the saddle and the meadow (34_cliff.js asks for them only while LAY.now is set). No flowers on the cliff (owner).
// Each has its place and size once for all; far off fewer of them are shown, each growing from nothing as she comes nearer, so nothing pops up. Only the wind goes with the clock.
const VS_TUFT=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aQ;layout(location=2)in vec4 iP;layout(location=3)in vec4 iN;layout(location=4)in vec4 iR;
uniform mat4 uVP;uniform vec3 uEye;uniform float uT,uFar;uniform int uKind;out vec3 vP,vN,vL,vQ;out vec4 vR;
void main(){vec3 base=iP.xyz;float d=length(base-uEye),k=min(1.,pow(uFar/max(d,1.),1.7))*smoothstep(uFar*4.2,uFar*3.,d),s=clamp((k*1.12-iP.w)/.12,0.,1.);
 vec3 up=normalize(mix(iN.xyz,vec3(0.,1.,0.),uKind==3?.75:.45)),ax=normalize(cross(up,vec3(sin(iR.x*6.283),0.,cos(iR.x*6.283)))),bz=cross(ax,up);
 vec3 l=aP;float wide=uKind<2||uKind==3?max(1.,d/85.):1.;if(uKind<2)l.xz+=(l.xz-aQ.yz)*(wide-1.);
 float size=iN.w*s*(1.+.45*(1.-k));vec3 p=base+(ax*l.x+up*l.y+bz*l.z)*size;
 if(uKind!=4&&uKind!=2){float h=clamp(l.y,0.,1.4),w=sin(uT*2.1+base.x*.21+base.z*.13)*.6+sin(uT*3.7+base.x*.5-base.z*.4+iR.x*6.)*.4;p+=vec3(.9,0.,.4)*w*h*h*size*.20;}
 vP=p;vN=iN.xyz;vL=ax*l.x+bz*l.z+up*(l.y-.3);vQ=vec3(aQ.x,l.y,aP.x*7.+aP.z*13.);vR=iR;gl_Position=uVP*vec4(p,1.);if(s<=0.)gl_Position=vec4(2.,2.,2.,1.);}`;
const FS_TUFT=G_NOISE+G_D+G_CAM+`uniform vec3 uSun0,uFogC,uFogL;uniform float uFogD;uniform int uKind;in vec3 vP,vN,vL,vQ;in vec4 vR;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 p=vP;float ds=length(p-uEye),h=clamp(vQ.y,0.,1.);vec3 gn=normalize(mix(normalize(vN),vec3(0.,1.,0.),.55));float sun=max(dot(gn,uSun0),0.),side=clamp(dot(normalize(vL),uSun0),-1.,1.);vec3 c;
 if(uKind==0){ // grass: dark at the root, the tips light, straw among the green
  c=mix(vec3(70.,108.,32.),vec3(126.,150.,50.),vR.y);c=mix(c,vec3(158.,152.,86.),smoothstep(.62,.9,vR.z));c*=(.50+.85*h)*(1.+.28*side)*(.85+.3*fract(vQ.z));c*=.48+.62*sun;}
 else if(uKind==1){ // heath out of bloom
  c=mix(vec3(48.,56.,30.),vec3(92.,70.,44.),vR.y);c=mix(c,mix(vec3(98.,88.,48.),vec3(122.,104.,62.),vR.z),smoothstep(.55,.85,h)*step(.35,fract(vQ.z*3.1)));c*=(.55+.75*h)*(1.+.30*side)*(.48+.62*sun);}
 else if(uKind==2){ // a round cushion of moss
  vec3 n=normalize(vL);float g=n3(p*11.);c=mix(vec3(58.,92.,34.),vec3(108.,128.,50.),g);c*=(.45+.75*max(dot(n,uSun0),0.)+.2*h)*(.8+.4*g);}
 else{ // stones: flat faces, lichen on top
  vec3 n=normalize(cross(dFdx(p),dFdy(p)));if(dot(n,uEye-p)<0.)n=-n;float g=fbm2(p.xz*2.7+p.y*1.9,3);c=mix(vec3(82.,79.,72.),vec3(122.,114.,98.),vR.y)*(.75+.5*g);c=mix(c,vec3(150.,146.,70.),smoothstep(.58,.72,fbm2(p.xz*1.1+9.,3))*step(.3,n.y));c*=(.45+.8*max(dot(n,uSun0),0.)+.18*n.y)*(.65+.35*smoothstep(0.,.4,h));}
 vec3 col=D(min(c.r,250.),min(c.g,250.),min(c.b,250.));col=mix(col,mix(uFogL,uFogC,smoothstep(-.60,-.12,(p.y-uEye.y)/ds)),1.-exp(-pow(max(0.,ds-40.)*uFogD,1.6)));oC=vec4(col,1.);oV=vec4(velOf(p,vec3(0.)),ds,1.);}`;
// the shapes, one of each: place (aP) and part, foot of the blade (aQ)
function tuftShapes(){const h=(i,k)=>hash1(i*17.3+k*5.1+.5),out=[];const tri=(V_,a,b,c,q)=>{for(const p of[a,b,c])V_.push(p[0],p[1],p[2],q[0],q[1],q[2]);};
 const blades=(nb,spread,wd,lean,seed)=>{const v=[];for(let i=0;i<nb;i++){const a=i*2.4+h(i,seed),r=spread*sqrt((i+.5)/nb),fx=cos(a)*r,fz=sin(a)*r,H=.55+.6*h(i,seed+1),L=lean*(.4+h(i,seed+2))*(.4+r/spread),dx=cos(a)*L,dz=sin(a)*L,sx=-sin(a)*wd,sz=cos(a)*wd,q=[0,fx,fz];
   const A=[fx-sx,-.05,fz-sz],B=[fx+sx,-.05,fz+sz],C=[fx+dx*.4+sx*.6,H*.65,fz+dz*.4+sz*.6],D_=[fx+dx*.4-sx*.6,H*.65,fz+dz*.4-sz*.6],T=[fx+dx,H,fz+dz];tri(v,A,B,C,q);tri(v,A,C,D_,q);tri(v,D_,C,T,q);}return v;};
 out.push(blades(26,.55,.050,.45,1),blades(22,.60,.065,.22,9));
 const dome=[],NA=9,NR=4,pt=(i,j)=>{const a=i/NA*6.2832,e=j/NR*1.45,w=1+.22*(h(i%NA+j*13,3)-.5)*2;return[cos(a)*cos(e)*w,sin(e)*.62*w-.06,sin(a)*cos(e)*w];};
 for(let j=0;j<NR;j++)for(let i=0;i<NA;i++){tri(dome,pt(i,j),pt(i+1,j),pt(i+1,j+1),[0,0,0]);tri(dome,pt(i,j),pt(i+1,j+1),pt(i,j+1),[0,0,0]);}for(let i=0;i<NA;i++)tri(dome,pt(i,NR),pt(i+1,NR),[0,.62,0],[0,0,0]);out.push(dome);
 out.push(null);
 const st=[],t=1.618,P0=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]].map((p,i)=>{const w=(.62+.8*h(i,31))/1.9;return[p[0]*w*1.25,p[1]*w*.7+.18,p[2]*w];});
 for(const f of[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]])tri(st,P0[f[0]],P0[f[1]],P0[f[2]],[0,0,0]);out.push(st);
 return out;}
// lands: [{v,ix,st}]; rim: the meadow's brink (cliffRim)
function cliffTufts(lands,rim){const shapes=tuftShapes(),CELL=24,cells=new Map();let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647;};
 const inland=(x,z)=>{const k=clamp((-z+200)/20,0,38.999),i=floor(k);return mix(rim[i],rim[i+1],k-i)-x;};
 const add=(kind,p,n,size)=>{const key=floor(p[0]/CELL)+','+floor(p[2]/CELL)+','+kind;let c=cells.get(key);if(!c)cells.set(key,c={kind,l:[],lo:[1e9,1e9,1e9],hi:[-1e9,-1e9,-1e9]});for(let i=0;i<3;i++){c.lo[i]=min(c.lo[i],p[i]);c.hi[i]=max(c.hi[i],p[i]);}c.l.push([p[0],p[1],p[2],rnd(),n[0],n[1],n[2],size,rnd(),rnd(),rnd(),rnd()]);};
 for(const{v,ix,st}of lands)for(let t=0;t<ix.length;t+=3){const a=ix[t]*st,b=ix[t+1]*st,c=ix[t+2]*st,A=[v[a],v[a+1],v[a+2]],B=[v[b],v[b+1],v[b+2]],C=[v[c],v[c+1],v[c+2]];
  const cx=(A[0]+B[0]+C[0])/3,cy=(A[1]+B[1]+C[1])/3,cz=(A[2]+B[2]+C[2])/3;if(cy<22||cx<-300||cx>80||cz<-700||cz>260)continue;
  const n=V.norm([v[a+3]+v[b+3]+v[c+3],v[a+4]+v[b+4]+v[c+4],v[a+5]+v[b+5]+v[c+5]]),ny=Math.abs(n[1]);if(ny<.46)continue;const ledge=st===14&&v[a+10]>549;if(ledge&&rnd()<.9)continue;   // the way down the spur keeps its bare rock
  if(n[1]<0)for(let i=0;i<3;i++)n[i]=-n[i];
  const area=.5*Math.hypot(...V.cross(V.sub(B,A),V.sub(C,A)));
  const scatter=(dens,fn)=>{let k=area*dens;k=floor(k)+(rnd()<k-floor(k)?1:0);for(let i=0;i<k;i++){let u=rnd(),w=rnd();if(u+w>1){u=1-u;w=1-w;}fn([A[0]+(B[0]-A[0])*u+(C[0]-A[0])*w,A[1]+(B[1]-A[1])*u+(C[1]-A[1])*w,A[2]+(B[2]-A[2])*u+(C[2]-A[2])*w]);}};
  const meadow=cy<118?sstep(56,66,cy):0,in_=inland(cx,cz),flat=sstep(.46,.62,ny);
  // long grass in swathes, short turf between; heath in dark patches; bare ground where neither grows
  scatter(1.15*flat*(meadow>0?.35:1),p=>{const big=noise3(p[0]*.055,1.7,p[2]*.055),bare=noise3(p[0]*.13,4.2,p[2]*.13);if(bare>.70)return;const h=noise3(p[0]*.075,7.7,p[2]*.075);if(h>.62&&rnd()<.8){add(1,p,n,.45+.45*rnd());return;}add(0,p,n,(big>.5?.75+.8*rnd():.3+.3*rnd()));});
  if(ledge)continue;
  // moss along the brinks, stones where the rock breaks through
  scatter(.16,p=>{if(noise3(p[0]*.11,9.1,p[2]*.11)>.55&&(ny<.8||meadow<1||in_<30))add(2,p,n,.22+.45*rnd()*rnd());});
  scatter(.09,p=>{const b=noise3(p[0]*.13,4.2,p[2]*.13);if(b>.56||rnd()<.07)add(4,p,n,st!==14&&rnd()<.05?.9+1.2*rnd():.15+.45*rnd()*rnd());});
 }
 const list=[...cells.values()].map(c=>{c.l.sort((a,b)=>a[3]-b[3]);const sh=shapes[c.kind],n=c.l.length,inst=new Float32Array(n*12);c.l.forEach((q,i)=>{q[3]=(i+.5)/n;inst.set(q,i*12);});return{kind:c.kind,n,mesh:new Mesh(sh,[3,3],null,inst,[4,4,4]),m:c.lo.map((x,i)=>(x+c.hi[i])/2),r:Math.hypot(c.hi[0]-c.lo[0],c.hi[1]-c.lo[1],c.hi[2]-c.lo[2])/2+2};});
 const prog=new Prog('tuft',FS_TUFT,VS_TUFT),FAR=[62,58,75,60,80];
 return{count:list.reduce((s,c)=>s+c.n,0),draw(U,fog,sun,eye){gl.disable(gl.CULL_FACE);
  for(const c of list){const d=max(0,Math.hypot(c.m[0]-eye[0],c.m[1]-eye[1],c.m[2]-eye[2])-c.r),far=FAR[c.kind];if(d>far*4.2)continue;const k=min(1,Math.pow(far/max(d,1),1.7))*1.12,N=min(c.n,Math.ceil(c.n*k)+1);
   prog.use({...U,...fog,uSun0:sun,uKind:c.kind,uFar:far});c.mesh.draw(gl.TRIANGLES,N);}
  gl.bindVertexArray(null);}};}
