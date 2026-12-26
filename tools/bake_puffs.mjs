// Tile of cloud tops for the storm shots: node tools/bake_puffs.mjs -> assets/storm_puffs.webp (grey: height, alpha: light; mean at 128, spread 32 steps).
// Balls of falling size are set on each other and seen from above; needs python3 with Pillow for the picture file. Takes about five seconds.
import {execFileSync} from 'node:child_process';import {dirname,join} from 'node:path';import {fileURLToPath} from 'node:url';
const out=join(dirname(fileURLToPath(import.meta.url)),'..','assets','storm_puffs.webp'),N=1024;
function puffTile(N,rng){const R=rng(1207),w=v=>((v%N)+N)%N;let h=new Float32Array(N*N);
 const val=(n,A)=>{const g=Array.from({length:n*n},()=>R());for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*n,v=y/N*n,i=Math.floor(u),j=Math.floor(v),s=q=>q*q*(3-2*q),a=s(u-i),b=s(v-j),G=(p,q)=>g[(q%n)*n+p%n];h[y*N+x]+=A*((G(i,j)*(1-a)+G(i+1,j)*a)*(1-b)+(G(i,j+1)*(1-a)+G(i+1,j+1)*a)*b-.5);}};
 val(3,.20);val(6,.13);val(11,.06);
 // sizes in tiles; each generation sits on the one before it
 for(const[r0,r1,cov]of[[.085,.05,.9],[.05,.028,1.5],[.027,.015,1.7],[.014,.008,1.6],[.0075,.0045,1.3]]){const p=h.slice();let area=0;while(area<cov){const r=r0+(r1-r0)*Math.sqrt(R()),x=R()*N,y=R()*N,b=p[Math.floor(y)*N+Math.floor(x)];if(b<.0-.10*R()&&R()<.85)continue;area+=3.14*r*r;const q=Math.ceil(r*N),X=Math.floor(x),Y=Math.floor(y);for(let j=-q;j<=q;j++)for(let i=-q;i<=q;i++){const dx=(X+i-x)/N,dy=(Y+j-y)/N,d=r*r-dx*dx-dy*dy;if(d<=0)continue;const k=w(Y+j)*N+w(X+i),z=b+Math.sqrt(d)-r*.45;if(z>h[k])h[k]=z;}}}
 const blur=(a,s)=>{let o=a;for(let t=0;t<2;t++){for(const[dx,dy]of[[1,0],[0,1]]){const n=new Float32Array(N*N);for(let l=0;l<N;l++){const at=dx?(i=>l*N+w(i)):(i=>w(i)*N+l);let m=0;for(let i=-s;i<=s;i++)m+=o[at(i)];for(let i=0;i<N;i++){n[at(i)]=m/(2*s+1);m+=o[at(i+s+1)]-o[at(i-s)];}}o=n;}}return o;};
 const f=blur(h,1),b0=blur(h,3),b1=blur(h,9),b2=blur(h,24),b3=blur(h,60),L=new Float32Array(N*N);
 // light from the sun low on the right, for bumps of four sizes, and shade in the hollows
 const sl=(a,d,k)=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++){const g=(a[w(y+d)*N+x]-a[w(y-d)*N+x])*N/(2*d)*.45+(a[y*N+w(x+d)]-a[y*N+w(x-d)])*N/(2*d)*.8,t=-g*1.5;L[y*N+x]+=k*t/Math.sqrt(1+t*t);}};
 sl(f,1,.10);sl(b0,2,.22);sl(b1,4,.42);sl(b2,8,.55);for(let k=0;k<N*N;k++)L[k]+=2.2*(f[k]-b1[k])+2.2*(b1[k]-b2[k])+1.2*(b2[k]-b3[k]);
 const nm=a=>{let m=0,v=0;for(const x of a)m+=x;m/=a.length;for(const x of a)v+=(x-m)*(x-m);v=Math.sqrt(v/a.length);return a.map(x=>(x-m)/v);};return[nm(f),nm(blur(L,1))];}
const rng=s=>{let a=s;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};};
const [h,l]=puffTile(N,rng),b=Buffer.alloc(N*N*2),q=v=>Math.round(Math.min(1,Math.max(0,v/8+.5))*255);for(let i=0;i<N*N;i++){b[i*2]=q(h[i]);b[i*2+1]=q(l[i]);}
execFileSync('python3',['-c',`import sys\nfrom PIL import Image\nIm=Image.frombytes('LA',(${N},${N}),sys.stdin.buffer.read());h,l=Im.split();Image.merge('RGBA',(h,h,h,l)).save(sys.argv[1],quality=80,alpha_quality=80,method=6,exact=True)`,out],{input:b,maxBuffer:1<<26});console.log(out);
