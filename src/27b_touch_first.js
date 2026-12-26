const T1={};   // ---------- the journey, first half: she and the cat touch what they fly past (gull, cloud, flowers, butterfly, water) ----------
// Only while the journey is drawn (JX or JOURNEY). Times are source pictures of the shot. A moment has three parts: her pose (T1.pose), the cat (T1.look, CATX.first) and the thing itself (T1.draw),
// which is drawn into the layer of the rider through the same camera, so that hand, paw and thing hide each other as in the world.
{
T1.cloth=[.026,.046,.140];
const o0=T1.o||={rq:riderPose,rp:riderParams,dj:drawJourney,dr:drawRider,look:{...RLOOK}},on=()=>JX||JOURNEY;
// value over time: rows [frame, value(s)], soft from row to row
const K=(f,rows)=>{const n=rows.length;if(f<=rows[0][0])return rows[0][1];for(let i=1;i<n;i++)if(f<rows[i][0]){const a=rows[i-1],b=rows[i],t=sstep(a[0],b[0],f);return Array.isArray(a[1])?a[1].map((v,j)=>mix(v,b[1][j],t)):mix(a[1],b[1],t);}return rows[n-1][1];};
// a value through all its rows without stopping at them
const S=(f,rows)=>spline(rows,f);
// ---- her arm: wrist at distance r from the shoulder along dir, a: where the hand points, b: palm; w: share between the stick and there, on a small bow around the cat and the stick
function arm(P,s,w,dir,r,a,b,lift=.10){if(w<.002)return;const J=RIGDATA,g=s==='L'?-1:1,O=RIG.pose({...P,handL:null,handR:null}),sh=M.pt(O[1],V.add(J['sh'+s],[0,P.shrug||0,0]));let p=V.mad(sh,V.norm(dir),r);
 if(w<.998){const m=O[BONE['ha'+s]],q=J['ha'+s],k=(x,y)=>V.mix(x,y,w);p=k(M.pt(m,J['wr'+s]),p);p[1]+=lift*sin(PI*w);p[0]+=g*.06*sin(PI*w);a=k(M.dir(m,[q[0],q[1],q[2]]),a);b=k(M.dir(m,[q[4],q[5],q[6]]),b);}
 P['hand'+s]={p,a,b,w};}
// place in the world of a point of her hand (d: metres from the wrist towards the fingertips)
T1.tip=(it,s,d=.085)=>{const h=it.P['hand'+s],O=RIG.pose(it.P),w=M.pt(O[BONE['ha'+s]],RIGDATA['wr'+s]),q=RIGDATA['ha'+s];return M.pt(it.m,V.mad(w,V.norm(M.dir(O[BONE['ha'+s]],[q[0],q[1],q[2]])),d));};
// cloth of the shoulder: the simulated sleeve belongs to an arm on the stick, a raised one would show bare skin at the seam
function shoulder(mk,it,s){const h=it.P['hand'+s];if(!h||h.w<.05)return;const O=RIG.pose(it.P),J=RIGDATA,i=s==='L'?0:1,m=it.m,U=O[4+i],a=J['sh'+s],b=J['el'+s],d=V.sub(b,a),n=V.norm(d),x=V.norm(V.cross(n,[0,0,1])),y=V.cross(n,x),R=[[-.10,.020],[0,.040],[.10,.0425],[.22,.0385],[.36,.033],[.45,.026]];
 mk.m=M.mul(m,U);mk.grid(R.length-1,14,(u,v)=>{const r=R[Math.round(u*(R.length-1))],q=v*TAU;return V.mad(V.mad(V.mad(a,d,r[0]),x,cos(q)*r[1]),y,sin(q)*r[1]);},()=>[...T1.cloth,0]);mk.m=null;}
// ---- meshes made anew for every picture: grids of points with normal, colour (linear) and how much light shines through
class Mk{constructor(){this.v=[];this.i=[];this.m=null;}
 grid(nu,nv,fn,col,flip=1){const P=[],b=this.v.length/10,m=this.m;for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const p=fn(i/nu,j/nv);P.push(m?M.pt(m,p):p);}const W=nv+1,at=(i,j)=>P[clamp(i,0,nu)*W+clamp(j,0,nv)];
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const p=at(i,j),n=V.mul(V.norm(V.cross(V.sub(at(i+1,j),at(i-1,j)),V.sub(at(i,j+1),at(i,j-1)))),flip),c=col(i/nu,j/nv);this.v.push(...p,...n,...c);}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=b+i*W+j;this.i.push(a,a+1,a+W,a+1,a+W+1,a+W);}}
 // round body along a line of [centre, radius x, radius y]
 tube(rows,nv,col,cap){this.grid(rows.length-1,nv,(u,v)=>{const r=rows[Math.round(u*(rows.length-1))],a=v*TAU;return[r[0][0]+cos(a)*r[1],r[0][1]+sin(a)*r[2],r[0][2]];},col,-1);}
 ball(c,r,nu,nv,col){this.grid(nu,nv,(u,v)=>{const a=u*PI,b=v*TAU;return[c[0]+r[0]*sin(a)*cos(b),c[1]+r[1]*sin(a)*sin(b),c[2]-r[2]*cos(a)];},col,-1);}
 // a feather or a petal: from root p along d, across x, bent upwards by k
 leaf(p,d,x,l,w,k,col,o={}){const n=V.cross(x,d),nu=o.nu||6,sh=o.sh||(t=>Math.pow(sin(PI*Math.pow(clamp(t*.93+.07),.62)),.55));this.grid(nu,2,(u,v)=>{const q=(v-.5)*2,h=w*sh(u);return V.mad(V.mad(V.mad(p,d,l*u),x,h*q),n,k*l*u*u-(o.roof??.10)*h*abs(q));},col);}
}
T1.Mk=Mk;
const VS_T1=`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aC;uniform mat4 uVPo;out vec3 vP,vN;out vec4 vC;void main(){vP=aP;vN=aN;vC=aC;gl_Position=uVPo*vec4(aP,1.);}`;
const FS_T1=`in vec3 vP,vN;in vec4 vC;uniform vec3 uEyeO,uSun,uSunC,uL2,uL2C,uL3,uL3C,uSky,uHor,uGnd;uniform float uGlos,uAlb,uRim;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec3 V=normalize(uEyeO-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;float y=N.y;vec3 E=y>0.?mix(uHor,uSky,smoothstep(0.,.62,y)):mix(uHor,uGnd,smoothstep(0.,.45,-y));vec3 c=vC.rgb*E*1.05*uAlb;
 vec3 Ls[3]=vec3[3](uSun,uL2,uL3),Lc[3]=vec3[3](uSunC,uL2C,uL3C);for(int i=0;i<3;i++){vec3 L=normalize(Ls[i]),H=normalize(L+V);float nl=dot(N,L);c+=Lc[i]*(vC.rgb*.318*(max(0.,nl*.85+.15)+vC.a*max(0.,-nl*.9+.1))+uGlos*pow(max(0.,dot(N,H)),28.)*max(0.,nl));}
 c+=uRim*pow(max(1.-max(0.,dot(N,V)),0.),2.5)*mix(uHor,uSky,.5)*(.5+.5*N.y);oC=vec4(c,1.);oV=vec4(0.,0.,length(uEyeO-vP),0.);}`;
function paint(mk,cam,L,o={}){if(!mk.i.length)return;const g=gl,Q=T1.gpu||=(()=>{const a=g.createVertexArray(),v=g.createBuffer(),i=g.createBuffer();g.bindVertexArray(a);g.bindBuffer(g.ARRAY_BUFFER,v);[[0,3,0],[1,3,12],[2,4,24]].forEach(([l,n,q])=>{g.enableVertexAttribArray(l);g.vertexAttribPointer(l,n,g.FLOAT,false,40,q);});g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,i);g.bindVertexArray(null);return{a,v,i};})();
 g.bindVertexArray(Q.a);g.bindBuffer(g.ARRAY_BUFFER,Q.v);g.bufferData(g.ARRAY_BUFFER,new Float32Array(mk.v),g.DYNAMIC_DRAW);g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint32Array(mk.i),g.DYNAMIC_DRAW);
 const p=T1.prog||=new Prog('touch1',(FS_T1),(VS_T1));p.use({...L,uVPo:cam.vp,uEyeO:cam.pos,uGlos:.03,uAlb:1,uRim:0,...o});g.enable(g.DEPTH_TEST);g.depthMask(true);g.disable(g.BLEND);g.disable(g.CULL_FACE);g.drawElements(g.TRIANGLES,mk.i.length,g.UNSIGNED_INT,0);g.bindVertexArray(null);}
// level place beside her: origin at her chest, -z the way she flies, y the sky
const beside=it=>{const m=it.m,p=M.pt(m,[0,.40,0]);let f=M.dir(m,[0,0,-1]);f=V.norm([f[0],0,f[2]]);const z=V.mul(f,-1),y=[0,1,0];return M.basis(V.cross(y,z),y,z,p);};

