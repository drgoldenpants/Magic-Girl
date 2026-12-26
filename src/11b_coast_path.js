// ---------- the one flight from the end of the original dive to the ships (world D): she flies on over the very sea of the dive, pulls up over the low rocks and passes the liners ----------
// Same world as the dive: sea at y=0, x right, n=-z north, 1 unit = 2 m, its cliffs, its sky, its sun. Heading: degrees to the right of north.
// The dive is left at its picture d; that is picture a (+6000) here. K pictures between them do not exist: the low way along the long wall was cut out of the way itself, so that the ships lie nearer to the cliff (69c_short_coast.js, FILMSKIP).
// In the first BL pictures the way of the dive itself runs over into the one given here, so nothing jolts.
// Given are heading, height and speed by picture; the way is their sum. The ships (37_ships.js) are laid beside this way.
const COASTP=(()=>{const a=868,b=1204,d=704,K=a-d,BL=18,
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
 const t=()=>T||=make(),R={a:a+O,b:b+O,O,BL,d,K,/* the picture of the dive that is picture f here */back:f=>f-O-K,
  // eye: place [x,y,z], heading, pitch, bank, lens; way: x, height, n, heading
  eye(f){f-=O;const o=t(),p=o.get(o.P,f),w=o.get(o.W,f);return{p:[p[0],p[1],-p[2]],h:w[0],v:w[1],r:w[2],F:w[3]};},
  cam(f){if(R.view){const w=R.view.w(f-R.view.f);return{p:[w[12],w[13],w[14]],w:[...w.slice(0,12),0,0,0,1],F:R.view.F};}const e=R.eye(f);return{p:e.p,w:M.mul(M.ry(-rad(e.h)),M.mul(M.rx(rad(e.v)),M.rz(rad(e.r)))),F:e.F};},
  way(f){f-=O;const o=t(),p=o.get(o.P,f);return{x:p[0],y:p[1],n:p[2],h:Math.atan2(p[3],p[4])*180/PI};},
  speed(f){const p=R.eye(f-.5).p,q=R.eye(f+.5).p;return Math.hypot(q[0]-p[0],q[1]-p[1],q[2]-p[2]);},
  nose:()=>0,near:f=>soft(q=>at(NEAR,q),3)(f-O),
  // how far the look of the dive (0) has gone over into that of the open sea (1)
  open:f=>sstep(a+O+4,a+O+84,f)};
 return R;})();
// pictures of world D beyond the dive; without a picture: whether the one flight is being drawn
const onCoast=f=>f!=null?f>=6000:!!(JX||JOURNEY);
