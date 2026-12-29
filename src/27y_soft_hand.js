// ---------- a hand at rest: the open right hand with its fingers a little closed and side by side, the thumb beside them. Only turned at the joints, nothing gets shorter. k: 0 the open hand as it is .. 1 quite at rest ----------
// Used where a pose says handR.soft (the landing and the goodbye). In the frame of the hand: a along it, b out of the palm, c towards the index finger, millimetres from the wrist.
const SOFTHAND={
 // fingers from the little one to the index finger: middle of the finger at the knuckles (c), turn that brings them side by side, bend at the three joints (degrees), joints along a
 F:[[-27,11,[4,4,3],[72,84,91]],[-14,5,[9,9,6],[72,90,103]],[1,-2,[13,13,8],[72,94,111]],[21,-11,[17,16,9],[74,94,111]]],EDGE:[-21.8,-5.2,14.3],
 init(){const m=parseMesh('rider_armRo.bm'),A=m.attr,n=m.n,J=RIGDATA,h=J.haR,W=J.wrR,L=[],loc=(x,y,z)=>[h[0]*x+h[1]*y+h[2]*z,h[4]*x+h[5]*y+h[6]*z,h[8]*x+h[9]*y+h[10]*z];
  const D=weave(n,[[A.pos,3],[A.nrm,3],[A.abi,4],[A.aw,4],[new Float32Array(n),1]]);for(let i=0;i<n;i++){const p=loc(A.pos[3*i]-W[0],A.pos[3*i+1]-W[1],A.pos[3*i+2]-W[2]).map(x=>x*1000);if(p[0]>14)L.push({i,p,n:loc(A.nrm[3*i],A.nrm[3*i+1],A.nrm[3*i+2])});}
  const cls=c=>c<this.EDGE[0]?0:c<this.EDGE[1]?1:c<this.EDGE[2]?2:3,thumb=p=>{const o=15*sstep(62,74,p[0]);return sstep(18,27,p[1])*sstep(26+o,33+o,p[2])*sstep(18,30,p[0]);}/* beside the fingers it stands further out: the tip of the index finger is no thumb */;
  // the middle of each finger at its joints
  this.b=this.F.map((f,q)=>f[3].map(a=>{let s=0,k=1e-6;for(const v of L)if(abs(v.p[0]-a)<4&&cls(v.p[2])===q&&thumb(v.p)<.1){s+=v.p[1];k++;}return s/k;}));
  for(const v of L){const p=v.p;v.t=thumb(p);v.w=[0,1,2,3].map(q=>{const hard=cls(p[2])===q?1:0,C=this.F.map(f=>f[0]),x=clamp(p[2],C[0],C[3]);let j=0;while(j<2&&x>C[j+1])j++;const u=(x-C[j])/(C[j+1]-C[j]),soft=q===j?1-u:q===j+1?u:0;return mix(soft,hard,sstep(76,86,p[0]))*(1-v.t);});}
  return{D,L,mesh:skinMesh('rider_armRo'),k:-1};},
 mesh(k){const S=this.S||=this.init();if(abs(S.k-k)<1e-4)return S.mesh;S.k=k;const kt=k;/* less than 0: the fingers stretch beyond the easy bend they have in the mesh and open like a fan: her wave */const h=RIGDATA.haR,W=RIGDATA.wrR,r=rad(1);
  for(const v of S.L){let[a,b,c]=v.p,[x,y,z]=v.n;
   if(v.t>0){const t=-27*r*max(kt,-.45)*v.t*sstep(20,44,a),o=Math.cos(t),s=Math.sin(t),da=a-22,dc=c-36;a=22+da*o-dc*s;c=36+da*s+dc*o;[x,z]=[x*o-z*s,x*s+z*o];}
   // from the last joint to the first, so each turns with those behind it
   for(let j=2;j>=0;j--){let t=0,A=0,B=0;for(let q=0;q<4;q++){const w=v.w[q],f=this.F[q];t+=w*f[2][j]*sstep(f[3][j]-8,f[3][j]+8,v.p[0]);A+=w*f[3][j];B+=w*this.b[q][j];}if(t<=0)continue;const m=1-v.t;A/=m;B/=m;t*=r*k;const o=Math.cos(t),s=Math.sin(t),da=a-A,db=b-B;a=A+da*o-db*s;b=B+da*s+db*o;[x,y]=[x*o-y*s,x*s+y*o];}
   {let t=0,C=0;for(let q=0;q<4;q++){t+=v.w[q]*this.F[q][1];C+=v.w[q]*this.F[q][0];}t*=r*kt*sstep(62,80,v.p[0]);if(t){C/=1-v.t;const o=Math.cos(t),s=Math.sin(t),da=a-71,dc=c-C;a=71+da*o-dc*s;c=C+da*s+dc*o;[x,z]=[x*o-z*s,x*s+z*o];}}
   const i=15*v.i,D=S.D;a/=1e3;b/=1e3;c/=1e3;for(let e=0;e<3;e++){D[i+e]=W[e]+h[e]*a+h[4+e]*b+h[8+e]*c;D[i+3+e]=h[e]*x+h[4+e]*y+h[8+e]*z;}}
  gl.bindBuffer(gl.ARRAY_BUFFER,S.mesh.sk);gl.bufferSubData(gl.ARRAY_BUFFER,0,S.D);gl.bindBuffer(gl.ARRAY_BUFFER,null);return S.mesh;}};