// ================= a gull =================
// q: {flap: angle of the arm, bend: of the hand of the wing, sweep, fold 0..1, hyaw, hpitch, tail: spread}
const WHITE_=[.88,.80,.79],GREY=[.085,.098,.125],BLACK=[.022,.022,.028],BEAK=[.80,.42,.045];
function gull(mk,m,q){mk.m=m;const w4=(c,a=0)=>[...c,a],bw=(u,v)=>{const y=sin(v*TAU);return w4(V.mix(WHITE_,GREY,sstep(.35,.75,y)*sstep(.18,.36,u)*sstep(1.,.80,u)),.05);};
 // body
 const Z=[[-.150,.008,.034],[-.140,.030,.036],[-.115,.043,.031],[-.075,.054,.020],[-.030,.060,.008],[.020,.058,.002],[.070,.047,.004],[.115,.032,.010],[.155,.019,.015],[.185,.006,.017]];mk.tube(Z.map(r=>[[0,r[2],r[0]],r[1],r[1]*.92]),14,bw);
 // tail: a fan of feathers
 for(let i=-4;i<=4;i++){const a=i*.10*(.6+q.tail);mk.leaf([i*.004,.018-.0012*abs(i),.125],V.norm([sin(a),0,cos(a)]),V.norm([cos(a),0,-sin(a)]),.135,.017,.02,u=>w4(WHITE_,.55));}
 // head, turned on the neck
 {const hm=M.mul(m,M.mul(M.tr(0,.036,-.135),M.mul(M.ry(-q.hyaw),M.rx(q.hpitch))));mk.m=hm;mk.tube([[.045,.030,-.010],[.020,.036,-.004],[-.005,.037,.004],[-.030,.039,.011],[-.052,.038,.013],[-.070,.032,.011],[-.084,.021,.006],[-.092,.009,.002]].map(r=>[[0,r[2],r[0]],r[1]*.93,r[1]]),14,()=>w4(WHITE_,.05));
  mk.tube([[-.084,.013,.0135,.003],[-.105,.0085,.0115,.001],[-.124,.006,.0100,-.002],[-.137,.0045,.0085,-.006],[-.145,.0015,.003,-.013]].map(r=>[[0,r[3],r[0]],r[1],r[2]]),8,(u,v)=>w4(u>.45&&u<.85&&sin(v*TAU)<-.5?[.55,.05,.03]:BEAK));
  for(const s of[-1,1]){mk.ball([s*.0315,.0185,-.057],[.0065,.0082,.0082],6,8,()=>w4([.012,.010,.012]));mk.ball([s*.0365,.0215,-.0600],[.0016,.0018,.0018],4,6,()=>w4([3,3,3]));}}
 mk.m=m;
 for(const s of[-1,1]){const fl=(s<0?q.fL:q.fR)??q.flap,bd=(s<0?q.bL:q.bR)??q.bend,fo=q.fold||0,A=[s*.040,.030,-.075],l1=.225*(1-.10*fo),l2=.20,D1=V.norm([s*cos(fl),sin(fl),-.24-.30*fo]),B=V.mad(A,D1,l1),e=fl+bd,sw=q.sweep+.55*fo,D2=V.norm([s*cos(e)*cos(sw),sin(e)*cos(sw),sin(sw)]),C=V.mad(B,D2,l2),
   up=d=>V.norm(V.mul(V.cross(d,[0,0,1]),-s)),n1=up(D1),n2=up(D2),back1=V.norm(V.cross(D1,V.mul(n1,s))),line=t=>t<.55?V.mix(A,B,t/.55):V.mix(B,C,(t-.55)/.45),nrm=t=>V.norm(V.mix(n1,n2,sstep(.40,.70,t)));
  const bk=t=>{const d=V.norm(V.mix(D1,D2,sstep(.4,.7,t))),n=nrm(t);let b=V.cross(d,V.mul(n,s));if(b[2]<0)b=V.mul(b,-1);return b;};
  // flight feathers: short ones along the arm, long ones fanned out at the hand
  const N=20;for(let i=0;i<N;i++){const t=i/(N-1),T=.06+.94*t,p=line(T),n=nrm(T),b=bk(T),d2=D2,fan=sstep(.52,1.,T),k=fan*fan*.95+.10*sstep(.1,.5,T),dir=V.norm(V.add(V.mul(b,cos(k*1.38)),V.mul(d2,sin(k*1.38)))),l=mix(.125,.250,sstep(.45,.95,T))*(1-.10*sstep(.93,1,T))*(1-.12*fo),x=V.norm(V.cross(n,dir)),pr=sstep(.50,.62,T);
   mk.leaf(V.mad(p,n,-.0015-.0010*i),dir,x,l,mix(.0185,.0185,pr),-.05-.10*pr,(u,v)=>{let c=V.mix(GREY,WHITE_,sstep(.80,.93,u)*(1-.55*pr));if(pr>0)c=V.mix(c,BLACK,sstep(1.02-.62*sstep(.70,1,T),1.10-.62*sstep(.70,1,T),u+.02)*pr);if(T>.9)c=V.mix(c,WHITE_,sstep(.72,.75,u)*sstep(.88,.85,u)*.95);c=V.mul(c,1-.16*sstep(.30,.02,abs(v-.5)));return w4(c,.50);},{nu:7,roof:.16});}
  // coverts over their roots, thick at the front edge
  for(const f of[1,-1])mk.grid(48,6,(u,v)=>{const T=u,p=line(T),n=nrm(T),b=bk(T),c=mix(.110,.052,sstep(.55,1,T))*(1-.80*sstep(.78,1,T))*(1+.16*sqrt(abs(sin(u*PI*16)))-.08),th=.013*(1-.55*u);return V.mad(V.mad(p,b,-.014+c*v),n,f*th*sqrt(max(0,sin(PI*Math.pow(v,.55))))*1.1+.0022*(1-v)+(f<0?-.012*v:0));},(u,v)=>{const sc=.93+.07*sin(u*60+floor(v*4)*2);return w4(f>0?V.mul(V.mix(WHITE_,GREY,sstep(.0,.16,v)),sc):V.mul(WHITE_,.93*sc),.18);},f*s);}
 mk.m=null;}

// point on the upper side of its right wing in its own frame, t along the wing, v across it
const wingPt=(q,t,v)=>{const fl=q.fR??q.flap,fo=q.fold||0,A=[.040,.030,-.075],D1=V.norm([cos(fl),sin(fl),-.24-.30*fo]),B=V.mad(A,D1,.225*(1-.10*fo)),e=fl+(q.bR??q.bend),sw=q.sweep+.55*fo,D2=V.norm([cos(e)*cos(sw),sin(e)*cos(sw),sin(sw)]);const p=t<.55?V.mix(A,B,t/.55):V.mix(B,V.mad(B,D2,.2),(t-.55)/.45);return V.add(p,[0,.012,v]);};
// ---- the gull in the evening sky (world G)
const gullAt=(f,soft)=>{ // place in the frame beside her [right, up, back], heading and bank to the right, pitch
 const p=S(f,[[1108,-2.90,-.10,1.75],[1118,-2.05,-.22,.70],[1128,-1.38,-.20,.02],[1138,-1.05,-.13,-.28],[1148,-.98,-.10,-.33],[1158,-.98,-.09,-.33],[1163,-1.06,-.02,-.37],[1169,-1.42,.24,-.70],[1178,-2.10,.80,-1.7],[1192,-3.20,1.65,-3.9],[1212,-4.9,2.7,-8.3]]);
 /* past the end of the clip, in the one flight, it turns off to the left and out of the picture */const x=max(0,f-1212),o=sstep(0,26,x);p[0]-=.085*x+.006*x*x;p[1]+=.05*x;p[2]-=.22*x;
 return{p,yaw:K(f,[[1108,.34],[1126,.20],[1142,.02],[1160,0],[soft?1184:1172,-.50],[soft?1204:1196,-.38]])-.75*o,bank:K(f,[[1108,.30],[1120,.24],[1134,-.10],[1144,-.06],[1160,-.08],...(soft?[[1182,-.58],[1194,-.48],[1212,-.25]]:[[1168,-.80],[1182,-.50],[1202,-.25]])])-.40*o,pitch:K(f,[[1108,.05],[1130,.22],[1160,.24],[1168,.42],[1195,.16]])};};
const flapAt=(f,soft)=>{ // calm gliding with small corrections, then hard strokes
 /* soft (one flight): the first stroke swells up slowly from the glide */const z=max(0,f-1158),a=(soft?sstep(1158,1171,f):K(f,[[1160,0],[1164,1]]))*K(f,[[1190,1],[1210,.55]])*(soft?.8:1),ph=soft?(z-3.2*(1-Math.exp(-z/3.2)))*TAU/9.5:(f-1160)*TAU/9.5,c=K(f,[[1106,0],[1108,1],[1122,1],[1127,0]]),p2=(f-1108)*TAU/11,str=a*sin(ph)*.72+c*sin(p2)*.42,lag=a*sin(ph-1.1)*.50+c*sin(p2-1.1)*.30,up=(a*max(0,cos(ph))+c*max(0,cos(p2))*.6);
 return{flap:.17+.03*sin(f*.11)+str+.06*a,bend:-.20+.025*sin(f*.13+1)+lag-.18*up*a,fold:.12+.55*up*max(a,c*.8),sweep:.30};};
