// ---------- the flower hill in the one flight: scene C drawn like the green field before it (33b_j_field.js), plant by plant, with the same short exposure ----------
// The ground, the camera and the light over her are those of 33_meadow.js. The hill bears a meadow of cosmos in drifts of one colour each, with green lanes of grass between them, daisies, buttercups and cornflowers strewn in.
// The film with cuts never comes here (33_meadow.js draws there as before).
const SLOPE=(()=>{const S_={};let C=null;
 const nz=(x,z,s,o=0)=>noise3(x*s+o,7.3+o,z*s+o)*.65+noise3(x*s*2.3+o+9,3.1,z*s*2.3)*.35,{Plot,GEO,G_F,keepF,crest}=FIELD.kit;
 // the far flanks still lie deep while she comes over from the green hills (cdp, 33_meadow.js): ground and plants alike
 const G_C=G_F.replace('uniform vec4 uWi;',G_CFAR+'uniform vec4 uWi;'),VS=FIELD.kit.VS.replace(G_F,()=>G_C).replace('in vec3 iP;','in vec3 iPo;').replace('void main(){','void main(){vec3 iP=iPo-vec3(0.,cdp(iPo.xz),0.);'),FS=FIELD.kit.FS,
  VSG=VS_KGND.replace('out vec2 vP',G_CFAR+'out vec2 vP').replace('uVP*vec4(aP,1.);vB=uPVP*vec4(aP,1.)','uVP*vec4(aP-vec3(0.,cdp(aP.xz),0.),1.);vB=uPVP*vec4(aP-vec3(0.,cdp(aP.xz),0.),1.)');
 // the ground: turf between the plants close by; further off the same meadow as a picture of itself. uCov: share of pink blossoms, of white ones, light and dark grass, tone of the pink
 const FS_G=G_D+G_F+LANDV+G_BED+`in vec2 vP;in vec3 vW,vN,vK;in vec4 vA,vB,vS,vT;uniform sampler2D uTile;uniform vec3 uHz;uniform vec4 uHzK;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
float grain(vec2 g,float d){float o=log2(max(d,4.)/4.),i=floor(o),f=o-i,s=.21*exp2(-i);vec2 r=vec2(.8*g.x+.6*g.y,-.6*g.x+.8*g.y);return mix(texture(uNz,r*s).a+texture(uNz,g*s*.37+.3).g,texture(uNz,r*s*.5).a+texture(uNz,g*s*.185+.3).g,f)-1.;}
// the same with the size of its grain given by hand (l: log2 of points of uNz to one of the picture for one metre), so that it may be asked for in places only
float speck(vec2 g,float d,float l){float o=log2(max(d,4.)/4.),i=floor(o),f=o-i,s=.21*exp2(-i);l+=log2(s);vec2 r=vec2(.8*g.x+.6*g.y,-.6*g.x+.8*g.y);return mix(textureLod(uNz,r*s,l).a+textureLod(uNz,g*s*.37+.3,l-1.43).g,textureLod(uNz,r*s*.5,l-1.).a+textureLod(uNz,g*s*.185+.3,l-2.43).g,f)-1.;}
void main(){vec3 n=normalize(vN);float d=distance(vW,uEye);vec2 g=vW.xz;if(uMw.z>0.&&meet(g)<.02)discard;vec3 av=max(textureLod(uTile,vec2(.5),9.).rgb,.02),t1=texture(uTile,g*.25).rgb/av,t2=texture(uTile,vec2(.8*g.x+.6*g.y,-.6*g.x+.8*g.y)*.083+.37).rgb/av;
 float gr=grain(g,d),m=textureLod(uNz,g*.011+.2,0.).r-.5,m2=textureLod(uNz,g*.037+.6,0.).r-.5,w=fwind(g),far=smoothstep(7.,46.,d);
 vec3 c=.37*uGr*mix(vec3(1.10,1.,.80),vec3(1.),far);c*=mix(vec3(1.),t1*mix(vec3(1.),t2,.5),1.-smoothstep(9.,30.,d));
 c*=mix(.36,1.,far)*(1.+far*(.85*gr+.55*m+.42*m2+.24*(w-.35)))*mix(vec3(.86,.94,1.02),vec3(1.12,1.04,.86),clamp(.5+m*1.8,0.,1.));
 vec2 gx=dFdx(g),gy=dFdy(g);float sz=float(textureSize(uNz,0).x),l0=.5*log2(max(max(dot(gx,gx),dot(gy,gy))*.35*sz*sz,1e-9));
  float up=abs(dot(n,normalize(uEye-vW))),bk=smoothstep(.14,.38,up)*smoothstep(9.,24.,d)*(1.-smoothstep(110.,190.,d));if(bk>0.){float cl=speck(g+13.,d*.42,l0),cm=speck(g*1.1+5.,d*1.5,l0+.14);c*=mix(vec3(1.),vec3(1.24,1.20,.98)*clamp(1.04+.80*cl+.60*cm,.62,1.6),bk);}   // a bank seen from the front: tufts with dark gaps, not a smooth skin
 float s=lit(g),nl=max(0.,dot(n,uL));c*=shine(s)*mix(.34+.84*nl,max(.34+.84*nl,.68),bk)*pale(g)*mix(vec3(1.),vec3(.86,.94,.84),smoothstep(22.,80.,d));c=bed(c,g,d,gr,up,l0,shine(s)*(.80+.30*nl));c=mix(c,uHz,uHzK.x*(1.-exp(-d*uHzK.y)));oC=vec4(c,1.);oV=velo(vA,vB);}`;
 // ---- the plan ----
 const plant=()=>{const I=FLORA.ID,way=S_.way,R=rng(9143),F=C.fx,pick=a=>I[a[R()*a.length|0]],X0=F.x0+4,Z0=F.z0+4,X1=F.x0+(F.nx-1)*F.s-4,Z1=F.z0+(F.nz-1)*F.s-4,gn=Math.ceil((X1-X0)/2)+1,gm=Math.ceil((Z1-Z0)/2)+1,DW=new Float32Array(gn*gm),HW=new Float32Array(gn*gm),QW=new Uint16Array(gn*gm);
  const hd=way.map((p,i)=>{const a=way[max(i-3,0)],b=way[min(i+3,way.length-1)];return Math.atan2(b[0]-a[0],-(b[2]-a[2]));});for(let j=0;j<gm;j++)for(let i=0;i<gn;i++){const x=X0+i*2,z=Z0+j*2;let m=1e9,q=0;for(let k=0;k<way.length;k++){const p=way[k],d=(p[0]-x)**2+(p[2]-z)**2;if(d<m){m=d;q=k;}}DW[j*gn+i]=Math.sqrt(m);QW[j*gn+i]=q;const p=way[q],s=(x-p[0])*cos(hd[q])+(z-p[2])*sin(hd[q]);HW[j*gn+i]=hd[q]+rad(26)*Math.tanh(s/9);}
  const at=(x,z)=>clamp(Math.round((z-Z0)/2),0,gm-1)*gn+clamp(Math.round((x-X0)/2),0,gn-1),GR=[[1.02,1.02,.92],[.90,1.0,.86],[1.16,1.08,.84],[.94,1.06,1.0],[1.10,1.12,.90]],
   grass=['grass0','grass1','grass2','grass3','soft0','soft1','lush0','lush1'],hay=['hay0','hay1','hay2','hay3'],low=['mown0','mown1','clover0','clover1','soft1','fern'],extra=['daisy0','daisy1','butter0','butter1','corn0','corn1','mix0','redclover','knap','clocks','poppy','parsley1'];
  // pk: share of cosmos, tone 0 deep pink .. 1 nearly white, wh: daisies, sh: light and dark grass, tall: hay
  // what blooms where: 33a_flower_bed.js
  const plan=S_.plan=(x,z)=>BED.at('C',x,z,F.at(x,z));
  const BL=new Set(['cosmos0','cosmos1','cosmos2','cosmos3','cosmos4','cosmos5','cosmos6','butter0','butter1','daisy0','daisy1','daisy2','mix0','parsley1','poppy','knap','redclover','corn0','corn1'].map(n=>I[n]).concat(I.far8,I.far9,I.far4,I.far6)),TH=new Set([...BL,...[...hay,'butter0','butter1','clocks'].map(n=>I[n])]);
  const one=(P,x,z,sc,far)=>{const q=plan(x,z),g=F.grad(x,z),c=GR[R()*5|0],v=(.80+.36*R())*mix(.80,1.14,q.sh);let h=sc*(.80+.42*R()),k=BED.kind(q,R,far);
   if(k!=null)h*=far?mix(1,.62,q.g):/^cosmos/.test(FLORA.TL[k].k)?.90:1.06;else if(far)k=R()<q.tall?I.far1:R()<.5?I.far0:I.far2;else if(R()<.05)k=pick(extra);else if(R()<q.tall*.5)k=pick(hay);else k=pick(R()<.38?low:grass);
   const y=HW[at(x,z)]+(R()+R()-1)*rad(62),o=LAY.over?LAY.over(x,z):-99,w=abs(sin(x*12.9898+z*78.233)*43758.5)%1;let j=k;
   // right beside her way a blossom would pass as a broad bar, and at the edge of the hill the heads would stand over rock and sea while grass and stems are hidden behind it: grass there, low towards the edge, and nothing beyond it
   if(BL.has(k)&&w>=min(sstep(.5,1.9,DW[at(x,z)]),sstep(-3,-11,o)))j=far?I.far0:I[grass[w*9973%grass.length|0]];if(!far&&TH.has(j)&&DW[at(x,z)]<60){const e=max(crest(F,way,QW[at(x,z)],x,F.at(x,z),z,h*.8),seen(x,z,h*.8));if(w*7.31%1<e*(1-.55*q.g))j=w*131%1<.6&&BL.has(j)?I.redclover:I[grass[w*9973%grass.length|0]];if(e)h*=mix(.68,.74,q.g);}
   if(far&&BL.has(j)&&w*3.77%1<.8*(1-.75*q.g)&&crest(F,way,QW[at(x,z)],x,F.at(x,z),z,h*.8,[0,9,20,32,45]))j=I.far0;else if(far&&BL.has(j)&&crest(F,way,QW[at(x,z)],x,F.at(x,z),z,h*.8,[0,9,20,32,45]))h*=.6;   // from afar only a few blossoms stand before the sky, else they are a coloured fringe along the hill
   h*=mix(1,.55,sstep(-12,0,o));const a=[R(),R()<.5];if(o>1.5)return;P.add(x,F.at(x,z),z,h,j,-y+(a[1]?PI:0),a[0],c[0]*v,c[1]*v,c[2]*v,g[0],g[1],w<.5);};
  // the same asked from where the camera really is, every fourth picture
  const EY=LAY.now?Array.from({length:50},(_,i)=>{const p=[...LAY.toOwn('C',M.id(),LAY.eye(1640+i*4).p).p];p.e=p[1];return p;}):[],seen=(x,z,h)=>{let m=1e9,q=0;EY.forEach((p,i)=>{const d=(p[0]-x)**2+(p[2]-z)**2;if(d<m){m=d;q=i;}});return EY.length?crest(F,EY,q,x,F.at(x,z),z,h,[0,1,2,3,4,6,8,10,13,16],-.55):0;};
  const sow=(s,sc,n,far)=>{const P=new Plot(s,far?2:s>6?3:4);for(let j=floor(Z0/s);j<Z1/s;j++)for(let i=floor(X0/s);i<X1/s;i++){const cx=(i+.5)*s,cz=(j+.5)*s;if(cx<X0||cx>X1||cz<Z0||cz>Z1)continue;const d=max(0,DW[at(cx,cz)]-s*.6);if(n(d,cx,cz)<=0)continue;P.open(i,j);const N=n(d,cx,cz)*s*s,m=Math.ceil(Math.sqrt(N)),ord=Array.from({length:m*m},(_,q)=>q);for(let q=m*m-1;q>0;q--){const w=R()*(q+1)|0,t=ord[q];ord[q]=ord[w];ord[w]=t;}for(const q of ord)one(P,(i+(q%m+R())/m)*s,(j+((q/m|0)+R())/m)*s,sc,far);P.close();}return P.seal();};
  S_.P=[sow(6,1.08,d=>d<13?11:0),sow(12,1.14,d=>d<52?4:0),sow(24,1.25,d=>d<90?1.25:d<130?.8:d<200?.4:0,1)];
   // on a steep bank one looks straight at the slope and between the plants: there stand more of them (the bank ahead of her at 1725-1775)
   const mb=LAY.now&&LAY.toOwn('C',M.id(),LAY.eye(1762).p).p;S_.P.push(sow(12,1.3,(d,x,z)=>{const g=F.grad(x,z);return mb&&d<112?mix(6,3.4,sstep(50,72,d))*sstep(.22,.42,Math.hypot(g[0],g[1]))*sstep(132,104,Math.hypot(x-mb[0],z-mb[2])):0;}));
  S_.bed=BED.cover('C',F,F.x0,F.z0,F.x0+(F.nx-1)*F.s,F.z0+(F.nz-1)*F.s);};
 // the measured hill is rough and full of little cones away from her way, where the clip never showed them; from some metres beside it on it is rounded, the more the further off
 S_.fair=c=>{if(S_.fr)return S_.fr;const F=c.fd,{nx,nz,s}=F,way=[...TRACK_C(),...LAY.wayIn('C')],q=4,gx=Math.ceil(nx/q)+1,gz=Math.ceil(nz/q)+1,D_=new Float32Array(gx*gz);for(let j=0;j<gz;j++)for(let i=0;i<gx;i++){const x=F.x0+i*q*s,z=F.z0+j*q*s;let m=1e9;for(const p of way){const d=(p[0]-x)**2+(p[2]-z)**2;if(d<m)m=d;}D_[j*gx+i]=Math.sqrt(m);}
  const soft=(h,w)=>{const n=Math.ceil(w*2.5/s),k=Array.from({length:n+1},(_,i)=>exp(-((i*s/w)**2)/2)),run=(a,N,M,at)=>{const o=new Float32Array(a.length);for(let j=0;j<M;j++)for(let i=0;i<N;i++){let v=0,g=0;for(let t=-n;t<=n;t++){const e=i+t;if(e<0||e>=N)continue;const y=k[abs(t)];v+=a[at(e,j)]*y;g+=y;}o[at(i,j)]=v/g;}return o;};return run(run(h,nx,nz,(i,j)=>j*nx+i),nz,nx,(j,i)=>j*nx+i);};
  const a=soft(F.h,4.5),b=soft(a,12),X=S_.fr=Object.assign(Object.create(Field.prototype),F);X.h=F.h.slice();for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const u=i/q,v=j/q,k=u|0,l=v|0,f=u-k,g=v-l,o=l*gx+k,d=mix(mix(D_[o],D_[o+1],f),mix(D_[o+gx],D_[o+gx+1],f),g),n=j*nx+i;X.h[n]=mix(mix(F.h[n],a[n],sstep(9,26,d)),b[n],sstep(19,48,d));}return X;};
 const TRACK_C=()=>{const o=[];for(let f=204;f<414;f+=2)o.push(spline(TRACKS.land.C.pos,f));return o;};
 const init=c=>{C=c;const F=S_.fair(c),on=LAY.ground('C'),X=C.fx=Object.assign(Object.create(Field.prototype),F);X.h=F.h.slice();for(let j=0;j<F.nz;j++)for(let i=0;i<F.nx;i++){const x=F.x0+i*F.s,z=F.z0+j*F.s;X.h[j*F.nx+i]=on(x,z,F.h[j*F.nx+i]);}
  const path=TRACK_C(),A=LAY.wayIn('C'),e=path[0],b=path.at(-1),d2=(p,q)=>(p[0]-q[0])**2+(p[2]-q[2])**2;S_.way=[...A.filter(p=>d2(p,e)<d2(p,b)),...path,...A.filter(p=>d2(p,e)>=d2(p,b))];
  X.mesh(()=>[0,0,0,0,0,0,0,0],()=>[120,150,70]);flightCoords(X,path).attach();FLORA.init();S_.P||plant();S_.pg=new Prog('sgnd',FS_G,VSG);S_.pp=new Prog('scard',FS,VS.replace('MEETS','r>=m'));S_.ok=true;};
 S_.ready=C_=>{if(!S_.ok||C!==C_)init(C_);return S_;};
 // the land at one moment of the exposure (q: 33b_l_photo.js)
 S_.part=q=>{const{c,vis,U}=q,K=SCENES.K;U.uEd=LAY.brow||[0,0,0,0];gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  const V_=(P_,r,kp)=>{S_.pp.use({...U,uAt:FLORA.tex,uRc:FLORA.rect,uDm:FLORA.dim,uRng:r,uKp:kp,uAl:[q.al,-.6,1.9]});P_.draw(vis,c.pos,r[0],r[1],keepF(kp[0],kp[1]));};
  V_(S_.P[0],[1.,17,1.4,5],[9,1.2,.5]);V_(S_.P[1],[10,52,5,18],[26,1.1,.5]);V_(S_.P[2],[30,260,16,90],[60,1.1,.35]);V_(S_.P[3],[14,130,6,50],[46,1.1,.5]);FACES.part('C',q);gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
  if(U.uMw[2]>0){gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1,2);}S_.pg.use({...U,uTile:K.tile,...S_.bed});C.fx.draw(vis);gl.disable(gl.POLYGON_OFFSET_FILL);};
 S_.draw=(C_,f,t)=>PHOTO.draw('C',C_,f,t);
 return S_;})();
