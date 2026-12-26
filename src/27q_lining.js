// ---------- the one flight: the skirt is closed, and the broom reaches farther back ----------
// An underskirt of the same length, dark and opaque, lies inside the skirt: from the hem it goes a little way up inside and then across from side to side, close round her calves. Shins and shoes come out of it, above it nothing can be
// seen, wherever the eye stands and however the wind lifts the hem. A pure function of the picture (the hem and her legs); the short film has none.
const LINING={
 on:true,RINGS:11,IN:.003,EVEN:12,sh:null,
 init(D){const t=D.T.find(t=>t.k==='hem'),c=t.L.length,K=this.RINGS,n=c*(K+1)+1,rest=new Float32Array(3*n),bd=new Float32Array(4*n),I=[];this.t=t;
  for(let i=0;i<c;i++)for(let k=0;k<=K;k++){const j=i+k*c,f=1-k/(K+1),v=3*t.L[i];rest[3*j]=D.RF[v]*(.3+.7*f);rest[3*j+1]=-.12-.004*k;rest[3*j+2]=D.RF[v+2]*(.3+.7*f);bd.set([1,1,1,0],4*j);if(k<K){const a=j,b=(i+1)%c+k*c;I.push(a,b,b+c,a,b+c,a+c);}else I.push(j,(i+1)%c+k*c,n-1);}
  rest.set([0,-.16,.02],3*(n-1));bd.set([1,1,1,0],4*(n-1));this.c=c;this.n=n;this.sh=new Sheet(n,new Uint32Array(I),rest,bd,.03);},
 // X: points of the dress, O: her bones, o: where the points go
 lay(X,O,o){const{L,inn}=this.t,c=this.c,K=this.RINGS,J=RIGDATA,leg=['L','R'].map(s=>[M.pt(O[s==='L'?14:15],J['kn'+s]),M.pt(O[s==='L'?14:15],J['an'+s])]),k=V.mul(V.add(leg[0][0],leg[1][0]),.5),a=V.mul(V.add(leg[0][1],leg[1][1]),.5),d=V.sub(a,k),lie=sstep(.35,.75,Math.hypot(d[0],d[2])/(V.len(d)+1e-6));
  let m=[0,0,0],E=new Float32Array(3*c);const H=new Float32Array(3*c);for(let i=0;i<c;i++){const p=3*L[i],q=3*inn[i],e=[X[q]-X[p],X[q+1]-X[p+1],X[q+2]-X[p+2]],l=1/(V.len(e)+1e-9);for(let x=0;x<3;x++){E[3*i+x]=e[x]*l;H[3*i+x]=X[p+x]+e[x]*l*this.IN;m[x]+=H[3*i+x]/c;}}
  // the way up along the cloth, evened out along the hem
  for(let r=0;r<this.EVEN;r++){const B=new Float32Array(3*c);for(let i=0;i<c;i++)for(let x=0;x<3;x++)B[3*i+x]=.5*E[3*i+x]+.25*(E[3*((i+1)%c)+x]+E[3*((i+c-1)%c)+x]);E=B;}
  // the height across: standing just inside the hem; sitting along her calves, under the knee a hand lower so that the knee stays inside
  const D2=d[0]*d[0]+d[2]*d[2]+1e-6,up=(x,z)=>{const t=clamp(((x-k[0])*d[0]+(z-k[2])*d[2])/D2,0,1),hy=j=>{const l=leg[0][j],r=leg[1][j];return mix(l[1],r[1],clamp((x-l[0])/((r[0]-l[0])||1e-6),0,1));};return mix(m[1]+.02,mix(hy(0)-.085,hy(1),sstep(.28,.80,t)),lie);},mx=mix(m[0],.5*(k[0]+a[0]),lie),mz=mix(m[2],k[2]+d[2]*.75,lie);
  // first a little way up along the inside of the skirt, then across to the other side
  for(let i=0;i<c;i++){const x=H[3*i],y=H[3*i+1],z=H[3*i+2];for(let r=0;r<=K;r++){const g=r/(K+1),f=1-g,j=3*(i+r*c),h=min(.020,g*.20),px=mx+(x-mx)*f,pz=mz+(z-mz)*f,w=sstep(.05,.30,g),py=mix(y,up(px,pz),sstep(0,1,g));o[j]=mix(x+E[3*i]*h,px,w);o[j+1]=mix(y+E[3*i+1]*h,py,w);o[j+2]=mix(z+E[3*i+2]*h,pz,w);}}
  const j=3*(this.n-1);o[j]=mx;o[j+1]=up(mx,mz);o[j+2]=mz;},
 run(D,O,O0){if(!this.sh)this.init(D);O=SLIMHIP.knees(O);O0=SLIMHIP.knees(O0);const s=this.sh;this.lay(D.sh.P,O,s.P);this.lay(D.sh.Q,O0,s.Q);s.finish(.75,0);},
 // what is drawn: the shader of the dress, much darker
 draw(R,U,blue){if(!this.on||!this.sh)return;R.p.dressF.use({...U,uBlue:blue.map(x=>x*.20),uLined:1,uUnder:.03});gl.vertexAttrib4f(5,.95,0,0,0);/* three centimetres deeper for the eye, so that it never comes through the skirt from inside */gl.bindVertexArray(this.sh.vd);gl.drawElements(gl.TRIANGLES,this.sh.ni,gl.UNSIGNED_INT,0);gl.vertexAttrib4f(5,.8,0,0,0);}};
{const own=Dress.prototype.update;Dress.prototype.update=function(f,O,f0,O0){own.call(this,f,O,f0,O0);if(LINING.on&&girlFlies()&&DRESSWIND.on)LINING.run(this,O,O0);};}
// She sits farther in front on the stick, so that the straw with its binding is seen behind the skirt: the broom lies BACK metres farther back under her, along itself, and its stick is longer in front: it ends FRONT metres before
// her place. Her pose, her hands and the cat stay where they are. At the landing, when she takes the broom in her hand, it is where it always was. The short film keeps its broom.
const BROOMBACK={
 on:true,BACK:.42,FRONT:.68,
 at(it){return!this.on||!DRESSWIND.on||!girlFlies()||!it||it.kind!=='rider2'?0:this.BACK*(it.land?1-NIGHTFALL.g5(9070,9116,it.land):1);},
 // where the broom is drawn, in her space (nothing: where she sits). The bone itself stays, so that whoever sits or stands on it stays too
 of(it,P=it.P){const s=this.at(it),D=P&&P.broomM;if(!s)return D;const T=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,s,1];return D?M.mul(D,T):T;},
 tip(it,x){return!this.on||!DRESSWIND.on||!girlFlies()||!it||it.kind!=='rider2'?x:this.FRONT+this.BACK;}};
