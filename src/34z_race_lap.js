// ---------- three hundred more pictures of racing (the one flight only): pictures 7000-7299 lie in the film between LAP.X and LAP.X+1 ----------
// The world of the track (35_track.js) is a straight. For these pictures it is bent: everything keeps its place in the metres of the road (x across, s along), and only at the very end s and x become a place in the room,
// seen from the frame of the road under the eye. So near her nothing changes, the old straight and the bent road are the same thing, and where the road is straight every old picture comes out as it was.
// j: pictures since LAP.X (0: picture X, 1: 7000, 300: 7299, 301: picture X+1; before 0: the pictures up to X, in which the first bend already lies ahead)
// Behind the seam Q the road is once more the one that lies ahead of her in picture X+1: c = s - L are the metres of the old track.
const G_LAP=`uniform sampler2D uLw;uniform vec4 uLn;uniform vec2 uLs;
// uLn: 1 = bent, first metre, metres between two entries, entries. uLs: seam, metres of the lap
vec3 lapAt(float s){float y=(s-uLn.y)/uLn.z,x=clamp(y,0.,uLn.w-1.001);int i=int(x);vec3 a=mix(texelFetch(uLw,ivec2(i,0),0),texelFetch(uLw,ivec2(i+1,0),0),fract(x)).xyz;a.xy+=(y-x)*uLn.z*vec2(sin(a.z),-cos(a.z));return a;}
// place in the room -> metres across from the axis of the road, metres along it
vec2 lapInv(vec2 q){float s=-q.y,x=0.;for(int i=0;i<7;i++){vec3 a=lapAt(s);vec2 d=q-a.xy;float c=cos(a.z),n=sin(a.z);x=d.x*c+d.y*n;s+=d.x*n-d.y*c;}return vec2(x,s);}
vec3 lapBend(vec3 p){vec3 a=lapAt(-p.z);return vec3(a.x+p.x*cos(a.z),p.y,a.y+p.x*sin(a.z));}
`;
const LAP=(()=>{
 const X=5400,K=301,FX=X-4453,Q5=t=>{t=t<0?0:t>1?1:t;return t*t*t*(t*(t*6-15)+10);},ends=(j,r=40)=>Q5(j/r)*Q5((K-j)/r);
 // [from, to (metres), turned to the right (degrees)]
 const BENDS=[[490,640,-28],[662,780,48],[784,892,-35],[912,1012,15]];
 // [pictures since X, metres a picture]
 const PACE=[[0,2.86],[25,2.93],[60,2.95],[74,2.90],[92,2.45],[108,2.28],[140,2.27],[165,2.45],[195,2.80],[225,3.02],[260,3.05],[301,2.88]];
 let tab=null;
 // the way of the eye: metres at j pictures since X, tables in steps of half a picture
 const way=()=>{if(tab)return tab;const n=K*2+80,S=new Float64Array(n+1),s0=runS(FX),v=j=>{const a=j<K/2?spline(RUNV,FX+j)[0]:spline(RUNV,FX+1+j-K)[0];return mix(a,spline(PACE,clamp(j,0,K))[0],ends(j,30));};S[0]=s0;for(let i=0;i<n;i++)S[i+1]=S[i]+v((i+.5)/2)/2;
  // the end meets the old way exactly
  return tab={S,L:S[K*2]-runS(FX+1)};};
 const LP={X,K,FX,ends,Q5,BENDS,j:null,now:null,ps:null,
  // picture of the old count, slowly there and back: starts and ends at the old speed, so that light, pose, clouds and boats go on from X and come to X+1 without a step
  wave:j=>{if(j<=0)return j;if(j>=K)return j-K+1;const q=t=>1-Q5(t);return j*q(j/60)+(j-K)*q((K-j)/60)+Q5(j/K);},
  n:j=>X+LP.wave(j),
  // which recorded picture of cloth and hair: to and fro at natural speed
  cloth(j){return j<=0||j>=K?FX+LP.wave(j):FX+LP.wave(j)+20*sin((j-150)*.051)*Q5((j-20)/60)*Q5((K-20-j)/60);},
  S(j){if(j<=0)return runS(FX+j);const t=way();if(j>=K)return runS(FX+1+j-K)+t.L;const x=j*2,i=floor(x);return mix(t.S[i],t.S[i+1],x-i);},
  get L(){return way().L;},get Q(){return 400+way().L;},
  // how strongly the road ahead is bent already: far ahead it comes slowly
  am:j=>j>=0?1:sstep(-150,-70,j),
  jOf:f=>LP.now.j+(f-LP.now.f),
  // metres of the eye at picture f of the scene, bent road or not
  run:f=>LP.now?LP.S(LP.jOf(f)):runS(f)};
 // angle within one bend: curvature rises over the first quarter, holds, and falls over the last
 const E=(t,e=.28)=>{t=clamp(t);const A=1/(1-e),I=x=>x<e?(k=>e*(k*k*k-k*k*k*k/2))(x/e):x-e/2;return t<=1-e?A*I(t):1-A*I(1-t);};
 LP.th=s=>{let a=0;for(const[p,q,d]of BENDS)a+=d*PI/180*E((s-p)/(q-p));return a;};
 LP.kap=s=>(LP.th(s+2)-LP.th(s-2))/4;
 // the axis of the road, one entry a metre
 const N=2400,ax={am:-1};const axis=am=>{if(ax.am===am)return ax;ax.x||=new Float64Array(N+1);ax.z||=new Float64Array(N+1);ax.t||=(()=>{const t=new Float64Array(N+1);for(let i=0;i<=N;i++)t[i]=LP.th(i);return t;})();ax.am=am;let x=0,z=0;for(let i=0;i<=N;i++){ax.x[i]=x;ax.z[i]=z;const a=(i<N?(ax.t[i]+ax.t[i+1])/2:ax.t[i])*am;x+=sin(a);z-=cos(a);}return ax;};
 const at=s=>{const a=axis(LP.now.am),x=clamp(s,0,N-.001),i=floor(x),u=x-i,t=mix(a.t[i],a.t[i+1],u)*a.am,e=s-x;return[mix(a.x[i],a.x[i+1],u)+e*sin(t),mix(a.z[i],a.z[i+1],u)-e*cos(t),t];};
 // straight road (x from the axis, -z along) -> room
 const world=s=>{const[x,z,t]=at(s);return M.mul(M.tr(x,0,z),M.mul(M.ry(-t),M.tr(0,0,s)));};
 Object.assign(LP,{
  // picture f of the scene begins: j is given by the number of the picture (69b_lap_film.js) or, before X, by the picture itself
  begin(f){LP.now=null;const j=LP.j!=null?LP.j:f<=FX+1e-3?f-FX:null;if(!JOURNEY||j==null||j<=-150)return;const N=LP.now={j,f,am:LP.am(j)};N.S=LP.S(j);N.lane=LP.eye(j,spline(LANE,FX+LP.wave(j))[0],1)[0];N.inv=M.invRigid(M.mul(world(N.S),M.tr(N.lane,0,0)));N.head=at(N.S)[2];N.kap=LP.kap(N.S)*N.am;N.lo=LP.ends(j,30);},
  end(){LP.now=null;},
  // frame of the road at metre s: takes places of the straight (x from the lane of the eye, -z: metres) into the room as the eye of this picture has it
  T(s){const N=LP.now;return M.mul(N.inv,M.mul(world(s),M.tr(N.lane,0,0)));},
  // x from the axis, height, metres
  pt(x,y,s){const N=LP.now,[a,b,t]=at(s),p=[a+x*cos(t),y,b+x*sin(t)];return M.pt(N.inv,p);},
  // a camera as it is in the straight at metre s
  cam(c,T){const w=M.mul(M.invRigid(T),c.w);return{...c,w,w0:w,pos:[w[12],w[13],w[14]],view:M.mul(c.view,T),vp:M.mul(c.vp,T)};},
  // the sky and the town stand still while the road turns
  sky(c){const R=M.ry(-LP.now.head),w=M.mul(R,[...c.w.slice(0,12),0,0,0,1]);w[12]=c.pos[0];w[13]=c.pos[1];w[14]=c.pos[2];const view=M.invRigid(w);return{...c,w,w0:w,view,vp:M.mul(M.mul(c.vp,c.w),view)};},
  // list of light sprites (eight numbers each) laid down in the straight -> bent, from entry i on
  bend(a,i=0,off=0){if(LP.now)for(;i<a.length;i+=8){const p=LP.pt(a[i]+LP.now.lane,a[i+1],-a[i+2]+off);a[i]=p[0];a[i+1]=p[1];a[i+2]=p[2];}return a;},
  // for the shaders
  U(){const N=LP.now;if(!N)return{uLw:POST.black,uLn:[0,0,1,2],uLs:[1e9,0]};if(N.tx)return N.u;const n=256,D=4,s0=N.S-40,d=LP.buf||=new Float32Array(n*4),R=N.inv;for(let i=0;i<n;i++){const[x,z,t]=at(s0+i*D);d[i*4]=R[0]*x+R[8]*z+R[12];d[i*4+1]=R[2]*x+R[10]*z+R[14];d[i*4+2]=t-N.head;d[i*4+3]=1;}
   const q=LP.tx||=(()=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,n,1);for(const e of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,e,gl.NEAREST);for(const e of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,e,gl.CLAMP_TO_EDGE);return t;})();
   gl.bindTexture(gl.TEXTURE_2D,q);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,n,1,gl.RGBA,gl.FLOAT,d);N.tx=1;return N.u={uLw:q,uLn:[1,s0,D,n],uLs:[LP.Q,LP.L]};},
  // the parts of the track in sight: [what to add to its metres, first metre, last metre], far one first
  parts(){const S=LP.now.S,Q=LP.Q,L=LP.L,o=[];if(S+900>Q&&LP.now.j>0)o.push({off:L,lo:Q-L,hi:1e9});if(S<Q+6)o.push({off:0,next:o.length>0,lo:-1e9,hi:LP.now.j>0||S+900>Q?Q:1e9});return o;}});
 return LP;})();