T1.tools={Mk,gull,paint};   // for the white birds at the end of the flight (31c_skystorm.js)
T1.scene={G(it,cam,L){const f=it.f;if(f<1108||f>(it.fEnd||1212))return;const b=beside(it),q=gullAt(f,it.fEnd),w=flapAt(f,it.fEnd),mk=new Mk(),fl=new Mk(),near=K(f,[[1138,0],[1147,1],[1158,1],[1163,0]]),R=M.mul(M.ry(-q.yaw),M.mul(M.rx(q.pitch),M.rz(-q.bank))),w1={...w,bR:w.bend+.05*near,fR:w.flap-.05*near};let p=q.p;
  // while she strokes it the wing lies under her fingertips, which move inwards along it
  if(near>0&&it.P.handL){const c=M.dir(R,wingPt(w1,K(f,[[1146,.80],[1160,.52]]),.035)),t=M.pt(M.invRigid(b),T1.tip(it,'L',.082));p=V.mix(p,V.sub(V.sub(t,c),[0,it.fEnd?.020:.004,0]),near);}
  gull(mk,M.mul(b,M.mul(M.tr(...p),R)),{...w1,tail:K(f,[[1130,.3],[1158,.5],[1165,1.5],[1180,.6]]),hyaw:K(f,[[1118,0],[1130,.75],[1158,.95],[1162,.2],[1170,-.1]]),hpitch:-.12});paint(mk,cam,L);
}};
// her pose
T1.pose={G(P,f){if(f<1112||f>1192)return;
  const see=K(f,[[1114,0],[1126,1],[1168,1],[1186,0]]),w=K(f,[[1124,0],[1142,1],[1170,1],[1188,0]]),jump=K(f,[[1160,0],[1164,1],[1178,0]]);
  P.hyaw=(P.hyaw||0)-.66*see;P.hroll=(P.hroll||0)+.05*see;if(P.hpitch!=null)P.hpitch+=.10*see*(1-jump);P.side=(P.side||0)-.05*w;
  const br=.012*sin(f*.21);arm(P,'L',w,[-.93,-.16+br+.26*jump,-.30],.355-.05*jump,[-.92,-.06+.36*jump,-.36],[-.06,-.97,.05]);}};
const LOOKG=[[1096,-10,4,.7],[1108,-20,4,.2],[1118,-60,4,0],[1130,-82,0,0],[1159,-84,-4,0],[1168,-70,14,0],[1180,-50,22,0],[1200,-28,18,0],[1224,-52,-2,0],[1250,-52,-2,0],[1270,0,4,0]];
T1.look={G:f=>({cat:{...RCAT.shots.G,look:LOOKG}})};
// the glance of a moment (rows in degrees) becomes the turn of the cat's head, u: how far
const turnTo=(o,q,u)=>{o.hy+=q[0]*PI/180*u;o.hp+=q[1]*PI/180*u;};
T1.perch=()=>0;
const gullK=()=>K(T1.cf||0,[[6692,0],[6706,1],[6756,1],[6776,0]]),gullHit=()=>K(T1.cf||0,[[6722,0],[6726,1],[6729,.2],[6732,1],[6736,.3],[6739,1],[6744,0]]),gullArm=()=>K(T1.cf||0,[[6716,0],[6721,1],[6742,1],[6748,0]]);
CATX.first=(o,f,k)=>{if((k==='D'||k==='D2')&&gullK()>0){const q=gullK(),h=gullHit();for(const c of['lx','lz','sq','cr','hy','hp'])o[c]*=1-q;o.lx+=.20*q+.16*h;o.lz-=.08*q;o.sq+=.12*q;o.reach=[1,gullArm(),[.80,.10+.42*gullHit(),-.55],.165];o.eR*=1-q;o.eL*=1-q;turnTo(o,[56,6],q);return;}if(k==='D'&&(f=nD())>462&&f<620){const q=K(f,[[464,0],[474,1],[575,1],[612,0]]),st=K(f,[[484,0],[493,1],[499,1],[510,.3],[516,0]]),hit=K(f,[[498,0],[500.5,1],[503.5,.2],[506.5,1],[511,0]]),lean=K(f,[[509,0],[519,1],[524,1],[530,0]]),fear=K(f,[[524,0],[531,1],[560,1],[600,0]]);
  for(const n of['lx','lz','sq','cr','hy','hp','pR','pL','sw','bl'])o[n]*=1-q;o.sq+=.10*st+.08*hit;o.lz+=-.16*st-.12*hit-.24*lean+.10*fear;o.lx+=-.10*st-.14*hit-.20*lean;o.cr+=.35*K(f,[[476,0],[484,1],[490,0]])+.95*fear;{const to=V.sub(flyD(f),[-.02,.11,-.42]),sl=K(f,[[498,0],[500.5,1],[503.5,0],[506.5,1],[510,.3]]);o.reach=[-1,K(f,[[488,0],[493,.45],[497,.5],[500,1],[509,1],[514,0]]),V.add(V.mul(V.norm(to),.7+.3*sl),[0,mix(.35,-.15,sl),0]),.165];}
  const ea=1.25*fear+.012*fear*sin(f*2.2);o.eR=mix(o.eR,ea,q);o.eL=mix(o.eL,ea,q);o.hp-=.15*fear;turnTo(o,spline(lookFly(),f),q);return;}
 if(k==='G'&&f>1112&&f<1196){const c=K(f,[[1132,0],[1145,1],[1156,1],[1159,0]]),wig=c*sin((f-1144)*TAU/7)*.10*K(f,[[1144,0],[1148,1]]),hit=K(f,[[1156,0],[1159.5,1],[1163,.2],[1166.5,.9],[1172,0]]),q=K(f,[[1114,0],[1126,1],[1176,1],[1192,0]]);
  for(const n of['lx','lz','sq','cr','hy','hp','pR','pL','sw','bl'])o[n]*=1-q;o.cr+=c*.6;o.lx+=wig*.5-.22*hit-.32*q;o.tx+=wig*3;o.lz-=.22*hit;o.sq+=.10*hit;/* paw off the straw, up, two quick strokes at the wing that comes too late */{const sl=K(f,[[1155,0],[1158,-.25],[1161,1],[1164,0],[1167,1],[1172,.6]]);o.reach=[-1,K(f,[[1147,0],[1153,.75],[1156,.8],[1159,1],[1170,1],[1177,0]]),[mix(-.62,-.97,sl),mix(.95,.18,sl),-.30],.165];}o.ex-=.4*q;o.eR*=1-q;o.eL*=1-q;turnTo(o,spline(LOOKG,f),q);}};

// ================= the tall flowers (world C) =================
// cosmos as high as her hand stand along her way on the right; the hand runs through their heads, they bend, spring back, petals whirl up behind it
const CF=[268,297],CK=1.4784;   // pictures of the shot in which the hand is in the flowers: in the first stretch of the meadow (C1), clear of the links on both sides; the second stretch (C2) has no touch | world lens against the lens of her track
const camC=f=>{const q=legI('C',f),J=journeyFlight(q),i=clamp(f-LEGS[q].a,0,J.N),k=min(floor(i),J.N-1),w=J.w[Math.round(i)].slice();for(let c=12;c<15;c++)w[c]=mix(J.w[k][c],J.w[k+1][c],i-k);return w;};
// place in the world of a point of rider space at picture f
const inC=(f,q,p)=>{const v=M.pt(poseM(q),p);return M.pt(camC(f),[v[0],v[1],v[2]*CK]);};
// down to her right as the world has it, in rider space
const lowC=(f,q,x,y,z)=>{const m=M.mul(camC(f),poseM(q)),b=M.dir(m,[0,0,-1]),fw=V.norm([b[0],0,b[2]]),r=V.cross(fw,[0,1,0]),w=V.add(V.add(V.mul(r,x),[0,y,0]),V.mul(fw,z));return M.dir(M.invRigid(m),w);};
T1.pose.C=(P,f,q)=>{if(f<252||f>318||T1.c2&&f>300)return;const see=K(f,[[253,0],[265,1],[292,1],[310,0]]),w=K(f,[[255,0],[269,1],[297,1],[312,0]]),t=lifeT(f)*FPS;
  P.hyaw=(P.hyaw||0)+.85*see;if(P.hpitch!=null)P.hpitch+=.12*see;P.side=(P.side||0)+.16*w;
  const j=.05*sin(t*1.5)+.03*sin(t*2.3);arm(P,'R',w,lowC(f,q,.90,-.55+.05*sin(f*.3)+.35*K(f,[[296,0],[305,1]]),.22),.365,lowC(f,q,.42,-.70,-.42+j),lowC(f,q,-.15,-.55,.80),.12);};
