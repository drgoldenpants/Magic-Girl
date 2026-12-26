// Puts the dress on: colliders, belt, straps, neckline; and the pre-roll from the standing rest pose to the riding pose.
import fs from'fs';import path from'path';import crypto from'crypto';import{fileURLToPath}from'url';import{Grid,ell,caps,smin,rbox}from'./cloth.mjs';import{Garment}from'./garment.mjs';
export const HERE=path.dirname(fileURLToPath(import.meta.url)),ROOT=path.join(HERE,'../..'),CACHE=process.env.RCACHE||'/tmp/claude-0/s/147426593606/scratchpad/bl/cache';
const src=n=>fs.readFileSync(path.join(ROOT,'src',n),'utf8');
export const LIB=new Function(['00_math.js','23_rig_data.js','24_rig.js'].map(src).join('\n')+';return{RIG,RIGDATA,M,V,BONE,NBONE,mix,sstep,clamp,noise1,noise3,spline};')();
const{RIG,RIGDATA:J,M,V,mix,sstep}=LIB;
const TJ=JSON.parse(fs.readFileSync(path.join(HERE,'torso.json')));
export const PACK={c:[0,.347,.174],b:[.128,.142,.069],r:.036},BELTY=.232;
// clothed torso (torso.json, also used by parts_gear.py for the straps)
export const mannequin=(x,y,z)=>{const X=Math.abs(x),T=TJ,B=T.blend;let d=ell(X,y,z,...T.chest);d=smin(d,ell(X,y,z,...T.waist),B[0]);d=smin(d,ell(X,y,z,...T.hips),B[1]);d=smin(d,caps(X,y,z,...T.shoulder),B[2]);d=smin(d,caps(x,y,z,...T.collar),B[3]);return smin(d,caps(x,y,z,...T.neck),B[4]);};
export const STRAP=TJ.strap;
const segd=(p,a,b)=>{const d=V.sub(b,a),h=Math.min(1,Math.max(0,V.dot(V.sub(p,a),d)/V.dot(d,d)));return V.len(V.sub(p,V.mad(a,d,h)));};
// the mesh of the dress: the fine one of the solver, or (MESH=coarse) the coarse one for quick tests
export function loadDress(){const j=JSON.parse(fs.readFileSync(CACHE+'/dress.json')),co=process.env.MESH==='coarse',b=fs.readFileSync(CACHE+(co?'/dress_c.bin':'/dress.bin')),a=b.buffer.slice(b.byteOffset,b.byteOffset+b.length);const n=co?j.nc:j.n,t=co?j.tc:j.t;return{...j,n,t,coarse:co,ring:j.ring.filter(r=>r[0]<n),pos:new Float32Array(a,0,3*n),tri:new Int32Array(a,12*n,3*t),lab:new Int32Array(a,12*n+12*t,n),diag:new Int32Array(a,16*n+12*t,t)};}
// the shorts sit on the pelvis (root bone), which stays on the broom when the torso leans
export const pelvis=(x,y,z)=>smin(ell(Math.abs(x),y,z,[.068,.108,0],[.087,.094,.086]),ell(x,y,z,[0,.110,0],[.100,.092,.085]),.03);
// limbs, stick and bristles as capsules [a,b,radius a,radius b,friction]; q: offset of the stick while she gets on, br: length, radius, yaw, pitch of the bristles
export function capsules(O,q=0,br=[1,1,0,0]){const P=(b,p)=>M.pt(O[LIB.BONE[b]],p),c=[];for(const s of'LR'){const S=J['sh'+s],E=J['el'+s],W=J['wr'+s],G=J['gc'+s],H=J['hip'+s],K=J['kn'+s],A=J['an'+s];
  c.push([P('ua'+s,V.mix(S,E,.06)),P('ua'+s,E),.0285,.0258,.25],[P('fa'+s,E),P('ha'+s,W),.0258,.0175,.22],[P('ha'+s,W),P('ha'+s,V.mad(G,V.sub(G,W),.35)),.018,.030,.22],[P('th'+s,H),P('th'+s,K),.071,.051,.45],[P('sh'+s,K),P('sh'+s,A),.046,.027,.3],[P('ft'+s,V.add(A,[s==='L'?-.006:.006,-.052,.006])),P('ft'+s,V.add(A,[s==='L'?-.006:.006,-.050,-.128])),.037,.034,.3]);}
 const e=[Math.sin(br[2])*Math.cos(br[3]),Math.sin(br[3]),Math.cos(br[2])*Math.cos(br[3])],L=.80*br[0];c.push([[0,q,.41],[0,q,.50],.050,.058*mix(1,br[1],.35),.3],[[0,q,.50],V.mad([0,q,.46],e,L),.056*mix(1,br[1],.6),.165*br[1],.3]);return c;}
