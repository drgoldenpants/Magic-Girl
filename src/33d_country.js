// ---------- the country (journey only): flower valley, hills and cliff meadow as ONE land ----------
// Out of the wood into a valley full of flowers, over its brow into the wide hills, down through them past walls, trees and sheep, in a long bend to the right until the sea lies ahead, and up over the last meadow to the rim of the cliff.
// One height field, one sky, one sun, one green, one camera: nothing is changed on the way. The axes and picture numbers are those of scene K, whose flight (2518-2764) is its middle; the film with cuts keeps scene K as it is (SCENES.K is only exchanged while the journey draws).
const COUNTRY={A:2374,B:2940};
{
const C=COUNTRY,LO=2340,HI=2990,at1=(K,f)=>spline(K,f)[0],IN=2516,OUT=2762;
// heading (degrees right of north) and climb of the ground before and after the stretch of scene K; speed (metres a picture)
const HD0=[[LO,-34],[2374,-34],[2410,-30],[2440,-18],[2470,-4],[2495,2],[IN,1]],HD1=[[OUT,3.5],[2772,4],[2790,12],[2815,33],[2840,54],[2865,69],[2890,76],[2915,78],[2940,78],[HI,78]];
const SL0=[[LO,.03],[2374,.02],[2420,.0],[2455,.05],[2480,.11],[2494,.07],[2506,-.06],[IN,-.20]],SL1=[[OUT,-.11],[2785,-.10],[2815,-.04],[2840,.02],[2870,.09],[2900,.10],[2925,.085],[2940,.06],[HI,.0]];
const SPD=[[LO,1],[2880,1],[2940,1.5],[HI,1.5]];
// height of the eye over the ground: in the hills she dips to the dandelions
const CLR=[[LO,2.3],[2374,2.3],[2480,2.2],[2540,2.25],[2585,1.9],[2606,1.22],[2636,1.22],[2662,1.9],[2700,2.2],[2790,2.3],[2900,2.4],[2940,2.5],[HI,2.5]];
const PIT=[[LO,-9],[2374,-9],[2440,-8.5],[2500,-12],[2540,-13],[2600,-12],[2660,-12],[2740,-11],[2800,-9],[2860,-9],[2900,-10],[2940,-11],[HI,-11]];
let T=null;
const track=()=>T||=(()=>{const N=HI-LO+1,P=Array(N),kp=f=>{const p=spline(TRACKS.hills.pos,f);return[p[0],p[1]-1.22,p[2]];};
 for(let f=IN;f<=OUT;f++)P[f-LO]=kp(f);
 const go=(p,f,d,H,S)=>{const h=rad(at1(H,f+d/2)),v=at1(SPD,f+d/2);return[p[0]+d*sin(h)*v,p[1]+d*at1(S,f+d/2)*v,p[2]-d*cos(h)*v];};
 for(let f=IN-1;f>=LO;f--)P[f-LO]=go(P[f+1-LO],f+1,-1,HD0,SL0);
 for(let f=OUT+1;f<=HI;f++)P[f-LO]=go(P[f-1-LO],f-1,1,HD1,SL1);
 // the joints are evened out
 const soft=(A,s,w)=>A.map((p,i)=>{const k=w(i+LO);if(k<=0)return p;const o=[0,0,0];let n=0;for(let d=-24;d<=24;d++){const a=A[clamp(i+d,0,N-1)],e=Math.exp(-.5*(d/s)**2);if(i+d<0||i+d>=N)continue;n+=e;for(let c=0;c<3;c++)o[c]+=a[c]*e;}return p.map((v,c)=>mix(v,o[c]/n,k));}),jn=f=>f<LO+30||f>HI-30?0:max(1-sstep(8,26,abs(f-IN)),1-sstep(8,26,abs(f-OUT)));
 const G=soft(P,7,jn),h=[],bank=[];for(let i=0;i<N;i++){const a=G[max(i-1,0)],b=G[min(i+1,N-1)];h.push(Math.atan2(b[0]-a[0],a[2]-b[2])*180/PI);}
 const hs=h.map((_,i)=>{let o=0,n=0;for(let d=-12;d<=18;d++){if(i+d<0||i+d>=N)continue;const e=Math.exp(-.5*((d-4)/6)**2);o+=h[i+d]*e;n+=e;}return o/n;});   // the eye looks a little into the bend
 for(let i=0;i<N;i++){const r=(hs[min(i+9,N-1)]-hs[max(i-9,0)])/18;bank.push(9*Math.tanh(r*.75));}
 return{G,h:hs,bank,get:(A,f)=>{const u=clamp(f-LO,0,N-1.001),i=u|0,t=u-i;return Array.isArray(A[0])?A[i].map((v,c)=>mix(v,A[i+1][c],t)):mix(A[i],A[i+1],t);}};})();
C.ground=f=>{const t=track();return t.get(t.G,f);};
C.eye=f=>{const p=C.ground(f);return[p[0],p[1]+at1(CLR,f),p[2]];};
C.heading=f=>{const t=track();return t.get(t.h,f);};
C.clear=f=>at1(CLR,f);
C.cam=(f,g=f)=>{const t=track();return mkCam(M.mul(M.ry(-rad(t.get(t.h,f))),M.mul(M.rx(rad(at1(PIT,f))),M.rz(rad(-t.get(t.bank,f))))),C.eye(g),TRACKS.hills.F,.08,4e3);};
// the picture of scene K whose pose she has: its own in the middle, before and after it runs back and forth with soft turns
C.pose=f=>{const a=2580,b=2742,L=60;if(f>=a&&f<=b)return f;const e=f<a?a-f:f-b,w=e<L?e-e*e/(2*L):L/2+13*(1-cos((e-L)*.03));return f<a?a-w:b+w;};

// ---- the land ----
const nz=(x,z,s,o=0)=>noise3(x*s+o,7.3+o,z*s+o)*.6+noise3(x*s*2.1+o+9,3.1,z*s*2.1)*.4;
const X0=-170,Z0=-470,S_=1.25,NX=353,NZ=601;
class Country extends HillField{constructor(){super();super.build();const K=this.K=new HillField();K.build();this.x0=X0;this.z0=Z0;this.s=S_;this.nx=NX;this.nz=NZ;this.h=new Float32Array(NX*NZ);}
 build(){const t=track(),K=this.K,H=this.h;
  // nearest place on the way for every point of the ground: across (+ right) and picture there
  if(!this.pc){const G=t.G,A=this.pc=new Float32Array(NX*NZ*2),n=G.length;for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X0+i*S_,z=Z0+j*S_;let m=1e12,b=0;for(let k=0;k<n;k+=4){const d=(G[k][0]-x)**2+(G[k][2]-z)**2;if(d<m){m=d;b=k;}}for(let k=max(b-3,0);k<=min(b+3,n-1);k++){const d=(G[k][0]-x)**2+(G[k][2]-z)**2;if(d<m){m=d;b=k;}}
    const a=G[max(b-1,0)],c=G[min(b+1,n-1)],dx=c[0]-a[0],dz=c[2]-a[2],l=Math.hypot(dx,dz),ex=x-G[b][0],ez=z-G[b][2];A[(j*NX+i)*2]=(dx*ez-dz*ex)/l<0?-Math.sqrt(m):Math.sqrt(m);A[(j*NX+i)*2+1]=b+LO+clamp((ex*dx+ez*dz)/l,-1,1);}
   for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const x=X0+i*S_,z=Z0+j*S_,q=j*NX+i;H[q]=C.form(x,z,A[q*2],A[q*2+1],K);}
   // the far folds, where the nearest place on the way leaps from one bend to the next, are smoothed
   const B=new Float32Array(NX*NZ),w=5;for(let r=0;r<2;r++){for(let j=0;j<NZ;j++){let s=0,n=0;for(let i=-w;i<NX;i++){if(i+w<NX){s+=H[j*NX+i+w];n++;}if(i-w-1>=0){s-=H[j*NX+i-w-1];n--;}if(i>=0)B[j*NX+i]=s/n;}}
    for(let i=0;i<NX;i++){let s=0,n=0;for(let j=-w;j<NZ;j++){if(j+w<NZ){s+=B[(j+w)*NX+i];n++;}if(j-w-1>=0){s-=B[(j-w-1)*NX+i];n--;}if(j>=0){const q=j*NX+i,k=sstep(16,46,abs(this.pc[q*2]));H[q]=mix(H[q],s/n,k);}}}}
   for(let q=0;q<NX*NZ;q++){const x=X0+(q%NX)*S_,z=Z0+(q/NX|0)*S_,d=abs(this.pc[q*2]);H[q]+=(noise3(x*.23,1.7,z*.23)-.5)*.16+(noise3(x*.61+9,4.1,z*.61)-.5)*.09+(noise3(x*.09,2.2,z*.09)-.5)*1.1*sstep(8,40,d);}}
  // the last meadow goes over into the land behind the edge of the coast
  if(!this.rim){this.rim=1;const A=this.pc;for(let q=0;q<NX*NZ;q++){if(A[q*2+1]<2890)continue;const x=X0+(q%NX)*S_,z=Z0+(q/NX|0)*S_,c=COASTW.near(x,z),k=sstep(75,14,c.w);if(k>0)H[q]=mix(H[q],c.y(),k);}}
  if(this.V){const V=this.V,s=S_;for(let j=0;j<NZ;j++)for(let i=0;i<NX;i++){const q=j*NX+i,o=q*8,l=H[j*NX+max(i-1,0)],r=H[j*NX+min(i+1,NX-1)],u=H[max(j-1,0)*NX+i],d=H[min(j+1,NZ-1)*NX+i],g=1/Math.sqrt(((l-r)*(l-r)+(u-d)*(u-d))/(4*s*s)+1);V[o+1]=H[q];V[o+3]=(l-r)/(2*s)*g;V[o+4]=(u-d)/(2*s)*g;}
   gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferSubData(gl.ARRAY_BUFFER,0,V);for(const e of this.ch)e.c[1]=this.at(e.c[0],e.c[2]);}}
 // beyond the rim of the cliff
 beyond(x,z){const[l,f]=this.way(x,z);return f>2895&&COASTW.near(x,z).w<(noise3(x*.9,3.3,z*.9)-.5)*.8;}
 // across the way and picture there
 way(x,z){const i=clamp(Math.round((x-X0)/S_),0,NX-1),j=clamp(Math.round((z-Z0)/S_),0,NZ-1),q=(j*NX+i)*2;return[this.pc[q],this.pc[q+1]];}}
