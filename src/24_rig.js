// ---------- rider skeleton: pose parameters -> one rigid matrix per bone (rest space -> rider space) ----------
// Rider space: metres, x = her right, y up, -z forward, broom stick on the z axis. Joints J come from RIGDATA (23_rig_data.js).
const BONE={root:0,torso:1,neck:2,head:3,uaL:4,uaR:5,faL:6,faR:7,twL:8,twR:9,haL:10,haR:11,thL:12,thR:13,shL:14,shR:15,ftL:16,ftR:17,broom:18,knL:19,knR:20,elL:21,elR:22,bag:23},NBONE=24;   // kn, el: half-way bones that keep bent knees and elbows round
const RIG=(()=>{
 const N=V.norm,D=V.dot,X=V.cross,about=(R,p,q)=>{q=q||p;const d=M.dir(R,p),o=R.slice();o[12]=q[0]-d[0];o[13]=q[1]-d[1];o[14]=q[2]-d[2];return o;};
 const frame=(u,n)=>{u=N(u);n=N(V.mad(n,u,-D(u,n)));return M.basis(u,n,X(u,n));},T3=m=>[m[0],m[4],m[8],0,m[1],m[5],m[9],0,m[2],m[6],m[10],0,0,0,0,1],rot=m=>{const o=m.slice();o[12]=o[13]=o[14]=0;return o;};
 const axis=(a,k)=>{const c=cos(k),s=sin(k),t=1-c,[x,y,z]=a;return[t*x*x+c,t*x*y+s*z,t*x*z-s*y,0,t*x*y-s*z,t*y*y+c,t*y*z+s*x,0,t*x*z+s*y,t*y*z-s*x,t*z*z+c,0,0,0,0,1];};
 const ik=(S,T,l1,l2,pole,st)=>{const d=V.sub(T,S),L=V.len(d),m=(l1+l2)*.985;let k=1;if(L>m)k=min(L/m,st);l1*=k;l2*=k;const Lr=min(L,(l1+l2)*.985),u=N(d),a=(l1*l1-l2*l2+Lr*Lr)/(2*Lr),h=sqrt(max(0,l1*l1-a*a)),e=N(V.mad(pole,u,-D(pole,u)));return[V.mad(V.mad(S,u,a),e,h),V.mad(S,u,Lr),X(u,e)];};
 const DEF={seat:[0,0,.15],side:0,proll:0,lean:.45,twist:0,hyaw:0,hpitch:null,hroll:0,headS:1,neckY:-.044,shrug:0,gripL:[0,-.010,-.200],gripR:[0,-.010,-.285],handL:null,handR:null,ankL:[-.074,-.165,.205],ankR:[.074,-.165,.205],kneeOut:.30,toe:1.05,poleL:null,poleR:null,packUp:0,packS:1/* height and size of the backpack: they stand here so that a link glides to them; missing on one side they stayed till its end and the bag fell 5 cm in one picture (V 1342) */};
 function pose(P={}){
  const J=RIGDATA,p={...DEF,...P},O=Array.from({length:NBONE},()=>M.id()),lean=p.lean,B0=[0,.10,0],T=about(M.mul(M.rz(-p.side),M.mul(M.rx(-lean),M.ry(p.twist))),B0,V.add(B0,p.seat));const Q=M.rz(-p.proll);O[0]=M.mul(Q,M.tr(...p.seat));T[12]+=M.dir(Q,V.add(B0,p.seat))[0];T[13]+=M.dir(Q,V.add(B0,p.seat))[1]-B0[1]-p.seat[1];O[1]=T;
  const hp=p.hpitch==null?lean*.62:p.hpitch,Rh=M.mul(M.mul(M.ry(-p.hyaw),M.rx(hp)),M.rz(-p.hroll)),Rn=M.mul(M.mul(M.ry(-p.hyaw*.35),M.rx(hp*.45)),M.rz(-p.hroll*.4));
  O[2]=M.mul(T,about(Rn,J.neck,V.add(J.neck,[0,p.neckY*.4,0])));O[3]=about(M.mul(M.mul(rot(T),Rh),M.sc(p.headS,p.headS,p.headS)),J.head,M.pt(O[2],V.add(J.head,[0,p.neckY*.6,0])));
  for(const s of'LR'){const g=s==='L'?-1:1,i=s==='L'?0:1,S0=J['sh'+s],E0=J['el'+s],W0=J['wr'+s],l1=V.len(V.sub(E0,S0)),l2=V.len(V.sub(W0,E0)),q=min(1,lean*1.6),ha=J['ha'+s];   // ha: rest hand frame, columns a (pointing), b (palm), c (index side)
   const S=M.pt(T,V.add(S0,[-g*.012*q,p.shrug,-.02*q])),fr=p['hand'+s];let R,W;
   if(!fr){const a0=N([g*.16,-.88,-.42]),c=N(V.mad([0,0,-1],a0,a0[2])),b=V.mul(X(c,a0),g);R=M.mul(M.basis(a0,b,c),T3(ha));W=V.sub(p['grip'+s],M.dir(R,V.sub(J['gc'+s],W0)));}
   else{const a=N(fr.a),b=N(V.mad(fr.b,a,-D(fr.b,a))),c=V.mul(X(a,b),g);R=M.mul(M.basis(a,b,c),T3(ha));W=fr.p;}
   const[E,W2,n]=ik(S,W,l1,l2,p['pole'+s]||[g*.75,-.10,.55],1.12);W=W2;const d0=N(V.sub(W0,S0));let e0=V.sub(E0,S0);e0=N(V.mad(e0,d0,-D(d0,e0)));const n0=X(d0,e0);
   const Ru=M.mul(frame(V.sub(E,S),n),T3(frame(V.sub(E0,S0),n0))),Rf=M.mul(frame(V.sub(W,E),n),T3(frame(V.sub(W0,E0),n0)));O[4+i]=about(Ru,S0,S);O[6+i]=about(Rf,E0,E);O[21+i]=about(M.mul(frame(V.add(N(V.sub(E,S)),N(V.sub(W,E))),n),T3(frame(V.add(N(V.sub(E0,S0)),N(V.sub(W0,E0))),n0))),E0,E);
   const f=N(V.sub(W,E)),hb=[ha[4],ha[5],ha[6]];let x=M.dir(Rf,hb),y=M.dir(R,hb);x=V.mad(x,f,-D(x,f));y=V.mad(y,f,-D(y,f));const tw=Math.atan2(D(f,X(x,y)),D(x,y)),W_=M.pt(O[6+i],W0),t=M.mul(about(axis(f,tw*.55),W_),O[6+i]);for(let k=0;k<3;k++)t[12+k]+=(W[k]-W_[k])*.6;O[8+i]=t;O[10+i]=about(R,W0,W);
   const G0=J['hip'+s],H0=M.pt(O[0],G0),K0=J['kn'+s],A0=J['an'+s],h1=V.len(V.sub(K0,G0)),h2=V.len(V.sub(A0,K0)),[K,A,m]=ik(H0,M.dir(Q,p['ank'+s]),h1,h2,M.dir(Q,[g*p.kneeOut,-.05,-1]),1.12);{const d0=N(V.sub(A0,G0)),z=[0,0,-1],e0=N(V.mad(z,d0,-D(d0,z))),n0=X(d0,e0);
    O[12+i]=about(M.mul(frame(V.sub(K,H0),m),T3(frame(V.sub(K0,G0),n0))),G0,H0);const Rs=M.mul(frame(V.sub(A,K),m),T3(frame(V.sub(A0,K0),n0)));O[14+i]=about(Rs,K0,K);O[19+i]=about(M.mul(frame(V.add(N(V.sub(K,H0)),N(V.sub(A,K))),m),T3(frame(V.add(N(V.sub(K0,G0)),N(V.sub(A0,K0))),n0))),K0,K);O[16+i]=about(M.mul(axis(N(X(V.sub(A,K),M.dir(Rs,z))),-p.toe),Rs),A0,A);if(p['foot'+s])O[16+i]=about(p['foot'+s],A0,A);}}   // footL/R: how the shoe itself is turned (it stands on the ground, 27z)
  if(p.bagX)O[23]=p.bagX.M;/* her backpack apart from her (39pa) */if(p.broomM)O[18]=p.broomM;   // the broom apart from her (27z)
  return O;}
 return{pose,about,axis,DEF};})();
// what single moments of the journey add to the movement of the cat (used in 28_cat.js): list of (movement, frame, item) -> movement
const CATACT=[];
