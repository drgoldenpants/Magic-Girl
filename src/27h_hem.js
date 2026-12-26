// ---------- the one flight: the skirt never opens towards the eye ----------
// If the eye comes near the plane through the hem, the cloth on its side falls longer along her legs, down to the shins, just so far that the hem stays turned away from the eye. Nothing is lifted, nothing changes
// as long as the eye stands well above that plane. A pure function of the picture: the shape of the cloth and the place of the eye. Checked by tools/look/under.cjs.
const HEMSAFE={
 was:0,   // the hem of the picture just made, before anything is turned (for the check)
 KEEP:20,SOFT:7,MOST:50,   // degrees: how far the hem stays turned away, how softly it begins, the most it is turned
 // middle of the hem and the direction out of it, away from her. Which side is outside comes once from the way the hem runs in the resting dress: told from the picture's own cloth it could turn over from one picture to the next
 plane(L,X){const at=i=>[X[3*i],X[3*i+1],X[3*i+2]],go=()=>{let c=[0,0,0],n=[0,0,0];for(const i of L)c=V.add(c,at(i));c=V.mul(c,1/L.length);for(let k=0;k<L.length;k++)n=V.add(n,V.cross(V.sub(at(L[k]),c),V.sub(at(L[(k+1)%L.length]),c)));return{c,n:V.norm(n)};};
  if(!this.side){const R=RID.dress.RF,own=X;X=R;this.side=go().n[1]>0?-1:1;X=own;}const o=go();return{c:o.c,n:V.mul(o.n,this.side)};},
 turn(D,X,e){const L=(this.L||=D.T.find(t=>t.k==='hem')).L,{c,n}=this.plane(L,X),d=V.norm(V.sub(e,c)),h=V.dot(d,n),t=V.norm(V.mad(d,n,-h)),x=Math.asin(clamp(h,-1,1))*180/PI+this.KEEP,s=this.SOFT,q=min(this.MOST,x<=-s?0:x<s?(x+s)*(x+s)/(4*s):x);return{c,n,t,h,k:Math.tan(rad(q))};},
 run(D,P,Q,it){if(!it.cam)return;const w=CLOTHX&&CLOTHX.settle&&!CLOTHX.hem?(it.land?1-NIGHTFALL.g5(9070,9105,it.land):0):1;if(w<=0)return;/* the landing: until the dress worked out for it takes over */const l=DRESSFOLD.at(D),go=(X,m,cam)=>{const e=M.pt(M.invRigid(m),cam.pos);for(let go=0;go<2;go++){const{c,n,t,h,k}=this.turn(D,X,e);if(!go&&X===P)this.was=Math.asin(clamp(h,-1,1))*180/PI;if(k<1e-4)return;
   for(let u=0;u<l.l.length;u++){const j=3*l.l[u],v=clamp(l.v[u],0,1),r=(X[j]-c[0])*t[0]+(X[j+1]-c[1])*t[1]+(X[j+2]-c[2])*t[2],a=w*k*v*v*(1.6-.6*v)*.5*(r+Math.sqrt(r*r+.0064));X[j]+=n[0]*a;X[j+1]+=n[1]*a;X[j+2]+=n[2]*a;}}};
  go(P,it.m,it.cam);go(Q,it.pm||it.m,it.pcam||it.cam);}};
