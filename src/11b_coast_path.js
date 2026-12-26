// ---------- the one flight from the end of the original dive to the ships (world D): she flies on over the very sea of the dive, pulls up over the low rocks and passes the liners ----------
// Same world as the dive: sea at y=0, x right, n=-z north, 1 unit = 2 m, its cliffs, its sky, its sun. Heading: degrees to the right of north.
// The dive is left at its picture d0; that is picture A0 = a (+6000) here. K0 pictures between them did not exist: the low way along the long wall was cut out of the way itself, so that the ships lay nearer to the cliff (69c_short_coast.js, FILMSKIP).
// Since the longer reach before the liner (34m_reach.js) the dive is left at its picture d already, that is picture s here: L new pictures low over the water along the wall, then the last pictures of the dive, from A0 on everything as it was.
// In the first BL pictures the way of the dive itself runs over into the one given here, so nothing jolts.
// Given are heading, height and speed by picture; the way is their sum. The ships (37_ships.js) are laid beside this way.
const COASTP=(()=>{const a=868,b=1204,d=704,K=a-d,BL=18,ds=692,LR=75,s0=ds+K-LR,j1=ds+K,/* reach: s0 its first picture, j1 the first one of the dive behind it */
 // heading; height of the eye; units per picture; view against the way (degrees up); lens
 HD=[[a,47.1],[a+10,47.7],[a+28,52.6],[a+44,57.6],[a+60,60.2],[949,61],[994,65],[1064,63],[1124,57],[b,55]],
 YE=[[a-20,.81],[a,.81],[a+8,1.15],[a+22,3.2],[a+40,6.2],[a+62,8.4],[a+90,8.6],[982,7.7],[1008,8.2],[1030,12],[1050,19.5],[1070,28],[1087,33.4],[1101,34.4],[1117,29.6],[1136,18],[1156,8.5],[1172,4.2],[1186,2.7],[b,2.4]],
 SP=[[a,1.603],[a+20,1.6],[a+50,1.68],[942,1.71],[1024,1.65],[1109,1.7],[1139,1.8],[1174,1.72],[b,1.68]],
 VW=[[a,-6.9],[a+8,-7.6],[a+24,-9.6],[a+44,-8],[a+70,-4.6],[950,-2.2],[984,1],[1044,3],[1104,4],[1120,8],[1140,11],[1160,8],[1180,4],[b,2.8]],
 LN=[[a,1.011],[964,1.0],[1104,1.02],[1154,1.10],[b,1.43]],
 // how much closer she is to the eye than in the dive
 NEAR=[[a,1.42],[1024,1.38],[1124,1.35],[b,1.15]];
 let T=null;const at=(K,f)=>spline(K,f)[0],soft=(g,s)=>f=>{let v=0,n=0;for(let i=-9;i<=9;i++){const w=Math.exp(-i*i/18);v+=w*g(f+i*s/3);n+=w;}return v/n;};
 const O=6000,make=()=>{const o={},old=f=>flyCam(FLY_D,placeAt(clamp(f-K,d-60,784))),go=f=>sstep(a,a+BL,f),hd=soft(f=>at(HD,f),5),ye=soft(f=>f>b?at(YE,b):at(YE,f),2.5),sp=soft(f=>at(SP,f),4),lo=a-24,hi=b+24,P=[],W=[];
  const c0=old(a).p;let x=c0[0],n=-c0[2];
  // place [x, y, n, way of a picture on the ground, up]
  for(let f=lo;f<=hi;f++){const w=go(f),p=w<1?old(f).p:null,q=w<1?old(f+1).p:null,y1=ye(f),dy=ye(f+.5)-ye(f-.5),v=sp(f),vh=Math.sqrt(max(v*v-dy*dy,.09*v*v)),h=rad(hd(f)),N=[sin(h)*vh,cos(h)*vh],Q=p?[q[0]-p[0],p[2]-q[2]]:N,y=p?mix(p[1],y1,w):y1;
   if(f<a)P.push([p[0],y,-p[2],...Q]);else{P.push([x,y,n,mix(Q[0],N[0],w),mix(Q[1],N[1],w)]);x+=P[P.length-1][3];n+=P[P.length-1][4];}}
  const id=f=>clamp(f-lo,0,P.length-1.001),get=(A,f)=>{const i=floor(id(f)),u=id(f)-i;return A[i].map((v,k)=>mix(v,A[i+1][k],u));},yw=(A,f)=>{const p=get(A,f);return Math.atan2(p[3],p[4])*180/PI;};
  const cl=soft(f=>{const p=get(P,f+.5),q=get(P,f-.5);return Math.atan2(p[1]-q[1],Math.hypot(p[3],p[4]))*180/PI;},4),bank=soft(f=>clamp(-(hd(f+3)-hd(f-3))/6*11,-24,24),6);
  // heading, pitch, bank and lens of the eye: those of the dive glide into those of the way
  for(let f=lo;f<=hi;f++){const w=go(f),N=[w>0?yw(P,f):0,cl(f)+soft(q=>at(VW,q),4)(f),bank(f),at(LN,f)];if(w<1){const c=old(f),k=c.w,d=[Math.atan2(-k[8],k[10])*180/PI,Math.asin(clamp(-k[9],-1,1))*180/PI,Math.atan2(k[1],k[5])*180/PI,c.F];for(let i=0;i<4;i++)N[i]=w>0?mix(d[i],N[i],w):d[i];}W.push(N);}
  o.P=P;o.W=W;o.get=get;o.lo=lo;return o;};
 const t=()=>T||=make();
 // ---- the reach: LR pictures between picture ds of the dive and the next. She goes on as she flies there, the bend runs out and swings gently over to the other side and back; at the end heading, bank, height and speed are again those of picture ds.
 // So the world she comes from lies moved by D against the world she comes to: D.a = place in the axes of the dive minus place here.
 let Rc=null;const dive=g=>flyCam(FLY_D,placeAt(g)),deg=v=>v*180/PI,near_=(v,q)=>v-360*Math.round((v-q)/360),
 // how the dive goes at its picture g: bearing of the way, place in a picture on the ground and up, bearing of the eye against the way, pitch, bank, lens, height
 look=g=>{const c=dive(g),p=dive(g-.5).p,q=dive(g+.5).p,k=c.w,h=deg(Math.atan2(q[0]-p[0],p[2]-q[2]));return{h,vh:Math.hypot(q[0]-p[0],q[2]-p[2]),y:c.p[1],o:near_(deg(Math.atan2(-k[8],k[10]))-h,0),v:deg(Math.asin(clamp(-k[9],-1,1))),r:deg(Math.atan2(k[1],k[5])),F:c.F,p:c.p};},
 // the picture of the dive whose pose and height she has x pictures into the reach: a little on, a little back, at both ends as fast as the pictures go
 loop=x=>{const u=clamp(x/LR);return ds+LR*(2*u*u*u-3*u*u+u);},
 rc=()=>{if(Rc)return Rc;const T0=14,wn=x=>1-glide5(0,T0,x)+glide5(LR-T0,LR,x),m=x=>sin(PI*x/LR)**2,c=T0/(LR/2),rate=x=>wn(x)-c*m(x),r0=(look(ds+.5).h-look(ds-.5).h),P=[],W=[],st=8;let h=look(ds).h,x=dive(ds).p[0],n=-dive(ds).p[2];
  for(let i=0;i<=LR;i++){const g=loop(i),l=look(g);P.push([x,l.y+.10*sin(PI*i/LR)**2,n]);W.push([h+l.o,l.v,l.r*rate(i),l.F]);
   for(let j=0;j<st;j++){const t=i+(j+.5)/st,hm=h+r0*rate(t)/st/2,v=look(loop(t)).vh/st;x+=sin(rad(hm))*v;n+=cos(rad(hm))*v;h+=r0*rate(t)/st;}if(i===LR-1){P.end=[x,n];}}
  const q=dive(ds).p;return Rc={P,W,D:[P[LR][0]-q[0],0,-P[LR][2]-q[2]]};},
 // eye of the pictures before A0, in the axes of the world she comes to
 early=f=>{const o=rc(),D=o.D;if(f<s0){const l=look(f-s0+ds);return{p:[l.p[0]-D[0],l.p[1],l.p[2]-D[2]],h:l.h+l.o,v:l.v,r:l.r,F:l.F};}
  const x=min(f-s0,LR-1e-6),i=floor(x),k=x-i,p=o.P[i].map((v,j)=>mix(v,o.P[i+1][j],k)),w=o.W[i].map((v,j)=>mix(v,o.W[i+1][j],k));return{p:[p[0]-D[0],p[1],-p[2]-D[2]],h:w[0],v:w[1],r:w[2],F:w[3]};},
 R={a:s0+O,A0:a+O,J1:j1+O,b:b+O,O,BL,d:ds,d0:d,K:s0-ds,K0:K,LR,get D(){return rc().D;},/* the picture of the dive that is picture f here, from J1 on */back:f=>f-O-K,/* the same for every picture before A0; in the reach the one whose pose she has */dv:f=>{const i=f-O;return i>=j1?i-K:i>=s0?loop(i-s0):i-s0+ds;},
  // eye: place [x,y,z], heading, pitch, bank, lens; way: x, height, n, heading
  eye(f){f-=O;if(f<j1)return early(f);const o=t(),p=o.get(o.P,f),w=o.get(o.W,f);return{p:[p[0],p[1],-p[2]],h:w[0],v:w[1],r:w[2],F:w[3]};},
  cam(f){if(R.view){const w=R.view.w(f-R.view.f);return{p:[w[12],w[13],w[14]],w:[...w.slice(0,12),0,0,0,1],F:R.view.F};}const e=R.eye(f);return{p:e.p,w:M.mul(M.ry(-rad(e.h)),M.mul(M.rx(rad(e.v)),M.rz(rad(e.r)))),F:e.F};},
  way(f){f-=O;const o=t(),p=o.get(o.P,f);return{x:p[0],y:p[1],n:p[2],h:Math.atan2(p[3],p[4])*180/PI};},
  speed(f){const p=R.eye(f-.5).p,q=R.eye(f+.5).p;return Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);},
  nose:()=>0,near:f=>soft(q=>at(NEAR,q),3)(f-O),
  // how far the look of the dive (0) has gone over into that of the open sea (1)
  open:f=>sstep(a+O+4,a+O+84,f)};
 return R;})();
// pictures of world D beyond the dive; without a picture: whether the one flight is being drawn
const onCoast=f=>f!=null?f>=6000:!!(JX||JOURNEY);
