// ---------- the one flight: the skirt is closed, and the broom reaches farther back ----------
// A closed layer of the same green lies just inside the hem: a centimetre up along the inside, then straight across from side to side. Shins, shoes and the stick come out of it; above it nothing can be
// seen, wherever the eye stands and however the wind lifts the hem, and nobody looks into a hollow skirt. A pure function of the picture (the hem and her legs); the short film has none.
const LINING={
 on:true,RINGS:11,IN:.003,UP:.010,SHADE:.72,EVEN:12,sh:null,
 init(D){const t=D.T.find(t=>t.k==='hem'),c=t.L.length,K=this.RINGS,n=c*(K+1)+1,rest=new Float32Array(3*n),bd=new Float32Array(4*n),I=[];this.t=t;
  for(let i=0;i<c;i++)for(let k=0;k<=K;k++){const j=i+k*c,f=1-k/(K+1),v=3*t.L[i];rest[3*j]=D.RF[v]*(.3+.7*f);rest[3*j+1]=-.12-.004*k;rest[3*j+2]=D.RF[v+2]*(.3+.7*f);bd.set([1,1,1,0],4*j);if(k<K){const a=j,b=(i+1)%c+k*c;I.push(a,b,b+c,a,b+c,a+c);}else I.push(j,(i+1)%c+k*c,n-1);}
  rest.set([0,-.16,.02],3*(n-1));bd.set([1,1,1,0],4*(n-1));this.c=c;this.n=n;this.sh=new Sheet(n,new Uint32Array(I),rest,bd,.03);},
 // X: points of the dress, O: her bones, o: where the points go
 lay(X,O,o){const{L,inn}=this.t,c=this.c,K=this.RINGS,J=RIGDATA,feet=['L','R'].map((s,q)=>{const A=J['an'+s],x=q?.007:-.007,F=O[q?17:16];return[M.pt(F,V.add(A,[x,-.045,.010])),M.pt(F,V.add(A,[x,-.060,-.120]))];});
  let m=[0,0,0],E=new Float32Array(3*c);const H=new Float32Array(3*c);for(let i=0;i<c;i++){const p=3*L[i],q=3*inn[i],e=[X[q]-X[p],X[q+1]-X[p+1],X[q+2]-X[p+2]],l=1/(V.len(e)+1e-9);for(let x=0;x<3;x++){E[3*i+x]=e[x]*l;H[3*i+x]=X[p+x]+e[x]*l*this.IN;m[x]+=H[3*i+x]/c;}}
  // the way up along the cloth, evened out along the hem
  for(let r=0;r<this.EVEN;r++){const B=new Float32Array(3*c);for(let i=0;i<c;i++)for(let x=0;x<3;x++)B[3*i+x]=.5*E[3*i+x]+.25*(E[3*((i+1)%c)+x]+E[3*((i+c-1)%c)+x]);E=B;}
  // inwards: from the hem to her hips. Round a shoe the layer gives way inwards, so that the whole shoe stands outside of it
  const nn=V.norm(V.sub(M.pt(O[0],[0,.1,0]),m)),give=(x,y,z)=>{let o=0;for(const[a,b]of feet){const e=V.sub(b,a),k=V.dot(e,nn),e2=V.mad(e,nn,-k),p=V.sub([x,y,z],a),pn=V.dot(p,nn),p2=V.mad(p,nn,-pn),t=clamp(V.dot(p2,e2)/(V.dot(e2,e2)+1e-6),0,1),d=V.len(V.mad(p2,e2,-t)),h=max(k*t,V.dot(e2,e2)<9e-4?k:-9)-pn+.055;if(h>0)o=max(o,h*sstep(.105,.055,d));}return min(o,.22);};
  // first a little way up along the inside of the skirt, then across to the other side
  for(let i=0;i<c;i++){const x=H[3*i],y=H[3*i+1],z=H[3*i+2];for(let r=0;r<=K;r++){const g=r/(K+1),f=1-g,j=3*(i+r*c),h=min(this.UP,g*.20),px=m[0]+(x-m[0])*f,pz=m[2]+(z-m[2])*f,w=sstep(.05,.30,g),py=m[1]+(y-m[1])*f;o[j]=mix(x+E[3*i]*h,px,w);o[j+1]=mix(y+E[3*i+1]*h,py,w);o[j+2]=mix(z+E[3*i+2]*h,pz,w);const q=give(o[j],o[j+1],o[j+2])*sstep(.04,.30,g);for(let c=0;c<3;c++)o[j+c]+=nn[c]*q;}}
  const j=3*(this.n-1);const q=give(m[0],m[1],m[2]);for(let c=0;c<3;c++)o[j+c]=m[c]+nn[c]*q;},
 run(D,O,O0){if(!this.sh)this.init(D);O=SLIMHIP.knees(O);O0=SLIMHIP.knees(O0);const s=this.sh;this.lay(D.sh.P,O,s.P);this.lay(D.sh.Q,O0,s.Q);s.finish(.75,0);},
 // what is drawn: the shader of the dress, the same green in shade
 draw(R,U,blue){if(!this.on||!this.sh)return;R.p.dressF.use({...U,uBlue:blue.map(x=>x*this.SHADE),uLined:1,uLay:1,uUnder:.012});gl.vertexAttrib4f(5,.95,0,0,0);/* a good centimetre deeper for the eye, so that it never comes through the skirt from inside */gl.bindVertexArray(this.sh.vd);gl.drawElements(gl.TRIANGLES,this.sh.ni,gl.UNSIGNED_INT,0);gl.vertexAttrib4f(5,.8,0,0,0);}};
{const own=Dress.prototype.update;Dress.prototype.update=function(f,O,f0,O0){own.call(this,f,O,f0,O0);if(LINING.on&&girlFlies()&&DRESSWIND.on)LINING.run(this,O,O0);};}
// She sits farther in front on the stick, so that the straw with its binding is seen behind the skirt: the broom lies BACK metres farther back under her, along itself, and its stick is longer in front: it ends FRONT metres before
// her place. Her pose, her hands and the cat stay where they are. At the landing, when she takes the broom in her hand, it is where it always was. The short film keeps its broom.
const BROOMBACK={
 on:true,BACK:.42,FRONT:.68,
 at(it){return!this.on||!DRESSWIND.on||!girlFlies()||!it||it.kind!=='rider2'?0:this.BACK*(it.land?1-NIGHTFALL.g5(9070,9116,it.land):1);},
 // where the broom is drawn, in her space (nothing: where she sits). The bone itself stays, so that whoever sits or stands on it stays too
 of(it,P=it.P){const s=this.at(it),D=P&&P.broomM;if(!s)return D;const T=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,s,1];return D?M.mul(D,T):T;},
 tip(it,x){return!this.on||!DRESSWIND.on||!girlFlies()||!it||it.kind!=='rider2'?x:this.FRONT+this.BACK;}};