const handC=f=>{const q=flyPose(f),P=riderParams(f,q);if(!P.handR)return null;const O=RIG.pose(P),m=O[BONE.haR],a=RIGDATA.haR;return inC(f,q,V.mad(M.pt(m,RIGDATA.wrR),V.norm(M.dir(m,[a[0],a[1],a[2]])),.075));};
// the plants: where the hand passes decides how high they stand
function bed(S){const R=rng(4711),st=[],hd=[],bl=[],path=[];const J0=JX,j0=JOURNEY;JOURNEY=1;for(let f=CF[0]-1;f<=CF[1]+1;f+=.5)path.push([f,handC(f)]);JOURNEY=j0;JX=J0;const a=path[0],b=path[path.length-1],d0=V.sub(path[2][1],a[1]),d1=V.sub(b[1],path[path.length-3][1]);
 for(let i=1;i<=9;i++){path.unshift([a[0]-i,V.mad(a[1],d0,-i)]);path.push([b[0]+i,V.mad(b[1],d1,i)]);}
 const col=(c,k)=>D3(c).map(v=>v*k);for(let i=0;i<path.length-1;i++){const[f0,p0]=path[i],[f1,p1]=path[i+1],d=V.sub(p1,p0),l=Math.hypot(d[0],d[2]),fw=[d[0]/l,0,d[2]/l],rt=[-fw[2],0,fw[0]],inn=f0>=CF[0]-1&&f0<=CF[1],n=Math.round(l*(inn?26:12));
  for(let k=0;k<n;k++){const t=R(),row=R()<(inn?.62:.25),la=row?(R()-.42)*.36:(R()*R()*2.3+.05)*(R()<.72?1:-.38),c=V.add(V.mad(p0,d,t),V.mul(rt,la)),g=S.fd.at(c[0],c[2]),top=clamp(c[1]-g,.55,1.32),e=inn?1:exp(-min(abs(f0-CF[0]),abs(f0-CF[1]))/7),h=(row?top+(R()-.38)*.15:top*(.55+.38*R()))*mix(.62,1,e),te=mix(f0,f1,t),nq=1+floor(R()*2.4);
   for(let q=0;q<nq;q++){const hq=h*(q?.72+.2*R():1),an=R()*TAU,le=.05+.16*R(),near=exp(-Math.pow((la-.02)/.20,2)),A=(row?1.05*near+.16:.62*near+.13)*(inn?1:.35),dir=V.norm(V.add(V.mul(fw,1),V.mul(rt,(la<.02?-.35:.45)+.3*(R()-.5)))),sp=R()<.10?4:[1,1,0,2,3,3][floor(R()*6)],s=MSP[sp],v=.88+.24*R();
    const rec=[c[0]+(q?(R()-.5)*.10:0),g-.02,c[2]+(q?(R()-.5)*.10:0),hq,cos(an)*le,sin(an)*le,te,A,dir[0],dir[2],R()*TAU,R()];st.push(...rec,...col([112,136,58],.8+.4*R()),R());hd.push(...rec,...col(s[1],v),(sp===4?.046:.066)*(.8+.45*R()));bl.push([...rec,v,(sp===4?.046:.066)*(.8+.45*R()),sp]);}}}
 const ge=Land.geo('cosmos',[4,5]);ge.v=ge.v.slice();   // the stem of the head model is not used
 // stalk: a thin three-sided stem and feathery leaves
 const V_=[],I=[],r2=rng(9);const seg=9;for(let j=0;j<=seg;j++)for(let s=0;s<3;s++)V_.push(cos(s*TAU/3),j/seg,sin(s*TAU/3),0,0,0,0);for(let j=0;j<seg;j++)for(let s=0;s<3;s++){const a=j*3+s,b=j*3+(s+1)%3;I.push(a,b,a+3,b,b+3,a+3);}
 for(let i=0;i<16;i++){const y=.12+.66*i/15+.03*r2(),an=i*2.4+r2(),L=.10+.09*r2()*(1.2-y),up=.35+.5*r2();for(let q=-1;q<=1;q++){const a2=an+q*.42,ln=L*(q?.72:1),b=V_.length/7;for(let j=0;j<=3;j++)for(const s of[-1,1])V_.push(s*.0032*(1-j/3.3),y,0,1,cos(a2)*ln*j/3,ln*up*(j/3)*(1-.35*j/3),sin(a2)*ln*j/3);for(let j=0;j<3;j++){const o=b+j*2;I.push(o,o+1,o+2,o+1,o+3,o+2);}}}
 return{bl,hd:new Mesh(ge.v,ge.sizes,ge.I,hd,[4,4,4,4]),st:new Mesh(V_,[3,1,3],I,st,[4,4,4,4]),n:hd.length/16};}
const D3=c=>D(c[0],c[1],c[2]);
const G_BEND=`uniform float uF;vec3 stalk(vec4 r,vec4 q,vec4 e,float t,out vec3 up){float x=uF-q.z,k=x<0.?.16*smoothstep(-3.,0.,x)+.84*smoothstep(-.16,0.,x):exp(-x/11.)*cos(x*.43)*mix(1.,.8+.2*cos(x*1.7+e.z),smoothstep(0.,5.,x));vec2 b=q.xy+vec2(sin(uF*.13+e.z+r.x),cos(uF*.11+e.z*1.7+r.z))*.030+e.xy*q.w*k;float a=length(b);vec2 d=a>1e-4?b/a:vec2(1.,0.);a=min(a,1.35);float s=a*t*t,h=r.w;up=normalize(vec3(d.x*sin(s*1.25),cos(s*1.25),d.y*sin(s*1.25)));return r.xyz+vec3(d.x*h*t*sin(s*.72),h*t*cos(s*.72),d.y*h*t*sin(s*.72));}
`;
const VS_T1H=()=>`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aA;layout(location=3)in vec4 iP;layout(location=4)in vec4 iQ;layout(location=5)in vec4 iE;layout(location=6)in vec4 iC;
`+LANDGL+G_BEND+`uniform vec3 uSunC,uAmb;out vec3 vC;out vec4 vA,vB;out vec3 vW;
void main(){vec3 up,b=stalk(iP,iQ,iE,1.,up);up=normalize(up+vec3(.25*sin(iE.z*3.),0.,.25*cos(iE.z*5.))+uL*.25);vec3 x=normalize(cross(up,vec3(0.,0.,1.))),z=cross(x,up);float c=cos(iE.z),s=sin(iE.z);vec2 q=vec2(c*aP.x-s*aP.z,s*aP.x+c*aP.z),m=vec2(c*aN.x-s*aN.z,s*aN.x+c*aN.z);
 vec3 p=b+(x*q.x+up*aP.y+z*q.y)*iC.w,n=x*m.x+up*aN.y+z*m.y,v=normalize(uEye-p);if(dot(n,v)<0.)n=-n;float nl=dot(n,uL),r=aA.x;vec3 a=iC.rgb*mix(.78,1.,smoothstep(.1,.5,r));if(aA.w>.5)a=vec3(.80,.47,.045)*(.75+.35*(1.-r));
 vC=a*(uAmb*(.75+.25*n.y)+uSunC*(max(0.,nl)+max(0.,-nl)*.85));vA=uVP*vec4(p,1.);vB=uPVP*vec4(p,1.);vW=p;gl_Position=aA.w>1.5||distance(b,uEye)<8.6?vec4(9.,9.,9.,1.):vA;}`;
const VS_T1S=()=>`#version 300 es
precision highp float;layout(location=0)in vec3 aP;layout(location=1)in float aK;layout(location=2)in vec3 aL;layout(location=3)in vec4 iP;layout(location=4)in vec4 iQ;layout(location=5)in vec4 iE;layout(location=6)in vec4 iC;
`+LANDGL+G_BEND+`uniform vec3 uSunC,uAmb;out vec3 vC;out vec4 vA,vB;out vec3 vW;
void main(){vec3 up,b=stalk(iP,iQ,iE,aP.y,up);float d=distance(b,uEye);vec3 vr=normalize(cross(uEye-b,up)),x=normalize(cross(up,vec3(0.,0.,1.))),z=cross(x,up),p=b,n;if(aK<.5){float r=max(.0036*(1.2-.5*aP.y),d*.0006);p+=(x*aP.x+z*aP.z)*r;n=x*aP.x+z*aP.z;}else{float c=cos(iE.z),s=sin(iE.z);p+=x*(c*aL.x-s*aL.z)+up*aL.y+z*(s*aL.x+c*aL.z)+vr*aP.x*(1.+d*.12);n=up;}
 float t=aP.y;vec3 a=iC.rgb*mix(.40,1.15,smoothstep(0.,.9,t));vC=a*(uAmb+uSunC*(.45+.5*abs(dot(n,uL))));vA=uVP*vec4(p,1.);vB=uPVP*vec4(p,1.);vW=p;gl_Position=d<3.1?vec4(9.,9.,9.,1.):vA;}`;
