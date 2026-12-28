// ---------- the one flight: where the eye is level behind her, her shins hang and she leans into the wind ----------
// In a few places she sat upright with her shins straight back at the height of the stick, the eye right behind her: a skirt that ends under the knee cannot cover them from there. Here she leans a little forward and her shins
// hang, so that the back of the skirt falls over them. ROWS: pictures of the film, from where to where it is whole, how long it takes to come and to go, how far the left and the right shin turn down about the knee and how far she leans (degrees).
// In the meadow her right knee is low and that shin stands up steeply: it turns down further, or the foot comes out through the side of the skirt, over the hem (V 1284 to 1330).
// Beside the train (V 408 to 601, with the end of the take-off) it is the other way round: the eye is high behind her and the cloth streams back over her shins; there they lie a little higher, under the cloth (69hb gives the stretch).
// Everything that asks for her pose gets it (RIG.pose); the wind of the dress is worked out for it (tools/rider/winddump.cjs reads the page). The short film never comes here.
const LOWSHINS=(()=>{const ROWS=[[380,640,10,-18,-16,0],[1198,1325,52,28,42,10],[2510,2700,52,28,28,10]],L={on:true,ROWS,
 at(v){let h=0,k=0,l=0;if(L.on&&v!=null)for(const[a,b,r,H,K,E]of ROWS){const w=glide5(a-r,a,v)*(1-glide5(b,b+r,v));h+=w*H;k+=w*K;l+=w*E;/* no two rows meet */}const u=typeof DRESSTWO==='undefined'?1:DRESSTWO.at(v);h*=u;k*=u;l*=u;return Math.abs(h)>1e-4||Math.abs(k)>1e-4?[h*PI/180,l*PI/180,k*PI/180]:null;},
 to(P,v){const q=L.at(v);if(!q||!P)return P;const lean=P.lean??RIG.DEF.lean,hp=P.hpitch==null?lean*.62:P.hpitch;return{...P,lean:lean+q[1],hpitch:hp+.85*q[1],hang:[q[0],q[2]]};}};   // her look stays where it was
 const pose=RIG.pose;RIG.pose=function(P){const O=pose.apply(this,arguments),A=P&&P.hang;if(!A)return O;const J=RIGDATA,x=[O[0][0],O[0][1],O[0][2]];
  for(const g of'LR'){const a=A[g==='L'?0:1],s=BONE['sh'+g],k=M.pt(O[s],J['kn'+g]),w=V.norm(V.sub(M.pt(O[s],J['an'+g]),k)),n=V.norm(V.mad(x,w,-V.dot(x,w)))/* across her: straight down, never over the stick */;
   for(const[b,q]of[[s,1],[BONE['ft'+g],1],[BONE['kn'+g],.5]]){const B=O[b],R=Array.from(B),c=cos(a*q),z=sin(a*q);for(let i=0;i<4;i++){const p=[B[4*i],B[4*i+1],B[4*i+2]],e=i<3?p:V.sub(p,k),r=V.add(V.add(V.mul(e,c),V.mul(V.cross(n,e),z)),V.mul(n,V.dot(n,e)*(1-c))),y=i<3?r:V.add(r,k);for(let m=0;m<3;m++)R[4*i+m]=y[m];}O[b]=R;}}return O;};
 const own=riderUpdate;riderUpdate=function(it){const v=EYEBACK.v;if(v!=null&&it.kind==='rider2'&&!it.lows&&!it.land&&!(JX&&JX.peek)&&L.at(v)){it.lows=1;const P0=it.P0||it.P;it.P=L.to(it.P,v);it.P0=L.to(P0,v-.5);}return own(it);};
 return L;})();
