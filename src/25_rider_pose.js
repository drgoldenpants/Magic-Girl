// ---------- how she sits in every shot: skeleton parameters per source frame (used by the page and by the cloth solver) ----------
// RIDER_KEYS[shot] (25a_rider_keys.js) holds the solved poses; shots without keys fall back to the older track in TRACKS.rider
const keysOf=f=>{const k=f<409||f>=784?shotAt(f)[0]:f<509?'D':'D2';return typeof RIDER_KEYS!=='undefined'&&RIDER_KEYS[k]?[k,RIDER_KEYS[k]]:[k,null];};
// her place and attitude in the picture without the trembling of the measurement: evened out over time (Gauss, CALM pictures wide), the two halves of the dive as one.
// In between: place on the screen and logarithm of the distance, so that she keeps to the course she takes on the screen
const CALM=4,calmTracks={};
function calmPose(f){const S=shotAt(f),a=S[1],n=S[2]-a,T=calmTracks[a]||=(()=>{const X=[];for(let i=0;i<n;i++){const r=spline(keysOf(a+i)[1].k,a+i),q=[r[0]/r[2],r[1]/r[2],Math.log(-r[2]),r[3],r[4],r[5]];if(i)for(let j=3;j<6;j++)q[j]-=TAU*Math.round((q[j]-X[i-1][j])/TAU);X.push(q);}
  const R=min(4*CALM,n-1),at=i=>i<0?X[0].map((v,j)=>2*v-X[-i][j]):i>=n?X[n-1].map((v,j)=>2*v-X[2*n-2-i][j]):X[i],W=[];let w=0;for(let d=-R;d<=R;d++){const e=Math.exp(-.5*(d/CALM)**2);W.push(e);w+=e;}
  return X.map((_,i)=>{const o=[0,0,0,0,0,0];for(let d=-R;d<=R;d++){const v=at(i+d),e=W[d+R]/w;for(let j=0;j<6;j++)o[j]+=v[j]*e;}return o;});})();
 const u=clamp(f-a,0,n-1),i=min(Math.floor(u),n-2),t=u-i,g=k=>T[max(0,min(n-1,k))],A=g(i-1),B=g(i),C=g(i+1),D=g(i+2),q=B.map((b,j)=>b+.5*t*(C[j]-A[j]+t*(2*A[j]-5*b+4*C[j]-D[j]+t*(3*(b-C[j])+D[j]-A[j])))),z=-Math.exp(q[2]);
 return[q[0]*z,q[1]*z,z,q[3],q[4],q[5]];}
function riderPose(f){const[k,K]=keysOf(f);
 if(K){const r=spline(K.k,f),c=calmPose(f);return{k,K,r,p:c.slice(0,3),ypr:c.slice(3,6),lean:r[6],tl:r[15]||(K.tail-.41)/.86,broom:[r[13],r[14]]};}
 const q=spline(TRACKS.rider[k],f);return{k,p:q.slice(0,3),ypr:q.slice(3,6),lean:q[6],tl:q[7]||1,broom:[q[8]||0,q[9]||0]};}
// the fits follow the clip's small head; she is drawn with the larger head of the figure (constant factor on the fitted size)
const HEADK=1.08;
// the backpack: each shot of the short film has a height and a size of its own for it, fitted to its camera (packUp, packS). In the one flight it is one bag on one back: it neither slides nor grows
const oneBag=P=>{if(JX||JOURNEY){P.packUp=0;P.packS=1;}return P;};
function riderParams(f,q){q=q||riderPose(f);const l=q.lean,e=RPOSE_X[q.k]?RPOSE_X[q.k](f,q):{};
 if(q.K){const r=q.r,K=q.K,P={...RIG.DEF,...K.P,headS:(K.headS||1)*HEADK,lean:l,twist:r[7],side:r[8],hyaw:r[9],hpitch:l*K.headUp+r[10],hroll:r[11],proll:r[12],...e};if(K.hands)freeHands(P,K,f);return oneBag(P);}
 const s=clamp((l-.45)/.75);return oneBag({...RIG.DEF,lean:l,hpitch:l*.62,gripL:[0,-.010,mix(-.200,-.40,s)],gripR:[0,-.010,mix(-.285,-.48,s)],...e});}