T1.plants=(S,f,U)=>{if(f<196||f>328)return;const B=T1.bed||=bed(S);if(!T1.sheet){FLW.petal1={...FLW.cosmos,petals:1,disc:.001,w:.46};T1.sheet=Land.sprites([[244,214,222],[232,150,176],[206,96,140],[240,232,226],[232,196,70]].map(c=>['petal1',D3(c),D3(c.map(v=>v*.88)),D3(c)]));Land.rt.bind();gl.enable(gl.DEPTH_TEST);}const pr=T1.pp||=[new Prog('touch1h',(FS_LCOL),VS_T1H()),new Prog('touch1s',(FS_LCOL),VS_T1S())];gl.disable(gl.CULL_FACE);gl.enable(gl.DEPTH_TEST);pr[1].use({...U,uF:f});B.st.draw();pr[0].use({...U,uF:f});B.hd.draw();};
// the same bend as in G_BEND, for the heads near the lens: they are swept sprites like the other blooms of this meadow
const stalkAt=(r,f)=>{const x=f-r[6],k=x<0?.16*sstep(-3,0,x)+.84*sstep(-.16,0,x):exp(-x/11)*cos(x*.43)*mix(1,.8+.2*cos(x*1.7+r[10]),sstep(0,5,x)),bx=r[4]+sin(f*.13+r[10]+r[0])*.030+r[8]*r[7]*k,bz=r[5]+cos(f*.11+r[10]*1.7+r[2])*.030+r[9]*r[7]*k,l=Math.hypot(bx,bz)||1e-4,s=min(l,1.35),h=r[3];return[[r[0]+bx/l*h*sin(s*.72),r[1]+h*cos(s*.72),r[2]+bz/l*h*sin(s*.72)],V.norm([bx/l*sin(s*1.25)+.2*sin(r[10]*3),cos(s*1.25)+.2,bz/l*sin(s*1.25)+.2*cos(r[10]*5)])];};
const heads=(S,f,cam,front)=>{const L=[],e=cam.pos,h=handC(f),c0=camC(f-.24),c1=camC(f+.24),v0={view:M.invRigid(c0)},v1={view:M.invRigid(c1)},zh=h?-M.pt(cam.view,h)[2]:-1;for(const r of T1.bed.bl){if(abs(r[0]-e[0])>9||abs(r[2]-e[2])>9)continue;const[p,u]=stalkAt(r,f),c=M.pt(cam.view,p),z=-c[2],dd=V.len(c);if(z<.5||dd>8.6)continue;const fr=h&&z<zh+.02&&Math.hypot(p[0]-h[0],p[2]-h[2])<1.1&&r[6]>f-1.2?1:0;if(fr!==front)continue;
  const el=Math.asin(min(1,abs(V.dot(u,V.norm(V.sub(e,p))))))*180/PI,k=el>76?4:el>57?3:el>38?2:el>17?1:0,ax=M.dir(cam.view,u),s=Land.sweep(cam,v0,v1,stalkAt(r,f-.24)[0],stalkAt(r,f+.24)[0],r[13],r[14]*5+(4-k),[1,1,1].map(v=>v*r[12]*(.80+.35*abs(V.dot(u,S.L)))),sstep(.5,1.5,z),Math.atan2(ax[1],ax[0])-PI/2,1.0*(1-sstep(1.2,5.5,dd)));if(s)L.push(s);}
 L.sort((a,b)=>b[0]-a[0]);Land.drawStreaks(L,S.sheet,Land.rt.tex[1],0,1e9,1.3);};
// petals torn off by the hand: carried along a little, whirled up, left behind. front: 1 those nearer than she is
T1.petals=(S,f,cam,front)=>{if(f<196||f>328)return;heads(S,f,cam,front);if(f<CF[0]||f>CF[1]+16)return;const sh=T1.sheet,L=[],W=T1.pw||=new Map(),at=te=>{const k=Math.round(te*4);if(!W.has(k))W.set(k,handC(k/4));return W.get(k);};
 const EM=11,LIFE=15,c0=camC(f-.24),c1=camC(f+.24),v0={view:M.invRigid(c0)},v1={view:M.invRigid(c1)};for(let n=Math.ceil(max(f-LIFE,CF[0])*EM);n<=min(f,CF[1])*EM;n++){const te=n/EM,g=f-te,h=j=>hash3(n*3.17+.3,j*1.9+.7,5.1),p=at(te),p2=at(te+.5),p1=at(te-.5);if(!p||!p1||!p2)continue;const fw=V.sub(p2,p1),up=[0,1,0],rt=V.norm(V.cross(fw,up)),kd=.27+.2*h(1),sp=.55+.55*h(2),an=h(3)*TAU,w=.25+.35*h(4),ra=.05+.16*h(5),seed=h(6)<.25;
  const pos=u=>{const e=(1-exp(-max(0,u)*kd))/kd,s=ra*(1-exp(-max(0,u)*.35));let q=V.mad(p,fw,sp*e);q=V.mad(q,up,(.075+.10*h(7))*e-.0035*u*u*.5+s*sin(an+w*u));return V.mad(q,rt,(h(8)-.42)*.13*e+s*cos(an+w*u)+(h(9)-.5)*.07);};
  const a=pos(g-.24),b=pos(g+.24),m=M.pt(cam.view,pos(g)),z=-m[2];if(z<.35)continue;const hd=M.pt(cam.view,at(f)||p);if((z<-hd[2]-.55&&h(10)<.5?1:0)!==front)continue;const r=(seed?.016:.040+.030*h(11))*mix(.7,1,sstep(0,2,g)),s=Land.sweep(cam,v0,v1,a,b,r,(seed?3:[0,0,1,1,2,3,4][floor(h(12)*7)])*5+floor((.5+.5*sin(g*(.5+.5*h(13))+an))*4.99),[1,1,1],sstep(0,.5,g)*sstep(LIFE,LIFE-4,g)*sstep(.35,1.1,z),an+g*(h(14)-.5)*.9,1.1);if(s)L.push(s);}
 L.sort((a,b)=>b[0]-a[0]);Land.drawStreaks(L,sh,Land.rt.tex[1],0,1e9,1.4);};

// ================= the butterfly at the edge of the cliff (world D) =================
// it flutters round the cat, comes close to its nose, slips away under two strokes of the paw and sinks over the edge; the cat looks after it, sees the depth and clings to the stick, her arm comes round it
// its way in rider space (right, up, back)
const flyD=f=>{const p=S(f,[[460,-1.05,.62,-1.75],[467,-.72,.52,-1.10],[474,-.40,.44,-.72],[480,-.22,.33,-.70],[486,-.30,.24,-.66],[491,-.20,.29,-.60],[495,-.115,.262,-.575],[499,-.105,.258,-.572],[501.5,-.22,.40,-.66],[504,-.27,.46,-.70],[507,-.21,.33,-.66],[509,-.30,.21,-.72],[512,-.40,.30,-.84],[518,-.52,.18,-1.02],[526,-.75,-.12,-1.35],[536,-1.15,-.75,-1.95],[546,-1.6,-1.6,-2.8]]),k=1-.75*K(f,[[490,0],[495,1],[499,1],[502,0]]);
 return[p[0]+k*(.028*sin(f*.83)+.018*sin(f*1.71+1)),p[1]+k*(.026*sin(f*1.257+.6)+.020*sin(f*.61)),p[2]+k*.022*sin(f*.97+2)];};
const HPD=[.02,.205,-.445];   // about the head of the cat
function butterfly(mk,m,open,R){const Y=[.80,.56,.045],B=[.012,.010,.012],c4=(c,a)=>[...c,a];mk.m=m;
 mk.tube([[-.034,.0015],[-.030,.005],[-.022,.0058],[-.010,.0062],[.004,.0050],[.020,.0040],[.036,.0015]].map(r=>[[0,0,r[0]],r[1],r[1]]),8,()=>c4(B,0));
 for(const s of[-1,1]){for(const e of[0,1])mk.grid(1,3,(u,v)=>[s*(.002+.012*v+(u-.5)*.0012),.002+.010*v,-.032-.026*v],()=>c4(B,0),1);
  mk.m=M.mul(m,M.mul(M.tr(s*.003,.002,0),M.rz(s*open)));
  // upper and lower wing: outline by angle, dark margin with light spots, dark veins
  for(const[a0,a1,L,oz,y,lob]of[[-.95,.42,.078,-.012,.0010,0],[.18,1.62,.060,.004,0,1]])mk.grid(9,12,(u,v)=>{const a=mix(a0,a1,v),r=L*(lob?mix(.82,1,sin(PI*v))+.34*exp(-Math.pow((v-.80)/.07,2)):mix(1.12,.70,Math.pow(v,.8))*(1+.03*cos(v*28)))*u;return[s*cos(a)*r,y+.05*r*(1-u),oz+sin(a)*r];},(u,v)=>{const ed=sstep(.70,.80,u+(lob?0:.10*(1-v))),vein=sstep(.86,.97,abs(cos(v*PI*(lob?4:5))))*sstep(.25,.6,u)*.7,sp=sstep(.80,.84,u)*sstep(.93,.89,u)*sstep(.3,.75,abs(sin(v*PI*(lob?5:6)))),dk=max(ed,vein,sstep(.20,.04,u),!lob&&v<.06?1:0);let c=V.mix(Y,B,dk*(1-sp));if(lob&&u>.62&&u<.78)c=V.mix(c,[.10,.22,.62],.6*sstep(.2,.8,abs(sin(v*PI*5))));return c4(c,.8);},s);
  mk.m=m;}mk.m=null;}