// height at (x,z), l metres across the way at picture f
C.form=(x,z,l,f,K)=>{const g=track().get(track().G,f)[1],a=abs(l),r=l>0?1:0,n1=noise3(x*.012+3,4.4,z*.012)-.5,n2=noise3(x*.034+9,1.4,z*.034)-.5;
 // the valley of flowers: slopes to both sides, lower and lower towards the brow
 const v=(1-sstep(2462,2506,f)),val=v*(sstep(9,70,a)*(r?15:21)+n1*16*sstep(20,70,a));
 // the last hills: a bank on the left, on the right the land falls away to the sea
 const e=sstep(2790,2850,f),end=e*(r?-9*sstep(26,95,a)-12*sstep(80,170,a):11*sstep(14,70,a)*(1-sstep(2880,2930,f))-6*sstep(70,150,a)*sstep(2880,2930,f));
 const own=g+val+end+n1*9*sstep(18,60,a)*(1-v)+n2*3.6*sstep(10,36,a)-.0016*max(a-70,0)**2;
 const k=sstep(2508,2532,f)*(1-sstep(2738,2782,f));if(k<=0)return own;
 // everywhere the land goes on beyond the measured field
 const hk=K.at(x,z)+n2*2.6*sstep(14,44,a),edge=max(sstep(100,128,abs(x)),sstep(22,48,z));return mix(own,hk,k*(1-edge));};
C.Field=Country;
}
let COUNTRYLIFE=null;
