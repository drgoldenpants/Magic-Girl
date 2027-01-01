// ---------- the journey's coast (world D): one long cliff from the rim of the meadow to the last headland, laid beside her way (11b_coast_path.js) ----------
// u: way along the edge (0 where she crosses it, growing to the north-west), y: height above the sea, w: way inland. The face looks north-east into the sun. Look of rock and land: 34e_coast_look.js.
const COASTJ={
 U0:-300,U1:1500,
 // edge line [x,n] by u, resampled every unit
 line(){if(this.L)return this.L;const W=f=>COASTP.way(f),c0=W(COASTP.rim),pts=[],O=6000,D=[[470,17],[500,19],[530,19],[560,20],[585,16],[612,21],[640,27],[665,18],[682,27],[695,42],[712,52],[735,55],[755,48],[770,50],[782,52],[794,56],[806,60]];
  // behind her at the right the edge runs back in a wide bay
  for(const[s,h]of[[300,128],[240,126],[180,116],[120,110],[70,116],[30,122]]){let x=c0.x,n=c0.n;const m=20;for(let i=0;i<m;i++){const q=mix(122,h,i/m);x+=sin(rad(q))*s/m;n+=cos(rad(q))*s/m;}pts.push([x,n]);}
  pts.push([c0.x,c0.n]);{const w=W(470+O),h=rad(w.h),e=[w.x-cos(h)*17,w.n+sin(h)*17];pts.push([mix(c0.x,e[0],.42)-1.5,mix(c0.n,e[1],.42)-2.5]);}
  for(const[f,d]of D){const w=W(f+O),h=rad(w.h);pts.push([w.x-cos(h)*d,w.n+sin(h)*d]);}
  // after she has left it the coast goes on to the north-west, headland behind headland
  let[x,n]=pts.at(-1);for(const[l,h]of[[60,-70],[60,-92],[70,-76],[60,-34],[60,-22],[70,-60],[80,-94],[80,-66],[70,-30],[90,-58],[100,-88],[110,-50]]){x+=sin(rad(h))*l;n+=cos(rad(h))*l;pts.push([x,n]);}
  // even steps along a smooth curve
  const N=pts.length,Q=[],cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);let ci=0;for(let i=0;i<N-1;i++){const a=pts[max(0,i-1)],b=pts[i],c=pts[i+1],d=pts[min(N-1,i+2)],m=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])*2);if(i===6)ci=Q.length;for(let k=0;k<m;k++)Q.push([cr(a[0],b[0],c[0],d[0],k/m),cr(a[1],b[1],c[1],d[1],k/m)]);}Q.push(pts[N-1]);
  const S=[0];for(let i=1;i<Q.length;i++)S.push(S[i-1]+Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));const s0=S[ci],P=[];let j=0;for(let u=-Math.floor(s0);u<=S.at(-1)-s0;u++){while(j<S.length-2&&S[j+1]<u+s0)j++;const t=clamp((u+s0-S[j])/max(1e-6,S[j+1]-S[j]));P.push([mix(Q[j][0],Q[j+1][0],t),mix(Q[j][1],Q[j+1][1],t)]);}
  this.U0=-Math.floor(s0);this.U1=this.U0+P.length-1;return this.L=P;},
 edge(u){const P=this.line(),i=clamp(u-this.U0,0,P.length-1.001),k=floor(i),t=i-k;return[mix(P[k][0],P[k+1][0],t),mix(P[k][1],P[k+1][1],t)];},
 // nearest place on the edge: u and way inland (negative over the sea), for the land near the rim of the meadow
 near(x,n){const P=this.line(),i0=max(0,-260-this.U0),i1=min(P.length-2,420-this.U0);let b=1e9,k=i0;for(let i=i0;i<i1;i+=5){const d=(P[i][0]-x)**2+(P[i][1]-n)**2;if(d<b){b=d;k=i;}}for(let i=max(i0,k-5),e=min(i1,k+5);i<=e;i++){const d=(P[i][0]-x)**2+(P[i][1]-n)**2;if(d<b){b=d;k=i;}}
  const a=P[max(0,k-2)],c=P[min(P.length-1,k+2)];return{u:this.U0+k,w:sqrt(b)*(((c[0]-a[0])*(n-a[1])-(c[1]-a[1])*(x-a[0]))>0?1:-1)};},
 // direction of the edge and normal out to the sea, [x,n], taken over some way so that the mesh does not fold
 frame(u){const a=this.edge(u-5),b=this.edge(u+5),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,t=[(b[0]-a[0])/l,(b[1]-a[1])/l];return{t,o:[-t[1],t[0]].map(v=>-v)};},
 // height of the rim
 top(u){return spline([[-420,150],[-200,165],[-60,172.5],[0,173.9],[40,171],[90,160],[160,147],[250,141],[340,150],[430,146],[520,132],[620,118],[720,128],[850,112],[1000,126],[1150,100],[1300,112],[1500,96]],u)[0]+(noise3(u*.031,2.2,5.1)-.5)*7*sstep(12,60,abs(u))+(noise3(u*.17,8.2,1.1)-.5)*1.3;},
 // how far the face stands out in front of the edge at height y
 out(u,y){const H=this.top(u),q=clamp(1-y/H),n=noise3;if(y>H)y=H;const down=sstep(0,9,H-y),w=u+6*(n(u*.02,y*.02,3.3)-.5),
   but=(1-Math.abs(2*n(w*.021,y*.0035,7.7)-1))*13-7,rib=(1-Math.abs(2*n(w*.067+y*.006,y*.008,1.7)-1))*5.2-3,med=(n(w*.15,y*.05,4.4)-.5)*2.6+(n(w*.33,y*.13,9.4)-.5)*1.5,
   yb=y+5*(n(u*.012,y*.01,2.9)-.5)+u*.022,bed=(p,k)=>{const b=yb/p,i=floor(b),f=b-i,a=hash1(i*1.7+k),c=hash1((i+1)*1.7+k);return mix(a,c,sstep(.86,1,f))-.5;},str=bed(7.5,3)*2.7+bed(2.3,11)*1.15+bed(.9,23)*.4,   // hard beds stand out, soft ones are eaten away
   foot=17*Math.pow(q,2.1)+7*sstep(12,0,y)*n(u*.09,1.1,6.1)+2.4*sstep(5,0,y)*n(u*.31,3.1,2.1);
   return foot+(but*(.55+.45*q)+rib+med+str)*down;},
 at(u,y,out=0){const e=this.edge(u),F=this.frame(u),d=this.out(u,min(y,this.top(u)))+out;return[e[0]+F.o[0]*d,y,-(e[1]+F.o[1]*d)];},
 // height of the land behind the edge
 land(x,n,u,w){const H=this.top(u);return H-.2*sstep(0,2,w)+w*mix(-.05,.018,sstep(20,90,abs(u)))*sstep(0,20,w)+(noise3(x*.011,3.1,n*.011)-.5)*26*sstep(8,130,w)+(noise3(x*.036,1.3,n*.036)-.5)*6*sstep(4,40,w)+(noise3(x*.17,5.3,n*.17)-.5)*.7*sstep(1,6,w)+46*sstep(180,620,w)*noise3(x*.0035+3,7.1,n*.0035);},
 inland:[-.62,-.78],
 meshes(){if(this.M)return this.M;const P=this.line(),grid=(us,vs,pt,side=1)=>{const nu=us.length,nv=vs.length,p=new Float32Array(nu*nv*3),a=new Float32Array(nu*nv*8),ix=[];for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)p.set(pt(us[i],vs[j],i,j),(i*nv+j)*3);
    for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const k=i*nv+j,g=(a,b)=>{const q=(clamp(i+a,0,nu-1)*nv+clamp(j+b,0,nv-1))*3;return[p[q],p[q+1],p[q+2]];},n=V.norm(V.cross(V.sub(g(1,0),g(-1,0)),V.sub(g(0,1),g(0,-1)))),q=[p[k*3],p[k*3+1],p[k*3+2]];a.set([...q,...V.mul(n,side*(side<0&&this.occ?this.occ(us[i],q[1]):1)),us[i],vs[j]],k*8);if(i<nu-1&&j<nv-1)ix.push(k,k+nv,k+1,k+1,k+nv,k+nv+1);}return{a,ix};};
   const us=[];for(let u=this.U0+6;u<this.U1-6;u+=u<-40?2.2:u<this.uEnd()?.95:u<this.uEnd()+160?1.8:3.6)us.push(u);
   const vs=[];for(let j=0;j<=176;j++)vs.push(j/176);
   // face: v 0 at the rim, 1 under the water; finer at the rim and at the height at which she passes
   const wall=grid(us,vs,(u,v)=>{const H=this.top(u),y=mix(H,-5,v);const q=this.at(u,y);return q;},-1);
   const ws=[0,.5,1.2,2.2,3.6,5.5,8,11,15,20,26,33,42,53,66,82,102,128,160,200,250,320,410,530,700],us2=us.filter((u,i)=>i%2===0);
   const land=grid(us2,ws,(u,w)=>{const e=this.edge(u),x=e[0]+this.inland[0]*w,n=e[1]+this.inland[1]*w;return[x,w===0?this.top(u):this.land(x,n,u,w),-n];});
   return this.M={wall:new Mesh(wall.a,[3,3,2],wall.ix),land:new Mesh(land.a,[3,3,2],land.ix)};},
 // u at which she leaves the coast
 uEnd(){if(this.ue!=null)return this.ue;const w=COASTP.way(COASTP.far),P=this.line();let b=1e9,k=0;P.forEach((p,i)=>{const d=Math.hypot(p[0]-w.x,p[1]-w.n);if(d<b){b=d;k=i;}});return this.ue=this.U0+k;},
 // rocks standing in the water: [x, n, radius], for the surf
 ROCKS:[],
 // map for the sea: distance to the waterline (red), height of the land (green), shadow (blue); m: place and size, r: ranges
 map(){if(this.S)return this.S;const P=[],R=this.ROCKS;for(let u=this.U0+6;u<this.U1-6;u+=2){const q=this.at(u,.3);P.push([q[0],-q[2]]);}
  let x0=1e9,x1=-1e9,n0=1e9,n1=-1e9;for(const p of P){x0=min(x0,p[0]);x1=max(x1,p[0]);n0=min(n0,p[1]);n1=max(n1,p[1]);}x0-=60;x1+=140;n0-=60;n1+=140;
  const dx=1.7,w=Math.ceil((x1-x0)/dx),h=Math.ceil((n1-n0)/dx),d=new Uint8Array(w*h*4),D=new Float32Array(w*h).fill(62),cell=60/dx,lo=-12,hi=60,I=this.inland;
  // distance: every piece of the shore marks its surroundings
  const sg=new Int8Array(w*h).fill(1);for(let i=0;i<P.length-1;i++){const a=P[i],b=P[i+1],ex=b[0]-a[0],en=b[1]-a[1],ll=ex*ex+en*en,i0=max(0,floor((min(a[0],b[0])-x0)/dx-cell)),i1=min(w-1,Math.ceil((max(a[0],b[0])-x0)/dx+cell)),j0=max(0,floor((min(a[1],b[1])-n0)/dx-cell)),j1=min(h-1,Math.ceil((max(a[1],b[1])-n0)/dx+cell));
   for(let j=j0;j<=j1;j++)for(let q=i0;q<=i1;q++){const x=x0+(q+.5)*dx,n=n0+(j+.5)*dx,t=clamp(((x-a[0])*ex+(n-a[1])*en)/ll),r=Math.hypot(x-a[0]-ex*t,n-a[1]-en*t),k=j*w+q;if(r<D[k]){D[k]=r;sg[k]=(ex*(n-a[1])-en*(x-a[0]))>0?-1:1;}}}
  for(let k=0;k<w*h;k++)if(D[k]>=61.9){const x=x0+(k%w+.5)*dx,n=n0+(floor(k/w)+.5)*dx;let b=1e9,s=1;for(let i=0;i<P.length-1;i+=6){const a=P[i],r=(x-a[0])**2+(n-a[1])**2;if(r<b){b=r;const c=P[min(i+6,P.length-1)];s=((c[0]-a[0])*(n-a[1])-(c[1]-a[1])*(x-a[0]))>0?-1:1;}}sg[k]=s;}
  // where the shore folds back on itself single spots get the wrong side: land that does not hang together with the coast is water
  {const seen=new Uint8Array(w*h),st=[];for(let k0=0;k0<w*h;k0++){if(sg[k0]>0||seen[k0])continue;const all=[k0];st.push(k0);seen[k0]=1;while(st.length){const k=st.pop(),i=k%w;for(const q of[i>0?k-1:-1,i<w-1?k+1:-1,k-w,k+w])if(q>=0&&q<w*h&&sg[q]<0&&!seen[q]){seen[q]=1;all.push(q);st.push(q);}}if(all.length<400)for(const k of all)sg[k]=1;}}
  for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k++){let s=D[k]*sg[k];for(const r of R)s=min(s,Math.hypot(x0+(i+.5)*dx-r[0],n0+(j+.5)*dx-r[1])-r[2]);d[k*4]=clamp((s-lo)/(hi-lo))*255;d[k*4+1]=s<0?clamp(-s/14)*255*.62:0;d[k*4+2]=0;d[k*4+3]=255;}
  const t=tex2D(w,h,gl.RGBA8,{mips:true});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,d);gl.generateMipmap(gl.TEXTURE_2D);return this.S={t,m:[x0,n0,w*dx,h*dx],r:[lo,hi,230,0]};},
 init(){if(this.ready)return;this.ready=true;this.meshes();this.map();const L=COASTGL();this.pw=new Prog('coastw',G_COASTO+L+'void main(){float ds=length(vP-uEye);vec3 n=normalize(vN);float H=mix(vP.y,vP.y,1.);put(crock(vP,n,ds,vS.y*(vP.y+5.)/max(1.-vS.y,.01),vS.x),ds);}',VS_COAST);this.pl=new Prog('coastl',G_COASTO+L+'void main(){float ds=length(vP-uEye);put(cland(vP,normalize(vN),ds),ds);}',VS_COAST);if(typeof COASTX!=='undefined')COASTX.init(this);if(typeof SHIPS!=='undefined')SHIPS.init(this);if(typeof BIRDS!=='undefined')BIRDS.init(this);},
 draw(f,U,fog,det){const q={...U,...fog,uSun:SUN_D,uDet:det};this.pw.use(q);this.M.wall.draw();this.pl.use(q);this.M.land.draw();
  for(const o of[typeof COASTX!=='undefined'&&COASTX,typeof SHIPS!=='undefined'&&SHIPS,typeof BIRDS!=='undefined'&&BIRDS])if(o)o.draw(f,U,fog);},
};
const VS_COAST=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aS;uniform mat4 uVP;out vec3 vP,vN;out vec2 vS;void main(){vP=aP;vN=aN;vS=aS;gl_Position=uVP*vec4(aP,1.);}`;
const G_COASTO=G_NOISE+G_D+G_CAM+G_LVSUN+G_CLIFF_DAB+`in vec3 vP,vN;in vec2 vS;uniform vec3 uFogC,uFogL,uSun;uniform float uFogD;uniform sampler2D uDet;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void put(vec3 t,float ds){t=clamp(t,0.,250.);vec3 col=chalkPaint(D(t.r,t.g,t.b),vP,vN,max(length(dFdx(vP)),length(dFdy(vP))));col=mix(col,mix(uFogL,uFogC,smoothstep(-.60,-.12,(vP.y-uEye.y)/ds)),1.-exp(-pow(max(0.,ds-60.)*uFogD*1.15,1.5)));oC=vec4(col,1.);oV=vec4(velOf(vP,vec3(0.)),ds,1.);}
`;
// plain stand-ins until 34e_coast_look.js brings the real ones
const G_CROCK0=`
vec3 crock(vec3 p,vec3 n,float ds,float dr,float u){float yb=p.y+5.*(fbm2(vec2(u*.012,p.y*.01),3)-.45)+u*.022,b=fbm2(vec2(u*.02,yb*.9),4),c=fbm2(vec2(u*.35,p.y*.22),4),g=fbm2(vec2(u*1.3,p.y*2.3),3)*smoothstep(90.,15.,ds);
 vec3 t=mix(vec3(74.,66.,58.),vec3(176.,154.,126.),smoothstep(.28,.62,b*.7+c*.3));t*=mix(.72,1.18,smoothstep(.3,.66,c))*mix(1.,mix(.7,1.25,g),.6);float l=max(0.,dot(n,uSun));t*=.42+.95*l+.12*max(0.,n.y);
 float gr=smoothstep(.35,.62,n.y+.35*(c-.45))*smoothstep(3.,14.,p.y);t=mix(t,mix(vec3(58.,92.,28.),vec3(128.,150.,50.),b)*(.55+.6*l),gr);t=mix(t,mix(vec3(70.,104.,30.),vec3(136.,156.,52.),c),smoothstep(2.6,.4,dr+2.*(c-.5)));return mix(t,t*vec3(.34,.33,.32),smoothstep(6.,2.,p.y+4.*(c-.5)));}
vec3 cland(vec3 p,vec3 n,float ds){vec2 g=vec2(p.x,-p.z);float a=fbm2(g*.012,4),b=fbm2(g*.09+5.,4),c=fbm2(g*.9,3)*smoothstep(120.,20.,ds);vec3 t=mix(vec3(70.,104.,32.),vec3(150.,164.,62.),smoothstep(.3,.62,a*.6+b*.4));return t*mix(.8,1.15,c)*(.5+.62*max(0.,dot(n,uSun)));}
`;
const COASTGL=()=>typeof G_CROCK!=='undefined'?G_CROCK:G_CROCK0;