// world D runs slower at its beginning: here the picture of the journey is the clock (rows: picture - 32)
const nD=()=>T1.n-32;
T1.scene.D=(it,cam,L)=>{const f=nD();if(f<460||f>546)return;const cs=RID.cat.s,near=K(f,[[488,0],[495,1],[499,1],[501.5,0]]),p=V.mix(flyD(f),V.add(V.mad(cs.hp,cs.H[2],-.098),[-.006,.012+.004*sin(f*.9),0]),near),q=flyD(f+1.5),g=V.sub(q,flyD(f-1.5)),w=M.dir(it.m,g),up=[0,1,0],mk=new Mk(),fl=new Mk(),nose=K(f,[[489,0],[494,1],[499,1],[501,0]]);
 // heading: the way it goes, near the cat it faces its nose
 let h=V.norm(V.add(V.mul(V.norm([w[0],w[1]*.3,w[2]]),1-nose),V.mul(M.dir(it.m,V.norm(V.sub(HPD,p))),nose+.001)));const z=V.mul(h,-1),x=V.norm(V.cross(up,z)),y=V.cross(z,x),ph=f*TAU/4.6,beat=mix(1,.45,nose),open=.62+.72*sin(ph)*beat,m=M.mul(M.basis(x,y,z,M.pt(it.m,p)),M.mul(M.rx(.30+.5*nose),M.sc(1.25,1.25,1.25)));
 butterfly(mk,m,open);paint(mk,cam,L,{uGlos:.02,uAlb:1.25});
};
T1.pose.D=(P,f)=>{f=nD();if(f<466||f>585)return;const see=K(f,[[468,0],[480,1],[512,1],[524,0]]);P.hyaw=(P.hyaw||0)-.45*see;if(P.hpitch!=null)P.hpitch-=.10*see;
 const w=K(f,[[518,0],[531,1],[560,1],[578,0]]);if(w>0){P.shrug=(P.shrug||0)+.012*w;arm(P,'L',w,[.10,-.04,-.99],.375,[.80,-.12,-.59],[.58,-.20,.79],.07);}};
const catD=()=>{const o=[];for(let f=462;f<=514;f+=2){const d=V.sub(flyD(f),HPD);o.push([f,Math.atan2(d[0],-d[2])*180/PI,clamp(Math.atan2(d[1],Math.hypot(d[0],d[2]))*180/PI,-40,50),0]);}return o;};
const lookFly=()=>[[452,12,-6,0],...catD(),[520,-34,-34,0],[526,-10,-38,0],[532,10,2,0],[568,12,2,0],[608,10,-8,0]];
T1.look.D=(f,r)=>{const n=nD(),sh=RCAT.shots[f<509?'D':'D2'];if(gullK()>0){const w=gullK(),b=spline(sh.look,f);return{cat:{...sh,look:[[0,mix(b[0],56,w),mix(b[1],6,w),mix(b[2]||0,0,w)]]}};}return{cat:n<452||n>608?sh:{...sh,look:[[0,...spline(lookFly(),n)]]},rim:[-.55,.75,-.35,1.5*K(n,[[448,0],[466,1],[548,1],[583,0]]),[.70,.85,1]]};};
// ================= the crest of a cloud (world A) =================
// A crest rises out of the bank at her left up to her hand; the hand sinks in and ploughs a furrow, torn wisps roll up behind it and stay back. The cloud is drawn as slices across the
// view, far to near, each against the depth of her, so that arm and cloud really stand in each other. All of it hangs on the place of the hand and the way flown.
const VS_T1V=`#version 300 es
precision highp float;uniform vec4 uBox;uniform vec3 uCX,uCY,uCZ,uEyeO;uniform vec2 uLens,uSl;uniform mat4 uVPo;out vec3 vR;flat out float vD,vS;
void main(){int k=gl_VertexID%6;vec2 c=vec2(k==1||k==2||k==4?1.:0.,k==2||k==4||k==5?1.:0.),n=mix(uBox.xy,uBox.zw,c);float i=float(gl_InstanceID);vD=uSl.x*pow(uSl.y,-i);vS=vD*(uSl.y-1.);vR=uCX*n.x*uLens.x+uCY*n.y*uLens.y-uCZ;gl_Position=vec4(n,0.,1.);}`;
const FS_T1V=`in vec3 vR;flat in float vD,vS;uniform sampler3D uNoise;uniform vec3 uEyeO,uO,uX,uY,uZ,uHand,uSunL;uniform vec4 uK;uniform vec2 uZN;uniform vec3 uC0,uC1,uC2;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
// uK: height of the crest, way flown, strength of the furrow, how much cloud there is
float nz(vec3 p){vec3 q=vec3(p.x,p.y,(p.z-uK.y)*.34);return textureLod(uNoise,q*.55+.13,0.).b*.50+textureLod(uNoise,q*1.45+.41,0.).b*.32+textureLod(uNoise,q*3.7+.77,0.).b*.18;}
float vW,vF,vT;uniform float uFs;uniform vec4 uT[7],uTr[7];   // torn wisps: place, density | width, length, turned by, seed
float den(vec3 p,out float up){float z0=p.z-uK.y,x=p.x+.86,nb=textureLod(uNoise,vec3(p.x*.42,p.y*.42+.3,z0*.13),0.).b-.5,fl=max(p.x+.60+.9*nb,0.),en=min(smoothstep(-19.5,-23.5,z0+2.*nb),smoothstep(-61.,-55.,z0+2.*nb)),H=uK.x-.42*x*x-4.2*fl*fl-1.3*(1.-en)+.42*(textureLod(uNoise,vec3(p.x*.16+.2,.37,z0*.085),0.).b-.5);
 float s=p.z-uHand.z,dx=p.x-uHand.x-.05*sin(z0*1.7)*clamp(s,0.,1.),on=uK.z*smoothstep(-.10,.05,s)*exp(-max(s,0.)*.26),w=.060+.036*max(s,0.),a=abs(dx)-w*2.1;
 H+=on*(-.36*exp(-dx*dx/(w*w))+.16*exp(-a*a/(w*w*.7)));vF=on*exp(-dx*dx/(w*w*1.2));vW=on*exp(-a*a/(w*w*.7))*.5;float n=nz(p);up=H-p.y;float m=up/.13+(n-.5)*5.;
 float e=clamp(m,0.,1.)*smoothstep(-.14,-.40-.55*clamp(up,0.,1.),p.x+.6*(n-.5)+max(.14+.9*nb,0.)+.9*clamp(up,0.,1.)*(.75+1.6*nb))*smoothstep(.0,.75,en)*smoothstep(-2.7,-1.7,p.x)*smoothstep(1.15,.55,up);
 for(int i=0;i<7;i++){vec4 T=uT[i];if(T.w<.01)continue;vec3 o=(p-T.xyz)/vec3(uTr[i].x,uTr[i].x,uTr[i].y);float q=dot(o,o);if(q>1.7)continue;float a=uTr[i].z,c=cos(a),z=sin(a);vec2 g=mat2(c,-z,z,c)*o.xy;g+=.35*vec2(g.y,-g.x)*q;vec3 k=vec3(g*.24,o.z*.22)+uTr[i].w;float f=textureLod(uNoise,k,0.).b*.62+textureLod(uNoise,k*2.9+.3,0.).b*.38;
  float u=T.w*smoothstep(.10,.55,(1.-q*.72)*.50+(f-.50)*4.4);vT=max(vT,clamp((u-e*.6)*2.,0.,1.));vF*=1.-clamp(u*1.6,0.,1.);e=max(e,u);}
 return clamp(e,0.,1.)*uK.w*smoothstep(-6.5,-3.5,p.z);}
void main(){float j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))+vD*3.1)),d=vD+vS*(j-.5)*.7;vec3 w=uEyeO+vR*d-uO,p=vec3(dot(w,uX),dot(w,uY),dot(w,uZ));if(p.x>-.12||p.x<-2.8||p.y>uK.x+.75||p.y<uK.x-1.6||p.z<-6.5)discard;
 vT=0.;float up,u2,e=den(p,up);if(e<.012)discard;float kw=vW,kf=vF,kt=vT,g=e-den(p+uSunL*.16,u2);vW=kw;vF=kf;float a=1.-exp(-e*vS*11.);a*=smoothstep(.7,1.5,d);
 float l=clamp(.44+.62*g-.40*clamp(up,0.,1.)+uFs*(.55*vW-.62*vF),0.,1.);vec3 c=l<.5?mix(uC0,uC1,l*2.):mix(uC1,uC2,l*2.-1.);{float m=clamp(.62+.75*g,0.,1.);c=mix(c,mix(uC1*.9,uC2*1.12,m),kt);}
 oC=vec4(c*a,a);oV=vec4(0.);gl_FragDepth=(uZN.x+uZN.y/d)*.5+.5;}`;
