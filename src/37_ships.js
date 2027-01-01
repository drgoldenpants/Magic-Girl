// ---------- the ships off the coast (world D): a great white liner, a container ship, a classic dark liner and small craft, with their wash, wakes, reflections and shadows ----------
// World of scene D: sea y=0, x right, z=-north, 1 unit = 2 m. A ship is built along its own x (bow forward), y up, z to starboard.
// TABLE: [name, x, z at picture F0, heading in degrees right of north, units per picture]. Move a ship here.
const SHIPS={F0:7004,
 TABLE:[
  ['white',-550,-727,23,.035],
  ['box',-405,-800,-50,.045],
  ['classic',-538,-1012,96,.04],
  ['white',-930,-1480,70,.04],
  ['box',-240,-1420,-70,.045],
  ['classic',-470,-1760,110,.04],
  ['tug',-447,-912,-48,.03],
  ['sail',-505,-694,60,.02],
  ['fisher',-550,-606,-20,.016],
  ['fisher',-700,-640,140,.014],
  ['sail',-462,-962,-100,.02],
 ],
 // names in the order white, box, classic
 NAMES:['Astra','Singularity','Astra'],
 // len, half beam, height of hull, height and half width and ends of what stands on it (for reflection and shadow), colours
 SIZE:{white:{L:170,B:11,H:6,S:[-70,48,21,9.6],hull:[232,234,236],sup:[222,226,232],boot:[30,92,120]},
  box:{L:200,B:15,H:10,S:[-58,82,27,13.6],hull:[34,52,78],sup:[150,96,70],boot:[128,40,34]},
  classic:{L:128,B:8.5,H:8,S:[-40,34,15,6.4],hull:[24,27,36],sup:[228,222,208],boot:[132,44,36]},
  tug:{L:18,B:3.6,H:1.7,S:[-2,4,4.6,2.2],hull:[168,54,38],sup:[226,222,210],boot:[30,30,34]},
  sail:{L:12,B:1.7,H:.9,S:[-1,1,9,.12],hull:[232,232,228],sup:[236,234,226],boot:[36,66,110]},
  fisher:{L:11,B:2.2,H:1.3,S:[-4,-1,3,1.5],hull:[46,108,128],sup:[228,224,212],boot:[120,44,36]}},

 // --- building
 geo(){const V_=[],I=[];let n=0;
  const G={V:V_,I,
   v(p,nm,u,v,m,c){V_.push(p[0],p[1],p[2],nm[0],nm[1],nm[2],u,v,m,c[0]/255,c[1]/255,c[2]/255);return n++;},
   quad(a,b,c,d,m,col,uv){const e1=V.sub(b,a),e2=V.sub(d,a),nm=V.norm(V.cross(e1,e2)),w=Math.hypot(...e1),h=Math.hypot(...e2),t=uv||[[0,0],[w,0],[w,h],[0,h]];
    const i=[a,b,c,d].map((p,k)=>G.v(p,nm,t[k][0],t[k][1],m,col));I.push(i[0],i[1],i[2],i[0],i[2],i[3]);},
   box(x0,x1,y0,y1,z0,z1,m,c,top){const tc=top||c,tm=top?0:m;
    G.quad([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],m,c,[[x0,y0],[x1,y0],[x1,y1],[x0,y1]]);G.quad([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],m,c,[[x1,y0],[x0,y0],[x0,y1],[x1,y1]]);
    G.quad([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],m,c,[[z1,y0],[z0,y0],[z0,y1],[z1,y1]]);G.quad([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],m,c,[[z0,y0],[z1,y0],[z1,y1],[z0,y1]]);
    G.quad([x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],tm,tc,[[x0,z1],[x1,z1],[x1,z0],[x0,z0]]);},
   // walls round an outline [[x,z],..] (clockwise seen from above: starboard side towards the bow), with a lid
   wall(pts,y0,y1,m,c,topm,topc,lean=0){const N=pts.length;let s=0;const nr=i=>{const a=pts[(i+N-1)%N],b=pts[(i+1)%N],x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1;return[z/l*-1,0,x/l];};
    for(let i=0;i<N;i++){const a=pts[i],b=pts[(i+1)%N],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<1e-4)continue;let na=nr(i),nb=nr((i+1)%N);const out=(p,q)=>{const x=q[0]-p[0],z=q[1]-p[1],d=Math.hypot(x,z)||1;return[-z/d,0,x/d];},f=out(a,b);
     if(na[0]*f[0]+na[2]*f[2]<.7)na=f;if(nb[0]*f[0]+nb[2]*f[2]<.7)nb=f;
     const i0=G.v([a[0],y0,a[1]],na,s,y0,m,c),i1=G.v([b[0],y0,b[1]],nb,s+l,y0,m,c),i2=G.v([b[0]+lean,y1,b[1]],nb,s+l,y1,m,c),i3=G.v([a[0]+lean,y1,a[1]],na,s,y1,m,c);I.push(i0,i1,i2,i0,i2,i3);s+=l;}
    if(topc){const mid=pts.reduce((q,p)=>[q[0]+p[0]/N,q[1]+p[1]/N],[0,0]),c0=G.v([mid[0]+lean,y1,mid[1]],[0,1,0],mid[0],mid[1],topm,topc),ring=pts.map(p=>G.v([p[0]+lean,y1,p[1]],[0,1,0],p[0],p[1],topm,topc));for(let i=0;i<N;i++)I.push(c0,ring[i],ring[(i+1)%N]);}},
   cyl(cx,cz,y0,y1,r0,r1,m,c,rake=0,seg=20,topc){for(let i=0;i<seg;i++){const a=i/seg*TAU,b=(i+1)/seg*TAU,na=[cos(a),0,sin(a)],nb=[cos(b),0,sin(b)];
     const i0=G.v([cx+na[0]*r0,y0,cz+na[2]*r0],na,i/seg,0,m,c),i1=G.v([cx+nb[0]*r0,y0,cz+nb[2]*r0],nb,(i+1)/seg,0,m,c),i2=G.v([cx+rake+nb[0]*r1,y1,cz+nb[2]*r1],nb,(i+1)/seg,1,m,c),i3=G.v([cx+rake+na[0]*r1,y1,cz+na[2]*r1],na,i/seg,1,m,c);I.push(i0,i1,i2,i0,i2,i3);
     if(topc){const t=[G.v([cx+rake,y1,cz],[0,1,0],0,0,0,topc),G.v([cx+rake+na[0]*r1,y1,cz+na[2]*r1],[0,1,0],0,0,0,topc),G.v([cx+rake+nb[0]*r1,y1,cz+nb[2]*r1],[0,1,0],0,0,0,topc)];I.push(...t);}}},
   dome(cx,cy,cz,rx,ry,rz,m,c){const A=24,B=8,id=[];for(let j=0;j<=B;j++){const e=j/B*PI/2;for(let i=0;i<=A;i++){const a=i/A*TAU,d=[cos(a)*cos(e),sin(e),sin(a)*cos(e)];id.push(G.v([cx+d[0]*rx,cy+d[1]*ry,cz+d[2]*rz],V.norm([d[0]/rx,d[1]/ry,d[2]/rz]),a*(rx+rz)/2,e*ry*1.3,m,c));}}
    for(let j=0;j<B;j++)for(let i=0;i<A;i++){const k=j*(A+1)+i;I.push(id[k],id[k+1],id[k+A+2],id[k],id[k+A+2],id[k+A+1]);}},
   tube(path,r,m,c,seg=7){const ring=[];let s=0;path.forEach((p,i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],t=V.norm(V.sub(b,a)),x=V.norm(V.cross(Math.abs(t[1])>.95?[1,0,0]:[0,1,0],t)),y=V.cross(t,x);if(i)s+=Math.hypot(...V.sub(p,path[i-1]));
     ring.push(Array.from({length:seg+1},(_,k)=>{const q=k/seg*TAU,d=[x[0]*cos(q)+y[0]*sin(q),x[1]*cos(q)+y[1]*sin(q),x[2]*cos(q)+y[2]*sin(q)];return G.v([p[0]+d[0]*r,p[1]+d[1]*r,p[2]+d[2]*r],d,s,k/seg,m,c);}));});
    for(let i=0;i<ring.length-1;i++)for(let k=0;k<seg;k++)I.push(ring[i][k],ring[i+1][k],ring[i+1][k+1],ring[i][k],ring[i+1][k+1],ring[i][k+1]);},
   // a hull: flared, sharp bow that rises a little, rounded stern
   hull(L,B,H,m,c,deck,bulb){const NX=56,NY=8,half=L/2,wid=(t,k)=>{const x=t*2-1,bow=x>.35?Math.pow(Math.max(0,1-Math.pow((x-.35)/.65,2)),.62+.5*(1-k)):1,st=x<-.7?1-Math.pow((-.7-x)/.3,2)*(.34+.3*(1-k)):1;return B*bow*st*(.9+.1*Math.pow(k,.4));},
      yy=(t,k)=>-.8+(H+.8+Math.pow(Math.max(0,t-.78)/.22,2)*H*.16)*k,xx=(t,k)=>-half+t*L+(t>.999?(k-.5)*H*.5:t>.93?(t-.93)/.07*(k-.5)*H*.5:0);
    for(const side of[1,-1]){const id=[];for(let i=0;i<=NX;i++){const t=i/NX;for(let j=0;j<=NY;j++){const k=j/NY,w=wid(t,k),dt=(wid(Math.min(1,t+.008),k)-wid(Math.max(0,t-.008),k))/(.016*L),dk=(wid(t,Math.min(1,k+.06))-wid(t,Math.max(0,k-.06)))/(.12*(H+.8));
         id.push(G.v([xx(t,k),yy(t,k),side*w],V.norm([-dt,-dk,side]),xx(t,k),yy(t,k),m,c));}}
      for(let i=0;i<NX;i++)for(let j=0;j<NY;j++){const k=i*(NY+1)+j;I.push(id[k],id[k+NY+1],id[k+NY+2],id[k],id[k+NY+2],id[k+1]);}}
    for(let j=0;j<NY;j++){const a=j/NY,b=(j+1)/NY;G.quad([-half,yy(0,a),-wid(0,a)],[-half,yy(0,a),wid(0,a)],[-half,yy(0,b),wid(0,b)],[-half,yy(0,b),-wid(0,b)],m,c,[[-half-9,yy(0,a)],[-half,yy(0,a)],[-half,yy(0,b)],[-half-9,yy(0,b)]]);}
    for(let i=0;i<NX;i++){const a=i/NX,b=(i+1)/NX;G.quad([xx(a,1),yy(a,1),wid(a,1)],[xx(b,1),yy(b,1),wid(b,1)],[xx(b,1),yy(b,1),-wid(b,1)],[xx(a,1),yy(a,1),-wid(a,1)],5,deck);}
    if(bulb)G.dome(half-L*.012,-.9,0,L*.035,1.7,B*.16,0,bulb);}};
  return G;},
 // a long deck house with a rounded front and a square-ish back
 outline(x0,x1,w,round=1){const p=[];const rf=Math.min(w*1.15*round,(x1-x0)*.4),rb=Math.min(w*.45,(x1-x0)*.25);
  p.push([x0,w-rb*.5],[x0+rb*.3,w-rb*.12],[x0+rb,w]);p.push([x1-rf,w]);for(let i=1;i<12;i++){const a=i/12*PI;p.push([x1-rf+rf*sin(a),w*cos(a)]);}p.push([x1-rf,-w],[x0+rb,-w],[x0+rb*.3,-w+rb*.12],[x0,-w+rb*.5]);return p;},
 lifeboat(G,x,y,z,len){G.dome(x,y,z,len/2,.85,.95,0,[238,120,34]);const o=[];for(let i=0;i<16;i++){const a=i/16*TAU;o.push([x+cos(a)*len/2,z-sin(a)*.95]);}o.reverse();G.wall(o,y-.6,y,0,[240,238,232],0,[240,238,232]);G.box(x-len*.28,x+len*.28,y+.3,y+.62,z-.98,z+.98,4,[40,70,100]);
  for(const dx of[-len*.36,len*.36]){G.box(x+dx-.08,x+dx+.08,y-.6,y+1.25,z-Math.sign(z)*1.2-.08,z-Math.sign(z)*1.2+.08,0,[200,204,208]);G.box(x+dx-.08,x+dx+.08,y+1.15,y+1.3,Math.min(z,z-Math.sign(z)*1.25),Math.max(z,z-Math.sign(z)*1.25),0,[200,204,208]);}},
 // what stands about on a deck, chosen by h: a pair of deck chairs, a ventilator, a locker with a lifebuoy, a coil of rope, a lamp. There is nobody aboard anywhere: the girl and her cat are alone in this world
 gear(G,x,y,z,h){const k=Math.floor(h*6),q=(h*6)%1,c=[[236,96,60],[36,120,190],[244,240,228],[244,186,50],[30,150,140]][Math.floor(q*5)];
  if(k===0||k===5)for(const d of[-.55,.55]){G.box(x+d-.24,x+d+.24,y+.28,y+.36,z-.7,z+.35,0,c);const b=y+.36;G.quad([x+d-.24,b,z+.35],[x+d+.24,b,z+.35],[x+d+.24,b+.62,z+.8],[x+d-.24,b+.62,z+.8],0,c);for(const e of[-.6,.3])G.box(x+d-.22,x+d+.22,y,y+.28,z+e-.03,z+e+.03,0,[150,110,72]);}
  else if(k===1){G.cyl(x,z,y,y+1.1,.2,.2,0,[238,236,228],0,10);G.dome(x,y+1.05,z,.42,.4,.42,0,[238,236,228]);G.cyl(x+.3,z,y+.98,y+1.36,.05,.32,0,[190,58,44],.12,10,[60,26,24]);}
  else if(k===2){G.box(x-.7,x+.7,y,y+.75,z-.32,z+.32,0,[232,230,222],[196,200,204]);for(let i=0;i<10;i++){const a=i/10*TAU,b=(i+1)/10*TAU,sg=z>0?1:-1,zz=z+sg*.35,p=(t,e)=>[x+sg*cos(t)*e,y+.4+sin(t)*e,zz];G.quad(p(a,.32),p(b,.32),p(b,.18),p(a,.18),0,i%5<2?[240,240,236]:[226,70,44]);}}
  else if(k===3){for(let i=0;i<3;i++)G.cyl(x,z,y+i*.16,y+.16+i*.16,.5-.05*i,.48-.05*i,0,i%2?[184,150,98]:[208,178,122],0,12,[150,118,74]);G.cyl(x+1,z,y,y+.5,.17,.17,0,[52,58,70],0,8,[80,88,100]);G.cyl(x+1.5,z,y,y+.5,.17,.17,0,[52,58,70],0,8,[80,88,100]);}
  else{G.cyl(x,z,y,y+2.6,.06,.045,0,[226,228,230],0,6);G.dome(x,y+2.55,z,.2,.22,.2,0,[255,238,196]);G.box(x-.05,x+.5,y+2.5,y+2.56,z-.04,z+.04,0,[226,228,230]);}},
 // cloth on a line or a mast that flies astern: strips of material 13, u is the way from the hoist
 flag(G,x,y,z,len,h,cols,ph=0,point=0){const N=8;for(let i=0;i<N;i++){const a=i/N,b=(i+1)/N,n=cols.length;for(let k=0;k<n;k++){const y0=k/n,y1=(k+1)/n,sh=(u,v)=>point?.5+(v-.5)*(1-u):v,q=(u,v)=>[x-u*len,y+sh(u,v)*h,z];G.quad(q(a,y0),q(b,y0),q(b,y1),q(a,y1),13,cols[k],[[a,ph],[b,ph],[b,ph],[a,ph]]);}}},
 // a line dressed with pennants between two points
 bunting(G,a,b,n,ph=0,r=.035){G.tube([a,b],r,0,[70,66,62],4);const C=[[226,60,44],[250,246,236],[36,96,180],[246,192,50],[30,140,110]];for(let i=1;i<n;i++){const p=V.mix(a,b,i/n);this.flag(G,p[0],p[1]-.95,p[2],1.5,.9,i%3?[C[i%5]]:[C[i%5],C[(i+2)%5]],ph+i*.7,i%2);}},
 // shrouds: lines from the mast to the rail with cross lines
 shrouds(G,x,y0,y1,w,d=[60,58,56]){for(const s of[1,-1]){const P=[-1.6,-.5,.6,1.7].map(e=>[[x+e*1.1,y0,s*w],[x+e*.15,y1,s*.25]]);for(const q of P)G.tube(q,.045,0,d,4);for(let k=1;k<11;k++){const t=k/12;G.tube([V.mix(P[0][0],P[0][1],t),V.mix(P[3][0],P[3][1],t)],.025,0,d,3);}}},
 // rail of posts and three lines round an outline
 posts(G,o,y,h=1.05,step=1.5,c=[232,234,236]){const N=o.length;for(const e of[.38,.7,1])for(let i=0;i<N;i++)G.tube([[o[i][0],y+h*e,o[i][1]],[o[(i+1)%N][0],y+h*e,o[(i+1)%N][1]]],e===1?.05:.028,0,c,4);for(let i=0;i<N;i++){const a=o[i],b=o[(i+1)%N],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/step));for(let k=0;k<n;k++){const p=V.mix([a[0],0,a[1]],[b[0],0,b[1]],k/n);G.box(p[0]-.035,p[0]+.035,y,y+h,p[2]-.035,p[2]+.035,0,c);}}},
 // a derrick: post, boom, tackle
 derrick(G,x,z,y,h,to){G.cyl(x,z,y,y+h,.42,.26,0,[226,196,128],0,10,[120,100,70]);const t=[x,y+h*.94,z],b=[to[0],to[1],to[2]];G.tube([[x,y+1.6,z],b],.17,0,[236,214,160],6);G.tube([t,b],.04,0,[56,54,52],4);G.tube([b,[b[0],y+1.2,b[2]]],.035,0,[56,54,52],4);G.box(b[0]-.3,b[0]+.3,y+.7,y+1.2,b[2]-.2,b[2]+.2,0,[60,60,66]);},

 // fix: the ships of the one flight, where one passes close to them: nothing about them hangs loose (the first film keeps its own)
 build(kind,fix){const S=this.SIZE[kind],G=this.geo(),D_=this.geo(),L=S.L,B=S.B,H=S.H,rd=rng(9100+L*7+B),white=[236,238,240],ni=kind==='white'?0:kind==='box'?1:2;
  const funnel=(x,y,h,r,rake,col)=>{G.cyl(x,0,y,y+h,r,r*.82,6,col,rake,28,[20,22,28]);G.cyl(x+rake*1.02,0,y+h,y+h+.5,r*.86,r*.8,0,[24,26,32],rake*.04,28,[10,10,12]);this.funnels.push([kind,x+rake*1.05,y+h+1,r]);};
  const name=(x,y,w,h,z,col)=>{for(const s of[1,-1]){const a=s>0?x:x+w,b=s>0?x+w:x;G.quad([a,y,z*s],[b,y,z*s],[b,y+h,z*s],[a,y+h,z*s],9,col,[[0,ni+1],[1,ni+1],[1,ni],[0,ni]]);}};
  const rail=(o,y)=>{D_.wall(o,y,y+.5,4,[150,196,214],0,null);D_.wall(o,y+.5,y+.62,0,[196,150,98],0,null);};
  if(kind==='white'){
   G.hull(L,B,H,1,S.hull,[176,140,100],[190,60,46]);if(!fix)name(54,3.3,22,2.3,B*.93+.14,[24,56,92]);
   else{const side=(x,y)=>{const u=(x+L/2)/L*2-1,k=clamp((y+.8)/(H+.8)),bow=u>.35?Math.pow(Math.max(0,1-Math.pow((u-.35)/.65,2)),.62+.5*(1-k)):1;return B*bow*(.9+.1*Math.pow(k,.4))+.12;};
    for(const s of[1,-1])for(let i=0;i<14;i++){const u=[i/14,(i+1)/14],x=u.map(v=>54+22*(s>0?v:1-v)),q=(j,y)=>[x[j],y,s*side(x[j],y)];G.quad(q(0,3.3),q(1,3.3),q(1,5.6),q(0,5.6),9,[24,56,92],[[u[0],ni+1],[u[1],ni+1],[u[1],ni],[u[0],ni]]);}}
   // the foredeck: a landing ring, winches and bollards, a mast; anchors at the bow
   {const y=H+.06,ring=(r,w,c)=>{for(let i=0;i<40;i++){const a=i/40*TAU,b=(i+1)/40*TAU,q=(t,d)=>[68+cos(t)*d,y,-sin(t)*d];G.quad(q(a,r),q(b,r),q(b,r-w),q(a,r-w),0,c);}};ring(4.6,.45,[244,240,230]);ring(1.5,.4,[240,190,40]);}
   for(const[x,z]of[[76,1.8],[76,-1.8],[60,4.6],[60,-4.6]]){G.cyl(x,z,H,H+.8,.55,.55,0,[60,66,76],0,10,[90,96,106]);G.box(x-1,x+1,H,H+.35,z-.35,z+.35,0,[50,56,66]);}
   G.cyl(73,0,H,H+7,fix?.42:.25,fix?.22:.1,0,white,-1,8,white);G.tube([[72,H+7,0],[84,H+1,0]],.04,0,[70,70,76],4);
   for(const s of[1,-1]){G.box(77,78.4,2.4,3.9,s*4.1-.25,s*4.1+.25,0,[40,44,52]);}
   for(let i=0;i<14;i++)this.gear(D_,60+rd()*18,H,(rd()*2-1)*3.4,rd());
   this.posts(D_,this.outline(52,79,3.6),H,1.05,1.4);this.flag(D_,72.1,H+5.6,0,2.6,1.4,[[20,122,132],[238,150,52]],1);if(fix)this.bunting(D_,[72,H+6.9,0],[44,H+3.7+11.16+6.5,0],16,0,.09);else this.bunting(D_,[71,H+6.8,0],[45,H+14,0],16);
   // promenade with the lifeboats hung in it
   const prom=this.outline(-78,56,B-1.9,.6);G.wall(prom,H,H+3.2,2,[228,232,236],5,[186,152,112]);
   G.wall(this.outline(-79,57,B+.15,.6),H+3.2,H+3.7,0,white,5,[186,152,112]);
   for(let x=-62;x<44;x+=11.5)for(const s of[1,-1])this.lifeboat(G,x,H+1.9,s*(B-.55),8.6);
   for(let x=-76;x<54;x+=2.6)for(const s of[1,-1])if(rd()<.4){this.gear(D_,x+rd(),H+.02,s*(B-.12),rd());}
   rail(this.outline(-78,60,B-.05,.6),H);
   // six decks of balconies, each set back a little at the front
   let y=H+3.7;for(let k=0;k<6;k++){const x0=-72+k*1.6,x1=50-k*2.6,w=B-.9-(k>3?(k-3)*.45:0);G.wall(this.outline(x0,x1,w),y,y+1.62,7,white,0,white);G.wall(this.outline(x0-.5,x1+.7,w+.55),y+1.62,y+1.86,0,white,5,[196,200,204]);y+=1.86;}
   const top=y;// sun deck: pools, chairs, umbrellas, glass domes, slides
   rail(this.outline(-63,35,B-1.8),top);
   const pool=(x0,x1,w)=>{G.box(x0-.8,x1+.8,top,top+.35,-w-.8,w+.8,0,[226,214,190]);G.quad([x0,top+.37,w],[x1,top+.37,w],[x1,top+.37,-w],[x0,top+.37,-w],10,[40,170,196]);};
   pool(-30,-16,4);pool(2,12,3.2);
   for(let i=0;i<150;i++){const x=-58+rd()*86,z=(rd()*2-1)*(B-3.4);if((x>-31&&x<-15&&Math.abs(z)<4.6)||(x>1&&x<13&&Math.abs(z)<3.8))continue;this.gear(D_,x,top,z,rd());}
   for(let x=-28;x<16;x+=4.4)for(const s of[1,-1]){const z=s*(B-3.2),c=rd()<.5?[232,90,60]:[245,196,60];D_.cyl(x,z,top,top+1.5,.05,.05,0,[200,200,200],0,6);D_.cyl(x,z,top+1.45,top+1.85,1.15,.05,0,c,0,12);}
   G.dome(22,top,0,9,4.6,6.6,4,[150,200,220]);G.wall(this.outline(14,30,6.9),top,top+.5,0,white,0,null);
   G.dome(-6,top,0,5.5,3.2,5,4,[160,206,224]);
   // water slides from a tower
   G.cyl(-46,0,top,top+9,.9,.7,0,white,0,12,white);G.cyl(-46,0,top+9,top+9.5,2,2,0,[240,190,40],0,16,[240,190,40]);
   for(const[c,dir,ph]of[[[232,80,50],1,0],[[40,150,210],-1,2.1],[[240,190,40],1,4.2]]){const p=[];for(let i=0;i<=90;i++){const t=i/90,a=ph+dir*t*9;p.push([-46+cos(a)*(2+t*4.6)+t*7*dir*.4,top+9.1-t*8.4,sin(a)*(2+t*4.6)]);}G.tube(p,.55,0,c,8);}
   this.bunting(D_,[43,top+8.6,0],[-17,top+5,0],30,2);this.bunting(D_,[-20,top+5,0],[-56,top+10,0],18,5);this.flag(D_,-84.36,H+5.75,0,2.2,1.4,[[22,70,106],[190,160,74],[22,70,106]],4);D_.cyl(-83.8,0,H,H+7.25,.17,.1,0,[214,216,220],-.6,8,[214,216,220]);D_.dome(-84.4,H+7.25,0,.18,.2,.18,0,[198,160,70]);G.cyl(-83.8,0,H,H+7.2,.12,.07,0,white,-.6,6);
   // bridge with its wings
   G.wall(this.outline(38,49,B-1.6),top-3.72,top-1.3,0,white,0,white);G.wall(this.outline(38.5,49.6,B-1.4),top-3.2,top-1.9,4,[60,110,140],0,null);G.box(41,45,top-3.3,top-1.6,-B-2.4,B+2.4,0,white);
   if(fix)for(const s of[1,-1])for(const x of[41.6,44.4]){G.tube([[x,top-3.2,s*(B+2.1)],[x-1.5,top-8.6,s*(B-1.5)]],.34,0,white,8);G.tube([[x,top-3.2,s*(B-.2)],[x-.9,top-6.2,s*(B-1.5)]],.24,0,white,6);}
   funnel(-58,top,9,4.4,-3.4,[24,88,128]);funnel(-19,top,4.5,1.7,-1.2,[24,88,128]);
   for(const[x,h]of[[44,9],[30,6]]){G.cyl(x,0,top,top+h,.3,.12,0,white,0,8,white);G.box(x-.1,x+.1,top+h*.7,top+h*.7+.14,-2.2,2.2,0,white);}
   G.dome(37,top+.2,3,1.6,1.8,1.6,0,white);G.dome(34,top+.2,-3.4,1.2,1.3,1.2,0,white);}
  else if(kind==='box'){
   G.hull(L,B,H,1,S.hull,[126,66,50],[170,56,44]);name(-24,3.4,62,5.2,B+.12,[226,232,236]);
   const C=[[168,52,40],[196,104,38],[40,86,136],[48,122,108],[176,170,160],[210,164,48],[96,44,52],[70,96,62],[58,62,78]];
   for(let x=-80;x<84;x+=7){if(x>-62&&x<-46)continue;const fore=x>66?Math.round((x-66)/7):0,base=x===74||x===81?3:x===67?15:10+Math.floor(rd()*3)-fore*2;
    for(let z=-B+1.2;z<B-1.6;z+=2.45){let n=Math.max(2,base+Math.floor(rd()*3)-1);const jx=(rd()-.5)*.5;for(let k=0;k<n;k++){const half=rd()<.18;for(const[a,b]of half?[[0,2.95],[3.15,6.1]]:[[0,6.1]]){const c=C[Math.floor(rd()*C.length)],j=jx+(rd()-.5)*.14;G.box(x+a+j,x+b+j,H+.4+k*1.3,H+.4+k*1.3+1.2,z,z+2.16,3,c,c.map(v=>v*.7));}}}}
   for(let x=-80.45;x<72;x+=14){if(x>-64&&x<-44)continue;const h=H+7.6,c=[206,112,44];for(let z=-B+.9;z<=B-.8;z+=2.45*2)G.box(x-.12,x+.12,H,h,z-.13,z+.13,0,c);for(const y of[H+3,H+5.3,h])G.box(x-.3,x+.3,y,y+.14,-B+.8,B-.8,0,c,[150,96,60]);for(const s of[1,-1])for(let k=0;k<4;k++)G.tube([[x,H+1.9*k,s*(B-.85)],[x+(k%2?-.4:.4),H+1.9*k+1.9,s*(B-.4)]],.06,0,[230,226,214],4);}
   for(const x of[-41,24]){G.cyl(x,B-1.5,H,H+21,.75,.6,0,[238,206,96],0,12,[120,100,60]);G.box(x-1.3,x+1.3,H+17,H+20,B-2.7,B-.3,2,[238,206,96],[90,90,96]);const e=[x+24,H+27,B-3];G.tube([[x,H+18,B-1.5],e],.34,0,[238,206,96],6);G.tube([[x,H+22.5,B-1.5],e],.06,0,[50,50,56],4);G.cyl(x,B-1.5,H+20,H+22.6,.3,.2,0,[238,206,96],0,8);G.tube([e,[e[0],H+19,e[2]]],.05,0,[50,50,56],4);G.box(e[0]-.5,e[0]+.5,H+18,H+19,e[2]-.3,e[2]+.3,0,[230,90,40]);}
   for(let x=-90;x<80;x+=9.5)for(const s of[1,-1])this.gear(D_,x,H,s*(B-.75),.2+.6*rd());this.posts(D_,this.outline(-97,80,B-.12,.9),H,1.1,2.1);for(const s of[1,-1]){G.tube([[-46,H,s*(B+.35)],[-31,2.6,s*(B+.55)]],.16,0,[214,216,218],4);G.tube([[-46,H+.9,s*(B+.45)],[-31,3.5,s*(B+.65)]],.05,0,[214,216,218],4);}
   this.lifeboat(G,-55,24,B*.62+1,7);this.lifeboat(G,-55,24,-B*.62-1,7);this.flag(D_,-55.1,39.6,0,3.4,2,[[226,60,44],[246,192,50]],2);this.flag(D_,-98,H+3.6,0,4,2.4,[[30,140,110],[250,246,236]],5);G.cyl(-97.8,0,H,H+6.2,.12,.08,0,white,-.6,6);
   for(const y of[14,17.6,21.2,24.8,28.4])for(const s of[1,-1]){G.box(-61,-49.6,y,y+.14,s>0?B*.62:-B*.62-1.1,s>0?B*.62+1.1:-B*.62,0,[226,228,226]);D_.box(-61,-49.6,y+.95,y+1.03,s*(B*.62+1.05)-.03,s*(B*.62+1.05)+.03,0,[226,228,226]);for(let x=-61;x<=-49.5;x+=1.6)D_.box(x-.03,x+.03,y,y+1,s*(B*.62+1.05)-.03,s*(B*.62+1.05)+.03,0,[226,228,226]);}
   G.wall(this.outline(84,96,B*.4,1),H,H+1.4,0,[226,226,220],5,[120,70,54]);G.cyl(90,0,H+1.4,H+13,.35,.15,0,white,0,8,white);
   G.box(-60,-50,H,31,-B*.62,B*.62,2,[232,232,228],[190,192,196]);G.box(-61,-49.4,31,33.4,-B-.6,B+.6,4,[60,108,136],[226,228,230]);funnel(-72,H,19,3,-1,[196,104,38]);G.cyl(-55,0,33.4,42,.4,.15,0,white,0,8,white);
   rail(this.outline(-96,82,B-.15,.9),H);
   for(const[x,z]of[[93,2],[94,-1.6],[86,4],[-52,B+.2],[-55,-B-.2],[-57,B],[-53,-B+.4],[-50.5,B-.3]])this.gear(D_,x,x<0?33.4:H+1.4,z,.2+.6*rd());}
  else if(kind==='classic'){
   G.hull(L,B,H,1,S.hull,[170,128,86],[150,46,40]);name(34,4.6,19,2,B*.9+.14,[222,190,120]);
   let y=H;for(let k=0;k<3;k++){const x0=-46+k*4,x1=38-k*5,w=B-.7-k*.8;G.wall(this.outline(x0,x1,w),y,y+1.7,2,[232,226,212],0,null);G.wall(this.outline(x0-.7,x1+.7,w+.5),y+1.7,y+1.92,0,[238,234,224],5,[176,134,90]);y+=1.92;if(k===0)rail(this.outline(x0-.6,x1+.6,w+.45),y);}
   for(let x=-32;x<22;x+=8.5)for(const s of[1,-1])this.lifeboat(G,x,y-1.7,s*(B-1.1),6);
   for(let x=-40;x<34;x+=1.6)for(const s of[1,-1])if(rd()<.3)this.gear(D_,x,H+1.92,s*(B-.35),rd());
   for(const x of[-18,0,18])funnel(x,y,8.5,2.3,-2.2,[186,50,36]);
   for(const x of[46,-52]){G.cyl(x,0,H,H+22,fix?.8:.35,fix?.42:.1,0,[180,140,100],-2,8);G.tube([[x-2,H+22,0],[x>0?L/2-1:-L/2+1,H+1,0]],.05,0,[60,60,66],4);G.tube([[x-2,H+22,0],[x>0?18:-18,y+8,0]],.05,0,[60,60,66],4);this.shrouds(G,x-.4,H,H+17,B*.72);G.box(x-1.7,x-.3,H+13,H+13.2,-1.1,1.1,0,[232,226,212]);
    for(const e of[7,-7]){const q=x+e;if(Math.abs(q)>L/2-9)continue;G.box(q-2.6,q+2.6,H,H+1,-2.6,2.6,0,[196,190,176],[126,104,74]);for(let k=-2;k<=2;k++)G.box(q+k-.07,q+k+.07,H+1,H+1.1,-2.6,2.6,0,[90,76,58]);for(const s of[1,-1])this.derrick(G,x+(e>0?1.4:-3),s*2.2,H,8.5,[q+(e>0?2:-2),H+8.4,s*3.6]);}
    this.flag(D_,x-2,H+20.2,0,3,1.5,x>0?[[186,50,36],[250,246,236]]:[[92,60,120],[246,192,50]],x);}
   if(fix){this.bunting(D_,[44.1,H+21,0],[16,y+8.6,0],14,0,.09);this.bunting(D_,[-54,H+21,0],[-20.2,y+8.6,0],17,4,.09);this.bunting(D_,[44.1,H+21,0],[L/2-2,H+2,0],12,7,.09);G.cyl(L/2-2,0,H,H+2.2,.22,.18,0,[180,140,100],0,8);}
   else{this.bunting(D_,[44,H+21,0],[18,y+9,0],14);this.bunting(D_,[-54,H+21,0],[-20,y+9,0],17,4);this.bunting(D_,[44,H+21,0],[L/2-2,H+2,0],12,7);}this.posts(D_,this.outline(-L/2+2,L/2-8,B-.5,.9),H,1.05,1.7);
   for(const x of[-27,-9,9,27])for(const s of[1,-1]){G.cyl(x,s*2.6,y,y+2.1,.38,.38,0,[238,234,224],0,10);G.dome(x,y+2,s*2.6,.75,.7,.75,0,[238,234,224]);G.cyl(x+.5,s*2.6,y+1.95,y+2.6,.1,.6,0,[186,50,36],.3,12,[70,26,22]);}
   for(let x=-30;x<26;x+=6)G.box(x-1,x+1,y,y+.7,-1.1,1.1,4,[96,130,146],[180,206,214]);}
  else if(kind==='tug'){
   G.hull(L,B,H,1,S.hull,[90,80,72]);G.wall(this.outline(-2,4,2.2),H,H+1.7,2,S.sup,5,[120,120,122]);G.wall(this.outline(-.5,3,1.6),H+1.7,H+3,4,[50,96,128],0,[226,222,210]);funnel(-3.6,H,2.6,.75,-.4,[222,160,40]);G.cyl(1,0,H+3,H+6,.12,.06,0,white,0,6);
   for(let x=-7;x<8;x+=2)for(const s of[1,-1])G.dome(x,H-.5,s*(B*.93),.55,.55,.4,0,[28,28,30]);this.gear(D_,5,H,0,.55);this.flag(D_,.95,H+5.1,0,1.7,.95,[[226,60,44],[250,246,236]],1);}
  else if(kind==='sail'){
   G.hull(L,B,H,1,S.hull,[180,140,96]);G.box(-2,1.5,H,H+.55,-.9,.9,2,S.sup,white);G.cyl(.8,0,H,H+10.5,.12,.06,0,[180,170,160],0,6);G.cyl(-1.9,0,H+1.5,H+1.62,.07,.07,0,[150,120,90],5.4,6);
   const sail=(a,b,c,col)=>{const N=10;for(let i=0;i<N;i++){const f=t=>{const u=t/N,p=V.mix(a,b,u),q=V.mix(c,b,u);p[2]+=sin(u*PI)*.5;q[2]+=sin(u*PI)*.85;return[p,q];},[p0,q0]=f(i),[p1,q1]=f(i+1);G.quad(p0,q0,q1,p1,11,col);}};
   sail([.66,H+1.8,0],[.76,H+10.4,0],[-4.4,H+1.8,0],[244,240,228]);sail([5.6,H+.6,0],[.9,H+9.6,0],[1.4,H+1.2,0],[214,92,58]);this.gear(D_,-3.2,H,.3,.55);this.flag(D_,.8,H+10.5,0,1.5,.5,[[214,60,44]],2,1);G.tube([[.8,H+10.4,0],[-5.6,H+.5,0]],.03,0,[70,70,74],4);for(const q of[1,-1])G.tube([[.8,H+9,0],[.6,H,q*1.6]],.03,0,[70,70,74],4);this.posts(D_,this.outline(-5.4,4.6,1.45),H,.7,1.3);}
  else{G.hull(L,B,H,1,S.hull,[140,110,80]);G.box(-3.8,-1,H,H+1.8,-1.4,1.4,2,S.sup,[170,60,46]);G.cyl(.5,0,H,H+4.5,.1,.06,0,[170,150,120],0,6);G.tube([[.5,H+4.3,0],[4.6,H+2.6,0]],.07,0,[150,120,90],5);G.tube([[.5,H+4.3,0],[-4,H+2.2,0]],.03,0,[60,60,60],4);
   for(let i=0;i<7;i++)G.dome(1.2+rd()*3,H,(rd()-.5)*1.8,.45,.35,.45,0,[196,150,70]);for(let i=0;i<14;i++){const ph=rd()*40,r=2+rd()*4,y=H+2.5+rd()*4.5,u=[[ph,r],[ph,r],[ph,r],[ph,r]];for(const d of[1,-1])D_.quad([.22,y,0],[-.2,y,0],[-.22,y,d*.75],[-.02,y,d*.75],12,[244,246,248],u);}
   this.gear(D_,2.4,H,1,.55);this.gear(D_,3.8,H,-.6,.4);this.flag(D_,.5,H+3.9,0,1.3,.6,[[246,192,50]],3,1);this.posts(D_,this.outline(-5,4.4,1.8),H,.6,1.2);}
  const mesh=g=>g.I.length?new Mesh(new Float32Array(g.V),[3,3,2,4],g.I):null;return{m:mesh(G),d:mesh(D_),S};},

 init(){if(this.ready)return;this.ready=true;BOATS.lay();this.funnels=[];this.K={};for(const t of this.TABLE)if(this.SIZE[t[0]])this.K[t[0]]||=this.build(t[0]);
  {const f=this.funnels;this.funnels=[];this.KF={white:this.build('white',1),classic:this.build('classic',1)};this.funnels=f;}
  const c=document.createElement('canvas');c.width=1024;c.height=384;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1024,384);g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='bold 92px Georgia,serif';this.NAMES.forEach((s,i)=>g.fillText(s,512,64+i*128,990));
  this.names=tex2D(1024,384,gl.RGBA8,{mips:true});gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,c);Object.getPrototypeOf(gl).generateMipmap.call(gl,gl.TEXTURE_2D);   // peekScene (62) takes generateMipmap away while it looks, and the ships may be built just then
  this.p=new Prog('ship',FS_SHIP,VS_SHIP);this.pw=new Prog('shipwater',FS_SHIPW,VS_SHIPW);this.ps=new Prog('shipsmoke',FS_SHIPS,VS_SHIPS);this.q=new Mesh(new Float32Array([0,0,1,0,1,1,0,1]),[2],[0,1,2,0,2,3]);},
 // the container ship comes in from the sea at thirteen knots and has slowed down before she reaches it: so there is water between it and the liner while one sees both from the cliff
 place(row,f){const[k,x,z,h]=row,d=[sin(rad(h)),0,-cos(rad(h))],r=[cos(rad(h)),0,sin(rad(h))],u=f-this.F0,w=k==='box'?max(0,-60-u):0,s=u*row[4]-.07*(w<80?w*w/160:w-40),v=row[4]+.07*min(1,w/80);return{p:[x+d[0]*s,0,z+d[2]*s],d,r,v,s};},
 // the liner has come in from the open sea in a long bend to the left: her wake lies in that bend, and sinks away long before the rock. [bend, from where to where behind it the foam goes, where it begins], units
 TURN:{white:[.0032,40,130,.55]},turn(row,hl,k=1){const t=(JX||JOURNEY||LAY.now)&&this.TURN[row[0]];return t?[t[0]/k,t[1]*k,t[2]*k,-hl*t[3]]:[0,0,0,0];},
 // the ships of this picture: those of the one flight with their new shapes where there are any (38n_e_fleet.js)
 list(f){const nw=(JX||JOURNEY||BOATS.seen||f>=COASTP.a)&&typeof FLEET!=='undefined'&&!globalThis.FLEETOFF;return this.TABLE.map((row,i)=>{const P=this.place(row,f);return{row,P,K:nw&&FLEET.kit(row[0],i,P)||JOURNEY&&this.KF[row[0]]||this.K[row[0]]};}).filter((_,i)=>!((JX||JOURNEY)&&i>2&&i<6));},   // the one flight: beyond the tanker there is only the storm sea, no ship
 draw(f,U,fog,girl){const base={uOcc:0,...U,...fog,uSun:SUN_D,uNames:this.names,uGirl:girl};
  const list=this.list(f);
  gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);
  this.p.use(base);for(const o of list){if(o.K.fl)continue;const{p,d,r,v}=o.P;this.p.set('uM',new Float32Array([d[0],0,d[2],0, 0,1,0,0, r[0],0,r[2],0, p[0],0,p[2],1]));this.p.set('uShift',[-d[0]*v,0,-d[2]*v]);this.p.set('uTopH',o.K.S.H);this.p.set('uKind',o.row[0]==='white'?0:o.row[0]==='box'?2:1);o.K.m.draw();
   if(o.K.d&&Math.hypot(p[0]-U.uEye[0],p[2]-U.uEye[2])<o.K.S.L/2+230)o.K.d.draw();}
  if(list.some(o=>o.K.fl))FLEET.draw(list,f,base,0);
  // on the water: reflection, shadow, wash, bow wave and wake
  gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);const gone=(JX||JOURNEY)&&f>=COASTP.a?OSEA.take(f):0;   // the open sea draws the water round the ships itself (38n_b_wash.js)
  if(gone<1)this.pw.use({...base,uJy1:JX||JOURNEY||LAY.now?1:0,uGone:gone});if(gone<1)for(const o of list){const{p,d,r,v}=o.P,S=o.K.S,col=a=>D(...a);this.pw.use({uAt:[p[0],p[2],d[0],d[2]],uR:[r[0],r[2]],uSoft:JOURNEY&&f>=COASTP.a&&JNOW!=null&&o.row[0]==='white'?sstep(2395,2425,JNOW):0,uB:[S.L/2,S.B,S.H,S.S[2]],uTurn:this.turn(o.row,S.L/2),uS:[S.S[0],S.S[1],S.S[3],o.P.s],uHullC:col(S.hull),uSupC:col(S.sup),uBoot:col(S.boot)});this.q.draw();}
  if(gone<1)this.ps.use({...base,uCol:D(244,250,252),uA:.7*(1-gone),uRise:1.1});if(gone<1)for(const o of list){const{p,d,r,v}=o.P,S=o.K.S;if(v<.025||S.L<15)continue;const bx=S.L/2-S.B*.25,k=Math.min(2.2,.25+S.B*.14);for(const s of[1,-1]){this.ps.use({uAt:[p[0]+d[0]*bx+r[0]*s*k*.5,.5,p[2]+d[2]*bx+r[2]*s*k*.5,k],uBack:[-d[0]+r[0]*s*.45,-d[2]+r[2]*s*.45]});this.q.draw(gl.TRIANGLES);}}
  this.ps.use({...base,uCol:D(176,180,188),uA:.34,uRise:2.2});for(const[kind,x,y,r]of[...this.funnels,...(list.find(o=>o.K.fl)?FLEET.funnels:[])])for(const o of list)if(o.row[0]===kind&&!o.K.fl||o.K.fl===kind){const{p,d}=o.P;this.ps.use({uAt:[p[0]+d[0]*x,y,p[2]+d[2]*x,r],uBack:[-d[0],-d[2]]});this.q.draw(gl.TRIANGLES);}
  gl.disable(gl.BLEND);gl.depthMask(true);},
};
const VS_SHIP=`#version 300 es
layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec2 aU;layout(location=3)in vec4 aM;uniform mat4 uVP,uM;uniform float uT;out vec3 vP,vN;out vec2 vU;flat out float vMat;flat out vec3 vC;
void main(){vec3 p=aP;int m=int(aM.x+.5);if(m==12){float a=uT*(.3+1.2/aU.y)+aU.x,span=p.z;vec2 c=vec2(cos(a),sin(a)),t=vec2(-c.y,c.x);
   p.y+=abs(span)*(sin(uT*7.+aU.x*3.)*.4+.12)+sin(a*2.)*.4;p.xz=vec2(-3.,0.)+c*(aU.y+span)+t*p.x;}
 else if(m==13){float k=aU.x,a=uT*7.5-k*7.+aU.y*2.3;p.z+=k*(.34*sin(a)+.12*sin(a*1.9+1.));p.y-=k*k*.22+k*.07*sin(a+1.2);p.x+=k*k*.10;}
 else if(m==8){float s=sin(uT*4.+aU.x*7.);p.x+=aU.y*s*.4;p.y-=aU.y*s*s*.12;}vec4 w=uM*vec4(p,1.);vP=w.xyz;vN=mat3(uM)*aN;vU=aU;vMat=aM.x;vC=aM.yzw;gl_Position=uVP*w;}`;
