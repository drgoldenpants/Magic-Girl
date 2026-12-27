// ---------- her backpack by itself (the one flight only: she takes it off and draws the letter out of it, 39p_letter.js) ----------
// The backpack is part of the mesh of her body. While it.P.bagX is there, bag, shoulder straps and belt are cut out of that mesh and drawn apart: the bag with a place of its own, the straps bent along two ribbons, the belt closed behind her back.
// Its lid (the front cloth above the pockets, with clasp, label and cords) turns round the seam at her back; below it lie the mouth of the bag, its lining and the edge of the lid. Worn and closed nothing is changed: it looks exactly as it always does.
//  bagX: {M: place of the bag in her space (from the rest space of her body), lid: how far the lid is turned, radians, L, R: the two ribbons (SATCHEL.rest: places left and right edge, 34 times 6 numbers, rest space of her body), belt: 0 on the bag .. 1 closed}
//  SATCHEL.lip(turn, x)   where the lower edge of the lid is then (space of the bag)     SATCHEL.swing(...)   how the straps fall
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
   g.k=lo[1]>.48&&lo[2]>.125&&hi[2]<.15&&abs(c[0])<.035?5:g.v.length>5000?(lo[1]>.30?3:4):lo[1]<.345&&hi[1]>.44&&lo[1]>.31&&abs(c[0])>.09&&hi[2]<.23&&lo[2]>.115?2:abs(c[0])<.02&&hi[1]>.44&&hi[1]<.46&&hi[0]-lo[0]<.008?2:c[1]>CUT&&abs(c[0])<.1&&c[2]>.15?1:0;}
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
  const N=56,ring=(a,b0,b1,y,yb,nn,c,m)=>{const o=V.length;for(let i=0;i<N;i++){const t=i/N*TAU,cx=cos(t),sz=sin(t),e=.62,x=Math.sign(cx)*abs(cx)**e*a,s=Math.sign(sz)*abs(sz)**e,z=s>0?.186+s*b1:.186+s*b0,w=sstep(.176,.156,z),o_=V_.norm([cx/a,0,sz/max(b0,b1)]);V.push({p:[x,mix(y,yb,w),z],n:V_.norm([o_[0]*nn[0],nn[1],o_[2]*nn[0]]),c,m,l:0,o:s>0?s*b1:0});}return o;};
  const CV=[.60,.36,.20,.9],CM=[.78,0,.72,0],RM=[.36,.20,.14,.9],IN=[.23,.145,.10,.75],DK=[.10,.06,.045,.5];
  const R=[ring(.109,.034,.0495,.4035,.462,[.4,1],CV,CM),ring(.101,.033,.0370,.412,.464,[.9,.6],CV,CM),ring(.099,.032,.0350,.440,.466,[1,.1],CV,CM),ring(.0995,.032,.0355,.4405,.4665,[1,.1],RM,EM),ring(.0990,.031,.0350,.4465,.469,[.7,.8],RM,EM),ring(.0960,.029,.0315,.4475,.469,[-.5,.9],RM,EM),ring(.0945,.028,.0300,.4430,.464,[-1,.1],RM,EM),ring(.0945,.028,.0300,.4425,.463,[-1,.1],IN,CM),ring(.092,.026,.029,.405,.42,[-1,.2],DK,CM),ring(.090,.025,.028,.262,.262,[-1,.2],[.045,.028,.022,.35],CM)];
  for(let r=0;r+1<R.length;r++)for(let i=0;i<N;i++){const j=(i+1)%N,a=R[r]+i,b=R[r]+j,c=R[r+1]+j,d=R[r+1]+i;X.push(a,b,c,a,c,d);X.push(a,c,b,a,d,c);}
  const mid=add({p:[0,.262,.186],n:[0,1,0],c:[.045,.028,.022,.35],m:CM},0),r=R[R.length-1];for(let i=0;i<N;i++)X.push(mid,r+(i+1)%N,r+i);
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
  {const m=meshOf(V,X,23,gl.DYNAMIC_DRAW,i=>V[i].l);S.V=V;S.D=m.D;S.sk=m.sk;S.mesh=m;}
  // what is left belongs to her body, to the bag, to one of the straps or to the belt: piece by piece, by how near it lies to their middle lines (23_band_data.js)
  const all=new Map();for(let i=0;i<n;i++){if(Math.round(A.abi[4*i]*255)!==1)continue;const r=root(i);let g=all.get(r);if(!g)all.set(r,g={v:[],hz:-9,d:[0,0,0]});g.v.push(i);g.hz=max(g.hz,P[3*i+2]);}
  const near=(p,b)=>{let d=9;for(let k=1;k<b.length;k++){const a=b[k-1].slice(0,3),e=V_.sub(b[k].slice(0,3),a),q=V_.sub(p,a),t=clamp(V_.dot(q,e)/V_.dot(e,e));d=min(d,V_.len(V_.mad(q,e,-t)));}return d;},part=new Uint8Array(n);/* 0 body, 1 bag, 2, 3 straps, 4 belt */
  for(const g of all.values()){const st=max(1,floor(g.v.length/40));let c=0;for(let i=0;i<g.v.length;i+=st){c++;for(let k=0;k<3;k++)g.d[k]+=near(pt(g.v[i]),BANDDATA[k]);}const d=g.d.map(x=>x/c),k=d[0]<d[1]?(d[0]<d[2]?0:2):d[1]<d[2]?1:2,o=d[k]<(k===2?.030:.021)&&g.hz<.160?k+2:g.hz>.095?1:0;for(const i of g.v)part[i]=o;}
  const lists=[[],[],[],[],[]];for(let i=0;i<keep.length;i+=3)lists[part[keep[i]]].push(keep[i],keep[i+1],keep[i+2]);
  const K=new Uint32Array(lists[0]),b=RID.body;S.k=K;S.body={...b,air:null,ni:K.length,ib:ibuf(K)};
  // a mesh of some of the triangles, its points moving with one bone; own: the points by themselves
  const cut=(L,bone)=>{const m=new Map(),P_=[],ix=L.map(v=>{let q=m.get(v);if(q===undefined){m.set(v,q=P_.length);P_.push(old(v));}return q;});return{P:P_,...meshOf(P_,ix,bone,gl.DYNAMIC_DRAW)};};
  S.bag=cut(lists[1],23);S.band=cut([...lists[2],...lists[3],...lists[4]],1);
  {const F=S.REST=BANDDATA.map(ribbon),k=new Map();[[lists[2],0],[lists[3],1],[lists[4],2]].forEach(([l,j])=>{for(const v of l)k.set(v,j);});let q=0;const seen=new Set(),W=[];for(const v of[...lists[2],...lists[3],...lists[4]]){if(seen.has(v))continue;seen.add(v);const j=k.get(v),o=S.band.P[q];W.push({i:q,j,...seat(F[j],o.p,o.n)});q++;}S.W=W;S.BELT=belt(F[2]);}
  // the body without the lid: the same points, fewer triangles
  const again=(v,ib)=>{const g=gl,q=[];g.bindVertexArray(v);for(let i=0;i<10;i++)if(g.getVertexAttrib(i,g.VERTEX_ATTRIB_ARRAY_ENABLED)){const k=x=>g.getVertexAttrib(i,x);q.push([i,k(g.VERTEX_ATTRIB_ARRAY_BUFFER_BINDING),k(g.VERTEX_ATTRIB_ARRAY_SIZE),k(g.VERTEX_ATTRIB_ARRAY_TYPE),k(g.VERTEX_ATTRIB_ARRAY_NORMALIZED),k(g.VERTEX_ATTRIB_ARRAY_STRIDE),g.getVertexAttribOffset(i,g.VERTEX_ATTRIB_ARRAY_POINTER)]);}const o=g.createVertexArray();g.bindVertexArray(o);for(const[i,b_,c,t,n_,s,f]of q){g.bindBuffer(g.ARRAY_BUFFER,b_);g.enableVertexAttribArray(i);g.vertexAttribPointer(i,c,t,n_,s,f);}g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,ib);g.bindVertexArray(null);return o;};
  S.body.vd=again(b.vd,S.body.ib);};

 const V_=V;
 const meshOf=(L,ix_,bone,use,grp)=>{const nv=L.length,D=new Float32Array(15*nv),st=new Float32Array(11*nv);L.forEach((v,i)=>{D.set([...v.p,...v.n,bone/255,0,0,0,1,0,0,0,0],15*i);st.set([...v.p,...v.c,...v.m],11*i);});
  const sk=vbuf(D,use),tf=vbuf(nv*36,gl.DYNAMIC_COPY),sb=vbuf(st),ix=new Uint32Array(ix_),lo=coarse(new Float32Array(L.flatMap(v=>v.p)),ix,.015,grp),fo=gl.createTransformFeedback();gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,fo);gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,tf);gl.bindTransformFeedback(gl.TRANSFORM_FEEDBACK,null);
  return{D,n:nv,sk,fo,vs:vao([[sk,15,[[0,3,0],[1,3,3],[2,4,6],[3,4,10],[4,1,14]]]]),vd:vao([[tf,9,[[0,3,0],[1,3,3],[2,3,6]]],[sb,11,[[3,3,0],[4,4,3],[5,4,7]]]],ibuf(ix)),vl:vao([[tf,9,[[0,3,0]]]],ibuf(lo)),ni:ix.length,nl:lo.length};};
 // ---- ribbons: a row of cross pieces (left edge, right edge). at(R, s): middle, along, across, outwards at s (0 .. pieces - 1)
 const HW=.018,ribbon=b=>{const n=b.length,o=new Float32Array(6*n);b.forEach((q,i)=>{const a=b[max(0,i-1)],c=b[min(n-1,i+1)],t=V_.norm(V_.sub(c.slice(0,3),a.slice(0,3))),x=V_.norm(V_.cross(q.slice(3,6),t));for(let k=0;k<3;k++){o[6*i+k]=q[k]-HW*x[k];o[6*i+3+k]=q[k]+HW*x[k];}});return o;};
 const at=(R,s)=>{const n=R.length/6,i=clamp(floor(s),0,n-2),u=s-i,v=clamp(u),C=k=>{k=clamp(k,0,n-1);return[(R[6*k]+R[6*k+3])/2,(R[6*k+1]+R[6*k+4])/2,(R[6*k+2]+R[6*k+5])/2];},B=k=>{k=clamp(k,0,n-1);return[R[6*k+3]-R[6*k],R[6*k+4]-R[6*k+1],R[6*k+5]-R[6*k+2]];},p0=C(i-1),p1=C(i),p2=C(i+1),p3=C(i+2),c=[0,0,0],t=[0,0,0];
  for(let k=0;k<3;k++){const m1=(p2[k]-(i>0?p0[k]:p1[k]))*(i>0?.5:1),m2=((i<n-2?p3[k]:p2[k])-p1[k])*(i<n-2?.5:1),v2=v*v,v3=v2*v;c[k]=(2*v3-3*v2+1)*p1[k]+(v3-2*v2+v)*m1+(3*v2-2*v3)*p2[k]+(v3-v2)*m2;t[k]=(6*v2-6*v)*p1[k]+(3*v2-4*v+1)*m1+(6*v-6*v2)*p2[k]+(3*v2-2*v)*m2;}
  if(u!==v)c.forEach((_,k)=>c[k]+=t[k]*(u-v));const T=V_.norm(t),b=V_.mix(B(i),B(i+1),v),x=V_.norm(V_.mad(b,T,-V_.dot(b,T)));return{c,t:T,x,n:V_.cross(T,x)};};
 const seat=(R,p,nn)=>{const n=R.length/6;let bs=0,bd=9;const d=s=>{const q=at(R,s);return V_.len(V_.sub(p,q.c));};for(let s=0;s<=n-1;s+=.25){const e=d(s);if(e<bd){bd=e;bs=s;}}for(let h=.125;h>.002;h/=2)for(const e of[bs-h,bs+h])if(e>=0&&e<=n-1&&d(e)<bd){bd=d(e);bs=e;}const q=at(R,bs),e=V_.sub(p,q.c);return{s:bs,o:[V_.dot(e,q.t),V_.dot(e,q.x),V_.dot(e,q.n)],m:[V_.dot(nn,q.t),V_.dot(nn,q.x),V_.dot(nn,q.n)]};};
 // the belt closed behind her: its two ends, which went to the bag, lie on the back of the dress
 const belt=R=>{const o=R.slice(),n=R.length/6,A=10,back=u=>{const w=u*PI/2,x=.0985*cos(w),z=.016+.104*sin(w)**.8;return[x,.232+.004*sin(w),z];};for(const g of[1,-1])for(let k=0;k<=A;k++){const i=g>0?A-k:n-1-A+k,u=k/A*1.02,p=back(u),q=back(u+.01),t=V_.norm(V_.sub(q,p)),up=[0,1,0],y=V_.norm(V_.mad(up,t,-V_.dot(up,t)));const w=sstep(0,3,k);for(const s of[-1,1]){const e=V_.mad([p[0]*g,p[1],p[2]],y,0),h=s*HW*(R[6*i+4]>R[6*i+1]?1:-1);const Q=[e[0],e[1]+h,e[2]];for(let c=0;c<3;c++){const j=6*i+(s>0?3:0)+c;o[j]=mix(R[j],Q[c],w);}}}return o;};
 S.at=at;S.rest=()=>{if(!S.k)init();return S.REST;};
 S.parts=(list,Q)=>{if(!S.k)init();bands(Q);const T=Q.lid||0,OP=.40*sstep(.5,1.7,T);const D=S.D,L=S.V,F_=sstep(.05,1.1,T),fold=sstep(.5,1.8,T);for(let i=0;i<L.length;i++){const v=L[i];if(!v.l){/* open, the mouth stands wider */if(v.o)D[15*i+2]=v.p[2]+v.o*OP;continue;}const w=v.l===2?1:bend(v.p[2]);let t=v.l===2?1.35*sstep(.2,1.4,T)/* the grip is pressed down behind the lid */:(T+.30*F_*sstep(0,.10,v.p[0]))*w,y=mix(v.p[1],v.y,F_),z=mix(v.p[2],v.z,F_);
   if(v.l===2)[y,z]=turn(y,z,t,.480,.1375);else{if(v.f)[y,z]=turn(y,z,2.75*fold,CUT,.247);[y,z]=rot(y,z,t);z-=.020*F_*w;if(v.f)t+=2.75*fold;}const c=cos(t),s=sin(t),o=15*i;D[o]=mix(v.p[0],v.x,F_);D[o+1]=y;D[o+2]=z;D[o+4]=v.n[1]*c+v.n[2]*s;D[o+5]=v.n[2]*c-v.n[1]*s;}
  gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,S.sk);gl.bufferSubData(gl.ARRAY_BUFFER,0,D);gl.bindBuffer(gl.ARRAY_BUFFER,null);return[...list.map(p=>p===RID.body?S.body:p),S.bag,S.band,S.mesh];};
 const bands=Q=>{const R=[Q.L||S.REST[0],Q.R||S.REST[1],S.REST[2]];if(Q.belt>0){const a=S.REST[2],b=S.BELT,o=new Float32Array(a.length);for(let i=0;i<o.length;i++)o[i]=mix(a[i],b[i],Q.belt);R[2]=o;}const D=S.band.D;for(const w of S.W){const q=at(R[w.j],w.s),i=15*w.i;for(let k=0;k<3;k++){D[i+k]=q.c[k]+q.t[k]*w.o[0]+q.x[k]*w.o[1]+q.n[k]*w.o[2];D[i+3+k]=q.t[k]*w.m[0]+q.x[k]*w.m[1]+q.n[k]*w.m[2];}}
  gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,S.band.sk);gl.bufferSubData(gl.ARRAY_BUFFER,0,D);gl.bindBuffer(gl.ARRAY_BUFFER,null);};
 return S;})();