// what the coarse mesh needs instead of the values of MAT in garment.mjs
export const COARSE={selfT:.0085,nvis:3,bend:7e-5,rod:.024,thick:.007};
// where a vertex belongs: sleeve (0..1), skirt (0..1), distance along the sleeve
export function regions(D){const n=D.n,o={sleeve:new Float32Array(n),skirt:new Float32Array(n),along:new Float32Array(n)};for(let i=0;i<n;i++){const p=[D.pos[3*i],D.pos[3*i+1],D.pos[3*i+2]],s=p[0]<0?0:1,S=J['sh'+'LR'[s]],a=D.arm[s],d=V.sub(p,S),t=V.dot(d,a),r=V.len(V.mad(d,a,-t));o.along[i]=t;o.sleeve[i]=p[1]>.20&&r<.12?sstep(.045,.095,t):0;o.skirt[i]=sstep(.225,.120,p[1])*(1-o.sleeve[i]);}return o;}
export function outfit(o={}){const D=loadDress(),n=D.n,reg=regions(D),pos=D.pos,at=i=>[pos[3*i],pos[3*i+1],pos[3*i+2]];
 // rows near the openings are turned hems: heavier and stiffer
 const near=new Float32Array(n).fill(9);{const A=Array.from({length:n},()=>[]);for(let t=0;t<D.t;t++)for(let k=0;k<3;k++){const a=D.tri[3*t+k],b=D.tri[3*t+(k+1)%3],l=V.len(V.sub(at(a),at(b)));A[a].push(b,l);A[b].push(a,l);}let q=[];for(let i=0;i<n;i++)if(D.lab[i]>=0){near[i]=0;q.push(i);}while(q.length){const nx=new Set();for(const i of q)for(let k=0;k<A[i].length;k+=2){const j=A[i][k],d=near[i]+A[i][k+1];if(d<near[j]-1e-9&&d<.03){near[j]=d;nx.add(j);}}q=[...nx];}}
 // the last third of the skirt is weighted at the back, so that it hangs over the seat and the start of the straw
 const heavy=new Float32Array(n).fill(1);{for(let i=0;i<n;i++){const az=Math.abs(Math.atan2(pos[3*i],pos[3*i+2]-.004)),hy=-.112-.14*pos[3*i+2],t=(pos[3*i+1]-hy)/(BELTY-hy);heavy[i]=1+(o.heavy??1.5)*reg.skirt[i]*sstep(1.9,1.1,az)*sstep(.40,.10,t);}}
 // the cloth is cut wider than it is worn where the belt and the straps gather it: that is where its folds begin
 const ga=o.gather||[.16,.05],full=new Float32Array(n).fill(1);{const rib=STRAP.slice(1,-1);for(let i=0;i<n;i++){const p=at(i),e=(p[1]-BELTY)/.045;let m=9;const q=[Math.abs(p[0]),p[1],p[2]];if(p[1]>.27)for(let k=1;k<rib.length;k++)m=Math.min(m,segd(q,rib[k-1],rib[k]));full[i]=1+(1-reg.sleeve[i])*(ga[0]*Math.exp(-e*e)+ga[1]*sstep(.055,.020,m));}}
 const hem=near.map(d=>sstep(.024,.010,d)),order=Array.from({length:n},(_,i)=>reg.sleeve[i]>.5?reg.along[i]:.56-pos[3*i+1]),C=new Garment({pos,tri:D.tri,diag:D.diag,hem,heavy,full:o.full||full,order,mat:{...(D.coarse?COARSE:{}),...o.mat}});
 const G=new Grid(mannequin,[-.20,-.03,-.13],[.20,.70,.13],.005),B=PACK,GP=new Grid((x,y,z)=>rbox(x,y,z,B.c,B.b,B.r),[-.18,.15,.07],[.18,.55,.30],.006),GH=new Grid(pelvis,[-.19,-.03,-.13],[.19,.24,.13],.005),info={n,belt:0,strap:0,neck:0,cuff:0,lap:0,cover:0};
 const onto=(p,off)=>{let q=p.slice();for(let k=0;k<8;k++){if(!G.at(...q))break;q=V.mad(q,[G.gx,G.gy,G.gz],off-G.d);}return q;},SL=STRAP.map(q=>onto(q,.0035)),strap=p=>{const q=[Math.abs(p[0]),p[1],p[2]];let m=9;for(let i=1;i<SL.length;i++)m=Math.min(m,segd(q,SL[i-1],SL[i]));return m;};
 for(let i=0;i<n;i++){const p=at(i);if(reg.sleeve[i]>.3||D.lab[i]===1)continue;
  if(Math.abs(p[1]-BELTY)<.019){C.attach(i,0,onto(p,.0035),p[2]<-.02?.03:3e-3);info.belt++;continue;}   // the hip belt of the backpack
  if(p[1]>.25&&!(p[1]>.45&&near[i]<.012)){const q=onto(p,.0035);if(strap(q)<.013){C.attach(i,0,q,8e-3,0,0,[0,6]);info.strap++;continue;}}
  }
 for(const[i,x,y,z,w]of D.ring){C.attach(i,0,[x,y,z],1.5e-3,9,w);info.neck++;}   // the ring of the neckline lies on the skin of the neck
 for(let i=0;i<n;i++){C.sig[i]=reg.skirt[i];C.pr[i]=reg.sleeve[i]*sstep(.10,.24,reg.along[i]);}
 // the skirt in its own measure: a = direction from the middle (0 behind her, +-pi in front), s = way down from the belt, S = that way at the hem
 const sk=[],NB=72,mx=new Float64Array(NB),bin=a=>((Math.round((a/Math.PI+1)*NB/2)%NB)+NB)%NB;for(let i=0;i<n;i++)if(reg.skirt[i]>.6){const x=pos[3*i],z=pos[3*i+2]-.004,a=Math.atan2(x,z),s=Math.hypot(BELTY-pos[3*i+1],Math.max(0,Math.hypot(x,z)-.09));sk.push({i,a,s,x});mx[bin(a)]=Math.max(mx[bin(a)],s);}for(const q of sk){const b=bin(q.a);q.S=(mx[(b+NB-1)%NB]+2*mx[b]+mx[(b+1)%NB])/4;}
 const rf=sk.filter(q=>pos[3*q.i+2]>-.05),lp=sk.filter(q=>q.s/q.S>.55&&Math.abs(q.a)>1.15);C.cover=[...rf,...lp].map(q=>q.i);info.cover=rf.length;info.lap=lp.length;info.tether=C.tether();
 return{C,D,G,GP,GH,reg,info,rf,lp};}
