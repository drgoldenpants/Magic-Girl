// ---------- the city: plants in boxes, pots, beds and hedges, and what hangs over walls and balcony rails. They use the leaves, the light and the wind of the trees (39b_t_trees.js):
// small cards of painted leaves and blossoms, each with its own place in the plant, dark inside and lit where it is open. With distance they go over to fewer, larger cards one by one ----------
const CPLANT=(()=>{
const F=2.6;   // a plant is that much smaller than a tree: it goes over to its simpler shapes that much earlier
// colours of blossoms (39b_t_trees.js knows them by number): 0 bougainvillea, 1 red, 2 pink, 3 white, 4 coral, 5 violet, 6 yellow, 7 lilac, 8 all of them
function models(){const T=CTREE.kit,{ball,open,limb,three,vert,G,Z,UP,DN}=T,R=rng(6121),q=(a,b)=>a+(b-a)*R(),nrm=V.norm;
 const leafc=(p,n,up,s,cell,sky,low,sway=.5)=>({p,n:nrm(n),up:nrm(up),w:s,h:s,out:nrm(n),cell,kind:1,ch:R(),sky,low,sway});
 // a head of blossoms: two cards that cross, so that it is round from every side
 const head=(L,p,n,s,sky,low,sway=.6)=>{const c=R(),a=q(-.6,.6),m=nrm(n);for(const k of[-1,1]){const e=nrm([m[0]+k*.45*cos(a),m[1]+.25*k,m[2]+k*.45*sin(a)]);L.push({p,n:e,up:nrm([q(-.5,.5),.8,q(-.5,.5)]),w:s,h:s,out:m,cell:13,kind:6,ch:c,sky,low,sway});}};
 const M={},none=()=>{};
 // ---- a metre of a flower box with hanging geraniums: y 0 is the earth in the box, z points away from the house
 {const L=[],len=x=>.72+.20*sin(x*8.3+1)+.14*sin(x*17+2);
  for(let i=0;i<56;i++){const x=q(-.5,.5),f=q(-.42,.62)*PI,r=.17*q(.55,1.08);L.push(leafc([x,.04+cos(f)*r*1.15,.02+sin(f)*r],[q(-.5,.5),cos(f)+.45,sin(f)+q(-.3,.3)],[q(-.7,.7),.55,.35+q(-.4,.4)],q(.070,.100),R()<.8?12:14,.40+.60*max(0,cos(f)),.55+.45*max(0,sin(f)),.35));}
  for(let i=0;i<62;i++){const x=q(-.52,.52),t=Math.pow(R(),.85),y=.02-.62*t*len(x),z=.155+.06*sin(t*3)+q(-.035,.04);L.push(leafc([x,y,z],[q(-.45,.45),.30+q(-.25,.3),1],[q(-.35,.35),-1,.2],q(.062,.092),R()<.7?12:14,.72-.34*t,.85,.55+.5*t));}
  for(let i=0;i<22;i++){const x=q(-.5,.5),f=q(-.35,.45)*PI,r=.24*q(.85,1.12);head(L,[x,.05+cos(f)*r*1.15,.02+sin(f)*r],[q(-.3,.3),cos(f)+.3,sin(f)],q(.036,.054),.95,.6);}
  for(let i=0;i<30;i++){const x=q(-.52,.52),t=Math.pow(R(),.9),y=.04-.62*t*len(x),z=.205+.06*sin(t*3)+q(-.02,.05);head(L,[x,y,z],[q(-.4,.4),.35,1],q(.034,.052),.80-.25*t,.9,.7);}
  M.gera=three(none,L,R);}
 // ---- bougainvillea that comes over a rail or a wall and hangs down: billows of blossoms, some green, long shoots that reach out. y 0 is the top of the rail, 1.7 m wide
 {const L=[],B=[],pts=[];for(let i=0;i<13;i++){const t=i/12,x=-.72+1.44*((i*.618+.3)%1),d=Math.pow(R(),1.2)*(1-.55*abs(x)/.8),y=.12-1.02*d,z=.04+.20*Math.sqrt(d+.05)+q(-.04,.05);B.push([x,y,z,q(.17,.27)*(1-.30*d)]);}
  for(const b of B){const m=[b[0],b[1],b[2]];for(let i=0;i<20;i++){const d=ball(R),k=R()<.66;let p=V.mad(m,d,b[3]*(k?q(.80,1.12):q(.45,1.0)));if(p[2]<-.10)p[2]=-.10+R()*.06;const n=[d[0]*.8+q(-.4,.4),d[1]*.6+.45,d[2]*.8+.35],sky=open(p,B,2.2,UP),low=open(p,B,1.8,DN);
    if(k)L.push({p,n:nrm(n),up:nrm([q(-1,1),q(-1,1),q(-.5,.5)]),w:q(.060,.092),h:q(.060,.092),out:nrm(n),cell:13,kind:6,ch:R(),sky,low,sway:.7});else L.push(leafc(p,n,[d[0]+q(-.4,.4),-.35,.5],q(.075,.105),R()<.5?15:3,sky*.9,low,.6));}}
  for(let i=0;i<11;i++){const b=B[i],a=q(-1.2,1.2),len=q(.30,.62),p0=[b[0],b[1],b[2]+.06],P=[],W=[];for(let j=0;j<=5;j++){const t=j/5;P.push([p0[0]+sin(a)*len*t,p0[1]+(.34*t-.62*t*t)*len*1.5,p0[2]+cos(a)*len*.62*t]);W.push(.006*(1-.6*t));}pts.push([P,W]);
   for(let j=2;j<=5;j++)for(let k=0;k<2;k++){const p=V.add(P[j],V.mul(ball(R),.04)),n=[q(-.5,.5),.6,.6];if(R()<.6)L.push({p,n:nrm(n),up:nrm([q(-1,1),.4,q(-1,1)]),w:q(.045,.07),h:q(.045,.07),out:nrm(n),cell:13,kind:6,ch:R(),sky:.95,low:.9,sway:1.1});else L.push(leafc(p,n,[sin(a),-.3,cos(a)],q(.06,.085),15,.95,.9,1.1));}}
  M.casc=three((g,l)=>{if(!l)for(const[P,W]of pts)limb(g,P,W,3,0,.6);},L,R);}
 // ---- long trails of ivy and other green, a metre wide, that hang straight down to 1.4 m
 {const L=[],st=[];for(let i=0;i<13;i++){const x=-.48+.96*(i+q(.2,.8))/13,len=q(.45,1.40),z0=.05+q(0,.08),P=[],a=R()*7;for(let j=0;j<=6;j++){const t=j/6;P.push([x+.05*sin(t*5+a)*t,.05*sin(min(1,t*5)*PI)-len*t,z0+.06*sin(min(1,t*4)*PI/2)+.03*sin(t*7+a*2)]);}st.push(P);
   const n=len/.062|0;for(let j=0;j<n;j++){const t=(j+R())/n,k=min(5,floor(t*6)),p=V.mix(P[k],P[k+1],t*6-k);L.push(leafc(V.add(p,[q(-.03,.03),0,q(-.01,.03)]),[q(-.6,.6),.35,1],[(j%2?1:-1)*q(.5,1),-.8,q(0,.4)],q(.042,.066)*(1-.25*t),R()<.55?7:6,.75-.25*t,.85,.5+.7*t));}}
  for(let i=0;i<26;i++)L.push(leafc([q(-.5,.5),q(-.02,.12),q(-.10,.12)],[q(-.5,.5),1,q(-.3,.6)],[q(-1,1),.3,q(-.5,1)],q(.06,.085),R()<.5?7:6,.9,.7,.3));
  M.ivy=three((g,l)=>{if(!l)for(const P of st)limb(g,P,P.map((_,j)=>.004*(1-.1*j)),3,0,.6);},L,R);}
 // ---- a loose round shrub for a pot, .8 m high, with some blossoms: y 0 is the earth
 {const L=[],B=[],st=[];for(let i=0;i<10;i++){const a=i*2.4,r=i?q(.10,.21):0,y=i?q(.26,.60):.66;B.push([cos(a)*r,y,sin(a)*r,q(.13,.18)]);st.push([[0,0,0],[cos(a)*r*.35,y*.5,sin(a)*r*.35],[cos(a)*r,y,sin(a)*r]]);}
  const mid=[0,.40,0];for(const b of B)for(let i=0;i<13;i++){const d=ball(R),p=V.mad([b[0],b[1],b[2]],d,b[3]*q(.5,1.05)),o=nrm(V.add(nrm(V.sub(p,mid)),V.mul(d,.4)));L.push(leafc(p,[o[0]+q(-.5,.5),o[1]*.6+.55,o[2]+q(-.5,.5)],[o[0],.5+q(-.3,.3),o[2]],q(.070,.100),[14,6,7,15][R()*4|0],open(p,B,2.4,UP),open(p,B,1.9,DN),.6));}
  for(let i=0;i<20;i++){const b=B[R()*B.length|0],d=ball(R),e=nrm([d[0],abs(d[1])*.8+.1,d[2]]),p=V.mad([b[0],b[1],b[2]],e,b[3]*1.05);if(p[1]<.25)continue;head(L,p,e,q(.034,.05),.95,.8);}
  M.shrub=three((g,l)=>{if(l<2)for(const P of st)limb(g,P,[.012,.008,.005],l?3:4,0,.3);},L,R);}
 // ---- a clipped ball on a stem: small leaves that lie close on a dark core
 {const L=[],C=[0,.92,0],r=.30;for(let i=0;i<150;i++){const v=1-2*(i+.5)/150,a=i*2.39996,u=Math.sqrt(1-v*v),d=[cos(a)*u,v,sin(a)*u],p=V.mad(C,d,r*q(.93,1.06));L.push(leafc(p,[d[0]+q(-.35,.35),d[1]+q(-.25,.35),d[2]+q(-.35,.35)],[q(-1,1),.6,q(-1,1)],q(.055,.075),14,.35+.65*(d[1]*.5+.5),.90-.45*(d[1]*.5+.5),.25));}
  const sph=(g,l)=>{const P=[],W=[],n=l?5:9;for(let i=0;i<=n;i++){const t=i/n;P.push([0,C[1]-r*.90*cos(t*PI),0]);W.push(max(.002,r*.90*sin(t*PI)));}limb(g,P,W,l?6:10,5,0);};
  M.topi=three((g,l)=>{limb(g,[[0,0,0],[.012,.35,0],[0,.66,0]],[.024,.020,.018],l?3:6,0,0);sph(g,l);},L,R);}
 // ---- a potted palm: arching fronds with leaflets on both sides, 1.2 m high
 M.kent=[0,1,2].map(l=>{const S=rng(417),g=G(),s=(a,b)=>a+(b-a)*S(),nf=12,ns=[9,5,3][l];for(let k=0;k<nf;k++){const a=k*2.39996+s(-.2,.2),u=k/(nf-1),el=mix(1.45,.55,u),len=mix(.95,1.15,S()),dir=[cos(a),0,sin(a)],side=[-sin(a),0,cos(a)],sag=mix(.7,1.5,u),ch=S(),o=g.v.length/17,pts=[];let p=[dir[0]*.03,0,dir[2]*.03],an=el;const N=20;
   for(let i=0;i<=N;i++){pts.push([p.slice(),an]);an=el-sag*Math.pow(i/N,1.7)*1.2;p=V.add(p,[dir[0]*cos(an)*len/N,sin(an)*len/N,dir[2]*cos(an)*len/N]);}
   for(let i=0;i<=ns;i++){const t=.18+.82*i/ns,[p,an]=pts[Math.round(t*N)],w=.25*Math.pow(max(0,sin(PI*(.02+.95*Math.pow((t-.18)/.82,.75)))),.7)+.004,n=nrm([-dir[0]*sin(an),cos(an),-dir[2]*sin(an)]);for(const e of[-1,-.55,0,.55,1].filter((_,j)=>!l||j%2===0)){const b=abs(e);vert(g,V.add(p,V.add(V.mul(side,e*w*(1-.2*b)),V.mul(n,-w*(b*.30+b*b*.35)))),nrm(V.add(n,V.mul(side,e*.55))),Z,[e,t,ch,3],[mix(1,.6,u),mix(.6,1,u),.35+.45*t,0]);}}
   const c=l?3:5;for(let i=0;i<ns;i++)for(let j=0;j<c-1;j++){const b=o+i*c+j;g.I.push(b,b+1,b+c+1,b,b+c+1,b+c);}
   if(!l)limb(g,pts.slice(0,8).map(p=>p[0]),[.009,.008,.007,.006,.006,.005,.005,.004],3,0,.2);}
  return g;});
 // ---- a metre of clipped hedge (1 x 1 x 1, its dark core is the box of the things)
 {const L=[];for(let i=0;i<150;i++){const f=i%3,u=q(-.52,.52),t=R();if(f===0)L.push(leafc([q(-.5,.5),1.0+q(-.02,.03),u],[q(-.45,.45),1,q(-.45,.45)],[q(-1,1),.2,q(-1,1)],q(.070,.095),14,1,.35,.2));else{const s=f===1?-1:1;L.push(leafc([s*(.50+q(-.02,.03)),.03+.98*t,u],[s,.25+q(-.3,.3),q(-.45,.45)],[q(-.2,.2)*s,.8,q(-1,1)],q(.070,.095),14,.45+.45*t,.95-.25*t,.2));}}M.hedg=three(none,L,R);}
 // ---- a square metre of a flower bed
 {const L=[];for(let i=0;i<72;i++)L.push(leafc([q(-.5,.5),q(.03,.17),q(-.5,.5)],[q(-.5,.5),1,q(-.5,.5)],[q(-1,1),.4,q(-1,1)],q(.065,.10),[12,14,7,15][R()*4|0],.75,.6,.35));for(let i=0;i<46;i++)head(L,[q(-.5,.5),q(.15,.33),q(-.5,.5)],[q(-.4,.4),1,q(-.4,.4)],q(.034,.056),1,.6,.5);M.flow=three(none,L,R);}
 // ---- a metre of flowers in a planter, .42 m deep: higher in the middle, hanging over the edges a little
 {const L=[],top=(x,z)=>.30*(1-z*z*14)+.05*sin(x*11);for(let i=0;i<80;i++){const x=q(-.52,.52),z=q(-.27,.27),e=abs(z)/.27,y=e>.82?q(-.14,.10):q(.02,1)*max(.06,top(x,z));L.push(leafc([x,y,z],[q(-.4,.4),1-.6*e,z*4+q(-.3,.3)],[q(-.8,.8),e>.82?-.6:.7,z*3],q(.070,.105),[12,14,4,7][R()*4|0],.45+.5*clamp(y/.3,0,1),.65+.3*e,.4));}
  for(let i=0;i<38;i++){const x=q(-.52,.52),z=q(-.27,.27),e=abs(z)/.27;head(L,[x,e>.85?q(-.10,.14):max(.08,top(x,z))+q(.02,.10),z*1.06],[q(-.3,.3),1-.5*e,z*4],q(.034,.054),.95,.75,.5);}M.strip=three(none,L,R);}
 return M;}
// how many of each mesh one picture can hold, near middle far
const CAP={gera:[260,700,900],casc:[160,500,900],ivy:[160,400,600],shrub:[220,700,900],topi:[160,500,700],kent:[120,300,400],hedg:[260,900,2400],flow:[200,900,9000],strip:[200,700,1200]};
// ---- what they stand in: a clay pot, a big planter, a tub, a crate, a barrow, the rim of a bed, a garden wall. Part 12: glazed or bare clay, its colour by the number of the thing
function boxes(kit){const{G,box,quad}=kit,{turned,rod}=CWALK,M={},earth=[.030,.019,.012],stone=[.36,.33,.28],oak=[.17,.10,.05],iron=[.016,.017,.020];
 {const g=G();turned(g,0,0,[[.165,0],[.18,.015],[.232,.34],[.262,.345],[.268,.42],[.246,.43],[.236,.40]],14,[1,1,1],12);turned(g,0,0,[[.236,.40],[.0,.402]],14,earth);turned(g,0,0,[[.215,0],[.225,.03],[.20,.032]],14,[.7,.7,.7],12);M.pot=g;}
 {const g=G();for(const y of[.10,.26])for(const s of[-1,1])box(g,0,y,s*.205,.92,.13,.018,oak);for(const s of[-1,1])box(g,s*.455,.18,0,.018,.29,.41,oak.map(v=>v*.8));for(const x of[-.44,.44])for(const z of[-.19,.19])box(g,x,.18,z,.03,.36,.03,oak.map(v=>v*1.25));box(g,0,.29,0,.90,.02,.39,earth);M.crate=g;}
 {const g=G();box(g,0,.27,0,1.1,.54,.5,[.16,.07,.04]);box(g,0,.56,0,1.18,.06,.58,[.30,.22,.16]);box(g,0,.592,0,1.04,.012,.44,earth);box(g,0,.10,0,1.14,.05,.54,[.30,.22,.16]);for(const s of[-1,1])for(const x of[-.3,.3])box(g,x,.33,s*.255,.42,.26,.012,[.11,.048,.028]);M.planter=g;}
 {const g=G();turned(g,0,0,[[.29,0],[.30,.02],[.375,.42],[.415,.44],[.42,.52],[.39,.545],[.37,.51]],18,[1,1,1],12);turned(g,0,0,[[.37,.51],[0,.512]],18,earth);turned(g,0,0,[[.345,.27],[.36,.285],[.352,.30]],18,[.86,.86,.86],12);M.tub=g;}
 {const g=G();box(g,0,.1,0,1,.2,1,stone);box(g,0,.202,0,.94,.008,.94,[.036,.088,.026],1);M.bed=g;}
 {const g=G();box(g,0,1.1,0,1,2.2,.45,[.30,.24,.19]);box(g,0,2.26,0,1,.14,.56,stone);M.wall=g;}
 {const g=G();box(g,0,.62,0,1.5,.10,.8,[.16,.09,.045]);for(const x of[-.72,.72])box(g,x,.76,0,.05,.22,.8,[.20,.12,.06]);for(const z of[-.38,.38]){box(g,0,.76,z,1.5,.22,.05,[.20,.12,.06]);box(g,-1.0,.72,z*.8,.7,.05,.05,[.16,.09,.045]);}box(g,0,.80,0,1.4,.01,.72,earth);
  for(const z of[-.46,.46]){const n=18;for(let k=0;k<n;k++){const a=k/n*2*PI,b=(k+1)/n*2*PI,P=(t,r,e)=>[.35+cos(t)*r,.36+sin(t)*r,z+e];for(const e of[-.022,.022])quad(g,P(a,.36,e),P(b,.36,e),P(b,.305,e),P(a,.305,e),oak);quad(g,P(a,.362,-.022),P(b,.362,-.022),P(b,.362,.022),P(a,.362,.022),iron);}for(let k=0;k<10;k++){const a=k/10*2*PI;rod(g,[[.35+cos(a)*.05,.36+sin(a)*.05,z],[.35+cos(a)*.31,.36+sin(a)*.31,z]],[.014,.010],4,oak);}rod(g,[[.35,.36,z-.05],[.35,.36,z+.05]],[.055,.055],8,oak);}
  rod(g,[[.35,.36,-.46],[.35,.36,.46]],[.022,.022],6,iron);for(const z of[-.30,.30])box(g,-.62,.29,z,.06,.58,.06,oak);M.barrow=g;}
 return M;}
const POT=`vec3 clay(float s){float h=fract(s*11.31);return h<.44?vec3(.40,.165,.075):h<.58?vec3(.50,.45,.36):h<.72?vec3(.045,.048,.056):h<.83?vec3(.022,.16,.18):h<.92?vec3(.12,.16,.065):vec3(.56,.54,.50);}`;
// ---- which plants grow in a thing of the list `fix` (39b_city_street.js): [kind, right, up, forward, turn, scale 3, blossoms], in the axes of the thing
const h=(c,k)=>{const v=sin(c*917.13+k*78.233)*43758.5453;return v-floor(v);},pickb=(c,k)=>[1,2,3,8,4,5,6,1,2,8][h(c,k)*10|0];
function on(q){const c=q.c,o=[];if(q.m==='planter'){const w=1.06*q.sx,n=max(1,Math.round(w)),b=pickb(c,1);for(let i=0;i<n;i++)o.push(['strip',(i+.5)/n*w-w/2,.585*q.sy,0,i%2*PI,w/n,.95+.25*h(c,i+3),.88*q.sz,h(c,9)<.3?pickb(c,i+20):b]);if(h(c,2)<.34)o.push([h(c,4)<.5?'shrub':'topi',0,.56*q.sy,0,c*9,.95,.95,.95,h(c,5)<.5?2:3]);}
 else if(q.m==='bed'){const nx=max(1,Math.round(q.sx)),nz=max(1,Math.round(q.sz)),b=[pickb(c,1),pickb(c,2),pickb(c,3)];for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){const u=(i+.5)/nx-.5,v=(j+.5)/nz-.5,ring=min(2,floor(max(abs(u),abs(v))*2*3));o.push(['flow',u*q.sx*.94,.2*q.sy,v*q.sz*.94,floor(h(c,i*17+j)*4)*PI/2,q.sx*.96/nx,.9+.5*h(c,i*7+j*3)+(ring===0?.35:0),q.sz*.96/nz,b[ring]]);}}
 else if(q.m==='hedge'){const n=max(1,Math.round(q.sz));for(let i=0;i<n;i++)o.push(['hedg',0,0,((i+.5)/n-.5)*q.sz,h(c,i)<.5?0:PI,q.sx,q.sy,q.sz/n,0]);}
 else if(q.m==='tub'){const k=h(c,1);if(k<.42){o.push(['topi',0,.50,0,c*9,1.12,1.02,1.12,0]);for(let i=0;i<3;i++)o.push(['strip',sin(i*2.09)*.20,.49,cos(i*2.09)*.20,i*2.09,.42,.55,.62,pickb(c,2)]);}else if(k<.72)o.push(['citrus',0,.50,0,c*9,1.05,1.05,1.05,0]);else o.push(['shrub',0,.50,0,c*9,1.25,1.2,1.25,pickb(c,3)]);}
 else if(q.m==='crate')o.push(['strip',0,.29*q.sy,0,0,.84*q.sx,.85*q.sy,.72*q.sz,pickb(c,3)]);
 else if(q.m==='pot'){const[k,s]=inPot(c);o.push([k,0,.39*q.sy,0,c*9,s*q.sx,s*q.sy,s*q.sz,pickb(c,3)]);}
 else if(q.m==='barrow')for(const i of[-1,1])o.push(['strip',i*.35,.80,0,0,.70,1.05,1.30,pickb(c,i+5)]);
 else if(q.m==='wall'){const b=[0,0,0,4,3][h(c,1)*5|0];for(let i=0;i<3;i++)if(h(c,i+2)<.86)o.push(['casc',((i+.5)/3-.5)*4.0*(q.sx/4.1),2.36,.20,0,.95+.3*h(c,i+6),1.0+.6*h(c,i+9),1,h(c,i+30)<.25?1:b]);}
 return o;}
// how far each is drawn and how large it is at most (for the test whether it is in the picture)
const FAR={crate:300,pot:360,planter:520,bed:700,hedge:900,tub:420,barrow:420,wall:900};
// the list of all plants that stand in things: [kind, x, y, z, turn, scale 3, hue, chance, blossoms, light of a room, farthest, height above the foot of the thing]
function lay(fix){const L=[];for(const q of fix)if(FAR[q.m]){const co=cos(q.a),si=sin(q.a);on(q).forEach(([k,x,y,z,a,sx,sy,sz,b],i)=>L.push([k,q.x+co*x+si*z,q.y+y,q.z-si*x+co*z,q.a+a,sx,sy,sz,h(q.c,i+50),h(q.c,i+70),b,0,FAR[q.m],y]));}return L;}
// a pot that stands about in the street: what grows in it
const inPot=c=>{const k=h(c,1);return k<.26?['topi',.92]:k<.50?['citrus',.92]:k<.78?['shrub',.95]:['kent',1];};
return{models,boxes,lay,on,inPot,h,pickb,POT,CAP,FAR,F};})();