const wA=f=>K(f,[[14,0],[27,1],[46,1],[60,0]]);
T1.pose.A=(P,f)=>{if(f<8||f>66)return;const see=K(f,[[9,0],[19,1],[44,1],[58,0]]),w=wA(f),dip=K(f,[[24,0],[29,1],[43,1],[49,0]]);P.hyaw=(P.hyaw||0)-.62*see;P.hroll=(P.hroll||0)+.06*see;if(P.hpitch!=null)P.hpitch-=.10*see;P.side=(P.side||0)-.06*w;
 arm(P,'L',w,[-.86,-.40-.10*dip+.03*sin(f*.33),-.22],.36,[-.80,-.42,-.30+.10*dip],[.30,-.94,.05]);};
T1.scene.A=(it,cam,L)=>{const f=it.f;if(f<12||f>64)return;const g=gl,b=beside(it),X=[b[0],b[1],b[2]],Y=[b[4],b[5],b[6]],Z=[b[8],b[9],b[10]],O=[b[12],b[13],b[14]],loc=v=>[V.dot(v,X),V.dot(v,Y),V.dot(v,Z)],h=loc(V.sub(T1.tip(it,'L',.06),O));
 const top=K(f,[[10,-.75],[25,h[1]+.10],[45,h[1]+.10],[62,-1.0]]),am=K(f,[[12,0],[22,1],[56,1],[63,0]]),fu=K(f,[[24,0],[28,1],[45,1],[52,0]]);if(am<.01)return;
 // wisps: one torn loose every 2.2 pictures; the air behind her hand drags it along at first, then it stays back, rolls, rises, grows and thins out
 const T=[],Tr=[];for(let i=0;i<7;i++){const n=floor(f/2.2)-i,a=f-n*2.2,sd=n&1?1:-1,r=q=>{const v=sin(n*q)*43758.5453;return v-floor(v);},on=K(n*2.2,[[25,0],[27,1],[44,1],[47,0]]),z=.03*a+.021*a*a,R=.048+.015*a+.03*r(12.9);T.push(h[0]-(sd>0?.13:.07)-.030*a-.05*r(7.1),h[1]+.05+.27*(1-Math.exp(-a*.17))*(.6+.7*r(3.7)),h[2]+z,on*.8*sstep(0,1.5,a)*sstep(13,4,a));Tr.push(R,R*(1.5+.10*a),sd*a*.30,r(5.3)*7);}
 // the part of the picture the crest can reach
 let x0=1,y0=1,x1=-1,y1=-1;for(const x of[-2.8,-.12])for(const y of[top-1.6,top+.75])for(const z of[-6.5,-2,0,1,2]){const c=M.pt(cam.view,V.add(O,V.add(V.add(V.mul(X,x),V.mul(Y,y)),V.mul(Z,z)))),d=max(-c[2],.7),a=c[0]/d*cam.F/ASP,e=c[1]/d*cam.F;x0=min(x0,a);x1=max(x1,a);y0=min(y0,e);y1=max(y1,e);}
 x0=max(x0,-1);y0=max(y0,-1);x1=min(x1,1);y1=min(y1,1);if(x1<=x0||y1<=y0)return;
 const p=T1.vol||=new Prog('touch1v',(FS_T1V),(VS_T1V)),W3=cam.w,ax=i=>M.dir(W3,[+(i===0),+(i===1),+(i===2)]),n=84,far=8.5,q=Math.pow(far/.75,1/(n-1)),v=cam.vp,at=d=>{const w=V.mad(cam.pos,ax(2),-d),z=v[2]*w[0]+v[6]*w[1]+v[10]*w[2]+v[14],k=v[3]*w[0]+v[7]*w[1]+v[11]*w[2]+v[15];return z/k;},B=(at(1)-at(5))/(1-.2),A=at(1)-B;
 T1.va||=g.createVertexArray();g.bindVertexArray(T1.va);p.use({uBox:[x0,y0,x1,y1],uCX:ax(0),uCY:ax(1),uCZ:ax(2),uEyeO:cam.pos,uLens:[ASP/cam.F,1/cam.F],uSl:[far,q],uZN:[A,B],uNoise:NOISE3,uO:O,uX:X,uY:Y,uZ:Z,uHand:h,uSunL:loc(L.uSun),uFs:1,uT:T,uTr:Tr,uK:[top,f*1.15,fu,am],uC0:D(84,80,150),uC1:D(158,136,178),uC2:D(236,214,212)});
 g.enable(g.DEPTH_TEST);g.depthMask(false);blendPre();g.disable(g.CULL_FACE);g.drawArraysInstanced(g.TRIANGLES,0,6,n);g.depthMask(true);g.disable(g.BLEND);g.bindVertexArray(null);};
T1.look.A=(f,r)=>{const c=RCAT.shots.A;return c&&f<92?{cat:{...c,look:[[0,...K(f,[[10,[10,-4,0,0]],[22,[-62,-14,0,0]],[46,[-62,-16,0,0]],[62,[10,-4,0,0]],[92,[0,6,0,0]]])]]}}:{};};
// ================= a line on the water (world D, close above the sea) =================
// Her right hand goes down to the water beside the broom: fingertips cut a line of foam that stays on the sea behind her, two low sheets of spray stand up from it and fall back.
// nW: pictures of the journey: hand touches, hand leaves the water. The line begins and ends where that happened, and drops still fall from the lifted hand.
// In the low flight over the bay: the gull lets go of the stick, she sinks to the water (COASTP.dip) and is up again before the climb.
const nW=[680,700],WV=1.25,wW=n=>K(n,[[662,0],[679,1],[697,1],[714,0]]);
const VS_T1W=`#version 300 es
precision highp float;layout(location=0)in vec2 a;uniform mat4 uVPo;uniform vec3 uT,uB,uR;uniform vec4 uQ;uniform float uKind;out vec2 vA;out float vS;out float vW;
// a: along (0..1) and across. uQ: way at the hand end, at the far end, way flown, side
void main(){float s=mix(uQ.x,uQ.y,a.x*a.x);vec3 p=uT+uB*s;vS=s;vA=a;float k=mix(.30,1.,smoothstep(-875.2,-863.7,s-uQ.z))*(.10+.90*smoothstep(0.,3.,uQ.y-s));   // the fingertips skim out of the water: what they draw last is thin and weak
 if(uKind<.5){vW=(.012+.017*s)*k;p+=uR*(a.y*2.-1.)*vW*1.6;}
 else{float h=.17*(1.-exp(-s*2.8))*exp(-s*.62)*k+.008;vW=h;p+=uR*uQ.w*(.006+.014*s+a.y*h*.75)+vec3(0.,1.,0.)*(h*(1.55*a.y-.55*a.y*a.y));}
 gl_Position=uVPo*vec4(p,1.);}`;
const FS_T1W=`in vec2 vA;in float vS,vW;uniform sampler3D uNoise;uniform vec4 uQ;uniform float uKind;uniform vec3 uC0,uC1;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){float z=vS-uQ.z,x=vA.y,a,l;if(uKind<.5){float c=abs(x*2.-1.),n=textureLod(uNoise,vec3(x*vW*7.,z*.21,.3),0.).b*.6+textureLod(uNoise,vec3(x*vW*19.,z*.55,.7),0.).b*.4;
  a=.95*exp(-pow((c-.60)/.17,2.))+.85*exp(-c*c*9.)*smoothstep(.36,.60,n+.22*exp(-vS*1.2));a*=exp(-vS*.24)*smoothstep(1.,.86,c)*(.55+.9*smoothstep(.38,.6,n));l=.55+.45*n;}
 else{float n=textureLod(uNoise,vec3(z*.30+x*.35,x*.55+uQ.w*.3,.2),0.).b*.55+textureLod(uNoise,vec3(z*1.1+x*1.1,x*1.9+uQ.w*.3,.6),0.).b*.45;a=smoothstep(.30+.30*x,.52+.34*x,n+.05)*(1.-.55*x)*exp(-vS*.40)*.85;l=.75+.5*x;}
 {float e=.35*textureLod(uNoise,vec3(x*1.7+uKind,.1,z*.4),0.).b;a=clamp(a,0.,1.)*smoothstep(-875.2,-865.7,z)*(uQ.x>0.?smoothstep(e,e+1.4,vS-uQ.x):smoothstep(-.03,0.,vS))*smoothstep(0.,2.6,uQ.y-vS-e);}if(a<.004)discard;oC=vec4(mix(uC0,uC1,clamp(l,0.,1.))*a,a);oV=vec4(0.);}`;
