// ---------- her backpack opens (the one flight only: she takes the letter out of it, 39p_letter.js) ----------
// The backpack is part of the mesh of her body. While it is open its lid (the front cloth above the pockets, with clasp, label and cords) is cut out of that mesh and turns round the seam at her back; below it lie the mouth of the
// bag, its lining and the edge of the lid. Closed (turn 0) nothing is changed: the body is drawn exactly as always.
//  bag in her pose (27): how far the lid is turned, radians     SATCHEL.lip(turn, x)   where the lower edge of the lid is then (rest space of her body)
const SATCHEL=(()=>{
 const CUT=.405,HY=.474,HZ=.150,S={k:null,CUT,HY,HZ};
 const bend=z=>sstep(.144,.176,z);
 const rot=(y,z,t)=>{const c=cos(t),s=sin(t),a=y-HY,b=z-HZ;return[HY+a*c+b*s,HZ+b*c-a*s];};
 const turn=(y,z,t,Y,Z)=>{const c=cos(t),s=sin(t),a=y-Y,b=z-Z;return[Y+a*c+b*s,Z+b*c-a*s];};
 S.lip=(t,x=0,d=0)=>{const[y,z]=rot(CUT+d,.238,t);return[x,y,z];};
 const init=()=>{const m=parseMesh('rider_body.bm'),A=m.attr,n=m.n,P=A.pos,I=m.idx,pt=i=>[P[3*i],P[3*i+1],P[3*i+2]];
  // the pieces the backpack is sewn together from
  const L=new Int32Array(n);for(let i=0;i<n;i++)L[i]=i;const root=i=>{while(L[i]!==i)i=L[i]=L[L[i]];return i;};for(let i=0;i<I.length;i+=3){const a=root(I[i]),b=root(I[i+1]),c=root(I[i+2]),k=min(a,b,c);L[a]=L[b]=L[c]=k;}
  const G=new Map();for(let i=0;i<n;i++){if(Math.round(A.abi[4*i]*255)!==1||P[3*i+2]<.075||P[3*i+1]<.14||P[3*i+1]>.62)continue;const r=root(i);let g=G.get(r);if(!g)G.set(r,g={r,v:[],lo:[9,9,9],hi:[-9,-9,-9]});g.v.push(i);for(let k=0;k<3;k++){const x=P[3*i+k];g.lo[k]=min(g.lo[k],x);g.hi[k]=max(g.hi[k],x);}}
  // of each piece: 0 stays, 1 belongs to the lid, 2 is cut through; the cloth of the lid (3) and of the bag under it (4)
  const big=[],small=[];for(const g of G.values()){const c=[0,1,2].map(k=>(g.lo[k]+g.hi[k])/2),{lo,hi}=g;g.c=c;if(g.v.length<41){small.push(g);continue;}big.push(g);
   g.k=lo[1]>.48&&lo[2]>.125&&hi[2]<.15&&abs(c[0])<.035?5:g.v.length>5000?(lo[1]>.30?3:4):lo[1]<.345&&hi[1]>.44&&lo[1]>.31&&abs(c[0])>.09&&hi[2]<.23&&lo[2]>.115?2:abs(c[0])<.02&&hi[1]>.44&&hi[1]<.46&&hi[0]-lo[0]<.008?2:c[1]>CUT&&abs(c[0])<.1&&c[2]>.15?1:lo[0]>-.053&&hi[0]<.002&&lo[1]>.35&&hi[1]<.4055&&lo[2]>.2395?1:0;}
  const H=new Map(),C=.006,ky=(a,b,c)=>(a+500)*1e6+(b+500)*1e3+c+500,cell=x=>floor(x/C);for(const g of big)if(g.hi[1]>.34)for(const i of g.v){const k=ky(cell(P[3*i]),cell(P[3*i+1]),cell(P[3*i+2]));let l=H.get(k);if(!l)H.set(k,l=[]);l.push(i,g.k);}
  for(const g of small){g.k=0;if(g.hi[1]<.34)continue;let d=1e9;const q=pt(g.v[0]),a=cell(q[0]),b=cell(q[1]),c=cell(q[2]);for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++){const l=H.get(ky(a+x,b+y,c+z));if(l)for(let i=0;i<l.length;i+=2){const e=Math.hypot(P[3*l[i]]-q[0],P[3*l[i]+1]-q[1],P[3*l[i]+2]-q[2]);if(e<d){d=e;g.k=l[i+1];}}}g.k=g.k===1?1:g.k===2||g.k===3?(q[1]>CUT?1:0):0;}
  const kind=new Uint8Array(n);for(const g of G.values())for(const i of g.v)kind[i]=g.k;
  // the new mesh. A point: place, normal, colour + shade, material, does it turn with the lid
  const V=[],X=[],keep=[],col=i=>[0,1,2,3].map(k=>A.col[4*i+k]),mat=i=>[0,1,2,3].map(k=>A.amat[4*i+k]),old=i=>({p:pt(i),n:[A.nrm[3*i],A.nrm[3*i+1],A.nrm[3*i+2]],c:col(i),m:mat(i)});
  const add=(v,l)=>{V.push({...v,l});return V.length-1;},mem=[new Map(),new Map(),new Map()],put=(i,l)=>{let q=mem[l].get(i);if(q===undefined)mem[l].set(i,q=add(old(i),l));return q;},mixV=(a,b,t)=>{const f=(x,y)=>x.map((v,k)=>v+(y[k]-v)*t);return{p:f(a.p,b.p),n:V_.norm(f(a.n,b.n)),c:f(a.c,b.c),m:f(a.m,b.m)};};
  const lin_=[.80,.66,.47,1],LM=[.85,0,.70,0],EDGE=[.40,.22,.13,1],EM=[.62,0,.14,0],under=[],CVL=[.60,.36,.20,1];
  for(let i=0;i<I.length;i+=3){const t=[I[i],I[i+1],I[i+2]],k=kind[t[0]];if(!k){keep.push(...t);continue;}
   /* .f: the strap of the clasp, longer than the lid: it folds back over the outside */
   if(k===1||k===5){X.push(...t.map(v=>put(v,k===5?2:1)));continue;}
   if(k===4){const x=(P[3*t[0]]+P[3*t[1]]+P[3*t[2]])/3,y=(P[3*t[0]+1]+P[3*t[1]+1]+P[3*t[2]+1])/3,z=(P[3*t[0]+2]+P[3*t[1]+2]+P[3*t[2]+2])/3;if(!(abs(x)<.099&&z>.152&&y>.40))keep.push(...t);continue;}
   const up=t.map(v=>P[3*v+1]>=CUT),c=up.filter(Boolean).length;if(!c){keep.push(...t);continue;}
   if(c===3){const q=t.map(v=>put(v,1));X.push(...q);if(k===3)under.push(q);continue;}
   // cut in two along the line
   let o=0;while(up[(o+1)%3]===up[o]||up[(o+2)%3]===up[o])o++;const a=t[o],b=t[(o+1)%3],d=t[(o+2)%3],A_=old(a),cu=v=>{const B=old(v);return mixV(A_,B,(CUT-A_.p[1])/(B.p[1]-A_.p[1]));},e=cu(b),f=cu(d),la=up[o]?1:0,e1=add(e,1),f1=add(f,1),e0=add(e,0),f0=add(f,0),[ea,fa,eb,fb]=la?[e1,f1,e0,f0]:[e0,f0,e1,f1];
   const T1=[put(a,la),ea,fa],B=put(b,1-la),D=put(d,1-la);X.push(...T1,eb,B,D,eb,D,fb);if(k===3){if(la)under.push(T1);else under.push([eb,B,D],[eb,D,fb]);}}
  // the mouth: from the cut edge of the front cloth over a ledge up to the rolled rim, down inside, a dark bottom
  const N=56,ring=(a,b0,b1,y,yb,nn,c,m)=>{const o=V.length;for(let i=0;i<N;i++){const t=i/N*TAU,cx=cos(t),sz=sin(t),e=.62,x=Math.sign(cx)*abs(cx)**e*a,s=Math.sign(sz)*abs(sz)**e,z=s>0?.186+s*b1:.186+s*b0,w=sstep(.176,.156,z),o_=V_.norm([cx/a,0,sz/max(b0,b1)]);V.push({p:[x,mix(y,yb,w),z],n:V_.norm([o_[0]*nn[0],nn[1],o_[2]*nn[0]]),c,m,l:0});}return o;};
  const CV=[.60,.36,.20,.9],CM=[.78,0,.72,0],RM=[.36,.20,.14,.9],IN=[.23,.145,.10,.75],DK=[.10,.06,.045,.5];
  const R=[ring(.109,.034,.0495,.4035,.462,[.4,1],CV,CM),ring(.101,.033,.0370,.412,.464,[.9,.6],CV,CM),ring(.099,.032,.0350,.440,.466,[1,.1],CV,CM),ring(.0995,.032,.0355,.4405,.4665,[1,.1],RM,EM),ring(.0990,.031,.0350,.4465,.469,[.7,.8],RM,EM),ring(.0960,.029,.0315,.4475,.469,[-.5,.9],RM,EM),ring(.0945,.028,.0300,.4430,.464,[-1,.1],RM,EM),ring(.0945,.028,.0300,.4425,.463,[-1,.1],IN,CM),ring(.092,.026,.029,.405,.42,[-1,.2],DK,CM)];
  for(let r=0;r+1<R.length;r++)for(let i=0;i<N;i++){const j=(i+1)%N,a=R[r]+i,b=R[r]+j,c=R[r+1]+j,d=R[r+1]+i;X.push(a,b,c,a,c,d);X.push(a,c,b,a,d,c);}
  const mid=add({p:[0,.408,.186],n:[0,1,0],c:DK,m:CM},0),r=R[R.length-1];for(let i=0;i<N;i++)X.push(mid,r+(i+1)%N,r+i);
  // closed, the lid is pulled round the corners of the bag; open, its sides lie as flat as the rest of it. Seen from the side the lid is a line of its own (radius over the angle round YC, ZC)
  const YC=.400,ZC=.150,NF=48,ref=new Float32Array(NF+1),fi=v=>clamp(Math.atan2(v.p[1]-YC,v.p[2]-ZC)/(PI*.62))*NF,ra=v=>Math.hypot(v.p[1]-YC,v.p[2]-ZC);for(const v of V)if(v.l&&abs(v.p[0])>.060&&abs(v.p[0])<.086){const i=Math.round(fi(v));ref[i]=max(ref[i],ra(v));}for(let i=1;i<=NF;i++)if(!ref[i])ref[i]=ref[i-1];for(let i=NF-1;i>=0;i--)if(!ref[i])ref[i]=ref[i+1];
  for(const v of V){v.x=v.p[0];v.y=v.p[1];v.z=v.p[2];if(!v.l)continue;v.f=v.l===1&&v.p[1]<CUT-.0015;const x=abs(v.p[0]),w=sstep(.080,.092,x)*bend(max(v.p[2],.150+.3*max(0,x-.09)));if(w<=0)continue;const u=fi(v),i=min(NF-1,floor(u)),r=mix(ref[i],ref[i+1],u-i),d=max(0,r-ra(v))*w,k=(ra(v)+d)/max(ra(v),1e-4);v.y=YC+(v.p[1]-YC)*k;v.z=ZC+(v.p[2]-ZC)*k;v.x=Math.sign(v.p[0])*(x+.35*d);}
  // under it a whole sheet of leather, lined, with a piped edge along the three free sides: it carries the cut-out cloth and gives the open lid a clean line. Closed it is drawn in, inside the bag
  const NA=30,NX=22,wd=new Float32Array(NA+1),rr=new Float32Array((NA+1)*(NX+1)).fill(9),au=v=>Math.atan2(v.y-YC,v.z-ZC)/(PI*.50),inn=new Set(under.flat());let a0=9;
  for(const i of inn){const v=V[i],u=au(v);if(u<0||u>1)continue;a0=min(a0,u);const k=Math.round(u*NA);wd[k]=max(wd[k],abs(v.x));}
  for(let k=NA-1;k>=0;k--)if(!wd[k])wd[k]=wd[k+1];for(let k=1;k<=NA;k++)if(!wd[k])wd[k]=wd[k-1];{const w=wd.slice();for(let i=0;i<NA;i++)for(let j=i+1;j<=NA;j++)for(let k=i+1;k<j;k++)wd[k]=max(wd[k],mix(w[i],w[j],(k-i)/(j-i)));}
  for(const i of inn){const v=V[i],u=au(v);if(u<0||u>1)continue;const k=Math.round(u*NA),q=Math.round((v.x/wd[k]*.5+.5)*NX);if(q>=0&&q<=NX)rr[k*(NX+1)+q]=min(rr[k*(NX+1)+q],Math.hypot(v.y-YC,v.z-ZC));}
  {const W=NX+1,t=rr.slice();for(let r=0;r<40;r++){t.set(rr);for(let k=0;k<=NA;k++)for(let q=0;q<W;q++){let s=0,n=0;for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]]){const x=k+a,y=q+b;if(x<0||x>NA||y<0||y>=W)continue;const z=t[x*W+y];if(z<9){s+=z;n++;}}if(n&&(rr[k*W+q]===9||r>25))rr[k*W+q]=s/n;}}}
  // along the lid each strip of it is one even curve (a parabola laid through what was measured)
  {const W=NX+1,c=new Float32Array(NA+1);for(let q=0;q<W;q++){let S_=[0,0,0,0,0],Y=[0,0,0];for(let k=0;k<=NA;k++){const u=k/NA-.5,y=rr[k*W+q];let e=1;for(let i=0;i<5;i++){S_[i]+=e;if(i<3)Y[i]+=e*y;e*=u;}}
    const[A0,,A2,,A4]=S_,d=A0*A4-A2*A2,B=Y[1]/A2,C=(A0*Y[2]-A2*Y[0])/d,A_=(A4*Y[0]-A2*Y[2])/d;for(let k=0;k<=NA;k++){const u=k/NA-.5;c[k]=A_+B*u+C*u*u;}for(let k=0;k<=NA;k++)rr[k*W+q]=mix(c[k],min(c[k],rr[k*W+q]),sstep(.95,.6,abs(q/NX*2-1)));}}
  a0=max(0,a0-.012);const at=(u,x,d)=>{const f=clamp((u-0)*NA,0,NA-1e-3),k=floor(f),g=clamp((x/mix(wd[k],wd[k+1],f-k)*.5+.5)*NX,0,NX-1e-3),q=floor(g),W=NX+1,R=mix(mix(rr[k*W+q],rr[k*W+q+1],g-q),mix(rr[(k+1)*W+q],rr[(k+1)*W+q+1],g-q),f-k)+d,h=u*PI*.5;return[x,YC+R*sin(h),ZC+R*cos(h)];},wide=u=>{const f=clamp(u*NA,0,NA-1e-3),k=floor(f);return mix(wd[k],wd[k+1],f-k)+.0010;};
  // half its width towards the free edge: the corners there are round
  const RC=.024,LR=.092*PI*.5,half=u=>{const s=(u-a0)*LR;return wide(u)-(s<RC?RC-Math.sqrt(max(0,RC*RC-(RC-s)*(RC-s))):0);};
  const pan=(p,n,c,m)=>{const i=add({p,n,c,m},1),v=V[i];v.x=p[0];v.y=p[1];v.z=p[2];const k=.90;v.p=[p[0]*k,YC+(p[1]-YC)*k-.004,ZC+(p[2]-ZC)*k-.004];v.k=1;return i;},U1=1.0,ro=[],ri=[],NU=26,NW=20;
  for(let k=0;k<=NU;k++){const u=a0+(U1-a0)*k/NU,h=u*PI*.5,n=[0,sin(h),cos(h)],a=[],b=[];for(let q=0;q<=NW;q++){const x=(q/NW*2-1)*half(u);a.push(pan(at(u,x,-.0014),n,CVL,LM));b.push(pan(at(u,x,-.0042),V_.mul(n,-1),lin_,LM));}ro.push(a);ri.push(b);}
  for(let k=0;k<NU;k++)for(let q=0;q<NW;q++){const g=(M,f)=>{const a=M[k][q],b=M[k][q+1],c=M[k+1][q+1],d=M[k+1][q];f?X.push(a,b,c,a,c,d):X.push(a,c,b,a,d,c);};g(ro,1);g(ri,0);}
  {const L=[],S7=7,q0=[];for(let k=NU;k>=0;k--){const u=a0+(U1-a0)*(k/NU)**1.6;L.push(at(u,-half(u),-.0028));}const w0=half(a0);for(let q=1;q<12;q++)L.push(at(a0,-w0+2*w0*q/12,-.0028));for(let k=0;k<=NU;k++){const u=a0+(U1-a0)*(k/NU)**1.6;L.push(at(u,half(u),-.0028));}
   L.forEach((p,i)=>{const t=V_.norm(V_.sub(L[min(L.length-1,i+1)],L[max(0,i-1)])),h=Math.atan2(p[1]-YC,p[2]-ZC),n=[0,sin(h),cos(h)],b=V_.norm(V_.cross(t,n)),r=.0036,g=[];for(let k=0;k<S7;k++){const a=k/S7*TAU,d=V_.add(V_.mul(n,cos(a)),V_.mul(b,sin(a)));g.push(pan(V_.mad(p,d,r),d,EDGE,EM));}q0.push(g);if(i)for(let k=0;k<S7;k++){const o=q0[i-1],j=(k+1)%S7;X.push(o[k],o[j],g[j],o[k],g[j],g[k]);X.push(o[k],g[j],o[j],o[k],g[k],g[j]);}});}
  // buffers in the form of skinMesh (27)
  const nv=V.length,D=S.D=new Float32Array(15*nv),st=new Float32Array(11*nv);V.forEach((v,i)=>{D.set([...v.p,...v.n,1/255,0,0,0,1,0,0,0,0],15*i);st.set([...v.p,...v.c,...v.m],11*i);});
  const sk=vbuf(D,gl.DYNAMIC_DRAW),tf=vbuf(nv*36,gl.DYNAMIC_COPY),sb=vbuf(st),ix=new Uint32Array(X),lo=coarse(new Float32Array(V.flatMap(v=>v.p)),ix,.015,i=>V[i].l),fo=gl.createTransformFeedback();gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,fo);gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,tf);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null);
  S.V=V;S.sk=sk;S.mesh={n:nv,sk,fo,vs:vao([[sk,15,[[0,3,0],[1,3,3],[2,4,6],[3,4,10],[4,1,14]]]]),vd:vao([[tf,9,[[0,3,0],[1,3,3],[2,3,6]]],[sb,11,[[3,3,0],[4,4,3],[5,4,7]]]],ibuf(ix)),vl:vao([[tf,9,[[0,3,0]]]],ibuf(lo)),ni:ix.length,nl:lo.length};
  const K=new Uint32Array(keep),b=RID.body;S.k=K;S.body={...b,air:null,ni:K.length,ib:ibuf(K)};
  // the body without the lid: the same points, fewer triangles
  const again=(v,ib)=>{const g=gl,q=[];g.bindVertexArray(v);for(let i=0;i<10;i++)if(g.getVertexAttrib(i,g.VERTEX_ATTRIB_ARRAY_ENABLED)){const k=x=>g.getVertexAttrib(i,x);q.push([i,k(g.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING),k(g.VERTEX_ATTRIB_ARRAY_SIZE),k(g.VERTEX_ATTRIB_ARRAY_TYPE),k(g.VERTEX_ATTRIB_ARRAY_NORMALIZED),k(g.VERTEX_ATTRIB_ARRAY_STRIDE),g.getVertexAttribOffset(i,g.VERTEX_ATTRIB_ARRAY_POINTER)]);}const o=g.createVertexArray();g.bindVertexArray(o);for(const[i,b_,c,t,n_,s,f]of q){g.bindBuffer(g.ARRAY_BUFFER,b_);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,c,t,n_,s,f);}g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bindVertexArray(null);return o;};
  S.body.vd=again(b.vd,S.body.ib);};
 const V_=V;
 S.parts=(list,T)=>{if(!S.k)init();const D=S.D,L=S.V,F_=sstep(.05,1.1,T),fold=sstep(.5,1.8,T);for(let i=0;i<L.length;i++){const v=L[i];if(!v.l)continue;const w=v.l===2?1:bend(v.p[2]);let t=v.l===2?1.35*sstep(.2,1.4,T)/* the grip is pressed down behind the lid */:(T+.30*F_*sstep(0,.10,v.p[0]))*w,y=mix(v.p[1],v.y,F_),z=mix(v.p[2],v.z,F_);
   if(v.l===2)[y,z]=turn(y,z,t,.480,.1375);else{if(v.f)[y,z]=turn(y,z,2.75*fold,CUT,.247);[y,z]=rot(y,z,t);z-=.020*F_*w;if(v.f)t+=2.75*fold;}const c=cos(t),s=sin(t),o=15*i;D[o]=mix(v.p[0],v.x,F_);D[o+1]=y;D[o+2]=z;D[o+4]=v.n[1]*c+v.n[2]*s;D[o+5]=v.n[2]*c-v.n[1]*s;}
  gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,S.sk);gl.bufferSubData(gl.ARRAY_BUFFER,0,D);gl.bindBuffer(gl.ARRAY_BUFFER,null);return[...list.map(p=>p===RID.body?S.body:p),S.mesh];};
 return S;})();