// air speed in rider space: mean wind, gusts and travelling eddies, calmer behind the body
export function makeWind(seed=1){const w=[];let s=seed;const R=()=>{s=Math.imul(s^s>>>15,2246822507)+0x9E3779B9|0;s^=s>>>13;return((s>>>0)%1e6)/1e6;};for(let i=0;i<9;i++){const L=[.62,.50,.40,.31,.25,.20,.16,.125,.10][i],k=2*Math.PI/L,th=R()*6.283,ph=Math.acos(R()*2-1);const d=[Math.sin(ph)*Math.cos(th),Math.cos(ph),Math.sin(ph)*Math.sin(th)*.6];const l=Math.hypot(...d),q=[d[0]/l,d[1]/l,d[2]/l];let a=[R()-.5,R()-.5,(R()-.5)*.7];const e=a[0]*q[0]+a[1]*q[1]+a[2]*q[2];a=[a[0]-e*q[0],a[1]-e*q[1],a[2]-e*q[2]];const m=Math.hypot(...a)+1e-6,A=Math.pow(L/.62,.45);w.push([q[0]*k,q[1]*k,q[2]*k,R()*6.283,a[0]/m*A,a[1]/m*A,a[2]/m*A]);}
 return(U,turb,gust=.18)=>{const S=Math.hypot(...U);return(x,y,z,T,o)=>{const g=1+gust*(Math.sin(T*2.1+seed)*.5+Math.sin(T*4.7+1.3*seed)*.3+Math.sin(T*9.1+2.1*seed)*.2);let a=0,b=0,c=0;const X=x-U[0]*T*.8,Y=y-U[1]*T*.8,Z=z-U[2]*T*.8;for(let i=0;i<9;i++){const e=w[i],s=Math.sin(e[0]*X+e[1]*Y+e[2]*Z+e[3]);a+=e[4]*s;b+=e[5]*s;c+=e[6]*s;}
  const e1=x/.17,e2=(y-.24)/.26,sh=1-.30*Math.exp(-(e1*e1+e2*e2))*(z<-.02?0:z>.10?1:(z+.02)/.12)*(z>.55?0:z>.30?(.55-z)/.25:1),tb=turb*S*(1.35-.35*sh)*.5;o[0]=U[0]*g*sh+a*tb;o[1]=U[1]*g*sh+b*tb;o[2]=U[2]*g*sh+c*tb;};};}