function water(it,cam,L){const n=T1.n;if(n<nW[0]-1||n>nW[1]+12)return;const g=gl,b=beside(it),R=[b[0],b[1],b[2]],B=[b[8],b[9],b[10]],tip=T1.tip(it,'R',.095),s0=max(0,(n-nW[1])*WV),s1=min(14,(n-nW[0]+.4)*WV);
 // the water keeps its place while the hand is lifted off
 const T=[tip[0],.012,tip[2]];
 if(s1>s0+.02&&s0<13){const G=T1.wgeo||=(()=>{const a=g.createVertexArray(),v=g.createBuffer(),d=[],N=60,M=8;for(let i=0;i<N;i++)for(let j=0;j<M;j++)for(const[u,w]of[[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])d.push((i+u)/N,(j+w)/M);g.bindVertexArray(a);g.bindBuffer(g.ARRAY_BUFFER,v);g.bufferData(g.ARRAY_BUFFER,new Float32Array(d),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);g.bindVertexArray(null);return{a,n:d.length/2};})(),p=T1.wprog||=new Prog('touch1w',(FS_T1W),(VS_T1W));
  g.bindVertexArray(G.a);g.enable(g.DEPTH_TEST);g.depthMask(false);blendPre();g.disable(g.CULL_FACE);for(const[k,sd]of[[0,0],[1,-1],[1,1]]){p.use({uVPo:cam.vp,uT:T,uB:B,uR:R,uQ:[s0,s1,n*WV,sd],uKind:k,uNoise:NOISE3,uC0:D(150,190,208),uC1:D(244,250,252)});g.drawArrays(g.TRIANGLES,0,G.n);}g.depthMask(true);g.disable(g.BLEND);g.bindVertexArray(null);}
 // single drops: thrown up at the fingertips, they fly on a little with her, fall back and stay behind
 const mk=new Mk();for(let q=max(nW[0]*6,floor((n-9)*6));q<n*6&&q<(nW[1]+6)*6;q++){const a=n-q/6,r=k=>{const v=sin(q*k)*43758.5453;return v-floor(v);},late=q/6>nW[1];if(late&&r(9.7)>.32)continue;const sd=r(3.1)<.5?-1:1,u=.012+.040*r(5.3),up=late?-.004*r(2.3):.030+.052*r(7.7)*r(2.9),y=up*a-.0065*a*a,z=.35*a+.075*a*a+.3*r(6.1);const sm=1-sstep(.7,1.9,z);if(z>1.9||y<-.02&&!late||y<-.4)continue;const c=V.mad(V.mad(V.mad(late?tip:T,B,z),R,sd*u*a),[0,1,0],y),e=(.0026+.0038*r(8.3)*r(4.1))*(.25+.75*sm),vz=(.20+.05*a)*(.3+.7*sm),o=V.norm(V.add(V.add(V.mul(B,vz),V.mul(R,sd*u)),[0,up-.013*a,0])),x=V.norm(V.cross(o,V.sub(cam.pos,c)));mk.leaf(V.mad(c,o,-vz*.13),o,x,vz*.17+e*2,e,0,()=>[.80,.90,.96,.5],{nu:2,sh:t=>.35+sin(PI*t)*.65});}
 paint(mk,cam,L,{uGlos:.5,uAlb:1.3});}
{const s0=T1.scene.D,p0=T1.pose.D;T1.scene.D=(it,cam,L,t)=>{if(gullK()>0&&T1.n<668)return;if(T1.n>=668)return water(it,cam,L);s0(it,cam,L,t);};
T1.pose.D=(P,f,q)=>{const n=T1.n;if(gullK()>0)P.hyaw=(P.hyaw||0)+.42*gullK()*(1-wW(n));if(gullK()>0&&n<=660)return;if(!(n>660))return p0(P,f,q);if(n>725)return;const see=K(n,[[664,0],[679,1],[698,1],[714,0]]),w=wW(n);P.hyaw=(P.hyaw||0)+.55*see;P.hroll=(P.hroll||0)-.05*see;if(P.hpitch!=null)P.hpitch-=.12*see;P.side=(P.side||0)+.10*w;arm(P,'R',w,[.66,-.90+.02*sin(n*.9),-.12],.375,[.42,-.86,-.20],[-.86,-.42,.10]);};}
// ================= closer to the camera =================
// At two moments she lets herself fall back towards the camera and flies ahead again afterwards, so that hands and cat can be seen: how much nearer than her own track (journey only).
// Her place before the camera is moved along the line of sight; everything that hangs on her pose (wake, foam, shadow, flowers) goes with it.
T1.near={C:f=>K(f,[[235,1],[261,1.8],[299,1.8],[320,1]])};
riderPose=function(f){const q=o0.rq(f);if(q.k==='C'&&(JX||JOURNEY)){const s=T1.c2&&f>300?1:T1.near.C(f);if(s!==1)return{...q,p:q.p.map(v=>v/s)};}
 // the ending: the camera of the clip comes so close that the picture cuts her; here she keeps an even distance and stays near the middle, whole in the picture
 if(q.k==='N'&&(JX||JOURNEY)){const w=K(f,[[3227,0],[3262,1],[3340,1],[3370,0]]);if(w>0){const o=M.dir(poseM(q),[0,.28,.10]),c=V.add(q.p,o),d=mix(-c[2],K(f,[[3227,2.0],[3280,2.5],[3305,2.3],[3330,2.05],[3370,2.35]]),w),e=mix(1,.42,w)*d/-c[2];return{...q,p:V.sub([c[0]*e,c[1]*e-K(f,[[3255,0],[3284,.42],[3304,.30],[3326,0]]),-d],o)};}}
 return q;};
// ---- entries
// numbers of the touches are those of the journey before it had the long coast and the world above the clouds: (a) up to the cliff the same, (b) hand in the water at the coast's pictures 6815 on, (c) from the city on shifted
const touchN=n=>{const T=JT(),i=T.cut.filter(c=>n>=c).length,k=LEGS[i].k,f=LEGS[i].a+n-T.leg[i].from;if(k==='T'||k==='Z')return -200;if('ABC'.includes(k))return firstN(k,f)-firstN('A',0);if(k==='D')return 830;if(k==='S')return 830;const o=firstN(k,f)-(firstN('E',4000)-864);return o<864?830:o;};   // on the way down to the city nothing is touched
// scene picture of the coast while the journey is there, else 0
const coastF=n=>{const T=JT(),i=T.cut.filter(c=>n>=c).length;return LEGS[i].k==='D'?LEGS[i].a+n-T.leg[i].from:0;};
// the second time over the meadow (C2) begins at pictures the first one has too: there her hand stays on the stick
const inC2=n=>{const i=LEGS.findIndex(l=>l.id==='C2');return i>=0&&n>JT().leg[i].from-80;};
drawJourney=function(n,opt){T1.n=touchN(n);T1.c2=inC2(n);T1.cf=coastF(n);RIDEFEEL.set(n);return o0.dj(n,opt);};
riderParams=function(f,q){const P=o0.rp(f,q);if(on()){const k=(q||{}).k||shotAt(f)[0],h=T1.pose[k==='D2'?'D':k];if(h)h(P,f,q);}return P;};
for(const k of['A','B','C','D','D2','G'])RLOOK[k]=(f,q)=>{const r=o0.look[k](f,q),h=on()&&T1.look[k];return h?{...r,...h(f,r)}:r;};
drawRider=function(it,cam,pcam,L,t,velK){o0.dr(it,cam,pcam,L,t,velK);if(!JOURNEY||!it.q||it.kind!=='rider2')return;{const c=M.pt(cam.view,M.pt(it.m,[0,.3,0]));T1.scr=[.5+c[0]/-c[2]*cam.F/ASP*.5,.5-c[1]/-c[2]*cam.F*.5];}const k=it.q.k,LL=riderLight(it,L),mk=new Mk(),dt=it.look&&it.look.dress;if(!(it.land>9097)){/* from there on the sleeve itself is closed round the arm (27zz_wave.js) */if(it.P.handL&&!cam.armIn)shoulder(mk,it,'L');if(it.P.handR&&!cam.armIn)shoulder(mk,it,'R');}/* armIn: her image in a glass, where the arm is slim under the sleeve */T1.cloth=girlFlies()?FLYBLUE:RCOL.dress.map((v,i)=>v*(dt?dt[i]:1));/* in the one flight the blue of the dress itself (26d) */paint(mk,cam,LL,{uGlos:0});const h=T1.scene[k==='D2'?'D':k];if(h)h(it,cam,LL,t);};
}