const G_SHIPC=G_NOISE+G_D+G_CAM+`uniform vec3 uFogC,uFogL,uSun;uniform float uFogD;
vec3 haze(vec3 col,vec3 p,float ds){return mix(col,mix(uFogL,uFogC,smoothstep(-.60,-.12,(p.y-uEye.y)/ds)),1.-exp(-pow(max(0.,ds-60.)*uFogD*1.15,1.5)));}
vec3 sky(vec3 r){float h=clamp(r.y,0.,1.);vec3 c=mix(vec3(176.,212.,236.),vec3(70.,134.,214.),pow(h,.6));if(r.y<0.)c=mix(c,vec3(30.,96.,120.),smoothstep(0.,-.25,r.y));return c+vec3(70.,56.,30.)*pow(max(0.,dot(r,uSun)),40.);}
`;
const FS_SHIP=G_SHIPC+`in vec3 vP,vN;in vec2 vU;flat in float vMat;flat in vec3 vC;uniform sampler2D uNames;uniform vec3 uGirl,uShift;uniform float uTopH,uKind,uMirr;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
// share of a stripe or a window that fades to its mean where finer than a pixel
float band(float x,float a,float b,float fw){return mix(smoothstep(a-fw,a+fw,x)-smoothstep(b-fw,b+fw,x),b-a,smoothstep(.22,.6,fw));}
void main(){if(uMirr>0.&&vP.y<0.)discard;int m=int(vMat+.5);vec3 n=normalize(vN),V=normalize(uEye-vP);if(dot(n,V)<0.)n=-n;float ds=length(uEye-vP);vec3 t=vC*255.,add=vec3(0.);float gloss=0.;vec2 fw=max(fwidth(vU),vec2(1e-4));
 if(m==9){float a=texture(uNames,vec2(vU.x,vU.y/3.)).r;if(a<.5)discard;}
 if(m==1){ // hull: boot topping, a sheer line, rows of ports, streaks below them
  float big=step(150.,t.r+t.g+t.b-300.);
  t=mix(t,vec3(150.,44.,36.),1.-smoothstep(.55-fw.y,.55+fw.y,vP.y));t=mix(t,vec3(232.,232.,226.),band(vP.y,.55,.8,fw.y));
  if(vP.y>1.6){for(int i=0;i<3;i++){float y0=2.1+float(i)*1.75;if(y0>uTopH-1.2)break;vec2 c=vec2(vU.x/1.15,(vU.y-y0)/.55);float cov=band(fract(c.x),.3,.68,fw.x/1.15)*band(c.y,0.,1.,fw.y/.55);if(c.y>-1.&&c.y<2.)gloss=max(gloss,cov*step(.5,big+.6));}}
  { // plates and their seams, a little proud of one another; scuppers with the run of water below them; the wet band at the sea, draught marks near the ends
   vec2 pc=vec2(vU.x/6.4,vU.y/1.55);pc.x+=.5*mod(floor(pc.y),2.);float seam=(1.-band(fract(pc.x),.006,.994,fw.x/6.4))+(1.-band(fract(pc.y),.02,.98,fw.y/1.55));t*=(.965+.07*h12(ivec2(floor(pc))))*(1.-.26*min(1.,seam));
   float sx=vU.x/4.3,sc=band(fract(sx),.44,.56,fw.x/4.3);t=mix(t,vec3(24.,26.,32.),sc*band(vU.y,uTopH-.95,uTopH-.72,fw.y)*.9);t*=1.-.30*band(fract(sx+.02*n2(vU*vec2(.7,1.9))),.46,.54,fw.x/4.3)*smoothstep(1.2,uTopH-.9,vU.y)*step(vU.y,uTopH-.95)*(.4+.6*h12(ivec2(floor(sx),3)));
   float wet=1.-smoothstep(1.0,1.5,vP.y+.55*(n2(vec2(vU.x*.6,uT*.7))-.5)+.25*n2(vec2(vU.x*2.7,uT*.5)));t*=1.-.36*wet*step(.8,vP.y);gloss=max(gloss,wet*.55);
   float dm=band(abs(fract(vU.x/40.+.42)-.5)*40.,0.,.32,fw.x)*step(.5,fract(vU.y*1.25))*step(.9,vU.y)*step(vU.y,uTopH*.62);t=mix(t,vec3(236.,236.,230.),dm*.8*(1.-smoothstep(.1,.4,fw.y*1.25)));}
  t=mix(t,vec3(26.,44.,64.),gloss*.92*step(1.55,vP.y));t*=1.-.09*n2(vec2(vU.x*2.3,vU.y*.3))*smoothstep(4.,1.,vP.y)*(1.-smoothstep(.2,.6,fw.x*2.3));
  if(uKind>1.5){float s=n2(vec2(vU.x*1.7,vU.y*.13))*n2(vec2(vU.x*.21,vU.y*.5+3.));t=mix(t,vec3(150.,78.,40.),smoothstep(.30,.56,s)*.8*(1.-smoothstep(.25,.7,fw.x*1.7)));t=mix(t,vec3(118.,62.,40.),smoothstep(2.2,.8,vP.y)*smoothstep(.4,.7,n2(vU*vec2(.6,2.)))*.7);}
  // the white liner's painted waves, from amidships to the bow
  if(uKind<.5){float u=vU.x,a=smoothstep(-62.,-30.,u),w1=2.2+2.2*smoothstep(-20.,70.,u)+.9*sin(u*.075),w2=w1-1.3-.4*sin(u*.11+1.);
   t=mix(t,vec3(28.,150.,170.),a*band(vP.y-w1,-.5,.5,fw.y));t=mix(t,vec3(240.,120.,70.),a*band(vP.y-w2,-.22,.22,fw.y));t=mix(t,vec3(30.,80.,140.),a*(1.-smoothstep(w2-.9-fw.y,w2-.9+fw.y,vP.y))*step(.8,vP.y));}}
 else if(m==2){ // deck house: rows of windows
  vec2 c=vec2(vU.x/1.25,vU.y/1.9);float cov=band(fract(c.x),.18,.82,fw.x/1.25)*band(fract(c.y+.12),.3,.78,fw.y/1.9)*step(abs(n.y),.5);gloss=cov;
  float lit=step(.86,h12(ivec2(floor(c))));t=mix(t,mix(vec3(34.,56.,82.),vec3(255.,206.,130.),lit*.85),cov);}
 else if(m==7&&abs(n.y)<.5){ // balconies: glass rail, shadowed recess, doors, dividers, towels and plants
  vec2 c=vec2(vU.x/1.5,fract((vU.y-9.7)/1.86)*1.86);float i=floor(c.x),x=fract(c.x),deck=floor((vU.y-9.7)/1.86),h=h12(ivec2(i,deck)),mx=fw.x/1.5,near=1.-smoothstep(.12,.35,max(mx,fw.y));
  float shade=smoothstep(.55,1.62,c.y);t*=1.-.38*shade;
  vec3 Tu=normalize(dFdx(vP)*dFdy(vU).y-dFdy(vP)*dFdx(vU).y+1e-6);Tu*=sign(dFdx(vU).x*dFdy(vU).y-dFdx(vU).y*dFdy(vU).x);
  vec2 ins=vec2(dot(-V,Tu)/1.5,-V.y)*.8/max(dot(n,V),.3);ins=clamp(ins,vec2(-.6),vec2(.6))*near;float xi=x+ins.x,yi=c.y+ins.y;
  float side_=(1.-band(xi,.02,.98,mx))*near,ceil_=smoothstep(1.4,1.5,yi)*near,floor_=(1.-smoothstep(.02,.12,yi))*near;
  float door=band(xi,.16,.84,mx)*band(yi,.12,1.3,fw.y);gloss=door;t=mix(t,h>.84?vec3(248.,204.,134.):mix(vec3(36.,58.,86.),vec3(70.,104.,132.),h12(ivec2(i+7.,deck))),door*.9);
  t=mix(t,vec3(214.,190.,160.),door*step(.55,h)*step(h,.72)*band(xi,.16,.42,mx));
  t=mix(t,vec3(150.,156.,176.),side_*.8);t=mix(t,vec3(118.,126.,150.),ceil_*.75);t=mix(t,vec3(176.,140.,108.),floor_*.7);
  {float hh=h12(ivec2(i,deck+40.));vec3 sh=.52+.48*cos(6.2831*(hh*9.+vec3(0.,.33,.67)));   // a towel over the rail, a plant, a chair behind the glass
   float tw=step(.80,hh)*band(x,.3+.2*fract(hh*31.),.62+.2*fract(hh*31.),mx)*band(c.y,.14+.12*fract(hh*77.),.68,fw.y),ch=step(hh,.42)*(band(xi,.52,.80,mx)*band(yi,.10,.42,fw.y)+band(xi,.74,.80,mx)*band(yi,.4,.82,fw.y)),pl=step(.42,hh)*step(hh,.56)*step(length((vec2(xi-.24,yi-.55))*vec2(1.5,1.)),.26+.07*sin(atan(yi-.55,xi-.24)*7.));
   t=mix(t,mix(vec3(236.,232.,222.),sh*210.,.45),ch*near*.85);t=mix(t,vec3(52.,104.,50.)*(.8+.5*fract(hh*53.)),pl*near*.9);gloss*=1.-max(pl,ch)*near;
   float rl=band(c.y,0.,.62,fw.y);t=mix(t,vec3(150.,196.,212.),rl*.30);t=mix(t,mix(vec3(240.),sh*225.,.8)*(1.-.18*step(.5,fract(c.y*6.))),tw);gloss*=1.-tw;}
  float rail=band(c.y,0.,.62,fw.y);t=mix(t,vec3(150.,196.,212.),rail*.14);t=mix(t,vec3(238.,240.,242.),band(c.y,.6,.7,fw.y));t=mix(t,vec3(240.,242.,244.),(1.-band(x,.05,.95,mx))*.9);}
 else if(m==3){ // containers: ribs, door bars, edges
  float side=step(abs(n.y),.5),q0=fract((vU.y-10.4)/1.3)*1.3,rib=mix(clamp(sin(vU.x*6.2831853/.55)*1.8,-1.,1.),0.,smoothstep(.13,.3,fw.x));t*=1.+.24*rib*side;t*=1.-.3*side*(1.-band(fract(vU.x/6.1),.025,.975,fw.x/6.1));t*=1.+side*(.22*band(q0,1.06,1.2,fw.y)-.3*band(q0,0.,.16,fw.y));
  vec2 q=vec2(vU.x,fract((vU.y-10.4)/1.3)*1.3);t*=1.-.42*side*(1.-band(q.y,.07,1.2,fw.y));t*=.9+.2*h12(ivec2(floor(vU.x/6.1),floor(vU.y/1.3)));
  t=mix(t,vec3(150.,84.,46.),side*.55*smoothstep(.62,.82,n2(vU*vec2(.9,2.6)))*(1.-smoothstep(.2,.6,fw.x)));t=mix(t,vec3(224.,220.,210.),.5*side*band(fract(vU.x/6.1),.12,.34,fw.x/6.1)*band(q.y,.5,.85,fw.y)*step(.6,h12(ivec2(floor(vU.x/6.1)+3.,floor(vU.y/1.3)))));}
 else if(m==4){ // glass: the sky in it, in frames
  gloss=1.;vec2 c=vec2(vU.x/1.6,vU.y/1.5);float fr=1.-band(fract(c.x),.04,.96,fw.x/1.6)*band(fract(c.y),.05,.95,fw.y/1.5);t=mix(t*.55,vec3(224.,230.,232.),fr);gloss=1.-fr;}
 else if(m==5){t*=.9+.14*mix(step(.5,fract(vU.y*2.4)),.5,smoothstep(.1,.3,fw.y*2.4));}
 else if(m==6){ // funnel: a band and an invented mark, a ring with a rising star
  t=mix(t,vec3(238.,238.,232.),band(vU.y,.56,.82,fw.y));vec2 q=vec2((fract(vU.x*2.+.5)-.5)*2.2,(vU.y-.69)*3.6);float r=length(q),a=atan(q.y,q.x);t=mix(t,vec3(226.,170.,44.),smoothstep(.04,-.04,r-.3-.16*pow(abs(cos(a*2.)),6.)));t*=1.-.3*smoothstep(.86,.98,vU.y);}
 else if(m==10){float w=n2(vP.xz*1.7+uT*.9)+n2(vP.xz*3.1-uT*.7);t=mix(vec3(24.,130.,172.),vec3(130.,224.,224.),smoothstep(.75,1.4,w));gloss=.5;}
 float sun=max(0.,dot(n,uSun));vec3 light=vec3(.60,.66,.76)+vec3(.10,.08,.04)*max(0.,-n.y)+vec3(.62,.56,.46)*sun;if(m==13){t*=.86+.24*sin(uT*7.5-vU.x*7.+vU.y*2.3);light=vec3(.80,.80,.82)+.32*abs(dot(n,uSun));}if(m==11)light=vec3(.78,.78,.80)+.3*abs(dot(n,uSun));
 // light thrown up off the water, moving on the lower sides
 if(vP.y<9.&&n.y<.6){float cz=n2(vec2(dot(vP.xz,vec2(.9,.7))*.8+uT*.5,vP.y*1.6-uT*.8))+n2(vec2(dot(vP.xz,vec2(-.6,.8))*1.7,vP.y*2.6+uT*.6));light+=vec3(.05,.17,.19)*smoothstep(1.05,1.6,cz)*smoothstep(9.,1.,vP.y)*(1.-smoothstep(.2,.7,fw.y));light*=.84+.16*smoothstep(0.,1.6,vP.y);}
 light*=mix(vec3(.82,.88,.97),vec3(1.07,1.04,.99),smoothstep(1.,24.,vP.y));
 if(vP.y<7.5&&abs(n.y)<.6){vec2 q=vec2(dot(vP.xz,vec2(.83,.79))*1.9,vP.y*2.6);float a=n2(q+vec2(uT*.9,-uT*.5))-.5,b=n2(q*1.3+vec2(-uT*.7,uT*.4)+7.)-.5,net=1.-smoothstep(.03,.16,abs(a+b*.8));
  light+=vec3(.30,.27,.19)*net*smoothstep(7.5,1.5,vP.y)*(1.-smoothstep(.12,.45,max(fw.x,fw.y)));}
 t*=light;vec3 R=reflect(-V,n);
 if(gloss>0.){float F=.16+.7*pow(max(1.-max(0.,dot(n,V)),0.),3.);t=mix(t,sky(R),gloss*F);t+=vec3(120.,104.,70.)*gloss*pow(max(0.,dot(R,uSun)),120.);
  // she passes by in the panes: blue dress, red bow, the straw of the broom
  vec3 g=uGirl-vP;float k=dot(g,R);if(k>0.&&k<60.){vec3 e=g-R*k;float dress=smoothstep(.62,.38,length(e*vec3(1.,.8,1.))),bow=smoothstep(.26,.14,length(e+vec3(0.,.58,0.))),broom=smoothstep(.2,.08,abs(e.y-.28))*smoothstep(1.4,.9,length(e.xz));
   t=mix(t,vec3(226.,180.,90.),broom*gloss*.75);t=mix(t,vec3(30.,52.,120.),dress*gloss*.85);t=mix(t,vec3(214.,34.,40.),bow*gloss*.9);}}
 t=clamp(t,0.,250.);vec3 col=D(t.r,t.g,t.b)+add;col=haze(col,vP,ds);oC=vec4(col,1.);oV=vec4(velOf(vP,uShift)*mix(.4,1.,smoothstep(15.,90.,ds)),ds,1.);}`;
