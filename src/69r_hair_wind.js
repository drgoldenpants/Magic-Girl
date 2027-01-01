// ---------- the one flight: her hair in the wind of her way ----------
// The locks hang in the same air as dress and straw (AIRWAY, 27n): the faster she flies the farther their ends stream back and lift, gusts and all she passes swing them, and waves run out along them.
// Seven weights on springs stand round her head, a tuft of hair each; they are worked out once for the whole film, picture after picture, so every picture knows its own swing wherever drawing begins.
// Every lock follows the tufts beside it and keeps its length; no end comes nearer to the skull than it lay. Wet hair is heavy: it hangs and swings less.
const HAIRWIND={on:true,N:7,HZ:1.55,DAMP:.24,
 // round the head, 0: straight behind, + to her right. Places in the space of the broom
 A:[-2.7,-1.8,-.9,0,.9,1.8,2.7],P:a=>[.11*Math.sin(a),.93,-.12+.12*Math.cos(a)],
 table(){if(this.T)return this.T;const W=AIRWAY.table(),n=W.N,K=this.N,S=8,T=new Float32Array(n*K*3),B=new Float32Array(n*2),w0=TAU*this.HZ,h=1/30/S,q=new Float64Array(K*3),v=new Float64Array(K*3),lo=new Float64Array(K*3),o=[0,0,0];
  for(let m=0;m<n;m++){const a=AIRWAY.film(m),wet=a.wet,s=max(0,a.base);B[2*m]=s;B[2*m+1]=a.turb;
   for(let k=0;k<K;k++){const p=this.P(this.A[k]);AIRWAY.windAt(p,m,o);const l=Math.hypot(...o)||1,go=.62*(1-Math.exp(-s/15));   // how far the even stream carries the ends
    for(let c=0;c<3;c++){const i=3*k+c;if(!m)lo[i]=o[c];lo[i]+=(o[c]-lo[i])*.045;
     const g=(c===2?.030:.058)*(o[c]-lo[i])*sstep(1,9,s+a.turb*2),f=(go*o[c]/l+.75*Math.tanh(g/.75)-.012*a.acc[c])*(1-.45*wet)-(c===1?.16*wet:0);
     for(let e=0;e<S;e++){v[i]+=h*(w0*w0*(f-q[i])-2*this.DAMP*w0*v[i]);q[i]+=h*v[i];}T[(m*K+k)*3+c]=q[i];}}}
  return this.T={n,T,B};},
 // the tufts at film picture m, fractions allowed
 state(m){const{n,T,B}=this.table(),K=this.N,x=clamp(m,0,n-1),i=min(Math.floor(x),n-2),t=x-i,o=this.o||=new Float64Array(K*3+2);for(let k=0;k<K*3;k++)o[k]=mix(T[i*K*3+k],T[(i+1)*K*3+k],t);o[K*3]=mix(B[2*i],B[2*i+2],t);o[K*3+1]=mix(B[2*i+1],B[2*i+3],t);return o;},
 // what belongs to a lock at rest: which tufts, how free each of its points hangs, its lengths, how near the skull it lies
 locks(R){if(this.L&&this.L.R===R)return this.L;const n=R.length/45,K=this.N,w=new Float32Array(n*K),f=new Float32Array(n*15),d=new Float32Array(n*15),az=new Float32Array(n),fr=new Float32Array(n);
  for(let g=0;g<n;g++){const o=g*45,a=az[g]=Math.atan2(R[o+42],R[o+44]+.035);let s=0;for(let k=0;k<K;k++){let e=abs(a-this.A[k]);e=min(e,TAU-e);s+=w[g*K+k]=Math.exp(-e*e/.55);}for(let k=0;k<K;k++)w[g*K+k]/=s;
   fr[g]=sstep(1.75,2.5,abs(a));for(let i=0;i<15;i++){const j=o+3*i,u=i/14;f[g*15+i]=Math.pow(sstep(.18,1.08,u),1.25)*sstep(.868,.735,R[j+1]);d[g*15+i]=this.deep(R[j],R[j+1],R[j+2]);}}
  return this.L={R,n,w,f,d,az,fr};},
 deep:(x,y,z)=>Math.hypot(x/.0885,(y-.7735)/.0905,(z+.033)/.1115),
 add(G,R,H,m){const L=this.locks(R),K=this.N,q=this.state(m),s=q[K*3],tb=q[K*3+1],wet=AIRWAY.film(m).wet,I=M.invRigid(H),D=[0,0,0];
  const fl=sstep(2,17,s)*(.75+.25*Math.tanh(tb/2))*(1-.6*wet),gu=1+.35*sin(m*.071)+.25*sin(m*.113+2);   // the waves swell and ebb
  for(let g=0;g<L.n;g++){const o=g*45,a=L.az[g],r=(g*.618)%1,ph=1.5*a+1.5*r;D[0]=D[1]=D[2]=0;for(let k=0;k<K;k++)for(let c=0;c<3;c++)D[c]+=L.w[g*K+k]*q[3*k+c];
   const E=M.dir(I,D),am=.115*(1-.52*L.fr[g])*(1-.45*sstep(1.15,1.6,abs(a))*(1-L.fr[g]))*(.86+.28*r)/* the locks beside her ears cover her cheeks */;const bk=sstep(1.7,.8,abs(a)),cap=(v,c)=>v>0?mix(v,c*Math.tanh(v/c),bk):v;E[1]=cap(E[1],.16);E[2]=cap(E[2],.20);const lf=1-.55*bk*sstep(.10,.5,D[1]);   // the hair at the back is what covers her neck: it sways, but is not blown up off her head
  let px=G[o],py=G[o+1],pz=G[o+2],qx=px,qy=py,qz=pz;
   for(let i=1;i<15;i++){const j=o+3*i,u=i/14,f=L.f[g*15+i]*am,x=G[j],y=G[j+1],z=G[j+2],wv=fl*gu*(.35+.65*u);
    const wx=wv*(.27*sin(.47*m-2.7*u+ph)+.12*sin(.79*m-4.3*u+1.9*ph+1)),wy=wv*(.20*sin(.41*m-2.5*u+1.3*ph+2)+.10*sin(.73*m-4*u+2.1*ph)),wz=wv*.12*sin(.53*m-3*u+ph+4);
    let X=x+f*(E[0]*lf+wx),Y=y+f*(E[1]+wy*lf),Z=z+f*(E[2]+wz*lf);
    // as long as before, from point to point
    const l=Math.hypot(x-px,y-py,z-pz),t=l/(Math.hypot(X-qx,Y-qy,Z-qz)||1);X=qx+(X-qx)*t;Y=qy+(Y-qy)*t;Z=qz+(Z-qz)*t;
    if(Y>.724){const e=min(1,L.d[g*15+i]),d=this.deep(X,Y,Z);if(d<e&&d>.2){const k=e/d;X*=k;Y=.7735+(Y-.7735)*k;Z=-.033+(Z+.033)*k;}}
    px=x;py=y;pz=z;G[j]=qx=X;G[j+1]=qy=Y;G[j+2]=qz=Z;}}},
 // the red bow: each loop swings about the knot as the tufts behind her head do, one a little after the other, and waves run out to its end
 bow(o,B,H,m){const q=this.state(m),K=this.N,s=q[K*3],a=AIRWAY.film(m),fl=sstep(1,16,s)*(.8+.2*Math.tanh(a.turb/2))*(1-.45*a.wet),gu=1+.35*sin(m*.063+1)+.25*sin(m*.131),I=M.invRigid(H),k=BOWCAGE.knot,p=B.pt,D=[0,1].map(l=>{const e=[0,1,2].map(c=>.5*q[9+c]+.5*q[(l?6:12)+c]),z=.36*(1-Math.exp(-s/15)),t=.52*m-l*1.3;/* the even stream is in its shape already */
   return M.dir(I,[.62*e[0]+fl*gu*(.15*sin(t)+.06*sin(1.63*t+1)),.62*e[1]+fl*gu*(.17*sin(.87*t+2)+.07*sin(1.51*t)),.5*max(-.2,e[2]-z)+fl*.06*sin(.71*t+3)]);});
  for(let i=0,j=0;i<B.n;i++,j+=3){if(p[i]>1.5)continue;const l=p[i]<.5?0:1,x=o[j]-k[0],y=o[j+1]-k[1],z=o[j+2]-k[2],r=Math.hypot(x,y,z);if(r<.006)continue;const w=r*sstep(.006,.075,r),e=D[l],h=fl*gu*sstep(.02,.10,r)*.10,X=x+w*(e[0]+h*sin(.60*m-34*r+l*2)),Y=y+w*(e[1]+h*sin(.56*m-30*r+l*2+1)),Z=z+w*e[2],t=r/(Math.hypot(X,Y,Z)||1);o[j]=k[0]+X*t;o[j+1]=k[1]+Y*t;o[j+2]=k[2]+Z*t;}return o;},
 live:()=>HAIRWIND.on&&STRAWLIFE.now!=null&&girlFlies()&&(JOURNEY||typeof LAY!=='undefined'&&LAY.now),
};
{const own=hairPose,clear=GIRLLOCKS.clear;let H=null;
 hairPose=function(R,it,h){H=h;try{return own(R,it,h);}finally{H=null;}};
 GIRLLOCKS.clear=function(G){if(H&&HAIRWIND.live())HAIRWIND.add(G,this.rest,H,STRAWLIFE.film(STRAWLIFE.now));return clear.call(this,G);};}
{const own=Bow.prototype.update;Bow.prototype.update=function(f,O,f0,O0,mv,still){if(still||!HAIRWIND.live())return own.call(this,f,O,f0,O0,mv,still);const c=CLOTHX,m=STRAWLIFE.film(STRAWLIFE.now);let past=true;   // it is asked twice: where it was half a picture ago, and now
  CLOTHX={...c,bow:(o,B)=>{const q=c?c.bow(o,B)||o:o,b=past;past=false;return HAIRWIND.bow(q,B,(b?O0:O)[3],b?m-.5:m);}};try{return own.call(this,f,O,f0,O0,mv,still);}finally{CLOTHX=c;}};}
