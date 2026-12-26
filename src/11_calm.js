// ---------- calm courses: keys that were measured picture by picture carry noise; the camera must not show it ----------
// calmKeys(keys, s, step): the same course without shaking, weighted over a bell of +-s frames; start and end keep their place and their direction. New keys every `step` frames
const calmKeys=(K,s,step=4)=>{const a=K[0][0],b=K[K.length-1][0],A=K[0],B=K[K.length-1],n=Math.ceil(s*3),at=f=>f<a?spline(K,2*a-f).map((v,i)=>2*A[i+1]-v):f>b?spline(K,2*b-f).map((v,i)=>2*B[i+1]-v):spline(K,f),o=[];
 for(let j=0,m=Math.ceil((b-a)/step);j<=m;j++){const f=mix(a,b,j/m);let w=0;const q=A.slice(1).fill(0);for(let i=-n;i<=n;i++){const g=exp(-.5*(i/s)**2);w+=g;at(f+i).forEach((v,k)=>q[k]+=v*g);}o.push([f,...q.map(v=>v/w)]);}return o;};