const VS_SHIPW=`#version 300 es
layout(location=0)in vec2 aQ;uniform mat4 uVP;uniform vec3 uEye;uniform vec4 uAt,uB,uS;uniform vec2 uR;uniform float uSoft;out vec2 vL0;out vec3 vP;
void main(){float hl=uB.x,hw=uB.y;float L=min(640.,hl*5.+60.),x=mix(-hl-L,hl+hw*1.6,aQ.x),z=(aQ.y*2.-1.)*(hw*4.+26.+.45*L*(1.-aQ.x));vL0=vec2(x,z);vec2 w=uAt.xy+uAt.zw*x+uR*z;vP=vec3(w.x,.04,w.y);gl_Position=uVP*vec4(mix(uEye,vP,.995-.17*uSoft),1.);}`;
const FS_SHIPW=G_SHIPC+`in vec2 vL0;in vec3 vP;vec2 vL;uniform vec4 uAt,uB,uS,uTurn;uniform vec2 uR;uniform vec3 uHullC,uSupC,uBoot;uniform float uSoft,uJy1,uGone,uOcc;uniform sampler2D uFar;uniform vec4 uMF,uRF;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
// ray against a box [lo,hi], in the ship's own frame: distance or -1
float box(vec3 o,vec3 d,vec3 lo,vec3 hi){vec3 a=(lo-o)/d,b=(hi-o)/d,n=min(a,b),f=max(a,b);float t0=max(max(n.x,n.y),n.z),t1=min(min(f.x,f.y),f.z);return t1>max(t0,0.)?max(t0,0.):-1.;}
void main(){vL=vL0;if(uTurn.x>0.){float b_=max(0.,uTurn.w-vL.x);vL.y-=uTurn.x*b_*b_;}float hl=uB.x,hw=uB.y,hh=uB.z,x=vL.x,az=abs(vL.y),ds=length(uEye-vP),px=max(fwidth(x),fwidth(vL.y));
 float xb=clamp((x/hl-.35)/.65,0.,1.),xs=clamp((-.7-x/hl)/.3,0.,1.),w=hw*pow(1.-xb*xb,.9)*(1.-.5*xs*xs),out_=abs(x)<hl?az-w:length(vec2(abs(x)-hl,max(0.,az-(x>0.?0.:hw*.6))));
 vec2 wp=vP.xz;float calm=1.-smoothstep(.5,2.,px);
 float n1=n2(vec2((x+uS.w)*.42,vL.y*.6)+vec2(0.,uT*.25)),n3_=n2(vec2((x+uS.w)*1.6,vL.y*1.9)-uT*.3),nz=mix(.5,n1*.65+n3_*.35,calm);
 // foam: along the hull, the two arms off the bow, the wake
 float foam=0.,pale=0.;
 if(x>-hl&&x<hl+1.)foam=max(foam,smoothstep(.7+hw*.09,0.,out_-(nz-.5)*1.6)*(.45+.55*smoothstep(-.2,.9,x/hl))*step(-.6,out_)*smoothstep(.2,.7,nz+.18));
 float L=min(640.,hl*5.+60.),end=1.-smoothstep(.45,.96,(-hl-x)/L),lit=0.,dark=0.;vec2 wq=vec2(x+uS.w,vL.y);   // wq: stays with the water
 // the moustache of the bow, torn into lace after a short way
 {float back=hl+1.5-x;if(back>0.){float arm=az-(hw*.12+back*.30+hw*.55*smoothstep(0.,hl*.5,back))+(n1-.5)*(.6+back*.05),wd=.7+back*.022;foam=max(foam,exp(-arm*arm/(wd*wd))*exp(-back/(hl*.75))*smoothstep(.30,.75,nz+.1)*.9);}
  foam=max(foam,smoothstep(hw*.5+2.,0.,length(vec2((x-hl)*.7,az))-(nz-.3)*2.)*.95);
  // the V of the bow and of the stern: short ridges, one behind the other, that lean back from the way; one side takes the light, the other lies dark
  for(int i=0;i<2;i++){float bk=i==0?back:back-hl*1.9;if(bk<=0.)continue;float wl=(2.2+hl*.075)*(i==0?1.:.8),env0=az-(hw*(i==0?.5:.7)+bk*.335)+(n2(wq*.035+7.)-.5)*(2.+bk*.10),wd=1.5+hw*.12+bk*.055;
   float ph=(bk*.80-az*.60)*6.2832/wl+2.4*(n2(wq*.06+3.)-.5)+uJy1*smoothstep(0.,70.,bk)*(11.*(n2(wq*.021+11.)-.5)+5.*(n2(wq*.052+31.)-.5)),cr=sin(ph),sd_=dot(normalize(vec2(.80,vL.y>0.?-.60:.60)),vec2(dot(uSun.xz,uAt.zw),dot(uSun.xz,uR))*-1.);
   float e=exp(-env0*env0/(wd*wd))*smoothstep(0.,6.+hw,bk)*exp(-bk/(hl*2.6+30.))*end*(1.-smoothstep(.22,.6,px/wl))*(.6+.4*n1);e*=mix(1.,1.25*smoothstep(.36,.68,n2(wq*.026+19.)*.6+n2(wq*.08+2.)*.4)*(.25+.75*exp(-bk/110.)),uJy1);   // the one flight: in groups, uneven, thinning out
  lit=max(lit,e*max(0.,cr*(sd_<0.?-1.:1.)));dark=max(dark,e*max(0.,-cr*(sd_<0.?-1.:1.)));
   foam=max(foam,e*smoothstep(.75,1.,cr)*smoothstep(.52,.74,nz)*exp(-bk/(hl*.9))*.55);}}
 // the churned water of the screws: white and close behind the stern, then torn into streaks and lace that thin out, wander and sink into a smooth paler lane
 if(x<-hl+4.){float back=max(0.,-hl+2.-x),z=vL.y+(n2(vec2(wq.x*.017,3.))-.5)*back*.05,wd=hw*.62+1.35*sqrt(back)*sqrt(hw/8.)+back*.012,q=abs(z)/wd,on=smoothstep(4.,-3.,x+hl),t=back/(hl*1.5+25.);
  float st=n2(vec2(wq.x*.055,z*.85+5.))*.55+n2(vec2(wq.x*.17,z*1.9))*.45,la=fbm2(vec2(wq.x*.13,z*.34)+.6*vec2(n1,nz),3),v=mix(.5,st*.5+la*.5,1.-smoothstep(1.5,7.,px));
  float old=1.-uJy1*.88*(1.-smoothstep(20.,110.,ds))*smoothstep(30.,110.,back);   // the one flight: where she crosses an old wake it is thin, else it lies under the eye for four pictures as one pale area
  float cov=exp(-q*q*1.5)*exp(-t)*end*old*(1.-uJy1*.92*smoothstep(260.,520.,ds)),th=mix(.66,.20,min(1.,cov*1.15));foam=max(foam,on*smoothstep(th,th+.26,v+.10*(nz-.5))*sqrt(cov)*.95);
  foam=max(foam,on*exp(-pow((q-1.)*3.4,2.))*smoothstep(.50,.72,v)*exp(-t*1.4)*end*.5*old*(1.-uJy1*.92*smoothstep(260.,520.,ds)));pale=max(pale,on*exp(-q*q*1.1)*exp(-back/(hl*2.6+40.))*end*old*.62*(.7+.6*la));}
 // the one flight: seen flat from afar the foam drew one hard white line under the horizon; there it is thin and torn
 if(uJy1>0.){float fl=smoothstep(.09,.035,(uEye.y-vP.y)/ds)*smoothstep(12.,36.,ds)*smoothstep(-hl+6.,-hl-20.,x);if(fl>0.){float k=mix(1.,.02+.22*smoothstep(.56,.86,n2(wq*vec2(.030,.05)+3.)*.6+n2(wq*vec2(.11,.16))*.4),fl);foam*=k;pale*=mix(1.,k,.8);lit*=mix(1.,k,.8);}}
 // the wake sinks away behind the stern, sooner where rock is near
 if(uTurn.x>0.&&x<-hl){float k=1.-smoothstep(uTurn.y,uTurn.z,-hl-x+22.*(n2(wq*.03+5.)-.5));if(uOcc>0.){vec2 uf=(vec2(wp.x,-wp.y)-uMF.xy)/uMF.zw;if(min(uf.x,uf.y)>0.&&max(uf.x,uf.y)<1.)k*=smoothstep(12.,40.,textureLod(uFar,uf,0.).x*(uRF.y-uRF.x)+uRF.x);}foam*=k;pale*=k;lit*=k;dark*=k;}
 // shadow towards the sun
 vec3 o=vec3(dot(wp-uAt.xy,uAt.zw),0.,dot(wp-uAt.xy,uR)),sd=vec3(dot(uSun.xz,uAt.zw),uSun.y,dot(uSun.xz,uR))+1e-4;
 // soft at the rim and stirred by the swell: several rays a little apart
 float sh=0.;{float wb=(n3_-.5)*3.+(n2(wp*.3+uT*.3)-.5)*3.;for(int i=0;i<4;i++){vec3 q=o+vec3(0.,0.,(float(i)-1.5)*2.6+wb);sh+=.25*((box(q,sd,vec3(-hl,0.,-hw*.92),vec3(hl*.8,hh,hw*.92))>=0.||box(q,sd,vec3(uS.x,hh,-uS.z),vec3(uS.y,uB.w,uS.z))>=0.)?1.:0.);}}
 // reflection: the view mirrored in the rippled sea, against the ship
 vec3 V=(vP-uEye)/ds;
 // uSoft: the plane is drawn in front of the crests of the new sea (they cut the image into islands that closed again); where the ship herself stands before it, it is left out
 if(uSoft>0.){vec3 eo=vec3(dot(uEye.xz-uAt.xy,uAt.zw),uEye.y,dot(uEye.xz-uAt.xy,uR)),ed=vec3(dot(V.xz,uAt.zw),V.y,dot(V.xz,uR))+1e-5;float a=box(eo,ed,vec3(-hl+4.2,-2.,-hw*.93),vec3(hl*.8,3.4,hw*.93)),b=box(eo,ed,vec3(-hl+.8,3.4,-hw*.97),vec3(hl*.86,hh,hw*.97)),c=box(eo,ed,vec3(uS.x,hh,-uS.z),vec3(uS.y,uB.w,uS.z)),e=ds*.996;if(a>=0.&&a<e||b>=0.&&b<e||c>=0.&&c<e)discard;}
 vec2 g=vec2(n2(wp*.9+vec2(uT*.7,0.))-.5,n2(wp*.9+vec2(9.,-uT*.6))-.5)*.16+vec2(n2(wp*.23+uT*.2)-.5,n2(wp*.23-uT*.17)-.5)*.14;g*=1.-.7*smoothstep(.4,3.,px);
 vec3 r=vec3(V.x+g.x*.6,-V.y+g.y*.25,V.z+g.y*.6),rd_=vec3(dot(r.xz,uAt.zw),max(r.y,.02),dot(r.xz,uR))+1e-4;
 float t0=box(o,rd_,vec3(-hl*.97,0.,-w*.0-hw*.96),vec3(hl*.86,hh,hw*.96)),t1=box(o,rd_,vec3(uS.x,hh,-uS.z),vec3(uS.y,uB.w,uS.z));
 vec3 rc=vec3(0.);float ra=0.;
 if(t0>=0.){float y=o.y+rd_.y*t0,along=o.x+rd_.x*t0;rc=y<.7?uBoot:uHullC*(.46+.1*step(.5,fract(y/1.75))*smoothstep(0.,.5,y));rc=mix(rc,rc*.45,step(.55,fract((y-.3)/1.75))*step(fract(along/1.15),.5)*calm*step(1.6,y));ra=.82;}
 else if(t1>=0.){float y=o.y+rd_.y*t1;rc=uSupC*mix(.55,.26,step(.55,fract(y/1.86))*calm);float e=(y-hh)/max(uB.w-hh,1.)+(n3_-.5)*.8+(n2(wp*.6-uT*.4)-.5)*.7;ra=.68*(1.-smoothstep(.05,.85,e));}
// the liner in the one flight: the light of many rays, and a tear that lies across and stays with the water
 if(uSoft>0.){vec4 m=vec4(0.);float wt=0.,rl=max(length(V.xz),.05);vec2 vd=V.xz/rl,vp=vec2(-vd.y,vd.x);
  for(int i=0;i<20;i++){float u=(float(i)+.5)/20.,e=(u-.42)*.30,k=exp(-e*e*90.),j=(fract(float(i)*.618+.3)-.5)*.16;vec3 q=vec3(V.x+vp.x*j,max(-V.y+e+g.y*.06,.015),V.z+vp.y*j);vec3 d=vec3(dot(q.xz,uAt.zw),q.y,dot(q.xz,uR))+1e-4;
   float a0=box(o,d,vec3(-hl*.97,0.,-hw*.96),vec3(hl*.86,hh,hw*.96)),a1=box(o,d,vec3(uS.x,hh,-uS.z),vec3(uS.y,uB.w,uS.z));wt+=k;
   if(a0>=0.)m+=k*vec4(mix(uBoot,uHullC*.50,smoothstep(.2,1.4,d.y*a0)),1.);else if(a1>=0.)m+=k*vec4(uSupC*.44,1.)*(1.-smoothstep(.1,1.,(d.y*a1-hh)/max(uB.w-hh,1.)));}
  float tr=n2(vec2(dot(wp,vp)*.10,dot(wp,vd)*.22)+vec2(0.,uT*.12))*.55+n2(vec2(dot(wp,vp)*.28,dot(wp,vd)*.60)+5.)*.45;
  m/=wt;float a=m.a*.80*mix(.62,1.,smoothstep(.30,.66,tr));rc=mix(rc*ra,m.rgb/max(m.a,1e-3)*a,uSoft)/max(mix(ra,a,uSoft),1e-4);ra=mix(ra,a,uSoft);}
 float F=.22+.55*pow(1.-clamp(-V.y,0.,1.),3.);ra*=F/.89*(1.-smoothstep(260.,900.,ds)*.4);
 // the one flight: rock that stands between the water and the ship is mirrored first (the liner behind the lighthouse); its image is dark, weak and torn by the waves
 if(uOcc>0.&&ra>0.){float rl=max(length(r.xz),.05),tn=clamp(-V.y,.003,r.y+.02)/rl,q=8.,bl=0.;for(int i=0;i<25;i++){vec2 k=(vec2(wp.x,-wp.y)+vec2(r.x,-r.z)/rl*q-uMF.xy)/uMF.zw;if(min(k.x,k.y)<0.||max(k.x,k.y)>1.)break;bl=max(bl,smoothstep(-.8,.6,textureLod(uFar,k,clamp(log2(q*.05),0.,3.)).y*uRF.z-1.-tn*q));q*=1.17;}
  float tr=n2(vec2(dot(wp,vec2(-V.z,V.x))*.10,dot(wp,V.xz)*.035)+uT*.15);rc=mix(rc,D(34.,48.,56.),bl);ra*=mix(1.,.10+.30*smoothstep(.30,.70,tr),bl)*mix(1.,.18+.50*smoothstep(.35,.70,tr),smoothstep(.10,.03,-V.y));}
 vec3 col=rc*ra;float a=ra;
 vec3 deep=D(8.,34.,52.);float s=sh*.28*(1.-ra);col=col*(1.-s)+deep*s;a=a+s*(1.-a);
 float pl=pale*.55*(.7+.6*nz);col=col*(1.-pl)+D(92.,186.,190.)*pl;a=a*(1.-pl)+pl;
 {float k=.34*lit;col=col*(1.-k)+D(150.,196.,214.)*k;a=a*(1.-k)+k;k=.34*dark;col=col*(1.-k)+D(6.,46.,64.)*k;a=a*(1.-k)+k;}
 foam=clamp(foam,0.,1.)*.78*mix(1.,smoothstep(.22,.68,n2(vec2((x+uS.w)*2.3,vL.y*2.6)+uT*.4)*.6+n3_*.4)*1.25,calm*.8);foam=min(foam,.85);vec3 fc=D(236.,244.,246.)*(1.-.36*sh)*(.82+.3*nz);col=col*(1.-foam)+fc*foam;a=a*(1.-foam)+foam;
 if(a<.004)discard;float hz=1.-exp(-pow(max(0.,ds-60.)*uFogD*1.15,1.5));col=mix(col,mix(uFogL,uFogC,smoothstep(-.60,-.12,V.y))*a,hz);oC=vec4(col,a)*(1.-uGone);oV=vec4(0.);}`;