// air for the dress: waves that travel with the wind. Their phase is carried from frame to frame, so a changing wind never makes them jump;
// they drift slower than the air (as folds do) long waves about one every two seconds, short ones about one a second: heavy cloth
export function airstream(seed=1){let s=seed*7919;const R=()=>{s=Math.imul(s^s>>>15,2246822507)+0x9E3779B9|0;s^=s>>>13;return((s>>>0)%1e6)/1e6;},LN=[1.05,.80,.62,.49,.39,.31,.25],nw=Math.sqrt(LN.reduce((a,L)=>a+L/LN[0],0)/2),w=LN.map(L=>{const d=V.norm([(R()-.5)*1.1,(R()-.5)*.9,1]),q=[(R()-.5)*1.1,R()<.5?-1:1,(R()-.5)*.6],a=V.norm(V.mad(q,d,-V.dot(q,d))),A=Math.sqrt(L/LN[0])/nw;return{L,k:V.mul(d,2*Math.PI/L),d,a:V.mul(a,A),ph:R()*6.283};});
 return(U,dt=1/30,slow=.34)=>w.map(q=>{const c=V.dot(U,q.d)*slow,m=.55*Math.pow(1.05/q.L,.45)*q.L,p0=q.ph;q.ph-=2*Math.PI/q.L*Math.max(-m,Math.min(m,c))*dt;return[...q.k,p0,q.ph,...q.a];});}
// What keeps her covered, as soft one-sided walls for the points of the skirt (planes n, d: n.x <= d).
// Roof: back and sides stay under a bell that starts at the belt with the slope q[0] and ends at the hem with the slope q[1] (radians below the horizontal), steeper behind her than at her sides, and never cuts into the hips.
// Lap: front and sides do not slide up the thighs: the hem stays at least the share q[2] of the thigh away from the hip, less at the sides.
export function shape(X){const{rf,lp}=X,H=TJ.hips,TH=['L','R'].map(s=>[J['hip'+s],J['kn'+s]]);return(F,q,o)=>{const T=F.O[1],inv=M.invRigid(T);let k=0;
 for(const{a,s,S}of rf){const c=Math.max(0,Math.cos(a)),s0=q[0]*(.80+.35*c),s1=q[1]*(.88+.12*c),N=6,ca=Math.cos(a),sa=Math.sin(a);let pr=0,py=0;for(let m=0;m<N;m++){const e=s0+(s1-s0)*Math.pow((m+.5)/N*s/S,1.2);pr+=Math.cos(e)*s/N;py+=Math.sin(e)*s/N;}
  const e=s0+(s1-s0)*Math.pow(s/S,1.2),n=[sa*Math.sin(e),Math.cos(e),ca*Math.sin(e)],b=M.pt(T,[.097*sa,BELTY,.004+.092*ca]),d=M.dir(inv,n),h=V.dot(n,M.pt(T,H[0]))+Math.hypot(d[0]*H[1][0],d[1]*H[1][1],d[2]*H[1][2]);o[k++]=n[0];o[k++]=n[1];o[k++]=n[2];o[k++]=Math.max(V.dot(n,[b[0]+sa*pr,b[1]-py,b[2]+ca*pr]),h)+.014;}
 const L=TH.map(([a,b],i)=>{const A=M.pt(F.O[12+i],a),B=M.pt(F.O[12+i],b),d=V.sub(B,A),l=V.len(d);return{A,d:V.mul(d,1/l),l};});
 for(const{a,s,S,x}of lp){const w=sstep(-.05,.05,x),d=V.norm(V.mix(L[0].d,L[1].d,w)),A=V.mix(L[0].A,L[1].A,w),f=q[2]*mix(.68,1,sstep(1.4,2.4,Math.abs(a)));o[k++]=-d[0];o[k++]=-d[1];o[k++]=-d[2];o[k++]=-(V.dot(d,A)+f*L[0].l-(S-s)*1.12);}
 return o;};}
