// ---------- hands whose every finger moves by itself (39p_letter.js: she takes off her bag, opens it, draws out the letter and gives it away) ----------
// The open hand of the girl, turned only at its joints; nothing gets shorter. In the frame of the hand, millimetres from the wrist: a along it, b out of the palm, c towards the index finger (the left hand is the mirror image of the right one).
// A pose is 21 numbers, degrees: index finger, middle, ring, little finger: bend at the knuckle, at the middle and at the last joint, spread towards the index finger | thumb: turned before the palm, laid to the index finger, bend at its two joints, pressed down on the fingers.
//  FINGERS.mesh(side, {k: pose, flat})   flat, if a sheet of paper is held: {n, d, w}: its plane n·x = d; fingers stay below it, the thumb above
//  FINGERS.fk(pose)   where joints and tips are: {f: [[knuckle, joint, joint, tip] x 4], t: [root, joint, joint, tip]}
const FINGERS=(()=>{
 // from the little finger to the index finger: middle at the knuckles (c), joints along a, tip
 const F=[[-29,[72,84,92],103],[-14,[72,90,104],120],[2,[72,94,112],133],[24,[74,94,112],134]],EDGE=[-21.5,-5,12],TH=[[26,28,33],[50,34,44],[67,41,54],[81,46,63]],TD=V.norm([.84,.28,.46]),r=PI/180;
 const PAD=(()=>{const q=[.30,.42,-.85];return V.norm(V.mad(q,TD,-V.dot(q,TD)));})(),TX=V.cross(TD,PAD),S={};
 const rotA=(v,ax,t)=>{const c=Math.cos(t),s=Math.sin(t),d=V.dot(ax,v)*(1-c),x=V.cross(ax,v);return[v[0]*c+x[0]*s+ax[0]*d,v[1]*c+x[1]*s+ax[1]*d,v[2]*c+x[2]*s+ax[2]*d];};
 const cls=c=>c<EDGE[0]?0:c<EDGE[1]?1:c<EDGE[2]?2:3,thumb=p=>sstep(18,27,p[1])*sstep(26,33,p[2])*sstep(18,30,p[0]);
 let base=null;
 const init=s=>{const m=parseMesh('rider_arm'+s+'o.bm'),A=m.attr,n=m.n,h=RIGDATA['ha'+s],W=RIGDATA['wr'+s],L=[],loc=(x,y,z)=>[h[0]*x+h[1]*y+h[2]*z,h[4]*x+h[5]*y+h[6]*z,h[8]*x+h[9]*y+h[10]*z],D=weave(n,[[A.pos,3],[A.nrm,3],[A.abi,4],[A.aw,4],[new Float32Array(n),1]]);
  for(let i=0;i<n;i++){const p=loc(A.pos[3*i]-W[0],A.pos[3*i+1]-W[1],A.pos[3*i+2]-W[2]).map(x=>x*1e3);if(p[0]>14)L.push({i,p,n:loc(A.nrm[3*i],A.nrm[3*i+1],A.nrm[3*i+2])});}
  if(!base)base=F.map((f,q)=>[...f[1],f[2]-5].map(a=>{let u=0,k=1e-6;for(const v of L)if(abs(v.p[0]-a)<4&&cls(v.p[2])===q&&thumb(v.p)<.1){u+=v.p[1];k++;}return u/k;}));
  for(const v of L){const p=v.p;v.t=thumb(p);v.w=[0,1,2,3].map(q=>{const hard=cls(p[2])===q?1:0,x=clamp(p[2],F[0][0],F[3][0]);let j=0;while(j<2&&x>F[j+1][0])j++;const u=(x-F[j][0])/(F[j+1][0]-F[j][0]),soft=q===j?1-u:q===j+1?u:0;return mix(soft,hard,sstep(74,85,p[0]))*(1-v.t);});}
  return{D,L,h,W,mesh:skinMesh('rider_arm'+s+'o'),key:''};};
 // a point (rest place p, weights) and its normal, moved
 const move=(p,n,w,t,k)=>{let q=p,m=n;if(t>.001){// thumb: last joint first
   let g=k[19]*r*t*sstep(-7,7,V.dot(V.sub(p,TH[2]),TD));if(g){q=V.add(TH[2],rotA(V.sub(q,TH[2]),TX,g));m=rotA(m,TX,g);}
   g=k[18]*r*t*sstep(-9,9,V.dot(V.sub(p,TH[1]),TD));if(g){q=V.add(TH[1],rotA(V.sub(q,TH[1]),TX,g));m=rotA(m,TX,g);}
   const e=t*sstep(18,42,p[0]);g=-k[17]*r*e;q=V.add(TH[0],rotA(V.sub(q,TH[0]),[0,-1,0],g));m=rotA(m,[0,-1,0],g);g=k[16]*r*e;q=V.add(TH[0],rotA(V.sub(q,TH[0]),[-1,0,0],g));m=rotA(m,[-1,0,0],g);g=-k[20]*r*e;q=V.add(TH[0],rotA(V.sub(q,TH[0]),[0,0,1],g));m=rotA(m,[0,0,1],g);if(t>.999)return[q,m];}
  const o=1-t;for(let j=2;j>=0;j--){let g=0,A=0,B=0;for(let i=0;i<4;i++){if(!w[i])continue;const f=F[i][1][j];g+=w[i]*k[4*(3-i)+j]*sstep(f-8,f+8,p[0]);A+=w[i]*f;B+=w[i]*base[i][j];}if(!g)continue;g*=r;A/=o;B/=o;const c=Math.cos(g),s=Math.sin(g),a=q[0]-A,b=q[1]-B;q=[A+a*c-b*s,B+a*s+b*c,q[2]];m=[m[0]*c-m[1]*s,m[0]*s+m[1]*c,m[2]];}
  {let g=0,C=0;for(let i=0;i<4;i++){g+=w[i]*k[4*(3-i)+3];C+=w[i]*F[i][0];}g*=r*sstep(60,80,p[0]);if(g){C/=o;const c=Math.cos(g),s=Math.sin(g),a=q[0]-72,d=q[2]-C;q=[72+a*c-d*s,q[1],C+a*s+d*c];m=[m[0]*c-m[2]*s,m[1],m[0]*s+m[2]*c];}}
  return[q,m];};
 const E={F,TH};
 E.fk=k=>{if(!base)S.R||=init('R');const f=[3,2,1,0].map(i=>{const w=[0,0,0,0];w[i]=1;return[...F[i][1],F[i][2]].map((a,j)=>move([a+(j<3?0:0),base[i][j],F[i][0]],[0,1,0],w,0,k)[0]);});return{f,t:TH.map(p=>move(p,PAD,[0,0,0,0],1,k)[0]),pad:move(TH[3],PAD,[0,0,0,0],1,k)[1]};};
 E.mesh=(s,{k,flat})=>{const Q=S[s]||=init(s),key=k.map(x=>x.toFixed(2)).join()+(flat?flat.n.concat(flat.d,flat.w).map(x=>x.toFixed(3)).join():'');if(Q.key===key)return Q.mesh;Q.key=key;const{h,W,D}=Q;
  for(const v of Q.L){let[q,m]=move(v.p,v.n,v.w,v.t,k);
   if(flat&&flat.w>0&&v.p[0]>60){const e=V.dot(flat.n,q)-flat.d,x=v.t>.5?.4-e:-.4-e;if(v.t>.5?x>0:x<0)q=V.mad(q,flat.n,x*flat.w);}
   const i=15*v.i;for(let e=0;e<3;e++){D[i+e]=W[e]+(h[e]*q[0]+h[4+e]*q[1]+h[8+e]*q[2])*1e-3;D[i+3+e]=h[e]*m[0]+h[4+e]*m[1]+h[8+e]*m[2];}}
  gl.bindVertexArray(null);gl.bindBuffer(gl.ARRAY_BUFFER,Q.mesh.sk);gl.bufferSubData(gl.ARRAY_BUFFER,0,D);gl.bindBuffer(gl.ARRAY_BUFFER,null);return Q.mesh;};
 return E;})();