const VS_SHIPS=`#version 300 es
layout(location=0)in vec2 aQ;uniform mat4 uVP;uniform mat4 uCamM;uniform vec3 uEye;uniform float uT,uRise;uniform vec4 uAt;uniform vec2 uBack;out vec2 vQ;out vec3 vP;flat out float vR;
void main(){float r=uAt.w,len=r*11.;vec3 a=uAt.xyz,b=a+vec3(uBack.x*len,r*uRise,uBack.y*len),d=b-a,side=normalize(cross(d,uEye-(a+b)*.5));float t=aQ.x;vec3 p=a+d*t+side*(aQ.y*2.-1.)*r*(.8+t*3.2);vQ=vec2(t,aQ.y*2.-1.);vP=p;vR=r;gl_Position=uVP*vec4(p,1.);}`;
const FS_SHIPS=G_SHIPC+`uniform vec3 uCol;uniform float uA;in vec2 vQ;in vec3 vP;flat in float vR;layout(location=0)out vec4 oC;layout(location=1)out vec4 oV;
void main(){vec2 q=vec2(vQ.x*9.-uT*.55,vQ.y*1.6+vR);float n=n2(q)*.65+n2(q*2.3-uT*.3)*.35,a=smoothstep(1.,.2,abs(vQ.y)+(.5-n)*.9)*smoothstep(0.,.07,vQ.x)*pow(1.-vQ.x,1.5)*uA;if(a<.004)discard;vec3 c=uCol;c=haze(c,vP,length(vP-uEye));oC=vec4(c*a,a);oV=vec4(0.);}`;