// how the two shoulder straps fall while she takes the bag off and puts it on again: cloth of 34 cross pieces each, reckoned once from picture a to picture b, eight steps a picture, the same every time.
//  now(p): {T: trunk, M: bag, arm: {L, R}: shoulder, elbow, wrist, finger tips; slip: how far the left strap has slid down that arm, 0 shoulder .. 3 finger tips, w: how firmly it lies on it}, all in her space
//  gives back p -> {L, R}, ribbons in the rest space of her body (SATCHEL.parts)
SATCHEL.swing=(a,b,now)=>{const R0=SATCHEL.rest(),N=34,ST=8,n=b-a+1,out=[0,1].map(()=>new Float32Array(n*6*N)),HW=.018;
 const G=R0.slice(0,2).map((r,j)=>{const C=[];/* pieces of the ladder: along, across, slanting; and a little stiffness over two steps */const d=(x,y)=>Math.hypot(r[3*x]-r[3*y],r[3*x+1]-r[3*y+1],r[3*x+2]-r[3*y+2]);for(let i=0;i<N;i++){C.push([2*i,2*i+1,d(2*i,2*i+1),1,0]);if(i+1<N)for(const[x,y,k]of[[2*i,2*i+2,1],[2*i+1,2*i+3,1],[2*i,2*i+3,.6],[2*i+1,2*i+2,.6]])C.push([x,y,d(x,y),k,0]);if(i+2<N)for(const s of[0,1])C.push([2*i+s,2*i+4+s,.020*2+.92*(d(2*i+s,2*i+4+s)-.040),.10,1]);}return C;});
 let q=now(a);const X=R0.slice(0,2).map(r=>{const o=new Float32Array(r.length);for(let i=0;i<r.length;i+=3)o.set(M.pt(q.T,[r[i],r[i+1],r[i+2]]),i);return o;}),O=X.map(x=>x.slice());
 const put=(k)=>{const I=M.invRigid(q.T);X.forEach((x,j)=>{for(let i=0;i<x.length;i+=3)out[j].set(M.pt(I,[x[i],x[i+1],x[i+2]]),k*6*N+i);});};put(0);
 const h=1/(30*ST);
 for(let k=1;k<n;k++){for(let s=1;s<=ST;s++){q=now(a+k-1+s/ST);const{T,M:B,arm,slip,w,low=-1}=q,IT=M.invRigid(T),IB=M.invRigid(B);
   X.forEach((x,j)=>{const r=R0[j],o=O[j],A=j?arm.R:arm.L;for(let i=0;i<x.length;i++){const v=(x[i]-o[i])*.965,g=i%3===1?-7.5:i%3===2?5:0;o[i]=x[i];x[i]+=clamp(v,-.02,.02)+g*h*h;}
    // the ring of the left strap round the arm it slides down
    const ring=j?null:(()=>{const u=clamp(slip,0,3),e=min(2,floor(u)),c=V.mix(A[e],A[e+1],u-e),d=V.norm(V.sub(A[min(3,e+1)],A[e])),bk=V.norm(V.cross(d,[-1,0,0])),up=V.norm(V.cross(bk,d));const y=up[1]<0?-1:1;return{c,d,bk:V.mul(bk,bk[2]<0?-1:1),up:V.mul(up,y)};})();
    for(let it=0;it<10;it++){
     for(const[p,z,l,f,only]of G[j]){const a3=3*p,b3=3*z,dx=x[b3]-x[a3],dy=x[b3+1]-x[a3+1],dz=x[b3+2]-x[a3+2],L=Math.hypot(dx,dy,dz)+1e-9;if(only&&L>l)continue;const m=.5*f*(L-l)/L;x[a3]+=dx*m;x[a3+1]+=dy*m;x[a3+2]+=dz*m;x[b3]-=dx*m;x[b3+1]-=dy*m;x[b3+2]-=dz*m;}
     for(let i=0;i<2*N;i++){const c=i>>1,z=3*i,rp=[r[z],r[z+1],r[z+2]];let t=null,f=0;if(c<2||c>N-3){t=M.pt(B,rp);f=1;}else if(c>4&&c<13){const e=1-abs(c-8.5)/5;if(j){t=M.pt(T,rp);f=.35*e;}else if(w>0){const g=sstep(0,.45,slip),fi=(c-8.5)/4*1.5,Rr=slip>1.9?.030:.050,s=i&1?1:-1,q_=V.mad(V.mad(V.mad(ring.c,ring.up,Rr*cos(fi)),ring.bk,-Rr*sin(fi)),ring.d,-s*HW*.9);t=V.mix(M.pt(T,rp),q_,g);f=.45*e*w;}}
      if(t)for(let e=0;e<3;e++)x[z+e]+=(t[e]-x[z+e])*f;if(f===1)continue;
      // her trunk, her arms and the bag are in the way
      let P=M.pt(IT,[x[z],x[z+1],x[z+2]]);if(P[1]>.08&&P[1]<.52){const ex=.101,ez=.081+.024*sstep(.42,.22,P[1]),e=Math.hypot(P[0]/ex,(P[2]-.004)/ez);if(e<1&&e>.05&&P[1]<.50){P[0]/=e;P[2]=.004+(P[2]-.004)/e;x.set(M.pt(T,P),z);}}
      if(P[1]<low){P[1]=low;x.set(M.pt(T,P),z);}
      {const c0=clamp((P[0]+.10)/.20),d=[P[0]-(-.10+.20*c0),P[1]-.502,P[2]+.006],l=V.len(d);if(l<.058&&l>1e-4){P=V.add(P,V.mul(d,.058/l-1));x.set(M.pt(T,P),z);}}
      for(let e=0;e<2;e++){const p0=A[e],p1=A[e+1],D=V.sub(p1,p0),v=V.sub([x[z],x[z+1],x[z+2]],p0),c0=clamp(V.dot(v,D)/V.dot(D,D)),d=V.mad(v,D,-c0),l=V.len(d),R=j?(e?.040+.026*sstep(.5,.1,c0):.066):e?.036:.050;if(l<R&&l>1e-4)for(let y=0;y<3;y++)x[z+y]+=d[y]*(R/l-1);}
      if(c>3&&c<N-4){const b=M.pt(IB,[x[z],x[z+1],x[z+2]]),lo=[-.118,.205,.106],hi=[.118,.49,.254];if(b.every((v,y)=>v>lo[y]&&v<hi[y])){let bi=0,bd=9;for(let y=0;y<3;y++)for(const g of[0,1]){const d=g?hi[y]-b[y]:b[y]-lo[y];if(d<bd){bd=d;bi=2*y+g;}}b[bi>>1]=bi&1?hi[bi>>1]:lo[bi>>1];x.set(M.pt(B,b),z);}}}}});}
  put(k);}
 return p=>{const u=clamp(p-a,0,n-1),i=min(n-2,floor(u)),t=u-i;return{L:0,R:0,...Object.fromEntries(['L','R'].map((s,j)=>{const o=new Float32Array(6*N),x=i*6*N;for(let e=0;e<o.length;e++)o[e]=mix(out[j][x+e],out[j][x+6*N+e],t);return[s,o];}))};};};
