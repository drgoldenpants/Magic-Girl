// ---------- the lap (pictures 7000-7299 of the one flight, 34z_race_lap.js): how she, the eye, the red car and the field go through the bends ----------
// All of it comes on top of what the old race has at that moment (a slow wave of time round picture X, so that light and pose stay alive) and is nothing at both ends, in its speed as well.
Object.assign(LAP,{
 // the way of the eye (LAP.eye) and her own way: 39n_race_way.js
 // the red car: [.., metres of its rear axle ahead of the eye, metres right of the axis]
 RED:[[0,2.86,1.2],[24,5,.9],[42,9.6,.8],[56,14.2,.5],[76,18.0,.3],[98,18.5,.3],[120,12.5,.5],[138,6.2,1.7],[154,3.5,2.2],[174,3.4,2.2],[194,6.0,2.0],[212,6.0,.5],[230,6.8,.2],[248,6.6,.1],[266,5.0,.7],[284,3.3,1.0],[301,2.86,1.2]],
 // the field, by the numbers of the cars. The violet (6) and the green one (10) fight each other wheel to wheel; the red car follows them through the bends and passes between them on the straight. The others keep their order
 FIELD:{6:[[0,-3.4,-2.6],[24,1.8,-2.6],[44,14.6,-2.0],[56,21.6,-1.3],[76,26,-1.6],[98,25.2,-1.5],[120,20.8,-1.5],[138,13.8,-1.6],[154,11.4,-1.5],[174,10.2,-1.5],[194,11.6,-1.6],[212,11.4,-2.5],[230,7.4,-2.9],[248,4.4,-3.0],[266,.2,-3.0],[284,-3.0,-2.7]],
  10:[[0,-16,3.6],[24,-7,3.7],[52,14.0,3.5],[64,21,3.0],[76,25.4,1.9],[98,26.4,1.6],[120,19.6,1.6],[138,16.2,1.2],[154,12.6,1.2],[174,13.0,1.3],[194,12.6,1.7],[212,12.4,2.6],[230,7.4,3.2],[248,.5,3.3],[266,-8,3.3],[284,-14,3.0]],
  8:[[0,18,5.2],[24,21,3.2],[52,29.5,1.0],[76,35.5,-.8],[98,35,-.6],[120,29,.5],[138,23,.6],[154,20,-.4],[174,20,.5],[194,20.6,.2],[212,20.4,1.0],[230,19,2.4],[260,18.4,4]]},
 // the others: metres ahead in the row, metres across; SH: how much farther off the row is while she looks down on it
 ROW:{1:[0,-1.2],5:[8.2,1.0],3:[16.6,-1.0],2:[24.6,.9],17:[33,-.7],4:[41,.8],13:[49.4,-1],16:[58,1],15:[66,-.6],11:[74.5,.8],19:[83,-1],14:[91,.6],7:[100,-.8],9:[109,.9],18:[118,-.6],12:[128,.6]},SH:[[0,28],[24,31],[52,38.5],[76,44],[98,43],[120,37],[138,31],[154,28.4],[174,28.4],[194,29],[230,27.6],[260,27.4]],
 key(K,j){return spline(K,clamp(j,K[0][0],K[K.length-1][0]));},
 // sideways from the axis: wide into a bend, close to its inside in the middle, wide out of it; s: metres
 line(s){let x=0;for(const[p,q,d]of LAP.BENDS){const t=(s-p)/(q-p);x+=clamp(d/30,-1.3,1.3)*(2.6*exp(-(((t-.5)/.26)**2))-1.5*exp(-(((t+.12)/.22)**2))-1.2*exp(-(((t-1.12)/.22)**2)));}const t=1.5*Math.tanh(x*.37);return t+.24*t*t;},
 // the red car: [metres ahead, metres right of the axis]; z0, x0: in the old race
 red(j,z0,x0){if(j<=0||j>=LAP.K)return[z0,x0];const e=LAP.ends(j,34),q=LAP.key(LAP.RED,j);return[mix(z0,q[0],e),mix(x0,q[1]+LAP.line(LAP.S(j)+q[0]+2),e)];},
 // the race's camera and red car (SCENES.F.rig) at picture f of the scene
 rig(f){const N=LAP.now,j=LAP.jOf(f),old=q=>{const F=LAP.FX+LAP.wave(q);return{F,k:spline(CARK,F).slice(),l:spline(LANE,F)[0]};},O=old(j),{F,k}=O,c=spline(CAMF,F),S=LAP.S(j),e=LAP.eye(j,O.l,k[2]),y=yawFor(NF,c[0],c[1],c[2],[0,0,-1]),
   R=M.mul(M.ry(-rad(e[3])),M.mul(camRot(NF,c[0],c[1],y),M.mul(M.rx(rad(e[2])),M.rz(rad(e[4]))))),c0=mkCam(R,[e[0]-N.lane,e[1],-S],NF,.2,4000),cc=LAP.cam(c0,M.invRigid(LAP.T(S)));
  const x=q=>{const o=old(q);return LAP.red(q,o.k[0],o.k[1]+o.l);},r=x(j),z=S+r[0],h=Math.atan2((x(j+1)[1]-x(j-1)[1])/2,2.8)*LAP.ends(j,34);
  k[0]=r[0];k[1]=r[1]-N.lane;k[2]=e[1];const car=M.mul(LAP.T(z),M.mul(M.tr(k[1],0,-z),M.mul(M.ry(k[3]*PI/180-h*1.3),M.rz(k[4]*PI/180+LAP.lean(z)))));return{f:F,c,k,S,cc,car,lane:N.lane};},
 // her cloth and hair go on at their own speed
 her(it){const j=LAP.now.j;it.air??=it.f;it.f=LAP.cloth(j);it.f0=LAP.cloth(j-.5);},
 // seconds the clock of the race has gone on in the lap
 late(f){const j=LAP.j;return j!=null?max(0,j-LAP.wave(j))/FPS:f>LAP.FX+1e-3?(LAP.K-1)/FPS:0;},
 disc(base,s){const N=LAP.now,z=sstep(585,650,s)*(1-sstep(850,1010,s));return mix(base,z,LAP.ends(N.j,40));},
 steer:s=>clamp(LAP.kap(s)*LAP.now.am*13,-.16,.16),
 // the body leans out of the bend, and its nose dives when they brake for the chicane
 lean:s=>clamp(LAP.kap(s)*LAP.now.am*4.5,-.026,.026)*LAP.ends(LAP.now.j,40),
 squat:s=>.4-LAP.ends(LAP.now.j,40)*(2.3*sstep(560,612,s)*(1-sstep(655,715,s))+1.1*sstep(735,765,s)*(1-sstep(790,825,s))),
 // the floor of a car strikes the road: [first, last picture since X, car (0: the red one)]; a car lifts off and what is left of the fuel burns in its pipe: [picture, car]
 HITS:[[16,22,0],[32,38,6],[47,53,10],[60,65,8]],/* none from picture 128 of the lap on: there she hands over the letter (39p_letter.js) */
 LIFT:[[66,3],[72,5],[77,1],[82,8],[88,10],[93,6],[99,0],[113,8],[121,10],[127,6],[136,1],[148,10],[157,6],[209,6],[223,10]],
 // place of a car at picture g of the scene, in the room of the picture that is being drawn
 car(no,g){if(!no)return SCENES.F.rig(g).car;const L=[...PACKROWS,...RUNROWS],i=L.findIndex(q=>q[0]===no),q=L[i],n=g+4453,m=PACK.mat(q,n,LAP.now.lane,i);return M.mul(LAP.T(-m[14]),m);},
 // sparks as in RACEL.sparks (42b), but from every car: own ones of the red car lie over it (own = 1)
 sparks(S,f,own){const a=[],J=LAP.now.j;if(J<=0||J>=LAP.K)return a;const F=j=>f+j-J;for(const[h0,h1,no]of this.HITS){if((no?0:1)!==own||J<h0||J>h1+26)continue;const cA=S.rig(f-.42).cc,cB=S.rig(f+.42).cc;for(let k=h0;k<=min(h1,floor(J));k++){const G=this.car(no,F(k)),g0=this.car(no,F(k-1)),v=V.sub(M.pt(G,[0,0,0]),M.pt(g0,[0,0,0])),n=floor(22*sin(PI*(k-h0+.5)/(h1-h0+1)))+3;
   for(let i=0;i<n;i++){const R=q=>hash1(k*131.7+i*17.3+q*5.1+no*3.7),age=J-k-R(0),life=9+16*R(1)*R(1);if(age<.1||age>life)continue;const p0=V.mad(M.pt(G,[(R(2)-.5)*.62,.035,.72+.2*R(3)]),v,R(0)),dr=.24+.32*R(4),side=(R(5)-.5)*.10,up=.022+.085*R(6)*R(6),g=.0109;
    const at=s=>{const w=(1-exp(-.045*s))/.045,T=2*up/g;let y=up*s-.5*g*s*s;if(s>T){const u=s-T;y=max(.35*up*u-.5*g*u*u,0);}return[p0[0]+v[0]*(1-dr)*w+side*s,.03+max(y,0),p0[2]+v[2]*(1-dr)*w];},
     pj=(p,c)=>{const m=c.vp,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return w<.5?null:[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w,(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w,w];},P=pj(at(age-.42),cA),Q=pj(at(age+.42),cB);if(!P||!Q)continue;
    const dx=(Q[0]-P[0])*ASP,dy=Q[1]-P[1],L=Math.hypot(dx,dy);if(L>.9)continue;const e=1-age/life,I=RACEK.spark*(2.4+4*R(7))*e*sstep(0,.8,age)/(1+L*7),w=clamp(.0040*cA.F/P[2],.0014,.0045);a.push((P[0]+Q[0])/2,(P[1]+Q[1])/2,L*.62+w,w*2,Math.atan2(dy,dx),5,0,0,I,I*(.30+.35*e),I*(.03+.16*e*e),0);}}}
  return a;},
 // light sprites laid down in the straight (39d_race_pack.js, glow): the spray of the red car, the flames of all
 jets(a,cc,A,f){const j=LAP.now.j;if(j<=0||j>=LAP.K)return;const k=LAP.ends(j),old=q=>LAP.FX+LAP.wave(q),R=q=>LAP.red(q,spline(CARK,old(q))[0],spline(CARK,old(q))[1]+spline(LANE,old(q))[0]);
  RSPRAY.push(a,m=>{const r=R(j-m);return[r[1]-A.lane,LAP.S(j-m)+r[0]];},[A.cc.pos[0],A.cc.pos[1],A.S],0,1.3*k,[3.5,11]);
  for(const[j0,no]of this.LIFT){const e=(j-j0)/30;if(e<=0||e>.42)continue;let m;if(!no){const r=R(j);m=M.tr(r[1]-A.lane,0,-A.S-r[0]);}else{const L=[...PACKROWS,...RUNROWS],i=L.findIndex(q=>q[0]===no);m=PACK.mat(L[i],f+4453,A.lane,i);}RFLAME.tongue(a,m,no,LAP.X+j,k,e,hash1(j0*1.7+no));}},
 // the bridge with lamps at the end of the old straight is seen from the straight only
 far(q){const j=LAP.now.j;return q.off?LAP.Q5((j-205)/60):1-LAP.am(j);},
 masts(arr,q){if(q.off)return arr;const o=arr.slice();while(o[o.length-1]*NU+41<LAP.Q-6)o.push(o[o.length-1]+1.6);return o;},
 // the cars fly along with her at nearly her speed: the eye holds them sharp while the ground rushes. So they are laid once more over the blurred picture (PACK.draw has left them alone in the target of the city)
 crisp:n=>LAP.now&&LAP.now.j>0?1:sstep(5182,5206,n)*(1-sstep(5478,5510,n)),
 sharp(rt){const k=PACK.sh;if(!(k>0))return;rt.bind();gl.disable(gl.DEPTH_TEST);blendPre();fsq(POST.lapsh||=new Prog('lapsh',FS_LAPSH),{uC:SCENES.E.rt.tex[0],uV:SCENES.E.rt.tex[1],uK:.92*k,uZ:0});gl.disable(gl.BLEND);},
 // the same while she comes down on the start straight, in the world of the city (39_city.js, frame): only where nothing stands before the car
 city(rt,X){const n=X.f+425,k=JOURNEY&&!(JX&&JX.peek)&&X.f<4811.5?LAP.crisp(n):0;if(k<=0)return;const E=SCENES.E,P=POST;RIDE.city(rt,X.cam,k,1);E.rt.bind([0,0,0,0]);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.disable(gl.BLEND);RUN.draw(X.cam,X.pcam,X.t,n);gl.disable(gl.DEPTH_TEST);gl.colorMask(true,true,true,false);RUN.glow(X.cam,n,X.t);gl.colorMask(true,true,true,true);E.rt.resolve();
  rt.bind();gl.disable(gl.DEPTH_TEST);blendPre();fsq(P.lapsh||=new Prog('lapsh',FS_LAPSH),{uC:E.rt.tex[0],uV:E.rt.tex[1],uE:P.env.tex[1],uK:.92*k,uZ:1});gl.disable(gl.BLEND);RIDE.city(rt,X.cam,k);},
 // shade under a car at metre s
 under(cc,pc,s){const T=LAP.T(s);return{uVP:M.mul(cc.vp,T),uPVP:M.mul(pc.vp,T)};},
 // the yachts lie where they lie: once beside the straight she leaves, once beside the one she comes back to
 harbour(cc,pc,A,B,f){const go=T=>HARB.draw(LAP.cam(cc,T),LAP.cam(pc,T),A,A,f);if(LAP.quay)LAP.quay(cc,pc,A,B,f);if(A.S<800)go(LAP.T(470));if(LAP.now.j>0&&A.S>760)go(M.mul(LAP.T(LAP.Q-60),M.tr(0,0,-LAP.L)));},
 // tables of the track in which its end grows into its beginning at the seam; gives back a function that lays the old ones in place again
 tables(){const W=WAY,F=SCENES.F,Q=LAP.Q,L=LAP.L,k=z=>sstep(Q-120,Q-5,z);if(!W.lap){const O={};for(const n of['H','C','ML','MR','LX','LT','LF','RX','RB','RT','RF','RD','RO','PL','PR']){const A=LAP.now&&W[n];O[n]=Float32Array.from(A,(v,i)=>{const z=W.Z0+i*W.ST,w=k(z);return w>0?mix(v,W.at(A,z-L),w):v;});}
   this.paint=W.paint(1,(D,N)=>{for(let i=0;i<N;i++){D[(5*N+i)*4+3]=W.RX[i];D[(6*N+i)*4]=W.LX1[i];}/* where the two barriers stand */const D0=D.slice();for(let r=0;r<7;r++)for(let i=0;i<N;i++){const z=W.Z0+i*W.ST,w=k(z);if(w<=0)continue;const x=clamp((z-L-W.Z0)/W.ST,0,N-1.001),a=floor(x),u=x-a;for(let q=0;q<4;q++){const e=(r*N+i)*4+q;D[e]=mix(D0[e],mix(D0[(r*N+a)*4+q],D0[(r*N+a+1)*4+q],u),w);}}});W.lap=O;}
  const old={},P=F.paintJ;for(const n in W.lap)if(!/^L[XTF]$/.test(n)){old[n]=W[n];W[n]=W.lap[n];}F.paintJ=this.paint;return()=>{Object.assign(W,old);F.paintJ=P;};},
 // all quads of the track, far ones first: in pieces of 24 metres, within a piece in the order in which they are always drawn
 order(P,S){const sp=P.flatMap(q=>q.sp);if(S<=330)return{o:P[0].o,sp,cut:P[0].cut};const B=new Map();let n=0;P.forEach(q=>q.tag.forEach((z,i)=>{const b=floor(z/24);let g=B.get(b);if(!g)B.set(b,g=[]);g.push(q.o,i*60);n++;}));const o=new Float32Array(n*60);let w=0;for(const b of[...B.keys()].sort((a,b)=>b-a)){const g=B.get(b);for(let i=0;i<g.length;i+=2){const s=g[i],k=g[i+1];for(let e=0;e<60;e++)o[w++]=s[k+e];}}return{o,sp,cut:n*6};}});
// the field in the lap
{const a0=PACK.ahead,x0=PACK.across,l0=PACK.list;
 PACK.ahead=function(q,n){if(!LAP.now)return a0.call(this,q,n);const j=LAP.jOf(n-4453),b=a0.call(this,q,LAP.n(j));if(j<=0||j>=LAP.K)return b;const e=LAP.ends(j,46);const K=LAP.FIELD[q[0]],R=LAP.ROW[q[0]];/* the far ones close up slowly before the chicane and draw apart again after it */return K?mix(b,LAP.key(K,j)[0],e):R?mix(b,LAP.key(LAP.SH,j)[0]+R[0],q.run?LAP.ends(j,110):e):b;};
 PACK.across=function(q,n){if(!LAP.now)return x0.call(this,q,n);const j=LAP.jOf(n-4453),b=x0.call(this,q,LAP.n(j));if(j<=0||j>=LAP.K)return b;const e=LAP.ends(j,46),K=LAP.FIELD[q[0]],R=LAP.ROW[q[0]],s=LAP.S(j)+this.ahead(q,n);return mix(b,K?LAP.key(K,j)[1]:R[1]+.35*sin(j*.031+R[0]),e)+e*LAP.line(s+2);};
 PACK.list=function(n,...a){if(!LAP.now)return l0.call(this,n,...a);return[...PACKROWS,...RUNROWS].map((q,i)=>({q,i,a:this.ahead(q,n)})).filter(o=>o.a>-7&&o.a<620).sort((a,b)=>b.a-a.a);};}
const FS_LAPSH=`in vec2 uv;uniform sampler2D uC,uV,uE;uniform float uK,uZ;out vec4 o;void main(){o=texture(uC,uv);if(o.a<=0.)discard;
 // the farther cars: details finer than a picture point are evened out, or body and gaps stand beside each other point by point
 {float z=texture(uV,uv).z/max(o.a,.01),k=smoothstep(12.,30.,z);if(k>0.){vec2 h=1./vec2(textureSize(uC,0));vec4 s=min(o,vec4(12.))*4.;for(int j=-1;j<2;j++)for(int i=-1;i<2;i++)if(i!=0||j!=0)s+=min(texture(uC,uv+vec2(i,j)*h),vec4(12.))*(i==0||j==0?2.:1.);o=mix(o,s/16.,k*.85);}}
 if(uZ>.5){float z=texture(uV,uv).z/max(o.a,.01);if(texture(uE,uv).z<z*.97-.4)discard;}o=min(o,vec4(vec3(300.),1.))*uK;}`;