// most rearward gripping hand: cloth on the stick stays behind it
export const guardOf=F=>{let z=-9;for(const s of'LR'){const p=M.pt(F.O[LIB.BONE['ha'+s]],J['gc'+s]);if(Math.abs(p[0])<.07&&Math.abs(p[1]-(F.q||0))<.09)z=Math.max(z,p[2]);}return z>-9?z+.050:-.60;};
// the frames cloth is held by: 0 torso, 1 backpack, 2 3 thighs, 4 5 upper arms, 6 7 forearms, 8 hips, 9 neck
const FR=F=>[F.O[1],F.P,F.O[12],F.O[13],F.O[4],F.O[5],F.O[6],F.O[7],F.O[0],F.O[2]];
export const colliders=X=>[{grid:X.G,frame:0,mu:.35,th:.004},{grid:X.GP,frame:1,mu:.3,th:.004},{grid:X.GH,frame:8,mu:.35,th:X.C.mat.thick}];
export function envFor(F0,F1,rod=.0205){const a=capsules(F0.O,F0.q,F0.br),b=capsules(F1.O,F1.q,F1.br),A=FR(F0),B=FR(F1);return{stick:{q0:F0.q||0,q1:F1.q||0,r:rod,z0:-.92,z1:.44,up:(F0.q||0)<-.001},caps:a.map((c,i)=>[c[0],c[1],b[i][0],b[i][1],c[2],c[3],c[4]]),frames:A.map((m,i)=>[m,B[i]])};}
export function frameAt(P,k,D){ // k 0..1: standing rest pose with the arms straight in the sleeves -> riding pose with parameters P
 const O1=RIG.pose(P);if(k>=1)return{O:O1,P:O1[1],q:0};const e=sstep(0,1,k),pr={...P,lean:P.lean*e,side:(P.side||0)*e,twist:(P.twist||0)*e,seat:V.mul(P.seat||RIG.DEF.seat,e)},mi=(a,b)=>V.mix(a,b,e);
 for(const s of'LR'){const i=s==='L'?0:1,ha=J['ha'+s],R=O1[10+i],W=M.pt(R,J['wr'+s]),a0=D.arm[i],b0=V.norm(V.cross(a0,[i?1:-1,0,0])),L=V.len(V.sub(J['el'+s],J['sh'+s]))+V.len(V.sub(J['wr'+s],J['el'+s]));pr['hand'+s]={p:mi(V.mad(J['sh'+s],a0,.985*L),W),a:mi(a0,M.dir(R,[ha[0],ha[1],ha[2]])),b:mi(b0,M.dir(R,[ha[4],ha[5],ha[6]]))};pr['pole'+s]=P['pole'+s]||[(i?1:-1)*.75,-.10,.55];pr['ank'+s]=mi(V.add(J['an'+s],[0,.004,0]),P['ank'+s]||RIG.DEF['ank'+s]);}
 pr.toe=(P.toe??RIG.DEF.toe)*e;const O=RIG.pose(pr),c=O[1].slice(),q=-.85*(1-sstep(.10,.95,k)),d=M.dir(O[1],[0,0,.14*(1-sstep(.45,1,k))]);c[12]+=d[0];c[13]+=d[1];c[14]+=d[2];return{O,P:c,q};}