// hands off the stick: solved wrist, pointing and palm direction (K.hands), share 0..1 over time (K.off)
function freeHands(P,K,f){let O=null;const J=RIGDATA;for(const s in K.hands){let w=sstep(0,1,spline(K.off[s],f)[0]);
  // the one flight: in the rain (J) both hands hold on; over the evening sea (M) the right one lets go only when she has quite arrived there, and takes hold again before the climb
  if(JX||JOURNEY){if(K===RIDER_KEYS.J)w=0;else if(K===RIDER_KEYS.M)w*=sstep(3096,3118,f)*(1-sstep(3188,3206,f));}if(w<.001)continue;const h=spline(K.hands[s],f);let p=h.slice(0,3),a=h.slice(3,6),b=h.slice(6,9);
  if(w<.999){O=O||RIG.pose({...P,handL:null,handR:null});const m=O[BONE['ha'+s]],q=J['ha'+s],k=(x,y)=>V.mix(x,y,w);p=k(M.pt(m,J['wr'+s]),p);p[1]+=.10*sin(PI*w);p[0]+=(s==='L'?-1:1)*.06*sin(PI*w);a=k(M.dir(m,[q[0],q[1],q[2]]),a);b=k(M.dir(m,[q[4],q[5],q[6]]),b);}
  P['hand'+s]={p,a,b,w};}}
// extra pose changes per shot (hands off the stick, water), colours and gaze, shape of the broom
const RPOSE_X={G:f=>f<1106?{shrug:.044*(1-sstep(1090,1105,f))}:{}};
// key light on her in camera space: frame, direction, strength
const RKEY={G:[[1079,-.76,.50,-.42,6.4],[1092,-.78,.48,-.40,6.2],[1101,-.86,.42,-.30,5.6],[1112,-.90,.34,-.24,5.4],[1160,-.90,.32,-.24,5.4],[1200,-.80,.45,-.36,4.6],[1371,-.45,.80,-.30,3.4]]};
const keyAt=(k,f)=>spline(RKEY[k],f);
const RLOOK={G:f=>({gaze:f<1104?{cam:1-sstep(1094,1104,f)}:[0,-.02],amb:[.50,.46,.52],face:f<1104?[2.1,1.65,2.2]:[1.5,1.4,1.4],hairSun:1.5,pack:[1,.9,.95],straw:V.mix([1.15,1.10,1.15],[2.1,2.2,2.8],sstep(1290,1335,f)),hair:[.72,.60,.66],key:[...keyAt('G',f),[1,.80,.66]],rim:[.7,.5,.2,.10,[.5,.6,1]]})};
const RBROOM={G:f=>({rad:spline([[1079,.72],[1200,.80],[1250,.95],[1310,1.24],[1371,1.32]],f)[0],rag:.25+.25*sstep(1240,1310,f),hollow:.25+.65*sstep(1215,1290,f)})};
// length, radius, yaw, pitch of the bristles | raggedness, lift, sway, flare | flat: height of the cross-section, hollow: dark end, lock: gathered in locks, gap: dark gaps between the straws | soft: blur of the tips, n: share of the straws drawn (fewer are thicker) | front end of the stick
const broomShape=(q,o={})=>({br:[q.tl||1,o.rad||1,q.broom[0],q.broom[1]],bq:[o.rag??.25,o.lift||0,o.sway??1,o.flare||0],bs:[o.flat??1,o.hollow??.8,o.lock??1,o.gap??.45],soft:o.soft??1,n:o.n??1,tip:q.K?q.K.tip:.80});
