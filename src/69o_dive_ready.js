// ---------- at the edge of the cliff she gets ready for the dive (wish of the owner) ----------
// She sits up while the broom comes to rest and hangs there almost still (the owner found the first version shook far too much): only one slow, very small sway is left.
// The wind shows in the cloth instead: it comes steadily from her right, from the sea, with two stronger gusts, and long waves run through skirt and sleeves to their edges; hair, bow and straw go the same way.
// Her way into the dive is one line: she looks down over the edge, the right hand goes forward and takes hold, then the left, elbows in, she lies down along the stick, knees drawn up, the nose tips down, a short still moment, and she goes.
// f: picture of the dive as DIVEACT (11_dive_path.js) counts it. All of it is a pure function of the picture.
const DIVEREADY=(()=>{
 const D={off:!NEWWAY||0,N0:1553/* picture of the flight less this is f */,A:448,Z:606,
  // the wind: 0 none, 1 a strong gust; it blows from her right to her left all the time
  WIND:[[444,0],[460,.50],[470,.62],[480,.98],[491,.64],[501,.58],[512,1],[524,.66],[536,.92],[548,.60],[558,.38],[570,0],[584,0]],
  // the sway: how much of it there is; one to and fro takes SWAY pictures. While she hovers the wind pushes her about a little; it dies down as she makes ready
  CALM:[[446,0],[464,1],[524,1],[546,.25],[558,0],[566,0]],SWAY:58,
  // [picture, bent forward, head up (+) or down, head turned (right is +)]
  BODY:[[448,1.05,.72,0],[460,.74,.40,0],[471,.50,.06,.05],[480,.50,-.26,.22],[489,.54,-.46,.32],[497,.55,-.44,.28],[506,.58,-.14,.08],[515,.74,.26,0],[523,1.06,.70,0],[530,1.32,.96,0],[536,1.40,1.05,0],[541,1.42,1.08,0],[550,1.44,1.12,0],[566,1.36,1.02,0],[584,1.24,.84,0],[606,1.17,.74,0]],
  // where the hands hold the stick (metres before the seat)
  RH:[[448,-.220],[468,-.165],[494,-.165],[504,-.300],[560,-.300],[590,-.225],[606,-.220]],LH:[[448,-.135],[468,-.075],[505,-.075],[516,-.215],[524,-.24],[533,-.38],[560,-.38],[590,-.150],[606,-.135]],
  // a hand is off the stick on its way forward: [leaves, on its way, there, has taken hold], and how far it goes up and out meanwhile (metres, small: it stays near the stick)
  HAND:{R:[492,497,501,506],L:[503,508,513,518]},OUT:{R:[.21,.06,-.10],L:[.13,.055,-.12]},
  // elbows drawn in when she lies; feet drawn up then (knees come up under the skirt)
  EL:[.52,-.62,.32],FEET:[.026,-.030]};
 const g5=glide5,soft=(K,f)=>{let s=0,w=0;for(let i=-3;i<=3;i++){const e=exp(-i*i/4);s+=e*spline(K,f+i*1.2)[0];w+=e;}return s/w;};
const T_=DIVECLOCK,wind=D.wind=f=>f<=444||f>=584?0:soft(D.WIND,f),calm=f=>f<=446||f>=566?0:soft(D.CALM,f),sway=D.sway=(f,q=0)=>calm(f)*sin((f-462-q)*TAU/D.SWAY);
 const w=D.w=r=>{const f=T_(r);return D.off?0:g5(D.A,D.A+20,f)*(1-g5(576,D.Z,f));};   // r: picture as the film counts, f: as the dive counts (DIVECLOCK)
 // a hand from where the pose has it to wrist p, pointing a, palm b
 const hand=(P,s,k,p,a,b)=>{if(k<.001)return;const J=RIGDATA,m=RIG.pose({...P,['hand'+s]:null})[BONE['ha'+s]],q=J['ha'+s],n=V.norm;P['lift'+s]=1;P['hand'+s]={p:V.mix(M.pt(m,J['wr'+s]),p,k),a:n(V.mix(M.dir(m,q.slice(0,3)),a,k)),b:n(V.mix(M.dir(m,q.slice(4,7)),b,k)),w:k};};
 // the cloth over the shoulder was sewn for arms that reach forward; over hanging ones it stood up in a point. It is let down onto the shoulder, softly, seen from the chest
 // SLIM: sleeves of an arm that no longer hangs lie closer; LEN: length of the sleeve, a little shorter while a hand is on its way
 D.SOFT={LEN:[.90,.72],SLIM:.30};
 D.slim=(D_,P,O,b)=>{const J=RIGDATA;D_.wv.forEach((B,k)=>{const s='LR'[k],S=M.pt(O[4+k],J['sh'+s]),E=M.pt(O[6+k],J['el'+s]),Z=M.pt(O[6+k],J['wr'+s]),near=(p,a,c)=>{const d=V.sub(c,a),t=clamp(V.dot(V.sub(p,a),d)/V.dot(d,d));const q=V.mad(a,d,t);return[q,V.len(V.sub(p,q))];};
  for(let n=0;n<B.i.length;n++){const j=3*B.i[n],p=[P[j],P[j+1],P[j+2]],[a,x]=near(p,S,E),[c,y]=near(p,E,Z),t=sstep(-.03,.03,x-y),q=V.mix(a,c,t),e=B.w[n]*b*D.SOFT.SLIM;for(let i=0;i<3;i++)P[j+i]+=(q[i]-p[i])*e;}});};
 const off=(s,f)=>{const h=D.HAND[s];return g5(h[0],h[1],f)*(1-g5(h[2],h[3],f));};D.up=r=>max(off('L',T_(r)),off('R',T_(r)));   // one of the hands is off the stick
 D.CAP=[.022,.011];D.cap=(D_,P,O,b)=>{const m=O[1],q=M.invRigid(m),R=D_.RF,y0=RIGDATA.shR[1]+D.CAP[0],r=D.CAP[1],J=RIGDATA,h=['L','R'].map((s,k)=>sstep(-.05,-.55,V.norm(M.dir(q,V.sub(M.pt(O[6+k],J['el'+s]),M.pt(O[4+k],J['sh'+s]))))[1]))/* only as far as the arm hangs */;for(let i=0;i<D_.nf;i++){const j=3*i,x=abs(R[j]);if(x<.05||R[j+1]<.36)continue;const y=q[1]*P[j]+q[5]*P[j+1]+q[9]*P[j+2]+q[13]-y0;if(y<=0)continue;const d=(r*Math.tanh(y/r)-y)*b*h[R[j]<0?0:1]*sstep(.05,.085,x);for(let k=0;k<3;k++)P[j+k]+=m[4+k]*d;}};
 D.pose=(P,r)=>{const f=T_(r),k=w(r);if(!(k>0))return P;const z=min(P.gripL[2],P.gripR[2]),o={...P},b=spline(D.BODY,clamp(f,448,606)),c=sway(r,5),br=sin((r-448)*.115)*calm(r),in_=g5(514,524,f)*(1-g5(526,534,f)),low=g5(516,533,f)*(1-g5(570,606,f));
  o.catZ=z-RCAT.gap-RCAT.back*RCAT.k;   // the cat stays where it sits
  o.lean=mix(P.lean,b[0]+.010*br,k);o.hpitch=mix(P.hpitch==null?P.lean*.62:P.hpitch,b[1]+.010*br,k);o.hyaw=mix(P.hyaw||0,b[2],k);
  // she gives way to the sway, a little later; her head stays level
  o.side=mix(P.side||0,-.045*c+.055*g5(474,488,f)*(1-g5(496,510,f)),k);o.twist=mix(P.twist||0,.05*(off('L',f)-off('R',f)),k);o.hroll=mix(P.hroll||0,.030*c,k);
  o.shrug=(P.shrug||0)+k*(.004*br+.016*in_+.018*low);
  o.gripL=[0,P.gripL[1],mix(P.gripL[2],soft(D.LH,f),k)];o.gripR=[0,P.gripR[1],mix(P.gripR[2],soft(D.RH,f),k)];
  // knees: the feet come up and nearer as she lies down
  for(const s of'LR')if(P['ank'+s])o['ank'+s]=V.add(P['ank'+s],[0,D.FEET[0]*low*k,D.FEET[1]*low*k]);
  // elbows: hanging loose while she sits, drawn in before the start
  for(const s of'LR'){const g=s==='L'?-1:1,p=P['pole'+s]||[g*.75,-.10,.55];o['pole'+s]=V.mix(V.mix(p,[g*.80,-.45,.35],k*(1-low)),[g*D.EL[0],D.EL[1],D.EL[2]],k*low);}
  // a hand that would not reach takes the stick a little nearer
  for(let n=0;n<4;n++){const O=RIG.pose({...o,handL:null,handR:null});for(const[s,i]of[['L',10],['R',11]]){const h=M.pt(O[i],RIGDATA['gc'+s]),q=o['grip'+s],e=q[2]<h[2]?V.len(V.sub(h,q)):0;o['grip'+s]=[q[0],q[1],q[2]+1.1*e];}}
  // one hand after the other opens, goes forward close to the stick and closes again
  for(const s of'RL'){const l=off(s,f)*k;if(l<=.001)continue;const g=s==='L'?-1:1,O=RIG.pose({...o,['hand'+s]:null}),m=O[BONE['ha'+s]],q=RIGDATA['ha'+s],p=M.pt(m,RIGDATA['wr'+s]);hand(o,s,l,V.add(p,[g*D.OUT[s][0],D.OUT[s][1],D.OUT[s][2]]),V.norm(V.add(M.dir(m,q.slice(0,3)),[g*.15,.08,-.35])),M.dir(m,q.slice(4,7)));o['pole'+s]=V.mix(o['pole'+s],[g*1.0,-.10,.30],l);}
  return o;};
 // what the air does to the broom itself: added to her seat before the camera [right, up, back, yaw, pitch, roll]. About a fifth of what it was, one slow to and fro
 // While she hovers the wind carries her a hand's breadth to and fro, a gust leans on her and lets go again; every part swings slowly and a little after the other, nothing is quick
 D.push=f=>{if(D.off)return[0,0,0,0,0,0];const c=sway(f),k=calm(f),s2=k*sin((f-455)*TAU/83+.9),u=k*sin((f-462)*TAU/71+.4),g=k*(wind(f-3)-.68);
  return[.075*c+.040*s2-.10*g,.040*u+.012*s2+.02*g,.030*k*sin((f-470)*TAU/96),.050*sway(f,6)+.022*s2+.05*g,.022*sway(f,16)+.012*u,-.075*sway(f,3)-.022*s2+.11*g];};
 // ---- the wind in what hangs on her. All goes to her left (-x); waves run outward along hair and cloth, so a place on the cloth moves to and fro and never upward
 const flow=D.flow={
  hair(G,f){const W=wind(f);for(let g=0;g<G.length/45;g++){const o=g*45,q=g*2.399;for(let i=1;i<15;i++){const u=i/14,j=o+3*i,e=Math.pow(u,1.4);G[j]-=W*e*(.068+.022*sin(f*.46-3.6*u+.5*sin(q)));G[j+1]+=W*e*.007*sin(f*.46-3.6*u+1.3+.5*sin(q));}}},
  // skirt: the side away from the wind blows out, the side towards it only lies closer (it must not go through her legs); long waves from the waist to the hem, the hem itself flutters
  hem(D_,P,O,f){const W=wind(f);if(W<=0)return;const{l,v,a}=DRESSFOLD.at(D_),x=M.dir(O[0],[1,0,0]),z=M.dir(O[0],[0,0,1]);for(let u=0;u<l.length;u++){const j=3*l[u],s=clamp(v[u],0,1),an=a[u],lee=.5-.5*sin(an),e=s*s,
    wave=.5+.5*sin(f*.34-5.2*s+1.1*sin(an+.6)),flut=sin(f*.86-3*s+2.6*an)*e*e,y=W*(e*(.008+.075*lee)+Math.pow(s,1.5)*.042*wave*(.22+.78*lee)+.010*flut*(.30+.70*lee)),out=W*Math.pow(s,1.5)*(.026*wave+.007*(flut+1));
    for(let i=0;i<3;i++)P[j+i]+=-x[i]*y+(x[i]*sin(an)+z[i]*cos(an))*out;}},
  // sleeves: their openings are drawn to the same side and flap
  sleeves(D_,P,O,f,b){const W=wind(f)*b;if(W<=0||!D_.wv)return;const x=M.dir(O[1],[1,0,0]);D_.wv.forEach((B,k)=>{for(let n=0;n<B.i.length;n++){const j=3*B.i[n],o=clamp(B.la[n]/B.end,0,1),y=W*B.w[n]*o*o*(.020+.016*sin(f*.62-4.2*o+1.3*k+.8*sin(B.an[n])));for(let i=0;i<3;i++)P[j+i]-=x[i]*y;}});}};
 const n=()=>JNOW==null?-1:JNOW-D.N0;D.f=n;
 {const own=riderUpdate;riderUpdate=function(it){const f=n();if(it.kind==='rider2'&&w(f)>0&&!it.rdy&&!it.land&&!it.takeoff&&!(JX&&JX.peek)){it.rdy=1;it.P0=D.pose(it.P0||it.P,f-.5);it.P=D.pose(it.P,f);if(it.broom){const b=it.broom.br.slice();b[2]-=wind(f)*(.075+.018*sin(f*.40));it.broom={...it.broom,br:b};}
   const a=ff=>ff-it.f>-.01?f:f-.5,c=it.clothx||{hem:1,dress(){},hair(){},bow:o=>o,settle(){}};
   it.clothx={...c,hair:(G,R)=>{if(c.hair)c.hair(G,R);flow.hair(G,f);},bow:(o,B)=>SLALOM.CL.bow(c.bow?c.bow(o,B)||o:o,B,-wind(f)*(.9+.35*sin(f*.55))),settle:(D_,P,O,ff)=>{if(c.settle)c.settle(D_,P,O,ff);const g=a(ff);
    /* the stored sleeve belongs to an arm of one who lies flat; as she sits up it stood beside her neck like a horn. Here both hang from her arms like a bell */{const b=w(g);if(b>0){WAVE.bell(D_,P,O,g,{w:[b,b],len:mix(D.SOFT.LEN[0],D.SOFT.LEN[1],D.up(g)),air:[-.75*wind(g),0,.40],rd:.075});D.slim(D_,P,O,b);D.cap(D_,P,O,b);flow.sleeves(D_,P,O,g,b);}}flow.hem(D_,P,O,g);}};}return own(it);};}
 return D;})();