// one film frame of the dress: X = outfit, A and B = poses at its start and end, wa and wb = wind rows [side, up, back, gusts], sk = row of SKIRT, ta and tb = [slope of the roof at the belt, at the hem, covered share of the thigh] (see shape)
export function stepDress(X,A,B,wa,wb,sk,ta,tb,o={}){const{C}=X;if(!C.isReady){C.ready(capsules(A.O).length,colliders(X),7);X.air=airstream(o.seed||3);X.shape=shape(X);X.pl=[new Float64Array(4*C.cover.length),new Float64Array(4*C.cover.length)];X.soft=new Float64Array(C.cover.length);
  X.size=C.cover.map((i,k)=>2.7e-5*C.mat.rho/C.m[i]*(k<X.rf.length?1:1/Math.max(.05,sstep(1.1,1.5,Math.abs(X.lp[k-X.rf.length].a)))));}   // the same softness per area on every mesh
 for(let k=0;k<X.size.length;k++)X.soft[k]=X.size[k]*(k<X.rf.length?1:(sk.lc??30)/sk.c);
 const U=[wa.slice(0,3),wb.slice(0,3)],S=[wa,wb].map(k=>[k[0]*sk.w[0],k[1]*.2+sk.w[1],k[2]*sk.w[2]]),L=U.map(V.len),G=1.25;X.shape(A,ta,X.pl[0]);X.shape(B,tb,X.pl[1]);
 C.step({...envFor(A,B,C.mat.rod),g:o.g,om:o.om,al:o.al,pull:o.pull,flut:sk.flut??0,press:L.map(l=>(sk.puff??.30)*.6*l*l),cover:[X.pl[0],X.pl[1],sk.c,X.soft],wind:{U0:U[0],U1:U[1],S0:S[0],S1:S[1],tu:[wa[3]*L[0]*G,wb[3]*L[1]*G],ts:[wa[3]*sk.w[3]*L[0]*G,wb[3]*sk.w[3]*L[1]*G],wave:X.air(U[1])}},o.sub||SUB(X));}
// steps per film frame
export const SUB=X=>+(process.env.SUB||(X.D.coarse?100:160));
// she stands with straight arms while straps and belt pull tight, then takes the seat and the wind sets in. The result is kept in the cache as long as mesh, rig, torso and solver stay the same
export const P0={...RIG.DEF,lean:.45,hpitch:.45*.62},REST=[0,-.4,6,.5],SK0={w:[.6,-.6,.8,.9],th:.54,tb:.84,lap:.56,c:12,lc:30},WALL=[SK0.th,SK0.tb,SK0.lap];
export function getDressed(X,o={}){const{C,D}=X,pre=50,h=crypto.createHash('md5');for(const f of[CACHE+(D.coarse?'/dress_c.bin':'/dress.bin'),HERE+'/torso.json',HERE+'/garment.wasm',HERE+'/garment.mjs',HERE+'/dressup.mjs',ROOT+'/src/23_rig_data.js'])h.update(fs.readFileSync(f));h.update(JSON.stringify([C.mat,o.sub||SUB(X),X.info,o.gather]));
 const cf=CACHE+'/settled_'+h.digest('hex').slice(0,10)+'.f64';if(fs.existsSync(cf)&&!o.watch){const b=fs.readFileSync(cf),a=new Float64Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));C.fresh();C.x.set(a.subarray(0,3*C.n));C.v.set(a.subarray(3*C.n));return;}
 for(let f=-24;f<pre+20;f++){const F=q=>frameAt(P0,Math.max(0,q)/pre,D),w=q=>{const k=sstep(pre*.7,pre+15,q);return[0,REST[1]*k,REST[2]*k,REST[3]];},t=q=>{const e=sstep(pre*.4,pre,q);return[mix(-.25,SK0.th,e),mix(-.25,SK0.tb,e),SK0.lap*e];},B=F(f+1);stepDress(X,F(f),B,w(f),w(f+1),SK0,t(f),t(f+1),{...o,g:[0,-9.8,0],pull:[sstep(-24,-4,f),sstep(-24,-4,f+1)]});o.watch?.(C,B,f-pre-20);}
 C.fresh();fs.writeFileSync(cf,Buffer.concat([Buffer.from(Float64Array.from(C.x).buffer),Buffer.from(Float64Array.from(C.v).buffer)]));}
if(process.argv[1]===fileURLToPath(import.meta.url)){ // node dressup.mjs - out.f32 [frames]: the dress in the plain riding pose (shape for the baked shadows, assemble.py); node dressup.mjs settle: only the dressed start
 const X=outfit(),t0=Date.now();console.log(JSON.stringify(X.info));getDressed(X);if(process.argv[2]==='settle')process.exit();const out=process.argv[3]||CACHE+'/w7.f32';const F=frameAt(P0,1,X.D);for(let f=0;f<+(process.argv[4]||40);f++)stepDress(X,F,F,REST,REST,SK0,WALL,WALL,{g:[0,-9.8,0]});
 console.log(JSON.stringify(X.C.stats()),((Date.now()-t0)/1000).toFixed(0)+' s');fs.writeFileSync(out,Buffer.from(Float32Array.from(X.C.x).buffer));fs.writeFileSync(CACHE+'/drape.json',JSON.stringify({O:F.O,n:X.D.n}));}
